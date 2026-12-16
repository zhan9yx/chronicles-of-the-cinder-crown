import { commitJoint, jointLimits } from './JointConstraints.js';
import { ActionPose, actionKey } from './CreatureActions.js';
import { animationDue } from '../asset_runtime/AssetCadence.js';
import { motionDNA, phaseFor } from './CreatureMotionDNA.js';
import { resolveMotionClip, hearingPose, applyHearing, applyCoffer, applyHandAction, variantNames } from './MotionVariants.js';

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

function idlePose(joint,role,idle,pulse,beat,share) {
  const r = joint.rotation;
  if ((role==='head'||role==='neck') && idle==='preen') {
    r.y+=pulse*.86*share;r.z+=pulse*.36*share;
  }
  if (role==='head') {
    switch (idle) {
      case 'graze': r.x += pulse*0.63; break;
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
    const roots=this.joints.filter(b=>b.joint.parentId==='root');
    const main=roots.find(b=>b.joint.main)??roots.find(b=>b.body)??roots[0]??
      this.joints.find(b=>b.body && b.joint.parentId==null);
    const trunks=this.joints.filter(b=>b.body);
    const waves=this.joints.filter(b=>/^(tail|spine|segment)$/.test(b.role) && b!==main);
    const total=waves.reduce((n,b)=>n+b.segment+1,0);
    for(const b of this.joints) {
      const j=b.joint;
      b.main=j.main=b===main;
      b.share=j.neckShare??(b.body?1/trunks.length:1);
      b.sweepShare=(b.segment+1)/(total||1);
      j.limits??=jointLimits(j.name,j.main);
    }
    this.phase=phaseFor(instanceId);
    this.pace=pace;
    this.last=-Infinity;
    this.clip=null;
    this.requestedClip=null;
    this.jointByName=new Map(this.joints.map(b=>[b.joint.name,b]));
    this.actionBindings=new Map();
    this.actionAliases=new Map();
    this.bodyBinding=null;
    if (handle.bodyBinding) this.setBodyBinding(handle.bodyBinding);
  }

  setBodyBinding(binding) {
    this.actionBindings.clear();
    this.actionAliases.clear();
    this.bodyBinding=binding??null;
    const mappings=binding?.actions?.mappings;
    if (!mappings || typeof mappings!=='object') return;
    const hasArm=side=>{
      const upper=`arm_${side}_upper`,lower=`arm_${side}_lower`;
      return this.jointByName.has(upper) && this.jointByName.get(lower)?.joint.parentId===upper;
    };
    for (const [id,mapping] of Object.entries(mappings)) {
      if (!mapping || typeof mapping!=='object') continue;
      const joints=mapping.requiredJoints??[];
      const chains=mapping.requiredChains??[];
      if (joints.some(name=>!this.jointByName.has(name))) continue;
      if (chains.some(chain=>chain.some((name,i)=>
        !this.jointByName.has(name) || (i>0 && this.jointByName.get(name).joint.parentId!==chain[i-1])))) continue;
      const variant=mapping.variant??null;
      if (variant==='alert' && (!this.jointByName.has('head') || !mapping.hearing)) continue;
      if (variant && variant.startsWith('attack_') && (!Object.hasOwn(variantNames,variant) || !hasArm('R'))) continue;
      const dna=mapping.timing?Object.freeze({...this.dna,...mapping.timing}):this.dna;
      const shield=Boolean(mapping.shield) && hasArm('L');
      this.actionBindings.set(id,Object.freeze({...mapping,dna,shield}));
      for (const alias of mapping.aliases??[]) this.actionAliases.set(alias,id);
    }
  }

  update(t,clip='idle',params=empty) {
    if (this.handle.disposed) return false;
    const requested=typeof clip==='string'?clip:'idle';
    clip=actionKey(requested,this.handle.special);
    const aliased=this.actionAliases.get(requested)??this.actionAliases.get(clip);
    const bound=this.actionBindings.get(requested)??this.actionBindings.get(clip)??
      (aliased?this.actionBindings.get(aliased):null);
    const variants=this.handle.variants;
    let basic=clip==='attack';
    if (bound) {
      let merged=params;
      if (bound.params) merged={...bound.params,...params};
      if (bound.headLook && merged.headLook==null) {
        merged=merged===params?{...params,headLook:bound.headLook}:{...merged,headLook:bound.headLook};
      }
      params=merged;
      clip=bound.variant??bound.baseClip;
      basic=bound.baseClip==='attack' && !bound.variant;
    } else {
      clip=resolveMotionClip(clip,variants,params);
    }
    const trackKey=bound?bound.id:clip;
    const distance=params.distance??0;
    const changed=this.clip!==clip || this.requestedClip!==trackKey;
    if (distance>=95 || (!changed && !animationDue(distance,t,this.last))) return false;
    if (changed || t<this.last) this.start=t;
    this.last=t;
    this.clip=clip;
    this.requestedClip=trackKey;
    const d=bound?bound.dna:this.dna, type=d.archetype;
    const travelling=clip==='walk'||clip==='run'||clip==='backstep'||clip==='prowl';
    const speed=(clip==='run'?1.85:clip==='prowl'?.56:clip==='backstep'?-.75:1)*(bound?.speedScale??1);
    const beat=t*tau*d.strideHz*speed+this.phase;
    const breath=sin(t*tau*d.breathHz+this.phase);
    const pulse=Math.pow((1+sin(t*0.93+this.phase))/2,4);
    const elapsed=Math.max(0,params.attackElapsed??params.actionElapsed??(t-this.start));
    let attackTime=elapsed;
    if(basic && params.attackElapsed==null && params.actionElapsed==null)
      attackTime%=d.windup+d.strike+d.recovery;
    const hand=(variants?.arms && (basic || variants.clips.includes(clip)) &&
      clip.startsWith('attack_') && Object.hasOwn(variantNames,clip)) ||
      Boolean(bound?.variant && bound.variant.startsWith('attack_') && Object.hasOwn(variantNames,bound.variant));
    const shield=bound?.variant?bound.shield:variants?.shield;
    const hearingHabit=bound?.variant==='alert'?bound.hearing:variants?.hearing;
    const hearing=hearingHabit && hearingPose(hearingHabit,clip,elapsed,this.phase,params.alertYaw);
    const timeline=params.timeline;
    if (hand && timeline) {
      // The confirmed window can be shorter than the authored preview.
      const {startMs,activeAtMs,recoverAtMs,endMs,elapsedMs}=timeline;
      const now=startMs+elapsedMs;
      if (startMs<=activeAtMs && activeAtMs<recoverAtMs && recoverAtMs<endMs && Number.isFinite(now))
        attackTime=now<activeAtMs?d.windup*elapsedMs/(activeAtMs-startMs):
          now<recoverAtMs?d.windup+d.strike*(now-activeAtMs)/(recoverAtMs-activeAtMs):
          d.windup+d.strike+d.recovery*(now-recoverAtMs)/(endMs-recoverAtMs);
    }
    const heavy=this.handle.motionFit?.preset==='heavy' && ['attack','attack_claw_l','attack_claw_r'].includes(clip);
    const baseClip=this.action.sample(heavy?'idle':clip,attackTime,beat,d);
    const windup=clip==='attack' && elapsed<d.windup;
    const baseTime=travelling?beat/((clip==='run'?1.85:1)*this.pace):t+this.phase;
    this.base(baseTime,heavy||windup?'idle':clip==='attack'?'attack':baseClip,params,true);
    const motion=travelling?1:0.18;
    const wave=sin(beat)*motion;
    for (const bone of this.joints) {
      const {joint,role,side,segment}=bone;
      const r=joint.rotation, p=joint.position;
      if (bone.main) {
        p.y+=d.breath*breath;
        p.x+=d.lateral*wave;
        if (type==='floating_ethereal') p.y+=0.09*sin(beat);
        if (type==='colossal_boss') p.y+=0.065*motion*(1-Math.abs(cos(beat)));
        if (type==='aquatic') r.x+=0.08*cos(beat);
        if (type==='biped') r.x+=0.045*motion;
        if (type==='quadruped') r.x+=0.034*motion*cos(2*beat);
      }
      if (bone.body) {
        r.z+=d.sway*wave*bone.share;
        r.y+=(bone.rear?-1:1)*d.counter*wave*bone.share;
        if (clip==='attack') r.x+=(-.29*this.action.load+.16*this.action.force)*bone.share;
      }
      if (bone.limb && type==='crustacean_arachnid') {
        r.z+=side*motion*0.29*sin(beat+segment*1.7);
        r.y+=side*motion*0.23*cos(beat+segment*1.7);
      }
      if (role==='head' && !hearing && !hand) r.y+=d.curiosity*sin(t*1.37+this.phase)*pulse;
      if (role==='crest' || role==='ear') r.x+=0.09*sin(beat-d.crestLag);
      if (role==='tail'||role==='segment'||role==='fin') {
        const bend=sin(beat-(segment+1)*d.tailLag);
        r.y+=d.sway*motion*bend*(type==='serpentine'?1.85:1);
        if (type==='aquatic') r.z+=0.075*bend;
      }
      if ((!hearing && clip==='idle')||clip==='preen') idlePose(joint,role,clip==='preen'?'preen':d.idle,pulse,beat,bone.share);
      if (!(variants?.coffer && clip==='attack_bite')) this.action.apply(bone);
      if (hearing) applyHearing(bone,hearing);
      if (hand) applyHandAction(bone,this.action,shield);
      // A fused lower leg cannot flatten an ankle. On a level stance leave
      // the pelvis in bind and shift breathing/rotation to the free trunk.
      if (bone.main && bone.rear && variants?.handAction && !this.handle.fitted && (hand || clip==='idle')) {
        Object.assign(p,joint.pivotLocal);
        r.x=r.y=r.z=0;
      }
      if (variants?.coffer) applyCoffer(bone,this.action);
      if (!this.handle.fitted) commitJoint(joint);
    }
    this.handle.fitted?.finish(t,clip,params,d,attackTime,this.phase/tau);
    return true;
  }
}
