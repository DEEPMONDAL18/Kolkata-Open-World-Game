# Kolkata • Park Street game handoff

## Message for the next chat

Continue editing the existing Kolkata browser game. Read this handoff, `kolkata/PROGRESS.md`, and `audit/Step-3.md` first. Preserve the map boundary, existing venues, player, save data and controls. Start with Step 4 performance work. Reproduce the High daytime stutter, measure the cause and report before and after results. Ask before installing packages, downloading new assets, publishing or making large changes.

## What to open

The editable project is `kolkata/`. This is a snapshot. Changes in another workspace stay there until you bring the edited files back. On the original Mac, a new Codex chat opened in the original project directory can work directly on the same files.

- `kolkata/src/` contains the game logic, renderer and scene generation. Start at `main.js` and `play.js`.
- `scene.js`, `city.js`, `batch.js` and `optics.js` handle rendering. `avatar.js`, `people.js` and `tailor.js` handle character motion and appearance.
- `interiors.js`, `shops.js`, `venue-data.js`, `table.js`, `lounge.js` and `club-floor.js` handle venues and activities.
- `kolkata/public/` includes the processed map and all 11 textures, including the playable character. The original OpenStreetMap extract is in `kolkata/data/`. Keep the existing credits.
- `audit/` contains the reference guide, map inventory, test reports and frame measurements. Referenced photographs are not included. Browser saves are separate from the project.

## Run and verify

From the folder containing this file, open a terminal and run `cd kolkata`. On the original Mac the dependencies are already installed. On a clean machine, the ZIP omits generated files and installed packages. Use Node.js 22.12 or later and, with permission to download dependencies, run `npm ci` once. The lockfile pins Three.js 0.180.0 and Vite 7.3.8. Do not run the map downloader.

Run `npm run dev` and visit http://localhost:5173/ on that machine. If the original game is already running, use `npm run dev -- --port 5174` for the separate copy and visit http://localhost:5174/. A local preview URL only works on the computer running the server.

Run these checks from `kolkata/` after changes.

```sh
node scripts/test.mjs
node scripts/audit-map.mjs
node scripts/test-game.mjs
node scripts/test-venues.mjs
node scripts/test-motion.mjs
npm run build
```

## Current state

The existing area contains 18 travel points, 115 business entrances and six Metro gates. There are 56 menus. Related shops share room styles. Character and club work was prioritised. Keep the adult club interaction consensual and fade to black. Keep the offline weather fallback and fixed Kolkata coordinates.

The target is 60 FPS on High and stable 30 FPS on Low on Apple Silicon. Chrome Medium was the most consistent in the latest short tests. High showed a 984 ms stall. Safari only completed the Low benchmark. Distinguish timed tests from on-screen readings.

After Step 4, the requested order is renderer support, lighting, wet surfaces, materials and details, crowd quality, then preset and browser verification. Report frame time and FPS after each stage. Keep any new locations or map expansion out of the build. The current city is a stylised reconstruction.
