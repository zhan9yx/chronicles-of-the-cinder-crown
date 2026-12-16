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
const {sin,cos,PI}=Math;

export function motionVariants(joints,type,profile,legacy) {
  const hearing=profile?.hearing??legacy.hearing;
  const handAction=profile?.handAction??legacy.handAction;
  if (hearing!=null && !Object.hasOwn(attention,hearing)) throw RangeError('Unknown hearing response');
  if (handAction!=null && !Object.hasOwn(handClips,handAction)) throw RangeError('Unknown hand action');
  const ears=type==='quadruped' && joints.head && joints.ear_L && joints.ear_R;
  const arm=side=>joints['arm_'+side+'_upper'] &&
    joints['arm_'+side+'_lower']?.parentId==='arm_'+side+'_upper';
  const arms=type==='biped' && arm('R');
  const held=arms && handAction;
  const shield=held && arm('L') && (profile?.shield??legacy.shield);
  const clips=held?handClips[held]:hearing && ears?['alert']:[];
  return Object.freeze({
    hearing:ears?hearing:undefined, browseAt:ears && hearing==='deer' && legacy.browseAt?
      Object.freeze([...legacy.browseAt]):undefined,
    arms:!!arms, handAction:held||undefined, shield:!!shield, coffer:!!legacy.coffer,
    attack:held?clips[0]:legacy.coffer?'attack_bite':undefined,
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

// Local angles for independently modelled upper and lower arms. Both return
// to the same bind pose. Only the host timeline chooses a gameplay effect.
export function applyHandAction(b,action,shield) {
  const {key,load:w,force:f}=action,r=b.joint.rotation;
  if (b.role==='torso') {
    r.y+=(key==='attack_sweep'?.21:.115)*(w-f);
    r.x+=key==='attack_cast'?-.13*w:.13*f-.07*w;
  }
  if (b.role!=='arm') return;
  if (b.side<0) {
    if (shield) {r.x-=b.lower?.12*w:.23*w+.12*f;r.z-=.09*(w+f);}
    return;
  }
  const lower=b.lower;
  switch (key) {
    case 'attack_thrust':
      r.x+=lower?.58*w+1.48*f:.21*w-.56*f;
      r.z+=.07*(w+f);
      break;
    case 'attack_sweep':
      r.x+=lower?.59*w+.93*f:-.35*w-.25*f;
      r.y+=lower?.28*w-.43*f:.58*w-.62*f;
      r.z+=lower?-.24*w-.28*f:.32*w+.16*f;
      break;
    case 'attack_cleave':
      r.x+=lower?-.05*w+1.18*f:-.81*w+.11*f;
      r.z+=lower?-.17*f:.32*w+.08*f;
      break;
    case 'attack_smash':
      r.x+=lower?-.28*w+1.42*f:-1.12*w+.19*f;
      r.z+=.23*w;
      break;
    case 'attack_cast':
      r.x+=lower?.26*w+.86*f:-.79*w-.62*f;
      r.z+=lower?-.25*w:.61*w+.13*f;
      r.y+=.24*(w-f);
      break;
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
