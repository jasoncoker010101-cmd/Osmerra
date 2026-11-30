import * as T from "three";
import {rng} from "./materials.mjs";
import {ground,pathDistance,fence} from "./grounds-plan.mjs";
import {damp} from "./animation.mjs";
import {gradeFeet} from "./ground-footprints.mjs";
import {buildFountain} from "./grounds-fountain.mjs";
const TAU=Math.PI*2;
const color=new T.Color();
export function garden(root,B,M,{add,solid,movers,sources,sun,lanterns}){
  const {box,cyl,orb,put,link,group,sign,tip,tapered,ring}=B;
  const r=rng(1977), gates=[];
  function lantern(x,z,scale=1,y=ground(x,z)){
    lanterns.push([x,y+2.69*scale,z]);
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
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(d/.31),rot=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
    const opt={parent}, p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const floor=t=>parent?0:ground(...p(t));
    const arch=t=>gate?.42*Math.sin(t*Math.PI/2):0;
    for(const y of [.55,1.80,2.03])for(let i=0;i<(gate?6:1);i++){
      const steps=gate?6:1,t=i/steps,u=(i+1)/steps,[x,z]=p(t),[xx,zz]=p(u);
      const h=v=>gate&&y>1.5?arch(v):0;
      link(B.cube,M.iron,[x,floor(t)+y+h(t),z],[xx,floor(u)+y+h(u),zz],.060,.060,opt);
    }
    if(!gate){
      const dz=floor(1)-floor(0),dy=(floor(0)+floor(1))*.5,[x,z]=p(.5),pitch=Math.atan2(dz,d);
      box(M.rock,x,dy+.133,z,Math.hypot(d,dz)+.01,.33,.31,rot,pitch);
      box(M.trim,x,dy+.31,z,Math.hypot(d,dz)+.01,.071,.34,rot,pitch);
    }
    for(let i=0;i<=n;i++){
      const t=i/n,[x,z]=p(t),h=arch(t),low=gate?.105:.34,dy=floor(t);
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
      if(i){pier(...a);solid(...a,.95,.95,2.75);}
      rail(a,b);const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
      solid(x,z,Math.hypot(b[0]-a[0],b[1]-a[1]),.34,2.36,.35,ground(x,z),Math.atan2(a[1]-b[1],b[0]-a[0]));
    }
  }
  function gate(id,x,z,width,rotation,label){
    const y=ground(x,z),frame=group(x,y,z,rotation),parents=[],panels=[];
    const each=width/2,hinge=each-.525,length=hinge-.026;
    for(const s of [-1,1]){
      const g=group(s*hinge,.048,0,s===1?Math.PI:0,frame);parents.push(g);rail([.024,0],[length,0],{parent:g,gate:true});
      cyl(M.brass,length-.09,1.12,0,.115,.115,.11,0,0,0,{parent:g});
      for(const yy of [.49,1.74])cyl(M.iron,0,yy,0,.113,.14,.115,0,0,0,{parent:g});
      const qx=x+s*each*Math.cos(rotation),qz=z-s*each*Math.sin(rotation);pier(qx,qz,true);
      solid(qx,qz,1.18,1.18,3.45);
      panels.push(s);
    }
    const item=add(id,"gate",label,x,y+1.12,z,width-1.11,1.95,.18,rotation);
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
      if(Math.abs(lx)<hinge+.35&&((item.open&&Math.abs(lz)<.34)||
        lz>0&&panels.some(s=>Math.hypot(lx-s*hinge,lz)<length+.30)))return false;
      item.open=!item.open;return true;
    };
    movers.push((dt,t,wind,reduce)=>{angle=reduce?(item.open?1:0):damp(angle,item.open?1:0,3.65,dt);parents.forEach((g,i)=>g.rotation.y=(i?Math.PI:0)+(i?1:-1)*1.42*angle);});
    gates.push({item,angle:()=>angle,blocked(px,pz,r=.265){
      const [lx,lz]=local(px,pz);
      return panels.some(s=>{
        const a=s*hinge, b=a-s*length*Math.cos(1.42*angle),c=length*Math.sin(1.42*angle);
        const vx=b-a,n=(lx-a)*vx+lz*c,t=Math.max(0,Math.min(1,n/(vx*vx+c*c)));
        return Math.hypot(lx-a-vx*t,lz-c*t)<r+.055;
      });
    }});
  }
  for(const x of [fence.west,fence.east])for(const z of [fence.north,fence.south]){pier(x,z,true);solid(x,z,1.18,1.18,3.45);}
  fenceRun(-36,-27,36,-27);fenceRun(-36,-27,-36,48);
  fenceRun(36,-27,36,28.6);fenceRun(36,33.4,36,48);
  fenceRun(-36,48,-3.35,48);fenceRun(3.35,48,36,48);
  gate("garden-gate",0,48,6.7,0,"Garden gates");gate("side-gate",36,31,4.8,Math.PI/2,"East wicket");

  function bench(id,x,z,rotation,interactive=true){
    const heights=gradeFeet(ground,x,z,1.82,.50,rotation),y=Math.max(...heights),g=group(x,y,z,rotation),opt={parent:g};
    for(const s of [-1,1]){
      for(const zz of [-.21,.24]){
        const u=s*.91,c=Math.cos(rotation),q=Math.sin(rotation),foot=ground(x+u*c+zz*q,z-u*q+zz*c)-y-.018;
        put(tapered,M.iron,u,(.45+foot)*.5,zz,.10,.45-foot,.10,0,0,0,opt);
      }
      box(M.iron,s, .68,-.025,.095,.075,.59,0,0,0,opt);
      box(M.iron,s*.92,.66,-.28,.078,.66,.077,0,0,0,opt);
    }
    for(let i=0;i<5;i++){
      box(M.oak,0,.48,-.23+i*.104,2.17,.065,.086,0,0,0,opt);
      if(i<4)box(M.wood,0,.62+i*.113,-.28,2.16,.083,.058,0,0,-.10,opt);
    }
    solid(x,z,2.17,.60,1,.32,y,rotation);
    if(interactive){
      const c=Math.cos(rotation),s=Math.sin(rotation);
      const item=add(id,"gardenSeat","Garden bench",x+s*.23,y+.57,z+c*.23,1.91,.66,.22,rotation);
      item.pose={x:x+s*.08,z:z+c*.08,y:y+1.24,yaw:rotation+Math.PI,pitch:-.08};
      item.approach=p=>(p.x-x)*s+(p.z-z)*c>.26;
      item.reach=1.85;item.action="Sit down";
    }
  }
  bench("fountain-bench",10.55,38.01,Math.PI);bench("reading-bench",-12,33.7,Math.PI/2,false);
  bench("orchard-bench",-30,-12,Math.PI/2);bench("market-bench",23,70.9,-Math.PI/2);
  for(const [x,z] of [[-4,22],[4,22],[-4,44],[4,44],[-18,33.1],[18,33.1],[-29.1,14],[29.1,14],[-29,-19],[29,-19],[-13,64.3],[14,64.1],[23.9,76],[37,80.8],[-28.2,75.1],[-24,91.8],[48.8,57]]){
    lantern(x,z,.82);solid(x,z,.39,.39,2.55,.28,ground(x,z),0,"round");
  }
  buildFountain(root,B,M,{add,solid,movers,sources,sun});
  // Raised formal beds, including a mix of clipped edges and loose perennials.
  const beds=[[-10,25,3.2,1.3],[10,24,3.35,1.2],[-12,38.1,3.4,1.02],[10,43.5,3.7,1.04],[-22,35.1,2.9,1.15],[21.5,36.8,2.7,1.08],
    [-23.8,13,1.3,1.09],[30.35,19,1.3,1.0],[-30,-2,1.22,1.2],[30.2,-12,1.35,1.15],[-11,-22.7,3,1.1],[11,-22.7,3,1.1]];
  const flowerData=[];
  for(const [x,z,rx,rz] of beds){
    const feet=gradeFeet(ground,x,z,rx*1.4,rz*1.4),y=Math.max(...feet),base=Math.min(...feet),top=y+.24;
    cyl(M.soil,x,(base+top)/2-.027,z,2*rx,top-base+.06,2*rz,0,0,0,{shadow:false});
    for(let i=0;i<25;i++){
      const a=TAU*i/25,q=a+.16,u=x+rx*Math.cos(a),v=z+rz*Math.sin(a);
      const foot=ground(u,v)-.055;
      box(M.stone,u,(top+.05+foot)*.5,v,Math.hypot(rx*Math.sin(q),rz*Math.cos(q))*.255,top+.05-foot,.17,
        Math.atan2(-rz*Math.cos(a),-rx*Math.sin(a)),0,0,{color:color.clone().setScalar(.82+r()*.3)});
    }
    solid(x,z,2*rx+.16,2*rz+.16,.29,.35,y,0,"round");
    for(let i=0;i<87;i++){
      const a=r()*TAU,k=Math.sqrt(r())*.81;flowerData.push([x+rx*Math.cos(a)*k,top-.017,z+rz*Math.sin(a)*k,.18+r()*.38,Math.floor(r()*M.petals.length),r()*TAU]);
    }
  }
  const wx=-4.32,wz=27.8,wy=ground(wx,wz);
  sign("FOUNTAIN  ·  ORCHARD  ·  MARKET",wx,wy+1.42,wz,1.91,.32);
  cyl(M.wood,wx,wy+.72,wz,.13,1.48,.13);
  solid(wx,wz,.14,.14,1.63);
  const way=add("waypost","inspect","Garden waypost",wx,wy+1.42,wz,1.91,.37,.15);
  way.text="Fountain court to your left as you leave the library; the orchard walk branches to your right. Follow the broad path through the iron gates for the market.";
  const herb=add("garden-herbs","inspect","The evening bed",-10,ground(-10,25)+.49,23.82,1.42,.49,.18);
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
  solid(sx,sz,1.34,1.02,.70,.34,sy,.28,"round");
  box(M.brass,sx+.25,sy+.66,sz-.16,.22,.075,.17,-.77);
  add("seed-ledger","outdoorSecret","A folded brass tab",sx+.28,sy+.71,sz-.16,.4,.26,.36);
  const tx=-19.9,tz=38.65,ty=ground(tx,tz);
  cyl(M.stone,tx,ty+.26,tz,.84,.55,.84);put(B.leaf,M.rock,tx,ty+.72,tz,.58,.45,.62,.5);
  solid(tx,tz,.84,.84,.94,.34,ty,0,"round");
  add("stone-sparrow","outdoorSecret","The stone sparrow",tx,ty+.73,tz,.50,.5,.56);
  return {gates,flowerData,lantern,bench,bedMasks:beds};
}
