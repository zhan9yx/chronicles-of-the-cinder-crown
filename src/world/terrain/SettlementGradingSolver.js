/**
 * @typedef {{ax:number,az:number,bx:number,bz:number,widthM:number}} Road
 * @typedef {{id:string,x:number,z:number,flatR:number,blendM:number,targetY:number,roads?:Road[]}} Pad
 * @typedef {(x:number,z:number)=>number} SampleHeight
 */
export function smooth(t) {
  t = Math.max(0, Math.min(1, t));
  return t ** 3 * (10 + t * (6 * t - 15));
}

export function phaseOf(seed) {
  let n = 2166136261;
  for (const c of String(seed)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return (n >>> 0) * (2 * Math.PI / 4294967296);
}

export function warp(x, z, phase) {
  const u = x * .073 + Math.cos(z * .057 + phase);
  const v = z * .081 + Math.sin(x * .041 - phase);
  return .6 * Math.sin(u + phase) + .4 * Math.cos(v - phase);
}

/** Signed distance to a union of round-ended carriageways. */
export function roadDistance(x, z, roads) {
  let distance = Infinity;
  for (const road of roads) {
    const dx = road.bx - road.ax, dz = road.bz - road.az;
    const u = x - road.ax, v = z - road.az;
    const t = Math.max(0, Math.min(1, (u*dx + v*dz) / (dx*dx + dz*dz || 1)));
    distance = Math.min(distance, Math.hypot(u-t*dx, v-t*dz) - road.widthM/2);
  }
  return distance;
}

/** Compact support even under warp. A terrain chunk outside reach never sees a partial pad. */
export function gradingWeight(pad, x, z) {
  const r = Math.hypot(x-pad.x, z-pad.z);
  const reach = pad.flatR + pad.blendM;
  if (r >= reach) return 0;
  if (r <= pad.flatR) return 1;
  const t = (r-pad.flatR) / pad.blendM;
  const edge = 1 - smooth(t + t * (1-t) * .28 * warp(x,z,pad.phase));
  if (!pad.roads?.length) return edge;
  const corridor = 1 - smooth(roadDistance(x,z,pad.roads) / 8);
  return edge + (1-edge) * corridor * (1-smooth((t-.42)/.58));
}

/** @param {{natural:SampleHeight,seed:string|number,pads:Pad[]}} options @returns {SampleHeight} */
export function createGradedHeightfield({ natural, seed, pads }) {
  const zones = pads.map(p => ({ ...p, phase: phaseOf(seed + '/' + p.id) }));
  return (x,z) => zones.reduce((y,p) => y + (p.targetY-y) * gradingWeight(p,x,z), natural(x,z));
}
