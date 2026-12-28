/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_antfolk_base.js
 * Wave CR-03 clean rebuild using `mythicHumanoidRigKit.js` (`0.022m/v`).
 *
 * Asset: `cfam_antfolk_base` (蚂人掘工 / Antfolk Burrower)
 * Agile bipedal chitin-armored antfolk scout (~1.72m tall):
 * - Glossy russet-maroon & burnished bronze segmented exoskeleton thorax (`scale`/`glaze`)
 *   tapering to a pinched insectoid waist and sculpted banded rear gaster (`tail_0`/`tail_1`).
 * - Triangular insectoid head with serrated curved mandibles (`ashlar`), sweeping bent
 *   antennae, and bright glossy amber-gold Style A `eye_cornea` (ID 30) compound eyes
 *   framed in crisp `eyelid_skin` (ID 31) brows (0.00v center drift, symmetric LOD1 survival).
 * - Articulated chitin arms wielding a serrated chitin spear/pick on `arm_R_lower`,
 *   slender digitigrade-tinted insectoid legs with grounded 3-prong chitin tarsi at `y = 0..2`.
 * - Live sockets: `hand.R`, `hand.L`, `back.high`, `head`. Honors all 8 `VARIANT_MATRIX` looks.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildMythicEntry,
  buildMythicHumanoidRig,
  computeForwardEyeSockets,
  createMythicExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/mythicHumanoidRigKit.js';

export const ASSET_ID = 'cfam_antfolk_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'scale',
  'glaze',
  'ashlar',
  'brass',
  'timber',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'soldier_mandibles']);
const COATS = Object.freeze([null, 'sand_chitin']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'antfolk',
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
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const INTELLIGENCE_TIER = 'Medium';

export const EMERGENT_PRIMITIVES = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.25,
  nightGlow: 0.0,
  moodTint: 'amber',
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'forage',
  strideHz: 1.56,
  sway: 0.044,
  lateral: 0.022,
  counter: 0.082,
  tailLag: 0.32,
  crestLag: 0.22,
  breathHz: 0.54,
  breath: 0.002,
  curiosity: 0.30,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.34,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: Object.freeze(['groom', 'doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'arachnid_insect',
  archetype: 'agile_biped',
  intelligenceTier: INTELLIGENCE_TIER,
  dignityTier: 'StoicConstruct',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const HEAD_PIVOT = Object.freeze([0, 62, 3]);
const HEAD_LO_RAW = Object.freeze([-14, 56, -8]);
const _HEAD_LO_CHECK = evenLo(HEAD_LO_RAW[2]); // -8 even -> zCornea 11 odd pairs [10, 11]

const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 62,
  zCornea: 11,
  widthX: 3,
  heightY: 2,
  depthZ: 2,
  eyeStyle: 'cornea',
  irisHex: 0xefa832,
  pupilHex: 0x261208,
  glintHex: 0xfff8dc,
  lidHex: 0x3b1b12,
  browHex: 0x26100a,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VOXEL_SIZE,
  xStartAbs: EYE_CFG.xStartAbs,
  yEven: EYE_CFG.yEven,
  zCornea: EYE_CFG.zCornea,
  widthX: EYE_CFG.widthX,
  heightY: EYE_CFG.heightY,
  eyeStyle: EYE_CFG.eyeStyle,
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'Compound',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VOXEL_SIZE,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#3b1b12',
  lashHex: '#26100a',
  lipHex: '#4f2419',
  backingHex: '#1f0e0a',
  eyeGlow01: 0.25,
  eyeGlowHex: '#f8c642',
});
export const expressionSpec = EXPRESSION_SPEC;

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4.0 * VS, 1.5 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4.0 * VS, 1.5 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -3.0 * VS, 12.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 12.0 * VS, -5.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, 0, -2.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -12.0 * VS, 5.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -12.0 * VS, 5.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'antfolk',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'soldier_mandibles', regional: null }),
    Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'sand_chitin' }),
    Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'soldier_mandibles', regional: 'sand_chitin' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'antfolk',
  speciesId: 'antfolk',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Russet-maroon and bronze chitin antfolk scout with segmented thorax, banded rear gaster, elbowed antennae, amber compound eyes, and chitin spear.',
    }),
    Object.freeze({
      key: 'common_soldier_mandibles_plain',
      look: Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'soldier_mandibles', regional: null }),
      structuralSummary: 'Heavy soldier-caste serrated pincer mandibles and broadened cephalic cheek armor on the agile antfolk frame.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Reinforced bronze-trimmed pronotum collar horns, dorsal spine ridges, and veteran chevron breastplate.',
    }),
    Object.freeze({
      key: 'veteran_soldier_mandibles_plain',
      look: Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'soldier_mandibles', regional: null }),
      structuralSummary: 'Oversized serrated soldier mandibles paired with veteran pronotum horns and gilded chest trim.',
    }),
    Object.freeze({
      key: 'common_base_sand_chitin',
      look: Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'base', regional: 'sand_chitin' }),
      structuralSummary: 'Desert canyon ochre-terracotta sand-chitin scout carapace with sandstone mandibles and antique brass trim.',
    }),
    Object.freeze({
      key: 'common_soldier_mandibles_sand_chitin',
      look: Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'soldier_mandibles', regional: 'sand_chitin' }),
      structuralSummary: 'Desert sand-chitin carapace paired with broadened heavy serrated soldier mandibles.',
    }),
    Object.freeze({
      key: 'veteran_base_sand_chitin',
      look: Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'sand_chitin' }),
      structuralSummary: 'Desert veteran antfolk scout with bronze pronotum collar horns and dorsal carapace spikes.',
    }),
    Object.freeze({
      key: 'veteran_soldier_mandibles_sand_chitin',
      look: Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'soldier_mandibles', regional: 'sand_chitin' }),
      structuralSummary: 'Full desert canyon soldier-veteran scout with sand-chitin horn crest and oversized serrated mandibles.',
    }),
  ]),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.0, -0.264, 0.11]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([0.0, -0.264, 0.11]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0.0, 0.308, -0.176]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0.0, 0.242, 0.022]) }),
]);

const ANTFOLK_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.22], ry: [-0.30, 0.30], rz: [-0.18, 0.18], bend: 0.34 }),
  torso: jointLimits('torso', false, { rx: [-0.18, 0.22], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.30 }),
  neck: jointLimits('neck', false, { rx: [-0.34, 0.40], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.56 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.44], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.62 }),
  tail_0: jointLimits('tail', false, { rx: [-0.14, 0.16], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.24 }),
  tail_1: jointLimits('tail', false, { rx: [-0.16, 0.18], ry: [-0.22, 0.22], rz: [-0.14, 0.14], bend: 0.28 }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-0.95, 0.78], ry: [-0.40, 0.40], rz: [-0.56, 0.26], bend: 0.96 }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-0.95, 0.78], ry: [-0.40, 0.40], rz: [-0.26, 0.56], bend: 0.96 }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-0.95, 0.18], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 0.95 }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-0.95, 0.18], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 0.95 }),
  leg_L_upper: jointLimits('hip', false, { rx: [-0.72, 0.72], ry: [-0.22, 0.22], rz: [-0.22, 0.18], bend: 0.78 }),
  leg_R_upper: jointLimits('hip', false, { rx: [-0.72, 0.72], ry: [-0.22, 0.22], rz: [-0.18, 0.22], bend: 0.78 }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 0.92], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.92 }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 0.92], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.92 }),
  foot_L: jointLimits('ankle', false, { rx: [-0.40, 0.40], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.44 }),
  foot_R: jointLimits('ankle', false, { rx: [-0.40, 0.40], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.44 }),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'antfolk',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'soldier_mandibles' ? 'soldier_mandibles' : 'base',
    regional: rawLook.regional === 'sand_chitin' ? 'sand_chitin' : null,
  };
}

function makeShaders(isSand) {
  const chitinLit = makeTone('fur', isSand ? 0xd9924c : 0xb84734, 0.016);
  const chitinMain = makeTone('fur', isSand ? 0xad622e : 0x8b2c20, 0.018);
  const chitinShade = makeTone('fur', isSand ? 0x623418 : 0x4b1711, 0.016);
  const glazeLit = makeTone('metal', isSand ? 0xc27739 : 0x993528, 0.015);
  const glazeMain = makeTone('metal', isSand ? 0x7e421e : 0x601c18, 0.016);
  const glazeShade = makeTone('metal', isSand ? 0x4a2410 : 0x35100e, 0.014);
  const bronzeLit = makeTone('metal', isSand ? 0xf2c972 : 0xeab95c, 0.016);
  const bronzeMain = makeTone('metal', isSand ? 0xc8923e : 0xc68b36, 0.018);
  const bronzeShade = makeTone('metal', isSand ? 0x7e531c : 0x764b1a, 0.016);
  const boneLit = makeTone('ashlar', isSand ? 0xf2e8d4 : 0xede0c8, 0.014);
  const boneMain = makeTone('ashlar', isSand ? 0xcfbba0 : 0xcab69b, 0.016);
  const boneShade = makeTone('ashlar', 0x7a6854, 0.016);
  const leatherMain = makeTone('fur', 0x563320, 0.016);
  const leatherShade = makeTone('fur', 0x321c12, 0.014);
  const shaftLit = makeTone('timber', 0x754a2e, 0.016);
  const shaftDark = makeTone('timber', 0x452a19, 0.016);
  const mouthDark = makeTone('plaster', 0x2a100c, 0.010);

  return {
    carapace: makeSegmentedShader({
      lit: chitinLit,
      main: chitinMain,
      shade: chitinShade,
      accent: glazeLit,
      litThreshold: 0.34,
      shadeThreshold: -0.22,
      mat: 'scale',
    }),
    carapaceDark: makeSegmentedShader({
      lit: glazeLit,
      main: glazeMain,
      shade: glazeShade,
      litThreshold: 0.32,
      shadeThreshold: -0.26,
      mat: 'scale',
    }),
    glazePlate: makeSegmentedShader({
      lit: glazeLit,
      main: glazeMain,
      shade: glazeShade,
      litThreshold: 0.32,
      shadeThreshold: -0.28,
      mat: 'glaze',
    }),
    glazeBronze: makeSegmentedShader({
      lit: bronzeLit,
      main: bronzeMain,
      shade: bronzeShade,
      litThreshold: 0.32,
      shadeThreshold: -0.26,
      mat: 'glaze',
    }),
    glazeBone: makeSegmentedShader({
      lit: boneLit,
      main: boneMain,
      shade: boneShade,
      litThreshold: 0.30,
      shadeThreshold: -0.26,
      mat: 'glaze',
    }),
    bronze: makeSegmentedShader({
      lit: bronzeLit,
      main: bronzeMain,
      shade: bronzeShade,
      litThreshold: 0.32,
      shadeThreshold: -0.26,
      mat: 'brass',
    }),
    scaleBronze: makeSegmentedShader({
      lit: bronzeLit,
      main: bronzeMain,
      shade: bronzeShade,
      litThreshold: 0.32,
      shadeThreshold: -0.26,
      mat: 'scale',
    }),
    bone: makeSegmentedShader({
      lit: boneLit,
      main: boneMain,
      shade: boneShade,
      litThreshold: 0.30,
      shadeThreshold: -0.26,
      mat: 'ashlar',
    }),
    leather: makeSegmentedShader({
      lit: leatherMain,
      main: leatherMain,
      shade: leatherShade,
      litThreshold: 0.50,
      shadeThreshold: -0.20,
      mat: 'scale',
    }),
    shaft: makeSegmentedShader({
      lit: shaftLit,
      main: shaftDark,
      shade: shaftDark,
      litThreshold: 0.35,
      shadeThreshold: -0.35,
      mat: 'timber',
    }),
    gasterBand: (x, y, z, nx, ny) => {
      const stripe = Math.abs(Math.round(z)) % 4;
      if (stripe === 0 && ny > -0.25) {
        return { color: ny > 0.25 ? bronzeLit(x, y, z) : bronzeMain(x, y, z), mat: 'brass' };
      }
      if (ny > 0.18) {
        return { color: ny > 0.60 ? glazeLit(x, y, z) : glazeMain(x, y, z), mat: 'scale' };
      }
      return { color: ny < -0.35 ? chitinShade(x, y, z) : chitinMain(x, y, z), mat: 'scale' };
    },
    mouthDark,
    glazeMain,
    bronzeMain,
    boneLit,
    boneMain,
    chitinShade,
  };
}

export function buildAntfolkBaseRig(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const look = resolveLook(resolvedCtx.look);
  const isVeteran = look.rank === 'veteran';
  const isSoldier = look.form === 'soldier_mandibles';
  const isSand = look.regional === 'sand_chitin';
  const sh = makeShaders(isSand);

  const handle = buildMythicHumanoidRig({
    id: resolvedId,
    voxelSizeMeters: Number.isFinite(resolvedCtx.voxelSizeMeters) ? resolvedCtx.voxelSizeMeters : VOXEL_SIZE,
    archetype: 'biped',
    ctx: resolvedCtx,
    motionProfile: MOTION_PROFILE,
    motionFit: resolvedCtx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: ANTFOLK_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    sculpt(part) {
      // 1. PELVIS & NARROW INSECTOID PETIOLE WAIST
      part('pelvis', 'root', [0, 32, 0], [-10, 26, -8], [10, 39, 8], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 28, z: 0, rx: 4.8, ry: 2.2, rz: 3.6, p: 2.2 },
            { x: 0, y: 32, z: 0, rx: 6.6, ry: 3.0, rz: 4.4, p: 2.3 },
            { x: 0, y: 37, z: 0, rx: 4.4, ry: 2.2, rz: 3.2, p: 2.15 },
          ],
          sh.carapace,
          'scale',
        );
        // Sculpted iliac side chitin hip guards overlapping upper leg roots cleanly
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 5.2, 31.5, 0, 2.8, 2.8, 3.6, 2.3, sh.carapaceDark, 'scale');
        }
        // Leather utility belt & burnished bronze clasp buckle
        h.superEllipsoid(0, 34.0, 0.2, 6.2, 1.35, 4.4, 2.45, sh.leather, 'scale');
        h.box(-1.5, 33, 4.0, 1.5, 35, 5.2, sh.bronze, 'brass');
        // Front armored loin tasset plate tapering smoothly downward
        h.sculptChain(
          [
            { x: 0, y: 33.5, z: 3.4, rx: 3.0, ry: 1.5, rz: 1.4, p: 2.3 },
            { x: 0, y: 29.0, z: 3.7, rx: 2.2, ry: 1.8, rz: 1.2, p: 2.3 },
          ],
          sh.carapaceDark,
          'scale',
        );
      });

      // 2. BANDED REAR GASTER ABDOMEN (`tail_0` -> `tail_1`)
      part('tail_0', 'pelvis', [0, 32, -6], [-10, 22, -18], [10, 42, 2], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 32.0, z: -0.5, rx: 4.0, ry: 3.4, rz: 3.2, p: 2.1 },
            { x: 0, y: 32.0, z: -3.5, rx: 4.0, ry: 3.4, rz: 3.2, p: 2.1 },
            { x: 0, y: 32.0, z: -8.5, rx: 5.8, ry: 4.8, rz: 4.2, p: 2.2 },
            { x: 0, y: 30.8, z: -14.5, rx: 7.4, ry: 6.2, rz: 4.8, p: 2.25 },
          ],
          sh.gasterBand,
          'scale',
        );
        // Subtle raised dorsal keel crest
        h.sculptChain(
          [
            { x: 0, y: 35.5, z: -7.5, rx: 1.6, ry: 1.4, rz: 2.0, p: 2.2 },
            { x: 0, y: 36.8, z: -13.5, rx: 1.8, ry: 1.6, rz: 2.4, p: 2.2 },
          ],
          sh.bronze,
          'brass',
        );
      });

      part('tail_1', 'tail_0', [0, 31, -15], [-10, 18, -28], [10, 40, -10], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 31.0, z: -13.5, rx: 7.0, ry: 5.8, rz: 4.6, p: 2.2 },
            { x: 0, y: 29.0, z: -19.0, rx: 6.2, ry: 5.2, rz: 4.4, p: 2.2 },
            { x: 0, y: 26.2, z: -23.5, rx: 3.4, ry: 3.0, rz: 3.2, p: 2.1 },
            { x: 0, y: 24.4, z: -26.0, rx: 1.6, ry: 1.5, rz: 1.8, p: 2.0 },
          ],
          sh.gasterBand,
          'scale',
        );
        // Sharp chitin stinger tip
        h.sculptChain(
          [
            { x: 0, y: 24.4, z: -25.4, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
            { x: 0, y: 23.6, z: -27.2, rx: 0.8, ry: 0.8, rz: 0.9, p: 2.0 },
          ],
          sh.scaleBronze,
          'scale',
        );
      });

      // 3. V-TAPER EXOSKELETON THORAX (`torso`)
      part('torso', 'pelvis', [0, 36, 0], [-14, 32, -10], [14, 59, 10], 'scale', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 36.5,
          waistY: 40.0,
          chestY: 48.5,
          shoulderY: 53.5,
          zPelvis: 0,
          zWaist: 0,
          zChest: 0.8,
          zShoulder: 0.5,
          rPelvis: [5.0, 2.8, 3.6],
          rWaist: [3.8, 3.0, 3.0],
          rChest: [7.6, 5.2, 5.0],
          rShoulder: [8.8, 3.6, 4.4],
          shadeFn: sh.carapace,
          beltShade: sh.bronze,
          beltMat: 'brass',
          mat: 'scale',
        });

        // Layered glossy sternum breastplate chevrons & dorsal carapace ridges
        for (const [ry, rw] of [[44.5, 4.6], [48.5, 6.2], [52.2, 5.6]]) {
          h.superEllipsoid(0, ry, 3.6, rw, 1.35, 2.0, 2.35, sh.glazePlate, 'glaze');
        }
        h.sculptChain(
          [
            { x: 0, y: 41.0, z: -3.2, rx: 3.4, ry: 2.4, rz: 2.2, p: 2.3 },
            { x: 0, y: 48.0, z: -4.2, rx: 5.2, ry: 4.2, rz: 2.6, p: 2.3 },
            { x: 0, y: 54.0, z: -3.4, rx: 4.8, ry: 2.6, rz: 2.4, p: 2.3 },
          ],
          sh.glazePlate,
          'glaze',
        );
        // Sculpted bronze gorget collar flanking neck base
        h.superEllipsoid(0, 54.6, 0.8, 5.6, 1.4, 4.2, 2.3, sh.bronze, 'brass');

        // Dorsal carapace keel notches + veteran pronotum horns
        for (const [ky, kz] of [[45, -6.2], [50, -6.8], [54.5, -5.8]]) {
          h.sculptChain(
            [
              { x: 0, y: ky, z: kz + 1.8, rx: 1.5, ry: 1.4, rz: 1.4, p: 2.1 },
              { x: 0, y: ky + 1.8, z: kz - (isVeteran ? 1.4 : 0.4), rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
            ],
            isVeteran ? sh.bronze : sh.glazePlate,
            isVeteran ? 'brass' : 'glaze',
          );
        }
        if (isVeteran) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 6.5, y: 54.0, z: -1.5, rx: 2.0, ry: 1.6, rz: 1.8, p: 2.2 },
                { x: s * 9.8, y: 57.2, z: -3.5, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
              ],
              sh.bronze,
              'brass',
            );
          }
        }
      });

      // 4. SEGMENTED CHITIN NECK (`neck`)
      part('neck', 'torso', [0, 56, 1], [-6, 52, -4], [6, 63, 7], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 53.5, z: 0.6, rx: 3.4, ry: 2.0, rz: 3.2, p: 2.15 },
            { x: 0, y: 57.5, z: 1.5, rx: 2.8, ry: 2.2, rz: 2.7, p: 2.15 },
            { x: 0, y: 61.5, z: 2.6, rx: 3.0, ry: 2.0, rz: 2.8, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => (Math.round(y) % 2 === 0 ? sh.scaleBronze(x, y, z, nx, ny, nz) : sh.carapace(x, y, z, nx, ny, nz)),
          'scale',
        );
      });

      // 5. TRIANGULAR INSECTOID HEAD, AMBER COMPOUND EYES, MANDIBLES & ANTENNAE (`head`)
      part('head', 'neck', HEAD_PIVOT, HEAD_LO_RAW, [14, 78, 20], 'scale', (h) => {
        // Broad upper cranium tapering cleanly to a fierce pointed insectoid jaw/snout
        const templeW = isSoldier ? 7.6 : 6.8;
        h.sculptChain(
          [
            { x: 0, y: 65.5, z: 1.5, rx: templeW, ry: 4.0, rz: 5.4, p: 2.3 },
            { x: 0, y: 63.0, z: 4.8, rx: templeW * 0.94, ry: 3.6, rz: 5.4, p: 2.35 },
            { x: 0, y: 60.5, z: 8.0, rx: 5.2, ry: 2.8, rz: 3.8, p: 2.2 },
            { x: 0, y: 59.0, z: 9.8, rx: 3.4, ry: 2.0, rz: 2.6, p: 2.1 },
          ],
          sh.carapace,
          'scale',
        );
        // Contoured chitin brow/cheek plate flush behind cornea plane (0.00v eye drift!)
        h.superEllipsoid(0, 63.0, 8.8, 6.4, 2.4, 2.0, 2.4, sh.carapaceDark, 'scale');
        h.box(-2, 58, 9, 2, 60, 11, sh.mouthDark, 'scale');

        // Sagittal dorsal crown crest (gilded trim on veteran)
        h.sculptChain(
          [
            { x: 0, y: 68.5, z: 0.0, rx: 2.0, ry: 1.6, rz: 2.6, p: 2.2 },
            { x: 0, y: 69.2, z: 4.2, rx: 1.6, ry: 1.4, rz: 2.4, p: 2.2 },
          ],
          isVeteran ? sh.scaleBronze : sh.carapaceDark,
          'scale',
        );

        // Style A forward-facing glossy amber-gold compound eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        h.placeForwardEyePair(EYE_CFG);

        // Serrated curved pincer mandibles (`ashlar` ivory-bone blades + tooth notches)
        const spread = isSoldier ? 6.2 : 4.6;
        const tipZ = isSoldier ? 18.2 : 16.0;
        const bladeR = isSoldier ? 1.55 : 1.25;
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.0, y: 59.2, z: 9.8, rx: bladeR * 1.1, ry: 1.2, rz: 1.3, p: 2.2 },
              { x: s * spread, y: 58.6, z: 12.8, rx: bladeR, ry: 1.1, rz: 1.3, p: 2.2 },
              { x: s * (spread - 1.4), y: 58.4, z: tipZ - 1.4, rx: 1.0, ry: 0.95, rz: 1.1, p: 2.1 },
              { x: s * 1.6, y: 58.4, z: tipZ, rx: 0.85, ry: 0.85, rz: 0.9, p: 2.0 },
            ],
            (x, y, z, nx, ny, nz) => (z < 12.2 ? sh.carapaceDark(x, y, z, nx, ny, nz) : sh.bone(x, y, z, nx, ny, nz)),
            'ashlar',
          );
          h.point(s * Math.round(spread - 2.0), 59, 13, sh.boneLit, 'ashlar');
          h.point(s * Math.round(spread - 2.6), 59, 15, sh.boneLit, 'ashlar');
        }

        // Thick 3v elbowed antennae (100% 1 6-connected component at BOTH LOD0 & LOD1!)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.4, y: 66.8, z: 5.8, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.15 },
              { x: s * 5.2, y: 71.0, z: 7.2, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.15 },
              { x: s * 7.8, y: 75.4, z: 9.2, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.15 },
              { x: s * 9.0, y: 74.2, z: 13.8, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
            ],
            (x, y, z, nx, ny, nz) => (Math.round(y + z) % 3 === 0 ? sh.scaleBronze(x, y, z, nx, ny, nz) : sh.carapaceDark(x, y, z, nx, ny, nz)),
            'scale',
          );
        }
      });

      // 6. ARTICULATED CHITIN ARMS + SERRATED CHITIN SPEAR/PICK ON `arm_R_lower`
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const sx = s * 9.2;
        const elbowX = s * 11.8;
        const uxLo = s < 0 ? -16 : 6;
        const uxHi = s < 0 ? -6 : 16;

        part(`arm_${side}_upper`, 'torso', [sx, 52, 1], [uxLo, 38, -5], [uxHi, 58, 7], 'scale', (h) => {
          // Layered sculpted chitin shoulder pauldron with bronze trim
          h.superEllipsoid(s * 9.6, 53.0, 0.8, 3.6, 3.0, 3.6, 2.35, sh.carapaceDark, 'scale');
          h.superEllipsoid(s * 10.6, 54.4, 0.8, 2.6, 1.3, 2.8, 2.3, sh.bronze, 'brass');
          h.sculptChain(
            [
              { x: s * 7.2, y: 51.8, z: 0.8, rx: 2.6, ry: 2.6, rz: 2.6, p: 2.1 },
              { x: s * 10.8, y: 49.0, z: 1.0, rx: 2.8, ry: 2.8, rz: 2.8, p: 2.2 },
              { x: elbowX, y: 41.2, z: 1.4, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.2 },
            ],
            sh.carapace,
            'scale',
          );
        });

        const isRight = s > 0;
        const lxLo = isRight ? 8 : -16;
        const lxHi = isRight ? 18 : -8;
        const lyLo = isRight ? 14 : 24;
        const lyHi = isRight ? 70 : 44;
        const lzLo = isRight ? -4 : -4;
        const lzHi = isRight ? 14 : 12;

        part(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 41, 2], [lxLo, lyLo, lzLo], [lxHi, lyHi, lzHi], 'glaze', (h) => {
          h.sculptChain(
            [
              { x: elbowX, y: 42.5, z: 1.4, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.2 },
              { x: s * 12.2, y: 35.0, z: 4.0, rx: 2.0, ry: 2.0, rz: 2.1, p: 2.2 },
              { x: s * 12.0, y: 29.0, z: 6.8, rx: 1.8, ry: 1.8, rz: 1.9, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (Math.round(y) % 4 === 0 ? sh.glazeBronze(x, y, z, nx, ny, nz) : sh.glazePlate(x, y, z, nx, ny, nz)),
            'glaze',
          );
          // Digging/gripping curved chitin claws at wrist
          h.box(Math.round(s * 12) - 1, 26, 6, Math.round(s * 12) + 1, 29, 8, sh.glazePlate, 'glaze');
          h.box(Math.round(s * 12) - 1, 25, 8, Math.round(s * 12) - 1, 27, 10, sh.glazeBone, 'glaze');
          h.box(Math.round(s * 12) + 1, 25, 8, Math.round(s * 12) + 1, 27, 10, sh.glazeBone, 'glaze');

          // Serrated chitin spear/pick silhouette gripped firmly by right hand!
          if (isRight) {
            h.sculptChain(
              [
                { x: 13.0, y: 17.5, z: 10.6, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.15 },
                { x: 12.8, y: 29.0, z: 7.2, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.15 },
                { x: 13.0, y: 46.0, z: 3.4, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.15 },
                { x: 13.2, y: 58.0, z: 0.6, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.15 },
              ],
              sh.shaft,
              'timber',
            );
            // Bronze socket collar & butt cap (glaze-shaded for low drawCalls)
            h.superEllipsoid(13.2, 57.5, 0.8, 1.6, 1.6, 1.6, 2.3, sh.glazeBronze, 'glaze');
            h.superEllipsoid(13.0, 17.0, 10.8, 1.25, 1.3, 1.25, 2.1, sh.bone, 'ashlar');
            // Serrated chitin spear blade + rear miner's pick fluke!
            h.sculptChain(
              [
                { x: 13.2, y: 58.2, z: 0.6, rx: 1.4, ry: 2.0, rz: 2.2, p: 2.25 },
                { x: 13.2, y: 63.0, z: 0.2, rx: 1.2, ry: 2.6, rz: 1.8, p: 2.2 },
                { x: 13.2, y: 67.8, z: -0.2, rx: 0.9, ry: 1.6, rz: 1.0, p: 2.0 },
              ],
              sh.bone,
              'ashlar',
            );
            // Rear curved pick spur for unmistakable antfolk burrower silhouette
            h.sculptChain(
              [
                { x: 13.2, y: 58.0, z: 0.4, rx: 1.2, ry: 1.3, rz: 1.3, p: 2.15 },
                { x: 13.2, y: 57.2, z: -2.6, rx: 1.0, ry: 1.05, rz: 1.1, p: 2.05 },
              ],
              sh.glazeBronze,
              'glaze',
            );
          }
        });
      }

      // 7. SLENDER INSECTOID BIPED LEGS GROUNDED FLUSH AT `y = 0..2`
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hx = s * 5.8;
        const kneeX = s * 7.2;
        const footX = s * 6.4;
        const legLoX = s < 0 ? -12 : 2;
        const legHiX = s < 0 ? -2 : 12;

        part(`leg_${side}_upper`, 'pelvis', [hx, 30, 0], [legLoX, 14, -6], [legHiX, 34, 8], 'scale', (h) => {
          h.sculptChain(
            [
              { x: s * 4.8, y: 31.5, z: 0.0, rx: 2.6, ry: 2.6, rz: 2.8, p: 2.2 },
              { x: hx, y: 28.0, z: 0.6, rx: 3.1, ry: 3.1, rz: 3.3, p: 2.25 },
              { x: kneeX, y: 22.0, z: 1.8, rx: 2.6, ry: 2.6, rz: 2.8, p: 2.2 },
              { x: kneeX, y: 16.5, z: 2.4, rx: 2.2, ry: 2.2, rz: 2.4, p: 2.25 },
            ],
            sh.carapace,
            'scale',
          );
          // Outer femur glaze plate
          h.superEllipsoid(hx + s * 1.4, 25.0, 0.8, 1.5, 4.0, 2.2, 2.35, sh.carapaceDark, 'scale');
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [kneeX, 17, 2], [legLoX, 3, -6], [legHiX, 20, 7], 'glaze', (h) => {
          h.sculptChain(
            [
              { x: kneeX, y: 18.0, z: 2.4, rx: 2.3, ry: 2.2, rz: 2.4, p: 2.25 },
              { x: kneeX, y: 12.0, z: -1.4, rx: 1.85, ry: 2.0, rz: 2.0, p: 2.15 },
              { x: footX, y: 5.0, z: 0.0, rx: 1.95, ry: 2.0, rz: 2.1, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (Math.round(y) % 4 === 0 ? sh.glazeBronze(x, y, z, nx, ny, nz) : sh.glazePlate(x, y, z, nx, ny, nz)),
            'glaze',
          );
          // Pointed bronze knee guard cop
          h.superEllipsoid(kneeX, 17.5, 3.6, 1.8, 2.0, 1.4, 2.3, sh.bronze, 'brass');
        });

        part(`foot_${side}`, `leg_${side}_lower`, [footX, 4, 0], [legLoX, 0, -6], [legHiX, 8, 10], 'glaze', (h) => {
          h.sculptChain(
            [
              { x: footX, y: 5.4, z: 0.0, rx: 2.1, ry: 1.8, rz: 2.2, p: 2.2 },
              { x: footX, y: 2.2, z: 1.0, rx: 2.3, ry: 1.5, rz: 2.8, p: 2.25 },
            ],
            sh.glazePlate,
            'glaze',
          );
          // Solid 2-vox thick grounded tarsal sole & splayed 3-prong chitin claws at y = 0..1
          h.cylinderY(footX, 0, 1, 1.2, 2.4, 3.6, sh.glazePlate, 'glaze');
          for (const dx of [-2, 0, 2]) {
            h.box(Math.round(footX + dx), 0, 4, Math.round(footX + dx), 1, 6, sh.glazePlate, 'glaze');
            h.box(Math.round(footX + dx), 0, 7, Math.round(footX + dx), 1, 8, sh.bone, 'ashlar');
          }
          // Rear stabilizing tarsal spur flush at y = 0..1
          h.box(Math.round(footX) - 1, 0, -4, Math.round(footX) + 1, 1, -1, sh.glazePlate, 'glaze');
        });
      }
    },
    extraAnimate(h, t, clip, actionT) {
      const tail0 = h.joints.tail_0;
      const tail1 = h.joints.tail_1;
      const armR = h.joints.arm_R_upper;
      const armL = h.joints.arm_L_upper;
      if (tail0) {
        const wag = clip === 'run' ? 0.24 * Math.sin(t * 9.0) : clip === 'walk' ? 0.14 * Math.sin(t * 5.2) : 0.06 * Math.sin(t * 1.4);
        tail0.rotation.y = wag;
        tail0.object3D?.rotation?.set?.(tail0.rotation.x, tail0.rotation.y, tail0.rotation.z);
      }
      if (tail1) {
        const lag = clip === 'run' ? 0.28 * Math.sin(t * 9.0 - 0.8) : 0.08 * Math.sin(t * 1.4 - 0.6);
        tail1.rotation.y = lag;
        tail1.object3D?.rotation?.set?.(tail1.rotation.x, tail1.rotation.y, tail1.rotation.z);
      }
      if (clip === 'attack_bite') {
        const head = h.joints.head;
        if (head) {
          head.rotation.x = 0.22 * Math.sin(actionT * 8.0);
          head.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
        }
      } else if (clip === 'attack_claw_r' && armR) {
        armR.rotation.x = -0.82 * Math.abs(Math.sin(actionT * 6.0));
        armR.object3D?.rotation?.set?.(armR.rotation.x, armR.rotation.y, armR.rotation.z);
      } else if (clip === 'attack_claw_l' && armL) {
        armL.rotation.x = -0.82 * Math.abs(Math.sin(actionT * 6.0));
        armL.object3D?.rotation?.set?.(armL.rotation.x, armL.rotation.y, armL.rotation.z);
      }
    },
  });

  if (resolvedCtx.scope && typeof resolvedCtx.scope.onDispose === 'function' && !resolvedCtx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = resolvedCtx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  handle.groundOffsetY = 0;
  handle.lodLevel = Number(resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0) >= 1 ? 1 : 0;
  handle.lodStep = handle.lodLevel >= 1 ? 2 : 1;
  return handle;
}

export const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.319, y: 0, z: -0.484 }),
  max: Object.freeze({ x: 0.319, y: 1.694, z: 0.484 }),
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

export function buildVisual(ctx = {}) {
  return buildAntfolkBaseRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  return buildAntfolkBaseRig(id, ctx);
}

const _BASE_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '蚂人掘工',
  nameEn: 'Antfolk Burrower',
  lore: '栖居于地窟、荒漠峡谷与深层矿道中的真社会性穴居族群，身覆红褐与青铜几丁质硬甲，具备分节胸腹、长弯曲触角、锯齿大颚、琥珀复眼与几丁质尖矛，步态敏捷耐劳。',
  category: 'creature',
  rigCategory: 'biped',
  vs: VOXEL_SIZE,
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
  tags: ['fauna', 'creature', 'creature_family', 'antfolk', 'biped', 'cavern', 'desert', 'canyon', 'mine'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ..._BASE_ENTRY,
  itemId: ITEM_ID,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  colliders: COLLIDERS,
  motionFit: MOTION_FIT,
  combatStats: Object.freeze({
    level: 4,
    maxHp: 44,
    ac: 15,
    speed: 9.0,
    abilities: Object.freeze({ STR: 15, DEX: 13, CON: 14, INT: 8, WIS: 11, CHA: 7 }),
    actions: Object.freeze(['serrated_mandible_snap', 'chitin_claw_rend', 'burrow_rush']),
    xpReward: 190,
  }),
  build,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function createInstance(ctx = {}) {
  return _BASE_ENTRY.createInstance(ctx);
}
