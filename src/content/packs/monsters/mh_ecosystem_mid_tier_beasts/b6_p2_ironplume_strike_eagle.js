/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_ironplume_strike_eagle.js
 * S5_PHASE2 Wave P2F35 Seat neon04:
 * `c11_mhb_mon_ironplume_strike_eagle` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 铁羽扑击雕 / Iron-Plume Canyon Strike Eagle.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier armored canyon war-eagle lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a fanned 2-segment steel-blade tail (`tail_0 -> tail_1`) through
 *   metallic gunmetal-and-bronze torso, proud 2-segment neck (`neck_0 -> neck_1`), and fierce
 *   crested raptor skull (`head`).
 * - Swept metallic-silver and bronze brow-crown plumes (`crest_L`, `crest_R`), blazing fiery-amber
 *   raptor eyes, and a heavy hooked golden eagle beak articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed cranial throat wall.
 * - Mandatory 4-segment articulated iron-blade wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
 *   featuring gunmetal scapular armor, bronze trim bands, and gleaming cold-steel dagger primary
 *   flight feathers.
 * - Heavy iron-scaled raptor legs (`leg_{L,R}_upper -> lower -> talon_{L,R}`) with splayed
 *   steel-black talons strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'avian'`, L/R contacts + `muzzle` anchor).
 */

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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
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
      lashHex: '#221b18',
      eyelidHex: "#524438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#ffca42",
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
        -0.144,
        0.048,
        0.12
      ],
      "max": [
        -0.12,
        0.096,
        0.192
      ]
    },
    "center": [
      -0.132,
      0.072,
      0.156
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Round",
    "irisHex": "#ffca42",
    "eyelidHex": 3554632,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffca42",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.144,
        0.048,
        0.12
      ],
      "max": [
        0.168,
        0.096,
        0.192
      ]
    },
    "center": [
      0.156,
      0.072,
      0.156
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Round",
    "irisHex": "#ffca42",
    "eyelidHex": 3554632,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffca42",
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


export const ASSET_ID = 'c11_mhb_mon_ironplume_strike_eagle';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE_M = 0.024; // 2.4cm per voxel (~1.6m tall standing war-eagle, ~3.4m iron wingspan)

const evenLo = (v) => Math.floor(v / 2) * 2;
const cAt = (c, x, y, z) => (typeof c === 'function' ? c(x, y, z) : c);

function wrapPart(rawPart) {
  return (name, parent, pivot, lo, hi, draw) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, loft, rod, clear }) => {
      const safePoint = (x, y, z, col, mat = 1) => {
        if (col != null) point(x, y, z, cAt(col, x, y, z), mat);
      };
      const safeRod = (nodes, col) =>
        rod(nodes, (x, y, z) => {
          const wx = x + lo[0];
          const wy = y + lo[1];
          const wz = z + lo[2];
          const res = typeof col === 'function' ? col(wx, wy, wz) : col;
          return cAt(res, wx, wy, wz);
        });
      const safeLoft = (profile, start, end, shade) =>
        loft(profile, start, end, (x, y, z, v, u, depth) => {
          const res = typeof shade === 'function' ? shade(x, y, z, v, u, depth) : shade;
          return res == null ? null : cAt(res, x, y, z);
        });
      draw({ point: safePoint, loft: safeLoft, rod: safeRod, clear });
    });
}

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ============================================================================
 * 1. Iron-Plume Canyon Strike Eagle Palette (Gunmetal, Dark Silver, Bronze, Gold Beak)
 * ========================================================================== */

const PAL = Object.freeze({
  ironDeep: paint('ashlar', 0x2c333f),
  ironMid: paint('ashlar', 0x4b5563),
  ironSilver: paint('glaze', 0x9ca3af),
  bladeSteel: paint('glaze', 0xd1d5db),
  bladeEdge: paint('glaze', 0xf3f4f6),
  bronzeTrim: paint('glaze', 0xb4783a),
  bronzeDark: paint('ashlar', 0x784b20),
  underCore: paint('ashlar', 0x252a34),
  beakGold: paint('glaze', 0xf59e0b),
  beakBright: paint('glaze', 0xfcd34d),
  beakTip: paint('ashlar', 0x1f1d20),
  eyeAmber: paint('glaze', 0xf97316),
  eyePupil: 0x111014,
  eyeGlint: 0xfef9c3,
  legScale: paint('ashlar', 0x525c6b),
  talonGold: paint('glaze', 0xd99b26),
  clawSteel: paint('ashlar', 0x1e222b),
  throat: 0x261d18,
  palate: 0x3b2a1e,
  gum: 0x523b26,
  tongue: 0x7a4242,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Avian Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.168, 0.024, 0.096]),
      max: Object.freeze([-0.12, 0.12, 0.24]),
    }),
    center: Object.freeze([-0.144, 0.072, 0.156]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'Round',
    irisHex: 0xffa018,
    eyelidHex: 0x363d48,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.144, 0.024, 0.096]),
      max: Object.freeze([0.192, 0.12, 0.24]),
    }),
    center: Object.freeze([0.168, 0.072, 0.156]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'Round',
    irisHex: 0xffa018,
    eyelidHex: 0x363d48,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;


export const IRONPLUME_MOTION_PROFILE = Object.freeze({
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['preen', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.38,
  sway: 0.052,
  lateral: 0.036,
  counter: 0.058,
  tailLag: 0.44,
  crestLag: 0.24,
  breathHz: 0.5,
  breath: 0.012,
  curiosity: 0.32,
  windup: 0.28,
  strike: 0.13,
  recovery: 0.34,
});

export const IRONPLUME_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_wing_gust',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const IRONPLUME_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.44], ry: [-0.46, 0.46], rz: [-0.2, 0.2] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.34, 0.42], ry: [-0.5, 0.5], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.58, 0.58], rz: [-0.22, 0.22] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.3, 0.34], ry: [-0.28, 0.28], rz: [-0.16, 0.16] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-1.15, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.95, 1.15] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.9, 0.9] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.9, 0.9] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.82, 0.82] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.82, 0.82] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.28, 0.28], ry: [-0.34, 0.34], rz: [-0.72, 0.72] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.28, 0.28], ry: [-0.34, 0.34], rz: [-0.72, 0.72] }),
});

// Proud upright canyon strike-eagle axial profile [z, centreY, rx, ry] from blade tail (-36) to hooked beak (+35)
const EAGLE_SECTIONS = axialProfile([
  [-36, 22.0, 2.8, 2.0],
  [-26, 24.5, 5.4, 3.6],
  [-16, 28.0, 7.6, 6.2],
  [-8, 31.5, 10.6, 9.6],
  [0, 36.5, 11.8, 11.2],
  [8, 43.0, 11.0, 10.4],
  [13, 49.0, 8.2, 8.0],
  [17, 56.8, 7.6, 7.6],
  [23, 58.2, 7.2, 7.2],
  [27, 57.6, 5.0, 4.9],
  [30, 56.8, 2.8, 2.8],
  [35, 56.0, 1.4, 1.4],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const IRONPLUME_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.42]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Metallic Iron-Plume & Bronze-Trim Shading
 * ========================================================================== */

function shadeEagleBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Armored bronze-laced metallic silver breast & gorget
  if (v < -0.25 && z >= -4 && z <= 13) {
    if ((z & 3) === 0) return PAL.bronzeTrim;
    return n > 0.45 ? PAL.ironSilver : PAL.ironMid;
  }
  // Layered steel-grey dorsal mantle with bronze feather trim
  if (v > 0.42) {
    if (((x + z) & 3) === 0 && n > 0.55) return PAL.bronzeTrim;
    return n > 0.45 ? PAL.ironMid : PAL.ironDeep;
  }
  return n > 0.48 ? PAL.ironMid : PAL.ironDeep;
}

function shadeEagleHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Fierce golden hooked raptor beak (z >= 27)
  if (z >= 27) {
    if (z >= 34 && y <= 57 && ax <= 2) return PAL.beakTip;
    if (y >= 58) return PAL.beakBright;
    return PAL.beakGold;
  }
  // Gleaming dark-silver crowned eagle head with bronze nape band
  if (z <= 21 && y >= 60) return PAL.bronzeTrim;
  if (y >= 61) return n > 0.45 ? PAL.bladeSteel : PAL.ironSilver;
  return n > 0.48 ? PAL.ironSilver : PAL.ironMid;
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

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 55, 24];
  const mouth = oralSculpt(EAGLE_SECTIONS, {
    hinge: jawHinge,
    lip: () => 56,
    tip: 35,
    baleen: false,
    skin: shadeEagleHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { ...mouth.meta, back: 26, tip: 31 },
    limits: IRONPLUME_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? IRONPLUME_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? IRONPLUME_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? IRONPLUME_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust' ||
        clip === 'special';
      const isGlide = clip === 'fly_glide';
      const isStrike = clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r' || clip === 'roar';

      // Razor 4-segment iron-blade wing kinematics
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly
          ? Math.sin(t * 6.8)
          : isGlide
            ? 0.08 * Math.sin(t * 1.8)
            : isStrike
              ? 0.4 * Math.sin(t * 8.4)
              : 0.04 * Math.sin(t * 2.0);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.58 * beat : isGlide ? 0.16 : -0.18 + 0.06 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.46 * Math.sin(t * 6.8 - 0.45) : -0.05);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.4 * Math.sin(t * 6.8 - 0.9) : -0.08);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.34 * Math.sin(t * 6.8 - 1.35) : -0.06);
        }
      }

      // Fierce brow crest flutter & fanned blade-tail pitch counterbalance
      if (n.name === 'crest_L' || n.name === 'crest_R') {
        const s = n.name === 'crest_L' ? -1 : 1;
        n.rotation.z = s * (isStrike ? -0.16 : 0.05 * Math.sin(t * 2.6 + s));
      }
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        const amp = isFly ? 0.12 : clip === 'walk' || clip === 'run' ? 0.14 : 0.06;
        n.rotation.x += amp * Math.sin(t * 7.6 - idx * 0.5);
        if (clip === 'walk' || clip === 'run') n.rotation.y += 0.1 * Math.cos(t * 7.6 - idx * 0.5);
      }
      if ((n.name === 'neck_1' || n.name === 'head') && (clip === 'walk' || clip === 'run')) {
        n.rotation.x += 0.09 * Math.sin(t * 8.6);
        n.rotation.y += 0.06 * Math.cos(t * 4.3);
      }
    },
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_rigHandle = rigHandle.bone.bind(rigHandle);
  const _w12PrimaryMat = (b) => {
    return b.includes('wing') ? 'forged_metal' : (b.includes('tail_0') || b.includes('tail_1')) ? 'iron' : (b.includes('foot') || b.includes('talon') || b.includes('claw')) ? 'plaster' : 'feather';
  };
  const _w12PalMap = [
    [0xf59e0b, 'plaster', 'beak_foot'],
    [0xfcd34d, 'plaster', 'beak_foot'],
    [0x1f1d20, 'plaster', 'beak_foot'],
    [0xd99b26, 'plaster', 'beak_foot'],
    [0x1e222b, 'plaster', 'beak_foot'],
    [0x261d18, 'skin_living', 'oral'],
    [0x3b2a1e, 'skin_living', 'oral'],
    [0x523b26, 'skin_living', 'oral'],
    [0x7a4242, 'skin_living', 'oral'],
    [0xd1d5db, 'forged_metal', 'blade'],
    [0xf3f4f6, 'forged_metal', 'blade'],
    [0x9ca3af, 'iron', 'blade'],
    [0x2c333f, 'iron', 'blade'],
    [0x4b5563, 'iron', 'blade'],
    [0xb4783a, 'feather', null],
    [0x784b20, 'feather', null],
    [0x252a34, 'feather', null],
    [0x525c6b, 'scale', 'leg'],
  ];
  const _w12Nearest = (rgb, b) => {
    const isBlade = b.includes('wing') || b.includes('tail_0') || b.includes('tail_1');
    const isOral = b === 'head' || b === 'jaw';
    const isBF = isOral || b.includes('foot') || b.includes('talon') || b.includes('claw');
    const isLeg = b.includes('leg') || b.includes('foot');
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = _w12PrimaryMat(b);
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      const cond = e[2];
      if (cond === 'beak_foot' && !isBF) continue;
      if (cond === 'oral' && !isOral) continue;
      if (cond === 'blade' && !isBlade) continue;
      if (cond === 'leg' && !isLeg) continue;
      const hx = e[0];
      const dr = r - ((hx >>> 16) & 0xff), dg = gr - ((hx >>> 8) & 0xff), db = bl - (hx & 0xff);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestM = e[1]; }
    }
    return bestM;
  };
  const _w12Classify = (g, b) => {
    const cells = g?.cells;
    if (!cells) return;
    const pm = _w12PrimaryMat(b);
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== pm) cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });



function sculptorWithHeadMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
      draw({ point, rod, loft, clear });
    });
  };
}

  const part = wrapPart(sculptorWithHeadMat(rigHandle));

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Broad Armored Torso, 2-Segment Neck & Fanned Iron-Blade Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -16, to: -4, pivot: -10, bend: 0.24 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 10, pivot: -4, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 10, to: 14, pivot: 10, bend: 0.44 },
    { name: 'neck_1', parent: 'neck_0', from: 14, to: 18, pivot: 14, bend: 0.44 },
    { name: 'tail_0', parent: 'pelvis', from: -26, to: -16, pivot: -16, bend: 0.52 },
    { name: 'tail_1', parent: 'tail_0', from: -36, to: -26, pivot: -26, bend: 0.56 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(EAGLE_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 4 : 2);
    const [pivotCy] = EAGLE_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = EAGLE_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = EAGLE_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (isTail ? 12 : 5);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 5;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(EAGLE_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeEagleBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [cy, rx, ry] = EAGLE_SECTIONS(to);
          const caps = [[ to + 1, 0.84 ], [ to + 2, 0.60 ], [ to + 3, 0.30 ]];
          for (const [cz, sc] of caps) {
            const crx = Math.max(1, rx * sc);
            const cry = Math.max(1, ry * sc);
            for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
              const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
              for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
                const c = shadeEagleBody(x, y, cz, (y - cy) / cry, x / crx, 0);
                if (c != null) point(x, y, cz, c);
              }
            }
          }
        }

        // Broad fanned iron-blade tail feathers on tail_0 & tail_1 (with 3-voxel overlap at tail_1 seam)
        if (isTail) {
          const fanEnd = name === 'tail_1' ? to + 3 : to;
          for (let z = from; z <= fanEnd; z++) {
            const t = (-16 - z) / 20; // 0 at root -> 1 at tip (-36)
            const [cy] = EAGLE_SECTIONS(z);
            const fanHalf = Math.round(4 + t * 10);
            const ty = Math.round(cy);
            for (let x = -fanHalf; x <= fanHalf; x++) {
              const isBladeTip = z <= -33 || Math.abs(x) >= fanHalf - 1;
              const isBronzeBand = z >= -32 && z <= -30;
              const col = isBladeTip
                ? PAL.bladeEdge
                : isBronzeBand
                  ? PAL.bronzeTrim
                  : (Math.abs(x) & 2) === 0
                    ? PAL.ironSilver
                    : PAL.ironDeep;
              point(x, ty, z, col);
              point(x, ty + 1, z, isBladeTip ? PAL.bladeSteel : PAL.ironMid);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Armored Strike-Eagle Skull, Blazing Amber Eyes & Hooked Golden Beak
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(EAGLE_SECTIONS, 18, -1, 0.36, 2);
  part(
    'head',
    'neck_1',
    [0, 57, 18],
    [evenLo(-11), evenLo(47), evenLo(Math.min(12, headPlug.from))],
    [11, 69, 41],
    ({ point, loft, rod, clear}) => {
      headPlug.draw(loft, PAL.ironDeep);

      // Compact armored raptor cranium (carved underneath front to seat the narrow lower beak)
      loft(EAGLE_SECTIONS, 18, 28, (x, y, z) => {
        if (z >= 26 && y < 56 && Math.abs(x) <= 2) return null;
        return shadeEagleHead(x, y, z);
      });

      // Sharp, narrow, strongly arched & downward-hooked golden-and-obsidian raptor beak
      rod(
        [
          [0, 58.2, 26.5, 3.0],
          [0, 58.0, 30.2, 2.35],
          [0, 57.1, 33.8, 1.75],
          [0, 55.2, 36.8, 1.2],
          [0, 52.8, 38.0, 0.78],
          [0, 51.4, 37.2, 0.56],
        ],
        (x, y, z) => {
          if (z >= 37 && y <= 52) return PAL.beakTip;
          if (y <= 54) return PAL.beakGold;
          if (z <= 28 && y >= 59) return PAL.bronzeTrim;
          return y >= 59 ? PAL.beakBright : PAL.beakGold;
        }
      );
      // Crisp narrow beak culmen ridge & nostril cere detail
      for (let z = 28; z <= 35; z++) {
        const t = (z - 28) / 7;
        const ry = Math.round(61 - t * 3.2);
        point(0, ry, z, z >= 35 ? PAL.beakGold : PAL.beakBright);
      }

      // Exact lodStep: 2 aligned fiery-amber raptor eyes (lo=[-12,46,12]):
      // L: x=[-6,-5] (bin 3), R: x=[6,7] (bin 9), y=[58,59] (bin 6), z=[24,25] (bin 6).
      // Clear overhanging cheek/brow voxels in front (z=26..27) so BOTH eyes pop cleanly in +Z, 3/4, and +X.
      for (const [x0, x1] of [[-6, -5], [6, 7]]) {
        const s = x0 < 0 ? -1 : 1;
        for (let ey = 58; ey <= 60; ey++) {
          for (let ez = 22; ez <= 27; ez++) {
            for (let ex = x0; ex <= x1; ex++) clear(ex, ey, ez);
          }
        }
        // Solid dark backing behind eye (z=23) and medial wall
        for (let ey = 58; ey <= 59; ey++) {
          for (let ex = x0; ex <= x1; ex++) point(ex, ey, 23, 0x111014);
          point(s * 4, ey, 24, 0x111014);
          point(s * 4, ey, 25, 0x111014);
        }
        // Uniform fiery-amber cornea inside exact 2x2x2 bin (no competing dark pupil/glint voxel)
        for (let ex = x0; ex <= x1; ex++) {
          for (let ey = 58; ey <= 59; ey++) {
            for (let ez = 24; ez <= 25; ez++) {
              point(ex, ey, ez, PAL.eyeAmber, 'eye_cornea');
            }
          }
        }
        // Fierce steel-and-bronze brow ridge behind front sightline (z=22..25 only)
        for (let bz = 22; bz <= 25; bz++) {
          point(x0, 61, bz, PAL.ironDeep, 'eyelid_skin');
          point(x1, 61, bz, PAL.bronzeTrim, 'eyelid_skin');
        }
      }
      // Compact interior-only throat bulkhead at z = 24 + vaulted interior palate at beak base z = 28
      for (let x = -2; x <= 2; x++) {
        for (let y = 53; y <= 57; y++) point(x, y, 24, mouth.meta.throat);
        point(x, 52, 24, PAL.ironDeep);
      }
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 58 : ax === 1 ? 56 : 55;
        for (let y = 50; y < yRoof; y++) clear(x, y, 28);
        if (ax === 0) {
          point(0, yRoof, 28, PAL.palate);
          point(0, yRoof + 1, 28, PAL.bronzeTrim);
        } else {
          for (let y = yRoof; y <= 58; y++) point(x, y, 28, shadeEagleHead(x, y, 28));
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Narrow Tucked Lower Golden Eagle Beak (`jaw` on `head`, zero teeth)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-6), evenLo(50), evenLo(22)],
    [6, 58, 37],
    ({ point, clear, rod }) => {
      rod(
        [
          [0, 54.6, 24.4, 2.1],
          [0, 54.7, 29.8, 1.5],
          [0, 54.5, 34.4, 0.9],
        ],
        () => PAL.beakGold
      );
      // Interior-only cupped tongue trough at z = 28 strictly enclosed by iron chin & golden beak walls
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 0 ? 53 : ax === 1 ? 54 : 56;
        for (let y = yTop + 1; y <= 58; y++) clear(x, y, 28);
        point(x, 52, 28, PAL.ironDeep);
        if (ax === 0) {
          point(0, yTop, 28, PAL.tongue);
        } else {
          for (let y = 53; y <= yTop; y++) point(x, y, 28, PAL.beakGold);
        }
      }
      point(0, 53, 29, PAL.beakGold);
      point(0, 53, 30, PAL.beakGold);
    }
  );

  // --------------------------------------------------------------------------
  // 4. FIERCE SWEPT IRON-AND-BRONZE EAGLE CROWN PLUMES (`crest_L`, `crest_R` on `head`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const cx = s * 5;
    part(
      `crest_${side}`,
      'head',
      [cx, 63, 21],
      [evenLo(Math.min(cx, s * 12) - 2), evenLo(61), evenLo(9)],
      [Math.max(cx, s * 12) + 2, 74, 24],
      ({ rod }) => {
        rod(
          [
            [cx, 63.0, 21.0, 1.9],
            [s * 8.2, 67.5, 16.0, 1.5],
            [s * 10.8, 71.0, 11.0, 0.9],
          ],
          (x, y, z) => (z <= 13 ? PAL.bladeEdge : y >= 67 ? PAL.bronzeTrim : PAL.ironSilver)
        );
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. MANDATORY 4-SEGMENT ARTICULATED IRON-BLADE WINGS:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  //    Broad, cambered, 3-voxel-thick layered metallic plumage with raised feather shafts.
  // --------------------------------------------------------------------------
  const drawIronPlumeWing = (point, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, zTrailStart, zTrailEnd, serrate, thick) => {
    const xLo = Math.min(xStart, xEnd);
    const xHi = Math.max(xStart, xEnd);
    const spanX = Math.max(1, xHi - xLo);
    for (let x = xLo; x <= xHi; x++) {
      const t = Math.abs(x - xStart) / spanX;
      const yLead = yStart + (yEnd - yStart) * t;
      const zLead = Math.round(zLeadStart + (zLeadEnd - zLeadStart) * t);
      const isShaft = Math.abs(x) % 3 === 0;
      const notch = serrate && isShaft ? -2 : 0;
      const zTrail = Math.round(zTrailStart + (zTrailEnd - zTrailStart) * t) + notch;
      const chord = Math.max(2, zLead - zTrail);
      for (let z = zTrail; z <= zLead; z++) {
        const cf = (zLead - z) / chord;
        const arch = Math.sin(cf * Math.PI) * 1.9 - cf * 2.5;
        const covertStep = cf < 0.34 ? 1 : 0;
        const yTop = Math.round(yLead + arch) + covertStep + (isShaft && cf > 0.2 ? 1 : 0);
        let col = PAL.ironMid;
        if (cf < 0.2) col = PAL.ironDeep;
        else if (cf < 0.32) col = isShaft ? PAL.bronzeTrim : PAL.bronzeDark;
        else if (cf < 0.54) col = isShaft ? PAL.ironSilver : PAL.ironMid;
        else if (cf < 0.62) col = PAL.bronzeTrim;
        else if (cf < 0.86) col = isShaft ? PAL.bladeEdge : PAL.bladeSteel;
        else col = PAL.bladeEdge;
        const under = cf > 0.78 ? PAL.bladeSteel : isShaft ? PAL.ironMid : PAL.ironDeep;
        const layers = cf < 0.38 || isShaft ? thick : Math.max(2, thick - 1);
        for (let dy = 0; dy < layers; dy++) {
          point(x, yTop - dy, z, dy === layers - 1 ? under : col);
        }
      }
    }
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 10;
    const x1 = s * 25;
    const x2 = s * 41;
    const x3 = s * 57;
    const x4 = s * 72;

    // Segment 1: wing shoulder (heavy gunmetal & bronze-rimmed scapular coverts)
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 44, 5],
      [evenLo(Math.min(x0, x1) - 4), evenLo(36), evenLo(-16)],
      [Math.max(x0, x1) + 4, 52, 13],
      ({ point, rod }) => {
        rod(
          [
            [x0 - s * 2, 44, 5, 4.0],
            [x1 + s * 1, 45, 3, 3.4],
          ],
          (x, y) => (y >= 46 ? PAL.bronzeTrim : PAL.ironDeep)
        );
        drawIronPlumeWing(point, x0 - s * 2, x1 + s * 1, 44, 45, 8, 6, -11, -15, false, 3);
      }
    );

    // Segment 2: wing inner (layered dark-silver metallic secondary coverts & bronze bar)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 45, 3],
      [evenLo(Math.min(x1, x2) - 4), evenLo(37), evenLo(-28)],
      [Math.max(x1, x2) + 4, 53, 11],
      ({ point, rod }) => {
        rod(
          [
            [x1 - s * 2, 45, 3, 3.3],
            [x2 + s * 1, 46, 2, 2.8],
          ],
          PAL.ironMid
        );
        drawIronPlumeWing(point, x1 - s * 2, x2 + s * 1, 45, 46, 6, 5, -15, -23, true, 3);
      }
    );

    // Segment 3: wing wrist (razor cold-iron blade primary feathers with serrated trailing edge)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 46, 2],
      [evenLo(Math.min(x2, x3) - 4), evenLo(38), evenLo(-28)],
      [Math.max(x2, x3) + 4, 53, 9],
      ({ point, rod }) => {
        rod(
          [
            [x2 - s * 2, 46, 2, 2.6],
            [x3 + s * 1, 46, -1, 2.1],
          ],
          PAL.ironDeep
        );
        drawIronPlumeWing(point, x2 - s * 2, x3 + s * 1, 46, 46, 5, 2, -23, -20, true, 3);
      }
    );

    // Segment 4: wing tip (gleaming cold-steel dagger primary pinions)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 46, -1],
      [evenLo(Math.min(x3, x4) - 4), evenLo(39), evenLo(-24)],
      [Math.max(x3, x4) + 4, 52, 5],
      ({ point, rod }) => {
        rod(
          [
            [x3 - s * 2, 46, -1, 2.0],
            [x4, 46, -5, 1.2],
          ],
          PAL.bladeSteel
        );
        drawIronPlumeWing(point, x3 - s * 2, x4, 46, 46, 2, -3, -20, -10, true, 2);
      }
    );
  }

  // --------------------------------------------------------------------------
  // 6. HEAVY IRON-SCALED RAPTOR LEGS WITH STEEL TALONS (`leg_{L,R}_upper -> lower -> talon_{L,R}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const sx = s * 7;
    const zHip = -5;
    const zKnee = -7;
    const zFoot = -3;

    // Feathered metallic-plume raptor thigh
    part(
      `leg_${side}_upper`,
      'pelvis',
      [sx, 27, zHip],
      [evenLo(sx - 5), evenLo(15), evenLo(zKnee - 5)],
      [sx + 5, 32, zHip + 5],
      ({ rod }) => {
        rod(
          [
            [sx, 28, zHip, 4.0],
            [sx, 22, zHip - 1, 3.4],
            [sx, 17, zKnee, 2.7],
          ],
          (x, y) => (y >= 20 ? PAL.ironDeep : PAL.bronzeDark)
        );
      }
    );

    // Armored iron-scaled raptor tarsus
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [sx, 17, zKnee],
      [evenLo(sx - 4), evenLo(4), evenLo(zKnee - 4)],
      [sx + 4, 20, zFoot + 4],
      ({ rod }) => {
        rod(
          [
            [sx, 17, zKnee, 2.6],
            [sx, 11, zFoot - 2, 2.3],
            [sx, 5, zFoot, 2.2],
          ],
          (x, y) => ((Math.round(y) & 2) === 0 ? PAL.legScale : PAL.ironDeep)
        );
      }
    );

    // Splayed bronze-gold & steel-clawed gripping raptor talons resting flush at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [sx, 5, zFoot],
      [evenLo(sx - 6), 0, evenLo(zFoot - 6)],
      [sx + 6, 7, zFoot + 10],
      ({ point, rod }) => {
        rod(
          [
            [sx, 5, zFoot, 2.2],
            [sx, 1.5, zFoot, 2.4],
          ],
          PAL.talonGold
        );
        // Center forward toe & strong rear hallux talon
        for (let dz = -5; dz <= 8; dz++) {
          const isClaw = dz <= -3 || dz >= 6;
          const col = isClaw ? PAL.clawSteel : PAL.talonGold;
          point(sx, 0, zFoot + dz, col);
          point(sx, 1, zFoot + dz, col);
        }
        // Left & right splayed gripping raptor toes with hooked steel claws (6-connected)
        for (const ts of [-1, 1]) {
          let prevTx = sx;
          for (let i = 1; i <= 7; i++) {
            const tx = sx + ts * Math.round(i * 0.62);
            const tz = zFoot + i;
            const col = i >= 5 ? PAL.clawSteel : PAL.talonGold;
            for (let x = Math.min(prevTx, tx); x <= Math.max(prevTx, tx); x++) {
              point(x, 0, tz, col);
              point(x, 1, tz, col);
            }
            prevTx = tx;
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const MOTION_PROFILE = IRONPLUME_MOTION_PROFILE;
export const MOTION_FIT = IRONPLUME_MOTION_FIT;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '铁羽扑击雕',
  nameEn: 'Iron-Plume Canyon Strike Eagle',
  lore: '筑巢于大峡谷孤峰顶端的钢灰猛禽，翅尖初级飞羽坚硬如铁刃，俯冲掠击前会发出尖锐长啸，架盾格挡可震落铁羽。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'large',
  ecosystemBiome: 'steppe_canyon',
  polityId: 'neutral_steppe_nomad_khanate',
  magicStoneTier: 'C',
  weaknessTag: 'lightning',
  dietCategory: 'carnivore',
  trophicTier: 4,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'steppe_canyon',
    'ironplume_eagle',
    'creature_v3_2',
  ]),
  buildVisual,
  createInstance,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w8aOrig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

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
