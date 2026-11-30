import * as T from "three";
import {damp} from "./animation.mjs";
import {ground,insideBakehouse} from "./grounds-plan.mjs";
import {gradeFeet} from "./ground-footprints.mjs";

const files=new Map(),prepared=new Map();
let loader;
const asset=(url)=>new URL(`../../library/cast/${url}.glb`,import.meta.url).href;
function load(key){
  loader??=Promise.all([import("../../three/GLTFLoader.js"),import("../../three/libs/meshopt_decoder.module.js")])
    .then(([{GLTFLoader},{MeshoptDecoder}])=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder));
  if(!files.has(key))files.set(key,loader.then(l=>l.loadAsync(asset(key))));
  return files.get(key);
}
const motions={idle:"Idle_Loop",fold:"Idle_FoldArms_Loop",walk:"Walk_Loop",talk:"Idle_Talking_Loop",sit:"Sitting_Idle_Loop",sitTalk:"Sitting_Talking_Loop",hammer:"Chop",serve:"Interact"};
// Clip and character bind poses differ. Transform the sampled keys between
// their parent/bone frames; keep navigation, not the walk clip, in charge of position.
function fitMotion(gltf,body,name){
  const src=gltf.scene;
  src.updateMatrixWorld(true);body.updateMatrixWorld(true);
  const clip=gltf.animations[0].clone(),v=new T.Vector3(),q=new T.Quaternion();
  for(const track of clip.tracks){
    const {nodeName,propertyName}=T.PropertyBinding.parseTrackName(track.name);
    const a=src.getObjectByName(nodeName),b=body.getObjectByName(nodeName);
    if(!a||!b)continue;
    if(propertyName==="quaternion"){
      const pre=b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(a.parent.getWorldQuaternion(new T.Quaternion()));
      const post=a.getWorldQuaternion(new T.Quaternion()).invert().multiply(b.getWorldQuaternion(new T.Quaternion()));
      for(let i=0;i<track.values.length;i+=4)q.fromArray(track.values,i).premultiply(pre).multiply(post).normalize().toArray(track.values,i);
    }
    if(propertyName==="position"){
      const from=new T.Matrix3().setFromMatrix4(a.parent.matrixWorld),to=new T.Matrix3().setFromMatrix4(b.parent.matrixWorld).invert();
      const y=a.getWorldPosition(new T.Vector3()).y,ratio=y>.25?b.getWorldPosition(new T.Vector3()).y/y:1;
      for(let i=0;i<track.values.length;i+=3){
        v.fromArray(track.values,i).sub(a.position).applyMatrix3(from).multiplyScalar(ratio);
        if(["walk","hammer","serve"].includes(name)&&nodeName==="pelvis"){v.x=0;v.z=0;}
        v.applyMatrix3(to).add(b.position).toArray(track.values,i);
      }
    }
  }
  return clip;
}
const hairNames=["SimpleParted","Buzzed","BuzzedFemale","Long","Buns"];
// Deliberate costume silhouettes, not a single randomized uniform. IDs are
// presentation cast only; asset filenames confer no story role or world facts.
const looks={
  gardener:["man","peasant",1,true],reader:["woman","peasant",3],courier:["man","ranger",0,false,true],
  "visitor-green":["woman","ranger",4],"visitor-gold":["man","peasant",3,true],
  merchant:["woman","peasant",4],"town-customer":["woman","ranger",2,false,true],
  smith:["man","peasant",1],baker:["man","peasant",0,true],
  librarian:["man","ranger",0,true],archivist:["woman","ranger",4],cartographer:["woman","peasant",0],
  scholar:["man","ranger",3],researcher:["woman","peasant",2]
};
const tint=(color,weight)=>new T.Color(0xffffff).lerp(new T.Color(color||"#ffffff"),weight);
const browsCache=new WeakMap(),mouthCache=new WeakMap();
function morph(mesh,cache,delta){
  if(!cache.has(mesh.geometry)){
    const g=mesh.geometry.clone(),p=g.attributes.position,data=new Float32Array(p.count*3);
    p&&g.computeBoundingBox();
    for(let i=0;i<p.count;i++)data[i*3+1]=delta(p.getX(i),p.getY(i),p.getZ(i),g.boundingBox);
    g.morphAttributes.position=[new T.BufferAttribute(data,3)];g.morphTargetsRelative=true;
    cache.set(mesh.geometry,g);
  }
  mesh.geometry=cache.get(mesh.geometry);mesh.updateMorphTargets();return mesh;
}
function pieces(scene){
  const found=[];scene.traverse(m=>{if(m.isSkinnedMesh)found.push(m);});return found;
}
function prepare(frame,clothes){
  const key=`${frame}/${clothes}`;
  if(!prepared.has(key))prepared.set(key,Promise.all([
    load(`${frame}/body`),load(key),load(`${frame}/hair`),import("../../three/utils/SkeletonUtils.js"),
    ...Object.values(motions).map(n=>load(`motion/${n}`))
  ]).then(([body,wardrobe,hair,{clone},...clips])=>({
    body:body.scene,wardrobe:pieces(wardrobe.scene),hair:pieces(hair.scene),clone,
    clips:Object.fromEntries(Object.keys(motions).map((name,i)=>[name,fitMotion(clips[i],body.scene,name)]))
  })));
  return prepared.get(key);
}
export function buildCastModel(parent,profile,fallback,idx){
  const {id}=profile,[frame,clothes,hair,beard,hood]=looks[id]||looks.scholar;
  let rig=null;
  const seated=id==="reader";
  const state={loaded:false,clip:"fallback",engaged:false,gaze:0};
  void prepare(frame,clothes).then(({body,wardrobe,hair:styles,clone,clips})=>{
    const model=clone(body),arm=model.getObjectByName("Armature"),bones=pieces(model),skeleton=bones[0].skeleton;
    const materials=new Map();
    const style=(mat)=>{
      if(!materials.has(mat)){
        const m=mat.clone();
        if(mat.name==="skin")m.color.multiply(tint(profile.skin,.34));
        if(/^MI_(Peasant|Ranger)/.test(mat.name))m.color.multiply(tint(profile.color||profile.tone,.49));
        if(/^MI_Hair/.test(mat.name))m.color.multiply(tint(profile.hair,.55));
        materials.set(mat,m);
      }
      return materials.get(mat);
    };
    function finish(mesh){
      mesh.material=Array.isArray(mesh.material)?mesh.material.map(style):style(mesh.material);
      // Conservative animated bounds avoid recalculating skin vertices on CPU.
      mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.89,0),1.42);
      mesh.castShadow=false;
    }
    for(const m of bones){m.skeleton=skeleton;finish(m);}
    let boots;
    for(const source of [...wardrobe,...styles]){
      const name=source.name;
      if(name.startsWith("Hair_")&&(hood||name!==`Hair_${hairNames[hair]}`&&!(beard&&name==="Hair_Beard")))continue;
      if(name==="Ranger_Hood"&&!hood||name==="Ranger_Pauldron"&&id!=="courier"||name==="Ranger_Belt_2")continue;
      if(source.skeleton.bones.some((bone,i)=>bone.name!==skeleton.bones[i]?.name))throw new Error(`Incompatible skin: ${name}`);
      const m=source.clone();m.bind(skeleton,source.bindMatrix);arm.add(m);finish(m);
      if(name.endsWith("_Feet"))boots=m;
    }
    const head=arm.getObjectByProperty("isBone",true)?.getObjectByName("Head");
    const eyes=bones.find(m=>m.name==="Eyes"),brow=bones.find(m=>m.name==="Eyebrows"),face=bones.find(m=>/^Head/.test(m.name));
    if(brow)morph(brow,browsCache,(x)=>.006+.005*Math.exp(-(((Math.abs(x)-.021)/.025)**2)));
    if(face)morph(face,mouthCache,(x,y,z)=>{
      const line=frame==="man"?1.628:1.591;
      return z>.065&&y<line+.006?-.013*Math.exp(-(((y-line)/.023)**2+(x/.035)**2))*Math.min(1,(z-.065)/.025):0;
    });
    const mixer=new T.AnimationMixer(model),actions={},gazeEuler=new T.Euler(0,0,0,"YXZ"),gazeQuaternion=new T.Quaternion(),contact=new T.Vector3();
    const soles=[],pelvis=skeleton.bones.find(b=>b.name==="pelvis");
    if(boots){
      const attr=boots.geometry.attributes.position;
      boots.geometry.computeBoundingBox();
      for(let i=0;i<attr.count;i++)if(attr.getY(i)<boots.geometry.boundingBox.min.y+.027)soles.push(i);
      const stride=Math.max(1,Math.ceil(soles.length/36));
      for(let i=soles.length-1;i>=0;i--)if(i%stride!==0)soles.splice(i,1);
    }
    for(const [name,clip] of Object.entries(clips)){const a=mixer.clipAction(clip);a.play();a.time=clip.duration*(idx*.217%1);a.setEffectiveWeight(0);actions[name]=a;}
    let current=seated?"sit":idx%3===0?"fold":"idle";actions[current].setEffectiveWeight(1);mixer.update(0);
    const hand=arm.getObjectByName("hand_r");
    if(hand&&(id==="smith"||id==="gardener"||id==="town-customer"||id==="courier")){
      const held=new T.Group();
      // Universal hand points along local +Y; anchor the handle inside the palm.
      held.position.set(0,.065,0);held.rotation.set(Math.PI/2,0,Math.PI/2);hand.add(held);
      placeDetailedProp(held,id==="smith"?"hammer":id==="gardener"?"bucket":id==="town-customer"?"basket":"crate_b",
        id==="smith"?.30:id==="gardener"?.22:id==="town-customer"?.27:.22);
    }
    if(hand&&["reader","archivist","cartographer","scholar","researcher"].includes(id)){
      const book=new T.Group(),bound=id==="reader";
      book.position.set(-.021,.052,.014);book.rotation.set(.06,0,Math.PI/2);hand.add(book);
      const board=new T.MeshStandardMaterial({color:0x5e3624,roughness:.92}),leaf=new T.MeshStandardMaterial({color:0xd0b68a,roughness:.97});
      const part=(width,height,depth,y,mat)=>{const m=new T.Mesh(new T.BoxGeometry(width,height,depth),mat);m.position.y=y;book.add(m);};
      part(bound?.23:.15,.013,.165,0,board);
      part(bound?.211:.132,.022,.153,.015,leaf);
      if(!bound)part(.15,.012,.165,.03,board);
    }
    parent.add(model);for(const part of fallback)part.visible=false;
    state.loaded=true;state.clip=current;
    let accumulated=0,firstContact=true;
    rig={step(dt,t,ctx){
      const {moving,engaged,activity,chatting,reduce,gaze,pitch,dist,quality}=ctx;
      const busy=!reduce&&activity&&Math.sin(t*.89+idx)>.12;
      const target=seated?(engaged?"sitTalk":"sit"):moving>.075?"walk":engaged||chatting?"talk":
        busy&&activity==="smith"?"hammer":busy&&["sell","water"].includes(activity)?"serve":idx%3===0&&!["gardener","courier","town-customer","smith"].includes(id)?"fold":"idle";
      accumulated+=dt;
      if(!engaged&&dist>18&&accumulated<(quality==="low"?.10:.062))return;
      dt=accumulated;accumulated=0;
      const weight=1-Math.exp(-dt*9);
      for(const [name,a] of Object.entries(actions)){
        const w=a.getEffectiveWeight();
        if(w>.001||name===target)a.setEffectiveWeight(T.MathUtils.lerp(w,name===target?1:0,weight));
        if(name===target&&w<.001)a.enabled=true;
        a.paused=name!==target&&w<.001;
      }
      actions.walk.timeScale=T.MathUtils.clamp(moving/.93,.48,1.55);
      actions.talk.timeScale=reduce?.65:.92+(idx%4)*.06;
      actions.sitTalk.timeScale=actions.talk.timeScale;
      actions.hammer.timeScale=.78;actions.serve.timeScale=.73;
      mixer.update(dt);
      if(seated&&pelvis){
        parent.updateMatrixWorld(true);
        parent.worldToLocal(pelvis.getWorldPosition(contact));
        const benchLift=(Math.max(...gradeFeet(ground,parent.position.x,parent.position.z,1.82,.50,Math.PI/2))-parent.position.y)/parent.scale.y;
        model.position.x-=contact.x;
        model.position.y+=.641/parent.scale.y+benchLift-contact.y;
        model.position.z+=.077-contact.z;
      }else if(boots&&soles.length&&dist<13){
        parent.updateMatrixWorld(true);
        let correction=-Infinity;
        for(const index of soles){
          boots.getVertexPosition(index,contact).applyMatrix4(boots.matrixWorld);
          const floor=profile.route?(insideBakehouse(contact.x,contact.z)?.091:ground(contact.x,contact.z)):0;
          correction=Math.max(correction,(floor-contact.y)/parent.scale.y);
        }
        const goal=T.MathUtils.clamp(model.position.y+correction,-.19,.20);
        model.position.y=firstContact?goal:damp(model.position.y,goal,target==="walk"?16:22,dt);
        firstContact=false;
      }
      state.gaze=damp(state.gaze,gaze,10,dt);
      if(head){
        gazeEuler.set(pitch,state.gaze,0,"YXZ");gazeQuaternion.setFromEuler(gazeEuler);
        head.quaternion.multiply(gazeQuaternion);
      }
      const chattingMouth=(engaged||chatting)&&!reduce;
      if(face?.morphTargetInfluences)face.morphTargetInfluences[0]=chattingMouth?(.32+.34*Math.sin(14*t+idx)+.25*Math.sin(22*t))**2:0;
      if(brow?.morphTargetInfluences)brow.morphTargetInfluences[0]=engaged?.46+Math.sin(t*2.4+idx)*.24:.09;
      if(eyes){
        // Brow motion and head gaze still work on low; blink is a short, offset lid closure.
        const blink=(t+idx*1.131)%(4.7+idx%3*.49);
        eyes.visible=reduce||blink>.094;
      }
      for(const m of bones)m.castShadow=quality!=="low"&&dist<12&&m===face;
      state.clip=target;state.engaged=engaged;
    }};
  }).catch(error=>console.warn(`Grand Library: character model ${id} unavailable`,error));
  return {state,step:(dt,t,ctx)=>rig?.step(dt,t,ctx)};
}

// Preserve the authored footprint and sill height when swapping props. Source
// objects are normalized uniformly, not stretched independently on each axis.
export function placeDetailedProp(anchor,name,size,fallback=[]){
  void load(`props/${name}`).then(({scene})=>{
    const copy=scene.clone(true),bounds=new T.Box3().setFromObject(copy),dims=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
    const scale=size/Math.max(dims.x,dims.y,dims.z);
    copy.scale.setScalar(scale);copy.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
    anchor.add(copy);for(const x of fallback)x.visible=false;
  }).catch(error=>console.warn(`Grand Library: prop ${name} unavailable`,error));
}
