// These are visual variants of an existing activity or confirmed attack.
// They never add actions to a combatant, an avatar or a saved family profile.
export const variantNames=Object.freeze({
  alert:'警觉',attack_thrust:'突刺',attack_sweep:'横扫',attack_cleave:'劈砍',
  attack_smash:'重砸',attack_cast:'施法',
});
const handClips={
  sword:['attack_sweep','attack_thrust','attack_cleave'],spear:['attack_thrust'],
  hammer:['attack_smash'],staff:['attack_cast','attack_sweep'],
};
const skills={
  sword_light_slash:'attack_sweep',sword_heavy_cleave:'attack_cleave',
  dagger_light_slash:'attack_sweep',dagger_thrust:'attack_thrust',
  spear_thrust:'attack_thrust',axe_sweep:'attack_sweep',axe_heavy_cleave:'attack_cleave',
  staff_projectile:'attack_cast',staff_sweep:'attack_sweep',
};
const attention={
  deer:{cycle:3.1,lift:.37,turn:.54,ear:.31},
  hound:{cycle:2.4,lift:.22,turn:.44,ear:.21},
  cat:{cycle:3.6,lift:.1,turn:.62,ear:.43},
  hare:{cycle:1.9,lift:.31,turn:.24,ear:.49},
};
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const {sin,cos,atan2,hypot,max,min,PI}=Math;
const hasOwn=(o,k)=>o!=null && Object.prototype.hasOwnProperty.call(o,k);
const DANGEROUS_KEYS=new Set(['__proto__','constructor','prototype']);
const ARCHETYPE_ALIASES=Object.freeze({
  winged_drake:'avian_winged',avian:'avian_winged',serpentine_aquatic:'aquatic',
  arachnid:'crustacean_arachnid',slime_elemental:'floating_ethereal',
});
const PHASES=new Set(['enter','hold','exit']);
const HAND_VARIANT_SET=new Set(['attack_thrust','attack_sweep','attack_cleave','attack_smash','attack_cast']);
const BOW_SKILLS=new Set(['bow_projectile']);
const SHIELD_SKILLS=new Set(['shield_guard_parry','guard_parry']);
const BOW_SOCKETS=new Set(['bow','weapon_r','hand_r','weapon_l','hand_l','hand.R','grip.R','hand.L','grip.L']);
const SHIELD_SOCKETS=new Set(['shield','shield_l','shield.L','offhand','hand_l','hand.L','grip.L']);
const EMPTY_ARRAY=Object.freeze([]);

// Fixed-capacity reusable scratch buffers so sampleEquipmentPose commits all
// finite deltas atomically and allocates zero per-frame pose arrays.
const SCRATCH_CAP=16;
const sIdx=new Int32Array(SCRATCH_CAP);
const sRx=new Float64Array(SCRATCH_CAP);
const sRy=new Float64Array(SCRATCH_CAP);
const sRz=new Float64Array(SCRATCH_CAP);
const sW=new Float64Array(SCRATCH_CAP);

function isPlain(v) {
  if (v===null || typeof v!=='object' || Array.isArray(v) || typeof v.then==='function') return false;
  const proto=Object.getPrototypeOf(v);
  return proto===Object.prototype || proto===null;
}

function hasDangerous(o) {
  for (const k of DANGEROUS_KEYS) if (hasOwn(o,k)) return true;
  return false;
}

function isSafeStr(v) {
  return typeof v==='string' && v.length>0 && v.trim()===v && !DANGEROUS_KEYS.has(v);
}

export function motionVariants(joints,type,profile,legacy) {
  const hearing=profile?.hearing??legacy?.hearing;
  const handAction=profile?.handAction??legacy?.handAction;
  if (hearing!=null && !Object.hasOwn(attention,hearing)) throw RangeError('Unknown hearing response');
  if (handAction!=null && !Object.hasOwn(handClips,handAction)) throw RangeError('Unknown hand action');
  const ears=type==='quadruped' && Boolean(joints?.head && joints?.ear_L && joints?.ear_R &&
    joints.ear_L!==joints.ear_R);
  const arm=side=>Boolean(joints?.['arm_'+side+'_upper'] &&
    joints['arm_'+side+'_lower']?.parentId==='arm_'+side+'_upper');
  const armsDistinct=!joints?.arm_L_upper || joints.arm_L_upper!==joints.arm_R_upper;
  const arms=type==='biped' && arm('R');
  const held=arms && handAction;
  const shield=held && arm('L') && armsDistinct &&
    (!joints.arm_L_lower || joints.arm_L_lower!==joints.arm_R_lower) &&
    (profile?.shield??legacy?.shield);
  const clips=held?handClips[held]:hearing && ears?['alert']:[];
  return Object.freeze({
    hearing:ears?hearing:undefined, browseAt:ears && hearing==='deer' && legacy?.browseAt?
      Object.freeze([...legacy.browseAt]):undefined,
    arms:!!arms, handAction:held||undefined, shield:!!shield, coffer:!!legacy?.coffer,
    attack:held?clips[0]:legacy?.coffer?'attack_bite':undefined,
    clips:Object.freeze(clips),
  });
}

export function resolveMotionClip(key,variants,params) {
  if (key==='idle' && variants?.hearing && (params.activity==='guard' || params.activity==='listen' ||
      Number.isFinite(params.alertYaw))) return 'alert';
  if (key!=='attack' || !variants) return key;
  const move=variants.arms && Object.hasOwn(skills,params.skillId) && skills[params.skillId];
  if (move && (!variants.handAction || variants.clips.includes(move))) return move;
  return variants.attack??key;
}

// The clock is sampled once per animal. The near ear turns first, then the
// neck follows. Low-key intermittent checks in idle do not replay grazing.
export function hearingPose(habit,clip,elapsed,phase,yaw) {
  const d=attention[habit];
  if (!d || !['alert','idle','graze','sleep'].includes(clip)) return;
  const active=clip==='alert';
  const t=active?elapsed/d.cycle:elapsed/(d.cycle*3.2)+phase/(2*PI);
  const u=t-Math.floor(t);
  const direction=Number.isFinite(yaw)?Math.sign(yaw)||1:cos(phase+Math.floor(t)*PI)>0?1:-1;
  const turn=Number.isFinite(yaw)?Math.max(-d.turn,Math.min(d.turn,yaw)):direction*d.turn;
  const gain=active?1:clip==='idle'?.38:0;
  const early=ease(u/.07)*(1-ease((u-.68)/.26))*gain;
  const follow=ease((u-.07)/.15)*(1-ease((u-.65)/.32))*gain;
  const flick=sin(10*PI*u)*early;
  const nibble=habit==='hare'?14:habit==='deer'?6:9;
  const chew=clip==='graze'?(.5+.5*sin(nibble*elapsed))**2:0;
  return {habit,clip,d,direction,turn,early,follow,flick,chew};
}

export function applyHearing(b,p) {
  const {habit,clip,d,direction,turn,early,follow,flick,chew}=p;
  const {joint,role,side,share,segment}=b,r=joint.rotation;
  if (role==='ear') {
    const lead=side===direction?early:follow;
    r.y=turn*lead+side*.12*flick;
    r.z=side*(d.ear*lead+.055*flick+(clip==='sleep'?-.35:.04));
    r.x+=habit==='hare'?-.35*lead:habit==='cat'?.16*flick:-.11*lead;
  } else if (role==='head'||role==='neck') {
    r.y+=turn*follow*share;
    r.x+=(-d.lift*follow+(clip==='sleep'?.48:0)+.055*chew)*share;
    if (role==='head' && habit==='hound') r.z+=direction*.22*follow;
    if (habit==='cat') r.x+=.16*early*share;
  } else if (role==='tail' && habit==='cat') {
    r.y+=.11*flick*(segment+1);
  } else if (role==='jaw' && clip==='graze') r.x=.015+.105*chew;
}

// Shared local-angle delta calculation for the 5 held hand-attack variants.
// Both applyHandAction and sampleEquipmentPose use this exact curve so legacy
// playback and layered equipment sampling never drift.
function computeHandDelta(key,role,side,lower,w,f,shield,out) {
  let dx=0,dy=0,dz=0;
  if (role==='torso') {
    dy=(key==='attack_sweep'?.21:.115)*(w-f);
    dx=key==='attack_cast'?-.13*w:.13*f-.07*w;
  } else if (role==='arm') {
    if (side<0) {
      if (shield) {
        dx=-(lower?.12*w:.23*w+.12*f);
        dz=-.09*(w+f);
      }
    } else {
      switch (key) {
        case 'attack_thrust':
          dx=lower?.58*w+1.48*f:.21*w-.56*f;
          dz=.07*(w+f);
          break;
        case 'attack_sweep':
          dx=lower?.59*w+.93*f:-.35*w-.25*f;
          dy=lower?.28*w-.43*f:.58*w-.62*f;
          dz=lower?-.24*w-.28*f:.32*w+.16*f;
          break;
        case 'attack_cleave':
          dx=lower?-.05*w+1.18*f:-.81*w+.11*f;
          dz=lower?-.17*f:.32*w+.08*f;
          break;
        case 'attack_smash':
          dx=lower?-.28*w+1.42*f:-1.12*w+.19*f;
          dz=.23*w;
          break;
        case 'attack_cast':
          dx=lower?.26*w+.86*f:-.79*w-.62*f;
          dz=lower?-.25*w:.61*w+.13*f;
          dy=.24*(w-f);
          break;
      }
    }
  }
  out[0]=dx;
  out[1]=dy;
  out[2]=dz;
}
const tmpDelta=new Float64Array(3);

// Local angles for independently modelled upper and lower arms. Both return
// to the same bind pose. Only the host timeline chooses a gameplay effect.
export function applyHandAction(b,action,shield) {
  const {key,load:w,force:f}=action,r=b.joint.rotation;
  computeHandDelta(key,b.role,b.side,b.lower,w,f,shield,tmpDelta);
  if (tmpDelta[0] || tmpDelta[1] || tmpDelta[2]) {
    r.x+=tmpDelta[0];
    r.y+=tmpDelta[1];
    r.z+=tmpDelta[2];
  }
}

// On this legacy coffer the node called jaw is a tongue attached directly
// to the chest. Positive jaw pitch sends it through the front panel. Keep
// the lid on its hinge and the tongue above the lower rim, even in idle.
export function applyCoffer(b,action) {
  if (b.role!=='head' && b.role!=='jaw') return;
  const {key,elapsed:t,dna,beat}=action,r=b.joint.rotation;
  const active=key==='attack_bite'||key==='roar';
  const u=active?(key==='roar'?t%1:t):0;
  const release=u-dna.windup-dna.strike;
  const lid=ease(u/(.68*dna.windup))*(1-ease((release/dna.recovery-.48)/.52));
  const tongue=ease((u-.7*dna.windup)/(.3*dna.windup+dna.strike))*(1-ease(release/(.46*dna.recovery)));
  if (b.role==='head') {
    r.x=-.60-.17*lid;
    r.y=r.z=0;
  }
  if (b.role==='jaw') r.x=-1.25+.085*tongue+.004*sin(beat);
}

function rejectEquip(key,reason,fallback=null) {
  return Object.freeze({
    ok:false,
    key:typeof key==='string'?key:null,
    reason,
    fallback,
    usedChains:EMPTY_ARRAY,
    usedChannels:EMPTY_ARRAY,
    written:0,
  });
}

function clampPair(v,pair) {
  if (!Array.isArray(pair) || pair.length!==2) return v;
  return v<pair[0]?pair[0]:v>pair[1]?pair[1]:v;
}

function clampToLimits(rx,ry,rz,limits,out) {
  let x=rx,y=ry,z=rz;
  if (limits) {
    x=clampPair(x,limits.rx);
    y=clampPair(y,limits.ry);
    z=clampPair(z,limits.rz);
    if (limits.bend>0) {
      const mag=hypot(x,y);
      if (mag>limits.bend) {
        const s=limits.bend/mag;
        x*=s;
        y*=s;
      }
    }
  }
  out[0]=x===0?0:x;
  out[1]=y===0?0:y;
  out[2]=z===0?0:z;
}

function normalizeArchetype(raw) {
  if (!isSafeStr(raw)) return null;
  return hasOwn(ARCHETYPE_ALIASES,raw)?ARCHETYPE_ALIASES[raw]:raw;
}

function normalizeHandKey(raw) {
  if (typeof raw!=='string') return null;
  const low=raw.trim().toLowerCase();
  if (low==='l'||low==='left'||low==='arm_l'||low==='hand_l'||low==='offhand') return 'arm_L';
  if (low==='r'||low==='right'||low==='arm_r'||low==='hand_r'||low==='mainhand') return 'arm_R';
  return null;
}

function normalizeBroken(raw) {
  if (typeof raw!=='string') return null;
  const low=raw.trim().toLowerCase();
  if (low==='arm_r'||low==='right_arm'||low==='hand_r') return 'arm_R';
  if (low==='arm_l'||low==='left_arm'||low==='hand_l') return 'arm_L';
  if (low==='torso'||low==='chest') return 'torso';
  if (low==='head') return 'head';
  return null;
}

function readTokenList(source,targetSet) {
  if (source==null) return;
  if (Array.isArray(source) || source instanceof Set) {
    for (const item of source) {
      if (isSafeStr(item)) targetSet.add(item);
      else if (isPlain(item)) {
        const cls=isSafeStr(item.weaponClass)?item.weaponClass:isSafeStr(item.kind)?item.kind:null;
        if (cls) targetSet.add(cls);
      }
    }
  } else if (isPlain(source) && Array.isArray(source.confirmed)) {
    for (const item of source.confirmed) if (isSafeStr(item)) targetSet.add(item);
  }
}

function readOccupied(source,outMap) {
  if (source==null) return;
  if (Array.isArray(source) || source instanceof Set) {
    for (const item of source) {
      const h=normalizeHandKey(item);
      if (h && !outMap.has(h)) outMap.set(h,true);
    }
  } else if (isPlain(source)) {
    for (const [k,v] of Object.entries(source)) {
      if (!v) continue;
      const h=normalizeHandKey(k);
      if (h) outMap.set(h,typeof v==='string'?v:true);
    }
  }
}

function parseTimeline(timeline) {
  if (!isPlain(timeline) || hasDangerous(timeline)) return {ok:false,reason:'invalid_timeline'};
  if (timeline.cancelled===true) return {ok:false,reason:'timeline_cancelled'};
  const {startMs,activeAtMs,recoverAtMs,endMs,elapsedMs}=timeline;
  if (![startMs,activeAtMs,recoverAtMs,endMs,elapsedMs].every(n=>typeof n==='number' && Number.isFinite(n))) {
    return {ok:false,reason:'invalid_timeline'};
  }
  if (!(startMs<=activeAtMs && activeAtMs<=recoverAtMs && recoverAtMs<=endMs && endMs>startMs && elapsedMs>=0)) {
    return {ok:false,reason:'invalid_timeline'};
  }
  const now=startMs+elapsedMs;
  if (now<activeAtMs && activeAtMs>startMs) {
    return {ok:true,phase:'enter',u:(now-startMs)/(activeAtMs-startMs),done:false};
  }
  if (now<recoverAtMs && recoverAtMs>activeAtMs) {
    return {ok:true,phase:'hold',u:(now-activeAtMs)/(recoverAtMs-activeAtMs),done:false};
  }
  if (now<endMs && endMs>recoverAtMs) {
    return {ok:true,phase:'exit',u:(now-recoverAtMs)/(endMs-recoverAtMs),done:false};
  }
  return {ok:true,phase:'exit',u:1,done:true};
}

function validateMask(mask) {
  if (mask===undefined || mask===null || mask===true || mask===false) return true;
  if (Array.isArray(mask) || mask instanceof Set) return true;
  if (isPlain(mask) && !hasDangerous(mask)) {
    for (const v of Object.values(mask)) {
      if (typeof v==='boolean') continue;
      if (typeof v==='number' && Number.isFinite(v) && v>=0 && v<=1) continue;
      return false;
    }
    return true;
  }
  return false;
}

function maskWeight(mask,channel,jointName,jointIndex) {
  if (mask===undefined || mask===null || mask===true) return 1;
  if (mask===false) return 0;
  if (Array.isArray(mask)) {
    return (mask.includes(channel) || mask.includes(jointName) || mask.includes(jointIndex))?1:0;
  }
  if (mask instanceof Set) {
    return (mask.has(channel) || mask.has(jointName) || mask.has(jointIndex))?1:0;
  }
  let v;
  if (hasOwn(mask,jointName)) v=mask[jointName];
  else if (hasOwn(mask,channel)) v=mask[channel];
  else return 0;
  return typeof v==='boolean'?(v?1:0):v;
}

function lookupJoint(binding,name) {
  if (!isSafeStr(name)) return null;
  const skel=binding.skeleton;
  if (skel && isPlain(skel.byName) && hasOwn(skel.byName,name)) {
    const idx=skel.byName[name];
    if (!Number.isInteger(idx) || idx<0) return null;
    const rec=Array.isArray(skel.joints)?skel.joints[idx]:null;
    if (rec?.empty===true) return null;
    return {index:idx,name,parentId:rec?.parentId??null,limits:rec?.limits??null};
  }
  const byIdx=isPlain(binding.jointIndexByName)?binding.jointIndexByName:null;
  const jointsMap=isPlain(binding.joints)?binding.joints:null;
  const rec=jointsMap && hasOwn(jointsMap,name) && isPlain(jointsMap[name])?jointsMap[name]:null;
  if (rec?.empty===true) return null;
  const idx=byIdx && hasOwn(byIdx,name)?byIdx[name]:rec?.index;
  if (!Number.isInteger(idx) || idx<0) return null;
  return {index:idx,name,parentId:rec?.parentId??null,limits:rec?.limits??null};
}

function resolveArmChain(binding,side) {
  const chainName=side==='L'?'arm_L':'arm_R';
  const skel=binding.skeleton;
  if (Array.isArray(skel?.duplicateBilateral) && skel.duplicateBilateral.includes(chainName)) {
    return {ok:false,reason:'duplicate_bilateral_bone'};
  }
  if (Array.isArray(skel?.brokenChains) && skel.brokenChains.includes(chainName)) {
    return {ok:false,reason:'broken_chain'};
  }
  let names=null;
  if (isPlain(binding.chains) && hasOwn(binding.chains,chainName)) {
    const raw=binding.chains[chainName];
    if (raw===null || raw===false) return {ok:false,reason:'missing_chain'};
    if (Array.isArray(raw)) names=raw;
  }
  if (!names) {
    names=[`arm_${side}_upper`,`arm_${side}_lower`];
  }
  if (names.length<2) return {ok:false,reason:'missing_chain'};
  const upper=lookupJoint(binding,names[0]);
  const lower=lookupJoint(binding,names[1]);
  if (!upper || !lower) return {ok:false,reason:'missing_chain'};
  if (upper.index===lower.index || upper.name===lower.name) return {ok:false,reason:'broken_chain'};
  if (lower.parentId!==null && lower.parentId!==upper.name) return {ok:false,reason:'broken_chain'};
  return {ok:true,chainName,upper,lower,names};
}

function resolveSingleJoint(binding,chainName,fallbacks) {
  if (isPlain(binding.chains) && hasOwn(binding.chains,chainName)) {
    const raw=binding.chains[chainName];
    if (Array.isArray(raw) && raw.length>0) {
      const preferred=chainName==='torso'?raw.at(-1):raw[0];
      const hit=lookupJoint(binding,preferred);
      if (hit) return hit;
    }
    return null;
  }
  for (const name of fallbacks) {
    const hit=lookupJoint(binding,name);
    if (hit) return hit;
  }
  return null;
}

function hasRawSocketOn(sockets,allowedIds,allowedBones) {
  if (!sockets) return null;
  const list=Array.isArray(sockets) || sockets instanceof Set?sockets:null;
  if (!list) return null;
  for (const entry of list) {
    if (isSafeStr(entry)) {
      if (allowedIds.has(entry)) return entry;
    } else if (isPlain(entry) && isSafeStr(entry.socketId) && allowedIds.has(entry.socketId)) {
      if (!isSafeStr(entry.parentBoneId) || allowedBones.has(entry.parentBoneId)) return entry.socketId;
    }
  }
  return null;
}

function resolveEquipmentSocket(kind,binding,armL,armR) {
  const equipBlock=isPlain(binding.equipmentSlots)?binding.equipmentSlots:null;
  const slots=equipBlock && isPlain(equipBlock.slots)?equipBlock.slots:null;
  const armLBones=new Set(armL?armL.names:EMPTY_ARRAY);
  const armRBones=new Set(armR?armR.names:EMPTY_ARRAY);
  if (slots) {
    const candidates=kind==='bow'?['bow','main_hand','off_hand']:['shield','off_hand'];
    const validBones=kind==='bow'?new Set([...armLBones,...armRBones]):armLBones;
    let firstErr=null;
    for (const slotKey of candidates) {
      const row=hasOwn(slots,slotKey)?slots[slotKey]:null;
      if (!isPlain(row)) continue;
      if (row.reason==='duplicate_bilateral_socket') {
        return {ok:false,reason:'duplicate_bilateral_socket'};
      }
      if (row.bound===true && isSafeStr(row.socketId) &&
          (!isSafeStr(row.parentBoneId) || validBones.has(row.parentBoneId))) {
        return {ok:true,socketId:row.socketId};
      }
      if (!firstErr) {
        if (row.reason==='pseudo_socket_parent') firstErr='pseudo_socket_parent';
        else if (row.reason==='disallowed_weapon_class' && slotKey===kind) firstErr='disallowed_equipment';
        else if (row.reason==='broken_chain') firstErr='broken_chain';
        else if (row.reason==='duplicate_bilateral_bone') firstErr='duplicate_bilateral_bone';
      }
    }
    return {ok:false,reason:firstErr??'missing_socket'};
  }
  const allowedIds=kind==='bow'?BOW_SOCKETS:SHIELD_SOCKETS;
  const allowedBones=kind==='bow'?new Set([...armLBones,...armRBones]):armLBones;
  const hit=hasRawSocketOn(binding.sockets,allowedIds,allowedBones) ??
    hasRawSocketOn(binding.wearable?.sockets,allowedIds,allowedBones);
  return hit?{ok:true,socketId:hit}:{ok:false,reason:'missing_socket'};
}

function parseAim(targetLocal) {
  if (targetLocal===undefined || targetLocal===null) return {ok:true,yaw:0,pitch:0};
  let x,y,z;
  if (Array.isArray(targetLocal) && targetLocal.length===3) {
    [x,y,z]=targetLocal;
  } else if (isPlain(targetLocal)) {
    ({x,y,z}=targetLocal);
  } else {
    return {ok:false,reason:'invalid_target'};
  }
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
    return {ok:false,reason:'invalid_target'};
  }
  const horiz=hypot(x,z);
  if (horiz<1e-5 && Math.abs(y)<1e-5) return {ok:true,yaw:0,pitch:0};
  const yaw=max(-.55,min(.55,atan2(x,z)));
  const pitch=max(-.38,min(.38,atan2(-y,max(horiz,1e-5))));
  return {ok:true,yaw,pitch};
}

function weaponClassAllowed(binding,cls) {
  const list=Array.isArray(binding.equipmentSlots?.weaponClasses)
    ? binding.equipmentSlots.weaponClasses
    : Array.isArray(binding.capabilities?.weaponClasses)
      ? binding.capabilities.weaponClasses
      : null;
  return !list || list.includes(cls);
}

/**
 * Samples bind-relative finite Euler deltas (radians) for confirmed equipment
 * actions (`draw_bow`, `guard_shield`) and the 5 legacy held hand-attack
 * variants (`attack_thrust`, `attack_sweep`, `attack_cleave`, `attack_smash`,
 * `attack_cast`). Reads host `timeline` and equipment state strictly without
 * mutating them or creating damage windows. Commits atomically via
 * `out.add(jointIndex, rx, ry, rz, weight)` only when the full sample succeeds.
 *
 * @param {object} input
 * @param {{ add: (jointIndex: number, rx: number, ry: number, rz: number, weight: number) => void }} out
 * @returns {Readonly<object>}
 */
export function sampleEquipmentPose(input,out) {
  if (!isPlain(input) || hasDangerous(input)) return rejectEquip(null,'invalid_input');
  if (!out || typeof out.add!=='function') return rejectEquip(input.key,'invalid_out');
  const {key,binding,basePose,phase,u,weight,mask,targetLocal,timeline}=input;
  if (typeof key==='string' && DANGEROUS_KEYS.has(key)) return rejectEquip(key,'dangerous_key');
  if (!isSafeStr(key)) return rejectEquip(key,'invalid_input');
  const isBow=key==='draw_bow';
  const isShield=key==='guard_shield';
  const isHandVar=HAND_VARIANT_SET.has(key);
  if (!isBow && !isShield && !isHandVar) {
    return rejectEquip(key,'unsupported_equipment_key');
  }
  const fallback=isShield?'brace':isHandVar?'attack':'idle';
  if (!isPlain(binding) || hasDangerous(binding)) return rejectEquip(key,'invalid_binding',fallback);
  if (basePose!==undefined && basePose!==null && typeof basePose!=='object') {
    return rejectEquip(key,'invalid_base_pose',fallback);
  }
  if (typeof phase!=='string' || !PHASES.has(phase)) return rejectEquip(key,'invalid_phase',fallback);
  if (typeof u!=='number' || !Number.isFinite(u) || u<0 || u>1) return rejectEquip(key,'invalid_phase',fallback);
  if (typeof weight!=='number' || !Number.isFinite(weight) || weight<0 || weight>1) {
    return rejectEquip(key,'invalid_weight',fallback);
  }
  if (!validateMask(mask)) return rejectEquip(key,'invalid_mask',fallback);
  const aim=parseAim(targetLocal);
  if (!aim.ok) return rejectEquip(key,aim.reason,fallback);

  const archetype=normalizeArchetype(
    binding.rigArchetype ?? binding.archetype ?? binding.motionProfile?.archetype ?? binding.dna?.archetype
  );
  if (archetype!=='biped') return rejectEquip(key,'incompatible_archetype',fallback);

  let activePhase=phase;
  let activeU=u;
  let done=false;
  if (isBow || isShield) {
    if (timeline===undefined || timeline===null) return rejectEquip(key,'missing_timeline',fallback);
    const tl=parseTimeline(timeline);
    if (!tl.ok) return rejectEquip(key,tl.reason,fallback);
    activePhase=tl.phase;
    activeU=tl.u;
    done=tl.done;
  } else if (timeline!==undefined && timeline!==null) {
    const tl=parseTimeline(timeline);
    if (!tl.ok) return rejectEquip(key,tl.reason,fallback);
    activePhase=tl.phase;
    activeU=tl.u;
    done=tl.done;
  }

  // Per-frame overrides replace cached binding values so weapon loss or broken
  // limbs withdraw the pose immediately without recompiling the binding.
  const ctx=isPlain(input.context)?input.context:null;
  const equipSet=new Set();
  const equipSrc=input.equipment!==undefined?input.equipment:(ctx?.equipment!==undefined?ctx.equipment:binding.equipment);
  readTokenList(equipSrc,equipSet);

  const authSet=new Set();
  const hasExplicitAuth=input.authorizedSkills!==undefined || ctx?.authorizedSkills!==undefined ||
    binding.authorizedSkills!==undefined;
  const authSrc=input.authorizedSkills!==undefined
    ? input.authorizedSkills
    : (ctx?.authorizedSkills!==undefined?ctx.authorizedSkills:binding.authorizedSkills);
  readTokenList(authSrc,authSet);
  const skillId=isSafeStr(input.skillId)?input.skillId
    :(isSafeStr(ctx?.skillId)?ctx.skillId:(isSafeStr(timeline?.skillId)?timeline.skillId:null));

  const brokenSet=new Set();
  const brokenSrc=input.brokenParts!==undefined
    ? input.brokenParts
    : (ctx?.brokenParts!==undefined?ctx.brokenParts:binding.brokenParts);
  if (Array.isArray(brokenSrc) || brokenSrc instanceof Set) {
    for (const part of brokenSrc) {
      const n=normalizeBroken(part);
      if (n) brokenSet.add(n);
    }
  }

  const occupied=new Map();
  const occSrc=input.occupiedHands!==undefined
    ? input.occupiedHands
    : (ctx?.occupiedHands!==undefined?ctx.occupiedHands:binding.occupiedHands);
  readOccupied(occSrc,occupied);

  const handBlocked=(hand,allowed)=>{
    if (!occupied.has(hand)) return false;
    const occ=occupied.get(hand);
    return !(allowed && occ===allowed);
  };

  let armL=null;
  let armR=null;
  let socketId=null;
  let shieldBrace=false;

  if (isBow) {
    if (!weaponClassAllowed(binding,'bow')) return rejectEquip(key,'disallowed_equipment',fallback);
    if (!equipSet.has('bow')) return rejectEquip(key,'missing_equipment',fallback);
    const skillOk=hasExplicitAuth
      ? ([...BOW_SKILLS].some(s=>authSet.has(s)))
      : (skillId!==null && BOW_SKILLS.has(skillId));
    if (!skillOk) return rejectEquip(key,'unauthorized_skill',fallback);
    if (brokenSet.has('arm_L') || brokenSet.has('arm_R')) return rejectEquip(key,'broken_limb',fallback);
    if (handBlocked('arm_L','bow') || handBlocked('arm_R','bow')) return rejectEquip(key,'hand_occupied',fallback);
    const resL=resolveArmChain(binding,'L');
    if (!resL.ok) return rejectEquip(key,resL.reason,fallback);
    const resR=resolveArmChain(binding,'R');
    if (!resR.ok) return rejectEquip(key,resR.reason,fallback);
    if (resL.upper.index===resR.upper.index || resL.upper.index===resR.lower.index ||
        resL.lower.index===resR.upper.index || resL.lower.index===resR.lower.index) {
      return rejectEquip(key,'duplicate_bilateral_bone',fallback);
    }
    armL=resL;
    armR=resR;
    const sock=resolveEquipmentSocket('bow',binding,armL,armR);
    if (!sock.ok) return rejectEquip(key,sock.reason,fallback);
    socketId=sock.socketId;
  } else if (isShield) {
    if (!weaponClassAllowed(binding,'shield')) return rejectEquip(key,'disallowed_equipment',fallback);
    if (!equipSet.has('shield')) return rejectEquip(key,'missing_equipment',fallback);
    const skillOk=hasExplicitAuth
      ? ([...SHIELD_SKILLS].some(s=>authSet.has(s)))
      : (skillId!==null && SHIELD_SKILLS.has(skillId));
    if (!skillOk) return rejectEquip(key,'unauthorized_skill',fallback);
    if (brokenSet.has('arm_L')) return rejectEquip(key,'broken_limb',fallback);
    if (handBlocked('arm_L','shield')) return rejectEquip(key,'hand_occupied',fallback);
    const resL=resolveArmChain(binding,'L');
    if (!resL.ok) return rejectEquip(key,resL.reason,fallback);
    armL=resL;
    const sock=resolveEquipmentSocket('shield',binding,armL,null);
    if (!sock.ok) return rejectEquip(key,sock.reason,fallback);
    socketId=sock.socketId;
  } else {
    const variantsBlock=isPlain(binding.variants)?binding.variants
      :(isPlain(binding.actions?.variants)?binding.actions.variants:null);
    const handAction=isSafeStr(input.handAction)?input.handAction
      :(isSafeStr(binding.handAction)?binding.handAction
        :(isSafeStr(variantsBlock?.handAction)?variantsBlock.handAction:null));
    const moveFromSkill=skillId && hasOwn(skills,skillId)?skills[skillId]:null;
    if (handAction) {
      if (!hasOwn(handClips,handAction)) return rejectEquip(key,'incompatible_hand_action',fallback);
      if (!handClips[handAction].includes(key)) return rejectEquip(key,'incompatible_hand_action',fallback);
    } else if (moveFromSkill!==key) {
      return rejectEquip(key,'missing_hand_action',fallback);
    }
    if (Array.isArray(variantsBlock?.clips) && variantsBlock.clips.length>0 && !variantsBlock.clips.includes(key)) {
      return rejectEquip(key,'incompatible_hand_action',fallback);
    }
    if (brokenSet.has('arm_R')) return rejectEquip(key,'broken_limb',fallback);
    if (handBlocked('arm_R',handAction)) return rejectEquip(key,'hand_occupied',fallback);
    const resR=resolveArmChain(binding,'R');
    if (!resR.ok) return rejectEquip(key,resR.reason,fallback);
    armR=resR;
    const wantsShield=binding.shield===true || variantsBlock?.shield===true || equipSet.has('shield');
    if (wantsShield && !brokenSet.has('arm_L') && !handBlocked('arm_L','shield')) {
      const resL=resolveArmChain(binding,'L');
      if (resL.ok && resL.upper.index!==armR.upper.index && resL.lower.index!==armR.lower.index &&
          resL.upper.index!==armR.lower.index && resL.lower.index!==armR.upper.index) {
        armL=resL;
        shieldBrace=true;
      }
    }
  }

  if (weight===0 || done) {
    return Object.freeze({
      ok:true,
      key,
      phase:activePhase,
      u:activeU,
      done,
      usedChains:EMPTY_ARRAY,
      usedChannels:EMPTY_ARRAY,
      written:0,
      socketId,
      fallback:null,
    });
  }

  const torso=brokenSet.has('torso')?null:resolveSingleJoint(binding,'torso',['chest','torso','body']);
  const head=brokenSet.has('head')?null:resolveSingleJoint(binding,'head',['head']);

  let count=0;
  const usedChains=[];
  const usedChannels=[];
  const pushJoint=(joint,chainName,channel,rx,ry,rz)=>{
    if (!joint || count>=SCRATCH_CAP) return true;
    const mw=maskWeight(mask,channel,joint.name,joint.index);
    const w=weight*mw;
    if (!(w>0)) return true;
    clampToLimits(rx,ry,rz,joint.limits,tmpDelta);
    const cx=tmpDelta[0],cy=tmpDelta[1],cz=tmpDelta[2];
    if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(cz) || !Number.isFinite(w)) {
      return false;
    }
    sIdx[count]=joint.index;
    sRx[count]=cx;
    sRy[count]=cy;
    sRz[count]=cz;
    sW[count]=w;
    count+=1;
    if (!usedChains.includes(chainName)) usedChains.push(chainName);
    if (!usedChannels.includes(channel)) usedChannels.push(channel);
    return true;
  };

  let ok=true;
  if (isBow) {
    let draw=0,raise=0,recoil=0;
    if (activePhase==='enter') {
      draw=ease(activeU);
      raise=ease(min(1,activeU*1.4));
    } else if (activePhase==='hold') {
      const release=ease(min(1,activeU*2.5));
      draw=1-.85*release;
      raise=1;
      recoil=sin(min(1,activeU)*PI);
    } else {
      const settle=1-ease(activeU);
      draw=.15*settle;
      raise=settle;
    }
    ok &&= pushJoint(armL.upper,'arm_L','arm_L',
      -1.28*raise+.08*recoil+aim.pitch*raise,
      .34*raise+.28*aim.yaw*raise,
      -.18*raise);
    ok &&= pushJoint(armL.lower,'arm_L','arm_L',
      -.18*raise+.06*draw,
      .08*raise,
      0);
    ok &&= pushJoint(armR.upper,'arm_R','arm_R',
      -.92*raise+.38*draw-.14*recoil+.65*aim.pitch*raise,
      -.32*raise-.42*draw,
      .52*raise+.28*draw+.16*recoil);
    ok &&= pushJoint(armR.lower,'arm_R','arm_R',
      -1.12*draw+.32*recoil-.24*raise,
      -.26*draw,
      -.18*draw);
    if (torso) {
      ok &&= pushJoint(torso,'torso','torso',
        -.05*draw+.06*aim.pitch*raise,
        -.22*draw+.12*aim.yaw*raise,
        .04*draw);
    }
    if (head) {
      ok &&= pushJoint(head,'head','head',
        .04*draw+.35*aim.pitch*raise,
        .22*draw+.45*aim.yaw*raise,
        -.04*draw);
    }
  } else if (isShield) {
    let guard=0,brace=0;
    if (activePhase==='enter') {
      guard=ease(activeU);
    } else if (activePhase==='hold') {
      guard=1;
      brace=.75+.25*sin(activeU*PI);
    } else {
      guard=1-ease(activeU);
    }
    ok &&= pushJoint(armL.upper,'arm_L','arm_L',
      -.82*guard-.16*brace+.4*aim.pitch*guard,
      .54*guard+.12*brace+.35*aim.yaw*guard,
      -.24*guard);
    ok &&= pushJoint(armL.lower,'arm_L','arm_L',
      -.76*guard-.18*brace,
      .34*guard,
      -.12*guard);
    if (torso) {
      ok &&= pushJoint(torso,'torso','torso',
        .1*guard+.06*brace,
        .18*guard+.15*aim.yaw*guard,
        -.05*guard);
    }
    if (head) {
      ok &&= pushJoint(head,'head','head',
        -.04*guard+.25*aim.pitch*guard,
        -.12*guard+.35*aim.yaw*guard,
        0);
    }
  } else {
    let load=0,force=0;
    if (activePhase==='enter') {
      load=ease(activeU);
    } else if (activePhase==='hold') {
      const s=ease(activeU);
      load=1-s;
      force=s;
    } else {
      force=1-ease(activeU);
    }
    computeHandDelta(key,'arm',1,false,load,force,shieldBrace,tmpDelta);
    ok &&= pushJoint(armR.upper,'arm_R','arm_R',tmpDelta[0],tmpDelta[1],tmpDelta[2]);
    computeHandDelta(key,'arm',1,true,load,force,shieldBrace,tmpDelta);
    ok &&= pushJoint(armR.lower,'arm_R','arm_R',tmpDelta[0],tmpDelta[1],tmpDelta[2]);
    if (shieldBrace && armL) {
      computeHandDelta(key,'arm',-1,false,load,force,true,tmpDelta);
      ok &&= pushJoint(armL.upper,'arm_L','arm_L',tmpDelta[0],tmpDelta[1],tmpDelta[2]);
      computeHandDelta(key,'arm',-1,true,load,force,true,tmpDelta);
      ok &&= pushJoint(armL.lower,'arm_L','arm_L',tmpDelta[0],tmpDelta[1],tmpDelta[2]);
    }
    if (torso) {
      computeHandDelta(key,'torso',0,false,load,force,shieldBrace,tmpDelta);
      ok &&= pushJoint(torso,'torso','torso',tmpDelta[0],tmpDelta[1],tmpDelta[2]);
    }
  }

  if (!ok) {
    return rejectEquip(key,'non_finite_pose',fallback);
  }
  for (let i=0;i<count;i+=1) {
    out.add(sIdx[i],sRx[i],sRy[i],sRz[i],sW[i]);
  }
  return Object.freeze({
    ok:true,
    key,
    phase:activePhase,
    u:activeU,
    done:false,
    usedChains:Object.freeze(usedChains),
    usedChannels:Object.freeze(usedChannels),
    written:count,
    socketId,
    fallback:null,
  });
}
