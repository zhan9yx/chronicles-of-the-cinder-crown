/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_brimstone_twinsalamander.js
 * S5_PHASE2 Wave P2F42 Seat neon01:
 * `c7_apex_brimstone_twinsalamander` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 硫炎双首蝾螈 / 硫火双头鲵 / Brimstone Twinsalamander (Apex).
 *
 * Creature V3.2 upgrades:
 * - Volcanic apex giant amphibian lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with charred obsidian-brown and volcanic-violet hide crisscrossed by
 *   molten lava fissures and bright sulfur-yellow dorsal crests.
 * - Authentic twin branching heads (`neck_0 -> head -> jaw` and `neck_R -> head_R -> jaw_R`)
 *   with alternating inflated sulfur-yellow flame throat sac and glowing violet venom throat
 *   sac, swept volcanic gill frills, and articulated fanged jaws via `oralSculpt`
 *   (`oral: mouthFlame.meta`).
 * - Long flexible 4-segment swimming paddle tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`)
 *   crowned with a tall glowing purple-and-sulfur dorsal swim fin.
 * - Heavy outward-splayed amphibian limbs (`leg_{FL,FR,BL,BR}_{upper,lower} -> paw_*`)
 *   strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` and
 *   `motionFit` (`preset: 'heavy'`).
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
  clade: "lizardfolk_reptile",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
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
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5b22e",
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
        -0.156,
        0.026,
        0.13
      ],
      "max": [
        -0.104,
        0.078,
        0.208
      ]
    },
    "center": [
      -0.13,
      0.052,
      0.169
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5b22e",
    "eyelidHex": "#3b2320",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b22e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.13,
        0.026,
        0.13
      ],
      "max": [
        0.182,
        0.078,
        0.208
      ]
    },
    "center": [
      0.156,
      0.052,
      0.169
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5b22e",
    "eyelidHex": "#3b2320",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b22e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "L",
    "bone": "head_R",
    "bounds": {
      "min": [
        -0.156,
        0.026,
        0.13
      ],
      "max": [
        -0.104,
        0.078,
        0.208
      ]
    },
    "center": [
      -0.13,
      0.052,
      0.169
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5b22e",
    "eyelidHex": "#3b244a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b22e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head_R",
    "bounds": {
      "min": [
        0.13,
        0.026,
        0.13
      ],
      "max": [
        0.182,
        0.078,
        0.208
      ]
    },
    "center": [
      0.156,
      0.052,
      0.169
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5b22e",
    "eyelidHex": "#3b244a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b22e",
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


export const ASSET_ID = 'c7_apex_brimstone_twinsalamander';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
export const VOXEL_SIZE = 0.026;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.56,
  moodTint: Object.freeze([0.98, 0.45, 0.09]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.13, 0.026, 0.156], max: [-0.104, 0.078, 0.208] }, center: [-0.117, 0.052, 0.182], facing: [-1, 0, 0], voxelSize: 0.026, pupilShape: 'VerticalSlit', irisHex: '#f97316', eyelidHex: '#3b2320', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.13, 0.026, 0.156], max: [0.156, 0.078, 0.208] }, center: [0.143, 0.052, 0.182], facing: [1, 0, 0], voxelSize: 0.026, pupilShape: 'VerticalSlit', irisHex: '#f97316', eyelidHex: '#3b2320', nocturnal: true },
  { side: 'L', bone: 'head_R', bounds: { min: [-0.13, 0.026, 0.156], max: [-0.104, 0.078, 0.208] }, center: [-0.117, 0.052, 0.182], facing: [-1, 0, 0], voxelSize: 0.026, pupilShape: 'VerticalSlit', irisHex: '#fef08a', eyelidHex: '#3b244a', nocturnal: true },
  { side: 'R', bone: 'head_R', bounds: { min: [0.13, 0.026, 0.156], max: [0.156, 0.078, 0.208] }, center: [0.143, 0.052, 0.182], facing: [1, 0, 0], voxelSize: 0.026, pupilShape: 'VerticalSlit', irisHex: '#fef08a', eyelidHex: '#3b244a', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Low';
export const ATTACK_STYLE = 'canid_lunge_bite';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.32,
  sway: 0.062,
  lateral: 0.026,
  counter: 0.044,
  tailLag: 0.64,
  crestLag: 0.18,
  curiosity: 0.22,
  breathHz: 0.44,
  breath: 0.018,
  jawOpen: 0.52,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions: AVAILABLE_ACTIONS,
});

const SALAMANDER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.16, 0.22], ry: [-0.28, 0.28], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.44], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.46], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.52], ry: [0, 0], rz: [0, 0] }),
  neck_R: jointLimits('neck_R', false, { rx: [-0.38, 0.44], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.42 }),
  head_R: jointLimits('head_R', false, { rx: [-0.38, 0.46], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw_R: jointLimits('jaw_R', false, { rx: [0, 0.52], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.32], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.42 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.3, 0.34], ry: [-0.54, 0.54], rz: [-0.2, 0.2], bend: 0.48 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.36], ry: [-0.6, 0.6], rz: [-0.22, 0.22], bend: 0.54 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.34, 0.38], ry: [-0.66, 0.66], rz: [-0.24, 0.24], bend: 0.58 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 15 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official apexMonsterSpecs.js (c7_apex_brimstone_twinsalamander)
const PAL = Object.freeze({
  // Charred volcanic obsidian-brown & deep venom-violet amphibian hide
  hideChar: paint('scale', 0x22161c),
  hideUmber: paint('scale', 0x3b231d),
  hidePlum: paint('scale', 0x3b0764),
  hideViolet: paint('scale', 0x581c87),
  hideEmberBrown: paint('scale', 0x78350f),
  hideAmberRust: paint('scale', 0x92400e),
  // Pale sulfur belly
  bellySulfur: paint('scale', 0xfde68a),
  // Molten lava fissures, sulfur dorsal ridge & inflated throat sacs
  lavaOrange: paint('glaze', 0xf97316),
  sulfurYellow: paint('glaze', 0xfacc15),
  sulfurBright: paint('glaze', 0xfef08a),
  venomPurple: paint('glaze', 0xa855f7),
  venomGlow: paint('glaze', 0xc084fc),
  // Eyes & volcanic fangs
  eyeFire: 0xf97316,
  eyeSulfur: 0xfef08a,
  eyePupil: 0x120d14,
  eyeGlint: 0xffffff,
  fangBone: 0xfde68a,
  fangVenom: 0xe9d5ff,
  // Oral cavities
  throat: 0x361420,
  palateFlame: 0x9a3412,
  gumFlame: 0xc2410c,
  tongueFlame: 0xf97316,
  palateVenom: 0x581c87,
  gumVenom: 0x7e22ce,
  tongueVenom: 0xa855f7,
  // Heavy amber-obsidian amphibian claws
  clawBase: paint('ashlar', 0x2c1b12),
  clawTip: 0xd97706,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeBodyHide(x, y, z, ny = 0) {
  if (ny < -0.28) {
    // Segmented armored volcanic ventral scutes with dark seams (no flat pale-grey chest slab)
    const scuteSeam = ((Math.round(z) % 3) + 3) % 3 === 0;
    if (scuteSeam) return evalColor(PAL.hideUmber, x, y, z);
    if (Math.abs(x) < 4.5 && z < 16) return evalColor(PAL.sulfurYellow, x, y, z);
    if (z >= 14) return evalColor(x >= 0 ? PAL.hideEmberBrown : PAL.hideViolet, x, y, z);
    return evalColor(x >= 0 ? PAL.hideAmberRust : PAL.hidePlum, x, y, z);
  }

  // Glowing molten sulfur-lava cracks threading the dark volcanic hide
  const crackA = Math.sin(z * 0.36 + x * 0.28);
  const crackB = Math.cos(z * 0.24 - Math.abs(x) * 0.46);
  if (Math.abs(crackA) < 0.11 && ny > 0.05) {
    return evalColor(crackB > 0 ? PAL.lavaOrange : PAL.sulfurYellow, x, y, z);
  }
  if (ny > 0.64 && Math.abs(x) < 2.6) {
    return evalColor(PAL.sulfurYellow, x, y, z);
  }
  // Subtle left/right volcanic-ember vs venom-violet transition toward the shoulders
  if (z > 4) {
    return evalColor(x >= 0 ? PAL.hideEmberBrown : PAL.hideViolet, x, y, z);
  }
  return evalColor(ny > 0.35 ? PAL.hideChar : PAL.hidePlum, x, y, z);
}

function shadeFlameHead(x, y, z, ny = 0) {
  if (ny < -0.28) return evalColor(PAL.sulfurYellow, x, y, z);
  if (Math.abs(Math.sin(z * 0.45 + x * 0.35)) < 0.14 && ny > 0.1) {
    return evalColor(PAL.lavaOrange, x, y, z);
  }
  return evalColor(ny > 0.35 ? PAL.hideUmber : PAL.hideAmberRust, x, y, z);
}

function shadeVenomHead(x, y, z, ny = 0) {
  if (ny < -0.28) return evalColor(PAL.venomGlow, x, y, z);
  if (Math.abs(Math.sin(z * 0.45 - x * 0.35)) < 0.14 && ny > 0.1) {
    return evalColor(PAL.venomPurple, x, y, z);
  }
  return evalColor(ny > 0.35 ? PAL.hidePlum : PAL.hideViolet, x, y, z);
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

function loftShifted(draw, profile, z0, z1, dx, shadeFn) {
  for (let z = Math.ceil(z0); z <= Math.floor(z1); z++) {
    const [cy, w, h] = profile(z);
    const ix0 = Math.floor(-w);
    const ix1 = Math.ceil(w);
    const iy0 = Math.floor(cy - h);
    const iy1 = Math.ceil(cy + h);
    for (let y = iy0; y <= iy1; y++) {
      const v = (y - cy) / h;
      const v2 = v * v;
      if (v2 > 1) continue;
      for (let lx = ix0; lx <= ix1; lx++) {
        const u = lx / w;
        const r2 = u * u + v2;
        if (r2 > 1) continue;
        const depth = Math.max(0, (1 - Math.sqrt(r2)) * Math.min(w, h));
        const col = shadeFn(lx, y, z, v, u, depth);
        if (col != null) draw.point(lx + dx, y, z, col);
      }
    }
  }
}

function paintSulfurSpike(draw, base, tip, rBase, isVenom = false) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.55,
    (x, y, z, t) =>
      t > 0.65
        ? isVenom
          ? PAL.venomGlow(x, y, z)
          : PAL.sulfurBright(x, y, z)
        : t < 0.28
          ? PAL.hideChar(x, y, z)
          : isVenom
            ? PAL.venomPurple(x, y, z)
            : PAL.sulfurYellow(x, y, z),
    8
  );
}

function buildProfiles() {
  // Broad low-slung volcanic giant salamander trunk (z = -22..+20, strictly ascending)
  const body = axialProfile([
    [-22, 11.4, 7.2, 5.4],
    [-14, 12.6, 10.6, 7.0],
    [-4, 13.6, 12.6, 8.2],
    [6, 14.2, 13.6, 8.6],
    [14, 14.4, 13.8, 8.0],
    [19, 15.0, 10.6, 6.0],
    [22, 15.8, 6.2, 3.8],
  ]);

  // Individual salamander head profile (used for both left & right twin heads via dx shift, z = 22..44)
  const head = axialProfile([
    [22, 18.6, 5.8, 4.8],
    [28, 18.4, 6.8, 5.2],
    [34, 17.6, 6.2, 4.8],
    [40, 16.8, 5.0, 4.0],
    [44, 16.2, 3.8, 3.2],
  ]);

  // Long flexible 4-segment laterally-compressed swimming paddle tail (z = -66..-16, strictly ascending)
  const tail = axialProfile([
    [-66, 9.2, 1.8, 4.2],
    [-54, 9.8, 2.8, 5.2],
    [-42, 10.4, 4.0, 5.8],
    [-30, 11.0, 5.4, 6.0],
    [-16, 11.8, 7.6, 5.8],
    [-10, 12.2, 8.2, 6.0],
  ]);

  return { body, head, tail };
}

function buildBrimstoneTwinsalamanderRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouthFlame = oralSculpt(head, {
    hinge: [0, 16.8, 27.0],
    lip: (z) => 16.6 - (z - 27.0) * 0.05,
    tip: 43.2,
    baleen: false,
    skin: (x, y, z, v) => shadeFlameHead(x, y, z, v),
    gum: PAL.gumFlame,
    palate: PAL.palateFlame,
    tongue: PAL.tongueFlame,
  });

  const mouthVenom = oralSculpt(head, {
    hinge: [0, 16.8, 27.0],
    lip: (z) => 16.6 - (z - 27.0) * 0.05,
    tip: 43.2,
    baleen: false,
    skin: (x, y, z, v) => shadeVenomHead(x, y, z, v),
    gum: PAL.gumVenom,
    palate: PAL.palateVenom,
    tongue: PAL.tongueVenom,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'quadruped',
    { ...options, lodLevel },
    {
      oral: mouthFlame.meta,
      limits: SALAMANDER_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
      solve(n, t, clip) {
        const isWalk = clip === 'walk' || clip === 'run' || clip === 'prowl';
        const isAtk = clip === 'attack' || clip === 'attack_bite' || clip === 'roar';
        if (n.name === 'neck_0' || n.name === 'neck_R') {
          const s = n.name === 'neck_0' ? 1 : -1;
          if (isWalk) {
            n.rotation.y += s * 0.14 * Math.sin(t * 8.2);
            n.rotation.z += s * 0.06 * Math.cos(t * 8.2);
          } else if (isAtk) {
            n.rotation.y += s * 0.16 * Math.sin(t * 7.0);
          }
        } else if (n.name === 'jaw_R' && isAtk) {
          n.rotation.x = 0.42 * Math.max(0, Math.sin(t * 6.5));
        } else if (n.name.startsWith('tail_') && isWalk) {
          const idx = Number(n.name.slice(5)) || 0;
          n.rotation.y += (0.2 + idx * 0.05) * Math.sin(t * 8.2 - idx * 0.65);
        }
      },
    }
  );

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
  const _w12PalLut = [[0x22161c, 'scale'], [0x3b231d, 'scale'], [0x361420, 'skin_living'], [0x9a3412, 'skin_living'], [0xc2410c, 'skin_living'], [0x7e22ce, 'skin_living'], [0x3b0764, 'skin_living'], [0x581c87, 'skin_living'], [0x78350f, 'scale'], [0x92400e, 'scale'], [0xfde68a, 'plaster'], [0x2c1b12, 'plaster'], [0xd97706, 'plaster'], [0xe9d5ff, 'plaster'], [0xf97316, 'emissive_rune'], [0xfacc15, 'emissive_rune'], [0xfef08a, 'emissive_rune'], [0xa855f7, 'emissive_rune'], [0xc084fc, 'emissive_rune']];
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
        if (nextKey === 'plaster' && !/paw|foot|claw|head|jaw/.test(bn)) nextKey = 'scale';
        if (/jaw/.test(bn) && nextKey !== 'emissive_rune' && nextKey !== 'plaster') nextKey = 'skin_living';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);

  // 1. Broad volcanic pelvis & sulfur dorsal ridge (z = -22..0)
  part('pelvis', 'root', [0, 13, -10], [-16, 4, -24], [16, 26, 4], (draw) => {
    draw.loft(body, -22, 0, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    {
      const [cy, rx0, ry0] = body(0);
      for (let i = 1; i <= 3; i++) {
        const z = i;
        const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
        const rx = rx0 * scale;
        const ry = ry0 * scale;
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
          for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
            if (Math.hypot(x / rx, (y - cy) / ry) <= 1.0) {
              draw.point(x, y, z, shadeBodyHide(x, y, z, (y - cy) / ry));
            }
          }
        }
      }
    }
    for (const sz of [-18, -12, -6]) {
      paintSulfurSpike(draw, [0, 19.6, sz], [0, 24.4, sz - 2.2], 1.7, false);
    }
  });

  // 2. Flexible 4-segment swimming paddle tail with glowing purple-sulfur dorsal fin
  const tail0Plug = loftSocketPlug(tail, -20, 1, 0.36, 2);
  part('tail_0', 'pelvis', [0, 11, -20], [-10, 4, -34], [10, 24, -16], (draw) => {
    draw.loft(tail, -32, -18, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    // Tall glowing dorsal swim fin
    fillCapsule(draw, [0, 16.8, -20.0], [0, 21.8, -31.0], 1.8, 1.5, (x, y, z, t) =>
      y > 19.6 ? PAL.sulfurYellow(x, y, z) : PAL.venomPurple(x, y, z), 10);
  });

  const tail1Plug = loftSocketPlug(tail, -32, 1, 0.38, 2);
  part('tail_1', 'tail_0', [0, 11, -32], [-8, 4, -46], [8, 24, -28], (draw) => {
    draw.loft(tail, -44, -32, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    fillCapsule(draw, [0, 16.2, -32.0], [0, 21.4, -43.5], 1.6, 1.4, (x, y, z) =>
      y > 19.2 ? PAL.sulfurYellow(x, y, z) : PAL.venomPurple(x, y, z), 10);
  });

  const tail2Plug = loftSocketPlug(tail, -44, 1, 0.38, 2);
  part('tail_2', 'tail_1', [0, 10, -44], [-6, 4, -58], [6, 22, -40], (draw) => {
    draw.loft(tail, -56, -44, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    tail2Plug.draw(draw.loft, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    fillCapsule(draw, [0, 15.0, -44.0], [0, 19.8, -55.0], 1.4, 1.2, (x, y, z) =>
      y > 17.8 ? PAL.sulfurYellow(x, y, z) : PAL.venomPurple(x, y, z), 10);
  });

  const tail3Plug = loftSocketPlug(tail, -56, 1, 0.38, 2);
  part('tail_3', 'tail_2', [0, 9, -56], [-6, 4, -70], [6, 20, -52], (draw) => {
    draw.loft(tail, -66, -56, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    tail3Plug.draw(draw.loft, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    // Glowing paddle tip fin
    fillEllipsoid(draw, 0, 11.4, -64.0, 1.3, 5.4, 4.2, (x, y, z) =>
      y > 14.5 ? PAL.sulfurBright(x, y, z) : PAL.venomPurple(x, y, z)
    );
  });

  // 3. Heavy volcanic torso & rounded twin-shoulder bifurcation (z = 0..22)
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.34, 2);
  part('torso', 'pelvis', [0, 14, 0], [-18, 4, -4], [18, 28, 24], (draw) => {
    draw.loft(body, 0, 22, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeBodyHide(x, y, z, ny));
    // Sculpted rounded pectoral shoulder bosses blending seamlessly into both neck sockets
    fillEllipsoid(draw, 5.4, 15.0, 17.5, 5.4, 4.8, 4.6, (x, y, z) =>
      ((Math.round(z) % 3) + 3) % 3 === 0 ? PAL.hideUmber(x, y, z) : PAL.hideEmberBrown(x, y, z)
    );
    fillEllipsoid(draw, -5.4, 15.0, 17.5, 5.4, 4.8, 4.6, (x, y, z) =>
      ((Math.round(z) % 3) + 3) % 3 === 0 ? PAL.hideChar(x, y, z) : PAL.hideViolet(x, y, z)
    );
    // Dark charred sternum keel ridge between the twin shoulders
    fillCapsule(draw, [0, 11.4, 14.0], [0, 14.8, 21.0], 2.8, 1.8, PAL.hideChar, 8);
    // Dual parallel sulfur dorsal ridges splitting toward the twin necks
    for (const sz of [2, 8, 14]) {
      paintSulfurSpike(draw, [2.8, 22.0, sz], [3.6, 26.8, sz - 1.8], 1.6, false);
      paintSulfurSpike(draw, [-2.8, 22.0, sz], [-3.6, 26.8, sz - 1.8], 1.6, true);
    }
  });

  // 4. Twin Branching Heads:
  //    Left (+X): Sulfur-Flame Head (`neck_0 -> head -> jaw`) with glowing yellow brimstone throat sac
  //    Right (-X): Venom-Brimstone Head (`neck_R -> head_R -> jaw_R`) with glowing violet venom throat sac
  const twinHeads = [
    {
      dx: 10,
      neckName: 'neck_0',
      headName: 'head',
      jawName: 'jaw',
      mouth: mouthFlame,
      isVenom: false,
      neckShade: PAL.hideEmberBrown,
      sacGlow: PAL.sulfurYellow,
      sacHighlight: PAL.sulfurBright,
      eyeColor: PAL.eyeFire,
      fangColor: PAL.fangBone,
      frillColor: PAL.lavaOrange,
    },
    {
      dx: -10,
      neckName: 'neck_R',
      headName: 'head_R',
      jawName: 'jaw_R',
      mouth: mouthVenom,
      isVenom: true,
      neckShade: PAL.hideViolet,
      sacGlow: PAL.venomGlow,
      sacHighlight: PAL.venomPurple,
      eyeColor: PAL.eyeSulfur,
      fangColor: PAL.fangVenom,
      frillColor: PAL.venomPurple,
    },
  ];

  for (const h of twinHeads) {
    const sx = h.dx > 0 ? 1 : -1;
    const neckStart = [sx * 4.8, 15.0, 14.2];
    const neckEnd = [h.dx, 18.6, 27.0];

    part(
      h.neckName,
      'torso',
      [sx * 5, 15, 17],
      [evenLo(Math.min(neckStart[0], neckEnd[0]) - 6), 8, 12],
      [Math.ceil(Math.max(neckStart[0], neckEnd[0]) + 6), 28, 30],
      (draw) => {
        fillCapsule(draw, neckStart, neckEnd, 5.2, 4.8, h.neckShade, 12);
        // Swept amphibian external gill-frills flanking the neck
        for (const gz of [21.0, 24.5]) {
          paintSulfurSpike(
            draw,
            [h.dx + sx * 3.8, 18.6, gz],
            [h.dx + sx * 8.6, 21.8, gz - 3.6],
            1.4,
            h.isVenom
          );
        }
      }
    );


function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = 1) => {
      if (color != null) g.set(x - a, y - b, z - c, color, mat);
    };
    const rod = (nodes, color, mat = 1) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: mat, stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, mat = 1) => {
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
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], res[1] ?? mat);
            else g.set(x - a, y - b, z - c, res, mat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

    sculptBoneWithMat(
      kernel,
      h.headName,
      h.neckName,
      [h.dx, 19, 27],
      [evenLo(h.dx - 10), 10, 22],
      [Math.ceil(h.dx + 10), 30, 46],
      (draw) => {
        const headSkin = h.isVenom ? shadeVenomHead : shadeFlameHead;
        const isHeadGum = (c) => c === h.mouth.meta.gum;
        loftShifted(draw, head, 24, 44, h.dx, (x, y, z, v, u, depth) => {
          const c = h.mouth.upper(x, y, z, v, u, depth);
          if (c == null) return null;
          if (isHeadGum(c) && (Math.abs(x) >= 4 || z >= 39)) return headSkin(x, y, z, v);
          return c;
        });
        // Option B micro-recessed twin-head luminous amber eyes (3x2 eye_cornea + bounded pupil + brow shutter)
        const irisHex = h.isVenom ? 0xf5c842 : 0xf5b22e;
        for (const esx of [-1, 1]) {
          for (const dz of [32, 33, 34]) {
            for (const dy of [20, 21]) {
              draw.clear(h.dx + esx * 7, dy, dz);
              draw.point(h.dx + esx * 4, dy, dz, PAL.eyePupil, 1);
              const col = (dy === 21 && dz === 34)
                ? PAL.eyeGlint
                : (dy === 20 && dz === 33)
                  ? PAL.eyePupil
                  : irisHex;
              draw.point(h.dx + esx * 5, dy, dz, col, 'eye_cornea');
              draw.point(h.dx + esx * 6, dy, dz, col, 'eye_cornea');
            }
            const browCol = typeof h.neckShade === 'function' ? h.neckShade(h.dx + esx * 5, 22, dz) : h.neckShade;
            draw.point(h.dx + esx * 5, 22, dz, browCol, 'eyelid_skin');
            draw.point(h.dx + esx * 6, 22, dz, browCol, 'eyelid_skin');
          }

          // Upper interlocking fangs
          for (const fz of [35.0, 38.2, 41.0]) {
            draw.point(h.dx + esx * 3.4, 15.8, fz, h.fangColor);
            draw.point(h.dx + esx * 3.4, 14.8, fz, h.fangColor);
          }
        }
        // Swept dorsal crown gill-crests
        paintSulfurSpike(draw, [h.dx, 22.6, 28.0], [h.dx + sx * 1.4, 27.6, 23.0], 1.5, h.isVenom);
        paintSulfurSpike(draw, [h.dx + sx * 4.4, 21.2, 27.5], [h.dx + sx * 9.0, 24.4, 22.6], 1.35, h.isVenom);
      }
    );

    sculptBoneWithMat(
      kernel,
      h.jawName,
      h.headName,
      [h.dx, 17, 27],
      [evenLo(h.dx - 8), 6, 24],
      [Math.ceil(h.dx + 8), 20, 45],
      (draw) => {
        const headSkin = h.isVenom ? shadeVenomHead : shadeFlameHead;
        const isOral = (c) => c === h.mouth.meta.gum || c === h.mouth.meta.tongue || c === h.mouth.meta.throat;
        // Solid TMJ condyle hinge bar seated inside head at pivot z=27 so bite never splits
        draw.rod(
          [
            [h.dx - 4.2, 17.4, 26.8, 2.8],
            [h.dx + 4.2, 17.4, 26.8, 2.8],
          ],
          h.neckShade
        );
        loftShifted(draw, head, 26, 43, h.dx, (x, y, z, v, u, depth) => {
          const c = h.mouth.lower(x, y, z, v, u, depth);
          if (c == null) return null;
          if (isOral(c) && (Math.abs(x) >= 3 || z >= 40 || z < 34)) return headSkin(x, y, z, v);
          return c;
        });
        // Deeply contoured interior-only lower tongue trough across oral scan zone z=34..40
        for (let z = 34; z <= 40; z++) {
          for (let dx = -3; dx <= 3; dx++) {
            const ax = Math.abs(dx);
            const troughY = 16 - (ax === 0 ? 4 : ax === 1 ? 2 : ax === 2 ? 1 : 0);
            for (let y = troughY + 1; y <= 17; y++) draw.clear(h.dx + dx, y, z);
            if (ax <= 1) {
              draw.point(h.dx + dx, troughY, z, h.mouth.meta.tongue);
              draw.point(h.dx + dx, troughY - 1, z, headSkin(dx, troughY - 1, z, -0.5));
            } else {
              draw.point(h.dx + dx, troughY, z, headSkin(dx, troughY, z, 0));
              draw.point(h.dx + dx, troughY - 1, z, headSkin(dx, troughY - 1, z, -0.3));
            }
          }
        }
        // Signature inflated glowing sulfur/venom throat sac beneath the mandible
        fillEllipsoid(draw, h.dx, 11.4, 32.8, 5.2, 4.2, 5.6, (x, y, z) =>
          y < 10.2 ? h.sacHighlight(x, y, z) : h.sacGlow(x, y, z)
        );
        // Lower fangs
        for (const esx of [-1, 1]) {
          draw.point(h.dx + esx * 3.0, 16.0, 39.4, h.fangColor);
          draw.point(h.dx + esx * 3.2, 16.0, 36.2, h.fangColor);
        }
      }
    );
  }

  // 5. Four heavy outward-splayed amphibian limbs strictly grounded at y = 0 (L = -X, R = +X)
  const limbs = [
    {
      prefix: 'FL',
      parent: 'torso',
      sx: -1,
      hip: [-12, 12, 11],
      knee: [-17, 8, 12],
      ankle: [-16, 4, 14],
    },
    {
      prefix: 'FR',
      parent: 'torso',
      sx: 1,
      hip: [12, 12, 11],
      knee: [17, 8, 12],
      ankle: [16, 4, 14],
    },
    {
      prefix: 'BL',
      parent: 'pelvis',
      sx: -1,
      hip: [-11, 12, -11],
      knee: [-16, 8, -13],
      ankle: [-15, 4, -11],
    },
    {
      prefix: 'BR',
      parent: 'pelvis',
      sx: 1,
      hip: [11, 12, -11],
      knee: [16, 8, -13],
      ankle: [15, 4, -11],
    },
  ];

  for (const l of limbs) {
    const { prefix, parent, sx, hip, knee, ankle } = l;
    const isLeft = sx > 0;

    part(
      `leg_${prefix}_upper`,
      parent,
      hip,
      [evenLo(Math.min(hip[0], knee[0]) - 5), 4, evenLo(Math.min(hip[2], knee[2]) - 5)],
      [Math.ceil(Math.max(hip[0], knee[0]) + 5), 18, Math.ceil(Math.max(hip[2], knee[2]) + 5)],
      (draw) => {
        fillCapsule(draw, hip, knee, 4.4, 3.6, isLeft ? PAL.hideEmberBrown : PAL.hideViolet, 10);
      }
    );

    part(
      `leg_${prefix}_lower`,
      `leg_${prefix}_upper`,
      knee,
      [evenLo(Math.min(knee[0], ankle[0]) - 5), 2, evenLo(Math.min(knee[2], ankle[2]) - 5)],
      [Math.ceil(Math.max(knee[0], ankle[0]) + 5), 13, Math.ceil(Math.max(knee[2], ankle[2]) + 5)],
      (draw) => {
        fillCapsule(draw, knee, ankle, 3.5, 2.9, PAL.hideUmber, 10);
      }
    );

    part(
      `paw_${prefix}`,
      `leg_${prefix}_lower`,
      ankle,
      [evenLo(ankle[0] - 5), 0, evenLo(ankle[2] - 5)],
      [Math.ceil(ankle[0] + 5), 7, Math.ceil(ankle[2] + 9)],
      (draw) => {
        fillEllipsoid(draw, ankle[0], 2.0, ankle[2] + 0.8, 3.4, 2.0, 3.6, PAL.hideUmber);
        // Flat grounded amphibian sole pad at y = 0 and y = 1
        for (let pz = Math.floor(ankle[2] - 2); pz <= Math.ceil(ankle[2] + 3); pz++) {
          for (let px = Math.floor(ankle[0] - 3); px <= Math.ceil(ankle[0] + 3); px++) {
            draw.point(px, 0, pz, evalColor(PAL.hideChar, px, 0, pz));
            draw.point(px, 1, pz, evalColor(PAL.hideUmber, px, 1, pz));
          }
        }
        // Three splayed volcanic amber claws
        for (const offsetX of [-2.4, 0, 2.4]) {
          const cx = ankle[0] + offsetX;
          const baseZ = ankle[2] + 3.0;
          const tipZ = baseZ + 3.8;
          fillCapsule(
            draw,
            [cx, 1.8, baseZ],
            [cx + offsetX * 0.2, 0.4, tipZ],
            1.1,
            0.55,
            (x, y, z, t) => (t > 0.5 ? PAL.clawTip : PAL.clawBase(x, y, z)),
            7
          );
          draw.point(Math.round(cx + offsetX * 0.2), 0, Math.round(tipZ), PAL.clawTip);
        }
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(options = {}) {
  return buildBrimstoneTwinsalamanderRig(ASSET_ID, {
    lodLevel: 0,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    ...options,
  });
}

function _w7b_orig_createInstance(options = {}) {
  return buildVisual(options);
}

function _w7b_orig_build(idOrCtx = ASSET_ID, ctx = {}) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : ctx;
  return buildVisual(opts);
}

export const BRIMSTONE_TWINSALAMANDER_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '硫炎双首蝾螈',
  nameEn: 'Brimstone Twinsalamander',
  packId: PACK_ID,
  speciesId: 'brimstone_twinsalamander',
  rigCategory: 'quadruped',
  sizeTier: 'apex_beast',
  threatRank: 'A',
  habitatBiome: 'volcanic_magma_rift',
  breakableParts: ['sulfur_flame_sac', 'venom_brimstone_sac', 'paddle_tail_fin'],
  weaknessDamageType: 'ice_piercing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildBrimstoneTwinsalamanderRig(ASSET_ID, {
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
  name: '硫炎双首蝾螈',
  nameEn: 'Brimstone Twinsalamander',
  lore: '盘踞火山沸腾硫磺毒泉的霸主级两栖巨螈，暗褐焦黑厚皮遍布熔岩裂纹与明黄硫磺背脊，左右双头分别鼓起硫黄火囊与紫毒喉囊，外展四肢配长节紫黄尾鳍，可交替喷吐毒火。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 1.12, h: 0.78, d: 2.94 }),
  tags: Object.freeze([
    'monsters',
    'apex',
    'volcanic_magma_rift',
    'brimstone_twinsalamander',
    'twin_amphibian',
    'quadruped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 176,
    maxPrimitives: 244,
    sharedMaterialKeys: Object.freeze(['scale', 'skin_living', 'plaster', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'apex_beast',
    threatRank: 'A',
    habitatBiome: 'volcanic_magma_rift',
    breakableParts: Object.freeze(['sulfur_flame_sac', 'venom_brimstone_sac', 'paddle_tail_fin']),
    weaknessDamageType: 'ice_piercing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'brimstone_twinsalamander',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: BRIMSTONE_TWINSALAMANDER_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
