import { TILE, CHUNK, CS, LOAD_R } from '../core/Config.js';
import { generateChunk, codeAt } from './WorldGenerator.js';
import { WATER_T, HP, COLL } from '../data/biomes.js';

// Streams 16x16-tile chunks around the player; unloads far ones. Harvested props are remembered in `modified`.
export default class ChunkManager {
  constructor(scene, seed, save) {
    this.s = scene; this.seed = seed; this.chunks = new Map(); this.cur = '';
    this.modified = new Set(save?.modified || []);
    this.explored = save?.explored || {};
    this.trunks = scene.physics.add.staticGroup();
    scene.physics.add.collider(scene.player, this.trunks);
  }

  update(px, py) {
    const cx = Math.floor(px / CS), cy = Math.floor(py / CS), k = cx + ',' + cy;
    if (k === this.cur) return false;
    this.cur = k;
    for (let dy = -LOAD_R; dy <= LOAD_R; dy++)
      for (let dx = -LOAD_R; dx <= LOAD_R; dx++) {
        const key = cx + dx + ',' + (cy + dy);
        if (!this.chunks.has(key)) this.load(cx + dx, cy + dy, key);
      }
    for (const [key, ch] of this.chunks)
      if (Math.max(Math.abs(ch.cx - cx), Math.abs(ch.cy - cy)) > LOAD_R + 1) this.unload(key, ch);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const key = cx + dx + ',' + (cy + dy);
        if (this.explored[key] === undefined) this.explored[key] = codeAt(this.seed, (cx + dx) * CHUNK + 8, (cy + dy) * CHUNK + 8);
      }
    return true;
  }

  load(cx, cy, key) {
    const d = generateChunk(this.seed, cx, cy), s = this.s;
    const map = s.make.tilemap({ data: d.tiles, tileWidth: TILE, tileHeight: TILE });
    const layer = map.createLayer(0, map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0), cx * CS, cy * CS).setDepth(-1e9);
    layer.setCollision([WATER_T]);
    const collider = s.physics.add.collider(s.player, layer);
    const props = [];
    for (const p of d.props) if (!this.modified.has(p.key)) props.push(this.spawn(p, key));
    this.chunks.set(key, { cx, cy, map, collider, props });
  }

  unload(key, ch) {
    ch.collider.destroy();
    ch.props.forEach((p) => this.destroyProp(p));
    ch.map.destroy();
    this.chunks.delete(key);
  }

  spawn(p, ck) {
    const s = this.s.add.image(p.x, p.y, p.tex).setOrigin(0.5, 1).setDepth(p.y);
    Object.assign(s, { kind: p.kind, hp: HP[p.kind], pkey: p.key, res: p.res, ck });
    if (COLL[p.kind]) { s.zone = this.s.add.zone(p.x, p.y - 12, COLL[p.kind] * 2, 12); this.trunks.add(s.zone); }
    return s;
  }

  destroyProp(s) {
    this.s.tweens.killTweensOf(s);
    if (s.zone) this.trunks.remove(s.zone, true, true);
    s.destroy();
  }

  remove(s) { // permanently harvested
    this.modified.add(s.pkey);
    const ch = this.chunks.get(s.ck);
    if (ch) { const i = ch.props.indexOf(s); if (i >= 0) ch.props.splice(i, 1); }
    this.destroyProp(s);
  }

  near(x, y, r) {
    const out = [];
    for (const ch of this.chunks.values())
      for (const p of ch.props) if (Math.abs(p.x - x) < r && Math.abs(p.y - 12 - y) < r && Math.hypot(p.x - x, p.y - 12 - y) < r) out.push(p);
    return out;
  }
}
