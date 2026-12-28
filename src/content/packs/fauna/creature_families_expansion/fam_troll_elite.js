/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_troll_elite.js
 * Wave-CR-04 clean rebuild using `hostileBipedRigKit.js` (`0.028m/v`).
 *
 * Asset: `cfam_troll_elite` (霜痕巨魔首领 / Frostscar Troll Chieftain)
 * Massive scarred war-troll chieftain (~2.27-2.30m tall):
 * - Barrel-chested hunched colossus with riveted iron waist girdle, tattered
 *   pelt loincloth, battle-scarred muscular chest (toxic-emerald regeneration
 *   veins on `bog_regenerator` and `lord`), jagged bone or glacier-ice dorsal
 *   spines (`crag_spines`), horned skull pauldrons (`ashlar`), shattered iron
 *   neck/shoulder/wrist shackles, and heavy diagonal breaker chains.
 * - Brutal low-browed skull with drooping hooked nose, pointed notched ears
 *   (`ear_L`, `ear_R`), bone-horned brow trophies, solid integrated underbite
 *   jaw with massive upturned ivory tusks, and Style A amber `eye_cornea`
 *   (ID 30) + `eyelid_skin` (ID 31) eyes; ZERO separate `jaw` bone.
 * - Colossal iron-bound crag-stone war-maul gripped in `arm_R_lower`, dangling
 *   broken shackle chain on `arm_L_lower`, thick shin wraps, and broad flat
 *   3-toed clawed troll feet grounded strictly flush at `y = 0..2`.
 * - Differentiates ALL 24 `VARIANT_MATRIX` looks (`specialist`/`chief`/`lord`,
 *   `frostscar_brute`/`bog_regenerator`/`chain_breaker`, `base`/`crag_spines`,
 *   plain/`cavern_slate`).
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildHostileBipedEntry,
  buildHostileBipedRig,
  computeForwardEyeSockets,
  createHostileExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/hostileBipedRigKit.js';

export const ASSET_ID = 'cfam_troll_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.028;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'skin_living',
  'fur',
  'ashlar',
  'stone',
  'timber',
  'forged_metal',
  'ice',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'crag_spines']);
const SPECIALTIES = Object.freeze(['frostscar_brute', 'bog_regenerator', 'chain_breaker']);
const REGIONAL_COATS = Object.freeze([null, 'cavern_slate']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'troll',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  const roles = rank === 'specialist' ? SPECIALTIES : [null];
  for (const specialty of roles) {
    for (const form of FORMS) {
      for (const regional of REGIONAL_COATS) {
        const tuple = Object.freeze({
          familyId: 'troll',
          rank,
          specialty,
          form,
          regional,
        });
        ALL_COVERED_LOOKS.push(tuple);
        if (!(specialty === null && regional === null)) {
          EXPLICIT_LOOKS.push(tuple);
        }
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'troll',
  speciesId: 'troll',
  assetId: ASSET_ID,
  voxelSizeMeters: VS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: REGIONAL_COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'troll',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  eyeless: false,
  eyeMaterialKey: 'eye_cornea',
  pupilShape: 'Round',
  nocturnalDilate: 0.65,
  nightGlow: 0.4,
  moodTint: 'feral_amber',
});

export const INTELLIGENCE_TIER = 'Low';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'forage', 'flee_panic']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ogre_troll',
  archetype: 'heavy_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const HEAD_PIVOT = Object.freeze([0, 68, 10]);
const HEAD_LO = Object.freeze([-13, 59, 0]);
const HEAD_HI = Object.freeze([13, 82, 25]);

// evenLo(HEAD_LO[2]) = 0 -> odd zCornea = 17 pairs [16, 17] into one LOD1 bin.
// evenLo(HEAD_LO[1]) = 58 -> even yEven = 68 pairs [68, 69] into one LOD1 bin.
const EYE_SPEC = Object.freeze({
  xStartAbs: 4,
  yEven: 68,
  zCornea: 17,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

const PAL = Object.freeze({
  irisHex: 0xf6a920,
  pupilHex: 0x16110d,
  glintHex: 0xfff8dc,
  lidHex: 0x364742,
  browHex: 0x26322e,
  regenGlow: 0x4ade80,
  regenBright: 0x86efac,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'Round',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createHostileExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#364742',
  lashHex: '#1f1814',
  lipHex: '#3b2c22',
  backingHex: '#1f1512',
  eyeGlow01: 0.35,
  eyeGlowHex: '#e6a83a',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'bear_maul',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'guard',
  strideHz: 1.41,
  sway: 0.068,
  lateral: 0.04,
  counter: 0.08,
  tailLag: 0.35,
  crestLag: 0.22,
  breathHz: 0.36,
  breath: 0,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.21,
  recovery: 0.52,
  availableActions: AVAILABLE_ACTIONS,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.24, 0.26], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.36 }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.34], ry: [-0.30, 0.30], rz: [-0.20, 0.20], bend: 0.42 }),
  neck: jointLimits('neck', false, { rx: [-0.32, 0.40], ry: [-0.40, 0.40], rz: [-0.20, 0.20], bend: 0.50 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.42], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.56 }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.20, 0.24], ry: [-0.26, 0.26], rz: [-0.22, 0.26], bend: 0.36 }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.20, 0.24], ry: [-0.26, 0.26], rz: [-0.26, 0.22], bend: 0.36 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.46, 0.90], ry: [-0.40, 0.40], rz: [-0.56, 0.28], bend: 1.50 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.46, 0.90], ry: [-0.40, 0.40], rz: [-0.28, 0.56], bend: 1.50 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.30, 0.04], ry: [-0.26, 0.26], rz: [-0.20, 0.20], bend: 1.36 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.30, 0.04], ry: [-0.26, 0.26], rz: [-0.20, 0.20], bend: 1.36 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.74, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.84 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.74, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.84 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.90], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.94 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.90], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.94 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.48 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.48 }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VS, 1.5 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VS, 1.5 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0.056, -0.504, 0.168]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([-0.056, -0.504, 0.168]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'back_high', bone: 'torso', at: Object.freeze([0, 0.784, -0.364]), up: UP_VEC, forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.56, -0.336]), up: UP_VEC, forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.112, 0]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.028, 0.336]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'snout', bone: 'head', at: Object.freeze([0, 0.028, 0.336]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 0.336, 0.056]), up: UP_VEC, forward: FWD_VEC }),
  ]),
});

export const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.056, -0.504, 0.168]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.056, -0.504, 0.168]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.784, -0.364]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.336, 0.056]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.70, y: 0, z: -0.532 }),
  max: Object.freeze({ x: 0.70, y: 2.296, z: 0.728 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const TONES = Object.freeze({
  mossLit: makeTone('plaster', 0x6b847c, 0.012),
  mossMain: makeTone('plaster', 0x4d635d, 0.012),
  mossShade: makeTone('plaster', 0x344641, 0.010),
  cavernLit: makeTone('plaster', 0x6a7482, 0.012),
  cavernMain: makeTone('plaster', 0x4e5764, 0.012),
  cavernShade: makeTone('plaster', 0x333a44, 0.010),
  bellyLit: makeTone('plaster', 0x829890, 0.012),
  charScar: makeTone('plaster', 0x241b1a, 0.010),
  peltLit: makeTone('fur', 0x6a4c37, 0.014),
  peltMain: makeTone('fur', 0x4b3425, 0.014),
  boneLit: makeTone('ashlar', 0xece2cc, 0.010),
  boneMid: makeTone('ashlar', 0xc6baa3, 0.012),
  boneBase: makeTone('ashlar', 0x8e836f, 0.012),
  iceLit: makeTone('glaze', 0xc2ebfa, 0.012),
  iceMain: makeTone('glaze', 0x70add0, 0.014),
  iceShade: makeTone('glaze', 0x3c728e, 0.012),
  cragLit: makeTone('ashlar', 0x84898f, 0.014),
  cragMain: makeTone('ashlar', 0x5c6066, 0.014),
  cragShade: makeTone('ashlar', 0x3c4045, 0.012),
  ironRust: makeTone('metal', 0x734a36, 0.014),
  ironDark: makeTone('metal', 0x454c56, 0.012),
  ironLit: makeTone('metal', 0x99a3b0, 0.012),
  brassGold: makeTone('metal', 0xd1a23f, 0.012),
  haftWood: makeTone('timber', 0x634128, 0.014),
  haftDark: makeTone('timber', 0x3d2718, 0.012),
  clawDark: makeTone('ashlar', 0x2a2724, 0.010),
  soleDark: makeTone('plaster', 0x232928, 0.010),
  mouthDark: makeTone('plaster', 0x241218, 0.010),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty) ? raw.specialty : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'cavern_slate' ? 'cavern_slate' : null;
  return { familyId: 'troll', rank, specialty, form, regional };
}

function makeEliteTrollShaders(isCavern) {
  const hide = makeSegmentedShader({
    lit: isCavern ? TONES.cavernLit : TONES.mossLit,
    main: isCavern ? TONES.cavernMain : TONES.mossMain,
    shade: isCavern ? TONES.cavernShade : TONES.mossShade,
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'skin_living',
  });
  const belly = makeSegmentedShader({
    lit: TONES.bellyLit,
    main: isCavern ? TONES.cavernLit : TONES.mossLit,
    shade: isCavern ? TONES.cavernShade : TONES.mossShade,
    litThreshold: 0.26,
    shadeThreshold: -0.30,
    mat: 'skin_living',
  });
  const pelt = makeSegmentedShader({
    lit: TONES.peltLit,
    main: TONES.peltMain,
    shade: TONES.peltMain,
    litThreshold: 0.30,
    shadeThreshold: -0.25,
    mat: 'fur',
  });
  const bone = makeSegmentedShader({
    lit: TONES.boneLit,
    main: TONES.boneMid,
    shade: TONES.boneBase,
    litThreshold: 0.28,
    shadeThreshold: -0.28,
    mat: 'ashlar',
  });
  const ice = makeSegmentedShader({
    lit: TONES.iceLit,
    main: TONES.iceMain,
    shade: TONES.iceShade,
    litThreshold: 0.26,
    shadeThreshold: -0.28,
    mat: 'ice',
  });
  const crag = makeSegmentedShader({
    lit: TONES.cragLit,
    main: TONES.cragMain,
    shade: TONES.cragShade,
    litThreshold: 0.28,
    shadeThreshold: -0.26,
    mat: 'stone',
  });
  const iron = makeSegmentedShader({
    lit: TONES.ironLit,
    main: TONES.ironDark,
    shade: TONES.ironRust,
    litThreshold: 0.30,
    shadeThreshold: -0.26,
    mat: 'forged_metal',
  });
  const wood = makeSegmentedShader({
    lit: TONES.haftWood,
    main: TONES.haftWood,
    shade: TONES.haftDark,
    litThreshold: 0.30,
    shadeThreshold: -0.26,
    mat: 'timber',
  });
  return { hide, belly, pelt, bone, ice, crag, iron, wood };
}

function animateTrollElite(handle, t, clip, actionT) {
  const earL = handle.joints.ear_L;
  const earR = handle.joints.ear_R;
  const torso = handle.joints.torso;
  const armR = handle.joints.arm_R_upper;
  const armL = handle.joints.arm_L_upper;
  const foreR = handle.joints.arm_R_lower;
  const foreL = handle.joints.arm_L_lower;

  const earFlop = (clip === 'run' || clip === 'attack_charge')
    ? 0.14 * Math.sin(t * 6.0)
    : 0.04 * Math.sin(t * 2.0);
  if (earL) earL.rotation.z = -earFlop;
  if (earR) earR.rotation.z = earFlop;

  if (clip === 'attack' || clip === 'attack_stomp' || clip === 'attack_claw_r') {
    const smash = Math.sin(actionT * 5.0);
    if (torso) torso.rotation.x = 0.16 * Math.max(0, smash);
    if (armR) {
      armR.rotation.x = -1.16 + 0.66 * smash;
      armR.rotation.z = 0.18;
    }
    if (foreR) foreR.rotation.x = -0.34;
  } else if (clip === 'attack_claw_l') {
    const swipe = Math.sin(actionT * 5.2);
    if (armL) armL.rotation.x = -0.98 + 0.56 * swipe;
    if (foreL) foreL.rotation.x = -0.32;
  } else if (clip === 'roar' || clip === 'special') {
    const bellow = 0.5 + 0.5 * Math.sin(actionT * 4.2);
    if (armL) armL.rotation.x = -0.82 * bellow;
    if (armR) armR.rotation.x = -0.92 * bellow;
  } else if (clip === 'idle' || clip === 'guard') {
    if (foreL) foreL.rotation.x = -0.18;
    if (foreR) foreR.rotation.x = -0.22;
  }
}

export function buildVisual(ctx = {}) {
  const look = normalizeLook(ctx.look);
  const isLord = look.rank === 'lord';
  const isSpecialist = look.rank === 'specialist';
  const isCavern = look.regional === 'cavern_slate';
  const isCragSpines = look.form === 'crag_spines';
  const isFrostscar = isSpecialist && look.specialty === 'frostscar_brute';
  const isBogRegen = isSpecialist && look.specialty === 'bog_regenerator';
  const isChainBreaker = isSpecialist && look.specialty === 'chain_breaker';
  const useIceSpines = isCragSpines || isFrostscar;
  const hasRegenGlow = isBogRegen || isLord;
  const sh = makeEliteTrollShaders(isCavern);

  const headLoZEven = evenLo(HEAD_LO[2]);
  const zCornea = (EYE_SPEC.zCornea - headLoZEven) % 2 === 1 ? EYE_SPEC.zCornea : EYE_SPEC.zCornea + 1;

  const handle = buildHostileBipedRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate: animateTrollElite,
    sculpt(part) {
      // 1. PELVIS: heavy riveted iron-banded waist girdle, tattered pelt loincloth & hip bone shards
      part('pelvis', 'root', [0, 32, 0], [-16, 20, -12], [16, 42, 13], 'skin_living', (h) => {
        h.superEllipsoid(0, 33.4, 0.2, 11.4, 6.4, 8.2, 2.2, sh.hide, 'skin_living');
        // Heavy riveted iron waist girdle
        h.superEllipsoid(0, 37.6, 0.4, 12.2, 2.6, 8.8, 2.45, (x, y, z, nx, ny, nz) => {
          if (y === 37 && (Math.abs(x) === 9 || x === 0)) return { color: TONES.brassGold(x, y, z), mat: 'forged_metal' };
          return sh.iron(x, y, z, nx, ny, nz);
        }, 'forged_metal');
        // Tattered fur pelt loincloth flaps
        for (let y = 23; y <= 35; y += 1) {
          const halfW = 6.8 - Math.max(0, 29 - y) * 0.42;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            if (Math.abs(x) > halfW) continue;
            if (y === 23 && Math.abs(x) % 3 === 0) continue;
            h.point(x, y, 8.4, sh.pelt, 'fur');
            h.point(x, y, 7.4, sh.pelt, 'fur');
            h.point(x, y + 1, -8.4, sh.pelt, 'fur');
            h.point(x, y + 1, -7.4, sh.pelt, 'fur');
          }
        }
        // Hanging hip bone/iron trophy shards
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 11.4, y: 36.8, z: 1.5, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.1 },
              { x: s * 12.6, y: 29.8, z: 2.2, rx: 1.25, ry: 1.3, rz: 1.25, p: 2.05 },
            ],
            sh.bone,
            'forged_metal',
          );
        }
      });

      // 2. TORSO: massive scarred barrel torso, jagged dorsal spines, iron breaker chains & skull pauldrons
      part('torso', 'pelvis', [0, 40, 0], [-22, 36, -19], [22, 82, 16], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 40.0, z: 0.6, rx: 10.6, ry: 5.4, rz: 7.8, p: 2.2 },
            { x: 0, y: 50.0, z: 2.8, rx: 13.6, ry: 7.8, rz: 9.8, p: 2.15 },
            { x: 0, y: 60.5, z: 2.0, rx: 15.6, ry: 8.6, rz: 10.2, p: 2.2 },
            { x: 0, y: 69.0, z: -2.4, rx: 14.8, ry: 6.8, rz: 9.2, p: 2.2 },
            { x: 0, y: 73.5, z: -4.8, rx: 10.6, ry: 4.8, rz: 6.8, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => {
            // Diagonal dark charred battle-scar across left pectoral
            if (z >= 6 && Math.abs((x + 5) + (y - 56) * 0.6) <= 1.2 && y >= 50 && y <= 65) {
              if (hasRegenGlow && Math.abs((x + 5) + (y - 56) * 0.6) <= 0.55) {
                return { color: PAL.regenBright, mat: 'emissive_rune' };
              }
              return TONES.charScar(x, y, z);
            }
            if (z >= 6 && Math.abs(x) <= 7.0 && y <= 57) return sh.belly(x, y, z, nx, ny, nz);
            return sh.hide(x, y, z, nx, ny, nz);
          },
          'skin_living',
        );

        // Jagged dorsal spine ridge peaks (`ice` on `crag_spines`/`frostscar_brute`, `ashlar` bone on `base`)
        const spineMat = useIceSpines ? 'ice' : 'ashlar';
        const spineShade = useIceSpines ? sh.ice : sh.bone;
        const spTopY = isCragSpines || isLord ? 81.2 : 79.0;
        for (const [sy, sz, dy, dz, rBase] of [
          [72.5, -4.8, spTopY - 72.5, -5.2, 2.8],
          [66.0, -7.2, 5.2, -6.2, 2.6],
          [56.5, -7.6, 3.6, -5.8, 2.5],
        ]) {
          h.sculptChain(
            [
              { x: 0, y: sy, z: sz, rx: rBase, ry: rBase, rz: rBase, p: 2.15 },
              { x: 0, y: sy + dy, z: sz + dz, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
            ],
            spineShade,
            spineMat,
          );
        }
        // Flanking dorsal crag spines on `crag_spines` / `frostscar_brute` / `lord`
        if (useIceSpines || isLord) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 6.5, y: 70.0, z: -5.2, rx: 2.6, ry: 2.6, rz: 2.6, p: 2.15 },
                { x: s * 10.2, y: 76.8, z: -9.8, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
              ],
              spineShade,
              spineMat,
            );
          }
        }

        // Extra toxic-emerald regeneration fissures & protruding bog-spore ridges on `bog_regenerator` and `lord`
        if (hasRegenGlow) {
          h.box(-1, 52, 10, 1, 61, 12, PAL.regenGlow, 'emissive_rune');
          if (isBogRegen) {
            h.box(-4, 57, 10, 4, 59, 14, PAL.regenBright, 'emissive_rune');
            for (const s of [-1, 1]) {
              h.sculptChain(
                [
                  { x: s * 6.8, y: 69.5, z: -6.8, rx: 3.1, ry: 3.0, rz: 3.0, p: 2.15 },
                  { x: s * 8.4, y: 74.8, z: -12.6, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.1 },
                ],
                (x, y, z, nx, ny, nz) => (z <= -10.5 || y >= 73.5 ? { color: PAL.regenGlow, mat: 'emissive_rune' } : sh.hide(x, y, z, nx, ny, nz)),
                'skin_living',
              );
            }
          }
        }

        // Heavy forged iron breaker chain slung PROUD across chest & back
        const chainTone = isLord ? TONES.brassGold : sh.iron;
        h.sculptChain(
          [
            { x: -11.6, y: 69.0, z: 7.4, rx: 1.9, ry: 1.8, rz: 1.9, p: 2.25 },
            { x: -1.6, y: 58.0, z: 12.6, rx: 1.95, ry: 1.85, rz: 1.9, p: 2.25 },
            { x: 9.2, y: 45.8, z: 10.6, rx: 1.9, ry: 1.85, rz: 1.9, p: 2.25 },
          ],
          chainTone,
          'forged_metal',
        );
        h.sculptChain(
          [
            { x: -11.6, y: 69.0, z: -7.4, rx: 1.9, ry: 1.8, rz: 1.9, p: 2.25 },
            { x: 0.0, y: 57.5, z: -12.0, rx: 1.95, ry: 1.85, rz: 1.9, p: 2.25 },
            { x: 9.2, y: 45.8, z: -9.8, rx: 1.9, ry: 1.85, rz: 1.9, p: 2.25 },
          ],
          chainTone,
          'forged_metal',
        );
        // Crossed second iron breaker chain on `chain_breaker` and `lord`
        if (isChainBreaker || isLord) {
          h.sculptChain(
            [
              { x: 11.6, y: 69.0, z: 7.4, rx: 1.9, ry: 1.8, rz: 1.9, p: 2.25 },
              { x: 1.2, y: 57.0, z: 12.8, rx: 1.95, ry: 1.85, rz: 1.9, p: 2.25 },
              { x: -9.2, y: 45.8, z: 10.6, rx: 1.9, ry: 1.85, rz: 1.9, p: 2.25 },
            ],
            sh.iron,
            'forged_metal',
          );
        }

        // Horned beast-skull pauldrons lashed to broad shoulders (L = -X, R = +X)
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 15.2, 69.0, 0.2, 5.4, 4.6, 5.6, 2.2, (x, y, z, nx, ny, nz) => {
            if (z >= 4.0 && Math.abs(x - s * 15.5) <= 1.5 && y >= 68 && y <= 70) {
              return TONES.charScar(x, y, z);
            }
            return sh.bone(x, y, z, nx, ny, nz);
          }, 'ashlar');
          // Sweeping shoulder skull horn (LOD1-safe thickness)
          h.sculptChain(
            [
              { x: s * 16.0, y: 71.0, z: -0.4, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.15 },
              { x: s * 19.4, y: 76.8, z: -2.4, rx: 1.3, ry: 1.35, rz: 1.3, p: 2.1 },
            ],
            sh.bone,
            'ashlar',
          );
        }
      });

      // 3. NECK: thick forward-jutting bull-neck ringed by shattered iron collar shackle
      part('neck', 'torso', [0, 65, 5], [-9, 60, -4], [9, 73, 14], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 63.5, z: 3.0, rx: 6.6, ry: 4.5, rz: 5.8, p: 2.2 },
            { x: 0, y: 66.8, z: 7.0, rx: 6.0, ry: 4.2, rz: 5.2, p: 2.2 },
            { x: 0, y: 69.5, z: 10.0, rx: 5.6, ry: 4.0, rz: 5.0, p: 2.15 },
          ],
          sh.hide,
          'skin_living',
        );
        // Shattered iron neck shackle ring
        h.superEllipsoid(0, 66.2, 6.4, 6.8, 1.4, 6.0, 2.35, sh.iron, 'forged_metal');
        h.box(-1, 64, 12, 1, 66, 13, TONES.ironLit, 'forged_metal');
      });

      // 4. HEAD: scarred low-browed skull, bone-horned brow trophies, solid underbite tusks & Style A eyes
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 70.2, z: 6.0, rx: 5.8, ry: 5.4, rz: 5.0, p: 2.15 },
            { x: 0, y: 70.4, z: 11.4, rx: 7.2, ry: 6.4, rz: 5.6, p: 2.2 },
            { x: 0, y: 69.2, z: 14.8, rx: 6.4, ry: 5.4, rz: 4.0, p: 2.25 },
          ],
          sh.hide,
          'skin_living',
        );
        // Solid heavy underbite lower jaw & chin integrated into head (ZERO jaw bone)
        h.sculptChain(
          [
            { x: 0, y: 63.4, z: 11.4, rx: 6.2, ry: 3.1, rz: 4.2, p: 2.25 },
            { x: 0, y: 62.4, z: 16.2, rx: 5.6, ry: 2.8, rz: 3.8, p: 2.3 },
            { x: 0, y: 62.4, z: 19.8, rx: 4.6, ry: 2.4, rz: 2.6, p: 2.35 },
          ],
          sh.hide,
          'skin_living',
        );
        h.box(-3, 65, 18, 3, 65, 20, TONES.mouthDark, 'skin_living');

        // Huge upturned yellowed-ivory war-tusks
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.4, y: 64.0, z: 17.8, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.1 },
              { x: s * 6.2, y: 67.2, z: 20.0, rx: 1.35, ry: 1.35, rz: 1.3, p: 2.1 },
              { x: s * 6.8, y: 71.8, z: 19.8, rx: 0.95, ry: 1.05, rz: 0.95, p: 2.05 },
            ],
            sh.bone,
            'ashlar',
          );
        }

        // Bulbous hooked troll nose overhanging mouth
        h.sculptChain(
          [
            { x: 0, y: 69.8, z: 17.8, rx: 2.0, ry: 1.9, rz: 1.8, p: 2.15 },
            { x: 0, y: 67.8, z: 21.2, rx: 2.2, ry: 2.0, rz: 2.0, p: 2.15 },
            { x: 0, y: 65.4, z: 22.4, rx: 1.75, ry: 1.75, rz: 1.75, p: 2.1 },
          ],
          sh.hide,
          'skin_living',
        );

        // Heavy overhanging brow ridge strictly above eye lids (y >= 72)
        h.superEllipsoid(0, 73.6, 14.5, 6.6, 1.9, 3.2, 2.3, isCavern ? TONES.cavernShade : TONES.mossShade, 'skin_living');

        // Bone-horned brow trophies sweeping upward and back from forehead
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.8, y: 75.2, z: 14.4, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
              { x: s * 5.8, y: 78.2, z: 12.2, rx: 1.05, ry: 1.15, rz: 1.05, p: 2.1 },
              { x: s * 7.2, y: 80.2, z: 9.8, rx: 0.75, ry: 0.85, rz: 0.75, p: 2.05 },
            ],
            sh.bone,
            'ashlar',
          );
        }

        // Style A recessed amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        h.placeForwardEyePair({
          xStartAbs: EYE_SPEC.xStartAbs,
          yEven: EYE_SPEC.yEven,
          zCornea,
          widthX: EYE_SPEC.widthX,
          heightY: EYE_SPEC.heightY,
          depthZ: EYE_SPEC.depthZ,
          eyeStyle: 'cornea',
          irisHex: PAL.irisHex,
          pupilHex: PAL.pupilHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
        });
        // Clear symmetric LOD1 sightline corridors directly ahead of eye sockets (keep brow row yEven+2 intact)
        h.clearBox(-5, EYE_SPEC.yEven, zCornea + 1, -4, EYE_SPEC.yEven + 1, zCornea + 2);
        h.clearBox(4, EYE_SPEC.yEven, zCornea + 1, 5, EYE_SPEC.yEven + 1, zCornea + 2);
        // Seal outer orbital cheek walls so LOD1 eyes emit strictly forward (+Z) normals
        h.box(-6, EYE_SPEC.yEven, zCornea - 1, -6, EYE_SPEC.yEven + 1, zCornea, sh.hide, 'skin_living');
        h.box(6, EYE_SPEC.yEven, zCornea - 1, 6, EYE_SPEC.yEven + 1, zCornea, sh.hide, 'skin_living');
      });

      // 5. POINTED DROOPING TROLL EARS (`ear_L`, `ear_R`)
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const loX = s < 0 ? -16 : 4;
        const hiX = s < 0 ? -4 : 16;
        part(`ear_${side}`, 'head', [s * 6, 71, 9], [loX, 65, 3], [hiX, 75, 13], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: s * 5.4, y: 70.8, z: 9.4, rx: 2.2, ry: 2.3, rz: 2.1, p: 2.15 },
              { x: s * 10.0, y: 69.8, z: 8.0, rx: 1.9, ry: 2.0, rz: 1.7, p: 2.15 },
              { x: s * 14.2, y: 67.2, z: 6.2, rx: 1.15, ry: 1.35, rz: 1.15, p: 2.05 },
            ],
            sh.hide,
            'skin_living',
          );
        });
      }

      // 6. ARMS: shattered iron wrist shackles + colossal iron-bound crag-stone war-maul on `arm_R_lower`
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const sxIn = s * 13.0;
        const sx = s * 17.0;
        const ex = s * 19.0;
        const xLo = s < 0 ? -25 : 11;
        const xHi = s < 0 ? -11 : 25;

        part(`arm_${side}_upper`, 'torso', [sx, 61, 2], [xLo, 35, -7], [xHi, 68, 10], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: sxIn, y: 62.0, z: 1.8, rx: 5.2, ry: 5.0, rz: 5.0, p: 2.2 },
              { x: sx, y: 60.0, z: 2.2, rx: 4.9, ry: 4.6, rz: 4.7, p: 2.2 },
              { x: ex, y: 48.0, z: 2.8, rx: 4.3, ry: 4.4, rz: 4.3, p: 2.2 },
              { x: ex, y: 37.5, z: 3.6, rx: 4.1, ry: 4.1, rz: 4.1, p: 2.2 },
            ],
            sh.hide,
            'skin_living',
          );
        });

        const isMaulArm = side === 'R';
        part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 37, 3], [xLo, 12, -5], [xHi, 45, isMaulArm ? 26 : 16], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: ex, y: 39.2, z: 3.6, rx: 4.0, ry: 4.0, rz: 4.0, p: 2.2 },
              { x: ex, y: 28.5, z: 5.6, rx: 4.3, ry: 4.4, rz: 4.3, p: 2.25 },
              { x: ex, y: 20.0, z: 7.4, rx: 4.0, ry: 3.7, rz: 4.1, p: 2.3 },
            ],
            sh.hide,
            'skin_living',
          );
          // Shattered iron wrist shackle cuff
          h.superEllipsoid(ex, 26.2, 6.2, 4.8, 1.9, 4.8, 2.4, sh.iron, 'forged_metal');
          // Heavy clawed fist
          h.superEllipsoid(ex, 18.6, 8.6, 4.0, 3.5, 4.2, 2.35, isCavern ? TONES.cavernShade : TONES.mossShade, 'skin_living');

          if (!isMaulArm) {
            // Dangling broken chain link from left wrist shackle
            h.sculptChain(
              [
                { x: ex - 4.4, y: 25.5, z: 6.2, rx: 1.15, ry: 1.2, rz: 1.15, p: 2.2 },
                { x: ex - 4.8, y: 20.5, z: 6.0, rx: 1.05, ry: 1.3, rz: 1.05, p: 2.2 },
                { x: ex - 4.2, y: 16.5, z: 6.2, rx: 0.95, ry: 1.1, rz: 0.95, p: 2.1 },
              ],
              sh.iron,
              'forged_metal',
            );
            // Three thick stone-bone tearing claws (`ashlar`)
            for (const dx of [-2.6, 0, 2.6]) {
              h.sculptChain(
                [
                  { x: ex + dx, y: 17.0, z: 11.2, rx: 1.05, ry: 1.05, rz: 1.05, p: 2.1 },
                  { x: ex + dx, y: 14.5, z: 13.8, rx: 0.8, ry: 0.9, rz: 0.85, p: 2.05 },
                ],
                TONES.clawDark,
                'ashlar',
              );
            }
          } else {
            // Knuckle claws rendered dark forged/obsidian iron to preserve tight draw budget
            for (const dx of [-2.4, 0, 2.4]) {
              h.box(ex + dx, 15, 11, ex + dx, 17, 13, TONES.ironDark, 'forged_metal');
            }
            // Colossal iron-bound crag-stone war-maul angled forward & upward
            h.sculptChain(
              [
                { x: ex + 1, y: 15.0, z: 5.0, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.1 },
                { x: ex + 1, y: 23.0, z: 11.2, rx: 1.65, ry: 1.65, rz: 1.65, p: 2.15 },
                { x: ex + 1, y: 31.0, z: 17.6, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.15 },
                { x: ex + 1, y: 36.0, z: 21.6, rx: 1.7, ry: 1.7, rz: 1.7, p: 2.15 },
              ],
              sh.wood,
              'timber',
            );
            // Massive beveled crag-stone boulder maul head
            h.superEllipsoid(ex + 2, 35.0, 20.6, 5.8, 5.0, 4.6, 2.65, sh.crag, 'stone');
            // Heavy forged-iron cross-straps binding the crag maul head
            h.superEllipsoid(ex + 2, 35.0, 20.6, 6.1, 1.6, 4.9, 2.6, sh.iron, 'forged_metal');
            h.superEllipsoid(ex + 2, 35.0, 20.6, 1.8, 5.3, 4.9, 2.6, sh.iron, 'forged_metal');
          }
        });
      }

      // 7. STOUT PILLAR LEGS, SHIN WRAPS & BROAD FLAT 3-TOED TROLL FEET (`y = 0..2`)
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const hx = s * 8.0;
        const xLegLo = Math.floor(hx) - 6;
        const xLegHi = Math.ceil(hx) + 6;

        part(`leg_${side}_upper`, 'pelvis', [hx, 30, 0], [xLegLo, 13, -7], [xLegHi, 36, 8], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: hx, y: 33.4, z: 0.0, rx: 5.0, ry: 4.5, rz: 5.0, p: 2.2 },
              { x: hx + s * 1.0, y: 23.0, z: 1.0, rx: 4.5, ry: 4.2, rz: 4.6, p: 2.2 },
              { x: hx + s * 1.0, y: 15.0, z: 0.8, rx: 4.1, ry: 3.6, rz: 4.2, p: 2.2 },
            ],
            sh.hide,
            'skin_living',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hx + s * 1.0, 15, 1], [xLegLo, 3, -6], [xLegHi, 19, 8], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: hx + s * 1.0, y: 16.5, z: 0.8, rx: 4.0, ry: 3.5, rz: 4.1, p: 2.2 },
              { x: hx + s * 1.0, y: 5.0, z: 0.4, rx: 3.9, ry: 3.0, rz: 4.0, p: 2.25 },
            ],
            (x, y, z, nx, ny, nz) => {
              // Armored forged-iron / hide shin-wrap bands over thick troll calves
              if (y >= 8 && y <= 13) {
                return { color: (y === 8 || y === 13) ? TONES.ironDark(x, y, z) : TONES.peltMain(x, y, z), mat: 'skin_living' };
              }
              return sh.hide(x, y, z, nx, ny, nz);
            },
            'skin_living',
          );
        });

        part(`foot_${side}`, `leg_${side}_lower`, [hx + s * 1.0, 5, 0], [xLegLo, 0, -5], [xLegHi, 7, 10], 'skin_living', (h) => {
          h.sculptGroundedFoot({
            xHip: hx + s * 1.0,
            ankleY: 5,
            zAnkle: 0.4,
            zFoot: 1.5,
            footH: 2,
            footRx: 4.4,
            footRz: 5.2,
            style: 'flat_troll',
            footShade: sh.hide,
            soleShade: TONES.soleDark,
            clawShade: TONES.clawDark,
            footMat: 'skin_living',
            clawMat: 'skin_living',
          });
        });
      }
    },
  });

  handle.groundOffsetY = 0;
  handle.eyeless = false;
  return handle;
}

export const ASSET_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '霜痕巨魔首领',
  nameEn: 'Frostscar Troll Chieftain',
  lore: '沼泽溶洞与雪隘深处的巍峨霜痕巨魔首领，驼背骨棘脊峰高耸，胸背火灼焦痕间脉动荧光绿再生脉纹，身缠锈铁锁链与兽颅护肩，石骨指节巨爪摧岩裂石。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'large_beast',
  speciesId: 'troll',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  combatStats: Object.freeze({
    level: 9,
    maxHp: 136,
    ac: 16,
    speed: 8.6,
    abilities: Object.freeze({ STR: 22, DEX: 10, CON: 21, INT: 8, WIS: 11, CHA: 10 }),
    actions: Object.freeze(['attack_stomp', 'attack_charge', 'roar']),
    xpReward: 580,
  }),
  tags: ['creature', 'fauna', 'troll', 'elite', 'biped', 'marsh', 'cavern', 'snow_pass'],
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') return buildVisual(id);
  return buildVisual(ctx);
}

export function createInstance(ctx = {}) {
  const inst = ASSET_ENTRY.createInstance();
  if (ctx?.look) {
    inst.look = normalizeLook(ctx.look);
  }
  return inst;
}
