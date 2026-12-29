/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_jadeplate_pangolord.js
 * S5 Phase 2 (Wave P2F46 / Seat neon02) standalone V3.2 endgame elemental subspecies module:
 * `c8_end_jadeplate_pangolord` (pack_c8_mh_subspecies_and_endgame_gear).
 *
 * Jadeplate Emerald Pangolord (S-tier large_beast armored quadruped) V3.2 sculpt:
 * - Arched heavy pangolin torso (`spine_0..spine_2`) and plated hunched neck (`spine_3`)
 *   clad in imbricated overlapping crystalline emerald-jade shingle scales with glowing
 *   mint-jade beveled rims and protruding dorsal crystal spires.
 * - Conical armored pangolin skull (`head`) and narrow pointed mandible (`jaw`) sculpted
 *   via `OralSculpt` (`oral: mouth.meta`) with a long projecting crimson mineral-foraging tongue.
 * - Powerful rock-excavating forelimbs (`leg_{FL,FR}_{upper,lower}`, `paw_{FL,FR}`) armed with
 *   oversized curved emerald-crystal digging claws, plus stout armored hindlimbs
 *   (`leg_{BL,BR}_{upper,lower}`, `paw_{BL,BR}`), all planted flush at `y = 0`.
 * - Broad, heavy 4-segment armored pangolin tail (`tail_0..tail_3`) with imbricated jade plates,
 *   lateral crystal flange blades, and seamless `loftSocketPlug` overlaps.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD (`LOD0` / `LOD1`),
 *   and full burrowing/armored-charge action set.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, loftAnatomical, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { coatFlowRelief } from '../../../../core/creature_motion/AnatomicalSections.js';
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
      eyeGlowHex: "#7cf2a8",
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
        -0.136,
        0.0068,
        0.204
      ],
      "max": [
        -0.102,
        0.0748,
        0.34
      ]
    },
    "center": [
      -0.119,
      0.0408,
      0.272
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.034,
    "pupilShape": "Round",
    "irisHex": "#fbbf24",
    "eyelidHex": "#14532d",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fbbf24",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.136,
        0.0068,
        0.204
      ],
      "max": [
        0.17,
        0.0748,
        0.34
      ]
    },
    "center": [
      0.153,
      0.0408,
      0.272
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.034,
    "pupilShape": "Round",
    "irisHex": "#fbbf24",
    "eyelidHex": "#14532d",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fbbf24",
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


export const ITEM_ID = 'c8_end_jadeplate_pangolord';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE_M = 0.034;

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
  nocturnalDilate: false,
  nightGlow: 0.34,
  moodTint: Object.freeze([0.98, 0.75, 0.14]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.136, 0.0068, 0.204], max: [-0.102, 0.0748, 0.34] }, center: [-0.119, 0.0408, 0.272], facing: [-1, 0, 0], voxelSize: 0.034, pupilShape: 'Round', irisHex: '#fbbf24', eyelidHex: '#14532d', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.136, 0.0068, 0.204], max: [0.17, 0.0748, 0.34] }, center: [0.153, 0.0408, 0.272], facing: [1, 0, 0], voxelSize: 0.034, pupilShape: 'Round', irisHex: '#fbbf24', eyelidHex: '#14532d', nocturnal: false },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'heavy',
  intelligenceTier: 'Medium',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['doze', 'sleep', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.08,
  tailLag: 0.70,
  sway: 0.006,
  lateral: 0.003,
  counter: 0.006,
  crestLag: 0.26,
  breathHz: 0.42,
  breath: 0.002,
  curiosity: 0.16,
  jawOpen: 0.56,
  windup: 0.42,
  strike: 0.17,
  recovery: 0.46,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Heavy excavating quadruped paws: paw pivots at y = 3 voxels, soles & digging claws flush at y = 0.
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

const PANGOLORD_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.14, 0.22], ry: [-0.16, 0.16], rz: [-0.10, 0.10], bend: 0.24 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.16, 0.26], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.28 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.18, 0.28], ry: [-0.20, 0.20], rz: [-0.12, 0.12], bend: 0.30 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.30, 0.34], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.34], ry: [-0.40, 0.40], rz: [-0.20, 0.20], bend: 0.42 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.68], ry: [-0.03, 0.03], rz: [-0.03, 0.03], bend: 0.68 }),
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
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.26], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.40 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.30], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.48 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.34], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.56 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.36, 0.38], ry: [-0.60, 0.60], rz: [-0.28, 0.28], bend: 0.64 }),
});

// Crystalline emerald-jade & deep karst-stone palette grounded in endgameMonsterSpecs.js.
const PAL = Object.freeze({
  JADE_ABYSS: 0x022c22,
  JADE_DARK: 0x064e3b,
  JADE_MID: 0x065f46,
  JADE_RICH: 0x047857,
  JADE_BRIGHT: 0x059669,
  JADE_EMERALD: 0x10b981,
  JADE_CRYSTAL: 0x34d399,
  JADE_MINT: 0x6ee7b7,
  JADE_GLINT: 0xa7f3d0,
  BELLY_DARK: 0x334155,
  BELLY_STONE: 0x475569,
  BELLY_PALE: 0x94a3b8,
  EYE_AMBER: 0xfbbf24,
  EYE_PUPIL: 0x0f172a,
  GUM: 0x2e2420,
  PALATE: 0x4c0519,
  TONGUE: 0xf43f5e,
});

// Continuous axial profile from heavy broad armored tail tip (z = -56) through arched dome to pointed pangolin snout (z = 52).
const PANGO_PROFILE = axialProfile([
  [-56, 11.2, 2.0, 1.5],
  [-46, 12.2, 4.0, 2.8],
  [-34, 13.4, 6.2, 4.2],
  [-22, 14.6, 8.2, 5.6],
  [-10, 16.0, 10.0, 7.2],
  [0, 17.8, 11.4, 8.8],
  [10, 19.2, 12.2, 9.8],
  [20, 18.4, 11.2, 8.8],
  [28, 16.6, 8.8, 7.2],
  [35, 15.8, 6.6, 5.4],
  [41, 15.6, 5.6, 4.5],
  [46, 15.0, 4.0, 3.4],
  [50, 14.2, 2.4, 2.1],
  [52, 13.8, 1.4, 1.3],
]);

function shadeJadeArmor(x, y, z) {
  const [cy, rx, ry] = PANGO_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  if (ny < -0.45 && nx < 0.72) {
    return Math.floor(z) % 3 === 0 ? PAL.BELLY_DARK : PAL.BELLY_STONE;
  }
  // Imbricated diamond shingle scale pattern
  const row = Math.floor(z / 4);
  const phaseX = x + (row % 2 === 0 ? 0 : 2.5);
  const localZ = ((z % 4) + 4) % 4;
  const localX = ((phaseX % 5) + 5) % 5;
  const isEdge = localZ === 0 || Math.abs(localX - 2.5) > 2.0;
  if (isEdge) {
    return ny > 0.25 ? PAL.JADE_CRYSTAL : PAL.JADE_EMERALD;
  }
  if (localZ === 3) {
    return PAL.JADE_ABYSS;
  }
  if (ny > 0.50) {
    return localZ === 1 ? PAL.JADE_BRIGHT : PAL.JADE_RICH;
  }
  return localZ === 1 ? PAL.JADE_MID : PAL.JADE_DARK;
}

function drawImbricatedJadePlates(draw, zStart, zEnd, step, scale) {
  // Raised overlapping crystal shingle plates + protruding emerald spires along spine & flanks
  for (let z = zStart; z <= zEnd; z += step) {
    const [cy, rx, ry] = PANGO_PROFILE(z);
    // Central dorsal crystal spire tilted backward
    const baseY = cy + ry * 0.88;
    const tipY = baseY + 3.4 * scale;
    const tipZ = z - 2.2 * scale;
    draw.rod(
      [
        [0, baseY - 0.6, z + 0.8, 1.8 * scale],
        [0, baseY + 1.5 * scale, z - 0.8 * scale, 1.2 * scale],
        [0, tipY, tipZ, 0.55 * scale],
      ],
      PAL.JADE_BRIGHT
    );
    draw.point(0, Math.round(tipY), Math.round(tipZ), PAL.JADE_MINT);

    // Paired upper-flank overlapping jade armor shingles
    for (const side of [-1, 1]) {
      const fx = side * rx * 0.62;
      const fy = cy + ry * 0.54;
      draw.rod(
        [
          [fx, fy, z + 0.6, 1.5 * scale],
          [fx + side * 1.4 * scale, fy + 1.2 * scale, z - 1.8 * scale, 0.9 * scale],
        ],
        PAL.JADE_EMERALD
      );
      draw.point(
        Math.round(fx + side * 1.5 * scale),
        Math.round(fy + 1.3 * scale),
        Math.round(z - 2.0 * scale),
        PAL.JADE_CRYSTAL
      );

      // Lower-flank razor jade edge plates
      const lx = side * rx * 0.92;
      const ly = cy + ry * 0.05;
      draw.rod(
        [
          [lx, ly, z + 0.5, 1.2 * scale],
          [lx + side * 1.5 * scale, ly - 0.4, z - 1.6 * scale, 0.7 * scale],
        ],
        PAL.JADE_RICH
      );
      draw.point(
        Math.round(lx + side * 1.6 * scale),
        Math.round(ly - 0.4),
        Math.round(z - 1.8 * scale),
        PAL.JADE_MINT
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
    PAL.JADE_DARK
  );
  // Armored jade shoulder/thigh shingle caps
  draw.rod(
    [
      [hip[0] + Math.sign(hip[0]) * 1.6, hip[1] + 0.8, hip[2] + 0.4, 2.4],
      [mid[0] + Math.sign(hip[0]) * 1.5, mid[1] + 0.4, mid[2] - 0.6, 1.9],
    ],
    PAL.JADE_EMERALD
  );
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
    PAL.JADE_MID
  );
  // Crystal forearm bracer ridge
  draw.rod(
    [
      [knee[0] + Math.sign(knee[0]) * 1.3, knee[1] - 0.2, knee[2] - 0.8, 1.3],
      [mid[0] + Math.sign(knee[0]) * 1.2, mid[1] - 0.4, mid[2] - 0.8, 1.0],
    ],
    PAL.JADE_CRYSTAL
  );
}

function drawExcavatingPaw(draw, ankle, side, isFront) {
  // Ankle sits at y = 3; heavy pad & oversized curved crystal digging claws rest flush at y = 0.
  const ax = ankle[0];
  const az = ankle[2];
  draw.rod(
    [
      [ax, 2.6, az - 0.8, 2.6],
      [ax, 1.5, az + 1.0, 2.7],
      [ax, 1.1, az + 2.4, 2.2],
    ],
    PAL.JADE_DARK
  );
  // Broad flat sole strictly at y = 0..1
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 3; dz++) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 6) {
        draw.point(Math.round(ax + dx), 0, Math.round(az + dz), PAL.JADE_ABYSS);
        draw.point(Math.round(ax + dx), 1, Math.round(az + dz), PAL.JADE_MID);
      }
    }
  }
  // Three massive curved crystal excavating claws (extra-long on forepaws!)
  const clawReach = isFront ? 5.8 : 3.6;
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
      isFront ? PAL.JADE_MINT : PAL.JADE_GLINT
    );
    draw.point(Math.round(ax + tx), 0, Math.round(az + 2.0 + len + 0.5), PAL.JADE_GLINT);
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 14.4, 39];
  const mouth = oralSculpt(PANGO_PROFILE, {
    hinge,
    lip: (z) => 14.8 - Math.max(0, z - 39) * 0.11,
    tip: 51.5,
    baleen: false,
    skin: shadeJadeArmor,
    gum: PAL.GUM,
    palate: PAL.PALATE,
    tongue: PAL.TONGUE,
  });

  // Seamless socket plugs across heavy pangolin dome, neck, skull, and armored tail
  const plugS1 = loftSocketPlug(PANGO_PROFILE, 0, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(PANGO_PROFILE, 14, -1, 0.34, 3);
  const plugS3 = loftSocketPlug(PANGO_PROFILE, 26, -1, 0.36, 3);
  const plugHead = loftSocketPlug(PANGO_PROFILE, 36, -1, 0.38, 3);
  const plugT0 = loftSocketPlug(PANGO_PROFILE, -10, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(PANGO_PROFILE, -22, 1, 0.38, 3);
  const plugT2 = loftSocketPlug(PANGO_PROFILE, -34, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(PANGO_PROFILE, -46, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: PANGOLORD_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });


  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = model.bone;
  const _w12EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  const _w12PalLut = [[0x334155, 'fur'], [0x475569, 'fur'], [0x94a3b8, 'fur'], [0x2e2420, 'skin_living'], [0x4c0519, 'skin_living'], [0xf43f5e, 'skin_living'], [0x022c22, 'scale'], [0x064e3b, 'scale'], [0x065f46, 'scale'], [0x047857, 'scale'], [0x059669, 'scale'], [0x10b981, 'scale'], [0x34d399, 'scale'], [0x6ee7b7, 'scale'], [0xa7f3d0, 'scale']];
  const _w12NearestPal = (r, g, b, fallback) => {
    let bestD = 1e9, bestK = fallback;
    for (let j = 0; j < _w12PalLut.length; j++) {
      const p = _w12PalLut[j];
      const hx = p[0];
      const dr = r - ((hx >>> 16) & 255);
      const dg = g - ((hx >>> 8) & 255);
      const db = b - (hx & 255);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestK = p[1]; }
    }
    return bestK;
  };
  model.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w12OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const bn = String(name || '');
    const primaryMat = ((n) => 'scale')(bn);
    return _w12OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : undefined;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        let nextKey = _w12NearestPal(r, gr, b, primaryMat);
        if (nextKey === 'skin_living' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (/paw|claw/.test(bn) && r > 150 && gr > 165 && b > 150) nextKey = 'plaster';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(model);

  // --- ARCHED JADE-SHINGLE TORSO & NECK (spine_0..spine_3) ---
  const PANGO_RELIEF = (x, y, z) => coatFlowRelief(x, y, z, 0.50, 0.18, 97);
  const PANGO_LANDMARKS = [
    { mirror: true, x: 9.0, y: 21.0, z: -2, rx: 5.5, ry: 5.5, rz: 6.5, weight: 0.80 },
    { mirror: true, x: 9.5, y: 22.0, z: 12, rx: 5.5, ry: 5.8, rz: 7.0, weight: 0.85 },
    { mirror: false, x: 0, y: 28.5, z: 10, rx: 4.5, ry: 2.8, rz: 10.0, weight: 0.65 },
  ];
  part('spine_0', 'root', [0, 16, -5], [-15, 6, -14], [15, 31, 4], (draw) => {
    loftAnatomical(draw.point, PANGO_PROFILE, -10, 0, shadeJadeArmor, { relief: PANGO_RELIEF, landmarks: PANGO_LANDMARKS, maxReliefPad: 2.0 });
    drawImbricatedJadePlates(draw, -9, -1, 4, 1.05);
  });

  part('spine_1', 'spine_0', [0, 18, 0], [-16, 7, -4], [16, 35, 18], (draw) => {
    plugS1.draw(draw.loft, PAL.JADE_ABYSS);
    loftAnatomical(draw.point, PANGO_PROFILE, 0, 14, shadeJadeArmor, { relief: PANGO_RELIEF, landmarks: PANGO_LANDMARKS, maxReliefPad: 2.0 });
    drawImbricatedJadePlates(draw, 1, 13, 4, 1.25);
  });

  part('spine_2', 'spine_1', [0, 18, 14], [-15, 7, 10], [15, 34, 30], (draw) => {
    plugS2.draw(draw.loft, PAL.JADE_ABYSS);
    loftAnatomical(draw.point, PANGO_PROFILE, 14, 26, shadeJadeArmor, { relief: PANGO_RELIEF, landmarks: PANGO_LANDMARKS, maxReliefPad: 2.0 });
    drawImbricatedJadePlates(draw, 15, 25, 4, 1.15);
  });

  part('spine_3', 'spine_2', [0, 16.5, 26], [-11, 8, 22], [11, 28, 39], (draw) => {
    plugS3.draw(draw.loft, PAL.JADE_ABYSS);
    loftAnatomical(draw.point, PANGO_PROFILE, 26, 36, shadeJadeArmor, { relief: PANGO_RELIEF, maxReliefPad: 1.5 });
    drawImbricatedJadePlates(draw, 27, 35, 4, 0.90);
  });

  // --- CONICAL ARMORED PANGOLIN SKULL & POINTED ORAL SCULPT (head, jaw) ---
  const isOralCol = (c) => c === PAL.GUM || c === PAL.PALATE || c === PAL.TONGUE || c === mouth.meta.throat;
  sculptMatBone(model, 'head', 'spine_3', [0, 15.8, 36], [-9, 9, 32], [9, 25, 54], (draw) => {
    plugHead.draw(draw.loft, PAL.JADE_ABYSS);
    draw.loft(PANGO_PROFILE, 36, 52, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? shadeJadeArmor(x, y, z, v, u) : c;
    });
    // Sealed interior throat bulkhead at z = 39..40 wrapped in jade armor + interior-only vaulted palate
    const oralThroat = mouth.meta?.throat ?? PAL.PALATE;
    const oralPalate = mouth.meta?.palate ?? PAL.PALATE;
    for (let z = 39; z <= 40; z++) {
      for (let y = 12; y <= 16; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, oralThroat);
        draw.point(-3, y, z, PAL.JADE_ABYSS);
        draw.point(3, y, z, PAL.JADE_ABYSS);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 11, z, PAL.BELLY_DARK);
        draw.point(x, 17, z, PAL.JADE_ABYSS);
      }
    }
    for (let z = 46; z <= 48; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const arch = ax === 0 ? 16 : ax === 1 ? 14 : 13;
        for (let y = 10; y < arch; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(x, arch, z, oralPalate);
          draw.point(x, arch + 1, z, shadeJadeArmor(x, arch + 1, z));
        } else {
          for (let y = arch; y <= 16; y++) draw.point(x, y, z, PAL.JADE_ABYSS);
        }
      }
    }
    draw.point(0, 16, 49, PAL.JADE_ABYSS);
    // Pointed jade cranial shield & nose crystal horn
    draw.rod(
      [
        [0, 20.2, 37.5, 2.0],
        [0, 19.2, 43.0, 1.6],
        [0, 17.4, 48.0, 1.2],
        [0, 15.8, 51.5, 0.75],
      ],
      PAL.JADE_EMERALD
    );
    draw.point(0, 16, 52, PAL.JADE_MINT);
    for (const side of [-1, 1]) {
      // Swept jade ear-crest plates & deep-set amber eyes
      draw.rod(
        [
          [side * 4.4, 18.6, 39.0, 1.3],
          [side * 6.0, 20.0, 36.2, 0.85],
        ],
        PAL.JADE_CRYSTAL
      );
      // Option B micro-recessed deep-set amber eyes
      for (let ey = 16; ey <= 19; ey++) {
        for (let ez = 42; ez <= 45; ez++) {
          draw.clear(side * 5, ey, ez);
          draw.clear(side * 4, ey, ez);
        }
      }
      for (let ey = 16; ey <= 17; ey++) {
        for (let ez = 42; ez <= 45; ez++) {
          draw.point(side * 3, ey, ez, 0x0f172a);
          const isPupil = ey === 17 && ez === 44;
          const isGlint = ey === 17 && ez === 43;
          const col = isGlint ? 0xffffff : isPupil ? PAL.EYE_PUPIL : PAL.EYE_AMBER;
          draw.point(side * 4, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 42; ez <= 45; ez++) {
        draw.point(side * 4, 18, ez, 0x14532d, 'eyelid_skin');
        draw.point(side * 5, 18, ez, 0x14532d, 'eyelid_skin');
        draw.point(side * 4, 19, ez, 0x14532d, 'eyelid_skin');
        draw.point(side * 5, 19, ez, 0x14532d, 'eyelid_skin');
      }
    }
  });

  sculptMatBone(model, 'jaw', 'head', hinge, [-6, 9, 38], [6, 18, 60], (draw) => {
    draw.loft(PANGO_PROFILE, 39, 52, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.BELLY_DARK : c;
    });
    // Interior-only cupped tongue trough at z = 46..48
    const oralTongue = mouth.meta?.tongue ?? PAL.TONGUE;
    for (let z = 46; z <= 48; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 14 : 12;
        for (let y = yTop + 1; y <= 16; y++) draw.clear(x, y, z);
        draw.point(x, 11, z, PAL.BELLY_DARK);
        if (ax === 2) {
          for (let y = 12; y <= 14; y++) draw.point(x, y, z, PAL.BELLY_DARK);
        } else if (ax === 1) {
          draw.point(x, 12, z, PAL.BELLY_DARK);
        } else {
          draw.point(x, 12, z, oralTongue);
        }
      }
    }
    for (let z = 49; z <= 51; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 11, z, PAL.BELLY_DARK);
        draw.point(x, 12, z, PAL.BELLY_DARK);
      }
    }
    // Long projecting crimson mineral-foraging pangolin tongue (distinct exterior hue outside oral cavity)
    draw.rod(
      [
        [0, 13.8, 49.5, 0.75],
        [0, 13.5, 52.5, 0.65],
        [0, 12.8, 57.5, 0.45],
      ],
      PAL.TONGUE ^ 1
    );
  });

  // --- FOUR ARMORED EXCAVATING LIMBS (FL, FR, BL, BR) ---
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
      drawExcavatingPaw(draw, l.ankle, l.side, l.front);
    });
  }

  // --- FOUR-SEGMENT HEAVY ARMORED PANGOLIN TAIL (tail_0..tail_3) ---
  const tailSegments = [
    { name: 'tail_0', parent: 'spine_0', pivot: [0, 15.5, -10], z0: -22, z1: -10, plug: plugT0, scale: 1.00 },
    { name: 'tail_1', parent: 'tail_0', pivot: [0, 14.2, -22], z0: -34, z1: -22, plug: plugT1, scale: 0.85 },
    { name: 'tail_2', parent: 'tail_1', pivot: [0, 13.0, -34], z0: -46, z1: -34, plug: plugT2, scale: 0.70 },
    { name: 'tail_3', parent: 'tail_2', pivot: [0, 11.8, -46], z0: -56, z1: -46, plug: plugT3, scale: 0.55 },
  ];

  for (const seg of tailSegments) {
    part(seg.name, seg.parent, seg.pivot, [-12, 6, seg.z0 - 4], [12, 26, seg.z1 + 4], (draw) => {
      seg.plug.draw(draw.loft, PAL.JADE_ABYSS);
      loftAnatomical(draw.point, PANGO_PROFILE, seg.z0, seg.z1, shadeJadeArmor, { relief: PANGO_RELIEF, maxReliefPad: 1.5 });
      drawImbricatedJadePlates(draw, seg.z0 + 2, seg.z1 - 1, 4, seg.scale);
      if (seg.name === 'tail_3') {
        // Crystalline emerald mace-tip blade on tail_3
        draw.rod(
          [
            [0, 11.6, -52, 2.0],
            [0, 12.2, -56, 1.5],
            [0, 11.4, -59, 0.85],
          ],
          PAL.JADE_CRYSTAL
        );
        draw.point(0, 12, -59, PAL.JADE_GLINT);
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

export class JadeplatePangolordAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '翠甲穿山兽',
      nameEn: 'Jadeplate Emerald Pangolord',
      lore: '啃食翡翠原石变异的巨型穿山甲兽，通体叠覆青翠晶化硬鳞，待其蜷滚撞岩弹开仰翻时重击肩背可撬落叠鳞片。',
      ecosystemBiome: 'emerald_vein_karst',
      threatTier: 'S',
      rigCategory: 'quadruped',
      sizeTier: 'large_beast',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'lithovore',
      trophicTier: 4,
      circadianHabit: 'subterranean_aseasonal',
      weaknessTag: 'bludgeoning_thunder',
      rarityTier: 4,
      climateTags: ['subterranean', 'karst'],
      tags: ['monster', 'subspecies', 'endgame', 'jadeplate_pangolord', 'jade_pangolin'],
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
  return new JadeplatePangolordAsset();
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '翠甲穿山兽',
  nameEn: 'Jadeplate Emerald Pangolord',
  domain: 'monsters',
  ecosystemBiome: 'emerald_vein_karst',
  threatTier: 'S',
  rigCategory: 'quadruped',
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

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
