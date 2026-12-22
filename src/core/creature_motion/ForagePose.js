import { Quaternion, Vector3 } from 'three';
import { poseFrame, solveGroundPose } from './ContactSolve.js';
import { point3, surfaceNormal } from './SupportTargets.js';

const clamp=(x,bound)=>Math.max(-bound,Math.min(bound,x));
const hasOwn=(obj,key)=>obj!=null && Object.prototype.hasOwnProperty.call(obj,key);
const DANGEROUS_KEYS=new Set(['__proto__','constructor','prototype']);
const DEFAULT_ANCHOR_IDS=Object.freeze(['muzzle']);
const DEFAULT_BROWSE_PITCHES=Object.freeze([
  ['pelvis',.16],
  ['torso',.2],
  ['neck_0',.34],
  ['neck_1',.34],
  ['head',.3],
]);

function isPlainRecord(value) {
  if (value===null || typeof value!=='object' || Array.isArray(value)) return false;
  const proto=Object.getPrototypeOf(value);
  return proto===Object.prototype || proto===null;
}

function isBaseOnlyContact(contact,mainId) {
  return Boolean(contact && contact.id==='base' && Array.isArray(contact.chain) &&
    contact.chain.length===1 && contact.chain[0]===mainId);
}

// Resolve a mouth-like anchor by exact id first, then via explicit per-binding
// calibration aliases only. Never infer an alias from bone names or map saddle.
function resolveAnchor(anchors,anchorIds,anchorAliases) {
  if (anchorAliases!==undefined && anchorAliases!==null) {
    if (!isPlainRecord(anchorAliases)) return {anchor:null,reason:'invalid_anchor_aliases'};
    for (const key of DANGEROUS_KEYS) {
      if (hasOwn(anchorAliases,key)) return {anchor:null,reason:'dangerous_key'};
    }
    if (hasOwn(anchorAliases,'saddle') && anchorAliases.saddle==='seat') {
      return {anchor:null,reason:'disallowed_anchor_alias'};
    }
  }
  if (!Array.isArray(anchors) || anchors.length===0) return {anchor:null,reason:'missing_anchor'};
  const ids=Array.isArray(anchorIds) && anchorIds.length>0 ? anchorIds : DEFAULT_ANCHOR_IDS;
  for (const id of ids) {
    const exact=anchors.find(a=>a && a.id===id);
    if (exact) return {anchor:exact,reason:null};
  }
  if (anchorAliases) {
    for (const id of ids) {
      const aliased=anchors.find(a=>a && typeof a.id==='string' && !DANGEROUS_KEYS.has(a.id) &&
        hasOwn(anchorAliases,a.id) && anchorAliases[a.id]===id);
      if (aliased) return {anchor:aliased,reason:null};
    }
  }
  return {anchor:null,reason:'missing_anchor'};
}

function browseChain(joints) {
  const source=Array.isArray(joints) ? Object.fromEntries(joints.map(j=>[j.name,j])) : (joints??{});
  const rows=[];
  const seen=new Set();
  for (const [name,pitch] of DEFAULT_BROWSE_PITCHES) {
    if (hasOwn(source,name)) {
      rows.push([name,pitch]);
      seen.add(name);
    } else if (name==='torso' && hasOwn(source,'body') && !seen.has('body')) {
      rows.push(['body',pitch]);
      seen.add('body');
    }
  }
  if (!seen.has('neck_0') && !seen.has('neck_1') && hasOwn(source,'neck')) {
    const headIdx=rows.findIndex(([name])=>name==='head');
    if (headIdx>=0) rows.splice(headIdx,0,['neck',.34]);
    else rows.push(['neck',.34]);
  }
  return rows;
}

// Preserve a stance in the absence of terrain input. A caller with measured
// ground points can pass the same supports used by the final contact solve.
function stance(frame,fit,normal) {
  let span=Infinity;
  const feet=fit.contacts.map(({id,chain,at})=>{
    const tip=point3(at), end=frame.nodes[chain.at(-1)];
    const length=chain.slice(1).reduce((s,k)=>s+frame.nodes[k].pivot.length(),tip.length());
    span=Math.min(span,length);
    tip.applyQuaternion(end.q).add(end.at);
    return {id,stance:true,weight:1,at:tip.toArray(),normal:normal.toArray()};
  });
  return {feet,span:Number.isFinite(span)?span:0};
}

/** Limited cyclic coordinate descent, distal to proximal. Keep torso tilt
 * small even when the main joint has a wide range for unrelated actions.
 */
function bend(frame,path,muzzle,food,start,maxPasses=6) {
  const from=new Vector3(), to=new Vector3(), turn=new Quaternion();
  const end=frame.nodes[path[0]?.id] ?? null;
  if (!end) return new Vector3();
  const tip=()=>from.copy(muzzle).applyQuaternion(end.q).add(end.at);
  for (let pass=0;pass<maxPasses;pass++) {
    const error=tip().distanceToSquared(food);
    if (error<1e-10) break;
    for (let i=0;i<path.length;i++) {
      const n=path[i];
      tip().sub(n.at);
      to.copy(food).sub(n.at);
      if (from.lengthSq()<1e-12 || to.lengthSq()<1e-12) continue;
      turn.setFromUnitVectors(from.normalize(),to.normalize()).multiply(n.q);
      frame.orient(n,turn);
      if (n===frame.main) {
        const [x,y,z]=n.angles;
        frame.set(n,start[0]+clamp(x-start[0],.32),start[1]+clamp(y-start[1],.16),
          start[2]+clamp(z-start[2],.08));
      }
      for (let j=i-1;j>=0;j--) frame.update(path[j]);
    }
    if (Math.abs(error-tip().distanceToSquared(food))<1e-11) break;
  }
  return tip().clone();
}

function carriesFeet(frame,contacts) {
  const loaded=new Set();
  for (const {chain} of contacts) {
    for (let n=frame.nodes[chain[0]]?.parent;n?.id;n=n.parent) loaded.add(n.id);
  }
  return loaded;
}

// If a knee or ankle hits its stop, back off the body shift. Re-fit only
// the free neck and head after that. Never relax an existing contact lock
// just to make the nose appear to have arrived.
function bearingPose(input,base,posed,loaded,lean,allowMain,maxFootDriftM) {
  const solve=pose=>solveGroundPose({...input,pose,allowMain});
  const planted=result=>result.residuals.length===input.fit.contacts.length &&
    result.residuals.every(s=>s.status!=='unverified' && s.distanceM<=maxFootDriftM);
  const full=solve(posed);
  if (planted(full)) return {pose:full.pose,planted:true,residuals:full.residuals};
  // A deep drop can fold the forelegs beyond their stops. Transfer the
  // same load horizontally instead. Let the rear reach set the height.
  const torso=Object.keys(posed.rotation).filter(id=>loaded.has(id));
  const shifted=allowMain ? base.mainDelta.map((v,i)=>v+lean[i]) : base.mainDelta.slice();
  function trial(weight) {
    const mix=(a,b)=>b.map((v,i)=>(a?.[i]??0)*(1-weight)+v*weight);
    const rotation={...posed.rotation};
    for (const k of torso) rotation[k]=mix(base.rotation[k],posed.rotation[k]);
    return solve({rotation,mainDelta:allowMain ? mix(base.mainDelta,shifted) : base.mainDelta.slice()});
  }
  let best=trial(0);
  if (!planted(best)) {
    // Keep feet strictly on the ground plane rather than leaving the body sunk below y=0.
    const groundedBase=solve(base);
    return {pose:groundedBase.pose,planted:false,residuals:groundedBase.residuals};
  }
  let lo=0,hi=1;
  for (let pass=0;pass<8;pass++) {
    const mid=(lo+hi)/2, candidate=trial(mid);
    if (planted(candidate)) {best=candidate;lo=mid;}
    else hi=mid;
  }
  return {pose:best.pose,planted:true,residuals:best.residuals};
}

export function solveForage({browseTime,...input}) {
  if (!Number.isFinite(browseTime) || !input.target || !input.normal) return reach(input);
  // A high-necked grazer first transfers weight onto its forelegs. Reach
  // from that posture, then interpolate the approach and chewing recovery.
  const {pose,fit,joints,actorWorld}=input;
  const resolved=resolveAnchor(fit?.anchors,input.anchorIds,input.anchorAliases);
  if (!resolved.anchor) {
    return {pose,reachable:false,residualM:null,status:'unverified',reason:resolved.reason};
  }
  const chainRows=browseChain(joints);
  const preparedRotation={...pose.rotation};
  for (const [name,pitch] of chainRows) preparedRotation[name]=[pitch,0,0];
  const prepared={mainDelta:[0,0,0],rotation:preparedRotation};
  const result=reach({...input,pose:prepared});
  if (result.status==='unverified') return {...result,pose};
  const u=((browseTime%4.8)+4.8)%4.8;
  const stage=u<1?'lower':u<2.9?'browse':u<3.85?'raise':'chew';
  if (stage==='browse') return {...result,stage};
  const q=stage==='lower'?u:stage==='raise'?(3.85-u)/.95:0;
  const weight=q*q*(3-2*q);
  const mix=(a,b)=>b.map((v,i)=>(a?.[i]??0)*(1-weight)+v*weight);
  const rotation={...pose.rotation};
  for (const [name] of chainRows) {
    const targetRot=result.pose.rotation[name];
    if (!targetRot) continue;
    const rest=name==='head'?[.12,.09*Math.sin(browseTime),0]:[0,0,0];
    rotation[name]=mix(rest,targetRot);
  }
  const next={rotation,mainDelta:mix([0,0,0],result.pose.mainDelta)};
  const frame=poseFrame({joints,pose:next,actorWorld}),n=frame.nodes[resolved.anchor.bone];
  const residualM=point3(resolved.anchor.at).applyQuaternion(n.q).add(n.at).distanceTo(point3(input.target));
  return {stage,pose:next,residualM,reachable:false,anchorId:resolved.anchor.id};
}

function reach({
  fit,
  joints,
  pose,
  actorWorld,
  target,
  normal,
  supports,
  anchorIds,
  anchorAliases,
  allowMain=true,
  freezeLoaded=false,
  maxResidualM=.001,
  maxFootDriftM=1e-5,
  maxPasses=allowMain?6:12,
}) {
  if (!Number.isFinite(maxResidualM) || maxResidualM<=0) throw RangeError('Invalid forage residual tolerance');
  if (!Number.isFinite(maxFootDriftM) || maxFootDriftM<=0) throw RangeError('Invalid forage foot tolerance');
  if (!Number.isInteger(maxPasses) || maxPasses<1) throw RangeError('Invalid forage pass count');
  const frame=poseFrame({pose,joints,actorWorld});
  const missing=reason=>({pose:frame.result(),reachable:false,residualM:null,status:'unverified',reason});
  if (!fit) return missing('missing_fit');
  const resolved=resolveAnchor(fit.anchors,anchorIds,anchorAliases);
  const anchor=resolved.anchor;
  if (!anchor) return missing(resolved.reason);
  if (target==null) return missing('missing_target');
  if (normal==null) return missing('missing_normal');
  if (!frame.main) return missing('missing_main');
  const contacts=Array.isArray(fit.contacts)?fit.contacts:[];
  const footContacts=contacts.filter(c=>!isBaseOnlyContact(c,frame.main.id));
  const path=[];
  for (let n=frame.nodes[anchor.bone];n?.id;n=n.parent) {
    if (footContacts.some(c=>c.chain.includes(n.id))) return missing('foot_bound_anchor');
    path.push(n);
    if (n===frame.main) break;
  }
  if (path.length<2 || path.at(-1)!==frame.main) return missing('detached_anchor');
  const food=point3(target), up=surfaceNormal(normal), muzzle=point3(anchor.at);
  const contactFit=footContacts.length===contacts.length ? fit : {...fit,contacts:footContacts};
  const {feet,span}=stance(frame,contactFit,up);
  const loaded=carriesFeet(frame,footContacts);
  if (loaded.has(anchor.bone)) return missing('foot_bound_anchor');
  if (supports && footContacts.some(({id})=>{
    const s=supports.find(row=>row.id===id);
    return !s?.stance || !s.weight || !s.at || !s.normal || s.status==='unverified';
  })) return missing('missing_support');
  const start=frame.main.angles.slice();
  const activePath=freezeLoaded ? path.filter(n=>!loaded.has(n.id)) : path;
  if (activePath.length===0) return missing('locked_chain');
  const at=bend(frame,activePath,muzzle,food,start,maxPasses);
  const error=food.clone().sub(at), vertical=error.dot(up);
  if (allowMain && !freezeLoaded && span>0 && error.lengthSq()>1e-10) {
    // Keep the centre of mass inside the stance. Translation is limited by leg
    // length, independent of how far away the user places the food.
    const offset=error.addScaledVector(up,-vertical).clampLength(0,.09*span);
    offset.addScaledVector(up,Math.max(-.22*span,Math.min(0,vertical)));
    frame.move(offset);
    bend(frame,activePath,muzzle,food,start,maxPasses);
  }
  let result;
  if (footContacts.length===0 || freezeLoaded) {
    result={pose:frame.result(),planted:true,residuals:[]};
  } else {
    const contactInput={fit:contactFit,joints,actorWorld,supports:supports??feet};
    const lean=food.clone().sub(frame.main.at);
    lean.addScaledVector(up,-lean.dot(up)).clampLength(0,.25*span);
    lean.applyQuaternion(frame.main.parent.q.clone().invert());
    result=bearingPose(contactInput,pose,frame.result(),loaded,lean.toArray(),allowMain,maxFootDriftM);
  }
  const final=poseFrame({joints,pose:result.pose,actorWorld});
  const free=path.filter(n=>!loaded.has(n.id)).map(n=>final.nodes[n.id]);
  const endNode=final.nodes[anchor.bone];
  const residualM=free.length>0
    ? bend(final,free,muzzle,food,start,maxPasses).distanceTo(food)
    : point3(anchor.at).applyQuaternion(endNode.q).add(endNode.at).distanceTo(food);
  const reachable=residualM<=maxResidualM && result.planted;
  const reason=reachable ? undefined : (!result.planted ? 'unplanted_foot' : 'residual_exceeded');
  return {
    pose:final.result(),
    residualM,
    reachable,
    planted:result.planted,
    residuals:result.residuals,
    anchorId:anchor.id,
    ...(reason ? {reason} : {}),
  };
}
