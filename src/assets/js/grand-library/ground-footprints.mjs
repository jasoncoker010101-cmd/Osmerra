// Shared shapes for placement, movement and sight lines. Dimensions in metres.
function point(x,z,s){
  const dx=x-s[0],dz=z-s[1],a=s[6]||0;
  if(!a)return [dx,dz];
  const c=Math.cos(a),v=Math.sin(a);
  return [dx*c-dz*v,dx*v+dz*c];
}
export function contains(s,x,z,r=0){
  const [u,v]=point(x,z,s),w=s[2]/2,d=s[3]/2;
  if(s[7]==="round")return (u/(w+r))**2+(v/(d+r))**2<1;
  if(!r)return Math.abs(u)<w&&Math.abs(v)<d;
  return Math.hypot(Math.max(0,Math.abs(u)-w),Math.max(0,Math.abs(v)-d))<r;
}
export function makeFootprints(cell=5){
  const grid=new Map(),rows=[];
  const index=n=>Math.floor(n/cell);
  function add(s){
    rows.push(s);
    const extent=Math.hypot(s[2],s[3])*.5+.08;
    for(let x=index(s[0]-extent);x<=index(s[0]+extent);x++)for(let z=index(s[1]-extent);z<=index(s[1]+extent);z++){
      const k=x+":"+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(s);
    }return s;
  }
  function candidates(x,z,r){
    if(r===0)return grid.get(index(x)+":"+index(z))??[];
    const found=new Set();
    for(let i=index(x-r);i<=index(x+r);i++)for(let j=index(z-r);j<=index(z+r);j++)for(const s of grid.get(i+":"+j)??[])found.add(s);
    return found;
  }
  function overlaps(x,z,y,r=.27,h=1.7){
    for(const s of candidates(x,z,r))if(y+h>s[4]&&y<s[5]-.005&&contains(s,x,z,r))return true;
    return false;
  }
  function masks(x,z,r=0){
    for(const s of candidates(x,z,r))if(contains(s,x,z,r))return true;
    return false;
  }
  // Ray/box or ray/elliptic-cylinder intersection in the same local frame.
  function occluded(origin,dir,length){
    const r=length*.5,x=origin.x+dir.x*r,z=origin.z+dir.z*r;
    for(const s of candidates(x,z,r)){
      const [u,v]=point(origin.x,origin.z,s),a=s[6]||0,c=Math.cos(a),si=Math.sin(a),w=s[2]/2,d=s[3]/2;
      const du=dir.x*c-dir.z*si,dv=dir.x*si+dir.z*c;
      let lo=.005,hi=length;
      const slab=(p,q,min,max)=>{
        if(Math.abs(q)<1e-7)return p>=min&&p<=max;
        const m=(min-p)/q,n=(max-p)/q;
        lo=Math.max(lo,Math.min(m,n));hi=Math.min(hi,Math.max(m,n));return hi>=lo;
      };
      if(!slab(origin.y,dir.y,s[4],s[5]))continue;
      if(s[7]!=="round"){
        if(slab(u,du,-w,w)&&slab(v,dv,-d,d))return true;
      }else{
        const A=(du/w)**2+(dv/d)**2,B=u*du/w**2+v*dv/d**2,C=(u/w)**2+(v/d)**2-1;
        const discriminant=B*B-A*C;
        if(A<1e-7?C<=0:discriminant>=0&&Math.max(lo,(-B-Math.sqrt(discriminant))/A)<=Math.min(hi,(-B+Math.sqrt(discriminant))/A))return true;
      }
    }
    return false;
  }
  return {add,rows,overlaps,masks,occluded};
}

export function gradeFeet(ground,x,z,w,d,heading=0){
  const c=Math.cos(heading),s=Math.sin(heading);
  return [[0,0],[-w/2,-d/2],[-w/2,d/2],[w/2,-d/2],[w/2,d/2]].map(([u,v])=>ground(x+u*c+v*s,z-u*s+v*c));
}
