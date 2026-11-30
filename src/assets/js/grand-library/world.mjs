import * as T from "three";
import {makeMaterials} from "./materials.mjs";
import {workshop,architecture,shelves} from "./models.mjs";
import {furnish} from "./furnishings.mjs";
import {canStep,spawn,zoneAt} from "./plan.mjs";
import {bookPose,damp,interval} from "./animation.mjs";
import {archiveZone,buildLife} from "./library-life.mjs";
import {createControllerInput} from "./controller.mjs";
import {buildGrounds} from "./grounds.mjs";
import {isOutside,outdoorZone,surfaceAt} from "./grounds-plan.mjs";

const qualities = {low:[.83,false],medium:[1.15,true],high:[1.65,true]};

export function createWorld(mount,library,{preferences,onAim,onZone,onInteract,onPause,onDevice,onError,onStep,onAmbience=()=>{},onControllerAction=()=>{},onControllerStatus=()=>{},onControllerRemap=()=>{}}){
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance",alpha:false});
  renderer.setClearColor("#30241d");renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.24;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  mount.append(renderer.domElement);
  renderer.domElement.addEventListener("webglcontextlost",event=>{event.preventDefault();cancelAnimationFrame(frame);onError();},{once:true});
  const scene=new T.Scene();scene.fog=new T.FogExp2("#705746",.024);
  const camera=new T.PerspectiveCamera(63,1,.055,188);
  camera.rotation.order="YXZ";
  const ambient=new T.HemisphereLight("#ffe6bc","#7b635a",2.18);scene.add(ambient);
  const sun=new T.DirectionalLight("#ffdcac",2.45);sun.position.set(-9,13,6);
  sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;
  sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15;
  sun.shadow.camera.near=1;sun.shadow.camera.far=37;sun.shadow.bias=-.00025;
  scene.add(sun,sun.target);
  const bounce=new T.DirectionalLight("#adc9da",.62);bounce.position.set(9,5,-11);scene.add(bounce);
  const thresholdLight=new T.PointLight("#ffe0a4",20,11,2);
  thresholdLight.position.set(0,3.14,17.1);scene.add(thresholdLight);
  const colliders=[],effects={lights:[]},M=makeMaterials(),W=workshop(scene,M);
  architecture(W,M,colliders,effects);
  W.finish();
  const interior=new T.Group(),room=workshop(interior,M);scene.add(interior);
  const volumes=shelves(room,M,library,colliders);
  furnish(interior,room,M,colliders,effects);
  const life=buildLife(interior,room,M,colliders,effects);
  room.finish();
  effects.orb.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  for(const d of effects.doors)d.children[0].castShadow=true;
  const grounds=buildGrounds(scene);

  const doorTarget=new T.Mesh(new T.BoxGeometry(3.03,3.64,.20),new T.MeshBasicMaterial({visible:false}));
  doorTarget.position.set(0,1.82,15.015);scene.add(doorTarget);
  const items=new Map([[doorTarget,{type:"door"}],...[...effects.links,...grounds.targets].map(i=>[i.target,i])]);
  for(const [id,book] of volumes)items.set(book.target,{type:"book",id,book});
  const targets=[...items.keys()];
  const marker=new T.Mesh(new T.OctahedronGeometry(.086),new T.MeshBasicMaterial({color:"#ffd28a"}));
  scene.add(marker);marker.visible=false;
  let markedBook=null, landmark=null, seat=null, seatBlend=0, orbBias=0, orbGoal=0, orbIdle=0;
  const asBoxes=rows=>rows.map(([x,z,w,d,y=0,top=y+3.1])=>new T.Box3(new T.Vector3(x-w/2,y,z-d/2),new T.Vector3(x+w/2,top,z+d/2)));
  const boxes=asBoxes(colliders);
  const raycast=new T.Raycaster();raycast.far=3.25;
  const center=new T.Vector2(), test=new T.Vector3();
  let p={...spawn},yaw=0,pitch=0,mode="intro",door=0,doorGoal=0,aim=null,bookMotion=null,held=null,readingPose=null,zone,rafTime,time=0,frame;
  let joystick={x:0,y:0},lookPointer=null,walked=0,touch=false,lookActive=false;
  let vx=0,vz=0,gait=0,gaitWeight=0,eyeFloor=0;
  let viewYaw=0,viewPitch=0,audioWait=0,conversation=null;
  const side=new T.Vector3(), bookUp=new T.Vector3();
  let manualClock=false,needsRender=true,drawnMode=null;
  const keys=new Set(), canvas=renderer.domElement;
  const dragging=new Map();
  const controlKeys=new Set(["KeyW","KeyS","KeyA","KeyD","ShiftLeft","ShiftRight"]);
  const controller=createControllerInput({preferences,onStatus:onControllerStatus,onAction:onControllerAction,onRemap:onControllerRemap});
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
    if(mode!=="paused")conversation=null;
    if(!isWalking()){release();setAim(null);}
  }
  function setAim(item){
    if(aim===item)return;
    if(aim?.book)aim.book.glow.visible=false;
    aim=item;
    if(aim?.book)aim.book.glow.visible=true;
    onAim(aim);
  }
  function act(){if(isWalking()&&!seat&&aim)onInteract(aim);}
  function aimAt(){
    raycast.setFromCamera(center,camera);
    const outdoors=isOutside(p.x,p.z);
    const hits=raycast.intersectObjects(targets,false);
    for(const hit of hits){
      if(hit.object===doorTarget&&doorGoal||held?.target===hit.object)continue;
      const item=items.get(hit.object);
      let shown=true;
      for(let parent=hit.object.parent;parent;parent=parent.parent)if(!parent.visible){shown=false;break;}
      if(!shown||item.label&&hit.distance>(item.reach??3.05))continue;
      if(item.approach&&!item.approach(p))continue;
      const tolerance=({book:.31,drawer:.45,seat:.32,discovery:.20,npc:.12,inspect:.54,gardenSeat:.42,gate:.13,outdoorSecret:.23})[item.type]??.14;
      const blocked=outdoors?grounds.occluded(raycast.ray.origin,raycast.ray.direction,hit.distance-tolerance):
        boxes.some(b=>raycast.ray.intersectBox(b,test)&&test.distanceTo(camera.position)<hit.distance-tolerance);
      if(!blocked){setAim(item);return;}
    }
    setAim(null);
  }
  function look(dx,dy){
    yaw-=dx*.0027*preferences.look;
    pitch=T.MathUtils.clamp(pitch-dy*.0027*preferences.look*(preferences.invertY?-1:1),-1.46,1.46);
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
    const size=preferences.quality==="high"?2048:1024;
    if(sun.shadow.mapSize.x!==size){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(size,size);}
    grounds.quality(preferences.quality);
    effects.dust.visible=preferences.quality!=="low";effects.beams.forEach(b=>b.visible=preferences.quality!=="low");
    effects.lights.forEach((l,i)=>l.visible=preferences.quality!=="low"||i===0);
    resize();
  }
  function resize(){
    const w=mount.clientWidth,h=mount.clientHeight;if(w<1||h<1)return;
    camera.aspect=w/h;camera.fov=w/h<.8?76:63;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    needsRender=true;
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
    const padInput=controller.poll(dt,mode!=="walk");
    time+=dt;
    if(isWalking()&&!seat){
      const lookRate=dt*2.35*(preferences.controllerLook||1);
      yaw-=padInput.lookX*lookRate;
      pitch=T.MathUtils.clamp(pitch-padInput.lookY*lookRate*(preferences.controllerInvertY?-1:1),-1.46,1.46);
      const x=+keys.has("KeyD")-+keys.has("KeyA")+joystick.x+padInput.moveX;
      const z=+keys.has("KeyS")-+keys.has("KeyW")+joystick.y+padInput.moveY;
      const magnitude=Math.max(1,Math.hypot(x,z)),speed=(keys.has("ShiftLeft")||keys.has("ShiftRight")||padInput.sprinting?4.5:3.05)*preferences.speed/magnitude;
      const c=Math.cos(yaw),s=Math.sin(yaw),doorOpen=door>.88;
      const dxGoal=(x*c+z*s)*speed,dzGoal=(z*c-x*s)*speed;
      const responsiveness=x||z?13.5:21;
      vx=damp(vx,dxGoal,responsiveness,dt);
      vz=damp(vz,dzGoal,responsiveness,dt);
      if(Math.abs(vx)<.012)vx=0;
      if(Math.abs(vz)<.012)vz=0;
      const dx=vx*dt,dz=vz*dt;
      let travelledX=0,travelledZ=0;
      const floor=(x,z)=>isOutside(x,z)?grounds.move(x,z,p.y):canStep(x,z,p.y,colliders,doorOpen);
      // Keep swept movement smaller than thin fence hardware even when
      // sprinting at maximum sensitivity during long rendered frames.
      const slices=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.095));
      let sx=dx/slices,sz=dz/slices;
      for(let i=0;i<slices;i++){
        if(sx){
          const y=floor(p.x+sx,p.z);
          if(y!==null&&!nearActor(p.x+sx,p.z,y)&&!life.blocked(p.x+sx,p.z,y)){p.x+=sx;p.y=y;travelledX+=sx;}
          else sx=vx=0;
        }
        if(sz){
          const y=floor(p.x,p.z+sz);
          if(y!==null&&!nearActor(p.x,p.z+sz,y)&&!life.blocked(p.x,p.z+sz,y)){p.z+=sz;p.y=y;travelledZ+=sz;}
          else sz=vz=0;
        }
      }
      const moved=Math.hypot(travelledX,travelledZ);
      walked+=moved;
      if(walked>.67){walked-=.67;onStep(isOutside(p.x,p.z)?surfaceAt(p.x,p.z):"interior");}
      gait+=moved*Math.PI/.67;
      gaitWeight=damp(gaitWeight,dt?Math.min(1,moved/dt/3):0,14,dt);
    }
    if(mode==="intro"){camera.position.set(.02,2.22,11.55);camera.rotation.set(.23,0,0,"YXZ");}
    else if(mode==="walk"||mode==="paused"||mode==="seated"){
      eyeFloor=preferences.reduce?p.y:damp(eyeFloor,p.y,22,dt);
      viewYaw=preferences.reduce?yaw:damp(viewYaw,yaw,35,dt);viewPitch=preferences.reduce?pitch:damp(viewPitch,pitch,35,dt);
      const weight=!preferences.reduce&&isWalking()?gaitWeight*(preferences.bob??.6):0;
      const sway=Math.sin(gait)*.015*weight,bob=Math.cos(gait*2)*.027*weight;
      camera.position.set(p.x+sway*Math.cos(viewYaw),eyeFloor+1.65+bob,p.z-sway*Math.sin(viewYaw));
      const roll=Math.sin(gait)*.0038*weight;
      camera.rotation.set(viewPitch,viewYaw,roll,"YXZ");
      if(seat){
        seatBlend=T.MathUtils.clamp(seatBlend+dt*(preferences.reduce?100:1.9)*(mode==="walk"?-1:1),0,1);
        const h=interval(seatBlend,0,.60),v=interval(seatBlend,.54,1);
        camera.position.x=T.MathUtils.lerp(camera.position.x,seat.x,h);
        camera.position.z=T.MathUtils.lerp(camera.position.z,seat.z,h);
        camera.position.y=T.MathUtils.lerp(camera.position.y,seat.y,v);
        camera.rotation.y=yaw+Math.atan2(Math.sin(seat.yaw-yaw),Math.cos(seat.yaw-yaw))*h;
        camera.rotation.x=T.MathUtils.lerp(pitch,seat.pitch,h);
        if(mode==="walk"&&seatBlend===0)seat=null;
      }
    }
    if(door<doorGoal){
      door=Math.min(1,door+dt*(preferences.reduce?25:1.12));
      effects.doors.forEach((d,i)=>d.rotation.y=(i===0?1:-1)*1.43*interval(door,i*.052,.98+i*.02));
    }
    if(!preferences.reduce){
      orbIdle+=dt*.105;
      effects.dust.position.y=Math.sin(time*.21)*.135;
      effects.dust.position.x=Math.cos(time*.16)*.105;
      effects.flames.forEach((g,i)=>g.scale.y=.96+.095*Math.sin(time*4+i*1.8)+.038*Math.cos(time*8+i));
    }
    orbBias=preferences.reduce?orbGoal:damp(orbBias,orbGoal,4,dt);
    effects.orb.rotation.y=orbBias+orbIdle;
    effects.arm.rotation.y=orbBias*.31;
    interior.visible=mode==="intro"||!isOutside(p.x,p.z)||Math.abs(p.x)<7&&p.z<27&&p.z>15&&door>.35&&Math.cos(viewYaw)>.25;
    if(interior.visible)life.step(dt,time,p,mode,preferences.reduce,preferences.quality,conversation?.type==="npc"?conversation.id:null);
    grounds.step(dt,time,p,camera,mode,preferences,sun,ambient,conversation?.type==="townNpc"?conversation.id:null);
    audioWait-=dt;if(audioWait<=0){audioWait=.085;onAmbience(grounds.audioAt(p.x,p.z,viewYaw),mode);}
    const mark=markedBook?.home||landmark;
    marker.visible=Boolean(isWalking()&&mark&&camera.position.distanceTo(mark)<8.6);
    if(marker.visible){
      marker.position.copy(mark);
      if(markedBook)marker.position.add(new T.Vector3(0,.60,.39).applyQuaternion(markedBook.turn));
      marker.rotation.y=preferences.reduce?0:time*.72;
    }
    updateMotion(dt);
    camera.updateMatrixWorld();
    if(isWalking()){
      // Update moving targets before casting; static transforms are set by the render pass.
      effects.doors.forEach(d=>d.updateMatrixWorld());
      if(grounds.root.visible)for(const item of grounds.targets)if(item.type==="townNpc"||item.type==="dog")item.target.updateWorldMatrix(true,false);
      aimAt();
      const next=isOutside(p.x,p.z)?outdoorZone(p.x,p.z):p.y>4&&p.x>15.8&&p.z>7.3?"The Quiet Landing":archiveZone(p.x,p.y,p.z)?"The Unanswered Archive":zoneAt(p.x,p.y,p.z);
      if(next!==zone){zone=next;onZone(zone,p);}
    }
  }
  function nearActor(x,z,y){
    return y<.5&&[...life.agents.values()].some(a=>Math.hypot(x-a.g.position.x,z-a.g.position.z)<.60);
  }
  function render(){renderer.render(scene,camera);drawnMode=mode;needsRender=false;}
  function loop(t){
    frame=requestAnimationFrame(loop);
    const dt=Math.min(.055,(t-(rafTime??t))/1000);rafTime=t;
    if(document.hidden||manualClock)return;
    // The title screen uses a fixed view. Leave the GPU idle until entry, while
    // still repainting if the browser changes size or the rendering quality.
    if(mode==="intro"&&drawnMode==="intro"&&!needsRender){controller.poll(dt,true);return;}
    update(dt);render();
  }
  function reset(){
    p={...spawn};yaw=viewYaw=0;pitch=viewPitch=0;seat=null;seatBlend=0;conversation=null;life.desk(false);grounds.reset();gait=gaitWeight=eyeFloor=walked=0;door=doorGoal=0;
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
      actors:Object.fromEntries([...life.agents].map(([id,a])=>[id,[f(a.g.position.x),f(a.g.position.z),f(a.distance)]])),
      conversation:conversation?.id??null,
      indoorModels:Object.fromEntries([...life.agents].map(([id,a])=>[id,{...a.model.state,yaw:f(a.g.rotation.y)}])),
      indoorFaces:Object.fromEntries([...life.agents].map(([id,a])=>[id,a.face.state().map(f)])),
      drawers:effects.links.filter(i=>i.type==="drawer").map(i=>[i.id,i.open]),lamp:effects.links.find(i=>i.type==="lamp").on,seated:!!seat,
      screen:f(life.screen.position.y),orb:f(effects.orb.rotation.y),lampLevel:f(life.light.intensity),controller:controller.status(),...grounds.state(),
      home:held?false:[...volumes.values()].every(b=>b.group.position.equals(b.home))};
  }
  applyQuality();update(0);render();frame=requestAnimationFrame(loop);
  return {setMode,pick,returnBook,act,reset,applyQuality,pointerLock,state,release,
    setHour:grounds.setHour,conditions:grounds.conditions,
    direction(){
      const mark=markedBook?.home||landmark;if(!mark)return "";
      const upper=mark.y>4.2;
      const dx=mark.x-p.x,dz=mark.z-p.z,dist=Math.hypot(dx,dz);
      if(markedBook&&upper&&p.y<3.9)return "Upper level · use either rear stair";
      if(markedBook&&!upper&&p.y>3.9)return "Ground floor · use either rear stair";
      if(dist<2.2)return "Nearby · look for the gold marker";
      const course=Math.atan2(-dx,-dz)-viewYaw;
      const side=Math.sin(course),front=Math.cos(course);
      return `${Math.round(dist)} m direct · ${Math.abs(side)<.39?(front>0?"Ahead":"Behind"):side<0?"Right":"Left"}`;
    },
    refreshController(){controller.refresh(0,mode!=="walk");},
    mark(id,point){markedBook=volumes.get(id)||null;landmark=point?new T.Vector3(...point):null;},
    sit(item){seat=item.pose;seatBlend=0;setMode("seated");if(item.type==="seat")life.desk(true);},
    stand(){life.desk(false);setMode("walk");},
    examine(type,item){
      if(type==="npc"||type==="townNpc")conversation={type,id:item.id};
      if(type==="dog")grounds.callDog();
      if(type==="globe")orbGoal+=Math.PI*.62;
      if(type==="drawer"){if(!item.clear(p))return false;item.open=!item.open;}
      if(type==="lamp")item.on=!item.on;
      if(type==="gate")return item.toggle(p);
      if(type==="screen"){
        const latch=item.master||item;
        if(latch.open&&Math.abs(p.z-6.86)<.55)return false;
        latch.open=!latch.open;
      }
    },
    setTouch(v){touch=v;},openDoor(){doorGoal=1;setAim(null);},
    advance(ms){
      // QA can capture an exact animation frame; null restores real-time play.
      manualClock=Number.isFinite(ms);
      if(!manualClock)return;
      for(let n=0;n<Math.round(ms/16.667);n++)update(1/60);
      render();
    }};
}
