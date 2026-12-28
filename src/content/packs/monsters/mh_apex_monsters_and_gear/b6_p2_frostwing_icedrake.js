/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_frostwing_icedrake.js
 * S5_PHASE2 Wave P2F43 Seat neon01:
 * `c7_apex_frostwing_icedrake` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 霜翼冰龙 / 霜翼冰脊龙 / Frostwing Icedrake (S-Tier Apex).
 *
 * Creature V3.2 upgrades:
 * - Polar S-tier apex wyvern lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with abyssal-navy and snow-silver scaled armor, radiant glacial-cyan
 *   dorsal crystal spines, and pale frosted ventral chest plates.
 * - Swept bifurcated ice-crown horns, piercing golden-amber eyes, and frost-breath fanged
 *   jaws articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`,
 *   `mouth.condyle`).
 * - Mandatory 4-segment folded frost-crystal wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with snow-silver bone spars, carpal ice-hook thumb claws, and crystalline cyan wing
 *   membranes radiating across 5 frost-bone wing fingers.
 * - Four-segment ice-spined whip tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`) terminating
 *   in a glowing crystalline ice-halberd tail fan, plus muscular digitigrade wyvern hindlegs
 *   strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` and
 *   `motionFit`.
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
        -0.14,
        0.056,
        0.196
      ],
      "max": [
        -0.112,
        0.112,
        0.252
      ]
    },
    "center": [
      -0.126,
      0.084,
      0.224
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#94a3b8",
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
        0.14,
        0.056,
        0.196
      ],
      "max": [
        0.168,
        0.112,
        0.252
      ]
    },
    "center": [
      0.154,
      0.084,
      0.224
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#94a3b8",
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


export const ASSET_ID = 'c7_apex_frostwing_icedrake';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
export const VOXEL_SIZE = 0.028;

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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.58,
  moodTint: Object.freeze([0.98, 0.80, 0.08]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.14, 0.056, 0.196], max: [-0.112, 0.112, 0.252] }, center: [-0.126, 0.084, 0.224], facing: [-1, 0, 0], voxelSize: 0.028, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#94a3b8', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.14, 0.056, 0.196], max: [0.168, 0.112, 0.252] }, center: [0.154, 0.084, 0.224], facing: [1, 0, 0], voxelSize: 0.028, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#94a3b8', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'High';
export const ATTACK_STYLE = 'raptor_talon_dive';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  wingLag: 0.36,
  glideRatio: 0.54,
  strideHz: 1.38,
  sway: 0.048,
  bob: 0.024,
  headBob: 0.04,
  jawOpen: 0.52,
  tailLag: 0.52,
  crestLag: 0.18,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.4,
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions: AVAILABLE_ACTIONS,
});

const ICEDRAKE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.52], ry: [-0.5, 0.5], rz: [-0.24, 0.24], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.54, 0.54], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.52], ry: [0, 0], rz: [0, 0] }),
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
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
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

// Grounded in official apexMonsterSpecs.js (c7_apex_frostwing_icedrake)
const PAL = Object.freeze({
  // Abyssal glacial-navy & steel-blue armored scales
  scaleNavy: paint('scale', 0x1b2d48),
  scaleSlate: paint('scale', 0x2c4663),
  scaleGlacier: paint('scale', 0x3b5b7e),
  // Snow-silver & frosted pale-blue ventral plates & wing bone spars
  silverMid: paint('scale', 0x94a3b8),
  silverLight: paint('scale', 0xcbd5e1),
  bellyFrost: paint('scale', 0xdbeafe),
  // Radiant crystalline glacial-cyan & ice-white spines, horns & wing membranes
  iceCyan: paint('glaze', 0x38bdf8),
  iceSky: paint('glaze', 0x7dd3fc),
  icePale: paint('glaze', 0xbae6fd),
  iceWhite: paint('glaze', 0xe0f2fe),
  // Piercing golden-amber eyes & frost fangs
  eyeGold: 0xfacc15,
  eyeCore: 0xfef9c3,
  eyePupil: 0x0f172a,
  fangIce: 0xf8fafc,
  // Frost-breath oral cavity
  throat: 0x172554,
  palate: 0x1e40af,
  gum: 0x3b82f6,
  tongue: 0x7dd3fc,
  // Obsidian-navy wyvern talons
  talonDark: paint('ashlar', 0x0f172a),
  talonEdge: 0x64748b,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeIceScale(x, y, z, ny = 0) {
  if (ny < -0.24) {
    const scute = ((Math.round(z) % 3) + 3) % 3;
    return evalColor(scute === 0 ? PAL.silverLight : PAL.bellyFrost, x, y, z);
  }
  const row = ((Math.round(z + Math.abs(x) * 0.4) % 4) + 4) % 4;
  if (ny > 0.62 && Math.abs(x) < 2.6) {
    return evalColor(row === 0 ? PAL.iceCyan : PAL.scaleNavy, x, y, z);
  }
  if (row === 0) return evalColor(PAL.scaleNavy, x, y, z);
  if (row === 3 && ny > 0.15) return evalColor(PAL.silverMid, x, y, z);
  return evalColor(ny > 0.35 ? PAL.scaleSlate : PAL.scaleGlacier, x, y, z);
}

function shadeHeadIce(x, y, z, ny = 0) {
  if (ny < -0.22) return evalColor(PAL.silverLight, x, y, z);
  if (ny > 0.45 && Math.abs(x) < 2.4) return evalColor(PAL.scaleNavy, x, y, z);
  if (z > 28 && ny > 0.1) return evalColor(PAL.icePale, x, y, z);
  return evalColor(ny > 0.25 ? PAL.scaleSlate : PAL.scaleGlacier, x, y, z);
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

function paintFrostMembrane(draw, rootPt, tipPt, width, thick, shadeFn, steps = 12) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = rootPt[0] + (tipPt[0] - rootPt[0]) * t;
    const cy = rootPt[1] + (tipPt[1] - rootPt[1]) * t;
    const cz = rootPt[2] + (tipPt[2] - rootPt[2]) * t;
    const taper = 1 - t * 0.4;
    fillEllipsoid(
      draw,
      cx,
      cy,
      cz,
      Math.max(1.0, width * taper),
      Math.max(1.0, thick * (1 - t * 0.2)),
      Math.max(1.0, width * 0.82 * taper),
      (x, y, z) => evalColor(shadeFn, x, y, z, t)
    );
  }
}

function paintFrostWingSheet(draw, pA, pB, trailA, trailB, scallop, thick, shadeFn, ribCount, ribColor) {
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
      const under = v > 0.72 ? PAL.icePale(x, y, z) : PAL.scaleSlate(x, y, z);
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
    fillCapsule(draw, [lx, ly, lz], [tx, ty, tz], 1.25, 0.75, ribColor, 10);
  }
}

function paintIceCrystal(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.55,
    (x, y, z, t) =>
      t > 0.62 ? PAL.iceWhite(x, y, z) : t < 0.26 ? PAL.scaleSlate(x, y, z) : PAL.iceCyan(x, y, z),
    10
  );
}

function buildProfiles() {
  // Majestic keeled S-tier polar wyvern trunk (z = -22..+18, strictly ascending)
  const body = axialProfile([
    [-22, 20.0, 5.8, 5.2],
    [-14, 22.4, 8.8, 7.6],
    [-4, 24.8, 10.6, 9.2],
    [4, 26.8, 11.2, 9.8],
    [12, 28.2, 8.8, 7.8],
    [18, 29.4, 6.4, 5.8],
  ]);

  // Sinuous glacial wyvern neck & horned draconic skull (z = 12..38, strictly ascending)
  const head = axialProfile([
    [12, 30.2, 5.4, 5.0],
    [18, 32.8, 5.2, 4.8],
    [24, 34.0, 6.0, 5.4],
    [31, 32.8, 4.8, 4.4],
    [38, 31.8, 3.2, 3.2],
  ]);

  // Long 4-segment ice-spined whip tail (z = -68..-10, strictly ascending)
  const tail = axialProfile([
    [-68, 15.6, 2.0, 1.8],
    [-54, 16.4, 3.0, 2.6],
    [-40, 17.6, 4.2, 3.6],
    [-26, 19.2, 5.6, 4.8],
    [-10, 21.2, 7.2, 6.0],
  ]);

  return { body, head, tail };
}

function buildFrostwingIcedrakeRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 32.2, 24.0],
    lip: (z) => 32.0 - (z - 24.0) * 0.08,
    tip: 37.2,
    baleen: false,
    skin: (x, y, z, v) => shadeHeadIce(x, y, z, v),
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
      oral: { ...mouth.meta, back: 26, tip: 33 },
      limits: ICEDRAKE_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
      solve(n, t, clip) {
        const isWalk = clip === 'walk' || clip === 'run';
        const isAtk = clip === 'attack' || clip === 'attack_bite' || clip === 'roar';
        if (n.name.startsWith('tail_')) {
          const idx = Number(n.name.slice(5)) || 0;
          const amp = isWalk ? 0.18 : isAtk ? 0.22 : 0.06;
          n.rotation.y += amp * Math.sin(t * 7.6 - idx * 0.6);
          n.rotation.x += (isWalk ? 0.06 : 0.03) * Math.cos(t * 7.6 - idx * 0.5);
        } else if (n.name === 'neck_0' || n.name === 'head') {
          if (isWalk) {
            n.rotation.x += 0.08 * Math.sin(t * 8.6);
            n.rotation.y += 0.07 * Math.cos(t * 4.3);
          } else if (isAtk) {
            n.rotation.x += 0.14 * Math.sin(t * 6.4);
          }
        }
      },
    }
  );
  const semKernel = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return kernel.bone(name, parent, pivot);
      return kernel.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, typeof mat === 'string' && mat.length > 0 ? mat : 'scale');
        return sculptFn(g);
      });
    },
  };
  const part = sculptor(semKernel);

  // 1. Muscular wyvern pelvis & dorsal glacial spines (z = -22..0)
  part('pelvis', 'root', [0, 23, -10], [-14, 12, -24], [14, 38, 4], (draw) => {
    draw.loft(body, -22, 0, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    paintIceCrystal(draw, [0, 30.2, -13.0], [0, 35.8, -17.5], 1.8);
    paintIceCrystal(draw, [0, 32.6, -5.0], [0, 38.4, -9.2], 2.0);
  });

  // 2. Four-segment ice-spined whip tail ending in a glowing ice-halberd fan
  const tail0Plug = loftSocketPlug(tail, -20, 1, 0.34, 2);
  part('tail_0', 'pelvis', [0, 20, -20], [-10, 12, -34], [10, 30, -14], (draw) => {
    draw.loft(tail, -32, -18, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    paintIceCrystal(draw, [0, 23.6, -22.5], [0, 28.0, -26.8], 1.5);
    paintIceCrystal(draw, [0, 22.4, -29.5], [0, 26.4, -33.2], 1.4);
  });

  const tail1Plug = loftSocketPlug(tail, -32, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 18, -32], [-8, 12, -46], [8, 28, -28], (draw) => {
    draw.loft(tail, -44, -32, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    paintIceCrystal(draw, [0, 21.0, -36.0], [0, 25.0, -40.0], 1.3);
    paintIceCrystal(draw, [0, 20.0, -42.0], [0, 23.8, -45.5], 1.2);
  });

  const tail2Plug = loftSocketPlug(tail, -44, 1, 0.36, 2);
  part('tail_2', 'tail_1', [0, 17, -44], [-8, 10, -58], [8, 26, -40], (draw) => {
    draw.loft(tail, -56, -44, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    tail2Plug.draw(draw.loft, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    paintIceCrystal(draw, [0, 19.2, -48.5], [0, 22.8, -52.2], 1.15);
    paintIceCrystal(draw, [0, 18.6, -54.0], [0, 21.8, -57.2], 1.1);
  });

  const tail3Plug = loftSocketPlug(tail, -56, 1, 0.36, 2);
  part('tail_3', 'tail_2', [0, 16, -56], [-14, 10, -74], [14, 24, -52], (draw) => {
    draw.loft(tail, -68, -56, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    tail3Plug.draw(draw.loft, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    // Glowing crystalline ice-halberd tail fan
    for (const sx of [-1, 1]) {
      paintFrostMembrane(
        draw,
        [sx * 1.4, 15.8, -58.0],
        [sx * 10.6, 16.4, -70.5],
        2.8,
        1.0,
        (x, y, z, t) => (t > 0.55 ? PAL.iceWhite(x, y, z) : PAL.iceCyan(x, y, z)),
        10
      );
    }
    paintIceCrystal(draw, [0, 17.2, -63.0], [0, 19.8, -73.0], 1.3);
  });

  // 3. Deep keeled polar wyvern torso & dorsal glacier crest (z = 0..18)
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.34, 2);
  part('torso', 'pelvis', [0, 25, 0], [-16, 14, -4], [16, 42, 20], (draw) => {
    draw.loft(body, 0, 18, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeIceScale(x, y, z, ny));

    // Tall crystalline dorsal glacier ridge
    paintIceCrystal(draw, [0, 34.4, 3.0], [0, 41.2, -1.8], 2.2);
    paintIceCrystal(draw, [0, 35.4, 10.5], [0, 41.6, 5.8], 2.0);
    // Frosted silver armored breast keel
    fillEllipsoid(draw, 0, 19.2, 8.2, 7.2, 3.2, 7.6, PAL.bellyFrost);
  });

  // 4. Sinuous armored glacier neck (neck_0)
  const neckPlug = loftSocketPlug(body, 15, -1, 0.34, 2);
  part('neck_0', 'torso', [0, 30, 15], [-10, 22, 10], [10, 42, 24], (draw) => {
    draw.loft(head, 12, 21, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeIceScale(x, y, z, ny));
    paintIceCrystal(draw, [0, 36.6, 16.5], [0, 41.4, 12.2], 1.6);
  });

  // 5. Ice-crowned wyvern head, swept bifurcated glacial horns & upper frost-breath jaw

function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw, defaultMat = 'scale') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = defaultMat) => {
      if (color != null) g.set(x - a, y - b, z - c, color, resolveMat(mat));
    };
    const rod = (nodes, color, mat = defaultMat) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, matKey: resolveMat(mat), stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, mat = defaultMat) => {
      const resolvedMat = resolveMat(mat);
      const onlyEmpty = Boolean(mat && typeof mat === 'object' && mat.onlyEmpty);
      const z0 = Math.min(from, to);
      const z1 = Math.max(from, to);
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = profile(z);
        const m = Math.ceil(rx);
        const n = Math.ceil(ry);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            const x = dx;
            const y = Math.round(cy) + dy;
            const d = Math.hypot(dx / Math.max(0.5, rx), dy / Math.max(0.5, ry));
            if (d > 1) continue;
            if (onlyEmpty && g.isSolid(x - a, y - b, z - c)) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], resolveMat(res[1]));
            else g.set(x - a, y - b, z - c, res, resolvedMat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

  const headPlug = loftSocketPlug(head, 19, -1, 0.32, 2);
  sculptBoneWithMat(kernel, 'head', 'neck_0', [0, 33, 20], [-16, 24, 16], [16, 48, 42], (draw) => {
    draw.loft(head, 18, 38, mouth.upper);
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeHeadIce(x, y, z, ny));

    // Twin swept bifurcated glacial ice-crown horns
    for (const sx of [-1, 1]) {
      // Main swept silver-ice horn shaft
      fillCapsule(
        draw,
        [sx * 4.4, 37.8, 23.8],
        [sx * 9.6, 42.4, 16.0],
        2.1,
        1.15,
        (x, y, z, t) =>
          t > 0.6 ? PAL.iceWhite(x, y, z) : t < 0.28 ? PAL.silverMid(x, y, z) : PAL.icePale(x, y, z),
        12
      );
      fillCapsule(
        draw,
        [sx * 9.6, 42.4, 16.0],
        [sx * 12.8, 46.8, 9.2],
        1.1,
        0.55,
        (x, y, z, t) => (t > 0.4 ? PAL.iceWhite(x, y, z) : PAL.icePale(x, y, z)),
        8
      );
      // Secondary outward glowing cyan ice-crown tine
      paintIceCrystal(draw, [sx * 8.2, 41.0, 18.2], [sx * 13.8, 43.2, 14.6], 1.25);

      // Option B micro-recessed golden-amber wyvern eyes (eye_cornea) + frost brow shutter (eyelid_skin)
      for (const dz of [27, 28]) {
        for (const dy of [35, 36]) {
          draw.clear(sx * 6, dy, dz);
          draw.point(sx * 4, dy, dz, PAL.eyePupil, 'scale');
          const col = (dy === 36 && dz === 28) ? PAL.eyeCore : (dy === 35 && dz === 28) ? PAL.eyePupil : PAL.eyeGold;
          draw.point(sx * 5, dy, dz, col, 'eye_luminous');
        }
        draw.point(sx * 5, 37, dz, PAL.silverMid(sx * 5, 37, dz), 'eyelid_skin');
        draw.point(sx * 6, 37, dz, PAL.silverMid(sx * 6, 37, dz), 'eyelid_skin');
        draw.point(sx * 5, 38, dz, PAL.silverMid(sx * 5, 38, dz), 'eyelid_skin');
        draw.point(sx * 6, 38, dz, PAL.silverMid(sx * 6, 38, dz), 'eyelid_skin');
      }

      // Interlocking frost fangs along upper jaw
      for (const tz of [29.8, 32.8, 35.6]) {
        draw.point(sx * 3.0, 30.8, tz, PAL.fangIce);
        draw.point(sx * 3.0, 29.8, tz, PAL.fangIce);
      }
    }

    // Nasal frost-crystal prow spike
    paintIceCrystal(draw, [0, 34.4, 35.4], [0, 37.4, 40.0], 1.2);
    // Sealed throat bulkhead + vaulted palate cavity
    for (let z = 23; z <= 26; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 30; y <= 34; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 28; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 33 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 24; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, PAL.palate);
      }
    }
    for (let z = 31; z <= 39; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 31; y <= 32; y++) draw.clear(x, y, z);
      }
    }
  });

  // 6. Articulated lower frost-breath jaw via oralSculpt
  part('jaw', 'head', [0, 32, 24], [-8, 24, 24], [8, 36, 40], (draw) => {
    const troughAt = (x) => {
      const ax = Math.abs(x);
      return 31 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
    };
    const safePt = (x, y, z, col) => {
      const rx = Math.round(x), ry = Math.round(y), rz = Math.round(z);
      if (rz >= 28 && rz <= 30 && Math.abs(rx) <= 2 && ry > troughAt(rx)) return;
      draw.point(x, y, z, col);
    };
    const safeDraw = { ...draw, point: safePt };
    for (let z = 24; z <= 26; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 31; y <= 33; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    draw.loft(head, 24, 37, (x, y, z, v, u, depth) => {
      if (z >= 28 && z <= 30 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
    // Armored frost-silver chin keel & beard crystal spike (guarantees solid LOD1)
    fillCapsule(
      safeDraw,
      [0, 29.2, 25.5],
      [0, 28.6, 36.2],
      2.6,
      1.3,
      (x, y, z, t) => (t > 0.72 ? PAL.iceWhite(x, y, z) : PAL.silverLight(x, y, z)),
      10
    );
    paintIceCrystal(safeDraw, [0, 27.8, 32.0], [0, 25.4, 35.8], 1.1);
    for (const sx of [-1, 1]) {
      safePt(sx * 2.6, 31.2, 34.4, PAL.fangIce);
      safePt(sx * 2.8, 31.2, 31.2, PAL.fangIce);
    }
    for (let z = 28; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        draw.point(x, troughAt(x), z, PAL.tongue);
      }
    }
  });

  // 7. Colossal 4-segment folded frost-crystal wyvern wings (canonical L = -X, R = +X)
  for (const side of [
    { key: 'L', sx: -1 },
    { key: 'R', sx: 1 },
  ]) {
    const { key, sx } = side;
    const pSh = [sx * 10, 29, 7];
    const pIn = [sx * 23, 33, 3];
    const pWr = [sx * 38, 35, 7];
    const pTp = [sx * 54, 32, 2];
    const pEnd = [sx * 70, 30, -5];

    // Segment 1: wing_{L,R}_shoulder (glacial-steel humerus + continuous frosted inner patagium)
    part(
      `wing_${key}_shoulder`,
      'torso',
      pSh,
      [evenLo(Math.min(pSh[0], pIn[0]) - 5), 16, -20],
      [Math.ceil(Math.max(pSh[0], pIn[0]) + 5), 42, 14],
      (draw) => {
        fillCapsule(draw, [pSh[0] - sx * 2, pSh[1], pSh[2]], pIn, 3.8, 3.2, PAL.scaleSlate, 12);
        paintFrostWingSheet(
          draw,
          [pSh[0] - sx * 2, pSh[1], pSh[2]],
          [pIn[0] + sx * 1, pIn[1], pIn[2]],
          [pSh[0] - sx * 2, 24, -12],
          [pIn[0] + sx * 1, 27, -15],
          2.0,
          3,
          (x, y, z, v) =>
            v < 0.2 ? PAL.scaleGlacier(x, y, z) : v > 0.78 ? PAL.iceWhite(x, y, z) : PAL.iceCyan(x, y, z),
          2,
          PAL.silverMid
        );
      }
    );

    // Segment 2: wing_{L,R}_inner (snow-silver forearm spar + continuous crystalline ice membrane)
    part(
      `wing_${key}_inner`,
      `wing_${key}_shoulder`,
      pIn,
      [evenLo(Math.min(pIn[0], pWr[0]) - 5), 16, -24],
      [Math.ceil(Math.max(pIn[0], pWr[0]) + 5), 44, 14],
      (draw) => {
        fillCapsule(draw, [pIn[0] - sx * 2, pIn[1], pIn[2]], pWr, 3.1, 2.5, PAL.silverMid, 12);
        paintFrostWingSheet(
          draw,
          [pIn[0] - sx * 2, pIn[1], pIn[2]],
          [pWr[0] + sx * 1, pWr[1], pWr[2]],
          [pIn[0] - sx * 2, 27, -15],
          [pWr[0] + sx * 1, 28, -19],
          2.8,
          2,
          (x, y, z, v) =>
            v < 0.18 ? PAL.silverLight(x, y, z) : v > 0.78 ? PAL.iceWhite(x, y, z) : v > 0.45 ? PAL.iceSky(x, y, z) : PAL.iceCyan(x, y, z),
          3,
          PAL.silverLight
        );
      }
    );

    // Segment 3: wing_{L,R}_wrist (carpal joint + prominent ice-hook thumb claw + continuous outer membrane)
    part(
      `wing_${key}_wrist`,
      `wing_${key}_inner`,
      pWr,
      [evenLo(Math.min(pWr[0], pTp[0]) - 5), 16, -24],
      [Math.ceil(Math.max(pWr[0], pTp[0]) + 5), 44, 18],
      (draw) => {
        fillCapsule(draw, [pWr[0] - sx * 2, pWr[1], pWr[2]], pTp, 2.6, 1.9, PAL.silverLight, 12);
        paintIceCrystal(draw, [pWr[0], pWr[1] + 0.8, pWr[2] + 1.2], [pWr[0] + sx * 4.2, pWr[1] + 5.0, pWr[2] + 9.2], 1.6);
        paintFrostWingSheet(
          draw,
          [pWr[0] - sx * 2, pWr[1], pWr[2]],
          [pTp[0] + sx * 1, pTp[1], pTp[2]],
          [pWr[0] - sx * 2, 28, -19],
          [pTp[0] + sx * 1, 27, -18],
          3.0,
          2,
          (x, y, z, v) =>
            v > 0.72 ? PAL.iceWhite(x, y, z) : v > 0.36 ? PAL.iceSky(x, y, z) : PAL.iceCyan(x, y, z),
          3,
          PAL.silverLight
        );
      }
    );

    // Segment 4: wing_{L,R}_tip (continuous webbed frost-bone wing-finger fan)
    part(
      `wing_${key}_tip`,
      `wing_${key}_wrist`,
      pTp,
      [evenLo(Math.min(pTp[0], pEnd[0]) - 4), 16, -22],
      [Math.ceil(Math.max(pTp[0], pEnd[0]) + 4), 40, 10],
      (draw) => {
        fillCapsule(draw, [pTp[0] - sx * 2, pTp[1], pTp[2]], pEnd, 2.0, 0.95, PAL.silverLight, 12);
        paintFrostWingSheet(
          draw,
          [pTp[0] - sx * 2, pTp[1], pTp[2]],
          pEnd,
          [pTp[0] - sx * 2, 27, -18],
          [pEnd[0] - sx * 2, 27, -10],
          2.2,
          2,
          (x, y, z, v) => (v > 0.65 ? PAL.iceWhite(x, y, z) : v > 0.3 ? PAL.icePale(x, y, z) : PAL.iceCyan(x, y, z)),
          3,
          PAL.iceWhite
        );
      }
    );
  }

  // 8. Powerful digitigrade wyvern hindlegs strictly grounded at y = 0 (canonical L = -X, R = +X)
  for (const side of [
    { key: 'L', sx: -1 },
    { key: 'R', sx: 1 },
  ]) {
    const { key, sx } = side;
    const hip = [sx * 8, 20, -4];
    const knee = [sx * 9, 11, -7];
    const ankle = [sx * 9, 4, -3];

    part(
      `leg_${key}_upper`,
      'pelvis',
      hip,
      [evenLo(hip[0] - 5), 6, -12],
      [Math.ceil(hip[0] + 5), 26, 4],
      (draw) => {
        fillCapsule(draw, hip, knee, 4.6, 3.2, PAL.scaleSlate, 10);
        paintIceCrystal(draw, [knee[0] + sx * 1.4, knee[1] + 2.2, knee[2] - 1.2], [knee[0] + sx * 3.4, knee[1] + 4.0, knee[2] - 5.6], 1.2);
      }
    );

    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      knee,
      [evenLo(knee[0] - 4), 2, -12],
      [Math.ceil(knee[0] + 4), 15, 2],
      (draw) => {
        fillCapsule(draw, knee, ankle, 2.8, 2.3, PAL.scaleNavy, 10);
      }
    );

    part(
      `foot_${key}`,
      `leg_${key}_lower`,
      ankle,
      [evenLo(ankle[0] - 6), 0, -10],
      [Math.ceil(ankle[0] + 6), 8, 12],
      (draw) => {
        fillEllipsoid(draw, ankle[0], 2.0, ankle[2] + 0.6, 3.0, 2.0, 3.2, PAL.scaleNavy);
        // Flat sole pad anchored at y = 0 and y = 1 for exact dual-LOD grounding
        for (let pz = Math.floor(ankle[2] - 2); pz <= Math.ceil(ankle[2] + 3); pz++) {
          for (let px = Math.floor(ankle[0] - 2); px <= Math.ceil(ankle[0] + 2); px++) {
            draw.point(px, 0, pz, evalColor(PAL.talonDark, px, 0, pz));
            draw.point(px, 1, pz, evalColor(PAL.scaleNavy, px, 1, pz));
          }
        }

        // Three splayed obsidian hook-talons + rear dewclaw
        for (const toe of [
          { dx: -2.8, dz: 7.0 },
          { dx: 0, dz: 8.6 },
          { dx: 2.8, dz: 7.0 },
        ]) {
          const midX = ankle[0] + toe.dx * 0.68;
          const midZ = ankle[2] + toe.dz * 0.64;
          const tipX = ankle[0] + toe.dx;
          const tipZ = ankle[2] + toe.dz;
          fillCapsule(draw, [ankle[0], 1.6, ankle[2] + 1.0], [midX, 1.4, midZ], 1.25, 0.95, PAL.silverMid, 7);
          fillCapsule(
            draw,
            [midX, 1.4, midZ],
            [tipX, 0.4, tipZ],
            0.95,
            0.55,
            (x, y, z, t) => (t > 0.45 ? PAL.talonDark(x, y, z) : PAL.talonEdge),
            7
          );
          draw.point(Math.round(tipX), 0, Math.round(tipZ), evalColor(PAL.talonDark, tipX, 0, tipZ));
        }

        fillCapsule(draw, [ankle[0], 1.6, ankle[2] - 1.2], [ankle[0], 0.4, ankle[2] - 6.0], 1.05, 0.55, PAL.talonDark, 6);
        draw.point(Math.round(ankle[0]), 0, Math.round(ankle[2] - 6.0), evalColor(PAL.talonDark, ankle[0], 0, ankle[2] - 6));
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(idOrOptions = {}, maybeOptions) {
  const options = typeof idOrOptions === 'string' ? (maybeOptions || {}) : (idOrOptions || {});
  const id = typeof idOrOptions === 'string' ? idOrOptions : ASSET_ID;
  return buildFrostwingIcedrakeRig(id, {
    lodLevel: 0,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    ...options,
  });
}

function _w7b_orig_createInstance(idOrOptions = {}, maybeOptions) {
  return buildVisual(idOrOptions, maybeOptions);
}

function _w7b_orig_build(idOrOptions = {}, maybeOptions) {
  return buildVisual(idOrOptions, maybeOptions);
}

export const FROSTWING_ICEDRAKE_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '霜翼冰龙',
  nameEn: 'Frostwing Icedrake',
  packId: PACK_ID,
  speciesId: 'frostwing_icedrake',
  rigCategory: 'avian',
  sizeTier: 'apex_megafauna',
  threatRank: 'S',
  habitatBiome: 'tundra_permafrost',
  breakableParts: ['frost_wing_membranes', 'ice_crown_horns', 'halberd_tail_fan'],
  weaknessDamageType: 'fire_slashing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildFrostwingIcedrakeRig(ASSET_ID, {
      lodLevel: 0,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      motionFit: MOTION_FIT,
      ...opts,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '霜翼冰龙',
  nameEn: 'Frostwing Icedrake',
  lore: '盘踞极地冰川裂隙高崖的 S 级寒冰霸主飞龙，冰晶蓝与雪银鳞甲遍覆背脊冰棘，分叉冰冠双角与寒息利齿极具威压，四段巨型霜翼挥展间析出白霜结晶，长尾末端生有冰戟尾扇。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 3.92, h: 1.32, d: 3.2 }),
  tags: Object.freeze([
    'monsters',
    'apex',
    'tundra_permafrost',
    'frostwing_icedrake',
    'icedrake',
    'winged',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 184,
    maxPrimitives: 256,
    sharedMaterialKeys: Object.freeze(['bone_horn', 'glacial_scale', 'frost_membrane', 'ice_crystal']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'apex_megafauna',
    threatRank: 'S',
    habitatBiome: 'tundra_permafrost',
    breakableParts: Object.freeze(['frost_wing_membranes', 'ice_crown_horns', 'halberd_tail_fan']),
    weaknessDamageType: 'fire_slashing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'frostwing_icedrake',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: FROSTWING_ICEDRAKE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
