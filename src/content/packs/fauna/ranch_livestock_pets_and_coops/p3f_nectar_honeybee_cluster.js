/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_nectar_honeybee_cluster.js
 * Session 5 Phase 3 (Wave P3F11 / Seat neon04) standalone Creature V3.2 module:
 * `c8_rnch_nectar_honeybee_cluster` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Orchard Honeybee Cluster (`采蜜黄蜂群`):
 * - Prominent hero queen/worker honeybee sculpted with continuous
 *   `axialProfile` + `loft` + `loftSocketPlug`: fuzzy golden-amber thorax,
 *   bold black-and-gold striped segmented abdomen (`tail_0` -> `tail_1`) with
 *   tapered stinger tip, faceted dark compound eyes, elbowed curved antennae
 *   (`ear_L`, `ear_R`), and `oralSculpt` articulated mandibles & nectar-sipping
 *   glossae (`oral: mouth.meta`).
 * - Full 4-segment articulated gossamer wings (`wing_L_shoulder`, `wing_L_inner`,
 *   `wing_L_wrist`, `wing_L_tip` and `wing_R_*`) with delicate amber costal
 *   veins and Skill 13 `translucent_crystal` membrane material.
 * - Packed golden-orange pollen baskets (corbiculae) on the legs, tarsal claws
 *   resting on a golden hexagonal honeycomb & nectar-droplet perch flush at
 *   y = 0, wired with `JointConstraints` and `motionFit`.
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

export const ASSET_ID = 'c8_rnch_nectar_honeybee_cluster';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0068;

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 2.8,
  breathHz: 0.78,
  breath: 0.010,
  sway: 0.044,
  lateral: 0.024,
  counter: 0.048,
  tailLag: 0.34,
  crestLag: 0.22,
  curiosity: 0.26,
  windup: 0.26,
  strike: 0.16,
  recovery: 0.32,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'bank',
  'land',
  'attack',
  'attack_wing_gust',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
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
    Object.freeze({
      id: 'wing_tip_l',
      bone: 'wing_L_tip',
      at: Object.freeze([-10 * VOXEL_SIZE, 0, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'wing_tip_r',
      bone: 'wing_R_tip',
      at: Object.freeze([10 * VOXEL_SIZE, 0, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const BEE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.26], ry: [-0.30, 0.30], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.44], ry: [-0.40, 0.40], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.64], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.32, 0.32], ry: [-0.30, 0.30], rz: [-0.38, 0.38] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.32, 0.32], ry: [-0.30, 0.30], rz: [-0.38, 0.38] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.34], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.30, 0.36], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.36, 0.36], ry: [-0.32, 0.32], rz: [-1.18, 0.96] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.84, 0.74] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.64, 0.64] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.20, 0.20], ry: [-0.20, 0.20], rz: [-0.54, 0.54] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.36, 0.36], ry: [-0.32, 0.32], rz: [-0.96, 1.18] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.74, 0.84] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.64, 0.64] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.20, 0.20], ry: [-0.20, 0.20], rz: [-0.54, 0.54] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.20, 0.20] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.20, 0.82], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
  leg_L_foot: jointLimits('leg_L_foot', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.20, 0.20] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.20, 0.82], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
  leg_R_foot: jointLimits('leg_R_foot', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
});

const PAL = Object.freeze({
  honeyGold: 0xf4c234,
  honeyBright: 0xffd95c,
  thoraxAmber: 0xd99522,
  thoraxDeep: 0xb57416,
  beeBlack: 0x221d1a,
  chitinDark: 0x352d28,
  pollenOrange: 0xee8b20,
  pollenBright: 0xffb336,
  combGold: 0xe29d22,
  combDeep: 0xb07214,
  nectarGlow: 0xffe066,
  wingPale: 0xdff2fa,
  wingIridescent: 0xc4e6f5,
  wingCream: 0xf4f9fc,
  wingVein: 0xb99652,
  eyeDark: 0x181412,
  eyeGlint: 0xffe7a8,
  gum: 0x6b4522,
  palate: 0x452b16,
  tongue: 0xa66a2e,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump honeybee body profile: tapered stinger -> striped abdomen -> pinched waist -> fuzzy thorax
const BODY_PROFILE = axialProfile([
  [-24, 15.8, 1.2, 1.2],
  [-21, 16.4, 3.2, 3.0],
  [-16, 17.2, 5.8, 5.4],
  [-10, 17.8, 6.4, 6.0],
  [-5, 18.0, 5.2, 4.8],
  [-2, 18.2, 3.6, 3.6],
  [2, 18.8, 6.4, 6.2],
  [6, 19.2, 6.2, 6.0],
  [10, 19.2, 4.8, 4.8],
  [13, 19.0, 3.8, 3.8],
]);

// Rounded honeybee head sloping forward into articulated mandibles and nectar glossae
const HEAD_PROFILE = axialProfile([
  [5, 19.4, 3.8, 4.0],
  [8, 19.8, 4.6, 4.8],
  [11, 20.0, 5.4, 5.6],
  [14, 19.6, 6.0, 6.4],
  [18, 18.0, 5.6, 6.0],
  [22, 16.0, 4.8, 5.4],
  [26, 14.0, 4.2, 4.8],
  [30, 12.2, 3.4, 3.8],
  [33, 10.8, 2.6, 2.8],
  [35, 10.0, 1.8, 2.0],
]);

function shadeBody(x, y, z, v = 0) {
  const n = hash3(x + 5, y + 13, z + 19);
  // Stinger tip
  if (z <= -22) return PAL.beeBlack;
  // Bold alternating black-and-gold stripes across segmented abdomen
  if (z <= -3) {
    const band = Math.floor((z + 24) / 3.4) % 2;
    if (band === 0) return n > 0.72 ? PAL.chitinDark : PAL.beeBlack;
    if (v > 0.42) return PAL.honeyBright;
    return v < -0.45 ? PAL.thoraxAmber : PAL.honeyGold;
  }
  // Fuzzy golden-amber thorax with dark dorsal saddle accent
  if (z >= 1 && z <= 9) {
    if (v > 0.62 && Math.abs(x) < 2.6 && z >= 3 && z <= 7) {
      return PAL.beeBlack;
    }
    if (v > 0.35) return n > 0.5 ? PAL.honeyBright : PAL.honeyGold;
    return n > 0.55 ? PAL.thoraxAmber : PAL.thoraxDeep;
  }
  return n > 0.65 ? PAL.chitinDark : PAL.beeBlack;
}

function shadeHead(x, y, z, v = 0) {
  const n = hash3(x, y, z);
  if (z >= 24) return PAL.chitinDark;
  if (v > 0.45 && z <= 16) return n > 0.5 ? PAL.honeyGold : PAL.thoraxAmber;
  return n > 0.7 ? PAL.chitinDark : PAL.beeBlack;
}

function shadeGossamerWing(x, y, z, ax, zMin, zMax) {
  const spanT = Math.min(1, Math.max(0, (ax - 5) / 26));
  const isLeadingEdge = z >= zMax - 1.2;
  const isOuterRim = ax >= 29 || z <= zMin + 1.0;
  if (isLeadingEdge) return PAL.wingVein;
  if (isOuterRim) return PAL.wingIridescent;
  // Delicate radiating honeybee wing venation
  const angle = Math.atan2(z - 2, Math.max(1, ax - 4));
  const vein = Math.abs(Math.sin(angle * 6.5));
  if (vein < 0.085 && spanT < 0.85) return PAL.wingVein;
  const shimmer = hash3(x, y, z);
  if (shimmer > 0.68) return PAL.wingCream;
  return spanT > 0.55 ? PAL.wingIridescent : PAL.wingPale;
}

function sculptBeeWingSegment(draw, xStart, xEnd, yBase, yLift) {
  const steps = Math.abs(xEnd - xStart);
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(xStart + (xEnd - xStart) * t);
    const ax = Math.abs(x);
    const spanT = Math.min(1, Math.max(0, (ax - 5) / 26));
    // Swept translucent honeybee forewing + smaller hindwing trailing lobe
    const zMax = Math.round(5 + Math.sin(spanT * Math.PI * 0.88) * 7 + spanT * 2);
    const hindLobe = spanT < 0.62 ? Math.sin((spanT / 0.62) * Math.PI) * 5.5 : 0;
    const zMin = Math.round(-4 - Math.sin(spanT * Math.PI * 0.85) * 4 - hindLobe);
    const yCenter = Math.round(yBase + (yLift - yBase) * t);

    for (let z = zMin; z <= zMax; z++) {
      const thick = ax < 10 && z > 1 ? 1 : 0;
      for (let dy = -thick; dy <= 0; dy++) {
        const y = yCenter + dy;
        draw.point(x, y, z, shadeGossamerWing(x, y, z, ax, zMin, zMax));
      }
    }
  }
}

function applyMaterialChannel(node, channelKey) {
  if (!node || !Array.isArray(node.buffers)) return;
  for (const buf of node.buffers) {
    buf.materialKey = channelKey;
  }
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated mandibles and nectar-sipping glossae via oralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 18, 14],
    lip: (z) => Math.round(18.0 - Math.max(0, z - 14) * 0.42),
    tip: 33,
    skin: shadeHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugHead = loftSocketPlug(HEAD_PROFILE, 11, -1, 0.38, 2);
  const plugTail0 = loftSocketPlug(BODY_PROFILE, -3, 1, 0.36, 2);
  const plugTail1 = loftSocketPlug(BODY_PROFILE, -13, 1, 0.36, 2);

  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'avian', rigCtx, {
    oral: mouth.meta,
    jointLimits: BEE_JOINT_LIMITS,
    motionProfile,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions,
    lodStep: 2,
    solve(n, t, clip) {
      const fastFlap = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust' || clip === 'run';
      const flapHz = fastFlap ? 18.0 : 5.5;
      const flapAmp = fastFlap ? 0.64 : clip === 'fly_glide' ? 0.14 : 0.24;
      if (n.name.startsWith('wing_')) {
        const phase = n.name.endsWith('_tip') ? 0.48 : n.name.endsWith('_wrist') ? 0.30 : n.name.endsWith('_inner') ? 0.14 : 0;
        n.rotation.z += n.side * flapAmp * Math.sin(t * flapHz - phase);
      } else if (clip === 'graze' && (n.name === 'head' || n.name === 'jaw')) {
        n.rotation.x += 0.30 + 0.08 * Math.sin(4.5 * t);
      }
    },
  });

  const part = sculptor(kernel);

  // 1. TORSO: fuzzy golden-amber honeybee thorax
  part('torso', 'root', [0, 19, 3], [-8, 12, -5], [8, 27, 13], (draw) => {
    draw.loft(BODY_PROFILE, -3, 12, shadeBody);
    // Fuzzy golden thoracic collar tuft
    draw.rod(
      [
        [-3.5, 23.2, 4.0, 2.4],
        [0, 24.4, 4.5, 2.8],
        [3.5, 23.2, 4.0, 2.4],
      ],
      PAL.honeyBright,
    );
  });

  // 2. HEAD: cheek housing before loft (OralSculpt zero-leak rule), dark compound eyes
  part('head', 'torso', [0, 19, 11], [-8, 6, 5], [8, 27, 36], (draw) => {
    draw.rod([[-5.2, 18.0, 12.0, 4.2], [5.2, 18.0, 12.0, 4.2]], PAL.beeBlack);
    plugHead.draw(draw.loft, PAL.beeBlack);
    draw.loft(HEAD_PROFILE, 9, 35, mouth.upper);

    // Large dark glossy compound eyes with golden sunlit glint
    for (const s of [-1, 1]) {
      draw.rod([[s * 3.8, 19.2, 14.2, 2.0], [s * 4.2, 18.8, 16.0, 1.8]], PAL.eyeDark);
      draw.point(Math.round(s * 5), 20, 16, PAL.eyeGlint);
    }
  });

  // 3. JAW: articulated lower mandibles & nectar-sipping glossae (OralSculpt)
  part('jaw', 'head', [0, 18, 14], [-7, 5, 10], [7, 20, 35], (draw) => {
    draw.loft(HEAD_PROFILE, 13, 34, mouth.lower);
    mouth.condyle(draw);
  });

  // 4. ANTENNAE (`ear_L`, `ear_R`): classic elbow-bent honeybee antennae
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xLo = s < 0 ? -10 : 1;
    const xHi = s < 0 ? -1 : 10;
    part(`ear_${side}`, 'head', [s * 2, 21, 17], [xLo, 18, 15], [xHi, 29, 27], (draw) => {
      draw.rod(
        [
          [s * 2.0, 21.2, 17.2, 0.85],
          [s * 4.6, 25.0, 20.0, 0.80],
          [s * 6.8, 25.4, 23.2, 0.75],
          [s * 7.8, 23.6, 25.6, 0.75],
        ],
        PAL.beeBlack,
      );
    });
  }

  // 5. SEGMENTED STRIPED ABDOMEN (`tail_0` -> `tail_1`)
  part('tail_0', 'torso', [0, 18, -3], [-8, 11, -15], [8, 25, -1], (draw) => {
    plugTail0.draw(draw.loft, PAL.beeBlack);
    draw.loft(BODY_PROFILE, -14, -3, shadeBody);
  });
  part('tail_1', 'tail_0', [0, 17, -13], [-7, 11, -26], [7, 24, -11], (draw) => {
    plugTail1.draw(draw.loft, PAL.honeyGold);
    draw.loft(BODY_PROFILE, -24, -13, shadeBody);
    // Tiny sharp stinger tip
    draw.rod([[0, 15.8, -23.5, 0.9], [0, 15.2, -25.4, 0.6]], PAL.beeBlack);
  });

  // 6. FULL 4-SEGMENT ARTICULATED TRANSLUCENT GOSSAMER WINGS (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`wing_${side}_shoulder`, 'torso', [s * 5, 22, 4], [s < 0 ? -14 : 3, 18, -12], [s < 0 ? -3 : 14, 28, 14], (draw) => {
      sculptBeeWingSegment(draw, s * 4, s * 12, 22, 24);
      draw.rod([[s * 4, 22, 4, 1.8], [s * 12, 24, 4, 1.6]], PAL.wingVein);
    });
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 11, 24, 4], [s < 0 ? -20 : 9, 20, -15], [s < 0 ? -9 : 20, 30, 16], (draw) => {
      sculptBeeWingSegment(draw, s * 10, s * 19, 24, 26);
      draw.rod([[s * 10, 24, 4, 1.6], [s * 19, 26, 4, 1.5]], PAL.wingVein);
    });
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 18, 26, 4], [s < 0 ? -27 : 16, 22, -15], [s < 0 ? -16 : 27, 32, 16], (draw) => {
      sculptBeeWingSegment(draw, s * 17, s * 26, 26, 28);
      draw.rod([[s * 17, 26, 4, 1.5], [s * 26, 28, 4, 1.4]], PAL.wingVein);
    });
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 25, 28, 4], [s < 0 ? -33 : 23, 24, -12], [s < 0 ? -23 : 33, 34, 15], (draw) => {
      sculptBeeWingSegment(draw, s * 24, s * 31, 28, 30);
      draw.rod([[s * 24, 28, 4, 1.4], [s * 30, 30, 4, 1.1]], PAL.wingVein);
    });
  }

  // 7. POLLEN-BASKET LEGS & GOLDEN HONEYCOMB PERCH BASE FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 4;

    part(`leg_${side}_upper`, 'torso', [lx, 14, 2], [lx - 4, 8, -3], [lx + 4, 16, 7], (draw) => {
      draw.rod([[lx, 14.5, 2.0, 1.2], [lx + s * 1.5, 9.2, 2.5, 1.1]], PAL.beeBlack);
    });

    part(`leg_${side}_lower`, `leg_${side}_upper`, [lx + s * 1, 9, 3], [lx - 5, 2, -2], [lx + 6, 12, 8], (draw) => {
      draw.rod([[lx + s * 1.4, 9.4, 2.6, 1.05], [lx + s * 2.0, 3.2, 3.0, 0.95]], PAL.chitinDark);
      // Plump golden-orange pollen basket (corbicula) packed on lower hind-leg curve
      draw.rod(
        [
          [lx + s * 2.4, 7.6, 1.8, 2.0],
          [lx + s * 2.6, 5.8, 2.2, 1.8],
        ],
        PAL.pollenOrange,
      );
      draw.point(Math.round(lx + s * 3), 7, 2, PAL.pollenBright);
    });

    part(`leg_${side}_foot`, `leg_${side}_lower`, [lx + s * 2, 3, 3], [lx - 6, 0, -4], [lx + 6, 6, 10], (draw) => {
      // Tarsal claws gripping a hexagonal golden honeycomb & nectar droplet perch flush at y = 0
      draw.rod([[lx + s * 2.0, 3.2, 3.0, 0.9], [lx + s * 2.0, 1.4, 4.2, 0.9]], PAL.beeBlack);
      draw.rod(
        [
          [lx + s * 1.0, 1.0, 1.8, 2.8],
          [lx + s * 2.0, 1.0, 4.6, 2.8],
        ],
        PAL.combGold,
      );
      // Ground-flush honeycomb wax base at y = 0 with glowing nectar droplet accent
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 4; dz++) {
          const isRim = Math.abs(dx) === 2 || dz === -2 || dz === 4;
          draw.point(
            Math.round(lx + s * 1.5) + dx,
            0,
            Math.round(2.5) + dz,
            isRim ? PAL.combDeep : PAL.combGold,
          );
        }
      }
      draw.point(Math.round(lx + s * 2.5), 2, 5, PAL.nectarGlow);
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = availableActions;

  // Tag Skill 13 translucent_crystal gossamer membrane onto all 8 articulated wing segments
  for (const side of ['L', 'R']) {
    for (const seg of ['shoulder', 'inner', 'wrist', 'tip']) {
      applyMaterialChannel(handle.joints[`wing_${side}_${seg}`], 'translucent_crystal');
    }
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

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.23, y: 0, z: -0.18 }),
  max: Object.freeze({ x: 0.23, y: 0.23, z: 0.23 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.16,
  height: 0.24,
  center: Object.freeze({ x: 0, y: 0.12, z: 0.02 }),
});

export function createArchetypeMeta() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '采蜜黄蜂群',
    nameEn: 'Orchard Honeybee Cluster',
    lore: '围绕多格养蜂箱与果树花枝往返采蜜，晴日每两日凝成金黄巢蜜，阴雨天则聚在脾格内保温。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'ranch', 'apiary', 'honey', 'bees', 'slow_life'],
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'aerial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.fauna.ranch_livestock_pets_and_coops.${ASSET_ID}.name`,
  i18nLoreKey: `pack.fauna.ranch_livestock_pets_and_coops.${ASSET_ID}.lore`,
  name: '采蜜黄蜂群',
  nameEn: 'Orchard Honeybee Cluster',
  lore: '围绕多格养蜂箱与果树花枝往返采蜜，晴日每两日凝成金黄巢蜜，阴雨天则聚在脾格内保温。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'ranch',
    'apiary',
    'honey',
    'bees',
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
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    withersHeightM: 0.17,
    crownHeightM: 0.22,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'aerial',
    dietType: 'herbivore',
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  createArchetypeMeta,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
