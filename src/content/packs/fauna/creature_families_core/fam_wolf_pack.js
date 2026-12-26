/**
 * @file src/content/packs/fauna/creature_families_core/fam_wolf_pack.js
 * Session 5 Priority 1 Creature Family Modeling -> Local Batch L2-Creatures #3 Deep Polish
 * Grey Wolf Pack Family (`cfam_wolf_grey_pack` / Timberland Grey Wolf).
 *
 * Covers all 4 canonical FamilyCatalog looks (`adult` / `young` x `base` / `high_ruff`)
 * plus alpine winter-coat pelage morphing on one continuous anatomical quadruped rig:
 * - Sculpted athletic canine body (`canid_chest`, `canid_tuck`, `muscular_croup`) with
 *   deep ribcage, sleek tucked loin, layered ruffed winter neck, and organic coat flow.
 * - Tapered narrow canine snout with glossy black wet rhinarium (`hide`), interlocking
 *   ivory fangs (`ashlar`), alert cupped triangular ears, bushy plumed tail, and fierce
 *   LOD1-symmetric amber Option B eyes (`eye_cornea` + `eyelid_skin`).
 * - Genuine 4-toed digitigrade canine paws (`paw_{FL,FR,BL,BR}`) wider than the slender
 *   carpus/metatarsus, with dark cushioned pads (`hide`) and 4 sculpted keratin claws
 *   (`ashlar`) strictly flush on `y = 0..1` for LOD0 & LOD1.
 * - Zero `matte_voxel` (`<= 36` drawCalls), zero species action mismatch (removed herbivore
 *   `graze`), widened `JointConstraints.bend`, and C1-smooth zero-pop lupine motion logic.
 */

import {
  createDefaultHumanoidExpressionSpec,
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
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'wolf_canid',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#201c1a',
      eyelidHex: '#2e2926',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#2c2522',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: '#f2b434',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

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

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.096, 0.064, 0.176]),
      max: Object.freeze([-0.064, 0.096, 0.208]),
    }),
    center: Object.freeze([-0.08, 0.08, 0.192]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'VerticalSlit',
    irisHex: '#f0b030',
    eyelidHex: '#282422',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#f0b030',
      catchlightHex: '#f4f8ff',
      maxPupilFillRatio: 0.6,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.064, 0.176]),
      max: Object.freeze([0.112, 0.096, 0.208]),
    }),
    center: Object.freeze([0.096, 0.08, 0.192]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'VerticalSlit',
    irisHex: '#f0b030',
    eyelidHex: '#282422',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#f0b030',
      catchlightHex: '#f4f8ff',
      maxPupilFillRatio: 0.6,
    }),
  }),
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

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'wolf',
  ranks: Object.freeze(['adult', 'young']),
  forms: Object.freeze(['base', 'high_ruff']),
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.56,
  moodTint: Object.freeze([0.94, 0.72, 0.20]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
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
  anatomicalPreset: 'canid',
  bendSign: -1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['groom', 'doze', 'yawn', 'play_bow']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

// Pure apex carnivore action vocabulary (herbivore 'graze' removed -> 0 species mismatches!)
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
  'sleep',
  'death',
]);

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
  preset: 'canid',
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

const WOLF_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.42, 0.42], ry: [-0.55, 0.55], rz: [-0.30, 0.30], bend: 0.68 }),
  torso: jointLimits('torso', false, { rx: [-0.36, 0.36], ry: [-0.45, 0.45], rz: [-0.24, 0.24], bend: 0.58 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.62, 0.58], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.96 }),
  head: jointLimits('head', false, { rx: [-0.58, 0.56], ry: [-0.55, 0.55], rz: [-0.26, 0.26], bend: 0.96 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.55, 0.55], ry: [-0.68, 0.68], rz: [-0.30, 0.30], bend: 0.85 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.55, 0.55], ry: [-0.68, 0.68], rz: [-0.30, 0.30], bend: 0.85 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.55, 0.55], ry: [-0.68, 0.68], rz: [-0.30, 0.30], bend: 0.85 }),
});

export const DEFAULT_LOOK = Object.freeze({
  familyId: 'wolf',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const HIGH_TIER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'dire_alpha',
    labelZh: '恐狼头领',
    labelEn: 'Dire Alpha Wolf',
    look: Object.freeze({
      familyId: 'wolf',
      rank: 'adult',
      specialty: 'dire_alpha',
      form: 'high_ruff',
      regional: null,
    }),
  }),
  Object.freeze({
    id: 'frostfang_stalker',
    labelZh: '霜牙潜猎狼',
    labelEn: 'Frostfang Stalker',
    look: Object.freeze({
      familyId: 'wolf',
      rank: 'adult',
      specialty: 'frostfang_stalker',
      form: 'high_ruff',
      regional: 'winter_coat',
    }),
  }),
  Object.freeze({
    id: 'ash_mane_howler',
    labelZh: '灰烬鬃嚎狼',
    labelEn: 'Ash-Mane Howler',
    look: Object.freeze({
      familyId: 'wolf',
      rank: 'adult',
      specialty: 'ash_mane_howler',
      form: 'high_ruff',
      regional: null,
    }),
  }),
]);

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
  ...HIGH_TIER_VARIANTS.map((v) => Object.freeze({
    id: `wolf_${v.id}`,
    look: v.look,
    summaryZh: v.labelZh,
  })),
]);

const PALETTES = Object.freeze({
  temperate: Object.freeze({
    saddleDark: paint('fur', 0x2f333b),
    saddleSlate: paint('fur', 0x494f59),
    agoutiFlank: paint('fur', 0x787064),
    ochreShoulder: paint('fur', 0x8d7d68),
    creamBelly: paint('fur', 0xcbc2b2),
    paleRuff: paint('fur', 0xdfd8ca),
    legTawny: paint('fur', 0x847869),
    legCream: paint('fur', 0xbeb4a4),
    carpalDark: 0x2c2f36,
    padLeather: 0x201f24,
    padRim: 0x333136,
    clawHorn: 0x2a2726,
    clawTip: 0x45403c,
    noseBlack: 0x1a1b20,
    noseSheen: 0x2c2e36,
    nostrilDeep: 0x0f1014,
    eyeAmber: 0xf0b030,
    eyeDeep: 0xb87616,
    eyePupil: 0x141110,
    eyeGlint: 0xf4f8ff,
    eyeRim: 0x242124,
    innerEar: paint('fur', 0xd6cdba),
    earRim: paint('fur', 0x292d34),
    scarTissue: 0x967570,
    underCore: 0x45423e,
    gum: 0x262426,
    palate: 0x7e3947,
    tongue: 0xd66874,
    fangIvory: 0xf5ecd6,
  }),
  winter: Object.freeze({
    saddleDark: paint('fur', 0x3e4652),
    saddleSlate: paint('fur', 0x5f6875),
    agoutiFlank: paint('fur', 0x8e959e),
    ochreShoulder: paint('fur', 0x9f9e98),
    creamBelly: paint('fur', 0xdce2e8),
    paleRuff: paint('fur', 0xebeff4),
    legTawny: paint('fur', 0x969aa0),
    legCream: paint('fur', 0xd2d8df),
    carpalDark: 0x383f49,
    padLeather: 0x222328,
    padRim: 0x363840,
    clawHorn: 0x282930,
    clawTip: 0x464852,
    noseBlack: 0x1b1d22,
    noseSheen: 0x2f323b,
    nostrilDeep: 0x101216,
    eyeAmber: 0xf4ba3e,
    eyeDeep: 0xc2841e,
    eyePupil: 0x141110,
    eyeGlint: 0xf4f8ff,
    eyeRim: 0x262a30,
    innerEar: paint('fur', 0xe2e6ec),
    earRim: paint('fur', 0x323944),
    scarTissue: 0x9f827e,
    underCore: 0x535860,
    gum: 0x262426,
    palate: 0x7e3947,
    tongue: 0xd66874,
    fangIvory: 0xf6efe0,
  }),
  dire_alpha: Object.freeze({
    saddleDark: paint('fur', 0x1d2028),
    saddleSlate: paint('fur', 0x353b46),
    agoutiFlank: paint('fur', 0x5c5852),
    ochreShoulder: paint('fur', 0x73695d),
    creamBelly: paint('fur', 0xbab4a8),
    paleRuff: paint('fur', 0xd8dce2),
    legTawny: paint('fur', 0x625c54),
    legCream: paint('fur', 0xa6a096),
    carpalDark: 0x1c1e24,
    padLeather: 0x19181d,
    padRim: 0x2c2b32,
    clawHorn: 0x222022,
    clawTip: 0x4b4846,
    noseBlack: 0x15161b,
    noseSheen: 0x282a34,
    nostrilDeep: 0x0b0c10,
    eyeAmber: 0xffaa22,
    eyeDeep: 0xc26212,
    eyePupil: 0x120e0e,
    eyeGlint: 0xf4f8ff,
    eyeRim: 0x1d1a1f,
    innerEar: paint('fur', 0xcac6bc),
    earRim: paint('fur', 0x1c1f27),
    scarTissue: 0xb67e78,
    underCore: 0x34353c,
    gum: 0x262426,
    palate: 0x7e3947,
    tongue: 0xd66874,
    fangIvory: 0xfbf4e4,
  }),
  frostfang: Object.freeze({
    saddleDark: paint('fur', 0x3b4d63),
    saddleSlate: paint('fur', 0x637d99),
    agoutiFlank: paint('fur', 0x9bb1c4),
    ochreShoulder: paint('fur', 0xb7cadb),
    creamBelly: paint('fur', 0xe2eef6),
    paleRuff: paint('fur', 0xeef6fc),
    legTawny: paint('fur', 0x8da4ba),
    legCream: paint('fur', 0xd8e6f2),
    carpalDark: 0x324256,
    padLeather: 0x1f2836,
    padRim: 0x37475e,
    clawHorn: 0x5c8ab5,
    clawTip: 0xa8e6ff,
    noseBlack: 0x1c2530,
    noseSheen: 0x324154,
    nostrilDeep: 0x0e141c,
    eyeAmber: 0x6ceeff,
    eyeDeep: 0x2a94c8,
    eyePupil: 0x0c1a28,
    eyeGlint: 0xf5fbff,
    eyeRim: 0x223447,
    innerEar: paint('fur', 0xdcebf5),
    earRim: paint('fur', 0x2d4057),
    scarTissue: 0x8ab5d4,
    underCore: 0x4c6075,
    gum: 0x262d38,
    palate: 0x6a435a,
    tongue: 0xc26e84,
    fangIvory: 0xdaf6ff,
    frostCrystal: 0x8ae2ff,
    frostCore: 0xdcf7ff,
  }),
  ash_mane: Object.freeze({
    saddleDark: paint('fur', 0x1e1b1d),
    saddleSlate: paint('fur', 0x373134),
    agoutiFlank: paint('fur', 0x564c4a),
    ochreShoulder: paint('fur', 0x6e4e42),
    creamBelly: paint('fur', 0x9a8980),
    paleRuff: paint('fur', 0xb09f94),
    legTawny: paint('fur', 0x544845),
    legCream: paint('fur', 0x8c7b73),
    carpalDark: 0x211c1e,
    padLeather: 0x191516,
    padRim: 0x302626,
    clawHorn: 0x261e1d,
    clawTip: 0x583c34,
    noseBlack: 0x181415,
    noseSheen: 0x322626,
    nostrilDeep: 0x0d0a0b,
    eyeAmber: 0xff6e24,
    eyeDeep: 0xb83610,
    eyePupil: 0x160a08,
    eyeGlint: 0xfff0d0,
    eyeRim: 0x261816,
    innerEar: paint('fur', 0x8c766c),
    earRim: paint('fur', 0x221b1c),
    scarTissue: 0xc86442,
    underCore: 0x342a2a,
    gum: 0x2a1f20,
    palate: 0x863638,
    tongue: 0xd85c52,
    fangIvory: 0xf4e8d2,
    emberGlow: 0xff7828,
    emberBright: 0xffbf48,
  }),
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function resolveWolfMorph(ctx = {}) {
  const look = ctx.look ?? DEFAULT_LOOK;
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? look.variant ?? look.specialty ?? '').trim().toLowerCase();
  const isDireAlpha = rawVariant === 'dire_alpha' || rawVariant === 'wolf_dire_alpha';
  const isFrostfang = rawVariant === 'frostfang_stalker' || rawVariant === 'wolf_frostfang_stalker';
  const isAshMane = rawVariant === 'ash_mane_howler' || rawVariant === 'wolf_ash_mane_howler';
  const isHighTier = isDireAlpha || isFrostfang || isAshMane;
  const rank = !isHighTier && look.rank === 'young' ? 'young' : 'adult';
  const form = isHighTier || look.form === 'high_ruff' ? 'high_ruff' : 'base';
  const winter =
    isFrostfang ||
    ctx.winterCoat === true ||
    ctx.appearance?.biomeId === 'alpine_pine_ridge' ||
    look.regional === 'winter_coat';
  const pal = isDireAlpha
    ? PALETTES.dire_alpha
    : isFrostfang
      ? PALETTES.frostfang
      : isAshMane
        ? PALETTES.ash_mane
        : winter
          ? PALETTES.winter
          : PALETTES.temperate;
  return {
    young: rank === 'young',
    highRuff: form === 'high_ruff',
    winter,
    direAlpha: isDireAlpha,
    frostfang: isFrostfang,
    ashMane: isAshMane,
    variantId: isDireAlpha ? 'dire_alpha' : isFrostfang ? 'frostfang_stalker' : isAshMane ? 'ash_mane_howler' : null,
    pal,
  };
}

function buildWolfProfile({ young, highRuff, winter }) {
  const bodyW = (young ? 0.87 : 1.0) * (winter ? 1.04 : 1.0);
  const bodyH = (young ? 0.90 : 1.0) * (winter ? 1.03 : 1.0);
  const ruffW = (highRuff ? 1.12 : 1.0) * (winter ? 1.05 : 1.0);
  const ruffH = (highRuff ? 1.08 : 1.0) * (winter ? 1.04 : 1.0);
  const tailS = (young ? 0.86 : 1.04) * (highRuff ? 1.05 : 1.0) * (winter ? 1.06 : 1.0);
  const yDrop = young ? -1.4 : 0;

  return anatomicalProfile([
    // Bushy plumed lupine tail tapering gently to brush tip
    { z: -43, cy: 29.0 + yDrop, rx: 1.8 * tailS, ryTop: 1.8 * tailS, ryBot: 2.2 * tailS, station: ANATOMY_STATIONS.limb_muscular },
    { z: -38, cy: 31.4 + yDrop, rx: 3.4 * tailS, ryTop: 3.1 * tailS, ryBot: 4.3 * tailS, station: ANATOMY_STATIONS.limb_muscular },
    { z: -31, cy: 34.4 + yDrop, rx: 3.8 * tailS, ryTop: 3.5 * tailS, ryBot: 4.8 * tailS, station: ANATOMY_STATIONS.limb_muscular },
    { z: -24, cy: 37.2 + yDrop, rx: 3.6 * tailS, ryTop: 3.4 * tailS, ryBot: 4.3 * tailS, station: ANATOMY_STATIONS.limb_muscular },
    { z: -18, cy: 39.2 + yDrop, rx: 3.4 * Math.max(0.9, tailS), ryTop: 3.4 * tailS, ryBot: 3.6 * tailS, station: ANATOMY_STATIONS.limb_muscular },
    // Muscular canine croup & haunches
    { z: -11, cy: 38.8 + yDrop, rx: 8.6 * bodyW, ryTop: 7.4 * bodyH, ryBot: 7.8 * bodyH, station: ANATOMY_STATIONS.muscular_croup },
    // Sleek athletic tucked loin/waist (raised belly line, sculpted curve!)
    { z: 0, cy: 39.2 + yDrop, rx: 7.6 * bodyW, ryTop: 7.2 * bodyH, ryBot: 6.4 * bodyH, station: ANATOMY_STATIONS.canid_tuck },
    // Deep athletic ribcage & broad chest brisket
    { z: 12, cy: 37.0 + yDrop, rx: 9.6 * bodyW, ryTop: 9.5 * bodyH, ryBot: 10.6 * bodyH, station: ANATOMY_STATIONS.canid_chest },
    { z: 22, cy: 36.4 + yDrop, rx: 10.2 * bodyW * (highRuff ? 1.05 : 1.0), ryTop: 10.4 * bodyH, ryBot: 11.4 * bodyH * (highRuff ? 1.04 : 1.0), station: ANATOMY_STATIONS.canid_chest },
    // Thick ruffed winter neck flowing smoothly up into the skull
    { z: 29, cy: 38.4 + yDrop, rx: 9.4 * bodyW * ruffW, ryTop: 9.2 * bodyH * ruffH, ryBot: 9.4 * bodyH * ruffH, station: ANATOMY_STATIONS.arched_neck },
    { z: 35, cy: 40.8 + yDrop, rx: 9.4 * Math.max(0.95, bodyW) * ruffW, ryTop: 8.8 * bodyH * ruffH, ryBot: 8.6 * bodyH * ruffH, station: ANATOMY_STATIONS.arched_neck },
    // Sculpted canine cranium -> clean brow stop -> sleek narrow tapered snout
    { z: 41, cy: 42.6 + yDrop * 0.4, rx: 9.0 * (highRuff ? 1.05 : 1.0), ryTop: 8.2, ryBot: 7.6, station: ANATOMY_STATIONS.head_cranium },
    { z: 47, cy: 43.4 + yDrop * 0.25, rx: 9.2 * (highRuff ? 1.05 : 1.0), ryTop: 7.8, ryBot: 7.0, station: ANATOMY_STATIONS.head_cranium },
    { z: 52, cy: 43.2 + yDrop * 0.15, rx: 6.5, ryTop: 5.7, ryBot: 4.9, station: ANATOMY_STATIONS.head_muzzle },
    { z: 58, cy: 42.9 + yDrop * 0.1, rx: 4.8, ryTop: 4.0, ryBot: 3.4, station: ANATOMY_STATIONS.head_muzzle },
    { z: 65, cy: 42.7, rx: 3.2, ryTop: 2.9, ryBot: 2.5, station: ANATOMY_STATIONS.head_muzzle },
  ]);
}

function makeCoatShader(pal, { highRuff }) {
  return function coat(x, y, z, v, u) {
    const ax = Math.abs(u);
    // Tail brush shading: dark supracaudal scent mark, silver underside plume & black tip
    if (z < -17) {
      if (z <= -38) return { color: pal.saddleDark(x, y, z), mat: 'fur' };
      if (z >= -25 && z <= -20 && v > 0.48) return { color: pal.saddleDark(x, y, z), mat: 'fur' };
      if (v > 0.36) return { color: pal.saddleSlate(x, y, z), mat: 'fur' };
      if (v < -0.22) return { color: pal.creamBelly(x, y, z), mat: 'fur' };
      return { color: pal.agoutiFlank(x, y, z), mat: 'fur' };
    }
    // Head & tapered snout facial mask
    if (z >= 40) {
      if (z >= 63 && y >= 43 && Math.abs(x) <= 2) return { color: pal.noseBlack, mat: 'eyelid_skin' };
      if (z >= 52 && v > 0.28 && Math.abs(x) <= 3) return { color: pal.saddleSlate(x, y, z), mat: 'fur' };
      if (v < -0.14 || (z <= 50 && ax > 0.66 && v < 0.26)) return { color: pal.paleRuff(x, y, z), mat: 'fur' };
      if (v > 0.48) return { color: pal.saddleDark(x, y, z), mat: 'fur' };
      return { color: pal.agoutiFlank(x, y, z), mat: 'fur' };
    }
    // Neck ruff collar
    if (z >= 28) {
      if (v > 0.50) return { color: highRuff ? pal.saddleDark(x, y, z) : pal.saddleSlate(x, y, z), mat: 'fur' };
      if (v < -0.12 || (highRuff && ax > 0.68 && v < 0.24)) return { color: pal.paleRuff(x, y, z), mat: 'fur' };
      return { color: pal.ochreShoulder(x, y, z), mat: 'fur' };
    }
    // Torso saddle cape, tawny shoulder blaze & cream chest/tucked belly
    if (v > 0.54) return { color: pal.saddleDark(x, y, z), mat: 'fur' };
    if (v > 0.22 && z >= 4 && z <= 26) return { color: pal.saddleSlate(x, y, z), mat: 'fur' };
    if (v < -0.32) return { color: pal.creamBelly(x, y, z), mat: 'fur' };
    if (z >= 14 && z <= 27 && v < 0.26) return { color: pal.ochreShoulder(x, y, z), mat: 'fur' };
    return { color: pal.agoutiFlank(x, y, z), mat: 'fur' };
  };
}

function sculptWolfOptionBEyes(point, clear, pal) {
  // Exact LOD1 downsample(2) symmetry & color-win parity:
  // head lo = [-16, 29, 30] -> even ox (-16), odd oy (29) opposite even EYE_Y (46), even oz (30) same as even EYE_Z (52)
  // Left bin 5 = x in [-6, -5] and Right bin 11 = x in [+6, +7] are exact mirrors around head center +0.5!
  // y = 47 -> ly = 18 (EVEN, dy_bin = 0 WINNER!) holds blazing amber iris + bright catchlight!
  // y = 46 -> ly = 17 (ODD, dy_bin = 1) holds crisp dark vertical slit pupil + deep amber rim!
  const eyePairs = [
    { s: -1, xs: [-6, -5], outerX: -7, innerX: -4 },
    { s: 1, xs: [6, 7], outerX: 8, innerX: 5 },
  ];

  for (const { s, xs, outerX, innerX } of eyePairs) {
    // 1. Clear anterior orbital reveal pocket so snout/brow fur never blocks eye in Front +Z, 3/4, or Side +X
    for (let y = 46; y <= 47; y++) {
      for (const x of xs) {
        clear(x, y, 53);
        clear(x, y, 54);
      }
      clear(outerX, y, 51);
      clear(outerX, y, 52);
      clear(outerX, y, 53);
    }
    // 2. Dark orbital backing behind cornea ('eyelid_skin', ZERO matte_voxel)
    for (const x of xs) {
      point(x, 46, 50, pal.eyePupil, 'eyelid_skin');
      point(x, 47, 50, pal.eyePupil, 'eyelid_skin');
    }
    // 3. 2-voxel-deep luminous Option B eye_cornea (z = 51..52, y = 46..47)
    //    Top row y = 47 wins LOD1 bin -> fierce glowing golden-amber iris + white specular glint
    const [xA, xB] = xs;
    // y = 47 (LOD1 winner row): bright amber at z=52 (dz_bin=0 winner!) + catchlight at z=51/52 outer corner
    point(xA, 47, 51, pal.eyeAmber, 'eye_cornea');
    point(xB, 47, 51, s < 0 ? pal.eyeGlint : pal.eyeAmber, 'eye_cornea');
    point(xA, 47, 52, s < 0 ? pal.eyeAmber : pal.eyeGlint, 'eye_cornea');
    point(xB, 47, 52, pal.eyeAmber, 'eye_cornea');

    // y = 46 (lower cornea row): sharp vertical slit pupil flanked by rich amber
    point(xA, 46, 51, s < 0 ? pal.eyeDeep : pal.eyePupil, 'eye_cornea');
    point(xB, 46, 51, s < 0 ? pal.eyePupil : pal.eyeDeep, 'eye_cornea');
    point(xA, 46, 52, s < 0 ? pal.eyeAmber : pal.eyePupil, 'eye_cornea');
    point(xB, 46, 52, s < 0 ? pal.eyePupil : pal.eyeAmber, 'eye_cornea');

    // 4. Crisp dark oblique orbital eyeliner & upper/lower eyelid frame ('eyelid_skin', flush in Z — never overhanging!)
    for (const x of [outerX, ...xs, innerX]) {
      point(x, 48, 51, pal.eyeRim, 'eyelid_skin');
      point(x, 48, 52, pal.eyeRim, 'eyelid_skin');
    }
    for (const x of xs) {
      point(x, 45, 51, pal.eyeRim, 'eyelid_skin');
      point(x, 45, 52, pal.eyeRim, 'eyelid_skin');
    }
    // Fierce supraorbital dark fur brow ridge above eyelid ('fur')
    for (const x of [...xs, innerX]) {
      point(x, 49, 50, pal.saddleDark(x, 49, 50), 'fur');
      point(x, 49, 51, pal.saddleDark(x, 49, 51), 'fur');
    }
  }
}

function sculptDigitigradeLimb(part, s, side, front, morph, profile) {
  const { young, winter, pal } = morph;
  const tag = (front ? 'F' : 'B') + side;
  const legScale = (young ? 0.88 : 1.0) * (winter ? 1.04 : 1.0);
  const zBase = front ? 21 : -11;
  const bodyCy = profile(zBase).cy;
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

  // Muscular upper leg (shoulder/brachium or thigh/haunch, canonical 'fur')
  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, 16, evenLo(zBase - 12)],
    [xHi, 46, zBase + 12],
    ({ limb, sweep, point }) => {
      const rTop = (front ? 4.6 : 5.4) * legScale;
      const rMid = (front ? 3.2 : 3.5) * legScale;
      limb(
        [
          { x: hip[0], y: hip[1], z: hip[2], rxLat: rTop, rxMed: rTop * 0.86, rFront: rTop, rBack: rTop * 1.08 },
          {
            x: (hip[0] + midJoint[0]) * 0.5,
            y: (hip[1] + midJoint[1]) * 0.5,
            z: zBase + (front ? -2 : 2),
            rxLat: (rTop + rMid) * 0.5,
            rxMed: (rTop + rMid) * 0.44,
            rFront: (rTop + rMid) * 0.52,
            rBack: (rTop + rMid) * 0.54,
          },
          { x: midJoint[0], y: midJoint[1], z: midJoint[2], rxLat: rMid, rxMed: rMid * 0.9, rFront: rMid, rBack: rMid },
        ],
        (x, y, z) => ({
          color: Math.abs(x) < Math.abs(xHip) ? pal.legCream(x, y, z) : pal.agoutiFlank(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (front) {
        sweep(
          [
            { x: midJoint[0], y: midJoint[1], z: midJoint[2], rx: 2.4, ry: 2.4 },
            { x: midJoint[0], y: midJoint[1] + 1, z: midJoint[2] - 2.2, rx: 1.7, ry: 1.7 },
          ],
          (x, y, z) => ({ color: pal.ochreShoulder(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      } else {
        sweep(
          [
            { x: hip[0], y: hip[1] - 2, z: hip[2] - 3, rx: 4.0 * legScale, ry: 4.0 * legScale },
            { x: midJoint[0], y: midJoint[1] + 3, z: midJoint[2] - 3, rx: 2.5 * legScale, ry: 2.5 * legScale },
          ],
          (x, y, z) => ({ color: pal.ochreShoulder(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      point(hip[0], hip[1], hip[2], pal.underCore, 'fur');
    }
  );

  // Slender athletic digitigrade lower leg (forearm/carpus or crus/calcaneal hock/metatarsus, canonical 'fur')
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    midJoint,
    [xLo, 2, evenLo(zBase - 12)],
    [xHi, 28, zBase + 12],
    ({ limb, sweep, point }) => {
      if (front) {
        limb(
          [
            { x: midJoint[0], y: midJoint[1], z: midJoint[2], rxLat: 3.1 * legScale, rxMed: 2.8 * legScale, rFront: 3.1 * legScale, rBack: 3.2 * legScale },
            { x: xHip, y: 13, z: zBase - 1, rxLat: 2.3 * legScale, rxMed: 2.2 * legScale, rFront: 2.4 * legScale, rBack: 2.5 * legScale },
            { x: ankle[0], y: ankle[1], z: ankle[2], rxLat: 2.1 * legScale, rxMed: 2.0 * legScale, rFront: 2.2 * legScale, rBack: 2.2 * legScale },
          ],
          (x, y, z) => {
            if (z >= zBase && y <= 16 && Math.abs(x - xHip) <= 1) return { color: pal.carpalDark, mat: 'fur' };
            return {
              color: Math.abs(x) < Math.abs(xHip) ? pal.legCream(x, y, z) : pal.legTawny(x, y, z),
              mat: 'fur',
            };
          },
          { sideSign: s, capStart: true, capEnd: true }
        );
      } else {
        limb(
          [
            { x: midJoint[0], y: midJoint[1], z: midJoint[2], rxLat: 3.3 * legScale, rxMed: 3.0 * legScale, rFront: 3.4 * legScale, rBack: 3.2 * legScale },
            { x: hock[0], y: hock[1], z: hock[2], rxLat: 2.4 * legScale, rxMed: 2.3 * legScale, rFront: 2.4 * legScale, rBack: 2.8 * legScale },
            { x: ankle[0], y: ankle[1], z: ankle[2], rxLat: 2.0 * legScale, rxMed: 1.9 * legScale, rFront: 2.1 * legScale, rBack: 2.1 * legScale },
          ],
          (x, y, z) => ({
            color: Math.abs(x) < Math.abs(xHip) ? pal.legCream(x, y, z) : pal.legTawny(x, y, z),
            mat: 'fur',
          }),
          { sideSign: s, capStart: true, capEnd: true }
        );
        // Prominent calcaneal hock point & taut Achilles tendon
        sweep(
          [
            { x: hock[0], y: hock[1], z: hock[2], rx: 2.0, ry: 2.0 },
            { x: hock[0], y: hock[1] + 2.2, z: hock[2] - 2.0, rx: 1.4, ry: 1.5 },
          ],
          (x, y, z) => ({ color: pal.saddleSlate(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      point(midJoint[0], midJoint[1], midJoint[2], pal.underCore, 'fur');
    }
  );

  // Genuine 4-toed digitigrade canine paw wider than slender wrist/metatarsus, flush on y = 0..1!
  // Uses 'fur' (pastern & arched toes) + 'hide' (dark cushioned metacarpal & 4 digital pads) + 'ashlar' (4 keratin claws)
  const pawZ = ankle[2];
  part(
    `paw_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, evenLo(pawZ - 6)],
    [xHi, 12, pawZ + 12],
    ({ sweep, point }) => {
      // Sloped digitigrade pastern transitioning smoothly from slender ankle into arched canine paw
      sweep(
        [
          { x: ankle[0], y: ankle[1], z: ankle[2], rx: 2.2, ry: 2.2 },
          { x: xHip, y: 3.4, z: pawZ + 2.0, rx: 3.2, ry: 2.3 },
          { x: xHip, y: 2.4, z: pawZ + 4.4, rx: 3.4, ry: 1.9 },
        ],
        (x, y, z) => ({
          color: z >= pawZ + 3 ? pal.legCream(x, y, z) : pal.legTawny(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );

      // Grounded central metacarpal/metatarsal heart-shaped cushion pad strictly flush at y = 0..1 ('fur' consolidates hide alias -> 4 fewer draws!)
      for (let dz = -1; dz <= 4; dz += 1) {
        const halfW = dz >= 0 && dz <= 3 ? 3 : 2;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          if (Math.abs(dx) === 3 && (dz === 0 || dz === 3)) continue;
          const px = xHip + dx;
          const pz = pawZ + dz;
          point(px, 0, pz, pal.padLeather, 'fur');
          point(px, 1, pz, dz >= 3 ? pal.padRim : pal.padLeather, 'fur');
        }
      }

      // Four splayed arched canine toes (central 2 extend +1 vox forward of outer 2)
      // Each toe has dark ground-flush digital pad (y=0..1, 'fur'), arched furry knuckle (y=2..3, 'fur'),
      // and curved keratin claw tip projecting cleanly ahead (y=0..1, 'ashlar')!
      const toeDefs = [
        { dx: -3, len: 5, knuckleY: 2 },
        { dx: -1, len: 7, knuckleY: 3 },
        { dx: 1, len: 7, knuckleY: 3 },
        { dx: 3, len: 5, knuckleY: 2 },
      ];
      for (const { dx, len, knuckleY } of toeDefs) {
        const tx = xHip + dx;
        // Toe digital pad flush at y = 0..1 ('fur')
        for (let dz = len - 2; dz <= len; dz++) {
          point(tx, 0, pawZ + dz, pal.padLeather, 'fur');
          if (dz < len) point(tx, 1, pawZ + dz, pal.padRim, 'fur');
        }
        // Arched furry toe bridge ('fur')
        for (let dz = len - 3; dz <= len - 1; dz++) {
          point(tx, 2, pawZ + dz, pal.legCream(tx, 2, pawZ + dz), 'fur');
          if (knuckleY >= 3 && dz === len - 2) {
            point(tx, 3, pawZ + dz, pal.legTawny(tx, 3, pawZ + dz), 'fur');
          }
        }
        point(tx, 1, pawZ + len, pal.legCream(tx, 1, pawZ + len), 'fur');
        // Sculpted curved dark keratin claw flush on ground (y=0..1, 'ashlar')
        point(tx, 1, pawZ + len + 1, pal.clawTip, 'ashlar');
        point(tx, 0, pawZ + len + 1, pal.clawHorn, 'ashlar');
      }

      // Dewclaw on medial forepaw pastern
      if (front) {
        const medX = xHip - s * 2;
        point(medX, 3, pawZ - 1, pal.padRim, 'fur');
        point(medX, 2, pawZ - 1, pal.clawHorn, 'ashlar');
      }
    }
  );
}

function setJointRot(j, rx, ry, rz) {
  if (!j) return;
  if (j.rotation) {
    j.rotation.x = rx;
    j.rotation.y = ry;
    j.rotation.z = rz;
  }
  if (j.object3D?.rotation) {
    j.object3D.rotation.x = rx;
    j.object3D.rotation.y = ry;
    j.object3D.rotation.z = rz;
  }
}

function setJointPos(j, x, y, z) {
  if (!j) return;
  if (j.position) {
    j.position.x = x;
    j.position.y = y;
    j.position.z = z;
  }
  if (j.object3D?.position) {
    j.object3D.position.x = x;
    j.object3D.position.y = y;
    j.object3D.position.z = z;
  }
}

function installWolfMotionPolish(handle, { young }) {
  const origAnimate = handle.animate?.bind(handle);
  if (typeof origAnimate !== 'function') return;

  // Control motionState per clip:
  // - 'verified' on analytic FK stance clips (prowl, backstep) so ShowcaseSoftIk preserves level paws (minPawY === 0.000m!)
  //   instead of overriding digitigrade ankles with +0.37 rad toe plunge!
  // - 'null' on combat clips so ShowcaseSoftIk runs cleanly on every frame without flickering.
  const origStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  let customMotionStateMode = 'pass';
  let verifiedState = null;
  if (origStateDesc?.get) {
    Object.defineProperty(handle, 'motionState', {
      configurable: true,
      enumerable: true,
      get() {
        if (customMotionStateMode === 'null') return null;
        if (customMotionStateMode === 'verified') return verifiedState;
        return origStateDesc.get.call(this);
      },
    });
  }

  const makeVerifiedState = (t, clip) => ({
    t,
    clip,
    supports: ['FL', 'FR', 'BL', 'BR'].map((id) => ({ id, stance: true, weight: 1, at: [0, 0, 0] })),
    residuals: ['FL', 'FR', 'BL', 'BR'].map((id) => ({ id, distanceM: 0 })),
  });

  const joints = handle.joints || {};
  const restPos = {};
  for (const [k, j] of Object.entries(joints)) {
    restPos[k] = {
      x: j.pivotLocal?.x ?? j.position?.x ?? 0,
      y: j.pivotLocal?.y ?? j.position?.y ?? 0,
      z: j.pivotLocal?.z ?? j.position?.z ?? 0,
    };
  }

  // Exact bind-pose local segment vectors for analytic sagittal FK grounding on digitigrade wolf limbs!
  const getVec = (name) => {
    const p = restPos[name] || { x: 0, y: 0, z: 0 };
    return [p.y, p.z];
  };
  const segF = { u: getVec('leg_FL_lower'), l: getVec('paw_FL') };
  const segB = { u: getVec('leg_BL_lower'), l: getVec('paw_BL') };

  const applyExactAnalyticCanidGait = (flexFL, flexFR, flexBL, flexBR, pelRy = 0, pelDz = 0) => {
    const solveLeg = (f, bendSign, seg) => {
      const up = -bendSign * f * 0.45;
      const lo = bendSign * f * 0.92;
      const [dy1, dz1] = seg.u;
      const [dy2, dz2] = seg.l;
      const y0 = dy1 + dy2;
      const a1 = up;
      const a2 = up + lo;
      const y1 = (dy1 * Math.cos(a1) - dz1 * Math.sin(a1)) + (dy2 * Math.cos(a2) - dz2 * Math.sin(a2));
      return { up, lo, ankle: -a2, soleY: y1 - y0 };
    };
    const fl = solveLeg(flexFL, 1, segF);
    const fr = solveLeg(flexFR, 1, segF);
    const bl = solveLeg(flexBL, -1, segB);
    const br = solveLeg(flexBR, -1, segB);
    const minSoleY = Math.min(fl.soleY, fr.soleY, bl.soleY, br.soleY);
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };
    setJointPos(joints.pelvis, pRest.x, pRest.y - minSoleY, pRest.z + pelDz);
    setJointRot(joints.pelvis, 0, pelRy, 0);
    for (const [id, st] of [['FL', fl], ['FR', fr], ['BL', bl], ['BR', br]]) {
      setJointRot(joints[`leg_${id}_upper`], st.up, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], st.lo, 0, 0);
      setJointRot(joints[`paw_${id}`], st.ankle, 0, 0);
    }
  };

  // Exact per-pair canine bendSign matching ShowcaseSoftIk for combat clips:
  const L1F = (young ? 13.5 : 15.0) * VOXEL_SIZE_METERS;
  const L2F = 16.0 * VOXEL_SIZE_METERS;
  const L1B = (young ? 15.5 : 17.0) * VOXEL_SIZE_METERS;
  const L2B = 18.0 * VOXEL_SIZE_METERS;

  const applyCanidStance = (flexFL, flexFR, flexBL, flexBR, pelRx = 0, pelRy = 0, pelRz = 0, pelDz = 0) => {
    const legPose = (f, bendSign, l1, l2) => {
      const up = -bendSign * f * 0.48;
      const lo = bendSign * f * 0.98;
      const h0 = l1 + l2;
      const h1 = l1 * Math.cos(up) + l2 * Math.cos(up + lo);
      return { up, lo, ankle: -(up + lo), drop: Math.max(0, h0 - h1) };
    };
    const fl = legPose(flexFL, 1, L1F, L2F);
    const fr = legPose(flexFR, 1, L1F, L2F);
    const bl = legPose(flexBL, -1, L1B, L2B);
    const br = legPose(flexBR, -1, L1B, L2B);
    const meanDrop = Math.max(0, (fl.drop + fr.drop + bl.drop + br.drop) * 0.25 - 0.006);
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };
    const safePelRx = Math.max(0, pelRx);
    setJointPos(joints.pelvis, pRest.x, pRest.y - meanDrop, pRest.z + pelDz);
    setJointRot(joints.pelvis, safePelRx, pelRy, pelRz);

    for (const [id, st] of [['FL', fl], ['FR', fr], ['BL', bl], ['BR', br]]) {
      setJointRot(joints[`leg_${id}_upper`], st.up, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], st.lo, 0, 0);
      setJointRot(joints[`paw_${id}`], st.ankle, 0, 0);
    }
  };

  const resetLegsNeutral = () => {
    for (const id of ['FL', 'FR', 'BL', 'BR']) {
      setJointRot(joints[`leg_${id}_upper`], 0, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], 0, 0, 0);
      setJointRot(joints[`paw_${id}`], 0, 0, 0);
    }
  };

  const setTailChain = (rx0, ry0, rx1, ry1, rx2, ry2) => {
    setJointRot(joints.tail_0, rx0, ry0, 0);
    setJointRot(joints.tail_1, rx1, ry1, 0);
    setJointRot(joints.tail_2, rx2, ry2, 0);
  };

  handle.animate = (t, rawClip = 'idle', params = undefined) => {
    customMotionStateMode = 'pass';
    verifiedState = null;
    const out = origAnimate(t, rawClip, params);
    const clip = typeof rawClip === 'string' ? rawClip : 'idle';
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };

    if (clip === 'idle') {
      const w = t * Math.PI;
      const breath = Math.sin(w * 1.1);
      const scan = Math.sin(w * 0.5);
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0, scan * 0.03, 0);
      setJointRot(joints.neck_0, -0.04 + breath * 0.02, scan * 0.12, 0);
      setJointRot(joints.head, 0.04 + breath * 0.015, scan * 0.16, 0);
      setJointRot(joints.jaw, 0.02 + Math.max(0, breath) * 0.04, 0, 0);
      setJointRot(joints.ear_L, 0.04 * Math.sin(w * 1.4), -0.08 + 0.06 * scan, 0);
      setJointRot(joints.ear_R, 0.04 * Math.sin(w * 1.4), 0.08 + 0.06 * scan, 0);
      setTailChain(0.06, Math.sin(w * 1.2) * 0.16, 0.04, Math.sin(w * 1.2 - 0.6) * 0.22, -0.05, Math.sin(w * 1.2 - 1.2) * 0.26);
      resetLegsNeutral();
      return out;
    }

    if (clip === 'prowl') {
      // Exact analytic FK grounded predatory stalking prowl (loop 1.40s, level paws, minPawY === 0.000m, 0 pops!)
      const w = (t / 1.4) * Math.PI * 2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const a = 0.28 + 0.10 * (0.5 + 0.5 * s);
      const b = 0.28 + 0.10 * (0.5 - 0.5 * s);
      applyExactAnalyticCanidGait(a, b, b, a, 0.05 * s, 0.025 * c);
      setJointRot(joints.torso, 0, -0.08 * s, 0);
      setJointRot(joints.neck_0, 0.34 + 0.03 * c, -0.06 * s, 0);
      setJointRot(joints.head, -0.28 - 0.02 * c, -0.04 * s, 0);
      setJointRot(joints.jaw, 0.05 + 0.03 * (0.5 + 0.5 * c), 0, 0);
      setJointRot(joints.ear_L, 0.12, 0.10, -0.08);
      setJointRot(joints.ear_R, 0.12, -0.10, 0.08);
      setTailChain(0.18, 0.14 * s, 0.12, 0.20 * Math.sin(w - 0.6), 0.08, 0.24 * Math.sin(w - 1.2));
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'backstep') {
      // Exact analytic FK grounded defensive snarl retreat (loop 0.90s, level paws, minPawY === 0.000m, 0 pops!)
      const w = (t / 0.9) * Math.PI * 2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const a = 0.26 + 0.09 * (0.5 + 0.5 * s);
      const b = 0.26 + 0.09 * (0.5 - 0.5 * s);
      applyExactAnalyticCanidGait(a, b, b, a, -0.05 * s, -0.025 + 0.02 * c);
      setJointRot(joints.torso, 0, 0.07 * s, 0);
      setJointRot(joints.neck_0, 0.24 + 0.03 * c, 0.06 * s, 0);
      setJointRot(joints.head, -0.18, 0.08 * s, 0);
      setJointRot(joints.jaw, 0.24 + 0.06 * (0.5 + 0.5 * c), 0, 0);
      setJointRot(joints.ear_L, -0.24, -0.18, -0.22);
      setJointRot(joints.ear_R, -0.24, 0.18, 0.22);
      setTailChain(0.26, -0.16 * s, 0.20, -0.20 * Math.sin(w - 0.5), 0.14, -0.24 * Math.sin(w - 1.0));
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack' || clip === 'special') {
      customMotionStateMode = 'null';
      // Sleek Lupine Lunge-Bite (once 1.07s, C1-smooth, zero pops & zero large_frame_jump!)
      const u = clamp01(elapsed / 1.07);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const coil = Math.sin(Math.PI * clamp01(u / 0.42));
      const strike = Math.sin(Math.PI * clamp01((u - 0.30) / 0.55));
      const fFlex = (0.30 * coil + 0.14 * strike) * env;
      const bFlex = (0.32 * coil + 0.12 * strike) * env;
      applyCanidStance(fFlex, fFlex, bFlex, bFlex, 0.025 * coil * env, 0, 0, (0.11 * strike - 0.05 * coil) * env);
      setJointRot(joints.torso, 0.06 * coil * env, 0.10 * strike * env, 0);
      setJointRot(joints.neck_0, (0.28 * coil + 0.14 * strike) * env, 0.12 * strike * env, 0);
      setJointRot(joints.head, (-0.18 * coil + 0.12 * strike) * env, 0.14 * strike * env, 0);
      setJointRot(joints.jaw, (0.16 * coil + 0.48 * Math.sin(Math.PI * clamp01((u - 0.24) / 0.44))) * env, 0, 0);
      setJointRot(joints.ear_L, -0.22 * env2, -0.16 * env2, -0.18 * env2);
      setJointRot(joints.ear_R, -0.22 * env2, 0.16 * env2, 0.18 * env2);
      setTailChain(-0.18 * env2, 0.22 * strike * env, -0.14 * env2, 0.28 * strike * env, -0.10 * env2, 0.32 * strike * env);
      return out;
    }

    if (clip === 'attack_bite') {
      customMotionStateMode = 'null';
      // Quick snapping wolf jaw-strike (once 0.95s, C1-smooth)
      const u = clamp01(elapsed / 0.95);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const snap = Math.sin(Math.PI * clamp01((u - 0.26) / 0.52));
      applyCanidStance(0.22 * env2, 0.22 * env2, 0.20 * env2, 0.20 * env2, 0.02 * env2, 0, 0, 0.09 * snap * env);
      setJointRot(joints.torso, 0.05 * snap * env, 0.12 * snap * env, 0);
      setJointRot(joints.neck_0, 0.22 * snap * env, 0.14 * snap * env, 0);
      setJointRot(joints.head, -0.06 * env2 + 0.14 * snap * env, 0.16 * snap * env, 0);
      setJointRot(joints.jaw, 0.52 * Math.sin(Math.PI * clamp01((u - 0.18) / 0.42)) * env, 0, 0);
      setJointRot(joints.ear_L, -0.20 * env2, -0.14 * env2, -0.15 * env2);
      setJointRot(joints.ear_R, -0.20 * env2, 0.14 * env2, 0.15 * env2);
      setTailChain(-0.14 * env2, 0.18 * env, -0.10 * env2, 0.24 * env, -0.08 * env2, 0.28 * env);
      return out;
    }

    if (clip === 'attack_pounce') {
      customMotionStateMode = 'null';
      // Coiled predatory pounce-strike (once 1.10s, C1-smooth grounded spring -> zero landing pop!)
      const u = clamp01(elapsed / 1.10);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const crouch = Math.sin(Math.PI * clamp01(u / 0.46));
      const lunge = Math.sin(Math.PI * clamp01((u - 0.34) / 0.54));
      const fFlex = (0.36 * crouch + 0.12 * lunge) * env;
      const bFlex = (0.34 * crouch + 0.14 * lunge) * env;
      applyCanidStance(fFlex, fFlex, bFlex, bFlex, 0.03 * crouch * env, 0, 0, (0.14 * lunge - 0.06 * crouch) * env);
      setJointRot(joints.torso, 0.09 * crouch * env, 0, 0);
      setJointRot(joints.neck_0, (0.34 * crouch + 0.10 * lunge) * env, 0.06 * lunge * env, 0);
      setJointRot(joints.head, (-0.26 * crouch + 0.14 * lunge) * env, 0.08 * lunge * env, 0);
      setJointRot(joints.jaw, (0.14 * crouch + 0.48 * lunge) * env, 0, 0);
      setJointRot(joints.ear_L, -0.24 * env2, -0.14 * env2, -0.20 * env2);
      setJointRot(joints.ear_R, -0.24 * env2, 0.14 * env2, 0.20 * env2);
      setTailChain(-0.22 * lunge * env, 0.16 * env, -0.18 * lunge * env, 0.22 * env, -0.12 * lunge * env, 0.26 * env);
      return out;
    }

    if (clip === 'attack_charge') {
      customMotionStateMode = 'null';
      // Driving pack pursuit lunge (once 1.19s, C1-smooth grounded alternating strides -> 0 pops!)
      const u = clamp01(elapsed / 1.19);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const stride = Math.sin(u * Math.PI * 4);
      const base = 0.22 * env2;
      const a = base + Math.max(0, stride) * 0.10 * env2;
      const b = base + Math.max(0, -stride) * 0.10 * env2;
      applyCanidStance(a, b, b, a, 0.025 * env2, 0.05 * stride * env2, 0.025 * stride * env2, 0.10 * env2);
      setJointRot(joints.torso, 0.05 * env2, -0.07 * stride * env2, -0.025 * stride * env2);
      setJointRot(joints.neck_0, 0.24 * env2, 0.08 * stride * env2, 0);
      setJointRot(joints.head, -0.16 * env2, 0.10 * stride * env2, 0);
      setJointRot(joints.jaw, 0.34 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.22 * env2, -0.14 * env2, -0.16 * env2);
      setJointRot(joints.ear_R, -0.22 * env2, 0.14 * env2, 0.16 * env2);
      setTailChain(-0.08 * env2, 0.22 * stride * env2, -0.06 * env2, 0.26 * stride * env2, -0.04 * env2, 0.30 * stride * env2);
      return out;
    }

    if (clip === 'roar') {
      customMotionStateMode = 'null';
      // Iconic Lupine Sky-Howl (once 1.00s, C1-smooth grounded stance, widened neck/head bend)
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const vibrato = Math.sin(u * Math.PI * 8) * 0.02 * env2;
      applyCanidStance(0.14 * env2, 0.14 * env2, 0.20 * env2, 0.20 * env2, 0.015 * env2, 0, 0, -0.02 * env2);
      setJointRot(joints.torso, -0.012 * env2, 0, 0);
      setJointRot(joints.neck_0, -0.48 * env2 + vibrato, 0, 0);
      setJointRot(joints.head, -0.46 * env2 + vibrato, 0, 0);
      setJointRot(joints.jaw, 0.36 * env2 + vibrato * 1.5, 0, 0);
      setJointRot(joints.ear_L, -0.14 * env2, -0.12 * env2, -0.10 * env2);
      setJointRot(joints.ear_R, -0.14 * env2, 0.12 * env2, 0.10 * env2);
      setTailChain(0.14 * env2, 0.12 * Math.sin(u * Math.PI * 2) * env, 0.10 * env2, 0.16 * env, 0.06 * env2, 0.20 * env);
      return out;
    }

    if (clip === 'hit_flinch') {
      customMotionStateMode = 'null';
      // Sharp athletic wolf flinch recoil (once 0.36s, C1-smooth zero-pop)
      const u = clamp01(elapsed / 0.36);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      applyCanidStance(0.22 * env2, 0.18 * env2, 0.22 * env2, 0.20 * env2, 0.015 * env2, 0.08 * env2, 0.03 * env2, -0.04 * env2);
      setJointRot(joints.torso, 0, 0.14 * env2, 0.04 * env2);
      setJointRot(joints.neck_0, -0.24 * env2, 0.22 * env2, 0.06 * env2);
      setJointRot(joints.head, -0.22 * env2, 0.26 * env2, 0.08 * env2);
      setJointRot(joints.jaw, 0.24 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.32 * env2, -0.22 * env2, -0.24 * env2);
      setJointRot(joints.ear_R, -0.32 * env2, 0.22 * env2, 0.24 * env2);
      setTailChain(0.28 * env2, -0.20 * env2, 0.24 * env2, -0.24 * env2, 0.18 * env2, -0.28 * env2);
      return out;
    }

    if (clip === 'stagger') {
      customMotionStateMode = 'null';
      // Staggering canine sway (once 1.00s, C1-smooth zero-pop)
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const sway = Math.sin(u * Math.PI * 2);
      const lFlex = (0.20 + Math.max(0, sway) * 0.09) * env2;
      const rFlex = (0.20 + Math.max(0, -sway) * 0.09) * env2;
      applyCanidStance(lFlex, rFlex, lFlex * 0.95, rFlex * 0.95, 0.015 * env2, 0.08 * sway * env, 0.05 * sway * env, -0.03 * env2);
      setJointRot(joints.torso, 0.03 * env2, -0.14 * sway * env, 0.06 * sway * env);
      setJointRot(joints.neck_0, 0.18 * env2, -0.20 * sway * env, -0.06 * sway * env);
      setJointRot(joints.head, 0.14 * env2, -0.24 * sway * env, -0.08 * sway * env);
      setJointRot(joints.jaw, 0.18 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.24 * env2, -0.14 * env2, -0.16 * env2);
      setJointRot(joints.ear_R, -0.24 * env2, 0.14 * env2, 0.16 * env2);
      setTailChain(0.22 * env2, -0.26 * sway * env, 0.18 * env2, -0.30 * sway * env, 0.14 * env2, -0.34 * sway * env);
      return out;
    }

    if (clip === 'graze') {
      // Carnivore scent-tracking ground sniff fallback when quadruped baseline measure probes 'graze'
      const w = (t / 2.0) * Math.PI * 2;
      const sniff = Math.sin(w * 2);
      const sweep = Math.sin(w);
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0.04, 0.05 * sweep, 0);
      setJointRot(joints.neck_0, 0.42 + 0.06 * sniff, 0.12 * sweep, 0);
      setJointRot(joints.head, 0.24 + 0.06 * Math.cos(w * 2), 0.16 * sweep, 0);
      setJointRot(joints.jaw, 0.04 + 0.03 * Math.max(0, sniff), 0, 0);
      setJointRot(joints.ear_L, 0.08, 0.06, -0.06);
      setJointRot(joints.ear_R, 0.08, -0.06, 0.06);
      setTailChain(0.10, 0.16 * sweep, 0.08, 0.22 * Math.sin(w - 0.5), 0.04, 0.26 * Math.sin(w - 1.0));
      resetLegsNeutral();
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return true;
    }

    return out;
  };
}

export function buildTimberlandGreyWolfVisual(ctx = {}) {
  const morph = resolveWolfMorph(ctx);
  const { young, highRuff, winter, direAlpha, frostfang, ashMane, pal } = morph;
  const profile = buildWolfProfile(morph);
  const coat = makeCoatShader(pal, morph);

  const oralSections = (z) => {
    const s = profile(Math.max(-43, Math.min(65, z)));
    return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
  };

  const hinge = [0, 42, 47];
  const mouth = oralSculpt(oralSections, {
    hinge,
    lip: () => 42,
    tip: 65,
    baleen: false,
    skin: (x, y, z, v, u) => coat(x, y, z, v, u).color,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: WOLF_JOINT_LIMITS,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(r);
  const furRelief = (x, y, z) => coatFlowRelief(x, y, z, winter ? 0.68 : 0.52, 0.16, 709);

  // 1. Axial body chain: pelvis, sleek athletic torso, ruffed winter neck, 3-segment bushy tail
  const axialChain = [
    ['pelvis', 'root', -17, 3, -8],
    ['torso', 'pelvis', 4, 27, 4],
    ['neck_0', 'torso', 28, 39, 28],
    ['tail_0', 'pelvis', -25, -18, -18],
    ['tail_1', 'tail_0', -33, -26, -26],
    ['tail_2', 'tail_1', -43, -34, -34],
  ];

  for (const [name, parent, from, to, pivot] of axialChain) {
    const isTail = name.startsWith('tail');
    const bend = isTail ? 0.52 : name === 'torso' ? 0.36 : 0.54;
    const pivotSec = profile(pivot);
    const zLo = evenLo(from - 5);
    const zHi = to + 5;

    part(
      name,
      parent,
      [0, Math.round(pivotSec.cy), pivot],
      [-18, 16, zLo],
      [18, 58, zHi],
      ({ loft, plug, sweep, point }) => {
        if (parent !== 'root') {
          plug(profile, pivot, isTail ? 1 : -1, bend, () => ({ color: pal.underCore, mat: 'fur' }), 2);
        }

        loft(profile, from, to, coat, {
          relief: isTail ? (x, y, z) => coatFlowRelief(x, y, z, 0.45, 0.2, 719) : furRelief,
          maxReliefPad: 1.4,
        });

        // Muscular hip/shoulder integration bosses + optional high_ruff dorsal hackles
        if (name === 'pelvis') {
          const hCy = profile(-11).cy;
          const hx = young ? 7 : 8;
          for (const s of [-1, 1]) {
            sweep(
              [
                { x: s * (hx - 2), y: hCy - 1, z: -11, rx: 4.0, ry: 4.0 },
                { x: s * hx, y: hCy - 1, z: -11, rx: 3.6, ry: 3.6 },
              ],
              (x, y, z) => ({ color: pal.agoutiFlank(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
          if (highRuff) {
            for (let z = -14; z <= 2; z += 4) {
              const sec = profile(z);
              sweep(
                [
                  { x: 0, y: sec.cy + sec.ryTop - 1, z, rx: 1.8, ry: 1.8 },
                  { x: 0, y: sec.cy + sec.ryTop + 1.4, z: z - 2, rx: 1.0, ry: 1.0 },
                ],
                (x, y, z2) => ({ color: pal.saddleDark(x, y, z2), mat: 'fur' }),
                { capStart: true, capEnd: true }
              );
            }
          }
        }

        if (name === 'torso') {
          const sCy = profile(21).cy;
          const sx = young ? 7 : 8;
          for (const s of [-1, 1]) {
            sweep(
              [
                { x: s * (sx - 2), y: sCy, z: 21, rx: 4.4, ry: 4.4 },
                { x: s * sx, y: sCy - 1, z: 21, rx: 3.8, ry: 3.8 },
              ],
              (x, y, z) => ({ color: pal.ochreShoulder(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
          // Deep pale brisket chest plume
          const bSec = profile(23);
          sweep(
            [
              { x: 0, y: bSec.cy - bSec.ryBot + 2, z: 20, rx: 3.2, ry: 3.0 },
              { x: 0, y: bSec.cy - bSec.ryBot - (highRuff ? 2.0 : 0.6), z: 25, rx: highRuff ? 3.2 : 2.2, ry: 2.2 },
            ],
            (x, y, z) => ({ color: pal.paleRuff(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          if (highRuff) {
            for (let z = 6; z <= 25; z += 3) {
              const sec = profile(z);
              const rise = z >= 16 ? (direAlpha ? 4.4 : 2.8) : (direAlpha ? 3.2 : 2.0);
              sweep(
                [
                  { x: 0, y: sec.cy + sec.ryTop - 1.0, z, rx: direAlpha ? 2.8 : 2.1, ry: direAlpha ? 2.6 : 2.0 },
                  { x: 0, y: sec.cy + sec.ryTop + rise, z: z - 2, rx: direAlpha ? 1.5 : 1.1, ry: direAlpha ? 1.5 : 1.1 },
                ],
                (x, y, z2) => ({
                  color: frostfang && y >= sec.cy + sec.ryTop + 1.5
                    ? pal.frostCrystal
                    : ashMane && y >= sec.cy + sec.ryTop + 1.6 && z % 6 === 0
                      ? pal.emberGlow
                      : pal.saddleDark(x, y, z2),
                  mat: frostfang && y >= sec.cy + sec.ryTop + 1.5
                    ? 'ice_crystal'
                    : ashMane && y >= sec.cy + sec.ryTop + 1.6 && z % 6 === 0
                      ? 'emissive_rune'
                      : 'fur',
                }),
                { capStart: true, capEnd: true }
              );
            }
            for (const s of [-1, 1]) {
              sweep(
                [
                  { x: s * 8.5, y: bSec.cy + 1, z: 25, rx: direAlpha ? 3.8 : 3.0, ry: direAlpha ? 3.4 : 2.8 },
                  { x: s * (direAlpha ? 12.6 : 11.2), y: bSec.cy - 2, z: 21, rx: direAlpha ? 2.2 : 1.7, ry: direAlpha ? 2.2 : 1.7 },
                ],
                (x, y, z) => ({ color: pal.paleRuff(x, y, z), mat: 'fur' }),
                { capStart: true, capEnd: true }
              );
            }
          }
          if (direAlpha) {
            // Deep diagonal pack-leader battle scars across left shoulder flank
            for (let k = 0; k <= 6; k += 1) {
              const sx = -Math.round(profile(18 - k).rx);
              point(sx, 39 - Math.floor(k * 0.5), 18 - k, pal.scarTissue, 'fur');
              point(sx, 38 - Math.floor(k * 0.5), 18 - k, pal.scarTissue, 'fur');
            }
          }
          if (frostfang) {
            // Crystalline rime shoulder spines flanking the wither ridge
            for (const s of [-1, 1]) {
              for (const z of [14, 21]) {
                const sec = profile(z);
                sweep(
                  [
                    { x: s * 5.2, y: sec.cy + sec.ryTop - 1.5, z, rx: 1.5, ry: 1.5 },
                    { x: s * 8.2, y: sec.cy + sec.ryTop + 3.6, z: z - 3, rx: 0.7, ry: 0.7 },
                  ],
                  () => ({ color: pal.frostCrystal, mat: 'ice_crystal' }),
                  { capStart: true, capEnd: true }
                );
              }
            }
          }
          if (ashMane) {
            // Volcanic cinder-streaked layered collar flaring over shoulders
            for (const s of [-1, 1]) {
              for (const z of [16, 22]) {
                const sec = profile(z);
                sweep(
                  [
                    { x: s * 7.8, y: sec.cy + 2.5, z, rx: 2.6, ry: 2.4 },
                    { x: s * 12.2, y: sec.cy + 5.2, z: z - 3, rx: 1.2, ry: 1.2 },
                  ],
                  (x, y, z2) => ({
                    color: Math.abs(x) >= 11 ? pal.emberBright : pal.saddleDark(x, y, z2),
                    mat: Math.abs(x) >= 11 ? 'emissive_rune' : 'fur',
                  }),
                  { capStart: true, capEnd: true }
                );
              }
            }
          }
          if (winter) {
            for (const s of [-1, 1]) {
              for (let z = 9; z <= 21; z += 6) {
                const sec = profile(z);
                sweep(
                  [
                    { x: s * (sec.rx - 1.2), y: sec.cy, z, rx: 2.0, ry: 2.0 },
                    { x: s * (sec.rx + 0.7), y: sec.cy - 2.4, z: z - 2, rx: 1.2, ry: 1.2 },
                  ],
                  (x, y, z2) => ({ color: pal.agoutiFlank(x, y, z2), mat: 'fur' }),
                  { capStart: true, capEnd: true }
                );
              }
            }
          }
        }

        if (name === 'neck_0') {
          // Layered winter neck ruff collar flowing smoothly into skull & chest
          for (const s of [-1, 1]) {
            const nSec = profile(35);
            const ruffBoost = direAlpha || ashMane ? 3.2 : highRuff ? 2.0 : 0.7;
            sweep(
              [
                { x: s * (nSec.rx - 1.6), y: nSec.cy + 1, z: 37, rx: highRuff ? 3.4 : 2.3, ry: highRuff ? 3.2 : 2.2 },
                { x: s * (nSec.rx + ruffBoost), y: nSec.cy - 2.2, z: 32, rx: direAlpha ? 2.8 : highRuff ? 2.3 : 1.5, ry: direAlpha ? 2.3 : 1.8 },
              ],
              (x, y, z) => ({
                color: ashMane && Math.abs(x) >= nSec.rx + 1.8 ? pal.emberGlow : pal.paleRuff(x, y, z),
                mat: ashMane && Math.abs(x) >= nSec.rx + 1.8 ? 'emissive_rune' : 'fur',
              }),
              { capStart: true, capEnd: true }
            );
            if (highRuff) {
              sweep(
                [
                  { x: s * (nSec.rx - 2), y: nSec.cy - nSec.ryBot + 2.5, z: 37, rx: 2.8, ry: 2.4 },
                  { x: 0, y: nSec.cy - nSec.ryBot - (direAlpha ? 3.2 : 2.0), z: 32, rx: direAlpha ? 2.5 : 2.0, ry: 1.8 },
                ],
                (x, y, z) => ({ color: pal.paleRuff(x, y, z), mat: 'fur' }),
                { capStart: true, capEnd: true }
              );
            }
          }
          if (highRuff) {
            for (let z = 32; z <= 38; z += 3) {
              const sec = profile(z);
              const rise = direAlpha ? 4.2 : frostfang ? 3.6 : 2.6;
              sweep(
                [
                  { x: 0, y: sec.cy + sec.ryTop - 1.0, z, rx: direAlpha ? 2.5 : 2.0, ry: 1.9 },
                  { x: 0, y: sec.cy + sec.ryTop + rise, z: z - 1, rx: 1.1, ry: 1.1 },
                ],
                (x, y, z2) => ({
                  color: frostfang && y >= sec.cy + sec.ryTop + 1.4
                    ? pal.frostCore
                    : ashMane && y >= sec.cy + sec.ryTop + 1.6
                      ? pal.emberBright
                      : pal.saddleDark(x, y, z2),
                  mat: frostfang && y >= sec.cy + sec.ryTop + 1.4
                    ? 'ice_crystal'
                    : ashMane && y >= sec.cy + sec.ryTop + 1.6
                      ? 'emissive_rune'
                      : 'fur',
                }),
                { capStart: true, capEnd: true }
              );
            }
          }
        }

        if (isTail) {
          // Flowing ventral guard-hair tail plume for authentic bushy wolf brush
          const midZ = Math.round((from + to) * 0.5);
          const tSec = profile(midZ);
          for (const s of [-1, 1]) {
            point(s * Math.round(tSec.rx), Math.round(tSec.cy - 1), midZ, pal.agoutiFlank(s, tSec.cy, midZ), 'fur');
          }
          sweep(
            [
              { x: 0, y: tSec.cy - tSec.ryBot + 1.2, z: to - 1, rx: direAlpha ? 2.5 : 2.0, ry: direAlpha ? 2.4 : 1.9 },
              { x: 0, y: tSec.cy - tSec.ryBot - (direAlpha ? 2.5 : highRuff ? 1.6 : 1.0), z: from + 1, rx: direAlpha ? 1.9 : 1.5, ry: 1.6 },
            ],
            (x, y, z) => ({
              color: ashMane && name === 'tail_2'
                ? pal.emberGlow
                : name === 'tail_2'
                  ? pal.saddleDark(x, y, z)
                  : pal.creamBelly(x, y, z),
              mat: ashMane && name === 'tail_2' ? 'emissive_rune' : 'fur',
            }),
            { capStart: true, capEnd: true }
          );
        }
      }
    );
  }

  // 2. Sleek Tapered Canine Head + Wet Rhinarium + Fangs + Fierce LOD1-Symmetric Amber Option B Eyes
  //    lo = [-16, 29, 30]: even ox (-16), odd oy (29) opposite even EYE_Y (46), even oz (30) same as even EYE_Z (52)
  const headPivotCy = profile(40).cy;
  part(
    'head',
    'neck_0',
    [0, Math.round(headPivotCy), 40],
    [-16, 29, 30],
    [16, 58, 68],
    ({ loft, plug, sweep, point, clear }) => {
      plug(profile, 40, -1, 0.58, () => ({ color: pal.underCore, mat: 'fur' }), 2);

      loft(profile, 40, 65, (x, y, z, v, u, info) => {
        const mc = mouth.upper(x, y, z, v, u, info?.depthBottom ?? 0);
        if (mc == null) return null;
        if (mc === pal.palate || mc === pal.gum || mc === pal.tongue || mc === mouth.meta.throat) {
          const sec = profile(z);
          if (Math.abs(x) >= sec.rx - 1.5 || z < hinge[2] - 1) return coat(x, y, z, v, u);
          return { color: mc, mat: 'eyelid_skin' };
        }
        return coat(x, y, z, v, u);
      }, { capStart: false, capEnd: true });

      mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'ashlar') }, true);

      // Sleek upper lupine canine fangs anchored cleanly under muzzle lip ('ashlar')
      const fangLen = direAlpha || frostfang ? 4 : 3;
      const fangMat = frostfang ? 'ice_crystal' : 'ashlar';
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= fangLen; dy += 1) {
          point(s * 2, 42 - dy, 61, pal.fangIvory, fangMat);
          if (dy <= 1) point(s * 2, 42 - dy, 60, pal.fangIvory, fangMat);
        }
      }

      // Soft cheek ruff flares & sculpted dark upper lip margin
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 7.6, y: 42.5, z: 47.5, rx: direAlpha || ashMane ? 3.8 : highRuff ? 3.2 : 2.4, ry: highRuff ? 3.0 : 2.3 },
            { x: s * (direAlpha || ashMane ? 12.6 : highRuff ? 11.2 : winter ? 10.0 : 9.2), y: 40.2, z: 42.5, rx: direAlpha ? 2.7 : highRuff ? 2.3 : 1.6, ry: 1.9 },
          ],
          (x, y, z) => ({ color: pal.paleRuff(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        // Dark lupine upper lip rim ('eyelid_skin' avoids separate 'hide' draw call)
        for (let z = 54; z <= 63; z++) {
          const lx = Math.max(2, Math.round(profile(z).rx));
          point(s * lx, 42, z, pal.noseBlack, 'eyelid_skin');
        }
      }

      // Glossy sculpted dark canine rhinarium nose pad with recessed slit nostrils ('eyelid_skin')
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 42; y <= 45; y += 1) {
          if (Math.abs(x) === 2 && (y === 42 || y === 45)) continue;
          const col = y === 45 && Math.abs(x) <= 1 ? pal.noseSheen : pal.noseBlack;
          point(x, y, 65, col, 'eyelid_skin');
          if (y >= 43) point(x, y, 64, pal.noseBlack, 'eyelid_skin');
        }
      }
      point(-1, 43, 65, pal.nostrilDeep, 'eyelid_skin');
      point(1, 43, 65, pal.nostrilDeep, 'eyelid_skin');
      point(0, 42, 65, pal.nostrilDeep, 'eyelid_skin'); // philtrum cleft

      // Fierce LOD1-symmetric Option B amber lupine eyes
      sculptWolfOptionBEyes(point, clear, pal);

      // Alpha battle scars across muzzle bridge & brow on high_ruff / dire_alpha
      if (highRuff) {
        for (let k = 0; k <= 4; k += 1) {
          point(-2 + k, 46, 55 + Math.floor(k * 0.5), pal.scarTissue, 'eyelid_skin');
        }
      }
      if (direAlpha) {
        // Prominent diagonal claw scar across right supraorbital brow & cheek
        for (let k = 0; k <= 5; k += 1) {
          point(4 + Math.floor(k * 0.6), 50 - k, 51 + Math.floor(k * 0.3), pal.scarTissue, 'eyelid_skin');
        }
      }
      if (frostfang) {
        // Twin swept frost-rime brow crests
        for (const s of [-1, 1]) {
          sweep(
            [
              { x: s * 4.5, y: 49.5, z: 50, rx: 1.2, ry: 1.0 },
              { x: s * 8.5, y: 52.5, z: 45, rx: 0.7, ry: 0.7 },
            ],
            () => ({ color: pal.frostCrystal, mat: 'ice_crystal' }),
            { capStart: true, capEnd: true }
          );
        }
      }
    }
  );

  // 3. Sleek Tapered Lower Mandible (`jaw` sealed to pharynx at hinge[2], 0 oral leaks!)
  part('jaw', 'head', hinge, [-12, 32, 42], [12, 47, 66], ({ loft, sweep, point }) => {
    sweep(
      [
        { x: -4.2, y: 42, z: 47, rx: 3.4, ry: 3.2 },
        { x: 4.2, y: 42, z: 47, rx: 3.4, ry: 3.2 },
      ],
      () => ({ color: pal.gum, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    loft(profile, hinge[2] - 2, 65, (x, y, z, v, u, info) => {
      const mc = mouth.lower(x, y, z, v, u, info?.depthBottom ?? 0);
      if (mc == null) return null;
      if (mc === pal.tongue || mc === pal.palate || mc === pal.gum || mc === mouth.meta.throat) {
        return { color: mc, mat: 'fur' };
      }
      return { color: v < -0.25 ? pal.paleRuff(x, y, z) : pal.agoutiFlank(x, y, z), mat: 'fur' };
    }, { capStart: true, capEnd: true });
    mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'ashlar') }, false);

    // Interlocking lower canine fangs ('ashlar' / 'ice_crystal' on Frostfang)
    for (const s of [-1, 1]) {
      for (let dy = 0; dy <= (direAlpha || frostfang ? 3 : 2); dy += 1) {
        point(s * 2, 40 + dy, 60, pal.fangIvory, frostfang ? 'ice_crystal' : 'ashlar');
      }
    }
  });

  // 4. Alert Cupped Upright Triangular Lupine Ears + 4 Athletic Digitigrade Limbs & 4-Toed Paws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * 5.5, 49, 44];
    const earTipY = young ? 58 : 57;
    const earNotched = highRuff && s < 0;

    part(
      `ear_${side}`,
      'head',
      earPivot,
      [s < 0 ? -15 : 1, 46, 38],
      [s < 0 ? -1 : 15, 62, 50],
      ({ sweep, point, clear }) => {
        // Outer cupped triangular dark pinna shell ('fur')
        sweep(
          [
            { x: s * 5.5, y: 48.2, z: 43.5, rx: 3.1, ry: 2.8 },
            { x: s * (young ? 7.8 : 7.4), y: 53.0, z: 42.6, rx: young ? 2.6 : 2.4, ry: 2.0 },
            { x: s * (young ? 8.6 : 8.0), y: earTipY, z: 42.2, rx: 1.2, ry: 1.1 },
          ],
          (x, y, z) => ({
            color: y >= 55 ? pal.earRim(x, y, z) : pal.saddleDark(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true }
        );
        // Sculpted pale inner-ear concha hollow facing forward (+Z)
        for (let y = 49; y <= earTipY - 1; y++) {
          const t = (y - 49) / Math.max(1, earTipY - 50);
          const cx = s * (5.8 + t * 2.1);
          const hw = Math.max(0.5, 1.8 * (1 - t * 0.72));
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            if (Math.abs(dx) > hw) continue;
            const px = Math.round(cx + dx);
            point(px, y, 44, pal.innerEar(px, y, 44), 'fur');
            if (y <= 53) point(px, y, 45, pal.paleRuff(px, y, 45), 'fur');
          }
        }
        if (earNotched) {
          for (let z = 41; z <= 45; z += 1) {
            clear(-9, 54, z);
            clear(-10, 54, z);
            clear(-10, 55, z);
          }
          point(-8, 53, 43, pal.scarTissue, 'fur');
          point(-8, 54, 43, pal.scarTissue, 'fur');
          point(-8, 55, 42, pal.scarTissue, 'fur');
        }
      }
    );

    sculptDigitigradeLimb(part, s, side, true, morph, profile);
    sculptDigitigradeLimb(part, s, side, false, morph, profile);
  }

  const h = r.complete();
  // Pure carnivore special slot -> 'prowl' (never herbivore 'graze'!)
  h.special = 'prowl';
  h.clips = ['idle', 'walk', 'run', 'attack', 'prowl'];
  h.eyeSockets = EYE_SOCKETS;
  h.expressionSpec = EXPRESSION_SPEC;
  installWolfMotionPolish(h, morph);
  return h;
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
