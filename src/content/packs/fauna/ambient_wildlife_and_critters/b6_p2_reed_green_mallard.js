/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_reed_green_mallard.js
 * Session 5 Phase 2 - Wave P2F21 Seat neon03:
 * `c10_amb_reed_green_mallard` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 芦苇绿野鸭 / Reedbed Green-Headed Mallard.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Buoyant reedbed mallard drake lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across the speckled silver-grey and brown
 *   waterfowl body, warm chestnut breast, crisp narrow white neck ring, glossy
 *   iridescent emerald-green head, and broad flat golden-yellow duck bill.
 * - Strict 4-segment folded wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   featuring the iconic violet-blue wing speculum bordered in black and white,
 *   paired with an upturned black drake tail curl (`tail`).
 * - Broad golden-yellow dabbling/quacking bill carved via `oralSculpt` with
 *   hinged `jaw` (`oral: mouth.meta`).
 * - Sturdy 3-segment waterfowl legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   with webbed orange feet strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   and bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` anchor).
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

export const ASSET_ID = 'c10_amb_reed_green_mallard';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE = 0.008; // 8mm per voxel (~0.33m tall, ~0.50m long, ~0.78m wingspan)

/* ============================================================================
 * 1. Coherent Mallard Drake Plumage & Waterfowl Palettes
 * ========================================================================== */

const HEAD_EMERALD = paint('fur', 0x166e48);
const HEAD_TEAL = paint('fur', 0x1e8a5c);
const RING_WHITE = paint('fur', 0xf4f5f6);
const BREAST_CHESTNUT = paint('fur', 0x7a3420);
const FLANK_GREY = paint('fur', 0xb6b8bc);
const FLANK_SPECKLE = paint('fur', 0x8c8d92);
const BACK_BROWN = paint('fur', 0x5c4c3e);
const SPECULUM_VIOLET = 0x3b48b8;
const RUMP_BLACK = paint('fur', 0x1e2024);
const BILL_YELLOW = paint('ashlar', 0xebc034);
const BILL_NAIL = paint('ashlar', 0x2a2620);
const LEG_ORANGE = paint('ashlar', 0xe67c22);
const WEB_ORANGE = paint('ashlar', 0xd86e1c);
const CLAW_DARK = paint('ashlar', 0x3e2c22);
const EYE_BLACK = 0x121214;

const ORAL_GUM = 0xc26e74;
const ORAL_PALATE = 0xd68288;
const ORAL_TONGUE = 0xe89298;

/* ============================================================================
 * 2. Waterfowl Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.95,
  sway: 0.062,
  lateral: 0.03,
  counter: 0.048,
  tailLag: 0.34,
  crestLag: 0.22,
  breathHz: 0.65,
  breath: 0.013,
  curiosity: 0.32,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.3,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'swim',
  'dive',
  'surface',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Webbed orange duck feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.008 = -0.016m)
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
      at: Object.freeze([0, Number((-1.2 * VOXEL_SIZE).toFixed(5)), Number((13 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Mallard Drake Axial Profile (Tail -> Breast -> Ring -> Bill)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-20, 17.5, 4.0, 3.6],
  [-12, 18.0, 8.8, 7.6],
  [-2, 17.0, 10.6, 9.0],
  [9, 18.0, 9.6, 8.6],
  [15, 23.0, 5.6, 5.6],
  [17, 30.5, 4.6, 4.8],
  [20, 35.5, 5.4, 5.2],
  [25, 34.4, 3.8, 2.8],
  [32, 33.8, 2.8, 1.6],
]);

const MOUTH_LIP = (z) => 33.6 - Math.max(0, (z - 24) * 0.03);

function shadeMallardPlumage(x, y, z, v, u) {
  // Broad golden-yellow duck bill with dark terminal nail
  if (z >= 25) {
    return z >= 31 && Math.abs(x) <= 1 ? BILL_NAIL(x, y, z) : BILL_YELLOW(x, y, z);
  }
  // Glossy emerald-green head & upper neck above the narrow white collar ring
  if (y >= 27 && z >= 14) {
    const sheen = Math.sin(x * 0.7 + y * 0.6);
    return sheen > 0.25 ? HEAD_TEAL(x, y, z) : HEAD_EMERALD(x, y, z);
  }
  // Crisp narrow snow-white mallard neck ring (y = 25..26)
  if (y >= 25 && y <= 26 && z >= 13) {
    return RING_WHITE(x, y, z);
  }
  // Warm chestnut breast in front (z >= 5)
  if (z >= 5) {
    return BREAST_CHESTNUT(x, y, z);
  }
  // Glossy black rump at posterior tail base
  if (z <= -14) {
    return RUMP_BLACK(x, y, z);
  }
  // Brown dorsal saddle & finely speckled silver-grey waterfowl flanks
  if (v > 0.3) return BACK_BROWN(x, y, z);
  const speck = Math.sin(x * 1.4 + z * 0.9) * Math.cos(y * 1.2 - z * 0.7);
  if (Math.abs(u) > 0.45 && speck > 0.35) return FLANK_SPECKLE(x, y, z);
  return FLANK_GREY(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tube Feathers, 4-Segment Speculum Wings, Webbed Feet)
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

function fillMallardWingPanel(point, sx, x0, x1, yBase, zLead, chordStart, chordEnd, panelKind) {
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x += 1) {
    const t = sx > 0 ? (x - xMin) / span : (xMax - x) / span;
    const chord = Math.round(chordStart + (chordEnd - chordStart) * t);
    const camY = Math.round(yBase + Math.sin(t * Math.PI) * 0.9);
    const leadZ = Math.round(zLead - t * (panelKind === 'tip' ? 3.2 : 1.2));

    for (let cz = 0; cz <= chord; cz += 1) {
      const z = leadZ - cz;
      const zt = cz / Math.max(1, chord);
      if (panelKind === 'tip' && t > 0.5 && zt > 0.56 && ((x + cz) % 3 === 0)) continue;
      const thick = zt < 0.28 ? 2 : 1;
      for (let dy = 0; dy < thick; dy += 1) {
        const py = camY - dy;
        let col;
        if (dy === 1 && zt < 0.55) {
          col = RING_WHITE(x, py, z);
        } else if (panelKind === 'inner' && zt >= 0.44 && zt <= 0.84) {
          // Iconic violet-blue mallard wing speculum bordered by black and crisp white bars
          if (zt < 0.5 || zt > 0.78) col = RING_WHITE(x, py, z);
          else if (zt < 0.56 || zt > 0.72) col = RUMP_BLACK(x, py, z);
          else col = SPECULUM_VIOLET;
        } else if (panelKind === 'tip' || zt > 0.66) {
          col = RUMP_BLACK(x, py, z);
        } else if (zt > 0.35) {
          col = BACK_BROWN(x, py, z);
        } else {
          col = FLANK_SPECKLE(x, py, z);
        }
        point(x, py, z, col);
      }
    }
  }
}

function fillWebbedMallardFoot(point, heelX, heelZ) {
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      point(heelX + dx, 0, heelZ + dz, LEG_ORANGE(heelX + dx, 0, heelZ + dz));
      point(heelX + dx, 1, heelZ + dz, LEG_ORANGE(heelX + dx, 1, heelZ + dz));
    }
  }
  const frontToes = [
    [heelX - 4, heelZ + 7],
    [heelX, heelZ + 9],
    [heelX + 4, heelZ + 7],
  ];
  const rays = [];
  for (const [tx, tz] of frontToes) {
    const pts = [];
    const steps = 9;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(heelX + (tx - heelX) * t);
      const pz = Math.round(heelZ + (tz - heelZ) * t);
      point(px, 0, pz, t > 0.85 ? CLAW_DARK(px, 0, pz) : LEG_ORANGE(px, 0, pz));
      if (t < 0.7) point(px, 1, pz, LEG_ORANGE(px, 1, pz));
      pts.push([px, pz]);
    }
    rays.push(pts);
  }
  for (let i = 0; i < rays.length - 1; i += 1) {
    const a = rays[i];
    const b = rays[i + 1];
    for (let j = 2; j < 8; j += 1) {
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
  for (let z = heelZ - 2; z <= heelZ - 1; z += 1) {
    point(heelX, 0, z, LEG_ORANGE(heelX, 0, z));
  }
}

/* ============================================================================
 * 5. Articulated Reedbed Green-Headed Mallard Rig Builder (Lazy)
 * ========================================================================== */

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 33.4, 24],
    lip: MOUTH_LIP,
    tip: 31,
    skin: shadeMallardPlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 14, 1, 0.24, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 14, -1, 0.24, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 18, 1, 0.24, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 18, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -17, 1, 0.24, 2);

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
      const isQuack = clip === 'roar' || clip === 'special' || clip === 'attack_wing_gust';
      const isDabble = clip === 'graze' || clip === 'dive' || clip === 'attack_bite';

      if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        if (isAir || clip === 'attack_wing_gust') {
          const flap =
            clip === 'fly_glide'
              ? 0.08 * Math.sin(t * 1.6)
              : 0.52 * Math.sin(t * 8.5);
          if (n.name.endsWith('_shoulder')) {
            n.rotation.z += s * flap;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.z += s * flap * 0.52;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.z += s * (flap * 0.4 - 0.08);
          } else if (n.name.endsWith('_tip')) {
            n.rotation.z += s * flap * 0.26;
          }
        } else {
          // Neatly folded duck wings revealing the violet speculum along the flanks
          if (n.name.endsWith('_shoulder')) {
            n.rotation.y -= s * 1.22;
            n.rotation.z -= s * 0.56;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.y += s * 0.3;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.y -= s * 0.48;
            n.rotation.z -= s * 0.14;
          } else if (n.name.endsWith('_tip')) {
            n.rotation.y -= s * 0.2;
          }
        }
      } else if (n.name === 'neck') {
        if (isDabble) {
          n.rotation.x += 0.65 + 0.12 * Math.sin(t * 4.5);
        } else if (isAir) {
          n.rotation.x += 0.52;
        }
      } else if (n.name === 'jaw' && (isQuack || isDabble)) {
        n.rotation.x += 0.28 * (0.5 + 0.5 * Math.sin(t * 8.0));
      } else if (n.name === 'tail' && (clip === 'swim' || clip === 'idle')) {
        n.rotation.y += 0.14 * Math.sin(t * 3.8);
      }
    },
  });

  const add = sculptor(builder);

  // 1. Torso: Speckled Silver-Grey Flanks, Brown Back & Warm Chestnut Breast
  add('torso', 'root', [0, 17, -2], [-12, 7, -21], [12, 27, 19], ({ loft }) => {
    loft(BODY_PROFILE, -18, 14, shadeMallardPlumage);
    torsoToNeckPlug.draw(loft, BREAST_CHESTNUT);
  });

  // 2. Neck: Crisp Narrow White Ring & Glossy Emerald Drake Neck
  add('neck', 'torso', [0, 23, 14], [-7, 18, 9], [7, 36, 23], ({ point, loft }) => {
    loft(BODY_PROFILE, 14, 18, shadeMallardPlumage);
    neckToTorsoPlug.draw(loft, BREAST_CHESTNUT);
    neckToHeadPlug.draw(loft, HEAD_EMERALD);
    fillTaperedTube(point, 0, 23, 14, 0, 34, 18, 5.2, 4.6, (x, y, z) =>
      y >= 27 ? HEAD_EMERALD(x, y, z) : y >= 25 ? RING_WHITE(x, y, z) : BREAST_CHESTNUT(x, y, z),
    );
  });

  // 3. Head: Glossy Iridescent Emerald Head, Dark Eyes & Broad Golden-Yellow Upper Bill
  add('head', 'neck', [0, 35, 18], [-7, 30, 13], [7, 41, 33], ({ point, loft }) => {
    loft(BODY_PROFILE, 18, 32, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, HEAD_EMERALD);

    // Glossy dark mallard eyes
    for (const sx of [-1, 1]) {
      const ex = sx * 5;
      point(ex, 36, 22, EYE_BLACK);
      point(ex, 36, 23, EYE_BLACK);
      point(ex, 37, 22, EYE_BLACK);
    }
  });

  // 4. Jaw: Articulated Lower Flat Duck Bill
  add('jaw', 'head', [0, 33, 24], [-4, 31, 23], [4, 35, 32], ({ point, rod, loft }) => {
    mouth.condyle({ rod });
    loft(BODY_PROFILE, 24, 31, mouth.lower);
    mouth.dentition({ point }, false);
  });

  // 5. Upturned Drake Tail Curl (`tail`)
  add('tail', 'torso', [0, 18, -17], [-6, 15, -31], [6, 27, -12], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, RUMP_BLACK);
    // White outer tail feathers
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, sx * 2, 18, -17, sx * 4, 21, -28, 1.8, 1.0, (x, y, z) =>
        RING_WHITE(x, y, z),
      );
    }
    // Signature glossy black upturned drake tail curl
    fillTaperedTube(point, 0, 19, -17, 0, 23, -29, 2.2, 1.2, (x, y, z) =>
      RUMP_BLACK(x, y, z),
    );
    fillTaperedTube(point, 0, 23, -29, 0, 26, -26, 1.2, 0.9, (x, y, z) =>
      RUMP_BLACK(x, y, z),
    );
  });

  // 6. Strict 4-Segment Folding Wings with Violet-Blue Speculum (`wing_{L,R}_*`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 10;
    const inX = sx * 15;
    const wrX = sx * 27;
    const tpX = sx * 38;
    const endX = sx * 48;

    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [shX, 19, 4],
      [Math.min(shX, inX) - 2, 14, -10],
      [Math.max(shX, inX) + 2, 23, 8],
      ({ point }) => {
        fillMallardWingPanel(point, sx, shX, inX, 20, 5, 11, 13, 'shoulder');
      },
    );

    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [inX, 19, 3],
      [Math.min(inX, wrX) - 2, 14, -13],
      [Math.max(inX, wrX) + 2, 23, 7],
      ({ point }) => {
        fillMallardWingPanel(point, sx, inX, wrX, 20, 4, 13, 13, 'inner');
      },
    );

    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [wrX, 19, 3],
      [Math.min(wrX, tpX) - 2, 14, -13],
      [Math.max(wrX, tpX) + 2, 23, 6],
      ({ point }) => {
        fillMallardWingPanel(point, sx, wrX, tpX, 20, 3, 13, 10, 'wrist');
      },
    );

    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [tpX, 19, 2],
      [Math.min(tpX, endX) - 2, 15, -12],
      [Math.max(tpX, endX) + 2, 22, 4],
      ({ point }) => {
        fillMallardWingPanel(point, sx, tpX, endX, 20, 2, 9, 4, 'tip');
      },
    );
  }

  // 7. Sturdy Waterfowl Legs & Webbed Orange Feet (`leg_{L,R}_upper -> lower -> foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 5;
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 11, -3],
      [lx - 3, 6, -6],
      [lx + 3, 14, 1],
      ({ point }) => {
        fillTaperedTube(point, lx, 12, -3, lx, 7, -4, 2.4, 1.4, (x, y, z, t) =>
          t < 0.65 ? FLANK_GREY(x, y, z) : LEG_ORANGE(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 7, -4],
      [lx - 2, 1, -6],
      [lx + 2, 8, 1],
      ({ point }) => {
        fillTaperedTube(point, lx, 7, -4, lx, 2, -2, 1.3, 1.15, (x, y, z) =>
          LEG_ORANGE(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, -2],
      [lx - 6, 0, -5],
      [lx + 6, 3, 9],
      ({ point }) => {
        fillWebbedMallardFoot(point, lx, -2);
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
  min: Object.freeze({ x: -0.4, y: 0, z: -0.26 }),
  max: Object.freeze({ x: 0.4, y: 0.34, z: 0.27 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.12, y: 0, z: -0.24 }),
      max: Object.freeze({ x: 0.12, y: 0.33, z: 0.26 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.2 * VOXEL_SIZE).toFixed(5)), Number((13 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, 0.064, -0.096]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 85000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c10_amb_reed_green_mallard',
  kind: 'creature_portrait',
  coatHex: 0x166e48,
  eyeHex: 0xebc034,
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
    name: '芦苇绿野鸭',
    nameEn: 'Reedbed Green-Headed Mallard',
    lore: '游弋在湖湾芦苇丛与缓流河道间的常见游禽，雄鸭头颈泛着翠绿光泽，白颈环衔栗红胸羽与紫蓝翼镜，喜在浅水滤食水草籽。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'c10_ambient_wildlife', 'mallard', 'duck', 'waterfowl', 'avian'],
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
  name: '芦苇绿野鸭',
  nameEn: 'Reedbed Green-Headed Mallard',
  lore: '游弋在湖湾芦苇丛与缓流河道间的常见游禽，雄鸭头颈泛着翠绿光泽，白颈环衔栗红胸羽与紫蓝翼镜，喜在浅水滤食水草籽。',
  category: 'fauna',
  subCategory: 'waterfowl',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'mallard',
    'duck',
    'waterfowl',
    'avian',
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
