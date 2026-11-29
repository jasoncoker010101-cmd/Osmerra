export function isActive(r,era){
  return (r.from??0)<=era&&!(r.off??[]).includes(era);
}

// 30 m southwest–northeast triangle sampling, shared with the local 3D surface.
export function patchBed(patch,e,n){
  const {center,cell,size,beds}=patch,width=size+1,half=cell*size/2;
  const gx=(e-center[0]+half)/cell,gy=(n-center[1]+half)/cell;
  if(gx<0||gy<0||gx>size||gy>size)return null;
  const i=Math.min(size-1,Math.floor(gx)),j=Math.min(size-1,Math.floor(gy));
  const a=gx-i,b=gy-j,p=j*width+i;
  return a>=b?beds[p]*(1-a)+beds[p+1]*(a-b)+beds[p+width+1]*b:beds[p]*(1-b)+beds[p+width]*(b-a)+beds[p+width+1]*a;
}
