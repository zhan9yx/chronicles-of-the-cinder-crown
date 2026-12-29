/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_yellowbelly_pond_loach.js
 * Creature V3.2 freshwater benthic module: Yellow-Belly Pond Loach (黄腹泥鳅, c7_life_yellowbelly_pond_loach).
 * Slender cylindrical benthic loach with olive-brown densely mottled back, warm pale-yellow belly,
 * multiple pairs of short sensory mouth barbels, articulated benthic mouth via oralSculpt,
 * continuous 8-segment flexible spine (spine_0..spine_4 + tail_0..tail_2), paired pectoral and
 * pelvic fins, rear-set small dorsal fin, and rounded fan caudal fin grounded flush at y = 0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0055,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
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
        -0.01105,
        0.0055,
        0.0495
      ],
      "max": [
        -0.00555,
        0.0165,
        0.0605
      ]
    },
    "center": [
      -0.0083,
      0.011,
      0.055
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0055,
    "pupilShape": "Round",
    "irisHex": "#e3bd44",
    "eyelidHex": "#4c5436",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e3bd44",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.01095,
        0.0055,
        0.0495
      ],
      "max": [
        0.01645,
        0.0165,
        0.0605
      ]
    },
    "center": [
      0.0137,
      0.011,
      0.055
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0055,
    "pupilShape": "Round",
    "irisHex": "#e3bd44",
    "eyelidHex": "#4c5436",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e3bd44",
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


export const ASSET_ID = 'c7_life_yellowbelly_pond_loach';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0055;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_charge',
  'attack_bite',
  'attack_tail_sweep',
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.18,
  moodTint: Object.freeze([0.89, 0.74, 0.27]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.01105, 0.0055, 0.0495], max: [-0.00555, 0.0165, 0.0605] }, center: [-0.0083, 0.011, 0.055], facing: [-1, 0, 0], voxelSize: 0.0055, pupilShape: 'Round', irisHex: '#e3bd44', eyelidHex: '#4c5436', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.01095, 0.0055, 0.0495], max: [0.01645, 0.0165, 0.0605] }, center: [0.0137, 0.011, 0.055], facing: [1, 0, 0], voxelSize: 0.0055, pupilShape: 'Round', irisHex: '#e3bd44', eyelidHex: '#4c5436', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'coil',
  tailLag: 0.82,
  strideHz: 1.9,
  sway: 0.07,
  breathHz: 0.7,
  breath: 0.005,
  jawOpen: 0.34,
  windup: 0.22,
  strike: 0.12,
  recovery: 0.28,
  availableActions: AVAILABLE_ACTIONS,
});

const LOACH_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.24, 0.24], ry: [-0.32, 0.32], rz: [-0.16, 0.16], bend: 0.32 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.2, 0.2], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.36 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.22, 0.22], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.4 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.24, 0.24], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.44 }),
  spine_4: jointLimits('spine_4', false, { rx: [-0.24, 0.24], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.48 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.26], ry: [-0.52, 0.52], rz: [-0.2, 0.2], bend: 0.54 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.26], ry: [-0.56, 0.56], rz: [-0.22, 0.22], bend: 0.58 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.62, 0.62], rz: [-0.24, 0.24], bend: 0.64 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.46, 0.46], ry: [-0.5, 0.5], rz: [-0.55, 0.55] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.46, 0.46], ry: [-0.5, 0.5], rz: [-0.55, 0.55] }),
  pelvic_fin_L: jointLimits('pelvic_fin_L', false, { rx: [-0.36, 0.36], ry: [-0.38, 0.38], rz: [-0.4, 0.4] }),
  pelvic_fin_R: jointLimits('pelvic_fin_R', false, { rx: [-0.36, 0.36], ry: [-0.38, 0.38], rz: [-0.4, 0.4] }),
  dorsal_fin: jointLimits('dorsal_fin', false, { rx: [-0.2, 0.2], ry: [-0.3, 0.3], rz: [-0.32, 0.32] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -9 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 16 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Olive-brown back densely mottled with dark cloud spots
  backOlive: 0x524732,
  backWarm: 0x735e3c,
  backMid: 0x625136,
  mottleDark: 0x26221c,
  mottleUmber: 0x3b3225,
  // Warm pale-yellow to golden loach belly
  bellyBright: 0xfbe585,
  bellyYellow: 0xf4cc44,
  bellyGold: 0xdfb234,
  // Sensory mouth barbels & gill accent
  barbelWarm: 0xc99c5e,
  barbelTip: 0xebd09b,
  gillShadow: 0x382d22,
  // Rounded translucent-amber fins with dark speckles & golden edge
  finAmber: 0xa67335,
  finPale: 0xcfa45a,
  finEdge: 0xf8df7a,
  finSpot: 0x2e261d,
  // Small golden-ringed dark loach eyes
  eyeGold: 0xe3bd44,
  eyePupil: 0x141315,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x6b3a44,
  palate: 0xa65f68,
  gum: 0x2e2420,
  tongue: 0xe3a8ad,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function loachShade(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Signature black caudal-base spot right above the tail peduncle (z = -31..-28, ny > 0.25)
  if (z >= -31 && z <= -28 && ny > 0.2 && Math.abs(nx) > 0.35) {
    return PAL.mottleDark;
  }
  // Gill slit behind head (z = 21)
  if (z === 21 && Math.abs(nx) > 0.6 && ny < 0.2) return PAL.gillShadow;
  // Warm pale-yellow ventral belly
  if (ny < -0.25) {
    return ny < -0.55 ? PAL.bellyBright : h > 0.5 ? PAL.bellyYellow : PAL.bellyGold;
  }
  // Olive-brown dorsal & lateral flanks densely mottled with dark cloud blotches
  const cloud = Math.sin(z * 0.42 + x * 0.65) * Math.cos(z * 0.24 - y * 0.55);
  if (cloud > 0.42 || h > 0.8) {
    return cloud > 0.65 || h > 0.9 ? PAL.mottleDark : PAL.mottleUmber;
  }
  if (ny > 0.35) return h > 0.55 ? PAL.backOlive : PAL.backMid;
  return h > 0.5 ? PAL.backWarm : PAL.backMid;
}

function buildBodyProfile() {
  // Slender cylindrical pond loach (rx ~ ry along the trunk, gently compressed at tail peduncle)
  return axialProfile([
    [-34, 9.0, 1.3, 2.6],
    [-26, 9.0, 2.0, 3.0],
    [-18, 9.0, 2.8, 3.4],
    [-8, 9.0, 3.4, 3.8],
    [2, 9.0, 3.8, 4.0],
    [12, 9.0, 3.9, 4.1],
    [20, 9.0, 3.8, 4.0],
    [27, 8.8, 3.3, 3.5],
    [32, 8.4, 2.5, 2.7],
    [35, 8.0, 1.7, 1.9],
    [37, 7.8, 1.1, 1.2],
  ]);
}

function buildLoachRig(id = ASSET_ID, ctx = {}) {
  const profile = buildBodyProfile();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated benthic mud-foraging mouth via oralSculpt
  const hinge = [0, 7, 28];
  const mouth = oralSculpt(profile, {
    hinge,
    lip: (z) => 7.2 + 0.04 * (z - 28),
    tip: 36,
    baleen: false,
    skin: loachShade,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugHead = loftSocketPlug(profile, 20, -1, 0.32, 2);
  const plugS1 = loftSocketPlug(profile, 11, 1, 0.34, 2);
  const plugS2 = loftSocketPlug(profile, 2, 1, 0.36, 2);
  const plugS3 = loftSocketPlug(profile, -8, 1, 0.4, 2);
  const plugS4 = loftSocketPlug(profile, -17, 1, 0.42, 2);
  const plugT0 = loftSocketPlug(profile, -25, 1, 0.46, 2);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: { ...mouth.meta, back: 30, tip: 35 },
    limits: LOACH_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  {
    const _origBone = kernel.bone.bind(kernel);
    const _LOACH_BARBEL_HEX = new Set([PAL.barbelWarm, PAL.barbelTip, PAL.gum, PAL.palate, PAL.tongue, PAL.gillShadow]);
    const _w13Primary = (bn) => {
      if (bn === 'dorsal_fin' || bn === 'fin_L' || bn === 'fin_R' || bn.startsWith('pelvic_fin_') || bn === 'tail_2') return 'scale';
      return 'skin_living';
    };
    const _w13Classify = (bn, rgb, _x, _y, _z, _dims, p) => {
      if (bn === 'head' && _LOACH_BARBEL_HEX.has(rgb)) return 'skin_living';
      return p;
    };
    kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let z = 0; z < dz; z++) {
            for (let y = 0; y < dy; y++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + y * dx + z * dx * dy;
                const val = cells[idx];
                if (!val || (val >>> 24) !== 1) continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _p) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

  const part = sculptor(kernel);

  // 1. SPINE_0 (anterior cylindrical trunk behind gills, z = 11..21)
  part('spine_0', 'root', [0, 9, 16], [-6, 3, 6], [6, 15, 26], (draw) => {
    draw.loft(profile, 11, 21, loachShade, { capStart: true, capEnd: true });
  });

  // 2. HEAD (blunt snout, small high-set golden eyes, 3 pairs of short sensory barbels, oralSculpt mouth)
  partMat(kernel.bone, 'head', 'spine_0', [0, 9, 20], [-7, 3, plugHead.from], [7, 15, 41], (draw) => {
    plugHead.draw(draw.loft, PAL.backOlive);
    draw.loft(profile, 20, 36, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return loachShade(x, y, z, v, u);
      }
      return c;
    });

    // Option B micro-recessed high-set golden-ringed loach eyes seated flush on dorsal skull
    for (const s of [-1, 1]) {
      for (const y of [10, 11]) {
        for (const z of [29, 30]) {
          draw.clear(s * 4, y, z);
          draw.clear(s * 3, y, z);
          draw.point(s * 1, y, z, PAL.eyePupil);
          const col = y === 10 && z === 30 ? PAL.eyePupil : y === 11 && z === 30 ? PAL.eyeGlint : PAL.eyeGold;
          draw.point(s * 2, y, z, col, 'eye_cornea');
        }
      }
      for (const z of [28, 29, 30, 31]) {
        draw.point(s * 1, 12, z, 0x4c5436, 'eyelid_skin');
        draw.point(s * 2, 12, z, 0x4c5436, 'eyelid_skin');
      }
    }

    // Three pairs of short sensory mud-foraging barbels around the snout & mouth corners
    for (const s of [-1, 1]) {
      // Pair 1: Anterior rostral barbels pointing forward-downward
      draw.rod(
        [
          [s * 1.2, 7.6, 36.2, 0.65],
          [s * 2.4, 6.2, 39.2, 0.55],
        ],
        (x, y, z) => (z >= 38 ? PAL.barbelTip : PAL.barbelWarm),
      );
      // Pair 2: Lateral maxillary corner barbels sweeping outward-downward
      draw.rod(
        [
          [s * 2.0, 7.4, 34.4, 0.7],
          [s * 4.8, 6.0, 36.4, 0.55],
        ],
        (x) => (Math.abs(x) >= 4 ? PAL.barbelTip : PAL.barbelWarm),
      );
      // Pair 3: Short ventral chin feeler barbels
      draw.rod(
        [
          [s * 1.4, 6.6, 33.2, 0.6],
          [s * 2.8, 4.8, 34.2, 0.5],
        ],
        PAL.barbelTip,
      );
    }
    // Interior-only sealed throat bulkhead (z = 28) & enclosed vaulted upper palate (z = 32)
    for (let x = -2; x <= 2; x++) {
      for (let y = 5; y <= 9; y++) draw.point(x, y, 28, mouth.meta.throat);
      draw.point(x, 4, 28, PAL.bellyYellow);
    }
    for (const s of [-1, 1]) {
      for (let y = 5; y <= 9; y++) draw.point(s * 3, y, 28, loachShade(s * 3, y, 28, 0, s));
    }
    for (let y = 3; y < 10; y++) draw.clear(0, y, 32);
    draw.point(0, 10, 32, mouth.meta.palate);
    draw.point(0, 11, 32, loachShade(0, 11, 32, 0.8, 0));
    for (const s of [-1, 1]) {
      for (let y = 3; y < 8; y++) draw.clear(s, y, 32);
      for (let y = 8; y <= 10; y++) draw.point(s, y, 32, loachShade(s, y, 32, 0.2, s * 0.4));
      for (let y = 3; y < 7; y++) draw.clear(s * 2, y, 32);
      for (let y = 7; y <= 10; y++) draw.point(s * 2, y, 32, loachShade(s * 2, y, 32, 0.0, s * 0.8));
    }
    draw.point(0, 10, 33, loachShade(0, 10, 33, 0.8, 0));
  });

  // 3. JAW (articulated ventral mud-foraging lower jaw)
  partMat(kernel.bone, 'jaw', 'head', hinge, [-4, 4, 29], [4, 10, 37], (draw) => {
    draw.loft(profile, 29, 35, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return loachShade(x, y, z, v, u);
      return c;
    });
    for (let y = 7; y <= 10; y++) draw.clear(0, y, 32);
    draw.point(0, 5, 32, PAL.bellyYellow);
    draw.point(0, 6, 32, PAL.tongue);
    for (const s of [-1, 1]) {
      for (let y = 7; y <= 10; y++) draw.clear(s, y, 32);
      draw.point(s, 5, 32, PAL.bellyYellow);
      draw.point(s, 6, 32, PAL.bellyYellow);
      for (let y = 9; y <= 10; y++) draw.clear(s * 2, y, 32);
      for (let y = 5; y <= 8; y++) draw.point(s * 2, y, 32, PAL.bellyGold);
    }
    draw.point(0, 6, 33, PAL.bellyYellow);
  });

  // 4-5. ROUNDED PECTORAL FINS (`fin_L`, `fin_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -12 : 0;
    const x1 = s < 0 ? 0 : 12;
    part(`fin_${tag}`, 'spine_0', [s * 4, 6, 19], [x0, 2, 10], [x1, 10, 21], (draw) => {
      draw.rod([[s * 1.8, 7.6, 18.5, 1.8], [s * 4.2, 6.2, 19.0, 1.4]], PAL.finAmber);
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const x = Math.round(s * (4 + t * 6.5));
        const y = Math.round(6.2 - t * 2.2);
        const zLead = Math.round(19.5 - t * 2.5);
        const chord = Math.max(2, Math.round(5.5 * Math.sin((t * 0.8 + 0.15) * Math.PI)));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const col = dz === chord ? PAL.finEdge : dz === 0 ? PAL.finPale : PAL.finAmber;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 6. SPINE_1 (mid-anterior cylindrical segment, z = 2..11)
  part('spine_1', 'spine_0', [0, 9, 11], [-5, 4, -3], [5, 14, plugS1.to + 1], (draw) => {
    plugS1.draw(draw.loft, PAL.backMid);
    draw.loft(profile, 2, 11, loachShade, { capStart: true, capEnd: true });
  });

  // 7. SPINE_2 (mid-body supporting rear-set small dorsal fin & paired pelvic fins, z = -8..2)
  part('spine_2', 'spine_1', [0, 9, 2], [-5, 4, -13], [5, 14, plugS2.to + 1], (draw) => {
    plugS2.draw(draw.loft, PAL.backMid);
    draw.loft(profile, -8, 2, loachShade, { capStart: true, capEnd: true });
  });

  // 8. DORSAL_FIN (small rounded rear-set loach dorsal fin with fine dark speckles)
  part('dorsal_fin', 'spine_2', [0, 13, -3], [-2, 11, -13], [2, 21, 1], (draw) => {
    for (let z = -11; z <= -1; z++) {
      const t = (-1 - z) / 10;
      const h = Math.round(Math.sin(t * Math.PI) * 5.8 + 1.4);
      for (let dy = 0; dy <= h; dy++) {
        const y = 12 + dy;
        const isSpot = dy > 1 && dy < h && (z + dy) % 3 === 0;
        const col = dy === h ? PAL.finEdge : isSpot ? PAL.finSpot : PAL.finAmber;
        draw.point(0, y, z, col);
      }
    }
  });

  // 9-10. PAIRED PELVIC FINS (`pelvic_fin_L`, `pelvic_fin_R`) touching y = 0 cleanly for dual-LOD grounding
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -8 : 0;
    const x1 = s < 0 ? 0 : 8;
    part(`pelvic_fin_${tag}`, 'spine_2', [s * 2, 5, -4], [x0, 0, -12], [x1, 7, -1], (draw) => {
      for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        const x = Math.round(s * (1 + t * 4.5));
        const yBot = Math.max(0, Math.round(4.5 - t * 4.5));
        const zLead = Math.round(-3 - t * 2.5);
        const chord = Math.max(2, Math.round(4.5 * (1 - t * 0.2)));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const col = dz === chord ? PAL.finEdge : dz === 0 ? PAL.finPale : PAL.finAmber;
          draw.point(x, yBot, z, col);
          if (yBot + 1 <= 5) draw.point(x, yBot + 1, z, PAL.finPale);
        }
      }
    });
  }

  // 11. SPINE_3 (mid-posterior slender segment, z = -17..-8)
  part('spine_3', 'spine_2', [0, 9, -8], [-5, 4, -22], [5, 14, plugS3.to + 1], (draw) => {
    plugS3.draw(draw.loft, PAL.backOlive);
    draw.loft(profile, -17, -8, loachShade, { capStart: true, capEnd: true });
  });

  // 12. SPINE_4 (posterior segment with small rounded anal fin, z = -25..-17)
  part('spine_4', 'spine_3', [0, 9, -17], [-4, 2, -27], [4, 14, plugS4.to + 1], (draw) => {
    plugS4.draw(draw.loft, PAL.backOlive);
    draw.loft(profile, -25, -17, loachShade);
    // Small rounded ventral anal fin
    for (let z = -24; z <= -18; z++) {
      const t = (-18 - z) / 6;
      const depth = Math.round(Math.sin(t * Math.PI) * 3.4 + 1.0);
      for (let dy = 0; dy <= depth; dy++) {
        draw.point(0, 6 - dy, z, dy === depth ? PAL.finEdge : PAL.finAmber);
      }
    }
  });

  // 13. TAIL_0 (slightly compressed caudal peduncle with dorsal/ventral adipose keel, z = -34..-25)
  part('tail_0', 'spine_4', [0, 9, -25], [-4, 4, -35], [4, 14, plugT0.to + 1], (draw) => {
    plugT0.draw(draw.loft, PAL.backOlive);
    draw.loft(profile, -34, -25, loachShade);
  });

  // 14. TAIL_1 (inner half of rounded fan caudal fin, z = -41..-33)
  part('tail_1', 'tail_0', [0, 9, -34], [-2, 3, -44], [2, 15, -32], (draw) => {
    for (let z = -43; z <= -33; z++) {
      const t = (-33 - z) / 8;
      const halfH = Math.round(2.6 + t * 2.8);
      for (let dy = -halfH; dy <= halfH; dy++) {
        const y = 9 + dy;
        const isDot = z % 2 === 0 && Math.abs(dy) % 2 === 1;
        const col = Math.abs(dy) === halfH ? PAL.finEdge : isDot ? PAL.finSpot : PAL.finAmber;
        draw.point(0, y, z, col);
        if ((t < 0.3 && Math.abs(dy) <= 1) || (z <= -38 && Math.abs(dy) <= 2)) {
          draw.point(-1, y, z, z <= -38 ? PAL.finAmber : PAL.backMid);
          draw.point(1, y, z, z <= -38 ? PAL.finAmber : PAL.backMid);
        }
      }
    }
  });

  // 15. TAIL_2 (rounded fan caudal fin tip with speckled vertical bars & golden rim, z = -49..-40)
  part('tail_2', 'tail_1', [0, 9, -41], [-2, 2, -50], [2, 16, -37], (draw) => {
    for (let z = -42; z <= -38; z++) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -1; dx <= 1; dx++) draw.point(dx, 9 + dy, z, PAL.finAmber);
      }
    }
    for (let z = -49; z <= -40; z++) {
      const t = (-40 - z) / 9;
      // Rounded semicircular fan contour (no fork notch)
      const halfH = Math.max(1, Math.round(5.4 * Math.sqrt(Math.max(0.05, 1 - t * t * 0.92))));
      for (let dy = -halfH; dy <= halfH; dy++) {
        const y = 9 + dy;
        const isRim = Math.abs(dy) === halfH || z <= -48;
        const isSpeckleBar = (z === -43 || z === -46) && Math.abs(dy) % 2 === 0;
        const col = isRim ? PAL.finEdge : isSpeckleBar ? PAL.finSpot : dy % 2 === 0 ? PAL.finPale : PAL.finAmber;
        draw.point(0, y, z, col);
      }
    }
  });

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildLoachRig(ASSET_ID, ctx);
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

const LOACH_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '黄腹泥鳅',
  nameEn: 'Yellow-Belly Reed-Mud Loach',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildLoachRig(ASSET_ID, {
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
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '黄腹泥鳅',
  nameEn: 'Yellow-Belly Reed-Mud Loach',
  lore: '荷塘与稻田软泥中钻行的细长圆柱泥鳅，青褐背部密布深色云纹，腹部温暖淡黄，口周生多对短触须，配靠后小背鳍与圆扇形斑纹尾鳍。',
  category: 'fauna',
  subCategory: 'freshwater_benthic',
  domain: 'flora',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.13, h: 0.12, d: 0.5 }),
  tags: Object.freeze(['flora', 'aquatic', 'fish', 'pond_loach', 'marsh_mud', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 106,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'yellowbelly_pond_loach',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  polymorphicInstance: LOACH_ARCHETYPE_INSTANCE,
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
