/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_avalanche_sabertooth.js
 * Session 5 Phase 2 - Wave P2F41 Seat neon03:
 * `c7_apex_avalanche_sabertooth` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 雪崩剑齿豹 / Avalanche Sabertooth Panther (Apex Tier A).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Apex tundra permafrost sabertooth predator lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across a muscular frost-white
 *   and slate-rosette winter feline body, billowing snow-white shoulder mane,
 *   and translucent glacier-blue ice crystal spines along the dorsal ridge.
 * - Iconic oversized curved frost-ivory upper saber fangs flanking wide-gaping
 *   roaring jaws carved via `oralSculpt` (`oral: mouth.meta`), glacier-cyan
 *   eyes, alert feline ears (`ear_L`, `ear_R`), and a thick 3-segment balance
 *   tail (`tail_0 -> tail_1 -> tail_2`) with frost-crystal studs.
 * - Broad snowshoe-padded clawed feline limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`
 *   + `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'canid'`, FL/FR/BL/BR contacts).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.26,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.26, dorsalKeel: 0.13, ventralKeel: 0.09,
      flankFlat: 0.25, pearBias: 0.08, croupGroove: 0.07,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.16, 0.27, 23),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#74e2ff",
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
        -0.15,
        0.05,
        0.225
      ],
      "max": [
        -0.125,
        0.1,
        0.275
      ]
    },
    "center": [
      -0.1375,
      0.075,
      0.25
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#5cd6ff",
    "eyelidHex": "#4a5568",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5cd6ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.15,
        0.05,
        0.225
      ],
      "max": [
        0.175,
        0.1,
        0.275
      ]
    },
    "center": [
      0.1625,
      0.075,
      0.25
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#5cd6ff",
    "eyelidHex": "#4a5568",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5cd6ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


export const ASSET_ID = 'c7_apex_avalanche_sabertooth';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
const VOXEL_SIZE = 0.025; // 25mm per voxel (~3.1m long, ~1.05m wide, ~1.40m tall, Apex scale)

/* ============================================================================
 * 1. Coherent Frost-White Coat, Slate Rosette, Ice-Crystal & Saber Palettes
 * ========================================================================== */

const FUR_SNOW = paint('fur', 0xf2f7fc);
const FUR_FROST = paint('fur', 0xd6e3f0);
const FUR_SILVER = paint('fur', 0xc2d1e0);
const FUR_SLATE = paint('fur', 0x5c6f87);
const FUR_ROSETTE = paint('fur', 0x364356);
const MANE_FROST = paint('fur', 0xe8f3fc);
const MANE_SHADOW = paint('fur', 0xadc3db);

const ICE_DEEP = paint('metal', 0x2a88c8);
const ICE_CRYSTAL = paint('metal', 0x4cc9ff);
const ICE_BRIGHT = 0x9ce8ff;

const SABER_IVORY = paint('ashlar', 0xf8fcff);
const SABER_FROST_EDGE = 0xc4efff;
const CLAW_SLATE = paint('ashlar', 0x2b3442);
const NOSE_DARK = paint('ashlar', 0x242b36);
const EYE_GLACIER = 0x54ecff;
const EYE_PUPIL = 0x0d1620;

const ORAL_GUM = 0xa83e4c;
const ORAL_PALATE = 0xc25260;
const ORAL_TONGUE = 0xd66370;

/* ============================================================================
 * 2. Apex Tundra Sabertooth Motion Profile, Canid Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.48,
  moodTint: Object.freeze([0.36, 0.82, 0.98]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.15, 0.05, 0.225], max: [-0.125, 0.1, 0.275] }, center: [-0.1375, 0.075, 0.25], facing: [-1, 0, 0], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#5cd6ff', eyelidHex: '#4a5568', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.15, 0.05, 0.225], max: [0.175, 0.1, 0.275] }, center: [0.1625, 0.075, 0.25], facing: [1, 0, 0], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#5cd6ff', eyelidHex: '#4a5568', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Medium';
export const ATTACK_STYLE = 'feline_pounce_rake';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.54,
  sway: 0.058,
  lateral: 0.026,
  counter: 0.072,
  tailLag: 0.64,
  crestLag: 0.2,
  breathHz: 0.36,
  breath: 0.011,
  curiosity: 0.16,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.54,
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Broad snowshoe feline paws pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.025 = -0.075m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2.5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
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
        Number((-1.5 * VOXEL_SIZE).toFixed(5)),
        Number((16 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'ice_crown',
      bone: 'torso',
      at: Object.freeze([
        0,
        Number((18 * VOXEL_SIZE).toFixed(5)),
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Apex Sabertooth Axial Profile (Haunches -> Mane -> Muzzle)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 28.5, 6.8, 7.2],
  [-20, 29.5, 10.0, 9.8],
  [-8, 29.8, 9.4, 9.4],
  [6, 31.2, 12.2, 11.8],
  [18, 32.8, 13.6, 13.0],
  [27, 34.8, 11.8, 11.6],
  [35, 36.8, 9.6, 9.2],
  [43, 35.6, 7.2, 7.0],
  [49, 34.6, 5.0, 4.6],
]);

const MOUTH_LIP = (z) => 33.4 - Math.max(0, (z - 38) * 0.06);

function shadeAvalancheSabertooth(x, y, z, v, u) {
  // Dark slate feline nose leather at snout tip
  if (z >= 48 && v > 0.1 && Math.abs(x) <= 2) {
    return NOSE_DARK(x, y, z);
  }
  // Pure snow-white belly and lower throat
  if (v < -0.45) {
    return FUR_SNOW(x, y, z);
  }
  // Heavy frosted-white & ice-shadow mane across shoulders and neck (z = 14..33)
  if (z >= 14 && z <= 33) {
    const tuft = Math.abs((z + Math.round(y * 0.45)) % 4);
    if (v > 0.62 && Math.abs(u) < 0.35) {
      return tuft === 0 ? ICE_CRYSTAL(x, y, z) : MANE_FROST(x, y, z);
    }
    return tuft === 0 ? MANE_SHADOW(x, y, z) : MANE_FROST(x, y, z);
  }
  // Snow-leopard dark slate rosettes across silver-frost flanks
  const rosette = Math.sin(x * 0.32 + z * 0.1) * Math.cos(z * 0.24 + y * 0.18);
  if (rosette > 0.56 && v > -0.25 && z > -26 && z < 14) {
    return FUR_ROSETTE(x, y, z);
  }
  if (v > 0.48) {
    return FUR_SLATE(x, y, z);
  }
  return v > 0.05 ? FUR_SILVER(x, y, z) : FUR_FROST(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Glacier Ice Spines, Saber Fangs, Snow Paws)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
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

function addGlacierIceCrystal(point, x0, y0, z0, dx, dy, dz, rBase) {
  fillTaperedTube(point, x0, y0, z0, x0 + dx, y0 + dy, z0 + dz, rBase, 0.6, (x, y, z, t) => {
    if (t > 0.72) return ICE_BRIGHT;
    if (t > 0.28) return ICE_CRYSTAL(x, y, z);
    return ICE_DEEP(x, y, z);
  });
}

function addFrostManeCollar(point, zCenter, yCenter, rBase, tuftLen, count) {
  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const x0 = dx * rBase;
    const y0 = yCenter + dy * rBase;
    const x1 = dx * (rBase + tuftLen);
    const y1 = yCenter + dy * (rBase + tuftLen * (dy < -0.2 ? 0.85 : 1.0));
    const z1 = zCenter - 5.0 - (i % 2) * 2.0;
    fillTaperedTube(point, x0, y0, zCenter, x1, y1, z1, 2.5, 0.9, (x, y, z, t) => {
      if (t > 0.76) return i % 3 === 0 ? ICE_BRIGHT : FUR_SNOW(x, y, z);
      if (t > 0.35) return MANE_FROST(x, y, z);
      return MANE_SHADOW(x, y, z);
    });
  }
}

function addMegaSaberFang(point, sx) {
  // Iconic oversized curved frost-ivory sabertooth upper canine sweeping well below mandible
  const steps = 22;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = sx * (3.6 + 0.8 * Math.sin(t * Math.PI * 0.7));
    const cy = 33.4 - 12.6 * t;
    const cz = 46.8 + 1.8 * Math.sin(t * Math.PI * 0.65) - 2.2 * t * t;
    const rx = Math.max(0.55, 1.35 * (1 - t * 0.58));
    const rz = Math.max(0.65, 1.85 * (1 - t * 0.55));
    const irx = Math.ceil(rx);
    const irz = Math.ceil(rz);
    for (let dx = -irx; dx <= irx; dx += 1) {
      for (let dz = -irz; dz <= irz; dz += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
          const px = Math.round(cx + dx);
          const py = Math.round(cy);
          const pz = Math.round(cz + dz);
          const col = dz < -rz * 0.35 || t > 0.78 ? SABER_FROST_EDGE : SABER_IVORY(px, py, pz);
          point(px, py, pz, col);
        }
      }
    }
  }
}

function fillSnowshoeFelinePaw(point, footX, footZ) {
  // Wide snowshoe-padded muscular feline paw strictly grounded at y = 0..3
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -2; dz <= 4; dz += 1) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 13) {
        for (let y = 0; y <= 3; y += 1) {
          const col = y === 0
            ? FUR_ROSETTE(footX + dx, y, footZ + dz)
            : y === 3
              ? FUR_FROST(footX + dx, y, footZ + dz)
              : FUR_SNOW(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }
  // Four heavy dark-slate retractable snow-grip claws at y = 0..1
  for (const dx of [-3, -1, 1, 3]) {
    point(footX + dx, 0, footZ + 5, CLAW_SLATE(footX + dx, 0, footZ + 5));
    point(footX + dx, 1, footZ + 4, CLAW_SLATE(footX + dx, 1, footZ + 4));
  }
}

/* ============================================================================
 * 5. Articulated Avalanche Sabertooth Panther Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 33.2, 38],
    lip: MOUTH_LIP,
    tip: 48,
    skin: shadeAvalancheSabertooth,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 21, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 21, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 32, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 32, -1, 0.2, 2);

  const JOINT_LIMITS = Object.freeze({
    pelvis: jointLimits('pelvis', false, { rx: [-0.22, 0.24], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
    torso: jointLimits('torso', false, { rx: [-0.24, 0.26], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
    neck: jointLimits('neck', false, { rx: [-0.42, 0.45], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
    head: jointLimits('head', false, { rx: [-0.38, 0.36], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.65], ry: [-0.06, 0.06], rz: [-0.05, 0.05] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.22], rz: [-0.18, 0.24] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.22, 0.22], ry: [-0.22, 0.18], rz: [-0.24, 0.18] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.48, 0.45], ry: [-0.52, 0.52], rz: [-0.35, 0.35] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.45, 0.45], ry: [-0.56, 0.56], rz: [-0.35, 0.35] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.45, 0.45], ry: [-0.58, 0.58], rz: [-0.35, 0.35] }),
  });

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 38, tip: 47 },
    solve(n, t, clip) {
      const isRoar = clip === 'roar' || clip === 'special';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_pounce';
      const isFast = clip === 'run' || clip === 'attack_charge' || clip === 'attack_pounce';

      if (n.name === 'jaw') {
        n.rotation.x += isRoar || isBite
          ? 0.68 * (0.5 + 0.5 * Math.sin(t * 6.0))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 1.6));
      } else if (n.name === 'neck' && isRoar) {
        n.rotation.x -= 0.22 * (0.5 + 0.5 * Math.sin(t * 3.5));
      } else if (n.name === 'tail_0') {
        n.rotation.y += (isFast ? 0.28 : 0.16) * Math.sin(t * (isFast ? 5.6 : 2.2));
      } else if (n.name === 'tail_1') {
        n.rotation.y += (isFast ? 0.38 : 0.24) * Math.sin(t * (isFast ? 5.6 : 2.2) - 0.55);
      } else if (n.name === 'tail_2') {
        n.rotation.y += (isFast ? 0.5 : 0.34) * Math.sin(t * (isFast ? 5.6 : 2.2) - 1.1);
        n.rotation.x += 0.12 * Math.sin(t * 2.8);
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * (isRoar ? -0.26 : 0.11 * Math.sin(t * 3.0 + (s > 0 ? 0.4 : 0)));
      }
    },
  });

  const semBuilder = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return builder.bone(name, parent, pivot);
      return builder.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, typeof mat === 'string' && mat.length > 0 ? mat : 'fur');
        return sculptFn(g);
      });
    },
  };
  const add = sculptor(semBuilder);

  // 1. Pelvis: Powerful Snow-Leopard Haunches with Glacier Ice Spines
  add('pelvis', 'root', [0, 29, -15], [-13, 18, -30], [13, 47, -1], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -28, -4, shadeAvalancheSabertooth);
    pelvisToTorsoPlug.draw(loft, FUR_SILVER);
    addGlacierIceCrystal(point, 0, 38, -10, 0, 7, -4, 1.9);
    addGlacierIceCrystal(point, 0, 37, -19, 0, 6, -4, 1.6);
  });

  // 2. Torso: Massive Broad Sabertooth Chest, Heavy Frost Mane & Glacier Dorsal Crystals
  add('torso', 'pelvis', [0, 30, -4], [-22, 18, -8], [22, 57, 25], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -4, 21, shadeAvalancheSabertooth);
    torsoToPelvisPlug.draw(loft, FUR_SILVER);
    torsoToNeckPlug.draw(loft, MANE_FROST);

    // Towering glacier-blue ice crystal spines along thoracic spine & shoulders
    addGlacierIceCrystal(point, 0, 40, -1, 0, 8, -4, 2.0);
    addGlacierIceCrystal(point, 0, 42, 8, 0, 10, -5, 2.3);
    addGlacierIceCrystal(point, 0, 44, 16, 0, 11, -5, 2.4);
    for (const sx of [-1, 1]) {
      addGlacierIceCrystal(point, sx * 10, 38, 14, sx * 5, 7, -4, 1.8);
    }

    // Thick billowing frost-white rear shoulder mane collar
    addFrostManeCollar(point, 19, 32, 11.2, 8.2, 13);
  });

  // 3. Neck: Heavy Winter Shoulder Mane & Twin Crown Ice Crystals
  add('neck', 'torso', [0, 33, 21], [-22, 18, 13], [22, 57, 36], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, 21, 32, shadeAvalancheSabertooth);
    neckToTorsoPlug.draw(loft, MANE_FROST);
    neckToHeadPlug.draw(loft, MANE_FROST);

    addGlacierIceCrystal(point, 0, 45, 25, 0, 9, -4, 2.1);
    addFrostManeCollar(point, 28, 35, 9.8, 9.0, 14);
  });


function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw, defaultMat = 'fur') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = defaultMat) => {
      if (color != null) g.set(x - a, y - b, z - c, color, resolveMat(mat));
    };
    const __legacySweep = (nodes, color, mat = defaultMat) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, matKey: resolveMat(mat), stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, mat = defaultMat) => {
      const resolvedMat = resolveMat(mat);
      const onlyEmpty = Boolean(mat && typeof mat === 'object' && mat.onlyEmpty);
      const z0 = Math.min(from, to);
      const z1 = Math.max(from, to);
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = profile(z);
        const m = Math.ceil(rx);
        const n = Math.ceil(ry);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            const x = dx;
            const y = Math.round(cy) + dy;
            const d = Math.hypot(dx / Math.max(0.5, rx), dy / Math.max(0.5, ry));
            if (d > 1) continue;
            if (onlyEmpty && g.isSolid(x - a, y - b, z - c)) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], resolveMat(res[1]));
            else g.set(x - a, y - b, z - c, res, resolvedMat);
          }
        }
      }
    };
    draw({ point, sweepLegacy: __legacySweep, loft, clear });
  });
}

  // 4. Head: Broad Apex Sabertooth Cranium, Iconic Mega-Long Saber Fangs & Option B Glacier Eyes
  sculptBoneWithMat(builder, 'head', 'neck', [0, 36, 32], [-14, 19, 29], [14, 49, 52], ({ point, loft, clear }) => {
    __w13aLoft(point, BODY_PROFILE, 32, 49, mouth.upper);
    // Internal throat bulkhead (z=36..38) & vaulted palate roof strictly inside sabertooth muzzle (z=40..44)
    for (let z = 36; z <= 38; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 31; y <= 35; y += 1) {
          point(x, y, z, z === 38 ? mouth.meta.throat : MANE_SHADOW(x, y, z));
        }
      }
    }
    for (let z = 40; z <= 44; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = 34 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 30; y < roofY; y += 1) clear(x, y, z);
        point(x, roofY, z, ORAL_PALATE);
      }
    }
    for (let z = 45; z <= 47; z += 1) {
      clear(0, 33, z);
    }
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, MANE_FROST);

    // Glacier ice brow crest spikes
    addGlacierIceCrystal(point, 0, 44, 37, 0, 4, -3, 1.4);

    for (const sx of [-1, 1]) {
      // Option B glacier eyes aligned to lodStep: 2 bins ([-6,-5] -> 4, [4,5] -> 9 with loX=-14)
      // Pull dark brow back to z=39..42 and clear forward sightline z=41..47 so both eyes glow cyan in +Z, 3/4, +X
      const x0 = sx < 0 ? -6 : 4;
      const x1 = sx < 0 ? -5 : 5;
      for (let z = 39; z <= 42; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          point(x, 40, z, FUR_ROSETTE(x, 40, z), 'eyelid_skin');
        }
      }
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 38; y <= 39; y += 1) {
          for (let z = 41; z <= 47; z += 1) clear(x, y, z);
          for (let z = 41; z <= 43; z += 1) {
            point(x, y, z, EYE_GLACIER, 'eye_cornea');
          }
        }
      }

      // Swept frost-white cheek whiskers/ruffs
      fillTaperedTube(point, sx * 7, 35, 36, sx * 13, 33, 30, 2.0, 0.8, (x, y, z, t) =>
        t > 0.6 ? FUR_SNOW(x, y, z) : MANE_SHADOW(x, y, z),
      );

      // Iconic mega-long curved frost-ivory sabertooth fangs!
      addMegaSaberFang(point, sx);
    }
  });

  // 5. Jaw: Deeply Articulated Wide-Gaping Lower Mandible + internal tongue trough
  sculptBoneWithMat(builder, 'jaw', 'head', [0, 33, 38], [-6, 27, 37], [6, 35, 49], ({ point, clear, loft }) => {
    __w13aLoft(point, BODY_PROFILE, 38, 48, mouth.lower);
    // Contoured internal tongue trough strictly inside lower mandible (z=40..44, x=-2..2)
    for (let z = 40; z <= 44; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const floorY = 33 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 35; y += 1) clear(x, y, z);
        point(x, floorY, z, ORAL_TONGUE);
        for (let y = 28; y < floorY; y += 1) point(x, y, z, FUR_SNOW(x, y, z));
      }
    }
    mouth.dentition({ point }, false);
    for (const sx of [-1, 1]) {
      point(sx * 2, 34, 46, SABER_IVORY(sx * 2, 34, 46));
      point(sx * 2, 35, 46, SABER_IVORY(sx * 2, 35, 46));
    }
  });

  // 6. Alert Rounded Snow-Leopard Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 6;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 43, 35],
      [Math.min(ex, ex + sx * 4) - 2, 42, 32],
      [Math.max(ex, ex + sx * 4) + 2, 49, 38],
      ({ point }) => {
        fillTaperedTube(point, ex, 43, 35, ex + sx * 3, 47, 35, 2.1, 1.1, (x, y, z, t) =>
          t > 0.6 ? FUR_ROSETTE(x, y, z) : FUR_FROST(x, y, z),
        );
      },
    );
  }

  // 7. Thick 3-Segment Snow-Leopard Counter-Balance Tail (`tail_0..tail_2`)
  add('tail_0', 'pelvis', [0, 29, -28], [-5, 21, -45], [5, 36, -26], ({ point }) => {
    fillTaperedTube(point, 0, 29, -27, 0, 25, -43, 3.0, 2.5, (x, y, z) =>
      z % 6 === 0 ? FUR_ROSETTE(x, y, z) : FUR_FROST(x, y, z),
    );
    addGlacierIceCrystal(point, 0, 29, -35, 0, 5, -3, 1.2);
  });

  add('tail_1', 'tail_0', [0, 25, -43], [-5, 17, -60], [5, 32, -41], ({ point }) => {
    fillTaperedTube(point, 0, 25, -42, 0, 22, -58, 2.5, 2.2, (x, y, z) =>
      z % 6 === 0 ? FUR_ROSETTE(x, y, z) : FUR_SILVER(x, y, z),
    );
    addGlacierIceCrystal(point, 0, 25, -50, 0, 5, -3, 1.1);
  });

  add('tail_2', 'tail_1', [0, 22, -58], [-6, 16, -75], [6, 30, -56], ({ point }) => {
    // Plush frost-white snow-leopard balance brush tip with ice crystal fin
    fillTaperedTube(point, 0, 22, -57, 0, 24, -72, 2.3, 2.8, (x, y, z, t) =>
      t > 0.65 ? FUR_SNOW(x, y, z) : t > 0.35 ? FUR_ROSETTE(x, y, z) : FUR_FROST(x, y, z),
    );
    addGlacierIceCrystal(point, 0, 26, -66, 0, 4, -4, 1.1);
  });

  // 8. Heavy Muscular Snowshoe-Pawed Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', isFront: true, sx: -1, hipX: -10, hipY: 26, hipZ: 14, kneeX: -10, kneeY: 14, kneeZ: 15, footX: -10, footZ: 16 },
    { key: 'FR', parent: 'torso', isFront: true, sx: 1, hipX: 10, hipY: 26, hipZ: 14, kneeX: 10, kneeY: 14, kneeZ: 15, footX: 10, footZ: 16 },
    { key: 'BL', parent: 'pelvis', isFront: false, sx: -1, hipX: -9, hipY: 26, hipZ: -17, kneeX: -9, kneeY: 14, kneeZ: -20, footX: -9, footZ: -18 },
    { key: 'BR', parent: 'pelvis', isFront: false, sx: 1, hipX: 9, hipY: 26, hipZ: -17, kneeX: 9, kneeY: 14, kneeZ: -20, footX: 9, footZ: -18 },
  ];

  for (const l of legDefs) {
    // 8a. Upper muscular winter feline shoulder/thigh
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [l.hipX - 6, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 5],
      [l.hipX + 6, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.8, 3.6, (x, y, z) =>
          (x + y + z) % 7 === 0 ? FUR_ROSETTE(x, y, z) : FUR_FROST(x, y, z),
        );
      },
    );

    // 8b. Lower heavy forearm/shin with ice-crystal elbow/hock spur
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [l.kneeX - 5, 2, Math.min(l.kneeZ, l.footZ) - 6],
      [l.kneeX + 5, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 3.4, 2.9, (x, y, z) =>
          FUR_SNOW(x, y, z),
        );
        // Glacier crystal spur jutting from elbow/hock
        addGlacierIceCrystal(point, l.kneeX, l.kneeY, l.kneeZ - 1, l.sx * 1, -2, -4, 1.3);
      },
    );

    // 8c. Broad snowshoe-padded clawed feline paw strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 5, 0, l.footZ - 3],
      [l.footX + 5, 4, l.footZ + 6],
      ({ point }) => {
        fillSnowshoeFelinePaw(point, l.footX, l.footZ);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 1.05,
  height: 1.42,
  depth: 3.12,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.0, y: 1.36, z: 3.04 }),
    offset: Object.freeze({ x: 0, y: 0.68, z: -0.2 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 120000,
  maxTriangles: 85000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.1, 1.45, 2.25]),
  targetOffset: Object.freeze([0, 0.7, 0.1]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'tundra_permafrost_apex',
  polityId: 'neutral_frost_peaks',
  sizeTier: 'large_beast',
  bodySizeM: 3.1,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  sculptMode: 'avalanche_sabertooth',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '雪崩剑齿豹',
  nameEn: 'Avalanche Sabertooth Panther',
  lore: '伏击于高山积雪陡坡，低伏抖耳即连环飞扑前兆，扑空咬入冻土瞬间双牙卡滞，趁机猛击吻侧可敲断寒霜牙。',
  category: 'creature',
  subCategory: 'apex_sabertooth',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'apex',
    'tundra_permafrost',
    'avalanche_sabertooth',
    'sabertooth',
    'quadruped',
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
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
