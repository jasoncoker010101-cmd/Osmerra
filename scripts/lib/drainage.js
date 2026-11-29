// Priority-Flood seeded at the shore, followed by ranked steepest D8 routing.
// No named rivers are assigned to a cell, outlet, path or catchment.
class Heap {
  constructor(z){this.items=[];this.z=z;}
  before(a,b){return this.z[a]<this.z[b]||(this.z[a]===this.z[b]&&a<b);}
  add(p){
    const a=this.items;let i=a.length;a.push(p);
    while(i){const j=(i-1)>>1;if(!this.before(p,a[j]))break;a[i]=a[j];i=j;}
    a[i]=p;
  }
  pop(){
    const a=this.items,r=a[0],p=a.pop();if(!a.length)return r;
    let i=0;
    while(i*2+1<a.length){
      let j=i*2+1;if(j+1<a.length&&this.before(a[j+1],a[j]))j++;
      if(!this.before(a[j],p))break;a[i]=a[j];i=j;
    }
    a[i]=p;return r;
  }
}
const cardinal=[[-1,0],[1,0],[0,-1],[0,1]];
const d8=[...cardinal,[-1,-1],[-1,1],[1,-1],[1,1]];
function drain(z,water,width,height,dx,dy){
  const count=width*height,heapZ=Float64Array.from(z),rank=new Int32Array(count).fill(-1);
  const route=new Int32Array(count).fill(-1),outlet=new Int32Array(count).fill(-1);
  const parent=new Int32Array(count).fill(-1), receiving=new Uint8Array(count), order=[];
  const area=new Uint32Array(count),gradient=new Float32Array(count);
  const heap=new Heap(heapZ);
  const neighbors=(p,offsets,callback)=>{
    const x=p%width,y=(p-x)/width;
    for(const [di,dj] of offsets){
      if(x+di<0||x+di>=width||y+dj<0||y+dj>=height)continue;
      if(di&&dj&&(water[p+di]||water[p+dj*width]))continue;
      callback(p+di+dj*width,di,dj);
    }
  };
  for(let p=0;p<count;p++){
    if(water[p])continue;
    let best=-1;
    neighbors(p,cardinal,(q)=>{if(water[q]&&(best===-1||z[q]<z[best]))best=q;});
    if(best>=0){parent[p]=best;heap.add(p);}
  }
  while(heap.items.length){
    const p=heap.pop();
    rank[p]=order.length;order.push(p);
    neighbors(p,d8,q=>{
      if(water[q]||parent[q]>=0)return;
      parent[q]=p;heapZ[q]=Math.max(z[q],heapZ[p]);heap.add(q);
    });
  }
  if(order.length!==water.reduce((total,c)=>total+(c===0),0))throw Error("Dry land without a modeled shore outlet");
  for(const p of order){
    let best=parent[p], slope=0;
    // Coastal seeds terminate on the first water encountered, never across a strait.
    if(!water[best])neighbors(p,d8,(q,di,dj)=>{
      if(water[q]||rank[q]<0||rank[q]>=rank[p])return;
      const fall=(heapZ[p]-heapZ[q])/Math.hypot(di*dx,dj*dy);
      if(fall>slope){best=q;slope=fall;}
    });
    route[p]=best;
    const length=Math.hypot(((p%width)-(best%width))*dx,(Math.floor(p/width)-Math.floor(best/width))*dy);
    gradient[p]=(heapZ[p]-heapZ[best])/length;
    outlet[p]=water[best]?p:outlet[best];
    receiving[p]=water[best]||receiving[best];
    area[p]=1;
    if(outlet[p]<0||!receiving[p]||gradient[p]<0)throw Error("Non-monotonic or unresolved outlet");
  }
  for(let i=order.length-1;i>=0;i--){const p=order[i],q=route[p];if(!water[q])area[q]+=area[p];}
  let depressionVolumeM3=0, depressionCells=0,maxFillM=0,rawUphillEdges=0;
  const sinks={}, cellM2=dx*dy;
  const shorelineOutlets=[];
  for(const p of order){
    const fill=heapZ[p]-z[p];
    if(z[route[p]]>z[p])rawUphillEdges++;
    depressionVolumeM3+=fill*cellM2;
    if(fill>0)depressionCells++;
    maxFillM=Math.max(maxFillM,fill);
    if(outlet[p]!==p)continue;
    const type=receiving[p];
    sinks[type]=(sinks[type]||0)+area[p];
    shorelineOutlets.push(p);
  }
  if(Object.values(sinks).reduce((a,b)=>a+b,0)!==order.length)throw Error("Catchment contributions do not conserve area");
  return {conditioned:heapZ,rank,route,outlet,receiving,area,gradient,shorelineOutlets,sinks,
    dryCells:order.length,depressionVolumeM3,depressionCells,maxFillM,rawUphillEdges,cellM2};
}

// A caller supplies one depression mask with an independently selected spill
// level. No water feature is created just because the candidate bed has a pit.
function storageCurve(bedM,levelsM,cellM2){
  if(!(cellM2>0)||!Number.isFinite(cellM2)||!bedM.length||!Array.from(bedM).every(Number.isFinite)
    || !levelsM.every((x,i)=>Number.isFinite(x)&&(!i||x>levelsM[i-1])))throw Error("Invalid storage curve inputs");
  const sorted=Array.from(bedM).sort((a,b)=>a-b);
  let count=0,sum=0;
  return levelsM.map(levelM=>{
    while(count<sorted.length&&sorted[count]<levelM)sum+=sorted[count++];
    return {levelM,areaM2:count*cellM2,volumeM3:(count*levelM-sum)*cellM2};
  });
}

// Single accounting interval; depth inputs are scenario values, not a climate.
function bucket({rainMm,evaporationMm,infiltrationMm,surfaceStorageMm,durationS},areaM2,initialMm=0){
  if(![rainMm,evaporationMm,infiltrationMm,surfaceStorageMm,initialMm,areaM2,durationS].every(Number.isFinite)
    || Math.min(rainMm,evaporationMm,infiltrationMm,surfaceStorageMm,initialMm,areaM2)<0 || durationS<=0)throw Error("Invalid bucket forcing");
  let available=initialMm+rainMm;
  const evaporation=Math.min(available,evaporationMm);available-=evaporation;
  const infiltration=Math.min(available,infiltrationMm);available-=infiltration;
  const stored=Math.min(available,surfaceStorageMm);
  const volume=mm=>mm/1000*areaM2;
  return {rainM3:volume(rainMm),initialM3:volume(initialMm),evaporationM3:volume(evaporation),
    infiltrationM3:volume(infiltration),storedM3:volume(stored),runoffM3:volume(available-stored),
    meanDischargeM3s:volume(available-stored)/durationS};
}

// Lumped storage contracts: a shared signed flux is debited/credited once.
function exchange(volumes,links,sourcesM3,dt){
  if(!Number.isFinite(dt)||dt<=0||volumes.length!==sourcesM3.length||volumes.some(x=>!Number.isFinite(x)||x<0))throw Error("Invalid storage domain");
  const next=volumes.map((v,i)=>{
    const t=v+sourcesM3[i];if(!Number.isFinite(t)||t<0)throw Error("Storage source exceeds available volume");return t;
  });
  const outgoing=next.map(()=>0);
  for(const {from,to,cms} of links){
    if(![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<next.length)||from===to||!Number.isFinite(cms))throw Error("Invalid storage connection");
    outgoing[cms<0?to:from]+=Math.abs(cms)*dt;
  }
  if(outgoing.some((x,i)=>x>next[i]))throw Error("Timestep overdrafts storage");
  for(const {from,to,cms} of links){next[from]-=cms*dt;next[to]+=cms*dt;}
  return next;
}
module.exports={drain,bucket,exchange,storageCurve};
