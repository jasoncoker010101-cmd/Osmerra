import * as T from "three";
import {bedAt,frame} from "./terrain-math.mjs";
import {isActive,patchBed} from "./living-model.mjs";

const form=document.querySelector("[data-world3d]"), $=s=>form.querySelector(s), base=form.dataset.base;
const load=async name=>{const r=await fetch(`${base}assets/${name}.json`);if(!r.ok)throw Error(name);return r.json();};
const mat=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.87,...options});
const tag=(name,value)=>{const e=document.createElement("option");e.value=value;e.textContent=name;return e;};
export async function loadLiving3D({scene,camera,controls,args,arrive,render}){
  const [world,dem]=await Promise.all([load("living/world"),load("maps/heightfield")]);
  const lookup=new Map(world.records.map(r=>[r.id,r])), f=frame(dem);
  const overlay=new T.Group(), town=new T.Group();town.visible=false;scene.add(overlay,town);
  const eraField=$("[data-world-era]"), places=$("[data-world-place]"), status=$("[data-world-status]"), back=$("[data-world-return]");
  const globalItems=[],localItems=[],ray=new T.Raycaster();
  let localGround,localData,localMode=false,current=null,play;
  let era=args.has("era")&&Number.isInteger(+args.get("era"))?T.MathUtils.clamp(+args.get("era"),0,world.eras.length-1):world.eras.length-1;
  world.eras.forEach((r,i)=>eraField.append(tag(r.name,i)));eraField.value=era;
  const globalPoint=([e,n],delta=0)=>new T.Vector3(...f.enToGLTF(e,n,Math.max(0,bedAt(dem,e,n,f)??0)+delta));
  const dot=new T.SphereGeometry(1,10,7), dotM=mat("#eac574",{emissive:"#48351a"}), dotW=mat("#8ddbd0",{emissive:"#265954"});
  const lines={roads:new T.LineBasicMaterial({color:"#ffe4ad",transparent:true,opacity:.78}),waters:new T.LineBasicMaterial({color:"#75e7f2",transparent:true,opacity:.86})};
  for(const r of world.records){
    if(r.line&&lines[r.layer]){
      const object=new T.Line(new T.BufferGeometry().setFromPoints(r.line.map(p=>globalPoint(p,40))),lines[r.layer]);
      object.userData.id=r.id;overlay.add(object);globalItems.push([r,object]);continue;
    }
    if(!r.en||r.footprint||r.parent||r.line||r.layer==="politics")continue;
    const object=new T.Mesh(dot,r.sourceRecord?dotW:dotM);
    const s=/capital/.test(r.type)?.101:r.sourceRecord?.077:.062;
    object.position.copy(globalPoint(r.en,150));object.scale.setScalar(s);object.userData.id=r.id;
    overlay.add(object);globalItems.push([r,object]);
  }
  const provinces=world.political.map((state)=>{
    const group=new T.Group();
    for(const claim of state){
      const verts=[];
      for(const [e,n,len] of claim.runs)for(let i=0;i<len;i++){
        const x=e+10000*i,c=[globalPoint([x-5000,n-5000],25),globalPoint([x+5000,n-5000],25),globalPoint([x-5000,n+5000],25),globalPoint([x+5000,n+5000],25)];
        for(const j of [0,1,3,0,3,2])verts.push(...c[j].toArray());
      }
      if(!verts.length)continue;
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(verts,3));
      const m=new T.Mesh(g,new T.MeshBasicMaterial({color:lookup.get(claim.id).color,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide}));
      m.userData.id=claim.id;group.add(m);
    }
    overlay.add(group);return group;
  });
  function announce(r){
    current=r??null;
    status.textContent=r?`${r.name} · ${r.type} · ${r.status}${r.z!=null?` · ${r.z.toLocaleString()} m`: ""}. ${r.text}`:
      `${world.eras[era].name} · ${world.eras[era].note}`;
    back.href=`${base}living/?era=${era}${r?`&place=${encodeURIComponent(r.id)}`:""}`;
    back.textContent=r?`Read ${r.name} in 2D`:"Open this era in 2D";
    if(r&&[...places.options].some(x=>x.value===r.id))places.value=r.id;
  }
  function applyEra(){
    eraField.value=era;
    for(const [r,o] of [...globalItems,...localItems])o.visible=isActive(r,era);
    for(const [i,g] of provinces.entries())g.visible=i===era;
    places.replaceChildren(tag("Choose a place",""),...world.records.filter(r=>r.en&&isActive(r,era)).sort((a,b)=>a.name.localeCompare(b.name)).map(r=>tag(r.name,r.id)));
    announce(current&&isActive(current,era)?current:null);render();
  }
  function setLocal(value){localMode=value;overlay.visible=!value;town.visible=value;}
  const box=new T.BoxGeometry(1,1,1), roofGeo=new T.BufferGeometry(), roofXYZ=[
    -.5,0,-.5, .5,0,-.5, .5,1,0, -.5,1,0, -.5,0,.5, .5,0,.5];
  roofGeo.setAttribute("position",new T.Float32BufferAttribute(roofXYZ,3));
  roofGeo.setIndex([0,3,2,0,2,1,3,4,5,3,5,2,0,4,3,1,2,5]);roofGeo.computeVertexNormals();
  const walls={stone:mat("#b9b6a7"),timber:mat("#825539"),plaster:mat("#e6ce9f")};
  const roofs={stone:mat("#515e68",{side:T.DoubleSide}),timber:mat("#544541",{side:T.DoubleSide}),plaster:mat("#9f533d",{side:T.DoubleSide})};
  const trim=mat("#463627"), stone=mat("#837861"), pane=mat("#49676c"), pale=mat("#cdc0a1"), shutter=mat("#647758");
  let localY=0;
  const localPoint=(e,n,offset=0)=>{
    const [x,,z]=f.enToGLTF(e,n,0),A=patchBed(localData,e,n),mid=patchBed(localData,...localData.center);
    return new T.Vector3(x,localY+((A??mid)-mid+offset)/f.horizontal,z);
  };
  const m=metres=>metres/f.horizontal;
  function cube(parent,x,y,z,dx,dy,dz,material){
    const o=new T.Mesh(box,material);o.position.set(m(x),m(y),m(z));o.scale.set(m(dx),m(dy),m(dz));parent.add(o);return o;
  }
  function model(r){
    const o=new T.Group();o.position.copy(localPoint(...r.en,-.65));o.rotation.y=r.azimuth*Math.PI/180;o.userData.id=r.id;
    const l=r.length,w=r.width,h=r.height;
    cube(o,0,.6,0,l+.5,1.2,w+.5,stone);
    cube(o,0,h/2+.8,0,l,h,w,walls[r.skin]);
    const roof=new T.Mesh(roofGeo,roofs[r.skin]);roof.position.y=m(h+.75);roof.scale.set(m(l+1.1),m(Math.max(2,w*.31)),m(w+1.1));o.add(roof);
    cube(o,0,h+.44,0,l+.72,.32,w+.4,trim);
    for(const side of [-1,1]){
      const n=Math.max(2,Math.floor(l/5)-1);
      for(let k=1;k<=n;k++){
        const x=(k/(n+1)-.5)*l;
        cube(o,x,h*.66,side*(w/2+.05),1.15,1.5,.18,trim);
        cube(o,x,h*.66,side*(w/2+.17),.8,1.11,.092,pane);
        if(r.skin==="plaster"){
          for(const d of [-1,1])cube(o,x+d*.65,h*.66,side*(w/2+.19),.29,1.33,.14,shutter);
        }else if(r.skin==="timber"){
          cube(o,x-2,.8+h/2,side*(w/2+.07),.22,h,.23,trim);
        }
      }
      cube(o,0,1.7,side*(w/2+.07),1.9,2.65,.22,trim);
      cube(o,0,.28,side*(w/2+.58),2.9,.43,1.45,stone);
    }
    if(r.skin!=="timber")cube(o,l*.24,h+w*.22,0,1.15,h*.42,1.25,stone);
    if(r.id==="charter-hall"){
      cube(o,l*.34,10,-2,9,25,9,walls.stone);cube(o,l*.34,22.8,-2,10.6,.8,10.6,pale);
      for(const x of [-4,4])for(const n of [-4,4])cube(o,l*.34+x,26,-2+n,2,2.2,2,stone);
      cube(o,-6,4,w/2+3.1,22,.64,6.7,roofs.stone);
      for(const x of [-15,-9,-3,3])cube(o,x,2,w/2+5.5,1.1,3.9,1.1,pale);
      for(let i=0;i<3;i++)cube(o,-6,.21+i*.24,w/2+6.7-i*.55,23,.38,2.7-i*.4,stone);
    }
    return o;
  }
  async function makeLocal(){
    localData=await load("living/local");
    const {size,cell,center}=localData, n=size+1,half=size*cell/2;
    localY=globalPoint(center).y;
    const vertices=[],tri=[],colors=[],tint=new T.Color();
    for(let j=0;j<=size;j++)for(let i=0;i<=size;i++){
      const [e,N]=[center[0]+i*cell-half,center[1]+j*cell-half],p=j*n+i;
      vertices.push(...localPoint(e,N).toArray());
      const x=(e-center[0])/half,y=(N-center[1])/half;
      tint.set(Math.abs(y)<.28&&Math.abs(x)<.67?"#9d8c59":Math.sin(i*.34)*Math.sin(j*.3)>.29?"#8a8450":"#687448").multiplyScalar(1+.13*Math.sin(i*.7+j*.33));
      colors.push(tint.r,tint.g,tint.b);
      if(i<size&&j<size)tri.push(p,p+1,p+n+1,p,p+n+1,p+n);
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.setIndex(tri);g.computeVertexNormals();
    localGround=new T.Mesh(g,mat("white",{vertexColors:true}));town.add(localGround);
    for(const r of world.records.filter(r=>r.parent==="alder-crossing")){
      if(r.footprint){const o=model(r);town.add(o);localItems.push([r,o]);}
      else if(r.polygon){
        const vv=r.polygon.map(p=>localPoint(...p,.12));
        const g=new T.BufferGeometry().setFromPoints(vv);g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
        const o=new T.Mesh(g,mat("#a2934f",{side:T.DoubleSide}));o.userData.id=r.id;town.add(o);localItems.push([r,o]);
      }
      else if(r.line){
        const v=[],idx=[];
        for(let k=1;k<r.line.length;k++){
          const a=r.line[k-1],b=r.line[k],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),span=r.widthM/2;
          const steps=Math.ceil(L/12), start=v.length/3;
          for(let s=0;s<=steps;s++){
            const e=a[0]+dx*s/steps,n=a[1]+dy*s/steps;
            for(const t of [-1,1])v.push(...localPoint(e-dy/L*t*span,n+dx/L*t*span,.21).toArray());
            const j=start+s*2;if(s)idx.push(j-2,j-1,j,j,j-1,j+1);
          }
        }
        const gg=new T.BufferGeometry();gg.setAttribute("position",new T.Float32BufferAttribute(v,3));gg.setIndex(idx);gg.computeVertexNormals();
        const o=new T.Mesh(gg,mat("#ae926a",{side:T.DoubleSide}));o.userData.id=r.id;town.add(o);localItems.push([r,o]);
      }
    }
    const tree=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat("#4e6236"),125);
    const trunks=new T.InstancedMesh(box,mat("#634828"),125), dummy=new T.Object3D();
    for(let i=0;i<125;i++){
      const x=Math.sin(i*12.911)*1050,y=(i%2?1:-1)*(355+Math.abs(Math.sin(i*7.293))*660),h=3.8+Math.abs(Math.sin(i*13))*5;
      dummy.position.copy(localPoint(center[0]+x,center[1]+y,h*.72));dummy.scale.set(m(h*.47),m(h*.62),m(h*.45));dummy.updateMatrix();tree.setMatrixAt(i,dummy.matrix);
      dummy.position.copy(localPoint(center[0]+x,center[1]+y,h*.23));dummy.scale.set(m(.68),m(h*.54),m(.68));dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);
    }
    town.add(tree,trunks);applyEra();
  }
  let localPromise,navigation=0;
  async function go(id){
    const r=lookup.get(id);if(!r?.en)return;
    const key=++navigation;
    if(!isActive(r,era)){
      const first=world.eras.findIndex((_,i)=>isActive(r,i));if(first!==-1)era=first;
      applyEra();
    }
    announce(r);
    if(r.id==="alder-crossing"||r.parent==="alder-crossing"){
      try{await(localPromise??=makeLocal().catch(e=>{localPromise=null;throw e;}));}
      catch{status.textContent="Local terrain is unavailable; try again or use the 2D plan.";return;}
      if(key!==navigation)return;
      arrive(localPoint(...r.en,r.footprint?r.height*.4:3),r.footprint?.00104:r.line?.006:.017,true);
    }else arrive(globalPoint(r.en,0),r.sourceRecord?13:7.3,false);
  }
  function pick(x,y){
    ray.setFromCamera(new T.Vector2(x,y),camera);ray.params.Line.threshold=localMode?.000065:.06;
    const available=localMode?localItems:globalItems;
    const q=ray.intersectObjects(available.filter(([,o])=>o.visible).map(([,o])=>o),true)[0]??(!localMode?ray.intersectObjects(provinces[era].children,false)[0]:null);
    if(!q)return;
    let o=q.object;while(o&&!o.userData.id)o=o.parent;const r=lookup.get(o?.userData.id);
    if(r){announce(r);render();}
  }
  eraField.addEventListener("change",()=>{clearInterval(play);play=null;$("[data-world-play]").textContent="Play eras";era=+eraField.value;applyEra();});
  $("[data-world-play]").addEventListener("click",e=>{
    if(play){clearInterval(play);play=null;e.target.textContent="Play eras";return;}
    if(era===world.eras.length-1){era=0;applyEra();}
    e.target.textContent="Pause eras";play=setInterval(()=>{
      if(era+1===world.eras.length){clearInterval(play);play=null;e.target.textContent="Play eras";return;}
      era++;applyEra();
    },1250);
  });
  places.addEventListener("change",()=>go(places.value));
  $("[data-world-local]").addEventListener("click",()=>go("alder-crossing"));
  for(const e of form.querySelectorAll("[data-world-control]"))e.hidden=false;
  applyEra();
  return {go,pick,setLocal,ground:()=>localGround,initial:args.get("place"),sample:(e,n)=>{
    const z=patchBed(localData,e,n);
    if(z!=null)status.textContent=`Local tile · ${(e/1000).toFixed(3)} km E, ${(n/1000).toFixed(3)} km N · ${z.toFixed(2)} m to candidate datum. The lower survey panel samples the 5 km bed.`;
  }};
}
