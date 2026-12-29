/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_cinder_twinhead_hound.js
 * S5_PHASE2 Wave P2F49 Seat neon04:
 * `c9_dws_mon_cinder_twinhead_hound` (packId: `pack_c9_deepwell_secret_floors_and_bosses`)
 * 灰烬双头猎犬 / Cinder-Vein Twin-Headed Pack Hound (Deepwell Floor 85 Mutated Twin-Head Canid).
 *
 * Creature V3.2 upgrades:
 * - Lean predatory cinder-vein twin-headed hound lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a glowing 2-segment ember tail (`tail_0 -> tail_1`) through muscular
 *   charcoal hindquarters (`pelvis`) and a broad twin-shouldered volcanic ribcage (`torso`).
 * - Two independently articulated muscular canid necks and wolf-hound heads branching left and
 *   right (`neck_L -> head -> jaw` and `neck_R -> head_R -> jaw_R`), featuring pointed seared wolf
 *   ears, blazing sulfur-gold eyes, glowing molten-vein cracks along charcoal fur, and alternating
 *   sulfur-smoke / throat-lock snapping jaws; primary head wired to `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`, `mouth.dentition`).
 * - Four agile digitigrade-style cinder hound legs (`leg_{FL,FR,BL,BR}_{upper,lower} ->
 *   foot_{FL,FR,BL,BR}`) grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'canid'`).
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
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f2b434",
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
        -0.216,
        0.036,
        0.252
      ],
      "max": [
        -0.144,
        0.108,
        0.396
      ]
    },
    "center": [
      -0.18,
      0.072,
      0.324
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#292524",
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
        0.18,
        0.036,
        0.252
      ],
      "max": [
        0.252,
        0.108,
        0.396
      ]
    },
    "center": [
      0.216,
      0.072,
      0.324
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#292524",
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
    "side": "L",
    "bone": "head_R",
    "bounds": {
      "min": [
        -0.216,
        0.036,
        0.252
      ],
      "max": [
        -0.144,
        0.108,
        0.396
      ]
    },
    "center": [
      -0.18,
      0.072,
      0.324
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#292524",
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
    "bone": "head_R",
    "bounds": {
      "min": [
        0.18,
        0.036,
        0.252
      ],
      "max": [
        0.252,
        0.108,
        0.396
      ]
    },
    "center": [
      0.216,
      0.072,
      0.324
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#292524",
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


export const ASSET_ID = 'c9_dws_mon_cinder_twinhead_hound';
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
const VOXEL_SIZE_M = 0.036; // 3.6cm per voxel (~2.7m long, ~1.5m tall mutated twin-headed hound)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: MPAL_CINDER_HOUND Charcoal Fur & Molten Sulfur-Orange Magma Veins
 * ========================================================================== */

const PAL = Object.freeze({
  charcoalDeep: 0x241d1c,
  charcoalMid: 0x362b29,
  charcoalLight: 0x4a3b38,
  ashGrey: 0x614d49,
  emberDark: 0x783026,
  emberCrimson: 0x993d30,
  emberRed: 0xb84c3d,
  lavaOrange: 0xe05d28,
  flameBright: 0xff8533,
  flameGold: 0xffbd4a,
  sulfurCore: 0xfff099,
  underCore: 0x161110,
  eyePupil: 0x120908,
  eyeGlint: 0xffffff,
  throat: 0x3b1210,
  palate: 0x6b201a,
  gum: 0x2e2420,
  tongue: 0xb84032,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Canid Contact Fit & Action Contracts
 * ========================================================================== */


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
  moodTint: Object.freeze([0.99, 0.78, 0.12]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.216, 0.036, 0.252], max: [-0.144, 0.108, 0.396] }, center: [-0.18, 0.072, 0.324], facing: [-1, 0, 0], voxelSize: 0.036, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#292524', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.18, 0.036, 0.252], max: [0.252, 0.108, 0.396] }, center: [0.216, 0.072, 0.324], facing: [1, 0, 0], voxelSize: 0.036, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#292524', nocturnal: true },
  { side: 'L', bone: 'head_R', bounds: { min: [-0.216, 0.036, 0.252], max: [-0.144, 0.108, 0.396] }, center: [-0.18, 0.072, 0.324], facing: [-1, 0, 0], voxelSize: 0.036, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#292524', nocturnal: true },
  { side: 'R', bone: 'head_R', bounds: { min: [0.18, 0.036, 0.252], max: [0.252, 0.108, 0.396] }, center: [0.216, 0.072, 0.324], facing: [1, 0, 0], voxelSize: 0.036, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#292524', nocturnal: true },
]);

export const HOUND_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Medium',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.54,
  sway: 0.044,
  lateral: 0.028,
  counter: 0.068,
  tailLag: 0.42,
  crestLag: 0.2,
  breathHz: 0.46,
  breath: 0.015,
  curiosity: 0.34,
  windup: 0.28,
  strike: 0.12,
  recovery: 0.3,
});

export const HOUND_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const HOUND_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.24], ry: [-0.26, 0.26], rz: [-0.14, 0.14] }),
  neck_L: jointLimits('neck_L', false, { rx: [-0.28, 0.32], ry: [-0.36, 0.3], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.3, 0.34], ry: [-0.42, 0.36], rz: [-0.18, 0.18] }),
  neck_R: jointLimits('neck_R', false, { rx: [-0.28, 0.32], ry: [-0.3, 0.36], rz: [-0.18, 0.18] }),
  head_R: jointLimits('head_R', false, { rx: [-0.3, 0.34], ry: [-0.36, 0.42], rz: [-0.18, 0.18] }),
  jaw_R: jointLimits('jaw_R', false, { rx: [-0.04, 0.56], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.26], ry: [-0.32, 0.32], rz: [-0.16, 0.16] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.3], ry: [-0.38, 0.38], rz: [-0.18, 0.18] }),
});

// Lean muscular cinder hound body axial profile [z, centreY, rx, ry] from ember tail (-38) to broad twin-neck shoulders (+16)
const BODY_SECTIONS = axialProfile([
  [-38, 22.0, 1.8, 1.8],
  [-28, 22.5, 3.0, 2.8],
  [-18, 22.5, 5.2, 5.0],
  [-10, 23.0, 8.2, 7.4],
  [-2, 23.5, 7.6, 6.8],
  [8, 25.0, 10.6, 9.2],
  [16, 25.5, 11.4, 8.6],
]);

// Wolf-hound skull axial profile [z, centreY, rx, ry] in local head X (x=0) from occiput (18) to snout tip (38)
const HEAD_SECTIONS = axialProfile([
  [18, 30.0, 6.6, 6.8],
  [24, 30.2, 6.4, 6.6],
  [30, 29.5, 5.0, 5.4],
  [38, 28.8, 3.4, 3.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const HOUND_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.036]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.036]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.036]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.036]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.62]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Charcoal Fur & Glowing Cinder-Vein Magma Crack Shading
 * ========================================================================== */

function shadeHoundBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Glowing molten magma veins cracking across the charcoal flank & dorsal hide
  const veinWave = Math.abs(Math.sin((z * 0.28) + (y * 0.22) + Math.abs(x) * 0.35));
  if (veinWave > 0.94) return n > 0.55 ? PAL.flameGold : PAL.lavaOrange;
  if (veinWave > 0.89) return PAL.emberCrimson;
  // Dark seared spine & ash-streaked belly
  if (v > 0.4) return n > 0.55 ? PAL.charcoalMid : PAL.charcoalDeep;
  if (v < -0.35) return n > 0.5 ? PAL.ashGrey : PAL.charcoalLight;
  return n > 0.55 ? PAL.charcoalLight : PAL.charcoalMid;
}

function shadeHoundHead(x, y, z) {
  const n = hash3(x, y, z);
  const vein = Math.abs(Math.sin(z * 0.35 + y * 0.3));
  if (vein > 0.93 && z < 34) return PAL.lavaOrange;
  if (y >= 33) return n > 0.5 ? PAL.charcoalDeep : PAL.charcoalMid;
  if (z >= 34) return PAL.charcoalDeep;
  return n > 0.55 ? PAL.charcoalLight : PAL.charcoalMid;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w7b_orig_buildVisual(ctx = {}) {
  const headLX = -7;
  const headRX = 7;
  const jawHingeL = [headLX, 29, 20];
  const jawHingeR = [headRX, 29, 20];

  // Primary left head uses OralSculpt shifted cleanly to headLX = -7
  const mouth = oralSculpt(HEAD_SECTIONS, {
    hinge: jawHingeL,
    lip: () => 30,
    tip: 38,
    baleen: false,
    skin: shadeHoundHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Mirrored right head oral sculpt (independent snapping twin jaw)
  const mouthR = oralSculpt(HEAD_SECTIONS, {
    hinge: jawHingeR,
    lip: () => 30,
    tip: 38,
    baleen: false,
    skin: shadeHoundHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: HOUND_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? HOUND_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? HOUND_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? HOUND_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'special';
      const isRoar = clip === 'roar';

      // Alternating twin-head sulfur-breath & flank-snap choreography
      if (n.name === 'neck_L') {
        n.rotation.y = 0.14 + 0.14 * Math.sin(t * 2.6);
        n.rotation.x = isRoar ? -0.18 : isBite ? 0.16 * Math.sin(t * 6.0) : 0.05 * Math.sin(t * 2.1);
      }
      if (n.name === 'neck_R') {
        n.rotation.y = -0.14 - 0.14 * Math.sin(t * 2.6 + 1.3);
        n.rotation.x = isRoar ? -0.12 : isBite ? 0.16 * Math.sin(t * 6.0 + Math.PI) : 0.05 * Math.sin(t * 2.1 + 1.5);
      }
      if (n.name === 'head_R') {
        n.rotation.y = -0.1 + 0.18 * Math.sin(t * 2.8 + 1.1);
        n.rotation.x = isRoar ? -0.2 : isBite ? 0.14 * Math.sin(t * 6.0 + Math.PI) : 0.04 * Math.cos(t * 2.2);
      }
      if (n.name === 'jaw_R') {
        n.rotation.x = isRoar
          ? 0.42
          : isBite
            ? Math.max(0, 0.46 * Math.sin(t * 6.0 + Math.PI))
            : 0.08 + 0.06 * Math.sin(t * 2.4 + 1.0);
      }
      if (n.name === 'tail_1') {
        n.rotation.y += 0.24 * Math.sin(t * 3.8 - 0.6);
      }
    },
  });

  _i6w12WrapRigMaterials(rigHandle, 'fur', (() => {
  const _palEntries = [
      [0x241d1c, 'fur'], [0x362b29, 'fur'], [0x4a3b38, 'fur'], [0x614d49, 'fur'], [0x161110, 'fur'],
      [0x783026, 'emissive_rune'], [0x993d30, 'emissive_rune'], [0xb84c3d, 'emissive_rune'],
      [0xe05d28, 'emissive_rune'], [0xff8533, 'emissive_rune'], [0xffbd4a, 'emissive_rune'], [0xfff099, 'emissive_rune'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (/head|jaw/.test(bName) && (rgb === 0x3b1210 || rgb === 0x6b201a || rgb === 0x2e2420 || rgb === 0xb84032)) {
        return 'skin_living';
      }
      if (rgb === 0xfff099 || rgb === 0xffbd4a || rgb === 0xff8533 || rgb === 0xe05d28 || rgb === 0xb84c3d || rgb === 0x993d30 || rgb === 0x783026) {
        return 'emissive_rune';
      }
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Muscular Hound Pelvis, Broad Twin-Neck Torso & Glowing Ember Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -18, to: -4, pivot: -10, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 16, pivot: -4, bend: 0.22 },
    { name: 'tail_0', parent: 'pelvis', from: -28, to: -17, pivot: -18, bend: 0.42 },
    { name: 'tail_1', parent: 'tail_0', from: -38, to: -27, pivot: -28, bend: 0.44 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(BODY_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 5 : 4);
    const [pivotCy] = BODY_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_1' ? 6 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = BODY_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = BODY_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 4;
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 7;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, point }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(BODY_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeHoundBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [cyP, rxP, ryP] = BODY_SECTIONS(to);
          for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
            const zc = to + dz;
            loft(() => [cyP, Math.max(1, rxP * sc), Math.max(1, ryP * sc)], zc, zc, (x, y, z, v, u, depth) =>
              shadeHoundBody(x, y, z, v, u, depth)
            );
          }
        }

        // Bristling cinder-tipped dorsal hackles along shoulders & back
        if (name === 'torso') {
          for (let z = 0; z <= 14; z += 2) {
            const [cy, , ry] = BODY_SECTIONS(z);
            const topY = Math.round(cy + ry);
            for (const s of [-2, 0, 2]) {
              const h = s === 0 ? 3 : 2;
              for (let dy = 0; dy <= h; dy++) {
                const col = dy === h ? PAL.flameBright : dy === h - 1 ? PAL.lavaOrange : PAL.charcoalDeep;
                point(s, topY + dy, z, col);
              }
            }
          }
        }

        // Blazing cinder-plume tuft at tip of tail_1
        if (name === 'tail_1') {
          fillEllipsoid(point, 0, 23.0, -39.5, 2.8, 3.2, 3.6, (x, y, z) => {
            const d = Math.hypot(x / 2.8, (y - 23.0) / 3.2, (z + 39.5) / 3.6);
            if (d < 0.45) return PAL.sulfurCore;
            if (d < 0.72) return PAL.flameGold;
            return PAL.lavaOrange;
          });
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. TWIN INDEPENDENT NECKS & WOLF-HOUND HEADS
  //    Left:  neck_L -> head -> jaw (Primary OralSculpt head)
  //    Right: neck_R -> head_R -> jaw_R (Independent Mirrored Twin Head)
  // --------------------------------------------------------------------------
  const headConfigs = [
    {
      side: -1,
      neckName: 'neck_L',
      headName: 'head',
      jawName: 'jaw',
      cx: headLX,
      hinge: jawHingeL,
      oral: mouth,
    },
    {
      side: 1,
      neckName: 'neck_R',
      headName: 'head_R',
      jawName: 'jaw_R',
      cx: headRX,
      hinge: jawHingeR,
      oral: mouthR,
    },
  ];

  for (const cfg of headConfigs) {
    const baseNeckX = cfg.side * 5;
    // Muscular cinder-vein neck branching outward from broad torso shoulders
    part(
      cfg.neckName,
      'torso',
      [baseNeckX, 26, 13],
      [evenLo(Math.min(baseNeckX, cfg.cx) - 6), evenLo(19), evenLo(8)],
      [Math.max(baseNeckX, cfg.cx) + 6, 36, 24],
      ({ rod }) => {
        rod(
          [
            [baseNeckX, 26.0, 11.0, 5.4],
            [baseNeckX + cfg.side * 1.0, 28.0, 15.5, 5.0],
            [cfg.cx, 30.0, 20.5, 4.8],
          ],
          (x, y, z) => {
            const vein = Math.abs(Math.sin(z * 0.4 + y * 0.35));
            if (vein > 0.92) return PAL.flameBright;
            if (y >= 32) return PAL.charcoalDeep;
            return PAL.charcoalMid;
          }
        );
      }
    );

    // Wolf-hound skull with pointed seared ears, blazing sulfur eyes & vaulted upper jaw
    sculptMatBone(
      rigHandle,
      cfg.headName,
      cfg.neckName,
      [cfg.cx, 30, 19],
      [evenLo(cfg.cx - 9), evenLo(19), evenLo(12)],
      [cfg.cx + 9, 43, 41],
      ({ point, clear, rod }) => {
        // Generous solid cranial throat housing behind jaw hinge (zero throat leaks/tears)
        fillEllipsoid(point, cfg.cx, 29.0, 18.5, 8.8, 8.8, 7.8, (x, y, z) =>
          z <= cfg.hinge[2] + 2 ? PAL.throat : null
        );

        // Lofted wolf-hound upper skull shifted to cfg.cx with exact OralSculpt interior
        for (let z = 18; z <= 38; z++) {
          const [cy, rx, ry] = HEAD_SECTIONS(z);
          const rxCeil = Math.ceil(rx);
          const ryCeil = Math.ceil(ry);
          for (let dy = -ryCeil; dy <= ryCeil; dy++) {
            const y = Math.round(cy + dy);
            const v = dy / ry;
            for (let dx = -rxCeil; dx <= rxCeil; dx++) {
              const u = dx / rx;
              const r2 = u * u + v * v;
              if (r2 <= 1.0) {
                const depth = (1 - Math.sqrt(r2)) * Math.min(rx, ry);
                const col = cfg.oral.upper(dx, y, z, v, u, depth);
                if (col != null) point(cfg.cx + dx, y, z, col);
              }
            }
          }
        }

        // Upper canine dentition shifted to cfg.cx
        cfg.oral.dentition({ point: (x, y, z, c) => point(cfg.cx + x, y, z, c) }, true);

        // Pointed wolf-hound ears with glowing ember inner rims
        for (const es of [-1, 1]) {
          rod(
            [
              [cfg.cx + es * 3.8, 35.5, 22.0, 2.0],
              [cfg.cx + es * 4.8, 39.0, 20.5, 1.4],
              [cfg.cx + es * 5.2, 41.8, 19.5, 0.8],
            ],
            (x, y) => (y >= 40 ? PAL.lavaOrange : PAL.charcoalDeep)
          );
          // Option B micro-recessed blazing molten sulfur-gold hound eyes
          for (let ey = 31; ey <= 34; ey++) {
            for (let ez = 26; ez <= 29; ez++) {
              clear(cfg.cx + es * 6, ey, ez);
              clear(cfg.cx + es * 5, ey, ez);
            }
          }
          for (let ey = 31; ey <= 32; ey++) {
            for (let ez = 26; ez <= 29; ez++) {
              point(cfg.cx + es * 4, ey, ez, 0x0f172a);
              const isPupil = ez === 28;
              const isGlint = ey === 32 && ez === 27;
              const col = isGlint ? PAL.sulfurCore : isPupil ? PAL.eyePupil : PAL.flameGold;
              point(cfg.cx + es * 5, ey, ez, col, 'eye_luminous');
            }
          }
          for (let ez = 26; ez <= 29; ez++) {
            point(cfg.cx + es * 5, 33, ez, 0x292524, 'eyelid_skin');
            point(cfg.cx + es * 6, 33, ez, 0x292524, 'eyelid_skin');
            point(cfg.cx + es * 5, 34, ez, 0x292524, 'eyelid_skin');
            point(cfg.cx + es * 6, 34, ez, 0x292524, 'eyelid_skin');
          }
        }
        // Dark volcanic hound nose pad
        for (let nx = -1; nx <= 1; nx++) {
          point(cfg.cx + nx, 31, 38, PAL.charcoalDeep);
          point(cfg.cx + nx, 32, 38, PAL.charcoalDeep);
        }
      }
    );

    // Articulated fanged wolf-hound lower mandible
    part(
      cfg.jawName,
      cfg.headName,
      cfg.hinge,
      [evenLo(cfg.cx - 8), evenLo(21), evenLo(15)],
      [cfg.cx + 8, 34, 40],
      ({ point, rod }) => {
        for (let z = cfg.hinge[2]; z <= 38; z++) {
          const [cy, rx, ry] = HEAD_SECTIONS(z);
          const rxCeil = Math.ceil(rx);
          const ryCeil = Math.ceil(ry);
          for (let dy = -ryCeil; dy <= ryCeil; dy++) {
            const y = Math.round(cy + dy);
            const v = dy / ry;
            for (let dx = -rxCeil; dx <= rxCeil; dx++) {
              const u = dx / rx;
              const r2 = u * u + v * v;
              if (r2 <= 1.0) {
                const depth = (1 - Math.sqrt(r2)) * Math.min(rx, ry);
                const col = cfg.oral.lower(dx, y, z, v, u, depth);
                if (col != null) point(cfg.cx + dx, y, z, col);
              }
            }
          }
        }
        cfg.oral.dentition({ point: (x, y, z, c) => point(cfg.cx + x, y, z, c) }, false);
      }
    );
  }

  // --------------------------------------------------------------------------
  // 3. FOUR MUSCULAR CANID LEGS (`leg_{FL,FR,BL,BR}_{upper,lower} -> foot_{FL,FR,BL,BR}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const legs = [
    { id: 'FL', parent: 'torso', side: -1, hipX: -8, hipZ: 9, hipY: 20, kneeY: 10, ankleY: 4 },
    { id: 'FR', parent: 'torso', side: 1, hipX: 8, hipZ: 9, hipY: 20, kneeY: 10, ankleY: 4 },
    { id: 'BL', parent: 'pelvis', side: -1, hipX: -7, hipZ: -11, hipY: 20, kneeY: 10, ankleY: 4 },
    { id: 'BR', parent: 'pelvis', side: 1, hipX: 7, hipZ: -11, hipY: 20, kneeY: 10, ankleY: 4 },
  ];

  for (const leg of legs) {
    const isFront = leg.id.startsWith('F');
    const uName = `leg_${leg.id}_upper`;
    const lName = `leg_${leg.id}_lower`;
    const fName = `foot_${leg.id}`;
    const kneeZ = isFront ? leg.hipZ - 1 : leg.hipZ - 2;
    const footZ = isFront ? leg.hipZ + 1 : leg.hipZ - 1;

    part(
      uName,
      leg.parent,
      [leg.hipX, leg.hipY, leg.hipZ],
      [evenLo(leg.hipX - 5), evenLo(leg.kneeY - 2), evenLo(kneeZ - 5)],
      [leg.hipX + 5, leg.hipY + 5, leg.hipZ + 5],
      ({ rod }) => {
        rod(
          [
            [leg.hipX, leg.hipY + 2, leg.hipZ, 3.8],
            [leg.hipX, Math.round((leg.hipY + leg.kneeY) * 0.5), kneeZ, 3.0],
            [leg.hipX, leg.kneeY - 1, kneeZ, 2.5],
          ],
          (x, y, z) => (Math.abs(Math.sin(y * 0.45 + z * 0.3)) > 0.92 ? PAL.lavaOrange : PAL.charcoalMid)
        );
      }
    );

    part(
      lName,
      uName,
      [leg.hipX, leg.kneeY, kneeZ],
      [evenLo(leg.hipX - 4), evenLo(leg.ankleY - 2), evenLo(kneeZ - 4)],
      [leg.hipX + 4, leg.kneeY + 3, footZ + 4],
      ({ rod }) => {
        rod(
          [
            [leg.hipX, leg.kneeY + 1, kneeZ, 2.5],
            [leg.hipX, Math.round((leg.kneeY + leg.ankleY) * 0.5), Math.round((kneeZ + footZ) * 0.5), 2.1],
            [leg.hipX, leg.ankleY - 1, footZ, 2.0],
          ],
          (x, y) => (y <= 6 ? PAL.emberDark : PAL.charcoalDeep)
        );
      }
    );

    part(
      fName,
      lName,
      [leg.hipX, leg.ankleY, footZ],
      [evenLo(leg.hipX - 4), 0, evenLo(footZ - 4)],
      [leg.hipX + 4, leg.ankleY + 2, footZ + 6],
      ({ point }) => {
        for (let y = 0; y <= leg.ankleY + 1; y++) {
          const rx = y <= 1 ? 3.2 : 2.5;
          const rz = y <= 1 ? 3.8 : 2.8;
          const cz = footZ + (y <= 1 ? 1.0 : 0.3);
          for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
            for (let x = Math.floor(leg.hipX - rx); x <= Math.ceil(leg.hipX + rx); x++) {
              const dx = (x - leg.hipX) / rx;
              const dz = (z - cz) / rz;
              if (dx * dx + dz * dz <= 1.0) {
                point(x, y, z, y <= 1 ? PAL.charcoalDeep : PAL.charcoalMid);
              }
            }
          }
        }
        // Glowing cinder-tipped canid claws flush on ground plane (y = 0..1)
        for (const ox of [-2, 0, 2]) {
          point(leg.hipX + ox, 0, footZ + 4, PAL.lavaOrange);
          point(leg.hipX + ox, 1, footZ + 4, PAL.flameBright);
          point(leg.hipX + ox, 0, footZ + 5, PAL.flameGold);
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Module Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  pairedRelicId: 'c9_dws_rel_cinder_hound_flamefang',
  name: '灰烬双头猎犬',
  nameEn: 'Cinder-Vein Twin-Headed Pack Hound',
  lore: '游荡在八十五层焦岩裂谷的双首熔火恶犬，左右两颅交替喷吐硫烟与咬合锁喉，极难从盲区绕背偷袭。',
  polityId: 'marches_ironthorn',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  archetypeClass: IsekaiMonsterEcologyArchetypeBase,
  rigCategory: 'twinhead_canid',
  sizeTier: 'medium_herd_predator',
  secretFloorRange: Object.freeze([78, 96]),
  primaryStratumIndex: 6,
  dietCategory: 'carnivore',
  magicStoneTier: 'B',
  rarityTier: 3,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['labyrinth_structures', 'c9_secret_monster', 'cinder_hound', 'twin_jaw_flank']),
  contractVersion: CONTRACT_VERSION,
  canonicalUnits: CANONICAL_UNITS,
  canonicalCoordinates: CANONICAL_COORDINATES,
  surfaceMaster: MASTER,
  surfacePaint: paint,
  motionProfile: HOUND_MOTION_PROFILE,
  motionFit: HOUND_MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: HOUND_AVAILABLE_ACTIONS,
  buildVisual,
  createInstance(ctx = {}) {
    return _w7bAttachContracts(buildVisual(ctx));
  },
  build(ctx = {}) {
    return _w7bAttachContracts(buildVisual(ctx));
  },
});

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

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
