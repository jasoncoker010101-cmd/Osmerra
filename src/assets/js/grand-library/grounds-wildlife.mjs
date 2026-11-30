import * as T from "three";
import {damp} from "./animation.mjs";
import {detailParts} from "./character-detail.mjs";
import {ground} from "./grounds-plan.mjs";

export const dogRoute=[[1.5,23.4,2.8,"sniff"],[1.85,28.8,1.2,"listen"],[.8,35.5,2.1,"sniff"],
  [2.25,43.2,2.2,"alert"],[.9,38,1.1,"listen"],[1.25,31,0,"trot"],[.65,25.8,0,"trot"]];
const turn=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
const tau=Math.PI*2;
export function wildlife(B,M,{add,blocked}){
  const {group,cyl,orb,put}=B;
  const brown="#9c623d",dark="#573e32",light="#ce935b",white="#e4c6a2",black="#271e1d";
  const [sx,sz]=dogRoute[0],dog=group(sx,ground(sx,sz),sz,-2.8),body=group(0,.44,0,0,dog);
  detailParts(body,[
    [brown,0,.003,-.073,.317,.354,.580],[light,0,.023,.16,.333,.410,.360,0,.27],[dark,0,.133,-.093,.277,.166,.492],
    [light,0,-.014,-.258,.285,.307,.295],[white,0,-.092,.247,.228,.246,.169,0,.25],
    ["#996541",0,.127,.285,.209,.209,.207],[white,0,.046,.299,.138,.164,.138],
    ["#386464",0,.144,.276,.225,.221,.062,0,.27],["#bb9d62",0,.032,.303,.055,.058,.025]
  ]).castShadow=true;
  const head=group(0,.185,.275,0,body),jaw=group(0,-.032,.14,0,head);
  detailParts(head,[[brown,0,.032,.035,.240,.250,.279],[light,0,-.008,.136,.202,.152,.233],
    [white,0,-.012,.201,.148,.109,.134],[black,0,.012,.260,.094,.069,.056],["#513e34",0,.029,.276,.046,.018,.020],
    [white,.006,.121,.141,.030,.066,.045],[light,.004,.102,.094,.046,.117,.055],
    ...[-1,1].flatMap(s=>[[dark,s*.083,.057,.131,.065,.050,.067],[black,s*.098,.049,.153,.040,.035,.035],
      ["#c59a64",s*.102,.052,.163,.017,.017,.017],["#f8e6b9",s*.099,.060,.170,.008,.010,.009],
      [white,s*.057,-.035,.171,.078,.086,.073]])]);
  detailParts(jaw,[[dark,0,-.026,.065,.142,.064,.154],[white,0,-.044,.070,.125,.039,.140],["#bb766c",0,-.006,.108,.069,.017,.082]]);
  const ears=[-1,1].map(s=>{
    const o=group(s*.094,.109,.014,0,head);o.rotation.z=-s*.42;
    detailParts(o,[[dark,s*.031,-.029,-.012,.101,.212,.065,-s*.49],[brown,s*.047,-.016,-.014,.070,.174,.060,-s*.57],
      ["#ad795f",s*.062,-.048,.009,.046,.115,.025,-s*.39]]);return o;
  });
  const tail=group(0,.102,-.354,0,body),tip=group(0,.08,-.16,0,tail);
  detailParts(tail,[[brown,0,.038,-.086,.095,.090,.238,0,.35],[light,0,.064,-.106,.079,.076,.204,0,.37]]);
  detailParts(tip,[[dark,0,.036,-.064,.075,.080,.165,0,.46],[white,0,.062,-.116,.045,.060,.091,0,.51]]);
  const legs=[];
  for(const end of [-1,1])for(const s of [-1,1]){
    const hip=group(s*.106,-.096,end===1?.177:-.247,0,body),knee=group(0,-.174,0,0,hip);
    detailParts(hip,[[end===1?light:brown,0,-.065,0,end===1?.100:.131,.230,.113,0,-end*.12]]);
    detailParts(knee,[[white,0,-.079,.005,.069,.179,.070],[white,0,-.147,.034,.092,.056,.117],
      [dark,0,-.153,.080,.036,.029,.018]]);legs.push({hip,knee,end,s});
  }
  const dogTarget=add("garden-dog","dog","A garden dog",0,.39,0,.78,.74,1.05,0,dog);
  dogTarget.action="Call the dog";
  let index=1,rest=2.8,style="sniff",traveled=0,speed=0,bark=0,serial=0,cool=0,greet=0,queued=0;
  const pos=dog.position;
  function call(){if(cool<.3){greet=2.25;cool=6;queued=.31;}}
  function dogStep(dt,t,p,mode,reduce){
    const distance=Math.hypot(pos.x-p.x,pos.z-p.z);
    dog.visible=distance<49;
    if(mode!=="walk"&&mode!=="seated")return;
    cool=Math.max(0,cool-dt);bark=Math.max(0,bark-dt);greet=Math.max(0,greet-dt);
    if(queued>0){queued-=dt;if(queued<=0){serial++;bark=.3;}}
    const [x,z,wait,next]=dogRoute[index],dist=Math.hypot(x-pos.x,z-pos.z);
    const heading=greet>0?Math.atan2(p.x-pos.x,p.z-pos.z):Math.atan2(x-pos.x,z-pos.z);
    if(rest>0)rest=Math.max(0,rest-dt);
    const moving=rest<=0&&greet<=0;
    if(moving||greet>0)dog.rotation.y+=T.MathUtils.clamp(turn(dog.rotation.y,heading),-dt*3.7,dt*3.7);
    const canMove=moving&&dist>.16&&Math.abs(turn(dog.rotation.y,heading))<.76;
    const gallop=index===2||index===3||index===4;
    speed=damp(speed,canMove?(gallop?2.65:1.25)*Math.min(1,dist/.5):0,canMove?5.2:12,dt);
    const inc=Math.min(dist,speed*dt);
    if(canMove&&inc>.00001){
      const nx=pos.x+Math.sin(dog.rotation.y)*inc,nz=pos.z+Math.cos(dog.rotation.y)*inc;
      if(blocked(nx,nz)||Math.hypot(nx-p.x,nz-p.z)<.68){
        speed=0;
        if(distance>.9){index=(index+1)%dogRoute.length;rest=.6;style="listen";}
      }else{pos.x=nx;pos.z=nz;traveled+=inc;pos.y=ground(nx,nz);}
    }
    if(moving&&dist<=.16){
      index=(index+1)%dogRoute.length;rest=wait;style=next;
      if(style==="alert"&&distance<23&&cool<=0){serial++;bark=.32;cool=8;queued=.42;}
    }
    if(!dog.visible)return;
    const run=Math.min(1,speed/2.4),pace=Math.min(1,speed/1.2),cycle=traveled*10.8;
    const sniff=rest>0&&style==="sniff"&&greet<=0?.88:0;
    const barkPose=bark>0?Math.sin(Math.PI*bark/.32):0;
    body.position.y=.442+Math.abs(Math.sin(cycle))*.034*run;
    body.rotation.x=.081*Math.sin(cycle)*run;
    head.rotation.x=damp(head.rotation.x,sniff-.24*barkPose+(reduce?0:.057*Math.sin(t*(sniff?7:2))),9,dt);
    head.rotation.y=damp(head.rotation.y,greet>0?turn(dog.rotation.y,heading)*.35:sniff>0&&!reduce?Math.sin(t*2.8)*.21:0,9,dt);
    jaw.rotation.x=damp(jaw.rotation.x,barkPose*.62+.14*run,22,dt);
    tail.rotation.y=reduce?0:Math.sin(t*(greet?16:7))*((greet>0?.68:.36)+run*.10);
    tip.rotation.y=reduce?0:.32*Math.sin(t*(greet?16:7)-.86);
    ears.forEach((e,i)=>{e.rotation.x=(reduce?0:Math.sin(cycle+i*.4)*.31*pace)-barkPose*.32;});
    for(const {hip,knee,end,s} of legs){
      const phase=cycle+(s*end===1?0:Math.PI)+(gallop?end*.34:0),v=Math.sin(phase);
      hip.rotation.x=v*.65*pace;
      knee.rotation.x=(end===1?1:-1)*Math.max(0,Math.cos(phase))*.61*pace;
    }
  }
  // A water dish and the worn area around it tell you why the dog comes back.
  const bx=2.25,bz=24.21,by=ground(bx,bz),dirt=M.m("#736446"),blue=M.m("#657c72");
  orb(dirt,bx,by-.007,bz,.87,.074,.61,0,0,0,{small:true,shadow:false});
  cyl(blue,bx,by+.065,bz,.32,.086,.31,0,0,0,{small:true});
  cyl(M.water,bx,by+.11,bz,.260,.016,.250,0,0,0,{parent:B.group(0,0,0),shadow:false});
  put(B.ring,M.brass,bx,by+.112,bz,.305,.298,.30,0,0,Math.PI/2,{small:true,shadow:false});
  for(let i=0;i<5;i++){
    const x=bx-.31-i*.18,z=bz+.19+(i%2)*.13,y=ground(x,z);
    orb(dirt,x,y+.012,z,.083,.014,.079,0,0,0,{small:true,shadow:false});
    for(let j=0;j<3;j++)orb(dirt,x+(j-1)*.026,y+.013,z-.039-Math.sin(j)*.012,.024,.012,.029,0,0,0,{small:true,shadow:false});
  }
  const flock=[];
  for(let i=0;i<6;i++){
    const g=group(0,0,0),wings=[],color=i%2?"#77756f":"#504f4b";
    detailParts(g,[[color,0,0,0,.10,.09,.27],["#a6a095",0,.028,.116,.069,.072,.074],[color,0,-.02,-.138,.122,.037,.217,0,-.18]]);
    for(const s of [-1,1]){
      const wing=group(s*.041,.013,0,0,g);
      detailParts(wing,[[color,s*.105,0,-.025,.269,.033,.132,0,0,s*.2],
        ["#3d413e",s*.234,-.008,-.059,.091,.025,.088,0,0,s*.27]]);wings.push([wing,s]);
    }
    flock.push([g,wings]);
  }
  const insects=[];
  for(const [i,[x,z]] of [[-10,25],[10,24],[-11,40],[22,36],[9.3,67.5]].entries()){
    const g=group(x,0,z),wings=[];
    detailParts(g,[["#373023",0,0,0,.016,.018,.084]]);
    for(const s of [-1,1]){
      const wing=group(0,0,0,0,g);
      detailParts(wing,[[i%2?"#dfb45f":"#cf986e",s*.034,.003,.015,.071,.008,.060,0,0,s*.34],
        ["#eee2a9",s*.048,.006,.022,.035,.008,.020],["#8d6b4a",s*.024,0,-.020,.045,.008,.041]]);wings.push([wing,s]);
    }
    insects.push({g,wings,x,z,i});
  }
  function step(dt,t,p,mode,reduce,wind,quality,world={daylight:1,rain:0}){
    dogStep(dt,t,p,mode,reduce);
    for(const [i,[g,wings]] of flock.entries()){
      g.visible=!reduce&&(quality!=="low"||i<3)&&world.daylight>.22+i*.09&&world.rain<.67-i*.065;
      if(!g.visible)continue;
      const phase=t*.148+i*.058,spread=14-i*.30,x=-3+spread*Math.cos(phase)+(i%2)*.74,z=42+18*Math.sin(phase)-i*.72;
      g.position.set(x,9.4+Math.sin(phase*2+i)*.48+i*.18,z);
      g.rotation.set(.05*Math.sin(phase*2),Math.atan2(-spread*Math.sin(phase),18*Math.cos(phase)),.11);
      const flap=.19+.53*Math.sin(t*(6.5+i*.11)+i*1.44)*(.34+.66*Math.pow(Math.sin(t*.83+i),2));
      for(const [w,s] of wings)w.rotation.z=s*flap;
    }
    for(const {g,wings,x,z,i} of insects){
      g.visible=!reduce&&world.daylight>.53+i*.07&&world.rain<.22+i*.042&&Math.hypot(x-p.x,z-p.z)<(quality==="low"?9:17);
      if(!g.visible)continue;
      const a=t*(.71+i*.1)+i*2.9,b=t*.81+i;
      g.position.set(x+Math.cos(a)*(.73+i*.1)+wind*.15,ground(x,z)+1.03+.22*Math.sin(t*1.8+i),z+Math.sin(b)*.77);
      g.rotation.y=Math.atan2(-Math.sin(a),Math.cos(b));g.rotation.x=.18*Math.sin(t*2+i);
      for(const [w,s] of wings)w.rotation.z=s*(.13+.87*Math.sin(t*(17.7+i)+i*.4));
    }
  }
  return {step,call,dog, sound:()=>[pos.x,pos.z,serial,bark],
    state:()=>({dog:[pos.x,pos.z,speed,traveled,serial,greet],wildlife:[flock.filter(([g])=>g.visible).length,insects.filter(i=>i.g.visible).length]})};
}
