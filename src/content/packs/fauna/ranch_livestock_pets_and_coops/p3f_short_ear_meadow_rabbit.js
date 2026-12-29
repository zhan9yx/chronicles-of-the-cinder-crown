/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_short_ear_meadow_rabbit.js
 * Session 5 Phase 3 (Wave P3F12 / Seat neon03) standalone Creature V3.2 module:
 * `c8_rnch_short_ear_meadow_rabbit` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Sculpted Short-Ear Meadow Rabbit (`短耳草饲兔`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` compact rounded body
 *   with warm cinnamon-fawn dorsal coat, subtle darker ticking, fluffy cream
 *   belly, chest ruff, and chubby cheeks.
 * - Short alert upright spoon-cupped ears with rosy inner lining, bright dark
 *   eyes with catchlight, pink nose, and `oralSculpt` lagomorph muzzle + jaw
 *   (`oral: mouth.meta`).
 * - Folded springy hind haunches with elongated flat hind feet and neat front
 *   paws grounded flush at y = 0, plus a snowy white cotton-puff tail.
 * - Wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'canid'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0bc52",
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
        -0.056,
        0.008,
        0.04
      ],
      "max": [
        -0.04,
        0.024,
        0.064
      ]
    },
    "center": [
      -0.048,
      0.016,
      0.052
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#c8a986",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0.008,
        0.04
      ],
      "max": [
        0.064,
        0.024,
        0.064
      ]
    },
    "center": [
      0.056,
      0.016,
      0.052
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#c8a986",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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


export const ASSET_ID = 'c8_rnch_short_ear_meadow_rabbit';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';

function _w16aLoftTube(pointFn, nodes, shadeFn, opts = {}) {
  const rxMul = opts.rxMul ?? 1.04;
  const ryMul = opts.ryMul ?? 1.06;
  const stations = nodes.map((pt) => {
    const [x, y, z, r = 1.0] = pt;
    const rad = Math.max(0.55, r);
    return { x, y, z, rx: rad * rxMul, ry: rad * ryMul };
  });
  const colFn = typeof shadeFn === 'function' ? shadeFn : () => shadeFn;
  return sweepTransportTube(
    (x, y, z, col) => pointFn(x, y, z, col),
    stations,
    (x, y, z, u, v, t) => colFn(x, y, z, u, v, t),
    {
      capStart: opts.capStart ?? true,
      capEnd: opts.capEnd ?? true,
      linear: opts.linear ?? false,
      relief: opts.relief ?? null,
      maxReliefPad: opts.maxReliefPad ?? 2.0,
    }
  );
}

export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
    };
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
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.36, 0.25, 0.18]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.056, 0.008, 0.04], max: [-0.04, 0.024, 0.064] }, center: [-0.048, 0.016, 0.052], facing: [-1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#3b2314', eyelidHex: '#c8a986', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.048, 0.008, 0.04], max: [0.064, 0.024, 0.064] }, center: [0.056, 0.016, 0.052], facing: [1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#3b2314', eyelidHex: '#c8a986', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Low',
  attackStyle: 'hoof_kick',
  emergentActions: Object.freeze(['doze', 'sleep', 'groom_face', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'graze',
  hearing: 'hare',
  strideHz: 1.68,
  breathHz: 1.05,
  breath: 0.022,
  sway: 0.036,
  lateral: 0.020,
  counter: 0.026,
  tailLag: 0.34,
  crestLag: 0.42,
  curiosity: 0.48,
  windup: 0.24,
  strike: 0.16,
  recovery: 0.30,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -3.0 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -3.0 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 0.5 * VOXEL_SIZE, 13.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_puff',
      bone: 'tail_1',
      at: Object.freeze([0, 2.0 * VOXEL_SIZE, -4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const RABBIT_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.34], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', true, { rx: [-0.55, 0.98], ry: [-0.50, 0.50], rz: [-0.30, 0.30] }),
  head: jointLimits('head', true, { rx: [-0.45, 0.78], ry: [-0.55, 0.55], rz: [-0.32, 0.32] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.32], ry: [-0.04, 0.04], rz: [-0.03, 0.03] }),
  ear_L: jointLimits('ear', true, { rx: [-0.52, 0.36], ry: [-0.45, 0.45], rz: [-0.42, 0.36] }),
  ear_R: jointLimits('ear', true, { rx: [-0.52, 0.36], ry: [-0.45, 0.45], rz: [-0.36, 0.42] }),
  tail_0: jointLimits('tail', true, { rx: [-0.35, 0.40], ry: [-0.35, 0.35], rz: [-0.25, 0.25] }),
  tail_1: jointLimits('tail', true, { rx: [-0.35, 0.40], ry: [-0.35, 0.35], rz: [-0.25, 0.25] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.75, 0.75], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.75, 0.75], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [-0.65, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [-0.65, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.85, 0.85], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.85, 0.85], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.85, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.85, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.55, 0.55], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.55, 0.55], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const PAL = Object.freeze({
  fawnCoat: 0xc99c72,
  fawnLight: 0xd9b58e,
  fawnShade: 0x996f4b,
  fawnDark: 0x7c573a,
  creamBelly: 0xf4eee2,
  creamShade: 0xe3d8c4,
  cottonWhite: 0xfbf8f2,
  earRose: 0xe39a94,
  earRoseDeep: 0xcc7b76,
  nosePink: 0xe68884,
  eyeDark: 0x1e1614,
  eyeGlint: 0xf8f6f2,
  pawCream: 0xece4d4,
  clawTan: 0x927c66,
  gum: 0x2e2420,
  palate: 0xbc6766,
  tongue: 0xe28d8c,
});

function furHash(x, y, z) {
  return ((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0) % 19;
}

// Continuous compact meadow rabbit torso profile (z = -17..15)
const TORSO_PROFILE = axialProfile([
  [-17, 13.5, 4.5, 4.5],
  [-13, 16.0, 9.2, 8.8],
  [-7, 17.6, 10.6, 10.0],
  [0, 17.8, 9.8, 9.4],
  [7, 16.8, 8.6, 8.4],
  [12, 16.2, 7.4, 7.4],
  [15, 15.8, 4.6, 4.8],
]);

// Continuous plush neck & rounded rabbit head profile (z = 11..30)
const HEAD_PROFILE = axialProfile([
  [11, 20.5, 5.4, 5.2],
  [15, 25.4, 5.8, 5.6],
  [18, 27.6, 7.2, 6.8],
  [22, 27.4, 7.4, 6.4],
  [26, 26.6, 5.4, 4.8],
  [29, 26.1, 3.2, 3.0],
  [30, 26.0, 2.0, 2.0],
]);

function dorsalCoatPaint(x, y, z, v = 0) {
  if (v < -0.45 || y < 11.5) return y < 9.5 ? PAL.creamShade : PAL.creamBelly;
  if (z > 9.5 && y < 16.5 && Math.abs(x) < 6.5) return PAL.creamBelly;
  const h = furHash(x, y, z);
  if (Math.abs(x) <= 2 && y > 21 && h < 5) return PAL.fawnShade;
  if (h === 0 || h === 1) return PAL.fawnShade;
  if (h === 2 || h === 3 || h === 4) return PAL.fawnLight;
  return PAL.fawnCoat;
}

function headCoatPaint(x, y, z, v = 0) {
  if (v < -0.48 || (y < 24.8 && z > 17)) return PAL.creamBelly;
  if (Math.abs(x) > 4.2 && y < 27.4 && z > 19.5 && z < 27.5) return PAL.creamBelly;
  const h = furHash(x, y, z);
  if (y > 30.5 && Math.abs(x) <= 2 && h < 4) return PAL.fawnShade;
  if (h < 3) return PAL.fawnLight;
  if (h === 4) return PAL.fawnShade;
  return PAL.fawnCoat;
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const col = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

export function buildShortEarMeadowRabbitRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  // Lagomorph muzzle & articulated nibbling jaw via OralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 24.4, 22],
    lip: (z) => 24.8 - 0.08 * (z - 22),
    tip: 29,
    skin: (x, y, z, ny) => headCoatPaint(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const isOralInner = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c)) return headCoatPaint(x, y, z, v);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    if (z >= 24 && z <= 26 && Math.abs(x) <= 2) {
      const yTop = Math.abs(x) === 2 ? 24 : 22;
      if (y > yTop) return null;
    }
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c)) return PAL.creamBelly;
    return c;
  };

  // Seamless socket plug between neck_0 and head
  const plugHead = loftSocketPlug(HEAD_PROFILE, 16, 1, 0.36, 2);

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 22, tip: 28 },
    limits: RABBIT_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'torso') n.rotation.x += 0.16;
        else if (n.name === 'neck_0') n.rotation.x += 0.56;
        else if (n.name === 'head') n.rotation.x += 0.42 + 0.07 * Math.sin(4.4 * t);
        else if (n.name === 'jaw') n.rotation.x += 0.14 * Math.abs(Math.sin(6.5 * t));
      } else if (clip === 'idle') {
        if (n.name === 'ear_L') n.rotation.z -= 0.06 * Math.sin(2.4 * t);
        else if (n.name === 'ear_R') n.rotation.z += 0.06 * Math.sin(2.4 * t + 0.7);
      }
    },
  });


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = kernel.bone;
  const _w13EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  kernel.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = ((n) => 'fur')(name);
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val || (val >>> 24) !== 1) continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = ((n, _r, _g, _b, base) => {
      if ((rgb === PAL.earRose || rgb === PAL.earRoseDeep || rgb === PAL.nosePink || rgb === PAL.tongue || rgb === PAL.palate || rgb === PAL.gum) && /head|jaw|ear|nose/.test(n)) return 'skin_living';
      if (rgb === PAL.clawTan && /foot|paw|leg|hip|arm/.test(n)) return 'plaster';
      return base;
    })(name, r, gr, b, primaryMat);
        if (nextKey !== primaryMat) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);

  // 1. TORSO: Compact soft-rounded meadow rabbit body with fluffy cream belly & chest ruff
  part('torso', 'root', [0, 14, 0], [-13, 6, -19], [13, 29, 18], (draw) => {
    draw.loft(TORSO_PROFILE, -17, 15, dorsalCoatPaint);

    // Soft rounded cream chest ruff tucked cleanly without overhanging beneath the chin
    _w16aLoftTube(draw.point, 
      [
        [0, 12.6, 9.8, 4.6],
        [0, 13.4, 12.4, 4.2],
        [0, 14.2, 13.8, 3.4],
      ],
      (x, y) => (y < 10.2 ? PAL.creamShade : PAL.creamBelly), { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
  });

  // 2. NECK_0: Short plush neck supporting low grazing pitch
  part('neck_0', 'torso', [0, 19, 12], [-7, 15, 10], [7, 29, 18], (draw) => {
    draw.loft(HEAD_PROFILE, 11, 16, (x, y, z, v) => (
      v < -0.35 || (y < 21.5 && z > 13.5) ? PAL.creamBelly : PAL.fawnCoat
    ));
  });

  // 3. HEAD: Rounded dome cranium, chubby cream cheeks, bright eyes, pink nose & tucked oralSculpt upper muzzle
  sculptMatBone(kernel, 'head', 'neck_0', [0, 26, 16], [-10, 20, 14], [10, 35, 32], (draw) => {
    plugHead.draw(draw.loft, PAL.fawnCoat);
    draw.loft(HEAD_PROFILE, 16, 30, shadeUpperHead);
    // Chubby fluffy cream cheeks on both sides
    for (const s of [-1, 1]) {
      _w16aLoftTube(draw.point, 
        [
          [s * 4.8, 25.0, 21.0, 2.9],
          [s * 5.2, 24.8, 24.2, 2.7],
        ],
        PAL.creamBelly, { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
    }

    // Interior-only vaulted palate roof (z = 24..26) & solid throat bulkhead (z = 22)
    for (let z = 24; z <= 26; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 27 : 25;
        for (let y = 20; y < yRoof; y++) draw.clear(x, y, z);
        if (ax === 2) {
          for (let y = 25; y <= 27; y++) draw.point(x, y, z, PAL.creamBelly);
        } else {
          draw.point(x, 27, z, ax === 0 ? PAL.palate : PAL.creamBelly);
          draw.point(x, 28, z, PAL.fawnCoat);
        }
      }
    }
    for (let x = -3; x <= 3; x++) draw.point(x, 21, 22, PAL.creamBelly);
    for (let y = 22; y <= 26; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 22, PAL.creamBelly);
      for (let x = -2; x <= 2; x++) draw.point(x, y, 22, mouth.meta.throat);
    }

    // Option B micro-recessed bright rabbit eyes + upper eyelid shutter
    for (const s of [-1, 1]) {
      for (let ey = 27; ey <= 30; ey++) {
        for (let ez = 21; ez <= 24; ez++) {
          draw.clear(s * 7, ey, ez);
          draw.clear(s * 6, ey, ez);
        }
      }
      for (let ey = 27; ey <= 28; ey++) {
        for (let ez = 21; ez <= 23; ez++) {
          draw.point(s * 5, ey, ez, 0x0f172a);
          const isGlint = ey === 28 && ez === 23;
          const col = isGlint ? PAL.eyeGlint : PAL.eyeDark;
          draw.point(s * 6, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 21; ez <= 23; ez++) {
        draw.point(s * 6, 29, ez, 0xc8a986, 'eyelid_skin');
        draw.point(s * 7, 29, ez, 0xc8a986, 'eyelid_skin');
        draw.point(s * 6, 30, ez, 0xc8a986, 'eyelid_skin');
        draw.point(s * 7, 30, ez, 0xc8a986, 'eyelid_skin');
      }
      draw.point(s * 6, 26, 22, PAL.creamBelly);
    }

    // Soft pink Y-shaped rabbit nose at snout tip & cream whisker pads
    fillBox(draw, -1, 26, 29, 1, 27, 30, PAL.nosePink);
    draw.point(0, 25, 30, PAL.earRoseDeep);
    for (const s of [-1, 1]) {
      fillBox(draw, s * 2, 25, 28, s * 3, 26, 29, PAL.creamBelly);
    }
  });

  // 4. JAW: Articulated lower lagomorph jaw carved by oralSculpt (clean cream outer rim)
  part('jaw', 'head', [0, 24, 22], [-5, 20, 20], [5, 26, 30], (draw) => {
    draw.loft(HEAD_PROFILE, 21, 29, shadeLowerJaw);
    for (let z = 24; z <= 26; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 21; y <= 24; y++) draw.point(x, y, z, PAL.creamBelly);
        } else {
          draw.point(x, 21, z, PAL.creamBelly);
          draw.point(x, 22, z, ax === 0 ? PAL.tongue : PAL.creamBelly);
        }
      }
    }
    for (let z = 27; z <= 28; z++) {
      for (let x = -1; x <= 1; x++) draw.point(x, 22, z, PAL.creamBelly);
    }
  });

  // 5. SHORT ALERT UPRIGHT EARS with rosy inner lining (total height ~49 cells -> ~0.39m)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 3.5, 32.5, 18.5], [s < 0 ? -10 : 0, 31, 14], [s < 0 ? 0 : 10, 51, 23], (draw) => {
      // Outer spoon-shaped cinnamon-fawn ear shell
      _w16aLoftTube(draw.point, 
        [
          [s * 3.5, 32.5, 18.5, 2.8],
          [s * 4.5, 37.5, 18.0, 3.0],
          [s * 5.2, 43.0, 17.4, 2.7],
          [s * 5.4, 47.2, 17.0, 2.0],
          [s * 5.3, 49.0, 16.9, 1.3],
        ],
        (x, y, z) => {
          if (y > 46.5) return PAL.fawnDark;
          return z < 16.5 ? PAL.fawnShade : PAL.fawnCoat;
        }, { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
      // Rosy inner ear lining facing forward-outward
      _w16aLoftTube(draw.point, 
        [
          [s * 3.8, 35.0, 19.8, 1.3],
          [s * 4.7, 40.5, 19.3, 1.4],
          [s * 5.2, 45.2, 18.7, 1.1],
        ],
        (x, y) => (y < 38 ? PAL.earRoseDeep : PAL.earRose), { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
    });
  }

  // 6. SNOWY WHITE COTTON-PUFF TAIL (2 bones for playful bobbing)
  part('tail_0', 'torso', [0, 14, -17], [-6, 10, -23], [6, 20, -15], (draw) => {
    _w16aLoftTube(draw.point, 
      [
        [0, 14.0, -16.8, 3.6],
        [0, 15.6, -19.8, 4.2],
      ],
      (x, y) => (y < 13 ? PAL.creamShade : PAL.cottonWhite), { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
  });

  part('tail_1', 'tail_0', [0, 16, -20], [-6, 13, -26], [6, 23, -18], (draw) => {
    _w16aLoftTube(draw.point, 
      [
        [0, 16.2, -20.2, 4.0],
        [0, 18.2, -22.8, 3.8],
        [0, 19.4, -24.2, 2.6],
      ],
      PAL.cottonWhite, { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
  });

  // 7. FORELEG CHAINS (symmetric integer-aligned stance, plump ankles, neat cream paws flush at y = 0)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'FL' : 'FR';
    const lx = s * 7;
    const lz = 10;

    part(`leg_${tag}_upper`, 'torso', [lx, 12, lz], [lx - 4, 6, lz - 5], [lx + 4, 16, lz + 5], (draw) => {
      _w16aLoftTube(draw.point, 
        [
          [lx, 13.0, lz, 3.1],
          [lx, 10.0, lz, 2.7],
          [lx, 7.2, lz, 2.4],
        ],
        (x, y) => (y < 9 ? PAL.fawnLight : PAL.fawnCoat), { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 7, lz], [lx - 4, 2, lz - 4], [lx + 4, 9, lz + 5], (draw) => {
      _w16aLoftTube(draw.point, 
        [
          [lx, 7.4, lz, 2.3],
          [lx, 4.8, lz + 0.5, 2.2],
          [lx, 2.8, lz + 1.0, 2.15],
        ],
        PAL.pawCream, { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
    });

    part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 3, lz + 1], [lx - 4, 0, lz - 2], [lx + 4, 5, lz + 6], (draw) => {
      fillBox(draw, lx - 2, 0, lz, lx + 2, 2, lz + 3, PAL.pawCream);
      for (const toe of [-1, 0, 1]) {
        draw.point(lx + toe, 0, lz + 4, PAL.clawTan);
        draw.point(lx + toe, 1, lz + 4, PAL.pawCream);
      }
    });
  }

  // 8. FOLDED SPRINGY HIND HAUNCHES & ELONGATED SNOWSHOE HIND FEET FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'BL' : 'BR';
    const lx = s * 8.0;
    const hipZ = -9.0;

    part(`leg_${tag}_upper`, 'torso', [lx, 14, hipZ], [lx - 5, 6, hipZ - 8], [lx + 5, 21, hipZ + 8], (draw) => {
      // Broad muscular rounded rabbit haunch curving forward to the knee
      _w16aLoftTube(draw.point, 
        [
          [lx, 15.5, hipZ - 1.5, 4.8],
          [lx + s * 0.4, 13.0, hipZ + 1.5, 4.6],
          [lx + s * 0.4, 9.8, hipZ + 4.8, 3.4],
        ],
        (x, y, z) => {
          if (y < 9.5) return PAL.creamBelly;
          return furHash(x, y, z) < 3 ? PAL.fawnShade : PAL.fawnCoat;
        }, { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx + s * 0.4, 9.5, hipZ + 4.8], [lx - 4, 2, hipZ - 7], [lx + 5, 12, hipZ + 7], (draw) => {
      // Lower tibia angled backward from knee to hock heel
      _w16aLoftTube(draw.point, 
        [
          [lx + s * 0.4, 9.6, hipZ + 4.8, 2.8],
          [lx + s * 0.2, 6.2, hipZ + 0.5, 2.4],
          [lx, 3.0, hipZ - 4.2, 2.2],
        ],
        (x, y) => (y < 5 ? PAL.pawCream : PAL.fawnLight), { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 10.0) * 0.24 });
    });

    part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 2.5, hipZ - 4.2], [lx - 4, 0, hipZ - 7], [lx + 4, 4, hipZ + 6], (draw) => {
      // Elongated hind foot resting flat along y = 0..2 from hock forward to toes
      fillBox(draw, lx - 2, 0, hipZ - 5, lx + 2, 2, hipZ + 4, PAL.pawCream);
      for (const toe of [-1, 0, 1]) {
        draw.point(lx + toe, 0, hipZ + 5, PAL.clawTan);
        draw.point(lx + toe, 1, hipZ + 5, PAL.pawCream);
      }
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildShortEarMeadowRabbitRig(ASSET_ID, ctx);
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

const RABBIT_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '短耳草饲兔',
  nameEn: 'Short-Ear Meadow Rabbit',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildShortEarMeadowRabbitRig(ASSET_ID, {
      lodLevel: 0,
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '短耳草饲兔',
  nameEn: 'Short-Ear Meadow Rabbit',
  lore: '最爱鲜嫩蒲公英叶与胡萝卜缨，每三日可梳下细软兔绒，住进离地木格兔舍即可免受潮气。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'concord_emerald_bough',
  tags: Object.freeze(['fauna', 'ranch', 'livestock', 'rabbit', 'fur_tuft', 'slow_life']),
  livestockYieldMeta: Object.freeze({
    produceItemTag: 'soft_angora_tuft',
    yieldIntervalDays: 3,
    feedTag: 'fresh_dandelion_greens',
    shelterPreference: 'elevated_slat_hutch',
    tameDifficultyDc: 6,
  }),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 46,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fur', 'skin_living', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'short_ear_meadow_rabbit',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: RABBIT_ARCHETYPE_INSTANCE,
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
