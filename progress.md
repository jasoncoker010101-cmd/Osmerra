Original prompt: OSMERRA GRAND LIBRARY — COMPLETE WORLD IMMERSION, GAMEPLAY, SIMULATION AND QUALITY EXPANSION. Audit and improve the connected library, gardens and town; preserve controls and authoritative records; keep changes on a review branch.

## Priorities and baseline

1. Replace the daylight-only oscillator with a shared clock/weather model. Feed lighting, foliage, water, wildlife, sound and residents from the same state.
2. Keep the existing animated characters and interaction system. Give repeat outdoor conversations meaningful choices, schedule destinations that do not lock buildings, and persistent follow-up.
3. Reuse the journal and catalogue instead of creating separate save or reader systems. Improve discovery follow-through and route guidance.
4. Audit collision and input along the indoor, garden and town circuits, including the quiet landing, side gate and bakehouse. Separate staged viewpoints, actual input, simulation and hardware acceptance.

Baseline: quality-overhaul commit `b51dca2`. It includes swept player movement, GLB humanoids, a physical shelf marker, gate and door hinges, garden seats, regional audio, a functioning reader and journal. Gaps identified in source: perpetual daylight, independent wind and acoustic loops, fixed NPC work loops, no outdoor conversation topics beyond one reply, no physical revisit action for outdoor keepsakes. No world-bible edits are needed.

## Implementation

- Created a deterministic, local-world clock; routed time and weather to the environment, actors, wildlife and audio.
- Fixed dropdown focus traps, added shelf direction and journal location marks, and wired up a persistent optional errand using existing props and visitor UX.
- Verified desktop entry, reader/notes, stairs, both gate crossings, night/rain, touch fountain and joystick, and market progress surviving reload. See `GRAND_LIBRARY_WORLD_IMMERSION.md` for the acceptance matrix and remaining hardware tests.
- Follow-up browser QA confirmed both complete gate cycles and Settings navigation with a simulated standard controller; confirmed bakehouse entry by keyboard. Fixed and re-tested an intermittent 2 cm portico movement gap discovered on the continuous return from town.
