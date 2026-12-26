/** Extra pose names are independent of the five legacy slots. Times are in seconds. */
import { ATTACK_STYLES } from './CreatureMotionDNA.js';

export const actionNames = Object.freeze({
  idle:'待机',walk:'行走',run:'奔跑',attack:'攻击',special:'特技',
  prowl:'潜行',swim:'游动',dive:'下潜',surface:'浮升',bank:'侧滚',takeoff:'起飞',fly_flap:'振翅',fly_glide:'滑翔',
  land:'降落',backstep:'后撤',attack_bite:'咬击',attack_claw_l:'左爪',attack_claw_r:'右爪',
  attack_tail_sweep:'扫尾',attack_charge:'冲撞',attack_pounce:'扑击',attack_wing_gust:'翼击',
  attack_breath:'吐息',attack_stomp:'踏击',attack_breach_slam:'跃水拍击',
  hit_flinch:'受击',stagger:'踉跄',roar:'长啸',graze:'低头觅食',sleep:'休息',death:'倒下',
});
const aliases={breath_fire:'attack_breath',breach_slam:'attack_breach_slam',tail_sweep:'attack_tail_sweep',bite:'attack_bite'};
export const actionAliases = Object.freeze({...aliases});
export function actionKey(key,special) {
  if(key==='special') return typeof special==='string' && special.length>0 ? special : key;
  return Object.hasOwn(aliases,key)?aliases[key]:key;
}

const wings=['takeoff','fly_flap','fly_glide','land','attack_wing_gust'];
const claws=['attack_claw_l','attack_claw_r'];
const defaults={
  quadruped:['prowl','backstep','attack_bite','attack_charge','attack_pounce','attack_stomp','graze'],
  winged_drake:['prowl','backstep',...wings,...claws,'attack_bite','attack_pounce','attack_breath','roar'],
  avian:[...wings,'backstep','attack_pounce'],
  biped:['backstep','attack_charge','attack_stomp','roar'],
  arachnid:['prowl','backstep',...claws,'attack_charge'],
  serpentine_aquatic:['swim','dive','attack_charge'],
  serpentine:[],
  slime_elemental:['attack_charge'],
  floating_ethereal:[],
};

export function actionDefaults(type) {
  return Object.freeze([...(Object.hasOwn(defaults,type)?defaults[type]:[])]);
}

function repertoire(type,id) {
  if(type==='serpentine_aquatic' && /whale/.test(id))
    return [...defaults[type],'surface','bank','roar','attack_breach_slam'];
  if(type==='quadruped') {
    if(/deer|stag|elk|cow|horse|goat|sheep/.test(id)) return ['backstep','graze','attack_charge','attack_stomp'];
    if(/wolf|bear|hound|lion|tiger/.test(id)) return ['prowl','backstep','attack_bite','attack_pounce','roar'];
  }
  return Object.hasOwn(defaults,type)?defaults[type]:[];
}

export function actionsFor(type,nodes,declared,id='') {
  if(type==='wagon') return [];
  const has=re=>nodes.some(n=>re.test(n.name));
  const tails=has(/^(tail|segment|spine)_/)?['attack_tail_sweep']:[];
  const list=declared??[...repertoire(type,id),...tails,'hit_flinch','stagger','sleep','death'];
  if(!Array.isArray(list) || list.some(k=>typeof k!=='string' || !Object.hasOwn(actionNames,k)))
    throw RangeError('Unknown creature action');
  return Object.freeze([...new Set(['idle','walk','run','attack','special',...list])]);
}

const extended=new Set(['dive','surface','bank','roar','hit_flinch','stagger','sleep','death','takeoff','land']);
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
const {sin,PI}=Math;

// S6/W500A: Whales and dragons can gape during a charge. A canid's
// running charge precedes the separate lunge/bite phase.
// herbivores, humanoids, beaked birds, and slimes stay closed on generic attack/charge.
const bites=new Set(['attack','attack_bite','attack_breach_slam','attack_charge']);
const nonBitingStyles=new Set([
  'antler_gore','horn_butt','hoof_kick','tusk_gore','beak_peck_spur',
  'club_overhead','nimble_stab','shield_bash','slime_body_slam','tail_whip',
]);
const legacy={windup:.48,strike:.19,recovery:.59};

export function jawAngle(key,t,max,rest,dna=legacy) {
  const {windup:w,strike:s,recovery:r}=dna;
  if(dna===legacy) t%=w+s+r;
  let open;
  if(key==='roar') {
    const u=t%1;
    open=smooth(u/.22)*(1-smooth((u-.75)/.25))*(.96+.04*sin(22*u));
  } else if(key==='attack_breath') {
    open=smooth(t/w)*(1-smooth((t-w-s)/r));
  } else if(bites.has(key)) {
    const isAquatic = dna.archetype==='aquatic' || dna.archetype==='serpentine_aquatic';
    if (key==='attack_charge' && dna.attackStyle==='canid_lunge_bite') return rest;
    if ((key==='attack' || key==='attack_charge') && !isAquatic && (
      (dna.attackStyle && nonBitingStyles.has(dna.attackStyle)) ||
      dna.idle==='graze' ||
      dna.archetype==='biped'
    )) return rest;
    const u=(t-w)/s,v=(t-w-s)/r;
    open=smooth(Math.max(0,t/w)**.7)*(1-smooth(Math.max(0,u)**1.9));
    if(v>0 && v<1) open+=.09*sin(PI*v)**2*(1-v);
    if(key==='attack_charge') open*=.65;
  } else return rest;
  return rest+(max-rest)*open;
}

/** S6: Biped leg_L/leg_R are hind-support legs, never forepaws. */
export function isFrontLimb(b, dna) {
  const name = b?.joint?.name ?? '';
  if (/_B[RL](?:_|$)/i.test(name)) return false;
  if (b?.role === 'leg' && !/_F[RL](?:_|$)/i.test(name)) {
    const arch = dna?.archetype;
    if (arch === 'biped' || arch === 'avian_winged' || arch === 'avian') return false;
  }
  return Boolean(b?.front);
}

const FOLDED_WING_REST = [0.06, 0.0, -0.22, 0.04];

function resolveDims(b, dna, dims) {
  const h = dims?.heightM ?? dna?.heightM ??
    (b?.joint?.pivotLocal?.y > 0.02 ? Math.max(0.12, b.joint.pivotLocal.y * 1.9) : 1.0);
  const rawL = dims?.lengthM ?? dna?.lengthM;
  const heightM = Math.max(0.05, h);
  const lengthM = Math.max(0.05, rawL ?? heightM);
  // Upright bipeds have narrow sagittal chest depth L relative to stature H;
  // scale attack lunge reach against standing stride reference rather than raw chest thickness or full height.
  const isUprightBiped = dna?.archetype === 'biped' && (heightM / lengthM > 1.8 || rawL == null);
  const lungeRefM = isUprightBiped
    ? Math.max(rawL != null ? lengthM : 0, 0.45 * heightM)
    : lengthM;
  return { heightM, lengthM, lungeRefM, isUprightBiped };
}

function canonicalLegBendSign(b, d, front) {
  const name = b?.joint?.name || '';
  if (/^leg_F[LR]/.test(name)) return 1;
  if (/^leg_B[LR]/.test(name)) return -1;
  if (d?.archetype === 'quadruped') return front ? 1 : -1;
  if (d?.archetype === 'avian' || d?.archetype === 'avian_winged' || d?.archetype === 'winged_drake') return -1;
  if (b?.bendSign === -1 || b?.bendSign === 1) return b.bendSign;
  return 1;
}

function applyLegPitchSafe(b, d, front, upperDelta, lowerFlexMag = null) {
  const r = b.joint.rotation;
  if (!b.lower) {
    // Cap upper leg pitch so hip/shoulder sockets never tear open during attack or collapse
    const next = r.x + upperDelta;
    r.x = !front && d?.archetype === 'quadruped'
      ? Math.max(-0.56, Math.min(0.44, next))
      : Math.max(-0.78, Math.min(0.58, next));
  } else {
    const sign = canonicalLegBendSign(b, d, front);
    const flex = lowerFlexMag != null ? Math.abs(lowerFlexMag) : Math.abs(upperDelta) * 0.45;
    const candidate = r.x + sign * flex;
    r.x = sign > 0 ? Math.max(0, Math.min(1.15, candidate)) : Math.min(0, Math.max(-1.15, candidate));
  }
}

function applyAttackStyle(style, b, d, load, f, dims) {
  const { joint, role, side: s } = b;
  const r = joint.rotation, p = joint.position;
  const body = b.main;
  const neck = role === 'neck' || role === 'head';
  const tail = role === 'tail' || role === 'segment';
  const arm = role === 'arm';
  const leg = role === 'leg';
  const wing = role === 'wing';
  const front = isFrontLimb(b, d);
  const share = b.share ?? 1;
  const H = dims.heightM;
  const L = dims.lengthM;
  const lungeL = dims.lungeRefM ?? L;
  const kin = ATTACK_STYLES[style] ?? ATTACK_STYLES.nimble_stab;

  switch (style) {
    case 'antler_gore':
      if (body) { p.z += kin.lungeFrac * L * f - 0.09 * L * load; p.y -= 0.06 * H * load; r.x += 0.18 * load + 0.12 * f; r.y += -0.22 * load + 0.36 * f; }
      if (b.body && !body) { r.x += 0.14 * load; r.y += -0.18 * load + 0.30 * f; }
      if (neck) { r.x += (0.55 * load - 0.65 * f) * share; r.y += (-0.45 * load + 0.72 * f) * share; r.z += -0.24 * f * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? -0.26 * load + 0.18 * f : 0.18 * load - 0.22 * f); }
      if (tail) { r.y += 0.38 * f; r.x += 0.22 * f; }
      break;
    case 'horn_butt':
      if (body) { p.z += kin.lungeFrac * L * f - 0.10 * L * load; p.y -= kin.dropFrac * H * load; r.x += 0.26 * load + 0.22 * f; }
      if (b.body && !body) { r.x += 0.22 * load + 0.16 * f; }
      if (neck) { r.x += (0.68 * load + 0.20 * f) * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? -0.25 * load + 0.20 * f : 0.22 * load - 0.14 * f); }
      if (tail) { r.x -= 0.25 * load; }
      break;
    case 'hoof_kick':
      if (body) { p.z += -0.12 * L * load + kin.lungeFrac * L * f; p.y += 0.04 * H * f - 0.05 * H * load; r.x += 0.42 * load + 0.28 * f; }
      if (neck) { r.x += (0.25 * load + 0.10 * f) * share; r.y += -0.30 * f * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? (-0.18 * load) : (-0.32 * load + 0.46 * f), front ? 0.08 * load : 0.36 * f); }
      if (tail) { r.x += 0.45 * f; r.y += 0.35 * f; }
      break;
    case 'bear_maul':
      if (body) { p.y += 0.12 * H * load - 0.04 * H * f; p.z += kin.lungeFrac * L * f - 0.08 * L * load; r.x += -0.52 * load + 0.35 * f; r.y += -0.42 * load + 0.64 * f; }
      if (b.body && !body) { r.x += -0.24 * load + 0.20 * f; r.y += -0.28 * load + 0.42 * f; }
      if (neck) { r.x += (-0.30 * load + 0.22 * f) * share; r.y += 0.28 * f * share; }
      if ((arm || (leg && front))) {
        if (b.lower && arm) r.x = Math.min(r.x, -0.35 * load - 0.18 * f);
        else if (leg) applyLegPitchSafe(b, d, front, s < 0 ? -0.68 * load + 0.48 * f : -0.28 * load + 0.18 * f);
        else r.x += (s < 0 ? -0.95 * load + 0.75 * f : -0.35 * load + 0.22 * f);
      }
      if (tail) { r.y -= 0.25 * f; }
      break;
    case 'canid_lunge_bite':
      if (body) { p.y -= kin.dropFrac * H * load; p.z += kin.lungeFrac * L * f - 0.10 * L * load; r.x += 0.14 * load - 0.18 * f; }
      if (neck) { r.x += (-0.28 * load + 0.38 * f) * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? 0.24 * load - 0.38 * f : -0.24 * load + 0.28 * f, 0.24 * (load + f)); }
      if (tail) { r.y += -0.35 * load + 0.50 * f; }
      break;
    case 'feline_pounce_rake':
      if (body) { p.y += 0.24 * H * f - kin.dropFrac * H * load; p.z += kin.lungeFrac * L * f - 0.11 * L * load; r.x += 0.22 * load - 0.28 * f; }
      if (neck) { r.x += (-0.22 * load + 0.12 * f) * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? -0.52 * load + 0.42 * f : 0.30 * load - 0.44 * f, 0.32 * (load + f)); }
      if (tail) { r.y += 0.65 * load - 0.80 * f; r.x += 0.32 * f; }
      break;
    case 'tusk_gore':
      if (body) { p.y -= kin.dropFrac * H * load; p.z += kin.lungeFrac * L * f - 0.08 * L * load; r.x += 0.28 * load - 0.22 * f; r.y += 0.32 * load - 0.54 * f; r.z += 0.22 * f; }
      if (neck) { r.x += (0.58 * load - 0.64 * f) * share; r.y += (0.36 * load - 0.68 * f) * share; r.z += 0.30 * f * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? 0.24 * load - 0.34 * f : -0.20 * load + 0.28 * f); }
      if (tail) { r.y -= 0.48 * f; }
      break;
    case 'beak_peck_spur':
      if (body) { p.z += kin.lungeFrac * L * f - 0.06 * L * load; p.y -= kin.dropFrac * H * load; r.x += -0.14 * load + 0.32 * f; }
      if (neck) { r.x += (-0.22 * load + 0.85 * f) * share; }
      if (wing) { r.z += s * (0.45 * f); }
      if (leg) { applyLegPitchSafe(b, d, front, -0.26 * load + 0.30 * f, 0.22 * (load + f)); }
      if (tail) { r.x -= 0.40 * f; }
      break;
    case 'raptor_talon_dive': {
      // Large 4-legged bosses (e.g. Chimera Lord) perform a grounded lunging talon strike rather than airborne vaulting.
      const isHeavyBoss = H > 1.8;
      const liftY = isHeavyBoss ? Math.min(0.14, 0.045 * H) * load - Math.min(0.06, 0.02 * H) * f : (0.24 * H * load + 0.14 * H * f);
      if (body) { p.y += liftY; p.z += Math.min(0.45, kin.lungeFrac * L) * f; r.x += isHeavyBoss ? (-0.16 * load + 0.18 * f) : (0.22 * load - 0.42 * f); }
      if (b.body && !body) { r.x += -0.24 * load + 0.30 * f; }
      if (neck) { r.x += (0.28 * load + 0.22 * f) * share; }
      if (wing) { r.z += s * (0.85 * load - 0.90 * f); }
      if (leg) {
        if (isHeavyBoss) {
          applyLegPitchSafe(b, d, front, front ? -0.34 * load + 0.24 * f : 0.14 * load - 0.12 * f, 0.20 * (load + f));
        } else {
          applyLegPitchSafe(b, d, front, 0.22 * load - 0.62 * f, 0.42 * (load + f));
        }
      }
      if (tail) { r.x += 0.52 * f; }
      break;
    }
    case 'spider_fang_stab':
      // Keep spider pelvis low and grounded; lift front legs UPWARD (s * rz >= 0) so tarsi never jab underground!
      if (body) { p.y += Math.min(0.05, 0.06 * H) * load - Math.min(0.03, 0.04 * H) * f; p.z += -0.08 * L * load + Math.min(0.28, kin.lungeFrac * L) * f; r.x += -0.18 * load + 0.20 * f; r.y += 0.24 * load - 0.30 * f; }
      if (b.body && !body) { r.x += -0.26 * load + 0.34 * f; r.y += 0.28 * load - 0.36 * f; }
      if (neck) { r.x += (-0.28 * load + 0.58 * f) * share; r.y += (0.30 * load - 0.38 * f) * share; }
      if (leg) {
        if (b.lower) {
          r.x = Math.max(0, r.x + (front ? 0.38 * load + 0.18 * f : 0.14 * load));
        } else {
          r.y += s * (front ? (0.28 * load - 0.34 * f) : (-0.12 * load + 0.14 * f));
          r.z += s * (front ? (0.42 * load + 0.20 * f) : (0.08 * load));
        }
      }
      if (tail) { r.x += -0.24 * load + 0.18 * f; r.y -= 0.32 * f; }
      break;
    case 'tongue_snap':
      if (body) { p.y -= kin.dropFrac * H * load; p.z += 0.14 * L * f; r.x += -0.22 * load + 0.16 * f; }
      if (neck) { r.x += (-0.45 * load + 0.52 * f) * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? -0.18 * load + 0.12 * f : 0.28 * load - 0.22 * f); }
      break;
    case 'slime_body_slam':
      if (body) { p.y += 0.26 * H * f - kin.dropFrac * H * load; p.z += kin.lungeFrac * L * f; r.x += -0.40 * load + 0.62 * f; }
      break;
    case 'tail_whip':
      if (body) { p.z += kin.lungeFrac * L * f; r.y += 0.58 * load - 0.82 * f; r.z += -0.18 * f; }
      if (neck) { r.y += (-0.35 * load + 0.45 * f) * share; }
      if (tail) { r.y += (0.95 * load - 1.35 * f) * (b.sweepShare ?? 1); }
      break;
    case 'club_overhead':
      // Keep pelvis upright and grounded; route dramatic overhead heave/slam pitch onto torso, neck, arms & flexed knees!
      if (body) { p.y += Math.min(0.045, 0.02 * H) * load - Math.min(0.09, 0.04 * H) * f; p.z += Math.min(0.28, kin.lungeFrac * lungeL) * f - 0.05 * lungeL * load; r.x += -0.14 * load + 0.18 * f; }
      if (b.body && !body) { r.x += -0.36 * load + 0.48 * f; }
      if (neck) { r.x += (-0.28 * load + 0.36 * f) * share; }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.45 * load - 0.15 * f);
        else r.x += -1.45 * load + 0.95 * f;
      }
      if (leg) { applyLegPitchSafe(b, d, front, -0.18 * load + 0.22 * f, 0.30 * (load + f)); }
      break;
    case 'shield_bash':
      // Keep pelvis grounded with minimal roll so armed skeletons/wardens never tilt rigidly sideways on straight knees.
      if (body) { p.y -= Math.min(0.08, kin.dropFrac * H) * load; p.z += Math.min(0.28, kin.lungeFrac * lungeL) * f - 0.05 * lungeL * load; r.y += -0.22 * load + 0.28 * f; r.z -= 0.06 * f; }
      if (b.body && !body) { r.y += -0.42 * load + 0.56 * f; r.z -= 0.16 * f; }
      if (neck) { r.x += (0.24 * load + 0.16 * f) * share; r.y += 0.25 * load - 0.30 * f; }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.55 * (load + f));
        else r.x += s < 0 ? (-0.72 * load - 0.45 * f) : (0.25 * load - 0.35 * f);
      }
      if (leg) { applyLegPitchSafe(b, d, front, s < 0 ? -0.28 * f : 0.20 * f, 0.26 * (load + f)); }
      break;
    case 'nimble_stab':
    default:
      if (body) { p.y -= Math.min(0.08, kin.dropFrac * H) * load; p.z += Math.min(0.28, kin.lungeFrac * lungeL) * f - 0.06 * lungeL * load; r.y += 0.24 * load - 0.32 * f; r.x += 0.12 * f; }
      if (b.body && !body) { r.y += 0.46 * load - 0.62 * f; r.x += 0.12 * f; }
      if (neck) { r.y += (-0.25 * load + 0.30 * f) * share; }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.42 * load - 0.12 * f);
        else r.x += s > 0 ? (-0.40 * load - 0.85 * f) : (0.30 * load + 0.22 * f);
      }
      if (leg) { applyLegPitchSafe(b, d, front, s > 0 ? -0.34 * f : 0.24 * f, 0.26 * (load + f)); }
      break;
  }
}

/** One mutable sampler per driver. Poses never move the world entity or adjudicate hits. */
export class ActionPose {
  sample(key,elapsed,beat,dna,dims=null) {
    this.key=key;
    this.elapsed=elapsed;
    this.beat=beat;
    this.dna=dna;
    this.dims=dims;
    const hit=key==='attack'||key.startsWith('attack_');
    const t=elapsed-dna.windup;
    const strike=hit?smooth(t/dna.strike):0;
    this.load=hit?smooth(elapsed/dna.windup)*(1-strike):0;
    this.force=strike*(1-smooth((t-dna.strike)/dna.recovery));
    this.travel=key==='prowl'||key==='backstep';
    this.chargeTravel=key==='attack_charge';
    const rise=smooth(elapsed/.85);
    this.air=key==='takeoff'?rise:key==='land'?1-rise:
      key==='fly_flap'||key==='fly_glide'||key==='fly'?1:key==='attack_wing_gust'?this.load+this.force:0;
    this.extended=hit||extended.has(key);
    this.gape=jawAngle(key,elapsed,1,0,dna);
    // S6: attack_charge uses 'run' base so running legs swing >= 35 deg instead of freezing in 'idle'.
    return this.chargeTravel?'run':this.travel?'walk':this.extended?'idle':key;
  }

  apply(b, dims=null) {
    const {key:k,elapsed:t,beat,dna:d,load,force:f,air}=this;
    const {joint,role,segment:i,side:s}=b,r=joint.rotation,p=joint.position;
    const body=b.main,neck=role==='neck'||role==='head';
    const resolvedDims = resolveDims(b, d, dims ?? this.dims);
    const H = resolvedDims.heightM;
    const L = resolvedDims.lengthM;
    const lungeL = resolvedDims.lungeRefM ?? L;
    const front = isFrontLimb(b, d);

    // S4 & S5: Do not overwrite preen wing articulation; honor wingBind folded/spread limits.
    if(role==='wing' && k!=='preen') {
      const j=b.fold,phase=beat-j*d.wingLag+s*d.wingAsymmetry;
      const power=k==='fly_glide'?.045:k==='fly'?1-d.glideRatio:k==='attack_wing_gust'?1.28:1;
      const flap=sin(phase)*power;
      const isFolded = d.wingBind === 'folded';
      const restZ = isFolded
        ? (FOLDED_WING_REST[j] ?? 0)
        : (j === 2 ? Math.max(-0.72, Math.min(0.72, b.rest)) : b.rest);
      const tuckY = isFolded ? (j === 0 ? 0.12 : 0) : b.tuck;
      const openLift = isFolded && air > 0 ? (j === 0 ? 0.42 : j === 2 ? 0.55 : 0.20) : 0;
      r.y=s*((1-air)*tuckY+(j===0?.055*air:0));
      r.z=s*((1-air)*restZ+air*((j===0?.18:-.07)+openLift+b.stroke*flap)-f*.28);
      r.x=j===0?air*.08*Math.cos(phase):0;
    }

    if(role==='spine'||role==='segment'||role==='tail') {
      const wave=sin(beat-i*d.tailLag);
      const aquatic=d.archetype==='aquatic';
      if(aquatic) {
        r.x+=(k==='swim'||k==='dive'||k==='run'||this.chargeTravel?.42:.15)*wave*b.share;
        r.y=.022*wave;
        if(k==='dive') r.x+=body?.48:.035*b.share;
      } else if(role==='spine') r.y+=d.sway*wave;
      if(d.archetype==='serpentine' && k==='attack' && !b.body) r.x+=(-0.28*load+0.34*f)*(0.4+0.15*i);
      if(k==='attack_tail_sweep' && !body) r.y+=(load*.45-f*.86)*b.sweepShare;
      if(k==='attack_breach_slam') r.x+=.35*(load-f)*b.share;
    }
    if(d.archetype==='floating_ethereal' && k==='attack' && !b.body && joint.name!=='root') {
      r.x+=body?(-0.16*load+0.22*f):(0.14*load-0.20*f);
    }
    if(neck) r.x+=.024*sin(beat-i*d.crestLag);

    // S2 & S6: Separate arm (strictly <= 0 elbow flexion) vs leg (bendSign), and use isFrontLimb.
    if(b.limb || role==='paw' || role==='hoof') {
      const step=sin(beat+joint.phase);
      const legSign=canonicalLegBendSign(b, d, front);
      if(k==='walk'||k==='run'||this.travel||this.chargeTravel) {
        if(b.lower) {
          if(role==='arm') {
            r.x = Math.min(r.x, -0.23 * Math.max(0, step));
          } else {
            r.x += legSign * 0.23 * Math.max(0, -step);
          }
        }
        if(b.end) r.x-=.16*step;
      }
      if(air && role!=='arm') {
        if (b.lower) r.x += air * legSign * 0.65;
        else r.x += air * -0.42;
      }
      if(k==='attack_stomp') applyLegPitchSafe(b, d, front, front ? -.64*load+.36*f : .14*load, 0.22*(load+f));
      if(k==='attack_pounce') applyLegPitchSafe(b, d, front, (front?1:-1)*(.28*load-.52*f), 0.30*(load+f));
      if((k==='attack_claw_l' && s<0 || k==='attack_claw_r' && s>0) && front) {
        if (role === 'arm' && b.lower) {
          r.x = Math.min(r.x, -0.45 * load - 0.15 * f);
        } else if (role === 'leg') {
          applyLegPitchSafe(b, d, front, -.68*load+.48*f, 0.28*(load+f));
          r.y+=s*(.45*load-.66*f);
        } else {
          r.x+=-.88*load+.62*f;
          r.y+=s*(.55*load-.86*f);
        }
      }
    }

    // S7: Clade-differentiated 16-AttackStyle dispatch for primary attack.
    if (k === 'attack' && d.attackStyle) {
      applyAttackStyle(d.attackStyle, b, d, load, f, resolvedDims);
    }

    // Articulated rest/sleep, death collapse, hit_flinch, stagger, and surface
    // across ALL clades so zero creatures have rigid 0-deg straight-leg sleep or fake whole-body tilt.
    if (k === 'sleep') {
      const settle = smooth(Math.min(1, t / 0.85));
      const arch = d?.archetype || '';
      const isAvianOrDrake = arch === 'avian' || arch === 'avian_winged' || arch === 'winged_drake';
      const isQuad = arch === 'quadruped';
      const isArachnid = arch === 'crustacean_arachnid' || arch === 'arachnid';
      const isEquine = d?.attackStyle === 'hoof_kick';
      if (role === 'leg' || role === 'paw' || role === 'hoof') {
        const legSign = canonicalLegBendSign(b, d, front);
        if (isQuad && isEquine) {
          // Authentic equine standing doze: 3 weight-bearing legs, 1 hind leg gently cocked
          if (!front && s < 0) {
            if (b.lower) r.x = -0.30 * settle;
            else if (b.end) r.x = 0.28 * settle;
            else r.x = 0.15 * settle;
          } else if (b.lower) {
            r.x = legSign * 0.04 * settle;
          }
        } else if (isQuad) {
          // Ground-safe sphinx/curled rest: forelegs flat forward along y=0, hind thighs folded flat alongside flanks.
          if (front) {
            if (b.lower) r.x = 0.10 * settle;
            else if (b.end) r.x = 1.28 * settle;
            else { r.x = -1.42 * settle; r.z += s * 0.12 * settle; }
          } else {
            if (b.lower) r.x = -0.24 * settle;
            else if (b.end) r.x = 1.18 * settle;
            else { r.x = -1.26 * settle; r.z += s * 0.20 * settle; }
          }
        } else if (isAvianOrDrake) {
          // Avian / drake tucked rest: thighs pull back (+rx), intertarsals fold forward (-rx) under keel
          if (b.lower) r.x = -1.24 * settle;
          else if (b.end) r.x = 0.48 * settle;
          else r.x = 0.72 * settle;
        } else if (isArachnid) {
          // Upward-safe arachnid curl: raise coxae slightly (s * rz > 0) + positive arch flex so tarsi stay >= y=0.
          if (b.lower) r.x = 0.46 * settle;
          else { r.x = 0.06 * settle; r.z += s * 0.26 * settle; }
        } else {
          // Biped / humanoid curled resting crouch
          if (b.lower) r.x = 0.72 * settle;
          else if (b.end) r.x = -0.24 * settle;
          else r.x = -0.46 * settle;
        }
      } else if (role === 'arm') {
        if (b.lower) r.x = Math.min(r.x, -0.62 * settle);
        else { r.x += -0.26 * settle; r.z += s * -0.14 * settle; }
      } else if (role === 'wing') {
        r.z += s * -0.12 * settle;
      } else if (neck) {
        r.x += (isEquine ? 0.34 : 0.26) * settle * b.share;
        r.y += (isQuad && !isEquine ? 0.22 : 0.12) * settle * b.share;
      } else if (role === 'tail' || role === 'segment') {
        r.y += 0.32 * settle * (b.sweepShare ?? 1);
      }
    } else if (k === 'death') {
      const fall = smooth(Math.min(1, t / 0.85));
      if (role === 'leg' || role === 'paw' || role === 'hoof') {
        const legSign = canonicalLegBendSign(b, d, front);
        if (b.lower) r.x = legSign * 0.68 * fall;
        else if (b.end) r.x = -legSign * 0.24 * fall;
        else { r.x += (front ? -0.34 : 0.26) * fall; r.z += s * 0.28 * fall; }
      } else if (role === 'arm') {
        if (b.lower) r.x = Math.min(r.x, -0.48 * fall);
        else { r.x += -0.32 * fall; r.z += s * 0.48 * fall; }
      } else if (role === 'wing') {
        r.z += s * 0.42 * fall;
      } else if (neck) {
        r.x += 0.30 * fall * b.share;
        r.y += -0.22 * fall * b.share;
      }
    } else if (k === 'hit_flinch' || k === 'stagger') {
      const env = k === 'hit_flinch' ? sin(Math.min(1, t / 0.36) * PI) : Math.abs(sin(9 * t)) * Math.exp(-1.5 * t);
      if (role === 'leg') {
        const legSign = canonicalLegBendSign(b, d, front);
        if (b.lower) r.x += legSign * 0.36 * env;
        else r.x += (front ? -0.24 : 0.22) * env * (s || 1);
      } else if (role === 'arm') {
        if (b.lower) r.x = Math.min(r.x, -0.52 * env);
        else { r.x += -0.44 * env; r.z += s * 0.34 * env; }
      } else if (role === 'wing') {
        r.z += s * 0.46 * env;
      } else if (neck) {
        r.x -= 0.28 * env * b.share;
      }
    } else if (k === 'surface') {
      const surge = smooth(Math.min(1, t / 0.7));
      const padWave = sin(beat * 1.4 + joint.phase);
      if (role === 'leg') {
        const legSign = canonicalLegBendSign(b, d, front);
        if (b.lower) r.x = legSign * (0.42 + 0.24 * Math.abs(padWave)) * surge;
        else r.x += (0.28 + 0.24 * padWave) * surge;
      } else if (role === 'wing') {
        r.z += s * (0.48 * surge + 0.26 * sin(beat * 1.6));
      } else if (role === 'arm') {
        if (b.lower) r.x = Math.min(r.x, -0.38 * surge);
        else r.x += -0.42 * surge;
      } else if (neck) {
        r.x -= 0.30 * surge * b.share;
      }
    }

    if(role==='jaw' && this.extended) r.x=.018+((joint.limits?.rx[1]??.72)-.018)*this.gape;
    if(neck && (k==='roar'||k==='attack_breath')) r.x-=.32*b.share*(k==='roar'?sin(t*PI)**2:load+f);
    if(neck && (k==='attack_bite'||(k==='attack' && !d.attackStyle))) r.x+=(-.19*load+.24*f)*b.share;
    if(!body) return;

    // S6: All body p.y / p.z offsets are dimensionless heightM / lengthM ratios.
    const pivotY = joint.pivotLocal?.y ?? 0;
    const pivotZ = joint.pivotLocal?.z ?? 0;
    if(k==='surface') {p.y+=.48*H*smooth(t);r.x-=.31*smooth(t);}
    if(k==='bank') r.z+=.78*sin(beat*.5);
    if(k==='takeoff'||k==='land'||k==='fly_flap'||k==='fly_glide') {
      p.y+=.45*H*air;
      r.x-=.24*air*(1-air)*4;
    }
    if(k==='prowl') {
      if (d.archetype === 'crustacean_arachnid') {
        p.y -= Math.min(0.012, 0.02 * H);
      } else {
        p.y -= Math.min(.055, .06 * H);
        r.x += .12;
      }
    }
    if(k==='backstep') p.z-=.09*lungeL*(1-Math.cos(beat));
    if(k==='attack_bite') p.z+=.24*lungeL*f-.08*lungeL*load;
    if(k==='attack_charge') {p.z+=.42*lungeL*f-.12*lungeL*load;r.x+=.22*load+.14*f;}
    if(k==='attack_pounce') {p.y+=.36*H*f-.10*H*load;p.z+=.32*lungeL*f;}
    if(k==='attack_breach_slam') {p.y+=.90*H*load+.42*H*f;r.x+=-.83*load+.7*f;}
    if(k==='attack_stomp') p.y+=.16*H*load-.04*H*f;
    if(k==='attack_tail_sweep') r.y+=.38*load-.65*f;
    if(k==='attack_claw_l'||k==='attack_claw_r') r.z+=(k==='attack_claw_l'?-1:1)*(.32*load-.42*f);
    if(k==='attack_wing_gust'||k==='attack_breath') r.x+=-.21*load+.16*f;
    if(k==='hit_flinch') r.x-=.38*sin(Math.min(1,t/.36)*PI);
    if(k==='stagger') {r.z+=.36*sin(9*t)*Math.exp(-2*t);p.z-=.16*lungeL*sin(Math.min(1,t)*PI);}
    if(k==='roar') r.x-=.14*sin(t*3)**2;
    if(k==='sleep') {
      const settle = smooth(Math.min(1, t / 0.85));
      const isEquine = d?.attackStyle === 'hoof_kick';
      if (isEquine) {
        r.x += 0.02 * settle;
        p.y -= 0.008 * H * settle;
      } else {
        r.x += 0.06 * settle;
        p.y -= Math.min(0.16 * H, (0.12 + 0.008 * sin(2 * t)) * H) * settle;
      }
    }
    if(k==='death') {r.z+=1.42*smooth(t/.9);p.y-=.18*H*smooth(t/.9);}

    // S6 hard clamp: prevent ground clipping, excessive grounded attack lift/collapse, and lunge overflow.
    const isAttack = k === 'attack' || k.startsWith('attack_');
    if (isAttack) {
      if (p.y - pivotY < -0.14 * H) p.y = pivotY - 0.14 * H;
      const isGroundedMelee = k === 'attack' && (
        d.attackStyle === 'club_overhead' ||
        d.attackStyle === 'shield_bash' ||
        d.attackStyle === 'nimble_stab' ||
        d.attackStyle === 'spider_fang_stab'
      );
      if (isGroundedMelee) {
        const maxLiftY = Math.min(0.08 * H, 0.10);
        const maxSinkY = Math.min(0.10 * H, 0.14);
        if (p.y - pivotY > maxLiftY) p.y = pivotY + maxLiftY;
        if (p.y - pivotY < -maxSinkY) p.y = pivotY - maxSinkY;
        if (r.x > 0.34) r.x = 0.34;
        else if (r.x < -0.34) r.x = -0.34;
        if (r.z > 0.16) r.z = 0.16;
        else if (r.z < -0.16) r.z = -0.16;
      }
      const dz = p.z - pivotZ;
      if (Math.abs(dz) > 0.55 * lungeL) p.z = pivotZ + Math.sign(dz) * 0.55 * lungeL;
    } else if (k === 'sleep' || k === 'death') {
      if (p.y - pivotY < -0.20 * H) p.y = pivotY - 0.20 * H;
    }

    if(d.archetype==='serpentine' && d.rooted===true && joint.pivotLocal) {
      p.x=joint.pivotLocal.x;p.y=joint.pivotLocal.y;p.z=joint.pivotLocal.z;
    }
  }
}

/**
 * W500A: Physically grounded cross-clade attack differentiation layer.
 * Runs only on primary 'attack' clip so fitted presets (heavy/gel/avian/ungulate)
 * and shared AttackStyle fallbacks never collapse distinct biological clades onto
 * identical kinematic trajectories. Never mutates jaw, elbow, knee lower-leg, or
 * non-attack clips, and strictly clamps main-body vertical sink and forward lunge.
 */
export function applyCladeAttackDifferentiation(bones, clade, dna, elapsed, dims, commitFn = null) {
  if (!bones || !bones.length || !clade || !dna) return;
  const w = dna.windup || 0.4;
  const s = dna.strike || 0.19;
  const rec = dna.recovery || 0.48;
  const t = elapsed - w;
  const strike = smooth(t / s);
  const load = smooth(elapsed / w) * (1 - strike);
  const f = strike * (1 - smooth((t - s) / rec));
  if (load <= 1e-6 && f <= 1e-6) return;

  const H = Math.max(0.05, dims?.heightM ?? dna.heightM ?? 1.0);
  const rawL = dims?.lengthM ?? dna.lengthM;
  const L = Math.max(0.05, rawL ?? H);
  const isUprightBiped = dna?.archetype === 'biped' && (H / L > 1.8 || rawL == null);
  const lungeL = isUprightBiped ? Math.max(rawL != null ? L : 0, 0.45 * H) : L;
  // Route upper-body lunge/slam pitch onto torso/chest/spine whenever a non-main upper torso exists,
  // so pelvis carrying the legs never collapses horizontally or lifts off y=0!
  const hasUpperTorso = bones.some(
    (x) => x && !x.isDuplicate && !x.main && (Boolean(x.body) || /^(?:torso|chest|spine)/.test(x.joint?.name || ''))
  );

  for (let i = 0; i < bones.length; i += 1) {
    const b = bones[i];
    if (!b || b.isDuplicate) continue;
    const { joint, role } = b;
    if (!joint || joint.name === 'root') continue;
    const r = joint.rotation;
    const p = joint.position;
    const body = Boolean(b.main);
    const torso = (!body || !hasUpperTorso) && (Boolean(b.body) || /^(?:torso|chest|pelvis|body)$/.test(joint.name));
    const neck = role === 'neck' || role === 'head';
    const tail = role === 'tail' || /^tail_/.test(joint.name);
    const upperLeg = (role === 'leg' || /^leg_/.test(joint.name)) && !b.lower && !joint.name.endsWith('_lower');
    const share = b.share ?? 1;
    const pivotY = joint.pivotLocal?.y ?? 0;
    const pivotZ = joint.pivotLocal?.z ?? 0;
    let touched = false;

    switch (clade) {
      case 'bovid_caprine':
        if (torso) { r.x += (0.26 * load + 0.22 * f) * share; touched = true; }
        if (neck) { r.x += (0.52 * load + 0.20 * f) * share; r.y += (-0.06 * load + 0.06 * f) * share; touched = true; }
        if (tail) { r.y += -0.25 * f; touched = true; }
        if (body) { p.y -= 0.04 * H * load; touched = true; }
        break;
      case 'quadruped':
        if (torso) { r.x += (-0.28 * load + 0.16 * f) * share; r.y += (-0.46 * load + 0.64 * f) * share; touched = true; }
        if (neck) { r.x += (0.18 * load - 0.52 * f) * share; r.y += (0.48 * load - 0.68 * f) * share; touched = true; }
        if (tail) { r.y += 0.50 * load - 0.70 * f; touched = true; }
        if (body) { p.y += 0.05 * H * f - 0.04 * H * load; touched = true; }
        break;
      case 'canid':
        if (torso) { r.x += (0.24 * load - 0.36 * f) * share; r.y += (0.40 * load - 0.54 * f) * share; touched = true; }
        if (neck) { r.x += (-0.36 * load + 0.48 * f) * share; r.y += (-0.44 * load + 0.60 * f) * share; touched = true; }
        if (tail) { r.y += -0.54 * load + 0.72 * f; touched = true; }
        break;
      case 'equine':
        if (torso) { r.x += (-0.42 * load + 0.48 * f) * share; r.y += (0.48 * load - 0.66 * f) * share; touched = true; }
        if (neck) { r.x += (-0.44 * load - 0.20 * f) * share; r.y += (-0.54 * load + 0.42 * f) * share; touched = true; }
        if (tail) { r.y += 0.68 * f; touched = true; }
        if (body) { p.y += 0.09 * H * load - 0.03 * H * f; touched = true; }
        break;
      case 'avian':
        if (torso) { r.x += (-0.20 * load + 0.34 * f) * share; touched = true; }
        if (neck) { r.x += (-0.24 * load + 0.46 * f) * share; touched = true; }
        if (body) { p.y += 0.12 * H * load + 0.06 * H * f; touched = true; }
        break;
      case 'winged_drake':
        if (torso) { r.x += (0.32 * load - 0.44 * f) * share; r.y += (-0.64 * load + 0.86 * f) * share; touched = true; }
        if (neck) { r.x += (-0.42 * load + 0.36 * f) * share; r.y += (0.72 * load - 0.94 * f) * share; touched = true; }
        if (tail) { r.y += -0.82 * load + 1.05 * f; touched = true; }
        if (upperLeg) { r.x = -0.35 * load + 0.45 * f; touched = true; }
        break;
      case 'arachnid':
        if (torso) { r.x += (-0.34 * load + 0.42 * f) * share; r.y += (0.48 * load - 0.62 * f) * share; touched = true; }
        if (neck) { r.x += (-0.34 * load + 0.58 * f) * share; r.y += (-0.48 * load + 0.64 * f) * share; touched = true; }
        if (tail) { r.y += 0.44 * load - 0.56 * f; touched = true; }
        if (body) { p.y += Math.min(0.04, 0.04 * H) * load - Math.min(0.03, 0.03 * H) * f; touched = true; }
        break;
      case 'serpentine_aquatic':
        if (body) {
          p.y = pivotY - 0.06 * H * load + 0.02 * H * f;
          p.z += 0.16 * L * f;
          r.y += 0.64 * load - 0.88 * f;
          touched = true;
        } else if (torso) {
          r.y += (0.56 * load - 0.78 * f) * share;
          touched = true;
        }
        if (neck) { r.y += (-0.56 * load + 0.74 * f) * share; touched = true; }
        if (tail) { r.y += 0.86 * load - 1.16 * f; touched = true; }
        break;
      case 'aquatic':
        if (body) {
          p.y += 0.14 * H * f - 0.05 * H * load;
          r.x += -0.48 * load + 0.64 * f;
          r.y *= 0.2;
          touched = true;
        } else if (torso) {
          r.x += (-0.42 * load + 0.56 * f) * share;
          touched = true;
        }
        if (neck) { r.x += (0.46 * load - 0.60 * f) * share; r.y *= 0.2; touched = true; }
        break;
      case 'brute_colossus':
        if (torso) { r.x += (-0.38 * load + 0.48 * f) * share; r.y += (-0.36 * load + 0.52 * f) * share; touched = true; }
        if (neck) { r.x += (-0.42 * load + 0.52 * f) * share; r.y += (0.30 * load - 0.42 * f) * share; touched = true; }
        if (body) {
          p.y += Math.min(0.03, 0.02 * H) * load - Math.min(0.05, 0.03 * H) * f;
          if (r.x > 0.34) r.x = 0.34;
          else if (r.x < -0.34) r.x = -0.34;
          touched = true;
        }
        break;
      default:
        break;
    }

    if (touched) {
      if (body) {
        if (p.y - pivotY < -0.14 * H) p.y = pivotY - 0.14 * H;
        if (clade === 'brute_colossus' || clade === 'arachnid') {
          const maxLift = Math.min(0.08 * H, 0.09);
          if (p.y - pivotY > maxLift) p.y = pivotY + maxLift;
        }
        const dz = p.z - pivotZ;
        if (Math.abs(dz) > 0.50 * lungeL) p.z = pivotZ + Math.sign(dz) * 0.50 * lungeL;
      }
      if (commitFn) commitFn(joint);
    }
  }
}
