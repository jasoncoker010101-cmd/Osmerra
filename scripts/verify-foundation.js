const assert=require("node:assert/strict");
const fs=require("node:fs");
const {drain,bucket,storageCurve,exchange}=require("./lib/drainage.js");
const {step}=require("./lib/shallow-water.js");
const {clippedTriangle}=require("./lib/foundation-export.js");
const f=require("../_site/assets/maps/heightfield.json");
const m=require("../_site/assets/maps/candidate-metrics.json");
const plate=require("../geography/candidate-plate.json");
const config=require("../geography/physical-profile.json");
const binary=fs.readFileSync("_site/assets/maps/candidate-drainage.bin");
const divides=require("../_site/assets/maps/candidate-divides.json");
const W=f.nx+1,H=f.ny+1,B=m.binary.bytesPerSample;
const approx=(a,b,t=1e-8)=>assert(Math.abs(a-b)<=t,`${a} differs from ${b} by more than ${t}`);
const cell=p=>binary.readUInt8(B*p+17),receiver=p=>binary.readUInt8(B*p+16);
const route=p=>binary.readInt32LE(B*p),outlet=p=>binary.readInt32LE(B*p+4),area=p=>binary.readUInt32LE(B*p+8);
function topology(math,size){
  const w=f.nx/size+1,h=f.ny/size+1;
  const mask=Array.from({length:w*h},(_,p)=>cell((Math.floor(p/w)*W+(p%w))*size));
  const at=p=>{const [x,y]=math.enToGrid(...p.map(v=>v*math.horizontal));return Math.round(y/size)*w+Math.round(x/size);};
  const traverse=(start,qualifies)=>{
    const seen=new Set([start]),todo=[start];
    for(const p of todo){
      const x=p%w;
      for(const q of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(q>=0&&q<mask.length&&!seen.has(q)&&qualifies(mask[q])){seen.add(q);todo.push(q);}
    }
    return seen;
  };
  const a=at(plate.waterSectors.innerSeaAnchor),b=at(plate.waterSectors.narrowsAnchor),c=at(plate.waterSectors.gulfAnchor);
  assert.deepEqual([mask[a],mask[b],mask[c]],[2,4,3]);
  const inside=traverse(a,x=>x>0);
  assert(inside.has(b)&&inside.has(c)&&!inside.has(0));
  assert(!traverse(a,x=>x>0&&x!==4).has(c),"Inland water bypasses the Narrows");
  assert.equal(traverse(at([-9.4,2.05]),x=>x===0).size,mask.filter(x=>!x).length);
}
(async()=>{
  const {frame,bedAt,terrainAt,profile,scaleBar}=await import("../src/assets/js/terrain-math.mjs");
  const math=frame(f);
  assert.deepEqual([math.dx,math.dy],[5000,5000]);
  assert.equal(m.id,f.id);assert.equal(m.status,"PROPOSAL");assert(plate.islands.length===0);
  assert(Object.values(config.planet).every(x=>x===null),"Do not silently supply established planetary values");
  for(const p of [[0,0],[1,1],[.23,.98],[.31,.437],[.87,.27]]){
    math.enToUV(...math.uvToEN(...p)).forEach((v,i)=>approx(v,p[i]));
    const en=math.uvToEN(...p),z=bedAt(f,...en);
    math.gltfToEN(...math.enToGLTF(...en,z)).forEach((v,i)=>approx(v,[...en,z][i]));
  }
  assert.equal(bedAt(f,20e6,0),null);
  const bar=scaleBar(930,3100000);
  approx(bar.pixels*3100000/930,bar.meters);
  const planar={bounds:[0,0,1,1],nx:1,ny:1,horizontalMetersPerUnit:1,verticalMetersPerRenderUnit:1,values:[0,1,2,3]};
  approx(bedAt(planar,.8,.4),1.6);
  const r=profile(planar,[0,0],[1,1]);approx(r.surfaceM,Math.sqrt(11));
  const nonplanar={...planar,values:[0,0,0,2]};
  const exact=profile(nonplanar,[0,1],[1,0]);approx(exact.surfaceM,Math.sqrt(6));
  assert.equal(terrainAt(planar,0,0).curvature,null);
  const triangle=clippedTriangle([[0,0,-1],[2,0,1],[0,2,1]]);
  approx(triangle.land.area,1.5);approx(triangle.wet.area,.5);approx(triangle.coast,Math.SQRT2);
  approx(triangle.wet.volume,1/6);
  topology(math,1);topology(math,f.overviewStride);
  assert(m.checks.maxNeighborStepM<1500,"An isolated grid jump exceeds the candidate continuity limit");
  assert.equal(binary.length,W*H*B);
  assert.equal(divides.edges.length,m.drainage.divideEdges);
  let dry=0,termini=0,partition=0;
  const upstream=new Uint32Array(W*H);
  for(let i=0;i<W*H;i++){
    if(cell(i)){assert.equal(route(i),-1);continue;}
    dry++;
    const q=route(i),o=outlet(i),id=receiver(i);
    assert(q>=0&&q<W*H&&o>=0&&o<W*H&&route(o)>=0);
    assert(q!==i&&Math.abs(q%W-i%W)<=1&&Math.abs(Math.floor(q/W)-Math.floor(i/W))<=1);
    assert(binary.readFloatLE(B*i+12)>=0);
    if(cell(q)){assert.equal(id,cell(q));assert.equal(o,i);termini++;partition+=area(i);}
    else{assert.equal(outlet(q),o);assert.equal(receiver(q),id);upstream[q]+=area(i);assert(area(q)>area(i));}
  }
  for(let i=0;i<W*H;i++)if(!cell(i))assert.equal(area(i),upstream[i]+1);
  assert.equal(dry,partition);assert.equal(dry,m.drainage.landCells);assert.equal(termini,m.drainage.outletCount);
  for(const t of m.targets){
    const b=t.scenario;
    approx(b.rainM3+b.initialM3,b.evaporationM3+b.infiltrationM3+b.storedM3+b.runoffM3,.0001);
  }
  assert.equal(bucket({...m.runoffFixture,rainMm:2},1).runoffM3,0);
  const pit=drain([0,0,0,0,0,0,4,8,4,0,0,8,1,8,0,0,4,8,4,0,0,0,0,0,0],
    [1,1,1,1,1,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,1,1,1,1],5,5,1,1);
  assert.equal(pit.conditioned[12],4);assert.equal(pit.gradient[12],0);assert(pit.rawUphillEdges>0);
  assert.deepEqual(storageCurve([0,1,2],[0,1,3],4).map(x=>x.volumeM3),[0,4,24]);
  assert.deepEqual(exchange([8,12],[{from:0,to:1,cms:2}],[0,0],2),[4,16]);
  assert.deepEqual(exchange([8,12],[{from:0,to:1,cms:-1}],[0,0],2),[10,10]);
  assert.throws(()=>exchange([8,12],[{from:0,to:1,cms:5}],[0,0],2),/overdraft/);
  const gravity=config.syntheticFixturesOnly.gravityMps2;
  const patch={width:7,height:3,dx:20,dy:20,bed:Array.from({length:21},(_,i)=>i%7*.14+(i%4)*.2)};
  const calm={...patch,h:patch.bed.map(z=>Math.max(0,.9-z)),hu:Array(21).fill(0),hv:Array(21).fill(0)};
  let state=calm;
  for(let i=0;i<40;i++)state=step(state,{gravity,dt:.15});
  state.h.forEach((x,i)=>approx(x,calm.h[i],1e-12));
  assert(state.hu.every(x=>Math.abs(x)<1e-12)&&state.hv.every(x=>Math.abs(x)<1e-12));
  let wave={...patch,bed:Array(21).fill(0),h:Array.from({length:21},(_,i)=>i%7<3?1:0),hu:Array(21).fill(0),hv:Array(21).fill(0)};
  let worst=0;
  for(let i=0;i<80;i++){
    wave=step(wave,{gravity,dt:.2,sourceMps:Array(21).fill(1e-5)});
    worst=Math.max(worst,Math.abs(wave.ledger.residualM3));
    assert(wave.h.every(x=>x>=0&&Number.isFinite(x)));
  }
  assert(wave.h[13]>.02,"The computed wet front never propagated");
  assert.throws(()=>step(calm,{gravity,dt:20}),/CFL/);
  assert.throws(()=>step(calm,{gravity,dt:.15,sourceMps:Array(21).fill(-20)}),/Negative depth/);
  console.log(`PASS — metric/grid/GLB-coordinate conversion, exact triangle profile, coastline and area fixtures.`);
  console.log(`PASS — 5 km and 10 km topology; Narrows is the exclusive modeled Inner Sea–Gulf path; no exterior connection.`);
  console.log(`PASS — ${dry} dry samples, ${termini} anonymous outlets, ${divides.edges.length} divide edges; acyclic routes conserve area and separate receiving-water groups.`);
  console.log(`PASS — storage, runoff, bidirectional flux, still water over uneven bed, wet-front propagation, CFL and rejection checks; worst wave volume residual ${worst.toExponential(2)} m³ per step.`);
})().catch(err=>{console.error(err);process.exitCode=1;});
