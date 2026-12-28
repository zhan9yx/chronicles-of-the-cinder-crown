/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_beach_sand_crabs.js
 * Session 5 Phase 3 - Wave P3F05 - Seat neon02
 *
 * Asset: `c10_amb_beach_sand_crabs`
 * Pack: `pack_c10_ambient_wildlife_and_critters`
 * Name: 海滩沙蟹群 / Tideline Ghost Sand-Crab Cluster
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted trapezoidal pale sandy-gold ghost-crab carapace (`axialProfile`,
 *   `sculptor`, `loftSocketPlug`) with speckled sand-grain camouflage, wet-shell iridescent
 *   dorsal sheen (`iridescent_scale`), pale ventral sternum, and tucked telson (`tail_0`).
 * - Signature tall erect glossy-black ghost-crab eyestalks with crisp sun-glint highlights,
 *   delicate sensory antennules, and articulated organic-sifting mouthparts via `oralSculpt`
 *   (`oral: mouth.meta`).
 * - Naturally asymmetric sandy-ochre articulated pincers (`arm_L/R_upper -> lower`) and 4 pairs
 *   of long nimble running legs (`leg_FL/FR`, `leg_mid1_L/R`, `leg_mid2_L/R`, `leg_BL/BR`)
 *   grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'heavy'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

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
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.006,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2c852",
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
        -0.042,
        0.06,
        0.024
      ],
      "max": [
        -0.024,
        0.078,
        0.042
      ]
    },
    "center": [
      -0.033,
      0.069,
      0.033
    ],
    "facing": [
      0,
      1,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": 14204564,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03,
        0.06,
        0.024
      ],
      "max": [
        0.048,
        0.078,
        0.042
      ]
    },
    "center": [
      0.039,
      0.069,
      0.033
    ],
    "facing": [
      0,
      1,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": 14204564,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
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


export const ASSET_ID = 'c10_amb_beach_sand_crabs';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.006;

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
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Compound', nocturnalDilate: 0.15, nightGlow: 0.1, moodTint: 'amber_chitin' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.042, 0.048, 0.018]),
      max: Object.freeze([-0.024, 0.084, 0.042]),
    }),
    center: Object.freeze([-0.033, 0.069, 0.033]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.006,
    pupilShape: 'Compound',
    irisHex: 0x181c22,
    eyelidHex: 0xd8be94,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.03, 0.048, 0.018]),
      max: Object.freeze([0.048, 0.084, 0.042]),
    }),
    center: Object.freeze([0.039, 0.069, 0.033]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.006,
    pupilShape: 'Compound',
    irisHex: 0x181c22,
    eyelidHex: 0xd8be94,
    nocturnal: false,
  }),
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  strideHz: 2.35,
  sway: 0.038,
  lateral: 0.072,
  counter: 0.036,
  tailLag: 0.22,
  crestLag: 0.18,
  breathHz: 0.56,
  breath: 0.006,
  curiosity: 0.32,
  idle: 'forage',
  windup: 0.26,
  strike: 0.12,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
});

// Grounded in PAL_SAND_CRABS (never 0)
const PAL = Object.freeze({
  sandDark: 0x9e845e,
  sandUmber: 0xa89474,
  sandMid: 0xb89c72,
  sandWarm: 0xc2ad8a,
  sandGold: 0xcfb386,
  sandLight: 0xd6c29e,
  sandCream: 0xf2eadc,
  clawOchre: 0xd9a46c,
  clawBright: 0xe8be8c,
  clawTip: 0xf5efe2,
  eyeBlack: 0x24201c,
  eyeGlint: 0xf5f2eb,
  tarsusTip: 0x6e5b42,
  throat: 0x453528,
  palate: 0x6e5440,
  gum: 0x2e2420,
  tongue: 0xa88264,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeSandShell(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 9) return n > 0.4 ? PAL.sandCream : PAL.sandLight;
  // Fine dappled beach-sand camouflage speckles
  if (n > 0.84) return PAL.sandCream;
  if (n > 0.64) return PAL.sandLight;
  if (n > 0.42) return PAL.sandGold;
  if (n > 0.22) return PAL.sandWarm;
  if (n > 0.08) return PAL.sandUmber;
  return PAL.sandDark;
}

function shadeClaw(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (n > 0.65) return PAL.clawBright;
  if (n > 0.25) return PAL.clawOchre;
  return PAL.sandMid;
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.22], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.24, 0.26], ry: [-0.32, 0.32], rz: [-0.16, 0.16] }),
  jaw: jointLimits('jaw', false, { rx: [-0.06, 0.48], ry: [-0.08, 0.08], rz: [-0.06, 0.06] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.2], ry: [-0.2, 0.2], rz: [-0.14, 0.14] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.62, 0.52], ry: [-0.55, 0.45], rz: [-0.42, 0.42] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.55, 0.45], ry: [-0.48, 0.4], rz: [-0.36, 0.36] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.62, 0.52], ry: [-0.45, 0.55], rz: [-0.42, 0.42] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.55, 0.45], ry: [-0.4, 0.48], rz: [-0.36, 0.36] }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.48, 0.48], ry: [-0.44, 0.44], rz: [-0.38, 0.44] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.48, 0.48], ry: [-0.44, 0.44], rz: [-0.44, 0.38] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_ML1_upper: jointLimits('leg_ML1_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.38, 0.44] }),
  leg_ML1_lower: jointLimits('leg_ML1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_MR1_upper: jointLimits('leg_MR1_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.44, 0.38] }),
  leg_MR1_lower: jointLimits('leg_MR1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_ML2_upper: jointLimits('leg_ML2_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.38, 0.44] }),
  leg_ML2_lower: jointLimits('leg_ML2_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_MR2_upper: jointLimits('leg_MR2_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.44, 0.38] }),
  leg_MR2_lower: jointLimits('leg_MR2_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.48, 0.48], ry: [-0.44, 0.44], rz: [-0.38, 0.44] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.48, 0.48], ry: [-0.44, 0.44], rz: [-0.44, 0.38] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
});

// 4 corner decapod support contacts (FL/FR/BL/BR) matching arachnid preset; all 8 legs grounded flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE, -14 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([4 * VOXEL_SIZE, -14 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower']),
      at: Object.freeze([-5 * VOXEL_SIZE, -14 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower']),
      at: Object.freeze([5 * VOXEL_SIZE, -14 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Squared-trapezoidal ghost sand-crab carapace profile [z, centreY, rx, ry] (-15 to +16)
const GHOST_CRAB_PROFILE = axialProfile([
  [-15, 9.8, 4.8, 2.4],
  [-11, 11.4, 11.2, 4.4],
  [-5, 12.2, 14.4, 5.4],
  [2, 12.4, 15.2, 5.6],
  [9, 11.8, 13.8, 4.8],
  [13, 11.0, 9.6, 3.8],
  [16, 10.4, 4.8, 2.4],
]);

// Material-aware bone sculptor for subtle wet-carapace sheen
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
      const loft = (profile, start, end, shade) => {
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

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(GHOST_CRAB_PROFILE, {
    hinge: [0, 9, 9],
    lip: () => 9.8,
    tip: 18,
    baleen: false,
    skin: (x, y, z) => shadeSandShell(x, y, z),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 11, tip: 17 },
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return rigHandle.bone(name, parent, pivot);
      return rigHandle.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => {
          const cleanMat = mat === 'iridescent_scale'
            ? 'glaze'
            : (typeof mat === 'string' && mat.length > 0 ? mat : 'scale');
          return origSet(x, y, z, col, cleanMat);
        };
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partMat = createMaterialPart(semRig);

  const plugHead = loftSocketPlug(GHOST_CRAB_PROFILE, 9, -1, 0.26, 2);
  const plugTail = loftSocketPlug(GHOST_CRAB_PROFILE, -11, 1, 0.24, 2);

  // 1. TORSO: Trapezoidal mottled sandy-gold ghost-crab carapace + subtle wet tideline sheen
  partMat('torso', 'root', [0, 11, 0], [-17, 6, -13], [17, 20, 11], ({ point, loft }) => {
    loft(GHOST_CRAB_PROFILE, -11, 9, (x, y, z, v) => {
      if (v > 0.62) return [shadeSandShell(x, y, z), 'iridescent_scale'];
      return shadeSandShell(x, y, z);
    });
    // Subtle raised H-groove cardiac ridge characteristic of beach ghost crabs
    for (let z = -5; z <= 4; z++) {
      point(-4, 17, z, PAL.sandDark);
      point(4, 17, z, PAL.sandDark);
    }
    for (let x = -4; x <= 4; x++) {
      point(x, 17, 0, PAL.sandDark);
    }
  });

  // 2. HEAD: Anterior orbital brow + oralSculpt upper cavity + tall erect glossy black eyestalks
  partMat('head', 'torso', [0, 11, 9], [-14, 6, 6], [14, 27, 20], ({ point, clear, rod, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeSandShell(x, y, z));
    loft(GHOST_CRAB_PROFILE, 9, 16, (x, y, z, v, u, depth) => {
      if (z >= 12) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      if (v > 0.5) return [shadeSandShell(x, y, z), 'iridescent_scale'];
      return shadeSandShell(x, y, z);
    });

    mouth.dentition({ point }, true);

    // Tall vertical ghost-crab eyestalks topped with glossy black corneas & bright sun-glints
    for (const s of [-1, 1]) {
      __w16cSweep(point, 
        [
          [s * 5, 13, 12, 1.1],
          [s * 5.8, 17, 13, 1.0],
          [s * 6, 22, 13.5, 1.2],
        ],
        PAL.sandWarm
      );
      // Wave-16C: Rounded terminal glossy obsidian crab eyestalk bulb (ZERO boxy square blocks)
      for (let x = s * 6 - 2; x <= s * 6 + 2; x++) {
        for (let y = 19; y <= 25; y++) {
          for (let z = 11; z <= 16; z++) clear(x, y, z);
        }
      }
      // Sculpted smooth tapered stalk neck socket collar
      __w16cSweep(point, [
        [s * 5.8, 17, 13.0, 1.05],
        [s * 6.0, 20, 13.4, 1.15],
        [s * 6.0, 22, 13.6, 1.05],
      ], PAL.sandWarm);
      // Rounded glossy obsidian compound eye dome
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 <= 2.3) {
              const col = (dx === 0 && dy === 1 && dz === 1) ? PAL.eyeGlint : 0x09080c;
              point(s * 6 + dx, 22 + dy, 14 + dz, col, 'eye_cornea');
            }
          }
        }
      }
      // Compact protective sandy rim collar around base of stalk eye
      point(s * 6, 20, 13, PAL.sandDark, 'eyelid_skin');
      point(s * 6, 20, 14, PAL.sandWarm, 'eyelid_skin');
      point(s * 6 - s, 21, 13, PAL.sandWarm, 'eyelid_skin');
      // Fine twitching sensory antennules
      __w16cSweep(point, 
        [
          [s * 2.5, 11, 15, 0.6],
          [s * 4, 12, 18, 0.5],
        ],
        PAL.sandDark
      );
    }
    // Interior-only sealed throat bulkhead at z = 9 wrapped in sand shell
    for (let x = -2; x <= 2; x++) {
      for (let y = 7; y <= 11; y++) point(x, y, 9, mouth.meta.throat);
      point(x, 6, 9, PAL.sandDark);
    }
    for (let y = 7; y <= 11; y++) {
      for (const sx of [-3, 3]) point(sx, y, 9, PAL.sandDark);
    }
    // Interior-only vaulted palate roof (z = 13..14) strictly at x = 0 beneath sand carapace
    for (let z = 13; z <= 14; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 12 : 10;
        for (let y = 6; y < roofY; y++) clear(x, y, z);
        if (ax === 0) {
          point(0, roofY, z, PAL.palate);
          point(0, roofY + 1, z, PAL.sandWarm);
        } else {
          for (let y = roofY; y <= 12; y++) point(x, y, z, PAL.sandWarm);
        }
      }
    }
    point(0, 12, 15, PAL.sandWarm);
    for (let z = 13; z <= 17; z++) clear(0, 9, z);
  });

  // 3. JAW: Articulated sand-sifting mouthparts & maxillipeds via oralSculpt
  partMat('jaw', 'head', [0, 9, 9], [-8, 5, 9], [8, 12, 18], ({ point, clear, rod, loft }) => {
    loft(GHOST_CRAB_PROFILE, 10, 15, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeSandShell(x, y, z);
      }
      return col;
    });
    mouth.dentition({ point }, false);
    for (const s of [-1, 1]) {
      __w16cSweep(point, 
        [
          [s * 3, 8.8, 13.5, 1.0],
          [s * 1.8, 9.0, 16.5, 0.8],
        ],
        PAL.clawOchre
      );
    }
    for (let z = 13; z <= 14; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = ax <= 1 ? 7 : 9;
        for (let y = topY + 1; y <= 12; y++) clear(x, y, z);
        point(x, 6, z, PAL.sandDark);
        if (ax === 0) {
          point(0, topY, z, PAL.tongue);
        } else {
          for (let y = 7; y <= topY; y++) point(x, y, z, PAL.sandWarm);
        }
      }
    }
    point(0, 7, 15, PAL.sandWarm);
  });

  // 4. TAIL_0: Folded pale sand-crab abdomen telson
  part('tail_0', 'torso', [0, 9, -11], [-8, 6, -17], [8, 14, -9], ({ loft }) => {
    plugTail.draw(loft, (x, y, z) => shadeSandShell(x, y, z));
    loft(GHOST_CRAB_PROFILE, -15, -11, (x, y, z) => shadeSandShell(x, y, z));
  });

  // 5. TWIN ARTICULATED SAND-OCHRE PINCER CLAWS (naturally asymmetric major right claw)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const scale = s > 0 ? 1.18 : 0.96;
    const uLoX = s < 0 ? -21 : 8;
    const uHiX = s < 0 ? -8 : 21;
    part(`arm_${side}_upper`, 'torso', [s * 11, 10, 6], [uLoX, 7, 3], [uHiX, 16, 16], ({ point }) => {
      __w16cSweep(point, 
        [
          [s * 11, 10, 6, 2.2 * scale],
          [s * 14, 10.6, 10, 2.0 * scale],
          [s * 16, 11, 13, 2.1 * scale],
        ],
        shadeClaw
      );
    });

    const lLoX = s < 0 ? -23 : 5;
    const lHiX = s < 0 ? -5 : 23;
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 16, 11, 13], [lLoX, 6, 10], [lHiX, 18, 25], ({ point }) => {
      __w16cSweep(point, 
        [
          [s * 16, 11, 13, 2.3 * scale],
          [s * 14.5, 11.4, 17, 3.1 * scale],
          [s * 12, 11.4, 20, 2.7 * scale],
        ],
        shadeClaw
      );
      __w16cSweep(point, 
        [
          [s * 12, 12.6, 20, 1.5 * scale],
          [s * 9, 12.8, 22.5, 1.2 * scale],
          [s * 6.5, 11.8, 23.8, 0.8],
        ],
        PAL.clawTip
      );
      __w16cSweep(point, 
        [
          [s * 12, 10.0, 20, 1.4 * scale],
          [s * 9.2, 9.8, 22.4, 1.1 * scale],
          [s * 7, 10.4, 23.5, 0.7],
        ],
        PAL.clawTip
      );
    });
  }

  // 6. FOUR PAIRS OF LONG NIMBLE GHOST-CRAB RUNNING LEGS (8 legs = 16 joints)
  // Every lower tarsus lands flush at y = 0..2 with solid footpads surviving LOD1 step=2.
  const legSpecs = [
    { prefix: 'leg_L1', hipX: -13, hipZ: 4, kneeX: -22, kneeZ: 8, footX: -26, footZ: 11 },
    { prefix: 'leg_R1', hipX: 13, hipZ: 4, kneeX: 22, kneeZ: 8, footX: 26, footZ: 11 },
    { prefix: 'leg_ML1', hipX: -14, hipZ: 0, kneeX: -24, kneeZ: 1, footX: -29, footZ: 2 },
    { prefix: 'leg_MR1', hipX: 14, hipZ: 0, kneeX: 24, kneeZ: 1, footX: 29, footZ: 2 },
    { prefix: 'leg_ML2', hipX: -13, hipZ: -4, kneeX: -23, kneeZ: -6, footX: -28, footZ: -8 },
    { prefix: 'leg_MR2', hipX: 13, hipZ: -4, kneeX: 23, kneeZ: -6, footX: 28, footZ: -8 },
    { prefix: 'leg_L3', hipX: -11, hipZ: -8, kneeX: -19, kneeZ: -12, footX: -24, footZ: -16 },
    { prefix: 'leg_R3', hipX: 11, hipZ: -8, kneeX: 19, kneeZ: -12, footX: 24, footZ: -16 },
  ];

  for (const { prefix, hipX, hipZ, kneeX, kneeZ, footX, footZ } of legSpecs) {
    const hipY = 10;
    const kneeY = 14;
    const uLo = [Math.min(hipX, kneeX) - 3, hipY - 3, Math.min(hipZ, kneeZ) - 3];
    const uHi = [Math.max(hipX, kneeX) + 3, kneeY + 3, Math.max(hipZ, kneeZ) + 3];
    part(`${prefix}_upper`, 'torso', [hipX, hipY, hipZ], uLo, uHi, ({ point }) => {
      __w16cSweep(point, 
        [
          [hipX, hipY, hipZ, 1.8],
          [Math.round((hipX + kneeX) * 0.5), kneeY, Math.round((hipZ + kneeZ) * 0.5), 1.6],
          [kneeX, kneeY, kneeZ, 1.6],
        ],
        shadeSandShell
      );
    });

    const lLo = [Math.min(kneeX, footX) - 3, 0, Math.min(kneeZ, footZ) - 3];
    const lHi = [Math.max(kneeX, footX) + 3, kneeY + 3, Math.max(kneeZ, footZ) + 3];
    part(`${prefix}_lower`, `${prefix}_upper`, [kneeX, kneeY, kneeZ], lLo, lHi, ({ point, rod }) => {
      __w16cSweep(point, 
        [
          [kneeX, kneeY, kneeZ, 1.5],
          [Math.round((kneeX + footX) * 0.5), 7, Math.round((kneeZ + footZ) * 0.5), 1.3],
          [footX, 2, footZ, 1.1],
        ],
        shadeClaw
      );
      // Grounded tarsal tip sitting flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, footX - 2, 0, footZ - 2, footX + 2, 2, footZ + 2, (x, y, z) => {
        if (Math.abs(x - footX) === 2 && Math.abs(z - footZ) === 2) return null;
        return y === 0 ? PAL.tarsusTip : PAL.sandUmber;
      });
    });
  }

  const handle = rigHandle.complete();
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
  name: '海滩沙蟹群',
  nameEn: 'Tideline Ghost Sand-Crab Cluster',
  lore: '保护色与浅金细沙几乎融为一体的海滩疾行小蟹群，竖着黑亮眼柄在浪线边缘筛食有机碎屑，遇影即入沙洞。',
  category: 'fauna',
  domain: 'fauna',
  rigCategory: 'crustacean_cluster',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'plaza_coast_wetland', 'sand_crabs']),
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
