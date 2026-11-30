import * as T from "three";
import {ground} from "./grounds-plan.mjs";
import {gradeFeet} from "./ground-footprints.mjs";

export const courtFountain={x:10.55,z:34.9,radius:2.15,level:.52,outlet:1.52,impactRadius:1.48};
const TAU=Math.PI*2;
const waves=`
float waterHeight(vec2 p,float t){
  return sin(dot(p,vec2(8.4,3.1))-t*2.7)*.012
    +sin(dot(p,vec2(-7.3,12.7))+t*3.8)*.006
    +sin(length(p)*21.-t*5.1)*.004;
}`;
export function buildFountain(root,B,M,{add,solid,movers,sources,sun}){
  const {x,z,radius,level,outlet,impactRadius}=courtFountain,y=ground(x,z),G=B.group(x,y,z);
  const low=Math.min(...gradeFeet(ground,x,z,radius*1.7,radius*1.7))-y-.055;
  const basinStone=M.m("#acaaa3",{map:M.stone.map,roughness:.94});
  const carvedStone=M.m("#b9b5a7",{map:M.stone.map,roughness:.88});
  const dampStone=M.m("#807f78",{map:M.stone.map,roughness:.72});
  function stone(section,mat,segments=64){
    const g=new T.LatheGeometry(section.map(v=>new T.Vector2(...v)),segments),uv=g.attributes.uv;
    const arc=[0],length=section.length,maxRadius=Math.max(...section.map(v=>v[0]));
    for(let j=1;j<length;j++)arc[j]=arc[j-1]+Math.hypot(section[j][0]-section[j-1][0],section[j][1]-section[j-1][1]);
    // Texture repeats follow physical distances, not a single horizontally
    // stretched strip around the entire carved basin.
    const repeats=Math.max(2,Math.round(TAU*maxRadius/.85));
    for(let i=0;i<=segments;i++)for(let j=0;j<length;j++)uv.setXY(i*length+j,i*repeats/segments,arc[j]/.85);
    const o=new T.Mesh(g,mat);G.add(o);
    o.castShadow=true;o.receiveShadow=true;return o;
  }
  stone([[0,low],[radius-.015,low],[radius,.09],[radius-.12,.18],[1.99,.20],[1.99,.43],
    [2.055,.45],[2.07,.575],[2.025,.642],[1.805,.642],[1.77,.57],[1.77,.26],[1.65,.19],[0,.19]],basinStone);
  stone([[1.994,.23],[2.001,.27],[2.003,.36],[1.997,.38]],dampStone);
  stone([[0,.18],[.48,.18],[.51,.26],[.45,.38],[.28,.44],[.24,.62],[.22,.97],[.34,1.27],[.51,1.40],[.73,1.43],
    [.74,1.53],[.65,1.58],[.59,1.53],[.58,1.45],[0,1.42]],carvedStone,56);
  stone([[0,1.4],[.20,1.4],[.22,1.54],[.14,1.61],[.13,1.84],[.21,1.93],[.12,2.01],[0,2.05]],dampStone,32);
  const joint=M.m("#796b54",{roughness:.93});
  for(let i=0;i<28;i++){
    const a=i*TAU/28;
    B.box(joint,x+1.94*Math.cos(a),y+.635,z+1.94*Math.sin(a),.018,.010,.19,-a-Math.PI/2,0,0,{shadow:false});
  }
  // Visible tile joints beneath the translucent water establish real basin depth.
  for(let i=0;i<34;i++){
    const a=i*TAU/34,ra=1.48;
    B.box(i%4?M.rock:M.trim,x+ra*Math.cos(a),y+.205,z+ra*Math.sin(a),.238,.024,.43,-a-Math.PI/2,0,0,{shadow:false});
  }
  const uniforms={clock:{value:0},sun:{value:sun},impact:{value:impactRadius},upper:{value:0},rain:{value:0},day:{value:1}};
  const vertex=`varying vec3 pos;varying vec2 basinPoint;void main(){vec4 w=modelMatrix*vec4(position,1.);pos=w.xyz;basinPoint=position.xy;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const surface=new T.ShaderMaterial({uniforms,vertexShader:vertex,transparent:true,depthWrite:false,fragmentShader:`
    varying vec3 pos;varying vec2 basinPoint;uniform float clock,impact,upper,rain,day;uniform vec3 sun;
    ${waves}
    void main(){
      vec2 p=basinPoint*.999;float t=clock;
      float hm=waterHeight(p,t),dx=waterHeight(p+vec2(.024,0.),t)-hm,dz=waterHeight(p+vec2(0.,.024),t)-hm;
      float rip=0.,spark=0.;
      for(int i=0;i<6;i++){
        float a=float(i)*1.04719755,d=length(p-vec2(cos(a),sin(a))*impact);
        float envelope=exp(-d*8.5)*(1.-upper);
        rip+=sin(d*43.-t*10.+float(i)*.27)*envelope; spark+=exp(-d*d*520.)*(.55+.45*sin(t*13.+a));
      }
      vec2 dropCell=p*8.;float seed=fract(sin(dot(floor(dropCell),vec2(41.9,13.07)))*4732.4);
      float age=fract(clock*1.72+seed);
      float ring=1.-smoothstep(.03,.073,abs(length(fract(dropCell)-vec2(.36+.28*seed,.63-.21*seed))-age*.37));
      rip+=ring*(1.-age)*rain*.65;
      vec3 norm=normalize(vec3(-dx*13.+rip*.09,1.,dz*13.));
      vec3 view=normalize(cameraPosition-pos),refl=reflect(-view,norm);
      float fres=.035+.71*pow(1.-max(0.,dot(norm,view)),4.1);
      vec3 sky=mix(vec3(.60,.68,.61),vec3(.33,.57,.73),clamp(refl.y,0.,1.));
      vec3 shade=mix(vec3(.15,.33,.29),vec3(.29,.46,.42),.5+.5*sin(hm*21.+p.x*3.));
      float sunlit=pow(max(0.,dot(refl,sun)),45.)*.9+pow(max(0.,dot(refl,sun)),12.)*.15;
      vec3 colour=mix(shade,sky,fres)*(.26+.74*day)+vec3(1.,.88,.63)*sunlit*day+vec3(.59,.72,.66)*(abs(rip)*.14+spark*.22)*(.25+.75*day);
      gl_FragColor=vec4(colour,clamp(.48+fres*.51+sunlit*.4,.48,.94));
      #include <colorspace_fragment>
    }`});
  function water(r,height,high=false){
    const mat=high?surface.clone():surface;
    if(high){for(const id of ["clock","sun","rain","day"])mat.uniforms[id]=uniforms[id];mat.uniforms.upper.value=1;}
    const o=new T.Mesh(new T.CircleGeometry(r,64),mat);o.position.y=height;o.rotation.x=-Math.PI/2;G.add(o);return o;
  }
  water(1.77,level);water(.602,1.515,true);
  const flowMat=new T.ShaderMaterial({uniforms:{clock:uniforms.clock},transparent:true,depthWrite:false,vertexShader:`
    varying vec2 tex; varying vec3 n,v;
    void main(){vec4 p=modelMatrix*vec4(position,1.);tex=uv;n=normalize(mat3(modelMatrix)*normal);
      v=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec2 tex;varying vec3 n,v;uniform float clock;
    void main(){float edge=1.-abs(dot(normalize(n),normalize(v)));
      float beads=.5+.5*sin(tex.x*91.-clock*13.+sin(tex.x*13.)*2.);
      float taper=smoothstep(0.,.08,tex.x)*(1.-smoothstep(.92,1.,tex.x));
      gl_FragColor=vec4(mix(vec3(.52,.71,.67),vec3(.93,.99,.95),edge*.66+beads*.2),(.32+edge*.44+beads*.12)*taper);
      #include <colorspace_fragment>
    }`});
  function trajectory(a,q,shift=0){
    const rad=.68+(impactRadius-.68)*q;
    return new T.Vector3(Math.cos(a)*rad+shift*Math.sin(a),outlet+.17*q-1.17*q*q,Math.sin(a)*rad+shift*Math.cos(a));
  }
  for(let i=0;i<6;i++){
    const a=i*TAU/6,s=Math.sin(a),c=Math.cos(a);
    B.link(B.drum,M.brass,[x+c*.61,y+outlet,z+s*.61],[x+c*.72,y+outlet,z+s*.72],.087);
    const curve=new T.CatmullRomCurve3(Array.from({length:9},(_,k)=>trajectory(a,k/8)));
    const jet=new T.Mesh(new T.TubeGeometry(curve,21,.022,6,false),flowMat);G.add(jet);
  }
  const drops=new T.InstancedMesh(new T.SphereGeometry(.018,6,4),new T.MeshBasicMaterial({color:"#c8e5dd",transparent:true,opacity:.69,depthWrite:false}),72);
  drops.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2.4);G.add(drops);
  const dummy=new T.Object3D();
  movers.push((dt,t,w,reduce,p,dir,quality,world)=>{
    const dist=Math.hypot(p.x-x,p.z-z);
    G.visible=dist<86;if(!G.visible)return;
    uniforms.clock.value=reduce?.85:t;
    uniforms.rain.value=reduce?0:world.rain;uniforms.day.value=world.daylight*(1-world.cloud*.24);
    drops.visible=!reduce&&dist<23;drops.count=quality==="low"?24:72;
    if(!drops.visible)return;
    for(let i=0;i<drops.count;i++){
      const a=i%6*TAU/6,q=(t*(.74+(i%3)*.06)+i*.1327)%1;
      if(i<drops.count/2){
        dummy.position.copy(trajectory(a,q,(i%4-1.5)*.014*q));
        dummy.scale.set(.49,.44+q*.72,.49);
      }else{
        const f=(i%11)*.58,a2=a+.3*Math.sin(i),r=impactRadius+q*.17*Math.cos(f);
        dummy.position.set(Math.cos(a2)*r,level+.024+.23*q*(1-q),Math.sin(a2)*r);
        dummy.scale.setScalar(.30+(1-q)*.45);
      }
      dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);
    }drops.instanceMatrix.needsUpdate=true;
  });
  solid(x,z,radius*2,radius*2,.642,.35,y,0,"round");
  solid(x,z,.94,.94,2.05,.17,y,0,"round");
  const item=add("fountain","inspect","Fountain court",x,y+.91,z,2.78,.64,2.78);
  item.reach=3.05;item.action="Listen to the fountain";
  item.text="Water slips over six brass spouts and breaks into ripples in the lower basin. A little leaf boat rests beside the rim.";
  B.put(B.leaf,M.hedge,x+1.56,y+level+.018,z-.42,.19,.052,.095,.42,.11,0,{shadow:false});
  sources.push(["water",x,z,23]);
}
