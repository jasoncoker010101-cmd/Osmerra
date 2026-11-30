import {contains} from "./ground-footprints.mjs";
import {vestibuleEnd} from "./plan.mjs";
// Presentation space only. These local coordinates are not Osmerra geography.
export const fence = {west:-36,east:36,north:-27,south:48};
export const bounds = {west:-72,east:72,north:-48,south:111};
export const paths = [
  [0,18.5,0,46,5.8],[0,46,0,62,6.8],[0,62,2,80,7.4],[2,80,-3,110,6.4],
  [-35,31,35,31,3.3],[-27,31,-27,-20,2.7],[-27,-20,27,-20,2.7],[27,-20,27,31,2.7],
  [-17,21,17,21,2.8],[-17,21,-22,31,2.3],[17,21,22,31,2.3],[0,40,22,40,2.6],
  [22,40,27,31,2.6],[-27,31,-21,41,2.6],[-21,41,0,41,2.6],
  [27,31,51,31,3.3],[51,31,51,60,3.7],[51,60,1,62,4.3],
  [-62,60,-32,58,4.5],[-32,58,1,62,4.8],[-30,59,-31,94,4.1],
  [-31,94,-2,96,4.8],[-2,96,39,95,4.4],[39,95,48,76,4.3],[48,76,51,60,4.6],
  [-31,78,2,80,4.5],[2,80,48,76,4.7]
];
export const square = {x:13,z:72,w:21,d:14};
export const bakehouse = {x:-10.8,z:68,w:7.7,d:7.7};
export const repairShop = {x:28.3,z:68.9,w:7.8,d:6.4};
export const repairAnvil = {x:27.6,z:65.02};
export function segmentDistance(x,z,ax,az,bx,bz){
  const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-ax-dx*t,z-az-dz*t);
}
const clamp=(n)=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
export function pathDistance(x,z){
  let result=Infinity;
  for(const [ax,az,bx,bz,w] of paths)result=Math.min(result,segmentDistance(x,z,ax,az,bx,bz)-w/2);
  return Math.min(result,Math.max(Math.abs(x-square.x)-square.w/2,Math.abs(z-square.z)-square.d/2));
}
export function ground(x,z){
  const shell=Math.max(Math.abs(x)-19,Math.abs(z)-16);
  const vestibule=Math.max(Math.abs(x)-2.2,Math.abs(z-17)-2.5);
  const grade=smooth(Math.min(shell,vestibule)/5);
  const shape=.35*Math.sin(x*.165)*Math.cos(z*.115)+.24*Math.cos(x*.093+z*.151)
    +.48*Math.sin(z*.075-.8)*Math.sin(x*.059+.6);
  const verge=smooth(Math.max(Math.abs(x)-52,Math.abs(z-32)-72)/29);
  const bakery=Math.max(Math.abs(x-bakehouse.x)-bakehouse.w/2,Math.abs(z-bakehouse.z)-bakehouse.d/2);
  const rough=grade*(shape*(.37+.63*smooth((pathDistance(x,z)+1.4)/3.5))+verge*3.4);
  return rough*smooth((bakery+.18)/1.65);
}
export const inVestibule=(x,z)=>z>14.58&&z<=vestibuleEnd&&Math.abs(x)<=1.25;
export const isOutside=(x,z)=>z>vestibuleEnd||z< -15.45||Math.abs(x)>18.55||(!inVestibule(x,z)&&z>15.43);
export const gardenZone=(x,z)=>x>fence.west&&x<fence.east&&z>fence.north&&z<fence.south;
export const outdoorZone=(x,z)=>gardenZone(x,z)?(x>5&&x<17&&z>25&&z<38?"Fountain court":z<10?"Library grounds":"Library gardens"):
  insideBakehouse(x,z)?"Bakehouse":z>64&&z<79&&x>2&&x<24?"Market square":z>=48?"Town streets":"Outer lane";
export const insideBakehouse=(x,z)=>Math.abs(x-bakehouse.x)<bakehouse.w/2&&Math.abs(z-bakehouse.z)<bakehouse.d/2;
export const surfaceAt=(x,z)=>insideBakehouse(x,z)?"wood":pathDistance(x,z)<.12?(z>48?"cobbles":"stone"):pathDistance(x,z)<.64?"dirt":"grass";
export function overlaps(x,z,y,colliders,r=.27){
  if(!Array.isArray(colliders))return colliders.overlaps(x,z,y,r);
  return colliders.some(s=>y+1.7>(s[4]??0)&&y<(s[5]??(s[4]??0)+3.1)-.005&&contains(s,x,z,r));
}
export function outdoorStep(x,z,previous,colliders){
  if(x<bounds.west||x>bounds.east||z<bounds.north||z>bounds.south||previous>1.8)return null;
  // Keep a continuous swept margin around the original library shell and its porch.
  if(Math.abs(x)<18.56&&z> -15.63&&z<15.68)return null;
  if(Math.abs(x)<2.33&&Math.abs(x)>1.25&&z>=15.1&&z<19.05)return null;
  // Match the timber wearing surface, while leaving the low exterior sill stepable.
  const y=ground(x,z)+(insideBakehouse(x,z)?.094:0);
  return Math.abs(y-previous)>.23||overlaps(x,z,y,colliders)?null:y;
}
