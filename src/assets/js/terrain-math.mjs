// Shared engineering grid. Arrays are south-to-north; PNG and pointer V run down.
export function frame(field) {
  const [west,south,east,north]=field.bounds;
  const horizontal=field.horizontalMetersPerUnit, vertical=field.verticalMetersPerRenderUnit;
  const dx=(east-west)*horizontal/field.nx, dy=(north-south)*horizontal/field.ny;
  const uvToEN=(u,v)=>[(west+u*(east-west))*horizontal,(north-v*(north-south))*horizontal];
  const enToUV=(e,n)=>[(e/horizontal-west)/(east-west),(north-n/horizontal)/(north-south)];
  const enToGrid=(e,n)=>[(e/horizontal-west)*field.nx/(east-west),(n/horizontal-south)*field.ny/(north-south)];
  const gridToEN=(i,j)=>[west*horizontal+i*dx,south*horizontal+j*dy];
  const enToGLTF=(e,n,z)=>[e/horizontal,z/vertical,-n/horizontal];
  const gltfToEN=(x,y,z)=>[x*horizontal,-z*horizontal,y*vertical];
  return {dx,dy,vertical,horizontal,enToUV,uvToEN,enToGrid,gridToEN,enToGLTF,gltfToEN};
}

// The same southwest–northeast triangle diagonal as Blender.
export function bedAt(field,e,n,f=frame(field)) {
  const [gx,gy]=f.enToGrid(e,n);
  if(gx< -1e-8||gx>field.nx+1e-8||gy< -1e-8||gy>field.ny+1e-8)return null;
  const u=Math.max(0,Math.min(field.nx,gx)),v=Math.max(0,Math.min(field.ny,gy));
  const x=Math.min(field.nx-1,Math.floor(u)),y=Math.min(field.ny-1,Math.floor(v));
  const a=u-x,b=v-y,s=field.nx+1,k=y*s+x,z=field.values;
  return f.vertical*(a>=b ? z[k]*(1-a)+z[k+1]*(a-b)+z[k+s+1]*b : z[k]*(1-b)+z[k+s]*(b-a)+z[k+s+1]*a);
}

export function terrainAt(field,e,n,f=frame(field)) {
  const z=bedAt(field,e,n,f);
  if(z===null)return null;
  const w=bedAt(field,e-f.dx,n,f), E=bedAt(field,e+f.dx,n,f);
  const s=bedAt(field,e,n-f.dy,f), N=bedAt(field,e,n+f.dy,f);
  if([w,E,s,N].some(x=>x===null))return {z,gradient:null,slopeDeg:null,aspectDeg:null,curvature:null};
  const gx=(E-w)/(2*f.dx),gy=(N-s)/(2*f.dy),g=Math.hypot(gx,gy);
  return {z,gradient:[gx,gy],slopeDeg:Math.atan(g)*180/Math.PI,
    aspectDeg:g>1e-12?(Math.atan2(-gx,-gy)*180/Math.PI+360)%360:null,
    curvature:(E-2*z+w)/f.dx**2+(N-2*z+s)/f.dy**2};
}

export function profile(field,A,B,f=frame(field)) {
  const a=f.enToGrid(...A), b=f.enToGrid(...B);
  if(bedAt(field,...A,f)===null||bedAt(field,...B,f)===null)return null;
  const horizontalM=Math.hypot(B[0]-A[0],B[1]-A[1]);
  const ts=[0,1];
  // A piecewise-linear DEM segment changes gradient on integer x, y or (x-y).
  for(const [p,q] of [[a[0],b[0]],[a[1],b[1]],[a[0]-a[1],b[0]-b[1]]]){
    if(Math.abs(p-q)<1e-12)continue;
    for(let i=Math.floor(Math.min(p,q))+1;i<Math.max(p,q);i++)ts.push((i-p)/(q-p));
  }
  ts.sort((p,q)=>p-q);
  const points=ts.filter((t,i)=>!i||t-ts[i-1]>1e-10).map(t=>({
    m:t*horizontalM,z:bedAt(field,A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,f)
  }));
  let surfaceM=0, reliefM=0,troughDepthM=0;
  const first=points[0].z,last=points.at(-1).z;
  for(let i=0;i<points.length;i++){
    if(i)surfaceM+=Math.hypot(points[i].m-points[i-1].m,points[i].z-points[i-1].z);
    const chord=horizontalM?first+(last-first)*points[i].m/horizontalM:first;
    troughDepthM=Math.max(troughDepthM,chord-points[i].z);
  }
  reliefM=Math.max(...points.map(p=>p.z))-Math.min(...points.map(p=>p.z));
  return {horizontalM,surfaceM,reliefM,troughDepthM,points};
}

export function scaleBar(widthPx,extentM,targetPx=110) {
  const ideal=targetPx*extentM/widthPx,decade=10**Math.floor(Math.log10(ideal));
  const meters=decade*([5,2,1].find(x=>x*decade<=ideal)||1);
  return {meters,pixels:meters*widthPx/extentM};
}

export function encodePoint([e,n]) {
  const out=new URLSearchParams();
  out.set("e",String(Math.round(e)));out.set("n",String(Math.round(n)));
  return out.toString();
}
