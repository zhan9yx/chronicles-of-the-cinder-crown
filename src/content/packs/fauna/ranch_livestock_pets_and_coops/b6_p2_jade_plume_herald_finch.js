/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_jade_plume_herald_finch.js
 * Session 5 Phase 2 - Wave P2F18 Seat neon03:
 * `c8_rnch_jade_plume_herald_finch` (packId: `pack_c8_ranch_livestock_pets_and_coops`)
 * 翠羽报春鸟 / Jade-Plume Dawn Finch.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Lively ranch songbird lofted continuously via `axialProfile` + `sculptor` +
 *   `loftSocketPlug` from the tail base through the plump warm cream-gold breast,
 *   vivid jade-emerald mantle and crown with delicate crest tuft, bright ringed
 *   songbird eyes, and conical seed-cracking beak.
 * - Strict 4-segment folded songbird wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with jade coverts, pale gold wingbars, and deep forest-slate primary tips, plus
 *   notched/forked finch tail feathers (`tail`).
 * - Delicate conical seed-cracking beak carved via `oralSculpt` with articulated
 *   `jaw` hinge for dawn singing and seed pecking (`oral: mouth.meta`).
 * - Slender perching songbird legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   with anisodactyl 3-front + 1-rear toes strictly grounded at `y = 0`
 *   (`groundOffsetY = 0`) and bipedal `motionFit` (`preset: 'humanoid'`, L/R
 *   contacts + `muzzle` beak anchor).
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

export const ASSET_ID = 'c8_rnch_jade_plume_herald_finch';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
const VOXEL_SIZE = 0.005; // 5mm per voxel (~0.185m tall perched, ~0.34m unfolded wingspan)

/* ============================================================================
 * 1. Coherent Jade-Plume Dawn Finch Plumage & Anatomy Palettes
 * ========================================================================== */

const FEATHER_JADE = paint('fur', 0x268e5e);
const FEATHER_EMERALD = paint('fur', 0x38b474);
const FEATHER_FOREST = paint('fur', 0x1b5c42);
const FEATHER_SLATE_TIP = paint('fur', 0x203230);
const FEATHER_CREAM_GOLD = paint('fur', 0xf2d98c);
const FEATHER_GOLD = paint('fur', 0xe6b84c);
const FEATHER_WHITE = paint('fur', 0xf7f2e0);
const BEAK_IVORY = paint('ashlar', 0xe8c474);
const BEAK_TIP = paint('ashlar', 0xc49c4c);
const LEG_ROSE_TAN = paint('ashlar', 0xc98a70);
const CLAW_DARK = paint('ashlar', 0x3a2c26);
const EYE_BLACK = 0x121214;
const EYE_RING = 0xf8f4e6;

const ORAL_GUM = 0xc06c74;
const ORAL_PALATE = 0xd48088;
const ORAL_TONGUE = 0xe69098;

/* ============================================================================
 * 2. Songbird Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 2.55,
  sway: 0.036,
  lateral: 0.015,
  counter: 0.052,
  tailLag: 0.34,
  crestLag: 0.24,
  breathHz: 1.05,
  breath: 0.014,
  curiosity: 0.42,
  windup: 0.22,
  strike: 0.12,
  recovery: 0.28,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'bank',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Slender perching feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.005 = -0.01m)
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
      at: Object.freeze([0, Number((-1.0 * VOXEL_SIZE).toFixed(5)), Number((10 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Plump Songbird Axial Profile (Tail Base -> Crown -> Beak)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-16, 12.0, 3.0, 2.8],
  [-10, 15.0, 6.2, 5.8],
  [-2, 18.0, 7.8, 7.4],
  [6, 21.5, 7.2, 7.0],
  [10, 26.5, 5.2, 5.0],
  [13, 30.2, 5.4, 5.2],
  [17, 29.8, 3.2, 3.0],
  [22, 29.2, 0.9, 1.0],
]);

const MOUTH_LIP = (z) => 29.0 - Math.max(0, (z - 16) * 0.04);

function shadeFinchPlumage(x, y, z, v, u) {
  // Conical ivory-gold seed-cracking beak
  if (z >= 17) return z >= 20 ? BEAK_TIP(x, y, z) : BEAK_IVORY(x, y, z);

  // Vivid jade-emerald crown and bright turquoise-jade cap
  if (z >= 10 && y >= 27) {
    if (v > 0.25) return FEATHER_EMERALD(x, y, z);
    if (v < -0.15) return FEATHER_CREAM_GOLD(x, y, z);
    return FEATHER_JADE(x, y, z);
  }
  // Warm cream-gold breast & throat transitioning to pale cream belly
  if (v < -0.05) {
    return v < -0.45 ? FEATHER_WHITE(x, y, z) : z >= 0 ? FEATHER_GOLD(x, y, z) : FEATHER_CREAM_GOLD(x, y, z);
  }
  // Vivid jade-emerald back & shoulders with subtle emerald sheen
  const sheen = Math.sin(x * 0.8 + z * 0.5);
  if (v > 0.3 && sheen > 0.25) return FEATHER_EMERALD(x, y, z);
  if (Math.abs(u) > 0.65 && sheen < -0.3) return FEATHER_FOREST(x, y, z);
  return FEATHER_JADE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tube Feathers, 4-Segment Songbird Wings, Perching Toes)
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

function fillFinchWingPanel(point, sx, x0, x1, yBase, zLead, chordStart, chordEnd, isPrimaryTip) {
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x += 1) {
    const t = sx > 0 ? (x - xMin) / span : (xMax - x) / span;
    const chord = Math.round(chordStart + (chordEnd - chordStart) * t);
    const camY = Math.round(yBase + Math.sin(t * Math.PI) * 0.8);
    const leadZ = Math.round(zLead - t * (isPrimaryTip ? 3.0 : 1.2));

    for (let cz = 0; cz <= chord; cz += 1) {
      const z = leadZ - cz;
      const zt = cz / Math.max(1, chord);
      if (isPrimaryTip && t > 0.55 && zt > 0.58 && ((x + cz) % 3 === 0)) continue;
      const thick = zt < 0.28 ? 2 : 1;
      for (let dy = 0; dy < thick; dy += 1) {
        const py = camY - dy;
        let col;
        if (isPrimaryTip || zt > 0.62) {
          col = FEATHER_SLATE_TIP(x, py, z);
        } else if (zt > 0.36 && zt < 0.5) {
          // Pale gold songbird wingbar accent
          col = FEATHER_CREAM_GOLD(x, py, z);
        } else if (zt > 0.25) {
          col = FEATHER_FOREST(x, py, z);
        } else {
          col = FEATHER_JADE(x, py, z);
        }
        point(x, py, z, col);
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Jade-Plume Dawn Finch Rig Builder (Lazy)
 * ========================================================================== */

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 28.8, 16],
    lip: MOUTH_LIP,
    tip: 22,
    skin: shadeFinchPlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 8, 1, 0.24, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 8, -1, 0.24, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 12, 1, 0.24, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 12, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -13, 1, 0.24, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isAir =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'fly_glide' ||
        clip === 'takeoff' ||
        clip === 'bank';
      const isSing = clip === 'roar' || clip === 'special';
      const isPeck = clip === 'graze' || clip === 'attack_bite';

      if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        if (isAir || clip === 'attack_wing_gust') {
          const flap =
            clip === 'fly_glide' || clip === 'bank'
              ? 0.08 * Math.sin(t * 2.0)
              : 0.62 * Math.sin(t * 13.0);
          if (n.name.endsWith('_shoulder')) {
            n.rotation.z += s * flap;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.z += s * flap * 0.55;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.z += s * (flap * 0.4 - 0.08);
          } else if (n.name.endsWith('_tip')) {
            n.rotation.z += s * flap * 0.25;
          }
        } else {
          // Neatly folded plump songbird wings tucked along flanks
          if (n.name.endsWith('_shoulder')) {
            n.rotation.y -= s * 1.22;
            n.rotation.z -= s * 0.62;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.y += s * 0.28;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.y -= s * 0.46;
            n.rotation.z -= s * 0.14;
          } else if (n.name.endsWith('_tip')) {
            n.rotation.y -= s * 0.18;
          }
        }
      } else if (n.name === 'head') {
        if (isSing) {
          // Joyful dawn-herald tilted singing head
          n.rotation.x -= 0.28 + 0.08 * Math.sin(t * 9.0);
        } else if (isPeck) {
          n.rotation.x += 0.48 * Math.pow(0.5 + 0.5 * Math.sin(t * 8.0), 2);
        } else if (!isAir) {
          // Quick curious finch head-tilts
          n.rotation.y += 0.24 * Math.sin(t * 2.4);
          n.rotation.z += 0.1 * Math.cos(t * 1.9);
        }
      } else if (n.name === 'jaw' && (isSing || isPeck)) {
        n.rotation.x += (isSing ? 0.34 : 0.2) * (0.5 + 0.5 * Math.sin(t * (isSing ? 11.0 : 8.0)));
      } else if (n.name === 'tail' && (isSing || clip === 'idle')) {
        // Classic songbird tail-bobbing while perched or trilling
        n.rotation.x += 0.1 * Math.sin(t * (isSing ? 7.5 : 2.8));
      }
    },
  });

  const add = sculptor(builder);

  // 1. Torso: Plump Cream-Gold Breast & Vivid Jade-Emerald Mantle
  add('torso', 'root', [0, 18, -2], [-10, 9, -17], [10, 27, 13], ({ loft }) => {
    loft(BODY_PROFILE, -14, 8, shadeFinchPlumage);
    torsoToNeckPlug.draw(loft, FEATHER_JADE);
  });

  // 2. Neck: Tight Songbird Neck
  add('neck', 'torso', [0, 24, 8], [-7, 19, 3], [7, 32, 16], ({ loft }) => {
    loft(BODY_PROFILE, 8, 12, shadeFinchPlumage);
    neckToTorsoPlug.draw(loft, FEATHER_JADE);
    neckToHeadPlug.draw(loft, FEATHER_JADE);
  });

  // 3. Head: Vivid Jade Crown Crest, Glossy Ringed Eyes & Conical Upper Beak
  add('head', 'neck', [0, 30, 12], [-7, 25, 8], [7, 38, 23], ({ point, loft }) => {
    loft(BODY_PROFILE, 12, 22, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FEATHER_JADE);

    // Jaunty emerald crown crest plume on top of head
    fillTaperedTube(point, 0, 35, 13, 0, 37, 10, 1.4, 0.7, (x, y, z) =>
      FEATHER_EMERALD(x, y, z),
    );

    // Bright glossy black songbird eyes framed by pale cream eye-ring
    for (const sx of [-1, 1]) {
      const ex = sx * 5;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (Math.abs(dy) + Math.abs(dz) === 1) {
            point(ex, 31 + dy, 15 + dz, EYE_RING);
          }
        }
      }
      point(ex, 31, 15, EYE_BLACK);
      point(ex + sx, 31, 15, EYE_BLACK);
    }
  });

  // 4. Jaw: Articulated Lower Seed-Cracking Beak Mandible
  add('jaw', 'head', [0, 29, 16], [-3, 27, 15], [3, 30, 22], ({ point, rod, loft }) => {
    mouth.condyle({ rod });
    loft(BODY_PROFILE, 16, 22, mouth.lower);
    mouth.dentition({ point }, false);
  });

  // 5. Notched / Forked Finch Tail Feathers (`tail`)
  add('tail', 'torso', [0, 12, -13], [-7, 3, -31], [7, 16, -8], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FEATHER_FOREST);
    // Outer forks extend further than the center notch for authentic finch silhouette
    const forks = [
      [-4, 5, -29, 1.5, 0.8],
      [4, 5, -29, 1.5, 0.8],
      [-2, 6, -27, 1.4, 0.8],
      [2, 6, -27, 1.4, 0.8],
      [0, 7, -24, 1.3, 0.7],
    ];
    for (const [tx, ty, tz, r0, r1] of forks) {
      fillTaperedTube(point, tx * 0.35, 12, -13, tx, ty, tz, r0, r1, (x, y, z, t) => {
        if (Math.abs(tx) === 4 && t > 0.75) return FEATHER_CREAM_GOLD(x, y, z);
        return t > 0.5 ? FEATHER_SLATE_TIP(x, y, z) : FEATHER_FOREST(x, y, z);
      });
    }
  });

  // 6. Strict 4-Segment Folding Songbird Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 8;
    const inX = sx * 12;
    const wrX = sx * 20;
    const tpX = sx * 27;
    const endX = sx * 34;

    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [shX, 20, 3],
      [Math.min(shX, inX) - 2, 15, -8],
      [Math.max(shX, inX) + 2, 24, 7],
      ({ point }) => {
        fillFinchWingPanel(point, sx, shX, inX, 21, 4, 8, 9, false);
      },
    );

    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [inX, 20, 2],
      [Math.min(inX, wrX) - 2, 15, -10],
      [Math.max(inX, wrX) + 2, 24, 6],
      ({ point }) => {
        fillFinchWingPanel(point, sx, inX, wrX, 21, 3, 9, 9, false);
      },
    );

    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [wrX, 20, 2],
      [Math.min(wrX, tpX) - 2, 15, -10],
      [Math.max(wrX, tpX) + 2, 24, 5],
      ({ point }) => {
        fillFinchWingPanel(point, sx, wrX, tpX, 21, 2, 9, 7, false);
      },
    );

    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [tpX, 20, 1],
      [Math.min(tpX, endX) - 2, 16, -9],
      [Math.max(tpX, endX) + 2, 23, 3],
      ({ point }) => {
        fillFinchWingPanel(point, sx, tpX, endX, 21, 1, 6, 3, true);
      },
    );
  }

  // 7. Slender Perching Songbird Legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 4;
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 12, -1],
      [lx - 3, 6, -4],
      [lx + 3, 15, 2],
      ({ point }) => {
        fillTaperedTube(point, lx, 13, -1, lx, 7, -2, 2.0, 1.0, (x, y, z, t) =>
          t < 0.7 ? FEATHER_CREAM_GOLD(x, y, z) : LEG_ROSE_TAN(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 7, -2],
      [lx - 2, 1, -4],
      [lx + 2, 8, 2],
      ({ point }) => {
        fillTaperedTube(point, lx, 7, -2, lx, 2, 0, 0.95, 0.85, (x, y, z) =>
          LEG_ROSE_TAN(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, 0],
      [lx - 4, 0, -5],
      [lx + 4, 3, 6],
      ({ point }) => {
        // Delicate anisodactyl perching foot strictly on y = 0
        point(lx, 0, 0, LEG_ROSE_TAN(lx, 0, 0));
        point(lx, 1, 0, LEG_ROSE_TAN(lx, 1, 0));
        const frontToes = [
          [0, 5],
          [-2, 4],
          [2, 4],
        ];
        for (const [tx, tz] of frontToes) {
          const steps = 6;
          for (let i = 0; i <= steps; i += 1) {
            const t = i / steps;
            const px = Math.round(lx + tx * t);
            const pz = Math.round(tz * t);
            point(px, 0, pz, t > 0.82 ? CLAW_DARK(px, 0, pz) : LEG_ROSE_TAN(px, 0, pz));
          }
        }
        // Opposing rear perching toe
        for (let z = -4; z <= -1; z += 1) {
          point(lx, 0, z, z === -4 ? CLAW_DARK(lx, 0, z) : LEG_ROSE_TAN(lx, 0, z));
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
  min: Object.freeze({ x: -0.18, y: 0, z: -0.16 }),
  max: Object.freeze({ x: 0.18, y: 0.19, z: 0.12 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.06, y: 0, z: -0.14 }),
      max: Object.freeze({ x: 0.06, y: 0.18, z: 0.11 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.0 * VOXEL_SIZE).toFixed(5)), Number((10 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, -0.035, -0.08]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 60000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c8_rnch_jade_plume_herald_finch',
  kind: 'creature_portrait',
  coatHex: 0x268e5e,
  eyeHex: 0xe6b84c,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'avian',
  sizeTier: 'tiny_bird',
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
    name: '翠羽报春鸟',
    nameEn: 'Jade-Plume Dawn Finch',
    lore: '羽色青翠胸染暖黄，每日喂一撮谷子便在黎明准时婉转啼唱，唤醒牧场农人起身浇园挤奶。',
    icon: ICON_RECIPE.recipeId,
    tags: ['pet', 'ranch', 'finch', 'songbird', 'avian', 'jade_plume'],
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
  name: '翠羽报春鸟',
  nameEn: 'Jade-Plume Dawn Finch',
  lore: '羽色青翠胸染暖黄，每日喂一撮谷子便在黎明准时婉转啼唱，唤醒牧场农人起身浇园挤奶。',
  category: 'pet',
  subCategory: 'songbird_pet',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'ranch',
    'finch',
    'songbird',
    'avian',
    'jade_plume',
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
