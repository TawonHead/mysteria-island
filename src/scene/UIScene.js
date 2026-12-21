import Phaser from 'phaser';
import { SAFE_X, SAFE_Y, isTouch, CS, TILE } from '../core/Config.js';
import { controls } from '../core/Controls.js';
import { BIOMES, CODE_COLORS } from '../data/biomes.js';

const CREDITS = 'CREDITS\n\nCharacter sprites: Universal LPC Spritesheet Generator (Liberated Pixel Cup)\n' +
  'bluecarrot16, JaidynReiman, Benjamin K. Smith (BenCreating), Evert, Eliza Wyatt (ElizaWy), TheraHedwig, MuffinElZangano, Durrani, Johannes Sjölund (wulax), Stephen Challener (Redshrike), Matthew Krohn (makrohn), kcilds / Rocetti / Eredah\n\n' +
  'Licenses: OGA-BY 3.0 (body, head, face, pants) · CC-BY 4.0 (hair)\nFull details: CREDITS.md\n\n(tap to close)';
const MM = 45; // minimap: 15x15 chunks at 3px
export default class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    const W = this.scale.width, H = this.scale.height, world = (this.world = this.scene.get('World'));
    this.W = W; this.H = H; this.lastBiome = -1; this.mapOpen = false;
    this.col = CODE_COLORS.map((s) => Phaser.Display.Color.HexStringToColor(s).color);
    const font = { font: '8px monospace', color: '#ffffff' }, sh = (t) => t.setShadow(1, 1, '#000', 0, false, true);
    this.amb = this.add.rectangle(0, 0, W, H, 0, 1).setOrigin(0).setAlpha(0); // biome atmosphere tint
    this.info = sh(this.add.text(SAFE_X, SAFE_Y, '', font));
    this.res = sh(this.add.text(SAFE_X, SAFE_Y + 20, '', { ...font, color: '#ffe9a0' }));
    this.title = sh(this.add.text(W / 2, 40, '', { font: 'bold 12px monospace', color: '#e8d9a0' }).setOrigin(0.5).setAlpha(0));
    this.saved = sh(this.add.text(SAFE_X, H - SAFE_Y, 'SAVED', { ...font, color: '#9fd8a0' }).setOrigin(0, 1).setAlpha(0));

    const x0 = (this.x0 = W - SAFE_X - MM), y0 = (this.y0 = SAFE_Y);
    this.add.rectangle(x0, y0, MM, MM, 0x000000, 0.5).setOrigin(0).setStrokeStyle(1, 0xffffff, 0.6).setInteractive()
      .on('pointerdown', () => this.toggleMap());
    this.mm = this.add.graphics();
    this.fmBg = this.add.rectangle(0, 0, W, H, 0x05080c, 0.92).setOrigin(0).setDepth(10).setVisible(false).setInteractive().on('pointerdown', () => this.toggleMap());
    this.fm = this.add.graphics().setDepth(11).setVisible(false);
    this.fmText = sh(this.add.text(W / 2, SAFE_Y, 'MAP  (tap or M to close)', font).setOrigin(0.5, 0).setDepth(12).setVisible(false));
    this.input.keyboard.on('keydown-M', () => this.toggleMap());

    const fs = this.add.text(W - SAFE_X, y0 + MM + 4, '[ ]', { ...font, backgroundColor: '#00000066', padding: { x: 4, y: 2 } }).setOrigin(1, 0).setInteractive();
    fs.on('pointerdown', () => { this.scale.toggleFullscreen(); screen.orientation?.lock?.('landscape').catch(() => {}); });

    const cr = this.add.text(W - SAFE_X, y0 + MM + 22, '[i]', { ...font, backgroundColor: '#00000066', padding: { x: 4, y: 2 } }).setOrigin(1, 0).setInteractive();
    this.crBg = this.add.rectangle(0, 0, W, H, 0x05080c, 0.94).setOrigin(0).setDepth(10).setVisible(false).setInteractive();
    this.crTx = this.add.text(W / 2, H / 2, CREDITS, { font: '8px monospace', color: '#e8e8e8', align: 'center', wordWrap: { width: W - 80 } }).setOrigin(0.5).setDepth(11).setVisible(false);
    const tg = () => { const v = !this.crBg.visible; this.crBg.setVisible(v); this.crTx.setVisible(v); };
    cr.on('pointerdown', tg); this.crBg.on('pointerdown', tg);
    world.events.on('chunk', () => { this.drawMini(); if (this.mapOpen) this.drawFull(); });
    world.events.on('gather', () => this.drawRes());
    world.events.on('saved', () => { this.tweens.killTweensOf(this.saved); this.saved.setAlpha(1); this.tweens.add({ targets: this.saved, alpha: 0, delay: 600, duration: 600 }); });
    this.drawMini(); this.drawRes();

    if (!isTouch()) {
      sh(this.add.text(W / 2, H - SAFE_Y, 'WASD move · SPACE/Click attack/harvest · SHIFT dodge · M map · Wheel zoom', font).setOrigin(0.5, 1).setAlpha(0.7));
      return;
    }
    this.input.addPointer(2);
    this.makeJoystick(W, H);
    this.button(W - SAFE_X - 28, H - SAFE_Y - 30, 22, 'ATK', 0xc0392b, () => (controls.attack = true));
    this.button(W - SAFE_X - 76, H - SAFE_Y - 20, 16, 'DODGE', 0x2980b9, () => (controls.dodge = true));
  }

  toggleMap() {
    this.mapOpen = !this.mapOpen;
    [this.fmBg, this.fm, this.fmText].forEach((o) => o.setVisible(this.mapOpen));
    if (this.mapOpen) this.drawFull();
  }

  chunkPos() { const p = this.world.player; return [Math.floor(p.x / CS), Math.floor(p.y / CS)]; }

  drawMini() {
    const [cx, cy] = this.chunkPos(), ex = this.world.cm.explored, g = this.mm.clear();
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const v = ex[cx + dx + ',' + (cy + dy)];
      if (v !== undefined) g.fillStyle(this.col[v], 1).fillRect(this.x0 + (dx + 7) * 3, this.y0 + (dy + 7) * 3, 3, 3);
    }
    g.fillStyle(0xff4040, 1).fillRect(this.x0 + 21, this.y0 + 21, 3, 3);
  }

  drawFull() {
    const [cx, cy] = this.chunkPos(), S = 5, hx = Math.floor(this.W / 2 / S), hy = Math.floor(this.H / 2 / S), g = this.fm.clear();
    for (const k in this.world.cm.explored) {
      const [a, b] = k.split(',').map(Number), dx = a - cx, dy = b - cy;
      if (Math.abs(dx) > hx || Math.abs(dy) > hy) continue;
      g.fillStyle(this.col[this.world.cm.explored[k]], 1).fillRect(this.W / 2 - S / 2 + dx * S, this.H / 2 - S / 2 + dy * S, S, S);
    }
    g.fillStyle(0xff4040, 1).fillRect(this.W / 2 - 3, this.H / 2 - 3, 6, 6).lineStyle(1, 0xffffff, 1).strokeRect(this.W / 2 - 3, this.H / 2 - 3, 6, 6);
  }

  drawRes() { this.res.setText(Object.entries(this.world.gathered).map(([k, v]) => `${k} ${v}`).join('\n')); }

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
      if (id !== -1 || over.length || p.x > W * 0.5) return;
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
    const w = this.world, p = w.player, c = w.biome;
    if (c < 12 && c !== this.lastBiome) {
      this.lastBiome = c; const b = BIOMES[c];
      this.amb.setFillStyle(b.amb[0], 1); this.tweens.killTweensOf(this.amb); this.tweens.add({ targets: this.amb, alpha: b.amb[1], duration: 1500 });
      this.tweens.killTweensOf(this.title); this.title.setText('— ' + b.name.toUpperCase() + ' —').setAlpha(1);
      this.tweens.add({ targets: this.title, alpha: 0, delay: 1800, duration: 1000 });
    }
    const name = c < 12 ? BIOMES[c].name : c === 12 ? 'Open Water' : 'Shoreline';
    this.info.setText(`${Math.round(this.game.loop.actualFps)} fps  x${(p.x / TILE) | 0} y${(p.y / TILE) | 0}\n${name}  seed ${w.seed}`);
  }
}
