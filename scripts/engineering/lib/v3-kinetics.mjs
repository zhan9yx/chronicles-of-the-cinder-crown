import { round } from './v3-evidence.mjs';

/** A four-bladed, front-facing wind rotor. Unrelated drapes, nets and oblique axes abstain.
 * The projected roof can obscure a blade even with positive depth clearance. */
export function rotorClearance(g) {
  if(g.drapes?.length!==4 || g.drapes.some(s=>s.length<16)) return;
  const w=g.dimX,d=g.dimZ,p=g.voxelSizeMeters;
  const points=g.drapes.flatMap(s=>s.map(i=>[i%w,Math.floor(i/(w*d)),Math.floor(i/w)%d]));
  const limits=[0,1,2].map(k=>{
    let min=Infinity,max=-Infinity;
    for(const pt of points) {min=Math.min(min,pt[k]);max=Math.max(max,pt[k]);}
    return [min,max];
  });
  const [[left,right],[bottom,top],[z0,z1]]=limits;
  if(right-left<20 || Math.abs((right-left)-(top-bottom))>4 || z1-z0>(top-bottom)*.15) return;
  const x=Math.round((left+right)/2),y=Math.round((top+bottom)/2);
  if(!g.get(x,y,z0)) return;
  const runs=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>{
    let k=0;
    while(k<Math.max(w,g.dimY) && g.get(x+dx*k,y+dy*k,z0)) k++;
    return k-1;
  });
  if(Math.min(...runs)<(top-bottom)*.43) return;
  const radius=Math.max(...runs);
  let gap=Infinity,overlap=0,projected=0;
  // Require thick stationary material on the axis, not the thin moving skin itself.
  for(let u=x-radius-5;u<=x+radius+5;u++) for(let v=y-radius-5;v<=y+radius+5;v++) {
    const r=Math.hypot(u-x,v-y);
    if(r<radius*.55 || r>radius+5) continue;
    for(let z=Math.max(2,z0-radius);z<=Math.min(d-3,z1+radius);z++) {
      if(!g.get(u,v,z) || !g.get(u,v,z-2) || !g.get(u,v,z+2) || !g.get(u,v-2,z)) continue;
      const depth=Math.max(z0-z,z-z1,0);
      gap=Math.min(gap,Math.hypot(Math.max(0,r-radius),depth));
      if(r<=radius && depth===0) overlap++;
      if(r<=radius && Math.abs(u-x)>.7*radius) projected++;
    }
  }
  if(!Number.isFinite(gap)) return;
  return {center:[x,y,z0],radius,overlap,projected,clearanceM:round(gap*p),
    evidence:overlap?'swept_overlap':gap*p<.3?'clearance':'projection_only'};
}
