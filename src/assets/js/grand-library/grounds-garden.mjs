import * as T from "three";
import {rng} from "./materials.mjs";
import {ground,pathDistance,fence} from "./grounds-plan.mjs";
import {damp} from "./animation.mjs";
const TAU=Math.PI*2;
const color=new T.Color();
export function garden(root,B,M,{add,solid,movers,sources}){
  const {box,cyl,orb,put,link,group,sign,tip,tapered,ring}=B;
  const r=rng(1977), gates=[];
  function lantern(x,z,scale=1,y=ground(x,z)){
    cyl(M.rock,x,y+.15*scale,z,.49*scale,.31*scale,.49*scale);
    cyl(M.iron,x,y+1.37*scale,z,.092*scale,2.45*scale,.092*scale);
    for(const q of [.38,2.35,2.58])cyl(M.brass,x,y+q*scale,z,.21*scale,.083*scale,.21*scale);
    put(tapered,M.glass,x,y+2.68*scale,z,.31*scale,.38*scale,.31*scale);
    for(const s of [-1,1])for(const t of [-1,1])box(M.iron,x+s*.085*scale,y+2.68*scale,z+t*.085*scale,.034*scale,.38*scale,.034*scale);
    put(tip,M.iron,x,y+2.94*scale,z,.43*scale,.23*scale,.43*scale);
    put(tip,M.brass,x,y+3.08*scale,z,.10*scale,.17*scale,.10*scale);
  }
  function pier(x,z,big=false){
    const y=ground(x,z),s=big?1:.71,h=big?3.23:2.64;
    box(M.rock,x,y+.14,z,s+.25,.32,s+.25);
    for(let i=0;i<7;i++) box(i%3?M.stone:M.rock,x,y+.38+i*(h-.38)/7,z,s,(h-.38)/7-.018,s);
    box(M.trim,x,y+h-.16,z,s+.20,.17,s+.20);
    put(tapered,M.stone,x,y+h-.01,z,s+.17,.17,s+.17);
    put(tip,M.brass,x,y+h+.17,z,s*.32,.25,s*.32);
    if(big)lantern(x,z,.35,y+h+.17);
  }
  function rail(a,b,{parent,gate=false}={}){
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(d/.31),rot=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),dy=parent?0:ground((a[0]+b[0])/2,(a[1]+b[1])/2);
    const opt={parent}, p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const arch=t=>gate?.42*Math.sin(t*Math.PI/2):0;
    for(const y of [.55,1.80,2.03])for(let i=0;i<(gate?6:1);i++){
      const steps=gate?6:1,t=i/steps,u=(i+1)/steps,[x,z]=p(t),[xx,zz]=p(u);
      const h=v=>gate&&y>1.5?arch(v):0;
      link(B.cube,M.iron,[x,dy+y+h(t),z],[xx,dy+y+h(u),zz],.083,.083,opt);
    }
    if(!gate){
      const [x,z]=p(.5);box(M.rock,x,dy+.17,z,d+.03,.39,.37,rot);
      box(M.trim,x,dy+.37,z,d+.03,.095,.40,rot);
    }
    for(let i=0;i<=n;i++){
      const t=i/n,[x,z]=p(t),h=arch(t),low=gate?.10:.37;
      box(M.iron,x,dy+(2.11+h+low)/2,z,i%3?.039:.062,2.11+h-low,.051,rot,0,0,opt);
      put(tip,i%3?M.iron:M.brass,x,dy+2.22+h,z,.147,i%3?.21:.29,.106,rot,0,0,opt);
      if(i%3===1){
        put(ring,M.iron,x,dy+1.91+h,z,.25,.25,.15,rot,0,0,opt);
        put(B.leaf,M.brass,x,dy+.72,z,.12,.19,.09,rot,0,0,opt);
      }
    }
  }
  function fenceRun(ax,az,bx,bz){
    const n=Math.ceil(Math.hypot(ax-bx,az-bz)/4.1);
    for(let i=0;i<n;i++){
      const a=[ax+(bx-ax)*i/n,az+(bz-az)*i/n],b=[ax+(bx-ax)*(i+1)/n,az+(bz-az)*(i+1)/n];
      if(i)pier(...a);
      rail(a,b);solid((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(a[0]-b[0])+.45,Math.abs(a[1]-b[1])+.45,3);
    }
  }
  function gate(id,x,z,width,rotation,label){
    const y=ground(x,z),frame=group(x,y,z,rotation),parents=[],panels=[];
    const each=width/2;
    for(const s of [-1,1]){
      const g=group(s*each,0,0,s===1?Math.PI:0,frame);parents.push(g);rail([.11,0],[each-.035,0],{parent:g,gate:true});
      cyl(M.brass,each-.17,1.12,0,.17,.18,.12,0,0,0,{parent:g});
      const qx=x+s*each*Math.cos(rotation),qz=z-s*each*Math.sin(rotation);pier(qx,qz,true);
      solid(qx,qz,.9,.9,3.6);
      panels.push(s);
    }
    const item=add(id,"gate",label,x,y+1.14,z,width-.7,2.1,.26,rotation);
    const frameOpts={parent:frame};
    for(let i=0;i<18;i++){
      const x=width*(i/18-.5),xx=width*((i+1)/18-.5);
      const contour=x=>3.37+.72*Math.cos(Math.PI*x/width);
      link(B.cube,M.iron,[x,contour(x),0],[xx,contour(xx),0],.095,.14,frameOpts);
      link(B.cube,M.brass,[x,contour(x)-.14,.036],[xx,contour(xx)-.14,.036],.039,.049,frameOpts);
      if(i%3===1)put(B.leaf,M.brass,x,contour(x)+.10,0,.105,.19,.11,0,0,0,frameOpts);
    }
    sign(label.toUpperCase(),0,3.71,0,width*.61,.34,0,frame);
    let angle=0;
    const local=(px,pz)=>[(px-x)*Math.cos(rotation)-(pz-z)*Math.sin(rotation),(px-x)*Math.sin(rotation)+(pz-z)*Math.cos(rotation)];
    item.open=false;item.action=()=>item.open?"Close gate":"Open gate";
    item.toggle=(p)=>{
      const [lx,lz]=local(p.x,p.z);
      if(item.open&&Math.abs(lx)<each+.43&&(Math.abs(lz)<.64||
        lz<0&&panels.some(s=>Math.hypot(lx-s*each,lz)<each+.35)))return false;
      item.open=!item.open;return true;
    };
    movers.push((dt,t,wind,reduce)=>{angle=reduce?(item.open?1:0):damp(angle,item.open?1:0,3.65,dt);parents.forEach((g,i)=>g.rotation.y=(i?Math.PI:0)+(i?-1:1)*1.42*angle);});
    gates.push({item,angle:()=>angle,blocked(px,pz){
      const [lx,lz]=local(px,pz);
      if(angle<.76&&Math.abs(lx)<each+.25&&Math.abs(lz)<.43)return true;
      return panels.some(s=>{
        const a=s*each, b=a-s*each*Math.cos(1.42*angle),c=-each*Math.sin(1.42*angle);
        const vx=b-a,n=(lx-a)*vx+lz*c,t=Math.max(0,Math.min(1,n/(vx*vx+c*c)));
        return Math.hypot(lx-a-vx*t,lz-c*t)<.36;
      });
    }});
  }
  for(const x of [fence.west,fence.east])for(const z of [fence.north,fence.south])pier(x,z,true);
  fenceRun(-36,-27,36,-27);fenceRun(-36,-27,-36,48);
  fenceRun(36,-27,36,28.6);fenceRun(36,33.4,36,48);
  fenceRun(-36,48,-3.35,48);fenceRun(3.35,48,36,48);
  gate("garden-gate",0,48,6.7,0,"Garden gates");gate("side-gate",36,31,4.8,Math.PI/2,"East wicket");

  function bench(id,x,z,rotation,interactive=true){
    const y=ground(x,z),g=group(x,y,z,rotation),opt={parent:g};
    for(const s of [-1,1]){
      for(const zz of [-.21,.24])put(tapered,M.iron,s*.91,.24,zz,.12,.48,.12,0,0,0,opt);
      box(M.iron,s, .68,-.025,.095,.075,.59,0,0,0,opt);
      box(M.iron,s*.92,.66,-.28,.078,.66,.077,0,0,0,opt);
    }
    for(let i=0;i<5;i++){
      box(M.oak,0,.48,-.23+i*.104,2.17,.065,.086,0,0,0,opt);
      if(i<4)box(M.wood,0,.62+i*.113,-.28,2.16,.083,.058,0,0,-.10,opt);
    }
    solid(x,z,Math.abs(Math.cos(rotation))*2.2+Math.abs(Math.sin(rotation))*.63,Math.abs(Math.sin(rotation))*2.2+Math.abs(Math.cos(rotation))*.63,1);
    if(interactive){
      const item=add(id,"gardenSeat","Garden bench",x,y+.68,z,2.19,.95,.60,rotation);
      item.pose={x,z,y:y+1.26,yaw:rotation+Math.PI,pitch:-.08};item.action="Sit down";
    }
  }
  bench("fountain-bench",9,37.8,Math.PI);bench("reading-bench",-12,33.7,Math.PI/2,false);
  bench("orchard-bench",-27.8,-12,Math.PI/2);bench("market-bench",21.7,71.2,-Math.PI/2);
  for(const [x,z] of [[-4,22],[4,22],[-4,44],[4,44],[-18,31],[18,31],[-27.8,14],[27.8,14],[-27,-19],[27,-19],[-13,60],[14,63],[21,76],[37,79],[-29,77],[-24,94],[49,57]]){
    lantern(x,z);solid(x,z,.35,.35,2.9);
  }
  for(const x of [-2.65,2.65])for(const z of [18.95,19.9]){const y=ground(x,z);cyl(M.trim,x,y+.14,z,.75,.28,.75);put(tapered,M.rock,x,y+.42,z,.7,.42,.7);}
  const fx=10.5,fz=31,fy=ground(fx,fz);
  cyl(M.rock,fx,fy+.11,fz,5.72,.29,5.72);
  cyl(M.stone,fx,fy+.40,fz,5.24,.57,5.24);
  cyl(M.water,fx,fy+.57,fz,4.96,.049,4.96,0,0,0,{shadow:false});
  for(let i=0;i<24;i++){
    const a=TAU*i/24;
    box(i%3?M.trim:M.stone,fx+2.48*Math.cos(a),fy+.69,fz+2.48*Math.sin(a),.72,.21,.27,-a+Math.PI/2);
  }
  cyl(M.rock,fx,fy+.90,fz,.85,.67,.85);put(tapered,M.stone,fx,fy+1.30,fz,.64,.6,.64);
  cyl(M.trim,fx,fy+1.65,fz,1.62,.25,1.62);cyl(M.water,fx,fy+1.79,fz,1.43,.034,1.43,0,0,0,{shadow:false});
  put(tapered,M.stone,fx,fy+1.99,fz,.37,.39,.37);put(B.leaf,M.brass,fx,fy+2.23,fz,.22,.35,.22);
  solid(fx,fz,4.9,4.9,.94);
  const fountain=add("fountain","inspect","Fountain court",fx,fy+1.14,fz,5.14,1.22,5.14);
  fountain.action="Listen to the fountain";fountain.text="Water spills from the upper bowl in thin threads. Someone has tucked a little boat made from a leaf between two stones.";
  sources.push(["water",fx,fz,16]);
  const drop=new T.InstancedMesh(new T.SphereGeometry(.037,5,4),new T.MeshBasicMaterial({color:"#d5f9ee",transparent:true,opacity:.75}),126);
  drop.frustumCulled=false;root.add(drop);
  const obj=new T.Object3D();
  const ripple=[];
  for(let i=0;i<4;i++){
    const mesh=new T.Mesh(new T.RingGeometry(.93,1,37),new T.MeshBasicMaterial({color:"#d7eee2",transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide}));
    mesh.rotation.x=-Math.PI/2;mesh.position.set(fx,fy+.602+i*.001,fz);root.add(mesh);ripple.push(mesh);
  }
  movers.push((dt,t,wind,reduce)=>{
    if(reduce)t=1;
    for(let i=0;i<126;i++){
      const q=(t*.68+(i%21)/21)%1,a=TAU*(i%6)/6,rad=.64+q*1.15;
      obj.position.set(fx+Math.cos(a)*rad+.11*q*wind,fy+1.82+q*.52-q*q*1.78,fz+Math.sin(a)*rad);
      obj.scale.set(.48,.8+q*.54,.48);obj.updateMatrix();drop.setMatrixAt(i,obj.matrix);
    }
    drop.instanceMatrix.needsUpdate=true;
    ripple.forEach((o,i)=>{const p=(t*.30+i*.25)%1;o.scale.setScalar(.75+p*1.59);o.material.opacity=(1-p)*.19;});
  });
  // Raised formal beds, including a mix of clipped edges and loose perennials.
  const beds=[[-10,25,3.2,1.3],[10,24,3.35,1.2],[-11,40,4.6,1.25],[10,43,4.4,1.25],[-23,35,3.7,1.4],[22,36,3.5,1.6],
    [-26,13,2.2,1.25],[27,19,2.6,1.2],[-27,-2,2,1.3],[27,-12,2.9,1.4],[-11,-22,3.5,1.2],[11,-22,3.5,1.2]];
  const flowerData=[];
  for(const [x,z,rx,rz] of beds){
    const y=ground(x,z);
    cyl(M.soil,x,y+.16,z,2*rx,.35,2*rz,0,0,0,{shadow:false});
    for(let i=0;i<25;i++){
      const a=TAU*i/25,q=a+.16,u=x+rx*Math.cos(a),v=z+rz*Math.sin(a);
      box(M.stone,u,y+.22,v,Math.hypot(rx*Math.sin(q),rz*Math.cos(q))*.27,.45,.23,Math.atan2(-rz*Math.cos(a),-rx*Math.sin(a)),0,0,{color:color.clone().setScalar(.82+r()*.3)});
    }
    solid(x,z,rx*1.7,rz*1.7,.49);
    for(let i=0;i<87;i++){
      const a=r()*TAU,k=Math.sqrt(r())*.92;flowerData.push([x+rx*Math.cos(a)*k,y+.34,z+rz*Math.sin(a)*k,.22+r()*.58,Math.floor(r()*M.petals.length),r()*TAU]);
    }
  }
  sign("FOUNTAIN  ·  ORCHARD  ·  MARKET",-3.35,ground(-3.35,27.8)+1.41,27.8,2.75,.43);
  cyl(M.wood,-3.35,ground(-3.35,27.8)+.71,27.8,.13,1.43,.13);
  solid(-3.35,27.8,.17,.17,1.51);
  const way=add("waypost","inspect","Garden waypost",-3.35,ground(-3.35,27.8)+1.34,27.8,2.72,.64,.22);
  way.text="Fountain court to your left as you leave the library; the orchard walk branches to your right. Follow the broad path through the iron gates for the market.";
  const herb=add("garden-herbs","inspect","The evening bed",-9,ground(-9,25)+.91,24.11,2,.83,.48);
  herb.text="Lavender, pale pinks, and a low border of thyme. Every seed envelope tucked into the garden box is folded from a scrap of paper.";
  function arbor(x,z){
    const y=ground(x,z);
    for(const dx of [-1.64,1.64])for(const dz of [-1.2,1.2]){
      box(M.rock,x+dx,y+.15,z+dz,.37,.31,.37);
      box(M.wood,x+dx,y+1.33,z+dz,.15,2.45,.15);
      solid(x+dx,z+dz,.25,.25,2.6);
    }
    for(const dz of [-1.21,-.41,.41,1.21])for(let i=0;i<16;i++){
      const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
      link(B.cube,M.wood,[x+1.65*Math.cos(a),y+2.53+.94*Math.sin(a),z+dz],[x+1.65*Math.cos(b),y+2.53+.94*Math.sin(b),z+dz],.105);
      if(i%2===0)orb(M.hedge,x+1.65*Math.cos(a),y+2.55+.94*Math.sin(a),z+dz,.56,.34,.54);
    }
    for(const s of [-1,1])for(let i=0;i<8;i++){const zz=z-1.16+i*.33;box(M.oak,x+s*1.62,y+1.28,zz,.063,1.98,.064,0,0,.18);}
  }
  arbor(-27,8);arbor(27,11);
  const sx=-29.8,sz=-15.1,sy=ground(sx,sz);
  put(B.leaf,M.rock,sx,sy+.33,sz,1.45,.82,1.17,.28,.24);
  solid(sx,sz,1.07,.84,.65);
  box(M.brass,sx+.25,sy+.66,sz-.16,.22,.075,.17,-.77);
  add("seed-ledger","outdoorSecret","A folded brass tab",sx+.28,sy+.71,sz-.16,.4,.26,.36);
  const tx=-19.9,tz=38.65,ty=ground(tx,tz);
  cyl(M.stone,tx,ty+.26,tz,.84,.55,.84);put(B.leaf,M.rock,tx,ty+.72,tz,.58,.45,.62,.5);
  add("stone-sparrow","outdoorSecret","The stone sparrow",tx,ty+.73,tz,.50,.5,.56);
  return {gates,flowerData,lantern,bench};
}
