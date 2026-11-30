import * as T from "three";
import {ground,insideBakehouse,isOutside,overlaps,outdoorStep} from "./grounds-plan.mjs";
import {atmosphere,builder,land,palette} from "./grounds-art.mjs";
import {garden} from "./grounds-garden.mjs";
import {town} from "./grounds-town.mjs";
import {vegetation} from "./grounds-vegetation.mjs";
import {populate} from "./grounds-life.mjs";
import {wildlife} from "./grounds-wildlife.mjs";
import {damp} from "./animation.mjs";
import {makeFootprints} from "./ground-footprints.mjs";
import {createWorldClock,weatherLabels} from "./world-clock.mjs";
import {buildGroundWeather,underCover} from "./grounds-weather.mjs";

export function buildGrounds(scene){
  const root=new T.Group();root.name="Living grounds · non-canon presentation";scene.add(root);
  const M=palette(),B=builder(root,M),sky=atmosphere(scene),targets=[],index=makeFootprints(),movers=[],sources=[],lanterns=[];
  const clock=createWorldClock();
  let weather=clock.step(0,"normal","auto",false);
  const hidden=new T.MeshBasicMaterial({visible:false});
  function add(id,type,label,x,y,z,w,h,d,ry=0,parent=root){
    const target=new T.Mesh(new T.BoxGeometry(w,h,d),hidden);target.position.set(x,y,z);target.rotation.y=ry;parent.add(target);
    const item={id,type,label,target};targets.push(item);return item;
  }
  function solid(x,z,w,d,h,depth=.34,y=ground(x,z),rotation=0,shape="box"){return index.add([x,z,w,d,y-depth,y+h,rotation,shape]);}
  const near=(x,z,y,r)=>overlaps(x,z,y,index,r);
  land(root,M,B);
  const {gates,flowerData,lantern,bedMasks}=garden(root,B,M,{add,solid,movers,sources,sun:sky.direction,lanterns});
  const {doors,lots}=town(root,B,M,{add,solid,movers,sources,lantern});
  const vegetationSystem=vegetation(root,B,M,flowerData,movers,lots,{mask:(x,z,r)=>index.masks(x,z,r),solid,bedMasks});
  const leaves=[...gates,...doors];
  const sweep=(x,z,r)=>leaves.some(g=>g.blocked(x,z,r));
  const population=populate(root,B,M,{add,solid,blocked:(x,z,y,r)=>near(x,z,y,r)||sweep(x,z)});
  const animals=wildlife(B,M,{add,blocked:(x,z)=>near(x,z,ground(x,z),.23)||sweep(x,z)||population.occupied(x,z,.52)});

  // Exterior-only ashlar, buttresses and portico join the original shell; no duplicate doorway.
  const {box,cyl}=B;
  for(const s of [-1,1]){
    for(const z of [-13,-8,-3,3,8,13]){
      box(M.stone,s*18.62,2.96,z,.65,5.97,.79);
      box(M.trim,s*18.84,.33,z,.95,.67,1.08);
      box(M.trim,s*18.68,5.98,z,.81,.18,.95);
      if(z!==13)for(const h of [3.38,5.25])box(M.rock,s*18.5,h,z,.36,.16,4.8);
    }
    for(const x of [3.18,6.35,10.8,15.2,17.9]){
      box(M.stone,s*x,2.91,15.51,.49,5.84,.66);
      box(M.trim,s*x,.30,15.6,.72,.6,.86);
      box(M.trim,s*x,5.86,15.56,.72,.20,.82);
      if(x>4&&x<17){
        box(M.dark,s*(x+1.31),4.19,15.478,1.26,2.29,.13);
        box(M.glass,s*(x+1.31),4.19,15.551,1.04,2,.038);
        for(const d of [-.35,0,.35])box(M.iron,s*(x+1.31)+d,4.19,15.58,.039,2.09,.037);
        for(const y of [3.58,4.40,4.98])box(M.iron,s*(x+1.31),y,15.582,1.15,.051,.037);
      }
    }
    for(const y of [.22,5.97,8.1,8.51])box(M.trim,s*10.4,y,15.51,15.5,.175,.56);
    cyl(M.trim,s*2.14,1.79,18.57,.48,3.42,.48);
    box(M.stone,s*2.14,.21,18.57,.8,.42,.83);
    box(M.stone,s*2.14,3.48,18.57,.72,.27,.73);
    solid(s*2.14,18.57,.69,.72,3.6);
  }
  box(M.stone,0,3.75,17.2,5.04,.37,3.97);
  box(M.trim,0,3.92,18.97,5.32,.20,.25);
  for(let i=0;i<22;i++){
    const x=-2.58+i*.24;box(M.rock,x,3.74,19.02,.12,.19,.15);
  }
  box(M.stone,0,.038,18.65,3.50,.09,1.75);
  for(const x of [-9.95,9.95]){
    box(M.rock,x,8.42,15.57,16.70,.53,.54);
    box(M.rock,x,.14,15.57,16.70,.29,.57);
  }
  const hills=ridge();
  root.add(hills);
  function ridge(){
    const o=new T.Group(),mat=M.m("#7d9778"),ridges=[[-82,61],[-91,8],[83,42],[88,91],[-46,124],[1,136],[45,130],[-69,111],[-83,-24],[32,-68],[-23,-62]];
    for(const [i,[x,z]] of ridges.entries()){
      const g=new T.IcosahedronGeometry(1,2),mesh=new T.Mesh(g,mat);mesh.position.set(x,-3,z);mesh.scale.set(15+(i%3)*5,8+(i%4)*2.4,11+(i%3)*4);mesh.rotation.y=i*.77;o.add(mesh);
    }return o;
  }
  B.finish();
  const skyEffects=buildGroundWeather(root,M);
  let gust=.35,dir=.28;
  const distance=new T.Vector3(),fogColor=new T.Color(),interiorFog=new T.Color("#705746"),outdoorFog=new T.Color("#b7c5ad"),
    stormFog=new T.Color("#a5b4b9"),nightFog=new T.Color("#3e5269"),airFog=new T.Color(),warmLight=new T.Color("#ffe3ba"),
    blueLight=new T.Color("#b2c6ed"),roomLight=warmLight.clone();
  let blend=0;
  function quality(q){vegetationSystem.quality(q);}
  function step(dt,t,p,camera,mode,prefs,sun,ambient,conversation){
    const outside=isOutside(p.x,p.z),reduced=prefs.reduce;
    weather=clock.step(dt,prefs.dayRate,prefs.weather,["walk","seated"].includes(mode));
    const {daylight,twilight,lamps,rain,mist,cloud}=weather;
    // Cave/sky boundary is driven by position, not a separate scene or a loading screen.
    blend=damp(blend,outside?1:0,5.8,dt);
    if(mode==="intro")blend=0;
    const lit=mode!=="intro"&&(outside||p.z>15.25);
    const exteriorLight=blend*(insideBakehouse(p.x,p.z)?.33:1);
    const backdrop=mode!=="intro"&&(outside||p.z>12&&Math.abs(p.x)<3.5);
    root.visible=backdrop;sky.sky.visible=backdrop;
    sky.sky.position.copy(camera.position);
    sky.uniforms.time.value=reduced?0:t;
    sky.uniforms.warm.value=twilight;sky.uniforms.day.value=daylight;sky.uniforms.cover.value=cloud;sky.uniforms.mist.value=mist;
    sky.direction.set(...weather.sun).normalize();
    sun.castShadow=prefs.quality==="high"||prefs.quality==="medium"&&lit;
    ambient.intensity=T.MathUtils.lerp(2.18,.52+daylight*(1.27-cloud*.21),exteriorLight);
    ambient.color.copy(roomLight).lerp(blueLight,exteriorLight*(.64*(1-daylight)+cloud*.26));
    sun.intensity=T.MathUtils.lerp(2.45,.08+daylight*(2.73-cloud*1.65-mist*.36),exteriorLight);
    sun.color.setRGB(.64+.36*Math.max(daylight,1-exteriorLight),.68+daylight*.18-twilight*.10,.78+exteriorLight*(.14*(1-daylight)-twilight*.19));
    M.glass.emissiveIntensity=.09+lamps*1.27;
    const sx=lit?Math.round(p.x/4)*4:0,sz=lit?Math.round(p.z/4)*4:0;
    sun.target.position.set(sx,0,sz);
    if(lit){sun.position.copy(sun.target.position).addScaledVector(sky.direction,33);sun.position.y=Math.max(4,sun.position.y);}
    else sun.position.set(-9,13,6);
    if(sun.shadow.camera.right!==(lit?23:15)){
      const s=lit?23:15;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,far:lit?62:37});
      sun.shadow.camera.updateProjectionMatrix();
    }
    airFog.copy(outdoorFog).lerp(stormFog,cloud*.74).lerp(nightFog,1-daylight);
    scene.fog.color.copy(fogColor.copy(interiorFog).lerp(airFog,blend));
    scene.fog.density=T.MathUtils.lerp(.024,(prefs.quality==="low"?.018:.013)+rain*.009+mist*.021,blend);
    skyEffects.step(t,p,weather,prefs.quality,reduced,lanterns,root.visible);
    if(mode!=="intro"&&root.visible){
      dir=weather.dir;gust=reduced?0:weather.wind;
      for(const move of movers)move(dt,t,gust,reduced,p,dir,prefs.quality,weather);
      population.step(dt,t,p,mode,reduced,gust,prefs.quality,conversation,weather);
      animals.step(dt,t,p,mode,reduced,gust,prefs.quality,weather);
      for(const mesh of B.detail){
        distance.copy(mesh.boundingSphere.center);distance.y=0;
        mesh.visible=Math.hypot(distance.x-p.x,distance.z-p.z)<(prefs.quality==="low"?31:prefs.quality==="medium"?49:68)+mesh.boundingSphere.radius;
      }
    }
  }
  function audioAt(x,z,yaw){
    const outside=isOutside(x,z),emitters={};
    if(outside){
      const sheltered=underCover(x,z);
      emitters.wind=[(.24+weather.wind*.71)*(sheltered?.14:1),0];
      emitters.rain=[weather.rain*(sheltered?.30:1),0];
      for(const [id,sx,sz,max] of sources){
        const d=Math.hypot(sx-x,sz-z);
        const active=id==="birds"?weather.daylight*(1-weather.rain)**2:
          id==="market"||id==="forge"?(.05+.95*weather.daylight)*(1-weather.rain*.78):1;
        const weight=(1-Math.min(1,d/max))**1.8*(sheltered?.28:1)*active;
        const az=Math.atan2(sx-x,sz-z);
        const pan=Math.sin(az+yaw)*Math.min(1,d/5);
        if(!emitters[id]||emitters[id][0]<weight)emitters[id]=[weight,pan];
      }
      const [dx,dz,serial,bark]=animals.sound(),range=Math.hypot(dx-x,dz-z),az=Math.atan2(dx-x,dz-z);
      if(bark>0&&range<23)emitters.dog=[(1-range/23)**1.75*(sheltered?.17:1),Math.sin(az+yaw)*Math.min(1,range/5),serial];
    }else if(z>12)emitters.rain=[weather.rain*.18,0];
    return emitters;
  }
  return {targets,colliders:index.rows,occluded:index.occluded,root,quality,step,audioAt,callDog:animals.call,
    setHour:clock.setHour,conditions:()=>weather,
    gateBlocked:sweep,
    move(x,z,y){const floor=outdoorStep(x,z,y,index);return floor===null||sweep(x,z)||population.blocked(x,z,floor)?null:floor;},
    reset(){for(const g of leaves)g.item.open=false;},
    state(){const f=n=>Math.round(n*1000)/1000;
      return {wind:f(gust),conditions:{hour:f(weather.hour),period:weather.period,weather:weatherLabels[weather.weather],
        rain:f(weather.rain),wet:f(weather.wet),mist:f(weather.mist),lamps:f(weather.lamps),sun:weather.sun.map(f),...skyEffects.state()},
        openings:Object.fromEntries(leaves.map(g=>[g.item.id,[g.item.open,f(g.angle())]])),
        ...animals.state(),outdoorFaces:Object.fromEntries([...population.cast].map(([id,a])=>[id,a.face.state().map(f)])),
        routines:Object.fromEntries([...population.cast].map(([id,a])=>[id,a.routine?.activity??null])),
        outdoorModels:Object.fromEntries([...population.cast].map(([id,a])=>[id,a.model.state])),
        outdoorActors:Object.fromEntries([...population.cast].map(([id,a])=>[id,[f(a.g.position.x),f(a.g.position.z),f(a.dist),f(a.g.rotation.y)]]))};}
  };
}
