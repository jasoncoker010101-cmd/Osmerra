import * as THREE from "three";
import { OrbitControls } from "../three/OrbitControls.js";
import { GLTFLoader } from "../three/GLTFLoader.js";

const stage=document.querySelector("#terrain-stage");
const canvas=document.querySelector("#osmerra-terrain");
const loading=document.querySelector("#terrain-loading");
const failure=document.querySelector("#terrain-error");
const modes=[...document.querySelectorAll("[data-terrain-view]")];
const buttons=[...document.querySelectorAll("[data-camera], #terrain-reset")];
for (const button of [...modes,...buttons]) button.disabled=true;
let renderer,observer,controls;
const fail=()=>{
  stage.classList.remove("terrain-ready");
  loading.hidden=true;
  failure.hidden=false;
  observer?.disconnect();
  controls?.dispose();
  renderer?.dispose();
  for(const button of [...modes,...buttons])button.disabled=true;
};
try {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color("#152b32");
  scene.fog=new THREE.FogExp2("#152b32",.018);
  const camera=new THREE.PerspectiveCamera(37,1,.1,100);
  const preset=(ratio)=>{
    const framing=Math.min(1.15,ratio)*(ratio<1?.86:1);
    camera.position.set(6,Math.max(20,22/framing),Math.max(15,18/framing));
  };
  renderer=new THREE.WebGLRenderer({canvas,antialias:true, powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.5));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.13;
  controls=new OrbitControls(camera,canvas);
  controls.minDistance=4.6;
  controls.maxDistance=62;
  controls.maxPolarAngle=Math.PI*.47;
  const sun=new THREE.DirectionalLight("#ffe0b6",2.8);
  sun.position.set(-13,17,-11);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:13,bottom:-13,far:54});
  sun.shadow.normalBias=.027;
  scene.add(sun,new THREE.HemisphereLight("#cfeaff","#514c3f",1.62));
  let model,land,relief,elevation,frame;
  function render(){
    if(!model || frame)return;
    frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,camera);});
  }
  function reset(){preset(camera.aspect);controls.target.set(.05,.25,0);controls.update();render();}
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
  controls.addEventListener("change",render);
  controls.listenToKeyEvents(canvas);
  const gltf=await new GLTFLoader().loadAsync(stage.dataset.modelSrc);
  model=gltf.scene;
  model.traverse(o=>{
    if(!o.isMesh)return;
    o.receiveShadow=true;
    const color=o.geometry.getAttribute("color"),p=o.geometry.getAttribute("position");
    if(!color)return;
    land=o;o.castShadow=true;
    relief=color;
    // glTF's exported positions use Y-up. Avoid variadic Math.max on dense meshes.
    let top=0;
    for(let i=0;i<p.count;i++)top=Math.max(top,p.getY(i));
    const rgb=new Float32Array(p.count*3);
    const low=new THREE.Color("#4d7d70"),middle=new THREE.Color("#bd9764"),high=new THREE.Color("#f1e5c8"),tint=new THREE.Color();
    for(let i=0;i<p.count;i++){
      const h=THREE.MathUtils.clamp(p.getY(i)/(top||1),0,1);
      if(h<.55)tint.copy(low).lerp(middle,h/.55);else tint.copy(middle).lerp(high,(h-.55)/.45);
      tint.toArray(rgb,i*3);
    }
    elevation=new THREE.BufferAttribute(rgb,3);
  });
  if(!land)throw new Error("Candidate terrain is missing its elevation colors.");
  scene.add(model);
  stage.classList.add("terrain-ready");
  loading.hidden=true;
  for(const button of [...modes,...buttons])button.disabled=false;
  modes.forEach(button=>button.addEventListener("click",()=>{
    const mode=button.dataset.terrainView;
    for(const b of modes)b.setAttribute("aria-pressed",String(b===button));
    land.material.wireframe=mode==="wire";
    land.geometry.setAttribute("color",mode==="height"?elevation:relief);
    render();
  }));
  function move(action){
    if(action==="reset"){reset();return;}
    const offset=camera.position.clone().sub(controls.target);
    if(action==="left"||action==="right")offset.applyAxisAngle(new THREE.Vector3(0,1,0),action==="left"?-.24:.24);
    else offset.setLength(THREE.MathUtils.clamp(offset.length()*(action==="in"?.8:1.25),controls.minDistance,controls.maxDistance));
    camera.position.copy(controls.target).add(offset);controls.update();render();
  }
  buttons.forEach(b=>b.addEventListener("click",()=>move(b.dataset.camera||"reset")));
  canvas.addEventListener("keydown",e=>{if(!["+","=","-"].includes(e.key))return;e.preventDefault();move(e.key==="-"?"out":"in");});
  canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();fail();});
  render();
} catch {fail();}
