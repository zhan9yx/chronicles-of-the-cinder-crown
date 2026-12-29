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
 *   and bipedal `motionFit` (`preset: 'avian'`, L/R contacts + `muzzle` anchor).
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
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_reed_green_mallard';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE = 0.008; // 8mm per voxel (~0.33m tall, ~0.50m long, ~0.78m wingspan)

/* ============================================================================
 * 1. Coherent Mallard Drake Plumage & Waterfowl Palettes
 * ========================================================================== */

const HEAD_EMERALD = paint('feather', 0x166e48);
const HEAD_TEAL = paint('feather', 0x1e8a5c);
const RING_WHITE = paint('feather', 0xf4f5f6);
const BREAST_CHESTNUT = paint('feather', 0x7a3420);
const FLANK_GREY = paint('feather', 0xb6b8bc);
const FLANK_SPECKLE = paint('feather', 0x8c8d92);
const BACK_BROWN = paint('feather', 0x5c4c3e);
const SPECULUM_VIOLET = 0x3b48b8;
const RUMP_BLACK = paint('feather', 0x1e2024);
const BILL_YELLOW = paint('plaster', 0xebc034);
const BILL_SHADOW = paint('plaster', 0xc9961e);
const BILL_NAIL = paint('plaster', 0x2a2620);
const LEG_ORANGE = paint('scale', 0xe67c22);
const WEB_ORANGE = paint('scale', 0xd86e1c);
const CLAW_DARK = paint('plaster', 0x3e2c22);
const EYE_BLACK = 0x121214;

const ORAL_GUM = 0xc26e74;
const ORAL_PALATE = 0xd68288;
const ORAL_TONGUE = 0xe89298;

/* ============================================================================
 * 2. Waterfowl Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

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

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.52,
  sway: 0.105,
  lateral: 0.06,
  counter: 0.075,
  tailLag: 0.34,
  crestLag: 0.22,
  breathHz: 0.65,
  breath: 0.013,
  curiosity: 0.32,
  windup: 0.22,
  strike: 0.18,
  recovery: 0.34,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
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
  preset: 'avian',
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

const MALLARD_JOINT_LIMITS = Object.freeze({
  neck: jointLimits('neck', false, { rx: [-0.45, 0.65], ry: [-0.6, 0.6], rz: [-0.24, 0.24], bend: 0.65 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.52], ry: [-0.58, 0.58], rz: [-0.24, 0.24], bend: 0.58 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.18, 0.52] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.52, 0.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  leg_L_lower: Object.freeze({ rx: Object.freeze([-1.1, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
  leg_R_lower: Object.freeze({ rx: Object.freeze([-1.1, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
});

export function build(ctx = {}) {
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 14, 1, 0.24, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 14, -1, 0.24, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 18, 1, 0.24, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 18, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -17, 1, 0.24, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { back: 21, tip: 27, palate: 0xd4847e, tongue: 0xe29892, throat: 0x4a1f26 },
    limits: MALLARD_JOINT_LIMITS,
    solve(n, t, clip) {
      const isAir =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'fly_glide' ||
        clip === 'takeoff';
      const isQuack = clip === 'roar' || clip === 'special' || clip === 'attack_wing_gust';
      const isDive = clip === 'dive';
      const isDabble = clip === 'graze';
      const isAttackBite = clip === 'attack_bite' || clip === 'attack';
      const isWalk = clip === 'walk' || clip === 'run';

      if (n.name === 'torso' && isDive) {
        n.rotation.x += 0.62 + 0.10 * Math.sin(t * 4.5);
      } else if (n.name === 'neck') {
        if (isDive) {
          n.rotation.x += 0.85 + 0.14 * Math.sin(t * 4.5);
        } else if (isDabble) {
          n.rotation.x += 0.56 + 0.12 * Math.sin(t * 5.0);
        } else if (isAttackBite) {
          n.rotation.x += 0.36 * Math.sin(t * 6.0);
        } else if (isAir) {
          n.rotation.x += 0.52;
        } else if (isWalk) {
          n.rotation.x += 0.18 * Math.sin(t * 14.0);
        }
      } else if (n.name === 'head' && isWalk) {
        n.rotation.x -= 0.14 * Math.sin(t * 14.0);
      } else if (n.name === 'head' && isDive) {
        n.rotation.x += 0.38;
      } else if (n.name === 'jaw' && (isQuack || isDabble || isAttackBite)) {
        n.rotation.x += 0.24 * (0.5 + 0.5 * Math.sin(t * 8.0));
      } else if (n.name === 'tail' && isDive) {
        n.rotation.x -= 0.48;
      } else if (n.name === 'tail' && (clip === 'swim' || clip === 'idle' || isWalk)) {
        n.rotation.y += (isWalk ? 0.18 : 0.14) * Math.sin(t * 7.0);
      } else if ((n.name === 'wing_L_shoulder' || n.name === 'wing_R_shoulder') && isDive) {
        const s = n.name.includes('_L_') ? -1 : 1;
        n.rotation.z += s * 0.22;
      }
    },
  });
  {
    const _origBone = builder.bone.bind(builder);
    const _w13Primary = (bn) => {
    if (bn === 'jaw') return 'plaster';
    if (bn.startsWith('foot_') || bn.endsWith('_lower')) return 'scale';
    return 'feather';
    };
    const _w13Lut = new Map([
      [0x166e48, 'feather'], // HEAD_EMERALD
      [0x1e8a5c, 'feather'], // HEAD_TEAL
      [0xf4f5f6, 'feather'], // RING_WHITE
      [0x7a3420, 'feather'], // BREAST_CHESTNUT
      [0xb6b8bc, 'feather'], // FLANK_GREY
      [0x8c8d92, 'feather'], // FLANK_SPECKLE
      [0x5c4c3e, 'feather'], // BACK_BROWN
      [0x3b48b8, 'feather'], // SPECULUM_VIOLET
      [0x1e2024, 'feather'], // RUMP_BLACK
      [0xebc034, 'plaster'], // BILL_YELLOW
      [0xc9961e, 'plaster'], // BILL_SHADOW
      [0x2a2620, 'plaster'], // BILL_NAIL
      [0xe67c22, 'scale'],   // LEG_ORANGE
      [0xd86e1c, 'scale'],   // WEB_ORANGE
      [0x3e2c22, 'plaster'], // CLAW_DARK
      [0xc26e74, 'skin_living'], // ORAL_GUM
      [0xd68288, 'skin_living'], // ORAL_PALATE
      [0xe89298, 'skin_living'], // ORAL_TONGUE
    ]);
    const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
      if (_w13Lut.has(rgb)) return _w13Lut.get(rgb);
      if (bn.startsWith('foot_') && y <= 1) return 'scale';
      return p;
    };
    builder.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          const strideY = g._strideY ?? (dx * dz);
          for (let y = 0; y < dy; y++) {
            for (let z = 0; z < dz; z++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * strideY;
                const val = cells[idx];
                if (!val || (val >>> 24) !== 1) continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _p) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

  const { part: add, eyeBox } = createEyeSculptor(builder);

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

  // 3. Head: Glossy Iridescent Emerald Head, Dark Eyes & Clean Flat Golden-Yellow Upper Bill
  add('head', 'neck', [0, 35, 18], [-8, 30, 12], [8, 42, 34], ({ point, loft }) => {
    const roofAt = (x) => (Math.abs(x) <= 1 ? 36 : 34);
    const inRoofCut = (x, y, z) => z >= 23 && z <= 24 && Math.abs(x) <= 2 && y < roofAt(x);
    loft(BODY_PROFILE, 18, 25, (x, y, z, v, u, d) => (inRoofCut(x, y, z) ? null : shadeMallardPlumage(x, y, z, v, u, d)));
    headToNeckPlug.draw(loft, HEAD_EMERALD);

    // Clean broad flat spatulate golden-yellow upper duck bill with refined rounded nail tip
    for (let z = 25; z <= 33; z += 1) {
      const t = (z - 25) / 8;
      const halfW = t < 0.72 ? 3 : z === 33 ? 1 : 2;
      const yTop = z <= 27 ? 36 : 35;
      for (let x = -halfW; x <= halfW; x += 1) {
        for (let y = 34; y <= yTop; y += 1) {
          const isNail = z === 33 && x === 0 && y === 34;
          const isTipShade = z === 32 && Math.abs(x) <= 1 && y === 34;
          point(x, y, z, isNail ? BILL_NAIL(x, y, z) : isTipShade ? BILL_SHADOW(x, y, z) : BILL_YELLOW(x, y, z));
        }
      }
    }

    // Stylized avian eyes (`eye_cornea`) with emerald orbital rim (`eyelid_skin`)
    // Near LOD0 = Option 2 (warm catchlight + dark pupil + amber-brown iris); Far LOD1 = Option 1
    const isNearLod = (ctx.lodLevel ?? ctx.lod ?? 0) < 1;
    for (const sx of [-1, 1]) {
      eyeBox(sx * 4, 38, 21, sx * 5, 39, 24, HEAD_EMERALD, 'eyelid_skin');
      eyeBox(sx * 4, 35, 21, sx * 5, 35, 24, HEAD_EMERALD, 'eyelid_skin');
      eyeBox(sx * 4, 36, 22, sx * 5, 37, 23, (x, y, z) => {
        if (isNearLod) {
          if (y === 37 && z === 23 && Math.abs(x) === 5) return 0xf4eee2; // warm ivory catchlight
          if (y === 37 && z === 22) return 0x141216; // bounded dark pupil
          if (y === 36 && z === 23) return 0x5a3e24; // warm amber iris
          return 0x362414; // shaded iris
        }
        return (y === 37 && z === 23 && Math.abs(x) === 5) ? 0xf4eee2 : EYE_BLACK;
      }, 'eye_cornea');
    }
    // Strictly enclosed interior throat bulkhead + interior-only vaulted palate behind bill base
    for (let z = 20; z <= 21; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 31; y <= 35; y += 1) point(x, y, z, 0x4a1f26);
        point(x, 30, z, HEAD_EMERALD(x, 30, z));
      }
      for (const sx of [-3, 3]) {
        for (let y = 31; y <= 35; y += 1) point(sx, y, z, HEAD_EMERALD(sx, y, z));
      }
    }
    for (let z = 23; z <= 24; z += 1) {
      point(0, 36, z, 0xd4847e);
      point(0, 37, z, HEAD_EMERALD(0, 37, z));
      for (const sx of [-1, 1]) point(sx, 36, z, HEAD_EMERALD(sx, 36, z));
      for (const sx of [-2, 2]) point(sx, 34, z, HEAD_EMERALD(sx, 34, z));
    }
  });

  // 4. Jaw: Articulated Clean Flat Lower Duck Bill
  add('jaw', 'head', [0, 33, 20], [-4, 28, 20], [4, 34, 34], ({ point }) => {
    // Solid TMJ hinge anchor inside head throat bulkhead
    for (let z = 20; z <= 22; z += 1) {
      for (let x = -1; x <= 1; x += 1) {
        for (let y = 32; y <= 33; y += 1) point(x, y, z, HEAD_EMERALD(x, y, z));
      }
    }
    // Interior-only tongue at bill base (z = 23..24), enclosed by emerald chin floor & outer walls
    for (let z = 23; z <= 24; z += 1) {
      point(0, 30, z, HEAD_EMERALD(0, 30, z));
      point(0, 31, z, 0xe29892);
      for (const sx of [-1, 1]) point(sx, 31, z, HEAD_EMERALD(sx, 31, z));
      for (const sx of [-2, 2]) {
        for (let y = 31; y <= 33; y += 1) point(sx, y, z, z === 23 ? HEAD_EMERALD(sx, y, z) : BILL_SHADOW(sx, y, z));
      }
    }
    for (let x = -1; x <= 1; x += 1) point(x, 31, 25, HEAD_EMERALD(x, 31, 25));
    for (let z = 25; z <= 32; z += 1) {
      const t = (z - 23) / 9;
      const halfW = t < 0.68 ? 2 : 1;
      const yBot = z <= 26 ? 32 : 33;
      for (let x = -halfW; x <= halfW; x += 1) {
        for (let y = yBot; y <= 33; y += 1) {
          const col = y === yBot ? BILL_SHADOW(x, y, z) : BILL_YELLOW(x, y, z);
          point(x, y, z, col);
        }
      }
    }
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

  // 6. Strict 4-Segment Solid Folded Wings with Violet-Blue Speculum (`wing_{L,R}_*`)
  // Hugs the speckled flanks cleanly along -Z without hollow protruding back frames.
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xPad = (a, b) => (sx < 0 ? [-b, -a] : [a, b]);

    const [sx0, sx1] = xPad(8, 15);
    add(`wing_${sideName}_shoulder`, 'torso', [sx * 10, 19, 4], [sx0, 13, -3], [sx1, 26, 8], ({ point }) => {
      for (let z = -2; z <= 6; z += 1) {
        const t = (6 - z) / 8;
        const [, rx] = BODY_PROFILE(z);
        const yBot = Math.round(15.2 - t * 0.8);
        const yTop = Math.round(22.6 + Math.sin(t * Math.PI) * 1.4);
        for (let y = yBot; y <= yTop; y += 1) {
          const bulge = Math.max(0, 1.4 - Math.abs(y - 19) * 0.25);
          const xOut = Math.round(rx + 1.0 + bulge);
          for (let d = 0; d <= 1; d += 1) {
            const px = sx * (xOut - d);
            const col = y >= yTop - 1 ? BACK_BROWN(px, y, z) : FLANK_SPECKLE(px, y, z);
            point(px, y, z, col);
          }
        }
      }
    });

    const [ix0, ix1] = xPad(7, 14);
    add(`wing_${sideName}_inner`, `wing_${sideName}_shoulder`, [sx * 11, 19, -1], [ix0, 13, -10], [ix1, 26, 2], ({ point }) => {
      for (let z = -9; z <= 0; z += 1) {
        const t = (0 - z) / 9;
        const [, rx] = BODY_PROFILE(z);
        const yBot = Math.round(14.8 + t * 0.6);
        const yTop = Math.round(23.4 - t * 1.0);
        for (let y = yBot; y <= yTop; y += 1) {
          const bulge = Math.max(0, 1.4 - Math.abs(y - 19) * 0.24);
          const xOut = Math.round(rx + 0.7 + bulge);
          const isSpecZ = z >= -7 && z <= -2;
          for (let d = 0; d <= 2; d += 1) {
            const px = sx * (xOut - d);
            let col = FLANK_SPECKLE(px, y, z);
            if (isSpecZ && y >= 17 && y <= 21) {
              if (y === 17 || y === 21) col = RING_WHITE(px, y, z);
              else if (y === 18) col = RUMP_BLACK(px, y, z);
              else col = SPECULUM_VIOLET;
            } else if (y >= yTop - 1) {
              col = BACK_BROWN(px, y, z);
            } else if (y <= yBot + 1) {
              col = FLANK_GREY(px, y, z);
            }
            point(px, y, z, col);
          }
        }
      }
    });

    const [wx0, wx1] = xPad(5, 13);
    add(`wing_${sideName}_wrist`, `wing_${sideName}_inner`, [sx * 10, 19, -8], [wx0, 13, -17], [wx1, 25, -6], ({ point }) => {
      for (let z = -16; z <= -7; z += 1) {
        const t = (-7 - z) / 9;
        const [, rx] = BODY_PROFILE(z);
        const yBot = Math.round(15.6 + t * 1.6);
        const yTop = Math.round(22.4 - t * 1.8);
        const xOut = Math.round(rx + 0.9 - t * 0.4);
        for (let y = yBot; y <= yTop; y += 1) {
          for (let d = 0; d <= 2; d += 1) {
            const px = sx * (xOut - d);
            const col = y === yBot
              ? RING_WHITE(px, y, z)
              : z <= -12
                ? RUMP_BLACK(px, y, z)
                : BACK_BROWN(px, y, z);
            point(px, y, z, col);
          }
        }
      }
    });

    const [tx0, tx1] = xPad(2, 10);
    add(`wing_${sideName}_tip`, `wing_${sideName}_wrist`, [sx * 7, 19, -15], [tx0, 15, -23], [tx1, 23, -12], ({ point }) => {
      fillTaperedTube(point, sx * 7.2, 19.2, -14.2, sx * 3.8, 19.6, -21.8, 2.0, 1.0, (x, y, z) =>
        RUMP_BLACK(x, y, z),
      );
    });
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
        fillTaperedTube(point, lx, 7, -4, lx, 1, -2, 1.35, 1.25, (x, y, z) =>
          LEG_ORANGE(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, -2],
      [lx - 6, 0, -5],
      [lx + 6, 6, 9],
      ({ point }) => {
        fillTaperedTube(point, lx, 5.5, -2.5, lx, 1.5, -2, 1.35, 1.2, (x, y, z) =>
          LEG_ORANGE(x, y, z),
        );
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
  min: Object.freeze({ x: -0.14, y: 0, z: -0.26 }),
  max: Object.freeze({ x: 0.14, y: 0.34, z: 0.28 }),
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
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.expressionSpec = EXPRESSION_SPEC;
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

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'poultry_waterfowl_songbird',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  speciesRigTarget: 'avian_face',
  speciesClade: 'poultry_waterfowl_songbird',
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
export const speciesTaxonomy = SPECIES_TAXONOMY;
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.04, 0.008, 0.032]),
      max: Object.freeze([-0.024, 0.024, 0.048]),
    }),
    center: Object.freeze([-0.032, 0.016, 0.04]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x5a3e24,
    eyelidHex: 0x1e5c3e,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0.008, 0.032]),
      max: Object.freeze([0.04, 0.024, 0.048]),
    }),
    center: Object.freeze([0.032, 0.016, 0.04]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x5a3e24,
    eyelidHex: 0x1e5c3e,
    nocturnal: false,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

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
  creatureMeta: Object.freeze({
    ...CREATURE_META,
    speciesTaxonomy: SPECIES_TAXONOMY,
    expressionSpec: EXPRESSION_SPEC,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  createInstance,
  buildVisual,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
