const fs = require("node:fs");
const assert = require("node:assert/strict");
const { PNG } = require("pngjs");
const field = require("../_site/assets/maps/heightfield.json");
const plate = require("../geography/candidate-plate.json");
const glb = fs.readFileSync("_site/assets/models/osmerra-terrain.glb");
assert.equal(glb.toString("ascii",0,4),"glTF");
assert.equal(glb.readUInt32LE(4),2);
assert.equal(glb.readUInt32LE(8),glb.length);
const jsonEnd = 20+glb.readUInt32LE(12);
const json = JSON.parse(glb.toString("utf8",20,jsonEnd));
const land = json.nodes.find(n=>n.extras?.plate_id===plate.id && n.extras?.geography_status==="PROPOSAL");
assert(land,"Missing candidate provenance in GLB");
const prim = json.meshes[land.mesh].primitives[0];
assert(prim.attributes.COLOR_0 !== undefined,"Missing terrain colors");
const position = json.accessors[prim.attributes.POSITION];
const view = json.bufferViews[position.bufferView];
assert.equal(position.type,"VEC3");
assert.equal(position.componentType,5126);
const offset = jsonEnd + 8 + (view.byteOffset||0) + (position.byteOffset||0);
const [xmin,ymin,xmax,ymax]=field.bounds;
let positive=0,negative=0;
const seen=new Set();
for(let i=0;i<position.count;i++){
  const k=offset+i*(view.byteStride||12);
  const x=glb.readFloatLE(k), h=glb.readFloatLE(k+4), y=-glb.readFloatLE(k+8);
  const col=Math.round((x-xmin)/(xmax-xmin)*field.nx),row=Math.round((y-ymin)/(ymax-ymin)*field.ny);
  assert(col>=0&&col<=field.nx&&row>=0&&row<=field.ny,"GLB vertex outside shared plate");
  assert(Math.abs(x-(xmin+(xmax-xmin)*col/field.nx))<.0001 && Math.abs(y-(ymin+(ymax-ymin)*row/field.ny))<.0001);
  assert.equal(col%field.overviewStride+row%field.overviewStride,0,"GLB positions are not nested in the fine DEM");
  seen.add(row*(field.nx+1)+col);
  assert(Math.abs(h-field.values[row*(field.nx+1)+col])<.0001,"GLB height differs from plate");
  if(h>0)positive++;
  if(h<0)negative++;
}
assert.equal(seen.size,(field.nx/field.overviewStride+1)*(field.ny/field.overviewStride+1));
assert(positive>20000&&negative>20000,"Terrain or bathymetry unexpectedly sparse");
assert(json.nodes.some(n=>n.name==="Water Datum"),"Reference water surface missing");
for(const name of ["candidate-relief","candidate-plan","candidate-bathymetry","candidate-drainage"]){
  const p=PNG.sync.read(fs.readFileSync(`_site/assets/maps/${name}.png`));
  assert.equal(p.width,1380);assert.equal(p.height,903);
}
assert(fs.statSync("_site/assets/models/osmerra-terrain.blend").size>0);
console.log(`PASS — ${position.count} GLB positions match the shared candidate heightfield; colors, PNGs and editable Blender scene present.`);
