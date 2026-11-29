#!/usr/bin/env node
/**
 * Checks that the atlas data preserves recorded geographic constraints.
 * This is NOT a spatial terrain validation or proof that the map is geographically verified.
 */
const fs = require("node:fs");
const path = require("node:path");
const read = (name) => JSON.parse(fs.readFileSync(path.join(process.cwd(), name), "utf8"));
const registry = read("geography/feature_registry.json");
const drainage = read("geography/DRAINAGE_TOPOLOGY_MODEL.json");
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };

const byId = Object.fromEntries(registry.entries.map((entry) => [entry.id, entry]));
check(registry.authority?.version === "Draft 2.4", "Feature registry must identify Master Bible Draft 2.4.");
check(byId.great_continent?.status === "WORKING", "Great Continent must remain WORKING.");
check(byId.eastern_river?.status === "WORKING", "Eastern River destination must remain WORKING.");
check(byId.eastern_river?.geometry_status === "OPEN", "Eastern River geometry must remain OPEN.");
check(byId.gulf_head_river?.status === "OPEN", "Gulf-head river must remain OPEN.");
check(byId.southern_mountain_ranges?.status === "WORKING", "Separated southern mountain arrangement must remain WORKING.");
check(byId.southern_mountain_ranges?.geometry_status === "PROPOSAL", "Southern range geometry must remain PROPOSAL.");
check(byId.gulf_east_uplands?.status === "PROPOSAL", "Gulf East uplands must remain PROPOSAL.");
check(byId.northern_ridges?.status === "OPEN", "Northern Ridges must remain OPEN.");
check(byId.river_mouth_port_river?.status === "OPEN", "River Mouth Port river must remain unassigned/OPEN.");

const systems = Object.fromEntries(drainage.major_drainage_systems.map((system) => [system.id, system]));
check(systems.inner_sea_system?.destination === "Inner Sea", "Westward system must drain to Inner Sea.");
check(systems.eastern_river_system?.destination === "Open Eastern Ocean", "Eastern River must reach the open Eastern Ocean.");
check(systems.eastern_gulf_head_system?.destination === "Eastern Gulf", "Gulf-head system must drain to Eastern Gulf.");
check(systems.eastern_gulf_head_system?.separation?.includes("Eastern River basin"), "Gulf-head catchment must remain independent of Eastern River basin.");
check(drainage.geometry?.coordinates === null, "No unsupported coordinates may be introduced by the topology-only model.");
check(drainage.geometry?.watershed_polylines === null, "No unverified watershed lines may be introduced by the topology-only model.");
check(drainage.geometry?.river_centerlines === null, "No unverified river routes may be introduced by the topology-only model.");
check(drainage.validation_rules.some((rule) => rule.includes("Do not draw a direct Eastern Gulf outlet")), "No direct Eastern Gulf–Eastern Ocean outlet may be added.");
check(drainage.validation_rules.some((rule) => rule.includes("Keep the southern mountain ranges physically separated")), "Southern mountain ranges must remain physically separate.");

const blender = fs.readFileSync("scripts/blender/build_osmerra_scene.py", "utf8");
const page = fs.readFileSync("src/pages/maps.njk", "utf8");
const terrainPage = fs.readFileSync("src/pages/terrain.njk", "utf8");
const plate = read("geography/candidate-plate.json");
const workflow = fs.readFileSync(".github/workflows/deploy-pages.yml", "utf8");
check(blender.includes("not approved geographic data"), "Blender generator must label its geometry as unapproved.");
check(plate.status === "PROPOSAL" && plate.ridges.length > 0 && blender.includes("heightfield.json"), "Blender must consume the shared candidate relief.");
check(plate.places.every((p) => !/river|gate|fringe|forest|ridge/.test(p.id)), "Do not plot unresolved rivers, Gate, Fringe, forest or named Northern Ridges.");
check(require("../src/_data/cartography.js").list.every(f=>f.url && f.status && f.geometry_status), "Gazetteer links every feature to a Bible record.");
check(page.includes("not yet approved"), "Public Map Room must disclose candidate geometry status.");
check(terrainPage.includes("osmerra-terrain.glb") && terrainPage.includes("not yet approved"), "Public relief viewer must load and label the Blender-generated GLB.");
check(workflow.includes("scripts/blender/build_osmerra_scene.py"), "Pages workflow must generate the Blender GLB.");
check(workflow.includes("test -s _site/assets/models/osmerra-terrain.glb"), "Pages workflow must verify the generated GLB exists.");
check(workflow.includes("test -s _site/assets/models/osmerra-terrain.blend"), "Pages workflow must verify the editable Blender project exists.");

if (failures.length) {
  console.error("GEOGRAPHIC CONSTRAINT VALIDATION FAILED");
  failures.forEach((failure) => console.error(" - " + failure));
  process.exit(1);
}
console.log("Geographic constraint checks passed.");
console.log("Important: these checks validate recorded relationships and status safeguards only.");
console.log("They do not verify coastline geometry, elevations, watershed polylines, or river courses.");
