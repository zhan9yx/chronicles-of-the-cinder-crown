/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_troll_base.js
 * Wave-CR-04 clean rebuild using `hostileBipedRigKit.js` (`0.026m/v`).
 *
 * Asset: `cfam_troll_base` (巨魔基础阶 / Marsh Troll)
 * Hunched long-armed towering marsh and frost troll (~2.08m tall):
 * - Heavy low-slung hips with tattered bog-hide loincloth & bone trophy,
 *   pot-bellied gnarled mossy grey-green torso (frost-slate on `frost_troll`),
 *   broad hunched trapezius hump, and sculpted dorsal wart ridges.
 * - Dense marsh-moss & lichen mantle carpeting hunched shoulders (`mossback`).
 * - Prognathous low-browed troll skull with drooping hooked nose, large
 *   pointed drooping ears (`ear_L`, `ear_R`), heavy brow, solid integrated
 *   underbite jaw with upturned ivory lower tusks (`ashlar`), and Style A
 *   fierce amber `eye_cornea` (ID 30) + `eyelid_skin` (ID 31) eyes; ZERO
 *   separate `jaw` bone.
 * - Overlong sinewy ape-like arms reaching knee level with gnarled 3-clawed
 *   fists + rough iron-banded timber club on `brute`.
 * - Squat bowed muscular legs & broad flat 3-toed feet grounded at `y = 0..2`.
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

export const ASSET_ID = 'cfam_troll_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'skin_living',
  'fur',
  'foliage',
  'ashlar',
  'timber',
  'forged_metal',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'brute']);
const FORMS = Object.freeze(['base', 'mossback']);
const COATS = Object.freeze([null, 'frost_troll']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'troll',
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
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  eyeless: false,
  eyeMaterialKey: 'eye_cornea',
  pupilShape: 'Round',
  nocturnalDilate: 0.65,
  nightGlow: 0.35,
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

const HEAD_PIVOT = Object.freeze([0, 67, 10]);
const HEAD_LO = Object.freeze([-12, 58, 0]);
const HEAD_HI = Object.freeze([12, 80, 25]);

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
  irisHex: 0xf4a624,
  pupilHex: 0x18130d,
  glintHex: 0xfff8df,
  lidHex: 0x3a4a38,
  browHex: 0x2c382a,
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
  eyelidHex: '#3a4a38',
  lashHex: '#201914',
  lipHex: '#3a2c24',
  backingHex: '#1f1512',
  eyeGlow01: 0.35,
  eyeGlowHex: '#e6a83a',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'guard',
  strideHz: 1.42,
  sway: 0.072,
  lateral: 0.032,
  counter: 0.11,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0,
  curiosity: 0.16,
  windup: 0.38,
  strike: 0.19,
  recovery: 0.48,
  availableActions: AVAILABLE_ACTIONS,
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
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0.026, -0.52, 0.13]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([-0.026, -0.52, 0.13]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.104, 0]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.468, -0.26]), up: UP_VEC, forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'back_high', bone: 'torso', at: Object.freeze([0, 0.728, -0.286]), up: UP_VEC, forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.026, 0.312]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'snout', bone: 'head', at: Object.freeze([0, 0.026, 0.312]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 0.26, 0.026]), up: UP_VEC, forward: FWD_VEC }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'troll',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'troll', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'troll', rank: 'common', specialty: null, form: 'mossback', regional: null }),
    Object.freeze({ familyId: 'troll', rank: 'brute', specialty: null, form: 'base', regional: 'frost_troll' }),
    Object.freeze({ familyId: 'troll', rank: 'brute', specialty: null, form: 'mossback', regional: 'frost_troll' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'troll',
  speciesId: 'troll',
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
      look: Object.freeze({ familyId: 'troll', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hunched long-armed marsh troll with gnarled grey-green mossy hide, drooping hooked nose, large pointed ears, upturned lower tusks, knee-reaching clawed arms, broad flat feet, and bog-hide loincloth.',
    }),
    Object.freeze({
      key: 'common_mossback_plain',
      look: Object.freeze({ familyId: 'troll', rank: 'common', specialty: null, form: 'mossback', regional: null }),
      structuralSummary: 'Dense damp marsh-moss mantle and bright lichen crust carpeting the hunched troll spine and shoulders.',
    }),
    Object.freeze({
      key: 'brute_base_frost_troll',
      look: Object.freeze({ familyId: 'troll', rank: 'brute', specialty: null, form: 'base', regional: 'frost_troll' }),
      structuralSummary: 'Cold slate-blue snow-pass frost troll hide with heavier upturned tusks, bone-talisman hip belt, and iron-banded timber club.',
    }),
    Object.freeze({
      key: 'brute_mossback_frost_troll',
      look: Object.freeze({ familyId: 'troll', rank: 'brute', specialty: null, form: 'mossback', regional: 'frost_troll' }),
      structuralSummary: 'Full frost-pass brute troll with heavy lichen-crusted shoulder hump, protruding tusks, gnarled claws, and iron-banded timber club.',
    }),
  ]),
});

export const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.026, -0.52, 0.13]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.026, -0.52, 0.13]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.728, -0.286]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.26, 0.026]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.676, y: 0, z: -0.442 }),
  max: Object.freeze({ x: 0.676, y: 2.08, z: 0.676 }),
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

const TROLL_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.26, 0.30], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.38 }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.34], ry: [-0.32, 0.32], rz: [-0.20, 0.20], bend: 0.44 }),
  neck: jointLimits('neck', false, { rx: [-0.30, 0.38], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.50 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.42], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.56 }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.26, 0.26], ry: [-0.28, 0.28], rz: [-0.36, 0.36], bend: 0.44 }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.26, 0.26], ry: [-0.28, 0.28], rz: [-0.36, 0.36], bend: 0.44 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.45, 0.90], ry: [-0.42, 0.42], rz: [-0.56, 0.30], bend: 1.50 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.45, 0.90], ry: [-0.42, 0.42], rz: [-0.30, 0.56], bend: 1.50 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.32, 0.04], ry: [-0.28, 0.28], rz: [-0.20, 0.20], bend: 1.38 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.32, 0.04], ry: [-0.28, 0.28], rz: [-0.20, 0.20], bend: 1.38 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.76, 0.68], ry: [-0.20, 0.20], rz: [-0.18, 0.18], bend: 0.86 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.76, 0.68], ry: [-0.20, 0.20], rz: [-0.18, 0.18], bend: 0.86 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.90], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.94 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.90], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.94 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.42, 0.42], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.48 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.42, 0.42], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.48 }),
});

const TONES = Object.freeze({
  marshLit: makeTone('plaster', 0x72876b, 0.012),
  marshMain: makeTone('plaster', 0x566a50, 0.012),
  marshShade: makeTone('plaster', 0x3b4a37, 0.010),
  frostLit: makeTone('plaster', 0x8aa0a6, 0.012),
  frostMain: makeTone('plaster', 0x697f85, 0.012),
  frostShade: makeTone('plaster', 0x48585d, 0.010),
  bellyLit: makeTone('plaster', 0x90a382, 0.012),
  bellyFrost: makeTone('plaster', 0xa2b8bc, 0.012),
  mossLit: makeTone('fur', 0x79be4c, 0.016),
  mossMain: makeTone('fur', 0x4e9134, 0.016),
  mossShade: makeTone('fur', 0x2f5e24, 0.014),
  frostMossLit: makeTone('fur', 0xa2dbd0, 0.016),
  frostMossMain: makeTone('fur', 0x68a397, 0.016),
  bogHideLit: makeTone('fur', 0x6a5038, 0.014),
  bogHideMain: makeTone('fur', 0x4b3826, 0.014),
  bogRope: makeTone('timber', 0x96825c, 0.014),
  tuskIvory: makeTone('ashlar', 0xefe0b6, 0.010),
  tuskBase: makeTone('ashlar', 0xbca97d, 0.012),
  clawDark: makeTone('ashlar', 0x332f28, 0.010),
  clubLit: makeTone('timber', 0x7e5332, 0.014),
  clubMain: makeTone('timber', 0x5f3e24, 0.014),
  clubShade: makeTone('timber', 0x3d2616, 0.012),
  ironBand: makeTone('metal', 0x5e666f, 0.012),
  ironEdge: makeTone('metal', 0x949da6, 0.012),
  soleDark: makeTone('plaster', 0x263024, 0.010),
  mouthDark: makeTone('plaster', 0x291318, 0.010),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'troll',
    rank: rawLook.rank === 'brute' ? 'brute' : 'common',
    specialty: null,
    form: rawLook.form === 'mossback' ? 'mossback' : 'base',
    regional: rawLook.regional === 'frost_troll' ? 'frost_troll' : null,
  };
}

function makeTrollShaders(isFrost) {
  const hide = makeSegmentedShader({
    lit: isFrost ? TONES.frostLit : TONES.marshLit,
    main: isFrost ? TONES.frostMain : TONES.marshMain,
    shade: isFrost ? TONES.frostShade : TONES.marshShade,
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'skin_living',
  });
  const belly = makeSegmentedShader({
    lit: isFrost ? TONES.bellyFrost : TONES.bellyLit,
    main: isFrost ? TONES.frostLit : TONES.marshLit,
    shade: isFrost ? TONES.frostShade : TONES.marshShade,
    litThreshold: 0.25,
    shadeThreshold: -0.30,
    mat: 'skin_living',
  });
  const moss = makeSegmentedShader({
    lit: isFrost ? TONES.frostMossLit : TONES.mossLit,
    main: isFrost ? TONES.frostMossMain : TONES.mossMain,
    shade: TONES.mossShade,
    litThreshold: 0.26,
    shadeThreshold: -0.28,
    mat: 'foliage',
  });
  const bogHide = makeSegmentedShader({
    lit: TONES.bogHideLit,
    main: TONES.bogHideMain,
    shade: TONES.bogHideMain,
    litThreshold: 0.30,
    shadeThreshold: -0.25,
    mat: 'fur',
  });
  const club = makeSegmentedShader({
    lit: TONES.clubLit,
    main: TONES.clubMain,
    shade: TONES.clubShade,
    litThreshold: 0.30,
    shadeThreshold: -0.25,
    mat: 'timber',
  });
  const iron = makeSegmentedShader({
    lit: TONES.ironEdge,
    main: TONES.ironBand,
    shade: TONES.ironBand,
    litThreshold: 0.30,
    shadeThreshold: -0.25,
    mat: 'forged_metal',
  });
  return { hide, belly, moss, bogHide, club, iron };
}

function animateTrollBase(handle, t, clip, actionT) {
  const earL = handle.joints.ear_L;
  const earR = handle.joints.ear_R;
  const torso = handle.joints.torso;
  const armR = handle.joints.arm_R_upper;
  const armL = handle.joints.arm_L_upper;
  const foreR = handle.joints.arm_R_lower;
  const foreL = handle.joints.arm_L_lower;

  const earFlop = (clip === 'run' || clip === 'attack_charge')
    ? 0.18 * Math.sin(t * 6.4)
    : 0.06 * Math.sin(t * 2.2);
  if (earL) earL.rotation.z = -earFlop;
  if (earR) earR.rotation.z = earFlop;

  if (clip === 'attack' || clip === 'attack_stomp' || clip === 'attack_bite') {
    const smash = Math.sin(actionT * 5.2);
    if (torso) torso.rotation.x = 0.14 * Math.max(0, smash);
    if (armR) armR.rotation.x = -1.08 + 0.62 * smash;
    if (foreR) foreR.rotation.x = -0.36;
  } else if (clip === 'roar' || clip === 'special') {
    const bellow = 0.5 + 0.5 * Math.sin(actionT * 4.4);
    if (armL) armL.rotation.x = -0.78 * bellow;
    if (armR) armR.rotation.x = -0.86 * bellow;
  } else if (clip === 'idle' || clip === 'guard') {
    if (foreL) foreL.rotation.x = -0.18;
    if (foreR) foreR.rotation.x = -0.22;
  }
}

export function buildVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isBrute = look.rank === 'brute';
  const isMossback = look.form === 'mossback';
  const isFrost = look.regional === 'frost_troll';
  const sh = makeTrollShaders(isFrost);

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
    limits: TROLL_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate: animateTrollBase,
    sculpt(part) {
      // 1. PELVIS: low-slung heavy hips, tattered bog-hide loincloth & bone hip trophy
      part('pelvis', 'root', [0, 32, 0], [-15, 20, -11], [15, 42, 12], 'skin_living', (h) => {
        h.superEllipsoid(0, 33.2, 0.2, 10.6, 6.2, 7.6, 2.2, sh.hide, 'skin_living');
        // Bog-vine rope belt & tattered loin-wrap
        h.superEllipsoid(0, 36.2, 0.4, 11.4, 2.2, 8.2, 2.4, (x, y, z, nx, ny, nz) => (
          y >= 37 ? { color: TONES.bogRope(x, y, z), mat: 'fur' } : sh.bogHide(x, y, z, nx, ny, nz)
        ), 'fur');
        // Tapered tattered front & rear loin flaps
        for (let y = 23; y <= 35; y += 1) {
          const halfW = 6.6 - Math.max(0, 29 - y) * 0.45;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            if (Math.abs(x) > halfW) continue;
            if (y === 23 && Math.abs(x) % 3 === 0) continue;
            h.point(x, y, 7.8, sh.bogHide, 'fur');
            h.point(x, y, 6.8, sh.bogHide, 'fur');
            h.point(x, y + 1, -7.8, sh.bogHide, 'fur');
            h.point(x, y + 1, -6.8, sh.bogHide, 'fur');
          }
        }
        // Cracked bone hip trophy (-X)
        h.sculptChain(
          [
            { x: -11.4, y: 36.0, z: 2.0, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
            { x: -13.0, y: isBrute ? 29.0 : 31.0, z: 3.4, rx: 1.15, ry: 1.2, rz: 1.15, p: 2.05 },
          ],
          TONES.tuskIvory,
          'ashlar',
        );
      });

      // 2. TORSO: hunched pot-bellied troll torso, broad trapezius hump, warty spine ridges & moss mantle
      part('torso', 'pelvis', [0, 39, 0], [-18, 36, -15], [18, 80, 15], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 39.5, z: 0.6, rx: 9.6, ry: 5.2, rz: 7.2, p: 2.2 },
            { x: 0, y: 49.0, z: 2.8, rx: 12.2, ry: 7.4, rz: 9.2, p: 2.15 },
            { x: 0, y: 59.0, z: 2.2, rx: 13.8, ry: 8.2, rz: 9.4, p: 2.2 },
            { x: 0, y: 67.5, z: -2.0, rx: 13.4, ry: 6.4, rz: 8.4, p: 2.2 },
            { x: 0, y: 72.5, z: -4.2, rx: 9.8, ry: 4.8, rz: 6.4, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => {
            if (z >= 6 && Math.abs(x) <= 6.5 && y <= 58) return sh.belly(x, y, z, nx, ny, nz);
            return sh.hide(x, y, z, nx, ny, nz);
          },
          'skin_living',
        );
        // Sculpted warty spinal ridge nodules embedded into hunched back (zero noise speckle)
        for (const [ry, rz, rad] of [[48, -5.8, 2.6], [56, -6.5, 2.8], [64, -7.2, 2.8]]) {
          h.ellipsoid(0, ry, rz, rad, rad, rad * 1.1, isFrost ? TONES.frostShade : TONES.marshShade, 'skin_living');
        }

        // Dense marsh-moss & lichen mantle carpeting hunched shoulders (`mossback` vs visible patches on `base`)
        if (isMossback) {
          h.superEllipsoid(0, 72.4, -4.6, 12.6, 5.4, 7.8, 2.15, sh.moss, 'foliage');
          for (const [mx, my, mz, rx] of [[-9.5, 69.5, -2.5, 4.8], [9.5, 69.5, -2.5, 4.8], [0, 75.5, -5, 5.0], [-5, 67, -8.2, 4.0], [5, 67, -8.2, 4.0]]) {
            h.ellipsoid(mx, my, mz, rx, 3.6, 4.0, sh.moss, 'foliage');
          }
        } else {
          h.superEllipsoid(-5.8, 71.2, -3.6, 6.0, 3.0, 5.0, 2.15, sh.moss, 'foliage');
          h.superEllipsoid(5.8, 70.6, -4.2, 5.4, 2.8, 4.6, 2.15, sh.moss, 'foliage');
        }
      });

      // 3. NECK: thick forward-jutting bull-neck emerging low in front of shoulder hump
      part('neck', 'torso', [0, 64, 5], [-8, 59, -3], [8, 71, 13], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 63.0, z: 3.0, rx: 6.2, ry: 4.4, rz: 5.4, p: 2.2 },
            { x: 0, y: 66.0, z: 6.8, rx: 5.6, ry: 4.2, rz: 5.0, p: 2.2 },
            { x: 0, y: 68.5, z: 10.0, rx: 5.2, ry: 4.0, rz: 4.8, p: 2.15 },
          ],
          sh.hide,
          'skin_living',
        );
      });

      // 4. HEAD: prognathous cranium, hooked nose, solid underbite tusks & Style A eyes (NO jaw bone)
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 69.2, z: 6.0, rx: 5.4, ry: 5.2, rz: 4.8, p: 2.15 },
            { x: 0, y: 69.8, z: 11.4, rx: 7.2, ry: 6.2, rz: 5.4, p: 2.2 },
            { x: 0, y: 68.8, z: 14.8, rx: 6.8, ry: 5.4, rz: 4.0, p: 2.25 },
          ],
          sh.hide,
          'skin_living',
        );
        // Solid jutting underbite lower jaw & chin integrated into head
        h.sculptChain(
          [
            { x: 0, y: 63.4, z: 11.2, rx: 5.8, ry: 3.0, rz: 4.0, p: 2.25 },
            { x: 0, y: 62.6, z: 16.0, rx: 5.2, ry: 2.6, rz: 3.6, p: 2.3 },
            { x: 0, y: 62.6, z: 19.4, rx: 4.4, ry: 2.3, rz: 2.4, p: 2.35 },
          ],
          sh.hide,
          'skin_living',
        );
        // Dark snarling mouth slit recess
        h.box(-3, 65, 18, 3, 65, 20, TONES.mouthDark, 'skin_living');

        // Pair of upturned ivory lower troll tusks flaring upward
        const tuskTipY = isBrute ? 71.2 : 69.0;
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.2, y: 64.0, z: 17.6, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.1 },
              { x: s * 5.8, y: 66.8, z: 19.8, rx: 1.25, ry: 1.3, rz: 1.25, p: 2.1 },
              { x: s * 6.5, y: tuskTipY, z: 19.4, rx: 0.9, ry: 1.0, rz: 0.9, p: 2.05 },
            ],
            (_x, y) => (y <= 65 ? TONES.tuskBase : TONES.tuskIvory),
            'ashlar',
          );
        }

        // Drooping hooked bulbous troll nose overhanging center upper lip
        h.sculptChain(
          [
            { x: 0, y: 69.5, z: 17.8, rx: 1.9, ry: 1.8, rz: 1.8, p: 2.15 },
            { x: 0, y: 67.6, z: 21.0, rx: 2.1, ry: 2.0, rz: 2.0, p: 2.15 },
            { x: 0, y: 65.2, z: 22.0, rx: 1.7, ry: 1.7, rz: 1.7, p: 2.1 },
          ],
          sh.hide,
          'skin_living',
        );

        // Heavy overhanging supraorbital brow sitting strictly above eye lids (y >= 72)
        h.superEllipsoid(0, 73.2, 14.5, 6.2, 1.8, 3.0, 2.3, isFrost ? TONES.frostShade : TONES.marshShade, 'skin_living');

        // Crown moss tuft on mossback
        if (isMossback) {
          h.superEllipsoid(0, 76.2, 10.6, 5.0, 2.0, 4.0, 2.15, sh.moss, 'foliage');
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
        // Clear symmetric LOD1 sightline corridors directly ahead of eye sockets (keep brow row yEven+2 intact)
        h.clearBox(-5, EYE_SPEC.yEven, zCornea + 1, -4, EYE_SPEC.yEven + 1, zCornea + 2);
        h.clearBox(4, EYE_SPEC.yEven, zCornea + 1, 5, EYE_SPEC.yEven + 1, zCornea + 2);
        // Seal outer orbital cheek walls so LOD1 eyes emit strictly forward (+Z) normals
        h.box(-6, EYE_SPEC.yEven, zCornea - 1, -6, EYE_SPEC.yEven + 1, zCornea, sh.hide, 'skin_living');
        h.box(6, EYE_SPEC.yEven, zCornea - 1, 6, EYE_SPEC.yEven + 1, zCornea, sh.hide, 'skin_living');
      });

      // 5. LARGE DROOPING POINTED TROLL EARS (`ear_L` at -X, `ear_R` at +X)
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const loX = s < 0 ? -16 : 4;
        const hiX = s < 0 ? -4 : 16;
        part(`ear_${side}`, 'head', [s * 6, 70, 10], [loX, 64, 4], [hiX, 74, 14], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: s * 5.2, y: 70.0, z: 10.0, rx: 2.2, ry: 2.3, rz: 2.1, p: 2.15 },
              { x: s * 9.8, y: 69.2, z: 8.6, rx: 1.9, ry: 2.0, rz: 1.7, p: 2.15 },
              { x: s * 13.8, y: 66.8, z: 6.8, rx: 1.15, ry: 1.35, rz: 1.15, p: 2.05 },
            ],
            sh.hide,
            'skin_living',
          );
        });
      }

      // 6. EXTRA-LONG APE-LIKE CLAWED TROLL ARMS + iron-banded timber club on `brute`
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const sxIn = s * 11.5;
        const sx = s * 15.0;
        const ex = s * 17.0;
        const xLo = s < 0 ? -24 : 10;
        const xHi = s < 0 ? -10 : 24;

        part(`arm_${side}_upper`, 'torso', [sx, 61, 2], [xLo, 35, -6], [xHi, 67, 9], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: sxIn, y: 61.5, z: 2.0, rx: 4.8, ry: 4.6, rz: 4.6, p: 2.2 },
              { x: sx, y: 60.0, z: 2.2, rx: 4.4, ry: 4.2, rz: 4.2, p: 2.2 },
              { x: ex, y: 48.0, z: 2.8, rx: 3.9, ry: 4.0, rz: 3.9, p: 2.2 },
              { x: ex, y: 37.5, z: 3.4, rx: 3.7, ry: 3.8, rz: 3.7, p: 2.2 },
            ],
            sh.hide,
            'skin_living',
          );
        });

        const hasClub = isBrute && side === 'R';
        part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 37, 3], [xLo, 12, -5], [xHi, 43, hasClub ? 26 : 15], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: ex, y: 39.2, z: 3.4, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.2 },
              { x: ex, y: 28.0, z: 5.0, rx: 3.9, ry: 4.0, rz: 3.9, p: 2.25 },
              { x: ex, y: 19.5, z: 6.4, rx: 3.6, ry: 3.4, rz: 3.8, p: 2.3 },
            ],
            sh.hide,
            'skin_living',
          );
          // Thick gnarled troll fist
          h.superEllipsoid(ex, 18.0, 7.6, 3.6, 3.2, 3.8, 2.35, isFrost ? TONES.frostShade : TONES.marshShade, 'skin_living');
          // Three heavy curved horn claws
          for (const dx of [-2.4, 0, 2.4]) {
            h.sculptChain(
              [
                { x: ex + dx, y: 16.5, z: 9.8, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.1 },
                { x: ex + dx, y: 14.0, z: 12.2, rx: 0.75, ry: 0.85, rz: 0.8, p: 2.05 },
              ],
              TONES.clawDark,
              'ashlar',
            );
          }

          if (hasClub) {
            // Rough iron-banded timber brute club angled forward & upward
            h.sculptChain(
              [
                { x: ex + 1, y: 15.5, z: 5.0, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.1 },
                { x: ex + 1, y: 22.0, z: 10.6, rx: 1.9, ry: 1.9, rz: 1.9, p: 2.15 },
                { x: ex + 1, y: 29.5, z: 16.8, rx: 3.1, ry: 3.1, rz: 3.2, p: 2.2 },
                { x: ex + 1, y: 34.5, z: 21.0, rx: 3.4, ry: 3.3, rz: 3.4, p: 2.25 },
              ],
              sh.club,
              'timber',
            );
            // Forged iron binding rings wrapping heavy club head
            h.superEllipsoid(ex + 1, 29.0, 16.4, 3.6, 1.8, 3.6, 2.4, sh.iron, 'forged_metal');
            h.superEllipsoid(ex + 1, 34.0, 20.6, 3.8, 1.8, 3.8, 2.4, sh.iron, 'forged_metal');
          }
        });
      }

      // 7. SQUAT BOWED LEGS & BROAD FLAT 3-TOED TROLL FEET (`y = 0..2`)
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const hx = s * 8.0;
        const xLegLo = Math.floor(hx) - 6;
        const xLegHi = Math.ceil(hx) + 6;

        part(`leg_${side}_upper`, 'pelvis', [hx, 30, 0], [xLegLo, 13, -7], [xLegHi, 36, 8], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: hx, y: 33.2, z: 0.0, rx: 4.8, ry: 4.4, rz: 4.8, p: 2.2 },
              { x: hx + s * 1.0, y: 23.0, z: 1.0, rx: 4.3, ry: 4.2, rz: 4.4, p: 2.2 },
              { x: hx + s * 1.0, y: 15.0, z: 0.8, rx: 3.9, ry: 3.6, rz: 4.0, p: 2.2 },
            ],
            sh.hide,
            'skin_living',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hx + s * 1.0, 15, 1], [xLegLo, 3, -6], [xLegHi, 18, 8], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: hx + s * 1.0, y: 16.5, z: 0.8, rx: 3.8, ry: 3.4, rz: 3.9, p: 2.2 },
              { x: hx + s * 1.0, y: 5.0, z: 0.4, rx: 3.7, ry: 3.0, rz: 3.8, p: 2.25 },
            ],
            sh.hide,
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
            footRx: 4.2,
            footRz: 5.0,
            style: 'flat_troll',
            footShade: sh.hide,
            soleShade: TONES.soleDark,
            clawShade: TONES.clawDark,
            footMat: 'skin_living',
            clawMat: 'ashlar',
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
  name: '巨魔基础阶',
  nameEn: 'Marsh Troll',
  lore: '盘踞于沼泽、深洞与寒隘的长臂驼背凶猛巨怪，灰绿生疣厚皮覆满湿滑青苔，钩鼻大耳配外翻下獠牙，垂至膝侧的粗长利爪双臂与宽厚脚掌力大无穷。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'large',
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
  bodyProfile: Object.freeze({
    raceId: ASSET_ID,
    stature: 2.08,
    shoulderWidth: 0.988,
    chestDepth: 0.728,
    waistWidth: 0.598,
    hipWidth: 0.65,
    armLength: 1.3,
    legLength: 0.832,
    headScale: 1.16,
    footPlaneY: 0,
  }),
  combatStats: Object.freeze({
    level: 5,
    maxHp: 82,
    ac: 14,
    speed: 9.0,
    abilities: Object.freeze({ STR: 19, DEX: 10, CON: 18, INT: 7, WIS: 9, CHA: 7 }),
    actions: Object.freeze(['long_arm_rend', 'bog_stomp', 'regenerative_roar']),
    xpReward: 270,
  }),
  tags: ['fauna', 'creature', 'creature_family', 'troll', 'biped', 'marsh', 'cavern', 'snow_pass'],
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
