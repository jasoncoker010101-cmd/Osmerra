# Draft 2.4 and Candidate 02 — Independent Review

**Review date:** 29 November 2026  
**Authority:** The current GitHub Master World Bible controls statuses and decisions.  
**Purpose:** Reconcile the latest available Draft 2.4 Word snapshot, assess Candidate 02's evidence, and record the present-day source-map search result without promoting unverified geography.

## 1. Draft 2.4 baseline and current Master

The latest available Word file is `Osmerra_World_Bible_Master_Continuity_Record_Draft_2_4.docx` (Library version 11; 36 pages). Its extracted status-bearing entries total **89**:

| Status | Draft 2.4 Word |
|---|---:|
| WORKING | 44 |
| PROPOSAL | 22 |
| HYPOTHESIS | 6 |
| OPEN | 17 |
| CANON | 0 |
| REJECTED | 0 |
| **Total** | **89** |

The current GitHub Master has **95** status-bearing entries: 39 WORKING, 27 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 3 CANON, and 0 REJECTED. It is a later, consolidated record, not a literal copy of the Word file. Some source entries became pointers or were reorganized into consolidated sections, while later decisions and unresolved records were added. The two totals therefore describe different snapshots and must not be mixed.

### Governance difference

The Word snapshot says PROPOSAL entries await the user's explicit approval and says proposals or hypotheses must not be promoted without that approval. The current Master reflects the later delegated Lead-Worldbuilder arrangement: the Lead independently evaluates and records justified proposals under delegated authority, while the Owner retains final veto over major geography changes, reversals of accepted decisions, and major regional-tone changes. The current Master is authoritative; the older Word instruction must not be copied forward as the active workflow.

### Continuity wording corrections

- The Word snapshot and earlier Master wording treated the ancient civilization's “shattering” too much like an established collapse event. The recovered record only supports a legacy description whose meaning, extent, and implied event remain unresolved. The current Master now uses that qualified wording and no longer presumes a collapse cause.
- The Inner Sea's 850–1,000 km east–west and 650–800 km north–south spans remain PROPOSAL. Calling their Section G source a “canonical dimensional record” was ambiguous because “canonical” can be mistaken for CANON status. The current Master now calls it the consolidated proposal record and explicitly retains PROPOSAL status.
- The earlier-world entry remains OPEN for exact geography and historical correspondence. Its broad Owner-established constraint—same world, with the earlier land arrangement mostly joined and some islands or smaller separate lands—is explicitly distinguished from the unresolved spatial details.
- The descendant-tradition evidence method belongs to the parent “Magic, creatures, and evolution system” record, not inside the neighboring CANON entry about the instinctive reference-form phenomenon. The text was moved to its proper parent and the website parser workaround was removed.

These corrections do not change the world map, promote an unapproved geography proposal, or alter the 95-entry status total.

## 2. Candidate 02 assessment

Candidate 02 is a historical visual/topology prototype, not a geographically verified map. Its source snapshot is pinned to commit `b6c4be84b3a4239956355d95236b893bec2c6ad7`; the original Candidate 02 plate is available at [candidate-plate.json at that commit](https://github.com/jasoncoker010101-cmd/Osmerra/blob/b6c4be84b3a4239956355d95236b893bec2c6ad7/geography/candidate-plate.json). The Candidate 02 verification report was added in commit `5f009b5f5a435e959b7a1620f9f1a8fadd54d1a9`.

### What Candidate 02 usefully tests

- A single connected Great Continent mask in the sampled drawing.
- One enclosed inland-water component connecting the sampled Inner Sea, Narrows, and Eastern Gulf.
- No direct sampled water connection from the modeled gulf/inner-sea water to the exterior.
- Consistency between the 2D plan and 3D view because they derive from one sampled candidate field.
- A visual arrangement of separated southern relief masses, without treating their number as approved.

### What it does not prove

- Match to the Owner's original map, correct coastline shape, scale, or actual dimensions.
- Real elevations, geological plausibility, mountain count, watershed divides, saddles, or physically feasible river gradients.
- Named river courses, headwaters, estuaries, or the three named drainage catchments.
- Placement of the Gate, Fringe, Northern Ridges, High Country, Great Forest, named islands, political boundaries, or climate zones.
- Currents, tides, water balance, seasonal rainfall, or a physically calibrated water model.

**Disposition:** Keep Candidate 02 as a historical visualization and narrow topology test. Do not use it as an authoritative map or promote any of its drawn geometry.

Candidate 03 is the later engineering proposal and supersedes Candidate 02 in the current main branch. Its metric frame, sampled terrain, bathymetry, and drainage are synthetic development values. Candidate 03 is more technically detailed, but it remains PROPOSAL and does not fill the source-map gap.

## 3. Present-day source-map search

On 29 November 2026, the current repository inventory and the available project-file collection were searched for a traceable Owner-supplied present-day source map. No such map was located. Website screenshots, generated atlas plates, and unrelated image files were not registered as source evidence.

This does not prove that the map does not exist elsewhere. It means no source was available to register in this review. No orientation, scale, date, creator, or feature positions have been inferred.

When the source is recovered, register the exact file and version, date/source if known, scope, visible orientation and scale only if shown, Bible dependencies, legible features, ambiguities, and conflicts. Keep the original image immutable and separate from traced or derived geometry.

## 4. Interim work completed

Because the Owner's source map was not available to register, a coordinate-free relationship graph has been created at [`geography/COORDINATE_FREE_RELATIONSHIP_GRAPH.md`](../geography/COORDINATE_FREE_RELATIONSHIP_GRAPH.md). It organizes the Master Bible's land, water, coast, relief, and drainage relationships without assigning coordinates or drawing proposed geometry as fact. It is a preparation tool for source-map comparison, not a substitute for the missing map.



**Candidate 03 engineering review:** [`geography/CANDIDATE_03_ENGINEERING_REVIEW.md`](../geography/CANDIDATE_03_ENGINEERING_REVIEW.md) now records the current model's grid, vertical exaggeration, synthetic bathymetry, anonymous drainage limitations, and physical-solver boundaries. It confirms that Candidate 03 is a reproducible engineering proposal, not source geography or calibrated physics.

## 5. Recommended next sequence

1. Recover and register the Owner's present-day map source. Do not replace it with Candidate 02 or Candidate 03.
2. Compare visible map features against every relevant WORKING Master entry. Record conflicts; do not silently redraw accepted geography.
3. Build a coordinate-free relationship graph for the Great Continent, Inner Sea, Eastern Gulf, Narrows, Gate, coast sectors, relief systems, and drainage destinations.
4. Only after source reconciliation, develop candidate elevation and watershed geometry with unapproved lines explicitly marked PROPOSAL.
5. Test the three independent drainage destinations and pairwise catchment separations, then separately assess the Northern River, River Mouth Port river, and Deepwater Harbor stream.
6. Test relief against the established seasonal winds and conditional snowmelt without inventing rainfall, snowlines, rain shadows, or biome boundaries.
7. Present any change to overall Great Continent geography, reversal of a WORKING decision, or major regional character for the Owner's final veto.

## Review conclusion

Draft 2.4 is a useful earlier source snapshot, but the current Master is the controlling record. Candidate 02 is a reproducible historical topology prototype, not a verified map. Candidate 03 is a more detailed but still synthetic engineering proposal. The missing Owner source map remains the gating evidence for spatially grounded geography; until it is recovered, progress should focus on continuity, coordinate-free relationships, and test design rather than invented map coordinates.
