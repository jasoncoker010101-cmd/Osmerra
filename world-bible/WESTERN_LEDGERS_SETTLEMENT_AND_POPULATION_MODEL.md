# Western Ledgers — Settlement and Population Model

**Document type:** Demographic and settlement-planning framework  
**Scenario:** `western-ledgers-v1`  
**Status:** PROPOSAL / OPEN; no census figures adopted  
**Depends on:** `WESTERN_LEDGERS_CIVILIZATIONS_DOSSIER.md`, `WESTERN_LEDGERS_REGIONAL_CULTURES_AND_PEOPLES.md`, `geography/living-atlas.json`, Master World Bible Draft 2.4  
**Provenance:** New Lead development, 29 November 2026; candidate site and realm data checked against the main-branch Living Atlas JSON  
**Authority:** The Master Bible controls setting facts. The Living Atlas is a scenario index, not proof of approved geography or demographic evidence.

## 1. Why the current numbers are not yet a population model

The Living Atlas lists the following candidate population ranges:

| Candidate polity | Existing range | Midpoint (arithmetic only) |
|---|---:|---:|
| Sable March | 80,000–140,000 | 110,000 |
| Amber Crown | 160,000–290,000 | 225,000 |
| Stillwater League | 55,000–115,000 | 85,000 |
| **Combined** | **295,000–545,000** | **420,000** |

The midpoint is not a best estimate. The combined range is only the sum of three scenario ranges; it is not the population of the Great Continent, a census, or a validated regional total. The three proposed polities do not exhaust the continent, and unassigned settlements are not presumed empty or uninhabited.

The purpose of this document is to establish a repeatable way to test the ranges against settlements, resources, transport, and historical change.

## 2. Candidate settlement inventory

The current Living Atlas contains the following named sites. Their category and affiliation are reproduced as scenario data, not as verified settlement facts.

### 2.1 Amber Crown candidates

| Site | Current type | Scenario note |
|---|---|---|
| Alder Crossing | Capital | Market and charter square; proposed seat |
| Lowmere | Farming village | Flax plots and long barns |
| Willow Fold | Hamlet | Dispersed fold yards |
| Barley Stairs | Town | Granary carts and two approaches |
| Maple Gate | Market town | Inland road market |
| Red Loom | Village | Household flax processing and weekly cloth market |

**Current count:** 6 candidate sites; 1 is the proposed capital.  
**Not yet known:** household count, built area, food output, population, service catchment, and whether the candidate town/village labels match their actual functions.

### 2.2 Sable March candidates

| Site | Current type | Scenario note |
|---|---|---|
| Blackbriar | Capital | Upland market and seasonal road stores |
| High Cairn | Frontier town | Route stop with competing charter and village claims |
| Tinwake | Mining town | Proposed ridge-foot tin settlement; ore is a creative proposal, not a geological result |
| Rime Fold | Seasonal camp | Upland shelter and exchange site |
| Sedge Watch | Outpost | Provisions and messages between upland roads |

**Current count:** 5 candidate sites; 1 is the proposed capital.  
**Not yet known:** permanent versus seasonal population at each site, mine scale, road-worker numbers, local food supply, and winter access.

### 2.3 Stillwater League candidates

| Site | Current type | Scenario note |
|---|---|---|
| Bent Quay | Port capital | Proposed west-facing coastal market; harbor basin not surveyed |
| Pitch Haven | Fishing settlement | Candidate outer-coast landing and small boat-repair community |
| Copper Slip | Port | Coastal trade and wood storage |
| Marl End | Town | Wagon yards connecting shore markets to inland routes |
| Sawyers' Rest | Hamlet | Work camp that thickened into a small permanent settlement |

**Current count:** 5 candidate sites; 1 is the proposed port capital.  
**Not yet known:** harbor capacity, seasonal labor, fishing grounds, warehouse capacity, food imports, and actual maritime access.

### 2.4 Unassigned candidate sites

| Site | Current type | Current affiliation |
|---|---|---|
| Free Furrow | Independent village | None assigned |
| White Post | Waystation | None assigned |
| Old Weighhouse | Ruin | None assigned |
| Granite Spur | Ridge | None assigned |
| Rainwood | Forest | None assigned |
| Tarn Vale | Valley | None assigned |

These six entries must not be counted as part of one of the three polities without a documented change. Free Furrow is explicitly independent in the scenario. White Post is beyond any assigned government in the current atlas. Old Weighhouse is a proposed local ruin and is not evidence of the ancient civilization. Granite Spur, Rainwood, and Tarn Vale are geographic features, not settlements.

## 3. Do not confuse site count with population

A list of sixteen polity-assigned sites, including a seasonal camp and a service outpost, does not imply a small or large population. The current inventory is a candidate site list, not a complete gazetteer.

Missing settlement types may include:
- unnamed farmsteads and dispersed households;
- minor villages not yet added to the atlas;
- hamlets attached to larger agricultural or resource districts;
- seasonal camps and work sites;
- religious, educational, or administrative centers, if later established;
- isolated estates, mills, workshops, and transport facilities;
- communities that are politically independent or belong to other powers.

A future population estimate must first establish whether the atlas lists all settlements, only notable ones, or a mixture. The current list appears to be a designed regional sample and must not be treated as exhaustive.

## 4. Bottom-up population accounting

For each settlement (s), distinguish:

- (P_s): permanent resident population;
- (S_s(t)): seasonal residents at time (t);
- (V_s(t)): temporary visitors and transient workers;
- (H_s): occupied households;
- (C_s): plausible housing capacity under the settlement's documented footprint;
- (F_s): locally available food contribution;
- (I_s): food and essential-goods imports;
- (W_s): reliable water supply and sanitation capacity;
- (L_s): available labor by occupation and season.

The resident population of a polity is the sum of permanent residents in its included settlements and dispersed rural households. Seasonal and temporary populations should be reported separately rather than silently added to the permanent total.

A basic historical accounting identity is:

[
P_{t+1}=P_t+B_t-D_t+M^{in}_t-M^{out}_t
]

where births, deaths, immigration, and emigration are period-specific quantities for fixed membership and boundaries. For changing jurisdictions, account separately for residents in territory or communities added or removed at the time of the change. Those residents change the polity total without necessarily migrating; count actual moves only once. This is an accounting framework, not a claim that the necessary records exist.

Do not select a household size, birth rate, death rate, or migration rate simply to make a preferred total work. If these variables are unknown, report a range and its assumptions.

## 5. Settlement capacity and support constraints

Population support is limited by interacting systems, not one universal density number.

### 5.1 Housing

For each settlement, estimate:
- built footprint and usable residential area;
- number and type of dwellings;
- household occupancy range;
- non-residential land used by workshops, markets, storage, roads, yards, and public buildings;
- seasonal vacancy or shared housing.

Do not infer population directly from a map icon or the visual size of a settlement symbol.

### 5.2 Food

Food capacity requires:
- arable land and soil suitability;
- crop mix and growing conditions;
- growing-season length and weather risk;
- yields and harvest losses;
- livestock and other food sources;
- seed, storage, processing, and spoilage;
- food imports and export obligations;
- reserve stores and emergency access.

The Crown's cereal and flax proposals do not establish yields, acreage, or self-sufficiency. Flax is an economic crop but does not itself provide a complete food supply. The League's preserved-food economy does not prove it can feed its own population. The March's upland resources do not establish that its settlements can support themselves without exchange.

### 5.3 Water and sanitation

A settlement's population depends on reliable water access, seasonal variability, water quality, waste management, and the cost of bringing water to households and workplaces. A river, stream, or harbor nearby does not automatically mean safe drinking water is available.

No named water source is assigned to a candidate settlement by this document.

### 5.4 Fuel and materials

Include cooking and heating fuel, construction timber or alternatives, repair materials, metal tools, pottery, textiles, and transport equipment. Resource extraction may compete with local environmental limits and transport capacity.

Tinwake's proposed tin deposit remains a creative site proposal, not verified geology. Timber and peat rights in the March are scenario economic claims whose scale and sustainable yield remain OPEN.

### 5.5 Labor and services

Population totals must support the actual work implied by each society:
- food production and processing;
- construction and maintenance;
- transport and animal care;
- administration and recordkeeping;
- craft and repair;
- health and household care;
- market, harbor, and warehouse work;
- education and specialist training, if present;
- public safety and defense.

A large port requires more than merchants: it needs laborers, repair workers, carriers, storekeepers, food providers, water and sanitation services, and people who support those workers.

## 6. Trade and carrying capacity

A settlement need not produce everything it consumes. Trade can support dense towns and specialized communities, but imports must be physically and economically possible.

For each major settlement, later record:
1. primary local production;
2. goods imported regularly;
3. seasonal goods and emergency imports;
4. export surplus after local needs;
5. route or harbor capacity;
6. storage and handling capacity;
7. vulnerabilities if a route closes;
8. political agreements and tolls affecting access.

Trade balances must not be invented from the three polities' proposed economic specializations alone. The Crown's grain, the March's materials, and the League's storage and repair services suggest complementary exchange, but actual quantities and routes remain unresolved.

## 7. Population ranges: validation protocol

The existing ranges should be tested with at least three internally consistent scenarios:

- **Low-support scenario:** conservative settlement coverage, lower housing capacity, limited imports, and higher seasonal disruption.
- **Middle scenario:** plausible settlement coverage and ordinary trade access, with no unsupported exceptional productivity.
- **High-support scenario:** broader settlement coverage, stronger trade integration, and greater housing and service capacity, but only where the geography and logistics permit it.

Each scenario must list its assumptions. It must not hide a large population in an unexplained “rural remainder.”

A range is retained only if its low and high values can both be supported by a plausible combination of settlements, dispersed households, food, water, fuel, transport, and labor. Otherwise revise the scenario range rather than forcing the world to fit it.

## 8. Political and historical population changes

The Living Atlas includes six proposed scenario eras:
1. Land before the ledgers
2. Hearths and waystones
3. Three charter lands
4. The roads of measure
5. The broken charter
6. Present candidate

These are scenario states, not verified historical dates or a complete history. Population change across them should be modeled only after each era's settlement coverage and political claims are defined.

Potential mechanisms for change include:
- foundation and abandonment of settlements;
- road or harbor access changes;
- shifts in food production and storage;
- migration toward markets and safer routes;
- seasonal resource booms and declines;
- conflict, displacement, and return;
- changing legal status or charter membership.

Do not assign numerical population growth to an era without an explicit demographic model. Do not treat the proposed Three Charters Dispute as an established historical event or equate it automatically with the atlas's “Three charter lands” state.

## 9. Atlas data fields to add later

When the settlement register is ready for demographic detail, add structured fields rather than burying estimates in prose:

- `population_status`: OPEN, PROPOSAL, WORKING, or CANON;
- `population_permanent_min` and `population_permanent_max`;
- `population_seasonal_min` and `population_seasonal_max`;
- `population_reference_period`;
- `population_basis`;
- `household_count_range`;
- `housing_capacity_range`;
- `food_supply_profile`;
- `water_supply_profile`;
- `import_dependency`;
- `settlement_coverage_confidence`;
- `provenance`.

Do not add empty numeric fields to the public registry until estimates are actually researched. Unknown should remain null or absent, not zero.

## 10. Current findings

- The three existing polity ranges sum to 295,000–545,000. This arithmetic is correct but does not validate the ranges.
- The current atlas lists 16 settlement-type sites associated with the three polities: six Crown, five March, and five League. It also lists six unassigned entries, three of which are geographic features rather than settlements.
- The candidate settlement list is not demonstrated to be exhaustive.
- Seasonal sites, outposts, hamlets, and minor villages require different population treatment.
- The current economic profiles imply interdependence, not self-sufficiency.
- The model must include unassigned and neighboring communities without presuming they belong to one of the three polities.
- No revised population total is recommended yet.

## 11. Continuity safeguards

- The population ranges remain existing scenario estimates.
- No exact census, household count, population density, growth rate, or life expectancy is created here.
- Candidate site categories and affiliations are copied from the Living Atlas and retain their proposal status.
- Tinwake's ore is not a verified geological result.
- No agricultural yield, soil, climate, water source, harbor capacity, route capacity, or import volume is inferred.
- The Great Continent's total population is not estimated.
- The three polities do not exhaust the continent's inhabitants or political forms.
- Unassigned sites are not assumed to be empty, unclaimed, or culturally uniform.
- Population accounting must not be used to silently change protected geography or established history.

## 12. Next implementation sequence

1. Decide whether the current site list is a regional sample or intended to be exhaustive for the Western Ledgers.
2. Add candidate dispersed rural settlement zones only where geography and the source map support them.
3. Define settlement footprints and service roles.
4. Establish crop, soil, climate, water, and transport constraints.
5. Build low, middle, and high support scenarios with transparent assumptions.
6. Reconcile the three population ranges and the regional total.
7. Extend the same method to other regions rather than extrapolating Western Ledgers density across the continent.
