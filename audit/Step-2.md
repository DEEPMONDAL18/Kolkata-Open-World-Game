# Park Street | Exterior, player and After Hours

[Play locally](http://localhost:5173/) · [Initial inventory and bottlenecks](./Step-1.html) · [Revised inventory](./Step-2-inventory.csv) · [Door tests](./Step-2-doors.csv) · [Measured frames](./Step-2-frames.csv)

## Existing map

The saved map and boundary code match the original files byte for byte. The inventory now has 22,310 rows, including 684 ways, 1,956 building footprints, 18 destinations, both flyover sections and 2,986 pedestrian routes. Counts include generated objects and opportunities for pedestrians to spawn. Only nearby objects render at once.

| Check | Before | After |
| --- | ---: | ---: |
| Tree anchors in the flyover clearance area | 64 | 0 |
| Doors with no clear approach from six metres | 2 | 0 |
| Doors without a usable interaction point | 1 | 0 |
| Signal heads on supported posts | 14 | 35 |
| Surface road gaps flagged by the prop check | 1 | 0 |
| Generic buildings without projecting trim | 407 | 0 |

Blue Tokai moved to an accessible bay on the same building. Gitaanshi moved about 1.3 m along its wall. The probe checked 115 entrances and six Metro gates in 48 directions, sampling every 12.5 cm. There are still 178 source map markers without a matched entrance. Some are alternate labels. Turning them into places would expand the scope. No new venue was created.

The flyover clearance check also covers posts and wires. People underneath the deck no longer trigger conversation from above. There are 19 existing signal locations, and two lamps fill a 44 m Park Street gap. The gap check looks for 25 m stretches on surface roads at least 6 m wide without selected props within half the road width plus 8 m. It cannot judge whether a street looks convincing. Checks across 306 walking and 306 driving routes found no sampled boundary breaches or long straight-line fallback routes.

I refined shop doors, the Peter Cat threshold, glass frames, grilles, ribbed shutters, continuous awnings, cornices, sills, roof tank supports, drains, deck joints, reflectors and piers. Many building heights are still estimated. Repeated procedural details remain, and individual buildings have not all had an in-person visual check.

## Character and club

Movement now tracks distance travelled. A two-joint leg calculation controls heel strike and toe lift. Turning, braking, running, landing, breathing and hand movement blend with the gait. In the straight, level 2.55 m/s walk test at 30 and 60 Hz, the lower shoe stayed within 2 mm of the target plane. This test excludes uneven terrain and sharp turns.

The fictional After Hours club uses [THE Park Kolkata’s Tantra gallery](https://www.theparkhotels.com/kolkata/dining/tantra.html) as a visual reference. The entrance photos show patterned walls with low light strips. A dark ceiling grid carries fixtures over a violet panelled booth with large speakers. The game recreates these cues with original meshes, procedural patterns and locally synthesized music. The fictional characters, hours and activities belong to the game.

Press L, approach with W and press F. On the dance floor F starts or stops a dance. During a duet, I asks Mira for private time. Both characters are adults. Enter accepts her invitation, X or Esc declines or cancels, and the screen fades to black only on acceptance. You return to the same club. U toggles sound. Walk back toward the doors and press F to leave.

## Cost and frame pacing

Each cell shows daylight / rainy night FPS. The original audit and later control both used the old game. The substantial difference between those two runs shows why a single run cannot establish a speedup.

| Build | Low | Medium | High | Club on Medium |
| --- | ---: | ---: | ---: | ---: |
| [Step 1](./Frames.csv) | 60.01 / 60.01 | 60.01 / 60.00 | 52.81 / 49.21 | — |
| Unchanged control rerun | 41.46 / 42.44 | 40.68 / 38.43 | 31.77 / 33.75 | — |
| Exterior draft | 39.71 / 44.82 | 16.35 / 40.45 | 27.55 / 30.00 | — |
| Step 2 | 59.99 / 56.85 | 56.11 / 34.45 | 25.93 / 31.58 | 59.68 |
| Player | — | — | 31.22 / 23.53 | 59.83 |
| Club rebuild, CSV label “final” | 60 / 60 | 36.74 / 44.17 | 30.73 / 28.35 | 57.00 |
| Shoe, joint and club refinements | — | — | 59.83 / 60 | 60 |

- **Exteriors** reduced High geometry from 655k / 965k to 629k / 898k triangles per frame relative to the rerun. High lost 5.84 / 2.17 FPS. Medium gained 15.43 / lost 3.98 FPS. Low gained 18.53 / 14.41 FPS. I simplified the draft cables and consolidated signal hardware. The draft had a 1,566 ms Medium daylight hitch.
- **Player** reduced the stationary club view from 76,048 to 66,512 triangles and from 137 to 134 draws. High changed by +5.29 / −8.05 FPS.
- **Club** initially added 68 calls and 12,396 triangles to that view. The first rebuild lost 2.83 FPS. The street test had a 417 ms Medium daytime hitch and High 95th-percentile frames of 50.9 / 51 ms.
- **Refinements** merged static lights and rigid parts. The club then took 138 calls, 83,060 triangles, 6.66 ms GPU time and an estimated 113.66 MiB in textures. That run gained 3 FPS, while GPU time increased by 2.30 ms. The large High FPS swing also coincided with lower CPU and GPU times. It cannot be attributed to a shoe or club change alone.

The test used Three.js r180 on WebGL 2, Chromium 159 in the app, Apple M1 via ANGLE Metal. The view was 910 × 902 CSS pixels at DPR 2. Buffers were 819 × 811, 1092 × 1082 and 1365 × 1353. Each walk captured 360 frames after 105 warm-up frames at 11:00 and 90 at 21:15. The club test held the camera still for 360 frames after 140 warm-up frames, with audio off and the idle cap disabled. Walk distance varies with frame time. CPU times include submission waits, and GPU times use valid timer queries. They overlap. Texture figures estimate 2D allocations. Sustained High at 60 FPS and standalone Safari and Chrome performance remain unverified.
