# Kolkata Open World Game

Explore a stylized Kolkata in a third-person browser game built with Three.js and Vite. Walk along Park Street, visit Victoria Memorial, drive through traffic and investigate Raj’s extortion racket across two fictional markets.

## Run locally

Use Node.js 22.20 or newer, npm and a desktop browser with WebGL 2. From the repository root, run

```sh
cd kolkata
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/). The map and artwork are included. Live weather is optional.

| Key | Action |
| --- | --- |
| WASD / Shift | Walk / run |
| 1 / 7 | Visit Park Street / Victoria Memorial |
| [ / ] | Travel to the two colonies |
| F | Interact with someone or enter a venue |
| L | Visit After Hours |
| K | Open the map, jobs and save menu |
| G | Adjust graphics settings |

Read the [city guide](PLAY-CITY.md) for the main story, adult-only venues and controls. The [landmark guide](PLAY-LANDMARKS.md) covers the models and their references.

## Build and verify

From `kolkata/`, run `npm run build` for a static build in `dist/` or `node scripts/offline.mjs` for a standalone HTML file. Run `node scripts/test-city.mjs` for the city gameplay checks and `node scripts/test-landmarks.mjs` for the landmark checks.

The application lives in [kolkata/src](kolkata/src). [kolkata/public](kolkata/public) contains the playable map and textures. Development skills and their license notices are in [kolkata/.agents](kolkata/.agents). The [audit](audit) directory contains earlier map and performance reports.

The characters and story are fictional. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
