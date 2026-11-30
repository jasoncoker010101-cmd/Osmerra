# Candidate 03 — Independent Engineering Review

**Review date:** 29 November 2026  
**Source snapshot:** Candidate 03 plate introduced at commit `86ec1524a31faa63c61000cd4faeee4a525df09c`; current main-branch `geography/candidate-plate.json` remains marked `PROPOSAL`.  
**Authority:** The Master World Bible controls world facts and decision status. This review assesses the implementation and evidence limits only.

## Verdict

Candidate 03 is a reproducible, technically more developed engineering and visualization candidate than Candidate 02. Its grid, coordinate transforms, shared 2D/3D heightfield, anonymous drainage routing, and benchmark solvers are internally testable. It is **not** a geographically verified map, a surveyed terrain model, or a calibrated physical simulation. It must remain PROPOSAL.

## 1. Geometry and frame

- The source plate is explicitly marked `PROPOSAL` and says its metric frame is provisional, not adopted geography.
- The engineering frame uses 620 × 420 intervals (621 × 421 vertices) at 5,000 m spacing. The overview uses every second sample (10 km). These are implementation resolutions, not evidence that the continent's dimensions or coastlines are known.
- The frame uses 100,000 m per horizontal drawing unit and 2,500 m per vertical render unit. The 3D display therefore uses 40× vertical exaggeration. This is a rendering transform, not a physical slope or relief measurement.
- The reference datum is a candidate water level at z=0, not an approved geoid or mean sea level. The coordinate frame has no planetary registration.
- Synthetic bathymetry coefficients include 4,300 m for the exterior ocean bed, 620 m for the Inner Sea, 330 m for the Gulf, and 125 m for the connector. These are generated bed-shape values, not measured maximum depths, sill depths, or approved water depths.
- The plate has no island geometry and only a small set of broad feature anchors. Its nine unlabelled ridge functions are visual relief controls, not a count or placement of named mountain ranges.

## 2. What the automated checks establish

The current verification pipeline tests:

- Coordinate and projection round trips between the shared field, 2D plate, Blender mesh, and measurement functions.
- Land/water mask connectivity and the exclusive modeled Inner Sea–Narrows–Gulf connection at both 5 km and 10 km sample grids.
- No direct exterior-water connection in the candidate's current inland-water mask.
- Continuity bounds, exact triangle profiles, clipped land/wet areas, and consistency of exported GLB positions with the shared heightfield.
- Anonymous drainage adjacency, acyclic receiver routes, conservation of contributing area, and separation of first-receiving groups.
- Synthetic runoff/storage balances, a still-water-over-uneven-bed test, positive wet-front propagation, CFL rejection, and unsafe water-withdrawal rejection.

These are useful reproducibility and software-consistency checks. They establish that the implementation behaves as tested against its own synthetic inputs and the text constraints encoded in the validators. They do not establish that the synthetic inputs are the correct geography.

## 3. Drainage limitations

The current drainage pipeline is a shore-seeded priority-flood conditioning pass followed by D8 routing on the conditioned surface. Each dry sample contributes one 25 km² cell area and inherits one first-wet receiver and one outlet. Divide edges are raster boundaries between neighboring samples with different receiving endpoints.

Important limits:

- The resulting catchments are anonymous. They do not draw or establish the Eastern River, gulf-head river, Northern River, River Mouth Port river, Shore Rivers A/B/C, or any other named course.
- Some candidate routes climb on the original, unconditioned bed. The foundation document correctly states that such paths are not plausible open-channel routes without storage/overflow or terrain work.
- Priority-flood conditioning can resolve a topological route across depressions, but it does not prove that a real river can flow there, that a lake or wetland exists, or that the terrain should be raised or filled.
- The broad east/west/south diagnostic checks net displacement within this candidate window. It does not validate a named basin, a continuous watershed crest, or the exact position of the three-system junction.
- The drainage model must not be used to assign named river courses or promote proposed watershed polylines.

Before any named river is placed, the model needs physically feasible source-to-mouth paths on the raw or explicitly revised terrain, with depressions classified as real storage, wetlands, lakes, spillways, or artifacts. Any terrain correction must be recorded as a proposal and checked against the missing source map and all WORKING relationships.

## 4. Water-simulation limitations

The shallow-water module is a small reference patch solver using first-order finite-volume fluxes, hydrostatic reconstruction, Rusanov fluxes, reflective boundaries, and explicit CFL/volume checks. It is a numerical benchmark, not a configured Osmerra sea model.

- Reflective boundaries do not provide an open-ocean level, tidal forcing, or external inflow/outflow.
- The solver does not resolve the Gate's two-layer exchange.
- No calibrated wind stress, rotation, tides, water density/stratification, salinity, viscosity, bathymetric survey, or external boundary condition is supplied.
- The rainfall, evaporation, infiltration, storage, and gravity values in synthetic fixtures are test constants only. The planetary and physical forcing fields remain null in `physical-profile.json`.
- The model does not establish the Eastern Gulf's annual water-balance sign, Inner Sea tidal range, or any current speed or seasonal circulation.

## 5. Geographic coverage gaps

Candidate 03 does not establish:

- The Owner's source coastline or a match to the present-day map.
- Exact positions of the Gate, its islands, Island Port, Fringe, Old Lands, High Country, Northern Ridges, Great Forest, or the separated southern mountain ranges.
- Named rivers, headwaters, estuaries, or named watershed boundaries.
- Climate zones, precipitation fields, snowlines, rain shadows, biomes, or ecological distributions.
- Local-scale ports, settlements, valleys, channels, bridges, or coastal inlets below its 5 km base grid.

An absent feature in the plate is not evidence that the feature is absent from Osmerra.

## 6. Safe use and next engineering gates

Candidate 03 may be used for:

1. Testing the atlas software and shared data pipeline.
2. Exploring relative relief and coastline alternatives, provided every version remains visibly marked PROPOSAL.
3. Testing abstract catchment partitioning and numerical conservation on synthetic terrain.
4. Comparing a future traced candidate against the coordinate-free relationship graph.

It must not yet be used for:

1. Measuring or publishing canonical continent, basin, mountain, or river dimensions.
2. Assigning named river paths or watershed divides.
3. Predicting tides, currents, sea-level exchange, floods, rainfall, or seasonal water balance.
4. Establishing the Gate's external connection or the relation between Gate and Narrows.
5. Approving the Great Continent's overall coastline or regional character.

Required order:

1. Register the Owner's present-day source map and establish the map-to-model coordinate transform.
2. Reconcile the candidate coastline and water topology with all WORKING Master entries.
3. Review the provisional horizontal frame, vertical datum, and bathymetry as explicit proposals.
4. Replace purely synthetic relief with a source-constrained candidate and assess raw-surface drainage feasibility.
5. Test the three independent drainage destinations without merging the Northern River, River Mouth Port river, or Deepwater Harbor stream into them.
6. Resolve Gate/Narrows boundary geometry before simulating ocean exchange or tides.
7. Supply planetary and seasonal forcing only after the relevant Owner-established parameters and evidence are available.

## Conclusion

Candidate 03 passes a strong set of implementation and internal-consistency tests. Its main weakness is not software reliability; it is the absence of source geography and physical calibration. Keep it as a metric engineering proposal. The next geographically meaningful step is source-map registration and reconciliation, not further refinement of synthetic elevations or named rivers.
