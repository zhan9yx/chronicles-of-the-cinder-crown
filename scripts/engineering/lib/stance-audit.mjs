import { Matrix4, Vector3 } from 'three';
import { actionKey } from '../../../src/core/creature_motion/CreatureActions.js';

const moving = new Set(['run','walk','backstep','prowl','trot','gallop']);
const vector = value=>{
  if (value?.length!==3 || !Array.from(value).every(Number.isFinite)) throw TypeError('Invalid stance point');
  return new Vector3().fromArray(value);
};
function unit(value) {
  const v=vector(value);
  if (Math.abs(v.lengthSq()-1)>1e-4) throw RangeError('Invalid contact normal');
  return v.normalize();
}
function matrix(value) {
  if (value?.length!==16 || !Array.from(value).every(Number.isFinite)) throw TypeError('Invalid bone matrix');
  const m=new Matrix4().fromArray(value);
  const x=new Vector3(),y=x.clone(),z=x.clone();
  m.extractBasis(x,y,z);
  if (Math.max(Math.abs(x.lengthSq()-1),Math.abs(y.lengthSq()-1),Math.abs(z.lengthSq()-1),
    Math.abs(x.dot(y)),Math.abs(x.dot(z)),Math.abs(y.dot(z)),Math.abs(m.determinant()-1),
    Math.abs(value[3]),Math.abs(value[7]),Math.abs(value[11]),Math.abs(value[15]-1))>1e-4)
    throw RangeError('Expected rigid bone matrix');
  return m;
}

// A world-space parent tilt must not be mistaken for anatomical arm swing.
function pitch(world,bone,parent) {
  if (!world[bone]) return;
  const transform=matrix(world[bone]);
  if (world[parent]) transform.premultiply(matrix(world[parent]).invert());
  return Math.atan2(-transform.elements[9],transform.elements[10]);
}

function legStats({id}) {
  return {id,loaded:0,swing:0,durationS:0,maxGapM:0,maxPenetrationM:0,
    maxDriftM:0,maxPadAngleRad:0,minUpDot:1,landings:0};
}

/** Recompute using emitted bone transforms. Never trust the solver's claim
 * of reachability, residual or cached contact point as an actual footprint. */
export function auditStances({fit,frames,cellM,special}) {
  if (!Number.isFinite(cellM) || cellM<=0 || !Array.isArray(frames)) throw TypeError('Invalid stance series');
  const clip=actionKey(frames[0]?.clip,special), lod=frames[0]?.lod;
  const findings=[], found=new Set(), footfalls=[];
  let failed=false,missing=false;
  function issue(code,subjectId,at,measured={},unknown=false) {
    if (unknown) missing=true;
    else failed=true;
    const key=JSON.stringify([code,subjectId]);
    if (found.has(key)) return;
    found.add(key);
    findings.push({code,subjectId,at,measured});
  }
  const legs=fit?.contacts??[];
  const feet=legs.map(legStats);
  const durationS=frames.length>1?frames.at(-1).time-frames[0].time:0;
  let airborneFrames=0;
  const result=()=>({status:failed?'failed':missing?'unverified':'passed',findings,clip,lod,cellM,
    frameCount:frames.length,durationS,feet,footfalls,airborneFrames});
  if (!legs.length) issue('missing_motion_fit',clip??'motion',null,{},true);
  if (frames.length<2) issue('missing_frames',clip??'motion',null,{frames:frames.length},true);
  if (missing) return result();
  const travel=moving.has(clip), walking=travel && fit.preset!=='gel';
  const start=new Map(), previous=new Map(), changed=new Set();
  const arms=new Map(), stages=[];
  const anchorId=clip==='graze'?'muzzle':clip==='sit'?'seat':clip==='lie_down'?'back':null;
  const anchor=anchorId && fit.anchors?.find(a=>a.id===anchorId);
  let closest=Infinity;
  let last=-Infinity, gelLow=Infinity,gelHigh=-Infinity;
  for (const frame of frames) {
    const {time,worldByBone:world={},supports=[]}=frame;
    if (!Number.isFinite(time) || time<=last || actionKey(frame.clip,special)!==clip ||
        typeof clip!=='string' || !clip || ![0,1].includes(lod) || lod!==frame.lod)
      throw RangeError('Inconsistent stance timeline');
    const actor=frame.actorWorld?matrix(frame.actorWorld).invert():new Matrix4();
    if (frame.stage && stages.at(-1)!==frame.stage) stages.push(frame.stage);
    if (anchor && world[anchor.bone]) {
      const target=clip==='graze'?frame.forage?.target:frame.surface?.at;
      if (target) {
        const position=vector(anchor.at).applyMatrix4(matrix(world[anchor.bone]));
        if (clip!=='graze') position.applyMatrix4(actor);
        closest=Math.min(closest,position.distanceTo(vector(target)));
      }
    }
    if (fit.preset==='gel') {
      const e=frame.envelope;
      if (!e || !Number.isFinite(e.minDistanceM) || !Number.isFinite(e.maxDistanceM) || !frame.stage ||
          frame.stage==='unverified') issue('missing_gel_envelope','base',null,{time},true);
      else {
        gelLow=Math.min(gelLow,e.minDistanceM);
        gelHigh=Math.max(gelHigh,e.minDistanceM);
        if (frame.stage==='airborne') airborneFrames++;
        if (e.minDistanceM<-.001 || (frame.stage!=='airborne' && e.minDistanceM>.001))
          issue('gel_contact','base',legs[0].at,{time,distanceM:e.minDistanceM});
      }
      last=time;
      continue;
    }
    const rows=new Map();
    for (const row of supports) {
      if (rows.has(row.id) || !legs.some(c=>c.id===row.id) || typeof row.stance!=='boolean' ||
          !Number.isFinite(row.weight) || row.weight<0 || row.weight>1) throw TypeError('Invalid stance row');
      rows.set(row.id,row);
    }
    const strikes=[];
    let lifted=0;
    for (const [i,contact] of legs.entries()) {
      const {id,chain,at}=contact, stat=feet[i], row=rows.get(id);
      const end=world[chain.at(-1)];
      if (!row || !end || row.status==='unverified' || !row.at || !row.normal) {
        issue('missing_support',id,at,{time},true);
        previous.delete(id);
        continue;
      }
      const transform=matrix(end);
      const center=vector(at).applyMatrix4(transform);
      const local=center.clone().applyMatrix4(actor);
      if (!start.has(id)) start.set(id,local);
      else if (start.get(id).distanceToSquared(local)>1e-12) changed.add(id);
      const normal=unit(row.normal), offset=center.clone().sub(vector(row.at));
      const gap=offset.dot(normal), here=local.toArray();
      stat.maxPenetrationM=Math.max(stat.maxPenetrationM,-gap);
      if (gap<-.001) issue('sole_penetration',id,here,{time,gapM:gap,cellM});
      if (walking && fit.preset==='humanoid') {
        const hands=frame.occupiedHands;
        if (!(Array.isArray(hands)?hands.includes(id):hands?.[id])) {
          const arm=pitch(world,'arm_'+id+'_upper','torso'),leg=pitch(world,chain[0],'pelvis');
          if (arm==null || leg==null) issue('missing_arm',id,here,{time},true);
          else {
            if (!arms.has(id)) arms.set(id,[]);
            arms.get(id).push([arm,leg]);
          }
        }
      }
      if (!row.stance) {
        previous.delete(id);
        stat.swing++;
        lifted++;
        continue;
      }
      if (row.weight===0) continue;
      const old=previous.get(id);
      if (!old) {
        strikes.push(id);
        stat.landings++;
        previous.set(id,center);
      } else stat.durationS+=time-last;
      stat.loaded++;
      const up=unit(contact.up).transformDirection(transform);
      const dot=Math.min(1,Math.max(-1,up.dot(normal)));
      const drift=old?center.clone().sub(old).projectOnPlane(normal).length():0;
      const slip=Math.max(drift,offset.projectOnPlane(normal).length());
      stat.maxGapM=Math.max(stat.maxGapM,gap);
      stat.maxDriftM=Math.max(stat.maxDriftM,slip);
      stat.minUpDot=Math.min(stat.minUpDot,dot);
      stat.maxPadAngleRad=Math.max(stat.maxPadAngleRad,Math.acos(dot));
      if (dot<=0) issue('inverted_pad',id,here,{time,dot});
      if (gap>.001) issue('sole_gap',id,here,{time,gapM:gap,cellM});
      if (slip>.001) issue('stance_drift',id,here,{time,driftM:slip,cellM});
    }
    if (strikes.length && Number.isFinite(last)) footfalls.push({time,ids:strikes.sort()});
    if (lifted===legs.length) airborneFrames++;
    last=time;
  }
  if (fit.preset==='gel') {
    if ((travel || clip==='pulse') && Number.isFinite(gelLow) && gelHigh-gelLow<1e-6)
      issue('static_gel','base',legs[0].at,{minM:gelLow,maxM:gelHigh});
    return result();
  }
  if (walking) for (const stat of feet) {
    const {id,loaded,swing}=stat;
    if (!loaded || !swing) issue('missing_gait_phase',id,null,{loaded,swing},true);
    if (start.has(id) && !changed.has(id)) issue('static_gait',id,null,{loaded,swing});
  }
  for (const [id,samples] of arms) {
    const count=samples.length;
    const mean=k=>samples.reduce((n,p)=>n+p[k],0)/count;
    const a=mean(0),b=mean(1);
    const covariance=samples.reduce((n,p)=>n+(p[0]-a)*(p[1]-b),0)/count;
    if (count<2) issue('missing_arm_phase',id,null,{count},true);
    else if (covariance>=0) issue('arm_opposition',id,null,{covariance});
  }
  if (anchorId) {
    if (!anchor || !Number.isFinite(closest)) issue('missing_action_target',anchorId,null,{},true);
    else if (closest>cellM) issue('action_out_of_reach',anchorId,anchor.at,{residualM:closest,cellM});
  }
  if (['sit','lie_down','crouch'].includes(clip) && stages.join('/')!=='enter/hold/exit')
    issue('missing_posture_stage',clip,null,{stages:stages.length},true);
  if (fit.preset==='heavy' && ['attack_claw_l','attack_claw_r','attack'].includes(clip) &&
      stages.slice(0,3).join('/')!=='windup/strike/recovery')
    issue('missing_strike_stage',clip,null,{stages:stages.length},true);
  return result();
}
