export const TILE = 16;      // matches the Craftpix pack (16px tiles, 32px characters)
export const ZOOM = 2;       // default camera zoom (integer = crisp pixels)
export const VIEW_H = 270;            // internal height; width follows device aspect
export const SAFE_X = 22;             // HUD safe margins (game px) for notches / rounded corners
export const SAFE_Y = 10;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// 16:9 baseline, widened up to 20:9. Canvas is FIT-scaled uniformly, so pixels are never stretched.
export function viewWidth() {
  const a = clamp(window.innerWidth / window.innerHeight, 16 / 9, 20 / 9);
  return Math.round((VIEW_H * a) / 2) * 2;
}
export const isTouch = () =>
  matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
export const CHUNK = 16;              // tiles per chunk side
export const CS = CHUNK * TILE;       // chunk size in px
export const LOAD_R = 2;              // chunks loaded around the player (5x5)
