# Development Log

## Phase 1 – Foundation ✅
- Vite + Phaser 3 project, modular layout (core / scenes / entities / systems / data / ui).
- 16:9 base (480x270+), widened up to 20:9; FIT scaling, crisp pixels, portrait "ROTATE" overlay (game pauses).
- Seeded island, tilemap ground (grass, dark grass, sand, water), trees/bushes/rocks, shadows, depth sorting.
- Player: 8-way movement, facing sprites, attack (slash + rustles foliage), dodge dash, arcade collisions.
- Smooth camera follow, bounds, wheel zoom. Floating joystick + ATK/DODGE touch buttons. Fullscreen button.

## Known issues / not yet built
- Inventory/Interact buttons and quick slots arrive with Phases 4–6 (no fake buttons).
- Non-integer FIT scale on some phones gives slightly uneven pixels; revisit in Polish phase.
- Orientation change onto a different aspect ratio reloads the page (nothing to save yet).
- Not yet verified on real hardware: test `npm run dev` on your phone and report issues.
