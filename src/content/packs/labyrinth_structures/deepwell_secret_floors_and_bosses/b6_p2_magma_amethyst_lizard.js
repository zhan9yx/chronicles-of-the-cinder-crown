/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_magma_amethyst_lizard.js
 * Session 5 Phase 2 - Wave P2F50 Seat neon03:
 * `c9_dws_mon_magma_amethyst_lizard` (packId: `pack_c9_deepwell_secret_floors_and_bosses`)
 * 熔脉紫晶蜥王 / Magma-Vein Amethyst Drake-Lizard (Colossal Megafauna).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Geothermal crystal-vein colossal drake-lizard lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` in the official
 *   `MPAL_MAGMA_LIZARD` palette: heavy basalt-plum armored scales, terracotta
 *   plated underbelly scutes, incandescent magma-vein fissures, and staggered
 *   clusters of glowing amethyst crystal dorsal spires.
 * - Broad armored reptile cranium and fanged lithovore jaws carved via
 *   `oralSculpt` (`oral: mouth.meta`), swept amethyst brow horns, glowing
 *   molten-gold eyes, and a heavy 4-segment crystal-studded sweeping tail
 *   (`tail_0 -> tail_1 -> tail_2 -> tail_3`) tipped with a superheated amethyst
 *   crystal fan.
 * - Muscular sprawling quadruped reptile limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`
 *   + `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'heavy'`, FL/FR/BL/BR contacts).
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
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
  clade: "lizardfolk_reptile",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5b22e",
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
        -0.196,
        0,
        0.224
      ],
      "max": [
        -0.14,
        0.056,
        0.336
      ]
    },
    "center": [
      -0.168,
      0.028,
      0.28
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f59e0b",
    "eyelidHex": "#3b1f2b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.168,
        0,
        0.224
      ],
      "max": [
        0.224,
        0.056,
        0.336
      ]
    },
    "center": [
      0.196,
      0.028,
      0.28
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f59e0b",
    "eyelidHex": "#3b1f2b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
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


export const ASSET_ID = 'c9_dws_mon_magma_amethyst_lizard';
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
const VOXEL_SIZE = 0.028; // 28mm per voxel (colossal megafauna ~3.9m long, ~1.4m tall)

/* ============================================================================
 * 1. Official MPAL_MAGMA_LIZARD Palette (Basalt Scales, Amethyst & Magma)
 * ========================================================================== */

const SCALE_DARK = paint('scale', 0x291e26);
const SCALE_MID = paint('scale', 0x3d2c38);
const SCALE_LIGHT = paint('scale', 0x543c4d);

const SCUTE_UMBER = paint('scale', 0x6b473b);
const SCUTE_TERRA = paint('scale', 0x875845);
const SCUTE_SAND = paint('scale', 0xa36c52);

const AMETHYST_DEEP = paint('glaze', 0x7a3eb8);
const AMETHYST_BRIGHT = 0xa654f2;

const MAGMA_ORANGE = 0xff6229;
const MAGMA_GOLD = 0xffa838;
const MAGMA_CORE = 0xffe885;

const CLAW_BASALT = paint('plaster', 0x291e26);
const FANG_HEAT = 0xffe885;
const EYE_MOLTEN = 0xffa838;
const EYE_PUPIL = 0x291e26;

const ORAL_GUM = 0x6b473b;
const ORAL_PALATE = 0x543c4d;
const ORAL_TONGUE = 0xff6229;

/* ============================================================================
 * 2. Colossal Geothermal Drake-Lizard Motion Profile, Heavy Fit & Actions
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
  nightGlow: 0.56,
  moodTint: Object.freeze([0.99, 0.72, 0.14]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.196, 0, 0.224], max: [-0.14, 0.056, 0.336] }, center: [-0.168, 0.028, 0.28], facing: [-1, 0, 0], voxelSize: 0.028, pupilShape: 'VerticalSlit', irisHex: '#f59e0b', eyelidHex: '#3b1f2b', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.168, 0, 0.224], max: [0.224, 0.056, 0.336] }, center: [0.196, 0.028, 0.28], facing: [1, 0, 0], voxelSize: 0.028, pupilShape: 'VerticalSlit', irisHex: '#f59e0b', eyelidHex: '#3b1f2b', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'heavy',
  intelligenceTier: 'Medium',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.24,
  sway: 0.082,
  lateral: 0.044,
  counter: 0.072,
  tailLag: 0.68,
  crestLag: 0.16,
  breathHz: 0.36,
  breath: 0.015,
  curiosity: 0.24,
  windup: 0.36,
  strike: 0.15,
  recovery: 0.42,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_breath',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Wide sprawling reptile clawed feet pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.028 = -0.084m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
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
      id: 'amethyst_ridge',
      bone: 'torso',
      at: Object.freeze([
        0,
        Number((18 * VOXEL_SIZE).toFixed(5)),
        Number((6 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'crystal_tail_tip',
      bone: 'tail_3',
      at: Object.freeze([
        0,
        Number((2 * VOXEL_SIZE).toFixed(5)),
        Number((-12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Low-Slung Heavy Drake-Lizard Axial Profile
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-30, 18.6, 8.2, 6.4],
  [-20, 20.0, 12.0, 8.6],
  [-6, 20.8, 13.8, 9.6],
  [9, 21.8, 14.6, 10.2],
  [20, 22.8, 12.2, 9.0],
  [28, 24.4, 9.4, 7.6],
  [36, 25.0, 8.8, 6.8],
  [44, 24.0, 6.8, 5.4],
  [51, 22.8, 4.6, 4.0],
]);

const MOUTH_LIP = (z) => 22.4 - Math.max(0, (z - 39) * 0.07);

function shadeMagmaLizard(x, y, z, v, u) {
  // Warm terracotta-sand segmented belly scutes
  if (v < -0.44) {
    return (z % 4 === 0) ? SCUTE_UMBER(x, y, z) : (Math.abs(u) < 0.45 ? SCUTE_SAND(x, y, z) : SCUTE_TERRA(x, y, z));
  }
  // Incandescent magma vein fissures pulsing across heavy flank plates
  const magmaVein = Math.abs((z * 2 + Math.round(y * 3) - Math.round(Math.abs(x) * 2)) % 17) === 0;
  if (magmaVein && v > -0.25 && v < 0.52 && z > -26 && z < 34) {
    return (Math.abs(x) + z) % 3 === 0 ? MAGMA_GOLD : MAGMA_ORANGE;
  }
  // Armored basalt-plum dorsal carapace with subtle amethyst-dusted ridge seams
  if (v > 0.56) {
    if (Math.abs(u) < 0.25 && ((z + 30) % 6 === 0)) {
      return AMETHYST_DEEP(x, y, z);
    }
    return (z % 5 === 0) ? SCALE_LIGHT(x, y, z) : SCALE_DARK(x, y, z);
  }
  // Heavy overlapping lateral scales
  const scaleRow = Math.abs((z + Math.round(y * 0.5)) % 5);
  if (scaleRow === 0) return SCALE_LIGHT(x, y, z);
  return scaleRow === 2 ? SCALE_DARK(x, y, z) : SCALE_MID(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Amethyst Crystal Spires, Reptile Claws)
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

function addAmethystSpire(point, x0, y0, z0, x1, y1, z1, rBase = 2.4) {
  fillTaperedTube(point, x0, y0, z0, x1, y1, z1, rBase, 0.55, (x, y, z, t) => {
    if (t < 0.22) return MAGMA_ORANGE;
    if (t > 0.8) return MAGMA_CORE;
    if (t > 0.55) return AMETHYST_BRIGHT;
    return AMETHYST_DEEP(x, y, z);
  });
}

function addDorsalCrystalCluster(point, cx, cy, cz, height, leanZ = -4) {
  // Central towering amethyst spire + twin splayed flanking crystals
  addAmethystSpire(point, cx, cy, cz, cx, cy + height, cz + leanZ, 2.5);
  for (const sx of [-1, 1]) {
    addAmethystSpire(
      point,
      cx + sx * 3.5,
      cy - 1,
      cz,
      cx + sx * (5.5 + height * 0.32),
      cy + height * 0.72,
      cz + leanZ * 0.85,
      1.9,
    );
  }
}

function fillReptileClawFoot(point, footX, footZ, sx) {
  // Broad heavy sprawling drake-lizard foot strictly grounded at y = 0..3
  for (let y = 0; y <= 3; y += 1) {
    const rx = y <= 1 ? 4.2 : 3.4;
    const rz = y <= 1 ? 4.4 : 3.6;
    for (let dz = -4; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = (dx * dx) / (rx * rx) + ((dz - 0.5) * (dz - 0.5)) / (rz * rz);
        if (d <= 1.0) {
          const px = footX + dx;
          const pz = footZ + dz;
          const col = y === 0
            ? SCALE_DARK(px, y, pz)
            : y === 3
              ? SCALE_MID(px, y, pz)
              : SCUTE_UMBER(px, y, pz);
          point(px, y, pz, col);
        }
      }
    }
  }
  // 4 heavy splayed molten-tipped volcanic reptile claws resting on y = 0..2
  for (const [ox, oz] of [
    [-3, 4],
    [-1, 5],
    [1, 5],
    [3, 4],
  ]) {
    const cx = footX + ox + sx * 0.5;
    point(Math.round(cx), 2, footZ + oz, CLAW_BASALT(Math.round(cx), 2, footZ + oz));
    point(Math.round(cx), 1, footZ + oz + 1, CLAW_BASALT(Math.round(cx), 1, footZ + oz + 1));
    point(Math.round(cx), 0, footZ + oz + 1, MAGMA_ORANGE);
    point(Math.round(cx), 0, footZ + oz + 2, MAGMA_GOLD);
  }
}

/* ============================================================================
 * 5. Articulated V3.2 Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 22.8, 39],
    lip: MOUTH_LIP,
    tip: 50,
    skin: shadeMagmaLizard,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -10, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -10, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 21, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 21, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 33, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 33, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isRoar = clip === 'roar' || clip === 'special' || clip === 'attack_breath';
      const isBite = clip === 'attack_bite' || clip === 'attack_charge';
      const isSweep = clip === 'attack_tail_sweep' || clip === 'special';
      const tailFreq = isSweep ? 7.4 : 2.3;
      const tailAmp = isSweep ? 0.52 : 0.2;

      if (n.name === 'jaw') {
        n.rotation.x += isRoar || isBite
          ? 0.58 * (0.5 + 0.5 * Math.sin(t * 5.6))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 1.5));
      } else if (n.name === 'neck' && isRoar) {
        n.rotation.x -= 0.22 * (0.5 + 0.5 * Math.sin(t * 3.4));
      } else if (n.name === 'tail_0') {
        n.rotation.y += tailAmp * Math.sin(t * tailFreq);
      } else if (n.name === 'tail_1') {
        n.rotation.y += tailAmp * 1.3 * Math.sin(t * tailFreq - 0.55);
      } else if (n.name === 'tail_2') {
        n.rotation.y += tailAmp * 1.6 * Math.sin(t * tailFreq - 1.1);
      } else if (n.name === 'tail_3') {
        n.rotation.y += tailAmp * 1.85 * Math.sin(t * tailFreq - 1.65);
        n.rotation.x += 0.08 * Math.sin(t * 2.6);
      }
    },
  });

  _i6w12WrapRigMaterials(builder, 'scale', (() => {
  const _palEntries = [
      [0x291e26, 'scale'], [0x3d2c38, 'scale'], [0x543c4d, 'scale'],
      [0x6b473b, 'scale'], [0x875845, 'scale'], [0xa36c52, 'scale'],
      [0x7a3eb8, 'glass'], [0xa654f2, 'glass'],
      [0xff6229, 'emissive_rune'], [0xffa838, 'emissive_rune'], [0xffe885, 'emissive_rune'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (/head|jaw/.test(bName)) {
        if (rgb === 0xffe885) return 'plaster';
      }
      if (/paw|foot|claw/.test(bName) && rgb === 0x291e26) return 'plaster';
      if (rgb === 0x7a3eb8 || rgb === 0xa654f2) return 'glass';
      if (rgb === 0xff6229 || rgb === 0xffa838 || rgb === 0xffe885) return 'emissive_rune';
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const add = sculptor(builder);

  // 1. Heavy-Scaled Pelvis with Rear Amethyst Crystal Cluster (`pelvis`, z = -30..-10)
  add('pelvis', 'root', [0, 20, -20], [-16, 11, -33], [16, 42, -6], ({ point, loft }) => {
    loft(BODY_PROFILE, -30, -10, shadeMagmaLizard);
    pelvisToTorsoPlug.draw(loft, SCALE_MID);
    addDorsalCrystalCluster(point, 0, 28, -20, 11, -4);
  });

  // 2. Massive Geothermal Torso with Clustered Glowing Amethyst Dorsal Spires (`torso`, z = -10..21)
  add('torso', 'pelvis', [0, 21, -10], [-20, 10, -15], [20, 48, 25], ({ point, loft }) => {
    loft(BODY_PROFILE, -10, 21, shadeMagmaLizard);
    torsoToPelvisPlug.draw(loft, SCALE_MID);
    torsoToNeckPlug.draw(loft, SCALE_MID);

    // Towering staggered amethyst crystal spire clusters absorbing geothermal heat
    addDorsalCrystalCluster(point, 0, 30, -4, 14, -4);
    addDorsalCrystalCluster(point, 0, 31, 6, 16, -4);
    addDorsalCrystalCluster(point, 0, 31, 15, 13, -3);

    // Flank magma-amethyst shoulder crystal spurs
    for (const sx of [-1, 1]) {
      addAmethystSpire(point, sx * 12, 23, 12, sx * 18, 29, 7, 2.0);
    }
  });

  // 3. Thick Armored Drake-Lizard Neck (`neck`, z = 21..33)
  add('neck', 'torso', [0, 23, 21], [-14, 14, 17], [14, 42, 36], ({ point, loft }) => {
    loft(BODY_PROFILE, 21, 33, shadeMagmaLizard);
    neckToTorsoPlug.draw(loft, SCALE_MID);
    neckToHeadPlug.draw(loft, SCALE_DARK);
    addDorsalCrystalCluster(point, 0, 31, 26, 9, -3);
  });

  // 4. Broad Armored Drake-Lizard Head, Amethyst Brow Horns & Molten Eyes (`head`, z = 33..51)
  sculptMatBone(builder, 'head', 'neck', [0, 25, 33], [-14, 17, 29], [14, 39, 53], ({ point, clear, loft }) => {
    const isOralLiz = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 33, 51, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(MOUTH_LIP(z));
      if (z >= 46 && z <= 47 && Math.abs(x) <= 2 && Math.abs(u) < 0.60) {
        if (Math.abs(x) <= 1) {
          if (y < lipZ + 3) return null;
          if (y === lipZ + 3) return ORAL_PALATE;
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return shadeMagmaLizard(x, y, z, v, u);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralLiz(c) && (Math.abs(u) >= 0.50 || z >= 49)) return shadeMagmaLizard(x, y, z, v, u);
      return c;
    });
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, SCALE_DARK);

    // Central nasal amethyst crystal horn
    addAmethystSpire(point, 0, 28, 44, 0, 33, 47, 1.5);

    for (const sx of [-1, 1]) {
      // Swept amethyst crown horns curving back from brow
      addAmethystSpire(point, sx * 6, 29, 38, sx * 11, 37, 30, 2.0);
      // Option B micro-recessed molten-gold reptile eyes under heavy basalt brow ridge
      for (let ey = 25; ey <= 28; ey += 1) {
        for (let dz = 41; dz <= 44; dz += 1) {
          clear(sx * 7, ey, dz);
          clear(sx * 6, ey, dz);
        }
      }
      for (let ey = 25; ey <= 26; ey += 1) {
        for (let dz = 41; dz <= 44; dz += 1) {
          point(sx * 5, ey, dz, 0x0f172a);
          const isPupil = dz === 43;
          const isGlint = ey === 26 && dz === 42;
          const col = isGlint ? 0xffffff : isPupil ? EYE_PUPIL : EYE_MOLTEN;
          point(sx * 6, ey, dz, col, 'eye_cornea');
          point(sx * 7, ey, dz, col, 'eye_cornea');
        }
      }
      for (let dz = 41; dz <= 44; dz += 1) {
        point(sx * 6, 27, dz, 0x3b1f2b, 'eyelid_skin');
        point(sx * 7, 27, dz, 0x3b1f2b, 'eyelid_skin');
        point(sx * 6, 28, dz, 0x3b1f2b, 'eyelid_skin');
        point(sx * 7, 28, dz, 0x3b1f2b, 'eyelid_skin');
        point(sx * 7, 29, dz, SCALE_DARK(sx * 7, 29, dz));
      }

      // Heavy conical lithovore upper fangs
      point(sx * 4, 22, 48, FANG_HEAT);
      point(sx * 4, 21, 48, FANG_HEAT);
      point(sx * 3, 22, 45, FANG_HEAT);
      point(sx * 3, 21, 45, FANG_HEAT);
    }
  });

  // 5. Articulated Heavy Lower Reptile Jaw (`jaw`)
  add('jaw', 'head', [0, 23, 39], [-7, 17, 38], [7, 25, 51], ({ point, rod, loft }) => {
    const isOralLizJaw = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 39, 50, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(MOUTH_LIP(z));
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 49)) return shadeMagmaLizard(x, y, z, v, u);
      if (z >= 46 && z <= 47 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return ORAL_TONGUE;
          return shadeMagmaLizard(x, y, z, v, u);
        }
        return shadeMagmaLizard(x, y, z, v, u);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralLizJaw(c) && (Math.abs(u) >= 0.50 || z >= 49)) return shadeMagmaLizard(x, y, z, v, u);
      return c;
    });
    for (let z = 46; z <= 47; z++) {
      const lipZ = Math.round(MOUTH_LIP(z));
      for (let x = -1; x <= 1; x++) {
        point(x, lipZ - 3, z, ORAL_TONGUE);
        point(x, lipZ - 4, z, SCUTE_UMBER(x, lipZ - 4, z));
      }
      for (const s of [-2, 2]) {
        point(s, lipZ - 1, z, SCALE_DARK(s, lipZ - 1, z));
      }
    }
    mouth.dentition({ point }, false);
    for (const sx of [-1, 1]) {
      point(sx * 3, 23, 47, FANG_HEAT);
      point(sx * 3, 24, 47, FANG_HEAT);
    }
  });

  // 6. 4-Segment Heavy Sweeping Crystal-Studded Drake Tail (`tail_0..tail_3`)
  add('tail_0', 'pelvis', [0, 18, -30], [-10, 10, -49], [10, 33, -28], ({ point }) => {
    fillTaperedTube(point, 0, 18, -29, 0, 16, -47, 6.2, 4.8, (x, y, z) =>
      y < 14 ? SCUTE_TERRA(x, y, z) : ((z + Math.abs(x)) % 7 === 0 ? MAGMA_ORANGE : SCALE_MID(x, y, z)),
    );
    addAmethystSpire(point, 0, 22, -38, 0, 31, -43, 2.0);
  });

  add('tail_1', 'tail_0', [0, 16, -47], [-10, 9, -66], [10, 30, -45], ({ point }) => {
    fillTaperedTube(point, 0, 16, -46, 0, 14, -64, 4.8, 3.6, (x, y, z) =>
      y < 12 ? SCUTE_UMBER(x, y, z) : ((z + Math.abs(x)) % 6 === 0 ? MAGMA_ORANGE : SCALE_DARK(x, y, z)),
    );
    addAmethystSpire(point, 0, 19, -55, 0, 28, -60, 1.8);
    for (const sx of [-1, 1]) {
      addAmethystSpire(point, sx * 3, 15, -56, sx * 8, 18, -61, 1.4);
    }
  });

  add('tail_2', 'tail_1', [0, 14, -64], [-10, 8, -81], [10, 27, -62], ({ point }) => {
    fillTaperedTube(point, 0, 14, -63, 0, 13, -79, 3.6, 2.5, (x, y, z) =>
      (z % 5 === 0) ? MAGMA_GOLD : SCALE_MID(x, y, z),
    );
    addAmethystSpire(point, 0, 16, -71, 0, 24, -76, 1.5);
    for (const sx of [-1, 1]) {
      addAmethystSpire(point, sx * 2, 13, -72, sx * 8, 15, -77, 1.3);
    }
  });

  add('tail_3', 'tail_2', [0, 13, -79], [-11, 7, -96], [11, 25, -77], ({ point }) => {
    fillTaperedTube(point, 0, 13, -78, 0, 13, -91, 2.5, 1.4, (x, y, z) =>
      SCALE_DARK(x, y, z),
    );
    // Superheated sweeping amethyst crystal mace-fan at tail tip
    addAmethystSpire(point, 0, 13, -86, 0, 16, -95, 1.8);
    for (const sx of [-1, 1]) {
      addAmethystSpire(point, sx * 1.5, 13, -84, sx * 9, 15, -92, 1.6);
      addAmethystSpire(point, sx * 1.5, 14, -82, sx * 7, 21, -88, 1.4);
    }
  });

  // 7. Sprawling Heavy-Clawed Quadruped Reptile Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', isFront: true, sx: -1, hipX: -12, hipY: 18, hipZ: 12, kneeX: -17, kneeY: 11, kneeZ: 15, footX: -17, footZ: 17 },
    { key: 'FR', parent: 'torso', isFront: true, sx: 1, hipX: 12, hipY: 18, hipZ: 12, kneeX: 17, kneeY: 11, kneeZ: 15, footX: 17, footZ: 17 },
    { key: 'BL', parent: 'pelvis', isFront: false, sx: -1, hipX: -11, hipY: 18, hipZ: -19, kneeX: -17, kneeY: 11, kneeZ: -22, footX: -17, footZ: -19 },
    { key: 'BR', parent: 'pelvis', isFront: false, sx: 1, hipX: 11, hipY: 18, hipZ: -19, kneeX: 17, kneeY: 11, kneeZ: -22, footX: 17, footZ: -19 },
  ];

  for (const l of legDefs) {
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [Math.min(l.hipX, l.kneeX) - 6, l.kneeY - 4, Math.min(l.hipZ, l.kneeZ) - 6],
      [Math.max(l.hipX, l.kneeX) + 6, l.hipY + 6, Math.max(l.hipZ, l.kneeZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.8, 3.8, (x, y, z) =>
          (y + z) % 7 === 0 ? MAGMA_ORANGE : SCALE_MID(x, y, z),
        );
        // Outer amethyst elbow/knee crystal spur
        addAmethystSpire(point, l.kneeX, l.kneeY + 1, l.kneeZ, l.kneeX + l.sx * 4, l.kneeY + 5, l.kneeZ - 3, 1.5);
      },
    );

    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [Math.min(l.kneeX, l.footX) - 5, 2, Math.min(l.kneeZ, l.footZ) - 5],
      [Math.max(l.kneeX, l.footX) + 5, l.kneeY + 4, Math.max(l.kneeZ, l.footZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 3.6, 3.1, (x, y, z) =>
          z > l.footZ ? SCALE_DARK(x, y, z) : SCALE_MID(x, y, z),
        );
      },
    );

    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 6, 0, l.footZ - 5],
      [l.footX + 6, 4, l.footZ + 8],
      ({ point }) => {
        fillReptileClawFoot(point, l.footX, l.footZ, l.sx);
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
  width: 1.4,
  height: 1.4,
  depth: 4.2,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.35, y: 1.35, z: 4.0 }),
    offset: Object.freeze({ x: 0, y: 0.68, z: -0.4 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 135000,
  maxTriangles: 95000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.6, 1.65, 2.8]),
  targetOffset: Object.freeze([0, 0.65, -0.2]),
  fov: 38,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'deepwell_geothermal_apex_lizard',
  polityId: 'commonwealth_copperanvil',
  pairedRelicId: 'c9_dws_rel_amethyst_magma_spine',
  secretFloorRange: Object.freeze([68, 86]),
  sizeTier: 'colossal_megafauna',
  bodySizeM: 4.1,
  rigCategory: 'quadruped_reptile',
  habitatMedium: 'terrestrial_geothermal',
  dietType: 'lithovore',
  magicStoneTier: 'B',
  sculptMode: 'amethyst_magma_drake',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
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
  name: '熔脉紫晶蜥王',
  nameEn: 'Magma-Vein Amethyst Drake-Lizard',
  lore: '盘踞地热晶脉交汇暗室的重鳞巨蜥，脊背簇生吸蓄炉热的紫晶尖棘，甩尾横扫时会溅射滚烫晶屑。',
  category: 'creature',
  subCategory: 'deepwell_secret_drake_lizard',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'labyrinth_structures',
    'c9_secret_monster',
    'amethyst_lizard',
    'geothermal_apex',
    'quadruped_reptile',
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

function _i6w12BuildExactMap(palEntries) {
  const m = new Map();
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    if (!m.has(hex)) m.set(hex, key);
  }
  return m;
}

function _i6w12MatchPaletteKey(rgb, exactMap, palEntries, fallback) {
  const hit = exactMap.get(rgb);
  if (hit) return hit;
  const r = (rgb >>> 16) & 255;
  const g = (rgb >>> 8) & 255;
  const b = rgb & 255;
  let bestKey = fallback;
  let bestDist = Infinity;
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    const dr = r - ((hex >>> 16) & 255);
    const dg = g - ((hex >>> 8) & 255);
    const db = b - (hex & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  return bestKey;
}

function _i6w12WrapRigMaterials(rigObj, primaryMat, classifyBoneCell) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (!sculpt) return _origBone(name, parent, origin, dims, anchor, sculpt);
    return _origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculpt(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      const bName = String(name || '');
      for (let i = 0; i < cells.length; i += 1) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const existingMat = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (existingMat === 'eye_cornea' || existingMat === 'eyelid_skin') continue;
        const rgb = val & 0xffffff;
        const matKey = classifyBoneCell(bName, rgb, primaryMat);
        if (matKey && matKey !== existingMat) {
          cells[i] = (g._resolveMatId(matKey) << 24) | rgb;
        }
      }
    });
  };
  return rigObj;
}

export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
