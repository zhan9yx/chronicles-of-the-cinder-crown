/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_stream_red_koi.js
 * S5 Phase 2 (Wave P2F23 / Seat neon02) standalone V3.2 ambient fauna module:
 * `c10_amb_stream_red_koi` (pack_c10_ambient_wildlife_and_critters).
 *
 * Clear-stream red koi (Kohaku freshwater carp) V3.2 sculpt:
 * - Streamlined fusiform freshwater koi body with bold Kohaku red-and-white
 *   (vermilion Hi patches over silky pearl-white scales) dorsal markings.
 * - Articulated foraging mouth via `oralSculpt` (`oral: mouth.meta`) paired with
 *   upturned twin koi barbels at the snout corners and amber-gold eyes.
 * - Continuous multi-segment flexible spine (`spine_0..spine_3` + `tail_0..tail_2`)
 *   with seamless `loftSocketPlug` overlaps, paired pectoral fins (`fin_L`, `fin_R`),
 *   paired ventral pelvic fins (`pelvic_L`, `pelvic_R`), flowing dorsal fin (`dorsal_fin`),
 *   ventral anal fin, and wide fan-shaped caudal tail fin (`tail_2`).
 * - Calibrated `JointConstraints`, `motionFit`, dual LOD (`LOD0` / `LOD1`), and
 *   fluid aquatic `idle`, `swim`, `dash`, `run`, `surface`, `dive`, and `attack` actions.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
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

export const ITEM_ID = 'c10_amb_stream_red_koi';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE_M = 0.006;

const RIG_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack',
  'special',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  ...RIG_ACTIONS,
  'dash',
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
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const motionProfile = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'gel',
  bendSign: 1,
  idle: 'coil',
  tailLag: 0.88,
  strideHz: 1.85,
  sway: 0.15,
  bob: 0.016,
  jawOpen: 0.36,
  curiosity: 0.14,
  availableActions: RIG_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -13 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const KOI_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.20, 0.20], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.28 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.32, 0.32], rz: [-0.12, 0.12], bend: 0.34 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.20, 0.20], ry: [-0.38, 0.38], rz: [-0.14, 0.14], bend: 0.40 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.22], ry: [-0.44, 0.44], rz: [-0.16, 0.16], bend: 0.46 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.50 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.54, 0.54], rz: [-0.20, 0.20], bend: 0.56 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.60, 0.60], rz: [-0.22, 0.22], bend: 0.62 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.45, 0.45], ry: [-0.50, 0.50], rz: [-0.55, 0.55] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.45, 0.45], ry: [-0.50, 0.50], rz: [-0.55, 0.55] }),
  pelvic_L: jointLimits('pelvic_L', false, { rx: [-0.32, 0.32], ry: [-0.35, 0.35], rz: [-0.35, 0.35] }),
  pelvic_R: jointLimits('pelvic_R', false, { rx: [-0.32, 0.32], ry: [-0.35, 0.35], rz: [-0.35, 0.35] }),
  dorsal_fin: jointLimits('dorsal_fin', false, { rx: [-0.12, 0.12], ry: [-0.25, 0.25], rz: [-0.22, 0.22] }),
});

const PALETTE = Object.freeze({
  pearlWhite: 0xfbf9f4,
  creamWhite: 0xeeeae0,
  bellySilver: 0xe3dfd6,
  koiRedBright: 0xeb4428,
  koiRedMain: 0xd62e1e,
  koiRedDeep: 0xb02016,
  scaleGold: 0xf2bf8c,
  gillPlate: 0xe2dcd2,
  gillCleft: 0x69342c,
  barbelCoral: 0xe0785a,
  barbelTip: 0xf2b59c,
  finSilky: 0xf7f4ec,
  finMembrane: 0xe8e0d2,
  finRayCoral: 0xe86b4a,
  finRayRed: 0xd43b24,
  eyeGold: 0xe5b842,
  eyePupil: 0x141416,
  eyeGlint: 0xfafaf8,
  gum: 0xd4857c,
  palate: 0xb8665e,
  tongue: 0xe39c94,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Fusiform Kohaku koi body profile: slender caudal peduncle (-34) to rounded snout (+32).
const koiProfile = axialProfile([
  [-36, 12.0, 1.0, 1.4],
  [-31, 12.0, 1.4, 2.0],
  [-25, 12.0, 2.2, 3.0],
  [-18, 12.2, 3.4, 4.4],
  [-10, 12.6, 4.8, 5.8],
  [-2, 13.0, 5.8, 6.8],
  [6, 13.2, 6.4, 7.2],
  [14, 13.0, 6.2, 6.6],
  [20, 12.6, 5.2, 5.4],
  [26, 12.0, 3.8, 4.0],
  [30, 11.6, 2.5, 2.6],
  [32, 11.4, 1.6, 1.7],
]);

function isKohakuRedPatch(x, y, z, ny) {
  if (ny < -0.22) return false;
  // 1. Classic Tancho / Maruten crimson blaze on crown/forehead
  const crownDist = Math.hypot((z - 25.5) * 0.85, x * 1.15);
  if (z >= 21 && z <= 30 && ny > 0.10 && crownDist < 3.8) return true;

  // 2. Bold anterior dorsal saddle wrapping asymmetrically down upper flanks
  const saddle1Center = 10.5 + (x > 0 ? 1.0 : -0.6);
  const saddle1 = Math.hypot((z - saddle1Center) * 0.72, (x * 0.82)) < 5.6;
  if (z >= 4 && z <= 16 && ny > -0.10 && saddle1) return true;

  // 3. Second mid-rear crimson koi saddle
  const saddle2Center = -7.5 + (x < 0 ? 0.8 : -0.8);
  const saddle2 = Math.hypot((z - saddle2Center) * 0.76, (x * 0.88)) < 5.2;
  if (z >= -14 && z <= -2 && ny > -0.14 && saddle2) return true;

  // 4. Small vermilion accent near caudal peduncle
  if (z >= -24 && z <= -19 && ny > 0.05 && Math.abs(x) <= 2.4) return true;

  return false;
}

function shadeKoiBody(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 7, y + 17, z + 29);
  // Subtle gill operculum line
  if (z >= 16 && z <= 19 && Math.abs(nx) > 0.72 && ny < 0.35) {
    return z === 16 ? PALETTE.gillCleft : PALETTE.gillPlate;
  }
  // Ventral silvery-cream belly
  if (ny < -0.45) {
    return n > 0.55 ? PALETTE.bellySilver : PALETTE.creamWhite;
  }
  // Bold Kohaku vermilion-red patches
  if (isKohakuRedPatch(x, y, z, ny)) {
    if (ny > 0.50) return PALETTE.koiRedBright;
    return n > 0.60 ? PALETTE.koiRedDeep : PALETTE.koiRedMain;
  }
  // Subtle golden scale shimmer along lateral line
  if (Math.abs(ny) < 0.12 && Math.abs(nx) > 0.75 && (z + y) % 4 === 0) {
    return PALETTE.scaleGold;
  }
  return n > 0.50 ? PALETTE.pearlWhite : PALETTE.creamWhite;
}

function resolveActionName(action) {
  if (action === 'dash') return 'run';
  return action;
}

export function buildVisual(ctx = {}) {
  const hinge = [0, 11, 22];
  const mouth = oralSculpt(koiProfile, {
    hinge,
    lip: (z) => 10.6 + 0.05 * (z - 23),
    tip: 31,
    baleen: false,
    skin: shadeKoiBody,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  // Seamless socket plugs across all continuous spine & tail joints
  const plugHead = loftSocketPlug(koiProfile, 16, -1, 0.34, 3);
  const plugS1 = loftSocketPlug(koiProfile, 6, 1, 0.36, 3);
  const plugS2 = loftSocketPlug(koiProfile, -2, 1, 0.38, 3);
  const plugS3 = loftSocketPlug(koiProfile, -10, 1, 0.40, 3);
  const plugT0 = loftSocketPlug(koiProfile, -18, 1, 0.42, 3);
  const plugT1 = loftSocketPlug(koiProfile, -25, 1, 0.42, 3);
  const plugT2 = loftSocketPlug(koiProfile, -31, 1, 0.44, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    oral: { ...mouth.meta, back: 24, tip: 31 },
    limits: KOI_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions: RIG_ACTIONS,
    lodStep: 2,
  });

  const _koiPal = [
    0xfbf9f4, 'scale', 0xeeeae0, 'scale', 0xe3dfd6, 'scale',
    0xeb4428, 'scale', 0xd62e1e, 'scale', 0xb02016, 'scale', 0xf2bf8c, 'scale',
    0xe2dcd2, 'scale', 0xf7f4ec, 'scale', 0xe8e0d2, 'scale', 0xe86b4a, 'scale', 0xd43b24, 'scale',
    0x69342c, 'skin_living', 0xe0785a, 'skin_living', 0xf2b59c, 'skin_living',
    0xd4857c, 'skin_living', 0xb8665e, 'skin_living', 0xe39c94, 'skin_living',
  ];
  _w13WrapBones(
    model,
    () => 'scale',
    (n, r, g, b) => {
      const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
      const m = _i6w13SemPick(rgb, _koiPal, 'scale');
      if (m === 'skin_living' && !/head|jaw|barbel|whisker|gill/i.test(n)) return 'scale';
      return m;
    },
  );

  const { part, eyeBox } = createEyeSculptor(model);

  // 1. SPINE_0 (anterior trunk behind operculum, z = 6..16)
  part('spine_0', 'root', [0, 13, 11], [-8, 4, 0], [8, 22, 22], (draw) => {
    draw.loft(koiProfile, 6, 16, shadeKoiBody, { capStart: true, capEnd: true });
  });

  // 2. HEAD (operculum, amber-gold eyes, Kohaku crown blaze, upturned barbels, upper snout)
  part('head', 'spine_0', [0, 13, 16], [-8, 5, 10], [8, 21, 35], (draw) => {
    const roofAt = (x) => (x === 0 ? 14 : Math.abs(x) === 1 ? 12 : 11);
    const inRoofCut = (x, y, z) => z >= 26 && z <= 28 && Math.abs(x) <= 2 && y < roofAt(x);
    plugHead.draw(draw.loft, PALETTE.creamWhite);
    draw.rod([[0, 13, 16, 4.6], [0, 13, 11, 4.2]], PALETTE.creamWhite);
    draw.loft(koiProfile, 16, 32, (x, y, z, v, u, d) => {
      if (inRoofCut(x, y, z)) return null;
      const c = mouth.upper(x, y, z, v, u, d);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PALETTE.palate || c === PALETTE.gum) {
        return shadeKoiBody(x, y, z, v, u);
      }
      return c;
    });

    // Stylized RPG amber-gold koi eyes (`eye_cornea`: LOD0 Option 2 / LOD1 Option 1) with orbital scale lids (`eyelid_skin`)
    for (const s of [-1, 1]) {
      eyeBox(s * 4, 15, 23, s * 5, 16, 26, PALETTE.creamWhite, 'eyelid_skin');
      eyeBox(s * 4, 11, 23, s * 5, 11, 26, PALETTE.creamWhite, 'eyelid_skin');
      eyeBox(s * 4, 12, 24, s * 5, 14, 25, (x, y, z) => {
        const isOuter = Math.abs(x) === 5;
        if (!isOuter) return 0xe4ded3;
        if ((ctx?.lod ?? 0) >= 1) return y === 13 && z === 24 ? PALETTE.eyePupil : PALETTE.eyeGold;
        if (y === 14 && z === 25) return PALETTE.eyeGlint;
        if (y === 13 && z === 24) return 0x131720;
        if (y === 12 && z === 24) return PALETTE.eyeGold;
        if (y === 14 && z === 24) return PALETTE.eyeGold;
        return 0xe4ded3;
      }, 'eye_cornea');

      // Twin slightly upturned koi barbels (微翘吻须) at snout corners
      draw.rod(
        [
          [s * 2.4, 10.6, 28.8, 0.75],
          [s * 3.8, 10.2, 30.8, 0.65],
          [s * 5.0, 10.8, 32.4, 0.55],
          [s * 5.6, 11.4, 33.4, 0.45],
        ],
        PALETTE.barbelCoral,
      );
      draw.point(s * 6, 12, 34, PALETTE.barbelTip);
    }
    // Interior-only sealed throat bulkhead (z = 22) + enclosed vaulted palate inside koi oral cavity
    for (let x = -2; x <= 2; x++) {
      for (let y = 9; y <= 13; y++) draw.point(x, y, 22, mouth.meta.throat);
      draw.point(x, 8, 22, PALETTE.bellySilver);
    }
    for (const s of [-1, 1]) {
      for (let y = 9; y <= 13; y++) draw.point(s * 3, y, 22, shadeKoiBody(s * 3, y, 22, 0, s));
    }
    for (let z = 26; z <= 28; z++) {
      draw.point(0, 14, z, PALETTE.palate);
      draw.point(0, 15, z, shadeKoiBody(0, 15, z, 0.8, 0));
      for (const s of [-1, 1]) {
        for (let y = 12; y <= 14; y++) draw.point(s, y, z, shadeKoiBody(s, y, z, 0.3, s * 0.3));
        for (let y = 11; y <= 13; y++) draw.point(s * 2, y, z, shadeKoiBody(s * 2, y, z, 0.0, s * 0.6));
      }
    }
    draw.point(0, 14, 29, shadeKoiBody(0, 14, 29, 0.8, 0));
  });

  // 3. JAW (articulated lower koi lip/jaw via oralSculpt)
  part('jaw', 'head', hinge, [-4, 6, 22], [4, 14, 33], (draw) => {
    const troughAt = (x) => (Math.abs(x) === 2 ? 11 : 9);
    const inTroughCut = (x, y, z) => z >= 26 && z <= 28 && Math.abs(x) <= 2 && y > troughAt(x);
    for (let z = 22; z <= 24; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 10; y <= 12; y++) draw.point(x, y, z, PALETTE.creamWhite);
      }
    }
    draw.loft(koiProfile, 23, 31, (x, y, z, v, u, d) => {
      if (inTroughCut(x, y, z)) return null;
      const c = mouth.lower(x, y, z, v, u, d);
      if (c == null) return null;
      if (c === PALETTE.tongue || c === PALETTE.gum) {
        return shadeKoiBody(x, y, z, v, u);
      }
      return c;
    });
    for (let z = 26; z <= 28; z++) {
      draw.point(0, 8, z, PALETTE.bellySilver);
      draw.point(0, 9, z, PALETTE.tongue);
      for (const s of [-1, 1]) {
        draw.point(s, 8, z, PALETTE.bellySilver);
        draw.point(s, 9, z, PALETTE.creamWhite);
        for (let y = 9; y <= 11; y++) draw.point(s * 2, y, z, PALETTE.creamWhite);
      }
    }
    draw.point(0, 9, 29, PALETTE.bellySilver);
    draw.point(0, 9, 30, PALETTE.creamWhite);
  });

  // 4-5. PAIRED PECTORAL FINS (`fin_L`, `fin_R`) — broad silky fan fins
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -15 : 4;
    const xHi = s < 0 ? -4 : 15;
    part(`fin_${tag}`, 'spine_0', [s * 5, 8, 13], [xLo, 3, 2], [xHi, 12, 16], (draw) => {
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = s * (5 + i);
        const y = Math.round(8.2 - t * 3.0);
        const zLead = Math.round(13.5 - t * 3.0);
        const chord = Math.max(2, Math.round(5.5 - Math.abs(t - 0.45) * 4.5));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const col = dz === 0
            ? PALETTE.finRayCoral
            : dz === chord
              ? PALETTE.finSilky
              : (i + dz) % 2 === 0
                ? PALETTE.finSilky
                : PALETTE.finMembrane;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 6. SPINE_1 (anterior mid-body, z = -2..6)
  part('spine_1', 'spine_0', [0, 13, 6], [-8, 4, -4], [8, 22, 13], (draw) => {
    plugS1.draw(draw.loft, PALETTE.creamWhite);
    draw.loft(koiProfile, -2, 6, shadeKoiBody);
  });

  // 7. DORSAL FIN (`dorsal_fin`, flowing translucent crest parented to `spine_1`)
  part('dorsal_fin', 'spine_1', [0, 20, 4], [-2, 17, -14], [2, 29, 7], (draw) => {
    for (let z = -12; z <= 5; z++) {
      const t = (5 - z) / 17;
      const height = Math.round(3 + Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.82) * 5.2);
      const [cy, , ry] = koiProfile(z);
      const baseY = Math.floor(cy + ry) - 1;
      for (let dy = 0; dy <= height; dy++) {
        const isLead = z === 5;
        const isTip = dy === height;
        const isRay = Math.abs(z) % 2 === 0;
        const col = isLead
          ? PALETTE.finRayRed
          : isTip
            ? PALETTE.finSilky
            : isRay
              ? PALETTE.finRayCoral
              : PALETTE.finMembrane;
        draw.point(0, baseY + dy, z, col);
      }
    }
  });

  // 8-9. PAIRED VENTRAL PELVIC FINS (`pelvic_L`, `pelvic_R`) touching y = 0 for clean grounding
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -9 : 1;
    const xHi = s < 0 ? -1 : 9;
    part(`pelvic_${tag}`, 'spine_1', [s * 3, 6, 1], [xLo, 0, -9], [xHi, 11, 3], (draw) => {
      draw.rod([[s * 1.5, 9.8, 1.5, 1.9], [s * 3.0, 5.4, 1.0, 1.5]], PALETTE.creamWhite);
      for (let i = 0; i <= 5; i++) {
        const t = i / 5;
        const x = s * Math.round(2.5 + t * 4.5);
        const y = Math.max(0, Math.round(5.4 - t * 5.4));
        const chord = Math.max(2, Math.round(5.0 - t * 1.8));
        for (let dz = 0; dz <= chord; dz++) {
          const z = 1 - Math.round(t * 2.5) - dz;
          const col = dz === 0
            ? PALETTE.finRayCoral
            : dz === chord
              ? PALETTE.finSilky
              : PALETTE.finMembrane;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 10. SPINE_2 (mid-posterior body, z = -10..-2)
  part('spine_2', 'spine_1', [0, 13, -2], [-7, 4, -12], [7, 21, 5], (draw) => {
    plugS2.draw(draw.loft, PALETTE.creamWhite);
    draw.loft(koiProfile, -10, -2, shadeKoiBody);
  });

  // 11. SPINE_3 (posterior body + silky ventral anal fin, z = -18..-10)
  part('spine_3', 'spine_2', [0, 12, -10], [-6, 1, -20], [6, 20, -4], (draw) => {
    plugS3.draw(draw.loft, PALETTE.creamWhite);
    draw.loft(koiProfile, -18, -10, shadeKoiBody);
    // Flowing ventral anal fin
    for (let z = -18; z <= -11; z++) {
      const t = (-11 - z) / 7;
      const h = Math.round(2.5 + Math.sin(t * Math.PI * 0.85) * 3.2);
      const [cy, , ry] = koiProfile(z);
      const botY = Math.ceil(cy - ry);
      for (let dy = 0; dy <= h; dy++) {
        const y = Math.max(1, botY - dy);
        const col = z === -11
          ? PALETTE.finRayCoral
          : dy === h
            ? PALETTE.finSilky
            : PALETTE.finMembrane;
        draw.point(0, y, z, col);
      }
    }
  });

  // 12. TAIL_0 (anterior caudal peduncle, z = -25..-18)
  part('tail_0', 'spine_3', [0, 12, -18], [-5, 6, -27], [5, 19, -12], (draw) => {
    plugT0.draw(draw.loft, PALETTE.creamWhite);
    draw.loft(koiProfile, -25, -18, shadeKoiBody);
  });

  // 13. TAIL_1 (slender caudal peduncle base, z = -31..-25)
  part('tail_1', 'tail_0', [0, 12, -25], [-4, 7, -33], [4, 17, -19], (draw) => {
    plugT1.draw(draw.loft, PALETTE.creamWhite);
    draw.loft(koiProfile, -31, -25, shadeKoiBody);
  });

  // 14. TAIL_2 (wide flowing fan-shaped koi caudal tail fin, z = -44..-31)
  part('tail_2', 'tail_1', [0, 12, -31], [-4, 0, -46], [4, 24, -25], (draw) => {
    plugT2.draw(draw.loft, PALETTE.creamWhite);
    draw.loft(koiProfile, -35, -31, shadeKoiBody);

    for (let z = -44; z <= -31; z++) {
      const t = (-31 - z) / 13;
      const halfY = Math.round(2.2 + t * 9.5);
      for (let dy = -halfY; dy <= halfY; dy++) {
        const ay = Math.abs(dy) / Math.max(1, halfY);
        // Gentle graceful koi tail notch in center
        if (z < -44 + 3.2 * (1 - ay)) continue;
        const y = 12 + dy;
        if (y < 0) continue;
        const isEdge = Math.abs(dy) >= halfY - 1;
        const isRay = Math.abs(dy) % 2 === 0;
        const col = isEdge
          ? PALETTE.finRayRed
          : t > 0.72
            ? PALETTE.finSilky
            : isRay
              ? PALETTE.finRayCoral
              : PALETTE.finMembrane;
        draw.point(0, y, z, col);
      }
    }
  });

  const handle = model.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec) => {
    const res = baseAnimate(timeSec, resolveActionName(action), dtSec);
    if (String(action || '').toLowerCase().startsWith('attack')) {
      for (const j of Object.values(handle.joints || {})) {
        if (j && j.pivotLocal && (j.name === 'spine_0' || j.name === 'pelvis' || j.name === 'torso' || j.name === 'body')) {
          const dy = j.position.y - j.pivotLocal.y;
          if (dy < -0.028) j.position.y = j.pivotLocal.y - 0.028;
        }
      }
    }
    return res;
  };
  if (typeof handle.bindMotion === 'function') {
    const baseBind = handle.bindMotion.bind(handle);
    handle.bindMotion = (opts = {}) => {
      const ctrl = baseBind(opts);
      if (ctrl && typeof ctrl.setAction === 'function') {
        const baseSet = ctrl.setAction.bind(ctrl);
        ctrl.setAction = (action, ...rest) => baseSet(resolveActionName(action), ...rest);
      }
      return ctrl;
    };
  }
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (handle.object3D?.userData) {
    handle.object3D.userData.expressionSpec = EXPRESSION_SPEC;
    handle.object3D.userData.speciesTaxonomy = SPECIES_TAXONOMY;
  }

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

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.09, y: 0, z: -0.27 }),
  max: Object.freeze({ x: 0.09, y: 0.17, z: 0.21 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.09,
  height: 0.42,
  center: Object.freeze({ x: 0, y: 0.085, z: -0.02 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '溪水红锦鲤',
    nameEn: 'Clear-Stream Red Koi Shoal',
    lore: '聚游于庭院活水池与清澈石涧水草间的红白花鲤，绯红斑纹点缀珠白鳞甲，吻角微翘双须，舒展宽大扇尾在碧波间轻盈摆尾穿行。',
    icon: `icon_${ITEM_ID}`,
    tags: [
      'fauna',
      'small_fauna',
      'amphibious',
      'aquatic',
      'fish',
      'c10_ambient_wildlife',
      'plaza_coast_wetland',
      'red_koi',
    ],
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'small_fauna',
    bodySizeM: 0.39,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ID = ITEM_ID;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'aquatic_swimmer',
  archetype: 'aquatic_swimmer',
  intelligenceTier: 'Instinct',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.006,
  speciesRigTarget: 'aquatic_koi',
  speciesClade: 'aquatic_swimmer',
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
        -0.03,
        -0.006,
        0.048
      ],
      "max": [
        -0.018,
        0.012,
        0.06
      ]
    },
    "center": [
      -0.024,
      0.003,
      0.054
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": 14195752,
    "eyelidHex": 15656664,
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.024,
        -0.006,
        0.048
      ],
      "max": [
        0.036,
        0.012,
        0.06
      ]
    },
    "center": [
      0.03,
      0.003,
      0.054
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": 14195752,
    "eyelidHex": 15656664,
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.ambient.${ITEM_ID}.name`,
  i18nLoreKey: `pack.ambient.${ITEM_ID}.lore`,
  name: '溪水红锦鲤',
  nameEn: 'Clear-Stream Red Koi Shoal',
  lore: '聚游于庭院活水池与清澈石涧水草间的红白花鲤，绯红斑纹点缀珠白鳞甲，吻角微翘双须，舒展宽大扇尾在碧波间轻盈摆尾穿行。',
  category: 'fauna',
  subCategory: 'ambient_aquatic',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'small_fauna',
    'amphibious',
    'aquatic',
    'fish',
    'c10_ambient_wildlife',
    'plaza_coast_wetland',
    'red_koi',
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
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'small_fauna',
    bodySizeM: 0.39,
    withersHeightM: 0.16,
    shoulderHeightM: 0.16,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
    speciesTaxonomy: SPECIES_TAXONOMY,
    expressionSpec: EXPRESSION_SPEC,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  createInstance,
  buildVisual,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}

function _i6w13SemPick(rgb, pal, fallback) {
  const r = (rgb >>> 16) & 255, g = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback, bestD = 1e12;
  for (let i = 0; i < pal.length; i += 2) {
    const h = pal[i];
    const dr = r - ((h >>> 16) & 255);
    const dg = g - ((h >>> 8) & 255);
    const db = b - (h & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = pal[i + 1]; }
  }
  return best;
}
