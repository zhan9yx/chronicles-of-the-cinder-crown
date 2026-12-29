/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_shoal_white_egret.js
 * Session 5 Phase 2 - Wave P2F22 Seat neon03:
 * `c10_amb_shoal_white_egret` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 浅滩白鹭鸟 / Shoal Wading White Egret.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Graceful shoal-wading white egret lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across a streamlined snow-white body, slender
 *   multi-segment S-curved neck (`neck_1 -> neck_2 -> head`), delicate trailing
 *   occipital crown and cascading scapular aigrette plumes, and long sharp
 *   golden-yellow dagger bill.
 * - Strict 4-segment folded wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with snow-white coverts, pearl-silver underwing shading, and stepped
 *   primary flight feathers.
 * - Long sharp dagger-like fishing bill articulated via `oralSculpt` with
 *   hinged `jaw` (`oral: mouth.meta`) for spear-fishing strikes.
 * - Tall slender charcoal-black wading legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   ending in bright yellow spreading 4-toed feet strictly grounded at `y = 0`
 *   (`groundOffsetY = 0`) and bipedal `motionFit` (`preset: 'avian'`).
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
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_shoal_white_egret';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE = 0.009; // 9mm per voxel (~0.74m tall, ~0.58m long, ~0.79m wingspan)

/* ============================================================================
 * 1. Coherent White Egret Plumage & Wader Palettes
 * ========================================================================== */

const PLUME_SNOW = paint('feather', 0xf6f8fa);
const PLUME_CREAM = paint('feather', 0xeeefe8);
const PLUME_PEARL = paint('feather', 0xdbe2ea);
const PLUME_SILVER = paint('feather', 0xc4ceda);
const AIGRETTE_SILK = paint('feather', 0xfbfcfd);
const BILL_GOLD = paint('plaster', 0xeab02a);
const BILL_TIP = paint('plaster', 0x4a3d24);
const LORE_LIME = paint('plaster', 0xcad648);
const LEG_CHARCOAL = paint('scale', 0x25282e);
const LEG_SLATE = paint('scale', 0x353942);
const TOE_YELLOW = paint('scale', 0xf2c428);
const TOE_AMBER = paint('scale', 0xd9a41e);
const CLAW_DARK = paint('plaster', 0x2b241d);
const EYE_IRIS = 0xf4cf36;
const EYE_PUPIL = 0x111216;

const ORAL_GUM = 0xc6787e;
const ORAL_PALATE = 0xd98d93;
const ORAL_TONGUE = 0xea9ca2;

/* ============================================================================
 * 2. Wading Egret Motion Profile, Bipedal Contact Fit & Action Repertoire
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
  idle: 'perch',
  strideHz: 1.72,
  sway: 0.044,
  lateral: 0.014,
  counter: 0.056,
  tailLag: 0.3,
  crestLag: 0.24,
  breathHz: 0.58,
  breath: 0.011,
  curiosity: 0.36,
  windup: 0.22,
  strike: 0.12,
  recovery: 0.28,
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

// Spreading yellow feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.009 = -0.018m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2.5 * VOXEL_SIZE).toFixed(5));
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
      at: Object.freeze([
        0,
        Number((-0.6 * VOXEL_SIZE).toFixed(5)),
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'crown',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((3.2 * VOXEL_SIZE).toFixed(5)),
        Number((-2 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous White Egret Axial Profile (Rump -> Torso -> S-Neck -> Dagger Bill)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-17, 41.0, 2.8, 2.5],
  [-10, 42.5, 6.2, 5.4],
  [-1, 41.5, 7.6, 6.6],
  [8, 43.0, 6.6, 6.0],
  [13, 48.0, 3.6, 3.6],
  [16, 61.5, 2.5, 2.6],
  [19, 75.5, 2.3, 2.4],
  [22, 77.2, 3.2, 3.0],
  [26, 76.2, 1.8, 1.5],
  [36, 75.6, 0.9, 0.8],
]);

const MOUTH_LIP = (z) => 75.8 - Math.max(0, (z - 25) * 0.04);

function shadeEgretPlumage(x, y, z, v, u) {
  // Long sharp golden-yellow dagger bill with dark tip
  if (z >= 26) {
    return z >= 34 ? BILL_TIP(x, y, z) : BILL_GOLD(x, y, z);
  }
  // Vivid lime-yellow bare lores between eye and bill base
  if (z >= 24 && z <= 25 && y >= 75 && y <= 77 && Math.abs(x) >= 1) {
    return LORE_LIME(x, y, z);
  }
  // Bright silky white dorsal mantle & crown
  if (v > 0.35) {
    return ((x + z) & 1) === 0 ? AIGRETTE_SILK(x, y, z) : PLUME_SNOW(x, y, z);
  }
  // Cool pearl shadow along lower belly
  if (v < -0.5) {
    return PLUME_PEARL(x, y, z);
  }
  // Warm ivory-cream tint along mid-flanks
  if (Math.abs(u) > 0.65 && y < 44) {
    return PLUME_CREAM(x, y, z);
  }
  return PLUME_SNOW(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, 4-Segment Egret Wings, Spreading Yellow Feet)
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

function fillWingPlumeSlab(point, x0, x1, yTop, zLead0, zLead1, chord0, chord1, thick, isTip) {
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x += 1) {
    const u = x0 <= x1 ? (x - xMin) / span : (xMax - x) / span;
    const zLead = Math.round(zLead0 + (zLead1 - zLead0) * u);
    const chord = Math.max(2, Math.round(chord0 + (chord1 - chord0) * u));
    const zTrail = zLead - chord + 1;
    const camber = Math.round(Math.sin(u * Math.PI) * (isTip ? 0.4 : 0.9));

    for (let z = zTrail; z <= zLead; z += 1) {
      const v = (z - zTrail) / Math.max(1, zLead - zTrail);
      const localThick = v > 0.5 ? thick : 1;
      for (let dy = 0; dy < localThick; dy += 1) {
        const py = yTop + camber - dy;
        let col;
        if (dy === localThick - 1 && v < 0.72) {
          col = isTip ? PLUME_SILVER(x, py, z) : PLUME_PEARL(x, py, z);
        } else if (isTip || v < 0.25) {
          col = AIGRETTE_SILK(x, py, z);
        } else {
          col = PLUME_SNOW(x, py, z);
        }
        point(x, py, z, col);
      }
    }

    // Stepped flight feather tips along trailing edge of outer wing
    if (isTip && (Math.abs(x - x0) % 2 === 0)) {
      point(x, yTop + camber, zTrail - 1, AIGRETTE_SILK(x, yTop + camber, zTrail - 1));
      point(x, yTop + camber, zTrail - 2, PLUME_PEARL(x, yTop + camber, zTrail - 2));
    }
  }
}

function fillSpreadingEgretFoot(point, heelX, heelZ) {
  // Bright yellow ankle-to-sole pad strictly grounded at y = 0..1
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      point(heelX + dx, 0, heelZ + dz, TOE_YELLOW(heelX + dx, 0, heelZ + dz));
      point(heelX + dx, 1, heelZ + dz, TOE_AMBER(heelX + dx, 1, heelZ + dz));
    }
  }

  // Three long spreading forward toes for mudflat/shoal balance
  const forwardToes = [
    [heelX - 4, heelZ + 6],
    [heelX, heelZ + 8],
    [heelX + 4, heelZ + 6],
  ];
  for (const [tx, tz] of forwardToes) {
    const steps = 8;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(heelX + (tx - heelX) * t);
      const pz = Math.round(heelZ + (tz - heelZ) * t);
      const col = t > 0.85 ? CLAW_DARK(px, 0, pz) : TOE_YELLOW(px, 0, pz);
      point(px, 0, pz, col);
      if (t < 0.35) {
        point(px, 1, pz, TOE_AMBER(px, 1, pz));
      }
    }
  }

  // Long rear balancing hallux toe
  for (let i = 1; i <= 4; i += 1) {
    const pz = heelZ - i;
    point(heelX, 0, pz, i === 4 ? CLAW_DARK(heelX, 0, pz) : TOE_AMBER(heelX, 0, pz));
  }
}

/* ============================================================================
 * 5. Articulated Shoal White Egret Rig Builder (Lazy)
 * ========================================================================== */

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 75.5, 22],
    lip: MOUTH_LIP,
    tip: 31,
    skin: shadeEgretPlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeck1Plug = loftSocketPlug(BODY_PROFILE, 12, 1, 0.2, 2);
  const neck1ToTorsoPlug = loftSocketPlug(BODY_PROFILE, 12, -1, 0.2, 2);
  const neck1ToNeck2Plug = loftSocketPlug(BODY_PROFILE, 16, 1, 0.2, 2);
  const neck2ToNeck1Plug = loftSocketPlug(BODY_PROFILE, 16, -1, 0.2, 2);
  const neck2ToHeadPlug = loftSocketPlug(BODY_PROFILE, 19, 1, 0.2, 2);
  const headToNeck2Plug = loftSocketPlug(BODY_PROFILE, 19, -1, 0.2, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -14, 1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 21, tip: 27 },
    solve(n, t, clip) {
      const isAir =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'fly_glide' ||
        clip === 'takeoff' ||
        clip === 'land';
      const isStrike = clip === 'attack_bite' || clip === 'attack' || clip === 'special';
      const isGraze = clip === 'graze';

      if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        if (isAir || clip === 'attack_wing_gust') {
          const flap =
            clip === 'fly_glide'
              ? 0.07 * Math.sin(t * 1.5)
              : 0.56 * Math.sin(t * 5.8);
          if (n.name.endsWith('_shoulder')) {
            n.rotation.z += s * flap;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.z += s * flap * 0.48;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.z += s * (flap * 0.4 - 0.08);
          } else if (n.name.endsWith('_tip')) {
            n.rotation.z += s * flap * 0.28;
          }
        } else {
          // Neatly folded snow-white wings tucked smoothly along the flanks
          if (n.name.endsWith('_shoulder')) {
            n.rotation.y -= s * 1.2;
            n.rotation.z -= s * 0.56;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.y += s * 0.3;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.y -= s * 0.46;
            n.rotation.z -= s * 0.14;
          } else if (n.name.endsWith('_tip')) {
            n.rotation.y -= s * 0.18;
          }
        }
      } else if (n.name === 'neck_1') {
        if (isStrike) {
          const snap = Math.pow(Math.max(0, Math.sin(t * 5.4)), 2);
          n.rotation.x += 0.66 * snap;
        } else if (isGraze) {
          n.rotation.x += 0.34 + 0.08 * Math.sin(t * 2.8);
        } else if (isAir) {
          // Classic egret/heron retracted S-curve neck in flight
          n.rotation.x -= 0.32;
        }
      } else if (n.name === 'neck_2') {
        if (isStrike) {
          const snap = Math.pow(Math.max(0, Math.sin(t * 5.4)), 2);
          n.rotation.x += 0.38 * snap;
        } else if (isGraze) {
          n.rotation.x += 0.22 + 0.06 * Math.sin(t * 3.6);
        } else if (isAir) {
          n.rotation.x += 0.48;
        }
      } else if (n.name === 'jaw' && (isStrike || isGraze || clip === 'roar')) {
        n.rotation.x += 0.3 * (0.5 + 0.5 * Math.sin(t * 6.5));
      } else if (n.name === 'leg_R_upper' && clip === 'sleep') {
        n.rotation.x += 0.55;
      } else if (n.name === 'leg_R_lower' && clip === 'sleep') {
        n.rotation.x -= 0.95;
      }
    },
  });

  const _egretPal = [
    0xf6f8fa, 'feather', 0xeeefe8, 'feather', 0xdbe2ea, 'feather', 0xc4ceda, 'feather', 0xfbfcfd, 'feather',
    0xeab02a, 'plaster', 0x4a3d24, 'plaster', 0x2b241d, 'plaster',
    0xcad648, 'skin_living', 0xc6787e, 'skin_living', 0xd98d93, 'skin_living', 0xea9ca2, 'skin_living',
    0x25282e, 'scale', 0x353942, 'scale', 0xf2c428, 'scale', 0xd9a41e, 'scale',
  ];
  _i6w13WrapRigMaterials(builder, 'feather', (bn, p) => {
    const rgb = ((p.r & 255) << 16) | ((p.g & 255) << 8) | (p.b & 255);
    const mat = _i6w13SemPick(rgb, _egretPal, 'feather');
    if (/beak|bill|jaw/i.test(bn) && mat === 'scale') return 'plaster';
    return mat;
  });

  const { part: add, eyeBox, eyeSet } = createEyeSculptor(builder);

  // 1. Torso: Streamlined Snow-White Body + Cascading Scapular Aigrette Plumes
  add('torso', 'root', [0, 42, -1], [-10, 33, -24], [10, 52, 16], ({ point, loft }) => {
    loft(BODY_PROFILE, -16, 12, shadeEgretPlumage);
    torsoToNeck1Plug.draw(loft, PLUME_SNOW);

    // Delicate lacy scapular aigrette plumes arching along upper back and cascading past rump
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 16; i += 1) {
        const t = i / 15;
        const z = Math.round(3 - i * 1.45);
        const x = Math.round(sx * (2.2 + 2.4 * Math.sin(t * Math.PI * 0.9)));
        const y = Math.round(47.5 + 1.8 * Math.sin(t * Math.PI * 0.75) - 3.6 * t * t);
        point(x, y, z, AIGRETTE_SILK(x, y, z));
        if (i >= 4 && (i % 2 === 0)) {
          point(x + sx, y - 1, z, PLUME_SNOW(x + sx, y - 1, z));
        }
      }
    }

    // Soft filamentous pectoral plumes at lower breast
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = 0; dy < 5; dy += 1) {
        if (Math.abs(dx) + dy <= 4) {
          point(dx, 42 - dy, 12 - Math.floor(dy * 0.4), AIGRETTE_SILK(dx, 42 - dy, 12));
        }
      }
    }
  });

  // 2. Lower S-Neck (`neck_1`): Graceful Forward-Arching Lower Egret Neck
  add('neck_1', 'torso', [0, 47, 12], [-5, 42, 8], [5, 65, 21], ({ point, loft }) => {
    loft(BODY_PROFILE, 12, 16, shadeEgretPlumage);
    neck1ToTorsoPlug.draw(loft, PLUME_SNOW);
    neck1ToNeck2Plug.draw(loft, PLUME_SNOW);
    // Smooth lower S-curve reinforcement sweeping gently forward then upward
    fillTaperedTube(point, 0, 46, 12, 0, 54, 17, 3.2, 2.5, (x, y, z) =>
      z >= 15 ? AIGRETTE_SILK(x, y, z) : PLUME_SNOW(x, y, z),
    );
    fillTaperedTube(point, 0, 54, 17, 0, 62, 16, 2.5, 2.2, (x, y, z) => PLUME_SNOW(x, y, z));
  });

  // 3. Upper S-Neck (`neck_2`): Slender Arching Upper Egret Neck
  add('neck_2', 'neck_1', [0, 61, 16], [-4, 58, 12], [4, 78, 22], ({ point, loft }) => {
    loft(BODY_PROFILE, 16, 19, shadeEgretPlumage);
    neck2ToNeck1Plug.draw(loft, PLUME_SNOW);
    neck2ToHeadPlug.draw(loft, PLUME_SNOW);
    fillTaperedTube(point, 0, 61, 16, 0, 75, 19, 2.2, 2.1, (x, y, z) =>
      y > 70 ? AIGRETTE_SILK(x, y, z) : PLUME_SNOW(x, y, z),
    );
  });

  // 4. Head: Sleek Crown, Delicate Trailing Occipital Aigrettes & Clean Upper Dagger Bill
  add('head', 'neck_2', [0, 76, 19], [-6, 72, 6], [6, 84, 38], ({ point, loft }) => {
    const roofAt = (x) => (Math.abs(x) <= 1 ? 78 : 76);
    const inRoofCut = (x, y, z) => z >= 23 && z <= 24 && Math.abs(x) <= 2 && y < roofAt(x);
    loft(BODY_PROFILE, 19, 36, (x, y, z, v, u, d) => {
      if (z >= 25 && y < 76) return null;
      if (inRoofCut(x, y, z)) return null;
      return shadeEgretPlumage(x, y, z, v, u, d);
    });
    headToNeck2Plug.draw(loft, PLUME_SNOW);
    fillTaperedTube((x, y, z, col) => eyeSet(x, y, z, col, 'feather'), 0, 73.5, 18.0, 0, 76.5, 19.8, 2.1, 2.3, (x, y, z) => PLUME_SNOW(x, y, z));

    // Vivid yellow-green lores (`eyelid_skin`) & symmetric uniform glossy obsidian eyes (`eye_cornea`)
    // Single uniform color per eye bin ensures identical rendering on both sides under lodStep: 2.
    for (const sx of [-1, 1]) {
      eyeBox(sx * 2, 79, 22, sx * 3, 80, 25, LORE_LIME, 'eyelid_skin');
      eyeBox(sx * 2, 76, 22, sx * 3, 76, 25, LORE_LIME, 'eyelid_skin');
      eyeBox(sx * 2, 77, 24, sx * 3, 78, 25, EYE_PUPIL, 'eye_cornea');
    }

    // Thick (2x2+ cross-section), 6-connected solid occipital crown plume sweep rooted inside the skull
    // (z = 21..10) so lodStep: 2 downsampling never drops the bridge or leaves a floating island.
    let prevY = 79;
    for (let z = 21; z >= 10; z -= 1) {
      const i = Math.max(0, 21 - z);
      const droop = Math.floor(i * i * 0.032);
      const yBase = Math.max(75, 79 - droop);
      const yHi = Math.max(prevY, yBase);
      const yLo = Math.min(prevY, yBase);
      for (let yy = yLo; yy <= yHi + 1; yy += 1) {
        const col = z <= 17 ? AIGRETTE_SILK : PLUME_SNOW;
        point(-1, yy, z, col(-1, yy, z));
        point(0, yy, z, col(0, yy, z));
        point(1, yy, z, col(1, yy, z));
      }
      prevY = yBase;
    }

    // Strictly enclosed interior throat bulkhead + interior-only vaulted palate inside egret skull
    for (let z = 20; z <= 21; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 75; y <= 79; y += 1) point(x, y, z, mouth.meta.throat);
        point(x, 74, z, PLUME_SNOW(x, 74, z));
        point(x, 80, z, PLUME_SNOW(x, 80, z));
      }
      for (const sx of [-3, 3]) {
        for (let y = 75; y <= 79; y += 1) point(sx, y, z, PLUME_SNOW(sx, y, z));
      }
    }
    for (let z = 23; z <= 24; z += 1) {
      point(0, 78, z, ORAL_PALATE);
      point(0, 79, z, PLUME_SNOW(0, 79, z));
      for (const sx of [-1, 1]) point(sx, 78, z, PLUME_SNOW(sx, 78, z));
      for (const sx of [-2, 2]) point(sx, 76, z, LORE_LIME(sx, 76, z));
    }
    point(0, 78, 25, PLUME_SNOW(0, 78, 25));
  });

  // 5. Jaw: Articulated Lower Mandible of Sharp Dagger Bill
  add('jaw', 'head', [0, 77, 20], [-3, 73, 20], [3, 78, 36], ({ point, loft }) => {
    for (let z = 20; z <= 22; z += 1) {
      for (let x = -1; x <= 1; x += 1) {
        for (let y = 75; y <= 77; y += 1) point(x, y, z, PLUME_SNOW(x, y, z));
      }
    }
    // Interior-only tongue at skull base (z = 23..24), enclosed by snow-white chin & outer walls
    for (let z = 23; z <= 24; z += 1) {
      point(0, 73, z, PLUME_SNOW(0, 73, z));
      point(0, 74, z, ORAL_TONGUE);
      for (const sx of [-1, 1]) point(sx, 74, z, PLUME_SNOW(sx, 74, z));
      for (const sx of [-2, 2]) {
        point(sx, 75, z, PLUME_SNOW(sx, 75, z));
        point(sx, 76, z, PLUME_SNOW(sx, 76, z));
      }
    }
    point(0, 74, 25, PLUME_SNOW(0, 74, 25));
    loft(BODY_PROFILE, 25, 35, (x, y, z, v, u, d) => (y >= 76 ? null : shadeEgretPlumage(x, y, z, v, u, d)));
  });

  // 6. Tail: Tapered Snow-White Tail with Trailing Ornamental Aigrette Filaments
  add('tail', 'torso', [0, 41, -16], [-6, 34, -29], [6, 46, -11], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, PLUME_PEARL);
    for (const [ox, oy, oz, r0, r1] of [
      [0, 39, -25, 2.6, 1.2],
      [-2, 38, -23, 2.0, 1.0],
      [2, 38, -23, 2.0, 1.0],
    ]) {
      fillTaperedTube(point, ox * 0.4, 41, -16, ox, oy, oz, r0, r1, (x, y, z, t) =>
        t > 0.45 ? AIGRETTE_SILK(x, y, z) : PLUME_SNOW(x, y, z),
      );
    }
    // Delicate trailing aigrette filaments arching beyond tail tip
    for (let i = 0; i < 6; i += 1) {
      const z = -23 - i;
      const y = 41 - Math.floor(i * 0.55);
      point(-1, y, z, AIGRETTE_SILK(-1, y, z));
      point(1, y, z, AIGRETTE_SILK(1, y, z));
      if (i >= 1) point(0, y + 1, z, AIGRETTE_SILK(0, y + 1, z));
    }
  });

  // 7. Strict 4-Segment Folding Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 7;
    const inX = sx * 12;
    const wrX = sx * 22;
    const tpX = sx * 33;
    const endX = sx * 44;

    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [shX, 45, 2],
      [Math.min(shX, inX) - 1, 41, -9],
      [Math.max(shX, inX) + 1, 48, 5],
      ({ point }) => {
        fillWingPlumeSlab(point, shX, inX, 46, 3, 2, 10, 11, 2, false);
      },
    );

    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [inX, 45, 1],
      [Math.min(inX, wrX) - 1, 41, -11],
      [Math.max(inX, wrX) + 1, 48, 4],
      ({ point }) => {
        fillWingPlumeSlab(point, inX, wrX, 46, 2, 1, 11, 10, 2, false);
      },
    );

    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [wrX, 45, 0],
      [Math.min(wrX, tpX) - 1, 41, -12],
      [Math.max(wrX, tpX) + 1, 48, 3],
      ({ point }) => {
        fillWingPlumeSlab(point, wrX, tpX, 46, 1, -1, 10, 8, 2, false);
      },
    );

    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [tpX, 45, -1],
      [Math.min(tpX, endX) - 1, 42, -13],
      [Math.max(tpX, endX) + 1, 48, 1],
      ({ point }) => {
        fillWingPlumeSlab(point, tpX, endX, 46, -1, -3, 8, 4, 1, true);
      },
    );
  }

  // 8. Tall Slender Dark Wading Legs & Bright Yellow Spreading Feet (Grounded at y = 0)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const hipX = sx * 4;

    // 8a. Upper leg (tibiotarsus: feathered white thigh sleeve + charcoal shaft)
    add(
      `leg_${sideName}_upper`,
      'torso',
      [hipX, 38, -1],
      [hipX - 3, 15, -5],
      [hipX + 3, 41, 3],
      ({ point }) => {
        // White feathered upper drumstick cap
        fillTaperedTube(point, hipX, 39, -1, hipX, 34, -1, 2.3, 1.5, (x, y, z) =>
          PLUME_SNOW(x, y, z),
        );
        // Slender charcoal-black lower tibia shaft with intertarsal overlap plug
        fillTaperedTube(point, hipX, 34, -1, hipX, 16, -2, 1.25, 1.35, (x, y, z) =>
          y <= 20 ? LEG_SLATE(x, y, z) : LEG_CHARCOAL(x, y, z),
        );
      },
    );

    // 8b. Lower leg (tarsometatarsus: tall slender dark wading stalk with knee & ankle sleeves)
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [hipX, 19, -2],
      [hipX - 2, 1, -4],
      [hipX + 2, 24, 2],
      ({ point }) => {
        fillTaperedTube(point, hipX, 23, -2, hipX, 1, -1, 1.35, 1.3, (x, y, z) =>
          y <= 3 ? TOE_AMBER(x, y, z) : y % 4 === 0 ? LEG_SLATE(x, y, z) : LEG_CHARCOAL(x, y, z),
        );
      },
    );

    // 8c. Bright yellow spreading wading foot strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [hipX, 2, -1],
      [hipX - 5, 0, -6],
      [hipX + 5, 7, 9],
      ({ point }) => {
        fillTaperedTube(point, hipX, 6, -1.2, hipX, 1.5, -1, 1.35, 1.2, (x, y, z) =>
          y <= 3 ? TOE_AMBER(x, y, z) : LEG_CHARCOAL(x, y, z),
        );
        fillSpreadingEgretFoot(point, hipX, -1);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (handle.object3D?.userData) {
    handle.object3D.userData.expressionSpec = EXPRESSION_SPEC;
    handle.object3D.userData.speciesTaxonomy = SPECIES_TAXONOMY;
  }
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.79,
  height: 0.74,
  depth: 0.58,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'capsule',
    radius: 0.16,
    height: 0.74,
    offset: Object.freeze({ x: 0, y: 0.37, z: 0 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 45000,
  maxTriangles: 32000,
  maxDrawCalls: 24,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([0.62, 0.56, 0.72]),
  targetOffset: Object.freeze([0, 0.42, 0.05]),
  fov: 34,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'plaza_coast_wetland',
  polityId: 'neutral_mistfen_apothecary_coven',
  sizeTier: 'small_fauna',
  bodySizeM: 0.72,
  rigCategory: 'avian',
  habitatMedium: 'amphibious',
  dietType: 'predator',
  sculptMode: 'wading_waterfowl',
});

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export function createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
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
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.009,
  speciesRigTarget: 'avian_wader',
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
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.027,
        0.009,
        0.036
      ],
      "max": [
        -0.009,
        0.027,
        0.054
      ]
    },
    "center": [
      -0.018,
      0.018,
      0.045
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": 15251492,
    "eyelidHex": 11061308,
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.018,
        0.009,
        0.036
      ],
      "max": [
        0.036,
        0.027,
        0.054
      ]
    },
    "center": [
      0.027,
      0.018,
      0.045
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": 15251492,
    "eyelidHex": 11061308,
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '浅滩白鹭鸟',
  nameEn: 'Shoal Wading White Egret',
  lore: '伫立于芦苇河漫滩与水田浅水区的修长涉禽，雪白蓑羽纤尘不染，常单足静立良久后疾伸黄喙捕鱼。',
  category: 'fauna',
  subCategory: 'wading_bird',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'egret',
    'wader',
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
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;


function _i6w13RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w13WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w13RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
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
