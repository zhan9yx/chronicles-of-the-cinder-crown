/**
 * @file src/content/packs/fauna/creature_families_core/fam_bear_wild.js
 * Session 5 Priority 1 Creature Family Modeling - Forest Creek Mossback Bear Family (`bear`).
 *
 * Covers all 4 canonical FamilyCatalog looks (`adult` / `elder` x `base` / `broad_back`)
 * on one continuous axial-lofted plantigrade quadruped rig with recessed socket plugs
 * and sculpted ursine oral cavity.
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
import {
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bear_ursid",
  archetype: "heavy_biped",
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
      eyelidHex: "#3e3024",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#eba834",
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
        -0.16,
        0.08,
        0.24
      ],
      "max": [
        -0.1,
        0.12,
        0.28
      ]
    },
    "center": [
      -0.13,
      0.1,
      0.26
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#eba834",
    "eyelidHex": "#2c1d14",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#eba834",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.12,
        0.08,
        0.24
      ],
      "max": [
        0.18,
        0.12,
        0.28
      ]
    },
    "center": [
      0.15,
      0.1,
      0.26
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#eba834",
    "eyelidHex": "#2c1d14",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#eba834",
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


const ASSET_ID = 'cfam_bear_mossback_wild';
const ASSET_NAME_ZH = '林溪棕熊';
const ASSET_NAME_EN = 'Forest Creek Mossback Bear';
const ASSET_LORE_ZH =
  '多在林溪与幽林间独行觅食的厚背巨熊，肩背隆起并覆有林苔斑纹，遇人逼近常先低吼警告，护幼或退路受阻时会猛扑挥掌重击。';

const VOXEL_SIZE_METERS = 0.020;
const MAT_COAT_KEY = 'mat_cfam_bear_mossback_wild_coat';
const MAT_DETAIL_KEY = 'mat_cfam_bear_mossback_wild_detail';

const PLAIN_NAME_CHECK = validatePlainNaturalFaunaName(ASSET_NAME_ZH);
if (!PLAIN_NAME_CHECK.valid) {
  throw new Error(`Invalid plain natural fauna name "${ASSET_NAME_ZH}": ${PLAIN_NAME_CHECK.reason}`);
}

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'bear',
  ranks: Object.freeze(['adult', 'elder']),
  forms: Object.freeze(['base', 'broad_back']),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.16, 0.06, 0.24]),
      max: Object.freeze([-0.1, 0.16, 0.3]),
    }),
    center: Object.freeze([-0.13, 0.1, 0.26]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xa06424,
    eyelidHex: 0x2c1d14,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.06, 0.24]),
      max: Object.freeze([0.18, 0.16, 0.3]),
    }),
    center: Object.freeze([0.15, 0.1, 0.26]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xa06424,
    eyelidHex: 0x2c1d14,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  attackStyle: 'bear_maul',
  intelligenceTier: 'Low',
  eyeProfile: Object.freeze({
    pupilShape: 'Round',
    nocturnalDilate: true,
    nightGlow: 0.25,
    moodTint: Object.freeze([0.42, 0.26, 0.14]),
  }),
  eyeSockets: EYE_SOCKETS,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'forage',
  strideHz: 1.06,
  sway: 0.096,
  lateral: 0.022,
  counter: 0.078,
  tailLag: 0.44,
  crestLag: 0.25,
  breathHz: 0.42,
  breath: 0.011,
  curiosity: 0.12,
  windup: 0.54,
  strike: 0.22,
  recovery: 0.58,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.25,
  moodTint: Object.freeze([0.42, 0.26, 0.14]),
});

export const INTELLIGENCE_TIER = 'Low';

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);


const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);
const BEAR_SOLE_Y_M = Number((-6 * VOXEL_SIZE_METERS).toFixed(5));
const BEAR_SOLE_Z_M = Number((1 * VOXEL_SIZE_METERS).toFixed(5));

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, BEAR_SOLE_Y_M, BEAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, BEAR_SOLE_Y_M, BEAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, BEAR_SOLE_Y_M, BEAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, BEAR_SOLE_Y_M, BEAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((1 * VOXEL_SIZE_METERS).toFixed(5)), Number((23 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

export const DEFAULT_LOOK = Object.freeze({
  familyId: 'bear',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'bear_adult_base',
    look: DEFAULT_LOOK,
    summaryZh: '成年林溪棕熊：标准厚实圆桶肋廓、隆起肩峰、林苔斑驳鞍背与五爪跖行宽掌',
  }),
  Object.freeze({
    id: 'bear_adult_broad_back',
    look: Object.freeze({
      familyId: 'bear',
      rank: 'adult',
      specialty: null,
      form: 'broad_back',
      regional: null,
    }),
    summaryZh: '成年阔背苔熊：加宽胸肩廓形、高耸肩背肌峰与躯干臀背多层林苔覆毛板',
  }),
  Object.freeze({
    id: 'bear_elder_base',
    look: Object.freeze({
      familyId: 'bear',
      rank: 'elder',
      specialty: null,
      form: 'base',
      regional: null,
    }),
    summaryZh: '苍鬃老棕熊：霜灰颊颈厚鬃、眉弓吻梁旧战疤痕、右耳缺刻与脊线簇状古苔',
  }),
  Object.freeze({
    id: 'bear_elder_broad_back',
    look: Object.freeze({
      familyId: 'bear',
      rank: 'elder',
      specialty: null,
      form: 'broad_back',
      regional: null,
    }),
    summaryZh: '苍鬃阔背巨熊：重型阔肩厚胸、霜白颈鬃、多层厚苔背甲与历战眉吻疤脊',
  }),
]);

const PALETTES = Object.freeze({
  adult: Object.freeze({
    umberDeep: paint('fur', 0x332218),
    walnutSaddle: paint('fur', 0x4b3323),
    chestnutFlank: paint('fur', 0x674730),
    cinnamonHump: paint('fur', 0x7a563b),
    tawnyMuzzle: paint('fur', 0x9b7756),
    russetBelly: paint('fur', 0x563c2a),
    grizzleRuff: paint('fur', 0x8b6e55),
    mossDeep: paint('fur', 0x3f542d),
    mossCanopy: paint('fur', 0x58713c),
    lichenTip: paint('fur', 0x7b8f54),
    limbDark: paint('fur', 0x3a271c),
    limbUmber: paint('fur', 0x4f3626),
    padLeather: 0x221e1d,
    clawHorn: 0x2b2623,
    clawTip: 0x1a1716,
    noseBlack: 0x1c1a1b,
    nostrilDeep: 0x110f10,
    eyeAmber: 0xc98a2e,
    eyePupil: 0x161210,
    eyeRim: 0x241d1a,
    innerEar: 0x7d5d44,
    scarTissue: 0x8f7168,
    underCore: 0x3d2b1f,
    gum: 0x2e231c,
    palate: 0x7d3744,
    tongue: 0xd46773,
  }),
  elder: Object.freeze({
    umberDeep: paint('fur', 0x2f231b),
    walnutSaddle: paint('fur', 0x47362a),
    chestnutFlank: paint('fur', 0x5f4a3a),
    cinnamonHump: paint('fur', 0x745d4a),
    tawnyMuzzle: paint('fur', 0x9c856d),
    russetBelly: paint('fur', 0x4e3c2f),
    grizzleRuff: paint('fur', 0xb6aea0),
    mossDeep: paint('fur', 0x394f2a),
    mossCanopy: paint('fur', 0x536e3a),
    lichenTip: paint('fur', 0x879b63),
    limbDark: paint('fur', 0x35271f),
    limbUmber: paint('fur', 0x4a382c),
    padLeather: 0x211e1e,
    clawHorn: 0x332e29,
    clawTip: 0x1c1918,
    noseBlack: 0x1d1b1c,
    nostrilDeep: 0x111012,
    eyeAmber: 0xd2963b,
    eyePupil: 0x161210,
    eyeRim: 0x25201e,
    innerEar: 0x8f7b69,
    scarTissue: 0xa58980,
    underCore: 0x3b2e24,
    gum: 0x2e231c,
    palate: 0x7d3744,
    tongue: 0xd46773,
  }),
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function resolveBearMorph(ctx = {}) {
  const look = ctx.look ?? DEFAULT_LOOK;
  const elder = look.rank === 'elder';
  const broadBack = look.form === 'broad_back';
  return {
    elder,
    broadBack,
    pal: elder ? PALETTES.elder : PALETTES.adult,
  };
}

function buildBearSections({ elder, broadBack }) {
  const mass = elder ? 1.035 : 1.0;
  const barrelW = (broadBack ? 1.11 : 1.0) * mass;
  const hipW = (broadBack ? 1.07 : 1.0) * mass;
  const neckW = (broadBack ? 1.05 : 1.0) * (elder ? 1.07 : 1.0);
  const bodyH = (broadBack ? 1.03 : 1.0) * (elder ? 1.02 : 1.0);
  const humpExtra = (broadBack ? 1.7 : 0) + (elder ? 0.6 : 0);
  const headW = (elder ? 1.06 : 1.0) * (broadBack ? 1.02 : 1.0);
  const tailS = (broadBack ? 1.04 : 1.0) * (elder ? 1.03 : 1.0);

  return axialProfile([
    [-50, 36.8, 2.7 * tailS, 2.8 * tailS],
    [-44, 38.8, 3.6 * tailS, 3.7 * tailS],
    [-38, 40.8, 4.1 * tailS, 4.2 * tailS],
    [-32, 42.8, 4.4 * tailS, 4.5 * tailS],
    [-28, 44.0, 12.2 * hipW, 11.8 * bodyH],
    [-22, 43.8, 15.6 * hipW, 14.0 * bodyH],
    [-16, 43.2, 16.8 * hipW, 14.8 * bodyH],
    [-6, 42.4, 16.4 * barrelW, 14.5 * bodyH],
    [4, 41.8, 17.8 * barrelW, 16.0 * bodyH],
    [14, 42.8 + humpExtra * 0.35, 17.4 * barrelW, 17.2 + humpExtra * 0.65],
    [22, 43.6, 14.8 * neckW, 14.4 * bodyH],
    [28, 44.2, 13.6 * neckW, 13.0 * bodyH],
    [34, 44.9, 13.0 * neckW, 11.8],
    [38, 45.2, 13.2 * headW, 11.4],
    [44, 45.4, 11.2 * headW, 10.2],
    [49, 44.4, 8.0 * (elder ? 1.04 : 1.0), 6.8],
    [53, 44.2, 6.7 * (elder ? 1.03 : 1.0), 5.8],
    [57, 44.0, 5.1, 4.4],
  ]);
}

function makeBearCoatShader(pal, { elder, broadBack }) {
  return function coat(x, y, z, v, u) {
    const ax = Math.abs(u);
    // Stubby ursine tail tuft
    if (z < -31) {
      if (z <= -47) return pal.umberDeep(x, y, z);
      if (v > 0.42) return pal.walnutSaddle(x, y, z);
      return pal.chestnutFlank(x, y, z);
    }
    // Broad ursine skull & lighter tan muzzle mask
    if (z >= 34) {
      if (z >= 55 && y >= 45 && Math.abs(x) <= 3) return pal.noseBlack;
      if (z >= 47 && v < 0.56 && Math.abs(x) <= 5) return pal.tawnyMuzzle(x, y, z);
      if (elder && z <= 45 && ax > 0.68 && v < 0.32) return pal.grizzleRuff(x, y, z);
      if (v > 0.58) return elder && (x + z) % 3 === 0 ? pal.grizzleRuff(x, y, z) : pal.walnutSaddle(x, y, z);
      if (v < -0.35) return pal.russetBelly(x, y, z);
      return pal.chestnutFlank(x, y, z);
    }
    // Muscular neck & grizzled collar
    if (z >= 22) {
      if (v > 0.68 && ((x * 3 + z * 5) & 3) === 0) return pal.mossDeep(x, y, z);
      if (elder && (ax > 0.7 || (v > 0.35 && ((x + z) & 1) === 0))) return pal.grizzleRuff(x, y, z);
      if (v < -0.32) return pal.russetBelly(x, y, z);
      if (v > 0.45) return pal.walnutSaddle(x, y, z);
      return pal.cinnamonHump(x, y, z);
    }
    // Forest-moss dappled dorsal mantle across scapular hump, barrel back, and rump
    const mossBand = broadBack ? v > 0.52 : v > 0.66;
    if (mossBand && z >= -26 && z <= 21) {
      const pattern = Math.abs(Math.floor(x * 0.5) * 7 + Math.floor(z * 0.4) * 11) % 7;
      if (pattern <= (broadBack ? 3 : 1)) {
        return v > 0.82 ? pal.mossCanopy(x, y, z) : pal.mossDeep(x, y, z);
      }
      if (broadBack && pattern === 4 && v > 0.86) return pal.lichenTip(x, y, z);
    }
    if (elder && v > 0.38 && z >= 4 && z <= 21 && ((x + z) % 3 === 0)) {
      return pal.grizzleRuff(x, y, z);
    }
    if (z >= 8 && z <= 20 && v > 0.25) return pal.cinnamonHump(x, y, z);
    if (v > 0.48) return pal.walnutSaddle(x, y, z);
    if (v < -0.42) return pal.russetBelly(x, y, z);
    return pal.chestnutFlank(x, y, z);
  };
}

function sculptPlantigradeBearLimb(part, s, side, front, morph, sections) {
  const { elder, broadBack, pal } = morph;
  const tag = (front ? 'F' : 'B') + side;
  const legScale = (broadBack ? 1.06 : 1.0) * (elder ? 1.04 : 1.0);
  const zBase = front ? 14 : -18;
  const [bodyCy] = sections(zBase);
  const xHip = s * 14;
  const xMid = s * 15;

  const hip = [xHip, Math.round(bodyCy - 6), zBase];
  const midJoint = front
    ? [xMid, 21, zBase - 3]
    : [xMid, 21, zBase + 4];
  const ankle = front
    ? [xMid, 6, zBase]
    : [xMid, 6, zBase - 1];

  const xLo = evenLo(s < 0 ? -24 : 2);
  const xHi = s < 0 ? -2 : 24;

  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, evenLo(14), evenLo(zBase - 14)],
    [xHi, 50, zBase + 14],
    ({ rod, point }) => {
      const rTop = (front ? 6.1 : 6.5) * legScale;
      const rMid = (front ? 4.9 : 5.2) * legScale;
      rod(
        [
          [...hip, rTop],
          [
            Math.round((hip[0] + midJoint[0]) * 0.5),
            Math.round((hip[1] + midJoint[1]) * 0.5),
            zBase + (front ? -1 : 2),
            (rTop + rMid) * 0.53,
          ],
          [...midJoint, rMid],
        ],
        (x, y, z) => (Math.abs(x) < Math.abs(xMid) ? pal.russetBelly(x, y, z) : pal.chestnutFlank(x, y, z))
      );
      if (front) {
        // Heavy triceps & olecranon fur tuft
        rod(
          [
            [hip[0], hip[1] + 2, zBase - 2, 5.2 * legScale],
            [midJoint[0], midJoint[1] + 1, midJoint[2] - 3, 3.3 * legScale],
          ],
          pal.walnutSaddle
        );
      } else {
        // Massive ursine haunch & hamstring sweep
        rod(
          [
            [hip[0], hip[1] + 1, hip[2] - 4, 5.6 * legScale],
            [midJoint[0], midJoint[1] + 3, midJoint[2] - 4, 3.6 * legScale],
          ],
          pal.walnutSaddle
        );
      }
      point(hip[0], hip[1], hip[2], pal.underCore);
    }
  );

  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    midJoint,
    [xLo, evenLo(2), evenLo(zBase - 14)],
    [xHi, 30, zBase + 14],
    ({ rod, point }) => {
      rod(
        [
          [...midJoint, (front ? 4.8 : 5.0) * legScale],
          [xMid, 13, ankle[2] - 1, (front ? 4.3 : 4.4) * legScale],
          [...ankle, 4.0 * legScale],
        ],
        (x, y, z) => (y <= 11 ? pal.limbDark(x, y, z) : pal.limbUmber(x, y, z))
      );
      if (!front) {
        // Low plantigrade calcaneal heel tendon
        rod(
          [
            [xMid, 12, ankle[2] - 3, 2.8],
            [xMid, 7, ankle[2] - 4, 2.4],
          ],
          pal.limbDark
        );
      }
      point(midJoint[0], midJoint[1], midJoint[2], pal.underCore);
    }
  );

  const pawZ = ankle[2];
  const heelBack = front ? -3 : -5;
  part(
    `paw_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, evenLo(pawZ - 8)],
    [xHi, 14, pawZ + 12],
    ({ rod, point }) => {
      // Broad plantigrade wrist / tarsus bridge down to flat sole
      rod(
        [
          [...ankle, 4.0],
          [xMid, 3, pawZ + 1, 4.2],
          [xMid, 2, pawZ + 3, 3.9],
        ],
        pal.limbDark
      );
      if (!front) {
        // Elongated plantigrade bear heel cushion
        rod(
          [
            [...ankle, 3.4],
            [xMid, 2, pawZ - 3, 3.2],
          ],
          pal.limbDark
        );
      }
      // Flat plantigrade palmar / plantar leather sole strictly on y = 0..2
      for (let dz = heelBack; dz <= 5; dz += 1) {
        const halfW = dz <= -4 ? 2 : dz <= -2 ? 3 : 4;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          if (Math.abs(dx) === 4 && (dz <= -1 || dz === 5)) continue;
          const px = xMid + dx;
          const pz = pawZ + dz;
          point(px, 0, pz, pal.padLeather);
          point(px, 1, pz, dz >= 2 ? pal.limbDark(px, 1, pz) : pal.padLeather);
          if (Math.abs(dx) <= halfW - 1 && dz >= heelBack + 1 && dz <= 4) {
            point(px, 2, pz, pal.limbDark(px, 2, pz));
          }
        }
      }
      // Five broad ursine toes + 5 heavy curved non-retractile digging claws (strictly y >= 1)
      for (const toeDx of [-4, -2, 0, 2, 4]) {
        const outer = Math.abs(toeDx) === 4;
        const midToe = toeDx === 0;
        const tz = pawZ + (outer ? 4 : 5);
        const tx = xMid + toeDx;
        // Grounded digital pad & furry knuckle
        point(tx, 0, tz, pal.padLeather);
        point(tx, 1, tz, pal.limbDark(tx, 1, tz));
        point(tx, 2, tz, pal.limbUmber(tx, 2, tz));
        point(tx, 2, tz - 1, pal.limbUmber(tx, 2, tz - 1));
        // Heavy curved digging claw (face-connected orthogonal steps, y = 2 -> 1)
        const clawReach = front ? (midToe ? 3 : 2) : 2;
        point(tx, 2, tz + 1, pal.clawHorn);
        point(tx, 1, tz + 1, pal.clawHorn);
        point(tx, 1, tz + 2, clawReach === 3 ? pal.clawHorn : pal.clawTip);
        if (clawReach === 3) {
          point(tx, 1, tz + 3, pal.clawTip);
        }
      }
    }
  );
}

function sculptMatBone(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  if (dims.some((n) => n < 2 || n > 256)) throw RangeError('Split oversized bone ' + name);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color, matKey = 1) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, matKey, stepsPerSeg: 44 }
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
}

export function buildMossbackBearVisual(ctx = {}) {
  const morph = resolveBearMorph(ctx);
  const { elder, broadBack, pal } = morph;
  const sections = buildBearSections(morph);
  const coat = makeBearCoatShader(pal, morph);

  const hinge = [0, 44, 38];
  const mouth = oralSculpt(sections, {
    hinge,
    lip: () => 45,
    tip: 57,
    baleen: false,
    skin: coat,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });
  const part = sculptor(r);

  // Even axial pivots align cleanly with LOD1 (lodStep = 2) downsampling supercells
  const axialChain = [
    ['pelvis', 'root', -31, -7, -18],
    ['torso', 'pelvis', -6, 21, -6],
    ['neck_0', 'torso', 22, 33, 22],
    ['tail_0', 'pelvis', -37, -32, -32],
    ['tail_1', 'tail_0', -43, -38, -38],
    ['tail_2', 'tail_1', -50, -44, -44],
  ];

  for (const [name, parent, from, to, pivot] of axialChain) {
    const isTail = name.startsWith('tail');
    const bend = isTail ? 0.56 : name === 'torso' ? 0.36 : 0.54;
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(sections, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = sections(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-24), evenLo(18), zLo],
      [24, 68, zHi],
      ({ loft, rod, point }) => {
        plug?.draw(loft, (x, y, z, v) => (v < -0.35 ? pal.russetBelly(x, y, z) : pal.underCore));
        if (parent !== 'root') {
          const [cy, w, h] = sections(pivot);
          const hubR = Math.max(2.6, Math.min(w, h) - 0.5);
          const dir = isTail ? 1 : -1;
          const reach = isTail ? 4 : 5;
          const [pCy] = sections(pivot + dir * reach);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pivot + dir * reach, Math.max(2.3, hubR * 0.88)],
            ],
            pal.underCore
          );
        }

        loft(sections, from, to, coat);

        if (name === 'pelvis') {
          const [cyF, rxF, ryF] = sections(to);
          for (let step = 1; step <= 3; step++) {
            const zc = to + step;
            const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
            const rrx = Math.max(1, rxF * sc);
            const rry = Math.max(1, ryF * sc);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyF + dy), zc, pal.underCore);
                }
              }
            }
          }
          // Muscular gluteal haunch bosses integrating hind limbs
          const [hCy] = sections(-18);
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 11, hCy - 3, -18, 5.4],
                [s * 14, hCy - 5, -18, 4.8],
              ],
              pal.chestnutFlank
            );
          }
          if (broadBack) {
            // Layered forest-moss dorsal fur plates over lumbar & croup
            for (let z = -26; z <= -10; z += 6) {
              const [cy, rx, ry] = sections(z);
              for (const s of [-1, 1]) {
                rod(
                  [
                    [s * 3, cy + ry - 1.2, z + 1, 2.8],
                    [s * (rx * 0.52), cy + ry * 0.72, z - 2, 2.1],
                  ],
                  z % 12 === 0 ? pal.lichenTip : pal.mossCanopy
                );
              }
            }
          }
          if (elder) {
            // Raised ancient mossy spine shelf tufts along sacral midline
            for (let z = -24; z <= -10; z += 7) {
              const [cy, , ry] = sections(z);
              rod(
                [
                  [0, cy + ry - 1.4, z, 2.4],
                  [0, cy + ry + 1.8, z - 2, 1.4],
                ],
                pal.mossDeep
              );
            }
          }
        }

        if (name === 'torso') {
          // Scapular shoulder bosses & deep furry brisket keel
          const [sCy, , sRy] = sections(14);
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 11, sCy - 3, 14, 5.8],
                [s * 14, sCy - 5, 14, 5.0],
              ],
              pal.cinnamonHump
            );
          }
          rod(
            [
              [0, sCy - sRy + 2.5, 10, 4.0],
              [0, sCy - sRy - (elder ? 1.8 : 0.8), 18, elder ? 4.2 : 3.4],
            ],
            elder ? pal.grizzleRuff : pal.russetBelly
          );

          if (broadBack) {
            // Thick layered forest-moss dorsal fur plates & widened scapular mantle
            for (let z = -2; z <= 18; z += 5) {
              const [cy, rx, ry] = sections(z);
              const humpBoost = z >= 9 && z <= 18 ? 1.8 : 0.9;
              rod(
                [
                  [0, cy + ry - 1.4, z + 1, 3.4],
                  [0, cy + ry + humpBoost, z - 2, 2.2],
                ],
                pal.mossCanopy
              );
              for (const s of [-1, 1]) {
                rod(
                  [
                    [s * 5, cy + ry - 1.8, z + 1, 3.0],
                    [s * (rx * 0.64), cy + ry * 0.58, z - 2, 2.1],
                  ],
                  z >= 10 ? pal.lichenTip : pal.mossDeep
                );
              }
            }
          }

          if (elder) {
            // Raised mossy shelf tufts along spine & battle-scarred left shoulder ridge
            for (let z = 0; z <= 18; z += 6) {
              const [cy, , ry] = sections(z);
              rod(
                [
                  [0, cy + ry - 1.2, z, 2.5],
                  [0, cy + ry + (broadBack ? 2.8 : 2.0), z - 2, 1.4],
                ],
                pal.lichenTip
              );
            }
            const [scCy, scRx] = sections(13);
            rod(
              [
                [-Math.round(scRx - 1.5), scCy + 4, 16, 1.6],
                [-Math.round(scRx - 0.8), scCy - 1, 11, 1.5],
              ],
              pal.scarTissue
            );
          }
        }

        if (name === 'neck_0') {
          const [nCy, nRx, nRy] = sections(28);
          if (elder) {
            // Heavy grizzled elder neck ruff collar & throat mane (clear of pivot hinges)
            for (const s of [-1, 1]) {
              rod(
                [
                  [s * (nRx - 2.0), nCy + 2, 30, 3.8],
                  [s * (nRx + 1.8), nCy - 3, 25, 2.8],
                ],
                pal.grizzleRuff
              );
              rod(
                [
                  [s * (nRx - 3.0), nCy - nRy + 2.5, 30, 3.2],
                  [0, nCy - nRy - 2.0, 25, 2.5],
                ],
                pal.grizzleRuff
              );
            }
            rod(
              [
                [0, nCy + nRy - 1.2, 29, 2.4],
                [0, nCy + nRy + 1.8, 25, 1.4],
              ],
              pal.mossCanopy
            );
          } else if (broadBack) {
            // Moss-flecked thick neck crest bridging head into broad scapular hump
            rod(
              [
                [0, nCy + nRy - 1.4, 30, 2.8],
                [0, nCy + nRy + 1.2, 25, 2.0],
              ],
              pal.mossDeep
            );
          }
        }
      }
    );
  }

  // Broad ursine skull, vaulted palate, sealed pharynx, cheek ruffs, brow stop, and blunt rhinarium
  const [headPivotCy] = sections(34);
  const headPlug = loftSocketPlug(sections, 34, -1, 0.58, 2);
  sculptMatBone(
    r,
    'head',
    'neck_0',
    [0, Math.round(headPivotCy), 34],
    [evenLo(-22), evenLo(28), evenLo(Math.min(24, headPlug.from))],
    [22, 64, 60],
    ({ loft, rod, point, clear }) => {
      headPlug.draw(loft, pal.underCore);
      const [neckBackCy] = sections(29);
      rod(
        [
          [0, headPivotCy, 34, 10.2],
          [0, neckBackCy, 29, 9.2],
        ],
        pal.underCore
      );

      loft(sections, 34, 57, mouth.upper);
      mouth.dentition({ point }, true);

      // Heavy curved upper ursine canine fangs anchored laterally at x = +-4 (leaving central aperture open)
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 4; dy += 1) {
          point(s * 4, 45 - dy, 53, 0xf6deae);
          if (dy <= 2) point(s * 4, 45 - dy, 52, 0xf6deae);
        }
      }

      // Zygomatic cheek ruffs, rounded ursine supraorbital brows, and small deep-set amber bear eyes
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 10, 44, 42, elder ? 4.4 : 3.2],
            [s * (elder ? 14.5 : 12.2), 40, 38, elder ? 3.2 : 2.1],
          ],
          elder ? pal.grizzleRuff : pal.walnutSaddle
        );
        // Rounded ursine brow ridge above the forehead stop
        rod(
          [
            [s * 4, 52, 47, elder ? 2.6 : 2.1],
            [s * 7, 53, 44, elder ? 2.8 : 2.3],
          ],
          elder ? pal.grizzleRuff : pal.cinnamonHump
        );
        // Option B recessed ursine eye socket: clear outer recess, dark backing, 2x2x2 cornea, 2-vox brow overhang & lower shutter
        for (let dy = 49; dy <= 50; dy += 1) {
          for (let dz = 46; dz <= 47; dz += 1) {
            clear(s * 8, dy, dz);
            clear(s * 7, dy, dz);
          }
        }
        for (let dy = 48; dy <= 51; dy += 1) {
          for (let dz = 45; dz <= 47; dz += 1) {
            point(s * 5, dy, dz, 0x141012);
          }
        }
        for (let dy = 49; dy <= 50; dy += 1) {
          for (let dz = 46; dz <= 47; dz += 1) {
            const col = (dy === 50 && dz === 47) ? pal.eyePupil : pal.eyeAmber;
            point(s * 6, dy, dz, col, 'eye_cornea');
            point(s * 7, dy, dz, col, 'eye_cornea');
            point(s * 8, dy, dz, col, 'eye_cornea');
          }
        }
        for (let dz = 46; dz <= 48; dz += 1) {
          for (let by = 51; by <= 52; by += 1) {
            point(s * 7, by, dz, pal.eyeRim, 'eyelid_skin');
            point(s * 8, by, dz, pal.eyeRim, 'eyelid_skin');
          }
          point(s * 7, 48, dz, pal.eyeRim, 'eyelid_skin');
          point(s * 8, 48, dz, pal.eyeRim, 'eyelid_skin');
        }
      }

      // Broad squared ursine wet black rhinarium (strictly y >= 45 so open oral rays stay unobstructed)
      for (let x = -3; x <= 3; x += 1) {
        for (let y = 45; y <= 48; y += 1) {
          if (Math.abs(x) === 3 && y === 45) continue;
          point(x, y, 57, pal.noseBlack);
          if (y >= 46) point(x, y, 56, pal.noseBlack);
        }
      }
      point(-2, 47, 57, pal.nostrilDeep);
      point(2, 47, 57, pal.nostrilDeep);

      if (elder) {
        // Battle-scarred brow & diagonal muzzle bridge ridge on elder monarch bear
        strand(
          {
            set(lx, ly, lz, c) {
              point(lx, ly, lz, c);
            },
          },
          [
            [-4, 53, 46],
            [-3, 52, 47],
            [-2, 51, 48],
            [-1, 50, 49],
            [0, 50, 50],
            [1, 49, 51],
            [2, 49, 52],
          ],
          pal.scarTissue
        );
      }
    }
  );

  // Heavy U-trough ursine mandible with grooved pink tongue, molars, and interlocking lower canines
  part(
    'jaw',
    'head',
    hinge,
    [evenLo(-16), evenLo(28), evenLo(32)],
    [16, 48, 60],
    ({ loft, rod, point }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-5, 44, 38, 4], [5, 44, 38, 4]], mouth.meta.gum);
      const mandible = (z) => {
        const [cy, w, h] = sections(z);
        return [cy - 2.2, w * 0.96, h + 2.2];
      };
      loft(mandible, 41, 57, mouth.lower);
      mouth.dentition({ point }, false);

      // Interlocking lower ursine canine fangs at x = +-3
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 3; dy += 1) {
          point(s * 3, 41 + dy, 52, 0xf6deae);
        }
      }
      if (elder) {
        // Grizzled chin beard tuft under elder symphysis
        rod(
          [
            [0, 38, 49, 3.0],
            [0, 36, 44, 2.4],
          ],
          pal.grizzleRuff
        );
      }
    }
  );

  // Wide-set rounded ursine cup ears + 4 broad plantigrade five-clawed limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * 10, 54, 38];
    const earNotched = elder && s > 0;

    part(
      `ear_${side}`,
      'head',
      earPivot,
      [evenLo(s < 0 ? -18 : 6), evenLo(50), evenLo(32)],
      [s < 0 ? -6 : 18, 64, 44],
      ({ rod, point }) => {
        // Rounded semicircular bear pinna set wide on temporal crown
        rod(
          [
            [s * 10, 53, 38, 3.2],
            [s * 12.5, 57, 37.5, 3.4],
            [s * 13, 59, 37.5, 2.5],
          ],
          pal.umberDeep
        );
        // Cupped inner concha fur facing +Z
        rod(
          [
            [s * 10.5, 54, 39, 2.1],
            [s * 12.5, 57.5, 39, 2.0],
          ],
          elder ? pal.grizzleRuff : pal.innerEar
        );
        if (earNotched) {
          // Battle-worn notch on elder right helix while preserving single 6-connected component
          for (let z = 36; z <= 40; z += 1) {
            point(15, 57, z, 0);
            point(15, 58, z, 0);
          }
          strand(
            {
              set(lx, ly, lz, c) {
                point(lx, ly, lz, c);
              },
            },
            [
              [14, 56, 38],
              [14, 57, 38],
              [14, 58, 38],
            ],
            pal.scarTissue
          );
        }
      }
    );

    sculptPlantigradeBearLimb(part, s, side, true, morph, sections);
    sculptPlantigradeBearLimb(part, s, side, false, morph, sections);
  }

  return r.complete();
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.42, y: 0, z: -1.08 }),
  max: Object.freeze({ x: 0.42, y: 1.24, z: 1.08 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'fauna_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.38, y: 0, z: -0.96 }),
      max: Object.freeze({ x: 0.38, y: 1.22, z: 0.96 }),
    }),
  }),
  Object.freeze({
    id: `col_${ASSET_ID}_sense`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: true,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'fauna_proximity_trigger',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.22, z: 0.18 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'neck.collar',
    parentBoneId: 'neck_0',
    position: Object.freeze({ x: 0, y: 0.04, z: 0.1 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.36, z: 0.38 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 112,
  maxVertices: 6000,
  declaredVertices: 5800,
  maxDrawCalls: 3,
  declaredDrawCalls: 2,
  sharedMaterialKeys: Object.freeze([MAT_COAT_KEY, MAT_DETAIL_KEY]),
  instanced: false,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 36,
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze([MAT_COAT_KEY]),
  secondaryMaterialIds: Object.freeze([MAT_DETAIL_KEY]),
  fixedMaterialIds: Object.freeze([MAT_DETAIL_KEY]),
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  shoulderHeightMeters: 1.22,
  bodyLengthMeters: 2.16,
  totalLengthMeters: 2.16,
  sockets: SOCKETS,
  colliders: COLLIDERS,
  plainNamingVerified: true,
  animateStates: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'bear',
    'mossback_bear',
    'brown_bear',
    'solitary_omnivore',
    'quadruped',
    'forest_creek',
    'creature_family',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,

  createInstance() {
    return new NaturalFaunaSizeTierArchetypeBase({
      id: ASSET_ID,
      name: ASSET_NAME_ZH,
      nameEn: ASSET_NAME_EN,
      lore: ASSET_LORE_ZH,
      icon: ICON_RECIPE.recipeId,
      tags: [...this.tags],
      sizeTier: 'large_beast',
      bodySizeM: 2.16,
      rigCategory: 'quadruped',
      voxelSize: VOXEL_SIZE_METERS,
      habitatMedium: 'terrestrial',
      dietType: 'omnivore',
      boidsSpec: {
        minGroupSize: 1,
        maxGroupSize: 1,
        cruiseSpeedMps: 1.8,
        fleeBurstSpeedMps: 6.8,
      },
      alertAndEscapeSpec: {
        alertRadiusM: 14.0,
        fleeTriggerRadiusM: 6.5,
        safeResumeDistanceM: 22.0,
      },
      buildRigFn(_materials, _voxelSize, variantSeed = 0) {
        const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
        return buildMossbackBearVisual({ look: variant.look });
      },
    });
  },

  buildVisual(ctx = {}) {

    return _w7bAttachContracts(buildMossbackBearVisual(ctx));

  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
