# Osmerra — Map Register

## Current repository status

No Owner-supplied or otherwise authoritative map image/source file is currently tracked in this GitHub repository. References in the Master World Bible to an “existing map,” “earlier map,” “present-day map,” or “final coastline” therefore cannot yet be tied to a versioned source asset. The repository now includes a Blender scene generator (`scripts/blender/build_osmerra_scene.py`) that produces a detailed candidate relief GLB during the Pages build. This generated terrain is not an authoritative source map and its local-space coastline/ridge placements are illustrative, not verified geography.

**Additional source search — 29 November 2026:** The current repository inventory and the available project-file collection were searched for a traceable Owner-supplied present-day map. No source map was located. No map has been registered from website screenshots, generated atlas plates, or unrelated image files. This search result does not establish that no map exists elsewhere; it records only that no traceable source was available in the reviewed project files at this audit.

This is a documentation and source-traceability gap. It does not mean the maps do not exist elsewhere, and it does not establish or change any geographical fact. The repository also contains decorative site illustrations, including `src/assets/images/contour-study.svg`; these are not evidence of coastline or terrain. The Map Room and Blender model now share the [Candidate 03 metric engineering bed](../geography/CONTINENTAL_FOUNDATION.md), still not a registered source. The [Candidate 02 report](../geography/ATLAS_CANDIDATE_VERIFICATION.md) is retained as a historical snapshot of source commit `b6c4be84b3a4239956355d95236b893bec2c6ad7`; the current main-branch metric model is Candidate 03.

## Registration standard

When a map is added to the repository, record:

| Field | What to record |
|---|---|
| Repository path | Exact tracked filename and path |
| Map identity | Earlier map, present-day map, regional detail, or other purpose |
| Version | Owner-provided version label, if any |
| Date | Date supplied or last revised, if known |
| Source | Who supplied or created it, if known |
| Scope | Which continent, region, coast, or feature set it depicts |
| Orientation and scale | Only when shown or explicitly supplied |
| Bible dependencies | The entries whose geography is checked against the map |
| Verification notes | What is visibly supported, what is unclear, and what the map cannot establish |

Do not invent missing metadata. If a field is unknown, record it as unknown rather than estimating it.

## Use and limitations

- A map image can support visible spatial relationships, but it does not automatically establish exact distances, scale, elevation, watershed boundaries, or historical chronology.
- Distinguish features visibly drawn on a map from interpretations inferred from the drawing.
- Register earlier and present-day map assets as distinct reference points. The earlier map's exact snapshot, feature correspondences, and whether any geographical transformation occurred remain unresolved; do not infer a transformation from the paired-map goal alone.
- Do not treat an absent feature as proof that it does not exist unless the map's scope and completeness justify that conclusion.
- When map evidence conflicts with a WORKING Bible entry, record the conflict and investigate it; do not silently overwrite the established entry.

The Master World Bible remains the authority for statuses, provenance, decisions, and unresolved geography.
