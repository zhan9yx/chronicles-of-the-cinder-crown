import { DEFAULT_CAPSULE_CONFIG } from '../../physics/KinematicCapsule.js';

const EPS=1e-8;
const point=v=>Array.isArray(v) && v.length===3 && Array.from(v).every(Number.isFinite);
const id=v=>typeof v==='string' && v.trim().length>0;
const span=v=>Array.isArray(v) && v.length===2 && Array.from(v).every(Number.isFinite) && v[1]>v[0];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);

export function walkProfile({
  radiusM=DEFAULT_CAPSULE_CONFIG.radius,
  heightM=DEFAULT_CAPSULE_CONFIG.height,
  maxStepM=DEFAULT_CAPSULE_CONFIG.maxStepUp,
}={}) {
  if (![radiusM,heightM,maxStepM].every(Number.isFinite) || radiusM<=0 ||
      heightM<=0 || maxStepM<0 || maxStepM>=heightM) throw TypeError('Invalid portal profile');
  return {radiusM,heightM,maxStepM};
}

export function endpointKey(cellId,port) {
  if (!id(cellId) || !id(port)) throw TypeError('Invalid portal endpoint');
  return JSON.stringify([cellId,port]);
}

// A side is a host measurement. "at" is the foot of the opening, normal
// points out of its cell. walkCells is the ordered approach, interior to seam,
// measured with this capsule. Never infer a link from the boundary alone.
export function verifyPortal({pair,left,right,profile}) {
  const {radiusM:r,heightM:h,maxStepM:step}=walkProfile(profile);
  const {a,b,axis,atM,spanM}=pair ?? {};
  if (!id(a) || !id(b) || a===b || ![0,1,2].includes(axis) || !Number.isFinite(atM) ||
      !Array.isArray(spanM) || spanM.length!==2 || !Array.from(spanM).every(span))
    throw TypeError('Invalid portal boundary');
  const bad=(code,side,measured={},status='failed')=>({status,edge:null,findings:[{
    code,subjectId:side?.cellId ?? a,...(point(side?.at)?{at:[...side.at]}:{}),measured
  }]});
  const missing=side=>bad('missing_portal_sample',side,{},'unverified');
  if (!left || !right) return missing(left ?? right);
  if (!([a,b].includes(left.cellId) && [a,b].includes(right.cellId)) || left.cellId===right.cellId)
    return bad('wrong_pair',left);
  const from=endpointKey(left.cellId,left.port),to=endpointKey(right.cellId,right.port);
  const axes=[0,1,2].filter(i=>i!==axis);
  const limits=spanM.map(([lo,hi])=>[lo,hi]);
  const top=Math.max(left.at?.[1],right.at?.[1])+h;
  for (const side of [left,right]) {
    const {at,normal,widthM,clearHeightM,walkCells,open}=side;
    const sign=side.cellId===a?1:-1;
    if (open===false) return bad('closed_port',side);
    if (open!==true || !point(at) || !point(normal) || !Number.isFinite(widthM) ||
        !Number.isFinite(clearHeightM) || !Array.isArray(walkCells) || !walkCells.length ||
        !Array.from(walkCells).every(point)) return missing(side);
    if (normal.some((v,i)=>Math.abs(v-(axis===i?sign:0))>EPS)) return bad('wrong_normal',side);
    if (axis===1 ? (at[1]-atM)*sign>EPS || Math.abs(at[1]-atM)>step+EPS :
        Math.abs(at[axis]-atM)>EPS) return bad('off_plane',side);
    if (clearHeightM+at[1]+EPS<top) return bad('low_opening',side,{clearHeightM});
    for (const [k,i] of axes.entries()) {
      const limit=limits[k];
      if (i===1) {
        if (at[1]<limit[0]-EPS || top>limit[1]+EPS) return bad('outside_height',side);
      } else {
        limit[0]=Math.max(limit[0],at[i]-widthM/2);
        limit[1]=Math.min(limit[1],at[i]+widthM/2);
        if (limit[1]-limit[0]+EPS<2*r) return bad('narrow_opening',side,{widthM:limit[1]-limit[0]});
      }
    }
    for (const [j,p] of walkCells.entries()) {
      if ((p[axis]-atM)*sign>EPS) return bad('wrong_side',side);
      if (j && Math.abs(p[1]-walkCells[j-1][1])>step+EPS) return bad('high_step',side);
      if (j && distance(p,walkCells[j-1])>2*r+EPS) return missing(side);
    }
  }
  const start=left.walkCells.at(-1),end=right.walkCells.at(-1);
  if (Math.abs(start[1]-end[1])>step+EPS || Math.abs(left.at[1]-right.at[1])>step+EPS)
    return bad('high_step',left,{riseM:Math.abs(start[1]-end[1])});
  if (distance(start,end)>2*r+EPS) return missing(left);
  for (const side of [left,right]) {
    const last=side.walkCells.at(-1);
    if (Math.abs(last[1]-side.at[1])>EPS) return bad('wrong_floor',side);
    for (const [k,i] of axes.entries()) {
      if (i!==1 && (last[i]-r<limits[k][0]-EPS || last[i]+r>limits[k][1]+EPS))
        return bad('jamb_collision',side);
    }
  }
  if (axis===1 && distance(start,end)<EPS && start[1]!==end[1]) return bad('missing_tread',left);
  return {status:'passed',edge:{from,to},findings:[]};
}
