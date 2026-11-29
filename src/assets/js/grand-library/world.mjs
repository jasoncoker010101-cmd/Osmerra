import * as T from "three";
import {makeMaterials} from "./materials.mjs";
import {workshop,architecture,shelves} from "./models.mjs";
import {furnish} from "./furnishings.mjs";
import {canStep,spawn,zoneAt} from "./plan.mjs";

const ease = v => v*v*(3-2*v);
const qualities = {low:[.83,false],medium:[1.15,false],high:[1.65,true]};

export function createWorld(mount,library,{preferences,onAim,onZone,onInteract,onPause,onDevice,onError,onStep}){
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance",alpha:false});
  renderer.setClearColor("#30241d");renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.24;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  mount.append(renderer.domElement);
  renderer.domElement.addEventListener("webglcontextlost",event=>{event.preventDefault();cancelAnimationFrame(frame);onError();},{once:true});
  const scene=new T.Scene();scene.fog=new T.FogExp2("#705746",.024);
  const camera=new T.PerspectiveCamera(63,1,.045,59);
  camera.rotation.order="YXZ";
  scene.add(new T.HemisphereLight("#ffe6bc","#7b635a",2.18));
  const sun=new T.DirectionalLight("#ffdcac",2.45);sun.position.set(-9,13,6);
  sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;
  sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15;
  sun.shadow.camera.near=1;sun.shadow.camera.far=37;sun.shadow.bias=-.00025;
  scene.add(sun);
  const bounce=new T.DirectionalLight("#adc9da",.62);bounce.position.set(9,5,-11);scene.add(bounce);
  const thresholdLight=new T.PointLight("#ffe0a4",20,11,2);
  thresholdLight.position.set(0,3.14,17.1);scene.add(thresholdLight);
  const colliders=[],effects={lights:[]},M=makeMaterials(),W=workshop(scene,M);
  architecture(W,M,colliders,effects);
  const volumes=shelves(W,M,library,colliders);
  furnish(scene,W,M,colliders,effects);
  W.finish();
  effects.orb.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  for(const d of effects.doors)d.children[0].castShadow=true;

  const doorTarget=new T.Mesh(new T.BoxGeometry(3.03,3.64,.20),new T.MeshBasicMaterial({visible:false}));
  doorTarget.position.set(0,1.82,15.015);scene.add(doorTarget);
  const items=new Map([[doorTarget,{type:"door"}],...effects.links.map(i=>[i.target,i])]);
  for(const [id,book] of volumes)items.set(book.target,{type:"book",id,book});
  const targets=[...items.keys()];
  const marker=new T.Mesh(new T.OctahedronGeometry(.086),new T.MeshBasicMaterial({color:"#ffd28a"}));
  scene.add(marker);marker.visible=false;
  let markedBook=null;
  const boxes=colliders.map(([x,z,w,d,y=0,top=y+3.1])=>new T.Box3(new T.Vector3(x-w/2,y,z-d/2),new T.Vector3(x+w/2,top,z+d/2)));
  const raycast=new T.Raycaster();raycast.far=3.25;
  const center=new T.Vector2(), test=new T.Vector3();
  let p={...spawn},yaw=0,pitch=0,mode="intro",door=0,doorGoal=0,aim=null,bookMotion=null,held=null,zone,rafTime,time=0,frame;
  let joystick={x:0,y:0},lookPointer=null,walked=0,touch=false,lookActive=false;
  let lastFrame=0;
  const keys=new Set(), canvas=renderer.domElement;
  const dragging=new Map();
  const controlKeys=new Set(["KeyW","KeyS","KeyA","KeyD","ShiftLeft","ShiftRight"]);
  function clearInput(){keys.clear();joystick={x:0,y:0};lookPointer=null;lookActive=false;dragging.clear();
    const stick=document.querySelector("#joystick > div");if(stick)stick.style.translate="0px 0px";
  }
  const isWalking=()=>mode==="walk";
  function pointerLock(){
    if(touch || window.self!==window.top || !isWalking() || document.pointerLockElement===canvas || !canvas.requestPointerLock) return;
    try { canvas.requestPointerLock()?.catch(()=>{}); } catch { /* drag look remains available */ }
  }
  function release(){if(document.pointerLockElement===canvas)document.exitPointerLock();}
  function setMode(next){
    clearInput();mode=next;
    if(!isWalking()){release();setAim(null);}
  }
  function setAim(item){
    if(aim===item)return;
    if(aim?.book)aim.book.glow.visible=false;
    aim=item;
    if(aim?.book)aim.book.glow.visible=true;
    onAim(aim);
  }
  function act(){if(isWalking()&&aim)onInteract(aim);}
  function aimAt(){
    raycast.setFromCamera(center,camera);
    const hits=raycast.intersectObjects(targets,false);
    let hit=hits.find(({object})=>object!==doorTarget||!doorGoal);
    if(hit && held?.target===hit.object)hit=null;
    if(hit){
      const item=items.get(hit.object), tolerance=item.type==="book"?.31:.14;
      const blocked=boxes.some(b=>raycast.ray.intersectBox(b,test)&&test.distanceTo(camera.position)<hit.distance-tolerance);
      setAim(blocked?null:item);
    }else setAim(null);
  }
  function look(dx,dy){
    yaw-=dx*.0027*preferences.look;
    pitch=T.MathUtils.clamp(pitch-dy*.0027*preferences.look,-1.46,1.46);
  }
  function keyboard(e){
    if(!isWalking()||e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;
    if(controlKeys.has(e.code)){e.preventDefault();keys.add(e.code);}
    if(e.code==="KeyE"&&!e.repeat){e.preventDefault();act();}
    if(e.code==="Escape"&&!e.repeat && !document.pointerLockElement){e.preventDefault();onPause();}
  }
  window.addEventListener("keydown",keyboard);
  window.addEventListener("keyup",e=>keys.delete(e.code));
  window.addEventListener("blur",clearInput);
  document.addEventListener("pointerlockchange",()=>{if(!document.pointerLockElement)clearInput();});
  window.addEventListener("mousemove",e=>{if(isWalking() && document.pointerLockElement===canvas)look(e.movementX,e.movementY);});
  const lookArea=document.querySelector("#look-area"), stickArea=document.querySelector("#joystick"),stick=stickArea.firstElementChild;
  lookArea.addEventListener("pointerdown",e=>{
    if(!isWalking()||lookPointer!==null||e.button!==0)return;
    if(e.pointerType==="touch"||e.pointerType==="pen"){touch=true;onDevice(true);}
    lookPointer=e.pointerId;lookActive=false;dragging.set(e.pointerId,[e.clientX,e.clientY]);
    lookArea.setPointerCapture(e.pointerId);
  });
  lookArea.addEventListener("pointermove",e=>{
    if(!isWalking()||e.pointerId!==lookPointer || document.pointerLockElement===canvas)return;
    const q=dragging.get(e.pointerId);if(!q)return;
    const dx=e.clientX-q[0],dy=e.clientY-q[1];
    if(Math.abs(dx)+Math.abs(dy)>0)lookActive=true;
    look(dx,dy);dragging.set(e.pointerId,[e.clientX,e.clientY]);
  });
  lookArea.addEventListener("pointerup",e=>{
    if(e.pointerId===lookPointer && !lookActive && e.pointerType==="mouse")pointerLock();
    if(e.pointerId===lookPointer){lookPointer=null;dragging.delete(e.pointerId);}
  });
  lookArea.addEventListener("lostpointercapture",e=>{if(e.pointerId===lookPointer){lookPointer=null;dragging.delete(e.pointerId);}});
  let stickPointer=null;
  function updateStick(e){
    const r=stickArea.getBoundingClientRect(),max=r.width*.32;
    let x=(e.clientX-r.left-r.width/2)/max,y=(e.clientY-r.top-r.height/2)/max;
    const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}
    joystick={x,y};stick.style.translate=`${x*max}px ${y*max}px`;
  }
  stickArea.addEventListener("pointerdown",e=>{
    if(!isWalking()||stickPointer!==null)return;
    stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);updateStick(e);
  });
  stickArea.addEventListener("pointermove",e=>{if(isWalking()&&stickPointer===e.pointerId)updateStick(e);});
  stickArea.addEventListener("lostpointercapture",()=>{stickPointer=null;joystick={x:0,y:0};stick.style.translate="0px 0px";});

  function applyQuality(){
    const [resolution,shadows]=qualities[preferences.quality]||qualities.medium;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,resolution));
    renderer.shadowMap.enabled=shadows;sun.castShadow=shadows;
    effects.dust.visible=preferences.quality!=="low";effects.beams.forEach(b=>b.visible=preferences.quality!=="low");
    effects.lights.forEach((l,i)=>l.visible=preferences.quality!=="low"||i===0);
    resize();
  }
  function resize(){
    const w=mount.clientWidth,h=mount.clientHeight;if(w<1||h<1)return;
    camera.aspect=w/h;camera.fov=w/h<.8?76:63;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
  }
  new ResizeObserver(resize).observe(mount);
  function updateMotion(dt){
    if(!bookMotion)return;
    const a=bookMotion,b=a.book;
    a.elapsed+=dt;
    const t=Math.min(1,a.elapsed/a.duration);
    if(a.direction===1){
      if(t<.25){
        b.group.position.copy(b.home).lerp(a.extracted,ease(t*4));
      }else{
        b.group.position.copy(a.extracted).lerp(a.near,ease((t-.25)/.75));
        b.group.quaternion.copy(b.turn).slerp(a.facing,ease((t-.25)/.75));
        b.spine.rotation.y=Math.PI/2*(1-ease((t-.25)/.75));
      }
      b.hinge.rotation.y=-Math.PI*.93*ease(T.MathUtils.clamp((t-.73)/.27,0,1));
    }else{
      b.hinge.rotation.y=-Math.PI*.93*(1-ease(Math.min(1,t*3)));
      const k=ease(T.MathUtils.clamp((t-.23)/.77,0,1));
      b.group.position.copy(a.from).lerp(b.home,k);b.group.quaternion.copy(a.facing).slerp(b.turn,k);
      b.spine.rotation.y=Math.PI/2*k;
    }
    if(t===1){
      bookMotion=null;
      if(a.direction===-1){b.group.position.copy(b.home);b.group.quaternion.copy(b.turn);held=null;}
      a.done();
    }
  }
  function pick(id,done){
    const book=volumes.get(id);
    if(!book||held){done();return;}
    held=book;setMode("pickup");
    const extracted=new T.Vector3(0,0,.32).applyQuaternion(book.turn).add(book.home);
    const near=new T.Vector3(.09,-.034,-.47).applyQuaternion(camera.quaternion).add(camera.position);
    bookMotion={book,extracted,near,facing:camera.quaternion.clone(),direction:1,elapsed:0,duration:preferences.reduce?.03:.82,done};
  }
  function returnBook(done){
    if(!held){done();return;}
    setMode("return");
    bookMotion={book:held,from:held.group.position.clone(),facing:held.group.quaternion.clone(),
      direction:-1,elapsed:0,duration:preferences.reduce?.03:.65,done};
  }
  function update(dt){
    time+=dt;
    if(isWalking()){
      const x=+keys.has("KeyD")-+keys.has("KeyA")+joystick.x;
      const z=+keys.has("KeyS")-+keys.has("KeyW")+joystick.y;
      const magnitude=Math.max(1,Math.hypot(x,z)),speed=(keys.has("ShiftLeft")||keys.has("ShiftRight")?4.5:3.05)*preferences.speed*dt/magnitude;
      const c=Math.cos(yaw),s=Math.sin(yaw),dx=(x*c+z*s)*speed,dz=(z*c-x*s)*speed,doorOpen=door>.83;
      let moved=0;
      if(dx){const y=canStep(p.x+dx,p.z,p.y,colliders,doorOpen);if(y!==null){p.x+=dx;p.y=y;moved+=Math.abs(dx);}}
      if(dz){const y=canStep(p.x,p.z+dz,p.y,colliders,doorOpen);if(y!==null){p.z+=dz;p.y=y;moved+=Math.abs(dz);}}
      walked+=moved;
      if(walked>.64){walked=0;onStep();}
    }
    if(mode==="intro"){camera.position.set(.02,2.22,11.55);camera.rotation.set(.23,0,0,"YXZ");}
    else if(mode==="walk"||mode==="paused"){
      camera.position.set(p.x,p.y+1.65,p.z);camera.rotation.set(pitch,yaw,0,"YXZ");
    }
    if(door<doorGoal){door=Math.min(1,door+dt*(preferences.reduce?17:1.2));effects.doors.forEach((d,i)=>d.rotation.y=(i===0?1:-1)*1.43*ease(door));}
    if(!preferences.reduce){
      effects.orb.rotation.y=time*.17;effects.dust.position.y=Math.sin(time*.21)*.16;
      effects.flames.forEach((g,i)=>g.scale.y=.91+.14*Math.sin(time*5+i*1.8)+.06*Math.cos(time*10+i));
    }
    marker.visible=Boolean(isWalking()&&markedBook&&camera.position.distanceTo(markedBook.home)<7.2);
    if(marker.visible){
      marker.position.copy(markedBook.home).add(new T.Vector3(0,.60,.39).applyQuaternion(markedBook.turn));
      marker.rotation.y=preferences.reduce?0:time*.72;
    }
    updateMotion(dt);
    camera.updateMatrixWorld();
    if(isWalking()){
      // The animated doors are the only moving ray blockers in exploration.
      effects.doors.forEach(d=>d.updateMatrixWorld());
      aimAt();
      const next=zoneAt(p.x,p.y,p.z);
      if(next!==zone){zone=next;onZone(zone,p);}
    }
  }
  function render(){renderer.render(scene,camera);}
  function loop(t){
    frame=requestAnimationFrame(loop);
    const dt=Math.min(.055,(t-(rafTime??t))/1000);rafTime=t;
    if(document.hidden)return;
    if(mode==="paused" && !bookMotion && lastFrame && t-lastFrame<180)return;
    update(dt);render();lastFrame=t;
  }
  function reset(){
    p={...spawn};yaw=0;pitch=0;door=doorGoal=0;effects.doors.forEach(d=>d.rotation.y=0);zone=null;
  }
  function state(){
    const f=n=>Math.round(n*1000)/1000;
    return {mode,x:f(p.x),y:f(p.y),z:f(p.z),yaw:f(yaw),pitch:f(pitch),door:f(door),zone,
      aimed:aim?.id||aim?.type||null,held:[...volumes].find(([,b])=>b===held)?.[0]??null,
      volumes:volumes.size,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
      home:held?false:[...volumes.values()].every(b=>b.group.position.equals(b.home))};
  }
  applyQuality();update(0);render();frame=requestAnimationFrame(loop);
  return {setMode,pick,returnBook,act,reset,applyQuality,pointerLock,state,release,
    mark(id){markedBook=volumes.get(id)||null;},
    setTouch(v){touch=v;},openDoor(){doorGoal=1;setAim(null);},
    advance(ms){for(let n=0;n<Math.round(ms/16.667);n++)update(1/60);render();}};
}
