/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_white_plume_grey_goose.js
 * Session 5 Phase 2 - Wave P2F19 Seat neon03:
 * `c8_rnch_white_plume_grey_goose` (packId: `pack_c8_ranch_livestock_pets_and_coops`)
 * 白羽大灰鹅 / White-Plumed Farm Goose.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Stately ranch waterfowl lofted continuously via `axialProfile` + `sculptor` +
 *   `loftSocketPlug` across the broad boat-shaped torso with slate-grey mantle and
 *   snow-white down underbelly, long graceful 2-segment S-curved neck
 *   (`neck_1 -> neck_2 -> head`), and broad orange-pink goose bill.
 * - Strict 4-segment folded waterfowl wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with slate-grey coverts, crisp white-edged feather bars, and charcoal primaries,
 *   balanced by a snow-white fanned plume tail (`tail`).
 * - Broad orange-pink honking/grazing bill carved via `oralSculpt` with hinged
 *   `jaw` (`oral: mouth.meta`).
 * - Sturdy 3-segment waterfowl legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   with wide orange webbed feet strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   and bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` bill anchor).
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

export const ASSET_ID = 'c8_rnch_white_plume_grey_goose';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
const VOXEL_SIZE = 0.011; // 1.1cm per voxel (~0.70m tall, ~0.78m long, ~1.18m wingspan)

/* ============================================================================
 * 1. Coherent White-Plumed Farm Goose Plumage & Waterfowl Palettes
 * ========================================================================== */

const FEATHER_SLATE = paint('fur', 0x6b727c);
const FEATHER_GREY = paint('fur', 0x8a919b);
const FEATHER_CHARCOAL = paint('fur', 0x3b4048);
const FEATHER_WHITE = paint('fur', 0xf2f3f5);
const FEATHER_CREAM = paint('fur', 0xe5e6e8);
const BILL_ORANGE_PINK = paint('ashlar', 0xe8864a);
const BILL_NAIL = paint('ashlar', 0xf0d6be);
const LEG_ORANGE = paint('ashlar', 0xe07c2e);
const WEB_ORANGE = paint('ashlar', 0xd66e26);
const CLAW_DARK = paint('ashlar', 0x42342c);
const EYE_DARK = 0x161412;
const EYE_RING = 0xe8945c;

const ORAL_GUM = 0xc46b72;
const ORAL_PALATE = 0xd67e84;
const ORAL_TONGUE = 0xe88c92;

/* ============================================================================
 * 2. Waterfowl Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.68,
  sway: 0.058,
  lateral: 0.032,
  counter: 0.052,
  tailLag: 0.36,
  crestLag: 0.24,
  breathHz: 0.56,
  breath: 0.014,
  curiosity: 0.32,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.34,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'prowl',
  'swim',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Sturdy webbed goose feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.011 = -0.022m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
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
      at: Object.freeze([0, Number((-1.5 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Farm Goose Axial Profile (Tail -> Boat Torso -> S-Neck -> Bill)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-22, 23.5, 4.5, 4.2],
  [-14, 24.5, 9.8, 8.8],
  [-2, 23.0, 12.0, 10.6],
  [10, 23.5, 10.8, 9.8],
  [17, 29.0, 6.2, 6.2],
  [20, 41.0, 4.4, 4.6],
  [23, 53.5, 4.0, 4.2],
  [26, 59.5, 4.8, 4.8],
  [30, 58.6, 3.4, 3.2],
  [37, 57.6, 2.2, 1.8],
]);

const MOUTH_LIP = (z) => 57.4 - Math.max(0, (z - 29) * 0.03);

function shadeGoosePlumage(x, y, z, v, u) {
  // Broad orange-pink goose bill with pale ivory nail tip
  if (z >= 30) {
    return z >= 36 ? BILL_NAIL(x, y, z) : BILL_ORANGE_PINK(x, y, z);
  }
  // Head & S-neck: slate-grey dorsal nape grading into crisp snow-white cheeks/foreneck
  if (z >= 17) {
    if (v > 0.1) return FEATHER_SLATE(x, y, z);
    if (v < -0.15) return FEATHER_WHITE(x, y, z);
    return FEATHER_GREY(x, y, z);
  }
  // Boat-shaped torso: snow-white down belly/lower flanks, slate-grey back with white-edged feather barring
  if (v < -0.15) return FEATHER_WHITE(x, y, z);
  if (z <= -15) return FEATHER_WHITE(x, y, z);
  const scallop = Math.sin(z * 0.65 + Math.abs(x) * 0.25);
  if (v > 0.25 && scallop > 0.62) return FEATHER_CREAM(x, y, z);
  if (v > 0.15) return FEATHER_SLATE(x, y, z);
  return Math.abs(u) > 0.65 ? FEATHER_CREAM(x, y, z) : FEATHER_GREY(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (S-Neck Tube, 4-Segment White-Edged Wings, Webbed Feet)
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

function fillGooseWingPanel(point, sx, x0, x1, yBase, zLead, chordStart, chordEnd, isPrimaryTip) {
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x += 1) {
    const t = sx > 0 ? (x - xMin) / span : (xMax - x) / span;
    const chord = Math.round(chordStart + (chordEnd - chordStart) * t);
    const camY = Math.round(yBase + Math.sin(t * Math.PI) * 1.1);
    const leadZ = Math.round(zLead - t * (isPrimaryTip ? 3.5 : 1.4));

    for (let cz = 0; cz <= chord; cz += 1) {
      const z = leadZ - cz;
      const zt = cz / Math.max(1, chord);
      if (isPrimaryTip && t > 0.52 && zt > 0.56 && ((x + cz) % 3 === 0)) continue;
      const thick = zt < 0.3 ? 2 : 1;
      for (let dy = 0; dy < thick; dy += 1) {
        const py = camY - dy;
        let col;
        if (dy === 1 && zt < 0.55) {
          col = FEATHER_WHITE(x, py, z);
        } else if (isPrimaryTip || zt > 0.68) {
          col = FEATHER_CHARCOAL(x, py, z);
        } else if (cz % 5 === 0 && zt > 0.15) {
          // Crisp white-edged wing covert feather bars
          col = FEATHER_WHITE(x, py, z);
        } else {
          col = zt > 0.4 ? FEATHER_SLATE(x, py, z) : FEATHER_GREY(x, py, z);
        }
        point(x, py, z, col);
      }
    }
  }
}

function fillWebbedGooseFoot(point, heelX, heelZ) {
  // Sturdy heel pad on y = 0..1
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      point(heelX + dx, 0, heelZ + dz, LEG_ORANGE(heelX + dx, 0, heelZ + dz));
      point(heelX + dx, 1, heelZ + dz, LEG_ORANGE(heelX + dx, 1, heelZ + dz));
    }
  }
  const frontToes = [
    [heelX - 4, heelZ + 8],
    [heelX, heelZ + 10],
    [heelX + 4, heelZ + 8],
  ];
  const rays = [];
  for (const [tx, tz] of frontToes) {
    const pts = [];
    const steps = 10;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(heelX + (tx - heelX) * t);
      const pz = Math.round(heelZ + (tz - heelZ) * t);
      point(px, 0, pz, t > 0.85 ? CLAW_DARK(px, 0, pz) : LEG_ORANGE(px, 0, pz));
      if (t < 0.72) point(px, 1, pz, LEG_ORANGE(px, 1, pz));
      pts.push([px, pz]);
    }
    rays.push(pts);
  }
  // Full orange waterfowl webbing between the 3 forward toes at y = 0
  for (let i = 0; i < rays.length - 1; i += 1) {
    const a = rays[i];
    const b = rays[i + 1];
    for (let j = 2; j < 9; j += 1) {
      const [ax, az] = a[j];
      const [bx, bz] = b[j];
      const span = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) * 1.4));
      for (let k = 1; k < span; k += 1) {
        const u = k / span;
        const wx = Math.round(ax + (bx - ax) * u);
        const wz = Math.round(az + (bz - az) * u);
        point(wx, 0, wz, WEB_ORANGE(wx, 0, wz));
      }
    }
  }
  // Short rear hallux spur
  for (let z = heelZ - 3; z <= heelZ - 1; z += 1) {
    point(heelX, 0, z, LEG_ORANGE(heelX, 0, z));
  }
}

/* ============================================================================
 * 5. Articulated White-Plumed Farm Goose Rig Builder (Lazy)
 * ========================================================================== */

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 57.2, 29],
    lip: MOUTH_LIP,
    tip: 36,
    skin: shadeGoosePlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeck1Plug = loftSocketPlug(BODY_PROFILE, 16, 1, 0.24, 2);
  const neck1ToTorsoPlug = loftSocketPlug(BODY_PROFILE, 16, -1, 0.24, 2);
  const neck1ToNeck2Plug = loftSocketPlug(BODY_PROFILE, 20, 1, 0.24, 2);
  const neck2ToNeck1Plug = loftSocketPlug(BODY_PROFILE, 20, -1, 0.24, 2);
  const neck2ToHeadPlug = loftSocketPlug(BODY_PROFILE, 25, 1, 0.24, 2);
  const headToNeck2Plug = loftSocketPlug(BODY_PROFILE, 25, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -19, 1, 0.24, 2);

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
        clip === 'takeoff';
      const isHonk =
        clip === 'roar' ||
        clip === 'special' ||
        clip === 'attack_wing_gust' ||
        clip === 'attack_charge';
      const isGraze = clip === 'graze' || clip === 'attack_bite';

      if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        if (isAir || isHonk) {
          const flap =
            clip === 'fly_glide'
              ? 0.08 * Math.sin(t * 1.5)
              : 0.46 * Math.sin(t * (isAir ? 6.2 : 7.5));
          if (n.name.endsWith('_shoulder')) {
            n.rotation.z += s * (isHonk ? 0.24 + flap * 0.5 : flap);
          } else if (n.name.endsWith('_inner')) {
            n.rotation.z += s * flap * 0.5;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.z += s * (flap * 0.4 - 0.08);
          } else if (n.name.endsWith('_tip')) {
            n.rotation.z += s * flap * 0.28;
          }
        } else {
          // Neatly folded goose wings tucked along plump sides
          if (n.name.endsWith('_shoulder')) {
            n.rotation.y -= s * 1.2;
            n.rotation.z -= s * 0.58;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.y += s * 0.3;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.y -= s * 0.48;
            n.rotation.z -= s * 0.14;
          } else if (n.name.endsWith('_tip')) {
            n.rotation.y -= s * 0.2;
          }
        }
      } else if (n.name === 'neck_1') {
        if (isGraze) {
          n.rotation.x += 0.62 + 0.08 * Math.sin(t * 3.8);
        } else if (clip === 'attack_charge') {
          // Classic low horizontal angry goose hiss-charge
          n.rotation.x += 0.72;
        } else if (isAir) {
          n.rotation.x += 0.58;
        } else if (isHonk) {
          n.rotation.x -= 0.14;
        }
      } else if (n.name === 'neck_2') {
        if (isGraze) {
          n.rotation.x += 0.44 + 0.1 * Math.sin(t * 4.5);
        } else if (clip === 'attack_charge') {
          n.rotation.x -= 0.18;
        }
      } else if (n.name === 'jaw' && (isHonk || isGraze)) {
        n.rotation.x += 0.34 * (0.5 + 0.5 * Math.sin(t * 6.5));
      }
    },
  });

  const add = sculptor(builder);

  // 1. Torso: Boat-Shaped Slate-Grey Mantle & Snow-White Down Underbelly
  add('torso', 'root', [0, 23, -2], [-14, 11, -23], [14, 36, 21], ({ loft }) => {
    loft(BODY_PROFILE, -20, 16, shadeGoosePlumage);
    torsoToNeck1Plug.draw(loft, FEATHER_GREY);
  });

  // 2. Lower S-Neck (`neck_1`): Rising Graceful Goose Neck
  add('neck_1', 'torso', [0, 28, 16], [-7, 22, 11], [7, 45, 25], ({ point, loft }) => {
    loft(BODY_PROFILE, 16, 20, shadeGoosePlumage);
    neck1ToTorsoPlug.draw(loft, FEATHER_GREY);
    neck1ToNeck2Plug.draw(loft, FEATHER_GREY);
    fillTaperedTube(point, 0, 28, 16, 0, 41, 20, 5.2, 4.0, (x, y, z) =>
      z > 18 ? FEATHER_WHITE(x, y, z) : FEATHER_SLATE(x, y, z),
    );
  });

  // 3. Upper S-Neck (`neck_2`): Slender Arching Goose Neck
  add('neck_2', 'neck_1', [0, 41, 20], [-6, 37, 15], [6, 61, 30], ({ point, loft }) => {
    loft(BODY_PROFILE, 20, 25, shadeGoosePlumage);
    neck2ToNeck1Plug.draw(loft, FEATHER_GREY);
    neck2ToHeadPlug.draw(loft, FEATHER_SLATE);
    fillTaperedTube(point, 0, 41, 20, 0, 58, 25, 4.0, 3.8, (x, y, z) =>
      z > 23 ? FEATHER_WHITE(x, y, z) : FEATHER_SLATE(x, y, z),
    );
  });

  // 4. Head: Rounded Slate-Grey Crown, White Cheeks, Ringed Eyes & Upper Goose Bill
  add('head', 'neck_2', [0, 59, 25], [-6, 54, 20], [6, 65, 38], ({ point, loft }) => {
    loft(BODY_PROFILE, 25, 37, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeck2Plug.draw(loft, FEATHER_SLATE);

    // Subtle basal bill knob characteristic of farm geese
    for (let dx = -1; dx <= 1; dx += 1) {
      point(dx, 61, 30, BILL_ORANGE_PINK(dx, 61, 30));
    }

    // Expressive dark goose eyes with warm orange eye-ring
    for (const sx of [-1, 1]) {
      const ex = sx * 4;
      point(ex, 61, 28, EYE_RING);
      point(ex, 60, 27, EYE_RING);
      point(ex, 60, 28, EYE_DARK);
      point(ex + sx, 60, 28, EYE_DARK);
    }
  });

  // 5. Jaw: Articulated Lower Honking & Grazing Goose Bill
  add('jaw', 'head', [0, 57, 29], [-4, 55, 28], [4, 59, 37], ({ point, rod, loft }) => {
    mouth.condyle({ rod });
    loft(BODY_PROFILE, 29, 36, mouth.lower);
    mouth.dentition({ point }, false);
  });

  // 6. Snow-White Fanned Plume Tail (`tail`)
  add('tail', 'torso', [0, 24, -19], [-8, 20, -34], [8, 34, -14], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FEATHER_WHITE);
    const plumes = [
      [0, 31, -32, 2.8, 1.4],
      [-3, 29, -30, 2.4, 1.2],
      [3, 29, -30, 2.4, 1.2],
      [-5, 27, -27, 2.0, 1.0],
      [5, 27, -27, 2.0, 1.0],
    ];
    for (const [tx, ty, tz, r0, r1] of plumes) {
      fillTaperedTube(point, tx * 0.35, 24, -19, tx, ty, tz, r0, r1, (x, y, z, t) =>
        t > 0.25 ? FEATHER_WHITE(x, y, z) : FEATHER_CREAM(x, y, z),
      );
    }
  });

  // 7. Strict 4-Segment Folding Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 11;
    const inX = sx * 17;
    const wrX = sx * 29;
    const tpX = sx * 42;
    const endX = sx * 53;

    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [shX, 26, 6],
      [Math.min(shX, inX) - 2, 20, -10],
      [Math.max(shX, inX) + 2, 31, 10],
      ({ point }) => {
        fillGooseWingPanel(point, sx, shX, inX, 27, 7, 13, 15, false);
      },
    );

    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [inX, 26, 5],
      [Math.min(inX, wrX) - 2, 20, -13],
      [Math.max(inX, wrX) + 2, 31, 9],
      ({ point }) => {
        fillGooseWingPanel(point, sx, inX, wrX, 27, 6, 15, 15, false);
      },
    );

    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [wrX, 26, 5],
      [Math.min(wrX, tpX) - 2, 20, -14],
      [Math.max(wrX, tpX) + 2, 31, 8],
      ({ point }) => {
        fillGooseWingPanel(point, sx, wrX, tpX, 27, 5, 15, 12, false);
      },
    );

    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [tpX, 26, 4],
      [Math.min(tpX, endX) - 2, 21, -13],
      [Math.max(tpX, endX) + 2, 30, 6],
      ({ point }) => {
        fillGooseWingPanel(point, sx, tpX, endX, 27, 3, 11, 4, true);
      },
    );
  }

  // 8. Sturdy Waterfowl Legs & Orange Webbed Feet (`leg_{L,R}_upper -> lower -> foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 6;
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 15, -2],
      [lx - 4, 8, -6],
      [lx + 4, 18, 3],
      ({ point }) => {
        fillTaperedTube(point, lx, 16, -2, lx, 9, -3, 3.0, 1.7, (x, y, z, t) =>
          t < 0.65 ? FEATHER_WHITE(x, y, z) : LEG_ORANGE(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 9, -3],
      [lx - 3, 1, -6],
      [lx + 3, 11, 2],
      ({ point }) => {
        fillTaperedTube(point, lx, 9, -3, lx, 2, -1, 1.5, 1.3, (x, y, z) =>
          LEG_ORANGE(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, -1],
      [lx - 6, 0, -5],
      [lx + 6, 3, 11],
      ({ point }) => {
        fillWebbedGooseFoot(point, lx, -1);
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
  min: Object.freeze({ x: -0.6, y: 0, z: -0.4 }),
  max: Object.freeze({ x: 0.6, y: 0.72, z: 0.42 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.18, y: 0, z: -0.34 }),
      max: Object.freeze({ x: 0.18, y: 0.7, z: 0.4 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.5 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, 0.077, -0.143]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 95000,
  maxDrawCalls: 24,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c8_rnch_white_plume_grey_goose',
  kind: 'creature_portrait',
  coatHex: 0x8a919b,
  eyeHex: 0xe8864a,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'avian',
  sizeTier: 'medium_bird',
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
    name: '白羽大灰鹅',
    nameEn: 'White-Plumed Farm Goose',
    lore: '喜啄嫩黑麦草并在饮水槽旁梳理胸绒，每三日可拾取保暖鹅绒，见生人靠近便伸颈高鸣。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'ranch', 'goose', 'waterfowl', 'avian', 'livestock'],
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
  name: '白羽大灰鹅',
  nameEn: 'White-Plumed Farm Goose',
  lore: '喜啄嫩黑麦草并在饮水槽旁梳理胸绒，每三日可拾取保暖鹅绒，见生人靠近便伸颈高鸣。',
  category: 'fauna',
  subCategory: 'waterfowl_livestock',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'ranch',
    'goose',
    'waterfowl',
    'avian',
    'livestock',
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
