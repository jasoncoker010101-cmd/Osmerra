import * as T from "three";
import {rng} from "./materials.mjs";
import {ground,pathDistance,gardenZone} from "./grounds-plan.mjs";
const TAU=2*Math.PI;
export const plantClearance=(mask,x,z,r)=>pathDistance(x,z)>r&&!mask(x,z,r);
export function vegetation(root,B,M,flowerData,movers,lots,{mask,solid}){
  const r=rng(7203),wind={value:new T.Vector3()},time={value:0},patches=[],dust=[];
  function windy(mat,key,strength,local=false){
    mat.onBeforeCompile=s=>{
      s.uniforms.osmWind=wind;s.uniforms.osmTime=time;
      s.vertexShader=`uniform vec3 osmWind; uniform float osmTime;\n`+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
        vec4 pWind=vec4(position,1.);
        #ifdef USE_INSTANCING
        pWind=instanceMatrix*pWind;
        vec2 phaseAt=(instanceMatrix*vec4(0.,0.,0.,1.)).xz;
        #else
        vec2 phaseAt=(modelMatrix*vec4(0.,0.,0.,1.)).xz;
        #endif
        float pulse=.68+.32*sin(phaseAt.x*.83+phaseAt.y*.51+osmTime*2.3)+.19*cos(phaseAt.y*2.8-osmTime*3.9);
        float flex=${local?"max(.15,position.y+.52)":"max(.02,position.y)"};
        transformed.xz+=osmWind.xz*pulse*${strength.toFixed(3)}*flex;`);
    };
    mat.customProgramCacheKey=()=>key;
    return mat;
  }
  const grass=windy(M.grass,"grass",.65);
  const stem=windy(M.m("#668449",{side:T.DoubleSide}),"petal-stalk",.27);
  const flowerMats=M.petals.map(m=>windy(m,"petals",.23,true));
  const colors=["#6c874b","#a7a960","#80914e","#576f3e","#b2ab6b"].map(v=>new T.Color(v));
  const blades=new T.BufferGeometry(),bverts=[],bfaces=[],bcolors=[];
  for(let i=0;i<5;i++){
    const a=i*2.4,c=Math.cos(a),s=Math.sin(a),h=.43+(i%3)*.13,base=i*.011;
    for(const [k,[u,y,v]] of [[-.041,0,.00],[.041,0,.00],[-.028,h*.44,.064],[.025,h*.44,.069],[-.013,h*.78,.16],[.012,h*.78,.16],[0,h,.25]].entries()){
      bverts.push(u*c+(base+v)*s,y,-u*s+(base+v)*c);const shade=.48+y*.55+(k%2)*.085;bcolors.push(shade*.93,shade,shade*.79);
    }const j=i*7;bfaces.push(j,j+1,j+2,j+1,j+3,j+2,j+2,j+3,j+4,j+3,j+5,j+4,j+4,j+5,j+6);
  }
  blades.setAttribute("position",new T.Float32BufferAttribute(bverts,3));blades.setAttribute("color",new T.Float32BufferAttribute(bcolors,3));
  blades.setIndex(bfaces);blades.computeVertexNormals();grass.vertexColors=true;
  const stalk=new T.BufferGeometry();
  stalk.setAttribute("position",new T.Float32BufferAttribute([-.018,0,0,.018,0,0,-.014,1,0,.014,1,0,0,.48,-.01,.22,.61,.04,.065,.44,.015],3));
  stalk.setIndex([0,1,2,1,3,2,4,6,5]);stalk.computeVertexNormals();
  const petal=new T.IcosahedronGeometry(.5,0);
  function fill(geo,mat,rows,kind){
    if(!rows.length)return;
    const mesh=new T.InstancedMesh(geo,mat,rows.length),o=new T.Object3D();
    rows.forEach(([x,y,z,s,k,phase],i)=>{
      o.position.set(x,y,z);o.rotation.y=phase;
      o.scale.set(kind==="grass"?.37+s*.64:kind==="flower"?.15+s*.05:s,kind==="flower"?.079:s,kind==="grass"?.40+s:kind==="flower"?.15+s*.05:s);
      o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
      if(kind==="grass")mesh.setColorAt(i,colors[k]);
    });
    mesh.computeBoundingSphere();mesh.boundingSphere.radius+=1;mesh.receiveShadow=true;root.add(mesh);patches.push({mesh,count:rows.length,kind});
  }
  for(let ix=-3;ix<3;ix++)for(let iz=-2;iz<6;iz++){
    const rows=[];
    for(let i=0;i<600;i++){
      const x=ix*21+r()*21,z=iz*21+r()*21;
      if((Math.abs(x)<19.2&&z<19.55&&z> -16.2)||!plantClearance(mask,x,z,.43)||(z>50&&r()>.35))continue;
      if(z>24&&lots.some(l=>Math.abs(x-l.x)<l.w*.5+.17&&Math.abs(z-l.z)<l.d*.5+.17))continue;
      if(!gardenZone(x,z)&&r()>.64)continue;
      rows.push([x,ground(x,z)-.038,z,.11+Math.pow(r(),1.78)*.34,Math.floor(r()*colors.length),r()*TAU]);
    }
    fill(blades,grass,rows,"grass");
  }
  for(const side of [-1,1]){
    const all=flowerData.filter(d=>d[0]*side>=0);
    fill(stalk,stem,all,"stem");
    flowerMats.forEach((m,i)=>fill(petal,m,all.filter(d=>d[4]===i).map(d=>[d[0],d[1]+d[3]*.92,d[2],d[3],d[4],d[5]]),"flower"));
  }
  const canopy=windy(M.leaf,"tree-crown",.105,true);
  const treePositions=[
    [-8.3,21.7,.88],[8.7,21.9,.88],[-18.4,24,1.09],[18.1,25,1.13],[-6.7,35.8,.89],[17.9,35,1.1],[-18,39,1.05],[20,43,1.03],
    [-30.1,-11,1.05],[-31.6,-18,1.06],[-24,-14,.92],[-22,-21,1.13],[-30,-23,.89],[-17,-22,.99],[-4,-21,1.15],[7,-23,1.04],[17,-21,.99],[31,-20,.98],
    [-31,13,1],[-31,3,.87],[-23,5,1.02],[-31,21,1.1],[32,15,1.06],[31,-3,1.1],[23,-9,.94],[23,3,1.1],
    [-33,43,1.12],[32,42,1.12],[-8.8,45,.89],[6.7,43.2,1.04],
    [31,66,.95],[-4.8,73,.80],[33,90,1.03],[-37,78,.98],[-40,57,1.04],[54,48,1.04],[44,30,1.11]
  ].filter(([x,z,s])=>plantClearance(mask,x,z,.58*s)&&!lots.some(l=>Math.abs(x-l.x)<l.w*.5+2.6*s&&Math.abs(z-l.z)<l.d*.5+2.6*s));
  const branches=[];
  for(const [i,[x,z,s]] of treePositions.entries()){
    const h=(i%5===0?6.3:4.5+r()*2.5)*s,y=ground(x,z),slender=i%5===2;
    solid(x,z,(slender?.39:.64)*s,(slender?.39:.64)*s,Math.min(3.28,h*.55),.25,y,0,"round");
    B.link(B.tapered,M.bark,[x,y-.03,z],[x+.34*s,y+h*.68,z+.11*s],s*(slender?.37:.67));
    for(let j=0;j<3;j++){
      const a=TAU*j/3+i*.53,u=x+.27*Math.cos(a),v=z+.26*Math.sin(a);
      B.link(B.tapered,M.bark,[u,ground(u,v)-.067,v],[x+.035,y+h*.27,z],s*.22);
    }
    for(let j=0;j<(slender?5:7);j++){
      const a=j*2.3999+r()*.23,canopyHeight=h*(.62+.37*r()),spread=(j===0?.37:slender?.93:1.23+r()*.81)*s;
      const bx=x+.29+Math.cos(a)*spread,bz=z+Math.sin(a)*spread,by=y+canopyHeight;
      B.link(B.tapered,M.bark,[x+.21,y+h*(.40+.11*r()),z],[bx,by,bz],s*(.13+.17*r()));
      for(let k=0;k<6;k++){
        const f=k*2.37+r(), q=k?(.4+r()*.74)*s:0,cr=(slender?.95:1.19+r()*.79)*s;
        B.orb(canopy,bx+Math.cos(f)*q,by+s*(.42+r()*.64),bz+Math.sin(f)*q,cr*1.4,cr*(slender?1.32:.98),cr*1.3,r()*TAU,0,0,
          {small:k>3,color:new T.Color().setHSL(.20+r()*.085,.21+r()*.21,.38+r()*.19)});
      }
      if(j===2&&i%3===0){
        const g=B.group(bx,by,bz,a),options={parent:g};
        B.link(B.tapered,M.bark,[0,0,0],[.65*s,.45*s,.16*s],.09,undefined,options);
        B.orb(M.leaf,.74*s,.69*s,.17*s,1.4*s,.91*s,1.2*s,0,0,0,options);
        branches.push(g);
      }
    }
  }
  for(let i=0;i<68;i++){
    const a=i*.84,x=Math.sign(Math.cos(a))*(20+Math.abs(Math.cos(a*3.91))*14),z=-24+(i*7.31)%69;
    if(!plantClearance(mask,x,z,1.31))continue;
    const y=ground(x,z);
    for(let j=0;j<3;j++)B.orb(M.hedge,x+(j-1)*.52,y+.44+r()*.22,z+r()*.22,1+r()*.65,.85+r()*.45,.92+r()*.59,r(),0,0,{color:new T.Color().setScalar(.70+r()*.34)});
    if(i%8===0){
      const sx=x+.55,sz=z+.82,sy=ground(sx,sz);
      B.put(B.leaf,M.rock,sx,sy+.135,sz,.74,.43,.66,r(),.1);
      solid(sx,sz,.61,.53,.34,.26,sy,0,"round");
    }
  }
  const fly=new T.InstancedMesh(new T.PlaneGeometry(.105,.047),new T.MeshBasicMaterial({color:"#d5bf76",side:T.DoubleSide}),44);
  fly.frustumCulled=false;root.add(fly);
  const p=new T.Object3D();
  for(let i=0;i<44;i++)dust.push([(r()-.5)*56,20+r()*30,r()*TAU,r()*4+1]);
  movers.push((dt,t,gust,reduce,viewer,dir)=>{
    t=reduce?0:t;time.value=t;wind.value.set(reduce?0:gust*Math.cos(dir),0,reduce?0:gust*Math.sin(dir));
    const place=viewer??{x:0,z:22};
    for(const [i,[x,z,phase,s]] of dust.entries()){
      const k=((t*.19+phase/TAU)%1),spread=k*(1.2+gust*4);
      p.position.set(x+spread*Math.cos(dir)+Math.sin(t+phase)*.22,ground(x,z)+.18+(1-k)*s,z+spread*Math.sin(dir)+Math.cos(t*.66+phase)*.26);
      p.rotation.set(t+phase,t*.7+phase,t*.9);p.updateMatrix();fly.setMatrixAt(i,p.matrix);
    }
    fly.visible=!reduce&&place.z>=18&&place.z<=57;
    fly.instanceMatrix.needsUpdate=true;
    branches.forEach((g,i)=>{g.rotation.z=Math.sin(t*1.8+i)*wind.value.x*.080;g.rotation.x=Math.sin(t*1.21+i)*wind.value.z*.061;});
  });
  function quality(level){patches.forEach(({mesh,count,kind})=>{mesh.count=Math.floor(count*(level==="low"?kind==="grass"?.36:.58:level==="medium"?.73:1));});}
  return {quality,treePositions};
}
