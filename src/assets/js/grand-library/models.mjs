import * as T from "three";
import {painted,rng} from "./materials.mjs";
import {shelfPosition,stairCenters,stairWidth,upperY,landing,stairFoot} from "./plan.mjs";

export function workshop(scene, M) {
  const G={
    box:new T.BoxGeometry(1,1,1), drum:new T.CylinderGeometry(.5,.5,1,14),
    taper:new T.CylinderGeometry(.39,.5,1,14), sphere:new T.SphereGeometry(.5,24,16),
    gem:new T.OctahedronGeometry(.5), ring:new T.TorusGeometry(.5,.021,8,48),
  };
  const object=new T.Object3D(), batches=new Map();
  function place(kind,mat,x,y,z,w,h,d,ry=0,rz=0,rx=0,parent=null,color=null){
    if(!parent){
      const key=[kind,mat.id,Math.floor((x+18)/12),Math.floor((z+15)/15)].join("/");
      if(!batches.has(key)) batches.set(key,{geo:G[kind],mat,items:[]});
      object.position.set(x,y,z);object.scale.set(w,h,d);object.rotation.set(rx,ry,rz);object.updateMatrix();
      batches.get(key).items.push([object.matrix.clone(),color]);return;
    }
    const mesh=new T.Mesh(G[kind],mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz);parent.add(mesh);return mesh;
  }
  const box=(...args)=>place("box",...args);
  const drum=(...args)=>place("drum",...args);
  const group=(x,y,z,ry=0,parent=scene)=>{ const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);return g; };
  function ga(pos,x,y,z){
    return [pos.x+x*Math.cos(pos.angle)+z*Math.sin(pos.angle),pos.y+y,pos.z-x*Math.sin(pos.angle)+z*Math.cos(pos.angle)];
  }
  const local=(pos,kind,mat,x,y,z,w,h,d,rz=0,color=null)=>place(kind,mat,...ga(pos,x,y,z),w,h,d,pos.angle,rz,0,null,color);
  function sign(pos, text, width, height, color="#3c2822", motif=false){
    const t=painted(1024,Math.round(1024*height/width),(ctx,w,h)=>{
      ctx.fillStyle=color;ctx.fillRect(0,0,w,h);ctx.strokeStyle="#bb9057";ctx.lineWidth=3;
      ctx.strokeRect(11,10,w-22,h-20);ctx.strokeRect(17,16,w-34,h-32);
      ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#f6d7a0";
      let size=Math.min(84,h*(motif?.61:.56));ctx.font=`600 ${size}px Georgia`;
      if(ctx.measureText(text).width>w-105){size*=(w-105)/ctx.measureText(text).width;ctx.font=`600 ${size}px Georgia`;}
      ctx.fillText(text,w/2,h*.52);
      ctx.fillStyle="#b99058";for(const x of [33,w-33]){ctx.beginPath();ctx.moveTo(x,h/2-8);ctx.lineTo(x+5,h/2);ctx.lineTo(x,h/2+8);ctx.lineTo(x-5,h/2);ctx.fill();}
    });
    const p=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:t}));p.position.set(pos.x,pos.y,pos.z);p.rotation.y=pos.angle;scene.add(p);
    box(M.oak,pos.x,pos.y,pos.z-.025*Math.cos(pos.angle),width+.1,height+.075,.047,pos.angle);
    return p;
  }
  function finish(){
    for(const {geo,mat,items} of batches.values()){
      // Spatial bins give the renderer useful frustum bounds without a draw per prop.
      const mesh=new T.InstancedMesh(geo,mat,items.length);
      items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);if(color)mesh.setColorAt(i,color);});
      mesh.computeBoundingSphere();mesh.receiveShadow=true;scene.add(mesh);
    }
    batches.clear();
  }
  return {G,box,place,drum,group,local,sign,finish};
}

export function architecture(W,M,colliders,effects){
  const {box,drum,place,group,local,sign}=W;
  const random=rng(42), tau=Math.PI*2;
  for(let ix=0;ix<18;ix++)for(let iz=0;iz<15;iz++)
    box(M.tiles[Math.floor(random()*6)],-17+ix*2,-.07,-14+iz*2,1.982,.14,1.982);
  box(M.trim,0,-.075,16.87,3.52,.15,3.75);
  for(const x of [-8.95,8.95,-14.63,14.63]){
    box(M.blackBrass,x,.003,0,.095,.008,29.7);
    box(M.brass,x+.13,.003,0,.028,.008,29.7);
  }
  box(M.carpet,0,.011,8.77,4.5,.022,7.1);
  box(M.carpet,0,.011,16.85,2.6,.022,2.95);
  for(let i=0;i<3;i++){
    place("ring",i===1?M.blackBrass:M.brass,0,.017+i*.001,0,6.4+i*.34,6.4+i*.34,.047,0,0,-Math.PI/2);
  }
  for(let i=0;i<16;i++){
    const a=i*tau/16;box(M.blackBrass,3.7*Math.cos(a),.008,3.7*Math.sin(a),i%4===0?.63:.27,.013,.11,-a);
  }
  // Shell and articulated ashlar stringcourses. The side clerestories and skylight
  // are individually glazed; the stone between them remains solid.
  for(const s of [-1,1]){
    box(M.block,s*18.21,4.30,0,.43,8.65,30.6);
    for(const y of [.28,3.91,4.15,8.05,8.43]){
      box(y===4.15?M.trim:M.cream,s*17.95,y,0,.31,.15,30);
      box(M.brass,s*17.76,y+.09,0,.035,.025,30);
    }
    box(M.block,s*9.77,4.25,15.2,16.46,8.5,.42);
    for(const z of [-12,-6,0,6,12]){
      for(let j=0;j<6;j++)box(M.cream,s*17.91,4.64+j*.57,z,.32,.54,.40);
      box(M.trim,s*17.76,7.77,z,.54,.19,.71);
    }
  }
  box(M.block,0,4.28,-15.19,36.4,8.56,.4);
  for(const y of [.24,3.75,4.05,8,8.37])box(M.trim,0,y,-14.95,36,.15,.35);
  for(const x of [-14,-10,-4.25,4.25,10,14]){
    box(M.oak,x,1.8,-14.85,.21,3.6,.42);
    box(M.brass,x,1.8,-14.62,.043,3.25,.035);
  }
  for(const s of [-1,1]){
    box(M.dark,s*10.55,8.58,0,15.08,.21,30.3);
    box(M.walnut,s*2.97,8.49,0,.20,.29,29.8);
  }
  box(M.dark,0,8.58,-12.3,6.12,.23,5.55);box(M.dark,0,8.58,12,6.12,.23,6.3);
  for(let i=0;i<9;i++){
    const z=-8.8+i*2.15;
    box(M.window,0,8.68,z,5.64,.06,2.05);
    for(const x of [-2.8,-1.42,0,1.42,2.8])box(M.iron,x,8.635,z,.065,.07,2.13);
    box(M.brass,0,8.60,z-1.066,5.8,.075,.067);
  }
  for(let z=-14;z<15;z+=2){
    for(const x of [-10.5,10.5])box(M.oak,x,8.35,z,14.9,.24,.23);
  }
  for(const z of [-11.8,-5.9,0,5.9,11.8]){
    box(M.walnut,0,8.27,z,35.8,.42,.38);box(M.edge,0,8.08,z,35.8,.081,.45);
  }
  function column(x,z,h=.0){
    const base=h||0;
    box(M.cream,x,base+.13,z,1.26,.26,1.26);
    box(M.trim,x,base+.31,z,1.05,.14,1.05);
    drum(M.block,x,base+.49,z,.89,.24,.89);
    drum(M.cream,x,base+2.59,z,.72,4.04,.72);
    for(let j=0;j<10;j++){
      const t=j*tau/10;drum(M.trim,x+.338*Math.cos(t),base+2.59,z+.338*Math.sin(t),.071,3.99,.071);
    }
    drum(M.brass,x,base+4.52,z,.81,.059,.81);
    drum(M.trim,x,base+4.69,z,.91,.27,.91);
    box(M.cream,x,base+4.884,z,1.13,.13,1.05);
    colliders.push([x,z,1.24,1.24,base,base+4.95]);
  }
  for(const z of [-12.12,-6,0,6,12])for(const x of [-9.05,9.05])column(x,z);
  // Voussoirs follow true arches (not outlines printed on walls).
  function arch(pos,rx,ry,spring,depth,band,steps=25){
    for(let i=0;i<steps;i++){
      const a=Math.PI*i/steps,b=Math.PI*(i+1)/steps;
      const p=[rx*Math.cos(a),spring+ry*Math.sin(a)],q=[rx*Math.cos(b),spring+ry*Math.sin(b)];
      const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
      const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,l=Math.hypot(p[0]-q[0],p[1]-q[1]);
      local(pos,"box",i%3?M.cream:M.trim,x,y,0,l+.037,band,depth,angle);
      local(pos,"box",M.trim,x,y,depth/2+.019,l+.028,band*.48,.065,angle);
      local(pos,"box",M.brass,x,y,-depth/2-.017,l+.022,band*.12,.035,angle);
    }
  }
  for(const z of [-12,-6,0,6,12]){
    arch({x:0,y:0,z,angle:0},9.06,3.10,4.91,.48,.26,36);
  }
  for(const s of [-1,1])for(const z of [-9,-3,3,9]){
    arch({x:s*9.05,y:0,z,angle:Math.PI/2},3,1.56,4.93,.37,.25,19);
  }
  function glazing(pos,wide=2.5,h=2.2){
    const lead=M.iron, colors=["#e3bd81","#f2da9c","#9ba99a","#b67966","#e8c88f","#cad0ab"];
    const panes=colors.map(color=>M.mat(color,{emissive:color,emissiveIntensity:.62}));
    for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
      const l=wide/5;
      local(pos,"box",panes[(i+2+j*3)%panes.length],i*l,j*h/5+.16,0,l*.96,h*.19,.05);
      local(pos,"box",lead,i*l-l/2,j*h/5+.16,.048,.04,h*.23,.06);
      local(pos,"box",lead,i*l,j*h/5+.16,.05,.047,h*.22,.065,(i+j)%2?.56:-.56);
    }
    local(pos,"box",lead,wide/2,h*.47,.05,.045,h,.07);
    local(pos,"box",M.trim,0,-.015,.10,wide+.36,.14,.35);
    arch({...pos},wide/2,.58,h*.92,.27,.14,15);
  }
  for(const s of [-1,1])for(const z of [-9,-3,3,9])glazing({x:s*17.71,y:5.5,z,angle:-s*Math.PI/2},2.53,1.83);
  for(const x of [-12,-6,0,6,12])glazing({x,y:6.64,z:-14.91,angle:0},2.7,1.24);
  // Balustrades and structural ledgers across the open galleries.
  function rail(x,z,len,angle,base=upperY){
    const p={x,y:base,z,angle};
    local(p,"box",M.oak,0,.06,0,len,.12,.17);
    local(p,"box",M.edge,0,.94,0,len,.14,.19);
    local(p,"box",M.brass,0,1.014,0,len,.026,.131);
    const n=Math.ceil(len/.54);
    for(let i=0;i<=n;i++){
      const xx=(i/n-.5)*len;
      local(p,"drum",M.iron,xx,.53,0,.047,.78,.047);
      local(p,"gem",M.brass,xx,.53,0,.146,.35,.072);
      if(i%5===0||i===n)local(p,"box",M.oak,xx,.52,0,.14,1.02,.15);
    }
  }
  for(const s of [-1,1]){
    box(M.oak,s*16.78,4.035,1.14,2.44,.33,27.42);
    box(M.trim,s*15.6,3.93,1.14,.23,.55,27.42);
    rail(s*15.55,1.18,27.42,Math.PI/2);
    for(let z=-11.7;z<=13;z+=2.75){
      box(M.walnut,s*17.08,3.69,z,1.82,.32,.28,0,0,.12);
      box(M.trim,s*17.76,3.38,z,.37,.85,.42);
    }
  }
  box(M.oak,0,4.03,-13.79,36.02,.34,2.48);box(M.trim,0,3.86,-12.58,36,.42,.21);
  const cut=stairWidth*.5;
  const segments=[[-15.55,stairCenters[0]-cut],[stairCenters[0]+cut,stairCenters[1]-cut],[stairCenters[1]+cut,15.55]];
  for(const [a,b] of segments)rail((a+b)/2,landing,b-a,0);
  arch({x:0,y:0,z:-13.37,angle:0},3.18,.51,3.16,.44,.23,21);
  for(const x of [-3.22,3.22]){
    box(M.cream,x,1.6,-13.55,.19,3.20,.40);
    box(M.trim,x,.085,-13.55,.30,.17,.49);
    box(M.trim,x,3.12,-13.55,.29,.15,.51);
  }
  for(const s of [-1,1])rail(s*16.76,14.83,2.42,0);
  for(const x of stairCenters){
    const length=stairFoot-landing,n=24;
    for(let i=0;i<n;i++){
      const z=stairFoot-(i+.5)*length/n,y=(i+1)*upperY/n;
      box(M.oak,x,y/2,z,stairWidth,y,length/n+.016);
      box(M.edge,x,y+.008,z,stairWidth+.065,.045,length/n+.029);
      box(M.brass,x,y+.033,z+.12,stairWidth-.085,.012,.035);
      for(const s of [-1,1]){
        const xx=x+s*(stairWidth/2+.02);
        if(i%2===0){drum(M.iron,xx,y+.52,z,.054,.99,.054);place("gem",M.brass,xx,y+.46,z,.12,.29,.12);}
        if(i%8===0) box(M.oak,xx,y+.5,z,.16,1.04,.16);
      }
    }
    for(const s of [-1,1]) box(M.edge,x+s*(stairWidth/2+.025),upperY/2+1.03,(stairFoot+landing)/2,.17,.14,Math.hypot(length,upperY),0,0,Math.atan(upperY/length));
  }
  // The entry is a genuinely hinged pair with an exterior vestibule.
  const door=stairCenters.map((_,i)=>{
    const s=i===0?-1:1,g=group(s*1.52,0,15.016);
    const outward=-s;
    box(M.oak,outward*.75,1.81,0,1.5,3.62,.17,0,0,0,g);
    for(let j=0;j<5;j++)box(j%2?M.walnut:M.edge,outward*(.148+j*.29),1.82,.091,.268,3.57,.045,0,0,0,g);
    for(const d of [-1,1]){
      for(const y of [.31,1.13,2.50,3.37])box(M.dark,outward*.75,y,d*.131,1.52,.122,.064,0,0,0,g);
      for(const y of [.71,2.89]){
        box(M.oak,outward*.76,y,d*.128,1.02,.54,.079,0,0,0,g);
        box(M.edge,outward*.76,y,d*.174,.86,.4,.038,0,0,0,g);
        place("gem",M.brass,outward*.76,y,d*.21,.13,.29,.13,0,0,0,g);
      }
      for(const y of [.51,3.17])box(M.iron,outward*.32,y,d*.184,.64,.12,.065,0,0,0,g);
      box(M.blackBrass,outward*1.31,1.66,d*.16,.16,.29,.069,0,0,0,g);
      place("ring",M.brass,outward*1.31,1.65,d*.232,.14,.17,.16,0,0,0,g);
    }
    return g;
  });
  for(const s of [-1,1]){
    box(M.cream,s*1.79,1.72,15,.52,3.44,.78);
    box(M.trim,s*1.8,.20,15,.69,.4,.96);
    box(M.block,s*1.79,1.55,16.86,.53,3.1,3.77);
    box(M.trim,s*1.78,2.98,16.86,.6,.17,3.77);
  }
  arch({x:0,y:0,z:15.01,angle:0},1.72,1.03,3.41,.79,.29,21);
  box(M.oak,0,3.58,15.02,3.13,.13,.39);
  // Fill the tympanum above the door leaves with masonry between the voussoirs.
  for(let i=-8;i<=8;i++){
    const x=i*.185, h=Math.sqrt(Math.max(0,1-(x/1.72)**2))*.94;
    box(M.block,x,3.63+h/2,15.02,.186,h+.04,.43);
  }
  box(M.block,0,6.54,15.13,3.12,3.93,.43);
  sign({x:0,y:4.90,z:15.42,angle:0},"THE GRAND LIBRARY OF OSMERRA",3.6,.32,"#3e2922");
  sign({x:0,y:4.91,z:14.76,angle:Math.PI},"THE GRAND LIBRARY OF OSMERRA",3.6,.32,"#3e2922");
  box(M.walnut,0,3.58,17.04,3.95,.23,3.7);
  effects.doors=door;
  effects.doorTargets=door.flatMap(g=>g.children.slice(0,1));
}

export function shelves(W,M,library,colliders){
  const {local,sign,group,box,place}=W, rand=rng(9125), volumes=new Map();
  const bookGeo = {};
  function engraving(section){
    if(bookGeo[section])return bookGeo[section];
    return bookGeo[section]=painted(160,200,(c,w,h)=>{
      c.translate(w/2,h/2);c.strokeStyle="#e1b875";c.lineWidth=3;
      const ring=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();};
      const path=(points,close=false)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();c.stroke();};
      if(section==="geography"){
        ring(0,0,41);ring(0,0,56);path([[0,-77],[12,-12],[61,0],[12,12],[0,77],[-12,12],[-61,0],[-12,-12]],true);
        path([[-38,-38],[38,38]]);path([[-38,38],[38,-38]]);
      }else if(section==="bestiary"){
        path([[-31,61],[-11,28],[1,-3],[15,-47],[30,-68]]);
        for(const k of [0,1,2,3]){
          c.beginPath();c.ellipse(-19+k*12,15-k*23,25,10,-.25+k*.12,0,Math.PI*2);c.stroke();
        }
      }else if(section==="history"){
        path([[-47,-60],[47,-60],[20,-35],[8,0],[20,35],[47,60],[-47,60],[-20,35],[-8,0],[-20,-35]],true);ring(0,0,6);
      }else if(section==="magic"){
        for(const r of [61,44,25])path([[0,-r],[r*.78,0],[0,r],[-r*.78,0]],true);
        ring(0,0,7);
      }else{
        for(const x of [-25,0,25]){path([[x-10,-52],[x+10,-52],[x+10,59],[x-10,59]],true);ring(x,33,4);}
        path([[-55,-62],[55,-62]]);path([[-55,70],[55,70]]);
      }
    });
  }
  function shelf(section,index,quiet=false){
    const pos=shelfPosition(section.id,index), upper=pos.y>0, h=upper?2.18:2.76, pitch=upper?.355:.464;
    const inventory=library.books.filter(b=>b.section===section.id&&b.caseIndex===index);
    const cover=M.mat(section.color,{roughness:.76});
    colliders.push([pos.x,pos.z,pos.angle? .57:2.27,pos.angle?2.27:.57,pos.y,pos.y+h]);
    local(pos,"box",M.dark,0,h/2,-.20,2.26,h,.15);
    for(const s of [-1,1]){
      local(pos,"box",M.oak,s*1.065,h/2,.015,.158,h,.58);
      local(pos,"box",M.edge,s*1.066,h/2,.312,.125,h,.082);
      local(pos,"box",M.brass,s*1.066,h/2,.361,.025,h-.27,.019);
    }
    local(pos,"box",M.dark,0,.075,.033,2.30,.15,.62);
    local(pos,"box",M.oak,0,h-.08,.037,2.32,.17,.638);
    local(pos,"box",M.edge,0,h-.018,.054,2.45,.077,.66);
    local(pos,"box",M.brass,0,h-.14,.37,2.28,.028,.031);
    for(let row=0;row<5;row++){
      const y=.165+row*pitch, start=-.948, featured=row===2?inventory[0]:null;
      local(pos,"box",M.walnut,0,y,.045,2.05,.066,.51);
      local(pos,"box",M.edge,0,y,.309,2.12,.088,.057);
      let x=start;
      while(x<.91){
        const width=.047+rand()*.069, bh=pitch*(.59+rand()*.21), d=.16+rand()*.11;
        if((!featured||x<-.24||x>.21)&&x+width<.97&&rand()>.065){
          const color=M.books[Math.floor(rand()*M.books.length)], xx=x+width*.5, zz=.255-d/2-rand()*.035;
          local(pos,"box",M.book,xx,y+.035+bh/2,zz,width,bh,d,0,color);
          local(pos,"box",M.paper,xx,y+.036+bh/2,zz-.016,width*.7,bh*.94,d*.86);
          for(const trim of [.17,.80]) if(rand()>.22)local(pos,"box",M.brass,xx,y+.034+bh*trim,zz+d/2+.004,width*.91,.009,.012);
        }
        x+=width+.015;
      }
      if(!featured&&row%2===1&&index%2===1){
        for(let i=0;i<2;i++)local(pos,"box",i===0?M.paper:cover,.64,y+.059+i*.039,.267,.31,.038,.132);
      }
      if(!featured)continue;
      const posZ=.206;
      const x0=pos.x+posZ*Math.sin(pos.angle),z0=pos.z+posZ*Math.cos(pos.angle);
      const b=group(x0,pos.y+y+.033+(upper?.139:.176),z0,pos.angle);
      const width=upper?.207:.246, bh=upper?.278:.352, t=.094;
      // Local +Z faces the aisle. A proper book rotated edge-on shows its spine;
      // the pickup camera pose reveals the front and the spine hinge.
      const spine=group(0,0,0,Math.PI/2,b);
      const back=box(cover,0,0,-t/2,width,bh,.018,0,0,0,spine);
      const pages=box(M.paper,0,0,0,width*.93,bh*.94,t*.82,0,0,0,spine);
      for(let j=-2;j<=2;j++)box(M.trim,width*.466,j*bh*.17,0,.002,.008,t*.81,0,0,0,spine);
      box(cover,-width/2,0,0,.033,bh,t*1.16,0,0,0,spine);
      // Shift the binding so it faces aisle +Z.
      const hinge=group(-width/2,0,t/2,0,spine);
      const front=box(cover,width/2,0,0,width,bh,.018,0,0,0,hinge);
      box(M.paper,width/2+.005,0,-.010,width*.84,bh*.87,.004,0,0,0,hinge);
      const leaves=[];
      for(let i=0;i<3;i++){
        const leaf=group(-width/2+.016,0,t*.41-i*.002,0,spine);
        const paper=new T.PlaneGeometry(width*.835,bh*.885,12,1);
        paper.translate(width*.419,0,0);
        const verts=paper.getAttribute("position");
        for(let j=0;j<verts.count;j++)verts.setZ(j,.002+Math.sin(verts.getX(j)/width*Math.PI)*(.002+i*.0014));
        paper.computeVertexNormals();
        const surface=M.paper.clone();surface.side=T.DoubleSide;
        leaf.add(new T.Mesh(paper,surface));leaves.push(leaf);
      }
      for(const y of [-bh*.39,bh*.39]){
        box(M.brass,width/2,y,.010,width*.79,.008,.005,0,0,0,hinge);
        box(M.brass,-width/2-.017,y,0,.007,.023,t*1.18,0,0,0,spine);
      }
      for(const x of [width*.12,width*.88])box(M.brass,x,0,.010,.005,bh*.78,.005,0,0,0,hinge);
      const seal=new T.Mesh(new T.PlaneGeometry(width*.60,bh*.66),new T.MeshBasicMaterial({map:engraving(section.id),transparent:true,depthWrite:false}));
      seal.position.set(width/2,0,.0108);hinge.add(seal);
      const label=painted(512,120,(c,w,h)=>{
        c.fillStyle=section.color;c.fillRect(0,0,w,h);c.fillStyle="#f4d49b";c.textAlign="center";c.textBaseline="middle";c.font="600 42px Georgia";
        c.fillText(featured.title,w/2,h*.51,w-15);
      });
      const labelMesh=new T.Mesh(new T.PlaneGeometry(bh*.70,t*.75),new T.MeshBasicMaterial({map:label}));
      labelMesh.position.x=-width/2-.018;labelMesh.rotation.set(0,-Math.PI/2,Math.PI/2);spine.add(labelMesh);
      const target=new T.Mesh(new T.BoxGeometry(.30,bh+.18,.265),new T.MeshBasicMaterial({visible:false}));
      b.add(target);
      const glow=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.136,bh+.024,.267)),new T.LineBasicMaterial({color:"#f4cc84",transparent:true,opacity:.96}));
      glow.position.z=-.022;glow.visible=false;b.add(glow);
      volumes.set(featured.id,{group:b,hinge,spine,target,glow,home:b.position.clone(),turn:b.quaternion.clone(),front,back,pages,leaves});
    }
    if(!quiet && inventory.length){
      const p={x:pos.x+.295*Math.sin(pos.angle),y:pos.y+h+.145,z:pos.z+.295*Math.cos(pos.angle),angle:pos.angle};
      sign(p,section.title.toUpperCase(),2.35,.263,section.color);
    }
  }
  for(const section of library.sections){
    const indices=section.id==="bestiary"||section.id==="geography"?[-2,-1,0,1,2,3,4,5]:
      section.id==="archives"?[-4,-3,-2,-1,0,1,2,3,4]:[0,1];
    for(const i of indices)shelf(section,i);
  }
  // Extra upper wall shelves, away from stair and railing travel lines.
  for(const s of [-1,1])for(const z of [-9.4,-4,1.4,6.8,12.2]){
    if(s===1&&z===6.8)continue; // occupied by the moving east screen and its pocket
    const p={x:s*17.62,y:upperY,z,angle:-s*Math.PI/2};
    colliders.push([p.x,z,.41,1.8,p.y,p.y+1.9]);local(p,"box",M.dark,0,.93,-.13,1.8,1.86,.19);
    for(const x of [-.88,.88])local(p,"box",M.oak,x,.94,0,.10,1.88,.4);
    for(let j=0;j<5;j++){
      const y=.12+j*.36;local(p,"box",M.edge,0,y,0,1.84,.074,.40);
      if(j===4)continue;
      for(let i=0;i<17;i++){
        const x=-.78+i*.096,h=.19+rand()*.095;
        local(p,"box",M.book,x,y+.04+h/2,.05,.078,h,.19,0,M.books[Math.floor(rand()*M.books.length)]);
        local(p,"box",M.brass,x,y+.08,.149,.069,.008,.009);
      }
    }
  }
  return volumes;
}
