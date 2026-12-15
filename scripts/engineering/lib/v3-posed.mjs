import { Euler, Matrix4, Vector3 } from 'three';

const axes=['x','y','z'];

/** Coordinates are always in bind lattice units, including when testing a reduced mesh. */
export function occupancy({g,origin,step=1}) {
  const [a,b,c]=origin;
  return (x,y,z)=>g.get(Math.floor((x-a)/step),Math.floor((y-b)/step),Math.floor((z-c)/step));
}

function samples(joint,parent,part,base) {
  const proximal=occupancy(base);
  const child=occupancy(part),[x,y,z]=joint.origin;
  const step=part.step??1;
  const core=[];
  for(const i of [0,-1,1,-2,2]) for(const j of [0,-1,1,-2,2]) for(const k of [0,-1,1,-2,2]) {
    const a=.5+i*step,b=.5+j*step,c=.5+k*step;
    if(child(x+a,y+b,z+c)) core.push([a,b,c]);
  }
  const rings=[core];
  // Follow the actual cross-section, not the bone's AABB (which may include a crest or fin).
  const dir=Math.sign(parent.origin[2]-z);
  if(!dir || !/^(torso|spine|head|neck|tail|segment)(_|$)/.test(joint.name)) return rings;
  for(let i=0;i<16;i++) {
    const u=Math.cos(i*Math.PI/8),v=Math.sin(i*Math.PI/8);
    let radius=0;
    while(radius<96 && child(x+.5+radius*u,y+.5+radius*v,z+.5) &&
      proximal(x+.5+radius*u,y+.5+radius*v,z+.5+dir*step)) radius++;
    radius--; // Last occupied sample, not the first point in air.
    if(radius<Math.max(5,step*2)) continue;
    const a=.5+.72*radius*u,b=.5+.72*radius*v;
    const strip=[];
    for(let d=0;d<=radius+step;d+=.5) {
      const c=.5+d*dir;
      if(!child(x+a,y+b,z+c)) break;
      strip.push([a,b,c]);
    }
    if(strip.length) rings.push(strip.reverse());
  }
  return rings;
}

function poseClips(h) {
  const clips=new Set([...(h.clips??[]),...(h.availableActions??[]),'special']);
  if(clips.has('attack_breath')) clips.add('breath_fire');
  if(clips.has('attack_bite')) clips.add('bite');
  if(clips.has('attack_breach_slam')) clips.add('breach_slam');
  if(clips.has('attack_tail_sweep')) clips.add('tail_sweep');
  if(h.motionProfile?.idle==='preen') clips.add('preen');
  return [...clips];
}

/** Headless sweep on a disposable inspection handle. In a rigid hierarchy the local matrix
 * is exactly inverse(parent.world) * child.world. Probe the hub AND each radial strip. */
export function posedJointGapAudit(h,grids) {
  const nodes=Object.values(h.joints),clips=poseClips(h);
  const failures=new Map(),links=[];
  const main=nodes.find(n=>n.main && n.parentId==='root')??nodes.find(n=>n.parentId==='root');
  const tolerance=h.motionProfile?1e-6:.5;
  const report=(code,bone,clip,t)=>failures.set(code+':'+bone,{code,bone,clip,t});
  const vs=h.stats.voxelSizeMeters/(h.lodStep??1);
  for(const joint of nodes) {
    if(!joint.parentId || joint.parentId==='root') continue;
    const parent=h.joints[joint.parentId],part=grids.get(joint.name),base=grids.get(joint.parentId);
    if(!part || !base || !parent) {report('posed_joint_split_gap',joint.name,'bind',0);continue;}
    const reach=Math.max(1.5,(base.step??1)*.75);
    links.push({joint,parent,solid:occupancy(base),reach,rings:samples(joint,parent,part,base)});
  }
  const matrix=new Matrix4(),p=new Vector3(),euler=new Euler();
  function probe({joint,parent,solid,reach,rings},clip,t,r=joint.rotation) {
    const [a,b,c]=parent.origin;
    const x=a+joint.position.x/vs,y=b+joint.position.y/vs,z=c+joint.position.z/vs;
    matrix.makeRotationFromEuler(euler.set(r.x,r.y,r.z)).setPosition(x,y,z);
    for(const ring of rings) {
      let hit=false;
      for(const point of ring) {
        p.fromArray(point).applyMatrix4(matrix);
        if(solid(p.x,p.y,p.z)) {hit=true;break;}
      }
      if(!hit) for(const point of ring) {
        p.fromArray(point).applyMatrix4(matrix);
        if(solid(p.x+reach,p.y,p.z)||solid(p.x-reach,p.y,p.z)||solid(p.x,p.y+reach,p.z)||
           solid(p.x,p.y-reach,p.z)||solid(p.x,p.y,p.z+reach)||solid(p.x,p.y,p.z-reach)) {hit=true;break;}
      }
      if(!hit) {report('posed_joint_split_gap',joint.name,clip,t);return;}
    }
  }
  const {windup:w=.4,strike:s=.19,recovery:r=.48,strideHz:hz=1}=h.motionProfile??{};
  const times=[0,.25,.5,.75,.25/hz,.5/hz,.75/hz,w/2,w,w+s*.75,w+s,w+s+r/2,w+s+r];
  for(const clip of clips) for(const t of times) {
    h.animate(t,clip,{actionElapsed:t});
    for(const j of nodes) {
      const {name,position:p,pivotLocal:b,rotation:q,limits}=j;
      if(j!==main && axes.some(k=>Math.abs(p[k]-b[k])>vs*tolerance)) report('rig_child_joint_dislocation',name,clip,t);
      if(axes.some(k=>!Number.isFinite(p[k]+q[k]) || (limits &&
          (q[k]<limits['r'+k][0]-1e-7 || q[k]>limits['r'+k][1]+1e-7))) ||
          (limits?.bend && Math.hypot(q.x,q.y)>limits.bend+1e-7)) report('joint_limit_exceeded',name,clip,t);
    }
    for(const link of links) probe(link,clip,t);
  }
  // Also exercise the socket at its authored extremes, independent of today's clip mix.
  for(const link of links) {
    const {limits}=link.joint;
    if(!limits?.bend) continue;
    for(let i=0;i<8;i++) {
      const angle=i*Math.PI/4;
      const cap=(v,[lo,hi])=>Math.min(hi,Math.max(lo,v*limits.bend));
      probe(link,'limits',i,{x:cap(Math.sin(angle),limits.rx),y:cap(Math.cos(angle),limits.ry),z:limits.rz[i%2]});
    }
  }
  return {clips,frames:clips.length*times.length,joints:links.length,issues:[...failures.values()]};
}
