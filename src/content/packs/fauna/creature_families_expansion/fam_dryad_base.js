/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_dryad_base.js
 * Session 5 Phase 4 (Wave P4F04 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_dryad_base` (pack_fauna_creature_families_expansion).
 *
 * Sculpted Dryad Grovekeeper (`树精灵森灵` / `Dryad Grovekeeper`):
 * - Graceful woodland spirit bound to an ancient mother-tree (`deep_forest` /
 *   `grove` / `river`): warm pale birch-sapwood skin, slender pointed elven
 *   ears, luminous emerald eyes, and a woven twig-and-blossom circlet crown.
 * - Cascading 2-segment leafy vine hair (`hair_0`, `hair_1`), layered petal
 *   and fresh-leaf woven skirt over slender birch legs, coiled vine bracers
 *   around the forearms, and root-laced feet grounded flush at y = 0 across
 *   both LOD0 and LOD1.
 * - Strictly mirrored `L = -X, R = +X`, wired with `JointConstraints`
 *   (`jointLimits`) and `MOTION_FIT` (`preset: 'humanoid'`).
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
      lashHex: "#221b18",
      eyelidHex: "#463826",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.5,
      eyeGlowHex: "#9ee85c",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.054,
        0.108,
        0.072
      ],
      "max": [
        -0.018,
        0.144,
        0.09
      ]
    },
    "center": [
      -0.036,
      0.126,
      0.081
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "Round",
    "irisHex": "#4ad68c",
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
        0.036,
        0.108,
        0.072
      ],
      "max": [
        0.072,
        0.144,
        0.09
      ]
    },
    "center": [
      0.054,
      0.126,
      0.081
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "Round",
    "irisHex": "#4ad68c",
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
export const VOXEL_SIZE = 0.018;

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
  strideHz: 1.60,
  sway: 0.044,
  lateral: 0.022,
  counter: 0.088,
  tailLag: 0.45,
  crestLag: 0.26,
  breathHz: 0.42,
  breath: 0.009,
  curiosity: 0.30,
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

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -5.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -5.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 1.0 * VOXEL_SIZE, 8.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -15.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -15.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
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
      structuralSummary: 'Birch-sapwood forest dryad with cascading leafy vine hair, petal-and-leaf woven skirt, twig flower crown, and coiled vine wrist wraps.',
    }),
    Object.freeze({
      key: 'common_blooming_plain',
      look: Object.freeze({ familyId: 'dryad', rank: 'common', specialty: null, form: 'blooming', regional: null }),
      structuralSummary: 'Spring-blooming dryad adorned with dense blush and ivory blossom clusters along the twig crown, vine tresses, and layered petal skirt.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'dryad', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Elder grovekeeper with taller branching twig circlet, lush moss shoulder garlands, and gilded heartwood highlights.',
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
  back: 4,
  tip: 9,
  lipY: 85,
  throat: 0x3b2a22,
  palate: 0x8f5b52,
  tongue: 0xc27a74,
  gum: 0x7d4c45,
  teeth: 0xf4efe4,
  baleen: false,
});

const DRYAD_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.22], ry: [-0.26, 0.26], rz: [-0.16, 0.16] }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.30, 0.30], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', false, { rx: [-0.36, 0.40], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  ear_L: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.16, 0.12] }),
  ear_R: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.12, 0.16] }),
  hair_0: jointLimits('tail', false, { rx: [-0.18, 0.46], ry: [-0.28, 0.28], rz: [-0.22, 0.22] }),
  hair_1: jointLimits('tail', false, { rx: [-0.22, 0.52], ry: [-0.32, 0.32], rz: [-0.24, 0.24] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.15, 0.90], ry: [-0.45, 0.45], rz: [-0.65, 0.30] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.15, 0.90], ry: [-0.45, 0.45], rz: [-0.30, 0.65] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.25, 0.16], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.25, 0.16], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  leg_L_upper: jointLimits('hip', false, { rx: [-0.84, 0.80], ry: [-0.20, 0.20], rz: [-0.22, 0.16] }),
  leg_R_upper: jointLimits('hip', false, { rx: [-0.84, 0.80], ry: [-0.20, 0.20], rz: [-0.16, 0.22] }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_L_foot: jointLimits('ankle', false, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_R_foot: jointLimits('ankle', false, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const skinBirch = paint('plaster', 0xe6decb);
const skinBirchGrain = paint('timber', 0xc9be9f);
const twigBark = paint('timber', 0x6b4f38);
const rootBark = paint('timber', 0x4f3b2a);
const leafFresh = paint('fur', 0x4c9a4a);
const leafDeep = paint('fur', 0x2f6d34);
const leafAutumn = paint('fur', 0xc86428);
const leafGold = paint('fur', 0xdca030);
const vineStem = paint('timber', 0x3b5e2b);
const petalBlush = paint('silk', 0xf2b5c4);
const petalIvory = paint('silk', 0xf8f1dc);
const petalCoral = paint('silk', 0xe88b7a);

const PAL = Object.freeze({
  emeraldEye: 0x34d399,
  emeraldBright: 0xa7f3d0,
  eyeGlint: 0xffffff,
  lipRose: 0xc27b76,
  budGold: 0xf6d365,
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

function fillBox(draw, x0, y0, z0, x1, y1, z1, colFn, matKey) {
  const ix0 = Math.round(Math.min(x0, x1));
  const ix1 = Math.round(Math.max(x0, x1));
  const iy0 = Math.round(Math.min(y0, y1));
  const iy1 = Math.round(Math.max(y0, y1));
  const iz0 = Math.round(Math.min(z0, z1));
  const iz1 = Math.round(Math.max(z0, z1));
  for (let x = ix0; x <= ix1; x++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        const col = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        if (col) {
          if (matKey !== undefined) draw.point(x, y, z, col, matKey);
          else draw.point(x, y, z, col);
        }
      }
    }
  }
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
  const accentLeaf = isAutumn ? leafGold : leafDeep;
  const primaryPetal = isAutumn ? petalCoral : petalBlush;

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: ORAL_META,
    limits: DRYAD_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'special' || clip === 'roar') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.78;
          n.rotation.z += n.name === 'arm_L_upper' ? -0.36 : 0.36;
        } else if (n.name === 'hair_0' || n.name === 'hair_1') {
          n.rotation.x = 0.24 + 0.08 * Math.sin(t * 4.5);
        }
      } else if (clip === 'run' || clip === 'walk') {
        const freq = clip === 'run' ? 6.8 : 3.4;
        if (n.name === 'hair_0') n.rotation.x = 0.18 + 0.07 * Math.sin(t * freq);
        else if (n.name === 'hair_1') n.rotation.x = 0.16 + 0.09 * Math.cos(t * freq);
      } else if (clip === 'attack_claw_l' && (n.name === 'arm_L_upper' || n.name === 'arm_L_lower')) {
        n.rotation.x -= 0.72 * Math.abs(Math.sin(t * 5.8));
      } else if (clip === 'attack_claw_r' && (n.name === 'arm_R_upper' || n.name === 'arm_R_lower')) {
        n.rotation.x -= 0.72 * Math.abs(Math.sin(t * 5.8));
      }
    },
  });

  const part = sculptor(kernel);
  const partMat = (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    kernel.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color) =>
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, stepsPerSeg: 44 },
        );
      draw({ point, clear, rod });
    });
  };

  // 1. PELVIS ([0, 48, 0]): Slender birch waist wrapped in vine sash & layered petal-and-leaf skirt
  part('pelvis', 'root', [0, 48, 0], [-12, 27, -11], [12, 56, 11], (draw) => {
    draw.rod(
      [
        [0, 44, 0, 7.2],
        [0, 49, 0, 7.5],
        [0, 54, 0, 6.6],
      ],
      (x, y, z) => ((x + y) % 5 === 0 ? skinBirchGrain(x, y, z) : skinBirch(x, y, z)),
    );

    // Woven vine waist belt with floral buds (y = 50..53)
    fillBox(draw, -8, 50, -7, 8, 53, 7, (x, y, z) => {
      if (Math.abs(x) < 6 && Math.abs(z) < 5) return null;
      if (z >= 6 && Math.abs(x) <= 2 && y === 51) return primaryPetal(x, y, z);
      if (z >= 6 && x === 0 && y === 52) return PAL.budGold;
      return vineStem(x, y, z);
    });

    // Layered petal and fresh-leaf woven skirt flaring from hips (y = 29..50)
    for (let y = 29; y <= 50; y++) {
      const t = (50 - y) / 21;
      const rx = 7.4 + t * 3.8;
      const rz = 6.2 + t * 3.2;
      const ix = Math.ceil(rx);
      const iz = Math.ceil(rz);
      for (let x = -ix; x <= ix; x++) {
        for (let z = -iz; z <= iz; z++) {
          const d = Math.hypot(x / rx, z / rz);
          if (d < 0.72 || d > 1.04) continue;
          // Scalloped petal-hem silhouette along lower skirt edge
          const angle = Math.atan2(z, x);
          const scallop = Math.sin(angle * 6) * 2.2;
          if (y < 31 + scallop) continue;
          const isPetalBand = y <= 36 || (isBlooming && ((x + y + z) % 5 === 0));
          const isIvoryTrim = y <= 33 && Math.abs(Math.sin(angle * 3)) > 0.72;
          const col = isIvoryTrim
            ? petalIvory(x, y, z)
            : (isPetalBand ? primaryPetal(x, y, z) : ((x + z) % 3 === 0 ? accentLeaf(x, y, z) : primaryLeaf(x, y, z)));
          draw.point(x, y, z, col);
        }
      }
    }
  });

  // 2. TORSO ([0, 55, 0]): Birch-sapwood torso draped in leaf bodice & mossy shoulder vines
  part('torso', 'pelvis', [0, 55, 0], [-14, 53, -10], [14, 83, 10], (draw) => {
    draw.rod(
      [
        [0, 55, 0, 6.4],
        [0, 64, 0, 8.0],
        [0, 73, 0, 9.2],
        [0, 79, 0.5, 5.8],
      ],
      (x, y, z) => {
        // Woven leaf bodice across midriff & chest, exposing birch collarbone & shoulders
        const isBodice = y <= 72 && (z >= 2 || z <= -2 || y <= 65);
        if (isBodice) {
          if (z >= 6 && Math.abs(x) <= 2 && (y === 68 || y === 69)) return primaryPetal(x, y, z);
          if (z >= 6 && Math.abs(x) === 1 && y === 70 && isBlooming) return petalIvory(x, y, z);
          return ((x + y) % 4 === 0) ? accentLeaf(x, y, z) : primaryLeaf(x, y, z);
        }
        return (Math.abs(x) % 4 === 0 && y % 3 === 0) ? skinBirchGrain(x, y, z) : skinBirch(x, y, z);
      },
    );

    // Leafy vine shoulder garlands framing upper arms (richer on veteran)
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 7.5, 75, 0, 3.2],
          [s * 10.5, 76, 0, 2.8],
        ],
        (x, y, z) => {
          if (isVeteran && y >= 77 && z >= 0) return PAL.budGold;
          if (isBlooming && y >= 77) return primaryPetal(x, y, z);
          return primaryLeaf(x, y, z);
        },
      );
    }
  });

  // 4. NECK_0 ([0, 79, 0.5]): Slender birch neck
  part('neck_0', 'torso', [0, 79, 0.5], [-4, 77, -4], [4, 86, 5], (draw) => {
    draw.rod(
      [
        [0, 78, 0.5, 3.0],
        [0, 84, 1.0, 2.7],
      ],
      skinBirch,
    );
  });

  // 5. HEAD ([0, 85, 1]): Serene birch-sapwood face, emerald eyes, vine hair cap & twig flower crown
  partMat('head', 'neck_0', [0, 85, 1], [-9, 82, -7], [9, 105, 10], (draw) => {
    draw.rod(
      [
        [0, 86, 1.0, 4.6],
        [0, 91, 1.0, 5.6],
        [0, 95, 0.5, 5.1],
      ],
      (x, y, z) => {
        const isHair = y >= 95 || z <= -2 || (y >= 93 && Math.abs(x) >= 3);
        if (isHair) {
          return (x + y) % 3 === 0 ? accentLeaf(x, y, z) : primaryLeaf(x, y, z);
        }
        return z <= 1 ? skinBirchGrain(x, y, z) : skinBirch(x, y, z);
      },
    );

    // Luminous emerald woodland eyes recessed 1 voxel at z = 5 behind z = 6 birch skull face (zero protruding goggles)
    for (const s of [-1, 1]) {
      const ex = s * 3;
      const xLo = Math.min(ex, ex - s);
      const xHi = Math.max(ex, ex - s);
      // Flush birch forehead, nose bridge & outer cheek rim at z = 6 (normal skin)
      fillBox(draw, xLo, 94, 5, xHi, 94, 6, primaryLeaf, 1);
      fillBox(draw, xLo, 89, 5, xHi, 89, 6, skinBirch, 1);
      for (let y = 90; y <= 93; y++) {
        draw.point(s * 1, y, 6, skinBirch(s * 1, y, 6), 1);
        draw.point(ex + s, y, 6, skinBirchGrain(ex + s, y, 6), 1);
      }
      // Carve open z = 5..8 aperture so z = 6 is air in front of cornea
      for (let x = xLo; x <= xHi; x++) {
        for (let y = 91; y <= 92; y++) {
          for (let z = 5; z <= 8; z++) draw.clear(x, y, z);
        }
      }
      // Solid dark orbital backing behind eye (z = 4)
      fillBox(draw, xLo, 90, 4, xHi, 93, 4, twigBark, 1);
      // Flush upper brow & lower lid at z = 5..6 (zero z = 7..8 protrusion)
      fillBox(draw, xLo, 93, 5, xHi, 93, 6, vineStem, 'eyelid_skin');
      fillBox(draw, xLo, 90, 5, xHi, 90, 6, skinBirchGrain, 'eyelid_skin');
      // Recessed emerald cornea at z = 5 (1 voxel behind z = 6 face)
      draw.point(ex, 91, 5, PAL.emeraldEye, 'eye_cornea');
      draw.point(ex - s, 91, 5, PAL.emeraldBright, 'eye_cornea');
      draw.point(ex, 92, 5, PAL.eyeGlint, 'eye_cornea');
      draw.point(ex - s, 92, 5, PAL.emeraldEye, 'eye_cornea');
    }

    // Gentle voxel-sculpted serene mouth seated flush inside z = 6 birch chin contour
    fillBox(draw, -1, 86, 5, 1, 86, 6, PAL.lipRose);

    // Woven twig flower crown circling brow with upright botanical sprigs
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const cx = Math.round(Math.cos(rad) * 6.2);
      const cz = Math.round(1 + Math.sin(rad) * 6.0);
      draw.point(cx, 96, cz, twigBark(cx, 96, cz));
      if (deg % 45 === 0) {
        draw.point(cx, 97, cz, deg % 90 === 0 ? primaryPetal(cx, 97, cz) : petalIvory(cx, 97, cz));
        if (isBlooming) draw.point(cx, 98, cz, PAL.budGold);
      }
    }

    // Small branching wooden crown twigs rising symmetrically from temples
    const twigTop = isVeteran ? 104 : 101;
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.5, 96, 2.5, 0.9],
          [s * 6.2, 99, 1.5, 0.8],
          [s * 7.2, twigTop, 0.5, 0.7],
        ],
        twigBark,
      );
      draw.point(s * 7, twigTop, 1, isVeteran ? PAL.budGold : primaryPetal(s * 7, twigTop, 1));
      draw.point(s * 6, 99, 2, primaryLeaf(s * 6, 99, 2));
    }
  });

  // 3. CASCADING 2-SEGMENT LEAFY VINE HAIR (`hair_0`, `hair_1`)
  part('hair_0', 'head', [0, 88, -5], [-10, 56, -13], [10, 96, 0], (draw) => {
    // Solid crown-root anchor overlapping the rear of head across LOD0 & LOD1
    fillBox(draw, -4, 86, -6, 4, 94, -1, (x, yy, z) => ((x + yy) % 3 === 0 ? accentLeaf(x, yy, z) : primaryLeaf(x, yy, z)));
    for (let y = 58; y <= 94; y++) {
      const t = (94 - y) / 36;
      const halfW = Math.round(5.5 + t * 3.2);
      const zBack = Math.round(-6 - t * 4.2);
      // Solid 2-vox thick cascading vine tresses with interspersed leaves & blossoms
      fillBox(draw, -halfW, y, zBack - 1, halfW, y, zBack, (x, yy, z) => {
        if ((isBlooming || isVeteran) && Math.abs(x) % 4 === 1 && yy % 7 === 0) {
          return yy % 14 === 0 ? petalIvory(x, yy, z) : primaryPetal(x, yy, z);
        }
        if ((x + yy) % 4 === 0) return vineStem(x, yy, z);
        return ((x * 2 + yy) % 3 === 0) ? accentLeaf(x, yy, z) : primaryLeaf(x, yy, z);
      });
    }
  });

  part('hair_1', 'hair_0', [0, 58, -10], [-11, 30, -17], [11, 60, -8], (draw) => {
    for (let y = 32; y <= 58; y++) {
      const t = (58 - y) / 26;
      const halfW = Math.round(8.2 - t * 2.4);
      const zBack = Math.round(-10 - t * 3.8);
      fillBox(draw, -halfW, y, zBack - 1, halfW, y, zBack, (x, yy, z) => {
        if (yy <= 35 && Math.abs(x) % 2 === 0) return primaryPetal(x, yy, z);
        if ((x + yy) % 5 === 0) return vineStem(x, yy, z);
        return (yy % 2 === 0) ? primaryLeaf(x, yy, z) : accentLeaf(x, yy, z);
      });
    }
  });

  // 6. SLENDER POINTED FOREST-SPIRIT EARS (`ear_L`, `ear_R`, strictly mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 5.2, 91, 0], [s < 0 ? -12 : 4, 89, -4], [s < 0 ? -4 : 12, 96, 3], (draw) => {
      draw.rod(
        [
          [s * 5.2, 91.0, 0.5, 1.2],
          [s * 7.6, 92.2, -0.8, 0.9],
          [s * 9.4, 93.6, -2.0, 0.7],
        ],
        skinBirch,
      );
    });
  }

  // 7. GRACEFUL BIRCH ARMS WITH COILED VINE WRIST WRAPS (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 10.5;
    const elbowX = s * 12.2;
    const plugX = s * 7.2;
    const armXLo = Math.floor(Math.min(plugX, sx, elbowX)) - 4;
    const armXHi = Math.ceil(Math.max(plugX, sx, elbowX)) + 4;

    part(`arm_${side}_upper`, 'torso', [sx, 74, 0.5], [armXLo, 52, -4], [armXHi, 79, 5], (draw) => {
      draw.rod(
        [
          [plugX, 74.5, 0.5, 2.8],
          [sx, 74.5, 0.5, 3.0],
          [elbowX, 65.0, 0.0, 2.5],
          [elbowX, 54.5, 0.5, 2.4],
        ],
        (x, y, z) => (y >= 70 ? primaryLeaf(x, y, z) : skinBirch(x, y, z)),
      );
    });

    part(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 56.5, 0.5], [Math.floor(elbowX) - 4, 37, -4], [Math.ceil(elbowX) + 4, 62, 8], (draw) => {
      draw.rod(
        [
          [elbowX, 59.0, 0.5, 2.4],
          [elbowX, 56.5, 0.5, 2.4],
          [elbowX, 49.0, 2.0, 2.1],
          [elbowX, 43.0, 3.5, 1.9],
        ],
        (x, y, z) => {
          // Spiral coiled living vine bracer wrapping around forearm & wrist
          const spiral = Math.abs((y + Math.round(x) + z) % 4);
          if (y <= 52 && y >= 43 && spiral <= 1) {
            return (y === 46 && z >= 3) ? primaryPetal(x, y, z) : vineStem(x, y, z);
          }
          return skinBirch(x, y, z);
        },
      );
      // Graceful pale-birch hand with slender fingers
      const hx = Math.round(elbowX);
      fillBox(draw, hx - 1, 39, 3, hx + 1, 42, 5, skinBirch);
      for (const dx of [-1, 0, 1]) {
        fillBox(draw, hx + dx, 38, 5, hx + dx, 39, 6, skinBirchGrain);
      }
    });
  }

  // 8. SLENDER BIRCH LEGS & ROOT-LACED WOODLAND FEET FLUSH AT y = 0 (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 4.6;
    const hipPlugX = s * 3.0;
    const legXLo = Math.floor(Math.min(hipPlugX, hx)) - 4;
    const legXHi = Math.ceil(Math.max(hipPlugX, hx)) + 4;

    part(`leg_${side}_upper`, 'pelvis', [hx, 45, 0], [legXLo, 21, -5], [legXHi, 52, 5], (draw) => {
      draw.rod(
        [
          [hipPlugX, 49.0, 0.0, 3.3],
          [hx, 45.5, 0.0, 3.4],
          [hx, 35.0, 0.5, 2.9],
          [hx, 23.0, 0.5, 2.6],
        ],
        skinBirch,
      );
    });

    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 25.0, 0.5], [Math.floor(hx) - 4, 3, -5], [Math.ceil(hx) + 4, 29, 5], (draw) => {
      draw.rod(
        [
          [hx, 27.0, 0.5, 2.6],
          [hx, 25.0, 0.5, 2.5],
          [hx, 15.0, 0.0, 2.2],
          [hx, 5.5, 0.0, 2.2],
          [hx, 3.5, 0.0, 2.1],
        ],
        (x, y, z) => {
          // Twining ankle & calf root-vines climbing up from the feet
          if (y <= 17 && (y + Math.round(x) + z) % 4 === 0) return vineStem(x, y, z);
          if (y === 14 && z >= 2) return primaryLeaf(x, y, z);
          return skinBirch(x, y, z);
        },
      );
    });

    // Root-laced woodland foot grounded flat at y = 0 (2-vox thick sole + ankle socket plug for LOD1 stability)
    part(`leg_${side}_foot`, `leg_${side}_lower`, [hx, 5.5, 0.0], [Math.floor(hx) - 4, 0, -4], [Math.ceil(hx) + 4, 9, 9], (draw) => {
      const fx = Math.round(hx);
      fillBox(draw, fx - 2, 2, -2, fx + 2, 7, 4, (x, y, z) =>
        (y === 3 ? vineStem(x, y, z) : skinBirch(x, y, z)),
      );
      fillBox(draw, fx - 2, 0, -2, fx + 2, 1, 7, rootBark);
      draw.point(fx, 4, 4, primaryLeaf(fx, 4, 4));
    });
  }

  const handle = kernel.complete();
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
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.270, 0.072),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.270, 0.072),
  makeSocket('back.high', 'torso', 0.0, 0.378, -0.180),
  makeSocket('head', 'head', 0.0, 0.270, 0.0),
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.054, 0.108, 0.072]),
      max: Object.freeze([-0.018, 0.144, 0.09]),
    }),
    center: Object.freeze([-0.036, 0.126, 0.081]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'Round',
    irisHex: '#4ad68c',
    eyelidHex: '#5c7048',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.036, 0.108, 0.072]),
      max: Object.freeze([0.072, 0.144, 0.09]),
    }),
    center: Object.freeze([0.054, 0.126, 0.081]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'Round',
    irisHex: '#4ad68c',
    eyelidHex: '#5c7048',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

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
    declaredVertices: 40000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['matte_voxel']),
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
