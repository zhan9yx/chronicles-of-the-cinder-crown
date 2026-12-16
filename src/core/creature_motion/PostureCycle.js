import { Euler, Matrix4, Vector3 } from 'three';
import { bipedLegs } from './BipedSwing.js';

const zero=[0,0,0];
const neutral={mainDelta:zero,rotation:{}};
const flex={
  // pelvis, chest, upper leg, lower leg, foot
  crouch:[.12,.15,-.89,1.35,-.58],
  sit:[0,.08,-1.48,1.48,0],
  // Share the quarter turn across the pelvis and thorax within their limits.
  lie_down:[-1.38,1.38-Math.PI/2,1.38-Math.PI/2,0,0],
};
function point(a) {
  if (a?.length!==3 || ![a[0],a[1],a[2]].every(Number.isFinite)) throw TypeError('Invalid pose point');
  return new Vector3().fromArray(a);
}
function frame(surface) {
  const at=point(surface.at), up=point(surface.normal), forward=point(surface.forward);
  if (Math.max(Math.abs(up.lengthSq()-1),Math.abs(forward.lengthSq()-1),Math.abs(up.dot(forward)))>1e-4)
    throw RangeError('Expected orthonormal posture surface');
  return {at,up,basis:new Matrix4().makeBasis(new Vector3().crossVectors(up,forward),up,forward)};
}

// Only walk the ancestors of the measured marker, with bind pivots and
// absolute Euler targets. Rendered positions may belong to an older frame.
function marker(joints,bone,at,rotation) {
  const value=point(at);
  const visited=new Set();
  while (bone!=null && !(bone==='root' && !joints.root)) {
    if (!Object.hasOwn(joints,bone) || visited.has(bone)) throw TypeError('Invalid marker ancestry');
    visited.add(bone);
    const {parentId,pivotLocal:p}=joints[bone];
    const angles=rotation[bone]??zero;
    value.applyEuler(new Euler(...angles)).add(point(p?.x===undefined?p:[p.x,p.y,p.z]));
    bone=parentId;
  }
  return value;
}

function targetPose(key,legs,anchor,plane,joints) {
  const [hip,chest,thigh,shin,ankle]=flex[key];
  const basis=plane?.basis??new Matrix4();
  const hips=new Euler().setFromRotationMatrix(basis.multiply(new Matrix4().makeRotationX(hip)));
  const rotation={pelvis:[hips.x,hips.y,hips.z],torso:[chest,0,0]};
  let delta=new Vector3();
  for (const {chain} of legs) {
    rotation[chain[0]]=[thigh,0,0];
    rotation[chain[1]]=[shin,0,0];
    if (chain.length>2) rotation[chain.at(-1)]=[ankle,0,0];
  }
  if (anchor) {
    const contact=joints?marker(joints,anchor.bone,anchor.at,rotation):point(anchor.at);
    delta.copy(plane.at).sub(contact);
  } else if (joints) {
    for (const {chain,at} of legs) {
      const foot=chain.at(-1);
      const rest=marker(joints,foot,at,{});
      if (plane) rest.addScaledVector(plane.up,plane.at.clone().sub(rest).dot(plane.up));
      delta.add(rest.sub(marker(joints,foot,at,rotation)));
    }
    delta.multiplyScalar(1/legs.length);
  } else delta.y=-.19;
  return {mainDelta:delta.toArray(),rotation};
}

/** surface is in actor space. A seat or bed is a service-provided target,
 * never a substitute floor for the two feet. Pass the same standing pose on
 * both legs of a transition. To interrupt enter(u), start exit(1-u).
 */
export function samplePosture({fit,key,stage,u,surface,pose=neutral,joints}) {
  const legs=bipedLegs(fit);
  if (!Object.hasOwn(flex,key) || !['enter','hold','exit'].includes(stage) ||
      !Number.isFinite(u) || u<0 || u>1) throw RangeError('Invalid posture transition');
  const id=key==='sit'?'seat':key==='lie_down'?'back':null;
  if (id && !surface) return {ok:false,reason:'missing_surface'};
  const anchor=id && fit.anchors?.find(a=>a.id===id);
  if (id && !anchor) return {ok:false,reason:'missing_anchor'};
  const source=Array.isArray(joints)?Object.fromEntries(joints.map(j=>[j.name,j])):joints;
  const plane=surface?frame(surface):null;
  const t=stage==='enter'?u:stage==='exit'?1-u:1;
  const amount=t*t*(3-2*t);
  const target=targetPose(key,legs,anchor,plane,source);
  const mix=(a,b)=>point(a).lerp(point(b),amount).toArray();
  const rotation=Object.fromEntries(Object.entries(pose.rotation).map(([k,v])=>[k,point(v).toArray()]));
  if (amount>0) for (const [bone,value] of Object.entries(target.rotation))
    rotation[bone]=mix(rotation[bone]??zero,value);
  const mainDelta=mix(pose.mainDelta,target.mainDelta);
  const weight=id?1-amount:1;
  const supports=legs.map(({id,chain,at})=>{
    const row={id,stance:weight>0,weight};
    if (!source || key!=='crouch' || !plane) return {...row,at:null,normal:null,status:'unverified'};
    const sole=marker(source,chain.at(-1),at,{});
    sole.addScaledVector(plane.up,plane.at.clone().sub(sole).dot(plane.up));
    return {...row,at:sole.toArray(),normal:plane.up.toArray()};
  });
  return {ok:true,pose:{mainDelta,rotation},supports,...(!source?{status:'unverified'}:{})};
}
