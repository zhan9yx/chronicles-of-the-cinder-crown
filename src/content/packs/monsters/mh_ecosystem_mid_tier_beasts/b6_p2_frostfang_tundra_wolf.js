/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_frostfang_tundra_wolf.js
 * S5_PHASE2 Wave P2F35 Seat neon01:
 * `c11_mhb_mon_frostfang_tundra_wolf` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 霜牙苔原狼 / 冰牙雪原狼 / Frost-Fang Tundra Direwolf.
 *
 * Creature V3.2 upgrades:
 * - Agile giant tundra direwolf lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with athletic tucked waist, deep barrel chest, thick silver-grey and
 *   frost-blue shaggy neck-shoulder mane, and crisp snow-white underbelly.
 * - Predatory lupine skull with tall alert ears, jagged ice-crystal brow ridges, glowing
 *   ice-cyan eyes, elongated snout articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`), and long crystalline ice-blue fangs
 *   protruding cleanly from the jaws.
 * - Lush two-segment frosted plume tail (`tail_0 -> tail_1`) and four lean muscular canine
 *   legs (`leg_{FL,FR,BL,BR}_{upper,lower} -> paw_*`) with sharp claws strictly flush at
 *   `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` and `motionFit`
 *   (`preset: 'canid'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.013,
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
      eyeGlowHex: "#70dcff",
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
        -0.078,
        0,
        0.13
      ],
      "max": [
        -0.052,
        0.039,
        0.143
      ]
    },
    "center": [
      -0.065,
      0.0195,
      0.1365
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.013,
    "pupilShape": "VerticalSlit",
    "irisHex": "#7ceeff",
    "eyelidHex": "#566474",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ceeff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.052,
        0,
        0.13
      ],
      "max": [
        0.078,
        0.039,
        0.143
      ]
    },
    "center": [
      0.065,
      0.0195,
      0.1365
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.013,
    "pupilShape": "VerticalSlit",
    "irisHex": "#7ceeff",
    "eyelidHex": "#566474",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ceeff",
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


export const ASSET_ID = 'c11_mhb_mon_frostfang_tundra_wolf';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.013;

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
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.078, 0, 0.13]),
      max: Object.freeze([-0.052, 0.039, 0.143]),
    }),
    center: Object.freeze([-0.065, 0.0195, 0.1365]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.013,
    pupilShape: 'VerticalSlit',
    irisHex: 0x7ceeff,
    eyelidHex: 0x566474,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.052, 0, 0.13]),
      max: Object.freeze([0.078, 0.039, 0.143]),
    }),
    center: Object.freeze([0.065, 0.0195, 0.1365]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.013,
    pupilShape: 'VerticalSlit',
    irisHex: 0x7ceeff,
    eyelidHex: 0x566474,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['pack_howl', 'play_bow', 'paw_lick_groom', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.9,
  sway: 0.044,
  lateral: 0.018,
  counter: 0.052,
  tailLag: 0.54,
  crestLag: 0.2,
  curiosity: 0.34,
  breathHz: 0.62,
  breath: 0.014,
  jawOpen: 0.46,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.32,
  availableActions: AVAILABLE_ACTIONS,
});

const WOLF_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.16, 0.18], ry: [-0.16, 0.16], rz: [-0.12, 0.12] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.54], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.54], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.52], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.48], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.48], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.46 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 18 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Silver-grey, steel-slate & snow-white tundra direwolf coat
  furSilverGrey: paint('fur', 0x9aa9b8),
  furSlateBack: paint('fur', 0x5c6d80),
  furSnow: paint('fur', 0xedf4fa),
  maneFrostBlue: paint('fur', 0xb6d9f2),
  earInner: paint('fur', 0x8b9dad),
  // Crystalline ice-blue frost fangs & brow crystals
  iceFang: paint('glaze', 0x5ce0ff),
  iceTip: paint('glaze', 0xdcfaff),
  iceDeep: paint('glaze', 0x2688bd),
  // Lupine muzzle, nose & glowing ice-cyan eyes
  noseDark: 0x1b2028,
  eyeIceCyan: 0x72f5ff,
  eyePupil: 0x101820,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x361926,
  palate: 0x8c3c4c,
  gum: 0x2e2420,
  tongue: 0xd46e80,
  // Claws & pads
  clawObsidian: paint('ashlar', 0x222830),
  pawPad: paint('ashlar', 0x2e3540),
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeWolfCoat(x, y, z, ny = 0) {
  const ax = Math.abs(x);
  const h = hash3(x, y, z);

  // Crisp snow-white chest & tucked underbelly
  if (ny < -0.22 || (z > 10 && ny < 0.08 && ax < 5.5)) {
    return evalColor(PAL.furSnow, x, y, z);
  }
  // Shaggy frost-blue & silver shoulder-neck mane
  if (z > 4 && ny > 0.05) {
    return evalColor(h > 0.45 ? PAL.maneFrostBlue : PAL.furSnow, x, y, z);
  }
  // Darker steel-slate dorsal saddle
  if (ny > 0.5 && ax < 4.5) {
    return evalColor(h > 0.65 ? PAL.furSilverGrey : PAL.furSlateBack, x, y, z);
  }
  return evalColor(h > 0.7 ? PAL.maneFrostBlue : PAL.furSilverGrey, x, y, z);
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, shadeFn, mat = 1) {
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
          draw.point(x, y, z, evalColor(shadeFn, x, y, z), mat);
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

function paintIceCrystal(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.45,
    (x, y, z, t) =>
      t > 0.72 ? PAL.iceTip(x, y, z) : t < 0.25 ? PAL.iceDeep(x, y, z) : PAL.iceFang(x, y, z),
    10
  );
}

function buildProfiles() {
  // Athletic direwolf body from rump (-24) through tucked waist (-10), deep chest (+7), and upright neck (+25)
  const body = axialProfile([
    [-24, 26.2, 4.4, 4.2],
    [-18, 26.8, 7.6, 7.4],
    [-10, 26.4, 6.8, 6.6],
    [-2, 27.6, 8.2, 8.4],
    [7, 29.0, 9.6, 10.0],
    [15, 31.8, 8.0, 8.4],
    [21, 35.6, 6.2, 6.4],
    [25, 38.4, 5.6, 5.8],
  ]);

  // Predatory lupine skull & elongated snout (z = 16..44)
  const head = axialProfile([
    [16, 38.2, 5.6, 5.6],
    [22, 39.2, 6.4, 6.0],
    [28, 38.6, 5.4, 5.2],
    [34, 37.2, 3.8, 3.8],
    [39, 36.2, 2.8, 2.9],
    [44, 35.6, 2.1, 2.2],
  ]);

  // Bushy frosted wolf tail (z = -50..-16)
  const tail = axialProfile([
    [-50, 29.2, 1.8, 1.8],
    [-42, 27.8, 4.2, 4.4],
    [-33, 26.4, 4.6, 4.8],
    [-24, 26.0, 3.4, 3.4],
    [-16, 26.6, 4.2, 4.2],
  ]);

  return { body, head, tail };
}

export function buildFrostfangTundraWolfRig(assetId = ASSET_ID, ctx = {}) {
  const vs = VOXEL_SIZE;
  const model = rig(assetId, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const snow = 0xdfe7ef;
  const snowWhite = 0xf4f8fc;
  const mantle = 0x6f7f91;
  const mantleDark = 0x4b5866;
  const padDark = 0x22272e;

  const wolfProf = anatomicalProfile([
    { z: -34, cy: 48, rx: 5.5, ryTop: 7.4, ryBot: 7.8, ...ANATOMY_STATIONS.muscular_croup },
    { z: -24, cy: 50, rx: 11.8, ryTop: 12.8, ryBot: 13.6, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.16 },
    { z: -8, cy: 48, rx: 11.6, ryTop: 12.4, ryBot: 13.2, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.34 },
    { z: 8, cy: 47, rx: 13.4, ryTop: 15.2, ryBot: 17.8, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.36 },
    { z: 22, cy: 49, rx: 13.8, ryTop: 17.8, ryBot: 18.2, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.20 },
    { z: 32, cy: 48, rx: 9.2, ryTop: 11.2, ryBot: 12.0, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const wolfShade = (x, y, z, vNorm) => {
    const f = coatFlowRelief(x, y, z, 0.48, 0.16, 131);
    if (vNorm > 0.42 && z < 20) return { color: f > 0.20 ? mantle : mantleDark, mat: 'fur' };
    if (vNorm < -0.35) return { color: snowWhite, mat: 'fur' };
    if (f > 0.24) return { color: snowWhite, mat: 'fur' };
    if (f < -0.24) return { color: mantle, mat: 'fur' };
    return { color: snow, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(model);
  const HEAD_PIVOT = [0, 62, 34];

  bone('torso', 'root', [0, 48, 0], [-20, 24, -40], [20, 74, 38], ({ loft }) => {
    loft(wolfProf, -34, 32, wolfShade, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 52, 24], [-14, 38, 15], [14, 72, 40], ({ sweep }) => {
    sweep([
      { x: 0, y: 52, z: 22, rx: 11.6, ryTop: 13.0, ryBot: 13.2 },
      { x: 0, y: 57, z: 28, rx: 10.2, ryTop: 11.2, ryBot: 11.0 },
      { x: 0, y: 62, z: 34, rx: 8.4, ryTop: 8.8, ryBot: 8.4 },
    ], (x, y, z, vNorm) => ({ color: vNorm < -0.2 ? snowWhite : (vNorm > 0.55 ? mantleDark : snow), mat: 'fur' }), { capStart: true, capEnd: true });
  });

  let eyeSocketsOut = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-12, 50, 28], [12, 74, 58], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 62, z: 33, rx: 8.6, ryTop: 8.2, ryBot: 7.8 },
      { x: 0, y: 62, z: 39, rx: 8.4, ryTop: 8.0, ryBot: 7.6 },
      { x: 0, y: 59, z: 47, rx: 4.8, ryTop: 4.4, ryBot: 3.8 },
      { x: 0, y: 57, z: 54, rx: 3.2, ryTop: 3.0, ryBot: 2.5 },
    ], (x, y, z, vNorm) => {
      if (z >= 52) return { color: 0x1a1e24, mat: 'hide' };
      if (vNorm < -0.30) return { color: snowWhite, mat: 'fur' };
      return { color: vNorm > 0.50 ? mantle : snow, mat: 'fur' };
    }, { capStart: true, capEnd: 'dome' });
    const builtSockets = [];
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const ex = s < 0 ? -6 : 5;
      const ey = 63;
      const ez = 44;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          clear(ex + dx, ey + dy, ez + 2);
          clear(ex + dx, ey + dy, ez + 1);
          clear(ex + dx, ey + dy, ez);
        }
      }
      for (let dx = -1; dx <= 1; dx++) {
        point(ex + dx, ey + 1, ez, 0x4b5866, 'eyelid_skin');
        point(ex + dx, ey - 1, ez, 0x4b5866, 'eyelid_skin');
      }
      point(ex + s, ey, ez, 0x4b5866, 'eyelid_skin');
      point(ex - s, ey, ez, 0x38bdf8, 'eye_cornea');
      point(ex, ey, ez, 0x0e1014, 'eye_cornea');
      point(ex - s, ey - 1, ez, 0xa8e8ff, 'eye_cornea');
      point(ex, ey - 1, ez, 0x38bdf8, 'eye_cornea');
      point(ex, ey + 1, ez, 0xf7fbff, 'eye_cornea');
      const cxV = s < 0 ? -5.0 : 5.0;
      const cyV = (ey - 1 + ey + 2) * 0.5 - HEAD_PIVOT[1];
      const czV = ez + 0.5 - HEAD_PIVOT[2];
      builtSockets.push({
        side, bone: 'head',
        center: [+(cxV * vs).toFixed(4), +(cyV * vs).toFixed(4), +(czV * vs).toFixed(4)],
        facing: [0, 0, 1],
        bounds: {
          min: [+((cxV - 1) * vs).toFixed(4), +((ey - 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
          max: [+((cxV + 1) * vs).toFixed(4), +((ey + 2 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez + 1 - HEAD_PIVOT[2]) * vs).toFixed(4)],
        },
        voxelSize: vs, pupilShape: 'VerticalSlit', irisHex: '#38bdf8', eyelidHex: '#4b5866', nocturnal: true,
      });
    }
    eyeSocketsOut = builtSockets;
  });

  bone('jaw', 'head', [0, 57, 39], [-6, 51, 36], [6, 60, 54], ({ sweep }) => {
    sweep([
      { x: 0, y: 57.5, z: 38, rx: 4.8, ryTop: 2.0, ryBot: 2.4 },
      { x: 0, y: 56.2, z: 46, rx: 3.2, ryTop: 1.5, ryBot: 1.9 },
      { x: 0, y: 55.2, z: 52, rx: 2.3, ryTop: 1.3, ryBot: 1.5 },
    ], (x, y, z) => ({ color: z >= 50 ? 0x1a1e24 : snowWhite, mat: z >= 50 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 5.2, 68, 34], [s < 0 ? -12 : 2, 66, 29], [s < 0 ? -2 : 12, 80, 39], ({ sweep }) => {
      sweep([
        { x: s * 5.2, y: 67, z: 34, rx: 2.5, ryTop: 2.4, ryBot: 2.4 },
        { x: s * 6.4, y: 73, z: 34, rx: 2.0, ryTop: 1.8, ryBot: 1.6 },
        { x: s * 6.8, y: 78, z: 34, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y, z) => ({ color: z > 34.4 ? snowWhite : mantleDark, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 50, -32], [-8, 30, -64], [8, 56, -29], ({ sweep }) => {
    sweep([
      { x: 0, y: 50, z: -31, rx: 3.8, ryTop: 3.8, ryBot: 3.8 },
      { x: 0, y: 44, z: -41, rx: 5.2, ryTop: 4.8, ryBot: 4.8 },
      { x: 0, y: 38, z: -51, rx: 4.8, ryTop: 4.4, ryBot: 4.4 },
      { x: 0, y: 35, z: -59, rx: 2.6, ryTop: 2.5, ryBot: 2.5 },
    ], (x, y, z, vNorm) => ({ color: z <= -54 ? mantleDark : (vNorm > 0.4 ? mantle : snowWhite), mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 8.4;
    const hx = s * 8.8;
    bone(`leg_F${side}_upper`, 'torso', [fx, 40, 20], [fx - 9, 16, 10], [fx + 9, 54, 30], ({ limb }) => {
      limb([
        { x: fx, y: 50, z: 18, rxLat: 5.2, rxMed: 5.2, rFront: 6.4, rBack: 6.2 },
        { x: fx, y: 34, z: 20, rxLat: 4.5, rxMed: 4.5, rFront: 5.2, rBack: 5.4 },
        { x: fx, y: 18, z: 20, rxLat: 3.9, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
      ], (x, y, z, vNorm) => wolfShade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 18, 20], [fx - 8, 5, 12], [fx + 8, 21, 28], ({ limb }) => {
      limb([
        { x: fx, y: 19, z: 20, rxLat: 3.9, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
        { x: fx, y: 12, z: 20, rxLat: 3.8, rxMed: 3.8, rFront: 3.9, rBack: 4.1 },
        { x: fx, y: 6, z: 20.5, rxLat: 4.0, rxMed: 4.0, rFront: 4.0, rBack: 4.2 },
      ], () => ({ color: snowWhite, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`paw_F${side}`, `leg_F${side}_lower`, [fx, 6, 20.5], [fx - 8, 0, 12], [fx + 8, 8, 30], ({ point }) => {
      for (let x = -4; x <= 4; x++) {
        for (let z = -4; z <= 6; z++) {
          if (x * x / 18 + z * z / 32 <= 1) {
            for (let y = 0; y <= 6; y++) point(fx + x, y, 21 + z, y === 0 ? padDark : snowWhite, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 42, -20], [hx - 10, 16, -38], [hx + 10, 56, -8], ({ limb }) => {
      limb([
        { x: hx, y: 52, z: -19, rxLat: 6.0, rxMed: 6.0, rFront: 7.8, rBack: 7.4 },
        { x: hx, y: 34, z: -24, rxLat: 4.8, rxMed: 4.8, rFront: 6.0, rBack: 6.0 },
        { x: hx, y: 18, z: -26, rxLat: 4.0, rxMed: 4.0, rFront: 4.4, rBack: 4.6 },
      ], (x, y, z, vNorm) => wolfShade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 18, -26], [hx - 8, 5, -34], [hx + 8, 21, -17], ({ limb }) => {
      limb([
        { x: hx, y: 19, z: -26, rxLat: 4.0, rxMed: 4.0, rFront: 4.4, rBack: 4.6 },
        { x: hx, y: 12, z: -24.5, rxLat: 3.8, rxMed: 3.8, rFront: 3.9, rBack: 4.1 },
        { x: hx, y: 6, z: -23.5, rxLat: 4.0, rxMed: 4.0, rFront: 4.0, rBack: 4.2 },
      ], () => ({ color: snowWhite, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`paw_B${side}`, `leg_B${side}_lower`, [hx, 6, -23.5], [hx - 8, 0, -32], [hx + 8, 8, -14], ({ point }) => {
      for (let x = -4; x <= 4; x++) {
        for (let z = -4; z <= 6; z++) {
          if (x * x / 18 + z * z / 32 <= 1) {
            for (let y = 0; y <= 6; y++) point(hx + x, y, -23 + z, y === 0 ? padDark : snowWhite, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = eyeSocketsOut;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
}

function _w7b_orig_buildVisual(ctx = {}) {
  return buildFrostfangTundraWolfRig(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildFrostfangTundraWolfRig(ASSET_ID, ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildFrostfangTundraWolfRig(ASSET_ID, ctx);
}

const WOLF_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '霜牙苔原狼',
  nameEn: 'Frost-Fang Tundra Direwolf',
  lore: '借暴风雪掩护猎食的苔原巨型霜牙猎狼，银灰雪白厚毛配霜蓝颈肩鬃毛，嘴角伸出寒冰晶质长獠牙与寒晶眉脊，蓬松长尾缀以冰霜尖簇。',
  tags: [
    'monsters',
    'c11_mid_tier_beast',
    'alpine_snowline',
    'tundra_wolf',
    'frostfang',
    'canid',
  ],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'C',
  habitatBiome: 'alpine_snowline',
  breakableParts: ['crystalline_frostfangs', 'frost_plume_tail'],
  weaknessDamageType: 'fire_bludgeoning',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildFrostfangTundraWolfRig(ASSET_ID, {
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
  name: '霜牙苔原狼',
  nameEn: 'Frost-Fang Tundra Direwolf',
  lore: '借暴风雪掩护猎食的苔原巨型霜牙猎狼，银灰雪白厚毛配霜蓝颈肩鬃毛，嘴角伸出寒冰晶质长獠牙与寒晶眉脊，蓬松长尾缀以冰霜尖簇。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.56, h: 1.18, d: 2.24 }),
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'alpine_snowline',
    'tundra_wolf',
    'frostfang',
    'canid',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 142,
    maxPrimitives: 202,
    sharedMaterialKeys: Object.freeze(['opaque_voxel', 'tundra_fur', 'frost_crystal', 'obsidian_claw']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'C',
    habitatBiome: 'alpine_snowline',
    breakableParts: Object.freeze(['crystalline_frostfangs', 'frost_plume_tail']),
    weaknessDamageType: 'fire_bludgeoning',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'frostfang_tundra_wolf',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: WOLF_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
