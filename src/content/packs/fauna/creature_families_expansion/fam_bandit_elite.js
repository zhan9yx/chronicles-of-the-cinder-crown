/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_bandit_elite.js
 * Wave-CR-04 clean rebuild using `hostileBipedRigKit.js` (`0.024m/v`).
 *
 * Asset: `cfam_bandit_elite` (铁刃强盗匪首 / Ironblade Bandit Captain Elite)
 * Burly highway raider captain (~2.28-2.33m tall):
 * - Broad studded leather cuirass with forged-iron chest bands, diagonal
 *   baldric strap, shaggy wolf-fur shoulder mantle, dual bulging hip coin
 *   pouches, and riveted forged-iron pauldrons (`forged_metal`).
 * - Crimson lower-face bandana mask, forged iron browband, low-profile outlaw
 *   captain cap (`base`) OR sweeping upturned brass-trimmed plumed tricorne
 *   captain hat (`plumed_tricorne`, twin plumes on `highway_king`).
 * - Billowing 2-segment highwayman cloak (`tail_0`, `tail_1`) clearly colored
 *   across plain charcoal, `canyon_dust` sienna, and `night_cloak` indigo.
 * - Twin heavy curved forged-iron scimitars in both gauntlets, armored shin
 *   greaves, and heavy iron-capped boots grounded flush at `y = 0..2`.
 * - Style A amber `eye_cornea` (ID 30) + `eyelid_skin` (ID 31) eyes; ZERO
 *   separate `jaw` bone. Differentiates ALL 18 `VARIANT_MATRIX` looks.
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

export const ASSET_ID = 'cfam_bandit_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'fabric',
  'forged_metal',
  'skin_living',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['elite', 'raider_captain', 'highway_king']);
const FORMS = Object.freeze(['base', 'plumed_tricorne']);
const COATS = Object.freeze([null, 'canyon_dust', 'night_cloak']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'bandit',
  rank: 'elite',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  for (const form of FORMS) {
    for (const regional of COATS) {
      const tuple = Object.freeze({
        familyId: 'bandit',
        rank,
        specialty: null,
        form,
        regional,
      });
      ALL_COVERED_LOOKS.push(tuple);
      if (!(rank === 'elite' && form === 'base' && regional === null)) {
        EXPLICIT_LOOKS.push(tuple);
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'bandit',
  speciesId: 'bandit',
  assetId: ASSET_ID,
  voxelSizeMeters: VS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'bandit',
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
  'prowl',
  'backstep',
  'attack_charge',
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
  nocturnalDilate: 0.2,
  nightGlow: 0.0,
  moodTint: 'hazel',
});

export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: INTELLIGENCE_TIER,
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const HEAD_PIVOT = Object.freeze([0, 76, 1]);
const HEAD_LO = Object.freeze([-12, 70, -10]);
const HEAD_HI = Object.freeze([12, 97, 13]);

// evenLo(HEAD_LO[2]) = -10 -> odd zCornea = 7 pairs [6, 7] into one LOD1 bin.
// evenLo(HEAD_LO[1]) = 70 -> even yEven = 78 pairs [78, 79] into one LOD1 bin.
const EYE_SPEC = Object.freeze({
  xStartAbs: 2,
  yEven: 78,
  zCornea: 7,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

const PAL = Object.freeze({
  irisHex: 0xe6b25c,
  pupilHex: 0x160f0c,
  glintHex: 0xfff8e6,
  lidHex: 0x8f664b,
  browHex: 0x2a1f18,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'Round',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createHostileExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#8f664b',
  lashHex: '#201612',
  lipHex: '#5a2424',
  backingHex: '#1c1412',
  eyeGlow01: 0.15,
  eyeGlowHex: '#e6b25c',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.52,
  sway: 0.052,
  lateral: 0.02,
  counter: 0.088,
  tailLag: 0.6,
  crestLag: 0.18,
  breathHz: 0.38,
  breath: 0.009,
  curiosity: 0.2,
  windup: 0.4,
  strike: 0.17,
  recovery: 0.44,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: Object.freeze(['yawn', 'doze']),
  eyeProfile: EYE_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 2 * VS, 8 * VS]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'snout', bone: 'head', at: Object.freeze([0, 2 * VS, 8 * VS]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0.024, -0.312, 0.168]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([-0.024, -0.312, 0.168]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.432, -0.216]), up: UP_VEC, forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.096, 0]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 0.408, 0.024]), up: UP_VEC, forward: FWD_VEC }),
  ]),
});
export const MOTION_FIT = motionFit;

export const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.024, -0.312, 0.168]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.024, -0.312, 0.168]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.432, -0.216]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.408, 0.024]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.60, y: 0, z: -0.504 }),
  max: Object.freeze({ x: 0.60, y: 2.328, z: 0.72 }),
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

const ELITE_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.32 }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.38 }),
  neck: jointLimits('neck', false, { rx: [-0.30, 0.36], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.30, 0.36], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.52 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.08, 0.14], ry: [-0.18, 0.18], rz: [-0.10, 0.10], bend: 0.24 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.12, 0.18], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.28 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.18, 0.86], ry: [-0.38, 0.38], rz: [-0.52, 0.28], bend: 1.30 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.18, 0.86], ry: [-0.38, 0.38], rz: [-0.28, 0.52], bend: 1.30 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.18, 0.04], ry: [-0.20, 0.20], rz: [-0.16, 0.16], bend: 1.24 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.18, 0.04], ry: [-0.20, 0.20], rz: [-0.16, 0.16], bend: 1.24 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.62, 0.62], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.72 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.62, 0.62], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.72 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.78], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.82 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.78], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.82 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.36, 0.36], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.42 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.36, 0.36], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.42 }),
});

const TONES = Object.freeze({
  skinLit: makeTone('plaster', 0xd6a682, 0.014),
  skinMain: makeTone('plaster', 0xc2906c, 0.014),
  skinShade: makeTone('plaster', 0x996d50, 0.014),
  hairDark: makeTone('fur', 0x261d17, 0.014),
  leatherLit: makeTone('fur', 0x6f4a32, 0.016),
  leatherMain: makeTone('fur', 0x523624, 0.016),
  leatherDark: makeTone('fur', 0x332116, 0.014),
  pouchLit: makeTone('fur', 0x8f623d, 0.016),
  wolfFurLit: makeTone('fur', 0x8e8378, 0.018),
  wolfFurMain: makeTone('fur', 0x695f56, 0.018),
  wolfFurShade: makeTone('fur', 0x47403a, 0.016),
  cloakCharLit: makeTone('silk', 0x404452, 0.016),
  cloakCharMain: makeTone('silk', 0x2a2d37, 0.016),
  cloakCharShade: makeTone('silk', 0x1c1f27, 0.014),
  cloakDustLit: makeTone('silk', 0x9c7956, 0.016),
  cloakDustMain: makeTone('silk', 0x785b3f, 0.016),
  cloakDustShade: makeTone('silk', 0x543e2a, 0.014),
  cloakNightLit: makeTone('silk', 0x2c3652, 0.016),
  cloakNightMain: makeTone('silk', 0x1d2336, 0.016),
  cloakNightShade: makeTone('silk', 0x121624, 0.014),
  maskRedLit: makeTone('silk', 0xb8242a, 0.016),
  maskRedMain: makeTone('silk', 0x8e191e, 0.016),
  maskRedShade: makeTone('silk', 0x5f1014, 0.014),
  maskOchreLit: makeTone('silk', 0xd17f32, 0.016),
  maskOchreMain: makeTone('silk', 0xa65f21, 0.016),
  maskOchreShade: makeTone('silk', 0x734014, 0.014),
  ironLit: makeTone('metal', 0x78828f, 0.016),
  ironMain: makeTone('metal', 0x4e555f, 0.016),
  ironDark: makeTone('metal', 0x333840, 0.014),
  steelEdge: makeTone('metal', 0xc9d4df, 0.014),
  brassGold: makeTone('metal', 0xdba83e, 0.014),
  plumeRed: makeTone('silk', 0xd4262b, 0.014),
  plumeTip: makeTone('silk', 0xf29f9f, 0.012),
  bootSole: makeTone('fur', 0x1c1512, 0.010),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  return {
    familyId: 'bandit',
    rank: RANKS.includes(raw.rank) ? raw.rank : 'elite',
    specialty: null,
    form: FORMS.includes(raw.form) ? raw.form : 'base',
    regional: COATS.includes(raw.regional) ? raw.regional : null,
  };
}

function makeEliteShaders(look) {
  const isDust = look.regional === 'canyon_dust';
  const isNight = look.regional === 'night_cloak';

  const skin = makeSegmentedShader({
    lit: TONES.skinLit,
    main: TONES.skinMain,
    shade: TONES.skinShade,
    litThreshold: 0.36,
    shadeThreshold: -0.26,
    mat: 'skin_living',
  });
  const leather = makeSegmentedShader({
    lit: TONES.leatherLit,
    main: TONES.leatherMain,
    shade: TONES.leatherDark,
    litThreshold: 0.34,
    shadeThreshold: -0.24,
    mat: 'fur',
  });
  const leatherDark = makeSegmentedShader({
    lit: TONES.leatherMain,
    main: TONES.leatherDark,
    shade: TONES.bootSole,
    litThreshold: 0.36,
    shadeThreshold: -0.25,
    mat: 'fur',
  });
  const wolfFur = makeSegmentedShader({
    lit: TONES.wolfFurLit,
    main: TONES.wolfFurMain,
    shade: TONES.wolfFurShade,
    litThreshold: 0.32,
    shadeThreshold: -0.26,
    mat: 'fur',
  });
  const cloak = makeSegmentedShader({
    lit: isDust ? TONES.cloakDustLit : isNight ? TONES.cloakNightLit : TONES.cloakCharLit,
    main: isDust ? TONES.cloakDustMain : isNight ? TONES.cloakNightMain : TONES.cloakCharMain,
    shade: isDust ? TONES.cloakDustShade : isNight ? TONES.cloakNightShade : TONES.cloakCharShade,
    litThreshold: 0.32,
    shadeThreshold: -0.26,
    mat: 'fabric',
  });
  const mask = makeSegmentedShader({
    lit: isDust ? TONES.maskOchreLit : TONES.maskRedLit,
    main: isDust ? TONES.maskOchreMain : TONES.maskRedMain,
    shade: isDust ? TONES.maskOchreShade : TONES.maskRedShade,
    litThreshold: 0.30,
    shadeThreshold: -0.28,
    mat: 'fabric',
  });
  const iron = makeSegmentedShader({
    lit: TONES.ironLit,
    main: TONES.ironMain,
    shade: TONES.ironDark,
    litThreshold: 0.30,
    shadeThreshold: -0.26,
    mat: 'forged_metal',
  });
  const blade = makeSegmentedShader({
    lit: TONES.steelEdge,
    main: TONES.ironLit,
    shade: TONES.ironMain,
    litThreshold: 0.28,
    shadeThreshold: -0.28,
    mat: 'forged_metal',
  });
  return { skin, leather, leatherDark, wolfFur, cloak, mask, iron, blade };
}

function animateBanditElite(handle, t, clip, actionT) {
  const torso = handle.joints.torso;
  const armR = handle.joints.arm_R_upper;
  const armL = handle.joints.arm_L_upper;
  const foreR = handle.joints.arm_R_lower;
  const foreL = handle.joints.arm_L_lower;
  const tail0 = handle.joints.tail_0;
  const tail1 = handle.joints.tail_1;

  if (clip === 'attack' || clip === 'attack_claw_r') {
    const slash = Math.sin(actionT * 5.8);
    if (torso) torso.rotation.y = -0.18 * slash;
    if (armR) {
      armR.rotation.x = -0.96 + 0.56 * slash;
      armR.rotation.z = 0.24;
    }
    if (armL) armL.rotation.x = -0.35 - 0.24 * slash;
    if (foreR) foreR.rotation.x = -0.30;
    if (tail0) tail0.rotation.x = 0.16;
    if (tail1) tail1.rotation.x = 0.20;
  } else if (clip === 'attack_claw_l') {
    const slash = Math.sin(actionT * 5.8);
    if (torso) torso.rotation.y = 0.18 * slash;
    if (armL) {
      armL.rotation.x = -0.96 + 0.56 * slash;
      armL.rotation.z = -0.24;
    }
    if (foreL) foreL.rotation.x = -0.30;
  } else if (clip === 'run' || clip === 'attack_charge') {
    if (tail0) {
      tail0.rotation.x = 0.18 + 0.05 * Math.sin(t * 7.2);
      tail0.rotation.y = 0.12 * Math.sin(t * 3.6);
    }
    if (tail1) {
      tail1.rotation.x = 0.20 + 0.06 * Math.sin(t * 7.2 - 0.6);
      tail1.rotation.y = 0.16 * Math.sin(t * 3.6 - 0.7);
    }
  } else if (clip === 'idle' || clip === 'guard') {
    if (foreR) foreR.rotation.x = -0.14 + 0.03 * Math.sin(t * 1.4);
    if (foreL) foreL.rotation.x = -0.14 - 0.03 * Math.sin(t * 1.4);
    if (tail0) tail0.rotation.x = 0.05 + 0.03 * Math.sin(t * 1.6);
    if (tail1) tail1.rotation.x = 0.06 + 0.04 * Math.sin(t * 1.6 - 0.5);
  }
}

export function buildVisual(ctx = {}) {
  const look = normalizeLook(ctx.look);
  const isRaiderCapt = look.rank === 'raider_captain';
  const isHighwayKing = look.rank === 'highway_king';
  const isTricorne = look.form === 'plumed_tricorne';
  const isNight = look.regional === 'night_cloak';
  const sh = makeEliteShaders(look);

  const headLoZEven = evenLo(HEAD_LO[2]);
  const zCornea = (EYE_SPEC.zCornea - headLoZEven) % 2 === 1 ? EYE_SPEC.zCornea : EYE_SPEC.zCornea + 1;

  const handle = buildHostileBipedRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit,
    availableActions: AVAILABLE_ACTIONS,
    limits: ELITE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate: animateBanditElite,
    sculpt(part) {
      // 1. PELVIS: broad gunbelt, gold buckle, dual bulging hip coin pouches & brass-trimmed tasset flaps
      part('pelvis', 'root', [0, 40, 0], [-14, 28, -10], [14, 49, 11], 'fur', (h) => {
        h.superEllipsoid(0, 40.5, 0, 8.6, 5.8, 5.8, 2.25, sh.cloak, 'fur');
        // Heavy studded gunbelt & brass buckle
        h.superEllipsoid(0, 43.8, 0.2, 9.2, 2.1, 6.2, 2.4, sh.leatherDark, 'fur');
        h.box(-2, 42, 6, 2, 45, 7, TONES.brassGold, 'forged_metal');
        // Dual bulging leather loot pouches & cinched gold rims
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 9.8, 38.6, 1.4, 2.6, 3.8, 3.0, 2.2, TONES.pouchLit, 'fur');
          h.box(s * 9 - 1, 42, 0, s * 9 + 1, 43, 3, TONES.brassGold, 'forged_metal');
        }
        // Front & rear leather belt tassets with brass rivet trim
        for (let y = 32; y <= 43; y += 1) {
          const halfW = 5.8 - Math.max(0, 36 - y) * 0.45;
          const isTrim = y <= 33;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            if (Math.abs(x) > halfW) continue;
            h.point(x, y, 6.0, isTrim ? TONES.brassGold : sh.leather, isTrim ? 'forged_metal' : 'fur');
            h.point(x, y, -6.0, isTrim ? TONES.brassGold : sh.leather, isTrim ? 'forged_metal' : 'fur');
          }
        }
      });

      // 2. TORSO: burly studded cuirass, iron chest bands, diagonal baldric, shaggy wolf-fur mantle & trophy chains
      part('torso', 'pelvis', [0, 46, 0], [-16, 42, -12], [16, 74, 13], 'fur', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 44.5,
          waistY: 49.5,
          chestY: 60.0,
          shoulderY: 68.0,
          zPelvis: 0,
          zWaist: 0.2,
          zChest: 1.0,
          zShoulder: 0.4,
          rPelvis: [8.0, 4.2, 5.4],
          rWaist: [6.8, 4.0, 4.7],
          rChest: [10.6, 6.2, 6.1],
          rShoulder: [12.0, 4.2, 5.6],
          shadeFn: (x, y, z, nx, ny, nz) => {
            if (z >= 4 && Math.abs(x) <= 8 && ((y >= 55 && y <= 57) || (y >= 62 && y <= 64))) {
              const isRivet = (y === 56 || y === 63) && (Math.abs(x) === 7 || Math.abs(x) === 3);
              return { color: isRivet ? TONES.brassGold(x, y, z) : TONES.ironMain(x, y, z), mat: 'forged_metal' };
            }
            return sh.leather(x, y, z, nx, ny, nz);
          },
          beltShade: sh.leatherDark,
          beltMat: 'fur',
          mat: 'fur',
        });
        // Diagonal dark iron baldric strap & brass buckle
        h.sculptChain(
          [
            { x: -8.6, y: 66.8, z: 3.8, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.2 },
            { x: 0.0, y: 56.5, z: 7.1, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.2 },
            { x: 7.2, y: 46.8, z: 5.0, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.2 },
          ],
          sh.iron,
          'forged_metal',
        );
        h.box(-1, 56, 7, 1, 58, 8, TONES.brassGold, 'forged_metal');

        // Shaggy wolf-fur shoulder mantle draped broadly across clavicles & upper back
        h.superEllipsoid(0, 67.8, -0.6, 13.6, 3.8, 7.8, 2.2, (x, y, z, nx, ny, nz) => {
          if (z > 4.2 && Math.abs(x) < 4.5) return null;
          return sh.wolfFur(x, y, z, nx, ny, nz);
        }, 'fur');
        // Shaggy wolf-fur tufts cascading over shoulders & upper back
        for (const [sx, sy, sz, rx] of [[-11, 66.4, -6.2, 2.8], [-6, 65.8, -7.8, 2.8], [0, 65.2, -8.2, 3.0], [6, 65.8, -7.8, 2.8], [11, 66.4, -6.2, 2.8]]) {
          h.ellipsoid(sx, sy, sz, rx, 2.8, 2.4, sh.wolfFur, 'fur');
        }
        // Rank-tier gilded trophy chains across cuirass
        if (isRaiderCapt || isHighwayKing) {
          h.sculptChain(
            [
              { x: -8.6, y: 65.5, z: 5.2, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.1 },
              { x: 0.0, y: 58.2, z: 7.8, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.1 },
              { x: 8.6, y: 65.5, z: 5.2, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.1 },
            ],
            TONES.brassGold,
            'forged_metal',
          );
          if (isHighwayKing) {
            h.sculptChain(
              [
                { x: -9.8, y: 62.0, z: 5.2, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.1 },
                { x: 0.0, y: 53.0, z: 8.0, rx: 1.25, ry: 1.25, rz: 1.2, p: 2.1 },
                { x: 9.8, y: 62.0, z: 5.2, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.1 },
              ],
              TONES.brassGold,
              'forged_metal',
            );
            h.box(-2, 52, 8, 2, 55, 9, TONES.brassGold, 'forged_metal');
          }
        }
      });

      // 3-4. BILLOWING 2-SEGMENT HIGHWAYMAN CLOAK (`tail_0` -> `tail_1`, smooth continuous slope)
      part('tail_0', 'torso', [0, 64, -7], [-12, 34, -15], [12, 70, 0], 'fabric', (h) => {
        for (let y = 36; y <= 67; y += 1) {
          const t = (67 - y) / 31;
          const halfW = 7.6 + t * 2.4;
          const zBack = -7.0 - t * 4.0;
          const billow = Math.sin(t * Math.PI * 0.8) * 0.5;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            if (Math.abs(x) > halfW) continue;
            const curve = (Math.abs(x) / Math.max(1, halfW)) * 1.1;
            const z = zBack - billow + curve;
            h.point(x, y, z, sh.cloak, 'fabric');
            h.point(x, y, z + 1, sh.cloak, 'fabric');
            if (y >= 56) h.point(x, y, z + 2, sh.cloak, 'fabric');
          }
        }
        // Deep forward anchor tucked inside torso back (hidden behind mantle, zero LOD1 split)
        h.box(-7, 60, -8, 7, 67, -2, sh.cloak, 'fabric');
      });

      part('tail_1', 'tail_0', [0, 38, -11], [-14, 10, -19], [14, 44, -6], 'fabric', (h) => {
        for (let y = 12; y <= 41; y += 1) {
          const t = (41 - y) / 29;
          const halfW = 9.6 + t * 2.8;
          const zBack = -10.8 - t * 4.6;
          const trim = y <= 14;
          const trimColor = isNight ? TONES.steelEdge : TONES.maskRedMain;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            if (Math.abs(x) > halfW) continue;
            if (y === 12 && Math.abs(x) % 4 === 0) continue;
            const curve = (Math.abs(x) / Math.max(1, halfW)) * 1.1;
            const z = zBack + curve;
            const colFn = trim ? trimColor : sh.cloak;
            h.point(x, y, z, colFn, 'fabric');
            h.point(x, y, z + 1, colFn, 'fabric');
            if (y >= 36) h.point(x, y, z + 2, colFn, 'fabric');
          }
        }
      });

      // 5. NECK: scarf-wrapped sturdy neck bridging torso & head (carries knotted crimson collar scarf)
      part('neck', 'torso', [0, 70, 0], [-7, 65, -6], [7, 78, 8], 'fabric', (h) => {
        h.superEllipsoid(0, 67.4, 2.2, 6.2, 2.1, 4.4, 2.25, sh.mask, 'fabric');
        h.sculptChain(
          [
            { x: 0, y: 67.5, z: 0.4, rx: 4.0, ry: 2.6, rz: 4.0, p: 2.2 },
            { x: 0, y: 72.0, z: 0.8, rx: 3.6, ry: 2.6, rz: 3.6, p: 2.15 },
            { x: 0, y: 76.0, z: 1.0, rx: 3.4, ry: 2.4, rz: 3.4, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => (y <= 72 ? sh.mask(x, y, z, nx, ny, nz) : sh.skin(x, y, z, nx, ny, nz)),
          'fabric',
        );
      });

      // 6. HEAD: crimson bandana mask, forged iron browband, sweeping plumed tricorne hat & Style A eyes
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'skin_living', (h) => {
        // Rugged head cranium & solid lower mask jawline (NO jaw bone)
        h.superEllipsoid(0, 79.0, 1.4, 5.4, 5.8, 5.6, 2.2, (x, y, z, nx, ny, nz) => {
          if (y <= 76 && z >= 1) return sh.mask(x, y, z, nx, ny, nz);
          if (y >= 83 || z <= -2) return { color: TONES.hairDark(x, y, z), mat: 'fabric' };
          return sh.skin(x, y, z, nx, ny, nz);
        }, 'skin_living');

        // Rear mask tie knot
        h.box(-2, 74, -5, 2, 76, -3, sh.mask, 'fabric');

        // Forged iron browband above eyes (sits at y = 82..83, clear of y = 80 upper brow shutter)
        h.superEllipsoid(0, 82.6, 1.4, 5.9, 1.2, 6.0, 2.3, sh.iron, 'forged_metal');
        h.box(-1, 82, 7, 1, 84, 7, TONES.brassGold, 'forged_metal');

        if (isTricorne) {
          // Dramatic wide cocked 3-cornered captain tricorne hat with brass rim & sweeping plume
          for (let y = 84; y <= 87; y += 1) {
            for (let x = -11; x <= 11; x += 1) {
              for (let z = -9; z <= 11; z += 1) {
                const dz = z - 1;
                const ang = Math.atan2(dz, x);
                const rMax = 8.8 + 2.5 * Math.cos(3 * (ang - Math.PI * 0.5));
                const r = Math.hypot(x, dz);
                if (r <= rMax && (y === 84 || r >= rMax - 2.0)) {
                  const rim = r >= rMax - 1.2;
                  h.point(x, y, z, rim ? TONES.brassGold : TONES.leatherDark, rim ? 'forged_metal' : 'fur');
                }
              }
            }
          }
          h.superEllipsoid(0, 87.2, 1.0, 6.0, 3.6, 6.2, 2.25, (x, y, z, nx, ny, nz) => (
            y === 86 ? sh.mask(x, y, z, nx, ny, nz) : sh.leatherDark(x, y, z, nx, ny, nz)
          ), 'fur');
          // Sweeping crimson captain feather plume
          h.sculptChain(
            [
              { x: -6.2, y: 86.2, z: 2.8, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
              { x: -9.0, y: 90.6, z: -0.6, rx: 1.25, ry: 1.3, rz: 1.25, p: 2.1 },
              { x: -10.8, y: 94.8, z: -4.8, rx: 0.95, ry: 1.0, rz: 1.0, p: 2.05 },
            ],
            (_x, y) => (y >= 92 ? TONES.plumeTip : TONES.plumeRed),
            'fabric',
          );
          if (isHighwayKing) {
            // Twin crimson-and-gold royal highway king plume
            h.sculptChain(
              [
                { x: 6.2, y: 86.2, z: 2.8, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
                { x: 9.0, y: 90.6, z: -0.6, rx: 1.25, ry: 1.3, rz: 1.25, p: 2.1 },
                { x: 10.8, y: 95.0, z: -4.8, rx: 0.95, ry: 1.0, rz: 1.0, p: 2.05 },
              ],
              (_x, y) => (y >= 92 ? TONES.brassGold : TONES.plumeRed),
              'fabric',
            );
          }
        } else {
          // Tall outlaw captain hood-crest / iron-rimmed cap with sweeping rear feather crest
          h.superEllipsoid(0, 86.2, 0.8, 6.2, 3.6, 6.4, 2.2, (x, y, z, nx, ny, nz) => (
            y <= 84 ? { color: TONES.brassGold(x, y, z), mat: 'forged_metal' } : sh.cloak(x, y, z, nx, ny, nz)
          ), 'fabric');
          h.sculptChain(
            [
              { x: 0, y: 88.8, z: 2.2, rx: 1.4, ry: 1.9, rz: 1.7, p: 2.1 },
              { x: 0, y: 92.2, z: -2.0, rx: 1.25, ry: 1.6, rz: 1.9, p: 2.1 },
              { x: 0, y: 93.4, z: -6.0, rx: 1.0, ry: 1.2, rz: 1.6, p: 2.05 },
            ],
            isRaiderCapt || isHighwayKing ? TONES.plumeRed : sh.mask,
            'fabric',
          );
        }

        // Style A recessed eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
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
        // Symmetric LOD1 sightline clearance: keep upper brow row (yEven + 2) intact
        h.clearBox(-3, EYE_SPEC.yEven, zCornea + 1, -2, EYE_SPEC.yEven + 1, zCornea + 3);
        h.clearBox(2, EYE_SPEC.yEven, zCornea + 1, 3, EYE_SPEC.yEven + 1, zCornea + 3);
      });

      // 7. ARMS: riveted iron pauldrons + twin heavy curved forged-iron scimitars (`L = -X, R = +X`)
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const sxIn = s * 9.5;
        const sx = s * 13.0;
        const ex = s * 15.0;
        const xLo = s < 0 ? -24 : 8;
        const xHi = s < 0 ? -8 : 24;

        part(`arm_${side}_upper`, 'torso', [sx, 66, 0], [xLo, 46, -8], [xHi, 74, 8], 'fur', (h) => {
          h.sculptChain(
            [
              { x: sxIn, y: 66.0, z: 0.4, rx: 4.0, ry: 3.8, rz: 3.8, p: 2.2 },
              { x: sx, y: 64.0, z: 0.6, rx: 3.8, ry: 3.6, rz: 3.6, p: 2.2 },
              { x: ex, y: 56.5, z: 0.8, rx: 3.3, ry: 3.4, rz: 3.3, p: 2.2 },
              { x: ex, y: 49.0, z: 1.0, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.2 },
            ],
            sh.leather,
            'fur',
          );
          // Heavy riveted forged-iron shoulder pauldron
          h.superEllipsoid(s * 14.5, 67.6, 0.4, 4.8, 3.4, 5.2, 2.35, (x, y, z, nx, ny, nz) => {
            if (Math.abs(z) % 3 === 0 && y >= 66 && y <= 67) return TONES.brassGold(x, y, z);
            return sh.iron(x, y, z, nx, ny, nz);
          }, 'forged_metal');
          if (isRaiderCapt || isHighwayKing) {
            h.sculptChain(
              [
                { x: s * 16.0, y: 70.2, z: 0.4, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.05 },
                { x: s * 17.8, y: 72.8, z: 0.4, rx: 0.75, ry: 0.9, rz: 0.75, p: 2.05 },
              ],
              TONES.ironLit,
              'forged_metal',
            );
          }
        });

        part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 50, 1], [xLo, 31, -4], [xHi, 54, 30], 'fur', (h) => {
          h.sculptChain(
            [
              { x: ex, y: 51.5, z: 1.0, rx: 3.0, ry: 3.0, rz: 3.0, p: 2.2 },
              { x: ex, y: 44.0, z: 3.4, rx: 2.9, ry: 2.8, rz: 2.9, p: 2.25 },
              { x: ex, y: 37.5, z: 5.8, rx: 2.8, ry: 2.7, rz: 2.8, p: 2.3 },
            ],
            sh.leatherDark,
            'fur',
          );
          // Iron gauntlet wrist cuff
          h.superEllipsoid(ex, 40.5, 4.8, 3.2, 2.2, 3.2, 2.35, sh.iron, 'forged_metal');
          // Gloved fist gripping scimitar
          h.superEllipsoid(ex, 36.6, 6.8, 2.7, 2.5, 2.9, 2.35, sh.leatherDark, 'fur');
          // Heavy hilt & brass crossguard
          h.box(ex - 1, 35, 7, ex + 1, 38, 10, sh.leatherDark, 'fur');
          h.box(ex - 1, 33, 10, ex + 1, 40, 11, TONES.brassGold, 'forged_metal');
          // Twin heavy curved forged-iron bandit scimitar blades (2v thick spine survives LOD1!)
          h.sculptChain(
            [
              { x: ex, y: 36.5, z: 11.5, rx: 1.1, ry: 1.5, rz: 1.1, p: 2.2 },
              { x: ex, y: 38.2, z: 17.5, rx: 1.15, ry: 1.75, rz: 1.15, p: 2.2 },
              { x: ex, y: 42.2, z: 23.0, rx: 1.1, ry: 1.65, rz: 1.1, p: 2.2 },
              { x: ex, y: 47.4, z: 27.6, rx: 0.85, ry: 1.15, rz: 0.95, p: 2.1 },
            ],
            sh.blade,
            'forged_metal',
          );
        });
      }

      // 8. LEGS: dark breeches, armored forged-iron shin greaves & heavy iron-capped boots (`y = 0..1`)
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const hx = s * 6.0;
        const xLegLo = Math.floor(hx) - 5;
        const xLegHi = Math.ceil(hx) + 5;

        part(`leg_${side}_upper`, 'pelvis', [hx, 38, 0], [xLegLo, 19, -6], [xLegHi, 43, 7], 'fabric', (h) => {
          h.sculptChain(
            [
              { x: hx, y: 40.5, z: 0.0, rx: 4.1, ry: 3.8, rz: 4.2, p: 2.2 },
              { x: hx, y: 32.0, z: 0.6, rx: 3.6, ry: 3.5, rz: 3.8, p: 2.2 },
              { x: hx, y: 21.5, z: 1.0, rx: 3.2, ry: 3.0, rz: 3.3, p: 2.2 },
            ],
            sh.cloak,
            'fabric',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 22, 1], [xLegLo, 3, -6], [xLegHi, 26, 7], 'forged_metal', (h) => {
          h.sculptChain(
            [
              { x: hx, y: 23.6, z: 1.0, rx: 3.25, ry: 2.8, rz: 3.35, p: 2.25 },
              { x: hx, y: 14.0, z: 0.4, rx: 2.95, ry: 2.8, rz: 3.05, p: 2.25 },
              { x: hx, y: 5.0, z: -0.2, rx: 2.85, ry: 2.4, rz: 2.95, p: 2.25 },
            ],
            (x, y, z, nx, ny, nz) => (y >= 22 || y <= 7 ? TONES.brassGold(x, y, z) : sh.iron(x, y, z, nx, ny, nz)),
            'forged_metal',
          );
        });

        part(`foot_${side}`, `leg_${side}_lower`, [hx, 5, 0], [xLegLo, 0, -5], [xLegHi, 8, 9], 'fur', (h) => {
          h.sculptGroundedFoot({
            xHip: hx,
            ankleY: 5,
            zAnkle: -0.2,
            zFoot: 1.5,
            footH: 2,
            footRx: 2.9,
            footRz: 4.2,
            style: 'boot',
            footShade: sh.leatherDark,
            soleShade: TONES.bootSole,
            footMat: 'fur',
          });
          h.box(hx - 2, 1, 4, hx + 2, 3, 6, sh.iron, 'fur');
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
  name: '铁刃强盗匪首',
  nameEn: 'Ironblade Bandit Captain Elite',
  lore: '盘踞于商道要冲、丘陵隘口、峡谷与林地的精英阶强盗匪首，体格魁梧精悍，肩披镶铁铆钉重皮护肩与狼毛披领，头戴覆面铁额箍与赤羽三角帽，腰悬沉甸战利品皮囊，双手挥舞重型锻铁弯刀，身着护胫重靴纵横劫掠。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'medium',
  speciesId: 'bandit',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  emergentActions: Object.freeze(['yawn', 'doze']),
  combatStats: Object.freeze({
    level: 10,
    maxHp: 132,
    ac: 17,
    speed: 10.0,
    abilities: Object.freeze({ STR: 17, DEX: 17, CON: 16, INT: 12, WIS: 13, CHA: 14 }),
    actions: Object.freeze(['attack_claw_r', 'attack_claw_l', 'attack_charge', 'roar']),
    xpReward: 700,
  }),
  tags: ['creature', 'fauna', 'bandit', 'biped', 'elite', 'raider_captain', 'trade_road', 'hills', 'canyon', 'grove'],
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
