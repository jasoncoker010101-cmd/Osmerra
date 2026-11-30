import * as T from "three";
import {makeMaterials} from "./materials.mjs";
import {workshop,architecture,shelves} from "./models.mjs";
import {furnish} from "./furnishings.mjs";
import {canStep,spawn,zoneAt} from "./plan.mjs";
import {bookPose,damp,interval} from "./animation.mjs";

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
  let p={...spawn},yaw=0,pitch=0,mode="intro",door=0,doorGoal=0,aim=null,bookMotion=null,held=null,readingPose=null,zone,rafTime,time=0,frame;
  let joystick={x:0,y:0},lookPointer=null,walked=0,touch=false,lookActive=false;
  let vx=0,vz=0,gait=0,gaitWeight=0,eyeFloor=0;
  const side=new T.Vector3(), bookUp=new T.Vector3();
  let lastFrame=0,manualClock=false;
  const keys=new Set(), canvas=renderer.domElement;
  const dragging=new Map();
  const controlKeys=new Set(["KeyW","KeyS","KeyA","KeyD","ShiftLeft","ShiftRight"]);
  function clearInput(){keys.clear();joystick={x:0,y:0};lookPointer=null;lookActive=false;dragging.clear();vx=0;vz=0;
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
    const t=Math.min(1,a.elapsed/a.duration), q=bookPose(t,a.direction===-1);
    const {extracted,near,facing}=readingPose;
    const bend=4*q.travel*(1-q.travel);
    b.group.position.copy(b.home).lerp(extracted,q.extract).lerp(near,q.travel);
    b.group.position.addScaledVector(bookUp,.085*bend).addScaledVector(side,.034*bend);
    b.group.quaternion.copy(b.turn).slerp(facing,q.turn);
    b.spine.rotation.y=Math.PI/2*(1-q.turn);
    b.hinge.rotation.y=-Math.PI*.955*q.cover;
    for(const [i,leaf] of b.leaves.entries())leaf.rotation.y=-(.14-i*.04)*q.leaves;
    if(t===1){
      bookMotion=null;
      if(a.direction===-1){b.group.position.copy(b.home);b.group.quaternion.copy(b.turn);held=null;readingPose=null;}
      a.done();
    }
  }
  function pick(id,done){
    const book=volumes.get(id);
    if(!book||held){done();return;}
    held=book;setMode("pickup");
    const extracted=new T.Vector3(0,0,.34).applyQuaternion(book.turn).add(book.home);
    const near=new T.Vector3(.093,-.040,-.61).applyQuaternion(camera.quaternion).add(camera.position);
    const facing=camera.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-.11,.04,.04)));
    side.set(1,0,0).applyQuaternion(camera.quaternion);
    bookUp.set(0,1,0).applyQuaternion(camera.quaternion);
    readingPose={extracted,near,facing};
    bookMotion={book,direction:1,elapsed:0,duration:preferences.reduce?.035:1.08,done};
  }
  function returnBook(done){
    if(!held){done();return;}
    setMode("return");
    bookMotion={book:held,direction:-1,elapsed:0,duration:preferences.reduce?.035:.83,done};
  }
  function update(dt){
    time+=dt;
    if(isWalking()){
      const x=+keys.has("KeyD")-+keys.has("KeyA")+joystick.x;
      const z=+keys.has("KeyS")-+keys.has("KeyW")+joystick.y;
      const magnitude=Math.max(1,Math.hypot(x,z)),speed=(keys.has("ShiftLeft")||keys.has("ShiftRight")?4.5:3.05)*preferences.speed/magnitude;
      const c=Math.cos(yaw),s=Math.sin(yaw),doorOpen=door>.88;
      const dxGoal=(x*c+z*s)*speed,dzGoal=(z*c-x*s)*speed;
      vx=preferences.reduce?dxGoal:damp(vx,dxGoal,x||z?15:23,dt);
      vz=preferences.reduce?dzGoal:damp(vz,dzGoal,x||z?15:23,dt);
      if(Math.abs(vx)<.012)vx=0;
      if(Math.abs(vz)<.012)vz=0;
      const dx=vx*dt,dz=vz*dt;
      let travelledX=0,travelledZ=0;
      if(dx){
        const y=canStep(p.x+dx,p.z,p.y,colliders,doorOpen);
        if(y!==null){p.x+=dx;p.y=y;travelledX=dx;}else vx=0;
      }
      if(dz){
        const y=canStep(p.x,p.z+dz,p.y,colliders,doorOpen);
        if(y!==null){p.z+=dz;p.y=y;travelledZ=dz;}else vz=0;
      }
      const moved=Math.hypot(travelledX,travelledZ);
      walked+=moved;
      if(walked>.67){walked-=.67;onStep();}
      gait+=moved*Math.PI/.67;
      gaitWeight=damp(gaitWeight,dt?Math.min(1,moved/dt/3):0,14,dt);
    }
    if(mode==="intro"){camera.position.set(.02,2.22,11.55);camera.rotation.set(.23,0,0,"YXZ");}
    else if(mode==="walk"||mode==="paused"){
      eyeFloor=preferences.reduce?p.y:damp(eyeFloor,p.y,22,dt);
      const weight=!preferences.reduce&&isWalking()?gaitWeight:0;
      const sway=Math.sin(gait)*.015*weight,bob=Math.cos(gait*2)*.027*weight;
      camera.position.set(p.x+sway*Math.cos(yaw),eyeFloor+1.65+bob,p.z-sway*Math.sin(yaw));
      const roll=Math.sin(gait)*.0038*weight;
      camera.rotation.set(pitch,yaw,roll,"YXZ");
    }
    if(door<doorGoal){
      door=Math.min(1,door+dt*(preferences.reduce?25:1.12));
      effects.doors.forEach((d,i)=>d.rotation.y=(i===0?1:-1)*1.43*interval(door,i*.052,.98+i*.02));
    }
    if(!preferences.reduce){
      effects.orb.rotation.y=time*.105;effects.dust.position.y=Math.sin(time*.21)*.135;
      effects.dust.position.x=Math.cos(time*.16)*.105;
      effects.flames.forEach((g,i)=>g.scale.y=.96+.095*Math.sin(time*4+i*1.8)+.038*Math.cos(time*8+i));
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
    if(document.hidden||manualClock)return;
    if(mode==="paused" && !bookMotion && lastFrame && t-lastFrame<180)return;
    update(dt);render();lastFrame=t;
  }
  function reset(){
    p={...spawn};yaw=0;pitch=0;gait=gaitWeight=eyeFloor=walked=0;door=doorGoal=0;
    effects.doors.forEach(d=>d.rotation.y=0);zone=null;
  }
  function state(){
    const f=n=>Math.round(n*1000)/1000;
    return {mode,x:f(p.x),y:f(p.y),z:f(p.z),yaw:f(yaw),pitch:f(pitch),door:f(door),zone,
      aimed:aim?.id||aim?.type||null,held:[...volumes].find(([,b])=>b===held)?.[0]??null,
      eyeY:f(camera.position.y),gait:f(gaitWeight),doorAngles:effects.doors.map(d=>f(d.rotation.y)),
      bookAnimation:held?{cover:f(-held.hinge.rotation.y),fromShelf:f(held.group.position.distanceTo(held.home)),
        caseAngle:f(held.spine.rotation.y),progress:bookMotion?f(Math.min(1,bookMotion.elapsed/bookMotion.duration)):1}:null,
      volumes:volumes.size,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
      home:held?false:[...volumes.values()].every(b=>b.group.position.equals(b.home))};
  }
  applyQuality();update(0);render();frame=requestAnimationFrame(loop);
  return {setMode,pick,returnBook,act,reset,applyQuality,pointerLock,state,release,
    mark(id){markedBook=volumes.get(id)||null;},
    setTouch(v){touch=v;},openDoor(){doorGoal=1;setAim(null);},
    advance(ms){
      // QA can capture an exact animation frame; null restores real-time play.
      manualClock=Number.isFinite(ms);
      if(!manualClock)return;
      for(let n=0;n<Math.round(ms/16.667);n++)update(1/60);
      render();
    }};
}
