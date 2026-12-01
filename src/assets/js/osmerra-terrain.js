import * as THREE from "three";
import { OrbitControls } from "../three/OrbitControls.js";
import { GLTFLoader } from "../three/GLTFLoader.js";
import { frame as coordinateFrame } from "./terrain-math.mjs";

const stage=document.querySelector("#terrain-stage");
const canvas=document.querySelector("#osmerra-terrain");
const loading=document.querySelector("#terrain-loading");
const failure=document.querySelector("#terrain-error");
const modes=[...document.querySelectorAll("[data-terrain-view]")];
const buttons=[...document.querySelectorAll("[data-camera], #terrain-reset")];
const pick=document.querySelector("[data-point-mode]"), lodLabel=stage.querySelector("[data-terrain-lod]");
const actions=[...modes,...buttons,pick];
for (const button of actions) button.disabled=true;
let renderer,observer,controls;
const fail=()=>{
  stage.classList.remove("terrain-ready");
  loading.hidden=true;
  failure.hidden=false;
  observer?.disconnect();
  controls?.dispose();
  renderer?.dispose();
  for(const button of actions)button.disabled=true;
};
try {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color("#152b32");
  scene.fog=new THREE.FogExp2("#152b32",.009);
  const camera=new THREE.PerspectiveCamera(37,1,.1,180);
  const preset=(ratio)=>{
    const framing=Math.min(1.15,ratio)*(ratio<1?.86:1);
    camera.position.set(5,Math.max(29,31/framing),Math.max(21,26/framing));
  };
  renderer=new THREE.WebGLRenderer({canvas,antialias:true, powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.5));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.13;
  controls=new OrbitControls(camera,canvas);
  controls.minDistance=4.6;
  controls.maxDistance=120;
  controls.maxPolarAngle=Math.PI*.499;
  const sun=new THREE.DirectionalLight("#ffe0b6",2.8);
  sun.position.set(-13,17,-11);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-21,right:21,top:19,bottom:-19,far:65});
  sun.shadow.normalBias=.027;
  scene.add(sun,new THREE.HemisphereLight("#cfeaff","#514c3f",1.62));
  let model,land,water,fine,frame,loadFine,mode="relief",measuring=false,pointerStart,living,local=false;
  let coordinates;
  const variants=new Map();
  function colors(mesh){
    const p=mesh.geometry.getAttribute("position"),rgb=new Float32Array(p.count*3);
    const shoal=new THREE.Color("#57988d"),deep=new THREE.Color("#082640");
    const low=new THREE.Color("#668c68"),middle=new THREE.Color("#bd9764"),high=new THREE.Color("#f1e5c8"),tint=new THREE.Color();
    for(let i=0;i<p.count;i++){
      const z=p.getY(i);
      if(z<0)tint.copy(shoal).lerp(deep,Math.min(1,-z/1.7));
      else if(z<.9)tint.copy(low).lerp(middle,z/.9);
      else tint.copy(middle).lerp(high,Math.min(1,(z-.9)/1.4));
      tint.toArray(rgb,i*3);
    }
    variants.set(mesh,{relief:mesh.geometry.getAttribute("color"),elevation:new THREE.BufferAttribute(rgb,3)});
  }
  function display(){
    if(!land)return;
    water.visible=!local&&mode!=="bath"&&mode!=="wire";
    for(const mesh of [land,fine].filter(Boolean)){
      mesh.material.wireframe=mode==="wire";
      mesh.geometry.setAttribute("color",variants.get(mesh)[mode==="relief"||mode==="wire"?"relief":"elevation"]);
    }
  }
  async function detailGrid(){
    const response=await fetch(new URL("../maps/heightfield.json",import.meta.url));
    if(!response.ok)throw Error("Fine grid unavailable");
    const field=await response.json();
    coordinates=coordinateFrame(field);
    const w=field.nx+1,h=field.ny+1,xyz=new Float32Array(w*h*3),rgb=new Float32Array(w*h*3);
    const faces=new Uint32Array(field.nx*field.ny*6);
    const stops=[[-2,[.017,.042,.082]],[-.45,[.03,.10,.15]],[-.002,[.10,.27,.27]],[0,[.47,.36,.19]],[.12,[.40,.39,.23]],[.42,[.20,.29,.16]],[.85,[.29,.30,.20]],[1.55,[.55,.48,.34]],[2.4,[.67,.63,.52]]];
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const k=j*w+i,z=field.values[k];
      xyz.set(coordinates.enToGLTF(...coordinates.gridToEN(i,j),z*coordinates.vertical),k*3);
      let s=1;while(s<stops.length-1&&z>stops[s][0])s++;
      const [lo,a]=stops[s-1],[hi,b]=stops[s],t=THREE.MathUtils.clamp((z-lo)/(hi-lo),0,1);
      const shade=1+.065*Math.sin(k*19.17);
      for(let c=0;c<3;c++)rgb[k*3+c]=(a[c]+(b[c]-a[c])*t)*shade;
      if(i<field.nx&&j<field.ny)faces.set([k,k+1,k+w+1,k,k+w+1,k+w],(j*field.nx+i)*6);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.BufferAttribute(xyz,3));g.setAttribute("color",new THREE.BufferAttribute(rgb,3));
    g.setIndex(new THREE.BufferAttribute(faces,1));g.computeVertexNormals();g.computeBoundingSphere();
    fine=new THREE.Mesh(g,land.material.clone());fine.receiveShadow=true;fine.castShadow=true;
    scene.add(fine);colors(fine);display();updateLOD();render();
  }
  function updateLOD(){
    if(!land)return;
    if(local){land.visible=false;if(fine)fine.visible=false;lodLabel.textContent="PROPOSAL · ALDER CROSSING · 30 M TERRAIN";return;}
    const distance=camera.position.distanceTo(controls.target);
    const near=distance<(fine?.visible?29:24);
    if(near&&!loadFine){
      lodLabel.textContent="CANDIDATE · LOADING 5 KM GRID";
      loadFine=detailGrid().catch(()=>{lodLabel.textContent="CANDIDATE · 10 KM GRID (DETAIL UNAVAILABLE)";});
    }
    if(fine){
      fine.visible=near;land.visible=!near;
      lodLabel.textContent=`CANDIDATE · ${near?"5 KM DETAIL":"10 KM OVERVIEW"}`;
    }else{land.visible=true;if(!near)lodLabel.textContent="CANDIDATE · 10 KM OVERVIEW";}
  }
  function render(){
    if(!model || frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      stage.dataset.azimuth=String((controls.getAzimuthalAngle()*180/Math.PI+360)%360);
      stage.dataset.polar=String(controls.getPolarAngle()*180/Math.PI);
      renderer.render(scene,camera);
    });
  }
  function sceneScale(next){
    local=next;controls.minDistance=next?.00014:4.6;controls.maxDistance=next?.040:120;
    camera.near=next?.000018:.1;camera.far=next?.18:180;camera.updateProjectionMatrix();
    scene.fog.density=next?12:.009;
    sun.position.set(-13,17,-11);
    sun.castShadow=!next;
    living?.setLocal(next);
    if(land){display();updateLOD();}
    for(const b of modes)b.disabled=next;
  }
  function reset(){sceneScale(false);preset(camera.aspect);controls.target.set(-2.5,0,-1.5);controls.update();render();}
  function fit(){
    if(!stage.clientWidth||!stage.clientHeight)return;
    camera.aspect=stage.clientWidth/stage.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth,stage.clientHeight,false);
    render();
  }
  observer=new ResizeObserver(fit);
  observer.observe(stage);
  fit();
  reset();
  controls.addEventListener("change",()=>{updateLOD();render();});
  controls.listenToKeyEvents(canvas);
  const gltf=await new GLTFLoader().loadAsync(stage.dataset.modelSrc);
  model=gltf.scene;
  model.traverse(o=>{
    if(!o.isMesh)return;
    o.receiveShadow=true;
    if(o.userData.water_datum)water=o;
    const color=o.geometry.getAttribute("color");
    if(!color)return;
    land=o;o.castShadow=true;
    colors(land);
  });
  if(!land||!water)throw new Error("Candidate terrain is missing bed or reference water.");
  scene.add(model);
  try {
    const { addStoryMap } = await import("./story-map-3d.mjs");
    await addStoryMap({
      THREE, scene,
      terrainMesh: () => fine?.visible ? fine : land,
      url: new URL("../maps/story-map-locations.json", import.meta.url)
    });
  } catch (error) {
    console.warn("The story-location overlay could not be loaded; terrain remains available.", error);
  }
  display();
  stage.classList.add("terrain-ready");
  loading.hidden=true;
  for(const button of actions)button.disabled=false;
  modes.forEach(button=>button.addEventListener("click",()=>{
    mode=button.dataset.terrainView;
    for(const b of modes)b.setAttribute("aria-pressed",String(b===button));
    display();render();
  }));
  pick.addEventListener("click",()=>{
    measuring=!measuring;pick.setAttribute("aria-pressed",String(measuring));stage.classList.toggle("point-mode",measuring);
  });
  function pointAt(x,y){
    const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(x,y),camera);
    const hit=ray.intersectObject(local&&living?.ground?living.ground():fine?.visible?fine:land,false)[0];
    if(hit){
      const p=hit.point,hm=coordinates?.horizontal??land.userData.horizontal_m_per_unit;
      if(hm){
        if(local)living?.sample(p.x*hm,-p.z*hm);
        document.dispatchEvent(new CustomEvent("foundation-point",{detail:[p.x*hm,-p.z*hm]}));
      }
    }
  }
  canvas.addEventListener("pointerdown",e=>{pointerStart=e.isPrimary?[e.clientX,e.clientY]:null;});
  canvas.addEventListener("pointerup",e=>{
    if(!pointerStart||Math.hypot(e.clientX-pointerStart[0],e.clientY-pointerStart[1])>5)return;
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;
    if(measuring)pointAt(x,y);else living?.pick(x,y);
  });
  function move(action){
    if(action==="reset"){reset();return;}
    const offset=camera.position.clone().sub(controls.target);
    if(action==="left"||action==="right")offset.applyAxisAngle(new THREE.Vector3(0,1,0),action==="left"?-.24:.24);
    else if(action==="top"||action==="horizon"){const distance=offset.length(),theta=Math.atan2(offset.x,offset.z),polar=action==="top"?.002:Math.PI*.474;offset.setFromSphericalCoords(distance,polar,theta);}
    else offset.setLength(THREE.MathUtils.clamp(offset.length()*(action==="in"?.8:1.25),controls.minDistance,controls.maxDistance));
    camera.position.copy(controls.target).add(offset);controls.update();render();
  }
  buttons.forEach(b=>b.addEventListener("click",()=>move(b.dataset.camera||"reset")));
  const launch=document.querySelector("[data-load-world]"), args=new URLSearchParams(location.search);
  const worldStatus=document.querySelector("[data-world-status]");
  async function loadWorld(){
    if(living||launch.disabled)return;
    launch.disabled=true;worldStatus.textContent="Loading the shared location registry…";
    try{
      const {loadLiving3D}=await import("./living-3d.mjs");
      const arrive=(target,distance,detail)=>{
        sceneScale(detail);
        controls.target.copy(target);
        camera.position.copy(target).add(new THREE.Vector3(distance*.66,distance*.56,distance*.65));
        controls.update();render();
      };
      living=await loadLiving3D({scene,camera,controls,args,arrive,render});
      if(living.initial)await living.go(living.initial);
      render();launch.hidden=true;
    }catch(e){console.warn(e);worldStatus.textContent="The proposed world layers could not load. Survey terrain is still available.";launch.disabled=false;}
  }
  launch.addEventListener("click",loadWorld);
  if(args.has("living")||args.has("place"))loadWorld();
  canvas.addEventListener("keydown",e=>{
    if(e.key==="Enter"&&measuring){e.preventDefault();pointAt(0,0);}
    if(!["+","=","-"].includes(e.key))return;e.preventDefault();move(e.key==="-"?"out":"in");
  });
  canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();fail();});
  render();
} catch {fail();}
