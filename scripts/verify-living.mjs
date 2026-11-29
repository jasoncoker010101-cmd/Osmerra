import assert from "node:assert/strict";
import fs from "node:fs";
import {bedAt,profile,frame} from "../src/assets/js/terrain-math.mjs";
import {isActive,patchBed} from "../src/assets/js/living-model.mjs";
const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
const get=p=>read(`_site/assets/living/${p}.json`);
const world=get("world"),local=get("local"),water=get("water"),climate=get("climate"),field=read("_site/assets/maps/heightfield.json");
const original=read("geography/feature_registry.json"), records=new Map(world.records.map(r=>[r.id,r]));
const f=frame(field), b=p=>bedAt(field,...p,f);
assert.equal(records.size,world.records.length);
assert.equal(world.status,"PROPOSAL");
assert.equal(world.eras.length,6);
assert.equal(world.political.length,world.eras.length);
for(const r of original.entries){
  assert.equal(records.get(r.id).status,r.status);
  assert.equal(records.get(r.id).geometryStatus,r.geometry_status);
}
for(const r of world.records){
  assert(r.id&&r.name&&r.status&&r.provenance);
  if(!r.sourceRecord)assert.equal(r.status,"PROPOSAL");
  for(const id of [...r.related??[],r.parent,r.territory,r.seat].filter(Boolean))assert(records.has(id),`${r.id} → ${id}`);
  if(r.parent)assert((r.from??0)>=(records.get(r.parent).from??0),r.id);
  if(r.en){
    const z=r.parent?patchBed(local,...r.en):b(r.en);
    assert(z!==null,r.id);
    if(!r.sourceRecord&&r.layer!=="roads"&&r.layer!=="waters"&&r.type!=="local street")assert(Math.abs(r.z-z)<.51,r.id);
  }
}
for(const id of ["gate","eastern_river","gulf_head_river","northern_ridges"])assert(records.has(id)&&!records.get(id).en,id);
for(const state of world.eras)for(const id of state.places)assert(records.has(id),id);
const states=world.eras.map((_,i)=>world.records.filter(r=>isActive(r,i)).map(r=>r.id).join(" "));
assert.equal(new Set(states).size,6);
assert(!isActive(records.get("route-cairnroad"),4));
assert(isActive(records.get("route-cairnroad"),5));
for(const claims of world.political){
  const tiles=new Set();
  for(const c of claims){
    assert(records.has(c.id));
    let area=0;
    for(const [x,y,len] of c.runs)for(let i=0;i<len;i++){
      const e=x+i*10000,key=`${e},${y}`;assert(!tiles.has(key));tiles.add(key);
      for(const [de,dn] of [[0,0],[-5000,-5000],[-5000,5000],[5000,-5000],[5000,5000]])assert(b([e+de,y+dn])>0);
      area+=100;
    }
    assert.equal(area,c.areaKm2);
  }
}
assert.notEqual(world.political[3][0].areaKm2,world.political[4][0].areaKm2);
const roads=world.records.filter(x=>x.layer==="roads"),streams=world.records.filter(x=>x.layer==="waters");
for(const r of roads){
  assert.deepEqual(r.line[0],records.get(r.related[0]).en);
  assert.deepEqual(r.line.at(-1),records.get(r.related[1]).en);
  for(let i=1;i<r.line.length;i++){
    const p=profile(field,r.line[i-1],r.line[i],f);
    assert(p.points.every(q=>q.z>0),r.id);
    assert(Math.abs(p.points[0].z-p.points.at(-1).z)/p.horizontalM<=.13001,r.id);
  }
  assert(r.travelHours>0&&r.distanceKm>0);
  for(let i=0;i<6;i++)if(isActive(r,i))assert(r.related.every(id=>isActive(records.get(id),i)),`${r.id} at ${i}`);
}
for(const r of streams){
  const z=r.line.map(b);assert(z.at(-1)<0&&z.at(-2)>0,r.id);
  assert(r.line.at(-1)[0]<-1160000,r.id);
  for(let i=1;i<z.length;i++){
    assert(z[i]<z[i-1],r.id);
    const p=profile(field,r.line[i-1],r.line[i],f);
    assert(p.points.every((q,k)=>!k||q.z<=p.points[k-1].z+1e-7),`${r.id} rises within a triangle`);
  }
}
assert.equal(local.beds.length,(local.size+1)**2);
let maxSeam=0,maxDelta=0;
for(let j=0;j<=local.size;j++)for(let i=0;i<=local.size;i++){
  const p=[local.center[0]+(i-local.size/2)*local.cell,local.center[1]+(j-local.size/2)*local.cell],error=Math.abs(patchBed(local,...p)-b(p));
  maxDelta=Math.max(maxDelta,error);
  if(i===0||j===0||i===local.size||j===local.size)maxSeam=Math.max(error,maxSeam);
}
assert(maxSeam<=.00051&&maxDelta>1&&maxDelta<6.5);
const buildings=world.records.filter(r=>r.footprint);
function overlaps(a,b){
  for(const q of [a,b])for(let i=0;i<2;i++){
    const vx=q[i+1][1]-q[i][1],vy=q[i][0]-q[i+1][0];
    const A=a.map(([x,y])=>x*vx+y*vy),B=b.map(([x,y])=>x*vx+y*vy);
    if(Math.max(...A)<=Math.min(...B)||Math.max(...B)<=Math.min(...A))return false;
  }
  return true;
}
for(let i=0;i<buildings.length;i++){
  const r=buildings[i], elev=r.footprint.map(p=>patchBed(local,...p));
  assert(elev.every(z=>z!=null)&&Math.max(...elev)-Math.min(...elev)<3,r.id);
  for(let j=0;j<i;j++)assert(!overlaps(r.footprint,buildings[j].footprint),`${r.id} overlaps ${buildings[j].id}`);
}
assert.equal(climate.seasons.length,4);
assert(climate.seasons.every(s=>s.cells.length===climate.width*climate.height));
assert(climate.seasons[0].cells.some((c,i)=>c&&c[0]!==climate.seasons[2].cells[i][0]));
let error=0,vectors=0;
for(const [i,s] of water.frames.entries()){
  assert.equal(s.t,i*10);assert(s.cfl<=.45);
  assert(s.h.every(x=>Number.isFinite(x)&&x>=0));
  s.u.forEach((u,p)=>{if(Math.hypot(u,s.v[p])>.075)vectors++;});
  error=Math.max(error,Math.abs(s.volumeM3-water.frames[0].volumeM3-s.sourceM3));
}
for(let j=0;j<water.height;j++)for(let i=0;i<water.width;i++)assert(Math.abs(water.bed[j*water.width+i]-patchBed(local,water.origin[0]+(i+.5)*water.dx,water.origin[1]+(j+.5)*water.dy))<=.00051);
assert(error<.0021&&water.maxResidualM3<1e-7&&vectors>100);
const png=fs.statSync("_site/assets/living/alder-relief.png");
assert(png.size<500000);
console.log(`PASS — ${world.records.length} unique location IDs; original statuses preserved; protected geometry unplaced; six different historical states.`);
console.log(`PASS — ${roads.length} dry connections, ${streams.length} raw-bed downhill streams, non-overlapping terrain-weighted territorial cells.`);
console.log(`PASS — ${buildings.length} non-overlapping footprint plans; local seam ≤ ${maxSeam.toFixed(6)} m; maximum detail change ${maxDelta.toFixed(3)} m.`);
console.log(`PASS — four seasonal cases and ${water.frames.length} water frames; mass ledger ${error.toFixed(5)} m³ after serialization, per-step ${water.maxResidualM3.toExponential(3)} m³ before serialization.`);
