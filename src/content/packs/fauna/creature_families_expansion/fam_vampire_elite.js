/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_vampire_elite.js
 * Session 5 Phase 4 (Wave P4F03 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_vampire_elite` (pack_fauna_creature_families_expansion).
 *
 * Vampire Crimson Lord Elite (吸血鬼绯红领主):
 * - Aristocratic Gothic vampire commander (`crypt` / `ruin` / `cliff` /
 *   `town_village`) sculpted with `VoxelV3RigKernel`, `AnatomyLoft`, and
 *   `JointConstraints`: ornate black-gold-crimson Gothic war robe with a
 *   towering flared bat-wing high collar, glowing dark-red blood-crystal chest
 *   brooch, gilded obsidian pauldrons, broad sweeping 3-segment floor-length
 *   shadow cloak (`tail_0` -> `tail_1` -> `tail_2`), pale moonlit aristocratic
 *   visage with glowing crimson pupils, pointed vampiric ears (`ear_L`,
 *   `ear_R`), subtle fangs, and a spired ivory-bone and gold crown headdress.
 * - Slender aristocratic bipedal limbs (`arm_{L,R}_{upper,lower}`,
 *   `leg_{L,R}_{upper,lower}`, `foot_{L,R}`) with strict `L = -X, R = +X`
 *   mirroring, gilded Gothic boots resting strictly flush at y = 0, detachable
 *   gear sockets (`hand.R`, `hand.L`, `back.high`, `head`), and `motionFit`
 *   (`preset: 'humanoid'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "humanoid",
  archetype: "agile_biped",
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
      eyelidHex: "#382a34",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#ff8466",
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
        -0.08,
        0.16,
        0.14
      ],
      "max": [
        -0.02,
        0.2,
        0.18
      ]
    },
    "center": [
      -0.05,
      0.18,
      0.16
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff8466",
    "eyelidHex": "#18131a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff8466",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04,
        0.16,
        0.14
      ],
      "max": [
        0.1,
        0.2,
        0.18
      ]
    },
    "center": [
      0.07,
      0.18,
      0.16
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff8466",
    "eyelidHex": "#18131a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff8466",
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


export const ASSET_ID = 'cfam_vampire_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['elite', 'crimson_lord', 'blood_archon']);
const FORMS = Object.freeze(['base', 'bone_diadem']);
const COATS = Object.freeze([null, 'crypt_violet', 'ashen_noble']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'vampire',
  rank: 'elite',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  for (const form of FORMS) {
    for (const regional of COATS) {
      const tuple = Object.freeze({
        familyId: 'vampire',
        rank,
        specialty: null,
        form,
        regional,
      });
      ALL_COVERED_LOOKS.push(tuple);
      if (!(rank === 'elite' && form === 'base' && regional === null)) {
        EXPLICIT_LOOKS.push(tuple);
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'vampire',
  speciesId: 'vampire',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'vampire',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

// Strictly whitelisted from CreatureActions.actionNames
export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.85,
  nightGlow: 0.55,
  moodTint: 'blood_crimson',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.14, 0.14]),
      max: Object.freeze([-0.02, 0.24, 0.2]),
    }),
    center: Object.freeze([-0.05, 0.18, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xdc2626,
    eyelidHex: 0x18131a,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.04, 0.14, 0.14]),
      max: Object.freeze([0.1, 0.24, 0.2]),
    }),
    center: Object.freeze([0.07, 0.18, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xdc2626,
    eyelidHex: 0x18131a,
    nocturnal: true,
  }),
]);
export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'guard',
  strideHz: 1.54,
  sway: 0.048,
  lateral: 0.018,
  counter: 0.086,
  tailLag: 0.62,
  crestLag: 0.18,
  breathHz: 0.36,
  breath: 0,
  curiosity: 0.18,
  windup: 0.36,
  strike: 0.17,
  recovery: 0.44,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Gilded Gothic boot pivot sits at y = 6 voxels (0.12m); sole rests strictly flush at y = 0.
// Head pivot sits at [0, 91, 3]; pale aristocratic face front sits at [0, 95, 13] -> local [0, 4, 10] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 4 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Paint shaders (ALWAYS invoked immediately with (x, y, z) to produce integer hex colors)
const robeObsidianPaint = paint('silk', 0x18131a);
const robeShadowPaint = paint('silk', 0x241a26);
const robeCryptPaint = paint('silk', 0x2b1830);
const crimsonVelvetPaint = paint('silk', 0x7c1424);
const crimsonDeepPaint = paint('silk', 0x520d19);
const goldFiligreePaint = paint('metal', 0xd4a438);
const goldAntiquePaint = paint('metal', 0x9e7322);
const paleSkinPaint = paint('plaster', 0xdcd5d2);
const paleShadePaint = paint('plaster', 0xbdb3b0);
const boneCrownPaint = paint('plaster', 0xe8dfd0);
const hairSilverBlackPaint = paint('fur', 0x25222c);

const PAL = Object.freeze({
  // Glowing crimson pupils & blood-crystal chest brooch
  bloodCore: 0xff8fa3,
  bloodGlow: 0xff1e42,
  bloodGem: 0xb80f2e,
  // Ivory fangs, pale claws & dark boot leather
  fangWhite: 0xffffff,
  bootBlack: 0x141116,
  hairHighlight: 0x5b5568,
  lipDark: 0x6b1d2b,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'vampire', rank, specialty: null, form, regional };
}

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function makeGothicShaders(look) {
  const isCrypt = look.regional === 'crypt_violet';
  const isAshen = look.regional === 'ashen_noble';

  const shadeRobe = (x, y, z, ny = 0, nx = 0) => {
    const n = hash3(x, y, z);
    // Ornate central crimson vest & vertical gold filigree stripes on front chest (z > 4)
    if (z >= 4 && Math.abs(x) <= 7 && y >= 50 && y <= 84) {
      if (Math.abs(x) === 7 || Math.abs(x) === 6) {
        return (y % 3 === 0) ? goldFiligreePaint(x, y, z) : goldAntiquePaint(x, y, z);
      }
      if (Math.abs(x) <= 5) {
        if ((Math.abs(x) + y) % 6 === 0 && y > 54) return goldFiligreePaint(x, y, z);
        return n > 0.45 ? crimsonVelvetPaint(x, y, z) : crimsonDeepPaint(x, y, z);
      }
    }
    if (isCrypt && Math.abs(nx) > 0.35) {
      return n > 0.5 ? robeCryptPaint(x, y, z) : robeObsidianPaint(x, y, z);
    }
    return n > 0.5 ? robeShadowPaint(x, y, z) : robeObsidianPaint(x, y, z);
  };

  const shadeSkin = (x, y, z) => {
    const n = hash3(x, y, z);
    if (isAshen) return n > 0.5 ? paleShadePaint(x, y, z) : paleSkinPaint(x, y, z);
    return n > 0.55 ? paleSkinPaint(x, y, z) : paleShadePaint(x, y, z);
  };

  const shadeCloak = (x, y, z, ny = 0) => {
    const n = hash3(x, y, z);
    // Gold-embroidered hem near bottom of cloak (y <= 11)
    if (y <= 11 && y >= 8) {
      return (x + y) % 2 === 0 ? goldFiligreePaint(x, y, z) : goldAntiquePaint(x, y, z);
    }
    // Crimson inner velvet lining visible on anterior side of cloak
    if (ny > 0.35) {
      return n > 0.5 ? crimsonVelvetPaint(x, y, z) : crimsonDeepPaint(x, y, z);
    }
    if (isCrypt) return n > 0.5 ? robeCryptPaint(x, y, z) : robeObsidianPaint(x, y, z);
    return n > 0.5 ? robeObsidianPaint(x, y, z) : robeShadowPaint(x, y, z);
  };

  return { shadeRobe, shadeSkin, shadeCloak };
}

// Slender aristocratic neck rising from high Gothic collar (z = -4..7)
const NECK_PROFILE = axialProfile([
  [-4, 83.0, 4.8, 4.8],
  [0, 86.0, 4.4, 4.4],
  [3, 89.5, 4.2, 4.2],
  [7, 92.5, 4.0, 4.0],
]);

// Broad sweeping 3-segment floor-length Gothic shadow cloak (`tail_0` -> `tail_1` -> `tail_2`)
const CLOAK_PROFILE = axialProfile([
  [-24, 9.0, 14.2, 2.2],
  [-20, 20.0, 13.4, 2.2],
  [-16, 32.0, 12.2, 2.4],
  [-12, 44.0, 11.0, 2.6],
  [-8, 52.0, 10.2, 2.8],
  [-4, 54.0, 9.6, 3.0],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.16, 0.2], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.22 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.24, 0.36], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.32 }),
    head: jointLimits('head', false, { rx: [-0.24, 0.36], ry: [-0.4, 0.4], rz: [-0.18, 0.18], bend: 0.34 }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.16, 0.16], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.16, 0.16], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    // Sweeping floor-length shadow cloak panels
    tail_0: jointLimits('tail_0', false, { rx: [-0.16, 0.14], ry: [-0.2, 0.2], rz: [-0.12, 0.12], bend: 0.2 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.16, 0.14], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.24 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.18, 0.14], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.28 }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.66, 0.66], ry: [-0.32, 0.32], rz: [-0.28, 0.28], bend: 0.5 }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.7, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.48 }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.66, 0.66], ry: [-0.32, 0.32], rz: [-0.28, 0.28], bend: 0.5 }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.7, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.48 }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.56, 0.6], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.46 }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.7], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.46 }),
    foot_L: jointLimits('foot_L', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.34 }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.56, 0.6], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.46 }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.7], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.46 }),
    foot_R: jointLimits('foot_R', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.34 }),
  };
}

function buildVampireEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const look = normalizeLook(ctx.look);
  const rigCtx = { ...ctx, lodLevel };
  const { shadeRobe, shadeSkin, shadeCloak } = makeGothicShaders(look);
  const isCrimsonLord = look.rank === 'crimson_lord';
  const isBloodArchon = look.rank === 'blood_archon';
  const isBoneDiadem = look.form === 'bone_diadem';

  const neck0Plug = loftSocketPlug(NECK_PROFILE, 0, -1, 0.32, 3);
  const tail0Plug = loftSocketPlug(CLOAK_PROFILE, -9, 1, 0.34, 2);
  const tail1Plug = loftSocketPlug(CLOAK_PROFILE, -15, 1, 0.36, 2);
  const tail2Plug = loftSocketPlug(CLOAK_PROFILE, -20, 1, 0.38, 2);

  const model = rig(id, VOXEL_SIZE, 'biped', rigCtx, {
    limits: buildJointLimits(),
    motionFit,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const rawPart = sculptor(model);
  const partMat = (name, parent, pivot, lo, hi, drawFn, defaultMat = 'silk') => {
    rawPart(name, parent, pivot, lo, hi, (raw) => {
      const point = (x, y, z, col, mat = defaultMat) => raw.point(x, y, z, col, mat);
      const rod = (nodes, col, mat = defaultMat) => raw.rod(nodes, col, mat);
      const loft = (profile, start, end, shade, opts = {}) => {
        const mat = opts.mat ?? defaultMat;
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) raw.point(x, y, z, color, mat);
            }
          }
        }
      };
      drawFn({ point, rod, loft });
    });
  };
  const part = partMat;

  // 1. PELVIS (tailored obsidian-gold sash waist & split Gothic crimson-lined robe skirts, y = 30..54)
  part('pelvis', 'root', [0, 46, 0], [-14, 29, -11], [14, 56, 11], (draw) => {
    for (let y = 40; y <= 54; y++) {
      const t = (y - 40) / 14;
      const rx = 10.6 + 1.4 * Math.sin(t * Math.PI);
      const rz = 8.0 + 1.2 * Math.sin(t * Math.PI);
      for (let x = -12; x <= 12; x++) {
        for (let z = -9; z <= 9; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d <= 1.0) {
            const isSash = y >= 50 && y <= 53 && d > 0.7;
            const col = isSash
              ? Math.abs(x) <= 2 && z > 5
                ? PAL.bloodGlow
                : goldFiligreePaint(x, y, z)
              : shadeRobe(x, y, z, 0, x / rx);
            draw.point(x, y, z, col);
          }
        }
      }
    }
    // Split ornate Gothic war-coat skirts flanking the thighs (y = 30..44)
    for (let y = 30; y <= 44; y++) {
      for (const s of [-1, 1]) {
        for (let z = -7; z <= 6; z++) {
          const xOuter = s * (10 + Math.round((44 - y) * 0.14));
          const isTrim = y <= 31 || z === 6 || z === -7;
          draw.point(xOuter, y, z, isTrim ? goldFiligreePaint(xOuter, y, z) : robeObsidianPaint(xOuter, y, z));
          draw.point(xOuter - s, y, z, crimsonVelvetPaint(xOuter - s, y, z));
        }
      }
      // Central crimson-and-gold tabard banner hanging in front (x = -3..3)
      for (let x = -3; x <= 3; x++) {
        const isEdge = Math.abs(x) === 3 || y === 30;
        draw.point(x, y, 8, isEdge ? goldFiligreePaint(x, y, 8) : crimsonVelvetPaint(x, y, 8));
      }
    }
  });

  // 2. TORSO (ornate Gothic black-gold-crimson war robe, rank-distinct high collar & blood-crystal reliquary)
  part('torso', 'pelvis', [0, 54, 0], [-21, 50, -17], [21, 114, 14], (draw) => {
    for (let y = 52; y <= 85; y++) {
      const t = (y - 52) / 33;
      const rx = 10.2 + 5.6 * Math.pow(t, 0.72) * (1 - 0.14 * Math.max(0, t - 0.82) * 5);
      const rz = 8.0 + 2.6 * Math.sin(t * Math.PI * 0.85);
      for (let x = -16; x <= 16; x++) {
        for (let z = -11; z <= 11; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d <= 1.0) {
            const ny = (y - 68) / 17;
            const nx = x / Math.max(1, rx);
            draw.point(x, y, z, shadeRobe(x, y, z, ny, nx));
          }
        }
      }
    }

    const trimMat = isBloodArchon || isCrimsonLord ? 'gold' : 'silk';
    const broochSpan = isBloodArchon ? 4 : 3;
    for (let x = -broochSpan; x <= broochSpan; x++) {
      for (let y = 73; y <= 82; y++) {
        const md = Math.abs(x) + Math.abs(y - 77.5);
        if (md <= (isBloodArchon ? 4.6 : 3.6)) {
          const isFrame = md >= (isBloodArchon ? 3.2 : 2.5);
          const isCore = Math.abs(x) <= 1 && (y === 77 || y === 78);
          const col = isFrame ? goldFiligreePaint(x, y, 10) : isCore ? PAL.bloodCore : PAL.bloodGlow;
          const mat = isFrame ? trimMat : 'emissive_rune';
          draw.point(x, y, 10, col, mat);
          if (!isFrame) draw.point(x, y, 11, isCore ? PAL.bloodGlow : PAL.bloodGem, 'emissive_rune');
          if (isBloodArchon && isCore) draw.point(x, y, 12, PAL.bloodCore, 'emissive_rune');
        }
      }
    }

    // Towering flared Gothic bat-wing high collar framing the vampire lord's head
    const collarTop = isBloodArchon ? 110 : isCrimsonLord ? 107 : 104;
    for (let y = 82; y <= collarTop; y++) {
      const t = (y - 82) / (collarTop - 82);
      const halfSpan = Math.round(9 + t * (isBloodArchon ? 11 : isCrimsonLord ? 9.5 : 8));
      for (let x = -halfSpan; x <= halfSpan; x++) {
        const ax = Math.abs(x);
        const wingNotch = Math.round(Math.sin((ax / Math.max(1, halfSpan)) * Math.PI) * 3.0);
        if (y > collarTop - 3 + wingNotch && ax < halfSpan - 2) continue;
        const zCurve = Math.round(-10 - t * 3.5 + (ax * ax) / (halfSpan * halfSpan + 1) * 5.5);
        const isEdge = ax >= halfSpan - 1 || y >= collarTop - 3 + wingNotch;
        const colOut = isEdge ? goldFiligreePaint(x, y, zCurve) : robeObsidianPaint(x, y, zCurve);
        const colIn = isEdge ? goldFiligreePaint(x, y, zCurve + 1) : crimsonVelvetPaint(x, y, zCurve + 1);
        draw.point(x, y, zCurve, colOut, isEdge ? trimMat : 'silk');
        draw.point(x, y, zCurve + 1, colIn, isEdge ? trimMat : 'silk');
        draw.point(x, y, zCurve - 1, robeObsidianPaint(x, y, zCurve - 1), 'silk');
      }
    }

    if (isCrimsonLord) {
      // Crimson Lord flanking ruby-medallion chest baldric & twin gilded shoulder-mantle wings
      for (const s of [-1, 1]) {
        draw.point(s * 6, 75, 11, PAL.bloodGlow, 'emissive_rune');
        draw.point(s * 6, 76, 11, PAL.bloodCore, 'emissive_rune');
        draw.rod([[s * 12, 85, -8, 1.6], [s * 17, 94, -10, 1.2]], (x, y, z) => goldFiligreePaint(x, y, z), 'gold');
      }
    } else if (isBloodArchon) {
      // Blood Archon: glowing crimson blood-crystal shards mounted flush along the sovereign collar rim!
      for (const [bx, by, bz] of [[-17, 96, -10], [17, 96, -10], [-15, 106, -11], [15, 106, -11], [0, 108, -13]]) {
        for (let dy = -2; dy <= 2; dy++) {
          const r = 2 - Math.abs(dy);
          for (let dx = -r; dx <= r; dx++) {
            draw.point(bx + dx, by + dy, bz, Math.abs(dx) === 0 && dy === 0 ? PAL.bloodCore : PAL.bloodGlow, 'emissive_rune');
          }
        }
      }
      // Sculpted gilded Gothic rib struts supporting the towering Blood Archon collar
      for (const s of [-1, 1]) {
        draw.rod([[s * 10, 84, -10, 1.5], [s * 18, 102, -13, 1.1]], (x, y, z) => goldFiligreePaint(x, y, z), 'gold');
      }
    }
  }, 'silk');

  // 3. NECK_0 (slender aristocratic pale neck rising from crimson cravat, z = 0..6)
  part('neck_0', 'torso', [0, 85, 1], [-7, 80, neck0Plug.from - 2], [7, 96, 9], (draw) => {
    neck0Plug.draw(draw.loft, () => crimsonDeepPaint(0, 85, 1));
    draw.loft(NECK_PROFILE, 0, 6, shadeSkin);
  }, 'skin_living');

  // 4. HEAD (pale moonlit aristocratic vampire face, glowing crimson pupils ['eye_cornea'/'eyelid_skin'], fangs & crown)
  const headMat = (name, parent, pivot, lo, hi, fn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const [a, b, c] = lo;
    model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const point = (x, y, z, col, mat = 'skin_living') => {
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        const color = typeof col === 'function' ? col(Math.round(x), Math.round(y), Math.round(z)) : col;
        if (color) g.set(ix, iy, iz, color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
      };
      const rod = (pts, colFn, mat = 'skin_living') => {
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0, z0, r0] = pts[i];
          const [x1, y1, z1, r1] = pts[i + 1];
          const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
          for (let k = 0; k <= steps; k++) {
            const t = k / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            const ri = Math.ceil(r);
            for (let dx = -ri; dx <= ri; dx++) {
              for (let dy = -ri; dy <= ri; dy++) {
                for (let dz = -ri; dz <= ri; dz++) {
                  if (dx * dx + dy * dy + dz * dz <= r * r + 0.25) {
                    point(cx + dx, cy + dy, cz + dz, colFn, mat);
                  }
                }
              }
            }
          }
        }
      };
      fn({ point, clear, rod });
    });
  };

  headMat('head', 'neck_0', [0, 91, 3], [-12, 88, -8], [12, 121, 16], (draw) => {
    for (let y = 89; y <= 106; y++) {
      const ty = (y - 89) / 17;
      const rx = (5.4 + 1.8 * Math.sin(ty * Math.PI)) * (y < 93 ? 0.78 + (y - 89) * 0.06 : 1.0);
      const rz = 6.2 + 1.2 * Math.sin(ty * Math.PI);
      for (let x = -8; x <= 8; x++) {
        for (let z = -5; z <= 12; z++) {
          const dz = z - 3.5;
          const d = (x * x) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d <= 1.0) {
            const isHair = y >= 103 || z <= 2 || (y >= 99 && Math.abs(x) >= 5 && z <= 6);
            const col = isHair
              ? (x + y) % 4 === 0
                ? PAL.hairHighlight
                : hairSilverBlackPaint(x, y, z)
              : shadeSkin(x, y, z);
            draw.point(x, y, z, col, isHair ? 'fur' : 'skin_living');
          }
        }
      }
    }
    draw.rod(
      [
        [0, 102.0, -3.0, 5.2],
        [0, 96.0, -5.0, 4.6],
        [0, 91.0, -5.5, 3.6],
      ],
      (x, y, z) => ((x + y) % 3 === 0 ? PAL.hairHighlight : hairSilverBlackPaint(x, y, z)),
      'fur',
    );
    draw.point(0, 97, 11, paleSkinPaint(0, 97, 11));
    draw.point(0, 96, 12, paleSkinPaint(0, 96, 12));
    for (let x = -2; x <= 2; x++) {
      draw.point(x, 93, 11, PAL.lipDark);
    }
    draw.point(-2, 92, 11, PAL.fangWhite);
    draw.point(2, 92, 11, PAL.fangWhite);

    for (const s of [-1, 1]) {
      const ex = s * 3;
      const x0 = Math.min(ex - 1, ex + 1);
      const x1 = Math.max(ex - 1, ex + 1);
      for (let x = x0; x <= x1; x++) {
        for (let y = 98; y <= 102; y++) {
          for (let z = 9; z <= 12; z++) draw.clear(x, y, z);
        }
      }
      for (let x = x0; x <= x1; x++) {
        for (let y = 98; y <= 101; y++) draw.point(x, y, 9, PAL.bootBlack, 'eyelid_skin');
      }
      for (let x = x0; x <= x1; x++) {
        for (let y = 99; y <= 100; y++) {
          for (let z = 10; z <= 11; z++) {
            const col = (z === 11 && x === ex) ? PAL.bloodCore : (z === 11 ? PAL.bloodGlow : PAL.bloodGem);
            draw.point(x, y, z, col, 'eye_cornea');
          }
        }
      }
      for (let x = x0; x <= x1; x++) {
        for (let z = 10; z <= 11; z++) draw.point(x, 98, z, paleShadePaint(x, 98, z), 'eyelid_skin');
        for (let y = 101; y <= 102; y++) {
          for (let z = 10; z <= 12; z++) draw.point(x, y, z, PAL.bootBlack, 'eyelid_skin');
        }
      }
    }

    // Spired Gothic ivory-bone & gold crown headdress atop the brow
    const crownGoldMat = isBloodArchon || isCrimsonLord ? 'gold' : 'ashlar';
    const crownGemMat = isBloodArchon || isCrimsonLord || isBoneDiadem ? 'emissive_rune' : 'ashlar';
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 7.2);
      const cz = Math.round(3.5 + Math.sin(ang) * 7.2);
      draw.point(cx, 105, cz, goldFiligreePaint(cx, 105, cz), crownGoldMat);
      draw.point(cx, 106, cz, boneCrownPaint(cx, 106, cz), 'ashlar');
    }
    const spireAngles = [
      [0, isBloodArchon ? 119 : isCrimsonLord ? 117 : 115, 10, true],
      [-5, isBloodArchon ? 116 : 113, 8, isBloodArchon],
      [5, isBloodArchon ? 116 : 113, 8, isBloodArchon],
      [-7, isBloodArchon ? 114 : 111, 3, false],
      [7, isBloodArchon ? 114 : 111, 3, false],
    ];
    if (isBloodArchon) {
      spireAngles.push([-4, 114, -3, false], [4, 114, -3, false]);
    }
    for (const [sx, syTop, sz, hasGem] of spireAngles) {
      const top = isBoneDiadem ? syTop + 1 : syTop;
      for (let y = 106; y <= top; y++) {
        const isGem = hasGem && (y === 108 || y === 109);
        const col = isGem ? PAL.bloodGlow : y === top ? goldFiligreePaint(sx, y, sz) : boneCrownPaint(sx, y, sz);
        draw.point(sx, y, sz, col, isGem ? crownGemMat : y === top ? crownGoldMat : 'ashlar');
        if (y <= 109) {
          draw.point(sx + (sx < 0 ? 1 : sx > 0 ? -1 : 0), y, sz, boneCrownPaint(sx, y, sz), 'ashlar');
        }
      }
    }
    if (isBoneDiadem) {
      // Sculpted carved bone crescent forehead diadem & curved temple bone-horns (distinct on all 3 ranks!)
      for (const s of [-1, 1]) {
        draw.rod(
          [[s * 6, 106, 9, 1.1], [s * 10, 111, 7, 0.9], [s * 11, 116, 4, 0.7]],
          (x, y, z) => boneCrownPaint(x, y, z),
          'ashlar',
        );
      }
      for (let x = -4; x <= 4; x++) {
        draw.point(x, 104, 11, boneCrownPaint(x, 104, 11), 'ashlar');
      }
      draw.point(0, 105, 12, PAL.bloodGlow, 'emissive_rune');
    }
  });

  // 5-6. POINTED ARISTOCRATIC VAMPIRIC EARS (`ear_L`, `ear_R`)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -13 : 5;
    const xHi = s < 0 ? -5 : 13;
    part(`ear_${side}`, 'head', [s * 6, 98, 3], [xLo, 95, -2], [xHi, 104, 6], (draw) => {
      draw.rod(
        [
          [s * 6.0, 98.0, 3.0, 1.4],
          [s * 9.0, 99.8, 1.0, 1.1],
          [s * 11.8, 101.6, -0.8, 0.7],
        ],
        shadeSkin,
      );
    }, 'skin_living');
  }

  // 7-9. BROAD SWEEPING FLOOR-LENGTH SHADOW CLOAK (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 50, -9], [-14, 34, -17], [14, 57, Math.max(-2, tail0Plug.to + 2)], (draw) => {
    tail0Plug.draw(draw.loft, () => robeObsidianPaint(0, 50, -9));
    // Solid horizontal proximal socket core buried strictly inside pelvis (y = 48..52, z = -9..-4)
    // Guarantees >= 2.5 LOD1 supercells of lateral overlap across all 8 extreme joint-limit angles!
    for (let z = -9; z <= -4; z++) {
      for (let x = -9; x <= 9; x++) {
        if (z >= -7 && (x * x) / (10.6 * 10.6) + (z * z) / (8.4 * 8.4) > 0.94) continue;
        for (let y = 48; y <= 52; y++) {
          draw.point(x, y, z, robeObsidianPaint(x, y, z));
        }
      }
    }
    draw.loft(CLOAK_PROFILE, -15, -9, shadeCloak);
  }, 'silk');

  part('tail_1', 'tail_0', [0, 34, -15], [-15, 19, -22], [15, 39, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => robeObsidianPaint(0, 34, -15));
    draw.loft(CLOAK_PROFILE, -20, -15, shadeCloak);
  }, 'silk');

  part('tail_2', 'tail_1', [0, 19, -20], [-16, 5, -26], [16, 24, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => robeObsidianPaint(0, 19, -20));
    draw.loft(CLOAK_PROFILE, -24, -20, shadeCloak);
  }, 'silk');

  // 10-19. PAIRED GILDED PAULDRON ARMS, CLAWED HANDS & GOTHIC BOOTS FLUSH AT y = 0 (strict L = -X, R = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xArmLo = s < 0 ? -28 : 11;
    const xArmHi = s < 0 ? -11 : 28;

    // Slender armored upper arm crowned by sweeping gilded Gothic pauldron (y = 54..89)
    part(`arm_${side}_upper`, 'torso', [s * 16, 79, 1], [xArmLo, 52, -9], [xArmHi, 90, 10], (draw) => {
      draw.rod(
        [
          [s * 16, 79.0, 1.0, 4.8],
          [s * 19, 69.0, 1.5, 4.2],
          [s * 20, 59.0, 2.0, 3.8],
        ],
        (x, y, z) => robeObsidianPaint(x, y, z),
      );
      // Ornate winged gilded-gold & obsidian shoulder pauldron
      draw.rod(
        [
          [s * 18, 81.0, 1.0, 5.8],
          [s * 22, 79.5, 1.0, 5.2],
        ],
        (x, y, z) => (y >= 83 || Math.abs(x) >= 24 ? goldFiligreePaint(x, y, z) : robeShadowPaint(x, y, z)),
      );
      // Sweeping gilded wing-fin rising from outer pauldron crest (extended sovereign blades on blood_archon/crimson_lord)
      draw.rod(
        [
          [s * 22.0, 82.0, 0.5, 1.4],
          [s * 26.0, isBloodArchon ? 91.5 : isCrimsonLord ? 89.5 : 87.5, -1.5, 1.0],
        ],
        (x, y, z) => goldFiligreePaint(x, y, z),
      );
    });

    // Lower velvet sleeve with gold-embroidered cuff & pale clawed noble hand (y = 36..63; hand.L / hand.R clear)
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 20, 59, 2], [xArmLo, 35, -6], [xArmHi, 64, 14], (draw) => {
      draw.rod(
        [
          [s * 20, 59.5, 2.0, 3.8],
          [s * 21, 50.5, 4.5, 3.8],
          [s * 21, 43.0, 7.0, 3.4],
        ],
        (x, y, z) => (y >= 44 && y <= 46 ? goldFiligreePaint(x, y, z) : y <= 43 ? crimsonDeepPaint(x, y, z) : robeObsidianPaint(x, y, z)),
      );
      // Pale vampiric hand with slender sharp claws (socket center open for detachable weapons)
      draw.rod(
        [
          [s * 21, 42.0, 7.5, 2.8],
          [s * 21, 39.0, 9.0, 2.5],
        ],
        shadeSkin,
      );
      for (const fz of [6, 8, 10]) {
        draw.rod(
          [
            [s * 21, 38.5, fz, 0.9],
            [s * 20, 36.0, fz + 1.4, 0.7],
          ],
          () => PAL.bootBlack,
        );
      }
    });

    // Legs (strict L = -X, R = +X)
    const xHip = s * 7;
    const xKnee = s * 8;
    const xFoot = s * 8;
    const xLegLo = Math.min(xHip, xFoot) - 6;
    const xLegHi = Math.max(xHip, xFoot) + 6;

    // Tailored dark-velvet upper thigh (y = 23..47)
    part(`leg_${side}_upper`, 'pelvis', [xHip, 44, 0], [xLegLo, 21, -8], [xLegHi, 49, 9], (draw) => {
      draw.rod(
        [
          [xHip, 45.0, 0.0, 4.8],
          [xKnee, 35.0, 1.0, 4.4],
          [xKnee, 25.0, 1.5, 3.8],
        ],
        (x, y, z) => robeShadowPaint(x, y, z),
      );
    }, 'fabric');

    // Tall black leather Gothic boot shaft with gilded knee-plate & trim (y = 5..27)
    part(`leg_${side}_lower`, `leg_${side}_upper`, [xKnee, 25, 1], [xLegLo, 4, -8], [xLegHi, 29, 9], (draw) => {
      draw.rod(
        [
          [xKnee, 26.0, 1.5, 3.9],
          [xFoot, 16.0, 0.0, 3.4],
          [xFoot, 6.5, 0.0, 3.2],
        ],
        (x, y, z) => (y >= 22 && z >= 3 ? goldFiligreePaint(x, y, z) : PAL.bootBlack),
      );
      // Gilded front boot greave ridge
      for (let y = 9; y <= 23; y++) {
        draw.point(xFoot, y, 4, goldFiligreePaint(xFoot, y, 4));
      }
    }, 'fur');

    // Pointed gilded Gothic noble boot resting strictly flush at y = 0 (y = 0..7)
    part(`foot_${side}`, `leg_${side}_lower`, [xFoot, 6, 0], [xLegLo, 0, -7], [xLegHi, 9, 13], (draw) => {
      for (let y = 0; y <= 6; y++) {
        const rx = y <= 2 ? 3.6 : 3.2;
        const rz = y <= 2 ? 4.6 : 3.6;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 6; dz++) {
            if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
              draw.point(xFoot + dx, y, dz, PAL.bootBlack);
            }
          }
        }
      }
      // Pointed armored Gothic boot toe cap flush at y = 0
      for (let y = 0; y <= 3; y++) {
        const w = Math.max(1, 3 - y);
        for (let dx = -w; dx <= w; dx++) {
          for (let dz = 5; dz <= 10 - y; dz++) {
            const isTrim = dz === 10 - y || Math.abs(dx) === w;
            draw.point(xFoot + dx, y, dz, isTrim && y > 0 ? goldFiligreePaint(xFoot + dx, y, dz) : PAL.bootBlack);
          }
        }
      }
    }, 'fur');
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelStats = handle.stats;
    handle.object3D.userData.familyLook = look;
  }

  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildVampireEliteRig(ASSET_ID, ctx);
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

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildVampireEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.56, y: 0, z: -0.56 }),
  max: Object.freeze({ x: 0.56, y: 2.34, z: 0.34 }),
});

function makeRigidSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix: Object.freeze([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      x, y, z, 1,
    ]),
    inheritScale: false,
  });
}

const CREATURE_SOCKETS = Object.freeze([
  makeRigidSocket('hand.R', 'arm_R_lower', 0.02, -0.4, 0.14),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.02, -0.4, 0.14),
  makeRigidSocket('back.high', 'torso', 0, 0.44, -0.24),
  makeRigidSocket('head', 'head', 0, 0.34, 0.0),
]);

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const VAMPIRE_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '吸血鬼绯红领主',
  nameEn: 'Vampire Crimson Lord Elite',
  lore: '统御地穴古墓、废墟崖堡与暗夜村镇的高阶血族领主，身着华丽哥特式黑金红纹战袍与高耸蝠翼领口，胸佩暗红血晶胸针与鎏金护肩，身后垂曳宽大暗影大氅，冠戴骨冠并燃着发光绯红瞳孔。',
  tags: ['creature', 'fauna', 'vampire', 'biped', 'elite', 'crypt', 'ruin', 'cliff', 'town_village'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 10,
    maxHp: 132,
    ac: 17,
    speed: 10.2,
    abilities: { STR: 16, DEX: 18, CON: 16, INT: 16, WIS: 15, CHA: 20 },
    actions: ['attack_claw_r', 'attack_bite', 'special', 'roar'],
    xpReward: 700,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildVampireEliteRig(ASSET_ID, {
      lodLevel: 0,
      look: ALL_COVERED_LOOKS[idx],
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '吸血鬼绯红领主',
  nameEn: 'Vampire Crimson Lord Elite',
  lore: '统御地穴古墓、废墟崖堡与暗夜村镇的高阶血族领主，身着华丽哥特式黑金红纹战袍与高耸蝠翼领口，胸佩暗红血晶胸针与鎏金护肩，身后垂曳宽大暗影大氅，冠戴骨冠并燃着发光绯红瞳孔。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'vampire', 'biped', 'elite', 'crimson_lord', 'crypt', 'ruin', 'cliff', 'town_village']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 142,
    maxPrimitives: 180,
    maxDrawCalls: 24,
    declaredDrawCalls: 23,
    sharedMaterialKeys: Object.freeze(['silk', 'skin_living', 'fur', 'fabric', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'vampire',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit,
  polymorphicInstance: VAMPIRE_ELITE_ARCHETYPE,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
