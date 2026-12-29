/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_storm_azurewyvern.js
 * S5 Phase 2 (Wave P2F48 / Seat neon02) standalone V3.2 colossal endgame wyvern module:
 * `c8_end_storm_azurewyvern` (pack_c8_mh_subspecies_and_endgame_gear).
 *
 * Stormwing Azure Wyvern (SS-tier colossal_megafauna thunderhead wyvern) V3.2 sculpt:
 * - Streamlined azure-cobalt armored wyvern torso (`spine_0..spine_2`) and sweeping neck
 *   (`neck`) with pale storm-cloud ventral plates and golden lightning-rod dorsal spines.
 * - Armored drake skull (`head`) with twin swept golden storm-horns, luminous storm-gold eyes,
 *   and wide fanged jaws (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Full 4-segment articulated folding wyvern wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   featuring golden wing spars, hooked wrist wing-claws, and broad azure-cyan patagium
 *   membranes laced with glowing blue-white conductive lightning veins.
 * - Muscular bipedal wyvern hindlimbs (`leg_{L,R}_{upper,lower}`) ending in 4-toed hooked
 *   obsidian talons (`talon_{L,R}`) grounded flush at `y = 0`.
 * - Long 4-segment flexible thunder-wyvern tail (`tail_0..tail_3`) with `loftSocketPlug`
 *   overlaps and a forked golden-cyan lightning capacitor tail-blade.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'humanoid'`), dual LOD (`LOD0` / `LOD1`),
 *   and full aerial/storm-combat action set.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "dragon",
  archetype: "draconic_winged_apex",
  intelligenceTier: "High",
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
      eyelidHex: "#342c28",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.68,
      eyeGlowHex: "#6ee6ff",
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
        -0.176,
        0.044,
        0.264
      ],
      "max": [
        -0.132,
        0.132,
        0.44
      ]
    },
    "center": [
      -0.154,
      0.088,
      0.352
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.044,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#1e3a8a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.176,
        0.044,
        0.264
      ],
      "max": [
        0.22,
        0.132,
        0.44
      ]
    },
    "center": [
      0.198,
      0.088,
      0.352
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.044,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#1e3a8a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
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


export const ITEM_ID = 'c8_end_storm_azurewyvern';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE_M = 0.044;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'bank',
  'dive',
  'land',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_pounce',
  'attack_wing_gust',
  'attack_breath',
  'attack_tail_sweep',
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
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.56,
  moodTint: Object.freeze([0.99, 0.85, 0.22]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.176, 0.044, 0.264], max: [-0.132, 0.132, 0.44] }, center: [-0.154, 0.088, 0.352], facing: [-1, 0, 0], voxelSize: 0.044, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#1e3a8a', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.176, 0.044, 0.264], max: [0.22, 0.132, 0.44] }, center: [0.198, 0.088, 0.352], facing: [1, 0, 0], voxelSize: 0.044, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#1e3a8a', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'avian',
  wingBind: 'spread',
  intelligenceTier: 'Medium',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.65,
  wingAsymmetry: 0.07,
  glideRatio: 0.52,
  wingLag: 0.58,
  tailLag: 0.78,
  sway: 0.025,
  lateral: 0.006,
  counter: 0.025,
  crestLag: 0.36,
  breathHz: 0.42,
  breath: 0.012,
  curiosity: 0.18,
  jawOpen: 0.72,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Bipedal wyvern talons: ankle pivots at y = 4 voxels, hooked claws strictly flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'talon_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'talon_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const WYVERN_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.20, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.26 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.28 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.28 }),
  neck: jointLimits('neck', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.34], ry: [-0.50, 0.50], rz: [-0.24, 0.24], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.80], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.80 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-1.25, 1.15], bend: 1.25 }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.85, 0.85], bend: 0.85 }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.35, 0.35], ry: [-0.50, 0.50], rz: [-0.75, 0.75], bend: 0.75 }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.30, 0.30], ry: [-0.40, 0.40], rz: [-0.60, 0.60], bend: 0.60 }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-1.15, 1.25], bend: 1.25 }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.85, 0.85], bend: 0.85 }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.35, 0.35], ry: [-0.50, 0.50], rz: [-0.75, 0.75], bend: 0.75 }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.30, 0.30], ry: [-0.40, 0.40], rz: [-0.60, 0.60], bend: 0.60 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.76, 0.72], ry: [-0.28, 0.28], rz: [-0.24, 0.30], bend: 0.78 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.84, 0.44], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.86 }),
  talon_L: jointLimits('talon_L', false, { rx: [-0.52, 0.52], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.54 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.76, 0.72], ry: [-0.28, 0.28], rz: [-0.30, 0.24], bend: 0.78 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.84, 0.44], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.86 }),
  talon_R: jointLimits('talon_R', false, { rx: [-0.52, 0.52], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.54 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.30], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.46 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.36], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.56 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.40, 0.42], ry: [-0.60, 0.60], rz: [-0.28, 0.28], bend: 0.64 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.46, 0.46], ry: [-0.68, 0.68], rz: [-0.32, 0.32], bend: 0.72 }),
});

// Stormwing azure-cobalt & conductive blue-white lightning palette grounded in endgameMonsterSpecs.js.
const PAL = Object.freeze({
  AZURE_ABYSS: 0x172554,
  AZURE_DARK: 0x1e3a8a,
  AZURE_MID: 0x1d4ed8,
  AZURE_BRIGHT: 0x2563eb,
  BELLY_CLOUD: 0xe0f2fe,
  BELLY_SHADE: 0x93c5fd,
  MEMB_DEEP: 0x0284c7,
  MEMB_EDGE: 0x38bdf8,
  VEIN_CYAN: 0x7dd3fc,
  VEIN_WHITE: 0xf0f9ff,
  SPAR_AMBER: 0xf59e0b,
  SPAR_GOLD: 0xfacc15,
  LIGHTNING_GLOW: 0xfef08a,
  CLAW_OBSIDIAN: 0x0f172a,
  GUM: 0x1e3a8a,
  PALATE: 0x172554,
  TONGUE: 0x38bdf8,
  FANG_WHITE: 0xf8fafc,
});

// Continuous axial wyvern profile from forked thunder-tail tip (z = -56) through torso & neck to snout (z = 52).
const WYVERN_PROFILE = axialProfile([
  [-56, 15.0, 1.0, 1.0],
  [-46, 16.0, 1.8, 1.8],
  [-35, 17.2, 2.8, 2.7],
  [-23, 18.4, 4.0, 3.8],
  [-11, 19.6, 5.4, 5.0],
  [0, 21.0, 7.6, 6.8],
  [10, 22.8, 8.8, 7.6],
  [20, 25.0, 7.8, 6.8],
  [28, 28.8, 5.2, 4.8],
  [35, 33.4, 4.6, 4.2],
  [40, 35.6, 5.4, 4.6],
  [45, 35.0, 4.6, 3.8],
  [49, 34.0, 3.2, 2.8],
  [52, 33.4, 1.7, 1.5],
]);

function shadeAzureWyvern(x, y, z) {
  const [cy, rx, ry] = WYVERN_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  if (ny < -0.46 && nx < 0.72) {
    return Math.floor(z) % 3 === 0 ? PAL.BELLY_SHADE : PAL.BELLY_CLOUD;
  }
  const streak = Math.sin(z * 0.55 + Math.abs(x) * 0.35);
  if (ny > 0.58 && nx < 0.35) {
    return PAL.AZURE_ABYSS;
  }
  if (streak > 0.65 && ny > -0.15) {
    return PAL.VEIN_CYAN;
  }
  if (ny < -0.10) {
    return PAL.AZURE_DARK;
  }
  return Math.floor(z) % 2 === 0 ? PAL.AZURE_MID : PAL.AZURE_BRIGHT;
}

function drawThunderDorsalSpines(draw, zStart, zEnd, step, scale) {
  for (let z = zStart; z <= zEnd; z += step) {
    const [cy, , ry] = WYVERN_PROFILE(z);
    const baseY = cy + ry * 0.88;
    const tipY = baseY + 3.4 * scale;
    const tipZ = z - 1.6 * scale;
    draw.rod(
      [
        [0, baseY - 0.5, z + 0.5, 1.25 * scale],
        [0, baseY + 1.5 * scale, z - 0.6 * scale, 0.85 * scale],
        [0, tipY, tipZ, 0.45 * scale],
      ],
      PAL.AZURE_ABYSS
    );
    draw.point(0, Math.round(tipY), Math.round(tipZ), PAL.SPAR_GOLD);
  }
}

function drawWingSegmentMembrane(draw, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, chordStart, chordEnd, side, hasVeins) {
  // Leading wing bone spar + trailing azure-cyan patagium laced with glowing blue-white conductive lightning veins
  draw.rod(
    [
      [xStart - side * 3.0, yStart - 0.4, zLeadStart - 0.5, 2.3],
      [xStart, yStart, zLeadStart, 2.1],
      [(xStart + xEnd) * 0.5, (yStart + yEnd) * 0.5 + 0.4, (zLeadStart + zLeadEnd) * 0.5, 1.7],
      [xEnd, yEnd, zLeadEnd, 1.5],
    ],
    PAL.AZURE_DARK
  );
  // Golden conductive capacitor ridge along the leading wing spar
  draw.rod(
    [
      [xStart, yStart + 1.2, zLeadStart + 0.4, 0.8],
      [xEnd, yEnd + 1.0, zLeadEnd + 0.4, 0.65],
    ],
    PAL.SPAR_GOLD
  );

  const steps = Math.max(8, Math.ceil(Math.abs(xEnd - xStart) * 1.4));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = xStart + (xEnd - xStart) * t;
    const yLead = yStart + (yEnd - yStart) * t;
    const zLead = zLeadStart + (zLeadEnd - zLeadStart) * t;
    const chord = chordStart + (chordEnd - chordStart) * t;
    // Scalloped bat-like wyvern trailing edge
    const scallop = 1.0 - 0.16 * Math.sin(t * Math.PI);
    const localChord = Math.max(3, chord * scallop);

    for (let c = 1; c <= localChord; c += 0.9) {
      const cf = c / localChord;
      const z = zLead - c;
      const y = yLead - cf * 1.8;
      // Glowing blue-white conductive zig-zag lightning veins running diagonally across the membrane
      const vein1 = Math.abs(Math.sin((t * 3.8 + cf * 2.2) * Math.PI));
      const vein2 = Math.abs(Math.sin((t * 6.2 - cf * 3.1) * Math.PI));
      let col = PAL.MEMB_DEEP;
      if (cf > 0.86) {
        col = PAL.MEMB_EDGE;
      } else if (hasVeins && (vein1 > 0.92 || vein2 > 0.95)) {
        col = vein1 > 0.96 ? PAL.VEIN_WHITE : PAL.VEIN_CYAN;
      } else if (cf < 0.22) {
        col = PAL.AZURE_MID;
      }
      draw.point(Math.round(x), Math.round(y), Math.round(z), col);
      draw.point(Math.round(x), Math.round(y) - 1, Math.round(z), PAL.AZURE_DARK);
    }
  }

  // Secondary radiating wing-finger rib
  draw.rod(
    [
      [xStart, yStart, zLeadStart, 0.95],
      [xStart + side * (Math.abs(xEnd - xStart) * 0.55), yStart - 1.2, zLeadStart - chordStart * 0.85, 0.55],
    ],
    PAL.SPAR_AMBER
  );
}

function drawWyvernLegUpper(draw, hip, knee) {
  const mid = [
    (hip[0] + knee[0]) * 0.5 + Math.sign(hip[0]) * 0.6,
    (hip[1] + knee[1]) * 0.5 + 0.5,
    (hip[2] + knee[2]) * 0.5 + 1.0,
  ];
  draw.rod(
    [
      [hip[0], hip[1], hip[2], 4.2],
      [mid[0], mid[1], mid[2], 3.5],
      [knee[0], knee[1], knee[2], 2.7],
    ],
    PAL.AZURE_DARK
  );
  // Armored azure thigh plate
  draw.rod(
    [
      [hip[0] + Math.sign(hip[0]) * 1.3, hip[1] + 0.6, hip[2] + 0.6, 2.0],
      [mid[0] + Math.sign(hip[0]) * 1.2, mid[1] + 0.4, mid[2] + 0.5, 1.5],
    ],
    PAL.AZURE_BRIGHT
  );
}

function drawWyvernLegLower(draw, knee, ankle) {
  draw.rod(
    [
      [knee[0], knee[1] + 0.6, knee[2], 2.6],
      [(knee[0] + ankle[0]) * 0.5, (knee[1] + ankle[1]) * 0.5, (knee[2] + ankle[2]) * 0.5 - 1.4, 2.1],
      [ankle[0], ankle[1] + 0.4, ankle[2], 1.9],
    ],
    PAL.AZURE_MID
  );
  // Golden shin spur
  draw.point(Math.round(knee[0]), Math.round(knee[1] - 2), Math.round(knee[2] - 2), PAL.SPAR_GOLD);
}

function drawWyvernTalon(draw, ankle, side) {
  // Ankle at y = 4; 3 forward hooked obsidian talons + 1 rear dewclaw strictly flush at y = 0.
  const ax = ankle[0];
  const az = ankle[2];
  draw.rod(
    [
      [ax, 4.0, az, 1.9],
      [ax, 1.6, az + 1.2, 2.0],
    ],
    PAL.AZURE_DARK
  );
  // 3 forward splayed talons touching y = 0
  for (const [tx, tz] of [[-2.4 * side, 4.2], [0.0, 5.4], [2.4 * side, 4.2]]) {
    draw.rod(
      [
        [ax + tx * 0.35, 1.6, az + tz * 0.35, 1.0],
        [ax + tx * 0.80, 1.0, az + tz * 0.80, 0.78],
        [ax + tx * 1.12, 0.4, az + tz * 1.10, 0.52],
      ],
      PAL.AZURE_MID
    );
    draw.point(Math.round(ax + tx * 1.18), 0, Math.round(az + tz * 1.18), PAL.CLAW_OBSIDIAN);
    draw.point(Math.round(ax + tx * 1.25), 0, Math.round(az + tz * 1.28), PAL.CLAW_OBSIDIAN);
  }
  // Rear stabilizing dewclaw touching y = 0
  draw.rod(
    [
      [ax, 1.6, az - 0.6, 0.9],
      [ax, 0.5, az - 3.0, 0.55],
    ],
    PAL.CLAW_OBSIDIAN
  );
  draw.point(Math.round(ax), 0, Math.round(az - 3.4), PAL.CLAW_OBSIDIAN);
  // Solid grounded sole pad at y = 0..1 for LOD0 & LOD1 stability
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 3; dz++) {
      draw.point(Math.round(ax + dx), 0, Math.round(az + dz), PAL.CLAW_OBSIDIAN);
      draw.point(Math.round(ax + dx), 1, Math.round(az + dz), PAL.AZURE_DARK);
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 33.8, 40];
  const mouth = oralSculpt(WYVERN_PROFILE, {
    hinge,
    lip: (z) => 34.4 - Math.max(0, z - 40) * 0.10,
    tip: 51.5,
    baleen: false,
    skin: shadeAzureWyvern,
    gum: PAL.GUM,
    palate: PAL.PALATE,
    tongue: PAL.TONGUE,
  });

  const plugS1 = loftSocketPlug(WYVERN_PROFILE, 0, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(WYVERN_PROFILE, 12, -1, 0.34, 3);
  const plugNeck = loftSocketPlug(WYVERN_PROFILE, 24, -1, 0.38, 3);
  const plugHead = loftSocketPlug(WYVERN_PROFILE, 37, -1, 0.40, 3);
  const plugT0 = loftSocketPlug(WYVERN_PROFILE, -11, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(WYVERN_PROFILE, -23, 1, 0.38, 3);
  const plugT2 = loftSocketPlug(WYVERN_PROFILE, -35, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(WYVERN_PROFILE, -46, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: { ...mouth.meta, back: 44, tip: 51 },
    limits: WYVERN_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  _i6w12WrapRigMaterials(model, 'scale', (() => {
  const _palEntries = [
      [0x172554, 'scale'], [0x1e3a8a, 'scale'], [0x1d4ed8, 'scale'], [0x2563eb, 'scale'],
      [0xe0f2fe, 'scale'], [0x93c5fd, 'scale'], [0x0284c7, 'scale'], [0x38bdf8, 'scale'],
      [0x7dd3fc, 'emissive_rune'], [0xf0f9ff, 'emissive_rune'], [0xfef08a, 'emissive_rune'],
      [0xf59e0b, 'plaster'], [0xfacc15, 'plaster'], [0x0f172a, 'plaster'], [0xf8fafc, 'plaster'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (/head|jaw/.test(bName)) {
        if (rgb === 0x38bdf8) return 'skin_living';
        if (rgb === 0xf8fafc || rgb === 0xf59e0b || rgb === 0xfacc15) return 'plaster';
      }
      if (/talon|foot|claw/.test(bName) && (rgb === 0x0f172a || rgb === 0xf59e0b || rgb === 0xfacc15)) {
        return 'plaster';
      }
      if (rgb === 0xf0f9ff || rgb === 0x7dd3fc || rgb === 0xfef08a) return 'emissive_rune';
      if (rgb === 0xf59e0b || rgb === 0xfacc15 || rgb === 0x0f172a || rgb === 0xf8fafc) return 'plaster';
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const part = sculptor(model);

  // --- WYVERN SPINE & NECK (spine_0 -> spine_1 -> spine_2 -> neck) ---
  part('spine_0', 'root', [0, 20.4, -5], [-10, 12, -14], [10, 31, 6], (draw) => {
    draw.loft(WYVERN_PROFILE, -11, 0, shadeAzureWyvern);
    const [cy0, rx0, ry0] = WYVERN_PROFILE(0);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zc = 0 + dz;
      draw.loft(() => [cy0, Math.max(1, rx0 * sc), Math.max(1, ry0 * sc)], zc, zc, shadeAzureWyvern);
    }
    drawThunderDorsalSpines(draw, -10, -1, 3, 1.0);
  });

  part('spine_1', 'spine_0', [0, 22.0, 0], [-11, 13, -4], [11, 35, 18], (draw) => {
    plugS1.draw(draw.loft, PAL.AZURE_ABYSS);
    draw.loft(WYVERN_PROFILE, 0, 12, shadeAzureWyvern);
    const [cy1, rx1, ry1] = WYVERN_PROFILE(12);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zc = 12 + dz;
      draw.loft(() => [cy1, Math.max(1, rx1 * sc), Math.max(1, ry1 * sc)], zc, zc, shadeAzureWyvern);
    }
    drawThunderDorsalSpines(draw, 1, 11, 3, 1.15);
  });

  part('spine_2', 'spine_1', [0, 24.4, 12], [-11, 15, 8], [11, 37, 28], (draw) => {
    plugS2.draw(draw.loft, PAL.AZURE_ABYSS);
    draw.loft(WYVERN_PROFILE, 12, 24, shadeAzureWyvern);
    drawThunderDorsalSpines(draw, 13, 23, 3, 1.25);
  });

  part('neck', 'spine_2', [0, 27.6, 24], [-8, 21, 20], [8, 43, 40], (draw) => {
    plugNeck.draw(draw.loft, PAL.AZURE_ABYSS);
    draw.loft(WYVERN_PROFILE, 24, 37, shadeAzureWyvern);
    drawThunderDorsalSpines(draw, 25, 36, 3, 1.0);
  });

  // --- HORNED STORM-WYVERN SKULL & ORAL SCULPT (head, jaw) ---
  sculptMatBone(model, 'head', 'neck', [0, 35.0, 37], [-10, 28, 33], [10, 48, 54], (draw) => {
    plugHead.draw(draw.loft, PAL.AZURE_ABYSS);
    draw.loft(WYVERN_PROFILE, 37, 52, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeAzureWyvern(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition(draw, true);
    // Interior-only sealed vertical throat bulkhead at z = 40 wrapped in abyssal wyvern scales
    const oralThroat = mouth.meta?.throat ?? PAL.PALATE;
    const oralPalate = mouth.meta?.palate ?? PAL.PALATE;
    for (let x = -2; x <= 2; x++) {
      for (let y = 31; y <= 35; y++) draw.point(x, y, 40, oralThroat);
      draw.point(x, 30, 40, PAL.AZURE_ABYSS);
    }
    for (let y = 31; y <= 35; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 40, PAL.AZURE_ABYSS);
    }
    for (let z = 46; z <= 48; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const arch = ax <= 1 ? 36 : 34;
        for (let y = 31; y < arch; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, arch, z, oralPalate);
          draw.point(0, arch + 1, z, PAL.AZURE_DARK);
        } else {
          for (let y = arch; y <= 36; y++) draw.point(x, y, z, PAL.AZURE_DARK);
          draw.point(x, 37, z, PAL.AZURE_DARK);
        }
      }
    }
    for (let z = 46; z <= 51; z++) draw.clear(0, 34, z);
    // Swept golden storm-horns & nasal thunder crest
    draw.rod(
      [
        [0, 39.2, 41.0, 1.4],
        [0, 38.2, 47.0, 1.1],
        [0, 36.2, 51.0, 0.75],
      ],
      PAL.AZURE_ABYSS
    );
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 3.4, 38.8, 40.0, 1.5],
          [side * 5.8, 42.2, 35.5, 1.05],
          [side * 7.8, 45.4, 30.8, 0.60],
        ],
        PAL.SPAR_AMBER
      );
      draw.point(Math.round(side * 8.0), 46, 30, PAL.LIGHTNING_GLOW);
      // Option B micro-recessed luminous storm-gold wyvern eyes
      for (let ey = 36; ey <= 39; ey++) {
        for (let ez = 43; ez <= 46; ez++) {
          draw.clear(side * 5, ey, ez);
          draw.clear(side * 4, ey, ez);
        }
      }
      for (let ey = 36; ey <= 37; ey++) {
        for (let ez = 43; ez <= 46; ez++) {
          draw.point(side * 3, ey, ez, 0x0f172a);
          const isPupil = ez === 45;
          const isGlint = ey === 37 && ez === 44;
          const col = isGlint ? PAL.LIGHTNING_GLOW : isPupil ? 0x09090b : PAL.SPAR_GOLD;
          draw.point(side * 4, ey, ez, col, 'eye_luminous');
        }
      }
      for (let ez = 43; ez <= 46; ez++) {
        draw.point(side * 4, 38, ez, 0x1e3a8a, 'eyelid_skin');
        draw.point(side * 5, 38, ez, 0x1e3a8a, 'eyelid_skin');
        draw.point(side * 4, 39, ez, 0x1e3a8a, 'eyelid_skin');
        draw.point(side * 5, 39, ez, 0x1e3a8a, 'eyelid_skin');
      }
    }
  });

  sculptMatBone(model, 'jaw', 'head', hinge, [-6, 28, 39], [6, 36, 53], (draw) => {
    draw.loft(WYVERN_PROFILE, 40, 52, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeAzureWyvern(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition(draw, false);
    const oralTongue = mouth.meta?.tongue ?? PAL.TONGUE;
    for (let z = 46; z <= 48; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = ax <= 1 ? 31 : 33;
        for (let y = floorY + 1; y <= 36; y++) draw.clear(x, y, z);
        draw.point(x, 30, z, PAL.AZURE_ABYSS);
        if (ax === 0) {
          draw.point(0, floorY, z, oralTongue);
        } else {
          for (let y = 31; y <= floorY; y++) draw.point(x, y, z, PAL.AZURE_DARK);
        }
      }
    }
    draw.point(0, 31, 49, PAL.AZURE_ABYSS);
  });

  // --- 4-SEGMENT ARTICULATED FOLDING WYVERN WINGS (wing_{L,R}_{shoulder,inner,wrist,tip}) ---
  for (const w of [
    { suffix: 'L', side: 1 },
    { suffix: 'R', side: -1 },
  ]) {
    const s = w.side;
    const x0 = s * 8;
    const x1 = s * 18;
    const x2 = s * 30;
    const x3 = s * 42;
    const x4 = s * 50;

    part(
      `wing_${w.suffix}_shoulder`,
      'spine_2',
      [x0, 26.5, 18.0],
      [Math.min(x0, x1) - 6, 15, 0],
      [Math.max(x0, x1) + 6, 35, 24],
      (draw) => {
        drawWingSegmentMembrane(draw, x0, x1, 26.5, 29.0, 18.0, 20.5, 13.0, 16.5, s, true);
      }
    );

    part(
      `wing_${w.suffix}_inner`,
      `wing_${w.suffix}_shoulder`,
      [x1, 29.0, 20.5],
      [Math.min(x1, x2) - 6, 17, -2],
      [Math.max(x1, x2) + 6, 38, 26],
      (draw) => {
        drawWingSegmentMembrane(draw, x1, x2, 29.0, 32.0, 20.5, 22.0, 16.5, 18.5, s, true);
      }
    );

    part(
      `wing_${w.suffix}_wrist`,
      `wing_${w.suffix}_inner`,
      [x2, 32.0, 22.0],
      [Math.min(x2, x3) - 6, 17, -2],
      [Math.max(x2, x3) + 6, 40, 29],
      (draw) => {
        drawWingSegmentMembrane(draw, x2, x3, 32.0, 33.4, 22.0, 19.5, 18.5, 14.5, s, true);
        // Hooked golden wyvern wing-thumb claw at the wrist apex
        draw.rod(
          [
            [x2, 32.5, 22.5, 1.3],
            [x2 + s * 1.4, 34.4, 25.5, 0.85],
            [x2 + s * 2.0, 33.6, 27.6, 0.45],
          ],
          PAL.SPAR_GOLD
        );
        draw.point(Math.round(x2 + s * 2.0), 34, 28, PAL.LIGHTNING_GLOW);
      }
    );

    part(
      `wing_${w.suffix}_tip`,
      `wing_${w.suffix}_wrist`,
      [x3, 33.4, 19.5],
      [Math.min(x3, x4) - 6, 17, 0],
      [Math.max(x3, x4) + 6, 39, 24],
      (draw) => {
        drawWingSegmentMembrane(draw, x3, x4, 33.4, 32.2, 19.5, 13.5, 14.5, 5.5, s, true);
        // Charged blue-white lightning pinion tip
        draw.point(Math.round(x4 + s * 1.0), 32, 13, PAL.VEIN_WHITE);
      }
    );
  }

  // --- BIPEDAL HOOKED-TALON WYVERN HINDLIMBS (leg_{L,R}_{upper,lower}, talon_{L,R}) ---
  for (const leg of [
    { suffix: 'L', side: 1 },
    { suffix: 'R', side: -1 },
  ]) {
    const s = leg.side;
    const hip = [s * 7.6, 19.0, -2.0];
    const knee = [s * 9.8, 11.4, -5.2];
    const ankle = [s * 9.6, 4.0, -1.2];
    const xMin = Math.floor(Math.min(hip[0], knee[0], ankle[0]) - 5);
    const xMax = Math.ceil(Math.max(hip[0], knee[0], ankle[0]) + 5);

    part(`leg_${leg.suffix}_upper`, 'spine_0', hip, [xMin, 7, -10], [xMax, 24, 5], (draw) => {
      drawWyvernLegUpper(draw, hip, knee);
    });
    part(`leg_${leg.suffix}_lower`, `leg_${leg.suffix}_upper`, knee, [xMin, 2, -10], [xMax, 15, 4], (draw) => {
      drawWyvernLegLower(draw, knee, ankle);
    });
    part(`talon_${leg.suffix}`, `leg_${leg.suffix}_lower`, ankle, [xMin, 0, -7], [xMax, 7, 8], (draw) => {
      drawWyvernTalon(draw, ankle, s);
    });
  }

  // --- FOUR-SEGMENT FLEXIBLE THUNDER-FORK TAIL (tail_0..tail_3) ---
  const tailSegments = [
    { name: 'tail_0', parent: 'spine_0', pivot: [0, 19.4, -11], z0: -23, z1: -11, plug: plugT0, scale: 0.95 },
    { name: 'tail_1', parent: 'tail_0', pivot: [0, 18.2, -23], z0: -35, z1: -23, plug: plugT1, scale: 0.80 },
    { name: 'tail_2', parent: 'tail_1', pivot: [0, 17.0, -35], z0: -46, z1: -35, plug: plugT2, scale: 0.65 },
    { name: 'tail_3', parent: 'tail_2', pivot: [0, 15.8, -46], z0: -56, z1: -46, plug: plugT3, scale: 0.50 },
  ];

  for (const seg of tailSegments) {
    part(seg.name, seg.parent, seg.pivot, [-9, 10, seg.z0 - 7], [9, 27, seg.z1 + 4], (draw) => {
      seg.plug.draw(draw.loft, PAL.AZURE_ABYSS);
      draw.loft(WYVERN_PROFILE, seg.z0, seg.z1, shadeAzureWyvern);
      drawThunderDorsalSpines(draw, seg.z0 + 2, seg.z1 - 1, 3, seg.scale);
      if (seg.name === 'tail_3') {
        // Forked golden-cyan lightning capacitor tail blade
        for (const side of [-1, 1]) {
          draw.rod(
            [
              [0, 15.0, -54, 1.3],
              [side * 3.4, 15.8, -58, 1.0],
              [side * 5.2, 16.4, -62, 0.55],
            ],
            PAL.SPAR_GOLD
          );
          draw.point(Math.round(side * 5.4), 17, -62, PAL.VEIN_WHITE);
        }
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

function _w7b_orig_build(opts = {}) {
  return buildVisual(opts);
}

export class StormAzurewyvernAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '雷暴苍翼龙',
      nameEn: 'Stormwing Azure Wyvern',
      lore: '常年穿行雷暴云海的高阶飞龙亚种，双翼翼膜布满蓝白导电脉络，趁其落地引雷充能时冰刃斩翼可破蓄电膜。',
      ecosystemBiome: 'thunderhead_sky_crags',
      threatTier: 'SS',
      rigCategory: 'biped',
      sizeTier: 'colossal_megafauna',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'carnivore',
      trophicTier: 5,
      circadianHabit: 'diurnal',
      weaknessTag: 'ice_slashing',
      rarityTier: 5,
      climateTags: ['alpine', 'storm_sky'],
      tags: ['monster', 'subspecies', 'endgame', 'storm_azurewyvern', 'thunder_wyvern'],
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

    return _w7bAttachContracts(buildVisual(opts));

  }
}

function _w7b_orig_createInstance() {
  return new StormAzurewyvernAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '雷暴苍翼龙',
  nameEn: 'Stormwing Azure Wyvern',
  domain: 'monsters',
  ecosystemBiome: 'thunderhead_sky_crags',
  threatTier: 'SS',
  rigCategory: 'biped',
  sizeTier: 'colossal_megafauna',
  voxelSizeMeters: VOXEL_SIZE_M,
  availableActions,
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  createInstance,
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
