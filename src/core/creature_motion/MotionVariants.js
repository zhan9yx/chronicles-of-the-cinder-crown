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
const SCRATCH_CAP=24;
const sIdx=new Int32Array(SCRATCH_CAP);
const sRx=new Float64Array(SCRATCH_CAP);
const sRy=new Float64Array(SCRATCH_CAP);
const sRz=new Float64Array(SCRATCH_CAP);
const sW=new Float64Array(SCRATCH_CAP);

const COMBAT_V2_PHASES=Object.freeze([
  'windup','active','release','recovery','cancel_window','interrupted',
]);
const COMBAT_V2_PHASE_SET=new Set(COMBAT_V2_PHASES);
const COMBAT_V2_BONES=Object.freeze([
  'pelvis','spine','chest','neck','head',
  'shoulder.L','shoulder.R','upperArm.L','upperArm.R',
  'forearm.L','forearm.R','hand.L','hand.R',
  'thigh.L','thigh.R','shin.L','shin.R','foot.L','foot.R',
]);
const COMBAT_V2_UPPER_EXCLUDED=new Set([
  'pelvis','thigh.L','thigh.R','shin.L','shin.R','foot.L','foot.R',
  'eyelid.L','eyelid.R','brow.L','brow.R',
]);
const COMBAT_V2_BONE_ALIASES=Object.freeze({
  pelvis:Object.freeze(['pelvis','hips','Hips']),
  spine:Object.freeze(['spine','Spine','spine_lower']),
  chest:Object.freeze(['chest','torso','body','Chest','Spine2']),
  neck:Object.freeze(['neck','neck_0','Neck']),
  head:Object.freeze(['head','Head']),
  'shoulder.L':Object.freeze(['shoulder.L','shoulder_L','clavicle.L']),
  'shoulder.R':Object.freeze(['shoulder.R','shoulder_R','clavicle.R']),
  'upperArm.L':Object.freeze(['upperArm.L','arm_L_upper','upper_arm_L']),
  'upperArm.R':Object.freeze(['upperArm.R','arm_R_upper','upper_arm_R']),
  'forearm.L':Object.freeze(['forearm.L','arm_L_lower','forearm_L']),
  'forearm.R':Object.freeze(['forearm.R','arm_R_lower','forearm_R']),
  'hand.L':Object.freeze(['hand.L','hand_L','wrist.L']),
  'hand.R':Object.freeze(['hand.R','hand_R','wrist.R']),
  'thigh.L':Object.freeze(['thigh.L','leg_L_upper','thigh_L']),
  'thigh.R':Object.freeze(['thigh.R','leg_R_upper','thigh_R']),
  'shin.L':Object.freeze(['shin.L','leg_L_lower','shin_L']),
  'shin.R':Object.freeze(['shin.R','leg_R_lower','shin_R']),
  'foot.L':Object.freeze(['foot.L','foot_L']),
  'foot.R':Object.freeze(['foot.R','foot_R']),
});
const COMBAT_V2_MIRROR_BONE=Object.freeze({
  'shoulder.L':'shoulder.R','shoulder.R':'shoulder.L',
  'upperArm.L':'upperArm.R','upperArm.R':'upperArm.L',
  'forearm.L':'forearm.R','forearm.R':'forearm.L',
  'hand.L':'hand.R','hand.R':'hand.L',
  'thigh.L':'thigh.R','thigh.R':'thigh.L',
  'shin.L':'shin.R','shin.R':'shin.L',
  'foot.L':'foot.R','foot.R':'foot.L',
});
const COMBAT_V2_ROM=Object.freeze({
  pelvis:Object.freeze({rx:[-.65,.75],ry:[-1.05,1.05],rz:[-.45,.45]}),
  spine:Object.freeze({rx:[-.55,.65],ry:[-.85,.85],rz:[-.45,.45]}),
  chest:Object.freeze({rx:[-.65,.75],ry:[-1.05,1.05],rz:[-.50,.50]}),
  neck:Object.freeze({rx:[-.65,.65],ry:[-.95,.95],rz:[-.45,.45]}),
  head:Object.freeze({rx:[-.70,.70],ry:[-1.10,1.10],rz:[-.45,.45]}),
  'shoulder.L':Object.freeze({rx:[-.65,.65],ry:[-.65,.65],rz:[-.65,.65]}),
  'shoulder.R':Object.freeze({rx:[-.65,.65],ry:[-.65,.65],rz:[-.65,.65]}),
  'upperArm.L':Object.freeze({rx:[-2.85,1.15],ry:[-1.65,1.65],rz:[-1.65,1.65]}),
  'upperArm.R':Object.freeze({rx:[-2.85,1.15],ry:[-1.65,1.65],rz:[-1.65,1.65]}),
  'forearm.L':Object.freeze({rx:[-2.3562,0],ry:[-.95,.95],rz:[-.65,.65]}),
  'forearm.R':Object.freeze({rx:[-2.3562,0],ry:[-.95,.95],rz:[-.65,.65]}),
  'hand.L':Object.freeze({rx:[-1.15,1.15],ry:[-.95,.95],rz:[-.95,.95]}),
  'hand.R':Object.freeze({rx:[-1.15,1.15],ry:[-.95,.95],rz:[-.95,.95]}),
  'thigh.L':Object.freeze({rx:[-1.75,.85],ry:[-.65,.65],rz:[-.65,.65]}),
  'thigh.R':Object.freeze({rx:[-1.75,.85],ry:[-.65,.65],rz:[-.65,.65]}),
  'shin.L':Object.freeze({rx:[0,2.3038],ry:[-.20,.20],rz:[-.15,.15]}),
  'shin.R':Object.freeze({rx:[0,2.3038],ry:[-.20,.20],rz:[-.15,.15]}),
  'foot.L':Object.freeze({rx:[-.85,.85],ry:[-.45,.45],rz:[-.45,.45]}),
  'foot.R':Object.freeze({rx:[-.85,.85],ry:[-.45,.45],rz:[-.45,.45]}),
});
const BODY_SCALE_PROFILES_V2=Object.freeze({
  petite:Object.freeze({id:'petite',bodyPlan:'humanoid',heightScale:.88,statureM:1.549,girthScale:.90,shoulderWidthM:.33,upperArmLenM:.264,forearmLenM:.238,handGripLenM:.062,forwardHunchRad:0,girthAbductionRad:0,tempoScale:.94}),
  standard:Object.freeze({id:'standard',bodyPlan:'humanoid',heightScale:1.00,statureM:1.760,girthScale:1.00,shoulderWidthM:.38,upperArmLenM:.300,forearmLenM:.270,handGripLenM:.070,forwardHunchRad:0,girthAbductionRad:0,tempoScale:1.00}),
  stout:Object.freeze({id:'stout',bodyPlan:'humanoid',heightScale:1.14,statureM:2.006,girthScale:1.16,shoulderWidthM:.44,upperArmLenM:.342,forearmLenM:.308,handGripLenM:.080,forwardHunchRad:.02,girthAbductionRad:.055,tempoScale:1.08}),
  goblin:Object.freeze({id:'goblin',bodyPlan:'semi_humanoid',heightScale:.62,statureM:1.091,girthScale:.82,shoulderWidthM:.25,upperArmLenM:.215,forearmLenM:.195,handGripLenM:.052,forwardHunchRad:.14,girthAbductionRad:.02,tempoScale:.86}),
  orc:Object.freeze({id:'orc',bodyPlan:'semi_humanoid',heightScale:1.28,statureM:2.253,girthScale:1.32,shoulderWidthM:.52,upperArmLenM:.390,forearmLenM:.352,handGripLenM:.092,forwardHunchRad:.10,girthAbductionRad:.095,tempoScale:1.18}),
  skeleton:Object.freeze({id:'skeleton',bodyPlan:'semi_humanoid',heightScale:1.00,statureM:1.760,girthScale:.78,shoulderWidthM:.34,upperArmLenM:.300,forearmLenM:.270,handGripLenM:.070,forwardHunchRad:.05,girthAbductionRad:0,tempoScale:1.00}),
});
function deepFreeze(obj) {
  if (obj && typeof obj==='object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const v of Object.values(obj)) deepFreeze(v);
  }
  return obj;
}
// Authoritative 14 humanoid/semi-humanoid combat sets aligned 1:1 with data/motion_library/v2/combat_sets.json.
const COMBAT_SETS_V2=deepFreeze({
  unarmed:{
    setId:'unarmed',activityId:'unarmed',weaponClass:'unarmed',
    acceptedWeaponClasses:['unarmed','none','caestus','knuckle','fist'],
    grip:'unarmed',delivery:'physical',layerId:'upper_combat_weapon',exclusiveWithLayer:'upper_combat_magic',
    techniques:['jab','hook','roundhouse','palm_strike'],
    aliases:['unarmed','unarmed_jab','unarmed_hook','unarmed_strike','punch','jab','brawl_punch'],
    requiresWeaponEquipped:false,requiresShield:false,requiresSecondaryGripIk:false,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:false,requiresMagicCapability:false,
    approvedDisarmFallback:null,approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'unarmed',gripMode:'unarmed',primaryGrip:'grip.R',secondaryGrip:null,secondaryGripOffsetLocalM:[0,0,0],tipOffsetLocalM:[0,-.10,.04],strikeMarkers:['knuckle_R','knuckle_L'],castOrigin:null,weaponLengthM:.12},
    phaseKeyframes:{
      windup:{spine:[.06,.14,0],chest:[.08,.26,-.04],neck:[-.04,-.16,0],head:[-.04,-.18,0],'shoulder.R':[-.06,.12,.08],'upperArm.R':[-.58,.16,.18],'forearm.R':[-1.88,0,-.12],'hand.R':[.06,0,-.16],'shoulder.L':[-.08,-.10,-.06],'upperArm.L':[-.94,-.22,-.18],'forearm.L':[-1.74,0,.12],'hand.L':[.08,0,.14]},
      active:{spine:[.10,-.18,.02],chest:[.12,-.34,.04],neck:[-.06,.20,0],head:[-.04,.24,0],'shoulder.R':[-.12,-.22,.06],'upperArm.R':[-1.52,-.16,.08],'forearm.R':[-.14,0,0],'hand.R':[0,0,-.36],'shoulder.L':[.04,.08,-.06],'upperArm.L':[-.62,-.10,-.22],'forearm.L':[-1.92,0,.16],'hand.L':[.06,0,.12]},
      release:{spine:[.08,-.24,.04],chest:[.10,-.42,.06],neck:[-.04,.24,0],head:[-.02,.28,0],'shoulder.R':[-.08,-.26,.14],'upperArm.R':[-1.36,-.58,.24],'forearm.R':[-.92,-.18,0],'hand.R':[.06,-.14,-.24],'shoulder.L':[.02,.04,-.04],'upperArm.L':[-.74,-.16,-.18],'forearm.L':[-1.80,0,.14],'hand.L':[.04,0,.10]},
      recovery:{spine:[.04,-.06,0],chest:[.06,-.10,0],neck:[-.02,.06,0],head:[0,.08,0],'shoulder.R':[-.02,-.04,.04],'upperArm.R':[-.76,-.10,.12],'forearm.R':[-1.42,0,-.06],'hand.R':[0,0,-.10],'shoulder.L':[-.02,-.04,-.04],'upperArm.L':[-.78,-.12,-.14],'forearm.L':[-1.48,0,.08],'hand.L':[0,0,.08]},
      cancel_window:{spine:[.02,0,0],chest:[.03,0,0],neck:[0,0,0],head:[0,0,0],'shoulder.R':[0,0,.02],'upperArm.R':[-.42,0,.08],'forearm.R':[-.96,0,0],'hand.R':[0,0,0],'shoulder.L':[0,0,-.02],'upperArm.L':[-.44,0,-.08],'forearm.L':[-.98,0,0],'hand.L':[0,0,0]},
      interrupted:{spine:[-.14,.12,.06],chest:[-.22,.18,.08],neck:[.12,-.10,-.06],head:[.14,-.12,-.08],'shoulder.R':[.10,.12,.18],'upperArm.R':[-.22,.24,.42],'forearm.R':[-1.18,0,0],'hand.R':[.10,0,0],'shoulder.L':[.08,-.10,-.16],'upperArm.L':[-.26,-.20,-.38],'forearm.L':[-1.22,0,0],'hand.L':[.08,0,0]},
    },
  },
  '1h_sword':{
    setId:'1h_sword',activityId:'1h_sword',weaponClass:'sword',
    acceptedWeaponClasses:['sword','1h_sword','shortsword','longsword_1h','scimitar','rapier','sabre','katana_1h'],
    grip:'one_hand',delivery:'physical',layerId:'upper_combat_weapon',exclusiveWithLayer:'upper_combat_magic',
    techniques:['slash_horizontal','thrust','backhand_slash','recovery'],
    aliases:['1h_sword','sword_light_slash','sword_thrust','sword_slash','heroic_slash','slash_horizontal'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:false,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:false,requiresMagicCapability:false,
    approvedDisarmFallback:'unarmed',approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'sword',gripMode:'one_hand',primaryGrip:'grip.R',secondaryGrip:null,secondaryGripOffsetLocalM:[0,0,0],tipOffsetLocalM:[0,0,.92],strikeMarkers:['blade_mid','tip'],castOrigin:null,weaponLengthM:.92},
    phaseKeyframes:{
      windup:{spine:[-.04,.20,.02],chest:[-.06,.44,.04],neck:[.02,-.26,0],head:[.02,-.32,0],'shoulder.R':[-.10,.22,.18],'upperArm.R':[-1.06,.68,.64],'forearm.R':[-.88,.16,-.10],'hand.R':[-.22,.24,.18],'shoulder.L':[.04,-.08,-.08],'upperArm.L':[.22,-.18,-.28],'forearm.L':[-.66,0,0],'hand.L':[0,0,0]},
      active:{spine:[.08,-.22,-.02],chest:[.12,-.48,-.04],neck:[-.04,.28,0],head:[-.04,.36,0],'shoulder.R':[-.12,-.24,.10],'upperArm.R':[-1.42,-.78,.28],'forearm.R':[-.32,-.22,0],'hand.R':[.18,-.36,-.42],'shoulder.L':[.08,.08,-.12],'upperArm.L':[.36,-.12,-.34],'forearm.L':[-.86,0,0],'hand.L':[0,0,0]},
      release:{spine:[.10,-.28,-.03],chest:[.14,-.56,-.05],neck:[-.04,.34,0],head:[-.04,.42,0],'shoulder.R':[-.08,-.28,.04],'upperArm.R':[-1.18,-1.04,.14],'forearm.R':[-.52,-.18,0],'hand.R':[.12,-.44,-.28],'shoulder.L':[.08,.10,-.10],'upperArm.L':[.40,-.10,-.30],'forearm.L':[-.94,0,0],'hand.L':[0,0,0]},
      recovery:{spine:[.04,-.10,0],chest:[.06,-.18,0],neck:[-.02,.10,0],head:[0,.14,0],'shoulder.R':[-.04,-.08,.06],'upperArm.R':[-.72,-.32,.14],'forearm.R':[-.78,-.06,0],'hand.R':[.04,-.14,-.10],'shoulder.L':[.02,.02,-.04],'upperArm.L':[.14,-.06,-.16],'forearm.L':[-.52,0,0],'hand.L':[0,0,0]},
      cancel_window:{spine:[.02,0,0],chest:[.02,-.04,0],neck:[0,.02,0],head:[0,.02,0],'shoulder.R':[0,0,.04],'upperArm.R':[-.46,.06,.10],'forearm.R':[-.64,0,0],'hand.R':[0,0,0],'shoulder.L':[0,0,-.02],'upperArm.L':[.04,0,-.08],'forearm.L':[-.34,0,0],'hand.L':[0,0,0]},
      interrupted:{spine:[-.14,.18,.06],chest:[-.20,.28,.10],neck:[.10,-.14,-.06],head:[.12,-.18,-.06],'shoulder.R':[.12,.18,.24],'upperArm.R':[-.36,.42,.54],'forearm.R':[-1.14,0,0],'hand.R':[.14,.10,.12],'shoulder.L':[.06,-.08,-.14],'upperArm.L':[-.12,-.16,-.34],'forearm.L':[-.94,0,0],'hand.L':[0,0,0]},
    },
  },
  sword_shield:{
    setId:'sword_shield',activityId:'shield_bash',weaponClass:'shield',
    acceptedWeaponClasses:['shield','sword_shield','buckler','kite_shield','tower_shield','round_shield','sword','1h_sword','mace_1h'],
    grip:'one_hand',delivery:'physical',layerId:'upper_combat_weapon',exclusiveWithLayer:'upper_combat_magic',
    techniques:['shield_bash','raised_guard','counter_slash','parry'],
    aliases:['sword_shield','shield_bash','sword_shield_counter'],
    requiresWeaponEquipped:true,requiresShield:true,requiresSecondaryGripIk:false,
    requiresIntactDominantArm:false,requiresIntactOffhandArm:true,requiresMagicCapability:false,
    approvedDisarmFallback:'unarmed',approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'shield',gripMode:'one_hand',primaryGrip:'grip.L',secondaryGrip:'grip.R',secondaryGripOffsetLocalM:[0,0,0],tipOffsetLocalM:[0,-.08,.42],strikeMarkers:['shield_boss','blade_mid'],castOrigin:null,weaponLengthM:.56},
    phaseKeyframes:{
      windup:{spine:[.08,-.14,-.02],chest:[.12,-.24,-.04],neck:[-.04,.16,0],head:[-.04,.20,0],'shoulder.L':[-.14,-.14,-.08],'upperArm.L':[-1.02,.58,.26],'forearm.L':[-1.24,.42,.12],'hand.L':[.06,.22,.14],'shoulder.R':[.04,.12,.10],'upperArm.R':[-.58,.48,.34],'forearm.R':[-1.42,0,0],'hand.R':[-.10,.12,.08]},
      active:{spine:[.14,.14,.03],chest:[.20,.28,.05],neck:[-.06,-.18,0],head:[-.06,-.22,0],'shoulder.L':[-.22,.18,-.04],'upperArm.L':[-1.46,.24,.08],'forearm.L':[-.56,.36,.08],'hand.L':[.14,.16,.08],'shoulder.R':[-.08,-.12,.12],'upperArm.R':[-1.18,-.34,.22],'forearm.R':[-.48,-.12,0],'hand.R':[.12,-.24,-.24]},
      release:{spine:[.10,-.08,0],chest:[.14,-.16,-.02],neck:[-.04,.10,0],head:[-.04,.12,0],'shoulder.L':[-.14,-.10,-.06],'upperArm.L':[-1.08,.52,.22],'forearm.L':[-1.12,.38,.10],'hand.L':[.06,.20,.12],'shoulder.R':[-.06,-.20,.08],'upperArm.R':[-.94,-.58,.16],'forearm.R':[-.68,-.10,0],'hand.R':[.08,-.28,-.18]},
      recovery:{spine:[.06,-.06,0],chest:[.08,-.12,0],neck:[-.02,.08,0],head:[-.02,.08,0],'shoulder.L':[-.08,-.06,-.04],'upperArm.L':[-.88,.42,.16],'forearm.L':[-1.02,.28,.06],'hand.L':[.04,.14,.08],'shoulder.R':[0,0,.06],'upperArm.R':[-.52,.12,.14],'forearm.R':[-.84,0,0],'hand.R':[0,0,0]},
      cancel_window:{spine:[.03,-.02,0],chest:[.04,-.06,0],neck:[0,.04,0],head:[0,.04,0],'shoulder.L':[-.04,-.02,-.02],'upperArm.L':[-.56,.24,.08],'forearm.L':[-.72,.16,.04],'hand.L':[0,.06,.04],'shoulder.R':[0,0,.02],'upperArm.R':[-.32,.04,.08],'forearm.R':[-.54,0,0],'hand.R':[0,0,0]},
      interrupted:{spine:[-.12,-.18,-.08],chest:[-.18,-.26,-.10],neck:[.10,.14,.06],head:[.12,.16,.06],'shoulder.L':[.08,-.16,-.22],'upperArm.L':[-.46,-.12,-.44],'forearm.L':[-.88,0,0],'hand.L':[0,0,0],'shoulder.R':[.08,.10,.16],'upperArm.R':[-.24,.22,.36],'forearm.R':[-1.02,0,0],'hand.R':[0,0,0]},
    },
  },
  '2h_greatsword':{
    setId:'2h_greatsword',activityId:'2h_cleave',weaponClass:'greatsword',
    acceptedWeaponClasses:['greatsword','greatsword_or_axe','2h_sword','greataxe','battleaxe','claymore','zweihander'],
    grip:'two_hand',delivery:'physical',layerId:'full_body_combat',exclusiveWithLayer:null,
    techniques:['2h_cleave','overhead_cleave','charged_sweep','side_cleave'],
    aliases:['2h_greatsword','2h_cleave','sword_heavy_cleave','axe_heavy_cleave','greatsword_sweep'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:true,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:true,requiresMagicCapability:false,
    approvedDisarmFallback:'unarmed',approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'greatsword',gripMode:'two_hand',primaryGrip:'grip.R',secondaryGrip:'grip.secondary',secondaryGripOffsetLocalM:[-.08,.14,-.06],tipOffsetLocalM:[0,0,1.38],strikeMarkers:['blade_mid','tip'],castOrigin:null,weaponLengthM:1.48},
    phaseKeyframes:{
      windup:{pelvis:[.06,.34,0],spine:[-.04,.26,.02],chest:[-.10,.38,.04],neck:[.04,-.42,0],head:[.04,-.48,0],'shoulder.R':[-.14,-.18,-.04],'upperArm.R':[-1.42,-.26,-.26],'forearm.R':[-1.18,.12,0],'hand.R':[-.16,.18,.14],'shoulder.L':[-.14,.22,.12],'upperArm.L':[-1.34,.56,.28],'forearm.L':[-1.06,.18,0],'hand.L':[0,0,0],'thigh.L':[-.26,0,-.06],'shin.L':[.40,0,0],'foot.L':[-.14,0,0],'thigh.R':[.16,0,.08],'shin.R':[.24,0,0],'foot.R':[-.10,0,0]},
      active:{pelvis:[.14,-.36,0],spine:[.10,-.28,-.02],chest:[.18,-.44,-.04],neck:[-.06,.44,0],head:[-.06,.52,0],'shoulder.R':[-.16,-.24,-.06],'upperArm.R':[-1.18,-.44,-.24],'forearm.R':[-.62,-.14,0],'hand.R':[.18,-.32,-.30],'shoulder.L':[-.10,-.12,-.06],'upperArm.L':[-1.18,-.36,-.10],'forearm.L':[-.46,-.08,0],'hand.L':[0,0,0],'thigh.L':[-.44,0,-.08],'shin.L':[.62,0,0],'foot.L':[-.18,0,0],'thigh.R':[.22,0,.06],'shin.R':[.28,0,0],'foot.R':[-.12,0,0]},
      release:{pelvis:[.16,-.44,0],spine:[.12,-.32,-.03],chest:[.20,-.50,-.04],neck:[-.06,.48,0],head:[-.06,.56,0],'shoulder.R':[-.10,-.26,-.06],'upperArm.R':[-.88,-.56,-.22],'forearm.R':[-.74,-.10,0],'hand.R':[.14,-.38,-.22],'shoulder.L':[-.06,-.16,-.08],'upperArm.L':[-.82,-.50,-.18],'forearm.L':[-.62,0,0],'hand.L':[0,0,0],'thigh.L':[-.46,0,-.08],'shin.L':[.64,0,0],'foot.L':[-.18,0,0],'thigh.R':[.24,0,.06],'shin.R':[.30,0,0],'foot.R':[-.14,0,0]},
      recovery:{pelvis:[.08,-.14,0],spine:[.06,-.10,0],chest:[.10,-.16,0],neck:[-.02,.14,0],head:[-.02,.16,0],'shoulder.R':[-.08,-.18,-.04],'upperArm.R':[-.78,-.30,-.22],'forearm.R':[-.94,0,0],'hand.R':[.04,-.10,-.08],'shoulder.L':[-.04,-.04,-.04],'upperArm.L':[-.68,-.12,-.08],'forearm.L':[-.78,0,0],'hand.L':[0,0,0],'thigh.L':[-.22,0,-.04],'shin.L':[.32,0,0],'foot.L':[-.10,0,0],'thigh.R':[.10,0,.04],'shin.R':[.16,0,0],'foot.R':[-.06,0,0]},
      cancel_window:{pelvis:[.04,-.04,0],spine:[.02,-.02,0],chest:[.04,-.04,0],neck:[0,.04,0],head:[0,.04,0],'shoulder.R':[-.08,-.16,-.04],'upperArm.R':[-.72,-.26,-.22],'forearm.R':[-.98,0,0],'hand.R':[0,0,0],'shoulder.L':[0,0,-.02],'upperArm.L':[-.64,.16,.08],'forearm.L':[-.88,0,0],'hand.L':[0,0,0],'thigh.L':[-.08,0,-.02],'shin.L':[.14,0,0],'foot.L':[-.04,0,0],'thigh.R':[.04,0,.02],'shin.R':[.08,0,0],'foot.R':[-.02,0,0]},
      interrupted:{pelvis:[-.10,.14,.04],spine:[-.14,.16,.06],chest:[-.22,.22,.08],neck:[.12,-.14,-.06],head:[.14,-.18,-.06],'shoulder.R':[-.04,-.12,-.02],'upperArm.R':[-.74,-.20,-.18],'forearm.R':[-1.18,0,0],'hand.R':[.10,0,0],'shoulder.L':[.08,.10,-.10],'upperArm.L':[-.56,.26,.06],'forearm.L':[-1.14,0,0],'hand.L':[0,0,0],'thigh.L':[-.18,0,-.04],'shin.L':[.28,0,0],'foot.L':[-.10,0,0],'thigh.R':[.12,0,.04],'shin.R':[.18,0,0],'foot.R':[-.06,0,0]},
    },
  },
  '2h_hammer':{
    setId:'2h_hammer',activityId:'2h_hammer',weaponClass:'hammer',
    acceptedWeaponClasses:['hammer','warhammer','maul','mace','greatclub','pickaxe','2h_hammer'],
    grip:'two_hand',delivery:'physical',layerId:'full_body_combat',exclusiveWithLayer:null,
    techniques:['overhead_smash','ground_impact_smash','charged_smash'],
    aliases:['2h_hammer','hammer_smash','hammer_slam','overhead_heavy_smash','club_overhead','colossal_overhead_smash'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:true,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:true,requiresMagicCapability:false,
    approvedDisarmFallback:'unarmed',approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'hammer',gripMode:'two_hand',primaryGrip:'grip.R',secondaryGrip:'grip.secondary',secondaryGripOffsetLocalM:[-.10,.16,-.04],tipOffsetLocalM:[0,0,1.18],strikeMarkers:['hammer_head','shockwave_origin'],castOrigin:null,weaponLengthM:1.24},
    phaseKeyframes:{
      windup:{pelvis:[-.08,.06,0],spine:[-.16,.04,0],chest:[-.26,.08,0],neck:[.14,-.06,0],head:[.16,-.06,0],'shoulder.R':[-.28,-.14,-.06],'upperArm.R':[-2.34,-.18,-.22],'forearm.R':[-1.22,0,0],'hand.R':[-.24,0,0],'shoulder.L':[-.28,.14,.06],'upperArm.L':[-2.28,.16,.20],'forearm.L':[-1.18,0,0],'hand.L':[0,0,0],'thigh.L':[-.14,0,-.06],'shin.L':[.22,0,0],'foot.L':[-.08,0,0],'thigh.R':[-.10,0,.06],'shin.R':[.18,0,0],'foot.R':[-.08,0,0]},
      active:{pelvis:[.20,-.04,0],spine:[.26,-.04,0],chest:[.42,-.06,0],neck:[-.24,.04,0],head:[-.22,.04,0],'shoulder.R':[.06,-.20,-.06],'upperArm.R':[-.94,-.26,-.24],'forearm.R':[-.52,0,0],'hand.R':[.40,0,0],'shoulder.L':[.06,.20,.06],'upperArm.L':[-.88,.24,.22],'forearm.L':[-.56,0,0],'hand.L':[0,0,0],'thigh.L':[-.52,0,-.08],'shin.L':[.78,0,0],'foot.L':[-.24,0,0],'thigh.R':[-.44,0,.08],'shin.R':[.68,0,0],'foot.R':[-.22,0,0]},
      release:{pelvis:[.16,-.04,0],spine:[.20,-.02,0],chest:[.32,-.04,0],neck:[-.18,.02,0],head:[-.16,.02,0],'shoulder.R':[.02,-.18,-.06],'upperArm.R':[-1.04,-.24,-.22],'forearm.R':[-.68,0,0],'hand.R':[.24,0,0],'shoulder.L':[.02,.18,.06],'upperArm.L':[-.98,.22,.20],'forearm.L':[-.72,0,0],'hand.L':[0,0,0],'thigh.L':[-.44,0,-.08],'shin.L':[.66,0,0],'foot.L':[-.20,0,0],'thigh.R':[-.38,0,.08],'shin.R':[.58,0,0],'foot.R':[-.18,0,0]},
      recovery:{pelvis:[.08,0,0],spine:[.10,0,0],chest:[.14,0,0],neck:[-.06,0,0],head:[-.06,0,0],'shoulder.R':[-.04,-.16,-.04],'upperArm.R':[-.82,-.22,-.22],'forearm.R':[-.88,0,0],'hand.R':[.08,0,0],'shoulder.L':[-.04,.16,.04],'upperArm.L':[-.78,.20,.20],'forearm.L':[-.90,0,0],'hand.L':[0,0,0],'thigh.L':[-.20,0,-.04],'shin.L':[.30,0,0],'foot.L':[-.10,0,0],'thigh.R':[-.16,0,.04],'shin.R':[.24,0,0],'foot.R':[-.08,0,0]},
      cancel_window:{pelvis:[.03,0,0],spine:[.04,0,0],chest:[.05,0,0],neck:[-.02,0,0],head:[-.02,0,0],'shoulder.R':[-.06,-.16,-.04],'upperArm.R':[-.74,-.22,-.22],'forearm.R':[-.94,0,0],'hand.R':[0,0,0],'shoulder.L':[-.06,.16,.04],'upperArm.L':[-.70,.20,.20],'forearm.L':[-.96,0,0],'hand.L':[0,0,0],'thigh.L':[-.08,0,-.02],'shin.L':[.12,0,0],'foot.L':[-.04,0,0],'thigh.R':[-.06,0,.02],'shin.R':[.10,0,0],'foot.R':[-.04,0,0]},
      interrupted:{pelvis:[-.12,.08,.04],spine:[-.18,.08,.04],chest:[-.28,.12,.06],neck:[.16,-.08,-.04],head:[.18,-.08,-.04],'shoulder.R':[-.12,-.12,-.04],'upperArm.R':[-1.24,-.18,-.18],'forearm.R':[-1.34,0,0],'hand.R':[0,0,0],'shoulder.L':[-.12,.12,.04],'upperArm.L':[-1.18,.16,.16],'forearm.L':[-1.36,0,0],'hand.L':[0,0,0],'thigh.L':[-.16,0,-.04],'shin.L':[.24,0,0],'foot.L':[-.08,0,0],'thigh.R':[-.12,0,.04],'shin.R':[.20,0,0],'foot.R':[-.06,0,0]},
    },
  },
  polearm_spear:{
    setId:'polearm_spear',activityId:'polearm_spear',weaponClass:'spear',
    acceptedWeaponClasses:['spear','polearm','halberd','lance','pike','glaive','trident'],
    grip:'two_hand',delivery:'physical',layerId:'upper_combat_weapon',exclusiveWithLayer:'upper_combat_magic',
    techniques:['braced_forward_thrust','thrust','brace','sweep'],
    aliases:['polearm_spear','spear_thrust','polearm_thrust','halberd_thrust','spear'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:true,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:true,requiresMagicCapability:false,
    approvedDisarmFallback:'unarmed',approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'spear',gripMode:'two_hand',primaryGrip:'grip.R',secondaryGrip:'grip.secondary',secondaryGripOffsetLocalM:[-.16,-.20,.04],secondaryGripOffsetByPhase:{windup:[-.18,-.22,.04],active:[-.12,.22,.04],release:[-.16,.08,.04],recovery:[-.18,-.06,.04],cancel_window:[-.18,-.08,.04],interrupted:[-.14,.08,.04]},tipOffsetLocalM:[0,-1.68,0],strikeMarkers:['tip'],castOrigin:null,weaponLengthM:1.95},
    phaseKeyframes:{
      windup:{spine:[.06,.24,0],chest:[.08,.44,.02],neck:[-.04,-.32,0],head:[-.04,-.36,0],'shoulder.R':[.02,-.10,-.04],'upperArm.R':[.14,-.22,-.16],'forearm.R':[-1.58,0,0],'hand.R':[-.22,0,0],'shoulder.L':[-.10,-.14,-.06],'upperArm.L':[-1.06,.34,.14],'forearm.L':[-.62,.24,0],'hand.L':[0,0,0]},
      active:{spine:[.12,-.10,0],chest:[.18,-.18,0],neck:[-.10,.14,0],head:[-.08,.16,0],'shoulder.R':[-.16,-.22,-.06],'upperArm.R':[-1.28,-.30,-.22],'forearm.R':[-.36,0,0],'hand.R':[-.36,0,0],'shoulder.L':[-.12,.08,-.04],'upperArm.L':[-1.18,.22,.08],'forearm.L':[-.72,.16,0],'hand.L':[0,0,0]},
      release:{spine:[.10,.04,0],chest:[.12,.10,0],neck:[-.06,-.06,0],head:[-.04,-.08,0],'shoulder.R':[-.06,-.16,-.04],'upperArm.R':[-.66,-.24,-.18],'forearm.R':[-1.04,0,0],'hand.R':[-.24,0,0],'shoulder.L':[-.08,-.04,-.04],'upperArm.L':[-1.08,.26,.10],'forearm.L':[-.66,.16,0],'hand.L':[0,0,0]},
      recovery:{spine:[.04,.10,0],chest:[.06,.18,0],neck:[-.02,-.12,0],head:[-.02,-.14,0],'shoulder.R':[-.04,-.14,-.04],'upperArm.R':[-.46,-.22,-.18],'forearm.R':[-1.18,0,0],'hand.R':[-.16,0,0],'shoulder.L':[-.04,-.04,-.04],'upperArm.L':[-.82,.22,.08],'forearm.L':[-.74,.12,0],'hand.L':[0,0,0]},
      cancel_window:{spine:[.02,.06,0],chest:[.04,.12,0],neck:[0,-.08,0],head:[0,-.08,0],'shoulder.R':[-.04,-.14,-.04],'upperArm.R':[-.42,-.22,-.18],'forearm.R':[-1.18,0,0],'hand.R':[-.14,0,0],'shoulder.L':[-.02,-.02,-.02],'upperArm.L':[-.72,.18,.04],'forearm.L':[-.74,.08,0],'hand.L':[0,0,0]},
      interrupted:{spine:[-.12,.20,.04],chest:[-.18,.28,.06],neck:[.10,-.18,-.04],head:[.12,-.22,-.04],'shoulder.R':[-.02,-.10,-.04],'upperArm.R':[-.52,-.18,-.16],'forearm.R':[-1.28,0,0],'hand.R':[0,0,0],'shoulder.L':[.04,-.10,-.10],'upperArm.L':[-.74,.18,-.08],'forearm.L':[-1.02,0,0],'hand.L':[0,0,0]},
    },
  },
  '1h_axe':{
    setId:'1h_axe',activityId:'1h_sword',weaponClass:'axe_1h',
    acceptedWeaponClasses:['axe_1h','1h_axe','axe','handaxe','hatchet','club','1h_club','cudgel','mace_1h','flail'],
    grip:'one_hand',delivery:'physical',layerId:'upper_combat_weapon',exclusiveWithLayer:'upper_combat_magic',
    techniques:['heavy_downward_chop','side_cleave','club_bash'],
    aliases:['1h_axe','axe_1h','axe_chop','club_bash','club','1h_club','mace_1h'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:false,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:false,requiresMagicCapability:false,
    approvedDisarmFallback:'unarmed',approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'axe_1h',gripMode:'one_hand',primaryGrip:'grip.R',secondaryGrip:null,secondaryGripOffsetLocalM:[0,0,0],tipOffsetLocalM:[0,0,.68],strikeMarkers:['axe_head','club_crown'],castOrigin:null,weaponLengthM:.68},
    phaseKeyframes:{
      windup:{spine:[-.10,.14,.02],chest:[-.16,.24,.06],neck:[.08,-.14,-.02],head:[.08,-.18,-.02],'shoulder.R':[-.26,.10,.24],'upperArm.R':[-2.18,.22,.42],'forearm.R':[-1.08,0,-.08],'hand.R':[-.38,0,.12],'shoulder.L':[.02,-.08,-.10],'upperArm.L':[-.38,-.14,-.32],'forearm.L':[-.92,0,0],'hand.L':[0,0,0]},
      active:{spine:[.18,-.16,-.04],chest:[.28,-.28,-.06],neck:[-.16,.18,.04],head:[-.14,.22,.04],'shoulder.R':[.12,-.16,.06],'upperArm.R':[-.64,-.34,.10],'forearm.R':[-.26,-.08,0],'hand.R':[.54,-.10,-.14],'shoulder.L':[.08,.08,-.12],'upperArm.L':[.28,-.16,-.38],'forearm.L':[-.76,0,0],'hand.L':[0,0,0]},
      release:{spine:[.14,-.20,-.04],chest:[.22,-.34,-.05],neck:[-.10,.22,.02],head:[-.10,.26,.02],'shoulder.R':[.10,-.18,.02],'upperArm.R':[-.32,-.44,-.04],'forearm.R':[-.42,0,0],'hand.R':[.36,-.12,-.10],'shoulder.L':[.06,.08,-.10],'upperArm.L':[.32,-.14,-.32],'forearm.L':[-.82,0,0],'hand.L':[0,0,0]},
      recovery:{spine:[.06,-.08,0],chest:[.10,-.12,0],neck:[-.04,.08,0],head:[-.04,.10,0],'shoulder.R':[.02,-.04,.06],'upperArm.R':[-.52,-.14,.14],'forearm.R':[-.76,0,0],'hand.R':[.10,0,0],'shoulder.L':[.02,.02,-.04],'upperArm.L':[.10,-.06,-.16],'forearm.L':[-.54,0,0],'hand.L':[0,0,0]},
      cancel_window:{spine:[.02,-.02,0],chest:[.04,-.04,0],neck:[0,.02,0],head:[0,.02,0],'shoulder.R':[0,0,.04],'upperArm.R':[-.38,0,.10],'forearm.R':[-.58,0,0],'hand.R':[0,0,0],'shoulder.L':[0,0,-.02],'upperArm.L':[.02,0,-.08],'forearm.L':[-.36,0,0],'hand.L':[0,0,0]},
      interrupted:{spine:[-.14,.14,.06],chest:[-.22,.20,.08],neck:[.12,-.10,-.04],head:[.14,-.12,-.04],'shoulder.R':[-.08,.12,.24],'upperArm.R':[-1.04,.28,.48],'forearm.R':[-1.24,0,0],'hand.R':[-.14,0,0],'shoulder.L':[.06,-.08,-.14],'upperArm.L':[-.16,-.14,-.34],'forearm.L':[-.96,0,0],'hand.L':[0,0,0]},
    },
  },
  dagger_dual:{
    setId:'dagger_dual',activityId:'dagger_dual',weaponClass:'dagger',
    acceptedWeaponClasses:['dagger','dagger_dual','knife','dirk','stiletto','short_blade','kukri'],
    grip:'dual',delivery:'physical',layerId:'upper_combat_weapon',exclusiveWithLayer:'upper_combat_magic',
    techniques:['dual_flurry','alternating_slash','double_stab','cross_flurry'],
    aliases:['dagger_dual','dagger_light_slash','dagger_thrust','dagger_dual_flurry','nimble_double_stab','nimble_stab'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:false,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:true,requiresMagicCapability:false,
    approvedDisarmFallback:'unarmed',approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'dagger',gripMode:'dual',primaryGrip:'grip.R',secondaryGrip:'grip.L',secondaryGripOffsetLocalM:[0,0,0],tipOffsetLocalM:[0,-.34,.06],strikeMarkers:['dagger_R_tip','dagger_L_tip'],castOrigin:null,weaponLengthM:.36},
    phaseKeyframes:{
      windup:{spine:[.16,.16,0],chest:[.24,.32,.04],neck:[-.14,-.22,0],head:[-.12,-.24,0],'shoulder.R':[.08,.16,.14],'upperArm.R':[.28,.26,.36],'forearm.R':[-1.62,0,-.16],'hand.R':[-.16,.14,.18],'shoulder.L':[-.08,-.14,-.10],'upperArm.L':[-.78,-.32,-.28],'forearm.L':[-1.46,0,.14],'hand.L':[-.12,-.12,-.14]},
      active:{spine:[.18,-.22,-.02],chest:[.28,-.44,-.04],neck:[-.16,.28,0],head:[-.14,.34,0],'shoulder.R':[-.14,-.24,.08],'upperArm.R':[-1.48,-.42,.16],'forearm.R':[-.22,-.18,0],'hand.R':[.16,-.22,-.32],'shoulder.L':[.10,-.16,-.14],'upperArm.L':[.36,-.24,-.38],'forearm.L':[-1.68,0,.16],'hand.L':[-.14,-.14,-.18]},
      release:{spine:[.18,.24,.02],chest:[.26,.46,.04],neck:[-.14,-.30,0],head:[-.14,-.36,0],'shoulder.R':[.10,.18,.14],'upperArm.R':[.32,.28,.34],'forearm.R':[-1.54,0,-.14],'hand.R':[-.12,.14,.14],'shoulder.L':[-.16,.24,-.08],'upperArm.L':[-1.52,.46,-.18],'forearm.L':[-.20,.20,0],'hand.L':[.16,.24,.32]},
      recovery:{spine:[.12,.06,0],chest:[.16,.10,0],neck:[-.08,-.06,0],head:[-.08,-.08,0],'shoulder.R':[-.02,.02,.08],'upperArm.R':[-.62,.08,.22],'forearm.R':[-1.24,0,-.08],'hand.R':[0,0,0],'shoulder.L':[-.02,-.02,-.08],'upperArm.L':[-.66,-.08,-.22],'forearm.L':[-1.18,0,.08],'hand.L':[0,0,0]},
      cancel_window:{spine:[.06,0,0],chest:[.08,0,0],neck:[-.04,0,0],head:[-.04,0,0],'shoulder.R':[0,0,.04],'upperArm.R':[-.36,.04,.12],'forearm.R':[-.78,0,0],'hand.R':[0,0,0],'shoulder.L':[0,0,-.04],'upperArm.L':[-.36,-.04,-.12],'forearm.L':[-.78,0,0],'hand.L':[0,0,0]},
      interrupted:{spine:[-.10,.10,.04],chest:[-.16,.16,.06],neck:[.08,-.10,-.04],head:[.10,-.12,-.04],'shoulder.R':[.08,.12,.20],'upperArm.R':[-.28,.30,.44],'forearm.R':[-1.12,0,0],'hand.R':[0,0,0],'shoulder.L':[.08,-.12,-.20],'upperArm.L':[-.28,-.30,-.44],'forearm.L':[-1.12,0,0],'hand.L':[0,0,0]},
    },
  },
  bow_ranged:{
    setId:'bow_ranged',activityId:'bow_draw',weaponClass:'bow',
    acceptedWeaponClasses:['bow','shortbow','longbow','recurve_bow','crossbow','bow_ranged'],
    grip:'bow',delivery:'physical',layerId:'upper_combat_weapon',exclusiveWithLayer:'upper_combat_magic',
    techniques:['bow_draw','draw_anchor_aim_release','aim_hold','charged_arrow'],
    aliases:['bow_ranged','bow_draw','bow_projectile','charged_shot'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:true,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:true,requiresMagicCapability:false,
    approvedDisarmFallback:'unarmed',approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'bow',gripMode:'bow',primaryGrip:'grip.L',secondaryGrip:'bowstring',secondaryGripOffsetLocalM:[0,.42,.02],secondaryGripOffsetByPhase:{windup:[0,.36,.02],active:[0,.44,.02],release:[0,.48,.02],recovery:[0,.30,.02],cancel_window:[0,.26,.02],interrupted:[0,.28,.02]},tipOffsetLocalM:[0,-.10,.62],strikeMarkers:['arrow_nock','bow_riser'],castOrigin:'arrow_nock',weaponLengthM:1.24},
    phaseKeyframes:{
      windup:{spine:[-.02,.24,.02],chest:[-.04,.56,.04],neck:[.02,-.34,0],head:[.04,-.48,-.04],'shoulder.L':[-.08,-.14,-.08],'upperArm.L':[-1.42,-.44,-.10],'forearm.L':[-.14,0,0],'hand.L':[0,0,0],'shoulder.R':[-.10,.18,.16],'upperArm.R':[-.94,.48,.72],'forearm.R':[-1.96,-.24,0],'hand.R':[0,-.16,.22]},
      active:{spine:[-.02,.28,.02],chest:[-.04,.62,.04],neck:[.02,-.38,0],head:[.04,-.54,-.04],'shoulder.L':[-.08,-.16,-.08],'upperArm.L':[-1.48,-.52,-.08],'forearm.L':[-.10,0,0],'hand.L':[0,0,0],'shoulder.R':[-.12,.22,.18],'upperArm.R':[-.88,.62,.80],'forearm.R':[-2.12,-.30,0],'hand.R':[0,-.20,.26]},
      release:{spine:[-.04,.26,.02],chest:[-.06,.58,.04],neck:[.02,-.36,0],head:[.02,-.50,-.02],'shoulder.L':[-.06,-.14,-.10],'upperArm.L':[-1.38,-.48,-.14],'forearm.L':[-.16,0,0],'hand.L':[-.06,0,0],'shoulder.R':[-.06,.26,.14],'upperArm.R':[-.52,.78,.68],'forearm.R':[-1.68,-.38,0],'hand.R':[0,-.24,.16]},
      recovery:{spine:[0,.12,0],chest:[0,.26,.02],neck:[0,-.16,0],head:[0,-.22,0],'shoulder.L':[-.04,-.06,-.04],'upperArm.L':[-.84,-.20,-.08],'forearm.L':[-.36,0,0],'hand.L':[0,0,0],'shoulder.R':[-.02,.08,.08],'upperArm.R':[-.46,.28,.30],'forearm.R':[-1.08,-.12,0],'hand.R':[0,-.08,.06]},
      cancel_window:{spine:[0,.04,0],chest:[0,.10,0],neck:[0,-.06,0],head:[0,-.08,0],'shoulder.L':[0,-.02,-.02],'upperArm.L':[-.44,-.08,-.04],'forearm.L':[-.28,0,0],'hand.L':[0,0,0],'shoulder.R':[0,.02,.02],'upperArm.R':[-.26,.08,.12],'forearm.R':[-.64,0,0],'hand.R':[0,0,0]},
      interrupted:{spine:[-.10,.18,.04],chest:[-.16,.32,.06],neck:[.08,-.18,-.04],head:[.10,-.22,-.04],'shoulder.L':[.04,-.06,-.14],'upperArm.L':[-.62,-.12,-.24],'forearm.L':[-.74,0,0],'hand.L':[0,0,0],'shoulder.R':[.08,.12,.16],'upperArm.R':[-.34,.24,.38],'forearm.R':[-1.18,0,0],'hand.R':[0,0,0]},
    },
  },
  magic_staff:{
    setId:'magic_staff',activityId:'magic_staff_channel',weaponClass:'staff',
    acceptedWeaponClasses:['staff','magic_staff','water_staff','fire_staff','arcane_staff','frost_staff','quarterstaff'],
    grip:'two_hand',delivery:'magic',layerId:'upper_combat_magic',exclusiveWithLayer:'upper_combat_weapon',
    techniques:['magic_staff_channel','point_bolt','channel_beam','aoe_raise'],
    aliases:['magic_staff','magic_staff_channel','staff_projectile','humanoid_staff_magic','cast_elemental_staff','water_surge_staff'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:true,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:false,requiresMagicCapability:true,
    approvedDisarmFallback:'magic_hands',approvedSilencedFallback:'staff_melee',
    weaponSidecar:{weaponClass:'staff',gripMode:'two_hand',primaryGrip:'grip.R',secondaryGrip:'grip.secondary',secondaryGripOffsetLocalM:[-.10,.16,-.04],tipOffsetLocalM:[0,0,1.15],strikeMarkers:['focus_crystal'],castOrigin:'focus_crystal',weaponLengthM:1.65},
    phaseKeyframes:{
      windup:{spine:[-.06,.08,0],chest:[-.10,.14,.02],neck:[-.06,-.08,0],head:[-.10,-.10,0],'shoulder.R':[-.18,-.16,-.06],'upperArm.R':[-1.62,-.22,-.22],'forearm.R':[-.94,0,-.10],'hand.R':[.24,0,.08],'shoulder.L':[-.14,.10,-.06],'upperArm.L':[-1.28,.28,-.10],'forearm.L':[-.98,.22,.08],'hand.L':[-.22,.16,0]},
      active:{spine:[.04,-.06,0],chest:[.08,-.12,0],neck:[-.04,.08,0],head:[-.06,.10,0],'shoulder.R':[-.22,-.22,-.06],'upperArm.R':[-1.68,-.26,-.22],'forearm.R':[-.52,0,-.06],'hand.R':[.36,0,0],'shoulder.L':[-.16,.08,-.04],'upperArm.L':[-1.46,.16,-.06],'forearm.L':[-.52,.14,.04],'hand.L':[-.36,.12,0]},
      release:{spine:[-.12,-.04,0],chest:[-.18,-.06,0],neck:[.08,.04,0],head:[.06,.04,0],'shoulder.R':[-.20,-.16,-.04],'upperArm.R':[-1.84,-.20,-.18],'forearm.R':[-.84,0,-.08],'hand.R':[.18,0,.06],'shoulder.L':[-.12,-.04,-.10],'upperArm.L':[-1.36,.08,-.16],'forearm.L':[-.86,0,.12],'hand.L':[-.14,0,0]},
      recovery:{spine:[-.04,0,0],chest:[-.06,0,0],neck:[.02,0,0],head:[.02,0,0],'shoulder.R':[-.10,-.16,-.04],'upperArm.R':[-1.06,-.22,-.20],'forearm.R':[-.94,0,-.04],'hand.R':[.10,0,0],'shoulder.L':[-.06,.02,-.04],'upperArm.L':[-.88,.14,-.06],'forearm.L':[-.82,.08,0],'hand.L':[0,0,0]},
      cancel_window:{spine:[0,0,0],chest:[-.02,0,0],neck:[0,0,0],head:[0,0,0],'shoulder.R':[-.08,-.16,-.04],'upperArm.R':[-.86,-.22,-.20],'forearm.R':[-.96,0,0],'hand.R':[.04,0,0],'shoulder.L':[-.02,0,-.02],'upperArm.L':[-.74,.18,.08],'forearm.L':[-.88,0,0],'hand.L':[0,0,0]},
      interrupted:{spine:[-.14,.08,.04],chest:[-.22,.12,.06],neck:[.12,-.08,-.04],head:[.14,-.10,-.04],'shoulder.R':[-.08,-.14,-.04],'upperArm.R':[-.94,-.18,-.18],'forearm.R':[-1.22,0,0],'hand.R':[0,0,0],'shoulder.L':[-.04,.04,-.10],'upperArm.L':[-.72,.16,-.08],'forearm.L':[-1.22,0,0],'hand.L':[0,0,0]},
    },
  },
  staff_melee:{
    setId:'staff_melee',activityId:'polearm_spear',weaponClass:'staff',
    acceptedWeaponClasses:['staff','quarterstaff','bo_staff','water_staff','fire_staff','arcane_staff','staff_melee'],
    grip:'two_hand',delivery:'physical',layerId:'upper_combat_weapon',exclusiveWithLayer:'upper_combat_magic',
    techniques:['staff_bonk','quarterstaff_sweep','staff_parry'],
    aliases:['staff_melee','staff_bonk','staff_physical','staff_sweep','quarterstaff_bonk'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:true,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:true,requiresMagicCapability:false,
    approvedDisarmFallback:'unarmed',approvedSilencedFallback:null,
    weaponSidecar:{weaponClass:'staff',gripMode:'two_hand',primaryGrip:'grip.R',secondaryGrip:'grip.secondary',secondaryGripOffsetLocalM:[-.16,.14,-.04],tipOffsetLocalM:[0,0,.96],strikeMarkers:['staff_ferrule_top','staff_ferrule_bottom'],castOrigin:null,weaponLengthM:1.65},
    phaseKeyframes:{
      windup:{spine:[.02,.24,.02],chest:[-.04,.44,.04],neck:[.02,-.30,0],head:[.02,-.36,0],'shoulder.R':[-.08,-.14,-.04],'upperArm.R':[-1.14,-.22,-.20],'forearm.R':[-1.22,0,0],'hand.R':[-.12,.16,.08],'shoulder.L':[-.08,.18,.08],'upperArm.L':[-.82,.44,.20],'forearm.L':[-1.04,.18,0],'hand.L':[0,0,0]},
      active:{spine:[.14,-.24,-.02],chest:[.22,-.48,-.04],neck:[-.10,.32,0],head:[-.08,.38,0],'shoulder.R':[-.06,-.20,-.06],'upperArm.R':[-.94,-.38,-.22],'forearm.R':[-.68,-.12,0],'hand.R':[.28,-.22,-.18],'shoulder.L':[-.08,-.12,-.06],'upperArm.L':[-1.12,-.24,-.14],'forearm.L':[-.52,0,0],'hand.L':[0,0,0]},
      release:{spine:[.12,-.28,-.02],chest:[.18,-.54,-.04],neck:[-.08,.36,0],head:[-.06,.42,0],'shoulder.R':[-.04,-.22,-.06],'upperArm.R':[-.72,-.46,-.20],'forearm.R':[-.84,0,0],'hand.R':[.18,-.26,-.12],'shoulder.L':[-.06,-.14,-.08],'upperArm.L':[-.96,-.38,-.20],'forearm.L':[-.68,0,0],'hand.L':[0,0,0]},
      recovery:{spine:[.04,-.08,0],chest:[.06,-.14,0],neck:[-.02,.10,0],head:[-.02,.12,0],'shoulder.R':[-.06,-.16,-.04],'upperArm.R':[-.72,-.24,-.20],'forearm.R':[-.96,0,0],'hand.R':[.04,-.06,0],'shoulder.L':[-.02,-.02,-.04],'upperArm.L':[-.68,-.08,-.08],'forearm.L':[-.84,0,0],'hand.L':[0,0,0]},
      cancel_window:{spine:[.02,-.02,0],chest:[.02,-.04,0],neck:[0,.02,0],head:[0,.02,0],'shoulder.R':[-.06,-.16,-.04],'upperArm.R':[-.68,-.22,-.20],'forearm.R':[-.96,0,0],'hand.R':[0,0,0],'shoulder.L':[0,0,-.02],'upperArm.L':[-.62,.14,.08],'forearm.L':[-.88,0,0],'hand.L':[0,0,0]},
      interrupted:{spine:[-.12,.14,.04],chest:[-.18,.22,.06],neck:[.10,-.14,-.04],head:[.12,-.16,-.04],'shoulder.R':[-.04,-.12,-.04],'upperArm.R':[-.68,-.18,-.18],'forearm.R':[-1.22,0,0],'hand.R':[0,0,0],'shoulder.L':[.04,.08,-.08],'upperArm.L':[-.54,.22,.04],'forearm.L':[-1.16,0,0],'hand.L':[0,0,0]},
    },
  },
  magic_wand:{
    setId:'magic_wand',activityId:'magic_wand_flick',weaponClass:'wand',
    acceptedWeaponClasses:['wand','magic_wand','rod','scepter','focus_orb','baton'],
    grip:'one_hand',delivery:'magic',layerId:'upper_combat_magic',exclusiveWithLayer:'upper_combat_weapon',
    techniques:['magic_wand_flick','wrist_sigil_cast','flick_bolt','snap_ward'],
    aliases:['magic_wand','magic_wand_flick','wand_flick','sigil_bolt','arcane_spark'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:false,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:false,requiresMagicCapability:true,
    approvedDisarmFallback:'magic_hands',approvedSilencedFallback:'unarmed',
    weaponSidecar:{weaponClass:'wand',gripMode:'one_hand',primaryGrip:'grip.R',secondaryGrip:null,secondaryGripOffsetLocalM:[0,0,0],tipOffsetLocalM:[0,-.36,.14],strikeMarkers:['wand_tip'],castOrigin:'wand_tip',weaponLengthM:.40},
    phaseKeyframes:{
      windup:{spine:[-.02,.08,0],chest:[-.04,.14,.02],neck:[0,-.08,0],head:[0,-.10,0],'shoulder.R':[-.08,.08,.12],'upperArm.R':[-.92,.28,.34],'forearm.R':[-1.16,.24,-.22],'hand.R':[-.58,.44,.38],'shoulder.L':[0,-.04,-.06],'upperArm.L':[-.36,-.14,-.24],'forearm.L':[-.92,0,.10],'hand.L':[-.14,.08,0]},
      active:{spine:[.02,-.08,0],chest:[.04,-.12,-.02],neck:[0,.08,0],head:[0,.10,0],'shoulder.R':[-.12,-.10,.06],'upperArm.R':[-1.34,-.18,.12],'forearm.R':[-.34,-.14,-.06],'hand.R':[.62,-.48,-.34],'shoulder.L':[.02,-.06,-.08],'upperArm.L':[-.28,-.18,-.30],'forearm.L':[-.84,0,0],'hand.L':[-.10,0,0]},
      release:{spine:[-.02,-.04,0],chest:[-.04,-.08,0],neck:[0,.06,0],head:[0,.06,0],'shoulder.R':[-.10,-.08,.10],'upperArm.R':[-1.42,-.26,.24],'forearm.R':[-.48,-.10,-.12],'hand.R':[.24,-.20,.28],'shoulder.L':[0,-.04,-.06],'upperArm.L':[-.30,-.16,-.26],'forearm.L':[-.82,0,0],'hand.L':[0,0,0]},
      recovery:{spine:[0,-.02,0],chest:[0,-.02,0],neck:[0,.02,0],head:[0,.02,0],'shoulder.R':[-.04,-.02,.04],'upperArm.R':[-.78,-.08,.14],'forearm.R':[-.74,0,-.04],'hand.R':[.06,-.04,.08],'shoulder.L':[0,-.02,-.04],'upperArm.L':[-.20,-.08,-.14],'forearm.L':[-.52,0,0],'hand.L':[0,0,0]},
      cancel_window:{spine:[0,0,0],chest:[0,0,0],neck:[0,0,0],head:[0,0,0],'shoulder.R':[0,0,.02],'upperArm.R':[-.44,0,.08],'forearm.R':[-.52,0,0],'hand.R':[0,0,0],'shoulder.L':[0,0,-.02],'upperArm.L':[-.10,-.04,-.06],'forearm.L':[-.30,0,0],'hand.L':[0,0,0]},
      interrupted:{spine:[-.10,.08,.04],chest:[-.16,.12,.06],neck:[.08,-.08,-.04],head:[.10,-.10,-.04],'shoulder.R':[.06,.10,.18],'upperArm.R':[-.42,.24,.42],'forearm.R':[-1.06,0,0],'hand.R':[-.20,.16,.16],'shoulder.L':[.04,-.06,-.10],'upperArm.L':[-.18,-.12,-.26],'forearm.L':[-.88,0,0],'hand.L':[0,0,0]},
    },
  },
  magic_hands:{
    setId:'magic_hands',activityId:'magic_hands_chant',weaponClass:'unarmed',
    acceptedWeaponClasses:['unarmed','none','tome','focus_orb','magic_hands'],
    grip:'unarmed',delivery:'magic',layerId:'upper_combat_magic',exclusiveWithLayer:'upper_combat_weapon',
    techniques:['magic_hands_chant','dual_palm_gather','single_palm_channel','burst_release'],
    aliases:['magic_hands','magic_hands_chant','unarmed_dual_palm_cast','arcane_burst','cast'],
    requiresWeaponEquipped:false,requiresShield:false,requiresSecondaryGripIk:false,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:false,requiresMagicCapability:true,
    approvedDisarmFallback:null,approvedSilencedFallback:'unarmed',
    weaponSidecar:{weaponClass:'unarmed',gripMode:'unarmed',primaryGrip:'grip.R',secondaryGrip:'grip.L',secondaryGripOffsetLocalM:[0,0,0],tipOffsetLocalM:[0,-.14,.10],strikeMarkers:['palm_R','palm_L'],castOrigin:'palm_center',weaponLengthM:.16},
    phaseKeyframes:{
      windup:{spine:[.08,0,0],chest:[.14,0,0],neck:[.08,0,0],head:[.14,0,0],'shoulder.L':[-.10,.14,-.06],'upperArm.L':[-.96,.48,.28],'forearm.L':[-1.52,.38,.14],'hand.L':[-.32,.28,.22],'shoulder.R':[-.10,-.14,.06],'upperArm.R':[-.96,-.48,-.28],'forearm.R':[-1.52,-.38,-.14],'hand.R':[-.32,-.28,-.22]},
      active:{spine:[.04,0,0],chest:[.06,0,0],neck:[-.04,0,0],head:[-.08,0,0],'shoulder.L':[-.12,-.06,-.06],'upperArm.L':[-1.58,.14,-.12],'forearm.L':[-.18,.08,0],'hand.L':[-.74,0,0],'shoulder.R':[-.12,.06,.06],'upperArm.R':[-1.58,-.14,.12],'forearm.R':[-.18,-.08,0],'hand.R':[-.74,0,0]},
      release:{spine:[-.10,0,0],chest:[-.16,0,0],neck:[-.08,0,0],head:[-.14,0,0],'shoulder.L':[-.08,-.14,-.22],'upperArm.L':[-1.24,-.42,-.84],'forearm.L':[-.46,-.18,0],'hand.L':[-.42,0,-.24],'shoulder.R':[-.08,.14,.22],'upperArm.R':[-1.24,.42,.84],'forearm.R':[-.46,.18,0],'hand.R':[-.42,0,.24]},
      recovery:{spine:[-.02,0,0],chest:[-.04,0,0],neck:[0,0,0],head:[-.02,0,0],'shoulder.L':[-.02,-.04,-.08],'upperArm.L':[-.64,-.10,-.34],'forearm.L':[-.68,0,0],'hand.L':[-.14,0,-.06],'shoulder.R':[-.02,.04,.08],'upperArm.R':[-.64,.10,.34],'forearm.R':[-.68,0,0],'hand.R':[-.14,0,.06]},
      cancel_window:{spine:[0,0,0],chest:[0,0,0],neck:[0,0,0],head:[0,0,0],'shoulder.L':[0,0,-.02],'upperArm.L':[-.34,0,-.14],'forearm.L':[-.46,0,0],'hand.L':[-.04,0,0],'shoulder.R':[0,0,.02],'upperArm.R':[-.34,0,.14],'forearm.R':[-.46,0,0],'hand.R':[-.04,0,0]},
      interrupted:{spine:[-.14,0,0],chest:[-.22,0,0],neck:[.12,0,0],head:[.14,0,0],'shoulder.L':[.08,-.10,-.20],'upperArm.L':[-.44,-.24,-.52],'forearm.L':[-1.08,0,0],'hand.L':[0,0,0],'shoulder.R':[.08,.10,.20],'upperArm.R':[-.44,.24,.52],'forearm.R':[-1.08,0,0],'hand.R':[0,0,0]},
    },
  },
  hybrid_spellsword:{
    setId:'hybrid_spellsword',activityId:'1h_sword',weaponClass:'sword',
    acceptedWeaponClasses:['sword','1h_sword','shortsword','rapier','scimitar','sabre','spellsword','runeblade'],
    grip:'one_hand',delivery:'hybrid',layerId:'upper_combat_magic',exclusiveWithLayer:'upper_combat_weapon',
    techniques:['spellsword_slash_bolt','enchanted_slash','offhand_spell_weave','sword_tip_release'],
    aliases:['hybrid_spellsword','spellsword','spellsword_slash_bolt','enchanted_slash','sword_R_offhand_spell_L','hybrid_blade_cast','battlemage'],
    requiresWeaponEquipped:true,requiresShield:false,requiresSecondaryGripIk:false,
    requiresIntactDominantArm:true,requiresIntactOffhandArm:true,requiresMagicCapability:true,
    approvedDisarmFallback:'magic_hands',approvedSilencedFallback:'1h_sword',
    weaponSidecar:{weaponClass:'sword',gripMode:'one_hand',primaryGrip:'grip.R',secondaryGrip:'offhand.spell',secondaryGripOffsetLocalM:[0,0,0],tipOffsetLocalM:[0,0,.94],strikeMarkers:['blade_mid','tip','palm_L'],castOrigin:'palm_L',weaponLengthM:.94},
    phaseKeyframes:{
      windup:{spine:[-.02,.16,.02],chest:[-.04,.36,.04],neck:[.02,-.22,0],head:[.02,-.26,0],'shoulder.R':[-.14,.18,.16],'upperArm.R':[-1.46,.56,.46],'forearm.R':[-.94,.12,0],'hand.R':[-.18,.22,.14],'shoulder.L':[-.10,.12,-.06],'upperArm.L':[-.88,.44,.18],'forearm.L':[-1.58,.34,.12],'hand.L':[-.44,.26,.18]},
      active:{spine:[.08,-.16,-.02],chest:[.12,-.34,-.04],neck:[-.04,.22,0],head:[-.04,.26,0],'shoulder.R':[-.10,-.22,.08],'upperArm.R':[-1.22,-.74,.22],'forearm.R':[-.28,-.18,0],'hand.R':[.22,-.34,-.36],'shoulder.L':[-.14,-.06,-.08],'upperArm.L':[-1.48,.12,-.18],'forearm.L':[-.22,.10,0],'hand.L':[-.72,0,0]},
      release:{spine:[-.04,-.10,0],chest:[-.06,-.22,-.02],neck:[.02,.14,0],head:[.02,.16,0],'shoulder.R':[-.04,-.22,.06],'upperArm.R':[-.76,-.84,.14],'forearm.R':[-.52,0,0],'hand.R':[.12,-.36,-.22],'shoulder.L':[-.14,-.12,-.16],'upperArm.L':[-1.62,-.18,-.42],'forearm.L':[-.54,0,.16],'hand.L':[-.58,-.14,-.18]},
      recovery:{spine:[.02,-.04,0],chest:[.02,-.08,0],neck:[0,.04,0],head:[0,.06,0],'shoulder.R':[-.02,-.06,.04],'upperArm.R':[-.58,-.22,.12],'forearm.R':[-.74,0,0],'hand.R':[.04,-.10,-.06],'shoulder.L':[-.04,-.04,-.06],'upperArm.L':[-.78,.04,-.16],'forearm.L':[-.82,.08,.04],'hand.L':[-.18,0,0]},
      cancel_window:{spine:[0,0,0],chest:[0,-.02,0],neck:[0,0,0],head:[0,0,0],'shoulder.R':[0,0,.02],'upperArm.R':[-.36,0,.08],'forearm.R':[-.54,0,0],'hand.R':[0,0,0],'shoulder.L':[0,0,-.02],'upperArm.L':[-.42,.04,-.08],'forearm.L':[-.56,0,0],'hand.L':[-.06,0,0]},
      interrupted:{spine:[-.12,.14,.04],chest:[-.18,.22,.08],neck:[.10,-.12,-.04],head:[.12,-.14,-.04],'shoulder.R':[.08,.14,.20],'upperArm.R':[-.38,.34,.46],'forearm.R':[-1.14,0,0],'hand.R':[.10,.08,.08],'shoulder.L':[.06,-.10,-.16],'upperArm.L':[-.38,-.20,-.44],'forearm.L':[-1.12,0,0],'hand.L':[0,0,0]},
    },
  },
});
const COMBAT_SET_IDS_V2=Object.freeze(Object.keys(COMBAT_SETS_V2));
const COMBAT_SET_ALIAS_MAP=new Map();
for (const set of Object.values(COMBAT_SETS_V2)) {
  COMBAT_SET_ALIAS_MAP.set(set.setId.toLowerCase(),set.setId);
  if (!COMBAT_SET_ALIAS_MAP.has(set.activityId.toLowerCase())) {
    COMBAT_SET_ALIAS_MAP.set(set.activityId.toLowerCase(),set.setId);
  }
  for (const al of set.aliases) {
    const low=al.toLowerCase();
    if (!COMBAT_SET_ALIAS_MAP.has(low)) COMBAT_SET_ALIAS_MAP.set(low,set.setId);
  }
}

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
  if (params && (params.combatV2===true || typeof params.combatSet==='string' ||
      typeof params.delivery==='string')) {
    const resolved=resolveCombatSetV2({
      requestedSet:params.combatSet??params.skillId??'auto',
      weaponClass:params.weaponClass??variants.handAction,
      delivery:params.delivery,
      grip:params.grip,
      hasShield:params.hasShield??variants.shield,
      canCastMagic:params.canCastMagic,
      silenced:params.silenced,
      armLIntact:params.armLIntact,
      armRIntact:params.armRIntact,
      dominantHand:params.dominantHand,
      allowApprovedFallback:params.allowApprovedFallback!==false,
    });
    if (resolved.ok) return resolved.setId;
  }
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

function validateCombatLayersV2(activeLayers) {
  if (!Array.isArray(activeLayers)) return {ok:true,conflict:null};
  let hasWeapon=false,hasMagic=false;
  for (const id of activeLayers) {
    if (id==='upper_combat_weapon') hasWeapon=true;
    if (id==='upper_combat_magic') hasMagic=true;
  }
  if (hasWeapon && hasMagic) {
    return {ok:false,reason:'layer_priority_conflict',layers:['upper_combat_weapon','upper_combat_magic']};
  }
  return {ok:true,conflict:null};
}

function sampleCombatTimelinePhaseV2(timeline,simMsOverride,cancelAfterOverride,interruptStartOverride) {
  if (!isPlain(timeline) || hasDangerous(timeline)) return {ok:false,reason:'invalid_timeline'};
  const startMs=timeline.startMs??timeline.start_ms;
  const activeAtMs=timeline.activeAtMs??timeline.active_at_ms;
  const recoverAtMs=timeline.recoverAtMs??timeline.recover_at_ms;
  const endMs=timeline.endMs??timeline.end_ms;
  const elapsedMs=timeline.elapsedMs??timeline.elapsed_ms??0;
  const impactAtMs=timeline.impactAtMs??timeline.impact_at_ms??activeAtMs;
  const cancelAfterMs=cancelAfterOverride??timeline.cancelAfterMs??timeline.cancel_after_ms??null;
  const cancelled=timeline.cancelled===true || timeline.phase==='CANCELLED' || timeline.phase==='cancelled';
  if (![startMs,activeAtMs,recoverAtMs,endMs,elapsedMs].every(n=>typeof n==='number' && Number.isFinite(n))) {
    return {ok:false,reason:'invalid_timeline'};
  }
  if (!(startMs<=activeAtMs && activeAtMs<=recoverAtMs && recoverAtMs<=endMs && endMs>startMs && elapsedMs>=0)) {
    return {ok:false,reason:'invalid_timeline'};
  }
  const simMs=(typeof simMsOverride==='number' && Number.isFinite(simMsOverride))
    ? simMsOverride
    : (startMs+elapsedMs);
  if (cancelled) {
    const intStart=(typeof interruptStartOverride==='number' && Number.isFinite(interruptStartOverride))
      ? interruptStartOverride
      : (startMs+elapsedMs);
    const u=max(0,min(1,(simMs-intStart)/180));
    return {ok:true,phase:'interrupted',u,done:u>=1,interrupted:true,impactWindowActive:false};
  }
  const impactWindowActive=simMs===impactAtMs;
  if (simMs<activeAtMs && activeAtMs>startMs) {
    return {ok:true,phase:'windup',u:max(0,min(1,(simMs-startMs)/(activeAtMs-startMs))),done:false,interrupted:false,impactWindowActive};
  }
  if (simMs<recoverAtMs && recoverAtMs>activeAtMs) {
    const au=max(0,min(1,(simMs-activeAtMs)/(recoverAtMs-activeAtMs)));
    if (au<.5) {
      return {ok:true,phase:'active',u:max(0,min(1,au*2)),done:false,interrupted:false,impactWindowActive};
    }
    return {ok:true,phase:'release',u:max(0,min(1,(au-.5)*2)),done:false,interrupted:false,impactWindowActive};
  }
  if (simMs<endMs && endMs>recoverAtMs) {
    const recSpan=endMs-recoverAtMs;
    const defaultCancel=recoverAtMs+max(1,Math.floor((recSpan*60)/100));
    const cancelAt=(typeof cancelAfterMs==='number' && Number.isFinite(cancelAfterMs))
      ? max(recoverAtMs+1,min(endMs,startMs+cancelAfterMs))
      : min(endMs,defaultCancel);
    if (simMs<cancelAt && cancelAt>recoverAtMs) {
      return {ok:true,phase:'recovery',u:max(0,min(1,(simMs-recoverAtMs)/(cancelAt-recoverAtMs))),done:false,interrupted:false,impactWindowActive};
    }
    const cwSpan=max(1,endMs-cancelAt);
    return {ok:true,phase:'cancel_window',u:max(0,min(1,(simMs-cancelAt)/cwSpan)),done:false,interrupted:false,impactWindowActive};
  }
  return {ok:true,phase:'cancel_window',u:1,done:true,interrupted:false,impactWindowActive};
}

function inferCombatSetFromEquipmentV2(opts) {
  const cls=typeof opts.weaponClass==='string'?opts.weaponClass.trim().toLowerCase():'';
  const delivery=typeof opts.delivery==='string'?opts.delivery.trim().toLowerCase():'';
  const canCast=opts.canCastMagic===true;
  const silenced=opts.silenced===true;
  if (opts.hasShield===true && (!cls || cls==='sword' || cls==='1h_sword' || cls==='shield' || cls==='mace_1h')) {
    return COMBAT_SETS_V2.sword_shield;
  }
  if (delivery==='hybrid' || cls.includes('spellsword') || cls.includes('runeblade')) {
    return COMBAT_SETS_V2.hybrid_spellsword;
  }
  if (!cls || cls==='unarmed' || cls==='none') {
    return (delivery==='magic' || (canCast && !silenced && delivery!=='physical'))
      ? COMBAT_SETS_V2.magic_hands
      : COMBAT_SETS_V2.unarmed;
  }
  if (cls.includes('bow')) return COMBAT_SETS_V2.bow_ranged;
  if (cls.includes('wand') || cls.includes('rod') || cls.includes('scepter')) return COMBAT_SETS_V2.magic_wand;
  if (cls.includes('staff')) {
    return (delivery==='physical' || silenced || !canCast) ? COMBAT_SETS_V2.staff_melee : COMBAT_SETS_V2.magic_staff;
  }
  if (cls.includes('dagger') || cls.includes('knife')) return COMBAT_SETS_V2.dagger_dual;
  if (cls.includes('spear') || cls.includes('polearm') || cls.includes('halberd') || cls.includes('lance') || cls.includes('pike')) {
    return COMBAT_SETS_V2.polearm_spear;
  }
  if (cls.includes('hammer') || cls.includes('maul') || cls.includes('greatclub') || cls.includes('pickaxe')) {
    return COMBAT_SETS_V2['2h_hammer'];
  }
  if (cls.includes('greatsword') || cls.includes('greataxe') || cls.includes('claymore') || cls.includes('2h_sword')) {
    return COMBAT_SETS_V2['2h_greatsword'];
  }
  if (cls.includes('axe') || cls.includes('club') || cls.includes('mace')) return COMBAT_SETS_V2['1h_axe'];
  if (opts.grip==='two_hand') return COMBAT_SETS_V2['2h_greatsword'];
  if (opts.grip==='dual') return COMBAT_SETS_V2.dagger_dual;
  if (opts.grip==='bow') return COMBAT_SETS_V2.bow_ranged;
  return COMBAT_SETS_V2['1h_sword'];
}

function resolveCombatSetRecordV2(token,opts) {
  if (isSafeStr(token)) {
    const low=token.toLowerCase();
    if (COMBAT_SET_ALIAS_MAP.has(low)) return COMBAT_SETS_V2[COMBAT_SET_ALIAS_MAP.get(low)];
    if (low==='auto' || low==='attack') return inferCombatSetFromEquipmentV2(opts||{});
  }
  return null;
}

function checkCombatSetCapabilityV2(set,opts) {
  const dom=opts.dominantHand==='L'?'L':'R';
  const armLIntact=opts.armLIntact!==false;
  const armRIntact=opts.armRIntact!==false;
  const domIntact=dom==='L'?armLIntact:armRIntact;
  const offIntact=dom==='L'?armRIntact:armLIntact;
  if (set.requiresIntactDominantArm && !domIntact) {
    return {ok:false,reason:'broken_limb',fallback:null};
  }
  if (set.requiresIntactOffhandArm && !offIntact) {
    const fb=set.setId==='hybrid_spellsword' && domIntact
      ? '1h_sword'
      : (domIntact && !set.requiresShield ? 'unarmed' : null);
    return {ok:false,reason:'broken_limb',fallback:fb};
  }
  if (set.requiresMagicCapability) {
    if (opts.silenced===true) {
      return {ok:false,reason:'silenced',fallback:set.approvedSilencedFallback};
    }
    if (opts.canCastMagic!==true) {
      return {ok:false,reason:'cannot_cast_magic',fallback:set.approvedSilencedFallback};
    }
  }
  const equipTokens=opts.equipSet instanceof Set ? opts.equipSet : new Set();
  if (isSafeStr(opts.weaponClass)) equipTokens.add(opts.weaponClass.toLowerCase());
  if (isSafeStr(opts.offhandClass)) equipTokens.add(opts.offhandClass.toLowerCase());
  if (set.requiresShield) {
    const hasShield=opts.hasShield===true || [...equipTokens].some(t=>t.includes('shield') || t==='buckler');
    if (!hasShield) {
      const fb=isSafeStr(opts.weaponClass)?'1h_sword':'unarmed';
      return {ok:false,reason:'missing_equipment',fallback:fb};
    }
  } else if (set.requiresWeaponEquipped) {
    const okWeapon=[...equipTokens].some(t=>set.acceptedWeaponClasses.includes(t));
    if (!okWeapon) {
      const fb=(set.delivery==='magic' && opts.canCastMagic===true && opts.silenced!==true)
        ? (set.approvedDisarmFallback??'unarmed')
        : 'unarmed';
      return {ok:false,reason:'missing_equipment',fallback:fb};
    }
    if ((set.grip==='dual' || set.grip==='bow') && isSafeStr(opts.grip) && opts.grip!==set.grip) {
      return {ok:false,reason:'weapon_grip_mismatch',fallback:'unarmed'};
    }
  }
  return {ok:true};
}

function resolveCombatSetV2(opts) {
  if (!isPlain(opts)) return Object.freeze({ok:false,reason:'invalid_input',setId:null,fallback:null});
  const set=resolveCombatSetRecordV2(opts.requestedSet??opts.key??'auto',opts);
  if (!set) return Object.freeze({ok:false,reason:'unknown_combat_set',setId:null,fallback:null});
  const chk=checkCombatSetCapabilityV2(set,opts);
  if (chk.ok) {
    return Object.freeze({
      ok:true,setId:set.setId,activityId:set.activityId,layerId:set.layerId,
      delivery:set.delivery,grip:set.grip,weaponSidecar:set.weaponSidecar,
      fallbackApplied:false,fallbackReason:null,
    });
  }
  if (opts.allowApprovedFallback===true && chk.fallback && hasOwn(COMBAT_SETS_V2,chk.fallback)) {
    const fbSet=COMBAT_SETS_V2[chk.fallback];
    const fbChk=checkCombatSetCapabilityV2(fbSet,opts);
    if (fbChk.ok) {
      return Object.freeze({
        ok:true,setId:fbSet.setId,activityId:fbSet.activityId,layerId:fbSet.layerId,
        delivery:fbSet.delivery,grip:fbSet.grip,weaponSidecar:fbSet.weaponSidecar,
        fallbackApplied:true,fallbackReason:chk.reason,
      });
    }
  }
  return Object.freeze({
    ok:false,setId:set.setId,reason:chk.reason,fallback:chk.fallback??null,
  });
}

function sampleBoneEulerV2(keyframes,bone,phase,u,twoHandReadyStance,out) {
  const s=ease(u);
  const read=(p)=>{
    const rec=keyframes[p];
    return rec && hasOwn(rec,bone)?rec[bone]:null;
  };
  const zero=[0,0,0];
  const anchor=twoHandReadyStance?(read('cancel_window')??zero):zero;
  let a=zero,b=zero,t=s;
  if (phase==='windup') {
    a=anchor; b=read('windup')??zero;
  } else if (phase==='active') {
    a=read('windup')??zero; b=read('active')??zero;
  } else if (phase==='release') {
    a=read('active')??zero; b=read('release')??zero;
  } else if (phase==='recovery') {
    a=read('release')??zero; b=read('recovery')??zero;
  } else if (phase==='cancel_window') {
    const from=read('recovery')??zero;
    const mid=read('cancel_window')??zero;
    if (twoHandReadyStance) { a=from; b=mid; t=s; }
    else if (u<.5) { a=from; b=mid; t=ease(u*2); }
    else { a=mid; b=zero; t=ease((u-.5)*2); }
  } else {
    a=read('interrupted')??zero; b=anchor;
  }
  out[0]=a[0]+(b[0]-a[0])*t;
  out[1]=a[1]+(b[1]-a[1])*t;
  out[2]=a[2]+(b[2]-a[2])*t;
}

function lookupCombatBoneV2(binding,canonicalBone) {
  const candidates=hasOwn(COMBAT_V2_BONE_ALIASES,canonicalBone)
    ? COMBAT_V2_BONE_ALIASES[canonicalBone]
    : [canonicalBone];
  for (const name of candidates) {
    const hit=lookupJoint(binding,name);
    if (hit) return hit;
  }
  return null;
}

function boneChannelForV2(canonicalBone) {
  if (canonicalBone.endsWith('.L')) return canonicalBone.startsWith('thigh')||canonicalBone.startsWith('shin')||canonicalBone.startsWith('foot')?'legs':'arm_L';
  if (canonicalBone.endsWith('.R')) return canonicalBone.startsWith('thigh')||canonicalBone.startsWith('shin')||canonicalBone.startsWith('foot')?'legs':'arm_R';
  if (canonicalBone==='head' || canonicalBone==='neck') return canonicalBone;
  return 'torso';
}

function sampleCombatSetV2(input,out,initialSet) {
  const {key,binding,basePose,phase,u,weight,mask,timeline}=input;
  const fallback=initialSet.approvedDisarmFallback??'unarmed';
  if (!isPlain(binding) || hasDangerous(binding)) return rejectEquip(key,'invalid_binding',fallback);
  if (basePose!==undefined && basePose!==null && typeof basePose!=='object') {
    return rejectEquip(key,'invalid_base_pose',fallback);
  }
  if (typeof phase!=='string' || (!PHASES.has(phase) && !COMBAT_V2_PHASE_SET.has(phase))) {
    return rejectEquip(key,'invalid_phase',fallback);
  }
  if (typeof u!=='number' || !Number.isFinite(u) || u<0 || u>1) return rejectEquip(key,'invalid_phase',fallback);
  if (typeof weight!=='number' || !Number.isFinite(weight) || weight<0 || weight>1) {
    return rejectEquip(key,'invalid_weight',fallback);
  }
  if (!validateMask(mask)) return rejectEquip(key,'invalid_mask',fallback);

  const rawArch=binding.rigArchetype ?? binding.archetype ?? binding.motionProfile?.archetype ?? binding.dna?.archetype ?? binding.topology;
  const arch=normalizeArchetype(rawArch);
  if (arch!=='biped' && arch!=='humanoid' && arch!=='semi_humanoid') {
    return rejectEquip(key,'incompatible_archetype',null);
  }

  if (timeline===undefined || timeline===null) return rejectEquip(key,'missing_timeline',fallback);
  const tl=sampleCombatTimelinePhaseV2(timeline,input.simMs,input.cancelAfterMs,input.interruptStartedMs);
  if (!tl.ok) return rejectEquip(key,tl.reason,fallback);

  const ctx=isPlain(input.context)?input.context:null;
  const equipSet=new Set();
  const equipSrc=input.equipment!==undefined?input.equipment:(ctx?.equipment!==undefined?ctx.equipment:binding.equipment);
  readTokenList(equipSrc,equipSet);
  const normEquip=new Set();
  for (const t of equipSet) normEquip.add(t.toLowerCase());

  const brokenSet=new Set();
  const brokenSrc=input.brokenParts!==undefined?input.brokenParts:(ctx?.brokenParts!==undefined?ctx.brokenParts:binding.brokenParts);
  if (Array.isArray(brokenSrc) || brokenSrc instanceof Set) {
    for (const part of brokenSrc) {
      const n=normalizeBroken(part);
      if (n) brokenSet.add(n);
    }
  }
  const ev=isPlain(input.equipmentView)?input.equipmentView:(isPlain(ctx?.equipmentView)?ctx.equipmentView:null);
  const armLIntact=!brokenSet.has('arm_L') && ev?.armLIntact!==false && ev?.arm_l_intact!==false;
  const armRIntact=!brokenSet.has('arm_R') && ev?.armRIntact!==false && ev?.arm_r_intact!==false;
  const dominantHand=(input.dominantHand??ev?.dominantHand??ev?.dominant_hand)==='L'?'L':'R';
  const weaponClass=isSafeStr(input.weaponClass)?input.weaponClass
    :(isSafeStr(ev?.weaponClass)?ev.weaponClass:(isSafeStr(ev?.weapon_class)?ev.weapon_class:null));
  const offhandClass=isSafeStr(input.offhandClass)?input.offhandClass
    :(isSafeStr(ev?.offhandClass)?ev.offhandClass:(isSafeStr(ev?.offhand_class)?ev.offhand_class:null));
  const grip=isSafeStr(input.grip)?input.grip:(isSafeStr(ev?.grip)?ev.grip:null);
  const hasShield=input.hasShield===true || ev?.hasShield===true || ev?.has_shield===true || normEquip.has('shield');
  const canCastMagic=input.canCastMagic===true || ev?.canCastMagic===true || ev?.can_cast_magic===true || ctx?.canCastMagic===true;
  const silenced=input.silenced===true || ev?.silenced===true || ctx?.silenced===true;

  const capOpts={equipSet:normEquip,weaponClass,offhandClass,grip,hasShield,armLIntact,armRIntact,dominantHand,canCastMagic,silenced};
  let activeSet=initialSet;
  let fallbackApplied=false;
  let fallbackReason=null;
  const chk=checkCombatSetCapabilityV2(initialSet,capOpts);
  if (!chk.ok) {
    if (input.allowApprovedFallback===true && chk.fallback && hasOwn(COMBAT_SETS_V2,chk.fallback)) {
      const fbSet=COMBAT_SETS_V2[chk.fallback];
      const fbChk=checkCombatSetCapabilityV2(fbSet,capOpts);
      if (!fbChk.ok) return rejectEquip(key,fbChk.reason,fbChk.fallback??null);
      activeSet=fbSet;
      fallbackApplied=true;
      fallbackReason=chk.reason;
    } else {
      return rejectEquip(key,chk.reason,chk.fallback??null);
    }
  }

  const otherLayers=Array.isArray(input.activeLayers)?input.activeLayers
    :(Array.isArray(ctx?.activeLayers)?ctx.activeLayers:EMPTY_ARRAY);
  const layerCheck=validateCombatLayersV2([...otherLayers,activeSet.layerId]);
  if (!layerCheck.ok) return rejectEquip(key,layerCheck.reason,null);

  if (weight===0 || tl.done) {
    return Object.freeze({
      ok:true,key,setId:activeSet.setId,activityId:activeSet.activityId,
      layerId:activeSet.layerId,delivery:activeSet.delivery,grip:activeSet.grip,
      phase:tl.phase,u:tl.u,done:tl.done,interrupted:tl.interrupted,
      impactWindowActive:tl.impactWindowActive,
      fallbackApplied,fallbackReason,
      usedChains:EMPTY_ARRAY,usedChannels:EMPTY_ARRAY,written:0,
      socketId:activeSet.weaponSidecar.primaryGrip,
      secondarySocketId:activeSet.weaponSidecar.secondaryGrip,
      requiresSecondaryGripIk:activeSet.requiresSecondaryGripIk,
      weaponSidecar:activeSet.weaponSidecar,
      fallback:null,
    });
  }

  const scaleKey=isSafeStr(input.bodyScale)?input.bodyScale.toLowerCase():'standard';
  const scaleProfile=hasOwn(BODY_SCALE_PROFILES_V2,scaleKey)?BODY_SCALE_PROFILES_V2[scaleKey]:BODY_SCALE_PROFILES_V2.standard;
  const mirrorLeft=dominantHand==='L';
  const isUpperLayer=activeSet.layerId==='upper_combat_weapon' || activeSet.layerId==='upper_combat_magic';
  const blendScale=tl.phase==='windup'?ease(tl.u)
    :(tl.phase==='active'||tl.phase==='release'?1
      :(tl.phase==='recovery'?1-.4*ease(tl.u)
        :(tl.phase==='cancel_window'?(1-ease(tl.u))*.6:1-ease(tl.u))));

  let count=0;
  const usedChains=[];
  const usedChannels=[];
  const writtenIdx=new Set();
  for (const canonicalBone of COMBAT_V2_BONES) {
    if (isUpperLayer && COMBAT_V2_UPPER_EXCLUDED.has(canonicalBone)) continue;
    const joint=lookupCombatBoneV2(binding,canonicalBone);
    if (!joint || writtenIdx.has(joint.index) || count>=SCRATCH_CAP) continue;
    const lookupBone=mirrorLeft && hasOwn(COMBAT_V2_MIRROR_BONE,canonicalBone)
      ? COMBAT_V2_MIRROR_BONE[canonicalBone]
      : canonicalBone;
    sampleBoneEulerV2(activeSet.phaseKeyframes,lookupBone,tl.phase,tl.u,activeSet.requiresSecondaryGripIk,tmpDelta);
    if (lookupBone==='spine' || lookupBone==='chest') {
      tmpDelta[0]+=scaleProfile.forwardHunchRad*.5*blendScale;
    } else if (lookupBone==='upperArm.R') {
      tmpDelta[2]+=scaleProfile.girthAbductionRad*blendScale;
    } else if (lookupBone==='upperArm.L') {
      tmpDelta[2]-=scaleProfile.girthAbductionRad*blendScale;
    }
    if (mirrorLeft) {
      tmpDelta[1]=-tmpDelta[1];
      tmpDelta[2]=-tmpDelta[2];
    }
    const rom=hasOwn(COMBAT_V2_ROM,canonicalBone)?COMBAT_V2_ROM[canonicalBone]:null;
    clampToLimits(tmpDelta[0],tmpDelta[1],tmpDelta[2],rom,tmpDelta);
    clampToLimits(tmpDelta[0],tmpDelta[1],tmpDelta[2],joint.limits,tmpDelta);
    const channel=boneChannelForV2(canonicalBone);
    const mw=maskWeight(mask,channel,joint.name,joint.index);
    const w=weight*mw;
    if (!(w>0)) continue;
    if (!Number.isFinite(tmpDelta[0]) || !Number.isFinite(tmpDelta[1]) || !Number.isFinite(tmpDelta[2]) || !Number.isFinite(w)) {
      return rejectEquip(key,'non_finite_pose',fallback);
    }
    writtenIdx.add(joint.index);
    sIdx[count]=joint.index;
    sRx[count]=tmpDelta[0];
    sRy[count]=tmpDelta[1];
    sRz[count]=tmpDelta[2];
    sW[count]=w;
    count+=1;
    if (!usedChains.includes(channel)) usedChains.push(channel);
    if (!usedChannels.includes(channel)) usedChannels.push(channel);
  }

  for (let i=0;i<count;i+=1) {
    out.add(sIdx[i],sRx[i],sRy[i],sRz[i],sW[i]);
  }
  const primarySock=mirrorLeft
    ? activeSet.weaponSidecar.primaryGrip.replace(/\.R$/,'.__T').replace(/\.L$/,'.R').replace(/\.__T$/,'.L')
    : activeSet.weaponSidecar.primaryGrip;
  const secondarySock=activeSet.weaponSidecar.secondaryGrip && mirrorLeft
    ? activeSet.weaponSidecar.secondaryGrip.replace(/\.R$/,'.__T').replace(/\.L$/,'.R').replace(/\.__T$/,'.L')
    : activeSet.weaponSidecar.secondaryGrip;

  return Object.freeze({
    ok:true,key,setId:activeSet.setId,activityId:activeSet.activityId,
    layerId:activeSet.layerId,delivery:activeSet.delivery,grip:activeSet.grip,
    bodyScale:scaleProfile.id,
    phase:tl.phase,u:tl.u,done:false,interrupted:tl.interrupted,
    impactWindowActive:tl.impactWindowActive,
    fallbackApplied,fallbackReason,
    usedChains:Object.freeze(usedChains),
    usedChannels:Object.freeze(usedChannels),
    written:count,
    socketId:primarySock,
    secondarySocketId:secondarySock,
    requiresSecondaryGripIk:activeSet.requiresSecondaryGripIk,
    weaponSidecar:activeSet.weaponSidecar,
    fallback:null,
  });
}

/**
 * Samples bind-relative finite Euler deltas (radians) for confirmed equipment
 * actions (`draw_bow`, `guard_shield`), the 5 legacy held hand-attack
 * variants (`attack_thrust`, `attack_sweep`, `attack_cleave`, `attack_smash`,
 * `attack_cast`), and all 14 Motion v2 humanoid/semi-humanoid weapon x physical/magic
 * combat sets bound to `ActionTimeline` phases. Reads host `timeline` and equipment
 * state strictly without mutating them or creating damage windows. Commits atomically
 * via `out.add(jointIndex, rx, ry, rz, weight)` only when the full sample succeeds.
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
    const combatSetV2=resolveCombatSetRecordV2(key,input);
    if (combatSetV2) return sampleCombatSetV2(input,out,combatSetV2);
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

Object.defineProperties(sampleEquipmentPose,{
  combatSets:{value:COMBAT_SETS_V2,enumerable:true},
  combatSetIds:{value:COMBAT_SET_IDS_V2,enumerable:true},
  bodyScaleProfiles:{value:BODY_SCALE_PROFILES_V2,enumerable:true},
  resolveCombatSet:{value:resolveCombatSetV2,enumerable:true},
  sampleTimelinePhase:{value:sampleCombatTimelinePhaseV2,enumerable:true},
  validateCombatLayers:{value:validateCombatLayersV2,enumerable:true},
});
