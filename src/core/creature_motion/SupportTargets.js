import { Vector3 } from 'three';

export function point3(value) {
  if (value?.length!==3 || !Number.isFinite(value[0]) ||
      !Number.isFinite(value[1]) || !Number.isFinite(value[2])) {
    throw TypeError('Expected a finite point');
  }
  return new Vector3().fromArray(value);
}

export function surfaceNormal(value) {
  const n=point3(value);
  if (Math.abs(n.lengthSq()-1)>1e-4) throw RangeError('Expected a unit surface normal');
  return n.normalize();
}

// Uniformly scaled model matrices are also unsuitable. All coordinates crossing
// this boundary are already in metres.
export function rigidMatrix(m) {
  if (m?.length!==16) throw TypeError('Expected a column-major rigid matrix');
  for (let i=0;i<16;i++) if (!Number.isFinite(m[i])) throw TypeError('Invalid matrix element');
  const x=new Vector3().fromArray(m), y=new Vector3().fromArray(m,4), z=new Vector3().fromArray(m,8);
  if (Math.max(Math.abs(x.lengthSq()-1),Math.abs(y.lengthSq()-1),Math.abs(z.lengthSq()-1),
    Math.abs(x.dot(y)),Math.abs(x.dot(z)),Math.abs(y.dot(z)),Math.abs(x.cross(y).dot(z)-1),
    Math.abs(m[3]),Math.abs(m[7]),Math.abs(m[11]),Math.abs(m[15]-1))>1e-4) {
    throw RangeError('Expected a right-handed rigid matrix');
  }
  return m;
}

export function indexFeet(fit,rows) {
  const byId=new Map();
  for (const row of rows) {
    if (!fit.contacts.some(c=>c.id===row.id) || byId.has(row.id) ||
        typeof row.stance!=='boolean' || !Number.isFinite(row.weight) ||
        row.weight<0 || row.weight>1) throw TypeError('Invalid support phase');
    byId.set(row.id,row);
  }
  return byId;
}

/** Re-probe the planted patch, never the moving toe. Weight blending belongs
 * to the joint solve so a partially loaded foot has only one lock position.
 * Discard previous on discontinuities such as pose seeks or respawns.
 */
export function resolveSupportTargets({fit,phase,worldByBone,sampleGround,previous}) {
  const byId=indexFeet(fit,phase);
  const next={};
  const supports=fit.contacts.map(({id,chain,at})=>{
    const foot=byId.get(id);
    const stance=foot?.stance??false, weight=foot?.weight??0;
    const absent={id,stance,weight,at:null,normal:null,status:'unverified'};
    const end=worldByBone?.[chain.at(-1)];
    if (!foot || !end || !sampleGround) return absent;
    const toe=point3(at).applyMatrix4({elements:rigidMatrix(end)});
    const start=worldByBone[chain[0]];
    const hip=start ? new Vector3().fromArray(rigidMatrix(start),12) : toe;
    const origin=worldByBone.root ? new Vector3().fromArray(rigidMatrix(worldByBone.root),12) : hip;
    const old=stance && weight>0 && previous?.[id];
    // A jump larger than the full stance span cannot be a continuous step.
    // Compare uncorrected frame origins, not toe drift accumulated during stance.
    const locked=old && origin.distanceTo(point3(old.origin))<=Math.max(.5,2*hip.distanceTo(toe));
    const probe=locked ? point3(old.at) : toe;
    const sample=sampleGround(probe.toArray());
    if (sample==null) {
      if (locked) next[id]={at:probe.toArray(),origin:origin.toArray()};
      return absent;
    }
    const ground=point3(sample.at), normal=surfaceNormal(sample.normal);
    if (locked) {
      // A moving surface may change its height. Retain both tangent coordinates.
      probe.addScaledVector(normal,ground.sub(probe).dot(normal));
      ground.copy(probe);
    }
    if (stance && weight>0) next[id]={at:ground.toArray(),origin:origin.toArray()};
    return {id,stance,weight,at:ground.toArray(),normal:normal.toArray()};
  });
  return {supports,next};
}
