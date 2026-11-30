# Grand Library exterior

The grounds are an extension of the south entrance in the existing first-person Library, not a new route, scene transition, or alternate library. This branch starts from the controller-support work in PR #20 and carries those commits forward alongside the exterior.

## Exploring

1. Enter 3D. Open the original south doors and continue into the library as before.
2. Turn back and follow the vestibule out. The garden surrounds the building, and the broad southern walk leads to the iron gates. Both leaves animate and block movement while closed; stand clear to close them again.
3. Cross into the town and follow the main street. The market is to your left, and the bakehouse is across the street to your right. The smaller east wicket opens onto a loop back to town streets.
4. Use the existing aim-and-interact controls to talk, sit, inspect, or open a gate. New keepsakes appear in a separate journal group only after discovery. Settings contain audio mix, camera sway, vertical look, and quality controls.
5. Look for a garden dog along the south walk. Aim at it from nearby and choose **Call the dog**. It turns, wags and barks, then goes back to sniffing and running. The water bowl and pawprints sit off the walk. Fluttering insects frequent the beds and birds pass above the grounds.

The grounds, businesses, inhabitants, signs and keepsakes describe the visitor experience only. They do not name or place a settlement on the world map or assert an official history. The Master Bible, its source records, and the atlas geography are not modified.

## Engineering

- `grounds-plan.mjs`: local walking layout, graded terrain, zone names, and surface classification. The existing interior collision, floor, and staircase rules are still applied inside the original building.
- `grounds-art.mjs`, `grounds-garden.mjs`, `grounds-town.mjs`: procedural meshes, instanced surface batches, planted beds, a shadow-casting solar light and matching sky, an articulated iron enclosure, and town blocks. Movable leaves have swept collision; nearby props use low-cost collision volumes.
- `grounds-vegetation.mjs`, `grounds-life.mjs`: wind-responsive instances, low-cost drifting particles, waypoint schedules, distance-driven stride and articulated legs, occupation poses, social gestures, and proximity reactions.
- `character-detail.mjs`, `grounds-wildlife.mjs`: sculpted procedural faces, stitched clothing details, individually timed blinks, gaze and brow/mouth expressions for all fourteen human characters; a baked-colour articulated dog, local bark events, birds and insects. Face details are limited by distance and quality, and fixed facial features are batched per rig. These are stylized meshes and expression controls, not imported lifelike scans or audio-driven lip sync.
- `grounds-stories.mjs`, `grounds-audio.mjs`: non-authoritative keepsakes in their own data namespace, and optional synthesized audio with distance rolloff and stereo panning.

High quality increases shadow resolution, vegetation density, and distant detail. Medium keeps outdoor shadows at a lower resolution. Low reduces render resolution and plant density, skips real-time shadows, and reduces far detail. Nearby characters are articulated procedurally. They are not motion capture, do not support every requested activity or animation transition, and have no full autonomous door or crowd navigation. Speech is text. The bakehouse is the only furnished, enterable town shop; other town buildings are exterior scenes. The outdoor light varies gradually within daytime, without a full night schedule or weather system.

## Reproducing checks

Run `npm ci`, `npm run build`, `npm run check:grand-library`, `npm run validate`, and `npm run check:entries`. Pages CI also builds the two Blender terrain artifacts before `npm run check:links`. Follow [the release flows](FLOWS.md) in a real browser. Keep physical Samsung performance and physical PS4, DualSense, Xbox and generic-pad checks distinct from browser viewport and Gamepad API simulations.
