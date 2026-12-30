/**
 * @file src/content/packs/pets/p3f_copperanvil_mine_badger.js
 * Session 5 Phase 3 - Wave P3F14 - Seat neon02
 *
 * Asset: `c2_pet_copperanvil_mine_badger`
 * Pack: `pack_c2_pets_companions`
 * Name: 铜砧矿獾 / Copperanvil Mine Badger
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted low-slung stocky mine-companion badger (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with grizzled iron-grey and silver-tipped dorsal coat, dark charcoal belly,
 *   bold high-contrast black-and-white facial stripes, white-rimmed rounded ears (`ear_L/R`),
 *   copper-riveted leather miner's collar with forged brass tag, and short stubby tail
 *   (`tail_0 -> tail_1`).
 * - Articulated mustelid oral cavity, tongue & dentition via `oralSculpt` (`oral: mouth.meta`).
 * - Four sturdy short 3-segment digging legs with curved ivory-horn claws
 *   (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at `y = 0` on both LOD0 and
 *   LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`),
 *   with generous neck/head pitch so `graze` brings the snout low toward the ground.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "mustelid_otter",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.01,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4e4036",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f0bc4a",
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
        -0.05,
        0.01,
        0.06
      ],
      "max": [
        -0.02,
        0.04,
        0.09
      ]
    },
    "center": [
      -0.035,
      0.025,
      0.075
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#1c1a1e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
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
        0.01,
        0.06
      ],
      "max": [
        0.06,
        0.04,
        0.09
      ]
    },
    "center": [
      0.045,
      0.025,
      0.075
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#1c1a1e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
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


export const ASSET_ID = 'c2_pet_copperanvil_mine_badger';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.01;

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
  'attack_charge',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.05, 0, 0.05]),
      max: Object.freeze([-0.02, 0.06, 0.1]),
    }),
    center: Object.freeze([-0.035, 0.025, 0.075]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#241e1c',
    eyelidHex: '#1c1a1e',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.03, 0, 0.05]),
      max: Object.freeze([0.06, 0.06, 0.1]),
    }),
    center: Object.freeze([0.045, 0.025, 0.075]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#241e1c',
    eyelidHex: '#1c1a1e',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'plantigrade',
  archetype: 'quadruped',
  strideHz: 1.9,
  sway: 0.062,
  lateral: 0.04,
  counter: 0.052,
  tailLag: 0.55,
  crestLag: 0.22,
  breathHz: 0.48,
  breath: 0.012,
  curiosity: 0.42,
  idle: 'forage',
  windup: 0.28,
  strike: 0.14,
  recovery: 0.36,
  availableActions: AVAILABLE_ACTIONS,
});

// Grizzled iron-grey & black-and-white mine badger palette (never 0)
const PAL = Object.freeze({
  bellyBlack: 0x1e1d20,
  furCharcoal: 0x2c2c30,
  ironDark: 0x45484f,
  ironMid: 0x626770,
  ironSilver: 0x9aa0a9,
  silverTip: 0xc2c7ce,
  stripeWhite: 0xf4f2ec,
  stripeBlack: 0x1a191c,
  noseDark: 0x181515,
  eyeDark: 0x171312,
  eyeGlint: 0xfaf7f0,
  clawLight: 0xded6c2,
  clawBase: 0xb5aa92,
  pawPad: 0x262120,
  leather: 0x6e4124,
  leatherDark: 0x522f19,
  copperRivet: 0xd17436,
  brassTag: 0xe3b53e,
  throat: 0x421d24,
  palate: 0x8f4150,
  gum: 0x2e2420,
  tongue: 0xde788b,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeBadgerCoat(x, y, z, v = 0) {
  const n = hash3(x, y, z);
  // Dark charcoal-black belly and lower flanks
  if (v < -0.18) return n > 0.35 ? PAL.bellyBlack : PAL.furCharcoal;
  // Grizzled salt-and-pepper iron-grey & silver-tipped dorsal guard hairs
  if (v > 0.38) {
    if (n > 0.78) return PAL.silverTip;
    if (n > 0.45) return PAL.ironSilver;
    if (n > 0.2) return PAL.ironMid;
    return PAL.ironDark;
  }
  if (n > 0.72) return PAL.ironSilver;
  if (n > 0.35) return PAL.ironMid;
  return PAL.ironDark;
}

function shadeBadgerFace(x, y, z, v = 0) {
  const ax = Math.abs(x);
  // Bold snow-white central forehead-to-nose blaze
  if (ax <= 2 && v >= -0.05) return PAL.stripeWhite;
  // Crisp pitch-black facial eye-mask stripes flanking the central blaze
  if (ax > 2 && ax <= 5 && v >= -0.22) return PAL.stripeBlack;
  // White lower cheek bands bordering the black mask
  if (ax > 5 && v >= -0.35) return PAL.stripeWhite;
  return PAL.stripeBlack;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.26, 0.28], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.3], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.4, 0.95], ry: [-0.48, 0.48], rz: [-0.26, 0.26] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.72], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.54], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.2, 0.26] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.26, 0.2] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.38], ry: [-0.48, 0.48], rz: [-0.28, 0.28] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.4, 0.4], ry: [-0.52, 0.52], rz: [-0.3, 0.3] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.85, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.85, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.42, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.42, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
});

// Plantigrade motionFit: 4 grounded digging-claw 3-bone chains resting flush at y = 0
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
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Low-slung wedge-shaped mine badger axial profile [z, centreY, rx, ry] (-22 to +31)
const BADGER_PROFILE = axialProfile([
  [-22, 14.0, 5.2, 4.6],
  [-16, 15.0, 10.2, 8.2],
  [-6, 15.2, 11.0, 8.6],
  [5, 14.8, 10.4, 8.2],
  [12, 14.4, 8.2, 7.0],
  [18, 14.4, 7.0, 6.0],
  [23, 14.0, 5.6, 4.8],
  [28, 13.4, 3.6, 3.2],
  [31, 13.2, 2.0, 2.0],
]);

// Material-aware bone sculptor for forged copper rivets & brass miner's tag
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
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
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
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

  const mouth = oralSculpt(BADGER_PROFILE, {
    hinge: [0, 11.4, 20],
    lip: () => 12.0,
    tip: 31,
    baleen: false,
    skin: () => PAL.stripeBlack,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });
  {
    const _lutOrigBone = rigHandle.bone.bind(rigHandle);
    const _lutPrimary = (bn) => {
      return 'fur';
    };
    const _lutHex = Object.freeze({
      0x1e1d20: 'fur',
      0x2c2c30: 'fur',
      0x45484f: 'fur',
      0x626770: 'fur',
      0x9aa0a9: 'fur',
      0xc2c7ce: 'fur',
      0xf4f2ec: 'fur',
      0x1a191c: 'fur',
      0x181515: 'skin_living',
      0x262120: 'skin_living',
      0x421d24: 'skin_living',
      0x8f4150: 'skin_living',
      0x2e2420: 'skin_living',
      0xde788b: 'skin_living',
      0xded6c2: 'plaster',
      0xb5aa92: 'plaster',
      0x6e4124: 'fur',
      0x522f19: 'fur',
      0xd17436: 'brass',
      0xe3b53e: 'brass',
    });
    const _lutResolve = (bn, rgb, x, y, z, dims, p) => {
      if ((bn.startsWith('leg_') && bn.endsWith('_paw')) && (rgb === 0xded6c2 || rgb === 0xb5aa92)) return 'plaster';
      if ((bn.startsWith('leg_') && bn.endsWith('_paw')) && rgb === 0x262120) return 'skin_living';
      return _lutHex[rgb] || p;
    };
    rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _lutOrigBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _lutOrigBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _lutPrimary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let y = 0; y < dy; y++) {
            for (let z = 0; z < dz; z++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * dx * dz;
                const val = cells[idx];
                if (!val) continue;
                const curSlot = val >>> 24;
                if (!curSlot) continue;
                const curKey = g.materialKeys[curSlot - 1];
                if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
                const rgb = val & 0xFFFFFF;
                const mk = _lutResolve(boneName, rgb, x, y, z, dims, curKey || _p);
                if (mk && mk !== curKey) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }


function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
      draw({ point, clear, rod, loft });
    });
  };
}

  const part = sculptorWithEyeMat(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(BADGER_PROFILE, -6, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(BADGER_PROFILE, 11, -1, 0.34, 2);
  const plugHead = loftSocketPlug(BADGER_PROFILE, 18, -1, 0.36, 2);

  // 1. PELVIS: Broad low-slung grizzled badger hindquarters
  part('pelvis', 'root', [0, 15, -14], [-13, 6, -24], [13, 25, -2], ({ loft }) => {
    loft(BADGER_PROFILE, -22, -6, (x, y, z, v) => shadeBadgerCoat(x, y, z, v));
    const [cyP, rxP, ryP] = BADGER_PROFILE(-6);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zc = -6 + dz;
      loft(() => [cyP, Math.max(1, rxP * sc), Math.max(1, ryP * sc)], zc, zc, (x, y, z, v) => shadeBadgerCoat(x, y, z, v));
    }
  });

  // 2. TORSO: Stocky iron-grey silver-tipped dorsal coat & dark belly
  part('torso', 'pelvis', [0, 15, -6], [-13, 6, -9], [13, 25, 13], ({ loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeBadgerCoat(x, y, z, 0));
    loft(BADGER_PROFILE, -6, 11, (x, y, z, v) => shadeBadgerCoat(x, y, z, v));
  });

  // 3. NECK_0: Thick muscular neck with copper-riveted leather miner's collar & brass tag
  partMat('neck_0', 'torso', [0, 14, 11], [-10, 5, 8], [10, 23, 20], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeBadgerCoat(x, y, z, 0));
    loft(BADGER_PROFILE, 11, 18, (x, y, z, v) => {
      if (z >= 16) return shadeBadgerFace(x, y, z, v);
      return shadeBadgerCoat(x, y, z, v);
    });

    // Copper-riveted leather miner's collar wrapping neck at z = 13..15
    for (let a = 0; a < 40; a++) {
      const ang = (a / 40) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 8.0);
      const cy = Math.round(14.4 + Math.sin(ang) * 6.9);
      const isRivet = a % 4 === 0;
      point(cx, cy, 13, PAL.leatherDark);
      point(cx, cy, 14, isRivet ? PAL.copperRivet : PAL.leather, isRivet ? 'brass' : 'fur');
      point(cx, cy, 15, PAL.leatherDark);
    }
    // Hammered forged brass miner's ID tag hanging below the collar
    fillBox(point, -2, 6, 14, 2, 8, 16, (x, y, z) => {
      if (Math.abs(x) === 2 && y === 6) return null;
      return [PAL.brassTag, 'brass'];
    });
  });

  // 4. HEAD: Wedge-shaped badger skull with bold black-and-white facial stripes & dark snout
  part('head', 'neck_0', [0, 14, 18], [-8, 9, 15], [8, 22, 33], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeBadgerFace(x, y, z, 0));
    loft(BADGER_PROFILE, 18, 31, (x, y, z, v, u, depth) => {
      const lipZ = 12;
      if (z >= 27 && z <= 28 && Math.abs(x) <= 2) {
        if (x === 0) {
          if (y < lipZ + 3) return null;
          if (y === lipZ + 3) return PAL.palate;
        } else if (Math.abs(x) === 1) {
          if (y < lipZ + 2) return null;
          if (y === lipZ + 2) return PAL.palate;
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return PAL.stripeBlack;
        }
      }
      if (z >= 20) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (
          (oral === mouth.meta.throat || oral === PAL.throat || oral === PAL.palate || oral === PAL.gum) &&
          Math.abs(u) < 0.55 &&
          z < 29
        ) {
          return oral;
        }
      }
      // Broad dark wet rooting nose pad at tip
      if (z >= 30 && Math.abs(x) <= 2) return PAL.noseDark;
      return shadeBadgerFace(x, y, z, v);
    });
    // Internal throat bulkhead strictly inside skull behind oral cavity (prevents see-through leaks)
    for (let z = 22; z <= 25; z++) {
      for (let y = 9; y <= 14; y++) {
        for (let x = -2; x <= 2; x++) {
          point(x, y, z, mouth.meta.throat);
        }
        for (const s of [-3, 3]) point(s, y, z, PAL.stripeBlack);
      }
    }
    for (let z = 27; z <= 28; z++) {
      for (const s of [-2, 2]) point(s, 12, z, PAL.stripeBlack);
      point(0, 15, z, PAL.palate);
    }

    mouth.dentition({ point }, true);

    // Option B in-place eye socket: clear old pocket & carve 1-voxel dark backing
    for (const _es of [-1, 1]) {
      for (let _ox = 0; _ox <= 1; _ox++) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            if (typeof clear === 'function') clear(_es * (4 + _ox), 16 + _oy, 25 + _oz);
          }
        }
      }
      for (let _oy = 0; _oy <= 1; _oy++) {
        for (let _oz = -1; _oz <= 1; _oz++) {
          point(_es * (4 - 1), 16 + _oy, 25 + _oz, 0x0e0f12, 1);
        }
      }
    }
    // Glossy dark badger eyes ('eye_cornea') framed by black mask lids ('eyelid_skin')
    for (const s of [-1, 1]) {
      for (let z = 23; z <= 27; z++) {
        for (let dx = 3; dx <= 5; dx++) {
          point(s * dx, 18, z, PAL.stripeBlack, 'eyelid_skin');
          point(s * dx, 19, z, PAL.stripeBlack, 'eyelid_skin');
          point(s * dx, 14, z, PAL.stripeBlack, 'eyelid_skin');
        }
      }
      fillBox(point, s * 4 - 1, 15, 24, s * 4 + 1, 17, 26, (x, y, z) => {
        if (y === 17 && z === 26 && x === s * 4) return PAL.eyeGlint;
        return PAL.eyeDark;
      }, 'eye_cornea');
    }
  });

  // 5. JAW: Articulated lower badger jaw with recessed tongue trough + sealed black chin
  part('jaw', 'head', [0, 11.4, 20], [-5, 7, 19], [5, 13, 31], ({ point, rod, loft }) => {
    const isOralBdg = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
    loft(BADGER_PROFILE, 20, 30, (x, y, z, v, u, depth) => {
      const lipZ = 12;
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 29)) return PAL.stripeBlack;
      if (z >= 27 && z <= 28 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return PAL.tongue;
          return PAL.stripeBlack;
        }
        return PAL.stripeBlack;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralBdg(c) && (Math.abs(u) >= 0.55 || z >= 29)) return PAL.stripeBlack;
      return c;
    });
    for (let z = 27; z <= 28; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 9, z, PAL.tongue);
        point(x, 8, z, PAL.stripeBlack);
      }
      for (const s of [-2, 2]) {
        for (let y = 8; y <= 11; y++) point(s, y, z, PAL.stripeBlack);
      }
    }
    for (let z = 25; z <= 26; z++) {
      for (const s of [-3, -2, 2, 3]) {
        for (let y = 8; y <= 11; y++) point(s, y, z, PAL.stripeBlack);
      }
    }
    // Solid front black chin wall at z=29..30 hiding internal tongue trough when jaw is closed
    for (let z = 29; z <= 30; z++) {
      const hw = z === 29 ? 2 : 1;
      for (let x = -hw; x <= hw; x++) {
        for (let y = 8; y <= 11; y++) point(x, y, z, PAL.stripeBlack);
      }
    }
    mouth.dentition({ point }, false);
  });

  // 6 & 7. EAR_L / EAR_R: Small rounded black badger ears with crisp white upper rims
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -9 : 3;
    const hiX = s < 0 ? -3 : 9;
    part(`ear_${side}`, 'head', [s * 5.5, 19, 20], [loX, 18, 18], [hiX, 23, 22], ({ point }) => {
      fillBox(point, s * 6 - 1, 19, 19, s * 6 + 1, 22, 21, (x, y, z) => {
        if (y === 22 && (z === 19 || z === 21)) return null;
        return y === 22 ? PAL.stripeWhite : PAL.stripeBlack;
      });
    });
  }

  // 8 & 9. TAIL_0 -> TAIL_1: Short stubby grizzled & cream-tipped badger tail
  part('tail_0', 'pelvis', [0, 14, -22], [-4, 10, -27], [4, 18, -20], ({ point }) => {
    __w17cSweep(point, 
      [
        [0, 14, -22, 3.0],
        [0, 13, -25.5, 2.7],
      ],
      (x, y, z) => shadeBadgerCoat(x, y, z, 0.2)
    );
  });

  part('tail_1', 'tail_0', [0, 13, -25.5], [-4, 8, -31], [4, 16, -24], ({ point }) => {
    __w17cSweep(point, 
      [
        [0, 13, -25.5, 2.5],
        [0, 11.5, -29.0, 1.8],
      ],
      (x, y, z) => (z <= -28 ? PAL.stripeWhite : PAL.ironSilver)
    );
  });

  // 10..21. FOUR STURDY SHORT 3-SEGMENT DIGGING LEGS WITH CURVED CLAWS FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -7, hipZ: 8, kneeZ: 7, ankleZ: 8, isRear: false },
    { id: 'FR', sx: 7, hipZ: 8, kneeZ: 7, ankleZ: 8, isRear: false },
    { id: 'BL', sx: -7, hipZ: -14, kneeZ: -17, ankleZ: -15, isRear: true },
    { id: 'BR', sx: 7, hipZ: -14, kneeZ: -17, ankleZ: -15, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 4, 5, Math.min(hipZ, kneeZ) - 4];
    const uHi = [sx + 4, 15, Math.max(hipZ, kneeZ) + 4];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 12, hipZ], uLo, uHi, ({ point }) => {
      __w17cSweep(point, 
        [
          [sx, 12, hipZ, isRear ? 3.5 : 3.3],
          [sx, 9.5, Math.round((hipZ + kneeZ) * 0.5), 2.8],
          [sx, 7, kneeZ, 2.4],
        ],
        PAL.furCharcoal
      );
    });

    const lLo = [sx - 3, 2, Math.min(kneeZ, ankleZ) - 3];
    const lHi = [sx + 3, 9, Math.max(kneeZ, ankleZ) + 3];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 7, kneeZ], lLo, lHi, ({ point }) => {
      __w17cSweep(point, 
        [
          [sx, 7, kneeZ, 2.3],
          [sx, 5, Math.round((kneeZ + ankleZ) * 0.5), 2.1],
          [sx, 3, ankleZ, 2.0],
        ],
        PAL.bellyBlack
      );
    });

    const pLo = [sx - 4, 0, ankleZ - 3];
    const pHi = [sx + 4, 5, ankleZ + 7];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 3, ankleZ], pLo, pHi, ({ point, rod }) => {
      __w17cSweep(point, 
        [
          [sx, 3, ankleZ, 2.0],
          [sx, 1.8, ankleZ + 1.5, 2.1],
        ],
        PAL.bellyBlack
      );
      // Broad stocky digging paw resting strictly flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 3, 0, ankleZ - 1, sx + 3, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 3 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        return y === 0 ? PAL.pawPad : PAL.bellyBlack;
      });
      // Three prominent curved ivory-horn digging claws extending forward flush at y = 0..1
      const clawLen = isRear ? 2 : 3;
      for (const ox of [-2, 0, 2]) {
        for (let dz = 1; dz <= clawLen; dz++) {
          const cz = ankleZ + 3 + dz;
          const isTip = dz === clawLen;
          point(sx + ox, 0, cz, isTip ? PAL.clawLight : PAL.clawBase);
          if (!isTip) point(sx + ox, 1, cz, PAL.clawLight);
        }
      }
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
  name: '铜砧矿獾',
  nameEn: 'Copperanvil Mine Badger',
  lore: '铜砧矿道常见的机警短腿山獾伙伴，铁灰银尖毛皮耐砂耐磨，能嗅出暗缝矿脉并刨开碎石探路。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'companion', 'mine_badger', 'mustelid', 'copperanvil']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
