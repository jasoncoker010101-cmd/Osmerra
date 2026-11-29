const plate = require("../../geography/candidate-plate.json");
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
const list=[...registry.entries,
  {id:"eastern_land_belt",name:"Eastern land belt",category:"region",status:"WORKING",geometry_status:"OPEN",summary:"Substantial and varied land east of the Eastern Gulf. Proposed widths are not approved measurements."},
  {id:"old_lands",name:"Old Lands",category:"region",status:"WORKING",geometry_status:"OPEN",record:"old-lands-and-the-gate-division",summary:"A broad designation spanning both sides of the Gate. The placement and complete route network are unresolved."},
  {id:"inner_sea_isles",name:"Inner Sea Isles",category:"islands",status:"OPEN",geometry_status:"OPEN",record:"inner-sea-isles",summary:"An island grouping is proposed; no location or outline has been established."},
  {id:"frostlands",name:"Frostlands",category:"region",status:"OPEN",geometry_status:"OPEN",record:"frostlands",summary:"The regional record and relief remain incomplete. Northern candidate relief does not establish its boundaries."},
  {id:"southern_delta",name:"Southern Delta",category:"region",status:"OPEN",geometry_status:"OPEN",record:"southern-delta",summary:"Its river and delta geometry remain unresolved; no shoreline on the candidate is assigned to this record."},
  {id:"shoma_ruin",name:"Shoma’s ruin",category:"landmark",status:"PROPOSAL",geometry_status:"OPEN",summary:"Recorded in the Interior Uplands within the Fringe subregions proposal. No exact location is established."}
].map(f=>{
  const p=places.get(f.id);
  const entry=records.entries.find(e=>e.slug===(p?.record || f.record || references[f.id] || "fringe-subregions"));
  if(!entry)throw new Error(`Missing Bible entry for ${f.id}`);
  return {...f, ...p, type:p?.type || f.category.replaceAll("_"," "), url:`/lore/${entry.category}/#${entry.slug}`, related:connections[f.id] || []};
});
for(const f of list)if(f.related.some(id=>!list.some(v=>v.id===id)))throw new Error(`Missing related feature for ${f.id}`);
module.exports={plate,list,extentM:(plate.bounds[2]-plate.bounds[0])*physical.frame.horizontalMetersPerUnit,systems:drainage.major_drainage_systems};
