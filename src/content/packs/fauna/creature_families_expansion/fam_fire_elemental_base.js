/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_fire_elemental_base.js
 * Session 5 Phase 4 (Wave P4F08 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_fire_elemental_base` (pack_fauna_creature_families_expansion).
 *
 * Sculpted Fire Elemental (`火元素` / `Fire Elemental`):
 * - Incandescent spirit of concentrated flame magic (`caldera` / `lava_wastes`
 *   / `dungeon`) rising from a spiraling ember vortex base grounded flush at
 *   y = 0 across both LOD0 and LOD1 (`tail_0`, `tail_1`).
 * - Direct Skill 13 multi-material mesh buffer binding:
 *   - `emissive_rune`: blazing orange-gold flame core, molten basalt cracks,
 *     incandescent white-gold eyes, flame crown, and fiery fists.
 *   - `translucent_crystal`: licking outer flame aura and ember vortex sheath.
 *   - `stone`: charred volcanic basalt shoulder pauldrons, chest rock,
 *     and floating forearm rock rings.
 * - Strictly mirrored `L = -X, R = +X`, wired with `JointConstraints`
 *   (`jointLimits`) and `MOTION_FIT` (`preset: 'gel'`).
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
  clade: "amorphous_slime_elemental",
  archetype: "heavy_biped",
  intelligenceTier: "Medium",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5c2c18",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.7,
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
        -0.057,
        0.114,
        0.114
      ],
      "max": [
        -0.019,
        0.152,
        0.133
      ]
    },
    "center": [
      -0.038,
      0.133,
      0.1235
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "GlowingCore",
    "irisHex": "#fff0b8",
    "eyelidHex": "#3a2e2a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fff0b8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.038,
        0.114,
        0.114
      ],
      "max": [
        0.076,
        0.152,
        0.133
      ]
    },
    "center": [
      0.057,
      0.133,
      0.1235
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "GlowingCore",
    "irisHex": "#fff0b8",
    "eyelidHex": "#3a2e2a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fff0b8",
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


export const ASSET_ID = 'cfam_fire_elemental_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.019;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'solar_flare']);
const COATS = Object.freeze([null, 'blue_sulfur']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'fire_elemental',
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
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_breath',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.0,
  nightGlow: 0.95,
  moodTint: 'solar_flame',
});
export const INTELLIGENCE_TIER = 'Instinct';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 1.54,
  sway: 0.048,
  lateral: 0.032,
  counter: 0.085,
  tailLag: 0.50,
  crestLag: 0.24,
  breathHz: 0.54,
  breath: 0.018,
  curiosity: 0.24,
  windup: 0.28,
  strike: 0.16,
  recovery: 0.34,
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: Object.freeze({ pupilShape: 'GlowingCore', nocturnalDilate: 0.0, nightGlow: 0.95, moodTint: 'solar_flame' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -32.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -16.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -16.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 14.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'fire_elemental',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'fire_elemental', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'fire_elemental', rank: 'common', specialty: null, form: 'solar_flare', regional: null }),
    Object.freeze({ familyId: 'fire_elemental', rank: 'veteran', specialty: null, form: 'base', regional: 'blue_sulfur' }),
    Object.freeze({ familyId: 'fire_elemental', rank: 'veteran', specialty: null, form: 'solar_flare', regional: 'blue_sulfur' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'fire_elemental',
  speciesId: 'fire_elemental',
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
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Blazing orange-gold fire elemental with spiraling ember vortex base, charred basalt chest and shoulder plates, fiery arms, and white-hot eyes.',
    }),
    Object.freeze({
      key: 'common_solar_flare_plain',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'common', specialty: null, form: 'solar_flare', regional: null }),
      structuralSummary: 'Radiant solar-flare elemental with wider translucent flame tongues and intensified golden-white plasma core.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Elder caldera elemental sporting jagged obsidian-basalt shoulder spires and a taller roaring flame crown.',
    }),
    Object.freeze({
      key: 'veteran_solar_flare_plain',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'veteran', specialty: null, form: 'solar_flare', regional: null }),
      structuralSummary: 'Full veteran solar-flare silhouette with towering volcanic crown, heavy basalt spikes, and flaring plasma arms.',
    }),
    Object.freeze({
      key: 'common_base_blue_sulfur',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'common', specialty: null, form: 'base', regional: 'blue_sulfur' }),
      structuralSummary: 'Volcanic sulfur-vent fire elemental burning in vivid cobalt-cyan flame over charred basalt plates.',
    }),
    Object.freeze({
      key: 'common_solar_flare_blue_sulfur',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'common', specialty: null, form: 'solar_flare', regional: 'blue_sulfur' }),
      structuralSummary: 'Solar-flare blue-sulfur elemental with intense white-cyan plasma core and translucent azure flame sheath.',
    }),
    Object.freeze({
      key: 'veteran_base_blue_sulfur',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'veteran', specialty: null, form: 'base', regional: 'blue_sulfur' }),
      structuralSummary: 'Veteran sulfur-vent elemental with obsidian basalt pauldrons and tall cobalt fire crown.',
    }),
    Object.freeze({
      key: 'veteran_solar_flare_blue_sulfur',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'veteran', specialty: null, form: 'solar_flare', regional: 'blue_sulfur' }),
      structuralSummary: 'Full veteran blue-sulfur solar-flare elemental with blazing azure crown and jagged basalt spires.',
    }),
  ]),
  highTierVariants: Object.freeze([
    Object.freeze({
      id: 'cinder_colossus',
      labelZh: '烬岩熔核元素',
      labelEn: 'Cinder Colossus',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'veteran', specialty: 'cinder_colossus', form: 'solar_flare', regional: null }),
    }),
    Object.freeze({
      id: 'solar_inferno',
      labelZh: '日冕烈焰元素',
      labelEn: 'Solar Inferno',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'veteran', specialty: 'solar_inferno', form: 'solar_flare', regional: null }),
    }),
    Object.freeze({
      id: 'sulfur_pyre',
      labelZh: '蓝硫冥火元素',
      labelEn: 'Sulfur Pyre',
      look: Object.freeze({ familyId: 'fire_elemental', rank: 'veteran', specialty: 'sulfur_pyre', form: 'solar_flare', regional: 'blue_sulfur' }),
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 3,
  tip: 9,
  lipY: 75,
  throat: 0xff6b1a,
  palate: 0xff9e2c,
  tongue: 0xffe484,
  gum: 0x2e2420,
  teeth: 0xfff7d6,
  baleen: false,
});

const ELEMENTAL_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.24], ry: [-0.30, 0.30], rz: [-0.20, 0.20] }),
  tail_0: jointLimits('tail', false, { rx: [-0.24, 0.24], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
  tail_1: jointLimits('tail', false, { rx: [-0.26, 0.26], ry: [-0.40, 0.40], rz: [-0.26, 0.26] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.32, 0.32], rz: [-0.20, 0.20] }),
  neck_0: jointLimits('neck', false, { rx: [-0.34, 0.38], ry: [-0.44, 0.44], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.20, 0.92], ry: [-0.48, 0.48], rz: [-0.68, 0.32] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.20, 0.92], ry: [-0.48, 0.48], rz: [-0.32, 0.68] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.25, 0.20], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.25, 0.20], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  orb_L: jointLimits('orb_L', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.42, 0.42] }),
  orb_R: jointLimits('orb_R', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.42, 0.42] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const basaltChar = paint('ashlar', 0x2a2426);
const basaltEdge = paint('ashlar', 0x42383a);
const flameCoreOrange = paint('glaze', 0xff7a1a);
const flameGold = paint('glaze', 0xffc83b);
const flameDeepRed = paint('glaze', 0xd63218);
const flameBlueCore = paint('glaze', 0x26b5ff);
const flameBlueBright = paint('glaze', 0x8ae8ff);
const flameBlueDeep = paint('glaze', 0x1656c7);

const PAL = Object.freeze({
  whiteHot: 0xfff8dc,
  cyanHot: 0xe6fbff,
  emberAsh: 0x5c362e,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'fire_elemental',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'solar_flare' ? 'solar_flare' : 'base',
    regional: rawLook.regional === 'blue_sulfur' ? 'blue_sulfur' : null,
  };
}

function makeMaterialSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    if (dims.some((n) => n < 2 || n > 256)) throw RangeError('Split oversized bone ' + name);
    boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'stone') => {
        if (color == null || color === 0) return;
        const col = typeof color === 'function' ? color(x, y, z) : color;
        if (col != null && col !== 0) g.set(x - a, y - b, z - c, col, matKey);
      };
      const rod = (nodes, color, matKey = 'stone') => {
        const colorFn = typeof color === 'function'
          ? (lx, ly, lz) => color(lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'number' ? color : 0xff7a1a, colorFn, matKey, stepsPerSeg: 44 },
        );
      };
      const box = (x0, y0, z0, x1, y1, z1, colFn, matKey = 'stone') => {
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

export function buildFireElementalBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? ctx.look?.variant ?? ctx.look?.specialty ?? '').trim().toLowerCase();
  const isCinderColossus = rawVariant === 'cinder_colossus';
  const isSolarInferno = rawVariant === 'solar_inferno';
  const isSulfurPyre = rawVariant === 'sulfur_pyre';
  const isVeteran = isCinderColossus || isSolarInferno || isSulfurPyre || look.rank === 'veteran';
  const isSolar = isCinderColossus || isSolarInferno || isSulfurPyre || look.form === 'solar_flare';
  const isSulfur = isSulfurPyre || look.regional === 'blue_sulfur';

  const flameCore = isSulfur ? flameBlueCore : flameCoreOrange;
  const flameBright = isSulfur ? flameBlueBright : flameGold;
  const flameOuter = isSulfur ? flameBlueDeep : flameDeepRed;
  const hotPeak = isSulfur ? PAL.cyanHot : PAL.whiteHot;

  const flameGradient = (x, y, z) => {
    const r = Math.hypot(x, z);
    if (r <= 3.2 || (isSolar && ((x + y + z) & 3) === 0)) return flameBright(x, y, z);
    if (r >= 7.0) return flameOuter(x, y, z);
    return flameCore(x, y, z);
  };

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'floating_ethereal', rigCtx, {
    oral: ORAL_META,
    limits: ELEMENTAL_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      const a = String(clip || 'idle').toLowerCase();
      const alive = a === 'death' ? 0 : 1;
      if (n.name === 'pelvis' && (a === 'attack_charge' || a === 'attack') && n.pivotLocal) {
        const dz = n.position.z - n.pivotLocal.z;
        if (Math.abs(dz) > 0.42) n.position.z = n.pivotLocal.z + Math.sign(dz) * 0.42;
      }
      if (n.name === 'tail_0') {
        n.rotation.y += 0.18 * Math.sin(t * 3.0) * alive;
        n.rotation.z += 0.10 * Math.cos(t * 2.4) * alive;
      } else if (n.name === 'tail_1') {
        n.rotation.y += 0.24 * Math.sin(t * 3.0 - 0.8) * alive;
        n.rotation.z += 0.14 * Math.cos(t * 2.4 - 0.6) * alive;
      }
      if (a === 'roar' || a === 'special' || a === 'attack_breath') {
        const surge = 0.5 + 0.5 * Math.sin(t * 5.2);
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.84 * surge;
          n.rotation.z += (n.name === 'arm_L_upper' ? -0.34 : 0.34) * surge;
        } else if (n.name === 'head') {
          n.rotation.x -= 0.20 * surge;
        } else if (n.name === 'orb_L' || n.name === 'orb_R') {
          const sign = n.name === 'orb_L' ? -1 : 1;
          n.rotation.y += sign * 0.45 * Math.sin(t * 5.2);
          n.rotation.z += sign * 0.28 * Math.cos(t * 5.2);
        }
      } else if (a === 'attack_claw_l' && (n.name === 'arm_L_upper' || n.name === 'arm_L_lower')) {
        n.rotation.x -= 0.82 * Math.abs(Math.sin(t * 6.0));
      } else if (a === 'attack_claw_r' && (n.name === 'arm_R_upper' || n.name === 'arm_R_lower')) {
        n.rotation.x -= 0.82 * Math.abs(Math.sin(t * 6.0));
      }
    },
  });

  const part = makeMaterialSculptor(kernel.bone);

  // 1. PELVIS ([0, 32, 0]): Incandescent swirling waist core + translucent flame sheath
  part('pelvis', 'root', [0, 32, 0], [-10, 26, -10], [10, 42, 10], ({ rod, box }) => {
    rod(
      [
        [0, 27, 0, 5.2],
        [0, 34, 0, 6.4],
        [0, 41, 0, 7.2],
      ],
      flameGradient,
      'emissive_rune',
    );
    // Spiraling translucent outer flame bands wrapping waist
    box(-9, 28, -9, 9, 40, 9, (x, y, z) => {
      const r = Math.hypot(x, z);
      if (r < 6.4 || r > 8.6) return null;
      const angle = Math.atan2(z, x);
      const spiral = Math.sin(angle * 3 + y * 0.45);
      if (spiral < 0.25) return null;
      return [flameOuter(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');
  });

  // 2. SPIRALING EMBER FIRE-PILLAR VORTEX (`tail_0`, `tail_1` grounded flush at y = 0)
  part('tail_0', 'pelvis', [0, 27, 0], [-9, 11, -9], [9, 29, 9], ({ rod, box }) => {
    rod(
      [
        [0, 27, 0, 5.0],
        [1.2, 20, -0.8, 4.2],
        [-1.0, 12, 0.8, 3.6],
      ],
      flameGradient,
      'emissive_rune',
    );
    box(-8, 12, -8, 8, 26, 8, (x, y, z) => {
      const r = Math.hypot(x, z);
      const maxR = 4.5 + (y - 12) * 0.22;
      if (r < maxR - 1.6 || r > maxR + 0.6) return null;
      const spiral = Math.sin(Math.atan2(z, x) * 2 + y * 0.55);
      if (spiral < 0.20) return null;
      return [flameOuter(x, y, z), 'emissive_rune'];
    }, 'emissive_rune');
  });

  // Ground-contacting ember vortex pedestal at y = 0 (2-vox thick solid ring for LOD0/LOD1 stability)
  part('tail_1', 'tail_0', [0, 12, 0], [-10, 0, -10], [10, 14, 10], ({ rod, box }) => {
    rod(
      [
        [-1.0, 12, 0.8, 3.5],
        [0.6, 6, -0.4, 4.6],
        [0, 1, 0, 6.2],
      ],
      flameGradient,
      'emissive_rune',
    );
    // Solid charred volcanic ember ring & glowing flame base flush at y = 0..2
    box(-9, 0, -9, 9, 2, 9, (x, y, z) => {
      const r = Math.hypot(x, z);
      if (r > 8.6) return null;
      if (r <= 4.5) return [y === 0 ? flameCore(x, y, z) : flameBright(x, y, z), 'emissive_rune'];
      if (r <= 6.8) return [flameOuter(x, y, z), 'emissive_rune'];
      return [(x + z) % 2 === 0 ? basaltChar(x, y, z) : basaltEdge(x, y, z), 'stone'];
    }, 'stone');
  });

  // 3. TORSO ([0, 41, 0]): Blazing orange-gold flame core encased in charred volcanic basalt rock
  part('torso', 'pelvis', [0, 41, 0], [-17, 39, -12], [17, 74, 12], ({ rod, box }) => {
    // Incandescent inner flame torso (`emissive_rune`)
    rod(
      [
        [0, 41, 0, 7.2],
        [0, 52, 0, 9.6],
        [0, 63, 0, 11.0],
        [0, 69, 0, 6.8],
      ],
      flameGradient,
      'emissive_rune',
    );

    // Translucent outer flame aura licking up back & sides (`translucent_crystal`)
    box(-13, 44, -10, 13, 71, 10, (x, y, z) => {
      const r = Math.hypot(x / 11.5, z / 9.2);
      if (r < 0.86 || r > 1.08) return null;
      if (((x * 3 + y * 5 + z) & 7) > (isSolar ? 4 : 3)) return null;
      return [flameOuter(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');

    // Charred volcanic basalt chest rock armor with glowing lava seams (`stone` + `emissive_rune`)
    box(-9, 48, 5, 9, 66, 10, (x, y, z) => {
      if (Math.hypot(x / 9.0, (y - 57) / 9.2) > 1.02) return null;
      // Glowing molten core fracture running down chest center
      if (Math.abs(x) <= 1 && y >= 52 && y <= 63 && z >= 8) {
        return [hotPeak, 'emissive_rune'];
      }
      if (Math.abs(x) <= 2 && (y === 56 || y === 60) && z >= 8) {
        return [flameBright(x, y, z), 'emissive_rune'];
      }
      return [(x + y) % 4 === 0 ? basaltEdge(x, y, z) : basaltChar(x, y, z), 'stone'];
    }, 'stone');

    // Floating jagged charred basalt shoulder pauldrons (`stone` + glowing fissures)
    const spireTop = isCinderColossus ? 74 : isVeteran ? 73 : 70;
    for (const s of [-1, 1]) {
      const sx0 = s < 0 ? -16 : 9;
      const sx1 = s < 0 ? -9 : 16;
      box(sx0, 61, -6, sx1, spireTop, 6, (x, y, z) => {
        const cx = s * 12.5;
        const d = Math.hypot((x - cx) / 3.8, (y - 65) / 5.5, z / 5.2);
        if (d > 1.05) return null;
        if (y === 65 && Math.abs(z) <= 1) return [flameCore(x, y, z), 'emissive_rune'];
        return [y >= 68 ? basaltEdge(x, y, z) : basaltChar(x, y, z), 'stone'];
      }, 'stone');
      if (isCinderColossus) {
        // Towering obsidian basalt dorsal shoulder horns framing glowing fissures
        rod([[s * 12, 66, -2, 2.4], [s * 16, 73, -5, 1.1]], basaltEdge, 'stone');
      } else if (isSolarInferno) {
        // Blazing solar corona flare plumes arcing behind shoulders
        rod([[s * 10, 64, -4, 2.2], [s * 16, 73, -9, 1.0]], flameBright, 'emissive_rune');
      }
    }
  });

  // 4. NECK_0 ([0, 69, 0]): Rising incandescent plasma neck
  part('neck_0', 'torso', [0, 69, 0], [-5, 67, -5], [5, 76, 5], ({ rod }) => {
    rod(
      [
        [0, 68, 0, 4.4],
        [0, 74, 0, 3.8],
      ],
      flameBright,
      'emissive_rune',
    );
  });

  // 5. HEAD ([0, 74, 0]): Charred basalt visage, white-hot eyes & roaring flame crown
  part('head', 'neck_0', [0, 74, 0], [-8, 72, -7], [8, 94, 9], ({ rod, box, point }) => {
    // Inner glowing flame head core (`emissive_rune`)
    rod(
      [
        [0, 75, 0.5, 4.8],
        [0, 80, 0.5, 5.6],
        [0, 84, 0.0, 4.6],
      ],
      flameGradient,
      'emissive_rune',
    );

    // Sculpted charred basalt mask framing brow, cheekbones & jaw (`stone`)
    box(-6, 74, 2, 6, 84, 7, (x, y, z) => {
      if (Math.hypot(x / 5.8, (y - 79) / 5.2) > 1.04) return null;
      // Leave blazing furnace mouth & recessed eye slits (z >= 6) open in z = 7 basalt mask
      if (y >= 75 && y <= 77 && Math.abs(x) <= 2 && z >= 5) return [hotPeak, 'emissive_rune'];
      if (y >= 80 && y <= 81 && Math.abs(x) >= 2 && Math.abs(x) <= 3 && z >= 6) return null;
      if (z < 5 && Math.abs(x) < 4) return null;
      return [y >= 82 ? basaltEdge(x, y, z) : basaltChar(x, y, z), 'stone'];
    }, 'stone');

    // Blazing white-hot incandescent eyes recessed 1 voxel at z = 6 behind z = 7 basalt mask
    for (const s of [-1, 1]) {
      const ex = s * 3;
      const xLo = Math.min(ex, ex - s);
      const xHi = Math.max(ex, ex - s);
      box(xLo, 79, 6, xHi, 79, 7, basaltEdge, 'eyelid_skin');
      box(xLo, 82, 6, xHi, 82, 7, basaltEdge, 'eyelid_skin');
      box(ex, 80, 5, ex, 81, 6, hotPeak, 'eye_cornea');
      box(ex - s, 80, 5, ex - s, 81, 6, flameBright, 'eye_cornea');
    }

    // Towering flickering flame crown (`emissive_rune` inner spikes + `translucent_crystal` outer tongues)
    const crownH = isSolarInferno || isSulfurPyre ? 94 : isVeteran ? 93 : 90;
    for (const [cx, cz, hOff] of [[0, 0, 0], [-3, 1, -2], [3, 1, -2], [-2, -2, -3], [2, -2, -3]]) {
      const topY = Math.min(93, crownH + hOff);
      rod(
        [
          [cx, 84, cz, 2.0],
          [cx * 1.15, Math.round((84 + topY) * 0.5), cz - 0.5, 1.4],
          [cx * 1.25, topY, cz - 1.2, 0.8],
        ],
        (x, y, z) => (y >= topY - 2 ? hotPeak : flameBright(x, y, z)),
        'emissive_rune',
      );
      point(Math.round(cx), Math.min(94, topY + 1), Math.round(cz - 1), flameOuter(cx, topY, cz), 'emissive_rune');
    }
    if (isCinderColossus) {
      // Swept jagged volcanic basalt brow horns framing the furnace crown
      for (const s of [-1, 1]) {
        rod([[s * 5, 83, 2, 1.6], [s * 7, 90, -2, 0.9]], basaltEdge, 'stone');
      }
    }
  });

  // 5b. ORBITING EMBER SHARDS (`orb_L`, `orb_R`) tethered by blazing flame arcs to torso for floating_ethereal motion
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xLo = s < 0 ? -21 : 6;
    const xHi = s < 0 ? -6 : 21;
    part(`orb_${side}`, 'torso', [s * 11, 58, -4], [xLo, 50, -13], [xHi, 67, 2], ({ rod, box }) => {
      // Thick flame tether anchored solidly inside torso shoulder wall (single translucent_crystal channel)
      rod(
        [
          [s * 7.5, 57.5, -2.5, 2.0],
          [s * 11.8, 58.6, -5.0, 1.7],
          [s * 15.5, 60.0, -7.5, 1.4],
        ],
        flameOuter,
        'translucent_crystal',
      );
      const cx = s * 16;
      box(cx - 2, 56, -10, cx + 2, 64, -5, (x, y, z) => {
        if (Math.abs(x - cx) + Math.abs(z + 7.5) + Math.abs(y - 60) * 0.6 > 3.6) return null;
        return Math.abs(y - 60) <= 1 ? [hotPeak, 'translucent_crystal'] : [flameOuter(x, y, z), 'translucent_crystal'];
      }, 'translucent_crystal');
    });
  }

  // 6. BLAZING FLAME ARMS WITH FLOATING BASALT RINGS (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 13.0;
    const sxIn = s * 9.5;
    const elbowX = s * 15.0;

    part(`arm_${side}_upper`, 'torso', [sx, 62, 0.5], [Math.floor(Math.min(sxIn, elbowX)) - 5, 41, -5], [Math.ceil(Math.max(sxIn, elbowX)) + 5, 67, 6], ({ rod, box }) => {
      rod(
        [
          [sxIn, 62.5, 0.5, 3.8],
          [sx, 62.5, 0.5, 3.6],
          [elbowX, 53.0, 0.5, 3.1],
          [elbowX, 43.0, 1.0, 2.9],
        ],
        flameGradient,
        'emissive_rune',
      );
      // Floating basalt bicep rock ring (`stone`)
      const bx = Math.round((sx + elbowX) * 0.5);
      box(bx - 4, 51, -3, bx + 4, 55, 4, (x, y, z) => {
        const d = Math.hypot(x - bx, z - 0.5);
        if (d < 2.6 || d > 4.2) return null;
        return [basaltChar(x, y, z), 'stone'];
      }, 'stone');
    });

    part(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 44.5, 1.0], [elbowX - 5, 24, -4], [elbowX + 5, 47, 10], ({ rod, box }) => {
      rod(
        [
          [elbowX, 44.5, 1.0, 2.8],
          [elbowX, 36.0, 3.0, 3.2],
          [elbowX, 29.0, 5.0, 3.6],
        ],
        (x, y, z) => (y <= 32 ? flameBright(x, y, z) : flameCore(x, y, z)),
        'emissive_rune',
      );
      // Translucent fiery gauntlet aura & blazing flame claws (`translucent_crystal` + `emissive_rune`)
      const hx = Math.round(elbowX);
      box(hx - 4, 28, 1, hx + 4, 38, 8, (x, y, z) => {
        const d = Math.hypot(x - hx, z - 4.5);
        if (d < 3.0 || d > 4.4) return null;
        if (((x + y + z) & 3) > 1) return null;
        return [flameOuter(x, y, z), 'emissive_rune'];
      }, 'emissive_rune');

      // Basalt wrist cuff shard (`stone`)
      box(hx - 4, 38, 0, hx + 4, 41, 5, (x, y, z) => {
        const d = Math.hypot(x - hx, z - 2.5);
        if (d < 2.4 || d > 3.9) return null;
        return [basaltEdge(x, y, z), 'stone'];
      }, 'stone');

      // White-hot blazing claw tips
      for (const dx of [-2, 0, 2]) {
        box(hx + dx, 25, 6, hx + dx, 28, 8, hotPeak, 'emissive_rune');
      }
    });
  }

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip, opts) => {
    const res = baseAnimate(t, clip, opts);
    const p = handle.joints?.pelvis;
    if (p && p.pivotLocal && String(clip || '').toLowerCase().startsWith('attack')) {
      const dz = p.position.z - p.pivotLocal.z;
      if (Math.abs(dz) > 0.42) p.position.z = p.pivotLocal.z + Math.sign(dz) * 0.42;
    }
    return res;
  };
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w8aOrig_build(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const handle = buildFireElementalBaseRig(resolvedId, resolvedCtx);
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
  min: Object.freeze({ x: -0.38, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.38, y: 1.78, z: 0.24 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.30, 0.10),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.30, 0.10),
  makeSocket('head', 'head', 0.0, 0.28, 0.0),
  makeSocket('core', 'torso', 0.0, 0.24, 0.12),
]);

const FIRE_ELEMENTAL_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '火元素',
  nameEn: 'Fire Elemental',
  lore: '凝聚于火山口、熔岩荒原与炽热地牢的高浓度火魔力灵体，由接地螺旋余烬火柱升腾而起，身披浮空焦黑玄武岩胸甲与护肩，周身跃动炽烈橙金自发光烈焰与白炽火冠。',
  tags: ['fauna', 'creature', 'creature_family', 'fire_elemental', 'floating_ethereal', 'caldera', 'lava_wastes', 'dungeon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'floating_ethereal',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 6,
    maxHp: 64,
    ac: 14,
    speed: 10.4,
    abilities: { STR: 14, DEX: 16, CON: 15, INT: 8, WIS: 11, CHA: 10 },
    actions: ['searing_flame_strike', 'ember_vortex_surge', 'inferno_breath'],
    xpReward: 360,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildFireElementalBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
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
      min: Object.freeze([-0.057, 0.114, 0.114]),
      max: Object.freeze([-0.019, 0.152, 0.133]),
    }),
    center: Object.freeze([-0.038, 0.133, 0.1235]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'GlowingCore',
    irisHex: '#fff0b8',
    eyelidHex: '#3a2e2a',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.038, 0.114, 0.114]),
      max: Object.freeze([0.076, 0.152, 0.133]),
    }),
    center: Object.freeze([0.057, 0.133, 0.1235]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'GlowingCore',
    irisHex: '#fff0b8',
    eyelidHex: '#3a2e2a',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '火元素',
  nameEn: 'Fire Elemental',
  lore: '凝聚于火山口、熔岩荒原与炽热地牢的高浓度火魔力灵体，由接地螺旋余烬火柱升腾而起，身披浮空焦黑玄武岩胸甲与护肩，周身跃动炽烈橙金自发光烈焰与白炽火冠。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'fire_elemental',
    'floating_ethereal',
    'caldera',
    'lava_wastes',
    'dungeon',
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
    declaredPrimitives: 11,
    maxVertices: 80000,
    declaredVertices: 44000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['stone', 'emissive_rune', 'translucent_crystal', 'eye_cornea', 'eyelid_skin']),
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
    cameraFramingRatio: 0.85,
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
    rigCategory: 'floating_ethereal',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'fire_elemental',
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
  }),
  combatStats: Object.freeze({
    level: 6,
    maxHp: 64,
    ac: 14,
    speed: 10.4,
    abilities: Object.freeze({ STR: 14, DEX: 16, CON: 15, INT: 8, WIS: 11, CHA: 10 }),
    actions: Object.freeze(['searing_flame_strike', 'ember_vortex_surge', 'inferno_breath']),
    xpReward: 360,
  }),
  polymorphicInstance: FIRE_ELEMENTAL_ARCHETYPE_INSTANCE,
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
