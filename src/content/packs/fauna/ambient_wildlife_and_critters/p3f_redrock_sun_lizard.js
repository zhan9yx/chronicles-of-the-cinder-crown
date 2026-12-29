/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_redrock_sun_lizard.js
 * Session 5 Phase 3 (Wave P3F07 / Seat neon03) standalone Creature V3.2 module:
 * `c10_amb_redrock_sun_lizard` (pack_c10_ambient_wildlife_and_critters).
 *
 * Sculpted Red-Sandstone Basking Rock Lizard (`红岩晒阳岩蜥`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` flattened basking
 *   agamid pelvis, torso with serrated dorsal ridge, raised neck, and ridged
 *   reptilian head.
 * - `oralSculpt` articulated lizard jaw & tongue (`oral: mouth.meta`).
 * - Terracotta-red & sandstone banded rough dorsal scales, vibrant pleated
 *   amber-orange throat dewlap folds, 3-segment banded whip tail (`tail_0..2`),
 *   and four sprawled clawed reptilian limbs flush at y = 0.
 * - `JointConstraints` (`jointLimits`) and `canid` `MOTION_FIT` wired into `rig()`.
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

export const ASSET_ID = 'c10_amb_redrock_sun_lizard';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0075;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) eyeG.set(lx, ly, lz, c, mat);
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  return { part, eyeSet, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
  nightEyeStyle: Object.freeze({
    mode: 'luminous_iris_ring',
    ringHex: '#f5b82e',
    catchlightHex: '#fff4d2',
    maxPupilFillRatio: 0.62,
  }),
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'lizardfolk_reptile',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Low',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0075,
  speciesRigTarget: 'reptile_face',
  speciesClade: 'lizardfolk_reptile',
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
      eyeGlow01: 0.55,
      eyeGlowHex: '#f5b82e',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'perch',
  strideHz: 2.75,
  breathHz: 0.78,
  breath: 0.014,
  sway: 0.044,
  lateral: 0.028,
  counter: 0.036,
  tailLag: 0.54,
  crestLag: 0.22,
  curiosity: 0.26,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.30,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'canid',
  bendSign: -1,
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
      id: 'dewlap',
      bone: 'neck_0',
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, 0, -12 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const LIZARD_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.26, 0.26], ry: [-0.36, 0.36], rz: [-0.22, 0.22] }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.22], ry: [-0.38, 0.38], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.35, 0.48], ry: [-0.48, 0.48], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.52], ry: [-0.55, 0.55], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.58], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.35], ry: [-0.62, 0.62], rz: [-0.3, 0.3] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.3, 0.38], ry: [-0.72, 0.72], rz: [-0.32, 0.32] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.4], ry: [-0.82, 0.82], rz: [-0.35, 0.35] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.65, 0.65], ry: [-0.42, 0.42], rz: [-0.35, 0.35] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.25, 0.95], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_FL_foot: jointLimits('leg_FL_foot', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.65, 0.65], ry: [-0.42, 0.42], rz: [-0.35, 0.35] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.25, 0.95], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_FR_foot: jointLimits('leg_FR_foot', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.68], ry: [-0.42, 0.42], rz: [-0.35, 0.35] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.25, 0.98], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BL_foot: jointLimits('leg_BL_foot', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.68], ry: [-0.42, 0.42], rz: [-0.35, 0.35] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.25, 0.98], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BR_foot: jointLimits('leg_BR_foot', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
});

const PAL = Object.freeze({
  terracotta: 0xc25229,
  sandstone: 0xd97d42,
  ochreLight: 0xeba85b,
  canyonBand: 0x6e2a16,
  scaleDark: 0x4a1d10,
  bellySand: 0xebdab9,
  bellyShade: 0xcfb991,
  dewlapOrange: 0xf78c1e,
  dewlapGold: 0xffc83b,
  dewlapFold: 0xd45b12,
  crestTip: 0xf2b950,
  eyeGold: 0xffcf40,
  eyePupil: 0x171210,
  eyeGlint: 0xfff8dc,
  clawDark: 0x2e1f18,
  gum: 0xc95d5d,
  palate: 0x8f3a3a,
  tongue: 0xe6737a,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous flattened basking rock-lizard body profile (z = -16..27)
const BODY_PROFILE = axialProfile([
  [-16, 7.2, 4.6, 3.4],
  [-11, 7.8, 7.4, 4.4],
  [-3, 8.4, 8.8, 4.8],
  [6, 9.2, 8.2, 4.8],
  [12, 10.6, 5.8, 4.4],
  [17, 13.0, 5.4, 4.6], // Proudly lifted basking agamid head
  [22, 13.4, 5.8, 4.4],
  [26, 12.8, 3.8, 3.2],
  [29, 12.2, 2.2, 2.2],
]);

// Continuous 3-segment tapering whip tail profile (z = -50..-15)
const TAIL_PROFILE = axialProfile([
  [-50, 4.0, 0.9, 0.9],
  [-42, 4.8, 1.5, 1.5],
  [-34, 5.6, 2.2, 2.1],
  [-25, 6.4, 3.2, 2.8],
  [-15, 7.2, 4.4, 3.3],
]);

function lizardScaleShade(x, y, z, v = 0) {
  const n = hash3(x + 7, y + 13, z + 29);
  if (v < -0.45) {
    return n > 0.58 ? PAL.bellyShade : PAL.bellySand;
  }
  // Canyon-brown transverse dorsal banding across terracotta scales
  const band = Math.sin(z * 0.62);
  if (v > 0.35 && band > 0.68) {
    return n > 0.55 ? PAL.canyonBand : PAL.scaleDark;
  }
  if (v > 0.72 && Math.abs(x) <= 1) {
    return n > 0.5 ? PAL.crestTip : PAL.ochreLight;
  }
  if (n > 0.72) return PAL.ochreLight;
  return n < 0.25 ? PAL.terracotta : PAL.sandstone;
}

function tailScaleShade(x, y, z, v = 0) {
  const n = hash3(x + 3, y + 17, z + 31);
  if (v < -0.45) return PAL.bellySand;
  // Crisp alternating sandstone & dark canyon rings down the whip tail
  const ring = Math.floor(Math.abs(z) / 3.5) % 2 === 0;
  if (ring) return n > 0.6 ? PAL.canyonBand : PAL.scaleDark;
  return n > 0.55 ? PAL.sandstone : PAL.terracotta;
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

function buildRedrockSunLizardRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated reptilian jaw & tongue via oralSculpt
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 11.8, 20],
    lip: (z) => 12.0 - 0.05 * (z - 20),
    tip: 28,
    skin: (x, y, z, ny) => lizardScaleShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plugs across every axial & tail joint
  const plugTorso = loftSocketPlug(BODY_PROFILE, -5, 1, 0.36, 3);
  const plugNeck0 = loftSocketPlug(BODY_PROFILE, 10, 1, 0.36, 2);
  const plugHead = loftSocketPlug(BODY_PROFILE, 17, 1, 0.36, 2);
  const plugTail0 = loftSocketPlug(TAIL_PROFILE, -16, -1, 0.36, 2);
  const plugTail1 = loftSocketPlug(TAIL_PROFILE, -27, -1, 0.36, 2);
  const plugTail2 = loftSocketPlug(TAIL_PROFILE, -38, -1, 0.36, 2);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 22, tip: 28 },
    limits: LIZARD_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'idle' || clip === 'special') {
        // Signature basking agamid head-bobbing pushup & dewlap display
        if (n.name === 'neck_0') n.rotation.x -= 0.14 * Math.max(0, Math.sin(t * 4.2));
      } else if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.32;
        else if (n.name === 'head') n.rotation.x += 0.25 + 0.08 * Math.sin(4.0 * t);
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
    const primaryMat = ((n) => 'scale')(name);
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
        const nextKey = ((n, r, g, b, base) => {
      const rgb = (r << 16) | (g << 8) | b;
      if (rgb === PAL.clawDark) return 'plaster';
      if (rgb === PAL.gum || rgb === PAL.palate || rgb === PAL.tongue) return 'skin_living';
      if (
        rgb === PAL.terracotta || rgb === PAL.sandstone || rgb === PAL.ochreLight ||
        rgb === PAL.canyonBand || rgb === PAL.scaleDark || rgb === PAL.bellySand ||
        rgb === PAL.bellyShade || rgb === PAL.dewlapOrange || rgb === PAL.dewlapGold ||
        rgb === PAL.dewlapFold || rgb === PAL.crestTip
      ) return 'scale';
      return base;
    })(name, r, gr, b, primaryMat);
        if (nextKey !== primaryMat) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const { part, eyeBox } = createEyeSculptor(kernel);

  // 1. PELVIS (flattened terracotta hindquarters, z = -16..-5)
  part('pelvis', 'root', [0, 8, -10], [-10, 3, -18], [10, 14, -1], (draw) => {
    draw.loft(BODY_PROFILE, -16, -5, lizardScaleShade);
    const [pCy, pRx, pRy] = BODY_PROFILE(-5);
    for (const [dz, sc] of [[1, 0.85], [2, 0.64], [3, 0.38]]) {
      draw.loft(() => [pCy, pRx * sc, pRy * sc], -5 + dz, -5 + dz, lizardScaleShade);
    }
  });

  // 2. TORSO (rough terracotta & sandstone banded back + serrated dorsal crest, z = -5..10)
  part('torso', 'pelvis', [0, 9, -5], [-11, 3, -10], [11, 16, 12], (draw) => {
    plugTorso.draw(draw.loft, PAL.terracotta);
    draw.loft(BODY_PROFILE, -5, 10, lizardScaleShade);
    const tZ0 = Math.min(-5, plugTorso.from ?? -5);
    const [tCy, tRx, tRy] = BODY_PROFILE(tZ0);
    for (const [dz, sc] of [[1, 0.85], [2, 0.64], [3, 0.38]]) {
      draw.loft(() => [tCy, tRx * sc, tRy * sc], tZ0 - dz, tZ0 - dz, lizardScaleShade);
    }
    // Subtle serrated dorsal crest spines along mid-back
    for (let z = -4; z <= 9; z += 2) {
      const [cy, , ry] = BODY_PROFILE(z);
      draw.point(0, Math.round(cy + ry + 1), z, z % 4 === 0 ? PAL.crestTip : PAL.canyonBand);
    }
  });

  // 3. NECK_0 (raised basking neck + vibrant pleated amber-orange throat dewlap folds!)
  part('neck_0', 'torso', [0, 10, 10], [-8, 4, 8], [8, 17, 19], (draw) => {
    plugNeck0.draw(draw.loft, PAL.terracotta);
    draw.loft(BODY_PROFILE, 10, 17, lizardScaleShade);
    // Vibrant pleated amber-orange & saffron-gold throat dewlap hanging beneath neck
    for (let z = 11; z <= 17; z++) {
      const depth = z >= 13 && z <= 16 ? 4 : 3;
      const isFold = z % 2 === 0;
      for (let dy = 0; dy <= depth; dy++) {
        const y = Math.round(8.2 - dy);
        const halfW = Math.max(1, 3 - Math.floor(dy * 0.6));
        for (let x = -halfW; x <= halfW; x++) {
          const col = dy >= depth - 1
            ? PAL.dewlapGold
            : isFold
              ? PAL.dewlapFold
              : PAL.dewlapOrange;
          draw.point(x, y, z, col);
        }
      }
    }
  });

  // 4. HEAD (triangular agamid skull, supraorbital brow ridges, golden eyes, interior-only oral cavity)
  part('head', 'neck_0', [0, 13, 17], [-8, 8, 12], [8, 19, 30], (draw) => {
    plugHead.draw(draw.loft, PAL.terracotta);
    const hZ0 = Math.min(17, plugHead.from ?? 17);
    const [hCy, hRx, hRy] = BODY_PROFILE(hZ0);
    for (const [dz, sc] of [[1, 0.85], [2, 0.64], [3, 0.38]]) {
      draw.loft(() => [hCy, hRx * sc, hRy * sc], hZ0 - dz, hZ0 - dz, () => PAL.terracotta);
    }
    draw.loft(BODY_PROFILE, 17, 29, (x, y, z, v) => {
      if (z >= 23 && y < 12) return null;
      if (z >= 24 && z <= 25 && x === 0 && y < 15) return null;
      if (z >= 24 && z <= 25 && y >= 14 && y <= 15 && Math.abs(x) >= 4) return null;
      return lizardScaleShade(x, y, z, v);
    });
    // Strictly enclosed interior throat bulkhead (z = 20..21, x = -2..2, y = 10..14)
    for (let z = 20; z <= 21; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 10; y <= 14; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 9, z, PAL.bellySand);
      }
      for (const sx of [-3, 3]) {
        for (let y = 10; y <= 14; y++) draw.point(sx, y, z, lizardScaleShade(sx, y, z, 0));
      }
    }
    // Interior-only vaulted palate at centerline (z = 24..25), fully capped by exterior scales
    for (let z = 24; z <= 25; z++) {
      draw.point(0, 15, z, PAL.palate);
      draw.point(0, 16, z, lizardScaleShade(0, 16, z, 0.7));
    }

    // Exact lodStep=2 mirror-symmetric bold dark obsidian eyes (lo[0]=-8 even:
    //   [-6,-5](-5) <-> [4,5](+5)) visible straight-on in +Z, FRONT 3/4, and SIDE (+X).
    eyeBox(-6, 16, 20, -5, 17, 23, PAL.canyonBand, 'eyelid_skin');
    eyeBox(4, 16, 20, 5, 17, 23, PAL.canyonBand, 'eyelid_skin');
    eyeBox(-6, 13, 20, -5, 13, 23, PAL.scaleDark, 'eyelid_skin');
    eyeBox(4, 13, 20, 5, 13, 23, PAL.scaleDark, 'eyelid_skin');
    // Clear occluding brow/cheek voxels immediately in front (+Z) so eyes read cleanly straight-on
    for (const x of [-6, -5, 4, 5]) {
      for (let y = 14; y <= 15; y += 1) {
        for (let z = 24; z <= 25; z += 1) {
          eyeBox(x, y, z, x, y, z, null);
        }
      }
    }
    // Bold uniform high-contrast dark obsidian 2x2x2 eye_cornea bins (zero competing pupil/glint noise)
    eyeBox(-6, 14, 22, -5, 15, 23, 0x151210, 'eye_cornea');
    eyeBox(4, 14, 22, 5, 15, 23, 0x151210, 'eye_cornea');
    for (const s of [-1, 1]) {
      draw.rod([[s * 3.8, 16.5, 19.5, 1.3], [s * 4.4, 16.4, 22.8, 1.1]], PAL.canyonBand);
      // Tiny recessed nostrils near snout tip
      draw.point(s * 2, 13, 27, PAL.scaleDark);
    }
  });

  // 5. JAW (articulated lizard lower jaw + interior-only tongue + anterior dewlap trim)
  part('jaw', 'head', [0, 12, 20], [-5, 7, 18], [5, 14, 29], (draw) => {
    draw.loft(BODY_PROFILE, 19, 28, (x, y, z, v) => {
      if (y > 11) return null;
      if (z >= 24 && z <= 25 && Math.abs(x) <= 1 && y > 10) return null;
      return lizardScaleShade(x, y, z, v);
    });
    for (let z = 24; z <= 25; z++) {
      for (const sx of [-2, 2]) draw.point(sx, 12, z, lizardScaleShade(sx, 12, z, 0));
      draw.point(0, 9, z, PAL.bellySand);
      draw.point(0, 10, z, PAL.tongue);
      for (const sx of [-1, 1]) draw.point(sx, 10, z, lizardScaleShade(sx, 10, z, -0.5));
    }
    // Anterior amber-orange throat-fold accent under chin
    draw.rod([[0, 9.2, 20.5, 2.0], [0, 9.6, 23.5, 1.4]], PAL.dewlapOrange);
  });

  // 6. MULTI-SEGMENT BANDED WHIP TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 7, -16], [-6, 3, -29], [6, 12, -14], (draw) => {
    plugTail0.draw(draw.loft, PAL.terracotta);
    draw.loft(TAIL_PROFILE, -27, -16, tailScaleShade);
  });
  part('tail_1', 'tail_0', [0, 6, -27], [-5, 2, -40], [5, 10, -25], (draw) => {
    plugTail1.draw(draw.loft, PAL.canyonBand);
    draw.loft(TAIL_PROFILE, -38, -27, tailScaleShade);
  });
  part('tail_2', 'tail_1', [0, 5, -38], [-4, 2, -51], [4, 8, -36], (draw) => {
    plugTail2.draw(draw.loft, PAL.terracotta);
    draw.loft(TAIL_PROFILE, -50, -38, tailScaleShade);
  });

  // 7. FOUR SPRAWLED REPTILIAN LIMBS WITH CLAWED TOES FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const hipX = s * (front ? 7 : 7);
      const hipZ = front ? 7 : -10;
      const elbowX = s * (front ? 12 : 13);
      const elbowZ = front ? 6 : -12;

      const rootX = s * 3;
      part(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [hipX, 8, hipZ], [Math.min(rootX, hipX, elbowX) - 3, 4, hipZ - 5], [Math.max(rootX, hipX, elbowX) + 3, 13, hipZ + 5], (draw) => {
        draw.rod(
          [
            [rootX, 8.5, hipZ, 2.7],
            [hipX, 8.2, hipZ, 2.5],
            [(hipX + elbowX) * 0.5, 7.4, (hipZ + elbowZ) * 0.5, 2.2],
            [elbowX, 6.2, elbowZ, 2.0],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.65 ? PAL.canyonBand : PAL.terracotta),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [elbowX, 6, elbowZ], [elbowX - 4, 1, elbowZ - 4], [elbowX + 4, 8, elbowZ + 6], (draw) => {
        draw.rod(
          [
            [elbowX, 6.2, elbowZ, 1.9],
            [elbowX + s * 0.8, 3.8, elbowZ + 1.2, 1.6],
            [elbowX + s * 1.2, 2.0, elbowZ + 2.2, 1.5],
          ],
          PAL.sandstone,
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [elbowX + s, 2, elbowZ + 2], [elbowX - 4, 0, elbowZ - 1], [elbowX + 6, 4, elbowZ + 8], (draw) => {
        const fx = elbowX + s * 1.2;
        const fz = elbowZ + 2.2;
        fillBox(draw, fx - 1, 0, fz - 1, fx + 1, 2, fz + 2, PAL.sandstone);
        // Splayed clawed reptilian toes grounded flush at y = 0
        for (const [dx, dz] of [[-2.0, 3.2], [0.0, 4.2], [2.0, 3.4]]) {
          draw.rod([[fx, 0.9, fz + 1.0, 0.75], [fx + dx, 0.7, fz + 1.0 + dz, 0.65]], PAL.terracotta);
          draw.point(Math.round(fx + dx), 0, Math.round(fz + 1.0 + dz), PAL.clawDark);
        }
      });
    }
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  handle.nightEyeStyle = EYE_PROFILE.nightEyeStyle;
  return handle;
}

export function buildVisual(ctx = {}) {
  const handle = buildRedrockSunLizardRig(ASSET_ID, ctx);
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
  handle.nightEyeStyle = EYE_PROFILE.nightEyeStyle;
  return handle;
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const LIZARD_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '红岩晒阳岩蜥',
  nameEn: 'Red-Sandstone Basking Rock Lizard',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildRedrockSunLizardRig(ASSET_ID, {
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

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.03745,
        0.0075,
        0.02255
      ],
      "max": [
        -0.02995,
        0.0225,
        0.04505
      ]
    },
    "center": [
      -0.0337,
      0.015,
      0.0338
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "VerticalSlit",
    "irisHex": 14458916,
    "eyelidHex": 8144424,
    "nocturnal": true,
    "nearLodMode": "option_2_recessed_cornea",
    "farLodMode": "option_1_baked_emissive",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff4d2",
      "maxPupilFillRatio": 0.62
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03755,
        0.0075,
        0.02255
      ],
      "max": [
        0.04505,
        0.0225,
        0.04505
      ]
    },
    "center": [
      0.0413,
      0.015,
      0.0338
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "VerticalSlit",
    "irisHex": 14458916,
    "eyelidHex": 8144424,
    "nocturnal": true,
    "nearLodMode": "option_2_recessed_cornea",
    "farLodMode": "option_1_baked_emissive",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff4d2",
      "maxPupilFillRatio": 0.62
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '红岩晒阳岩蜥',
  nameEn: 'Red-Sandstone Basking Rock Lizard',
  lore: '正午伏在滚烫红砂岩板上昂首晒太阳的粗鳞岩蜥，喉部具橙黄皱褶，遇人靠近便摆动长尾闪电般钻入石缝。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'neutral_clockwork_relic_expedition',
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'alpine_arid_nocturnal', 'rock_lizard']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 60,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'plaster', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    habitatMedium: 'terrestrial',
    dietType: 'insectivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'redrock_sun_lizard',
    animateStates: AVAILABLE_ACTIONS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    nightEyeStyle: EYE_PROFILE.nightEyeStyle,
  }),
  eyeProfile: EYE_PROFILE,
  nightEyeStyle: EYE_PROFILE.nightEyeStyle,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: LIZARD_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
