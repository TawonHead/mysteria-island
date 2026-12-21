import { TILE, CHUNK } from '../core/Config.js';
import { BIOMES, WATER_T, SAND_T, resourceOf } from '../data/biomes.js';
export const WATER = 12, SAND = 13;
const SPARSE = { tree: 0.4, mushroom: 0.5, crystal: 0.6, pillar: 0.6, hut: 0.6 };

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
const fbm = (x, y, s) => noise(x, y, s) * 0.8 + noise(x * 2.1, y * 2.1, s + 7) * 0.2;
const sm = (x, y, s, sc) => { const v = (fbm(x / sc, y / sc, s) - 0.5) * 1.6 + 0.5; return v < 0 ? 0 : v > 1 ? 1 : v; };

// Pure function of (seed, tile x, tile y): same world every visit, no storage needed.
export function codeAt(seed, x, y) {
  const d = Math.hypot(x, y);
  if (d < 14) return 0; // guaranteed Ancient Forest spawn
  let e = sm(x, y, seed, 200);
  if (d < 30) e = Math.max(e, 0.5);
  if (e < 0.25) return WATER;
  if (e < 0.28) return SAND;
  const t = sm(x, y, seed + 1, 420), m = sm(x, y, seed + 2, 340), w = sm(x, y, seed + 3, 480);
  if (e > 0.88) return w > 0.5 ? 10 : 4;
  if (w > 0.86) return 7;
  if (w < 0.11) return 11;
  if (t < 0.24) return 6;
  if (t > 0.78) return 5;
  if (m > 0.62) return t > 0.5 ? 3 : 2;
  if (m < 0.27) return w > 0.5 ? 9 : 8;
  return m < 0.5 ? 0 : 1;
}

export function generateChunk(seed, cx, cy) {
  const tiles = [], props = [], ox = cx * CHUNK, oy = cy * CHUNK;
  for (let j = 0; j < CHUNK; j++) {
    const row = [];
    for (let i = 0; i < CHUNK; i++) {
      const tx = ox + i, ty = oy + j, c = codeAt(seed, tx, ty);
      row.push(c === WATER ? WATER_T : c === SAND ? SAND_T : c * 2 + (hash(tx, ty, seed + 3) < 0.3 ? 1 : 0));
      if (c >= WATER || Math.hypot(tx, ty) < 5) continue;
      const b = BIOMES[c], r = hash(tx, ty, seed + 4); // tall props are thinned: their sprites cover several tiles
      let acc = 0;
      for (const [kind, dens] of b.props) {
        acc += dens * (SPARSE[kind] || 1);
        if (r < acc) {
          props.push({ kind, tex: kind + '_' + c, res: resourceOf(kind, b), key: tx + ',' + ty,
            x: tx * TILE + TILE * 0.25 + hash(tx, ty, seed + 5) * TILE * 0.5, y: ty * TILE + TILE });
          break;
        }
      }
    }
    tiles.push(row);
  }
  return { tiles, props };
}
