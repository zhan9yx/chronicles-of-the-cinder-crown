/**
 * @file src/content/packs/fauna/creature_families_core/fam_wolf_pack.js
 * Session 5 Priority 1 Creature Family Modeling - Grey Wolf Pack Family (`wolf`).
 *
 * Covers all 4 canonical FamilyCatalog looks (`adult` / `young` x `base` / `high_ruff`)
 * plus alpine winter-coat pelage morphing on one continuous axial-lofted quadruped rig.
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
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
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
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f2b434",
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
        -0.112,
        0.064,
        0.176
      ],
      "max": [
        -0.08,
        0.096,
        0.208
      ]
    },
    "center": [
      -0.096,
      0.08,
      0.192
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "VerticalSlit",
    "irisHex": "#d99b26",
    "eyelidHex": "#2c2826",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d99b26",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.096,
        0.064,
        0.176
      ],
      "max": [
        0.128,
        0.096,
        0.208
      ]
    },
    "center": [
      0.112,
      0.08,
      0.192
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "VerticalSlit",
    "irisHex": "#d99b26",
    "eyelidHex": "#2c2826",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d99b26",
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


const ASSET_ID = 'cfam_wolf_grey_pack';
const ASSET_NAME_ZH = '林缘灰狼';
const ASSET_NAME_EN = 'Timberland Grey Wolf';
const ASSET_LORE_ZH =
  '沿林缘与丘陵兽径成群游猎的灰狼，铁灰鞍背与厚实胸鬃分明，善协同跟踪与合围牲畜，得手低伏护食，遇明火强击则知退放弃追逐。';

const VOXEL_SIZE_METERS = 0.016;
const MAT_COAT_KEY = 'mat_cfam_wolf_grey_pack_coat';
const MAT_DETAIL_KEY = 'mat_cfam_wolf_grey_pack_detail';

const PLAIN_NAME_CHECK = validatePlainNaturalFaunaName(ASSET_NAME_ZH);
if (!PLAIN_NAME_CHECK.valid) {
  throw new Error(`Invalid plain natural fauna name "${ASSET_NAME_ZH}": ${PLAIN_NAME_CHECK.reason}`);
}

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'wolf',
  ranks: Object.freeze(['adult', 'young']),
  forms: Object.freeze(['base', 'high_ruff']),
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.82,
  sway: 0.082,
  lateral: 0.014,
  counter: 0.058,
  tailLag: 1.12,
  crestLag: 0.36,
  breathHz: 0.66,
  breath: 0.007,
  curiosity: 0.14,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.46,
  anatomicalPreset: 'plantigrade',
  bendSign: -1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['groom', 'doze', 'yawn', 'play_bow']),
  eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: true, nightGlow: 0.54, moodTint: Object.freeze([0.94, 0.76, 0.22]) }),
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
  'attack_pounce',
  'attack_charge',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.54,
  moodTint: Object.freeze([0.94, 0.76, 0.22]),
});

export const INTELLIGENCE_TIER = 'Low';

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);
const WOLF_SOLE_Y_M = Number((-6 * VOXEL_SIZE_METERS).toFixed(5));
const WOLF_SOLE_Z_M = Number((2 * VOXEL_SIZE_METERS).toFixed(5));

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, WOLF_SOLE_Y_M, WOLF_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, WOLF_SOLE_Y_M, WOLF_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, WOLF_SOLE_Y_M, WOLF_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, WOLF_SOLE_Y_M, WOLF_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((2 * VOXEL_SIZE_METERS).toFixed(5)), Number((25 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

export const DEFAULT_LOOK = Object.freeze({
  familyId: 'wolf',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'wolf_adult_base',
    look: DEFAULT_LOOK,
    summaryZh: '成年普通灰狼：标准铁灰鞍背、厚实胸腹与对称直立狼耳',
  }),
  Object.freeze({
    id: 'wolf_adult_high_ruff',
    look: Object.freeze({
      familyId: 'wolf',
      rank: 'adult',
      specialty: null,
      form: 'high_ruff',
      regional: null,
    }),
    summaryZh: '成年高鬃头狼：多层厚实颈鬃与肩背立鬃、宽阔颊毛及左耳战痕缺口',
  }),
  Object.freeze({
    id: 'wolf_young_base',
    look: Object.freeze({
      familyId: 'wolf',
      rank: 'young',
      specialty: null,
      form: 'base',
      regional: null,
    }),
    summaryZh: '亚成年灰狼：修长收束胸肋、比例偏大的警觉耳廓与轻巧尾刷',
  }),
  Object.freeze({
    id: 'wolf_young_high_ruff',
    look: Object.freeze({
      familyId: 'wolf',
      rank: 'young',
      specialty: null,
      form: 'high_ruff',
      regional: null,
    }),
    summaryZh: '亚成年高鬃灰狼：修长身形配初生蓬松颈鬃、背脊逆毛与左耳浅缺痕',
  }),
]);

const PALETTES = Object.freeze({
  temperate: Object.freeze({
    saddleDark: paint('fur', 0x33373f),
    saddleSlate: paint('fur', 0x4b5059),
    agoutiFlank: paint('fur', 0x766e63),
    ochreShoulder: paint('fur', 0x8a7b68),
    creamBelly: paint('fur', 0xcac2b2),
    paleRuff: paint('fur', 0xdad3c4),
    legTawny: paint('fur', 0x83786a),
    legCream: paint('fur', 0xbcb3a3),
    carpalDark: 0x2e3138,
    padLeather: 0x242327,
    clawHorn: 0x1a191d,
    noseBlack: 0x1d1e22,
    nostrilDeep: 0x121316,
    eyeAmber: 0xe6a836,
    eyePupil: 0x181512,
    eyeRim: 0x252327,
    innerEar: 0xd5ccb9,
    scarTissue: 0x967570,
    underCore: 0x45423e,
    gum: 0x262426,
    palate: 0x7e3947,
    tongue: 0xd66874,
  }),
  winter: Object.freeze({
    saddleDark: paint('fur', 0x414852),
    saddleSlate: paint('fur', 0x5f6874),
    agoutiFlank: paint('fur', 0x8b9199),
    ochreShoulder: paint('fur', 0x9b9992),
    creamBelly: paint('fur', 0xdbe0e6),
    paleRuff: paint('fur', 0xe8ecf0),
    legTawny: paint('fur', 0x95989d),
    legCream: paint('fur', 0xd0d5dc),
    carpalDark: 0x3a404a,
    padLeather: 0x25262b,
    clawHorn: 0x1b1c20,
    noseBlack: 0x1e2025,
    nostrilDeep: 0x121418,
    eyeAmber: 0xecb242,
    eyePupil: 0x181512,
    eyeRim: 0x282b31,
    innerEar: 0xe2e6eb,
    scarTissue: 0x9f827e,
    underCore: 0x535860,
    gum: 0x262426,
    palate: 0x7e3947,
    tongue: 0xd66874,
  }),
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function resolveWolfMorph(ctx = {}) {
  const look = ctx.look ?? DEFAULT_LOOK;
  const rank = look.rank === 'young' ? 'young' : 'adult';
  const form = look.form === 'high_ruff' ? 'high_ruff' : 'base';
  const winter =
    ctx.winterCoat === true ||
    ctx.appearance?.biomeId === 'alpine_pine_ridge' ||
    look.regional === 'winter_coat';
  return {
    young: rank === 'young',
    highRuff: form === 'high_ruff',
    winter,
    pal: winter ? PALETTES.winter : PALETTES.temperate,
  };
}

function buildWolfSections({ young, highRuff, winter }) {
  const bodyW = (young ? 0.87 : 1.0) * (winter ? 1.04 : 1.0);
  const bodyH = (young ? 0.9 : 1.0) * (winter ? 1.03 : 1.0);
  const ruffW = (highRuff ? 1.12 : 1.0) * (winter ? 1.05 : 1.0);
  const ruffH = (highRuff ? 1.09 : 1.0) * (winter ? 1.04 : 1.0);
  const tailS = (young ? 0.84 : 1.0) * (highRuff ? 1.04 : 1.0) * (winter ? 1.04 : 1.0);
  const yDrop = young ? -1.4 : 0;

  return axialProfile([
    [-42, 29.6 + yDrop, 2.0 * tailS, 2.1 * tailS],
    [-38, 31.3 + yDrop, 3.5 * tailS, 3.7 * tailS],
    [-34, 33.0 + yDrop, 3.3 * tailS, 3.5 * tailS],
    [-30, 34.8 + yDrop, 3.8 * tailS, 4.0 * tailS],
    [-26, 36.5 + yDrop, 3.5 * tailS, 3.7 * tailS],
    [-22, 38.0 + yDrop, 3.9 * tailS, 4.1 * tailS],
    [-18, 39.2 + yDrop, 3.7 * Math.max(0.9, tailS), 3.9 * Math.max(0.9, tailS)],
    [-10, 38.6 + yDrop, 8.8 * bodyW, 8.3 * bodyH],
    [2, 38.0 + yDrop, 8.4 * bodyW, 8.2 * bodyH],
    [12, 36.6 + yDrop, 10.1 * bodyW, 10.5 * bodyH],
    [22, 36.0 + yDrop, 10.6 * bodyW * (highRuff ? 1.05 : 1.0), 11.5 * bodyH * (highRuff ? 1.04 : 1.0)],
    [28, 37.8 + yDrop, 9.7 * bodyW * ruffW, 10.0 * bodyH * ruffH],
    [34, 40.4 + yDrop, 10.0 * Math.max(0.95, bodyW) * ruffW, 9.6 * Math.max(0.95, bodyH) * ruffH],
    [40, 42.4 + yDrop * 0.4, 9.2 * (highRuff ? 1.07 : 1.0), 8.6 * (highRuff ? 1.05 : 1.0)],
    [46, 43.3 + yDrop * 0.25, 9.8 * (highRuff ? 1.06 : 1.0), 8.3],
    [52, 43.1 + yDrop * 0.15, 7.6, 6.6],
    [59, 42.5 + yDrop * 0.1, 5.8, 4.8],
    [65, 42.2, 3.9, 3.3],
  ]);
}

function makeCoatShader(pal, { highRuff }) {
  return function coat(x, y, z, v, u) {
    const ax = Math.abs(u);
    // Tail brush shading: dark supracaudal scent mark and black brush tip
    if (z < -17) {
      if (z <= -38) return pal.saddleDark(x, y, z);
      if (z >= -24 && z <= -20 && v > 0.52) return pal.saddleDark(x, y, z);
      if (v > 0.38) return pal.saddleSlate(x, y, z);
      if (v < -0.32) return pal.creamBelly(x, y, z);
      return pal.agoutiFlank(x, y, z);
    }
    // Head & muzzle facial mask
    if (z >= 40) {
      if (z >= 63 && y >= 43 && Math.abs(x) <= 2) return pal.noseBlack;
      if (z >= 52 && v > 0.36 && Math.abs(x) <= 4) return pal.saddleSlate(x, y, z);
      if (v < -0.15 || (z <= 50 && ax > 0.68 && v < 0.28)) return pal.paleRuff(x, y, z);
      if (v > 0.52) return pal.saddleDark(x, y, z);
      return pal.agoutiFlank(x, y, z);
    }
    // Neck ruff collar
    if (z >= 28) {
      if (v > 0.52) return highRuff ? pal.saddleDark(x, y, z) : pal.saddleSlate(x, y, z);
      if (v < -0.12 || (highRuff && ax > 0.72 && v < 0.22)) return pal.paleRuff(x, y, z);
      return pal.ochreShoulder(x, y, z);
    }
    // Torso saddle cape, tawny shoulder blaze, and cream chest/belly
    if (v > 0.56) return pal.saddleDark(x, y, z);
    if (v > 0.24 && z >= 6 && z <= 26) return pal.saddleSlate(x, y, z);
    if (v < -0.36) return pal.creamBelly(x, y, z);
    if (z >= 15 && z <= 27 && v < 0.24) return pal.ochreShoulder(x, y, z);
    return pal.agoutiFlank(x, y, z);
  };
}

function sculptDigitigradeLimb(part, s, side, front, morph, sections) {
  const { young, winter, pal } = morph;
  const tag = (front ? 'F' : 'B') + side;
  const legScale = (young ? 0.88 : 1.0) * (winter ? 1.05 : 1.0);
  const zBase = front ? 21 : -11;
  const [bodyCy] = sections(zBase);
  const xHip = s * (young ? 7 : 8);
  const xLimb = s * (young ? 8 : 9);

  const hip = [xHip, Math.round(bodyCy - 1), zBase];
  const midJoint = front
    ? [xLimb, 21, zBase - 5]
    : [xLimb, 22, zBase + 6];
  const hock = [xHip, 13, zBase - 3];
  const ankle = front
    ? [xHip, 6, zBase + 1]
    : [xHip, 6, zBase - 2];

  const xLo = s < 0 ? -18 : 0;
  const xHi = s < 0 ? 0 : 18;

  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, 16, evenLo(zBase - 12)],
    [xHi, 46, zBase + 12],
    ({ rod, point }) => {
      const rTop = (front ? 4.8 : 5.5) * legScale;
      const rMid = (front ? 3.5 : 3.8) * legScale;
      rod(
        [
          [...hip, rTop],
          [
            Math.round((hip[0] + midJoint[0]) * 0.5),
            Math.round((hip[1] + midJoint[1]) * 0.5),
            zBase + (front ? -2 : 2),
            (rTop + rMid) * 0.52,
          ],
          [...midJoint, rMid],
        ],
        (x, y, z) => (Math.abs(x) < Math.abs(xHip) ? pal.legCream(x, y, z) : pal.agoutiFlank(x, y, z))
      );
      if (front) {
        // Olecranon elbow prominence
        rod(
          [
            [...midJoint, 2.5],
            [midJoint[0], midJoint[1] + 1, midJoint[2] - 2, 1.8],
          ],
          pal.ochreShoulder
        );
      } else {
        // Biceps femoris haunch sweep
        rod(
          [
            [hip[0], hip[1] - 2, hip[2] - 3, 4.2 * legScale],
            [midJoint[0], midJoint[1] + 3, midJoint[2] - 3, 2.6 * legScale],
          ],
          pal.ochreShoulder
        );
      }
      point(hip[0], hip[1], hip[2], pal.underCore);
    }
  );

  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    midJoint,
    [xLo, 2, evenLo(zBase - 12)],
    [xHi, 28, zBase + 12],
    ({ rod, point }) => {
      if (front) {
        rod(
          [
            [...midJoint, 3.4 * legScale],
            [xHip, 13, zBase - 1, 2.7 * legScale],
            [...ankle, 2.5 * legScale],
          ],
          (x, y, z) => {
            if (z >= zBase && y <= 16 && Math.abs(x - xHip) <= 1) return pal.carpalDark;
            return Math.abs(x) < Math.abs(xHip) ? pal.legCream(x, y, z) : pal.legTawny(x, y, z);
          }
        );
      } else {
        // Digitigrade crus sloping back to high calcaneal hock, then vertical metatarsus
        rod(
          [
            [...midJoint, 3.6 * legScale],
            [...hock, 2.8 * legScale],
            [...ankle, 2.4 * legScale],
          ],
          (x, y, z) => (Math.abs(x) < Math.abs(xHip) ? pal.legCream(x, y, z) : pal.legTawny(x, y, z))
        );
        // Calcaneus / Achilles hock point
        rod(
          [
            [...hock, 2.2],
            [hock[0], hock[1] + 2, hock[2] - 2, 1.6],
          ],
          pal.saddleSlate
        );
      }
      point(midJoint[0], midJoint[1], midJoint[2], pal.underCore);
    }
  );

  const pawZ = ankle[2];
  part(
    `paw_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, evenLo(pawZ - 6)],
    [xHi, 12, pawZ + 10],
    ({ rod, point }) => {
      // Pastern slope from carpal/tarsal ankle into arched lupine paw
      rod(
        [
          [...ankle, 2.5],
          [xHip, 3, pawZ + 2, 2.9],
          [xHip, 2, pawZ + 4, 2.7],
        ],
        pal.legTawny
      );
      // Grounded metacarpal / metatarsal & 4 digital cushion pads strictly on y = 0..1
      for (let dz = 0; dz <= 5; dz += 1) {
        const halfW = dz >= 1 && dz <= 4 ? 3 : 2;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          if (Math.abs(dx) === 3 && (dz === 1 || dz === 4)) continue;
          const px = xHip + dx;
          const pz = pawZ + dz;
          point(px, 0, pz, pal.padLeather);
          point(px, 1, pz, dz >= 3 ? pal.legCream(px, 1, pz) : pal.padLeather);
        }
      }
      // Four arched wolf toes & dark keratin claws above ground (y = 1..2)
      for (const toeDx of [-2, -1, 1, 2]) {
        const outer = Math.abs(toeDx) === 2;
        const tz = pawZ + (outer ? 5 : 6);
        point(xHip + toeDx, 1, tz, pal.legCream(xHip + toeDx, 1, tz));
        point(xHip + toeDx, 2, tz - 1, pal.legTawny(xHip + toeDx, 2, tz - 1));
        point(xHip + toeDx, 0, tz, pal.padLeather);
        point(xHip + toeDx, 1, tz + 1, pal.clawHorn);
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
    draw({ point, rod, loft });
  });
}

export function buildTimberlandGreyWolfVisual(ctx = {}) {
  const morph = resolveWolfMorph(ctx);
  const { young, highRuff, winter, pal } = morph;
  const sections = buildWolfSections(morph);
  const coat = makeCoatShader(pal, morph);

  const hinge = [0, 42, 45];
  const mouth = oralSculpt(sections, {
    hinge,
    lip: () => 43,
    tip: 65,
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

  const axialChain = [
    ['pelvis', 'root', -17, 3, -8],
    ['torso', 'pelvis', 4, 27, 4],
    ['neck_0', 'torso', 28, 39, 28],
    ['tail_0', 'pelvis', -25, -18, -18],
    ['tail_1', 'tail_0', -33, -26, -26],
    ['tail_2', 'tail_1', -42, -34, -34],
  ];

  for (const [name, parent, from, to, pivot] of axialChain) {
    const isTail = name.startsWith('tail');
    const bend = isTail ? 0.52 : name === 'torso' ? 0.36 : 0.54;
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
      [-18, 16, zLo],
      [18, 58, zHi],
      ({ loft, rod, point }) => {
        plug?.draw(loft, (x, y, z, v) => (v < -0.35 ? pal.creamBelly(x, y, z) : pal.underCore));
        if (parent !== 'root') {
          const [cy, w, h] = sections(pivot);
          const hubR = Math.max(2.4, Math.min(w, h) - 0.6);
          const dir = isTail ? 1 : -1;
          const reach = name === 'neck_0' ? 5 : 3;
          const [pCy] = sections(pivot + dir * reach);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pivot + dir * reach, Math.max(2.1, hubR * 0.86)],
            ],
            pal.underCore
          );
        }

        loft(sections, from, to, coat);

        // Muscular hip/shoulder integration bosses
        if (name === 'pelvis') {
          const [hCy] = sections(-11);
          const hx = young ? 7 : 8;
          for (const s of [-1, 1]) {
            rod(
              [
                [s * (hx - 2), hCy - 1, -11, 4.2],
                [s * hx, hCy - 1, -11, 3.8],
              ],
              pal.agoutiFlank
            );
          }
          if (highRuff) {
            for (let z = -14; z <= 2; z += 4) {
              const [cy, , ry] = sections(z);
              rod(
                [
                  [0, cy + ry - 1, z, 2.0],
                  [0, cy + ry + 1.5, z - 2, 1.1],
                ],
                pal.saddleDark
              );
            }
          }
        }

        if (name === 'torso') {
          const [sCy] = sections(21);
          const sx = young ? 7 : 8;
          for (const s of [-1, 1]) {
            rod(
              [
                [s * (sx - 2), sCy, 21, 4.6],
                [s * sx, sCy - 1, 21, 4.0],
              ],
              pal.ochreShoulder
            );
          }
          // Deep brisket breastbone fur tuft
          const [bCy, , bRy] = sections(23);
          rod(
            [
              [0, bCy - bRy + 2, 20, 3.2],
              [0, bCy - bRy - (highRuff ? 2.2 : 0.8), 25, highRuff ? 3.4 : 2.2],
            ],
            pal.paleRuff
          );
          if (highRuff) {
            // Raised alpha dorsal hackle ridge along withers and saddle
            for (let z = 6; z <= 25; z += 3) {
              const [cy, , ry] = sections(z);
              const rise = z >= 16 ? 3.2 : 2.2;
              rod(
                [
                  [0, cy + ry - 1.2, z, 2.3],
                  [0, cy + ry + rise, z - 2, 1.2],
                ],
                pal.saddleDark
              );
            }
            // Layered shoulder cape flares
            for (const s of [-1, 1]) {
              rod(
                [
                  [s * 9, bCy + 1, 25, 3.2],
                  [s * 12, bCy - 2, 21, 1.8],
                ],
                pal.paleRuff
              );
            }
          }
          if (winter) {
            // Dense alpine winter flank guard-hair layering
            for (const s of [-1, 1]) {
              for (let z = 9; z <= 21; z += 6) {
                const [cy, rx] = sections(z);
                rod(
                  [
                    [s * (rx - 1.2), cy, z, 2.2],
                    [s * (rx + 0.8), cy - 2.5, z - 2, 1.3],
                  ],
                  pal.agoutiFlank
                );
              }
            }
          }
        }

        if (name === 'neck_0') {
          // Layered neck ruff collar (starting clear of z = 28..29 pivot hinge ring)
          for (const s of [-1, 1]) {
            const [nCy, nRx, nRy] = sections(35);
            rod(
              [
                [s * (nRx - 1.5), nCy + 1, 37, highRuff ? 3.5 : 2.4],
                [s * (nRx + (highRuff ? 2.2 : 0.7)), nCy - 2, 32, highRuff ? 2.5 : 1.6],
              ],
              pal.paleRuff
            );
            if (highRuff) {
              rod(
                [
                  [s * (nRx - 2), nCy - nRy + 2.5, 37, 3.0],
                  [0, nCy - nRy - 2.2, 32, 2.2],
                ],
                pal.paleRuff
              );
            }
          }
          if (highRuff) {
            for (let z = 32; z <= 38; z += 3) {
              const [cy, , ry] = sections(z);
              rod(
                [
                  [0, cy + ry - 1.2, z, 2.3],
                  [0, cy + ry + 2.8, z - 1, 1.2],
                ],
                pal.saddleDark
              );
            }
          }
        }

        if (isTail && (!young || winter || highRuff)) {
          const midZ = Math.round((from + to) * 0.5);
          const [tCy, tRx, tRy] = sections(midZ);
          for (const s of [-1, 1]) {
            point(s * Math.round(tRx), Math.round(tCy - 1), midZ, pal.agoutiFlank(s, tCy, midZ));
          }
          rod(
            [
              [0, tCy - tRy + 1.1, to - 2, 1.8],
              [0, tCy - tRy - (highRuff ? 1.2 : 0.6), from + 1, 1.3],
            ],
            name === 'tail_2' ? pal.saddleDark : pal.creamBelly
          );
        }
      }
    );
  }

  // Sculpt lupine skull, vaulted palate, sealed pharynx, cheek ruffs, amber eyes, and rhinarium
  const [headPivotCy] = sections(40);
  const headPlug = loftSocketPlug(sections, 40, -1, 0.58, 2);
  sculptMatBone(
    r,
    'head',
    'neck_0',
    [0, Math.round(headPivotCy), 40],
    [-18, 28, evenLo(Math.min(30, headPlug.from))],
    [18, 58, 68],
    ({ loft, rod, point }) => {
      headPlug.draw(loft, pal.underCore);
      const [neckBackCy] = sections(35);
      rod(
        [
          [0, headPivotCy, 40, 8.0],
          [0, neckBackCy, 35, 7.2],
        ],
        pal.underCore
      );

      loft(sections, 40, 65, mouth.upper);
      mouth.dentition({ point }, true);

      // Upper lupine canine fangs anchored into anterior maxilla gum
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 4; dy += 1) {
          point(s * 3, 44 - dy, 61, 0xf6deae);
          if (dy <= 2) point(s * 3, 44 - dy, 60, 0xf6deae);
        }
      }

      // Cheek ruffs, brow ridges, and amber-gold oblique lupine eyes
      for (const s of [-1, 1]) {
        // Cheek ruff flare (placed at z = 43..48 clear of the z = 40..41 neck hinge ring)
        rod(
          [
            [s * 8, 43, 48, highRuff ? 3.8 : 2.9],
            [s * (highRuff ? 12 : winter ? 10.5 : 9.6), 40, 43, highRuff ? 2.6 : 1.8],
          ],
          pal.paleRuff
        );
        // Supraorbital brow arch
        rod(
          [
            [s * 4, 48, 53, 2.0],
            [s * 6, 49, 49, 2.2],
          ],
          pal.agoutiFlank
        );
        // Amber wolf eye with dark orbital eyeliner and 2x2x2 cornea surviving LOD0 & LOD1
        for (let dx = 5; dx <= 7; dx += 1) {
          for (let dz = 51; dz <= 52; dz += 1) {
            point(s * dx, 48, dz, pal.eyeRim, 'eyelid_skin');
            point(s * dx, 45, dz, pal.eyeRim, 'eyelid_skin');
          }
        }
        for (let dx = 6; dx <= 7; dx += 1) {
          for (let dy = 46; dy <= 47; dy += 1) {
            for (let dz = 51; dz <= 52; dz += 1) {
              const col = dx === 7 && dy === 47 && dz === 51 ? pal.eyePupil : pal.eyeAmber;
              point(s * dx, dy, dz, col, 'eye_cornea');
            }
          }
        }
      }

      // Squared dark lupine rhinarium (strictly y >= 43 to preserve oral cavity aperture)
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 43; y <= 45; y += 1) {
          point(x, y, 65, pal.noseBlack);
          if (y >= 44) point(x, y, 64, pal.noseBlack);
        }
      }
      point(-1, 44, 65, pal.nostrilDeep);
      point(1, 44, 65, pal.nostrilDeep);

      // Alpha battle scar across muzzle bridge on high_ruff form
      if (highRuff) {
        for (let k = 0; k <= 4; k += 1) {
          point(-2 + k, 46, 55 + Math.floor(k * 0.5), pal.scarTissue);
        }
      }
    }
  );

  // Sculpt articulated lower mandible with U-trough floor, grooved pink tongue, and canines
  part('jaw', 'head', hinge, [-14, 30, 40], [14, 48, 66], ({ loft, rod, point }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-4.519, 42, 45, 4], [4.519, 42, 45, 4]], mouth.meta.gum);
    const mandible = (z) => {
      const [cy, w, h] = sections(z);
      return [cy - 2, w, h + 2];
    };
    loft(mandible, 48, 65, mouth.lower);
    mouth.dentition({ point }, false);

    // Interlocking lower canine fangs
    for (const s of [-1, 1]) {
      for (let dy = 0; dy <= 3; dy += 1) {
        point(s * 2, 40 + dy, 60, 0xf6deae);
      }
    }
  });

  // Upright triangular lupine ear pinnae + 4 digitigrade limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * 6, 49, 44];
    const earTipY = young ? 58 : 57;
    const earNotched = highRuff && s < 0;

    part(
      `ear_${side}`,
      'head',
      earPivot,
      [s < 0 ? -16 : 2, 46, 38],
      [s < 0 ? -2 : 16, 62, 50],
      ({ rod, point }) => {
        // Thick connected ear base & outer pinna shell
        rod(
          [
            [s * 6, 48, 44, 3.1],
            [s * (young ? 8.5 : 8), 53, 43, young ? 2.9 : 2.6],
            [s * (young ? 9.5 : 8.5), earTipY, 42, 1.5],
          ],
          pal.saddleDark
        );
        // Inner ear concha fur tuft facing +Z
        rod(
          [
            [s * 6, 49, 45, 2.1],
            [s * (young ? 8 : 7.5), 53, 44.5, 1.8],
            [s * (young ? 9 : 8), earTipY - 1, 43, 1.2],
          ],
          pal.innerEar
        );
        if (earNotched) {
          // Battle-scarred notched outer left helix with thickened scar rim (preserving 6-connectivity)
          for (let z = 41; z <= 45; z += 1) {
            point(-10, 54, z, 0);
            point(-9, 54, z, 0);
            point(-10, 55, z, 0);
          }
          strand(
            {
              set(lx, ly, lz, c) {
                point(lx, ly, lz, c);
              },
            },
            [
              [-8, 53, 43],
              [-8, 54, 43],
              [-8, 55, 42],
            ],
            pal.scarTissue
          );
        }
      }
    );

    sculptDigitigradeLimb(part, s, side, true, morph, sections);
    sculptDigitigradeLimb(part, s, side, false, morph, sections);
  }

  return r.complete();
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.216, y: 0, z: -0.864 }),
  max: Object.freeze({ x: 0.216, y: 0.944, z: 0.864 }),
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
      min: Object.freeze({ x: -0.184, y: 0, z: -0.736 }),
      max: Object.freeze({ x: 0.184, y: 0.84, z: 0.736 }),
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
    position: Object.freeze({ x: 0, y: 0.128, z: 0.096 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'neck.collar',
    parentBoneId: 'neck_0',
    position: Object.freeze({ x: 0, y: 0.032, z: 0.096 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.16, z: 0.288 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 108,
  maxVertices: 6000,
  declaredVertices: 5600,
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
  sizeTier: 'medium_herd_predator',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  shoulderHeightMeters: 0.76,
  bodyLengthMeters: 1.344,
  totalLengthMeters: 1.728,
  sockets: SOCKETS,
  colliders: COLLIDERS,
  plainNamingVerified: true,
  animateStates: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.112, 0.048, 0.176]),
      max: Object.freeze([-0.064, 0.112, 0.208]),
    }),
    center: Object.freeze([-0.096, 0.08, 0.192]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'VerticalSlit',
    irisHex: 0xd99b26,
    eyelidHex: 0x2c2826,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.048, 0.176]),
      max: Object.freeze([0.128, 0.112, 0.208]),
    }),
    center: Object.freeze([0.112, 0.08, 0.192]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'VerticalSlit',
    irisHex: 0xd99b26,
    eyelidHex: 0x2c2826,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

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
    'wolf',
    'grey_wolf',
    'pack_predator',
    'quadruped',
    'forest_edge',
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
      sizeTier: 'medium_herd_predator',
      bodySizeM: 1.344,
      rigCategory: 'quadruped',
      voxelSize: VOXEL_SIZE_METERS,
      habitatMedium: 'terrestrial',
      dietType: 'predator',
      boidsSpec: {
        minGroupSize: 3,
        maxGroupSize: 7,
        cruiseSpeedMps: 2.6,
        fleeBurstSpeedMps: 7.4,
      },
      alertAndEscapeSpec: {
        alertRadiusM: 16.0,
        fleeTriggerRadiusM: 8.5,
        safeResumeDistanceM: 24.0,
      },
      buildRigFn(_materials, _voxelSize, variantSeed = 0) {
        const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
        return buildTimberlandGreyWolfVisual({ look: variant.look });
      },
    });
  },

  buildVisual(ctx = {}) {

    return _w7bAttachContracts(buildTimberlandGreyWolfVisual(ctx));

  },
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
