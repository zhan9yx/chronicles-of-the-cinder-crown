import { ActionPose } from './CreatureActions.js';
import { animationDue } from '../asset_runtime/AssetCadence.js';
import { motionDNA, phaseFor } from './CreatureMotionDNA.js';

const tau = 2*Math.PI, empty = Object.freeze({});
const {sin,cos} = Math;

function classify(joint) {
  const key = joint.name;
  const role = key.split('_')[0];
  const segment = Number(key.match(/\d+/)?.[0]??0);
  const fold=({shoulder:0,inner:1,wrist:2,tip:3,outer:2})[key.split('_').at(-1)]??0;
  return {joint,role,segment,side:joint.side??1,fold,
    tuck:fold===0?.48:0,rest:[.82,-.15,-2.48,.2][fold],stroke:[.58,.24,.24,.18][fold],
    main:false,front:!/_B[RL]/i.test(key),end:/^(paw|hoof|foot)/.test(role),lower:key.endsWith('lower'),
    body:/^(body|pelvis|torso|chest|spine)$/.test(role),
    rear:role==='pelvis',limb:/^(leg|arm|claw)$/.test(role)};
}

function idlePose(joint,role,idle,pulse,beat) {
  const r = joint.rotation;
  if (role==='head') {
    switch (idle) {
      case 'graze': r.x += pulse*0.63; break;
      case 'preen': r.y += pulse*0.86; r.z += pulse*0.36; break;
      case 'prowl': r.x += 0.2*pulse; r.y += 0.18*sin(beat); break;
      case 'perch': r.z += 0.19*pulse; break;
      case 'guard': r.x -= 0.15*pulse; break;
      case 'forage': r.x += pulse*(0.4+0.1*sin(beat*2)); break;
    }
  }
  if (idle==='graze' && role==='neck') r.x += 0.28*pulse;
  if (idle==='coil' && (role==='tail'||role==='segment')) r.y += 0.24*pulse;
  if (idle==='guard' && role==='ear') r.z += 0.17*pulse;
}

/** Sample the original five-state solver first. No accumulation into the previous pose. */
export class CreatureMotionDriver {
  constructor(handle,profile,instanceId=handle.assetId,pace=5) {
    this.handle=handle;
    this.base=handle.animate.bind(handle);
    this.dna=motionDNA(profile,handle.archetype);
    this.joints=Object.values(handle.joints).map(classify);
    this.action=new ActionPose();
    const main=this.joints.find(b=>b.joint.parentId==='root' && b.body)??
      this.joints.find(b=>b.body)??this.joints.find(b=>b.role==='root');
    if(main) main.main=true;
    this.phase=phaseFor(instanceId);
    this.pace=pace;
    this.last=-Infinity;
    this.clip=null;
  }

  update(t,clip='idle',params=empty) {
    if (this.handle.disposed) return false;
    if(clip==='special') clip=this.handle.special??clip;
    const distance=params.distance??0;
    if (distance>=95 || (this.clip===clip && !animationDue(distance,t,this.last))) return false;
    if (clip!==this.clip || t<this.last) this.start=t;
    this.last=t;
    this.clip=clip;
    const d=this.dna, type=d.archetype;
    const travelling=clip==='walk'||clip==='run'||clip==='backstep'||clip==='prowl';
    const speed=clip==='run'?1.85:clip==='prowl'?.56:clip==='backstep'?-.75:1;
    const beat=t*tau*d.strideHz*speed+this.phase;
    const breath=sin(t*tau*d.breathHz+this.phase);
    const pulse=Math.pow((1+sin(t*0.93+this.phase))/2,4);
    const attackTime=Math.max(0,params.attackElapsed??params.actionElapsed??(t-this.start));
    const baseClip=this.action.sample(clip,attackTime,beat,d);
    const windup=clip==='attack' && attackTime<d.windup;
    const baseTime=clip==='attack'?Math.max(0,attackTime-d.windup):
      travelling?beat/((clip==='run'?1.85:1)*this.pace):t+this.phase;
    this.base(baseTime,windup?'idle':baseClip,params);
    const motion=travelling?1:0.18;
    const wave=sin(beat)*motion;
    for (const bone of this.joints) {
      const {joint,role,side,segment}=bone;
      const r=joint.rotation, p=joint.position;
      if (bone.body) {
        p.y+=d.breath*breath;
        p.x+=d.lateral*wave;
        r.z+=d.sway*wave;
        r.y+=(bone.rear?-1:1)*d.counter*wave;
        if (windup) r.x-=0.29*Math.sin(attackTime/d.windup*Math.PI/2);
        if (type==='floating_ethereal') p.y+=0.09*sin(beat);
        if (type==='colossal_boss') p.y+=0.065*motion*(1-Math.abs(cos(beat)));
        if (type==='aquatic') r.x+=0.08*cos(beat);
        if (type==='biped') r.x+=0.045*motion;
        if (type==='quadruped') r.x+=0.034*motion*cos(2*beat);
      }
      if (bone.limb && type==='crustacean_arachnid') {
        r.z+=side*motion*0.29*sin(beat+segment*1.7);
        r.y+=side*motion*0.23*cos(beat+segment*1.7);
      }
      if (role==='head') r.y+=d.curiosity*sin(t*1.37+this.phase)*pulse;
      if (role==='crest' || role==='ear') r.x+=0.09*sin(beat-d.crestLag);
      if (role==='tail'||role==='segment'||role==='fin') {
        const bend=sin(beat-(segment+1)*d.tailLag);
        r.y+=d.sway*motion*bend*(type==='serpentine'?1.85:1);
        if (type==='aquatic') r.z+=0.075*bend;
      }
      if (clip==='idle') idlePose(joint,role,d.idle,pulse,beat);
      this.action.apply(bone);
      joint.object3D?.rotation.set(r.x,r.y,r.z);
      joint.object3D?.position.set(p.x,p.y,p.z);
    }
    return true;
  }
}
