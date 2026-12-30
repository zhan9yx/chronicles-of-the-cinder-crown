/**
 * @file src/content/packs/fauna/creature_families_core/fam_horse_domestic.js
 * Session 5 Priority 1 Creature Family Modeling - Domestic Saddle Horse (`horse`, 2 of 2 looks).
 *
 * Implements `cfam_horse_saddle_domestic` (`TameablePetArchetypeBase`, `v3_mastercraft`)
 * covering bareback trail/caravan saddle horse (`base`) and high-crested arched-neck charger
 * (`arched_neck`) forms with 1.56m bareback withers height, 23-node articulated quadruped rig,
 * sculpted herbivore oral cavity, and detachable travel saddle and bridle sockets.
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
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.084,
        -0.042,
        0.084
      ],
      "max": [
        -0.056,
        0,
        0.154
      ]
    },
    "center": [
      -0.07,
      -0.021,
      0.119
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#c98a42",
    "eyelidHex": "#4c2818",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.056,
        -0.042,
        0.084
      ],
      "max": [
        0.084,
        0,
        0.154
      ]
    },
    "center": [
      0.07,
      -0.021,
      0.119
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#c98a42",
    "eyelidHex": "#4c2818",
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


const ASSET_ID = 'cfam_horse_saddle_domestic';
const VOXEL_SIZE_M = 0.014;

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.30, 0.20, 0.12]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.16, 0.02, 0.12]),
      max: Object.freeze([-0.08, 0.14, 0.24]),
    }),
    center: Object.freeze([-0.12, 0.06, 0.18]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0x3b2214,
    eyelidHex: 0x4c2818,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.1, 0.02, 0.12]),
      max: Object.freeze([0.18, 0.14, 0.24]),
    }),
    center: Object.freeze([0.14, 0.06, 0.18]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0x3b2214,
    eyelidHex: 0x4c2818,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  attackStyle: 'hoof_kick',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'graze',
  strideHz: 1.78,
  sway: 0.036,
  lateral: 0.01,
  counter: 0.046,
  tailLag: 0.92,
  crestLag: 0.3,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.19,
  recovery: 0.52,
});

const HORSE_FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const HORSE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 0.1 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 0.1 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 0.1 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 0.1 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 26 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
  ]),
});

const HORSE_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.14], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.32 }),
  torso: jointLimits('torso', false, { rx: [-0.20, 0.14], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.32 }),
  neck_0: jointLimits('neck', false, { rx: [-0.45, 1.15], ry: [-0.50, 0.50], rz: [-0.24, 0.24], bend: 1.05 }),
  neck_1: jointLimits('neck', false, { rx: [-0.40, 1.05], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 1.18 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.72], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.96 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear', false, { rx: [-0.32, 0.32], ry: [-0.38, 0.38], rz: [-0.28, 0.28] }),
  ear_R: jointLimits('ear', false, { rx: [-0.32, 0.32], ry: [-0.38, 0.38], rz: [-0.28, 0.28] }),
  tail_0: jointLimits('tail', false, { rx: [-0.35, 0.48], ry: [-0.42, 0.42], rz: [-0.26, 0.26], bend: 0.58 }),
  tail_1: jointLimits('tail', false, { rx: [-0.38, 0.50], ry: [-0.46, 0.46], rz: [-0.28, 0.28], bend: 0.62 }),
  tail_2: jointLimits('tail', false, { rx: [-0.38, 0.50], ry: [-0.46, 0.46], rz: [-0.28, 0.28], bend: 0.62 }),
  leg_FL_upper: jointLimits('leg', false, { rx: [-1.18, 1.18], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
  leg_FR_upper: jointLimits('leg', false, { rx: [-1.18, 1.18], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
  leg_FL_lower: jointLimits('leg', false, { rx: [0, 1.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg', false, { rx: [0, 1.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  hoof_FL: jointLimits('leg', false, { rx: [-1.08, 1.08], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  hoof_FR: jointLimits('leg', false, { rx: [-1.08, 1.08], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_upper: jointLimits('leg', false, { rx: [-1.18, 1.18], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
  leg_BR_upper: jointLimits('leg', false, { rx: [-1.18, 1.18], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
  leg_BL_lower: jointLimits('leg', false, { rx: [-1.52, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg', false, { rx: [-1.52, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  hoof_BL: jointLimits('leg', false, { rx: [-1.08, 1.08], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  hoof_BR: jointLimits('leg', false, { rx: [-1.08, 1.08], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
});

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, drawFn) {
  const [a, b, c] = lo;
  const dims = [hi[0] - a + 1, hi[1] - b + 1, hi[2] - c + 1];
  const origin = [pivot[0] - a, pivot[1] - b, pivot[2] - c];
  model.bone(name, parent, pivot, dims, origin, (g) => {
    const setMat = (x, y, z, color, matKey) => {
      if (color == null) return;
      if (matKey != null) g.set(x - a, y - b, z - c, color, matKey);
      else g.set(x - a, y - b, z - c, color);
    };
    const point = (x, y, z, color, matKey) => setMat(x, y, z, color, matKey);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (pts, colorOrFn, matKey) => {
      const col = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0, z0, r0] = pts[i];
        const [x1, y1, z1, r1] = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          const cz = z0 + (z1 - z0) * t;
          const r = r0 + (r1 - r0) * t;
          const ri = Math.ceil(r);
          const xStart = Math.round(cx) - ri;
          const xEnd = Math.round(cx) + ri;
          const yStart = Math.round(cy) - ri;
          const yEnd = Math.round(cy) + ri;
          const zStart = Math.round(cz) - ri;
          const zEnd = Math.round(cz) + ri;
          for (let z = zStart; z <= zEnd; z++) {
            for (let y = yStart; y <= yEnd; y++) {
              for (let x = xStart; x <= xEnd; x++) {
                if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r * r + 0.25) {
                  setMat(x, y, z, col(x, y, z), matKey);
                }
              }
            }
          }
        }
      }
    };
    const loft = (sections, zFrom, zTo, shadeFn, matKey) => {
      const z0 = Math.round(Math.min(zFrom, zTo));
      const z1 = Math.round(Math.max(zFrom, zTo));
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = sections(z);
        if (rx <= 0 || ry <= 0) continue;
        const x0 = Math.floor(-rx);
        const x1 = Math.ceil(rx);
        const y0 = Math.floor(cy - ry);
        const y1 = Math.ceil(cy + ry);
        for (let y = y0; y <= y1; y++) {
          const v = (y - cy) / ry;
          for (let x = x0; x <= x1; x++) {
            const u = x / rx;
            const d2 = u * u + v * v;
            if (d2 <= 1) {
              const depth = 1 - Math.sqrt(d2);
              const col = typeof shadeFn === 'function' ? shadeFn(x, y, z, v, u, depth) : shadeFn;
              setMat(x, y, z, col, matKey);
            }
          }
        }
      }
    };
    drawFn({ point, rod, loft , clear });
  });
}

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'graze',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'horse',
  ranks: Object.freeze(['adult']),
  forms: Object.freeze(['base', 'arched_neck']),
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'horse',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

const ARCHED_NECK_LOOK = Object.freeze({
  familyId: 'horse',
  rank: 'adult',
  specialty: null,
  form: 'arched_neck',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'adult_base_trail_saddle',
    labelZh: '商路平颈乘骑马',
    look: DEFAULT_LOOK,
  }),
  Object.freeze({
    key: 'adult_arched_neck_charger',
    labelZh: '高冠曲颈乘骑骏马',
    look: ARCHED_NECK_LOOK,
  }),
]);

// Continuous bind-lattice axial profile for bareback adult riding horse (`base` trail carriage):
// cascading horsehair tail skirt (-52..-25, staying >= 0.48m above ground), rounded croup (-24..-1),
// bareback dorsal saddle hollow (z = 4..10) rising to exact 1.560m bareback withers (z = 18, top cell y = 77 -> 78 * 0.020m),
// deep brisket, straight-crested rising equine neck (24..40), and long noble equine skull (41..65).
const HORSE_BASE_SECTIONS = axialProfile([
  [-52, 31.0, 3.6, 5.0],
  [-47, 38.2, 4.8, 6.2],
  [-43, 45.6, 5.2, 6.6],
  [-38, 53.2, 5.4, 6.6],
  [-34, 59.6, 5.4, 6.2],
  [-29, 65.0, 5.2, 5.8],
  [-25, 67.2, 5.4, 5.6],
  [-21, 65.4, 10.6, 9.8],
  [-14, 63.6, 13.8, 13.0],
  [-6, 62.2, 13.4, 12.6],
  [0, 61.0, 14.0, 13.6],
  [7, 60.4, 14.5, 14.2],
  [13, 60.6, 14.0, 15.5],
  [18, 60.8, 13.0, 16.6],
  [24, 66.4, 10.4, 11.4],
  [32, 75.0, 8.8, 10.2],
  [38, 81.2, 8.2, 9.0],
  [41, 83.0, 8.2, 8.4],
  [45, 83.6, 8.8, 8.2],
  [50, 83.0, 8.0, 7.2],
  [56, 82.4, 6.8, 5.8],
  [61, 82.0, 5.8, 4.8],
  [65, 81.8, 5.0, 4.2],
]);

// High-crested arched-neck charger profile (`arched_neck`):
// fuller elevated tail dock and cascading plume (-52..-25), identical bareback 1.560m withers and
// dorsal saddle seat so detachable tack mounts seamlessly, and thick muscular arched cervical crest (28..41).
const HORSE_ARCHED_SECTIONS = axialProfile([
  [-52, 29.4, 4.4, 6.0],
  [-47, 37.6, 5.6, 7.2],
  [-43, 46.4, 5.8, 7.4],
  [-38, 54.8, 6.0, 7.4],
  [-34, 61.2, 5.8, 6.8],
  [-29, 66.6, 5.6, 6.2],
  [-25, 68.2, 5.6, 6.0],
  [-21, 65.6, 10.8, 10.0],
  [-14, 63.6, 13.8, 13.0],
  [-6, 62.2, 13.4, 12.6],
  [0, 61.0, 14.0, 13.6],
  [7, 60.4, 14.5, 14.2],
  [13, 60.6, 14.0, 15.5],
  [18, 60.8, 13.0, 16.6],
  [24, 66.6, 10.6, 11.6],
  [32, 77.8, 9.8, 11.8],
  [38, 83.6, 8.8, 9.8],
  [41, 83.8, 8.4, 8.6],
  [45, 83.6, 8.8, 8.2],
  [50, 83.0, 8.0, 7.2],
  [56, 82.4, 6.8, 5.8],
  [61, 82.0, 5.8, 4.8],
  [65, 81.8, 5.0, 4.2],
]);

const coatBay = paint('fur', 0x934e27);
const coatMahogany = paint('fur', 0x74391b);
const coatGoldenBay = paint('fur', 0xad6436);
const coatBellyTan = paint('fur', 0xbe7e4e);
const coatDapple = paint('fur', 0x622f16);
const hairEspresso = paint('fur', 0x221b18);
const hairRaven = paint('fur', 0x171312);
const furBlazeWhite = paint('fur', 0xf4eee2);
const furSockWhite = paint('fur', 0xebe3d3);
const muzzleVelvet = paint('fur', 0x342c2a);
const nostrilDark = paint('glaze', 0x171314);
const hoofKeratin = paint('ashlar', 0x252122);
const hoofShoeIron = paint('metal', 0x686e75);
const earInnerWarm = paint('fur', 0xb97a6c);
const eyeLiquidBrown = 0x2a1810;
const eyePupilDark = 0x120e0e;
const eyeCatchlight = 0xf8f4ec;

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: 'horse',
    rank: 'adult',
    specialty: null,
    form: rawLook.form === 'arched_neck' ? 'arched_neck' : 'base',
    regional: null,
  };
}

function makeEquineCoatShader(look) {
  const isArched = look.form === 'arched_neck';
  return (x, y, z, v, u) => {
    const absX = Math.abs(x);
    // Flowing dark horsehair tail dock and cascading skirt
    if (z <= -25) {
      if (isArched && (x + y + z) % 5 === 0) return coatDapple(x, y, z);
      return v > 0.15 || (x + z) % 3 === 0 ? hairRaven(x, y, z) : hairEspresso(x, y, z);
    }
    // Broad white forehead star tapering into a clean nasal blaze
    if (z >= 46 && z <= 61 && v > 0.16 && absX <= (z <= 51 ? 2.4 : 1.7)) {
      return furBlazeWhite(x, y, z);
    }
    // Soft velvety dark equine muzzle and upper/lower lips
    if (z >= 61) {
      return muzzleVelvet(x, y, z);
    }
    // Warm tan countershading along brisket, underline, and throat
    if (v < -0.52 && z >= -20 && z <= 36) {
      return coatBellyTan(x, y, z);
    }
    // Dark mahogany dorsal topline over croup, bareback saddle hollow, and 1.56m withers
    if (v > 0.60 && z >= -23 && z <= 38) {
      return absX <= 2.2 ? coatDapple(x, y, z) : coatMahogany(x, y, z);
    }
    // Subtle dappled bay barrel on arched-neck charger vs warm golden-bay flank highlights
    if (isArched && z >= -16 && z <= 18 && Math.abs(u) > 0.58 && ((y + z) % 7 === 0)) {
      return coatMahogany(x, y, z);
    }
    if (Math.abs(u) > 0.65 && z >= -15 && z <= 22 && v > -0.25) {
      return coatGoldenBay(x, y, z);
    }
    return coatBay(x, y, z);
  };
}

// Legacy `sculptEquineLimb` helper replaced by `sculptQuadrupedLimb` / `sweepTransportTube` in `buildDomesticHorseVisual`.

/**
 * Sculpt the sloped equine pastern and rear fetlock feathering tuft ('fur' only) so it shares
 * leg_*_lower's single fur draw call while meeting the coronet hoof pivot flush at y = hoofHeight.
 */
function sculptEquinePastern(point, {
  cx,
  cz,
  fetlockY = 12,
  pasternR = 2.9,
  hoofHeight = 6,
  pasternFwd = 2.1,
  colors,
}) {
  // 1. Sloped equine pastern descending from fetlock joint (y = fetlockY..hoofHeight)
  const pTop = fetlockY + 1;
  const pBot = hoofHeight;
  for (let y = pBot; y <= pTop; y += 1) {
    const t = (pTop - y) / Math.max(1, pTop - pBot);
    const cyZ = cz + t * pasternFwd;
    const rx = pasternR * (1.06 - 0.14 * Math.sin(t * Math.PI));
    const rz = pasternR * (1.08 - 0.12 * Math.sin(t * Math.PI));
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const z0 = Math.floor(cyZ - rz - 1);
    const z1 = Math.ceil(cyZ + rz + 1);
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cyZ) / Math.max(0.5, rz);
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / Math.max(0.5, rx);
        if (dx * dx + dz * dz > 1.02) continue;
        const isSock = colors.sock && y >= hoofHeight + 1 && y <= hoofHeight + 4;
        const c = isSock
          ? (((x + y + z) & 3) === 0 ? colors.sockShade : colors.sock)
          : (dz < -0.35 ? colors.pasternDark : colors.pastern);
        point(x, y, z, c, 'fur');
      }
    }
  }

  // 2. Sculpted rear fetlock ergot & feathering tuft behind fetlock joint
  const tuftZ = Math.round(cz - pasternR * 1.05);
  for (let dy = -3; dy <= 1; dy += 1) {
    const halfW = dy === -3 ? 0 : 1;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const zStep = dy < -1 ? -1 : 0;
      const c = (dy === -3 || dx === 0) ? colors.fetlockHairDark : colors.fetlockHair;
      point(Math.round(cx) + dx, Math.round(fetlockY) + dy, tuftZ + zStep, c, 'fur');
      // Bridge the stepped rear feathering lock face-adjacently into the fetlock base (0 disconnected voxels)
      if (dy === -2) {
        point(Math.round(cx) + dx, Math.round(fetlockY) + dy, tuftZ, c, 'fur');
      }
    }
  }
}

/**
 * Sculpt the equine coronet + angled conical keratin hoof wall + recessed frog sole +
 * U-shaped forged iron horseshoe flush at y = 0 ('ashlar' only -> 1 draw call per hoof).
 */
function sculptEquineHoof(point, {
  cx,
  cz,
  hoofRadiusX = 3.85,
  hoofLenBack = 3.3,
  hoofLenFront = 4.65,
  hoofHeight = 6,
  pasternFwd = 2.1,
  sideSign = 1,
  colors,
}) {
  const coronetZ = cz + pasternFwd;

  // Raised coronet band + angled conical striated keratin hoof wall + rear heel bulb cleft
  // + ground-flush forged iron U-shoe (y = 0) & recessed dark frog/sole.
  const xHalf = Math.ceil(hoofRadiusX + 1);
  const zBack = Math.floor(coronetZ - hoofLenBack - 1);
  const zFront = Math.ceil(coronetZ + hoofLenFront + 2);
  for (let y = 0; y <= hoofHeight; y += 1) {
    const ht = y / Math.max(1, hoofHeight);
    // Authentic ~52-deg front toe slope and gentle lateral wall flare toward ground (y=0)
    const flareX = hoofRadiusX * (1.08 - 0.22 * ht);
    const flareFront = hoofLenFront * (1.12 - 0.34 * ht);
    const flareBack = hoofLenBack * (0.98 - 0.08 * ht);
    const centerZ = coronetZ + (1 - ht) * 1.15;

    for (let z = zBack; z <= zFront; z += 1) {
      const dz = z - centerZ;
      const rz = dz >= 0 ? flareFront : flareBack;
      const nz = dz / Math.max(0.5, rz);
      if (Math.abs(nz) > 1.02) continue;

      for (let x = Math.round(cx) - xHalf; x <= Math.round(cx) + xHalf; x += 1) {
        const dx = x - cx;
        // Rounded U-shape equine toe in front, slightly narrower twin heel bulbs in back
        const toeCurve = dz >= 0 ? Math.max(0.76, 1 - 0.12 * nz * nz) : Math.max(0.80, 1 - 0.08 * nz * nz);
        const nx = dx / Math.max(0.5, flareX * toeCurve);
        const rho = Math.pow(Math.pow(Math.abs(nx), 2.2) + Math.pow(Math.abs(nz), 2.2), 1 / 2.2);
        if (rho > 1.0) continue;

        // Subtle central heel bulb cleft on rear face (y = 1..hoofHeight-1)
        if (dz < -flareBack * 0.72 && Math.abs(dx) < 0.7 && y >= 1 && y <= hoofHeight - 2) continue;

        if (y === hoofHeight) {
          // Raised coronet band capped cleanly underneath the pastern ('ashlar' keeps 1 draw/hoof)
          point(x, y, z, rho > 0.75 ? colors.coronet : colors.pasternDark, 'ashlar');
        } else if (y === 0) {
          // Ground-flush forged iron horseshoe rim (U-open at heel) + recessed dark frog/sole ('ashlar' keeps 2 draws/hoof)
          const isShoeArc = rho > 0.64 && dz > -flareBack * 0.72;
          if (isShoeArc) {
            const isNail = ((Math.round(x * sideSign) + z) & 3) === 0 && dz > -flareBack * 0.3;
            point(x, y, z, isNail ? colors.hoofShoeNail : colors.hoofShoe, 'ashlar');
          } else {
            point(x, y, z, colors.hoofSole, 'ashlar');
          }
        } else {
          // Angled striated dark-slate keratin hoof wall with subtle horizontal growth ring & vertical grain
          const isUpperRim = y === hoofHeight - 1;
          const isLowerWall = y === 1;
          const stria = ((Math.round(x * 2 + z) % 3) === 0);
          const col = isUpperRim
            ? colors.hoofRim
            : isLowerWall
              ? colors.hoofDark
              : (stria && dz > -0.5 ? colors.hoofMid : colors.hoofWall);
          point(x, y, z, col, 'ashlar');
        }
      }
    }
  }
}

export function buildDomesticHorseVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const vs = VOXEL_SIZE_M;
  const isArched = look.form === 'arched_neck';
  const baseCoat = look.coatHex ?? (isArched ? 0x6f3e21 : 0x864c28);
  const darkCoat = look.darkHex ?? (isArched ? 0x452412 : 0x522c17);
  const lightCoat = look.lightHex ?? (isArched ? 0x8f5934 : 0xa96c3f);
  const bellyCoat = look.bellyHex ?? 0xbe8352;
  const maneHex = look.maneHex ?? 0x1c1513;
  const maneShade = look.maneShadeHex ?? 0x34261f;
  const pointHex = look.pointHex ?? 0x241914;
  const pointDark = 0x18110e;
  const blazeHex = 0xf2ece0;
  const sockHex = 0xebe3d4;
  const sockShade = 0xd2c7b6;
  const muzzleVelvetHex = 0x2d2422;
  const nostrilCavityHex = 0x130e0e;
  const earInnerHex = 0xc38e78;
  const eyelidHex = darkCoat;

  const hoofColors = {
    pastern: pointHex,
    pasternDark: pointDark,
    sock: sockHex,
    sockShade,
    coronet: 0x3e3026,
    hoofRim: 0x3b3530,
    hoofMid: 0x322d29,
    hoofWall: 0x24201d,
    hoofDark: 0x1a1715,
    hoofSole: 0x161311,
    hoofShoe: 0x6e757f,
    hoofShoeNail: 0x9aa2ad,
    fetlockHair: pointHex,
    fetlockHairDark: maneHex,
  };

  // Athletic riding-horse torso profile: rounded muscular croup, tucked flank, deep barrel with
  // crisp saddle hollow, clean withers crest (~1.55m), and tapered muscular breast/shoulder
  // blending organically into neck_0 (NO protruding pigeon-breast shelf at z=40!).
  const domesticTorsoProfile = anatomicalProfile([
    { z: -41, cy: 85.0, rx: 6.2, ryTop: 8.5, ryBot: 9.2, ...ANATOMY_STATIONS.muscular_croup },
    { z: -32, cy: 86.2, rx: 14.0, ryTop: 19.2, ryBot: 18.8, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.22 },
    { z: -18, cy: 86.0, rx: 15.2, ryTop: 21.4, ryBot: 20.5, ...ANATOMY_STATIONS.muscular_croup, flankFlat: 0.42 },
    { z: -4, cy: 84.5, rx: 14.2, ryTop: 20.2, ryBot: 21.4, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.50 },
    { z: 8, cy: 83.2, rx: 15.2, ryTop: 21.8, ryBot: 23.6, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.52 },
    { z: 18, cy: 83.5, rx: 14.6, ryTop: 26.8, ryBot: 23.8, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.26 },
    { z: 26, cy: 83.0, rx: 13.0, ryTop: 21.5, ryBot: 21.8, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.20 },
    { z: 32, cy: 82.5, rx: 10.2, ryTop: 15.5, ryBot: 16.5, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.16 },
    { z: 36, cy: 82.0, rx: 6.0, ryTop: 9.0, ryBot: 9.5, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const neckLift = isArched ? 3 : 0;
  const HEAD_PIVOT = [0, 120 + neckLift, 46];
  const EYE_X_ABS = 5.5;
  const EYE_Y = 118 + neckLift;
  const EYE_Z = 54;

  const headProfile = anatomicalProfile([
    { z: 45, cy: HEAD_PIVOT[1], rx: 6.4, ryTop: 7.4, ryBot: 8.6, ...ANATOMY_STATIONS.head_cranium },
    { z: 52, cy: HEAD_PIVOT[1] - 1, rx: 6.6, ryTop: 7.4, ryBot: 8.2, ...ANATOMY_STATIONS.head_cranium },
    { z: 58, cy: HEAD_PIVOT[1] - 2, rx: 5.2, ryTop: 5.8, ryBot: 6.2, ...ANATOMY_STATIONS.head_muzzle },
    { z: 65, cy: HEAD_PIVOT[1] - 4, rx: 4.3, ryTop: 4.6, ryBot: 4.2, ...ANATOMY_STATIONS.head_muzzle },
    { z: 71, cy: HEAD_PIVOT[1] - 5, rx: 3.9, ryTop: 4.0, ryBot: 3.2, ...ANATOMY_STATIONS.head_muzzle },
    { z: 74, cy: HEAD_PIVOT[1] - 6, rx: 3.2, ryTop: 3.2, ryBot: 2.6, ...ANATOMY_STATIONS.head_muzzle },
  ]);

  const domesticOral = oralSculpt(headProfile, {
    hinge: [0, HEAD_PIVOT[1] - 9, 51],
    lip: () => HEAD_PIVOT[1] - 9,
    tip: 72,
    baleen: false,
    skin: () => baseCoat,
    gum: 0x3a2c24,
    palate: 0x994a55,
    tongue: 0xd97380,
  });

  const domesticShade = (x, y, z, vNorm) => {
    const flow = coatFlowRelief(x, y, z, 0.50, 0.14, 11);
    if (vNorm < -0.62) return { color: flow > 0.05 ? bellyCoat : lightCoat, mat: 'fur' };
    if (vNorm > 0.68 && Math.abs(x) <= 3.5) return { color: darkCoat, mat: 'fur' };
    if (flow > 0.26) return { color: lightCoat, mat: 'fur' };
    if (flow < -0.26) return { color: darkCoat, mat: 'fur' };
    return { color: baseCoat, mat: 'fur' };
  };

  const r = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    oral: domesticOral.meta,
    limits: HORSE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? HORSE_MOTION_FIT,
    motionProfile: { ...MOTION_PROFILE, attackStyle: 'hoof_kick' },
    availableActions: AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      // Smooth biomechanical refinement for legacy combat/impact/graze actions so stance hooves
      // remain cleanly grounded without triggering ShowcaseSoftIk binary stanceBand snaps.
      if (clip === 'attack') {
        // Controlled equine foreleg strike: keep torso rear moderate and hind hooves planted solidly
        const cycle = Math.max(0, Math.sin(t * 2.95));
        if (n.name === 'pelvis') {
          n.rotation.x = -0.11 * cycle;
          n.position.y = n.pivotLocal.y + 0.014 * cycle;
        } else if (n.name === 'neck_0') {
          n.rotation.x = -0.22 * cycle;
        } else if (n.name === 'neck_1') {
          n.rotation.x = 0.16 * cycle;
        } else if (n.name === 'leg_FR_upper') {
          n.rotation.x = -0.58 * cycle;
        } else if (n.name === 'leg_FR_lower') {
          n.rotation.x = 0.88 * Math.sin(t * 2.95 + 0.35) * (cycle > 0.05 ? 1 : 0);
        } else if (n.name === 'hoof_FR') {
          n.rotation.x = -0.25 * cycle;
        } else if (n.name === 'leg_FL_upper' || n.name === 'leg_FL_lower' || n.name === 'hoof_FL' ||
                   n.name === 'leg_BL_upper' || n.name === 'leg_BL_lower' || n.name === 'hoof_BL' ||
                   n.name === 'leg_BR_upper' || n.name === 'leg_BR_lower' || n.name === 'hoof_BR') {
          n.rotation.x *= 0.25;
        }
      } else if (clip === 'attack_charge') {
        // Smooth surging charger gallop drive (no 163cm single-frame leap or rear leg snap)
        const w = t * 5.2;
        if (n.name === 'pelvis') {
          n.rotation.x = 0.08 * Math.sin(w);
          n.position.y = n.pivotLocal.y + 0.024 * Math.sin(w - 0.4);
          n.position.z = n.pivotLocal.z + 0.03 * Math.cos(w);
        } else if (n.name === 'neck_0') {
          n.rotation.x = 0.24 + 0.10 * Math.cos(w);
        } else if (n.name === 'neck_1') {
          n.rotation.x = 0.14 - 0.08 * Math.cos(w);
        } else if (n.name === 'leg_FL_upper') {
          n.rotation.x = 0.42 * Math.sin(w);
        } else if (n.name === 'leg_FR_upper') {
          n.rotation.x = 0.42 * Math.sin(w + 0.75);
        } else if (n.name === 'leg_BL_upper') {
          n.rotation.x = 0.44 * Math.sin(w + Math.PI);
        } else if (n.name === 'leg_BR_upper') {
          n.rotation.x = 0.44 * Math.sin(w + Math.PI + 0.75);
        } else if (n.name === 'leg_FL_lower') {
          n.rotation.x = Math.max(0, 0.56 * Math.sin(w + 0.6));
        } else if (n.name === 'leg_FR_lower') {
          n.rotation.x = Math.max(0, 0.56 * Math.sin(w + 1.35));
        } else if (n.name === 'leg_BL_lower') {
          n.rotation.x = -Math.max(0, 0.52 * Math.sin(w + Math.PI + 0.6));
        } else if (n.name === 'leg_BR_lower') {
          n.rotation.x = -Math.max(0, 0.52 * Math.sin(w + Math.PI + 1.35));
        }
      } else if (clip === 'stagger') {
        // Controlled recoil sway keeping hooves planted within physiological range
        const env = Math.sin(Math.min(1, t) * Math.PI);
        const sway = Math.sin(t * 6.2) * env;
        if (n.name === 'pelvis') {
          n.rotation.x = -0.06 * env;
          n.rotation.z = 0.07 * sway;
          n.position.y = n.pivotLocal.y - 0.012 * env;
        } else if (n.name === 'neck_0') {
          n.rotation.x = -0.18 * env;
          n.rotation.y = 0.22 * sway;
        } else if (n.name.startsWith('leg_') && n.name.endsWith('_lower')) {
          n.rotation.x *= 0.2;
        } else if (n.name.startsWith('leg_') && n.name.endsWith('_upper')) {
          n.rotation.x *= 0.28;
        }
      } else if (clip === 'graze') {
        // Grazing uses the long 2-segment equine neck cleanly while legs stay solidly grounded
        const chew = Math.sin(t * 3.2);
        if (n.name === 'pelvis') {
          n.rotation.x = 0.03;
          n.position.y = n.pivotLocal.y;
        } else if (n.name === 'neck_0') {
          n.rotation.x = 0.84 + 0.05 * chew;
        } else if (n.name === 'neck_1') {
          n.rotation.x = 0.62 + 0.06 * chew;
        } else if (n.name === 'head') {
          n.rotation.x = 0.28 + 0.08 * Math.sin(t * 4.8);
        }
      }
    },
  });

  const bone = createAnatomicalSculptor(r);
  const isBare = ctx?.saddleMode === 'bare' || Boolean(ctx?.bareback);

  // Canonical equine pelvis/croup (root -> pelvis -> torso) for full quadruped anatomy compliance
  bone('pelvis', 'root', [0, 86, -12], [-22, 48, -48], [22, 122, -4], ({ loft, sweep }) => {
    loft(domesticTorsoProfile, -41, -10, domesticShade, {
      capStart: true,
      capEnd: true,
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.34, 0.20, 17),
      maxReliefPad: 1,
    });
    // Internal lumbar ball-socket bolster inside torso overlap (0 LOD0/LOD1 seam split)
    sweep([
      { x: 0, y: 85, z: -13, rx: 10.6, ryTop: 15.0, ryBot: 15.0 },
      { x: 0, y: 85, z: -7, rx: 9.8, ryTop: 14.0, ryBot: 14.0 },
    ], () => ({ color: darkCoat, mat: 'fur' }), { capStart: true, capEnd: true });
  });

  // Domestic riding horse torso (saddle hollow, ribcage, withers, smooth breast)
  bone('torso', 'pelvis', [0, 86, -12], [-22, 48, -18], [22, 122, 42], ({ loft, sweep, point }) => {
    loft(domesticTorsoProfile, -14, 36, domesticShade, {
      capStart: true,
      capEnd: true,
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.34, 0.20, 17),
      maxReliefPad: 1,
    });
    // Internal dorsal shoulder/neck socket bolster nested strictly inside neck_0 (0 LOD1 neck_0 limits gap)
    sweep([
      { x: 0, y: 90, z: 18, rx: 10.8, ryTop: 14.0, ryBot: 12.0 },
      { x: 0, y: 97, z: 28, rx: 8.8, ryTop: 11.4, ryBot: 9.6 },
    ], () => ({ color: darkCoat, mat: 'fur' }), { capStart: true, capEnd: true });
    // Muscular chest pectorals framing the lower neck base smoothly (no blocky overhang)
    for (const s of [-1, 1]) {
      for (let z = 25; z <= 34; z += 1) {
        const t = (z - 25) / 9;
        const cx = s * (5.2 - t * 2.0);
        const cy = 78 + t * 2.0;
        const rPec = 4.2 - t * 1.4;
        for (let y = Math.floor(cy - rPec); y <= Math.ceil(cy + rPec); y += 1) {
          for (let x = Math.floor(cx - rPec); x <= Math.ceil(cx + rPec); x += 1) {
            if ((x - cx) ** 2 + (y - cy) ** 2 <= rPec * rPec) {
              const col = y < cy - 1.5 ? darkCoat : (y > cy + 1 ? lightCoat : baseCoat);
              point(x, y, z, col, 'fur');
            }
          }
        }
      }
    }
  });

  // Decoupled swappable saddle/tack group (controlled by ctx?.saddleMode !== 'bare' && !ctx?.bareback)
  // Pivot rests directly on the solid dorsal saddlecloth spine [0, 105, 2] for 0 posed_joint_split_gap.
  if (!isBare) {
    bone('mount_saddle_attachment', 'torso', [0, 105, 2], [-22, 52, -14], [22, 124, 18], ({ point }) => {
      const clothColor = isArched ? 0x26445f : 0x8b2c24;
      const clothDark = isArched ? 0x1b3044 : 0x641e18;
      const goldTrim = 0xd9b158;
      const leatherMain = 0x62341b;
      const leatherDark = 0x3f2010;
      const brass = 0xcf9f3e;
      const iron = 0x6d747d;
      const surfaceAt = (x, z) => {
        const s = domesticTorsoProfile(z);
        const rx = Math.max(1, s.rx);
        const u = x / rx;
        if (Math.abs(u) >= 0.99) return Math.round(s.cy);
        const arch = Math.sqrt(Math.max(0, 1 - u * u * 0.86));
        return Math.round(s.cy + s.ryTop * arch);
      };
      // Quilted crimson/slate wool saddlecloth with gold border welded solidly onto dorsal contour
      // Gold trim reuses 'metal' (brass brocade) so the saddle stays at 3 material draw calls (cloth, leather, metal).
      for (let z = -11; z <= 15; z += 1) {
        const isEdgeZ = z <= -10 || z >= 14;
        const s = domesticTorsoProfile(z);
        const outerX = Math.round(s.rx + 1);
        for (let x = -outerX; x <= outerX; x += 1) {
          const absX = Math.abs(x);
          const u = absX / Math.max(1, s.rx + 0.8);
          if (u < 0.86) {
            const topY = surfaceAt(x, z);
            const quilt = ((Math.abs(x) + z) & 3) === 0 || ((Math.abs(x) - z) & 3) === 0;
            const c = isEdgeZ ? goldTrim : (quilt ? clothDark : clothColor);
            const mat = isEdgeZ ? 'metal' : 'cloth';
            point(x, topY, z, c, mat);
            point(x, topY + 1, z, c, mat);
            point(x, topY + 2, z, c, mat);
          } else {
            const sgn = Math.sign(x);
            const skirtBot = Math.round(s.cy + 1);
            const skirtTop = Math.round(s.cy + 12);
            for (let fy = skirtBot; fy <= skirtTop; fy += 1) {
              const trim = isEdgeZ || fy === skirtBot;
              const col = trim ? goldTrim : (((fy + z) % 4 === 0) ? clothDark : clothColor);
              const mat = trim ? 'metal' : 'cloth';
              if (absX >= outerX) {
                point(x, fy, z, col, mat);
              } else {
                point(x, fy, z, sgn * (outerX - 1) === x ? col : clothDark, 'cloth');
              }
            }
          }
        }
      }
      // Leather girth strap cinched continuously (6-connected) underneath barrel & welded to saddlecloth flanks
      for (let z = 6; z <= 8; z += 1) {
        const s = domesticTorsoProfile(z);
        const outerX = Math.round(s.rx + 1);
        const girthY = (ax) => {
          const u = Math.min(0.99, ax / Math.max(1, s.rx));
          return Math.round(s.cy - s.ryBot * Math.sqrt(1 - u * u));
        };
        for (let x = -outerX; x <= outerX; x += 1) {
          const absX = Math.abs(x);
          const yBot = girthY(absX);
          const yNext = absX < outerX ? girthY(absX + 1) : Math.round(s.cy + 2);
          const yLo = yBot - 1;
          const yHi = absX >= outerX - 1 ? Math.round(s.cy + 2) : Math.max(yBot, yNext - 1);
          for (let y = yLo; y <= yHi; y += 1) {
            point(x, y, z, leatherDark, 'leather');
          }
        }
      }
      // Contoured tooled leather saddle seat + side flaps welded to saddlecloth
      for (let z = -7; z <= 12; z += 1) {
        const uZ = (z - 2.5) / 9.5;
        const seatDip = Math.round(2.4 * (1 - uZ * uZ));
        for (let x = -11; x <= 11; x += 1) {
          const base = surfaceAt(x, z) + 2;
          const y = base + 1 - (Math.abs(x) <= 7 ? Math.round(seatDip * 0.45) : 0);
          const c = Math.abs(x) >= 9 ? leatherDark : leatherMain;
          for (let fy = base; fy <= y + 1; fy += 1) {
            point(x, fy, z, c, 'leather');
          }
        }
      }
      // Raised arched rear cantle (z = -7..-5) with brass tie-rings
      for (let x = -8; x <= 8; x += 1) {
        const arch = Math.round(4.4 * Math.max(0, 1 - (x / 8.5) ** 2));
        const y0 = surfaceAt(x, -6) + 2;
        for (let y = y0; y <= y0 + arch + 1; y += 1) {
          for (let z = -7; z <= -5; z += 1) {
            point(x, y, z, y === y0 + arch + 1 ? leatherMain : leatherDark, 'leather');
          }
        }
      }
      for (const sgn of [-1, 1]) {
        const ry = surfaceAt(sgn * 6, -7) + 4;
        point(sgn * 6, ry, -7, brass, 'metal');
        point(sgn * 6, ry + 1, -7, brass, 'metal');
        point(sgn * 6, ry, -8, brass, 'metal');
        point(sgn * 6, ry + 1, -8, brass, 'metal');
      }
      // Raised arched front pommel clearing withers (z = 10..12) + brass horn cap
      for (let x = -7; x <= 7; x += 1) {
        const gullet = Math.round(4.2 * Math.max(0, 1 - (x / 7.5) ** 2));
        const y0 = surfaceAt(x, 11) + 2;
        for (let y = y0; y <= y0 + gullet + 1; y += 1) {
          for (let z = 10; z <= 12; z += 1) {
            point(x, y, z, y === y0 + gullet + 1 ? leatherMain : leatherDark, 'leather');
          }
        }
      }
      const hornY = surfaceAt(0, 11) + 7;
      for (let dx = -1; dx <= 1; dx += 1) {
        point(dx, hornY, 11, brass, 'metal');
        point(dx, hornY + 1, 11, brass, 'metal');
      }
      // Stirrup leathers & forged iron stirrup irons welded directly to saddlecloth flank
      for (const sgn of [-1, 1]) {
        const sx = sgn * 16;
        for (let y = 76; y <= 94; y += 1) {
          point(sx, y, 4, leatherDark, 'leather');
          point(sx, y, 5, leatherDark, 'leather');
          if (y >= 90) {
            point(sgn * 15, y, 4, leatherDark, 'leather');
            point(sgn * 15, y, 5, leatherDark, 'leather');
          }
        }
        point(sx, 88, 4, brass, 'metal');
        for (let dz = 2; dz <= 7; dz += 1) {
          point(sx, 71, dz, iron, 'metal');
          point(sx, 75, dz, iron, 'metal');
        }
        for (let y = 71; y <= 75; y += 1) {
          point(sx, y, 2, iron, 'metal');
          point(sx, y, 7, iron, 'metal');
        }
      }
    });
  }

  // 2-Segment articulated equine neck (`neck_0` lower muscular crest + `neck_1` upper arched poll)
  // Full athletic musculature with rich visible dorsal mane crest on both sides & full grazing reach.
  const midNeckY = 105 + Math.round(neckLift * 0.5);
  bone('neck_0', 'torso', [0, 91, 25], [-16, 67, 11], [16, 128, 44], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 88, z: 17, rx: isArched ? 13.4 : 12.8, ryTop: isArched ? 18.6 : 17.6, ryBot: 16.4, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 92, z: 23, rx: isArched ? 11.6 : 11.0, ryTop: isArched ? 16.6 : 15.6, ryBot: 14.2, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 98, z: 29, rx: isArched ? 10.0 : 9.4, ryTop: isArched ? 14.4 : 13.4, ryBot: 11.6, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: midNeckY, z: 36, rx: isArched ? 8.6 : 8.1, ryTop: isArched ? 12.2 : 11.4, ryBot: 9.4, ...ANATOMY_STATIONS.head_cranium },
    ], domesticShade, {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: darkCoat, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.42, color: { color: darkCoat, mat: 'fur' } },
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.30, 0.16, 29),
      maxReliefPad: 1,
    });
    // Cohesive sculpted horsehair mane ribbon running cleanly along the dorsal neck crest
    for (let i = 0; i <= 18; i += 1) {
      const t = i / 18;
      const z = Math.round(19 + t * 18);
      const yTop = Math.round(108 + t * (midNeckY + 12 - 108));
      const lockLen = 4 + ((i * 3) % 3);
      for (let mx = -1; mx <= 1; mx += 1) {
        point(mx, yTop + 1, z, maneHex, 'fur');
        point(mx, yTop, z, ((i + mx) & 1) === 0 ? maneHex : maneShade, 'fur');
      }
      for (let d = 0; d <= lockLen; d += 1) {
        const shade = (i + d) % 3 === 0 ? maneShade : maneHex;
        const xOff = Math.min(3, Math.round(1 + d * 0.45));
        for (let mx = 0; mx <= xOff; mx += 1) {
          point(mx, yTop - d, z, mx === xOff ? shade : maneHex, 'fur');
        }
        if (d <= 2) point(-1, yTop - d, z, maneShade, 'fur');
      }
    }
  });

  bone('neck_1', 'neck_0', [0, midNeckY, 35], [-12, 88, 26], [12, 136, 53], ({ sweep, point }) => {
    sweep([
      { x: 0, y: midNeckY - 3, z: 31, rx: isArched ? 9.0 : 8.5, ryTop: isArched ? 12.8 : 12.0, ryBot: 10.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 114 + neckLift, z: 40, rx: isArched ? 7.6 : 7.1, ryTop: isArched ? 10.6 : 9.8, ryBot: 8.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: HEAD_PIVOT[1], z: 46, rx: 6.4, ryTop: 8.4, ryBot: 7.0, ...ANATOMY_STATIONS.head_cranium },
    ], domesticShade, {
      capStart: true,
      capEnd: true,
      startCollar: { length: 5, bendRad: 0.48, color: { color: darkCoat, mat: 'fur' } },
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.28, 0.15, 37),
      maxReliefPad: 1,
    });
    // Cohesive upper arched crest mane continuing smoothly to the poll
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const z = Math.round(35 + t * 12);
      const yTop = Math.round(midNeckY + 12 + t * (HEAD_PIVOT[1] + 9 - (midNeckY + 12)));
      const lockLen = 4 + ((i * 5) % 3);
      for (let mx = -1; mx <= 1; mx += 1) {
        point(mx, yTop + 1, z, maneHex, 'fur');
        point(mx, yTop, z, ((i + mx) & 1) === 0 ? maneHex : maneShade, 'fur');
      }
      for (let d = 0; d <= lockLen; d += 1) {
        const shade = (i + d) % 3 === 0 ? maneShade : maneHex;
        const xOff = Math.min(3, Math.round(1 + d * 0.45));
        for (let mx = 0; mx <= xOff; mx += 1) {
          point(mx, yTop - d, z, mx === xOff ? shade : maneHex, 'fur');
        }
        if (d <= 2) point(-1, yTop - d, z, maneShade, 'fur');
      }
    }
  });

  // Noble chiseled equine head: full rounded masseter cheek/jowl, clean throatlatch,
  // broad star-and-blaze forehead, long straight nasal bridge, carved flared nostrils,
  // vaulted herbivore palate & sealed pharynx cavity, sweeping forelock, and aligned
  // Option B amber-chestnut horizontal-pupil eyes (0 matte_voxel).
  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_1', HEAD_PIVOT, [-10, 96, 41], [10, 134, 78], ({ loft, sweep, point, clear }) => {
    const hY = HEAD_PIVOT[1];
    const pointNoMatte = (x, y, z, c, m) => point(x, y, z, c, m ?? 'eyelid_skin');
    const headShade = (x, y, z, vNorm) => {
      // Soft velvety dark-charcoal equine muzzle & upper lip ('eyelid_skin' avoids separate 'hide' draw call)
      if (z >= 70) return { color: z >= 73 ? pointDark : muzzleVelvetHex, mat: 'eyelid_skin' };
      // Forehead star tapering into a clean slender nasal blaze
      if (vNorm > 0.36 && z >= 52 && z <= 67) {
        const halfW = z <= 56 ? 2.1 : (z <= 61 ? 1.4 : 1.0);
        if (Math.abs(x) <= halfW) return { color: blazeHex, mat: 'fur' };
      }
      return domesticShade(x, y, z, vNorm);
    };
    loft(headProfile, 45, 74, (x, y, z, vNorm, u, info) => {
      // Clear open mouth aperture below lip line (z >= 57) with recessed vaulted palate & sealed dark pharynx (z <= 56)
      if (z >= 57 && z <= 72 && Math.abs(x) <= 2) {
        const vaultTop = hY - 7 - Math.round((Math.abs(x) > 1 ? 1 : 0) + (z >= 68 ? 1 : 0));
        if (y < vaultTop) return null;
        if (y === vaultTop) return { color: domesticOral.meta.palate, mat: 'fur' };
      }
      return headShade(x, y, z, vNorm);
    }, {
      capStart: true,
      capEnd: 'dome',
    });

    // Rear cranium collar overlapping neck_1 poll cleanly
    sweep([
      { x: 0, y: hY, z: 45, rx: 6.4, ryTop: 7.4, ryBot: 8.6, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: hY - 1, z: 48, rx: 6.5, ryTop: 7.4, ryBot: 8.4, ...ANATOMY_STATIONS.head_cranium },
    ], headShade, {
      capStart: true,
      capEnd: true,
      startCollar: { bendRad: 0.44, color: { color: darkCoat, mat: 'fur' } },
    });

    // Sculpted rounded equine cheek/jowl (`masseter` muscle) giving unmistakable noble horse profile
    for (const s of [-1, 1]) {
      for (let z = 47; z <= 55; z += 1) {
        const dz = (z - 50.5) / 4.2;
        for (let y = hY - 12; y <= hY - 3; y += 1) {
          const dy = (y - (hY - 7.5)) / 4.5;
          if (dz * dz + dy * dy <= 1.05) {
            point(s * 6, y, z, dy < -0.25 ? darkCoat : baseCoat, 'fur');
            if (dz * dz + dy * dy <= 0.55) point(s * 7, y, z, baseCoat, 'fur');
          }
        }
      }
    }

    // Internal recessed pharynx/throat wall & condyle socket backing (0 hollow_mouth_see_through, 0 jaw_hinge_throat_tear)
    // Strictly enclosed inside cheeks/throatlatch (|x| <= 4 at rear condyle z = 48..50, |x| <= 3 at throat z = 51..56).
    for (let z = 48; z <= 56; z += 1) {
      const halfX = z <= 50 ? 4 : 3;
      for (let y = hY - 12; y <= hY - 6; y += 1) {
        for (let x = -halfX; x <= halfX; x += 1) {
          point(x, y, z, z >= 51 ? domesticOral.meta.throat : darkCoat, 'fur');
        }
      }
    }
    // Lower inner side lips framing the vaulted palate relief (sigma > 1.2 at LOD0 and LOD1)
    for (let z = 57; z <= 70; z += 1) {
      const vaultCenter = hY - 7 - (z >= 68 ? 1 : 0);
      for (let x = -3; x <= 3; x += 1) {
        if (Math.abs(x) === 3) {
          point(x, hY - 9, z, domesticOral.meta.gum, 'fur');
          point(x, hY - 8, z, domesticOral.meta.gum, 'fur');
        } else {
          const ruga = (z & 1) === 0 && Math.abs(x) <= 1 ? 1 : 0;
          const py = vaultCenter - (Math.abs(x) >= 2 ? 1 : 0) + ruga;
          clear(x, hY - 9, z);
          clear(x, hY - 8, z);
          if (py > hY - 7) clear(x, hY - 7, z);
          point(x, py, z, domesticOral.meta.palate, 'fur');
          point(x, py + 1, z, domesticOral.meta.palate, 'fur');
        }
      }
    }

    // Carved 1-voxel recessed flared nostrils lined with dark velvet 'eyelid_skin'
    for (const s of [-1, 1]) {
      clear(s * 3, hY - 4, 72);
      clear(s * 3, hY - 5, 72);
      point(s * 2, hY - 4, 72, nostrilCavityHex, 'eyelid_skin');
      point(s * 2, hY - 5, 72, nostrilCavityHex, 'eyelid_skin');
      point(s * 3, hY - 3, 72, muzzleVelvetHex, 'eyelid_skin');
      point(s * 3, hY - 4, 71, nostrilCavityHex, 'eyelid_skin');
    }

    // Sweeping parted dark forelock tuft draping over brow between the ears
    for (let z = 46; z <= 56; z += 1) {
      const t = (z - 46) / 10;
      const yTop = Math.round(hY + 8 - t * 4.2);
      const xShift = Math.round(t * 1.4);
      point(xShift, yTop, z, maneHex, 'fur');
      point(xShift + 1, yTop - 1, z, maneShade, 'fur');
      if (z <= 52) point(xShift - 1, yTop, z, maneHex, 'fur');
    }

    // Aligned Option B lateral eyes (warm bright amber-chestnut iris + horizontal ungulate pupil + crisp glint)
    builtSockets = sculptOptionBLateralEyes({
      point: pointNoMatte,
      clear,
      headPivot: HEAD_PIVOT,
      voxelSize: vs,
      eyeXAbs: EYE_X_ABS,
      eyeY: EYE_Y,
      eyeZ: EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: 0x8f5624,
      irisBrightHex: 0xdca048,
      pupilHex: 0x101012,
      scleraHex: 0xe6dfd2,
      catchlightHex: 0xffffff,
      eyelidHex,
      browHex: darkCoat,
      nocturnal: false,
    });
  });

  // Sculpted equine lower mandible & chin with sculpted concave trough & fleshy tongue (1 'fur' draw call)
  bone('jaw', 'head', [0, HEAD_PIVOT[1] - 9, 51], [-6, 95, 48], [6, HEAD_PIVOT[1] - 4, 75], ({ sweep, point }) => {
    const jY = HEAD_PIVOT[1] - 9;
    sweep([
      { x: 0, y: jY - 0.8, z: 50, rx: 4.3, ryTop: 1.8, ryBot: 2.6 },
      { x: 0, y: jY - 1.6, z: 58, rx: 3.4, ryTop: 1.4, ryBot: 2.2 },
      { x: 0, y: jY - 2.0, z: 66, rx: 2.9, ryTop: 1.2, ryBot: 1.8 },
      { x: 0, y: jY - 2.2, z: 72, rx: 2.4, ryTop: 1.1, ryBot: 1.5 },
    ], (x, y, z) => ({
      color: z >= 68 ? muzzleVelvetHex : darkCoat,
      mat: 'fur',
    }), { capStart: true, capEnd: 'dome' });
    // Sculpted tongue ridge & deep flanking mandibular troughs (visible when jaw opens; sigma > 1.1 at LOD0/LOD1)
    for (let z = 54; z <= 70; z += 1) {
      const isMid = z >= 57 && z <= 67;
      for (let x = -2; x <= 2; x += 1) {
        if (Math.abs(x) <= 1 && z >= 55 && z <= 68) {
          const hump = isMid ? (x === 0 ? 2 : 1) : 0;
          point(x, jY - 2, z, domesticOral.meta.tongue, 'fur');
          for (let dy = 0; dy <= hump; dy += 1) {
            point(x, jY - 1 + dy, z, domesticOral.meta.tongue, 'fur');
          }
        } else {
          point(x, jY - 3, z, domesticOral.meta.gum, 'fur');
        }
      }
    }
  });

  // Alert sculpted equine ears with curved outer pinna, recessed rose-tan inner hollow & dark tips
  // Tip height ~139 * 0.014 = 1.946m
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const eY = HEAD_PIVOT[1] + 5;
    bone(`ear_${tag}`, 'head', [s * 3.4, eY, 46.5], [s < 0 ? -9 : 1, eY - 2, 42], [s < 0 ? -1 : 9, eY + 15, 52], ({ sweep, clear, point }) => {
      sweep([
        { x: s * 3.4, y: eY - 1, z: 46.5, rx: 2.1, ryTop: 2.0, ryBot: 2.0 },
        { x: s * 4.2, y: eY + 5, z: 47.2, rx: 1.7, ryTop: 1.6, ryBot: 1.6 },
        { x: s * 4.5, y: eY + 10, z: 47.6, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
        { x: s * 4.3, y: eY + 13, z: 47.8, rx: 0.65, ryTop: 0.65, ryBot: 0.65 },
      ], (x, y, z) => ({
        color: y > eY + 9 ? pointHex : (z > 47.3 && y < eY + 10 ? earInnerHex : baseCoat),
        mat: 'fur',
      }), { capStart: true, capEnd: 'dome' });
      // Subtle forward inner-ear hollow recess
      for (let dy = 3; dy <= 7; dy += 1) {
        clear(Math.round(s * 4.2), eY + dy, 48);
        point(Math.round(s * 4.2), eY + dy, 47, earInnerHex, 'fur');
      }
    });
  }

  // Full arched horsehair dock & 2-stage cascading layered tail plume (`tail_0 -> tail_1 -> tail_2`)
  bone('tail_0', 'pelvis', [0, 92, -39], [-7, 65, -54], [7, 98, -35], ({ sweep }) => {
    sweep([
      { x: 0, y: 92, z: -38, rx: 3.0, ryTop: 3.0, ryBot: 3.0 },
      { x: 0, y: 81, z: -45, rx: 3.8, ryTop: 3.4, ryBot: 3.6 },
      { x: 0, y: 69, z: -48, rx: 4.2, ryTop: 3.8, ryBot: 4.0 },
    ], (x, y, z) => ({ color: ((Math.round(x * 2 + z) % 3) === 0) ? maneShade : maneHex, mat: 'fur' }), { capStart: true, capEnd: true });
  });
  bone('tail_1', 'tail_0', [0, 70, -47], [-7, 48, -56], [7, 73, -43], ({ sweep }) => {
    sweep([
      { x: 0, y: 70, z: -47, rx: 4.0, ryTop: 3.8, ryBot: 3.8 },
      { x: 0, y: 60, z: -48.5, rx: 3.9, ryTop: 3.6, ryBot: 3.6 },
      { x: 0, y: 52, z: -49, rx: 3.7, ryTop: 3.5, ryBot: 3.5 },
    ], (x, y, z) => ({ color: ((Math.round(x + y + z) % 3) === 0) ? maneShade : maneHex, mat: 'fur' }), { capStart: true, capEnd: true });
  });
  bone('tail_2', 'tail_1', [0, 54, -49], [-7, 34, -56], [7, 58, -43], ({ sweep }) => {
    sweep([
      { x: 0, y: 56, z: -48.6, rx: 3.7, ryTop: 3.5, ryBot: 3.5 },
      { x: 0, y: 47, z: -49.5, rx: 3.4, ryTop: 3.1, ryBot: 3.1 },
      { x: 0, y: 38, z: -50, rx: 2.6, ryTop: 2.4, ryBot: 2.4 },
    ], (x, y, z) => ({ color: ((Math.round(x + y + z) % 3) === 0) ? maneShade : maneHex, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // 4 Articulated athletic equine limbs + genuine sculpted hooves (ZERO matte_voxel ID 29!)
  // Anatomically true glenohumeral shoulder pivot (y=70) & coxofemoral hip pivot (y=73)
  // keep gallop/run suspension crisp and well within ungulate stance-hover limits.
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 9.0;
    const hx = s * 9.8;

    // Foreleg upper: muscular shoulder -> tapered forearm -> crisp articulated carpus (knee)
    bone(`leg_F${side}_upper`, 'torso', [fx, 74, 24.5], [fx - 10, 28, 13], [fx + 10, 92, 36], ({ limb }) => {
      limb([
        { x: fx, y: 86, z: 22, rxLat: 6.2, rxMed: 6.4, rFront: 8.2, rBack: 7.6, frontKeel: 0.14, backKeel: 0.12 },
        { x: fx, y: 70, z: 24.5, rxLat: 5.2, rxMed: 5.2, rFront: 6.4, rBack: 6.8, frontKeel: 0.12, backKeel: 0.16 },
        { x: fx, y: 52, z: 23.5, rxLat: 4.2, rxMed: 4.0, rFront: 4.5, rBack: 5.2, frontKeel: 0.10, backKeel: 0.22 },
        { x: fx, y: 37, z: 24.5, rxLat: 3.6, rxMed: 3.5, rFront: 3.8, rBack: 4.2 },
        { x: fx, y: 31, z: 25.0, rxLat: 3.7, rxMed: 3.6, rFront: 3.9, rBack: 4.1 },
      ], (x, y, z, vNorm) => {
        if (y < 36) return { color: pointHex, mat: 'fur' };
        if (y < 43 && ((Math.round(x) + y + z) & 1) === 0) return { color: darkCoat, mat: 'fur' };
        return domesticShade(x, y, z, vNorm);
      }, { sideSign: s });
    });

    // Foreleg lower: slender wiry equine cannon bone + rear flexor tendon + fetlock + pastern ('fur' only -> 1 draw)
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 31, 25.0], [fx - 7, 6, 17], [fx + 7, 35, 33], ({ limb, point }) => {
      limb([
        { x: fx, y: 32, z: 25.0, rxLat: 3.6, rxMed: 3.6, rFront: 3.8, rBack: 4.0 },
        { x: fx, y: 22, z: 25.0, rxLat: 2.9, rxMed: 2.9, rFront: 3.0, rBack: 3.6, backKeel: 0.24 },
        { x: fx, y: 12, z: 25.0, rxLat: 3.4, rxMed: 3.4, rFront: 3.4, rBack: 3.8, backKeel: 0.18 },
      ], (x, y, z) => ({
        color: (y <= 15 && y >= 11) ? (((x + y) & 1) === 0 ? sockHex : sockShade) : (z < 24 ? pointDark : pointHex),
        mat: 'fur',
      }), { sideSign: s, capStart: true, capEnd: true });
      sculptEquinePastern(point, {
        cx: fx,
        cz: 25.0,
        fetlockY: 14,
        pasternR: 2.9,
        hoofHeight: 6,
        pasternFwd: 2.1,
        colors: hoofColors,
      });
    });

    // Sculpted front equine hoof pivoted at coronet joint (coronet -> flared keratin wall -> iron U-shoe at y=0, 'ashlar' only -> 1 draw)
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 6, 27.1], [fx - 7, 0, 20], [fx + 7, 8, 35], ({ point }) => {
      sculptEquineHoof(point, {
        cx: fx,
        cz: 25.0,
        hoofRadiusX: 3.85,
        hoofLenBack: 3.3,
        hoofLenFront: 4.65,
        hoofHeight: 6,
        pasternFwd: 2.1,
        sideSign: s,
        colors: hoofColors,
      });
    });

    // Hindleg upper: powerful rounded thigh/quarter -> sculpted gaskin -> angular hock (`tarsus`)
    bone(`leg_B${side}_upper`, 'pelvis', [hx, 78, -26.5], [hx - 10, 29, -45], [hx + 10, 96, -12], ({ limb }) => {
      limb([
        { x: hx, y: 88, z: -24, rxLat: 6.8, rxMed: 7.0, rFront: 9.2, rBack: 8.8, frontKeel: 0.14, backKeel: 0.14 },
        { x: hx, y: 70, z: -27, rxLat: 5.8, rxMed: 5.8, rFront: 7.4, rBack: 7.6, frontKeel: 0.10, backKeel: 0.16 },
        { x: hx, y: 52, z: -32, rxLat: 4.6, rxMed: 4.5, rFront: 5.0, rBack: 6.2, frontKeel: 0.10, backKeel: 0.24 },
        { x: hx, y: 37, z: -34.2, rxLat: 3.8, rxMed: 3.7, rFront: 4.0, rBack: 5.2, backKeel: 0.28 },
        { x: hx, y: 32, z: -33.0, rxLat: 3.6, rxMed: 3.6, rFront: 3.8, rBack: 4.4 },
      ], (x, y, z, vNorm) => {
        if (y < 36) return { color: pointHex, mat: 'fur' };
        if (y < 43 && ((Math.round(x) + y + z) & 1) === 0) return { color: darkCoat, mat: 'fur' };
        return domesticShade(x, y, z, vNorm);
      }, { sideSign: s });
    });

    // Hindleg lower: crisp angular hock -> slender vertical hind cannon + Achilles tendon + fetlock + pastern ('fur' only -> 1 draw)
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 32, -33.0], [hx - 7, 6, -40], [hx + 7, 36, -23], ({ limb, point }) => {
      limb([
        { x: hx, y: 33, z: -33.0, rxLat: 3.6, rxMed: 3.6, rFront: 3.8, rBack: 4.5, backKeel: 0.24 },
        { x: hx, y: 22, z: -32.0, rxLat: 2.9, rxMed: 2.9, rFront: 3.0, rBack: 3.7, backKeel: 0.24 },
        { x: hx, y: 14, z: -31.0, rxLat: 3.4, rxMed: 3.4, rFront: 3.4, rBack: 3.8, backKeel: 0.18 },
      ], (x, y, z) => ({
        color: (y <= 16 && y >= 12) ? (((x + y) & 1) === 0 ? sockHex : sockShade) : (z < -32.5 ? pointDark : pointHex),
        mat: 'fur',
      }), { sideSign: s, capStart: true, capEnd: true });
      sculptEquinePastern(point, {
        cx: hx,
        cz: -31.0,
        fetlockY: 14,
        pasternR: 2.9,
        hoofHeight: 6,
        pasternFwd: 2.1,
        colors: hoofColors,
      });
    });

    // Sculpted hind equine hoof pivoted at coronet joint (coronet -> flared keratin wall -> iron U-shoe at y=0, 'ashlar' only -> 1 draw)
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 6, -28.9], [hx - 7, 0, -37], [hx + 7, 8, -21], ({ point }) => {
      sculptEquineHoof(point, {
        cx: hx,
        cz: -31.0,
        hoofRadiusX: 3.85,
        hoofLenBack: 3.3,
        hoofLenFront: 4.65,
        hoofHeight: 6,
        pasternFwd: 2.1,
        sideSign: s,
        colors: hoofColors,
      });
    });
  }

  const handle = r.complete();
  const saddleNode = handle.joints?.mount_saddle_attachment;
  if (saddleNode) {
    saddleNode.userData = { ...(saddleNode.userData ?? {}), isMountSaddle: true };
  }
  const sMid = domesticTorsoProfile(2);
  const rootObj = handle.object3D ?? handle.root;
  const mountSaddleSocket = Object.freeze({
    anchorLocal: Object.freeze([0, +((sMid.cy + sMid.ryTop) * vs).toFixed(4), +(2 * vs + (rootObj?.position?.z ?? 0)).toFixed(4)]),
    backLengthM: +(26 * vs).toFixed(4),
    torsoWidthM: +(sMid.rx * 2 * vs).toFixed(4),
    girthHeightM: +((sMid.ryTop + sMid.ryBot) * vs).toFixed(4),
    mountClass: 'horse',
    humpType: 'none',
    bone: 'torso',
  });
  if (rootObj) {
    rootObj.userData = { ...(rootObj.userData ?? {}), mountSaddleSocket };
  }
  handle.mountSaddleSocket = mountSaddleSocket;
  // Species-specific biomechanical refinement wrapper for legacy non-V2 equine clips (`graze`,
  // `attack`, `attack_charge`, `stagger`): ensures C1-smooth trajectories, grounded stance hooves
  // without triggering ShowcaseSoftIk binary stanceBand snaps, and zero underground hoof clipping.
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
  handle.animate = (t, clip = 'idle', params) => {
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    if (key === 'graze') {
      // Grounded equine pasture graze: 4 legs stay planted solidly at y=0 while the long
      // 2-segment neck lowers deeply to crop grass with gentle rhythmic chewing & tail swish.
      const s = Math.sin(t * 2.6);
      const chew = Math.sin(t * 5.2);
      setJ('pelvis', 0.012 * Math.sin(t * 1.4), 0, 0, 0, 0);
      setJ('torso', 0, 0, 0);
      setJ('neck_0', 0.96 + 0.06 * s, 0.05 * Math.sin(t * 1.3), 0);
      setJ('neck_1', 0.82 + 0.07 * s, 0.04 * Math.sin(t * 1.3), 0);
      setJ('head', 0.34 + 0.08 * chew, 0.06 * Math.cos(t * 1.6), 0);
      setJ('jaw', 0.06 + 0.08 * (0.5 + 0.5 * chew), 0, 0);
      setJ('tail_0', 0.08, 0.16 * Math.sin(t * 2.2), 0);
      setJ('tail_1', 0.06, 0.22 * Math.sin(t * 2.2 - 0.5), 0);
      setJ('tail_2', 0.05, 0.26 * Math.sin(t * 2.2 - 1.0), 0);
      for (const leg of ['leg_FL_upper', 'leg_FL_lower', 'hoof_FL', 'leg_FR_upper', 'leg_FR_lower', 'hoof_FR',
                         'leg_BL_upper', 'leg_BL_lower', 'hoof_BL', 'leg_BR_upper', 'leg_BR_lower', 'hoof_BR']) {
        setJ(leg, 0, 0, 0);
      }
    } else if (key === 'attack') {
      // Smooth grounded equine foreleg strike: hind legs & left foreleg stay solidly planted
      // while right foreleg sweeps smoothly through a crisp forward hoof-strike lunge without
      // crossing ShowcaseSoftIk's binary stanceBand discontinuity.
      const u = Math.max(0, Math.min(1, elapsed / 1.07));
      const env = Math.sin(u * Math.PI);
      const strikeEnv = Math.sin(u * Math.PI);
      const lunge = Math.pow(Math.max(0, Math.sin(Math.min(1, Math.max(0, (u - 0.12) / 0.68)) * Math.PI)), 1.3);
      setJ('pelvis', -0.024 * env, -0.06 * lunge, 0.03 * env, -0.022 * env, 0.045 * lunge);
      setJ('torso', 0, 0, 0);
      setJ('neck_0', -0.28 * env + 0.22 * lunge, 0.12 * lunge, 0);
      setJ('neck_1', 0.24 * env - 0.10 * lunge, 0.08 * lunge, 0);
      setJ('head', 0.14 * env - 0.16 * lunge, 0, 0);
      setJ('ear_L', -0.26 * env, 0, -0.20 * env);
      setJ('ear_R', -0.26 * env, 0, 0.20 * env);
      setJ('tail_0', 0.36 * env, 0.20 * lunge, 0);
      setJ('tail_1', 0.26 * env, 0.24 * lunge, 0);
      setJ('tail_2', 0.20 * env, 0.28 * lunge, 0);
      setJ('leg_FL_upper', 0.12 * env, 0, 0);
      setJ('leg_FL_lower', 0.12 * env, 0, 0);
      setJ('hoof_FL', -0.08 * env, 0, 0);
      setJ('leg_BL_upper', -0.10 * env, 0, 0);
      setJ('leg_BL_lower', -0.12 * env, 0, 0);
      setJ('hoof_BL', 0.12 * env, 0, 0);
      setJ('leg_BR_upper', -0.08 * env, 0, 0);
      setJ('leg_BR_lower', -0.10 * env, 0, 0);
      setJ('hoof_BR', 0.10 * env, 0, 0);
      // Right foreleg: forceful forward hoof-strike lunge staying continuously smooth across SoftIK
      setJ('leg_FR_upper', -0.19 * strikeEnv, 0, 0.03 * strikeEnv);
      setJ('leg_FR_lower', 0.20 * strikeEnv * strikeEnv, 0, 0);
      setJ('hoof_FR', -0.10 * strikeEnv, 0, 0);
    } else if (key === 'attack_charge') {
      // Smooth grounded charger drive: lowered arched warhorse neck, bounded C1 torso surge,
      // and coordinated sweeping legs staying smoothly inside stance/swing continuity.
      const u = Math.max(0, Math.min(1, elapsed / 1.19));
      const env = Math.sin(u * Math.PI);
      const w = u * Math.PI * 2.0;
      const fL = Math.sin(w);
      const fR = Math.sin(w + 0.65);
      const bL = Math.sin(w + Math.PI);
      const bR = Math.sin(w + Math.PI + 0.65);
      setJ('pelvis', 0.045 * Math.sin(w) * env, 0, 0.025 * Math.cos(w) * env, -0.018 * env, 0.045 * env);
      setJ('torso', 0, 0, 0);
      setJ('neck_0', 0.42 * env + 0.06 * Math.cos(w), 0, 0);
      setJ('neck_1', 0.28 * env - 0.05 * Math.cos(w), 0, 0);
      setJ('head', -0.22 * env, 0, 0);
      setJ('ear_L', -0.26 * env, 0, -0.22 * env);
      setJ('ear_R', -0.26 * env, 0, 0.22 * env);
      setJ('tail_0', 0.38 * env, 0.16 * Math.sin(w), 0);
      setJ('tail_1', 0.30 * env, 0.20 * Math.sin(w - 0.5), 0);
      setJ('tail_2', 0.22 * env, 0.24 * Math.sin(w - 1.0), 0);
      setJ('leg_FL_upper', 0.24 * fL * env, 0, 0);
      setJ('leg_FL_lower', Math.max(0, 0.24 * fL) * env, 0, 0);
      setJ('hoof_FL', -0.14 * fL * env, 0, 0);
      setJ('leg_FR_upper', 0.24 * fR * env, 0, 0);
      setJ('leg_FR_lower', Math.max(0, 0.24 * fR) * env, 0, 0);
      setJ('hoof_FR', -0.14 * fR * env, 0, 0);
      setJ('leg_BL_upper', 0.24 * bL * env, 0, 0);
      setJ('leg_BL_lower', -Math.max(0, 0.22 * bL) * env, 0, 0);
      setJ('hoof_BL', 0.14 * bL * env, 0, 0);
      setJ('leg_BR_upper', 0.24 * bR * env, 0, 0);
      setJ('leg_BR_lower', -Math.max(0, 0.22 * bR) * env, 0, 0);
      setJ('hoof_BR', 0.14 * bR * env, 0, 0);
    } else if (key === 'backstep') {
      // Calm, grounded C1 diagonal-pair equine backstep (eliminates 3-foot stance transition pop)
      const w = (t / 0.9) * Math.PI * 2.0;
      const d1 = Math.sin(w);
      const d2 = Math.sin(w + Math.PI);
      setJ('pelvis', -0.015, 0.02 * d1, 0.02 * Math.cos(w), 0, -0.015 * Math.abs(d1));
      setJ('torso', 0, 0, 0);
      setJ('neck_0', -0.14 + 0.04 * Math.cos(w), 0.05 * d1, 0);
      setJ('neck_1', 0.12 - 0.03 * Math.cos(w), 0.04 * d1, 0);
      setJ('head', 0.10, -0.04 * d1, 0);
      setJ('tail_0', 0.12, 0.14 * d1, 0);
      setJ('tail_1', 0.10, 0.18 * Math.sin(w - 0.4), 0);
      setJ('tail_2', 0.08, 0.22 * Math.sin(w - 0.8), 0);
      setJ('leg_FL_upper', -0.22 * d1, 0, 0);
      setJ('leg_FL_lower', Math.max(0, 0.24 * d1), 0, 0);
      setJ('hoof_FL', -0.10 * d1, 0, 0);
      setJ('leg_BR_upper', -0.22 * d1, 0, 0);
      setJ('leg_BR_lower', -Math.max(0, 0.22 * d1), 0, 0);
      setJ('hoof_BR', 0.10 * d1, 0, 0);
      setJ('leg_FR_upper', -0.22 * d2, 0, 0);
      setJ('leg_FR_lower', Math.max(0, 0.24 * d2), 0, 0);
      setJ('hoof_FR', -0.10 * d2, 0, 0);
      setJ('leg_BL_upper', -0.22 * d2, 0, 0);
      setJ('leg_BL_lower', -Math.max(0, 0.22 * d2), 0, 0);
      setJ('hoof_BL', 0.10 * d2, 0, 0);
    } else if (key === 'hit_flinch') {
      // Crisp C1 equine flinch recoil with planted hooves, pinned ears & arched neck snap
      const u = Math.max(0, Math.min(1, elapsed / 0.36));
      const env = Math.sin(u * Math.PI);
      setJ('pelvis', -0.04 * env, 0.06 * env, 0.04 * env, -0.012 * env, -0.02 * env);
      setJ('torso', 0, 0, 0);
      setJ('neck_0', -0.24 * env, 0.18 * env, -0.08 * env);
      setJ('neck_1', -0.18 * env, 0.16 * env, -0.06 * env);
      setJ('head', -0.18 * env, 0.14 * env, 0);
      setJ('ear_L', -0.28 * env, 0, -0.24 * env);
      setJ('ear_R', -0.28 * env, 0, 0.24 * env);
      setJ('tail_0', 0.24 * env, -0.18 * env, 0);
      setJ('tail_1', 0.18 * env, -0.22 * env, 0);
      setJ('tail_2', 0.14 * env, -0.26 * env, 0);
      setJ('leg_FL_upper', -0.10 * env, 0, 0);
      setJ('leg_FL_lower', 0.18 * env, 0, 0);
      setJ('hoof_FL', -0.08 * env, 0, 0);
      setJ('leg_FR_upper', -0.10 * env, 0, 0);
      setJ('leg_FR_lower', 0.18 * env, 0, 0);
      setJ('hoof_FR', -0.08 * env, 0, 0);
      setJ('leg_BL_upper', 0.10 * env, 0, 0);
      setJ('leg_BL_lower', -0.16 * env, 0, 0);
      setJ('hoof_BL', 0.06 * env, 0, 0);
      setJ('leg_BR_upper', 0.10 * env, 0, 0);
      setJ('leg_BR_lower', -0.16 * env, 0, 0);
      setJ('hoof_BR', 0.06 * env, 0, 0);
    } else if (key === 'stagger') {
      // Smooth C1 recoil stagger: planted hooves with absorbing knee/hock flex and head-toss recoil.
      const u = Math.max(0, Math.min(1, elapsed / 1.0));
      const env = Math.sin(u * Math.PI);
      const sway = Math.sin(u * Math.PI * 2.0) * env;
      setJ('pelvis', -0.055 * env, 0.08 * sway, 0.065 * sway, -0.016 * env, -0.025 * env);
      setJ('torso', 0, 0, 0);
      setJ('neck_0', -0.26 * env, 0.22 * sway, -0.10 * sway);
      setJ('neck_1', -0.18 * env, 0.18 * sway, -0.08 * sway);
      setJ('head', -0.16 * env, 0.14 * sway, 0);
      setJ('ear_L', -0.26 * env, 0, -0.22 * env);
      setJ('ear_R', -0.26 * env, 0, 0.22 * env);
      setJ('tail_0', 0.22 * env, -0.24 * sway, 0);
      setJ('tail_1', 0.16 * env, -0.28 * sway, 0);
      setJ('tail_2', 0.12 * env, -0.32 * sway, 0);
      setJ('leg_FL_upper', -0.14 * env + 0.08 * sway, 0, 0);
      setJ('leg_FL_lower', 0.24 * env, 0, 0);
      setJ('hoof_FL', -0.10 * env, 0, 0);
      setJ('leg_FR_upper', -0.14 * env - 0.08 * sway, 0, 0);
      setJ('leg_FR_lower', 0.24 * env, 0, 0);
      setJ('hoof_FR', -0.10 * env, 0, 0);
      setJ('leg_BL_upper', 0.14 * env - 0.06 * sway, 0, 0);
      setJ('leg_BL_lower', -0.22 * env, 0, 0);
      setJ('hoof_BL', 0.08 * env, 0, 0);
      setJ('leg_BR_upper', 0.14 * env + 0.06 * sway, 0, 0);
      setJ('leg_BR_lower', -0.22 * env, 0, 0);
      setJ('hoof_BR', 0.08 * env, 0, 0);
    }
    return res;
  };
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
}


function rebaseGridBuffers(meshGrid, anchorRatioY = 0.5) {
  const mesh = meshGrid.meshWithBakedAO();
  const cx = (mesh.bounds.min.x + mesh.bounds.max.x) * 0.5;
  const cy = mesh.bounds.min.y + (mesh.bounds.max.y - mesh.bounds.min.y) * anchorRatioY;
  const cz = (mesh.bounds.min.z + mesh.bounds.max.z) * 0.5;
  for (const b of mesh.buffers) {
    for (let i = 0; i < b.positions.length; i += 3) {
      b.positions[i] -= cx;
      b.positions[i + 1] -= cy;
      b.positions[i + 2] -= cz;
    }
  }
  const bounds = Object.freeze({
    min: Object.freeze({
      x: +(mesh.bounds.min.x - cx).toFixed(5),
      y: +(mesh.bounds.min.y - cy).toFixed(5),
      z: +(mesh.bounds.min.z - cz).toFixed(5),
    }),
    max: Object.freeze({
      x: +(mesh.bounds.max.x - cx).toFixed(5),
      y: +(mesh.bounds.max.y - cy).toFixed(5),
      z: +(mesh.bounds.max.z - cz).toFixed(5),
    }),
  });
  return { bounds, buffers: mesh.buffers, stats: mesh.stats, voxelSizeMeters: meshGrid.voxelSizeMeters };
}

/**
 * Pure-data voxel buffer builder for detachable equine riding tack.
 * Supports `'horse_leather_travel_saddle'` (`saddle.mount`) and `'horse_bridle_headstall'` (`bridle.head`).
 */
export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const saddleLeather = paint('fur', 0x6b381d);
  const darkTooledLeather = paint('fur', 0x422111);
  const woolBlanket = paint('silk', 0x8c2d25);
  const blanketTrim = paint('silk', 0xd8b15a);
  const forgedBrass = paint('metal', 0xd9a843);
  const stirrupIron = paint('metal', 0x737982);

  if (itemId === 'horse_leather_travel_saddle') {
    const g = grid(46, 44, 44, 0.015);
    const cx = 23;
    // Quilted saddle blanket arching over the equine dorsal back and ribcage flanks
    for (let z = 6; z <= 37; z += 1) {
      const edgeZ = z === 6 || z === 37;
      for (let dx = -16; dx <= 16; dx += 1) {
        const drop = Math.round((dx * dx) / 22);
        const by = 28 - drop;
        const border = edgeZ || Math.abs(dx) >= 15;
        g.box(cx + dx, by, z, cx + dx, by + 1, z, border ? blanketTrim : woolBlanket);
      }
    }
    // Contoured leather saddle seat, side fenders/flaps, raised pommel gullet (front +Z), and curved cantle (rear -Z)
    for (let z = 10; z <= 33; z += 1) {
      const seatSag = Math.round(2.2 * Math.sin(((z - 10) / 23) * Math.PI));
      for (let dx = -13; dx <= 13; dx += 1) {
        const drop = Math.round((dx * dx) / 20);
        const sy = 30 - drop - (Math.abs(dx) <= 7 ? seatSag : 0);
        g.box(cx + dx, sy, z, cx + dx, sy + 2, z, Math.abs(dx) >= 10 ? darkTooledLeather : saddleLeather);
      }
    }
    // Raised arched rear cantle with brass saddlebag tie-rings
    for (let dx = -9; dx <= 9; dx += 1) {
      const arch = Math.round(4.5 * Math.max(0, 1 - (dx / 10) ** 2));
      g.box(cx + dx, 30, 9, cx + dx, 32 + arch, 12, darkTooledLeather);
    }
    g.box(cx - 7, 32, 8, cx - 5, 33, 9, forgedBrass);
    g.box(cx + 5, 32, 8, cx + 7, 33, 9, forgedBrass);

    // Arched front pommel clearing the 1.56m withers + brass horn cap
    for (let dx = -7; dx <= 7; dx += 1) {
      const gullet = Math.round(3.8 * Math.max(0, 1 - (dx / 8) ** 2));
      g.box(cx + dx, 31, 31, cx + dx, 33 + gullet, 34, darkTooledLeather);
    }
    g.box(cx - 2, 37, 32, cx + 2, 38, 34, forgedBrass);

    // Hanging stirrup leathers and forged metal stirrup irons on both flanks
    for (const s of [-1, 1]) {
      const sx = cx + s * 17;
      g.box(cx + s * 13, 19, 21, sx, 22, 23, darkTooledLeather);
      g.box(sx, 7, 21, sx + s, 21, 23, darkTooledLeather);
      g.box(sx - 1, 6, 19, sx + 1, 7, 25, stirrupIron);
      g.box(sx - 1, 2, 18, sx + 1, 6, 19, stirrupIron);
      g.box(sx - 1, 2, 25, sx + 1, 6, 26, stirrupIron);
      g.box(sx - 1, 1, 18, sx + 1, 2, 26, stirrupIron);
    }

    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'saddle.mount',
      ...rebaseGridBuffers(meshGrid, 0.68),
    };
  }

  if (itemId === 'horse_bridle_headstall') {
    const g = grid(34, 30, 42, 0.012);
    const cx = 17;
    // Crownpiece and browband across upper equine forehead with brass rosette bosses
    for (let dx = -9; dx <= 9; dx += 1) {
      const arch = Math.round(3 * Math.max(0, 1 - (dx / 10) ** 2));
      g.box(cx + dx, 21 + arch, 8, cx + dx, 22 + arch, 10, darkTooledLeather);
      g.box(cx + dx, 19 + Math.round(arch * 0.5), 14, cx + dx, 20 + Math.round(arch * 0.5), 16, saddleLeather);
    }
    // Throatlatch loop beneath jowls
    for (let dx = -9; dx <= 9; dx += 1) {
      const dip = Math.round(4 * Math.max(0, 1 - (dx / 10) ** 2));
      g.box(cx + dx, 10 - dip, 8, cx + dx, 11 - dip, 10, darkTooledLeather);
    }
    // Cavesson noseband ring around muzzle bridge
    for (let deg = 0; deg < 360; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(cx + Math.cos(rad) * 7);
      const ry = Math.round(13 + Math.sin(rad) * 6);
      g.box(rx - 1, ry, 28, rx, ry + 1, 30, saddleLeather);
    }
    // Bilateral cheekpieces, brass brow rosettes, forged brass bit cheek-rings, snaffle bar, and looped reins
    for (const s of [-1, 1]) {
      g.box(cx + s * 9, 19, 14, cx + s * 10, 21, 16, forgedBrass);
      strand(g, [[cx + s * 9, 21, 9], [cx + s * 8, 16, 20], [cx + s * 7, 11, 33]], darkTooledLeather, 0.9);
      // Forged brass bit cheek-ring at mouth corner
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = (deg * Math.PI) / 180;
        const bx = cx + s * 7;
        const by = Math.round(11 + Math.sin(rad) * 2.4);
        const bz = Math.round(34 + Math.cos(rad) * 2.4);
        g.box(bx, by, bz, bx + s, by + 1, bz + 1, forgedBrass);
      }
      // Sweeping leather rein strap back toward neck crest
      strand(g, [[cx + s * 7, 9, 34], [cx + s * 8, 7, 20], [cx + s * 5, 11, 4]], saddleLeather, 0.8);
    }
    g.box(cx - 7, 11, 34, cx + 7, 12, 35, stirrupIron);
    g.box(cx - 5, 11, 4, cx + 5, 12, 5, saddleLeather);

    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'bridle.head',
      ...rebaseGridBuffers(meshGrid, 0.52),
    };
  }

  return null;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.231, y: 0, z: -0.903 }),
  max: Object.freeze({ x: 0.231, y: 1.946, z: 0.903 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  id: `col_${ASSET_ID}`,
  kind: 'aabb',
  layerMask: 1,
  isTrigger: false,
  ownerId: ASSET_ID,
  floorId: 0,
  revision: 1,
  bounds: DEFAULT_BOUNDS,
});

const DETACHABLE_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'saddle.mount',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.28, z: 0.14 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'rider.seat',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.34, z: 0.12 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'bridle.head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.02, z: 0.24 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'saddlebag.L',
    parentBoneId: 'pelvis',
    position: Object.freeze({ x: -0.28, y: 0.14, z: 0.12 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'saddlebag.R',
    parentBoneId: 'pelvis',
    position: Object.freeze({ x: 0.28, y: 0.14, z: 0.12 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  i18nKey: `pack.fauna.creature_families_core.${ASSET_ID}.name`,
  i18nLoreKey: `pack.fauna.creature_families_core.${ASSET_ID}.lore`,
  name: '家养乘骑骏马',
  nameEn: 'Domestic Riding and Caravan Horse',
  lore: '商路旅途乘骑与牵引的主力骏马，体格修长对齐成人骑乘比例，裸背鬐甲与鞍位分明，需按时饮水供草，受惊扬蹄后须轻声安抚方可复归乘位。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'fauna',
    'horse',
    'mount',
    'steed',
    'caravan',
    'domestic',
    'creature_family',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  budget: Object.freeze({
    category: 'pet',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 110,
    declaredPrimitives: 96,
    maxVertices: 5400,
    declaredVertices: 5100,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['mat_fauna_horse_coat', 'mat_fauna_horse_detail']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 36,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionFit: HORSE_MOTION_FIT,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.36,
    withersHeightM: 1.56,
    shoulderHeightM: 1.56,
    crownHeightM: 1.94,
    chestWidthM: 0.58,
    barebackVerified: true,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    sockets: DETACHABLE_SOCKETS,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  companionSpecialtyMeta: Object.freeze({
    utilitySkillTag: 'caravan_road_mount_and_draught',
    favoriteTreatTag: 'sweet_oat_and_apple_mash',
    perchOrFollowMode: 'calm_lead_rein_trot',
    moodIdleAnimTag: 'pasture_graze_and_ear_flick',
  }),
  createInstance() {
    const inst = new TameablePetArchetypeBase({
      id: ASSET_ID,
      name: '家养乘骑骏马',
      nameEn: 'Domestic Riding and Caravan Horse',
      lore: '商路旅途乘骑与牵引的主力骏马，体格修长对齐成人骑乘比例，裸背鬐甲与鞍位分明，需按时饮水供草，受惊扬蹄后须轻声安抚方可复归乘位。',
      icon: `icon_${ASSET_ID}`,
      tags: [...ASSET_ENTRY.tags],
      rigCategory: 'quadruped',
      sizeTier: 'large_beast',
      bodySizeM: 2.36,
      voxelSize: VOXEL_SIZE_M,
      habitatMedium: 'terrestrial',
      dietType: 'herbivore',
      enforcePlainNaming: true,
      petSpeciesKey: 'horse',
      favoriteBaits: [
        { itemId: 'sweet_oat_mash', labelZh: '甜燕麦草料', latentBondShift: 24 },
        { itemId: 'crisp_orchard_apple', labelZh: '脆甜果园青苹', latentBondShift: 20 },
      ],
      followGaitSpec: {
        gaitStyle: 'bounding_trot',
        idealFollowDistM: 2.4,
        catchUpSprintDistM: 6.5,
        strideFreqHz: 1.46,
        bobAmplitudeM: 0.045,
      },
      fieldSpecialtySpec: {
        specialtyType: 'truffle_and_chest_sniff',
        detectionRadiusM: 16.0,
        cooldownSec: 28,
        baseSkillCheckBonus: 3,
        cueActionZh: '双耳警觉前竖轻喷鼻息，前蹄轻叩商道路肩示意前方水草或异响',
      },
      homePremisesBehaviorSpec: {
        customerFootfallBonusPct: 0.15,
        pestAndRodentSuppressionPct: 0.10,
        nightBurglaryDeterrenceBonus: 0.22,
        preferredRestSlotType: 'stable_stall',
        idleShopBehaviorZh: '安静伫立在马厩饮水槽旁垂颈饮水嚼草，听见主人唤声便竖耳轻嘶迎上前',
      },
    });
    inst.companionSpecialtyMeta = ASSET_ENTRY.companionSpecialtyMeta;
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildDomesticHorseVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
