import Phaser from 'phaser';
import { VIEW_H, viewWidth } from './core/Config.js';
import BootScene from './scenes/BootScene.js';
import WorldScene from './scenes/WorldScene.js';
import UIScene from './scenes/UIScene.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: viewWidth(),
  height: VIEW_H,
  backgroundColor: '#0b1a1f',
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { debug: false } },
  input: { activePointers: 3 },
  scene: [BootScene, WorldScene, UIScene]
});

// No scrolling / zooming / context menus while playing.
const stop = (e) => e.preventDefault();
document.addEventListener('touchmove', stop, { passive: false });
document.addEventListener('gesturestart', stop);
document.addEventListener('contextmenu', stop);

// Pause in portrait; re-fit when returning to landscape on a different aspect.
const mq = matchMedia('(orientation: portrait)');
const sync = () => {
  if (mq.matches) game.pause();
  else {
    if (viewWidth() !== game.scale.gameSize.width) return location.reload();
    game.resume();
  }
};
mq.addEventListener('change', sync);
game.events.once('ready', sync);
