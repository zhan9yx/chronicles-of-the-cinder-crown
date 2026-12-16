import { Matrix4, Vector3 } from 'three';

// Count residual overlap as contact only within 0.1 mm of enclosure error.
// Exhausting the host query budget on pathological geometry never grants clearance.
const contactM = 0.0001;
const maxProbes = 16384;
const finite = Number.isFinite;
const point = v => Array.isArray(v) && v.length === 3 && Array.from(v).every(finite);
const name = s => typeof s === 'string' && s.length > 0 && s.trim() === s;
const progress = p => typeof p === 'boolean' ? Number(p) : p;

function readBox(box,index) {
  const {min,max,id=String(index)} = box ?? {};
  if (!name(id) || !point(min) || !point(max) || min.some((v,i)=>v >= max[i])) return null;
  return {id,min:[...min],max:[...max]};
}

// At the middle pose, the image of a box is a sum of three line segments.
// Replacing each segment with its AABB only adds error transverse to its
// largest component. Split that segment when a long diagonal gives a false hit.
function envelope({min,max,from,to},motion) {
  const {axis,pivot,phase,amplitude} = motion;
  const mid = (from+to)/2;
  const angle = phase + amplitude*mid;
  if (motion.slide) {
    const delta = axis.toArray().map(v=>v*angle);
    const halfTravel = Math.abs(amplitude*(to-from))/2;
    const pad = axis.toArray().map(v=>Math.abs(v)*halfTravel);
    const at = min.map((v,i)=>(v+max[i])/2+delta[i]);
    const low = min.map((v,i)=>v+delta[i]-pad[i]);
    const high = max.map((v,i)=>v+delta[i]+pad[i]);
    if (!point(low) || !point(high) || !point(at)) return null;
    // Axis-aligned travel fills the swept box exactly. For diagonal slides
    // subdivide in time until any overhang is below contact tolerance.
    return {at,mid,angle,split:-1,uncertaintyM:pad.filter(Boolean).length<2 ? 0 : halfTravel,
      min:low,max:high,inner:Math.min(...min.map((v,i)=>(max[i]-v)/2))};
  }
  const rotation = new Matrix4().makeRotationAxis(axis,angle);
  const half = max.map((v,i)=>(v-min[i])/2);
  const center = new Vector3(...min.map((v,i)=>v+half[i])).sub(pivot);
  const reach = Math.min(Math.hypot(...half),half.reduce((sum,h,i)=>sum+h*motion.transverse[i],0));
  const radius = center.clone().cross(axis).length() + reach;
  // The driver rotates by quaternion. Round outwards to include a tangent
  // even when that path and the matrix computation differ by a few ulps.
  const roundoff = 32*Number.EPSILON*(1+pivot.length()+center.length()+Math.hypot(...half))*
    (1+Math.abs(phase)+Math.abs(amplitude));
  if (!(roundoff < contactM/6)) return null;
  center.applyMatrix4(rotation);
  const tangent = center.clone().cross(axis).toArray();
  const at = center.add(pivot).toArray();

  // A half-arc moves at most a chord (at most the diameter for a full turn).
  // Also bound tangent and radial displacement separately. This keeps the
  // envelope tight around a turning point where one component barely moves.
  const arc = Math.min(Math.PI,Math.abs(to-from)*Math.abs(amplitude)/2);
  const sine = Math.sin(Math.min(arc,Math.PI/2));
  const halfSine = Math.sin(arc/2);
  const chord = 2*radius*halfSine;
  const sagitta = chord*halfSine;
  const extent = motion.transverse.map((v,i)=>roundoff+
    Math.min(v*chord,(Math.abs(tangent[i])+v*reach)*sine+v*sagitta));
  const errors = [extent[0]+extent[1]+extent[2]];
  for (let i=0; i<3; i++) {
    const offset = 4*i;
    const x = Math.abs(rotation.elements[offset])*half[i];
    const y = Math.abs(rotation.elements[offset+1])*half[i];
    const z = Math.abs(rotation.elements[offset+2])*half[i];
    extent[0] += x;
    extent[1] += y;
    extent[2] += z;
    errors.push(2*Math.min(x+y,x+z,y+z));
  }
  const uncertaintyM = errors.reduce((a,b)=>a+b);
  const split = errors.indexOf(Math.max(...errors))-1;
  const low = at.map((v,i)=>v-extent[i]);
  const high = at.map((v,i)=>v+extent[i]);
  if (!finite(uncertaintyM) || !point(low) || !point(high) || low.some((v,i)=>v>=high[i])) return null;
  return {at,mid,angle,split,uncertaintyM,min:low,max:high,inner:Math.min(...half)/Math.sqrt(3)};
}

function subdivide(stack,box,{split,mid}) {
  if (split < 0) {
    if (mid === box.from || mid === box.to) return false;
    stack.push({...box,from:mid},{...box,to:mid});
  } else {
    const min = [...box.min], max = [...box.max];
    const cut = min[split]+(max[split]-min[split])/2;
    if (cut === min[split] || cut === max[split]) return false;
    min[split] = max[split] = cut;
    stack.push({...box,min},{...box,max});
  }
  return true;
}

/**
 * Match KineticAndWaterDriver's phase + amplitude * progress, including reset.
 * from/to are progress in [0,1] or active flags. Supply the actual parent-local
 * pivot (resolve an omitted pivot to the child's bind origin before calling).
 * bounds is one bind-pose {id?,min,max} or an array covering the moving solids
 * and their attached load, all in parent-local metres before applying phase.
 * blocked({id,node,min,max,from,to}) synchronously tests a closed AABB against
 * the same snapshot of solids and reserved pedestrian space. Only false proves
 * empty. The host excludes the moving assembly itself from these queries.
 */
export function checkActuatorSweep(part,options) {
  const subjectId = name(part?.node) ? part.node : 'actuator';
  const samples = [];
  let probes = 0;
  const reject = (status,code,details={}) => ({ok:false,reason:code,status,probes,samples,
    findings:[{code,subjectId,...details}]});
  const {axis,pivot,phase=0,amplitude=1,speed=1} = part ?? {};
  const {bounds,blocked} = options ?? {};
  const from = progress(options?.from), to = progress(options?.to);
  if (!part?.node || !axis || !pivot || from == null || to == null)
    return reject('unverified','missing_motion');
  if ((part.travel!==undefined && !['rotate','slide'].includes(part.travel)) ||
      (part.cycleSeconds!==undefined && (!finite(part.cycleSeconds) || part.cycleSeconds<=0)) ||
      part.mode !== 'actuator' || !name(part.node) || !point(axis) || !point(pivot) ||
      ![phase,amplitude,speed].every(finite) || speed === 0 || amplitude === 0 ||
      ![from,to].every(v=>finite(v) && v>=0 && v<=1 && finite(phase+v*amplitude)))
    return reject('failed','invalid_motion');
  const direction = new Vector3(...axis);
  if (!finite(direction.lengthSq()) || direction.lengthSq() < 1e-10)
    return reject('failed','invalid_axis');
  const list = Array.isArray(bounds) ? bounds : [bounds];
  if (!bounds || !list.length) return reject('unverified','missing_bounds');
  if (typeof blocked !== 'function') return reject('unverified','missing_probe');
  if (list.length > maxProbes) return reject('unverified','probe_budget');
  const boxes = Array.from(list,readBox);
  const invalid = boxes.indexOf(null);
  if (invalid >= 0) return reject('failed','invalid_bounds',{measured:{index:invalid}});
  const {x,y,z} = direction.normalize();
  const motion = {slide:part.travel==='slide',axis:direction,pivot:new Vector3(...pivot),phase,amplitude,
    transverse:[Math.hypot(y,z),Math.hypot(x,z),Math.hypot(x,y)]};

  function query(sample) {
    if (probes >= maxProbes) return 'probe_budget';
    probes++;
    try {
      const result = blocked({...sample,min:[...sample.min],max:[...sample.max]});
      if (result instanceof Promise) result.catch(()=>{});
      return typeof result === 'boolean' ? result : 'unknown_occupancy';
    } catch {
      return 'probe_error';
    }
  }

  for (const solid of boxes) {
    const root = {...solid,from,to};
    const stack = [root];
    while (stack.length) {
      const box = stack.pop();
      const span = envelope(box,motion);
      if (!span) return reject('unverified','numeric_range',{measured:{id:box.id}});
      const {at,mid,angle,min,max,inner,uncertaintyM} = span;
      const sample = {id:box.id,node:subjectId,min,max,from:box.from,to:box.to};
      if (box === root) samples.push(sample);
      const hit = query(sample);
      if (hit === false) continue;
      const details = {at,measured:{...sample,angle,uncertaintyM}};
      if (hit !== true) return reject('unverified',hit,details);
      if (uncertaintyM <= contactM) return reject('failed','blocked',details);

      // A cube inscribed in the midpoint pose gives a definite witness even
      // for an arbitrarily tilted axis. A broad-phase overlap alone does not.
      const witness = {...sample,from:mid,to:mid,min:at.map(v=>v-inner),max:at.map(v=>v+inner)};
      const inside = query(witness);
      if (inside !== false) {
        const evidence = {at,measured:{...witness,angle,uncertaintyM:0}};
        return inside === true ? reject('failed','blocked',evidence) : reject('unverified',inside,evidence);
      }
      if (!subdivide(stack,box,span)) return reject('unverified','numeric_range',details);
    }
  }
  return {ok:true,status:'passed',findings:[],probes,samples};
}
