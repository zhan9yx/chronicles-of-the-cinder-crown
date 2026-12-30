/**
 * @file src/content/packs/cultures/marches_ironthorn/p3f_frostspine_watch_mastiff.js
 * Session 5 Phase 3 - Wave P3F26 - Seat neon02
 *
 * Asset: `c3_it_pet_frostspine_watch_mastiff`
 * Pack: `pack_c3_culture_marches_ironthorn`
 * Name: 北境巡防獒犬 / Frostspine Frontier Watch Mastiff
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted heavy-boned northern frontier guard mastiff (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with thick iron-grey and charcoal-black winter coat, shaggy frosty-silver
 *   ruff and chest mane, dark mask, golden-amber watch eyes, folded triangular mastiff drop ears
 *   (`ear_L/R`), and lush 3-segment plumed tail (`tail_0 -> tail_1 -> tail_2`).
 * - Wide riveted leather anti-wolf spiked guard collar (`neck_0`) studded with forged steel
 *   conical spikes, iron rivets, and a garrison leash D-ring (`iron`/`brass`), paired with a
 *   reinforced patrol chest harness across the broad brisket.
 * - Full carnivore oral cavity, tongue & prominent canine fangs via `oralSculpt`
 *   (`oral: mouth.meta`) with articulated `jaw`.
 * - Four heavy 3-segment snow-mastiff legs ending in wide clawed paws
 *   (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at `y = 0` on both LOD0 and
 *   LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'canid'`),
 *   with generous neck/head pitch so `graze` lowers the muzzle toward the ground.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.28,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.28, dorsalKeel: 0.11, ventralKeel: 0.08,
      flankFlat: 0.2, pearBias: 0.09, croupGroove: 0.06,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.15, 0.27, 10),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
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
      eyeGlowHex: "#70dcff",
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
        -0.12,
        0.03,
        0.14
      ],
      "max": [
        -0.08,
        0.07,
        0.18
      ]
    },
    "center": [
      -0.1,
      0.05,
      0.16
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f0a828",
    "eyelidHex": "#3b3e47",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0a828",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.1,
        0.03,
        0.14
      ],
      "max": [
        0.14,
        0.07,
        0.18
      ]
    },
    "center": [
      0.12,
      0.05,
      0.16
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f0a828",
    "eyelidHex": "#3b3e47",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0a828",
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


export const ASSET_ID = 'c3_it_pet_frostspine_watch_mastiff';
export const PACK_ID = 'pack_c3_culture_marches_ironthorn';
export const VOXEL_SIZE = 0.02;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'attack_bite',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "VerticalSlit",
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: "predator_gold",
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, 0.01, 0.14]),
      max: Object.freeze([-0.06, 0.09, 0.18]),
    }),
    center: Object.freeze([-0.1, 0.05, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: '#f0a828',
    eyelidHex: '#3b3e47',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.01, 0.14]),
      max: Object.freeze([0.14, 0.09, 0.18]),
    }),
    center: Object.freeze([0.12, 0.05, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: '#f0a828',
    eyelidHex: '#3b3e47',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "canid_lunge_bite",
  emergentActions: Object.freeze(["pack_howl", "play_bow", "paw_lick_groom", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  eyeSockets: EYE_SOCKETS,

  archetype: 'quadruped',
  strideHz: 1.54,
  sway: 0.048,
  lateral: 0.03,
  counter: 0.044,
  tailLag: 0.66,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.015,
  curiosity: 0.28,
  idle: 'guard',
  windup: 0.28,
  strike: 0.14,
  recovery: 0.36,
  availableActions: AVAILABLE_ACTIONS,
});

// Iron-grey & charcoal frontier winter mastiff + spiked leather collar palette (never 0)
const PAL = Object.freeze({
  coatCharcoal: 0x1e242b,
  coatDark: 0x2d3540,
  coatIron: 0x45505e,
  coatSlate: 0x647080,
  ruffSilver: 0x9aa6b5,
  ruffFrost: 0xc8d2de,
  bellyAsh: 0xb0bac7,
  maskInk: 0x161a20,
  noseWet: 0x14171c,
  eyeAmber: 0xf59e0b,
  eyePupil: 0x1a1510,
  eyeGlint: 0xfff8dc,
  clawDark: 0x1d1f24,
  padDark: 0x2b2d33,
  collarLeather: 0x523522,
  collarDeep: 0x382215,
  harnessDark: 0x422a1b,
  spikeSteel: 0xb6c4d4,
  spikeEdge: 0xdbe5f0,
  ironRivet: 0x8f9eb0,
  fangIvory: 0xf8f4e8,
  throat: 0x4a1c24,
  palate: 0x993e50,
  gum: 0x2e2420,
  tongue: 0xe3768a,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeMastiffCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Frosty silver-ash chest & underbelly fur
  if (v < -0.34) return n > 0.45 ? PAL.ruffSilver : PAL.bellyAsh;
  // Thick charcoal-black dorsal saddle mantle along spine
  if (v > 0.36) return n > 0.55 ? PAL.coatCharcoal : PAL.coatDark;
  // Shaggy iron-grey & frost-tipped flanks
  return n > 0.72 ? PAL.coatSlate : n > 0.3 ? PAL.coatIron : PAL.coatDark;
}

function shadeRuffFur(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v > 0.42) return n > 0.5 ? PAL.coatCharcoal : PAL.coatDark;
  if (v < -0.15) return n > 0.45 ? PAL.ruffFrost : PAL.ruffSilver;
  return n > 0.58 ? PAL.ruffSilver : n > 0.25 ? PAL.coatSlate : PAL.coatIron;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 1.08], ry: [-0.46, 0.46], rz: [-0.26, 0.26] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.72], ry: [-0.5, 0.5], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.58], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.34], ry: [-0.3, 0.3], rz: [-0.24, 0.34] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.34], ry: [-0.3, 0.3], rz: [-0.34, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.44], ry: [-0.52, 0.52], rz: [-0.34, 0.34] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.44, 0.48], ry: [-0.56, 0.56], rz: [-0.38, 0.38] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.48, 0.52], ry: [-0.6, 0.6], rz: [-0.4, 0.4] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.74, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.9, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.52, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.74, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.9, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.52, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.72, 0.76], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.42, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.52, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.72, 0.76], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.42, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.52, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Canid motionFit: 4 wide snow-mastiff paw 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Broad-chested frontier watch mastiff axial profile [z, centreY, rx, ry] (-23 to +36)
const MASTIFF_PROFILE = axialProfile([
  [-23, 27.5, 5.2, 5.0],
  [-17, 29.0, 9.8, 9.2],
  [-6, 29.2, 10.6, 9.8],
  [5, 30.2, 12.2, 11.4],
  [13, 32.2, 11.2, 10.8],
  [19, 35.6, 9.4, 9.2],
  [24, 37.8, 7.6, 7.4],
  [29, 36.8, 6.2, 5.8],
  [33, 35.0, 4.8, 4.4],
  [36, 34.0, 3.8, 3.5],
]);

// Material-aware bone sculptor for forged iron anti-wolf collar spikes, rivets & harness rings
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const __legacySweep = (nodes, color, mat = 1) => {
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
      draw({ point, sweepLegacy: __legacySweep, loft });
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

function _w7b_orig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(MASTIFF_PROFILE, {
    hinge: [0, 32.0, 27],
    lip: () => 33.0,
    tip: 35,
    baleen: false,
    skin: (x, y, z) => (z >= 30 ? PAL.maskInk : shadeMastiffCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 29, tip: 35 },
    lodStep: 2,
  });
  const _origBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      const lx0 = pivot[0] - origin[0];
      const ly0 = pivot[1] - origin[1];
      const lz0 = pivot[2] - origin[2];
      const stampSem = (wx, wy, wz, col, mat) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, col, mat);
        }
      };
      const clearSem = (wx, wy, wz) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.clear(gx, gy, gz);
        }
      };
      if (boneName === 'jaw') {
        // Recessed interior tongue strictly enclosed inside closed jaw (chin y<=31 & outer walls x=+-2 stay solid maskInk)
        for (let z = 31; z <= 32; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax === 0 ? 32 : ax === 1 ? 33 : 35;
            stampSem(x, 31, z, PAL.maskInk, 1);
            for (let y = yTop + 1; y <= 35; y++) clearSem(x, y, z);
            if (ax <= 1) {
              stampSem(x, yTop, z, PAL.tongue, 1);
            } else {
              for (let y = 32; y <= yTop; y++) stampSem(x, y, z, PAL.maskInk, 1);
            }
          }
        }
        return;
      }
      // Sealed rear throat wall strictly at z=27 inside the dark neck ruff, with dark side/front mask so zero red shows externally
      for (let x = -2; x <= 2; x++) {
        for (let y = 30; y <= 34; y++) stampSem(x, y, 27, mouth.meta.throat, 1);
        stampSem(x, 30, 28, PAL.maskInk, 1);
        stampSem(x, 30, 26, PAL.maskInk, 1);
      }
      for (const sx of [-3, 3]) {
        stampSem(sx, 30, 27, PAL.maskInk, 1);
        stampSem(sx, 31, 27, PAL.maskInk, 1);
      }
      // Interior arched palate vault (z=31..32, x=-2..2): outer cheeks x=+-2 stay maskInk, inner arch is palate
      for (let z = 31; z <= 32; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax === 0 ? 37 : ax === 1 ? 35 : 34;
          for (let y = 31; y < yRoof; y++) clearSem(x, y, z);
          stampSem(x, yRoof, z, ax <= 1 ? PAL.palate : PAL.maskInk, 1);
        }
      }
      // Option B recessed eye socket cavity + solid dark backing
      for (const _es of [-1, 1]) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            for (let _ox = 0; _ox <= 1; _ox++) clearSem(_es * (5 + _ox), 39 + _oy, 30 + _oz);
            stampSem(_es * 4, 39 + _oy, 30 + _oz, 0x111014, 1);
          }
          stampSem(_es * 5, 39 + _oy, 29, 0x111014, 1);
        }
      }
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 39 + oy, 30 + oz, isPupil ? 0x14100c : 0xf0a828, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + ox, 39 + 2, 30 + oz, 0x3b3e47, 'eyelid_skin');
              stampSem(ex + ox, 39 - 1, 30 + oz, 0x3b3e47, 'eyelid_skin');
            }
          }
        }
    });
  };


  const _lutOrigBone = rigHandle.bone.bind(rigHandle);
const _lutPrimary = (name) => {
  return 'fur';
};
const _lutHex = Object.freeze({
  0x1e242b: 'fur',
  0x2d3540: 'fur',
  0x45505e: 'fur',
  0x647080: 'fur',
  0x9aa6b5: 'fur',
  0xc8d2de: 'fur',
  0xb0bac7: 'fur',
  0x161a20: 'fur',
  0x523522: 'fur',
  0x382215: 'fur',
  0x422a1b: 'fur',
  0x14171c: 'skin_living',
  0x2b2d33: 'skin_living',
  0x4a1c24: 'skin_living',
  0x993e50: 'skin_living',
  0x2e2420: 'skin_living',
  0xe3768a: 'skin_living',
  0x1d1f24: 'plaster',
  0xf8f4e8: 'plaster',
  0xb6c4d4: 'iron',
  0xdbe5f0: 'iron',
  0x8f9eb0: 'iron',
});
const _lutResolve = (name, rgb, p) => {
  
  return _lutHex[rgb] || p;
};
const _lutBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = _lutPrimary(_nm);
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if (!_v) continue;
        const _curSlot = _v >>> 24;
        if (!_curSlot) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _lutResolve(_nm, _rgb, _curKey || _prim);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
rigHandle.bone = _lutBone;
  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(MASTIFF_PROFILE, -6, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(MASTIFF_PROFILE, 13, -1, 0.34, 2);
  const plugHead = loftSocketPlug(MASTIFF_PROFILE, 23, -1, 0.36, 2);

  // 1. PELVIS: Sturdy heavy-furred hindquarters
  part('pelvis', 'root', [0, 28.5, -14], [-12, 18, -25], [12, 41, -4], ({ point, loft }) => {
    __w13aLoft(point, MASTIFF_PROFILE, -23, -6, (x, y, z, v) => shadeMastiffCoat(x, y, z, v));
  });

  // 2. TORSO: Deep barrel chest, thick shaggy frost-grey winter ruff & Ironthorn patrol chest harness
  partMat('torso', 'pelvis', [0, 29.5, -6], [-15, 17, -11], [15, 44, 17], ({ point, loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeMastiffCoat(x, y, z, 0));
    __w13aLoft(point, MASTIFF_PROFILE, -6, 13, (x, y, z, v) => {
      if (z >= 7) return shadeRuffFur(x, y, z, v);
      return shadeMastiffCoat(x, y, z, v);
    });

    // Shaggy frost-tipped shoulder mane tufts over broad chest & withers (z = 6..13)
    for (let z = 6; z <= 13; z++) {
      const [cy, rx, ry] = MASTIFF_PROFILE(z);
      for (let a = -80; a <= 80; a += 10) {
        const rad = (a * Math.PI) / 180;
        const fx = Math.round(Math.sin(rad) * (rx + 1.0));
        const fy = Math.round(cy + Math.cos(rad) * (ry + 1.0));
        point(fx, fy, z, shadeRuffFur(fx, fy, z, Math.cos(rad)));
      }
    }

    // Ironthorn frontier patrol leather chest harness strap & forged iron brisket medallion (z = 1..3 & chest)
    for (let a = 0; a < 44; a++) {
      const ang = (a / 44) * Math.PI * 2;
      const hx = Math.round(Math.cos(ang) * 12.6);
      const hy = Math.round(30.2 + Math.sin(ang) * 11.8);
      point(hx, hy, 2, PAL.harnessDark);
      point(hx, hy, 3, PAL.harnessDark);
    }
    // Forged iron patrol harness plate on the dorsal back (z = 1..4)
    fillBox(point, -2, 42, 1, 2, 43, 4, (x, y, z) => {
      if (Math.abs(x) === 2 && (z === 1 || z === 4)) return null;
      return PAL.ironRivet;
    });
  });

  // 3. NECK_0: Massive lion-like mastiff ruff + wide riveted leather anti-wolf spiked guard collar
  partMat('neck_0', 'torso', [0, 32, 13], [-15, 20, 10], [15, 50, 25], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeRuffFur(x, y, z, 0));
    __w13aLoft(point, MASTIFF_PROFILE, 13, 23, (x, y, z, v) => shadeRuffFur(x, y, z, v));

    // Wide riveted leather anti-wolf guard collar wrapped around neck (z = 17..21)
    for (let z = 17; z <= 21; z++) {
      const [cy, rx, ry] = MASTIFF_PROFILE(z);
      const isEdge = z === 17 || z === 21;
      for (let deg = 0; deg < 360; deg += 6) {
        const rad = (deg * Math.PI) / 180;
        const cx = Math.round(Math.cos(rad) * (rx + 1.3));
        const cyCol = Math.round(cy + Math.sin(rad) * (ry + 1.3));
        point(cx, cyCol, z, isEdge ? PAL.collarDeep : PAL.collarLeather);
      }
    }

    // Eight forged steel anti-wolf conical spikes bristling around the collar ring (z = 19)
    const [colCy, colRx, colRy] = MASTIFF_PROFILE(19);
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      for (let step = 1; step <= 3; step++) {
        const sx = Math.round(dx * (colRx + 1.2 + step));
        const sy = Math.round(colCy + dy * (colRy + 1.2 + step));
        point(sx, sy, 19, step === 3 ? PAL.spikeEdge : PAL.spikeSteel, 1);
        if (step === 1) {
          point(sx, sy, 18, PAL.ironRivet, 1);
          point(sx, sy, 20, PAL.ironRivet, 1);
        }
      }
    }

    // Garrison iron leash D-ring hanging at the underside of the collar (z = 21..22)
    fillBox(point, -1, Math.round(colCy - colRy - 3), 21, 1, Math.round(colCy - colRy - 1), 22, (x, y) => {
      if (x === 0 && y === Math.round(colCy - colRy - 2)) return null;
      return PAL.spikeSteel;
    });
  });

  // 4. HEAD: Broad square-muzzled mastiff skull, dark mask, frosty brow pips, golden watch eyes & fangs
  part('head', 'neck_0', [0, 37.5, 23], [-9, 29, 20], [9, 47, 38], ({ point, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeRuffFur(x, y, z, 0));
    __w13aLoft(point, MASTIFF_PROFILE, 23, 36, (x, y, z, v, u, depth) => {
      if (z >= 27) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (oral === PAL.throat || oral === PAL.palate || oral === PAL.gum) {
          if (z >= 32 || Math.abs(u) > 0.45 || y <= 33) return PAL.maskInk;
          return oral;
        }
      }
      // Broad charcoal-black mastiff facial mask & square wet nose
      if (z >= 35 && Math.abs(x) <= 2 && y >= 34 && y <= 36) return PAL.noseWet;
      if (z >= 31) return PAL.maskInk;
      // Characteristic frosty-silver eyebrow pips above amber eyes
      if (z >= 28 && z <= 30 && Math.abs(x) >= 2 && Math.abs(x) <= 4 && y >= 41 && y <= 42) {
        return PAL.ruffFrost;
      }
      return shadeMastiffCoat(x, y, z, v);
    });

    // Upper carnivore fangs & carnassials via oralSculpt
    mouth.dentition({ point }, true);
    point(-2, 32, 34, PAL.fangIvory);
    point(-2, 31, 34, PAL.fangIvory);
    point(2, 32, 34, PAL.fangIvory);
    point(2, 31, 34, PAL.fangIvory);

    // Watchful golden-amber mastiff eyes with crisp glints
    for (const s of [-1, 1]) {
      fillBox(point, s * 5 - 1, 38, 29, s * 5 + 1, 40, 31, (x, y, z) => {
        if (y === 40 && z === 31 && x === s * 5) return PAL.eyeGlint;
        if (y === 39 && z === 31 && Math.abs(x) === 5) return PAL.eyePupil;
        return PAL.eyeAmber;
      });
    }
  });

  // 5. JAW: Powerful articulated mastiff lower jaw with lower canine fangs via oralSculpt
  part('jaw', 'head', [0, 32.0, 27], [-5, 28, 26], [5, 35, 36], ({ point, loft }) => {
    __w13aLoft(point, MASTIFF_PROFILE, 27, 35, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if (c === PAL.gum || c === PAL.tongue || c === PAL.palate || c === mouth.meta.throat) {
        if (z >= 32 || Math.abs(u) > 0.45 || y <= 32) return PAL.maskInk;
      }
      return c;
    });
    mouth.dentition({ point }, false);
    point(-2, 32, 33, PAL.fangIvory);
    point(2, 32, 33, PAL.fangIvory);
  });

  // 6 & 7. EAR_L / EAR_R: Thick charcoal-dark folded triangular mastiff drop ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -11 : 5;
    const hiX = s < 0 ? -5 : 11;
    part(`ear_${side}`, 'head', [s * 6, 42, 25], [loX, 34, 22], [hiX, 44, 29], ({ point }) => {
      for (let dy = 0; dy <= 7; dy++) {
        const t = dy / 7;
        const cy = 42 - dy;
        const cx = s * (6.2 + Math.sin(t * Math.PI) * 2.2);
        const halfZ = Math.max(1.0, (1 - t * 0.55) * 2.5);
        for (let z = Math.round(25.5 - halfZ); z <= Math.round(25.5 + halfZ); z++) {
          point(Math.round(cx), cy, z, dy >= 4 ? PAL.maskInk : PAL.coatCharcoal);
          point(Math.round(cx - s), cy, z, PAL.coatDark);
        }
      }
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Thick plumed winter mastiff hanging/sweeping tail
  part('tail_0', 'pelvis', [0, 29, -23], [-5, 22, -29], [5, 34, -21], ({ point, rod }) => {
    __w13aSweep(point, 
      [
        [0, 29, -23, 3.0],
        [0, 26, -26, 2.8],
        [0, 23, -27.5, 2.6],
      ],
      PAL.coatCharcoal
    );
  });

  part('tail_1', 'tail_0', [0, 23, -27.5], [-4, 15, -31], [4, 25, -25], ({ point, rod }) => {
    __w13aSweep(point, 
      [
        [0, 23, -27.5, 2.6],
        [0, 19.5, -28.8, 2.7],
        [0, 16, -29.2, 2.5],
      ],
      PAL.coatIron
    );
  });

  part('tail_2', 'tail_1', [0, 16, -29.2], [-4, 10, -32], [4, 18, -26], ({ point, rod }) => {
    __w13aSweep(point, 
      [
        [0, 16, -29.2, 2.4],
        [0, 13.5, -29.5, 2.2],
        [0, 11.5, -28.5, 1.5],
      ],
      PAL.ruffSilver
    );
  });

  // 11..22. FOUR HEAVY 3-SEGMENT SNOW-MASTIFF LEGS WITH WIDE CLAWED PAWS FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -7, hipZ: 9, kneeZ: 8, ankleZ: 9, isRear: false },
    { id: 'FR', sx: 7, hipZ: 9, kneeZ: 8, ankleZ: 9, isRear: false },
    { id: 'BL', sx: -7, hipZ: -14, kneeZ: -17, ankleZ: -15, isRear: true },
    { id: 'BR', sx: 7, hipZ: -14, kneeZ: -17, ankleZ: -15, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 5, 11, Math.min(hipZ, kneeZ) - 5];
    const uHi = [sx + 5, 29, Math.max(hipZ, kneeZ) + 5];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 25, hipZ], uLo, uHi, ({ point, rod }) => {
      __w13aSweep(point, 
        [
          [sx, 25, hipZ, isRear ? 4.4 : 4.0],
          [sx, 19, Math.round((hipZ + kneeZ) * 0.5), 3.3],
          [sx, 13, kneeZ, 2.7],
        ],
        (x, y) => (y <= 16 ? PAL.coatIron : PAL.coatDark)
      );
    });

    const lLo = [sx - 4, 3, Math.min(kneeZ, ankleZ) - 4];
    const lHi = [sx + 4, 15, Math.max(kneeZ, ankleZ) + 4];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 13, kneeZ], lLo, lHi, ({ point, rod }) => {
      __w13aSweep(point, 
        [
          [sx, 13, kneeZ, 2.6],
          [sx, 8, Math.round((kneeZ + ankleZ) * 0.5), 2.4],
          [sx, 4, ankleZ, 2.3],
        ],
        (x, y) => (y <= 7 ? PAL.ruffSilver : PAL.coatSlate)
      );
    });

    const pLo = [sx - 4, 0, ankleZ - 3];
    const pHi = [sx + 4, 6, ankleZ + 5];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 4, ankleZ], pLo, pHi, ({ point}) => {
      __w13aSweep(point, 
        [
          [sx, 4, ankleZ, 2.3],
          [sx, 2.5, ankleZ + 0.6, 2.4],
        ],
        PAL.ruffSilver
      );
      // Wide snow-ready mastiff paws & dark claws resting strictly flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 3, 0, ankleZ - 1, sx + 3, 2, ankleZ + 4, (x, y, z) => {
        if (Math.abs(x - sx) === 3 && (z === ankleZ - 1 || z === ankleZ + 4)) return null;
        if (z === ankleZ + 4 && y === 0) {
          return Math.abs(x - sx) === 1 || x === sx ? PAL.clawDark : null;
        }
        if (y === 0) return PAL.padDark;
        return PAL.ruffFrost;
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '北境巡防獒犬',
  nameEn: 'Frostspine Frontier Watch Mastiff',
  lore: '铁荆边塞军营繁育的魁梧抗寒长毛巡防巨獒，披挂铁灰与炭黑相间的浓密冬毛，颈戴防狼刺铆钉宽皮护领，胸廓雄壮、雪掌宽厚，风雪夜守营巡防沉稳忠诚。',
  category: 'pet',
  domain: 'cultures',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'companion', 'marches_ironthorn', 'watch_mastiff', 'spiked_collar']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
