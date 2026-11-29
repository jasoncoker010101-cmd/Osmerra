import fs from "node:fs";
import {frame, bedAt, terrainAt, profile} from "../src/assets/js/terrain-math.mjs";
import {patchBed} from "../src/assets/js/living-model.mjs";
import solver from "./lib/shallow-water.js";
import png from "pngjs";

const out="_site/assets/living";
const read=path=>JSON.parse(fs.readFileSync(path,"utf8"));
const spec=read("geography/living-atlas.json"), geo=read("geography/feature_registry.json"), plate=read("geography/candidate-plate.json"), field=read("_site/assets/maps/heightfield.json");
const f=frame(field), w=field.nx+1,h=field.ny+1, count=w*h, bed=Float64Array.from(field.values,v=>v*f.vertical);
const round=(n,d=1)=>Math.round(n*d)/d, point=p=>f.gridToEN(p%w,Math.floor(p/w));
const grid=(e,n)=>{const [i,j]=f.enToGrid(e,n);return Math.round(j)*w+Math.round(i);};
const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
function neighbors(p,visit){
  const x=p%w,y=Math.floor(p/w);
  for(const [dx,dy] of dirs){
    if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
    visit(p+dx+dy*w,dx&&dy?Math.SQRT2:1,dx,dy);
  }
}
class Queue{
  list=[];
  push(p,k){const a=this.list,node=[p,k];let i=a.length;a.push(node);while(i&&a[(i-1)>>1][1]>k){a[i]=a[(i-1)>>1];i=(i-1)>>1;}a[i]=node;}
  pop(){const a=this.list,first=a[0],last=a.pop();if(a.length){let i=0;while(2*i+1<a.length){let j=2*i+1;if(j+1<a.length&&a[j+1][1]<a[j][1])j++;if(last[1]<=a[j][1])break;a[i]=a[j];i=j;}a[i]=last;}return first;}
}
const map=new Map(), add=r=>{if(map.has(r.id))throw Error("Duplicate location: "+r.id);map.set(r.id,r);return r;};
const proposal=(id,name,type,properties)=>add({id,name,type,status:"PROPOSAL",provenance:spec.provenance,...properties});
for(const r of geo.entries){
  const place=plate.places.find(p=>p.id===r.id), en=place?.at.map(x=>x*f.horizontal);
  add({id:r.id,name:r.name,type:r.category,status:r.status,geometryStatus:r.geometry_status,text:r.summary,provenance:r.source,related:r.related??[],en,z:en?round(bedAt(field,...en)):undefined,sourceRecord:true});
}
const occupied=new Set();
function sitePoint(x,y,type){
  const target=[x*1000,y*1000], cell=grid(...target), coast=/port|fishing/.test(type), natural=/ridge|valley|forest/.test(type);
  let best=-1,min=Infinity;
  for(let j=-13;j<=13;j++)for(let i=-13;i<=13;i++){
    const p=cell+j*w+i;if(bed[p]<12||(occupied.has(p)&&type!=="ruin"))continue;
    const at=point(p), land=terrainAt(field,...at,f);
    if(coast){
      let sea=false;
      for(let k=-2;k<=2;k++)for(let l=-2;l<=2;l++)if(bed[p+k*w+l]<0)sea=true;
      if(!sea||at[0]>-1160000)continue;
    }
    const cost=Math.hypot(at[0]-target[0],at[1]-target[1])/1000+(natural?0:land.slopeDeg*11+Math.max(0,land.z-260)/27);
    if(cost<min){min=cost;best=p;}
  }
  if(best<0)throw Error("Unplaceable site "+JSON.stringify([x,y,type]));
  if(type!=="ruin")occupied.add(best);
  return best;
}
for(const [id,name,type,x,y,territory,from,text] of spec.sites){
  const p=sitePoint(x,y,type), en=point(p);
  proposal(id,name,type,{en,z:round(bed[p]),territory,from,text,layer:/ridge|valley|forest/.test(type)?"nature":"places",
    population:/capital/.test(type)?"2,800–7,500":/town|^port$/.test(type)?"450–2,600":/village|settlement/.test(type)?"70–480":/hamlet|camp|outpost|waystation/.test(type)?"15–125":undefined});
}
for(const r of spec.realms){
  const {id,name,...details}=r,s=map.get(r.seat);
  proposal(id,name,"territory",{...details,en:s.en,z:s.z,from:2,layer:"politics",text:r.history,related:[r.seat]});
}
function traversal(p,q,factor,dx,dy){
  if(bed[q]<=0||dx&&dy&&(bed[p+dx]<=0||bed[p+dy*w]<=0))return Infinity;
  const km=5*factor, grade=Math.abs(bed[q]-bed[p])/(km*1000);
  return grade>.13?Infinity:km*(1+grade*16+Math.max(0,bed[q]-900)/2600);
}
function roadBetween(from,to){
  const start=grid(...from.en),goal=grid(...to.en);
  const q=new Queue(), dist=new Float64Array(count).fill(Infinity), parent=new Int32Array(count).fill(-1), closed=new Uint8Array(count);
  q.push(start,0);dist[start]=0;
  while(q.list.length){
    const [p]=q.pop();if(closed[p])continue;closed[p]=1;if(p===goal)break;
    neighbors(p,(next,d,dx,dy)=>{
      const cost=dist[p]+traversal(p,next,d,dx,dy);if(cost>=dist[next])return;
      dist[next]=cost;parent[next]=p;
      q.push(next,cost+Math.hypot(next%w-goal%w,Math.floor(next/w)-Math.floor(goal/w))*5);
    });
  }
  if(!closed[goal])throw Error("No dry route "+from.id+" to "+to.id);
  const cells=[];for(let p=goal;p!==-1;p=parent[p])cells.push(p);cells.reverse();
  const line=cells.map(point), lengths=line.slice(1).map((b,i)=>profile(field,line[i],b,f).surfaceM/1000);
  return {line,distanceKm:round(lengths.reduce((a,b)=>a+b,0),10),travelHours:round(dist[goal]/4,10)};
}
for(const [id,name,a,b,from,off] of spec.roads){
  const route=roadBetween(map.get(a),map.get(b));
  proposal(id,name,"road",{...route,from,off,layer:"roads",en:route.line[Math.floor(route.line.length/2)],related:[a,b],text:`Candidate dry-land corridor between ${map.get(a).name} and ${map.get(b).name}. Travel time is a walking-cost scenario, not an in-world timetable.`});
}
// Terrain-weighted territorial claims radiate from each seat; rasterized at 10 km for display.
function reach(seat,max){
  const q=new Queue(), dist=new Float64Array(count).fill(Infinity),start=grid(...seat.en);q.push(start,0);dist[start]=0;
  while(q.list.length){
    const [p,d]=q.pop();if(d!==dist[p])continue;
    neighbors(p,(n,l,dx,dy)=>{const v=d+traversal(p,n,l,dx,dy);if(v>max||v>=dist[n])return;dist[n]=v;q.push(n,v);});
  }
  return dist;
}
const reaches=spec.realms.map(r=>reach(map.get(r.seat),Math.max(...r.rangeKm)));
const political=spec.eras.map((_,era)=>{
  const segments=spec.realms.map(r=>({id:r.id,areaKm2:0,runs:[]}));if(era<2)return segments;
  for(let j=1;j<h-1;j+=2){
    let last=-1,start=1;
    function flush(end){if(last<0)return;segments[last].runs.push([...point(j*w+start),((end-start)/2)]);segments[last].areaKm2+=(end-start)/2*100;}
    for(let i=1;i<=w;i+=2){
      const p=j*w+i;
      const scores=i>=w-1||[p,p-1,p+1,p-w,p+w,p-w-1,p-w+1,p+w-1,p+w+1].some(q=>bed[q]<=0)?[]:spec.realms.map((r,k)=>reaches[k][p]/r.rangeKm[era]);
      const s=scores.length?Math.min(...scores):Infinity,k=s<1?scores.indexOf(s):-1;
      if(k!==last){flush(i);last=k;start=i;}
    }
  }
  return segments;
});
// Strictly downhill raw-bed west-coast channels; no conditioned rising segments or eastern assignments.
const down=new Int32Array(count).fill(-1), accum=new Uint32Array(count).fill(1), land=[];
for(let p=0;p<count;p++){
  if(bed[p]<=0)continue;land.push(p);let g=0;
  neighbors(p,(q,d,dx,dy)=>{
    const fall=(bed[p]-bed[q])/d;
    if(fall<=g||dx&&dy&&(bed[p+dx]<=0||bed[p+dy*w]<=0))return;
    // NE/SW is a mesh edge. NW/SE crosses the other edge at its midpoint.
    if(dx*dy<0){
      const mid=(bed[p+dx]+bed[p+dy*w])/2;
      if(mid>bed[p]+1e-8||mid<bed[q]-1e-8)return;
    }
    down[p]=q;g=fall;
  });
}
land.sort((a,b)=>bed[b]-bed[a]);for(const p of land)if(down[p]>=0)accum[down[p]]+=accum[p];
const outlets=land.filter(p=>down[p]>=0&&bed[down[p]]<=0&&point(p)[0]<-1160000&&accum[p]>=42).sort((a,b)=>accum[b]-accum[a]);
const channelNames=["Larchwater","Silt Beck","Marlwater","Cinder Rill","Alder Run","Foxwash","Rookwater","Flint Brook"];
const used=[];
for(const p of outlets){
  if(used.length===channelNames.length||used.some(q=>Math.hypot(q%w-p%w,Math.floor(q/w)-Math.floor(p/w))<16))continue;
  const path=[p];let a=p;
  while(true){
    const upstream=[];neighbors(a,q=>{if(down[q]===a&&accum[q]>=3)upstream.push(q);});
    if(!upstream.length)break;
    a=upstream.sort((b,c)=>accum[c]-accum[b])[0];path.push(a);
  }
  if(path.length<5)continue;
  used.push(p);const name=channelNames[used.length-1];
  proposal(`stream-${name.toLowerCase().replace(" ","-")}`,name,"candidate stream",{en:point(p),z:round(bed[p]),layer:"waters",from:0,line:[down[p],...path].reverse().map(point),catchmentKm2:accum[p]*25,
    text:"A proposed western coastal stream found by following strictly falling non-conditioned bed samples. The head of the plotted branch is a threshold, not a surveyed spring."});
}
const center=map.get("alder-crossing").en;
// A 2.4 km local patch, 30 m grid. Boundary samples preserve the continental bed.
const local={center,cell:30,size:80,beds:[],streets:[]};
const base=(x,y)=>bedAt(field,center[0]+x,center[1]+y,f);
function detail(x,y){
  const edge=Math.max(0,1-Math.max(Math.abs(x),Math.abs(y))/1200);
  const valley=3.0*Math.exp(-(((y-120-95*Math.sin(x/400))/75)**2));
  return base(x,y)+edge*(2.2*Math.sin(x/151)*Math.cos(y/198)-valley);
}
for(let j=0;j<=local.size;j++)for(let i=0;i<=local.size;i++)local.beds.push(round(detail(i*30-1200,j*30-1200),1000));
const streets=[["charter-street","Charter Street",[[-1080,-46],[-540,-38],[0,0],[480,20],[960,34]],11],["mill-lane","Mill Lane",[[-265,-610],[-210,-300],[-173,-10],[-138,230],[-86,485]],7],["store-lane","Store Lane",[[240,-550],[260,-235],[271,9],[320,255],[365,490]],7],["orchard-lane","Orchard Lane",[[-880,-204],[-470,-238],[-180,-238],[258,-224],[671,-197]],6]];
for(const [id,name,points,widthM] of streets){
  const line=points.map(([x,y])=>[center[0]+x,center[1]+y]);
  local.streets.push(id);
  proposal(id,name,"local street",{layer:"buildings",parent:"alder-crossing",line,en:line[2]??line[1],widthM,from:2,text:"A proposed street aligned to the local building plots."});
}
function building(id,name,kind,x,y,length,width,azimuth,from,skin){
  const en=[center[0]+x,center[1]+y],z=round(patchBed(local,...en),100);
  const a=azimuth*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const footprint=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
    const a=u*length/2,b=v*width/2;return [round(en[0]+a*c-b*s,100),round(en[1]+a*s+b*c,100)];
  });
  return proposal(id,name,kind,{en,z,footprint,length,width,azimuth,height:kind==="charter hall"?13:kind==="granary"?8:round(4.5+length*.14,10),skin,from,
    layer:"buildings",parent:"alder-crossing",text:`A proposed ${kind} in Alder Crossing. ${skin==="stone"?"Coursed stone supports a high slate roof.":skin==="plaster"?"Pale plaster and clay tile face the street.":"Dark timber and raised brick sills keep the ground floor clear of damp."}`});
}
building("charter-hall","The Charter Hall","charter hall",35,53,47,27,2,2,"stone");
building("gold-scale","Gold Scale Granary","granary",118,-53,39,23,2,3,"timber");
building("three-bells","Three Bells House","inn",-71,48,24,17,3,2,"plaster");
building("spill-yard","Spill Yard","workshop",-91,-270,28,15,2,3,"timber");
building("reed-store","Reed Store","warehouse",383,-38,35,17,2,3,"timber");
const occupiedLots=[...map.values()].filter(r=>r.footprint);
for(let k=0;k<63;k++){
  const t=k%21,x=-620+t*59,y=(k<21?-91:k<42?93:-265)+Math.round(x*.045)+Math.sin(k*5)*9;
  if([[-200,37],[266,38]].some(([a,b])=>Math.abs(x-a)<b)||occupiedLots.some(r=>Math.hypot(r.en[0]-center[0]-x,r.en[1]-center[1]-y)<49))continue;
  const type=k%11===3?"workshop":k%13===7?"storehouse":"house",length=11+(k*7)%13,width=8+(k*3)%7;
  building(`alder-lot-${k+1}`,`${type[0].toUpperCase()+type.slice(1)} ${k+1}, Alder Crossing`,type,x,y,length,width,3+(k%3-1)*3,k%7===0?5:k%5===0?4:k%3===0?3:2,["plaster","timber","stone"][k%3]);
}
const fields=[[-720,172,300,91,1],[-600,-349,264,104,2],[-405,183,117,132,1],[557,139,200,138,3],[370,-427,169,115,3],[684,-289,280,115,5],[-782,-468,230,95,2]];
fields.forEach(([x,y,width,length,from],k)=>{
  const en=[center[0]+x,center[1]+y];
  const polygon=[[-.5,-.5],[.45,-.53],[.5,.45],[-.46,.5]].map(([u,v])=>[en[0]+u*width,en[1]+v*length]);
  proposal(`alder-field-${k+1}`,`${["Hay","Flax","Pasture","Orchard","Barley","Wheat","Clover"][k]} ground`,"agricultural plot",{en,polygon,z:round(patchBed(local,...en),100),from,layer:"buildings",parent:"alder-crossing",text:"A proposed plot on the detailed Alder Crossing tile. The cultivars and growing history are not Bible records."});
});
// Four seasonal sensitivity cases, not calendar durations or an atmospheric simulation.
const climate={stride:6,width:Math.floor(field.nx/6)+1,height:Math.floor(field.ny/6)+1,seasons:[]};
for(const s of spec.seasons){
  const cells=[];
  for(let j=0;j<climate.height;j++)for(let i=0;i<climate.width;i++){
    const p=j*6*w+i*6,z=bed[p];if(z<=0){cells.push(null);continue;}
    const [e,n]=point(p);
    let lift=0, barrier=0;
    for(let k=1;k<=12;k++){const b=bedAt(field,e-s.wind[0]*k*10000,n-s.wind[1]*k*10000);if(b!=null){lift=Math.max(lift,z-b);barrier=Math.max(barrier,b-z);}}
    const distance=Math.max(0,e+1500000)/3e6;
    const temp=15+s.offsetC-(n+200000)/220000-z*.0058;
    const rain=s.moisture*(52*Math.exp(-distance*1.1)+Math.min(72,lift*.028))*Math.exp(-barrier/3800);
    const habitat=z>3400||temp< -5?"alpine":rain>49&&temp>3?"woodland":rain<24?"dry grassland":"open grassland";
    cells.push([round(temp,10),round(rain,10),round(Math.max(0,s.evapMm*(1+temp/45)),10),habitat]);
  }
  climate.seasons.push({...s,cells});
}
// A lazily loaded runoff plot: same local terrain, cell centres, reflective boundary,
// conservative finite volume; pulse dimensions and constants are test assumptions.
const water={place:"alder-crossing",width:32,height:26,dx:30,dy:30,origin:[center[0]-480,center[1]-330],gravity:9.4,frames:[],dt:1,steps:300};
const wn=water.width*water.height, init=new Float64Array(wn), sz=new Float64Array(wn), rain=new Float64Array(wn);
for(let j=0;j<water.height;j++)for(let i=0;i<water.width;i++){
  const p=j*water.width+i,e=water.origin[0]-center[0]+(i+.5)*30,n=water.origin[1]-center[1]+(j+.5)*30;
  sz[p]=patchBed(local,e+center[0],n+center[1]);init[p]=1.65*Math.exp(-((e+280)**2+(n-255)**2)/7800);
  rain[p]=.001*Math.exp(-((e+280)**2+(n-255)**2)/5800);
}
water.bed=Array.from(sz,z=>round(z,1000));
let sim={width:water.width,height:water.height,dx:30,dy:30,bed:sz,h:init,hu:new Float64Array(wn),hv:new Float64Array(wn)},source=0,maxResidual=0;
for(let i=0;i<=water.steps;i++){
  if(i){
    sim=solver.step(sim,{gravity:water.gravity,dt:water.dt,sourceMps:i<=60?rain:undefined});
    source+=sim.ledger.sourceM3;maxResidual=Math.max(maxResidual,Math.abs(sim.ledger.residualM3));
  }
  if(i%10===0){
    const u=[],v=[];for(let k=0;k<wn;k++){const a=sim.h[k];u.push(a>.015?round(sim.hu[k]/a,1000):0);v.push(a>.015?round(sim.hv[k]/a,1000):0);}
    water.frames.push({t:i*water.dt,h:Array.from(sim.h,a=>round(a,1000)),u,v,volumeM3:round(sim.h.reduce((a,b)=>a+b,0)*900,1000),sourceM3:round(source,1000),cfl:round(sim.ledger?.cfl??0,1000)});
  }
}
water.maxResidualM3=maxResidual;
fs.mkdirSync(out,{recursive:true});
const patchImage=new png.PNG({width:420,height:420});
const N=patchImage.width, elevations=local.beds, blend=(a,b,t)=>a+(b-a)*t, clamp=(x)=>Math.max(0,Math.min(1,x));
const minZ=Math.min(...elevations), spanZ=Math.max(...elevations)-minZ;
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const e=center[0]+(i/(N-1)-.5)*2400,n=center[1]+(.5-j/(N-1))*2400;
  const z=patchBed(local,e,n), shade=clamp(.49+((patchBed(local,e-8,n+8)??z)-(patchBed(local,e+8,n-8)??z))*.26+(z-minZ)/spanZ*.38), line=Math.abs(z/2-Math.round(z/2))<.062;
  const p=(j*N+i)*4;
  for(let k=0;k<3;k++)patchImage.data[p+k]=blend([73,92,64][k],[200,181,122][k],shade)*(line?.83:1);
  patchImage.data[p+3]=255;
}
fs.writeFileSync(`${out}/alder-relief.png`,png.PNG.sync.write(patchImage));
for(const [name,data] of Object.entries({world:{id:spec.id,title:spec.title,status:spec.status,provenance:spec.provenance,bounds:field.bounds.map(x=>x*f.horizontal),gridM:5000,eras:spec.eras,records:[...map.values()],political,local:{...local,beds:undefined}},local,climate,water})){
  fs.writeFileSync(`${out}/${name}.json`,JSON.stringify(data));
}
console.log(`Living atlas: ${map.size} locations, ${spec.eras.length} scenario states, ${spec.roads.length} dry routes, ${used.length} west-coast streams, ${water.frames.length} computed water states.`);
