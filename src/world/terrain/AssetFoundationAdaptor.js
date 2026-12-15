/** @typedef {{x:number,z:number,hx:number,hz:number,yaw?:number}} Footprint */
export function sampleFootprint({ x, z, hx, hz, yaw = 0 }, sample, spacing = 1) {
  if (!(hx > 0 && hz > 0 && spacing > 0)) throw RangeError('Invalid footprint');
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const point = (u,v) => {
    const px = x+c*u+s*v, pz = z-s*u+c*v, y = sample(px,pz);
    if (!Number.isFinite(y)) throw RangeError('Non-finite ground');
    return { x:px, z:pz, y };
  };
  const perimeter = [], center = point(0,0);
  let minY = center.y, maxY = center.y, gradient = 0;
  const nx = Math.ceil(hx*2/spacing), nz = Math.ceil(hz*2/spacing);
  for (let side = 0; side < 4; side++) {
    const count = side%2 ? nz : nx;
    for (let i=0; i<count; i++) {
      const f = i*2/count-1;
      perimeter.push(point(hx*[f,1,-f,-1][side], hz*[-1,f,1,-f][side]));
    }
  }
  for (let i=0; i<perimeter.length; i++) {
    const a = perimeter[i], b = perimeter[(i+1)%perimeter.length];
    gradient = Math.max(gradient, Math.abs(a.y-b.y)/Math.hypot(a.x-b.x,a.z-b.z));
    minY = Math.min(minY,a.y);
    maxY = Math.max(maxY,a.y);
  }
  // A crown or drainage cut can lie strictly inside the perimeter.
  for(let j=1;j<nz;j++) for(let i=1;i<nx;i++) {
    const p=point(hx*(2*i/nx-1),hz*(2*j/nz-1));
    minY=Math.min(minY,p.y);
    maxY=Math.max(maxY,p.y);
  }
  return { minY, maxY, slopeDeg: Math.atan(gradient)*180/Math.PI, perimeter, center, point };
}

/** +Z faces the entry. Supports never depend on sea-surface height as a substitute for seabed. */
export function adaptFoundation(footprint, sample, { waterY = -Infinity, floor = -Infinity,
  repose = 28, bridge = false, door = true, skirt = 0 } = {}) {
  const { minY,maxY,slopeDeg,perimeter,point } = sampleFootprint(footprint,sample);
  const { hx,hz,yaw = 0 } = footprint;
  const floorY = Math.max(floor, maxY, waterY+.28);
  const bottomY = minY-.18;
  const blocks = [];
  const add = (kind,p,w,d,base,top,angle=yaw) => {
    if (top > base) blocks.push({ kind,x:p.x,z:p.z,y:(top+base)/2,w,d,h:top-base,yaw:angle });
  };
  const wet = minY <= waterY;
  if (bridge) {
    for (const sign of [-1,1]) for (const end of [-1,1]) {
      const p = point(hx*sign*.78,hz*end*.88);
      add('pile',p,.38,.38,Math.min(p.y-.35,bottomY),floorY);
    }
  } else if (floorY - minY > skirt + .015) {
    add('plinth',footprint,2*hx,2*hz,bottomY,floorY-skirt);
  }
  if (wet || slopeDeg>repose) {
    for (let i=0; i<perimeter.length; i++) {
      const a = perimeter[i], b = perimeter[(i+1)%perimeter.length];
      const span = Math.hypot(b.x-a.x,b.z-a.z);
      const p = {x:(a.x+b.x)/2,z:(a.z+b.z)/2};
      const top = floorY-.04;
      const low = Math.min(a.y,b.y)-.12;
      if (top-low<.28 || bridge) continue;
      const angle = Math.atan2(b.x-a.x,b.z-a.z);
      for (let y=low; y<top; y+=.42) {
        add(wet && y+.42>=top?'timber':'masonry',p,.24+Math.min(.6,(top-y)*.22),span+.01,y,Math.min(y+.42,top),angle);
      }
    }
  }
  const entrance = point(0,hz+.2);
  const landingY=Math.max(entrance.y,waterY+.03);
  const steps = door ? Math.max(0,Math.ceil((floorY-landingY-.01)/.18)) : 0;
  for (let i=0; i<steps; i++) {
    const p = point(0,hz+.18+i*.34);
    add('step',p,Math.min(hx*2,1.85),.36,p.y-.12,floorY-(i+1)*(floorY-landingY)/(steps+1));
  }
  const apronY = (x,z,ground=sample(x,z)) => {
    const dx = x-footprint.x, dz = z-footprint.z;
    const u = Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))-hx;
    const v = Math.abs(dx*Math.sin(yaw)+dz*Math.cos(yaw))-hz;
    const t = Math.min(1,Math.hypot(Math.max(u,0),Math.max(v,0))/2.5);
    if(t===1) return ground;
    return floorY + (ground-floorY)*t*t*(3-2*t);
  };
  return { minY,maxY,slopeDeg,perimeter,floorY,bottomY,steps,blocks,apronY };
}
