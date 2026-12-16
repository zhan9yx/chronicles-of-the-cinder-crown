import { Euler, Vector3 } from 'three';

const EPS = 1e-6;
const finite = n => Number.isFinite(n) && Number.isFinite(Math.fround(n));
const vector = (v,n) => Array.isArray(v) && v.length === n && Array.from(v).every(finite);

// Some old builders store the quarter turn of the plane normal to four decimal
// places. Restore that precise representation only, without widening EPS for
// outlet contacts, bed depths, genuinely sloped surfaces or cascade rotations.
const quarterTurn = Math.PI / 2;
const roundedQuarterTurn = Number(quarterTurn.toFixed(4));

export function readLegacyWaterFeature(feature,index) {
  const { kind, position, size, id = 'water_' + index } = feature;
  const surface = kind === 'surface';
  let rotation = feature.rotation ?? [surface ? -quarterTurn : 0,0,0];
  if (!['surface','cascade','jet'].includes(kind) || typeof id !== 'string' || !id.trim() ||
      !vector(position,3) || !vector(rotation,3) || !vector(size,2) || !size.every(n => Math.fround(n) > 0) ||
      !finite(feature.phase ?? 0) || !finite(feature.amplitude ?? 0) || (feature.amplitude ?? 0) < 0)
    throw TypeError('Invalid legacy water feature ' + index);

  if (surface && Math.abs(rotation[0]) === roundedQuarterTurn)
    rotation = [Math.sign(rotation[0])*quarterTurn,rotation[1],rotation[2]];

  // Same intrinsic XYZ rotation, centre pivot and width/height axes as the old driver.
  const euler = new Euler(...rotation);
  const u = new Vector3(1,0,0).applyEuler(euler);
  const v = new Vector3(0,1,0).applyEuler(euler);
  const center = new Vector3(...position);
  if (v.y < 0) v.negate();
  const [width,height] = size;
  const point = (x,y) => center.clone().addScaledVector(u,x).addScaledVector(v,y);
  const candidate = { subjectId:id, kind, status:'passed' };
  if (surface) {
    candidate.levelY = center.y;
    candidate.outlineXZ = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) => {
      const p = point(i*width/2,j*height/2);
      return [p.x,p.z];
    });
  } else {
    candidate.upper = point(0,height/2).toArray();
    candidate.lower = point(0,-height/2).toArray();
    candidate.widthM = width;
    candidate.direction = kind === 'cascade' && v.y > EPS ? 'down' : 'unknown';
  }
  const level = surface && Math.max(Math.abs(u.y),Math.abs(v.y)) < EPS;
  return { kind, center, u, v, width, height, point, candidate, rotation, level };
}

// Walk to the first air/solid transition, without skipping a voxel. Refine it
// independently of the grid origin. Long pillars can hide the top of the bed.
function bedAt(p,probe,cellM) {
  const occupied = probe(p);
  if (occupied === null) return null;
  const step = (occupied ? 1 : -1) * cellM/2;
  const q = p.clone();
  let lo = p.y;
  for (let i = 1; i <= 64; i++) {
    q.y = p.y + i*step;
    const next = probe(q);
    if (next === null) break;
    if (next !== occupied) {
      let hi = q.y;
      for (let j = 0; j < 18; j++) {
        q.y = (lo+hi)/2;
        const value = probe(q);
        if (value === null) return { occupied, topY:null };
        if (value === occupied) lo = q.y;
        else hi = q.y;
      }
      return { occupied, topY:(lo+hi)/2 };
    }
    lo = q.y;
  }
  return { occupied, topY:null };
}

function measurePool(pool,probe,cellM,report) {
  const { width,height,point,candidate } = pool;
  // Odd counts include the centre. Inset the last samples from the walls.
  const count = size => 2*Math.ceil(size/cellM) + 1;
  const nx = count(width), nz = count(height);
  if (nx*nz > 65536) throw RangeError('Legacy water survey exceeds the surface sample budget');
  const levels = new Map();
  let missing, buried;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const p = point(width*((i+.5)/nx-.5),height*((j+.5)/nz-.5));
    const bed = bedAt(p,probe,cellM);
    if (bed?.topY == null) {
      missing ??= p;
      if (bed?.occupied) buried ??= p;
      continue;
    }
    // Keep a witness for each height, so a pedestal cannot mask a buried floor.
    const { topY } = bed;
    const bin = Math.round((topY-p.y)/cellM*10000);
    if (!levels.has(bin)) levels.set(bin,{at:p.toArray(),topY,depthM:topY-p.y,count:0});
    levels.get(bin).count++;
  }
  candidate.samples = [...levels.values()].sort((a,b) => b.count-a.count);
  for (const { at,...measured } of candidate.samples) {
    if (measured.depthM >= -EPS) report('surface_buried',at,measured);
  }
  if (buried) report('surface_buried',buried.toArray(),{depthM:null});
  if (missing) report('bed_unverified',missing.toArray(),{},'unverified');
}

function matchPool(flow,pools,report) {
  const { kind,u,v,candidate,width } = flow;
  const end = new Vector3(...candidate.lower);
  // Support of the entire sheet lip or the projected circular end, on both
  // receiver axes. A centre hit alone is not enough, especially after yaw.
  const reach = axis => width/2 * (kind === 'cascade' ? Math.abs(u.dot(axis)) :
    Math.sqrt(Math.max(0,1-v.dot(axis)**2)));
  const matches = pools.map(pool => {
    const delta = end.clone().sub(pool.center);
    const outside = (axis,size) => Math.max(0,Math.abs(delta.dot(axis))+reach(axis)-size/2);
    const outsideM = Math.hypot(outside(pool.u,pool.width),outside(pool.v,pool.height));
    const gapM = delta.y;
    return { receiver:pool.candidate.subjectId, gapM, outsideM, distance:Math.hypot(gapM,outsideM) };
  }).sort((a,b) => a.distance-b.distance);
  if (!matches.length) return report('receiver_missing',candidate.lower,{},'unverified');
  if (matches.length > 1 && matches[1].distance-matches[0].distance < EPS)
    return report('receiver_ambiguous',candidate.lower,{receivers:matches.slice(0,2).map(m => m.receiver)},'unverified');
  const { receiver,gapM,outsideM } = matches[0];
  Object.assign(candidate,{receiver,gapM,outsideM});
  // A cylinder's lower end could itself be a nozzle, not a landing.
  const status = candidate.direction === 'unknown' ? 'unverified' : 'failed';
  const rise = reach(new Vector3(0,1,0));
  if (Math.abs(gapM)+rise > EPS)
    report('end_gap',candidate.lower,{receiver,gapM,minGapM:gapM-rise,maxGapM:gapM+rise},status);
  if (outsideM > EPS) report('landing_outside',candidate.lower,{receiver,outsideM},status);
}

function measureOutlet(flow,probe,cellM,report) {
  const { candidate,kind,u,v,width,height } = flow;
  const side = new Vector3().crossVectors(u,v);
  const steps = Math.ceil(width/cellM);
  if (steps > (kind === 'jet' ? 128 : 1024)) throw RangeError('Legacy water survey exceeds the outlet sample budget');
  const mouths = candidate.direction === 'unknown' ? [1,-1] : [1];
  let contact = false, missing;
  for (const sign of mouths) {
    const end = new Vector3(...(sign === 1 ? candidate.upper : candidate.lower));
    // Straddle the contact instead of treating a gap of half a voxel as solid.
    const epsilon = Math.min(height/8,cellM*1e-4);
    let blocked;
    const sample = p => {
      const value = probe(p);
      if (value === null) missing ??= p;
      return value;
    };
    for (let i = -steps; i <= steps; i++) {
      const offset = width/2 * i/steps;
      const lip = end.clone().addScaledVector(u,offset);
      const radius = kind === 'jet' ? Math.sqrt(Math.max(0,(width/2)**2-offset**2)) : 0;
      const slices = Math.ceil(2*radius/cellM);
      for (let j = -slices; j <= slices; j++) {
        const p = lip.clone().addScaledVector(side,slices ? radius*j/slices : 0);
        const stream = p.clone().addScaledVector(v,-sign*epsilon);
        if (sample(stream)) blocked ??= stream;
        if (sample(p.addScaledVector(v,sign*epsilon))) contact = true;
      }
      for (const d of [-1,1]) {
        if (sample(lip.clone().addScaledVector(side,d*(radius+epsilon)))) contact = true;
      }
    }
    if (blocked) report('outlet_blocked',blocked.toArray(),{end:sign === 1 ? 'upper' : 'lower'});
  }
  if (missing) report('outlet_unverified',missing.toArray(),{},'unverified');
  else if (!contact) report('outlet_detached',candidate.upper,{cellM});
}

/** Probe the built LOD in local metres. Candidates are evidence, never v2 declarations. */
export function surveyLegacyWater(features,{sampleSolid,cellM} = {}) {
  if (!Array.isArray(features) || (sampleSolid != null && typeof sampleSolid !== 'function') ||
      (cellM != null && !(finite(cellM) && Math.fround(cellM) > 0)))
    throw TypeError('Invalid legacy water survey');
  const rows = Array.from(features,readLegacyWaterFeature);
  const candidates = rows.map(r => r.candidate);
  if (new Set(candidates.map(c => c.subjectId)).size !== rows.length)
    throw TypeError('Duplicate legacy water ID');
  const findings = [];
  const pools = rows.filter(r => r.level);
  const probe = p => {
    const at = p.toArray();
    if (!at.every(Number.isFinite)) throw RangeError('Invalid water sample position');
    const value = sampleSolid(at);
    if (value !== null && typeof value !== 'boolean') throw TypeError('Invalid solid sample');
    return value;
  };
  if (!rows.length) findings.push({code:'no_features',subjectId:'water'});
  for (const row of rows) {
    const { candidate,center,kind } = row;
    const report = (code,at,measured,status = 'failed') => {
      findings.push({code,subjectId:candidate.subjectId,at,measured});
      if (candidate.status !== 'failed') candidate.status = status;
    };
    if (!sampleSolid || !cellM) report('probe_missing',center.toArray(),{},'unverified');
    if (kind === 'surface') {
      if (!pools.includes(row)) report('surface_tilted',center.toArray(),{},'unverified');
      else if (sampleSolid && cellM) measurePool(row,probe,cellM,report);
    } else {
      if (candidate.direction === 'unknown') report('direction_unknown',center.toArray(),{},'unverified');
      matchPool(row,pools,report);
      if (sampleSolid && cellM) measureOutlet(row,probe,cellM,report);
    }
  }
  const status = candidates.some(c => c.status === 'failed') ? 'failed' : findings.length ? 'unverified' : 'passed';
  return {status,findings,candidates};
}
