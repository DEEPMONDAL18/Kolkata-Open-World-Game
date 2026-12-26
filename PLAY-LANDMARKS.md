# Kolkata · Park Street and Victoria Memorial

Open the private preview in a desktop browser with WebGL 2 and a keyboard. The first load includes the local map, character sheets and architectural textures. The map and models work without a live weather connection.

| Key | In the game |
| --- | --- |
| 1 | Return to Park Street and see the festival lights, shop signs and balconies |
| 7 | Arrive in the Victoria Memorial gardens. Walk forward along the path and up the front steps |
| O | Toggle a moving view of the nearby landmark. Drag to change the angle and scroll to change height |
| T | Cycle through Kolkata time, daylight, sunset and night |
| W A S D / Shift | Walk / run |
| L | Go to After Hours. Walk to the door and press F |
| W + D, then F | Approach Raj on the right inside the nightclub and open his shop |
| Enter / X | Buy / cancel |
| K | Open the map, jobs and local save controls |

Raj is a fictional character based on the reference photos. The new locations are stylised exterior models. Victoria Memorial's entrance is accessible as far as the doors. There is no museum interior. Park Street's illuminated span is a decorative festival interpretation. The architecture, signage, lights and clock are artistic approximations.

## Editable project

The source is in `kolkata/`. Keep `public/` with the source. Use Node.js 22.12 or newer. Run `npm ci` and `npm run dev`, then visit http://localhost:5173/ in the same environment. The optional `node scripts/offline.mjs` command writes a single HTML file. For production hosting, use `npm run build` and serve the generated `dist/` directory at the web root.

The earlier handoff and audit describe previous versions. For this edition see `kolkata/README.md`. Check the new geometry with `node scripts/test-landmarks.mjs` and Raj's shop with `node scripts/test-raj.mjs`.

## Model sources

The building geometry is generated from the local map and original Three.js primitives. Park Street uses `src/park-street.js` and `src/buildings.js`. Victoria Memorial uses `src/stone.js` and `src/parterre.js`. Both travel points are defined in `src/places.js`. The optional landmark camera lives in `src/landmark-view.js`. GLB export instructions are in `scripts/export-landmarks.js`. The exported files show static geometry. Use the game for moving characters, lighting, weather and the clock.

The [Park Mansions photograph](https://www.telegraphindia.com/west-bengal/calcutta/fire-at-kolkatas-park-mansions-office/cid/1789664) and [Victoria Memorial photograph](https://www.buddhaair.com/blog/stop-thinking-and-just-aim-for-kolkata-city-that-captivates-soul) informed the exterior modelling. Both were used as visual references only.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
