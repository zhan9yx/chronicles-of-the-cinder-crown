
function _w12WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            cells[i] = (g._resolveMatId(nextKey) << 24) | rgb;
          }
        }
      }
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_amber_ooze_companion.js
 * Session 5 Phase 3 (Wave P3F01 / Seat neon03) standalone Creature V3.2 module:
 * `c6_mnt_amber_ooze_companion` (pack_c6_wow_mounts_caravans_companions).
 *
 * Sculpted honey-amber translucent resin ooze companion with:
 * - Continuous `axialProfile` + `loft` pear-shaped amber gel body and flat
 *   rippled basal honey-puddle skirt grounded flush at y = 0.
 * - Enclosed glowing ancient-amber resin nucleus (`core`, `emissive_rune`)
 *   encapsulating a dark fossilized autumn leaf (`inclusions`, `plaster`)
 *   and suspended warm air bubbles.
 * - Hammered copper collar ring with stamped crimson wax seal (`collar`,
 *   `brass`), curled honey-swirl topknot (`tail_0` -> `tail_1`),
 *   and chubby resin-droplet pseudopods (`arm_L`, `arm_R`).
 * - Skill 13 multi-channel material tags (`translucent_gel`, `emissive_rune`,
 *   `brass`, `plaster`), `JointConstraints` limits, and
 *   `preset: 'gel'` `MOTION_FIT` anchored on `torso` at `[0, 0, 0]`.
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
  voxelSizeMeters: 0.0115,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5c2c18",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#ffbe44",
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
        -0.06895,
        0,
        0.161
      ],
      "max": [
        -0.03445,
        0.0345,
        0.184
      ]
    },
    "center": [
      -0.0517,
      0.01725,
      0.1725
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0115,
    "pupilShape": "GlowingCore",
    "irisHex": "#ffbe44",
    "eyelidHex": "#b86b1a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "inclusions",
    "bounds": {
      "min": [
        0.04605,
        0,
        0.161
      ],
      "max": [
        0.08055,
        0.0345,
        0.184
      ]
    },
    "center": [
      0.0633,
      0.01725,
      0.1725
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0115,
    "pupilShape": "GlowingCore",
    "irisHex": "#ffbe44",
    "eyelidHex": "#b86b1a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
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


export const ASSET_ID = 'c6_mnt_amber_ooze_companion';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.0115;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);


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
  pupilShape: 'GlowingCore',
  nocturnalDilate: false,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.96, 0.68, 0.14]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'inclusions', bounds: { min: [-0.06895, 0, 0.161], max: [-0.03445, 0.0345, 0.184] }, center: [-0.0517, 0.01725, 0.1725], facing: [0, 0, 1], voxelSize: 0.0115, pupilShape: 'GlowingCore', irisHex: '#3b1806', eyelidHex: '#b86b1a', nocturnal: false },
  { side: 'R', bone: 'inclusions', bounds: { min: [0.04605, 0, 0.161], max: [0.08055, 0.0345, 0.184] }, center: [0.0633, 0.01725, 0.1725], facing: [0, 0, 1], voxelSize: 0.0115, pupilShape: 'GlowingCore', irisHex: '#3b1806', eyelidHex: '#b86b1a', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'gel',
  intelligenceTier: 'Instinct',
  attackStyle: 'slime_body_slam',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'floating_ethereal',
  idle: 'coil',
  strideHz: 0.92,
  breathHz: 0.62,
  breath: 0.014,
  sway: 0.058,
  lateral: 0.024,
  counter: 0.038,
  tailLag: 0.48,
  crestLag: 0.24,
  curiosity: 0.14,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.42,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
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
      id: 'resin_core',
      bone: 'core',
      at: Object.freeze([0, 0, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'crown_swirl',
      bone: 'tail_1',
      at: Object.freeze([0, 0.04, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const OOZE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.35, 0.35], rz: [-0.24, 0.24] }),
  core: jointLimits('core', false, { rx: [-0.18, 0.18], ry: [-0.65, 0.65], rz: [-0.18, 0.18] }),
  inclusions: jointLimits('inclusions', false, { rx: [-0.12, 0.12], ry: [-0.2, 0.2], rz: [-0.12, 0.12] }),
  collar: jointLimits('collar', false, { rx: [0, 0], ry: [0, 0], rz: [0, 0] }),
  arm_L: jointLimits('arm_L', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.45, 0.45] }),
  arm_R: jointLimits('arm_R', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.45, 0.45] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.32], ry: [-0.35, 0.35], rz: [-0.38, 0.38] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.4, 0.4], ry: [-0.42, 0.42], rz: [-0.46, 0.46] }),
});

const PAL = Object.freeze({
  amberMain: 0xeb9816,
  resinDark: 0xa84f0c,
  honeyDeep: 0x873d08,
  amberGold: 0xf8cb46,
  honeyRim: 0xffdf6b,
  sunSpark: 0xfef2a8,
  bubbleGlint: 0xfff8cc,
  coreGlow: 0xffd24a,
  coreHot: 0xfff5b8,
  fossilLeaf: 0x7c2d16,
  fossilVein: 0x541d0e,
  eyeDark: 0x3b1806,
  copper: 0xb86832,
  copperBright: 0xd98a4e,
  copperShade: 0x7d431e,
  waxSeal: 0xb82620,
  waxDeep: 0x8a1a16,
  waxGlint: 0xe0483c,
});

function resinHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous loft profile for the plump pear-shaped honey-amber gel dome (y = 0..36).
const DOME_PROFILE = axialProfile([
  [-19, 5.2, 5.0, 4.8],
  [-16, 10.6, 11.4, 10.0],
  [-12, 15.2, 15.8, 14.6],
  [-7, 17.8, 18.4, 17.0],
  [-2, 18.8, 19.2, 17.8],
  [3, 18.6, 19.0, 17.6],
  [8, 17.4, 17.8, 16.6],
  [12, 14.8, 15.2, 14.2],
  [16, 10.2, 10.8, 9.6],
  [19, 5.2, 4.8, 4.8],
]);

// Continuous loft profile for the inner glowing amber resin nucleus (strictly inside dome).
const CORE_PROFILE = axialProfile([
  [-7, 21.0, 2.6, 2.8],
  [-4, 21.4, 5.6, 6.0],
  [0, 21.8, 6.8, 7.2],
  [4, 21.4, 5.6, 6.0],
  [7, 21.0, 2.6, 2.8],
]);

// Continuous loft profile for the curled honey-swirl topknot base (`tail_0`).
const TOPKNOT_BASE_PROFILE = axialProfile([
  [-5, 36.2, 3.6, 2.8],
  [-2, 37.8, 5.0, 3.6],
  [1, 38.6, 4.4, 3.2],
  [4, 37.2, 3.0, 2.2],
]);

// Continuous loft profile for the curled honey-swirl tip (`tail_1`).
const TOPKNOT_TIP_PROFILE = axialProfile([
  [-6, 41.0, 2.6, 2.4],
  [-4, 42.6, 2.8, 2.6],
  [-2, 44.0, 2.2, 2.2],
  [0, 45.2, 1.5, 1.5],
]);

function shadeAmberDome(x, y, z, v, u) {
  const n = resinHash(x + 11, y + 23, z + 37);
  if (y <= 2) return PAL.honeyDeep;
  if (y <= 5) return Math.abs(u) > 0.72 ? PAL.resinDark : PAL.honeyDeep;
  // Bright crown highlight and translucent amber meniscus
  if (v > 0.80 && n > 0.42) return PAL.sunSpark;
  if (v > 0.56) return n > 0.50 ? PAL.honeyRim : PAL.amberGold;
  if (v > 0.12) {
    // Suspended warm golden shimmer flecks inside the amber gel
    if (n > 0.93 && y >= 10) return PAL.bubbleGlint;
    if (n < 0.08 && y <= 18) return PAL.resinDark;
    return n > 0.56 ? PAL.amberGold : PAL.amberMain;
  }
  return n > 0.58 ? PAL.amberMain : PAL.resinDark;
}

function shadeAmberCore(x, y, z, v) {
  const r = Math.hypot(x, y - 21.8, z);
  const n = resinHash(x + 5, y + 17, z + 29);
  if (r < 3.6 || v > 0.65) return n > 0.45 ? PAL.coreHot : PAL.sunSpark;
  if (r < 5.4) return n > 0.5 ? PAL.coreGlow : PAL.amberGold;
  return PAL.amberMain;
}

function shadeHoneySwirl(x, y, z, v) {
  const n = resinHash(x + 19, y + 7, z + 13);
  if (y >= 43 || v > 0.72) return PAL.sunSpark;
  if (v > 0.25) return n > 0.48 ? PAL.honeyRim : PAL.amberGold;
  return PAL.amberMain;
}

function sculptBasalHoneyPuddle(draw) {
  // Continuous flat rippled honey-puddle skirt resting flush on y = 0..4
  for (let z = -21; z <= 21; z++) {
    for (let x = -22; x <= 22; x++) {
      const angle = Math.atan2(z, x);
      const ripple = 1.8 * Math.sin(angle * 7.0) + 0.9 * Math.cos(angle * 4.0 + 0.6);
      const radius = 19.6 + ripple;
      const dist = Math.hypot(x * 0.96, z * 1.03);
      if (dist > radius) continue;
      const skirtH = dist > radius - 3.8 ? Math.max(1, Math.round((radius - dist) * 1.15)) : 4;
      for (let y = 0; y <= skirtH; y++) {
        const edge = dist > radius - 2.3;
        const c = y === 0
          ? PAL.honeyDeep
          : edge
            ? (y >= skirtH ? PAL.amberGold : PAL.amberMain)
            : (y <= 2 ? PAL.resinDark : PAL.amberMain);
        draw.point(x, y, z, c);
      }
    }
  }
}

function sculptSurfaceDroplets(draw) {
  // Warm amber resin dew beads clinging to the gel flanks
  for (const [bx, by, bz] of [
    [-14, 21, 10],
    [13, 23, 10],
    [14, 17, -11],
    [-14, 18, -10],
    [6, 30, 10],
    [-7, 29, -9],
  ]) {
    draw.rod([[bx, by, bz, 1.3], [bx, by + 1.1, bz, 0.9]], PAL.honeyRim);
    draw.point(Math.round(bx), Math.round(by + 1), Math.round(bz), PAL.sunSpark);
  }
}

function applyMaterialChannel(node, channelKey) {
  if (!node || !Array.isArray(node.buffers)) return;
  for (const buf of node.buffers) {
    if (buf.materialKey === 'eye_luminous' || buf.materialKey === 'eyelid_skin') continue;
    buf.materialKey = channelKey;
  }
}

function buildAmberOozeRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, VOXEL_SIZE, 'slime_elemental', rigCtx, {
    limits: OOZE_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      const sp = clip === 'run' ? 7.2 : clip === 'walk' ? 4.8 : 2.8;
      if (n.name === 'core') {
        n.rotation.y += 0.35 * Math.sin(t * 1.3);
        n.position.y += VOXEL_SIZE * 1.1 * Math.sin(t * sp);
      } else if (n.name === 'arm_L' || n.name === 'arm_R') {
        n.rotation.x += 0.18 * Math.sin(t * sp + n.side * 0.9);
        n.rotation.z += n.side * 0.12 * Math.cos(t * sp);
      } else if (n.name === 'tail_0' || n.name === 'tail_1') {
        n.rotation.z += 0.16 * Math.sin(t * sp - (n.name === 'tail_1' ? 0.6 : 0));
      }
    },
  });
  _w12WrapBones(kernel, (b) => b === 'core' ? 'emissive_rune' : (b === 'collar' ? 'brass' : (b === 'inclusions' ? 'foliage' : 'glass')), (b, r, g, bl, p) => {
      if (b === 'core') return 'emissive_rune';
      if (b === 'collar') return (r > 150 && g < 75 && bl < 75) ? 'glaze' : 'brass';
      if (b === 'inclusions') return (r > 220 && g > 200 && bl > 150) ? 'glaze' : 'foliage';
      return 'glass';
    });

  const part = sculptor(kernel);

  // 1. TORSO: Main translucent honey-amber gel dome + grounded basal puddle skirt (pivot at y = 0)
  part('torso', 'root', [0, 0, 0], [-23, 0, -22], [23, 38, 22], (draw) => {
    sculptBasalHoneyPuddle(draw);
    draw.loft(DOME_PROFILE, -19, 19, shadeAmberDome);
    sculptSurfaceDroplets(draw);
  });

  // 2. CORE: Glowing ancient-amber resin nucleus suspended inside the dome (`emissive_rune`)
  part('core', 'torso', [0, 22, 0], [-9, 13, -9], [9, 31, 9], (draw) => {
    draw.loft(CORE_PROFILE, -7, 7, shadeAmberCore);
  });

  // 3. INCLUSIONS: Fossilized autumn leaf inside core, expressive dark-amber eyes & suspended bubbles
  sculptMatBone(kernel, 'inclusions', 'torso', [0, 22, 0], [-14, 15, -12], [14, 33, 18], (draw) => {
    // Encapsulated fossilized autumn leaf silhouette across the nucleus center
    draw.rod(
      [
        [-3.0, 18.5, 0.0, 1.3],
        [-0.8, 21.2, 0.5, 1.8],
        [1.4, 23.6, 0.4, 1.6],
        [3.2, 25.4, 0.0, 1.0],
      ],
      PAL.fossilLeaf,
    );
    draw.rod([[-2.2, 19.6, 0.4, 0.7], [2.4, 24.4, 0.4, 0.6]], PAL.fossilVein);

    // Option B micro-recessed dark-resin bead eyes with glowing core & amber eyelid rim
    for (const s of [-1, 1]) {
      for (let bx = 4; bx <= 6; bx++) {
        for (let by = 22; by <= 24; by++) {
          draw.clear(s * bx, by, 16);
          draw.clear(s * bx, by, 17);
          draw.point(s * bx, by, 13, PAL.eyeDark);
        }
      }
      for (let bx = 4; bx <= 6; bx++) {
        for (let by = 22; by <= 24; by++) {
          draw.point(s * bx, by, 14, PAL.eyeDark, 'eye_luminous');
          draw.point(s * bx, by, 15, bx === 6 && by === 24 ? PAL.bubbleGlint : PAL.eyeDark, 'eye_luminous');
        }
      }
      for (let bx = 4; bx <= 6; bx++) {
        draw.point(s * bx, 25, 14, PAL.fossilLeaf, 'eyelid_skin');
        draw.point(s * bx, 25, 15, PAL.fossilLeaf, 'eyelid_skin');
        draw.point(s * bx, 25, 16, PAL.fossilLeaf, 'eyelid_skin');
      }
    }

    // Suspended crisp air bubbles orbiting the nucleus inside the gel cavity
    for (const [bx, by, bz] of [
      [-6, 27, 6],
      [7, 22, -5],
      [-5, 18, -6],
      [5, 29, 4],
      [-8, 24, -2],
      [8, 26, 3],
    ]) {
      draw.rod([[bx, by, bz, 1.15], [bx, by + 0.8, bz, 0.8]], PAL.bubbleGlint);
    }
  });

  // 4. COLLAR: Hammered copper companion ring & stamped crimson wax seal on front-right hip
  part('collar', 'torso', [0, 12, 15], [-19, 8, -19], [19, 17, 19], (draw) => {
    const steps = 36;
    for (let i = 0; i < steps; i++) {
      const th = (i / steps) * Math.PI * 2;
      const cx = Math.sin(th) * 15.6;
      const cz = Math.cos(th) * 14.8;
      const c = i % 3 === 0 ? PAL.copperBright : i % 3 === 1 ? PAL.copper : PAL.copperShade;
      draw.rod([[cx, 11.4, cz, 1.35], [cx, 12.6, cz, 1.35]], c);
    }
    // Stamped crimson wax seal medallion on front-right hip
    draw.rod([[9.0, 12.0, 13.4, 2.8], [9.6, 12.0, 14.8, 2.2]], PAL.waxSeal);
    draw.rod([[9.2, 12.0, 15.2, 1.2], [9.2, 12.4, 15.4, 0.9]], PAL.waxDeep);
    draw.point(9, 13, 16, PAL.waxGlint);
  });

  // 5. TOPKNOT (`tail_0` -> `tail_1`): Curled honey-swirl crown rising smoothly from dome apex
  part('tail_0', 'torso', [0, 35, -1], [-7, 33, -7], [7, 43, 6], (draw) => {
    draw.loft(TOPKNOT_BASE_PROFILE, -5, 4, shadeHoneySwirl);
  });

  part('tail_1', 'tail_0', [0, 40, -2], [-5, 38, -8], [6, 48, 3], (draw) => {
    draw.loft(TOPKNOT_TIP_PROFILE, -6, 0, shadeHoneySwirl);
    draw.rod(
      [
        [0.0, 44.6, -1.0, 1.2],
        [1.8, 45.8, -2.2, 0.9],
        [3.0, 45.4, -3.4, 0.7],
      ],
      PAL.sunSpark,
    );
  });

  // 6. PSEUDOPODS (`arm_L`, `arm_R`): Lofted chubby resin-droplet companion arms
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`arm_${side}`, 'torso', [s * 14, 21, 2], [s * 14 - 8, 15, -3], [s * 14 + 8, 29, 14], (draw) => {
      const localProfile = axialProfile([
        [-1, 20.6, 3.2, 3.0],
        [3, 21.8, 3.4, 3.2],
        [7, 23.2, 2.9, 2.8],
        [10, 24.0, 2.0, 2.0],
      ]);
      // Sweep loft along Z offset outward by s * 15..19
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
            const col = ny > 0.55 ? PAL.honeyRim : ny < -0.45 ? PAL.resinDark : PAL.amberGold;
            draw.point(x, y, z, col);
          }
        }
      }
      // Rounded honey droplet tip
      draw.rod(
        [
          [s * 18.8, 24.2, 9.5, 2.0],
          [s * 19.6, 25.0, 10.8, 1.4],
        ],
        PAL.sunSpark,
      );
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;

  // Tag Skill 13 special material channels per bone
  applyMaterialChannel(handle.joints.torso, 'glass');
  applyMaterialChannel(handle.joints.arm_L, 'glass');
  applyMaterialChannel(handle.joints.arm_R, 'glass');
  applyMaterialChannel(handle.joints.tail_0, 'glass');
  applyMaterialChannel(handle.joints.tail_1, 'glass');
  applyMaterialChannel(handle.joints.core, 'emissive_rune');
  // collar ('brass'+'glaze') & inclusions ('foliage'+'glaze'+'eye_cornea'+'eyelid_skin') already carry canonical buffer keys

  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildAmberOozeRig(ASSET_ID, ctx);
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

const AMBER_OOZE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '琥珀软泥宠',
  nameEn: 'Amber Resin-Core Ooze Companion',
  rigCategory: 'slime_elemental',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildAmberOozeRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '琥珀软泥宠',
  nameEn: 'Amber Resin-Core Ooze Companion',
  lore: '色泽如蜜糖松脂的暖黄软泥随行宠，体内悬浮古树琥珀魔核与小气泡，遇冷会凝结加厚替主人暖手照明。',
  category: 'creature',
  domain: 'pets',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'concord_emerald_bough',
  tags: Object.freeze([
    'pets',
    'companion',
    'creature',
    'amber_ooze',
    'resin_familiar',
    'warm_lantern',
    'glass',
    'emissive_rune',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 44,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['glass', 'glaze', 'emissive_rune', 'brass', 'plaster', 'foliage']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'slime_elemental',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'amber_ooze_companion',
    animateStates: AVAILABLE_ACTIONS,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'familiar_core_touch',
      socketType: 'pet_interact',
      localPosition: Object.freeze({ x: 0, y: 0.38, z: 0.2 }),
    }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: AMBER_OOZE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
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
