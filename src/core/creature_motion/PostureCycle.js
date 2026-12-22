import { Euler, Matrix4, Vector3 } from 'three';
import { bipedLegs } from './BipedSwing.js';
import { commitJoint } from './JointConstraints.js';
import {
  createMotionRuntimeStateV2,
  evaluateMotionPoseV2,
  isMigratedV2Action,
  resolveMotionV2,
} from './MotionProgramRuntime.js';

const NON_HUMANOID_PRESETS=new Set([
  'avian','digitigrade_biped','equine','ruminant','ungulate','canid','canid_felid','swine_bear','heavy','plantigrade','winged_drake','amphibian','arachnid','aquatic',
]);

const zero=[0,0,0];
const neutral={mainDelta:zero,rotation:{}};
const hasOwn=(obj,key)=>obj!=null && Object.prototype.hasOwnProperty.call(obj,key);
const DANGEROUS_KEYS=new Set(['__proto__','constructor','prototype']);
const flex={
  // pelvis, chest, upper leg, lower leg, foot
  crouch:[.12,.15,-.89,1.35,-.58],
  sit:[0,.08,-1.48,1.48,0],
  // Share the quarter turn across the pelvis and thorax within their limits.
  lie_down:[-1.38,1.38-Math.PI/2,1.38-Math.PI/2,0,0],
};

function isPlainRecord(value) {
  if (value===null || typeof value!=='object' || Array.isArray(value)) return false;
  const proto=Object.getPrototypeOf(value);
  return proto===Object.prototype || proto===null;
}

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

function resolvePostureAnchor(anchors,id,anchorAliases) {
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
  const exact=anchors.find(a=>a && a.id===id);
  if (exact) return {anchor:exact,reason:null};
  if (anchorAliases) {
    const aliased=anchors.find(a=>a && typeof a.id==='string' && !DANGEROUS_KEYS.has(a.id) &&
      !(id==='seat' && a.id==='saddle') && hasOwn(anchorAliases,a.id) && anchorAliases[a.id]===id);
    if (aliased) return {anchor:aliased,reason:null};
  }
  return {anchor:null,reason:'missing_anchor'};
}

function clampRotationMap(source,rotation) {
  const clamped={};
  const scratch={main:true,rotation:{x:0,y:0,z:0},limits:null};
  for (const [bone,angles] of Object.entries(rotation)) {
    const node=hasOwn(source,bone)?source[bone]:null;
    if (!node?.limits) {
      clamped[bone]=angles;
      continue;
    }
    scratch.rotation.x=angles[0];
    scratch.rotation.y=angles[1];
    scratch.rotation.z=angles[2];
    scratch.limits=node.limits;
    commitJoint(scratch);
    clamped[bone]=[scratch.rotation.x,scratch.rotation.y,scratch.rotation.z];
  }
  return clamped;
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
  const rotation={pelvis:[hips.x,hips.y,hips.z]};
  if (!joints || hasOwn(joints,'torso')) rotation.torso=[chest,0,0];
  else if (hasOwn(joints,'body')) rotation.body=[chest,0,0];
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
export function samplePosture({
  fit,
  key,
  stage,
  u,
  surface,
  pose=neutral,
  joints,
  anchorAliases,
  allowPreviewGauge=false,
  maxResidualM,
  allowMain=true,
  motionProgram=null,
  topology=null,
  speciesId=null,
  simMs=1000,
  restIntent=null,
  environment=null,
  motionState=null,
  dt=0,
}) {
  // Motion Program v2 delegation: migrated posture profiles execute strictly through
  // MotionProgramRuntime with zero legacy humanoid chair-sit override double-writes.
  if (motionProgram && typeof motionProgram==='object' && isMigratedV2Action(motionProgram,key,{
    topology:topology??undefined,
    speciesId:speciesId??undefined,
    preset:fit?.preset,
    preferV2Posture:true,
  })) {
    const envInput={
      ...(environment && typeof environment==='object' ? environment : {}),
      ...(surface?.at ? { groundYM: surface.at[1] } : {}),
      ...(anchorAliases ? { anchorAliases } : {}),
    };
    if (!envInput.availableAnchors && Array.isArray(fit?.anchors)) {
      envInput.availableAnchors=fit.anchors.map(a=>typeof a==='string'?a:a?.id).filter(Boolean);
    }
    if (surface?.at && (key==='sit' || key==='humanoid_seated_rest' || key==='lie_down' || key==='humanoid_bed_sleep')) {
      const aId=(key==='sit' || key==='humanoid_seated_rest')?'seat':'back';
      envInput.anchorTargets=[
        ...(Array.isArray(envInput.anchorTargets)?envInput.anchorTargets:[]),
        { anchorId:aId, positionM:surface.at, normal:surface.normal??[0,1,0], toleranceM:maxResidualM??0.001 },
      ];
    }
    const req={
      topology:topology??undefined,
      speciesId:speciesId??undefined,
      preset:fit?.preset,
      activity:key,
      restIntent:restIntent??undefined,
      simMs,
      stage:stage??undefined,
      stageProgress01:Number.isFinite(u)?u:1,
      environment:envInput,
      preferV2Posture:true,
      preserveAllSolverBones:true,
    };
    const resolved=resolveMotionV2(motionProgram,req);
    if (!resolved.ok) {
      return {
        ok:false,
        route:'v2',
        isV2Migrated:true,
        legacyOverrideSkipped:true,
        reason:resolved.reason,
        approvedFallback:resolved.approvedFallback??null,
      };
    }
    if (resolved.route==='v2') {
      const rigDesc={
        rigId:speciesId??'posture_v2',
        topology:resolved.resolvedTopology,
        joints:joints??{},
        motionFit:fit??undefined,
      };
      const evalRes=evaluateMotionPoseV2(motionProgram,rigDesc,motionState??createMotionRuntimeStateV2({simMs}),dt,req);
      if (!evalRes.ok) {
        return {
          ok:false,
          route:'v2',
          isV2Migrated:true,
          legacyOverrideSkipped:true,
          reason:evalRes.reason,
          approvedFallback:evalRes.approvedFallback??null,
        };
      }
      return {
        ok:true,
        route:'v2',
        isV2Migrated:true,
        legacyOverrideSkipped:true,
        pose:evalRes.poseEuler,
        poseFrame:evalRes.poseFrame,
        diagnostics:evalRes.diagnostics,
        supports:evalRes.poseFrame.contacts,
        metrics:evalRes.metrics,
      };
    }
  }
  // Never silently fold non-humanoid species into humanoid chair sit or bed sleep.
  if (NON_HUMANOID_PRESETS.has(String(fit?.preset??'').toLowerCase()) && (key==='sit' || key==='lie_down')) {
    return {ok:false,reason:'topology_explicitly_forbidden'};
  }
  const legs=bipedLegs(fit);
  if (!Object.hasOwn(flex,key) || !['enter','hold','exit'].includes(stage) ||
      !Number.isFinite(u) || u<0 || u>1) throw RangeError('Invalid posture transition');
  if (maxResidualM!==undefined && maxResidualM!==null && (!Number.isFinite(maxResidualM) || maxResidualM<0))
    throw RangeError('Invalid posture residual tolerance');
  if (surface && (surface.previewGauge===true || surface.kind==='preview_gauge') && allowPreviewGauge!==true)
    return {ok:false,reason:'preview_only_surface'};
  if (surface && surface.status==='unverified') return {ok:false,reason:'missing_surface'};
  const id=key==='sit'?'seat':key==='lie_down'?'back':null;
  if (id && !surface) return {ok:false,reason:'missing_surface'};
  let anchor=null;
  if (id) {
    const resolved=resolvePostureAnchor(fit.anchors,id,anchorAliases);
    if (!resolved.anchor) return {ok:false,reason:resolved.reason};
    anchor=resolved.anchor;
  }
  const source=Array.isArray(joints)?Object.fromEntries(joints.map(j=>[j.name,j])):joints;
  const plane=surface?frame(surface):null;
  const t=stage==='enter'?u:stage==='exit'?1-u:1;
  const amount=t*t*(3-2*t);
  const target=targetPose(key,legs,anchor,plane,source);
  if (!allowMain) target.mainDelta=point(pose.mainDelta).toArray();
  let residualM;
  if (maxResidualM!==undefined && maxResidualM!==null && anchor && plane && source) {
    const clamped=clampRotationMap(source,target.rotation);
    const contact=marker(source,anchor.bone,anchor.at,clamped).add(point(target.mainDelta));
    residualM=contact.distanceTo(plane.at);
    if (residualM>maxResidualM) return {ok:false,reason:'residual_exceeded',residualM};
  }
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
  return {
    ok:true,
    pose:{mainDelta,rotation},
    supports,
    ...(!source?{status:'unverified'}:{}),
    ...(residualM!==undefined?{residualM}:{}),
  };
}
