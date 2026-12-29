/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_darkriver_lure_wyrm.js
 * S5_PHASE2 Wave P2F50 Seat neon01:
 * `c9_dws_mon_darkriver_lure_wyrm` (packId: `pack_c9_deepwell_secret_floors_and_bosses`)
 * 暗河灯饵潜蛟 / Subterranean-River Angler-Lure Wyrm (Colossal Serpentine Aquatic Ambush Predator).
 *
 * Creature V3.2 upgrades:
 * - Elongated abyssal subterranean-river wyrm lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) across an 8-segment flexible serpentine spine (`head` -> `neck_0` ->
 *   `torso` -> `pelvis` -> `tail_0..tail_4`) clad in deep river-slate scales, sea-teal dorsal
 *   fin ribbons, bioluminescent cyan lateral-line pores, and a sweeping eel-like caudal paddle
 *   (`MPAL_ABYSS_WYRM`).
 * - Articulated overhanging angler-lure stalk (`lure_esca` on `head`) dangling a luminous
 *   miner's-lantern cyan-white crystal orb (`0x6ef5e8` / `0xbaff9e` / `0xf2fffa`) in front
 *   of the brow to lure river-crossing travelers into ambush range.
 * - Needle-fanged ambush jaws articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`), flared bioluminescent gill frills, and paired ribbed aquatic pectoral fins
 *   (`fin_L`, `fin_R`), strictly grounded flush at `y = 0` on both LOD0 and LOD1, paired with
 *   `JointConstraints` and `motionFit` (`preset: 'gel'` + `archetype: 'serpentine'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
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
        -0.168,
        0.056,
        0.14
      ],
      "max": [
        -0.112,
        0.112,
        0.252
      ]
    },
    "center": [
      -0.14,
      0.084,
      0.196
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#38bdf8",
    "eyelidHex": "#1e293b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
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
        0.056,
        0.14
      ],
      "max": [
        0.196,
        0.112,
        0.252
      ]
    },
    "center": [
      0.168,
      0.084,
      0.196
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#38bdf8",
    "eyelidHex": "#1e293b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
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


export const ASSET_ID = 'c9_dws_mon_darkriver_lure_wyrm';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
export const VOXEL_SIZE = 0.028;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_charge',
  'backstep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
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
  nightGlow: 0.62,
  moodTint: Object.freeze([0.38, 0.92, 0.98]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.168, 0.056, 0.14], max: [-0.112, 0.112, 0.252] }, center: [-0.14, 0.084, 0.196], facing: [-1, 0, 0], voxelSize: 0.028, pupilShape: 'VerticalSlit', irisHex: '#38bdf8', eyelidHex: '#1e293b', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.14, 0.056, 0.14], max: [0.196, 0.112, 0.252] }, center: [0.168, 0.084, 0.196], facing: [1, 0, 0], voxelSize: 0.028, pupilShape: 'VerticalSlit', irisHex: '#38bdf8', eyelidHex: '#1e293b', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'gel',
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 1.45,
  sway: 0.09,
  lateral: 0.08,
  bob: 0.015,
  headBob: 0.03,
  jawOpen: 0.54,
  tailLag: 0.65,
  crestLag: 0.28,
  breathHz: 0.44,
  breath: 0.012,
  curiosity: 0.34,
  windup: 0.32,
  strike: 0.12,
  recovery: 0.36,
  availableActions: AVAILABLE_ACTIONS,
});

const WYRM_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.22, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.32 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.56, 0.56], rz: [-0.24, 0.24], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.56], ry: [0, 0], rz: [0, 0] }),
  lure_esca: jointLimits('lure_esca', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.38, 0.38] }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.36, 0.36], ry: [-0.54, 0.54], rz: [-0.42, 0.42] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.36, 0.36], ry: [-0.54, 0.54], rz: [-0.42, 0.42] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.2, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.32 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.2, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.32 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.2, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.32 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.34, 0.38], ry: [-0.66, 0.66], rz: [-0.22, 0.22], bend: 0.56 }),
  tail_4: jointLimits('tail_4', false, { rx: [-0.36, 0.4], ry: [-0.7, 0.7], rz: [-0.24, 0.24], bend: 0.6 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -7 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 16 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official MPAL_ABYSS_WYRM from secretMonsterAndRelicSpecs.js
const PAL = Object.freeze({
  // Abyssal subterranean-river dark slate & navy scales
  scaleAbyss: paint('scale', 0x16222e),
  scaleDeep: paint('scale', 0x223547),
  scaleSlate: paint('scale', 0x304b63),
  scaleSteel: paint('scale', 0x426482),
  // Murky river-teal flanks & ventral belly scutes
  tealDark: paint('scale', 0x355957),
  tealMid: paint('scale', 0x497875),
  tealLight: paint('scale', 0x629995),
  // Bioluminescent fin rays & angler-lure lantern crystal orb
  glowTeal: paint('scale', 0x2ed4c6),
  glowCyan: paint('scale', 0x6ef5e8),
  lureChartreuse: paint('scale', 0xbaff9e),
  lureWhite: paint('plaster', 0xf2fffa),
  // Eyes & needle ambush fangs
  eyeGlow: 0x6ef5e8,
  eyeCore: 0xf2fffa,
  eyePupil: 0x16222e,
  fangNeedle: 0xf2fffa,
  // Oral cavity
  throat: 0x16222e,
  palate: 0x223547,
  gum: 0x355957,
  tongue: 0x629995,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeWyrmScale(x, y, z, ny = 0) {
  if (ny < -0.28) {
    const band = ((Math.round(z) % 3) + 3) % 3;
    return evalColor(band === 0 ? PAL.tealMid : PAL.tealLight, x, y, z);
  }
  const rz = Math.round(z);
  const ax = Math.abs(Math.round(x));
  // Bioluminescent lateral-line river lure pores
  if (Math.abs(ny) < 0.22 && ((rz % 6) + 6) % 6 === 0 && ax >= 4) {
    return evalColor(PAL.glowTeal, x, y, z);
  }
  const row = ((Math.round(z + ax * 0.4) % 4) + 4) % 4;
  if (ny > 0.6 && ax <= 2) return evalColor(row === 0 ? PAL.glowTeal : PAL.scaleAbyss, x, y, z);
  if (row === 0) return evalColor(PAL.scaleAbyss, x, y, z);
  if (row === 3 && ny > 0.1) return evalColor(PAL.tealDark, x, y, z);
  return evalColor(ny > 0.3 ? PAL.scaleDeep : PAL.scaleSlate, x, y, z);
}

function shadeWyrmHead(x, y, z, ny = 0) {
  if (ny < -0.24) return evalColor(PAL.tealLight, x, y, z);
  if (ny > 0.48 && Math.abs(x) <= 2.4) return evalColor(PAL.scaleAbyss, x, y, z);
  if (z > 42 && ny > 0.1) return evalColor(PAL.scaleSteel, x, y, z);
  return evalColor(ny > 0.2 ? PAL.scaleDeep : PAL.scaleSlate, x, y, z);
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, shadeFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  const invX = 1 / Math.max(0.5, rx);
  const invY = 1 / Math.max(0.5, ry);
  const invZ = 1 / Math.max(0.5, rz);
  for (let z = z0; z <= z1; z++) {
    const dz = (z - cz) * invZ;
    const dz2 = dz * dz;
    if (dz2 > 1) continue;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invY;
      const dyz2 = dy * dy + dz2;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invX;
        if (dx * dx + dyz2 <= 1) {
          draw.point(x, y, z, evalColor(shadeFn, x, y, z));
        }
      }
    }
  }
}

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 12) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function paintDorsalFinRibbon(draw, profile, z0, z1, height, glowEdge = true) {
  for (let z = z0; z <= z1; z++) {
    const [cy, , ry] = profile(z);
    const wave = Math.sin(z * 0.45) * 1.4;
    const h = Math.max(2, Math.round(height + wave));
    const yBase = Math.round(cy + ry - 1);
    const isRay = ((z % 4) + 4) % 4 === 0;
    for (let dy = 0; dy <= h; dy++) {
      const t = dy / Math.max(1, h);
      const col =
        glowEdge && t > 0.72
          ? PAL.glowCyan(0, yBase + dy, z)
          : isRay
            ? PAL.glowTeal(0, yBase + dy, z)
            : PAL.tealMid(0, yBase + dy, z);
      draw.point(0, yBase + dy, z, col);
      if (dy <= Math.ceil(h * 0.5)) {
        draw.point(-1, yBase + dy, z, PAL.tealDark(-1, yBase + dy, z));
        draw.point(1, yBase + dy, z, PAL.tealDark(1, yBase + dy, z));
      }
    }
  }
}

function buildProfiles() {
  // Continuous sinuous subterranean-river wyrm spine (z = -92..+54, strictly ascending)
  const spine = axialProfile([
    [-92, 9.0, 1.8, 2.2],
    [-76, 8.2, 2.8, 3.0],
    [-60, 7.6, 4.0, 3.8],
    [-44, 7.2, 5.2, 4.8],
    [-28, 7.2, 6.6, 5.8],
    [-12, 7.6, 7.8, 6.8],
    [4, 9.4, 8.4, 7.4],
    [16, 13.8, 7.8, 7.0],
    [26, 20.5, 6.4, 6.0],
    [34, 24.8, 6.8, 6.0],
    [42, 24.4, 6.0, 5.2],
    [52, 23.2, 3.8, 3.6],
  ]);

  return { spine };
}

function buildDarkriverLureWyrmRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { spine } = buildProfiles();

  const mouth = oralSculpt(spine, {
    hinge: [0, 23.6, 36.0],
    lip: (z) => 23.6 - (z - 36.0) * 0.08,
    tip: 51.2,
    baleen: false,
    skin: (x, y, z, v) => shadeWyrmHead(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'serpentine',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, back: 41, tip: 47 },
      limits: WYRM_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
      solve(n, t, clip) {
        const isStrike = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_charge' || clip === 'roar';
        const isSpecial = clip === 'special';
        // Eerie miner's-lantern angler-lure pendulum sway
        if (n.name === 'lure_esca') {
          n.rotation.z = (isSpecial ? 0.34 : 0.16) * Math.sin(t * 3.1);
          n.rotation.x = (isStrike ? -0.28 : 0.08) + 0.1 * Math.cos(t * 2.4);
        }
        // Paired aquatic pectoral fins sculling gently
        if (n.name === 'fin_L' || n.name === 'fin_R') {
          const s = n.name === 'fin_L' ? 1 : -1;
          n.rotation.y = s * (0.14 + 0.24 * Math.sin(t * (isStrike ? 6.5 : 3.2)));
          n.rotation.z = s * (0.08 * Math.cos(t * 2.8));
        }
        // Sinuous lateral serpentine wave along multi-segment tail
        if (n.name.startsWith('tail_')) {
          const idx = Number(n.name.slice(5)) || 0;
          const freq = isStrike ? 5.6 : 2.8;
          const amp = (0.12 + idx * 0.04) * (isStrike ? 1.45 : 1.0);
          n.rotation.y += amp * Math.sin(t * freq - idx * 0.72);
        }
      },
    }
  );
  _i6w12WrapRigMaterials(kernel, 'scale', (() => {
  const _palEntries = [
      [0x16222e, 'scale'], [0x223547, 'scale'], [0x304b63, 'scale'], [0x426482, 'scale'],
      [0x355957, 'scale'], [0x497875, 'scale'], [0x629995, 'scale'],
      [0x2ed4c6, 'emissive_rune'], [0x6ef5e8, 'emissive_rune'], [0xbaff9e, 'emissive_rune'], [0xf2fffa, 'emissive_rune'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (/head|jaw/.test(bName)) {
        if (rgb === 0xf2fffa) return 'plaster';
      }
      if (/lure/.test(bName)) {
        if (rgb === 0xf2fffa || rgb === 0xbaff9e || rgb === 0x6ef5e8 || rgb === 0x2ed4c6) return 'emissive_rune';
        return 'scale';
      }
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const part = sculptor(kernel);

  // 1. Grounded serpentine pelvis (`pelvis`, z = -18..0) strictly flush at y = 0..1 on LOD0 & LOD1
  part('pelvis', 'root', [0, 8, -9], [-10, 0, -20], [10, 22, 4], (draw) => {
    draw.loft(spine, -18, 0, (x, y, z, ny) => shadeWyrmScale(x, y, z, ny));
    paintDorsalFinRibbon(draw, spine, -18, 0, 5.5, true);
    // Broad flattened ventral river-bed contact keel strictly at y = 0 and y = 1 (LOD0 & LOD1)
    for (let z = -16; z <= -2; z++) {
      for (let x = -5; x <= 5; x++) {
        draw.point(x, 0, z, PAL.tealMid(x, 0, z));
        draw.point(x, 1, z, PAL.tealLight(x, 1, z));
      }
    }
  });

  // 2. Five-segment continuous flexible serpentine tail (`tail_0` -> `tail_4`) + caudal paddle fin
  const tailSegs = [
    { name: 'tail_0', parent: 'pelvis', from: -32, to: -18, pivot: -18, finH: 5.2 },
    { name: 'tail_1', parent: 'tail_0', from: -46, to: -32, pivot: -32, finH: 4.8 },
    { name: 'tail_2', parent: 'tail_1', from: -60, to: -46, pivot: -46, finH: 4.4 },
    { name: 'tail_3', parent: 'tail_2', from: -74, to: -60, pivot: -60, finH: 4.0 },
    { name: 'tail_4', parent: 'tail_3', from: -88, to: -74, pivot: -74, finH: 4.6 },
  ];

  for (const { name, parent, from, to, pivot, finH } of tailSegs) {
    const plug = loftSocketPlug(spine, pivot, 1, 0.36, 2);
    const [pivotCy] = spine(pivot);
    const isTip = name === 'tail_4';
    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [-10, evenLo(1), evenLo(isTip ? from - 10 : from - 4)],
      [10, 22, to + 6],
      (draw) => {
        draw.loft(spine, from, to, (x, y, z, ny) => shadeWyrmScale(x, y, z, ny));
        plug.draw(draw.loft, (x, y, z, ny) => shadeWyrmScale(x, y, z, ny));
        paintDorsalFinRibbon(draw, spine, from, to, finH, true);

        // Sweeping bioluminescent eel-like caudal paddle fin on tail_4
        if (isTip) {
          for (let z = -96; z <= -78; z++) {
            const t = (-78 - z) / 18;
            const halfH = Math.round(3.5 + Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) * 5.8);
            const cy = 9;
            for (let dy = -halfH; dy <= halfH; dy++) {
              const isEdge = Math.abs(dy) >= halfH - 1 || z <= -94;
              const col = isEdge
                ? PAL.glowCyan(0, cy + dy, z)
                : ((z + dy) & 2) === 0
                  ? PAL.glowTeal(0, cy + dy, z)
                  : PAL.tealMid(0, cy + dy, z);
              draw.point(0, cy + dy, z, col);
              if (Math.abs(dy) <= Math.ceil(halfH * 0.45)) {
                draw.point(-1, cy + dy, z, PAL.tealDark(-1, cy + dy, z));
                draw.point(1, cy + dy, z, PAL.tealDark(1, cy + dy, z));
              }
            }
          }
        }
      }
    );
  }

  // 3. Rising sinuous anterior trunk (`torso`, z = 0..18)
  const torsoPlug = loftSocketPlug(spine, 0, -1, 0.34, 2);
  part('torso', 'pelvis', [0, 9, 0], [-12, 2, -4], [12, 30, 22], (draw) => {
    draw.loft(spine, 0, 18, (x, y, z, ny) => shadeWyrmScale(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeWyrmScale(x, y, z, ny));
    paintDorsalFinRibbon(draw, spine, 0, 18, 6.2, true);
  });

  // 4. Paired ribbed aquatic pectoral fins (`fin_L`, `fin_R` on `torso`)
  for (const [side, sx] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const pRoot = [sx * 8, 10, 10];
    const pTip = [sx * 22, 6, 0];
    part(
      `fin_${side}`,
      'torso',
      pRoot,
      [evenLo(Math.min(pRoot[0], pTip[0]) - 3), evenLo(2), evenLo(-6)],
      [Math.ceil(Math.max(pRoot[0], pTip[0]) + 3), 16, 15],
      (draw) => {
        fillCapsule(draw, pRoot, pTip, 2.2, 1.0, PAL.scaleSlate, 10);
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const fx = pRoot[0] + (pTip[0] - pRoot[0]) * t;
          const fy = pRoot[1] + (pTip[1] - pRoot[1]) * t;
          const fz = pRoot[2] + (pTip[2] - pRoot[2]) * t;
          const span = Math.round(3 + Math.sin(t * Math.PI) * 5.5);
          for (let dz = 0; dz <= span; dz++) {
            const isEdge = dz >= span - 1 || i >= 9;
            const col = isEdge
              ? PAL.glowCyan(Math.round(fx), Math.round(fy), Math.round(fz - dz))
              : ((i + dz) & 1) === 0
                ? PAL.glowTeal(Math.round(fx), Math.round(fy), Math.round(fz - dz))
                : PAL.tealMid(Math.round(fx), Math.round(fy), Math.round(fz - dz));
            draw.point(Math.round(fx), Math.round(fy), Math.round(fz - dz), col);
            draw.point(Math.round(fx), Math.round(fy) - 1, Math.round(fz - dz), PAL.tealDark(Math.round(fx), Math.round(fy) - 1, Math.round(fz - dz)));
          }
        }
      }
    );
  }

  // 5. Arching ambush serpent neck (`neck_0`, z = 16..34) with bioluminescent gill frills
  const neckPlug = loftSocketPlug(spine, 18, -1, 0.34, 2);
  part('neck_0', 'torso', [0, 15, 18], [-14, 8, 12], [14, 36, 36], (draw) => {
    draw.loft(spine, 16, 34, (x, y, z, ny) => shadeWyrmScale(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeWyrmScale(x, y, z, ny));
    paintDorsalFinRibbon(draw, spine, 16, 32, 5.6, true);
    // Flared glowing river-wyrm gill frills along sides of neck
    for (const sx of [-1, 1]) {
      for (const [gz, gy] of [
        [24, 20],
        [28, 23],
      ]) {
        fillCapsule(
          draw,
          [sx * 6.0, gy, gz],
          [sx * 12.2, gy + 2.4, gz - 4.2],
          1.5,
          0.7,
          (x, y, z, t) => (t > 0.6 ? PAL.glowCyan(x, y, z) : PAL.tealMid(x, y, z)),
          7
        );
      }
    }
  });

  // 6. Abyssal angler-wyrm skull (`head`, z = 32..52) with needle fangs & sweeping barbels
  const headPlug = loftSocketPlug(spine, 34, -1, 0.34, 2);
  sculptMatBone(kernel, 'head', 'neck_0', [0, 24, 34], [-14, 16, 28], [14, 38, 56], (draw) => {
    draw.loft(spine, 32, 52, (x, y, z, ny, nx, depth) => {
      const col = mouth.upper(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeWyrmHead(x, y, z, ny);
      }
      return col;
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeWyrmHead(x, y, z, ny));

    for (const sx of [-1, 1]) {
      // Swept aquatic cheek-fin crests
      fillCapsule(
        draw,
        [sx * 5.8, 26.8, 36.5],
        [sx * 11.4, 31.2, 29.0],
        1.6,
        0.75,
        (x, y, z, t) => (t > 0.65 ? PAL.glowTeal(x, y, z) : PAL.scaleSteel(x, y, z)),
        8
      );
      // Option B micro-recessed deep-river pale-cyan ambush eyes
      for (let ey = 26; ey <= 29; ey++) {
        for (let ez = 39; ez <= 42; ez++) {
          draw.clear(sx * 6, ey, ez);
          draw.clear(sx * 5, ey, ez);
        }
      }
      for (let ey = 26; ey <= 27; ey++) {
        for (let ez = 39; ez <= 42; ez++) {
          draw.point(sx * 4, ey, ez, 0x0f172a);
          const isPupil = ez === 41;
          const isGlint = ey === 27 && ez === 40;
          const col = isGlint ? PAL.eyeCore : isPupil ? PAL.eyePupil : PAL.eyeGlow;
          draw.point(sx * 5, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 39; ez <= 42; ez++) {
        draw.point(sx * 5, 28, ez, 0x1e293b, 'eyelid_skin');
        draw.point(sx * 6, 28, ez, 0x1e293b, 'eyelid_skin');
        draw.point(sx * 5, 29, ez, 0x1e293b, 'eyelid_skin');
        draw.point(sx * 6, 29, ez, 0x1e293b, 'eyelid_skin');
      }

      // Sweeping sensory catfish-like whisker barbels
      fillCapsule(
        draw,
        [sx * 4.4, 23.0, 47.0],
        [sx * 11.8, 19.5, 42.0],
        1.0,
        0.55,
        (x, y, z, t) => (t > 0.6 ? PAL.glowCyan(x, y, z) : PAL.tealLight(x, y, z)),
        8
      );

      // Translucent needle ambush fangs along upper jaw
      for (const tz of [41.5, 44.5, 47.5, 50.0]) {
        draw.point(sx * 3.0, 22.0, tz, PAL.fangNeedle);
        draw.point(sx * 3.0, 21.0, tz, PAL.fangNeedle);
      }
    }
    // Interior-only sealed throat bulkhead at z = 36 wrapped in abyssal scales
    for (let x = -2; x <= 2; x++) {
      for (let y = 21; y <= 25; y++) draw.point(x, y, 36, mouth.meta.throat);
      draw.point(x, 20, 36, PAL.scaleDeep(x, 20, 36));
    }
    for (let y = 21; y <= 25; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 36, PAL.scaleDeep(sx, y, 36));
    }
    // Interior-only vaulted palate roof (z = 43..44) strictly at x = 0 beneath dorsal skull
    for (let z = 43; z <= 44; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 26 : 24;
        for (let y = 16; y < yRoof; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, yRoof, z, PAL.palate);
          draw.point(0, yRoof + 1, z, PAL.scaleDeep(0, yRoof + 1, z));
        } else {
          for (let y = yRoof; y <= 26; y++) draw.point(x, y, z, PAL.scaleDeep(x, y, z));
        }
      }
    }
    for (let z = 42; z <= 48; z++) draw.clear(0, 23, z);
  });

  // 7. Hanging miner's-lantern angler-lure stalk & glowing crystal esca orb (`lure_esca` on `head`)
  part('lure_esca', 'head', [0, 30, 40], [-6, 22, 38], [6, 44, 62], (draw) => {
    // Arching cartilaginous illicium stalk rising from brow and curving ahead of snout
    fillCapsule(draw, [0, 30.0, 40.0], [0, 40.0, 46.5], 1.5, 1.2, PAL.scaleSteel, 9);
    fillCapsule(draw, [0, 40.0, 46.5], [0, 41.0, 55.5], 1.2, 1.0, PAL.tealLight, 8);
    fillCapsule(draw, [0, 41.0, 55.5], [0, 34.0, 57.5], 1.0, 0.9, PAL.glowTeal, 7);
    // Glowing miner's-lantern cyan-white crystal lure orb (solid on both LOD0 & LOD1)
    fillEllipsoid(draw, 0, 30.5, 57.5, 3.6, 4.0, 3.6, (x, y, z) => {
      const d = Math.hypot(x, y - 30.5, z - 57.5);
      if (d <= 1.8) return PAL.lureWhite(x, y, z);
      return d <= 2.9 ? PAL.lureChartreuse(x, y, z) : PAL.glowCyan(x, y, z);
    });
    // Subtle dark lantern-cage filaments around orb resembling a sunken miner's lamp
    for (const sx of [-1, 1]) {
      draw.point(sx * 3, 33, 57, PAL.scaleAbyss(sx * 3, 33, 57));
      draw.point(sx * 3, 28, 57, PAL.scaleAbyss(sx * 3, 28, 57));
    }
  });

  // 8. Articulated lower ambush jaw (`jaw` via oralSculpt, reinforced chin keel for LOD1)
  sculptMatBone(kernel, 'jaw', 'head', [0, 23, 36], [-8, 16, 32], [8, 26, 54], (draw) => {
    draw.loft(spine, 35, 51, (x, y, z, ny, nx, depth) => {
      const col = mouth.lower(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return PAL.scaleDeep(x, y, z);
      }
      return col;
    });
    fillCapsule(
      draw,
      [0, 20.6, 37.5],
      [0, 20.2, 50.0],
      2.6,
      1.4,
      (x, y, z, t) => (t > 0.7 ? PAL.tealLight(x, y, z) : PAL.scaleDeep(x, y, z)),
      10
    );
    for (const sx of [-1, 1]) {
      for (const tz of [43.0, 46.5, 49.5]) {
        draw.point(sx * 2.6, 22.8, tz, PAL.fangNeedle);
      }
    }
    for (let z = 43; z <= 44; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 20 : 22;
        for (let y = yTop + 1; y <= 26; y++) draw.clear(x, y, z);
        draw.point(x, 18, z, PAL.scaleDeep(x, 18, z));
        draw.point(x, 19, z, PAL.scaleDeep(x, 19, z));
        if (ax === 0) {
          draw.point(0, yTop, z, PAL.tongue);
        } else {
          for (let y = 20; y <= yTop; y++) draw.point(x, y, z, PAL.scaleDeep(x, y, z));
        }
      }
    }
    draw.point(0, 20, 45, PAL.scaleDeep(0, 20, 45));
  });

  return kernel.complete();
}

function _w7b_orig_buildVisual(ctx = {}) {
  return buildDarkriverLureWyrmRig(ASSET_ID, {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0),
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
}

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DARKRIVER_LURE_WYRM_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '暗河灯饵潜蛟',
  nameEn: 'Subterranean-River Angler-Lure Wyrm',
  category: 'creature',
  rigCategory: 'serpentine_aquatic',
  sizeTier: 'colossal_megafauna',
  polityId: 'kingdom_greyharbor_south',
  magicStoneTier: 'B',
  dietCategory: 'carnivore',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  pairedRelicId: 'c9_dws_rel_lure_wyrm_angler_core',
  name: '暗河灯饵潜蛟',
  nameEn: 'Subterranean-River Angler-Lure Wyrm',
  lore: '伏于深井地下暗河深渊的修长水栖潜蛟，额前悬垂酷似遇难矿灯的青白晶球，专诱渡河旅人靠近突袭。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'serpentine_aquatic',
  sizeTier: 'colossal_megafauna',
  polityId: 'kingdom_greyharbor_south',
  secretFloorRange: Object.freeze([58, 82]),
  primaryStratumIndex: 5,
  dietCategory: 'carnivore',
  magicStoneTier: 'B',
  rarityTier: 4,
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'labyrinth_structures',
    'c9_secret_monster',
    'angler_wyrm',
    'ambush_aquatic',
    'creature_v3_2',
  ]),
  metadata: Object.freeze({
    pairedRelicId: 'c9_dws_rel_lure_wyrm_angler_core',
    polityId: 'kingdom_greyharbor_south',
    breakableParts: Object.freeze(['angler_lure_lantern_core', 'caudal_fin_blade']),
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'darkriver_lure_wyrm',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: DARKRIVER_LURE_WYRM_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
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
