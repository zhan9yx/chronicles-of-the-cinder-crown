/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_blackmire_polyboa.js
 * S5 Phase 2 (Wave P2F45 / Seat neon02) standalone V3.2 colossal endgame serpent module:
 * `c8_end_blackmire_polyboa` (pack_c8_mh_subspecies_and_endgame_gear).
 *
 * Blackmire Multi-Headed Boa (SS-tier colossal_megafauna elder deviant serpent) V3.2 sculpt:
 * - Heavy grounded glossy black-tar constrictor trunk (`spine_0..spine_2`) and 4-segment
 *   tapering aquatic whip-tail (`tail_0..tail_3`) with seamless `loftSocketPlug` overlaps,
 *   ventral scutes planted flush at `y = 0`, and bioluminescent toxic-emerald scale bands.
 * - Trifurcating triple-headed serpent anatomy branching from `spine_2`:
 *   - Central alpha neck (`spine_3`), crested triangular viper-boa skull (`head`), and
 *     articulated wide-gape fanged mandible (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 *   - Independent left and right flanking serpent necks (`neck_{L,R}_{0,1}`), miasma-crested
 *     viper heads (`head_{L,R}`), and fanged articulated jaws (`jaw_{L,R}`) with hollow ivory
 *     fangs, glowing venom-green eyes, and projecting forked tongues.
 * - Dynamic out-of-phase triple-head sway, coiled ambush strike, and jaw-gape animation overlay
 *   integrated cleanly into `handle.animate`.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'gel'`), dual LOD (`LOD0` / `LOD1`),
 *   and full amphibious/serpentine endgame boss action set.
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
  clade: "draconic_wyrm_serpent",
  archetype: "serpentine_limbless",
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
      eyelidHex: "#36382c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f2b830",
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
        -0.22,
        0.0352,
        0.22
      ],
      "max": [
        -0.176,
        0.1672,
        0.396
      ]
    },
    "center": [
      -0.198,
      0.1012,
      0.308
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.044,
    "pupilShape": "VerticalSlit",
    "irisHex": "#39ff14",
    "eyelidHex": "#1d261e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#39ff14",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.22,
        0.0352,
        0.22
      ],
      "max": [
        0.264,
        0.1672,
        0.396
      ]
    },
    "center": [
      0.242,
      0.1012,
      0.308
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.044,
    "pupilShape": "VerticalSlit",
    "irisHex": "#39ff14",
    "eyelidHex": "#1d261e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#39ff14",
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


export const ITEM_ID = 'c8_end_blackmire_polyboa';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE_M = 0.044;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'swim',
  'dive',
  'surface',
  'backstep',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);


function partMat(bone, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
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
    draw({ point, clear, rod, loft });
  });
}

export const eyeProfile = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.72,
  moodTint: Object.freeze([0.28, 0.96, 0.45]),
});

const _W7B_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.22, 0.0352, 0.22], max: [-0.176, 0.1672, 0.396] }, center: [-0.198, 0.1012, 0.308], facing: [-1, 0, 0], voxelSize: 0.044, pupilShape: 'VerticalSlit', irisHex: '#39ff14', eyelidHex: '#1d261e', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.22, 0.0352, 0.22], max: [0.264, 0.1672, 0.396] }, center: [0.242, 0.1012, 0.308], facing: [1, 0, 0], voxelSize: 0.044, pupilShape: 'VerticalSlit', irisHex: '#39ff14', eyelidHex: '#1d261e', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  archetype: 'serpentine',
  anatomicalPreset: 'serpentine',
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  eyeProfile,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'coil',
  strideHz: 1.18,
  tailLag: 0.90,
  sway: 0.24,
  lateral: 0.042,
  counter: 0.12,
  crestLag: 0.42,
  breathHz: 0.40,
  breath: 0.014,
  curiosity: 0.22,
  jawOpen: 0.78,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Serpentine ventral trunk contact: spine_0 pivot at y = 7 voxels, ventral scutes flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const POLYBOA_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.14, 0.16], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.36 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.20], ry: [-0.40, 0.40], rz: [-0.16, 0.16], bend: 0.42 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.22, 0.26], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.46 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.32, 0.36], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.52 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.36], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.56 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.86], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.86 }),
  neck_L_0: jointLimits('neck_L_0', false, { rx: [-0.34, 0.38], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.56 }),
  neck_L_1: jointLimits('neck_L_1', false, { rx: [-0.38, 0.40], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.60 }),
  head_L: jointLimits('head_L', false, { rx: [-0.40, 0.38], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.58 }),
  jaw_L: jointLimits('jaw_L', false, { rx: [-0.04, 0.84], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.84 }),
  neck_R_0: jointLimits('neck_R_0', false, { rx: [-0.34, 0.38], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.56 }),
  neck_R_1: jointLimits('neck_R_1', false, { rx: [-0.38, 0.40], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.60 }),
  head_R: jointLimits('head_R', false, { rx: [-0.40, 0.38], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.58 }),
  jaw_R: jointLimits('jaw_R', false, { rx: [-0.04, 0.84], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.84 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.18, 0.20], ry: [-0.44, 0.44], rz: [-0.16, 0.16], bend: 0.46 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.22, 0.24], ry: [-0.50, 0.50], rz: [-0.18, 0.18], bend: 0.52 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.28], ry: [-0.56, 0.56], rz: [-0.20, 0.20], bend: 0.58 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.30, 0.32], ry: [-0.62, 0.62], rz: [-0.24, 0.24], bend: 0.64 }),
});

// Glossy black-tar & toxic mire-emerald palette grounded in endgameMonsterSpecs.js.
const PAL = Object.freeze({
  TAR_DEEP: 0x111114,
  TAR_BASE: 0x18181b,
  TAR_GLOSS: 0x27272a,
  TAR_SHEEN: 0x3f3f46,
  MIRE_DARK: 0x14532d,
  MIRE_MID: 0x166534,
  MIRE_BRIGHT: 0x15803d,
  VENOM_GLOW: 0x4ade80,
  VENOM_NEON: 0x22c55e,
  MIASMA_DARK: 0x581c87,
  MIASMA_GLOW: 0xa855f7,
  BELLY_MIRE: 0x1a3a28,
  BELLY_SEAM: 0x0f291c,
  FANG_IVORY: 0xfafaf9,
  GUM_DARK: 0x4c1d3d,
  PALATE_DARK: 0x3b132e,
  TONGUE_VENOM: 0xd946ef,
  TONGUE_TIP: 0x4ade80,
});

// Continuous axial profile from whip-tail tip (z = -62) through heavy tar trunk to central alpha snout (z = 60).
const POLYBOA_PROFILE = axialProfile([
  [-62, 2.0, 1.3, 1.3],
  [-50, 3.0, 2.5, 2.4],
  [-38, 4.2, 3.8, 3.6],
  [-25, 5.4, 5.2, 4.8],
  [-12, 6.5, 6.8, 6.2],
  [0, 7.0, 8.2, 6.8],
  [12, 7.8, 8.6, 7.0],
  [20, 11.4, 8.2, 6.8],
  [28, 16.5, 7.2, 6.2],
  [35, 22.8, 5.0, 4.6],
  [41, 27.6, 4.4, 4.2],
  [45, 30.2, 5.4, 4.6],
  [49, 30.8, 6.2, 4.8],
  [53, 30.0, 5.2, 4.2],
  [57, 29.0, 3.8, 3.3],
  [60, 28.4, 2.0, 1.8],
]);

function shadeTarMireScale(x, y, z) {
  const [cy, rx, ry] = POLYBOA_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  const ring = Math.sin(z * 0.65 + Math.abs(x) * 0.35);
  const diamond = Math.sin(z * 0.42) * Math.cos(x * 0.45);
  if (ny < -0.52 && nx < 0.72) {
    return Math.floor(z) % 3 === 0 ? PAL.BELLY_SEAM : PAL.BELLY_MIRE;
  }
  if (ny > 0.62 && nx < 0.32 && diamond > 0.45) {
    return PAL.VENOM_GLOW;
  }
  if (ring > 0.52 && ny > -0.20) {
    return ny > 0.35 ? PAL.MIRE_BRIGHT : PAL.MIRE_MID;
  }
  if (ny > 0.45 && Math.floor(z + x) % 4 === 0) {
    return PAL.TAR_SHEEN;
  }
  if (ny < -0.20) {
    return PAL.MIRE_DARK;
  }
  return Math.floor(z) % 2 === 0 ? PAL.TAR_BASE : PAL.TAR_GLOSS;
}

function drawMireVenomCrest(draw, zStart, zEnd, step, heightScale, glowCol = PAL.VENOM_GLOW) {
  for (let z = zStart; z <= zEnd; z += step) {
    const [cy, , ry] = POLYBOA_PROFILE(z);
    const baseY = cy + ry * 0.88;
    const tipY = baseY + 3.0 * heightScale;
    const tipZ = z - 1.5 * heightScale;
    draw.rod(
      [
        [0, baseY - 0.5, z + 0.5, 1.25 * heightScale],
        [0, baseY + 1.4 * heightScale, z - 0.4 * heightScale, 0.85 * heightScale],
        [0, tipY, tipZ, 0.45 * heightScale],
      ],
      PAL.MIRE_DARK
    );
    draw.point(0, Math.round(tipY), Math.round(tipZ), glowCol);
  }
}

function drawTarCoilFlank(draw, zStart, zEnd, yFloor) {
  // Heavy lateral tar-bog muscular coil bulges hugging y = 0..5 for colossal silhouette
  for (let z = zStart; z <= zEnd; z += 2) {
    const [cy, rx] = POLYBOA_PROFILE(z);
    const wave = Math.sin(z * 0.22);
    for (const side of [-1, 1]) {
      const cx = side * (rx + 1.6 + 1.2 * Math.abs(wave));
      draw.rod(
        [
          [side * (rx * 0.65), yFloor + 2.4, z, 2.8],
          [cx, yFloor + 2.2, z, 2.4],
        ],
        Math.abs(z) % 4 === 0 ? PAL.MIRE_MID : PAL.TAR_BASE
      );
      // Flat tar-coated ventral belly strip strictly at y = 0
      draw.point(Math.round(cx), 0, z, PAL.BELLY_MIRE);
      draw.point(Math.round(side * rx * 0.5), 0, z, PAL.BELLY_SEAM);
    }
    draw.point(0, 0, z, PAL.BELLY_MIRE);
  }
}

function drawFlankingNeck(draw, pts, isUpper) {
  draw.rod(pts, (x, y, z) => {
    const band = Math.sin(z * 0.65 + y * 0.45);
    if (band > 0.62) return isUpper ? PAL.MIRE_BRIGHT : PAL.MIRE_MID;
    if (band < -0.55) return PAL.TAR_SHEEN;
    return PAL.TAR_BASE;
  });
  // Glowing venom nodules along the outer curve of the flanking neck
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    draw.point(Math.round(p[0]), Math.round(p[1] + p[3] + 0.6), Math.round(p[2]), PAL.MIASMA_GLOW);
  }
}

function drawFlankingHeadUpper(draw, hx, hy, hz, side) {
  // Triangular venomous viper-boa upper skull for flanking head with deep neck socket plug
  draw.rod(
    [
      [hx - side * 1.4, hy - 1.2, hz - 3.6, 3.2],
      [hx, hy + 0.6, hz, 3.8],
      [hx + side * 0.8, hy + 0.9, hz + 3.5, 4.1],
      [hx + side * 1.4, hy + 0.4, hz + 7.5, 3.1],
      [hx + side * 1.8, hy + 0.0, hz + 10.5, 1.9],
    ],
    (x, y, z) => {
      if (y < hy - 0.6) return PAL.PALATE_DARK;
      if (Math.floor(z) % 3 === 0) return PAL.MIRE_MID;
      return PAL.TAR_BASE;
    }
  );
  // Miasma-violet & toxic-emerald flanking head crest fins
  draw.rod(
    [
      [hx + side * 0.4, hy + 3.8, hz + 2.0, 1.4],
      [hx + side * 1.0, hy + 5.6, hz - 0.8, 1.0],
      [hx + side * 1.4, hy + 6.8, hz - 3.2, 0.55],
    ],
    PAL.MIASMA_DARK
  );
  draw.point(Math.round(hx + side * 1.4), Math.round(hy + 7.0), Math.round(hz - 3.2), PAL.MIASMA_GLOW);
  // Wide flanking venom-sac cheeks & glowing emerald eyes
  for (const es of [-1, 1]) {
    const ex = Math.round(hx + side * 0.9 + es * 3.0);
    const ey = Math.round(hy + 2.0);
    const ez = Math.round(hz + 4.5);
    draw.point(ex, ey, ez, PAL.VENOM_GLOW);
    draw.point(ex, ey, ez + 1, PAL.VENOM_NEON);
    // Long curved hollow ivory fangs on upper jaw
    const fx = Math.round(hx + side * 1.5 + es * 1.8);
    draw.point(fx, Math.round(hy - 1.4), Math.round(hz + 8.5), PAL.FANG_IVORY);
    draw.point(fx, Math.round(hy - 2.4), Math.round(hz + 8.5), PAL.FANG_IVORY);
    draw.point(fx, Math.round(hy - 3.2), Math.round(hz + 8.3), PAL.FANG_IVORY);
  }
}

function drawFlankingJawLower(draw, hx, hy, hz, side) {
  // Articulated lower mandible + forked venom tongue for flanking head
  draw.rod(
    [
      [hx + side * 0.4, hy - 1.8, hz + 1.5, 2.8],
      [hx + side * 1.2, hy - 2.2, hz + 6.2, 2.3],
      [hx + side * 1.7, hy - 2.0, hz + 9.8, 1.4],
    ],
    PAL.MIRE_DARK
  );
  // Lower fangs
  for (const es of [-1, 1]) {
    const fx = Math.round(hx + side * 1.3 + es * 1.5);
    draw.point(fx, Math.round(hy - 0.6), Math.round(hz + 7.4), PAL.FANG_IVORY);
    draw.point(fx, Math.round(hy - 0.5), Math.round(hz + 9.0), PAL.FANG_IVORY);
  }
  // Projecting forked miasma tongue
  draw.rod(
    [
      [hx + side * 1.0, hy - 1.2, hz + 5.5, 0.75],
      [hx + side * 1.7, hy - 1.2, hz + 10.5, 0.55],
      [hx + side * 1.7 - 1.0, hy - 1.1, hz + 13.0, 0.35],
    ],
    PAL.TONGUE_VENOM
  );
  draw.rod(
    [
      [hx + side * 1.7, hy - 1.2, hz + 10.5, 0.55],
      [hx + side * 1.7 + 1.0, hy - 1.1, hz + 13.0, 0.35],
    ],
    PAL.TONGUE_VENOM
  );
  draw.point(Math.round(hx + side * 1.7 - 1.0), Math.round(hy - 1.1), Math.round(hz + 13.4), PAL.TONGUE_TIP);
  draw.point(Math.round(hx + side * 1.7 + 1.0), Math.round(hy - 1.1), Math.round(hz + 13.4), PAL.TONGUE_TIP);
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 28.8, 48];
  const mouth = oralSculpt(POLYBOA_PROFILE, {
    hinge,
    lip: (z) => 29.4 - Math.max(0, z - 48) * 0.12,
    tip: 59.5,
    baleen: false,
    skin: shadeTarMireScale,
    gum: PAL.GUM_DARK,
    palate: PAL.PALATE_DARK,
    tongue: PAL.TONGUE_VENOM,
  });

  // Deep seamless socket plugs across central serpentine spine & 4-segment tail (LOD1-safe)
  const plugS1 = loftSocketPlug(POLYBOA_PROFILE, 4, -1, 0.56, 5);
  const plugS2 = loftSocketPlug(POLYBOA_PROFILE, 18, -1, 0.56, 5);
  const plugS3 = loftSocketPlug(POLYBOA_PROFILE, 30, -1, 0.56, 5);
  const plugHead = loftSocketPlug(POLYBOA_PROFILE, 44, -1, 0.56, 5);
  const plugT0 = loftSocketPlug(POLYBOA_PROFILE, -12, 1, 0.58, 5);
  const plugT1 = loftSocketPlug(POLYBOA_PROFILE, -25, 1, 0.58, 5);
  const plugT2 = loftSocketPlug(POLYBOA_PROFILE, -38, 1, 0.58, 5);
  const plugT3 = loftSocketPlug(POLYBOA_PROFILE, -50, 1, 0.58, 5);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    oral: mouth.meta,
    limits: POLYBOA_JOINT_LIMITS,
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
  const _w12PalLut = [[0xfafaf9, 'plaster'], [0x4c1d3d, 'skin_living'], [0x3b132e, 'skin_living'], [0xd946ef, 'skin_living'], [0xa855f7, 'emissive_rune'], [0x581c87, 'emissive_rune'], [0x4ade80, 'emissive_rune'], [0x22c55e, 'emissive_rune'], [0x111114, 'scale'], [0x18181b, 'scale'], [0x27272a, 'scale'], [0x3f3f46, 'scale'], [0x14532d, 'scale'], [0x166534, 'scale'], [0x15803d, 'scale'], [0x1a3a28, 'scale'], [0x0f291c, 'scale']];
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
        if (nextKey === 'plaster' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(model);

  // --- GROUNDED HEAVY BLACK-TAR TRUNK & CENTRAL ALPHA NECK (spine_0..spine_3) ---
  part('spine_0', 'root', [0, 7, -4], [-14, 0, -16], [14, 18, 8], (draw) => {
    draw.loft(POLYBOA_PROFILE, -12, 4, shadeTarMireScale);
    drawTarCoilFlank(draw, -8, 0, 0);
    drawMireVenomCrest(draw, -10, 3, 3, 1.0);
  });

  part('spine_1', 'spine_0', [0, 7.5, 4], [-14, 0, Math.min(-2, plugS1.from)], [14, 21, 21], (draw) => {
    plugS1.draw(draw.loft, PAL.TAR_DEEP);
    draw.loft(POLYBOA_PROFILE, -2, 3, () => PAL.TAR_DEEP);
    draw.loft(POLYBOA_PROFILE, 4, 18, shadeTarMireScale);
    drawTarCoilFlank(draw, 8, 15, 0);
    drawMireVenomCrest(draw, 6, 17, 3, 1.15);
  });

  part('spine_2', 'spine_1', [0, 11.5, 18], [-15, 4, Math.min(12, plugS2.from)], [15, 27, 33], (draw) => {
    plugS2.draw(draw.loft, PAL.TAR_DEEP);
    draw.loft(POLYBOA_PROFILE, 12, 17, () => PAL.TAR_DEEP);
    draw.loft(POLYBOA_PROFILE, 18, 30, shadeTarMireScale);
    drawMireVenomCrest(draw, 19, 29, 3, 1.25);
    // Broad trifurcation collar sockets where left & right necks branch off
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 5.0, 14.0, 24.0, 4.4],
          [side * 8.4, 15.6, 26.5, 3.8],
        ],
        PAL.TAR_BASE
      );
      draw.point(side * 8, 19, 26, PAL.VENOM_GLOW);
    }
  });

  part('spine_3', 'spine_2', [0, 18, 30], [-10, 12, Math.min(24, plugS3.from)], [10, 39, 46], (draw) => {
    plugS3.draw(draw.loft, PAL.TAR_DEEP);
    draw.loft(POLYBOA_PROFILE, 24, 29, () => PAL.TAR_DEEP);
    draw.loft(POLYBOA_PROFILE, 30, 44, shadeTarMireScale);
    drawMireVenomCrest(draw, 31, 42, 3, 1.15, PAL.VENOM_GLOW);
    // Flared venomous cobra-boa collar ribs along the upper central neck
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 4.5, 22.0, 35.0, 2.2],
          [side * 6.8, 26.2, 39.0, 2.0],
          [side * 5.6, 29.0, 42.5, 1.5],
        ],
        PAL.MIRE_MID
      );
      draw.point(side * 7, 26, 39, PAL.VENOM_GLOW);
    }
  });

  // --- CENTRAL ALPHA HEAD & FANGED ORAL SCULPT (head, jaw) ---
  const isOralCol = (c) => c === PAL.GUM_DARK || c === PAL.PALATE_DARK || c === PAL.TONGUE_VENOM || c === mouth.meta.throat;
  partMat(model.bone, 'head', 'spine_3', [0, 30.2, 44], [-10, 22, Math.min(40, plugHead.from)], [10, 42, 63], (draw) => {
    plugHead.draw(draw.loft, PAL.TAR_DEEP);
    draw.loft(POLYBOA_PROFILE, 44, 60, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? shadeTarMireScale(x, y, z, v, u) : c;
    });
    mouth.dentition(draw, true);
    // Sealed interior throat bulkhead at z = 48..49 wrapped in tar scales + interior-only vaulted palate
    const oralThroat = mouth.meta?.throat ?? PAL.PALATE_DARK;
    const oralPalate = mouth.meta?.palate ?? PAL.PALATE_DARK;
    for (let z = 48; z <= 49; z++) {
      for (let y = 26; y <= 30; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, oralThroat);
        draw.point(-3, y, z, PAL.TAR_DEEP);
        draw.point(3, y, z, PAL.TAR_DEEP);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 25, z, PAL.TAR_DEEP);
        draw.point(x, 31, z, PAL.TAR_BASE);
      }
    }
    for (let z = 55; z <= 56; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const arch = ax === 0 ? 32 : ax === 1 ? 30 : 29;
        for (let y = 26; y < arch; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(x, arch, z, oralPalate);
          draw.point(x, arch + 1, z, PAL.TAR_BASE);
        } else {
          for (let y = arch; y <= 32; y++) draw.point(x, y, z, PAL.TAR_BASE);
        }
      }
    }
    draw.point(0, 32, 57, PAL.TAR_BASE);
    // High emerald venom crown crest on alpha skull
    draw.rod(
      [
        [0, 34.8, 46.5, 1.8],
        [0, 37.6, 43.2, 1.3],
        [0, 39.8, 40.2, 0.75],
      ],
      PAL.MIRE_BRIGHT
    );
    draw.point(0, 40, 40, PAL.VENOM_GLOW);
    for (const side of [-1, 1]) {
      // Swept venom-horn brows & glowing neon-emerald eyes
      draw.rod(
        [
          [side * 4.0, 34.0, 47.0, 1.4],
          [side * 6.2, 36.2, 43.0, 0.9],
        ],
        PAL.TAR_SHEEN
      );
      // Option B micro-recessed vertical-slit emerald viper eyes
      for (const y of [31, 32, 33]) {
        for (const z of [49, 50, 51, 52]) {
          draw.clear(side * 6, y, z);
          draw.clear(side * 5, y, z);
          draw.point(side * 4, y, z, 0x0a0f0a);
          const col = z === 50 && (y === 31 || y === 32 || y === 33)
            ? 0x0a0f0a
            : y === 33 && z === 51
              ? PAL.VENOM_NEON
              : PAL.VENOM_GLOW;
          draw.point(side * 5, y, z, col, 'eye_cornea');
        }
      }
      for (const y of [34, 35]) {
        for (const z of [49, 50, 51, 52]) {
          draw.point(side * 5, y, z, 0x1d261e, 'eyelid_skin');
          draw.point(side * 4, y, z, 0x1d261e, 'eyelid_skin');
        }
      }
      // Long hollow alpha viper fangs
      draw.point(side * 3, 28, 56, PAL.FANG_IVORY);
      draw.point(side * 3, 27, 56, PAL.FANG_IVORY);
      draw.point(side * 3, 26, 56, PAL.FANG_IVORY);
    }
  });

  partMat(model.bone, 'jaw', 'head', hinge, [-7, 22, 46], [7, 32, 65], (draw) => {
    draw.loft(POLYBOA_PROFILE, 48, 60, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.TAR_DEEP : c;
    });
    mouth.dentition(draw, false);
    const oralTongue = mouth.meta?.tongue ?? PAL.TONGUE_VENOM;
    for (let z = 55; z <= 56; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 28 : 26;
        for (let y = yTop + 1; y <= 31; y++) draw.clear(x, y, z);
        draw.point(x, 25, z, PAL.TAR_DEEP);
        if (ax === 2) {
          for (let y = 26; y <= 28; y++) draw.point(x, y, z, PAL.TAR_DEEP);
        } else if (ax === 1) {
          draw.point(x, 26, z, PAL.TAR_DEEP);
        } else {
          draw.point(x, 26, z, oralTongue);
        }
      }
    }
    // Projecting forked venom tongue extending past alpha snout (distinct miasma-violet flicker hue outside oral cavity)
    draw.rod(
      [
        [0, 27.8, 57.0, 0.7],
        [0, 27.6, 61.5, 0.55],
        [-1.3, 27.5, 64.0, 0.35],
      ],
      PAL.MIASMA_GLOW
    );
    draw.rod(
      [
        [0, 27.6, 61.5, 0.55],
        [1.3, 27.5, 64.0, 0.35],
      ],
      PAL.MIASMA_GLOW
    );
    draw.point(-1, 28, 64, PAL.TONGUE_TIP);
    draw.point(1, 28, 64, PAL.TONGUE_TIP);
  });

  // --- LEFT & RIGHT FLANKING SERPENT NECKS, HEADS & JAWS ---
  for (const flank of [
    { suffix: 'L', side: 1 },
    { suffix: 'R', side: -1 },
  ]) {
    const s = flank.side;
    const xA = s * 8.2;
    const xB = s * 13.8;
    const xC = s * 16.2;
    const xMin0 = Math.floor(Math.min(xA, xB) - 6);
    const xMax0 = Math.ceil(Math.max(xA, xB) + 6);
    const xMin1 = Math.floor(Math.min(xB, xC) - 6);
    const xMax1 = Math.ceil(Math.max(xB, xC) + 6);
    const xMinH = Math.floor(Math.min(xC, xC + s * 2) - 7);
    const xMaxH = Math.ceil(Math.max(xC, xC + s * 2) + 7);

    part(`neck_${flank.suffix}_0`, 'spine_2', [xA, 15.6, 26.5], [Math.min(xMin0, s * 5 - 5), 9, 19], [Math.max(xMax0, s * 5 + 5), 26, 38], (draw) => {
      drawFlankingNeck(
        draw,
        [
          [s * 5.0, 14.0, 23.2, 3.8],
          [xA, 15.6, 26.5, 3.6],
          [s * 11.4, 18.2, 29.5, 3.3],
          [xB, 20.6, 33.2, 3.1],
        ],
        false
      );
    });

    part(`neck_${flank.suffix}_1`, `neck_${flank.suffix}_0`, [xB, 20.6, 33.2], [Math.min(xMin1, s * 11 - 5), 14, 26], [Math.max(xMax1, s * 11 + 5), 30, 45], (draw) => {
      drawFlankingNeck(
        draw,
        [
          [s * 11.4, 18.2, 29.5, 3.3],
          [xB, 20.6, 33.2, 3.2],
          [s * 15.4, 22.8, 36.8, 3.0],
          [xC, 24.4, 40.5, 3.0],
        ],
        true
      );
    });

    part(`head_${flank.suffix}`, `neck_${flank.suffix}_1`, [xC, 24.4, 40.5], [xMinH - 3, 16, 33], [xMaxH + 3, 34, 54], (draw) => {
      drawFlankingHeadUpper(draw, xC, 24.4, 40.5, s);
    });

    part(`jaw_${flank.suffix}`, `head_${flank.suffix}`, [xC + s * 0.4, 22.6, 42.0], [xMinH, 17, 40], [xMaxH, 27, 56], (draw) => {
      drawFlankingJawLower(draw, xC, 24.4, 40.5, s);
    });
  }

  // --- FOUR-SEGMENT TAPERING AQUATIC CONSTRICTOR TAIL (tail_0..tail_3) ---
  const tailSegments = [
    { name: 'tail_0', parent: 'spine_0', pivot: [0, 6.2, -12], z0: -25, z1: -12, plug: plugT0, scale: 0.95, ground: true },
    { name: 'tail_1', parent: 'tail_0', pivot: [0, 5.0, -25], z0: -38, z1: -25, plug: plugT1, scale: 0.80, ground: true },
    { name: 'tail_2', parent: 'tail_1', pivot: [0, 3.8, -38], z0: -50, z1: -38, plug: plugT2, scale: 0.65, ground: false },
    { name: 'tail_3', parent: 'tail_2', pivot: [0, 2.6, -50], z0: -62, z1: -50, plug: plugT3, scale: 0.50, ground: false },
  ];

  for (const seg of tailSegments) {
    part(seg.name, seg.parent, seg.pivot, [-10, 0, Math.min(seg.z0 - 4, seg.plug.from)], [10, 16, Math.max(seg.z1 + 6, seg.plug.to)], (draw) => {
      seg.plug.draw(draw.loft, PAL.TAR_DEEP);
      draw.loft(POLYBOA_PROFILE, seg.z1 + 1, seg.z1 + 6, () => PAL.TAR_DEEP);
      draw.loft(POLYBOA_PROFILE, seg.z0, seg.z1, shadeTarMireScale);
      if (seg.ground) {
        for (let z = seg.z0 + 2; z <= seg.z1 - 1; z += 3) {
          draw.point(0, 0, z, PAL.BELLY_MIRE);
        }
      }
      if (seg.name === 'tail_3') {
        // Venomous aquatic tail fin blade
        draw.rod(
          [
            [0, 2.6, -56, 1.3],
            [0, 3.6, -61, 1.0],
            [0, 2.2, -64, 0.55],
          ],
          PAL.MIRE_BRIGHT
        );
        draw.point(0, 4, -61, PAL.VENOM_GLOW);
      }
      drawMireVenomCrest(draw, seg.z0 + 2, seg.z1 - 1, 3, seg.scale);
    });
  }

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  // Dynamic out-of-phase triple-head sway, strike lunge & jaw-gape animation overlay.
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    if (!j?.neck_L_0 || !j?.neck_R_0) return;

    const isAggressive =
      action === 'roar' ||
      action === 'attack' ||
      action === 'attack_bite' ||
      action === 'attack_breath' ||
      action === 'special' ||
      action === 'attack_charge';
    const isSleep = action === 'sleep' || action === 'death';

    const freq = isAggressive ? 4.8 : action === 'swim' || action === 'run' ? 3.2 : 1.7;
    const swayAmp = isSleep ? 0.04 : isAggressive ? 0.34 : 0.20;
    const pitchBase = isSleep ? 0.28 : isAggressive ? -0.18 : 0.04;
    const jawGape = isSleep ? 0.02 : isAggressive ? 0.52 + 0.18 * Math.sin(timeSec * 8.0) : 0.08 + 0.05 * Math.sin(timeSec * 2.5);

    const wL = Math.sin(timeSec * freq + 0.6);
    const wR = Math.sin(timeSec * freq + 2.5);

    j.neck_L_0.rotation.y = 0.14 + wL * swayAmp;
    j.neck_L_0.rotation.x = pitchBase + Math.cos(timeSec * freq + 0.6) * 0.12;
    j.neck_L_1.rotation.y = wL * swayAmp * 0.85;
    j.neck_L_1.rotation.x = -pitchBase * 0.5 + Math.sin(timeSec * freq * 1.2) * 0.10;
    j.head_L.rotation.y = -wL * swayAmp * 0.45;
    j.jaw_L.rotation.x = Math.max(0, jawGape);

    j.neck_R_0.rotation.y = -0.14 + wR * swayAmp;
    j.neck_R_0.rotation.x = pitchBase + Math.cos(timeSec * freq + 2.5) * 0.12;
    j.neck_R_1.rotation.y = wR * swayAmp * 0.85;
    j.neck_R_1.rotation.x = -pitchBase * 0.5 + Math.sin(timeSec * freq * 1.2 + 1.4) * 0.10;
    j.head_R.rotation.y = -wR * swayAmp * 0.45;
    j.jaw_R.rotation.x = Math.max(0, jawGape * 0.92);
  };

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w7b_orig_build(opts = {}) {
  return buildVisual(opts);
}

export class BlackmirePolyboaAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '黑沼多头蟒',
      nameEn: 'Blackmire Multi-Headed Boa',
      lore: '腐殖黑沼深处演化出三首颈躯的剧毒巨蟒，表皮受伤会迅速分泌黑胶愈合，火油封住伤口再生后剥取黑沼再生皮。',
      ecosystemBiome: 'tar_bog_abyssal_fen',
      threatTier: 'SS',
      rigCategory: 'aquatic',
      sizeTier: 'colossal_megafauna',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'carnivore',
      trophicTier: 5,
      circadianHabit: 'nocturnal',
      weaknessTag: 'fire_slashing',
      rarityTier: 5,
      climateTags: ['swamp', 'abyssal_bog'],
      tags: ['monster', 'subspecies', 'endgame', 'blackmire_polyboa', 'multihead_serpent'],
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
  return new BlackmirePolyboaAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '黑沼多头蟒',
  nameEn: 'Blackmire Multi-Headed Boa',
  domain: 'monsters',
  ecosystemBiome: 'tar_bog_abyssal_fen',
  threatTier: 'SS',
  rigCategory: 'aquatic',
  sizeTier: 'colossal_megafauna',
  voxelSizeMeters: VOXEL_SIZE_M,
  availableActions,
  motionProfile,
  motionFit,
  eyeProfile,
  eyeSockets,
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
