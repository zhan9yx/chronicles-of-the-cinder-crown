/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_frostmarrow_ice_pangolin.js
 * S5 Phase 2 (Wave P2F50 / Seat neon02) standalone V3.2 deepwell secret-floor monster module:
 * `c9_dws_mon_frostmarrow_ice_pangolin` (pack_c9_deepwell_secret_floors_and_bosses).
 *
 * Frost-Marrow Ice-Quill Pangolinbeast (large_beast subterranean cryo-armored quadruped) V3.2 sculpt:
 * - Arched permafrost-armored torso (`spine_0..spine_2`) and hunched neck (`spine_3`) clad in
 *   overlapping angular frost-crystal armor scales with jagged swept-back glacial ice-quills
 *   and luminous cyan-white frost-marrow cryo vents along the shoulders and flanks.
 * - Conical frost-plated pangolin skull (`head`) and tapered lower mandible (`jaw`) sculpted
 *   via `OralSculpt` (`oral: mouth.meta`) with crystalline snout-horn and cryo-frost tongue.
 * - Heavy burrowing forelimbs (`leg_{FL,FR}_{upper,lower}`, `paw_{FL,FR}`) armed with oversized
 *   curved ice-crystal digging foreclaws and stout armored hindlimbs (`leg_{BL,BR}_{upper,lower}`,
 *   `paw_{BL,BR}`), all planted strictly flush at `y = 0`.
 * - Heavy curling 4-segment frost-armored pangolin tail (`tail_0..tail_3`) with angular ice
 *   shingle plates, glowing marrow seams, lateral ice-blades, and seamless `loftSocketPlug` overlaps.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD (`LOD0` / `LOD1`),
 *   and full burrowing/ice-ramming action support.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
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
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#88eeff",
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
        -0.18,
        0.0144,
        0.216
      ],
      "max": [
        -0.108,
        0.0864,
        0.36
      ]
    },
    "center": [
      -0.144,
      0.0504,
      0.288
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "Round",
    "irisHex": "#7dd3fc",
    "eyelidHex": "#1e3a5f",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7dd3fc",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.144,
        0.0144,
        0.216
      ],
      "max": [
        0.216,
        0.0864,
        0.36
      ]
    },
    "center": [
      0.18,
      0.0504,
      0.288
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "Round",
    "irisHex": "#7dd3fc",
    "eyelidHex": "#1e3a5f",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7dd3fc",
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


export const ITEM_ID = 'c9_dws_mon_frostmarrow_ice_pangolin';
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
export const VOXEL_SIZE_M = 0.036;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_stomp',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);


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
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.54,
  moodTint: Object.freeze([0.49, 0.88, 0.99]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.18, 0.0144, 0.216], max: [-0.108, 0.0864, 0.36] }, center: [-0.144, 0.0504, 0.288], facing: [-1, 0, 0], voxelSize: 0.036, pupilShape: 'Round', irisHex: '#7dd3fc', eyelidHex: '#1e3a5f', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.144, 0.0144, 0.216], max: [0.216, 0.0864, 0.36] }, center: [0.18, 0.0504, 0.288], facing: [1, 0, 0], voxelSize: 0.036, pupilShape: 'Round', irisHex: '#7dd3fc', eyelidHex: '#1e3a5f', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'heavy',
  intelligenceTier: 'Medium',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['doze', 'sleep', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.12,
  tailLag: 0.72,
  sway: 0.006,
  lateral: 0.003,
  counter: 0.006,
  crestLag: 0.28,
  breathHz: 0.42,
  breath: 0.002,
  curiosity: 0.16,
  jawOpen: 0.54,
  windup: 0.42,
  strike: 0.16,
  recovery: 0.46,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Armored frost-burrower paws: paw pivots at y = 3 voxels, soles & ice-digging claws flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const FROST_PANGO_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.14, 0.24], ry: [-0.16, 0.16], rz: [-0.10, 0.10], bend: 0.26 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.16, 0.28], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.30 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.18, 0.28], ry: [-0.20, 0.20], rz: [-0.12, 0.12], bend: 0.30 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.30, 0.34], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.34], ry: [-0.40, 0.40], rz: [-0.20, 0.20], bend: 0.42 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.66], ry: [-0.03, 0.03], rz: [-0.03, 0.03], bend: 0.66 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.66, 0.62], ry: [-0.26, 0.26], rz: [-0.24, 0.30], bend: 0.70 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.74, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.76 }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.44, 0.44], ry: [-0.20, 0.20], rz: [-0.18, 0.18], bend: 0.46 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.66, 0.62], ry: [-0.26, 0.26], rz: [-0.30, 0.24], bend: 0.70 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.74, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.76 }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.44, 0.44], ry: [-0.20, 0.20], rz: [-0.18, 0.18], bend: 0.46 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.58], ry: [-0.24, 0.24], rz: [-0.22, 0.28], bend: 0.66 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.70, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.72 }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.42, 0.42], ry: [-0.20, 0.20], rz: [-0.18, 0.18], bend: 0.44 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.58], ry: [-0.24, 0.24], rz: [-0.28, 0.22], bend: 0.66 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.70, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.72 }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.42, 0.42], ry: [-0.20, 0.20], rz: [-0.18, 0.18], bend: 0.44 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.28], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.42 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.28, 0.32], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.50 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.34, 0.36], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.58 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.38, 0.40], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.66 }),
});

// MPAL_FROST_PANGOLIN exact palette from secretMonsterAndRelicSpecs.js.
const PAL = Object.freeze({
  PERMA_ABYSS: 0x1f2b38,
  PERMA_DARK: 0x2f4154,
  STEEL_DARK: 0x425b73,
  STEEL_MID: 0x587894,
  STEEL_LIGHT: 0x7394b0,
  ICE_MID: 0x91b3cf,
  ICE_PALE: 0xb5cfe6,
  MARROW_CYAN: 0x4cc4f0,
  MARROW_GLOW: 0x85e3ff,
  FROST_BRIGHT: 0xc7f6ff,
  RIME_WHITE: 0xffffff,
  GUM: 0x2f4154,
  PALATE: 0x1f2b38,
  TONGUE: 0x85e3ff,
});

// Continuous axial profile from heavy curling armored tail (z = -56) through arched back to pointed snout (z = 52).
const FROST_PROFILE = axialProfile([
  [-56, 12.6, 2.2, 1.7],
  [-46, 12.2, 4.2, 3.0],
  [-34, 13.0, 6.4, 4.4],
  [-22, 14.4, 8.4, 5.8],
  [-10, 16.0, 10.2, 7.4],
  [0, 18.0, 11.6, 9.0],
  [10, 19.4, 12.4, 10.0],
  [20, 18.4, 11.4, 9.0],
  [28, 16.6, 9.0, 7.2],
  [35, 15.8, 6.6, 5.4],
  [41, 15.4, 5.4, 4.4],
  [46, 14.8, 3.8, 3.2],
  [50, 14.0, 2.3, 2.0],
  [52, 13.6, 1.4, 1.2],
]);

function shadeFrostArmor(x, y, z) {
  const [cy, rx, ry] = FROST_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  if (ny < -0.45 && nx < 0.72) {
    return Math.floor(z) % 3 === 0 ? PAL.PERMA_DARK : PAL.STEEL_DARK;
  }
  // Angular imbricated frost-crystal shingle scale pattern
  const row = Math.floor(z / 4);
  const phaseX = x + (row % 2 === 0 ? 0 : 2.5);
  const localZ = ((z % 4) + 4) % 4;
  const localX = ((phaseX % 5) + 5) % 5;
  const isEdge = localZ === 0 || Math.abs(localX - 2.5) > 2.0;
  if (isEdge) {
    return ny > 0.30 ? PAL.FROST_BRIGHT : PAL.ICE_PALE;
  }
  if (localZ === 3) {
    return PAL.PERMA_ABYSS;
  }
  if (ny > 0.52) {
    return localZ === 1 ? PAL.ICE_MID : PAL.STEEL_LIGHT;
  }
  return localZ === 1 ? PAL.STEEL_MID : PAL.STEEL_DARK;
}

function drawFrostQuillArmor(draw, zStart, zEnd, step, scale, withMarrowVents) {
  for (let z = zStart; z <= zEnd; z += step) {
    const [cy, rx, ry] = FROST_PROFILE(z);
    // Tall angular dorsal ice-quill swept backward
    const baseY = cy + ry * 0.88;
    const tipY = baseY + 4.4 * scale;
    const tipZ = z - 2.8 * scale;
    draw.rod(
      [
        [0, baseY - 0.6, z + 0.8, 1.7 * scale],
        [0, baseY + 2.0 * scale, z - 1.0 * scale, 1.1 * scale],
        [0, tipY, tipZ, 0.50 * scale],
      ],
      (x, y) => (y > baseY + 2.5 * scale ? PAL.FROST_BRIGHT : PAL.ICE_MID)
    );
    draw.point(0, Math.round(tipY), Math.round(tipZ), PAL.RIME_WHITE);

    // Paired angular flank ice-quills & recessed glowing frost-marrow cryo vents
    for (const side of [-1, 1]) {
      const fx = side * rx * 0.60;
      const fy = cy + ry * 0.54;
      draw.rod(
        [
          [fx, fy, z + 0.6, 1.45 * scale],
          [fx + side * 2.0 * scale, fy + 2.0 * scale, z - 2.4 * scale, 0.78 * scale],
        ],
        PAL.ICE_PALE
      );
      draw.point(
        Math.round(fx + side * 2.1 * scale),
        Math.round(fy + 2.1 * scale),
        Math.round(z - 2.6 * scale),
        PAL.RIME_WHITE
      );

      // Glowing frost-marrow vent slit tucked beneath the angular shoulder/flank plates
      if (withMarrowVents) {
        const vx = Math.round(side * rx * 0.82);
        const vy = Math.round(cy + ry * 0.16);
        draw.point(vx, vy, z, PAL.MARROW_CYAN);
        draw.point(vx, vy, z + 1, PAL.MARROW_GLOW);
        draw.point(vx, vy + 1, z, PAL.RIME_WHITE);
      }

      // Lower-flank angular frost-blade scale
      const lx = side * rx * 0.94;
      const ly = cy + ry * 0.02;
      draw.rod(
        [
          [lx, ly, z + 0.5, 1.15 * scale],
          [lx + side * 1.6 * scale, ly - 0.3, z - 1.8 * scale, 0.65 * scale],
        ],
        PAL.STEEL_LIGHT
      );
      draw.point(
        Math.round(lx + side * 1.7 * scale),
        Math.round(ly - 0.3),
        Math.round(z - 2.0 * scale),
        PAL.FROST_BRIGHT
      );
    }
  }
}

function drawLimbUpper(draw, hip, knee, isFront) {
  const mid = [
    (hip[0] + knee[0]) * 0.5 + Math.sign(hip[0]) * 0.8,
    (hip[1] + knee[1]) * 0.5 + 0.4,
    (hip[2] + knee[2]) * 0.5 + (isFront ? 0.6 : -0.5),
  ];
  draw.rod(
    [
      [hip[0], hip[1], hip[2], isFront ? 4.4 : 4.6],
      [mid[0], mid[1], mid[2], isFront ? 3.8 : 4.0],
      [knee[0], knee[1], knee[2], isFront ? 3.2 : 3.2],
    ],
    PAL.STEEL_DARK
  );
  // Angular frost-plated shoulder/thigh shield + marrow glow seam
  draw.rod(
    [
      [hip[0] + Math.sign(hip[0]) * 1.6, hip[1] + 0.8, hip[2] + 0.4, 2.3],
      [mid[0] + Math.sign(hip[0]) * 1.5, mid[1] + 0.4, mid[2] - 0.6, 1.8],
    ],
    PAL.ICE_MID
  );
  draw.point(Math.round(hip[0] + Math.sign(hip[0]) * 2.4), Math.round(hip[1]), Math.round(hip[2]), PAL.MARROW_GLOW);
}

function drawLimbLower(draw, knee, ankle, isFront) {
  const mid = [
    (knee[0] + ankle[0]) * 0.5,
    (knee[1] + ankle[1]) * 0.5,
    (knee[2] + ankle[2]) * 0.5 + (isFront ? 0.8 : -0.3),
  ];
  draw.rod(
    [
      [knee[0], knee[1] + 0.8, knee[2], isFront ? 3.2 : 3.2],
      [mid[0], mid[1], mid[2], isFront ? 2.8 : 2.6],
      [ankle[0], ankle[1] + 0.4, ankle[2], isFront ? 2.5 : 2.3],
    ],
    PAL.STEEL_MID
  );
  // Ice-quill forearm spur
  draw.rod(
    [
      [knee[0] + Math.sign(knee[0]) * 1.3, knee[1] - 0.2, knee[2] - 0.8, 1.3],
      [mid[0] + Math.sign(knee[0]) * 1.3, mid[1] - 0.4, mid[2] - 1.2, 0.9],
    ],
    PAL.FROST_BRIGHT
  );
}

function drawFrostDiggingPaw(draw, ankle, side, isFront) {
  const ax = ankle[0];
  const az = ankle[2];
  draw.rod(
    [
      [ax, 2.6, az - 0.8, 2.6],
      [ax, 1.5, az + 1.0, 2.7],
      [ax, 1.1, az + 2.4, 2.2],
    ],
    PAL.PERMA_DARK
  );
  // Broad flat sole strictly flush at y = 0..1
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 3; dz++) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 6) {
        draw.point(Math.round(ax + dx), 0, Math.round(az + dz), PAL.PERMA_ABYSS);
        draw.point(Math.round(ax + dx), 1, Math.round(az + dz), PAL.STEEL_DARK);
      }
    }
  }
  // Three massive curved glacial ice-excavating claws (extra-long on foreclaws)
  const clawReach = isFront ? 6.0 : 3.6;
  const toeX = [-2.0 * side, 0.0, 2.0 * side];
  for (let i = 0; i < toeX.length; i++) {
    const tx = toeX[i];
    const len = i === 1 ? clawReach + 1.0 : clawReach;
    draw.rod(
      [
        [ax + tx * 0.7, 1.6, az + 2.0, 1.15],
        [ax + tx * 0.9, 1.2, az + 2.0 + len * 0.55, 0.85],
        [ax + tx * 1.0, 0.4, az + 2.0 + len, 0.50],
      ],
      PAL.ICE_PALE
    );
    draw.point(Math.round(ax + tx), 0, Math.round(az + 2.0 + len + 0.5), PAL.RIME_WHITE);
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 14.2, 39];
  const mouth = oralSculpt(FROST_PROFILE, {
    hinge,
    lip: (z) => 14.6 - Math.max(0, z - 39) * 0.11,
    tip: 51.5,
    baleen: false,
    skin: shadeFrostArmor,
    gum: PAL.GUM,
    palate: PAL.PALATE,
    tongue: PAL.TONGUE,
  });

  const plugS1 = loftSocketPlug(FROST_PROFILE, 0, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(FROST_PROFILE, 14, -1, 0.34, 3);
  const plugS3 = loftSocketPlug(FROST_PROFILE, 26, -1, 0.36, 3);
  const plugHead = loftSocketPlug(FROST_PROFILE, 36, -1, 0.38, 3);
  const plugT0 = loftSocketPlug(FROST_PROFILE, -10, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(FROST_PROFILE, -22, 1, 0.38, 3);
  const plugT2 = loftSocketPlug(FROST_PROFILE, -34, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(FROST_PROFILE, -46, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 43, tip: 50 },
    limits: FROST_PANGO_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  _i6w12WrapRigMaterials(model, 'scale', (() => {
  const _palEntries = [
      [0x1f2b38, 'scale'], [0x2f4154, 'scale'], [0x425b73, 'scale'], [0x587894, 'scale'], [0x7394b0, 'scale'],
      [0x91b3cf, 'ice'], [0xb5cfe6, 'ice'], [0xc7f6ff, 'ice'], [0xffffff, 'ice'],
      [0x4cc4f0, 'emissive_rune'], [0x85e3ff, 'emissive_rune'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (/paw|foot|claw/.test(bName) && (rgb === 0xffffff || rgb === 0xb5cfe6 || rgb === 0xc7f6ff)) {
        return 'plaster';
      }
      if (rgb === 0x4cc4f0 || rgb === 0x85e3ff) return 'emissive_rune';
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const part = sculptor(model);

  // --- FROST-QUILL ARMORED TORSO & NECK (spine_0..spine_3) ---
  part('spine_0', 'root', [0, 16, -5], [-15, 7, -14], [15, 32, 4], (draw) => {
    draw.loft(FROST_PROFILE, -10, 0, shadeFrostArmor);
    drawFrostQuillArmor(draw, -9, -1, 4, 1.05, true);
  });

  part('spine_1', 'spine_0', [0, 18, 0], [-16, 7, -4], [16, 37, 18], (draw) => {
    plugS1.draw(draw.loft, PAL.PERMA_ABYSS);
    draw.loft(FROST_PROFILE, 0, 14, shadeFrostArmor);
    drawFrostQuillArmor(draw, 1, 13, 4, 1.25, true);
  });

  part('spine_2', 'spine_1', [0, 18, 14], [-16, 7, 10], [16, 36, 30], (draw) => {
    plugS2.draw(draw.loft, PAL.PERMA_ABYSS);
    draw.loft(FROST_PROFILE, 14, 26, shadeFrostArmor);
    drawFrostQuillArmor(draw, 15, 25, 4, 1.18, true);
  });

  part('spine_3', 'spine_2', [0, 16.5, 26], [-11, 8, 22], [11, 29, 39], (draw) => {
    plugS3.draw(draw.loft, PAL.PERMA_ABYSS);
    draw.loft(FROST_PROFILE, 26, 36, shadeFrostArmor);
    drawFrostQuillArmor(draw, 27, 35, 4, 0.90, false);
  });

  // --- CONICAL FROST-PLATED SKULL & CRYO ORAL SCULPT (head, jaw) ---
  sculptMatBone(model, 'head', 'spine_3', [0, 15.6, 36], [-9, 9, 32], [9, 26, 54], (draw) => {
    plugHead.draw(draw.loft, PAL.PERMA_ABYSS);
    draw.loft(FROST_PROFILE, 36, 52, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeFrostArmor(x, y, z, v, u, depth);
      }
      return col;
    });
    // Angular glacial cranial crest & snout ice-horn
    draw.rod(
      [
        [0, 20.0, 37.5, 2.0],
        [0, 19.0, 43.0, 1.6],
        [0, 17.2, 48.0, 1.2],
        [0, 15.6, 51.5, 0.75],
      ],
      PAL.ICE_PALE
    );
    draw.point(0, 16, 52, PAL.RIME_WHITE);
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 4.4, 18.4, 39.0, 1.3],
          [side * 6.2, 20.2, 35.8, 0.80],
        ],
        PAL.FROST_BRIGHT
      );
      // Option B micro-recessed frostmarrow glowing eyes + glacial eyelid shutter
      for (let ey = 16; ey <= 19; ey++) {
        for (let ez = 42; ez <= 45; ez++) {
          draw.clear(side * 5, ey, ez);
          draw.clear(side * 4, ey, ez);
        }
      }
      for (let ey = 16; ey <= 17; ey++) {
        for (let ez = 42; ez <= 45; ez++) {
          draw.point(side * 3, ey, ez, 0x0c1929);
          const isPupil = ey === 17 && ez === 44;
          const isGlint = ey === 17 && ez === 43;
          const col = isGlint ? PAL.RIME_WHITE : isPupil ? 0x0c1929 : PAL.MARROW_GLOW;
          draw.point(side * 4, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 42; ez <= 45; ez++) {
        draw.point(side * 4, 18, ez, 0x1e3a5f, 'eyelid_skin');
        draw.point(side * 5, 18, ez, 0x1e3a5f, 'eyelid_skin');
        draw.point(side * 4, 19, ez, 0x1e3a5f, 'eyelid_skin');
        draw.point(side * 5, 19, ez, 0x1e3a5f, 'eyelid_skin');
      }
    }
    // Interior-only sealed throat bulkhead at z = 39 wrapped in permafrost armor
    for (let x = -2; x <= 2; x++) {
      for (let y = 12; y <= 16; y++) draw.point(x, y, 39, mouth.meta.throat);
      draw.point(x, 11, 39, PAL.PERMA_ABYSS);
    }
    for (let y = 12; y <= 16; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 39, PAL.PERMA_ABYSS);
    }
    // Interior-only vaulted palate roof (z = 45..47) strictly at x = 0 beneath ice snout
    for (let z = 45; z <= 47; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 16 : 14;
        for (let y = 9; y < yRoof; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, yRoof, z, PAL.PALATE);
          draw.point(0, yRoof + 1, z, PAL.ICE_PALE);
        } else {
          for (let y = yRoof; y <= 16; y++) draw.point(x, y, z, PAL.PERMA_ABYSS);
        }
      }
    }
    for (let z = 45; z <= 50; z++) draw.clear(0, 14, z);
  });

  sculptMatBone(model, 'jaw', 'head', hinge, [-6, 9, 38], [6, 18, 59], (draw) => {
    draw.loft(FROST_PROFILE, 39, 52, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeFrostArmor(x, y, z, v, u, depth);
      }
      return col;
    });
    // Projecting frost-marrow cryo tongue (strictly forward of snout tip z >= 49)
    draw.rod(
      [
        [0, 13.4, 49.0, 0.75],
        [0, 13.2, 53.0, 0.65],
        [0, 12.6, 57.0, 0.45],
      ],
      PAL.TONGUE
    );
    // Interior-only recessed tongue trough (z = 45..47) enclosed inside permafrost chin
    for (let z = 45; z <= 47; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 11 : 13;
        for (let y = yTop + 1; y <= 18; y++) draw.clear(x, y, z);
        draw.point(x, 10, z, PAL.PERMA_ABYSS);
        if (ax === 0) {
          draw.point(0, yTop, z, PAL.TONGUE);
        } else {
          for (let y = 11; y <= yTop; y++) draw.point(x, y, z, PAL.PERMA_ABYSS);
        }
      }
    }
    draw.point(0, 11, 48, PAL.PERMA_ABYSS);
  });

  // --- FOUR FROST-BURROWING LIMBS (FL, FR, BL, BR) ---
  const limbSpecs = [
    { id: 'FL', parent: 'spine_2', side: 1, hip: [9.8, 15.6, 20.5], knee: [11.6, 9.2, 22.0], ankle: [11.4, 3, 24.0], front: true },
    { id: 'FR', parent: 'spine_2', side: -1, hip: [-9.8, 15.6, 20.5], knee: [-11.6, 9.2, 22.0], ankle: [-11.4, 3, 24.0], front: true },
    { id: 'BL', parent: 'spine_0', side: 1, hip: [9.6, 15.2, -3.5], knee: [11.4, 9.0, -5.5], ankle: [11.2, 3, -3.5], front: false },
    { id: 'BR', parent: 'spine_0', side: -1, hip: [-9.6, 15.2, -3.5], knee: [-11.4, 9.0, -5.5], ankle: [-11.2, 3, -3.5], front: false },
  ];

  for (const l of limbSpecs) {
    const xMin = Math.floor(Math.min(l.hip[0], l.knee[0], l.ankle[0]) - 6);
    const xMax = Math.ceil(Math.max(l.hip[0], l.knee[0], l.ankle[0]) + 6);
    const zMin = Math.floor(Math.min(l.hip[2], l.knee[2], l.ankle[2]) - 6);
    const zMax = Math.ceil(Math.max(l.hip[2], l.knee[2], l.ankle[2]) + (l.front ? 12 : 9));

    part(`leg_${l.id}_upper`, l.parent, l.hip, [xMin, 5, zMin], [xMax, 22, zMax], (draw) => {
      drawLimbUpper(draw, l.hip, l.knee, l.front);
    });
    part(`leg_${l.id}_lower`, `leg_${l.id}_upper`, l.knee, [xMin, 1, zMin], [xMax, 14, zMax], (draw) => {
      drawLimbLower(draw, l.knee, l.ankle, l.front);
    });
    part(`paw_${l.id}`, `leg_${l.id}_lower`, l.ankle, [xMin, 0, zMin], [xMax, 6, zMax], (draw) => {
      drawFrostDiggingPaw(draw, l.ankle, l.side, l.front);
    });
  }

  // --- FOUR-SEGMENT HEAVY CURLING FROST-ARMORED TAIL (tail_0..tail_3) ---
  const tailSegments = [
    { name: 'tail_0', parent: 'spine_0', pivot: [0, 15.5, -10], z0: -22, z1: -10, plug: plugT0, scale: 1.00, vents: true },
    { name: 'tail_1', parent: 'tail_0', pivot: [0, 14.0, -22], z0: -34, z1: -22, plug: plugT1, scale: 0.85, vents: true },
    { name: 'tail_2', parent: 'tail_1', pivot: [0, 12.8, -34], z0: -46, z1: -34, plug: plugT2, scale: 0.70, vents: false },
    { name: 'tail_3', parent: 'tail_2', pivot: [0, 12.2, -46], z0: -56, z1: -46, plug: plugT3, scale: 0.55, vents: false },
  ];

  for (const seg of tailSegments) {
    part(seg.name, seg.parent, seg.pivot, [-12, 6, seg.z0 - 5], [12, 28, seg.z1 + 4], (draw) => {
      seg.plug.draw(draw.loft, PAL.PERMA_ABYSS);
      draw.loft(FROST_PROFILE, seg.z0, seg.z1, shadeFrostArmor);
      drawFrostQuillArmor(draw, seg.z0 + 2, seg.z1 - 1, 4, seg.scale, seg.vents);
      if (seg.name === 'tail_3') {
        // Curling crystalline frost-ram blade tip
        draw.rod(
          [
            [0, 12.6, -52, 2.0],
            [0, 13.8, -56, 1.5],
            [0, 15.2, -59, 0.85],
          ],
          PAL.MARROW_GLOW
        );
        draw.point(0, 16, -59, PAL.RIME_WHITE);
      }
    });
  }

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w8aOrig_build(opts = {}) {
  return buildVisual(opts);
}

export class FrostmarrowIcePangolinAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '寒髓冰穿山兽',
      nameEn: 'Frost-Marrow Ice-Quill Pangolinbeast',
      lore: '潜行于深层冻土冰脉的披甲掘地兽，周身叠生凝结寒霜的棱角冰鳞，受惊蜷缩冲撞可撞碎厚重冰墙。',
      ecosystemBiome: 'permafrost_cryo_vein',
      threatTier: 'B',
      rigCategory: 'quadruped_armored',
      sizeTier: 'large_beast',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'omnivore',
      trophicTier: 3,
      circadianHabit: 'subterranean_aseasonal',
      weaknessTag: 'fire_bludgeoning',
      rarityTier: 3,
      climateTags: ['subterranean', 'cryo_permafrost'],
      tags: ['labyrinth_structures', 'c9_secret_monster', 'ice_pangolin', 'frost_burrower'],
      availableActions,
      motionProfile,
      motionFit,
      surfaceCraftTier: MASTER,
      contractVersion: CONTRACT_VERSION,
      canonicalUnits: CANONICAL_UNITS,
      canonicalCoordinates: CANONICAL_COORDINATES,
    });
  }

  buildVisual(opts = {}) {
    return buildVisual(opts);
  }
}

function _w8aOrig_createInstance() {
  return new FrostmarrowIcePangolinAsset();
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '寒髓冰穿山兽',
  nameEn: 'Frost-Marrow Ice-Quill Pangolinbeast',
  domain: 'labyrinth_structures',
  ecosystemBiome: 'permafrost_cryo_vein',
  threatTier: 'B',
  rigCategory: 'quadruped_armored',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  availableActions,
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  createInstance,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}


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

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
