/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_embermane_flamelion.js
 * Session 5 Phase 2 - Wave P2F45 Seat neon03:
 * `c8_end_embermane_flamelion` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 烬鬃炎狮兽 / Embermane Flame-Crag Lion (S-Tier Endgame Subspecies).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Volcanic caldera apex feline subspecies lofted continuously via `axialProfile`
 *   + `sculptor` + `loftSocketPlug` with crimson-black volcanic hide, charred ash
 *   underbelly, obsidian-black dorsal armor ridge with glowing magma seams, and
 *   multi-layered sweeping crimson-gold flame mane plumes wrapping neck and shoulders.
 * - Roaring fanged jaws carved via `oralSculpt` (`oral: mouth.meta`), incandescent
 *   gold eyes, swept volcanic brow crests, alert feline ears (`ear_L`, `ear_R`),
 *   and a 4-segment S-curved cinder whip tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`)
 *   culminating in a blazing multi-plumed lava-flame tail brush.
 * - Muscular clawed feline limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) with glowing ember hock/elbow tufts, strictly grounded at
 *   `y = 0` (`groundOffsetY = 0`) with `motionFit` (`preset: 'canid'`, FL/FR/BL/BR).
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
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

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
        -0.175,
        0.025,
        0.15
      ],
      "max": [
        -0.125,
        0.075,
        0.225
      ]
    },
    "center": [
      -0.15,
      0.05,
      0.1875
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#fef08a",
    "eyelidHex": "#3b1f14",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fef08a",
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
        0.025,
        0.15
      ],
      "max": [
        0.2,
        0.075,
        0.225
      ]
    },
    "center": [
      0.175,
      0.05,
      0.1875
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#fef08a",
    "eyelidHex": "#3b1f14",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fef08a",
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


export const ASSET_ID = 'c8_end_embermane_flamelion';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
const VOXEL_SIZE = 0.025; // 25mm per voxel (S-tier large beast ~3.1m long, ~1.45m tall)

/* ============================================================================
 * 1. Volcanic Crimson-Black Hide, Charred Obsidian & Blazing Gold-Red Mane
 * ========================================================================== */

const HIDE_CRIMSON = paint('fur', 0x7f1d1d);
const HIDE_SNOUT_RED = paint('fur', 0x991b1b);
const HIDE_CHAR_CRIMSON = paint('fur', 0x450a0a);
const BELLY_ASH = paint('fur', 0x27272a);

const OBSIDIAN_BACK = paint('ashlar', 0x18181b);
const OBSIDIAN_EDGE = paint('ashlar', 0x3f3f46);
const PAW_CHARCOAL = paint('ashlar', 0x18181b);
const CLAW_MOLTEN_IVORY = paint('ashlar', 0xfef3c7);

const MANE_EMBER_BASE = paint('fur', 0x9a3412);
const MANE_FLAME_ORANGE = paint('fur', 0xea580c);
const MANE_BLAZE = paint('fur', 0xf97316);
const MANE_GOLD = 0xfacc15;
const MANE_INCANDESCENT = 0xfef08a;

const MAGMA_CRACK = 0xf97316;
const NOSE_OBSIDIAN = paint('ashlar', 0x18181b);
const FANG_IVORY = 0xfafaf9;
const EYE_SOLAR_GOLD = 0xfef08a;
const EYE_PUPIL = 0x18181b;

const ORAL_GUM = 0x9f2b38;
const ORAL_PALATE = 0xb93c46;
const ORAL_TONGUE = 0xd94f56;

/* ============================================================================
 * 2. Endgame Embermane Lion Motion Profile, Canid Fit & Actions
 * ========================================================================== */


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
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
  nightGlow: 0.52,
  moodTint: Object.freeze([0.99, 0.88, 0.28]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.175, 0.025, 0.15], max: [-0.125, 0.075, 0.225] }, center: [-0.15, 0.05, 0.1875], facing: [-1, 0, 0], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#fef08a', eyelidHex: '#3b1f14', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.15, 0.025, 0.15], max: [0.2, 0.075, 0.225] }, center: [0.175, 0.05, 0.1875], facing: [1, 0, 0], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#fef08a', eyelidHex: '#3b1f14', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Medium',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['doze', 'sleep', 'groom_face', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.94,
  sway: 0.068,
  lateral: 0.028,
  counter: 0.062,
  tailLag: 0.58,
  crestLag: 0.2,
  breathHz: 0.52,
  breath: 0.015,
  curiosity: 0.3,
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

// Broad obsidian-clawed lion paws pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.025 = -0.075m)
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
      id: 'flame_mane_crown',
      bone: 'neck',
      at: Object.freeze([
        0,
        Number((17 * VOXEL_SIZE).toFixed(5)),
        Number((2 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'cinder_tail_brush',
      bone: 'tail_2',
      at: Object.freeze([
        0,
        Number((10 * VOXEL_SIZE).toFixed(5)),
        Number((-22 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Muscular Caldera-Lion Axial Profile (Haunches -> Mane -> Muzzle)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-30, 28.6, 6.8, 7.2],
  [-21, 29.6, 10.2, 9.8],
  [-9, 29.8, 9.2, 9.2],
  [5, 31.2, 12.2, 11.8],
  [18, 32.8, 13.6, 13.0],
  [28, 35.0, 12.2, 12.0],
  [36, 37.2, 9.6, 9.2],
  [44, 36.0, 7.2, 7.0],
  [50, 34.8, 4.9, 4.6],
]);

const MOUTH_LIP = (z) => 34.0 - Math.max(0, (z - 39) * 0.06);

function shadeEmberLion(x, y, z, v, u) {
  // Charred obsidian nose leather at snout tip
  if (z >= 49 && v > 0.08 && Math.abs(x) <= 2) {
    return NOSE_OBSIDIAN(x, y, z);
  }
  // Charcoal ash underbelly and chest floor
  if (v < -0.44) {
    return BELLY_ASH(x, y, z);
  }
  // Blazing crimson-gold layered flame mane collar around shoulders and neck (z = 14..35)
  if (z >= 14 && z <= 35) {
    if (v > 0.72 && Math.abs(u) < 0.34) {
      return ((z + Math.abs(x)) % 4 === 0) ? MAGMA_CRACK : OBSIDIAN_BACK(x, y, z);
    }
    const streak = Math.abs((z + Math.round(y * 0.5)) % 4);
    if (v > 0.34 && streak === 0) {
      return MANE_GOLD;
    }
    if (v > 0.08) {
      return streak === 1 ? MANE_BLAZE(x, y, z) : MANE_FLAME_ORANGE(x, y, z);
    }
    return MANE_EMBER_BASE(x, y, z);
  }
  // Obsidian-black dorsal ridge band with ember seams along spine
  if (v > 0.58 && Math.abs(u) < 0.44 && z > -26 && z < 14) {
    if (Math.abs(x) <= 1 && ((z + 30) % 6 === 0)) {
      return MAGMA_CRACK;
    }
    return (z % 5 === 0) ? OBSIDIAN_EDGE(x, y, z) : OBSIDIAN_BACK(x, y, z);
  }
  // Warm crimson muzzle highlight
  if (z >= 42 && v > -0.15) {
    return HIDE_SNOUT_RED(x, y, z);
  }
  // Subtle dark charred-crimson flank tiger-striping over volcanic red coat
  const stripe = Math.abs((z + Math.round(y * 0.25)) % 8);
  if (Math.abs(u) > 0.46 && stripe === 0 && z > -26 && z < 14) {
    return HIDE_CHAR_CRIMSON(x, y, z);
  }
  return HIDE_CRIMSON(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Layered Flame Mane Plumes, Obsidian Ridge)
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

function addFlameManeRing(point, zCenter, yCenter, rBase, plumeLen, count, sweepZ, phase = 0) {
  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2 + phase;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const lenScale = dy > 0.15 ? 1.15 : dy < -0.55 ? 0.72 : 1.0;
    const len = plumeLen * lenScale;
    const x0 = dx * rBase;
    const y0 = yCenter + dy * rBase;
    const x1 = dx * (rBase + len);
    const y1 = yCenter + dy * (rBase + len * 0.92) + (dy > 0 ? 1.6 : 0);
    const z1 = zCenter - sweepZ - (dy > 0 ? 1.5 : 0.4);
    const isIncandescentPlume = i % 2 === 0 || dy > 0.35;
    fillTaperedTube(point, x0, y0, zCenter, x1, y1, z1, 2.5, 0.75, (x, y, z, t) => {
      if (t > 0.78) return isIncandescentPlume ? MANE_INCANDESCENT : MANE_GOLD;
      if (t > 0.48) return MANE_GOLD;
      if (t > 0.22) return MANE_BLAZE(x, y, z);
      return dy < -0.2 ? MANE_EMBER_BASE(x, y, z) : MANE_FLAME_ORANGE(x, y, z);
    });
  }
}

function addObsidianRidgePlate(point, cx, cy, cz, rx, ry, rz, withMagmaSeam = true) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01) + (dz * dz) / (rz * rz + 0.01);
        if (d <= 1.0) {
          const px = cx + dx;
          const py = cy + dy;
          const pz = cz + dz;
          const isSeam = withMagmaSeam && dy === 0 && Math.abs(dx) === rx && Math.abs(dz) <= 1;
          const col = isSeam
            ? MAGMA_CRACK
            : dy >= ry - 1
              ? OBSIDIAN_EDGE(px, py, pz)
              : OBSIDIAN_BACK(px, py, pz);
          point(px, py, pz, col);
        }
      }
    }
  }
}

function fillEmberLionPaw(point, footX, footZ) {
  // Broad muscular obsidian-charred feline paw strictly grounded at y = 0..3
  for (let y = 0; y <= 3; y += 1) {
    const padR = y === 0 ? 3.5 : y === 1 ? 3.7 : y === 2 ? 3.3 : 2.6;
    for (let dz = -3; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const dist = Math.hypot(dx * 1.02, (dz - 0.5) * 0.92);
        if (dist <= padR) {
          const px = footX + dx;
          const pz = footZ + dz;
          const col = y === 0
            ? PAW_CHARCOAL(px, y, pz)
            : y === 3
              ? HIDE_CHAR_CRIMSON(px, y, pz)
              : OBSIDIAN_BACK(px, y, pz);
          point(px, y, pz, col);
        }
      }
    }
  }
  // 3 heavy splayed fiery-ivory curved claws + rear dewclaw, resting on y = 0..2
  for (const ox of [-2, 0, 2]) {
    point(footX + ox, 2, footZ + 4, CLAW_MOLTEN_IVORY(footX + ox, 2, footZ + 4));
    point(footX + ox, 1, footZ + 5, CLAW_MOLTEN_IVORY(footX + ox, 1, footZ + 5));
    point(footX + ox, 0, footZ + 5, CLAW_MOLTEN_IVORY(footX + ox, 0, footZ + 5));
    point(footX + ox, 0, footZ + 6, MANE_FLAME_ORANGE(footX + ox, 0, footZ + 6));
  }
  point(footX, 2, footZ - 3, CLAW_MOLTEN_IVORY(footX, 2, footZ - 3));
}

/* ============================================================================
 * 5. Articulated V3.2 Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 34.4, 38],
    lip: MOUTH_LIP,
    tip: 49,
    skin: shadeEmberLion,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -10, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -10, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 22, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 22, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 35, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 35, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isRoar = clip === 'roar' || clip === 'special';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_pounce';
      const isTail = clip === 'special';
      const isFast = clip === 'run' || clip === 'attack_charge' || clip === 'attack_pounce';
      const tailFreq = isTail ? 8.4 : isFast ? 5.8 : 2.5;
      const tailAmp = isTail ? 0.56 : isFast ? 0.28 : 0.16;

      if (n.name === 'jaw') {
        n.rotation.x += isRoar || isBite
          ? 0.62 * (0.5 + 0.5 * Math.sin(t * 6.4))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 1.8));
      } else if (n.name === 'neck' && isRoar) {
        n.rotation.x -= 0.26 * (0.5 + 0.5 * Math.sin(t * 3.8));
      } else if (n.name === 'tail_0') {
        n.rotation.y += tailAmp * Math.sin(t * tailFreq);
        n.rotation.x += isRoar ? 0.14 : 0.05;
      } else if (n.name === 'tail_1') {
        n.rotation.y += tailAmp * 1.35 * Math.sin(t * tailFreq - 0.55);
      } else if (n.name === 'tail_2') {
        n.rotation.y += tailAmp * 1.65 * Math.sin(t * tailFreq - 1.1);
        n.rotation.x += 0.12 * Math.sin(t * 3.1);

      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * (isRoar || isBite ? -0.28 : 0.08 * Math.sin(t * 2.6 + (s > 0 ? 0.5 : 0)));
      }
    },
  });

  const add = sculptor(builder);

  // 1. Muscular Haunches & Pelvis (`pelvis`, z = -30..-10)
  add('pelvis', 'root', [0, 30, -18], [-15, 19, -33], [15, 44, -6], ({ point, loft }) => {
    loft(BODY_PROFILE, -30, -10, shadeEmberLion);
    pelvisToTorsoPlug.draw(loft, HIDE_CRIMSON);
    addObsidianRidgePlate(point, 0, 39, -22, 3, 3, 4, true);
    addObsidianRidgePlate(point, 0, 40, -14, 3, 3, 4, true);
  });

  // 2. Deep Muscular Chest, Obsidian Dorsal Ridge & Rear Flame Mane Skirt (`torso`, z = -10..22)
  add('torso', 'pelvis', [0, 31, -10], [-22, 18, -15], [22, 54, 26], ({ point, loft }) => {
    loft(BODY_PROFILE, -10, 22, shadeEmberLion);
    torsoToPelvisPlug.draw(loft, HIDE_CRIMSON);
    torsoToNeckPlug.draw(loft, MANE_FLAME_ORANGE);
    // Heavy volcanic obsidian armor plates along mid-spine and shoulder blades
    addObsidianRidgePlate(point, 0, 42, -4, 4, 3, 4, true);
    addObsidianRidgePlate(point, 0, 44, 5, 4, 4, 4, true);
    addObsidianRidgePlate(point, 0, 46, 13, 4, 4, 4, true);
    for (const sx of [-1, 1]) {
      addObsidianRidgePlate(point, sx * 10, 37, 12, 3, 3, 4, true);
    }
    // Rear swept blazing flame-mane shoulder collar
    addFlameManeRing(point, 18, 33.4, 11.4, 7.6, 14, 6.2, 0.12);
  });

  // 3. Powerful Flame-Maned Neck (`neck`, z = 22..35)
  add('neck', 'torso', [0, 33, 22], [-22, 18, 13], [22, 57, 38], ({ point, loft }) => {
    loft(BODY_PROFILE, 22, 35, shadeEmberLion);
    neckToTorsoPlug.draw(loft, MANE_FLAME_ORANGE);
    neckToHeadPlug.draw(loft, MANE_FLAME_ORANGE);
    // Double-tiered blazing crimson-gold mane crown radiating outward and back
    addFlameManeRing(point, 26, 35.4, 10.8, 8.6, 16, 6.8, 0.0);
    addFlameManeRing(point, 32, 36.8, 9.2, 6.8, 14, 4.8, 0.22);
    // High incandescent dorsal mane crest plumes
    for (const [qx, qy, qz] of [
      [-5, 52, 24],
      [0, 54, 23],
      [5, 52, 24],
    ]) {
      fillTaperedTube(point, qx * 0.4, 44, 29, qx, qy, qz, 2.2, 0.7, (x, y, z, t) =>
        t > 0.65 ? MANE_INCANDESCENT : t > 0.35 ? MANE_GOLD : MANE_BLAZE(x, y, z),
      );
    }
  });

  // 4. Fierce Caldera Lion Head, Brow Crests, Solar Eyes & Upper Fangs (`head`, z = 35..50)
  sculptMatBone(builder, 'head', 'neck', [0, 37, 35], [-14, 27, 30], [14, 50, 52], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 35, 50, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, MANE_FLAME_ORANGE);

    // Swept obsidian-and-ember brow ridges + short volcanic crown horns
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, sx * 6, 42, 38, sx * 8, 45, 33, 1.1, 0.6, (x, y, z, t) =>
        t > 0.6 ? MANE_GOLD : MANE_FLAME_ORANGE(x, y, z),
      );
      // Cheek flame-ruff whiskers
      fillTaperedTube(point, sx * 7, 35, 39, sx * 12, 34, 33, 2.0, 0.7, (x, y, z, t) =>
        t > 0.6 ? MANE_GOLD : MANE_FLAME_ORANGE(x, y, z),
      );
      // Option B micro-recessed feline living eyes (clear -> backing -> cornea -> eyelid shutter + brow)
      for (let dy = -1; dy <= 3; dy += 1) {
        for (let dz = 0; dz <= 2; dz += 1) {
          clear(sx * 7, 38 + dy, 41 + dz);
          clear(sx * 6, 38 + dy, 41 + dz);
        }
      }
      for (let dy = 0; dy <= 2; dy += 1) {
        for (let dz = 0; dz <= 2; dz += 1) {
          point(sx * 5, 38 + dy, 41 + dz, 0x120a08);
          const isPupil = dz === 1 && dy >= 0 && dy <= 1;
          const isGlint = dy === 1 && dz === 2;
          const col = isGlint ? 0xffffff : isPupil ? EYE_PUPIL : EYE_SOLAR_GOLD;
          point(sx * 6, 38 + dy, 41 + dz, col, 'eye_cornea');
          if (dy <= 1) point(sx * 7, 38 + dy, 41 + dz, col, 'eye_cornea');
        }
      }
      for (let dz = 0; dz <= 2; dz += 1) {
        point(sx * 6, 40, 41 + dz, 0x3b1f14, 'eyelid_skin');
        point(sx * 7, 40, 41 + dz, 0x3b1f14, 'eyelid_skin');
        point(sx * 6, 41, 41 + dz, 0x3b1f14, 'eyelid_skin');
        point(sx * 7, 41, 41 + dz, 0x3b1f14, 'eyelid_skin');
        point(sx * 8, 41, 41 + dz, OBSIDIAN_BACK(sx * 8, 41, 41 + dz));
      }

      // Prominent upper canine fangs
      point(sx * 3, 33, 47, FANG_IVORY);
      point(sx * 3, 32, 47, FANG_IVORY);
      point(sx * 3, 31, 47, FANG_IVORY);
      point(sx * 2, 33, 45, FANG_IVORY);
    }
    // Strictly interior oral roof palate vault (z=44..46, x=-2..2)
    for (let z = 44; z <= 46; z++) {
      for (let y = 34; y <= 37; y++) clear(0, y, z);
      point(0, 38, z, ORAL_PALATE);
      for (const sx of [-1, 1]) {
        for (let y = 34; y <= 36; y++) clear(sx, y, z);
        point(sx, 37, z, ORAL_PALATE);
        clear(sx * 2, 34, z);
        point(sx * 2, 35, z, ORAL_GUM);
      }
    }
  });

  // 5. Articulated Lower Jaw with Lower Fangs & Blazing Chin Beard (`jaw`)
  sculptMatBone(builder, 'jaw', 'head', [0, 34, 38], [-8, 26, 37], [8, 37, 50], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 38, 49, mouth.lower);
    mouth.dentition({ point }, false);
    // Strictly interior tongue trough (z=44..46, x=-2..2) enclosed by solid chin & muzzle
    for (let z = 44; z <= 46; z++) {
      for (let y = 33; y <= 35; y++) clear(0, y, z);
      point(0, 32, z, ORAL_TONGUE);
      for (const sx of [-1, 1]) {
        for (let y = 34; y <= 35; y++) clear(sx, y, z);
        point(sx, 33, z, ORAL_TONGUE);
        point(sx * 2, 35, z, ORAL_GUM);
      }
    }
    for (const sx of [-1, 1]) {
      point(sx * 2, 34, 47, FANG_IVORY);
      point(sx * 2, 35, 47, FANG_IVORY);
    }
    // Fiery ember chin beard tuft
    fillTaperedTube(point, 0, 30, 45, 0, 27, 41, 2.0, 0.8, (x, y, z, t) =>
      t > 0.65 ? MANE_GOLD : t > 0.3 ? MANE_FLAME_ORANGE(x, y, z) : MANE_EMBER_BASE(x, y, z),
    );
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
      [ex, 44, 36],
      [Math.min(ex, ex + sx * 4) - 2, 42, 33],
      [Math.max(ex, ex + sx * 4) + 2, 50, 39],
      ({ point }) => {
        fillTaperedTube(point, ex, 44, 36, ex + sx * 3, 48, 36, 2.0, 1.0, (x, y, z, t) =>
          t > 0.65 ? OBSIDIAN_BACK(x, y, z) : HIDE_CRIMSON(x, y, z),
        );
      },
    );
  }

  // 7. 4-Segment S-Curved Cinder Whip Tail with Blazing Lava-Flame Brush (`tail_0..tail_3`)
  add('tail_0', 'pelvis', [0, 29, -30], [-4, 21, -46], [4, 34, -28], ({ point }) => {
    fillTaperedTube(point, 0, 29, -29, 0, 25, -44, 2.6, 2.0, (x, y, z) =>
      z % 5 === 0 ? OBSIDIAN_BACK(x, y, z) : HIDE_CHAR_CRIMSON(x, y, z),
    );
  });

  add('tail_1', 'tail_0', [0, 25, -44], [-4, 20, -59], [4, 32, -42], ({ point }) => {
    fillTaperedTube(point, 0, 25, -43, 0, 28, -57, 2.0, 1.6, (x, y, z, t) =>
      t > 0.55 ? MANE_EMBER_BASE(x, y, z) : HIDE_CHAR_CRIMSON(x, y, z),
    );
  });

  add('tail_2', 'tail_1', [0, 28, -57], [-8, 25, -84], [8, 45, -55], ({ point }) => {
    fillTaperedTube(point, 0, 28, -56, 0, 34, -69, 1.6, 1.8, (x, y, z, t) =>
      t > 0.5 ? MANE_FLAME_ORANGE(x, y, z) : MANE_EMBER_BASE(x, y, z),
    );
    // Blazing flared molten-gold tail brush with incandescent side plumes
    fillTaperedTube(point, 0, 34, -68, 0, 37, -75, 2.0, 3.8, (x, y, z, t) =>
      t > 0.5 ? MANE_BLAZE(x, y, z) : MANE_FLAME_ORANGE(x, y, z),
    );
    fillTaperedTube(point, 0, 37, -75, 0, 41, -82, 3.6, 0.9, (x, y, z, t) =>
      t > 0.55 ? MANE_INCANDESCENT : MANE_GOLD,
    );
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, 0, 36, -73, sx * 6, 39, -79, 1.8, 0.7, (x, y, z, t) =>
        t > 0.55 ? MANE_INCANDESCENT : MANE_GOLD,
      );
    }
    fillTaperedTube(point, 0, 37, -74, 0, 43, -78, 1.8, 0.7, (x, y, z, t) =>
      t > 0.5 ? MANE_INCANDESCENT : MANE_GOLD,
    );
  });

  // 8. Heavy Volcanic-Armored Feline Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', isFront: true, sx: -1, hipX: -10, hipY: 27, hipZ: 14, kneeX: -10, kneeY: 14, kneeZ: 15, footX: -10, footZ: 16 },
    { key: 'FR', parent: 'torso', isFront: true, sx: 1, hipX: 10, hipY: 27, hipZ: 14, kneeX: 10, kneeY: 14, kneeZ: 15, footX: 10, footZ: 16 },
    { key: 'BL', parent: 'pelvis', isFront: false, sx: -1, hipX: -10, hipY: 27, hipZ: -18, kneeX: -10, kneeY: 14, kneeZ: -21, footX: -10, footZ: -19 },
    { key: 'BR', parent: 'pelvis', isFront: false, sx: 1, hipX: 10, hipY: 27, hipZ: -18, kneeX: 10, kneeY: 14, kneeZ: -21, footX: 10, footZ: -19 },
  ];

  for (const l of legDefs) {
    // 8a. Upper muscular shoulder/thigh with obsidian shoulder guard on forelimbs
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [l.hipX - 6, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 5],
      [l.hipX + 6, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.8, 3.5, (x, y, z) =>
          y > l.kneeY + 6 ? HIDE_CHAR_CRIMSON(x, y, z) : HIDE_CRIMSON(x, y, z),
        );
        if (l.isFront) {
          addObsidianRidgePlate(point, l.hipX + l.sx * 3, l.hipY - 3, l.hipZ + 1, 2, 3, 3, true);
        }
      },
    );

    // 8b. Lower forearm/shin with obsidian shin guard & blazing elbow/hock flame tuft
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [l.kneeX - 5, 2, Math.min(l.kneeZ, l.footZ) - 6],
      [l.kneeX + 5, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 3.3, 2.8, (x, y, z) =>
          l.isFront && z > l.footZ + 1 ? OBSIDIAN_BACK(x, y, z) : HIDE_CHAR_CRIMSON(x, y, z),
        );
        // Swept blazing elbow/hock flame tuft
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ - 1, l.kneeX, l.kneeY - 3, l.kneeZ - 5, 1.8, 0.7, (x, y, z, t) =>
          t > 0.65 ? MANE_GOLD : t > 0.3 ? MANE_BLAZE(x, y, z) : MANE_EMBER_BASE(x, y, z),
        );
      },
    );

    // 8c. Broad clawed obsidian-charred paw strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 4, 0, l.footZ - 3],
      [l.footX + 4, 4, l.footZ + 6],
      ({ point }) => {
        fillEmberLionPaw(point, l.footX, l.footZ);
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
  width: 1.15,
  height: 1.45,
  depth: 3.35,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.1, y: 1.4, z: 3.2 }),
    offset: Object.freeze({ x: 0, y: 0.7, z: -0.25 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 125000,
  maxTriangles: 85000,
  maxDrawCalls: 28,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.15, 1.5, 2.35]),
  targetOffset: Object.freeze([0, 0.72, 0.1]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'caldera_apex_predator',
  variantClassification: 'elemental_subspecies',
  habitatBiome: 'cinder_ash_caldera',
  threatTier: 'S',
  weaknessDamageType: 'water_slashing',
  sizeTier: 'large_beast',
  bodySizeM: 3.1,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  circadianHabit: 'nocturnal',
  sculptMode: 'ember_maned_apex',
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
  name: '烬鬃炎狮兽',
  nameEn: 'Embermane Flame-Crag Lion',
  lore: '适应火山灰原的赤黑山狮亚种，颈肩金红火鬃甩动即撒出爆燃火星，水弹浇灭鬃焰后连斩颈侧可削下燃火鬃。',
  category: 'creature',
  subCategory: 'endgame_subspecies_feline',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'subspecies',
    'endgame',
    'embermane_flamelion',
    'flame_lion',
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
