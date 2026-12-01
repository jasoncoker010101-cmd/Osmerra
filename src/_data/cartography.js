const plateSource = require("../../geography/candidate-plate.json");
const storyMap = require("../assets/maps/story-map-locations.json");
const plate = {
  ...plateSource,
  places: [...plateSource.places, {
    id: storyMap.cave.id, name: storyMap.cave.name, type: storyMap.cave.type,
    at: storyMap.cave.at, label: storyMap.cave.label, tier: storyMap.cave.tier, kind: storyMap.cave.kind
  }]
};
const physical = require("../../geography/physical-profile.json");
const registry = require("../../geography/feature_registry.json");
const drainage = require("../../geography/DRAINAGE_TOPOLOGY_MODEL.json");
const records = require("./records.js");
const references = {
  gate:"gate-two-layer-exchange", northern_shore:"coastal-order",
  fringe:"fringe-approaches-and-southern-connection", fringe_subregions:"fringe-subregions", lowland_marsh:"fringe-subregions",
  northern_ridges:"northern-ridges", high_country:"three-system-watershed-separation",
  southern_mountain_ranges:"separated-southern-mountain-ranges-alignment", gulf_east_uplands:"gulf-east-margin-uplands-valleys-and-watershed-placement",
  eastern_river:"eastern-land-belt-and-eastern-river", gulf_head_river:"gulf-head-river-and-watershed-constraint",
  northern_river:"northern-river-estuary-character", river_mouth_port_river:"river-mouth-port-river",
  deepwater_harbor_stream:"deepwater-harbor-stream", shore_rivers_abc:"eastern-shore-rivers-a-b-and-c",
  great_forest:"deepwater-harbor-stream", gulf_head_terrain:"gulf-head-terrain-and-wetland-distinction",
  gulf_head_wetland:"gulf-head-terrain-and-wetland-distinction", gulf_west_margin:"eastern-gulf-margin-names",
  gulf_east_margin:"eastern-gulf-margin-names", gulf_south_margin:"eastern-gulf-margin-names",
  three_system_watershed_separation:"three-system-watershed-separation"
};
const connections={
  great_continent:["eastern_ocean","inner_sea","eastern_gulf"], inner_sea:["narrows","eastern_shore","gate"],
  narrows:["inner_sea","eastern_gulf","river_mouth_port_river"], eastern_gulf:["narrows","gulf_head_river","gulf_head_terrain"],
  eastern_land_belt:["eastern_river","gulf_east_uplands"], eastern_ocean:["eastern_river"],
  eastern_river:["eastern_ocean","three_system_watershed_separation"], gulf_head_river:["eastern_gulf","three_system_watershed_separation"],
  fringe:["fringe_subregions","lowland_marsh","shoma_ruin","southern_coast"], southern_coast:["gulf_west_margin","fringe"],
  great_forest:["deepwater_harbor_stream"], deepwater_harbor_stream:["great_forest"], gulf_head_wetland:["gulf_head_terrain"]
};
const places = new Map(plate.places.map(p=>[p.id,p]));
const storyEntries = [
  {
    id: storyMap.cave.id, name: storyMap.cave.name, category: "story_location",
    type: storyMap.cave.type, status: storyMap.cave.status,
    geometry_status: storyMap.cave.geometry_status, summary: storyMap.cave.summary,
    related: storyMap.cave.related, storyMap: true
  },
  {
    id: storyMap.monster_zone.id, name: storyMap.monster_zone.name, category: "regional_territory",
    type: storyMap.monster_zone.type, status: storyMap.monster_zone.status,
    geometry_status: storyMap.monster_zone.geometry_status, summary: storyMap.monster_zone.summary,
    at: storyMap.monster_zone.label_at,
    related: storyMap.monster_zone.related, storyMap: true
  }
];
const list=[...registry.entries, ...storyEntries,
  {id:"eastern_land_belt",name:"Eastern land belt",category:"region",status:"WORKING",geometry_status:"OPEN",summary:"Substantial and varied land east of the Eastern Gulf. Proposed widths are not approved measurements."},
  {id:"old_lands",name:"Old Lands",category:"region",status:"WORKING",geometry_status:"OPEN",record:"old-lands-and-the-gate-division",summary:"A broad designation spanning both sides of the Gate. The placement and complete route network are unresolved."},
  {id:"inner_sea_isles",name:"Inner Sea Isles",category:"islands",status:"OPEN",geometry_status:"OPEN",record:"inner-sea-isles",summary:"An island grouping is proposed; no location or outline has been established."},
  {id:"frostlands",name:"Frostlands",category:"region",status:"OPEN",geometry_status:"OPEN",record:"frostlands",summary:"The regional record and relief remain incomplete. Northern candidate relief does not establish its boundaries."},
  {id:"southern_delta",name:"Southern Delta",category:"region",status:"OPEN",geometry_status:"OPEN",record:"southern-delta",summary:"Its river and delta geometry remain unresolved; no shoreline on the candidate is assigned to this record."},
  {id:"shoma_ruin",name:"Shoma’s ruin",category:"landmark",status:"PROPOSAL",geometry_status:"OPEN",summary:"Recorded in the Interior Uplands within the Fringe subregions proposal. No exact location is established."}
].map(f=>{
  const p=places.get(f.id);
  const entry=f.storyMap ? null : records.entries.find(e=>e.slug===(p?.record || f.record || references[f.id] || "fringe-subregions"));
  if(!entry && !f.storyMap)throw new Error(`Missing Bible entry for ${f.id}`);
  return {...f, ...p, type:p?.type || f.type || f.category.replaceAll("_"," "),
    url:entry ? `/lore/${entry.category}/#${entry.slug}` : null,
    related:f.related || connections[f.id] || []};
});
for(const f of list)if(f.related.some(id=>!list.some(v=>v.id===id)))throw new Error(`Missing related feature for ${f.id}`);
const [xmin, ymin, xmax, ymax] = plate.bounds;
const project = ([x, y]) => [
  1000 * (x - xmin) / (xmax - xmin),
  1000 * (ymax - y) / (ymax - ymin)
];
const storyZone = {
  ...storyMap.monster_zone,
  path: storyMap.monster_zone.boundary.map((point, i) => {
    const [x, y] = project(point);
    return `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z",
  labelPoint: project(storyMap.monster_zone.label_at)
};
module.exports={plate,list,storyZone,extentM:(plate.bounds[2]-plate.bounds[0])*physical.frame.horizontalMetersPerUnit,systems:drainage.major_drainage_systems};
