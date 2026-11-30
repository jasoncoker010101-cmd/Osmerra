import * as T from "three";
import {ground,insideBakehouse,isOutside} from "./grounds-plan.mjs";
import {rng} from "./materials.mjs";

export const underCover=(x,z)=>!isOutside(x,z)||insideBakehouse(x,z)||Math.abs(x)<2.27&&z>=15.45&&z<18.99;
export function buildGroundWeather(root,materials){
  const rand=rng(2323),verts=[],max=740;
  for(let i=0;i<max;i++){
    const x=rand()*18,z=rand()*18,phase=rand();
    verts.push(x,0,z,x,1,z);
    // Both ends share the same vertical phase independent of the random distribution.
    verts[i*6]+=phase*.01;verts[i*6+3]+=phase*.01;
  }
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(verts,3));
  const rainUniforms={origin:{value:new T.Vector3()},clock:{value:0},rain:{value:0},wind:{value:new T.Vector2()}};
  const drops=new T.LineSegments(geo,new T.ShaderMaterial({uniforms:rainUniforms,transparent:true,depthWrite:false,
    vertexShader:`uniform vec3 origin;uniform vec2 wind;uniform float clock;varying float edge;
    void main(){float seed=fract(sin(dot(position.xz,vec2(15.615,39.211)))*4578.2);
      vec2 cell=mod(position.xz-origin.xz+9.,18.)-9.;
      float fall=fract(seed-clock*(.85+seed*.39));
      vec3 p=vec3(origin.x+cell.x,origin.y-.22+fall*7.,origin.z+cell.y);
      p.xz+=wind*(1.-fall)*-1.;p.y+=position.y*(.20+seed*.18);p.xz-=wind*position.y*.12;
      edge=(1.-smoothstep(5.5,9.,length(cell)))*smoothstep(.025,.18,fall);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float rain;varying float edge;
    void main(){gl_FragColor=vec4(.70,.80,.85,edge*rain*.46);}`}));
  drops.frustumCulled=false;drops.visible=false;drops.renderOrder=6;root.add(drops);
  // Drips are attached to authored roof edges and are visible from under cover.
  const eaves=[[-1.83,3.66,19.05],[1.86,3.69,19.05],[-13.3,4.25,63.95],[-8.0,4.25,63.95]];
  const eavePoints=new Float32Array(eaves.length*5*6),eaveGeo=new T.BufferGeometry();
  const eaveAttr=new T.BufferAttribute(eavePoints,3).setUsage(T.DynamicDrawUsage);
  eaveGeo.setAttribute("position",eaveAttr);
  const eaveMat=new T.LineBasicMaterial({color:"#a1bac7",transparent:true,opacity:0,depthWrite:false}),eaveDrops=new T.LineSegments(eaveGeo,eaveMat);
  eaveDrops.frustumCulled=false;eaveDrops.visible=false;root.add(eaveDrops);
  const pondUniforms={clock:{value:0},wet:{value:0},rain:{value:0},day:{value:1}};
  const sheen=new T.ShaderMaterial({uniforms:pondUniforms,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform float clock,wet,rain,day;
    void main(){vec2 q=vUv*2.-1.;float r=length(q)+.10*sin(12.*q.x+5.*q.y)+.05*cos(19.*q.y);
      float edge=1.-smoothstep(.63,.98,r+(.8-wet)*.32);
      vec2 p=q*3.1;vec2 cell=floor(p);float seed=fract(sin(dot(cell,vec2(58.2,21.9)))*2235.3);
      float life=fract(clock*.92+seed),d=length(fract(p)-vec2(.34+.27*seed,.64-.28*seed));
      float ripple=(1.-smoothstep(.018,.062,abs(d-life*.48)))*(1.-life)*rain;
      vec3 colour=mix(vec3(.20,.29,.36),vec3(.51,.61,.68),day*.78)+ripple*.22;
      gl_FragColor=vec4(colour,edge*wet*(.30+ripple*.26));}`});
  const footprints=[[1.7,35,1.05,.56],[-12.1,31.4,1.4,.59],[15.3,40.4,.85,.49],[-1.7,54.2,1.23,.66],
    [7.8,65.4,1.02,.52],[19.5,74.2,1.52,.69],[31.3,77.1,1.17,.57],[-17.5,78.7,1.08,.57]];
  const puddles=[];
  for(const [x,z,w,d] of footprints){
    const geometry=new T.PlaneGeometry(w*2,d*2,4,3);geometry.rotateX(-Math.PI/2);
    const pos=geometry.getAttribute("position");
    for(let i=0;i<pos.count;i++){pos.setY(i,ground(x+pos.getX(i),z+pos.getZ(i))+.053);}
    const mesh=new T.Mesh(geometry,sheen);mesh.position.set(x,0,z);mesh.visible=false;mesh.renderOrder=2;root.add(mesh);puddles.push(mesh);
  }
  const wettable=[materials.turf,materials.path,materials.paving],base=wettable.map(m=>[m.color.clone(),m.roughness]);
  const lamps=[new T.PointLight("#ffc377",0,7.0,2),new T.PointLight("#ffc377",0,7.0,2)];
  root.add(...lamps);
  let last=-1,lampPoll=0;
  function step(t,p,s,quality,reduce,lanterns,visible){
    const covered=underCover(p.x,p.z);
    drops.visible=visible&&!covered&&s.rain>.035;
    if(drops.visible){
      rainUniforms.origin.value.set(p.x,p.y??ground(p.x,p.z),p.z);
      rainUniforms.clock.value=reduce?1.7:t;rainUniforms.rain.value=s.rain*(reduce?.46:1);
      rainUniforms.wind.value.set(Math.cos(s.dir)*s.wind*2.35,Math.sin(s.dir)*s.wind*2.35);
      geo.setDrawRange(0,2*Math.floor((quality==="low"?320:max)*(.25+.75*s.rain)));
    }
    let dripCount=0;
    if(visible&&s.rain>.20&&!reduce)for(const [i,[x,y,z]] of eaves.entries()){
      if(Math.hypot(x-p.x,z-p.z)>11)continue;
      for(let j=0;j<5;j++){
        const age=(t*(.73+i*.07)+j*.231+i*.193)%1,d=age*age,line=dripCount*2,
          dx=x+(j-2)*.075+s.wind*d*.13,dz=z+(j%2)*.029,dy=T.MathUtils.lerp(y,ground(x,z)+.08,d);
        eaveAttr.setXYZ(line,dx,dy,dz);eaveAttr.setXYZ(line+1,dx-.025,dy+.08+d*.11,dz);
        dripCount++;
      }
    }
    eaveDrops.visible=dripCount>0;
    if(eaveDrops.visible){eaveMat.opacity=s.rain*.36;eaveGeo.setDrawRange(0,dripCount*2);eaveAttr.needsUpdate=true;}
    if(Math.abs(s.wet-last)>.011){
      last=s.wet;
      wettable.forEach((m,i)=>{m.color.copy(base[i][0]).multiplyScalar(1-s.wet*(i===0?.19:.29));m.roughness=base[i][1]-s.wet*.24;});
    }
    for(const mesh of puddles)mesh.visible=visible&&s.wet>.16&&Math.hypot(mesh.position.x-p.x,mesh.position.z-p.z)<(quality==="low"?18:32);
    pondUniforms.clock.value=reduce?0:t;pondUniforms.wet.value=s.wet;pondUniforms.rain.value=reduce?0:s.rain;pondUniforms.day.value=s.daylight;
    if(visible&&s.lamps>.03){
      if(t<lampPoll)return;
      lampPoll=t+.085;
      const seen=lanterns.map(c=>[c,(c[0]-p.x)**2+(c[2]-p.z)**2]).sort((a,b)=>a[1]-b[1]);
      for(let i=0;i<lamps.length;i++){
        const [point,d2]=seen[i];
        lamps[i].position.set(...point);lamps[i].intensity=s.lamps*15*(1-T.MathUtils.smoothstep(d2,32,118));
      }
    }else{lampPoll=0;for(const light of lamps)light.intensity=0;}
  }
  return {step,state:()=>({rainVisible:drops.visible,puddles:puddles.filter(m=>m.visible).length,
    nearbyLamp:+lamps.reduce((n,l)=>n+l.intensity,0).toFixed(2)})};
}
