/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_umbral_scythe_spider.js
 * S5 Phase 2 (Wave P2F51 / Seat neon02) standalone V3.2 deepwell secret-floor arachnid module:
 * `c9_dws_mon_umbral_scythe_spider` (pack_c9_deepwell_secret_floors_and_bosses).
 *
 * Umbral Web-Spinning Scythe Arachnid (large_beast subterranean ambush spider) V3.2 sculpt:
 * - Low-slung flattened black-violet cephalothorax (`pelvis`, `torso`) and broad flattened
 *   patterned abdomen (`abdomen_0`, `abdomen_1`) with plum-violet silk-gland belly, glowing
 *   umbral-violet chevron runes, and triple web-spinning spinneret cones.
 * - Armored spider head (`head`) featuring a cluster of 6 luminous violet-white eyes and
 *   venomous upper/lower chelicerae fangs (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Pair of evolved inward-curved bone-scythe raptorial forelimbs (`arm_{L,R}_upper`,
 *   `scythe_{L,R}`) with pale bone-silver curved blades and glowing violet venom edges.
 * - Full 8-legged high-arched arachnid walking array (4 primary `motionFit` legs `FL/FR/BL/BR`
 *   plus 2 pairs of mid-thorax spider legs `M1L/M1R`, `M2L/M2R`), all tarsal tips grounded flush at `y = 0`.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD (`LOD0` / `LOD1`),
 *   and dynamic bone-scythe slash + arachnid scuttle animation overlay.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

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
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#c88cff",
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
        0.0936,
        0.252
      ],
      "max": [
        -0.036,
        0.2016,
        0.324
      ]
    },
    "center": [
      -0.108,
      0.1476,
      0.288
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.036,
    "pupilShape": "Compound",
    "irisHex": "#c88cff",
    "eyelidHex": "#1b1528",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#c88cff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.036,
        0.0936,
        0.252
      ],
      "max": [
        0.18,
        0.2016,
        0.324
      ]
    },
    "center": [
      0.108,
      0.1476,
      0.288
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.036,
    "pupilShape": "Compound",
    "irisHex": "#c88cff",
    "eyelidHex": "#1b1528",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#c88cff",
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


export const ITEM_ID = 'c9_dws_mon_umbral_scythe_spider';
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
  'attack_pounce',
  'attack_charge',
  'spider_web_drop',
  'spider_threat_rear',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.72,
  moodTint: Object.freeze([0.75, 0.52, 0.99]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw, defaultMat = 'scale') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
    const point = (x, y, z, color, mat = defaultMat) => g.set(x - a, y - b, z - c, color, resolveMat(mat));
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color, mat = defaultMat) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, material: resolveMat(mat), stepsPerSeg: 44 }
    );
    function loft(profile, start, end, shade, mat = defaultMat) {
      const m = resolveMat(mat);
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color, m);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, g });
  });
}

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.144, 0.0576, 0.216], max: [0, 0.1296, 0.288] }, center: [-0.072, 0.0936, 0.252], facing: [0, 0, 1], voxelSize: 0.036, pupilShape: 'Compound', irisHex: '#c084fc', eyelidHex: '#1b1528', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.036, 0.0576, 0.216], max: [0.18, 0.1296, 0.288] }, center: [0.108, 0.0936, 0.252], facing: [0, 0, 1], voxelSize: 0.036, pupilShape: 'Compound', irisHex: '#c084fc', eyelidHex: '#1b1528', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'prowl',
  strideHz: 1.85,
  tailLag: 0.56,
  sway: 0.12,
  lateral: 0.036,
  counter: 0.09,
  crestLag: 0.36,
  breathHz: 0.48,
  breath: 0.011,
  curiosity: 0.22,
  jawOpen: 0.62,
  windup: 0.32,
  strike: 0.14,
  recovery: 0.38,
  availableActions,
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['web_weave', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// High-arched arachnid tarsal tips: ankle pivots at y = 4 voxels, tips strictly flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower', 'paw_L1']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower', 'paw_R1']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower', 'paw_L3']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower', 'paw_R3']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const SPIDER_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.12, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.20 }),
  torso: jointLimits('torso', false, { rx: [-0.14, 0.16], ry: [-0.20, 0.20], rz: [-0.12, 0.12], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.24, 0.24], ry: [-0.30, 0.30], rz: [-0.16, 0.16], bend: 0.32 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.64], ry: [-0.06, 0.06], rz: [-0.04, 0.04], bend: 0.64 }),
  abdomen_0: jointLimits('abdomen_0', false, { rx: [-0.22, 0.26], ry: [-0.24, 0.24], rz: [-0.16, 0.16], bend: 0.28 }),
  abdomen_1: jointLimits('abdomen_1', false, { rx: [-0.26, 0.28], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.32 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.72, 0.64], ry: [-0.56, 0.56], rz: [-0.42, 0.46], bend: 0.78 }),
  scythe_L: jointLimits('scythe_L', false, { rx: [-0.62, 0.54], ry: [-0.52, 0.52], rz: [-0.36, 0.36], bend: 0.68 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.72, 0.64], ry: [-0.56, 0.56], rz: [-0.46, 0.42], bend: 0.78 }),
  scythe_R: jointLimits('scythe_R', false, { rx: [-0.62, 0.54], ry: [-0.52, 0.52], rz: [-0.36, 0.36], bend: 0.68 }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.60, 0.60], ry: [-0.40, 0.40], rz: [-0.42, 0.46], bend: 0.66 }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.70 }),
  paw_L1: jointLimits('paw_L1', false, { rx: [-0.44, 0.44], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.48 }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.60, 0.60], ry: [-0.40, 0.40], rz: [-0.46, 0.42], bend: 0.66 }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.70 }),
  paw_R1: jointLimits('paw_R1', false, { rx: [-0.44, 0.44], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.48 }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.60, 0.60], ry: [-0.40, 0.40], rz: [-0.42, 0.46], bend: 0.66 }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.70 }),
  paw_L3: jointLimits('paw_L3', false, { rx: [-0.44, 0.44], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.48 }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.60, 0.60], ry: [-0.40, 0.40], rz: [-0.46, 0.42], bend: 0.66 }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.70 }),
  paw_R3: jointLimits('paw_R3', false, { rx: [-0.44, 0.44], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.48 }),
  leg_M1L: jointLimits('leg_M1L', false, { rx: [-0.34, 0.34], ry: [-0.34, 0.34], rz: [-0.30, 0.36], bend: 0.40 }),
  leg_M1R: jointLimits('leg_M1R', false, { rx: [-0.34, 0.34], ry: [-0.34, 0.34], rz: [-0.36, 0.30], bend: 0.40 }),
  leg_M2L: jointLimits('leg_M2L', false, { rx: [-0.34, 0.34], ry: [-0.34, 0.34], rz: [-0.30, 0.36], bend: 0.40 }),
  leg_M2R: jointLimits('leg_M2R', false, { rx: [-0.34, 0.34], ry: [-0.34, 0.34], rz: [-0.36, 0.30], bend: 0.40 }),
});

// MPAL_SHADOW_SPIDER exact palette from secretMonsterAndRelicSpecs.js.
const PAL = Object.freeze({
  UMBRAL_ABYSS: 0x1c1b24,
  UMBRAL_DARK: 0x2b2938,
  UMBRAL_MID: 0x3c394f,
  UMBRAL_LIGHT: 0x504c69,
  PLUM_DARK: 0x452d3d,
  PLUM_MID: 0x613f56,
  PLUM_LIGHT: 0x7d526e,
  BONE_SILVER: 0x9fa8ba,
  VIOLET_GLOW: 0x9d6eff,
  VIOLET_PALE: 0xd4b8ff,
  BONE_WHITE: 0xf2f5fa,
  GUM: 0x452d3d,
  PALATE: 0x1c1b24,
  TONGUE: 0x9d6eff,
});

// Low-slung flattened spider silhouette: broad flat abdomen (z = -34..-4) -> narrow waist -> flat cephalothorax & chelicerae (z = 4..26).
const SPIDER_PROFILE = axialProfile([
  [-34, 12.6, 3.0, 2.2],
  [-28, 13.0, 9.5, 4.4],
  [-19, 13.2, 13.6, 5.4],
  [-10, 12.8, 11.4, 4.8],
  [-4, 12.0, 5.2, 3.4],
  [2, 11.8, 4.8, 3.4],
  [8, 12.0, 9.2, 4.6],
  [14, 11.8, 9.4, 4.6],
  [19, 11.4, 7.2, 4.0],
  [23, 10.8, 4.6, 3.2],
  [26, 10.4, 2.2, 2.0],
]);

function shadeUmbralSpider(x, y, z) {
  const [cy, rx, ry] = SPIDER_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  // Plum-violet silk-gland underside on abdomen
  if (z < -4 && ny < -0.38) {
    return Math.floor(z) % 3 === 0 ? PAL.PLUM_LIGHT : PAL.PLUM_MID;
  }
  // Glowing umbral-violet chevron runes along the flat dorsal abdomen
  if (z < -6 && z > -30 && ny > 0.58) {
    const chev = Math.abs(Math.abs(x) * 0.85 + ((z + 18) % 7) - 3.5);
    if (chev < 1.1 && nx < 0.72) {
      return nx < 0.25 ? PAL.VIOLET_PALE : PAL.VIOLET_GLOW;
    }
    if (nx < 0.30 && Math.abs(z + 18) < 2.2) {
      return PAL.VIOLET_PALE;
    }
  }
  if (ny > 0.55) {
    return Math.floor(z + x) % 4 === 0 ? PAL.UMBRAL_LIGHT : PAL.UMBRAL_MID;
  }
  if (ny < -0.30) {
    return PAL.PLUM_DARK;
  }
  return Math.floor(z) % 2 === 0 ? PAL.UMBRAL_DARK : PAL.UMBRAL_ABYSS;
}

function drawScytheArmUpper(draw, shoulder, elbow, side) {
  __w16cSweep(draw.point, 
    [
      [shoulder[0], shoulder[1], shoulder[2], 2.6],
      [(shoulder[0] + elbow[0]) * 0.5 + side * 1.4, (shoulder[1] + elbow[1]) * 0.5 + 1.6, (shoulder[2] + elbow[2]) * 0.5, 2.3],
      [elbow[0], elbow[1], elbow[2], 2.2],
    ],
    PAL.UMBRAL_MID
  );
  // Plum-violet raptorial elbow spur
  draw.point(Math.round(elbow[0] + side * 1.6), Math.round(elbow[1] + 1.4), Math.round(elbow[2]), PAL.VIOLET_GLOW, 'scale');
}

function drawInwardBoneScythe(draw, elbow, side) {
  // Evolved inward-curved bone-ivory scythe blade sweeping forward & hooking sharply inward
  const ex = elbow[0];
  const ey = elbow[1];
  const ez = elbow[2];
  // Armored dark forearm haft
  __w16cSweep(draw.point, 
    [
      [ex, ey, ez, 2.2],
      [ex + side * 1.8, ey - 1.2, ez + 5.0, 2.0],
      [ex + side * 1.0, ey - 2.6, ez + 10.5, 1.8],
    ],
    PAL.UMBRAL_DARK,
    'scale'
  );
  // Razor-sharp inward-curving bone scythe blade (outer bone spine + glowing violet inner cutting edge)
  const bladePts = [
    [ex + side * 1.0, ey - 2.6, ez + 10.5, 1.7],
    [ex - side * 1.2, ey - 3.6, ez + 16.5, 1.45],
    [ex - side * 5.8, ey - 4.4, ez + 20.8, 1.1],
    [ex - side * 10.8, ey - 4.8, ez + 21.6, 0.72],
    [ex - side * 13.6, ey - 5.0, ez + 19.6, 0.45],
  ];
  __w16cSweep(draw.point, bladePts, (x, y, z) => ({ color: z > ez + 18.0 ? PAL.BONE_WHITE : PAL.BONE_SILVER, mat: 'scale' }));
  // Inner serrated glowing violet-white cutting edge
  __w16cSweep(draw.point, 
    [
      [ex - side * 0.2, ey - 3.2, ez + 12.2, 0.85],
      [ex - side * 4.5, ey - 4.0, ez + 17.8, 0.75],
      [ex - side * 9.5, ey - 4.5, ez + 19.2, 0.55],
    ],
    PAL.VIOLET_GLOW,
    'emissive_rune'
  );
  draw.point(Math.round(ex - side * 14.0), Math.round(ey - 5.0), Math.round(ez + 19.2), PAL.BONE_WHITE, 'scale');
}

function drawSpiderLegUpper(draw, hip, knee) {
  __w16cSweep(draw.point, 
    [
      [hip[0], hip[1], hip[2], 2.0],
      [(hip[0] + knee[0]) * 0.5, (hip[1] + knee[1]) * 0.5 + 1.5, (hip[2] + knee[2]) * 0.5, 1.7],
      [knee[0], knee[1], knee[2], 1.5],
    ],
    PAL.UMBRAL_DARK,
    'scale'
  );
  draw.point(Math.round(knee[0]), Math.round(knee[1] + 1.4), Math.round(knee[2]), PAL.VIOLET_GLOW, 'scale');
}

function drawSpiderLegLower(draw, knee, ankle) {
  __w16cSweep(draw.point, 
    [
      [knee[0], knee[1], knee[2], 1.45],
      [(knee[0] + ankle[0]) * 0.5, (knee[1] + ankle[1]) * 0.5, (knee[2] + ankle[2]) * 0.5, 1.2],
      [ankle[0], ankle[1], ankle[2], 1.0],
    ],
    PAL.UMBRAL_MID
  );
}

function drawSpiderTarsus(draw, ankle, side) {
  const ax = ankle[0];
  const az = ankle[2];
  __w16cSweep(draw.point, 
    [
      [ax, 4.0, az, 0.95],
      [ax + side * 1.2, 2.0, az, 0.78],
      [ax + side * 2.0, 0.5, az, 0.55],
    ],
    PAL.UMBRAL_ABYSS
  );
  draw.point(Math.round(ax + side * 2.1), 0, Math.round(az), PAL.BONE_SILVER);
}

function drawMidSpiderLeg(draw, hip, knee, foot, side) {
  drawSpiderLegUpper(draw, hip, knee);
  drawSpiderLegLower(draw, knee, [foot[0] - side * 1.8, 4.0, foot[2]]);
  drawSpiderTarsus(draw, [foot[0] - side * 1.8, 4.0, foot[2]], side);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 10.2, 19];
  const mouth = oralSculpt(SPIDER_PROFILE, {
    hinge,
    lip: (z) => 10.5 - Math.max(0, z - 19) * 0.08,
    tip: 25.5,
    baleen: false,
    skin: shadeUmbralSpider,
    gum: PAL.GUM,
    palate: PAL.PALATE,
    tongue: PAL.TONGUE,
  });

  const plugTorso = loftSocketPlug(SPIDER_PROFILE, 4, -1, 0.34, 3);
  const plugHead = loftSocketPlug(SPIDER_PROFILE, 18, -1, 0.36, 3);
  const plugAbd0 = loftSocketPlug(SPIDER_PROFILE, -4, 1, 0.36, 3);
  const plugAbd1 = loftSocketPlug(SPIDER_PROFILE, -19, 1, 0.36, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 20, tip: 26 },
    limits: SPIDER_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return model.bone(name, parent, pivot);
      return model.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'scale',
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // --- PEDICEL WAIST & FLATTENED CEPHALOTHORAX (pelvis -> torso) ---
  part('pelvis', 'root', [0, 12.0, -1], [-8, 7, -7], [8, 17, 7], (draw) => {
    draw.loft(SPIDER_PROFILE, -4, 4, shadeUmbralSpider, { capStart: true, capEnd: true });
    for (const [zBase, zDir] of [[-4, -1], [4, 1]]) {
      for (const [dz, rx, ry] of [[1, 3, 2], [2, 2, 1], [3, 1, 1]]) {
        const z = zBase + zDir * dz;
        for (let y = 12 - ry; y <= 12 + ry; y++) {
          for (let x = -rx; x <= rx; x++) {
            const nx = rx > 0 ? x / (rx + 0.35) : 0;
            const ny = ry > 0 ? (y - 12) / (ry + 0.35) : 0;
            if (nx * nx + ny * ny <= 1.0) {
              draw.point(x, y, z, PAL.UMBRAL_ABYSS);
            }
          }
        }
      }
    }
  });

  part('torso', 'pelvis', [0, 12, 4], [-32, 0, -6], [32, 24, 21], (draw) => {
    plugTorso.draw(draw.loft, PAL.UMBRAL_ABYSS);
    draw.loft(SPIDER_PROFILE, 4, 18, shadeUmbralSpider);
    // Low dorsal chitin ridge & violet-glowing carapace seams
    __w16cSweep(draw.point, 
      [
        [0, 16.4, 7.0, 1.3],
        [0, 16.6, 13.0, 1.2],
        [0, 15.8, 17.5, 0.9],
      ],
      PAL.UMBRAL_LIGHT
    );
    for (const side of [-1, 1]) {
      draw.point(side * 5, 16, 11, PAL.VIOLET_GLOW);
      draw.point(side * 6, 15, 15, PAL.VIOLET_GLOW);
    }
    // Fold mid-thorax spider legs directly onto torso (keeps 8-legged silhouette within 24 draw-call budget)
    const midLegs = [
      { side: 1, hip: [9.0, 11.6, 10.5], knee: [21.0, 21.0, 10.0], foot: [28.4, 1, 9.5] },
      { side: -1, hip: [-9.0, 11.6, 10.5], knee: [-21.0, 21.0, 10.0], foot: [-28.4, 1, 9.5] },
      { side: 1, hip: [8.4, 11.5, 7.8], knee: [20.4, 20.4, 1.8], foot: [27.6, 1, -2.0] },
      { side: -1, hip: [-8.4, 11.5, 7.8], knee: [-20.4, 20.4, 1.8], foot: [-27.6, 1, -2.0] },
    ];
    for (const ml of midLegs) {
      drawMidSpiderLeg(draw, ml.hip, ml.knee, ml.foot, ml.side);
    }
  });

  // --- CLUSTERED LUMINOUS EYES & VENOMOUS CHELICERAE (head, jaw) ---
  sculptHeadWithMat(semRig, 'head', 'torso', [0, 11.4, 18], [-9, 6, 15], [9, 18, 28], (draw) => {
    plugHead.draw(draw.loft, PAL.UMBRAL_ABYSS);
    draw.loft(SPIDER_PROFILE, 18, 26, mouth.upper);
    mouth.dentition(draw, true);
    // Vaulted palate roof & sealed throat bulkhead
    for (let z = 20; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const vault = ax === 0 ? 3 : ax === 1 ? 2 : 0;
        const yRoof = 11 + vault;
        for (let y = 6; y < yRoof; y++) draw.clear(x, y, z);
        draw.point(x, yRoof, z, ax <= 1 ? PAL.PALATE : PAL.GUM);
      }
    }
    for (let z = 17; z <= 20; z++) {
      for (let y = 7; y <= 14; y++) {
        for (let x = -4; x <= 4; x++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    // Seal dorsal cephalothorax dome continuously from torso seam (z=18) to front brow (z=24)
    for (let z = 18; z <= 24; z++) {
      const t = (z - 18) / 6;
      const rx = Math.round(6.5 - t * 1.5);
      for (let x = -rx; x <= rx; x++) {
        const nx = rx > 0 ? x / (rx + 0.4) : 0;
        const yTop = Math.round(15.6 - nx * nx * 1.4);
        for (let y = 13; y <= yTop; y++) {
          draw.point(x, y, z, y === yTop ? PAL.UMBRAL_MID : PAL.UMBRAL_DARK);
        }
      }
    }
    // Option B micro-recessed cluster of glowing umbral-violet spider eyes across the front brow
    for (const s of [-1, 1]) {
      for (let ex = 1; ex <= 4; ex++) {
        for (let ey = 13; ey <= 16; ey++) {
          draw.clear(s * ex, ey, 26);
          draw.clear(s * ex, ey, 25);
          draw.point(s * ex, ey, 23, 0x0b0814);
        }
      }
      // Wave-16C: TRUE 8 glossy obsidian arachnid ocelli across prosoma front arc (ZERO mask/bars)
      for (let ex = 1; ex <= 6; ex++) {
        draw.point(s * ex, 16, 24, PAL.UMBRAL_ABYSS, 'eyelid_skin');
        draw.point(s * ex, 16, 25, PAL.UMBRAL_ABYSS, 'eyelid_skin');
        draw.point(s * ex, 15, 24, PAL.UMBRAL_ABYSS);
        draw.point(s * ex, 14, 24, PAL.UMBRAL_ABYSS);
        draw.point(s * ex, 13, 24, PAL.UMBRAL_ABYSS);
      }
      const ocelliSpec = [
        { x: 2, y: 14, z: 25, r: 0.9, glint: PAL.VIOLET_GLOW },   // AME
        { x: 4, y: 14, z: 25, r: 0.75, glint: PAL.VIOLET_GLOW },  // ALE
        { x: 3, y: 16, z: 24, r: 0.75, glint: 0x6a4499 },         // PME
        { x: 5, y: 15, z: 23, r: 0.7, glint: 0x5c3a88 },          // PLE
      ];
      for (const oc of ocelliSpec) {
        draw.point(s * oc.x, oc.y, oc.z, 0x09070f, 'eye_cornea');
        draw.point(s * oc.x, oc.y + 1, oc.z, 0x0c0914, 'eyelid_skin');
        draw.point(s * oc.x, oc.y, oc.z + 1, oc.glint, 'eye_cornea');
      }
    }
    // Curved bone-white venomous chelicerae fangs
    for (const side of [-1, 1]) {
      __w16cSweep(draw.point, 
        [
          [side * 2.8, 10.6, 24.5, 1.1],
          [side * 2.4, 8.6, 26.2, 0.8],
          [side * 1.6, 7.2, 26.6, 0.45],
        ],
        PAL.BONE_WHITE,
        'glaze'
      );
    }
  });

  part('jaw', 'head', hinge, [-6, 5, 18], [6, 13, 27], (draw) => {
    draw.loft(SPIDER_PROFILE, 19, 26, (x, y, z, v, u, depth) => {
      if (z >= 20 && z <= 25 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = 10 - (ax === 0 ? 3 : ax === 1 ? 2 : 0);
        if (y > troughY) return null;
        if (y === troughY) return ax <= 1 ? PAL.TONGUE : PAL.GUM;
      }
      return mouth.lower(x, y, z, v, u, depth);
    });
    for (let z = 20; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const troughY = 10 - (ax === 0 ? 3 : ax === 1 ? 2 : 0);
        draw.point(x, troughY, z, ax <= 1 ? PAL.TONGUE : PAL.GUM);
      }
    }
  });

  // --- BROAD FLATTENED PATTERNED ABDOMEN & WEB SPINNERETS (abdomen_0 -> abdomen_1) ---
  sculptHeadWithMat(semRig, 'abdomen_0', 'pelvis', [0, 12.6, -4], [-16, 6, -22], [16, 21, 0], (draw) => {
    plugAbd0.draw(draw.loft, PAL.UMBRAL_ABYSS);
    draw.loft(SPIDER_PROFILE, -19, -4, (x, y, z) => {
      const c = shadeUmbralSpider(x, y, z);
      if (c === PAL.VIOLET_GLOW || c === PAL.VIOLET_PALE) {
        draw.point(x, y, z, c, 'emissive_rune');
        return null;
      }
      return c;
    });
    // Lateral armored chitin flange spurs on flat abdomen
    for (const side of [-1, 1]) {
      __w16cSweep(draw.point, 
        [
          [side * 12.6, 13.0, -14.0, 1.4],
          [side * 15.2, 13.4, -17.5, 0.8],
        ],
        PAL.PLUM_MID,
        'scale'
      );
    }
  });

  sculptHeadWithMat(semRig, 'abdomen_1', 'abdomen_0', [0, 13.0, -19], [-15, 7, -39], [15, 20, -15], (draw) => {
    plugAbd1.draw(draw.loft, PAL.UMBRAL_ABYSS);
    draw.loft(SPIDER_PROFILE, -34, -19, (x, y, z) => {
      const c = shadeUmbralSpider(x, y, z);
      if (c === PAL.VIOLET_GLOW || c === PAL.VIOLET_PALE) {
        draw.point(x, y, z, c, 'emissive_rune');
        return null;
      }
      return c;
    });
    // Triple web-spinning spinneret cones + glowing silk-gland tips
    const spinnerets = [
      [0, 12.4, -34.0, 0, 12.0, -37.8],
      [2.8, 12.2, -33.2, 4.4, 11.6, -37.0],
      [-2.8, 12.2, -33.2, -4.4, 11.6, -37.0],
    ];
    for (const [x0, y0, z0, x1, y1, z1] of spinnerets) {
      __w16cSweep(draw.point, 
        [
          [x0, y0, z0, 1.3],
          [x1, y1, z1, 0.65],
        ],
        PAL.PLUM_LIGHT,
        'silk'
      );
      draw.point(Math.round(x1), Math.round(y1), Math.round(z1 - 0.5), PAL.VIOLET_PALE, 'emissive_rune');
    }
  });

  // --- EVOLVED INWARD-CURVED BONE-SCYTHE FORELIMBS (arm_{L,R}_upper -> scythe_{L,R}) ---
  for (const sc of [
    { suffix: 'L', side: 1 },
    { suffix: 'R', side: -1 },
  ]) {
    const s = sc.side;
    const sh = [s * 8, 12, 16];
    const el = [s * 14, 14, 23];
    part(
      `arm_${sc.suffix}_upper`,
      'torso',
      sh,
      [Math.floor(Math.min(sh[0], el[0]) - 5), 8, 11],
      [Math.ceil(Math.max(sh[0], el[0]) + 5), 19, 27],
      (draw) => {
        __w16cSweep(draw.point, [[s * 6, 12, 15, 2.6], [sh[0], sh[1], sh[2], 2.4]], PAL.UMBRAL_ABYSS);
        drawScytheArmUpper(draw, sh, el, s);
      }
    );
    part(
      `scythe_${sc.suffix}`,
      `arm_${sc.suffix}_upper`,
      el,
      [Math.floor(Math.min(el[0], el[0] - s * 15) - 4), 6, 19],
      [Math.ceil(Math.max(el[0], el[0] - s * 15) + 4), 18, 47],
      (draw) => {
        __w16cSweep(draw.point, [[el[0] - s * 1.5, el[1] - 0.5, el[2] - 2, 2.2], [el[0], el[1], el[2], 2.2]], PAL.UMBRAL_ABYSS);
        drawInwardBoneScythe(draw, el, s);
      }
    );
  }

  // --- FOUR PRIMARY MOTIONFIT ARACHNID WALKING LEGS (L1, R1, L3, R3) ---
  const primaryLegs = [
    { id: 'L1', parent: 'torso', side: 1, hip: [8.6, 11.6, 13.5], knee: [19.5, 20.4, 18.5], ankle: [25.0, 4, 21.5] },
    { id: 'R1', parent: 'torso', side: -1, hip: [-8.6, 11.6, 13.5], knee: [-19.5, 20.4, 18.5], ankle: [-25.0, 4, 21.5] },
    { id: 'L3', parent: 'torso', side: 1, hip: [7.8, 11.4, 5.5], knee: [18.8, 19.6, -5.0], ankle: [24.2, 4, -12.0] },
    { id: 'R3', parent: 'torso', side: -1, hip: [-7.8, 11.4, 5.5], knee: [-18.8, 19.6, -5.0], ankle: [-24.2, 4, -12.0] },
  ];

  for (const l of primaryLegs) {
    const xMin = Math.floor(Math.min(l.hip[0], l.knee[0], l.ankle[0]) - 5);
    const xMax = Math.ceil(Math.max(l.hip[0], l.knee[0], l.ankle[0]) + 5);
    const zMin = Math.floor(Math.min(l.hip[2], l.knee[2], l.ankle[2]) - 5);
    const zMax = Math.ceil(Math.max(l.hip[2], l.knee[2], l.ankle[2]) + 5);

    part(`leg_${l.id}_upper`, l.parent, l.hip, [xMin, 8, zMin], [xMax, 24, zMax], (draw) => {
      drawSpiderLegUpper(draw, l.hip, l.knee);
    });
    part(`leg_${l.id}_lower`, `leg_${l.id}_upper`, l.knee, [xMin, 2, zMin], [xMax, 23, zMax], (draw) => {
      drawSpiderLegLower(draw, l.knee, l.ankle);
    });
    part(`paw_${l.id}`, `leg_${l.id}_lower`, l.ankle, [xMin, 0, zMin], [xMax, 9, zMax], (draw) => {
      __w16cSweep(draw.point, [[l.ankle[0], 3, l.ankle[2], 2.5], [l.ankle[0], 7, l.ankle[2], 2.4]], PAL.UMBRAL_ABYSS);
      drawSpiderTarsus(draw, l.ankle, l.side);
    });
  }

  // Mid-thorax spider legs are sculpted onto `torso` above to stay within the 24 draw-call budget.

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  // Dynamic bone-scythe slash, web-abdomen pulse & ground-safe alternating arachnid leg scuttle overlay.
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    const ok = baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    if (!j?.scythe_L || !j?.scythe_R) return ok;

    const isArachnidSpecial =
      action === 'spider_web_drop' ||
      action === 'spider_threat_rear' ||
      action === 'web_weave';
    if (isArachnidSpecial) {
      if (action === 'spider_threat_rear') {
        const flare = 0.5 + 0.5 * Math.sin(timeSec * 6.0);
        j.arm_L_upper.rotation.x = -0.44 - 0.16 * flare;
        j.arm_R_upper.rotation.x = -0.44 - 0.16 * flare;
        j.scythe_L.rotation.y = -0.34 - 0.18 * flare;
        j.scythe_R.rotation.y = 0.34 + 0.18 * flare;
      } else if (action === 'web_weave') {
        const w = Math.sin(timeSec * 4.8);
        if (j.abdomen_0 && j.abdomen_1) {
          j.abdomen_0.rotation.x = 0.14;
          j.abdomen_0.rotation.y = 0.18 * w;
          j.abdomen_1.rotation.y = 0.24 * w;
        }
      }
      return ok;
    }

    const isAttack =
      action === 'attack' ||
      action === 'attack_claw_l' ||
      action === 'attack_claw_r' ||
      action === 'attack_pounce' ||
      action === 'attack_charge' ||
      action === 'special' ||
      action === 'roar';
    const isMoving =
      action === 'walk' ||
      action === 'run' ||
      action === 'prowl' ||
      action === 'backstep' ||
      action === 'attack_charge';
    const isSleep = action === 'sleep' || action === 'death';

    if (!isSleep) {
      if (j.pelvis) {
        if (j.pelvis.position && j.pelvis.pivotLocal) {
          j.pelvis.position.y = j.pelvis.pivotLocal.y + (isMoving ? Math.max(0, Math.sin(timeSec * (action === 'run' ? 10.0 : 6.0)) * 0.01) : 0);
        }
        j.pelvis.rotation.x = 0;
        j.pelvis.rotation.z = Math.max(-0.02, Math.min(0.02, j.pelvis.rotation.z));
      }
      if (j.torso) j.torso.rotation.x = 0;
      if (isMoving) {
        const isFast = action === 'run' || action === 'attack_charge';
        const spd = isFast ? 10.0 : action === 'prowl' ? 4.4 : 6.0;
        for (const [tag, xSign, zSign, phOff] of [['L1', 1, -1, 0], ['R1', -1, -1, Math.PI], ['L3', 1, 1, Math.PI], ['R3', -1, 1, 0]]) {
          const ph = timeSec * spd + phOff;
          const sw = Math.max(0, Math.sin(ph));
          const swp = Math.cos(ph);
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          const pw = j[`paw_${tag}`];
          if (up) { up.rotation.x = zSign * (isFast ? 0.24 : 0.16) * sw; up.rotation.y = xSign * (isFast ? 0.22 : 0.15) * swp; up.rotation.z = xSign * (isFast ? 0.18 : 0.12) * sw; }
          if (lo) { lo.rotation.x = (isFast ? 0.34 : 0.22) * sw; lo.rotation.y = 0; lo.rotation.z = -xSign * (isFast ? 0.10 : 0.06) * sw; }
          if (pw) { pw.rotation.x = 0; pw.rotation.y = 0; pw.rotation.z = 0; }
        }
      } else {
        for (const tag of ['L1', 'R1', 'L3', 'R3']) {
          for (const k of [`leg_${tag}_upper`, `leg_${tag}_lower`, `paw_${tag}`]) {
            if (j[k]) { j[k].rotation.x = 0; j[k].rotation.y = 0; j[k].rotation.z = 0; }
          }
        }
      }
    }

    if (isSleep) {
      j.arm_L_upper.rotation.x = 0.08;
      j.arm_R_upper.rotation.x = 0.08;
      j.scythe_L.rotation.y = 0.22;
      j.scythe_R.rotation.y = -0.22;
    } else if (isAttack) {
      const slashL = Math.sin(timeSec * 8.5);
      const slashR = Math.cos(timeSec * 8.5);
      j.arm_L_upper.rotation.x = -0.26 - Math.abs(slashL) * 0.20;
      j.arm_R_upper.rotation.x = -0.26 - Math.abs(slashR) * 0.20;
      j.scythe_L.rotation.y = -0.22 - Math.abs(slashL) * 0.28;
      j.scythe_R.rotation.y = 0.22 + Math.abs(slashR) * 0.28;
    } else {
      const sway = Math.sin(timeSec * 2.6) * 0.06;
      j.arm_L_upper.rotation.x = -0.14 - Math.abs(sway);
      j.arm_R_upper.rotation.x = -0.14 - Math.abs(sway);
      j.scythe_L.rotation.y = -0.06 + sway * 0.5;
      j.scythe_R.rotation.y = 0.06 - sway * 0.5;
    }

    if (j.abdomen_0 && j.abdomen_1) {
      const pulse = Math.sin(timeSec * (isAttack ? 5.0 : 1.8)) * 0.06;
      j.abdomen_0.rotation.x = pulse;
      j.abdomen_1.rotation.x = pulse * 1.2;
    }
    return ok;
  };

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w8aOrig_build(opts = {}) {
  return buildVisual(opts);
}

export class UmbralScytheSpiderAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '幽影织网镰蛛',
      nameEn: 'Umbral Web-Spinning Scythe Arachnid',
      lore: '隐匿于侧井拱顶死角的扁腹黑紫巨蛛，前肢进化成内弯骨镰，善拉设极细吸光韧丝绊锁疾行探险者。',
      ecosystemBiome: 'deepwell_vault_shadow',
      threatTier: 'B',
      rigCategory: 'arachnid_weaver',
      sizeTier: 'large_beast',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'carnivore',
      trophicTier: 4,
      circadianHabit: 'subterranean_aseasonal',
      weaknessTag: 'fire_slashing',
      rarityTier: 3,
      climateTags: ['subterranean', 'umbral_vault'],
      tags: ['labyrinth_structures', 'c9_secret_monster', 'scythe_spider', 'silk_trap'],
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
  return new UmbralScytheSpiderAsset();
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '幽影织网镰蛛',
  nameEn: 'Umbral Web-Spinning Scythe Arachnid',
  domain: 'labyrinth_structures',
  ecosystemBiome: 'deepwell_vault_shadow',
  threatTier: 'B',
  rigCategory: 'arachnid_weaver',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  availableActions,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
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
