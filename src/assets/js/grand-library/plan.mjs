// All dimensions are metres. North is negative Z.
export const landing = -12.55, stairFoot = -4.05, upperY = 4.2;
export const stairCenters = [-11.1, 11.1], stairWidth = 1.82, radius = .27;
export const spawn = { x: 0, z: 17.55, y: 0 };
export const vestibuleEnd = 18.5;
export const plan = {
  geography: { x: -17.52, z: -7.6, angle: Math.PI/2, dx: 0, dz: 2.65 },
  bestiary: { x: 17.52, z: -7.6, angle: -Math.PI/2, dx: 0, dz: 2.65 },
  history: { x: -7.5, z: -14.53, angle: 0, dx: 2.65, dz: 0 },
  peoples: { x: 4.75, z: -14.53, angle: 0, dx: 2.65, dz: 0 },
  magic: { x: -1.33, z: -14.53, angle: 0, dx: 2.65, dz: 0 },
  archives: { x: -1.33, z: -14.53, y: upperY, angle: 0, dx: 2.65, dz: 0 }
};
export function shelfPosition(section, index) {
  const p = plan[section];
  return { x:p.x+p.dx*index, z:p.z+p.dz*index, y:p.y||0, angle:p.angle };
}
const onStair = x => stairCenters.some(c => Math.abs(x-c) < stairWidth/2-radius);
export function floorAt(x,z,previous) {
  if (z <= stairFoot && z >= landing && onStair(x)) {
    const y = (stairFoot-z)/(stairFoot-landing)*upperY;
    return Math.abs(y-previous) < .23 ? y : null;
  }
  const deck = z <= landing-radius || Math.abs(x) >= 15.55+radius;
  if (previous >= upperY-.24) {
    if (deck || (z <= landing && onStair(x))) return upperY;
    return null;
  }
  if (previous > .20) return null;
  // Prevent bypassing the solid stair from the side on the ground floor.
  if (z < stairFoot-.43 && z > landing-.1 &&
      stairCenters.some(c => Math.abs(x-c) < stairWidth/2+radius)) return null;
  return 0;
}
export function canStep(x,z,previous,colliders,doorOpen) {
  if (Math.abs(x)>18-radius || z< -15+radius || z>vestibuleEnd) return null;
  if (z>14.58 && Math.abs(x)>1.52-radius) return null;
  if (!doorOpen && z>14.64 && z<15.32) return null;
  const y = floorAt(x,z,previous);
  if (y===null) return null;
  for (const [cx,cz,w,d,base=0,top=base+3.1] of colliders) {
    if (y+1.7<=base || y>=top-.005) continue;
    if (Math.abs(cx-x)<w/2+radius && Math.abs(cz-z)<d/2+radius) return null;
  }
  return y;
}
export function zoneAt(x,y,z) {
  if(y>3.9) return "Upper Archives";
  if(z>11.8) return "South entrance";
  if(z< -9.45 && Math.abs(x)<10) return x< -3.5 ? "History & Civilizations" : x>3.5 ? "Peoples & Cultures" : "Magic & Knowledge";
  if(x< -10) return "Geography & Atlas";
  if(x>10) return "The Bestiary";
  return "Central hall";
}
