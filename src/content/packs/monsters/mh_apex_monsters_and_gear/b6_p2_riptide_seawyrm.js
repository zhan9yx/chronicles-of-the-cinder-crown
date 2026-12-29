/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_riptide_seawyrm.js
 * Session 5 Phase 2 - Wave P2F44 Seat neon03:
 * `c7_apex_riptide_seawyrm` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 怒潮海蛇龙 / Riptide Pelagic Seawyrm (Apex Tier S).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Colossal S-tier abyssal storm-sea leviathan lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across deep ocean-teal and
 *   cerulean overlapping sea-scales, glowing aqua reverse-scale flank veins,
 *   a towering dorsal riptide wave-fin crest, and seafoam-pearl underbelly.
 * - Horned sea-dragon skull with articulated long flowing barbels
 *   (`barbel_L`, `barbel_R`), wide fanged leviathan jaws carved via
 *   `oralSculpt` (`oral: mouth.meta`), sweeping pectoral sea-fins (`fin_L`,
 *   `fin_R`), and an 8-segment continuous flexible serpentine spine and
 *   crescent tail fluke (`spine_3 -> spine_0 -> spine_1 -> spine_2` +
 *   `tail_0..tail_3`).
 * - Grounded cleanly along its ventral coil keel (`y = 0`, `groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'gel'`).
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
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
      eyeGlowHex: "#6ce8ff",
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
        -0.14,
        0.028,
        0.196
      ],
      "max": [
        -0.112,
        0.084,
        0.28
      ]
    },
    "center": [
      -0.126,
      0.056,
      0.238
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ffb838",
    "eyelidHex": "#0e3b4c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb838",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.14,
        0.028,
        0.196
      ],
      "max": [
        0.168,
        0.084,
        0.28
      ]
    },
    "center": [
      0.154,
      0.056,
      0.238
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ffb838",
    "eyelidHex": "#0e3b4c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb838",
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


export const ASSET_ID = 'c7_apex_riptide_seawyrm';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
const VOXEL_SIZE = 0.028; // 28mm per voxel (~4.9m long, ~1.45m fin span, ~1.42m tall, Colossal S scale)

/* ============================================================================
 * 1. Coherent Abyssal Ocean-Teal, Bioluminescent Riptide-Aqua & Pearl Palettes
 * ========================================================================== */

const SCALE_ABYSS = paint('scale', 0x0d2838);
const SCALE_DEEP_TEAL = paint('scale', 0x16445c);
const SCALE_CERULEAN = paint('scale', 0x1f6282);
const SCALE_PELAGIC = paint('scale', 0x2d84a8);
const BELLY_SEAFOAM = paint('fur', 0xbbe3e8);
const BELLY_MIST = paint('fur', 0x8ac4d0);

const FIN_DEEP = paint('scale', 0x14526e);
const FIN_AQUA = paint('scale', 0x1ea8c8);
const RIPTIDE_GLOW = 0x38e4ff;
const RIPTIDE_CREST = 0x88f7ff;

const HORN_PEARL = paint('ashlar', 0xd8ecef);
const BARBEL_AQUA = 0x6eeeff;
const FANG_IVORY = 0xf2f7fa;
const EYE_AMBER = 0xffb838;
const EYE_PUPIL = 0x0c161e;

const ORAL_GUM = 0x8c3a54;
const ORAL_PALATE = 0xa64d68;
const ORAL_TONGUE = 0xbf5c7a;

/* ============================================================================
 * 2. Pelagic Seawyrm Motion Profile, Coil Contact Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.48,
  moodTint: Object.freeze([1.0, 0.72, 0.22]),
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.14, 0.028, 0.196], max: [-0.112, 0.084, 0.28] }, center: [-0.126, 0.056, 0.238], facing: [-1, 0, 0], voxelSize: 0.028, pupilShape: 'VerticalSlit', irisHex: '#ffb838', eyelidHex: '#0e3b4c', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.14, 0.028, 0.196], max: [0.168, 0.084, 0.28] }, center: [0.154, 0.056, 0.238], facing: [1, 0, 0], voxelSize: 0.028, pupilShape: 'VerticalSlit', irisHex: '#ffb838', eyelidHex: '#0e3b4c', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 1.04,
  sway: 0.14,
  lateral: 0.024,
  counter: 0.05,
  tailLag: 0.76,
  crestLag: 0.24,
  breathHz: 0.3,
  breath: 0.012,
  curiosity: 0.14,
  windup: 0.36,
  strike: 0.2,
  recovery: 0.6,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_bite',
  'attack_tail_sweep',
  'attack_breath',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Ventral seawyrm mid-body pivot at y = 8 voxels, resting strictly at y = 0 (-8 * 0.028 = -0.224m)
const BASE_SOLE_Y_M = Number((-8 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, BASE_SOLE_Y_M, 0]),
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
        Number((-1.0 * VOXEL_SIZE).toFixed(5)),
        Number((18 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'tail_fluke',
      bone: 'tail_3',
      at: Object.freeze([
        0,
        Number((1.0 * VOXEL_SIZE).toFixed(5)),
        Number((-18 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Sinuous Riptide Seawyrm Axial Profile (Tail Base -> Reared Head)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-30, 8.0, 5.4, 5.4],
  [-16, 8.0, 7.6, 7.6],
  [0, 8.0, 8.8, 8.0],
  [14, 9.2, 8.6, 8.2],
  [26, 15.0, 7.4, 7.4],
  [36, 24.5, 6.4, 6.4],
  [45, 31.5, 6.0, 5.8],
  [52, 32.5, 6.8, 6.0],
  [60, 31.4, 5.0, 4.4],
  [67, 30.6, 3.4, 3.0],
]);

const MOUTH_LIP = (z) => 30.0 - Math.max(0, (z - 52) * 0.08);

function shadeRiptideSeawyrm(x, y, z, v, u) {
  // Shimmering seafoam-pearl ventral scales
  if (v < -0.42) {
    return (z % 4 === 0) ? BELLY_MIST(x, y, z) : BELLY_SEAFOAM(x, y, z);
  }
  // Glowing aqua reverse-scales along flanks
  const wave = Math.abs((z + Math.round(Math.sin(y * 0.35) * 3)) % 9);
  if (Math.abs(u) > 0.5 && wave === 0 && z > -26 && z < 46) {
    return v > 0.1 ? RIPTIDE_GLOW : FIN_AQUA(x, y, z);
  }
  // Deep abyssal dorsal spine scales
  if (v > 0.55) {
    return SCALE_ABYSS(x, y, z);
  }
  if (v > 0.18) {
    return (z % 3 === 0) ? SCALE_CERULEAN(x, y, z) : SCALE_DEEP_TEAL(x, y, z);
  }
  return SCALE_PELAGIC(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Dorsal Riptide Wave-Fins & Pectoral Fins)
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

function addWaveFinRay(point, zBase, yBase, height, leanZ) {
  for (let h = 0; h <= height; h += 1) {
    const u = h / Math.max(1, height);
    const py = Math.round(yBase + h);
    const pz = Math.round(zBase + leanZ * u);
    const col = u > 0.78
      ? RIPTIDE_CREST
      : u > 0.4
        ? FIN_AQUA(0, py, pz)
        : FIN_DEEP(0, py, pz);
    point(0, py, pz, col);
    if (u < 0.55) {
      point(0, py, pz - 1, FIN_DEEP(0, py, pz - 1));
    }
  }
}

function fillPectoralSeaFin(point, sx, x0, y0, z0) {
  // Graceful sweeping pelagic dragon pectoral fin with glowing aqua fin rays
  for (let i = 0; i <= 18; i += 1) {
    const u = i / 18;
    const px = Math.round(x0 + sx * (u * 18));
    const py = Math.round(y0 - u * 3);
    const zLead = z0 - u * 4;
    const chord = Math.max(2, Math.round(12 * (1 - u * 0.65)));
    for (let dz = 0; dz <= chord; dz += 1) {
      const pz = Math.round(zLead - dz);
      const isRay = (dz % 4 === 0) || dz === 0;
      const col = u > 0.78 || dz === chord
        ? RIPTIDE_GLOW
        : isRay
          ? FIN_AQUA(px, py, pz)
          : FIN_DEEP(px, py, pz);
      point(px, py, pz, col);
      if (u < 0.5) point(px, py + 1, pz, SCALE_CERULEAN(px, py + 1, pz));
    }
  }
}

/* ============================================================================
 * 5. Articulated Riptide Pelagic Seawyrm Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 29.8, 52],
    lip: MOUTH_LIP,
    tip: 66,
    skin: shadeRiptideSeawyrm,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across spine_3 <-> spine_0 <-> spine_1 <-> spine_2 <-> head
  const s0ToS3Plug = loftSocketPlug(BODY_PROFILE, -10, -1, 0.2, 2);
  const s3ToS0Plug = loftSocketPlug(BODY_PROFILE, -10, 1, 0.2, 2);
  const s0ToS1Plug = loftSocketPlug(BODY_PROFILE, 14, 1, 0.48, 3);
  const s1ToS0Plug = loftSocketPlug(BODY_PROFILE, 14, -1, 0.56, 3);
  const s1ToS2Plug = loftSocketPlug(BODY_PROFILE, 31, 1, 0.2, 2);
  const s2ToS1Plug = loftSocketPlug(BODY_PROFILE, 31, -1, 0.2, 2);
  const s2ToHeadPlug = loftSocketPlug(BODY_PROFILE, 46, 1, 0.2, 2);
  const headToS2Plug = loftSocketPlug(BODY_PROFILE, 46, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 54, tip: 61 },
    limits: {
      spine_1: { rx: [-0.12, 0.12], ry: [-0.18, 0.18], rz: [-0.08, 0.08], bend: 0.18 },
    },
    solve(n, t, clip) {
      const isSwim = clip === 'swim' || clip === 'run' || clip === 'walk' || clip === 'dive' || clip === 'surface';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_breath' || clip === 'roar' || clip === 'special';
      const isSweep = clip === 'attack_tail_sweep';
      const waveFreq = isSwim ? 4.4 : 2.1;

      if (n.name === 'jaw') {
        n.rotation.x += isBite
          ? 0.62 * (0.5 + 0.5 * Math.sin(t * 6.0))
          : 0.06 * (0.5 + 0.5 * Math.sin(t * 1.8));
      } else if (n.name === 'spine_1') {
        n.rotation.y += (isSwim ? 0.16 : 0.08) * Math.sin(t * waveFreq + 0.5);
      } else if (n.name === 'spine_2') {
        n.rotation.y += (isSwim ? 0.2 : 0.1) * Math.sin(t * waveFreq + 1.0);
        if (isBite) n.rotation.x += 0.18 * Math.sin(t * 4.5);
      } else if (n.name === 'spine_3') {
        n.rotation.y += (isSwim ? 0.22 : 0.12) * Math.sin(t * waveFreq - 0.6);
      } else if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.slice(5)) || 0;
        const amp = (isSweep ? 0.44 : isSwim ? 0.3 : 0.16) * (1 + idx * 0.22);
        n.rotation.y += amp * Math.sin(t * (isSweep ? 5.6 : waveFreq) - 1.1 - idx * 0.6);
      } else if (n.name === 'fin_L' || n.name === 'fin_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * (isSwim ? 0.34 * Math.sin(t * waveFreq) : 0.1 * Math.sin(t * 2.0));
      } else if (n.name === 'barbel_L' || n.name === 'barbel_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.y += s * 0.24 * Math.sin(t * 3.4 + (s > 0 ? 0.6 : 0));
      }
    },
  });


  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = builder.bone;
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
  const _w12PalLut = [[0xd8ecef, 'plaster'], [0xf2f7fa, 'plaster'], [0x8c3a54, 'skin_living'], [0xa64d68, 'skin_living'], [0xbf5c7a, 'skin_living'], [0x38e4ff, 'emissive_rune'], [0x88f7ff, 'emissive_rune'], [0x6eeeff, 'emissive_rune'], [0x0d2838, 'scale'], [0x16445c, 'scale'], [0x1f6282, 'scale'], [0x2d84a8, 'scale'], [0xbbe3e8, 'scale'], [0x8ac4d0, 'scale'], [0x14526e, 'scale'], [0x1ea8c8, 'scale']];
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
  builder.bone = (name, parent, origin, dims, anchor, sculptFn) => {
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

  const add = sculptor(builder);

  // 1. Spine 0 (Root Grounded Mid-Body Coil Keel at y = 0)
  add('spine_0', 'root', [0, 8, 2], [-11, 0, -13], [11, 27, Math.max(22, s0ToS1Plug.to + 2)], ({ point, rod, loft }) => {
    loft(BODY_PROFILE, -10, 17, shadeRiptideSeawyrm);
    s0ToS3Plug.draw(loft, SCALE_DEEP_TEAL);
    s0ToS1Plug.draw(loft, SCALE_DEEP_TEAL);
    rod([[0, 9.0, 11.0, 5.6], [0, 10.5, 19.0, 5.2]], SCALE_DEEP_TEAL);

    // Ensure grounded ventral contact strip strictly at y = 0
    for (let z = -6; z <= 10; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        if (x * x <= 9) point(x, 0, z, BELLY_SEAFOAM(x, 0, z));
      }
    }
    // Tall dorsal riptide wave-fin crest
    for (let z = -9; z <= 15; z += 2) {
      addWaveFinRay(point, z, 16, 9, -3);
    }
  });

  // 2. Spine 1 (Forward Rising Thoracic Segment)
  add('spine_1', 'spine_0', [0, 9, 14], [-11, 0, Math.min(2, s1ToS0Plug.from - 2)], [11, 34, 34], ({ point, rod, loft }) => {
    loft(BODY_PROFILE, 8, 31, shadeRiptideSeawyrm);
    s1ToS0Plug.draw(loft, SCALE_DEEP_TEAL);
    rod([[0, 9.5, 16.0, 5.8], [0, 9.0, 4.0, 5.4]], SCALE_DEEP_TEAL);
    s1ToS2Plug.draw(loft, SCALE_DEEP_TEAL);

    for (let z = 11; z <= 30; z += 2) {
      const yTop = Math.round(16 + Math.max(0, z - 14) * 0.65);
      addWaveFinRay(point, z, yTop, 10, -4);
    }
  });

  // 3. Sweeping Pectoral Sea-Dragon Fins (`fin_L`, `fin_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const fx = sx * 8;
    add(
      `fin_${sideName}`,
      'spine_1',
      [fx, 11, 21],
      [Math.min(fx, fx + sx * 19) - 2, 5, 4],
      [Math.max(fx, fx + sx * 19) + 2, 16, 24],
      ({ point }) => {
        fillPectoralSeaFin(point, sx, fx, 11, 21);
      },
    );
  }

  // 4. Spine 2 (Towering Reared Seawyrm Neck with Luminous Wave-Fin Mane)
  add('spine_2', 'spine_1', [0, 20, 31], [-9, 14, 28], [9, 47, 49], ({ point, loft }) => {
    loft(BODY_PROFILE, 31, 46, shadeRiptideSeawyrm);
    s2ToS1Plug.draw(loft, SCALE_DEEP_TEAL);
    s2ToHeadPlug.draw(loft, SCALE_CERULEAN);

    for (let z = 32; z <= 45; z += 2) {
      const yTop = Math.round(28 + (z - 31) * 0.72);
      addWaveFinRay(point, z, yTop, 10, -5);
    }
  });

  // 5. Head (Horned Abyssal Sea-Dragon Skull, Amber Eyes & Fanged Upper Jaw)
  sculptHeadWithMat(builder, 'head', 'spine_2', [0, 32, 46], [-12, 25, 43], [12, 48, 69], ({ point, clear, loft }) => {
    const isOral = (c) => c === mouth.meta.throat || c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE;
    loft(BODY_PROFILE, 46, 67, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeRiptideSeawyrm(x, y, z, v, u) : c;
    });
    mouth.dentition({ point }, true);
    headToS2Plug.draw(loft, SCALE_CERULEAN);

    for (const sx of [-1, 1]) {
      // Sweeping pearl-coral sea-dragon horns curving back from skull crown
      fillTaperedTube(point, sx * 4, 37, 50, sx * 9, 45, 39, 1.9, 0.7, (x, y, z, t) =>
        t > 0.7 ? RIPTIDE_CREST : HORN_PEARL(x, y, z),
      );
      fillTaperedTube(point, sx * 5, 35, 49, sx * 10, 39, 42, 1.4, 0.55, (x, y, z, t) =>
        t > 0.65 ? RIPTIDE_GLOW : FIN_AQUA(x, y, z),
      );

      // Option B micro-recessed luminous golden-amber abyssal dragon eyes
      for (let ey = 33; ey <= 36; ey++) {
        for (let ez = 53; ez <= 56; ez++) {
          clear(sx * 7, ey, ez);
          clear(sx * 6, ey, ez);
          point(sx * 4, ey, ez, 0x0a141c);
        }
      }
      for (let ez = 53; ez <= 56; ez++) {
        point(sx * 6, 37, ez, SCALE_ABYSS(sx * 6, 37, ez));
        point(sx * 5, 37, ez, SCALE_ABYSS(sx * 5, 37, ez));
        point(sx * 6, 35, ez, 0x0e3b4c, 'eyelid_skin');
        point(sx * 6, 36, ez, 0x0e3b4c, 'eyelid_skin');
        point(sx * 5, 35, ez, 0x0e3b4c, 'eyelid_skin');
        point(sx * 5, 36, ez, 0x0e3b4c, 'eyelid_skin');
      }
      for (let ey = 33; ey <= 34; ey++) {
        for (let ez = 53; ez <= 55; ez++) {
          const isPupil = ez === 55;
          const isGlint = ey === 34 && ez === 54;
          const col = isPupil ? EYE_PUPIL : isGlint ? 0xfff4c2 : EYE_AMBER;
          point(sx * 5, ey, ez, col, 'eye_cornea');
        }
      }

      // Long razor-sharp upper leviathan fangs
      for (const tz of [57, 61, 65]) {
        const tx = sx * (tz === 65 ? 2 : tz === 61 ? 4 : 5);
        point(tx, 29, tz, FANG_IVORY);
        point(tx, 28, tz, FANG_IVORY);
      }
    }
    // Interior-only throat bulkhead (z = 52) strictly enclosed above seafoam throat underside (y = 27)
    for (let x = -2; x <= 2; x++) {
      for (let y = 28; y <= 32; y++) point(x, y, 52, mouth.meta.throat);
      point(x, 27, 52, BELLY_SEAFOAM(x, 27, 52));
    }
    // Vaulted interior palate (z = 56..58) strictly enclosed beneath cerulean skull bridge (y = 34)
    for (let z = 56; z <= 58; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 33 : ax === 1 ? 31 : 30;
        for (let y = 25; y < roofY; y++) clear(x, y, z);
        if (ax === 0) {
          point(0, roofY, z, ORAL_PALATE);
          point(0, roofY + 1, z, SCALE_CERULEAN(0, roofY + 1, z));
        } else {
          point(x, roofY, z, SCALE_CERULEAN(x, roofY, z));
          for (let y = roofY + 1; y <= 33; y++) point(x, y, z, SCALE_CERULEAN(x, y, z));
        }
      }
    }
    for (let z = 59; z <= 67; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 29; y <= 30; y++) clear(x, y, z);
      }
    }
  });

  // 6. Articulated Flowing Sea-Dragon Barbels (`barbel_L`, `barbel_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const bx = sx * 4;
    add(
      `barbel_${sideName}`,
      'head',
      [bx, 31, 63],
      [Math.min(bx, bx + sx * 12) - 2, 22, 47],
      [Math.max(bx, bx + sx * 12) + 2, 34, 65],
      ({ point }) => {
        fillTaperedTube(point, bx, 31, 63, bx + sx * 8, 28, 56, 1.0, 0.7, () => BARBEL_AQUA);
        fillTaperedTube(point, bx + sx * 8, 28, 56, bx + sx * 11, 24, 49, 0.7, 0.5, () => RIPTIDE_CREST);
      },
    );
  }

  // 7. Jaw (Wide Articulated Fanged Leviathan Mandible)
  add('jaw', 'head', [0, 30, 52], [-6, 25, 52], [6, 32, 67], ({ point, rod, loft }) => {
    const isOral = (c) => c === mouth.meta.throat || c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE;
    const troughAt = (x) => {
      const ax = Math.abs(x);
      return ax === 0 ? 27 : ax === 1 ? 28 : 30;
    };
    const safePt = (x, y, z, col) => {
      if (z >= 56 && z <= 58 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      point(x, y, z, col);
    };
    for (let z = 52; z <= 54; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 29; y <= 31; y++) point(x, y, z, SCALE_DEEP_TEAL(x, y, z));
      }
    }
    loft(BODY_PROFILE, 52, 66, (x, y, z, v, u, depth) => {
      if (z >= 56 && z <= 58 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeRiptideSeawyrm(x, y, z, v, u) : c;
    });
    mouth.dentition({ point: safePt }, false);
    for (const sx of [-1, 1]) {
      safePt(sx * 3, 31, 63, FANG_IVORY);
      safePt(sx * 4, 31, 59, FANG_IVORY);
    }
    for (let z = 56; z <= 58; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = troughAt(x);
        point(x, 26, z, BELLY_SEAFOAM(x, 26, z));
        if (ax === 0) {
          point(0, topY, z, ORAL_TONGUE);
        } else {
          for (let y = 27; y <= topY; y++) point(x, y, z, ax === 2 ? SCALE_CERULEAN(x, y, z) : BELLY_SEAFOAM(x, y, z));
        }
      }
    }
    for (let z = 59; z <= 61; z++) {
      point(0, 27, z, BELLY_SEAFOAM(0, 27, z));
    }
  });

  // 8. Spine 3 (Posterior Grounded Trunk Segment)
  add('spine_3', 'spine_0', [0, 8, -10], [-9, 0, -32], [9, 25, -7], ({ point, loft }) => {
    loft(BODY_PROFILE, -30, -10, shadeRiptideSeawyrm);
    s3ToS0Plug.draw(loft, SCALE_DEEP_TEAL);
    for (let z = -29; z <= -11; z += 2) {
      addWaveFinRay(point, z, 14, 8, -3);
    }
  });

  // 9. Four-Segment Continuous Flexible Tail & Pelagic Crescent Tail Fluke (`tail_0..tail_3`)
  add('tail_0', 'spine_3', [0, 8, -30], [-7, 2, -50], [7, 23, -28], ({ point }) => {
    fillTaperedTube(point, 0, 8, -29, 0, 8, -48, 5.2, 4.0, (x, y, z) =>
      y < 5 ? BELLY_SEAFOAM(x, y, z) : SCALE_DEEP_TEAL(x, y, z),
    );
    for (let z = -31; z >= -47; z -= 2) {
      addWaveFinRay(point, z, 12, 8, -3);
    }
  });

  add('tail_1', 'tail_0', [0, 8, -48], [-6, 2, -68], [6, 21, -46], ({ point }) => {
    fillTaperedTube(point, 0, 8, -47, 0, 8, -66, 4.0, 2.9, (x, y, z) =>
      z % 5 === 0 ? RIPTIDE_GLOW : SCALE_CERULEAN(x, y, z),
    );
    for (let z = -49; z >= -65; z -= 2) {
      addWaveFinRay(point, z, 11, 7, -3);
    }
  });

  add('tail_2', 'tail_1', [0, 8, -66], [-5, 2, -86], [5, 19, -64], ({ point }) => {
    fillTaperedTube(point, 0, 8, -65, 0, 8, -84, 2.9, 1.9, (x, y, z) =>
      SCALE_DEEP_TEAL(x, y, z),
    );
    for (let z = -67; z >= -83; z -= 2) {
      addWaveFinRay(point, z, 10, 6, -3);
    }
  });

  add('tail_3', 'tail_2', [0, 8, -84], [-4, 1, -108], [4, 24, -82], ({ point }) => {
    fillTaperedTube(point, 0, 8, -83, 0, 8, -98, 1.9, 0.9, (x, y, z) =>
      SCALE_ABYSS(x, y, z),
    );
    // Broad sweeping pelagic crescent tail fin fluke
    for (let z = -85; z >= -106; z -= 1) {
      const u = (-85 - z) / 21;
      const topH = Math.round(5 + 11 * Math.sin(u * Math.PI * 0.85));
      const botH = Math.round(3 + 5 * Math.sin(u * Math.PI * 0.85));
      for (let dy = -botH; dy <= topH; dy += 1) {
        const py = Math.max(1, 8 + dy);
        const isEdge = dy === topH || dy === -botH || z <= -104;
        const col = isEdge ? RIPTIDE_CREST : (dy % 3 === 0 ? FIN_AQUA(0, py, z) : FIN_DEEP(0, py, z));
        point(0, py, z, col);
      }
    }
  });

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 1.48,
  height: 1.4,
  depth: 4.95,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.38, y: 1.36, z: 4.85 }),
    offset: Object.freeze({ x: 0, y: 0.68, z: -0.55 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 115000,
  maxTriangles: 82000,
  maxDrawCalls: 22,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.8, 1.85, 2.95]),
  targetOffset: Object.freeze([0, 0.6, -0.3]),
  fov: 38,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'abyssal_storm_sea_leviathan',
  polityId: 'neutral_storm_shoals',
  sizeTier: 'colossal_megafauna',
  bodySizeM: 4.9,
  rigCategory: 'aquatic',
  habitatMedium: 'aquatic',
  dietType: 'carnivore',
  sculptMode: 'riptide_seawyrm',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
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
        eyeProfile: EYE_PROFILE,
        eyeSockets: EYE_SOCKETS,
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
  name: '怒潮海蛇龙',
  nameEn: 'Riptide Pelagic Seawyrm',
  lore: '盘绕外海暗礁漩涡兴风作浪，昂首卷起水墙前侧肋逆鳞会泛起青光，雷刃顺水流缺口连斩可剥落逆浪鳞。',
  category: 'creature',
  subCategory: 'apex_seawyrm',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'apex',
    'abyssal_storm_sea',
    'riptide_seawyrm',
    'sea_serpent',
    'aquatic',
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
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
