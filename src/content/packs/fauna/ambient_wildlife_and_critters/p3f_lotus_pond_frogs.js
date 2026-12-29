/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_lotus_pond_frogs.js
 * Session 5 Phase 3 (Wave P3F06 / Seat neon03) standalone Creature V3.2 module:
 * `c10_amb_lotus_pond_frogs` (pack_c10_ambient_wildlife_and_critters).
 *
 * Sculpted Lotus-Pond Green Frog (`荷塘青蛙群`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` crouched amphibian
 *   pelvis, emerald speckled torso with golden dorsolateral ridges, and broad
 *   frog skull with bulging golden-rimmed eyes and bronze tympanum discs.
 * - `oralSculpt` wide amphibian jaw (`oral: mouth.meta`) with coiled rosy-pink
 *   tongue and pulsing inflatable cream vocal sac underneath.
 * - Muscular Z-folded hind hopping legs and bracing forelegs with splayed
 *   webbed feet grounded flush at y = 0, wired with `JointConstraints` and
 *   `canid` `MOTION_FIT`.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_lotus_pond_frogs';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0085;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'attack',
  'attack_pounce',
  'special',
  'prowl',
  'backstep',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31, });
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'amphibian_frog',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0085,
  speciesRigTarget: 'amphibian_face',
  speciesClade: 'amphibian_frog',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#e8b24c',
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
        -0.06795,
        0.051,
        0.0425
      ],
      "max": [
        -0.05095,
        0.0765,
        0.068
      ]
    },
    "center": [
      -0.05945,
      0.06375,
      0.05525
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": 15381256,
    "eyelidHex": 3906634,
    "nocturnal": false,
    "nearLodMode": "option_2_recessed_cornea",
    "farLodMode": "option_1_baked_emissive"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.05955,
        0.051,
        0.0425
      ],
      "max": [
        0.07655,
        0.0765,
        0.068
      ]
    },
    "center": [
      0.06805,
      0.06375,
      0.05525
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": 15381256,
    "eyelidHex": 3906634,
    "nocturnal": false,
    "nearLodMode": "option_2_recessed_cornea",
    "farLodMode": "option_1_baked_emissive"
  }
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'perch',
  strideHz: 2.1,
  breathHz: 0.85,
  breath: 0.018,
  sway: 0.032,
  lateral: 0.020,
  counter: 0.028,
  tailLag: 0.25,
  crestLag: 0.18,
  curiosity: 0.22,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.34,
  intelligenceTier: 'Low',
  attackStyle: 'tongue_snap',
  emergentActions: Object.freeze(['throat_sac_croak', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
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
      at: Object.freeze([0, -2 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 0, 10 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'vocal_sac',
      bone: 'jaw',
      at: Object.freeze([0, -3 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const FROG_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.32, 0.32], ry: [-0.3, 0.3], rz: [-0.22, 0.22] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.26, 0.26], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.38], ry: [-0.35, 0.35], rz: [-0.2, 0.2] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.65], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  vocal_sac: jointLimits('vocal_sac', false, { rx: [-0.22, 0.28], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  tongue: jointLimits('tongue', false, { rx: [-0.25, 0.25], ry: [-0.18, 0.18], rz: [-0.1, 0.1] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.65, 0.65], ry: [-0.25, 0.25], rz: [-0.3, 0.3] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.15, 0.15], rz: [-0.2, 0.2] }),
  leg_FL_foot: jointLimits('leg_FL_foot', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.2, 0.2] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.65, 0.65], ry: [-0.25, 0.25], rz: [-0.3, 0.3] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.15, 0.15], rz: [-0.2, 0.2] }),
  leg_FR_foot: jointLimits('leg_FR_foot', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.2, 0.2] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.85, 0.85], ry: [-0.3, 0.3], rz: [-0.35, 0.35] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.15], ry: [-0.15, 0.15], rz: [-0.2, 0.2] }),
  leg_BL_foot: jointLimits('leg_BL_foot', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.2, 0.2] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.85, 0.85], ry: [-0.3, 0.3], rz: [-0.35, 0.35] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.15], ry: [-0.15, 0.15], rz: [-0.2, 0.2] }),
  leg_BR_foot: jointLimits('leg_BR_foot', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.2, 0.2] }),
});

const PAL = Object.freeze({
  emeraldMain: 0x2f8c46,
  emeraldBright: 0x4db35c,
  emeraldDeep: 0x1d5e2f,
  speckleDark: 0x154022,
  ridgeGold: 0xa6c443,
  bellyCream: 0xf2eed8,
  bellyShade: 0xd9d4bc,
  sacIvory: 0xfaf5df,
  sacGlow: 0xfffce8,
  eyeGold: 0xf2c230,
  eyePupil: 0x14171a,
  eyeGlint: 0xfffef2,
  tympanum: 0x736932,
  webOlive: 0x4c7a3c,
  webMembrane: 0x6f9952,
  gum: 0xd96c7a,
  palate: 0xa64655,
  tonguePink: 0xf2798f,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous crouched pond-frog axial profile sloping up from rump (z = -17) to snout (z = 17)
const FROG_PROFILE = axialProfile([
  [-17, 7.2, 4.0, 3.6],
  [-13, 8.8, 8.6, 6.2],
  [-7, 10.6, 10.8, 7.6],
  [0, 12.6, 11.4, 7.8],
  [6, 14.0, 10.6, 7.2],
  [11, 14.4, 9.2, 5.8],
  [15, 13.8, 6.8, 4.2],
  [18, 13.2, 4.2, 2.8],
]);

function frogSkinShade(x, y, z, v = 0, u = 0) {
  const n = hash3(x + 7, y + 17, z + 29);
  // Soft creamy-white amphibian underbelly
  if (v < -0.35) {
    return n > 0.6 ? PAL.bellyShade : PAL.bellyCream;
  }
  // Golden-chartreuse dorsolateral ridges framing the frog back
  if (v > 0.25 && v < 0.58 && Math.abs(u) > 0.58 && Math.abs(u) < 0.78 && z > -14 && z < 11) {
    return PAL.ridgeGold;
  }
  // Emerald-green speckled dorsal skin
  if (v > 0.45 && n > 0.84) return PAL.speckleDark;
  if (v > 0.65) return n > 0.52 ? PAL.emeraldBright : PAL.emeraldMain;
  return n > 0.66 ? PAL.emeraldBright : n < 0.25 ? PAL.emeraldDeep : PAL.emeraldMain;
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

function buildLotusPondFrogsRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Wide amphibian mouth & coiled rosy-pink tongue via oralSculpt
  const mouth = oralSculpt(FROG_PROFILE, {
    hinge: [0, 12.6, 8],
    lip: (z) => 12.8 - 0.04 * (z - 8),
    tip: 17,
    skin: (x, y, z, ny, nx) => frogSkinShade(x, y, z, ny, nx),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tonguePink,
  });

  // Seamless socket plugs across pelvis -> torso -> head
  const plugTorso = loftSocketPlug(FROG_PROFILE, -5, 1, 0.36, 3);
  const plugHead = loftSocketPlug(FROG_PROFILE, 6, -1, 0.36, 4);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 11, tip: 17 },
    limits: FROG_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const origBone = kernel.bone.bind(kernel);
  const semKernel = {
    bone(name, parent, pivot, dims, pivotInGrid, fn) {
      if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
      return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, mat === undefined || mat === 1 ? 'skin_living' : mat);
        fn(g);
      });
    },
  };
  const part = sculptor(semKernel);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    semKernel.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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

  const addFrogCap = (draw, zEdge, dir) => {
    const [cy, rx0, ry0] = FROG_PROFILE(zEdge);
    for (let i = 1; i <= 3; i++) {
      const z = zEdge + dir * i;
      const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
      const rx = rx0 * scale;
      const ry = ry0 * scale;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
          const d = Math.hypot(x / rx, (y - cy) / ry);
          if (d <= 1.0) {
            draw.point(x, y, z, frogSkinShade(x, y, z, (y - cy) / ry, x / rx));
          }
        }
      }
    }
  };

  // 1. PELVIS (rounded crouched frog hindquarters, z = -17..-5)
  part('pelvis', 'root', [0, 10, -10], [-12, 2, -19], [12, 19, -2], (draw) => {
    draw.loft(FROG_PROFILE, -17, -5, frogSkinShade);
    addFrogCap(draw, -5, 1);
  });

  // 2. TORSO (emerald speckled amphibian back with golden ridges, z = -5..6)
  part('torso', 'pelvis', [0, 12, -5], [-13, 3, -11], [13, 22, 9], (draw) => {
    plugTorso.draw(draw.loft, PAL.emeraldMain);
    draw.loft(FROG_PROFILE, -5, 6, frogSkinShade);
    addFrogCap(draw, plugTorso.from, -1);
    addFrogCap(draw, 6, 1);
  });

  // 3. HEAD (broad frog skull, golden-rimmed bulging eyes, bronze tympanum discs, oralSculpt upper lip)
  partEye('head', 'torso', [0, 14, 6], [-12, 9, 1], [12, 25, 20], (draw, setMat, clearMat) => {
    plugHead.draw(draw.loft, PAL.emeraldMain);
    draw.loft(FROG_PROFILE, 6, 18, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return frogSkinShade(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition(draw, true);

    // Prominent bulging golden-rimmed frog eyes perched atop the skull (semantic eyelid + cornea)
    for (const s of [-1, 1]) {
      draw.rod([[s * 5.8, 18.8, 10.0, 3.0], [s * 6.0, 21.2, 10.6, 2.8]], (x, y, z) =>
        (y >= 19.5 ? PAL.eyeGold : PAL.emeraldBright));
      for (let x = Math.min(s * 6, s * 8); x <= Math.max(s * 6, s * 8); x++) {
        for (let y = 19; y <= 23; y++) {
          for (let z = 10; z <= 13; z++) {
            clearMat(x, y, z);
            setMat(x, y, z, 0x161414, 1);
            const isCore = Math.abs(x) >= 7 && y >= 20 && y <= 22 && z >= 11 && z <= 13;
            if (isCore) {
              const col = (y === 21 && z === 12) ? PAL.eyeGlint : (y === 20 ? PAL.eyePupil : PAL.eyeGold);
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 23 || y === 19 || z === 10) {
              setMat(x, y, z, PAL.emeraldBright, 'eyelid_skin');
            }
          }
        }
      }
      // Bronze circular tympanum (eardrum) disc just behind eye
      fillBox(draw, s * 9, 14, 6, s * 10, 16, 8, PAL.tympanum);
      // Tiny dark nostrils on snout tip
      draw.point(s * 2, 15, 17, PAL.speckleDark);
    }
    // Interior-only sealed throat bulkhead (z = 9..10) & enclosed vaulted upper palate (z = 13..14)
    for (let z = 9; z <= 10; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 10; y <= 14; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 9, z, PAL.sacIvory);
      }
    }
    for (let z = 13; z <= 14; z++) {
      for (let y = 9; y < 15; y++) clearMat(0, y, z);
      draw.point(0, 15, z, PAL.palate);
      draw.point(0, 16, z, frogSkinShade(0, 16, z, 0.7, 0));
      for (const s of [-1, 1]) {
        for (let y = 9; y < 14; y++) clearMat(s, y, z);
        for (let y = 14; y <= 15; y++) draw.point(s, y, z, frogSkinShade(s, y, z, 0.2, s * 0.2));
        for (let y = 9; y < 12; y++) clearMat(s * 2, y, z);
        for (let y = 12; y <= 15; y++) draw.point(s * 2, y, z, frogSkinShade(s * 2, y, z, 0.0, s * 0.3));
      }
    }
    for (let z = 15; z <= 17; z++) {
      for (let y = 10; y <= 12; y++) {
        for (let x = -1; x <= 1; x++) clearMat(x, y, z);
      }
    }
  });

  // 4. JAW (wide frog lower jaw + internal oral trough)
  partEye('jaw', 'head', [0, 12, 8], [-10, 5, 9], [10, 15, 18], (draw, _setMat, clearMat) => {
    draw.loft(FROG_PROFILE, 9, 17, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tonguePink || c === PAL.gum) {
        return frogSkinShade(x, y, z, v, u);
      }
      return c;
    });
    // Recessed interior-only tongue trough enclosed by outer frog jaw walls and closed front lip
    for (let z = 13; z <= 14; z++) {
      for (let y = 11; y <= 15; y++) clearMat(0, y, z);
      draw.point(0, 9, z, PAL.sacIvory);
      draw.point(0, 10, z, PAL.tonguePink);
      for (const s of [-1, 1]) {
        for (let y = 11; y <= 15; y++) clearMat(s, y, z);
        draw.point(s, 10, z, PAL.emeraldMain);
        for (let y = 13; y <= 15; y++) clearMat(s * 2, y, z);
        for (let y = 10; y <= 12; y++) draw.point(s * 2, y, z, PAL.emeraldMain);
      }
    }
  });

  // 4b. VOCAL_SAC (plump inflatable cream-ivory vocal sac tucked beneath chin)
  part('vocal_sac', 'jaw', [0, 10, 10], [-8, 4, 7], [8, 12, 17], (draw) => {
    draw.rod(
      [
        [-3.2, 8.8, 11.2, 3.2],
        [0.0, 8.2, 12.0, 4.0],
        [3.2, 8.8, 11.2, 3.2],
      ],
      (x, y, z) => (y <= 7 || z >= 14 ? PAL.sacGlow : PAL.sacIvory),
    );
  });

  // 4c. TONGUE (elastic pink/crimson voxel tongue parented to head, strictly inside closed mouth along +Z)
  part('tongue', 'head', [0, 11, 10], [-3, 10, 10], [3, 13, 16], (draw) => {
    for (let z = 10; z <= 15; z += 1) {
      const isTip = z >= 14;
      const halfW = z === 14 ? 2 : 1;
      for (let y = 11; y <= 12; y += 1) {
        for (let x = -halfW; x <= halfW; x += 1) {
          const col = isTip ? 0xff829c : ((x + z) & 1) === 0 ? 0xd94b6a : 0xe85f7e;
          draw.point(x, y, z, col);
        }
      }
    }
  });

  // 5. BRACING FORELEGS (`leg_FL_*`, `leg_FR_*`) WITH SPLAYED TOES FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 9.5;
    const uLoX = s < 0 ? -15 : 4;
    const uHiX = s < 0 ? -4 : 15;

    part(`leg_F${side}_upper`, 'torso', [lx, 11, 5], [uLoX, 5, 1], [uHiX, 15, 10], (draw) => {
      draw.rod([[s * 6.0, 11.5, 5.0, 2.8], [lx, 11.2, 5.0, 2.5], [lx + s * 1.5, 6.8, 7.2, 2.1]], PAL.emeraldMain);
    });

    const lLoX = s < 0 ? -15 : 5;
    const lHiX = s < 0 ? -5 : 15;
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 11, 7, 7], [lLoX, 2, 3], [lHiX, 11, 12], (draw) => {
      draw.rod([[lx + s * 0.5, 9.2, 6.0, 2.2], [lx + s * 1.5, 7.0, 7.2, 2.0], [lx + s * 0.5, 2.4, 9.5, 1.8]], PAL.emeraldBright);
    });

    const fLoX = s < 0 ? -15 : 5;
    const fHiX = s < 0 ? -5 : 15;
    part(`leg_F${side}_foot`, `leg_F${side}_lower`, [s * 10, 2, 9], [fLoX, 0, 7], [fHiX, 6, 16], (draw) => {
      // Splayed 4-toed amphibian forefoot flush at y = 0
      const fx = lx + s * 0.5;
      draw.rod([[fx, 4.2, 9.2, 1.8], [fx, 1.5, 9.8, 1.8]], PAL.emeraldBright);
      fillBox(draw, fx - 2, 0, 9, fx + 2, 2, 12, PAL.webOlive);
      for (const [dx, dz] of [[-2.5, 4.0], [-0.8, 5.0], [1.0, 4.8], [2.6, 3.6]]) {
        draw.rod([[fx, 1.0, 10.5, 0.9], [fx + dx, 0.8, 10.5 + dz, 0.8]], PAL.webMembrane);
      }
    });
  }

  // 6. MUSCULAR Z-FOLDED HIND HOPPING LEGS (`leg_BL_*`, `leg_BR_*`) & WEBBED FEET FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 9.0;

    // Powerful folded frog thigh sweeping forward-outward from pelvis
    part(`leg_B${side}_upper`, 'pelvis', [hipX, 9, -11], [hipX - 7, 3, -16], [hipX + 7, 15, -1], (draw) => {
      draw.rod(
        [
          [hipX, 9.2, -11.0, 3.8],
          [hipX + s * 3.0, 10.5, -7.2, 4.0],
          [hipX + s * 4.2, 9.6, -3.5, 3.4],
        ],
        (x, y, z) => (hash3(x, y, z) > 0.78 ? PAL.speckleDark : PAL.emeraldMain),
      );
    });

    // Folded lower shin tucking back toward ankle
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [hipX + s * 4.2, 9, -4], [hipX - 4, 2, -16], [hipX + 8, 12, -1], (draw) => {
      draw.rod(
        [
          [hipX + s * 4.2, 9.4, -3.8, 3.0],
          [hipX + s * 4.6, 5.8, -8.8, 2.5],
          [hipX + s * 4.0, 2.6, -13.0, 2.2],
        ],
        PAL.emeraldDeep,
      );
    });

    // Wide webbed hind hopping foot extending forward flush at y = 0
    part(`leg_B${side}_foot`, `leg_B${side}_lower`, [hipX + s * 4.0, 2, -13], [hipX - 3, 0, -15], [hipX + 10, 5, -1], (draw) => {
      const fx = hipX + s * 4.0;
      fillBox(draw, fx - 2, 0, -14, fx + 3, 2, -7, PAL.webOlive);
      // Wide webbed toes radiating forward
      for (const [dx, dz] of [[-2.0, 8.5], [0.0, 10.0], [2.2, 9.2], [4.0, 7.0]]) {
        draw.rod([[fx, 1.0, -11.5, 1.0], [fx + dx * s, 0.8, -11.5 + dz, 0.85]], PAL.webMembrane);
      }
      // Translucent olive webbing connecting toes at y = 0..1
      fillBox(draw, fx - 2, 0, -9, fx + 3, 0, -4, PAL.webMembrane);
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  if (handle.joints?.tongue) {
    handle.joints.tongue.scale = { x: 0.001, y: 0.001, z: 0.001 };
    if (handle.joints.tongue.object3D?.scale?.set) {
      handle.joints.tongue.object3D.scale.set(0.001, 0.001, 0.001);
    }
  }
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function buildVisual(ctx = {}) {
  const handle = buildLotusPondFrogsRig(ASSET_ID, ctx);
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const FROG_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '荷塘青蛙群',
  nameEn: 'Lotus-Pond Green Frog Cluster',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildLotusPondFrogsRig(ASSET_ID, {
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

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '荷塘青蛙群',
  nameEn: 'Lotus-Pond Green Frog Cluster',
  lore: '蹲伏在池畔鹅卵石与碧绿荷叶边的翠背泽蛙群，夏夜雨后鼓起乳白鸣囊此起彼伏齐鸣，伺机弹舌捕蚊。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'neutral_mistfen_apothecary_coven',
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'plaza_coast_wetland', 'pond_frogs']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 58,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.25,
    habitatMedium: 'amphibious',
    dietType: 'insectivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'lotus_pond_frogs',
    animateStates: AVAILABLE_ACTIONS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: FROG_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
