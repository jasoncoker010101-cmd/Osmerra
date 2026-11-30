import * as T from "three";
import {damp} from "./animation.mjs";
import {canStep} from "./plan.mjs";
import {makeFace,costume} from "./character-detail.mjs";
import {buildCastModel} from "./cast-models.mjs";

export const cast={
  librarian:{title:"Head Librarian",tone:"#584058",skin:"#c18a66",hair:"#b6aca3",location:"Reception",x:6,z:10.45,yaw:Math.PI,scale:1},
  archivist:{title:"Archivist",tone:"#3b544c",skin:"#a47755",hair:"#242022",location:"Unanswered Archive",x:15.55,z:-.95,yaw:-.9,scale:.95},
  cartographer:{title:"Cartographer",tone:"#536777",skin:"#bf9577",hair:"#5d4033",location:"West map table",x:-12.87,z:-4.81,yaw:.20,scale:1.02},
  scholar:{title:"Wandering Scholar",tone:"#6b4531",skin:"#77503a",hair:"#282323",location:"Central reading aisle",x:4.05,z:8,yaw:Math.PI,scale:1.04},
  researcher:{title:"Junior Researcher",tone:"#526240",skin:"#d5a17c",hair:"#553122",location:"East reading desks",x:6,z:-3.4,yaw:0,scale:.92}
};
export const route=[[4.05,8],[3.95,4.03],[4.65,1.52],[4.53,-2.5],[3.45,1.8],[3.4,5.15]];
export const archiveZone=(x,y,z)=>y<1&&x>11.55&&z<=.4&&z>-5.4;
export const archiveClearance=[
  [16.47,-2.95,1.12,3.76,0,2.74],
  [14.05,-3.55,1.52,.78,0,.91],
  [14.65,-5.22,4.25,.16,0,2.4]
];
export const screenBarrier=[16.80,6.86,2.05,.18,4.20,6.23];

export function buildLife(scene,W,M,colliders,effects){
  const {group,place,box,sign}=W;
  const targets=effects.links, agents=new Map(), animations=[];
  const hidden=new T.MeshBasicMaterial({visible:false});
  function hit(type,id,x,y,z,w,h,d,parent){
    const target=new T.Mesh(new T.BoxGeometry(w,h,d),hidden);target.position.set(x,y,z);
    (parent||scene).add(target);const entry={type,id,target};targets.push(entry);return entry;
  }
  const coats=new T.CylinderGeometry(.49,.66,1,10), lowSphere=new T.SphereGeometry(.5,12,8);
  function actor(id,d){
    const g=group(d.x,0,d.z,d.yaw);g.scale.setScalar(d.scale);
    const visualStart=g.children.length;
    const torso=group(0,1.03,0,0,g),head=group(0,.455,0,0,torso);
    const coat=M.mat(d.tone),skin=M.mat(d.skin),trim=M.brass,index=agents.size;
    const ell=(m,x,y,z,w,h,b,p)=>{
      const mesh=new T.Mesh(lowSphere,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,b);p.add(mesh);return mesh;
    };
    const garment=new T.Mesh(coats,coat);garment.scale.set(.42,.63,.32);garment.position.y=-.05;torso.add(garment);
    box(M.dark,0,-.21,0,.443,.055,.345,0,0,0,torso);
    box(trim,0,-.21,.18,.07,.044,.015,0,0,0,torso);
    box(M.paper,0,.224,.088,.146,.095,.11,0,0,.28,torso);
    const face=makeFace(head,{...d,id,index,offset:.053,style:["beard","bun","crop","wrap","braid"][index]});
    costume(torso,{tone:d.tone,variant:index,inside:true});
    const arms=[],legs=[];
    for(const s of [-1,1]){
      const a=group(s*.228,.158,0,0,torso);a.rotation.z=s*.13;
      ell(coat,0,-.116,0,.139,.33,.151,a);
      const elbow=group(0,-.235,0,0,a);
      ell(coat,0,-.099,0,.118,.246,.119,elbow);ell(skin,0,-.218,.003,.082,.11,.081,elbow);
      arms.push({a,elbow});
      const l=group(s*.114,.722,0,0,g),shin=group(0,-.337,0,0,l);
      ell(M.dark,0,-.167,0,.144,.376,.143,l);
      ell(coat,0,-.148,0,.124,.326,.125,shin);
      ell(M.dark,0,-.314,.055,.139,.093,.228,shin);legs.push({l,shin});
    }
    const book=group(id==="scholar"?-.1:0,-.19,.272,0,torso);book.rotation.set(-.65,.13,-.14);
    box(id==="archivist"?M.paper:M.walnut,0,0,0,.25,.033,.174,0,0,0,book);
    box(id==="archivist"?M.trim:M.paper,0,.023,0,.228,.018,.16,0,0,0,book);
    const model=buildCastModel(g,{...d,id},g.children.slice(visualStart),index);
    const target=hit("npc",id,0,1.14,0,.70,1.27,.60,g);
    agents.set(id,{g,torso,head,face,legs,arms,book,target,model,pathIndex:1,wait:id==="scholar"?2:0,distance:0,pace:0});
  }
  for(const [id,d] of Object.entries(cast))actor(id,d);

  const [caseBounds,tableBounds,backBounds]=archiveClearance;
  colliders.push(...archiveClearance);
  const dark=M.mat("#2c2724",{roughness:.83}),green=M.mat("#313e39",{roughness:.79});
  // An open-front study with no floor step or concealed collision in its doorway.
  box(green,14.88,.010,-2.51,5.65,.018,5.34);
  for(const x of [12.15,17.59])box(M.brass,x,.022,-2.51,.041,.012,5.24);
  const archiveSign=sign({x:14.6,y:2.39,z:-5.10,angle:0},"THE UNANSWERED ARCHIVE",3.60,.34,"#2a3836");
  void archiveSign;
  box(dark,backBounds[0],1.2,backBounds[1],4.25,2.4,.16);
  for(const x of [12.58,13.93,15.28,16.64])box(M.oak,x,1.15,-5.12,.058,2.24,.04);
  box(green,14.62,1.52,-5.105,2.59,.95,.025);
  for(let i=0;i<4;i++){
    box(M.paper,13.75+i*.55,1.52+(i%2)*.14,-5.085,.37,.57-i*.045,.009,0,(i%2?.08:-.057));
    for(let j=0;j<3;j++)box(M.trim,13.75+i*.55,1.44+(i%2)*.14+j*.081,-5.077,.24,.008,.007);
  }
  const cabinet=group(caseBounds[0],0,caseBounds[1],-Math.PI/2);
  box(dark,0,1.295,-.38,3.70,2.59,.21,0,0,0,cabinet);
  for(const x of [-1.8,-.59,.59,1.8])box(M.walnut,x,1.29,.015,.095,2.58,.78,0,0,0,cabinet);
  for(const y of [.09,.67,1.41,2.52,2.65])box(M.walnut,0,y,.002,3.72,.12,.85,0,0,0,cabinet);
  for(let i=0;i<8;i++){
    const x=-1.66+i*.125;box(i%2?green:M.edge,x,1.69,.19,.098,.43-(i%3)*.035,.22,0,0,0,cabinet);
    box(M.brass,x,1.78,.305,.078,.014,.013,0,0,0,cabinet);
  }
  const plaque=sign({x:16.015,y:1.91,z:-2.65,angle:-Math.PI/2},"NORTHERN RIDGES · CONTOURS AWAITED",1.65,.155,"#303e39");
  void plaque;
  const trays=[];
  for(const [i,id] of ["ridge-card","unidentified-form","brass-bookmark"].entries()){
    const x=(i-1)*1.195, y=i===2?.405:1.065;
    const tray=group(x,y,.06,0,cabinet);
    box(!i?M.walnut:dark,0,-.119,-.04,1.06,.044,.62,0,0,0,tray);
    box(M.edge,0,-.01,.292,1.09,.216,.048,0,0,0,tray);
    for(const side of [-1,1])box(M.oak,side*.50,-.046,-.02,.039,.132,.60,0,0,0,tray);
    box(M.brass,0,.006,.329,.21,.037,.028,0,0,0,tray);
    box(i===2?M.brass:M.paper,0,-.077,.094,i===2?.19:.48,.022,i===2?.095:.23,0,0,0,tray);
    const item=hit("drawer",id,0,0,.328,1.02,.29,.16,tray);
    trays.push({item,tray});
    item.open=false;animations.push((dt,reduce)=>{tray.position.z=reduce?(item.open?.61:.06):damp(tray.position.z,item.open?.61:.06,10,dt);});
    item.clear=position=>position.x<caseBounds[0]-1.25||Math.abs(position.z-(caseBounds[1]+x))>.86;
  }
  const [tx,tz]=tableBounds;
  box(M.walnut,tx,.843,tz,1.51,.105,.77);
  for(const x of [-.63,.63])for(const z of [-.29,.29])box(M.edge,tx+x,.41,tz+z,.105,.82,.10);
  box(M.dark,tx,.78,tz,1.40,.13,.71);
  const tear=new T.Shape();
  tear.moveTo(-.20,-.155);
  for(const [x,z] of [[.12,-.155],[.20,-.10],[.149,-.058],[.20,-.019],[.173,.018],[.196,.045],[.142,.10],[.173,.155],[-.20,.155]])tear.lineTo(x,z);
  tear.closePath();
  const leaf=new T.Mesh(new T.ShapeGeometry(tear),M.paper);
  leaf.rotation.set(-Math.PI/2,0,.16);leaf.position.set(tx+.16,.909,tz+.05);scene.add(leaf);
  for(let i=0;i<5;i++)box(M.trim,tx+.113,.913,tz-.032+i*.043,.224-i*.014,.002,.005,.16);
  box(M.trim,tx-.32,.923,tz-.11,.18,.037,.29,-.13);
  hit("discovery","shattered-leaf",tx+.16,.97,tz+.04,.50,.21,.38);
  const light=new T.PointLight("#ffc981",0,3.0,2);light.position.set(tx-.52,1.28,tz-.12);scene.add(light);
  const glow=new T.MeshBasicMaterial({color:"#ffd08d"});
  const shade=M.mat("#596450",{roughness:.64});
  place("drum",M.brass,tx-.52,.926,tz-.12,.19,.041,.19);
  box(M.brass,tx-.52,1.055,tz-.12,.035,.24,.035);
  const hood=place("taper",shade,0,0,0,.255,.13,.255,0,0,0,group(tx-.52,1.215,tz-.12));
  const bulb=place("sphere",glow,0,0,0,.081,.075,.081,0,0,0,group(tx-.52,1.16,tz-.12));
  void hood;
  const lamp=hit("lamp","archive-lamp",tx-.52,1.14,tz-.12,.29,.41,.29);lamp.on=true;
  animations.push((dt,reduce)=>{light.intensity=reduce?(lamp.on?3.4:0):damp(light.intensity,lamp.on?3.4:0,12,dt);bulb.visible=light.intensity>.1;});
  hit("discovery","desk-message",-6.22,.96,5.93,.27,.14,.27);
  const seat=hit("seat","west-desk",-5.38,.91,6.83,.52,.66,.55);
  seat.pose={x:-5.38,z:6.85,y:1.15,yaw:0,pitch:-.21};
  let openDesk=null;
  const deskBook=group(-5.38,.925,5.56);deskBook.visible=false;
  box(green,0,0,0,.42,.027,.28,0,0,0,deskBook);
  for(const s of [-1,1])box(M.paper,s*.104,.028,0,.199,.012,.263,0,0,s*-.09,deskBook);
  // The hidden screen lifts into a fixed pelmet; the pocket remains above the
  // walking envelope throughout, and collision opens only at full head clearance.
  const screen=group(16.80,4.2,6.86);
  box(M.walnut,0,1.00,0,1.87,2,.125,0,0,0,screen);
  for(const s of [-1,1])box(M.edge,s*.47,.98,.071,.77,1.82,.05,0,0,0,screen);
  for(let i=0;i<9;i++){
    box(i%2?M.dark:M.oak,-.82+i*.197,1,.107,.133,1.66,.023,0,0,0,screen);
    box(M.brass,-.82+i*.197,1.63,.122,.055,.046,.018,0,0,0,screen);
  }
  for(const x of [15.82,17.76])box(M.dark,x,5.19,6.88,.11,1.98,.25);
  box(M.walnut,16.8,6.4,6.88,2.04,.35,.31);
  for(const z of [6.69,7.04]){
    box(M.dark,16.8,7.38,z,2.02,1.61,.061);
    box(M.edge,16.8,7.37,z+(z<6.9?-.048:.048),1.86,1.39,.035);
  }
  box(M.walnut,16.8,8.21,6.86,2.05,.12,.45);
  const latch=hit("screen","balcony-screen",17.4,5.49,6.68,.30,.36,.31);latch.open=false;
  const latchBack=hit("screen","balcony-screen-back",17.4,5.49,7.04,.30,.36,.31);
  latchBack.master=latch;
  for(const z of [6.70,7.02]){box(M.dark,17.4,5.49,z,.19,.25,.06);box(M.brass,17.4,5.49,z+(z<6.9?-.035:.035),.082,.126,.026);}
  animations.push((dt,reduce)=>{
    const goal=latch.open?6.18:4.2;
    screen.position.y=reduce?goal:damp(screen.position.y,goal,7,dt);
  });
  box(green,16.77,4.213,8.41,1.88,.02,2.15);
  box(M.walnut,17.46,4.75,8.77,.35,.12,1.15);
  box(M.dark,17.46,4.48,8.77,.27,.48,1.11);
  box(M.paper,17.43,4.842,8.76,.24,.025,.26,.17);
  place("gem",M.brass,17.4,4.9,8.72,.12,.06,.11);
  colliders.push([17.46,8.77,.38,1.16,4.2,4.86]);
  hit("discovery","balcony-token",17.39,4.92,8.72,.37,.25,.36);
  sign({x:17.67,y:5.59,z:8.69,angle:-Math.PI/2},"THE QUIET LANDING",1.16,.17,"#333a42");
  const direction=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  function step(dt,time,p,mode,reduce,quality,conversation){
    const running=mode==="walk"||mode==="seated";
    for(const f of animations)f(dt,reduce);
    for(const [id,a] of agents){
      const g=a.g, d=cast[id], near=Math.hypot(g.position.x-p.x,g.position.z-p.z);
      g.visible=(mode==="intro"||p.y<2||near<7)&&(quality!=="low"||near<18);
      const visitor=Math.atan2(p.x-g.position.x,p.z-g.position.z);
      const engaged=conversation===id;
      let heading=d.yaw, walking=0;
      if(id==="scholar"){
        const [x,z]=route[a.pathIndex],dist=Math.hypot(x-g.position.x,z-g.position.z);
        if(!engaged&&a.wait>0&&running&&near>.92)a.wait-=dt;
        if(!engaged&&running&&dist<.075&&a.wait<=0){a.pathIndex=(a.pathIndex+1)%route.length;a.wait=2.2;}
        const allow=!engaged&&running&&a.wait<=0&&near>1.08&&dist>.075;
        a.pace=damp(a.pace,allow?1:0,9,dt);
        heading=allow?Math.atan2(x-g.position.x,z-g.position.z):g.rotation.y;
        if(allow){
          const s=Math.min(dist,.88*dt*a.pace),nx=g.position.x+(x-g.position.x)*s/dist,nz=g.position.z+(z-g.position.z)*s/dist;
          if(canStep(nx,nz,0,colliders,true)===0&&Math.hypot(nx-p.x,nz-p.z)>.92){g.position.x=nx;g.position.z=nz;a.distance+=s;walking=a.pace;}
        }
      }
      if(engaged)heading=visitor;
      const turn=direction(g.rotation.y,heading);
      g.rotation.y+=T.MathUtils.clamp(turn*(1-Math.exp(-8*dt)),-2.8*dt,2.8*dt);
      const gaze=engaged||near<2.5?T.MathUtils.clamp(direction(g.rotation.y,visitor),-.68,.68):reduce?0:Math.sin(time*.56+d.x)*.18;
      if(g.visible)a.model.step(dt,time,{moving:walking*.88,engaged,gaze,pitch:0,dist:near,reduce,quality});
      if(a.model.state.loaded){g.updateMatrixWorld();continue;}
      const phase=a.distance*12;
      a.torso.position.y=1.03+(reduce?0:Math.sin(time*2.25)*.008+Math.abs(Math.sin(phase))*.019*walking);
      a.head.rotation.y=damp(a.head.rotation.y,near<2.5?T.MathUtils.clamp(direction(g.rotation.y,visitor),-.68,.68):reduce?0:Math.sin(time*.56+d.x)*.18,6,dt);
      a.head.rotation.x=damp(a.head.rotation.x,walking||near<2?.01:.15,7,dt);
      if(g.visible)a.face.update(dt,time,{dist:near,engaged:near<2.6&&Math.abs(direction(g.rotation.y,visitor))<1.25,
        talking:engaged,reading:id!=="librarian"&&near>2.8&&!walking,glance:a.head.rotation.y*.7,reduce,quality});
      for(let i=0;i<2;i++){
        const swing=Math.sin(phase+i*Math.PI)*walking;
        a.legs[i].l.rotation.x=swing*.46;a.legs[i].shin.rotation.x=Math.max(0,-swing)*.70;
        a.arms[i].a.rotation.x=-.36-swing*.18+(reduce?0:Math.sin(time*1.7+i)*.045);
        a.arms[i].elbow.rotation.x=-.86;
      }
      a.book.rotation.x=-.65+(reduce?0:Math.sin(time*1.7)*.038);
      g.updateMatrixWorld();
    }
  }
  function blocked(x,z,y){
    if(y<1){
      for(const {tray} of trays)if(tray.position.z>.08&&Math.abs(z-(caseBounds[1]+tray.position.x))<.80&&
        x>caseBounds[0]-tray.position.z-.62&&x<caseBounds[0]+.08)return true;
      return false;
    }
    return y>3.95&&screen.position.y<5.99&&Math.abs(x-16.80)<1.38&&Math.abs(z-6.86)<.30;
  }
  return {step,agents,blocked,screen,latch,light,
    desk(active){if(openDesk===active)return;openDesk=active;deskBook.visible=active;}};
}
