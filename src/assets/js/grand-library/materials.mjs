import * as T from "three";
export function rng(seed=1776) {
  return () => { seed = (Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; };
}
export function painted(w,h,draw) {
  const c=document.createElement("canvas"); c.width=w; c.height=h;
  const ctx=c.getContext("2d"); draw(ctx,w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
const texture = (grain,seed) => painted(128,128,(g,w,h)=>{
  const rand=rng(seed), im=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,v= grain ? 214+13*Math.sin(x*1.4+Math.sin(y/33+x/28)*2)+8*Math.sin(x*.25+y*.021)+rand()*12
      : 224+8*Math.sin(x*.16+y*.25)+5*Math.sin(x*.06-y*.07)+rand()*19;
    im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;
  } g.putImageData(im,0,0);
});
export function makeMaterials(){
  const grain=texture(true,8), stone=texture(false,2);
  const palette=new Map();
  const mat=(color,options={})=>{
    if(options.map)return new T.MeshStandardMaterial({color,roughness:.75,...options});
    const k=JSON.stringify([color,options]);
    if(!palette.has(k))palette.set(k,new T.MeshStandardMaterial({color,roughness:.75,...options}));
    return palette.get(k);
  };
  const oak=mat("#583120",{map:grain}), edge=mat("#854e2d",{map:grain}), dark=mat("#2c1c19",{map:grain}), walnut=mat("#694128",{map:grain});
  const cream=mat("#c6ad86",{map:stone}), trim=mat("#e4cca1",{map:stone}), block=mat("#b49977",{map:stone});
  const brass=mat("#c59952",{metalness:.44,roughness:.39}), blackBrass=mat("#533b27",{metalness:.35});
  const paper=mat("#e0c6a0",{map:stone}), glass=mat("#a9c5b4",{transparent:true,opacity:.20,depthWrite:false,roughness:.19, metalness:.12});
  const tiles=["#bda486","#aa927b","#cbb396","#a78c76","#d1b99d","#bb9f83"].map(c=>mat(c,{map:stone}));
  const books=["#532b31","#6f3b2d","#314337","#294456","#786950","#876747","#443136","#966f50","#bda17a","#324a46"].map(color=>new T.Color(color));
  const book=mat("#ffffff",{map:grain});
  const light=new T.MeshBasicMaterial({color:"#ffe2a8"});
  const window=new T.MeshBasicMaterial({color:"#efcc8a",side:T.DoubleSide});
  const carpet=painted(512,512,(g,w,h)=>{
    g.fillStyle="#492e33";g.fillRect(0,0,w,h); const r=rng(56);
    for(let j=0;j<12000;j++){g.fillStyle=j%2?"#ffffff0b":"#00000020";g.fillRect(r()*w,r()*h,1+r()*3,1);}
    [12,19,34,43,60].forEach((b,i)=>{g.strokeStyle=i%2?"#b6965d":"#705449";g.lineWidth=i===2?8:2;g.strokeRect(b,b,w-2*b,h-2*b);});
    for(let a=0;a<4;a++){g.save();g.translate(w/2,h/2);g.rotate(a*Math.PI/2);for(let i=-7;i<=7;i++){
      const x=i*29;g.strokeStyle="#cda66b";g.beginPath();g.moveTo(x-5,222);g.lineTo(x,212);g.lineTo(x+5,222);g.lineTo(x,229);g.closePath();g.stroke();
    }g.restore();}
    for(let i=0;i<36;i++){g.save();g.translate(w/2,h/2);g.rotate(i*Math.PI/18);g.strokeStyle=i%3===0?"#bd9b62":"#82675e";g.beginPath();g.moveTo(0,43);g.quadraticCurveTo(43,83,0,169);g.quadraticCurveTo(-43,83,0,43);g.stroke();g.restore();}
    [56,104,148,175].forEach(r=>{g.beginPath();g.arc(w/2,h/2,r,0,7);g.strokeStyle="#bd9b62";g.lineWidth=2;g.stroke();});
  });
  return {mat,oak,edge,dark,walnut,cream,trim,block,brass,blackBrass,paper,glass,tiles,books,book,light,window,
    carpet:mat("#ffffff",{map:carpet,roughness:1}), iron:mat("#322d27",{metalness:.46})};
}
