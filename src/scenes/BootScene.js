import Phaser from 'phaser';
import { BIOMES } from '../data/biomes.js';
import { SaveSystem } from '../systems/SaveSystem.js';

const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const blob = (c, cx, cy, r, col) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); R(c, col, cx - w, cy + y, w * 2 + 1, 1); } };
const dome = (c, cx, cy, r, col) => { for (let y = -r; y <= 0; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); R(c, col, cx - w, cy + y, w * 2 + 1, 1); } };
const spike = (c, cx, bot, w, h, col) => { for (let i = 0; i < h; i++) { const ww = Math.max(1, Math.round((w * (i + 1)) / h)); R(c, col, cx - (ww >> 1), bot - h + i, ww, 1); } };
const SIZE = { tree: [24, 32], bush: [16, 12], rock: [16, 12], crystal: [16, 22], mushroom: [22, 24], pillar: [12, 28], hut: [24, 24] };
const DRAW = {
  tree: (c, b) => { const [a, m, l] = b.fol; R(c, b.trunk, 10, 20, 4, 12); blob(c, 12, 12, 11, a); blob(c, 12, 11, 10, m); blob(c, 9, 8, 5, l); blob(c, 16, 7, 3, l); },
  bush: (c, b) => { const [a, m, l] = b.fol; blob(c, 8, 6, 5, a); blob(c, 8, 5, 5, m); blob(c, 6, 4, 2, l); },
  rock: (c, b) => { const [a, m, l] = b.rock; blob(c, 8, 6, 5, a); blob(c, 8, 5, 5, m); blob(c, 6, 4, 2, l); },
  crystal: (c, b) => { const [a, m, l] = b.fol; spike(c, 8, 21, 8, 19, a); spike(c, 4, 21, 6, 11, m); spike(c, 12, 21, 6, 9, m); spike(c, 8, 21, 3, 15, l); },
  mushroom: (c, b) => { const [a, m, l] = b.fol; R(c, '#e8dcc0', 9, 13, 4, 10); R(c, '#cdbf9d', 11, 13, 2, 10); dome(c, 11, 13, 10, a); dome(c, 11, 12, 9, m); R(c, l, 7, 6, 2, 2); R(c, l, 12, 4, 2, 2); R(c, l, 15, 8, 2, 2); },
  pillar: (c, b) => { const [a, m, l] = b.rock; R(c, a, 2, 3, 8, 24); R(c, m, 3, 3, 6, 24); R(c, l, 3, 3, 2, 24); R(c, l, 1, 0, 10, 3); R(c, a, 5, 10, 1, 7); },
  hut: (c) => { R(c, '#6b4a2a', 2, 8, 20, 14); R(c, '#8a6238', 3, 9, 18, 12); for (let i = 0; i < 8; i++) { const w = 6 + i * 3; R(c, '#4a2f18', 12 - (w >> 1), i, w, 1); } R(c, '#2a1a0c', 10, 14, 5, 8); R(c, '#b0a070', 4, 12, 3, 3); }
};

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() { this.load.spritesheet('player', 'assets/sprites/player.png', { frameWidth: 64, frameHeight: 64 }); }
  async create() {
    // Placeholder art is drawn at 1x then pixel-doubled to match the 32px LPC scale.
    const mk = (key, w, h, fn) => {
      const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; fn(tmp.getContext('2d'));
      const t = this.textures.createCanvas(key, w * 2, h * 2), c = t.getContext();
      c.imageSmoothingEnabled = false; c.drawImage(tmp, 0, 0, w * 2, h * 2); t.refresh();
    };
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const tile = (c, i, base, a, b) => { R(c, base, i * 16, 0, 16, 16); for (let n = 0; n < 16; n++) R(c, n % 2 ? a : b, i * 16 + ((rnd() * 15) | 0), (rnd() * 15) | 0, 1, 1); };
    // Tileset: 12 biomes x 2 variants, then water (24) and sand (25).
    mk('tiles', 26 * 16, 16, (c) => {
      BIOMES.forEach((b, i) => { tile(c, 2 * i, b.g[0], b.g[2], b.g[3]); tile(c, 2 * i + 1, b.g[1], b.g[2], b.g[3]); });
      tile(c, 24, '#2f6fa8', '#4b8ec7', '#2a629a'); R(c, '#5aa0d6', 24 * 16 + 2, 4, 5, 1); R(c, '#5aa0d6', 24 * 16 + 9, 11, 4, 1);
      tile(c, 25, '#d8c27a', '#e6d38e', '#c7b066');
    });
    // Per-biome props with a baked-in ground shadow.
    BIOMES.forEach((b, i) => b.props.forEach(([k]) => {
      if (this.textures.exists(k + '_' + i)) return;
      const [w, h] = SIZE[k];
      mk(k + '_' + i, w, h, (c) => { R(c, 'rgba(0,0,0,0.3)', 2, h - 3, w - 4, 3); R(c, 'rgba(0,0,0,0.3)', 0, h - 2, w, 1); DRAW[k](c, b); });
    }));
    mk('shadow', 16, 6, (c) => { [[4, 8], [1, 14], [0, 16], [0, 16], [1, 14], [4, 8]].forEach(([x, w], y) => R(c, 'rgba(0,0,0,0.35)', x, y, w, 1)); });
    mk('leaf', 2, 2, (c) => R(c, '#6cbf5a', 0, 0, 2, 2));
    // LPC sheet: 13 cols x 54 rows of 64px frames; rows per animation are up,left,down,right.
    ['up', 'left', 'down', 'right'].forEach((d, i) => {
      const f = (row, a, z) => this.anims.generateFrameNumbers('player', { start: row * 13 + a, end: row * 13 + z });
      this.anims.create({ key: 'idle_' + d, frames: [{ key: 'player', frame: (8 + i) * 13 }], frameRate: 1 });
      this.anims.create({ key: 'walk_' + d, frames: f(8 + i, 1, 8), frameRate: 10, repeat: -1 });
      this.anims.create({ key: 'slash_' + d, frames: f(12 + i, 0, 5), frameRate: 18 });
      this.anims.create({ key: 'run_' + d, frames: f(38 + i, 0, 7), frameRate: 16, repeat: -1 });
    });

    // Save / seed. Use ?reset to wipe the save, ?seed=123 for a new world with a chosen seed.
    const q = new URLSearchParams(location.search);
    if (q.has('reset')) { await SaveSystem.clear(); history.replaceState(null, '', location.pathname); }
    const save = await SaveSystem.load();
    const seed = save?.seed ?? (Number(q.get('seed')) || (Math.random() * 2 ** 31) | 0);
    this.scene.start('World', { save, seed });
  }
}
