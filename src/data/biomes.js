// Order = biome code (0-11). Codes 12 = water, 13 = beach. Tile index: biome i -> 2i / 2i+1, water 24, sand 25.
export const WATER_T = 24, SAND_T = 25;
const B = (name, g, fol, rock, trunk, amb, map, props, ore) => ({ name, g, fol, rock, trunk, amb, map, props, ore });
const GR = ['#55555e', '#6e6e78', '#8c8c96'];
export const BIOMES = [
  B('Ancient Forest', ['#3f7d3a', '#447f3c', '#4a8c43', '#356b32'], ['#1d4a29', '#2c6a35', '#4a9c50'], GR, '#6b4423', [0x2a5a2a, 0.06], '#3f7d3a', [['tree', 0.1], ['bush', 0.04], ['rock', 0.02]]),
  B('Dark Forest', ['#2c5a2f', '#305f33', '#234a26', '#35683a'], ['#10301c', '#1c4a2a', '#2d6a3c'], GR, '#3a2814', [0x001a10, 0.18], '#1f4a26', [['tree', 0.2], ['bush', 0.05], ['rock', 0.02]]),
  B('Mushroom Forest', ['#4a3a5a', '#503f62', '#5e4a73', '#3a2c48'], ['#a02f5e', '#d4487a', '#f08cb0'], GR, '#6b4423', [0x8030a0, 0.1], '#7a4a8a', [['mushroom', 0.1], ['bush', 0.05], ['rock', 0.02]]),
  B('Swamp', ['#3b4a2c', '#35432a', '#4a5a34', '#2a3620'], ['#1e3a22', '#2f5230', '#5a7a3a'], ['#4a4a3a', '#66664e', '#8a8a6a'], '#3a2e1c', [0x405a20, 0.12], '#4a5a34', [['tree', 0.06], ['bush', 0.08], ['rock', 0.03]], 'Clay'),
  B('Rocky Highlands', ['#7a7468', '#847d70', '#908a7c', '#665f54'], ['#3a4a2c', '#4e6038', '#6a7e4c'], ['#4a4a52', '#6a6a74', '#9a9aa6'], '#5a4a3a', [0xaaaaaa, 0.04], '#8a8478', [['rock', 0.09], ['bush', 0.03], ['tree', 0.02]], 'Iron Ore'),
  B('Volcanic Wasteland', ['#3a2a2a', '#432f2e', '#5a3a34', '#2a1c1c'], ['#1a1414', '#2e2220', '#e8571f'], ['#2a2224', '#3e3234', '#c0461a'], '#2a1c1c', [0xff4000, 0.1], '#6a2a1a', [['rock', 0.08], ['tree', 0.03], ['bush', 0.01]], 'Copper Ore'),
  B('Frozen Mountains', ['#d8e8f0', '#cfe0ea', '#ffffff', '#b8d0e0'], ['#2a5a50', '#3e7a6c', '#e8f4f8'], ['#6a7a8a', '#8a9aaa', '#dce8f0'], '#5a4a3a', [0xa0d0ff, 0.1], '#d8e8f0', [['tree', 0.08], ['rock', 0.05], ['bush', 0.02]]),
  B('Crystal Valley', ['#3a4a6a', '#3f5072', '#5a70a0', '#2c3a58'], ['#2a8aaa', '#4ad0e8', '#c0f4ff'], ['#3a4a6a', '#5a70a0', '#8aa0d0'], '#3a4a6a', [0x40c0ff, 0.1], '#4ad0e8', [['crystal', 0.1], ['rock', 0.03], ['bush', 0.03]]),
  B('Abandoned Village', ['#6a7a3a', '#6f7f3e', '#7e8e46', '#5a6a30'], ['#2c5a30', '#3d7a40', '#5a9a50'], GR, '#6b4423', [0xc0a060, 0.06], '#8a7a4a', [['hut', 0.02], ['tree', 0.04], ['bush', 0.05], ['rock', 0.02]]),
  B('Ancient Ruins', ['#8a8470', '#908a76', '#a09a86', '#706a58'], ['#3a5a30', '#4e7a3e', '#6a9a50'], ['#6a6658', '#8a8674', '#b0ab98'], '#5a4a3a', [0xd0c080, 0.06], '#a09a86', [['pillar', 0.04], ['rock', 0.05], ['bush', 0.03]]),
  B('Underground Caves', ['#2a2a34', '#2e2e3a', '#3a3a48', '#1e1e28'], ['#2a4a5a', '#3a6a80', '#6ac0e0'], ['#1a1a22', '#2e2e3a', '#4a4a5a'], '#2a2a34', [0x000010, 0.28], '#2a2a34', [['rock', 0.12], ['crystal', 0.03], ['mushroom', 0.03]], 'Gold Ore'),
  B('Corrupted Lands', ['#3a2448', '#432a52', '#5a3470', '#2a1a36'], ['#2a1038', '#4a1c68', '#c040ff'], ['#2a1a34', '#4a2a60', '#8a50b0'], '#2a1030', [0x8000c0, 0.14], '#6a2a8a', [['tree', 0.07], ['crystal', 0.04], ['rock', 0.03]])
];
export const CODE_COLORS = [...BIOMES.map((b) => b.map), '#2f6fa8', '#d8c27a'];
export const HP = { tree: 3, bush: 1, rock: 4, crystal: 4, mushroom: 2, pillar: 5, hut: 6 };
export const COLL = { tree: 8, rock: 12, crystal: 10, mushroom: 8, pillar: 10, hut: 20 }; // trunk collider width (bush = walk-through)
export const resourceOf = (kind, b) =>
  ({ tree: 'Wood', bush: 'Fiber', crystal: 'Crystal', mushroom: 'Spores', pillar: 'Ancient Fragment', hut: 'Wood' })[kind] || b.ore || 'Stone';
