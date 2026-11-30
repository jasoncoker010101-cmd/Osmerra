# Grand Library world immersion review

Review branch: `feature/grand-library-world-immersion`, based on the unmerged quality-overhaul branch `feature/grand-library-quality-overhaul` at `b51dca2`. This is a step toward the complete expansion, not release approval. The library, garden and town are still one scene; no Master Bible records, source statuses, authorized maps or settlement identities changed.

## Defects and fixes

| Priority | Problem | Implemented change |
| --- | --- | --- |
| High | Exterior lighting only oscillated through daylight; it never reached a visible night. Weather was not shared by lighting, residents or audio. | Added an adjustable five-period clock, moving sun, twilight, stars, weather fronts, softened sunlight, mist and coordinated path lamps/window glow. Settings offer time presets, hold/speed and manual or changing weather. Presets deliberately jump the clock; natural progression is continuous. |
| High | There was no actual rain/wet-ground transition. | Added capped local rain, slow surface drying, eight small authored puddle patches, rim ripples on the fountain, roof-edge drips at the portico and bakehouse, and a rain audio layer with shelter attenuation. |
| High | Outdoor residents repeated their cycles regardless of weather or opening hours, and keeping a seat stopped neighboring routes. | Nine profiles have their own shift and appropriate work/rest/weather states. Characters keep their existing navigation and interaction targets. The courier heads to the portico in heavy rain, and the seller and metalworker stop their daytime work after their shifts. Routine travel continues while the player is seated. Interactive destinations stay open regardless of the clock. |
| High | Gamepad up/down changed a focused dropdown without letting the visitor move past it. Gamepad preference selection also did not emit the event that saves settings. | Up/down moves focus; left/right updates dropdowns and generates the same preference events as other inputs. Hidden play hints no longer show through conversation panels. |
| Medium | Outdoor follow-up was one generic reply with no useful discovery loop. | Added occupation-specific greetings, a place question, weather responses, and a small market errand that connects an existing notice and seed stall to the fruit seller. Dialogue and discoveries are clearly visitor fiction. |
| Medium | The journal saved wall-clock time and the shelf marker only helped up close. | Added optional in-world time of discovery without overwriting previous saves. Outdoor notes can mark a location to revisit. Shelf guidance reports direct heading/distance and indicates when to use a rear stair. It is not turn-by-turn navigation. |
| Medium | The bakehouse floor’s walking height matched underlying land rather than the raised boards. | Aligned the walking surface with the board height and retained the sill’s step allowance. |

## Asset and presentation changes

- Existing models, rigged cast, reader, built interiors, gates and wildlife are retained. This branch does not import a new cast or replace all scenery.
- Added the copper spoon and procedural sky and water feedback, upgraded the glazing and lamp response, and added a localized rain layer. Heavy rain suppresses daylight birds, butterflies and much of the market/forge sound while the fountain keeps running.
- Weather uses a local geometry budget and two reusable lantern lights rather than many independently active point lights. These are implementation constraints, not a promise of a device frame rate.

## Acceptance coverage

Staging placed the camera near some test segments. The recorded interaction, movement, and save results came from browser inputs, not the staging hook. Touch was emulated in Chromium. This was not a continuous 18-route playthrough on each input method.

| Route | Keyboard/mouse browser evidence | Touch emulation |
| --- | --- | --- |
| 1. Enter library | Opened original doors and crossed the threshold. | Not verified |
| 2. Main hall | Moved inside to z = 11.04. | Not verified |
| 3. Books | Opened an edition and its separate provenance notes from the catalogue; checked the shelf mark. | Not verified |
| 4. Catalogue | Searched, opened a result and marked its shelf. | Not verified |
| 5. Upper level | Climbed the east stair to y = 4.20. Both stairs and balcony bounds also have automated fixtures. | Not verified |
| 6. Garden exit | Continuous hall-to-garden route not verified. | Not verified |
| 7. Fountain | Inspected rain, puddles and fountain effects. | Tapped the fountain action and dismissed its panel. |
| 8. Garden objects | Not covered systematically. | Touch joystick moved through the garden; other object actions not verified. |
| 9. Both gates | Closed gates blocked movement at z = 47.68 and x = 35.67; after opening, crossed to z = 53.12 and x = 40.66. Re-closing was not verified separately. | Not verified |
| 10. Town | Gate crossings and staged town segments, not a continuous walk between the two. | Not verified |
| 11. Market | Read the notice, inspected the seed stall, found the spoon and spoke to the fruit seller. | Not verified |
| 12. Residential streets | Not covered systematically. | Not verified |
| 13. NPC | Completed fruit-seller dialogue and saw the end-of-day response under the night preset. | Not verified |
| 14. Selected buildings | Bakehouse end-to-end approach and entry not signed off. | Not verified |
| 15. Easter eggs | Discovered the market keepsake; other discoveries not systematically verified. | Not verified |
| 16. Return to library | Not verified end to end. | Not verified |
| 17. Save | Verified journal time-of-discovery and completed activity through local autosave. | Not verified |
| 18. Reload | Reopened the journal after reload and confirmed the completed activity persisted. | Not verified |

No route has confirmed gamepad acceptance. The simulated-controller browser run timed out without a usable result. The touch tests used a 1280 × 800 viewport and Low graphics; they were not run on a physical tablet.

Heavy rain in the afternoon produced a settled rain level of 0.927, puddles and no ambient flying wildlife. Clear night showed lit gate approaches, damp patches and no active rainfall. An automated fixture verifies the courier's rain destination; a full walk there was not an acceptance test.

The build and library verifier passed, as did the Master Bible, generated records, geographic constraints, internal links, foundation, living atlas and atlas-asset checks. The new fixtures exercise day progression, weather profiles, gradual rain/drying, routine differences, shelter boundaries and save compatibility.

Attached screenshots: `Osmerra: Fountain in heavy rain on a tablet viewport`, `Osmerra: Garden gates after dark` and `Osmerra: Visitor Journal and completed market errand`.

## Remaining before acceptance

- Repeat the full route-by-input matrix on physical hardware; exercise real PS4, PS5 and Xbox controllers over USB and Bluetooth and measure Samsung tablet frame pacing, memory, thermals and device speaker balance. Software-rendered browser tests are not hardware benchmarks.
- Complete systematic close/normal/distant inspection of all areas and all environmental interactions. A systematic art replacement, broader interiors, improved character prop IK, fully simulated apparel and a bespoke animation pass are not part of this branch.
- Extend the authored routines after observing longer sessions. Only selected NPCs actually head for cover; the others alter their existing activity or destination. The day/night schedules do not close the bakehouse or gate off any critical interaction.
- The weather effects are stylized. Puddles do not model volumes or real reflections, rain is not ray-tested against every roof, and wet ground intentionally dries more slowly than rain stops.
