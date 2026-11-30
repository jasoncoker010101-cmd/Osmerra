import * as T from "three";
import {painted,rng} from "./materials.mjs";

export function furnish(scene,W,M,colliders,effects){
  const {box,place,drum,group,local,sign}=W, random=rng(193), tau=Math.PI*2;
  effects.flames=[];effects.links=[];effects.beams=[];
  const warm=new T.MeshBasicMaterial({color:"#ffe0a4"}), soft=M.mat("#544132",{roughness:1});
  const contact=painted(96,96,(g,w,h)=>{
    const v=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    v.addColorStop(0,"#2c1917b9");v.addColorStop(.45,"#2c19178c");v.addColorStop(1,"#2c191700");
    g.fillStyle=v;g.fillRect(0,0,w,h);
  });
  const shadow=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const smudge=(x,z,w,d,y=0)=>box(shadow,x,y+.0025,z,w,d,.001,0,0,-Math.PI/2);
  function lamp(x,y,z,scale=1){
    drum(M.blackBrass,x,y+.029*scale,z,.235*scale,.058*scale,.235*scale);
    drum(M.brass,x,y+.19*scale,z,.069*scale,.30*scale,.069*scale);
    place("taper",M.brass,x,y+.343*scale,z,.325*scale,.088*scale,.325*scale);
    place("taper",warm,x,y+.393*scale,z,.19*scale,.061*scale,.19*scale);
    place("ring",M.blackBrass,x,y+.382*scale,z,.28*scale,.28*scale,.077,0,0,Math.PI/2);
  }
  function chair(x,z,angle=0,y=0,upholstery="#513636"){
    smudge(x,z,.93,.84,y);
    const p={x,z,y,angle}, cushion=M.mat(upholstery,{roughness:1});
    local(p,"box",M.dark,0,.432,0,.56,.12,.55);
    local(p,"box",cushion,0,.504,.013,.498,.092,.483);
    for(const s of [-1,1])for(const t of [-1,1])
      local(p,"box",M.oak,s*.21,.235,t*.205,.084,.47,.088);
    for(const s of [-1,1]){
      local(p,"box",M.walnut,s*.221,.84,-.235,.078,.76,.08);
      local(p,"gem",M.brass,s*.221,1.22,-.235,.078,.125,.078);
    }
    local(p,"box",M.oak,0,1.139,-.235,.53,.11,.094);
    local(p,"box",cushion,0,.89,-.227,.383,.39,.073);
    colliders.push([x,z,.55,.55,y,y+1.22]);
  }
  function bookStack(x,y,z,rotation=0){
    const cover=M.mat(["#693b38","#3b5144","#394764"][Math.floor(random()*3)]);
    for(let j=0;j<2;j++){
      const h=y+.03+j*.065;
      box(cover,x,h-.028,z,.32,.014,.23,rotation);
      box(M.paper,x,h,z,.304,.043,.213,rotation);
      box(cover,x,h+.025,z,.32,.013,.23,rotation);
    }
  }
  function quill(x,y,z){
    drum(M.iron,x,y+.047,z,.109,.094,.109);
    drum(M.brass,x,y+.094,z,.068,.033,.068);
    box(M.trim,x+.079,y+.226,z,.013,.28,.012,0,0,-.57);
    place("gem",M.paper,x+.126,y+.321,z,.114,.257,.029,0,-.57);
    box(M.paper,x+.27,y+.007,z+.01,.252,.009,.343,.19);
  }
  function table(x,z,w=3,d=1.24,y=0,props=true){
    smudge(x,z,w*1.4,d*1.56,y);
    const top=y+.84;
    box(M.walnut,x,top,z,w,.108,d);
    box(M.edge,x,top-.016,z,w+.075,.035,d+.075);
    box(M.dark,x,top-.136,z,w-.22,.15,d-.16);
    for(const s of [-1,1])for(const t of [-1,1]){
      const xx=x+s*(w/2-.22),zz=z+t*(d/2-.14);
      place("taper",M.oak,xx,y+.374,zz,.15,.748,.15);
      drum(M.brass,xx,y+.178,zz,.14,.037,.14);
    }
    box(M.edge,x,y+.23,z,w-.48,.08,.13);
    colliders.push([x,z,w+.09,d+.09,y,y+.91]);
    if(props){
      lamp(x-w*.34,top+.056,z);bookStack(x+w*.25,top+.06,z+.25,-.18);
      quill(x-.25,top+.062,z+.29);
    }
  }
  for(const [x,z] of [[-6,5.8],[6,5.8],[-6,-5],[6,-5],[-7,-10.4],[7,-10.4],[-12.9,3.2],[12.9,3.2]]){
    table(x,z,2.82,1.18);
    for(const s of [-1,1])chair(x+s*.62,z+1.03,Math.PI);
  }
  for(const x of [-13.1,13.1]){table(x,-13.76,2.0,.70,4.2);chair(x,-12.99,Math.PI,4.2);}
  for(const x of [-6,6]){
    table(x,11.6,3.1,1.0);
    for(const s of [-1,1]){
      box(M.oak,x+s*1.47,.59,12.14,.149,1.18,.36);
      box(M.brass,x+s*1.39,.56,12.333,.019,1.0,.019);
    }
    box(M.dark,x,.58,12.16,2.88,1.15,.17);
    box(M.edge,x,.54,12.265,2.54,.69,.12);
    box(M.oak,x,.54,12.335,2.34,.54,.033);
    box(M.walnut,x,1.17,12.13,3.14,.12,.49);
    sign({x,y:.63,z:12.371,angle:0},x<0?"CATALOGUE":"RECEPTION",1.64,.23,x<0?"#3b5044":"#492e28");
  }
  sign({x:-6,y:2.22,z:14.93,angle:Math.PI},"WEST · ATLAS  /  NORTH · ARCHIVES  /  EAST · BESTIARY",4.85,.45,"#3c3330");
  sign({x:6,y:2.22,z:14.93,angle:Math.PI},"PLEASE RETURN VOLUMES TO THEIR SHELVES",4.55,.45,"#47332c");
  function target(type,x,y,z,w,h,d){
    const target=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));
    scene.add(target);target.position.set(x,y,z);effects.links.push({type,target});
  }
  target("catalogue",-6,1.09,11.98,3.15,1.25,1.17);
  // Brass armillary globe: a deliberately coordinate-free display, not a world map.
  smudge(0,0,4,3.7,.005);
  drum(M.dark,0,.085,0,2.31,.17,2.31);
  drum(M.edge,0,.221,0,1.73,.13,1.73);
  place("taper",M.walnut,0,.525,0,1.18,.62,1.18);
  drum(M.brass,0,.73,0,1.24,.061,1.24);
  drum(M.oak,0,.905,0,2.65,.203,2.65);
  drum(M.edge,0,1.01,0,2.72,.075,2.72);
  drum(M.brass,0,1.049,0,2.17,.014,2.17);
  drum(M.dark,0,1.059,0,1.91,.016,1.91);
  colliders.push([0,0,2.7,2.7,0,1.06]);
  place("taper",M.brass,0,1.177,0,.43,.25,.43);
  drum(M.blackBrass,0,1.255,0,.21,.37,.21);
  const arm=group(0,2.02,0);arm.rotation.z=.24;
  const orb=group(0,0,0,0,arm);
  const globe=painted(512,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,"#b99b6c");grad.addColorStop(.4,"#47636e");grad.addColorStop(1,"#a68553");g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.strokeStyle="#d7b575";g.lineWidth=1.3;
    for(let x=0;x<w;x+=w/16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
    for(let y=22;y<h;y+=21){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    const n=rng(112);for(let i=0;i<5200;i++){g.fillStyle=i%2?"#21150b22":"#f0d69b28";g.fillRect(n()*w,n()*h,1.5,1.5);}
    for(let i=0;i<8;i++){const x=i*64+32,y=127;g.beginPath();g.moveTo(x-11,y);g.lineTo(x,y-18);g.lineTo(x+11,y);g.lineTo(x,y+18);g.closePath();g.stroke();}
  });
  place("sphere",M.mat("#c2ac84",{map:globe,roughness:.58}),0,0,0,1.44,1.44,1.44,0,0,0,orb);
  place("ring",M.brass,0,0,0,1.86,1.86,1.06,0,0,0,arm);
  place("ring",M.blackBrass,0,0,0,1.95,1.95,.77,Math.PI/2,0,0,arm);
  place("ring",M.brass,0,-.21,0,2.03,2.03,.65,0,0,Math.PI/2,arm);
  for(const s of [-1,1]){
    place("gem",M.brass,0,s*.83,0,.15,.23,.15,0,0,0,arm);
  }
  effects.orb=orb;effects.arm=arm;
  lamp(-.98,1.06,.386,.53);bookStack(.83,1.07,.38,.3);
  sign({x:0,y:1.05,z:1.39,angle:0},"ILLUSTRATIVE ARMILLARY  ·  SPIN & INSPECT",1.27,.145);
  target("globe",0,1.85,0,1.84,1.83,1.79);

  table(-13.39,-6.75,2.97,1.77,0,false);
  const chart=new Image();chart.crossOrigin="anonymous";
  const chartTexture=new T.Texture();chartTexture.colorSpace=T.SRGBColorSpace;chartTexture.anisotropy=4;
  chart.onload=()=>{chartTexture.image=chart;chartTexture.needsUpdate=true;map.material.map=chartTexture;map.material.needsUpdate=true;};
  const geo=new T.PlaneGeometry(2.57,1.68,48,32);geo.rotateX(-Math.PI/2);
  const map=new T.Mesh(geo,new T.MeshStandardMaterial({color:"#fff2d9",roughness:.89}));
  map.position.set(-13.39,.904,-6.75);scene.add(map);
  chart.src=new URL("../../library/candidate-exhibit.png",import.meta.url).href;
  fetch(new URL("../../library/candidate-exhibit.json",import.meta.url)).then(r=>r.ok?r.json():null).then(data=>{
    const xyz=geo.getAttribute("position");
    if(data?.status!=="PROPOSAL"||data.samples?.length!==xyz.count)return;
    for(let i=0;i<xyz.count;i++)xyz.setY(i,Math.min(.14,data.samples[i]*.0011));
    xyz.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  }).catch(()=>{/* The proposed plate remains flat if the relief data is unavailable. */});
  sign({x:-13.39,y:.96,z:-5.82,angle:0},"PROPOSAL RELIEF  ·  INSPECT CHART",1.97,.16,"#3b5044");
  target("map",-13.39,1.02,-6.75,2.97,.46,1.77);
  for(const [x,z] of [[13.4,-7.3],[13.4,-9.35]]){
    table(x,z,2.21,1.11,0,false);
    for(const s of [-1,1])for(const t of [-1,1]) box(M.blackBrass,x+s*.99,1.246,z+t*.5,.046,.69,.039);
    box(M.glass,x,1.58,z,2.04,.02,1.04);
    for(const t of [-1,1])box(M.glass,x,1.24,z+t*.50,2.02,.68,.014);
    const g=group(x,1.025,z,.13);
    box(M.oak,0,0,0,.58,.032,.39,0,0,0,g);
    box(M.paper,-.14,.024,0,.27,.04,.36,0,-.12,0,g);
    box(M.paper,.14,.024,0,.27,.04,.36,0,.12,0,g);
    sign({x,y:.965,z:z+.573,angle:0},z< -8?"REFERENCE PAPERS":"BESTIARY READING STAND",1.5,.137,"#65383d");
  }
  function vase(x,z,y=0,plant=true){
    place("taper",M.mat("#805d48"),x,y+.27,z,.49,.54,.48);
    drum(M.brass,x,y+.547,z,.41,.066,.41);
    drum(soft,x,y+.584,z,.36,.026,.36);
    if(!plant)return;
    const leaf=M.mat("#4e5938");
    for(let j=0;j<9;j++){
      const a=j*tau/9, dx=Math.sin(a)*.23,dz=Math.cos(a)*.23;
      box(leaf,x+.55*dx,y+.75,z+.55*dz,.034,.39,.038,a,-.52);
      place("gem",leaf,x+dx,y+.91+random()*.25,z+dz,.16,.33,.071,a,-.65);
    }
  }
  for(const [x,z] of [[-3.05,13.46],[3.05,13.46],[-14.92,-13.3],[14.92,-13.3],[-15.2,10],[15.2,10]]){
    smudge(x,z,.90,.80);vase(x,z);colliders.push([x,z,.48,.48,0,1.1]);
  }
  // Wall hangings, clock, and a decorative map plate already owned by the project.
  for(const [x,color] of [[-8.8,"#5e3538"],[0,"#35435c"],[8.8,"#405d58"]]){
    const material=M.mat(color);
    box(material,x,5.94,-14.89,.86,1.53,.057);
    box(M.brass,x,6.73,-14.82,1.04,.052,.063);
    place("gem",M.brass,x,5.95,-14.849,.28,.53,.048);
    for(const s of [-1,1])box(M.brass,x+s*.383,5.94,-14.851,.022,1.49,.013);
  }
  const clockPaint=painted(256,256,(g,w,h)=>{
    g.fillStyle="#ead4a4";g.fillRect(0,0,w,h);g.fillStyle="#432e26";g.textAlign="center";g.textBaseline="middle";g.font="21px Georgia";
    for(let i=0;i<12;i++)g.fillText(String(i||12),128+98*Math.sin(i*tau/12),128-98*Math.cos(i*tau/12));
    g.strokeStyle="#432e26";g.lineWidth=5;g.beginPath();g.moveTo(106,76);g.lineTo(128,128);g.lineTo(170,119);g.stroke();
  });
  const clock=new T.Mesh(new T.CircleGeometry(.56,40),new T.MeshBasicMaterial({map:clockPaint}));
  clock.position.set(0,5.89,14.93);clock.rotation.y=Math.PI;scene.add(clock);
  place("ring",M.brass,0,5.89,14.89,1.17,1.17,.30);

  // Open brass chandelier cages; silhouettes remain legible against the skylight.
  function chandelier(x,z,r,y){
    for(const [rr,dy] of [[r,0],[r*.74,-.21],[r*.44,.34]])
      place("ring",M.brass,x,y+dy,z,rr*2,rr*2,.78,0,0,Math.PI/2);
    drum(M.blackBrass,x,y+.89,z,.062,1.70,.062);
    place("gem",M.brass,x,y-.29,z,.22,.34,.22);
    for(let i=0;i<12;i++){
      const a=i*tau/12,xx=Math.sin(a),zz=Math.cos(a),cx=x+xx*r,cz=z+zz*r;
      box(M.blackBrass,x+xx*r*.49,y+.025,z+zz*r*.49,.038,.048,r,a);
      drum(M.brass,cx,y+.057,cz,.211,.062,.211);
      drum(M.paper,cx,y+.17,cz,.071,.169,.071);
      const g=group(cx,y+.296,cz);place("gem",M.light,0,0,0,.069,.143,.069,0,0,0,g);effects.flames.push(g);
      if(i%3===0){
        const p=new T.Vector3(cx,y+.025,cz),q=new T.Vector3(x+xx*r*.11,y+1.63,z+zz*r*.11);
        const chain=new T.Mesh(new T.CylinderGeometry(.026,.026,p.distanceTo(q),6),M.blackBrass);
        chain.position.copy(p).lerp(q,.5);chain.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());scene.add(chain);
      }
    }
    const light=new T.PointLight("#ffd390",15,13,2);light.position.set(x,y-.23,z);
    scene.add(light);effects.lights.push(light);
  }
  chandelier(0,0,1.7,6.23);chandelier(0,-8,.99,6.53);chandelier(0,8,.99,6.53);
  for(const s of [-1,1])for(const z of [-11.6,-6,0,6,11.75]){
    drum(M.blackBrass,s*17.5,3.14,z,.27,.064,.27);
    box(M.blackBrass,s*17.74,3.13,z,.41,.066,.08);
    place("taper",M.light,s*17.5,3.30,z,.137,.235,.137);
    place("taper",M.brass,s*17.5,3.49,z,.28,.117,.28);
    for(const dz of [-.085,.085])box(M.iron,s*17.52,3.32,z+dz,.015,.29,.018);
  }
  const beamTexture=painted(128,128,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,0);grad.addColorStop(0,"#ffd79900");grad.addColorStop(.48,"#ffd7998f");grad.addColorStop(1,"#ffd79900");
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.globalCompositeOperation="destination-in";
    const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,"#ffffff00");a.addColorStop(.43,"#ffffff72");a.addColorStop(1,"#ffffffde");g.fillStyle=a;g.fillRect(0,0,w,h);
  });
  for(const z of [-8,-3,2,7]){
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute([-2.45,8.47,z,-1.05,8.47,z,5.2,.07,z+2,2.2,.07,z+2],3));
    geo.setAttribute("uv",new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));geo.setIndex([0,1,2,0,2,3]);
    const beam=new T.Mesh(geo,new T.MeshBasicMaterial({map:beamTexture,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.21,blending:T.AdditiveBlending}));
    scene.add(beam);effects.beams.push(beam);
  }
  const points=[];for(let i=0;i<115;i++)points.push(-5+random()*12,.6+random()*7,-9+random()*20);
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(points,3));
  effects.dust=new T.Points(g,new T.PointsMaterial({size:.028,color:"#f4d398",transparent:true,opacity:.31,depthWrite:false}));scene.add(effects.dust);
}
