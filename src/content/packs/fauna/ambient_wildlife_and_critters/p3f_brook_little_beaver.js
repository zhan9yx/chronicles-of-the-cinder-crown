/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_brook_little_beaver.js
 * Session 5 Phase 3 (Wave P3F05 / Seat neon04) standalone Creature V3.2 module:
 * `c10_amb_brook_little_beaver` (pack_c10_ambient_wildlife_and_critters).
 *
 * Mountain-Brook Paddle-Tail Beaver:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` plump chestnut-brown
 *   semi-aquatic rodent anatomy (pear-shaped furry body, stout neck, rounded
 *   beaver cranium with articulated `oralSculpt` jaw and prominent orange-enamel
 *   chisel incisors, and small rounded ears).
 * - Broad, flat, 3-segment cross-hatched scaly paddle tail (`tail_0` -> `tail_1`
 *   -> `tail_2`) sculpted for water-slap alarms and swimming propulsion.
 * - Articulated 3-segment legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) with dextrous gripping forepaws and broad webbed hind
 *   feet grounded flush at y = 0, `JointConstraints`, and `motionFit`
 *   (`preset: 'plantigrade'`, 4 foot contacts + `muzzle` anchor) so `graze`
 *   brings the snout low toward ground.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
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
  voxelSizeMeters: 0.0105,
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
        -0.06295,
        0.0105,
        0.0525
      ],
      "max": [
        -0.05245,
        0.0315,
        0.0735
      ]
    },
    "center": [
      -0.0577,
      0.021,
      0.063
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0105,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#4b3324",
    "nocturnal": false,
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
        0.06305,
        0.0105,
        0.0525
      ],
      "max": [
        0.07355,
        0.0315,
        0.0735
      ]
    },
    "center": [
      0.0683,
      0.021,
      0.063
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0105,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#4b3324",
    "nocturnal": false,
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


export const ASSET_ID = 'c10_amb_brook_little_beaver';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0105;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.063, 0, 0.042]),
      max: Object.freeze([-0.042, 0.042, 0.084]),
    }),
    center: Object.freeze([-0.0525, 0.021, 0.063]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0105,
    pupilShape: 'Round',
    irisHex: '#1a1412',
    eyelidHex: '#4b3324',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0525, 0, 0.042]),
      max: Object.freeze([0.0735, 0.042, 0.084]),
    }),
    center: Object.freeze([0.063, 0.021, 0.063]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0105,
    pupilShape: 'Round',
    irisHex: '#1a1412',
    eyelidHex: '#4b3324',
    nocturnal: false,
  }),
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.48,
  breathHz: 0.48,
  breath: 0.007,
  sway: 0.068,
  counter: 0.072,
  curiosity: 0.16,
  tailLag: 0.52,
  crestLag: 0.22,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  eyeSockets: EYE_SOCKETS,
});

// Strictly whitelisted from CreatureActions.actionNames (including swim, dive, surface)
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Foot pivot sits at y = 3 voxels (0.0315m); flat paw/webbed sole rests flush at global y = 0.
// Head pivot sits at [0, 22, 20]; snout tip sits at [0, 15, 41] -> local [0, -7, 21] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -3 * VOXEL_SIZE, 13 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const BEAVER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.20], ry: [-0.24, 0.24], rz: [-0.16, 0.16], bend: 0.24 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.36], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.35, 0.40], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.34], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

const PALETTE = Object.freeze({
  furDeep: 0x261e19,
  furDark: 0x473529,
  furMain: 0x634837,
  furMid: 0x4f392b,
  furLight: 0x8c6d56,
  furWarm: 0x735542,
  furShade: 0x573f30,
  incisorOrange: 0xd97a26,
  incisorTip: 0xe8be74,
  tailScaleLight: 0x4d433d,
  tailScaleMid: 0x3b332e,
  tailScaleDark: 0x2e2824,
  pawDark: 0x261e19,
  webSkin: 0x3b332e,
  noseBlack: 0x171210,
  eye: 0x171210,
  eyeGlint: 0xe8dfd0,
  earInner: 0x735542,
  gum: 0x2e2420,
  palate: 0x6b3a3e,
  tongue: 0xa65e64,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump, rounded pear-shaped beaver trunk (wider haunches tapering gently to shoulders).
const trunkProfile = axialProfile([
  [-24, 15.0, 5.2, 4.6],
  [-19, 17.0, 10.2, 8.8],
  [-13, 18.4, 12.6, 10.6],
  [-6, 18.8, 13.0, 11.0],
  [2, 18.4, 11.8, 10.2],
  [9, 18.0, 10.2, 9.0],
  [15, 18.6, 8.2, 7.6],
  [19, 19.4, 6.0, 5.8],
]);

// Short, thick muscular beaver neck connecting shoulders directly to rounded skull.
const neckProfile = axialProfile([
  [10, 18.4, 7.4, 7.0],
  [15, 19.8, 6.8, 6.6],
  [20, 21.4, 6.4, 6.2],
  [24, 22.4, 6.0, 5.8],
]);

// Compact chubby rounded beaver cranium with blunt muzzle [0, 18.8, 33].
const headProfile = axialProfile([
  [13, 21.8, 5.0, 4.8],
  [17, 22.4, 6.4, 6.0],
  [21, 22.8, 7.6, 6.8],
  [25, 22.2, 7.2, 6.6],
  [29, 20.8, 5.8, 5.4],
  [31, 19.6, 4.4, 4.2],
  [33, 18.8, 3.0, 3.0],
]);

// Broad, flat cross-hatched scaly beaver paddle tail (-Z from pelvis to z = -56).
const tailProfile = axialProfile([
  [-56, 8.2, 3.6, 1.4],
  [-52, 8.8, 6.8, 1.8],
  [-45, 9.6, 8.4, 2.1],
  [-36, 10.6, 8.2, 2.2],
  [-28, 12.0, 6.2, 2.4],
  [-22, 13.8, 4.6, 3.2],
  [-16, 15.2, 5.2, 4.0],
]);

function shadeFur(x, y, z, v, u) {
  if (v < -0.52) return PALETTE.furLight;
  if (v > 0.72 && Math.abs(u) < 0.30) return PALETTE.furDark;
  const n = furHash(x + 5, y + 11, z + 19);
  if (v > 0.30 && n > 0.65) return PALETTE.furDark;
  if (n < 0.25) return PALETTE.furWarm;
  if (n > 0.78) return PALETTE.furMid;
  return PALETTE.furMain;
}

function shadeHead(x, y, z, v, u) {
  // Glossy black beaver nose pad at blunt snout tip
  if (z >= 31 && v > -0.10) return PALETTE.noseBlack;
  // Soft pale-tan chubby beaver whisker cheeks
  if (z >= 25 && z <= 31 && v < 0.15 && Math.abs(u) > 0.42) return PALETTE.furLight;
  const n = furHash(x + 7, y + 13, z + 3);
  if (v > 0.48) return n > 0.55 ? PALETTE.furDark : PALETTE.furMain;
  return n < 0.35 ? PALETTE.furLight : PALETTE.furWarm;
}

function shadePaddleTail(x, y, z, v) {
  // Furred transition at very base of tail (z > -25)
  if (z > -25) return v > 0.2 ? PALETTE.furDark : PALETTE.furMid;
  // Cross-hatched diamond scale pattern across the broad flat paddle
  const d1 = ((x + z + 200) % 4 + 4) % 4;
  const d2 = ((x - z + 200) % 4 + 4) % 4;
  if (d1 === 0 || d2 === 0) return PALETTE.tailScaleDark;
  if (v > 0.35 && (d1 === 2 && d2 === 2)) return PALETTE.tailScaleLight;
  return PALETTE.tailScaleMid;
}

function sculptForepaw(draw, cx, cz) {
  // Dextrous gripping beaver forepaw grounded flush at y = 0
  __w17cSweep(draw.point, 
    [
      [cx, 4.6, cz, 2.2],
      [cx, 2.6, cz + 0.4, 2.0],
    ],
    PALETTE.pawDark,
  );
  for (let y = 0; y <= 1; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 2; dz++) {
        if (Math.abs(dx) === 2 && dz === -1) continue;
        draw.point(cx + dx, y, cz + dz, PALETTE.pawDark);
      }
    }
  }
  // 4 little dextrous digits
  for (const dx of [-2, -1, 1, 2]) {
    draw.point(cx + dx, 0, cz + 3, PALETTE.furDeep);
  }
}

function sculptWebbedHindFoot(draw, cx, cz) {
  // Broad flat webbed swimming hind foot grounded flush at y = 0
  __w17cSweep(draw.point, 
    [
      [cx, 4.6, cz, 2.5],
      [cx, 2.6, cz + 0.6, 2.4],
    ],
    PALETTE.pawDark,
  );
  for (let y = 0; y <= 1; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -1; dz <= 4; dz++) {
        if (Math.abs(dx) === 3 && (dz <= 0 || dz === 4)) continue;
        const isWeb = (dx === -2 || dx === 0 || dx === 2) && dz >= 2;
        draw.point(cx + dx, y, cz + dz, isWeb ? PALETTE.webSkin : PALETTE.pawDark);
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 19, 22],
    lip: (z) => Math.round(19.6 - Math.max(0, z - 22) * 0.18),
    tip: 32,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });
  const isOral = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: BEAVER_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  {
    const _origBone = model.bone.bind(model);
    const _w13Primary = (bn) => {
    if (bn.startsWith('tail_')) return 'scale';
    if (bn.startsWith('foot_')) return 'scale';
    return 'fur';
    };
    const _w13Lut = new Map([
      [PALETTE.incisorOrange, 'plaster'],
      [PALETTE.incisorTip, 'plaster'],
      [PALETTE.noseBlack, 'skin_living'],
      [PALETTE.gum, 'skin_living'],
      [PALETTE.palate, 'skin_living'],
      [PALETTE.tongue, 'skin_living'],
      [PALETTE.earInner, 'skin_living'],
      [PALETTE.tailScaleLight, 'scale'],
      [PALETTE.tailScaleMid, 'scale'],
      [PALETTE.tailScaleDark, 'scale'],
      [PALETTE.webSkin, 'scale'],
      [PALETTE.furDeep, 'fur'],
      [PALETTE.furDark, 'fur'],
      [PALETTE.furMain, 'fur'],
      [PALETTE.furMid, 'fur'],
      [PALETTE.furLight, 'fur'],
      [PALETTE.furWarm, 'fur'],
      [PALETTE.furShade, 'fur'],
      [PALETTE.pawDark, 'fur'],
    ]);
    const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
      if (bn.startsWith('foot_') && y <= 2 && (rgb === PALETTE.pawDark || rgb === PALETTE.noseBlack)) return 'plaster'; // claws
      if ((bn === 'head' || bn === 'jaw') && z >= dims[2] - 4 && (rgb === PALETTE.noseBlack || rgb === PALETTE.furDeep)) return 'skin_living'; // wet nose / lip
      if (_w13Lut.has(rgb)) {
        if (rgb === PALETTE.earInner && bn !== 'head') return p;
        return _w13Lut.get(rgb);
      }
      return p;
    };
    model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let z = 0; z < dz; z++) {
            for (let y = 0; y < dy; y++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + y * dx + z * dx * dy;
                const val = cells[idx];
                if (!val || (val >>> 24) !== 1) continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _p) {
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
  const part = sculptor(model);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    model.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. Pelvis / Plump Hindquarters (main translating root child)
  part('pelvis', 'root', [0, 17, -12], [-15, 6, -26], [15, 31, 6], (draw) => {
    draw.loft(trunkProfile, -24, 2, shadeFur);
    {
      const [cy, rx0, ry0] = trunkProfile(2);
      for (let i = 1; i <= 3; i++) {
        const z = 2 + i;
        const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
        const rx = rx0 * scale;
        const ry = ry0 * scale;
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
          for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
            const d = Math.hypot(x / rx, (y - cy) / ry);
            if (d <= 1.0) {
              draw.point(x, y, z, shadeFur(x, y, z, (y - cy) / ry, x / rx, 0));
            }
          }
        }
      }
    }
    for (const s of [-1, 1]) {
      __w17cSweep(draw.point, 
        [
          [s * 7.5, 16.0, -13.0, 5.2],
          [s * 9.5, 14.0, -13.0, 4.2],
        ],
        PALETTE.furMain,
      );
    }
  });

  // 2. Torso / Rounded Chest & Shoulders
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 17, -2], [-15, 6, -12], [15, 31, 21], (draw) => {
    draw.loft(trunkProfile, -2, 19, shadeFur);
    for (const sx of [-1, 1]) {
      __w17cSweep(draw.point, [
        [sx * 5.2, 23.0, 14.0, 2.2],
        [sx * 9.6, 20.5, 7.0, 3.7],
        [sx * 8.8, 19.5, 0.0, 3.3],
      ], PALETTE.furDark);
    }
    torsoPlug.draw(draw.loft, PALETTE.furDark);
    for (const s of [-1, 1]) {
      __w17cSweep(draw.point, 
        [
          [s * 6.4, 16.0, 10.0, 4.6],
          [s * 8.2, 14.0, 10.0, 3.8],
        ],
        PALETTE.furMain,
      );
    }
  });

  // 3-5. Broad Flat Cross-Hatched Scaly Paddle Tail (`tail_0` -> `tail_1` -> `tail_2`)
  const tail0Plug = loftSocketPlug(tailProfile, -23, 1, 0.40, 2);
  part('tail_0', 'pelvis', [0, 14, -23], [-9, 8, -36], [9, 19, -18], (draw) => {
    draw.loft(tailProfile, -35, -22, shadePaddleTail);
    tail0Plug.draw(draw.loft, PALETTE.furDark);
  });

  const tail1Plug = loftSocketPlug(tailProfile, -34, 1, 0.40, 2);
  part('tail_1', 'tail_0', [0, 11, -34], [-10, 7, -47], [10, 15, -30], (draw) => {
    draw.loft(tailProfile, -46, -33, shadePaddleTail);
    tail1Plug.draw(draw.loft, PALETTE.tailScaleDark);
  });

  const tail2Plug = loftSocketPlug(tailProfile, -45, 1, 0.40, 2);
  part('tail_2', 'tail_1', [0, 9, -45], [-10, 6, -58], [10, 13, -41], (draw) => {
    draw.loft(tailProfile, -56, -44, shadePaddleTail);
    tail2Plug.draw(draw.loft, PALETTE.tailScaleDark);
  });

  // 6. Stout Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 15, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 20, 15], [-9, 11, 10], [9, 29, 25], (draw) => {
    draw.loft(neckProfile, 14, 24, shadeFur);
    neck0Plug.draw(draw.loft, PALETTE.furMain);
  });

  // 7. Head (chubby beaver cranium, orange-enamel chisel incisors, glossy black nose, eyes, upper oral cavity)
  const headPlug = loftSocketPlug(headProfile, 20, -1, 0.44, 2);
  partEye('head', 'neck_0', [0, 22, 20], [-10, 14, 14], [10, 31, 36], (draw, setMat, clearMat) => {
    headPlug.draw(draw.loft, PALETTE.furMain);
    draw.loft(headProfile, 17, 33, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 30)) return shadeHead(x, y, z, v, u);
      return c;
    });

    // Internal vaulted palate strictly on interior slice z = 29 (enclosed by outer fur muzzle)
    {
      const z = 29;
      const ly = Math.round(19.6 - Math.max(0, z - 22) * 0.18);
      for (const sx of [-2, 2]) {
        for (let y = ly; y <= ly + 2; y++) draw.point(sx, y, z, PALETTE.furWarm);
      }
      for (let x = -1; x <= 1; x++) {
        const vaultY = x === 0 ? ly + 3 : ly + 2;
        for (let y = ly; y < vaultY; y++) clearMat(x, y, z);
        draw.point(x, vaultY, z, PALETTE.palate);
      }
    }

    // Prominent paired orange-enamel beaver chisel incisors tucked neatly at front upper lip (z = 32)
    for (const sx of [-1, 1]) {
      draw.point(sx, 17, 33, PALETTE.incisorOrange);
      draw.point(sx, 16, 33, PALETTE.incisorTip);
    }

    for (const s of [-1, 1]) {
      // Bright bead beaver eyes with catchlight (semantic eyelid rim + exposed cornea)
      for (let x = Math.min(s * 5, s * 6); x <= Math.max(s * 5, s * 6); x++) {
        for (let y = 22; y <= 25; y++) {
          for (let z = 24; z <= 27; z++) {
            clearMat(x, y, z);
            setMat(x, y, z, 0x161414, 1);
            const isCore = y >= 23 && y <= 24 && z >= 25 && z <= 26;
            if (isCore) {
              const col = (y === 24 && z === 26 && Math.abs(x) === 6) ? PALETTE.eyeGlint : PALETTE.eye;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 25 || y === 22 || z === 24 || z === 27) {
              setMat(x, y, z, PALETTE.furDark, 'eyelid_skin');
            }
          }
        }
      }
    }
  });

  // 8. Articulated Lower Jaw with masked outer edge, recessed tongue trough & solid chin
  partEye('jaw', 'head', [0, 19, 22], [-8, 12, 20], [8, 22, 34], (draw, _setMat, clearMat) => {
    draw.loft(headProfile, 22, 32, (x, y, z, v, u, depth) => {
      if (y < Math.round(19.6 - Math.max(0, z - 22) * 0.18) && (Math.abs(u) >= 0.65 || z >= 31)) return shadeHead(x, y, z, v, u);
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 30)) return shadeHead(x, y, z, v, u);
      return c;
    });
    __w17cSweep(draw.point, [[-2.0, 15.0, 25.0, 1.3], [2.0, 15.0, 25.0, 1.3]], PALETTE.furWarm);
    // Recessed internal tongue trough strictly on interior slice z = 29, 100% enclosed in fur chin (zero exterior pink)
    {
      const z = 29;
      const ly = Math.round(19.6 - Math.max(0, z - 22) * 0.18);
      for (const sx of [-2, 2]) {
        for (let y = ly - 4; y <= ly - 1; y++) draw.point(sx, y, z, PALETTE.furWarm);
      }
      for (let x = -1; x <= 1; x++) {
        const floorY = x === 0 ? ly - 4 : ly - 3;
        for (let y = floorY + 1; y <= ly; y++) clearMat(x, y, z);
        draw.point(x, floorY, z, PALETTE.tongue);
        draw.point(x, floorY - 1, z, PALETTE.furWarm);
      }
      // Solid fur chin front cap at z = 30 and rear cap at z = 28 so zero tongue shows externally
      for (let x = -2; x <= 2; x++) {
        for (let y = ly - 4; y <= ly - 1; y++) {
          draw.point(x, y, 30, PALETTE.furWarm);
          draw.point(x, y, 28, PALETTE.furWarm);
        }
      }
    }
    for (const sx of [-1, 1]) {
      draw.point(sx, 16, 32, PALETTE.incisorOrange);
    }
  });

  // 9 & 10. Small Rounded Beaver Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -10 : 2;
    const xHi = s < 0 ? -2 : 10;
    part(name, 'head', [s * 5, 27, 20], [xLo, 24, 17], [xHi, 32, 23], (draw) => {
      __w17cSweep(draw.point, 
        [
          [s * 4.4, 26.4, 20.0, 2.0],
          [s * 6.4, 28.4, 20.0, 1.8],
          [s * 7.2, 29.4, 20.2, 1.3],
        ],
        PALETTE.furDark,
      );
      draw.point(s * 6, 28, 21, PALETTE.earInner);
    });
  }

  // 11-16. Forelegs: Short Muscular Arm -> Lower Foreleg (y >= 3) -> Dextrous Forepaw (y = 0..5)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 8;
    const cz = 10;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'torso', [cx, 14, cz], [cx - 5, 7, cz - 5], [cx + 5, 19, cz + 5], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 1.8, 16.0, cz, 4.0],
          [cx, 12.2, cz, 3.2],
          [cx, 8.8, cz, 2.6],
        ],
        PALETTE.furMain,
      );
    });

    part(lowerName, upperName, [cx, 9, cz], [cx - 4, 3, cz - 4], [cx + 4, 12, cz + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx, 10.4, cz, 2.6],
          [cx, 6.8, cz, 2.3],
          [cx, 4.2, cz, 2.1],
        ],
        PALETTE.furDark,
      );
    });

    part(footName, lowerName, [cx, 3, cz], [cx - 4, 0, cz - 3], [cx + 4, 6, cz + 5], (draw) => {
      sculptForepaw(draw, cx, cz);
    });
  }

  // 17-22. Hindlegs: Plump Haunch -> Muscular Shin (y >= 3) -> Broad Webbed Hind Foot (y = 0..5)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 9;
    const hipZ = -13;
    const footZ = -12;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'pelvis', [cx, 14, hipZ], [cx - 5, 7, hipZ - 5], [cx + 5, 19, hipZ + 5], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 2.0, 16.2, hipZ, 4.5],
          [cx, 12.2, hipZ + 0.4, 3.6],
          [cx, 8.8, footZ, 2.8],
        ],
        PALETTE.furMain,
      );
    });

    part(lowerName, upperName, [cx, 9, footZ], [cx - 4, 3, footZ - 4], [cx + 4, 12, footZ + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx, 10.6, footZ, 2.8],
          [cx, 6.8, footZ, 2.5],
          [cx, 4.2, footZ, 2.3],
        ],
        PALETTE.furDark,
      );
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 5, 0, footZ - 3], [cx + 5, 6, footZ + 6], (draw) => {
      sculptWebbedHindFoot(draw, cx, footZ);
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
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

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.16, y: 0, z: -0.60 }),
  max: Object.freeze({ x: 0.16, y: 0.34, z: 0.36 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.18,
  height: 0.34,
  center: Object.freeze({ x: 0, y: 0.17, z: -0.06 }),
});

export function createArchetypeMeta() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '溪涧小河狸',
    nameEn: 'Mountain-Brook Paddle-Tail Beaver',
    lore: '在山林缓流溪涧啃伐柳枝修筑浅坝的栗褐水陆小兽，宽扁鳞尾拍击水面即可发出清脆警报，潜入水下巢屋。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'c10_ambient_wildlife', 'alpine_arid_nocturnal', 'beaver', 'amphibious'],
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.68,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.fauna.ambient_wildlife_and_critters.${ASSET_ID}.name`,
  i18nLoreKey: `pack.fauna.ambient_wildlife_and_critters.${ASSET_ID}.lore`,
  name: '溪涧小河狸',
  nameEn: 'Mountain-Brook Paddle-Tail Beaver',
  lore: '在山林缓流溪涧啃伐柳枝修筑浅坝的栗褐水陆小兽，宽扁鳞尾拍击水面即可发出清脆警报，潜入水下巢屋。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  defaultPolityId: 'commonwealth_copperanvil',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'alpine_arid_nocturnal',
    'beaver',
    'amphibious',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.68,
    withersHeightM: 0.31,
    crownHeightM: 0.33,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
    familyId: 'fam_c10_riparian_castorid',
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  createArchetypeMeta,
  buildVisual,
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
