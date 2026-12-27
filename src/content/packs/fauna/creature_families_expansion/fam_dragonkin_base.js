/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_dragonkin_base.js
 * Session 5 Phase 4 (Wave P4F01 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_dragonkin_base` (pack_fauna_creature_families_expansion).
 *
 * Sculpted Dragonkin Scalewarden (`龙人基础阶`):
 * - High-tier sub-draconic biped clad in hard crimson-russet and charcoal-obsidian
 *   horned scales over segmented antique-bronze ventral belly plates, distinct
 *   from player dragonborn and lowland lizardfolk.
 * - Elongated regal dragon snout with `oralSculpt` vaulted palate, fangs, and
 *   crimson tongue (`oral: mouth.meta`), amber slit eyes, and swept-back twin
 *   dragon horns (`horn_L`, `horn_R`, strictly mirrored `L = -X`, `R = +X`).
 * - Solid 2-voxel-thick compact folded vestigial wing-spines hugging the upper
 *   back toward `-Z` (zero thin spread wings) and a powerful 3-segment spined
 *   dragon tail (`tail_0..tail_2`).
 * - Digitigrade clawed dragon feet grounded flush at y = 0 across both LOD0
 *   and LOD1, with detachable equipment sockets (`hand.R`, `hand.L`, `back.high`,
 *   `head`), wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT`
 *   (`preset: 'humanoid'`).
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
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "humanoid",
  archetype: "heavy_biped",
  intelligenceTier: "High",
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
      eyelidHex: "#342c28",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.68,
      eyeGlowHex: "#ffb02e",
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
        -0.1235,
        0.076,
        0.133
      ],
      "max": [
        -0.1045,
        0.114,
        0.171
      ]
    },
    "center": [
      -0.114,
      0.095,
      0.152
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8a828",
    "eyelidHex": "#262024",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a828",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.1045,
        0.076,
        0.133
      ],
      "max": [
        0.1235,
        0.114,
        0.171
      ]
    },
    "center": [
      0.114,
      0.095,
      0.152
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8a828",
    "eyelidHex": "#262024",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a828",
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


export const ASSET_ID = 'cfam_dragonkin_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.019;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'crested_horns']);
const COATS = Object.freeze([null, 'ash_scale']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'dragonkin',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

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
  'attack_tail_sweep',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.54,
  sway: 0.052,
  lateral: 0.024,
  counter: 0.095,
  tailLag: 0.40,
  crestLag: 0.22,
  breathHz: 0.50,
  breath: 0.012,
  curiosity: 0.20,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.42,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'High',
  emergentActions: Object.freeze(['yawn', 'doze']),
  eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: true, nightGlow: 0.65, moodTint: 'amber_gold' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -6.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -6.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 3.0 * VOXEL_SIZE, 16.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, -12.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -14.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -14.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'dragonkin',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'crested_horns', regional: null }),
    Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'base', regional: 'ash_scale' }),
    Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'crested_horns', regional: 'ash_scale' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'dragonkin',
  speciesId: 'dragonkin',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Deep russet-obsidian horned dragonkin biped with antique-bronze ventral plates, swept-back horns, folded dorsal wing-spines, and 3-segment tail.',
    }),
    Object.freeze({
      key: 'common_crested_horns_plain',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'crested_horns', regional: null }),
      structuralSummary: 'Pronounced forked rear cranial horn crest paired with standard scalewarden russet-obsidian plates.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Reinforced bronze-studded shoulder ridge scales, thicker dark war-belt, and battle-scarred dorsal osteoderms.',
    }),
    Object.freeze({
      key: 'veteran_crested_horns_plain',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'crested_horns', regional: null }),
      structuralSummary: 'Veteran bronze-studded shoulder scale-mantle combined with forked swept cranial horns.',
    }),
    Object.freeze({
      key: 'common_base_ash_scale',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: 'ash_scale' }),
      structuralSummary: 'Volcanic caldera ash-obsidian dorsal scales with smoldering dark-copper belly scutes on the base scalewarden silhouette.',
    }),
    Object.freeze({
      key: 'common_crested_horns_ash_scale',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'crested_horns', regional: 'ash_scale' }),
      structuralSummary: 'Volcanic ash-obsidian scales paired with prominent forked cranial horns.',
    }),
    Object.freeze({
      key: 'veteran_base_ash_scale',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'base', regional: 'ash_scale' }),
      structuralSummary: 'Volcanic veteran dragonkin with ash-obsidian horned shoulders and bronze-riveted war-belt.',
    }),
    Object.freeze({
      key: 'veteran_crested_horns_ash_scale',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'crested_horns', regional: 'ash_scale' }),
      structuralSummary: 'Full caldera veteran dragonkin featuring ash-obsidian horned scales, forked swept horns, and bronze-studded war-belt.',
    }),
  ]),
});

const DRAGONKIN_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.24], ry: [-0.22, 0.22], rz: [-0.14, 0.14] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck', false, { rx: [-0.40, 0.46], ry: [-0.40, 0.40], rz: [-0.20, 0.20] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.44, 0.44], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.64], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail', false, { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.20, 0.20] }),
  tail_1: jointLimits('tail', false, { rx: [-0.30, 0.34], ry: [-0.46, 0.46], rz: [-0.20, 0.20] }),
  tail_2: jointLimits('tail', false, { rx: [-0.30, 0.34], ry: [-0.50, 0.50], rz: [-0.20, 0.20] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-0.68, 0.68], ry: [-0.28, 0.28], rz: [-0.26, 0.20] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-0.68, 0.68], ry: [-0.28, 0.28], rz: [-0.20, 0.26] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-0.72, 0.22], ry: [-0.14, 0.14], rz: [-0.12, 0.12] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-0.72, 0.22], ry: [-0.14, 0.14], rz: [-0.12, 0.12] }),
  leg_L_upper: jointLimits('hip', false, { rx: [-0.58, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_upper: jointLimits('hip', false, { rx: [-0.58, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 0.72], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 0.72], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_L_foot: jointLimits('ankle', false, { rx: [-0.48, 0.48], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_R_foot: jointLimits('ankle', false, { rx: [-0.48, 0.48], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});
export const JOINT_LIMITS = DRAGONKIN_JOINT_LIMITS;

// Paint shaders (ALWAYS evaluated via fn(x, y, z) before passing to voxel draws)
const scaleRusset = paint('scale', 0x62261e);
const scaleObsidian = paint('scale', 0x2c272b);
const scaleAsh = paint('scale', 0x3b383d);
const scaleShadow = paint('scale', 0x3f1814);
const bellyBronze = paint('ashlar', 0xa87c4f);
const bellyCopper = paint('ashlar', 0x8a5d3b);
const hornIvory = paint('plaster', 0xdccfb4);
const hornDark = paint('ashlar', 0x3a322e);
const leatherBelt = paint('timber', 0x3c271a);
const bronzeClasp = paint('metal', 0xb8863b);
const clawIvory = paint('plaster', 0xe6dbc4);

const PAL = Object.freeze({
  eyeAmber: 0xf59e0b,
  eyeBright: 0xfcd34d,
  pupilDark: 0x161210,
  eyeGlint: 0xffffff,
  gum: 0x7a2b36,
  palate: 0x993a48,
  tongue: 0xd95f6e,
  wingFoldDark: 0x45221c,
  obsidianRidge: 0x211d21,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'dragonkin',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'crested_horns' ? 'crested_horns' : 'base',
    regional: rawLook.regional === 'ash_scale' ? 'ash_scale' : null,
  };
}

// Sculpted continuous anatomical profiles (VOXEL_SIZE = 0.019m; upright ~1.98m dragonkin)
const HEAD_PROFILE = axialProfile([
  [-3, 89.0, 5.4, 5.4],
  [2, 89.5, 6.4, 6.6],
  [7, 88.8, 6.8, 7.0],
  [12, 87.2, 6.2, 6.4],
  [17, 85.2, 5.2, 5.2],
  [21, 83.4, 4.0, 3.8],
  [24, 82.2, 2.8, 2.4],
]);

const HEAD_PLUG = loftSocketPlug(HEAD_PROFILE, 2, -1, 0.36, 2);

function makeDragonSkin(isAsh) {
  const primary = isAsh ? scaleAsh : scaleRusset;
  const belly = isAsh ? bellyCopper : bellyBronze;
  return (x, y, z, ny = 0) => {
    const ax = Math.abs(x);
    // Segmented antique-bronze ventral belly scutes facing +Z
    if (z >= 4 && ax <= 5.5 && y >= 43 && y <= 76) {
      return (y % 4 === 0) ? scaleShadow(x, y, z) : belly(x, y, z);
    }
    // Hard obsidian dorsal osteoderm ridge along spine
    if (z <= -6 && ax <= 2.2) {
      return scaleObsidian(x, y, z);
    }
    if ((Math.round(y) + Math.round(ax)) % 5 === 0) {
      return scaleObsidian(x, y, z);
    }
    return ny < -0.4 ? scaleShadow(x, y, z) : primary(x, y, z);
  };
}

function makeHeadSkin(isAsh) {
  const primary = isAsh ? scaleAsh : scaleRusset;
  const belly = isAsh ? bellyCopper : bellyBronze;
  return (x, y, z, ny = 0) => {
    if (ny < -0.45 && z >= 6) return belly(x, y, z);
    if (Math.abs(x) <= 1.2 && ny > 0.55) return scaleObsidian(x, y, z);
    return primary(x, y, z);
  };
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, colFn) {
  const ix0 = Math.round(Math.min(x0, x1));
  const ix1 = Math.round(Math.max(x0, x1));
  const iy0 = Math.round(Math.min(y0, y1));
  const iy1 = Math.round(Math.max(y0, y1));
  const iz0 = Math.round(Math.min(z0, z1));
  const iz1 = Math.round(Math.max(z0, z1));
  for (let x = ix0; x <= ix1; x++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        const col = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

export function buildDragonkinBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isCrested = look.form === 'crested_horns';
  const isAsh = look.regional === 'ash_scale';

  const skinShade = makeDragonSkin(isAsh);
  const headShade = makeHeadSkin(isAsh);
  const primaryScale = isAsh ? scaleAsh : scaleRusset;

  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 85.0, 6],
    lip: (z) => Math.round(86.0 - Math.max(0, z - 6) * 0.14),
    tip: 22.5,
    skin: headShade,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: mouth.meta,
    limits: DRAGONKIN_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name === 'head') n.rotation.x -= 0.24;
        else if (n.name === 'jaw') n.rotation.x += 0.40;
        else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.55;
        }
      } else if (clip === 'attack_claw_l' && (n.name === 'arm_L_upper' || n.name === 'arm_L_lower')) {
        n.rotation.x -= 0.72 * Math.abs(Math.sin(t * 5.2));
      } else if (clip === 'attack_claw_r' && (n.name === 'arm_R_upper' || n.name === 'arm_R_lower')) {
        n.rotation.x -= 0.72 * Math.abs(Math.sin(t * 5.2));
      } else if (clip === 'attack_tail_sweep' && (n.name === 'tail_0' || n.name === 'tail_1' || n.name === 'tail_2')) {
        n.rotation.y += 0.55 * Math.sin(t * 6.0);
      }
    },
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return kernel.bone(name, parent, pivot);
      return kernel.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'scale',
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partWithMat = (name, parent, pivot, lo, hi, drawFn, defaultMat = 'scale') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const point = (x, y, z, color, matKey = defaultMat) => g.set(x - a, y - b, z - c, color, safeMat(matKey));
      const rod = (nodes, color, matKey = defaultMat) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, matKey: safeMat(matKey), stepsPerSeg: 44 },
      );
      function loft(profile, start, end, shade, matKey = defaultMat) {
        const mk = safeMat(matKey);
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) point(x, y, z, color, mk);
            }
          }
        }
      }
      drawFn({ point, rod, loft });
    });
  };

  // 1. PELVIS ([0, 44, 0]): Muscular draconic hip girdle, dark war-belt & bronze clasp
  part('pelvis', 'root', [0, 44, 0], [-14, 34, -12], [14, 54, 12], (draw) => {
    draw.rod(
      [
        [0, 39, 0, 9.8],
        [0, 45, 0, 10.6],
        [0, 51, 0, 9.4],
      ],
      (x, y, z) => skinShade(x, y, z, 0),
    );
    // Leather war-belt & forged bronze buckle
    fillBox(draw, -11, 45, -9, 11, 48, 9, (x, y, z) => {
      const onRim = Math.abs(x) >= 9 || Math.abs(z) >= 8;
      if (!onRim) return null;
      return (z >= 8 && Math.abs(x) <= 2) ? bronzeClasp(x, y, z) : leatherBelt(x, y, z);
    });
    // Short front & back scale-leather loin-tabards (stop well above knees)
    fillBox(draw, -5, 36, 7, 5, 45, 9, leatherBelt);
    fillBox(draw, -6, 37, -9, 6, 45, -7, leatherBelt);
    if (isVeteran) {
      fillBox(draw, -12, 43, -4, -10, 49, 4, bronzeClasp);
      fillBox(draw, 10, 43, -4, 12, 49, 4, bronzeClasp);
    }
  });

  // 2. TORSO ([0, 52, 0]): Broad horned-scale chest, antique-bronze belly scutes, compact 2-vox folded back wing-spines
  part('torso', 'pelvis', [0, 52, 0], [-18, 49, -18], [18, 82, 13], (draw) => {
    draw.rod(
      [
        [0, 52, 0, 9.2],
        [0, 61, 0.5, 11.4],
        [0, 70, 0.5, 13.0],
        [0, 77, 1.5, 8.6],
      ],
      (x, y, z) => skinShade(x, y, z, 0),
    );

    // Broad muscular pectoral & shoulder scale-caps (L = -X, R = +X)
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 9.5, 71, 0.5, 5.8],
          [s * 15.0, 71.5, 0.5, 5.2],
        ],
        (x, y, z) => (isVeteran && y >= 74 ? bronzeClasp(x, y, z) : scaleObsidian(x, y, z)),
      );
    }

    // Dorsal obsidian vertebral osteoderm spikes down spine
    for (let y = 54; y <= 76; y += 4) {
      fillBox(draw, -1, y, -12, 1, y + 2, -10, PAL.obsidianRidge);
    }

    // Compact folded vestigial wing-spines hugging the upper back toward -Z (SOLID 2-voxel-thick, NO spread thin sheets)
    for (const s of [-1, 1]) {
      // Upper folded wing-arm strut (solid 2-vox thick along Z & X, tucked neatly along -Z)
      const xNear = s * 4;
      const xMid = s * 8;
      const xTip = s * 10;
      // Shoulder root bridge into torso back
      fillBox(draw, xNear, 68, -11, xMid, 72, -9, scaleObsidian);
      // Folded upper spine crest rising slightly behind shoulder blades (2 voxels thick in Z: -14..-12)
      fillBox(draw, xMid, 68, -14, xTip, 75, -12, scaleObsidian);
      // Compact folded lower spine-blade hugging down along back (-Z = -13..-11, 2-vox thick)
      fillBox(draw, s * 6, 58, -13, s * 9, 68, -11, (x, y, z) =>
        Math.abs(x) >= 8 ? scaleObsidian(x, y, z) : PAL.wingFoldDark,
      );
      // Horned apex spur at top of folded wing-elbow
      fillBox(draw, xTip, 75, -15, xTip + s, 77, -13, hornDark);
    }
  });

  // 3. NECK_0 ([0, 77, 1.5]): Tall scaled draconic neck
  part('neck_0', 'torso', [0, 77, 1.5], [-7, 74, -6], [7, 89, 10], (draw) => {
    draw.rod(
      [
        [0, 76, 1.0, 5.4],
        [0, 81, 2.0, 4.8],
        [0, 86, 2.5, 4.6],
      ],
      (x, y, z) => (z >= 5 ? bellyBronze(x, y, z) : primaryScale(x, y, z)),
    );
    // Dorsal neck osteoderm ridge
    fillBox(draw, -1, 78, -4, 1, 86, -2, PAL.obsidianRidge);
  });

  // 4. HEAD ([0, 86, 2]): Regal elongated dragon snout, amber slit eyes, swept-back twin dragon horns & upper jaw
  partWithMat('head', 'neck_0', [0, 86, 2], [-12, 79, -13], [12, 105, 26], (draw) => {
    // Transverse cheek/jowl housing rod BEFORE head plug & oralSculpt loft to seal rear throat cavity
    draw.rod([[-5.2, 86.5, 5.0, 4.0], [5.2, 86.5, 5.0, 4.0]], () => scaleShadow(0, 86, 5));
    HEAD_PLUG.draw(draw.loft, () => scaleShadow(0, 86, 2));
    draw.loft(HEAD_PROFILE, -3, 24, mouth.upper);
    mouth.dentition(draw, true);

    // Glowing amber-gold vertical-slit reptilian eyes ('eye_cornea') framed by 'eyelid_skin' orbital rim
    for (const s of [-1, 1]) {
      const ex = s * 6;
      // Orbital rim / eyelid skin above, below, and behind eye socket (no z=11 front wall blocking +Z)
      for (const ez of [8, 9, 10, 11, 12]) {
        draw.point(ex, 92, ez, scaleObsidian(ex, 92, ez), 'eyelid_skin');
        draw.point(ex, 89, ez, scaleShadow(ex, 89, ez), 'eyelid_skin');
      }
      for (const ey of [90, 91]) {
        draw.point(ex, ey, 8, scaleObsidian(ex, ey, 8), 'eyelid_skin');
      }
      // Lateral cornea + vertical slit pupil (SIDE +X and FRONT 3/4)
      draw.point(ex, 90, 9, PAL.eyeAmber, 'eye_cornea');
      draw.point(ex, 90, 10, PAL.pupilDark, 'eye_cornea');
      draw.point(ex, 91, 9, PAL.eyeBright, 'eye_cornea');
      draw.point(ex, 91, 10, PAL.eyeGlint, 'eye_cornea');
      // Heavy brow ridge scale over eye (recessed behind z=11 so it does not overhang +Z eye plane)
      fillBox(draw, ex - s, 93, 7, ex + s, 94, 10, scaleObsidian);
      // Flared dragon nostrils near snout tip
      draw.point(s * 2, 84, 21, PAL.obsidianRidge);
    }
    // Mirror-symmetric front-facing (+Z) amber eye read flush at z=11..12 (unoccluded in lodStep:2)
    for (const [x0, x1] of [[-7, -5], [5, 7]]) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 11; z <= 12; z++) {
          draw.point(x, 90, z, PAL.eyeAmber, 'eye_cornea');
          draw.point(x, 91, z, PAL.eyeBright, 'eye_cornea');
          draw.point(x, 92, z, scaleObsidian(x, 92, z), 'eyelid_skin');
        }
      }
    }

    // Nasal hornlet crest on snout bridge
    fillBox(draw, 0, 89, 16, 0, 91, 18, hornDark);

    // Swept-back curved twin dragon horns (strictly mirrored L = -X, R = +X)
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.0, 92.0, 1.0, 2.1],
          [s * 6.5, 95.5, -4.0, 1.8],
          [s * 8.2, 99.0, -9.0, 1.3],
          [s * 9.0, 101.5, -12.0, 0.9],
        ],
        (x, y, z) => (z <= -8 ? hornIvory(x, y, z) : hornDark(x, y, z)),
      );
      // Secondary lower cheek-horns (expanded on `crested_horns` form)
      draw.rod(
        [
          [s * 5.2, 88.0, 0.0, 1.4],
          [s * (isCrested ? 9.5 : 7.5), isCrested ? 91.0 : 89.5, isCrested ? -7.0 : -4.5, 1.0],
        ],
        (x, y, z) => hornIvory(x, y, z),
      );
    }
  });

  // 5. JAW ([0, 86.2, 6]): Articulated fanged draconic lower jaw carved by oralSculpt
  part('jaw', 'head', [0, 85, 6], [-7, 78, 4], [7, 90, 24], (draw) => {
    draw.loft(HEAD_PROFILE, 5, 23, mouth.lower);
  });

  // 6. POWERFUL 3-SEGMENT SPINED DRAGON TAIL (`tail_0`, `tail_1`, `tail_2`)
  part('tail_0', 'pelvis', [0, 42, -8], [-8, 30, -22], [8, 49, -6], (draw) => {
    draw.rod(
      [
        [0, 42.0, -8.0, 6.2],
        [0, 38.0, -14.5, 5.2],
        [0, 35.0, -20.0, 4.4],
      ],
      (x, y, z) => (y <= 35 ? bellyBronze(x, y, z) : primaryScale(x, y, z)),
    );
    for (let z = -19; z <= -10; z += 3) {
      fillBox(draw, -1, 41, z, 1, 44, z + 1, PAL.obsidianRidge);
    }
  });

  part('tail_1', 'tail_0', [0, 35.0, -20.0], [-6, 25, -34], [6, 42, -18], (draw) => {
    draw.rod(
      [
        [0, 35.0, -20.0, 4.4],
        [0, 31.5, -26.5, 3.5],
        [0, 29.5, -32.0, 2.8],
      ],
      (x, y, z) => (y <= 29 ? bellyBronze(x, y, z) : primaryScale(x, y, z)),
    );
    for (let z = -31; z <= -22; z += 3) {
      fillBox(draw, 0, 34, z, 0, 37, z + 1, PAL.obsidianRidge);
    }
  });

  part('tail_2', 'tail_1', [0, 29.5, -32.0], [-5, 22, -45], [5, 35, -30], (draw) => {
    draw.rod(
      [
        [0, 29.5, -32.0, 2.8],
        [0, 28.0, -38.0, 2.0],
        [0, 27.5, -43.0, 1.2],
      ],
      (x, y, z) => (z <= -40 ? hornDark(x, y, z) : primaryScale(x, y, z)),
    );
    fillBox(draw, 0, 30, -42, 0, 32, -34, PAL.obsidianRidge);
  });

  // 7. MUSCULAR SCALED ARMS WITH CLAWED GRIPPING HANDS (strictly mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 15;
    const elbowX = s * 17;

    const armLoX = s < 0 ? -23 : 6;
    const armHiX = s < 0 ? -6 : 23;
    part(`arm_${side}_upper`, 'torso', [sx, 71, 1], [armLoX, 49, -7], [armHiX, 79, 8], (draw) => {
      draw.rod(
        [
          [s * 10.5, 71.0, 1.0, 5.4],
          [sx, 71.0, 1.0, 4.9],
          [elbowX, 62.0, 0.5, 4.0],
          [elbowX, 53.0, 1.0, 3.6],
        ],
        (x, y, z) => (Math.abs(x) >= 18 ? scaleObsidian(x, y, z) : primaryScale(x, y, z)),
      );
    });

    part(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 53, 1], [elbowX - 6, 35, -6], [elbowX + 6, 59, 10], (draw) => {
      draw.rod(
        [
          [elbowX, 55.5, 1.0, 3.6],
          [elbowX, 53.0, 1.0, 3.5],
          [elbowX, 45.5, 2.5, 3.0],
          [elbowX, 39.0, 4.5, 2.6],
        ],
        (x, y, z) => (y >= 44 && y <= 48 ? bronzeClasp(x, y, z) : primaryScale(x, y, z)),
      );
      // 3-clawed gripping dragon hand at wrist (ready for hand.L / hand.R sockets)
      const hx = Math.round(elbowX);
      fillBox(draw, hx - 2, 36, 3, hx + 2, 39, 6, scaleObsidian);
      for (const dx of [-2, 0, 2]) {
        draw.point(hx + dx, 35, 7, clawIvory(hx + dx, 35, 7));
        draw.point(hx + dx, 36, 7, clawIvory(hx + dx, 36, 7));
      }
    });
  }

  // 8. DIGITIGRADE DRAGON LEGS WITH CLAWED FEET FLUSH AT y = 0 (strictly mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 8;

    const legLoX = s < 0 ? -15 : 1;
    const legHiX = s < 0 ? -1 : 15;
    part(`leg_${side}_upper`, 'pelvis', [hx, 41, 0], [legLoX, 18, -8], [legHiX, 52, 9], (draw) => {
      draw.rod(
        [
          [s * 5.0, 47.0, 0.0, 5.8],
          [hx, 41.5, 0.0, 5.6],
          [hx, 31.0, 2.5, 4.7],
          [hx, 22.0, 3.5, 4.0],
        ],
        (x, y, z) => (z >= 4 ? bellyBronze(x, y, z) : primaryScale(x, y, z)),
      );
    });

    // Reverse-angled digitigrade dragon shin sweeping back to hock then forward to ankle
    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 22, 3], [hx - 6, 4, -8], [hx + 6, 27, 9], (draw) => {
      draw.rod(
        [
          [hx, 24.5, 3.0, 3.9],
          [hx, 22.0, 3.0, 3.8],
          [hx, 14.0, -3.5, 3.2],
          [hx, 5.5, 0.0, 2.9],
        ],
        (x, y, z) => (z <= -3 ? scaleObsidian(x, y, z) : primaryScale(x, y, z)),
      );
    });

    // Broad 3-toed clawed dragon foot + rear dewclaw resting solidly flat at y = 0 (2-vox thick sole for LOD1 stability!)
    part(`leg_${side}_foot`, `leg_${side}_lower`, [hx, 6, 0], [hx - 6, 0, -6], [hx + 6, 9, 12], (draw) => {
      const fx = Math.round(hx);
      // Solid 2-vox thick plantar arch at y = 0..4 (guarantees y = 0 on both LOD0 and LOD1)
      fillBox(draw, fx - 3, 2, -2, fx + 3, 5, 4, primaryScale);
      fillBox(draw, fx - 3, 0, -2, fx + 3, 1, 5, scaleObsidian);
      // Three splayed forward dragon toes + curved ivory talons flush at y = 0..1
      for (const dx of [-3, 0, 3]) {
        fillBox(draw, fx + dx - 1, 0, 5, fx + dx + 1, 2, 8, scaleObsidian);
        fillBox(draw, fx + dx, 0, 9, fx + dx, 1, 10, clawIvory);
      }
      // Rear stabilizing dewclaw spur flush at y = 0..1
      fillBox(draw, fx - 1, 0, -5, fx + 1, 2, -2, scaleObsidian);
      draw.point(fx, 0, -5, clawIvory(fx, 0, -5));
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const handle = buildDragonkinBaseRig(resolvedId, resolvedCtx);
  if (resolvedCtx.scope && typeof resolvedCtx.scope.onDispose === 'function' && !resolvedCtx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = resolvedCtx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.437, y: 0, z: -0.855 }),
  max: Object.freeze({ x: 0.437, y: 1.938, z: 0.418 }),
});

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

function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

const SOCKETS = Object.freeze([
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.285, 0.095),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.285, 0.095),
  makeSocket('back.high', 'torso', 0.0, 0.361, -0.247),
  makeSocket('head', 'head', 0.0, 0.247, 0.0),
]);

const DRAGONKIN_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '龙人基础阶',
  nameEn: 'Dragonkin Scalewarden',
  lore: '披覆深赤褐与炭曜石硬质角鳞、尾骨强健的高阶亚龙形魔物，常栖于高地崖窟与火山口周边，背生紧凑残翼骨棘，反曲龙爪稳健凌厉。',
  tags: ['fauna', 'creature', 'creature_family', 'dragonkin', 'biped', 'highland', 'volcanic'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 7,
    maxHp: 72,
    ac: 16,
    speed: 9.0,
    abilities: { STR: 17, DEX: 13, CON: 16, INT: 11, WIS: 12, CHA: 12 },
    actions: ['halberd_cleave', 'tail_sweep', 'draconic_roar'],
    xpReward: 420,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildDragonkinBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      return rigHandle.animate(elapsed, animState);
    }
    return null;
  },
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.65,
  moodTint: 'amber_gold',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.114, 0.057, 0.114]),
      max: Object.freeze([-0.095, 0.133, 0.19]),
    }),
    center: Object.freeze([-0.1045, 0.095, 0.152]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe8a828,
    eyelidHex: 0x262024,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.114, 0.057, 0.114]),
      max: Object.freeze([0.133, 0.133, 0.19]),
    }),
    center: Object.freeze([0.1235, 0.095, 0.152]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe8a828,
    eyelidHex: 0x262024,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '龙人基础阶',
  nameEn: 'Dragonkin Scalewarden',
  lore: '披覆深赤褐与炭曜石硬质角鳞、尾骨强健的高阶亚龙形魔物，常栖于高地崖窟与火山口周边，背生紧凑残翼骨棘，反曲龙爪稳健凌厉。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'dragonkin',
    'biped',
    'highland',
    'volcanic',
  ]),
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
    maxPrimitives: 180,
    declaredPrimitives: 18,
    maxVertices: 80000,
    declaredVertices: 48000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['opaque_voxel']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 32,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  limits: JOINT_LIMITS,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.8, nightGlow: 0.45, moodTint: 'molten_gold' }),
  intelligenceTier: 'High',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'dragonkin',
    eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.8, nightGlow: 0.45, moodTint: 'molten_gold' }),
    intelligenceTier: 'High',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 7,
    maxHp: 72,
    ac: 16,
    speed: 9.0,
    abilities: Object.freeze({ STR: 17, DEX: 13, CON: 16, INT: 11, WIS: 12, CHA: 12 }),
    actions: Object.freeze(['halberd_cleave', 'tail_sweep', 'draconic_roar']),
    xpReward: 420,
  }),
  polymorphicInstance: DRAGONKIN_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
