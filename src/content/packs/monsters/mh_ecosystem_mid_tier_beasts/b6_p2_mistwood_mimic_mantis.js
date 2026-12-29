/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_mistwood_mimic_mantis.js
 * S5_PHASE2 Wave P2F36 Seat neon04:
 * `c11_mhb_mon_mistwood_mimic_mantis` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 雾林拟态螳 / Mistwood Leaf-Mimic Scythe Mantis.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier swamp-mistwood leaf-mimic giant praying mantis lofted continuously
 *   (`axialProfile` + `sculptor` + `loftSocketPlug`) from a broad orchid-skirted leaf abdomen
 *   (`tail_0`) through the mesothorax (`pelvis`), slender upright prothorax (`torso`), and
 *   triangular compound-eyed predator head (`head`) with sweeping sensory antennae.
 * - Faceted amber-emerald compound eyes and chitinous mandibles articulated via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed cranial
 *   throat housing.
 * - Broad leaf-veined raptorial scythe forelimbs (`scythe_L`, `scythe_R`) armed with serrated
 *   emerald-jade cutting edges and orchid-blush mimic femoral lobes.
 * - Mandatory 4-segment folded leaf-mimic wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
 *   veined in moss-green, mist-cyan, and pale orchid-pink petal bands.
 * - Four slender leaf-fringed walking legs (`leg_mid_{L,R}_{upper,lower}`,
 *   `leg_rear_{L,R}_{upper,lower}`) resting strictly flush at `y = 0` on both LOD0 and LOD1,
 *   wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`).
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
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#ffbe44",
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
        -0.312,
        0,
        0.072
      ],
      "max": [
        -0.12,
        0.216,
        0.24
      ]
    },
    "center": [
      -0.216,
      0.096,
      0.168
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": 14190756,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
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
        0,
        0.072
      ],
      "max": [
        0.336,
        0.216,
        0.24
      ]
    },
    "center": [
      0.24,
      0.096,
      0.168
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": 14190756,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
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


export const ASSET_ID = 'c11_mhb_mon_mistwood_mimic_mantis';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE_M = 0.024; // 2.4cm per voxel (~1.7m tall mistwood predator mantis, ~3.1m leaf wingspan)

const evenLo = (v) => Math.floor(v / 2) * 2;

function wrapPart(rawPart) {
  return (name, parent, pivot, lo, hi, draw) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, loft, rod, clear }) => {
      const safeRod = (nodes, col) =>
        rod(
          nodes,
          typeof col === 'function' ? (x, y, z) => col(x + lo[0], y + lo[1], z + lo[2]) : col
        );
      draw({ point, loft, rod: safeRod, clear });
    });
}

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Moss-Green / Mist-Cyan Leaf Carapace, Orchid-Pink Mimic Markings & Jade Scythes
 * ========================================================================== */

const PAL = Object.freeze({
  mossDeep: 0x264431,
  mossMid: 0x3b6a48,
  mossBright: 0x578f5c,
  mistCyan: 0x6ba69d,
  mistPale: 0x99cbc2,
  leafVein: 0x80b878,
  petalPink: 0xdca0b4,
  petalBlush: 0xf0c6d4,
  petalCream: 0xe6dfd0,
  jadeBlade: 0x339e7a,
  jadeEdge: 0x7ef0c4,
  spineGold: 0xc9b46c,
  chitinDark: 0x1e3228,
  underCore: 0x1a2821,
  eyeFacet: 0xd9a83c,
  eyeCore: 0x2b1d10,
  eyeGlint: 0xfff0b8,
  mandibleDark: 0x2f4d3b,
  throat: 0x361e26,
  palate: 0x784452,
  gum: 0x2e2420,
  tongue: 0xb87080,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.15,
  nightGlow: 0.1,
  moodTint: 'amber_chitin',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.312, 0, 0.072]),
      max: Object.freeze([-0.12, 0.216, 0.24]),
    }),
    center: Object.freeze([-0.216, 0.096, 0.168]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'Compound',
    irisHex: 0xf4c44e,
    eyelidHex: 0xd888a4,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.144, 0, 0.072]),
      max: Object.freeze([0.336, 0.216, 0.24]),
    }),
    center: Object.freeze([0.24, 0.096, 0.168]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'Compound',
    irisHex: 0xf4c44e,
    eyelidHex: 0xd888a4,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;


export const MANTIS_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  wingBind: 'folded',
  eyeProfile: EYE_PROFILE,
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.65,
  sway: 0.048,
  lateral: 0.032,
  counter: 0.05,
  tailLag: 0.36,
  crestLag: 0.28,
  breathHz: 0.48,
  breath: 0.011,
  curiosity: 0.35,
  windup: 0.24,
  strike: 0.11,
  recovery: 0.3,
});

export const MANTIS_AVAILABLE_ACTIONS = Object.freeze([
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

export const MANTIS_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.26, 0.26], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.4], ry: [-0.62, 0.62], rz: [-0.24, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.28], ry: [-0.22, 0.22], rz: [-0.14, 0.14] }),
  scythe_L: jointLimits('scythe_L', false, { rx: [-0.75, 0.55], ry: [-0.4, 0.4], rz: [-0.35, 0.35] }),
  scythe_R: jointLimits('scythe_R', false, { rx: [-0.75, 0.55], ry: [-0.4, 0.4], rz: [-0.35, 0.35] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.38, 0.38], ry: [-0.48, 0.48], rz: [-1.05, 0.9] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.38, 0.38], ry: [-0.48, 0.48], rz: [-0.9, 1.05] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.85, 0.85] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.85, 0.85] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.28, 0.28], ry: [-0.36, 0.36], rz: [-0.75, 0.75] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.28, 0.28], ry: [-0.36, 0.36], rz: [-0.75, 0.75] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.24, 0.24], ry: [-0.3, 0.3], rz: [-0.65, 0.65] }),
  leg_mid_L_lower: jointLimits('leg_mid_L_lower', false, { rx: [0, 0.85], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_mid_R_lower: jointLimits('leg_mid_R_lower', false, { rx: [0, 0.85], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_rear_L_lower: jointLimits('leg_rear_L_lower', false, { rx: [0, 0.85], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_rear_R_lower: jointLimits('leg_rear_R_lower', false, { rx: [0, 0.85], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.24, 0.24], ry: [-0.3, 0.3], rz: [-0.65, 0.65] }),
});

// Mantis axial profile [z, centreY, rx, ry] from orchid-leaf abdomen (-34) to triangular mandible tip (+36)
const MANTIS_SECTIONS = axialProfile([
  [-34, 24.5, 3.4, 2.2],
  [-24, 25.5, 8.2, 4.4],
  [-14, 27.0, 9.4, 5.8],
  [-6, 29.0, 7.6, 6.4],
  [2, 34.5, 6.4, 6.4],
  [10, 44.0, 5.8, 5.8],
  [15, 52.0, 5.6, 5.6],
  [18, 56.5, 8.4, 8.0],
  [24, 57.5, 8.0, 7.8],
  [30, 57.0, 6.2, 6.2],
  [36, 56.2, 3.8, 3.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MANTIS_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_mid_L_upper', 'leg_mid_L_lower']),
      at: Object.freeze([-10 * VOXEL_SIZE_M, -22 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_mid_R_upper', 'leg_mid_R_lower']),
      at: Object.freeze([10 * VOXEL_SIZE_M, -22 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_rear_L_upper', 'leg_rear_L_lower']),
      at: Object.freeze([-10 * VOXEL_SIZE_M, -22 * VOXEL_SIZE_M, -2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_rear_R_upper', 'leg_rear_R_lower']),
      at: Object.freeze([10 * VOXEL_SIZE_M, -22 * VOXEL_SIZE_M, -2 * VOXEL_SIZE_M]),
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
 * 3. Procedural Leaf-Vein, Mist-Cyan & Orchid-Petal Carapace Shading
 * ========================================================================== */

function shadeMantisBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v > 0.65 && ax <= 1) return PAL.leafVein;
  if (z <= -6 && v > 0.15 && ((z + 40) % 7 === 0 || (ax >= 5 && (z & 3) === 0))) {
    return n > 0.45 ? PAL.petalPink : PAL.petalBlush;
  }
  if (v < -0.3) return n > 0.45 ? PAL.mistCyan : PAL.mossMid;
  if (((ax + z) & 3) === 0) return PAL.leafVein;
  return n > 0.48 ? PAL.mossBright : PAL.mossMid;
}

function shadeMantisHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  if (z >= 31) {
    return ax <= 2 ? PAL.jadeEdge : PAL.mandibleDark;
  }
  if (y >= 61 && ax <= 3 && z >= 21 && z <= 28) {
    return PAL.petalPink;
  }
  if (y >= 60) return n > 0.45 ? PAL.mistPale : PAL.mistCyan;
  return n > 0.48 ? PAL.mossBright : PAL.mossMid;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c, mat);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 56, 18];
  const mouth = oralSculpt(MANTIS_SECTIONS, {
    hinge: jawHinge,
    lip: () => 57,
    tip: 36,
    baleen: false,
    skin: shadeMantisHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'arachnid', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: MANTIS_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MANTIS_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MANTIS_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? MANTIS_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust' ||
        clip === 'special';
      const isGlide = clip === 'fly_glide';
      const isStrike =
        clip === 'attack' ||
        clip === 'attack_claw_l' ||
        clip === 'attack_claw_r' ||
        clip === 'roar';

      // 4-segment leaf-mimic wing flutter & gliding spread
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly
          ? Math.sin(t * 7.6)
          : isGlide
            ? 0.08 * Math.sin(t * 2.0)
            : isStrike
              ? 0.35 * Math.sin(t * 9.0)
              : 0.03 * Math.sin(t * 2.2);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.54 * beat : isGlide ? 0.14 : -0.14 + 0.05 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.42 * Math.sin(t * 7.6 - 0.45) : -0.04);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.36 * Math.sin(t * 7.6 - 0.9) : -0.06);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.3 * Math.sin(t * 7.6 - 1.35) : -0.05);
        }
      }

      // Raptorial scythe forelimb ambush slash & praying-guard sway
      if (n.name === 'scythe_L' || n.name === 'scythe_R') {
        const isL = n.name === 'scythe_L';
        const phase = isL ? 0 : 0.7;
        n.rotation.x = isStrike
          ? -0.52 * Math.sin(t * 7.5 + phase)
          : -0.12 + 0.06 * Math.sin(t * 2.4 + phase);
        n.rotation.y = (isL ? 1 : -1) * (isStrike ? 0.22 * Math.sin(t * 7.5 + phase) : 0.05);
      }

      // Leaf-skirt abdomen gentle sway
      if (n.name === 'tail_0') {
        n.rotation.x += (isFly ? 0.08 : 0.05) * Math.sin(t * 2.6);
      }
    },
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_rigHandle = rigHandle.bone.bind(rigHandle);
  const _w12PrimaryMat = (b) => {
    return b.includes('wing') ? 'foliage' : 'scale';
  };
  const _w12PalMap = [
    [0xc9b46c, 'plaster', null],
    [0x7ef0c4, 'plaster', 'blade'],
    [0xdca0b4, 'foliage', 'wing'],
    [0xf0c6d4, 'foliage', 'wing'],
    [0xe6dfd0, 'foliage', 'wing'],
    [0x80b878, 'foliage', 'wing'],
    [0x361e26, 'skin_living', 'oral'],
    [0x784452, 'skin_living', 'oral'],
    [0x2e2420, 'skin_living', 'oral'],
    [0xb87080, 'skin_living', 'oral'],
    [0x264431, 'scale', null],
    [0x3b6a48, 'scale', null],
    [0x578f5c, 'scale', null],
    [0x6ba69d, 'scale', null],
    [0x99cbc2, 'scale', null],
    [0x339e7a, 'scale', null],
    [0x1e3228, 'scale', null],
    [0x1a2821, 'scale', null],
    [0x2f4d3b, 'scale', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const isWing = b.includes('wing');
    const isOral = b === 'head' || b === 'jaw';
    const isBlade = b.includes('scythe') || b.includes('claw') || b.includes('arm');
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = isWing ? 'foliage' : 'scale';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      if (e[2] === 'wing' && !isWing) continue;
      if (e[2] === 'oral' && !isOral) continue;
      if (e[2] === 'blade' && !isBlade) continue;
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
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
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
  // 1. AXIAL BODY: Mesothorax Pelvis, Upright Prothorax (`torso`) & Orchid-Skirt Abdomen (`tail_0`)
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -14, to: -2, pivot: -8, bend: 0.22 },
    { name: 'torso', parent: 'pelvis', from: -2, to: 18, pivot: -2, bend: 0.28 },
    { name: 'tail_0', parent: 'pelvis', from: -34, to: -14, pivot: -14, bend: 0.36 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(MANTIS_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 4 : 2);
    const [pivotCy] = MANTIS_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = MANTIS_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = MANTIS_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (isTail ? 10 : 5);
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
        loft(MANTIS_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeMantisBody(x, y, z, v, u, depth)
        );

        // Broad leaf-lobed orchid-petal abdominal skirt flanges on tail_0
        if (isTail) {
          for (let z = from; z <= to; z++) {
            const t = (-14 - z) / 20;
            const [cy, rx] = MANTIS_SECTIONS(z);
            const lobeW = Math.round(rx + 2 + Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) * 7);
            const ty = Math.round(cy);
            for (let x = -lobeW; x <= lobeW; x++) {
              const ax = Math.abs(x);
              if (ax < Math.floor(rx) - 1) continue;
              const isOuterEdge = ax >= lobeW - 1 || z <= -32;
              const isPetalRim = ax >= lobeW - 3 && (z & 2) === 0;
              const col = isOuterEdge
                ? PAL.petalBlush
                : isPetalRim
                  ? PAL.petalPink
                  : (ax + z) % 3 === 0
                    ? PAL.leafVein
                    : PAL.mossBright;
              point(x, ty, z, col);
              point(x, ty + 1, z, isOuterEdge ? PAL.petalPink : PAL.mossMid);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Triangular Compound-Eyed Mantis Head, Swept Antennae & Mandibles
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(MANTIS_SECTIONS, 18, -1, 0.34, 2);
  part(
    'head',
    'torso',
    [0, 56, 18],
    [evenLo(-15), evenLo(47), evenLo(Math.min(12, headPlug.from))],
    [15, 76, 40],
    ({ point, loft, rod, clear}) => {
      headPlug.draw(loft, PAL.mossDeep);
      loft(MANTIS_SECTIONS, 18, 36, (x, y, z, v, u, depth) => {
        if (z >= 25 && z <= 33 && Math.abs(x) <= 3) {
          const ax = Math.abs(x);
          const roofY = ax <= 1 ? 60 : ax === 2 ? 58 : 57;
          if (y < roofY) return null;
        }
        if (z >= jawHinge[2] && z <= 36) {
          const c = mouth.upper(x, y, z, v, u, depth);
          if (c == null) return null;
          if (c === mouth.meta.throat || c === PAL.throat || c === PAL.palate || c === PAL.gum) {
            return shadeMantisHead(x, y, z);
          }
          return c;
        }
        return shadeMantisHead(x, y, z);
      });

      // Option B recessed eye socket cavity + solid dark backing + 1-vox brow overhang
      for (const _es of [-1, 1]) {
        for (let _ey = 58; _ey <= 61; _ey++) {
          for (let _ez = 23; _ez <= 26; _ez++) {
            for (let _ex = 8; _ex <= 11; _ex++) clear(_es * _ex, _ey, _ez);
            point(_es * 7, _ey, _ez, 0x111014);
          }
          point(_es * 8, _ey, 22, 0x111014);
        }
        for (let _ex = 8; _ex <= 11; _ex++) {
          for (let _ez = 23; _ez <= 26; _ez++) {
            point(_es * _ex, 62, _ez, 0xd888a4, 'eyelid_skin');
            point(_es * _ex, 63, _ez, PAL.petalPink, 'eyelid_skin');
          }
        }
      }
      // Signature wide bulging triangular mantis compound eyes ('eye_cornea') & petal brow ('eyelid_skin')
      for (const s of [-1, 1]) {
        fillEllipsoid(point, s * 9.5, 59.5, 24.5, 3.0, 3.6, 3.2, (x, y, z) => {
          if (z >= 26 && Math.abs(x) >= 11 && y === 60) return PAL.eyeGlint;
          if (z >= 26 && Math.abs(x) >= 10 && y === 59) return PAL.eyeCore;
          return ((x + y + z) & 1) === 0 ? PAL.eyeFacet : PAL.mistPale;
        }, 'eye_cornea');
        for (let bz = 22; bz <= 26; bz++) {
          point(s * 8, 63, bz, PAL.petalPink, 'eyelid_skin');
          point(s * 9, 63, bz, PAL.petalPink, 'eyelid_skin');
        }
        rod(
          [
            [s * 3, 62.0, 26.0, 1.4],
            [s * 7.5, 68.5, 31.5, 1.0],
            [s * 12.5, 73.5, 36.5, 0.8],
          ],
          (x, y) => (y >= 70 ? PAL.petalBlush : PAL.mistPale)
        );
      }

      // Interior-only sealed throat bulkhead & centerline vaulted palate strictly inside head contour
      for (let z = 18; z <= 20; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 54; y <= 58; y++) point(x, y, z, mouth.meta.throat);
        }
      }
      for (let z = 25; z <= 33; z++) {
        for (let y = 50; y < 60; y++) clear(0, y, z);
        point(0, 60, z, PAL.palate);
        point(0, 61, z, shadeMantisHead(0, 61, z));
        for (const s of [-1, 1]) {
          for (let y = 50; y < 60; y++) clear(s, y, z);
          point(s, 60, z, shadeMantisHead(s, 60, z));
          for (let y = 50; y < 58; y++) clear(s * 2, y, z);
          for (let y = 58; y <= 60; y++) point(s * 2, y, z, shadeMantisHead(s * 2, y, z));
          for (let y = 50; y < 57; y++) clear(s * 3, y, z);
          for (let y = 57; y <= 60; y++) point(s * 3, y, z, shadeMantisHead(s * 3, y, z));
        }
      }
      for (let z = 34; z <= 35; z++) {
        point(0, 60, z, shadeMantisHead(0, 60, z));
      }
      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Lower Mandibular Palps (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(47), evenLo(12)],
    [9, 61, 38],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-3.2, 56, 19.5, 0.8], [3.2, 56, 19.5, 0.8]], PAL.mossDeep);
      loft(MANTIS_SECTIONS, jawHinge[2] + 1, 36, (x, y, z, v, u, depth) => {
        if (z >= 25 && z <= 33 && Math.abs(x) <= 3) {
          const ax = Math.abs(x);
          const troughY = ax <= 1 ? 53 : ax === 2 ? 55 : 56;
          if (y > troughY) return null;
          if (x === 0 && y === 53) return PAL.tongue;
          return shadeMantisHead(x, y, z);
        }
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        if (c === PAL.tongue || c === PAL.gum) return shadeMantisHead(x, y, z);
        return c;
      });
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. LEAF-MIMIC RAPTORIAL SCYTHE FORELIMBS (`scythe_L`, `scythe_R` on `torso`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx0 = s * 6;
    const sx1 = s * 13;
    const sx2 = s * 15;

    part(
      `scythe_${side}`,
      'torso',
      [sx0, 44, 10],
      [evenLo(Math.min(sx0, sx2) - 5), evenLo(12), evenLo(6)],
      [Math.max(sx0, sx2) + 5, 48, 42],
      ({ point, rod }) => {
        // Broad leaf-veined raptorial femur + serrated emerald-jade scythe blade
        rod(
          [
            [sx0, 44, 10, 3.0],
            [sx1, 36, 18, 2.8],
            [sx1, 30, 23, 2.5],
            [sx2, 23, 33, 2.0],
            [sx2 - s * 2, 16, 38, 1.3],
          ],
          (x, y, z) => (z >= 33 ? PAL.jadeEdge : z >= 23 ? PAL.jadeBlade : PAL.mossBright)
        );
        // Broad banana-leaf / orchid-blush femoral mimic lobe
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const fx = Math.round(sx0 + (sx1 - sx0) * t + s * Math.sin(t * Math.PI) * 3.5);
          const fy = Math.round(44 - 14 * t);
          const fz = Math.round(10 + 13 * t);
          for (let dy = -2; dy <= 2; dy++) {
            const col =
              dy === -2
                ? PAL.petalPink
                : dy === 2
                  ? PAL.leafVein
                  : (i & 2) === 0
                    ? PAL.mistCyan
                    : PAL.mossBright;
            point(fx, fy + dy, fz, col);
            point(fx + s, fy + dy, fz, dy <= -1 ? PAL.petalBlush : PAL.mossMid);
          }
        }
        // Razor serrated jade inner cutting edge
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const bx = Math.round(sx1 + (sx2 - sx1) * t - (t > 0.7 ? s * 2 * ((t - 0.7) / 0.3) : 0));
          const by = Math.round(30 - 14 * t);
          const bz = Math.round(23 + 15 * t);
          point(bx, by - 1, bz, PAL.jadeEdge);
          point(bx, by - 2, bz, (i & 1) === 0 ? PAL.spineGold : PAL.jadeEdge);
          point(bx, by + 1, bz, PAL.mossBright);
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. MANDATORY 4-SEGMENT FOLDED LEAF-MIMIC WINGS:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  //    Broad, cambered, 3-voxel-thick veined orchid-leaf wings with mimic eyespots.
  // --------------------------------------------------------------------------
  const drawLeafWingPlate = (point, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, zTrailStart, zTrailEnd, scallop, thick, withSpot) => {
    const xLo = Math.min(xStart, xEnd);
    const xHi = Math.max(xStart, xEnd);
    const spanX = Math.max(1, xHi - xLo);
    for (let x = xLo; x <= xHi; x++) {
      const t = Math.abs(x - xStart) / spanX;
      const yLead = yStart + (yEnd - yStart) * t;
      const zLead = Math.round(zLeadStart + (zLeadEnd - zLeadStart) * t);
      const sc = scallop ? Math.round(Math.sin(t * Math.PI) * scallop) : 0;
      const zTrail = Math.round(zTrailStart + (zTrailEnd - zTrailStart) * t) + sc;
      const chord = Math.max(2, zLead - zTrail);
      for (let z = zTrail; z <= zLead; z++) {
        const cf = (zLead - z) / chord;
        const veinPhase = Math.abs(((Math.round(Math.abs(x) * 1.15 - z * 0.65)) % 4 + 4) % 4);
        const isVein = veinPhase === 0 && cf > 0.1 && cf < 0.9;
        const arch = Math.sin(cf * Math.PI) * 1.9 - cf * 2.2;
        const yTop = Math.round(yLead + arch) + (isVein ? 1 : 0);
        let col = PAL.mossBright;
        if (withSpot) {
          const ds = Math.hypot((t - 0.54) * 2.4, (cf - 0.56) * 2.6);
          if (ds < 0.24) col = PAL.chitinDark;
          else if (ds < 0.42) col = PAL.spineGold;
          else if (ds < 0.58) col = PAL.petalPink;
        }
        if (col === PAL.mossBright) {
          if (cf > 0.84) col = PAL.petalBlush;
          else if (cf > 0.66) col = PAL.petalPink;
          else if (isVein) col = PAL.leafVein;
          else if (cf > 0.36) col = PAL.mistCyan;
          else if (cf < 0.16) col = PAL.mossDeep;
        }
        const under = cf > 0.72 ? PAL.petalPink : isVein ? PAL.mossMid : PAL.mossDeep;
        const layers = cf < 0.28 || isVein ? thick : Math.max(2, thick - 1);
        for (let dy = 0; dy < layers; dy++) {
          point(x, yTop - dy, z, dy === layers - 1 ? under : col);
        }
      }
    }
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 6;
    const x1 = s * 21;
    const x2 = s * 36;
    const x3 = s * 51;
    const x4 = s * 64;

    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 38, 2],
      [evenLo(Math.min(x0, x1) - 4), evenLo(30), evenLo(-18)],
      [Math.max(x0, x1) + 4, 44, 10],
      ({ point, rod }) => {
        rod(
          [
            [x0 - s * 2, 38, 2, 3.3],
            [x1 + s * 1, 39, 0, 2.9],
          ],
          PAL.mossDeep
        );
        drawLeafWingPlate(point, x0 - s * 2, x1 + s * 1, 38, 39, 5, 3, -12, -16, -2, 3, false);
      }
    );

    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 39, 0],
      [evenLo(Math.min(x1, x2) - 4), evenLo(31), evenLo(-26)],
      [Math.max(x1, x2) + 4, 45, 8],
      ({ point, rod }) => {
        rod(
          [
            [x1 - s * 2, 39, 0, 2.9],
            [x2 + s * 1, 40, -1, 2.5],
          ],
          PAL.mossMid
        );
        drawLeafWingPlate(point, x1 - s * 2, x2 + s * 1, 39, 40, 4, 2, -16, -22, -2, 3, true);
      }
    );

    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 40, -1],
      [evenLo(Math.min(x2, x3) - 4), evenLo(32), evenLo(-26)],
      [Math.max(x2, x3) + 4, 45, 6],
      ({ point, rod }) => {
        rod(
          [
            [x2 - s * 2, 40, -1, 2.4],
            [x3 + s * 1, 40, -3, 2.0],
          ],
          PAL.leafVein
        );
        drawLeafWingPlate(point, x2 - s * 2, x3 + s * 1, 40, 40, 2, 0, -22, -19, 2, 3, true);
      }
    );

    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 40, -3],
      [evenLo(Math.min(x3, x4) - 4), evenLo(33), evenLo(-22)],
      [Math.max(x3, x4) + 4, 45, 3],
      ({ point, rod }) => {
        rod(
          [
            [x3 - s * 2, 40, -3, 1.9],
            [x4, 40, -6, 1.1],
          ],
          PAL.mistPale
        );
        drawLeafWingPlate(point, x3 - s * 2, x4, 40, 40, 0, -4, -19, -10, -2, 2, false);
      }
    );
  }

  // --------------------------------------------------------------------------
  // 6. FOUR LEAF-FRINGED WALKING LEGS (`leg_mid_{L,R}_{upper,lower}`, `leg_rear_{L,R}_{upper,lower}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const legPairs = [
    { key: 'mid', zHip: -4, zKnee: 0, zFoot: 4, xKnee: 18, xFoot: 25 },
    { key: 'rear', zHip: -11, zKnee: -16, zFoot: -22, xKnee: 19, xFoot: 27 },
  ];

  for (const { key, zHip, zKnee, zFoot, xKnee, xFoot } of legPairs) {
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const x0 = s * 7;
      const xK = s * xKnee;
      const xF = s * xFoot;

      part(
        `leg_${key}_${side}_upper`,
        'pelvis',
        [x0, 26, zHip],
        [
          evenLo(Math.min(x0, xK) - 4),
          evenLo(16),
          evenLo(Math.min(zHip, zKnee) - 4),
        ],
        [
          Math.max(x0, xK) + 4,
          34,
          Math.max(zHip, zKnee) + 4,
        ],
        ({ point, rod }) => {
          rod(
            [
              [x0, 26, zHip, 2.8],
              [Math.round((x0 + xK) / 2), 29, Math.round((zHip + zKnee) / 2), 2.4],
              [xK, 22, zKnee, 2.3],
            ],
            (x, y) => (y >= 26 ? PAL.mossBright : PAL.mossMid)
          );
          for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
              if (Math.abs(dx) + Math.abs(dz) <= 3) {
                point(xK + dx, 24, zKnee + dz, Math.abs(dx) >= 2 ? PAL.petalPink : PAL.leafVein);
                point(xK + dx, 25, zKnee + dz, PAL.mossBright);
              }
            }
          }
        }
      );

      part(
        `leg_${key}_${side}_lower`,
        `leg_${key}_${side}_upper`,
        [xK, 22, zKnee],
        [
          evenLo(Math.min(xK, xF) - 5),
          0,
          evenLo(Math.min(zKnee, zFoot) - 5),
        ],
        [
          Math.max(xK, xF) + 5,
          26,
          Math.max(zKnee, zFoot) + 5,
        ],
        ({ point, rod }) => {
          rod(
            [
              [xK, 22, zKnee, 2.3],
              [Math.round((xK + xF) / 2), 11, Math.round((zKnee + zFoot) / 2), 1.9],
              [xF, 2, zFoot, 1.8],
            ],
            (x, y) => ((Math.round(y) & 2) === 0 ? PAL.mistCyan : PAL.mossDeep)
          );
          for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -3; dz <= 3; dz++) {
              if (Math.abs(dx) + Math.abs(dz) <= 4) {
                const isTip = Math.abs(dx) + Math.abs(dz) >= 3;
                const col = isTip ? PAL.chitinDark : PAL.mossMid;
                point(xF + dx, 0, zFoot + dz, col);
                point(xF + dx, 1, zFoot + dz, isTip ? PAL.jadeBlade : PAL.mossBright);
              }
            }
          }
        }
      );
    }
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const MOTION_PROFILE = MANTIS_MOTION_PROFILE;
export const MOTION_FIT = MANTIS_MOTION_FIT;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '雾林拟态螳',
  nameEn: 'Mistwood Leaf-Mimic Scythe Mantis',
  lore: '双臂扁宽如芭蕉阔叶的浓雾捕猎巨螳，静立藤蔓间几乎无法肉眼辨认，火把烈焰驱散雾气后可斩断其翠玉镰足。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'arachnid',
  sizeTier: 'large',
  ecosystemBiome: 'swamp_mistwood',
  polityId: 'neutral_mistfen_apothecary_coven',
  magicStoneTier: 'B',
  weaknessTag: 'fire',
  dietCategory: 'carnivore',
  trophicTier: 4,
  circadianHabit: 'crepuscular',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'swamp_mistwood',
    'mimic_mantis',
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
