/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_thunder_mane_lion.js
 * Session 5 Phase 2 - Wave P2F32 Seat neon03:
 * `c6_mhe_thunder_mane_lion` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 雷鬃山狮 / Thunder-Mane Crag Lion.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Apex thunder-elemental feline predator lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across a muscular tawny-gold
 *   and storm-slate feline torso, radiating jagged lightning-charged mane
 *   spikes around the neck and shoulders (highlighted in electric gold and
 *   pale storm-cyan), and a regal roaring lion head.
 * - Wide-gaping fanged roaring jaws carved via `oralSculpt`
 *   (`oral: mouth.meta`), paired with cat-hearing alert ears (`ear_L`, `ear_R`)
 *   and a 3-segment lightning-patterned tail (`tail_0 -> tail_1 -> tail_2`)
 *   ending in a crackling electric mane tuft.
 * - Powerful clawed feline limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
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
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 thunder-lion sleek-flank sculpting helpers (Wave-13A anti-clone)
function __thunderLionLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx: rx * 0.99, ry, ryTop: ry * 0.98, ryBot: ry * 1.04,
      p: 2.06, dorsalKeel: 0.09, ventralKeel: 0.12,
      flankFlat: 0.28, pearBias: 0.04, croupGroove: 0.05,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.15, 0.31, 22),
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
      eyeGlowHex: "#f5be32",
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
        -0.105,
        0.042,
        0.168
      ],
      "max": [
        -0.084,
        0.084,
        0.231
      ]
    },
    "center": [
      -0.0945,
      0.063,
      0.1995
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "VerticalSlit",
    "irisHex": "#62f0ff",
    "eyelidHex": "#2a2f3a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#62f0ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.105,
        0.042,
        0.168
      ],
      "max": [
        0.126,
        0.084,
        0.231
      ]
    },
    "center": [
      0.1155,
      0.063,
      0.1995
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "VerticalSlit",
    "irisHex": "#62f0ff",
    "eyelidHex": "#2a2f3a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#62f0ff",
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


export const ASSET_ID = 'c6_mhe_thunder_mane_lion';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE = 0.021; // 21mm per voxel (~2.50m long, ~0.88m wide, ~1.18m tall)

/* ============================================================================
 * 1. Coherent Golden-Tawny, Storm-Slate & Electric Mane Palettes
 * ========================================================================== */

const FUR_TAWNY = paint('fur', 0xb88644);
const FUR_STORM_GREY = paint('fur', 0x4b5669);
const FUR_DARK_SLATE = paint('fur', 0x2f3848);
const BELLY_CREAM = paint('fur', 0xdcd4be);
const MANE_DEEP_GOLD = paint('fur', 0xc98a1c);
const MANE_STORM = paint('fur', 0x3b4e6b);
const LIGHTNING_GOLD = 0xffdd38;
const ARC_CYAN = 0x6ce8ff;
const NOSE_DARK = paint('ashlar', 0x241e1c);
const CLAW_IVORY = paint('ashlar', 0xebe4d2);
const FANG_IVORY = 0xf5f0e2;
const EYE_ELECTRIC = 0x62f0ff;
const EYE_PUPIL = 0x10141c;

const ORAL_GUM = 0xa84852;
const ORAL_PALATE = 0xc05e68;
const ORAL_TONGUE = 0xd66a74;

/* ============================================================================
 * 2. Apex Feline Predator Motion Profile, Canid/Feline Fit & Actions
 * ========================================================================== */


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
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
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.55,
  moodTint: Object.freeze([0.38, 0.94, 1.0]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.105, 0.042, 0.168], max: [-0.084, 0.084, 0.231] }, center: [-0.0945, 0.063, 0.1995], facing: [-1, 0, 0], voxelSize: 0.021, pupilShape: 'VerticalSlit', irisHex: '#62f0ff', eyelidHex: '#2a2f3a', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.105, 0.042, 0.168], max: [0.126, 0.084, 0.231] }, center: [0.1155, 0.063, 0.1995], facing: [1, 0, 0], voxelSize: 0.021, pupilShape: 'VerticalSlit', irisHex: '#62f0ff', eyelidHex: '#2a2f3a', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Medium',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.98,
  sway: 0.068,
  lateral: 0.028,
  counter: 0.06,
  tailLag: 0.56,
  crestLag: 0.2,
  breathHz: 0.52,
  breath: 0.012,
  curiosity: 0.36,
  windup: 0.24,
  strike: 0.11,
  recovery: 0.28,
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
  'sleep',
  'death',
]);

// Clawed feline paws pivots sit at y = 3 voxels, soles strictly at y = 0 (-3 * 0.021 = -0.063m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2.5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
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
        Number((15 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'mane_crown',
      bone: 'neck',
      at: Object.freeze([
        0,
        Number((16 * VOXEL_SIZE).toFixed(5)),
        Number((2 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Athletic Feline Lion Axial Profile (Haunches -> Mane -> Muzzle)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 28.0, 6.4, 6.8],
  [-20, 29.0, 9.6, 9.4],
  [-8, 29.2, 8.8, 8.8],
  [6, 30.2, 11.4, 11.0],
  [18, 31.5, 12.6, 12.2],
  [27, 34.0, 11.2, 11.2],
  [35, 36.5, 9.2, 8.8],
  [43, 35.4, 6.8, 6.6],
  [49, 34.4, 4.6, 4.4],
]);

const MOUTH_LIP = (z) => 33.4 - Math.max(0, (z - 38) * 0.06);

function shadeThunderLion(x, y, z, v, u) {
  // Dark feline nose leather at snout tip
  if (z >= 48 && v > 0.1 && Math.abs(x) <= 2) {
    return NOSE_DARK(x, y, z);
  }
  // Pale cream-silver underbelly and chin
  if (v < -0.45) {
    return BELLY_CREAM(x, y, z);
  }
  // Storm-grey & electric-gold shaggy mane collar around shoulders and neck (z = 16..34)
  if (z >= 16 && z <= 34) {
    const zig = Math.abs((z + Math.round(y * 0.5)) % 5);
    if (zig === 0 && (v > 0.1 || Math.abs(u) > 0.5)) {
      return ((x + z) & 1) === 0 ? LIGHTNING_GOLD : ARC_CYAN;
    }
    return v > 0.2 ? MANE_DEEP_GOLD(x, y, z) : MANE_STORM(x, y, z);
  }
  // Subtle storm-slate lightning flank markings over golden-tawny lion coat
  const bolt = Math.abs((z + Math.round(Math.sin(y * 0.35) * 3)) % 11);
  if (Math.abs(u) > 0.55 && bolt === 0 && z > -24 && z < 14) {
    return v > 0.15 ? FUR_DARK_SLATE(x, y, z) : ARC_CYAN;
  }
  if (v > 0.45) {
    return FUR_STORM_GREY(x, y, z);
  }
  return FUR_TAWNY(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Radiating Electric Mane Spikes, Lion Paws)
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

function addElectricManeRing(point, zCenter, yCenter, rBase, spikeLen, count) {
  const halfPairs = Math.max(1, Math.floor((count - 2) / 2));
  const drawSpike = (dx, dy, idx) => {
    const x0 = dx * rBase;
    const y0 = yCenter + dy * rBase;
    const x1 = dx * (rBase + spikeLen);
    const y1 = yCenter + dy * (rBase + spikeLen);
    const z1 = zCenter - 4.5 - (idx % 2) * 2.0;
    const isCyan = idx % 3 === 0;
    fillTaperedTube(point, x0, y0, zCenter, x1, y1, z1, 2.3, 0.7, (x, y, z, t) => {
      if (t > 0.72) return isCyan ? ARC_CYAN : LIGHTNING_GOLD;
      if (t > 0.35) return MANE_DEEP_GOLD(x, y, z);
      return MANE_STORM(x, y, z);
    });
  };
  // Unpaired vertical centerline spikes (top and bottom)
  drawSpike(0, 1, 0);
  drawSpike(0, -1, 1);
  // Explicit mirror-symmetric left/right pairs
  for (let i = 1; i <= halfPairs; i += 1) {
    const theta = (i / (halfPairs + 1)) * Math.PI;
    const dx = Math.sin(theta);
    const dy = Math.cos(theta);
    const pairIdx = i + 1;
    drawSpike(-dx, dy, pairIdx);
    drawSpike(dx, dy, pairIdx);
  }
}

function fillLionPaw(point, footX, footZ) {
  // Broad cushioned feline paw pad strictly grounded at y = 0..3
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -2; dz <= 4; dz += 1) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 10) {
        for (let y = 0; y <= 3; y += 1) {
          const col = y === 0
            ? FUR_DARK_SLATE(footX + dx, y, footZ + dz)
            : y === 3
              ? FUR_TAWNY(footX + dx, y, footZ + dz)
              : FUR_STORM_GREY(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }
  // Four sharp curved ivory lion claws extending forward at y = 0..1
  for (const dx of [-3, -1, 1, 3]) {
    point(footX + dx, 0, footZ + 5, CLAW_IVORY(footX + dx, 0, footZ + 5));
    point(footX + dx, 1, footZ + 4, CLAW_IVORY(footX + dx, 1, footZ + 4));
  }
}

/* ============================================================================
 * 5. Articulated Thunder-Mane Crag Lion Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 33.2, 38],
    lip: MOUTH_LIP,
    tip: 49,
    skin: shadeThunderLion,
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

  const lionLimits = {
    pelvis: jointLimits('pelvis', true, { rx: [-0.28, 0.30], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
    torso: jointLimits('torso', false, { rx: [-0.26, 0.30], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
    neck: jointLimits('neck', false, { rx: [-0.45, 0.65], ry: [-0.45, 0.45], rz: [-0.22, 0.22] }),
    head: jointLimits('head', false, { rx: [-0.40, 0.55], ry: [-0.45, 0.45], rz: [-0.20, 0.20] }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.48], ry: [-0.06, 0.06], rz: [-0.04, 0.04] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-0.22, 0.22] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-0.22, 0.22] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.55, 0.55], ry: [-0.60, 0.60], rz: [-0.28, 0.28] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.55, 0.55], ry: [-0.60, 0.60], rz: [-0.28, 0.28] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.55, 0.55], ry: [-0.60, 0.60], rz: [-0.28, 0.28] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.20], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    foot_FL: jointLimits('foot_FL', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.20], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    foot_FR: jointLimits('foot_FR', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    foot_BL: jointLimits('foot_BL', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    foot_BR: jointLimits('foot_BR', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  };

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    limits: ctx.limits ?? lionLimits,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isRoar = clip === 'roar' || clip === 'special';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_pounce';
      const isFast = clip === 'run' || clip === 'attack_charge' || clip === 'attack_pounce';

      if (n.name === 'jaw') {
        n.rotation.x += isRoar || isBite
          ? 0.56 * (0.5 + 0.5 * Math.sin(t * 6.5))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 1.8));
      } else if (n.name === 'neck' && isRoar) {
        n.rotation.x -= 0.22 * (0.5 + 0.5 * Math.sin(t * 3.8));
      } else if (n.name === 'tail_0') {
        n.rotation.y += (isFast ? 0.26 : 0.16) * Math.sin(t * (isFast ? 6.0 : 2.4));
      } else if (n.name === 'tail_1') {
        n.rotation.y += (isFast ? 0.36 : 0.24) * Math.sin(t * (isFast ? 6.0 : 2.4) - 0.5);
      } else if (n.name === 'tail_2') {
        n.rotation.y += (isFast ? 0.48 : 0.32) * Math.sin(t * (isFast ? 6.0 : 2.4) - 1.0);
        n.rotation.x += 0.12 * Math.sin(t * 3.2);
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * (isRoar ? -0.25 : 0.1 * Math.sin(t * 2.8 + (s > 0 ? 0.5 : 0)));
      }
    },
  });

  const add = sculptor(builder);

  // 1. Pelvis: Sleek Muscular Feline Haunches
  add('pelvis', 'root', [0, 29, -15], [-12, 18, -30], [12, 41, -1], ({ point, loft }) => {
    __thunderLionLoft(point, BODY_PROFILE, -28, -4, shadeThunderLion);
    pelvisToTorsoPlug.draw(loft, FUR_TAWNY);
  });

  // 2. Torso: Deep Muscular Chest & Posterior Radiating Lightning Mane Ring
  add('torso', 'pelvis', [0, 30, -4], [-21, 18, -8], [21, 52, 25], ({ point, loft }) => {
    __thunderLionLoft(point, BODY_PROFILE, -4, 21, shadeThunderLion);
    torsoToPelvisPlug.draw(loft, FUR_TAWNY);
    torsoToNeckPlug.draw(loft, MANE_DEEP_GOLD);
    // Rear crown of jagged thunder mane radiating off the shoulders
    addElectricManeRing(point, 20, 32, 10.5, 8.0, 12);
  });

  // 3. Neck: Towering Crackle-Charged Electric Mane Collar
  add('neck', 'torso', [0, 33, 21], [-22, 18, 13], [22, 56, 36], ({ point, loft }) => {
    __thunderLionLoft(point, BODY_PROFILE, 21, 32, shadeThunderLion);
    neckToTorsoPlug.draw(loft, MANE_DEEP_GOLD);
    neckToHeadPlug.draw(loft, MANE_DEEP_GOLD);
    // Main dramatic radiating jagged thunder-mane corona
    addElectricManeRing(point, 29, 35, 9.5, 9.5, 14);
  });

  // 4. Head: Regal Lion Cranium, Glowing Electric-Blue Eyes, Cheek Ruffs & Upper Fangs
  sculptMatBone(builder, 'head', 'neck', [0, 36, 32], [-14, 26, 28], [14, 48, 52], ({ point, clear, loft }) => {
    __thunderLionLoft(point, BODY_PROFILE, 32, 49, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, MANE_DEEP_GOLD);

    // Clear dark brow overhang above and in front of both +Z eyes; paint exact lodStep:2-aligned symmetric electric-cyan eyes
    // head lo = [-14, 26, 28]: bin(x=-6..-5) = 4, bin(x=4..5) = 9, symmetric around nose center bins 6..7 (x=-2..1)
    for (const [x0, x1] of [[-6, -5], [4, 5]]) {
      for (let ex = x0 - 1; ex <= x1 + 1; ex += 1) {
        for (let ey = 38; ey <= 40; ey += 1) {
          for (let ez = 40; ez <= 46; ez += 1) {
            clear(ex, ey, ez);
          }
        }
      }
      // Dark eye-socket backing strictly behind the cornea plane (z<=41)
      for (let ex = x0; ex <= x1; ex += 1) {
        for (let ey = 38; ey <= 39; ey += 1) {
          point(ex, ey, 40, EYE_PUPIL);
          point(ex, ey, 41, EYE_PUPIL);
        }
      }
      // Exact 2x2x2 uniform electric-cyan eye cornea aligned to lodStep:2 bins (no competing tie-break voxels)
      for (let ex = x0; ex <= x1; ex += 1) {
        for (let ey = 38; ey <= 39; ey += 1) {
          for (let ez = 42; ez <= 43; ez += 1) {
            point(ex, ey, ez, EYE_ELECTRIC, 'eye_cornea');
          }
        }
      }
      // Thin raised brow ridge behind eye plane (never occluding +Z closeup)
      for (let ex = x0; ex <= x1; ex += 1) {
        point(ex, 40, 41, FUR_DARK_SLATE(ex, 40, 41), 'eyelid_skin');
        point(ex, 41, 40, FUR_DARK_SLATE(ex, 41, 40));
      }
    }
    for (const sx of [-1, 1]) {

      // Swept jagged electric cheek whiskers/ruffs
      fillTaperedTube(point, sx * 7, 35, 36, sx * 12, 34, 31, 1.8, 0.7, (x, y, z, t) =>
        t > 0.6 ? LIGHTNING_GOLD : MANE_DEEP_GOLD(x, y, z),
      );

      // Sharp upper lion canine fangs
      point(sx * 3, 33, 46, FANG_IVORY);
      point(sx * 3, 32, 46, FANG_IVORY);
      point(sx * 3, 31, 46, FANG_IVORY);
    }
    // Strictly interior throat bulkhead (z=42..43) & oral roof vault (z=44..46)
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 31; y <= 37; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 44; z <= 46; z++) {
      for (let y = 33; y <= 36; y++) clear(0, y, z);
      point(0, 37, z, ORAL_PALATE);
      for (const sx of [-1, 1]) {
        for (let y = 33; y <= 35; y++) clear(sx, y, z);
        point(sx, 36, z, ORAL_PALATE);
        clear(sx * 2, 33, z);
        point(sx * 2, 34, z, ORAL_GUM);
      }
    }
  });

  // 5. Jaw: Powerful Articulated Roaring Lower Mandible with Lower Canines
  sculptMatBone(builder, 'jaw', 'head', [0, 33, 38], [-6, 28, 37], [6, 36, 50], ({ point, clear, loft }) => {
    __thunderLionLoft(point, BODY_PROFILE, 38, 49, mouth.lower);
    mouth.dentition({ point }, false);
    // Strictly interior tongue trough (z=44..46, x=-2..2) enclosed by solid chin & muzzle
    for (let z = 44; z <= 46; z++) {
      for (let y = 32; y <= 34; y++) clear(0, y, z);
      point(0, 31, z, ORAL_TONGUE);
      for (const sx of [-1, 1]) {
        for (let y = 33; y <= 34; y++) clear(sx, y, z);
        point(sx, 32, z, ORAL_TONGUE);
        point(sx * 2, 34, z, ORAL_GUM);
      }
    }
    for (const sx of [-1, 1]) {
      point(sx * 2, 34, 46, FANG_IVORY);
      point(sx * 2, 35, 46, FANG_IVORY);
    }
    // Resting closed front lip seal on jaw (rotates open with jaw; zero exterior pink bleed at rest)
    for (let z = 47; z <= 49; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 32, z, BELLY_CREAM(x, 32, z));
        point(x, 33, z, FUR_TAWNY(x, 33, z));
      }
    }
  });

  // 6. Alert Rounded Feline Ears (`ear_L`, `ear_R`)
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
        fillTaperedTube(point, ex, 43, 35, ex + sx * 3, 47, 35, 2.0, 1.1, (x, y, z, t) =>
          t > 0.6 ? FUR_DARK_SLATE(x, y, z) : FUR_TAWNY(x, y, z),
        );
      },
    );
  }

  // 7. 3-Segment Lightning-Striped Long Lion Tail with Electric Tuft (`tail_0..tail_2`)
  add('tail_0', 'pelvis', [0, 29, -28], [-4, 21, -44], [4, 33, -26], ({ point }) => {
    fillTaperedTube(point, 0, 29, -27, 0, 25, -42, 2.4, 1.8, (x, y, z) =>
      z % 5 === 0 ? ARC_CYAN : FUR_TAWNY(x, y, z),
    );
  });

  add('tail_1', 'tail_0', [0, 25, -42], [-4, 17, -58], [4, 28, -40], ({ point }) => {
    fillTaperedTube(point, 0, 25, -41, 0, 21, -56, 1.8, 1.5, (x, y, z) =>
      z % 5 === 0 ? LIGHTNING_GOLD : FUR_STORM_GREY(x, y, z),
    );
  });

  add('tail_2', 'tail_1', [0, 21, -56], [-7, 15, -72], [7, 29, -54], ({ point }) => {
    // Crackling jagged electric lion tail tuft at tip
    fillTaperedTube(point, 0, 21, -55, 0, 23, -64, 1.6, 3.2, (x, y, z) =>
      MANE_DEEP_GOLD(x, y, z),
    );
    fillTaperedTube(point, 0, 23, -64, 0, 25, -71, 3.2, 0.9, (x, y, z, t) =>
      t > 0.55 ? LIGHTNING_GOLD : t > 0.25 ? ARC_CYAN : MANE_STORM(x, y, z),
    );
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, 0, 22, -62, sx * 5, 25, -67, 1.4, 0.6, (x, y, z, t) =>
        t > 0.5 ? ARC_CYAN : LIGHTNING_GOLD,
      );
    }
  });

  // 8. Powerful Clawed Feline Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', hipX: -9, hipY: 26, hipZ: 14, kneeX: -9, kneeY: 14, kneeZ: 15, footX: -9, footZ: 16 },
    { key: 'FR', parent: 'torso', hipX: 9, hipY: 26, hipZ: 14, kneeX: 9, kneeY: 14, kneeZ: 15, footX: 9, footZ: 16 },
    { key: 'BL', parent: 'pelvis', hipX: -9, hipY: 26, hipZ: -17, kneeX: -9, kneeY: 14, kneeZ: -20, footX: -9, footZ: -18 },
    { key: 'BR', parent: 'pelvis', hipX: 9, hipY: 26, hipZ: -17, kneeX: 9, kneeY: 14, kneeZ: -20, footX: 9, footZ: -18 },
  ];

  for (const l of legDefs) {
    // 8a. Upper muscular feline thigh/shoulder
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [l.hipX - 5, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 5],
      [l.hipX + 5, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.4, 3.2, (x, y, z) =>
          y > l.kneeY + 6 ? FUR_STORM_GREY(x, y, z) : FUR_TAWNY(x, y, z),
        );
      },
    );

    // 8b. Lower athletic forearm/shin with electric fetlock hair spur
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [l.kneeX - 4, 2, Math.min(l.kneeZ, l.footZ) - 5],
      [l.kneeX + 4, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 4],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 3.0, 2.5, (x, y, z) =>
          FUR_TAWNY(x, y, z),
        );
        // Crackling electric elbow/hock fur tuft
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ - 1, l.kneeX, l.kneeY - 3, l.kneeZ - 4, 1.5, 0.6, (x, y, z, t) =>
          t > 0.5 ? LIGHTNING_GOLD : MANE_DEEP_GOLD(x, y, z),
        );
      },
    );

    // 8c. Broad clawed feline paw strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 4, 0, l.footZ - 3],
      [l.footX + 4, 4, l.footZ + 6],
      ({ point }) => {
        fillLionPaw(point, l.footX, l.footZ);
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
  width: 0.9,
  height: 1.18,
  depth: 2.58,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 0.86, y: 1.15, z: 2.5 }),
    offset: Object.freeze({ x: 0, y: 0.58, z: -0.15 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 110000,
  maxTriangles: 78000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.8, 1.25, 1.95]),
  targetOffset: Object.freeze([0, 0.58, 0.1]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'alpine_storm_predator',
  polityId: 'neutral_thunder_crags',
  sizeTier: 'large_beast',
  bodySizeM: 2.4,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'predator',
  sculptMode: 'thunder_mane_lion',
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
  name: '雷鬃山狮',
  nameEn: 'Thunder-Mane Crag Lion',
  lore: '雷雨天活跃于高山孤峰，颈部金鬃蓄电炸立时扑咬带麻痹，泼水或冰伤可令雷鬃短路熄灭。',
  category: 'creature',
  subCategory: 'apex_feline',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'c6_mh_monster_ecology',
    'thunder_mane_lion',
    'lion',
    'lightning',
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
