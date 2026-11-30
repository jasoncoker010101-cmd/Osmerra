# Osmerra — Current Project State

**Reference snapshot:** Whole-project audit of `main` commit `2bc14beca346d68cd5a1d23331c48e052078cc45`, 29 November 2026. The maintenance update following this audit is recorded in the repository history.

## Current working position

The Master World Bible on `main` now contains **117 status-bearing entries** after PR #25 merged on 30 November 2026 at `9460bef6fd378f6a944d50cb5f639a5b3e0b10d5`. The previous PR #24 baseline contained 110 entries; PR #25 added seven PROPOSAL entries without changing the existing CANON count.

**Current merged `main`-branch count after PR #25:**

| Status | Count |
|---|---:|
| WORKING | 39 |
| PROPOSAL | 39 |
| HYPOTHESIS | 6 |
| OPEN | 20 |
| CANON | 13 |
| REJECTED | 0 |
| **Total** | **117** |

The 13 CANON entries comprise the three prior established entries, four bounded Northern Shore/Northern River additions (Storm Boards, Mutual Carry, Two-Marks Flood, and Reedstitchers), and six separated world-foundation premises covering Osmerra, Earth/portals, the ancient civilization, the earlier world's broad land arrangement, the older system's descendant traditions, and Shoma's game-history connection. The canon entries preserve unresolved mechanics, precise geography, dates, and causes as OPEN. PR #25 added seven PROPOSAL entries and created no new CANON entries; the validator and generated archive on `main` are synchronized to the 117-entry baseline.

At the 29 November audited snapshot, the repository contained **94 tracked files across 20 directories**. The public site includes the Master-derived Lore Library and search, World Overview, Map Room, 3D terrain viewer, Source Records, and a Living Atlas with six historical scenario states. The Candidate 03 2D/3D terrain and atlas software are implemented and deployed; the candidate geography itself remains PROPOSAL.

The latest audited baseline's GitHub Actions build and GitHub Pages deployment both passed. These checks validate Master data, encoded geographic constraints, static-site links and search, Candidate 03 foundation calculations, Living Atlas data, Blender terrain export, and generated assets. They do not establish that the synthetic map matches the intended world, and they are not a substitute for manual device-by-device visual QA.

## Whole-world coverage

- **Foundations and continuity:** substantial. The Master Bible, decision protocol, provenance rules, status validator, change history, and cross-document audits are established.
- **Geography:** a substantial text-based WORKING skeleton exists: Great Continent, Inner Sea, Eastern Gulf, Narrows, Gate, Old Lands, Fringe, Eastern Shore, Northern Shore, Eastern land belt, named waterways, ports, and broad relief relationships. Exact coastlines, relief, rivers, divides, and Gate–Narrows relationship remain incomplete.
- **Climate and water:** a four-stage seasonal cycle, regional wind and moisture constraints, flood-cycle details, qualitative Inner Sea water balance, and gross Gate two-layer directions are recorded. Numerical climate, current, tide, exchange, and annual Gulf balances remain open.
- **Planetary science and geology:** the dependency register and engineering frame exist, but planetary parameters, calibrated geology, soils, and verified elevations are not established.
- **Magic and other systems:** broad shared ancestry of magic, martial arts/murim, and cultivation is established; magic has innate and learned forms and may potentially be borne by non-person entities. Present-day mechanics, access, costs, prevalence, institutions, portals, dungeons/RPG-like structures, and environmental effects remain open. The older system's exact original nature is deliberately unknowable.
- **Creatures and ecology:** research and bestiary frameworks exist, and biological evolution is kept separate from an individual transformation chain. Actual species catalogue, lineages, ecosystems, and distributions remain undeveloped.
- **Intelligent life and populations:** the full roster and demographic distribution remain outstanding. Existing Living Atlas figures are scenario estimates, not census data.
- **Settlements and societies:** detailed port and navigation responsibilities exist in parts of the Northern Shore/Gate records. Broad governance, law, culture, language, foodways, economy, medicine, education, and everyday life are not yet developed as a whole-world system.
- **History:** ancient civilization, earlier/present map relationship, portals, and Shoma's distorted game-history premise are recorded with important boundaries. Full chronology, regional histories, and historical geography remain open.
- **Atlas and publication:** the website, interactive 2D/3D atlas, searchable lore archive, validation pipeline, and six-era Living Atlas are implemented. Only Alder Crossing currently has a detailed local terrain/building study; wider regional tiles, verified geography, and populated bestiary remain unfinished.

## Current map and evidence position

Candidate 02 is retained as a historical visualization/topology test. Candidate 03 is the current metric engineering model used by the public 2D/3D atlas. Candidate 03 has a 5 km base grid, a 10 km overview, a synthetic bed and bathymetry, an anonymous catchment model, and reference water-solver tests. It is a useful engineering surface, not the original map, not surveyed geography, and not a calibrated world-water or climate simulation.

No Owner-supplied authoritative present-day map source image was located in the repository or the project-file collection searched for this audit. The Map Register records this source gap. This does not prove that no map exists elsewhere. It means we have no traceable original to compare against. Do not promote Candidate 02 or 03 geometry to accepted geography.

## Merged development

PR #17 — Western Ledgers civilizations and societies — is MERGED into `main` at `ea3a2063e519608e8962d25b32e35f0da1d35ad3`. Its eight supporting dossiers are integrated as proposal/open material, not canon. The Master Bible's five Western Ledgers additions remain PROPOSAL, and the Living Atlas scenario remains a scenario rather than verified census or historical fact.

PR #25 — Historical Kingdoms and Settlement Memory — was merged into `main` on 30 November 2026 at `9460bef6fd378f6a944d50cb5f639a5b3e0b10d5`. It adds connected political history, a relative chronology, a proposed dynastic succession, the Alenren Meeting and its consequences, the Treaty of Witnesses, the Charter of Measures, the First Berth Accord, the High Cairn Broken Charter, the reopening settlement, town-origin sketches, and an everyday-life dossier. Seven bounded historical entries appear in Section I of the Master Bible and are included in the 117-entry archive: the Alenren Meeting, Varkelan Crown and March Compact, Treaty of Witnesses, Charter of Measures, First Berth Accord, Broken Charter and High Cairn Reopening, and Merethan Succession of Sera I. All seven remain PROPOSAL. The longer historical, dynastic, naming, and everyday-life dossiers remain linked supporting material. The Grand Library Chronicle contains the three polity entries and seven historical entries with matching editions; Source Records links the supporting dossiers. Full PR validation passed on head commit `3534bc836e26f89036ff65b5751ab9fb10182c2e` in [workflow run 46347471902](https://github.com/jasoncoker010101-cmd/Osmerra/actions/runs/46347471902). The main-branch deployment after merge is verified separately.

## Immediate priorities

1. Continue the text-first geographic relationship and relief/watershed work, followed by climate compatibility. Preserve accepted relationships and keep generated terrain clearly marked PROPOSAL.
2. Continue the text-first geographic relationship and relief/watershed work, followed by climate compatibility. Preserve accepted relationships and keep generated terrain clearly marked PROPOSAL.
3. Develop actual ecosystems and the first creature lineage from the bestiary framework.
4. Restore the intelligent-species roster and population foundations from source material before inventing species or demographic totals.
5. Extend grounded historical, linguistic, and everyday-life work beyond the Western Ledgers without assuming that the three candidate polities cover the Great Continent.
6. Continue bounded development of present-day magic, murim, cultivation, portals, dungeons, RPG-like structures, and creature evolution without inventing a common present-day mechanism.

## Progress estimate

The whole project is estimated at approximately **34% complete** on a checklist-weighted planning basis. This is an approximate planning estimate, not a measured fact and not a claim that 33% of every domain has been written. Atlas infrastructure and continuity controls are much further developed than the actual physical geography, ecology, species, populations, and regional societies. The project has **not yet reached the 35% milestone**.

## Next-step order

1. Continue physical-world geography, relief, drainage, and climate compatibility without using synthetic coordinates as authority.
2. Continue physical-world geography, relief, drainage, and climate compatibility without using synthetic coordinates as authority.
3. Build the ecological foundation and first real creature lineage.
4. Restore the intelligent-species roster and develop population distribution.
5. Extend grounded historical, linguistic, and everyday-life work beyond the Western Ledgers without assuming that the three candidate polities cover the Great Continent.
6. Ground subsistence, settlement, technology, labour, economy, medicine, education, and everyday life in the established ecology and population model.
7. Develop regional histories and languages from the relative chronology and evidenced contact history.
8. Expand regional tiles, settlements, infrastructure, atlas detail, and bestiary records as the underlying worldbuilding becomes sufficiently grounded.


## Advanced continuity audit — 28 November 2026

- Claude's review was independently checked against the full current Master Bible, Project Rules, Project State, repository change log, validator, and tracked repository tree. Claude's review copy ended before Sections F–H; those sections were checked separately.
- Corrected the annual-cycle and Northern River entries so snowmelt is conditional on mapped snow-bearing Northern Ridge tributaries; corrected the dependent seasonal-wind proposal wording.
- Clarified that tidal tables may matter to navigation without implying that tides dominate river or storm conditions. The 0.2–0.4 m tidal estimate remains an outdated, unverified hypothesis tied to superseded dimensions; no new numerical estimate was invented.
- Clarified that Narrows length alone does not establish restricted exchange; width, depth, cross-section, sill, roughness, and forcing remain necessary inputs.
- Clarified that the qualitative Inner Sea evaporation-dominated decision is not inherently inconsistent with the inward surface layer at the Gate; numerical budget terms remain unquantified.
- Clarified that 5b restates the existing Narrows–Gulf–Inner Sea connectivity and does not resolve the open-ocean route. Clarified Fringe approach wording, Old Lands as a label, and functional port authorities versus political institutions.
- Updated authority and status-transition rules to reflect the Owner's broad delegation to ChatGPT as Lead. Perplexity and Claude are independent reviewers, not decision-makers or editors.
- Current counts at the time of that audit were 102 status-bearing entries; subsequent structural consolidation is recorded below. No status-bearing entry changed status in this audit.


## Master structure and status separation — 28 November 2026

- Consolidated repeated legacy entries into statusless navigation pointers where a later authoritative entry already contains the full decision. Pointers now direct readers to the authoritative Section B, C, or G entry instead of duplicating status-bearing claims.
- Split cooling-transition saltwater intrusion into its own HYPOTHESIS entry rather than embedding a weaker-status claim inside the WORKING annual seasonal cycle.
- Removed the mixed-status Eastern Shore legacy summary and pointed it to the authoritative WORKING orientation entry and separate PROPOSAL entries. The same treatment was applied to superseded northern-wind text, repeated Gulf descriptions, repeated Northern River flood-cycle text, and obsolete dimensional/tidal pointers.
- The resulting master contains 94 status-bearing entries: 41 WORKING, 27 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 0 CANON, and 0 REJECTED. The content and status distinctions were retained; no accepted decision was reversed.
- The validator expected counts were updated to match. The records and dashboard derive their counts from the Master Bible and required no hard-coded count edits.

- Removed the redundant 5b WORKING entry because it merely restated the already established Narrows–Gulf–Inner Sea connection. The current ocean-route conflict remains OPEN. The Master Bible now has 93 status-bearing entries: 40 WORKING, 27 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 0 CANON, 0 REJECTED.

- Consolidated the duplicate legacy Estuary dredging and authority entry into a statusless pointer to the fuller Section G responsibility record. The current Master Bible now contains 92 status-bearing entries: 39 WORKING, 27 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 0 CANON, and 0 REJECTED.

- Added explicit combined Inner Sea–Eastern Gulf water-budget accounting: Narrows exchange is an internal transfer that cancels in the combined budget; gross two-layer Gate transports are distinguished from their net difference; the Gate's status as sole external connection remains conditional on unresolved geography. No numerical rates or new circulation directions were assigned, and no status changed.


## Water-budget audit follow-up — 28 November 2026

- Completed the Second Worldbuilder's independent technical audit of the sign-neutral Inner Sea–Eastern Gulf water-budget correction.
- Clarified the general combined volume equation, including storage change: `X_I + X_G = D_I + D_G + d(V_I + V_G)/dt`, where D_i = E_i − P_i − R_i and external net inflow is positive inward. E, P, R, D, X, and T are basin-integrated volume rates; V is stored water volume. Precipitation and evaporation must be integrated over basin area, not inserted as depths. Combined steady storage means dV_I/dt + dV_G/dt = 0 and does not imply that each basin is individually steady. X_G is a bookkeeping term for a separately established external boundary crossing, not evidence that one exists; the WORKING no-direct-outlet-to-open-Eastern-Ocean constraint remains in force. The steady-storage equation is a conditional special case.
- Distinguished freshwater input (direct precipitation plus river inflow) from external net inflow. Clarified that the WORKING Gate two-layer directions describe gross opposing layer transports and do not establish net Gate inflow.
- Clarified the Inner Sea local balance: its qualitative evaporation-dominated status does not alone determine net Gate exchange because Narrows transfer and any other external exchanges also affect its local budget.
- The Eastern Gulf annual sign, combined-system annual sign, steady-storage condition, external connection graph, net Gate exchange, and detailed salinity/circulation remain unresolved as specified in the Master Bible. No status was promoted or demoted.


## Research foundations opened — 28 November 2026

- Created `world-bible/MAGIC_FOUNDATIONS_RESEARCH.md`, an evidence-led dossier based on anthropology and historical studies of magic. It records the lack of a universal scholarly definition, the contested boundary between magic/religion/ritual/science, the importance of practitioner terminology and historical context, and a structured method for studying effects, access, operation, transmission, limits, social setting, regional variation, and evidence. It adds no magic source, mechanism, spell form, practitioner class, cost, limitation, school, institution, or regional distribution.
- Created `world-bible/CREATURE_ECOLOGY_BESTIARY_FRAMEWORK.md`, a research framework grounded in evolutionary ecology, niche theory, species interactions, and animal social-learning research. It defines a creature-development method and the naturalist encyclopedia record standard, including anatomy, physiology, life history, ecology, behaviour, provenance, image-source labels, disputed sightings, and uncertainty. It does not add any species or universal evolution rule.
- Recorded the Owner's website vision for a Pokédex-style bestiary as a searchable naturalist encyclopedia with reference imagery, detailed descriptions, incomplete records, disputed sightings, and mysteries. Creature design must precede catalogue population; artwork is a reference aid and must not be mistaken for evidence.
- These are research and documentation foundations, not completed magic mechanics or creature entries. The overall progress estimate therefore remains approximately 30%; do not increase it merely because companion documents were created.
- Next milestone target: approximately 35% after the first evidence-reviewed magic framework/proposals and meaningful creature/evolution development are completed and integrated into the Master Bible. Keep proposals distinct from accepted working facts.

## 2026-11-28 — Independent Second Worldbuilder review

- Perplexity's independent review identified a wording overreach: the current Bible establishes three named traditions and their shared descent, but does not establish that all three are learned disciplines. Corrected the magic research dossier, creature framework, and Master Bible wording; learning, access, and transmission remain open research questions.
- Added an explicit bestiary distinction between biological phylogeny across generations and individual development or transformation. Any Pokédex-style transformation chain must be displayed separately and only where supported by setting evidence.
- Accepted the value of historical case studies on everyday practical magic, material/written records, and magical manuscripts. These are research additions, not evidence for Osmerra's mechanics. The curse-tablet and manuscript examples are bounded case studies, not universal models.
- Added adaptationism safeguards: do not assume every trait is an optimal adaptation; consider ancestry, developmental constraints, by-products, drift, historical contingency, and multiple interacting causes where relevant.
- Perplexity's cetacean-culture discussion is useful but should not be reduced to a single contested 2001 exchange. The literature contains differing evidentiary standards; distinguish observed social transmission, experimental demonstrations, and stronger claims about culture. No Osmerran species or culture has been established by these analogies.
- No Owner-level decision is required at this stage. The Owner has not specified that the bestiary must include individual transformation chains; the website's Pokédex-like presentation alone does not establish that feature. Keep it as an optional, separately labelled interface possibility.
- No status-bearing worldbuilding entry was promoted or demoted. Overall completion remains approximately 30%; this review improves research and documentation quality but does not itself complete the magic framework or creature lineage.

## Immediate next-step order

1. Continue magic research with comparative historical case studies; identify how practitioners, communities, and authorities describe specific practices, and what the sources can and cannot establish.
2. Draft bounded present-day magic proposals for review, without attempting to reconstruct the unknowable older system or assuming a shared current source with murim/cultivation.
3. Continue creature-evolution research and design the first species or lineage only after checking its ecological and geographical dependencies; keep biological evolution separate from supernatural/system-driven evolution.
4. Use the bestiary framework to prepare entries only after creature designs and evidence statuses exist.
5. Return to seasonal currents, watershed, regional geography, history, politics, and cultures as the power-system dependencies become clear.


## 2026-11-28 — Owner decisions recorded

- Owner confirmed magic can be both learned and innate. This resolves the broad access-category question only; prevalence, overlap, manifestations, mechanism, costs, limits, and institutions remain open.
- Owner confirmed individual transformation chains are optional bestiary content, included only for creatures that genuinely undergo them. Biological phylogeny remains separate.
- These are Owner-established decisions. No specific magic system or transforming species has been invented or established.


## 2026-11-28 — Magic access research expansion

- Expanded the Magic Foundations Research Dossier with a comparative framework for innate capacity, learned practice, development, transmission, recognition, authorization, competence, social distribution, and change/loss.
- Added safeguards against conflating innate capacity with biological heredity, family inheritance of knowledge/status, social recognition, or demonstrated competence.
- Added research on distributed and restricted expertise, apprenticeship, oral transmission, and specialist institutions, with explicit limitations. No new magic mechanism, cost, limit, school, practitioner class, or regional pattern was established.
- Owner's broad decision remains CANON: magic can be both innate and learned. Detailed relationships remain open.


## 2026-11-28 — Second Worldbuilder review reconciled

- Accepted and integrated the critique that "innate" is not one unambiguous property and must not be equated with biological inheritance. Added precise sub-questions and kept the Owner's operational meaning OPEN.
- Reframed innate and learned as non-exclusive axes; "mixed" requires a description of the relationship.
- Kept individual development distinct from cross-person transmission; recognized non-instructional learning.
- Split access into capacity, opportunity, permission, recognition, and attribution.
- Added separate epistemic layers for event records, effects, causal attribution, in-world explanations, and authorial assessment so objectively real magic is not collapsed into belief.
- Added neutral questions for locus/bearer, agent, medium, target, and context; non-person bearers remain OPEN.
- Added plurality/classification and social regulation/legitimacy dimensions.
- Added carefully qualified Azande, situated-learning, and material/sensory-practice comparisons. These are methodological analogies, not transplanted lore.
- No new magic mechanics, bearers, traditions, or Owner-level decisions were established.


## 2026-11-28 — Owner decision: magic may have non-person bearers

- Recorded Owner-established scope: magic may potentially be borne by persons, creatures, objects, places, or other kinds of entities; it is not restricted to persons.
- Clarified that this is a possibility, not a claim that every category or any particular example is an actual bearer.
- Preserved separate analytical roles for bearer, agent/operator, instrument/medium, target/recipient, and context. Their relationship is not universally established.
- Specific examples, prevalence, identification, capabilities, mechanisms, sources, costs, and limits remain open. No new magic mechanic or connection to the unknowable older system was inferred.


## Owner decision — potential non-person magic bearers (2026-11-28)

- **CANON / Owner decision:** Magic may potentially be borne by persons, creatures, objects, places, or other kinds of entities; it is not restricted to persons.
- This is a statement of possible scope, not a claim that every member of any category or any specific example actually bears magic.
- Keep bearer, agent/operator, instrument/medium, target/recipient, and context distinct in analysis. They may coincide or differ; no universal arrangement is established.
- Actual examples, prevalence, identification, capabilities, mechanisms, sources, costs, and limitations remain OPEN. No new mechanic or link to the unknowable older system is inferred.



## 2026-11-28 — Comparative research: non-person magic bearers

- Expanded the Magic Foundations Research Dossier with historical comparisons involving material objects, sacred/ritual places, and animals in ancient magic, religion, archaeology, and folklore.
- Kept attributed significance, ritual use, represented agency, objectively observed effects, bearer attribution, and causal explanation separate. Historical sources do not prove real-world supernatural efficacy and are not templates for Osmerra.
- Added a non-person bearer evidence protocol distinguishing candidate entity, bearer claim, agency, instrument/medium, target, observed event/repeatability, attribution, ordinary properties, context/provenance, and confidence/unknowns.
- Owner-established possibility remains CANON: magic may potentially be borne by persons, creatures, objects, places, or other entities. No particular non-person bearer, magical object, power site, creature ability, effect, mechanism, or institution has been established.
- Sources include Johnston on ancient religious objects and amulets; the Oxford Handbook of Religious Space; Wasilewska on ancient Near Eastern sacred space; Gilhus and the Oxford Handbook chapter on animal magic; Pearson on animal agency; Woolf on curse tablets; and archaeological work on material evidence at Sagalassos. Source scope and interpretive limits are recorded in the dossier.
- No status-bearing entry was promoted or demoted. Overall completion remains approximately 30%; comparative research alone does not complete an Osmerra magic tradition.



## 2026-11-28 — Second Worldbuilder review reconciled: non-person bearers

- Accepted Perplexity's added distinctions among bearer, instrument/medium, locus/host, index/sign, referent/prototype, recipient/target, maker/preparer, offering/deposit, and commodity/heirloom. These are analytical roles, not mechanisms.
- Added object biography and changing social classification, production/procurement/economic organization, depositional history/taphonomy, contested interpretations, ecological/material consequences, and an explicit objective-cause field separate from in-world explanations.
- Qualified the Egyptian animal-mummy comparison: distinguish living cult animals associated with deities from votive animal mummies; archaeological evidence documents specific contexts, production, and depositional practices, not universal beliefs or objectively real magical effects.
- Added Basso as a bounded case study of place-names, memory, and social instruction; noted that phenomenological landscape archaeology is debated and past experience must not be reconstructed without evidence.
- Added Russell's social zooarchaeology and cautions about preservation, recovery, sampling, and depositional bias. Nonhuman agency and anthropological ontologies remain debated research areas; no human-like society is inferred for nonhuman creatures.
- Verified key bibliographic records: Kopytoff's Cambridge chapter record gives pp. 64–92 (some secondary records give 64–91); Gell's *Art and Agency* (1998); Johnston's *Amulets in Magical Practice* (2024); Russell's *Social Zooarchaeology* (2012); and selected Egyptology/archaeology sources. Full source details and limitations are recorded in the magic dossier.
- Clarified scope: Owner's non-person-bearer decision applies to magic alone, not martial arts/murim or cultivation.
- No new bearer, effect, mechanism, tradition, or status promotion was established. Older system remains deliberately unknowable. Overall completion remains approximately 30%.



## 2026-11-28 — First story-oriented magic proposal set

- Added four research-led PROPOSAL directions to the Magic Foundations Research Dossier: custodial relationships; addressing/mediated relationships; co-practice/nonhuman participation; and craft/preparation/procedural knowledge.
- These are research directions only, not canon, confirmed schools, branches, or mechanisms. They are not assigned to magic, murim, or cultivation as subdivisions.
- Added historical foundations for everyday and domestic practice: Stanmore's bounded study of premodern English service magic; Stevens on ancient Egyptian domestic religious practice; Cambridge research on medieval material magic; and Spielmann on ritual craft specialists. Each source's scope and limitations are recorded.
- Added a cross-cutting story-use test: ordinary recurring needs, labour, time, access, compensation, maintenance, failure, alternatives, family/community relationships, authority, geography, ecology, and conflict.
- Explicitly aligned worldbuilding with its narrative purpose: build enough social, ecological, historical, and causal context to support consistent future storytelling, including ordinary-life scenes rather than only spectacular magic.
- No new Owner decision is required. No magic mechanic, actual bearer, institution, effect, cost, or limitation is established. Older system remains deliberately unknowable.
- Overall project completion remains approximately 30%; these proposals require independent review and development before counting as completed world content.


## 2026-11-28 — Magic framework expanded into ordinary-life prototypes

- Reconciled the Second Worldbuilder's critique: the original four proposals were not parallel categories. Custodial, addressing, and cooperative describe possible relationships; craft/preparation describes activity and can overlap with the others.
- Added a three-dimensional research structure to the Magic Foundations Research Dossier: locus/bearer question; relational configuration; and activity/operation. Added setting, labour, access, social, ecological, and evidence fields as cross-cutting context.
- Added household/lay practice, diagnosis and identification, social position/reputation, place-centred practice, and communal/seasonal/avoidance/taboo practices as research directions, not established traditions.
- Added four ordinary-life design prototypes, all explicitly PROPOSALS: household upkeep/shared responsibility; craft/preparation/repair; diagnosis/identification/response; and place/route/community practice.
- Added research references and limitations from De Lucia on domestic ritual at Xaltocan; Sofroniew on Roman domestic religion; Hendon on household labour; Waugh-Quasebarth on apprenticeship; Gregson et al. and the *Journal of Consumer Research* study on repair; Heeßel on Babylonian diagnosis and divination; and Van Dyke on archaeology and social memory.
- No new magical effect, bearer, agent, object, place, creature, institution, mechanism, cost, limit, or regional practice was established. No status-bearing entry was promoted or demoted. The two magic-specific Owner-established CANON decisions remain unchanged; the separate bestiary CANON decision on optional individual transformation chains also remains unchanged. The older system remains deliberately unknowable.
- Overall project completion remains approximately 30%; the research framework and prototypes are not yet a completed magic tradition.
- Count integrity note: the Project State's former 93-entry figure was stale. The Master Bible's latest reconciliation says 102 status-bearing entries, but its later CANON addenda are not included in that tally. Exact current totals are left pending a fresh full audit rather than guessed.


## 2026-11-28 — Detailed ordinary-life magic prototypes A and B

- Expanded the household-upkeep and craft/repair prototypes from short sketches into conditional design models in `world-bible/MAGIC_FOUNDATIONS_RESEARCH.md`.
- Prototype A now tests a plausible recurring household sequence (notice, check, ordinary upkeep, any separately described practice, handover, review), distributed responsibilities, absence, unequal labour, learning, moving, ordinary damage, resource pressure, and disagreement over meaning.
- Prototype B now tests a plausible craft/service sequence (request, specification, sourcing, making/preparation, inspection, handover, after-service), distinct production and use roles, payment, material substitution, apprenticeship/access, repair, liability, reputation, and migration/trade.
- Added parallel records for ordinary craft competence and claimed magical practice so material workmanship, magical attribution, and observed outcomes cannot be conflated.
- Both models remain explicitly Lead-developed PROPOSALS and conditional story-design scaffolds. They do not establish actual Osmerran households, customs, professions, materials, objects, bearers, effects, institutions, or mechanisms.
- Lead assessment: prototype A is the first narrative test because it exposes recurring care and responsibility without requiring a defined magical mechanism; prototype B follows to develop the material economy and skilled labour. No Owner decision was required.
- No status-bearing Master Bible entry was changed. The two magic-specific Owner-established CANON decisions, the separate bestiary decision on optional individual transformation chains, and the unknowability of the older system remain unchanged.
- Overall project completion remains approximately 30%; detailed prototypes are not yet integrated world content.


## 2026-11-28 — Second Worldbuilder review reconciled: ordinary-life magic prototypes

- Accepted the review's key framework correction: "collective" describes participant scale, not relational configuration. The dossier now separates locus/bearer question, relational configuration, and non-exclusive activity descriptions from cross-cutting participant scale, roles, time/rhythm, setting/material conditions, access/participation, and epistemic record.
- Added an explicit evidence sequence separating observation, ordinary explanations, medical or other specialist assessment, divinatory/interpretive practice, attributed magical detection/explanation, and actual cause (which may remain unknown). Observed effect and causal explanation are also kept distinct.
- Clarified the prototypes' organising principles: A centres recurring household responsibility and care labour; B centres production, material expertise, service, and accountability; C is an epistemic/decision-making scaffold rather than an assumed magical profession or power; D centres spatial access, movement, memory, jurisdiction, and shared use rather than merely being a larger A.
- Strengthened the safeguard that recurring responsibility does not imply a supernatural penalty for neglect. A household practice may remain practical or socially meaningful without any confirmed magical effect.
- Added prompts for children and learning, older people and continuity, neighbours and mutual aid, travellers and transport workers, household life events, resource inequality, and environmental disruption. These are research prompts, not established customs.
- Added social consequence questions covering labour, wealth, education, authority, law, care, trade, access, reputation, conflict, refusal, cost, and accountability without presuming guilds, secret societies, licensing, or religious offices.
- Reaffirmed that innate/learned magic is an established broad premise only; access requirements must be assessed separately by person and role. No universal capacity or training pattern is implied.
- Audited source details: Graham & Thrift (2007), Russell & Vinsel (2018), Steve Hindle's chapter on English parish bounds, Kleinman et al. (1978), Kleinman (1978), and Lynch & Medin (2006). Added scope limitations, corrected the assessment that Russell & Vinsel is a peer-reviewed *Technology and Culture* article rather than merely a hosted essay, and cautioned against simplifying the English perambulation evidence or mechanically applying Kleinman's clinical questions.
- Lead sequence remains household case first, craft/repair connection second, epistemic/diagnostic testing third, place/route case after geography and settlement grounding, and nonhuman co-practice after creature ecology/behaviour work.
- The prevalence of ordinary people's contact with magic is a genuine future world-level question, but no Owner decision is needed before developing one case. The Lead will not infer prevalence from prototypes; any later distribution proposal will be explicit and evidence-based.
- No new setting fact, magical mechanism, bearer, effect, custom, profession, medical system, institution, or status-bearing Master Bible entry was established or changed. Existing magic CANON decisions, separate bestiary transformation-chain decision, and unknowability of the older system remain unchanged. Overall completion remains approximately 30%.


## 2026-11-28 — Household case study A1 drafted

- Added **Prototype A1 — The household door and the evening check** to the magic research dossier as a detailed non-canon design study.
- Built a temporary four-person household around an unreliable entrance latch and an informal evening check. The case tests observation, ordinary maintenance, handover, role distribution, learning, absence, unequal labour, material limits, disagreement, and possible narrative consequences.
- Kept the latch as a candidate focus only. No magic is observed or claimed; the latch, door, entrance, people, and repeated action are not established as magical bearers or operations.
- Explicitly separated observed behaviour, ordinary explanation, personal interpretation, and unknown actual cause. A missed check has only ordinary practical consequences; no supernatural neglect penalty is implied.
- The household, names, relationships, work patterns, and task are temporary design choices, not established Osmerran demographics, customs, regional details, or social rules.
- No Owner decision was needed. No Master Bible status changed and no canon was added. The existing magic decisions, separate bestiary transformation-chain decision, and unknowability of the older system remain unchanged.
- Overall project completion remains approximately 30%; this case is a research prototype, not integrated setting content.


## 2026-11-28 — Linked household craft-and-repair case A1-B1 drafted

- Added **Prototype A1-B1 — The repair visit: household need meets skilled work** to the magic research dossier, linking the existing household latch case to a temporary repair-worker encounter.
- Introduced Tavin only as a constructed example of a worker with ordinary practical repair experience. No magical capacity, magical training, magical operation, trade status, guild, workshop institution, or professional norm is assigned to him.
- Developed the service sequence: household request, worker assessment, specification and options, material availability/substitution, agreed work, inspection, handover, payment, after-service, and possible dispute.
- Separated household report, worker observation, worker assessment, observed repair performance, and actual cause. A successful repair does not prove magic; a later failure does not prove magical failure or incompetence.
- Added social/economic pressures involving affordability, trust, unequal bargaining power, time, materials, expectations, payment, and responsibility for failure. All arrangements remain case-specific possibilities, not established Osmerran customs.
- Kept the linked case non-canon. No actual craft worker, trade, guild, workshop, payment custom, material, tool, building method, warranty, legal remedy, magical craft, or household economy was established.
- No Owner decision was required. No Master Bible status changed and no canon was added. Existing magic decisions, separate bestiary transformation-chain decision, and unknowability of the older system remain unchanged.
- Overall project completion remains approximately 30%; this is a research/story-design prototype, not integrated setting content.


## 2026-11-28 — Narrative stress test A1-B1-S1 completed

- Added **A1-B1-S1 — The latch that caught twice**, a short illustrative non-canon scene testing the household/craft-worker connection through dialogue, observed behaviour, repair options, affordability, handover, and a later disagreement.
- Evaluated the scene against character plausibility, ordinary-life coherence, role distribution, practical expertise, economic pressure, accountability, and epistemic restraint.
- Lead assessment: the linked case passes this preliminary narrative test. Its conflict works without magic, invented institutions, or a predetermined supernatural explanation.
- Recorded refinements: workers should state the scope and uncertainty of estimates; affordability is a changing constraint, not a fixed class identity; disputes begin with the agreed work and observed failure; observation does not establish apprenticeship; return visits and liability depend on the actual agreement and evidence.
- The scene intentionally contains no magical detection, operation, or confirmed effect. It establishes no household custom, currency, building tradition, trade, warranty, legal remedy, or regional fact.
- The next comparison is a household unable to commission its preferred repair, testing deferred work, temporary measures, or non-paid assistance without inventing an established mutual-aid custom.
- All material remains PROPOSAL/non-canon. No Owner decision or Master Bible status change was required. Overall completion remains approximately 30%.


## 2026-11-28 — Affordability contrast A1-B1-S2 completed

- Added **A1-B1-S2 — When the household cannot commission the repair** to the magic research dossier.
- Tested the linked household/repair case when the household cannot presently afford either repair option. Developed three alternative responses: defer the work, temporarily change household routines, or ask someone in an existing relationship network for limited assistance.
- Kept these as alternatives, not an established custom or universal menu. No mutual-aid system, credit, currency, tenancy arrangement, public maintenance duty, or legal institution was assumed.
- Added an illustrative scene preserving dignity for both household and worker, and distinguishing a child's useful observations from adult responsibility or formal apprenticeship.
- Lead assessment: the contrast improves the model by showing that material needs persist when paid service is inaccessible, and that deferral and unpaid help also redistribute labour, inconvenience, and social obligation.
- Recorded future research targets for economy, repair access, payment, relationships, building responsibility, property interests, and seasonal/resource pressures. These must be grounded in Osmerra's actual setting development.
- All material remains PROPOSAL/non-canon. No Owner decision or Master Bible status change was required. Existing magic and bestiary CANON decisions and the unknowability of the older system remain unchanged.
- Overall completion remains approximately 30%; these are research and narrative prototypes, not integrated setting content.


## 2026-11-28 — Second Worldbuilder review reconciled: household maintenance and craft/repair

- Reviewed the Second Worldbuilder's independent critique of A1, A1-B1, S1, and S2. Accepted the central finding: the linked case is a sound baseline for separating ordinary craft from magic, but is not yet a complete ordinary-life model.
- Corrected the earlier narrative title for the next revision to **The latch that would not stay set**; the earlier title remains part of the draft history.
- Added revised narrative stress test S1-R1, restoring A1's evening check and handover, giving Neri a consequential observation, showing Lio's contribution without assigning adult responsibility, and making the work scope and test agreement visible.
- Replaced any implied default money-priced service model with neutral language: compensation form unspecified; compare options through time, material, effort, access, and the terms actually agreed. Earlier price/money details in S2 are draft-specific illustrative wording, not an established currency or market.
- Added worker and household pressures without presuming fraud, ideal conduct, a unified household decision process, a referral institution, or a universal remedy.
- Expanded possible S2 paths to include competent self-repair, temporary measures, borrowing/sharing tools, delayed or partial compensation, and exchange of goods or labour. All are optional scenario alternatives, not established customs or guaranteed access.
- Rejected the reviewer's suggestion to label the actual cause ordinary. The cause remains unresolved: intermittent failure is observed; ordinary explanations remain available; no magical cause or effect is established.
- Clarified that unpaid assistance may or may not involve reciprocity or obligation, and that trust/reputation are possible safeguards rather than the only constraints on poor work.
- Remaining research questions include tenure/maintenance responsibility, authority to commission work, inspection compensation, success criteria, worker referral and evaluation, available remedies, material/technology grounding, and household-specific stakes.
- All case materials remain PROPOSAL/non-canon. No Master Bible entry or status changed; no Owner decision was required. Overall project completion remains approximately 30%.


## 2026-11-28 — Household stress test A1-A2: absence and maintenance handover

- Added **A1-A2 — Absence, competing duties, and maintenance handover** to the magic research dossier as a non-canon stress test linked to A1, A1-B1, S1-R1, and S2.
- Tested three distinct outcomes when Olan is temporarily absent and Rena has competing responsibilities: explicit handover, quiet transfer of the burden to the person remaining, and a missed check with an ordinary practical consequence. These are alternative constructed outcomes, not universal customs.
- Added the illustrative scene **The nights Olan was away**, showing that an apparently shared informal task may depend on one person's attention and become unequal when circumstances change.
- Distinguished a child's useful observation or reminder from adult responsibility, authorization, or a default maintenance role.
- Clarified that absence affects the distribution of household labour but does not explain the latch's intermittent fault. Actual cause remains unresolved; no magical cause or effect is established.
- Linked the stress test back to A1-B1 by identifying open questions about who can report a fault, authorize further work, communicate the earlier agreement, and coordinate with a worker.
- Lead assessment: the test exposes a weakness in the original household routine and improves its usefulness as a conditional design model. It does not establish a typical household division of labour, replacement custom, neighbourly obligation, or service arrangement.
- All materials remain PROPOSAL/non-canon. No Master Bible entry or status changed; no Owner decision was required. Overall project completion remains approximately 30%.


## 2026-11-28 — Everyday food-provisioning prototype F1

- Added F1 as a low-assumption, non-canon ordinary-life prototype concerning planning, provisioning, checking available supplies, adapting a meal, preparation, allocation, and after-meal work.
- Tested three alternative responses to a mismatch between expected and available supplies: adapt the meal, delay or seek additional supplies, or reduce/redistribute what is available. These are scenario branches, not established customs.
- Added the illustrative narrative test The meal that changed. It keeps foodstuffs, recipes, tools, fuel, storage methods, suppliers, and the reason for the mismatch unspecified.
- Carried forward A1/A2 findings: provisioning and preparation labour may be distributed across different people and times; apparent shared work can conceal unequal burdens; children's observations can matter without transferring adult responsibility.
- Explicitly left food sources, seasonality, cuisine, preservation, dietary restrictions, food safety, allocation norms, markets, prices, and provisioning institutions open for later geographic, ecological, economic, and cultural grounding.
- No magical preservation, enchanted food, magical spoilage detection, or supernatural cause was introduced. Ordinary food knowledge remains distinct from magical knowledge and capacity.
- Lead assessment: F1 is a useful low-assumption prototype, not a reliable model of Osmerran food culture or economy. It requires place- and season-specific grounding before any wider claims.
- All material remains PROPOSAL/non-canon. No Master Bible entry or status changed; no Owner decision was required. Overall completion remains approximately 30%.


## 2026-11-28 — Master coverage audit and roadmap

- Audited the current Master Bible, World Overview, Map Register, Magic Foundations Research dossier, Creature Ecology/Bestiary framework, Project State, Project Rules, Change Log, site data parser/dashboard, and repository validator.
- Created `continuity/MASTER_COVERAGE_ROADMAP.md` as the project-wide coverage register and dependency-aware roadmap. It distinguishes established/substantial coverage, partial coverage, research frameworks, non-canon prototypes, undeveloped subjects, deliberate unknowability, and unavailable evidence.
- Confirmed 93 current status-bearing Master Bible entries: 39 WORKING, 27 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 1 CANON, and 0 REJECTED. The CANON entry is `Instinctive reference-form phenomenon`.
- Found that `scripts/verify.js` still expected 92 entries and zero CANON. Corrected its expected values to 93 entries and one CANON; the archive parser and dashboard already derive counts from the Master Bible.
- Confirmed the Map Register reports no map asset tracked in the repository; visual map verification remains unavailable.
- Recorded coverage gaps: planetary parameters, geology, setting-level ecosystems, actual creature lineages, intelligent-species roster, regional societies, and grounded economy/everyday-life systems. Existing A1/A1-B1/S1-R1/S2/A1-A2/F1 material remains non-canon prototype work.
- Recorded the established shared ancestry of magic, murim, and cultivation, and kept dungeon/hunter practices, RPG-like structures, creature evolution, portals, Earth contact, and Shoma's game connection distinct according to the Master Bible.
- No Master Bible entry changed status; no proposal was promoted to canon; no Owner decision was required.
- Overall progress remains approximately 30%. The audit improves coverage tracking and record integrity but does not itself complete worldbuilding.


- Follow-up metadata correction: the coverage audit found that the OPEN `Magic, creatures, and evolution system` entry lacked a required Provenance field. Added a bounded provenance note identifying the recovered story brief and prior-session continuity summaries, while explicitly stating that original source wording has not been independently checked. Status remains OPEN. The final metadata audit confirmed that all 93 status-bearing entries contain Status, Depends on, Reasoning, and Provenance; generated anchors are unique, and the permitted statusless source note is present.

- Website verification found two broken relative links to the magic and creature research dossiers in the rendered lore archive. Replaced them with explicit GitHub source links. The latest site build, generated-link/asset/search/base-path checks, and GitHub Pages deployment all succeeded for the audited repository state.


## 2026-11-28 — Phase 1 physical-world constraint register created

- Added `continuity/PHYSICAL_WORLD_CONSTRAINT_REGISTER.md` as the technical companion to the master coverage roadmap.
- Consolidated established geographical, drainage, climate, wind, water-budget, Gate/Narrows, current, tidal, relief, and geology constraints from the Master Bible while preserving their original maturity and uncertainty.
- Added derived consistency tests, a minimum planetary-parameter research checklist, an eight-step dependency sequence, and an 18-item evidence queue.
- Explicitly preserved the three independent drainage systems, the distinction between the Gate's gross two-layer exchange and net basin transport, the unresolved summer/moist-season terminology, and the conditional Northern River snowmelt contribution.
- At the time the physical-world register was first created, source-map recovery and registration was identified as the first evidence priority. That ordering was superseded by the later text-first sequencing correction: map recovery is now opportunistic and does not block geographical work. No visual map verification is claimed.
- Linked the register from the README and expanded Phase 1 in the master coverage roadmap.
- No Master Bible content or status changed; no proposal was promoted to WORKING or CANON; no Owner-level geographical decision was made. The register is a technical synthesis, not new setting canon.
- Overall project completion remains approximately 30%; creating the register improves control of Phase 1 but does not complete the physical model.


## 2026-11-28 — Phase 1 text-first geography work

- Created `continuity/GEOGRAPHICAL_STRUCTURE_AUDIT.md`, a first-pass spatial relationship ledger derived from the current WORKING geographical overview and physical-world constraints.
- The audit records the continental frame, seas and passages, coasts, Old Lands, Fringe, three independent drainage systems, relief dependencies, water-budget boundaries, climate compatibility tests, and twelve unresolved topology questions.
- Clarified that finished maps are a downstream output, not a prerequisite for geographical development. The lack of a tracked map image limits visual verification but does not block text-based topology, watershed, or dependency work.
- Reordered the Physical-World Constraint Register and Master Coverage Roadmap accordingly. Source-map recovery is now opportunistic evidence gathering, not a critical-path gate.
- No Master World Bible status, accepted geographical decision, or Owner-level decision was changed. No map geometry, coordinate, elevation, or planetary parameter was invented.
- Current next task: contradiction and dependency reconciliation across the Master Bible's geographical entries, followed by a text-first drainage-topology design exercise.


- Added `continuity/DRAINAGE_TOPOLOGY_ASSESSMENT.md` after reviewing the full geography, rivers/coastlines, climate, and consolidated geometry sections of Draft 2.4. The assessment preserves the three specifically recorded eastern-slope / Eastern Gulf drainage systems without assuming they exhaust all continental drainage.
- Explicitly retained the Northern River and Deepwater Harbor stream as separately recorded waterways. The River Mouth Port river remains distinct from the Eastern River and gulf-head river; its classification among the three systems is unassigned, not a fourth system.
- Identified the three pairwise watershed separations required by the three-catchment topology (west/east, east/south, west/south), while leaving exact divides and junction geometry unresolved.
- No Master Bible statuses or accepted geographical decisions changed. No new geography, river course, elevation, or map geometry was adopted.


- Reconciled a minor timing ambiguity between the annual seasonal-cycle entry and the detailed Northern River flood-cycle entry. Colder/drier season remains generally low-flow, with a possible late-stage snowmelt contribution and/or continuation into the warming transition if suitable snow-bearing Northern Ridge tributaries exist. The larger rainfall-driven peak remains in the moist season. The snowmelt dependency remains HYPOTHESIS; no elevation or river course was added.


- Added a first relief-design test model to `continuity/DRAINAGE_TOPOLOGY_ASSESSMENT.md`: one connected eastern highland watershed complex with three distinct drainage faces. This is explicitly a non-canon test model, not a Master Bible status or adopted mountain arrangement. It sets no coordinates, elevations, ridge lines, river courses, or map geometry. It is the first candidate to test against the three catchments and the separately recorded waterways.


## 2026-11-28 — Phase 1 cross-document and deployment verification

- Cross-checked the Master Bible's geographical, hydrological, climate, and consolidated geometry sections against the World Overview, Map Register, Physical-World Constraint Register, Geographical Structure Audit, Drainage Topology Assessment, Master Coverage Roadmap, Project Rules, README, Project State, and Change Log.
- Checked the website's Master-derived record parser, validator, map-room page, decorative atlas plate, package scripts, and both GitHub Actions workflows. The tracked repository tree contains 65 paths; no authoritative map source or Osmerra map asset is tracked. The `contour-study.svg` shown in the Map Room is explicitly a decorative relief illustration with “No map data,” not a geographical source.
- Corrected the Phase 1 critical path in the Master Coverage Roadmap and this Project State: text-first geographical reconciliation and relief/watershed design come before map creation; source-map recovery is opportunistic evidence gathering, not a blocker.
- Clarified the historical status of the Master Bible's older 102-entry and 94-entry reconciliation snapshots. They are historical counts, not the current state. The current 93-entry baseline remains 39 WORKING, 27 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 1 CANON, and 0 REJECTED, matching the validator.
- Refined the first watershed test model so a connected drainage-divide network is not confused with a continuous mountain range. The broad WORKING separation of the southern mountain ranges remains intact; exact alignments and the three divide proposals remain unadopted.
- Verified the pre-audit baseline repository commit `da49b37bea6830a312a8955b52c44015751f0ed2`: the public GitHub Pages workflow completed successfully, including master validation, static-site build, generated-link/entry checks, artifact upload, and deployment. The parallel site-build/preview workflow also completed successfully on the same commit. Earlier rapid-push deployment runs were cancelled by the workflow's concurrency setting; the latest head's deployment succeeded.
- No Master Bible status or accepted geographical decision changed. No map geometry, elevation, coordinates, planetary parameter, river course, or new canon was introduced.
- Next task: develop and test the candidate eastern highland watershed network against the existing Gulf East divide, westward–southward divide, separated southern ranges, Eastern Shore/Narrows geometry, and separately recorded waterways. Keep all unapproved lines labelled PROPOSAL.


- Additional repository integrity check: all 14 tracked Markdown files were scanned for relative link targets against the 66-path repository tree; no missing relative targets were found.


- Completed a more detailed text-only watershed topology test. It reconciles the proposed High Country junction, Gulf East divide, and westward–southward divide with the three WORKING drainage destinations, while identifying the still-undefined westward/eastward divide as a necessary boundary. The test explicitly preserves separated southern mountain ranges, the unresolved River Mouth Port river, the Northern River catchment, and the local Deepwater Harbor stream. No exact ridge line, river course, elevation, or status was adopted.


- Completed the first-pass compatibility matrix for the candidate watershed topology. The three drainage destinations pass at abstract topology level; the westward/eastward divide remains untraced, while the Gulf East and westward–southward divides remain PROPOSAL. The separated southern ranges are compatible in principle if watershed continuity is carried by saddles or lower connecting uplands, but actual relief remains untested. No setting status changed.
- Verified topology commit `caac7661e579d34ba28a58dc1465257fb5d57af7`: the GitHub Pages build, Master Bible validation, generated-site checks, artifact upload, and deployment all succeeded; the parallel site-build/Pagefind/preview workflow also passed every step.


## 2026-11-28 — Candidate relative relief profile

- Created `continuity/CANDIDATE_RELATIVE_RELIEF_PROFILE.md` as a detailed text-first test of the eastern highland watershed complex.
- Refined the candidate from an abstract connected divide network into a stepped, discontinuous relief complex: eastern highland spine; broad High Country transition; Gulf East upland segments with gulf-facing valleys; and a lower Narrows-side divide corridor.
- Explicitly distinguished hydrological continuity from a continuous mountain chain. The WORKING separated southern mountain ranges remain a hard constraint; lower connecting uplands or saddles are only candidate mechanisms, not established terrain.
- Tested the three drainage faces, eastern river corridor, gulf-head catchment, Narrows-side divide, and separate status of the Northern River, River Mouth Port river, and Deepwater Harbor stream.
- Current assessment: conceptually coherent, but conditional. The southern range positions and eastern land-belt river corridor remain the two major relief feasibility checks. Gulf East valleys must not breach the east/south divide. Seasonal wind and rainfall effects are deferred until the terrain relationships are better constrained.
- Added the profile and its assessment to `DRAINAGE_TOPOLOGY_ASSESSMENT.md`. No Master Bible status, accepted geography, coast position, elevation, river course, or map geometry changed. No new canon was established.
- Next: compare the candidate against all remaining written relief/range records; test the Eastern River and gulf-head routes independently; then perform the regional climate compatibility pass.

- Follow-up source-alignment and climate pre-screen added to `CANDIDATE_RELATIVE_RELIEF_PROFILE.md`: checked the candidate against the written Eastern Shore orientation, Gulf East Margin and divide proposals, separated southern-range constraint, four-stage rainfall cycle, southern humid-season southerlies, northern westerlies, Northern Shore storm exposure, and conditional Northern River snowmelt.
- Result: no contradiction identified at the current qualitative level. No rain shadow, orographic rainfall pattern, snowline, biome boundary, or windward side can yet be inferred. The northern and southern wind statements remain regionally distinct; the Northern Shore is not assigned to the northern wind area. No Master Bible status changed.


## 2026-11-29 — Eastern and Gulf drainage corridor test

- Added `continuity/EASTERN_AND_GULF_DRAINAGE_CORRIDOR_TEST.md` and cross-linked it from the relief profile, drainage topology assessment, and Phase 1 cross-document audit.
- Tested the three independent drainage corridors separately against the WORKING coast/basin relationships and the existing proposed divides.
- Result: no conceptual contradiction identified. The Eastern River can occupy a separate ocean-facing basin within the substantial eastern land belt; the gulf-head river can drain to the eastern/southeastern Gulf head from a separate gulf-facing catchment. Neither requires a direct Eastern Gulf outlet to the Eastern Ocean.
- Important limitation: exact river routes and divide geometry remain OPEN. The broad separated arrangement of southern ranges is WORKING, but their precise positions remain PROPOSAL; their ability to carry lower divide corridors is undetermined, not proven or disproven.
- River Mouth Port river remains OPEN/unassigned; Northern River snowmelt remains conditional on unresolved Northern Ridge placement/elevation; Deepwater Harbor stream remains local.
- No Master Bible status, accepted geography, coastline, elevation, river course, or map geometry changed. Next: reconcile remaining written range/High Country descriptions, then proceed to climate compatibility only after the terrain constraints are sufficiently bounded.


## 2026-11-29 — Blender terrain pipeline and geographic verification register

- Added `scripts/blender/build_osmerra_scene.py`, a Blender source generator that creates a dense candidate terrain mesh, elevation-tinted materials, separated candidate mountain masses, ocean/water surfaces, and coastline edge treatment. The public build exports a GLB for the interactive tablet-friendly Three.js viewer.
- The generated scene is explicitly a visual candidate. Its local-space outline and ridge positions are illustrative and are not verified or approved geography. It does not assign canonical elevations, rivers, watershed lines, scale, or coordinates.
- Added `geography/GEOGRAPHIC_VERIFICATION_REGISTER.md` to distinguish text-supported relationships, spatial representation, physical validation, and Owner review. It records the missing authoritative source-map asset and the sequence required for a verified atlas.
- Added `scripts/verify-geography.js` and `npm run check:geography` to automatically protect Master Bible statuses, drainage destinations, catchment separation, and explicit map uncertainty during site builds. These are continuity checks, not spatial verification.
- Updated the public Map Room to load the Blender-generated GLB, offer terrain/elevation/wireframe views, improve the model stage for tablet/desktop, link the verification register and Blender source, and hide placeholder river paths by default.
- Updated the Map Register and feature registry to document the generated candidate and the source/verification gap.
- No Master Bible status or accepted geography changed. The current public model remains a detailed candidate, not a geographically verified map.
- Next: complete the written relief/range reconciliation, then develop candidate spatial geometry with explicit proposal provenance and run drainage/climate compatibility tests. Recover and register the Owner's source map if available; compare it before claiming spatial verification.


## Canon expansion — 29 November 2026

The canon-expansion branch separates six recovered world/story premises from the broader OPEN cosmology records and adopts four bounded Northern Shore/Northern River additions as CANON under the Lead's delegated authority. See [Master Lore Integration](MASTER_LORE_INTEGRATION.md) and Master Bible Section J. This raises the Bible to 110 entries: 39 WORKING, 32 PROPOSAL, 6 HYPOTHESIS, 20 OPEN, 13 CANON, 0 REJECTED. These promotions do not settle portal mechanics, ancient civilization fate/location, exact earlier coastlines, the older system's ontology, regional population, or wider geography.

## Canon expansion merge — 29 November 2026

PR [#24 — Expand Osmerra canon and separate recovered foundations](https://github.com/jasoncoker010101-cmd/Osmerra/pull/24) was merged into `main` at `553d01e69d9c3364b88a6920c6a75831da18a2cb`. The Master Bible, validator, archive categorization, dashboard, coverage records, and change log now share the 110-entry baseline. The merge is verified; the GitHub Actions build and Pages deployment for this merge commit have not yet been independently confirmed in this record.