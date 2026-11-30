import * as T from "three";
import {painted,rng} from "./materials.mjs";
import {ground,paths,pathDistance,fence,square} from "./grounds-plan.mjs";

const TAU=2*Math.PI;
export function palette(){
  const texture=(base,seed,paving=false)=>painted(256,256,(c,w,h)=>{
    const r=rng(seed);c.fillStyle=base;c.fillRect(0,0,w,h);
    if(paving){
      c.fillStyle="#575047";c.fillRect(0,0,w,h);
      for(let j=0;j<8;j++)for(let i=-1;i<9;i++){
        const x=i*32+(j%2)*16,y=j*32;
        const v=111+Math.floor(r()*44);
        c.fillStyle=`rgb(${v+9},${v+3},${v-7})`;
        c.beginPath();c.roundRect(x+1,y+1,30,30,[4,3,5,3]);c.fill();
        c.fillStyle="#e1c6a843";c.fillRect(x+5,y+2,21,1);
      }
    }
    for(let i=0;i<11500;i++){
      c.fillStyle=r()>.47?"#fbebba19":"#1c281b2e";
      c.fillRect(r()*w,r()*h,1+r()*2.8,1+r()*2);
    }
  });
  const turfTex=texture("#647343",12),stoneTex=texture("#938b76",44,true),ashTex=texture("#baa17a",19);
  const plaster=painted(256,256,(c,w,h)=>{
    const r=rng(1009);c.fillStyle="#e6dece";c.fillRect(0,0,w,h);
    for(let i=0;i<1400;i++){
      const x=r()*w,y=r()*h,s=3+r()*19,patch=c.createRadialGradient(x,y,0,x,y,s);
      patch.addColorStop(0,i%3?"#66594c12":"#fffaf139");patch.addColorStop(1,"#ffffff00");
      c.fillStyle=patch;c.fillRect(x-s,y-s,s*2,s*2);
    }
    for(let i=0;i<9000;i++){c.fillStyle=i%3?"#63564218":"#fff7dd7b";c.fillRect(r()*w,r()*h,.6+r()*1.8,.8+r()*2);}
  });
  const shingles=painted(256,256,(c,w,h)=>{
    const r=rng(911);c.fillStyle="#716961";c.fillRect(0,0,w,h);
    for(let j=0;j<12;j++)for(let i=-1;i<9;i++){
      const x=i*32+(j%2)*16,y=j*h/12,v=132+Math.floor(r()*47);
      const g=c.createLinearGradient(x,y,x,y+h/12);
      g.addColorStop(0,`rgb(${v-17},${v-21},${v-28})`);g.addColorStop(.24,`rgb(${v+13},${v+8},${v+2})`);
      g.addColorStop(1,`rgb(${v},${v-5},${v-12})`);
      c.fillStyle=g;c.beginPath();c.roundRect(x+.7,y,30.6,h/12-.7,[0,0,2,3]);c.fill();
      c.fillStyle="#eee0ba2a";c.fillRect(x+3,y+h/12-2.4,25,1);
    }
  });
  for(const t of [turfTex,stoneTex,ashTex,plaster,shingles]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;}
  plaster.repeat.set(1.6,1.05);shingles.repeat.set(1.05,1.64);
  const m=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.86,...extra});
  return {m,turf:m("#d7e0b1",{map:turfTex,vertexColors:true}),path:m("#e0c9ab",{map:stoneTex}),paving:m("#d4c7b8",{map:stoneTex}),
    rock:m("#9d9075",{map:ashTex}),stone:m("#c2ac8e",{map:ashTex}),trim:m("#ded0ab"),soil:m("#554536"),
    iron:m("#293436",{metalness:.76,roughness:.35}),brass:m("#987847",{metalness:.60,roughness:.4}),
    wood:m("#79553b"),dark:m("#43382f"),oak:m("#a67a50"),bark:m("#63503b"),
    leaf:m("#a5b879",{flatShading:false}),hedge:m("#7d9257",{flatShading:true}),
    grass:m("#859e59",{side:T.DoubleSide,vertexColors:false}),water:m("#4f9c92",{roughness:.24,metalness:.13,transparent:true,opacity:.87}),
    white:m("#ded8b5"),glass:m("#e4ad65",{emissive:"#d28e49",emissiveIntensity:.4,roughness:.37}),
    roof:["#986455","#847260","#65716f","#a27958"].map(c=>m(c,{map:shingles,roughness:.91})),walls:["#d9bd9c","#e5d3ae","#beaa89","#b8ba9f","#d0a58b"].map(c=>m(c,{map:plaster,roughness:.97})),
    petals:["#dda6b6","#f2c96e","#ddd5a6","#a295ca","#cf7965"].map(c=>m(c,{side:T.DoubleSide})),
    cloth:["#a15e46","#627b73","#c99d64","#94667a"].map(c=>m(c,{side:T.DoubleSide}))};
}
export function builder(root,M){
  const cube=new T.BoxGeometry(1,1,1), ball=new T.IcosahedronGeometry(.5,1), drum=new T.CylinderGeometry(.5,.5,1,12),
    tapered=new T.CylinderGeometry(.30,.5,1,8), tip=new T.ConeGeometry(.5,1,6),
    leaf=new T.IcosahedronGeometry(.5,0), ring=new T.TorusGeometry(.5,.024,6,22);
  const batch=new Map(),shared=new Map(),dummy=new T.Object3D(),detail=[];
  function put(geo,mat,x,y,z,w,h,d,ry=0,rz=0,rx=0,{parent,color,small=false,shadow=true}={}){
    if(parent){
      const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.scale.set(w,h,d);
      mesh.castShadow=shadow;mesh.receiveShadow=true;parent.add(mesh);return mesh;
    }
    // Opaque static pieces with identical surface properties share a batch; tints
    // stay on the instances, rather than causing a draw per timber or plaster tone.
    const surface=[mat.type,mat.map?.id??-1,mat.roughness,mat.metalness,mat.side,mat.flatShading].join("/");
    const merge=mat.color&&!mat.transparent&&!mat.emissive?.getHex()&&mat.onBeforeCompile===T.Material.prototype.onBeforeCompile;
    if(merge&&!shared.has(surface)){const base=mat.clone();base.color.set(0xffffff);shared.set(surface,base);}
    const key=[geo.id,merge?surface:mat.id,Math.floor(x/28),Math.floor(z/28),small,shadow].join("/");
    let b=batch.get(key);if(!b){b={geo,mat:merge?shared.get(surface):mat,small,shadow,items:[]};batch.set(key,b);}
    dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();
    b.items.push([dummy.matrix.clone(),merge?mat.color.clone().multiply(color??new T.Color(0xffffff)):color]);
  }
  const box=(...v)=>put(cube,...v), orb=(...v)=>put(ball,...v), cyl=(...v)=>put(drum,...v);
  function group(x,y,z,ry=0,parent=root){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);return g;}
  function link(geo,mat,a,b,w,d=w,options={}){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
    const e=new T.Euler().setFromQuaternion(q);
    put(geo,mat,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,v.length()+.025,d,e.y,e.z,e.x,options);
  }
  function sign(text,x,y,z,w,h,ry=0,parent=root){
    const p=parent===root?group(x,y,z,ry):group(x,y,z,ry,parent),t=painted(512,Math.max(76,Math.floor(512*h/w)),(c,w,h)=>{
      c.fillStyle="#33433d";c.fillRect(0,0,w,h);c.strokeStyle="#cba97b";c.lineWidth=3;c.strokeRect(7,7,w-14,h-14);
      c.textAlign="center";c.textBaseline="middle";c.fillStyle="#f9deb0";c.font=`600 ${Math.min(67,h*.47)}px Georgia`;
      c.fillText(text,w/2,h*.53,w-31);
    });
    box(M.wood,0,0,0,w+.055,h+.055,.11,0,0,0,{parent:p});
    const mat=new T.MeshBasicMaterial({map:t,side:T.DoubleSide});
    const a=new T.Mesh(new T.PlaneGeometry(w,h),mat),b=a.clone();a.position.z=.058;b.position.z=-.058;b.rotation.y=Math.PI;p.add(a,b);
    return p;
  }
  function finish(){
    for(const {geo,mat,small,shadow,items} of batch.values()){
      const b=new T.InstancedMesh(geo,mat,items.length);
      items.forEach(([matrix,color],i)=>{b.setMatrixAt(i,matrix);if(color)b.setColorAt(i,color);});
      b.computeBoundingSphere();b.receiveShadow=true;b.castShadow=shadow;root.add(b);
      if(small)detail.push(b);
    }
    batch.clear();
  }
  return {box,orb,cyl,put,group,link,sign,finish,cube,ball,drum,tapered,tip,leaf,ring,detail};
}
function addMesh(root,geo,mat){
  const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;root.add(mesh);return mesh;
}
export function land(root,M,B){
  const extent=232, divisions=145, geo=new T.PlaneGeometry(extent,extent,divisions,divisions);
  geo.rotateX(-Math.PI/2);geo.translate(0,0,30);
  const p=geo.attributes.position,uv=geo.attributes.uv,colors=[],a=new T.Color(),b=new T.Color("#b6bf9c");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);p.setY(i,ground(x,z)-.026);uv.setXY(i,x/4,z/4);
    a.copy(b).multiplyScalar(.80+.13*Math.sin(x*.23+z*.42)+.12*Math.sin(z*.19-x*.18));colors.push(a.r,a.g,a.b);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();addMesh(root,geo,M.turf);
  const seed=rng(193);
  function strips(mat){
    const verts=[],uvs=[],idx=[];
    const point=(x,z)=>{const n=verts.length/3;verts.push(x,ground(x,z)+.035,z);uvs.push(x/2.45,z/2.45);return n;};
    function span(ax,az,bx,bz,width,cross=5){
      const d=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/d,nz=(bx-ax)/d,n=Math.ceil(d/.65),base=verts.length/3;
      for(let i=0;i<=n;i++)for(let j=0;j<=cross;j++){
        const t=i/n,side=(j/cross-.5)*width*(.995+.022*Math.sin(i*.9+az));
        point(ax+(bx-ax)*t+nx*side,az+(bz-az)*t+nz*side);
        if(i&&j){const k=base+i*(cross+1)+j;idx.push(k-cross-2,k,k-1,k-cross-2,k-cross-1,k);}
      }
    }
    function finish(){
      if(!idx.length)return;
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(verts,3));g.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
      addMesh(root,g,mat);
    }return {span,finish};
  }
  const garden=strips(M.path),town=strips(M.paving);
  for(const [x,z,u,v,w] of paths)(Math.min(z,v)>46?town:garden).span(x,z,u,v,w);
  town.span(square.x,square.z-square.d/2,square.x,square.z+square.d/2,square.w,18);garden.finish();town.finish();
  for(const [ax,az,bx,bz,w] of paths){
    if(w>5&&Math.min(az,bz)>47)continue;
    const l=Math.hypot(bx-ax,bz-az),rot=Math.atan2(-(bz-az),bx-ax);
    for(let k=.4;k<l;k+=.72)for(const s of [-1,1]){
      const x=ax+(bx-ax)*k/l+s*(az-bz)*w/(2*l),z=az+(bz-az)*k/l+s*(bx-ax)*w/(2*l);
      if(pathDistance(x,z)<-.2)continue;
      B.box(M.rock,x,ground(x,z)+.04,z,.65,.12,.23,rot,0,0,{small:true,color:new T.Color().setScalar(.83+seed()*.25)});
    }
  }
}
export function atmosphere(scene){
  const direction=new T.Vector3(-.47,.49,.73).normalize();
  const uniforms={sun:{value:direction},time:{value:0},warm:{value:0},day:{value:1},cover:{value:.1},mist:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(155,36,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,uniforms,
    vertexShader:"varying vec3 vDir; void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`varying vec3 vDir; uniform vec3 sun; uniform float time,warm,day,cover,mist;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    float cloud(vec2 p){return n(p)*.53+n(p*2.03)*.26+n(p*4.01)*.135+n(p*8.07)*.075;}
    void main(){vec3 d=normalize(vDir);float h=clamp(d.y,0.,1.);float facing=max(0.,dot(d,sun));
      vec3 base=mix(vec3(.74,.83,.82),vec3(.26,.52,.74),pow(h,.46));
      base=mix(base,mix(vec3(.94,.53,.27),vec3(.38,.48,.66),h),warm*.67);
      vec3 night=mix(vec3(.11,.16,.23),vec3(.022,.048,.102),pow(h,.42));
      vec2 p=d.xz/(.24+max(h,.02))*3.+vec2(time*.007,-time*.011);
      float c=cloud(p);float shade=cloud(p+vec2(-.09,.18));
      vec3 white=mix(vec3(.63,.70,.73),vec3(1.,.95,.84),smoothstep(.37,.72,c+(c-shade)*1.25));
      vec2 starUV=vec2(atan(d.z,d.x),asin(d.y))*95.;
      float star=step(.992,hash(floor(starUV)))*(1.-smoothstep(.07,.19,length(fract(starUV)-.5)))*smoothstep(.09,.27,h);
      night+=star*(1.-cover)*.52;
      base=mix(night,base,max(day,warm*.46));
      white=mix(vec3(.077,.105,.16),mix(white,vec3(.43,.49,.54),cover),day);
      base=mix(base,white,smoothstep(.57-cover*.22,.75-cover*.25,c)*mix(smoothstep(.034,.19,d.y),1.,cover*.75)*.94);
      float sunWeight=(1.-cover*.92)*smoothstep(-.06,.05,sun.y);
      base+=(vec3(1.,.72,.34)*pow(facing,25.)*.29+vec3(1.,.78,.39)*pow(facing,135.)*.28)*sunWeight;
      base=mix(base,vec3(1.0,.98,.86),smoothstep(.99905,.99955,facing)*sunWeight);
      base=mix(base,mix(vec3(.17,.23,.30),vec3(.60,.67,.70),day),mist*(1.-smoothstep(.03,.68,h))*.81);
      gl_FragColor=vec4(base,1.);
    }`}));
  sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
  return {direction,sky,uniforms};
}
