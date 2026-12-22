// Order = biome code (0-11). Codes 12 = water, 13 = beach. Tile index: biome i -> 2i / 2i+1, water 24, sand 25.
// Art for each biome is the Craftpix pack recolored per biome (see public/assets/pack).
export const WATER_T = 24, SAND_T = 25;
const B = (name, amb, map, props, ore) => ({ name, amb, map, props, ore });
export const BIOMES = [
  B('Ancient Forest', [0x2a5a2a, 0.06], '#3f7d3a', [['tree',0.1],['bush',0.04],['rock',0.02]]),
  B('Dark Forest', [0x001a10, 0.18], '#1f4a26', [['tree',0.2],['bush',0.05],['rock',0.02]]),
  B('Mushroom Forest', [0x8030a0, 0.1], '#7a4a8a', [['mushroom',0.1],['bush',0.05],['rock',0.02]]),
  B('Swamp', [0x405a20, 0.12], '#4a5a34', [['tree',0.06],['bush',0.08],['rock',0.03]], 'Clay'),
  B('Rocky Highlands', [0xaaaaaa, 0.04], '#8a8478', [['rock',0.09],['bush',0.03],['tree',0.02]], 'Iron Ore'),
  B('Volcanic Wasteland', [0xff4000, 0.1], '#6a2a1a', [['rock',0.08],['tree',0.03],['bush',0.01]], 'Copper Ore'),
  B('Frozen Mountains', [0xa0d0ff, 0.1], '#d8e8f0', [['tree',0.08],['rock',0.05],['bush',0.02]]),
  B('Crystal Valley', [0x40c0ff, 0.1], '#4ad0e8', [['crystal',0.1],['rock',0.03],['bush',0.03]]),
  B('Abandoned Village', [0xc0a060, 0.06], '#8a7a4a', [['hut',0.02],['tree',0.04],['bush',0.05],['rock',0.02]]),
  B('Ancient Ruins', [0xd0c080, 0.06], '#a09a86', [['pillar',0.04],['rock',0.05],['bush',0.03]]),
  B('Underground Caves', [0x000010, 0.28], '#2a2a34', [['rock',0.12],['crystal',0.03],['mushroom',0.03]], 'Gold Ore'),
  B('Corrupted Lands', [0x8000c0, 0.14], '#6a2a8a', [['tree',0.07],['crystal',0.04],['rock',0.03]])
];
export const CODE_COLORS = [...BIOMES.map((b) => b.map), '#2f6fa8', '#d8c27a'];
export const HP = { tree: 3, bush: 1, rock: 4, crystal: 4, mushroom: 2, pillar: 5, hut: 6 };
export const VARIANTS = { tree: 9, bush: 3, rock: 7, crystal: 2, mushroom: 3, pillar: 1, hut: 1 }; // sprite variants per kind in the atlas
// Trunk/base collider width in px (bushes are walk-through).
export const collW = (kind, w) => (kind === 'bush' ? 0 : kind === 'tree' ? 8 : kind === 'mushroom' ? 6 : Math.round(w * 0.8));
export const resourceOf = (kind, b) =>
  ({ tree: 'Wood', bush: 'Fiber', crystal: 'Crystal', mushroom: 'Spores', pillar: 'Ancient Fragment', hut: 'Wood' })[kind] || b.ore || 'Stone';
