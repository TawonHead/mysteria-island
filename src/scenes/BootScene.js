import Phaser from 'phaser';
const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const blob = (c, cx, cy, r, col) => {
  for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); R(c, col, cx - w, cy + y, w * 2 + 1, 1); }
};

// Generates original placeholder pixel art at runtime (no external assets needed).
export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    const mk = (key, w, h, fn) => { const t = this.textures.createCanvas(key, w, h); fn(t.getContext()); t.refresh(); };
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const tile = (c, i, base, a, b) => {
      R(c, base, i * 16, 0, 16, 16);
      for (let n = 0; n < 16; n++) R(c, n % 2 ? a : b, i * 16 + ((rnd() * 15) | 0), (rnd() * 15) | 0, 1, 1);
    };
    mk('tiles', 80, 16, (c) => {
      tile(c, 0, '#3f7d3a', '#4a8c43', '#356b32');
      tile(c, 1, '#447f3c', '#5a9e4f', '#356b32');
      tile(c, 2, '#2c5a2f', '#234a26', '#35683a');
      tile(c, 3, '#2f6fa8', '#4b8ec7', '#2a629a');
      R(c, '#5aa0d6', 3 * 16 + 2, 4, 5, 1); R(c, '#5aa0d6', 3 * 16 + 9, 11, 4, 1);
      tile(c, 4, '#d8c27a', '#e6d38e', '#c7b066');
    });
    mk('tree', 24, 32, (c) => {
      R(c, '#5a3a1c', 10, 20, 4, 12); R(c, '#6b4423', 11, 20, 2, 12);
      blob(c, 12, 12, 11, '#1d4a29'); blob(c, 12, 11, 10, '#2c6a35');
      blob(c, 9, 8, 5, '#3d8a45'); blob(c, 16, 7, 3, '#4a9c50');
    });
    mk('bush', 16, 12, (c) => { blob(c, 8, 6, 5, '#2c6a35'); blob(c, 6, 5, 3, '#4a9c50'); blob(c, 11, 7, 3, '#3d8a45'); });
    mk('rock', 16, 12, (c) => { blob(c, 8, 6, 5, '#55555e'); blob(c, 8, 5, 5, '#6e6e78'); blob(c, 6, 4, 2, '#8c8c96'); });
    mk('shadow', 16, 6, (c) => {
      const col = 'rgba(0,0,0,0.35)';
      [[4, 8], [1, 14], [0, 16], [0, 16], [1, 14], [4, 8]].forEach(([x, w], y) => R(c, col, x, y, w, 1));
    });
    mk('leaf', 2, 2, (c) => R(c, '#6cbf5a', 0, 0, 2, 2));
    const body = (c, dir) => {
      R(c, '#2b2b4a', 5, 12, 3, 4); R(c, '#2b2b4a', 8, 12, 3, 4);
      R(c, '#b8432f', 4, 7, 8, 6); R(c, '#f0c08a', 5, 2, 6, 6); R(c, '#5a3418', 4, 1, 8, 3);
      R(c, '#f0c08a', 3, 8, 1, 3); R(c, '#f0c08a', 12, 8, 1, 3);
      if (dir === 'down') { R(c, '#222', 6, 5, 1, 1); R(c, '#222', 9, 5, 1, 1); }
      else if (dir === 'up') R(c, '#5a3418', 5, 1, 6, 7);
      else { R(c, '#222', 9, 5, 1, 1); R(c, '#5a3418', 4, 1, 4, 6); }
    };
    ['down', 'up', 'side'].forEach((d) => mk('p_' + d, 16, 16, (c) => body(c, d)));
    this.scene.start('World');
  }
}
