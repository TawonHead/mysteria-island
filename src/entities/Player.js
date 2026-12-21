import Phaser from 'phaser';
import { controls } from '../core/Controls.js';

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'p_down');
    scene.add.existing(this); scene.physics.add.existing(this);
    this.body.setSize(8, 6).setOffset(4, 10); // feet-only collider
    this.setCollideWorldBounds(true);
    this.face = new Phaser.Math.Vector2(0, 1);
    this.speed = 80; this.dashUntil = 0; this.dashReady = 0; this.atkReady = 0;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(1);
    const kb = scene.input.keyboard;
    this.k = { ...kb.createCursorKeys(), ...kb.addKeys('W,A,S,D,J') };
  }

  update(t) {
    const k = this.k, c = controls, JD = Phaser.Input.Keyboard.JustDown;
    let x = c.move.x + (k.right.isDown || k.D.isDown ? 1 : 0) - (k.left.isDown || k.A.isDown ? 1 : 0);
    let y = c.move.y + (k.down.isDown || k.S.isDown ? 1 : 0) - (k.up.isDown || k.W.isDown ? 1 : 0);
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    const mv = Math.min(m, 1);
    if (mv > 0.1) this.face.set(x / mv, y / mv);

    if ((JD(k.shift) || c.dodge) && t >= this.dashReady) { this.dashUntil = t + 150; this.dashReady = t + 700; }
    c.dodge = false;
    if ((JD(k.space) || JD(k.J) || c.attack) && t >= this.atkReady) {
      this.atkReady = t + 350;
      this.scene.events.emit('slash', this.x + this.face.x * 14, this.y + this.face.y * 14, this.face.angle());
    }
    c.attack = false;

    const dashing = t < this.dashUntil;
    if (dashing) this.setVelocity(this.face.x * 230, this.face.y * 230);
    else this.setVelocity(x * this.speed, y * this.speed);
    this.setAlpha(dashing ? 0.6 : 1);

    if (Math.abs(this.face.x) > Math.abs(this.face.y)) { this.setTexture('p_side'); this.setFlipX(this.face.x < 0); }
    else { this.setTexture(this.face.y < 0 ? 'p_up' : 'p_down'); this.setFlipX(false); }
    this.setAngle(mv > 0.1 && !dashing ? Math.sin(t / 60) * 4 : 0); // simple walk bob

    this.shadow.setPosition(this.x, this.y + 7);
    this.setDepth(this.y + 8);
  }
}
