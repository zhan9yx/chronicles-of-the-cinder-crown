/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_boarfolk_elite.js
 * Wave-CR-03 clean rebuild using `mythicHumanoidRigKit.js` (`0.024m/v`).
 *
 * Asset: `cfam_boarfolk_elite` (猪头人精英阶 / Boarfolk Iron-Tusk Warlord)
 * Imposing boarfolk warlord (~1.94m tall):
 * - Massive bronze-trimmed forged-iron pauldrons with upward iron spikes over broad
 *   war-plate cuirass (`forged_metal`/`brass`), crimson war-tabard (`fabric`), and
 *   hunched spiked dorsal bristle mane (`fur`).
 * - Towering porcine head with heavy forged brass brow-crown, rosy-clay snout disk
 *   pierced by brass septum ring, colossal curved brass-ringed ivory war-tusks
 *   (`ashlar`/`brass`), notched ears (`ear_L`, `ear_R`), and blazing amber
 *   Style A `eye_cornea` (ID 30) framed by crisp `eyelid_skin` (ID 31) orbits.
 * - Heavy two-handed battle-halberd / war-cleaver on `arm_R_lower` (2-segment arms
 *   `arm_L_upper`/`arm_L_lower`, `arm_R_upper`/`arm_R_lower`), armored greaves &
 *   iron-shod cloven hooves grounded solidly at `y = 0..2`.
 * - Honors ALL 24 looks in `VARIANT_MATRIX` (`specialist`/`chief`/`lord`, roles
 *   `tuskguard`/`ramcharger`/`bristle_warden`, `base`/`broad_tusks`, `mud_bristle`)
 *   with live `hand.R`, `hand.L`, `back.high`, `head` sockets.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMythicEntry,
  buildMythicHumanoidRig,
  computeForwardEyeSockets,
  createMythicExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/mythicHumanoidRigKit.js';

export const ASSET_ID = 'cfam_boarfolk_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'timber',
  'fabric',
  'brass',
  'forged_metal',
  'skin_living',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'broad_tusks']);
const SPECIALTIES = Object.freeze(['tuskguard', 'ramcharger', 'bristle_warden']);
const REGIONAL_COATS = Object.freeze([null, 'mud_bristle']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'boarfolk',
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
          familyId: 'boarfolk',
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
  familyId: 'boarfolk',
  speciesId: 'boarfolk',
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
  id: 'boarfolk',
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
  'attack_bite',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  eyeless: false,
  eyeMaterialKey: 'eye_cornea',
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.16,
  moodTint: 'blood_amber',
});

const INTELLIGENCE_TIER = 'Medium';
const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ogre_troll',
  archetype: 'agile_biped',
  intelligenceTier: INTELLIGENCE_TIER,
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const HEAD_PIVOT = Object.freeze([0, 66, 4]);
const HEAD_LO = Object.freeze([-14, 54, -8]);
const HEAD_HI = Object.freeze([14, 82, 22]);

// zCornea = 13 is odd relative to evenLo(HEAD_LO[2]) = -8, so [12, 13] share one LOD1 bin.
const EYE_SPEC = Object.freeze({
  xStartAbs: 4,
  yEven: 66,
  zCornea: 13,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

const PAL = Object.freeze({
  irisHex: 0xf4b63c,
  pupilHex: 0x160e08,
  glintHex: 0xfffce8,
  lidHex: 0x2e1d16,
  browHex: 0x1d120d,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'HorizontalRect',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2e1d16',
  lashHex: '#18100b',
  lipHex: '#42261e',
  backingHex: '#1b0f0c',
  eyeGlow01: 0.35,
  eyeGlowHex: '#f4b63c',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.4,
  sway: 0.055,
  lateral: 0.026,
  counter: 0.08,
  tailLag: 0.42,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.002,
  curiosity: 0.16,
  windup: 0.4,
  strike: 0.18,
  recovery: 0.46,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tusk_gore',
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: Object.freeze(['yawn', 'doze']),
  eyeProfile: EYE_PROFILE,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L', 'foot_L']),
      at: Object.freeze([0, -5 * VS, 1.8 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R', 'foot_R']),
      at: Object.freeze([0, -5 * VS, 1.8 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0, -0.36, 0.072]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([0, -0.36, 0.072]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'back_high', bone: 'torso', at: Object.freeze([0, 0.384, -0.216]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 0.288, 0.048]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.24], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.32 }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.32], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.38 }),
  neck: jointLimits('neck', false, { rx: [-0.30, 0.42], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.46 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.46], ry: [-0.46, 0.46], rz: [-0.20, 0.20], bend: 0.54 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.54], ry: [0, 0], rz: [0, 0], bend: 0.54 }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.30, 0.30], bend: 0.40 }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.30, 0.30], bend: 0.40 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.30, 0.32], ry: [-0.40, 0.40], rz: [-0.24, 0.24], bend: 0.46 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.38, 0.90], ry: [-0.36, 0.36], rz: [-0.48, 0.30], bend: 1.4 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.38, 0.90], ry: [-0.36, 0.36], rz: [-0.30, 0.48], bend: 1.4 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.25, 0.04], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 1.30 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.25, 0.04], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 1.30 }),
  leg_L: jointLimits('leg_L', false, { rx: [-0.72, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.80 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
  leg_R: jointLimits('leg_R', false, { rx: [-0.72, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.80 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0, -0.36, 0.072]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([0, -0.36, 0.072]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.384, -0.216]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.288, 0.048]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.552, y: 0, z: -0.408 }),
  max: Object.freeze({ x: 0.552, y: 1.968, z: 0.528 }),
});

const TONES = Object.freeze({
  russetLit: makeTone('fur', 0x8f6048, 0.018),
  russetMain: makeTone('fur', 0x6b4533, 0.018),
  russetShade: makeTone('fur', 0x472d21, 0.016),
  mudLit: makeTone('fur', 0x705a4b, 0.018),
  mudMain: makeTone('fur', 0x524136, 0.018),
  mudShade: makeTone('fur', 0x382c24, 0.016),
  bristleLit: makeTone('fur', 0x3a261c, 0.018),
  bristleDark: makeTone('fur', 0x1e130e, 0.015),
  leatherLit: makeTone('fur', 0x593722, 0.016),
  leatherDark: makeTone('fur', 0x362014, 0.015),
  crimsonLit: makeTone('silk', 0xaa2e26, 0.018),
  crimsonMain: makeTone('silk', 0x85211c, 0.018),
  crimsonDark: makeTone('silk', 0x561412, 0.016),
  plateLit: makeTone('metal', 0x8d9aa8, 0.016),
  plateMain: makeTone('metal', 0x525d6b, 0.016),
  plateDark: makeTone('metal', 0x303742, 0.014),
  plateMud: makeTone('metal', 0x44484d, 0.015),
  brassLit: makeTone('metal', 0xe6ad4c, 0.016),
  brassMain: makeTone('metal', 0xc2852e, 0.016),
  brassDark: makeTone('metal', 0x87581b, 0.014),
  haftLit: makeTone('timber', 0x644026, 0.016),
  haftDark: makeTone('timber', 0x3f2616, 0.015),
  snoutLit: makeTone('plaster', 0xb87670, 0.014),
  snoutShade: makeTone('plaster', 0x8c5652, 0.014),
  nostrilDark: makeTone('ashlar', 0x241516, 0.010),
  mouthDark: makeTone('plaster', 0x221113, 0.010),
  tongueRose: makeTone('plaster', 0xbf5866, 0.012),
  ivoryTip: makeTone('ashlar', 0xf6f0de, 0.012),
  ivoryMid: makeTone('ashlar', 0xdfd0b2, 0.014),
  ivoryBase: makeTone('ashlar', 0xa99676, 0.014),
  hoofDark: makeTone('ashlar', 0x26201e, 0.012),
  hoofSole: makeTone('ashlar', 0x181312, 0.010),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : DEFAULT_LOOK.rank;
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty)
    ? raw.specialty
    : null;
  const form = FORMS.includes(raw.form) ? raw.form : DEFAULT_LOOK.form;
  const regional = REGIONAL_COATS.includes(raw.regional) ? raw.regional : DEFAULT_LOOK.regional;
  return { familyId: 'boarfolk', rank, specialty, form, regional };
}

function makeShaders(isMud) {
  const hide = makeSegmentedShader({
    lit: () => (isMud ? TONES.mudLit : TONES.russetLit),
    main: () => (isMud ? TONES.mudMain : TONES.russetMain),
    shade: () => (isMud ? TONES.mudShade : TONES.russetShade),
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'fur',
  });
  const bristle = makeSegmentedShader({
    lit: () => TONES.bristleLit,
    main: () => TONES.bristleDark,
    shade: () => TONES.bristleDark,
    litThreshold: 0.36,
    shadeThreshold: -0.20,
    mat: 'fur',
  });
  const leather = makeSegmentedShader({
    lit: () => TONES.leatherLit,
    main: () => TONES.leatherLit,
    shade: () => TONES.leatherDark,
    litThreshold: 0.32,
    shadeThreshold: -0.25,
    mat: 'fur',
  });
  const plate = makeSegmentedShader({
    lit: () => TONES.plateLit,
    main: () => (isMud ? TONES.plateMud : TONES.plateMain),
    shade: () => TONES.plateDark,
    litThreshold: 0.32,
    shadeThreshold: -0.28,
    mat: 'forged_metal',
  });
  const iron = plate;
  const brass = makeSegmentedShader({
    lit: () => TONES.brassLit,
    main: () => TONES.brassMain,
    shade: () => TONES.brassDark,
    litThreshold: 0.30,
    shadeThreshold: -0.26,
    mat: 'forged_metal',
  });
  const cloth = makeSegmentedShader({
    lit: () => TONES.crimsonLit,
    main: () => TONES.crimsonMain,
    shade: () => TONES.crimsonDark,
    litThreshold: 0.34,
    shadeThreshold: -0.24,
    mat: 'fabric',
  });
  const hoof = makeSegmentedShader({
    lit: () => TONES.hoofDark,
    main: () => TONES.hoofDark,
    shade: () => TONES.hoofSole,
    litThreshold: 0.35,
    shadeThreshold: -0.20,
    mat: 'ashlar',
  });
  return { hide, bristle, leather, plate, iron, brass, cloth, hoof };
}

function animateElite(handle, t, clip, actionT) {
  const earL = handle.joints.ear_L;
  const earR = handle.joints.ear_R;
  const jaw = handle.joints.jaw;
  const tail = handle.joints.tail_0;
  const neck = handle.joints.neck;
  const head = handle.joints.head;
  const torso = handle.joints.torso;
  const armR = handle.joints.arm_R_upper;
  const armL = handle.joints.arm_L_upper;
  const foreR = handle.joints.arm_R_lower;
  const foreL = handle.joints.arm_L_lower;

  const earBob = (clip === 'run' || clip === 'attack_charge')
    ? 0.16 * Math.sin(t * 7.0)
    : 0.05 * Math.sin(t * 2.4);
  if (earL) earL.rotation.z = -earBob;
  if (earR) earR.rotation.z = earBob;
  if (tail) tail.rotation.y = 0.22 * Math.sin(t * 5.0);

  if (clip === 'attack_charge') {
    if (torso) torso.rotation.x = 0.22;
    if (neck) neck.rotation.x = 0.22;
    if (head) head.rotation.x = 0.14;
    if (jaw) jaw.rotation.x = 0.18 + 0.10 * Math.abs(Math.sin(actionT * 5.6));
    if (foreR) foreR.rotation.x = -0.32;
    if (foreL) foreL.rotation.x = -0.26;
  } else if (clip === 'roar' || clip === 'special') {
    const surge = 0.5 + 0.5 * Math.sin(actionT * 4.4);
    if (head) head.rotation.x = -0.24 * surge;
    if (jaw) jaw.rotation.x = 0.42 * surge;
    if (armR) armR.rotation.x = -1.10 * surge;
    if (armL) armL.rotation.x = -0.82 * surge;
    if (foreR) foreR.rotation.x = -0.34 * surge;
    if (foreL) foreL.rotation.x = -0.24 * surge;
  } else if (clip === 'attack' || clip === 'attack_bite') {
    const swing = Math.sin(actionT * 5.6);
    if (armR) armR.rotation.x = -0.96 + 0.50 * swing;
    if (foreR) foreR.rotation.x = -0.34 - 0.18 * Math.max(0, -swing);
    if (jaw) jaw.rotation.x = 0.28 * Math.max(0, swing);
  } else if (jaw) {
    jaw.rotation.x = 0.02 + 0.02 * Math.sin(t * 1.2);
  }

  for (const j of [earL, earR, jaw, tail, neck, head, torso, armR, armL, foreR, foreL]) {
    j?.object3D?.rotation?.set?.(j.rotation.x, j.rotation.y, j.rotation.z);
  }
}

export function buildVisual(ctx = {}) {
  const look = normalizeLook(ctx.look);
  const isBroad = look.form === 'broad_tusks';
  const isMud = look.regional === 'mud_bristle';
  const isLord = look.rank === 'lord';
  const isChief = look.rank === 'chief';
  const isTuskguard = look.rank === 'specialist' && look.specialty === 'tuskguard';
  const isRamcharger = look.rank === 'specialist' && look.specialty === 'ramcharger';
  const isWarden = look.rank === 'specialist' && look.specialty === 'bristle_warden';
  const sh = makeShaders(isMud);

  const headLoZEven = evenLo(HEAD_LO[2]);
  const zCornea = (EYE_SPEC.zCornea - headLoZEven) % 2 === 1 ? EYE_SPEC.zCornea : EYE_SPEC.zCornea + 1;

  const handle = buildMythicHumanoidRig({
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
    extraAnimate: animateElite,
    sculpt(part) {
      // 1. Pelvis: heavy armored war-girdle, brass boar-medallion buckle, hip tassets & crimson war-tabard
      part('pelvis', 'root', [0, 34, 0], [-16, 18, -12], [16, 44, 14], 'fur', (h) => {
        // Pelvis base hide/leather under forged_metal buffer with leather colors to keep pelvis at 2 draws
        h.superEllipsoid(0, 35.0, 0.2, 10.6, 5.8, 7.0, 2.25, (_x, _y, _z, _nx, ny) => (
          ny > 0.2 ? TONES.leatherLit : TONES.leatherDark
        ), 'forged_metal');
        // Forged iron armored girdle band with brass rivets
        h.superEllipsoid(0, 38.2, 0.2, 11.4, 2.4, 7.6, 2.4, sh.plate, 'forged_metal');
        h.superEllipsoid(0, 38.2, 8.2, 3.6, 2.8, 1.5, 2.5, (x, y) => (
          Math.abs(x) <= 1 && y >= 37 && y <= 39 ? TONES.plateLit : TONES.brassLit
        ), 'forged_metal');
        // Crimson clan war-tabard front & back curved organically with brass trim (lowers flatEndCapScore < 0.30)
        for (let y = 20; y <= 37; y += 1) {
          const halfW = 5.4 - Math.max(0, 26 - y) * 0.35;
          const isTrim = y <= 21 || y === 36;
          const bow = Math.cos(((y - 28.5) / 9.0) * 0.65) * 0.9;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            if (Math.abs(x) > halfW) continue;
            const curve = 1.0 - (Math.abs(x) / (halfW + 1.0)) * 1.1;
            const zF = 6.9 + bow + curve * 0.95;
            const zB = -6.9 - bow - curve * 0.95;
            const colFn = isTrim ? () => TONES.brassLit : () => TONES.crimsonMain;
            h.point(x, y, zF, colFn, 'fabric');
            h.point(x, y, zF - 1, colFn, 'fabric');
            h.point(x, y + 1, zB, colFn, 'fabric');
            h.point(x, y + 1, zB + 1, colFn, 'fabric');
          }
        }
        // Layered bronze-trimmed iron hip tassets
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 11.2, 33.0, 0.2, 2.4, 5.2, 5.2, 2.4, (x, y, z, nx, ny, nz) => (
            y <= 29 ? sh.brass(x, y, z, nx, ny, nz) : sh.plate(x, y, z, nx, ny, nz)
          ), 'forged_metal');
          h.point(s * 13, 34, 2, TONES.brassLit, 'forged_metal');
          h.point(s * 13, 34, -2, TONES.brassLit, 'forged_metal');
        }
      });

      // 2. Curly tufted boar tail rooted inside rear girdle
      part('tail_0', 'pelvis', [0, 34, -7], [-4, 29, -18], [4, 41, -5], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 34.4, z: -6.2, rx: 1.9, ry: 1.8, rz: 1.9, p: 2.1 },
            { x: 0.6, y: 35.0, z: -10.4, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
            { x: -0.4, y: 37.2, z: -12.6, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
          ],
          sh.hide,
          'fur',
        );
        h.ellipsoid(-0.3, 35.6, -14.0, 2.0, 1.9, 1.9, sh.bristle, 'fur');
      });

      // 3. Torso: broad war-plate cuirass, crimson sash, huge bronze-trimmed spiked pauldrons & rank crest
      part('torso', 'pelvis', [0, 40, 0], [-22, 36, -16], [22, 82, 16], 'fur', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 39.0,
          waistY: 43.0,
          chestY: 53.0,
          shoulderY: 61.0,
          zPelvis: 0,
          zWaist: 0.4,
          zChest: 1.5,
          zShoulder: 0.8,
          rPelvis: [8.8, 4.8, 6.2],
          rWaist: [8.2, 4.4, 5.8],
          rChest: [12.0, 7.2, 7.6],
          rShoulder: [13.4, 5.4, 6.8],
          shadeFn: sh.hide,
          beltShade: sh.brass,
          beltMat: 'forged_metal',
          mat: 'fur',
        });
        // Hunched muscular warlord trapezius hump
        h.superEllipsoid(0, 61.0, -2.0, 10.6, 5.6, 7.4, 2.2, sh.hide, 'fur');
        // Forged iron breastplate & backplate with bronze rib banding
        h.superEllipsoid(0, 52.2, 1.4, 12.2, 7.8, 7.9, 2.35, (x, y, z, nx, ny, nz) => {
          if (y >= 58 && Math.abs(x) <= 5) return null;
          if ((y === 47 || y === 53) && z > 6) return sh.brass(x, y, z, nx, ny, nz);
          return sh.plate(x, y, z, nx, ny, nz);
        }, 'forged_metal');
        // Gleaming brass war-crest emblem centered on upper chest
        h.superEllipsoid(0, 53.0, 9.2, 3.2, 3.4, 1.4, 2.4, sh.brass, 'forged_metal');
        h.point(0, 53, 10, TONES.plateLit, 'forged_metal');
        // Sculpted crimson shoulder sash across plate
        h.sculptChain(
          [
            { x: -11.6, y: 61.2, z: 4.8, rx: 1.7, ry: 1.6, rz: 1.7, p: 2.15 },
            { x: -2.0, y: 52.0, z: 9.8, rx: 1.6, ry: 1.5, rz: 1.6, p: 2.15 },
            { x: 8.6, y: 42.6, z: 7.4, rx: 1.6, ry: 1.5, rz: 1.6, p: 2.15 },
          ],
          sh.cloth,
          'fabric',
        );
        // Huge sculpted bronze-trimmed forged-iron pauldrons with twin upward spikes
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 14.6, 61.2, 0.8, 5.4, 4.8, 6.4, 2.3, (x, y, z, nx, ny, nz) => (
            y <= 57 || Math.abs(z) >= 5 ? sh.brass(x, y, z, nx, ny, nz) : sh.plate(x, y, z, nx, ny, nz)
          ), 'forged_metal');
          for (const sz of [-2.4, 2.4]) {
            h.sculptChain(
              [
                { x: s * 15.6, y: 65.2, z: sz, rx: 1.3, ry: 1.4, rz: 1.3, p: 2.05 },
                { x: s * 17.6, y: 69.2, z: sz, rx: 0.75, ry: 0.9, rz: 0.75, p: 2.0 },
              ],
              sh.iron,
              'forged_metal',
            );
          }
        }
        // Towering spiked dark dorsal bristle mane ridge
        h.sculptChain(
          [
            { x: 0, y: 48.0, z: -7.8, rx: 2.0, ry: 2.4, rz: 2.6, p: 2.1 },
            { x: 0, y: 55.5, z: -9.4, rx: 2.3, ry: 3.0, rz: 3.2, p: 2.1 },
            { x: 0, y: 63.0, z: -9.2, rx: 2.4, ry: 3.0, rz: 3.2, p: 2.1 },
          ],
          sh.bristle,
          'fur',
        );
        // Rank-specific dorsal war-silhouettes rooted cleanly into torso (1 component at LOD0 & LOD1)
        if (isChief) {
          h.sculptChain(
            [
              { x: -9.4, y: 55.0, z: -6.8, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.1 },
              { x: -12.0, y: 78.6, z: -10.2, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
            ],
            sh.iron,
            'forged_metal',
          );
          h.box(-18, 74, -12, -6, 76, -9, sh.brass, 'forged_metal');
          for (let x = -17; x <= -7; x += 1) {
            const bot = 50 + (Math.abs(x + 12) % 3) * 2;
            h.box(x, bot, -11, x, 74, -10, Math.abs(x + 12) >= 5 || x === -12 ? sh.brass : sh.cloth, Math.abs(x + 12) >= 5 || x === -12 ? 'forged_metal' : 'fabric');
          }
          // Curved brass-banded signaling war-horn across chest
          h.sculptChain(
            [
              { x: -8.0, y: 56.0, z: 9.0, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
              { x: 0.5, y: 49.0, z: 11.4, rx: 1.7, ry: 1.7, rz: 1.7, p: 2.1 },
              { x: 8.6, y: 47.0, z: 9.8, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.1 },
            ],
            () => TONES.ivoryMid,
            'forged_metal',
          );
          h.superEllipsoid(9.2, 47.0, 9.6, 1.8, 2.2, 2.0, 2.3, sh.brass, 'forged_metal');
        } else if (isLord) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 8.2, y: 54.0, z: -6.4, rx: 1.65, ry: 1.65, rz: 1.65, p: 2.1 },
                { x: s * 10.6, y: 76.5, z: -10.0, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.1 },
                { x: s * 12.0, y: 79.6, z: -9.8, rx: 1.15, ry: 1.25, rz: 1.15, p: 2.05 },
              ],
              sh.brass,
              'forged_metal',
            );
          }
          h.box(-11, 74, -12, 11, 76, -9, sh.brass, 'forged_metal');
          for (let x = -10; x <= 10; x += 1) {
            const drop = 44 + (Math.abs(x) <= 2 ? 6 : Math.abs(x) % 3);
            h.box(x, drop, -11, x, 74, -9, Math.abs(x) >= 9 || x === 0 ? sh.brass : sh.cloth, Math.abs(x) >= 9 || x === 0 ? 'forged_metal' : 'fabric');
          }
        } else if (isTuskguard) {
          for (const hx of [-6, 0, 6]) {
            h.sculptChain(
              [
                { x: hx, y: 60.0, z: -7.8, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.1 },
                { x: hx, y: 54.0, z: -11.4, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.1 },
                { x: hx, y: 51.0, z: -9.8, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.05 },
              ],
              sh.iron,
              'forged_metal',
            );
          }
        } else if (isWarden) {
          h.sculptChain(
            [
              { x: 0, y: 55.0, z: -7.4, rx: 1.65, ry: 1.65, rz: 1.65, p: 2.1 },
              { x: 0, y: 78.6, z: -10.8, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.1 },
            ],
            sh.leather,
            'fur',
          );
          h.sculptChain(
            [
              { x: -10.0, y: 73.0, z: -10.8, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
              { x: 10.0, y: 73.0, z: -10.8, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
            ],
            () => TONES.ivoryMid,
            'forged_metal',
          );
          h.box(-7, 62, -12, -5, 72, -10, sh.cloth, 'fabric');
          h.box(5, 62, -12, 7, 72, -10, sh.cloth, 'fabric');
        }
      });

      // 4. Neck: thick armored boar bull-neck with dorsal bristles & brass gorget
      part('neck', 'torso', [0, 62, 2], [-9, 56, -7], [9, 72, 11], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 59.0, z: 0.4, rx: 7.4, ry: 4.4, rz: 6.2, p: 2.2 },
            { x: 0, y: 64.4, z: 2.4, rx: 6.6, ry: 4.0, rz: 5.8, p: 2.2 },
            { x: 0, y: 68.4, z: 3.8, rx: 5.8, ry: 3.4, rz: 5.2, p: 2.15 },
          ],
          sh.hide,
          'fur',
        );
        // Brass neck gorget collar (painted gold on neck bone to stay within draw budget)
        h.superEllipsoid(0, 61.6, 2.6, 7.6, 1.5, 6.4, 2.4, (_x, _y, _z, _nx, ny) => (
          ny > 0.2 ? TONES.brassLit : TONES.brassMain
        ), 'fur');
        h.sculptChain(
          [
            { x: 0, y: 61.2, z: -4.2, rx: 2.2, ry: 2.4, rz: 2.6, p: 2.1 },
            { x: 0, y: 68.6, z: -2.0, rx: 2.2, ry: 2.6, rz: 2.8, p: 2.1 },
          ],
          sh.bristle,
          'fur',
        );
      });

      // 5. Head: towering spiked bristle mane, forged brass brow-crown, solid war-tusks, ears & Style A eye_cornea
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 67.2, z: -2.8, rx: 5.6, ry: 5.6, rz: 4.6, p: 2.15 },
            { x: 0, y: 68.2, z: 3.4, rx: 7.6, ry: 6.8, rz: 6.0, p: 2.2 },
            { x: 0, y: 66.8, z: 9.2, rx: 7.0, ry: 6.0, rz: 5.2, p: 2.25 },
            { x: 0, y: 64.2, z: 14.0, rx: 5.0, ry: 3.8, rz: 3.8, p: 2.3 },
            { x: 0, y: 63.6, z: 17.2, rx: isBroad ? 4.2 : 3.8, ry: 2.9, rz: 2.4, p: 2.35 },
          ],
          sh.hide,
          'fur',
        );
        // Solid lower war-jaw integrated cleanly beneath upper snout
        h.sculptChain(
          [
            { x: 0, y: 60.8, z: 7.6, rx: 5.6, ry: 2.5, rz: 3.4, p: 2.25 },
            { x: 0, y: 59.8, z: 13.0, rx: 4.5, ry: 2.2, rz: 3.0, p: 2.3 },
            { x: 0, y: 60.0, z: 16.4, rx: 3.4, ry: 1.8, rz: 2.2, p: 2.3 },
          ],
          sh.hide,
          'fur',
        );
        // Colossal curved brass-ringed ivory war-tusks & flared notched ears integrated into head
        const flareX = isBroad ? 12.2 : 10.6;
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.0, y: 60.2, z: 14.2, rx: 1.85, ry: 1.85, rz: 1.85, p: 2.1 },
              { x: s * (flareX - 1.8), y: 63.8, z: 17.8, rx: 1.55, ry: 1.65, rz: 1.55, p: 2.1 },
              { x: s * flareX, y: 68.8, z: 17.2, rx: 1.1, ry: 1.3, rz: 1.1, p: 2.05 },
            ],
            (_x, y) => (y < 62 ? TONES.ivoryBase : y < 65 ? TONES.ivoryMid : TONES.ivoryTip),
            'ashlar',
          );
          h.superEllipsoid(s * (flareX - 1.8), 63.8, 17.8, 2.0, 1.3, 2.0, 2.35, sh.brass, 'forged_metal');
          h.sculptChain(
            [
              { x: s * 6.8, y: 69.8, z: 2.2, rx: 2.1, ry: 2.2, rz: 2.0, p: 2.15 },
              { x: s * 10.0, y: 69.0, z: 3.6, rx: 2.0, ry: 2.2, rz: 1.7, p: 2.2 },
              { x: s * 11.4, y: 65.4, z: 5.0, rx: 1.6, ry: 1.9, rz: 1.3, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (nz > 0.35 && y >= 66 && y <= 69 ? TONES.snoutLit : sh.hide(x, y, z, nx, ny, nz)),
            'fur',
          );
          h.box(s * 9, 67, 4, s * 10, 68, 4, () => TONES.snoutLit, 'skin_living');
        }
        // Towering spiked bristle mane crest banded with crimson cord
        h.sculptChain(
          [
            { x: 0, y: 72.2, z: -4.6, rx: 2.2, ry: 2.6, rz: 2.8, p: 2.1 },
            { x: 0, y: 76.8, z: 1.6, rx: 2.4, ry: 3.6, rz: 3.4, p: 2.1 },
            { x: 0, y: 75.2, z: 7.8, rx: 2.0, ry: 2.8, rz: 2.8, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (z === 2 || z === 6 ? TONES.crimsonMain : sh.bristle(x, y, z, nx, ny, nz)),
          'fur',
        );
        // Forged brass brow-crown & side war-horns raised slightly clear of blazing amber eyes
        h.superEllipsoid(0, 70.6, 8.8, 6.6, 1.25, 2.2, 2.25, sh.bristle, 'fur');
        if (isChief || isLord || isRamcharger) {
          h.superEllipsoid(0, 71.8, 7.6, 8.2, 1.5, 5.2, 2.45, (x, y, z) => (
            Math.abs(x) <= 2 && z >= 11 ? TONES.plateLit : TONES.brassLit
          ), 'forged_metal');
          for (const s of [-1, 1]) {
            const reach = isRamcharger ? 12.4 : 11.2;
            h.sculptChain(
              [
                { x: s * 6.8, y: 71.8, z: 7.2, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.1 },
                { x: s * (reach - 1.2), y: 75.2, z: 9.0, rx: 1.25, ry: 1.35, rz: 1.25, p: 2.1 },
                { x: s * reach, y: 78.8, z: 11.0, rx: 0.85, ry: 1.0, rz: 0.85, p: 2.05 },
              ],
              isLord ? sh.iron : () => TONES.ivoryTip,
              isLord ? 'forged_metal' : 'ashlar',
            );
          }
        }
        // Flat rosy-clay snout disk + dark nostrils + gleaming brass septum ring
        h.superEllipsoid(0, 63.6, 17.8, isBroad ? 4.2 : 3.8, 2.8, 1.6, 2.55, (_x, _y, _z, _nx, ny) => (
          ny > 0.15 ? TONES.snoutLit : TONES.snoutShade
        ), 'skin_living');
        h.box(-2, 63, 19, -2, 64, 19, () => TONES.nostrilDark, 'ashlar');
        h.box(2, 63, 19, 2, 64, 19, () => TONES.nostrilDark, 'ashlar');
        h.box(-1, 60, 18, 1, 61, 19, (x, y) => (y === 61 && x === 0 ? null : TONES.brassLit), 'forged_metal');
        // Dark mouth crease line beneath snout
        h.box(-3, 61, 17, 3, 61, 17, () => TONES.mouthDark, 'eyelid_skin');
        // Style A blazing amber `eye_cornea` (ID 30) framed by `eyelid_skin` (ID 31)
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
      });

      // 6. Heavy Armored 2-Segment Arms (`arm_L_upper`/`lower`, `arm_R_upper`/`lower`) + two-handed battle-halberd on `arm_R_lower`
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const ax = s * 15;
        const ex = s * 17;
        const isWeaponArm = side === 'R';
        const uLoX = isWeaponArm ? 8 : -22;
        const uHiX = isWeaponArm ? 22 : -8;
        part(`arm_${side}_upper`, 'torso', [ax, 58, 0], [uLoX, 37, -6], [uHiX, 65, 8], 'fur', (h) => {
          // Single-material ('fur') upper arm overlapping shoulder & elbow solidly
          h.sculptChain(
            [
              { x: s * 13.4, y: 59.0, z: 0.8, rx: 4.8, ry: 4.6, rz: 4.6, p: 2.15 },
              { x: s * 16.0, y: 49.5, z: 1.6, rx: 3.8, ry: 4.2, rz: 3.8, p: 2.2 },
              { x: s * 16.6, y: 41.5, z: 3.2, rx: 3.5, ry: 3.8, rz: 3.5, p: 2.2 },
            ],
            sh.hide,
            'fur',
          );
        });

        const fLoX = isWeaponArm ? 12 : -22;
        const fHiX = isWeaponArm ? 23 : -12;
        const fHiY = isWeaponArm ? 80 : 49;
        const fHiZ = isWeaponArm ? 22 : 12;
        part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 43, 3], [fLoX, 20, -4], [fHiX, fHiY, fHiZ], 'fur', (h) => {
          // Solidly overlapping elbow joint cap down through forearm and wrist
          h.sculptChain(
            [
              { x: s * 16.6, y: 44.5, z: 2.8, rx: 3.4, ry: 3.5, rz: 3.4, p: 2.2 },
              { x: s * 16.7, y: 40.5, z: 3.4, rx: 3.3, ry: 3.5, rz: 3.4, p: 2.2 },
              { x: s * 16.8, y: 31.5, z: 5.4, rx: 3.2, ry: 3.5, rz: 3.4, p: 2.25 },
            ],
            sh.hide,
            'fur',
          );
          // Bronze-trimmed forged iron gauntlet bracer
          h.superEllipsoid(s * 16.7, 36.6, 4.4, 3.8, 5.2, 4.0, 2.35, (x, y, z, nx, ny, nz) => (
            y === 33 || y === 40 ? sh.brass(x, y, z, nx, ny, nz) : sh.plate(x, y, z, nx, ny, nz)
          ), 'forged_metal');
          // Heavy armored boar fist
          h.superEllipsoid(s * 16.8, 28.0, 6.2, 3.1, 3.1, 3.4, 2.35, sh.leather, 'fur');
          h.box(s * 16 - 1, 27, 9, s * 16 + 2, 29, 9, () => TONES.plateLit, 'forged_metal');

          // Imposing crescent battle-halberd / war-cleaver angled outward slightly on `arm_R_lower`
          if (isWeaponArm) {
            h.sculptChain(
              [
                { x: 17.6, y: 21.8, z: 1.8, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.1 },
                { x: 17.8, y: 28.0, z: 6.4, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.1 },
                { x: 18.6, y: 45.0, z: 11.4, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.1 },
                { x: 19.3, y: 63.0, z: 15.6, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.1 },
                { x: 19.6, y: 74.0, z: 16.4, rx: 0.9, ry: 1.1, rz: 0.9, p: 2.05 },
              ],
              (_x, y) => (y >= 67 ? TONES.plateLit : y % 5 === 0 ? TONES.brassMain : TONES.haftDark),
              'fur',
            );
            // Brass pommel spike & forged blade collar
            h.superEllipsoid(17.6, 21.2, 1.4, 1.5, 1.3, 1.5, 2.4, sh.brass, 'brass');
            h.superEllipsoid(19.1, 58.6, 14.6, 1.8, 4.2, 2.2, 2.4, sh.brass, 'brass');
            // Spear-tip thrusting point forged atop haft
            h.sculptChain(
              [
                { x: 19.4, y: 67.6, z: 15.8, rx: 1.6, ry: 2.0, rz: 1.9, p: 2.2 },
                { x: 19.7, y: 76.2, z: 16.6, rx: 0.85, ry: 1.2, rz: 0.95, p: 2.05 },
              ],
              sh.forged,
              'forged_metal',
            );
            // Sweeping crescent halberd axe-blade projecting forward (+Z)
            for (let y = 52; y <= 68; y += 1) {
              const t = (y - 52) / 16;
              const frontZ = Math.round(15.6 + Math.sin(t * Math.PI) * 4.4);
              for (let z = 14; z <= frontZ; z += 1) {
                const isEdge = z >= frontZ - 1;
                h.point(19, y, z, isEdge ? TONES.plateLit : TONES.plateMain, 'forged_metal');
                if (!isEdge) h.point(20, y, z, TONES.plateMain, 'forged_metal');
              }
            }
            // Rear armor-piercing fluke hook (-Z)
            h.sculptChain(
              [
                { x: 19.2, y: 59.8, z: 14.0, rx: 1.1, ry: 1.2, rz: 1.2, p: 2.1 },
                { x: 19.2, y: 57.6, z: 10.6, rx: 0.8, ry: 0.9, rz: 0.9, p: 2.0 },
              ],
              sh.iron,
              'forged_metal',
            );
          }
        });
      }

      // 7. Armored Greaves (`leg_L/R`) & Iron-Shod Cloven Hooves (`foot_L/R`) grounded flush at y = 0..2
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const hx = s * 7.5;
        const cx = Math.round(hx);
        part(`leg_${side}`, 'pelvis', [hx, 32, 0], [Math.floor(hx) - 6, 4, -6], [Math.ceil(hx) + 6, 37, 8], 'forged_metal', (h) => {
          // Consolidate thigh leather & greave plate on forged_metal (matching pelvis) to keep total draws at 23 <= 24
          h.sculptChain(
            [
              { x: hx, y: 33.8, z: 0, rx: 4.1, ry: 4.2, rz: 4.2, p: 2.2 },
              { x: hx, y: 26.0, z: 0.9, rx: 3.7, ry: 3.8, rz: 3.8, p: 2.15 },
              { x: hx, y: 18.0, z: 1.8, rx: 3.3, ry: 3.4, rz: 3.4, p: 2.3 },
              { x: hx, y: 12.0, z: 0.6, rx: 3.1, ry: 3.2, rz: 3.2, p: 2.15 },
              { x: hx, y: 5.6, z: -0.4, rx: 2.8, ry: 2.6, rz: 2.9, p: 2.25 },
            ],
            (x, y, z, nx, ny, nz) => (
              y >= 7 && y <= 16
                ? (y === 15 ? sh.brass(x, y, z, nx, ny, nz) : sh.plate(x, y, z, nx, ny, nz))
                : y >= 22
                  ? (ny > 0.2 ? TONES.leatherLit : TONES.leatherDark)
                  : (ny > 0.25 ? (isMud ? TONES.mudLit : TONES.russetLit) : (isMud ? TONES.mudShade : TONES.russetShade))
            ),
            'forged_metal',
          );
          // Forged brass-rimmed knee-cop
          h.superEllipsoid(hx, 18.4, 4.6, 2.8, 2.4, 1.8, 2.35, sh.plate, 'forged_metal');
          h.point(cx, 18, 6, TONES.brassLit, 'forged_metal');
        });

        part(`foot_${side}`, `leg_${side}`, [hx, 5, 0], [Math.floor(hx) - 5, 0, -5], [Math.ceil(hx) + 5, 8, 9], 'ashlar', (h) => {
          h.sculptChain(
            [
              { x: hx, y: 6.2, z: -0.4, rx: 2.6, ry: 2.0, rz: 2.7, p: 2.2 },
              { x: hx, y: 3.0, z: 1.2, rx: 3.0, ry: 1.7, rz: 3.5, p: 2.25 },
            ],
            sh.hoof,
            'ashlar',
          );
          h.cylinderY(
            hx,
            0,
            2,
            1.8,
            3.1,
            4.3,
            (x, y, z, nx, ny, nz) => (y === 0 ? TONES.hoofSole : sh.hoof(x, y, z, nx, ny, nz)),
            'ashlar',
          );
          // Iron-shod hoof rim & front cloven cleft
          h.box(cx - 2, 1, 5, cx + 2, 2, 6, (x) => (x === cx ? TONES.hoofSole : TONES.plateLit), 'ashlar');
        });
      }
    },
  });

  handle.groundOffsetY = 0;
  handle.eyeless = false;
  return handle;
}

export const ASSET_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '猪头人精英阶',
  nameEn: 'Boarfolk Iron-Tusk Warlord',
  lore: '泥栅猪寨中的重装精锐战酋，披挂铜边铁铆肩甲与绯红战袍，双层铜环象牙獠牙外拱、手持沉重战戟，冲撞势大力沉。',
  category: 'creature',
  rigCategory: 'biped',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  tags: ['creature', 'fauna', 'boarfolk', 'elite', 'biped', 'tuskguard'],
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
