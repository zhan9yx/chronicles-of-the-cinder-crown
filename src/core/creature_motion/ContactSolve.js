import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { commitJoint, jointLimits } from './JointConstraints.js';
import { indexFeet, point3, rigidMatrix, surfaceNormal } from './SupportTargets.js';

const zero=[0,0,0];
const unit=new Vector3(1,1,1);
const eps=1e-9;

// Temporary forward kinematics. Never read the last rendered position, traverse
// mesh children or touch a live joint. Clones retain their own parentId links.
export function poseFrame({joints,pose,actorWorld}) {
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
    n.angles[0]=r.x; n.angles[1]=r.y; n.angles[2]=r.z;
    rotation[n.id]=n.angles;
    update(n);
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
    set(n,euler.x,euler.y,euler.z);
  }
  return {nodes,main,set,orient,move,update,refresh,result:()=>({mainDelta:delta.toArray(),rotation})};
}

export function poseWorldByBone(input) {
  const {nodes}=poseFrame(input);
  const world=Object.create(null);
  for (const n of Object.values(nodes)) world[n.id]=new Matrix4().compose(n.at,n.q,unit).elements;
  return world;
}

function limb(frame,c,row) {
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
  return {chain,tip,up,target,normal,ankleQ,goal,links,lengths,separate,end,weight:row.weight,id:c.id};
}

function lowerToReach(frame,legs) {
  if (!frame.main) return;
  const down=new Vector3();
  let correction=0;
  for (const {chain,lengths,goal,normal,weight} of legs) {
    const reach=lengths.reduce((a,b)=>a+b,0);
    const offset=chain[0].at.clone().sub(goal);
    const height=offset.dot(normal);
    if (height<=0 || offset.lengthSq()<=reach*reach) continue;
    const lateralSq=Math.max(0,offset.lengthSq()-height*height);
    // Do not drag the body towards an unreachable ledge or move the actor.
    const drop=Math.min(reach*.2,height-Math.sqrt(Math.max(0,reach*reach-lateralSq)))*weight;
    if (drop>correction) {
      correction=drop;
      down.copy(normal).multiplyScalar(-drop);
    }
  }
  if (correction>eps) frame.move(down);
}

// Pick a consistent flexion plane in the proximal parent's frame. A pre-bent
// bind pose (including an offset embedded pad) takes precedence over the pole.
function kneePole({chain,links,id},axis) {
  const [a,b]=links;
  const rest=a.z*(-b.y)-b.z*(-a.y);
  let sign=Math.abs(rest)>eps ? Math.sign(rest) : id.startsWith('F') ? -1 : 1;
  if (chain[1].limits.rx[0]===0) sign=1;
  if (chain[1].limits.rx[1]===0) sign=-1;
  const parent=chain[0].parent.q;
  const pole=new Vector3(0,0,sign).applyQuaternion(parent);
  pole.addScaledVector(axis,-pole.dot(axis));
  if (pole.lengthSq()<eps) {
    pole.set(sign,0,0).applyQuaternion(parent);
    pole.addScaledVector(axis,-pole.dot(axis));
  }
  return pole.normalize();
}

function positions(leg) {
  const {chain,lengths,goal}=leg, start=chain[0].at;
  const axis=goal.clone().sub(start), d=axis.length();
  if (d>eps) axis.divideScalar(d);
  else axis.set(0,-1,0).applyQuaternion(chain[0].parent.q);
  if (lengths.length<=1) return [start,goal];
  const pole=kneePole(leg,axis);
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

function solveLeg(frame,leg) {
  const {chain,links,end,separate,ankleQ,weight}=leg;
  const before=weight<1 ? chain.map(n=>n.angles.slice()) : null;
  const points=positions(leg);
  const a=new Vector3(), b=new Vector3(), q=new Quaternion();
  for (let i=0;i<links.length;i++) {
    const n=chain[i];
    if (i) frame.update(n);
    a.copy(links[i]).applyQuaternion(n.q);
    b.copy(points[i+1]).sub(n.at);
    if (a.lengthSq()>eps*eps && b.lengthSq()>eps*eps) {
      q.setFromUnitVectors(a.normalize(),b.normalize()).multiply(n.q);
      frame.orient(n,q);
    }
  }
  if (separate) frame.orient(end,ankleQ);
  if (before) chain.forEach((n,i)=>{
    const blend=k=>before[i][k]+weight*(n.angles[k]-before[i][k]);
    frame.set(n,blend(0),blend(1),blend(2));
  });
}

function measure({id,end,tip,up,target,normal}) {
  const error=tip.applyQuaternion(end.q).add(end.at).sub(target);
  const distanceM=error.length(), normalM=error.dot(normal);
  const tangentM=error.addScaledVector(normal,-normalM).length();
  const angleRad=up.applyQuaternion(end.q).angleTo(normal);
  return {id,distanceM,normalM,tangentM,angleRad};
}

/** Only active contacts constrain the pose. Residuals describe the final,
 * limited pose, including the unapplied part of a weight transfer.
 */
export function solveGroundPose({fit,pose,joints,actorWorld,supports,allowMain=true,clearSwing=false}) {
  const frame=poseFrame({joints,pose,actorWorld});
  const rows=indexFeet(fit,supports);
  const legs=[], missing=[];
  for (const c of fit.contacts) {
    const row=rows.get(c.id);
    if (row && (!row.stance || !row.weight)) continue;
    if (!row?.at || !row.normal || row.status==='unverified') {
      missing.push({id:c.id,status:'unverified'});
      continue;
    }
    legs.push(limb(frame,c,row));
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
    const depth=point3(row.at).sub(pad).dot(normal);
    if (depth<=eps) continue;
    const at=pad.addScaledVector(normal,depth).toArray();
    solveLeg(frame,limb(frame,c,{...row,at,weight:1}));
  }
  return {pose:frame.result(),residuals:legs.map(measure).concat(missing)};
}
