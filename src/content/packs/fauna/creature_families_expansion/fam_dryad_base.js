/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_dryad_base.js
 * Session 5 Phase 4 (Wave P4F04 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_dryad_base` (pack_fauna_creature_families_expansion).
 *
 * Mastercraft Sculpted Dryad Grovekeeper (`树精灵森灵` / `Dryad Grovekeeper`, 12mm fine voxel grid):
 * - Graceful woodland spirit bound to an ancient mother-tree (`deep_forest` /
 *   `grove` / `river`): warm pale birch-sapwood skin with Skill 22 Rev C3 dual-exponent
 *   facial planes, recessed Option B luminous emerald eyes, sculpted nose/lips/cheekbones,
 *   slender swept elven ears, and an arched woven twig-and-blossom circlet crown.
 * - Organic cascading 2-segment wavy leafy vine hair (`hair_0`, `hair_1`) draping gracefully
 *   down the back, sculpted clavicle/shoulders draped in a woven leaf bodice & shoulder garlands,
 *   tapered arms with coiled living vine bracers and articulated 5-finger hands, multi-tiered
 *   pleated leaf & scalloped silk-petal skirt, contoured birch legs with twining root vines,
 *   and anatomically grounded root-laced feet flush at y = 0 (0 matte_voxel ID 29).
 * - Strictly mirrored `L = -X, R = +X`, wired with full humanoid `JointConstraints`,
 *   canonical `MOTION_FIT` anchors (`muzzle`, `back`, `seat`, `snout`, `hand_r`, `hand_l`),
 *   and smooth C1-continuous locomotion/posture dynamics across all 15 actions.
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
  clade: "botanical_treant_mandrake",
  archetype: "agile_biped",
  intelligenceTier: "High",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#23361e",
      eyelidHex: "#5c7048",
    },
    mouth: {
      bone: 'head',
      lipHex: "#c27b76",
      backingHex: "#3a2420",
    },
    overlays: {
      eyeGlow01: 0.5,
      eyeGlowHex: "#62e89d",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot sits at [0, 127, 1] in 12mm grid; Option B recessed emerald eyes sit at
// x = [-5..-2] / [2..5], y = 136..137 (bone-local +9..+10 vox = +0.108..+0.132m), z = 8 (bone-local +7 vox = +0.084m).
export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.06,
        0.108,
        0.072
      ],
      "max": [
        -0.012,
        0.132,
        0.096
      ]
    },
    "center": [
      -0.036,
      0.12,
      0.084
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#34d399",
    "eyelidHex": "#5c7048",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.012,
        0.108,
        0.072
      ],
      "max": [
        0.06,
        0.132,
        0.096
      ]
    },
    "center": [
      0.036,
      0.12,
      0.084
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#34d399",
    "eyelidHex": "#5c7048",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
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

export const ASSET_ID = 'cfam_dryad_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.012;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'blooming']);
const COATS = Object.freeze([null, 'autumn_grove']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'dryad',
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
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.26,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.072,
  tailLag: 0.40,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.28,
  windup: 0.26,
  strike: 0.15,
  recovery: 0.32,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  emergentActions: Object.freeze(['doze', 'groom', 'flee_panic']),
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.25, moodTint: 'emerald_dew' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Foot pivots sit at [±6.8, 8, 0] in 12mm grid; root-laced flat soles rest at y = 0 (-8 vox), mid-sole at z = +2.5 vox.
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -8 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -8 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 2 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 2 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 18 * VOXEL_SIZE, -7.5 * VOXEL_SIZE]),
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
      at: Object.freeze([0, -24 * VOXEL_SIZE, 4.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -24 * VOXEL_SIZE, 4.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.25,
  moodTint: 'emerald_dew',
});

export const INTELLIGENCE_TIER = 'High';

export const EMERGENT_PRIMITIVES = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'dryad',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'dryad', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'dryad', rank: 'common', specialty: null, form: 'blooming', regional: null }),
    Object.freeze({ familyId: 'dryad', rank: 'veteran', specialty: null, form: 'base', regional: 'autumn_grove' }),
    Object.freeze({ familyId: 'dryad', rank: 'veteran', specialty: null, form: 'blooming', regional: 'autumn_grove' }),
  ]),
});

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
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'dryad', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Birch-sapwood forest dryad with cascading leafy vine hair, layered petal-and-leaf woven skirt, arched twig flower crown, articulated hands, and coiled vine bracers.',
    }),
    Object.freeze({
      key: 'common_blooming_plain',
      look: Object.freeze({ familyId: 'dryad', rank: 'common', specialty: null, form: 'blooming', regional: null }),
      structuralSummary: 'Spring-blooming dryad adorned with dense blush and ivory blossom clusters along the twig crown, vine tresses, and layered petal skirt.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'dryad', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Elder grovekeeper with taller branching antler-twig circlet, lush mossy shoulder garlands, and gilded heartwood highlights.',
    }),
    Object.freeze({
      key: 'veteran_blooming_plain',
      look: Object.freeze({ familyId: 'dryad', rank: 'veteran', specialty: null, form: 'blooming', regional: null }),
      structuralSummary: 'Full veteran blooming silhouette with tall blossoming branch crown, mossy shoulder vines, and radiant petal-woven drapery.',
    }),
    Object.freeze({
      key: 'common_base_autumn_grove',
      look: Object.freeze({ familyId: 'dryad', rank: 'common', specialty: null, form: 'base', regional: 'autumn_grove' }),
      structuralSummary: 'Autumn woodland dryad with amber-maple and golden-ochre leaf skirt and russet vine hair.',
    }),
    Object.freeze({
      key: 'common_blooming_autumn_grove',
      look: Object.freeze({ familyId: 'dryad', rank: 'common', specialty: null, form: 'blooming', regional: 'autumn_grove' }),
      structuralSummary: 'Autumn grove dryad crowned with warm cream blossoms across maple-gold vine tresses and layered skirts.',
    }),
    Object.freeze({
      key: 'veteran_base_autumn_grove',
      look: Object.freeze({ familyId: 'dryad', rank: 'veteran', specialty: null, form: 'base', regional: 'autumn_grove' }),
      structuralSummary: 'Veteran autumn grovekeeper featuring branching antler-like twigs and golden-amber shoulder foliage.',
    }),
    Object.freeze({
      key: 'veteran_blooming_autumn_grove',
      look: Object.freeze({ familyId: 'dryad', rank: 'veteran', specialty: null, form: 'blooming', regional: 'autumn_grove' }),
      structuralSummary: 'Full veteran autumn-blooming dryad with tall blossom-laden twig crown and cascading maple-gold drapery.',
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 5,
  tip: 11,
  lipY: 129,
  throat: 0x3b2a22,
  palate: 0x8f5b52,
  tongue: 0xc27a74,
  gum: 0x7d4c45,
  teeth: 0xf4efe4,
  baleen: false,
});

// Generous physiological humanoid joint limits so ContactSolve / V2 postures converge without mid-cycle pops
const DRYAD_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.28, 0.30], ry: [-0.30, 0.30], rz: [-0.20, 0.20] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.34], ry: [-0.36, 0.36], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck', false, { rx: [-0.42, 0.44], ry: [-0.52, 0.52], rz: [-0.26, 0.26] }),
  head: jointLimits('head', false, { rx: [-0.40, 0.42], ry: [-0.56, 0.56], rz: [-0.28, 0.28] }),
  ear_L: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.18, 0.14] }),
  ear_R: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.14, 0.18] }),
  hair_0: jointLimits('tail', false, { rx: [-0.16, 0.44], ry: [-0.26, 0.26], rz: [-0.20, 0.20] }),
  hair_1: jointLimits('tail', false, { rx: [-0.20, 0.48], ry: [-0.30, 0.30], rz: [-0.22, 0.22] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.42, 1.05], ry: [-0.52, 0.52], rz: [-0.75, 0.36] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.42, 1.05], ry: [-0.52, 0.52], rz: [-0.36, 0.75] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.52, 0], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.52, 0], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  leg_L_upper: jointLimits('hip', false, { rx: [-1.22, 1.15], ry: [-0.28, 0.28], rz: [-0.28, 0.20] }),
  leg_R_upper: jointLimits('hip', false, { rx: [-1.22, 1.15], ry: [-0.28, 0.28], rz: [-0.20, 0.28] }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 1.56], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 1.56], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_L_foot: jointLimits('ankle', false, { rx: [-0.88, 0.88], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_R_foot: jointLimits('ankle', false, { rx: [-0.88, 0.88], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
});

// Rich directional botanical & birch-sapwood color shaders (paired with explicit semantic material tags!)
const skinBirch = paint('plaster', 0xe8e0cd);
const skinBirchWarm = paint('plaster', 0xdcd0b8);
const skinBirchShade = paint('timber', 0xc6b798);
const skinCheekBlush = paint('plaster', 0xe6c8be);
const twigBark = paint('timber', 0x674b34);
const twigDark = paint('timber', 0x4b3524);
const rootBark = paint('timber', 0x453222);
const leafFresh = paint('fur', 0x489a47);
const leafBright = paint('fur', 0x6bb85c);
const leafDeep = paint('fur', 0x2c6831);
const leafAutumn = paint('fur', 0xc75e25);
const leafAutumnBright = paint('fur', 0xe08d34);
const leafGold = paint('fur', 0xd99e2d);
const vineStem = paint('timber', 0x385a29);
const petalBlush = paint('silk', 0xf2b5c5);
const petalDeepRose = paint('silk', 0xdf8aa2);
const petalIvory = paint('silk', 0xf9f2de);
const petalCoral = paint('silk', 0xe78772);
const petalGoldSilk = paint('silk', 0xf4cf72);

const PAL = Object.freeze({
  emeraldIris: 0x26c485,
  emeraldBright: 0x7ef2c2,
  emeraldPupil: 0x091f17,
  eyeSclera: 0xedf6f0,
  eyeGlint: 0xffffff,
  browVine: 0x223b1d,
  lipRose: 0xc9827f,
  lipShade: 0xb06b6b,
  budGold: 0xf4cd5c,
  heartwoodGold: 0xdcb04a,
  earConcha: 0xdcb8a8,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'dryad',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'blooming' ? 'blooming' : 'base',
    regional: rawLook.regional === 'autumn_grove' ? 'autumn_grove' : null,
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

export function buildDryadBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isBlooming = look.form === 'blooming';
  const isAutumn = look.regional === 'autumn_grove';

  const primaryLeaf = isAutumn ? leafAutumn : leafFresh;
  const brightLeaf = isAutumn ? leafAutumnBright : leafBright;
  const accentLeaf = isAutumn ? leafGold : leafDeep;
  const primaryPetal = isAutumn ? petalCoral : petalBlush;
  const deepPetal = isAutumn ? petalGoldSilk : petalDeepRose;

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: ORAL_META,
    limits: DRYAD_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  // Initialize canonical root bone via sculptor(kernel)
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
          const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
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
                  if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r * r + 0.2) {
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
    const grain = ((Math.round(x * 2) + Math.round(y * 0.5)) % 7 === 0) && Math.abs(u) > 0.35;
    if (v < -0.55) return { color: skinBirchShade(x, y, z), mat: 'skin_living' };
    if (grain) return { color: skinBirchWarm(x, y, z), mat: 'skin_living' };
    return { color: skinBirch(x, y, z), mat: 'skin_living' };
  };

  const leafClusterShade = (x, y, z, highlightBias = 0) => {
    const h = Math.abs((x * 13 + y * 7 + z * 11) % 11);
    if (h <= 2 + highlightBias) return { color: brightLeaf(x, y, z), mat: 'foliage' };
    if (h >= 8) return { color: accentLeaf(x, y, z), mat: 'foliage' };
    return { color: primaryLeaf(x, y, z), mat: 'foliage' };
  };

  // 1. PELVIS ([0, 72, 0]): Slender birch hips, twisted vine waist belt & multi-tiered leaf/petal skirt
  // Materials: foliage, silk (2 drawCalls)
  partMat('pelvis', 'root', [0, 72, 0], [-18, 41, -15], [18, 86, 15], ({ point, sweepY }) => {
    // Inner anatomical birch pelvis & upper-hip core
    sweepY([
      [62, 0, 0, 9.2, 6.2, 7.2],
      [70, 0, 0, 10.6, 6.8, 8.0],
      [76, 0, 0, 9.6, 6.4, 7.0],
      [83, 0, 0, 8.4, 6.0, 6.4],
    ], 62, 83, (x, y, z, u, v) => ({ color: birchSkinShade(x, y, z, u, v).color, mat: 'foliage' }));

    // Braided twin-strand living vine waist sash (y = 75..81) with floral heartwood clasp
    for (let y = 75; y <= 81; y += 1) {
      const rx = 9.4 + (81 - y) * 0.22;
      const rzF = 6.9 + (81 - y) * 0.14;
      const rzB = 7.4 + (81 - y) * 0.16;
      for (let deg = 0; deg < 360; deg += 4) {
        const rad = (deg * Math.PI) / 180;
        const x = Math.round(Math.cos(rad) * rx);
        const z = Math.round(Math.sin(rad) * (Math.sin(rad) >= 0 ? rzF : rzB));
        const twist = Math.sin(rad * 6 + y * 0.9);
        const isClasp = z >= 6 && Math.abs(x) <= 3 && y >= 76 && y <= 80;
        if (isClasp) {
          const rC = Math.hypot(x, y - 78);
          if (rC <= 1.2) {
            point(x, y, z + 1, isVeteran ? PAL.heartwoodGold : PAL.budGold, 'silk');
          } else if (rC <= 2.9) {
            point(x, y, z + 1, rC > 2.2 ? petalIvory(x, y, z) : primaryPetal(x, y, z), 'silk');
          } else {
            point(x, y, z, vineStem(x, y, z), 'foliage');
          }
        } else {
          const col = twist > 0.35 ? accentLeaf(x, y, z) : (twist < -0.35 ? twigBark(x, y, z) : vineStem(x, y, z));
          point(x, y, z, col, 'foliage');
          point(x, y, Math.round(z * 0.92), vineStem(x, y, z), 'foliage');
        }
      }
    }

    // Multi-layered flowing botanical skirt (y = 43..75):
    // Upper pleated fresh-leaf overskirt (y = 54..75) over lower scalloped silk-petal skirt (y = 43..62)
    for (let y = 43; y <= 75; y += 1) {
      const t = (75 - y) / 32;
      const baseRx = 10.2 + t * 5.6;
      const baseRz = 7.4 + t * 4.4;
      const ix = Math.ceil(baseRx + 2);
      const iz = Math.ceil(baseRz + 2);
      for (let x = -ix; x <= ix; x += 1) {
        for (let z = -iz; z <= iz; z += 1) {
          const angle = Math.atan2(z, x);
          // Organic vertical drapery folds & scalloped botanical leaf/petal tips
          const pleat = Math.sin(angle * 7 + t * 0.8) * (0.55 + t * 0.65);
          const rx = baseRx + pleat;
          const rz = baseRz + pleat * 0.85;
          const d = Math.hypot(x / rx, z / rz);
          if (d < 0.80 || d > 1.04) continue;

          // Scalloped lower petal hem (7 graceful pointed petals)
          const petalScallop = Math.cos(angle * 7) * 3.2;
          if (y < 46 + petalScallop) continue;

          // Upper pointed leaf-overskirt edge curving organically around mid-thigh (y ~ 54..61)
          const leafEdgeY = 56 + Math.sin(angle * 5 + 0.5) * 3.8;
          if (y >= leafEdgeY) {
            const isLeafVein = Math.abs(Math.sin(angle * 5 + 0.5)) < 0.14;
            const isBlossomSprig = (isBlooming || isVeteran) && ((Math.abs(x) * 3 + y * 5 + Math.abs(z)) % 29 === 0);
            if (isBlossomSprig) {
              point(x, y, z, (y & 1) === 0 ? petalIvory(x, y, z) : primaryPetal(x, y, z), 'silk');
            } else if (isLeafVein) {
              point(x, y, z, vineStem(x, y, z), 'foliage');
            } else {
              const lc = leafClusterShade(x, y, z, y > 68 ? 1 : 0);
              point(x, y, z, lc.color, 'foliage');
            }
          } else {
            // Lower flowing silk-petal underskirt with ivory-tipped scallop trim
            const distFromHem = y - (46 + petalScallop);
            const isIvoryRim = distFromHem < 2.2;
            const isDeepFold = pleat < -0.25;
            const pCol = isIvoryRim
              ? petalIvory(x, y, z)
              : (isDeepFold ? deepPetal(x, y, z) : primaryPetal(x, y, z));
            point(x, y, z, pCol, 'silk');
          }
        }
      }
    }
  });

  // 2. TORSO ([0, 82, 0]): Sculpted birch waist/ribcage/clavicles draped in woven leaf bodice & shoulder garlands
  // Materials: skin_living, foliage (2 drawCalls)
  partMat('torso', 'pelvis', [0, 82, 0], [-19, 80, -13], [19, 124, 13], ({ point, sweepY, branchRod }) => {
    sweepY([
      [81, 0, 0, 8.3, 5.8, 6.2],
      [90, 0, 0.2, 9.2, 6.4, 6.6],
      [100, 0, 0.6, 11.0, 7.8, 7.2],
      [108, 0, 0.4, 12.2, 7.6, 7.4],
      [115, 0, 0.2, 13.0, 6.2, 6.6],
      [119, 0, 0.3, 8.2, 4.8, 5.2],
      [122, 0, 0.5, 4.6, 4.2, 4.4],
    ], 81, 122, (x, y, z, u, v, r) => {
      const absX = Math.abs(x);
      // Natural sweet-heart botanical leaf bodice leaving birch clavicles, throat & upper shoulders bare
      const neckCurve = 109 + Math.min(5, absX * 0.42) - (v > 0 ? Math.max(0, 3.2 - absX * 0.6) : 0);
      const isDiagonalVineStrap = y >= neckCurve && y <= 116 && Math.abs(absX - 6.5) <= 1.3 && Math.abs(z) >= 3;
      if (isDiagonalVineStrap) {
        return { color: (y % 3 === 0) ? primaryLeaf(x, y, z) : vineStem(x, y, z), mat: 'foliage' };
      }
      if (y <= neckCurve && y >= 81) {
        // Woven overlapping leaf bodice with central blossom embroidery
        const isChestBlossom = v > 0.6 && y >= 100 && y <= 106 && absX <= 3;
        if (isChestBlossom) {
          const dB = Math.hypot(x, y - 103);
          if (dB <= 1.2) return { color: isVeteran ? PAL.heartwoodGold : PAL.budGold, mat: 'foliage' };
          if (dB <= 2.8) return { color: (isBlooming && dB > 2.0) ? petalIvory(x, y, z) : primaryPetal(x, y, z), mat: 'foliage' };
        }
        // Subtle vertical bark-rib corset seams
        if (absX === 4 && v > 0.3 && y < 104) return { color: vineStem(x, y, z), mat: 'foliage' };
        const lc = leafClusterShade(x, y, z, v > 0.2 ? 1 : 0);
        return lc;
      }
      // Sculpted pale birch collarbone & upper chest/shoulders
      if (y === 114 && v > 0.5 && absX >= 2 && absX <= 8) {
        return { color: skinBirchWarm(x, y, z), mat: 'skin_living' };
      }
      return birchSkinShade(x, y, z, u, v);
    }, { pow: 2.2 });

    // Lush curved mossy vine shoulder garlands framing upper arms (fuller & gilded on veteran)
    for (const s of [-1, 1]) {
      branchRod([
        [s * 8.5, 114, 1.5, 2.4],
        [s * 12.2, 115.5, 0.8, 2.8],
        [s * 15.2, 114.5, -0.5, 2.3],
      ], (x, y, z) => {
        if (isVeteran && y >= 117 && z >= 0) return { color: PAL.heartwoodGold, mat: 'foliage' };
        if (isBlooming && y >= 117 && Math.abs(x) % 2 === 0) return { color: primaryPetal(x, y, z), mat: 'foliage' };
        if (y <= 113) return { color: vineStem(x, y, z), mat: 'foliage' };
        return leafClusterShade(x, y, z, 1);
      }, 'foliage');
      // Small blossom sprig perched on each shoulder
      point(s * 12, 118, 2, isBlooming ? petalIvory(s * 12, 118, 2) : primaryPetal(s * 12, 118, 2), 'foliage');
      point(s * 13, 118, 1, isVeteran ? PAL.budGold : primaryPetal(s * 13, 118, 1), 'foliage');
    }
  });

  // 3. NECK_0 ([0, 119, 0.5]): Slender sculpted birch neck
  partMat('neck_0', 'torso', [0, 119, 0.5], [-6, 116, -6], [6, 130, 7], ({ sweepY }) => {
    sweepY([
      [117, 0, 0.4, 4.7, 4.2, 4.4],
      [123, 0, 0.8, 4.0, 3.8, 4.0],
      [128, 0, 1.0, 4.0, 3.9, 4.1],
    ], 117, 128, birchSkinShade, { pow: 2.05 });
  });

  // 4. HEAD ([0, 127, 1]): Skill 22 Rev C3 dual-exponent fey head, Option B emerald eyes,
  // sculpted nose/lips/cheeks, framed leafy hair cap & arched organic twig-and-blossom crown!
  partMat('head', 'neck_0', [0, 127, 1], [-14, 124, -10], [14, 159, 13], ({ point, clear, branchRod }) => {
    // Dual-exponent Rev C3 facial skull (expFront = 3.55 readable facial planes, expBack = 2.05 rounded cranium)
    const cy = 136.5;
    const cz = 1.0;
    for (let y = 126; y <= 146; y += 1) {
      const ny = (y - cy) / 9.8;
      if (Math.abs(ny) > 1.0) continue;
      // Graceful tapered fey jawline & delicate chin below y=134; full brow/cranium above
      const jawTaper = y < 134 ? Math.max(0.56, 1 - ((134 - y) / 9.5) * 0.44) : 1.0;
      const cheekBoost = Math.exp(-(((y - 134) / 2.6) ** 2)) * 0.45;
      const rx = (7.4 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.88)) * jawTaper) + cheekBoost;
      const rzF = (8.1 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.85)) * (y < 132 ? 0.90 : 1.0));
      const rzB = 8.4 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.92));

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

          // Framed leafy woodland hair crown & side temple tresses draping organically around cheeks
          const isBackHair = z <= -1 && y >= 131;
          const isTopHair = y >= 142 || (y >= 140 && Math.abs(x) >= 4);
          const isPartedBangs = y >= 139 && z >= 6 && Math.abs(x) >= (142 - y) * 1.6;
          const isTempleLock = Math.abs(x) >= 6 && z <= 5 && y >= 130 && y <= 141;

          if (isBackHair || isTopHair || isPartedBangs || isTempleLock) {
            const lc = leafClusterShade(x, y, z, y >= 143 ? 1 : 0);
            point(x, y, z, lc.color, lc.mat);
          } else {
            // Subtle warm cheek blush on cheekbones below outer eyes
            const isCheekBlush = isFront && z >= 7 && y >= 132 && y <= 134 && Math.abs(x) >= 4 && Math.abs(x) <= 6;
            const col = isCheekBlush
              ? skinCheekBlush(x, y, z)
              : (z <= 1 ? skinBirchShade(x, y, z) : skinBirch(x, y, z));
            point(x, y, z, col, 'skin_living');
          }
        }
      }
    }

    // Sculpted delicate nose bridge & tip at z = 9..10 (1 voxel proud of facial mask)
    point(0, 136, 9, skinBirch(0, 136, 9), 'skin_living');
    point(0, 135, 9, skinBirch(0, 135, 9), 'skin_living');
    point(0, 134, 10, skinBirch(0, 134, 10), 'skin_living');
    point(0, 133, 10, skinBirchWarm(0, 133, 10), 'skin_living');

    // Delicate sculpted rose-tinted fey mouth (1 voxel tall at y = 130 so LOD1 preserves clean birch chin below!)
    point(-2, 130, 8, PAL.lipShade, 'skin_living');
    point(-1, 130, 8, PAL.lipRose, 'skin_living');
    point(0, 130, 8, PAL.lipRose, 'skin_living');
    point(1, 130, 8, PAL.lipRose, 'skin_living');
    point(2, 130, 8, PAL.lipShade, 'skin_living');
    point(-1, 130, 9, PAL.lipRose, 'skin_living');
    point(0, 130, 9, PAL.lipRose, 'skin_living');
    point(1, 130, 9, PAL.lipRose, 'skin_living');
    // Clean pale birch philtrum & chin below lips (y = 127..129)
    for (let x = -2; x <= 2; x += 1) {
      point(x, 129, 8, skinBirch(x, 129, 8), 'skin_living');
      point(x, 128, 8, skinBirch(x, 128, 8), 'skin_living');
    }

    // Option B Recessed Luminous Emerald Eyes (4x2 aperture, recessDepthV = 1 at z = 8 behind z = 9 face)
    for (const s of [-1, 1]) {
      const xIn = s * 2;
      const xMid1 = s * 3;
      const xMid2 = s * 4;
      const xOut = s * 5;
      const xLo = Math.min(xIn, xOut);
      const xHi = Math.max(xIn, xOut);

      // Flush birch cheek rim & forehead rim framing the eye at z = 9
      for (let x = xLo; x <= xHi; x += 1) {
        point(x, 139, 9, primaryLeaf(x, 139, 9), 'foliage'); // graceful leafy arch brow
        point(x, 134, 9, skinBirch(x, 134, 9), 'skin_living');
      }
      for (let y = 135; y <= 138; y += 1) {
        point(s * 1, y, 9, skinBirch(s * 1, y, 9), 'skin_living');
        point(xOut + s, y, 8, skinBirchWarm(xOut + s, y, 8), 'skin_living');
      }
      // Carve clean 4x2 orbital aperture (z = 8..11 air in front of cornea)
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 136; y <= 137; y += 1) {
          for (let z = 8; z <= 11; z += 1) clear(x, y, z);
        }
      }
      // Solid dark orbital backing behind eye at z = 7
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 135; y <= 138; y += 1) {
          point(x, y, 7, twigDark(x, y, 7), 'eyelid_skin');
        }
      }
      // Upper lash/eyelid (y = 138) & lower lid (y = 135) at z = 8..9 (`eyelid_skin`)
      for (let x = xLo; x <= xHi; x += 1) {
        point(x, 138, 8, PAL.browVine, 'eyelid_skin');
        point(x, 138, 9, PAL.browVine, 'eyelid_skin');
        point(x, 135, 8, skinBirchWarm(x, 135, 8), 'eyelid_skin');
        point(x, 135, 9, skinBirch(x, 135, 9), 'eyelid_skin');
      }
      // Multi-voxel luminous emerald cornea recessed at z = 8 (`eye_cornea`, 4x2 layout)
      // Upper row (y = 137): sclera inner, bright glint + deep emerald-black pupil center, emerald iris outer
      point(xIn, 137, 8, PAL.eyeSclera, 'eye_cornea');
      point(xMid1, 137, 8, PAL.eyeGlint, 'eye_cornea');
      point(xMid2, 137, 8, PAL.emeraldPupil, 'eye_cornea');
      point(xOut, 137, 8, PAL.emeraldIris, 'eye_cornea');
      // Lower row (y = 136): sclera inner, luminous emerald iris, deep pupil core, bright emerald rim
      point(xIn, 136, 8, PAL.eyeSclera, 'eye_cornea');
      point(xMid1, 136, 8, PAL.emeraldBright, 'eye_cornea');
      point(xMid2, 136, 8, PAL.emeraldPupil, 'eye_cornea');
      point(xOut, 136, 8, PAL.emeraldIris, 'eye_cornea');
    }

    // Woven arched botanical twig-and-blossom circlet crown (NEVER a flat bar!)
    for (let deg = 0; deg < 360; deg += 8) {
      const rad = (deg * Math.PI) / 180;
      const cxC = Math.round(Math.cos(rad) * 7.8);
      const czC = Math.round(1 + Math.sin(rad) * 8.2);
      const archY = Math.round(143.2 + Math.max(0, Math.sin(rad)) * 1.8);
      point(cxC, archY, czC, (deg % 16 === 0) ? twigDark(cxC, archY, czC) : twigBark(cxC, archY, czC), 'timber');
      point(cxC, archY + 1, czC, vineStem(cxC, archY + 1, czC), 'timber');
      if (deg % 32 === 0) {
        const bCol = deg % 64 === 0 ? primaryPetal(cxC, archY + 2, czC) : petalIvory(cxC, archY + 2, czC);
        point(cxC, archY + 2, czC, bCol, 'foliage');
        if (isBlooming || deg === 90) {
          point(cxC, archY + 3, czC, PAL.budGold, 'foliage');
        }
      }
    }

    // Graceful branching antler-like woodland crown sprigs rising symmetrically from temples
    // Height ~153 (common: 1.836m exact baseline!) / ~157 (veteran: 1.884m)
    const crownTop = isVeteran ? 157 : 153;
    for (const s of [-1, 1]) {
      branchRod([
        [s * 5.8, 144, 4.0, 1.05],
        [s * 8.2, 148, 2.2, 0.90],
        [s * 10.2, crownTop - 2, 0.5, 0.75],
        [s * 9.2, crownTop, -0.5, 0.62],
      ], twigBark, 'timber');
      // Secondary delicate inner tine
      branchRod([
        [s * 8.0, 148, 2.0, 0.72],
        [s * 6.4, crownTop - 2, 2.5, 0.58],
      ], twigDark, 'timber');
      // Crown leaf buds & delicate blossoms nestled along the branches
      point(s * 9, crownTop, 0, isVeteran ? PAL.heartwoodGold : primaryPetal(s * 9, crownTop, 0), 'foliage');
      point(s * 10, crownTop - 2, 1, petalIvory(s * 10, crownTop - 2, 1), 'foliage');
      point(s * 8, 149, 3, brightLeaf(s * 8, 149, 3), 'foliage');
      point(s * 6, crownTop - 2, 3, primaryPetal(s * 6, crownTop - 2, 3), 'foliage');
    }
  });

  // 5. GRACEFUL CASCADING 2-SEGMENT WAVY VINE HAIR (`hair_0`, `hair_1`)
  // Hugs smoothly along the upper back & shoulder blades (stays inside dorsal supine envelope during sleep!)
  partMat('hair_0', 'head', [0, 134, -7], [-12, 86, -13], [12, 144, -1], ({ point }) => {
    // Solid crown-root anchor overlapping the rear cranium seamlessly across LOD0 & LOD1
    for (let y = 131; y <= 143; y += 1) {
      for (let z = -8; z <= -2; z += 1) {
        for (let x = -6; x <= 6; x += 1) {
          if (x * x / 38 + (z + 5) ** 2 / 14 > 1.0) continue;
          const lc = leafClusterShade(x, y, z, 0);
          point(x, y, z, lc.color, 'foliage');
        }
      }
    }
    // Wavy curved layered vine tresses draping smoothly down the back (y = 88..141, 2-vox lush shell)
    for (let y = 88; y <= 141; y += 1) {
      const t = (141 - y) / 53;
      const halfW = 6.6 + Math.sin(t * Math.PI * 0.85) * 3.4;
      // Curves smoothly over shoulders (z = -7.6) then hugs close down the spine (z = -8.6..-9.2)
      const zCenter = -7.2 - Math.sin(t * Math.PI * 0.65) * 1.4;
      const ix = Math.ceil(halfW);
      for (let x = -ix; x <= ix; x += 1) {
        const nx = x / Math.max(1, halfW);
        const lockWave = Math.sin(x * 1.15 + y * 0.14) * 0.65;
        const zBack = Math.round(zCenter - (1 - nx * nx) * 0.9 + lockWave * 0.4);
        for (let dz = -1; dz <= 0; dz += 1) {
          const z = zBack + dz;
          const isVine = ((Math.abs(x) * 3 + y) % 9 === 0);
          const isBlossom = (isBlooming || isVeteran) && dz === -1 && Math.abs(x) % 5 === 2 && y % 11 === 0;
          if (isBlossom) {
            point(x, y, z, y % 22 === 0 ? petalIvory(x, y, z) : primaryPetal(x, y, z), 'foliage');
          } else if (isVine) {
            point(x, y, z, vineStem(x, y, z), 'foliage');
          } else {
            const lc = leafClusterShade(x, y, z, dz === -1 ? 1 : 0);
            point(x, y, z, lc.color, 'foliage');
          }
        }
      }
    }
  });

  partMat('hair_1', 'hair_0', [0, 88, -8.5], [-11, 62, -12], [11, 92, -6], ({ point }) => {
    // Tapering wavy lower vine locks trailing gracefully over the waist & upper leaf skirt (y = 64..90)
    for (let y = 64; y <= 90; y += 1) {
      const t = (90 - y) / 26;
      const halfW = Math.max(1.5, 9.0 * (1 - t * 0.72));
      const zCenter = -8.6 - Math.sin(t * Math.PI) * 0.6;
      const ix = Math.ceil(halfW);
      for (let x = -ix; x <= ix; x += 1) {
        // Separated undulating vine tendrils near the tips (y < 72)
        const tendrilWave = Math.sin(x * 0.95);
        if (y < 72 && Math.abs(tendrilWave) < 0.35 + (72 - y) * 0.045) continue;
        const z = Math.round(zCenter + Math.sin(x * 0.8 + y * 0.16) * 0.5);
        for (let dz = -1; dz <= 0; dz += 1) {
          if (y <= 68 && Math.abs(x) % 3 === 1 && dz === -1) {
            point(x, y, z + dz, primaryPetal(x, y, z + dz), 'foliage');
          } else if ((Math.abs(x) + y) % 6 === 0) {
            point(x, y, z + dz, vineStem(x, y, z + dz), 'foliage');
          } else {
            const lc = leafClusterShade(x, y, z + dz, dz === -1 ? 1 : 0);
            point(x, y, z + dz, lc.color, 'foliage');
          }
        }
      }
    }
  });

  // 6. SLENDER SWEPT POINTED ELVEN EARS (`ear_L`, `ear_R`, strictly mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    partMat(`ear_${side}`, 'head', [s * 7.2, 136, 0.5], [s < 0 ? -16 : 5, 132, -6], [s < 0 ? -5 : 16, 144, 4], ({ branchRod, point }) => {
      branchRod([
        [s * 7.0, 135.5, 0.5, 1.5],
        [s * 9.8, 137.0, -1.0, 1.25],
        [s * 12.6, 138.8, -2.6, 0.90],
        [s * 14.5, 140.4, -3.8, 0.58],
      ], (x, y, z) => ({
        color: z >= -0.5 && Math.abs(x) >= 8 && Math.abs(x) <= 11 ? PAL.earConcha : skinBirch(x, y, z),
        mat: 'skin_living',
      }), 'skin_living');
      point(s * 15, 141, -4, skinBirchWarm(s * 15, 141, -4), 'skin_living');
    });
  }

  // 7. GRACEFUL BIRCH ARMS, COILED VINE BRACERS & SCULPTED 5-FINGER HANDS (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 14.8;
    const elbowX = s * 17.0;
    const plugX = s * 10.5;
    const armXLo = Math.floor(Math.min(plugX, sx, elbowX)) - 5;
    const armXHi = Math.ceil(Math.max(plugX, sx, elbowX)) + 5;

    partMat(`arm_${side}_upper`, 'torso', [sx, 111, 0.5], [armXLo, 79, -6], [armXHi, 118, 7], ({ branchRod }) => {
      branchRod([
        [plugX, 111.5, 0.5, 3.8],
        [sx, 111.5, 0.5, 4.1],
        [s * 16.0, 102.0, 0.2, 3.5],
        [elbowX, 92.0, 0.0, 3.2],
        [elbowX, 82.0, 0.5, 3.0],
      ], (x, y, z) => {
        if (y >= 106) return { color: leafClusterShade(x, y, z, 1).color, mat: 'skin_living' };
        return birchSkinShade(x, y, z);
      }, 'skin_living');
    });

    partMat(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 84, 0.5], [Math.floor(elbowX) - 6, 51, -6], [Math.ceil(elbowX) + 6, 90, 12], ({ branchRod, point, fillEllipsoid }) => {
      // Tapered forearm wrapped in helical living vine bracer + blossom accent
      branchRod([
        [elbowX, 87.0, 0.5, 3.0],
        [elbowX, 84.0, 0.5, 3.0],
        [elbowX, 74.0, 2.2, 2.7],
        [elbowX, 65.0, 4.0, 2.3],
      ], (x, y, z) => {
        if (y <= 78 && y >= 66) {
          const theta = Math.atan2(z - 2.5, x - elbowX);
          const helix = Math.sin(theta * 2 + y * 0.75);
          if (helix > 0.35) {
            if (y >= 70 && y <= 72 && z >= 4) return { color: primaryPetal(x, y, z), mat: 'skin_living' };
            return { color: vineStem(x, y, z), mat: 'skin_living' };
          }
          if (helix > 0.15 && y % 3 === 0) return { color: primaryLeaf(x, y, z), mat: 'skin_living' };
        }
        return birchSkinShade(x, y, z);
      }, 'skin_living');

      // Sculpted pale-birch hand: contoured palm + opposable thumb + 4 staggered distinct fingers!
      const hx = Math.round(elbowX);
      fillEllipsoid(hx, 61.5, 4.8, 2.2, 3.4, 1.5, () => ({ color: skinBirch(hx, 61, 5), mat: 'skin_living' }), 2.2);
      // Opposable thumb curving gracefully forward & medially
      branchRod([
        [hx - s * 1.4, 62.5, 5.4, 0.85],
        [hx - s * 2.4, 60.0, 6.8, 0.72],
        [hx - s * 2.8, 58.2, 7.6, 0.58],
      ], () => ({ color: skinBirchWarm(hx, 60, 7), mat: 'skin_living' }), 'skin_living');
      // 4 distinct delicately curved fingers (index, middle, ring, pinky in natural lengths)
      const fingerSpecs = [
        { dx: -s * 1.4, len: 5.2, zTip: 6.8 }, // index
        { dx: -s * 0.4, len: 5.8, zTip: 7.0 }, // middle
        { dx: s * 0.6, len: 5.3, zTip: 6.7 },  // ring
        { dx: s * 1.5, len: 4.2, zTip: 6.2 },  // pinky
      ];
      for (const f of fingerSpecs) {
        const fx = Math.round(hx + f.dx);
        for (let step = 0; step <= Math.round(f.len); step += 1) {
          const ft = step / f.len;
          const fy = Math.round(58.5 - step);
          const fz = Math.round(5.2 + ft * (f.zTip - 5.2));
          point(fx, fy, fz, ft > 0.7 ? skinBirchWarm(fx, fy, fz) : skinBirch(fx, fy, fz), 'skin_living');
        }
      }
    });
  }

  // 8. CONTOURED BIRCH LEGS & ANATOMICALLY GROUNDED ROOT-LACED WOODLAND FEET (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 6.8;
    const hipPlugX = s * 4.4;
    const legXLo = Math.floor(Math.min(hipPlugX, hx)) - 6;
    const legXHi = Math.ceil(Math.max(hipPlugX, hx)) + 6;

    partMat(`leg_${side}_upper`, 'pelvis', [hx, 68, 0], [legXLo, 32, -7], [legXHi, 77, 7], ({ branchRod }) => {
      branchRod([
        [hipPlugX, 72.5, 0.0, 4.6],
        [hx, 68.0, 0.0, 4.9],
        [hx, 54.0, 0.5, 4.3],
        [hx, 40.0, 0.6, 3.7],
        [hx, 35.0, 0.5, 3.5],
      ], birchSkinShade, 'skin_living');
    });

    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 37, 0.5], [Math.floor(hx) - 6, 5, -7], [Math.ceil(hx) + 6, 42, 7], ({ branchRod }) => {
      // Anatomically contoured calf muscle tapering down to delicate ankle with climbing root-vines
      branchRod([
        [hx, 39.5, 0.5, 3.5],
        [hx, 37.0, 0.5, 3.5],
        [hx, 28.0, -0.4, 3.7],
        [hx, 18.0, -0.2, 2.9],
        [hx, 9.0, 0.0, 2.6],
        [hx, 6.5, 0.0, 2.7],
      ], (x, y, z) => {
        if (y <= 25) {
          const theta = Math.atan2(z, x - hx);
          const wrap = Math.sin(theta * 2 + y * 0.55);
          if (wrap > 0.58) return { color: vineStem(x, y, z), mat: 'skin_living' };
          if (wrap > 0.44 && y % 5 === 0 && z >= 1) return { color: primaryLeaf(x, y, z), mat: 'skin_living' };
        }
        return birchSkinShade(x, y, z);
      }, 'skin_living');
    });

    // Anatomically grounded woodland foot flush at y = 0 (heel, arch, sculpted toes & root-bark sole)
    partMat(`leg_${side}_foot`, `leg_${side}_lower`, [hx, 8, 0.0], [Math.floor(hx) - 5, 0, -6], [Math.ceil(hx) + 5, 12, 12], ({ point, branchRod }) => {
      const fx = Math.round(hx);
      // Ankle socket plug welding smoothly into shin across LOD0 & LOD1
      branchRod([
        [fx, 10.5, 0.0, 2.5],
        [fx, 7.5, 0.2, 2.7],
        [fx, 4.2, 1.5, 2.8],
      ], (x, y, z) => ({ color: y >= 5 && y <= 7 && Math.abs(z) >= 2 ? vineStem(x, y, z) : birchSkinShade(x, y, z).color, mat: 'timber' }), 'timber');

      // Contoured foot arch, instep, forefoot & distinct sculpted toe row (y = 0..5, z = -4..10)
      for (let z = -4; z <= 10; z += 1) {
        const t = (z + 4) / 14;
        const halfW = z < 0 ? 2.5 : (z <= 7 ? 2.6 + (z / 7) * 0.8 : 3.2 - (z - 7) * 0.45);
        const topY = z < 1 ? 6 - Math.max(0, -z) * 0.4 : Math.max(2.4, 5.8 - (z - 1) * 0.36);
        const x0 = Math.round(fx - halfW);
        const x1 = Math.round(fx + halfW);
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - fx) / Math.max(0.5, halfW);
          for (let y = 0; y <= Math.round(topY); y += 1) {
            // Subtle curved toe tips (staggered big toe medially, shorter outer toes laterally)
            if (z >= 9 && (x - fx) * s > 1.2) continue;
            if (z === 10 && (x - fx) * s > 0.2) continue;
            // Ground-flush woven root-bark sandal sole (y = 0..1)
            if (y <= 1) {
              const isRim = Math.abs(dx) > 0.72 || z === -4 || z >= 9;
              point(x, y, z, isRim ? twigBark(x, y, z) : rootBark(x, y, z), 'timber');
            } else {
              // Crossed living vine sandal straps over the birch instep
              const isStrap = (y >= Math.round(topY) - 1) && (Math.abs((x - fx) + (z - 3)) <= 1 || Math.abs((x - fx) - (z - 3)) <= 1) && z >= 1 && z <= 6;
              if (isStrap) {
                point(x, y, z, vineStem(x, y, z), 'timber');
              } else {
                point(x, y, z, z >= 8 ? skinBirchWarm(x, y, z) : skinBirch(x, y, z), 'timber');
              }
            }
          }
        }
      }
      // Delicate leaf & blossom accent over instep
      point(fx, 6, 4, brightLeaf(fx, 6, 4), 'timber');
      point(fx - s, 5, 5, primaryLeaf(fx - s, 5, 5), 'timber');
      if (isBlooming) point(fx, 6, 5, primaryPetal(fx, 6, 5), 'timber');
    });
  }

  const handle = kernel.complete();
  // Species-specific graceful woodland biped motion polish for legacy locomotion & expressive cues:
  // guarantees 0 single-step pops across walk/run/prowl/backstep/crouch and smooth flowing hair!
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

  // Exact FK sole height relative to pelvis pivot (y = 72*vs = 0.864m) for zero-penetration grounding
  const legSoleMinYRel = (pRx, hip, knee, foot) => {
    const t1 = pRx + hip;
    const t2 = t1 + knee;
    const t3 = t2 + foot;
    const ankleYRel = -(4 * vs * Math.cos(pRx) + 31 * vs * Math.cos(t1) + 29 * vs * Math.cos(t2));
    const soleDip = 8 * vs * Math.cos(t3) + Math.max(0, 10 * vs * Math.sin(t3), -4 * vs * Math.sin(t3));
    return ankleYRel - soleDip;
  };
  const pelvisPivotY = 72 * vs;

  handle.animate = (t, clip = 'idle', params) => {
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

    if (key === 'walk' || key === 'prowl' || key === 'backstep' || key === 'run') {
      // Smooth C1 bipedal gait with analytic sole-level pelvis grounding (0 penetration, 0 hover, 0 pops!)
      const isRun = key === 'run';
      const isProwl = key === 'prowl';
      const isBack = key === 'backstep';
      const period = isRun ? 0.80 : isProwl ? 1.35 : isBack ? 0.90 : 1.20;
      const dir = isBack ? -1 : 1;
      const w = (t / period) * Math.PI * 2.0;
      const sL = Math.sin(w);
      const sR = Math.sin(w + Math.PI);
      const strideAmp = isRun ? 0.44 : isProwl ? 0.28 : isBack ? 0.24 : 0.32;
      const kneeAmp = isRun ? 0.62 : isProwl ? 0.42 : isBack ? 0.34 : 0.44;
      const baseKnee = isProwl ? 0.28 : 0.06;
      const pRx = isProwl ? 0.14 : (isRun ? 0.10 : 0.03);

      // Left & right legs: smooth sinusoidal hip swing + natural rear knee bend + level sole pitch
      const lHip = dir * strideAmp * sL - (isProwl ? 0.24 : 0);
      const rHip = dir * strideAmp * sR - (isProwl ? 0.24 : 0);
      const lKnee = baseKnee + kneeAmp * Math.pow(Math.max(0, -Math.cos(w)), 1.3);
      const rKnee = baseKnee + kneeAmp * Math.pow(Math.max(0, Math.cos(w)), 1.3);
      const lFoot = -(pRx + lHip + lKnee * 0.72) * 0.78;
      const rFoot = -(pRx + rHip + rKnee * 0.72) * 0.78;

      const minSoleRel = Math.min(
        legSoleMinYRel(pRx, lHip, lKnee, lFoot),
        legSoleMinYRel(pRx, rHip, rKnee, rFoot),
      );
      const pelvisDy = -(pelvisPivotY + minSoleRel);

      setJ('pelvis', pRx, 0.07 * sL, 0.04 * sL, pelvisDy, 0);
      setJ('torso', isProwl ? 0.16 : (isRun ? 0.10 : 0.03), -0.10 * sL, -0.04 * sL);
      setJ('neck_0', isProwl ? -0.14 : -0.03, 0.04 * sL, 0);
      setJ('head', isProwl ? -0.10 : -0.02, 0.04 * sL, 0);
      setJ('hair_0', 0.04 + (isRun ? 0.09 : 0.04) * Math.abs(Math.cos(w)), 0.05 * sL, 0.03 * sL);
      setJ('hair_1', 0.05 + (isRun ? 0.10 : 0.05) * Math.abs(Math.sin(w)), 0.07 * sL, 0.04 * sL);

      // Opposite arm counter-swing (elbows strictly <= 0 forward flexion!)
      const armAmp = isRun ? 0.52 : isProwl ? 0.26 : 0.32;
      setJ('arm_L_upper', -dir * armAmp * sL, 0, -0.08);
      setJ('arm_L_lower', -(isRun ? 0.68 : 0.28) - 0.18 * Math.max(0, -dir * sL), 0, 0);
      setJ('arm_R_upper', -dir * armAmp * sR, 0, 0.08);
      setJ('arm_R_lower', -(isRun ? 0.68 : 0.28) - 0.18 * Math.max(0, -dir * sR), 0, 0);

      setJ('leg_L_upper', lHip, 0, -0.02);
      setJ('leg_L_lower', lKnee, 0, 0);
      setJ('leg_L_foot', lFoot, 0, 0);
      setJ('leg_R_upper', rHip, 0, 0.02);
      setJ('leg_R_lower', rKnee, 0, 0);
      setJ('leg_R_foot', rFoot, 0, 0);
    } else if (key === 'crouch') {
      // Grounded woodland crouch: analytic pelvisDrop keeps both soles flush at y = 0.000m on every frame!
      const env = Math.min(1, elapsed / 0.35);
      const breath = Math.sin(t * 2.4) * 0.02;
      const pRx = 0.18 * env;
      const hip = -0.78 * env;
      const knee = 1.20 * env;
      const foot = -(pRx + hip + knee);
      const pelvisDy = -(pelvisPivotY + legSoleMinYRel(pRx, hip, knee, foot));

      setJ('pelvis', pRx, 0, 0, pelvisDy, -0.02 * env);
      setJ('torso', 0.22 * env + breath, 0, 0);
      setJ('neck_0', -0.18 * env, 0, 0);
      setJ('head', -0.16 * env, 0.05 * Math.sin(t * 1.4), 0);
      setJ('hair_0', 0.06 * env, 0, 0);
      setJ('hair_1', 0.06 * env, 0, 0);
      setJ('arm_L_upper', -0.32 * env, 0, -0.14 * env);
      setJ('arm_L_lower', -0.58 * env, 0, 0);
      setJ('arm_R_upper', -0.32 * env, 0, 0.14 * env);
      setJ('arm_R_lower', -0.58 * env, 0, 0);
      setJ('leg_L_upper', hip, 0, -0.06 * env);
      setJ('leg_L_lower', knee, 0, 0);
      setJ('leg_L_foot', foot, 0, 0);
      setJ('leg_R_upper', hip, 0, 0.06 * env);
      setJ('leg_R_lower', knee, 0, 0);
      setJ('leg_R_foot', foot, 0, 0);
    } else if (key === 'special' || key === 'roar') {
      const env = Math.sin(Math.min(1, elapsed / 1.0) * Math.PI);
      setJ('arm_L_upper', -0.82 * env, 0, -0.38 * env);
      setJ('arm_L_lower', -0.35 * env, 0, 0);
      setJ('arm_R_upper', -0.82 * env, 0, 0.38 * env);
      setJ('arm_R_lower', -0.35 * env, 0, 0);
      setJ('hair_0', 0.20 * env + 0.05 * Math.sin(t * 4.2), 0, 0);
      setJ('hair_1', 0.16 * env + 0.07 * Math.cos(t * 4.2), 0, 0);
    } else if (key === 'idle') {
      // Gentle living woodland breathing & subtle hair sway
      const b = Math.sin(t * 2.1);
      setJ('hair_0', 0.04 + 0.03 * b, 0.03 * Math.sin(t * 1.4), 0);
      setJ('hair_1', 0.04 + 0.04 * Math.sin(t * 2.1 - 0.5), 0.04 * Math.sin(t * 1.4 - 0.4), 0);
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
  const handle = buildDryadBaseRig(resolvedId, resolvedCtx);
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
  min: Object.freeze({ x: -0.288, y: 0, z: -0.306 }),
  max: Object.freeze({ x: 0.288, y: 1.872, z: 0.198 }),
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
  makeSocket('back.high', 'torso', 0.0, 0.360, -0.144),
  makeSocket('head', 'head', 0.0, 0.264, 0.0),
]);

const DRYAD_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '树精灵森灵',
  nameEn: 'Dryad Grovekeeper',
  lore: '与百年母树命脉相连的优雅森灵，常栖息于深林古木、幽谷林地与清溪岸畔，白桦嫩木肤色、嫩叶藤蔓长发垂落，身着花瓣青叶编织裙摆与小枝花冠。',
  tags: ['fauna', 'creature', 'creature_family', 'dryad', 'biped', 'deep_forest', 'grove', 'river'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 5,
    maxHp: 48,
    ac: 14,
    speed: 9.5,
    abilities: { STR: 10, DEX: 15, CON: 12, INT: 14, WIS: 16, CHA: 17 },
    actions: ['thorn_vine_lash', 'blossom_charm', 'grove_root_bind'],
    xpReward: 260,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildDryadBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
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
  name: '树精灵森灵',
  nameEn: 'Dryad Grovekeeper',
  lore: '与百年母树命脉相连的优雅森灵，常栖息于深林古木、幽谷林地与清溪岸畔，白桦嫩木肤色、嫩叶藤蔓长发垂落，身着花瓣青叶编织裙摆与小枝花冠。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'dryad',
    'biped',
    'deep_forest',
    'grove',
    'river',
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
    declaredVertices: 62000,
    maxDrawCalls: 24,
    declaredDrawCalls: 24,
    sharedMaterialKeys: Object.freeze([
      'skin_living',
      'foliage',
      'timber',
      'silk',
      'eye_cornea',
      'eyelid_skin',
    ]),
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
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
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
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 5,
    maxHp: 48,
    ac: 14,
    speed: 9.5,
    abilities: Object.freeze({ STR: 10, DEX: 15, CON: 12, INT: 14, WIS: 16, CHA: 17 }),
    actions: Object.freeze(['thorn_vine_lash', 'blossom_charm', 'grove_root_bind']),
    xpReward: 260,
  }),
  polymorphicInstance: DRYAD_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
