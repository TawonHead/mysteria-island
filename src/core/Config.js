export const TILE = 16;
export const VIEW_H = 270;            // internal height; width follows device aspect
export const WORLD_W = 96;            // Phase 1 fixed island (tiles); chunks arrive in Phase 2
export const WORLD_H = 72;
export const SEED = 20240101;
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
