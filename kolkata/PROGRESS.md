# Park Street progress

## Current build

[Play locally](http://localhost:5173/) · [Controls](README.md) · [Location guide](../audit/Venue-references.html) · [Test report](../audit/Step-3.md)

The original walking and driving boundary is locked. The game has 18 travel points, 115 business entrances and six Metro gates. The existing streets include pedestrians, rideable vehicles, traffic, a tram and weather. The map and jobs screen includes local saves. The restaurant service, player motion, club and Metro trips have automated tests.

The city and interiors are stylised reconstructions. Many facades and furnishings repeat. The guide distinguishes photographed details from inferred layouts. High can still stall. Medium is the default.

## Start on this Mac

```sh
cd kolkata && npm run dev
```

Open [the game](http://localhost:5173/) in Chrome or Safari. See README.md for the controls.

## Verification

Run these commands in the game folder with the installed dependencies.

```sh
node scripts/test.mjs
node scripts/audit-map.mjs
node scripts/test-game.mjs
node scripts/test-venues.mjs
node scripts/test-motion.mjs
npm run build
```

[Step 1](../audit/Step-1.html) records the initial audit. [Step 2](../audit/Step-2.md) covers exteriors, movement and After Hours. [Step 3](../audit/Step-3.md) covers the existing interiors and location-specific changes.

## Remaining work

The separate renderer and performance phases in the brief remain open. Keep the current map and approvals for any new downloads or installations.
