/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_bandit_base.js
 * Session 5 Phase 4 (Wave P4F09 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_bandit_base` (pack_fauna_creature_families_expansion).
 *
 * Sculpted Highway Bandit (`险道劫匪` / `Highway Bandit`):
 * - Road-hardened brigand and mountain-pass lookout (`trade_road` / `hills` /
 *   `canyon` / `grove`): pulled-up travel hood or lower-face bandit mask,
 *   weathered patched leather jerkin, diagonal satchel & bulging coin pouch,
 *   forged steel weaponry (curved short dagger, bearded hand-axe, and compact
 *   hand-crossbow), and wrapped-gaiter leather boots grounded flush at y = 0
 *   across both LOD0 and LOD1.
 * - Direct Skill 13 multi-material mesh buffer binding:
 *   - `metallic_forged`: forged weapon blades, belt buckle, shoulder studs,
 *     and crossbow steel prod.
 *   - `opaque_voxel`: weathered leather armor, cloth hood/mask, satchel, and
 *     wrapped boots.
 * - Strictly mirrored `L = -X, R = +X`, wired with `JointConstraints`
 *   (`jointLimits`) and `MOTION_FIT` (`preset: 'humanoid'`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "humanoid",
  archetype: "agile_biped",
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
      lashHex: '#221b18',
      eyelidHex: "#8d6a52",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#e6b25c",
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
        -0.054,
        0.09,
        0.09
      ],
      "max": [
        -0.018,
        0.126,
        0.126
      ]
    },
    "center": [
      -0.036,
      0.108,
      0.108
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "Round",
    "irisHex": "#e6b25c",
    "eyelidHex": 10254424,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6b25c",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.036,
        0.09,
        0.09
      ],
      "max": [
        0.072,
        0.126,
        0.126
      ]
    },
    "center": [
      0.054,
      0.108,
      0.108
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "Round",
    "irisHex": "#e6b25c",
    "eyelidHex": 10254424,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6b25c",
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


export const ASSET_ID = 'cfam_bandit_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.018;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['hooded_dagger', 'masked_axe']);
const COATS = Object.freeze([null, 'canyon_raider']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'bandit',
  rank: 'common',
  specialty: null,
  form: 'hooded_dagger',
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
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.2,
  nightGlow: 0.0,
  moodTint: 'hazel',
});
export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'prowl',
  strideHz: 1.60,
  sway: 0.044,
  lateral: 0.022,
  counter: 0.092,
  tailLag: 0.38,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.28,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.30,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  emergentActions: Object.freeze(['yawn', 'doze', 'flee_panic']),
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.2, nightGlow: 0.0, moodTint: 'hazel' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -5.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -5.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 1.0 * VOXEL_SIZE, 8.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -15.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -15.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'bandit',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'hooded_dagger', regional: null }),
    Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'masked_axe', regional: null }),
    Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'hooded_dagger', regional: 'canyon_raider' }),
    Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'masked_axe', regional: 'canyon_raider' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'bandit',
  speciesId: 'bandit',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_hooded_dagger_plain',
      look: Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'hooded_dagger', regional: null }),
      structuralSummary: 'Hooded road cutthroat in weathered brown leather jerkin, diagonal satchel, coin pouch, and forged curved short dagger.',
    }),
    Object.freeze({
      key: 'common_masked_axe_plain',
      look: Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'masked_axe', regional: null }),
      structuralSummary: 'Crimson-masked highway raider wielding a forged bearded hand-axe with a compact hand-crossbow braced on the off-arm.',
    }),
    Object.freeze({
      key: 'veteran_hooded_dagger_plain',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'hooded_dagger', regional: null }),
      structuralSummary: 'Veteran hooded ambush captain with iron-studded steel shoulder pauldrons, longer weathered cloak, and twin forged daggers.',
    }),
    Object.freeze({
      key: 'veteran_masked_axe_plain',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'masked_axe', regional: null }),
      structuralSummary: 'Veteran masked bandit bruiser with riveted steel pauldrons, heavy bearded hand-axe, and steel-prod hand-crossbow.',
    }),
    Object.freeze({
      key: 'common_hooded_dagger_canyon_raider',
      look: Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'hooded_dagger', regional: 'canyon_raider' }),
      structuralSummary: 'Sun-bleached canyon-raider scout in sand-ochre hood, dusty leather harness, and forged curved dagger.',
    }),
    Object.freeze({
      key: 'common_masked_axe_canyon_raider',
      look: Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'masked_axe', regional: 'canyon_raider' }),
      structuralSummary: 'Canyon pass masked raider in burnt-ochre scarf, sand-worn leather, hand-axe, and wrist crossbow.',
    }),
    Object.freeze({
      key: 'veteran_hooded_dagger_canyon_raider',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'hooded_dagger', regional: 'canyon_raider' }),
      structuralSummary: 'Veteran canyon-raider hooded stalker with bronze-tinted steel pauldrons, travel cloak, and twin blades.',
    }),
    Object.freeze({
      key: 'veteran_masked_axe_canyon_raider',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'masked_axe', regional: 'canyon_raider' }),
      structuralSummary: 'Full veteran canyon-raider raider with masked face, studded steel shoulders, bearded axe, and off-hand crossbow.',
    }),
  ]),
  highTierVariants: Object.freeze([
    Object.freeze({
      id: 'highwayman',
      labelZh: '蒙面劫道大盗',
      labelEn: 'Highwayman',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: 'highwayman', form: 'hooded_dagger', regional: null }),
    }),
    Object.freeze({
      id: 'crossbow_lookout',
      labelZh: '手弩哨探匪徒',
      labelEn: 'Crossbow Lookout',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: 'crossbow_lookout', form: 'masked_axe', regional: 'canyon_raider' }),
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 4,
  tip: 9,
  lipY: 85,
  throat: 0x3b1f20,
  palate: 0x8a4b4e,
  tongue: 0xc26e72,
  gum: 0x733a3d,
  teeth: 0xefe9dc,
  baleen: false,
});

const BANDIT_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.30, 0.30], rz: [-0.18, 0.18] }),
  cloak_0: jointLimits('tail', false, { rx: [-0.16, 0.42], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', false, { rx: [-0.36, 0.40], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.18, 0.90], ry: [-0.45, 0.45], rz: [-0.65, 0.30] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.18, 0.90], ry: [-0.45, 0.45], rz: [-0.30, 0.65] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.25, 0.16], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.25, 0.16], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  leg_L_upper: jointLimits('hip', false, { rx: [-0.84, 0.80], ry: [-0.20, 0.20], rz: [-0.22, 0.16] }),
  leg_R_upper: jointLimits('hip', false, { rx: [-0.84, 0.80], ry: [-0.20, 0.20], rz: [-0.16, 0.22] }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_L_foot: jointLimits('ankle', false, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_R_foot: jointLimits('ankle', false, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const skinTanned = paint('plaster', 0xc99a78);
const skinShade = paint('plaster', 0xa67a5c);
const leatherWorn = paint('timber', 0x5c3e2c);
const leatherDark = paint('timber', 0x3b281d);
const leatherSand = paint('timber', 0x8f6b47);
const clothCharcoal = paint('silk', 0x2f3136);
const clothCrimson = paint('silk', 0x8c242b);
const clothOchre = paint('silk', 0xb36a30);
const clothSand = paint('silk', 0xb8a382);
const trousersSlate = paint('plaster', 0x3e4247);
const woodHaft = paint('timber', 0x734b2e);
const steelBlade = paint('metal', 0xc2ccd6);
const steelDark = paint('metal', 0x6f7a85);
const brassBuckle = paint('metal', 0xcfa044);

const PAL = Object.freeze({
  eyeDark: 0x1c1816,
  eyeWhite: 0xf4f0e8,
  hairDark: 0x2b231d,
  pouchGold: 0xd9a83b,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'bandit',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'masked_axe' ? 'masked_axe' : 'hooded_dagger',
    regional: rawLook.regional === 'canyon_raider' ? 'canyon_raider' : null,
  };
}

function makeMaterialSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'fabric') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    if (dims.some((n) => n < 2 || n > 256)) throw RangeError('Split oversized bone ' + name);
    boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => {
        if (m === 'metallic_forged') return 'forged_metal';
        if (m === 'opaque_voxel' || m === undefined || m === 1) return defaultMat;
        return m;
      };
      const point = (x, y, z, color, matKey = defaultMat) => {
        if (color == null || color === 0) return;
        const col = typeof color === 'function' ? color(x, y, z) : color;
        if (col != null && col !== 0) g.set(x - a, y - b, z - c, col, safeMat(matKey));
      };
      const rod = (nodes, color, matKey = defaultMat) => {
        const colorFn = typeof color === 'function'
          ? (lx, ly, lz) => color(lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'number' ? color : 0x5c3e2c, colorFn, matKey: safeMat(matKey), stepsPerSeg: 44 },
        );
      };
      const box = (x0, y0, z0, x1, y1, z1, colFn, matKey = defaultMat) => {
        const ix0 = Math.round(Math.min(x0, x1));
        const ix1 = Math.round(Math.max(x0, x1));
        const iy0 = Math.round(Math.min(y0, y1));
        const iy1 = Math.round(Math.max(y0, y1));
        const iz0 = Math.round(Math.min(z0, z1));
        const iz1 = Math.round(Math.max(z0, z1));
        for (let x = ix0; x <= ix1; x++) {
          for (let y = iy0; y <= iy1; y++) {
            for (let z = iz0; z <= iz1; z++) {
              const res = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
              if (res == null || res === 0) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1] ?? matKey);
              else point(x, y, z, res, matKey);
            }
          }
        }
      };
      draw({ g, point, rod, box });
    });
  };
}

export function buildBanditBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? ctx.look?.variant ?? ctx.look?.specialty ?? '').trim().toLowerCase();
  const isHighwayman = rawVariant === 'highwayman';
  const isCrossbowLookout = rawVariant === 'crossbow_lookout';
  const isVeteran = isHighwayman || isCrossbowLookout || look.rank === 'veteran';
  const isMaskedAxe = isCrossbowLookout || (!isHighwayman && look.form === 'masked_axe');
  const isCanyon = isCrossbowLookout || look.regional === 'canyon_raider';

  const jerkinLeather = isCanyon ? leatherSand : leatherWorn;
  const scarfCloth = isCanyon ? clothOchre : clothCrimson;
  const hoodCloth = isCanyon ? clothSand : clothCharcoal;

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: ORAL_META,
    limits: BANDIT_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'attack' || clip === 'attack_claw_r') {
        if (n.name === 'arm_R_upper' || n.name === 'arm_R_lower') {
          n.rotation.x -= 0.88 * Math.abs(Math.sin(t * 6.2));
        }
      } else if (clip === 'attack_claw_l' || clip === 'special') {
        if (n.name === 'arm_L_upper') n.rotation.x -= 0.78;
        if (n.name === 'arm_R_upper' && clip === 'special') n.rotation.x -= 0.62;
      } else if (clip === 'run' || clip === 'attack_charge') {
        if (n.name === 'cloak_0') n.rotation.x = 0.24 + 0.08 * Math.sin(t * 7.0);
        if (n.name === 'torso') n.rotation.x += 0.14;
      }
    },
  });

  const part = makeMaterialSculptor(kernel.bone);

  // 1. PELVIS ([0, 47, 0]): Leather utility belt, brass buckle, diagonal satchel & bulging coin pouch
  part('pelvis', 'root', [0, 47, 0], [-12, 34, -9], [12, 55, 9], ({ rod, box }) => {
    rod(
      [
        [0, 43, 0, 7.6],
        [0, 48, 0, 7.8],
        [0, 53, 0, 7.0],
      ],
      trousersSlate,
      'opaque_voxel',
    );
    // Heavy studded bandit belt with forged brass buckle (`metallic_forged`)
    box(-9, 49, -7, 9, 52, 7, (x, y, z) => {
      if (Math.abs(x) < 7 && Math.abs(z) < 6) return null;
      if (z >= 6 && Math.abs(x) <= 2) return [brassBuckle(x, y, z), 'metallic_forged'];
      if (isVeteran && y === 50 && (x + z) % 3 === 0) return [steelDark(x, y, z), 'metallic_forged'];
      return [leatherDark(x, y, z), 'opaque_voxel'];
    }, 'opaque_voxel');

    // Slung leather loot satchel on left hip (-X)
    box(-11, 41, -3, -8, 49, 3, (x, y, z) => {
      if (y === 45 && x === -11 && Math.abs(z) <= 1) return [brassBuckle(x, y, z), 'metallic_forged'];
      return [jerkinLeather(x, y, z), 'opaque_voxel'];
    }, 'opaque_voxel');

    // Bulging drawstring coin pouch on right hip (+X)
    box(8, 42, -2, 11, 48, 3, (x, y, z) => {
      if (y === 47) return [PAL.pouchGold, 'metallic_forged'];
      return [clothSand(x, y, z), 'opaque_voxel'];
    }, 'opaque_voxel');

    // Weathered leather hip-tasset skirt flaps
    box(-8, 39, -7, 8, 49, -5, jerkinLeather, 'opaque_voxel');
    box(-8, 40, 5, -3, 49, 7, jerkinLeather, 'opaque_voxel');
    box(3, 40, 5, 8, 49, 7, jerkinLeather, 'opaque_voxel');
  });

  // 2. TORSO ([0, 54, 0]): Patched leather jerkin, diagonal satchel strap, scarf & studded shoulders
  part('torso', 'pelvis', [0, 54, 0], [-14, 52, -10], [14, 82, 10], ({ rod, box }) => {
    rod(
      [
        [0, 54, 0, 7.2],
        [0, 63, 0, 9.0],
        [0, 72, 0, 10.4],
        [0, 78, 0.5, 6.4],
      ],
      (x, y, z) => {
        // Diagonal leather cross-strap for hip satchel
        if (Math.abs(x - (y - 65) * 0.55) <= 1.4 && (z >= 6 || z <= -5)) {
          return leatherDark(x, y, z);
        }
        // High knotted bandit neck scarf
        if (y >= 74) return scarfCloth(x, y, z);
        // Patched worn leather jerkin panels
        return ((x + y) % 7 === 0) ? leatherDark(x, y, z) : jerkinLeather(x, y, z);
      },
      'opaque_voxel',
    );

    // Forged steel diagonal strap buckle & chest studs (`metallic_forged`)
    box(1, 66, 7, 3, 68, 9, brassBuckle, 'metallic_forged');

    // Asymmetric weathered leather or veteran riveted steel shoulder pauldrons
    for (const s of [-1, 1]) {
      const mat = (isVeteran || s < 0) ? 'forged_metal' : 'fabric';
      rod(
        [
          [s * 8.5, 74, 0, 3.8],
          [s * 11.5, 75, 0, 3.4],
        ],
        (x, y, z) => (mat === 'forged_metal' ? steelDark(x, y, z) : leatherDark(x, y, z)),
        mat,
      );
    }
    if (isCrossbowLookout) {
      // Leather crossbow-bolt quiver slung across upper back with iron-tipped quarrels
      rod([[-4, 58, -8, 2.5], [5, 74, -9, 2.7]], leatherDark, 'fabric');
      for (const [bx, by] of [[4, 79], [7, 78], [2, 80]]) {
        box(bx, by - 4, -10, bx + 1, by, -8, steelBlade, 'forged_metal');
      }
    } else if (isHighwayman) {
      // Stolen gold coin-chain & flared crimson highwayman collar scarf across chest
      rod([[-7, 74, 7, 1.4], [0, 68, 9, 1.5], [7, 74, 7, 1.4]], PAL.pouchGold, 'forged_metal');
    }
  });

  // 3. WEATHERED BANDIT SHOULDER CAPE / SCARF TAIL (`cloak_0`)
  part('cloak_0', 'torso', [0, 75, -7], [-11, 46, -13], [11, 77, -5], ({ box }) => {
    const hemY = isVeteran ? 48 : 56;
    for (let y = hemY; y <= 75; y++) {
      const halfW = Math.round(7.5 + (75 - y) * 0.08);
      const zBack = Math.round(-8 - (75 - y) * 0.12);
      box(-halfW, y, zBack - 1, halfW, y, zBack, (x, yy, z) =>
        (yy <= hemY + 2 ? scarfCloth(x, yy, z) : hoodCloth(x, yy, z)),
        'opaque_voxel',
      );
    }
  });

  // 4. NECK_0 ([0, 78, 0.5]): Scarf-wrapped neck
  part('neck_0', 'torso', [0, 78, 0.5], [-4, 76, -4], [4, 85, 5], ({ rod }) => {
    rod(
      [
        [0, 77, 0.5, 3.4],
        [0, 83, 1.0, 3.0],
      ],
      (x, y, z) => (y <= 81 ? scarfCloth(x, y, z) : skinTanned(x, y, z)),
      'opaque_voxel',
    );
  });

  // 5. HEAD ([0, 84, 1]): Pulled-up travel hood OR lower-face bandit mask with alert eyes
  part('head', 'neck_0', [0, 84, 1], [-8, 81, -8], [8, 99, 10], ({ rod, box, point }) => {
    rod(
      [
        [0, 85, 1.0, 4.8],
        [0, 90, 1.0, 5.7],
        [0, 94, 0.5, 5.1],
      ],
      (x, y, z) => {
        // Lower-face bandana mask on masked_axe & highwayman variants
        if ((isMaskedAxe || isHighwayman) && y <= 89 && z >= 2) return scarfCloth(x, y, z);
        // Dark cropped hair on masked_axe or inner shadow under hood
        if (y >= 94 || z <= -1) return PAL.hairDark;
        return z <= 1 ? skinShade(x, y, z) : skinTanned(x, y, z);
      },
      'fabric',
    );

    // Sharp alert eyes (L = -X, R = +X) with Turn 24 eye_cornea / eyelid_skin separation
    for (const s of [-1, 1]) {
      const ex = s * 3;
      box(ex - 1, 88, 6, ex + 1, 88, 7, skinShade, 'eyelid_skin');
      box(ex - 1, 91, 6, ex + 1, 91, 7, skinShade, 'eyelid_skin');
      box(ex, 89, 6, ex, 90, 7, PAL.eyeDark, 'eye_cornea');
      box(ex - s, 89, 6, ex - s, 90, 7, PAL.eyeWhite, 'eye_cornea');
      box(ex - 1, 92, 6, ex + 1, 92, 7, PAL.hairDark, 'opaque_voxel');
    }

    // Pulled-up deep road hood framing head on hooded_dagger variant (or veteran steel brow-band on masked_axe)
    if (!isMaskedAxe) {
      box(-7, 84, -7, 7, 98, 6, (x, y, z) => {
        if (z >= 2 && Math.abs(x) <= 5 && y >= 85 && y <= 94) return null;
        if (Math.hypot(x / 7.2, (y - 91) / 7.4, (z + 0.5) / 7.2) > 1.05) return null;
        return [hoodCloth(x, y, z), 'opaque_voxel'];
      }, 'opaque_voxel');
    } else if (isVeteran) {
      // Riveted iron brow headband over masked raider's forehead (`metallic_forged`)
      box(-6, 93, -4, 6, 94, 7, (x, y, z) => {
        if (Math.abs(x) < 5 && z < 6) return null;
        return [steelDark(x, y, z), 'metallic_forged'];
      }, 'metallic_forged');
    }
  });

  // 6. ARMS & FORGED WEAPONRY (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 11.5;
    const elbowX = s * 13.0;

    const sxIn = s * 8.5;
    const xArmLo = Math.floor(Math.min(sxIn, elbowX)) - 4;
    const xArmHi = Math.ceil(Math.max(sxIn, elbowX)) + 4;
    part(`arm_${side}_upper`, 'torso', [sx, 73, 0.5], [xArmLo, 51, -5], [xArmHi, 78, 6], ({ rod }) => {
      rod(
        [
          [sxIn, 73.5, 0.5, 3.8],
          [sx, 73.5, 0.5, 3.5],
          [elbowX, 64.0, 0.0, 2.9],
          [elbowX, 54.0, 0.5, 2.7],
        ],
        hoodCloth,
        'opaque_voxel',
      );
    });

    part(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 55.5, 0.5], [Math.floor(elbowX) - 8, 35, -5], [Math.ceil(elbowX) + 8, 61, 22], ({ rod, box }) => {
      rod(
        [
          [elbowX, 58.0, 0.5, 2.7],
          [elbowX, 55.5, 0.5, 2.6],
          [elbowX, 48.0, 2.2, 2.3],
          [elbowX, 42.0, 4.0, 2.2],
        ],
        (x, y, z) => (y <= 50 ? leatherDark(x, y, z) : hoodCloth(x, y, z)),
        'opaque_voxel',
      );

      const hx = Math.round(elbowX);
      // Gloved fist
      box(hx - 2, 39, 3, hx + 2, 43, 6, leatherDark, 'opaque_voxel');

      if (s > 0) {
        // RIGHT HAND WEAPON: Forged Curved Short Dagger (`hooded_dagger`) OR Bearded Hand-Axe (`masked_axe`)
        if (!isMaskedAxe) {
          // Wooden hilt + forged brass crossguard + curved steel blade (`metallic_forged`)
          box(hx - 1, 39, 5, hx + 1, 42, 8, woodHaft, 'opaque_voxel');
          box(hx - 2, 39, 8, hx + 2, 43, 9, brassBuckle, 'metallic_forged');
          box(hx, 40, 9, hx + 1, 42, 16, steelBlade, 'metallic_forged');
          box(hx, 41, 16, hx + 1, 42, 19, steelBlade, 'metallic_forged');
        } else {
          // Bearded Bandit Hand-Axe: stout timber haft + forged crescent steel axehead (`metallic_forged`)
          box(hx, 37, 5, hx + 1, 48, 7, woodHaft, 'opaque_voxel');
          box(hx, 46, 7, hx + 1, 51, 13, steelDark, 'metallic_forged');
          box(hx, 44, 12, hx + 1, 52, 14, steelBlade, 'metallic_forged');
        }
      } else {
        // LEFT HAND: Compact Hand-Crossbow (`masked_axe`) OR Veteran off-hand parrying dagger (`hooded_dagger`)
        if (isMaskedAxe) {
          // Wooden tiller stock + forged steel crossbow prod & bolt (`metallic_forged`)
          box(hx - 1, 41, 5, hx + 1, 43, 13, woodHaft, 'opaque_voxel');
          box(hx - 6, 42, 11, hx + 6, 43, 13, steelDark, 'metallic_forged');
          box(hx, 43, 8, hx, 44, 16, steelBlade, 'metallic_forged');
        } else if (isVeteran) {
          box(hx - 1, 39, 6, hx + 1, 42, 8, brassBuckle, 'metallic_forged');
          box(hx, 40, 8, hx, 42, 15, steelBlade, 'metallic_forged');
        }
      }
    });
  }

  // 7. LEGS, WRAPPED SHIN-GAITERS & STURDY ROAD BOOTS FLUSH AT y = 0 (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 4.8;

    const xLegLo = Math.floor(hx) - 5;
    const xLegHi = Math.ceil(hx) + 5;
    part(`leg_${side}_upper`, 'pelvis', [hx, 44, 0], [xLegLo, 20, -6], [xLegHi, 51, 6], ({ rod }) => {
      rod(
        [
          [hx, 48.0, 0.0, 4.2],
          [hx, 44.5, 0.0, 3.9],
          [hx, 34.0, 0.5, 3.3],
          [hx, 24.5, 0.5, 2.9],
        ],
        (x, y, z) => ((y === 34 || y === 35) ? leatherDark(x, y, z) : trousersSlate(x, y, z)),
        'opaque_voxel',
      );
    });

    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 24.5, 0.5], [xLegLo, 4, -6], [xLegHi, 30, 6], ({ rod }) => {
      rod(
        [
          [hx, 24.5, 0.5, 2.85],
          [hx, 15.0, 0.0, 2.5],
          [hx, 5.5, 0.0, 2.4],
        ],
        (x, y, z) => {
          // Cross-wrapped shin gaiter bindings above leather boot cuff
          if (y >= 13 && y <= 21) return (y % 2 === 0 ? clothSand(x, y, z) : leatherDark(x, y, z));
          return leatherWorn(x, y, z);
        },
        'opaque_voxel',
      );
    });

    // Sturdy strapped leather road boot grounded flat at y = 0 (2-vox thick sole for LOD1 stability)
    part(`leg_${side}_foot`, `leg_${side}_lower`, [hx, 5.5, 0.0], [xLegLo, 0, -5], [xLegHi, 9, 9], ({ box, point }) => {
      const fx = Math.round(hx);
      box(fx - 2, 2, -2, fx + 2, 7, 4, leatherWorn, 'opaque_voxel');
      box(fx - 2, 0, -2, fx + 2, 1, 7, leatherDark, 'opaque_voxel');
      point(fx, 4, 4, brassBuckle(fx, 4, 4), 'metallic_forged');
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w8aOrig_build(idOrCtx = ASSET_ID, ctx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const resolvedId = isObj ? ASSET_ID : (idOrCtx || ASSET_ID);
  const resolvedCtx = isObj ? idOrCtx : (ctx || {});
  const handle = buildBanditBaseRig(resolvedId, resolvedCtx);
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

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.34, y: 0, z: -0.25 }),
  max: Object.freeze({ x: 0.34, y: 1.78, z: 0.38 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.270, 0.090),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.270, 0.090),
  makeSocket('back.high', 'torso', 0.0, 0.360, -0.162),
  makeSocket('head', 'head', 0.0, 0.252, 0.0),
]);

const BANDIT_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '险道劫匪',
  nameEn: 'Highway Bandit',
  lore: '埋伏于商道隘口、丘陵峡谷与林间小径的武装劫匪，头戴兜帽或蒙面巾，身着做旧皮甲、斜挎腰包与钱袋，持锻钢短刀、短斧或紧凑手弩，绑腿皮靴稳踏山路。',
  tags: ['fauna', 'creature', 'creature_family', 'bandit', 'biped', 'trade_road', 'hills', 'canyon', 'grove'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 3,
    maxHp: 38,
    ac: 13,
    speed: 9.6,
    abilities: { STR: 12, DEX: 14, CON: 12, INT: 10, WIS: 11, CHA: 10 },
    actions: ['quick_dagger_slash', 'bearded_axe_chop', 'ambush_bolt'],
    xpReward: 160,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildBanditBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      return rigHandle.animate(elapsed, animState);
    }
    return null;
  },
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, 0.072, 0.09]),
      max: Object.freeze([-0.018, 0.144, 0.126]),
    }),
    center: Object.freeze([-0.036, 0.108, 0.108]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'Round',
    irisHex: 0x6b5838,
    eyelidHex: 0x9c7858,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.036, 0.072, 0.09]),
      max: Object.freeze([0.09, 0.144, 0.126]),
    }),
    center: Object.freeze([0.054, 0.108, 0.108]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'Round',
    irisHex: 0x6b5838,
    eyelidHex: 0x9c7858,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '险道劫匪',
  nameEn: 'Highway Bandit',
  lore: '埋伏于商道隘口、丘陵峡谷与林间小径的武装劫匪，头戴兜帽或蒙面巾，身着做旧皮甲、斜挎腰包与钱袋，持锻钢短刀、短斧或紧凑手弩，绑腿皮靴稳踏山路。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'bandit',
    'biped',
    'trade_road',
    'hills',
    'canyon',
    'grove',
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
    declaredPrimitives: 16,
    maxVertices: 80000,
    declaredVertices: 42000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['fabric', 'forged_metal', 'eye_cornea', 'eyelid_skin']),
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
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'bandit',
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 38,
    ac: 13,
    speed: 9.6,
    abilities: Object.freeze({ STR: 12, DEX: 14, CON: 12, INT: 10, WIS: 11, CHA: 10 }),
    actions: Object.freeze(['quick_dagger_slash', 'bearded_axe_chop', 'ambush_bolt']),
    xpReward: 160,
  }),
  polymorphicInstance: BANDIT_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
  eyeSockets: EYE_SOCKETS,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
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
