import * as T from "three";
import {damp} from "./animation.mjs";
import {ground,repairAnvil} from "./grounds-plan.mjs";
import {makeFace,costume} from "./character-detail.mjs";
import {buildCastModel} from "./cast-models.mjs";
import {townRoutine,repeats} from "./town-routines.mjs";
const TAU=Math.PI*2;
const profiles=[
  {id:"gardener",title:"The gardener",role:"water",color:"#66794e",hair:"#735648",skin:"#b57751",size:.98,
    route:[[-13.8,27.5,3.3],[-11,27.4,5.6],[-14.2,30.6,2.5]],speed:.96,
    quote:"I water the roots, not the flowers. The flowers have quite enough attention as it is.",answer:"The orchard path is quieter. If you sit there long enough, you’ll hear the birds before you see them."},
  {id:"reader",title:"A reader",role:"read",color:"#775764",hair:"#322921",skin:"#bd8c73",size:.95,
    route:[[-12,33.7,99]],speed:.85,face:1.57,
    quote:"I read the same page three times. The first two were for the fountain.",answer:"There’s usually an empty bench across the court. It catches the sun between the leaves."},
  {id:"courier",title:"A passing courier",role:"carry",color:"#9b654a",hair:"#382c26",skin:"#8d5a41",size:1.04,
    route:[[-2.1,20.7,2.4],[-2.25,30.6,0],[-2.1,42.5,2.8],[-5.6,45.1,1.1],[-3.9,32,0],[-.82,18.88,3]],speed:1.48,
    quote:"No, that parcel isn’t for you. If it were, it would be a good deal heavier.",answer:"For the market, take the wide path straight out. Mind the gate leaves while they’re moving."},
  {id:"visitor-green",title:"A garden visitor",role:"social",color:"#59766c",hair:"#251f22",skin:"#aa775d",size:1.01,
    route:[[17.5,27.6,5.2],[16.4,30.4,4.8],[16.7,33.6,0],[18.6,32,3.1]],speed:1.09,face:Math.PI/2,partner:"visitor-gold",
    quote:"We were just trying to decide whether that boat in the fountain was folded on purpose.",answer:"My friend says it’s a leaf. I say it’s a very small boat made of leaf."},
  {id:"visitor-gold",title:"A fountain watcher",role:"social",color:"#a28355",hair:"#aa784d",skin:"#d19f79",size:.93,
    route:[[18.7,27.6,5.2],[19.1,30.6,4.8],[19.5,34.1,0],[20.9,32,3.1]],speed:1.06,face:-Math.PI/2,partner:"visitor-green",
    quote:"It’s a leaf. I’ve been assured there’s a difference of opinion.",answer:"Even if it were a boat, it would be happier in the fountain than at sea."},
  {id:"merchant",title:"The fruit seller",role:"sell",color:"#79634c",hair:"#503b2b",skin:"#ad7660",size:.99,
    route:[[7.4,68.7,5],[8.9,68.7,6],[9.9,69.1,1.4],[7.4,69.6,1.2]],speed:.94,face:Math.PI,
    quote:"Take your time. The misshapen pears are sweeter, but I can’t seem to convince anyone.",answer:"The bakehouse is across the main street. Follow the good smell, not the smoke."},
  {id:"town-customer",title:"A shopper",role:"carry",color:"#6b647d",hair:"#362719",skin:"#bd815b",size:.94,
    route:[[3.5,65.8,1],[8,65.75,5.5],[12.2,65.6,1],[12.5,69.9,3],[4.6,72.8,1.2]],speed:1.17,
    quote:"I came for one pear. Somehow I’m going home with a ribbon and half a loaf.",answer:"That notice about the missing spoon has been there since I got here."},
  {id:"smith",title:"The repair worker",role:"smith",color:"#5d676b",hair:"#4e4544",skin:"#a67753",size:1.08,
    route:[[27.55,64.24,4.9],[28.45,64.35,4.2],[28.7,63.75,2.5]],speed:.86,face:0,
    quote:"Some folks would rather trade a worn hinge than fix it. I’d rather fix it twice than make it once.",answer:"If you hear a ringing sound, that’s me testing a pin. You can tell by the note when it’ll hold."},
  {id:"baker",title:"The baker",role:"sell",color:"#946a52",hair:"#4b342a",skin:"#d9a078",size:.98,
    route:[[-9.82,67.38,14],[-9.92,66.16,6]],speed:.70,face:1.57,
    quote:"Give the loaves a minute. The one shaped like a book is not meant to be opened with a knife.",answer:"The window looks nicer from the road, but this is where you can actually smell the bread."}
];
export const outsideProfiles=profiles;
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function populate(root,B,M,{add,solid,blocked}){
  const {group,orb,box,cyl,put,link}=B,cast=new Map();
  for(const [idx,d] of profiles.entries()){
    const [x,z,wait]=d.route[0],g=group(x,ground(x,z),z,d.face??0),s=d.size;
    g.scale.setScalar(s);
    const coat=M.m(d.color),skin=M.m(d.skin),trousers=M.m(idx%2?"#54473e":"#414a46");
    const hips=group(0,.75,0,0,g),torso=group(0,.22,0,0,hips),head=group(0,.44,.005,0,torso);
    const ell=(mat,x,y,z,w,h,l,parent)=>orb(mat,x,y,z,w,h,l,0,0,0,{parent});
    ell(coat,0,.13,0,.46,.54,.32,torso);ell(coat,0,-.14,0,.47,.39,.36,torso);
    box(M.dark,0,-.15,.005,.445,.061,.325,0,0,0,{parent:torso});
    box(M.brass,.021,-.148,.17,.064,.055,.024,0,0,0,{parent:torso});
    const tail=group(0,-.08,-.115,0,hips);
    box(coat,0,-.065,-.025,.34,.22,.072,0,0,0,{parent:tail});
    const style=["cap","braid","crop","bun","wrap","beard","braid","crop","cap"][idx];
    const face=makeFace(head,{...d,index:idx+5,style});
    costume(torso,{tone:d.color,variant:idx+5});
    torso.scale.x=[1.12,.87,.96,1.03,.89,1.16,.90,1.14,1.05][idx];
    const arms=[],legs=[];
    for(const side of [-1,1]){
      const shoulder=group(side*.208,.25,0,0,torso),elbow=group(0,-.245,0,0,shoulder);
      ell(coat,0,-.121,0,.145,.285,.143,shoulder);
      ell(coat,0,-.098,0,.124,.24,.127,elbow);ell(skin,0,-.208,.01,.083,.11,.083,elbow);
      arms.push({shoulder,elbow});
      const hip=group(side*.113,0,0,0,hips),knee=group(0,-.347,0,0,hip),foot=group(0,-.347,0,0,knee);
      ell(trousers,0,-.174,0,.16,.39,.162,hip);ell(trousers,0,-.169,0,.135,.365,.137,knee);ell(M.dark,0,-.013,.054,.143,.103,.253,foot);
      legs.push({hip,knee,foot});
    }
    const prop=group(0,-.21,.05,0,arms[1].elbow),po={parent:prop};
    if(d.role==="carry"||d.role==="water"){
      put(B.tapered,d.role==="water"?M.iron:M.oak,0,-.105,.115,.29,.205,.26,Math.PI,0,Math.PI,po);
      put(B.ring,d.role==="water"?M.brass:M.wood,0,.008,.115,.235,.235,.235,0,0,0,po);
      if(d.role==="water"){
        link(B.drum,M.iron,[.04,-.12,.17],[.09,.05,.42],.051,undefined,po);cyl(M.brass,.089,.058,.426,.12,.054,.12,0,0,1.1,po);
      }
    }else if(d.role==="read"){
      box(M.wood,-.098,.013,.12,.31,.032,.24,0,0,-.4,po);
      for(const side of [-1,1])box(M.white,-.10+side*.071,.036,.116,.151,.024,.224,0,0,side*.04,po);
    }else if(d.role==="smith"){
      box(M.wood,0,-.02,.081,.06,.32,.06,0,0,0,po);box(M.iron,0,-.18,.092,.24,.091,.11,0,0,0,po);
    }
    const item=add(d.id,"townNpc",d.title,0,1.18,0,.73,1.46,.68,0,g);
    item.action="Speak";item.text=d.quote;item.reply=d.answer;item.repeat=repeats[d.id];item.actor=d.id;
    if(d.role==="read"){item.target.position.y=1.17;item.approach=p=>p.x>x+.38&&Math.abs(p.z-z)<(p.x-x)*1.3;}
    const model=buildCastModel(g,d,[hips],idx+5);
    cast.set(d.id,{d,g,hips,torso,head,tail,arms,legs,face,item,model,idx,index:d.route.length===1?0:1,wait,dist:idx*.13,v:0,notice:0,cool:0,detour:null,stuck:0});
  }
  // An anvil and a shallow work table give the hammering routine a physical target.
  const {x:sx,z:sz}=repairAnvil,sy=ground(sx,sz);
  cyl(M.wood,sx,sy+.33,sz,.63,.68,.60);box(M.iron,sx,sy+.74,sz,.70,.16,.32);
  put(B.tip,M.iron,sx+.43,sy+.75,sz,.29,.43,.30,0,-Math.PI/2);
  solid(sx,sz,.91,.63,.85);
  const turnTo=(a,x,z,dt)=>{
    const yaw=Math.atan2(x-a.g.position.x,z-a.g.position.z);
    a.g.rotation.y+=T.MathUtils.clamp(angle(a.g.rotation.y,yaw),-dt*2.42,dt*2.42);
    return Math.abs(angle(a.g.rotation.y,yaw));
  };
  function clearLine(x,z,tx,tz){
    const count=Math.ceil(Math.hypot(tx-x,tz-z)/.24);
    for(let i=1;i<=count;i++){
      const nx=T.MathUtils.lerp(x,tx,i/count),nz=T.MathUtils.lerp(z,tz,i/count);
      if(blocked(nx,nz,ground(nx,nz),.28))return false;
    }
    return true;
  }
  function detour(a,target,p){
    const {x,z}=a.g.position,heading=Math.atan2(target[0]-x,target[1]-z);
    let best=null,cost=Infinity;
    for(const offset of [1,-1,1.54,-1.54,2.05,-2.05])for(const span of [1.35,2.35,3.45]){
      const nx=x+Math.sin(heading+offset)*span,nz=z+Math.cos(heading+offset)*span;
      if(Math.hypot(nx-p.x,nz-p.z)<.9||!clearLine(x,z,nx,nz))continue;
      const value=span*.62+Math.hypot(nx-target[0],nz-target[1])+(clearLine(nx,nz,target[0],target[1])?0:6);
      if(value<cost){best=[nx,nz];cost=value;}
    }
    return best;
  }
  const actors=[...cast.values()];
  function step(dt,t,p,mode,reduce,wind,quality,conversation,world){
    const running=mode==="walk"||mode==="seated";
    for(const a of cast.values()){
      const {g,d,idx}=a, pos=g.position,dist=Math.hypot(pos.x-p.x,pos.z-p.z);
      g.visible=dist<(quality==="low"?38:60);
      if(dist>69)continue;
      const engaged=conversation===d.id;
      const nextRoutine=townRoutine(d.id,world);
      if(!engaged&&nextRoutine.mode!==a.routine?.mode){
        if(nextRoutine.stop!==null)a.index=nextRoutine.stop;
        else if(a.routine?.stop!==null&&d.route.length>1)a.index=(a.index+1)%d.route.length;
        a.detour=null;a.stuck=0;a.wait=0;
      }
      if(!engaged||!a.routine)a.routine=nextRoutine;
      a.item.routine=a.routine;
      const settled=a.routine.stop!==null&&Math.hypot(d.route[a.routine.stop][0]-pos.x,d.route[a.routine.stop][1]-pos.z)<.20;
      if(settled)a.wait=.65;
      let moving=false,target=a.detour||a.d.route[a.index];
      if(!reduce&&running&&dist<3.4&&dist>1.0&&a.cool<=0&&d.role!=="read"){a.notice=.9;a.cool=7.5+idx*.35;}
      a.cool-=dt;a.notice=Math.max(0,a.notice-dt);
      if(engaged){a.v=0;if(d.role!=="read")turnTo(a,p.x,p.z,dt);}
      else if(a.wait>0){if(running)a.wait-=dt;}
      else if(running&&d.route.length>1){
        const remain=Math.hypot(target[0]-pos.x,target[1]-pos.z);
        if(remain<.19){if(a.detour)a.detour=null;else{a.wait=target[2];if(a.routine.stop===null)a.index=(a.index+1)%d.route.length;}a.stuck=0;}
        else if(!a.notice||dist>1.65){
          const err=turnTo(a,target[0],target[1],dt);
          const pace=err<.99?d.speed*Math.min(1,remain/.49)*Math.max(.3,Math.cos(err)):0;
          a.v=damp(a.v,pace,pace>0?5.5:11,dt);
          const f=Math.min(remain,a.v*dt);
          const nx=pos.x+Math.sin(g.rotation.y)*f,nz=pos.z+Math.cos(g.rotation.y)*f;
          const nextDist=Math.hypot(nx-p.x,nz-p.z);
          const occupied=(x,z)=>actors.some(b=>b!==a&&Math.hypot(x-b.g.position.x,z-b.g.position.z)<.63&&
            Math.hypot(x-b.g.position.x,z-b.g.position.z)<Math.hypot(pos.x-b.g.position.x,pos.z-b.g.position.z));
          if(f>.0001&&(nextDist>.63||nextDist>dist)&&!blocked(nx,nz,ground(nx,nz),.25)&&!occupied(nx,nz)){
            pos.x=nx;pos.z=nz;a.dist+=f;moving=true;a.stuck=0;
          }else if(f>.003){
            a.stuck+=dt;
            if(a.stuck>.36){a.detour=detour(a,a.d.route[a.index],p);a.stuck=0;if(!a.detour){a.wait=.65;}}
          }
        }
      }
      if(!moving)a.v=damp(a.v,0,12,dt);
      if(!engaged&&!moving&&a.wait>0&&d.role!=="read"){
        const companion=d.partner&&cast.get(d.partner);
        if(d.role==="water")turnTo(a,pos.x,25,dt);
        if(d.role==="smith")turnTo(a,sx,sz,dt);
        if(companion&&Math.hypot(companion.g.position.x-pos.x,companion.g.position.z-pos.z)<3.4)
          turnTo(a,companion.g.position.x,companion.g.position.z,dt);
        else if(d.face!==undefined&&d.role!=="water"&&d.role!=="smith")g.rotation.y+=angle(g.rotation.y,d.face)*Math.min(1,dt*1.8);
      }
      pos.y=ground(pos.x,pos.z);
      if(!g.visible)continue;
      const v=Math.min(1,a.v/.98),cycle=a.dist/(.66*d.size),breath=reduce?0:Math.sin(t*1.86+idx),idle=reduce?0:Math.sin(t*.84+idx*1.7);
      const crouch=d.role==="read"?1:0,h=.745-.298*crouch-.014*Math.cos(cycle*TAU*2)*v;
      a.hips.position.y=h;
      a.torso.rotation.set(.06*v+.19*crouch,.065*Math.sin(cycle*TAU)*v,.019*breath);
      const playerYaw=Math.atan2(p.x-pos.x,p.z-pos.z);
      const headTarget=engaged||a.notice>.05&&dist<3.45&&Math.abs(angle(g.rotation.y,playerYaw))<1.6?T.MathUtils.clamp(angle(g.rotation.y,playerYaw),-.70,.70):idle*.22;
      a.head.rotation.y=damp(a.head.rotation.y,headTarget,6,dt);
      a.head.rotation.x=(d.role==="read"?.30:0)+breath*.034;
      const chatting=d.role==="social"&&a.wait>0&&a.routine.mode==="day"&&Math.sin(t*.60+idx*Math.PI)>.86;
      a.model.step(dt,t,{moving:moving?a.v:0,engaged,gaze:headTarget,pitch:engaged&&d.role==="read"?-.15:0,dist,quality,reduce,
        chatting:running&&chatting,activity:running&&a.wait>0&&!moving&&a.routine.mode==="day"?d.role:null});
      if(a.model.state.loaded)continue;
      a.face.update(dt,t,{dist,engaged:dist<3.1&&Math.abs(angle(g.rotation.y,playerYaw))<1.45||chatting,
        talking:engaged||chatting,effort:d.role==="smith"&&a.wait>0?.66:0,
        reading:d.role==="read"&&dist>2.2,glance:headTarget*.85,reduce,quality});
      a.tail.rotation.x=-.18-v*.12+Math.sin(t*5+idx)*wind*.13*(reduce?0:1);
      a.tail.rotation.z=Math.sin(t*3.1+idx)*wind*.13*(reduce?0:1);
      for(const [j,leg] of a.legs.entries()){
        const phase=(cycle+j*.5)%1,stance=.61;
        const q=(phase-stance)/(1-stance),smooth=q*q*(3-2*q);
        const stepSize=.66*stance,vz=phase<stance?stepSize*(.5-phase/stance):stepSize*(smooth-.5);
        const forward=v*vz+crouch*.38, lift=(phase<stance?0:Math.sin(q*Math.PI)*.145)*v;
        const gx=pos.x+Math.sin(g.rotation.y)*forward*d.size,gz=pos.z+Math.cos(g.rotation.y)*forward*d.size;
        const down=h-.052-lift-(ground(gx,gz)-pos.y)/d.size,len=.347;
        const knee=2*Math.acos(Math.min(.997,Math.hypot(forward,down)/(len*2)));
        leg.hip.rotation.x=-Math.atan2(forward,down)-knee/2;leg.knee.rotation.x=knee;leg.foot.rotation.x=-leg.hip.rotation.x-knee;
      }
      for(const [j,arm] of a.arms.entries()){
        const s=j?1:-1,working=a.wait>0&&!moving&&!a.notice&&a.routine.mode==="day",gesture=(1+breath)*.5;
        let shoulder=Math.cos(cycle*TAU+j*Math.PI)*.32*v,elbow=-.19,z=s*.10;
        if(d.role==="carry"&&j){shoulder=-.23;elbow=-.75;}
        if(d.role==="read"){shoulder=-.43+s*.12;elbow=-1.06;z*=.56;}
        if(d.role==="sell"&&working&&j){shoulder=-.40-.70*gesture;elbow=-.52-.30*gesture;}
        if(d.role==="water"&&working&&j){shoulder=-.46-.41*gesture;elbow=-.77-.34*gesture;}
        if(d.role==="smith"&&working&&j){shoulder=-.73-1.44*Math.pow((1+Math.sin(t*4.9))*.5,3);elbow=-.47-.71*gesture;}
        if(d.role==="social"&&working&&j&&Math.sin(t*.51+idx*2)>.30){shoulder=-.52-.55*gesture;elbow=-.68;z=-.33;}
        if(a.notice>.24&&j&&d.role!=="carry"){shoulder=-1.14;elbow=-.94;z=-(.45+.12*breath);}
        arm.shoulder.rotation.x=damp(arm.shoulder.rotation.x,shoulder,11,dt);
        arm.shoulder.rotation.z=damp(arm.shoulder.rotation.z,z,9,dt);
        arm.elbow.rotation.x=damp(arm.elbow.rotation.x,elbow,11,dt);
      }
    }
  }
  return {cast,step,
    occupied:(x,z,r)=>actors.some(a=>Math.hypot(x-a.g.position.x,z-a.g.position.z)<r),
    blocked:(x,z,y)=>y<1.5&&actors.some(a=>Math.hypot(x-a.g.position.x,z-a.g.position.z)<.53)};
}
