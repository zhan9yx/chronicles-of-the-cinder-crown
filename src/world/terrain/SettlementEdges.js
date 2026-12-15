import { roadDistance,warp } from './SettlementGradingSolver.js';

/** Build short courses only on exposed downhill edges. Skip junctions and occupied plots. */
export function embankments({roads,waterY,phase},origin,spanX,spanZ,sample,clear,repose=28) {
  const wall=[],limit=Math.tan(repose*Math.PI/180);
  function course(x,z,nx,nz,length) {
    if(roadDistance(x,z,roads)<.15||!clear(x,z,.5)) return;
    const top=sample(x-.55*nx,z-.55*nz);
    const toe=sample(x+.85*nx,z+.85*nz);
    const coast=toe<=waterY && top>waterY;
    if(!coast && top-toe<limit*1.4) return;
    const yaw=Math.atan2(-nz,nx);
    for(let y=toe-.16;y<top;y+=.4) {
      const h=Math.min(top-y,.4);
      const offset=Math.min(.42,(top-y)*.13);
      wall.push({kind:coast&&y+h>=top?'timber':'masonry',x:x+nx*offset,z:z+nz*offset,
        y:y+h/2,h,w:.52+offset,d:length+.03,yaw});
    }
  }
  for(const r of roads) {
    const dx=r.bx-r.ax,dz=r.bz-r.az,len=Math.hypot(dx,dz);
    const n=Math.ceil(len/1.35);
    for(let i=0;i<n;i++) for(const sign of [-1,1]) {
      const nx=sign*dz/len,nz=-sign*dx/len,t=(i+.5)/n,off=r.widthM/2+.49;
      course(r.ax+dx*t+nx*off,r.az+dz*t+nz*off,nx,nz,len/n);
    }
  }
  const perimeter=Math.ceil(Math.PI*(spanX+spanZ)*.45/1.4);
  for(let i=0;i<perimeter;i++) {
    const theta=i*Math.PI*2/perimeter,c=Math.cos(theta),s=Math.sin(theta);
    const x=origin.x+spanX*.45*c,z=origin.z+spanZ*.45*s;
    const noise=warp(x,z,phase)*2, len=Math.hypot(c/spanX,s/spanZ);
    course(x+c*noise,z+s*noise,c/spanX/len,s/spanZ/len,Math.hypot(s*spanX,c*spanZ)*.9*Math.PI/perimeter);
  }
  return wall;
}

/** Centripetal Catmull-Rom sample points supplied by the host or straight fixed avenues. */
export function ribbonPath(points,curveFactory) {
  if(points.length<3) return points;
  const length=points.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-points[i].x,p.z-points[i].z),0);
  return curveFactory(points).getPoints(Math.max(points.length,Math.ceil(length/1.4)));
}
