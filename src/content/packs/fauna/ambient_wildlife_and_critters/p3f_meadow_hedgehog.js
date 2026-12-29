/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_meadow_hedgehog.js
 * Session 5 Phase 3 (Wave P3F06 / Seat neon04) standalone Creature V3.2 module:
 * `c10_amb_meadow_hedgehog` (pack_c10_ambient_wildlife_and_critters).
 *
 * Meadow Bristle Hedgehog:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` plump insectivore
 *   anatomy (dome-backed body with dense banded brown-and-cream dorsal spine
 *   mantle, soft warm beige belly and face, tiny tucked tail, pointed snout
 *   with glossy black nose and bead eyes, articulated `oralSculpt` jaw, and
 *   small rounded ears).
 * - Sculpted rows of swept-back banded quills across the pelvis, torso, and
 *   forehead crown.
 * - Short nimble 3-segment legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) with tiny paws grounded flush at y = 0,
 *   `JointConstraints`, and `motionFit` (`preset: 'plantigrade'`, 4 paw
 *   contacts + `muzzle` anchor) so `graze` brings the pointed snout low to
 *   forage along the ground.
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
  voxelSizeMeters: 0.006,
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
        -0.03,
        0.006,
        0.036
      ],
      "max": [
        -0.024,
        0.018,
        0.048
      ]
    },
    "center": [
      -0.027,
      0.012,
      0.042
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#8b6b4c",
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
        0.03,
        0.006,
        0.036
      ],
      "max": [
        0.036,
        0.018,
        0.048
      ]
    },
    "center": [
      0.033,
      0.012,
      0.042
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#8b6b4c",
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


export const ASSET_ID = 'c10_amb_meadow_hedgehog';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.006;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.03, 0, 0.03]),
      max: Object.freeze([-0.018, 0.024, 0.054]),
    }),
    center: Object.freeze([-0.024, 0.012, 0.042]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.006,
    pupilShape: 'Round',
    irisHex: '#1a1514',
    eyelidHex: '#8b6b4c',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0, 0.03]),
      max: Object.freeze([0.036, 0.024, 0.054]),
    }),
    center: Object.freeze([0.03, 0.012, 0.042]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.006,
    pupilShape: 'Round',
    irisHex: '#1a1514',
    eyelidHex: '#8b6b4c',
    nocturnal: true,
  }),
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.52,
  breathHz: 0.54,
  breath: 0.008,
  sway: 0.062,
  counter: 0.068,
  curiosity: 0.20,
  tailLag: 0.38,
  crestLag: 0.20,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  eyeSockets: EYE_SOCKETS,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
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

// Foot pivot sits at y = 3 voxels (0.018m); nimble paw soles rest flush at global y = 0.
// Head pivot sits at [0, 17, 17]; pointed nose tip sits at [0, 10, 40] -> local [0, -7, 23] vox.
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
  torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 0.24 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.30, 0.36], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.35, 0.40], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.30], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.30], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.34 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

const PALETTE = Object.freeze({
  spineDark: 0x45372d,
  spineMid: 0x59483b,
  spineLight: 0x75604f,
  spineCream: 0xdecab6,
  spineTip: 0xf0e4d4,
  furBeige: 0xcfc2b2,
  furWarm: 0xb89e86,
  furShade: 0x8a725d,
  pawDark: 0x635042,
  claw: 0x3b2f26,
  noseBlack: 0x1a1412,
  eye: 0x1a1412,
  eyeGlint: 0xf4eee6,
  earInner: 0xd9b39c,
  gum: 0x2e2420,
  palate: 0x703e42,
  tongue: 0xa8646a,
});

function quillHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump, rounded dome-backed hedgehog trunk (broadest at mid-back, tapering cleanly to rump and shoulders).
const trunkProfile = axialProfile([
  [-22, 13.4, 4.4, 4.2],
  [-18, 15.8, 9.8, 8.8],
  [-12, 17.6, 12.8, 11.4],
  [-5, 18.4, 13.6, 12.2],
  [2, 18.2, 13.0, 11.8],
  [9, 17.4, 11.2, 10.2],
  [14, 16.8, 8.6, 8.0],
  [18, 16.6, 6.2, 6.0],
]);

// Short sturdy neck tucked beneath the front edge of the spine mantle.
const neckProfile = axialProfile([
  [9, 16.6, 7.6, 7.2],
  [14, 17.2, 7.0, 6.6],
  [18, 17.8, 6.4, 6.2],
  [22, 18.2, 5.8, 5.6],
]);

// Compact rounded hedgehog head tapering softly to dark button nose [0, 13.8, 31].
const headProfile = axialProfile([
  [11, 17.8, 5.2, 5.0],
  [15, 18.2, 6.8, 6.4],
  [19, 18.0, 7.2, 6.6],
  [23, 16.8, 5.8, 5.4],
  [26, 15.6, 4.4, 4.0],
  [29, 14.4, 2.8, 2.6],
  [31, 13.8, 1.8, 1.8],
]);

// Tiny stubby hedgehog tail tucked beneath the rear spine skirt.
const tailProfile = axialProfile([
  [-27, 10.2, 1.4, 1.4],
  [-24, 11.6, 2.2, 2.2],
  [-21, 12.8, 2.8, 2.8],
  [-17, 13.6, 3.2, 3.2],
]);

function shadeBody(x, y, z, v, u) {
  // Soft warm beige fur along belly and lower flanks below spine skirt
  if (v < -0.18) {
    const n = quillHash(x + 3, y + 7, z + 11);
    return v < -0.55 ? PALETTE.furBeige : n > 0.55 ? PALETTE.furWarm : PALETTE.furBeige;
  }
  // Dense banded brown-and-cream bristle mantle across upper back and sides
  const band = ((x * 2 + z * 3 + y * 2 + 200) % 5 + 5) % 5;
  const n = quillHash(x + 13, y + 19, z + 29);
  if (band === 0 || (v > 0.65 && n > 0.72)) return PALETTE.spineCream;
  if (band === 1) return PALETTE.spineDark;
  if (band === 2) return PALETTE.spineMid;
  if (band === 3 && Math.abs(u) < 0.85) return PALETTE.spineLight;
  return n > 0.62 ? PALETTE.spineCream : PALETTE.spineDark;
}

function shadeHead(x, y, z, v, u) {
  // Glossy wet black nose button at compact snout tip
  if (z >= 29 && v > -0.20) return PALETTE.noseBlack;
  // Forehead bristle brow cap
  if (z <= 21 && v > 0.42) {
    const band = ((x + z + 100) % 3 + 3) % 3;
    return band === 0 ? PALETTE.spineCream : band === 1 ? PALETTE.spineDark : PALETTE.spineMid;
  }
  // Soft dark-tan eye mask shading along mid-face
  if (z >= 20 && z <= 25 && v > -0.10 && v < 0.45 && Math.abs(u) > 0.50) {
    return PALETTE.furShade;
  }
  const n = quillHash(x + 5, y + 9, z + 17);
  if (v > 0.35 && z <= 26) return n > 0.50 ? PALETTE.furWarm : PALETTE.furShade;
  return n < 0.45 ? PALETTE.furBeige : PALETTE.furWarm;
}

function sculptDorsalSpines(draw, zStart, zEnd) {
  // Staggered rows of swept-back banded hedgehog quills over the lofted dome
  for (let z = zStart; z <= zEnd; z += 3) {
    const [cy, rx, ry] = trunkProfile(z);
    for (let deg = -65; deg <= 65; deg += 22) {
      const rad = (deg * Math.PI) / 180;
      const jitter = ((z + deg) & 1) ? 0.5 : -0.5;
      const bx = Math.sin(rad) * (rx * 0.92);
      const by = cy + Math.cos(rad) * (ry * 0.92);
      const tx = bx + Math.sin(rad) * 2.2;
      const ty = by + Math.cos(rad) * 2.2;
      const tz = z - 2.4 + jitter;
      __w17cSweep(draw.point, [[bx, by, z, 1.0], [(bx + tx) * 0.5, (by + ty) * 0.5, (z + tz) * 0.5, 0.85]], PALETTE.spineDark);
      draw.point(Math.round(tx), Math.round(ty), Math.round(tz), PALETTE.spineTip);
    }
  }
}

function sculptHedgehogPaw(draw, cx, cz) {
  // Short nimble hedgehog ankle and tiny paw grounded flush at y = 0
  __w17cSweep(draw.point, 
    [
      [cx, 4.4, cz, 2.0],
      [cx, 2.4, cz + 0.4, 1.8],
    ],
    PALETTE.pawDark,
  );
  for (let y = 0; y <= 1; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 2; dz++) {
        if (Math.abs(dx) === 2 && (dz === -1 || dz === 2)) continue;
        draw.point(cx + dx, y, cz + dz, PALETTE.pawDark);
      }
    }
  }
  for (const dx of [-1, 0, 1]) {
    draw.point(cx + dx, 0, cz + 3, PALETTE.claw);
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 15, 20],
    lip: (z) => Math.round(15.6 - Math.max(0, z - 20) * 0.20),
    tip: 30,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });
  const isOral = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: HEDGEHOG_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  {
    const _origBone = model.bone.bind(model);
    const _w13Primary = (bn) => {
    if (bn.startsWith('foot_')) return 'scale';
    return 'fur';
    };
    const _w13Lut = new Map([
      [PALETTE.spineDark, 'plaster'],
      [PALETTE.spineMid, 'plaster'],
      [PALETTE.spineLight, 'plaster'],
      [PALETTE.spineCream, 'plaster'],
      [PALETTE.spineTip, 'plaster'],
      [PALETTE.claw, 'plaster'],
      [PALETTE.noseBlack, 'skin_living'],
      [PALETTE.earInner, 'skin_living'],
      [PALETTE.gum, 'skin_living'],
      [PALETTE.palate, 'skin_living'],
      [PALETTE.tongue, 'skin_living'],
      [PALETTE.furBeige, 'fur'],
      [PALETTE.furWarm, 'fur'],
      [PALETTE.furShade, 'fur'],
      [PALETTE.pawDark, 'fur'],
    ]);
    const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
      if (bn.startsWith('foot_') && rgb === PALETTE.claw) return 'plaster';
      if ((bn === 'head' || bn === 'jaw') && rgb === PALETTE.noseBlack) return 'skin_living';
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

  // 1. Pelvis / Rear Spine Dome (main translating root child)
  part('pelvis', 'root', [0, 16, -11], [-17, 6, -26], [17, 34, 7], (draw) => {
    draw.loft(trunkProfile, -22, 2, shadeBody);
    const [pCy, pRx, pRy] = trunkProfile(2);
    for (const [dz, sc] of [[1, 0.86], [2, 0.66], [3, 0.42]]) {
      draw.loft(() => [pCy, pRx * sc, pRy * sc], 2 + dz, 2 + dz, shadeBody);
    }
    sculptDorsalSpines(draw, -18, -2);
    for (const s of [-1, 1]) {
      __w17cSweep(draw.point, 
        [
          [s * 6.0, 13.0, -11.0, 4.2],
          [s * 7.2, 11.4, -11.0, 3.4],
        ],
        PALETTE.furWarm,
      );
    }
  });

  // 2. Torso / Front Spine Mantle & Soft Beige Belly
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 16, -2], [-17, 6, -11], [17, 34, 20], (draw) => {
    draw.loft(trunkProfile, -2, 18, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.spineDark);
    sculptDorsalSpines(draw, 1, 13);
    for (const s of [-1, 1]) {
      __w17cSweep(draw.point, 
        [
          [s * 5.8, 13.0, 9.0, 4.0],
          [s * 7.0, 11.4, 9.0, 3.2],
        ],
        PALETTE.furWarm,
      );
    }
  });

  // 3. Tiny Stubby Tail (`tail_0`)
  const tailPlug = loftSocketPlug(tailProfile, -22, 1, 0.34, 2);
  part('tail_0', 'pelvis', [0, 12, -22], [-4, 8, -29], [4, 17, -17], (draw) => {
    draw.loft(tailProfile, -27, -21, () => PALETTE.pawDark);
    tailPlug.draw(draw.loft, PALETTE.furShade);
  });

  // 4. Short Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 14, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 17, 14], [-9, 9, 9], [9, 26, 23], (draw) => {
    draw.loft(neckProfile, 13, 22, shadeHead);
    neck0Plug.draw(draw.loft, PALETTE.furWarm);
  });

  // 5. Head (compact hedgehog snout, glossy black nose, bead eyes, forehead spines, upper oral cavity)
  const headPlug = loftSocketPlug(headProfile, 17, -1, 0.44, 2);
  partEye('head', 'neck_0', [0, 17, 17], [-10, 10, 11], [10, 28, 33], (draw, setMat, clearMat) => {
    headPlug.draw(draw.loft, PALETTE.furWarm);
    draw.loft(headProfile, 14, 31, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 28)) return shadeHead(x, y, z, v, u);
      return c;
    });

    // Internal vaulted palate strictly on interior slice z = 27 (enclosed by outer fur snout)
    {
      const z = 27;
      const ly = Math.round(15.6 - Math.max(0, z - 20) * 0.20);
      for (const sx of [-2, 2]) {
        for (let y = ly; y <= ly + 2; y++) draw.point(sx, y, z, PALETTE.furWarm);
      }
      for (let x = -1; x <= 1; x++) {
        const vaultY = x === 0 ? ly + 3 : ly + 2;
        for (let y = ly; y < vaultY; y++) clearMat(x, y, z);
        draw.point(x, vaultY, z, PALETTE.palate);
      }
    }

    // Small forehead crown bristle fringe sweeping back
    for (let sx = -4; sx <= 4; sx += 2) {
      __w17cSweep(draw.point, [[sx, 23.6, 19.5, 0.9], [sx, 25.0, 17.2, 0.75]], PALETTE.spineDark);
      draw.point(sx, 25, 17, PALETTE.spineTip);
    }

    for (const s of [-1, 1]) {
      // Glossy dark bead eyes with crisp specular catchlight (semantic eyelid rim + exposed cornea)
      for (let x = Math.min(s * 4, s * 5); x <= Math.max(s * 4, s * 5); x++) {
        for (let y = 17; y <= 20; y++) {
          for (let z = 22; z <= 25; z++) {
            clearMat(x, y, z);
            setMat(x, y, z, 0x161414, 1);
            const isCore = y >= 18 && y <= 19 && z >= 23 && z <= 24;
            if (isCore) {
              const col = (y === 19 && z === 24 && Math.abs(x) === 5) ? PALETTE.eyeGlint : PALETTE.eye;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 20 || y === 17 || z === 22 || z === 25) {
              setMat(x, y, z, PALETTE.furWarm, 'eyelid_skin');
            }
          }
        }
      }
    }
  });

  // 6. Articulated Lower Jaw with masked outer edge, recessed tongue trough & compact solid chin
  partEye('jaw', 'head', [0, 15, 20], [-7, 8, 18], [7, 18, 32], (draw, _setMat, clearMat) => {
    draw.loft(headProfile, 20, 30, (x, y, z, v, u, depth) => {
      if (y < Math.round(15.6 - Math.max(0, z - 20) * 0.20) && (Math.abs(u) >= 0.65 || z >= 29)) return shadeHead(x, y, z, v, u);
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 28)) return shadeHead(x, y, z, v, u);
      return c;
    });
    __w17cSweep(draw.point, [[-1.8, 11.4, 23.5, 1.2], [1.8, 11.4, 23.5, 1.2]], PALETTE.furBeige);
    // Recessed internal tongue trough strictly on interior slice z = 27, 100% enclosed in fur chin (zero exterior pink)
    {
      const z = 27;
      const ly = Math.round(15.6 - Math.max(0, z - 20) * 0.20);
      for (const sx of [-2, 2]) {
        for (let y = ly - 4; y <= ly - 1; y++) draw.point(sx, y, z, PALETTE.furBeige);
      }
      for (let x = -1; x <= 1; x++) {
        const floorY = x === 0 ? ly - 4 : ly - 3;
        for (let y = floorY + 1; y <= ly; y++) clearMat(x, y, z);
        draw.point(x, floorY, z, PALETTE.tongue);
        draw.point(x, floorY - 1, z, PALETTE.furBeige);
      }
      // Solid fur chin front cap at z = 28 and rear cap at z = 26 so zero tongue shows externally
      for (let x = -2; x <= 2; x++) {
        for (let y = ly - 4; y <= ly - 1; y++) {
          draw.point(x, y, 28, PALETTE.furBeige);
          draw.point(x, y, 26, PALETTE.furBeige);
        }
      }
    }
  });

  // 7 & 8. Small Rounded Hedgehog Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -11 : 2;
    const xHi = s < 0 ? -2 : 11;
    part(name, 'head', [s * 5, 22, 18], [xLo, 19, 15], [xHi, 27, 21], (draw) => {
      __w17cSweep(draw.point, 
        [
          [s * 4.4, 21.8, 18.0, 1.9],
          [s * 6.8, 23.4, 18.0, 1.8],
          [s * 8.0, 24.4, 18.2, 1.2],
        ],
        PALETTE.furShade,
      );
      draw.point(s * 7, 23, 19, PALETTE.earInner);
    });
  }

  // 9-14. Forelegs: Short Nimble Upper Arm -> Lower Foreleg (y >= 3) -> Tiny Paw (y = 0..5)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 7;
    const cz = 9;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'torso', [cx, 11, cz], [cx - 4, 6, cz - 4], [cx + 4, 16, cz + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 1.4, 13.2, cz, 3.4],
          [cx, 10.2, cz, 2.6],
          [cx, 7.6, cz, 2.2],
        ],
        PALETTE.furWarm,
      );
    });

    part(lowerName, upperName, [cx, 8, cz], [cx - 3, 3, cz - 3], [cx + 3, 11, cz + 3], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx, 9.2, cz, 2.2],
          [cx, 6.2, cz, 2.0],
          [cx, 4.0, cz, 1.9],
        ],
        PALETTE.pawDark,
      );
    });

    part(footName, lowerName, [cx, 3, cz], [cx - 3, 0, cz - 2], [cx + 3, 5, cz + 4], (draw) => {
      sculptHedgehogPaw(draw, cx, cz);
    });
  }

  // 15-20. Hindlegs: Short Nimble Thigh -> Lower Shin (y >= 3) -> Tiny Paw (y = 0..5)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 7;
    const cz = -11;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'pelvis', [cx, 11, cz], [cx - 4, 6, cz - 4], [cx + 4, 16, cz + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 1.6, 13.4, cz, 3.6],
          [cx, 10.2, cz, 2.8],
          [cx, 7.6, cz, 2.3],
        ],
        PALETTE.furWarm,
      );
    });

    part(lowerName, upperName, [cx, 8, cz], [cx - 3, 3, cz - 3], [cx + 3, 11, cz + 3], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx, 9.2, cz, 2.3],
          [cx, 6.2, cz, 2.0],
          [cx, 4.0, cz, 1.9],
        ],
        PALETTE.pawDark,
      );
    });

    part(footName, lowerName, [cx, 3, cz], [cx - 3, 0, cz - 2], [cx + 3, 5, cz + 4], (draw) => {
      sculptHedgehogPaw(draw, cx, cz);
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
  min: Object.freeze({ x: -0.10, y: 0, z: -0.18 }),
  max: Object.freeze({ x: 0.10, y: 0.21, z: 0.20 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.11,
  height: 0.22,
  center: Object.freeze({ x: 0, y: 0.11, z: 0.02 }),
});

export function createArchetypeMeta() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '草甸小刺猬',
    nameEn: 'Meadow Bristle Hedgehog',
    lore: '夜行于田园篱笆与落叶草甸的短腿小兽，背披密实褐白硬棘，入夜沿着腐木嗅寻甲虫、蜗牛与落果。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'c10_ambient_wildlife', 'forest_meadow', 'hedgehog'],
    rigCategory: 'small_mammal',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.24,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'insectivore',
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
  name: '草甸小刺猬',
  nameEn: 'Meadow Bristle Hedgehog',
  lore: '夜行于田园篱笆与落叶草甸的短腿小兽，背披密实褐白硬棘，入夜沿着腐木嗅寻甲虫、蜗牛与落果。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  defaultPolityId: 'kingdom_morningstar',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'forest_meadow',
    'hedgehog',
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
    rigCategory: 'small_mammal',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.24,
    withersHeightM: 0.20,
    crownHeightM: 0.21,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'insectivore',
    familyId: 'fam_c10_meadow_insectivore',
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
