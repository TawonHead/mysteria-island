[README.md](https://github.com/user-attachments/files/36630471/README.md)
# Mysteria Island: The Lost World
2D top-down pixel-art survival RPG (Phaser 3 + Vite), landscape-first for mobile.

## Run locally
```bash
npm install
npm run dev        # desktop: http://localhost:5173
```
Phone testing: same Wi-Fi, open the "Network" URL Vite prints. Add `?touch` to the URL to force touch controls on desktop.

## Art
Character: LPC sprites, see `CREDITS.md` (attribution required). Tiles/props are placeholder art generated in code.

## World
Infinite seeded world, 12 biomes, saved automatically in your browser (IndexedDB). Open the URL with `?reset` to start over or `?seed=123` for a specific new world.

## Controls
Desktop: WASD/arrows move, Space/J/click attack & harvest, M map, Shift dodge, wheel zoom.
Mobile: left-half joystick, ATK (also harvests) and DODGE buttons, tap the minimap for the map, `[ ]` fullscreen.

## Build / deploy
```bash
npm run build
git init && git add . && git commit -m "Phase 1 foundation"
git branch -M main
git remote add origin https://github.com/<you>/mysteria-island.git
git push -u origin main
```
Then GitHub repo → Settings → Pages → Source: **GitHub Actions**. Each push to `main` redeploys.

## Roadmap
1 Foundation ✅ · 2 World generation/chunks ✅ · 3 Survival · 4 RPG progression · 5 Combat/bosses · 6 Inventory/crafting · 7 Farming · 8 Building · 9 World content · 10 Polish/release
