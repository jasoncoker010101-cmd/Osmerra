import * as THREE from "three";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";

const stage=document.querySelector("#terrain-stage"),canvas=document.querySelector("#osmerra-terrain");
const loading=document.querySelector("#terrain-loading"),error=document.querySelector("#terrain-error");
if(stage&&canvas){
 try{
  const scene=new THREE.Scene();scene.background=new THREE.Color("#10283a");scene.fog=new THREE.Fog("#10283a",18,42);
  const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(12,12,15);
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.065;controls.minDistance=7;controls.maxDistance=32;controls.maxPolarAngle=Math.PI*.48;controls.target.set(0,.2,0);
  scene.add(new THREE.HemisphereLight("#d8e7e5","#263323",2.1));
  const sun=new THREE.DirectionalLight("#ffe0b1",3.1);sun.position.set(-8,15,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
  const fill=new THREE.DirectionalLight("#6fa6bd",1.2);fill.position.set(8,5,-10);scene.add(fill);
  const ocean=new THREE.Mesh(new THREE.PlaneGeometry(32,24),new THREE.MeshStandardMaterial({color:"#12374a",roughness:.42,metalness:.12}));ocean.rotation.x=-Math.PI/2;ocean.position.y=-.24;ocean.receiveShadow=true;scene.add(ocean);
  const outline=[[-9,-4],[-8,-1],[-9,2],[-7,5],[-4,5.4],[-2,6.1],[1,5.4],[3,6],[5.7,4.9],[8,3.6],[9,1],[8.4,-1],[9,-3],[7,-5],[4.5,-6],[1.5,-5.8],[-1,-6.2],[-4,-5.2],[-6.6,-4.5]];
  const innerSea=[[-1.4,1.5],[-.5,2.9],[1.3,2.8],[2.5,1.5],[2.3,-.2],[1.1,-1.1],[-.6,-.6],[-1.5,.5]];
  const easternGulf=[[4.7,-2.3],[5.5,-1.2],[7.2,-1.1],[8.0,-2.0],[7.5,-3.5],[6.2,-4.0],[5.0,-3.5]];
  const narrowsChannel=[[2.0,-.1],[2.9,-.5],[3.7,-1.1],[4.8,-2.2],[5.1,-2.8],[4.4,-3.0],[3.9,-2.1],[3.1,-1.5],[2.3,-.8]];
  function inPoly(poly,x,z){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>z)!==(b[1]>z))&&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;}
  function inside(x,z){return inPoly(outline,x,z)&&!inPoly(innerSea,x,z)&&!inPoly(easternGulf,x,z)&&!inPoly(narrowsChannel,x,z);}
  const peaks=[[-4.4,1.7,1.2,2.5],[-2.5,3.1,1.5,2.1],[.3,3.8,1.25,2.6],[3.5,2.6,1.7,2.2],[5.5,-1.1,1.4,2.1],[-2.5,-2.8,1.1,1.5],[1.2,-3.4,1.3,1.7]];
  function heightAt(x,z){let h=.13*Math.sin(x*.85+z*.28)+.12*Math.cos(z*.8-x*.3);for(const [px,pz,s,a] of peaks){const d=((x-px)**2+(z-pz)**2)/(s*s);h+=a*Math.exp(-d*1.3);}h+=.16*Math.sin(x*2.3+z*1.4)*Math.cos(z*1.9-x*.7);return Math.max(.05,h*.74);}
  const nx=150,nz=110,verts=[],reliefColors=[],heightColors=[],indices=[];
  const low=new THREE.Color("#657c54"),mid=new THREE.Color("#9b9a70"),high=new THREE.Color("#d6cdb1"),deep=new THREE.Color("#526f8b"),peak=new THREE.Color("#f0e6d0");
  for(let iz=0;iz<=nz;iz++)for(let ix=0;ix<=nx;ix++){
   const x=-9.5+19*ix/nx,z=-6.5+13*iz/nz,h=inside(x,z)?heightAt(x,z):0;verts.push(x,h,z);
   const t=THREE.MathUtils.clamp((h-.12)/2.1,0,1),c=t<.58?low.clone().lerp(mid,t/.58):mid.clone().lerp(high,(t-.58)/.42),hc=deep.clone().lerp(peak,t);
   reliefColors.push(c.r,c.g,c.b);heightColors.push(hc.r,hc.g,hc.b);
  }
  for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){const a=iz*(nx+1)+ix,b=a+1,c=a+nx+1,d=c+1,cx=-9.5+19*(ix+.5)/nx,cz=-6.5+13*(iz+.5)/nz;if(inside(cx,cz))indices.push(a,c,b,b,c,d);}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geometry.setAttribute("color",new THREE.Float32BufferAttribute(reliefColors,3));geometry.setAttribute("reliefColor",new THREE.Float32BufferAttribute(reliefColors,3));geometry.setAttribute("heightColor",new THREE.Float32BufferAttribute(heightColors,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,side:THREE.DoubleSide});const terrain=new THREE.Mesh(geometry,material);terrain.castShadow=true;terrain.receiveShadow=true;scene.add(terrain);
  const edges=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,38),new THREE.LineBasicMaterial({color:"#d7c69d",transparent:true,opacity:.11}));edges.position.y=.012;scene.add(edges);
  for(const shore of [outline,innerSea,easternGulf,narrowsChannel]){const coastPts=shore.map(([x,z])=>new THREE.Vector3(x,.035,z));coastPts.push(coastPts[0]);const coastGeo=new THREE.BufferGeometry().setFromPoints(coastPts);scene.add(new THREE.Line(coastGeo,new THREE.LineBasicMaterial({color:"#e5d5ac",transparent:true,opacity:.9})));}
  const grid=new THREE.GridHelper(28,28,"#55717a","#294b5a");grid.position.y=-.23;grid.material.transparent=true;grid.material.opacity=.2;scene.add(grid);
  const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};new ResizeObserver(resize).observe(stage);resize();
  document.querySelectorAll("[data-terrain-view]").forEach(btn=>btn.addEventListener("click",()=>{const mode=btn.dataset.terrainView;document.querySelectorAll("[data-terrain-view]").forEach(b=>{const active=b===btn;b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));});terrain.material.wireframe=mode==="wire";geometry.setAttribute("color",mode==="height"?geometry.getAttribute("heightColor"):geometry.getAttribute("reliefColor"));edges.visible=mode!=="wire";}));
  document.querySelector("#terrain-reset")?.addEventListener("click",()=>{camera.position.set(12,12,15);controls.target.set(0,.2,0);controls.update();});
  loading.hidden=true;let frame;const animate=()=>{frame=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);};animate();
  window.addEventListener("pagehide",()=>{cancelAnimationFrame(frame);renderer.dispose();geometry.dispose();material.dispose();});
 }catch(e){loading.hidden=true;error.hidden=false;console.error("Osmerra terrain initialization failed",e);}
}
