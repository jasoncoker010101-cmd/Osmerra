import * as T from "three";
import {damp} from "./animation.mjs";

const sphere=new T.SphereGeometry(.5,20,14).toNonIndexed();
const soft=new T.SphereGeometry(.5,12,8).toNonIndexed();
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
const eye=new T.MeshStandardMaterial({color:"#f0e2cc",roughness:.42});
const pupil=new T.MeshStandardMaterial({color:"#201c1b",roughness:.38});
const matrix=new T.Matrix4(),aux=new T.Vector3(),rot=new T.Quaternion();
function mesh(parent,mat,x,y,z,w,h,d,geometry=sphere){
  const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
}
// Bake fixed features into one vertex-coloured mesh per attachment/pivot.
export function detailParts(parent,parts){
  const p=[],n=[],c=[];
  for(const [tone,x,y,z,w,h,d,roll=0,pitch=0,yaw=0] of parts){
    const color=new T.Color(tone);
    matrix.compose(new T.Vector3(x,y,z),rot.setFromEuler(new T.Euler(pitch,yaw,roll)),new T.Vector3(w,h,d));
    const normal=new T.Matrix3().getNormalMatrix(matrix),a=soft.attributes.position,b=soft.attributes.normal;
    for(let j=0;j<a.count;j++){
      aux.fromBufferAttribute(a,j).applyMatrix4(matrix);p.push(aux.x,aux.y,aux.z);
      aux.fromBufferAttribute(b,j).applyNormalMatrix(normal);n.push(aux.x,aux.y,aux.z);
      c.push(color.r,color.g,color.b);
    }
  }
  const g=new T.BufferGeometry();
  for(const [name,values] of [["position",p],["normal",n],["color",c]])g.setAttribute(name,new T.Float32BufferAttribute(values,3));
  const o=new T.Mesh(g,cloth);parent.add(o);return o;
}
const tinted=(base,to,f)=>new T.Color(base).lerp(new T.Color(to),f);
const featureShapes=[
  [1.03,.99,1.01,.64],[.94,1.06,.98,1.30],[1.08,.96,1.03,.95],[.91,1.07,.95,.72],
  [1.12,.94,1.05,1.12],[1.01,1.04,1,.88],[.98,1.11,1.05,1.25]
];
const gaussian=(x,c,s)=>Math.exp(-(((x-c)/s)**2));

export function makeFace(head,{id,skin,hair,offset=0,index=0,style}){
  const face=new T.Group();face.position.y=offset;head.add(face);
  const hash=[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,157);
  const [width,height,depth,nose]=featureShapes[hash%featureShapes.length];
  face.scale.set(width,height,depth);
  const skinMat=new T.MeshStandardMaterial({color:skin,roughness:.83}),lip=tinted(skin,"#5c252e",.52);
  const blush=tinted(skin,"#a85c52",.27),beard=tinted(hair,skin,.17);
  const skull=sphere.clone(),p=skull.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i)*2,x=p.getX(i),z=p.getZ(i);
    const jaw=1-(.11+(hash%5)*.035)*gaussian(y,-.62,.36)+.12*gaussian(y,-.12,.26);
    p.setXYZ(i,x*.232*jaw,y*.147+.082,z*.226+(z>0?.018*gaussian(y,-.65,.44):0)+.010);
  }
  // The source sphere's continuous normals suit this mild change in contour.
  const core=new T.Mesh(skull,skinMat);face.add(core);
  const form=[[hair,0,.188,-.024,.236,.133,.218],[hair,0,.103,-.070,.233,.182,.126],
    [skin,0,.054,.126,.036,.068,.051*nose,-.02,-.45],[skin,0,.037,.145+(nose-1)*.016,.042,.032,.042*nose],
    [skin,0,-.041,.083,.096,.055,.063],[lip,0,-.022,.102,.083,.023,.025]];
  for(const s of [-1,1]){
    form.push([skin,s*.113,.055,-.007,.042,.068,.048,-s*.2],[blush,s*.125,.053,.013,.018,.039,.026,-s*.2],
      [blush,s*.067,.035,.082,.086,.063,.074,-s*.25,.04,s*.30],[blush,s*.025,.032,.141,.013,.017,.019],
      [hair,s*.108,.134,-.014,.027,.103,.128,-s*.20,.09]);
  }
  if(style==="bun"||style==="braid")form.push([hair,0,.146,-.148,.118,.119,.119],[hair,0,.077,-.128,.108,.132,.082]);
  if(style==="beard"){
    form.push([beard,0,-.041,.065,.156,.115,.116]);
    for(const s of [-1,1])form.push([hair,s*.031,.006,.119,.070,.026,.045,-s*.15]);
    // Move the lip forward on top of the facial hair.
    form[5][3]=.125;form[5][2]=-.014;
  }
  if(style==="crop"||style==="bun"||style==="braid"||style==="beard"){
    for(let i=0;i<7;i++){
      const x=(i-3)*.028;
      form.push([i%3?tinted(hair,skin,.12):hair,x,.178+.018*Math.cos(i*.49),.069-.85*x*x,.052,.079,.076,-.42+(i%4)*.14,-.33,.09]);
    }
  }
  if(style==="cap")form.push([tinted(hair,"#8c8466",.57),0,.199,.006,.289,.093,.271],[tinted(hair,"#ad9a63",.36),0,.171,.044,.305,.028,.280]);
  if(style==="wrap")form.push([tinted(hair,"#ad8f77",.63),0,.196,-.027,.249,.112,.234],[tinted(hair,"#ad8f77",.43),0,.219,.074,.229,.049,.052,.20]);
  detailParts(face,form);
  const animation=new T.Group();face.add(animation);
  const iris=new T.MeshStandardMaterial({color:["#725032","#52604a","#595260","#624d3c"][index%4],roughness:.52});
  const browMat=new T.MeshStandardMaterial({color:tinted(hair,"#362d28",.25),roughness:.93});
  const eyes=[];
  for(const s of [-1,1]){
    const orb=new T.Group();orb.position.set(s*.050,.083,.102);orb.rotation.y=s*.23;animation.add(orb);
    const whites=mesh(orb,eye,0,0,0,.046,.021,.024,soft);
    const look=new T.Group();look.position.set(0,0,.012);orb.add(look);
    detailParts(look,[[iris.color,0,0,.002,.019,.020,.011],["#211c1b",0,0,.007,.009,.012,.005],["#e9dfc8",-.0034,.005,.010,.004,.004,.003]]);
    const brow=mesh(orb,browMat,0,.023,.001,.049,.009,.017,soft);
    eyes.push({s,whites,look,brow});
  }
  const mouthY=style==="beard"?-.014:-.022;
  const mouth=mesh(animation,pupil,0,mouthY,style==="beard"?.147:.124,.069,.010,.014,soft);
  const lower=mesh(animation,new T.MeshStandardMaterial({color:lip,roughness:.74}),0,mouthY-.008,mouth.position.z-.004,.061,.009,.015,soft);
  const teeth=mesh(animation,eye,0,mouthY+.002,mouth.position.z+.006,.052,.006,.005,soft);
  const corners=[];
  for(const s of [-1,1])corners.push(mesh(animation,pupil,s*.033,mouthY+.001,mouth.position.z-.004,.020,.005,.008,soft));
  let expression=[0,0,0,1];
  function update(dt,t,{dist,engaged=false,talking=false,effort=0,reading=false,glance=0,reduce=false,quality}){
    animation.visible=dist<(quality==="low"?7.5:12.5);if(!animation.visible)return;
    const beat=t+index*1.349,period=3.1+(hash%29)*.106;
    const cycle=beat%period,blink=reduce?1:Math.min(1,.08+Math.abs(cycle-period*.78)*13),squint=effort*.26+reading*.15;
    const smile=(engaged?.56:.07)+(!reduce&&engaged?.12*Math.sin(beat*2.9):0),lift=(engaged?.48:0)+effort*.29-reading*.26;
    const voice=talking?(reduce?.16:.25+.67*Math.pow(Math.abs(Math.sin(beat*13.3)*Math.cos(beat*5.6)),.65)):0;
    const [a,b,v]=expression;
    expression=[damp(a,smile,8,dt),damp(b,lift,10,dt),damp(v,voice,22,dt),blink];
    const [happy,raised,jaw]=expression;
    for(const {s,whites,look,brow} of eyes){
      const openness=Math.max(.055,blink*(1-squint)+raised*.04);
      whites.scale.y=.021*openness;look.scale.y=openness;look.position.x=T.MathUtils.clamp(glance,-1,1)*.008;
      look.position.y=reading?-.003:0;look.visible=openness>.12;
      brow.position.y=.023+.014*raised+(s===1?happy*.003:0);brow.rotation.z=s*(happy*.19-effort*.42);
    }
    mouth.scale.set(.051+.026*happy,.004+.028*jaw+.006*happy,.014);
    mouth.position.y=mouthY-.014*jaw;lower.position.y=mouth.position.y-mouth.scale.y*.49;
    teeth.visible=jaw>.30||happy>.52;teeth.scale.x=mouth.scale.x*.71;
    corners.forEach((o,i)=>{const s=i?1:-1;o.position.x=s*mouth.scale.x*.49;o.position.y=mouth.position.y+.014*happy;o.rotation.z=s*(.13+happy*.47);});
  }
  return {update,state:()=>expression};
}

export function costume(parent,{tone,variant,inside=false}){
  const center=inside?-.025:.09, hem=inside?-.19:-.13;
  const seam=tinted(tone,"#242629",.37),lining=tinted(tone,"#e5c694",.48),gold=variant%2?"#b5a178":"#97865f";
  const parts=[];
  for(const s of [-1,1]){
    parts.push([seam,s*.072,center+.085,.145,.039,.19,.028,s*.46,-.08],
      [lining,s*.060,center+.11,.159,.015,.132,.017,s*.50],
      [seam,s*.137,hem+.047,.145,.093,.037,.023,-s*.13],
      [gold,s*.123,hem+.055,.158,.044,.006,.009,-s*.12]);
  }
  for(let i=0;i<4;i++)parts.push([gold,.003,hem+.035+i*.057,.168,.018,.019,.013]);
  if(variant%3===0){
    for(const s of [-1,1])parts.push([lining,s*.116,center+.169,.102,.139,.060,.127,s*.20]);
  }else if(variant%3===1){
    parts.push([lining,-.085,center+.116,.155,.077,.086,.027,.28],[gold,-.103,center+.124,.172,.035,.044,.018,.26]);
  }else{
    parts.push([seam,.041,center+.016,.158,.046,.301,.031,-.56],[gold,.096,center+.082,.178,.049,.046,.018,-.56]);
  }
  return detailParts(parent,parts);
}
