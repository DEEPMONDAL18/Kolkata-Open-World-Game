# Park Street · Kolkata

## City edition

Open [the city guide](../PLAY-CITY.md) for controls and the new storyline. Press **[** and **]** to reach the colonies. Go right to the first gold shop sign and press **F** for evidence against Raj. **L** takes you to the club. Press **X** outside to visit Velvet Lane (21+). Save progress with **K** on a safe street.

## Landmark edition

Press **1** for Park Street, **7** for Victoria Memorial, or **L** for After Hours and Raj. Use **O** on foot near either landmark to start or leave the moving view. Drag to explore. **T** cycles the time of day. See [the landmark guide](../PLAY-LANDMARKS.md) for details.

## Start playing

If the game is already running, open [localhost:5173](http://localhost:5173/). Otherwise, from the extracted folder containing START-HERE.md, run the following command after setting up dependencies.

```sh
cd kolkata && npm run dev
```

Leave Terminal open and go to [localhost:5173](http://localhost:5173/) in Chrome or Safari. Click the street to give the game keyboard control. Press Control + C in the Terminal window when you're finished. If Terminal says the port is already in use, the game may already be running at that link.

## Explore on foot

| Control | Action |
| --- | --- |
| W A S D | Walk forward, left, backward and right relative to your view |
| Shift + movement | Run |
| Space | Jump |
| Drag on the street, or use the arrow keys | Turn the camera and look up or down |
| Scroll | Move the camera closer or farther away |
| R or 1 | Return to Park Street |
| 2 | Visit the Chowringhee crossing |
| 3 | Visit the Asiatic Society |
| 4 | Visit Allen Park |
| 5 | Visit St. Xavier’s College |
| 6 | Visit South Park Street Cemetery |
| G | Open graphics settings and the control guide |
| H | Hide or show the tips |
| Escape | Close a menu |

Click the location in the top left for the same list of places. The number at the top right is the frame rate, or pictures drawn each second. Medium is the default. Select Low if the Mac feels warm. High draws distant buildings and sharper shadows. The browser remembers your choice. After six seconds without input, the game aims for 30 frames per second to save power. It returns to full speed when you move. The game stops drawing when the browser reports that its tab is hidden.

Press **C** for a closer look at the player. Use **E** to enter or leave a vehicle and **V** to switch vehicles. Press **T** for time previews and **P** for weather previews. Live conditions use fixed Kolkata coordinates and have an offline fallback. Weather data by [Open-Meteo](https://open-meteo.com/).

## Shops, restaurants and Metro

Use the location list at the top left. **7** visits Victoria Memorial, **8** Flurys, **9** Oxford Bookstore, **0** Trincas, **M** the Metro and **Y** the tram. Press **T** to preview daytime if a shop is closed. Businesses open from 8 am to 10 pm in the game, except After Hours. The college gate uses 7 am to 6 pm Monday to Saturday.

Walk toward a door and press **F** when the entrance prompt appears. Walk a few steps past the threshold. In a restaurant, press **F** to meet the host, then **F** to sit. Choose an affordable dish with **1**, **2**, **3** or the menu buttons. The waiter brings it over. Press **F** to eat or drink and **F** again to pay. **X** or **Esc** cancels before you begin eating. Return to the entrance and press **F** to leave.

A new game starts with ₹500. Complete jobs to earn more. Use **K** to open the map, choose a job, or save from a safe street on foot. Resume a save to recover its balance. The game uses fictional prices.

At either Metro station press **F** at the gate, walk downstairs to the centre of the platform and wait for the train. Press **F** to board. Press **F** on arrival to leave at the other station.

See the [searchable location guide](../audit/Venue-references.html) for business names, menus, personnel, colours and sources. The [venue test report](../audit/Step-3.md) covers checks and performance.

## Meet Raj at After Hours

Raj is a fictional mafia boss. He stands on the right by the bar. The player remains the original lead.

1. Press **L**, walk forward with **W** to the door, then **F** to enter.
2. Walk diagonally forward and right with **W+D**. Press **F** at “Talk to Raj”. **Enter** buys a pistol and 12 rounds for ₹300, and **X** cancels. Return for 12 more rounds at ₹50 a box. Capacity is 48.
3. Walk back to the double doors with **S+A** and press **F** at the exit prompt. You can also press **1** to return to Park Street.
4. On foot outside, **Z** draws or holsters the pistol. Turn with the left and right arrows or drag the view. A red ring marks a pedestrian in range. Press **J** to shoot. A hit kills the marked NPC. Shots alert the police, even on a miss. With the gun put away, **J** is the original close attack.
5. Use **K → Save** on a safe street to keep money, pistol ownership and ammunition. Load in the same browser and location. Earlier saves start without a gun. Fast travel resets the pursuit and fallen pedestrians and keeps your purchases.

The face and suit are original generated textures based on the supplied references. The head has a sculpted front and profile with a moving gaze. It approximates the reference photos within the game's visual style. The club, shop and character are fictional.

### Editing

- `src/raj.js` contains the model, movement, position and lighting. The corresponding sheets are `public/textures/raj-face.png` and `public/textures/raj-suit.png`.
- `src/deal.js` defines the prices, ammo limits and dialogue view. `src/pistol.js` handles marking and firing. Run `node scripts/test-raj.mjs` to check the new mechanics.
- After installing the pinned dependencies, `node scripts/offline.mjs` builds a self-contained `Kolkata-Play.html`. Open it in a desktop browser with WebGL 2. The original live weather feature falls back to clear skies offline.

## After Hours

The fictional 21+ club is always open. Press **L**, walk to the entrance with **W**, and press **F** when the prompt appears. Walk toward the stage. Press **F** to dance with Mira or move farther away to dance solo. Press **F** again to stop. **U** toggles sound.

During a duet, wait for the invitation prompt. **I** asks for private time. Mira is 26 and both characters are adults. **Enter** confirms her invitation and starts a brief fade to black. **X** or **Esc** declines or cancels. You return to the dance floor. Walk back to the entrance and press **F** to leave.

See the [test report and references](../audit/Step-2.md) for measurements and limits.

## How closely the game matches Kolkata

The street network, building outlines, parks, ponds and place names come from the stored OpenStreetMap data. You start on the mapped centreline about 38 metres from the requested coordinates. The playable area extends about 1.1 km from those coordinates, with the existing extensions around the cemetery and Victoria Memorial. Turn back at the boundary or press 1.

The artwork is an interpretation. The game uses recorded heights first, then available floor counts, then estimates. The pavement widths, windows, façades, poles, foliage, signs, bridges and parked cars are approximations. Some details repeat. Roads are level except for simplified flyovers. Some buildings have playable interiors. The 115 existing business entrances use 49 shop and dining styles plus the club. Related businesses share base layouts. Interior dimensions and fittings are estimates. The visual references included [Park Street on Google Maps](https://www.google.com/maps/place/Park+Street,+Kolkata,+West+Bengal,+India/) and [a street photograph near Flurys](https://img.staticmb.com/mbcontent/images/uploads/2023/1/park-street-kolkata.jpg). The game uses original generated surface images and 3D shapes. No third-party photographs or Google imagery are packaged in it.

## Local files and credits

Three.js draws the world. Vite serves the game files on your Mac. Both are already installed in this folder. All artwork and map data are local. You can play without internet after starting the local server.

Map data © OpenStreetMap contributors, available under the [Open Database License](https://www.openstreetmap.org/copyright). The local derived map is also available under ODbL 1.0. The saved Overpass response is in `data/park-street.osm.json`, and the game reads `public/data/kolkata.json`. The game never contacts Overpass.
