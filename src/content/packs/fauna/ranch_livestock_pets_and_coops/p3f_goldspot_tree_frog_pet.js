/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_goldspot_tree_frog_pet.js
 * Session 5 Phase 3 - Wave P3F10 - Seat neon02
 *
 * Asset: `c8_rnch_goldspot_tree_frog_pet`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 金斑树蛙宠 / Gold-Spotted Tree Frog
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted vibrant emerald-leaf green amphibian (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with glossy damp dorsal sheen (`glaze`), organic golden dorsal
 *   spots, arched perched back, creamy inflated vocal throat sac, prominent glossy amber eyes
 *   with horizontal pupils, and compact tailless urostyle ridge.
 * - Wide articulated frog mouth and fleshy tongue via `oralSculpt` (`oral: mouth.meta`).
 * - Folded Z-spring muscular hind legs (`leg_{BL,BR}_{upper,lower,paw}`) and sturdy splayed
 *   forelimbs (`leg_{FL,FR}_{upper,lower,paw}`) ending in wide splayed amber-orange suction-pad
 *   toes grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
  loftAnatomical,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amphibian_frog",
  archetype: "digitigrade_predator",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0065,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#486042",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f5c842",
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
        -0.0455,
        0.026,
        0.0325
      ],
      "max": [
        -0.039,
        0.039,
        0.052
      ]
    },
    "center": [
      -0.04225,
      0.0325,
      0.04225
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0065,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e89a1c",
    "eyelidHex": "#3da142",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e89a1c",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0455,
        0.026,
        0.0325
      ],
      "max": [
        0.052,
        0.039,
        0.052
      ]
    },
    "center": [
      0.04875,
      0.0325,
      0.04225
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0065,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e89a1c",
    "eyelidHex": "#3da142",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e89a1c",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c8_rnch_goldspot_tree_frog_pet';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0065;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'attack_pounce',
  'backstep',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: true,
  nightGlow: false,
  moodTint: 0xe89a1c,
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.0455, 0.026, 0.0325], max: [-0.039, 0.039, 0.052] }, center: [-0.04225, 0.0325, 0.04225], facing: [-1, 0, 0], voxelSize: 0.0065, pupilShape: 'HorizontalRect', irisHex: '#e89a1c', eyelidHex: '#3da142', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.0455, 0.026, 0.0325], max: [0.052, 0.039, 0.052] }, center: [0.04875, 0.0325, 0.04225], facing: [1, 0, 0], voxelSize: 0.0065, pupilShape: 'HorizontalRect', irisHex: '#e89a1c', eyelidHex: '#3da142', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  speciesId: 'bear',
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['throat_croak', 'leaf_cling', 'bug_snap']),
  strideHz: 1.75,
  sway: 0.048,
  lateral: 0.032,
  counter: 0.044,
  tailLag: 0.25,
  crestLag: 0.22,
  breathHz: 0.62,
  breath: 0.016,
  curiosity: 0.45,
  idle: 'forage',
  windup: 0.24,
  strike: 0.12,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
});

// Vibrant emerald-leaf green & gold-spot tree frog palette (never 0)
const PAL = Object.freeze({
  leafShadow: 0x216328,
  leafDeep: 0x2e8234,
  leafEmerald: 0x3da142,
  leafBright: 0x52bd50,
  goldRim: 0xd69e1e,
  goldSpot: 0xefc034,
  goldBright: 0xf7dc62,
  bellyShade: 0xcbd9a8,
  bellyCream: 0xe3ebc6,
  throatSac: 0xf4f0c4,
  eyeAmber: 0xe89a1c,
  eyeGold: 0xf8c93c,
  eyePupil: 0x191410,
  eyeGlint: 0xfaf8f2,
  tympanum: 0x327636,
  toePad: 0xd16118,
  toeAmber: 0xe87b24,
  toeBright: 0xf6a03a,
  throat: 0x451d26,
  palate: 0x914252,
  gum: 0x2e2420,
  tongue: 0xe0768a,
});

// Organic golden dorsal spot centers in (x, z, radius) voxel space
const GOLD_SPOTS = Object.freeze([
  [0, -10, 2.5],
  [-5, -6, 2.3],
  [5, -6, 2.3],
  [-3, 1, 2.7],
  [3, 1, 2.7],
  [0, 6, 2.4],
  [-6, 4, 2.1],
  [6, 4, 2.1],
  [-4, 12, 2.0],
  [4, 12, 2.0],
  [0, 18, 1.9],
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function isGoldSpot(x, z) {
  for (let i = 0; i < GOLD_SPOTS.length; i++) {
    const [sx, sz, r] = GOLD_SPOTS[i];
    const dx = x - sx;
    const dz = z - sz;
    const d2 = dx * dx + dz * dz;
    if (d2 <= r * r) {
      return d2 <= (r * 0.55) * (r * 0.55) ? PAL.goldBright : PAL.goldSpot;
    }
  }
  return null;
}

function shadeFrogSkin(x, y, z, v = 0) {
  // Creamy vocal throat sac and pale underside
  if (v < -0.22) {
    return z >= 12 ? PAL.throatSac : (v < -0.45 ? PAL.bellyCream : PAL.bellyShade);
  }
  // Golden dorsal spots along arched back and flanks
  if (v > 0.12) {
    const spot = isGoldSpot(x, z);
    if (spot) return spot;
  }
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v > 0.58) return n > 0.45 ? PAL.leafBright : PAL.leafEmerald;
  if (v < 0.05) return PAL.leafDeep;
  return n > 0.65 ? PAL.leafBright : n > 0.25 ? PAL.leafEmerald : PAL.leafDeep;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.32, 0.34], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.34], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.3, 0.45], ry: [-0.35, 0.35], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.32, 0.42], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [-0.08, 0.65], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  vocal_sac: jointLimits('vocal_sac', false, { rx: [-0.22, 0.28], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  tongue: jointLimits('tongue', false, { rx: [-0.25, 0.25], ry: [-0.18, 0.18], rz: [-0.1, 0.1] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.15, 0.15], ry: [-0.15, 0.15], rz: [-0.12, 0.12] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.65, 0.65], ry: [-0.3, 0.3], rz: [-0.35, 0.35] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.75, 0.02], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.45, 0.45], ry: [-0.25, 0.25], rz: [-0.2, 0.2] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.65, 0.65], ry: [-0.3, 0.3], rz: [-0.35, 0.35] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.75, 0.02], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.45, 0.45], ry: [-0.25, 0.25], rz: [-0.2, 0.2] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.85, 0.75], ry: [-0.35, 0.35], rz: [-0.35, 0.35] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.85, 0.02], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.25, 0.25], rz: [-0.22, 0.22] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.85, 0.75], ry: [-0.35, 0.35], rz: [-0.35, 0.35] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.85, 0.02], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.55, 0.55], ry: [-0.25, 0.25], rz: [-0.22, 0.22] }),
});

// Plantigrade motionFit: 4 grounded suction-pad 3-bone limb chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 6.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 6.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([]),
});

// Continuous arched tree-frog axial profile [z, centreY, rx, ry] (-18 to +29)
const FROG_PROFILE = axialProfile([
  [-18, 10.2, 3.6, 3.0],
  [-14, 12.2, 7.4, 5.4],
  [-8, 14.0, 9.6, 6.8],
  [-2, 15.8, 10.6, 7.8],
  [4, 17.4, 10.8, 8.0],
  [10, 18.2, 10.0, 7.2],
  [15, 18.6, 9.8, 6.6],
  [20, 18.8, 9.4, 6.2],
  [25, 18.2, 7.2, 4.6],
  [29, 17.6, 3.6, 2.4],
]);

// Material-aware bone sculptor for glossy damp amphibian dorsal sheen
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const rod = (nodes, color, mat = 1) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, material: mat, stepsPerSeg: 44 }
        );
      };
      const loft = (profile, start, end, shade, opts = {}) => {
        if (opts.capStart || opts.capEnd) {
          const clipPoint = (x, y, z, color, mat = 1) => {
            if (Array.isArray(color)) point(x, y, z, color[0], color[1]);
            else point(x, y, z, color, mat);
          };
          clipPoint.clipBounds = { lo, hi };
          return loftAnatomical(
            clipPoint,
            profile,
            start,
            end,
            (x, y, z, v, u, info) => {
              const res = shade(x, y, z, v, u, info.depthBottom);
              if (res == null) return null;
              if (Array.isArray(res)) return { color: res[0], mat: res[1] };
              return { color: res, mat: 1 };
            },
            opts
          );
        }
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

/**
 * Draw splayed tree-frog toes with bulbous amber-orange suction pads flush at y = 0..2.
 */
function drawSuctionToes(point, baseX, baseZ, toeDirs) {
  for (const [dx, dz, len] of toeDirs) {
    for (let step = 0; step <= len; step++) {
      const tx = Math.round(baseX + dx * step);
      const tz = Math.round(baseZ + dz * step);
      const isTip = step >= len - 1;
      if (isTip) {
        fillBox(point, tx - 1, 0, tz - 1, tx + 1, 2, tz + 1, (x, y, z) => {
          if (Math.abs(x - tx) === 1 && Math.abs(z - tz) === 1 && y === 2) return null;
          if (y === 0) return PAL.toePad;
          return y === 2 ? PAL.toeBright : PAL.toeAmber;
        });
      } else {
        fillBox(point, tx, 0, tz, tx, 1, tz, (x, y) => (y === 0 ? PAL.toePad : PAL.toeAmber));
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(FROG_PROFILE, {
    hinge: [0, 17, 17],
    lip: () => 17.6,
    tip: 28,
    baleen: false,
    skin: (x, y, z) => (y < 16 ? PAL.throatSac : shadeFrogSkin(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 17, tip: 25 },
    lodStep: 2,
  });

  _w14WrapBones(
    rigHandle,
    () => 'skin_living',
    () => 'skin_living',
  );

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(FROG_PROFILE, -5, -1, 0.3, 2);
  const plugNeck = loftSocketPlug(FROG_PROFILE, 10, -1, 0.34, 2);
  const plugHead = loftSocketPlug(FROG_PROFILE, 15, -1, 0.36, 2);

  // 1. PELVIS: Low rounded frog hindquarters with gold-spotted emerald back
  partMat('pelvis', 'root', [0, 12, -10], [-12, 5, -20], [12, 24, 4], ({ loft }) => {
    loft(FROG_PROFILE, -18, -5, (x, y, z, v) => {
      if (v > 0.35) return [shadeFrogSkin(x, y, z, v), 'skin_living'];
      return shadeFrogSkin(x, y, z, v);
    }, { capStart: true, capEnd: true });
  });

  // 2. TORSO: Sleek arched frog back with prominent golden spots & creamy belly
  partMat('torso', 'pelvis', [0, 15, -5], [-13, 8, -9], [13, 29, 13], ({ loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeFrogSkin(x, y, z, 0));
    loft(FROG_PROFILE, -5, 10, (x, y, z, v) => {
      if (v > 0.35) return [shadeFrogSkin(x, y, z, v), 'skin_living'];
      return shadeFrogSkin(x, y, z, v);
    });
  });

  // 3. NECK_0: Short compact cervical bridge with pale creamy throat sac base
  partMat('neck_0', 'torso', [0, 18, 10], [-12, 10, 4], [12, 28, 22], ({ loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeFrogSkin(x, y, z, 0));
    loft(FROG_PROFILE, 10, 15, (x, y, z, v) => {
      if (v > 0.35) return [shadeFrogSkin(x, y, z, v), 'skin_living'];
      return shadeFrogSkin(x, y, z, v);
    }, { capStart: true, capEnd: true });
  });

  // 4. HEAD: Wide rounded frog head, high glossy amber eyes, tympanum eardrums & broad snout
  partMat('head', 'neck_0', [0, 19, 15], [-13, 13, 12], [13, 30, 31], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeFrogSkin(x, y, z, 0));
    loft(FROG_PROFILE, 15, 29, (x, y, z, v, u, depth) => {
      if (z >= 17) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (Math.abs(x) <= 3 && z <= 24 && (oral === PAL.throat || oral === PAL.palate || oral === PAL.gum)) return oral;
      }
      if (z === 27 && Math.abs(x) === 2 && y === 20) return PAL.leafShadow;
      if (v > 0.35) return [shadeFrogSkin(x, y, z, v), 'skin_living'];
      return shadeFrogSkin(x, y, z, v);
    });
    // Internal throat bulkhead (z=16..17) & vaulted palate roof strictly inside frog skull (z=19..22, zero exterior bleed)
    for (let z = 16; z <= 17; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 15; y <= 19; y += 1) {
          point(x, y, z, z === 17 ? mouth.meta.throat : PAL.leafShadow);
        }
      }
    }
    for (let z = 19; z <= 22; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = 18 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 14; y < roofY; y += 1) clear(x, y, z);
        point(x, roofY, z, PAL.palate);
      }
    }
    for (let z = 23; z <= 25; z += 1) {
      clear(0, 17, z);
    }

    // Prominent supraorbital eye domes with Option B Living Eyes at exact original coords
    for (const s of [-1, 1]) {
      fillBox(point, s * 6 - 2, 22, 18, s * 6 + 2, 28, 24, (x, y, z) => {
        const dx = x - s * 6;
        const dy = y - 24.5;
        const dz = z - 21;
        if (dx * dx + dy * dy + dz * dz > 11.5) return null;
        return [PAL.leafBright, 'skin_living'];
      });
      // 1) Clear recessed outer eye socket air cells
      for (let y = 23; y <= 26; y += 1) {
        for (let z = 20; z <= 22; z += 1) {
          clear(s * 8, y, z);
          clear(s * 9, y, z);
        }
      }
      // 3) Layered eye_cornea (amber-gold iris + horizontal pupil + glint)
      for (let y = 23; y <= 24; y += 1) {
        for (let z = 20; z <= 22; z += 1) {
          for (const dx of [6, 7]) {
            const col = dx === 7 && y === 24 && z === 22
              ? PAL.eyeGlint
              : y === 24 && z >= 20 && z <= 21
                ? PAL.eyePupil
                : y === 24 ? PAL.eyeGold : PAL.eyeAmber;
            point(s * dx, y, z, col, 'eye_cornea');
          }
        }
      }
      // 4) Upper eyelid shutter (eyelid_skin, 2x2x3 exposed)
      for (let y = 25; y <= 26; y += 1) {
        for (let z = 20; z <= 22; z += 1) {
          for (const dx of [6, 7]) point(s * dx, y, z, PAL.leafEmerald, 'eyelid_skin');
        }
      }

      // Subtle circular tympanum (eardrum) behind each eye
      fillBox(point, s * 9, 18, 15, s * 10, 20, 17, (x, y, z) => {
        if ((y === 18 || y === 20) && (z === 15 || z === 17)) return null;
        return PAL.tympanum;
      });
    }
  });

  // 5. JAW: Articulated wide lower frog jaw + internal tongue trough
  partMat('jaw', 'head', [0, 17, 17], [-9, 10, 14], [9, 19, 29], ({ point, clear, loft }) => {
    loft(FROG_PROFILE, 17, 28, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if ((Math.abs(x) >= 3 || z >= 23) && (c === PAL.tongue || c === PAL.gum || c === PAL.palate)) return PAL.throatSac;
      return c;
    });
    // Contoured internal tongue trough strictly inside jaw behind chin (z=19..22, x=-2..2, zero exterior bleed)
    for (let z = 19; z <= 22; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const floorY = 17 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 19; y += 1) clear(x, y, z);
        point(x, floorY, z, PAL.tongue);
        for (let y = 13; y < floorY; y += 1) point(x, y, z, PAL.throatSac);
      }
    }
  });

  // 5b. VOCAL_SAC: Inflatable pale butter-cream vocal throat sac tucked beneath chin
  partMat('vocal_sac', 'jaw', [0, 15, 17], [-7, 10, 14], [7, 16, 25], ({ point }) => {
    fillBox(point, -6, 11, 15, 6, 15, 24, (x, y, z) => {
      const dx = x / 6.0;
      const dy = (y - 13.5) / 2.6;
      const dz = (z - 19.5) / 4.8;
      if (dx * dx + dy * dy + dz * dz > 1.0) return null;
      return y <= 12 ? PAL.bellyCream : PAL.throatSac;
    });
  });

  // 5c. TONGUE: Elastic voxel tongue parented to head (strictly inside closed mouth along +Z, retracted at rest)
  partMat('tongue', 'head', [0, 16, 18], [-3, 15, 18], [3, 18, 26], ({ point }) => {
    for (let z = 18; z <= 25; z += 1) {
      const isTip = z >= 24;
      const halfW = z === 24 ? 2 : 1;
      for (let y = 16; y <= 17; y += 1) {
        for (let x = -halfW; x <= halfW; x += 1) {
          const col = isTip ? 0xff829c : ((x + z) & 1) === 0 ? 0xd94b6a : 0xe85f7e;
          point(x, y, z, col);
        }
      }
    }
  });

  // 6. TAIL_0: Compact tailless urostyle coccyx bump tucked cleanly into rear pelvis
  partMat('tail_0', 'pelvis', [0, 10, -17], [-4, 7, -21], [4, 14, -15], ({ rod }) => {
    rod(
      [
        [0, 10.5, -17, 2.8],
        [0, 9.8, -19.5, 1.8],
      ],
      PAL.leafDeep,
      'skin_living'
    );
  });

  // 7..12. FORELIMBS (FL / FR): Sturdy splayed arms with 4 amber suction-pad toes flush at y = 0
  for (const s of [-1, 1]) {
    const id = s < 0 ? 'FL' : 'FR';
    const shX = s * 9;
    const elX = s * 13;
    const wrX = s * 12;

    const uLo = [Math.min(shX, elX) - 4, 5, 5];
    const uHi = [Math.max(shX, elX) + 4, 19, 14];
    partMat(`leg_${id}_upper`, 'torso', [shX, 15, 9], uLo, uHi, ({ rod }) => {
      rod(
        [
          [shX, 15, 9, 3.0],
          [Math.round((shX + elX) * 0.5), 12, 9.5, 2.6],
          [elX, 9, 10, 2.4],
        ],
        (x, y) => (y < 10 ? PAL.bellyShade : PAL.leafEmerald),
        'skin_living'
      );
    });

    const lLo = [Math.min(elX, wrX) - 4, 1, 7];
    const lHi = [Math.max(elX, wrX) + 4, 12, 16];
    partMat(`leg_${id}_lower`, `leg_${id}_upper`, [elX, 9, 10], lLo, lHi, ({ rod }) => {
      rod(
        [
          [elX, 9, 10, 2.3],
          [Math.round((elX + wrX) * 0.5), 6, 11.5, 2.1],
          [wrX, 3, 13, 2.0],
        ],
        (x, y) => (y <= 4 ? PAL.toeAmber : PAL.leafBright),
        'skin_living'
      );
    });

    const pLo = [wrX - 7, 0, 10];
    const pHi = [wrX + 7, 5, 21];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [wrX, 3, 13], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [wrX, 3, 13, 1.9],
          [wrX, 1.2, 14, 2.1],
        ],
        PAL.leafEmerald
      );
      fillBox(point, wrX - 2, 0, 12, wrX + 2, 2, 15, (x, y) => (y === 0 ? PAL.toePad : PAL.toeAmber));
      drawSuctionToes(point, wrX, 14, [
        [s * 0.9, 0.4, 4],
        [s * 0.45, 0.95, 5],
        [-s * 0.15, 1.0, 5],
        [-s * 0.75, 0.65, 4],
      ]);
    });
  }

  // 13..18. FOLDED SPRING-LOADED HINDLIMBS (BL / BR):
  // Thick muscular thigh tucked forward-outward, bent shank folded back-downward,
  // and wide splayed amber suction-pad feet strictly flush at y = 0..2.
  for (const s of [-1, 1]) {
    const id = s < 0 ? 'BL' : 'BR';
    const hipX = s * 8;
    const kneeX = s * 15;
    const ankleX = s * 14;

    const uLo = [Math.min(hipX, kneeX) - 5, 6, -18];
    const uHi = [Math.max(hipX, kneeX) + 5, 19, 2];
    partMat(`leg_${id}_upper`, 'pelvis', [hipX, 11, -13], uLo, uHi, ({ rod }) => {
      rod(
        [
          [hipX, 11, -13, 3.8],
          [Math.round((hipX + kneeX) * 0.5), 12.5, -8, 3.6],
          [kneeX, 13, -3, 3.2],
        ],
        (x, y, z) => (y < 10 ? PAL.bellyShade : (isGoldSpot(x * 0.4, z) || PAL.leafEmerald)),
        'skin_living'
      );
    });

    const lLo = [Math.min(kneeX, ankleX) - 5, 1, -17];
    const lHi = [Math.max(kneeX, ankleX) + 5, 17, 1];
    partMat(`leg_${id}_lower`, `leg_${id}_upper`, [kneeX, 13, -3], lLo, lHi, ({ rod }) => {
      rod(
        [
          [kneeX, 13, -3, 3.0],
          [Math.round((kneeX + ankleX) * 0.5), 8, -8, 2.7],
          [ankleX, 3, -13, 2.3],
        ],
        (x, y) => (y <= 5 ? PAL.leafDeep : PAL.leafBright),
        'skin_living'
      );
    });

    const pLo = [ankleX - 8, 0, -16];
    const pHi = [ankleX + 8, 5, 3];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [ankleX, 3, -13], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [ankleX, 3, -13, 2.1],
          [ankleX + s * 1, 1.5, -9, 2.0],
          [ankleX + s * 1, 1.2, -5, 2.0],
        ],
        PAL.leafDeep
      );
      fillBox(point, ankleX + s * 1 - 2, 0, -13, ankleX + s * 1 + 2, 2, -5, (x, y) => {
        if (y === 0) return PAL.toePad;
        return PAL.toeAmber;
      });
      drawSuctionToes(point, ankleX + s * 1, -6, [
        [s * 0.9, 0.55, 5],
        [s * 0.45, 0.95, 6],
        [0, 1.0, 6],
        [-s * 0.55, 0.85, 5],
      ]);
    });
  }

  const handle = rigHandle.complete();
  handle.motionFit = MOTION_FIT;
  handle.speciesId = 'bear';
  if (handle.joints?.tongue) {
    handle.joints.tongue.scale = { x: 0.001, y: 0.001, z: 0.001 };
    if (handle.joints.tongue.object3D?.scale?.set) {
      handle.joints.tongue.object3D.scale.set(0.001, 0.001, 0.001);
    }
  }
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '金斑树蛙宠',
  nameEn: 'Gold-Spotted Tree Frog',
  lore: '翠绿背皮缀着细碎金斑，喜居湿润苔盆捕食果蝇，天将落雨前便会鼓起腮囊发出清脆蛙鸣。',
  category: 'pet',
  domain: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'ranch_pet', 'tree_frog', 'amphibious', 'companion']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}

function _w14WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          const curSlot = v >>> 24;
          if (!v || curSlot === 0) continue;
          const curKey = g.materialKeys[curSlot - 1];
          if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, curKey || primary, rgb);
          if (nextKey && nextKey !== curKey) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
