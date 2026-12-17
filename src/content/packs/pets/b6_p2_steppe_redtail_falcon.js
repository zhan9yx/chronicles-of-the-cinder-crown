/**
 * @file src/content/packs/pets/b6_p2_steppe_redtail_falcon.js
 * Session 5 Phase 2 - Wave P2F16 Seat neon03:
 * `c2_pet_steppe_redtail_falcon` (packId: `pack_c2_pets_companions`)
 * 红尾小猎隼 / Steppe Red-Tailed Falcon.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Agile steppe companion falcon lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` from the tail base through the proud streaked
 *   cream breast, dark chestnut mantle, compact raptor neck, flat-crowned skull
 *   with overhanging supraorbital brow ridges, piercing amber eyes, dark malar
 *   stripes, yellow cere, and sharply hooked raptor beak.
 * - Strict 4-segment folding pointed falcon wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   and a layered rufous-red fanned tail (`tail`) with dark subterminal band.
 * - Articulated hooked raptor beak carved via `oralSculpt` with hinged `jaw`
 *   (`oral: mouth.meta`).
 * - Feathered raptor thighs, golden scaled tarsi fitted with tanned leather
 *   falconry jesses and tiny brass bells, and grasping curved black talons
 *   (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`) strictly grounded at
 *   `y = 0` (`groundOffsetY = 0`) with bipedal `motionFit` (`preset: 'humanoid'`,
 *   L/R contacts + `muzzle` beak anchor).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';

export const ASSET_ID = 'c2_pet_steppe_redtail_falcon';
export const PACK_ID = 'pack_c2_pets_companions';
const VOXEL_SIZE = 0.008; // 8mm per voxel (~0.38m tall perched, ~0.88m unfolded wingspan)

/* ============================================================================
 * 1. Coherent Steppe Red-Tailed Falcon Plumage & Falconry Palettes
 * ========================================================================== */

const FEATHER_BROWN = paint('fur', 0x563926);
const FEATHER_DARK = paint('fur', 0x2c201a);
const FEATHER_TAWNY = paint('fur', 0x8e5c36);
const FEATHER_RUFOUS = paint('fur', 0xb83c1c);
const FEATHER_RUFOUS_BRIGHT = paint('fur', 0xd14c26);
const FEATHER_CREAM = paint('fur', 0xece0c8);
const FEATHER_STREAK = paint('fur', 0x6b462c);
const BEAK_SLATE = paint('ashlar', 0x2a2d34);
const CERE_YELLOW = paint('ashlar', 0xe8b82e);
const LEG_YELLOW = paint('ashlar', 0xe2ad2c);
const LEATHER_JESS = paint('ashlar', 0x64361c);
const BRASS_BELL = 0xf0c244;
const TALON_BLACK = paint('ashlar', 0x161518);
const EYE_AMBER = 0xf2a418;
const EYE_PUPIL = 0x141210;

const ORAL_GUM = 0xa8565e;
const ORAL_PALATE = 0xbe6870;
const ORAL_TONGUE = 0xd27880;

/* ============================================================================
 * 2. Raptor Avian Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 2.0,
  sway: 0.036,
  lateral: 0.016,
  counter: 0.056,
  tailLag: 0.36,
  crestLag: 0.22,
  breathHz: 0.62,
  breath: 0.012,
  curiosity: 0.36,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.32,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'dive',
  'bank',
  'land',
  'prowl',
  'attack_bite',
  'attack_wing_gust',
  'attack_pounce',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Grasping talon feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.008 = -0.016m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((11 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Proud Raptor Axial Profile (Tail Base -> Breast -> Hooked Beak)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-18, 17.5, 4.0, 3.6],
  [-11, 21.5, 7.6, 6.8],
  [-2, 26.0, 9.2, 8.6],
  [6, 30.5, 8.6, 8.2],
  [11, 36.5, 5.4, 5.4],
  [14, 42.5, 5.6, 5.2],
  [18, 43.2, 4.2, 3.8],
  [21, 42.4, 2.2, 2.4],
  [24, 40.2, 1.0, 1.2],
]);

const MOUTH_LIP = (z) => 41.4 - Math.max(0, (z - 17) * 0.22);

function shadeFalconPlumage(x, y, z, v, u) {
  // Hooked dark slate raptor beak & golden-yellow cere
  if (z >= 20) return BEAK_SLATE(x, y, z);
  if (z >= 18 && v > -0.1) return CERE_YELLOW(x, y, z);

  // Head markings: dark cap, pale cheeks, iconic dark malar falcon mustache
  if (z >= 12 && y >= 37) {
    if (v > 0.28) return FEATHER_DARK(x, y, z);
    if (Math.abs(u) > 0.58 && z >= 14 && z <= 17 && v < 0.05) return FEATHER_DARK(x, y, z);
    if (v < -0.05) return FEATHER_CREAM(x, y, z);
    return FEATHER_BROWN(x, y, z);
  }

  // Streaked cream raptor breast & belly with dark brown teardrop chest streaks
  if (v < -0.1) {
    const streak = Math.sin(x * 1.45) * Math.cos(z * 0.65);
    if (streak > 0.58 && z >= -4 && z <= 8) return FEATHER_STREAK(x, y, z);
    return FEATHER_CREAM(x, y, z);
  }
  // Layered chocolate-brown & tawny barred raptor mantle
  const bar = Math.sin(z * 0.72 + Math.abs(x) * 0.3);
  if (v > 0.35 && bar > 0.35) return FEATHER_DARK(x, y, z);
  if (bar < -0.45) return FEATHER_TAWNY(x, y, z);
  return FEATHER_BROWN(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tube Feathers, Swept 4-Segment Raptor Wings, Talons)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

function fillFalconWingPanel(point, sx, x0, x1, yBase, zLead, chordStart, chordEnd, isPrimaryTip) {
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x += 1) {
    const t = sx > 0 ? (x - xMin) / span : (xMax - x) / span;
    const chord = Math.round(chordStart + (chordEnd - chordStart) * t);
    const camY = Math.round(yBase + Math.sin(t * Math.PI) * 1.0);
    const leadZ = Math.round(zLead - t * (isPrimaryTip ? 5.0 : 1.8));

    for (let cz = 0; cz <= chord; cz += 1) {
      const z = leadZ - cz;
      const zt = cz / Math.max(1, chord);
      if (isPrimaryTip && t > 0.5 && zt > 0.55 && ((x + cz) % 3 === 0)) continue;
      const thick = zt < 0.3 ? 2 : 1;
      for (let dy = 0; dy < thick; dy += 1) {
        const py = camY - dy;
        let col;
        if (dy === 1 && zt < 0.5) {
          col = FEATHER_CREAM(x, py, z);
        } else if (isPrimaryTip || zt > 0.62) {
          col = FEATHER_DARK(x, py, z);
        } else if (zt > 0.36) {
          col = (x + z) % 3 === 0 ? FEATHER_TAWNY(x, py, z) : FEATHER_BROWN(x, py, z);
        } else {
          col = FEATHER_BROWN(x, py, z);
        }
        point(x, py, z, col);
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Steppe Red-Tailed Falcon Rig Builder (Lazy)
 * ========================================================================== */

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 41.2, 17],
    lip: MOUTH_LIP,
    tip: 23,
    skin: shadeFalconPlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 9, 1, 0.24, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 9, -1, 0.24, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 13, 1, 0.24, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 13, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -15, 1, 0.24, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isDive = clip === 'dive' || clip === 'attack_pounce';
      const isAir =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'fly_glide' ||
        clip === 'takeoff' ||
        clip === 'bank';
      const isStrike = clip === 'attack_wing_gust' || clip === 'special' || clip === 'roar';

      if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        if (isDive) {
          // Swept-back stoop dive falcon posture
          if (n.name.endsWith('_shoulder')) {
            n.rotation.y -= s * 0.72;
            n.rotation.z += s * 0.16;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.y -= s * 0.42;
          }
        } else if (isAir || isStrike) {
          const flap =
            clip === 'fly_glide' || clip === 'bank'
              ? 0.08 * Math.sin(t * 1.8)
              : 0.52 * Math.sin(t * 8.2);
          if (n.name.endsWith('_shoulder')) {
            n.rotation.z += s * flap;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.z += s * flap * 0.55;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.z += s * (flap * 0.4 - 0.06);
          } else if (n.name.endsWith('_tip')) {
            n.rotation.z += s * flap * 0.25;
          }
        } else {
          // Tightly folded perched falcon wings crossed toward tail
          if (n.name.endsWith('_shoulder')) {
            n.rotation.y -= s * 1.24;
            n.rotation.z -= s * 0.62;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.y += s * 0.3;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.y -= s * 0.48;
            n.rotation.z -= s * 0.16;
          } else if (n.name.endsWith('_tip')) {
            n.rotation.y -= s * 0.2;
          }
        }
      } else if (n.name === 'head' && !isAir && !isDive) {
        // Sharp predatory raptor head-scan
        n.rotation.y += 0.26 * Math.sin(t * 1.8);
      } else if (n.name === 'jaw' && (clip === 'roar' || clip === 'attack_bite' || isStrike)) {
        n.rotation.x += 0.32 * Math.max(0, Math.sin(t * 6.5));
      } else if (n.name === 'tail' && (isAir || isStrike)) {
        n.rotation.x -= 0.16 + 0.08 * Math.sin(t * 5.0);
      }
    },
  });

  const add = sculptor(builder);

  // 1. Torso: Proud Streaked Cream Raptor Breast & Dark Brown Mantle
  add('torso', 'root', [0, 26, -2], [-11, 14, -19], [11, 37, 14], ({ loft }) => {
    loft(BODY_PROFILE, -16, 9, shadeFalconPlumage);
    torsoToNeckPlug.draw(loft, FEATHER_BROWN);
  });

  // 2. Neck: Compact Muscular Raptor Neck
  add('neck', 'torso', [0, 33, 9], [-7, 26, 4], [7, 45, 17], ({ point, loft }) => {
    loft(BODY_PROFILE, 9, 13, shadeFalconPlumage);
    neckToTorsoPlug.draw(loft, FEATHER_BROWN);
    neckToHeadPlug.draw(loft, FEATHER_BROWN);
    fillTaperedTube(point, 0, 32, 9, 0, 41, 13, 5.2, 4.6, (x, y, z) =>
      z > 11 ? FEATHER_CREAM(x, y, z) : FEATHER_BROWN(x, y, z),
    );
  });

  // 3. Head: Supraorbital Brow Ridge, Piercing Amber Eyes, Yellow Cere & Hooked Beak
  add('head', 'neck', [0, 42, 13], [-7, 36, 9], [7, 49, 26], ({ point, loft }) => {
    loft(BODY_PROFILE, 13, 24, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FEATHER_BROWN);

    // Fierce overhanging supraorbital brow ridges & piercing amber eyes
    for (const sx of [-1, 1]) {
      const ex = sx * 5;
      for (let z = 14; z <= 18; z += 1) {
        point(ex, 45, z, FEATHER_DARK(ex, 45, z));
        point(sx * 4, 46, z, FEATHER_DARK(sx * 4, 46, z));
      }
      point(ex, 43, 16, EYE_AMBER);
      point(ex, 44, 16, EYE_AMBER);
      point(ex, 43, 17, EYE_PUPIL);
      point(ex, 44, 17, EYE_AMBER);
    }

    // Sharply down-hooked raptor beak tip (z = 23..25, y = 38..41)
    for (let y = 38; y <= 41; y += 1) {
      point(0, y, 24, BEAK_SLATE(0, y, 24));
      if (y >= 39) {
        point(-1, y, 23, BEAK_SLATE(-1, y, 23));
        point(1, y, 23, BEAK_SLATE(1, y, 23));
      }
    }
    point(0, 38, 25, BEAK_SLATE(0, 38, 25));
  });

  // 4. Jaw: Articulated Lower Raptor Beak Mandible
  add('jaw', 'head', [0, 41, 17], [-4, 38, 16], [4, 42, 24], ({ point, rod, loft }) => {
    mouth.condyle({ rod });
    loft(BODY_PROFILE, 17, 23, mouth.lower);
    mouth.dentition({ point }, false);
  });

  // 5. Rufous-Red Fanned Tail Feathers (`tail` with dark subterminal band)
  add('tail', 'torso', [0, 17, -15], [-9, 5, -36], [9, 22, -10], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FEATHER_BROWN);
    const rectrices = [
      [0, 8, -34],
      [-3, 8, -33],
      [3, 8, -33],
      [-6, 9, -31],
      [6, 9, -31],
    ];
    for (const [tx, ty, tz] of rectrices) {
      fillTaperedTube(point, tx * 0.3, 17, -15, tx, ty, tz, 2.0, 1.1, (x, y, z, t) => {
        if (t > 0.9) return FEATHER_CREAM(x, y, z);
        if (t > 0.78) return FEATHER_DARK(x, y, z);
        return t > 0.25 ? FEATHER_RUFOUS_BRIGHT(x, y, z) : FEATHER_RUFOUS(x, y, z);
      });
    }
  });

  // 6. Strict 4-Segment Folding Raptor Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 9;
    const inX = sx * 15;
    const wrX = sx * 29;
    const tpX = sx * 42;
    const endX = sx * 55;

    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [shX, 29, 4],
      [Math.min(shX, inX) - 2, 23, -10],
      [Math.max(shX, inX) + 2, 34, 9],
      ({ point }) => {
        fillFalconWingPanel(point, sx, shX, inX, 30, 5, 11, 13, false);
      },
    );

    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [inX, 29, 3],
      [Math.min(inX, wrX) - 2, 23, -13],
      [Math.max(inX, wrX) + 2, 34, 8],
      ({ point }) => {
        fillFalconWingPanel(point, sx, inX, wrX, 30, 4, 13, 13, false);
      },
    );

    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [wrX, 30, 3],
      [Math.min(wrX, tpX) - 2, 24, -14],
      [Math.max(wrX, tpX) + 2, 34, 7],
      ({ point }) => {
        fillFalconWingPanel(point, sx, wrX, tpX, 30, 3, 13, 10, false);
      },
    );

    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [tpX, 30, 2],
      [Math.min(tpX, endX) - 2, 24, -14],
      [Math.max(tpX, endX) + 2, 33, 4],
      ({ point }) => {
        fillFalconWingPanel(point, sx, tpX, endX, 30, 1, 9, 3, true);
      },
    );
  }

  // 7. Feathered Raptor Legs, Leather Falconry Jesses + Brass Bells & Curved Talons
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 5;
    // 7a. Feathered buff raptor thigh ("trousers")
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 18, -1],
      [lx - 3, 9, -5],
      [lx + 3, 21, 3],
      ({ point }) => {
        fillTaperedTube(point, lx, 19, -1, lx, 10, 0, 3.0, 1.8, (x, y, z, t) =>
          t < 0.7 ? FEATHER_CREAM(x, y, z) : FEATHER_BROWN(x, y, z),
        );
      },
    );

    // 7b. Golden scaled tarsus with tanned leather falconry jess & brass bell
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 10, 0],
      [lx - 3, 1, -5],
      [lx + 3, 12, 4],
      ({ point }) => {
        fillTaperedTube(point, lx, 10, 0, lx, 2, 1, 1.35, 1.15, (x, y, z) =>
          LEG_YELLOW(x, y, z),
        );
        // Leather falconry jess cuff wrapped around ankle (y = 4..6)
        for (let y = 4; y <= 6; y += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            for (let dz = -1; dz <= 2; dz += 1) {
              if (Math.abs(dx) === 2 && (dz === -1 || dz === 2)) continue;
              point(lx + dx, y, dz, LEATHER_JESS(lx + dx, y, dz));
            }
          }
        }
        // Trailing leather jess strap + tiny gleaming brass falconry bell behind ankle
        for (let k = 1; k <= 4; k += 1) {
          point(lx, Math.max(2, 5 - k), -k, LEATHER_JESS(lx, Math.max(2, 5 - k), -k));
        }
        point(lx + sx, 4, -2, BRASS_BELL);
        point(lx + sx, 5, -2, BRASS_BELL);
      },
    );

    // 7c. Powerful grasping raptor toes with curved black talons strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, 1],
      [lx - 5, 0, -5],
      [lx + 5, 3, 8],
      ({ point }) => {
        // Plantar pad
        for (let dx = -1; dx <= 1; dx += 1) {
          point(lx + dx, 0, 1, LEG_YELLOW(lx + dx, 0, 1));
          point(lx + dx, 1, 1, LEG_YELLOW(lx + dx, 1, 1));
        }
        // Three forward grasping toes with curved jet-black talons
        const frontToes = [
          [0, 6],
          [-3, 5],
          [3, 5],
        ];
        for (const [tx, tz] of frontToes) {
          const steps = 7;
          for (let i = 0; i <= steps; i += 1) {
            const t = i / steps;
            const px = Math.round(lx + tx * t);
            const pz = Math.round(1 + tz * t);
            if (t >= 0.78) {
              point(px, 0, pz, TALON_BLACK(px, 0, pz));
              point(px, 1, pz - 1, TALON_BLACK(px, 1, pz - 1));
            } else {
              point(px, 0, pz, LEG_YELLOW(px, 0, pz));
              point(px, 1, pz, LEG_YELLOW(px, 1, pz));
            }
          }
        }
        // Strong opposing rear hallux toe with curved talon
        for (let z = -3; z <= 0; z += 1) {
          const col = z <= -2 ? TALON_BLACK(lx, 0, z) : LEG_YELLOW(lx, 0, z);
          point(lx, 0, z, col);
          if (z >= -2) point(lx, 1, z, col);
        }
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.46, y: 0, z: -0.3 }),
  max: Object.freeze({ x: 0.46, y: 0.4, z: 0.22 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.14, y: 0, z: -0.24 }),
      max: Object.freeze({ x: 0.14, y: 0.39, z: 0.2 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((11 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, -0.072, -0.152]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 90000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_pet_steppe_redtail_falcon',
  kind: 'creature_portrait',
  coatHex: 0xb83c1c,
  eyeHex: 0xf2a418,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

export function buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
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

export function createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '红尾小猎隼',
    nameEn: 'Red-Tailed Falcon',
    lore: '草原猎手自幼驯养的敏捷红尾小猎隼，双翼覆羽层次分明，脚踝系着鞣皮脚绊与铜铃，交战时自高空俯冲掠过敌面以扰乱弓手瞄准。',
    icon: ICON_RECIPE.recipeId,
    tags: ['pet', 'companion', 'falcon', 'raptor', 'avian', 'steppe_nomad'],
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '红尾小猎隼',
  nameEn: 'Red-Tailed Falcon',
  lore: '草原猎手自幼驯养的敏捷红尾小猎隼，双翼覆羽层次分明，脚踝系着鞣皮脚绊与铜铃，交战时自高空俯冲掠过敌面以扰乱弓手瞄准。',
  category: 'pets',
  subCategory: 'raptor_companion',
  domain: 'pets',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'companion',
    'falcon',
    'raptor',
    'avian',
    'steppe_nomad',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
