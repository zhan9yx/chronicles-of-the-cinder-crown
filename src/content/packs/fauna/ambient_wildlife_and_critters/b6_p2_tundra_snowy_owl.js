/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_tundra_snowy_owl.js
 * Session 5 Phase 2 - Wave P2F23 Seat neon03:
 * `c10_amb_tundra_snowy_owl` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 冻原白雪鸮 / Tundra White Snowy Owl.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Heavy-plumaged arctic snowy owl lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across a plump upright raptor torso, dense
 *   snow-white plumage barred with dark brown-slate speckles, broad rounded
 *   facial disc with piercing golden eyes, and hooked obsidian-black beak.
 * - Strict 4-segment broad silent-flight wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with crisp brown-black barring across the upper coverts and primaries.
 * - Hooked raptor beak articulated via `oralSculpt` with hinged `jaw`
 *   (`oral: mouth.meta`) for screeching and prey tearing.
 * - Heavily feathered snow-boot legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   ending in strong curved black raptor talons strictly grounded at `y = 0`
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
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_tundra_snowy_owl';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE = 0.011; // 11mm per voxel (~0.60m tall, ~0.46m deep, ~1.05m wingspan)

/* ============================================================================
 * 1. Coherent Arctic Snowy Owl Plumage & Raptor Palettes
 * ========================================================================== */

const PLUME_SNOW = paint('fur', 0xf7f9fc);
const PLUME_DOWN = paint('fur', 0xedf1f6);
const PLUME_FROST = paint('fur', 0xd6dfe8);
const BAR_UMBER = paint('fur', 0x4b3a30);
const BAR_CHARCOAL = paint('fur', 0x2f2b2a);
const DISC_RING = paint('fur', 0xc9d3df);
const BEAK_OBSIDIAN = paint('ashlar', 0x1d1f24);
const BEAK_HIGHLIGHT = paint('ashlar', 0x353942);
const TALON_BLACK = paint('ashlar', 0x17181c);
const TALON_BASE = paint('ashlar', 0x3b3835);
const EYE_GOLD = 0xf4c422;
const EYE_AMBER = 0xdc9814;
const EYE_PUPIL = 0x101114;

const ORAL_GUM = 0xb85e68;
const ORAL_PALATE = 0xcf727c;
const ORAL_TONGUE = 0xe48892;

/* ============================================================================
 * 2. Snowy Owl Motion Profile, Bipedal Contact Fit & Action Repertoire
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
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0], ly = Math.round(y) - eyeLo[1], lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && ly >= 0 && lz >= 0 && lx < eyeG.dimX && ly < eyeG.dimY && lz < eyeG.dimZ) eyeG.clear(lx, ly, lz);
  };
  return { part, eyeSet, eyeBox, eyeClear };
}

export const NIGHT_EYE_STYLE = Object.freeze({
  mode: 'luminous_iris_ring',
  ringHex: '#f5b82e',
  catchlightHex: '#fff4d2',
  maxPupilFillRatio: 0.62,
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
  nightEyeStyle: NIGHT_EYE_STYLE,
});
export const eyeProfile = EYE_PROFILE;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bird_raptor',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
  speciesRigTarget: 'avian_snowy_owl',
  speciesClade: 'bird_raptor',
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
      eyeGlow01: 0.55,
      eyeGlowHex: '#f5b82e',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.54,
  sway: 0.08,
  lateral: 0.025,
  counter: 0.08,
  tailLag: 0.45,
  crestLag: 0.22,
  breathHz: 0.54,
  breath: 0.01,
  curiosity: 0.44,
  windup: 0.22,
  strike: 0.18,
  recovery: 0.32,
  eyeProfile: EYE_PROFILE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['preen', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
});

export const AVAILABLE_ACTIONS = Object.freeze([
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

// Feathered owl feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.011 = -0.022m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2.0 * VOXEL_SIZE).toFixed(5));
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
        Number((-2.2 * VOXEL_SIZE).toFixed(5)),
        Number((8.5 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'crown',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((6.5 * VOXEL_SIZE).toFixed(5)),
        Number((0.5 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Snowy Owl Axial Profile (Rump -> Plump Torso -> Round Head -> Hooked Beak)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-15, 18.5, 4.0, 3.6],
  [-9, 21.5, 8.2, 7.8],
  [-2, 24.5, 10.6, 10.8],
  [5, 29.0, 9.8, 10.2],
  [9, 36.5, 7.6, 7.6],
  [12, 44.5, 8.2, 7.8],
  [16, 44.0, 6.2, 5.8],
  [19, 41.8, 2.2, 2.6],
  [22, 39.2, 1.1, 1.5],
]);

const MOUTH_LIP = (z) => 41.0 - Math.max(0, (z - 18) * 0.45);

function shadeSnowyOwlPlumage(x, y, z, v, u) {
  // Hooked obsidian-black raptor beak protruding from center of facial disc
  if (z >= 19) {
    return y >= 41 ? BEAK_HIGHLIGHT(x, y, z) : BEAK_OBSIDIAN(x, y, z);
  }
  // Pure fluffy white facial disc & upper chest ruff
  if (z >= 14 && y >= 37) {
    const dist = Math.hypot(x, y - 44.5);
    if (dist > 6.2 && dist < 7.6) return DISC_RING(x, y, z);
    return PLUME_SNOW(x, y, z);
  }
  // Snow-white fluffy breast & upper-chest throat collar (zero dark barring on front chest/neck corners)
  if (z >= 4 && y >= 20 && y <= 38 && Math.abs(x) <= 5) {
    return PLUME_SNOW(x, y, z);
  }
  if (z >= 6 && y >= 30 && y <= 40 && Math.abs(x) <= 7) {
    return PLUME_SNOW(x, y, z);
  }
  // Signature snowy owl dark brown-charcoal horizontal barring across mantle, crown & flanks
  const barBand = (Math.floor((y + z * 0.35) / 3) % 2 === 0) && ((Math.abs(x) + Math.abs(z)) % 3 === 0);
  if (barBand && (v > -0.1 || Math.abs(u) > 0.45)) {
    return ((x + y) & 1) === 0 ? BAR_UMBER(x, y, z) : BAR_CHARCOAL(x, y, z);
  }
  if (v < -0.55) {
    return PLUME_FROST(x, y, z);
  }
  return ((x + y + z) & 3) === 0 ? PLUME_DOWN(x, y, z) : PLUME_SNOW(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Broad 4-Segment Owl Wings, Feathered Talons)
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

function fillBroadOwlWingSegment(point, x0, x1, yTop, zLead0, zLead1, chord0, chord1, thick, isTip) {
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x += 1) {
    const u = x0 <= x1 ? (x - xMin) / span : (xMax - x) / span;
    const zLead = Math.round(zLead0 + (zLead1 - zLead0) * u);
    const chord = Math.max(3, Math.round(chord0 + (chord1 - chord0) * u));
    const zTrail = zLead - chord + 1;
    const camber = Math.round(Math.sin(u * Math.PI) * (isTip ? 0.5 : 1.1));

    for (let z = zTrail; z <= zLead; z += 1) {
      const v = (z - zTrail) / Math.max(1, zLead - zTrail);
      const localThick = v > 0.45 ? thick : 1;
      for (let dy = 0; dy < localThick; dy += 1) {
        const py = yTop + camber - dy;
        let col;
        if (dy === 0 && ((Math.abs(x) % 4 === 1 && v > 0.2 && v < 0.85) || (isTip && v < 0.25 && Math.abs(x) % 3 === 0))) {
          col = ((x + z) & 1) === 0 ? BAR_UMBER(x, py, z) : BAR_CHARCOAL(x, py, z);
        } else if (dy === localThick - 1 && v < 0.7) {
          col = PLUME_FROST(x, py, z);
        } else {
          col = ((x + z) & 3) === 0 ? PLUME_DOWN(x, py, z) : PLUME_SNOW(x, py, z);
        }
        point(x, py, z, col);
      }
    }

    // Soft serrated silent-flight primary feather tips
    if (isTip && (Math.abs(x - x0) % 2 === 0)) {
      const tipY = yTop + camber;
      point(x, tipY, zTrail - 1, BAR_UMBER(x, tipY, zTrail - 1));
      point(x, tipY, zTrail - 2, PLUME_SNOW(x, tipY, zTrail - 2));
    }
  }
}

function fillFeatheredOwlFoot(point, heelX, heelZ) {
  // Thick fluffy white feathered tarsus-to-toe snow boots covering top of foot (y = 1..3)
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (dx * dx + dz * dz <= 5) {
        point(heelX + dx, 0, heelZ + dz, TALON_BASE(heelX + dx, 0, heelZ + dz));
        point(heelX + dx, 1, heelZ + dz, PLUME_DOWN(heelX + dx, 1, heelZ + dz));
        point(heelX + dx, 2, heelZ + dz, PLUME_SNOW(heelX + dx, 2, heelZ + dz));
      }
    }
  }

  // Three strong feathered forward toes ending in sharp curved obsidian talons at y = 0
  const forwardToes = [
    [heelX - 3, heelZ + 5],
    [heelX, heelZ + 6],
    [heelX + 3, heelZ + 5],
  ];
  for (const [tx, tz] of forwardToes) {
    const steps = 6;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(heelX + (tx - heelX) * t);
      const pz = Math.round(heelZ + (tz - heelZ) * t);
      const isClaw = t > 0.68;
      point(px, 0, pz, isClaw ? TALON_BLACK(px, 0, pz) : TALON_BASE(px, 0, pz));
      if (!isClaw) {
        point(px, 1, pz, PLUME_SNOW(px, 1, pz));
      } else if (i === steps - 1) {
        point(px, 1, pz, TALON_BLACK(px, 1, pz));
      }
    }
  }

  // Strong rear hallux talon for gripping prey
  for (let i = 1; i <= 4; i += 1) {
    const pz = heelZ - i;
    const isClaw = i >= 3;
    point(heelX, 0, pz, isClaw ? TALON_BLACK(heelX, 0, pz) : TALON_BASE(heelX, 0, pz));
    if (!isClaw) point(heelX, 1, pz, PLUME_SNOW(heelX, 1, pz));
  }
}

/* ============================================================================
 * 5. Articulated Tundra White Snowy Owl Rig Builder (Lazy)
 * ========================================================================== */

const OWL_JOINT_LIMITS = Object.freeze({
  neck: jointLimits('neck', false, { rx: [-0.4, 0.48], ry: [-0.72, 0.72], rz: [-0.24, 0.24], bend: 0.72 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.5], ry: [-0.85, 0.85], rz: [-0.26, 0.26], bend: 0.85 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.34], ry: [0, 0], rz: [0, 0] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.28, 0.28], ry: [-0.14, 0.14], rz: [-0.18, 0.5] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.28, 0.28], ry: [-0.14, 0.14], rz: [-0.5, 0.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.2, 0.2], ry: [-0.15, 0.15], rz: [-0.45, 0.45] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.2, 0.2], ry: [-0.15, 0.15], rz: [-0.45, 0.45] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.18, 0.18], ry: [-0.15, 0.15], rz: [-0.45, 0.45] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.18, 0.18], ry: [-0.15, 0.15], rz: [-0.45, 0.45] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.16, 0.16], ry: [-0.15, 0.15], rz: [-0.45, 0.45] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.16, 0.16], ry: [-0.15, 0.15], rz: [-0.45, 0.45] }),
});

export function build(ctx = {}) {
  // Recessed interior socket lofts (2.2 voxels inset) prevent coplanar z-fighting on chest/neck seams
  const recessedBody = (inset = 2.2) => (z) => {
    const [cy, rx, ry] = BODY_PROFILE(z);
    return [cy, Math.max(1, rx - inset), Math.max(1, ry - inset)];
  };
  const bodyInset = recessedBody(2.2);

  const OWL_ORAL = Object.freeze({ back: 15, tip: 22, palate: 0x7c3f44, tongue: 0x9e4c52, throat: 0x2a1418 });
  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: OWL_ORAL,
    limits: OWL_JOINT_LIMITS,
    solve(n, t, clip) {
      const isAir =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'fly_glide' ||
        clip === 'takeoff' ||
        clip === 'land';
      const isStrike = clip === 'attack' || clip === 'attack_bite' || clip === 'special';
      const isRoar = clip === 'roar' || clip === 'attack_wing_gust';
      const isWalk = clip === 'walk' || clip === 'run';

      if (n.name === 'head') {
        if (clip === 'idle') {
          n.rotation.y += 0.58 * Math.sin(t * 0.9);
          n.rotation.z += 0.1 * Math.sin(t * 1.3);
        } else if (isWalk) {
          n.rotation.x -= 0.12 * Math.sin(t * 14.0);
          n.rotation.z += 0.1 * Math.sin(t * 7.0);
        } else if (isStrike) {
          n.rotation.x += 0.34;
        }
      } else if (n.name === 'neck') {
        if (isAir) {
          n.rotation.x += 0.36;
        } else if (isWalk) {
          n.rotation.x += 0.14 * Math.sin(t * 14.0);
        } else if (isStrike) {
          n.rotation.x += 0.28;
        }
      } else if (n.name === 'jaw' && (isStrike || isRoar)) {
        n.rotation.x += 0.32 * (0.5 + 0.5 * Math.sin(t * 7.5));
      } else if (n.name === 'tail') {
        if (isAir) n.rotation.x += 0.16;
        else if (isWalk) n.rotation.x -= 0.1 * Math.sin(t * 14.0);
      }
    },
  });
  {
    const _origBone = builder.bone.bind(builder);
    const _owlPal = [
      0xf7f9fc, 'feather', 0xedf1f6, 'feather', 0xd6dfe8, 'feather', 0x4b3a30, 'feather', 0x2f2b2a, 'feather', 0xc9d3df, 'feather',
      0x1d1f24, 'plaster', 0x353942, 'plaster', 0x17181c, 'plaster', 0x3b3835, 'plaster',
      0xb85e68, 'skin_living', 0xcf727c, 'skin_living', 0xe48892, 'skin_living',
    ];
    const _w13Primary = (bn) => (bn === 'jaw' ? 'plaster' : 'feather');
    const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
      const m = _i6w13SemPick(rgb, _owlPal, p);
      if (m === 'plaster' && !(bn === 'jaw' || bn === 'head' || bn.startsWith('foot_'))) return 'feather';
      return m;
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
          for (let z = 0; z < dz; z++) {
            for (let y = 0; y < dy; y++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * dx * dz;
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

  const { part: add, eyeBox, eyeClear } = createEyeSculptor(builder);

  // 1. Torso: Plump Upright Arctic Owl Thorax & Thick Snow-White Breast
  add('torso', 'root', [0, 26, -1], [-12, 13, -17], [12, 41, 13], ({ loft }) => {
    loft(BODY_PROFILE, -14, 6, shadeSnowyOwlPlumage);
    loft(bodyInset, 7, 9, PLUME_SNOW);
  });

  // 2. Neck: Thick Plush Snow-White Owl Collar Ruff
  add('neck', 'torso', [0, 35, 7], [-9, 31, 1], [9, 47, 17], ({ rod, loft }) => {
    loft(BODY_PROFILE, 7, 10, shadeSnowyOwlPlumage);
    loft(bodyInset, 5, 6, PLUME_SNOW);
    loft(bodyInset, 11, 14, PLUME_SNOW);
    rod([[0, 39, 9, 4.6], [0, 43, 11, 4.4]], PLUME_SNOW);
  });

  // 3. Head: Broad Rounded Facial Disc, Golden Eyes, Brow Feathers & Clean Hooked Black Beak
  add('head', 'neck', [0, 43, 11], [-10, 35, 4], [10, 54, 24], ({ point, rod, loft }) => {
    loft(BODY_PROFILE, 11, 18, shadeSnowyOwlPlumage);
    loft(bodyInset, 8, 10, PLUME_SNOW);
    rod([[0, 43, 11, 4.6], [0, 39, 9, 4.2]], PLUME_SNOW);

    // Sculpt broad rounded facial disc rim and fluffy white cheek ruffs
    for (const sx of [-1, 1]) {
      for (let dy = -4; dy <= 4; dy += 1) {
        const dx = Math.round(Math.sqrt(Math.max(0, 18 - dy * dy)));
        const px = sx * (dx + 2);
        const py = 44 + dy;
        point(px, py, 16, DISC_RING(px, py, 16));
        point(px - sx, py, 17, PLUME_SNOW(px - sx, py, 17));
      }
      // Prominent overhanging snow-white brow ridge (`eyelid_skin`) above each golden eye
      eyeBox(sx * 2, 47, 17, sx * 6, 48, 19, (x, y, z) => (
        y === 48 ? PLUME_SNOW(x, y, z) : PLUME_DOWN(x, y, z)
      ), 'eyelid_skin');
      eyeBox(sx * 3, 43, 17, sx * 5, 43, 19, PLUME_DOWN, 'eyelid_skin');
      // Fluffy white rictal bristle feathers framing the small hooked owl beak
      for (let ry = 40; ry <= 43; ry += 1) {
        point(sx * 2, ry, 18, PLUME_SNOW(sx * 2, ry, 18));
        point(sx * 2, ry, 19, PLUME_SNOW(sx * 2, ry, 19));
      }
      // Large piercing golden-yellow owl eyes (`eye_cornea`) with dark pupils
      eyeBox(sx * 3, 44, 17, sx * 5, 46, 19, (x, y, z) => {
        const ax = Math.abs(x);
        const isPupil = ax === 4 && y === 45 && z >= 18;
        const isRim = ax === 5 && y === 44;
        return isPupil ? EYE_PUPIL : isRim ? EYE_AMBER : EYE_GOLD;
      }, 'eye_cornea');
      // Subtle dark-tipped crown flecks
      point(sx * 3, 52, 12, BAR_UMBER(sx * 3, 52, 12));
      point(sx * 5, 51, 10, BAR_CHARCOAL(sx * 5, 51, 10));
    }

    // Compact, sharp, downward-hooked obsidian-black upper owl beak (no pink condyle block)
    for (let z = 18; z <= 22; z += 1) {
      const t = (z - 18) / 4;
      const halfW = z <= 19 ? 1 : 0;
      const yTop = Math.round(43.2 - t * 2.6);
      const yBot = Math.round(41.0 - t * 2.8);
      for (let x = -halfW; x <= halfW; x += 1) {
        for (let y = yBot; y <= yTop; y += 1) {
          const col = y === yTop && z <= 20 ? BEAK_HIGHLIGHT(x, y, z) : BEAK_OBSIDIAN(x, y, z);
          point(x, y, z, col);
        }
      }
    }
    point(0, 38, 22, BEAK_OBSIDIAN(0, 38, 22));
    // Sealed throat bulkhead & vaulted interior palate behind the hooked owl beak
    for (let z = 14; z <= 15; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 38; y <= 42; y += 1) point(x, y, z, OWL_ORAL.throat);
        point(x, 37, z, PLUME_SNOW(x, 37, z));
      }
      for (const sx of [-3, 3]) {
        for (let y = 38; y <= 42; y += 1) point(sx, y, z, PLUME_SNOW(sx, y, z));
      }
    }
    for (let z = 17; z <= 19; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const roofY = x === 0 ? 42 : Math.abs(x) === 1 ? 41 : 39;
        for (let y = 36; y < roofY; y += 1) eyeClear(x, y, z);
        point(x, roofY, z, x === 0 ? OWL_ORAL.palate : BEAK_OBSIDIAN(x, roofY, z));
      }
    }
  });

  // 4. Jaw: Compact Tucked Obsidian-Black Lower Beak Mandible
  add('jaw', 'head', [0, 40, 14], [-2, 37, 15], [2, 41, 22], ({ point }) => {
    for (let z = 15; z <= 16; z += 1) {
      for (let x = -1; x <= 1; x += 1) {
        point(x, 39, z, PLUME_SNOW(x, 39, z));
        point(x, 40, z, PLUME_SNOW(x, 40, z));
      }
    }
    for (let z = 17; z <= 20; z += 1) {
      const halfW = z <= 19 ? 2 : 0;
      for (let x = -halfW; x <= halfW; x += 1) {
        const ax = Math.abs(x);
        if (z <= 19 && ax === 2) {
          point(x, 37, z, PLUME_SNOW(x, 37, z));
          continue;
        }
        const col = z === 17 ? PLUME_SNOW(x, 39, z) : BEAK_OBSIDIAN(x, 39, z);
        point(x, 39, z, col);
        if (z <= 19 && x === 0) point(0, 40, z, OWL_ORAL.tongue);
      }
    }
  });

  // 5. Tail: Broad Layered White Owl Tail with Crisp Dark Brown Barring
  add('tail', 'torso', [0, 19, -14], [-8, 10, -27], [8, 23, -10], ({ point, loft }) => {
    loft(bodyInset, -12, -10, PLUME_DOWN);
    for (const [ox, oy, oz, r0, r1] of [
      [0, 14, -25, 3.0, 1.8],
      [-3, 14, -24, 2.6, 1.6],
      [3, 14, -24, 2.6, 1.6],
      [-5, 15, -22, 2.2, 1.3],
      [5, 15, -22, 2.2, 1.3],
    ]) {
      fillTaperedTube(point, ox * 0.45, 19, -14, ox, oy, oz, r0, r1, (x, y, z) => {
        const isBar = z === -18 || z === -21 || z === -24;
        return isBar ? BAR_UMBER(x, y, z) : PLUME_SNOW(x, y, z);
      });
    }
  });

  // 6. Strict 4-Segment Solid Cloak-Like Folded Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  // Hugs the plump upright owl torso snugly along -Z with crisp dark brown-charcoal barring.
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xPad = (a, b) => (sx < 0 ? [-b, -a] : [a, b]);
    const shadeOwlWing = (px, py, pz, outer) => {
      const isBar = outer && ((Math.floor((py - pz * 0.4) / 3) % 2 === 0) && ((Math.abs(pz) % 3) === 0));
      if (isBar) return ((px + py) & 1) === 0 ? BAR_UMBER(px, py, pz) : BAR_CHARCOAL(px, py, pz);
      return outer ? PLUME_SNOW(px, py, pz) : PLUME_DOWN(px, py, pz);
    };

    const [sx0, sx1] = xPad(7, 14);
    add(`wing_${sideName}_shoulder`, 'torso', [sx * 10, 30, 3], [sx0, 21, -4], [sx1, 38, 8], ({ point }) => {
      for (let z = -3; z <= 5; z += 1) {
        const t = (5 - z) / 8;
        const [cy, rx] = BODY_PROFILE(z);
        const yBot = Math.round(cy - 3.6 - t * 1.4);
        const yTop = Math.round(cy + 6.4 - t * 0.4);
        for (let y = yBot; y <= yTop; y += 1) {
          const bulge = Math.max(0, 1.8 - Math.abs(y - (yBot + yTop) * 0.5) * 0.24);
          const xOut = Math.round(rx + 1.4 + bulge);
          for (let d = 0; d <= 1; d += 1) {
            point(sx * (xOut - d), y, z, shadeOwlWing(sx * (xOut - d), y, z, d === 0));
          }
        }
      }
    });

    const [ix0, ix1] = xPad(6, 14);
    add(`wing_${sideName}_inner`, `wing_${sideName}_shoulder`, [sx * 10, 27, -2], [ix0, 17, -10], [ix1, 35, 0], ({ point }) => {
      for (let z = -9; z <= -1; z += 1) {
        const t = (-1 - z) / 8;
        const [cy, rx] = BODY_PROFILE(z);
        const yBot = Math.round(cy - 4.2 + t * 0.6);
        const yTop = Math.round(cy + 5.8 - t * 1.2);
        for (let y = yBot; y <= yTop; y += 1) {
          const bulge = Math.max(0, 1.8 - Math.abs(y - (yBot + yTop) * 0.5) * 0.24);
          const xOut = Math.round(rx + 0.6 + bulge);
          for (let d = 0; d <= 2; d += 1) {
            point(sx * (xOut - d), y, z, shadeOwlWing(sx * (xOut - d), y, z, d === 0));
          }
        }
      }
    });

    const [wx0, wx1] = xPad(4, 13);
    add(`wing_${sideName}_wrist`, `wing_${sideName}_inner`, [sx * 9, 22, -8], [wx0, 14, -16], [wx1, 29, -6], ({ point }) => {
      for (let z = -15; z <= -7; z += 1) {
        const t = (-7 - z) / 8;
        const [cy, rx] = BODY_PROFILE(Math.max(-15, z));
        const yBot = Math.round(cy - 3.2 + t * 1.0);
        const yTop = Math.round(cy + 4.4 - t * 1.6);
        const xOut = Math.round(rx + 0.9 - t * 0.3);
        for (let y = yBot; y <= yTop; y += 1) {
          for (let d = 0; d <= 2; d += 1) {
            point(sx * (xOut - d), y, z, shadeOwlWing(sx * (xOut - d), y, z, d === 0));
          }
        }
      }
    });

    const [tx0, tx1] = xPad(2, 10);
    add(`wing_${sideName}_tip`, `wing_${sideName}_wrist`, [sx * 6, 18, -14], [tx0, 11, -22], [tx1, 24, -12], ({ point }) => {
      fillTaperedTube(point, sx * 6.0, 18.6, -13.4, sx * 3.8, 15.2, -20.8, 2.3, 1.2, (x, y, z) =>
        shadeOwlWing(x, y, z, true),
      );
    });
  }

  // 7. Heavily Feathered Raptor Legs & Strong Curved Black Talons (Grounded at y = 0)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const hipX = sx * 5;

    // 7a. Upper leg (thick fluffy white feathered thigh trousers)
    add(
      `leg_${sideName}_upper`,
      'torso',
      [hipX, 18, 0],
      [hipX - 4, 8, -4],
      [hipX + 4, 21, 5],
      ({ point }) => {
        fillTaperedTube(point, hipX, 19, 0, hipX, 9, 0, 3.2, 2.4, (x, y, z) =>
          ((x + y) & 3) === 0 ? PLUME_DOWN(x, y, z) : PLUME_SNOW(x, y, z),
        );
      },
    );

    // 7b. Lower leg (plush feathered tarsus snow boots down to y = 2)
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [hipX, 9, 0],
      [hipX - 3, 1, -3],
      [hipX + 3, 11, 4],
      ({ point }) => {
        fillTaperedTube(point, hipX, 9, 0, hipX, 2, 1, 2.3, 2.0, (x, y, z) =>
          y <= 3 ? PLUME_DOWN(x, y, z) : PLUME_SNOW(x, y, z),
        );
      },
    );

    // 7c. Feathered raptor foot with strong curved obsidian talons strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [hipX, 2, 1],
      [hipX - 4, 0, -4],
      [hipX + 4, 4, 8],
      ({ point }) => {
        fillFeatheredOwlFoot(point, hipX, 1);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return wrapSnowyOwlWalkGait(handle);
}

function toJointMap(src) {
  if (!src) return null;
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applySnowyOwlWalkGait(joints, t, clip) {
  const byName = toJointMap(joints);
  if (!byName) return;
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.5 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.15 : 1.0;
  const phi = t * Math.PI * 2 * MOTION_PROFILE.strideHz * speed + 4.65;
  const s = Math.sin(phi);
  const bob = Math.abs(s);
  const nod = Math.sin(phi * 2 + 0.35);
  const touched = [];
  const touch = (name) => {
    const j = byName[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.rotation.x = (0.05 + 0.05 * bob) * amp;
    torso.rotation.z = -0.09 * s * amp;
    torso.rotation.y = -0.07 * s * amp;
    torso.position.y = torso.pivotLocal.y - 0.007 * bob * amp;
  }
  const neck = touch('neck');
  if (neck) neck.rotation.x = (0.08 + 0.16 * nod) * amp;
  const head = touch('head');
  if (head) {
    head.rotation.x = (-0.06 - 0.14 * nod) * amp;
    head.rotation.z = 0.06 * s * amp;
  }
  const tail = touch('tail');
  if (tail) {
    tail.rotation.x = -0.14 * nod * amp;
    tail.rotation.y = 0.12 * s * amp;
  }
  const jaw = touch('jaw');
  if (jaw) jaw.rotation.x = 0;
  const torsoRx = torso ? torso.rotation.x : 0;
  for (const [side, dir] of [['L', 1], ['R', -1]]) {
    const swing = s * dir;
    const lift = Math.max(0, swing);
    const back = Math.max(0, -swing);
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = (-0.54 * lift + 0.38 * back) * amp;
    if (lo) lo.rotation.x = 0.7 * lift * amp;
    if (ft) ft.rotation.x = -(torsoRx + (up ? up.rotation.x : 0) + (lo ? lo.rotation.x : 0) * 0.85) - 0.08 * lift * amp;
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += (side === 'L' ? -1 : 1) * 0.08 * bob * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapSnowyOwlWalkGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateSnowyOwl(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applySnowyOwlWalkGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindSnowyOwlMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle?.joints);
    driver.update = function updateSnowyOwl(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applySnowyOwlWalkGait(jmap || driver.handle?.joints, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.34,
  height: 0.6,
  depth: 0.56,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'capsule',
    radius: 0.2,
    height: 0.6,
    offset: Object.freeze({ x: 0, y: 0.3, z: 0 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 50000,
  maxTriangles: 36000,
  maxDrawCalls: 24,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([0.52, 0.44, 0.62]),
  targetOffset: Object.freeze([0, 0.32, 0.04]),
  fov: 34,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'alpine_arid_nocturnal',
  polityId: 'neutral_astral_monastic_order',
  sizeTier: 'small_fauna',
  bodySizeM: 0.6,
  rigCategory: 'avian',
  habitatMedium: 'arboreal_avian',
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

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.055,
        0.011,
        0.066
      ],
      "max": [
        -0.022,
        0.044,
        0.099
      ]
    },
    "center": [
      -0.0385,
      0.0275,
      0.0825
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": 15250466,
    "eyelidHex": 15658736,
    "nocturnal": true,
    "nearLodMode": "option_2",
    "farLodMode": "option_1",
    "corneaMaterialId": 30,
    "eyelidMaterialId": 31,
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff4d2",
      "maxPupilFillRatio": 0.62
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.033,
        0.011,
        0.066
      ],
      "max": [
        0.066,
        0.044,
        0.099
      ]
    },
    "center": [
      0.0495,
      0.0275,
      0.0825
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": 15250466,
    "eyelidHex": 15658736,
    "nocturnal": true,
    "nearLodMode": "option_2",
    "farLodMode": "option_1",
    "corneaMaterialId": 30,
    "eyelidMaterialId": 31,
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff4d2",
      "maxPupilFillRatio": 0.62
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '冻原白雪鸮',
  nameEn: 'Tundra White Snowy Owl',
  lore: '栖立在苔原风化冻岩上的厚羽猛禽，通体雪白仅缀灰黑横斑，金黄双目在极昼寒风中静默搜寻雪下旅鼠。',
  category: 'fauna',
  subCategory: 'raptor',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'snowy_owl',
    'owl',
    'raptor',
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
  eyeProfile: EYE_PROFILE,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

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
