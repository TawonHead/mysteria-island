import Phaser from 'phaser';
import { controls } from '../core/Controls.js';

const DIR = (f) => (Math.abs(f.x) > Math.abs(f.y) ? (f.x < 0 ? 'left' : 'right') : f.y < 0 ? 'up' : 'down');

// LPC 64x64 sprite. Sprite position = frame centre; feet sit ~30px below it.
export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player', 10 * 13);
    scene.add.existing(this); scene.physics.add.existing(this);
    this.body.setSize(16, 12).setOffset(24, 50); // feet-only collider
    this.face = new Phaser.Math.Vector2(0, 1);
    this.speed = 120; this.dashUntil = 0; this.dashReady = 0; this.atkReady = 0; this.atkUntil = 0;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-1e8);
    const kb = scene.input.keyboard;
    this.k = { ...kb.createCursorKeys(), ...kb.addKeys('W,A,S,D,J') };
  }

  update(t) {
    const k = this.k, c = controls, JD = Phaser.Input.Keyboard.JustDown;
    let x = c.move.x + (k.right.isDown || k.D.isDown ? 1 : 0) - (k.left.isDown || k.A.isDown ? 1 : 0);
    let y = c.move.y + (k.down.isDown || k.S.isDown ? 1 : 0) - (k.up.isDown || k.W.isDown ? 1 : 0);
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    const mv = Math.min(m, 1), attacking = t < this.atkUntil;
    if (mv > 0.1 && !attacking) this.face.set(x / mv, y / mv);

    if ((JD(k.shift) || c.dodge) && t >= this.dashReady) { this.dashUntil = t + 150; this.dashReady = t + 700; }
    c.dodge = false;
    if ((JD(k.space) || JD(k.J) || c.attack) && t >= this.atkReady) {
      this.atkReady = t + 350; this.atkUntil = t + 320;
      this.scene.events.emit('slash', this.x + this.face.x * 28, this.y + 6 + this.face.y * 28, this.face.angle());
    }
    c.attack = false;

    const dashing = t < this.dashUntil;
    if (dashing) this.setVelocity(this.face.x * 400, this.face.y * 400);
    else this.setVelocity(x * this.speed, y * this.speed);
    this.setAlpha(dashing ? 0.6 : 1);

    const state = t < this.atkUntil ? 'slash_' : dashing ? 'run_' : mv > 0.1 ? 'walk_' : 'idle_';
    this.anims.play(state + DIR(this.face), true);
    this.shadow.setPosition(this.x, this.y + 27);
    this.setDepth(this.y + 30);
  }
}
