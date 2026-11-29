// Reference patch solver: first-order finite volumes with hydrostatic
// reconstruction, Rusanov flux and reflective walls. SI units throughout.
// This module is a benchmark, not a configured Osmerra ocean.
function step(grid,{gravity,dt,sourceMps}){
  const {width,height,dx,dy,bed,h,hu,hv}=grid,n=width*height;
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1
    || ![gravity,dt,dx,dy].every(x=>Number.isFinite(x)&&x>0)
    || [bed,h,hu,hv].some(a=>a.length!==n)||sourceMps&&sourceMps.length!==n)throw Error("Invalid patch configuration");
  const eps=1e-10,halfG=gravity/2;
  let maxX=0,maxY=0;
  for(let i=0;i<n;i++){
    if(![bed[i],h[i],hu[i],hv[i]].every(Number.isFinite)||h[i]<0||(h[i]<=eps&&(hu[i]||hv[i])))throw Error("Invalid patch state");
    const c=Math.sqrt(gravity*h[i]);
    maxX=Math.max(maxX,c+(h[i]>eps?Math.abs(hu[i]/h[i]):0));
    maxY=Math.max(maxY,c+(h[i]>eps?Math.abs(hv[i]/h[i]):0));
  }
  const cfl=dt*(maxX/dx+maxY/dy);
  if(cfl>.45)throw Error(`CFL limit exceeded: ${cfl}`);
  const H=Float64Array.from(h),U=Float64Array.from(hu),V=Float64Array.from(hv);
  // i is to the left/bottom, j to the right/top. A missing cell is a wall.
  function face(i,j,axis){
    const [m,t]=axis?[hv,hu]:[hu,hv];
    const a=i<0?j:i,b=j<0?i:j,top=Math.max(bed[a],bed[b]);
    const hl=Math.max(0,h[a]+bed[a]-top),hr=Math.max(0,h[b]+bed[b]-top);
    const ul=h[a]>eps?(i<0?-1:1)*m[a]/h[a]:0,ur=h[b]>eps?(j<0?-1:1)*m[b]/h[b]:0;
    const vl=h[a]>eps?t[a]/h[a]:0,vr=h[b]>eps?t[b]/h[b]:0;
    const speed=Math.max(Math.abs(ul)+Math.sqrt(gravity*hl),Math.abs(ur)+Math.sqrt(gravity*hr));
    const fluxH=.5*(hl*ul+hr*ur-speed*(hr-hl));
    const fluxM=.5*(hl*ul*ul+hr*ur*ur+halfG*(hl*hl+hr*hr)-speed*(hr*ur-hl*ul));
    const fluxT=.5*(hl*ul*vl+hr*ur*vr-speed*(hr*vr-hl*vl));
    const [normal,tangent]=axis?[V,U]:[U,V],k=dt/(axis?dy:dx);
    if(i>=0){H[i]-=k*fluxH;normal[i]-=k*(fluxM+halfG*(h[i]**2-hl**2));tangent[i]-=k*fluxT;}
    if(j>=0){H[j]+=k*fluxH;normal[j]+=k*(fluxM+halfG*(h[j]**2-hr**2));tangent[j]+=k*fluxT;}
  }
  for(let y=0;y<height;y++){
    const p=y*width;face(-1,p,0);
    for(let x=0;x<width-1;x++)face(p+x,p+x+1,0);
    face(p+width-1,-1,0);
  }
  for(let x=0;x<width;x++){
    face(-1,x,1);
    for(let y=0;y<height-1;y++)face(y*width+x,(y+1)*width+x,1);
    face((height-1)*width+x,-1,1);
  }
  let before=0,after=0,source=0;
  for(let i=0;i<n;i++){
    const add=(sourceMps?sourceMps[i]:0)*dt;
    if(!Number.isFinite(add)||H[i]+add< -eps)throw Error("Negative depth: reduce timestep or limit source withdrawal");
    // Added water has zero momentum. Removal carries the local water's momentum.
    if(add<0&&H[i]>eps){const keep=Math.max(0,1+add/H[i]);U[i]*=keep;V[i]*=keep;}
    H[i]=Math.max(0,H[i]+add);
    if(H[i]<=eps)U[i]=V[i]=0;
    before+=h[i];after+=H[i];source+=add;
  }
  const area=dx*dy;
  const residualM3=(after-before-source)*area;
  if(Math.abs(residualM3)>Math.max(1e-8,before*area*1e-11,Math.abs(source)*area*1e-11))throw Error("Patch violates water volume balance");
  return {...grid,h:H,hu:U,hv:V,ledger:{beforeM3:before*area,afterM3:after*area,sourceM3:source*area,residualM3,cfl}};
}
module.exports={step};
