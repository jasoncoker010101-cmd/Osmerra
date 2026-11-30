/* One signed metric candidate bed feeds the analytical grid, print plates and Blender. */
const fs = require("node:fs");
const { PNG } = require("pngjs");
const plate = require("../geography/candidate-plate.json");
const profile = require("../geography/physical-profile.json");
const {drain}=require("./lib/drainage.js");
const [xmin, ymin, xmax, ymax] = plate.bounds;
const {horizontalMetersPerUnit:hm,verticalMetersPerRenderUnit:vm}=profile.frame;
function smooth(poly) {
  return poly.flatMap((p, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], b = poly[(i + 1) % poly.length], c = poly[(i + 2) % poly.length];
    return Array.from({length: 8}, (_, j) => p.map((v, k) => {
      const t = j / 8;
      return .5 *((2*v) + (b[k]-a[k])*t + (2*a[k]-5*v+4*b[k]-c[k])*t*t + (3*v-a[k]-3*b[k]+c[k])*t*t*t);
    }));
  });
}
const outline = smooth(plate.outline), inlandWater = smooth(plate.inlandWater);
function signed(poly, x, y) {
  let inside = false, d2 = Infinity;
  for (let i=0,j=poly.length-1;i<poly.length;j=i++) {
    const [a,b] = poly[j], [c,d] = poly[i], dx = c-a, dy = d-b;
    const t = Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
    d2 = Math.min(d2,(x-a-t*dx)**2+(y-b-t*dy)**2);
    if ((b>y)!==(d>y) && x < a + (y-b)*dx/dy) inside = !inside;
  }
  return Math.sqrt(d2)*(inside ? 1 : -1);
}
function height(x,y,coast) {
  const hash=(i,j)=>{const n=Math.sin(i*127.1+j*311.7)*43758.5453;return (n-Math.floor(n))*2-1;};
  const noise=(u,v)=>{
    const i=Math.floor(u),j=Math.floor(v);
    const ease=t=>t*t*(3-2*t),a=ease(u-i),b=ease(v-j);
    return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;
  };
  const wrinkle=.68*noise(x*3.7,y*3.7)+.32*noise(x*8.7,y*8.7);
  const shape=(cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
  let h = .13 + .065*Math.sin(x*1.1+y*.7) + .045*Math.cos(y*1.61-x*.5) + .03*wrinkle;
  h += .30*shape(-9,3.2,5.8,3.8)+.37*shape(5.4,5.4,2.6,2.0)
    -.09*shape(7.25,-4.83,1.5,1.35)-.06*shape(-9,-2.2,3,1.15);
  for (const [cx,cy,l,w,a,amp] of plate.ridges) {
    const dx=x-cx, dy=y-cy, u=dx*Math.cos(a)+dy*Math.sin(a), v=-dx*Math.sin(a)+dy*Math.cos(a);
    const spine = v + .27*noise(u*1.8+a,7+a) + .09*noise(u*6.3,11+a);
    const peak = .84+.22*noise(u*4.7,3+a)+.09*Math.cos(u*10.7+a);
    const valley = .88+.18*noise(u*6.4-spine*3.3,spine*3.8+a);
    h += amp*Math.exp(-(Math.abs(u/l)**2.4) - Math.abs(spine/w)**1.6)*peak*valley;
  }
  return Math.max(.018,h)*Math.min(1,Math.max(0,coast)/.59)**.63;
}
const [nx,ny]=profile.frame.gridIntervals, stride=nx+1;
const values=[], depths=[], water=[], metricZ=[];
const sector=(x,y)=>y<plate.waterSectors.gulfMaxNorth?3
  :y>=plate.waterSectors.seaMinNorth||x<plate.waterSectors.seaWestAtConnector?2:4;
function oceanBed(d,x,y){
  const continentalShelf=1-Math.exp(-d/.63), abyss=1-Math.exp(-d/1.56);
  return -profile.bathymetry.oceanDepthM*(.06*continentalShelf+.94*abyss**2)
    *(1+.055*Math.sin(1.7*x+.9*y));
}
function inlandBed(d,x,y){
  const {innerSeaDepthM,gulfDepthM,connectorDepthM}=profile.bathymetry;
  const ramp=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  const seaWeight=ramp((y+1.65)/.7)*ramp(Math.max((y+.17)/1.1,(2.95-x)/.90));
  const gulfWeight=ramp((-y-1.55)/1.45);
  const depth=connectorDepthM+seaWeight*(innerSeaDepthM-connectorDepthM)+gulfWeight*(gulfDepthM-connectorDepthM);
  return -depth*(1-Math.exp(-d/.63))*(1+.10*Math.cos(.9*x-1.1*y));
}
for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
  const x=xmin+(xmax-xmin)*i/nx,y=ymin+(ymax-ymin)*j/ny, outer=signed(outline,x,y), inner=signed(inlandWater,x,y);
  const coast=Math.min(outer,-inner);
  const zone=coast>0?0:inner>0?sector(x,y):x>8?1:5;
  depths.push(coast);
  water.push(zone);
  const z=coast>0?height(x,y,coast)*vm:inner>0?inlandBed(-coast,x,y):oceanBed(-coast,x,y);
  const quantized=Math.sign(z|| (zone?-1:1))*Math.max(1,Math.round(Math.abs(z)*10))*.1;
  metricZ.push(quantized);values.push(+(quantized/vm).toFixed(5));
}
const hydro=drain(metricZ,water,stride,ny+1,(xmax-xmin)*hm/nx,(ymax-ymin)*hm/ny);
const mix=(c,d,t)=>c.map((v,k)=>v+(d[k]-v)*Math.max(0,Math.min(1,t)));
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function writePlate(mode, width=1380, height=903) {
  const flat=mode==="flat";
  const image = new PNG({width,height});
  for(let j=0;j<image.height;j++) for(let i=0;i<image.width;i++){
    const u=i/(image.width-1)*nx,v=(1-j/(image.height-1))*ny;
    const x=Math.min(nx-1,Math.floor(u)),y=Math.min(ny-1,Math.floor(v)), idx=y*stride+x;
    const a=u-x,b=v-y;
    const sample = data => a>=b?data[idx]*(1-a)+data[idx+1]*(a-b)+data[idx+stride+1]*b
      :data[idx]*(1-b)+data[idx+stride]*(b-a)+data[idx+stride+1]*a;
    const d=sample(depths),h=sample(values), at=Math.round(v)*stride+Math.round(u);
    const hx=(values[Math.min(at+1, values.length-1)]-values[Math.max(at-1,0)])*8;
    const hy=(values[Math.min(at+stride,values.length-1)]-values[Math.max(at-stride,0)])*8;
    const texture = ((i*73+j*131+(i^j)*19)%37-18)*.22;
    const grid=(i%115<1 || j%113<1) ? 4 : 0;
    const shelf = Math.exp(-Math.abs(d)*2.9);
    const wave = Math.abs(d+.09) < .025 || Math.abs(d+.25)<.014 ? 3 : 0;
    let color = water[at]>=2&&water[at]<=4 ? [29,67,72] : [24,47,57];
    color = mix(color,[65,105,101],shelf*.66);
    if(h>0) {
      color=flat ? [173,163,124] : (h<.47 ? mix([182,173,122],[109,128,97],h/.47) : mix([109,128,97],[219,205,172],(h-.47)/1.12));
      color=mix(color,[211,187,133],shelf*.78);
      const shade = flat ? 0 : clamp((hx-hy)*46,-71,52) - (h>.12 && (h*8)%1<.075 ? 8 : 0);
      color=color.map(c=>c+shade);
    }
    if(mode==="bathymetry"){
      color=h>0?mix([195,178,136],[112,130,102],h/.9)
        :mix(mix([109,159,147],[34,95,108],-h*vm/500),[12,29,64],-h*vm/4300);
      if(h<0&&(-h*vm/250)%1<.10)color=color.map(c=>c+11);
    }
    if(mode==="drainage"&&h>0){
      const colors={1:[100,159,169],2:[153,177,115],3:[210,161,107],4:[188,151,177],5:[156,163,178]};
      color=colors[hydro.receiving[at]]||[200,182,130];
      color=mix(color,[36,54,46],Math.min(.34,Math.max(0,h*.13)));
    }
    // Highlight a raster-width band around the shared bed's actual zero contour.
    if(Math.abs(h)<Math.min(.021,Math.hypot(hx,hy)*.029)) color=[216,193,143];
    const p=(j*image.width+i)*4;
    for(let k=0;k<3;k++) image.data[p+k]=clamp(color[k]+texture+grid+wave,0,255);
    image.data[p+3]=255;
  }
  return PNG.sync.write(image);
}
fs.mkdirSync("_site/assets/maps",{recursive:true});
for(const [file,mode] of [["relief","relief"],["plan","flat"],["bathymetry","bathymetry"],["drainage","drainage"]]){
  fs.writeFileSync(`_site/assets/maps/candidate-${file}.png`,writePlate(mode));
}
const field={id:plate.id,status:"PROPOSAL",bounds:plate.bounds,nx,ny,values,...profile.frame};
fs.writeFileSync("_site/assets/maps/heightfield.json",JSON.stringify(field));
// A small, vertically exaggerated exhibit derived from the same proposal as the
// Map Room. The exhibit neither assigns locations nor extends the candidate bounds.
const exhibitWidth=49,exhibitHeight=33;
const exhibitSamples=Array.from({length:exhibitWidth*exhibitHeight},(_,i)=>{
  const x=Math.round((i%exhibitWidth)*nx/(exhibitWidth-1));
  const y=Math.round((1-Math.floor(i/exhibitWidth)/(exhibitHeight-1))*ny);
  return Math.round(Math.max(0,values[y*stride+x])*100);
});
fs.mkdirSync("_site/assets/library",{recursive:true});
fs.writeFileSync("_site/assets/library/candidate-exhibit.png",writePlate("relief",414,271));
fs.writeFileSync("_site/assets/library/candidate-exhibit.json",JSON.stringify({
  id:field.id,status:field.status,width:exhibitWidth,height:exhibitHeight,samples:exhibitSamples
}));
require("./lib/foundation-export.js").write({field,plate,profile,water,hydro});
fs.mkdirSync("_site/assets/fonts",{recursive:true});
for(const [from,to] of [
  ["@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2","cormorant.woff2"],
  ["@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2","source-sans.woff2"],
  ["@fontsource/cormorant-garamond/LICENSE","cormorant-LICENSE"],
  ["@fontsource-variable/source-sans-3/LICENSE","source-sans-LICENSE"]
])fs.copyFileSync(`node_modules/${from}`,`_site/assets/fonts/${to}`);
fs.mkdirSync("_site/assets/three",{recursive:true});
for(const [from,to] of [["build/three.module.js","three.module.js"],["examples/jsm/controls/OrbitControls.js","OrbitControls.js"],["examples/jsm/loaders/GLTFLoader.js","GLTFLoader.js"],["examples/jsm/libs/meshopt_decoder.module.js","libs/meshopt_decoder.module.js"],["examples/jsm/utils/SkeletonUtils.js","utils/SkeletonUtils.js"],["examples/jsm/utils/BufferGeometryUtils.js","utils/BufferGeometryUtils.js"],["LICENSE","LICENSE"]]){
  fs.mkdirSync(require("node:path").dirname(`_site/assets/three/${to}`),{recursive:true});
  let src=fs.readFileSync(`node_modules/three/${from}`,"utf8");
  if(to==="GLTFLoader.js")src=src.replace("../utils/BufferGeometryUtils.js","./utils/BufferGeometryUtils.js");
  fs.writeFileSync(`_site/assets/three/${to}`,src);
}
// Continuity smoke test on the sampled geometry; never claims spatial verification.
const at=([x,y])=>Math.round((y-ymin)/(ymax-ymin)*ny)*stride+Math.round((x-xmin)/(xmax-xmin)*nx);
function component(start, eligible) {
  const seen=new Set([start]), queue=[start];
  for(let i=0;i<queue.length;i++){
    const p=queue[i], x=p%stride;
    for(const q of [x>0?p-1:-1,x<nx?p+1:-1,p-stride,p+stride]){
      if(q>=0&&q<values.length&&!seen.has(q)&&eligible(q)){seen.add(q);queue.push(q);}
    }
  }
  return seen;
}
const {innerSeaAnchor,narrowsAnchor,gulfAnchor}=plate.waterSectors;
const inland=component(at(innerSeaAnchor),p=>depths[p]<=0);
if (!inland.has(at(gulfAnchor)) || !inland.has(at(narrowsAnchor)) || inland.has(0)) throw Error("Candidate inland waters fail topology smoke test");
const land=component(at([-9.4,2.05]),p=>depths[p]>0);
if(land.size!==depths.filter(d=>d>0).length) throw Error("Candidate mainland mask is not connected");
const peaks=plate.ridges.slice(-3).map(([x,y])=>at([x,y]));
for(const peak of peaks){
  if(values[peak]<.62)throw Error("A candidate southern peak is missing");
  if(peaks.some(other=>other!==peak&&component(peak,p=>values[p]>=.62).has(other)))throw Error("Candidate southern crests joined at the illustrative threshold");
}
console.log(`Candidate plate: ${plate.id}; mainland connected, inland waters joined and enclosed, southern crests separate at visual threshold.`);
