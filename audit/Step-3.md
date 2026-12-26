# Park Street • Locations, people and dining

[Play the game](http://localhost:5173/) · [Location guide and reference links](./Venue-references.html) · [Map inventory](./Step-3-inventory.csv) · [Raw frame measurements](./Step-3-frames.csv) · [Controls](../kolkata/README.md)

## What changed

The game still uses the original map, with 18 travel points, 115 business doors and six Metro entrances. The map data and boundary code match their earlier copies byte for byte. The inventory contains 22,315 rows and includes five new bench and planter arrangements inside Allen Park. The earlier [Step 1 audit](./Step-1.html) and [Step 2 exterior report](./Step-2.md) describe the baseline, access repairs, player motion and club.

| Area | Changes in the game |
| --- | --- |
| Restaurants and cafés | 56 dining rooms, three choices each. The host welcomes you, the character sits, the waiter delivers the order and the player eats or drinks and pays. The service sequence uses a spoon or cup. Other diners have seats and food. |
| Peter Cat, Trincas and Flurys | Peter Cat has red lamps, green place mats, patterned carpet and a plated chelo kebab. Trincas has a stage and instruments. Flurys has a checked floor, a chandelier and a pastry counter. |
| Retail and services | Bookshelves, clothing racks, cases of jewellery, guitars, tyre racks, furniture displays, numbered counters and other fittings reflect each business type. Clerks and customers occupy the shops. Most retail items are scenery. |
| Metro | Park Street has striped columns and Maidan has mosaic columns. The platform has seating, tactile strips, multilingual signs, commuters and a clock. Signs and column finishes switch on arrival. Waiting passengers stay off the train during travel. |
| Outdoor locations | College arches, railings, architectural details at the Asiatic Society, cemetery plaques, Allen Park seating and nearby groups of pedestrians. The college retains its existing gate and grounds. No classroom or museum rooms were added. |
| People | The 114 non-club rooms have 673 staff and visitor positions in total. The game renders the occupied room. After Hours has five bystanders or staff and four separately animated roles. The Metro adds four seated passengers on the platform, ten standing and six in the train. |
| Clothing | A correction to the upper jeans follows the back of the hoodie while walking. The lower legs keep their existing motion. The regression test checks the rear waistband at 30 and 60 updates per second. |

The city is a stylised approximation. The 49 room styles plus After Hours share building blocks, and rooms in the same category can look alike. The [guide](./Venue-references.html) distinguishes photographs, listings and comparisons. Some photos could not be inspected or did not establish the correct branch. Room proportions, stock and the people inside are interpretations. The added art uses original geometry, procedural surfaces and existing assets. No new textures, libraries or map data were downloaded. The 178 unmatched source markers remain outside the set of existing doors.

## How to try it

Select Peter Cat from the location menu. Use **T** for daylight if the doors are closed. Walk to the entrance and press **F**. Take a couple of steps inside, press **F** to meet the host and **F** to sit. Select **1–3**. Press **F** when the meal arrives and **F** to settle the bill. **X** or **Esc** cancels before eating. New games start with ₹500. Jobs replenish the balance and local saves keep it. The dishes and prices are fictional. I tested the full sequence at Peter Cat and confirmed that a ₹90 order left ₹410.

Press **M** for the Metro. Enter with **F**, take the stairs and approach the middle of the platform. Use **F** to board when the train arrives and **F** again to leave at the destination.

Press **L** for After Hours. Use **W** to approach, **F** to enter and **F** again on the floor to dance. Near Mira, **I** asks for private time after a duet has started. Both characters are adults. **Enter** confirms, **X** or **Esc** declines or cancels. The game fades to black and returns to the floor. **U** toggles audio.

## Frame measurements

**Medium is the most consistent tested choice in Chrome.** The table gives daylight / rainy night FPS. Each figure represents a 360-frame sample. A dash means no completed measurement.

| Browser and run | Low | Medium | High |
| --- | ---: | ---: | ---: |
| In-app, end of Step 2 | — | — | 59.83 / 60.00 |
| In-app, new rooms and people | 60.00 / 60.00 | 60.00 / 60.01 | 60.01 / 60.01 |
| Chrome, new rooms and people | 58.22 / 58.06 | 60.00 / 60.00 | 60.00 / 60.00 |
| Safari 26.5, new rooms and people | 58.26 / 59.84 | — | — |
| In-app, after clothing fix | — | — | 60.01 / 60.01 |
| Chrome, after clothing fix | 59.67 / 60.00 | 60.00 / 60.00 | 48.65 / 59.02 |

Compared with the last Step 2 in-app run, the first Step 3 High walk added about 13,000 daytime triangles and 19,650 rainy-night triangles per frame. Average draw calls stayed around 291 and 417. Estimated texture allocation stayed at 154.58 and 157.40 MiB. The club gained 64 triangles at the same 138 calls. The difference of 0.18 FPS by day and 0.01 at night is within the variation across runs.

The final High Chrome walk had six frames above 34 ms and a worst frame of 984.3 ms. Its median was 16.7 ms and 95th percentile 17.7 ms. The rainy walk had one 83 ms frame. In-app High stayed near 60 after the clothing change. Changes in browser load, number of visible objects and travel distance prevent isolating the cost of the clothing adjustment from these measurements. The Low runs exceeded the target on average, with occasional stalls. Sustained 60 FPS on High and uninterrupted 30 FPS on Low are unproven.

The Safari benchmark stopped reporting after Low. A retry stalled on the loading screen. The normal game opened in Safari, showed live weather and allowed a switch to High. Its counter briefly showed 4 FPS on switching, 28 during the first walk and 58 later. Those spot readings use a different window and weather. Safari did not expose the GPU timer.

| Chrome on Medium, stationary | FPS | CPU ms | GPU ms | Calls | Triangles | Est. 2D textures |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| After Hours | 60 | 1.75 | 5.04 | 138 | 83,124 | 113.66 MiB |
| Peter Cat | 60 | 1.54 | 5.60 | 42 | 83,552 | 116.07 MiB |
| Oxford Bookstore | 60 | 1.10 | 3.77 | 38 | 74,242 | 121.15 MiB |
| Maidan, Gate 1 | 60 | 1.61 | 4.30 | 116 | 122,832 | 31.08 MiB |

The local test used Three.js r180 with WebGL 2 on the Apple M1 Mac, a 910 × 902 CSS viewport and a pixel ratio of 2. Buffers measured 819 × 811, 1092 × 1082 and 1365 × 1353. The walks started at Park Street with a time preview and 105 or 90 warm-up frames. Interiors had 140 warm-up frames at the entrance. These runs exclude time to open the door or compile the first frame. CPU and GPU work can overlap. Texture estimates count tracked allocations and exclude unobserved driver memory.

## Checks and limits

The production build and five automated test scripts passed. Vite warned about the 504.28 kB Three.js chunk. Tests cover all travel points, route limits, shop and station transitions, seating, menu cancellation, insufficient funds, 168 successful orders and payments, Metro travel from all six gates, dancing, consent and cancellation, vehicles and weather fallback. No blocked business entrances were reported. Geometry and interaction checks do not establish visual accuracy at every address.

The separate performance and renderer stages are still open. This version does not deliver the full requested WebGPU, compression, temporal upscaling, lighting, wet-surface and crowd upgrades. The existing boundary remains fixed.
