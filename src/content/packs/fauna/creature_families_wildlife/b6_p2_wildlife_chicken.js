/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_chicken.js
 * Session 5 Phase 2 - Wave P2F13 Seat neon03:
 * `c4_wildlife_chicken` (packId: `pack_fauna_creature_families_wildlife`)
 * 庭院家鸡 / Domestic Chicken.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Plump barnyard chicken lofted continuously via `axialProfile` + `sculptor` +
 *   `loftSocketPlug` from the rounded tail base through the warm russet-gold
 *   teardrop torso, layered hackle neck, and compact head topped with a scalloped
 *   crimson comb and hanging twin red wattles.
 * - Strict 4-segment folded avian wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with barred chestnut-amber coverts and dark slate-brown flight primaries, plus
 *   layered upright arched tail feathers (`tail`) with iridescent bronze-slate plumes.
 * - Articulated pecking beak carved via `oralSculpt` with hinged `jaw` (`oral: mouth.meta`).
 * - Three-segment legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`) with
 *   feathered drumsticks, scaly golden-ochre tarsi with rear spurs, and 3-front +
 *   1-hind clawed feet strictly grounded at `y = 0` (`groundOffsetY = 0`) with
 *   bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` beak anchor).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

export const ASSET_ID = 'c4_wildlife_chicken';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
const VOXEL_SIZE = 0.008; // 8mm per voxel (~0.38m tall at comb, ~0.39m nose-to-tail)

/* ============================================================================
 * 1. Coherent Barnyard Chicken Plumage & Anatomy Palettes
 * ========================================================================== */

const FEATHER_RUSSET = paint('fur', 0xa8552a);
const FEATHER_AMBER = paint('fur', 0xcc7e3c);
const FEATHER_CREAM = paint('fur', 0xe8cfa4);
const FEATHER_MAHOGANY = paint('fur', 0x6e341c);
const FEATHER_DARK_PLUME = paint('fur', 0x262d2e);
const FEATHER_BRONZE = paint('fur', 0x3b4846);
const COMB_CRIMSON = 0xd62828;
const WATTLE_RED = 0xc42026;
const BEAK_GOLD = paint('ashlar', 0xe0a838);
const BEAK_TIP = paint('ashlar', 0xb88424);
const LEG_YELLOW = paint('ashlar', 0xdca030);
const CLAW_DARK = paint('ashlar', 0x2b241e);
const EYE_AMBER = 0xe89c24;
const EYE_PUPIL = 0x161210;

const ORAL_GUM = 0xb45c62;
const ORAL_PALATE = 0xc87076;
const ORAL_TONGUE = 0xdc8288;

/* ============================================================================
 * 2. Avian Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 2.1,
  sway: 0.048,
  lateral: 0.02,
  counter: 0.06,
  tailLag: 0.4,
  crestLag: 0.24,
  breathHz: 0.68,
  breath: 0.012,
  curiosity: 0.28,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.3,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'special',
  'roar',
  'hit_flinch',
  'sleep',
  'death',
]);

// Bipedal chicken feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.008 = -0.016m)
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
      at: Object.freeze([0, Number((-1.2 * VOXEL_SIZE).toFixed(5)), Number((9 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Plump Chicken Axial Profile (Rump -> Breast -> Neck -> Beak)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-16, 20.5, 4.0, 4.2],
  [-10, 21.5, 8.2, 8.0],
  [-2, 20.5, 9.6, 9.2],
  [6, 21.0, 8.4, 8.5],
  [11, 25.0, 5.2, 5.4],
  [14, 31.5, 4.0, 4.2],
  [17, 36.5, 4.2, 4.2],
  [20, 35.8, 2.4, 2.4],
  [24, 34.8, 0.9, 1.0],
]);

const MOUTH_LIP = (z) => 35.0 - Math.max(0, (z - 19) * 0.12);

function shadeChickenPlumage(x, y, z, v, u) {
  // Golden-amber pecking beak
  if (z >= 20) {
    return z >= 23 ? BEAK_TIP(x, y, z) : BEAK_GOLD(x, y, z);
  }
  // Golden hackle feathers around neck and head
  if (z >= 10) {
    const hackle = Math.sin(x * 0.9 + y * 0.65);
    return hackle > 0.2 ? FEATHER_AMBER(x, y, z) : FEATHER_RUSSET(x, y, z);
  }
  // Plump torso: warm russet saddle, barred amber flanks, soft cream belly
  if (v < -0.35) return FEATHER_CREAM(x, y, z);
  const bar = Math.sin(z * 0.85 + Math.abs(x) * 0.35);
  if (v > 0.28) return bar > 0.3 ? FEATHER_MAHOGANY(x, y, z) : FEATHER_RUSSET(x, y, z);
  if (Math.abs(u) > 0.55 && bar < -0.25) return FEATHER_AMBER(x, y, z);
  return FEATHER_RUSSET(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tube Feathers, 4-Segment Wings, 3-Toed Clawed Feet)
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

function fillChickenWingPanel(point, sx, x0, x1, yBase, zLead, chordStart, chordEnd, isPrimaryTip) {
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x += 1) {
    const t = sx > 0 ? (x - xMin) / span : (xMax - x) / span;
    const chord = Math.round(chordStart + (chordEnd - chordStart) * t);
    const camY = Math.round(yBase + Math.sin(t * Math.PI) * 0.9);
    const leadZ = Math.round(zLead - t * (isPrimaryTip ? 2.4 : 1.0));

    for (let cz = 0; cz <= chord; cz += 1) {
      const z = leadZ - cz;
      const zt = cz / Math.max(1, chord);
      if (isPrimaryTip && t > 0.5 && zt > 0.6 && ((x + cz) % 3 === 0)) continue;
      const thick = zt < 0.3 ? 2 : 1;
      for (let dy = 0; dy < thick; dy += 1) {
        const py = camY - dy;
        let col;
        if (isPrimaryTip || zt > 0.65) {
          col = FEATHER_DARK_PLUME(x, py, z);
        } else if (zt > 0.35) {
          col = FEATHER_MAHOGANY(x, py, z);
        } else {
          col = (x + z) % 2 === 0 ? FEATHER_AMBER(x, py, z) : FEATHER_RUSSET(x, py, z);
        }
        point(x, py, z, col);
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Domestic Chicken Rig Builder (Lazy)
 * ========================================================================== */

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 34.8, 19],
    lip: MOUTH_LIP,
    tip: 24,
    skin: shadeChickenPlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 10, 1, 0.24, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 10, -1, 0.24, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 15, 1, 0.24, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 15, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -14, 1, 0.24, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isFlap =
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust' ||
        clip === 'special';
      const isPeck = clip === 'graze' || clip === 'attack_bite';
      const isCrow = clip === 'roar';

      if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        if (isFlap) {
          const flap = 0.56 * Math.sin(t * 11.0);
          if (n.name.endsWith('_shoulder')) {
            n.rotation.z += s * (0.2 + flap);
          } else if (n.name.endsWith('_inner')) {
            n.rotation.z += s * flap * 0.5;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.z += s * (flap * 0.35 - 0.1);
          }
        } else {
          // Neatly folded plump chicken wings tucked against sides
          if (n.name.endsWith('_shoulder')) {
            n.rotation.y -= s * 1.18;
            n.rotation.z -= s * 0.62;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.y += s * 0.28;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.y -= s * 0.45;
            n.rotation.z -= s * 0.14;
          } else if (n.name.endsWith('_tip')) {
            n.rotation.y -= s * 0.2;
          }
        }
      } else if (n.name === 'neck') {
        if (isPeck) {
          const peck = Math.pow(0.5 + 0.5 * Math.sin(t * 7.2), 2);
          n.rotation.x += 0.35 + 0.58 * peck;
        } else if (isCrow) {
          n.rotation.x -= 0.28;
        } else if (clip === 'walk') {
          // Classic chicken head-bobbing gait
          n.rotation.x += 0.14 * Math.sin(t * 8.4);
        }
      } else if (n.name === 'jaw' && (isPeck || isCrow)) {
        n.rotation.x += (isCrow ? 0.34 : 0.2) * (0.5 + 0.5 * Math.sin(t * (isCrow ? 4.5 : 7.2)));
      }
    },
  });

  const add = sculptor(builder);

  // 1. Torso: Plump Teardrop Barnyard Chicken Body
  add('torso', 'root', [0, 21, -2], [-11, 10, -17], [11, 31, 15], ({ loft }) => {
    loft(BODY_PROFILE, -15, 10, shadeChickenPlumage);
    torsoToNeckPlug.draw(loft, FEATHER_RUSSET);
  });

  // 2. Neck: Curved Golden-Russet Hackle Neck
  add('neck', 'torso', [0, 24, 10], [-7, 19, 5], [7, 38, 19], ({ point, loft }) => {
    loft(BODY_PROFILE, 10, 15, shadeChickenPlumage);
    neckToTorsoPlug.draw(loft, FEATHER_RUSSET);
    neckToHeadPlug.draw(loft, FEATHER_AMBER);
    fillTaperedTube(point, 0, 24, 10, 0, 35, 15, 4.6, 3.6, (x, y, z) =>
      (x + y) % 2 === 0 ? FEATHER_AMBER(x, y, z) : FEATHER_RUSSET(x, y, z),
    );
  });

  // 3. Head: Scalloped Red Comb, Twin Red Wattles, Amber Eyes & Upper Pecking Beak
  add('head', 'neck', [0, 36, 15], [-6, 29, 11], [6, 47, 25], ({ point, loft }) => {
    loft(BODY_PROFILE, 15, 24, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FEATHER_AMBER);

    // Prominent scalloped crimson comb along the crown (z = 14..21, y = 40..46)
    for (let z = 14; z <= 21; z += 1) {
      const peak =
        z === 15 || z === 17 || z === 19
          ? 45
          : z === 16 || z === 18
            ? 43
            : z === 20
              ? 44
              : 42;
      for (let y = 40; y <= peak; y += 1) {
        point(0, y, z, COMB_CRIMSON);
        if (y <= peak - 2) {
          point(-1, y, z, COMB_CRIMSON);
          point(1, y, z, COMB_CRIMSON);
        }
      }
    }

    // Twin hanging crimson wattles beneath the chin/cheeks
    for (const sx of [-1, 1]) {
      for (let y = 30; y <= 34; y += 1) {
        for (let z = 17; z <= 19; z += 1) {
          if (y === 30 && z === 17) continue;
          point(sx * 2, y, z, WATTLE_RED);
        }
      }
      // Bright amber eyes with dark pupils
      const ex = sx * 4;
      point(ex, 37, 18, EYE_AMBER);
      point(ex, 36, 18, EYE_AMBER);
      point(ex, 37, 19, EYE_PUPIL);
    }
  });

  // 4. Jaw: Articulated Lower Beak Mandible
  add('jaw', 'head', [0, 35, 19], [-3, 32, 18], [3, 36, 24], ({ point, rod, loft }) => {
    mouth.condyle({ rod });
    loft(BODY_PROFILE, 19, 24, mouth.lower);
    mouth.dentition({ point }, false);
  });

  // 5. Layered Upright Arched Tail Feathers (`tail`)
  add('tail', 'torso', [0, 21, -14], [-6, 18, -28], [6, 39, -9], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FEATHER_MAHOGANY);
    // Layered fan of upright arched dark bronze-slate sickle plumes
    const plumes = [
      [0, 35, -24, 2.2, 1.0],
      [-2, 33, -23, 1.9, 0.9],
      [2, 33, -23, 1.9, 0.9],
      [-4, 29, -21, 1.6, 0.8],
      [4, 29, -21, 1.6, 0.8],
      [0, 37, -21, 1.8, 0.9],
    ];
    for (const [tx, ty, tz, r0, r1] of plumes) {
      fillTaperedTube(point, tx * 0.35, 22, -14, tx, ty, tz, r0, r1, (x, y, z, t) =>
        t > 0.45 ? FEATHER_DARK_PLUME(x, y, z) : t > 0.2 ? FEATHER_BRONZE(x, y, z) : FEATHER_MAHOGANY(x, y, z),
      );
    }
  });

  // 6. Strict 4-Segment Folded Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 9;
    const inX = sx * 13;
    const wrX = sx * 21;
    const tpX = sx * 29;
    const endX = sx * 36;

    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [shX, 22, 4],
      [Math.min(shX, inX) - 2, 16, -9],
      [Math.max(shX, inX) + 2, 26, 8],
      ({ point }) => {
        fillChickenWingPanel(point, sx, shX, inX, 23, 5, 10, 11, false);
      },
    );

    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [inX, 22, 3],
      [Math.min(inX, wrX) - 2, 16, -11],
      [Math.max(inX, wrX) + 2, 26, 7],
      ({ point }) => {
        fillChickenWingPanel(point, sx, inX, wrX, 23, 4, 11, 11, false);
      },
    );

    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [wrX, 22, 3],
      [Math.min(wrX, tpX) - 2, 16, -11],
      [Math.max(wrX, tpX) + 2, 26, 6],
      ({ point }) => {
        fillChickenWingPanel(point, sx, wrX, tpX, 23, 3, 11, 9, false);
      },
    );

    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [tpX, 22, 2],
      [Math.min(tpX, endX) - 2, 17, -10],
      [Math.max(tpX, endX) + 2, 25, 4],
      ({ point }) => {
        fillChickenWingPanel(point, sx, tpX, endX, 23, 2, 8, 4, true);
      },
    );
  }

  // 7. Three-Segment Chicken Legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 4;
    // 7a. Plump feathered drumstick
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 14, -1],
      [lx - 3, 7, -5],
      [lx + 3, 17, 3],
      ({ point }) => {
        fillTaperedTube(point, lx, 15, -1, lx, 8, -2, 2.7, 1.5, (x, y, z, t) =>
          t < 0.72 ? FEATHER_CREAM(x, y, z) : LEG_YELLOW(x, y, z),
        );
      },
    );

    // 7b. Golden scaly tarsus with small rear spur
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 8, -2],
      [lx - 2, 1, -5],
      [lx + 2, 10, 2],
      ({ point }) => {
        fillTaperedTube(point, lx, 8, -2, lx, 2, 0, 1.25, 1.05, (x, y, z) =>
          LEG_YELLOW(x, y, z),
        );
        // Small sharp rear spur
        point(lx, 5, -3, CLAW_DARK(lx, 5, -3));
        point(lx, 5, -4, CLAW_DARK(lx, 5, -4));
      },
    );

    // 7c. Spread 3-front + 1-hind clawed chicken foot strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, 0],
      [lx - 4, 0, -5],
      [lx + 4, 3, 7],
      ({ point }) => {
        // Ankle pad
        for (let dx = -1; dx <= 1; dx += 1) {
          point(lx + dx, 0, 0, LEG_YELLOW(lx + dx, 0, 0));
          point(lx + dx, 1, 0, LEG_YELLOW(lx + dx, 1, 0));
        }
        // Three forward clawed toes strictly on y = 0..1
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
            const pz = Math.round(tz * t);
            const col = t > 0.82 ? CLAW_DARK(px, 0, pz) : LEG_YELLOW(px, 0, pz);
            point(px, 0, pz, col);
            if (t < 0.7) point(px, 1, pz, LEG_YELLOW(px, 1, pz));
          }
        }
        // Short rear hallux toe with claw
        for (let z = -4; z <= -1; z += 1) {
          point(lx, 0, z, z === -4 ? CLAW_DARK(lx, 0, z) : LEG_YELLOW(lx, 0, z));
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
  min: Object.freeze({ x: -0.3, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.3, y: 0.38, z: 0.21 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.11, y: 0, z: -0.18 }),
      max: Object.freeze({ x: 0.11, y: 0.36, z: 0.19 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.2 * VOXEL_SIZE).toFixed(5)), Number((9 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, 0.12, -0.09]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 80000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c4_wildlife_chicken',
  kind: 'creature_portrait',
  coatHex: 0xa8552a,
  eyeHex: 0xd62828,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'avian',
  sizeTier: 'small_bird',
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
    name: '庭院家鸡',
    nameEn: 'Domestic Chicken',
    lore: '圆润活泼的庭院家鸡，栗红与琥珀羽衣配鲜红齿状鸡冠与双肉垂，四段折翼收拢贴体，翘尾羽叠层分明，三趾利爪稳立地面啄食。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'wildlife', 'chicken', 'avian', 'poultry', 'farm'],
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
  name: '庭院家鸡',
  nameEn: 'Domestic Chicken',
  lore: '圆润活泼的庭院家鸡，栗红与琥珀羽衣配鲜红齿状鸡冠与双肉垂，四段折翼收拢贴体，翘尾羽叠层分明，三趾利爪稳立地面啄食。',
  category: 'fauna',
  subCategory: 'poultry',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'chicken',
    ranks: Object.freeze(['adult']),
    forms: Object.freeze(['base', 'fan_tail']),
  }),
  tags: Object.freeze([
    'fauna',
    'wildlife',
    'chicken',
    'avian',
    'poultry',
    'farm',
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
