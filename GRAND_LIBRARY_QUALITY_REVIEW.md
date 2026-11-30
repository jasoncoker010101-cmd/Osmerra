# Grand Library quality review

This review covers `feature/grand-library-quality-overhaul`, not the live site on `main`. The library, garden and town remain one walkable scene. All town vignettes are presentation-only; no Master Bible record or approved geography was changed.

## Problems found and fixes

| Finding | What changed |
| --- | --- |
| An eastern house encroached on the diagonal residential road, the repair-shop lot encroached on the east road, and the inn canopy reached too close to its adjacent road. | Moved the house, repair shop and inn to surveyed setbacks. Relocated the repair worker, anvil and audio with the shop. Adjusted handcarts and tested foundations, awning posts and cart shafts against the road margins. |
| Footprint, vegetation masking and interaction visibility gave different answers; gates and furniture relied on rough boxes. | Shared a spatial index of rotated or round footprints across movement, planting and sight checks. Grounded fence segments, posts, foundations and bench legs at sampled terrain heights. Constrained motion through narrow geometry with swept substeps and blocked door/gate operation in the player’s swing area. |
| Human characters read as stacked shapes; stops and turns were not held for the whole conversation. | Replaced the visible human cast with textured skinned assets. Added fitted walk/idle/talk/seated/work poses, smoothed turn and gaze, offset blinking, brow/mouth motion, terrain contact and an anchored seated pose. Dialogue suspends the active NPC’s path until it closes. Existing characters, exchanges and controls remain. |
| Outdoor walkers skipped obstructed waypoints, and some routes crossed objects or other actors. | Added short detour selection and separation around nearby actors, with movement tested against the same world footprints as the player. |
| The fountain’s opaque geometry intersected its water; the original feedback used uniform ripples. | Separated stone lips, basin floor and water surfaces. Added jets from six outlets, local impact ripples, translucent highlights and positioned water audio. Fixed a reserved GLSL identifier caught by the browser. |
| Audio was quiet by default, and interface/footstep effects bypassed the ambient master. | Enabled audio for new visits after interaction while preserving saved mute preferences. Added separate footstep, interaction and crowd sliders; routed them through one master compressor; cached step variants for grass, dirt, stone, cobbles, bakehouse boards and interior floors. |
| Exterior rendering could submit indoor furniture even when the player was outside and could not see it. | Kept the structural shell but only rendered the indoor furnishings and cast indoors or near the open entrance. Added distance-based animation update intervals, conservative animated bounds and shared model downloads. |

## Assets improved

- **Cast:** 14 humanoids, using two base rigs, multiple costume silhouettes, hairstyles, hoods and beards; eight fitted motion clips; procedural facial accents. See the [pinned asset manifest](https://github.com/marginsystems/the-lost-storm/blob/8a6d2cd9a674dfe99e55945dd6da73d225c9933a/ASSETS.md) and `GRAND_LIBRARY_ASSETS.md` for origins and licenses.
- **Props:** Textured barrels, crates, basket, bucket and hammer, plus scaled inn/workshop signage, carriage placement, and product-specific fruit, paper and seed stalls.
- **Environment:** Textured roof shingles and plaster, graded fence/bench/foundation placement, garden verge clearance, remodeled fountain and working bakehouse threshold. The architecture, plants and dog remain stylized, not scans or photoreal models.

## Review coverage

The screenshot sets show the entrance, main path, fountain, fence, gate, seating, town entrance, marketplace, residential road, workshop, NPC gathering and indoor threshold from player eye height. Viewpoints were staged in the built game; movement and interaction still used the actual input path. A landscape tablet viewport was tested separately.

| Check | Result |
| --- | --- |
| Road clearance and collision fixtures | Passed for all 24 building foundations, the awning posts and the cart footprints. Shared rotated-box and round-occluder fixtures passed. The former house location is open on the residential road. |
| Moving courier conversation | The courier was in its walk clip when targeted. Pressing E switched to talk and paused it at the same position across a further 1.7 seconds of simulation while heading turned toward the player. Closing the dialog resumed walking and advanced 3.25 m on the route. |
| Main gate | Keyboard movement stopped at \(z=47.68\) with the gate closed. Pressing E opened it, and walking reached \(z=51.56\) on the town side. A simulated standard-layout pad also opened it with the confirm button and crossed it with left-stick input. |
| Bakehouse and library transitions | Opened the bakehouse with E and crossed from town into the bakehouse at \(z=65.81\). Opened the original doors and walked from the vestibule into the hall at \(z=12.91\). Neither required a scene load. |
| Tablet touch and audio | 1280 × 800 CSS pixels in landscape, with touch and Low quality. Tapped the fountain prompt, dismissed its panel, and moved with the touch joystick. The fountain emitted a measurable signal through an active Web Audio context. This was not a physical speaker or frame-rate test. |
| Seating and exterior visual checks | Inspected the seated reader after correcting the hip anchor and checked the remade fountain, water jets, cast, roads and threshold in Chromium. No shader or asset-load errors were reported on the repeated browser passes. |
| Build and data checks | `npm run build`, `check:grand-library`, `validate`, `check:entries`, `check:geography`, `check:links`, `check:foundation`, `check:living` and `check:atlas-assets` passed. |

## Limits and next work

- The cast now uses production-style game rigs, but faces use light procedural motion, not voice recordings or phoneme lip-sync. There is no professional motion-capture pass. Distant NPCs update less frequently; nearby actors keep their detail on Low.
- The imported assets did not replace every house, plant, animal or prop. The inn and workshop remain exterior-only. Existing time/weather and wildlife remain; no new settlement lore was added.
- Collision regression checks cover the authored footprints and reviewed routes, not every possible approach to every object. Foot placement is a ground-contact correction, not full per-leg terrain IK.
- A browser viewport and a simulated gamepad cannot certify Samsung hardware frame rate, the tablet speaker balance, or physical PS4/PS5/Xbox controllers over USB or Bluetooth. Those remain device acceptance checks.
