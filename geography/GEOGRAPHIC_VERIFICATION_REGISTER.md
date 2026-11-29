# Osmerra — Geographic Verification Register

**Authority:** Master World Bible Draft 2.4. This register tracks evidence and validation maturity; it does not create or promote geographical decisions.

## Verification levels

| Level | Meaning | Current result |
|---|---|---|
| Text-supported relationship | A geographical relationship is explicitly recorded in the Master Bible | Partial pass |
| Spatially represented | A feature has a traceable, versioned position or geometry | Not yet established |
| Physically validated | Coastline, relief, drainage, and climate dependencies have been tested together | Not yet established |
| Owner-reviewed overall geography | The complete candidate arrangement has been presented for the Owner's final veto | Pending |

## Evidence available

- The Great Continent is a connected present-day landmass; its complete coastline and dimensions remain unresolved.
- The Eastern Ocean lies beyond the eastern coastline.
- The Inner Sea, Eastern Gulf, and Narrows relationships are constrained by the Master Bible.
- The Eastern Gulf connects to the Inner Sea only through the Narrows and has no direct outlet to the open Eastern Ocean.
- The Eastern River independently drains to the open Eastern Ocean.
- The gulf-head river has an independent catchment draining to the Eastern Gulf and must not cross into the Eastern River basin.
- The broad southern mountain arrangement remains separated; exact alignment and spacing remain proposals.
- The candidate relative-relief profile and drainage corridor tests are text-based feasibility assessments, not surveyed or approved map geometry.

## Source gap

The repository's Map Register records no Owner-supplied or otherwise authoritative map image/source file. The public plan and the Blender scene now use a common, provisional metric candidate with a continuous land and seabed grid. Those coordinates and heights are computed model values, not measured or verified geographic data.

## Current map status

The [Candidate 03 engineering review](CANDIDATE_03_ENGINEERING_REVIEW.md) documents what the current metric model's automated checks do and do not prove. The [coordinate-free geographic relationship graph](COORDINATE_FREE_RELATIONSHIP_GRAPH.md) organizes the Master Bible's established relationships and unresolved edges without assigning coordinates or geometry. It is a continuity aid, not a map or a new source of decisions.


**Metric and topology-tested candidate, not geographically verified.** See the [Candidate 03 foundation](CONTINENTAL_FOUNDATION.md) for the shared 2D/3D elevation and drainage grids, tested conditions, and deliberately unplaced features. See [Candidate 02 verification](ATLAS_CANDIDATE_VERIFICATION.md) for the previous visualization baseline, reproducibly pinned to commit `b6c4be84b3a4239956355d95236b893bec2c6ad7`.

The Blender scene is suitable for visual review and iterative terrain design. It must not be used as evidence for exact coastline shape, mountain placement, river route, elevation, basin boundary, scale, or distance. The website and generated GLB must continue to display this limitation.

## Required verification sequence

1. Recover and register the Owner's present-day map source if available. Record its version, orientation, scale (only if shown), source, and limitations.
2. Reconcile the visible source-map features with every relevant WORKING Master Bible entry. Log conflicts instead of silently replacing accepted geography.
3. Build a coordinate-free feature relationship graph and resolve the overall coastline/region arrangement without inventing exact measurements.
4. Develop candidate coastline and relative-relief geometry with every unapproved line tagged PROPOSAL.
5. Run hydrology checks for the three independent drainage destinations, all three pairwise catchment separations, and the separately recorded Northern River, River Mouth Port river, and Deepwater Harbor stream.
6. Test relief against the four-stage seasonal cycle, northern westerlies, southern humid-season southerlies, storm exposure, and conditional snowmelt. Do not infer rain shadows, snowlines, or biome boundaries before their inputs are adequate.
7. Test the complete candidate for coastline continuity, closed basins, unintended outlets, drainage crossings, impossible saddles, and range-joining errors.
8. Present any change to the Great Continent's overall geography, or reversal of a WORKING decision, for the Owner's final veto before treating it as adopted.
9. Only after these checks, register the approved map source, derived geometry, scale, elevation reference, and verification report.

## Automated safeguards

`npm run check:geography` checks that the digital atlas preserves recorded statuses and drainage constraints and that the public page labels and loads the Blender candidate. It is a continuity safeguard, not a substitute for spatial hydrology, source-map comparison, or physical validation.

## Current blockers to a verified map

- No traceable source-map image is currently registered; the 29 November 2026 repository and project-file search did not locate the Owner's present-day source map.
- No approved scale, coordinate system, or elevation datum exists.
- Exact coastlines, mountain positions, river courses, and watershed boundaries remain unresolved.
- The current relief candidate has numerical development elevations and drainage on a conditioned grid, but no physical calibration, verified named catchments or world-water simulation.
