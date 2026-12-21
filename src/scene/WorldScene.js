import Phaser from 'phaser';
import { isTouch, TILE } from '../core/Config.js';
import { controls } from '../core/Controls.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { codeAt } from '../systems/WorldGenerator.js';
import ChunkManager from '../systems/ChunkManager.js';
import Player from '../entities/Player.js';

export default class WorldScene extends Phaser.Scene {
  constructor() { super('World'); }
  init(d) { this.saved = d.save; this.seed = d.seed; }

  create() {
    const sv = this.saved, p = sv?.player ? { ...sv.player } : { x: TILE / 2, y: TILE / 2 };
    if (sv?.v === 1) { p.x *= 2; p.y *= 2; } // Phase 1-2 saves used 16px tiles
    this.gathered = this.saved?.gathered || {};
    this.player = new Player(this, p.x, p.y);
    this.cm = new ChunkManager(this, this.seed, this.saved);
    this.cm.update(p.x, p.y);
    this.biome = codeAt(this.seed, Math.floor(p.x / TILE), Math.floor(p.y / TILE));

    const cam = this.cameras.main;
    cam.startFollow(this.player, true, 0.12, 0.12);
    this.input.on('wheel', (_p, _o, _dx, dy) => cam.setZoom(Phaser.Math.Clamp(cam.zoom - Math.sign(dy) * 0.1, 0.6, 2)));
    if (!isTouch()) this.input.on('pointerdown', (ptr) => ptr.leftButtonDown() && (controls.attack = true));
    this.events.on('slash', this.slash, this);

    this.time.addEvent({ delay: 10000, loop: true, callback: () => this.saveGame() });
    document.addEventListener('visibilitychange', () => document.hidden && this.saveGame());
    addEventListener('pagehide', () => this.saveGame());
    this.scene.launch('UI');
  }

  saveGame() {
    const p = this.player;
    return SaveSystem.save({
      v: 2, seed: this.seed, player: { x: Math.round(p.x), y: Math.round(p.y) },
      explored: this.cm.explored, modified: [...this.cm.modified], gathered: this.gathered, t: Date.now()
    }).then(() => this.events.emit('saved'));
  }

  slash(x, y, ang) {
    const g = this.add.graphics({ x, y }).setDepth(1e9);
    g.lineStyle(4, 0xffffff, 1).beginPath().arc(0, 0, 26, ang - 0.9, ang + 0.9).strokePath();
    this.tweens.add({ targets: g, alpha: 0, duration: 180, onComplete: () => g.destroy() });
    for (const prop of this.cm.near(x, y, 44)) this.hit(prop);
  }

  hit(p) {
    this.tweens.add({ targets: p, angle: { from: -5, to: 5 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => p.setAngle(0) });
    if (['tree', 'bush', 'mushroom'].includes(p.kind)) {
      const e = this.add.particles(p.x, p.y - p.displayHeight * 0.5, 'leaf', { speed: { min: 15, max: 45 }, lifespan: 600, gravityY: 40, scale: { start: 1, end: 0 }, emitting: false }).setDepth(1e9);
      e.explode(5); this.time.delayedCall(700, () => e.destroy());
    }
    if (--p.hp > 0) return;
    const n = p.kind === 'hut' ? 3 : p.kind === 'tree' ? 2 : 1, name = p.res, x = p.x, y = p.y - Math.min(p.displayHeight, 90);
    this.cm.remove(p);
    this.gathered[name] = (this.gathered[name] || 0) + n;
    const t = this.add.text(x, y, `+${n} ${name}`, { font: '8px monospace', color: '#ffe9a0' }).setOrigin(0.5).setDepth(1e9).setShadow(1, 1, '#000', 0, false, true);
    this.tweens.add({ targets: t, y: y - 28, alpha: 0, duration: 800, onComplete: () => t.destroy() });
    this.events.emit('gather');
  }

  update(t, dt) {
    this.player.update(t);
    if (this.cm.update(this.player.x, this.player.y)) this.events.emit('chunk');
    this.biome = codeAt(this.seed, Math.floor(this.player.x / TILE), Math.floor(this.player.y / TILE));
  }
}
