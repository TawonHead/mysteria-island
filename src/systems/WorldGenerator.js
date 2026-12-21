import { TILE } from '../core/Config.js';
export const T = { GRASS: 0, GRASS2: 1, DARK: 2, WATER: 3, SAND: 4 };

export const hash = (x, y, s) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export function noise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// Deterministic island: same seed => same world. (Phase 2 turns this into per-chunk generation.)
export function generate(seed, W, H) {
  const tiles = [], props = [], cx = W / 2, cy = H / 2;
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      const d = Math.hypot((x - cx) / cx, (y - cy) / cy);
      const near = Math.hypot(x - cx, y - cy);
      let e = noise(x / 14, y / 14, seed) * 0.6 + noise(x / 5, y / 5, seed + 1) * 0.4 + 0.2 - d * d * 0.55;
      if (near < 7) e = Math.max(e, 0.6); // guaranteed landing zone
      let t;
      if (e < 0.3) t = T.WATER;
      else if (e < 0.35) t = T.SAND;
      else t = noise(x / 9, y / 9, seed + 2) > 0.58 ? T.DARK : hash(x, y, seed + 3) < 0.25 ? T.GRASS2 : T.GRASS;
      row.push(t);
      if (t === T.WATER || t === T.SAND || near < 3) continue;
      const r = hash(x, y, seed + 4), dense = t === T.DARK ? 0.2 : 0.1;
      const kind = r < dense ? 'tree' : r < dense + 0.04 ? 'bush' : r < dense + 0.06 ? 'rock' : null;
      if (kind) props.push({ kind, x: x * TILE + 4 + hash(x, y, seed + 5) * 8, y: y * TILE + TILE });
    }
    tiles.push(row);
  }
  return { tiles, props, spawn: { x: cx * TILE + 8, y: cy * TILE + 8 } };
}
