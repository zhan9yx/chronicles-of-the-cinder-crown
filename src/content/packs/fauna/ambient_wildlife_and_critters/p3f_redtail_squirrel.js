/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_redtail_squirrel.js
 * Session 5 Phase 3 (Wave P3F07 / Seat neon04) standalone Creature V3.2 module:
 * `c10_amb_redtail_squirrel` (pack_c10_ambient_wildlife_and_critters).
 *
 * Red-Tailed Canopy Squirrel:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` agile arboreal rodent
 *   anatomy (rich russet-red dorsal coat, bright cream chest and belly, slender
 *   arched back, alert rounded head with cream eye-rings, prominent tufted
 *   ears `ear_L`/`ear_R`, and articulated `oralSculpt` jaw with rodent incisors).
 * - Dramatic 3-segment S-curved bushy autumn-red plume tail (`tail_0` ->
 *   `tail_1` -> `tail_2`) sweeping high over the rump.
 * - Agile 3-segment legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) with dextrous gripping forepaws and springy hind paws
 *   grounded flush at y = 0, `JointConstraints`, and `motionFit`
 *   (`preset: 'plantigrade'`, 4 paw contacts + `muzzle` anchor) so `graze`
 *   brings the snout low toward ground.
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

export const ASSET_ID = 'c10_amb_redtail_squirrel';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0065;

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
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  bendSign: -1,
  idle: 'graze',
  strideHz: 1.62,
  breathHz: 0.58,
  breath: 0.007,
  sway: 0.064,
  counter: 0.072,
  curiosity: 0.24,
  tailLag: 0.58,
  crestLag: 0.26,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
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

// Foot pivot sits at y = 3 voxels (0.0195m); dextrous paws rest flush at global y = 0.
// Head pivot sits at [0, 21, 16]; snout tip sits at [0, 14, 38] -> local [0, -7, 22] vox.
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
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 14 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const SQUIRREL_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.22], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 0.26 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.36], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.35, 0.40], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.30, 0.32], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.38 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.30, 0.32], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.38 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.30, 0.32], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.38 }),
  leg_FL_lower: Object.freeze({ rx: Object.freeze([-1.25, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
  leg_FR_lower: Object.freeze({ rx: Object.freeze([-1.25, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
  leg_BL_lower: Object.freeze({ rx: Object.freeze([0, 1.25]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
  leg_BR_lower: Object.freeze({ rx: Object.freeze([0, 1.25]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
});

const PALETTE = Object.freeze({
  coatMain: 0xb85d2e,
  coatBright: 0xcf5623,
  coatMid: 0xad552b,
  coatDark: 0x7d3a1c,
  coatDeep: 0x6b4129,
  bellyCream: 0xf2e3cf,
  tailHighlight: 0xe0966c,
  pawDark: 0x5c341d,
  claw: 0x241711,
  noseDark: 0x241711,
  eye: 0x1c1410,
  eyeGlint: 0xf7f1e6,
  earInner: 0xe0966c,
  incisor: 0xf2d18c,
  incisorTip: 0xfff4d6,
  gum: 0x8a4e52,
  palate: 0x6d3b3f,
  tongue: 0xa66066,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Lithe, arched arboreal squirrel trunk (springy hindquarters, narrow waist, warm cream underside).
const trunkProfile = axialProfile([
  [-20, 15.8, 3.6, 3.6],
  [-16, 17.4, 7.2, 6.8],
  [-11, 18.4, 8.8, 8.2],
  [-5, 18.2, 8.6, 8.0],
  [2, 17.8, 8.0, 7.6],
  [8, 18.2, 7.6, 7.4],
  [13, 18.8, 6.4, 6.4],
  [17, 19.6, 4.8, 5.0],
]);

// Agile squirrel neck curving gently upward into the alert head.
const neckProfile = axialProfile([
  [8, 18.4, 5.8, 5.8],
  [13, 19.8, 5.4, 5.4],
  [17, 21.2, 5.2, 5.2],
  [21, 22.0, 5.0, 5.0],
]);

// Compact rounded squirrel skull with cute short nose [0, 18.4, 30].
const headProfile = axialProfile([
  [10, 21.6, 4.8, 4.6],
  [14, 22.4, 6.4, 6.0],
  [18, 22.4, 7.0, 6.6],
  [22, 21.4, 6.0, 5.6],
  [25, 20.2, 4.6, 4.2],
  [28, 19.0, 3.0, 2.8],
  [30, 18.4, 2.0, 2.0],
]);

// Lower bushy tail base sweeping up-backward from the rump (-Z).
const tailBaseProfile = axialProfile([
  [-28, 23.0, 4.6, 4.6],
  [-25, 20.0, 4.4, 4.4],
  [-21, 17.6, 3.8, 3.8],
  [-17, 16.4, 3.4, 3.4],
  [-13, 16.6, 3.4, 3.4],
]);

function shadeBody(x, y, z, v, u) {
  // Bright cream chest and belly
  if (v < -0.26 && Math.abs(u) < 0.72) return PALETTE.bellyCream;
  // Rich dark mahogany dorsal stripe along spine
  if (v > 0.76 && Math.abs(u) < 0.24) return PALETTE.coatDark;
  const n = furHash(x + 5, y + 11, z + 19);
  if (v > 0.35 && n > 0.64) return PALETTE.coatBright;
  if (n < 0.28) return PALETTE.coatMid;
  if (n > 0.78) return PALETTE.coatDark;
  return PALETTE.coatMain;
}

function shadeHead(x, y, z, v, u) {
  if (z >= 28 && v > -0.20) return PALETTE.noseDark;
  if (v < -0.45 && Math.abs(u) < 0.52) return PALETTE.bellyCream;
  if (z >= 25 && v < 0.15) return PALETTE.tailHighlight;
  const n = furHash(x + 7, y + 13, z + 3);
  if (v > 0.45) return n > 0.55 ? PALETTE.coatBright : PALETTE.coatMain;
  return n < 0.35 ? PALETTE.coatMid : PALETTE.coatMain;
}

function shadeTailBase(x, y, z, v) {
  const n = furHash(x + 17, y + 23, z + 31);
  if (v > 0.50 && n > 0.45) return PALETTE.tailHighlight;
  if (v < -0.30) return PALETTE.coatDark;
  return n > 0.45 ? PALETTE.coatBright : PALETTE.coatMain;
}

function sculptSquirrelPaw(draw, cx, cz, isHind) {
  // Nimble gripping paw resting flush at y = 0
  draw.rod(
    [
      [cx, 4.4, cz, 1.9],
      [cx, 2.4, cz + 0.4, 1.7],
    ],
    PALETTE.coatDark,
  );
  const maxDz = isHind ? 3 : 2;
  for (let y = 0; y <= 1; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= maxDz; dz++) {
        if (Math.abs(dx) === 2 && (dz === -1 || dz === maxDz)) continue;
        draw.point(cx + dx, y, cz + dz, PALETTE.pawDark);
      }
    }
  }
  for (const dx of [-1, 0, 1]) {
    draw.point(cx + dx, 0, cz + maxDz + 1, PALETTE.claw);
  }
}

export function buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 20, 19],
    lip: (z) => Math.round(19.8 - Math.max(0, z - 19) * 0.10),
    tip: 29,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });
  const isOral = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: SQUIRREL_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  const { part, eyeBox } = createEyeSculptor(model);

  // 1. Pelvis / Springy Hindquarters (main translating root child)
  part('pelvis', 'root', [0, 16, -10], [-12, 7, -23], [12, 28, 4], (draw) => {
    draw.loft(trunkProfile, -20, 2, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.2, 15.2, -11.0, 4.2],
          [s * 6.8, 13.4, -11.0, 3.4],
        ],
        PALETTE.coatMain,
      );
    }
  });

  // 2. Torso / Lithe Ribcage & Cream Chest
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 16, -2], [-12, 7, -10], [12, 28, 19], (draw) => {
    draw.loft(trunkProfile, -2, 17, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.coatDark);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.8, 15.2, 9.0, 3.6],
          [s * 6.0, 13.4, 9.0, 3.0],
        ],
        PALETTE.coatMain,
      );
    }
  });

  // 3-5. Dramatic S-Curved Bushy Autumn-Red Plume Tail (`tail_0` -> `tail_1` -> `tail_2`)
  const tail0Plug = loftSocketPlug(tailBaseProfile, -19, 1, 0.38, 2);
  part('tail_0', 'pelvis', [0, 17, -19], [-7, 12, -31], [7, 29, -13], (draw) => {
    draw.loft(tailBaseProfile, -28, -18, shadeTailBase);
    tail0Plug.draw(draw.loft, PALETTE.coatDark);
  });

  // Middle S-curve plume rising high behind the back
  part('tail_1', 'tail_0', [0, 24, -27], [-8, 21, -34], [8, 43, -20], (draw) => {
    draw.rod(
      [
        [0, 23.0, -27.0, 4.8],
        [0, 28.5, -28.0, 5.8],
        [0, 34.5, -26.8, 6.2],
        [0, 39.8, -25.2, 5.6],
      ],
      PALETTE.coatBright,
    );
    // Warm fluffy highlight ridge along inner front edge of plume
    draw.rod(
      [
        [0, 27.5, -24.0, 2.8],
        [0, 33.5, -22.8, 3.2],
        [0, 38.5, -21.8, 2.8],
      ],
      PALETTE.tailHighlight,
    );
    // Deep mahogany underside accent
    draw.rod(
      [
        [0, 26.0, -30.5, 2.6],
        [0, 32.0, -30.6, 2.8],
      ],
      PALETTE.coatDark,
    );
  });

  // Upper S-curve plume arching gracefully backward-upward to fluffy tip
  part('tail_2', 'tail_1', [0, 39, -25], [-8, 36, -39], [8, 54, -21], (draw) => {
    draw.rod(
      [
        [0, 38.4, -25.2, 5.4],
        [0, 43.8, -26.8, 5.6],
        [0, 47.6, -30.8, 4.8],
        [0, 49.4, -35.2, 3.2],
      ],
      PALETTE.coatBright,
    );
    draw.rod(
      [
        [0, 44.5, -24.2, 2.8],
        [0, 48.6, -28.4, 2.8],
        [0, 50.6, -33.4, 2.2],
      ],
      PALETTE.tailHighlight,
    );
  });

  // 6. Agile Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 13, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 19, 13], [-8, 12, 8], [8, 28, 22], (draw) => {
    draw.loft(neckProfile, 12, 21, shadeBody);
    neck0Plug.draw(draw.loft, PALETTE.coatMain);
  });

  // 7. Head (compact rounded squirrel cranium, cream eye rings, glossy bead eyes, neat incisors)
  const headPlug = loftSocketPlug(headProfile, 16, -1, 0.44, 2);
  part('head', 'neck_0', [0, 21, 16], [-9, 14, 10], [9, 30, 32], (draw) => {
    headPlug.draw(draw.loft, PALETTE.coatMain);
    draw.loft(headProfile, 13, 30, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(19.8 - Math.max(0, z - 19) * 0.10);
      if (z >= 24 && z <= 27 && Math.abs(x) <= 2 && Math.abs(u) < 0.55) {
        const dome = (Math.abs(x) <= 1 && z >= 25 && z <= 26) ? 3 : 1;
        if (y < lipZ + dome) return null;
        if (y === lipZ + dome) return PALETTE.palate;
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 27)) return shadeHead(x, y, z, v, u);
      return c;
    });
    // Internal throat bulkhead strictly inside the skull behind the oral cavity (prevents see-through leaks)
    for (let z = 21; z <= 23; z++) {
      for (let y = 18; y <= 22; y++) {
        for (let x = -2; x <= 2; x++) {
          draw.point(x, y, z, mouth.meta.throat);
        }
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 16, z, PALETTE.bellyCream);
        draw.point(x, 17, z, PALETTE.bellyCream);
      }
      for (const sx of [-3, 3]) {
        for (let y = 16; y <= 21; y++) draw.point(sx, y, z, PALETTE.coatMid);
      }
    }

    // Neat tucked rodent incisors directly beneath nose button (no jagged spurs)
    draw.point(0, 19, 29, PALETTE.incisorTip);
    draw.point(-1, 19, 29, PALETTE.incisor);
    draw.point(1, 19, 29, PALETTE.incisor);

    for (const s of [-1, 1]) {
      // Option B recessed bead squirrel eyes strictly inside skull contour (zero protruding goggles)
      for (let z = 20; z <= 23; z++) {
        const [cy, rx, ry] = headProfile(z);
        for (let y = 21; y <= 24; y++) {
          for (let ax = 4; ax <= 6; ax++) {
            const x = s * ax;
            const ell = (x / rx) ** 2 + ((y - cy) / ry) ** 2;
            if (ell > 1.0) continue;
            const isCore = ax >= 4 && ax <= 5 && y >= 22 && y <= 23 && z >= 21 && z <= 22;
            if (isCore) {
              eyeBox(x, y, z, x, y, z, (y === 23 && z === 22 && ax === 5) ? PALETTE.eyeGlint : PALETTE.eye, 'eye_cornea');
            } else {
              eyeBox(x, y, z, x, y, z, PALETTE.coatDark, 'eyelid_skin');
            }
          }
        }
      }
    }
  });

  // 8. Articulated Lower Jaw with masked outer edge & compact solid chin for LOD1 safety
  part('jaw', 'head', [0, 20, 19], [-7, 14, 17], [7, 22, 31], (draw) => {
    draw.loft(headProfile, 19, 29, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(19.8 - Math.max(0, z - 19) * 0.10);
      if (y < lipZ && (Math.abs(u) >= 0.60 || z >= 28)) return shadeHead(x, y, z, v, u);
      if (z >= 24 && z <= 27 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1 && z >= 25 && z <= 26) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return PALETTE.tongue;
          return shadeHead(x, y, z, v, u);
        }
        if (Math.abs(x) === 2 && z >= 25 && z <= 26) {
          return y === lipZ - 1 ? PALETTE.gum : shadeHead(x, y, z, v, u);
        }
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 27)) return shadeHead(x, y, z, v, u);
      return c;
    });
    draw.rod([[-1.6, 17.0, 22.5, 1.3], [1.6, 17.0, 22.5, 1.3]], PALETTE.coatMid);
    for (let z = 25; z <= 26; z++) {
      const lipZ = Math.round(19.8 - Math.max(0, z - 19) * 0.10);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipZ - 3, z, PALETTE.tongue);
        draw.point(x, lipZ - 4, z, PALETTE.bellyCream);
      }
      for (const s of [-2, 2]) {
        draw.point(s, lipZ - 1, z, PALETTE.bellyCream);
        draw.point(s, lipZ - 2, z, PALETTE.bellyCream);
        draw.point(s, lipZ - 3, z, PALETTE.bellyCream);
      }
    }
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 16, 27, PALETTE.bellyCream);
    }
  });

  // 9 & 10. Prominent Pointed Tufted Squirrel Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -9 : 2;
    const xHi = s < 0 ? -2 : 9;
    part(name, 'head', [s * 4, 27, 16], [xLo, 24, 13], [xHi, 37, 20], (draw) => {
      draw.rod(
        [
          [s * 3.6, 26.2, 16.0, 1.9],
          [s * 4.8, 29.4, 16.0, 1.7],
          [s * 5.6, 32.2, 16.2, 1.2],
        ],
        PALETTE.coatMain,
      );
      draw.rod(
        [
          [s * 4.8, 29.0, 16.8, 1.0],
          [s * 5.4, 31.2, 16.8, 0.8],
        ],
        PALETTE.earInner,
      );
      // Signature dark mahogany red-squirrel ear tufts!
      draw.rod(
        [
          [s * 5.6, 32.4, 16.2, 1.0],
          [s * 6.0, 35.0, 15.8, 0.75],
        ],
        PALETTE.coatDark,
      );
    });
  }

  // 11-16. Forelegs: Agile Upper Arm -> Slender Lower Foreleg (y >= 3) -> Gripping Forepaw (y = 0..5)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 6;
    const cz = 9;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'torso', [cx, 13, cz], [cx - 4, 7, cz - 4], [cx + 4, 18, cz + 4], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 15.2, cz, 3.2],
          [cx, 11.6, cz, 2.4],
          [cx, 8.6, cz, 2.0],
        ],
        PALETTE.coatMain,
      );
    });

    part(lowerName, upperName, [cx, 9, cz], [cx - 3, 3, cz - 3], [cx + 3, 12, cz + 3], (draw) => {
      draw.rod(
        [
          [cx, 10.2, cz, 2.0],
          [cx, 6.6, cz, 1.8],
          [cx, 4.0, cz, 1.7],
        ],
        PALETTE.coatDark,
      );
    });

    part(footName, lowerName, [cx, 3, cz], [cx - 3, 0, cz - 2], [cx + 3, 5, cz + 5], (draw) => {
      sculptSquirrelPaw(draw, cx, cz, false);
    });
  }

  // 17-22. Hindlegs: Powerful Springy Thigh -> Angled Shin (y >= 3) -> Elongated Hind Paw (y = 0..5)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 7;
    const hipZ = -11;
    const footZ = -10;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'pelvis', [cx, 13, hipZ], [cx - 4, 7, hipZ - 5], [cx + 4, 18, hipZ + 5], (draw) => {
      draw.rod(
        [
          [cx - s * 1.6, 15.6, hipZ, 3.8],
          [cx, 11.8, hipZ + 0.5, 3.0],
          [cx, 8.6, footZ, 2.2],
        ],
        PALETTE.coatMain,
      );
    });

    part(lowerName, upperName, [cx, 9, footZ], [cx - 3, 3, footZ - 3], [cx + 3, 12, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 10.4, footZ, 2.2],
          [cx, 6.6, footZ, 1.9],
          [cx, 4.0, footZ, 1.8],
        ],
        PALETTE.coatDark,
      );
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 3, 0, footZ - 2], [cx + 3, 5, footZ + 6], (draw) => {
      sculptSquirrelPaw(draw, cx, footZ, true);
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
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

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.09, y: 0, z: -0.26 }),
  max: Object.freeze({ x: 0.09, y: 0.36, z: 0.21 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.10,
  height: 0.28,
  center: Object.freeze({ x: 0, y: 0.14, z: 0 }),
});

export function createArchetypeMeta() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '红尾大松鼠',
    nameEn: 'Red-Tailed Canopy Squirrel',
    lore: '穿梭于松栎树冠间的蓬尾小兽，秋季忙碌收集橡果埋入树根腐殖土，受惊时竖起红棕大尾跃上高枝。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'c10_ambient_wildlife', 'forest_meadow', 'red_squirrel'],
    rigCategory: 'small_mammal',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.039, 0.0, 0.026]),
      max: Object.freeze([-0.0325, 0.026, 0.052]),
    }),
    center: Object.freeze([-0.0326, 0.013, 0.0422]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0065,
    pupilShape: 'Round',
    irisHex: '#241812',
    eyelidHex: '#7d3a1a',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0325, 0.0, 0.026]),
      max: Object.freeze([0.039, 0.026, 0.052]),
    }),
    center: Object.freeze([0.0389, 0.013, 0.0422]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0065,
    pupilShape: 'Round',
    irisHex: '#241812',
    eyelidHex: '#7d3a1a',
    nocturnal: false,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'rodent_lagomorph',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0065,
  speciesRigTarget: 'rodent_squirrel',
  speciesClade: 'rodent_lagomorph',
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
      lashHex: '#241711',
      eyelidHex: '#7d3a1a',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7d3a1a' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7d3a1a' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#ad552b',
      backingHex: '#6d3b3f',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#241812',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.fauna.ambient_wildlife_and_critters.${ASSET_ID}.name`,
  i18nLoreKey: `pack.fauna.ambient_wildlife_and_critters.${ASSET_ID}.lore`,
  name: '红尾大松鼠',
  nameEn: 'Red-Tailed Canopy Squirrel',
  lore: '穿梭于松栎树冠间的蓬尾小兽，秋季忙碌收集橡果埋入树根腐殖土，受惊时竖起红棕大尾跃上高枝。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  defaultPolityId: 'concord_emerald_bough',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'forest_meadow',
    'red_squirrel',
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
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureMeta: Object.freeze({
    rigCategory: 'small_mammal',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    withersHeightM: 0.18,
    crownHeightM: 0.35,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    familyId: 'fam_c10_woodland_rodent',
    plainNamingVerified: true,
    animateStates: availableActions,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
  }),
  createInstance,
  createArchetypeMeta,
  buildVisual,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
