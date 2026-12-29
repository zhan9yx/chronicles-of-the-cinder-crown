/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_verdant_gel_familiar.js
 * Session 5 Phase 3 (Wave P3F04 / Seat neon04) standalone Creature V3.2 module:
 * `c6_mnt_verdant_gel_familiar` (pack_c6_wow_mounts_caravans_companions).
 *
 * Verdant Crystalline Gel Familiar:
 * - Continuous `axialProfile` + `loft` translucent emerald-green alchemy gel
 *   dome with a rippled undulating basal gel skirt grounded flush at y = 0.
 * - Faceted glowing octahedral jade-cyan mana crystal nucleus (`core`,
 *   `emissive_rune`) suspended inside the translucent gel cavity.
 * - Suspended alchemy herb leaves, orbiting crisp dew bubbles, and expressive
 *   dark-emerald familiar eyes (`inclusions`, `canonical_voxel`).
 * - Fitted stitched leather waist hoop with engraved brass nameplate plaque
 *   (`collar`, `forged_metal`), playful dew-drop crest swirl (`tail_0` ->
 *   `tail_1`), and lofted gel pseudopod arms (`arm_L`, `arm_R`).
 * - Skill 13 multi-channel material tags (`glass`, `emissive_rune`,
 *   `forged_metal`, `canonical_voxel`), `JointConstraints` (`jointLimits`),
 *   and `motionFit` (`preset: 'gel'`, `base` contact anchored on `torso`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amorphous_slime_elemental",
  archetype: "amorphous_slime",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3a6644",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#8ef26e",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "inclusions",
    "bounds": {
      "min": [
        -0.066,
        0.011,
        0.154
      ],
      "max": [
        -0.033,
        0.044,
        0.176
      ]
    },
    "center": [
      -0.0495,
      0.0275,
      0.165
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "GlowingCore",
    "irisHex": "#8ef26e",
    "eyelidHex": 2911804,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#8ef26e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "inclusions",
    "bounds": {
      "min": [
        0.044,
        0.011,
        0.154
      ],
      "max": [
        0.077,
        0.044,
        0.176
      ]
    },
    "center": [
      0.0605,
      0.0275,
      0.165
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "GlowingCore",
    "irisHex": "#8ef26e",
    "eyelidHex": 2911804,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#8ef26e",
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


export const ASSET_ID = 'c6_mnt_verdant_gel_familiar';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.011;

export const eyeProfile = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: false,
  nightGlow: 0.72,
  moodTint: Object.freeze([0.35, 0.92, 0.48]),
});
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'inclusions',
    bounds: Object.freeze({
      min: Object.freeze([-0.066, 0, 0.143]),
      max: Object.freeze([-0.033, 0.066, 0.198]),
    }),
    center: Object.freeze([-0.0495, 0.022, 0.1705]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'GlowingCore',
    irisHex: 0x59eb7a,
    eyelidHex: 0x2c6e3c,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'inclusions',
    bounds: Object.freeze({
      min: Object.freeze([0.044, 0, 0.143]),
      max: Object.freeze([0.077, 0.066, 0.198]),
    }),
    center: Object.freeze([0.0605, 0.022, 0.1705]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'GlowingCore',
    irisHex: 0x59eb7a,
    eyelidHex: 0x2c6e3c,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;


export const intelligenceTier = 'Instinct';

export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const motionProfile = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'coil',
  strideHz: 0.96,
  breathHz: 0.64,
  breath: 0.014,
  sway: 0.056,
  lateral: 0.022,
  counter: 0.036,
  tailLag: 0.46,
  crestLag: 0.24,
  curiosity: 0.16,
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Instinct',
  windup: 0.34,
  strike: 0.18,
  recovery: 0.42,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, 0, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'mana_core',
      bone: 'core',
      at: Object.freeze([0, 0, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'crown_drop',
      bone: 'tail_1',
      at: Object.freeze([0, 0.04, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const GEL_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.35, 0.35], rz: [-0.24, 0.24] }),
  core: jointLimits('core', false, { rx: [-0.18, 0.18], ry: [-0.65, 0.65], rz: [-0.18, 0.18] }),
  inclusions: jointLimits('inclusions', false, { rx: [0, 0], ry: [0, 0], rz: [0, 0] }),
  collar: jointLimits('collar', false, { rx: [0, 0], ry: [0, 0], rz: [0, 0] }),
  arm_L: jointLimits('arm_L', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.45, 0.45] }),
  arm_R: jointLimits('arm_R', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.45, 0.45] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.32], ry: [-0.35, 0.35], rz: [-0.38, 0.38] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.40, 0.40], ry: [-0.42, 0.42], rz: [-0.46, 0.46] }),
});

const PALETTE = Object.freeze({
  gelMain: 0x2cc48d,
  gelDeep: 0x0c825a,
  gelMid: 0x1ca373,
  gelHighlight: 0x9cf0cf,
  bubble: 0xdffaf0,
  coreCrystal: 0x3abaf2,
  coreJade: 0x62f2c2,
  coreHot: 0xdcfbff,
  leafMain: 0x2a7d3e,
  leafVein: 0x1a5429,
  eyeDark: 0x083b2c,
  leather: 0x5c3920,
  leatherDark: 0x3d2413,
  brass: 0xebba34,
  brassBright: 0xffe07d,
});

function gelHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous loft profile for the plump emerald-green alchemy gel dome (y = 0..37).
const DOME_PROFILE = axialProfile([
  [-19, 5.4, 5.0, 4.8],
  [-16, 10.8, 11.4, 10.2],
  [-12, 15.6, 15.8, 14.8],
  [-7, 18.2, 18.4, 17.4],
  [-2, 19.2, 19.2, 18.2],
  [3, 19.0, 19.0, 18.0],
  [8, 17.8, 17.8, 17.0],
  [12, 15.2, 15.2, 14.4],
  [16, 10.4, 10.8, 9.8],
  [19, 5.4, 4.8, 4.8],
]);

// Continuous loft profile for the emerald dew-drop crest base (`tail_0`).
const CREST_BASE_PROFILE = axialProfile([
  [-5, 36.6, 3.6, 2.8],
  [-2, 38.2, 4.8, 3.6],
  [1, 39.0, 4.2, 3.2],
  [4, 37.6, 2.8, 2.2],
]);

// Continuous loft profile for the curled dew-drop crest tip (`tail_1`).
const CREST_TIP_PROFILE = axialProfile([
  [-6, 41.4, 2.5, 2.3],
  [-4, 43.0, 2.6, 2.5],
  [-2, 44.4, 2.1, 2.1],
  [0, 45.6, 1.4, 1.4],
]);

function shadeVerdantDome(x, y, z, v, u) {
  const n = gelHash(x + 11, y + 23, z + 37);
  if (y <= 2) return PALETTE.gelDeep;
  if (y <= 5) return Math.abs(u) > 0.72 ? PALETTE.gelMid : PALETTE.gelDeep;
  if (v > 0.80 && n > 0.42) return PALETTE.bubble;
  if (v > 0.56) return n > 0.50 ? PALETTE.gelHighlight : PALETTE.gelMain;
  if (v > 0.12) {
    if (n > 0.93 && y >= 10) return PALETTE.bubble;
    if (n < 0.08 && y <= 18) return PALETTE.gelDeep;
    return n > 0.56 ? PALETTE.gelHighlight : PALETTE.gelMain;
  }
  return n > 0.58 ? PALETTE.gelMain : PALETTE.gelMid;
}

function shadeCrestDrop(x, y, z, v) {
  const n = gelHash(x + 19, y + 7, z + 13);
  if (y >= 44 || v > 0.72) return PALETTE.bubble;
  if (v > 0.25) return n > 0.48 ? PALETTE.gelHighlight : PALETTE.gelMain;
  return PALETTE.gelMid;
}

function sculptRippledGelSkirt(draw) {
  // Continuous undulating emerald gel puddle skirt resting flush on y = 0..4
  for (let z = -21; z <= 21; z++) {
    for (let x = -22; x <= 22; x++) {
      const angle = Math.atan2(z, x);
      const ripple = 1.9 * Math.sin(angle * 6.0 + 0.4) + 0.9 * Math.cos(angle * 3.0);
      const radius = 19.8 + ripple;
      const dist = Math.hypot(x * 0.96, z * 1.03);
      if (dist > radius) continue;
      const skirtH = dist > radius - 3.8 ? Math.max(1, Math.round((radius - dist) * 1.15)) : 4;
      for (let y = 0; y <= skirtH; y++) {
        const edge = dist > radius - 2.3;
        const c = y === 0
          ? PALETTE.gelDeep
          : edge
            ? (y >= skirtH ? PALETTE.gelHighlight : PALETTE.gelMain)
            : (y <= 2 ? PALETTE.gelDeep : PALETTE.gelMid);
        draw.point(x, y, z, c);
      }
    }
  }
}

function sculptOctahedralManaCore(draw) {
  // Faceted octahedral jade-cyan mana crystal core suspended at center [0, 22, 0]
  const cy = 22;
  const rMax = 7.4;
  for (let y = cy - 8; y <= cy + 8; y++) {
    for (let z = -8; z <= 8; z++) {
      for (let x = -8; x <= 8; x++) {
        const manhattan = Math.abs(x) + Math.abs(y - cy) * 0.92 + Math.abs(z);
        if (manhattan > rMax) continue;
        const isEdge = manhattan > rMax - 1.25;
        const isCenter = manhattan < 3.4;
        const c = isCenter
          ? PALETTE.coreHot
          : isEdge
            ? (y > cy ? PALETTE.coreJade : PALETTE.coreCrystal)
            : PALETTE.coreCrystal;
        draw.point(x, y, z, c);
      }
    }
  }
}

function sculptDewBeads(draw) {
  for (const [bx, by, bz] of [
    [-14, 21, 10],
    [13, 23, 10],
    [14, 17, -11],
    [-14, 18, -10],
    [6, 31, 10],
    [-7, 30, -9],
  ]) {
    draw.rod([[bx, by, bz, 1.25], [bx, by + 1.0, bz, 0.85]], PALETTE.gelHighlight);
    draw.point(Math.round(bx), Math.round(by + 1), Math.round(bz), PALETTE.bubble);
  }
}

function applyMaterialChannel(node, channelKey) {
  if (!node || !Array.isArray(node.buffers)) return;
  for (const buf of node.buffers) {
    if (buf.materialKey === 'eye_luminous' || buf.materialKey === 'eyelid_skin') continue;
    buf.materialKey = channelKey;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'slime_elemental', rigCtx, {
    limits: GEL_JOINT_LIMITS,
    motionProfile,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions,
    lodStep: 2,
    solve(n, t, clip) {
      const sp = clip === 'run' ? 7.0 : clip === 'walk' ? 4.6 : 2.8;
      if (n.name === 'core') {
        n.rotation.y += 0.38 * Math.sin(t * 1.4);
        n.position.y += VOXEL_SIZE * 1.0 * Math.sin(t * sp);
      } else if (n.name === 'arm_L' || n.name === 'arm_R') {
        n.rotation.x += 0.18 * Math.sin(t * sp + n.side * 0.9);
        n.rotation.z += n.side * 0.12 * Math.cos(t * sp);
      } else if (n.name === 'tail_0' || n.name === 'tail_1') {
        n.rotation.z += 0.16 * Math.sin(t * sp - (n.name === 'tail_1' ? 0.6 : 0));
      }
    },
  });


  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = kernel.bone;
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
  const _w12PalLut = [[0x2cc48d, 'glass'], [0x0c825a, 'glass'], [0x1ca373, 'glass'], [0x9cf0cf, 'glass'], [0xdffaf0, 'glass'], [0x5c3920, 'fur'], [0x3d2413, 'fur'], [0xebba34, 'brass'], [0xffe07d, 'brass'], [0x3abaf2, 'emissive_rune'], [0x62f2c2, 'emissive_rune'], [0xdcfbff, 'emissive_rune'], [0x2a7d3e, 'foliage'], [0x1a5429, 'foliage']];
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
  kernel.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w12OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const bn = String(name || '');
    const primaryMat = ((n) => (n === 'core' ? 'emissive_rune' : n === 'collar' ? 'fur' : n === 'inclusions' ? 'foliage' : 'glass'))(bn);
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
        if (bn === 'collar') nextKey = (nextKey === 'brass') ? 'brass' : 'fur';
        else if (bn === 'core') nextKey = 'emissive_rune';
        else if (bn === 'inclusions') nextKey = 'foliage';
        else nextKey = 'glass';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);

  // 1. TORSO: Main translucent emerald-green alchemy gel dome + rippled skirt flush at y = 0
  part('torso', 'root', [0, 0, 0], [-23, 0, -22], [23, 39, 22], (draw) => {
    sculptRippledGelSkirt(draw);
    draw.loft(DOME_PROFILE, -19, 19, shadeVerdantDome);
    sculptDewBeads(draw);
  });

  // 2. CORE: Glowing octahedral jade-cyan mana crystal core (`emissive_rune`)
  part('core', 'torso', [0, 22, 0], [-9, 13, -9], [9, 31, 9], (draw) => {
    sculptOctahedralManaCore(draw);
  });

  // 3. INCLUSIONS: Suspended alchemy herb leaves, expressive emerald eyes & orbiting dew bubbles
  sculptBoneWithMat(kernel, 'inclusions', 'torso', [0, 22, 0], [-14, 14, -12], [14, 33, 18], (draw) => {
    draw.rod([[0, 21.2, 0, 1.8], [0, 22.8, 0, 1.8]], PALETTE.leafVein);
    // Suspended alchemy herb leaf curling on left-back side of nucleus
    draw.rod(
      [
        [-8.0, 24.0, -4.0, 1.2],
        [-6.4, 26.2, -3.0, 1.6],
        [-4.2, 28.0, -2.5, 1.4],
        [-2.4, 29.2, -2.0, 0.9],
      ],
      PALETTE.leafMain,
    );
    draw.rod([[-7.2, 25.0, -3.5, 0.6], [-3.2, 28.5, -2.2, 0.5]], PALETTE.leafVein);

    // Second small floating sprout leaf on right flank
    draw.rod(
      [
        [7.5, 18.0, 4.0, 1.0],
        [8.8, 20.0, 3.2, 1.3],
        [9.4, 21.8, 2.5, 0.9],
      ],
      PALETTE.leafMain,
    );

    // Recessed Option B eyes are sculpted below via carveOptionBEyeSocket

    // Orbiting translucent dew bubbles suspended inside the gel dome
    for (const [bx, by, bz] of [
      [-6, 28, 6],
      [7, 23, -5],
      [-5, 17, -6],
      [5, 30, 4],
      [-9, 22, 2],
      [8, 27, 3],
    ]) {
      draw.rod([[bx, by, bz, 1.15], [bx, by + 0.8, bz, 0.8]], PALETTE.bubble);
    }
  
    for (const s of [-1, 1]) {
      carveOptionBEyeSocket(draw, {
        s, ex: 5, ey: 24, ez: 16,
        irisHex: 0x59eb7a, pupilHex: 0x102818,
        glintHex: 0xf2fff8, eyelidHex: 0x2c6e3c,
      });
    }
  });

  // 4. COLLAR: Stitched leather companion hoop with engraved brass nameplate plaque on front
  part('collar', 'torso', [0, 11, 15], [-19, 7, -19], [19, 16, 19], (draw) => {
    const steps = 36;
    for (let i = 0; i < steps; i++) {
      const th = (i / steps) * Math.PI * 2;
      const cx = Math.sin(th) * 15.6;
      const cz = Math.cos(th) * 14.8;
      const c = i % 4 === 0 ? PALETTE.brass : i % 2 === 0 ? PALETTE.leather : PALETTE.leatherDark;
      draw.rod([[cx, 10.6, cz, 1.15], [cx, 11.8, cz, 1.15]], c);
    }
    // Engraved brass nameplate medallion centered on front chest (+Z)
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        if (Math.abs(dx) === 3 && Math.abs(dy) === 2) continue;
        const border = Math.abs(dx) === 3 || Math.abs(dy) === 2;
        draw.point(dx, 11 + dy, 16, border ? PALETTE.brassBright : PALETTE.brass);
      }
    }
  });

  // 5. DEW-DROP CREST (`tail_0` -> `tail_1`): Curled verdant gel topknot rising from apex
  part('tail_0', 'torso', [0, 35, -1], [-7, 33, -7], [7, 43, 6], (draw) => {
    draw.loft(CREST_BASE_PROFILE, -5, 4, shadeCrestDrop);
  });

  part('tail_1', 'tail_0', [0, 40, -2], [-5, 38, -8], [6, 48, 3], (draw) => {
    draw.loft(CREST_TIP_PROFILE, -6, 0, shadeCrestDrop);
    draw.rod(
      [
        [0.0, 45.0, -1.0, 1.2],
        [1.8, 46.2, -2.2, 0.9],
        [3.0, 45.8, -3.4, 0.7],
      ],
      PALETTE.bubble,
    );
  });

  // 6. PSEUDOPODS (`arm_L`, `arm_R`): Lofted translucent emerald gel companion arms
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`arm_${side}`, 'torso', [s * 14, 21, 2], [s * 14 - 8, 15, -3], [s * 14 + 8, 29, 14], (draw) => {
      const localProfile = axialProfile([
        [-1, 20.6, 3.2, 3.0],
        [3, 21.8, 3.4, 3.2],
        [7, 23.2, 2.9, 2.8],
        [10, 24.0, 2.0, 2.0],
      ]);
      for (let z = -1; z <= 10; z++) {
        const [cy, rx, ry] = localProfile(z);
        const cx = s * (14.2 + (z + 1) * 0.42);
        const ix0 = Math.floor(cx - rx);
        const ix1 = Math.ceil(cx + rx);
        const iy0 = Math.floor(cy - ry);
        const iy1 = Math.ceil(cy + ry);
        for (let y = iy0; y <= iy1; y++) {
          for (let x = ix0; x <= ix1; x++) {
            const nx = (x - cx) / Math.max(0.5, rx);
            const ny = (y - cy) / Math.max(0.5, ry);
            if (nx * nx + ny * ny > 1) continue;
            const col = ny > 0.55 ? PALETTE.gelHighlight : ny < -0.45 ? PALETTE.gelDeep : PALETTE.gelMain;
            draw.point(x, y, z, col);
          }
        }
      }
      draw.rod(
        [
          [s * 18.8, 24.2, 9.5, 2.0],
          [s * 19.6, 25.0, 10.8, 1.4],
        ],
        PALETTE.bubble,
      );
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = availableActions;

  // Tag Skill 13 multi-channel translucent & emissive material keys per bone
  applyMaterialChannel(handle.joints.torso, 'glass');
  applyMaterialChannel(handle.joints.arm_L, 'glass');
  applyMaterialChannel(handle.joints.arm_R, 'glass');
  applyMaterialChannel(handle.joints.tail_0, 'glass');
  applyMaterialChannel(handle.joints.tail_1, 'glass');
  applyMaterialChannel(handle.joints.core, 'emissive_rune');
  // I6-W12-R1: preserve multi-material collar (fur leather strap + brass nameplate)
  applyMaterialChannel(handle.joints.inclusions, 'foliage');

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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.25, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.25, y: 0.54, z: 0.24 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.24,
  height: 0.52,
  center: Object.freeze({ x: 0, y: 0.26, z: 0 }),
});

const FAMILIAR_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'familiar_core_touch',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.26, z: 0.18 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export function createArchetypeMeta() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '青胶魔宠',
    nameEn: 'Verdant Crystalline Gel Familiar',
    lore: '半透明翠青凝胶包裹八面魔素晶核的温顺魔宠，外层嵌有黄铜铭牌皮箍，能吞纳营地碎屑并散发柔和微光。',
    icon: `icon_${ASSET_ID}`,
    tags: ['pets', 'companion', 'creature', 'gel_familiar', 'mana_core', 'camp_cleaner'],
    rigCategory: 'floating',
    voxelSize: VOXEL_SIZE,
    combatStats: { level: 2, maxHp: 28, ac: 13, speed: 5.5 },
    enforcePlainNaming: true,
  });
}


/* Option B in-place recessed eye socket sculptor (+Z facing, LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xMin = Math.min(s * (ex - 1), s * (ex + 1));
  const xMax = Math.max(s * (ex - 1), s * (ex + 1));
  const zRim = ez;
  const zCorneaFront = ez - 1;
  const zCorneaBack = ez - 2;
  const zSocketBack = ez - 3;
  // 1. Clear outer recess in front of cornea along +Z
  if (typeof draw.clear === 'function') {
    for (let x = xMin; x <= xMax; x += 1) {
      for (let y = ey - 1; y <= ey + 1; y += 1) {
        draw.clear(x, y, zRim);
        draw.clear(x, y, zRim + 1);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let x = xMin; x <= xMax; x += 1) {
    for (let y = ey - 1; y <= ey + 1; y += 1) {
      draw.point(x, y, zSocketBack, backHex);
    }
  }
  // 3. Recessed eye_cornea (ID 30) 3x3x2 block at z = ez-2..ez-1
  for (let x = xMin; x <= xMax; x += 1) {
    for (let y = ey - 1; y <= ey + 1; y += 1) {
      const isCenter = x === s * ex && y === ey;
      const isGlint = x === s * (ex + 1) && y === ey + 1;
      const col = isGlint ? glintHex : isCenter ? pupilHex : irisHex;
      draw.point(x, y, zCorneaBack, col, 'eye_luminous');
      draw.point(x, y, zCorneaFront, col, 'eye_luminous');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim protruding to z = ez (eyelid_skin ID 31, recess = 1.0v)
  for (let x = xMin; x <= xMax; x += 1) {
    for (let z = zCorneaBack; z <= zRim; z += 1) {
      draw.point(x, ey + 2, z, eyelidHex, 'eyelid_skin');
      draw.point(x, ey + 3, z, eyelidHex, 'eyelid_skin');
      draw.point(x, ey - 2, z, eyelidHex, 'eyelid_skin');
    }
  }
}

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
    const rod = (nodes, color, matKey = 1) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44, matKey },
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.pets.wow_mounts_caravans_companions.${ASSET_ID}.name`,
  i18nLoreKey: `pack.pets.wow_mounts_caravans_companions.${ASSET_ID}.lore`,
  name: '青胶魔宠',
  nameEn: 'Verdant Crystalline Gel Familiar',
  lore: '半透明翠青凝胶包裹八面魔素晶核的温顺魔宠，外层嵌有黄铜铭牌皮箍，能吞纳营地碎屑并散发柔和微光。',
  category: 'creature',
  domain: 'pets',
  baseClass: 'ArticulatedCreatureSculptBase',
  defaultPolityId: 'neutral_mistfen_apothecary_coven',
  craftTier: MASTER,
  tags: Object.freeze([
    'pets',
    'companion',
    'creature',
    'gel_familiar',
    'mana_core',
    'camp_cleaner',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  availableActions,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    eyeProfile,
    intelligenceTier,
    emergentActions,
    rigCategory: 'floating',
    sizeTier: 'small_companion',
    bodySizeM: 0.52,
    crownHeightM: 0.54,
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    combatStats: Object.freeze({ level: 2, maxHp: 28, ac: 13, speed: 5.5 }),
    sockets: FAMILIAR_SOCKETS,
    animateStates: availableActions,
  }),
  createInstance,
  createArchetypeMeta,
  buildVisual,
  build,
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
