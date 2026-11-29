# Osmerra geographic verification: Candidate 02

**Verdict:** The 2D and 3D views share a tested visual candidate. The candidate is not a verified, measured or Owner-adopted geographic map. The [pre-rebuild Map Register](https://github.com/jasoncoker010101-cmd/Osmerra/blob/f2f5fd28aeb86aec6e3b4c4e0fb94332d6deb32a/world-bible/MAP_REGISTER.md) records no authority for exact spatial placement; the [geographic verification register](GEOGRAPHIC_VERIFICATION_REGISTER.md) sets the evidence standard.

## What the candidate tests

| Check | Evidence and limit |
| --- | --- |
| Text-supported relationships | One connected Great Continent, Eastern Ocean outside the eastern coastline, Eastern Shore facing the Inner Sea, Inner Sea–Narrows–Eastern Gulf, and no direct Gulf–Eastern Ocean outlet follow the [Master Bible §§2, B, G](https://github.com/jasoncoker010101-cmd/Osmerra/blob/f2f5fd28aeb86aec6e3b4c4e0fb94332d6deb32a/world-bible/Osmerra_World_Bible_Master.md). Only the features selected for the candidate receive visual anchors. |
| Raster-mask topology | Flood-fill confirms one land component, one inland-water component linking sampled Inner Sea, Narrows and Gulf points, and no link from those waters to outside water. This rules out a sampled break or direct outlet in this implementation, not on an authoritative map. |
| Southern relief | A unitless visual crest threshold checks that the drawn mass centers stay separate. Their number is a modeling choice, not a sanctioned range count; the threshold is not an elevation datum, saddle survey or watershed test. |
| Cross-render consistency | The plan images and Blender mesh derive from `geography/candidate-plate.json` and one sampled field. The GLB check compares all exported Y-up vertex heights with that field, including candidate metadata and color availability. Raster interpolation and mesh triangulation differ slightly at coastline pixels. |
| Drainage | Independent destinations and the forbidden Gulf-head/Eastern River crossing are represented in the [coordinate-free model](DRAINAGE_TOPOLOGY_MODEL.json), not by drawn routes. Plausible grades, divides and feasible discharge have not been physically simulated here. |
| Gate, climate and forest | Gate and Narrows stay distinct. Only the latter has a candidate anchor. No Gate receiving water or net direction, forest polygon, climate boundary, snowline, exact bathymetry, named Northern Ridges or scale appears. |

## Proposal and omission register

- **Shown as a visual proposal:** Mainland coast, inland water footprint, schematic Narrows width/orientation detail, illustrated southern mountain masses, unnamed northern and eastern relief, uplands, lowlands, coastal shelves as rendering, and the displayed label anchors. Units and relative relief are visual only.
- **Referenced but not spatially placed:** Fringe and its proposed subregions, Lowland Marsh, Shoma's ruin in Interior Uplands, Shore Rivers A/B/C, proposed Gulf East uplands, Gulf-head wetland, the three Gulf margins' specific placements, Northern Ridges, High Country, Great Forest, Gate, and each separately recorded river or stream. The full proposal inventory remains in the Bible and searchable by status in the lore archives.
- **Not introduced:** Precise river courses, sources, estuaries, basin divides, named isles, forest extent, political boundaries, Frostlands and Southern Delta geometry, earlier-world outlines or historical correspondences. Absence from the drawing is not absence from Osmerra.

## What genuine verification still needs

Register a traceable present-day source and record its edition, orientation, resolution, scale where shown, and which features are legible. Compare it independently to the Bible before replacing candidate outlines. Then check connected land and closed/open water at multiple scales; test physical relief, flow paths, catchment independence, harbor locations and coastline distances against approved inputs. Reconcile discrepancies with the Owner and Lead before adopting overall map changes. Keep the source, draft geometry, and final adopted geometry versioned separately.

Even a matching source image would not establish elevation, quantitative winds, currents, tide ranges or hydrological regime without supporting definitions and physical evidence.

## Reproduction

Use `npm ci`, `npm run validate`, `npm run check:geography`, and `npm run build` with the Node version in `.nvmrc`. Then run `blender --background --factory-startup --python scripts/blender/build_osmerra_scene.py`, followed by `npm run check:atlas-assets`, `npm run check:links`, and `npm run check:entries`. The Pages workflow runs these with its own fresh build.
