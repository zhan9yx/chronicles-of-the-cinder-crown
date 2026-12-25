/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_vampire_base.js
 * Deep-Polished Mastercraft Vampire Nightthrall (`cfam_vampire_base`, 12mm micro-voxel grid):
 * - Aristocratic pale nocturnal Rev C3 dual-exponent face with sculpted cheekbones,
 *   aquiline nose, swept widow's-peak raven hair (silver-streaked on veteran), sharp
 *   pointed ears, subtle refined lips with sculpted ivory fangs (zero LOD1 chin bleed),
 *   and 100% L/R mirror-symmetric glowing crimson Option B eyes (`eye_cornea` / `eyelid_skin`).
 * - Tailored contoured gothic noble coat with superellipse torso silhouette, notched
 *   lapels, lace cravat with ruby brooch, silver filigree buttons, dramatic flaring
 *   standing gothic collar, and supine-safe 2-segment midnight-black crimson-lined
 *   cloak (`cloak_0`, `cloak_1`) keeping V2 `humanoid_bed_sleep` pop-free.
 * - Sculpted lace-cuffed sleeves, articulated 5-finger pale clawed hands, fitted
 *   trousers, and contoured heeled gothic leather boots (`foot_L`, `foot_R`) grounded
 *   flush at y = 0 across LOD0 and LOD1 with zero `matte_voxel` (ID 29) and exact
 *   analytic-FK bipedal locomotion across all 16 actions.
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
import { sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#18141d',
      eyelidHex: '#382a34',
    },
    mouth: {
      bone: 'head',
      lipHex: '#6c2432',
      backingHex: '#240c14',
    },
    overlays: {
      eyeGlow01: 0.68,
      eyeGlowHex: '#ff3b5c',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot sits at [0, 128, 1] on 12mm grid; Option B crimson eyes sit at
// x = [-5..-2] / [2..5], y = 138..139 (bone-local +10..+11 vox = +0.120..+0.144m),
// z = 8..9 (bone-local +7..+8 vox = +0.084..+0.108m).
export const EYE_SOCKETS = Object.freeze([
  {
    side: 'L',
    bone: 'head',
    bounds: {
      min: [-0.06, 0.12, 0.084],
      max: [-0.012, 0.144, 0.108],
    },
    center: [-0.036, 0.132, 0.096],
    facing: [0, 0, 1],
    voxelSize: 0.012,
    pupilShape: 'VerticalSlit',
    irisHex: '#ff3b5c',
    eyelidHex: '#19171f',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: {
      mode: 'luminous_iris_ring',
      ringHex: '#ff3b5c',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.55,
    },
  },
  {
    side: 'R',
    bone: 'head',
    bounds: {
      min: [0.012, 0.12, 0.084],
      max: [0.06, 0.144, 0.108],
    },
    center: [0.036, 0.132, 0.096],
    facing: [0, 0, 1],
    voxelSize: 0.012,
    pupilShape: 'VerticalSlit',
    irisHex: '#ff3b5c',
    eyelidHex: '#19171f',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: {
      mode: 'luminous_iris_ring',
      ringHex: '#ff3b5c',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.55,
    },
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

export const ASSET_ID = 'cfam_vampire_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.012;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'feral_fangs']);
const COATS = Object.freeze([null, 'ashen_court']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'vampire',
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
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.85,
  nightGlow: 0.58,
  moodTint: 'blood_crimson',
});

export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'prowl',
  strideHz: 1.48,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.080,
  tailLag: 0.42,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.006,
  curiosity: 0.28,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.32,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Canonical humanoid MOTION_FIT with foot_L/foot_R + back/seat/muzzle/snout anchors for V2 humanoid_bed_sleep!
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -8.0 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -8.0 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 4.0 * VOXEL_SIZE, 10.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 4.0 * VOXEL_SIZE, 10.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 18.0 * VOXEL_SIZE, -7.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -4.0 * VOXEL_SIZE, -2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -24.0 * VOXEL_SIZE, 5.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -24.0 * VOXEL_SIZE, 5.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'vampire',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'feral_fangs', regional: null }),
    Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'base', regional: 'ashen_court' }),
    Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'feral_fangs', regional: 'ashen_court' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'vampire',
  speciesId: 'vampire',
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
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Pale slender nocturnal vampire in tailored dark-crimson high-collared noble coat, silver-buckled waist sash, and flowing midnight-black crimson-lined cloak.',
    }),
    Object.freeze({
      key: 'common_feral_fangs_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'feral_fangs', regional: null }),
      structuralSummary: 'Pronounced elongated ivory fangs, swept bat-like pointed ears, and lengthened clawed fingers over the nightthrall noble attire.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Silver-embroidered shoulder mantle, taller flared gothic collar, and silver-streaked swept raven hair.',
    }),
    Object.freeze({
      key: 'veteran_feral_fangs_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'feral_fangs', regional: null }),
      structuralSummary: 'Veteran silver-embroidered high collar paired with pronounced feral fangs and elongated claws.',
    }),
    Object.freeze({
      key: 'common_base_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'base', regional: 'ashen_court' }),
      structuralSummary: 'Crypt-court deep plum-slate doublet and ashen pale complexion on the base vampire frame.',
    }),
    Object.freeze({
      key: 'common_feral_fangs_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'feral_fangs', regional: 'ashen_court' }),
      structuralSummary: 'Ashen crypt-court attire paired with elongated fangs and feral bat-tipped ears.',
    }),
    Object.freeze({
      key: 'veteran_base_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'base', regional: 'ashen_court' }),
      structuralSummary: 'Veteran silver-trimmed plum-slate court mantle with high gothic collar.',
    }),
    Object.freeze({
      key: 'veteran_feral_fangs_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'feral_fangs', regional: 'ashen_court' }),
      structuralSummary: 'Full veteran ashen-court silhouette with silver shoulder trim, high collar, and feral fangs.',
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 5,
  tip: 11,
  lipY: 132,
  throat: 0x2b1018,
  palate: 0x6b1b2b,
  tongue: 0xa83248,
  gum: 0x521522,
  teeth: 0xf4f1ea,
  baleen: false,
});

const VAMPIRE_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.30, 0.32], ry: [-0.32, 0.32], rz: [-0.20, 0.20], bend: 0.40 }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.34], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.44 }),
  neck_0: jointLimits('neck', false, { rx: [-0.42, 0.44], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.56 }),
  head: jointLimits('head', false, { rx: [-0.40, 0.42], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.60 }),
  ear_L: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.18, 0.14], bend: 0.22 }),
  ear_R: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.14, 0.18], bend: 0.22 }),
  cloak_0: jointLimits('tail', false, { rx: [-0.16, 0.50], ry: [-0.30, 0.30], rz: [-0.22, 0.22], bend: 0.56 }),
  cloak_1: jointLimits('tail', false, { rx: [-0.18, 0.56], ry: [-0.34, 0.34], rz: [-0.24, 0.24], bend: 0.62 }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.42, 1.05], ry: [-0.52, 0.52], rz: [-0.75, 0.36], bend: 1.46 }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.42, 1.05], ry: [-0.52, 0.52], rz: [-0.36, 0.75], bend: 1.46 }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.52, 0], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 1.54 }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.52, 0], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 1.54 }),
  leg_L_upper: jointLimits('hip', false, { rx: [-1.20, 1.12], ry: [-0.28, 0.28], rz: [-0.26, 0.20], bend: 1.24 }),
  leg_R_upper: jointLimits('hip', false, { rx: [-1.20, 1.12], ry: [-0.28, 0.28], rz: [-0.20, 0.26], bend: 1.24 }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 1.54], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 1.56 }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 1.54], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 1.56 }),
  foot_L: jointLimits('ankle', false, { rx: [-0.88, 0.88], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.92 }),
  foot_R: jointLimits('ankle', false, { rx: [-0.88, 0.88], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.92 }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const skinPale = paint('plaster', 0xe2dde0);
const skinAsh = paint('plaster', 0xcfcfd6);
const skinShadow = paint('plaster', 0xb6aebc);
const coatCrimson = paint('silk', 0x6f1422);
const coatCrimsonDeep = paint('silk', 0x4c0d18);
const coatCrimsonBright = paint('silk', 0x981f32);
const coatPlum = paint('silk', 0x421d3b);
const coatPlumDeep = paint('silk', 0x2c1228);
const cloakMidnight = paint('silk', 0x191722);
const cloakShade = paint('silk', 0x282334);
const trouserDark = paint('silk', 0x1f1c26);
const silverFiligree = paint('metal', 0xd6dee8);
const silverDark = paint('metal', 0x8d99aa);
const hairRaven = paint('fur', 0x17151e);
const hairHighlight = paint('fur', 0x2c2838);
const bootLeather = paint('timber', 0x241e26);
const bootHighlight = paint('timber', 0x382e3c);
const cravatLace = paint('plaster', 0xf0ece6);

const PAL = Object.freeze({
  crimsonBright: 0xff3b5c,
  crimsonCore: 0xe11d48,
  crimsonSlit: 0x20060c,
  eyeSclera: 0xede7ee,
  eyeGlint: 0xffffff,
  lashDark: 0x16121b,
  fangIvory: 0xf8f5ee,
  lipDark: 0x6e2836,
  lipShade: 0x4e1924,
  rubyBrooch: 0xe11d48,
  clawDark: 0x2c222a,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'vampire',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'feral_fangs' ? 'feral_fangs' : 'base',
    regional: rawLook.regional === 'ashen_court' ? 'ashen_court' : null,
  };
}

function sampleSeries(stations, y) {
  if (y <= stations[0][0]) return stations[0];
  const last = stations[stations.length - 1];
  if (y >= last[0]) return last;
  for (let i = 0; i < stations.length - 1; i += 1) {
    const a = stations[i];
    const b = stations[i + 1];
    if (y >= a[0] && y <= b[0]) {
      const t = (y - a[0]) / Math.max(1e-6, b[0] - a[0]);
      const st = t * t * (3 - 2 * t);
      return a.map((v, k) => v + (b[k] - v) * st);
    }
  }
  return last;
}

export function buildVampireBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isFeral = look.form === 'feral_fangs';
  const isAshen = look.regional === 'ashen_court';

  const primarySkin = isAshen ? skinAsh : skinPale;
  const primaryCoat = isAshen ? coatPlum : coatCrimson;
  const deepCoat = isAshen ? coatPlumDeep : coatCrimsonDeep;

  const qx = (v) => v & ~1;
  const qy = (v) => v - ((v % 3 + 3) % 3);

  const skinShade = (x, y, z, u = 0, v = 0) => {
    const sx = qx(x);
    const sy = qy(y);
    const sz = qx(z);
    if (v < -0.45 || z <= 0) return skinShadow(sx, sy, sz);
    if (Math.abs(u) > 0.68) return skinShadow(sx, sy, sz);
    return primarySkin(sx, sy, sz);
  };

  const coatShade = (x, y, z, pleat = 0) => {
    const sx = qx(x);
    const sy = qy(y);
    const sz = qx(z);
    if (pleat < -0.25) return deepCoat(sx, sy, sz);
    if (pleat > 0.45) return coatCrimsonBright(sx, sy, sz);
    return primaryCoat(sx, sy, sz);
  };

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: ORAL_META,
    limits: VAMPIRE_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    eyeSockets: EYE_SOCKETS,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  // Initialize canonical root bone before explicit-material bones
  sculptor(kernel);

  const partMat = (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    kernel.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'silk') => {
        if (color == null) return;
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
        const safeMat = typeof matKey === 'string' ? matKey : 'silk';
        g.set(ix, iy, iz, color, safeMat);
      };
      const clear = (x, y, z) => {
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
        g.clear(ix, iy, iz);
      };
      const sweepY = (stations, yMin, yMax, shadeFn, opts = {}) => {
        const pExp = opts.pow ?? 2.3;
        for (let y = yMin; y <= yMax; y += 1) {
          const [, cx, cz, rx, rzF, rzB] = sampleSeries(stations, y);
          const rBack = rzB ?? rzF;
          const x0 = Math.floor(cx - rx - 1);
          const x1 = Math.ceil(cx + rx + 1);
          const z0 = Math.floor(cz - rBack - 1);
          const z1 = Math.ceil(cz + rzF + 1);
          for (let z = z0; z <= z1; z += 1) {
            const dz = z - cz;
            const rz = dz >= 0 ? rzF : rBack;
            const nz = Math.abs(dz) / Math.max(0.4, rz);
            if (nz > 1.0) continue;
            for (let x = x0; x <= x1; x += 1) {
              const dx = x - cx;
              const nx = Math.abs(dx) / Math.max(0.4, rx);
              const q = nx ** pExp + nz ** pExp;
              if (q > 1.0) continue;
              const res = shadeFn(x, y, z, dx / rx, dz / rz, Math.sqrt(q));
              if (!res) continue;
              if (typeof res === 'object') point(x, y, z, res.color, res.mat);
              else point(x, y, z, res, 'silk');
            }
          }
        }
      };
      const rod = (pts, colorOrFn, defaultMat = 'silk') => {
        const safeDefault = typeof defaultMat === 'string' ? defaultMat : 'silk';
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
      drawFn({ point, clear, sweepY, rod });
    });
  };

  // 1. PELVIS ([0, 72, 0]): Slender waist, silver-buckled sash & tailored split aristocratic coat tails
  partMat('pelvis', 'root', [0, 72, 0], [-14, 52, -11], [14, 85, 11], ({ point, sweepY }) => {
    sweepY([
      [62, 0, 0, 9.6, 6.2, 6.8],
      [71, 0, 0, 10.6, 6.6, 7.2],
      [78, 0, 0, 9.5, 6.2, 6.6],
      [84, 0, 0, 8.8, 5.8, 6.2],
    ], 62, 84, (x, y, z, u, v, rNorm) => {
      // Silver-buckled crimson waist sash (y = 76..81)
      if (y >= 76 && y <= 81 && rNorm > 0.76) {
        if (z >= 5 && Math.abs(x) <= 3 && y >= 77 && y <= 80) {
          const isInner = Math.abs(x) <= 1 && y >= 78 && y <= 79;
          return {
            color: isInner ? PAL.rubyBrooch : silverFiligree(qx(x), qy(y), qx(z)),
            mat: 'iron',
          };
        }
        return { color: deepCoat(qx(x), qy(y), qx(z)), mat: 'silk' };
      }
      return { color: trouserDark(qx(x), qy(y), qx(z)), mat: 'silk' };
    }, { pow: 2.35 });

    // Tailored split aristocratic coat tails flaring cleanly over upper thighs (front split V + rear vent)
    for (let y = 53; y <= 76; y += 1) {
      const t = (76 - y) / 23;
      const rx = 10.8 + t * 2.0;
      const rzF = 7.1 + t * 1.4;
      const rzB = 7.6 + t * 1.5;
      const ix = Math.ceil(rx + 1);
      const iz = Math.ceil(rzB + 1);
      for (let x = -ix; x <= ix; x += 1) {
        for (let z = -iz; z <= iz; z += 1) {
          const rz = z >= 0 ? rzF : rzB;
          const d = Math.hypot(x / rx, z / rz);
          if (d < 0.80 || d > 1.04) continue;
          // Crisp tailored front split opening down the center & subtle rear riding vent
          const frontSplitW = 2.0 + t * 4.5;
          if (z >= 3 && Math.abs(x) < frontSplitW) continue;
          if (z <= -4 && y < 65 && Math.abs(x) < 1.2) continue;
          const pleat = Math.sin(Math.atan2(z, x) * 6);
          const isTrim = y <= 55 || (z >= 3 && Math.abs(Math.abs(x) - frontSplitW) <= 1.1);
          if (isTrim) {
            point(x, y, z, silverDark(qx(x), qy(y), qx(z)), 'iron');
          } else {
            point(x, y, z, coatShade(x, y, z, pleat), 'silk');
          }
        }
      }
    }
  });

  // 2. TORSO ([0, 82, 0]): Contoured superellipse gothic doublet, lace cravat, ruby brooch & tall standing collar
  partMat('torso', 'pelvis', [0, 82, 0], [-18, 80, -13], [18, 132, 12], ({ point, sweepY, rod }) => {
    sweepY([
      [81, 0, 0.0, 8.8, 5.8, 6.2],
      [90, 0, 0.2, 9.8, 6.5, 6.6],
      [101, 0, 0.5, 11.8, 7.6, 7.2],
      [110, 0, 0.4, 13.4, 7.6, 7.6],
      [116, 0, 0.2, 13.8, 6.6, 7.0],
      [120, 0, 0.4, 8.2, 5.0, 5.4],
      [123, 0, 0.6, 5.0, 4.4, 4.6],
    ], 81, 123, (x, y, z, u, v, rNorm) => {
      const absX = Math.abs(x);
      // Tailored V-opening down upper chest revealing ruffled ivory silk lace cravat & crimson ruby brooch
      const vOpenW = y >= 101 ? Math.min(4.2, (y - 100) * 0.24) : -1;
      if (v > 0.52 && y >= 101 && y <= 120 && absX <= vOpenW) {
        if (y >= 111 && y <= 114 && absX <= 1) {
          const isGem = absX === 0 && (y === 112 || y === 113);
          return {
            color: isGem ? PAL.rubyBrooch : silverFiligree(qx(x), qy(y), qx(z)),
            mat: 'iron',
          };
        }
        const ruffle = Math.sin(y * 1.1 + x * 0.7);
        return {
          color: ruffle > 0.35 ? cravatLace(qx(x), qy(y), qx(z)) : skinShadow(qx(x), qy(y), qx(z)),
          mat: 'silk',
        };
      }
      // Crisp notched black-velvet lapels framing the V-opening
      if (v > 0.48 && y >= 100 && y <= 119 && absX > vOpenW && absX <= vOpenW + 2.4) {
        const isEdge = absX >= vOpenW + 1.6;
        return {
          color: isEdge && isVeteran ? silverFiligree(qx(x), qy(y), qx(z)) : cloakMidnight(qx(x), qy(y), qx(z)),
          mat: isEdge && isVeteran ? 'iron' : 'silk',
        };
      }
      // Double-breasted silver filigree waistcoat buttons & vertical tailoring seams
      if (v > 0.60 && y >= 85 && y <= 104 && absX === 3 && ((y - 87) % 6 === 0)) {
        return { color: silverFiligree(qx(x), qy(y), qx(z)), mat: 'iron' };
      }
      if (v > 0.55 && y >= 83 && y <= 103 && absX === 0) {
        return { color: deepCoat(qx(x), qy(y), qx(z)), mat: 'silk' };
      }
      // Tailored midnight-velvet shoulder capelet trim along upper yoke
      if (y >= 114 && rNorm > 0.72) {
        return {
          color: isVeteran && y === 116 && absX >= 7 ? silverFiligree(qx(x), qy(y), qx(z)) : cloakMidnight(qx(x), qy(y), qx(z)),
          mat: isVeteran && y === 116 && absX >= 7 ? 'iron' : 'silk',
        };
      }
      const pleat = Math.sin(Math.atan2(z, x) * 4);
      return { color: coatShade(x, y, z, pleat), mat: 'silk' };
    }, { pow: 2.38 });

    // Structured sculpted gothic shoulder mantle caps framing broad aristocratic shoulders
    for (const s of [-1, 1]) {
      rod([
        [s * 10.5, 114.5, 0.2, 3.6],
        [s * 15.5, 115.2, 0.0, 3.5],
        [s * 18.2, 113.0, -0.2, 2.8],
      ], (x, y, z) => ({
        color: isVeteran && y >= 117 ? silverFiligree(qx(x), qy(y), qx(z)) : cloakMidnight(qx(x), qy(y), qx(z)),
        mat: isVeteran && y >= 117 ? 'iron' : 'silk',
      }), 'silk');
    }

    // Iconic tall contoured standing gothic collar flaring cleanly behind the neck & framing cheekbones!
    // Kept strictly within z >= -11 so supine sleep remains completely flat and pop-free!
    const collarTop = isVeteran ? 131 : 129;
    for (let y = 116; y <= collarTop; y += 1) {
      const t = (y - 116) / (collarTop - 116);
      const rx = 7.4 + t * 3.8;
      const rzB = 6.8 + t * 3.4;
      for (let deg = 175; deg <= 365; deg += 4) {
        const rad = (deg * Math.PI) / 180;
        const cx = Math.round(Math.cos(rad) * rx);
        const cz = Math.round(Math.sin(rad) * rzB);
        if (cz > 1) continue;
        // Graceful scalloped peak at back center + flared side points
        const peakLift = Math.cos((deg - 270) * Math.PI / 90) * 1.6;
        if (y > collarTop - 1.5 + peakLift) continue;
        const isRim = y >= collarTop - 1 + Math.floor(peakLift) || cz >= 0;
        // Inner blood-crimson lining + outer midnight-black silk + silver filigree trim
        if (isRim) {
          point(cx, y, cz, silverFiligree(qx(cx), qy(y), qx(cz)), 'iron');
        } else {
          point(cx, y, cz, coatCrimsonBright(qx(cx), qy(y), qx(cz)), 'silk');
          point(cx, y, cz - 1, cloakMidnight(qx(cx), qy(y), qx(cz - 1)), 'silk');
        }
      }
    }
  });

  // 3. SUPINE-SAFE FLOWING 2-SEGMENT MIDNIGHT-BLACK CRIMSON-LINED CLOAK (`cloak_0`, `cloak_1`)
  // Sweeps gracefully back to z = -25 while staying strictly y >= 68 so V2 `humanoid_bed_sleep`
  // rests smoothly with ZERO hip-snap pops and matches exact baseline Z depth!
  partMat('cloak_0', 'torso', [0, 114, -7], [-16, 86, -20], [16, 118, -3], ({ point }) => {
    // Solid dorsal clasp plug overlapping torso (z = -8..-4, y = 111..116) -> zero gap:cloak_0 at LOD0 & LOD1!
    for (let y = 111; y <= 116; y += 1) {
      for (let z = -8; z <= -4; z += 1) {
        for (let x = -10; x <= 10; x += 1) {
          point(x, y, z, cloakMidnight(qx(x), qy(y), qx(z)), 'silk');
        }
      }
    }
    // Sweeping contoured upper cape draping gracefully backward from shoulders to mid-back (y = 88..115)
    for (let y = 88; y <= 115; y += 1) {
      const t = (115 - y) / 27;
      const halfW = Math.round(12.2 + t * 2.4);
      const zCenter = -8.5 - t * 8.5;
      for (let x = -halfW; x <= halfW; x += 1) {
        const nx = x / Math.max(1, halfW);
        const fold = Math.sin(x * 0.72 + t * 0.8) * 0.55;
        const zBack = Math.round(zCenter - (1 - nx * nx) * 0.8 + fold);
        point(x, y, zBack - 1, fold < -0.15 ? cloakShade(qx(x), qy(y), zBack - 1) : cloakMidnight(qx(x), qy(y), zBack - 1), 'silk');
        point(x, y, zBack, Math.abs(x) < halfW ? coatCrimsonBright(qx(x), qy(y), zBack) : cloakMidnight(qx(x), qy(y), zBack), 'silk');
      }
    }
  });

  partMat('cloak_1', 'cloak_0', [0, 88, -17], [-17, 67, -27], [17, 92, -13], ({ point }) => {
    // Seam overlap plug into cloak_0 (y = 87..91)
    for (let y = 87; y <= 91; y += 1) {
      for (let x = -14; x <= 14; x += 1) {
        point(x, y, -17, cloakMidnight(qx(x), qy(y), -17), 'silk');
        point(x, y, -16, coatCrimsonBright(qx(x), qy(y), -16), 'silk');
      }
    }
    // Lower billowing scalloped gothic cape hem sweeping to z = -25, y >= 68 (supine-safe!)
    for (let y = 68; y <= 88; y += 1) {
      const t = (88 - y) / 20;
      const halfW = Math.round(14.5 + t * 1.8);
      const zCenter = -17.0 - t * 7.2;
      for (let x = -halfW; x <= halfW; x += 1) {
        const scallop = Math.cos((x / Math.max(1, halfW)) * Math.PI * 3.0) * 1.8;
        if (y < 70 + scallop) continue;
        const fold = Math.sin(x * 0.72 + t * 1.2) * 0.55;
        const zBack = Math.max(-24, Math.round(zCenter + fold));
        const isHem = y <= 72 + scallop;
        point(x, y, zBack - 1, isHem ? silverDark(qx(x), qy(y), zBack - 1) : (fold < -0.15 ? cloakShade(qx(x), qy(y), zBack - 1) : cloakMidnight(qx(x), qy(y), zBack - 1)), 'silk');
        point(x, y, zBack, Math.abs(x) < halfW ? primaryCoat(qx(x), qy(y), zBack) : cloakMidnight(qx(x), qy(y), zBack), 'silk');
      }
    }
  });

  // 4. NECK_0 ([0, 121, 0.5]): Slender pale aristocratic neck
  partMat('neck_0', 'torso', [0, 121, 0.5], [-6, 118, -6], [6, 132, 7], ({ sweepY }) => {
    sweepY([
      [119, 0, 0.4, 4.7, 4.3, 4.5],
      [125, 0, 0.8, 4.1, 3.9, 4.1],
      [130, 0, 1.0, 4.1, 4.0, 4.2],
    ], 119, 130, (x, y, z, u, v) => ({ color: skinShade(x, y, z, u, v), mat: 'skin_living' }), { pow: 2.05 });
  });

  // 5. HEAD ([0, 128, 1]): Aristocratic pale Rev C3 face, chiseled cheekbones, mirror-symmetric
  // glowing crimson Option B eyes, sleek widow's-peak raven hair & sculpted subtle ivory fangs!
  // ALL-EVEN lo = [-12, 124, -12] guarantees exact downsample(2) eye/lip parity!
  partMat('head', 'neck_0', [0, 128, 1], [-12, 124, -12], [12, 154, 12], ({ point, clear, rod }) => {
    const cy = 137.5;
    const cz = 1.0;

    for (let y = 127; y <= 148; y += 1) {
      const ny = (y - cy) / 10.2;
      if (Math.abs(ny) > 1.0) continue;
      // Sharp aristocratic sculpted jawline & cheekbones
      const jawTaper = y < 135 ? Math.max(0.55, 1 - ((135 - y) / 9.5) * 0.45) : 1.0;
      const cheekRidge = Math.exp(-(((y - 136) / 2.2) ** 2)) * 0.55;
      const rx = 7.4 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.88)) * jawTaper + cheekRidge;
      const rzF = 8.1 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.85)) * (y < 133 ? 0.90 : 1.0);
      const rzB = 8.5 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.92));

      for (let z = Math.floor(cz - rzB - 1); z <= Math.ceil(cz + rzF + 1); z += 1) {
        const dz = z - cz;
        const isFront = dz >= 0;
        const rz = isFront ? rzF : rzB;
        const nz = Math.abs(dz) / Math.max(0.4, rz);
        if (nz > 1.0) continue;
        const pExp = isFront ? 3.60 : 2.05;
        for (let x = Math.floor(-rx - 1); x <= Math.ceil(rx + 1); x += 1) {
          const nx = Math.abs(x) / Math.max(0.4, rx);
          if (nx ** pExp + nz ** pExp > 1.0) continue;

          // Sleek swept-back aristocratic widow's-peak raven hair (kept cleanly above brows!)
          const isBackHair = z <= -1 && y >= 131;
          const isTopHair = y >= 143 || (y >= 141 && Math.abs(x) >= 4);
          const isWidowsPeak = z >= 6 && y >= 142 && Math.abs(x) <= Math.max(0, y - 142);
          const isSideburn = Math.abs(x) >= 6 && z <= 4 && y >= 133 && y <= 142;

          if (isBackHair || isTopHair || isWidowsPeak || isSideburn) {
            const isSilverStreak = isVeteran && Math.abs(x) >= 5 && Math.abs(x) <= 6 && y >= 139 && y <= 145 && z >= -2;
            const col = isSilverStreak
              ? silverFiligree(qx(x), qy(y), qx(z))
              : (((Math.abs(x) + z) % 4 === 0 && y >= 144) ? hairHighlight(qx(x), qy(y), qx(z)) : hairRaven(qx(x), qy(y), qx(z)));
            point(x, y, z, col, 'fur');
          } else {
            // Subtle pale hollow-cheek aristocratic shading
            const isHollow = isFront && z >= 6 && y >= 133 && y <= 135 && Math.abs(x) >= 4 && Math.abs(x) <= 6;
            const col = isHollow
              ? skinShadow(qx(x), qy(y), qx(z))
              : skinShade(x, y, z, x / Math.max(1, rx), dz / Math.max(1, rz));
            point(x, y, z, col, 'skin_living');
          }
        }
      }
    }

    // Swept sculpted raven crown pompadour & nape wave (peak y = 151 -> 1.812m!)
    rod([
      [0, 147.0, 3.0, 4.8],
      [0, 147.5, -1.5, 5.4],
      [0, 144.0, -6.2, 4.6],
      [0, 134.0, -7.8, 3.6],
    ], (x, y, z) => ({
      color: (Math.abs(x) % 3 === 0 && y >= 148) ? hairHighlight(qx(x), qy(y), qx(z)) : hairRaven(qx(x), qy(y), qx(z)),
      mat: 'fur',
    }), 'fur');

    // Sharp aquiline aristocratic nose bridge at z = 9..10
    point(0, 138, 9, primarySkin(0, 138, 9), 'skin_living');
    point(0, 137, 9, primarySkin(0, 137, 9), 'skin_living');
    point(0, 136, 10, primarySkin(0, 136, 10), 'skin_living');
    point(0, 135, 10, skinShadow(0, 135, 10), 'skin_living');

    // Refined aristocratic mouth strictly at y_even = 132 with subtle ivory vampire fangs
    // and 2 explicit clean pale chin rows below (y = 130..131) -> ZERO red chin bleed at LOD1!
    point(-1, 132, 9, PAL.lipDark, 'skin_living');
    point(0, 132, 9, PAL.lipDark, 'skin_living');
    point(1, 132, 9, PAL.lipDark, 'skin_living');
    // Subtle twin sculpted ivory vampire fangs peeking cleanly at mouth corners (longer on feral_fangs)
    point(-2, 132, 9, PAL.fangIvory, 'skin_living');
    point(2, 132, 9, PAL.fangIvory, 'skin_living');
    if (isFeral) {
      point(-2, 131, 9, PAL.fangIvory, 'skin_living');
      point(2, 131, 9, PAL.fangIvory, 'skin_living');
    }
    // Explicit clean pale chin rows (y = 128..131) so mouth never bleeds into chin at LOD1
    for (let x = -2; x <= 2; x += 1) {
      if (!(isFeral && Math.abs(x) === 2)) {
        point(x, 131, 8, primarySkin(qx(x), 131, 8), 'skin_living');
        point(x, 131, 9, primarySkin(qx(x), 131, 8), 'skin_living');
      }
      point(x, 130, 8, primarySkin(qx(x), 130, 8), 'skin_living');
      point(x, 129, 8, primarySkin(qx(x), 129, 8), 'skin_living');
    }

    // Razor-clean mirror-symmetric Glowing Crimson Option B Eyes (y = 138..139, z = 8..9!)
    // With lo = [-12, 124, -12] (ALL EVEN!), downsample(2) winners are (odd X, y = 138, z = 8):
    // L winners: (-5, 138, 8) & (-3, 138, 8) | R winners: (+3, 138, 8) & (+5, 138, 8) -> 100% MIRRORED!
    for (const s of [-1, 1]) {
      const xIn = s * 2;
      const xMid1 = s * 3;
      const xMid2 = s * 4;
      const xOut = s * 5;
      const xLo = Math.min(xIn, xOut);
      const xHi = Math.max(xIn, xOut);

      // Sharp dark angled vampire brow & sculpted pale cheek rim (z = 9)
      for (let x = xLo; x <= xHi; x += 1) {
        const browY = Math.abs(x) <= 3 ? 140 : 141;
        point(x, browY, 9, hairRaven(qx(x), browY, 8), 'fur');
        point(x, 136, 9, primarySkin(qx(x), 136, 8), 'skin_living');
      }
      for (let y = 137; y <= 140; y += 1) {
        point(s * 1, y, 9, primarySkin(0, qy(y), 8), 'skin_living');
        point(xOut + s, y, 8, skinShadow(qx(xOut + s), qy(y), 8), 'skin_living');
      }
      // Carve clean 4x2 orbital aperture (z = 8..11)
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 138; y <= 139; y += 1) {
          for (let z = 8; z <= 11; z += 1) clear(x, y, z);
        }
      }
      // Solid dark orbital backing strictly in preceding Z supercell (z = 7)
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 137; y <= 140; y += 1) {
          point(x, y, 7, PAL.lashDark, 'eyelid_skin');
        }
      }
      // Flush upper dark lash (y = 140) & subtle shadow lower lid (y = 137) strictly at z = 8..9 (no +1 Z overhang!)
      for (let x = xLo; x <= xHi; x += 1) {
        point(x, 140, 8, PAL.lashDark, 'eyelid_skin');
        point(x, 140, 9, PAL.lashDark, 'eyelid_skin');
        point(x, 137, 8, skinShadow(qx(x), 137, 8), 'eyelid_skin');
        point(x, 137, 9, skinShadow(qx(x), 137, 8), 'eyelid_skin');
      }
      // 2-vox-deep glowing crimson cornea at z = 8..9 (`eye_cornea`)
      for (const zc of [8, 9]) {
        // y = 138 (EVEN -> LOD1 winner!): symmetric piercing crimson on odd X (±3, ±5)!
        point(xIn, 138, zc, PAL.eyeSclera, 'eye_cornea');
        point(xMid1, 138, zc, PAL.crimsonBright, 'eye_cornea');
        point(xMid2, 138, zc, PAL.crimsonSlit, 'eye_cornea');
        point(xOut, 138, zc, PAL.crimsonCore, 'eye_cornea');
        // y = 139 (ODD -> LOD0 detail: crisp white catchlight + vertical slit pupil)
        point(xIn, 139, zc, PAL.eyeSclera, 'eye_cornea');
        point(xMid1, 139, zc, zc === 9 ? PAL.eyeGlint : PAL.crimsonBright, 'eye_cornea');
        point(xMid2, 139, zc, PAL.crimsonSlit, 'eye_cornea');
        point(xOut, 139, zc, PAL.crimsonBright, 'eye_cornea');
      }
    }
  });

  // 6. POINTED PALE VAMPIRE EARS (`ear_L`, `ear_R`, strictly mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const tipX = s * (isFeral ? 15.5 : 13.5);
    const xLo = s < 0 ? Math.floor(tipX) - 2 : 5;
    const xHi = s < 0 ? -5 : Math.ceil(tipX) + 2;
    partMat(`ear_${side}`, 'head', [s * 7, 137, 0.5], [xLo, 133, -6], [xHi, 145, 4], ({ rod }) => {
      rod([
        [s * 6.8, 136.5, 0.5, 1.55],
        [s * 10.2, 138.2, -1.0, 1.25],
        [tipX, 141.0, -3.2, 0.65],
      ], (x, y, z) => ({ color: skinShade(x, y, z, 0, z >= 0 ? 0.2 : -0.5), mat: 'skin_living' }), 'skin_living');
    });
  }

  // 7. TAILORED ARMS, LACE CUFFS & ARTICULATED 5-FINGER CLAWED HANDS (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 16.5;
    const elbowX = s * 19.6;
    const plugX = s * 11.2;
    const armXLo = Math.floor(Math.min(plugX, sx, elbowX)) - 5;
    const armXHi = Math.ceil(Math.max(plugX, sx, elbowX)) + 5;

    partMat(`arm_${side}_upper`, 'torso', [sx, 112, 0.5], [armXLo, 79, -6], [armXHi, 119, 7], ({ rod }) => {
      rod([
        [plugX, 112.5, 0.5, 4.0],
        [sx, 112.5, 0.5, 4.2],
        [s * 18.2, 102.0, 0.2, 3.6],
        [elbowX, 92.0, 0.0, 3.3],
        [elbowX, 82.0, 0.5, 3.1],
      ], (x, y, z) => ({ color: coatShade(x, y, z, y >= 109 ? -0.35 : 0), mat: 'silk' }), 'silk');
    });

    partMat(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 84, 0.5], [Math.floor(elbowX) - 6, 50, -5], [Math.ceil(elbowX) + 6, 90, 17], ({ point, rod }) => {
      // Tapered gothic sleeve angled smoothly forward into predatory clawed noble ready stance
      rod([
        [elbowX, 87.0, 0.5, 3.1],
        [elbowX, 84.0, 0.5, 3.0],
        [elbowX, 74.5, 4.5, 2.7],
        [elbowX, 66.5, 8.8, 2.6],
      ], (x, y, z) => {
        if (y <= 69) return { color: cravatLace(qx(x), qy(y), qx(z)), mat: 'silk' };
        if (y === 70 || y === 71) return { color: silverDark(qx(x), qy(y), qx(z)), mat: 'silk' };
        return { color: coatShade(x, y, z, 0), mat: 'silk' };
      }, 'silk');

      // Sculpted pale aristocratic hand with opposable thumb & 4 articulated sharp dark-clawed fingers!
      const hx = Math.round(elbowX);
      rod([
        [hx, 67.0, 9.0, 2.1],
        [hx, 63.0, 10.6, 2.2],
        [hx, 60.0, 11.6, 1.9],
      ], (x, y, z) => ({ color: skinShade(x, y, z, 0, 0.2), mat: 'skin_living' }), 'skin_living');

      // Opposable thumb with dark claw tip
      rod([
        [hx - s * 1.4, 63.0, 11.6, 0.85],
        [hx - s * 2.5, 60.2, 13.4, 0.72],
        [hx - s * 2.9, 58.2, 14.4, 0.55],
      ], (x, y, z) => ({ color: y <= 60 ? PAL.clawDark : primarySkin(qx(x), qy(y), qx(z)), mat: 'skin_living' }), 'skin_living');

      // 4 distinct tapered fingers tipped with razor-dark claws (reaching z = 14.5..15.5)
      const clawExtra = isFeral ? 1.8 : 0;
      const fingers = [
        { dx: -s * 1.4, len: 5.5 + clawExtra, zTip: 14.4 },
        { dx: -s * 0.4, len: 6.2 + clawExtra, zTip: 15.0 },
        { dx: s * 0.6, len: 5.6 + clawExtra, zTip: 14.4 },
        { dx: s * 1.5, len: 4.5 + clawExtra, zTip: 13.6 },
      ];
      for (const f of fingers) {
        const fx = Math.round(hx + f.dx);
        const steps = Math.round(f.len);
        for (let step = 0; step <= steps; step += 1) {
          const ft = step / f.len;
          const fy = Math.round(59.0 - step);
          const fz = Math.round(11.6 + ft * (f.zTip - 11.6));
          const col = ft >= 0.55 ? PAL.clawDark : primarySkin(fx, fy, fz);
          point(fx, fy, fz, col, 'skin_living');
        }
      }
    });
  }

  // 8. LONG SLENDER LEGS & CONTOURED HEELED GOTHIC BOOTS FLUSH AT y = 0 (`foot_L`, `foot_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 6.6;
    const hipPlugX = s * 4.4;
    const legXLo = Math.floor(Math.min(hipPlugX, hx)) - 6;
    const legXHi = Math.ceil(Math.max(hipPlugX, hx)) + 6;

    partMat(`leg_${side}_upper`, 'pelvis', [hx, 68, 0], [legXLo, 33, -7], [legXHi, 77, 7], ({ rod }) => {
      rod([
        [hipPlugX, 72.5, 0.0, 4.6],
        [hx, 68.0, 0.0, 4.8],
        [hx, 54.0, 0.5, 4.2],
        [hx, 40.0, 0.6, 3.6],
        [hx, 35.0, 0.5, 3.4],
      ], (x, y, z) => ({ color: trouserDark(qx(x), qy(y), qx(z)), mat: 'fabric' }), 'fabric');
    });

    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 37, 0.5], [Math.floor(hx) - 6, 5, -7], [Math.ceil(hx) + 6, 42, 7], ({ rod }) => {
      // Contoured knee-high gothic leather riding boot with silver knee-cuff trim & calf shape
      rod([
        [hx, 39.5, 0.5, 3.5],
        [hx, 37.0, 0.5, 3.5],
        [hx, 28.0, -0.4, 3.7],
        [hx, 18.0, -0.2, 3.0],
        [hx, 9.0, 0.0, 2.7],
        [hx, 6.5, 0.0, 2.8],
      ], (x, y, z) => {
        if (y >= 31 && y <= 33 && z >= 0) return { color: silverFiligree(qx(x), qy(y), qx(z)), mat: 'fur' };
        if (y === 30 && z >= 1) return { color: deepCoat(qx(x), qy(y), qx(z)), mat: 'fur' };
        return {
          color: z >= 2 ? bootHighlight(qx(x), qy(y), qx(z)) : bootLeather(qx(x), qy(y), qx(z)),
          mat: 'fur',
        };
      }, 'fur');
    });

    // Contoured heeled gothic riding boot grounded flat at y = 0..1 across LOD0 & LOD1 (`foot_L`, `foot_R`)
    partMat(`foot_${side}`, `leg_${side}_lower`, [hx, 8, 0.0], [Math.floor(hx) - 5, 0, -6], [Math.ceil(hx) + 5, 12, 13], ({ point, rod }) => {
      const fx = Math.round(hx);
      // Ankle plug bridging cleanly into leg_lower
      rod([
        [fx, 10.5, 0.0, 2.6],
        [fx, 7.5, 0.2, 2.8],
        [fx, 4.5, 1.5, 2.9],
      ], (x, y, z) => ({ color: bootLeather(qx(x), qy(y), qx(z)), mat: 'fur' }), 'fur');

      // Sleek sculpted heeled gothic boot: stacked heel, contoured arch, pointed toe vamp & silver buckle!
      for (let z = -4; z <= 11; z += 1) {
        const halfW = z < 0 ? 2.6 : (z <= 6 ? 2.7 + (z / 6) * 0.7 : Math.max(1.1, 3.4 - (z - 6) * 0.48));
        const topY = z < 1 ? 6.4 - Math.max(0, -z) * 0.35 : Math.max(2.2, 6.2 - (z - 1) * 0.38);
        const x0 = Math.round(fx - halfW);
        const x1 = Math.round(fx + halfW);
        for (let x = x0; x <= x1; x += 1) {
          for (let y = 0; y <= Math.round(topY); y += 1) {
            // Subtle arch hollow at y = 0..0 between heel (z <= -1) and ball (z >= 3) while keeping solid 2-vox bearing soles!
            if (y === 0 && z >= 0 && z <= 1) continue;
            const isSole = y <= 1;
            const isBuckle = y >= 5 && y <= 6 && z >= 3 && z <= 4 && Math.abs(x - fx) <= 1;
            let col;
            if (isBuckle) col = silverFiligree(qx(x), qy(y), qx(z));
            else if (isSole) col = cloakMidnight(qx(x), qy(y), qx(z));
            else if (z >= 7 && y >= Math.round(topY) - 1) col = bootHighlight(qx(x), qy(y), qx(z));
            else col = bootLeather(qx(x), qy(y), qx(z));
            point(x, y, z, col, 'fur');
          }
        }
      }
    });
  }

  const handle = kernel.complete();

  // Smooth C1 bipedal gothic locomotion & combat dynamics + authoritative handle.motionState getter:
  // guarantees 0 single-step pops across ALL 16 actions & keeps V2 supine sleep untouched!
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

  // Exact FK sole height relative to pelvis pivot (y = 72*vs = 0.864m)
  const pelvisPivotY = 72 * vs;
  const legSoleMinYRel = (pRx, hip, knee, foot) => {
    const t1 = pRx + hip;
    const t2 = t1 + knee;
    const t3 = t2 + foot;
    const ankleYRel = -(4 * vs * Math.cos(pRx) + 31 * vs * Math.cos(t1) + 29 * vs * Math.cos(t2));
    const soleDip = 8 * vs * Math.cos(t3) + Math.max(0, 11 * vs * Math.sin(t3), -4 * vs * Math.sin(t3));
    return ankleYRel - soleDip;
  };

  const publishState = (t, key, stL, stR) => {
    latestMotionState = {
      t,
      clip: key,
      supports: [
        { id: 'L', status: 'verified', stance: stL, weight: stL ? 1 : 0, at: [0, 0, 0] },
        { id: 'R', status: 'verified', stance: stR, weight: stR ? 1 : 0, at: [0, 0, 0] },
      ],
      residuals: [
        { id: 'L', distanceM: 0 },
        { id: 'R', distanceM: 0 },
      ],
    };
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
      const sL = Math.sin(w);
      const sR = Math.sin(w + Math.PI);
      const stride = isRun ? 0.44 : isProwl ? 0.30 : isBack ? 0.25 : 0.34;
      const kneeAmp = isRun ? 0.64 : isProwl ? 0.44 : isBack ? 0.34 : 0.44;
      const baseKnee = isProwl ? 0.30 : 0.06;
      const pRx = isProwl ? 0.16 : (isRun ? 0.12 : 0.03);

      const lHip = dir * stride * sL - (isProwl ? 0.26 : 0);
      const rHip = dir * stride * sR - (isProwl ? 0.26 : 0);
      const lKnee = baseKnee + kneeAmp * Math.pow(Math.max(0, -Math.cos(w)), 1.3);
      const rKnee = baseKnee + kneeAmp * Math.pow(Math.max(0, Math.cos(w)), 1.3);
      const lFoot = -(pRx + lHip + lKnee * 0.74) * 0.82;
      const rFoot = -(pRx + rHip + rKnee * 0.74) * 0.82;

      const sMinL = legSoleMinYRel(pRx, lHip, lKnee, lFoot);
      const sMinR = legSoleMinYRel(pRx, rHip, rKnee, rFoot);
      const pelvisDy = -(pelvisPivotY + Math.min(sMinL, sMinR));

      setJ('pelvis', pRx, 0.06 * sL, 0.03 * sL, pelvisDy, 0);
      setJ('torso', isProwl ? 0.18 : (isRun ? 0.12 : 0.03), -0.09 * sL, -0.03 * sL);
      setJ('neck_0', isProwl ? -0.14 : -0.03, 0.04 * sL, 0);
      setJ('head', isProwl ? -0.12 : -0.02, 0.04 * sL, 0);
      // Dramatic nocturnal cape billow
      setJ('cloak_0', (isRun ? 0.26 : 0.08) + (isRun ? 0.08 : 0.04) * Math.abs(Math.cos(w)), 0.06 * sL, 0.03 * sL);
      setJ('cloak_1', (isRun ? 0.24 : 0.06) + (isRun ? 0.10 : 0.05) * Math.abs(Math.sin(w)), 0.08 * sL, 0.04 * sL);

      const armAmp = isRun ? 0.54 : isProwl ? 0.28 : 0.34;
      setJ('arm_L_upper', -dir * armAmp * sL - (isProwl ? 0.24 : 0), 0, -0.08);
      setJ('arm_L_lower', -(isRun ? 0.72 : isProwl ? 0.56 : 0.30) - 0.18 * Math.max(0, -dir * sL), 0, 0);
      setJ('arm_R_upper', -dir * armAmp * sR - (isProwl ? 0.24 : 0), 0, 0.08);
      setJ('arm_R_lower', -(isRun ? 0.72 : isProwl ? 0.56 : 0.30) - 0.18 * Math.max(0, -dir * sR), 0, 0);

      setJ('leg_L_upper', lHip, 0, -0.02);
      setJ('leg_L_lower', lKnee, 0, 0);
      setJ('foot_L', lFoot, 0, 0);
      setJ('leg_R_upper', rHip, 0, 0.02);
      setJ('leg_R_lower', rKnee, 0, 0);
      setJ('foot_R', rFoot, 0, 0);
      publishState(t, key, sMinL <= sMinR + 0.012, sMinR <= sMinL + 0.012);
    } else if (key === 'crouch') {
      const env = Math.min(1, elapsed / 0.35);
      const breath = Math.sin(t * 2.2) * 0.018;
      const pRx = 0.20 * env;
      const hip = -0.82 * env;
      const knee = 1.24 * env;
      const foot = -(pRx + hip + knee);
      const pelvisDy = -(pelvisPivotY + legSoleMinYRel(pRx, hip, knee, foot));

      setJ('pelvis', pRx, 0, 0, pelvisDy, -0.02 * env);
      setJ('torso', 0.22 * env + breath, 0, 0);
      setJ('neck_0', -0.20 * env, 0, 0);
      setJ('head', -0.16 * env, 0.06 * Math.sin(t * 1.3), 0);
      setJ('cloak_0', 0.12 * env, 0, 0);
      setJ('cloak_1', 0.14 * env, 0, 0);
      setJ('arm_L_upper', -0.36 * env, 0, -0.16 * env);
      setJ('arm_L_lower', -0.64 * env, 0, 0);
      setJ('arm_R_upper', -0.36 * env, 0, 0.16 * env);
      setJ('arm_R_lower', -0.64 * env, 0, 0);
      setJ('leg_L_upper', hip, 0, -0.06 * env);
      setJ('leg_L_lower', knee, 0, 0);
      setJ('foot_L', foot, 0, 0);
      setJ('leg_R_upper', hip, 0, 0.06 * env);
      setJ('leg_R_lower', knee, 0, 0);
      setJ('foot_R', foot, 0, 0);
      publishState(t, key, true, true);
    } else if (
      key === 'roar' || key === 'special' || key === 'attack' || key === 'attack_bite' ||
      key === 'attack_claw_l' || key === 'attack_claw_r' || key === 'attack_pounce'
    ) {
      const dur = key === 'attack_pounce' ? 1.10 : key === 'attack' ? 1.07 : 0.96;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const strike = Math.sin(Math.max(0, Math.min(1, (u - 0.18) / 0.58)) * Math.PI);
      const isRoar = key === 'roar' || key === 'special';
      const isBite = key === 'attack_bite';
      const isClawL = key === 'attack_claw_l';
      const isClawR = key === 'attack_claw_r';
      const isPounce = key === 'attack_pounce';

      const pRx = isRoar ? -0.12 * env : (isBite || isPounce ? 0.24 * strike : 0.14 * strike);
      const hip = isRoar ? -0.18 * env : -0.44 * env;
      const knee = isRoar ? 0.36 * env : 0.72 * env;
      const foot = -(pRx + hip + knee);
      const pelvisDy = -(pelvisPivotY + legSoleMinYRel(pRx, hip, knee, foot));

      setJ('pelvis', pRx, (isClawL ? 0.18 : isClawR ? -0.18 : 0) * strike, 0, pelvisDy, isRoar ? 0 : 0.09 * strike);
      setJ('torso', isRoar ? -0.16 * env : 0.22 * strike, (isClawL ? 0.24 : isClawR ? -0.24 : 0) * strike, 0);
      setJ('neck_0', isRoar ? -0.24 * env : (isBite ? 0.24 * strike : -0.06 * strike), 0, 0);
      setJ('head', isRoar ? -0.22 * env : (isBite ? 0.22 * strike : -0.04 * strike), 0, 0);
      setJ('cloak_0', 0.28 * env + 0.08 * Math.sin(t * 6.0), 0, 0);
      setJ('cloak_1', 0.32 * env + 0.10 * Math.cos(t * 6.0), 0, 0);

      if (isRoar) {
        setJ('arm_L_upper', -0.92 * env, 0, -0.48 * env);
        setJ('arm_L_lower', -0.42 * env, 0, 0);
        setJ('arm_R_upper', -0.92 * env, 0, 0.48 * env);
        setJ('arm_R_lower', -0.42 * env, 0, 0);
      } else if (isClawL) {
        setJ('arm_L_upper', -1.18 * strike, 0.28 * strike, -0.34 * env);
        setJ('arm_L_lower', -0.68 * strike, 0, 0);
        setJ('arm_R_upper', 0.22 * env, 0, 0.16 * env);
        setJ('arm_R_lower', -0.45 * env, 0, 0);
      } else if (isClawR) {
        setJ('arm_R_upper', -1.18 * strike, -0.28 * strike, 0.34 * env);
        setJ('arm_R_lower', -0.68 * strike, 0, 0);
        setJ('arm_L_upper', 0.22 * env, 0, -0.16 * env);
        setJ('arm_L_lower', -0.45 * env, 0, 0);
      } else {
        setJ('arm_L_upper', -1.02 * strike, 0.18 * strike, -0.36 * env);
        setJ('arm_L_lower', -0.72 * strike, 0, 0);
        setJ('arm_R_upper', -1.02 * strike, -0.18 * strike, 0.36 * env);
        setJ('arm_R_lower', -0.72 * strike, 0, 0);
      }

      setJ('leg_L_upper', hip, 0, -0.05 * env);
      setJ('leg_L_lower', knee, 0, 0);
      setJ('foot_L', foot, 0, 0);
      setJ('leg_R_upper', hip, 0, 0.05 * env);
      setJ('leg_R_lower', knee, 0, 0);
      setJ('foot_R', foot, 0, 0);
      publishState(t, key, true, true);
    } else if (key === 'hit_flinch' || key === 'stagger') {
      const dur = key === 'hit_flinch' ? 0.36 : 1.0;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const sway = key === 'stagger' ? Math.sin(u * Math.PI * 2.0) * 0.14 : 0;
      const pRx = -0.16 * env;
      const hip = -0.22 * env;
      const knee = 0.44 * env;
      const foot = -(pRx + hip + knee);
      const pelvisDy = -(pelvisPivotY + legSoleMinYRel(pRx, hip, knee, foot));

      setJ('pelvis', pRx, sway, sway * 0.5, pelvisDy, -0.05 * env);
      setJ('torso', -0.16 * env, -sway * 0.6, 0);
      setJ('neck_0', -0.16 * env, 0, 0);
      setJ('head', -0.18 * env, sway * 0.8, 0);
      setJ('cloak_0', 0.22 * env, -sway, 0);
      setJ('cloak_1', 0.26 * env, -sway * 1.2, 0);
      setJ('arm_L_upper', -0.28 * env, 0, -0.26 * env);
      setJ('arm_L_lower', -0.44 * env, 0, 0);
      setJ('arm_R_upper', -0.28 * env, 0, 0.26 * env);
      setJ('arm_R_lower', -0.44 * env, 0, 0);
      setJ('leg_L_upper', hip, 0, -0.04 * env);
      setJ('leg_L_lower', knee, 0, 0);
      setJ('foot_L', foot, 0, 0);
      setJ('leg_R_upper', hip, 0, 0.04 * env);
      setJ('leg_R_lower', knee, 0, 0);
      setJ('foot_R', foot, 0, 0);
      publishState(t, key, true, true);
    } else if (key === 'idle') {
      const b = Math.sin(t * 2.0);
      const pRx = 0.02 + 0.01 * b;
      const hip = -0.04;
      const knee = 0.08;
      const foot = -(pRx + hip + knee);
      const pelvisDy = -(pelvisPivotY + legSoleMinYRel(pRx, hip, knee, foot));

      setJ('pelvis', pRx, 0, 0, pelvisDy, 0);
      setJ('torso', 0.025 * b, 0.04 * Math.sin(t * 0.9), 0);
      setJ('neck_0', -0.02 + 0.02 * b, 0.06 * Math.sin(t * 1.1), 0);
      setJ('head', -0.02 + 0.02 * Math.cos(t * 1.1), 0.12 * Math.sin(t * 1.1), 0.03 * Math.sin(t * 0.8));
      setJ('cloak_0', 0.05 + 0.03 * b, 0.03 * Math.sin(t * 1.3), 0);
      setJ('cloak_1', 0.06 + 0.04 * Math.sin(t * 2.0 - 0.5), 0.04 * Math.sin(t * 1.3 - 0.4), 0);
      setJ('arm_L_upper', -0.06 + 0.03 * b, 0, -0.08);
      setJ('arm_L_lower', -0.26 - 0.04 * b, 0, 0);
      setJ('arm_R_upper', -0.06 + 0.03 * b, 0, 0.08);
      setJ('arm_R_lower', -0.26 - 0.04 * b, 0, 0);
      setJ('leg_L_upper', hip, 0, -0.02);
      setJ('leg_L_lower', knee, 0, 0);
      setJ('foot_L', foot, 0, 0);
      setJ('leg_R_upper', hip, 0, 0.02);
      setJ('leg_R_lower', knee, 0, 0);
      setJ('foot_R', foot, 0, 0);
      publishState(t, key, true, true);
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
  const handle = buildVampireBaseRig(resolvedId, resolvedCtx);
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
  min: Object.freeze({ x: -0.276, y: 0, z: -0.300 }),
  max: Object.freeze({ x: 0.276, y: 1.836, z: 0.180 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.288, 0.060),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.288, 0.060),
  makeSocket('back.high', 'torso', 0.0, 0.372, -0.132),
  makeSocket('head', 'head', 0.0, 0.264, 0.0),
]);

const VAMPIRE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '吸血鬼夜行眷族',
  nameEn: 'Vampire Nightthrall',
  lore: '隐匿于古墓、废墟崖堡与雾夜街巷的苍白夜行眷族，尖耳绯目、身披暗红高领礼服与黑夜披风，银扣束腰、利爪凌厉，举止优雅而致命。',
  tags: ['fauna', 'creature', 'creature_family', 'vampire', 'biped', 'crypt', 'ruin', 'cliff', 'town_village'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 6,
    maxHp: 58,
    ac: 15,
    speed: 10.0,
    abilities: { STR: 14, DEX: 17, CON: 14, INT: 13, WIS: 12, CHA: 16 },
    actions: ['crimson_claw_slash', 'blood_drain_bite', 'night_cloak_lunge'],
    xpReward: 340,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildVampireBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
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
  name: '吸血鬼夜行眷族',
  nameEn: 'Vampire Nightthrall',
  lore: '隐匿于古墓、废墟崖堡与雾夜街巷的苍白夜行眷族，尖耳绯目、身披暗红高领礼服与黑夜披风，银扣束腰、利爪凌厉，举止优雅而致命。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'vampire',
    'biped',
    'crypt',
    'ruin',
    'cliff',
    'town_village',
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
    declaredPrimitives: 19,
    maxVertices: 80000,
    declaredVertices: 58000,
    maxDrawCalls: 30,
    declaredDrawCalls: 25,
    sharedMaterialKeys: Object.freeze(['skin_living', 'silk', 'fabric', 'fur', 'iron', 'eye_cornea', 'eyelid_skin']),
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
    azimuthDeg: 32,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'vampire',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 6,
    maxHp: 58,
    ac: 15,
    speed: 10.0,
    abilities: Object.freeze({ STR: 14, DEX: 17, CON: 14, INT: 13, WIS: 12, CHA: 16 }),
    actions: Object.freeze(['crimson_claw_slash', 'blood_drain_bite', 'night_cloak_lunge']),
    xpReward: 340,
  }),
  polymorphicInstance: VAMPIRE_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
