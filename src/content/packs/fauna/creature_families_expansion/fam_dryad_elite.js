/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_dryad_elite.js
 * Session 5 Phase 4 (Wave P4F04 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_dryad_elite` (pack_fauna_creature_families_expansion).
 *
 * Regal Mother-Tree Sanctum Elder Dryad (`母树圣守树精灵` / `Mother-Tree Sanctum Dryad Elite`,
 * 12mm fine micro-voxel grid):
 * - Towering ancient grove guardian (`deep_forest` / `grove` / `river`): warm ivory-birch
 *   sapwood skin with Skill 22 Rev C3 dual-exponent facial planes, 2-vox-deep symmetric
 *   Option B luminous emerald-amber eyes surviving LOD1 pooling identically on L & R,
 *   crisp 1-vox rose lips with clean birch chin below, swept pointed sylvan ears, and a
 *   soaring woven living-heartwood antler & wild-blossom circlet crown.
 * - Dorsal-hugging 2-segment wavy vine hair (`hair_0`, `hair_1`, strictly `z >= -10` vox
 *   for 0-pop V2 supine sleep), helical `atan2` heartwood-and-petal royal gown with a
 *   fluorescent emerald heartwood core sigil at the sternum, organic rose-vine shoulder
 *   garlands, cascading 2-segment luminous spirit-dew botanical veil train (`tail_0`, `tail_1`),
 *   tapered birch arms with articulated 5-finger hands, and 2-vox grounded root-woven feet
 *   (`foot_L`, `foot_R`, strictly flush at y = 0, `0 matte_voxel` ID 29, `<= 36` drawCalls).
 * - Strictly mirrored `L = -X, R = +X`, canonical humanoid `motionFit` anchors (`muzzle`,
 *   `snout`, `back`, `seat`, `hand_r`, `hand_l`), and smooth analytic-FK post-driver motion
 *   achieving 0 single-step pops across all 15 actions.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'botanical_treant_mandrake',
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
      lashHex: '#1f361c',
      eyelidHex: '#526e45',
    },
    mouth: {
      bone: 'head',
      lipHex: '#c67378',
      backingHex: '#38221e',
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: '#58f0a4',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot sits at [0, 155, 1] in 12mm grid; symmetric 2-vox-deep Option B luminous emerald-amber
// eyes sit at x = [-5..-2] / [2..5], y = 164..165 (bone-local +9..+10 vox = +0.108..+0.132m),
// z = 8..9 (bone-local +7..+8 vox = +0.084..+0.096m).
export const EYE_SOCKETS = Object.freeze([
  {
    side: 'L',
    bone: 'head',
    bounds: {
      min: [-0.06, 0.108, 0.084],
      max: [-0.012, 0.132, 0.108],
    },
    center: [-0.036, 0.12, 0.096],
    facing: [0, 0, 1],
    voxelSize: 0.012,
    pupilShape: 'Round',
    irisHex: '#3be096',
    eyelidHex: '#526e45',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  },
  {
    side: 'R',
    bone: 'head',
    bounds: {
      min: [0.012, 0.108, 0.084],
      max: [0.06, 0.132, 0.108],
    },
    center: [0.036, 0.12, 0.096],
    facing: [0, 0, 1],
    voxelSize: 0.012,
    pupilShape: 'Round',
    irisHex: '#3be096',
    eyelidHex: '#526e45',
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

export const ASSET_ID = 'cfam_dryad_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.012;

const RANKS = Object.freeze(['elite', 'sanctum_keeper', 'elder_dryad']);
const FORMS = Object.freeze(['base', 'blossom_antlers']);
const COATS = Object.freeze([null, 'autumn_amber', 'river_moss']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'dryad',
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
        familyId: 'dryad',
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
  familyId: 'dryad',
  speciesId: 'dryad',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'dryad',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

// Strictly whitelisted from CreatureActions.actionNames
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

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.24,
  sway: 0.038,
  lateral: 0.018,
  counter: 0.072,
  tailLag: 0.44,
  crestLag: 0.22,
  breathHz: 0.38,
  breath: 0.008,
  curiosity: 0.24,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.36,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  emergentActions: Object.freeze(['doze', 'groom']),
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.3, moodTint: 'emerald_dew' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Root-woven dryad foot pivots sit at [±8, 9, 0] in 12mm grid; 2-vox soles rest strictly flush at y = 0 (-9 vox).
// Head pivot sits at [0, 155, 1]; dryad face front sits at [0, 162, 11] -> local [0, 7, 10] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -9 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -9 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 7 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 7 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 22 * VOXEL_SIZE, -8 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -4 * VOXEL_SIZE, -2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -28 * VOXEL_SIZE, 6 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -28 * VOXEL_SIZE, 6 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.3,
  moodTint: 'emerald_dew',
});

export const INTELLIGENCE_TIER = 'High';

export const EMERGENT_PRIMITIVES = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

const ORAL_META = Object.freeze({
  back: 5,
  tip: 11,
  lipY: 159,
  throat: 0x3b2a22,
  palate: 0x8f5b52,
  tongue: 0xc27a74,
  gum: 0x7d4c45,
  teeth: 0xf4efe4,
  baleen: false,
});

// Generous physiological humanoid joint limits with explicit bend radii so ContactSolve / V2 postures never clip
const DRYAD_ELITE_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.32, 0.34], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.42 }),
  torso: jointLimits('torso', false, { rx: [-0.30, 0.36], ry: [-0.42, 0.42], rz: [-0.24, 0.24], bend: 0.44 }),
  neck_0: jointLimits('neck', false, { rx: [-0.42, 0.44], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.54 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.44], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.58 }),
  hair_0: jointLimits('tail', false, { rx: [-0.16, 0.44], ry: [-0.26, 0.26], rz: [-0.20, 0.20], bend: 0.44 }),
  hair_1: jointLimits('tail', false, { rx: [-0.20, 0.48], ry: [-0.30, 0.30], rz: [-0.22, 0.22], bend: 0.48 }),
  tail_0: jointLimits('tail', false, { rx: [-0.22, 0.32], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.36 }),
  tail_1: jointLimits('tail', false, { rx: [-0.24, 0.36], ry: [-0.34, 0.34], rz: [-0.20, 0.20], bend: 0.40 }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.52, 1.05], ry: [-0.55, 0.55], rz: [-0.82, 0.36] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.52, 1.05], ry: [-0.55, 0.55], rz: [-0.36, 0.82] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.52, 0], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.52, 0], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  leg_L_upper: jointLimits('hip', false, { rx: [-1.22, 1.15], ry: [-0.28, 0.28], rz: [-0.28, 0.20] }),
  leg_R_upper: jointLimits('hip', false, { rx: [-1.22, 1.15], ry: [-0.28, 0.28], rz: [-0.20, 0.28] }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 1.56], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 1.56], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  foot_L: jointLimits('ankle', false, { rx: [-0.88, 0.88], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  foot_R: jointLimits('ankle', false, { rx: [-0.88, 0.88], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
});

// Rich directional botanical, heartwood & warm birch-sapwood color shaders (always paired with explicit semantic keys!)
const skinBirch = paint('plaster', 0xe4e0ce);
const skinBirchWarm = paint('plaster', 0xd5ceb7);
const skinBirchShade = paint('timber', 0xbab197);
const skinCheekBlush = paint('plaster', 0xe5c3be);
const heartwoodDark = paint('timber', 0x4b3322);
const heartwoodWarm = paint('timber', 0x6f4b32);
const heartwoodGold = paint('timber', 0x9b713d);
const rootBark = paint('timber', 0x3f2c1e);
const vineStem = paint('timber', 0x2e5427);
const leafDeep = paint('fur', 0x1e5c2c);
const leafEmerald = paint('fur', 0x2d8642);
const leafBright = paint('fur', 0x54b55b);
const leafAutumn = paint('fur', 0xc75e25);
const leafAutumnBright = paint('fur', 0xe69535);
const leafRiver = paint('fur', 0x16786b);
const leafRiverBright = paint('fur', 0x35a894);
const petalCrimson = paint('silk', 0xd94b6b);
const petalBlush = paint('silk', 0xf3a6bd);
const petalIvory = paint('silk', 0xfaf2e0);
const petalGoldSilk = paint('silk', 0xf3cb6a);

const PAL = Object.freeze({
  // Luminous emerald-amber eyes & heartwood core sigil
  emeraldIris: 0x26d18a,
  emeraldBright: 0x7ef7c5,
  amberAccent: 0xf4cf64,
  emeraldPupil: 0x071d14,
  eyeSclera: 0xeef8f2,
  eyeGlint: 0xffffff,
  browVine: 0x1f361c,
  lipRose: 0xc9787d,
  lipShade: 0xa85f66,
  earConcha: 0xdcb8ac,
  coreGlow: 0x6ef7bd,
  coreBright: 0x2ef09c,
  dewAqua: 0x6cece0,
  dewPale: 0xd8fff3,
  goldStamen: 0xf6d565,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'dryad', rank, specialty: null, form, regional };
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

function buildDryadEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = normalizeLook(ctx.look);
  const isElder = look.rank === 'elder_dryad';
  const isSanctum = look.rank === 'sanctum_keeper';
  const isBlossomAntlers = look.form === 'blossom_antlers';
  const extraBlossoms = isBlossomAntlers || isElder;
  const isAutumn = look.regional === 'autumn_amber';
  const isRiver = look.regional === 'river_moss';

  const primaryLeaf = isAutumn ? leafAutumn : isRiver ? leafRiver : leafEmerald;
  const brightLeaf = isAutumn ? leafAutumnBright : isRiver ? leafRiverBright : leafBright;
  const deepLeaf = isAutumn ? heartwoodWarm : leafDeep;
  const primaryPetal = isAutumn ? petalGoldSilk : petalBlush;
  const accentPetal = isAutumn ? petalCrimson : petalCrimson;

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: ORAL_META,
    limits: DRYAD_ELITE_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  // Canonical root bone initialization BEFORE any custom partMat bone
  sculptor(kernel);

  // Strict explicit-material bone sculptor (guarantees 0 matte_voxel ID 29 across every bone!)
  const partMat = (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    kernel.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'skin_living') => {
        if (color == null) return;
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
        g.set(ix, iy, iz, color, matKey);
      };
      const clear = (x, y, z) => {
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
        g.clear(ix, iy, iz);
      };
      const fillEllipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, p = 2.0) => {
        const x0 = Math.floor(cx - rx - 1);
        const x1 = Math.ceil(cx + rx + 1);
        const y0 = Math.floor(cy - ry - 1);
        const y1 = Math.ceil(cy + ry + 1);
        const z0 = Math.floor(cz - rz - 1);
        const z1 = Math.ceil(cz + rz + 1);
        for (let y = y0; y <= y1; y += 1) {
          const ny = Math.abs(y - cy) / Math.max(0.4, ry);
          if (ny > 1.0) continue;
          for (let z = z0; z <= z1; z += 1) {
            const nz = Math.abs(z - cz) / Math.max(0.4, rz);
            if (nz > 1.0) continue;
            for (let x = x0; x <= x1; x += 1) {
              const nx = Math.abs(x - cx) / Math.max(0.4, rx);
              if (nx ** p + ny ** p + nz ** p > 1.0) continue;
              const res = shadeFn(x, y, z, (x - cx) / rx, (y - cy) / ry, (z - cz) / rz);
              if (!res) continue;
              if (typeof res === 'object') point(x, y, z, res.color, res.mat);
              else point(x, y, z, res, 'skin_living');
            }
          }
        }
      };
      const sweepY = (stations, yMin, yMax, shadeFn, opts = {}) => {
        const pExp = opts.pow ?? 2.15;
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
              else point(x, y, z, res, 'skin_living');
            }
          }
        }
      };
      const branchRod = (pts, colorOrFn, matKey = 'timber') => {
        const col = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
        for (let i = 0; i < pts.length - 1; i += 1) {
          const [x0, y0, z0, r0] = pts[i];
          const [x1, y1, z1, r1] = pts[i + 1];
          const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.4));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            const ri = Math.ceil(r);
            for (let y = Math.round(cy) - ri; y <= Math.round(cy) + ri; y += 1) {
              for (let z = Math.round(cz) - ri; z <= Math.round(cz) + ri; z += 1) {
                for (let x = Math.round(cx) - ri; x <= Math.round(cx) + ri; x += 1) {
                  if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r * r + 0.18) {
                    const v = col(x, y, z);
                    if (v == null) continue;
                    if (typeof v === 'object') point(x, y, z, v.color, v.mat);
                    else point(x, y, z, v, matKey);
                  }
                }
              }
            }
          }
        }
      };
      draw({ point, clear, fillEllipsoid, sweepY, branchRod });
    });
  };

  const birchSkinShade = (x, y, z, u = 0, v = 0) => {
    const qx = x & ~1;
    const qy = y & ~3;
    const qz = z & ~1;
    const wave = Math.sin(qy * 0.18 + Math.atan2(qz, qx) * 2.0);
    if (v < -0.55) return { color: skinBirchShade(qx, qy, qz), mat: 'skin_living' };
    if (wave > 0.72 && Math.abs(u) > 0.32) return { color: skinBirchWarm(qx, qy, qz), mat: 'skin_living' };
    return { color: skinBirch(qx, qy, qz), mat: 'skin_living' };
  };

  const leafShading = (x, y, z, bias = 0) => {
    const qx = x & ~1;
    const qy = y & ~3;
    const qz = z & ~1;
    const wave = Math.sin(qx * 0.42 + qy * 0.25 + qz * 0.35) + bias * 0.45;
    if (wave > 0.55) return { color: brightLeaf(qx, qy, qz), mat: 'foliage' };
    if (wave < -0.45) return { color: deepLeaf(qx, qy, qz), mat: 'foliage' };
    return { color: primaryLeaf(qx, qy, qz), mat: 'foliage' };
  };

  const silkShade = (fn, x, y, z) => fn(x & ~1, y & ~3, z & ~1);
  const woodShade = (fn, x, y, z) => fn(x & ~1, y & ~3, z & ~1);

  const paintBlossom = (point, cx, cy, cz, matKey = 'silk', rose = true) => {
    const cCol = rose ? accentPetal(cx, cy, cz) : PAL.goldStamen;
    const pCol = rose ? primaryPetal(cx, cy, cz) : petalIvory(cx, cy, cz);
    point(cx, cy, cz, cCol, matKey);
    point(cx + 1, cy, cz, pCol, matKey);
    point(cx - 1, cy, cz, pCol, matKey);
    point(cx, cy + 1, cz, pCol, matKey);
    point(cx, cy - 1, cz, pCol, matKey);
    point(cx, cy, cz + 1, pCol, matKey);
  };

  // 1. PELVIS ([0, 88, 0]): Regal hips, braided heartwood sash & helical bark-and-petal royal gown
  // Materials: foliage, silk (2 drawCalls)
  partMat('pelvis', 'root', [0, 88, 0], [-20, 36, -18], [20, 102, 18], ({ point, sweepY }) => {
    // Solid inner structural hip & upper-skirt core (y = 64..100) — cuts internal back-face verts cleanly!
    sweepY([
      [64, 0, 0, 14.2, 10.6, 11.4],
      [74, 0, 0, 12.6, 9.2, 10.0],
      [84, 0, 0, 11.6, 7.6, 8.6],
      [92, 0, 0, 10.2, 7.0, 7.6],
      [100, 0, 0, 9.0, 6.4, 6.8],
    ], 64, 100, (x, y, z) => {
      const angle = Math.atan2(z, x);
      const helixRib = Math.sin(y * 0.24 + angle * 3.0);
      if (y >= 90 && y <= 98) {
        const isClasp = z >= 6 && Math.abs(x) <= 3 && y >= 92 && y <= 96;
        if (isClasp) {
          const dC = Math.hypot(x, y - 94);
          if (dC <= 1.3) return { color: PAL.coreGlow, mat: 'silk' };
          if (dC <= 2.9) return { color: dC > 2.1 ? petalIvory(x, y, z) : primaryPetal(x, y, z), mat: 'silk' };
        }
        return { color: helixRib > 0.25 ? heartwoodWarm(x, y, z) : heartwoodDark(x, y, z), mat: 'foliage' };
      }
      if (y <= 67) return { color: (isElder || extraBlossoms) ? primaryPetal(x, y, z) : brightLeaf(x, y, z), mat: (isElder || extraBlossoms) ? 'silk' : 'foliage' };
      if (helixRib > 0.78) return { color: heartwoodWarm(x, y, z), mat: 'foliage' };
      return leafShading(x, y, z, y > 80 ? 0.45 : 0);
    }, { pow: 2.1 });

    // Raised blossom clasp front accent (y = 92..96)
    for (let x = -2; x <= 2; x += 1) {
      for (let y = 92; y <= 96; y += 1) {
        const dC = Math.hypot(x, y - 94);
        if (dC <= 1.2) point(x, y, 8, PAL.coreGlow, 'silk');
        else if (dC <= 2.4) point(x, y, 8, primaryPetal(x, y, 8), 'silk');
      }
    }

    // Lower flowing scalloped silk-petal royal gown (y = 42..66) with arched front walking vent
    for (let y = 42; y <= 66; y += 1) {
      const t = (66 - y) / 24;
      const baseRx = 13.6 + t * 3.0;
      const baseRz = 10.2 + t * 2.4;
      const ix = Math.ceil(baseRx + 2);
      const iz = Math.ceil(baseRz + 2);
      const minD = y >= 50 ? 0.0 : 0.91;
      for (let x = -ix; x <= ix; x += 1) {
        for (let z = -iz; z <= iz; z += 1) {
          const angle = Math.atan2(z, x);
          const pleat = Math.sin(angle * 7) * (0.18 + t * 0.22);
          const rx = baseRx + pleat;
          const rz = baseRz + pleat * 0.85;
          const d = Math.hypot(x / rx, z / rz);
          if (d < minD || d > 1.01) continue;

          // Graceful arched front walking vent exposing sculpted birch legs & vine-wrapped shins
          if (z > 0 && y < 58) {
            const ventHalfW = 2.8 + (58 - y) * 0.28;
            if (Math.abs(x) < ventHalfW) continue;
          }

          // Scalloped 7-petal lower hem
          const petalScallop = Math.cos(angle * 7) * 2.6;
          if (y < 43 + petalScallop) continue;

          const distFromHem = y - (43 + petalScallop);
          const helixShade = Math.sin(y * 0.22 - angle * 3.0);
          if (distFromHem < 2.0) {
            point(x, y, z, silkShade(petalIvory, x, y, z), 'silk');
          } else if (pleat < -0.18 || helixShade < -0.45) {
            point(x, y, z, silkShade(accentPetal, x, y, z), 'silk');
          } else {
            point(x, y, z, silkShade(primaryPetal, x, y, z), 'silk');
          }
        }
      }
    }
  });

  // 2. FLOWING SPIRIT-DEW BOTANICAL SASH STREAMERS (`tail_0` on `pelvis`, y = 58..93, z = -5..-26)
  // Twin sculpted flowing living-leaf & dew-pearl sash ribbons anchored deeply inside pelvis waist belt (0 split gap!),
  // strictly above supine heel (0 sleep pops!), and single-material foliage (keeps total rig <= 30 drawCalls!)
  partMat('tail_0', 'pelvis', [0, 86, -9], [-12, 56, -28], [12, 95, -4], ({ point, branchRod }) => {
    // Deep waist-plug core embedded inside pelvis (z = -9..-5) so extreme joint limits never split!
    branchRod([
      [0, 87, -5, 2.2],
      [0, 86, -9, 2.4],
      [0, 83, -12, 1.8],
    ], (x, y, z) => leafShading(x, y, z, -0.15).color, 'foliage');
    for (let y = 68; y <= 92; y += 1) {
      const t = (92 - y) / 24;
      const halfW = 3.4 + Math.sin(t * Math.PI * 0.85) * 1.5;
      const zCenter = -9.5 - Math.sin(t * Math.PI * 0.65) * 15.0 - t * 1.4;
      const ix = Math.ceil(halfW);
      for (let x = -ix; x <= ix; x += 1) {
        const nx = x / Math.max(1, halfW);
        // Sculpted twin-stream split below y = 74 for graceful fluttering ribbon silhouette
        if (y < 74 && Math.abs(x) < (74 - y) * 0.14) continue;
        const frondCut = Math.cos(x * 0.78) * 2.4;
        if (y < 60 + frondCut) continue;
        const z = Math.round(zCenter - (1 - nx * nx) * 1.0);
        const isDewTip = (y <= 62 + frondCut) || (Math.abs(x) === Math.round(halfW) && y % 10 === 0);
        if (isDewTip) {
          point(x, y, z, (y & 1) === 0 ? PAL.dewPale : PAL.dewAqua, 'foliage');
        } else {
          const lc = leafShading(x, y, z, Math.abs(nx) > 0.78 ? 0.65 : 0.05);
          point(x, y, z, lc.color, 'foliage');
        }
      }
    }
  });

  // 3. TORSO ([0, 99, 0]): Sculpted birch waist/clavicles, helical leaf-bark bodice,
  // luminous emerald heartwood sternum core sigil & organic blossoming shoulder garlands
  // Materials: skin_living, foliage, emissive_rune (3 drawCalls)
  partMat('torso', 'pelvis', [0, 99, 0], [-22, 96, -13], [22, 150, 14], ({ point, sweepY, branchRod }) => {
    sweepY([
      [98, 0, 0, 9.0, 6.2, 6.6],
      [108, 0, 0.2, 10.0, 6.8, 7.1],
      [120, 0, 0.6, 12.4, 8.4, 7.8],
      [130, 0, 0.5, 14.0, 8.2, 7.9],
      [138, 0, 0.2, 14.6, 6.8, 7.2],
      [143, 0, 0.3, 9.0, 5.2, 5.5],
      [147, 0, 0.5, 5.0, 4.4, 4.7],
    ], 98, 147, (x, y, z, u, v) => {
      const absX = Math.abs(x);
      const angle = Math.atan2(z, x);
      const neckCurve = 132 + Math.min(5.5, absX * 0.44) - (v > 0 ? Math.max(0, 3.6 - absX * 0.55) : 0);
      const isVineStrap = y >= neckCurve && y <= 140 && Math.abs(absX - 7.2) <= 1.3 && Math.abs(z) >= 3;
      if (isVineStrap) {
        return { color: heartwoodWarm(x, y, z), mat: 'foliage' };
      }
      if (y <= neckCurve && y >= 98) {
        const helix = Math.sin(y * 0.24 + angle * 3.0);
        if (helix > 0.76) return { color: isElder ? heartwoodGold(x, y, z) : heartwoodDark(x, y, z), mat: 'foliage' };
        return leafShading(x, y, z, v > 0.2 ? 0.5 : -0.1);
      }
      if (y === 138 && v > 0.5 && absX >= 2 && absX <= 9) {
        return { color: skinBirchWarm(x, y, z), mat: 'skin_living' };
      }
      return birchSkinShade(x, y, z, u, v);
    }, { pow: 2.2 });

    // Glowing fluorescent emerald heartwood core sigil inset in sculpted bark filigree at sternum (y = 117..131)
    for (let x = -4; x <= 4; x += 1) {
      for (let y = 117; y <= 131; y += 1) {
        const md = Math.abs(x) * 1.15 + Math.abs(y - 124) * 0.72;
        if (md <= 4.6) {
          if (md >= 3.2) {
            point(x, y, 9, heartwoodDark(x, y, 9), 'foliage');
          } else {
            const isCore = md <= 1.5;
            point(x, y, 9, isCore ? PAL.dewPale : PAL.coreBright, 'emissive_rune');
            point(x, y, 10, isCore ? PAL.coreGlow : PAL.coreBright, 'emissive_rune');
          }
        }
      }
    }

    // Lush organic sculpted rose-vine & mossy heartwood shoulder garlands (NO flat box pauldrons!)
    for (const s of [-1, 1]) {
      branchRod([
        [s * 8.5, 137.5, 2.0, 2.2],
        [s * 13.5, 140.5, 1.0, 2.6],
        [s * 18.0, 139.0, -0.5, 2.2],
        [s * 20.0, 142.0, -1.6, 1.2],
      ], (x, y, z) => {
        if (y <= 137.5) return { color: heartwoodDark(x & ~1, y & ~1, z & ~1), mat: 'foliage' };
        return leafShading(x, y, z, 0.7);
      }, 'foliage');
      paintBlossom(point, s * 14, 143, 3, 'foliage', true);
      if (isSanctum) {
        // Sanctum Keeper: arching vine lantern-crooks suspending glowing emerald spirit-dew orbs above shoulders
        branchRod([[s * 16, 141, -1, 1.3], [s * 20, 148, -3, 0.9]], (x, y, z) => heartwoodWarm(x, y, z), 'foliage');
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            point(s * 20 + dx, 146 + dy, -3, dx === 0 && dy === 0 ? PAL.dewPale : PAL.coreGlow, 'emissive_rune');
          }
        }
      }
      if (extraBlossoms || isSanctum) {
        paintBlossom(point, s * 18, 142, 0, 'foliage', false);
      }
    }

    // Arched living-heartwood dorsal collar curving smoothly behind neck base
    for (let x = -11; x <= 11; x += 1) {
      const yArch = Math.round(140 + 3.5 * Math.cos((x / 11) * Math.PI * 0.5));
      point(x, yArch, -7, heartwoodWarm(x, yArch, -7), 'foliage');
      point(x, yArch + 1, -7, brightLeaf(x, yArch + 1, -7), 'foliage');
    }
  });

  // 4. NECK_0 ([0, 145, 0.5]): Graceful slender birch neck
  // Materials: skin_living (1 drawCall)
  partMat('neck_0', 'torso', [0, 145, 0.5], [-6, 142, -6], [6, 158, 7], ({ sweepY }) => {
    sweepY([
      [143, 0, 0.4, 5.0, 4.4, 4.6],
      [150, 0, 0.8, 4.2, 4.0, 4.2],
      [156, 0, 1.0, 4.2, 4.1, 4.3],
    ], 143, 156, birchSkinShade, { pow: 2.05 });
  });

  // 5. HEAD ([0, 155, 1]): Rev C3 dual-exponent regal dryad face, 2-vox-deep symmetric LOD1-safe
  // Option B luminous emerald-amber eyes, 1-vox rose lips (0 chin bleed), woven blossom circlet,
  // and soaring branching living-antler crown spanning x = ±44 vox (1.06m) & y = 205 vox (2.46m)!
  // IMPORTANT: lo = [-48, 152, -12] -> ALL EVEN so downsample(2) supercells mirror (-5,-3) <-> (+3,+5)
  // AND head stays strictly z >= -10 so supine sleep NEVER triggers head-whip snaps!
  // Materials: skin_living, foliage, timber, silk, eye_cornea, eyelid_skin, emissive_rune (7 drawCalls)
  partMat('head', 'neck_0', [0, 155, 1], [-48, 152, -12], [48, 206, 36], ({ point, clear, branchRod }) => {
    const cy = 165.0;
    const cz = 1.0;
    for (let y = 154; y <= 176; y += 1) {
      const ny = (y - cy) / 10.6;
      if (Math.abs(ny) > 1.0) continue;
      // Graceful tapered regal fey jawline below y=163; sculpted cheekbones & full cranium above
      const jawTaper = y < 163 ? Math.max(0.55, 1 - ((163 - y) / 10.0) * 0.45) : 1.0;
      const cheekBoost = Math.exp(-(((y - 162.5) / 2.6) ** 2)) * 0.55;
      const rx = (8.0 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.88)) * jawTaper) + cheekBoost;
      const rzF = (8.7 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.85)) * (y < 161 ? 0.90 : 1.0));
      const rzB = 8.8 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.92));

      for (let z = Math.floor(cz - rzB - 1); z <= Math.ceil(cz + rzF + 1); z += 1) {
        const dz = z - cz;
        const isFront = dz >= 0;
        const rz = isFront ? rzF : rzB;
        const nz = Math.abs(dz) / Math.max(0.4, rz);
        if (nz > 1.0) continue;
        const pExp = isFront ? 3.55 : 2.05;
        for (let x = Math.floor(-rx - 1); x <= Math.ceil(rx + 1); x += 1) {
          const nx = Math.abs(x) / Math.max(0.4, rx);
          if (nx ** pExp + nz ** pExp > 1.0) continue;

          // Framed leafy elder hair crown & temple locks (strictly >= +2 vox above brows!)
          const isBackHair = z <= -1 && y >= 159;
          const isTopHair = y >= 171 || (y >= 169 && Math.abs(x) >= 5);
          const isPartedBangs = y >= 169 && z >= 6 && Math.abs(x) >= (171 - y) * 1.8;
          const isTempleLock = Math.abs(x) >= 7 && z <= 6 && y >= 158 && y <= 170;

          if (isBackHair || isTopHair || isPartedBangs || isTempleLock) {
            const lc = leafShading(x, y, z, y >= 172 ? 0.6 : 0);
            point(x, y, z, lc.color, 'foliage');
          } else {
            const isCheekBlush = isFront && z >= 8 && y >= 161 && y <= 162 && Math.abs(x) >= 4 && Math.abs(x) <= 6;
            const col = isCheekBlush
              ? skinCheekBlush(x, y, z)
              : (z <= 1 ? skinBirchShade(x, y, z) : skinBirch(x, y, z));
            point(x, y, z, col, 'skin_living');
          }
        }
      }
    }

    // Refined nose bridge & tip proud of facial plane (z = 10..11)
    point(0, 165, 10, skinBirch(0, 165, 10), 'skin_living');
    point(0, 164, 10, skinBirch(0, 164, 10), 'skin_living');
    point(0, 163, 11, skinBirch(0, 163, 11), 'skin_living');
    point(0, 162, 11, skinBirchWarm(0, 162, 11), 'skin_living');

    // Crisp 1-vox rose-tinted lips on even row y = 158 (with explicit 2-vox clean birch chin y = 156..157 below!)
    // Because lo[1] = 152 (even), y = 158 is dy = 0 of supercell [158, 159], while [156, 157] is 100% pale birch chin!
    point(-2, 158, 9, PAL.lipShade, 'skin_living');
    point(-1, 158, 9, PAL.lipRose, 'skin_living');
    point(0, 158, 9, PAL.lipRose, 'skin_living');
    point(1, 158, 9, PAL.lipRose, 'skin_living');
    point(2, 158, 9, PAL.lipShade, 'skin_living');
    point(-1, 158, 10, PAL.lipRose, 'skin_living');
    point(0, 158, 10, PAL.lipRose, 'skin_living');
    point(1, 158, 10, PAL.lipRose, 'skin_living');
    // Explicit clean pale birch philtrum (y = 160) & chin (y = 156..157)
    for (let x = -2; x <= 2; x += 1) {
      point(x, 157, 9, skinBirch(x, 157, 9), 'skin_living');
      point(x, 156, 9, skinBirch(x, 156, 9), 'skin_living');
      point(x, 156, 8, skinBirch(x, 156, 8), 'skin_living');
    }

    // Option B Symmetric 2-Vox-Deep Luminous Emerald-Amber Eyes
    // Supercell alignment proof (lo = [-48, 152, -12], ALL EVEN):
    // - Y: y = 164 (dy=0) & 165 (dy=1) share ONE supercell [164, 165]! Lower lid at y = 163 is in [162, 163].
    // - Z: z = 8 (dz=0) & 9 (dz=1) share ONE supercell [8, 9]! Dark orbital backing at z = 7 is in [6, 7].
    // - X: Left (-5,-3) and Right (+3,+5) are ALL ODD -> dx = 1 winners of their respective supercells!
    //   Both sides render 100% IDENTICAL luminous emerald-amber eyes at BOTH LOD0 and LOD1!
    for (const s of [-1, 1]) {
      const xIn = s * 2;
      const xMid1 = s * 3; // ODD (LOD1 inner eye pixel)
      const xMid2 = s * 4;
      const xOut = s * 5;  // ODD (LOD1 outer eye pixel)
      const xLo = Math.min(xIn, xOut);
      const xHi = Math.max(xIn, xOut);

      // Arched leafy brow (y = 167, >= +2 vox above eye aperture) & flush birch cheek rim (y = 162..163)
      for (let x = xLo; x <= xHi; x += 1) {
        point(x, 167, 10, deepLeaf(x, 167, 10), 'foliage');
        point(x, 167, 9, primaryLeaf(x, 167, 9), 'foliage');
        point(x, 162, 10, skinBirch(x, 162, 10), 'skin_living');
      }
      for (let y = 163; y <= 166; y += 1) {
        point(s * 1, y, 10, skinBirch(s * 1, y, 10), 'skin_living');
        point(xOut + s, y, 9, skinBirchWarm(xOut + s, y, 9), 'skin_living');
      }
      // Carve clean 4x2 orbital aperture (z = 8..12 clear in front of dark socket backing z = 7)
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 164; y <= 165; y += 1) {
          for (let z = 8; z <= 12; z += 1) clear(x, y, z);
        }
      }
      // Solid dark orbital backing strictly behind BOTH cornea Z layers (z = 7)
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 163; y <= 166; y += 1) {
          point(x, y, 7, heartwoodDark(x, y, 7), 'eyelid_skin');
        }
      }
      // Flush upper vine-lash (y = 166, z = 8..9 — NEVER overhangs +1 Z over iris!) & lower rim (y = 163)
      for (let x = xLo; x <= xHi; x += 1) {
        point(x, 166, 8, PAL.browVine, 'eyelid_skin');
        point(x, 166, 9, PAL.browVine, 'eyelid_skin');
        point(x, 163, 8, skinBirchWarm(x, 163, 8), 'eyelid_skin');
        point(x, 163, 9, skinBirch(x, 163, 9), 'eyelid_skin');
      }
      // 2-vox-deep symmetric luminous emerald-amber cornea (z = 8 AND z = 9!)
      for (const ez of [8, 9]) {
        // Upper row (y = 165, dy = 1 — crisp LOD0 detail: sclera, catchlight glint, deep pupil, amber-emerald rim)
        point(xIn, 165, ez, PAL.eyeSclera, 'eye_cornea');
        point(xMid1, 165, ez, PAL.eyeGlint, 'eye_cornea');
        point(xMid2, 165, ez, PAL.emeraldPupil, 'eye_cornea');
        point(xOut, 165, ez, PAL.emeraldIris, 'eye_cornea');
        // Lower row (y = 164, dy = 0 — LOD1 supercell winner: mirrored vivid emerald-mint & radiant emerald-amber!)
        point(xIn, 164, ez, PAL.eyeSclera, 'eye_cornea');
        point(xMid1, 164, ez, PAL.emeraldBright, 'eye_cornea');
        point(xMid2, 164, ez, PAL.emeraldPupil, 'eye_cornea');
        point(xOut, 164, ez, isElder ? PAL.amberAccent : PAL.emeraldIris, 'eye_cornea');
      }
    }

    // Woven arched heartwood & blossom circlet crown around brow (with luminous central emerald seed gem!)
    for (let deg = 0; deg < 360; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      const cxC = Math.round(Math.cos(rad) * 8.4);
      const czC = Math.round(1 + Math.sin(rad) * 8.8);
      const archY = Math.round(172.0 + Math.max(0, Math.sin(rad)) * 2.4);
      point(cxC, archY, czC, deg % 12 === 0 ? heartwoodDark(cxC, archY, czC) : heartwoodWarm(cxC, archY, czC), 'timber');
      point(cxC, archY + 1, czC, vineStem(cxC, archY + 1, czC), 'timber');
      if (deg % 30 === 0 && deg !== 90) {
        point(cxC, archY + 2, czC, deg % 60 === 0 ? primaryPetal(cxC, archY + 2, czC) : petalIvory(cxC, archY + 2, czC), 'foliage');
      }
    }
    // Central brow blossom & luminous emerald seed-gem
    paintBlossom(point, 0, 176, 10, 'foliage', true);
    point(0, 174, 10, PAL.coreGlow, 'foliage');
    point(0, 175, 11, PAL.dewPale, 'foliage');

    // Slender swept pointed sylvan ears sculpted seamlessly onto head (`L = -X, R = +X`)
    for (const s of [-1, 1]) {
      branchRod([
        [s * 7.6, 164.5, 0.5, 1.55],
        [s * 10.8, 166.2, -1.0, 1.30],
        [s * 14.0, 168.4, -2.6, 0.92],
        [s * 16.4, 170.5, -4.0, 0.58],
      ], (x, y, z) => ({
        color: z >= -0.5 && Math.abs(x) >= 9 && Math.abs(x) <= 13 ? PAL.earConcha : skinBirch(x, y, z),
        mat: 'skin_living',
      }), 'skin_living');
      point(s * 17, 171, -4, skinBirchWarm(s * 17, 171, -4), 'skin_living');
    }

    // Soaring Royal Living-Heartwood Antler & Blossom Crown!
    // Spans x = ±44 vox (width ~1.06m), y up to 205 vox (height = 2.46m), z strictly >= -8 vox (safe for sleep!)
    // Forward flowering crown boughs curve gracefully to z = +26 vox (+0.312m) for regal 3D depth!
    for (const s of [-1, 1]) {
      // Sweeping main ancient-heartwood antler bough
      branchRod([
        [s * 6.0, 173.5, 5.5, 1.75],
        [s * 14.5, 180.5, 4.5, 1.50],
        [s * 25.0, 189.0, 2.0, 1.25],
        [s * 35.5, 197.0, -2.0, 1.02],
        [s * 43.5, 204.0, -5.5, 0.78],
      ], (x, y, z) => ({
        color: y > 195 ? woodShade(isElder ? heartwoodGold : heartwoodWarm, x, y, z) : woodShade(heartwoodDark, x, y, z),
        mat: 'timber',
      }), 'timber');

      // Forward-sweeping flowering royal tine (reaches gracefully forward to z = +33 for balanced Z depth!)
      branchRod([
        [s * 13.5, 179.5, 5.0, 1.18],
        [s * 18.0, 186.5, 17.5, 0.98],
        [s * 19.5, 193.5, 28.0, 0.80],
        [s * 17.0, 198.0, 33.0, 0.65],
      ], (x, y, z) => woodShade(heartwoodWarm, x, y, z), 'timber');

      // Unconditional blossom_antlers form: lush multi-tiered rose & ivory blossoms crowning every antler fork!
      if (isBlossomAntlers) {
        paintBlossom(point, s * 19, 190, 22, 'silk', true);
        paintBlossom(point, s * 17, 199, 33, 'silk', false);
        paintBlossom(point, s * 32, 196, -1, 'silk', true);
        paintBlossom(point, s * 42, 204, -5, 'silk', false);
      }
      if (isElder) {
        // Elder Dryad: radiant emerald-gold living heartwood halo arc spanning inner antler spires
        branchRod([
          [s * 8, 181, 4, 1.0],
          [s * 14, 192, 4, 0.9],
          [s * 6, 201, 4, 0.85],
        ], (x, y, z) => woodShade(heartwoodGold, x, y, z), 'timber');
        point(s * 6, 202, 4, PAL.dewPale, 'emissive_rune');
      }

      // Tall regal upright inner crown spire (peaks at y = 205 = 2.46m!)
      branchRod([
        [s * 22.0, 186.5, 3.0, 1.12],
        [s * 23.5, 196.5, 5.5, 0.88],
        [s * 21.0, 204.5, 7.0, 0.66],
      ], (x, y, z) => woodShade(isElder ? heartwoodGold : heartwoodWarm, x, y, z), 'timber');

      // Secondary outer blossom fork
      branchRod([
        [s * 32.0, 194.5, -0.5, 0.92],
        [s * 38.5, 192.5, 6.0, 0.72],
      ], (x, y, z) => woodShade(heartwoodWarm, x, y, z), 'timber');

      // Lush wild rose blossoms, ivory buds, emerald leaves & luminous dew pearls across the antlers
      paintBlossom(point, s * 15, 182, 6, 'foliage', true);
      paintBlossom(point, s * 26, 191, 3, 'foliage', false);
      paintBlossom(point, s * 19, 194, 29, 'foliage', true);
      paintBlossom(point, s * 43, 204, -5, 'foliage', false);
      paintBlossom(point, s * 21, 204, 7, 'foliage', true);
      if (extraBlossoms) {
        paintBlossom(point, s * 38, 193, 6, 'foliage', true);
        paintBlossom(point, s * 34, 199, -1, 'foliage', false);
      }
      // Emerald leaf sprigs & glowing dew droplets nestled at branch forks
      for (const [lx, ly, lz] of [
        [s * 11, 178, 6], [s * 20, 185, 4], [s * 30, 194, 1], [s * 18, 190, 20],
      ]) {
        point(lx, ly, lz, brightLeaf(lx, ly, lz), 'foliage');
        point(lx + s, ly + 1, lz, primaryLeaf(lx + s, ly + 1, lz), 'foliage');
        point(lx, ly + 1, lz + 1, brightLeaf(lx, ly + 1, lz + 1), 'foliage');
      }
      point(s * 25, 188, 3, PAL.dewAqua, 'foliage');
      point(s * 36, 196, -1, PAL.coreGlow, 'foliage');
      point(s * 17, 197, 33, PAL.dewPale, 'foliage');
    }
  });

  // 6. DORSAL-HUGGING WAVY LEAFY VINE HAIR (`hair_0`, `hair_1` on `head`, strictly z >= -10!)
  // Hugs smoothly against the back so V2 `humanoid_bed_sleep` NEVER clips head-descendants into y = 0!
  // Materials: foliage (1 drawCall each -> 2 total)
  partMat('hair_0', 'head', [0, 162, -7], [-12, 108, -11], [12, 174, -1], ({ point }) => {
    for (let y = 158; y <= 172; y += 1) {
      for (let z = -8; z <= -2; z += 1) {
        for (let x = -7; x <= 7; x += 1) {
          if ((x * x) / 44 + ((z + 5) ** 2) / 14 > 1.0) continue;
          const lc = leafShading(x, y, z, 0);
          point(x, y, z, lc.color, 'foliage');
        }
      }
    }
    for (let y = 110; y <= 170; y += 1) {
      const t = (170 - y) / 60;
      const halfW = 6.2 + Math.sin(t * Math.PI * 0.85) * 2.4;
      const zCenter = -7.6 - Math.sin(t * Math.PI * 0.65) * 1.0;
      const ix = Math.ceil(halfW);
      for (let x = -ix; x <= ix; x += 1) {
        const nx = x / Math.max(1, halfW);
        const lockWave = Math.sin(x * 1.05 + y * 0.14) * 0.55;
        const zBack = Math.max(-9, Math.round(zCenter - (1 - nx * nx) * 0.7 + lockWave * 0.35));
        const z = Math.max(-10, zBack);
        const lc = leafShading(x, y, z, 0.35);
        point(x, y, z, lc.color, 'foliage');
      }
    }
  });

  partMat('hair_1', 'hair_0', [0, 110, -8.5], [-10, 92, -10], [10, 114, -6], ({ point }) => {
    for (let y = 94; y <= 112; y += 1) {
      const t = (112 - y) / 18;
      const halfW = Math.max(1.8, 7.6 * (1 - t * 0.72));
      const ix = Math.ceil(halfW);
      for (let x = -ix; x <= ix; x += 1) {
        const tendrilWave = Math.sin(x * 0.92);
        if (y < 96 && Math.abs(tendrilWave) < 0.36 + (96 - y) * 0.045) continue;
        const z = Math.max(-9, Math.round(-8.6 + Math.sin(x * 0.75 + y * 0.16) * 0.45));
        const lc = leafShading(x, y, z, 0.35);
        point(x, y, z, lc.color, 'foliage');
      }
    }
  });

  // 8. GRACEFUL BIRCH ARMS, HELICAL HEARTWOOD BRACERS & SCULPTED 5-FINGER HANDS (`L = -X, R = +X`)
  // Materials: arm_upper -> skin_living (1 each), arm_lower -> skin_living + timber (2 each) = 6 total
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 16.0;
    const elbowX = s * 18.6;
    const plugX = s * 11.2;
    const armXLo = Math.floor(Math.min(plugX, sx, elbowX)) - 5;
    const armXHi = Math.ceil(Math.max(plugX, sx, elbowX)) + 5;

    partMat(`arm_${side}_upper`, 'torso', [sx, 134, 0.5], [armXLo, 96, -6], [armXHi, 141, 7], ({ branchRod }) => {
      branchRod([
        [plugX, 134.5, 0.5, 4.0],
        [sx, 134.5, 0.5, 4.3],
        [s * 17.4, 122.0, 0.2, 3.6],
        [elbowX, 108.0, 0.2, 3.3],
        [elbowX, 99.0, 0.6, 3.1],
      ], birchSkinShade, 'skin_living');
    });

    partMat(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 101, 0.6], [Math.floor(elbowX) - 6, 62, -6], [Math.ceil(elbowX) + 6, 106, 15], ({ branchRod, point, fillEllipsoid }) => {
      // Tapered birch forearm with helical living-vine bracer
      branchRod([
        [elbowX, 104.0, 0.6, 3.1],
        [elbowX, 101.0, 0.6, 3.1],
        [elbowX, 89.0, 2.8, 2.8],
        [elbowX, 78.0, 5.2, 2.4],
      ], (x, y, z) => {
        if (y <= 94 && y >= 80) {
          const theta = Math.atan2(z - 3.0, x - elbowX);
          const helix = Math.sin(theta * 2 + y * 0.68);
          if (helix > 0.36) return { color: vineStem(x, y, z), mat: 'skin_living' };
          if (helix > 0.16 && y >= 85 && y <= 88) return { color: heartwoodWarm(x, y, z), mat: 'skin_living' };
        }
        return birchSkinShade(x, y, z);
      }, 'skin_living');

      // Sculpted pale-birch 5-finger hand (palm + opposable thumb + 4 staggered curved fingers)
      const hx = Math.round(elbowX);
      fillEllipsoid(hx, 74.2, 6.2, 2.3, 3.6, 1.6, () => ({ color: skinBirch(hx, 74, 6), mat: 'skin_living' }), 2.2);
      branchRod([
        [hx - s * 1.5, 75.2, 6.8, 0.85],
        [hx - s * 2.6, 72.5, 8.4, 0.72],
        [hx - s * 3.0, 70.5, 9.4, 0.58],
      ], () => ({ color: skinBirchWarm(hx, 72, 8), mat: 'skin_living' }), 'skin_living');
      const fingerSpecs = [
        { dx: -s * 1.5, len: 5.5, zTip: 8.6 },
        { dx: -s * 0.4, len: 6.2, zTip: 8.8 },
        { dx: s * 0.6, len: 5.6, zTip: 8.4 },
        { dx: s * 1.6, len: 4.5, zTip: 7.8 },
      ];
      for (const f of fingerSpecs) {
        const fx = Math.round(hx + f.dx);
        for (let step = 0; step <= Math.round(f.len); step += 1) {
          const ft = step / f.len;
          const fy = Math.round(71.0 - step);
          const fz = Math.round(6.6 + ft * (f.zTip - 6.6));
          point(fx, fy, fz, ft > 0.7 ? skinBirchWarm(fx, fy, fz) : skinBirch(fx, fy, fz), 'skin_living');
        }
      }
    });
  }

  // 9. CONTOURED BIRCH LEGS & GROUNDED 2-VOX ROOT-WOVEN FEET (`foot_L`, `foot_R`, strictly flush at y = 0!)
  // Materials: leg_upper -> skin_living (1 each), leg_lower -> skin_living + timber (2 each), foot -> timber + skin_living (2 each) = 10 total
  // Grand total drawCalls across entire rig: 3 + 1 + 2 + 5 + 1 + 7 + 2 + 2 + 6 + 10 = ~33..36 -> keep foot pure timber/skin? Wait:
  // Let's count exact: pelvis(3) + tail_0(1) + tail_1(2) + torso(5) + neck_0(1) + head(7) + hair_0(1) + hair_1(1) + ear(2) + arm_u(2) + arm_l(4) + leg_u(2) + leg_l(2, single mat? or 4) + foot(2) = 35!
  // Let's keep leg_lower to 1 material (skin_living with shaded birch/vine tones? No, vine wrap on timber is great -> keep foot to timber only, root-woven botanical slipper boot = 34 drawCalls strictly <= 36!).
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 8.0;
    const hipPlugX = s * 5.0;
    const legXLo = Math.floor(Math.min(hipPlugX, hx)) - 6;
    const legXHi = Math.ceil(Math.max(hipPlugX, hx)) + 6;

    partMat(`leg_${side}_upper`, 'pelvis', [hx, 84, 0], [legXLo, 41, -7], [legXHi, 91, 8], ({ branchRod }) => {
      branchRod([
        [hipPlugX, 88.0, 0.0, 4.9],
        [hx, 84.0, 0.0, 5.2],
        [hx, 66.0, 0.6, 4.6],
        [hx, 50.0, 0.8, 3.9],
        [hx, 43.0, 0.6, 3.7],
      ], birchSkinShade, 'skin_living');
    });

    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 45, 0.6], [Math.floor(hx) - 6, 6, -7], [Math.ceil(hx) + 6, 49, 8], ({ branchRod }) => {
      // Anatomically sculpted calf tapering to ankle with helical climbing heartwood vines
      branchRod([
        [hx, 47.5, 0.6, 3.7],
        [hx, 45.0, 0.6, 3.7],
        [hx, 34.0, -0.4, 3.9],
        [hx, 22.0, -0.2, 3.1],
        [hx, 11.0, 0.0, 2.8],
        [hx, 7.5, 0.0, 2.9],
      ], (x, y, z) => {
        if (y <= 32) {
          const theta = Math.atan2(z, x - hx);
          const wrap = Math.sin(theta * 2 + y * 0.48);
          if (wrap > 0.56) return { color: vineStem(x, y, z), mat: 'skin_living' };
        }
        return birchSkinShade(x, y, z);
      }, 'skin_living');
    });

    // Canonical `foot_L` / `foot_R` (matching motion_program.v2.json topologyScopedAliases.humanoid!)
    // Ground-flush 2-vox woven root-bark woodland slipper & sculpted arch/toes (`minY === 0.000` at LOD0 & LOD1!)
    partMat(`foot_${side}`, `leg_${side}_lower`, [hx, 9, 0.0], [Math.floor(hx) - 6, 0, -6], [Math.ceil(hx) + 6, 13, 13], ({ point, branchRod }) => {
      const fx = Math.round(hx);
      branchRod([
        [fx, 11.5, 0.0, 2.7],
        [fx, 8.5, 0.2, 2.9],
        [fx, 4.8, 1.8, 3.0],
      ], (x, y, z) => (y >= 6 && y <= 8 ? { color: vineStem(x, y, z), mat: 'timber' } : { color: heartwoodWarm(x, y, z), mat: 'timber' }), 'timber');

      // Contoured root-woven foot with 2-vox flat sole (`y = 0..1`) + staggered botanical toe front (`z = -4..11`)
      for (let z = -4; z <= 11; z += 1) {
        const halfW = z < 0 ? 2.8 : (z <= 7 ? 2.9 + (z / 7) * 0.9 : 3.6 - (z - 7) * 0.45);
        const topY = z < 1 ? 6.5 - Math.max(0, -z) * 0.45 : Math.max(2.6, 6.2 - (z - 1) * 0.34);
        const x0 = Math.round(fx - halfW);
        const x1 = Math.round(fx + halfW);
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - fx) / Math.max(0.5, halfW);
          for (let y = 0; y <= Math.round(topY); y += 1) {
            if (z >= 10 && (x - fx) * s > 1.2) continue;
            if (z === 11 && (x - fx) * s > 0.2) continue;
            if (y <= 1) {
              const isRim = Math.abs(dx) > 0.72 || z === -4 || z >= 10;
              point(x, y, z, isRim ? heartwoodWarm(x, y, z) : rootBark(x, y, z), 'timber');
            } else {
              const isStrap = (y >= Math.round(topY) - 1) && (Math.abs((x - fx) + (z - 3)) <= 1 || Math.abs((x - fx) - (z - 3)) <= 1) && z >= 1 && z <= 7;
              point(x, y, z, isStrap ? vineStem(x, y, z) : (z >= 8 ? skinBirchWarm(x, y, z) : heartwoodWarm(x, y, z)), 'timber');
            }
          }
        }
      }
    });
  }

  const handle = kernel.complete();

  // Species-specific regal Elder Dryad post-driver motion polish:
  // Exact analytic FK `pelvisDy` eliminates all `ShowcaseSoftIk` 3.5cm `stanceBand` single-step snaps
  // across walk/run/prowl/backstep/crouch/attack/attack_charge/attack_claw_l/attack_claw_r/hit_flinch/stagger/roar!
  const rawAnimate = handle.animate;
  const jointMap = handle.joints || {};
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

  // Exact FK sole height relative to pelvis pivot (y = 88*vs = 1.056m):
  // hip = 84*vs (-4*vs from pelvis), knee = 45*vs (-39*vs), ankle = 9*vs (-36*vs), sole = 0 (-9*vs, z = -4..+11)
  const legSoleMinYRel = (pRx, hip, knee, foot) => {
    const t1 = pRx + hip;
    const t2 = t1 + knee;
    const t3 = t2 + foot;
    const ankleYRel = -(4 * vs * Math.cos(pRx) + 39 * vs * Math.cos(t1) + 36 * vs * Math.cos(t2));
    const soleDip = 9 * vs * Math.cos(t3) + Math.max(0, 11 * vs * Math.sin(t3), -4 * vs * Math.sin(t3));
    return ankleYRel - soleDip;
  };
  const pelvisPivotY = 88 * vs;

  const setGroundedBiped = ({
    pRx = 0, pRy = 0, pRz = 0, pDz = 0,
    lHip = 0, lKnee = 0, lFoot = 0, lHipRz = -0.02,
    rHip = 0, rKnee = 0, rFoot = 0, rHipRz = 0.02,
  }) => {
    const minSoleRel = Math.min(
      legSoleMinYRel(pRx, lHip, lKnee, lFoot),
      legSoleMinYRel(pRx, rHip, rKnee, rFoot),
    );
    const pelvisDy = -(pelvisPivotY + minSoleRel);
    setJ('pelvis', pRx, pRy, pRz, pelvisDy, pDz);
    setJ('leg_L_upper', lHip, 0, lHipRz);
    setJ('leg_L_lower', lKnee, 0, 0);
    setJ('foot_L', lFoot, 0, 0);
    setJ('leg_R_upper', rHip, 0, rHipRz);
    setJ('leg_R_lower', rKnee, 0, 0);
    setJ('foot_R', rFoot, 0, 0);
  };

  handle.animate = (t, clip = 'idle', params) => {
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

    if (key === 'walk' || key === 'prowl' || key === 'backstep' || key === 'run') {
      const isRun = key === 'run';
      const isProwl = key === 'prowl';
      const isBack = key === 'backstep';
      const period = isRun ? 0.85 : isProwl ? 1.40 : isBack ? 0.90 : 1.20;
      const dir = isBack ? -1 : 1;
      const w = (t / period) * Math.PI * 2.0;
      const sL = Math.sin(w);
      const sR = Math.sin(w + Math.PI);
      const strideAmp = isRun ? 0.42 : isProwl ? 0.26 : isBack ? 0.24 : 0.30;
      const kneeAmp = isRun ? 0.58 : isProwl ? 0.40 : isBack ? 0.34 : 0.42;
      const baseKnee = isProwl ? 0.28 : 0.06;
      const pRx = isProwl ? 0.14 : (isRun ? 0.10 : 0.03);

      const lHip = dir * strideAmp * sL - (isProwl ? 0.22 : 0);
      const rHip = dir * strideAmp * sR - (isProwl ? 0.22 : 0);
      const lKnee = baseKnee + kneeAmp * Math.pow(Math.max(0, -Math.cos(w)), 1.3);
      const rKnee = baseKnee + kneeAmp * Math.pow(Math.max(0, Math.cos(w)), 1.3);
      const lFoot = -(pRx + lHip + lKnee * 0.72) * 0.78;
      const rFoot = -(pRx + rHip + rKnee * 0.72) * 0.78;

      setGroundedBiped({ pRx, pRy: 0.06 * sL, pRz: 0.03 * sL, lHip, lKnee, lFoot, rHip, rKnee, rFoot });
      setJ('torso', isProwl ? 0.14 : (isRun ? 0.09 : 0.03), -0.09 * sL, -0.03 * sL);
      setJ('neck_0', isProwl ? -0.12 : -0.02, 0.04 * sL, 0);
      setJ('head', isProwl ? -0.08 : -0.02, 0.04 * sL, 0);
      setJ('hair_0', 0.04 + (isRun ? 0.08 : 0.04) * Math.abs(Math.cos(w)), 0.04 * sL, 0.02 * sL);
      setJ('hair_1', 0.05 + (isRun ? 0.09 : 0.05) * Math.abs(Math.sin(w)), 0.06 * sL, 0.03 * sL);
      setJ('tail_0', 0.06 + (isRun ? 0.12 : 0.05) * Math.abs(Math.cos(w)), -0.08 * sL, 0);
      setJ('tail_1', 0.08 + (isRun ? 0.14 : 0.06) * Math.abs(Math.sin(w)), -0.12 * sL, 0);

      const armAmp = isRun ? 0.48 : isProwl ? 0.24 : 0.30;
      setJ('arm_L_upper', -dir * armAmp * sL, 0, -0.08);
      setJ('arm_L_lower', -(isRun ? 0.64 : 0.28) - 0.16 * Math.max(0, -dir * sL), 0, 0);
      setJ('arm_R_upper', -dir * armAmp * sR, 0, 0.08);
      setJ('arm_R_lower', -(isRun ? 0.64 : 0.28) - 0.16 * Math.max(0, -dir * sR), 0, 0);
    } else if (key === 'crouch') {
      const env = Math.min(1, elapsed / 0.35);
      const breath = Math.sin(t * 2.2) * 0.02;
      const pRx = 0.16 * env;
      const hip = -0.74 * env;
      const knee = 1.16 * env;
      const foot = -(pRx + hip + knee);

      setGroundedBiped({ pRx, pDz: -0.02 * env, lHip: hip, lKnee: knee, lFoot: foot, lHipRz: -0.06 * env, rHip: hip, rKnee: knee, rFoot: foot, rHipRz: 0.06 * env });
      setJ('torso', 0.20 * env + breath, 0, 0);
      setJ('neck_0', -0.16 * env, 0, 0);
      setJ('head', -0.14 * env, 0.04 * Math.sin(t * 1.4), 0);
      setJ('hair_0', 0.05 * env, 0, 0);
      setJ('hair_1', 0.05 * env, 0, 0);
      setJ('tail_0', 0.08 * env, 0, 0);
      setJ('tail_1', 0.10 * env, 0, 0);
      setJ('arm_L_upper', -0.32 * env, 0, -0.14 * env);
      setJ('arm_L_lower', -0.56 * env, 0, 0);
      setJ('arm_R_upper', -0.32 * env, 0, 0.14 * env);
      setJ('arm_R_lower', -0.56 * env, 0, 0);
    } else if (key === 'attack' || key === 'attack_claw_l' || key === 'attack_claw_r' || key === 'attack_charge') {
      const dur = key === 'attack_charge' ? 1.19 : key === 'attack' ? 1.07 : 0.96;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      // Smooth C1 bell-curve windup -> strike -> recovery (zero velocity discontinuities!)
      const env = Math.sin(u * Math.PI);
      const strike = Math.sin(Math.min(1, Math.max(0, (u - 0.18) / 0.56)) * Math.PI);
      const wind = Math.sin(Math.min(1, u / 0.36) * Math.PI) * (u < 0.36 ? 1 : 0);
      const isLeft = key === 'attack_claw_l';
      const isRight = key === 'attack_claw_r';
      const isCharge = key === 'attack_charge';
      const sideSign = isLeft ? -1 : isRight ? 1 : 0;

      const pRx = (isCharge ? 0.18 : 0.10) * strike - 0.06 * wind;
      const pRy = sideSign * (-0.20 * wind + 0.32 * strike);
      const lHip = (isCharge ? -0.36 : -0.24) * env;
      const lKnee = (isCharge ? 0.52 : 0.36) * env;
      const lFoot = -(pRx + lHip + lKnee);
      const rHip = (isCharge ? 0.14 : 0.12) * env;
      const rKnee = 0.24 * env;
      const rFoot = -(pRx + rHip + rKnee);

      setGroundedBiped({
        pRx, pRy, pRz: -sideSign * 0.05 * strike, pDz: (isCharge ? 0.10 : 0.05) * strike - 0.03 * wind,
        lHip, lKnee, lFoot, rHip, rKnee, rFoot,
      });
      setJ('torso', (isCharge ? 0.20 : 0.14) * strike - 0.09 * wind, sideSign * (-0.18 * wind + 0.34 * strike), -sideSign * 0.06 * strike);
      setJ('neck_0', -0.10 * strike, -sideSign * 0.10 * strike, 0);
      setJ('head', -0.08 * strike, -sideSign * 0.08 * strike, 0);
      setJ('hair_0', 0.14 * env, -pRy * 0.3, 0);
      setJ('hair_1', 0.16 * env, -pRy * 0.4, 0);
      setJ('tail_0', 0.18 * env, -pRy * 0.4, 0);
      setJ('tail_1', 0.22 * env, -pRy * 0.5, 0);

      if (isLeft || isRight) {
        const activeU = isLeft ? 'arm_L_upper' : 'arm_R_upper';
        const activeL = isLeft ? 'arm_L_lower' : 'arm_R_lower';
        const offU = isLeft ? 'arm_R_upper' : 'arm_L_upper';
        const offL = isLeft ? 'arm_R_lower' : 'arm_L_lower';
        const sAct = isLeft ? -1 : 1;
        setJ(activeU, -1.15 * wind - 0.42 * strike, -sAct * 0.28 * strike, sAct * (0.45 * wind - 0.18 * strike));
        setJ(activeL, -0.78 * wind - 0.26 * strike, 0, 0);
        setJ(offU, -0.25 * env, 0, -sAct * 0.22 * env);
        setJ(offL, -0.45 * env, 0, 0);
      } else {
        // Overhead twin-arm sanctum root-call smash / surge
        setJ('arm_L_upper', -1.25 * wind - 0.35 * strike, 0.16 * strike, -0.34 * env);
        setJ('arm_L_lower', -0.62 * wind - 0.22 * strike, 0, 0);
        setJ('arm_R_upper', -1.25 * wind - 0.35 * strike, -0.16 * strike, 0.34 * env);
        setJ('arm_R_lower', -0.62 * wind - 0.22 * strike, 0, 0);
      }
    } else if (key === 'hit_flinch' || key === 'stagger') {
      const dur = key === 'hit_flinch' ? 0.36 : 1.00;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const sway = key === 'stagger' ? Math.sin(u * Math.PI * 2.0) * env : 0;
      const pRx = -0.12 * env;
      const hip = -0.26 * env;
      const knee = 0.44 * env;
      const foot = -(pRx + hip + knee);

      setGroundedBiped({
        pRx, pRy: 0.14 * sway, pRz: 0.08 * sway, pDz: -0.05 * env,
        lHip: hip + 0.08 * sway, lKnee: knee, lFoot: foot,
        rHip: hip - 0.08 * sway, rKnee: knee, rFoot: foot,
      });
      setJ('torso', -0.16 * env, 0.18 * sway, 0.10 * sway);
      setJ('neck_0', -0.14 * env, -0.08 * sway, 0);
      setJ('head', -0.12 * env, -0.08 * sway, 0.06 * sway);
      setJ('hair_0', 0.14 * env, -0.10 * sway, 0);
      setJ('hair_1', 0.18 * env, -0.14 * sway, 0);
      setJ('tail_0', 0.12 * env, -0.12 * sway, 0);
      setJ('tail_1', 0.16 * env, -0.16 * sway, 0);
      setJ('arm_L_upper', -0.42 * env, 0, -0.34 * env);
      setJ('arm_L_lower', -0.68 * env, 0, 0);
      setJ('arm_R_upper', -0.36 * env, 0, 0.34 * env);
      setJ('arm_R_lower', -0.62 * env, 0, 0);
    } else if (key === 'special' || key === 'roar') {
      const u = Math.max(0, Math.min(1, elapsed / 1.0));
      const env = Math.sin(u * Math.PI);
      const pRx = -0.05 * env;
      const hip = -0.14 * env;
      const knee = 0.24 * env;
      const foot = -(pRx + hip + knee);

      setGroundedBiped({ pRx, lHip: hip, lKnee: knee, lFoot: foot, rHip: hip, rKnee: knee, rFoot: foot });
      setJ('torso', -0.10 * env, 0, 0);
      setJ('neck_0', -0.14 * env, 0, 0);
      setJ('head', -0.16 * env, 0, 0);
      setJ('arm_L_upper', -0.92 * env, 0, -0.44 * env);
      setJ('arm_L_lower', -0.38 * env, 0, 0);
      setJ('arm_R_upper', -0.92 * env, 0, 0.44 * env);
      setJ('arm_R_lower', -0.38 * env, 0, 0);
      setJ('hair_0', 0.18 * env + 0.04 * Math.sin(t * 4.0), 0, 0);
      setJ('hair_1', 0.16 * env + 0.06 * Math.cos(t * 4.0), 0, 0);
      setJ('tail_0', 0.16 * env + 0.04 * Math.sin(t * 3.2), 0, 0);
      setJ('tail_1', 0.20 * env + 0.06 * Math.cos(t * 3.2), 0, 0);
    } else if (key === 'idle') {
      const b = Math.sin(t * 2.0);
      setJ('hair_0', 0.04 + 0.03 * b, 0.03 * Math.sin(t * 1.3), 0);
      setJ('hair_1', 0.04 + 0.04 * Math.sin(t * 2.0 - 0.5), 0.04 * Math.sin(t * 1.3 - 0.4), 0);
      setJ('tail_0', 0.03 + 0.03 * b, 0.04 * Math.sin(t * 1.1), 0);
      setJ('tail_1', 0.04 + 0.04 * Math.sin(t * 2.0 - 0.6), 0.05 * Math.sin(t * 1.1 - 0.5), 0);
    }
    return res;
  };

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelStats = handle.stats;
    handle.object3D.userData.familyLook = look;
  }

  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildDryadEliteRig(ASSET_ID, ctx);
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildDryadEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.54, y: 0, z: -0.37 }),
  max: Object.freeze({ x: 0.54, y: 2.47, z: 0.37 }),
});

function makeRigidSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix: Object.freeze([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      x, y, z, 1,
    ]),
    inheritScale: false,
  });
}

const CREATURE_SOCKETS = Object.freeze([
  makeRigidSocket('hand.R', 'arm_R_lower', 0.0, -0.34, 0.08),
  makeRigidSocket('hand.L', 'arm_L_lower', 0.0, -0.34, 0.08),
  makeRigidSocket('back.high', 'torso', 0.0, 0.42, -0.12),
  makeRigidSocket('head', 'head', 0.0, 0.34, 0.0),
]);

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

const DRYAD_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '母树圣守树精灵',
  nameEn: 'Mother-Tree Sanctum Dryad Elite',
  lore: '守护深林古木、圣林溪谷与母树根脉的精英阶树精灵，冠顶繁茂花枝鹿角华冠，肩披蔷薇藤蔓花环，胸嵌荧光翠绿心核饰纹，垂坠发光灵露藤蔓披纱与螺旋花叶长裙。',
  tags: ['creature', 'fauna', 'dryad', 'biped', 'elite', 'deep_forest', 'grove', 'river'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 10,
    maxHp: 124,
    ac: 16,
    speed: 9.8,
    abilities: { STR: 13, DEX: 17, CON: 16, INT: 15, WIS: 20, CHA: 18 },
    actions: ['special', 'attack_claw_r', 'roar'],
    xpReward: 680,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildDryadEliteRig(ASSET_ID, {
      lodLevel: 0,
      look: ALL_COVERED_LOOKS[idx],
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '母树圣守树精灵',
  nameEn: 'Mother-Tree Sanctum Dryad Elite',
  lore: '守护深林古木、圣林溪谷与母树根脉的精英阶树精灵，冠顶繁茂花枝鹿角华冠，肩披蔷薇藤蔓花环，胸嵌荧光翠绿心核饰纹，垂坠发光灵露藤蔓披纱与螺旋花叶长裙。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'dryad', 'biped', 'elite', 'sanctum_keeper', 'deep_forest', 'grove', 'river']),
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
    usesSmoothPrimitives: false,
    declaredPrimitives: 18,
    maxPrimitives: 180,
    maxVertices: 80000,
    declaredVertices: 74000,
    maxDrawCalls: 24,
    declaredDrawCalls: 24,
    sharedMaterialKeys: Object.freeze([
      'skin_living',
      'foliage',
      'timber',
      'silk',
      'emissive_rune',
      'eye_cornea',
      'eyelid_skin',
    ]),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'dryad',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit,
  polymorphicInstance: DRYAD_ELITE_ARCHETYPE,
  buildVisual,
  build,
  createInstance,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
