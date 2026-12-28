import { Euler, MathUtils, Quaternion, Vector3 } from 'three';
import { actionKey, actionNames } from '../core/creature_motion/CreatureActions.js';
import { commitJoint, jointLimits } from '../core/creature_motion/JointConstraints.js';

// Unsupported creature anatomy maps to an explicit humanoid substitute; host owns capability checks.
const legacyMappings = {
  attack: 'slash_r',
  special: 'cast',
  dive: 'crouch',
  surface: 'raise_arms',
  bank: 'dodge',
  takeoff: 'raise_arms',
  fly_flap: 'raise_arms',
  fly_glide: 'guard',
  land: 'land',
  attack_bite: 'jab',
  attack_claw_l: 'slash_l',
  attack_claw_r: 'slash_r',
  attack_tail_sweep: 'sweep',
  attack_charge: 'lunge',
  attack_pounce: 'leap',
  attack_wing_gust: 'push',
  attack_breath: 'cast',
  attack_stomp: 'stomp',
  attack_breach_slam: 'slam',
  graze: 'crouch',
  roar: 'raise_arms',
  defense: 'guard',
  block: 'guard',
  flinch: 'hit_flinch',
  hit_react: 'hit_flinch',
  spellcast: 'cast',
  raiseArms: 'raise_arms',
};

const CORE_EXTRA_ACTIONS = [
  // Existing extras
  'guard', 'parry', 'dodge', 'cast', 'crouch', 'turn', 'raise_arms',
  'defense', 'block', 'flinch', 'hit_react', 'spellcast', 'raiseArms',
  // Internal mapped attack keys kept callable directly
  'slash_r', 'slash_l', 'sweep', 'slam', 'jab', 'lunge', 'leap', 'push', 'stomp',
  // Traversal
  'jog', 'sprint', 'crouch_walk', 'jump', 'fall', 'land', 'climb', 'swim', 'mount_ride',
  // Combat & Recovery
  'weapon_draw', 'weapon_sheathe', 'combo_slash_1', 'combo_slash_2', 'combo_slash_3',
  'heavy_cleave', 'shield_block', 'bow_draw', 'bow_release', 'cast_channel',
  'dual_flurry', 'potion_drink', 'knockdown', 'get_up',
  // Life, Craft & Interaction
  'sit_chair', 'sit_ground', 'eat_seated', 'drink_mug', 'read_book', 'sleep_bed',
  'lean_wall', 'smith_hammer', 'cook_stir', 'chop_wood', 'mine_pickaxe', 'fish_cast',
  'harvest_gather', 'sweep_broom', 'carry_crate', 'inspect_clue', 'pick_lock',
  'play_lute', 'open_chest', 'pour_bucket', 'pull_lever',
  // Social & Emotes
  'wave_greet', 'bow_courtesy', 'salute_guard', 'talk_gesture', 'talk_emphatic',
  'laugh_hearty', 'nod_agree', 'shake_head', 'point_direction', 'beckon_follow',
  'cheer_celebrate', 'shrug', 'cower_rain', 'warm_hands_fire',
];

const allActionKeys = [...new Set([...Object.keys(actionNames), ...CORE_EXTRA_ACTIONS])];

export const AVATAR_ACTIONS = Object.freeze(
  Object.fromEntries(allActionKeys.map((key) => [key, legacyMappings[key] ?? key]))
);

export const UPPER_BODY_BONES = Object.freeze([
  'spine', 'chest', 'neck', 'head',
  'upperArm.L', 'forearm.L', 'hand.L',
  'upperArm.R', 'forearm.R', 'hand.R',
]);

function meta(category, facialExpression, allowsUpperOverlay, defaultDurationMs, loop) {
  return Object.freeze({ category, facialExpression, allowsUpperOverlay, defaultDurationMs, loop });
}

const CORE_METADATA = {
  idle: meta('idle', 'neutral', true, 2400, true),
  walk: meta('traversal', 'neutral', true, 1000, true),
  jog: meta('traversal', 'focused', true, 780, true),
  run: meta('traversal', 'focused', true, 620, true),
  sprint: meta('traversal', 'angry', true, 520, true),
  prowl: meta('traversal', 'focused', true, 1200, true),
  crouch: meta('traversal', 'focused', true, 1400, true),
  crouch_walk: meta('traversal', 'focused', true, 1100, true),
  backstep: meta('traversal', 'focused', true, 850, true),
  turn: meta('traversal', 'neutral', true, 900, true),
  jump: meta('traversal', 'surprised', false, 950, false),
  fall: meta('traversal', 'surprised', false, 1200, true),
  land: meta('traversal', 'focused', false, 650, false),
  climb: meta('traversal', 'focused', false, 1200, true),
  swim: meta('traversal', 'focused', false, 1200, true),
  mount_ride: meta('traversal', 'neutral', true, 1400, true),

  guard: meta('combat', 'focused', true, 1400, true),
  shield_block: meta('combat', 'focused', true, 1400, true),
  parry: meta('combat', 'focused', true, 800, false),
  dodge: meta('combat', 'surprised', false, 700, false),
  weapon_draw: meta('combat', 'focused', true, 900, false),
  weapon_sheathe: meta('combat', 'neutral', true, 950, false),
  slash_r: meta('combat', 'angry', true, 1040, false),
  slash_l: meta('combat', 'angry', true, 1040, false),
  sweep: meta('combat', 'angry', true, 1080, false),
  slam: meta('combat', 'angry', false, 1250, false),
  jab: meta('combat', 'focused', true, 780, false),
  lunge: meta('combat', 'angry', false, 950, false),
  leap: meta('combat', 'angry', false, 1000, false),
  push: meta('combat', 'angry', true, 880, false),
  stomp: meta('combat', 'angry', false, 950, false),
  cast: meta('combat', 'focused', true, 1150, false),
  cast_channel: meta('combat', 'focused', true, 1800, true),
  combo_slash_1: meta('combat', 'angry', true, 820, false),
  combo_slash_2: meta('combat', 'angry', true, 820, false),
  combo_slash_3: meta('combat', 'angry', false, 1080, false),
  heavy_cleave: meta('combat', 'angry', false, 1380, false),
  bow_draw: meta('combat', 'focused', true, 1100, true),
  bow_release: meta('combat', 'focused', true, 650, false),
  dual_flurry: meta('combat', 'angry', true, 1200, false),
  potion_drink: meta('combat', 'neutral', true, 1400, false),

  hit_flinch: meta('recovery', 'injured', true, 480, false),
  stagger: meta('recovery', 'injured', false, 900, false),
  knockdown: meta('recovery', 'injured', false, 1400, false),
  get_up: meta('recovery', 'tired', false, 1400, false),
  death: meta('recovery', 'injured', false, 1200, false),
  sleep: meta('life', 'tired', false, 2400, true),

  sit_chair: meta('life', 'neutral', true, 2200, true),
  sit_ground: meta('life', 'neutral', true, 2200, true),
  eat_seated: meta('life', 'happy', true, 1800, true),
  drink_mug: meta('life', 'happy', true, 1500, false),
  read_book: meta('life', 'focused', true, 2400, true),
  sleep_bed: meta('life', 'tired', false, 3000, true),
  lean_wall: meta('life', 'neutral', true, 2400, true),
  smith_hammer: meta('craft', 'focused', true, 1150, true),
  cook_stir: meta('craft', 'neutral', true, 1600, true),
  chop_wood: meta('craft', 'focused', false, 1300, true),
  mine_pickaxe: meta('craft', 'focused', false, 1320, true),
  fish_cast: meta('interaction', 'focused', true, 1850, false),
  harvest_gather: meta('interaction', 'neutral', false, 1500, true),
  sweep_broom: meta('craft', 'neutral', true, 1500, true),
  carry_crate: meta('interaction', 'tired', true, 1600, true),
  inspect_clue: meta('interaction', 'focused', false, 1800, true),
  pick_lock: meta('interaction', 'focused', false, 1600, true),
  play_lute: meta('life', 'happy', true, 1800, true),
  open_chest: meta('interaction', 'surprised', false, 1200, false),
  pour_bucket: meta('interaction', 'focused', true, 1400, false),
  pull_lever: meta('interaction', 'focused', false, 1200, false),

  raise_arms: meta('emote', 'happy', true, 1200, true),
  wave_greet: meta('social', 'happy', true, 1400, false),
  bow_courtesy: meta('social', 'neutral', false, 1500, false),
  salute_guard: meta('social', 'focused', true, 1100, false),
  talk_gesture: meta('social', 'talking', true, 1800, true),
  talk_emphatic: meta('social', 'talking', true, 1800, true),
  laugh_hearty: meta('emote', 'happy', true, 1600, true),
  nod_agree: meta('social', 'happy', true, 1000, false),
  shake_head: meta('social', 'neutral', true, 1050, false),
  point_direction: meta('social', 'focused', true, 1200, false),
  beckon_follow: meta('social', 'talking', true, 1300, false),
  cheer_celebrate: meta('emote', 'happy', true, 1450, true),
  shrug: meta('social', 'surprised', true, 1150, false),
  cower_rain: meta('emote', 'tired', true, 1600, true),
  warm_hands_fire: meta('life', 'neutral', true, 1800, true),
};

export const HUMANOID_ACTION_METADATA = Object.freeze(
  Object.fromEntries(
    allActionKeys.map((key) => {
      const resolved = AVATAR_ACTIONS[key];
      const info = CORE_METADATA[key] ?? CORE_METADATA[resolved] ?? meta('idle', 'neutral', true, 1400, false);
      return [key, info];
    })
  )
);

const limits = new Map();
const identity = new Quaternion();
const sides = ['L', 'R'];
const { sin, cos, abs, max, min, PI, exp } = Math;
const { clamp, smoothstep } = MathUtils;
const TAU = PI * 2;
const UPPER_SET = new Set(UPPER_BODY_BONES);

const tmpQuatA = new Quaternion();
const tmpQuatB = new Quaternion();
const tmpEuler = new Euler();
const tmpPosA = new Vector3();

function limitFor(id) {
  if (!limits.has(id)) {
    const role = id.split('.')[0];
    const range = role === 'upperArm' ? [-2.95, 1.2]
      : role === 'forearm' ? [-2.26, 0]
      : role === 'shin' ? [0, 2.09]
      : null;
    limits.set(id, jointLimits(role, id === 'pelvis', range ? { rx: range } : {}));
  }
  return limits.get(id);
}

function readRigMetrics(avatar) {
  if (avatar.rigMetrics) return avatar.rigMetrics;
  const legLength = avatar.bodyProfile?.legLength ?? 0.85;
  const thighLength = abs(avatar.bindPose?.['shin.L']?.position?.y ?? legLength * 0.5);
  const shinLength = abs(avatar.bindPose?.['foot.L']?.position?.y ?? legLength * 0.44);
  const hipHalfSpan = abs(avatar.bindPose?.['thigh.R']?.position?.x ?? 0.12);
  return {
    thighLength,
    shinLength,
    fullLegLength: thighLength + shinLength,
    footSoleOffset: max(0.01, legLength - thighLength - shinLength),
    hipHalfSpan,
  };
}

function wrap01(v) {
  const r = v % 1;
  return r < 0 ? r + 1 : r;
}

function bell(u, start, peak, end) {
  return smoothstep(u, start, peak) * (1 - smoothstep(u, peak, end));
}

function groundPelvis(b, m, extraOffsetY = 0) {
  const tL = b['thigh.L'].rotation;
  const sL = b['shin.L'].rotation;
  const tR = b['thigh.R'].rotation;
  const sR = b['shin.R'].rotation;
  const pRz = b.pelvis.rotation.z;
  const hipSpan = m.hipHalfSpan ?? 0.12;
  const hipDropL = hipSpan * sin(pRz);
  const hipDropR = -hipSpan * sin(pRz);
  const cosRz = cos(pRz);
  const dropL = (m.thighLength * cos(tL.x) * cos(tL.z) + m.shinLength * cos(tL.x + sL.x) * cos(tL.z)) * cosRz + hipDropL;
  const dropR = (m.thighLength * cos(tR.x) * cos(tR.z) + m.shinLength * cos(tR.x + sR.x) * cos(tR.z)) * cosRz + hipDropR;
  const lowestDrop = max(dropL, dropR);
  const groundDrop = m.fullLegLength - lowestDrop;
  b.pelvis.position.y -= groundDrop;
  b.pelvis.position.y += extraOffsetY;
}

function setFlatFoot(b, side, ankleOffset = 0) {
  b['foot.' + side].rotation.x = -b['thigh.' + side].rotation.x - b['shin.' + side].rotation.x + ankleOffset;
}

/**
 * 3-phase human gait kinematics (loading response -> mid-stance -> toe-off -> swing knee peak).
 * u in [0, 1): 0.00 = heel-strike, 0.00..0.60 = stance, 0.60..1.00 = swing.
 */
function sampleLegPhase(u, hipFlex, hipExt, loadKnee, stanceKnee, swingKnee) {
  let thighX;
  let kneeX;
  let ankleOffset;
  if (u < 0.6) {
    const s = u / 0.6;
    // Linear-ish sweep from forward (-hipFlex) to rear (+hipExt) during stance
    thighX = -hipFlex + (hipFlex + hipExt) * smoothstep(s, 0, 1) * 0.45 + (hipFlex + hipExt) * s * 0.55;
    // Double-peak knee: peak #1 loading response around u=0.14, softer mid-stance at u=0.35, ramp to toe-off
    const loading = bell(u, 0.0, 0.14, 0.34) * loadKnee;
    const preSwing = smoothstep(u, 0.36, 0.6) * (swingKnee * 0.42);
    kneeX = stanceKnee + loading + preSwing;
    // Heel-strike dorsiflexion -> flat mid-stance -> toe-off plantarflexion
    const heelStrike = (1 - smoothstep(u, 0.0, 0.14)) * -0.18;
    const toeOff = smoothstep(u, 0.42, 0.6) * 0.34;
    ankleOffset = heelStrike + toeOff;
  } else {
    const w = (u - 0.6) / 0.4;
    const e = smoothstep(w, 0, 1);
    thighX = hipExt - (hipFlex + hipExt) * e - 0.04 * sin(PI * w);
    // Peak #2 swing clearance knee flexion peaking around w=0.45 (u=0.78)
    const swingPeak = sin(PI * Math.pow(w, 0.85));
    kneeX = stanceKnee + (swingKnee * 0.42) * (1 - w) + swingPeak * (swingKnee * 0.68);
    // Toe-off releases to slight dorsiflexion ready for next heel-strike
    ankleOffset = 0.34 * (1 - smoothstep(w, 0.0, 0.35)) - 0.14 * smoothstep(w, 0.55, 1.0);
  }
  return { thighX, kneeX, ankleOffset };
}

function applyGaitCycle(b, m, mode, t, pace, aimYaw, aimPitch) {
  const reverse = mode === 'backstep';
  const cfg = {
    walk:        { omega: 6.2,  hipFlex: 0.44, hipExt: 0.36, loadKnee: 0.18, stanceKnee: 0.04, swingKnee: 0.88, armAmp: 0.44, armBase: -0.06, elbowBase: -0.26, elbowAmp: 0.22, lean: 0.05, crouch: 0.0,  sway: 0.018, roll: 0.032, yaw: 0.08, bounce: 0.018, flight: 0.0  },
    prowl:       { omega: 4.8,  hipFlex: 0.46, hipExt: 0.30, loadKnee: 0.24, stanceKnee: 0.36, swingKnee: 0.96, armAmp: 0.32, armBase: -0.34, elbowBase: -0.68, elbowAmp: 0.18, lean: 0.22, crouch: 0.48, sway: 0.022, roll: 0.025, yaw: 0.06, bounce: 0.008, flight: 0.0  },
    crouch_walk: { omega: 5.4,  hipFlex: 0.48, hipExt: 0.26, loadKnee: 0.22, stanceKnee: 0.52, swingKnee: 1.04, armAmp: 0.28, armBase: -0.40, elbowBase: -0.82, elbowAmp: 0.16, lean: 0.28, crouch: 0.72, sway: 0.024, roll: 0.024, yaw: 0.05, bounce: 0.008, flight: 0.0  },
    backstep:    { omega: 6.6,  hipFlex: 0.34, hipExt: 0.38, loadKnee: 0.18, stanceKnee: 0.16, swingKnee: 0.74, armAmp: 0.30, armBase: -0.42, elbowBase: -0.92, elbowAmp: 0.14, lean: 0.14, crouch: 0.20, sway: 0.014, roll: 0.020, yaw: 0.06, bounce: 0.010, flight: 0.0  },
    jog:         { omega: 8.6,  hipFlex: 0.62, hipExt: 0.50, loadKnee: 0.26, stanceKnee: 0.10, swingKnee: 1.32, armAmp: 0.62, armBase: -0.18, elbowBase: -1.16, elbowAmp: 0.26, lean: 0.13, crouch: 0.05, sway: 0.020, roll: 0.042, yaw: 0.11, bounce: 0.032, flight: 0.025 },
    run:         { omega: 10.5, hipFlex: 0.76, hipExt: 0.60, loadKnee: 0.28, stanceKnee: 0.12, swingKnee: 1.60, armAmp: 0.80, armBase: -0.22, elbowBase: -1.36, elbowAmp: 0.30, lean: 0.19, crouch: 0.08, sway: 0.022, roll: 0.050, yaw: 0.14, bounce: 0.040, flight: 0.045 },
    sprint:      { omega: 12.6, hipFlex: 0.94, hipExt: 0.72, loadKnee: 0.28, stanceKnee: 0.14, swingKnee: 1.86, armAmp: 0.98, armBase: -0.26, elbowBase: -1.58, elbowAmp: 0.32, lean: 0.28, crouch: 0.10, sway: 0.024, roll: 0.062, yaw: 0.17, bounce: 0.048, flight: 0.065 },
  }[mode];

  const defaultPace = mode === 'sprint' ? 6.6 : mode === 'run' ? 4.8 : mode === 'jog' ? 3.1 : 1.6;
  const paceScale = clamp(pace / Math.max(0.5, defaultPace), 0.35, 1.35);
  const beat = (reverse ? -1 : 1) * t * cfg.omega;
  const cycle01 = wrap01(beat / TAU);

  const pelvis = b.pelvis;
  const phaseWave = sin(beat);
  pelvis.position.x += cfg.sway * phaseWave * paceScale;
  pelvis.rotation.z = -cfg.roll * phaseWave * paceScale;
  pelvis.rotation.y = cfg.yaw * phaseWave * paceScale;

  b.spine.rotation.x = cfg.lean * 0.45 + 0.08 * cfg.crouch;
  b.spine.rotation.y = -cfg.yaw * 0.52 * phaseWave * paceScale + aimYaw * 0.10;
  b.chest.rotation.x = cfg.lean * 0.55 + 0.02 * sin(beat * 2) + 0.09 * cfg.crouch;
  b.chest.rotation.y = -cfg.yaw * 0.92 * phaseWave * paceScale + aimYaw * 0.22;
  b.neck.rotation.set(-0.32 * aimPitch - cfg.lean * 0.28, 0.30 * aimYaw + cfg.yaw * 0.25 * phaseWave, 0);
  b.head.rotation.set(-0.50 * aimPitch - cfg.lean * 0.42, 0.46 * aimYaw + cfg.yaw * 0.15 * phaseWave, 0);

  for (const side of sides) {
    const s = side === 'L' ? -1 : 1;
    const u = wrap01(cycle01 + (side === 'L' ? 0 : 0.5));
    const leg = sampleLegPhase(
      u,
      cfg.hipFlex * paceScale,
      cfg.hipExt * paceScale,
      cfg.loadKnee,
      cfg.stanceKnee,
      cfg.swingKnee
    );
    b['thigh.' + side].rotation.x = leg.thighX - 0.34 * cfg.crouch;
    b['thigh.' + side].rotation.z = s * (0.025 + 0.045 * cfg.crouch);
    b['shin.' + side].rotation.x = max(0, leg.kneeX + 0.62 * cfg.crouch);
    setFlatFoot(b, side, leg.ankleOffset);

    // Opposite arm swings forward (-rx) when leg swings forward (-rx)
    const armPhase = sin(beat + (side === 'L' ? PI : 0));
    const arm = b['upperArm.' + side].rotation;
    const elbow = b['forearm.' + side].rotation;
    arm.x = cfg.armBase + cfg.armAmp * paceScale * armPhase;
    arm.z = s * (0.10 + 0.05 * abs(armPhase));
    elbow.x = min(0, cfg.elbowBase - cfg.elbowAmp * max(0, -armPhase));
  }

  const flightLift = cfg.flight > 0 ? max(0, abs(cos(beat)) - 0.65) * cfg.flight * paceScale : 0;
  const strideBob = cfg.bounce * (0.5 - 0.5 * cos(beat * 2)) * paceScale;
  groundPelvis(b, m, flightLift + strideBob * 0.4);
}

function resetToBind(b, bindPose) {
  for (const [id, node] of b) {
    if (id === 'root') continue;
    node.position.copy(bindPose[id].position);
    node.quaternion.copy(bindPose[id].quaternion);
    node.rotation.setFromQuaternion(node.quaternion, node.rotation.order || 'XYZ');
  }
}

function commitAndSyncAvatar(b, bindPose) {
  for (const [id, node] of b) {
    if (id === 'root') continue;
    commitJoint({
      rotation: node.rotation,
      position: node.position,
      pivotLocal: bindPose[id].position,
      main: id === 'pelvis',
      limits: limitFor(id),
    });
    node.quaternion.setFromEuler(node.rotation);
  }
  for (const side of sides) {
    const sh = b['shoulder.' + side];
    sh.quaternion.slerpQuaternions(identity, b['upperArm.' + side].quaternion, 0.45);
    sh.rotation.setFromQuaternion(sh.quaternion, sh.rotation.order || 'XYZ');
  }
}

function applyIdleMotion(b, m, t, aimYaw, aimPitch) {
  const breath = sin(t * 1.85);
  const shift = sin(t * 0.78);
  const glance = sin(t * 0.62);

  b.pelvis.position.x += 0.014 * shift;
  b.pelvis.rotation.z = -0.026 * shift;
  b.pelvis.rotation.y = 0.024 * sin(t * 0.52);

  b.spine.rotation.x = 0.010 * breath;
  b.spine.rotation.z = 0.014 * shift;
  b.chest.rotation.x = -0.022 * breath + 0.015;
  b.chest.rotation.y = 0.032 * glance + aimYaw * 0.18;
  b.chest.rotation.z = 0.014 * shift;

  b.neck.rotation.set(-0.34 * aimPitch + 0.014 * breath, 0.30 * aimYaw + 0.052 * glance, -0.012 * shift);
  b.head.rotation.set(-0.52 * aimPitch + 0.026 * sin(t * 1.05), 0.48 * aimYaw + 0.072 * sin(t * 0.62 + 0.4), -0.018 * shift);

  for (const side of sides) {
    const s = side === 'L' ? -1 : 1;
    // Subtle relaxed asymmetric stance shift keeping knees softly unlocked
    b['thigh.' + side].rotation.x = side === 'L' ? -0.025 + 0.012 * shift : 0.015 - 0.012 * shift;
    b['thigh.' + side].rotation.z = s * (0.045 - 0.012 * shift);
    b['shin.' + side].rotation.x = side === 'L' ? max(0, 0.055 + 0.018 * shift) : max(0, 0.035 - 0.018 * shift);
    setFlatFoot(b, side);

    b['upperArm.' + side].rotation.x = -0.08 - 0.022 * breath + s * 0.015 * shift;
    b['upperArm.' + side].rotation.z = s * (0.12 + 0.018 * breath);
    b['forearm.' + side].rotation.x = -0.24 - 0.03 * breath;
  }
  groundPelvis(b, m);
}

function evaluatePoseIntoBones(avatar, {
  clip = 'idle', elapsedMs = 0, speed, aimYaw = 0, aimPitch = 0,
} = {}) {
  const key = actionKey(clip);
  if (!Object.hasOwn(AVATAR_ACTIONS, key)) throw new RangeError('Unknown avatar action: ' + clip);
  const motion = AVATAR_ACTIONS[key];
  const { bones: b, bindPose } = avatar;
  const m = readRigMetrics(avatar);
  const t = max(0, elapsedMs / 1000);
  const isGait = motion === 'walk' || motion === 'jog' || motion === 'run' ||
    motion === 'sprint' || motion === 'prowl' || motion === 'crouch_walk' || motion === 'backstep';
  const defaultPace = motion === 'sprint' ? 6.6 : motion === 'run' ? 4.8 : motion === 'jog' ? 3.1 : isGait ? 1.6 : 0;
  const pace = speed ?? defaultPace;
  if (![t, pace, aimYaw, aimPitch].every(Number.isFinite)) throw new TypeError('Invalid pose');

  resetToBind(b, bindPose);

  // Neutral hand palm cant for safe +Y handles across combat/craft/idle
  for (const side of sides) {
    b['hand.' + side].rotation.x = 1.15;
  }

  if (isGait) {
    applyGaitCycle(b, m, motion, t, pace, aimYaw, aimPitch);
    commitAndSyncAvatar(b, bindPose);
    return { key, motion, pace };
  }

  // Common envelopes for non-gait poses
  const load = smoothstep(t, 0, 0.32) * (1 - smoothstep(t, 0.32, 0.5));
  const strike = smoothstep(t, 0.32, 0.5) * (1 - smoothstep(t, 0.5, 1.04));
  const pulse = load + strike;
  const p = b.pelvis;
  const sp = b.spine.rotation;
  const ch = b.chest.rotation;
  const nk = b.neck.rotation;
  const hd = b.head.rotation;
  const aL = b['upperArm.L'].rotation;
  const eL = b['forearm.L'].rotation;
  const hL = b['hand.L'].rotation;
  const aR = b['upperArm.R'].rotation;
  const eR = b['forearm.R'].rotation;
  const hR = b['hand.R'].rotation;
  const tL = b['thigh.L'].rotation;
  const kL = b['shin.L'].rotation;
  const tR = b['thigh.R'].rotation;
  const kR = b['shin.R'].rotation;

  const setIdleBase = () => applyIdleMotion(b, m, t, aimYaw, aimPitch);

  const setAthleticStance = (crouch = 0.25, leadLeft = true, width = 0.12) => {
    const f = leadLeft ? -1 : 1;
    tL.x = -0.32 * crouch + f * 0.20;
    tR.x = -0.32 * crouch - f * 0.20;
    tL.z = -width;
    tR.z = width;
    kL.x = max(0, 0.54 * crouch + (leadLeft ? 0.14 : 0.04));
    kR.x = max(0, 0.54 * crouch + (leadLeft ? 0.04 : 0.14));
    setFlatFoot(b, 'L');
    setFlatFoot(b, 'R');
    sp.x = 0.12 * crouch;
    ch.x = 0.10 * crouch;
    nk.set(-0.28 * aimPitch, 0.24 * aimYaw, 0);
    hd.set(-0.42 * aimPitch, 0.40 * aimYaw, 0);
  };

  let useGroundPelvis = true;
  let extraPelvisY = 0;

  switch (motion) {
    case 'idle':
      setIdleBase();
      useGroundPelvis = false;
      break;

    case 'crouch': {
      const c = 1;
      p.rotation.y = 0.04 * sin(t * 1.2);
      sp.x = 0.17 * c;
      ch.x = 0.18 * c + 0.015 * sin(t * 2.5);
      nk.set(-0.35 * aimPitch, 0.32 * aimYaw, 0);
      hd.set(-0.55 * aimPitch - 0.15 * c, 0.5 * aimYaw, 0);
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['thigh.' + side].rotation.x = -0.95 * c;
        b['thigh.' + side].rotation.z = s * 0.10;
        b['shin.' + side].rotation.x = 1.9 * c;
        setFlatFoot(b, side);
        b['upperArm.' + side].rotation.set(-0.62, 0, s * 0.14);
        b['forearm.' + side].rotation.x = -0.58;
      }
      break;
    }

    case 'sleep': {
      const breath = sin(t * 1.4);
      sp.x = 0.16;
      ch.x = 0.18 + 0.025 * breath;
      nk.set(0.30, 0.12, 0.08);
      hd.set(0.24, 0.14, 0.12);
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['thigh.' + side].rotation.x = -0.92;
        b['thigh.' + side].rotation.z = s * 0.14;
        b['shin.' + side].rotation.x = 1.85;
        setFlatFoot(b, side);
        b['upperArm.' + side].rotation.set(-0.68, -s * 0.25, s * 0.12);
        b['forearm.' + side].rotation.x = -1.05;
      }
      break;
    }

    case 'turn':
      setIdleBase();
      p.rotation.y = aimYaw || 1.24 * sin(2 * t);
      break;

    case 'raise_arms': {
      setIdleBase();
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['upperArm.' + side].rotation.set(-2.78, 0, s * 0.26);
        b['forearm.' + side].rotation.x = -0.18;
      }
      break;
    }

    case 'guard':
    case 'parry': {
      setAthleticStance(0.36, true, 0.10);
      const parryBoost = motion === 'parry' ? pulse : 0;
      p.rotation.y = -0.22 + 0.35 * parryBoost;
      ch.y = 0.24 - 0.30 * parryBoost;
      aL.set(-0.88 - 0.56 * parryBoost, 0.36, -0.24);
      eL.x = -1.32 - 0.22 * parryBoost;
      aR.set(-0.78 - 0.44 * parryBoost, -0.32, 0.24);
      eR.x = -1.16 - 0.18 * parryBoost;
      break;
    }

    case 'shield_block': {
      setAthleticStance(0.55, true, 0.14);
      const brace = 0.03 * sin(t * 3.0);
      p.rotation.y = -0.22;
      sp.x = 0.16;
      ch.x = 0.14 + brace;
      ch.y = 0.18;
      nk.set(0.10, 0.12, 0);
      hd.set(0.06, 0.14, 0);
      // Left shield arm braced squarely across front of chest/chin
      aL.set(-1.16, 0.86, 0.08);
      eL.x = -1.62;
      hL.set(0.95, 0.25, 0);
      // Right weapon tucked ready behind hip/ribs
      aR.set(-0.22, -0.22, 0.30);
      eR.x = -1.08;
      break;
    }

    case 'dodge': {
      const c = pulse * 0.72;
      p.position.x += 0.28 * pulse;
      p.rotation.z = -0.34 * pulse;
      sp.x = 0.18 * c;
      ch.x = 0.20 * c;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['thigh.' + side].rotation.x = -0.88 * c + s * 0.14 * pulse;
        b['thigh.' + side].rotation.z = s * 0.18 * pulse;
        b['shin.' + side].rotation.x = max(0, 1.66 * c);
        setFlatFoot(b, side);
        b['upperArm.' + side].rotation.set(-0.62 - 0.28 * pulse, 0, s * (0.28 + 0.22 * pulse));
        b['forearm.' + side].rotation.x = -0.96;
      }
      break;
    }

    case 'slash_r':
    case 'slash_l':
    case 'sweep':
    case 'slam': {
      setAthleticStance(0.32, motion !== 'slash_l', 0.12);
      const isLeft = motion === 'slash_l';
      const s = isLeft ? -1 : 1;
      const mult = motion === 'sweep' ? 1.5 : 1;
      p.rotation.y = s * (0.36 * load - 0.57 * strike) * mult;
      sp.y = s * (0.16 * load - 0.20 * strike);
      ch.y = s * (0.18 * load - 0.22 * strike);
      if (isLeft || motion === 'slam') {
        aL.x = -0.22 - (motion === 'slam' ? 2.48 : 1.68) * load - 1.06 * strike;
        aL.y = -(0.83 * load - 0.66 * strike);
        aL.z = -0.24 - 0.20 * load;
        eL.x = -0.28 - 1.02 * load;
      } else {
        aL.set(-0.55 + 0.25 * strike, 0.22, -0.34);
        eL.x = -0.88;
      }
      if (!isLeft || motion === 'slam') {
        aR.x = -0.22 - (motion === 'slam' ? 2.48 : 1.68) * load - 1.06 * strike;
        aR.y = 0.83 * load - 0.66 * strike;
        aR.z = 0.24 + 0.20 * load;
        eR.x = -0.28 - 1.02 * load;
      } else {
        aR.set(-0.55 + 0.25 * strike, -0.22, 0.34);
        eR.x = -0.88;
      }
      break;
    }

    case 'cast':
    case 'push': {
      setAthleticStance(0.28, true, 0.10);
      sp.x = 0.10 * strike - 0.08 * load;
      ch.x = 0.12 * strike - 0.10 * load;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['upperArm.' + side].rotation.set(
          -0.24 - (motion === 'cast' ? 1.88 : 0.62) * load - 1.32 * strike,
          -s * 0.18 * strike,
          s * (0.14 + 0.42 * load)
        );
        b['forearm.' + side].rotation.x = -0.28 - 0.96 * load;
      }
      break;
    }

    case 'jab':
    case 'lunge':
    case 'leap': {
      setAthleticStance(0.32, true, 0.12);
      tL.x -= 0.38 * strike;
      tR.x += 0.38 * strike;
      kL.x = max(0, kL.x + 0.22 * strike);
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      aR.set(-0.42 + 0.38 * load - 1.35 * strike, -0.22 * strike, 0.20);
      eR.x = -0.25 - 0.85 * load - 0.08 * strike;
      aL.set(-0.78, 0.28, -0.26);
      eL.x = -1.25;
      p.rotation.y = 0.28 * load - 0.34 * strike;
      if (motion === 'lunge') p.position.z += 0.36 * strike - 0.12 * load;
      if (motion === 'leap') extraPelvisY = 0.28 * strike;
      break;
    }

    case 'stomp': {
      setIdleBase();
      tR.x = -1.18 * load + 0.18 * strike;
      kR.x = max(0, 1.15 * load + 0.15 * strike);
      setFlatFoot(b, 'R');
      aL.set(-0.62, 0, -0.35);
      eL.x = -0.82;
      aR.set(-0.55, 0, 0.35);
      eR.x = -0.78;
      break;
    }

    case 'hit_flinch': {
      const f = sin(PI * clamp(t / 0.42, 0, 1));
      setAthleticStance(0.28 * f, true, 0.12);
      p.rotation.x = -0.38 * f;
      sp.x = -0.18 * f;
      ch.x = -0.18 * f;
      hd.x = -0.26 * f;
      aL.set(-0.65 * f - 0.14, 0, -0.45 * f - 0.12);
      eL.x = -0.85 * f - 0.24;
      aR.set(-0.55 * f - 0.14, 0, 0.45 * f + 0.12);
      eR.x = -0.72 * f - 0.24;
      break;
    }

    case 'stagger': {
      const w = sin(10 * t) * exp(-2 * t);
      const env = abs(w);
      setAthleticStance(0.32 * env, true, 0.16);
      p.rotation.z = 0.46 * w;
      p.position.z -= 0.12 * env;
      sp.z = -0.14 * w;
      ch.x = 0.16 * env;
      aL.set(-0.55 * env, 0, -0.58 * env - 0.14);
      eL.x = -0.68 * env - 0.2;
      aR.set(-0.48 * env, 0, 0.58 * env + 0.14);
      eR.x = -0.68 * env - 0.2;
      break;
    }

    case 'death': {
      const d = smoothstep(t, 0, 0.86);
      p.rotation.z = 1.51 * d;
      p.position.y *= 1 - 0.72 * d;
      tL.x = -0.28 * d;
      kL.x = 0.58 * d;
      tR.x = 0.18 * d;
      kR.x = 0.42 * d;
      aL.set(-0.45 * d, 0, -0.62 * d);
      eL.x = -0.48 * d;
      aR.set(-0.32 * d, 0, 0.72 * d);
      eR.x = -0.36 * d;
      nk.x = 0.24 * d;
      useGroundPelvis = false;
      break;
    }

    // ---- NEW TRAVERSAL ----
    case 'jump': {
      const u = clamp(t / 0.95, 0, 1);
      const squat = bell(u, 0.0, 0.18, 0.34);
      const launch = smoothstep(u, 0.24, 0.46) * (1 - smoothstep(u, 0.55, 0.92));
      const tuck = smoothstep(u, 0.36, 0.62) * (1 - smoothstep(u, 0.78, 1.0));
      p.rotation.x = 0.16 * squat - 0.12 * launch;
      sp.x = 0.20 * squat - 0.10 * launch;
      ch.x = 0.14 * squat - 0.08 * launch;
      tL.x = -0.82 * squat - 0.65 * tuck;
      kL.x = max(0, 1.48 * squat + 1.18 * tuck);
      tR.x = -0.82 * squat - 0.35 * tuck + 0.20 * launch * (1 - tuck);
      kR.x = max(0, 1.48 * squat + 0.85 * tuck);
      setFlatFoot(b, 'L', 0.28 * launch);
      setFlatFoot(b, 'R', 0.28 * launch);
      aL.set(-0.45 + 0.68 * squat - 1.95 * launch, 0, -0.22 - 0.26 * tuck);
      aR.set(-0.45 + 0.68 * squat - 1.85 * launch, 0, 0.22 + 0.26 * tuck);
      eL.x = -0.58 - 0.48 * launch;
      eR.x = -0.58 - 0.48 * launch;
      extraPelvisY = 0.48 * sin(PI * clamp((u - 0.24) / 0.72, 0, 1));
      break;
    }

    case 'fall': {
      const flail = sin(t * 7.5);
      p.rotation.x = -0.14 + 0.05 * flail;
      sp.x = -0.08;
      ch.x = -0.12;
      hd.x = 0.24;
      tL.x = -0.42 + 0.12 * flail;
      kL.x = 0.78 + 0.14 * flail;
      tR.x = -0.20 - 0.12 * flail;
      kR.x = 0.56 - 0.14 * flail;
      setFlatFoot(b, 'L', 0.25);
      setFlatFoot(b, 'R', 0.25);
      aL.set(-1.35 + 0.24 * flail, 0, -0.68 - 0.12 * flail);
      aR.set(-1.25 - 0.24 * flail, 0, 0.68 + 0.12 * flail);
      eL.x = -0.78;
      eR.x = -0.82;
      extraPelvisY = 0.34;
      break;
    }

    case 'land': {
      const u = clamp(t / 0.65, 0, 1);
      const impact = bell(u, 0.0, 0.26, 0.92);
      p.rotation.x = 0.20 * impact;
      sp.x = 0.22 * impact;
      ch.x = 0.20 * impact;
      hd.x = -0.18 * impact;
      tL.x = -0.96 * impact;
      tR.x = -0.82 * impact;
      tL.z = -0.12 * impact;
      tR.z = 0.12 * impact;
      kL.x = max(0, 1.72 * impact);
      kR.x = max(0, 1.56 * impact);
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      aL.set(-0.62 * impact - 0.14, 0, -0.35 * impact - 0.12);
      aR.set(-0.48 * impact - 0.14, 0, 0.35 * impact + 0.12);
      eL.x = -0.96 * impact - 0.24;
      eR.x = -0.88 * impact - 0.24;
      break;
    }

    case 'climb': {
      const w = t * 4.4;
      const sWave = sin(w);
      p.rotation.x = 0.12;
      p.rotation.y = 0.14 * sWave;
      sp.x = 0.08;
      ch.y = -0.16 * sWave;
      hd.x = -0.26;
      // Alternating high reach & knee drive
      aL.set(-1.95 - 0.62 * max(0, sWave) + 0.72 * max(0, -sWave), 0, -0.22);
      eL.x = -0.35 - 1.05 * max(0, -sWave);
      aR.set(-1.95 - 0.62 * max(0, -sWave) + 0.72 * max(0, sWave), 0, 0.22);
      eR.x = -0.35 - 1.05 * max(0, sWave);
      tL.x = -0.68 - 0.56 * max(0, -sWave);
      kL.x = max(0, 1.18 + 0.55 * max(0, -sWave));
      tR.x = -0.68 - 0.56 * max(0, sWave);
      kR.x = max(0, 1.18 + 0.55 * max(0, sWave));
      tL.z = -0.10;
      tR.z = 0.10;
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      extraPelvisY = 0.12 + 0.04 * abs(sWave);
      break;
    }

    case 'swim': {
      const w = t * 5.2;
      const roll = sin(w);
      p.rotation.x = 1.08;
      p.rotation.z = 0.22 * roll;
      sp.x = -0.12;
      ch.x = -0.18;
      ch.y = -0.18 * roll;
      nk.x = -0.30;
      hd.x = -0.32;
      aL.set(-1.55 + 1.15 * sin(w), 0, -0.28 - 0.34 * max(0, cos(w)));
      eL.x = -0.22 - 0.85 * max(0, cos(w));
      aR.set(-1.55 + 1.15 * sin(w + PI), 0, 0.28 + 0.34 * max(0, -cos(w)));
      eR.x = -0.22 - 0.85 * max(0, -cos(w));
      // Flutter kick
      tL.x = 0.24 * sin(w * 2.5);
      kL.x = max(0, 0.28 + 0.26 * cos(w * 2.5));
      tR.x = -0.24 * sin(w * 2.5);
      kR.x = max(0, 0.28 - 0.26 * cos(w * 2.5));
      b['foot.L'].rotation.x = 0.55;
      b['foot.R'].rotation.x = 0.55;
      p.position.y = avatar.bindPose.pelvis.position.y * 0.92;
      useGroundPelvis = false;
      break;
    }

    case 'mount_ride': {
      const bounce = sin(t * 7.6);
      p.position.y = avatar.bindPose.pelvis.position.y * 0.96 + 0.03 * bounce;
      p.rotation.x = 0.08 + 0.04 * bounce;
      sp.x = -0.04 - 0.03 * bounce;
      ch.x = 0.04;
      hd.x = -0.06;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['thigh.' + side].rotation.set(-0.92, s * 0.16, s * 0.44);
        b['shin.' + side].rotation.x = 1.24;
        setFlatFoot(b, side, -0.14);
        b['upperArm.' + side].rotation.set(-0.76 - 0.04 * bounce, -s * 0.16, s * 0.18);
        b['forearm.' + side].rotation.x = -1.04;
      }
      useGroundPelvis = false;
      break;
    }

    // ---- NEW COMBAT & RECOVERY ----
    case 'weapon_draw': {
      const u = clamp(t / 0.90, 0, 1);
      const reach = bell(u, 0.0, 0.34, 0.68);
      const ready = smoothstep(u, 0.55, 0.95);
      setAthleticStance(0.24 * ready + 0.15 * reach, true, 0.10);
      p.rotation.y = 0.24 * reach - 0.18 * ready;
      ch.y = 0.18 * reach - 0.14 * ready;
      // Right hand crosses to left hip hilt then sweeps out to ready guard
      aR.set(-0.95 * reach - 0.88 * ready, -0.78 * reach + 0.22 * ready, 0.20 * ready - 0.32 * reach);
      eR.x = -1.25 * reach - 0.92 * ready - 0.22 * (1 - reach - ready);
      aL.set(-0.45 * reach - 0.72 * ready, 0.30 * ready, -0.22);
      eL.x = -0.92 * reach - 1.15 * ready - 0.22 * (1 - reach - ready);
      break;
    }

    case 'weapon_sheathe': {
      const u = clamp(t / 0.95, 0, 1);
      const lift = bell(u, 0.0, 0.32, 0.62);
      const tuck = bell(u, 0.40, 0.72, 1.0);
      setIdleBase();
      ch.y = -0.14 * lift + 0.18 * tuck;
      aR.set(-1.35 * lift - 0.78 * tuck - 0.10, -0.72 * tuck, 0.34 * lift - 0.28 * tuck + 0.12);
      eR.x = -0.82 * lift - 1.24 * tuck - 0.24;
      aL.set(-0.48 * tuck - 0.10, 0.22 * tuck, -0.18);
      eL.x = -0.76 * tuck - 0.24;
      break;
    }

    case 'combo_slash_1': {
      // Diagonal forehand cleave (high right -> low left)
      const u = clamp(t / 0.82, 0, 1);
      const w = bell(u, 0.0, 0.28, 0.50);
      const s = smoothstep(u, 0.28, 0.52) * (1 - smoothstep(u, 0.62, 1.0));
      setAthleticStance(0.38 * (w + s) + 0.18, true, 0.14);
      p.rotation.y = 0.36 * w - 0.40 * s;
      p.position.z += 0.20 * s - 0.06 * w;
      sp.y = 0.16 * w - 0.16 * s;
      ch.y = 0.18 * w - 0.18 * s;
      ch.x = 0.14 * s - 0.08 * w;
      hd.y = -0.14 * w + 0.28 * s;
      aR.set(-2.12 * w - 1.02 * s - 0.2, -0.52 * w - 0.78 * s, 0.42 * w - 0.18 * s + 0.14);
      eR.x = -1.16 * w - 0.42 * s - 0.2;
      aL.set(-0.48 - 0.24 * s, 0.32, -0.22);
      eL.x = -1.24;
      break;
    }

    case 'combo_slash_2': {
      // Reverse backhand slash (low left -> high right)
      const u = clamp(t / 0.82, 0, 1);
      const w = bell(u, 0.0, 0.26, 0.48);
      const s = smoothstep(u, 0.26, 0.52) * (1 - smoothstep(u, 0.64, 1.0));
      setAthleticStance(0.36 * (w + s) + 0.18, false, 0.14);
      p.rotation.y = -0.44 * w + 0.46 * s;
      p.position.z += 0.18 * s;
      sp.y = -0.18 * w + 0.18 * s;
      ch.y = -0.20 * w + 0.20 * s;
      ch.x = -0.06 * s + 0.12 * w;
      hd.y = 0.18 * w - 0.24 * s;
      aR.set(-0.98 * w - 1.84 * s - 0.2, -0.78 * w + 0.36 * s, -0.25 * w + 0.42 * s + 0.14);
      eR.x = -0.92 * w - 0.44 * s - 0.2;
      aL.set(-0.68, 0.42, -0.18);
      eL.x = -1.32;
      break;
    }

    case 'combo_slash_3': {
      // Spinning overhead finisher with slight hop
      const u = clamp(t / 1.08, 0, 1);
      const wind = bell(u, 0.0, 0.34, 0.58);
      const slam = smoothstep(u, 0.34, 0.58) * (1 - smoothstep(u, 0.72, 1.0));
      setAthleticStance(0.45 * slam + 0.20, true, 0.14);
      p.rotation.y = clamp(u * 2.2, 0, 1) * 0.9 - 0.65 * slam;
      sp.x = -0.18 * wind + 0.24 * slam;
      ch.x = -0.20 * wind + 0.22 * slam;
      aR.set(-2.72 * wind - 0.75 * slam - 0.2, 0.25 * wind - 0.35 * slam, 0.35 * wind + 0.14);
      aL.set(-2.55 * wind - 0.85 * slam - 0.2, -0.25 * wind + 0.35 * slam, -0.35 * wind - 0.14);
      eR.x = -0.68 * wind - 0.40 * slam - 0.18;
      eL.x = -0.72 * wind - 0.45 * slam - 0.18;
      p.position.z += 0.28 * slam;
      extraPelvisY = 0.20 * bell(u, 0.18, 0.38, 0.58);
      break;
    }

    case 'heavy_cleave': {
      // Two-handed greatsword overhead windup -> brutal grounded downward cleave
      const u = clamp(t / 1.38, 0, 1);
      const wind = smoothstep(u, 0.0, 0.42) * (1 - smoothstep(u, 0.46, 0.62));
      const chop = smoothstep(u, 0.44, 0.62) * (1 - smoothstep(u, 0.82, 1.0));
      setAthleticStance(0.55 * chop + 0.32 * wind + 0.16, true, 0.16);
      p.rotation.y = 0.28 * wind - 0.38 * chop;
      p.position.z += 0.24 * chop - 0.08 * wind;
      sp.x = -0.22 * wind + 0.24 * chop;
      ch.x = -0.22 * wind + 0.20 * chop;
      nk.x = 0.18 * wind - 0.14 * chop;
      hd.x = 0.16 * wind - 0.10 * chop;
      // Both hands meet cleanly at center hilt overhead
      aR.set(-2.12 * wind - 0.76 * chop - 0.32, -0.86 * wind - 0.32 * chop, 0.06);
      eR.x = -1.12 * wind - 0.34 * chop - 0.22;
      aL.set(-2.06 * wind - 0.82 * chop - 0.32, 0.86 * wind + 0.32 * chop, -0.06);
      eL.x = -1.16 * wind - 0.40 * chop - 0.22;
      break;
    }

    case 'bow_draw': {
      const u = clamp(t / 1.1, 0, 1);
      const draw = smoothstep(u, 0.0, 0.65);
      setAthleticStance(0.22, true, 0.14);
      // Archer stands slightly oblique aiming forward along +Z
      p.rotation.y = -0.35 * draw;
      sp.y = -0.14 * draw;
      ch.y = -0.18 * draw;
      nk.y = 0.24 * draw;
      hd.y = 0.36 * draw;
      // Left bow arm straight forward toward +Z target
      aL.set(-1.52, 0.0, 0.72 * draw - 0.10);
      eL.x = -0.05;
      // Right drawing hand pulled cleanly back to cheek anchor
      aR.set(-1.46, -0.52 * draw, 0.16 * draw + 0.10);
      eR.x = -1.98 * draw - 0.45;
      hR.set(0.85, 0, 0);
      break;
    }

    case 'bow_release': {
      const u = clamp(t / 0.65, 0, 1);
      const snap = smoothstep(u, 0.0, 0.18) * (1 - smoothstep(u, 0.55, 1.0));
      setAthleticStance(0.22, true, 0.14);
      p.rotation.y = -0.34;
      sp.y = -0.12;
      ch.y = -0.16 + 0.06 * snap;
      nk.y = 0.22;
      hd.y = 0.34;
      aL.set(-1.56 - 0.06 * snap, 0.0, 0.68);
      eL.x = -0.06;
      // Draw hand snaps back straight past ear
      aR.set(-1.38 + 0.20 * snap, -0.42, 0.38 + 0.24 * snap);
      eR.x = -1.85 + 0.55 * snap;
      break;
    }

    case 'cast_channel': {
      const pulseC = sin(t * 4.2);
      const hover = 0.5 + 0.5 * sin(t * 2.1);
      setAthleticStance(0.22 + 0.06 * hover, true, 0.14);
      sp.x = -0.08 + 0.04 * hover;
      ch.x = -0.10 + 0.05 * pulseC;
      nk.x = -0.12 - 0.04 * hover;
      hd.x = -0.16 - 0.06 * hover;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['upperArm.' + side].rotation.set(-1.32 - 0.22 * hover, -s * 0.24, s * (0.48 + 0.14 * pulseC));
        b['forearm.' + side].rotation.x = -0.82 - 0.22 * abs(pulseC);
        b['hand.' + side].rotation.set(0.35 + 0.25 * pulseC, 0, s * 0.22);
      }
      break;
    }

    case 'dual_flurry': {
      const w = t * 11.5;
      const alt = sin(w);
      setAthleticStance(0.42, true, 0.16);
      p.rotation.y = 0.34 * alt;
      sp.y = -0.16 * alt;
      ch.y = 0.22 * alt;
      ch.x = 0.18;
      aR.set(-1.15 - 0.95 * max(0, alt), -0.48 * alt, 0.32 + 0.24 * max(0, alt));
      eR.x = -0.48 - 0.85 * max(0, -alt);
      aL.set(-1.15 - 0.95 * max(0, -alt), -0.48 * alt, -0.32 - 0.24 * max(0, -alt));
      eL.x = -0.48 - 0.85 * max(0, alt);
      break;
    }

    case 'potion_drink': {
      const u = clamp(t / 1.4, 0, 1);
      const lift = smoothstep(u, 0.05, 0.32) * (1 - smoothstep(u, 0.72, 0.96));
      const gulp = sin(t * 10.5) * lift;
      setIdleBase();
      sp.x = -0.06 * lift;
      ch.x = -0.10 * lift;
      nk.x = -0.20 * lift;
      hd.x = -0.26 * lift - 0.04 * gulp;
      aR.set(-1.26 * lift - 0.10, -0.82 * lift, 0.08 * lift + 0.10);
      eR.x = -1.88 * lift - 0.24;
      hR.set(0.45 * lift + 1.15 * (1 - lift), 0, 0);
      aL.set(-0.26 * lift - 0.08, 0.34 * lift, -0.16 * lift - 0.10);
      eL.x = -0.96 * lift - 0.24;
      break;
    }

    case 'knockdown': {
      const u = clamp(t / 1.4, 0, 1);
      const fall = smoothstep(u, 0.05, 0.58);
      const recoil = bell(u, 0.0, 0.20, 0.44);
      p.rotation.x = -1.38 * fall;
      p.position.y = avatar.bindPose.pelvis.position.y * (1 - 0.80 * fall) + 0.16 * recoil;
      p.position.z = -0.28 * fall;
      sp.x = -0.12 * fall;
      ch.x = -0.06 * fall;
      nk.x = 0.22 * fall;
      hd.x = 0.18 * fall;
      tL.set(-0.36 * fall - 0.2 * recoil, -0.15 * fall, -0.28 * fall);
      kL.x = max(0, 0.68 * fall + 0.4 * recoil);
      tR.set(-0.18 * fall, 0.18 * fall, 0.24 * fall);
      kR.x = max(0, 0.36 * fall);
      // Arms splay outward resting flat on the floor
      aL.set(-0.15 * fall - 0.6 * recoil, 0, -1.02 * fall);
      eL.x = -0.18 * fall - 0.3 * recoil;
      aR.set(-0.10 * fall - 0.5 * recoil, 0, 1.06 * fall);
      eR.x = -0.18 * fall - 0.3 * recoil;
      useGroundPelvis = false;
      break;
    }

    case 'get_up': {
      const u = clamp(t / 1.4, 0, 1);
      const down = 1 - smoothstep(u, 0.0, 0.65);
      const crouch = bell(u, 0.28, 0.58, 0.98);
      p.rotation.x = -1.32 * down + 0.22 * crouch;
      p.position.y = avatar.bindPose.pelvis.position.y * (1 - 0.78 * down - 0.28 * crouch);
      sp.x = -0.10 * down + 0.22 * crouch;
      ch.x = 0.18 * crouch;
      tL.x = -0.45 * down - 1.18 * crouch;
      kL.x = max(0, 0.78 * down + 1.48 * crouch);
      tR.x = -0.24 * down - 0.62 * crouch;
      kR.x = max(0, 0.52 * down + 1.42 * crouch);
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      aL.set(-0.85 * crouch - 0.45 * down, 0, -0.28);
      eL.x = -0.68 * crouch - 0.35;
      aR.set(-0.95 * crouch - 0.55 * down, 0, 0.28);
      eR.x = -0.85 * crouch - 0.35;
      useGroundPelvis = false;
      break;
    }

    // ---- NEW LIFE, CRAFT & INTERACTION ----
    case 'sit_chair': {
      const breath = sin(t * 1.6);
      sp.x = -0.04;
      ch.x = -0.03 + 0.018 * breath;
      nk.x = 0.05;
      hd.set(0.03 + 0.02 * sin(t * 0.7), 0.06 * sin(t * 0.55) + 0.4 * aimYaw, 0);
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['thigh.' + side].rotation.set(-1.50, s * 0.06, s * 0.12);
        b['shin.' + side].rotation.x = 1.50;
        setFlatFoot(b, side);
        b['upperArm.' + side].rotation.set(-0.46 - 0.015 * breath, -s * 0.28, s * 0.08);
        b['forearm.' + side].rotation.x = -1.04;
      }
      break;
    }

    case 'sit_ground': {
      const breath = sin(t * 1.5);
      p.position.y = 0.16;
      sp.x = 0.06;
      ch.x = 0.04 + 0.02 * breath;
      hd.set(0.06, 0.08 * sin(t * 0.5) + 0.35 * aimYaw, 0);
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['thigh.' + side].rotation.set(-1.46, s * 0.28, s * 0.48);
        b['shin.' + side].rotation.x = 1.98;
        b['foot.' + side].rotation.x = -0.35;
        b['upperArm.' + side].rotation.set(-0.42, -s * 0.18, s * 0.24);
        b['forearm.' + side].rotation.x = -0.92;
      }
      useGroundPelvis = false;
      break;
    }

    case 'eat_seated': {
      const scoop = 0.5 + 0.5 * sin(t * 3.4);
      const chew = sin(t * 9.5) * (1 - scoop);
      sp.x = 0.06;
      ch.x = 0.08 + 0.04 * scoop;
      nk.x = 0.12 * (1 - scoop) + 0.06 * scoop;
      hd.x = 0.12 - 0.08 * scoop + 0.03 * chew;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['thigh.' + side].rotation.set(-1.50, s * 0.06, s * 0.12);
        b['shin.' + side].rotation.x = 1.50;
        setFlatFoot(b, side);
      }
      // Left hand holds bowl steady near chest
      aL.set(-0.78, 0.38, -0.22);
      eL.x = -1.48;
      // Right hand cycles from bowl up to mouth
      aR.set(-0.82 - 0.42 * scoop, -0.36, 0.24);
      eR.x = -1.42 - 0.58 * scoop;
      break;
    }

    case 'drink_mug': {
      const u = clamp(t / 1.5, 0, 1);
      const sip = smoothstep(u, 0.12, 0.38) * (1 - smoothstep(u, 0.72, 0.96));
      setIdleBase();
      nk.x = -0.16 * sip;
      hd.x = -0.22 * sip;
      aR.set(-0.48 - 0.80 * sip, -0.82 * sip, 0.10);
      eR.x = -0.78 - 1.12 * sip;
      hR.set(0.55 * sip + 1.15 * (1 - sip), 0, 0);
      aL.set(-0.22, 0.22, -0.14);
      eL.x = -0.58;
      break;
    }

    case 'read_book': {
      const turnPage = bell(wrap01(t / 2.4), 0.70, 0.84, 0.98);
      setIdleBase();
      sp.x = 0.06;
      ch.x = 0.10;
      nk.x = 0.24;
      hd.x = 0.30 + 0.03 * sin(t * 1.4);
      aL.set(-0.76, 0.36, -0.22);
      eL.x = -1.38;
      hL.set(0.35, 0, 0.22);
      aR.set(-0.76 - 0.12 * turnPage, -0.36 + 0.18 * turnPage, 0.22);
      eR.x = -1.38 - 0.22 * turnPage;
      hR.set(0.35, 0, -0.22);
      break;
    }

    case 'sleep_bed': {
      const breath = sin(t * 1.3);
      p.rotation.x = -1.38;
      p.position.y = 0.20;
      sp.x = -0.14;
      ch.x = -0.05 + 0.025 * breath;
      nk.x = 0.08;
      hd.set(0.06, 0.22, 0.10);
      tL.x = -0.16;
      kL.x = 0.28;
      tR.x = -0.24;
      kR.x = 0.44;
      b['foot.L'].rotation.x = 0.22;
      b['foot.R'].rotation.x = 0.20;
      // Relaxed arms resting softly alongside hips/bed instead of pointing at ceiling
      aL.set(0.08, 0.12, -0.24);
      eL.x = -0.22;
      aR.set(0.08, -0.12, 0.24);
      eR.x = -0.22;
      useGroundPelvis = false;
      break;
    }

    case 'lean_wall': {
      const breath = sin(t * 1.5);
      p.rotation.x = -0.12;
      p.rotation.z = 0.06;
      sp.x = -0.04;
      ch.x = -0.04 + 0.015 * breath;
      hd.set(0.08, 0.20 * sin(t * 0.45), -0.06);
      tL.set(-0.18, 0, -0.08);
      kL.x = 0.12;
      tR.set(-0.46, -0.20, 0.14);
      kR.x = 0.72;
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      // Folded arms across chest
      aL.set(-0.92, 0.72, -0.24);
      eL.x = -1.62;
      aR.set(-0.84, -0.78, 0.24);
      eR.x = -1.68;
      break;
    }

    case 'smith_hammer': {
      const u = wrap01(t / 1.15);
      const lift = smoothstep(u, 0.0, 0.42) * (1 - smoothstep(u, 0.48, 0.64));
      const strikeH = smoothstep(u, 0.48, 0.64) * (1 - smoothstep(u, 0.72, 1.0));
      setAthleticStance(0.32, true, 0.14);
      sp.x = -0.10 * lift + 0.18 * strikeH;
      ch.x = -0.12 * lift + 0.18 * strikeH;
      ch.y = 0.18 * lift - 0.16 * strikeH;
      nk.x = 0.14;
      hd.x = 0.22;
      // Left arm steady holding tongs at center anvil height
      aL.set(-0.82, 0.55, -0.14);
      eL.x = -1.12;
      // Right arm drives heavy overhead hammer blows
      aR.set(-2.14 * lift - 0.62 * strikeH - 0.22, -0.24 * lift, 0.24);
      eR.x = -0.96 * lift - 0.42 * strikeH - 0.28;
      break;
    }

    case 'cook_stir': {
      const w = t * 4.2;
      const sx = sin(w);
      const cz = cos(w);
      setIdleBase();
      sp.x = 0.08;
      ch.x = 0.10 + 0.03 * cz;
      ch.y = 0.08 * sx;
      nk.x = 0.16;
      hd.x = 0.24;
      aL.set(-0.52, 0.34, -0.12);
      eL.x = -1.08;
      aR.set(-0.88 + 0.18 * cz, -0.44 + 0.22 * sx, 0.12 + 0.14 * sx);
      eR.x = -1.18 - 0.18 * cz;
      break;
    }

    case 'chop_wood': {
      const u = wrap01(t / 1.3);
      const lift = smoothstep(u, 0.0, 0.45) * (1 - smoothstep(u, 0.50, 0.66));
      const chop = smoothstep(u, 0.50, 0.66) * (1 - smoothstep(u, 0.78, 1.0));
      setAthleticStance(0.42 * chop + 0.18, true, 0.16);
      p.rotation.y = 0.30 * lift - 0.28 * chop;
      sp.x = -0.18 * lift + 0.24 * chop;
      ch.x = -0.18 * lift + 0.22 * chop;
      hd.x = 0.14 * lift + 0.18 * chop;
      aR.set(-2.68 * lift - 0.66 * chop - 0.30, 0.22 * lift, 0.26);
      eR.x = -0.82 * lift - 0.34 * chop - 0.22;
      aL.set(-2.52 * lift - 0.72 * chop - 0.30, -0.22 * lift, -0.26);
      eL.x = -0.92 * lift - 0.40 * chop - 0.22;
      break;
    }

    case 'mine_pickaxe': {
      const u = wrap01(t / 1.32);
      const lift = smoothstep(u, 0.0, 0.44) * (1 - smoothstep(u, 0.48, 0.66));
      const swing = smoothstep(u, 0.48, 0.66) * (1 - smoothstep(u, 0.80, 1.0));
      setAthleticStance(0.50 * swing + 0.22, false, 0.16);
      p.rotation.y = -0.26 * lift + 0.26 * swing;
      sp.x = -0.16 * lift + 0.22 * swing;
      ch.x = -0.20 * lift + 0.22 * swing;
      hd.x = 0.18 * swing;
      aR.set(-2.72 * lift - 0.92 * swing - 0.24, 0.16, 0.24);
      eR.x = -0.95 * lift - 0.22 * swing - 0.26;
      aL.set(-2.58 * lift - 0.98 * swing - 0.24, -0.22, -0.24);
      eL.x = -1.04 * lift - 0.34 * swing - 0.26;
      break;
    }

    case 'fish_cast': {
      const u = clamp(t / 1.85, 0, 1);
      const back = bell(u, 0.0, 0.30, 0.50);
      const flick = bell(u, 0.42, 0.56, 0.76);
      const hold = smoothstep(u, 0.68, 0.95);
      setAthleticStance(0.20, true, 0.12);
      p.rotation.y = 0.32 * back - 0.22 * flick;
      sp.x = -0.14 * back + 0.14 * flick;
      ch.x = -0.16 * back + 0.12 * flick;
      aR.set(-2.22 * back - 1.12 * flick - 0.82 * hold, 0.24 * back, 0.30);
      eR.x = -1.08 * back - 0.26 * flick - 0.88 * hold;
      aL.set(-0.62 * (flick + hold) - 0.35 * back, 0.28, -0.24);
      eL.x = -1.16 * hold - 0.62;
      break;
    }

    case 'harvest_gather': {
      const pick = 0.5 + 0.5 * sin(t * 4.4);
      p.rotation.x = 0.24;
      sp.x = 0.24;
      ch.x = 0.20;
      nk.x = 0.24;
      hd.x = 0.20;
      tL.x = -1.12;
      kL.x = 1.84;
      tR.x = -0.68;
      kR.x = 1.56;
      tL.z = -0.12;
      tR.z = 0.12;
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      aR.set(-1.12 - 0.28 * pick, -0.18, 0.16);
      eR.x = -0.32 - 0.58 * pick;
      aL.set(-0.98 - 0.24 * (1 - pick), 0.18, -0.16);
      eL.x = -0.44 - 0.48 * (1 - pick);
      break;
    }

    case 'sweep_broom': {
      const w = sin(t * 4.6);
      setAthleticStance(0.24, true, 0.12);
      p.rotation.y = 0.16 * w;
      sp.x = 0.12;
      sp.y = 0.14 * w;
      ch.x = 0.14;
      ch.y = 0.20 * w;
      nk.x = 0.18;
      hd.x = 0.22;
      // Both hands hold diagonal broom handle across body sweeping side to side
      aL.set(-1.02, 0.36 + 0.22 * w, -0.18 + 0.14 * w);
      eL.x = -1.24;
      aR.set(-0.68, -0.28 + 0.24 * w, 0.28 + 0.14 * w);
      eR.x = -0.92;
      break;
    }

    case 'carry_crate': {
      const breathe = sin(t * 2.2);
      setIdleBase();
      sp.x = -0.06;
      ch.x = -0.06 + 0.015 * breathe;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['upperArm.' + side].rotation.set(-0.56, -s * 0.35, s * 0.08);
        b['forearm.' + side].rotation.x = -1.12;
        b['hand.' + side].rotation.set(0.42, 0, s * 0.16);
      }
      break;
    }

    case 'inspect_clue': {
      const scan = sin(t * 1.8);
      p.rotation.x = 0.22;
      sp.x = 0.22;
      ch.x = 0.18;
      nk.x = 0.22;
      hd.set(0.28, 0.18 * scan, 0.08 * scan);
      tL.x = -1.04;
      kL.x = 1.72;
      tR.x = -0.56;
      kR.x = 1.48;
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      aR.set(-1.12, -0.24 + 0.18 * scan, 0.20);
      eR.x = -1.18;
      aL.set(-0.62, 0.20, -0.26);
      eL.x = -0.78;
      break;
    }

    case 'pick_lock': {
      const jitter = sin(t * 14.0) * 0.05;
      p.rotation.x = 0.18;
      sp.x = 0.22;
      ch.x = 0.18;
      nk.x = 0.24;
      hd.x = 0.20;
      tL.x = -1.02;
      kL.x = 1.86;
      tR.x = -0.92;
      kR.x = 1.74;
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      aL.set(-0.92, 0.36, -0.14);
      eL.x = -1.36 + jitter;
      aR.set(-0.96, -0.36, 0.14);
      eR.x = -1.42 - jitter * 1.4;
      hR.set(0.95 + jitter * 3, 0, jitter * 4);
      break;
    }

    case 'play_lute': {
      const strum = sin(t * 10.5);
      const sway = sin(t * 2.1);
      setIdleBase();
      sp.y = 0.06 * sway;
      ch.x = 0.06;
      ch.y = 0.10 * sway;
      hd.set(0.16 + 0.05 * sin(t * 4.2), 0.12 + 0.08 * sway, 0.06 * sway);
      // Left arm extended across cradling lute neck
      aL.set(-0.78, 0.18, -0.22);
      eL.x = -1.14;
      hL.set(0.55, 0.28, 0);
      // Right hand strumming across belly/chest over sound hole
      aR.set(-0.68, -0.82, 0.14);
      eR.x = -1.42 - 0.16 * strum;
      hR.set(0.85, 0, 0.22 * strum);
      break;
    }

    case 'open_chest': {
      const u = clamp(t / 1.2, 0, 1);
      const crouch = 1 - smoothstep(u, 0.45, 0.92);
      const lift = smoothstep(u, 0.28, 0.80);
      p.rotation.x = 0.24 * crouch;
      sp.x = 0.22 * crouch;
      ch.x = 0.18 * crouch;
      tL.x = -0.94 * crouch;
      kL.x = 1.66 * crouch;
      tR.x = -0.84 * crouch;
      kR.x = 1.56 * crouch;
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['upperArm.' + side].rotation.set(-0.92 - 0.65 * lift, -s * 0.14, s * 0.22);
        b['forearm.' + side].rotation.x = -0.48 - 0.45 * (1 - lift);
      }
      break;
    }

    case 'pour_bucket': {
      const u = clamp(t / 1.4, 0, 1);
      const tilt = smoothstep(u, 0.15, 0.55) * (1 - smoothstep(u, 0.78, 1.0));
      setAthleticStance(0.24, true, 0.12);
      sp.x = 0.10 * tilt;
      ch.x = 0.14 * tilt;
      ch.z = -0.18 * tilt;
      aL.set(-0.88 - 0.44 * tilt, 0.24, -0.30);
      eL.x = -1.04 + 0.34 * tilt;
      aR.set(-0.78 + 0.16 * tilt, -0.22, 0.32);
      eR.x = -1.16 - 0.22 * tilt;
      break;
    }

    case 'pull_lever': {
      const u = clamp(t / 1.2, 0, 1);
      const grab = bell(u, 0.0, 0.28, 0.55);
      const yank = smoothstep(u, 0.32, 0.72);
      setAthleticStance(0.32 * yank + 0.18, true, 0.12);
      p.rotation.x = -0.12 * yank;
      p.position.z = -0.18 * yank;
      sp.x = 0.10 * grab - 0.16 * yank;
      ch.x = 0.12 * grab - 0.18 * yank;
      ch.y = 0.20 * yank;
      aR.set(-1.82 * grab - 0.52 * yank - 0.42, 0, 0.18);
      eR.x = -0.28 - 1.18 * yank;
      aL.set(-0.22, 0.20, -0.34);
      eL.x = -0.96;
      break;
    }

    // ---- NEW SOCIAL & EMOTES ----
    case 'wave_greet': {
      const wave = sin(t * 9.0);
      setIdleBase();
      hd.z = -0.10;
      hd.y = 0.08;
      // Right arm raised beside head height, elbow comfortably bent waving cheerfully.
      aR.set(-1.98, -0.18 + 0.14 * wave, 0.56 + 0.18 * wave);
      eR.x = -1.28 - 0.24 * wave;
      hR.set(0.32, 0, 0.32 * wave);
      break;
    }

    case 'bow_courtesy': {
      const u = clamp(t / 1.5, 0, 1);
      const dip = smoothstep(u, 0.05, 0.38) * (1 - smoothstep(u, 0.68, 0.98));
      setIdleBase();
      p.rotation.x = 0.28 * dip;
      sp.x = 0.24 * dip;
      ch.x = 0.20 * dip;
      nk.x = 0.22 * dip;
      hd.x = 0.22 * dip;
      tR.x = -0.12 * dip;
      kR.x = 0.24 * dip;
      setFlatFoot(b, 'R');
      // Right hand sweeps respectfully across abdomen; left tucked back
      aR.set(-0.76 * dip - 0.10, -0.78 * dip, 0.12);
      eR.x = -1.32 * dip - 0.24;
      aL.set(0.34 * dip - 0.08, 0, -0.32 * dip - 0.12);
      eL.x = -0.44 * dip - 0.24;
      break;
    }

    case 'salute_guard': {
      const u = clamp(t / 1.1, 0, 1);
      const hold = smoothstep(u, 0.04, 0.24) * (1 - smoothstep(u, 0.78, 0.98));
      sp.x = -0.04 * hold;
      ch.x = -0.06 * hold;
      nk.x = -0.04 * hold;
      hd.x = -0.04 * hold;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['thigh.' + side].rotation.z = s * 0.04;
        b['shin.' + side].rotation.x = 0.02;
        setFlatFoot(b, side);
      }
      aL.set(-0.04, 0, -0.10);
      eL.x = -0.14;
      // Right fist snaps crisply across onto upper chest/sternum
      aR.set(-0.92 * hold - 0.06, -0.88 * hold, 0.16 * hold + 0.10);
      eR.x = -1.78 * hold - 0.16;
      hR.set(0.45 * hold + 1.15 * (1 - hold), 0, 0);
      break;
    }

    case 'talk_gesture': {
      const g1 = sin(t * 3.4);
      const g2 = cos(t * 2.3);
      setIdleBase();
      ch.y = 0.06 * g2;
      nk.x = 0.06 * g1;
      hd.set(0.08 * g1, 0.12 * g2, 0.04 * g1);
      aR.set(-0.52 - 0.28 * max(0, g1), -0.22, 0.24 + 0.14 * max(0, g2));
      eR.x = -1.04 - 0.26 * abs(g1);
      aL.set(-0.46 - 0.22 * max(0, -g1), 0.22, -0.22 - 0.10 * max(0, -g2));
      eL.x = -0.96 - 0.22 * abs(g2);
      break;
    }

    case 'talk_emphatic': {
      const g1 = sin(t * 5.2);
      const g2 = sin(t * 3.7 + 0.8);
      setAthleticStance(0.14, true, 0.10);
      sp.x = 0.10;
      ch.x = 0.12 + 0.06 * abs(g1);
      ch.y = 0.12 * g2;
      nk.x = 0.10 * g1;
      hd.set(0.14 * g1, 0.16 * g2, 0.08 * g2);
      aR.set(-0.92 - 0.42 * max(0, g1), -0.28, 0.42 + 0.24 * abs(g2));
      eR.x = -1.08 - 0.36 * abs(g1);
      aL.set(-0.88 - 0.38 * max(0, -g1), 0.28, -0.42 - 0.22 * abs(g2));
      eL.x = -1.08 - 0.36 * abs(g2);
      break;
    }

    case 'laugh_hearty': {
      const ha = sin(t * 11.0);
      const bnc = 0.5 + 0.5 * ha;
      setIdleBase();
      sp.x = -0.14 - 0.06 * bnc;
      ch.x = -0.16 - 0.07 * bnc;
      nk.x = -0.18 - 0.08 * bnc;
      hd.x = -0.22 - 0.10 * bnc;
      tL.x = -0.14 * bnc;
      kL.x = 0.28 * bnc;
      tR.x = -0.14 * bnc;
      kR.x = 0.28 * bnc;
      setFlatFoot(b, 'L');
      setFlatFoot(b, 'R');
      // Hands slapping/clutching belly
      aL.set(-0.56 - 0.14 * bnc, 0.48, -0.28);
      eL.x = -1.42;
      aR.set(-0.56 - 0.14 * bnc, -0.48, 0.28);
      eR.x = -1.42;
      break;
    }

    case 'nod_agree': {
      const u = clamp(t / 1.0, 0, 1);
      const nod = sin(u * PI * 4) * (1 - u * 0.2);
      setIdleBase();
      nk.x = 0.16 * max(-0.2, nod);
      hd.x = 0.28 * max(-0.2, nod);
      break;
    }

    case 'shake_head': {
      const u = clamp(t / 1.05, 0, 1);
      const shk = sin(u * PI * 5) * (1 - u * 0.25);
      setIdleBase();
      nk.y = 0.22 * shk;
      hd.y = 0.36 * shk;
      ch.z = 0.03 * shk;
      break;
    }

    case 'point_direction': {
      setIdleBase();
      p.rotation.y = 0.18;
      ch.y = 0.14;
      hd.y = 0.14;
      aR.set(-1.52, -0.06, 0.14);
      eR.x = -0.08;
      hR.set(0.15, 0, 0);
      aL.set(-0.22, 0.20, -0.34);
      eL.x = -0.96;
      break;
    }

    case 'beckon_follow': {
      const curl = 0.5 + 0.5 * sin(t * 7.2);
      setIdleBase();
      hd.z = -0.08;
      aR.set(-1.38, -0.14, 0.28);
      eR.x = -0.48 - 0.92 * curl;
      hR.set(0.35 + 0.65 * curl, 0, 0);
      break;
    }

    case 'cheer_celebrate': {
      const pump = sin(t * 8.5);
      const hop = max(0, sin(t * 8.5));
      setIdleBase();
      sp.x = -0.08;
      ch.x = -0.10;
      hd.x = -0.22;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['upperArm.' + side].rotation.set(-2.62 + 0.24 * pump, 0, s * (0.48 + 0.16 * pump));
        b['forearm.' + side].rotation.x = -0.28 - 0.52 * max(0, -pump);
        b['thigh.' + side].rotation.x = -0.16 * (1 - hop);
        b['shin.' + side].rotation.x = 0.30 * (1 - hop);
        setFlatFoot(b, side, 0.16 * hop);
      }
      extraPelvisY = 0.12 * hop;
      break;
    }

    case 'shrug': {
      const u = clamp(t / 1.15, 0, 1);
      const sAmt = smoothstep(u, 0.05, 0.30) * (1 - smoothstep(u, 0.72, 0.98));
      setIdleBase();
      hd.z = 0.18 * sAmt;
      hd.y = -0.12 * sAmt;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['upperArm.' + side].rotation.set(-0.34 * sAmt - 0.10, -s * 0.28 * sAmt, s * (0.58 * sAmt + 0.12));
        b['forearm.' + side].rotation.x = -1.24 * sAmt - 0.24;
        b['hand.' + side].rotation.set(0.35 * sAmt + 1.15 * (1 - sAmt), 0, s * 0.45 * sAmt);
      }
      break;
    }

    case 'cower_rain': {
      const shiver = sin(t * 22.0) * 0.025;
      p.rotation.x = 0.12;
      sp.x = 0.22;
      ch.x = 0.20 + shiver;
      nk.x = 0.26;
      hd.x = 0.24;
      for (const side of sides) {
        const s = side === 'L' ? -1 : 1;
        b['thigh.' + side].rotation.set(-0.28, 0, s * 0.06);
        b['shin.' + side].rotation.x = 0.56;
        setFlatFoot(b, side);
        // Forearms raised shielding top of head
        b['upperArm.' + side].rotation.set(-2.12, -s * 0.28, s * 0.38);
        b['forearm.' + side].rotation.x = -1.78 + shiver;
      }
      break;
    }

    case 'warm_hands_fire': {
      const rub = sin(t * 8.0);
      setAthleticStance(0.26, true, 0.10);
      sp.x = 0.16;
      ch.x = 0.16;
      nk.x = 0.14;
      hd.x = 0.18;
      aL.set(-0.96 + 0.08 * rub, 0.34, -0.18);
      eL.x = -1.04 - 0.12 * rub;
      aR.set(-0.96 - 0.08 * rub, -0.34, 0.18);
      eR.x = -1.04 + 0.12 * rub;
      break;
    }

    default:
      setIdleBase();
      useGroundPelvis = false;
      break;
  }

  if (useGroundPelvis) {
    groundPelvis(b, m, extraPelvisY);
  }
  commitAndSyncAvatar(b, bindPose);
  return { key, motion, pace };
}

function captureSnapshot(b) {
  const snap = {};
  for (const [id, node] of b) {
    if (id === 'root') continue;
    snap[id] = {
      px: node.position.x,
      py: node.position.y,
      pz: node.position.z,
      qx: node.quaternion.x,
      qy: node.quaternion.y,
      qz: node.quaternion.z,
      qw: node.quaternion.w,
    };
  }
  return snap;
}

function blendSnapshotsOntoBones(b, bindPose, baseSnap, targetSnap, weight, boneIds) {
  const idSet = boneIds ? new Set(boneIds) : null;
  for (const [id, node] of b) {
    if (id === 'root' || id === 'shoulder.L' || id === 'shoulder.R') continue;
    const base = baseSnap[id];
    const target = targetSnap[id];
    const w = idSet && !idSet.has(id) ? 0 : weight;
    if (w <= 0) {
      node.position.set(base.px, base.py, base.pz);
      tmpQuatA.set(base.qx, base.qy, base.qz, base.qw);
    } else if (w >= 1) {
      node.position.set(target.px, target.py, target.pz);
      tmpQuatA.set(target.qx, target.qy, target.qz, target.qw);
    } else {
      node.position.set(
        base.px + (target.px - base.px) * w,
        base.py + (target.py - base.py) * w,
        base.pz + (target.pz - base.pz) * w
      );
      tmpQuatA.set(base.qx, base.qy, base.qz, base.qw);
      tmpQuatB.set(target.qx, target.qy, target.qz, target.qw);
      tmpQuatA.slerp(tmpQuatB, w);
    }
    tmpEuler.setFromQuaternion(tmpQuatA, node.rotation.order || 'XYZ');
    node.rotation.copy(tmpEuler);
    commitJoint({
      rotation: node.rotation,
      position: node.position,
      pivotLocal: bindPose[id].position,
      main: id === 'pelvis',
      limits: limitFor(id),
    });
    node.quaternion.setFromEuler(node.rotation);
  }
  for (const side of sides) {
    const sh = b['shoulder.' + side];
    sh.quaternion.slerpQuaternions(identity, b['upperArm.' + side].quaternion, 0.45);
    sh.rotation.setFromQuaternion(sh.quaternion, sh.rotation.order || 'XYZ');
  }
}

export function sampleAvatarPose(avatar, {
  clip = 'idle',
  elapsedMs = 0,
  speed,
  aimYaw = 0,
  aimPitch = 0,
  upperClip = null,
  upperWeight = 0,
  upperElapsedMs = null,
} = {}) {
  const { bones: b, root, bindPose } = avatar;
  const base = evaluatePoseIntoBones(avatar, { clip, elapsedMs, speed, aimYaw, aimPitch });

  const w = Number(upperWeight);
  if (upperClip && Number.isFinite(w) && w > 0) {
    const clampedW = clamp(w, 0, 1);
    const baseSnap = captureSnapshot(b);
    evaluatePoseIntoBones(avatar, {
      clip: upperClip,
      elapsedMs: upperElapsedMs ?? elapsedMs,
      speed: 0,
      aimYaw,
      aimPitch,
    });
    const upperSnap = captureSnapshot(b);
    blendSnapshotsOntoBones(b, bindPose, baseSnap, upperSnap, clampedW, UPPER_SET);
    root.userData.upperClip = upperClip;
    root.userData.upperWeight = clampedW;
  } else {
    root.userData.upperClip = null;
    root.userData.upperWeight = 0;
  }

  root.userData.clip = clip;
  root.userData.elapsedMs = elapsedMs;
  root.userData.speed = base.pace;
  root.updateWorldMatrix(true, true);
  root.dispatchEvent({ type: 'avatar-pose' });
}

/**
 * Smooth quaternion-slerp + pelvis-lerp crossfade between any two avatar pose requests,
 * enforcing strict post-blend commitJoint anatomical limits and shoulder follow-through.
 */
export function sampleBlendedAvatarPose(avatar, fromPoseOpts = {}, toPoseOpts = {}, blendAlpha = 0) {
  const alphaRaw = Number(blendAlpha);
  if (!Number.isFinite(alphaRaw)) throw new TypeError('Invalid blendAlpha');
  const alpha = clamp(alphaRaw, 0, 1);
  if (alpha <= 0) {
    sampleAvatarPose(avatar, fromPoseOpts);
    return;
  }
  if (alpha >= 1) {
    sampleAvatarPose(avatar, toPoseOpts);
    return;
  }

  const { bones: b, root, bindPose } = avatar;
  const samplePoseWithOverlay = (opts) => {
    const res = evaluatePoseIntoBones(avatar, opts);
    const uw = Number(opts.upperWeight ?? 0);
    if (opts.upperClip && Number.isFinite(uw) && uw > 0) {
      const bSnap = captureSnapshot(b);
      evaluatePoseIntoBones(avatar, {
        clip: opts.upperClip,
        elapsedMs: opts.upperElapsedMs ?? opts.elapsedMs ?? 0,
        speed: 0,
        aimYaw: opts.aimYaw ?? 0,
        aimPitch: opts.aimPitch ?? 0,
      });
      const uSnap = captureSnapshot(b);
      blendSnapshotsOntoBones(b, bindPose, bSnap, uSnap, clamp(uw, 0, 1), UPPER_SET);
    }
    return { pace: res.pace, snap: captureSnapshot(b) };
  };

  const fromRes = samplePoseWithOverlay(fromPoseOpts);
  const toRes = samplePoseWithOverlay(toPoseOpts);

  blendSnapshotsOntoBones(b, bindPose, fromRes.snap, toRes.snap, alpha, null);

  // Sync pelvis position explicitly via Vector3 lerp safety check
  tmpPosA.set(fromRes.snap.pelvis.px, fromRes.snap.pelvis.py, fromRes.snap.pelvis.pz);
  if (!Number.isFinite(b.pelvis.position.x) || !Number.isFinite(b.pelvis.position.y) || !Number.isFinite(b.pelvis.position.z)) {
    b.pelvis.position.copy(tmpPosA);
  }

  root.userData.clip = toPoseOpts.clip ?? 'idle';
  root.userData.blendFromClip = fromPoseOpts.clip ?? 'idle';
  root.userData.blendAlpha = alpha;
  root.userData.elapsedMs = toPoseOpts.elapsedMs ?? 0;
  root.userData.speed = fromRes.pace + (toRes.pace - fromRes.pace) * alpha;
  root.updateWorldMatrix(true, true);
  root.dispatchEvent({ type: 'avatar-pose' });
}
