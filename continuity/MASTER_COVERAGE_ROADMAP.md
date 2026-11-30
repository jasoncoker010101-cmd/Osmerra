# Osmerra — Master Coverage Audit and Development Roadmap

**Purpose:** This is the project's planning and coverage register. It maps the full worldbuilding scope against the current repository, identifies what is established versus merely researched or proposed, and orders future work by dependency. It does not establish canon, change any Master Bible status, or turn a research framework into setting fact.

**Authority:** The Owner retains final veto. ChatGPT is Lead Worldbuilder with delegated authority to make routine decisions, corrections, and documented working choices. Perplexity is an independent Second Worldbuilder; its recommendations are evidence for review, not decisions.

## 1. Audit scope and limits

The audit checked the current full Master World Bible, World Overview, Map Register, Magic Foundations Research dossier, Creature Ecology/Bestiary framework, Project State, Project Rules, Repository Change Log, site data parser/dashboard, and repository validator. It also checked the tracked top-level structure and the relevant research/documentation folders.

This is a coverage audit of the setting records, not a line-by-line audit of every website template, asset, or build dependency. No map image is currently tracked in the repository, so coastline and terrain cannot be visually re-verified against a source map here.

### PR #24 merged main baseline — 29 November 2026

The 29 November 2026 pre-canon-expansion baseline contained 104 entries; the merged main baseline after PR #24 contains **110 status-bearing entries**:

| Status | Entries |
|---|---:|
| WORKING | 39 |
| PROPOSAL | 32 |
| HYPOTHESIS | 6 |
| OPEN | 20 |
| CANON | 13 |
| REJECTED | 0 |
| **Total** | **110** |

The 13 CANON entries comprise those three earlier entries, four bounded Northern Shore/Northern River additions, and six recovered world-foundation premises. The new additions are listed in [Master Lore Integration](MASTER_LORE_INTEGRATION.md). See [Project State](PROJECT_STATE.md) for the current branch snapshot. The archive parser derives its counts from the Master Bible; the validator's expected baseline is updated in the same branch.

### Coverage labels used below

These labels describe project coverage, not Master Bible statuses:

- **Established / substantial:** multiple relevant setting decisions or a coherent working framework exist.
- **Partial:** some foundations exist, but important dependencies or detail remain.
- **Research framework:** methods and evidence standards exist; the setting itself is not yet populated.
- **Prototype only:** a non-canon scenario tests questions or assumptions; it is not a cultural or world fact.
- **Not yet developed:** no adequate setting-level treatment has been found in the audited records.
- **Deliberately unknowable:** the project has explicitly set a boundary against complete recovery or explanation.
- **Evidence unavailable:** a needed source, such as a map image or original conversation wording, is not currently available for verification.

## 2. Coverage audit

### A. Planet, cosmology, and world structure

**Coverage: Partial.**

Established or recorded:
- Osmerra is one continuous world with multiple landmasses, regions, and cultures.
- Earth is a separate world connected to Osmerra by portals.
- The present-day documented map inventory establishes the Great Continent as one connected landmass; it does not establish that no other present-day major landmasses exist.
- An ancient civilization existed before the later kingdoms, based on the recovered Owner decision record.
- The older system existed, but its exact original nature is deliberately unknowable.
- The Owner-established instinctive reference-form phenomenon was the first CANON entry; two Owner-established magic decisions now accompany it.

Still open or unsupported:
- Planetary size, gravity, rotation period and direction, axial orientation, orbit, latitude framework, moons, stars, and astronomical details.
- Portal origin, operation, access, distribution, and historical role.
- The ancient civilization's location, extent, organization, population, fate, and relation to later societies.
- Whether any geographical transformation occurred; its timing and relationship to the ancient shattering are unresolved.
- Exact chronology and cosmology beyond the recovered constraints.

Do not assume Earth-like physical parameters simply because they are convenient. Derive compatible options from established geography and climate before making a consequential choice.

### B. Maps, continents, regional geography, and geology

**Coverage: Substantial working geographical skeleton; incomplete map verification and geology.**

Established or recorded:
- Great Continent and Eastern Ocean framework.
- Old Lands and Gate division.
- Fringe approaches and southern connection framework.
- Inner Sea, Eastern Gulf, Narrows, Eastern land belt, Eastern River, and several coastal/river arrangements.
- Northern Shore coastal order, Deepwater Harbor, intermediate bays, Northern River estuary, and associated flood/shelter dependencies.
- Eastern Shore, Gulf margins, and several regional allocations are partly WORKING or PROPOSAL.
- Earlier and present-day maps are intended to represent the same world at different historical points. The earlier arrangement was selected as mostly joined, with some islands or smaller separate lands.

Still open:
- Exact earlier-to-present feature correspondences and the earlier map's precise snapshot.
- Whether a geographical transformation occurred at all.
- Several coastlines, watershed divides, river sources, mountain alignments, the Gate–Narrows physical relationship, and open-ocean route.
- Geological history, tectonics, rock types, mineral distribution, soil formation, erosion, caves, and geological hazards.
- Exact dimensions where entries remain proposals or open.

**Evidence unavailable:** the Map Register reports no map asset tracked in the repository. Do not claim visual map verification or infer missing features from an unavailable image.

### C. Climate, weather, hydrology, winds, and currents

**Coverage: Partial to substantial working framework.**

Established or recorded:
- A four-stage annual seasonal cycle.
- Some regional seasonal wind and moisture-source constraints.
- Northern Shore storm exposure and Northern River flood/snowmelt dependencies.
- Inner Sea qualitative water-balance framework.
- Eastern Gulf water-budget framework and Gate gross two-layer exchange description.
- Seasonal wind/current and tidal frameworks exist as proposals or hypotheses.

Still open:
- Planetary rotation and latitude inputs needed for directional atmospheric/oceanic modeling.
- Exact season lengths and mappings between seasonal labels.
- Numerical rainfall, temperature, wind, current, discharge, evaporation, and tidal values.
- Detailed circulation, external ocean connections, and several watershed/catchment boundaries.
- Climate regions and microclimates outside the currently described areas.
- Extreme weather, drought, long-term climate variation, and regional climate histories.

Do not convert qualitative constraints into invented numerical precision.

### D. Ecosystems, plants, fungi, and environmental change

**Coverage: Research framework exists for creatures; setting-level ecosystems are not yet developed.**

Still to develop:
- Biome distribution and transition zones.
- Forest, grassland, wetland, desert, mountain, freshwater, coastal, marine, island, and underground ecosystems.
- Plant and fungal diversity, reproduction, growth cycles, ecological roles, and seasonal behaviour.
- Pollination, seed dispersal, decomposition, nutrient cycles, and other ecosystem processes.
- Human and other intelligent populations' effects on habitats, soil, water, biodiversity, and resource renewal.
- Invasive species, extinctions, habitat change, and conservation or stewardship practices where appropriate.

Dependencies: geography, geology, climate, hydrology, and the actual species roster.

### E. Creatures, biology, and evolution

**Coverage: Research framework exists; actual species and lineage development remain outstanding.**

Established or recorded:
- A creature ecology/bestiary research framework and naturalist encyclopedia record standard.
- Biological phylogeny across generations must be kept separate from individual development or transformation.
- Individual transformation chains are optional and should appear only for creatures that genuinely undergo them.
- Creature/monster evolution is a separate setting system, not automatically a learned regional tradition.
- Shoma-specific game facts are recorded: creatures receive power-linked commands; Shoma's command is “EVOLVE”; his skeleton form reaches a branching choice at level 10; a maxed Demon King character copy exists with the same name and powers but is not Shoma. Unprovided branches, creator, purpose, and mechanisms remain unresolved.
- The game's depiction is not a reliable atlas or complete historical record.

Still to develop:
- First actual creature lineage and its ecological context.
- Species roster, taxonomy, anatomy, physiology, diet, habitat, behaviour, reproduction, development, lifespan, predators, prey, and geographic distribution.
- Which creatures are ordinary biological species, transformed individuals, system-evolved creatures, magical bearers, or only disputed/rumoured sightings.
- Biological evolution, individual development, and system-driven evolution must remain distinct.
- Plant, animal, and microbial foundations supporting food webs and disease ecology.

### F. Intelligent species, populations, and interspecies relations

**Coverage: Not yet developed at setting level.**

Still to establish:
- Intelligent species roster and whether humans are present in Osmerra.
- Species origins, biology, life history, senses, communication, reproduction, and population distributions.
- Population sizes/density, age structure, mortality, migration, displacement, and demographic change.
- Interspecies communication, law, work, kinship, trade, conflict, cooperation, mixed communities, and political status.
- Internal diversity: no species should be treated as one culture or political bloc.

A species roster is a genuinely consequential Owner-level decision if it has not already been supplied elsewhere. Do not invent it to fill the checklist.

### G. Shared power-system foundations and descendant traditions

**Coverage: Core historical relationship established; present-day systems only partly developed.**

Established:
- Magic, martial arts/murim, and cultivation are named descendant tradition categories sharing historical descent from one older system.
- Their shared ancestry does not establish that their present-day mechanisms, resources, or active power sources remain unified.
- Magic can be innate and learned.
- Magic may potentially be borne by persons, creatures, objects, places, or other entities. This possibility applies to magic alone; it does not extend automatically to murim or cultivation.
- The older system's exact original nature is deliberately unknowable. Do not research or invent its original ontology, function, mechanism, access, users, limits, or cause of unknowability.
- Dungeon/hunter practices and RPG-like structures are related but distinct categories.
- Not all inhabitants perceive a literal game interface.
- Distinguish objective in-world rules, in-world beliefs/interpretations, game depictions, and Lead inference/proposals.

Still to develop:
- Present-day histories, practices, transmission, access, limits, institutions (if any), social distribution, regional variation, and interactions of magic, murim, and cultivation.
- Evidence for similarities and differences without assuming shared active mechanisms.
- Minimum rules needed to determine whether these systems affect geography, ecology, settlement, travel, medicine, politics, or everyday life.
- Dungeon/hunter practices and RPG-like structures as distinct phenomena: scope, users, perception, and social consequences remain to be grounded.
- Magical bearer, agent/operator, medium/instrument, target/recipient, and context must remain separate analytical roles.

### H. Earth, portals, Shoma, and game-to-world connection

**Coverage: Core premise recorded; operation and history unresolved.**

Established:
- Earth and Osmerra are separate worlds connected by portals of unknown origin.
- Shoma played a fantasy game on Earth for ten years.
- The game contains distorted fragments of Osmerra's real history.
- Shoma knows the game's version, not the actual world.
- The game-to-world connection and how those fragments entered the game remain unexplained.

Still open:
- Portal origins, rules, access, stability, locations, frequency, and who knows about them.
- How Shoma's game acquired distorted historical fragments.
- Which game details are accurate, distorted, incomplete, or false.
- The creator and purpose of the Demon King copy.
- The scope of commands/interfaces beyond the facts specifically established for Shoma.
- Whether and how Earth contact affects Osmerra's history or societies.

Do not use the game as an authoritative source for Osmerra.

### I. Settlements, architecture, infrastructure, and transport

**Coverage: Partial in selected coastal/port areas; broad civilization not developed.**

Recorded:
- Several port, harbor, navigation, and route entries.
- Functional navigation/dues arrangements in the Gate record; these do not establish a government or sovereign authority.
- Some roads, estuaries, channels, and harbor responsibilities.

Still to develop:
- Settlement hierarchy and distribution, housing, architecture, construction materials, public spaces, water supply, sanitation, waste, energy/fuel, fire response, maintenance, and emergency services.
- Inland settlements, rural communities, seasonal settlements, mobile communities, and settlement-environment relationships.
- Roads, bridges, river/coastal/ocean transport, travel times, navigation knowledge, and seasonal access.
- Infrastructure ownership, maintenance responsibilities, and access.

### J. Food, agriculture, ecology of subsistence, and household life

**Coverage: Prototype only; no established cuisine or provisioning institution.**

Non-canon prototypes already developed:
- A1 household upkeep and evening check.
- A1-B1 craft/repair visit.
- S1-R1 narrative stress test.
- S2 affordability contrast.
- A1-A2 absence and maintenance handover.
- F1 everyday food-provisioning and meal adaptation.

These test labour, responsibility, information, affordability, handover, provisioning, allocation, and invisible work. They do not establish universal customs or typical Osmerran households.

Still to develop:
- Place- and season-specific crops, livestock, fishing, hunting, gathering, food sources, cuisine, ingredients, food safety, storage, preservation, preparation, fuel, tools, dietary needs, and food distribution.
- Land access, tenure, water access, resource rights, labour, food security, and responses to shortage.
- Household variation, family/kinship forms, caregiving, childhood, ageing, disability, death, and funerary practices.
- Ordinary routines grounded in actual regional ecology, technology, and culture.

### K. Economy, labour, materials, and production

**Coverage: Not yet developed beyond prototypes and selected port functions.**

Still to develop:
- Production, distribution, exchange, trade, resource access, surplus, scarcity, and economic interdependence.
- Currency only if appropriate; do not assume money, markets, banks, wages, credit, guilds, or contracts.
- Labour arrangements, occupations, compensation, training, apprenticeship, domestic and care work, seasonal work, and work conditions.
- Materials, mining, refining, woodworking, textiles, ceramics, glass, construction, manufacturing, repair, reuse, and recycling.
- Property, land tenure, inheritance, commons, resource rights, and competing claims.
- Measurement systems for time, distance, weight, volume, and quantity.

### L. Technology, education, knowledge, and communication

**Coverage: Not yet developed as a coherent setting baseline.**

Still to develop:
- Regional technology differences and the practical capabilities/limitations of tools, machines, construction, agriculture, transport, communication, and energy.
- Education and knowledge transmission: family teaching, apprenticeship, formal instruction, specialist learning, oral traditions, archives, and literacy.
- Record-keeping, maps, historical knowledge, public information, news, translation, and misinformation.
- In-world knowledge of geography, ecology, history, and power traditions; distinguish what is true from what inhabitants know, believe, infer, or dispute.
- Units and measurement standards that support coherent trade, construction, travel, and scientific description.

### M. Medicine, disease ecology, disability, and public health

**Coverage: Not yet developed.**

Still to develop:
- Disease ecology, pathogens, parasites, vectors, nutrition, sanitation, injuries, chronic conditions, disability, ageing, childbirth, mental health, and care.
- Medical knowledge and practice, medicines, healthcare access, public health, epidemics, and species-specific physiology.
- What magic can and cannot do in health contexts only after its actual capabilities are established. Do not assume magic removes illness, disability, ageing, or death.

### N. Politics, law, diplomacy, security, and conflict

**Coverage: Not yet developed at regional level.**

The Master Bible explicitly leaves politics, cultures, history, and regional societies open.

Still to develop:
- Political organization, leadership, administration, representation, local authority, legitimacy, succession, public obligations, and accountability.
- Law and dispute resolution as functions, without assuming courts, police, written codes, or familiar institutions.
- Property and resource rights, evidence, agreements, restitution, enforcement, and access to justice.
- Diplomacy, alliances, treaties, borders, migration agreements, and interregional relations.
- Security and conflict at a worldbuilding level: causes, organization, logistics, civilian consequences, displacement, and recovery. Keep descriptions non-operational and focused on social/world effects.

### O. Cultures, languages, beliefs, identity, and arts

**Coverage: Not yet developed at regional level.**

Still to develop:
- Regional and internal cultural diversity, values, customs, clothing, foodways, art, music, performance, recreation, etiquette, festivals, mourning, and life-course practices.
- Language families, dialects, writing systems, naming conventions, multilingualism, translation, language change, and endangered or historical languages.
- Religious and non-religious beliefs, institutions if any, sacred places, rituals, cosmologies, and differences between belief and actual setting truth.
- Identity, belonging, migration, diaspora, minority status, and cultural exchange.

Avoid importing one real-world culture wholesale or making every member of a group behave alike.

### P. History, chronology, and historical knowledge

**Coverage: Partial foundation; full chronology and regional histories remain outstanding.**

Recorded:
- An ancient civilization existed before later kingdoms.
- The earlier map is associated with the before-kingdoms period, with a mostly joined land arrangement and some islands or smaller separate lands.
- The current map is present-day Osmerra.
- The ancient civilization's shattering is a legacy claim, but its meaning, cause, timing, and relationship to geographical change remain unresolved.
- The traditions' shared descent from the older system is established, but the older system's exact nature is deliberately unknowable.
- The game Shoma played on Earth contains distorted fragments of Osmerra's history.

Still to develop:
- Relative chronology before assigning dates.
- Ancient period, kingdom emergence, later historical eras, present day, and the placement of portals, tradition divergence, and major events where evidence permits.
- Regional histories, migrations, conflicts, discoveries, disasters, cultural change, and historical figures.
- Competing accounts and the limits of historical knowledge.
- A clear distinction between recoverable documentation gaps, undecided facts, in-world mysteries, and deliberate authorial unknowability.

### Q. Regional profiles and interregional systems

**Coverage: Partial geographical profiles; societies largely absent.**

Each region eventually needs an integrated profile: boundaries, terrain, climate, water, ecosystems, species, population, settlements, resources, food, economy, transport, history, politics, culture, language, beliefs, power traditions, neighbours, dependencies, and open questions.

Regional profiles should be built only as their dependencies become grounded. They must not become disconnected mini-worlds.

### R. Atlas, bestiary, and publication infrastructure

**Coverage: Documentation framework established; content incomplete.**

Recorded:
- Public GitHub repository and Master Bible.
- World Overview and geographic glossary.
- Map Register, which currently records no tracked map image.
- Creature ecology/bestiary framework and magic research dossier.
- Website with searchable lore archives, status labels, progress areas, and generated entry links.
- Validator for status-bearing entries and generated archive consistency.

Still to do:
- Restore and register map assets when available.
- Build a verified atlas and regional gazetteer.
- Populate the bestiary only after actual species/lineages are developed.
- Keep visual references separate from evidence of biological traits or sightings.
- Audit the site build, links, archive categorization, and dashboard values after substantive record changes.

## 3. Cross-cutting safeguards

Apply these to every domain:

1. **Status separation:** CANON, WORKING, PROPOSAL, HYPOTHESIS, OPEN, and REJECTED are distinct. A planning label in this document never changes a Master Bible status.
2. **Epistemic separation:** distinguish Owner-established facts, documented/observed in-world evidence, attributed in-world explanations, and Lead inference/proposal.
3. **Cause separation:** an observed result does not prove its cause; a reported magical explanation does not prove a magical effect.
4. **Biology separation:** evolutionary ancestry across generations, individual development, individual transformation, and system-driven creature evolution are different categories.
5. **Power-system separation:** shared historical descent does not prove a shared present-day source, mechanism, compatibility, or access model.
6. **Geography separation:** map appearance, measured geography, inferred geography, and historical reconstruction must be labelled separately.
7. **Cultural restraint:** no universal customs, family model, gender roles, political system, economy, or technology level.
8. **Evidence discipline:** real-world research supplies comparative models, not proof of Osmerra-specific facts.
9. **Deliberate unknowns:** preserve the older system's unknowability; do not mistake it for an ordinary missing document.
10. **Delegated authority:** the Lead resolves routine matters independently and brings the Owner only genuine veto-level decisions or essential missing personal choices.

## 4. Dependency-aware roadmap

### Phase 0 — Coverage and record integrity
**Core coverage audit completed; maintenance remains active.** See [Project State](PROJECT_STATE.md) for the current validated baseline and [Master Lore Integration](MASTER_LORE_INTEGRATION.md) for the first bounded regional additions. Preserve the six-status distinctions and the Owner's final veto.

### Phase 1 — Physical-world constraint model

**Technical register created:** [`PHYSICAL_WORLD_CONSTRAINT_REGISTER.md`](PHYSICAL_WORLD_CONSTRAINT_REGISTER.md). It consolidates the current textual geography, drainage, climate, water-budget, wind, current, tide, and relief constraints; separates established decisions from proposals/hypotheses/open questions; records derived consistency tests; and provides an 18-item evidence/dependency queue. It does not amend the Master Bible or promote any status.

Work sequence:
1. Reconcile the text-established geographical relationships and distinguish WORKING constraints from PROPOSAL, HYPOTHESIS, OPEN, and unverified-source material.
2. Build a text-first relief and watershed network that preserves the three independent drainage systems without assuming a continuous mountain chain.
3. Test the existing Gulf East and westward–southward divide proposals against the Eastern Shore, Narrows, High Country, separated southern mountain ranges, and all separately recorded waterways.
4. Investigate the unresolved Gate–Narrows–ocean relationship and basin geometry without forcing an external connection.
5. Test the four-stage annual cycle and regional climate constraints against the developing relief and water-body model.
6. Research compatible planetary parameter ranges only after geographical and climate dependencies are explicit; do not force Earth-like values.
7. Reassess winds, currents, tides, river regimes, evaporation, and precipitation with adequate boundary conditions.
8. Develop geology, soils, biomes, and ecology from the resulting physical model.
9. Draft provisional maps from the developed text model, verify them against the relevant decisions, register their provenance, and only then produce polished atlas maps.

Source-map recovery (PW-01) remains useful opportunistic evidence gathering, especially for historical comparison and later visual cross-checking, but it is not a prerequisite for steps 1–8. The Map Register currently reports no authoritative Osmerra map asset in the repository; the site's decorative relief illustration contains no map data. Visual coastline and terrain verification is therefore unavailable, but text-first work can proceed. Do not silently change accepted geography: the Lead may resolve routine conflicts under delegated authority, while consequential changes to the Great Continent's overall geography, reversals of accepted WORKING decisions, or major changes to a region's character must be brought to the Owner before adoption.

### Phase 2 — Ecology and biological foundations
Develop biome distribution, plant/ecosystem foundations, food webs, disease ecology, and the first creature lineage. Use the existing bestiary framework. Keep actual species design tied to regional habitat and climate.

### Phase 3 — Intelligent life and population
Restore the species roster from source material if available; otherwise identify the exact Owner decisions needed. Develop biology, population distribution, migration, demography, and interspecies relations.

### Phase 4 — Descendant traditions and special systems
Continue research and bounded development of magic, murim, and cultivation independently before comparing them. Separately develop dungeon/hunter practices, RPG-like structures, creature evolution, portals, and Earth/game connections. Do not reconstruct the older system or infer a common active mechanism.

### Phase 5 — Subsistence and civilization
Develop food production, settlement, household life, labour, materials, technology, transport, economy, health, education, and infrastructure using established regional ecology and species.

### Phase 6 — Society and history
Develop law, politics, cultures, languages, beliefs, diplomacy, chronology, and regional histories. Use relative chronology before calendar dates.

### Phase 7 — Regional integration
Build complete regional profiles and test trade, migration, ecology, politics, cultural exchange, and environmental interdependence across boundaries.

### Phase 8 — Atlas, bestiary, and final continuity
Complete map registration, atlas/gazetteer, bestiary population, glossary, site presentation, cross-reference audit, and whole-world continuity review.

## 5. Parallel work and critical path

Can proceed in parallel:
- Coverage/continuity maintenance.
- Comparative research for magic, murim, and cultivation, without inventing mechanics.
- Bestiary schema and creature ecology research.
- Regional profile templates.
- Ordinary-life prototypes as analytical test cases.
- Language and measurement research at framework level.
- Atlas/site infrastructure that does not imply unverified geography.

Must respect dependencies:
- Planetary parameters → climate/season constraints → winds/currents and hydrology → biomes → species → subsistence → settlement/economy.
- Geology → soils/minerals/materials → construction and production.
- Species roster → interspecies society and demography.
- Power-system capabilities → only those environmental/social effects that the evidence supports.
- Relative chronology → detailed historical sequence and map comparison.
- Regional ecology and resources → grounded culture, food, economy, and settlement.

## 6. Owner-decision triggers

Do not ask the Owner to decide every open item. The Lead handles routine research, synthesis, and working-level choices. Bring the Owner in only when a choice changes or defines a major part of the world, including:
- A consequential departure from the physical baseline after compatible options have been researched.
- Reversal of accepted Great Continent geography or other accepted major geography.
- The intelligent species roster if no recoverable decision exists.
- Major changes to a region's tone or identity.
- Reversal of an accepted WORKING decision.
- An essential personal preference that cannot be inferred or delegated.

Batch genuine Owner decisions rather than asking one at a time.

## 7. Completion standard

Osmerra does not need every minor fact, village, species, or custom exhaustively specified to be a complete world bible. It needs:
- A coherent physical and ecological model.
- A sufficiently grounded roster of intelligent life and major creatures.
- Clear boundaries and documented rules for major world systems.
- A relative chronology and integrated regional histories.
- Distinct, believable societies with working everyday-life models.
- Functional accounts of resources, food, technology, transport, health, knowledge, and institutions.
- Complete major regional profiles and interregional relationships.
- Traceable evidence, status, provenance, dependencies, and deliberate unknowns.
- No unresolved contradiction that undermines a major established premise.
- Explicitly preserved mysteries where the project intends them.

Minor details may remain OPEN. Deliberate mysteries are not failures of completion.

## 8. Audit disposition

- No Master Bible status was changed by this audit.
- No proposal was promoted to canon.
- The existing 30% overall progress estimate is retained as an approximate planning estimate; this audit does not itself justify a percentage increase.
- The stale validator expectation has been corrected. A metadata audit found one missing Provenance field in `Magic, creatures, and evolution system`; that field was added without changing the entry's OPEN status. A follow-up audit confirmed all 93 status-bearing entries now contain Status, Depends on, Reasoning, and Provenance; generated anchors are unique, and the single permitted statusless source note remains correctly identified.
- The next work should follow Phase 1 and the parallel strands described above, not invent kingdoms or cultures ahead of their geographic, ecological, demographic, and historical foundations.


## Phase 1 sequencing clarification — 2026-11-28

The absence of tracked map images is a source-traceability limitation, not a blocker to geographical development. Finished atlas maps are an output of the geographical work, not a prerequisite.

The Phase 1 critical path is now:
1. Text-first geographical structure audit.
2. Reconcile region, coast, sea, passage, and river relationships.
3. Build the three independent drainage catchments and relief topology together.
4. Test regional climate and river behaviour against that model.
5. Research compatible planetary parameter ranges without prematurely selecting values.
6. Develop the physical model and only then draft, verify, and register provisional maps and polished atlas plates.

Recovering older sketches remains useful opportunistic evidence, particularly for historical map comparison, but it must not hold up steps 1–5. The earlier and present-day map relationship remains unresolved; no transformation is inferred. See [GEOGRAPHICAL_STRUCTURE_AUDIT.md](GEOGRAPHICAL_STRUCTURE_AUDIT.md) for the current text-first relationship ledger.


### Drainage topology work added — 2026-11-28

The first drainage-topology assessment is now recorded in [DRAINAGE_TOPOLOGY_ASSESSMENT.md](DRAINAGE_TOPOLOGY_ASSESSMENT.md). It clarifies that the three recorded systems are the specifically described eastern-slope / Eastern Gulf catchments, not proof that the whole continent has only three drainage basins. It also preserves the Northern River and Deepwater Harbor stream as separately recorded waterways and the River Mouth Port river as distinct but unassigned among the three systems—not a fourth system.

The assessment identifies the three pairwise catchment separations that a complete relief model must account for: westward/eastward, eastward/southward, and westward/southward. Their exact traces and junction geometry remain unresolved. This is a text-first design constraint; it does not require a map image.


The first relief-design test model is now documented in the drainage assessment: one connected eastern highland watershed complex with three distinct drainage faces. It is a non-canon test model only; no mountain arrangement or divide geometry has been adopted. Test it against the three independent drainage destinations and the separately recorded Northern River, River Mouth Port river, and Deepwater Harbor stream before considering any Master Bible change.


### Cross-document verification update — 2026-11-28

The Phase 1 sequence above supersedes the earlier map-first ordering in this document. The 65-path repository inventory contains no authoritative Osmerra map asset; the decorative `src/assets/images/contour-study.svg` is explicitly labelled “No map data.” This limits visual verification but does not block textual geography and watershed design. The latest `main` commit `da49b37bea6830a312a8955b52c44015751f0ed2` passed both the GitHub Pages deployment workflow and the parallel site-build/preview workflow. See [PHASE1_CROSS_DOCUMENT_AUDIT.md](PHASE1_CROSS_DOCUMENT_AUDIT.md) for the bounded cross-document and website verification record.


### Candidate relative relief profile — 2026-11-28

The first detailed text-based relief profile is recorded in [CANDIDATE_RELATIVE_RELIEF_PROFILE.md](CANDIDATE_RELATIVE_RELIEF_PROFILE.md), with the assessment appended to [DRAINAGE_TOPOLOGY_ASSESSMENT.md](DRAINAGE_TOPOLOGY_ASSESSMENT.md). The preferred candidate is a stepped, discontinuous divide complex, not a continuous mountain chain. It preserves the WORKING separated southern ranges and all three drainage destinations, but feasibility remains conditional on the actual range spacing and an independent Eastern River corridor to the open Eastern Ocean. No Master Bible status or accepted geography has changed. Continue with written relief reconciliation and separate river-route tests before the climate compatibility pass.


### Eastern and Gulf drainage corridor test — 2026-11-29

The first focused corridor test is complete. The three WORKING drainage destinations are conceptually compatible: westward to the Inner Sea, eastward across the eastern land belt to the open Eastern Ocean, and southward into the Eastern Gulf. The eastern river and gulf-head river can remain separate without an unrecorded gulf outlet. Exact routes and divides remain OPEN, and the fit among separated southern ranges is undetermined until their positions are established. See [EASTERN_AND_GULF_DRAINAGE_CORRIDOR_TEST.md](EASTERN_AND_GULF_DRAINAGE_CORRIDOR_TEST.md). Next: reconcile any remaining written range/High Country placement records, then continue physical-world climate testing without inventing numerical relief or rainfall.


### Blender atlas pipeline and geographic verification — 2026-11-29

The Map Room now has a Blender source generator and a build-time GLB export for the interactive 3D viewer. This improves the visual terrain workflow but does not establish geographic accuracy: the current local-space coastline and ridge positions remain illustrative candidate geometry.

A new [Geographic Verification Register](../geography/GEOGRAPHIC_VERIFICATION_REGISTER.md) distinguishes text-supported relationships from spatial representation, physical validation, and Owner review. The public site runs `npm run check:geography` to protect the recorded drainage destinations and status boundaries. These checks do not substitute for a registered source map, spatial hydrology, or elevation calibration.

The public 3D viewer now loads the Blender GLB and provides terrain, elevation-tint, and wireframe modes. Placeholder river paths are hidden by default. The map remains explicitly marked as not geographically verified until the source-map and spatial-validation sequence is complete.


## Whole-project verification update — 29 November 2026

The current `main` baseline was checked at commit `2bc14beca346d68cd5a1d23331c48e052078cc45`. It contains 95 Master Bible status-bearing entries (39 WORKING, 27 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 3 CANON, 0 REJECTED). The current repository snapshot contains 94 tracked files across 20 directories. The 2D Map Room, 3D Candidate 03 terrain, searchable Lore Library, Source Records page, and Western Ledgers Living Atlas scenario are implemented and deployed. The full CI and GitHub Pages deployment passed on that baseline.

The broad domain coverage labels above remain the correct description of content maturity: the atlas/site infrastructure is further developed than the actual geography, ecology, species, society, and historical content. Candidate 03 is synthetic engineering geometry, not approved map geography. No Owner-supplied authoritative source map image is registered. The Western Ledgers civilization, culture, population, migration, neighboring-community, and naming package remains on open PR #17 and is not included in the current `main` Bible or atlas. The PR is 10 commits ahead and 22 behind the current main baseline, and its settlement/jurisdiction audit references an older Living Atlas blob; refresh and reconcile that branch before merging.

Project completion is estimated at approximately **33%**, checklist-based and deliberately conservative. The project has not yet reached the 35% milestone. The next substantive gains should come from verified physical geography/climate work, actual ecological and creature development, and integration of well-supported societies rather than documentation alone.


## Canon expansion update — 29 November 2026

The Lead has adopted four bounded Northern Shore/Northern River records as CANON after checking their internal continuity: Storm Boards, Mutual Carry, Two-Marks Flood, and Reedstitchers. Six additional CANON entries isolate established premises from the larger OPEN cosmology record: Osmerra is one world; Earth and Osmerra are separate worlds connected by portals; an ancient civilization preceded later kingdoms; the earlier world was mostly joined with some separate lands; magic/murim/cultivation descend from an older system whose exact nature is deliberately unknowable; and Shoma's Earth game contains distorted fragments of Osmerra history. Each entry is narrowly scoped; adjacent mechanisms, dates, exact geography, and causal explanations remain unresolved.

The current development branch baseline is 117 entries (39 WORKING, 39 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 13 CANON, 0 REJECTED). The public archive and validator are being updated together. This is meaningful continuity progress, but does not complete the physical model, intelligent-species roster, ecosystems, broad regional societies, or full chronology. The overall estimate is approximately 34%; the 35% milestone has not yet been reached.

The canon-expansion change was merged as PR #24 at `553d01e69d9c3364b88a6920c6a75831da18a2cb`. The Master Bible and validator are now aligned on main at 110 entries.

## Western Ledgers historical expansion merged — 30 November 2026

PR [#25 — Develop Western Ledgers history, dynasties, and everyday society](https://github.com/jasoncoker010101-cmd/Osmerra/pull/25) was merged into `main` at commit `9460bef6fd378f6a944d50cb5f639a5b3e0b10d5`.

Seven new status-bearing **PROPOSAL** entries were added to Master Bible Section I: the Alenren Meeting and killing of Eren II; the former Varkelan crown and March Compact; the Treaty of Witnesses; the Charter of Measures; the First Berth Accord; the Broken Charter and High Cairn reopening; and the Merethan succession of Sera I. No new CANON entries were created.

The supporting historical, dynastic, language/naming, and everyday-life dossiers are linked from Source Records. The Grand Library's Western Ledgers Chronicle contains the three existing polity entries and seven new historical entries, each with a matching chapter edition and source fingerprint.

The continuity review aligned the Broken Charter account across the Master Bible, Dynasties dossier, and Living Atlas: Cairn Road falls out of use during the Broken Charter scenario; the older eastward market corridor remains available; the narrower reopening settlement occurs later. No route geometry, settlement IDs, final borders, or accepted geography changed. Candidate local names were checked against the existing proposed root inventory; no mass renaming was performed.

The Master Bible on `main` now contains **117 status-bearing entries**: 39 WORKING, 39 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 13 CANON, and 0 REJECTED. The full PR validation passed on head commit `3534bc836e26f89036ff65b5751ab9fb10182c2e` in [workflow run 46347471902](https://github.com/jasoncoker010101-cmd/Osmerra/actions/runs/46347471902). The post-merge main build and GitHub Pages deployment passed on the final continuity-synchronized main commit `fbacd2858e55c72a66b3b90866a66949c765d6d1` in [workflow run 46347792666](https://github.com/jasoncoker010101-cmd/Osmerra/actions/runs/46347792666).

The relative chronology remains regional and provisional. It is not tied to an absolute Osmerra calendar or the ancient civilization's chronology. The six Living Atlas eras remain scenario states rather than verified historical dates. Named rulers, events, town origins, and institutions remain proposals, not recovered history or CANON. This work does not verify geography, borders, settlement population, or the proposed language model.
