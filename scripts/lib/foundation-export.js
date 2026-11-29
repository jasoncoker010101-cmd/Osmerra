const fs=require("node:fs");
const assert=require("node:assert/strict");
const {bucket}=require("./drainage.js");
const output="_site/assets/maps";
const names={1:"Eastern exterior sector",2:"Inner Sea",3:"Eastern Gulf",4:"Narrows sidewalls",5:"Other exterior sectors"};

function clippedTriangle(vertices){
  const cut=[];
  const land=[];
  const wet=[];
  for(let i=0;i<3;i++){
    const a=vertices[i],b=vertices[(i+1)%3];
    (a[2]>0?land:wet).push(a);
    if((a[2]>0)!==(b[2]>0)){
      const t=a[2]/(a[2]-b[2]),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0];
      cut.push(p);land.push(p);wet.push(p);
    }
  }
  const geometry=pts=>{
    let area=0,surface=0,volume=0;
    for(let i=1;i<pts.length-1;i++){
      const [a,b,c]=[pts[0],pts[i],pts[i+1]],u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]);
      const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const base=Math.abs(cross[2])*.5;
      area+=base;surface+=Math.hypot(...cross)*.5;volume-=base*(a[2]+b[2]+c[2])/3;
    }
    return {area,surface,volume};
  };
  return {land:geometry(land),wet:geometry(wet),coast:cut.length===2?Math.hypot(cut[0][0]-cut[1][0],cut[0][1]-cut[1][1]):0};
}

function analyze(field,water,step){
  const {nx,ny,bounds,values,horizontalMetersPerUnit:hm,verticalMetersPerRenderUnit:vm}=field,s=nx+1;
  const dx=(bounds[2]-bounds[0])*hm/nx,dy=(bounds[3]-bounds[1])*hm/ny;
  const exterior=k=>water[k]===1||water[k]===5;
  const r={landAreaM2:0,terrainSurfaceM2:0,exteriorCoastM:0,inlandShoreM:0,waterAreaM2:0,bedVolumeAtDatumM3:0};
  const t=(a,b,c,classes)=>{
    const p=clippedTriangle([a,b,c]);r.landAreaM2+=p.land.area;r.terrainSurfaceM2+=p.land.surface;
    if(classes.some(exterior))r.exteriorCoastM+=p.coast;else r.inlandShoreM+=p.coast;
    r.waterAreaM2+=p.wet.area;r.bedVolumeAtDatumM3+=p.wet.volume;
  };
  assert.equal(nx%step+ny%step,0,"LOD must share all corner coordinates");
  for(let j=0;j<ny;j+=step)for(let i=0;i<nx;i+=step){
    const k=j*s+i,a=k,b=k+step,c=k+step*s,d=c+step;
    const p=[0,0,values[a]*vm],q=[dx*step,0,values[b]*vm],r=[0,dy*step,values[c]*vm],v=[dx*step,dy*step,values[d]*vm];
    t(p,q,v,[a,b,d]);t(p,v,r,[a,d,c]);
  }
  return r;
}

function write({field,plate,profile,water,hydro}){
  const {nx,ny,overviewStride,bounds,values,horizontalMetersPerUnit:hm,verticalMetersPerRenderUnit:vm}=field;
  const w=nx+1,h=ny+1,dx=(bounds[2]-bounds[0])*hm/nx,dy=(bounds[3]-bounds[1])*hm/ny;
  const sizes=Object.fromEntries([0,1,2,3,4,5].map(i=>[i,{xmin:Infinity,ymin:Infinity,xmax:-Infinity,ymax:-Infinity,count:0}]));
  let top=-Infinity,bottom=Infinity,nearShore=Infinity,maxNeighborStepM=0;
  let inlandContacts=0;
  const divides=[];
  // Broad east-relief test window, not a source location or set of borders.
  const directions={1:{samples:0,towardExpectedShore:0},2:{samples:0,towardExpectedShore:0},3:{samples:0,towardExpectedShore:0}};
  function divide(a,b,i,j,axis){
    if(!water[a]&&!water[b]&&hydro.outlet[a]!==hydro.outlet[b])
      divides.push([i,j,axis,hydro.outlet[a],hydro.outlet[b]]);
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const p=j*w+i,o=sizes[water[p]],z=values[p]*vm;
    top=Math.max(top,z);bottom=Math.min(bottom,z);
    o.xmin=Math.min(o.xmin,i);o.ymin=Math.min(o.ymin,j);o.xmax=Math.max(o.xmax,i);o.ymax=Math.max(o.ymax,j);o.count++;
    if(i<nx){maxNeighborStepM=Math.max(maxNeighborStepM,Math.abs(z-values[p+1]*vm));if(water[p]+water[p+1]===5&&water[p]!==water[p+1]&&water[p]>=2&&water[p+1]>=2)inlandContacts++;divide(p,p+1,i,j,"E");}
    if(j<ny){maxNeighborStepM=Math.max(maxNeighborStepM,Math.abs(z-values[p+w]*vm));if(water[p]+water[p+w]===5&&water[p]!==water[p+w]&&water[p]>=2&&water[p+w]>=2)inlandContacts++;divide(p,p+w,i,j,"N");}
    if(z>0&&hydro.outlet[p]===p)nearShore=Math.min(nearShore,z);
    const x=bounds[0]+i*dx/hm,y=bounds[1]+j*dy/hm,target=hydro.receiving[p],flow=directions[target];
    if(flow&&x>=2&&x<=8&&y>=-5&&y<=5){
      const o=hydro.outlet[p],de=o%w-i,dn=Math.floor(o/w)-j;
      flow.samples++;
      if(target===1?de>0:target===2?de<0:dn<0)flow.towardExpectedShore++;
    }
  }
  assert.equal(inlandContacts,0,"Inner Sea and Gulf sectors must not touch without the Narrows");
  for(const [id,v] of Object.entries(directions)){
    assert(v.samples>100&&v.towardExpectedShore/v.samples>.6,`Eastern terrain lacks a broadly separated candidate direction for receiver ${id}`);
  }
  const spans=i=>[(sizes[i].xmax-sizes[i].xmin)*dx/1000,(sizes[i].ymax-sizes[i].ymin)*dy/1000];
  const [gx,gy]=spans(3),[sx,sy]=spans(2);
  assert(gx>=450&&gx<=600&&gy>=350&&gy<=500,`Gulf sampled extent outside WORKING range: ${gx}×${gy} km`);
  assert(sx>=850&&sx<=1000&&sy>=650&&sy<=800,`Inner Sea sampled extent outside PROPOSAL range: ${sx}×${sy} km`);
  const metrics=analyze(field,water,1),overview=analyze(field,water,overviewStride);
  assert(Math.abs(metrics.landAreaM2/overview.landAreaM2-1)<.01,"LOD land area diverges by more than one percent");
  assert(Math.abs(metrics.exteriorCoastM/overview.exteriorCoastM-1)<.06,"LOD exterior length diverges by more than six percent");
  assert(Math.abs(metrics.landAreaM2+metrics.waterAreaM2-nx*dx*ny*dy)<100,"Triangular coverage fails domain conservation");
  const targets=Object.entries(names).map(([id,name])=>{
    const areaM2=(hydro.sinks[id]||0)*hydro.cellM2;
    assert(areaM2>0,`${name} needs a distinct candidate receiving zone`);
    const scenario=bucket(profile.syntheticFixturesOnly,areaM2);
    return {id:+id,name,areaM2,scenario};
  });
  const binary=Buffer.alloc(w*h*20);
  for(let i=0;i<w*h;i++){
    const k=i*20;
    binary.writeInt32LE(hydro.route[i],k);
    binary.writeInt32LE(hydro.outlet[i],k+4);
    binary.writeUInt32LE(hydro.area[i],k+8);
    binary.writeFloatLE(hydro.gradient[i],k+12);
    binary.writeUInt8(hydro.receiving[i],k+16);
    binary.writeUInt8(water[i],k+17);
  }
  fs.writeFileSync(`${output}/candidate-drainage.bin`,binary);
  fs.writeFileSync(`${output}/candidate-divides.json`,JSON.stringify({id:field.id,status:"PROPOSAL",
    columns:["westOrSouthSampleI","westOrSouthSampleJ","neighborDirection","outletA","outletB"],
    note:"Anonymous modeled cell edges halfway between adjacent samples; no surveyed or named divide.",edges:divides}));
  fs.writeFileSync(`${output}/physical-profile.json`,JSON.stringify(profile,null,2));
  const report={
    id:plate.id,status:plate.status,dxM:dx,dyM:dy,widthM:nx*dx,heightM:ny*dy,
    mainlandSpanKm:spans(0),innerSeaSpanKm:spans(2),gulfSpanKm:spans(3),
    topM:top,bottomM:bottom,verticalExaggeration:hm/vm,overviewStride,metrics,overview,
    checks:{maxNeighborStepM,lowestDryOutletM:nearShore,innerSeaGulfContactCells:inlandContacts,
      eastReliefDirectionTest:{windowKm:[200,-500,800,500],countsByReceiver:directions}},
    runoffFixture:profile.syntheticFixturesOnly,targets,
    drainage:{outletCount:hydro.shorelineOutlets.length,landCells:hydro.dryCells,cellM2:hydro.cellM2,divideEdges:divides.length,
      depressionCells:hydro.depressionCells,maxFillM:hydro.maxFillM,fillVolumeM3:hydro.depressionVolumeM3,rawUphillEdges:hydro.rawUphillEdges},
    binary:{schema:"osmerra.drainage-grid.v1",endian:"little",order:"south-to-north then west-to-east",bytesPerSample:20,
      columns:{downstreamIndex:0,outletIndex:4,upstreamCellCount:8,conditionedGradient:12,receivingWaterId:16,waterClassId:17}}
  };
  fs.writeFileSync(`${output}/candidate-metrics.json`,JSON.stringify(report,null,2));
  console.log(`Candidate metric grid: ${w}×${h} at ${dx/1000}×${dy/1000} km; mainland ${spans(0).join("×")}, Gulf ${gx}×${gy}, Inner Sea ${sx}×${sy} km.`);
  console.log(`Drainage covers all ${hydro.dryCells} modeled land samples; ${hydro.shorelineOutlets.length} computational outlets, no named paths.`);
}
module.exports={write,clippedTriangle};
