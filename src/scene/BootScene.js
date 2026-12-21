import Phaser from 'phaser';
import { BIOMES } from '../data/biomes.js';
import { SaveSystem } from '../systems/SaveSystem.js';

const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const blob = (c, cx, cy, r, col) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); R(c, col, cx - w, cy + y, w * 2 + 1, 1); } };
const dome = (c, cx, cy, r, col) => { for (let y = -r; y <= 0; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); R(c, col, cx - w, cy + y, w * 2 + 1, 1); } };
const spike = (c, cx, bot, w, h, col) => { for (let i = 0; i < h; i++) { const ww = Math.max(1, Math.round((w * (i + 1)) / h)); R(c, col, cx - (ww >> 1), bot - h + i, ww, 1); } };
const SIZE = { tree: [48, 64], bush: [16, 12], rock: [16, 12], crystal: [24, 34], mushroom: [32, 40], pillar: [16, 44], hut: [48, 44] };
const SW = { tree: 26, bush: 12, rock: 14, crystal: 18, mushroom: 20, pillar: 14, hut: 40 }; // baked shadow widths
// Trees/huts/pillars are drawn well above player height (player ~52px on screen, tree ~128px).
const DRAW = {
  tree: (c, b) => {
    const [a, m, l] = b.fol;
    R(c, b.trunk, 20, 38, 8, 26); R(c, 'rgba(0,0,0,0.25)', 24, 38, 4, 26); R(c, 'rgba(255,255,255,0.12)', 20, 38, 2, 26);
    blob(c, 24, 24, 22, a); blob(c, 24, 22, 20, m); blob(c, 13, 30, 9, a); blob(c, 35, 30, 9, a); blob(c, 13, 28, 8, m); blob(c, 35, 28, 8, m);
    blob(c, 18, 14, 9, l); blob(c, 31, 12, 7, l); blob(c, 24, 20, 5, l);
    for (let i = 0; i < 14; i++) R(c, a, 6 + ((i * 37) % 36), 8 + ((i * 53) % 32), 3, 2);
  },
  bush: (c, b) => { const [a, m, l] = b.fol; blob(c, 8, 6, 5, a); blob(c, 8, 5, 5, m); blob(c, 6, 4, 2, l); },
  rock: (c, b) => { const [a, m, l] = b.rock; blob(c, 8, 6, 5, a); blob(c, 8, 5, 5, m); blob(c, 6, 4, 2, l); },
  crystal: (c, b) => { const [a, m, l] = b.fol; spike(c, 12, 33, 12, 30, a); spike(c, 5, 33, 8, 18, m); spike(c, 19, 33, 8, 15, m); spike(c, 12, 33, 4, 24, l); },
  mushroom: (c, b) => {
    const [a, m, l] = b.fol;
    R(c, '#e8dcc0', 13, 22, 7, 18); R(c, '#cdbf9d', 17, 22, 3, 18); dome(c, 16, 22, 15, a); dome(c, 16, 21, 13, m);
    R(c, l, 8, 12, 3, 3); R(c, l, 18, 7, 4, 3); R(c, l, 24, 15, 3, 3); R(c, l, 13, 16, 2, 2);
  },
  pillar: (c, b) => {
    const [a, m, l] = b.rock;
    R(c, a, 3, 6, 10, 38); R(c, m, 4, 6, 8, 38); R(c, l, 4, 6, 3, 38); R(c, l, 1, 0, 14, 5); R(c, a, 1, 4, 14, 2);
    R(c, a, 8, 18, 1, 10); R(c, a, 5, 30, 1, 6); R(c, m, 2, 40, 12, 4);
  },
  hut: (c) => {
    R(c, '#6b4a2a', 4, 18, 40, 26); R(c, '#8a6238', 6, 20, 36, 22);
    for (let y = 22; y < 42; y += 5) R(c, '#6b4a2a', 6, y, 36, 1);
    for (let i = 0; i < 18; i++) { const w = 12 + i * 2; R(c, i % 4 === 2 ? '#5e3d22' : '#4a2f18', 24 - (w >> 1), i, w, 1); }
    R(c, '#2a1a0c', 20, 28, 9, 16); R(c, '#b0a070', 9, 26, 6, 6); R(c, '#b0a070', 33, 26, 6, 6);
  }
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
      mk(k + '_' + i, w, h, (c) => { const x = (w - SW[k]) >> 1; R(c, 'rgba(0,0,0,0.3)', x, h - 3, SW[k], 3); R(c, 'rgba(0,0,0,0.3)', x - 2, h - 2, SW[k] + 4, 1); DRAW[k](c, b); });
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
