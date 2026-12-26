/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_bandit_elite.js
 * Session 5 Phase 4 (Wave P4F09 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_bandit_elite` (pack_fauna_creature_families_expansion).
 *
 * Ironblade Bandit Captain Elite (铁刃强盗匪首):
 * - Burly highway raider captain (`trade_road` / `hills` / `canyon` / `grove`)
 *   sculpted with `VoxelV3RigKernel`, `AnatomyLoft`, and `JointConstraints`:
 *   broad studded leather cuirass with shaggy wolf-fur shoulder mantle,
 *   riveted iron-plated pauldrons (`metallic_forged`), crimson face mask,
 *   forged iron browband and plumed captain tricorne hat, billowing 3-segment
 *   wind-swept highwayman cloak (`tail_0` -> `tail_1` -> `tail_2`), bulging
 *   loot pouches at the waist, twin heavy curved forged-iron scimitars
 *   (`metallic_forged`) gripped in both gauntlets, and armored shin greaves
 *   over heavy boots resting strictly flush at y = 0.
 * - Directly binds Skill 13 `metallic_forged` and `opaque_voxel` material
 *   channels onto compiled mesh buffers, with strict `L = -X, R = +X`
 *   mirroring, detachable sockets (`hand.R`, `hand.L`, `back.high`, `head`),
 *   `biped` locomotor (`strideHz = 1.52`), and `motionFit` (`preset: 'humanoid'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  loftSocketPlug,
  sculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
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
        -0.06,
        0.16,
        0.16
      ],
      "max": [
        -0.02,
        0.2,
        0.18
      ]
    },
    "center": [
      -0.04,
      0.18,
      0.17
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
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
        0.04,
        0.16,
        0.16
      ],
      "max": [
        0.08,
        0.2,
        0.18
      ]
    },
    "center": [
      0.06,
      0.18,
      0.17
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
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


export const ASSET_ID = 'cfam_bandit_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['elite', 'raider_captain', 'highway_king']);
const FORMS = Object.freeze(['base', 'plumed_tricorne']);
const COATS = Object.freeze([null, 'canyon_dust', 'night_cloak']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'bandit',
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
        familyId: 'bandit',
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
  familyId: 'bandit',
  speciesId: 'bandit',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
  highTierVariants: Object.freeze([
    Object.freeze({
      id: 'raider_captain',
      labelZh: '铁刃强盗队长',
      labelEn: 'Raider Captain',
      look: Object.freeze({ familyId: 'bandit', rank: 'raider_captain', specialty: 'raider_captain', form: 'plumed_tricorne', regional: null }),
    }),
    Object.freeze({
      id: 'highway_king',
      labelZh: '险道匪王',
      labelEn: 'Highway King',
      look: Object.freeze({ familyId: 'bandit', rank: 'highway_king', specialty: 'highway_king', form: 'plumed_tricorne', regional: 'night_cloak' }),
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'bandit',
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
  'attack_claw_l',
  'attack_claw_r',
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
  idle: 'guard',
  strideHz: 1.52,
  sway: 0.052,
  lateral: 0.02,
  counter: 0.088,
  tailLag: 0.6,
  crestLag: 0.18,
  breathHz: 0.38,
  breath: 0.009,
  curiosity: 0.2,
  windup: 0.4,
  strike: 0.17,
  recovery: 0.44,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  emergentActions: Object.freeze(['yawn', 'doze']),
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.2, nightGlow: 0.0, moodTint: 'hazel' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Heavy booted foot pivots sit at y = 6 voxels (0.12m); soles rest strictly flush at y = 0.
// Head pivot sits at [0, 89, 3]; masked bandit brow sits at [0, 95, 12] -> local [0, 6, 9] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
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
      at: Object.freeze([0, 6 * VOXEL_SIZE, 9 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Evaluated surface painters (ALWAYS invoked immediately with (x, y, z) to produce concrete hex)
const leatherDarkPaint = paint('timber', 0x3b271c);
const leatherMidPaint = paint('timber', 0x5c3c28);
const leatherPouchPaint = paint('timber', 0x7c5333);
const cloakCharcoalPaint = paint('silk', 0x2a2b33);
const cloakDustPaint = paint('silk', 0x6b5642);
const cloakNightPaint = paint('silk', 0x1b1d26);
const scarfCrimsonPaint = paint('silk', 0x991b1b);
const furCollarPaint = paint('fur', 0x6e645c);
const skinWeatheredPaint = paint('plaster', 0xc99a74);
const steelBladePaint = paint('metal', 0x9aa4b0);
const ironPlatePaint = paint('metal', 0x454b54);
const brassRivetPaint = paint('metal', 0xc99a3c);

const PAL = Object.freeze({
  eyeWhite: 0xf1f5f9,
  eyePupil: 0x1c1917,
  plumeRed: 0xdc2626,
  plumeTip: 0xfca5a5,
  coinGold: 0xfacc15,
  bootSole: 0x1f1916,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'bandit', rank, specialty: null, form, regional };
}

function makeBanditShaders(look) {
  const isDust = look.regional === 'canyon_dust';
  const isNight = look.regional === 'night_cloak';

  const shadeCloak = (x, y, z) => {
    if (isDust) return cloakDustPaint(x, y, z);
    if (isNight) return cloakNightPaint(x, y, z);
    return cloakCharcoalPaint(x, y, z);
  };

  const shadeLeather = (x, y, z) => leatherMidPaint(x, y, z);

  const shadeIron = (x, y, z, isRivet = false) => (isRivet ? brassRivetPaint(x, y, z) : ironPlatePaint(x, y, z));

  return { shadeCloak, shadeLeather, shadeIron };
}

// Sturdy neck wrapped in crimson outlaw scarf (z = -4..7)
const NECK_PROFILE = axialProfile([
  [-4, 81.0, 5.2, 5.0],
  [0, 84.0, 4.8, 4.6],
  [3, 87.5, 4.5, 4.4],
  [7, 90.0, 4.2, 4.2],
]);

// Billowing 3-segment wind-swept highwayman cloak (`tail_0` -> `tail_1` -> `tail_2`)
const CLOAK_PROFILE = axialProfile([
  [-24, 12.0, 14.5, 2.2],
  [-20, 22.0, 13.6, 2.2],
  [-16, 33.0, 12.6, 2.4],
  [-12, 44.0, 11.6, 2.6],
  [-8, 52.0, 10.8, 2.8],
  [-4, 55.0, 10.0, 3.0],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.14, 0.16], ry: [-0.22, 0.22], rz: [-0.10, 0.10], bend: 0.18 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.20, 0.28], ry: [-0.32, 0.32], rz: [-0.14, 0.14], bend: 0.26 }),
    head: jointLimits('head', false, { rx: [-0.20, 0.28], ry: [-0.36, 0.36], rz: [-0.14, 0.14], bend: 0.28 }),
    // Billowing highwayman cloak
    tail_0: jointLimits('tail_0', false, { rx: [-0.14, 0.12], ry: [-0.18, 0.18], rz: [-0.10, 0.10], bend: 0.18 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.14, 0.12], ry: [-0.22, 0.22], rz: [-0.10, 0.10], bend: 0.22 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.16, 0.12], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.24 }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.62, 0.62], ry: [-0.28, 0.28], rz: [-0.24, 0.24], bend: 0.44 }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.62, 0.22], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.42 }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.62, 0.62], ry: [-0.28, 0.28], rz: [-0.24, 0.24], bend: 0.44 }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.62, 0.22], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.42 }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.46, 0.48], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.58], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.38 }),
    foot_L: jointLimits('foot_L', false, { rx: [-0.28, 0.28], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.24 }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.46, 0.48], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.58], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.38 }),
    foot_R: jointLimits('foot_R', false, { rx: [-0.28, 0.28], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.24 }),
  };
}

// Material-aware bone sculptor: binds `metallic_forged` and `opaque_voxel` directly onto mesh buffers
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'fabric') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const evalCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
      const safeMat = (m) => (typeof m === 'string' ? (m === 'metallic_forged' ? 'forged_metal' : m) : defaultMat);
      const point = (x, y, z, color, mat = defaultMat) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(mat));
      };
      const rod = (nodes, color, mat = defaultMat) => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x5c3c28,
            colorFn: fn,
            matKey: safeMat(mat),
            stepsPerSeg: 36,
          }
        );
      };
      const loft = (profile, start, end, shade, mat = defaultMat) => {
        const mk = safeMat(mat);
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx);
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, mk);
            }
          }
        }
      };
      draw({ point, rod, loft });
    });
  };
}

function buildBanditEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? ctx.look?.variant ?? ctx.look?.specialty ?? '').trim().toLowerCase();
  const isRaiderCapt = rawVariant === 'raider_captain';
  const isHighwayKing = rawVariant === 'highway_king';
  const look = normalizeLook(isHighwayKing ? { ...(ctx.look || {}), rank: 'highway_king', form: 'plumed_tricorne', regional: 'night_cloak' } : isRaiderCapt ? { ...(ctx.look || {}), rank: 'raider_captain', form: 'plumed_tricorne' } : ctx.look);
  const rigCtx = { ...ctx, lodLevel };
  const { shadeCloak, shadeLeather, shadeIron } = makeBanditShaders(look);
  const tallPlume = isRaiderCapt || isHighwayKing || look.form === 'plumed_tricorne' || look.rank === 'highway_king';

  const neck0Plug = loftSocketPlug(NECK_PROFILE, 0, -1, 0.32, 3);
  const tail0Plug = loftSocketPlug(CLOAK_PROFILE, -9, 1, 0.34, 2);
  const tail1Plug = loftSocketPlug(CLOAK_PROFILE, -15, 1, 0.36, 2);
  const tail2Plug = loftSocketPlug(CLOAK_PROFILE, -20, 1, 0.38, 2);

  const rigHandle = rig(id, VOXEL_SIZE, 'biped', rigCtx, {
    limits: buildJointLimits(),
    motionFit,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  // 1. PELVIS (heavy leather gunbelt, bulging loot pouches & coin sacks, rugged breeches, y = 34..54)
  partMat('pelvis', 'root', [0, 45, 0], [-16, 33, -12], [16, 56, 13], ({ point, rod }) => {
    for (let y = 37; y <= 54; y++) {
      const t = (y - 37) / 17;
      const rx = 11.2 + 1.6 * Math.sin(t * Math.PI);
      const rz = 8.4 + 1.4 * Math.sin(t * Math.PI);
      for (let x = -13; x <= 13; x++) {
        for (let z = -10; z <= 10; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d > 1.0) continue;
          const isBelt = y >= 48 && y <= 52 && d > 0.72;
          const isBuckle = isBelt && z >= 6 && Math.abs(x) <= 2;
          const col = isBuckle ? PAL.coinGold : isBelt ? leatherDarkPaint(x, y, z) : shadeCloak(x, y, z);
          point(x, y, z, col, 1);
        }
      }
    }
    // Bulging leather loot pouches & cinched gold-trimmed coin sacks strapped to both hips
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 12.0, 47.0, 4.0, 3.4],
          [s * 13.0, 42.5, 4.5, 3.8],
          [s * 12.5, 38.5, 4.0, 3.2],
        ],
        (x, y, z) => (y === 46 ? PAL.coinGold : leatherPouchPaint(x, y, z)),
        1
      );
    }
    // Front leather belt tasset flap (y = 35..48)
    for (let y = 35; y <= 48; y++) {
      for (let x = -4; x <= 4; x++) {
        const isTrim = Math.abs(x) === 4 || y === 35;
        point(x, y, 9, isTrim ? brassRivetPaint(x, y, 9) : shadeLeather(x, y, 9), 1);
      }
    }
  });

  // 2. TORSO (burly studded leather brigandine, forged iron chest plates & shaggy wolf-fur mantle collar, y = 51..87)
  partMat('torso', 'pelvis', [0, 53, 0], [-18, 50, -14], [18, 89, 14], ({ point, rod }) => {
    for (let y = 51; y <= 84; y++) {
      const t = (y - 51) / 33;
      const rx = 10.6 + 6.4 * Math.pow(t, 0.7) * (1 - 0.14 * Math.max(0, t - 0.84) * 5);
      const rz = 8.4 + 2.8 * Math.sin(t * Math.PI * 0.84);
      for (let x = -17; x <= 17; x++) {
        for (let z = -11; z <= 12; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d > 1.0) continue;

          // Forged iron brigandine chest bands & diagonal baldric buckle (`metallic_forged`)
          const isIronBand =
            z >= 6 && Math.abs(x) <= 11 && ((y >= 72 && y <= 75) || (y >= 63 && y <= 65));
          const isBaldricBuckle = z >= 7 && Math.abs(x - (y - 68) * 0.55) <= 1.2 && y >= 55 && y <= 80;
          if (isIronBand || isBaldricBuckle) {
            point(x, y, z, shadeIron(x, y, z, (x + y) % 5 === 0), 'forged_metal');
          } else {
            point(x, y, z, shadeLeather(x, y, z), 'fabric');
          }
        }
      }
    }
    // Shaggy wolf-fur mantle collar draped thickly across upper shoulders & back (y = 79..87)
    for (let x = -15; x <= 15; x++) {
      for (let z = -11; z <= 7; z++) {
        const d = (x * x) / 225 + ((z + 2) * (z + 2)) / 81;
        if (d >= 0.45 && d <= 1.0) {
          const yTop = 84 + Math.round(hash3(x, 84, z) * 2);
          for (let y = 79; y <= yTop; y++) {
            point(x, y, z, furCollarPaint(x, y, z), 'fabric');
          }
        }
      }
    }
    // Crimson outlaw neckerchief knotted at front throat
    rod(
      [
        [-5, 81, 8, 2.2],
        [0, 79, 10, 2.4],
        [5, 81, 8, 2.2],
      ],
      (x, y, z) => scarfCrimsonPaint(x, y, z),
      'fabric'
    );
    if (isRaiderCapt || isHighwayKing) {
      // Stolen gilded gold trophy chain draped across bandit captain's cuirass
      rod([[-10, 78, 8, 1.4], [0, 68, 12, 1.6], [10, 78, 8, 1.4]], PAL.coinGold, 'forged_metal');
      if (isHighwayKing) {
        rod([[-12, 74, 8, 1.3], [0, 61, 12, 1.5], [12, 74, 8, 1.3]], PAL.coinGold, 'forged_metal');
      }
    }
  });

  // 3. NECK_0 (sturdy neck wrapped in crimson outlaw scarf, z = 0..6)
  partMat('neck_0', 'torso', [0, 84, 1], [-7, 79, neck0Plug.from - 2], [7, 94, 9], ({ loft }) => {
    neck0Plug.draw(loft, () => scarfCrimsonPaint(0, 84, 1));
    loft(NECK_PROFILE, 0, 6, (x, y, z) => (y <= 86 ? scarfCrimsonPaint(x, y, z) : skinWeatheredPaint(x, y, z)));
  });

  // 4. HEAD (masked outlaw captain visage, forged iron browband & plumed highwayman tricorne hat)
  partMat('head', 'neck_0', [0, 89, 3], [-16, 86, -12], [16, 118, 16], ({ point, rod }) => {
    // Rugged head with crimson lower-face bandana mask & forged iron browband (y = 88..104, z = -4..11)
    for (let y = 88; y <= 104; y++) {
      const ty = (y - 88) / 16;
      const rx = 5.8 + 1.8 * Math.sin(ty * Math.PI);
      const rz = 6.2 + 1.4 * Math.sin(ty * Math.PI);
      for (let x = -8; x <= 8; x++) {
        for (let z = -5; z <= 11; z++) {
          const dz = z - 3.2;
          const d = (x * x) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d > 1.0) continue;

          // Forged iron browband/half-visor across forehead (y = 99..101)
          if (y >= 99 && y <= 101 && z >= 2) {
            point(x, y, z, shadeIron(x, y, z, Math.abs(x) === 4 || x === 0), 1);
          } else if (y <= 95 && z >= 2) {
            // Crimson outlaw face mask covering nose and chin
            point(x, y, z, scarfCrimsonPaint(x, y, z), 1);
          } else {
            point(x, y, z, skinWeatheredPaint(x, y, z), 1);
          }
        }
      }
    }
    // Sharp eyes peering between crimson mask & forged iron browband (Turn 24 eye_cornea / eyelid_skin)
    for (const s of [-1, 1]) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = 10; dz <= 11; dz++) {
          point(s * 3 + dx, 96, dz, skinWeatheredPaint, 'eyelid_skin');
          point(s * 3 + dx, 99, dz, skinWeatheredPaint, 'eyelid_skin');
        }
      }
      for (let dy = 97; dy <= 98; dy++) {
        point(s * 4, dy, 10, skinWeatheredPaint, 'eyelid_skin');
        point(s * 3, dy, 10, PAL.eyeWhite, 'eye_cornea');
        point(s * 3, dy, 11, dy === 97 ? PAL.eyePupil : PAL.eyeWhite, 'eye_cornea');
        point(s * 2, dy, 10, PAL.eyeWhite, 'eye_cornea');
        point(s * 2, dy, 11, PAL.eyeWhite, 'eye_cornea');
      }
    }

    // Wide cocked highwayman tricorne captain hat (y = 102..111, x = -13..+13, z = -10..14)
    for (let y = 102; y <= 106; y++) {
      for (let x = -13; x <= 13; x++) {
        for (let z = -10; z <= 14; z++) {
          const dz = z - 2;
          // Tricorne 3-cornered brim silhouette
          const ang = Math.atan2(dz, x);
          const rMax = 10.5 + 3.2 * Math.cos(3 * (ang - Math.PI * 0.5));
          const r = Math.hypot(x, dz);
          if (r <= rMax && (y === 102 || r >= rMax - 2.2)) {
            const isRim = r >= rMax - 1.3;
            point(x, y, z, isRim ? brassRivetPaint(x, y, z) : leatherDarkPaint(x, y, z), 1);
          }
        }
      }
    }
    // Hat crown dome
    for (let y = 103; y <= 110; y++) {
      const rx = 7.4 - (y - 103) * 0.35;
      const rz = 7.8 - (y - 103) * 0.35;
      for (let x = -8; x <= 8; x++) {
        for (let z = -6; z <= 10; z++) {
          if ((x * x) / (rx * rx) + ((z - 2) * (z - 2)) / (rz * rz) <= 1.0) {
            point(x, y, z, y === 104 ? scarfCrimsonPaint(x, y, z) : leatherDarkPaint(x, y, z), 1);
          }
        }
      }
    }
    // Bold sweeping crimson captain feather plume tucked into the left brim (+ twin plume on Highway King!)
    rod(
      [
        [-7.5, 105.0, 4.0, 1.5],
        [-11.0, 111.0, 0.0, 1.4],
        [-13.5, tallPlume ? 116.5 : 114.5, -5.5, 1.0],
      ],
      (x, y, z) => (y >= 113 ? PAL.plumeTip : PAL.plumeRed),
      'fabric'
    );
    if (isHighwayKing) {
      rod(
        [
          [7.5, 105.0, 4.0, 1.5],
          [11.0, 111.0, 0.0, 1.4],
          [13.5, 117.0, -5.5, 1.0],
        ],
        (x, y) => (y >= 113 ? PAL.coinGold : PAL.plumeRed),
        'fabric'
      );
    }
  });

  // 5-7. BILLOWING WIND-SWEPT HIGHWAYMAN CLOAK (`tail_0` -> `tail_1` -> `tail_2`)
  partMat('tail_0', 'pelvis', [0, 51, -9], [-14, 34, -17], [14, 58, tail0Plug.to + 2], ({ loft }) => {
    tail0Plug.draw(loft, () => cloakCharcoalPaint(0, 51, -9));
    loft(CLOAK_PROFILE, -15, -9, shadeCloak);
  });

  partMat('tail_1', 'tail_0', [0, 34, -15], [-15, 20, -22], [15, 39, tail1Plug.to + 2], ({ loft }) => {
    tail1Plug.draw(loft, () => cloakCharcoalPaint(0, 34, -15));
    loft(CLOAK_PROFILE, -20, -15, shadeCloak);
  });

  partMat('tail_2', 'tail_1', [0, 20, -20], [-16, 9, -26], [16, 25, tail2Plug.to + 2], ({ loft }) => {
    tail2Plug.draw(loft, () => cloakCharcoalPaint(0, 20, -20));
    loft(CLOAK_PROFILE, -24, -20, shadeCloak);
  });

  // 8-17. PAIRED RIVETED IRON PAULDRON ARMS + TWIN HEAVY CURVED SCIMITARS, GREAVE LEGS & HEAVY BOOTS AT y = 0
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xArmLo = s < 0 ? -31 : 11;
    const xArmHi = s < 0 ? -11 : 31;

    // Burly upper arm topped with heavy riveted forged-iron & leather shoulder pauldron (y = 53..88)
    partMat(`arm_${side}_upper`, 'torso', [s * 16, 78, 1], [xArmLo, 52, -9], [xArmHi, 89, 10], ({ rod }) => {
      rod(
        [
          [s * 15.0, 78.0, 1.0, 4.8],
          [s * 19.0, 68.0, 1.5, 4.3],
          [s * 20.0, 58.0, 2.0, 3.8],
        ],
        shadeLeather,
        1
      );
      // Heavy forged-iron riveted pauldron plate (`forged_metal`)
      rod(
        [
          [s * 17.5, 81.0, 1.0, 6.2],
          [s * 23.0, 79.0, 1.0, 5.4],
        ],
        (x, y, z) => shadeIron(x, y, z, (y === 82 || y === 76) && Math.abs(z) % 3 === 0),
        'forged_metal'
      );
    });

    // Forearm with leather bracer, gauntlet & HEAVY CURVED FORGED-IRON SCIMITAR (y = 32..63, z = -4..34)
    partMat(`arm_${side}_lower`, `arm_${side}_upper`, [s * 20, 58, 2], [xArmLo, 30, -5], [xArmHi, 63, 36], ({ point, rod }) => {
      rod(
        [
          [s * 20.0, 59.0, 2.0, 3.8],
          [s * 21.0, 49.5, 5.0, 3.6],
          [s * 21.0, 41.5, 8.0, 3.4],
        ],
        (x, y, z) => (y <= 47 ? leatherDarkPaint(x, y, z) : shadeLeather(x, y, z)),
        'fabric'
      );
      // Gloved fist gripping the scimitar hilt
      rod(
        [
          [s * 21.0, 41.0, 9.0, 2.9],
          [s * 21.0, 38.5, 11.5, 2.6],
        ],
        leatherDarkPaint,
        'fabric'
      );
      // Heavy curved forged-iron bandit scimitar (`forged_metal`) sweeping forward & upward
      for (let dy = -3; dy <= 3; dy++) {
        point(s * 21, 39 + dy, 13, brassRivetPaint(s * 21, 39 + dy, 13), 'forged_metal');
      }
      // Broad curved steel scimitar blade (z = 14..34)
      rod(
        [
          [s * 21.0, 39.0, 14.0, 1.6],
          [s * 21.5, 41.0, 21.0, 1.9],
          [s * 21.5, 45.0, 28.0, 1.7],
          [s * 21.0, 50.0, 34.0, 0.9],
        ],
        (x, y, z) => (y >= 46 || z >= 30 ? steelBladePaint(x, y, z) : shadeIron(x, y, z, false)),
        'forged_metal'
      );
    });

    // Legs (strict L = -X, R = +X)
    const xHip = s * 8;
    const xKnee = s * 9;
    const xFoot = s * 9;
    const xLegLo = Math.min(xHip, xFoot) - 6;
    const xLegHi = Math.max(xHip, xFoot) + 6;

    // Rugged breeches & leather thigh strap (y = 22..47)
    partMat(`leg_${side}_upper`, 'pelvis', [xHip, 44, 0], [xLegLo, 21, -8], [xLegHi, 48, 9], ({ rod }) => {
      rod(
        [
          [xHip, 45.0, 0.0, 5.2],
          [xKnee, 35.0, 1.0, 4.6],
          [xKnee, 25.0, 1.5, 4.0],
        ],
        (x, y, z) => (y === 34 || y === 35 ? leatherDarkPaint(x, y, z) : shadeCloak(x, y, z)),
        'fabric'
      );
    });

    // Armored forged-iron shin greave wrapping lower leg (`forged_metal`)
    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [xKnee, 25, 1], [xLegLo, 4, -8], [xLegHi, 28, 9], ({ rod }) => {
      rod(
        [
          [xKnee, 26.0, 1.5, 4.2],
          [xFoot, 16.0, 0.5, 3.8],
          [xFoot, 6.5, 0.0, 3.6],
        ],
        (x, y, z) => shadeIron(x, y, z, y === 24 || y === 12),
        'forged_metal'
      );
    });

    // Heavy iron-capped highwayman boot resting strictly flush at y = 0 (y = 0..7)
    partMat(`foot_${side}`, `leg_${side}_lower`, [xFoot, 6, 0], [xLegLo, 0, -7], [xLegHi, 9, 13], ({ point }) => {
      for (let y = 0; y <= 6; y++) {
        const rx = y <= 2 ? 4.2 : 3.6;
        const rz = y <= 2 ? 5.6 : 4.2;
        for (let dx = -5; dx <= 5; dx++) {
          for (let dz = -5; dz <= 8; dz++) {
            const zc = dz - 1.5;
            if ((dx * dx) / (rx * rx) + (zc * zc) / (rz * rz) <= 1.0) {
              const col =
                y === 0
                  ? PAL.bootSole
                  : dz >= 5 && y <= 3
                    ? ironPlatePaint(xFoot + dx, y, dz)
                    : leatherDarkPaint(xFoot + dx, y, dz);
              point(xFoot + dx, y, dz, col, 1);
            }
          }
        }
      }
    });
  }

  const handle = rigHandle.complete();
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

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildBanditEliteRig(ASSET_ID, ctx);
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

function _w8aOrig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildBanditEliteRig(id || ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.62, y: 0, z: -0.54 }),
  max: Object.freeze({ x: 0.62, y: 2.34, z: 0.72 }),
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
  makeRigidSocket('hand.R', 'arm_R_lower', 0.02, -0.38, 0.2),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.02, -0.38, 0.2),
  makeRigidSocket('back.high', 'torso', 0, 0.44, -0.26),
  makeRigidSocket('head', 'head', 0, 0.36, 0.04),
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

const BANDIT_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '铁刃强盗匪首',
  nameEn: 'Ironblade Bandit Captain Elite',
  lore: '盘踞于商道要冲、丘陵隘口、峡谷与林地的精英阶强盗匪首，体格魁梧精悍，肩披镶铁铆钉重皮护肩与狼毛披领，头戴覆面铁额箍与赤羽三角帽，腰悬沉甸战利品皮囊，双手挥舞重型锻铁弯刀，身着护胫重靴纵横劫掠。',
  tags: ['creature', 'fauna', 'bandit', 'biped', 'elite', 'trade_road', 'hills', 'canyon', 'grove'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 10,
    maxHp: 132,
    ac: 17,
    speed: 10.0,
    abilities: { STR: 17, DEX: 17, CON: 16, INT: 12, WIS: 13, CHA: 14 },
    actions: ['attack_claw_r', 'attack_claw_l', 'attack_charge', 'roar'],
    xpReward: 700,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildBanditEliteRig(ASSET_ID, {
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.14, 0.14]),
      max: Object.freeze([-0.02, 0.22, 0.18]),
    }),
    center: Object.freeze([-0.04, 0.18, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0x6b5838,
    eyelidHex: 0x9c7858,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.04, 0.14, 0.14]),
      max: Object.freeze([0.1, 0.22, 0.18]),
    }),
    center: Object.freeze([0.06, 0.18, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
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
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '铁刃强盗匪首',
  nameEn: 'Ironblade Bandit Captain Elite',
  lore: '盘踞于商道要冲、丘陵隘口、峡谷与林地的精英阶强盗匪首，体格魁梧精悍，肩披镶铁铆钉重皮护肩与狼毛披领，头戴覆面铁额箍与赤羽三角帽，腰悬沉甸战利品皮囊，双手挥舞重型锻铁弯刀，身着护胫重靴纵横劫掠。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'bandit', 'biped', 'elite', 'raider_captain', 'trade_road', 'hills', 'canyon', 'grove']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sockets: CREATURE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit,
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
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  archetype: BANDIT_ELITE_ARCHETYPE,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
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
