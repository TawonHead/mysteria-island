import Phaser from 'phaser';
import { SAFE_X, SAFE_Y, isTouch, SEED } from '../core/Config.js';
import { controls } from '../core/Controls.js';

export default class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    const font = { font: '8px monospace', color: '#ffffff' };
    this.info = this.add.text(SAFE_X, SAFE_Y, '', font).setShadow(1, 1, '#000', 0, false, true);
    const title = this.add.text(W / 2, 40, 'MYSTERIA ISLAND', { font: 'bold 16px monospace', color: '#e8d9a0' })
      .setOrigin(0.5).setShadow(1, 1, '#000', 0, false, true);
    this.tweens.add({ targets: title, alpha: 0, delay: 2500, duration: 1200 });

    // Fullscreen (hides browser bars; tries to lock landscape on Android).
    const fs = this.add.text(W - SAFE_X, SAFE_Y, '[ ]', { ...font, backgroundColor: '#00000066', padding: { x: 4, y: 2 } })
      .setOrigin(1, 0).setInteractive();
    fs.on('pointerdown', () => {
      this.scale.toggleFullscreen();
      screen.orientation?.lock?.('landscape').catch(() => {});
    });

    if (!isTouch()) {
      this.add.text(W / 2, H - SAFE_Y, 'WASD/Arrows move · SPACE/Click attack · SHIFT dodge · Wheel zoom', font)
        .setOrigin(0.5, 1).setAlpha(0.7).setShadow(1, 1, '#000', 0, false, true);
      return;
    }
    this.input.addPointer(2);
    this.makeJoystick(W, H);
    this.button(W - SAFE_X - 28, H - SAFE_Y - 30, 22, 'ATK', 0xc0392b, () => (controls.attack = true));
    this.button(W - SAFE_X - 76, H - SAFE_Y - 20, 16, 'DODGE', 0x2980b9, () => (controls.dodge = true));
  }

  button(x, y, r, label, color, onDown) {
    const b = this.add.circle(x, y, r, color, 0.4).setStrokeStyle(2, 0xffffff, 0.6).setInteractive();
    this.add.text(x, y, label, { font: 'bold 7px monospace', color: '#fff' }).setOrigin(0.5);
    b.on('pointerdown', () => { b.setFillStyle(color, 0.8); onDown(); });
    const up = () => b.setFillStyle(color, 0.4);
    b.on('pointerup', up); b.on('pointerout', up);
  }

  makeJoystick(W, H) {
    const R = 30, hx = SAFE_X + 40, hy = H - SAFE_Y - 40;
    const base = this.add.circle(hx, hy, R, 0xffffff, 0.12).setStrokeStyle(2, 0xffffff, 0.35);
    const thumb = this.add.circle(hx, hy, 12, 0xffffff, 0.35);
    let id = -1, ox = hx, oy = hy;
    const reset = () => { id = -1; controls.move.x = controls.move.y = 0; base.setPosition(hx, hy); thumb.setPosition(hx, hy); };
    this.input.on('pointerdown', (p, over) => {
      if (id !== -1 || over.length || p.x > W * 0.5) return; // left half only, never through a button
      id = p.id; ox = Phaser.Math.Clamp(p.x, SAFE_X + R, W * 0.5); oy = Phaser.Math.Clamp(p.y, R + 10, H - R - 4);
      base.setPosition(ox, oy); thumb.setPosition(ox, oy);
    });
    this.input.on('pointermove', (p) => {
      if (p.id !== id) return;
      const a = Math.atan2(p.y - oy, p.x - ox), d = Math.min(Math.hypot(p.x - ox, p.y - oy), R);
      thumb.setPosition(ox + Math.cos(a) * d, oy + Math.sin(a) * d);
      const m = d / R < 0.15 ? 0 : d / R;
      controls.move.x = Math.cos(a) * m; controls.move.y = Math.sin(a) * m;
    });
    const end = (p) => p.id === id && reset();
    this.input.on('pointerup', end); this.input.on('pointerupoutside', end);
  }

  update() {
    const p = this.scene.get('World').player;
    if (p) this.info.setText(`${Math.round(this.game.loop.actualFps)} fps  x${(p.x / 16) | 0} y${(p.y / 16) | 0}\nAncient Forest  seed ${SEED}`);
  }
}
