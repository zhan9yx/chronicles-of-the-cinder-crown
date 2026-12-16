import {
  BROADPHASE_CELL_SIZE_M, computeColliderWorldAabb, quatRotateVec3, SurfaceFlags, yawToQuat,
} from '../../physics/SpatialWorld.js';

const forms = ['tree','shrub','reed','floating','log','stump'];
const key = id => (typeof id==='string' && id.length>0 && id.trim()===id) ||
  (Number.isSafeInteger(id) && id>=0);
const positive = n => Number.isFinite(n) && n>0;
const point = p => Array.isArray(p) && p.length===3 && Array.from(p).every(Number.isFinite);
const vec = ([x,y,z]) => ({x,y,z});
const safeCell = n => Number.isSafeInteger(Math.floor(n/BROADPHASE_CELL_SIZE_M));

function check(ok,what) {
  if (!ok) throw new TypeError('Plant collision: '+what);
}

// Accept forests (several stems) and either parent order. A disconnected
// reference or a cycle must not silently turn into a second free-standing stem.
function validate(segments,clusters) {
  check(Array.isArray(segments) && Array.isArray(clusters),'skeleton');
  const parents = new Map();
  for (const s of segments) {
    check(s && key(s.id) && !parents.has(s.id) && point(s.from) && point(s.to) &&
      positive(s.radiusM) && positive(Math.hypot(...s.to.map((v,i)=>v-s.from[i]))),'segment');
    parents.set(s.id,s.parentId);
  }
  const rooted = new Set([null]);
  for (const id of parents.keys()) {
    if (rooted.has(id)) continue;
    const path = new Set();
    for (let k=id; !rooted.has(k); k=parents.get(k)) {
      check(parents.has(k) && !path.has(k),'parent of '+id);
      path.add(k);
    }
    for (const k of path) rooted.add(k);
  }
  for (const c of clusters) {
    check(c && parents.has(c.segmentId) && point(c.at) && point(c.radii) &&
      c.radii.every(positive),'cluster');
  }
}

function readPolicy(policy) {
  if (typeof policy==='string') policy = {mode:policy};
  check(policy && Object.getPrototypeOf(policy)===Object.prototype &&
    Reflect.ownKeys(policy).every(k=>(k==='mode' || k==='speedScale') &&
      'value' in Object.getOwnPropertyDescriptor(policy,k)),'policy');
  const {mode} = policy;
  check(['passable','slow','solid'].includes(mode),'policy mode');
  const slow = mode==='slow';
  const speedScale = Object.hasOwn(policy,'speedScale') ? policy.speedScale : 0.5;
  check(slow ? positive(speedScale) && speedScale<1 : !Object.hasOwn(policy,'speedScale'),'speedScale');
  return {mode,slow,speedScale:slow?speedScale:1};
}

// Align the box's long (+Y) axis with the segment. Azimuth followed by
// inclination also works for horizontal logs and exactly downward roots.
function branch({id,from,to,radiusM}) {
  const [x,y,z] = to.map((v,i)=>v-from[i]);
  const horizontal = Math.hypot(x,z);
  const azimuth = horizontal===0 ? 0 : Math.atan2(x,z);
  const half = Math.atan2(horizontal,y)/2;
  const {y:s,w:c} = yawToQuat(azimuth);
  const a = Math.sin(half), b = Math.cos(half);
  return {segmentId:id,center:from.map((v,i)=>v+(to[i]-v)/2),
    halfExtents:[radiusM,Math.hypot(x,y,z)/2,radiusM],rotation:[c*a,s*b,-s*a,c*b]};
}

function place(shape,at,q) {
  const center = quatRotateVec3(q,...shape.center);
  center.x += at[0];
  center.y += at[1];
  center.z += at[2];
  const [x,y,z,w] = shape.rotation;
  const orientation = {x:q.w*x+q.y*z,y:q.w*y+q.y*w,z:q.w*z-q.y*x,w:q.w*w-q.y*y};
  return {center,halfExtents:vec(shape.halfExtents),orientation};
}

/**
 * Use the placement's permanent skeleton, independent of render LOD and wind.
 * shapes are local metres (xyzw rotations). colliders are already in world
 * space for SpatialWorld.registerCollider. Apply speedScale once per owner
 * inside a slow trigger, even where several clusters of that owner overlap.
 * policy is passable, slow, solid or {mode:'slow',speedScale}.
 */
export function plantColliders(habit,skeleton,{at,yaw=0,policy}) {
  check(habit && key(habit.id) && forms.includes(habit.form) && positive(habit.heightM) &&
    positive(habit.radiusM) && Array.isArray(habit.rootOffsets) &&
    Array.from(habit.rootOffsets).every(point),'habit');
  check(point(at) && Number.isFinite(yaw),'transform');
  const {mode,slow,speedScale} = readPolicy(policy);
  const {segments,clusters} = skeleton ?? {};
  validate(segments,clusters);

  const shapes = [], colliders = [];
  const transform = {at:[...at],yaw};
  const result = {transform,shapes,colliders,speedScale};
  if (mode==='passable') return result;
  check(segments.length,'missing stem');
  const q = yawToQuat(yaw);
  function add(shape,part) {
    const id = 'plant/'+JSON.stringify([habit.id,part,shape.segmentId]);
    const collider = {id,ownerId:habit.id,kind:'obb',bounds:place(shape,at,q),
      isTrigger:slow,layerMask:slow?2:1,tag:slow?'flora_slow':'flora_solid',
      surfaceFlags:slow?SurfaceFlags.DIFFICULT_TERRAIN:SurfaceFlags.NONE};
    const {min,max} = computeColliderWorldAabb(collider);
    // SpatialWorld enumerates XZ cells with integer increments. Reject
    // overflow and collapsed extents before giving the host anything to bind.
    check([min.x,min.z,max.x,max.z].every(safeCell) && Number.isFinite(min.y) &&
      Number.isFinite(max.y) && min.x<max.x && min.y<max.y && min.z<max.z,'bounds');
    shapes.push({id,kind:'obb',...shape});
    colliders.push(collider);
  }
  for (const segment of segments) add(branch(segment),'stem');
  // Foliage may brush a traveller at the outer edge of a hedge. It never
  // fills the space below the crown or between solid branches of a tree.
  if (slow) for (const [i,c] of clusters.entries()) {
    add({segmentId:c.segmentId,center:[...c.at],halfExtents:[...c.radii],rotation:[0,0,0,1]},i);
  }
  return result;
}
