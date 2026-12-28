/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_boarfolk_base.js
 * Wave-CR-03 clean rebuild using `mythicHumanoidRigKit.js` (`0.022m/v`).
 *
 * Asset: `cfam_boarfolk_base` (猪头人基础阶 / Boarfolk Raider)
 * Burly tusked boarfolk raider (~1.67m tall):
 * - Athletic barrel-chested hunched porcine torso with broad deltoids, narrow waist,
 *   studded leather cuirass & war-belt, diagonal hemp-rope bandolier, dorsal bristle
 *   crest ridge, and rugged loin-tabard flaps (`fur`/`fabric`/`timber`/`iron`).
 * - Fierce projecting hog head with dark bristle mohawk, flat rosy-slate snout disk
 *   with nostrils, notched drooping ears (`ear_L`, `ear_R`), twin upturned curved
 *   ivory tusks (`ashlar`) on articulated `jaw`, and Style A bright amber `eye_cornea`
 *   (ID 30) eyes framed by crisp `eyelid_skin` (ID 31) orbits.
 * - Muscular 2-segment arms (`arm_L_upper`/`arm_L_lower`, `arm_R_upper`/`arm_R_lower`)
 *   carrying a heavy iron meat-cleaver/war-axe on `arm_R_lower`, bent-knee legs
 *   (`leg_L`, `leg_R`) with rope-wrapped shins and dark cloven war-trotters grounded
 *   solidly at `y = 0..2`.
 * - Honors ALL 4 looks in `VARIANT_MATRIX` (`common`/`veteran`, `base`/`long_tusks`,
 *   `null`/`mud_bristle`) with live `hand.R`, `hand.L`, `back.high`, `head` sockets.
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

export const ASSET_ID = 'cfam_boarfolk_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'timber',
  'fabric',
  'iron',
  'skin_living',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'long_tusks']);
const COATS = Object.freeze([null, 'mud_bristle']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'boarfolk',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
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
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  eyeless: false,
  eyeMaterialKey: 'eye_cornea',
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.14,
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

const HEAD_PIVOT = Object.freeze([0, 60, 4]);
const HEAD_LO = Object.freeze([-12, 52, -8]);
const HEAD_HI = Object.freeze([12, 74, 18]);

// zCornea = 11 is odd relative to evenLo(HEAD_LO[2]) = -8, so [10, 11] share one LOD1 bin.
// xStartAbs = 4, widthX = 2 places [-5,-4] and [4,5] symmetrically into LOD1 bins -3 and +2.
const EYE_SPEC = Object.freeze({
  xStartAbs: 4,
  yEven: 62,
  zCornea: 11,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

const PAL = Object.freeze({
  irisHex: 0xeba938,
  pupilHex: 0x160f0a,
  glintHex: 0xfff8df,
  lidHex: 0x33221a,
  browHex: 0x221611,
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
  eyelidHex: '#33221a',
  lashHex: '#1b120d',
  lipHex: '#462c24',
  backingHex: '#1e110d',
  eyeGlow01: 0.25,
  eyeGlowHex: '#eba938',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'forage',
  strideHz: 1.48,
  sway: 0.06,
  lateral: 0.024,
  counter: 0.09,
  crestLag: 0.24,
  breathHz: 0.5,
  breath: 0.002,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.44,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tusk_gore',
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: Object.freeze(['yawn', 'doze', 'dust_bathe']),
  eyeProfile: EYE_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L', 'foot_L']),
      at: Object.freeze([0, -4 * VS, 1.8 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R', 'foot_R']),
      at: Object.freeze([0, -4 * VS, 1.8 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0, -13 * VS, 3 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([0, -13 * VS, 3 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'back_high', bone: 'torso', at: Object.freeze([0, 14 * VS, -8 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 10 * VS, 2 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'boarfolk',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'long_tusks', regional: null }),
    Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'mud_bristle' }),
    Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'boarfolk',
  speciesId: 'boarfolk',
  assetId: ASSET_ID,
  voxelSizeMeters: VS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 4,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Thick-shouldered russet boarfolk raider with flat rosy-slate snout disk, upturned ivory tusks, drooping ears, dorsal bristle crest, studded leather cuirass, iron cleaver, and cloven war-trotters.',
    }),
    Object.freeze({
      key: 'common_long_tusks_plain',
      look: Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'long_tusks', regional: null }),
      structuralSummary: 'Elongated flaring ivory boar tusks and broader snout bridge over the stocky russet raider frame.',
    }),
    Object.freeze({
      key: 'veteran_base_mud_bristle',
      look: Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'mud_bristle' }),
      structuralSummary: 'Mud-caked bristle coat with iron shoulder guard, septum nose-ring, crimson chest sash, and thicker dorsal bristle crest.',
    }),
    Object.freeze({
      key: 'veteran_long_tusks_mud_bristle',
      look: Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' }),
      structuralSummary: 'Full veteran mud-bristle boarfolk charger with heavy elongated tusks, iron shoulder guard, septum ring, and crimson war-sash.',
    }),
  ]),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0, -0.286, 0.066]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([0, -0.286, 0.066]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.308, -0.176]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.22, 0.044]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.484, y: 0, z: -0.352 }),
  max: Object.freeze({ x: 0.484, y: 1.672, z: 0.484 }),
});

const BOAR_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.26, 0.28], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.38 }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.34], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.44 }),
  neck: jointLimits('neck', false, { rx: [-0.30, 0.42], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.50 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.48], ry: [-0.50, 0.50], rz: [-0.22, 0.22], bend: 0.58 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.58], ry: [0, 0], rz: [0, 0], bend: 0.58 }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.38, 0.38], bend: 0.46 }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.38, 0.38], bend: 0.46 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.34], ry: [-0.42, 0.42], rz: [-0.26, 0.26], bend: 0.50 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.35, 0.88], ry: [-0.42, 0.42], rz: [-0.55, 0.35], bend: 1.4 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.35, 0.88], ry: [-0.42, 0.42], rz: [-0.35, 0.55], bend: 1.4 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.25, 0.04], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 1.30 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.25, 0.04], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 1.30 }),
  leg_L: jointLimits('leg_L', false, { rx: [-0.75, 0.65], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.85 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
  leg_R: jointLimits('leg_R', false, { rx: [-0.75, 0.65], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.85 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
});

const TONES = Object.freeze({
  russetLit: makeTone('fur', 0x8f6246, 0.018),
  russetMain: makeTone('fur', 0x6f4830, 0.018),
  russetShade: makeTone('fur', 0x4b2f1f, 0.016),
  mudLit: makeTone('fur', 0x735b48, 0.018),
  mudMain: makeTone('fur', 0x564334, 0.018),
  mudShade: makeTone('fur', 0x3b2d22, 0.016),
  bellyLit: makeTone('fur', 0xa67d60, 0.016),
  bellyShade: makeTone('fur', 0x7b5840, 0.015),
  bristleLit: makeTone('fur', 0x402a1f, 0.018),
  bristleDark: makeTone('fur', 0x241711, 0.016),
  leatherLit: makeTone('fur', 0x66432b, 0.016),
  leatherMain: makeTone('fur', 0x4a2f1e, 0.016),
  leatherDark: makeTone('fur', 0x321f13, 0.015),
  ropeLit: makeTone('timber', 0xbca06d, 0.018),
  ropeShade: makeTone('timber', 0x8c7246, 0.016),
  haftWood: makeTone('timber', 0x5c3c24, 0.018),
  haftDark: makeTone('timber', 0x3e2716, 0.015),
  clothRed: makeTone('silk', 0x8c3128, 0.018),
  clothDark: makeTone('silk', 0x5e201b, 0.016),
  snoutLit: makeTone('plaster', 0xb87670, 0.014),
  snoutSlate: makeTone('plaster', 0x8f5b58, 0.014),
  nostrilDark: makeTone('ashlar', 0x2b1718, 0.010),
  mouthDark: makeTone('plaster', 0x241214, 0.010),
  tongueRose: makeTone('plaster', 0xb5535e, 0.012),
  ivoryTip: makeTone('ashlar', 0xf3ead4, 0.012),
  ivoryMid: makeTone('ashlar', 0xdccbb0, 0.014),
  ivoryBase: makeTone('ashlar', 0xa89678, 0.014),
  hoofDark: makeTone('ashlar', 0x29221f, 0.012),
  hoofSole: makeTone('ashlar', 0x1a1513, 0.010),
  ironLit: makeTone('metal', 0x8b96a3, 0.016),
  ironMain: makeTone('metal', 0x58616c, 0.016),
  ironDark: makeTone('metal', 0x393f47, 0.014),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'boarfolk',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'long_tusks' ? 'long_tusks' : 'base',
    regional: rawLook.regional === 'mud_bristle' ? 'mud_bristle' : null,
  };
}

function makeHideShaders(isMud) {
  const hide = makeSegmentedShader({
    lit: () => (isMud ? TONES.mudLit : TONES.russetLit),
    main: () => (isMud ? TONES.mudMain : TONES.russetMain),
    shade: () => (isMud ? TONES.mudShade : TONES.russetShade),
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'fur',
  });
  const belly = makeSegmentedShader({
    lit: () => TONES.bellyLit,
    main: () => (isMud ? TONES.mudLit : TONES.bellyLit),
    shade: () => TONES.bellyShade,
    litThreshold: 0.25,
    shadeThreshold: -0.30,
    mat: 'fur',
  });
  const cuirass = makeSegmentedShader({
    lit: () => TONES.leatherLit,
    main: () => TONES.leatherMain,
    shade: () => TONES.leatherDark,
    litThreshold: 0.35,
    shadeThreshold: -0.25,
    mat: 'fur',
  });
  const iron = makeSegmentedShader({
    lit: () => TONES.ironLit,
    main: () => TONES.ironMain,
    shade: () => TONES.ironDark,
    litThreshold: 0.32,
    shadeThreshold: -0.25,
    mat: 'iron',
  });
  const forged = iron;
  const bristle = makeSegmentedShader({
    lit: () => TONES.bristleLit,
    main: () => TONES.bristleDark,
    shade: () => TONES.bristleDark,
    litThreshold: 0.38,
    shadeThreshold: -0.20,
    mat: 'fur',
  });
  const rope = makeSegmentedShader({
    lit: () => TONES.ropeLit,
    main: () => TONES.ropeLit,
    shade: () => TONES.ropeShade,
    litThreshold: 0.25,
    shadeThreshold: -0.25,
    mat: 'fur',
  });
  const cloth = makeSegmentedShader({
    lit: () => TONES.clothRed,
    main: () => TONES.clothRed,
    shade: () => TONES.clothDark,
    litThreshold: 0.35,
    shadeThreshold: -0.20,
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
  return { hide, belly, cuirass, iron, forged, bristle, rope, cloth, hoof };
}

function animateBoarfolk(handle, t, clip, actionT) {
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
    ? 0.20 * Math.sin(t * 7.2)
    : 0.06 * Math.sin(t * 2.6);
  if (earL) earL.rotation.z = -earBob;
  if (earR) earR.rotation.z = earBob;
  if (tail) tail.rotation.y = 0.24 * Math.sin(t * 5.2);

  if (clip === 'attack_charge') {
    if (torso) torso.rotation.x = 0.24;
    if (neck) neck.rotation.x = 0.22;
    if (head) head.rotation.x = 0.14;
    if (jaw) jaw.rotation.x = 0.18 + 0.12 * Math.abs(Math.sin(actionT * 6.0));
    if (foreR) foreR.rotation.x = -0.32;
    if (foreL) foreL.rotation.x = -0.28;
  } else if (clip === 'roar' || clip === 'special') {
    const surge = 0.5 + 0.5 * Math.sin(actionT * 4.8);
    if (head) head.rotation.x = -0.26 * surge;
    if (jaw) jaw.rotation.x = 0.44 * surge;
    if (armR) armR.rotation.x = -1.05 * surge;
    if (armL) armL.rotation.x = -0.78 * surge;
    if (foreR) foreR.rotation.x = -0.36 * surge;
    if (foreL) foreL.rotation.x = -0.26 * surge;
  } else if (clip === 'graze') {
    const sniff = Math.sin(t * 6.4);
    if (torso) torso.rotation.x = 0.18;
    if (neck) neck.rotation.x = 0.28 + 0.05 * sniff;
    if (head) head.rotation.x = 0.20 - 0.04 * sniff;
    if (jaw) jaw.rotation.x = 0.10 * Math.abs(sniff);
  } else if (clip === 'attack' || clip === 'attack_bite') {
    const swing = Math.sin(actionT * 5.8);
    if (armR) armR.rotation.x = -0.95 + 0.52 * swing;
    if (foreR) foreR.rotation.x = -0.34 - 0.20 * Math.max(0, -swing);
    if (jaw) jaw.rotation.x = 0.30 * Math.max(0, swing);
  } else if (jaw) {
    jaw.rotation.x = 0.03 + 0.02 * Math.sin(t * 1.4);
  }

  for (const j of [earL, earR, jaw, tail, neck, head, torso, armR, armL, foreR, foreL]) {
    j?.object3D?.rotation?.set?.(j.rotation.x, j.rotation.y, j.rotation.z);
  }
}

export function buildVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isLongTusks = look.form === 'long_tusks';
  const isMud = look.regional === 'mud_bristle';
  const sh = makeHideShaders(isMud);

  // Confirm headLo.z is even so odd zCornea = 11 pairs with 10 in one LOD1 bin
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
    limits: BOAR_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate: animateBoarfolk,
    sculpt(part) {
      // 1. Pelvis: broad iliac hips, leather war-belt, iron buckle, loin-tabard & left-hip pouch
      part('pelvis', 'root', [0, 30, 0], [-14, 18, -10], [14, 38, 12], 'fur', (h) => {
        h.superEllipsoid(0, 30.5, 0.2, 9.2, 5.2, 6.2, 2.25, sh.hide, 'fur');
        h.superEllipsoid(0, 33.4, 0.2, 9.8, 2.0, 6.6, 2.4, (x, y, z, nx, ny, nz) => (
          y === 34 ? sh.rope(x, y, z, nx, ny, nz) : sh.cuirass(x, y, z, nx, ny, nz)
        ), 'fur');
        // Belt clasp (iron ring plate on veteran, hemp-rope knot on common)
        h.superEllipsoid(0, 33.4, 7.0, 2.8, 2.1, 1.3, 2.5, isVeteran ? sh.forged : sh.rope, isVeteran ? 'iron' : 'fur');
        // Front and rear curved, tapered war-tabard flaps (lowers flatEndCapScore < 0.30)
        for (let y = 20; y <= 32; y += 1) {
          const halfW = 5.4 - Math.max(0, 25 - y) * 0.42;
          const trim = y <= 22 || (isVeteran && y === 23);
          const bow = Math.cos(((y - 26) / 7) * 0.65) * 0.85;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            if (Math.abs(x) > halfW) continue;
            const curve = 1.0 - (Math.abs(x) / (halfW + 1.0)) * 1.1;
            const zF = 5.8 + bow + curve * 0.9;
            const zB = -5.8 - bow - curve * 0.9;
            const colFn = trim ? sh.cloth : sh.cuirass;
            h.point(x, y, zF, colFn, 'fur');
            h.point(x, y, zF - 1, colFn, 'fur');
            h.point(x, y + 1, zB, colFn, 'fur');
            h.point(x, y + 1, zB + 1, colFn, 'fur');
          }
        }
        // Hip tassets bridging thigh tops
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 9.6, 29.0, 0.2, 2.0, 4.2, 4.4, 2.4, sh.cuirass, 'fur');
          h.point(s * 11, 30, 2, TONES.ironLit, 'iron');
          h.point(s * 11, 30, -2, TONES.ironLit, 'iron');
        }
        // Left-hip foraging tuber pouch (-X)
        h.superEllipsoid(-11.4, 29.4, -0.5, 2.2, 3.0, 2.8, 2.45, sh.cuirass, 'fur');
        h.box(-12, 31, -2, -10, 32, 1, () => TONES.ropeLit, 'fur');
      });

      // 2. Curly tufted boar tail rooted solidly into rear pelvis
      part('tail_0', 'pelvis', [0, 30, -6], [-4, 26, -16], [4, 38, -4], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 30.2, z: -5.2, rx: 1.8, ry: 1.7, rz: 1.8, p: 2.1 },
            { x: 0.4, y: 30.8, z: -9.4, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
            { x: -0.4, y: 33.0, z: -11.4, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
          ],
          sh.hide,
          'fur',
        );
        h.ellipsoid(-0.2, 31.8, -12.8, 1.9, 1.8, 1.8, sh.bristle, 'fur');
      });

      // 3. Torso: athletic barrel-chested boar torso, studded leather cuirass & dorsal bristle crest
      part('torso', 'pelvis', [0, 34, 0], [-16, 30, -14], [16, 60, 14], 'fur', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 34.0,
          waistY: 38.0,
          chestY: 47.0,
          shoulderY: 54.0,
          zPelvis: 0,
          zWaist: 0.4,
          zChest: 1.4,
          zShoulder: 0.8,
          rPelvis: [7.6, 4.4, 5.4],
          rWaist: [7.0, 4.2, 5.0],
          rChest: [10.4, 6.2, 6.6],
          rShoulder: [11.6, 4.8, 5.8],
          shadeFn: sh.hide,
          beltShade: sh.rope,
          beltMat: 'fur',
          mat: 'fur',
        });
        // Hunched muscular boar trapezius hump tapering toward neck (zero flat caps)
        h.superEllipsoid(0, 54.2, -1.6, 9.2, 5.2, 6.6, 2.2, sh.hide, 'fur');
        // Warmer underchest fur panel
        h.superEllipsoid(0, 46.5, 4.8, 6.8, 5.6, 3.6, 2.2, sh.belly, 'fur');
        // Studded leather cuirass wrap hugging ribs cleanly
        h.superEllipsoid(0, 44.5, 1.0, 10.6, 5.6, 6.9, 2.35, (x, y, z, nx, ny, nz) => {
          if (Math.abs(x) <= 4 && y >= 47 && z > 2) return null;
          if (y >= 40 && y <= 41 && z > 5) return sh.rope(x, y, z, nx, ny, nz);
          return sh.cuirass(x, y, z, nx, ny, nz);
        }, 'fur');
        // Forged iron studs across cuirass rim
        for (const sx of [-7, -3, 3, 7]) {
          h.point(sx, 47, 7, TONES.ironLit, 'iron');
          h.point(sx, 42, 7, TONES.ironMain, 'iron');
        }
        // Diagonal hemp-rope & leather bandolier sling
        h.sculptChain(
          [
            { x: -9.8, y: 54.8, z: 3.4, rx: 1.5, ry: 1.4, rz: 1.5, p: 2.1 },
            { x: -2.0, y: 46.2, z: 8.2, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.1 },
            { x: 6.8, y: 37.6, z: 6.2, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.1 },
          ],
          isVeteran ? sh.cloth : sh.rope,
          'fabric',
        );
        h.sculptChain(
          [
            { x: -9.8, y: 54.8, z: -3.2, rx: 1.5, ry: 1.4, rz: 1.5, p: 2.1 },
            { x: -1.4, y: 46.2, z: -7.2, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.1 },
            { x: 6.8, y: 37.6, z: -5.4, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.1 },
          ],
          sh.rope,
          'fabric',
        );
        // Sculpted dark dorsal bristle mane crest curving over hunched back
        const crestDepth = isVeteran ? 10.2 : 8.6;
        h.sculptChain(
          [
            { x: 0, y: 42.0, z: -6.8, rx: 1.7, ry: 2.0, rz: 2.2, p: 2.1 },
            { x: 0, y: 49.0, z: -8.2, rx: 2.0, ry: 2.6, rz: 2.8, p: 2.1 },
            { x: 0, y: 56.0, z: -crestDepth + 2.0, rx: 2.2, ry: 2.8, rz: 3.0, p: 2.1 },
          ],
          sh.bristle,
          'fur',
        );
        // Veteran reinforced iron shoulder guard on L (-X)
        if (isVeteran) {
          h.superEllipsoid(-11.4, 54.6, 0.8, 4.4, 3.6, 5.2, 2.35, sh.forged, 'iron');
          h.sculptChain(
            [
              { x: -13.0, y: 57.6, z: 0.8, rx: 1.2, ry: 1.3, rz: 1.2, p: 2.0 },
              { x: -14.2, y: 59.8, z: 0.8, rx: 0.85, ry: 1.0, rz: 0.85, p: 2.0 },
            ],
            sh.iron,
            'iron',
          );
        }
      });

      // 4. Neck: thick forward-leaning muscular bull-neck bridging torso & head seamlessly
      part('neck', 'torso', [0, 56, 2], [-8, 50, -6], [8, 66, 10], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 53.0, z: 0.2, rx: 6.4, ry: 4.0, rz: 5.4, p: 2.2 },
            { x: 0, y: 58.2, z: 2.4, rx: 5.8, ry: 3.8, rz: 5.2, p: 2.2 },
            { x: 0, y: 62.6, z: 3.8, rx: 5.2, ry: 3.2, rz: 4.8, p: 2.15 },
          ],
          sh.hide,
          'fur',
        );
        h.sculptChain(
          [
            { x: 0, y: 55.6, z: -3.2, rx: 2.0, ry: 2.2, rz: 2.4, p: 2.1 },
            { x: 0, y: 63.0, z: -1.6, rx: 2.0, ry: 2.4, rz: 2.6, p: 2.1 },
          ],
          sh.bristle,
          'fur',
        );
      });

      // 5. Head: fierce hog skull, solid lower jaw & upturned tusks, drooping ears, snout disk & Style A eye_cornea
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'fur', (h) => {
        // Cranium tapering forward into broad porcine snout bridge
        h.sculptChain(
          [
            { x: 0, y: 62.6, z: -2.6, rx: 5.2, ry: 5.2, rz: 4.4, p: 2.15 },
            { x: 0, y: 63.4, z: 3.2, rx: 6.8, ry: 6.4, rz: 5.6, p: 2.2 },
            { x: 0, y: 62.4, z: 8.2, rx: 6.4, ry: 5.6, rz: 4.8, p: 2.25 },
            { x: 0, y: 60.2, z: 12.2, rx: 4.6, ry: 3.6, rz: 3.6, p: 2.3 },
            { x: 0, y: 59.6, z: 15.2, rx: isLongTusks ? 3.8 : 3.4, ry: 2.8, rz: 2.4, p: 2.35 },
          ],
          sh.hide,
          'fur',
        );
        // Sculpted solid lower jaw & chin integrated seamlessly beneath snout
        h.sculptChain(
          [
            { x: 0, y: 56.8, z: 6.2, rx: 5.0, ry: 2.4, rz: 3.2, p: 2.25 },
            { x: 0, y: 56.2, z: 11.4, rx: 4.0, ry: 2.1, rz: 2.8, p: 2.3 },
            { x: 0, y: 56.4, z: 14.6, rx: 3.0, ry: 1.7, rz: 2.0, p: 2.3 },
          ],
          sh.hide,
          'fur',
        );
        // Twin upturned curved ivory tusks
        const flareX = isLongTusks ? 9.4 : 7.8;
        const tipY = isLongTusks ? 65.4 : 62.6;
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.6, y: 56.4, z: 12.6, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.1 },
              { x: s * (flareX - 1.2), y: 59.2, z: 15.2, rx: 1.25, ry: 1.35, rz: 1.25, p: 2.1 },
              { x: s * flareX, y: tipY, z: 14.4, rx: 0.85, ry: 1.0, rz: 0.85, p: 2.05 },
            ],
            (_x, y) => (y < 58 ? TONES.ivoryBase : y < 61 ? TONES.ivoryMid : TONES.ivoryTip),
            'ashlar',
          );
          // Drooping notched porcine ears integrated cleanly into cranium sides
          h.sculptChain(
            [
              { x: s * 5.8, y: 65.2, z: 2.2, rx: 1.9, ry: 2.0, rz: 1.9, p: 2.15 },
              { x: s * 8.6, y: 64.2, z: 3.4, rx: 1.9, ry: 2.1, rz: 1.6, p: 2.2 },
              { x: s * 9.8, y: 60.8, z: 4.8, rx: 1.5, ry: 1.9, rz: 1.3, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (nz > 0.35 && y >= 61 && y <= 64 ? TONES.snoutLit : sh.hide(x, y, z, nx, ny, nz)),
            'fur',
          );
          h.box(s * 8, 62, 4, s * 9, 63, 4, () => TONES.snoutLit, 'skin_living');
        }
        // Sculpted dark dorsal bristle mohawk sweeping across crown
        h.sculptChain(
          [
            { x: 0, y: 67.4, z: -4.2, rx: 2.0, ry: 2.4, rz: 2.6, p: 2.1 },
            { x: 0, y: 70.6, z: 1.8, rx: 2.2, ry: 3.0, rz: 3.2, p: 2.1 },
            { x: 0, y: 69.2, z: 7.4, rx: 1.8, ry: 2.2, rz: 2.6, p: 2.1 },
          ],
          sh.bristle,
          'fur',
        );
        // Heavy dark supraorbital brow sitting strictly above eye level (y >= 65.5)
        h.superEllipsoid(0, 65.8, 8.0, 5.6, 1.2, 2.0, 2.25, sh.bristle, 'fur');
        // Flat rosy-slate porcine snout disk & twin vertical dark nostrils
        h.superEllipsoid(0, 59.8, 15.8, isLongTusks ? 3.8 : 3.4, 2.7, 1.6, 2.55, (x, y, z, nx, ny) => (
          ny > 0.15 ? TONES.snoutLit : TONES.snoutSlate
        ), 'skin_living');
        h.box(-2, 59, 17, -2, 60, 17, () => TONES.nostrilDark, 'ashlar');
        h.box(2, 59, 17, 2, 60, 17, () => TONES.nostrilDark, 'ashlar');
        // Veteran forged septum ring piercing snout tip
        if (isVeteran) {
          h.box(-1, 56, 16, 1, 57, 17, (x, y) => (y === 57 && x === 0 ? null : TONES.ironLit), 'ashlar');
        }
        // Dark mouth crease line beneath snout
        h.box(-3, 57, 15, 3, 57, 15, () => TONES.mouthDark, 'eyelid_skin');
        // Style A bright amber `eye_cornea` (ID 30) framed cleanly in `eyelid_skin` (ID 31)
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

      // 6. Muscular 2-Segment Arms (`arm_L_upper`/`lower`, `arm_R_upper`/`lower`) + heavy iron meat-cleaver/war-axe on `arm_R_lower`
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const ax = s * 13;
        const ex = s * 15;
        const isWeaponArm = side === 'R';
        const uLoX = isWeaponArm ? 7 : -19;
        const uHiX = isWeaponArm ? 19 : -7;
        part(`arm_${side}_upper`, 'torso', [ax, 52, 0], [uLoX, 34, -5], [uHiX, 58, 7], 'fur', (h) => {
          // Broad deltoid cap tucked deeply inside torso shoulder socket down through elbow joint (1 material: 'fur')
          h.sculptChain(
            [
              { x: s * 11.4, y: 53.0, z: 0.8, rx: 4.2, ry: 4.2, rz: 4.2, p: 2.15 },
              { x: s * 14.0, y: 45.0, z: 1.4, rx: 3.4, ry: 3.8, rz: 3.4, p: 2.2 },
              { x: s * 14.6, y: 38.0, z: 2.8, rx: 3.2, ry: 3.5, rz: 3.2, p: 2.2 },
            ],
            sh.hide,
            'fur',
          );
        });

        const fLoX = isWeaponArm ? 10 : -20;
        const fHiX = isWeaponArm ? 21 : -10;
        const fHiY = isWeaponArm ? 64 : 45;
        const fHiZ = isWeaponArm ? 20 : 11;
        part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 39, 3], [fLoX, 20, -4], [fHiX, fHiY, fHiZ], 'fur', (h) => {
          // Solidly overlapping elbow socket cap down through forearm and wrist
          h.sculptChain(
            [
              { x: s * 14.6, y: 40.5, z: 2.6, rx: 3.1, ry: 3.2, rz: 3.1, p: 2.2 },
              { x: s * 14.7, y: 36.8, z: 3.2, rx: 3.0, ry: 3.2, rz: 3.1, p: 2.2 },
              { x: s * 14.8, y: 29.0, z: 4.8, rx: 2.9, ry: 3.2, rz: 3.0, p: 2.25 },
            ],
            sh.hide,
            'fur',
          );
          // Studded leather bracer + hemp rope wrist binding
          h.superEllipsoid(s * 14.7, 33.4, 3.8, 3.4, 4.4, 3.5, 2.35, (x, y, z, nx, ny, nz) => (
            y === 31 || y === 36 ? sh.rope(x, y, z, nx, ny, nz) : sh.cuirass(x, y, z, nx, ny, nz)
          ), 'fur');
          h.point(s * 18, 34, 4, TONES.ironLit, isWeaponArm ? 'iron' : 'fur');
          // Clenched sturdy boar fist
          h.superEllipsoid(s * 14.8, 25.4, 5.8, 2.8, 2.8, 3.1, 2.35, sh.hide, 'fur');
          h.box(s * 14 - 1, 24, 8, s * 14 + 2, 26, 8, () => TONES.hoofDark, 'fur');

          // Heavy iron meat-cleaver / war-axe angled forward & outward in `arm_R_lower`
          if (isWeaponArm) {
            h.sculptChain(
              [
                { x: 15.6, y: 21.6, z: 2.6, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.1 },
                { x: 16.0, y: 25.6, z: 6.2, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.1 },
                { x: 16.8, y: 36.2, z: 11.4, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.1 },
                { x: 17.5, y: 46.8, z: 15.4, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.1 },
              ],
              (_x, y) => (y % 4 === 0 ? TONES.haftDark : TONES.haftWood),
              'timber',
            );
            // Iron grip collar & pommel cap
            h.superEllipsoid(15.6, 21.2, 2.2, 1.4, 1.2, 1.4, 2.4, sh.iron, 'iron');
            h.superEllipsoid(17.1, 40.6, 13.0, 1.5, 2.4, 1.8, 2.4, sh.forged, 'iron');
            // Broad notched butcher-cleaver / war-axe blade projecting forward (+Z)
            for (let y = 39; y <= 57; y += 1) {
              const t = (y - 39) / 18;
              const backZ = Math.round(11.6 + t * 4.2);
              const frontZ = Math.round(15.2 + Math.sin(t * Math.PI * 0.92) * 3.8 + t * 1.0);
              const bx = Math.round(16.8 + t * 1.2);
              for (let z = backZ; z <= frontZ; z += 1) {
                const isEdge = z >= frontZ - 1;
                const isSpine = z === backZ;
                const notch = y === 50 && z === frontZ;
                if (notch) continue;
                const col = isEdge ? TONES.ironLit : isSpine ? TONES.ironDark : TONES.ironMain;
                h.point(bx, y, z, col, 'iron');
                if (!isEdge) h.point(bx + 1, y, z, col, 'iron');
              }
            }
            // Forged top spike tip on cleaver spine
            h.box(18, 57, 15, 19, 60, 16, () => TONES.ironLit, 'iron');
          }
        });
      }

      // 7. Sturdy bent-knee legs (`leg_L/R`) + articulated cloven war-trotters (`foot_L/R`) grounded at y = 0..2
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const hx = s * 6.5;
        const cx = Math.round(hx);
        part(`leg_${side}`, 'pelvis', [hx, 28, 0], [Math.floor(hx) - 6, 3, -6], [Math.ceil(hx) + 6, 33, 8], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hx, y: 29.8, z: 0, rx: 3.8, ry: 4.0, rz: 4.0, p: 2.2 },
              { x: hx, y: 22.8, z: 0.9, rx: 3.4, ry: 3.5, rz: 3.6, p: 2.15 },
              { x: hx, y: 16.0, z: 1.8, rx: 3.0, ry: 3.2, rz: 3.2, p: 2.3 },
              { x: hx, y: 10.6, z: 0.6, rx: 2.9, ry: 3.0, rz: 3.0, p: 2.15 },
              { x: hx, y: 4.8, z: -0.4, rx: 2.7, ry: 2.4, rz: 2.8, p: 2.25 },
            ],
            (x, y, z, nx, ny, nz) => (
              y >= 7 && y <= 15
                ? (y === 9 || y === 12 || y === 15 ? sh.rope(x, y, z, nx, ny, nz) : sh.cuirass(x, y, z, nx, ny, nz))
                : sh.hide(x, y, z, nx, ny, nz)
            ),
            'fur',
          );
          // Shin-stud on leather wrap
          h.point(cx + s * 3, 14, 1, TONES.ironLit, 'fur');
        });

        part(`foot_${side}`, `leg_${side}`, [hx, 4, 0], [Math.floor(hx) - 5, 0, -5], [Math.ceil(hx) + 5, 7, 9], 'ashlar', (h) => {
          h.sculptChain(
            [
              { x: hx, y: 5.2, z: -0.4, rx: 2.3, ry: 1.8, rz: 2.4, p: 2.2 },
              { x: hx, y: 2.8, z: 1.2, rx: 2.7, ry: 1.6, rz: 3.2, p: 2.25 },
            ],
            sh.hoof,
            'ashlar',
          );
          h.cylinderY(
            hx,
            0,
            2,
            1.8,
            2.9,
            4.1,
            (x, y, z, nx, ny, nz) => (y === 0 ? TONES.hoofSole : sh.hoof(x, y, z, nx, ny, nz)),
            'ashlar',
          );
          // Distinct front cloven cleft
          h.box(cx, 0, 5, cx, 2, 6, () => TONES.hoofSole, 'ashlar');
          for (let y = 0; y <= 2; y += 1) {
            h.point(cx, y, 6, TONES.hoofSole, 'ashlar');
          }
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
  name: '猪头人基础阶',
  nameEn: 'Boarfolk Raider',
  lore: '肩背厚实、獠牙外拱的粗豪亚人族群，与兽人并无血缘，惯在林缘与丘陵洼地筑起泥栅猪寨。嗅觉极敏，嗜食块茎与橡果，挥舞沉重铁肉斧冲锋陷阵。',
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
  tags: ['fauna', 'creature', 'creature_family', 'boarfolk', 'biped', 'deep_forest', 'hills', 'farmland', 'ruin'],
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
    inst.look = resolveLook(ctx.look);
  }
  return inst;
}
