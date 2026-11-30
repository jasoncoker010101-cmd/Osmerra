# OSMERRA

**Public working repository for the Osmerra worldbuilding project.**

This repository is the shared, directly editable home for the project's world bible, continuity records, and change history. It is intended to be readable by the user, ChatGPT, and other collaborators or AI tools that can access public GitHub repositories.

## Start here

- [Master World Bible](world-bible/Osmerra_World_Bible_Master.md) — Draft 2.4 consolidated working record. This is the primary reference for established decisions, working arrangements, proposals, hypotheses, open questions, and rejected ideas.
- [World Overview and Geographic Glossary](world-bible/OSMERRA_WORLD_OVERVIEW.md) — concise guide to the current WORKING geographical skeleton; it does not replace the Master Bible.
- [Map Register](world-bible/MAP_REGISTER.md) — tracks map filenames, versions, sources, and verification notes. No Owner-supplied authoritative map source image is currently registered; Candidate 02/03 are generated proposals, not source evidence.
- [Project rules and decision protocol](PROJECT_RULES.md) — how the record is maintained and how decisions are handled.
- [Current project state](continuity/PROJECT_STATE.md) — active priorities, dependencies, and unresolved work.
- [Master coverage audit and roadmap](continuity/MASTER_COVERAGE_ROADMAP.md) — complete project coverage, current gaps, dependencies, and phased development plan.
- [Physical-world constraint register](continuity/PHYSICAL_WORLD_CONSTRAINT_REGISTER.md) — consolidated geography, drainage, climate, water-budget constraints, dependencies, and evidence queue.
- [Geographical structure audit](continuity/GEOGRAPHICAL_STRUCTURE_AUDIT.md) — text-first spatial relationships, drainage topology, unresolved connections, and the corrected map-later workflow.
- [Drainage topology assessment](continuity/DRAINAGE_TOPOLOGY_ASSESSMENT.md) — three-catchment separation tests and the unresolved classification of other recorded waterways.
- [Phase 1 cross-document audit](continuity/PHASE1_CROSS_DOCUMENT_AUDIT.md) — verified continuity checks, remaining dependencies, map-source limits, and latest site-build/deployment results.
- [Coordinate-free geographic relationship graph](geography/COORDINATE_FREE_RELATIONSHIP_GRAPH.md) — map-checkable relationships without coordinates or invented geometry.
- [Candidate 03 engineering review](geography/CANDIDATE_03_ENGINEERING_REVIEW.md) — what the current metric terrain and water tests establish, and what they do not.
- [Draft 2.4 / Candidate 02 review](world-bible/DRAFT_2_4_AND_CANDIDATE_02_REVIEW.md) — reconciliation of the earlier Word snapshot, current Master, and historical map candidate.
- [Whole-project audit — 29 November 2026](continuity/WHOLE_PROJECT_AUDIT_2026-11-29.md) — current project inventory, full coverage summary, open PR status, and verified deployment.
- [Repository change log](change-log/REPOSITORY_CHANGE_LOG.md) — changes made to this GitHub repository after its creation.

## Important status rule

A status describes the maturity and adoption of a worldbuilding decision, not how polished an idea sounds. **CANON**, **WORKING**, **PROPOSAL**, **HYPOTHESIS**, **OPEN**, and **REJECTED** must remain distinct. The Lead Worldbuilder has delegated authority to adopt or reject proposals when the evidence and world logic justify it; every material decision must be recorded, and the Owner retains final veto.

## Public visibility

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f3947359f1c13c10971f1eb1aba6d9d28a00470e9e0e97012586f97243b450d2 -->

This repository is public. Do not put private information, credentials, personal data, or material that the user has not approved for public release here.

## Website build and publishing

The atlas is built from `src/`, the Master World Bible, `geography/candidate-plate.json`, and `geography/physical-profile.json`. With the Node version in `.nvmrc`, run `npm ci`, `npm run validate`, `npm run check:geography`, `npm run build`, and `npm run check:foundation`. Generate the editable Blender scene and its web export with `blender --background --factory-startup --python scripts/blender/build_osmerra_scene.py`. Then run `npm run check:atlas-assets`, `npm run check:links`, and `npm run check:entries`. To check a static-only build without Blender, use `node scripts/verify.js links --static-only`; the 3D route will offer its still-image fallback. Serve `_site/` at `/Osmerra/` to preview links and search.

### Grand Library

The optional first-person library is under `/Osmerra/grand-library/`, linked from Home and the Lore Library. It supports desktop keyboard/mouse, touchscreen movement/look, and browser Gamepad API controllers with adjustable deadzones, stick inversion/swapping, remappable buttons, and controller navigation of books and dialogs. It uses the site's existing vendored Three.js but does not require a terrain GLB, a backend, or external assets. Static procedural meshes, textured materials, props and room dimensions are in `src/assets/js/grand-library/`; recurring geometry is instanced in spatial batches. The chapter manifest (`src/_data/grandLibrary.js`) maps shelf placements to existing Bible slugs. Eleventy regenerates `catalogue.json` from the same parser and Markdown renderer as the regular record pages, and fails if any selected slug no longer exists.

The ten editorial editions in `src/_data/libraryEditions.js` are interpretations, not new sources of canon. Each chapter binds to the reviewed source body and status with the first 16 hex characters of SHA-256 over `status + "\n" + bodyMarkdown`. If the source changes, the site shows a link to the current record instead of stale prose. The release check fails until the affected edition is actually reviewed and its fingerprint refreshed. Source statuses, provenance and related records remain in the separate Archival Notes or original linked record. Never use a book edition to change the underlying status.

The Unanswered Archive and visitor journal explicitly separate documented questions from experience-only keepsakes. `libraryDiscoveries.js` binds every documented question to an existing record; progress is browser-local and resettable without clearing settings. The five NPCs are identified as non-canon guides. Without WebGL, the entrance offers the editions, catalogue, visitor journal, candidate chart, guide conversations and text equivalents of the discovery exhibits. Walking and physical animations require the 3D hall.

After `npm run build`, run `npm run check:grand-library`. If catalogue JSON does not load, the catalogue uses generated links to the original records. The central armillary spins on interaction and is a coordinate-free illustration, not an authoritative model of Osmerra. The atlas table's relief is vertically exaggerated and generated from the Map Room's same explicitly proposed candidate. Both exhibits link to the existing Map Room.

The 2D plan and 3D terrain share Candidate 03, a provisional metric land-and-seabed grid. The [continental foundation report](geography/CONTINENTAL_FOUNDATION.md) explains its coordinates, drainage and water-balance calculations, downloads, tests, and Owner decision boundaries. The [Draft 2.4 audit](continuity/DRAFT_2_4_ATLAS_AUDIT.md), [historical Candidate 02 report](geography/ATLAS_CANDIDATE_VERIFICATION.md), and [release QA flows](FLOWS.md) remain available. Neither candidate is a registered source map.

In GitHub Pages settings, select **GitHub Actions** as the source before publishing the atlas. The **Deploy Osmerra to GitHub Pages** workflow publishes the validated `_site/` artifact. Branch source `main:/` serves the older root dashboard instead. After publishing, check the public homepage, one lore entry, Open Questions, and search.

<!-- /coderabbit-ai-generated:v1 -->
