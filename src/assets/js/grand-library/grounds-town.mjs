import * as T from "three";
import {rng} from "./materials.mjs";
import {bakehouse,ground,pathDistance} from "./grounds-plan.mjs";
import {damp} from "./animation.mjs";

export function town(root,B,M,{add,solid,movers,sources,lantern}){
  const {box,cyl,orb,put,group,sign,link,ring}=B,r=rng(7262),cloths=[],smokes=[],doors=[];
  const tri=new T.ExtrudeGeometry(new T.Shape().moveTo(-.5,0).lineTo(.5,0).lineTo(0,1).lineTo(-.5,0),{depth:1,bevelEnabled:false});
  tri.translate(0,0,-.5);
  const brick=new T.Color(),shadowless={small:true,shadow:false};
  function fabric(x,y,z,w,h,ry,mat,vertical=false){
    const geo=new T.PlaneGeometry(w,h,16,7),g=group(x,y,z,ry),m=new T.Mesh(geo,mat);g.add(m);m.castShadow=true;
    cloths.push({m,geo,phase:r()*8,vertical,w,h});return g;
  }
  function roof(x,y,z,w,d,rise,mat,opt={}){
    const run=w*.53,ang=Math.atan2(rise,run),diag=Math.hypot(run,rise);
    put(tri,M.walls[0],x,y,z,w,rise,d);
    for(const s of [-1,1]){
      box(mat,x+s*run/2,y+rise/2+.06,z,diag+.20,.14,d+.66,0,-s*ang,0,opt);
      for(let k=1;k<=Math.ceil(d/.40);k++){
        const zz=z-d/2+(k-1)*.40;
        box(mat,x+s*run/2,y+rise/2+.13,zz,diag+.14,.04,.07,0,-s*ang,0,shadowless);
      }
      for(const zz of [z-d/2-.27,z+d/2+.27])box(M.dark,x+s*run/2,y+rise/2+.035,zz,diag+.24,.21,.13,0,-s*ang);
    }
    box(mat,x,y+rise+.10,z,.25,.17,d+.78);
  }
  function barrel(x,y,z,k=1){
    for(let i=0;i<12;i++){
      const a=Math.PI*i/6;
      box(i%3?M.wood:M.oak,x+.32*k*Math.cos(a),y+.44*k,z+.32*k*Math.sin(a),.18*k,.87*k,.065*k,-a+Math.PI/2,0,0,{small:true});
    }
    cyl(M.wood,x,y+.45*k,z,.624*k,.88*k,.624*k);
    for(const h of [.14,.69])cyl(M.iron,x,y+h*k,z,.73*k,.063*k,.73*k);
    cyl(M.oak,x,y+.874*k,z,.59*k,.05*k,.59*k);
  }
  function crate(x,y,z,w=.7){
    box(M.wood,x,y+w/2,z,w,w,w);
    for(const q of [-1,1]){
      box(M.oak,x,y+w/2,z+q*(w/2+.009),.92*w,.09*w,w*.021,0,.63*q,0,shadowless);
      for(const h of [.15,.85])box(M.oak,x,y+w*h,z+q*(w/2+.008),w,.086*w,.028,0,0,0,shadowless);
    }
  }
  function windowAt(x,y,z,w,h,side,flowers){
    box(M.dark,x,y,z,w+.22,h+.20,.17);
    box(M.glass,x,y,z+side*.091,w,h,.027);
    box(M.trim,x,y-h/2-.105,z+side*.080,w+.33,.10,.22);
    for(const xx of [-w*.48,0,w*.48])box(M.dark,x+xx,y,z+side*.12,.043,h+.04,.037,0,0,0,shadowless);
    for(const yy of [-h*.45,0,h*.45])box(M.dark,x,y+yy,z+side*.124,w+.054,.043,.03,0,0,0,shadowless);
    if(flowers){
      box(M.wood,x,y-h/2-.19,z+side*.27,w,.22,.36);
      for(let i=0;i<6;i++){
        const xx=x+((i+1)/7-.5)*w,zz=z+side*(.30+r()*.11);
        orb(M.hedge,xx,y-h/2-.033,zz,.23,.25,.20,0,0,0,shadowless);
        orb(M.petals[i%5],xx,y-h/2+.085,zz,.12,.095,.11,0,0,0,shadowless);
      }
    }
  }
  function house({x,z,w,d,h,style,front=-1,name,interior=false,smoke=false,awning=false}){
    const y=ground(x,z),frontZ=z+front*d/2;
    const wall=M.walls[style%5],top=M.roof[style%4],doorMat=M.cloth[style%4],rise=1.45+(style%4)*.43,doorW=interior?2.18:1.25,doorH=2.24;
    const roofTop=y+h;
    if(interior){
      box(M.dark,x,y+.04,z,w-.17,.08,d-.23);
      for(let i=0;i<29;i++)box(i%4?M.oak:M.wood,x-w/2+.22+i*.258,y+.083,z,.250,.023,d-.28,0,0,0,shadowless);
      for(let i=0;i<5;i++)box(M.wood,x,y+3.27,z-d*.45+i*d*.215,w-.22,.22,.14);
      box(M.dark,x,y+3.42,z,w-.27,.15,d-.21);
      const part=(w-doorW)/2;
      for(const s of [-1,1]){
        const xx=x+s*(doorW/2+part/2);
        box(wall,xx,y+h/2,frontZ,part,h,.33);
        solid(xx,frontZ,part,.31,h,0,y-.12);
        box(wall,x+s*(w/2-.10),y+h/2,z,.29,h,d);
        solid(x+s*(w/2-.10),z,.33,d,h,0,y-.12);
        box(M.rock,xx,y+.23,frontZ,part,.49,.39);
        box(M.rock,x+s*(w/2-.10),y+.23,z,.35,.49,d);
      }
      box(wall,x,y+h/2,z-front*d/2,w,h,.33);
      solid(x,z-front*d/2,w,.35,h,0,y-.12);
      box(wall,x,y+(doorH+h)/2,frontZ,doorW,h-doorH,.33);
      // The shallow foundation is interrupted across the walking threshold.
      box(M.oak,x,y+.065,frontZ,doorW,.132,.47);
      const pivot=group(x-doorW/2,y+.11,frontZ+front*.16);
      box(doorMat,doorW/2,doorH/2-.035,0,doorW-.08,doorH-.065,.14,0,0,0,{parent:pivot});
      for(let i=1;i<8;i++)box(M.wood,i*doorW/8,doorH/2-.04,.076,.022,doorH-.13,.023,0,0,0,{parent:pivot});
      for(const h of [.35,1.72])box(M.iron,doorW*.48,h,-.095,doorW-.23,.073,.049,0,0,0,{parent:pivot});
      orb(M.brass,doorW-.27,1.09,-.12,.105,.105,.11,0,0,0,{parent:pivot});
      const item=add("bakehouse-door","gate","Bakehouse door",x,y+1.23,frontZ,doorW-.20,2.19,.19);
      item.open=false;item.action=()=>item.open?"Close door":"Open door";
      let angle=0;
      item.toggle=p=>{if(item.open&&Math.abs(p.x-x)<1.5&&Math.abs(p.z-frontZ)<2.5)return false;item.open=!item.open;return true;};
      movers.push((dt,t,wind,reduce)=>{angle=reduce?+item.open:damp(angle,+item.open,4.8,dt);pivot.rotation.y=-1.57*angle;});
      doors.push({item,angle:()=>angle,z:frontZ,x,blocked(px,pz){
        if(angle<.78&&Math.abs(px-x)<1.13&&Math.abs(pz-frontZ)<.37)return true;
        const lx=px-(x-doorW/2),lz=pz-(frontZ+front*.16),vx=Math.cos(angle*1.57)*doorW,vz=Math.sin(angle*1.57)*doorW;
        const t=Math.max(0,Math.min(1,(lx*vx+lz*vz)/(doorW*doorW)));return Math.hypot(lx-t*vx,lz-t*vz)<.34;
      }});
      box(M.wood,x+1.95,y+.46,z+.20,1.52,.92,2.7);
      box(M.oak,x+1.95,y+.96,z+.20,1.67,.14,2.82);
      solid(x+1.95,z+.20,1.65,2.77,.99);
      for(let i=0;i<10;i++)orb(M.oak,x+1.61+(i%2)*.37,y+1.10,z-.87+i*.23,.33,.17,.22,r());
      for(let i=0;i<4;i++)box(M.wood,x-2.42,y+1.2+i*.45,z+.69,.50,.075,2.46);
      for(let i=0;i<10;i++){
        const xx=x-2.43,zz=z-.34+(i%5)*.43,yy=y+1.34+Math.floor(i/5)*.45;
        cyl(i%3?M.rock:M.oak,xx,yy,zz,.18,.22+(i%3)*.04,.18);
      }
      barrel(x-2.36,y,z+2.5,.79);
      const ovenZ=z+d/2-.70,ovenX=x+.7;
      box(M.rock,ovenX,y+.79,ovenZ,2.75,1.59,1.24);
      box(M.dark,ovenX,y+.78,ovenZ-.64,1.62,.53,.11);
      for(let i=0;i<13;i++){
        const angle=i*Math.PI/12;
        box(i%3?M.stone:M.rock,ovenX+.83*Math.cos(angle),y+.80+.68*Math.sin(angle),ovenZ-.67,.24,.23,.28,0,angle-Math.PI/2);
      }
      box(M.dark,ovenX,y+1.06,ovenZ-.622,1.27,.30,.12);
      box(M.glass,ovenX,y+.65,ovenZ-.72,1.12,.05,.04);
      solid(ovenX,ovenZ,2.70,1.27,1.60);
      const sconce=new T.PointLight("#ffc48a",14,6,2);
      sconce.position.set(ovenX,y+2.28,ovenZ-.67);root.add(sconce);
      movers.push((dt,t,wind,reduce,p)=>{sconce.visible=Math.hypot(p.x-x,p.z-z)<7;sconce.intensity=reduce?14:13.5+Math.sin(t*5.6)*1.2;});
      const bread=add("bakers-loaf","inspect","Cooling loaves",x+1.22,y+1.08,z-.2,.47,.46,1.81);
      bread.text="The crusts are dusted with flour. One loaf has been scored into the shape of an open book.";
      add("bakers-note","outdoorSecret","A flour-smudged note",x-2.15,y+1.68,z+1.42,.29,.31,.34);
      box(M.trim,x-2.44,y+1.66,z+1.42,.12,.17,.26,.11);
    }else{
      box(M.rock,x,y+.29,z,w+.12,.63,d+.10);
      box(wall,x,y+h/2,z,w,h,d);
      solid(x,z,w,d,h);
      box(M.dark,x,y+1.09,frontZ+front*.05,1.55,2.25,.22);
      box(doorMat,x,y+1.07,frontZ+front*.177,doorW,2.05,.045);
      for(let i=0;i<5;i++)box(M.wood,x-.5+i*.25,y+1.08,frontZ+front*.211,.025,2.01,.018,0,0,0,shadowless);
      orb(M.brass,x+.45,y+1.08,frontZ+front*.23,.095,.095,.09);
    }
    box(M.dark,x,roofTop-.15,frontZ,w+.14,.21,.36);
    box(M.wood,x,y+2.59,frontZ,w+.12,.19,.35);
    for(const s of [-1,1]){
      const xx=x+s*(w/2-.13);
      box(M.dark,xx,y+h/2,frontZ,.18,h,.40);
      box(M.dark,xx,y+h/2,z-front*d/2,.18,h,.38);
      box(M.wood,x+s*(w*.28),y+(2.62+h)/2,frontZ,.16,Math.max(.35,h-2.65),.34,0,s*(style%2?.31:.53));
      windowAt(x+s*w*.29,y+1.55,frontZ,.76,1.0,front,style%3===0);
      if(h>3.5)windowAt(x+s*w*.26,y+h-.91,frontZ,.68,.93,front,style%2===0);
      for(let i=0;i<5;i++)box(M.rock,xx,y+.56+i*.295,frontZ+front*.112,.37,.22,.19,0,0,0,shadowless);
    }
    if(w>7.3)windowAt(x,y+h-.88,frontZ,.77,1.11,front,false);
    const back=z-front*d/2;
    if(!interior){
      box(M.dark,x,y+h-.13,back,w+.10,.20,.36);
      box(M.wood,x,y+2.54,back,w+.10,.13,.36);
      for(const s of [-1,1]){
        windowAt(x+s*w*.23,y+1.54,back,.67,.87,-front,style%2===1);
        windowAt(x+s*w*.26,y+h-.83,back,.63,.81,-front,false);
        box(M.wood,x+s*.27*w,y+(2.65+h)/2,back,.15,Math.max(.4,h-2.6),.29,0,s*(style%2?.56:-.45));
      }
    }
    for(const s of [-1,1]){
      const edge=x+s*w*.5;
      box(M.wood,edge,y+2.57,z,.15,.155,d+.20);
      box(M.dark,edge,roofTop-.10,z,.16,.20,d+.23);
      for(const q of [-1,1]){
        const zz=z+q*d*.24;
        box(M.dark,edge+s*.036,y+h*.65,zz,.18,h*.68,.08,0,0,q*.10);
        box(M.dark,edge+s*.072,y+1.63,zz,.15,1.07,.77);
        box(M.glass,edge+s*.151,y+1.63,zz,.047,.85,.57);
        box(M.wood,edge+s*.180,y+1.63,zz,.057,.89,.044,0,0,0,shadowless);
        box(M.trim,edge+s*.125,y+1.13,zz,.30,.091,.86,0,0,0,shadowless);
      }
    }
    roof(x,roofTop,z,w,d,rise,top);
    const cz=z+.14*d,cx=x+w*(style%2?.23:-.22);
    box(M.rock,cx,roofTop+rise*.69,cz,.70,1.59,.77);
    for(let i=0;i<5;i++)box(i%2?M.rock:M.stone,cx,roofTop+rise*.69-.65+i*.27,cz,.71,.067,.78,0,0,0,shadowless);
    box(M.trim,cx,roofTop+rise*.69+.84,cz,.93,.16,.94);
    if(smoke){
      const p=group(cx,roofTop+rise*.69+.96,cz),cloud=[];
      for(let i=0;i<6;i++){
        const m=new T.MeshBasicMaterial({color:"#d7d7c5",transparent:true,depthWrite:false,opacity:.16});
        cloud.push(orb(m,0,i*.3,0,.34,.34,.34,0,0,0,{parent:p,shadow:false}));
      }
      smokes.push({p,cloud,phase:r()});
    }
    if(name){
      const sx=x+w*.29,sz=frontZ+front*.92;
      link(B.cube,M.iron,[sx,y+3.31,frontZ],[sx,y+3.31,sz],.071);
      for(const q of [-1,1])link(B.cube,M.iron,[sx,y+3.29,sz+q*.42],[sx,y+2.92,sz+q*.42],.021);
      const hanging=sign(name,sx,y+2.77,sz,1.64,.48,Math.PI/2);
      cloths.push({hanging,phase:r()*6});
    }
    if(awning){
      const ax=x-w*.23,az=frontZ+front*.90;
      const g=fabric(ax,y+2.59,az,w*.47,1.90,front<0?Math.PI:0,M.cloth[style%4]);
      g.rotation.x=-Math.PI*.39*front;
      box(M.wood,ax,y+2.38,frontZ+front*1.73,w*.49,.059,.059);
      for(const s of [-1,1])link(B.drum,M.wood,[ax+s*w*.22,y+.02,frontZ+front*1.73],[ax+s*w*.22,y+2.38,frontZ+front*1.73],.09);
    }
    if(style%3===0||name){
      const px=x-w*.42,pz=frontZ+front*.81;barrel(px,y,pz,.78);crate(px+.63,y,pz,.53);
    }
  }
  const lots=[
    {...bakehouse,h:4.7,style:0,name:"THE BAKEHOUSE",interior:true,smoke:true},
    {x:12.3,z:56.1,w:9.3,d:6.4,h:5.6,style:1,name:"THE WAYSIDE INN",front:1,awning:true,smoke:true},
    {x:-17.9,z:51.9,w:7.7,d:5.7,h:4.2,style:3,front:1},
    {x:24.7,z:53.6,w:7.6,d:6.1,h:4.9,style:3,front:1},
    {x:25.3,z:65.1,w:7.8,d:6.4,h:4.2,style:4,name:"IRON & REPAIR",smoke:true},
    {x:-20.2,z:69.9,w:8.4,d:7.1,h:4.8,style:2,awning:true},
    {x:-40.8,z:67.7,w:7.2,d:7.3,h:4.5,style:1},
    {x:-41.8,z:51.2,w:7.9,d:5.9,h:4.2,style:4,front:1},
    {x:-53.5,z:67,w:9.0,d:6.5,h:5.05,style:3,smoke:true},
    {x:-21.6,z:86.7,w:7.9,d:7.2,h:4.85,style:3},
    {x:-10,z:88,w:8.4,d:6.5,h:5.4,style:4,smoke:true},
    {x:12.7,z:87.8,w:8.7,d:7.1,h:4.5,style:2},
    {x:24.7,z:86,w:8.25,d:6.2,h:5.3,style:0},
    {x:39.2,z:70.1,w:7.8,d:6,h:4.5,style:2},
    {x:41.2,z:53.1,w:8.1,d:7.4,h:5.8,style:3,front:1},
    {x:57.3,z:55.2,w:6.5,d:7.0,h:4.2,style:4,front:1},
    {x:59.5,z:73.6,w:8.9,d:7.9,h:5.1,style:1},
    {x:42.5,z:85.1,w:6.7,d:6.4,h:4.6,style:1},
    {x:45.4,z:103.1,w:7.7,d:7.1,h:4.3,style:2},
    {x:22.7,z:103.8,w:8.4,d:6.2,h:4.9,style:4},
    {x:-17.7,z:103.3,w:8.4,d:7,h:5.6,style:1},
    {x:-42.5,z:91.4,w:8.6,d:7.6,h:4.65,style:0},
    {x:57.1,z:26.5,w:7.1,d:7.6,h:4.5,style:2,front:1},
    {x:44.2,z:39.9,w:8.4,d:6.2,h:5.3,style:0}
  ];
  lots.forEach(house);
  function stall(x,z,k){
    const y=ground(x,z),mat=M.cloth[k%4];
    for(const s of [-1,1])for(const t of [-1,1])box(M.wood,x+s*1.47,y+1.29,z+t*.72,.11,2.57,.11);
    box(M.wood,x,y+.73,z,2.92,.19,1.45);box(M.oak,x,y+.87,z,3.04,.12,1.49);
    for(const s of [-1,1])box(M.wood,x,y+2.53,z+s*.73,3.18,.095,.105);
    const g=fabric(x,y+2.60,z,3.32,1.9,0,mat);g.rotation.x=-Math.PI*.48;
    for(let i=0;i<4;i++){
      const xx=x-1.13+i*.74;crate(xx,y+.92,z,.43);
      for(let j=0;j<6;j++)orb(M.petals[(k+j%3)%5],xx-.12+j%3*.11,y+1.29,z+(j>2?.13:-.07),.13,.13,.13,0,0,0,shadowless);
    }
    solid(x,z,3.03,1.54,2.55);
    const entry=add(`market-stall-${k}`,"inspect",["Fruit stall","Paper and ribbons","Seed stall"][k],x,y+1.1,z-.84,2.9,1.05,.30);
    entry.text=["Pear skins gleam in the shade. A crooked pear sits by itself beneath a sign marked “for the cook.”",
      "Ribbon ends dance over a stack of handmade paper. The edge of every sheet is a little different.",
      "The seed envelopes are weighted down with three smooth stones and a bent copper spoon."][k];
  }
  stall(8,67.5,0);stall(15.1,67.8,1);stall(20.4,74.7,2);
  function cart(x,z){
    const y=ground(x,z);
    for(const s of [-1,1]){
      const xx=x+s*.98;
      put(ring,M.iron,xx,y+.57,z,1.09,1.09,1,Math.PI/2);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        link(B.cube,M.oak,[xx,y+.57,z],[xx,y+.57+Math.cos(a)*.49,z+Math.sin(a)*.49],.05);
      }
      box(M.wood,x+s*.68,y+.75,z+.69,.11,.10,2.8);
    }
    box(M.wood,x,y+.74,z,1.72,.14,1.53);
    for(const s of [-1,1])box(M.oak,x+s*.79,y+.97,z,.105,.38,1.47,0,0,s*.17);
    crate(x-.23,y+.81,z-.24,.55);barrel(x+.33,y+.83,z+.14,.56);
    solid(x,z,2.22,1.67,1.3);
  }
  cart(-6.7,61.4);cart(28.6,76.3);cart(-34.7,93.2);
  const wagon=add("market-cart","inspect","Carrier’s handcart",-6.7,ground(-6.7,61.4)+.98,61.4,2.25,1.15,1.62);
  wagon.text="Every corner has been repaired with a different kind of wood. The newest wheel still has a chalk mark on its hub.";
  for(const [x,z] of [[-4.2,53],[5.8,60],[31,59],[47,73],[-30,58],[-30,93],[7,95],[36,94]]){
    const y=ground(x,z);box(M.iron,x,y+.036,z,.65,.028,.43);
    for(let i=0;i<6;i++)box(M.rock,x-.25+i*.10,y+.052,z,.040,.035,.36,0,0,0,shadowless);
  }
  const notice=sign("LOST: ONE GOOD SPOON",22.1,ground(22.1,65)+1.46,64.5,1.66,.49);
  cyl(M.wood,22.1,ground(22.1,65)+.72,64.5,.105,1.44,.105);
  const signItem=add("spoon-notice","inspect","Scrap of a notice",22.1,notice.position.y,64.5,1.73,.52,.21);
  signItem.text="“Lost between the bread stall and my mouth. Reward: a less good spoon.” Below it, someone has drawn a very guilty-looking crow.";
  for(const [x,z,c] of [[-5.4,57,0],[5.5,57,1],[16.5,74,2],[6,76,3]]){
    const y=ground(x,z);cyl(M.iron,x,y+1.65,z,.08,3.3,.08);put(B.tip,M.brass,x,y+3.33,z,.16,.25,.16);
    const f=fabric(x+.55,y+2.69,z,1.08,.76,.24,M.cloth[c],true);void f;
  }
  sources.push(["market",13,70,34],["forge",25.3,61.5,20],["birds",-24,14,31],["birds",-13,30,25]);
  const pebble=new T.Color();
  for(let i=0;i<280;i++){
    const x=(r()-.5)*129,z=52+r()*55;
    if(pathDistance(x,z)>2.4||pathDistance(x,z)<-.65)continue;
    put(B.leaf,M.rock,x,ground(x,z)+.058,z,.13+r()*.25,.04+r()*.055,.10+r()*.22,r()*3,0,0,{small:true,color:pebble.clone().setScalar(.78+r()*.42)});
  }
  movers.push((dt,t,wind,reduce,p,dir)=>{
    const flow=reduce?0:wind;
    for(const f of cloths){
      if(f.hanging){f.hanging.rotation.z=Math.sin(t*1.3+f.phase)*flow*.10;continue;}
      const a=f.geo.attributes.position;
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),y=a.getY(i),weight=f.vertical?x/f.w+.5:y/f.h+.5;
        a.setZ(i,weight*flow*(Math.sin(t*4.1+x*4.2+y*1.2+f.phase)*.22+Math.cos(t*6.5-x*8.5+dir)*.055));
      }a.needsUpdate=true;
    }
    for(const s of smokes){
      s.p.visible=p.z>39&&Math.hypot(p.x-s.p.position.x,p.z-s.p.position.z)<63;
      if(!s.p.visible)continue;
      s.cloud.forEach((m,i)=>{
        const q=((reduce?.4:t)*.22+i/s.cloud.length+s.phase)%1;
        m.position.set(q*q*1.8*Math.cos(dir),q*3.1,q*q*1.8*Math.sin(dir));m.scale.setScalar(.24+q*1.33);m.material.opacity=(1-q)*.17;
      });
    }
  });
  return {doors,lots};
}
