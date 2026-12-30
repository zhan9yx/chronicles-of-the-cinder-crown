/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_shorttail_garden_hedgehog.js
 * Session 5 Phase 3 (Wave P3F12 / Seat neon04) standalone Creature V3.2 module:
 * `c8_rnch_shorttail_garden_hedgehog` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Short-Tailed Garden Hedgehog (`短尾小刺猬`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` plump garden
 *   insectivore anatomy: rounded dome-backed trunk draped in a dense layered
 *   mantle of cream-tipped brown quills curving smoothly over the arched back,
 *   soft oatmeal-cream face and belly, pointed dark-brown nose, glossy dark
 *   bead eyes, small rounded ears (`ear_L`, `ear_R`), tiny tucked short tail
 *   (`tail_0`), and articulated `oralSculpt` lower jaw (`oral: mouth.meta`).
 * - Short stubby 3-segment legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) with dark paws grounded flush at y = 0,
 *   `JointConstraints`, and `motionFit` (`preset: 'plantigrade'`, 4 paw
 *   contacts + `muzzle` anchor) so `graze` brings the pointed snout low to
 *   sniff along the ground.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, createAnatomicalSculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
  voxelSizeMeters: 0.0062,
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
        -0.031,
        0.0062,
        0.0372
      ],
      "max": [
        -0.0186,
        0.0186,
        0.0558
      ]
    },
    "center": [
      -0.0248,
      0.0124,
      0.0465
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0062,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#c8b294",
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
        0.0248,
        0.0062,
        0.0372
      ],
      "max": [
        0.0372,
        0.0186,
        0.0558
      ]
    },
    "center": [
      0.031,
      0.0124,
      0.0465
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0062,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#c8b294",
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


export const ASSET_ID = 'c8_rnch_shorttail_garden_hedgehog';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0062;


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
    const sweep = (pts, colFn, opts) => {
      const localPts = pts.map((p) => ({
        x: p.x - a,
        y: p.y - b,
        z: p.z - c,
        rx: p.rx ?? p.r ?? 1.5,
        ryTop: p.ryTop ?? p.r ?? 1.5,
        ryBot: p.ryBot ?? p.r ?? 1.5,
      }));
      sweepTransportTube(
        (lx, ly, lz, col) => point(Math.round(lx + a), Math.round(ly + b), Math.round(lz + c), col),
        localPts,
        (lx, ly, lz) => (typeof colFn === 'function' ? colFn(lx + a, ly + b, lz + c) : colFn),
        opts ?? { stepsPerSeg: 24 },
      );
    };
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
    draw({ point, clear, sweep, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.22, 0.16, 0.12]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.031, 0.0062, 0.0372], max: [-0.0186, 0.0186, 0.0558] }, center: [-0.0248, 0.0124, 0.0465], facing: [-1, 0, 0], voxelSize: 0.0062, pupilShape: 'Round', irisHex: '#1e1b18', eyelidHex: '#c8b294', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.0248, 0.0062, 0.0372], max: [0.0372, 0.0186, 0.0558] }, center: [0.031, 0.0124, 0.0465], facing: [1, 0, 0], voxelSize: 0.0062, pupilShape: 'Round', irisHex: '#1e1b18', eyelidHex: '#c8b294', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'plantigrade',
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['doze', 'sleep', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.50,
  breathHz: 0.56,
  breath: 0.008,
  sway: 0.064,
  counter: 0.066,
  curiosity: 0.24,
  tailLag: 0.36,
  crestLag: 0.22,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'special',
  'backstep',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Foot pivot sits at y = 3 voxels (0.0186m); stubby dark paw soles rest flush at y = 0.
// Head pivot sits at [0, 17, 17]; pointed dark-brown nose sits at [0, 10, 40] -> local [0, -7, 23] vox.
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
      at: Object.freeze([0, -3 * VOXEL_SIZE, 14 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const HEDGEHOG_JOINT_LIMITS = Object.freeze({
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.65, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.65, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.65, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.65, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 0.24 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.38], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.26], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.28], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.32 }),
});

const PALETTE = Object.freeze({
  quillDark: 0x524034,
  quillMid: 0x6b5342,
  quillWarm: 0x856852,
  quillCream: 0xdccbb2,
  quillTip: 0xf4ead8,
  faceCream: 0xe8dac4,
  faceOatmeal: 0xd9c5aa,
  faceShade: 0xb59c7e,
  pawDark: 0x4b3c32,
  pawPad: 0xc99288,
  claw: 0x2e241e,
  noseDark: 0x241c18,
  eyeDark: 0x161210,
  eyeGlint: 0xf7f2ea,
  earInner: 0xdba59a,
  gum: 0x2e2420,
  palate: 0x704044,
  tongue: 0xa8666c,
});

function quillHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump garden hedgehog trunk with high rounded dome back and soft oatmeal belly.
const trunkProfile = axialProfile([
  [-22, 13.8, 4.8, 4.6],
  [-18, 16.4, 10.4, 9.4],
  [-12, 18.4, 13.6, 12.2],
  [-5, 19.2, 14.4, 13.0],
  [2, 18.8, 13.6, 12.4],
  [9, 17.8, 11.6, 10.6],
  [14, 17.0, 8.8, 8.2],
  [18, 16.6, 6.2, 6.0],
]);

// Short sturdy neck tucked cleanly beneath the front brow of the quill mantle.
const neckProfile = axialProfile([
  [6, 16.4, 7.8, 7.4],
  [9, 16.6, 7.6, 7.2],
  [14, 17.2, 7.0, 6.6],
  [18, 17.8, 6.4, 6.2],
  [22, 18.2, 5.8, 5.6],
]);

// Compact rounded garden hedgehog face tapering gently to dark-brown button nose [0, 13.8, 31].
const headProfile = axialProfile([
  [11, 18.0, 5.2, 5.0],
  [15, 18.6, 6.8, 6.4],
  [19, 18.2, 7.2, 6.8],
  [23, 16.8, 5.8, 5.4],
  [26, 15.6, 4.4, 4.0],
  [29, 14.4, 2.8, 2.6],
  [31, 13.8, 1.8, 1.8],
]);

// Tiny stubby short tail tucked beneath the rear quill skirt.
const tailProfile = axialProfile([
  [-26, 10.4, 1.4, 1.4],
  [-23, 11.8, 2.2, 2.2],
  [-20, 13.0, 2.8, 2.8],
  [-17, 13.8, 3.2, 3.2],
  [-14, 14.2, 3.4, 3.4],
]);

function shadeBody(x, y, z, v, u) {
  // Soft oatmeal-cream belly and lower flanks beneath the quill skirt
  if (v < -0.16) {
    const n = quillHash(x + 3, y + 7, z + 11);
    return v < -0.52 ? PALETTE.faceCream : n > 0.52 ? PALETTE.faceOatmeal : PALETTE.faceCream;
  }
  // Dense layered cream-tipped warm-brown quill mantle across arched back
  const band = ((x * 2 + z * 3 + y * 2 + 200) % 5 + 5) % 5;
  const n = quillHash(x + 17, y + 23, z + 31);
  if (band === 0 || (v > 0.62 && n > 0.66)) return PALETTE.quillCream;
  if (band === 1) return PALETTE.quillDark;
  if (band === 2) return PALETTE.quillMid;
  if (band === 3 && Math.abs(u) < 0.86) return PALETTE.quillWarm;
  return n > 0.58 ? PALETTE.quillTip : PALETTE.quillDark;
}

function shadeHead(x, y, z, v, u) {
  // Compact dark-brown nose button at snout tip
  if (z >= 29 && v > -0.20) return PALETTE.noseDark;
  // Cream-tipped quill brow fringe across forehead
  if (z <= 21 && v > 0.40) {
    const band = ((x + z + 100) % 3 + 3) % 3;
    return band === 0 ? PALETTE.quillTip : band === 1 ? PALETTE.quillDark : PALETTE.quillMid;
  }
  // Gentle oatmeal-tan eye mask shading along cheeks
  if (z >= 20 && z <= 25 && v > -0.08 && v < 0.44 && Math.abs(u) > 0.52) {
    return PALETTE.faceShade;
  }
  const n = quillHash(x + 5, y + 9, z + 17);
  return v < -0.45 ? PALETTE.faceOatmeal : n > 0.55 ? PALETTE.faceCream : PALETTE.faceOatmeal;
}

function sculptQuillCluster(draw, zRows, yBaseFn, halfSpanFn) {
  for (let r = 0; r < zRows.length; r++) {
    const z0 = zRows[r];
    const half = halfSpanFn(z0);
    const y0 = yBaseFn(z0);
    for (let xi = -half; xi <= half; xi += 2.6) {
      const sideRatio = Math.abs(xi) / Math.max(1, half);
      const yStart = y0 - sideRatio * sideRatio * 4.6;
      const xTip = xi * 1.14;
      const yTip = yStart + 3.2 - sideRatio * 1.1;
      const zTip = z0 - 4.4;
      draw.sweep([
          { x: xi, y: yStart, z: z0, rx: 1.35, ryTop: 1.35, ryBot: 1.35 },
          { x: (xi + xTip) * 0.5, y: (yStart + yTip) * 0.5, z: (z0 + zTip) * 0.5, rx: 1.05, ryTop: 1.05, ryBot: 1.05 },
        ], () => (PALETTE.quillDark));
      draw.sweep([
          { x: (xi + xTip) * 0.5, y: (yStart + yTip) * 0.5, z: (z0 + zTip) * 0.5, rx: 0.95, ryTop: 0.95, ryBot: 0.95 },
          { x: xTip, y: yTip, z: zTip, rx: 0.65, ryTop: 0.65, ryBot: 0.65 },
        ], () => (((Math.round(xi) + r) & 1) === 0 ? PALETTE.quillTip : PALETTE.quillCream));
    }
  }
}

function sculptStubbyPaw(draw, cx, cz) {
  // Short dark ankle & stubby paw grounded flush at y = 0
  draw.sweep([
      { x: cx, y: 4.2, z: cz, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
      { x: cx, y: 2.0, z: cz + 0.6, rx: 2.1, ryTop: 2.1, ryBot: 2.1 },
      { x: cx, y: 1.2, z: cz + 2.2, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
    ], () => (PALETTE.pawDark));
  // Ground-flush sole pad at y = 0 with tiny dark claws at front
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 3; dz++) {
      const isClaw = dz === 3 && (dx === -1 || dx === 0 || dx === 1);
      draw.point(
        Math.round(cx) + dx,
        0,
        Math.round(cz) + dz,
        isClaw ? PALETTE.claw : (dz <= 1 && Math.abs(dx) <= 1 ? PALETTE.pawPad : PALETTE.pawDark),
      );
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 16, 20],
    lip: (z) => Math.round(15.6 - Math.max(0, z - 20) * 0.20),
    tip: 30,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });
  const isOral = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;

  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', { ...ctx, lodLevel }, {
    oral: mouth.meta,
    limits: HEDGEHOG_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });

  // I6-W14: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w14OrigBone = model.bone;
  const _w14EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  model.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'fur';
    return _w14OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      const _i6w14HedgehogLut = new Map([
        [PALETTE.quillDark, 'plaster'],
        [PALETTE.quillMid, 'plaster'],
        [PALETTE.quillWarm, 'plaster'],
        [PALETTE.quillCream, 'plaster'],
        [PALETTE.quillTip, 'plaster'],
        [PALETTE.faceCream, 'fur'],
        [PALETTE.faceOatmeal, 'fur'],
        [PALETTE.faceShade, 'fur'],
        [PALETTE.pawDark, 'fur'],
        [PALETTE.pawPad, 'skin_living'],
        [PALETTE.claw, 'plaster'],
        [PALETTE.noseDark, 'skin_living'],
        [PALETTE.earInner, 'skin_living'],
        [PALETTE.gum, 'skin_living'],
        [PALETTE.palate, 'skin_living'],
        [PALETTE.tongue, 'skin_living'],
      ]);
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        const curSlot = val >>> 24;
        if (!val || curSlot === 0) continue;
        const curKey = g.materialKeys[curSlot - 1];
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const nextKey = _i6w14HedgehogLut.get(rgb) || primaryMat;
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w14EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = createAnatomicalSculptor(model);

  // 1. Pelvis / Rounded Rear Quill Dome
  part('pelvis', 'root', [0, 16, -11], [-17, 5, -26], [17, 35, 3], (draw) => {
    draw.loft(trunkProfile, -22, 1, shadeBody);
    sculptQuillCluster(
      draw,
      [-17, -12, -7, -2],
      (z) => 28.4 - Math.abs(z + 7) * 0.25,
      (z) => (z < -14 ? 7.8 : 11.8),
    );
  });

  // 2. Torso / High-Arched Quill Mantle & Soft Oatmeal Belly
  const torsoPlug = loftSocketPlug(trunkProfile, -1, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 16, -1], [-17, 5, -10], [17, 36, 20], (draw) => {
    draw.loft(trunkProfile, -1, 18, shadeBody);
    // W16B anatomical detail: layered chevron dorsal quill tufts arching backward
    for (let z = 0; z <= 17; z += 2) {
      const zt = z / 17;
      const spineY = 27.5 + Math.sin(zt * Math.PI) * 3.8;
      for (const sx of [-9, -6, -3, 0, 3, 6, 9]) {
        const drop = Math.abs(sx) * 0.45;
        const y0 = Math.round(spineY - drop);
        if (y0 < 18) continue;
        draw.sweep(
          [
            { x: sx, y: y0, z, rx: 1.15, ryTop: 1.15, ryBot: 1.0 },
            { x: sx * 1.12, y: y0 + 2.6, z: z - 2.6, rx: 0.72, ryTop: 0.72, ryBot: 0.65 },
          ],
          (x, y, zz) => (y >= y0 + 1.8 ? 0xf2e8d5 : shadeBody(x, y, zz)),
        );
      }
    }
    torsoPlug.draw(draw.loft, PALETTE.quillDark);
    sculptQuillCluster(
      draw,
      [2, 7, 12],
      (z) => 28.8 - Math.max(0, z - 2) * 0.28,
      (z) => (z > 10 ? 8.2 : 11.6),
    );
  });

  // 3. Tiny Tucked Short Tail (`tail_0`)
  const tailPlug = loftSocketPlug(tailProfile, -20, 1, 0.38, 2);
  part('tail_0', 'pelvis', [0, 13, -20], [-4, 8, -28], [4, 16, -16], (draw) => {
    draw.loft(tailProfile, -26, -19, () => PALETTE.faceShade);
    tailPlug.draw(draw.loft, PALETTE.quillDark);
  });

  // 4. Short Sturdy Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 13, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 17, 13], [-9, 9, 6], [9, 27, 23], (draw) => {
    draw.loft(neckProfile, 12, 22, shadeBody);
    neck0Plug.draw(draw.loft, PALETTE.faceOatmeal);
  });

  // 5. Head: compact rounded garden hedgehog snout, forehead quills, bead eyes, dark nose
  const headPlug = loftSocketPlug(headProfile, 17, -1, 0.42, 2);
  sculptMatBone(model, 'head', 'neck_0', [0, 17, 17], [-10, 10, 10], [10, 29, 33], (draw) => {
    headPlug.draw(draw.loft, PALETTE.faceOatmeal);
    draw.loft(headProfile, 13, 31, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 28)) return shadeHead(x, y, z, v, u);
      return c;
    });

    // Strictly interior upper palate vault (z=27) & open oral aperture enclosed by solid snout fur
    draw.point(-2, 14, 27, PALETTE.faceOatmeal);
    draw.point(2, 14, 27, PALETTE.faceOatmeal);
    for (let x = -1; x <= 1; x++) {
      const roofY = x === 0 ? 17 : 16;
      for (let y = 12; y < roofY; y++) draw.clear(x, y, 27);
      draw.point(x, roofY, 27, PALETTE.palate);
      draw.point(x, roofY + 1, 27, PALETTE.faceOatmeal);
    }
    // Clear narrow lower lip seam (x=0, y=14, z=26..30) on head so jaw-open ray passes cleanly while jaw seals it at rest
    for (let z = 26; z <= 30; z++) draw.clear(0, 14, z);
    // Seal front snout fur (z=28..30, y=15) so zero palate peeks out externally
    for (let z = 28; z <= 30; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 15, z, z >= 29 ? PALETTE.noseDark : PALETTE.faceCream);
        if (x !== 0) draw.point(x, 14, z, PALETTE.faceOatmeal);
      }
    }

    // Forehead crown bristle fringe curving neatly backward
    sculptQuillCluster(draw, [18, 21], () => 23.8, () => 5.2);

    // Option B micro-recessed glossy dark bead eyes + eyelid shutter
    for (const s of [-1, 1]) {
      for (let ey = 18; ey <= 21; ey++) {
        for (let ez = 22; ez <= 25; ez++) {
          draw.clear(s * 5, ey, ez);
          draw.clear(s * 4, ey, ez);
        }
      }
      for (let ey = 18; ey <= 19; ey++) {
        for (let ez = 22; ez <= 25; ez++) {
          draw.point(s * 3, ey, ez, 0x0f172a);
          const isGlint = ey === 19 && ez === 23;
          const col = isGlint ? PALETTE.eyeGlint : PALETTE.eyeDark;
          draw.point(s * 4, ey, ez, col, 'eye_cornea');
          draw.point(s * 5, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 22; ez <= 25; ez++) {
        draw.point(s * 4, 20, ez, 0xc8b294, 'eyelid_skin');
        draw.point(s * 5, 20, ez, 0xc8b294, 'eyelid_skin');
        draw.point(s * 4, 21, ez, 0xc8b294, 'eyelid_skin');
        draw.point(s * 5, 21, ez, 0xc8b294, 'eyelid_skin');
      }
    }
  });

  // 6. Articulated Lower Jaw (`jaw`, compact with masked outer edge & solid chin for LOD1 safety)
  sculptMatBone(model, 'jaw', 'head', [0, 16, 20], [-7, 9, 18], [7, 18, 32], (draw) => {
    draw.loft(headProfile, 20, 30, (x, y, z, v, u, depth) => {
      if (y < Math.round(15.6 - Math.max(0, z - 20) * 0.20) && (Math.abs(u) >= 0.65 || z >= 29)) return shadeHead(x, y, z, v, u);
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 28)) return shadeHead(x, y, z, v, u);
      return c;
    });
    draw.sweep([{ x: -1.8, y: 12.6, z: 23.5, rx: 1.3, ryTop: 1.3, ryBot: 1.3 }, { x: 1.8, y: 12.6, z: 23.5, rx: 1.3, ryTop: 1.3, ryBot: 1.3 }], () => (PALETTE.faceOatmeal));
    // Strictly interior recessed tongue trough (z=27) enclosed by solid oatmeal outer chin & lips
    draw.point(-2, 14, 27, PALETTE.faceOatmeal);
    draw.point(2, 14, 27, PALETTE.faceOatmeal);
    draw.point(-2, 13, 27, PALETTE.faceOatmeal);
    draw.point(2, 13, 27, PALETTE.faceOatmeal);
    draw.point(-2, 12, 27, PALETTE.faceOatmeal);
    draw.point(2, 12, 27, PALETTE.faceOatmeal);
    for (let x = -1; x <= 1; x++) {
      const floorY = x === 0 ? 11 : 12;
      for (let y = 16; y > floorY; y--) draw.clear(x, y, 27);
      draw.point(x, floorY, 27, PALETTE.tongue);
      draw.point(x, floorY - 1, 27, PALETTE.faceOatmeal);
    }
    // Cap underside & cheeks around throat bulkhead (z=21..23) in oatmeal fur
    for (let z = 21; z <= 23; z++) {
      for (let x = -3; x <= 3; x++) draw.point(x, 11, z, PALETTE.faceOatmeal);
      for (const sx of [-4, 4]) {
        for (let y = 11; y <= 14; y++) draw.point(sx, y, z, PALETTE.faceOatmeal);
      }
    }
    // Seal front chin (z=28..29) in solid oatmeal fur so zero tongue shows externally
    for (let z = 28; z <= 29; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 11; y <= 13; y++) draw.point(x, y, z, PALETTE.faceOatmeal);
      }
    }
  });

  // 7 & 8. Small Rounded Garden Hedgehog Ears (`ear_L`, `ear_R`)
  for (const [earName, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -11 : 4;
    const xHi = s < 0 ? -4 : 11;
    part(earName, 'head', [s * 6, 21, 19], [xLo, 18, 16], [xHi, 26, 23], (draw) => {
      draw.sweep([
          { x: s * 5.6, y: 20.6, z: 19.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
          { x: s * 7.8, y: 22.8, z: 18.8, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
          { x: s * 8.4, y: 24.0, z: 19.2, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
        ], () => (PALETTE.faceShade));
      draw.sweep([
          { x: s * 7.0, y: 21.8, z: 19.8, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
          { x: s * 7.8, y: 23.0, z: 19.8, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
        ], () => (PALETTE.earInner));
    });
  }

  // 9-14. Forelegs: Stubby Upper Arm -> Short Lower Leg -> Dark Paw Flush at y = 0
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 8;
    const cz = 10;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'torso', [cx, 11, cz], [cx - 4, 5, cz - 4], [cx + 4, 15, cz + 4], (draw) => {
      draw.sweep([
          { x: cx - s * 1.0, y: 13.4, z: cz, rx: 3.0, ryTop: 3.0, ryBot: 3.0 },
          { x: cx, y: 9.6, z: cz + 0.3, rx: 2.5, ryTop: 2.5, ryBot: 2.5 },
          { x: cx, y: 6.8, z: cz, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
        ], () => (PALETTE.faceOatmeal));
    });

    part(lowerName, upperName, [cx, 7, cz], [cx - 3, 3, cz - 3], [cx + 3, 9, cz + 3], (draw) => {
      draw.sweep([
          { x: cx, y: 8.2, z: cz, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
          { x: cx, y: 5.4, z: cz, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
          { x: cx, y: 3.6, z: cz, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
        ], () => (PALETTE.pawDark));
    });

    part(footName, lowerName, [cx, 3, cz], [cx - 4, 0, cz - 3], [cx + 4, 5, cz + 5], (draw) => {
      sculptStubbyPaw(draw, cx, cz);
    });
  }

  // 15-20. Hindlegs: Stubby Haunch -> Short Lower Leg -> Dark Paw Flush at y = 0
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 8;
    const hipZ = -12;
    const footZ = -13;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'pelvis', [cx, 11, hipZ], [cx - 4, 5, footZ - 4], [cx + 4, 15, hipZ + 4], (draw) => {
      draw.sweep([
          { x: cx - s * 1.0, y: 13.4, z: hipZ, rx: 3.2, ryTop: 3.2, ryBot: 3.2 },
          { x: cx, y: 9.6, z: hipZ - 0.5, rx: 2.6, ryTop: 2.6, ryBot: 2.6 },
          { x: cx, y: 6.8, z: footZ, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
        ], () => (PALETTE.faceOatmeal));
    });

    part(lowerName, upperName, [cx, 7, footZ], [cx - 3, 3, footZ - 3], [cx + 3, 9, footZ + 3], (draw) => {
      draw.sweep([
          { x: cx, y: 8.2, z: footZ, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
          { x: cx, y: 5.4, z: footZ, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
          { x: cx, y: 3.6, z: footZ, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
        ], () => (PALETTE.pawDark));
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 4, 0, footZ - 3], [cx + 4, 5, footZ + 5], (draw) => {
      sculptStubbyPaw(draw, cx, footZ);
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
  min: Object.freeze({ x: -0.11, y: 0, z: -0.18 }),
  max: Object.freeze({ x: 0.11, y: 0.22, z: 0.20 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.11,
  height: 0.22,
  center: Object.freeze({ x: 0, y: 0.11, z: 0.03 }),
});

export function createArchetypeMeta() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '短尾小刺猬',
    nameEn: 'Short-Tailed Garden Hedgehog',
    lore: '背披褐白相间细短硬刺，傍晚出窝巡查菜畦啃食鼻涕虫与甲虫，受惊蜷成小刺球，喂熟苹果丁即舒展。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'pet', 'companion', 'ranch', 'hedgehog', 'garden_helper', 'slow_life'],
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.26,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.fauna.ranch_livestock_pets_and_coops.${ASSET_ID}.name`,
  i18nLoreKey: `pack.fauna.ranch_livestock_pets_and_coops.${ASSET_ID}.lore`,
  name: '短尾小刺猬',
  nameEn: 'Short-Tailed Garden Hedgehog',
  lore: '背披褐白相间细短硬刺，傍晚出窝巡查菜畦啃食鼻涕虫与甲虫，受惊蜷成小刺球，喂熟苹果丁即舒展。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'pet',
    'companion',
    'ranch',
    'hedgehog',
    'garden_helper',
    'slow_life',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.26,
    withersHeightM: 0.20,
    crownHeightM: 0.21,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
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
