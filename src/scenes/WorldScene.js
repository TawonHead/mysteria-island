import Phaser from 'phaser';
import { TILE, WORLD_W, WORLD_H, SEED, isTouch } from '../core/Config.js';
import { controls } from '../core/Controls.js';
import { generate, T } from '../systems/WorldGenerator.js';
import Player from '../entities/Player.js';

export default class WorldScene extends Phaser.Scene {
  constructor() { super('World'); }

  create() {
    const world = generate(SEED, WORLD_W, WORLD_H);
    const pw = WORLD_W * TILE, ph = WORLD_H * TILE;
    const map = this.make.tilemap({ data: world.tiles, tileWidth: TILE, tileHeight: TILE });
    const layer = map.createLayer(0, map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0), 0, 0);
    layer.setCollision([T.WATER]);

    this.trunks = this.physics.add.staticGroup();
    this.props = [];
    for (const p of world.props) {
      const s = this.add.image(p.x, p.y, p.kind).setOrigin(0.5, 1).setDepth(p.y);
      s.kind = p.kind;
      this.add.image(p.x, p.y - 1, 'shadow').setDepth(1).setAlpha(0.7).setScale(p.kind === 'tree' ? 1.3 : 1);
      const zone = p.kind === 'bush' ? null : this.add.zone(p.x, p.y - 3, p.kind === 'tree' ? 8 : 12, 6);
      if (zone) this.trunks.add(zone);
      this.props.push(s);
    }

    this.physics.world.setBounds(0, 0, pw, ph);
    this.player = new Player(this, world.spawn.x, world.spawn.y);
    this.physics.add.collider(this.player, layer);
    this.physics.add.collider(this.player, this.trunks);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, pw, ph).startFollow(this.player, true, 0.12, 0.12);
    this.input.on('wheel', (_p, _o, _dx, dy) => cam.setZoom(Phaser.Math.Clamp(cam.zoom - Math.sign(dy) * 0.1, 0.75, 2)));
    if (!isTouch()) this.input.on('pointerdown', (p) => p.leftButtonDown() && (controls.attack = true));

    this.events.on('slash', this.slash, this);
    this.scene.launch('UI');
  }

  slash(x, y, ang) {
    const g = this.add.graphics({ x, y }).setDepth(99999);
    g.lineStyle(3, 0xffffff, 1).beginPath().arc(0, 0, 13, ang - 0.9, ang + 0.9).strokePath();
    this.tweens.add({ targets: g, alpha: 0, duration: 180, onComplete: () => g.destroy() });
    for (const p of this.props) if (Phaser.Math.Distance.Between(x, y, p.x, p.y - 6) < 22) this.rustle(p);
  }

  rustle(p) {
    this.tweens.add({ targets: p, angle: { from: -5, to: 5 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => p.setAngle(0) });
    if (p.kind === 'rock') return;
    const e = this.add.particles(p.x, p.y - 14, 'leaf', {
      speed: { min: 15, max: 45 }, lifespan: 600, gravityY: 40, scale: { start: 1, end: 0 }, emitting: false
    }).setDepth(99998);
    e.explode(5);
    this.time.delayedCall(700, () => e.destroy());
  }

  update(t) { this.player.update(t); }
}
