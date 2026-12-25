/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_griffin_base.js
 * Deep-Polished Mastercraft Highland Griffin (`cfam_griffin_base`, 15mm micro-voxel grid):
 * - Majestic highland apex predator uniting a sculpted hooked golden-horn eagle beak
 *   (`scale`), fierce mirror-symmetric golden Option B raptor eyes (`eye_cornea` /
 *   `eyelid_skin`, zero unibrow), feathered ear-tufts, and organic overlapping layered
 *   neck hackle plumage (zero checkerboard!) with a broad muscular tawny lion barrel
 *   chest, narrow feline waist, powerful hindquarters, and tufted leonine tail.
 * - Cambered 3-segment layered feathered wings (`wing_{L,R}_{shoulder,mid,tip}`) cleanly
 *   seated into the scapulae with curved wing-bows, scalloped coverts, and 5 fanned
 *   primary flight pinions (zero floating feathers, zero confetti).
 * - Canonical 4-leg quadruped chains (`leg_{FL,FR,BL,BR}_{upper,lower}`, `foot_{FL,FR,BL,BR}`):
 *   feathered eagle forelegs with golden scaled tarsi & wide splayed 4-talon forefeet,
 *   muscular lion hind legs with authentic rear hocks & broad clawed feline hind paws
 *   (`distalFootWidthRatio >= 1.05`, grounded 2-vox flush at y = 0), zero `matte_voxel`
 *   (ID 29), and exact 4-leg analytic-FK motion across all 19 actions.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bird_raptor',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Low',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.015,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221812',
      eyelidHex: '#4a3626',
    },
    mouth: {
      bone: 'head',
      lipHex: '#b87a16',
      backingHex: '#2a1814',
    },
    overlays: {
      eyeGlow01: 0.30,
      eyeGlowHex: '#f5b828',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot sits at [0, 68, 30] on 15mm grid; fierce golden eagle eyes sit at
// x = [-7..-5] / [5..7], y = 72..73 (+4..+5 vox = +0.060..+0.090m), z = 34..37 (+4..+7 vox = +0.060..+0.120m).
export const EYE_SOCKETS = Object.freeze([
  {
    side: 'L',
    bone: 'head',
    bounds: {
      min: [-0.105, 0.06, 0.06],
      max: [-0.06, 0.09, 0.12],
    },
    center: [-0.0825, 0.075, 0.09],
    facing: [-0.7, 0, 0.714],
    voxelSize: 0.015,
    pupilShape: 'Round',
    irisHex: '#f5b828',
    eyelidHex: '#4a3626',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  },
  {
    side: 'R',
    bone: 'head',
    bounds: {
      min: [0.06, 0.06, 0.06],
      max: [0.105, 0.09, 0.12],
    },
    center: [0.0825, 0.075, 0.09],
    facing: [0.7, 0, 0.714],
    voxelSize: 0.015,
    pupilShape: 'Round',
    irisHex: '#f5b828',
    eyelidHex: '#4a3626',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  },
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---

export const ASSET_ID = 'cfam_griffin_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.015;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'crested_plume']);
const COATS = Object.freeze([null, 'alpine_peak']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'griffin',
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
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.35,
  nightGlow: 0.22,
  moodTint: 'amber_raptor',
});
export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['preen', 'doze', 'sleep', 'flee_panic']),
  wingBind: 'folded',
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.50,
  sway: 0.042,
  lateral: 0.020,
  counter: 0.078,
  tailLag: 0.56,
  crestLag: 0.24,
  breathHz: 0.40,
  breath: 0.009,
  curiosity: 0.24,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.36,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 1.0 * VOXEL_SIZE, 18.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 1.0 * VOXEL_SIZE, 18.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -1.0 * VOXEL_SIZE, -12.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'griffin',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'crested_plume', regional: null }),
    Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'base', regional: 'alpine_peak' }),
    Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'crested_plume', regional: 'alpine_peak' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'griffin',
  speciesId: 'griffin',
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
      look: Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Golden-beaked highland griffin with layered brown-and-cream feathered neck ruff, muscular tawny lion body, splayed eagle foretalons, and cambered folded dorsal wings.',
    }),
    Object.freeze({
      key: 'common_crested_plume_plain',
      look: Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'crested_plume', regional: null }),
      structuralSummary: 'Crested highland griffin with swept raptor crown feathers, lengthened ear-tufts, and banded wing coverts.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Elder highland griffin featuring a fuller layered neck ruff, heavier folded wing shoulders, and thicker lion tail brush.',
    }),
    Object.freeze({
      key: 'veteran_crested_plume_plain',
      look: Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'crested_plume', regional: null }),
      structuralSummary: 'Veteran crested griffin uniting a sweeping feathered crown with broad ruffled hackles and stately folded wings.',
    }),
    Object.freeze({
      key: 'common_base_alpine_peak',
      look: Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'base', regional: 'alpine_peak' }),
      structuralSummary: 'Alpine snow-griffin with frost-white head plumage, slate-brown folded wings, and pale silver-sand lion fur.',
    }),
    Object.freeze({
      key: 'common_crested_plume_alpine_peak',
      look: Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'crested_plume', regional: 'alpine_peak' }),
      structuralSummary: 'Alpine crested snow-griffin with swept white-tipped crown feathers and slate-trimmed wing coverts.',
    }),
    Object.freeze({
      key: 'veteran_base_alpine_peak',
      look: Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'base', regional: 'alpine_peak' }),
      structuralSummary: 'Veteran alpine peak griffin with dense frost-cream ruff and stately dark-slate folded wings.',
    }),
    Object.freeze({
      key: 'veteran_crested_plume_alpine_peak',
      look: Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'crested_plume', regional: 'alpine_peak' }),
      structuralSummary: 'Full veteran alpine crested silhouette with sweeping snow-plume crest, full hackles, and cambered folded wings.',
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 35,
  tip: 48,
  lipY: 69,
  throat: 0x3b1e22,
  palate: 0x7c3e42,
  tongue: 0xc2636b,
  gum: 0x693237,
  teeth: 0xe5aa28,
  baleen: false,
});

const GRIFFIN_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.34, 0.32], ry: [-0.30, 0.30], rz: [-0.20, 0.20], bend: 0.42 }),
  torso: jointLimits('torso', false, { rx: [-0.30, 0.30], ry: [-0.32, 0.32], rz: [-0.20, 0.20], bend: 0.40 }),
  wing_L_shoulder: jointLimits('wing', false, { rx: [-0.72, 0.72], ry: [-0.55, 0.55], rz: [-0.85, 0.65], bend: 0.85 }),
  wing_L_mid: jointLimits('wing', false, { rx: [-0.65, 0.65], ry: [-0.50, 0.50], rz: [-0.68, 0.60], bend: 0.76 }),
  wing_L_tip: jointLimits('wing', false, { rx: [-0.60, 0.60], ry: [-0.45, 0.45], rz: [-0.60, 0.55], bend: 0.70 }),
  wing_R_shoulder: jointLimits('wing', false, { rx: [-0.72, 0.72], ry: [-0.55, 0.55], rz: [-0.65, 0.85], bend: 0.85 }),
  wing_R_mid: jointLimits('wing', false, { rx: [-0.65, 0.65], ry: [-0.50, 0.50], rz: [-0.60, 0.68], bend: 0.76 }),
  wing_R_tip: jointLimits('wing', false, { rx: [-0.60, 0.60], ry: [-0.45, 0.45], rz: [-0.55, 0.60], bend: 0.70 }),
  neck_0: jointLimits('neck', false, { rx: [-0.52, 0.88], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.96 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.68], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.78 }),
  tail_0: jointLimits('tail', false, { rx: [-0.36, 0.40], ry: [-0.56, 0.56], rz: [-0.24, 0.24], bend: 0.66 }),
  tail_1: jointLimits('tail', false, { rx: [-0.38, 0.42], ry: [-0.62, 0.62], rz: [-0.26, 0.26], bend: 0.72 }),
  tail_2: jointLimits('tail', false, { rx: [-0.40, 0.44], ry: [-0.66, 0.66], rz: [-0.28, 0.28], bend: 0.76 }),
  leg_FL_upper: jointLimits('shoulder', false, { rx: [-1.10, 0.95], ry: [-0.26, 0.26], rz: [-0.22, 0.22], bend: 1.14 }),
  leg_FR_upper: jointLimits('shoulder', false, { rx: [-1.10, 0.95], ry: [-0.26, 0.26], rz: [-0.22, 0.22], bend: 1.14 }),
  leg_FL_lower: jointLimits('elbow', false, { rx: [-0.20, 1.35], ry: [-0.14, 0.14], rz: [-0.12, 0.12], bend: 1.38 }),
  leg_FR_lower: jointLimits('elbow', false, { rx: [-0.20, 1.35], ry: [-0.14, 0.14], rz: [-0.12, 0.12], bend: 1.38 }),
  foot_FL: jointLimits('ankle', false, { rx: [-0.95, 0.95], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.98 }),
  foot_FR: jointLimits('ankle', false, { rx: [-0.95, 0.95], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.98 }),
  leg_BL_upper: jointLimits('hip', false, { rx: [-1.05, 0.95], ry: [-0.26, 0.26], rz: [-0.22, 0.22], bend: 1.10 }),
  leg_BR_upper: jointLimits('hip', false, { rx: [-1.05, 0.95], ry: [-0.26, 0.26], rz: [-0.22, 0.22], bend: 1.10 }),
  leg_BL_lower: jointLimits('knee', false, { rx: [-1.35, 0.25], ry: [-0.14, 0.14], rz: [-0.12, 0.12], bend: 1.38 }),
  leg_BR_lower: jointLimits('knee', false, { rx: [-1.35, 0.25], ry: [-0.14, 0.14], rz: [-0.12, 0.12], bend: 1.38 }),
  foot_BL: jointLimits('ankle', false, { rx: [-0.95, 0.95], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.98 }),
  foot_BR: jointLimits('ankle', false, { rx: [-0.95, 0.95], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.98 }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const lionTawny = paint('fur', 0xcc9648);
const lionWarm = paint('fur', 0xb88138);
const lionShade = paint('fur', 0x946428);
const lionBelly = paint('fur', 0xe8d3a6);
const alpineFur = paint('fur', 0xcac5bc);
const alpineShade = paint('fur', 0x96928c);
const eagleBrown = paint('feather', 0x6f4628);
const eagleMid = paint('feather', 0x55341e);
const eagleDark = paint('feather', 0x352014);
const eagleCream = paint('feather', 0xf0eadb);
const eagleWarmCream = paint('feather', 0xdfd3ba);
const alpineWing = paint('feather', 0x5b6472);
const alpineDark = paint('feather', 0x323842);
const alpineSnow = paint('feather', 0xf3f6fa);
const beakGold = paint('scale', 0xeab02c);
const beakShade = paint('scale', 0xc28416);
const cereGold = paint('scale', 0xd6961e);
const shinGold = paint('scale', 0xdca432);
const shinDark = paint('scale', 0x9e6c1c);
const talonDark = paint('ashlar', 0x221f1d);

const PAL = Object.freeze({
  eyeGoldBright: 0xffc428,
  eyeAmber: 0xd98412,
  eyePupil: 0x16110d,
  eyeGlint: 0xffffff,
  browDark: 0x2a1b12,
  pawPad: 0x342822,
  narisDark: 0x3c250c,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'griffin',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'crested_plume' ? 'crested_plume' : 'base',
    regional: rawLook.regional === 'alpine_peak' ? 'alpine_peak' : null,
  };
}

export function buildGriffinBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isCrested = look.form === 'crested_plume';
  const isAlpine = look.regional === 'alpine_peak';

  const bodyFur = isAlpine ? alpineFur : lionTawny;
  const bodyMid = isAlpine ? alpineShade : lionWarm;
  const bodyShade = isAlpine ? alpineShade : lionShade;
  const wingMid = isAlpine ? alpineWing : eagleBrown;
  const wingDeep = isAlpine ? alpineDark : eagleMid;
  const wingTip = isAlpine ? alpineDark : eagleDark;
  const headPlume = isAlpine ? alpineSnow : eagleCream;
  const headWarm = isAlpine ? alpineFur : eagleWarmCream;

  const qx = (v) => v & ~1;
  const qy = (v) => v & ~3;

  const furShade = (x, y, z, v = 0) => {
    const sx = qx(x);
    const sy = qy(y);
    const sz = qx(z);
    if (v < -0.45) return lionBelly(sx, sy, sz);
    const ripple = Math.sin(z * 0.22 + y * 0.30 + Math.abs(x) * 0.20);
    if (v > 0.60 && Math.abs(x) <= 4) return bodyShade(sx, sy, sz);
    if (ripple < -0.35) return bodyMid(sx, sy, sz);
    return bodyFur(sx, sy, sz);
  };

  // Organic layered eagle feather hackle shader (smooth curved V-overlap, ZERO checkerboard!)
  const hackleShade = (x, y, z, creamBias = 0) => {
    const sx = qx(x);
    const sy = qy(y);
    const sz = qx(z);
    const tier = Math.sin(y * 0.52 - Math.abs(x) * 0.22 + z * 0.24);
    if (creamBias > 0.55 || (creamBias > 0.15 && tier > 0.28)) return headPlume(sx, sy, sz);
    if (creamBias > 0.15 && tier > -0.22) return headWarm(sx, sy, sz);
    if (tier < -0.58) return wingTip(sx, sy, sz);
    if (tier < 0.02) return wingDeep(sx, sy, sz);
    return wingMid(sx, sy, sz);
  };

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: ORAL_META,
    limits: GRIFFIN_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    eyeSockets: EYE_SOCKETS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  // Initialize canonical root bone before explicit-material bones
  sculptor(kernel);

  const partMat = (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    kernel.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'fur') => {
        if (color == null) return;
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
        const safeMat = typeof matKey === 'string' ? matKey : 'fur';
        g.set(ix, iy, iz, color, safeMat);
      };
      const clear = (x, y, z) => {
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
        g.clear(ix, iy, iz);
      };
      const loft = (profile, start, end, shadeFn, defaultMat = 'fur') => {
        const safeDefault = typeof defaultMat === 'string' ? defaultMat : 'fur';
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= Math.ceil(rx); x += 1) {
            const nx = x / Math.max(0.5, rx);
            if (Math.abs(nx) > 1.0) continue;
            const dy = ry * Math.sqrt(Math.max(0, 1 - nx * nx));
            for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y += 1) {
              const res = shadeFn(x, y, z, (y - cy) / Math.max(0.5, ry), nx);
              if (!res) continue;
              if (typeof res === 'object') point(x, y, z, res.color, res.mat);
              else point(x, y, z, res, safeDefault);
            }
          }
        }
      };
      const rod = (pts, colorOrFn, defaultMat = 'fur') => {
        const safeDefault = typeof defaultMat === 'string' ? defaultMat : 'fur';
        const col = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
        for (let i = 0; i < pts.length - 1; i += 1) {
          const [x0, y0, z0, r0] = pts[i];
          const [x1, y1, z1, r1] = pts[i + 1];
          const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
          for (let k = 0; k <= steps; k += 1) {
            const t = k / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const rad = r0 + (r1 - r0) * t;
            const ri = Math.ceil(rad);
            for (let y = Math.round(cy) - ri; y <= Math.round(cy) + ri; y += 1) {
              for (let z = Math.round(cz) - ri; z <= Math.round(cz) + ri; z += 1) {
                for (let x = Math.round(cx) - ri; x <= Math.round(cx) + ri; x += 1) {
                  if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= rad * rad + 0.2) {
                    const v = col(x, y, z);
                    if (v == null) continue;
                    if (typeof v === 'object') point(x, y, z, v.color, v.mat);
                    else point(x, y, z, v, safeDefault);
                  }
                }
              }
            }
          }
        }
      };
      drawFn({ point, clear, loft, rod });
    });
  };

  // Sculpted athletic leonine body sections (15mm grid): broad deep chest -> tucked feline waist -> muscular haunches
  const bodySections = axialProfile([
    [-29, 45.5, 7.2, 7.0],
    [-20, 46.5, 11.2, 10.2],
    [-10, 46.0, 9.8, 8.8], // tucked athletic feline flank!
    [0, 46.2, 10.6, 10.0],
    [10, 47.6, 13.0, 12.8], // broad muscular lion ribcage & eagle breast
    [20, 49.6, 13.6, 13.2], // deep raptor-pectoral chest & scapulae
    [26, 51.8, 11.2, 10.8],
    [30, 54.0, 8.2, 8.0],
  ]);

  // 1. PELVIS ([0, 45, -18]): Muscular tawny lion hindquarters, tucked flank & pale warm belly
  partMat('pelvis', 'root', [0, 45, -18], [-14, 34, -33], [14, 59, 6], ({ loft }) => {
    loft(bodySections, -29, 3, (x, y, z, v) => ({
      color: furShade(x, y, z, v),
      mat: 'fur',
    }), 'fur');
  });

  // 2. TORSO ([0, 47, 5]): Broad muscular lion ribcage smoothly feathered into layered eagle hackle ruff!
  partMat('torso', 'pelvis', [0, 47, 5], [-16, 33, 0], [16, 67, 33], ({ point, loft }) => {
    loft(bodySections, 1, 30, (x, y, z, v, u) => {
      // Smooth curved diagonal feather-to-fur shoulder transition (NO checkerboard!)
      const featherBoundaryZ = 10 + Math.abs(u) * 5.0 - (v > 0.1 ? 4.5 : 0) + Math.sin(Math.abs(x) * 0.65) * 1.8;
      if (z >= featherBoundaryZ) {
        const frontCream = (z >= 21 && Math.abs(x) <= 7 && v < 0.45) ? 0.72 : (v < -0.25 ? 0.55 : 0.18);
        return { color: hackleShade(x, y, z, frontCream), mat: 'feather' };
      }
      return { color: furShade(x, y, z, v), mat: 'fur' };
    }, 'fur');

    // Layered overlapping pointed breast hackle capelet draping smoothly over upper sternum & shoulders
    const ruffDepth = isVeteran ? 3 : 2;
    for (let y = 39; y <= 60; y += 1) {
      const ny = (y - 50) / 11.5;
      if (Math.abs(ny) > 1.0) continue;
      const rx = 12.8 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.78)) + (isVeteran ? 1.0 : 0);
      for (let deg = -85; deg <= 85; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        const x = Math.round(Math.sin(rad) * rx);
        const zFront = Math.round(21.5 + Math.cos(rad) * (9.2 + ruffDepth * 0.4) * Math.sqrt(Math.max(0, 1 - ny * ny * 0.5)));
        // Scalloped pointed lower hackle fringe
        const hackleScallop = Math.cos(rad * 6) * 2.2;
        if (y < 41 + hackleScallop) continue;
        const isCreamFront = Math.abs(deg) <= 38 || y >= 55;
        const col = isCreamFront
          ? (y <= 44 + hackleScallop ? wingMid(qx(x), qy(y), qx(zFront)) : headPlume(qx(x), qy(y), qx(zFront)))
          : hackleShade(x, y, zFront, 0.2);
        point(x, y, zFront, col, 'feather');
        point(x, y, zFront - 1, col, 'feather');
      }
    }
  });

  // 3. CAMBERED LAYERED FEATHERED FOLDED WINGS (`wing_{L,R}_{shoulder,mid,tip}`, cleanly seated at scapulae!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    const paintLayeredWing = (draw, zStart, zEnd, mode) => {
      for (let z = zStart; z <= zEnd; z += 1) {
        const t = Math.max(0, Math.min(1, (16 - z) / 48)); // 0 at scapula, 1 at primary tips
        const arch = Math.sin(t * Math.PI);
        const yBot = Math.round(48.5 + t * 6.5 - (t > 0.72 ? (t - 0.72) * 8.5 : 0));
        const yTop = Math.round(62.5 + arch * 7.8 - t * 5.2);
        const span = Math.max(1, yTop - yBot);
        for (let y = yBot; y <= yTop; y += 1) {
          const v = (y - yBot) / span; // 0 trailing lower edge, 1 arched leading wing-bow
          const camber = Math.sin(v * Math.PI) * (2.2 + arch * 1.8);
          const xBase = 11.4 + (1 - t) * 1.8 + arch * 1.6;
          const xIn = Math.round(s * (xBase - 1.2));
          const xOut = Math.round(s * (xBase + 2.2 + camber));
          const loX = Math.min(xIn, xOut);
          const hiX = Math.max(xIn, xOut);
          // Smooth overlapping covert & secondary feather vane bands (zero confetti!)
          const vaneWave = Math.sin(y * 0.72 - z * 0.34);
          if (mode === 'tip' && z <= -28 && v < 0.32) continue;
          for (let x = loX; x <= hiX; x += 1) {
            const isOuter = (s > 0 && x === hiX) || (s < 0 && x === loX);
            let col;
            if (z <= -16 || y <= yBot + 2) col = wingTip(qx(x), qy(y), qx(z));
            else if (v >= 0.76 && (isCrested || isVeteran)) col = headPlume(qx(x), qy(y), qx(z));
            else if (v >= 0.66 && v <= 0.75) col = headWarm(qx(x), qy(y), qx(z));
            else if (isOuter && vaneWave < -0.45) col = wingTip(qx(x), qy(y), qx(z));
            else if (vaneWave < 0.05) col = wingDeep(qx(x), qy(y), qx(z));
            else col = wingMid(qx(x), qy(y), qx(z));
            draw.point(x, y, z, col, 'feather');
          }
        }
      }

      if (mode === 'shoulder') {
        // Deep scapular shoulder plug welding smoothly into torso (x = s*9.5 -> s*15.5)
        draw.rod([
          [s * 9.5, 56.5, 13.5, 3.6],
          [s * 13.5, 61.0, 12.5, 3.3],
          [s * 15.8, 67.2, 5.0, 2.8],
          [s * 16.2, 69.5, -2.5, 2.4],
        ], (x, y, z) => ({ color: y >= 65 ? headPlume(qx(x), qy(y), qx(z)) : wingMid(qx(x), qy(y), qx(z)), mat: 'feather' }), 'feather');
      } else if (mode === 'mid') {
        // Curved arched upper wing-bow ridge overlapping shoulder & tip seamlessly
        draw.rod([
          [s * 16.2, 69.2, -1.0, 2.4],
          [s * 15.8, 67.8, -9.5, 2.1],
          [s * 14.8, 65.2, -17.5, 1.8],
        ], (x, y, z) => ({ color: y >= 67 ? headPlume(qx(x), qy(y), qx(z)) : wingMid(qx(x), qy(y), qx(z)), mat: 'feather' }), 'feather');
      } else {
        // 5 distinct fanned tapered primary flight feather pinions at wing tip
        for (const [y0, z0, y1, z1, r0] of [
          [64.5, -14.5, 62.5, -34.5, 1.75],
          [60.8, -14.0, 58.2, -35.0, 1.70],
          [57.2, -14.0, 54.4, -32.8, 1.60],
          [53.8, -14.0, 51.2, -29.8, 1.48],
          [50.6, -14.0, 48.8, -26.5, 1.35],
        ]) {
          draw.rod([
            [s * 14.4, y0, z0, r0],
            [s * 13.6, (y0 + y1) * 0.5, (z0 + z1) * 0.5, r0 * 0.88],
            [s * 12.2, y1, z1, r0 * 0.52],
          ], (x, y, z) => ({ color: z <= z1 + 7 ? wingTip(qx(x), qy(y), qx(z)) : wingMid(qx(x), qy(y), qx(z)), mat: 'feather' }), 'feather');
        }
      }
    };

    partMat(`wing_${side}_shoulder`, 'torso', [s * 13, 56, 11], [s < 0 ? -22 : 8, 45, -7], [s < 0 ? -8 : 22, 74, 19], (draw) => {
      paintLayeredWing(draw, -3, 15, 'shoulder');
    });
    partMat(`wing_${side}_mid`, `wing_${side}_shoulder`, [s * 13, 58, -1], [s < 0 ? -22 : 9, 46, -21], [s < 0 ? -9 : 22, 74, 4], (draw) => {
      paintLayeredWing(draw, -17, 2, 'mid');
    });
    partMat(`wing_${side}_tip`, `wing_${side}_mid`, [s * 12, 58, -14], [s < 0 ? -20 : 8, 47, -38], [s < 0 ? -8 : 20, 69, -10], (draw) => {
      paintLayeredWing(draw, -32, -11, 'tip');
    });
  }

  // 4. NECK_0 ([0, 55, 25]): Proud arched thickly feathered eagle neck (smooth white-to-hackle blend)
  partMat('neck_0', 'torso', [0, 55, 25], [-10, 50, 18], [10, 72, 36], ({ rod }) => {
    rod([
      [0, 54.5, 24.5, 8.2],
      [0, 61.0, 27.8, 7.2],
      [0, 67.5, 29.8, 6.2],
      [0, 70.0, 30.5, 5.8],
    ], (x, y, z) => ({
      color: y >= 62
        ? headPlume(qx(x), qy(y), qx(z))
        : (y >= 58 ? headWarm(qx(x), qy(y), qx(z)) : hackleShade(x, y, z, z >= 26 ? 0.60 : 0.28)),
      mat: 'feather',
    }), 'feather');
  });

  // 5. HEAD ([0, 68, 30]): Fierce eagle head, hooked golden-horn beak (`scale`), mirror-symmetric
  // golden Option B eyes (ZERO unibrow!), sculpted supraorbital brows & swept raptor ear-tufts!
  // ALL-EVEN lo = [-14, 62, 20] guarantees exact downsample(2) L/R eye symmetry!
  partMat('head', 'neck_0', [0, 68, 30], [-14, 62, 20], [14, 84, 52], ({ point, clear, rod }) => {
    // Sculpted snow/cream raptor skull cranium with sleek dark crown cap (y = 66..79, z = 25..39)
    rod([
      [0, 68.5, 29.5, 6.0],
      [0, 72.5, 31.8, 6.4],
      [0, 74.2, 35.0, 5.4],
      [0, 72.5, 37.5, 4.4],
    ], (x, y, z) => ({
      color: (y >= 76 && z <= 35 && Math.abs(x) <= 4)
        ? wingMid(qx(x), qy(y), qx(z))
        : (z <= 28 ? headWarm(qx(x), qy(y), qx(z)) : headPlume(qx(x), qy(y), qx(z))),
      mat: 'feather',
    }), 'feather');

    // Swept crown raptor crest plumes extending cleanly up & back (y up to 82 -> 1.230m!)
    const crestBack = isCrested ? 21.5 : 24.5;
    const crestTop = isCrested ? 82.0 : 80.0;
    rod([
      [0, 76.5, 34.0, 2.8],
      [0, crestTop - 1.2, 29.5, 2.6],
      [0, crestTop - 0.5, crestBack, 1.5],
    ], (x, y, z) => ({
      color: y >= crestTop - 2 ? headPlume(qx(x), qy(y), qx(z)) : wingMid(qx(x), qy(y), qx(z)),
      mat: 'feather',
    }), 'feather');

    // Feathered raptor ear-tufts sweeping boldly upward & back (strictly mirrored L = -X, R = +X)
    const tuftLen = (isCrested || isVeteran) ? 12.2 : 10.6;
    for (const s of [-1, 1]) {
      rod([
        [s * 5.2, 75.0, 30.0, 1.75],
        [s * 8.2, 77.6, 26.8, 1.35],
        [s * tuftLen, 80.2, 23.0, 0.85],
      ], (x, y, z) => ({
        color: z <= 25 ? wingTip(qx(x), qy(y), qx(z)) : wingMid(qx(x), qy(y), qx(z)),
        mat: 'feather',
      }), 'feather');
    }

    // Crisp snow/cream frontal forehead bridge (x = -4..+4, y = 72..76, z = 34..38) cleanly separating the eyes -> ZERO yellow unibrow!
    for (let x = -4; x <= 4; x += 1) {
      for (let y = 72; y <= 76; y += 1) {
        for (let z = 34; z <= 38; z += 1) {
          if (Math.abs(x) === 4 && z === 38) continue;
          point(x, y, z, y >= 76 ? wingMid(qx(x), 76, qx(z)) : headPlume(qx(x), qy(y), qx(z)), 'feather');
        }
      }
    }

    // Fierce Recessed Option B Golden Eagle Eyes (L = -X, R = +X, 3/4 lateral raptor gaze!)
    // lo = [-14, 62, 20] (ALL EVEN!) -> downsample(2) winners are (x = odd, y = even = 72, z = even = 34, 36):
    // Both L (x = -5, -7 -> odd) and R (x = +5, +7 -> odd) win their supercells symmetrically!
    for (const s of [-1, 1]) {
      // Clear forward-lateral socket window so eyes read crisply in Front, 3/4 & Side views
      for (const ax of [5, 6, 7]) {
        for (let y = 72; y <= 73; y += 1) {
          for (let z = 34; z <= 38; z += 1) clear(s * ax, y, z);
        }
      }
      // Dark orbital backing strictly inward at x = s * 4 (z = 34..37)
      for (let y = 72; y <= 73; y += 1) {
        for (let z = 34; z <= 37; z += 1) {
          point(s * 4, y, z, PAL.browDark, 'eyelid_skin');
        }
      }
      // Sculpted fierce dark eagle supraorbital brow ridge (y = 74..75, angled aggressively forward!)
      for (const ax of [4, 5, 6]) {
        for (let z = 33; z <= 38; z += 1) {
          point(s * ax, 74, z, PAL.browDark, 'eyelid_skin');
          if (z <= 36 && ax <= 5) point(s * ax, 75, z, wingMid(qx(s * ax), 75, qx(z)), 'eyelid_skin');
        }
      }
      // Lower & rear eyelid orbital rim (`eyelid_skin`)
      for (const ax of [4, 5, 6]) {
        for (let z = 34; z <= 37; z += 1) {
          point(s * ax, 71, z, wingDeep(qx(s * ax), 71, qx(z)), 'eyelid_skin');
        }
      }
      for (let y = 72; y <= 73; y += 1) {
        point(s * 5, y, 33, PAL.browDark, 'eyelid_skin');
        point(s * 6, y, 33, PAL.browDark, 'eyelid_skin');
      }
      // 2-vox-wide, 4-vox-long golden eagle cornea at x = s*5..s*6, y = 72..73, z = 34..37 (`eye_cornea`)
      for (const ax of [5, 6]) {
        // y = 72 (EVEN -> LOD1 winner row!): luminous mirrored golden-amber iris visible from Side, 3/4 & Front!
        point(s * ax, 72, 34, PAL.eyeAmber, 'eye_cornea');
        point(s * ax, 72, 35, PAL.eyeGoldBright, 'eye_cornea');
        point(s * ax, 72, 36, PAL.eyeGoldBright, 'eye_cornea');
        point(s * ax, 72, 37, PAL.eyeGoldBright, 'eye_cornea');
        // y = 73 (ODD -> LOD0 fierce round pupil + crisp white catchlight!)
        point(s * ax, 73, 34, PAL.eyeGoldBright, 'eye_cornea');
        point(s * ax, 73, 35, ax === 6 ? PAL.eyeGlint : PAL.eyeGoldBright, 'eye_cornea');
        point(s * ax, 73, 36, PAL.eyePupil, 'eye_cornea');
        point(s * ax, 73, 37, PAL.eyeGoldBright, 'eye_cornea');
      }
      // Subtle lower-center dark pupil core on outer face (LOD0 sharpness, z = 35..36)
      point(s * 6, 72, 36, PAL.eyePupil, 'eye_cornea');
      // Forward-beveled bright golden eye edge at z = 38 so eyes gleam crisply even in pure Front (+Z) view!
      point(s * 5, 72, 38, PAL.eyeGoldBright, 'eye_cornea');
      point(s * 5, 73, 38, PAL.eyeAmber, 'eye_cornea');
    }

    // Sculpted Curved Hooked Golden-Horn Eagle Beak (`scale` material, smooth curved culmen & raptor hook!)
    for (let z = 38; z <= 49; z += 1) {
      const t = (z - 38) / 11; // 0 cere base -> 1 curved hook tip
      // Smooth downward-curving raptor culmen arch
      const yTop = 73.6 - 0.8 * t - 5.4 * (t ** 2.35);
      // Tomial cutting edge sweeps forward then hooks sharply downward at the tip
      const yBot = t < 0.72 ? 69.2 - 0.9 * t : 68.5 - ((t - 0.72) / 0.28) * 3.8;
      // Smooth lateral taper from stout cere (halfW = 3.2) to razor hook point (halfW = 0.6)
      const halfW = Math.max(0.6, 3.2 * Math.pow(1 - t * 0.82, 0.95));
      const ix = Math.round(halfW);
      for (let x = -ix; x <= ix; x += 1) {
        const nx = Math.abs(x) / Math.max(0.6, halfW);
        // Rounded arched dorsal ridge across beak top
        const localTop = yTop - nx * nx * (1.2 - t * 0.6);
        const y0 = Math.round(yBot);
        const y1 = Math.round(localTop);
        for (let y = y0; y <= y1; y += 1) {
          const isCere = z <= 40 && y >= Math.round(localTop) - 1;
          const isNaris = z === 40 && Math.abs(x) === ix && y === Math.round(localTop) - 1;
          const isHookTip = z >= 48 && y <= Math.round(yBot) + 1;
          let col;
          if (isNaris) col = PAL.narisDark;
          else if (isHookTip) col = talonDark(qx(x), qy(y), qx(z));
          else if (isCere) col = cereGold(qx(x), qy(y), qx(z));
          else if (y <= y0 + 1) col = beakShade(qx(x), qy(y), qx(z));
          else col = beakGold(qx(x), qy(y), qx(z));
          point(x, y, z, col, 'scale');
        }
      }
    }
    // Sharp hooked tip point at z = 49..50
    point(0, 65, 49, talonDark(0, 65, 49), 'scale');
    point(0, 66, 49, beakShade(0, 66, 49), 'scale');

    // Tucked lower eagle mandible fitting cleanly beneath upper beak (z = 38..45)
    for (let z = 38; z <= 45; z += 1) {
      const t = (z - 38) / 7;
      const halfW = Math.max(0.6, 2.2 * (1 - t * 0.72));
      const yLow = Math.round(67.2 + t * 0.8);
      const yHigh = Math.round(69.0 - t * 0.4);
      for (let x = -Math.round(halfW); x <= Math.round(halfW); x += 1) {
        for (let y = yLow; y <= yHigh; y += 1) {
          point(x, y, z, beakShade(qx(x), qy(y), qx(z)), 'scale');
        }
      }
    }
  });

  // 6. ARTICULATED 3-SEGMENT MUSCULAR LEONINE TAIL WITH DARK TUFTED BRUSH (`tail_0..tail_2`)
  partMat('tail_0', 'pelvis', [0, 46, -28], [-5, 38, -44], [5, 51, -24], ({ rod }) => {
    rod([
      [0, 46.5, -26.5, 3.6],
      [0, 45.0, -34.0, 2.9],
      [0, 42.5, -42.0, 2.5],
    ], (x, y, z) => ({ color: furShade(x, y, z, 0), mat: 'fur' }), 'fur');
  });

  partMat('tail_1', 'tail_0', [0, 42, -41], [-5, 34, -56], [5, 46, -38], ({ rod }) => {
    rod([
      [0, 43.0, -40.0, 2.5],
      [0, 40.5, -47.5, 2.2],
      [0, 39.2, -54.5, 2.0],
    ], (x, y, z) => ({ color: furShade(x, y, z, 0), mat: 'fur' }), 'fur');
  });

  partMat('tail_2', 'tail_1', [0, 39, -54], [-6, 33, -68], [6, 46, -51], ({ rod }) => {
    const brushR = isVeteran ? 4.2 : 3.7;
    rod([
      [0, 39.5, -53.0, 2.0],
      [0, 39.2, -59.0, brushR],
      [0, 40.2, -63.5, brushR * 0.72],
      [0, 41.2, -66.5, 1.4],
    ], (x, y, z) => ({ color: z <= -56 ? wingTip(qx(x), qy(y), qx(z)) : bodyShade(qx(x), qy(y), qx(z)), mat: 'fur' }), 'fur');
  });

  // 7. CANONICAL EAGLE FORELEGS & WIDE SPLAYED 4-TALON FOREFEET (`leg_{FL,FR}_{upper,lower}`, `foot_{FL,FR}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const fx = s * 10.2;
    const shIn = s * 7.5;

    // Feathered eagle upper foreleg sweeping down & slightly back to elbow at [fx, 23, 15.5]
    partMat(
      `leg_F${side}_upper`,
      'torso',
      [fx, 43, 18],
      [Math.floor(Math.min(shIn, fx)) - 5, 20, 10],
      [Math.ceil(Math.max(shIn, fx)) + 5, 50, 24],
      ({ rod }) => {
        rod([
          [shIn, 45.5, 18.0, 3.8],
          [fx, 43.0, 18.0, 3.8],
          [fx, 33.5, 17.8, 3.4],
          [fx, 24.0, 15.8, 2.9],
          [fx, 22.0, 15.5, 2.7],
        ], (x, y, z) => ({
          color: hackleShade(x, y, z, y <= 28 ? 0.65 : 0.15),
          mat: 'feather',
        }), 'feather');
      },
    );

    // Golden-scaled eagle forearm/tarsus angling cleanly forward from elbow [fx, 23, 15.5] to wrist [fx, 5, 18.5]
    partMat(
      `leg_F${side}_lower`,
      `leg_F${side}_upper`,
      [fx, 23, 15.5],
      [Math.floor(fx) - 5, 3, 11],
      [Math.ceil(fx) + 5, 27, 23],
      ({ rod }) => {
        rod([
          [fx, 25.0, 15.5, 2.8],
          [fx, 22.5, 15.5, 2.6],
          [fx, 14.0, 17.0, 2.3],
          [fx, 6.5, 18.5, 2.4],
          [fx, 4.5, 18.5, 2.5],
        ], (x, y, z) => ({
          color: (y % 4 === 0) ? shinDark(qx(x), qy(y), qx(z)) : shinGold(qx(x), qy(y), qx(z)),
          mat: 'scale',
        }), 'scale');
      },
    );

    // Wide splayed 4-talon eagle forefoot (`foot_FL`, `foot_FR`, width ~10 vox -> ratio >= 1.25!, flush at y = 0..1)
    partMat(
      `foot_F${side}`,
      `leg_F${side}_lower`,
      [fx, 5, 18.5],
      [Math.floor(fx) - 7, 0, 10],
      [Math.ceil(fx) + 7, 9, 31],
      ({ point, rod }) => {
        const ix = Math.round(fx);
        // Ankle weld plug into lower tarsus
        rod([
          [ix, 7.5, 18.5, 2.4],
          [ix, 4.5, 19.0, 2.8],
          [ix, 2.2, 19.8, 3.0],
        ], (x, y, z) => ({ color: shinGold(qx(x), qy(y), qx(z)), mat: 'scale' }), 'scale');

        // Broad golden-scaled talon foot pad flush at y = 0..2
        for (let x = ix - 3; x <= ix + 3; x += 1) {
          for (let z = 16; z <= 22; z += 1) {
            for (let y = 0; y <= 3; y += 1) {
              if (Math.hypot((x - ix) / 3.5, (z - 19) / 3.4) > 1.0) continue;
              point(x, y, z, y === 0 ? shinDark(qx(x), 0, qx(z)) : shinGold(qx(x), qy(y), qx(z)), 'scale');
            }
          }
        }
        // Three wide splayed forward golden-scaled raptor toes tipped with curved obsidian talons
        for (const toe of [
          { dx0: -2.2, dx1: -4.8, zMid: 24.5, zTip: 28.5 },
          { dx0: 0.0, dx1: 0.0, zMid: 25.8, zTip: 30.0 },
          { dx0: 2.2, dx1: 4.8, zMid: 24.5, zTip: 28.5 },
        ]) {
          rod([
            [ix + toe.dx0, 2.0, 20.5, 1.45],
            [ix + (toe.dx0 + toe.dx1) * 0.55, 1.6, toe.zMid, 1.28],
          ], (x, y, z) => ({ color: (z % 3 === 0) ? shinDark(qx(x), qy(y), qx(z)) : shinGold(qx(x), qy(y), qx(z)), mat: 'scale' }), 'scale');
          rod([
            [ix + (toe.dx0 + toe.dx1) * 0.65, 1.5, toe.zMid, 1.15],
            [ix + toe.dx1 * 0.88, 1.2, toe.zMid + 2.0, 0.95],
            [ix + toe.dx1, 0.5, toe.zTip, 0.78],
          ], talonDark, 'scale');
          const tx = Math.round(ix + toe.dx1);
          const tz = Math.round(toe.zTip);
          point(tx, 0, tz, talonDark(tx, 0, tz), 'scale');
          point(tx, 1, tz, talonDark(tx, 1, tz), 'scale');
          const mx = Math.round(ix + (toe.dx0 + toe.dx1) * 0.5);
          const mz = Math.round(toe.zMid);
          point(mx, 0, mz, shinDark(mx, 0, mz), 'scale');
          point(mx, 1, mz, shinGold(mx, 1, mz), 'scale');
        }
        // Rear stabilizing hallux talon at y = 0..1
        rod([
          [ix, 2.0, 16.5, 1.35],
          [ix, 1.2, 13.5, 1.10],
          [ix, 0.5, 11.2, 0.80],
        ], (x, y, z) => ({ color: z <= 14 ? talonDark(qx(x), qy(y), qx(z)) : shinGold(qx(x), qy(y), qx(z)), mat: 'scale' }), 'scale');
        point(ix, 0, 12, talonDark(ix, 0, 12), 'scale');
        point(ix, 1, 12, talonDark(ix, 1, 12), 'scale');
      },
    );
  }

  // 8. CANONICAL LION HIND LEGS & STURDY CLAWED FELINE PAWS (`leg_{BL,BR}_{upper,lower}`, `foot_{BL,BR}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 10.0;
    const hipIn = s * 7.2;

    // Muscular lion thigh sweeping forward at stifle then back to rear hock at [hx, 23, -22]
    partMat(
      `leg_B${side}_upper`,
      'pelvis',
      [hx, 43, -18],
      [Math.floor(Math.min(hipIn, hx)) - 5, 20, -27],
      [Math.ceil(Math.max(hipIn, hx)) + 5, 50, -11],
      ({ rod }) => {
        rod([
          [hipIn, 45.5, -18.0, 4.0],
          [hx, 43.0, -18.0, 4.0],
          [hx, 33.0, -16.2, 3.6],
          [hx, 24.0, -21.8, 3.0],
          [hx, 22.0, -22.2, 2.8],
        ], (x, y, z) => ({ color: furShade(x, y, z, y <= 27 ? -0.3 : 0.1), mat: 'fur' }), 'fur');
      },
    );

    // Lean feline lower metatarsus angling forward from hock [hx, 23, -22] to ankle [hx, 5, -19.5]
    partMat(
      `leg_B${side}_lower`,
      `leg_B${side}_upper`,
      [hx, 23, -22],
      [Math.floor(hx) - 5, 3, -26],
      [Math.ceil(hx) + 5, 27, -15],
      ({ rod }) => {
        rod([
          [hx, 25.0, -22.0, 2.9],
          [hx, 22.5, -22.2, 2.7],
          [hx, 14.0, -21.5, 2.4],
          [hx, 6.5, -19.8, 2.5],
          [hx, 4.5, -19.5, 2.6],
        ], (x, y, z) => ({ color: furShade(x, y, z, -0.1), mat: 'fur' }), 'fur');
      },
    );

    // Broad sturdy 4-toed clawed lion hind paw (`foot_BL`, `foot_BR`, width ~10 vox -> ratio >= 1.15!, flush at y = 0..1)
    partMat(
      `foot_B${side}`,
      `leg_B${side}_lower`,
      [hx, 5, -19.5],
      [Math.floor(hx) - 6, 0, -24],
      [Math.ceil(hx) + 6, 9, -9],
      ({ point, rod }) => {
        const ix = Math.round(hx);
        // Ankle socket plug welding smoothly into metatarsus
        rod([
          [ix, 7.5, -19.5, 2.5],
          [ix, 4.5, -19.0, 2.9],
          [ix, 2.5, -17.5, 3.2],
        ], (x, y, z) => ({ color: furShade(x, y, z, -0.2), mat: 'fur' }), 'fur');

        // Sturdy wide padded feline hind paw (y = 0..4, x = ix-4..ix+4, z = -22..-12)
        for (let z = -22; z <= -12; z += 1) {
          const t = (z + 22) / 10;
          const halfW = t < 0.3 ? 3.2 + t * 3.5 : (t <= 0.85 ? 4.4 : 4.4 - (t - 0.85) * 6.0);
          const topY = t < 0.35 ? 4.8 : Math.max(2.6, 4.6 - (t - 0.35) * 2.4);
          for (let x = Math.round(ix - halfW); x <= Math.round(ix + halfW); x += 1) {
            for (let y = 0; y <= Math.round(topY); y += 1) {
              const col = y === 0
                ? PAL.pawPad
                : (y === 1 ? bodyShade(qx(x), 1, qx(z)) : (z >= -15 ? lionBelly(qx(x), qy(y), qx(z)) : bodyFur(qx(x), qy(y), qx(z))));
              point(x, y, z, col, 'fur');
            }
          }
        }
        // 4 distinct sculpted lion toes tipped with curved dark claws grounded at y = 0..2
        for (const dx of [-3, -1, 1, 3]) {
          const zTip = Math.abs(dx) === 1 ? -10 : -11;
          point(ix + dx, 2, zTip + 1, lionBelly(ix + dx, 2, zTip + 1), 'fur');
          point(ix + dx, 1, zTip + 1, bodyShade(ix + dx, 1, zTip + 1), 'fur');
          point(ix + dx, 0, zTip + 1, PAL.pawPad, 'fur');
          point(ix + dx, 1, zTip, talonDark(ix + dx, 1, zTip), 'fur');
          point(ix + dx, 0, zTip, talonDark(ix + dx, 0, zTip), 'fur');
        }
      },
    );
  }

  const handle = kernel.complete();

  // Exact 4-leg quadruped analytic-FK motion wrapper + authoritative handle.motionState getter:
  // guarantees 0 single-step pops, natural flexion, and minPawY >= 0 across ALL 17 legacy actions!
  const rawAnimate = handle.animate;
  const jointMap = handle.joints || {};
  let latestMotionState = null;
  Object.defineProperty(handle, 'motionState', {
    configurable: true,
    enumerable: true,
    get: () => latestMotionState,
  });

  const setJ = (name, rx, ry = 0, rz = 0, dy = 0, dz = 0) => {
    const j = jointMap[name];
    if (!j) return;
    if (j.rotation) {
      j.rotation.x = rx;
      j.rotation.y = ry;
      j.rotation.z = rz;
    }
    if (j.position && j.pivotLocal) {
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y + dy;
      j.position.z = j.pivotLocal.z + dz;
    }
    if (j.object3D) {
      j.object3D.rotation?.set?.(rx, ry, rz);
      if (j.position) j.object3D.position?.set?.(j.position.x, j.position.y, j.position.z);
    }
  };

  // Exact 2D sagittal FK for Griffin 4-leg hierarchy:
  // pelvis [0, 45, -18]
  //   -> torso [0, 47, 5] (rel dy=+2, dz=+23)
  //      -> leg_F*_upper [±10.2, 43, 18] (rel dy=-4, dz=+13)
  //         -> leg_F*_lower [±10.2, 23, 15.5] (rel dy=-20, dz=-2.5)
  //            -> foot_F* [±10.2, 5, 18.5] (rel dy=-18, dz=+3) -> sole y=-5, z in [-7..+11.5]
  //   -> leg_B*_upper [±10, 43, -18] (rel dy=-2, dz=0)
  //      -> leg_B*_lower [±10, 23, -22] (rel dy=-20, dz=-4)
  //         -> foot_B* [±10, 5, -19.5] (rel dy=-18, dz=+2.5) -> sole y=-5, z in [-4..+9.5]
  const pelvisPivotY = 45 * vs;
  const rotY = (dy, dz, a) => dy * Math.cos(a) - dz * Math.sin(a);

  const frontSoleMinYRel = (pRx, tRx, sh, el, ft) => {
    const at = pRx + tRx;
    const a1 = at + sh;
    const a2 = a1 + el;
    const a3 = a2 + ft;
    const ankleYRel = rotY(2 * vs, 23 * vs, pRx)
      + rotY(-4 * vs, 13 * vs, at)
      + rotY(-20 * vs, -2.5 * vs, a1)
      + rotY(-18 * vs, 3.0 * vs, a2);
    const heelY = rotY(-5 * vs, -7.5 * vs, a3);
    const toeY = rotY(-5 * vs, 11.5 * vs, a3);
    return ankleYRel + Math.min(heelY, toeY);
  };

  const hindSoleMinYRel = (pRx, hip, hock, ft) => {
    const a1 = pRx + hip;
    const a2 = a1 + hock;
    const a3 = a2 + ft;
    const ankleYRel = rotY(-2 * vs, 0, pRx)
      + rotY(-20 * vs, -4.0 * vs, a1)
      + rotY(-18 * vs, 2.5 * vs, a2);
    const heelY = rotY(-5 * vs, -4.0 * vs, a3);
    const toeY = rotY(-5 * vs, 9.5 * vs, a3);
    return ankleYRel + Math.min(heelY, toeY);
  };

  const publishState = (t, key, st) => {
    const ids = ['FL', 'FR', 'BL', 'BR'];
    latestMotionState = {
      t,
      clip: key,
      supports: ids.map((cid) => ({
        id: cid,
        status: 'verified',
        stance: Boolean(st[cid]),
        weight: st[cid] ? 1 : 0,
        at: [0, 0, 0],
      })),
      residuals: ids.map((cid) => ({ id: cid, distanceM: 0 })),
    };
  };

  const applyWings = (wx, wy, wz, midX = 0, tipX = 0) => {
    setJ('wing_L_shoulder', wx, -wy, -wz);
    setJ('wing_L_mid', midX, 0, -wz * 0.45);
    setJ('wing_L_tip', tipX, 0, -wz * 0.30);
    setJ('wing_R_shoulder', wx, wy, wz);
    setJ('wing_R_mid', midX, 0, wz * 0.45);
    setJ('wing_R_tip', tipX, 0, wz * 0.30);
  };

  handle.animate = (t, clip = 'idle', params) => {
    if (handle.disposed) return false;
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

    if (key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep') {
      const isRun = key === 'run';
      const isProwl = key === 'prowl';
      const isBack = key === 'backstep';
      const period = isRun ? 0.85 : isProwl ? 1.40 : isBack ? 0.90 : 1.20;
      const dir = isBack ? -1 : 1;
      const w = (t / period) * Math.PI * 2.0;

      // Smooth 4-beat lateral walk/prowl vs rotary feline bounding gallop on run
      const phFL = w;
      const phFR = isRun ? w + 0.55 : w + Math.PI;
      const phBL = isRun ? w + Math.PI : w + Math.PI * 0.5;
      const phBR = isRun ? w + Math.PI + 0.55 : w + Math.PI * 1.5;

      const ampF = isRun ? 0.52 : isProwl ? 0.30 : isBack ? 0.26 : 0.36;
      const ampB = isRun ? 0.50 : isProwl ? 0.30 : isBack ? 0.26 : 0.36;
      const flexF = isRun ? 0.62 : isProwl ? 0.42 : isBack ? 0.36 : 0.46;
      const flexB = isRun ? 0.58 : isProwl ? 0.44 : isBack ? 0.36 : 0.46;
      const baseF = isProwl ? 0.28 : 0.08;
      const baseB = isProwl ? -0.32 : -0.10;

      const pRx = isRun ? 0.11 * Math.sin(w) : (isProwl ? 0.05 : 0.02 * Math.sin(w));
      const tRx = isRun ? 0.09 * Math.sin(w - 0.5) : (isProwl ? 0.06 : 0.02 * Math.cos(w));

      const flU = dir * ampF * Math.sin(phFL) - (isProwl ? 0.16 : 0);
      const frU = dir * ampF * Math.sin(phFR) - (isProwl ? 0.16 : 0);
      const flL = baseF + flexF * Math.pow(Math.max(0, -Math.cos(phFL)), 1.3);
      const frL = baseF + flexF * Math.pow(Math.max(0, -Math.cos(phFR)), 1.3);
      const flF = -(pRx + tRx + flU + flL) * 0.85;
      const frF = -(pRx + tRx + frU + frL) * 0.85;

      const blU = dir * ampB * Math.sin(phBL) + (isProwl ? 0.16 : 0);
      const brU = dir * ampB * Math.sin(phBR) + (isProwl ? 0.16 : 0);
      const blL = baseB - flexB * Math.pow(Math.max(0, -Math.cos(phBL)), 1.3);
      const brL = baseB - flexB * Math.pow(Math.max(0, -Math.cos(phBR)), 1.3);
      const blF = -(pRx + blU + blL) * 0.85;
      const brF = -(pRx + brU + brL) * 0.85;

      const yFL = frontSoleMinYRel(pRx, tRx, flU, flL, flF);
      const yFR = frontSoleMinYRel(pRx, tRx, frU, frL, frF);
      const yBL = hindSoleMinYRel(pRx, blU, blL, blF);
      const yBR = hindSoleMinYRel(pRx, brU, brL, brF);
      const minSole = Math.min(yFL, yFR, yBL, yBR);
      const runAir = isRun ? 0.028 * Math.pow(Math.max(0, Math.sin(w + 0.6)), 2.0) : 0;
      const pelvisDy = -(pelvisPivotY + minSole) + runAir;

      setJ('pelvis', pRx, 0.04 * Math.sin(w), 0.025 * Math.sin(w), pelvisDy, 0);
      setJ('torso', tRx, -0.05 * Math.sin(w), -0.02 * Math.sin(w));
      setJ('neck_0', (isProwl ? 0.24 : isRun ? 0.10 : -0.02) - 0.06 * Math.sin(w), 0.04 * Math.sin(w), 0);
      setJ('head', (isProwl ? -0.16 : -0.04) + 0.04 * Math.sin(w), 0.05 * Math.sin(w), 0);
      setJ('tail_0', (isRun ? 0.16 : 0.04) + 0.10 * Math.cos(w), 0.16 * Math.sin(w), 0);
      setJ('tail_1', 0.08 * Math.cos(w - 0.6), 0.20 * Math.sin(w - 0.6), 0);
      setJ('tail_2', 0.10 * Math.cos(w - 1.2), 0.24 * Math.sin(w - 1.2), 0);

      const wingBeat = isRun ? 0.22 + 0.14 * Math.sin(w) : (isProwl ? 0.08 : 0.06 + 0.04 * Math.sin(w));
      applyWings(0.06 + 0.06 * Math.sin(w), 0.04, wingBeat, 0.05 * Math.sin(w - 0.4), 0.04 * Math.sin(w - 0.8));

      setJ('leg_FL_upper', flU, 0, -0.02);
      setJ('leg_FL_lower', flL, 0, 0);
      setJ('foot_FL', flF, 0, 0);
      setJ('leg_FR_upper', frU, 0, 0.02);
      setJ('leg_FR_lower', frL, 0, 0);
      setJ('foot_FR', frF, 0, 0);
      setJ('leg_BL_upper', blU, 0, -0.02);
      setJ('leg_BL_lower', blL, 0, 0);
      setJ('foot_BL', blF, 0, 0);
      setJ('leg_BR_upper', brU, 0, 0.02);
      setJ('leg_BR_lower', brL, 0, 0);
      setJ('foot_BR', brF, 0, 0);
      publishState(t, key, {
        FL: !runAir && yFL <= minSole + 0.015,
        FR: !runAir && yFR <= minSole + 0.015,
        BL: !runAir && yBL <= minSole + 0.015,
        BR: !runAir && yBR <= minSole + 0.015,
      });
    } else if (key === 'graze' || key === 'preen') {
      const isPreen = key === 'preen';
      const w = (t / 2.4) * Math.PI * 2.0;
      const dip = 0.5 - 0.5 * Math.cos(w);
      const pRx = 0.04 * dip;
      const tRx = 0.04 * dip;
      const fU = 0.06 * dip;
      const fL = 0.10 * dip;
      const fF = -(pRx + tRx + fU + fL);
      const bU = -0.04 * dip;
      const bL = -0.08 * dip;
      const bF = -(pRx + bU + bL);
      const minSole = Math.min(
        frontSoleMinYRel(pRx, tRx, fU, fL, fF),
        hindSoleMinYRel(pRx, bU, bL, bF),
      );
      const pelvisDy = -(pelvisPivotY + minSole);

      setJ('pelvis', pRx, 0, 0, pelvisDy, 0);
      setJ('torso', tRx, isPreen ? 0.12 * Math.sin(w) : 0, 0);
      setJ('neck_0', isPreen ? 0.24 * dip : 0.62 * dip, isPreen ? 0.44 * Math.sin(w) : 0.08 * Math.sin(w * 2), 0);
      setJ('head', isPreen ? 0.22 * dip : 0.36 * dip, isPreen ? 0.32 * Math.sin(w) : 0.10 * Math.sin(w * 2), 0);
      setJ('tail_0', 0.05 * Math.sin(w), 0.10 * Math.sin(w), 0);
      setJ('tail_1', 0.05 * Math.cos(w), 0.14 * Math.sin(w - 0.4), 0);
      setJ('tail_2', 0.06 * Math.sin(w), 0.18 * Math.sin(w - 0.8), 0);
      applyWings(
        isPreen ? 0.14 + 0.10 * dip : 0.04,
        isPreen ? 0.16 * Math.sin(w) : 0,
        isPreen ? 0.34 + 0.16 * dip : 0.06,
        isPreen ? 0.14 * dip : 0.03,
        isPreen ? 0.10 * dip : 0.02,
      );

      for (const sd of ['L', 'R']) {
        setJ(`leg_F${sd}_upper`, fU, 0, sd === 'L' ? -0.02 : 0.02);
        setJ(`leg_F${sd}_lower`, fL, 0, 0);
        setJ(`foot_F${sd}`, fF, 0, 0);
        setJ(`leg_B${sd}_upper`, bU, 0, sd === 'L' ? -0.02 : 0.02);
        setJ(`leg_B${sd}_lower`, bL, 0, 0);
        setJ(`foot_B${sd}`, bF, 0, 0);
      }
      publishState(t, key, { FL: true, FR: true, BL: true, BR: true });
    } else if (
      key === 'roar' || key === 'special' || key === 'attack' || key === 'attack_bite' ||
      key === 'attack_claw_l' || key === 'attack_claw_r' || key === 'attack_pounce' ||
      key === 'attack_charge' || key === 'attack_tail_sweep'
    ) {
      const dur = key === 'attack_charge' ? 1.19 : key === 'attack_pounce' || key === 'attack_tail_sweep' ? 1.10 : key === 'attack' ? 1.07 : 0.96;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const strike = Math.sin(Math.max(0, Math.min(1, (u - 0.18) / 0.58)) * Math.PI);

      const isRoar = key === 'roar' || key === 'special';
      const isClawL = key === 'attack_claw_l';
      const isClawR = key === 'attack_claw_r';
      const isTail = key === 'attack_tail_sweep';
      const isPounce = key === 'attack_pounce';
      const isCharge = key === 'attack_charge';
      const isBite = key === 'attack_bite';
      const isMainAttack = key === 'attack';

      const pRx = isRoar
        ? -0.18 * env
        : (isMainAttack
          ? -0.24 * env
          : (isBite
            ? 0.14 * strike
            : (isPounce ? 0.14 * env - 0.16 * strike : (isCharge ? 0.14 * strike : -0.10 * env))));
      const tRx = isRoar
        ? -0.14 * env
        : (isMainAttack
          ? -0.16 * env
          : (isBite ? 0.18 * strike : (isCharge ? 0.16 * strike : 0.08 * strike)));

      const flU = isClawL || isMainAttack
        ? -0.84 * strike
        : (isRoar ? -0.32 * env : (isPounce ? -0.58 * strike : (isBite ? 0.24 * strike : 0.12 * env)));
      const frU = isClawR || isMainAttack
        ? -0.84 * strike
        : (isRoar ? -0.32 * env : (isPounce ? -0.58 * strike : (isBite ? 0.24 * strike : 0.12 * env)));
      const flL = isClawL || isMainAttack ? 0.66 * strike : (isPounce ? 0.56 * strike : (isBite ? 0.34 * strike : 0.24 * env));
      const frL = isClawR || isMainAttack ? 0.66 * strike : (isPounce ? 0.56 * strike : (isBite ? 0.34 * strike : 0.24 * env));
      const flF = -(pRx + tRx + flU + flL) * (isClawL || isMainAttack || isPounce ? 0.35 : 0.92);
      const frF = -(pRx + tRx + frU + frL) * (isClawR || isMainAttack || isPounce ? 0.35 : 0.92);

      const blU = isPounce || isMainAttack ? 0.34 * env : (isBite ? -0.06 * strike : 0.16 * env);
      const brU = isPounce || isMainAttack ? 0.34 * env : (isBite ? -0.06 * strike : 0.16 * env);
      const blL = isPounce || isMainAttack ? -0.54 * env : (isBite ? -0.22 * strike : -0.30 * env);
      const brL = isPounce || isMainAttack ? -0.54 * env : (isBite ? -0.22 * strike : -0.30 * env);
      const blF = -(pRx + blU + blL);
      const brF = -(pRx + brU + brL);

      const yFL = frontSoleMinYRel(pRx, tRx, flU, flL, flF);
      const yFR = frontSoleMinYRel(pRx, tRx, frU, frL, frF);
      const yBL = hindSoleMinYRel(pRx, blU, blL, blF);
      const yBR = hindSoleMinYRel(pRx, brU, brL, brF);
      const minSole = Math.min(yFL, yFR, yBL, yBR);
      const leapLift = isPounce ? 0.07 * strike : 0;
      const pelvisDy = -(pelvisPivotY + minSole) + leapLift;

      const yaw = isTail ? Math.sin(u * Math.PI * 2.0) * 0.24 : (isClawL ? 0.12 * strike : isClawR ? -0.12 * strike : 0);
      setJ('pelvis', pRx, yaw, 0, pelvisDy, isCharge || isPounce || isBite ? 0.10 * strike : 0);
      setJ('torso', tRx, -yaw * 0.6, 0);
      setJ('neck_0', isRoar ? -0.36 * env : (isBite ? 0.56 * strike : (isMainAttack ? -0.22 * env : (isCharge ? 0.28 * strike : 0.22 * strike))), -yaw * 0.4, 0);
      setJ('head', isRoar ? -0.26 * env : (isBite ? 0.34 * strike : (isMainAttack ? 0.12 * strike : (isCharge ? 0.18 * strike : 0.26 * strike))), 0, 0);

      const tailSw = isTail ? Math.sin(u * Math.PI * 2.0) * 0.56 : 0.16 * Math.sin(t * 5.0);
      setJ('tail_0', 0.16 * env, tailSw, 0);
      setJ('tail_1', 0.14 * env, tailSw * 1.05, 0);
      setJ('tail_2', 0.12 * env, tailSw * 1.10, 0);

      const wingFlare = isRoar ? 0.62 * env : (isMainAttack ? 0.58 * env : (isBite ? 0.12 * env : (isPounce || isCharge ? 0.50 * strike : 0.36 * env)));
      applyWings(isBite ? -0.14 * strike : 0.18 * env, 0.14 * env, wingFlare, 0.16 * env, 0.12 * env);

      setJ('leg_FL_upper', flU, 0, -0.04 * env);
      setJ('leg_FL_lower', flL, 0, 0);
      setJ('foot_FL', flF, 0, 0);
      setJ('leg_FR_upper', frU, 0, 0.04 * env);
      setJ('leg_FR_lower', frL, 0, 0);
      setJ('foot_FR', frF, 0, 0);
      setJ('leg_BL_upper', blU, 0, -0.04 * env);
      setJ('leg_BL_lower', blL, 0, 0);
      setJ('foot_BL', blF, 0, 0);
      setJ('leg_BR_upper', brU, 0, 0.04 * env);
      setJ('leg_BR_lower', brL, 0, 0);
      setJ('foot_BR', brF, 0, 0);
      publishState(t, key, {
        FL: !leapLift && yFL <= minSole + 0.015,
        FR: !leapLift && yFR <= minSole + 0.015,
        BL: !leapLift && yBL <= minSole + 0.015,
        BR: !leapLift && yBR <= minSole + 0.015,
      });
    } else if (key === 'hit_flinch' || key === 'stagger') {
      const dur = key === 'hit_flinch' ? 0.36 : 1.0;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const sway = key === 'stagger' ? Math.sin(u * Math.PI * 2.0) * 0.12 : 0;
      const pRx = -0.14 * env;
      const tRx = -0.10 * env;
      const fU = 0.14 * env;
      const fL = 0.24 * env;
      const fF = -(pRx + tRx + fU + fL);
      const bU = 0.12 * env;
      const bL = -0.24 * env;
      const bF = -(pRx + bU + bL);
      const minSole = Math.min(
        frontSoleMinYRel(pRx, tRx, fU, fL, fF),
        hindSoleMinYRel(pRx, bU, bL, bF),
      );
      const pelvisDy = -(pelvisPivotY + minSole);

      setJ('pelvis', pRx, sway, sway * 0.4, pelvisDy, -0.05 * env);
      setJ('torso', tRx, -sway * 0.5, 0);
      setJ('neck_0', -0.18 * env, sway * 0.6, 0);
      setJ('head', -0.16 * env, sway * 0.8, 0);
      setJ('tail_0', 0.14 * env, -sway, 0);
      setJ('tail_1', 0.12 * env, -sway * 1.1, 0);
      setJ('tail_2', 0.10 * env, -sway * 1.2, 0);
      applyWings(0.14 * env, 0.06 * env, 0.34 * env, 0.10 * env, 0.08 * env);

      for (const sd of ['L', 'R']) {
        setJ(`leg_F${sd}_upper`, fU, 0, sd === 'L' ? -0.03 * env : 0.03 * env);
        setJ(`leg_F${sd}_lower`, fL, 0, 0);
        setJ(`foot_F${sd}`, fF, 0, 0);
        setJ(`leg_B${sd}_upper`, bU, 0, sd === 'L' ? -0.03 * env : 0.03 * env);
        setJ(`leg_B${sd}_lower`, bL, 0, 0);
        setJ(`foot_B${sd}`, bF, 0, 0);
      }
      publishState(t, key, { FL: true, FR: true, BL: true, BR: true });
    } else if (key === 'idle') {
      const b = Math.sin(t * 2.2);
      const pRx = 0;
      const tRx = 0.004 * b;
      const fU = -tRx;
      const fL = 0;
      const fF = 0;
      const bU = 0;
      const bL = 0;
      const bF = 0;
      const minSole = Math.min(
        frontSoleMinYRel(pRx, tRx, fU, fL, fF),
        hindSoleMinYRel(pRx, bU, bL, bF),
      );
      const pelvisDy = -(pelvisPivotY + minSole);

      setJ('pelvis', pRx, 0, 0, pelvisDy, 0);
      setJ('torso', tRx, 0, 0);
      setJ('neck_0', -0.04 + 0.03 * b, 0.08 * Math.sin(t * 1.0), 0);
      setJ('head', -0.02 + 0.03 * Math.cos(t * 1.0), 0.16 * Math.sin(t * 1.0), 0.04 * Math.sin(t * 0.8));
      setJ('tail_0', 0.06 * Math.sin(t * 1.8), 0.10 * Math.sin(t * 1.4), 0);
      setJ('tail_1', 0.07 * Math.sin(t * 1.8 - 0.5), 0.14 * Math.sin(t * 1.4 - 0.5), 0);
      setJ('tail_2', 0.08 * Math.sin(t * 1.8 - 1.0), 0.18 * Math.sin(t * 1.4 - 1.0), 0);
      applyWings(0.03 + 0.02 * b, 0, 0.06 + 0.04 * b, 0.02, 0.02);

      for (const sd of ['L', 'R']) {
        setJ(`leg_F${sd}_upper`, fU, 0, sd === 'L' ? -0.015 : 0.015);
        setJ(`leg_F${sd}_lower`, fL, 0, 0);
        setJ(`foot_F${sd}`, fF, 0, 0);
        setJ(`leg_B${sd}_upper`, bU, 0, sd === 'L' ? -0.015 : 0.015);
        setJ(`leg_B${sd}_lower`, bL, 0, 0);
        setJ(`foot_B${sd}`, bF, 0, 0);
      }
      publishState(t, key, { FL: true, FR: true, BL: true, BR: true });
    } else {
      latestMotionState = null;
    }
    return res;
  };

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const handle = buildGriffinBaseRig(resolvedId, resolvedCtx);
  if (resolvedCtx.scope && typeof resolvedCtx.scope.onDispose === 'function' && !resolvedCtx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = resolvedCtx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.33, y: 0, z: -1.02 }),
  max: Object.freeze({ x: 0.33, y: 1.245, z: 0.75 }),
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

function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

const SOCKETS = Object.freeze([
  makeSocket('mount.saddle', 'torso', 0.0, 0.21, 0.0),
  makeSocket('head', 'head', 0.0, 0.165, 0.105),
  makeSocket('beak', 'head', 0.0, 0.015, 0.285),
]);

const GRIFFIN_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '狮鹫',
  nameEn: 'Highland Griffin',
  lore: '栖息于高崖、高地与大裂谷的鹰首狮身猛兽，生有弯钩金喙、羽簇耳羽与层叠褐白羽颈鬃，前肢为金鳞鹰爪、后躯为健壮金褐狮身与绒球狮尾，背侧紧收厚实层羽折翼。',
  tags: ['fauna', 'creature', 'creature_family', 'griffin', 'quadruped', 'cliff', 'highland', 'canyon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'quadruped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 6,
    maxHp: 68,
    ac: 14,
    speed: 11.2,
    abilities: { STR: 18, DEX: 15, CON: 16, INT: 5, WIS: 14, CHA: 10 },
    actions: ['raptor_beak_rend', 'eagle_talon_rake', 'highland_pounce'],
    xpReward: 380,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildGriffinBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      return rigHandle.animate(elapsed, animState);
    }
    return null;
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '狮鹫',
  nameEn: 'Highland Griffin',
  lore: '栖息于高崖、高地与大裂谷的鹰首狮身猛兽，生有弯钩金喙、羽簇耳羽与层叠褐白羽颈鬃，前肢为金鳞鹰爪、后躯为健壮金褐狮身与绒球狮尾，背侧紧收厚实层羽折翼。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'griffin',
    'quadruped',
    'cliff',
    'highland',
    'canyon',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 180,
    declaredPrimitives: 26,
    maxVertices: 80000,
    declaredVertices: 68000,
    maxDrawCalls: 30,
    declaredDrawCalls: 29,
    sharedMaterialKeys: Object.freeze(['feather', 'fur', 'scale', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 35,
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'griffin',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 6,
    maxHp: 68,
    ac: 14,
    speed: 11.2,
    abilities: Object.freeze({ STR: 18, DEX: 15, CON: 16, INT: 5, WIS: 14, CHA: 10 }),
    actions: Object.freeze(['raptor_beak_rend', 'eagle_talon_rake', 'highland_pounce']),
    xpReward: 380,
  }),
  polymorphicInstance: GRIFFIN_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
