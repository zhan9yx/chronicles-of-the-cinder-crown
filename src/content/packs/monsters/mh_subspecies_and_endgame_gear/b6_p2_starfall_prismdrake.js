/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_starfall_prismdrake.js
 * S5_PHASE2 Wave P2F48 Seat neon01:
 * `c8_end_starfall_prismdrake` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 星陨晶脊龙 / Starfall Prism-Spine Drake (SSS-Tier Colossal Elder Drake).
 *
 * Creature V3.2 upgrades:
 * - Colossal crater-leyline elder drake lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with abyssal night-indigo scales, luminous periwinkle ventral scutes,
 *   an exposed radiant star-cyan/prism-magenta chest mana-core furnace, and towering
 *   staggered star-blue dorsal crystal clusters.
 * - Swept indigo-to-cyan crystalline elder horns, piercing starlight-gold eyes, and a
 *   mana-charged draconic maw articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`).
 * - Mandatory 4-segment foldable elder-drake wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with indigo wing spars, prism carpal hook claws, and cosmic-blue star-edged membranes
 *   spanning 5 crystalline wing fingers.
 * - Four-segment crystal-spined tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`) ending in a
 *   radiant starfall prism crystal tail mace, plus muscular 3-segment digitigrade hindlegs
 *   (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`) resting strictly flush at `y = 0`
 *   on both LOD0 and LOD1, paired with `JointConstraints` and `motionFit`.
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
        -0.16,
        0.064,
        0.224
      ],
      "max": [
        -0.128,
        0.128,
        0.352
      ]
    },
    "center": [
      -0.144,
      0.096,
      0.288
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#312e81",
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
        0.16,
        0.064,
        0.224
      ],
      "max": [
        0.192,
        0.128,
        0.352
      ]
    },
    "center": [
      0.176,
      0.096,
      0.288
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#312e81",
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


export const ASSET_ID = 'c8_end_starfall_prismdrake';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE = 0.032;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_wing_gust',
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
  nightGlow: 0.56,
  moodTint: Object.freeze([0.98, 0.80, 0.08]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.16, 0.064, 0.224], max: [-0.128, 0.128, 0.352] }, center: [-0.144, 0.096, 0.288], facing: [-1, 0, 0], voxelSize: 0.032, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#312e81', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.16, 0.064, 0.224], max: [0.192, 0.128, 0.352] }, center: [0.176, 0.096, 0.288], facing: [1, 0, 0], voxelSize: 0.032, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#312e81', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'avian',
  wingBind: 'spread',
  intelligenceTier: 'High',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'guard',
  wingLag: 0.38,
  glideRatio: 0.56,
  strideHz: 1.36,
  sway: 0.046,
  bob: 0.022,
  headBob: 0.038,
  jawOpen: 0.56,
  tailLag: 0.56,
  crestLag: 0.16,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
  availableActions: AVAILABLE_ACTIONS,
});

const PRISMDRAKE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.52], ry: [-0.5, 0.5], rz: [-0.24, 0.24], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.54, 0.54], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.56], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.36], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.4 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.38], ry: [-0.5, 0.5], rz: [-0.2, 0.2], bend: 0.44 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.36, 0.4], ry: [-0.56, 0.56], rz: [-0.22, 0.22], bend: 0.48 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.36, 0.4], ry: [-0.62, 0.62], rz: [-0.22, 0.22], bend: 0.52 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.88, 0.88] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.88, 0.88] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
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

// Grounded in official endgameMonsterSpecs.js (c8_end_starfall_prismdrake)
const PAL = Object.freeze({
  // Abyssal midnight-indigo & crater-obsidian elder scales
  scaleAbyss: paint('scale', 0x0f172a),
  scaleMidnight: paint('scale', 0x1e1b4b),
  scaleSlate: paint('scale', 0x1e293b),
  scaleIndigo: paint('scale', 0x312e81),
  // Periwinkle-lavender ventral plates & indigo wing spars
  sparIndigo: paint('scale', 0x4f46e5),
  sparBright: paint('scale', 0x6366f1),
  bellyPeriwinkle: paint('scale', 0x818cf8),
  jawMist: paint('scale', 0xc7d2fe),
  // Cosmic blue wing membrane & starfall cyan-magenta prism crystal glow
  wingDeep: paint('scale', 0x1d4ed8),
  wingRoyal: paint('scale', 0x2563eb),
  prismCyan: paint('glaze', 0x38bdf8),
  prismIce: paint('glaze', 0xa5f3fc),
  prismMagenta: paint('glaze', 0xf0abfc),
  prismWhite: paint('glaze', 0xfaf5ff),
  // Piercing starlight-gold eyes & crystalline fangs
  eyeGold: 0xfef08a,
  eyeAmber: 0xfacc15,
  eyePupil: 0x0f172a,
  fangCrystal: 0xe0e7ff,
  // Mana-charged oral cavity
  throat: 0x1e1b4b,
  palate: 0x3730a3,
  gum: 0x6366f1,
  tongue: 0xf0abfc,
  // Abyssal indigo talons
  talonDark: paint('plaster', 0x1e1b4b),
  talonEdge: 0x818cf8,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeStarfallScale(x, y, z, ny = 0) {
  if (ny < -0.24) {
    const scute = ((Math.round(z) % 3) + 3) % 3;
    return evalColor(scute === 0 ? PAL.sparBright : PAL.bellyPeriwinkle, x, y, z);
  }
  const row = ((Math.round(z + Math.abs(x) * 0.45) % 4) + 4) % 4;
  if (ny > 0.62 && Math.abs(x) < 2.8) {
    return evalColor(row === 0 ? PAL.prismCyan : PAL.scaleIndigo, x, y, z);
  }
  if (row === 0) return evalColor(PAL.scaleAbyss, x, y, z);
  if (row === 3 && ny > 0.12) return evalColor(PAL.sparIndigo, x, y, z);
  return evalColor(ny > 0.3 ? PAL.scaleIndigo : PAL.scaleMidnight, x, y, z);
}

function shadeStarfallHead(x, y, z, ny = 0) {
  if (ny < -0.22) return evalColor(PAL.jawMist, x, y, z);
  if (ny > 0.45 && Math.abs(x) < 2.4) return evalColor(PAL.scaleIndigo, x, y, z);
  if (z > 29 && ny > 0.1) return evalColor(PAL.sparBright, x, y, z);
  return evalColor(ny > 0.22 ? PAL.scaleMidnight : PAL.scaleSlate, x, y, z);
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

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 14) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function paintCosmicWingSheet(draw, pA, pB, trailA, trailB, scallop, thick, shadeFn, ribCount, ribColor) {
  const stepsU = Math.max(12, Math.ceil(Math.hypot(pB[0] - pA[0], pB[1] - pA[1], pB[2] - pA[2]) * 1.45));
  for (let iu = 0; iu <= stepsU; iu++) {
    const u = iu / stepsU;
    const lx = pA[0] + (pB[0] - pA[0]) * u;
    const ly = pA[1] + (pB[1] - pA[1]) * u;
    const lz = pA[2] + (pB[2] - pA[2]) * u;
    const sc = scallop ? Math.sin(u * Math.PI) * scallop : 0;
    const tx = trailA[0] + (trailB[0] - trailA[0]) * u;
    const ty = trailA[1] + (trailB[1] - trailA[1]) * u;
    const tz = trailA[2] + (trailB[2] - trailA[2]) * u + sc;
    const stepsV = Math.max(8, Math.ceil(Math.hypot(tx - lx, ty - ly, tz - lz) * 1.45));
    for (let iv = 0; iv <= stepsV; iv++) {
      const v = iv / stepsV;
      const camber = Math.sin(v * Math.PI) * 1.6;
      const x = Math.round(lx + (tx - lx) * v);
      const y = Math.round(ly + (ty - ly) * v + camber);
      const z = Math.round(lz + (tz - lz) * v);
      const col = evalColor(shadeFn, x, y, z, v);
      const under = v > 0.72 ? PAL.prismCyan(x, y, z) : PAL.scaleMidnight(x, y, z);
      const layers = v < 0.26 ? Math.max(3, thick) : thick;
      for (let dy = 0; dy < layers; dy++) {
        draw.point(x, y - dy, z, dy === layers - 1 ? under : col);
      }
    }
  }
  for (let r = 0; r < ribCount; r++) {
    const u = ribCount === 1 ? 0.5 : (r + 0.5) / ribCount;
    const lx = pA[0] + (pB[0] - pA[0]) * u;
    const ly = pA[1] + (pB[1] - pA[1]) * u + 0.6;
    const lz = pA[2] + (pB[2] - pA[2]) * u;
    const sc = scallop ? Math.sin(u * Math.PI) * scallop : 0;
    const tx = trailA[0] + (trailB[0] - trailA[0]) * u;
    const ty = trailA[1] + (trailB[1] - trailA[1]) * u;
    const tz = trailA[2] + (trailB[2] - trailA[2]) * u + sc;
    fillCapsule(draw, [lx, ly, lz], [tx, ty, tz], 1.3, 0.75, ribColor, 10);
  }
}

function paintPrismSpire(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.55,
    (x, y, z, t) =>
      t > 0.72
        ? PAL.prismMagenta(x, y, z)
        : t > 0.34
          ? PAL.prismCyan(x, y, z)
          : PAL.sparIndigo(x, y, z),
    10
  );
}

function buildProfiles() {
  // Colossal SSS elder-drake keeled trunk (z = -22..+18, strictly ascending)
  const body = axialProfile([
    [-22, 20.5, 6.2, 5.4],
    [-14, 22.8, 9.2, 8.0],
    [-4, 25.2, 11.0, 9.6],
    [4, 27.2, 11.8, 10.2],
    [12, 28.6, 9.2, 8.2],
    [18, 29.8, 6.6, 6.0],
  ]);

  // Noble elder-drake neck & horned draconic skull (z = 12..39, strictly ascending)
  const head = axialProfile([
    [12, 30.6, 5.6, 5.2],
    [18, 33.2, 5.4, 5.0],
    [24, 34.4, 6.2, 5.6],
    [31, 33.2, 5.0, 4.6],
    [39, 32.0, 3.4, 3.2],
  ]);

  // Heavy 4-segment crystal-spined mace tail (z = -68..-10, strictly ascending)
  const tail = axialProfile([
    [-68, 15.8, 2.2, 2.0],
    [-54, 16.6, 3.2, 2.8],
    [-40, 17.8, 4.4, 3.8],
    [-26, 19.4, 5.8, 5.0],
    [-10, 21.4, 7.4, 6.2],
  ]);

  return { body, head, tail };
}

function buildStarfallPrismdrakeRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 32.6, 24.0],
    lip: (z) => 32.4 - (z - 24.0) * 0.08,
    tip: 38.2,
    baleen: false,
    skin: (x, y, z, v) => shadeStarfallHead(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'avian',
    { ...options, lodLevel },
    {
      oral: mouth.meta,
      limits: PRISMDRAKE_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
      solve(n, t, clip) {
        const isWalk = clip === 'walk' || clip === 'run';
        const isAtk = clip === 'attack' || clip === 'attack_bite' || clip === 'roar';
        if (n.name.startsWith('tail_')) {
          const idx = Number(n.name.slice(5)) || 0;
          const amp = isWalk ? 0.18 : isAtk ? 0.24 : 0.06;
          n.rotation.y += amp * Math.sin(t * 7.2 - idx * 0.6);
          n.rotation.x += (isWalk ? 0.06 : 0.03) * Math.cos(t * 7.2 - idx * 0.5);
        } else if (n.name === 'neck_0' || n.name === 'head') {
          if (isWalk) {
            n.rotation.x += 0.08 * Math.sin(t * 8.4);
            n.rotation.y += 0.07 * Math.cos(t * 4.2);
          } else if (isAtk) {
            n.rotation.x += 0.15 * Math.sin(t * 6.2);
          }
        }
      },
    }
  );
  _i6w12WrapRigMaterials(kernel, 'scale', (() => {
  const _palEntries = [
      [0x0f172a, 'scale'], [0x1e1b4b, 'scale'], [0x1e293b, 'scale'], [0x312e81, 'scale'],
      [0x4f46e5, 'scale'], [0x6366f1, 'scale'], [0x818cf8, 'scale'], [0xc7d2fe, 'scale'],
      [0x1d4ed8, 'scale'], [0x2563eb, 'scale'],
      [0x38bdf8, 'glass'], [0xa5f3fc, 'glass'], [0xf0abfc, 'glass'], [0xfaf5ff, 'emissive_rune'],
      [0xe0e7ff, 'plaster'],
      [0x3730a3, 'skin_living'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (/head|jaw/.test(bName)) {
        if (rgb === 0xe0e7ff) return 'plaster';
        if (rgb === 0x3730a3 || rgb === 0xf0abfc) return 'skin_living';
      }
      if (/foot|claw|talon/.test(bName) && (rgb === 0x1e1b4b || rgb === 0x818cf8 || rgb === 0xe0e7ff)) {
        return 'plaster';
      }
      if (rgb === 0xfaf5ff) return 'emissive_rune';
      if (rgb === 0x38bdf8 || rgb === 0xa5f3fc || rgb === 0xf0abfc) return 'glass';
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const part = sculptor(kernel);

  // 1. Armored elder-drake pelvis & twin staggered starfall dorsal crystal clusters (z = -22..0)
  part('pelvis', 'root', [0, 23, -10], [-14, 12, -24], [14, 42, 4], (draw) => {
    draw.loft(body, -22, 0, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    paintPrismSpire(draw, [0, 30.8, -13.5], [0, 38.0, -18.5], 2.0);
    paintPrismSpire(draw, [0, 33.0, -5.0], [0, 40.6, -9.8], 2.2);
    for (const sx of [-1, 1]) {
      paintPrismSpire(draw, [sx * 4.5, 29.8, -9.0], [sx * 7.8, 35.4, -12.6], 1.45);
    }
  });

  // 2. Four-segment crystal-spined tail ending in a radiant starfall prism mace
  const tail0Plug = loftSocketPlug(tail, -20, 1, 0.34, 2);
  part('tail_0', 'pelvis', [0, 20, -20], [-10, 12, -34], [10, 32, -14], (draw) => {
    draw.loft(tail, -32, -18, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    paintPrismSpire(draw, [0, 24.0, -22.5], [0, 29.6, -27.0], 1.6);
    paintPrismSpire(draw, [0, 22.8, -29.5], [0, 27.8, -33.4], 1.45);
  });

  const tail1Plug = loftSocketPlug(tail, -32, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 18, -32], [-8, 12, -46], [8, 30, -28], (draw) => {
    draw.loft(tail, -44, -32, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    paintPrismSpire(draw, [0, 21.4, -36.0], [0, 26.2, -40.2], 1.35);
    paintPrismSpire(draw, [0, 20.4, -42.0], [0, 24.8, -45.6], 1.25);
  });

  const tail2Plug = loftSocketPlug(tail, -44, 1, 0.36, 2);
  part('tail_2', 'tail_1', [0, 17, -44], [-8, 10, -58], [8, 28, -40], (draw) => {
    draw.loft(tail, -56, -44, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    tail2Plug.draw(draw.loft, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    paintPrismSpire(draw, [0, 19.6, -48.5], [0, 23.8, -52.2], 1.2);
    paintPrismSpire(draw, [0, 18.8, -54.0], [0, 22.6, -57.2], 1.15);
  });

  const tail3Plug = loftSocketPlug(tail, -56, 1, 0.36, 2);
  part('tail_3', 'tail_2', [0, 16, -56], [-12, 8, -76], [12, 26, -52], (draw) => {
    draw.loft(tail, -68, -56, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    tail3Plug.draw(draw.loft, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    // Radiant starfall prism crystal tail mace (star-cyan core + prism-magenta crown spikes)
    fillEllipsoid(draw, 0, 16.0, -68.0, 5.2, 4.6, 5.2, (x, y, z) =>
      y >= 17.5 ? PAL.prismMagenta(x, y, z) : z <= -70 ? PAL.prismIce(x, y, z) : PAL.prismCyan(x, y, z)
    );
    for (const sx of [-1, 1]) {
      paintPrismSpire(draw, [sx * 3.8, 16.2, -67.0], [sx * 9.6, 18.2, -71.5], 1.5);
    }
    paintPrismSpire(draw, [0, 19.4, -67.5], [0, 24.4, -71.0], 1.5);
    paintPrismSpire(draw, [0, 16.2, -70.0], [0, 17.4, -75.6], 1.4);
  });

  // 3. Colossal elder-drake torso: exposed glowing dragon-crystal chest core + towering dorsal spires
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.34, 2);
  part('torso', 'pelvis', [0, 25, 0], [-16, 14, -4], [16, 46, 22], (draw) => {
    draw.loft(body, 0, 18, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));

    // Exposed radiant dragon-crystal chest mana-core furnace (glowing cyan -> magenta -> starlight core)
    fillEllipsoid(draw, 0, 22.8, 13.8, 5.2, 5.4, 4.2, (x, y, z) => {
      const dist = Math.hypot(x, y - 22.8);
      if (dist <= 2.1 && z >= 15.2) return PAL.prismWhite(x, y, z);
      return y >= 23.8 ? PAL.prismMagenta(x, y, z) : PAL.prismCyan(x, y, z);
    });
    // Dark indigo rib-cage framing bars flanking the glowing chest core
    for (const sx of [-1, 1]) {
      fillCapsule(draw, [sx * 5.2, 26.8, 12.6], [sx * 4.4, 19.2, 14.8], 1.4, 1.2, PAL.scaleAbyss, 8);
      // Lateral dorsal shoulder prism clusters
      paintPrismSpire(draw, [sx * 5.8, 34.4, 6.0], [sx * 10.6, 41.2, 1.5], 1.75);
    }
    // Towering central starfall dorsal crystal ridge
    paintPrismSpire(draw, [0, 35.4, 2.5], [0, 44.6, -2.5], 2.4);
    paintPrismSpire(draw, [0, 36.2, 10.5], [0, 44.2, 5.2], 2.2);
  });

  // 4. Sinuous armored elder-drake neck (neck_0) with crystal crest
  const neckPlug = loftSocketPlug(body, 15, -1, 0.34, 2);
  part('neck_0', 'torso', [0, 30, 15], [-10, 22, 10], [10, 44, 24], (draw) => {
    draw.loft(head, 12, 21, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeStarfallScale(x, y, z, ny));
    paintPrismSpire(draw, [0, 37.2, 16.5], [0, 43.2, 11.8], 1.7);
  });

  // 5. Starfall elder-drake head, swept indigo-cyan prism horns & mana-charged upper jaw
  const headPlug = loftSocketPlug(head, 19, -1, 0.32, 2);
  sculptMatBone(kernel, 'head', 'neck_0', [0, 33, 20], [-16, 24, 16], [16, 50, 43], (draw) => {
    draw.loft(head, 18, 39, mouth.upper);
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeStarfallHead(x, y, z, ny));
    const oralBack = mouth.meta?.back ?? 27;
    const oralThroat = mouth.meta?.throat ?? PAL.throat;
    const oralPalate = mouth.meta?.palate ?? PAL.palate;
    for (let z = 24; z <= oralBack; z++) {
      for (let y = 30; y <= 35; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, oralThroat);
      }
    }
    for (let z = oralBack + 1; z <= 36; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const arch = ax === 0 ? 36 : ax === 1 ? 35 : 33;
        for (let y = 30; y < arch; y++) draw.clear(x, y, z);
        draw.point(x, arch, z, ax <= 1 ? oralPalate : PAL.gum);
        draw.point(x, arch + 1, z, shadeStarfallHead(x, arch + 1, z, 0.2));
      }
    }

    for (const sx of [-1, 1]) {
      // Swept starfall elder-dragon crystal horn (indigo base -> cyan shaft -> starlight ice tip)
      fillCapsule(
        draw,
        [sx * 4.4, 38.4, 24.0],
        [sx * 9.8, 43.8, 16.0],
        2.2,
        1.25,
        (x, y, z, t) =>
          t > 0.62 ? PAL.prismIce(x, y, z) : t < 0.28 ? PAL.sparIndigo(x, y, z) : PAL.prismCyan(x, y, z),
        12
      );
      fillCapsule(
        draw,
        [sx * 9.8, 43.8, 16.0],
        [sx * 13.4, 48.6, 9.0],
        1.2,
        0.55,
        (x, y, z, t) => (t > 0.45 ? PAL.prismMagenta(x, y, z) : PAL.prismIce(x, y, z)),
        8
      );
      // Secondary lateral prism crown tine
      paintPrismSpire(draw, [sx * 8.4, 42.0, 18.4], [sx * 14.0, 44.6, 14.4], 1.3);

      // Option B micro-recessed piercing starlight-gold elder eyes
      for (let ey = 35; ey <= 38; ey++) {
        for (let ez = 27; ez <= 30; ez++) {
          draw.clear(sx * 6, ey, ez);
          draw.clear(sx * 5, ey, ez);
        }
      }
      for (let ey = 35; ey <= 36; ey++) {
        for (let ez = 27; ez <= 30; ez++) {
          draw.point(sx * 4, ey, ez, 0x0f172a);
          const isPupil = ez === 29;
          const isGlint = ey === 36 && ez === 28;
          const col = isGlint ? 0xffffff : isPupil ? PAL.eyePupil : PAL.eyeGold;
          draw.point(sx * 5, ey, ez, col, 'eye_luminous');
        }
      }
      for (let ez = 27; ez <= 30; ez++) {
        draw.point(sx * 5, 37, ez, 0x312e81, 'eyelid_skin');
        draw.point(sx * 6, 37, ez, 0x312e81, 'eyelid_skin');
        draw.point(sx * 5, 38, ez, 0x312e81, 'eyelid_skin');
        draw.point(sx * 6, 38, ez, 0x312e81, 'eyelid_skin');
      }

      // Crystalline fangs along upper jaw
      for (const tz of [30.2, 33.4, 36.4]) {
        draw.point(sx * 3.1, 31.2, tz, PAL.fangCrystal);
        draw.point(sx * 3.1, 30.2, tz, PAL.fangCrystal);
      }
    }

    // Nasal prism prow horn
    paintPrismSpire(draw, [0, 34.8, 36.0], [0, 38.4, 41.2], 1.3);
  });

  // 6. Articulated lower jaw via oralSculpt (reinforced armored chin keel for solid LOD1)
  sculptMatBone(kernel, 'jaw', 'head', [0, 32, 24], [-8, 24, 20], [8, 36, 41], (draw) => {
    draw.loft(head, 23, 38, mouth.lower);
    fillCapsule(
      draw,
      [0, 29.4, 25.5],
      [0, 28.8, 37.0],
      2.7,
      1.35,
      (x, y, z, t) => (t > 0.72 ? PAL.prismCyan(x, y, z) : PAL.jawMist(x, y, z)),
      10
    );
    paintPrismSpire(draw, [0, 28.0, 32.5], [0, 25.2, 36.8], 1.15);
    for (const sx of [-1, 1]) {
      draw.point(sx * 2.7, 31.6, 35.0, PAL.fangCrystal);
      draw.point(sx * 2.9, 31.6, 31.6, PAL.fangCrystal);
    }
    const oralBack = mouth.meta?.back ?? 27;
    const oralTongue = mouth.meta?.tongue ?? PAL.tongue;
    for (let z = oralBack + 1; z <= 36; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = ax === 0 ? 32 : ax === 1 ? 29 : 31;
        for (let y = floorY + 1; y <= 35; y++) draw.clear(x, y, z);
        draw.point(x, floorY, z, ax === 0 ? oralTongue : PAL.gum);
        draw.point(x, floorY - 1, z, evalColor(PAL.jawMist, x, floorY - 1, z));
      }
    }
  });

  // 7. Colossal 4-segment foldable elder-drake wings (canonical L = -X, R = +X)
  for (const side of [
    { key: 'L', sx: -1 },
    { key: 'R', sx: 1 },
  ]) {
    const { key, sx } = side;
    const pSh = [sx * 10, 30, 7];
    const pIn = [sx * 24, 34, 3];
    const pWr = [sx * 40, 36, 7];
    const pTp = [sx * 56, 33, 2];
    const pEnd = [sx * 70, 29, -5];

    // Segment 1: wing_{L,R}_shoulder
    part(
      `wing_${key}_shoulder`,
      'torso',
      pSh,
      [evenLo(Math.min(pSh[0], pIn[0]) - 5), 16, -20],
      [Math.ceil(Math.max(pSh[0], pIn[0]) + 5), 44, 14],
      (draw) => {
        fillCapsule(draw, [pSh[0] - sx * 2, pSh[1], pSh[2]], pIn, 3.8, 3.2, PAL.scaleIndigo, 12);
        paintCosmicWingSheet(
          draw,
          [pSh[0] - sx * 2, pSh[1], pSh[2]],
          [pIn[0] + sx * 1, pIn[1], pIn[2]],
          [pSh[0] - sx * 2, 25, -12],
          [pIn[0] + sx * 1, 28, -16],
          2.0,
          3,
          (x, y, z, v) =>
            v < 0.2 ? PAL.scaleIndigo(x, y, z) : v > 0.78 ? PAL.prismCyan(x, y, z) : PAL.wingDeep(x, y, z),
          2,
          PAL.sparIndigo
        );
      }
    );

    // Segment 2: wing_{L,R}_inner
    part(
      `wing_${key}_inner`,
      `wing_${key}_shoulder`,
      pIn,
      [evenLo(Math.min(pIn[0], pWr[0]) - 5), 16, -24],
      [Math.ceil(Math.max(pIn[0], pWr[0]) + 5), 46, 14],
      (draw) => {
        fillCapsule(draw, [pIn[0] - sx * 2, pIn[1], pIn[2]], pWr, 3.1, 2.6, PAL.sparIndigo, 12);
        paintCosmicWingSheet(
          draw,
          [pIn[0] - sx * 2, pIn[1], pIn[2]],
          [pWr[0] + sx * 1, pWr[1], pWr[2]],
          [pIn[0] - sx * 2, 28, -16],
          [pWr[0] + sx * 1, 29, -20],
          3.0,
          2,
          (x, y, z, v) =>
            v > 0.84
              ? PAL.prismIce(x, y, z)
              : v > 0.64
                ? PAL.prismCyan(x, y, z)
                : v > 0.34
                  ? PAL.wingRoyal(x, y, z)
                  : PAL.wingDeep(x, y, z),
          3,
          PAL.sparBright
        );
      }
    );

    // Segment 3: wing_{L,R}_wrist (carpal prism thumb claw + continuous cosmic membrane)
    part(
      `wing_${key}_wrist`,
      `wing_${key}_inner`,
      pWr,
      [evenLo(Math.min(pWr[0], pTp[0]) - 5), 16, -26],
      [Math.ceil(Math.max(pWr[0], pTp[0]) + 5), 46, 18],
      (draw) => {
        fillCapsule(draw, [pWr[0] - sx * 2, pWr[1], pWr[2]], pTp, 2.5, 1.9, PAL.sparBright, 12);
        paintPrismSpire(draw, [pWr[0], pWr[1] + 1.0, pWr[2] + 1.2], [pWr[0] + sx * 2.6, pWr[1] + 5.8, pWr[2] + 7.2], 1.5);
        paintCosmicWingSheet(
          draw,
          [pWr[0] - sx * 2, pWr[1], pWr[2]],
          [pTp[0] + sx * 1, pTp[1], pTp[2]],
          [pWr[0] - sx * 2, 29, -20],
          [pTp[0] + sx * 1, 27, -20],
          3.2,
          2,
          (x, y, z, v) =>
            v > 0.82
              ? PAL.prismMagenta(x, y, z)
              : v > 0.56
                ? PAL.prismCyan(x, y, z)
                : v > 0.28
                  ? PAL.wingRoyal(x, y, z)
                  : PAL.wingDeep(x, y, z),
          3,
          PAL.prismCyan
        );
      }
    );

    // Segment 4: wing_{L,R}_tip (continuous sweeping crystal-tipped wing-finger fan)
    part(
      `wing_${key}_tip`,
      `wing_${key}_wrist`,
      pTp,
      [evenLo(Math.min(pTp[0], pEnd[0]) - 5), 14, -24],
      [Math.ceil(Math.max(pTp[0], pEnd[0]) + 5), 40, 10],
      (draw) => {
        fillCapsule(draw, [pTp[0] - sx * 2, pTp[1], pTp[2]], pEnd, 1.9, 0.95, PAL.prismCyan, 12);
        paintCosmicWingSheet(
          draw,
          [pTp[0] - sx * 2, pTp[1], pTp[2]],
          pEnd,
          [pTp[0] - sx * 2, 27, -20],
          [pEnd[0] - sx * 2, 26, -12],
          2.2,
          2,
          (x, y, z, v) =>
            v > 0.68 ? PAL.prismMagenta(x, y, z) : v > 0.32 ? PAL.prismCyan(x, y, z) : PAL.wingRoyal(x, y, z),
          3,
          PAL.prismIce
        );
      }
    );
  }

  // 8. Muscular 3-segment digitigrade elder-drake hindlegs strictly flush at y = 0 (canonical L = -X, R = +X)
  for (const side of [
    { key: 'L', sx: -1 },
    { key: 'R', sx: 1 },
  ]) {
    const { key, sx } = side;
    const pHip = [sx * 9, 22, -6];
    const pKnee = [sx * 12, 13, -1];
    const pAnkle = [sx * 11, 5, -5];

    part(
      `leg_${key}_upper`,
      'pelvis',
      pHip,
      [evenLo(Math.min(pHip[0], pKnee[0]) - 6), evenLo(8), evenLo(-14)],
      [Math.ceil(Math.max(pHip[0], pKnee[0]) + 6), 28, 6],
      (draw) => {
        fillCapsule(draw, pHip, pKnee, 4.6, 3.6, PAL.scaleIndigo, 10);
        paintPrismSpire(draw, [sx * 12.2, 17.0, -3.0], [sx * 16.0, 21.0, -6.4], 1.35);
      }
    );

    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      pKnee,
      [evenLo(Math.min(pKnee[0], pAnkle[0]) - 5), evenLo(2), evenLo(-10)],
      [Math.ceil(Math.max(pKnee[0], pAnkle[0]) + 5), 18, 4],
      (draw) => {
        fillCapsule(draw, pKnee, pAnkle, 3.4, 2.7, PAL.scaleSlate, 10);
      }
    );

    part(
      `foot_${key}`,
      `leg_${key}_lower`,
      pAnkle,
      [evenLo(pAnkle[0] - 6), 0, evenLo(-11)],
      [Math.ceil(pAnkle[0] + 6), 8, 8],
      (draw) => {
        // Armored ankle & heel pad flush at y = 0..1 on both LOD0 and LOD1
        fillCapsule(draw, pAnkle, [pAnkle[0], 1.5, -2.0], 2.7, 2.4, PAL.scaleMidnight, 6);
        for (const [dx, dz] of [
          [-2.8, 5.2],
          [0, 6.2],
          [2.8, 5.2],
        ]) {
          fillCapsule(
            draw,
            [pAnkle[0] + dx * 0.4, 1.6, -1.5],
            [pAnkle[0] + dx, 1.0, dz],
            1.4,
            0.9,
            (x, y, z, t) => (t > 0.65 ? PAL.talonEdge : PAL.talonDark(x, y, z)),
            6
          );
          // Ground-contact claw pads strictly at y = 0 and y = 1
          const fx = Math.round(pAnkle[0] + dx);
          const fz = Math.round(dz);
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = -1; oz <= 1; oz++) {
              draw.point(fx + ox, 0, fz + oz, PAL.talonDark(fx + ox, 0, fz + oz));
              draw.point(fx + ox, 1, fz + oz, PAL.talonEdge);
            }
          }
        }
        // Rear hallux spur flush at y = 0..1
        fillCapsule(draw, [pAnkle[0], 1.8, -4.5], [pAnkle[0], 1.0, -9.0], 1.3, 0.85, PAL.talonDark, 5);
        for (let ox = -1; ox <= 1; ox++) {
          draw.point(pAnkle[0] + ox, 0, -9, PAL.talonDark(pAnkle[0] + ox, 0, -9));
          draw.point(pAnkle[0] + ox, 1, -9, PAL.talonEdge);
        }
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const id = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || ASSET_ID);
  return buildStarfallPrismdrakeRig(id, {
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

function _w7b_orig_build(idOrCtx = {}, maybeCtx) {
  return buildVisual(idOrCtx, maybeCtx);
}

const STARFALL_PRISMDRAKE_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '星陨晶脊龙',
  nameEn: 'Starfall Prism-Spine Drake',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'colossal_megafauna',
  habitatBiome: 'starfall_crater_leyline',
  threatRank: 'SSS',
  weaknessDamageType: 'bludgeoning_dragon',
  dietCategory: 'mana_parasite',
  trophicTier: 5,
  circadianHabit: 'mana_tide_cycle',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '星陨晶脊龙',
  nameEn: 'Starfall Prism-Spine Drake',
  lore: '盘踞陨石坑晶化地脉的高阶古龙种，背脊星蓝晶簇蓄满魔素光流，趁其喷吐光束后力竭倒伏时敲击胸腔取龙晶核。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'biped',
  sizeTier: 'colossal_megafauna',
  endgameSpeciesSlug: 'starfall_prismdrake',
  variantClassification: 'abyssal_apex',
  habitatBiome: 'starfall_crater_leyline',
  threatTier: 'SSS',
  weaknessDamageType: 'bludgeoning_dragon',
  dietCategory: 'mana_parasite',
  trophicTier: 5,
  circadianHabit: 'mana_tide_cycle',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'subspecies',
    'endgame',
    'starfall_prismdrake',
    'starfall_drake',
    'creature_v3_2',
  ]),
  metadata: Object.freeze({
    threatRank: 'SSS',
    habitatBiome: 'starfall_crater_leyline',
    breakableParts: Object.freeze(['chest_dragon_crystal_core', 'starfall_dorsal_spires', 'prism_tail_mace']),
    weaknessDamageType: 'bludgeoning_dragon',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'starfall_prismdrake',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: STARFALL_PRISMDRAKE_ARCHETYPE_INSTANCE,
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
