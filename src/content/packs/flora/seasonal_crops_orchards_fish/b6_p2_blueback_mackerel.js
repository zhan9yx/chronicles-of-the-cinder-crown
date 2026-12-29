/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_blueback_mackerel.js
 * S5 Phase 2 (Wave P2F24 / Seat neon02) standalone V3.2 pelagic fauna module:
 * `c7_life_blueback_mackerel` (pack_c7_seasonal_crops_orchards_fish).
 *
 * Wave-striped blueback mackerel (pelagic scombrid) V3.2 sculpt:
 * - Compact high-speed fusiform torpedo body with deep indigo-blue dorsal back
 *   crossed by bold wavy tiger-stripe bars, iridescent cyan-teal lateral sheen,
 *   and bright metallic silver-white flanks and belly.
 * - Pointed pelagic snout with sculpted operculum gill plates, silver-rimmed eyes,
 *   and articulated predator jaw via `oralSculpt` (`oral: mouth.meta`).
 * - Continuous multi-segment flexible spine (`spine_0..spine_3` + `tail_0..tail_2`)
 *   with seamless `loftSocketPlug` overlaps, swept pectoral fins (`fin_L`, `fin_R`),
 *   ventral pelvic fins (`pelvic_L`, `pelvic_R`), anterior spiny dorsal fin (`dorsal_fin`),
 *   rear dorsal/anal fins, distinctive dorsal and ventral caudal finlets, and a deep
 *   V-notched crescent lunate tail fin (`tail_2`).
 * - Calibrated `JointConstraints`, `motionFit`, dual LOD (`LOD0` / `LOD1`), and
 *   fast pelagic `idle`, `swim`, `dash`, `run`, `dive`, `surface`, and `attack` actions.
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
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
  voxelSizeMeters: 0.012,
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
        -0.015,
        -0.005,
        0.04
      ],
      "max": [
        -0.01,
        0.005,
        0.055
      ]
    },
    "center": [
      -0.0125,
      0,
      0.0475
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.005,
    "pupilShape": "Round",
    "irisHex": "#dbe6f2",
    "eyelidHex": "#1a4385",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#dbe6f2",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.015,
        -0.005,
        0.04
      ],
      "max": [
        0.02,
        0.005,
        0.055
      ]
    },
    "center": [
      0.0175,
      0,
      0.0475
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.005,
    "pupilShape": "Round",
    "irisHex": "#dbe6f2",
    "eyelidHex": "#1a4385",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#dbe6f2",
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


export const ITEM_ID = 'c7_life_blueback_mackerel';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE_M = 0.005;

const RIG_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack',
  'special',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  ...RIG_ACTIONS,
  'dash',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.86, 0.90, 0.95]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 }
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.015, -0.005, 0.04], max: [-0.01, 0.005, 0.055] }, center: [-0.0125, 0, 0.0475], facing: [-1, 0, 0], voxelSize: 0.005, pupilShape: 'Round', irisHex: '#dbe6f2', eyelidHex: '#1a4385', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.015, -0.005, 0.04], max: [0.02, 0.005, 0.055] }, center: [0.0175, 0, 0.0475], facing: [1, 0, 0], voxelSize: 0.005, pupilShape: 'Round', irisHex: '#dbe6f2', eyelidHex: '#1a4385', nocturnal: false },
]);

export const motionProfile = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.84,
  strideHz: 1.92,
  sway: 0.14,
  bob: 0.003,
  jawOpen: 0.40,
  curiosity: 0.12,
  availableActions: RIG_ACTIONS,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const MACKEREL_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.26 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.30, 0.30], rz: [-0.12, 0.12], bend: 0.32 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.20, 0.20], ry: [-0.36, 0.36], rz: [-0.14, 0.14], bend: 0.38 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.22], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.44 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.50 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.54, 0.54], rz: [-0.20, 0.20], bend: 0.56 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.62, 0.62], rz: [-0.22, 0.22], bend: 0.64 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.42, 0.42], ry: [-0.48, 0.48], rz: [-0.52, 0.52] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.42, 0.42], ry: [-0.48, 0.48], rz: [-0.52, 0.52] }),
  pelvic_L: jointLimits('pelvic_L', false, { rx: [-0.30, 0.30], ry: [-0.34, 0.34], rz: [-0.34, 0.34] }),
  pelvic_R: jointLimits('pelvic_R', false, { rx: [-0.30, 0.30], ry: [-0.34, 0.34], rz: [-0.34, 0.34] }),
  dorsal_fin: jointLimits('dorsal_fin', false, { rx: [-0.12, 0.12], ry: [-0.24, 0.24], rz: [-0.20, 0.20] }),
});

const PALETTE = Object.freeze({
  indigoDeep: 0x0f254f,
  indigoMain: 0x1a4385,
  indigoBright: 0x265cb0,
  tigerStripe: 0x0a152e,
  tealSheen: 0x2f8eb8,
  cyanHighlight: 0x62bddb,
  silverBright: 0xf0f5fa,
  silverMain: 0xdce5f0,
  silverShade: 0xbcc8d8,
  gillPlate: 0xc5d3e3,
  gillCleft: 0x16243b,
  finDarkEdge: 0x1b2c47,
  finSlate: 0x5c718a,
  finSilver: 0xaab9cc,
  finletTip: 0x3b5878,
  eyeSilver: 0xdbe6f2,
  eyePupil: 0x0d1017,
  eyeGlint: 0xfafcff,
  gum: 0x2e2420,
  palate: 0x8c4c58,
  tongue: 0xcf848c,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// High-speed torpedo scombrid body: razor-thin caudal peduncle (-35) to pointed snout (+34).
const mackerelProfile = axialProfile([
  [-36, 12.0, 0.8, 1.0],
  [-31, 12.0, 1.1, 1.4],
  [-25, 12.0, 1.8, 2.3],
  [-18, 12.2, 3.0, 3.8],
  [-10, 12.5, 4.3, 5.7],
  [-2, 12.8, 5.2, 6.2],
  [6, 13.0, 5.6, 6.6],
  [14, 12.8, 5.4, 6.2],
  [21, 12.4, 4.4, 4.8],
  [27, 12.0, 3.0, 3.3],
  [31, 11.7, 1.8, 2.0],
  [34, 11.5, 1.0, 1.1],
]);

function shadeMackerelBody(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Crisp pelagic operculum gill curve
  if (z >= 16 && z <= 19 && Math.abs(nx) > 0.72 && ny < 0.35) {
    return z === 16 ? PALETTE.gillCleft : PALETTE.gillPlate;
  }
  // Deep indigo-blue dorsal mantle with wavy dark navy tiger-bar markings
  if (ny > 0.14) {
    const wave = Math.sin(z * 0.72 + Math.sin(y * 0.65) * 1.6 + Math.abs(x) * 0.35);
    if (wave > 0.48 && z < 26 && z > -28) return PALETTE.tigerStripe;
    if (ny > 0.62) return n > 0.55 ? PALETTE.indigoDeep : PALETTE.indigoMain;
    return n > 0.52 ? PALETTE.indigoBright : PALETTE.indigoMain;
  }
  // Iridescent cyan-teal lateral shimmer band separating back and silver flanks
  if (ny >= -0.06 && ny <= 0.14) {
    return n > 0.45 ? PALETTE.tealSheen : PALETTE.cyanHighlight;
  }
  // Bright metallic chrome-silver flanks & ventral belly
  if (ny < -0.52) return n > 0.55 ? PALETTE.silverShade : PALETTE.silverBright;
  return n > 0.50 ? PALETTE.silverBright : PALETTE.silverMain;
}

function resolveActionName(action) {
  if (action === 'dash') return 'run';
  return action;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 10, 24];
  const mouth = oralSculpt(mackerelProfile, {
    hinge,
    lip: (z) => 10.9 + 0.06 * (z - 24),
    tip: 34,
    baleen: false,
    skin: shadeMackerelBody,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  // Seamless socket plugs across all continuous flexible spine & tail segments
  const plugHead = loftSocketPlug(mackerelProfile, 16, -1, 0.34, 3);
  const plugS1 = loftSocketPlug(mackerelProfile, 6, 1, 0.36, 3);
  const plugS2 = loftSocketPlug(mackerelProfile, -2, 1, 0.38, 3);
  const plugS3 = loftSocketPlug(mackerelProfile, -10, 1, 0.40, 3);
  const plugT0 = loftSocketPlug(mackerelProfile, -18, 1, 0.42, 3);
  const plugT1 = loftSocketPlug(mackerelProfile, -25, 1, 0.42, 3);
  const plugT2 = loftSocketPlug(mackerelProfile, -31, 1, 0.44, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    oral: mouth.meta,
    limits: MACKEREL_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions: RIG_ACTIONS,
    lodStep: 2,
  });


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = model.bone;
  const _w13EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  model.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'scale';
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const _s = val >>> 24;
        const _ck = _s > 0 ? g.materialKeys[_s - 1] : undefined;
        if (_ck === 'eye_cornea' || _ck === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = 'scale';
        if (nextKey && nextKey !== _ck) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(model);

  // 1. SPINE_0 (anterior muscular shoulder trunk, z = 6..16)
  part('spine_0', 'root', [0, 9, 11], [-7, 4, 2], [7, 21, 20], (draw) => {
    draw.loft(mackerelProfile, 6, 16, shadeMackerelBody);
    const [sCy, sRx, sRy] = mackerelProfile(6);
    const [eCy, eRx, eRy] = mackerelProfile(16);
    for (const [dz, sc] of [[1, 0.85], [2, 0.64], [3, 0.38]]) {
      draw.loft(() => [sCy, sRx * sc, sRy * sc], 6 - dz, 6 - dz, shadeMackerelBody);
      draw.loft(() => [eCy, eRx * sc, eRy * sc], 16 + dz, 16 + dz, shadeMackerelBody);
    }
  });

  // 2. HEAD (pointed pelagic snout, silver-rimmed eyes, operculum, upper jaw)
  sculptHeadWithMat(model, 'head', 'spine_0', [0, 13, 16], [-7, 5, 10], [7, 20, 36], (draw) => {
    plugHead.draw(draw.loft, PALETTE.indigoDeep);
    draw.loft(mackerelProfile, 16, 34, mouth.upper);
    // Strictly interior upper palate vault (z=31) sealed above by indigo snout ridge (z=30..31)
    draw.point(-1, 11, 31, PALETTE.silverMain);
    draw.point(1, 11, 31, PALETTE.silverMain);
    for (let y = 10; y < 13; y++) draw.clear(0, y, 31);
    draw.point(0, 13, 31, PALETTE.palate);
    draw.point(0, 14, 30, PALETTE.indigoMain);
    draw.point(0, 14, 31, PALETTE.indigoMain);
    // Seal front snout tip (z=32..34) in solid indigo/silver
    for (let z = 32; z <= 34; z++) {
      for (let x = -1; x <= 1; x++) {
        if (Math.abs(x) <= (z >= 34 ? 0 : 1)) {
          draw.point(x, 12, z, PALETTE.indigoMain);
          draw.point(x, 11, z, PALETTE.silverMain);
        }
      }
    }

    // Option B micro-recessed silver-rimmed pelagic eyes
    for (const s of [-1, 1]) {
      for (let ey = 12; ey <= 15; ey++) {
        for (let ez = 24; ez <= 27; ez++) {
          draw.clear(s * 6, ey, ez);
          draw.clear(s * 5, ey, ez);
          draw.clear(s * 4, ey, ez);
          draw.point(s * 2, ey, ez, 0x0b1628);
        }
      }
      for (let ez = 24; ez <= 26; ez++) {
        draw.point(s * 3, 15, ez, PALETTE.indigoDeep, 'eyelid_skin');
        draw.point(s * 3, 14, ez, PALETTE.indigoMain, 'eyelid_skin');
        draw.point(s * 2, 14, ez, PALETTE.indigoMain, 'eyelid_skin');
      }
      for (let ey = 12; ey <= 13; ey++) {
        for (let ez = 24; ez <= 26; ez++) {
          const isPupil = ey === 13 && ez === 25;
          const isGlint = ey === 13 && ez === 26;
          const col = isPupil ? PALETTE.eyePupil : isGlint ? PALETTE.eyeGlint : PALETTE.eyeSilver;
          draw.point(s * 3, ey, ez, col, 'eye_cornea');
        }
      }
    }
    // Strictly enclosed internal throat bulkhead at z=24 (hidden inside wide head behind silver jaw & eye cornea)
    for (let x = -2; x <= 2; x++) {
      for (let y = 8; y <= 12; y++) draw.point(x, y, 24, mouth.meta.throat);
    }
    draw.point(0, 15, 26, PALETTE.indigoMain);
    draw.point(0, 9, 26, PALETTE.silverMain);
  });

  // 3. JAW (articulated pointed lower jaw via oralSculpt)
  sculptHeadWithMat(model, 'jaw', 'head', hinge, [-4, 6, 22], [4, 14, 35], (draw) => {
    draw.loft(mackerelProfile, 23, 33, mouth.lower);
    // Strictly interior recessed tongue trough (z=31) enclosed by silver lower jaw walls & floor
    draw.point(-1, 12, 31, PALETTE.silverBright);
    draw.point(1, 12, 31, PALETTE.silverBright);
    draw.point(-1, 11, 31, PALETTE.silverBright);
    draw.point(1, 11, 31, PALETTE.silverBright);
    draw.point(-1, 10, 31, PALETTE.silverBright);
    draw.point(1, 10, 31, PALETTE.silverBright);
    draw.point(-1, 9, 31, PALETTE.silverBright);
    draw.point(1, 9, 31, PALETTE.silverBright);
    for (let y = 12; y > 10; y--) draw.clear(0, y, 31);
    draw.point(0, 10, 31, PALETTE.tongue);
    draw.point(0, 9, 31, PALETTE.silverBright);
    // Solid silver chin wrap at z=23..25 hiding internal throat bulkhead at rest
    for (let z = 23; z <= 25; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = 7; y <= 9; y++) {
          if (Math.abs(x) <= (y === 7 ? 2 : 3)) draw.point(x, y, z, PALETTE.silverMain);
        }
      }
    }
    // Seal front jaw tip (z=32..33) in solid silver
    for (let z = 32; z <= 33; z++) {
      for (let x = -1; x <= 1; x++) {
        if (Math.abs(x) <= (z >= 33 ? 0 : 1)) {
          for (let y = 9; y <= 11; y++) draw.point(x, y, z, PALETTE.silverBright);
        }
      }
    }
  });

  // 4-5. PAIRED PECTORAL FINS (`fin_L`, `fin_R`) — sharp swept-back sickle fins
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -14 : 4;
    const xHi = s < 0 ? -4 : 14;
    part(`fin_${tag}`, 'spine_0', [s * 5, 10, 13], [xLo, 5, 2], [xHi, 13, 15], (draw) => {
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const x = s * (5 + i);
        const y = Math.round(10.0 - t * 2.2);
        const zLead = Math.round(13.5 - t * 5.2);
        const chord = Math.max(1, Math.round(4.0 * (1 - t * 0.72)));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const col = dz === 0
            ? PALETTE.finDarkEdge
            : dz === chord
              ? PALETTE.finSilver
              : PALETTE.finSlate;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 6. SPINE_1 (anterior mid-body, z = -2..6)
  part('spine_1', 'spine_0', [0, 13, 6], [-7, 4, -6], [7, 21, 13], (draw) => {
    plugS1.draw(draw.loft, PALETTE.indigoDeep);
    draw.loft(mackerelProfile, -2, 6, shadeMackerelBody);
    const [sCy, sRx, sRy] = mackerelProfile(-2);
    for (const [dz, sc] of [[1, 0.85], [2, 0.64], [3, 0.38]]) {
      draw.loft(() => [sCy, sRx * sc, sRy * sc], -2 - dz, -2 - dz, shadeMackerelBody);
    }
  });

  // 7. FIRST DORSAL FIN (`dorsal_fin`, sharp triangular spiny crest parented to `spine_1`)
  part('dorsal_fin', 'spine_1', [0, 19, 5], [-2, 16, -6], [2, 28, 7], (draw) => {
    for (let z = -4; z <= 6; z++) {
      const t = (6 - z) / 10;
      const height = Math.max(1, Math.round(6.8 * Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.65) * (1 - t * 0.45) + 1));
      const [cy, , ry] = mackerelProfile(z);
      const baseY = Math.floor(cy + ry) - 1;
      for (let dy = 0; dy <= height; dy++) {
        const col = z === 6 || dy === height
          ? PALETTE.finDarkEdge
          : z % 2 === 0
            ? PALETTE.finSlate
            : PALETTE.finSilver;
        draw.point(0, baseY + dy, z, col);
      }
    }
  });

  // 8-9. PAIRED VENTRAL PELVIC FINS (`pelvic_L`, `pelvic_R`) touching y = 0 cleanly
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -8 : 1;
    const xHi = s < 0 ? -1 : 8;
    part(`pelvic_${tag}`, 'spine_1', [s * 2, 6, 2], [xLo, 0, -7], [xHi, 8, 4], (draw) => {
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = s * Math.round(1.5 + t * 3.5);
        const y = Math.max(0, Math.round(6.0 - t * 6.0));
        const chord = Math.max(1, Math.round(4.0 - t * 1.8));
        for (let dz = 0; dz <= chord; dz++) {
          const z = 2 - Math.round(t * 2.5) - dz;
          const col = dz === 0 ? PALETTE.finDarkEdge : PALETTE.finSilver;
          draw.point(x, y, z, col);
          if (y + 1 <= 7) draw.point(x, y + 1, z, PALETTE.finSilver);
        }
      }
    });
  }

  // 10. SPINE_2 (mid-posterior body, z = -10..-2)
  part('spine_2', 'spine_1', [0, 13, -2], [-6, 4, -12], [6, 20, 5], (draw) => {
    plugS2.draw(draw.loft, PALETTE.indigoDeep);
    draw.loft(mackerelProfile, -10, -2, shadeMackerelBody);
  });

  // 11. SPINE_3 (posterior trunk + second dorsal fin & opposing ventral anal fin, z = -18..-10)
  part('spine_3', 'spine_2', [0, 12, -10], [-5, 2, -20], [5, 22, -4], (draw) => {
    plugS3.draw(draw.loft, PALETTE.indigoDeep);
    draw.loft(mackerelProfile, -18, -10, shadeMackerelBody);

    // Sleek low-profile second dorsal fin & symmetric ventral anal fin (smooth silhouette transition)
    for (let z = -18; z <= -10; z++) {
      const t = (-10 - z) / 8;
      const h = Math.max(1, Math.round(1.6 * Math.sin(t * Math.PI) + 0.5));
      const [cy, , ry] = mackerelProfile(z);
      const topY = Math.floor(cy + ry);
      const botY = Math.ceil(cy - ry);
      for (let dy = 0; dy <= h; dy++) {
        const col = z === -11 ? PALETTE.finDarkEdge : PALETTE.finSlate;
        draw.point(0, topY + dy, z, col);
        draw.point(0, Math.max(1, botY - dy), z, dy === h ? PALETTE.finSilver : PALETTE.finSlate);
      }
    }
  });

  // 12. TAIL_0 (slender posterior trunk with dorsal & ventral scombrid finlets, z = -25..-18)
  part('tail_0', 'spine_3', [0, 12, -18], [-4, 5, -27], [4, 19, -12], (draw) => {
    plugT0.draw(draw.loft, PALETTE.indigoDeep);
    draw.loft(mackerelProfile, -25, -18, shadeMackerelBody);

    // Continuous scalloped mackerel dorsal & ventral finlet ridge (z = -24..-19, clear of joint seam)
    for (let fz = -24; fz <= -19; fz++) {
      const [cy, , ry] = mackerelProfile(fz);
      const topY = Math.floor(cy + ry);
      const botY = Math.ceil(cy - ry);
      const isPeak = fz === -20 || fz === -23;
      draw.point(0, topY + 1, fz, isPeak ? PALETTE.finDarkEdge : PALETTE.finletTip);
      draw.point(0, botY - 1, fz, isPeak ? PALETTE.finletTip : PALETTE.finSilver);
    }
  });

  // 13. TAIL_1 (razor-thin high-speed caudal peduncle + trailing finlets & keel, z = -31..-25)
  part('tail_1', 'tail_0', [0, 12, -25], [-4, 7, -33], [4, 17, -19], (draw) => {
    plugT1.draw(draw.loft, PALETTE.indigoDeep);
    draw.loft(mackerelProfile, -31, -25, shadeMackerelBody);

    // Continuous trailing finlet ridge (z = -31..-25) + subtle lateral stability keel
    for (let fz = -31; fz <= -25; fz++) {
      const [cy, , ry] = mackerelProfile(fz);
      const topY = Math.floor(cy + ry);
      const botY = Math.ceil(cy - ry);
      const isPeak = fz === -26 || fz === -29;
      draw.point(0, topY + 1, fz, isPeak ? PALETTE.finDarkEdge : PALETTE.finletTip);
      draw.point(0, botY - 1, fz, isPeak ? PALETTE.finletTip : PALETTE.finSilver);
    }
    for (let z = -31; z <= -27; z++) {
      draw.point(-2, 12, z, PALETTE.finDarkEdge);
      draw.point(2, 12, z, PALETTE.finDarkEdge);
    }
  });

  // 14. TAIL_2 (deep V-notched crescent lunate caudal tail fin, z = -44..-31)
  part('tail_2', 'tail_1', [0, 12, -31], [-4, 0, -46], [4, 24, -25], (draw) => {
    plugT2.draw(draw.loft, PALETTE.indigoDeep);
    draw.loft(mackerelProfile, -34, -31, shadeMackerelBody);

    // Deep V crescent lunate scombrid fork: narrow swept upper & lower blades
    for (let z = -44; z <= -31; z++) {
      const t = (-31 - z) / 13;
      const outerY = Math.round(1.6 + Math.pow(t, 0.85) * 10.2);
      const innerY = Math.max(0, Math.round(Math.max(0, t - 0.16) * 9.2));
      for (let dy = -outerY; dy <= outerY; dy++) {
        const ady = Math.abs(dy);
        if (ady < innerY) continue; // deep V lunate fork cutout
        const y = 12 + dy;
        if (y < 0) continue;
        const isLeadEdge = ady >= outerY - 1;
        const isInnerEdge = ady === innerY;
        const col = isLeadEdge
          ? PALETTE.finDarkEdge
          : isInnerEdge
            ? PALETTE.finSilver
            : PALETTE.finSlate;
        draw.point(0, y, z, col);
      }
    }
  });

  const handle = model.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec) => baseAnimate(timeSec, resolveActionName(action), dtSec);
  if (typeof handle.bindMotion === 'function') {
    const baseBind = handle.bindMotion.bind(handle);
    handle.bindMotion = (opts = {}) => {
      const ctrl = baseBind(opts);
      if (ctrl && typeof ctrl.setAction === 'function') {
        const baseSet = ctrl.setAction.bind(ctrl);
        ctrl.setAction = (action, ...rest) => baseSet(resolveActionName(action), ...rest);
      }
      return ctrl;
    };
  }
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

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

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.07, y: 0, z: -0.23 }),
  max: Object.freeze({ x: 0.07, y: 0.14, z: 0.18 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.07,
  height: 0.38,
  center: Object.freeze({ x: 0, y: 0.07, z: -0.02 }),
});

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '蓝背鲭鱼',
    nameEn: 'Wave-Striped Blueback Mackerel',
    lore: '外海表层高速巡游的紧致纺锤形海鱼，深靛青蓝背部布满水波虎斑纹，银白闪亮侧腹配尖吻、背尾小离鳍与深V新月叉尾，破浪疾游迅猛灵活。',
    icon: `icon_${ITEM_ID}`,
    tags: [
      'flora',
      'fauna',
      'aquatic',
      'fish',
      'blue_mackerel',
      'pelagic_school',
      'slow_life',
    ],
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.35,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'marine_pelagic',
    dietType: 'predator',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.c7_slow_life.${ITEM_ID}.name`,
  i18nLoreKey: `pack.c7_slow_life.${ITEM_ID}.lore`,
  name: '蓝背鲭鱼',
  nameEn: 'Wave-Striped Blueback Mackerel',
  lore: '外海表层高速巡游的紧致纺锤形海鱼，深靛青蓝背部布满水波虎斑纹，银白闪亮侧腹配尖吻、背尾小离鳍与深V新月叉尾，破浪疾游迅猛灵活。',
  category: 'fauna',
  subCategory: 'pelagic_fish',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'flora',
    'fauna',
    'aquatic',
    'fish',
    'blue_mackerel',
    'pelagic_school',
    'slow_life',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.35,
    withersHeightM: 0.13,
    shoulderHeightM: 0.13,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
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
