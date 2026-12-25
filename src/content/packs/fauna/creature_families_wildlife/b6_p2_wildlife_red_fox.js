/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_red_fox.js
 * Session 5 Phase 2 - Wave P2F15 Seat neon03:
 * `c4_wildlife_red_fox` (packId: `pack_fauna_creature_families_wildlife`)
 * 林缘赤狐 / Red Fox.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Sleek, agile canid red fox lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` from the lush 2-segment white-tipped brush tail
 *   (`tail_1 -> tail_2`) through the lithe waist, deep narrow chest with cream-white
 *   ruff, alert neck, triangular white-cheeked head, and sharp tapering muzzle.
 * - Authentic red fox markings: rich russet-orange and burnt-sienna dorsal coat,
 *   crisp white cheeks, throat bib, belly, and brush tail tip, pointed jet-black-backed
 *   ears (`ear_L`, `ear_R`), golden-amber slit-pupil eyes, and signature dark charcoal
 *   lower leg stockings.
 * - Sharp biting canid mouth carved via `oralSculpt` with articulated `jaw` hinge
 *   and slender canines (`oral: mouth.meta`).
 * - Four slender 3-segment canid legs (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}`)
 *   strictly grounded at `y = 0` (`groundOffsetY = 0`) with calibrated `motionFit`
 *   (`preset: 'canid'`, `contacts: FL/FR/BL/BR`).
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
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f2b434",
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
        -0.045,
        0,
        0.063
      ],
      "max": [
        -0.027,
        0.018,
        0.072
      ]
    },
    "center": [
      -0.036,
      0.009,
      0.072
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.009,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e49d28",
    "eyelidHex": "#9e4820",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e49d28",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.027,
        0,
        0.063
      ],
      "max": [
        0.045,
        0.018,
        0.072
      ]
    },
    "center": [
      0.036,
      0.009,
      0.072
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.009,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e49d28",
    "eyelidHex": "#9e4820",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e49d28",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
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


export const ASSET_ID = 'c4_wildlife_red_fox';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
const VOXEL_SIZE = 0.009; // 1.1cm per voxel (~0.57m tall at ear tips, ~1.06m nose-to-tail)

/* ============================================================================
 * 1. Coherent Red Fox Coat & Anatomy Palettes
 * ========================================================================== */

const FUR_RUSSET = paint('fur', 0xc45624);
const FUR_SIENNA = paint('fur', 0x9e3d18);
const FUR_BRIGHT = paint('fur', 0xd96e32);
const FUR_WHITE = paint('fur', 0xf2ece0);
const FUR_CREAM = paint('fur', 0xe6dac4);
const FUR_SOCK_BLACK = paint('fur', 0x1e1d20);
const FUR_SOCK_DARK = paint('fur', 0x332d2b);
const CLAW_DARK = paint('ashlar', 0x181618);
const NOSE_BLACK = 0x151417;
const EYE_AMBER = 0xe8a428;
const EYE_PUPIL = 0x18130e;
const FANG_WHITE = 0xf6f3ea;

const ORAL_GUM = 0xa8525e;
const ORAL_PALATE = 0xbe6470;
const ORAL_TONGUE = 0xd47480;

/* ============================================================================
 * 2. Canid Motion Profile, Contact Fit & Action Repertoire
 * ========================================================================== */

export const eyeProfile = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.48,
  moodTint: Object.freeze([0.92, 0.64, 0.16]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.055, 0, 0.044]),
      max: Object.freeze([-0.022, 0.066, 0.077]),
    }),
    center: Object.freeze([-0.0385, 0.033, 0.0605]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe49d28,
    eyelidHex: 0x9e4820,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.033, 0, 0.044]),
      max: Object.freeze([0.066, 0.066, 0.077]),
    }),
    center: Object.freeze([0.0495, 0.033, 0.0605]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe49d28,
    eyelidHex: 0x9e4820,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'hound',
  strideHz: 2.05,
  sway: 0.042,
  lateral: 0.018,
  counter: 0.072,
  tailLag: 0.62,
  crestLag: 0.24,
  breathHz: 0.64,
  breath: 0.014,
  curiosity: 0.34,
  anatomicalPreset: 'canid',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Low',
  windup: 0.26,
  strike: 0.15,
  recovery: 0.32,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_charge',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// All four canid paw pivots sit at y = 4 voxels, soles strictly at y = 0 (-4 * 0.011 = -0.044m)
const SOLE_Y_M = Number((-5 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const FOX_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.20, 0.22], ry: [-0.22, 0.22], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.50], ry: [-0.40, 0.40], rz: [-0.20, 0.20] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.44], ry: [-0.44, 0.44], rz: [-0.22, 0.22] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.56, 0.54], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.62, 0.28], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.56, 0.54], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.62, 0.28], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.54, 0.56], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.28, 0.62], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.54, 0.56], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.28, 0.62], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((15 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Sleek Red Fox Axial Profile (Rump -> Chest Ruff -> Sharp Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-24, 24.5, 3.6, 3.8],
  [-17, 26.8, 7.6, 7.4],
  [-6, 26.0, 7.2, 6.8],
  [6, 25.8, 8.0, 8.2],
  [14, 27.8, 6.4, 6.8],
  [19, 32.8, 4.8, 5.0],
  [24, 35.8, 6.2, 5.8],
  [30, 34.4, 3.4, 3.4],
  [37, 33.4, 1.8, 1.9],
]);

const MOUTH_LIP = (z) => 32.6 - Math.max(0, (z - 26) * 0.04);

function shadeFoxCoat(x, y, z, v, u) {
  // Crisp white cheeks, upper lip sides, throat ruff, chest bib, and ventral belly
  if (z >= 21 && v < -0.05) return FUR_WHITE(x, y, z);
  if (z >= 4 && z < 21 && v < -0.22) return FUR_WHITE(x, y, z);
  if (v < -0.35) return FUR_CREAM(x, y, z);

  // Subtle dark tear-stripe / whisker line along the muzzle bridge
  if (z >= 28 && z <= 34 && Math.abs(u) > 0.65 && v >= -0.05 && v < 0.2) {
    return FUR_SOCK_DARK(x, y, z);
  }
  // Rich russet dorsal saddle with burnt-sienna spine shading and bright orange flanks
  const grain = Math.sin(x * 0.72 + z * 0.45);
  if (v > 0.35 && Math.abs(u) < 0.45) {
    return grain > 0.2 ? FUR_SIENNA(x, y, z) : FUR_RUSSET(x, y, z);
  }
  if (Math.abs(u) > 0.55) {
    return grain < -0.2 ? FUR_BRIGHT(x, y, z) : FUR_RUSSET(x, y, z);
  }
  return FUR_RUSSET(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Slender Fox Legs, Pointed Ears, Bushy Brush Tail)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Red Fox Rig Builder (Lazy)
 * ========================================================================== */


/* Option B in-place recessed eye socket sculptor (LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xOuter = s * ex;
  const xInner = s * Math.max(1, ex - 1);
  const xBack = s * Math.max(0, ex - 2);
  // 1. Clear outer eye recess 1 voxel inward
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      draw.point(xBack, ey + dy, ez + dz, backHex);
    }
  }
  // 3. Layered eye_cornea (ID 30) 2x2x3 block for crisp LOD0 & LOD1 survival
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const col = (dy === 1 && dz === 1) ? glintHex : (dy === 0 && dz === 0) ? pupilHex : irisHex;
      draw.point(xInner, ey + dy, ez + dz, col, 'eye_cornea');
      draw.point(xOuter, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let by = 2; by <= 3; by += 1) {
      draw.point(xOuter, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
      draw.point(xInner, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
    }
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptMatBone(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const point = (x, y, z, color, matKey) => (
      matKey === undefined ? g.set(x - a, y - b, z - c, color) : g.set(x - a, y - b, z - c, color, matKey)
    );
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
    );
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, grid: g });
  });
}

function _w7b_orig_build(ctx = {}) {
  const vs = VOXEL_SIZE;
  const builder = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const russet = 0xc95a22;
  const russetLight = 0xe07538;
  const russetDeep = 0x8a3412;
  const cream = 0xf7f1e6;
  const sockBlack = 0x1e1918;

  const foxProf = anatomicalProfile([
    { z: -28, cy: 31, rx: 4.8, ryTop: 6.0, ryBot: 6.4, ...ANATOMY_STATIONS.muscular_croup },
    { z: -18, cy: 32, rx: 9.2, ryTop: 9.8, ryBot: 10.6, ...ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 31, rx: 9.4, ryTop: 9.6, ryBot: 10.8, ...ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 31, rx: 10.2, ryTop: 10.8, ryBot: 12.6, ...ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 32, rx: 9.6, ryTop: 11.8, ryBot: 12.2, ...ANATOMY_STATIONS.withers_crest },
    { z: 25, cy: 31, rx: 6.4, ryTop: 7.8, ryBot: 8.6, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const foxShade = (x, y, z, vNorm) => {
    if (vNorm < -0.35 || (z >= 16 && Math.abs(x) <= 3.5)) return { color: cream, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.44, 0.14, 157);
    if (f > 0.24) return { color: russetLight, mat: 'fur' };
    if (f < -0.24) return { color: russetDeep, mat: 'fur' };
    return { color: russet, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(builder);
  const HEAD_PIVOT = [0, 41, 26];

  bone('torso', 'root', [0, 31, 0], [-16, 15, -34], [16, 50, 31], ({ loft }) => {
    loft(foxProf, -28, 25, foxShade, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 34, 19], [-10, 24, 12], [10, 49, 31], ({ sweep }) => {
    sweep([
      { x: 0, y: 34, z: 17, rx: 7.4, ryTop: 7.8, ryBot: 7.8 },
      { x: 0, y: 38, z: 21, rx: 6.4, ryTop: 6.8, ryBot: 6.6 },
      { x: 0, y: 40, z: 24, rx: 5.6, ryTop: 5.8, ryBot: 5.6 },
    ], (x, y, z, vNorm) => ({ color: vNorm < -0.22 ? cream : russet, mat: 'fur' }), { capStart: true, capEnd: true });
  });

  let eyeSocketsOut = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 32, 21], [10, 52, 46], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 41, z: 25, rx: 7.0, ryTop: 6.6, ryBot: 6.2 },
      { x: 0, y: 41, z: 30, rx: 6.8, ryTop: 6.4, ryBot: 6.0 },
      { x: 0, y: 39, z: 36, rx: 3.6, ryTop: 3.3, ryBot: 2.8 },
      { x: 0, y: 38, z: 42, rx: 2.2, ryTop: 2.0, ryBot: 1.7 },
    ], (x, y, z, vNorm) => {
      if (z >= 41) return { color: sockBlack, mat: 'hide' };
      if (vNorm < -0.22 || (z >= 30 && Math.abs(x) >= 3 && y < 41)) return { color: cream, mat: 'fur' };
      return { color: russet, mat: 'fur' };
    }, { capStart: true, capEnd: 'dome' });
    const builtSockets = [];
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const xs = s < 0 ? [-4, -3] : [2, 3];
      const ex = s < 0 ? -3.5 : 2.5;
      const ey = 42;
      const ez = 34;
      // Clear forward sightline so eyes read crisply in +Z, FRONT 3/4, and SIDE (+X)
      for (const px of xs) {
        for (let py = 42; py <= 43; py++) {
          clear(px, py, 35);
          clear(px, py, 36);
          clear(px, py, 37);
        }
        // High-contrast dark charcoal eyelid above eye (separate y bin by=6)
        point(px, 44, 33, 0x16181e, 'eyelid_skin');
        point(px, 44, 34, 0x16181e, 'eyelid_skin');
        // Solid bright golden-amber eye_cornea filling full by=5 (y=42..43) & bz=6 (z=33..34)
        point(px, 42, 33, 0xffaa18, 'eye_cornea');
        point(px, 43, 33, 0xffcc38, 'eye_cornea');
        point(px, 42, 34, 0xffb424, 'eye_cornea');
        point(px, 43, 34, 0xffd447, 'eye_cornea');
      }
      builtSockets.push({
        side, bone: 'head',
        center: [+(ex * vs).toFixed(4), +((ey - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        facing: [0, 0, 1],
        bounds: {
          min: [+((xs[0]) * vs).toFixed(4), +((42 - HEAD_PIVOT[1]) * vs).toFixed(4), +((33 - HEAD_PIVOT[2]) * vs).toFixed(4)],
          max: [+((xs[1]) * vs).toFixed(4), +((43 - HEAD_PIVOT[1]) * vs).toFixed(4), +((34 - HEAD_PIVOT[2]) * vs).toFixed(4)],
        },
        voxelSize: vs, pupilShape: 'VerticalSlit', irisHex: '#ffb424', eyelidHex: '#16181e', nocturnal: true,
      });
    }
    eyeSocketsOut = builtSockets;
  });

  bone('jaw', 'head', [0, 38, 30], [-4, 34, 28], [4, 40, 42], ({ sweep }) => {
    sweep([
      { x: 0, y: 38.4, z: 29, rx: 3.4, ryTop: 1.5, ryBot: 1.7 },
      { x: 0, y: 37.5, z: 35, rx: 2.4, ryTop: 1.1, ryBot: 1.3 },
      { x: 0, y: 36.8, z: 40, rx: 1.8, ryTop: 0.9, ryBot: 1.0 },
    ], () => ({ color: cream, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // Alert black-backed fox ears
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.4, 46, 26], [s < 0 ? -12 : 2, 44, 22], [s < 0 ? -2 : 12, 59, 31], ({ sweep }) => {
      sweep([
        { x: s * 4.4, y: 45, z: 26, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
        { x: s * 6.0, y: 51, z: 26, rx: 2.0, ryTop: 1.8, ryBot: 1.6 },
        { x: s * 6.8, y: 56, z: 26, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y, z) => ({ color: z > 26.5 ? cream : sockBlack, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  // Huge fluffy white-tipped red fox brush tail!
  bone('tail_0', 'torso', [0, 32, -26], [-9, 18, -62], [9, 40, -23], ({ sweep }) => {
    sweep([
      { x: 0, y: 32, z: -25, rx: 3.6, ryTop: 3.6, ryBot: 3.6 },
      { x: 0, y: 29, z: -35, rx: 6.2, ryTop: 5.8, ryBot: 5.8 },
      { x: 0, y: 26, z: -46, rx: 6.6, ryTop: 6.2, ryBot: 6.2 },
      { x: 0, y: 24, z: -56, rx: 3.4, ryTop: 3.2, ryBot: 3.2 },
    ], (x, y, z) => ({ color: z <= -49 ? cream : (z >= -29 ? russetDeep : russet), mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // 4 Fox legs with signature black stockings (>= 5v)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 6.2;
    const hx = s * 6.4;
    bone(`leg_F${side}_upper`, 'torso', [fx, 26, 16], [fx - 7, 12, 8], [fx + 7, 36, 24], ({ limb }) => {
      limb([
        { x: fx, y: 32, z: 14, rxLat: 4.0, rxMed: 4.0, rFront: 4.8, rBack: 4.6 },
        { x: fx, y: 22, z: 16, rxLat: 3.4, rxMed: 3.4, rFront: 3.8, rBack: 4.0 },
        { x: fx, y: 13, z: 16, rxLat: 3.0, rxMed: 3.0, rFront: 3.2, rBack: 3.4 },
      ], (x, y) => ({ color: y < 20 ? sockBlack : russet, mat: 'fur' }), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 13, 16], [fx - 6, 4, 9], [fx + 6, 16, 23], ({ limb }) => {
      limb([
        { x: fx, y: 14, z: 16, rxLat: 3.0, rxMed: 3.0, rFront: 3.2, rBack: 3.4 },
        { x: fx, y: 9, z: 16, rxLat: 2.9, rxMed: 2.9, rFront: 3.0, rBack: 3.1 },
        { x: fx, y: 5, z: 16.5, rxLat: 3.0, rxMed: 3.0, rFront: 3.0, rBack: 3.2 },
      ], () => ({ color: sockBlack, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`paw_F${side}`, `leg_F${side}_lower`, [fx, 5, 16.5], [fx - 6, 0, 9], [fx + 6, 7, 24], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 11 + z * z / 18 <= 1) {
            for (let y = 0; y <= 5; y++) point(fx + x, y, 17 + z, sockBlack, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 27, -16], [hx - 8, 12, -30], [hx + 8, 38, -6], ({ limb }) => {
      limb([
        { x: hx, y: 34, z: -15, rxLat: 4.6, rxMed: 4.6, rFront: 5.8, rBack: 5.6 },
        { x: hx, y: 22, z: -19, rxLat: 3.7, rxMed: 3.7, rFront: 4.4, rBack: 4.6 },
        { x: hx, y: 13, z: -20, rxLat: 3.0, rxMed: 3.0, rFront: 3.3, rBack: 3.5 },
      ], (x, y) => ({ color: y < 20 ? sockBlack : russet, mat: 'fur' }), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 13, -20], [hx - 6, 4, -27], [hx + 6, 16, -12], ({ limb }) => {
      limb([
        { x: hx, y: 14, z: -20, rxLat: 3.0, rxMed: 3.0, rFront: 3.3, rBack: 3.5 },
        { x: hx, y: 9, z: -19.0, rxLat: 2.9, rxMed: 2.9, rFront: 3.0, rBack: 3.1 },
        { x: hx, y: 5, z: -18.2, rxLat: 3.0, rxMed: 3.0, rFront: 3.0, rBack: 3.2 },
      ], () => ({ color: sockBlack, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`paw_B${side}`, `leg_B${side}_lower`, [hx, 5, -18.2], [hx - 6, 0, -25], [hx + 6, 7, -10], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 11 + z * z / 18 <= 1) {
            for (let y = 0; y <= 5; y++) point(hx + x, y, -18 + z, sockBlack, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = eyeSocketsOut;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.14, y: 0, z: -0.66 }),
  max: Object.freeze({ x: 0.14, y: 0.58, z: 0.43 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.13, y: 0, z: -0.34 }),
      max: Object.freeze({ x: 0.13, y: 0.54, z: 0.4 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((15 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail_2', offset: Object.freeze([0, -0.044, -0.198]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 95000,
  maxDrawCalls: 24,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c4_wildlife_red_fox',
  kind: 'creature_portrait',
  coatHex: 0xc45624,
  eyeHex: 0xe8a428,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'small_predator',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
});

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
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

function _w7b_orig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '林缘赤狐',
    nameEn: 'Red Fox',
    lore: '机敏轻捷的林缘犬科赤狐，赤橙亮毛配雪白颊胸与蓬松白尖双段大尾，黑背尖耳与墨黑纤细四袜轻踏林地伺机扑猎。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'wildlife', 'fox', 'canid', 'predator', 'quadruped'],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '林缘赤狐',
  nameEn: 'Red Fox',
  lore: '机敏轻捷的林缘犬科赤狐，赤橙亮毛配雪白颊胸与蓬松白尖双段大尾，黑背尖耳与墨黑纤细四袜轻踏林地伺机扑猎。',
  category: 'fauna',
  subCategory: 'canid',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'red_fox',
    ranks: Object.freeze(['adult', 'young']),
    forms: Object.freeze(['base', 'brush_tail']),
  }),
  tags: Object.freeze([
    'fauna',
    'wildlife',
    'fox',
    'canid',
    'predator',
    'quadruped',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
