# Kolkata · The two markets

Open the game on a desktop with a keyboard and WebGL 2. Click the street. Walk with WASD, run with Shift, and turn by dragging or using the arrow keys. The place menu at the top left offers fast travel. Press G to lower the graphics setting if crowds slow your computer down. Press T to switch between daylight, dusk and night.

## End Raj’s racket

Raj collects ₹15 on every sale in the two colonies. The stall signs show base prices, and the interaction prompt shows the full cost. Two shopkeepers have records that can put an end to the collections. You can visit them in either order. You do not need to buy a weapon to finish the story.

| Where | How to play |
| --- | --- |
| Park Street Colony | Press **[**. Move right with **D** to Bose Tea Cabin, the first gold sign. Press **F** for the ledger. |
| Memorial Colony | Press **]**. Move right to Roy’s Kitchen and use **F** for the signed payment list. |
| After Hours | Press **L**, walk forward to the door and press **F**. Inside, move diagonally forward and right with **W + D**. Press **F** at Raj's booth. |
| Confrontation | With both records, press **I** in the booth dialogue to send the evidence. The shopkeepers pay ₹650 once, and all 24 stalls stop paying Raj. **Enter** still buys the pistol or ammunition. **X** leaves. |
| Save | After leaving the club, press **K** on a safe street and choose Save. Use Load in the same browser and at the same web address. |

The shops sell local food and drinks. Walk up to a counter and use **F**. The two evidence counters sell food once you have collected their records. Purchases increase your sprint speed for 35 seconds. Fast travel cancels an active side job. It preserves the main story.

## Crowds and nightlife

**1** returns to Park Street and **7** visits the Victoria Memorial gardens. Use **O** for the landmark camera. Pedestrians move in both directions. **J** attacks at close range or fires a drawn weapon. **Z** draws and holsters the pistol outdoors. A hit can kill a pedestrian and brings police. Nearby witnesses cry out, recoil or flee. **U** toggles sound. Captions remain visible with sound off.

**X** on the street takes you to Velvet Lane, a fictional 21+ red-light district. Walk forward along the lane. The women are fictional adults aged 26 to 37. Someone nearby may invite you to be intimate. **Enter** accepts. **X** or **Esc** declines or cancels. The scene fades to black. Invitations stop during a pursuit or while you have a weapon drawn.

Raj is a fictional antagonist based on the supplied reference photos. The two colonies, businesses, nightlife district and storyline are fictional additions to a stylised Kolkata map. The new counters operate outdoors. The flats above them are exterior models.

## Editable source

The project is in `kolkata/`. Use Node.js 22.12 or newer, run `npm ci`, then `npm run dev`. Open the local address the server prints. Run `npm run build` for the static site or `node scripts/offline.mjs` to bundle the game into an HTML file. The optional live weather feed can fall back to clear skies.

- `src/neighbourhoods.js` contains site coordinates, local axes, stock, prices and adult characters.
- `src/lanes.js` builds the exteriors. `src/people.js` handles pedestrian paths and detail levels.
- `src/witnesses.js` and `src/audio.js` handle proximity, reactions and synthesised cries.
- `src/racket.js` handles the main story, buying at counters, and invitations. `src/journal.js` saves progress.
- Run `node scripts/test-city.mjs` for district access, crowd density, reactions, purchases and both story and invitation flows.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. See [the landmark guide](PLAY-LANDMARKS.md) for the earlier model credits.
