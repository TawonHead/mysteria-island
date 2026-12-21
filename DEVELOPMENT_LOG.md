[DEVELOPMENT_LOG.md](https://github.com/user-attachments/files/36656417/DEVELOPMENT_LOG.md)
# Development Log

## Phase 1 – Foundation ✅
- Vite + Phaser 3 project, modular layout (core / scenes / entities / systems / data / ui).
- 16:9 base (480x270+), widened up to 20:9; FIT scaling, crisp pixels, portrait "ROTATE" overlay (game pauses).
- Seeded island, tilemap ground (grass, dark grass, sand, water), trees/bushes/rocks, shadows, depth sorting.
- Player: 8-way movement, facing sprites, attack (slash + rustles foliage), dodge dash, arcade collisions.
- Smooth camera follow, bounds, wheel zoom. Floating joystick + ATK/DODGE touch buttons. Fullscreen button.

## Phase 2 – World generation ✅
- Infinite seeded world: `codeAt(seed,x,y)` is a pure function (elevation/temperature/moisture/rarity noise) -> 12 biomes + water + beach.
- 16x16-tile chunks streamed in a 5x5 ring around the player, unloaded beyond 7x7 (ChunkManager). Same seed = same terrain on every revisit.
- Per-biome ground tiles, vegetation/resource props (palette-generated pixel art), atmosphere tint and biome title.
- Harvestable resources: hit trees/rocks/crystals/etc. with ATK; yields Wood, Stone, Iron/Copper/Gold Ore, Clay, Crystal, Fiber, Spores, Ancient Fragment.
- Persistence (IndexedDB, slot1): seed, position, explored chunks, harvested props, gathered resources. Autosave every 10s + on tab hide.
- Exploration: tap minimap (top-right) or press M for the full fog-of-war map.
- Dev URLs: `?reset` wipes the save, `?seed=123` picks a seed for a new world.

## Phase 2.5 – LPC character ✅
- World scale moved to 32px tiles (placeholder art pixel-doubled); old saves are converted automatically.
- Player uses the LPC spritesheet: walk, slash (attack), run (dodge) animations in 4 directions.
- In-game credits via the [i] button; CREDITS.md added.

## Phase 2.6 – Scale pass ✅
- Biome noise scales ~3x larger (patches ~100+ tiles wide); spawn forest radius 14 tiles.
- Trees (~128px), huts, pillars, giant mushrooms and crystals redrawn well above player height (~52px); tall props are thinned so canopies do not overlap everything.
- NOTE: terrain changed for existing seeds - open the game with `?reset` once.

## Known issues / not yet built
- Inventory/Interact buttons and quick slots arrive with Phases 4–6 (no fake buttons).
- Non-integer FIT scale on some phones gives slightly uneven pixels; revisit in Polish phase.
- Orientation change onto a different aspect ratio reloads the page (nothing to save yet).
- Chunk props are created/destroyed per chunk (no pooling yet) - pooling planned for Phase 10.
- Water is not animated yet; monsters/dungeons/hidden locations come in Phases 5 and 9.
- Biome borders are hard edges (no tile blending yet).
- Not yet verified on real hardware: test `npm run dev` on your phone and report issues.
