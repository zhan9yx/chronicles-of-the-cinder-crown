/**
 * @file src/content/packs/monsters/b6_p2_golden_belfry_gargoyle_sentry.js
 * S5_PHASE2 Wave P2F05 Seat neon03:
 * `c2_mon_golden_belfry_gargoyle_sentry` (packId: `pack_c2_monsters_isekai_ecology`)
 * 鎏金钟楼石像鬼哨兵 / Golden Belfry Gargoyle Sentry.
 *
 * V3.2 four-fold winged gargoyle mastercraft:
 * - Four-fold articulated basalt-and-gilt wings on both sides:
 *   `wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`
 *   with gilded wing spars, thumb-claw joints, and scalloped dark-slate stone membranes.
 * - Continuous anatomical lofting (`axialProfile`, `loft`, `loftSocketPlug`) across
 *   the chiseled basalt `pelvis -> torso -> neck_0 -> head` and 3-segment barbed
 *   stone tail (`tail_0 -> tail_1 -> tail_2`), plus twin swept horns, gilded belfry
 *   brow crown, and `oralSculpt` fanged maw with articulated `jaw` (`oral: mouth.meta`).
 * - Muscular clawed arms (`arm_L/R_upper/lower`) and crouched taloned stone legs
 *   (`leg_L/R_upper/lower -> foot_L/R`) strictly grounded at `y = 0` with calibrated
 *   `motionFit` (`preset: 'avian'`, `contacts: ['L', 'R']`).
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
import { commitJoint, jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "construct_golem",
  archetype: "agile_biped",
  intelligenceTier: "Medium",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4a4642",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#ffb84d",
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
        -0.126,
        0.108,
        0.126
      ],
      "max": [
        -0.072,
        0.144,
        0.198
      ]
    },
    "center": [
      -0.099,
      0.126,
      0.162
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "GlowingCore",
    "irisHex": "#f5a623",
    "eyelidHex": "#4c4842",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5a623",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.09,
        0.108,
        0.126
      ],
      "max": [
        0.144,
        0.144,
        0.198
      ]
    },
    "center": [
      0.117,
      0.126,
      0.162
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "GlowingCore",
    "irisHex": "#f5a623",
    "eyelidHex": "#4c4842",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5a623",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c2_mon_golden_belfry_gargoyle_sentry';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
const VOXEL_SIZE = 0.018; // 1.8cm per voxel (~1.84m tall, ~3.4m outstretched wingspan)

/* ============================================================================
 * 1. Coherent Belfry Basalt, Gilded Gold & Amber-Glow Palettes
 * ========================================================================== */

const STONE_MAIN = paint('ashlar', 0x4c525c);
const STONE_LIGHT = paint('ashlar', 0x6a727f);
const STONE_DARK = paint('ashlar', 0x30353d);
const MEMBRANE_SLATE = paint('plaster', 0x2a2e36);
const MEMBRANE_RIB = paint('ashlar', 0x3d434f);
const GILDED_GOLD = paint('metal', 0xd4a843);
const GILDED_BRIGHT = paint('metal', 0xebd075);
const GILDED_BRONZE = paint('metal', 0x8f6b29);
const HORN_OBSIDIAN = paint('ashlar', 0x252429);
const EYE_AMBER = 0xffc640;

const ORAL_GUM = 0x5c363e;
const ORAL_PALATE = 0x422a33;
const ORAL_TONGUE = 0x874550;

/* ============================================================================
 * 2. Winged Sentry Motion Profile, Humanoid Perch Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.1,
  nightGlow: 0.85,
  moodTint: 'arcane_ember',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.126, 0.09, 0.09]),
      max: Object.freeze([-0.036, 0.18, 0.198]),
    }),
    center: Object.freeze([-0.099, 0.126, 0.162]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'GlowingCore',
    irisHex: '#f5a623',
    eyelidHex: '#4c4842',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.054, 0.09, 0.09]),
      max: Object.freeze([0.144, 0.18, 0.198]),
    }),
    center: Object.freeze([0.117, 0.126, 0.162]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'GlowingCore',
    irisHex: '#f5a623',
    eyelidHex: '#4c4842',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Instinct',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  archetype: 'avian_winged',
  idle: 'perch',
  wingLag: 0.58,
  glideRatio: 0.42,
  strideHz: 1.24,
  sway: 0.04,
  lateral: 0.018,
  counter: 0.08,
  tailLag: 0.52,
  crestLag: 0.22,
  breathHz: 0.42,
  breath: 0.014,
  curiosity: 0.16,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.46,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

// Foot pivots sit at y = 6 voxels, flat taloned soles strictly at y = 0 (-6 * 0.018 = -0.108m)
const SOLE_Y_M = Number((-6 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((4 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  bendSign: Object.freeze({ L: -1, R: -1 }),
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
      at: Object.freeze([0, Number((2 * VOXEL_SIZE).toFixed(5)), Number((14 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const GARGOYLE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.12, 0.14], ry: [-0.16, 0.16], rz: [-0.10, 0.10], bend: 0.16 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.24, 0.28], ry: [-0.30, 0.30], rz: [-0.14, 0.14], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.22, 0.26], ry: [-0.32, 0.32], rz: [-0.14, 0.14], bend: 0.24 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.38, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.32 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.56, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.24, 0.24], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.24 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.38, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.32 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.56, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.24, 0.24], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.24 }),
});

/* ============================================================================
 * 3. Continuous Axial Loft Profiles (Pelvis, Torso, Neck, Head & Spiked Tail)
 * ========================================================================== */

const PELVIS_PROFILE = axialProfile([
  [-9, 44, 6.2, 4.6],
  [0, 45, 10.6, 6.0],
  [9, 44, 6.0, 4.4],
]);

const TORSO_PROFILE = axialProfile([
  [-11, 61, 8.4, 9.2],
  [-5, 62, 13.8, 12.6],
  [1, 63, 15.2, 13.4],
  [7, 62, 12.4, 11.4],
  [11, 61, 6.2, 7.0],
]);

const NECK_PROFILE = axialProfile([
  [-6, 77, 4.6, 4.2],
  [2, 78, 6.2, 5.2],
  [9, 78, 4.6, 4.2],
]);

const HEAD_PROFILE = axialProfile([
  [-6, 86, 5.2, 6.0],
  [0, 87, 8.2, 8.6],
  [6, 87, 8.6, 8.8],
  [12, 86, 6.8, 6.6],
  [17, 85, 4.6, 4.6],
  [20, 84.5, 2.8, 2.8],
]);

const TAIL_PROFILE = axialProfile([
  [-52, 27, 1.4, 1.4],
  [-44, 29, 2.4, 2.4],
  [-32, 34, 3.0, 3.0],
  [-20, 39, 3.6, 3.6],
  [-8, 43, 4.6, 4.6],
]);

const MOUTH_LIP = (z) => 83.4 - Math.max(0, (z - 6) * 0.05);

function shadeTorsoStone(x, y, z, v, u) {
  const ax = Math.abs(x);
  // Gilded belfry harness cross-straps and central medallion on chest
  if (z > 6 && Math.hypot(ax, y - 66) <= 3.2) return GILDED_BRIGHT(x, y, z);
  if (z > 4 && Math.abs(ax - Math.abs(y - 66) * 0.75) <= 1.2 && y >= 54 && y <= 73) {
    return GILDED_GOLD(x, y, z);
  }
  // Chiseled pectoral & rib stone highlights
  if (v > 0.35 && Math.abs(u) < 0.7) return STONE_LIGHT(x, y, z);
  if (v < -0.45) return STONE_DARK(x, y, z);
  return STONE_MAIN(x, y, z);
}

function shadeHeadStone(x, y, z, v) {
  const ax = Math.abs(x);
  // Glowing amber belfry sentry eyes
  if (z >= 10 && z <= 12 && ax >= 4 && ax <= 5 && y >= 88 && y <= 89) return EYE_AMBER;
  // Gilded belfry brow diadem crown
  if (z >= 4 && z <= 12 && y >= 92 && y <= 94) {
    return ax <= 2 ? GILDED_BRIGHT(x, y, z) : GILDED_GOLD(x, y, z);
  }
  if (v > 0.45) return STONE_LIGHT(x, y, z);
  if (v < -0.45) return STONE_DARK(x, y, z);
  return STONE_MAIN(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Limbs, Spars & Scalloped Wing Membranes)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.4));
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

function fillWingMembrane(point, x0, yTop0, yBot0, z0, x1, yTop1, yBot1, z1, archDepth = 4) {
  const steps = Math.max(10, Math.ceil(Math.abs(x1 - x0) * 1.5));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    const yTop = Math.round(yTop0 + (yTop1 - yTop0) * t);
    const scallop = Math.round(Math.sin(t * Math.PI) * archDepth);
    const yBot = Math.round(yBot0 + (yBot1 - yBot0) * t + scallop);
    for (let y = yBot; y <= yTop; y += 1) {
      const isEdge = y <= yBot + 1;
      const isRib = Math.abs(t - 0.5) < 0.05;
      const col = isEdge
        ? GILDED_BRONZE(x, y, z)
        : isRib
          ? MEMBRANE_RIB(x, y, z)
          : MEMBRANE_SLATE(x, y, z);
      point(x, y, z, col);
      point(x, y, z - 1, MEMBRANE_SLATE(x, y, z - 1));
    }
  }
}

/* ============================================================================
 * 5. Articulated Winged Gargoyle Rig Builder (Lazy)
 * ========================================================================== */

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyGargoyleClawStrike(joints, t, clip, params) {
  if (clip !== 'attack' && clip !== 'attack_claw_r' && clip !== 'attack_claw_l') return;
  const byName = jointsMap(joints);
  if (!byName) return;
  const w = 0.42;
  const s = 0.18;
  const r = 0.46;
  const raw = params?.attackElapsed ?? params?.actionElapsed;
  let elapsed = Math.max(0, raw ?? t);
  if (raw == null) elapsed %= w + s + r;
  const strike = smoothstep((elapsed - w) / s);
  const load = smoothstep(elapsed / w) * (1 - strike);
  const force = strike * (1 - smoothstep((elapsed - w - s) / r));
  const flare = Math.min(1, load * 0.9 + force * 1.15);
  const dir = clip === 'attack_claw_l' ? -1 : 1;
  const mainTag = dir > 0 ? 'R' : 'L';
  const offTag = dir > 0 ? 'L' : 'R';
  const set = (name, rx, ry, rz) => {
    const j = byName[name];
    if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  set('torso', -0.14 * load + 0.18 * force, dir * 0.22 * (load - force), null);
  set('head', -0.12 * load + 0.08 * force, -dir * 0.12 * (load - force), null);
  set('jaw', 0.28 * (0.45 * load + force), 0, 0);
  // Wide twin-clawed stone slash with aggressive forward lunge
  set(`arm_${mainTag}_upper`, -1.36 * load - 0.42 * force, dir * (0.76 * load - 0.92 * force), dir * (0.58 * load + 0.1 * force));
  set(`arm_${mainTag}_lower`, -0.92 * load + 0.24 * force, dir * 0.18 * (load - force), null);
  set(`arm_${offTag}_upper`, -1.04 * load - 0.56 * force, -dir * (0.46 * load - 0.52 * force), -dir * (0.48 * load));
  set(`arm_${offTag}_lower`, -0.78 * load + 0.16 * force, null, null);
  // Flare four-fold basalt wings wide during strike
  for (const [tag, side] of [['L', -1], ['R', 1]]) {
    set(`wing_${tag}_shoulder`, 0.08 * flare, side * (0.48 * (1 - flare) - 0.16 * flare), side * (0.82 * (1 - flare) + (0.36 * load - 0.18 * force)));
    set(`wing_${tag}_inner`, null, null, side * (-0.15 * (1 - flare) + 0.14 * flare));
    set(`wing_${tag}_wrist`, null, null, side * (-2.48 * (1 - flare) - 0.22 * flare));
    set(`wing_${tag}_tip`, null, null, side * (0.2 * (1 - flare) - 0.12 * flare));
  }
}

function wrapGargoyleHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.variants = Object.freeze({ ...(handle.variants ?? {}), attack: 'attack_claw_r' });
  handle.animate = function animateGargoyle(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyGargoyleClawStrike(handle.joints, t, clip, params);
    return out;
  };
  handle.bindMotion = function bindGargoyleMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateGargoyle(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyGargoyleClawStrike(driver.handle?.joints, t, clip, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 83, 6],
    lip: MOUTH_LIP,
    tip: 19,
    skin: shadeHeadStone,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const isOuterLip = (x, z) => {
    const [, rx] = HEAD_PROFILE(z);
    return Math.abs(x) >= rx - 2.0;
  };

  const pelvisPlug = loftSocketPlug(PELVIS_PROFILE, 0, 1, 0.32, 2);
  const neckPlug = loftSocketPlug(NECK_PROFILE, 2, -1, 0.32, 2);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -8, -1, 0.32, 2);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -20, 1, 0.32, 2);
  const tail2Plug = loftSocketPlug(TAIL_PROFILE, -32, 1, 0.32, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'winged_drake', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    limits: GARGOYLE_JOINT_LIMITS,
    oral: mouth.meta,
  });


function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
      );
      function loft(profile, start, end, shade) {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) point(x, y, z, color);
            }
          }
        }
      }
      draw({ point, clear, rod, loft });
    });
  };
}

  const add = sculptorWithEyeMat(builder);

  // 1. Pelvis: Chiseled Basalt Hips & Gilded Loin Plaque
  add('pelvis', 'root', [0, 44, 0], [-13, 36, -11], [13, 52, 11], ({ point, loft }) => {
    loft(PELVIS_PROFILE, -9, 9, (x, y, z, v) =>
      Math.abs(x) <= 2 && z > 5 ? GILDED_GOLD(x, y, z) : v > 0.2 ? STONE_MAIN(x, y, z) : STONE_DARK(x, y, z),
    );
    pelvisPlug.draw(loft, STONE_DARK);
    // Gilded waist belt & front apron tabard
    for (let y = 37; y <= 46; y += 1) {
      for (let x = -3; x <= 3; x += 1) {
        point(x, y, 7, Math.abs(x) === 3 || y === 37 ? GILDED_GOLD(x, y, 7) : STONE_DARK(x, y, 7));
      }
    }
  });

  // 2. Torso: Muscular Gothic Basalt Chest + Gilded Belfry Harness
  add('torso', 'pelvis', [0, 50, 0], [-18, 46, -13], [18, 78, 13], ({ rod, loft }) => {
    rod(
      [
        [0, 47, 0, 7.2],
        [0, 56, 0, 8.8],
      ],
      STONE_DARK(0, 51, 0),
    );
    loft(TORSO_PROFILE, -11, 11, shadeTorsoStone);
    // Rear shoulder wing mounts
    for (const sx of [-1, 1]) {
      rod(
        [
          [sx * 6, 68, -4, 4.5],
          [sx * 11, 68, -6, 4.2],
        ],
        GILDED_BRONZE(sx * 9, 68, -5),
      );
    }
  });

  // 3. Neck (`neck_0`): Corded Stone Sentry Neck
  add('neck_0', 'torso', [0, 74, 2], [-9, 70, -8], [9, 85, 11], ({ rod, loft }) => {
    loft(NECK_PROFILE, -6, 9, (x, y, z) =>
      y === 74 ? GILDED_GOLD(x, y, z) : STONE_MAIN(x, y, z),
    );
    neckPlug.draw(loft, STONE_DARK);
    rod(
      [
        [0, 72, 1, 4.2],
        [0, 83, 4, 4.0],
      ],
      STONE_DARK(0, 77, 2),
    );
  });

  // 4. Head: Horned Crowned Gargoyle Skull + Oral Cavity Upper Vault
  add('head', 'neck_0', [0, 82, 4], [-15, 78, -14], [15, 104, 22], ({ point, rod, loft }) => {
    rod(
      [
        [0, 80, 3, 4.2],
        [0, 86, 5, 4.5],
      ],
      STONE_DARK(0, 83, 4),
    );
    loft(HEAD_PROFILE, -6, 20, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if ((c === ORAL_GUM || c === ORAL_PALATE) && isOuterLip(x, z)) {
        return shadeHeadStone(x, y, z, v);
      }
      if (c === mouth.meta.throat && (isOuterLip(x, z) || depth <= 1.5)) {
        return shadeHeadStone(x, y, z, v);
      }
      return c;
    });
    mouth.dentition({ point }, true);

    // Swept-back curved obsidian-and-gilt gargoyle horns + pointed stone ears
    for (const sx of [-1, 1]) {
      const hornPts = [
        [sx * 5, 92, 4, 2.2],
        [sx * 9, 97, -1, 1.8],
        [sx * 12, 101, -7, 1.3],
        [sx * 10, 102, -12, 0.8],
      ];
      for (let i = 1; i < hornPts.length; i += 1) {
        const [x0, y0, z0, r0] = hornPts[i - 1];
        const [x1, y1, z1, r1] = hornPts[i];
        fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, (x, y, z, t) =>
          i === hornPts.length - 1 && t > 0.3 ? GILDED_GOLD(x, y, z) : HORN_OBSIDIAN(x, y, z),
        );
      }
      // Pointed swept stone ears
      fillTaperedLimb(point, sx * 7, 88, 2, sx * 13, 91, -4, 1.8, 0.7, (x, y, z) => STONE_LIGHT(x, y, z));
    }
    // Option B in-place eye socket: clear old pocket & carve 1-voxel dark backing
    for (const _es of [-1, 1]) {
      for (let _ox = 0; _ox <= 1; _ox++) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            if (typeof clear === 'function') clear(_es * (4 + _ox), 88 + _oy, 10 + _oz);
          }
        }
      }
      for (let _oy = 0; _oy <= 1; _oy++) {
        for (let _oz = -1; _oz <= 1; _oz++) {
          point(_es * (4 - 1), 88 + _oy, 10 + _oz, 0x0e0f12, 1);
        }
      }
    }
    // Glowing amber belfry sentry eyes ('eye_cornea') & stone brow socket ('eyelid_skin')
    for (const sx of [-1, 1]) {
      for (let z = 9; z <= 13; z += 1) {
        for (let dx = 3; dx <= 6; dx += 1) {
          point(sx * dx, 90, z, STONE_DARK(sx * dx, 90, z), 'eyelid_skin');
          point(sx * dx, 91, z, STONE_DARK(sx * dx, 91, z), 'eyelid_skin');
          point(sx * dx, 87, z, STONE_DARK(sx * dx, 87, z), 'eyelid_skin');
        }
      }
      for (let z = 11; z <= 14; z += 1) {
        for (let dx = 5; dx <= 7; dx += 1) {
          point(sx * dx, 88, z, EYE_AMBER, 'eye_cornea');
          point(sx * dx, 89, z, EYE_AMBER, 'eye_cornea');
        }
      }
    }
    // Gilded crown central spire
    fillTaperedLimb(point, 0, 94, 8, 0, 99, 9, 1.6, 0.6, (x, y, z) => GILDED_BRIGHT(x, y, z));
  });

  // 5. Jaw: Articulated Fanged Stone Lower Jaw with interior stone hinge
  add('jaw', 'head', [0, 83, 6], [-9, 77, 1], [9, 87, 20], ({ point, clear, rod, loft }) => {
    rod([[-2.8, 83, 6, 2.0], [2.8, 83, 6, 2.0]], STONE_DARK(0, 83, 6));
    loft(HEAD_PROFILE, 3, 20, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if ((c === ORAL_GUM || c === ORAL_TONGUE) && (isOuterLip(x, z) || depth <= 1.2)) {
        return shadeHeadStone(x, y, z, v);
      }
      return c;
    });
    mouth.dentition({ point }, false);
    for (let z = 11; z <= 15; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const yTop = 83 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = yTop + 1; y <= 85; y += 1) clear(x, y, z);
        point(x, yTop, z, ax <= 1 && yTop >= 81 ? ORAL_TONGUE : shadeHeadStone(x, yTop, z, -0.5));
      }
    }
  });

  // 6. Three-Segment Spiked Belfry Tail (`tail_0 -> tail_1 -> tail_2`)
  add('tail_0', 'pelvis', [0, 43, -8], [-7, 34, -22], [7, 49, -4], ({ loft }) => {
    loft(TAIL_PROFILE, -20, -8, (x, y, z, v) => (v > 0.6 ? GILDED_BRONZE(x, y, z) : STONE_MAIN(x, y, z)));
    tail0Plug.draw(loft, STONE_DARK);
  });

  add('tail_1', 'tail_0', [0, 39, -20], [-6, 29, -34], [6, 44, -14], ({ loft }) => {
    loft(TAIL_PROFILE, -32, -20, (x, y, z, v) => (v > 0.6 ? GILDED_GOLD(x, y, z) : STONE_MAIN(x, y, z)));
    tail1Plug.draw(loft, STONE_DARK);
  });

  add('tail_2', 'tail_1', [0, 34, -32], [-7, 23, -55], [7, 39, -26], ({ point, loft }) => {
    loft(TAIL_PROFILE, -52, -32, (x, y, z) => STONE_DARK(x, y, z));
    tail2Plug.draw(loft, STONE_DARK);
    // Gilded barbed spade tip at z = -54..-46
    for (let z = -54; z <= -46; z += 1) {
      const halfW = Math.max(1, Math.round(4.5 * Math.sin(((z + 54) / 8) * Math.PI)));
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        point(dx, 27, z, Math.abs(dx) >= halfW - 1 ? GILDED_BRIGHT(dx, 27, z) : GILDED_GOLD(dx, 27, z));
        if (Math.abs(dx) <= 1) point(dx, 28, z, GILDED_GOLD(dx, 28, z));
      }
    }
  });

  // 7. Four-Fold Articulated Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xSh = sx * 10;
    const xIn = sx * 24;
    const xWr = sx * 46;
    const xTp = sx * 72;
    const xEnd = sx * 92;

    const minX = (a, b, pad) => Math.min(a, b) - pad;
    const maxX = (a, b, pad) => Math.max(a, b) + pad;

    // Segment 1: wing_{L,R}_shoulder
    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [xSh, 68, -6],
      [minX(xSh, xIn, 4), 52, -14],
      [maxX(xSh, xIn, 4), 83, -2],
      ({ point }) => {
        fillTaperedLimb(point, xSh, 68, -6, xIn, 78, -10, 3.6, 3.0, (x, y, z, t) =>
          t > 0.7 || t < 0.2 ? GILDED_GOLD(x, y, z) : STONE_LIGHT(x, y, z),
        );
        fillWingMembrane(point, xSh, 66, 54, -7, xIn, 76, 56, -10, 3);
      },
    );

    // Segment 2: wing_{L,R}_inner
    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [xIn, 78, -10],
      [minX(xIn, xWr, 4), 52, -16],
      [maxX(xIn, xWr, 4), 90, -6],
      ({ point }) => {
        fillTaperedLimb(point, xIn, 78, -10, xWr, 86, -12, 3.1, 2.5, (x, y, z) =>
          y > 82 ? GILDED_BRIGHT(x, y, z) : GILDED_GOLD(x, y, z),
        );
        fillWingMembrane(point, xIn, 76, 56, -10, xWr, 84, 58, -12, 5);
      },
    );

    // Segment 3: wing_{L,R}_wrist (with gilded thumb-claw, mid-wing finger ribs, and outer tip spar)
    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [xWr, 86, -12],
      [minX(xWr, xEnd, 4), 52, -16],
      [maxX(xWr, xEnd, 4), 94, -3],
      ({ point }) => {
        // Primary leading spar
        fillTaperedLimb(point, xWr, 86, -12, xTp, 82, -10, 2.6, 2.0, (x, y, z) => GILDED_GOLD(x, y, z));
        // Secondary downward finger rib
        fillTaperedLimb(point, xWr, 85, -12, sx * 58, 58, -11, 1.5, 0.9, (x, y, z) => GILDED_BRONZE(x, y, z));
        // Ornate gilded thumb-claw spur at wrist apex
        fillTaperedLimb(point, xWr, 86, -12, xWr + sx * 3, 92, -8, 1.8, 0.7, (x, y, z) => GILDED_BRIGHT(x, y, z));
        fillWingMembrane(point, xWr, 84, 58, -12, xTp, 80, 56, -10, 5);
        // Outer wing tip spar & membrane
        fillTaperedLimb(point, xTp, 82, -10, xEnd, 70, -6, 2.0, 0.9, (x, y, z) => GILDED_BRIGHT(x, y, z));
        fillWingMembrane(point, xTp, 80, 56, -10, xEnd, 69, 64, -6, 3);
      },
    );
  }

  // 8. Clawed Sentry Arms (`arm_L/R_upper` carrying forearm & gilded claws)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ax = sx * 15;
    add(
      `arm_${sideName}_upper`,
      'torso',
      [ax, 68, 2],
      [ax - 6, 32, -5],
      [ax + 8, 75, 16],
      ({ point }) => {
        fillTaperedLimb(point, ax, 69, 2, ax + sx * 2, 51, 3, 3.8, 3.0, (x, y, z, t) =>
          t < 0.25 ? GILDED_GOLD(x, y, z) : STONE_MAIN(x, y, z),
        );
        fillTaperedLimb(point, ax + sx * 2, 52, 3, ax + sx * 2, 37, 11, 3.1, 2.4, (x, y, z, t) =>
          t > 0.65 ? GILDED_GOLD(x, y, z) : STONE_LIGHT(x, y, z),
        );
        // Three curved gilded stone claws at hand tip
        for (const cx of [-2, 0, 2]) {
          fillTaperedLimb(
            point,
            ax + sx * 2 + cx,
            37,
            11,
            ax + sx * 2 + cx,
            34,
            15,
            0.9,
            0.5,
            (x, y, z) => GILDED_BRIGHT(x, y, z),
          );
        }
      },
    );
  }

  // 9. Crouched Taloned Stone Legs (`leg_L/R_upper -> leg_L/R_lower -> foot_L/R`, flat soles at y = 0)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 9;

    add(
      `leg_${sideName}_upper`,
      'pelvis',
      [lx, 42, 0],
      [lx - 6, 22, -8],
      [lx + 6, 47, 6],
      ({ point }) => {
        fillTaperedLimb(point, lx, 44, 0, lx, 25, -2, 4.6, 3.6, (x, y, z) => STONE_MAIN(x, y, z));
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 25, -2],
      [lx - 5, 4, -8],
      [lx + 5, 29, 6],
      ({ point }) => {
        fillTaperedLimb(point, lx, 26, -2, lx, 6, 0, 3.6, 2.8, (x, y, z, t) =>
          t < 0.2 ? GILDED_GOLD(x, y, z) : STONE_LIGHT(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 6, 0],
      [lx - 6, 0, -6],
      [lx + 6, 9, 12],
      ({ point }) => {
        // Ankle overlap core
        fillTaperedLimb(point, lx, 8, 0, lx, 2, 1, 2.8, 3.0, (x, y, z) => STONE_DARK(x, y, z));
        // Flat perched sole base strictly at y = 0..2
        for (let z = -3; z <= 6; z += 1) {
          for (let dx = -3; dx <= 3; dx += 1) {
            for (let y = 0; y <= 2; y += 1) {
              point(lx + dx, y, z, y === 0 ? STONE_DARK(lx + dx, y, z) : STONE_MAIN(lx + dx, y, z));
            }
          }
        }
        // Three forward taloned claws + rear spur strictly flat at y = 0..1
        for (const tx of [-3, 0, 3]) {
          for (let z = 6; z <= 11; z += 1) {
            point(lx + tx, 0, z, z >= 9 ? GILDED_GOLD(lx + tx, 0, z) : STONE_LIGHT(lx + tx, 0, z));
            if (z <= 9) point(lx + tx, 1, z, STONE_LIGHT(lx + tx, 1, z));
          }
        }
        for (let z = -5; z <= -3; z += 1) {
          point(lx, 0, z, GILDED_BRONZE(lx, 0, z));
          point(lx, 1, z, STONE_DARK(lx, 1, z));
        }
      },
    );
  }

  return wrapGargoyleHandle(builder.complete());
}

/* ============================================================================
 * 6. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.72, y: 0, z: -1.04 }),
  max: Object.freeze({ x: 1.72, y: 1.88, z: 0.44 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.45, y: 0, z: -0.35 }),
      max: Object.freeze({ x: 0.45, y: 1.82, z: 0.35 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((2 * VOXEL_SIZE).toFixed(5)), Number((14 * VOXEL_SIZE).toFixed(5))]),
  }),
  wing_l_tip: Object.freeze({ bone: 'wing_L_wrist', offset: Object.freeze([-0.36, -0.2, 0.06]) }),
  wing_r_tip: Object.freeze({ bone: 'wing_R_wrist', offset: Object.freeze([0.36, -0.2, 0.06]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 160000,
  maxDrawCalls: 30,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_mon_golden_belfry_gargoyle_sentry',
  kind: 'creature_portrait',
  stoneHex: 0x4c525c,
  goldHex: 0xd4a843,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'winged_drake',
  sizeTier: 'medium_winged',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

function _w8aOrig_buildVisual(ctx = {}) {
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

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '鎏金钟楼石像鬼哨兵',
    nameEn: 'Golden Belfry Gargoyle Sentry',
    lore: '蹲踞在古钟楼檐角守望的玄武岩鎏金石像鬼，展开四段折翼与鎏金翼骨掠空扑击，双弯角与尖牙石口在受惊时张颌咆哮。',
    icon: ICON_RECIPE.recipeId,
    tags: ['monster', 'isekai_ecology', 'gargoyle', 'winged_drake', 'belfry_sentry'],
    rigCategory: 'winged_drake',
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '鎏金钟楼石像鬼哨兵',
  nameEn: 'Golden Belfry Gargoyle Sentry',
  lore: '蹲踞在古钟楼檐角守望的玄武岩鎏金石像鬼，展开四段折翼与鎏金翼骨掠空扑击，双弯角与尖牙石口在受惊时张颌咆哮。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'isekai_ecology',
    'gargoyle',
    'winged_drake',
    'belfry_sentry',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
