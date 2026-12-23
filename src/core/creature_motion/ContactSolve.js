import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { commitJoint, jointLimits } from './JointConstraints.js';
import { indexFeet, point3, rigidMatrix, surfaceNormal } from './SupportTargets.js';

const zero=[0,0,0];
const unit=new Vector3(1,1,1);
const eps=1e-9;
const angleTol=1e-9;
const tmpA=new Vector3(), tmpB=new Vector3(), tmpQ=new Quaternion(), tmpPad=new Vector3();

// Temporary forward kinematics. Never read the last rendered position, traverse
// mesh children or touch a live joint. Clones retain their own parentId links.
function createFrame({joints,pose,actorWorld}) {
  const actor={at:new Vector3(),q:new Quaternion()};
  if (actorWorld!==undefined) {
    const m=new Matrix4().fromArray(rigidMatrix(actorWorld));
    actor.at.setFromMatrixPosition(m);
    actor.q.setFromRotationMatrix(m).normalize();
  }
  const source=Array.isArray(joints) ? Object.fromEntries(joints.map(j=>[j.name,j])) : joints;
  const ids=Object.keys(source);
  const marked=ids.filter(id=>source[id].main);
  if (marked.length>1) throw TypeError('Multiple translating joints');
  const mainId=marked[0]??ids.find(id=>id!=='root' && source[id].parentId==='root')??
    ids.find(id=>id!=='root' && source[id].parentId==null);
  const rotation={...pose.rotation}, delta=point3(pose.mainDelta);
  const nodes=Object.create(null), ordered=[];
  const euler=new Euler(), commit={main:true,rotation:{},limits:null};
  function update(n) {
    n.at.copy(n.pivot);
    if (n.id===mainId) n.at.add(delta);
    n.at.applyQuaternion(n.parent.q).add(n.parent.at);
    n.q.setFromEuler(euler.fromArray(n.angles)).premultiply(n.parent.q);
  }
  function set(n,x,y,z) {
    const r=commit.rotation;
    r.x=x; r.y=y; r.z=z;
    commit.limits=n.limits;
    commitJoint(commit);
    const clamped=!(Math.abs(r.x-x)<=eps && Math.abs(r.y-y)<=eps && Math.abs(r.z-z)<=eps);
    n.angles[0]=r.x; n.angles[1]=r.y; n.angles[2]=r.z;
    rotation[n.id]=n.angles;
    update(n);
    return clamped;
  }
  function visit(id) {
    if (nodes[id]) return nodes[id];
    if (nodes[id]===null || !Object.hasOwn(source,id)) throw TypeError('Broken skeleton at '+id);
    nodes[id]=null;
    const {parentId,pivotLocal:p,limits}=source[id];
    const parent=parentId==null || (parentId==='root' && !source.root) ? actor : visit(parentId);
    const pivot=point3(p?.x===undefined?p:[p.x,p.y,p.z]);
    const n={id,parent,pivot,at:new Vector3(),q:new Quaternion(),angles:[0,0,0],
      limits:limits?.rx && limits.ry && limits.rz ? limits : jointLimits(id,id===mainId,limits)};
    if (Object.hasOwn(rotation,id)) {
      const r=point3(rotation[id]);
      set(n,r.x,r.y,r.z);
    } else update(n);
    ordered.push(n);
    return nodes[id]=n;
  }
  for (const id of ids) visit(id);
  const main=nodes[mainId];
  function refresh() {
    for (const n of ordered) update(n);
  }
  function move(offset) {
    if (!main) return;
    delta.add(offset.applyQuaternion(main.parent.q.clone().invert()));
    refresh();
  }
  const local=new Quaternion();
  function orient(n,q) {
    local.copy(n.parent.q).invert().multiply(q).normalize();
    euler.setFromQuaternion(local,'XYZ');
    return set(n,euler.x,euler.y,euler.z);
  }
  return {nodes,main,set,orient,move,update,refresh,rotation,result:()=>({mainDelta:delta.toArray(),rotation})};
}

export function poseFrame(input) {
  const {nodes,main,set,orient,move,update,refresh,result}=createFrame(input);
  return {nodes,main,set,orient,move,update,refresh,result};
}

export function poseWorldByBone(input) {
  const {nodes}=poseFrame(input);
  const world=Object.create(null);
  for (const n of Object.values(nodes)) world[n.id]=new Matrix4().compose(n.at,n.q,unit).elements;
  return world;
}

function resolveExplicitBendSign(c, fit) {
  const preset = fit?.preset ?? '';
  if (preset === 'arachnid') return 1;
  if (c.bendSign === -1 || c.bendSign === 1) return c.bendSign;
  const byId = fit?.bendSign && typeof fit.bendSign === 'object' ? fit.bendSign[c.id] : undefined;
  if (byId === -1 || byId === 1) return byId;
  if (typeof fit?.bendSign === 'number' && (fit.bendSign === -1 || fit.bendSign === 1)) {
    const isQuad = c.id === 'FL' || c.id === 'FR' || c.id === 'BL' || c.id === 'BR';
    if ((preset === 'avian' || preset === 'digitigrade_biped') && fit.bendSign > 0) return -1;
    if (isQuad) return null;
    return fit.bendSign;
  }
  return null;
}

function limb(frame,c,row,fit) {
  const chain=c.chain.map(id=>frame.nodes[id]);
  if (chain.some((n,i)=>!n || (i && n.parent!==chain[i-1]))) throw TypeError('Broken support chain');
  const end=chain.at(-1), tip=point3(c.at), up=surfaceNormal(c.up);
  const target=point3(row.at), normal=surfaceNormal(row.normal);
  // A separate ankle rotates about its own pivot. With an embedded sole the
  // second link goes to the pad itself, so sole angle remains an observation.
  const separate=chain.length>=3 || tip.lengthSq()<eps*eps;
  const ankleQ=new Quaternion().setFromUnitVectors(up.clone().applyQuaternion(end.q),normal).multiply(end.q);
  const goal=separate ? target.clone().sub(tip.clone().applyQuaternion(ankleQ)) : target;
  const links=chain.slice(1).map(n=>n.pivot);
  if (!separate) links.push(tip);
  const lengths=links.map(v=>v.length());
  const bendSign=resolveExplicitBendSign(c,fit);
  const preset=fit?.preset??null;
  const restLen=links.length===2 ? links[0].clone().add(links[1]).length() : lengths.reduce((a,b)=>a+b,0);
  return {chain,tip,up,target,normal,ankleQ,goal,links,lengths,restLen,separate,end,weight:row.weight,id:c.id,bendSign,preset};
}

function lowerToReach(frame,legs) {
  if (!frame.main) return;
  const down=new Vector3();
  let correction=0;
  for (const {chain,lengths,restLen,goal,normal,weight,preset} of legs) {
    // Arched arachnid/insect limbs scuttle horizontally via yaw + upward roll; never slam pelvis underground.
    if (preset==='arachnid') continue;
    const fullReach=lengths.reduce((a,b)=>a+b,0);
    const reach=(lengths.length===2 && restLen>eps && restLen<fullReach)
      ? (preset==='heavy' ? Math.max(restLen,fullReach*0.965) : restLen)
      : fullReach;
    const offset=chain[0].at.clone().sub(goal);
    const height=offset.dot(normal);
    if (height<=0 || offset.lengthSq()<=reach*reach) continue;
    const lateralSq=Math.max(0,offset.lengthSq()-height*height);
    // Do not drag the body towards an unreachable ledge or move the actor.
    const maxDrop = preset==='heavy' ? Math.min(reach*0.06, 0.06) : reach*0.2;
    const drop=Math.min(maxDrop,height-Math.sqrt(Math.max(0,reach*reach-lateralSq)))*weight;
    if (drop>correction) {
      correction=drop;
      down.copy(normal).multiplyScalar(-drop);
    }
  }
  if (correction>eps) frame.move(down);
}

// Pick the anatomical flexion sign in the proximal parent's frame, unified with
// `data/motion_library/v2/rig_topologies.json`:
// - Quadruped foreleg carpus (FL, FR): +1 (poleLocal = [0, 0, +1], rx >= 0)
// - Quadruped hindleg hock (BL, BR): -1 (poleLocal = [0, 0, -1], rx <= 0)
// - Avian / digitigrade intertarsal (L, R): -1 (poleLocal = [0, 0, -1], rx <= 0)
// - Humanoid knee (L, R): +1 (poleLocal = [0, 0, +1], rx >= 0)
function resolveCanonicalBendSign({chain,links,id,bendSign,preset}) {
  if (bendSign===-1 || bendSign===1) return bendSign;
  // A one-way physical stop overrides an inferred species default. Never
  // try a second pole on the following frame just because the pad moved.
  const [minPitch,maxPitch]=chain[1].limits.rx;
  if (minPitch===0 && maxPitch>0) return 1;
  if (maxPitch===0 && minPitch<0) return -1;
  if (preset==='avian' || preset==='digitigrade_biped') return -1;
  if (preset==='humanoid') return 1;
  if (preset!=='amphibian' && typeof id==='string') {
    if (id==='FL' || id==='FR' || id.startsWith('F')) return 1;
    if (id==='BL' || id==='BR' || id.startsWith('B')) return -1;
  }
  const [a,b]=links;
  const rest=a.z*(-b.y)-b.z*(-a.y);
  let sign=Math.abs(rest)>eps ? Math.sign(rest) : 1;
  if (chain[1].limits.rx[0]===0) sign=1;
  if (chain[1].limits.rx[1]===0) sign=-1;
  return sign;
}

function isLockedAnatomicalPole({bendSign,preset,id}) {
  if (preset==='amphibian') return false;
  if (bendSign===-1 || bendSign===1) return true;
  if (preset==='avian' || preset==='digitigrade_biped' || preset==='humanoid') return true;
  if (preset==='ungulate' || preset==='equine' || preset==='ruminant' ||
      preset==='canid' || preset==='canid_felid' || preset==='swine_bear' ||
      preset==='heavy' || preset==='plantigrade' || preset==='arachnid') return true;
  if (typeof id==='string' && (id==='FL' || id==='FR' || id==='BL' || id==='BR')) return true;
  return false;
}

function poleVector(chain,axis,sign,archedUp=false) {
  const parent=chain[0].parent.q;
  const pole=(archedUp ? new Vector3(0,1,0) : new Vector3(0,0,sign)).applyQuaternion(parent);
  pole.addScaledVector(axis,-pole.dot(axis));
  if (pole.lengthSq()<eps) {
    pole.set(sign,0,0).applyQuaternion(parent);
    pole.addScaledVector(axis,-pole.dot(axis));
  }
  return pole.normalize();
}

function positions(leg,sign) {
  const {chain,lengths,goal}=leg, start=chain[0].at;
  const axis=goal.clone().sub(start), d=axis.length();
  if (d>eps) axis.divideScalar(d);
  else axis.set(0,-1,0).applyQuaternion(chain[0].parent.q);
  if (lengths.length<=1) return [start,goal];
  const archedUp=leg.preset==='arachnid' || (leg.links.length===2 && leg.links[0].y>0.05 && Math.abs(leg.links[0].x)>0.05);
  const pole=poleVector(chain,axis,sign,archedUp);
  if (lengths.length===2) {
    const [a,b]=lengths;
    const span=Math.max(eps,Math.abs(a-b),Math.min(d,a+b));
    const along=(span*span+a*a-b*b)/(2*span);
    const knee=start.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
    return [start,knee,start.clone().addScaledVector(axis,span)];
  }
  // Additional hock joints use a bounded forward/backward length projection.
  const points=chain.map(n=>n.at.clone());
  const reach=lengths.reduce((a,b)=>a+b,0);
  if (d<reach) points[1].addScaledVector(pole,.25*lengths[0]);
  const last=points.length-1;
  for (let pass=0;pass<8;pass++) {
    points[last].copy(goal);
    for (let i=last;i>0;i--) points[i-1].sub(points[i]).setLength(lengths[i-1]).add(points[i]);
    points[0].copy(start);
    for (let i=0;i<last;i++) points[i+1].sub(points[i]).setLength(lengths[i]).add(points[i]);
    if (points[last].distanceToSquared(goal)<1e-10) break;
  }
  return points;
}

function snapshot(frame,chain) {
  return chain.map(n=>({
    angles:n.angles.slice(),
    at:n.at.clone(),
    q:n.q.clone(),
    owned:Object.hasOwn(frame.rotation,n.id),
  }));
}

function restore(frame,chain,saved) {
  for (let i=0;i<chain.length;i++) {
    const n=chain[i], s=saved[i];
    n.angles[0]=s.angles[0]; n.angles[1]=s.angles[1]; n.angles[2]=s.angles[2];
    n.at.copy(s.at);
    n.q.copy(s.q);
    if (s.owned) frame.rotation[n.id]=n.angles;
    else delete frame.rotation[n.id];
  }
}

function padDistance({end,tip,target}) {
  return tmpPad.copy(tip).applyQuaternion(end.q).add(end.at).distanceTo(target);
}

function bendDelta(base,chain,count) {
  let sum=0;
  for (let i=1;i<count;i++) {
    const prev=base[i].angles, cur=chain[i].angles;
    for (let k=0;k<3;k++) {
      const d=Math.atan2(Math.sin(cur[k]-prev[k]),Math.cos(cur[k]-prev[k]));
      sum+=d*d;
    }
  }
  return Math.sqrt(sum);
}

function isBetter(cand,best,distTol) {
  if (!Number.isFinite(best.distanceM)) return Number.isFinite(cand.distanceM);
  if (!Number.isFinite(cand.distanceM)) return false;
  if (cand.distanceM<best.distanceM-distTol) return true;
  if (cand.distanceM>best.distanceM+distTol) return false;
  if (cand.delta<best.delta-angleTol) return true;
  if (cand.delta>best.delta+angleTol) return false;
  // Fixed tie-break: retain the primary (legacy) pole candidate.
  return false;
}

function tryPole(frame,leg,sign,base) {
  const {chain,links,end,separate,ankleQ}=leg;
  const points=positions(leg,sign);
  let clamped=false;
  let hingeClamped=false;
  for (let i=0;i<links.length;i++) {
    const n=chain[i];
    if (i) frame.update(n);
    tmpA.copy(links[i]).applyQuaternion(n.q);
    tmpB.copy(points[i+1]).sub(n.at);
    if (tmpA.lengthSq()>eps*eps && tmpB.lengthSq()>eps*eps) {
      tmpQ.setFromUnitVectors(tmpA.normalize(),tmpB.normalize()).multiply(n.q);
      if (frame.orient(n,tmpQ)) {
        clamped=true;
        hingeClamped=true;
      }
      if (i===1 && links.length===2) {
        const archedUp=leg.preset==='arachnid' || (links[0].y>0.05 && Math.abs(links[0].x)>0.05);
        const a0=n.angles[0];
        const limitBlocksSign=(sign>0 && n.limits.rx[1]<=0) || (sign<0 && n.limits.rx[0]>=0);
        if (archedUp && a0<0) {
          frame.set(n,0,n.angles[1],n.angles[2]);
        } else if (!archedUp && (!limitBlocksSign || leg.weight<0.5) && (isLockedAnatomicalPole(leg) || leg.weight<0.5) && ((sign>0 && a0<0) || (sign<0 && a0>0))) {
          frame.set(n,0,n.angles[1],n.angles[2]);
        }
      }
    }
  }
  if (separate && frame.orient(end,ankleQ)) clamped=true;
  return {
    clamped,
    hingeClamped,
    distanceM:padDistance(leg),
    delta:base ? bendDelta(base,chain,links.length) : 0,
  };
}

function blendChain(frame,chain,before,weight) {
  for (let i=0;i<chain.length;i++) {
    const n=chain[i], prev=before[i];
    frame.set(n,
      prev[0]+weight*(n.angles[0]-prev[0]),
      prev[1]+weight*(n.angles[1]-prev[1]),
      prev[2]+weight*(n.angles[2]-prev[2]));
  }
}

function solveLeg(frame,leg) {
  const {chain,lengths,weight,links,preset}=leg;
  // Laterally splayed arched arachnid/insect limbs already keep y>=0 via horizontal yaw + upward roll;
  // running sagittal 2D IK on them snaps coxae/tibiae downward through the ground plane.
  if (preset==='arachnid' && links.length>=2 && Math.abs(links[0].x)>0.04) {
    if (chain[1] && chain[1].angles[0]<0) {
      frame.set(chain[1],0,chain[1].angles[1],chain[1].angles[2]);
    }
    return;
  }
  if (lengths.length<=1) {
    const before=weight<1 ? chain.map(n=>n.angles.slice()) : null;
    tryPole(frame,leg,1,null);
    if (before) blendChain(frame,chain,before,weight);
    return;
  }
  const initPadErr=padDistance(leg);
  const atZeroPose=chain.every(n=>Math.abs(n.angles[0])<1e-4 && Math.abs(n.angles[1])<1e-4 && Math.abs(n.angles[2])<1e-4);
  const reach=lengths.reduce((a,b)=>a+b,0);
  if (atZeroPose && initPadErr<=Math.min(1e-4,reach*1e-3)) {
    // Keep the solved channels explicit even when the initial pose is sparse.
    for (const n of chain) frame.rotation[n.id]=n.angles;
    return;
  }
  // Evaluate the canonical anatomical primary pole first. Never flip to -primary
  // when unified bendSign / rig topology locks polarity, preventing knee/hock/intertarsal inversion.
  const base=snapshot(frame,chain);
  const primary=resolveCanonicalBendSign(leg);
  const first=tryPole(frame,leg,primary,base);
  const distTol=Math.max(eps,reach*1e-9);
  const lockedPole=isLockedAnatomicalPole(leg);
  const flipFloor=Math.max(distTol,1e-4);
  const needsAlternate=!lockedPole && (
    !Number.isFinite(first.distanceM) ||
    (first.clamped && first.distanceM>flipFloor)
  );
  if (needsAlternate) {
    const firstState=snapshot(frame,chain);
    restore(frame,chain,base);
    const second=tryPole(frame,leg,-primary,base);
    if (!isBetter(second,first,distTol)) {
      restore(frame,chain,firstState);
    }
  }
  if (weight<1) blendChain(frame,chain,base.map(s=>s.angles),weight);
}

function measure({id,end,tip,up,target,normal}) {
  const error=tip.clone().applyQuaternion(end.q).add(end.at).sub(target);
  const distanceM=error.length(), normalM=error.dot(normal);
  const tangentM=error.addScaledVector(normal,-normalM).length();
  const angleRad=up.clone().applyQuaternion(end.q).angleTo(normal);
  return {id,distanceM,normalM,tangentM,angleRad};
}

function soleCrossesPlane(mesh, end, at, normal) {
  if (!mesh) return false;
  const { x, y, z } = normal.clone().applyQuaternion(end.q.clone().invert());
  const limit = at.clone().sub(end.at).dot(normal) - eps;
  const lowerBound = x * (x < 0 ? mesh.max[0] : mesh.min[0])
    + y * (y < 0 ? mesh.max[1] : mesh.min[1])
    + z * (z < 0 ? mesh.max[2] : mesh.min[2]);
  if (lowerBound >= limit) return false;
  for (const positions of mesh.positions) {
    for (let i = 0; i + 2 < positions.length; i += 3) {
      if (x * positions[i] + y * positions[i + 1] + z * positions[i + 2] < limit) return true;
    }
  }
  return false;
}

/** Only active contacts constrain the pose. Residuals describe the final,
 * limited pose, including the unapplied part of a weight transfer.
 */
export function solveGroundPose({fit,pose,joints,actorWorld,supports,allowMain=true,clearSwing=false,footMeshes}) {
  const frame=createFrame({joints,pose,actorWorld});
  const rows=indexFeet(fit,supports);
  const legs=[], missing=[];
  for (const c of fit.contacts) {
    const row=rows.get(c.id);
    if (row && (!row.stance || !row.weight)) continue;
    if (!row?.at || !row.normal || row.status==='unverified') {
      missing.push({id:c.id,status:'unverified'});
      continue;
    }
    legs.push(limb(frame,c,row,fit));
  }
  if (allowMain) lowerToReach(frame,legs);
  for (const leg of legs) solveLeg(frame,leg);
  // Re-read once after all chains to include any common ancestors.
  if (legs.length) frame.refresh();
  if (clearSwing) for (const c of fit.contacts) {
    const row=rows.get(c.id);
    if (!row?.at || !row.normal || row.status==='unverified' || (row.stance && row.weight>0)) continue;
    // A planted leg may lower the hip after the free leg's arc was sampled.
    // Correct only penetration along the sampled normal. Never pin a swing
    // to the previous footprint or lower the body a second time.
    const end=frame.nodes[c.chain.at(-1)];
    const pad=point3(c.at).applyQuaternion(end.q).add(end.at);
    const normal=surfaceNormal(row.normal);
    const floor=point3(row.at);
    const depth=floor.clone().sub(pad).dot(normal);
    // A tilted swing toe can reach the floor before its sole reference point.
    // Level that foot at its current clearance to keep the swing arc intact.
    if (depth<=eps && !soleCrossesPlane(footMeshes?.get(end.id), end, floor, normal)) continue;
    const at=pad.addScaledVector(normal,Math.max(0,depth)).toArray();
    solveLeg(frame,limb(frame,c,{...row,at,weight:1},fit));
  }
  return {pose:frame.result(),residuals:legs.map(measure).concat(missing)};
}
