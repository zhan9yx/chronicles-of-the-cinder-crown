/**
 * @file src/content/packs/fauna/creature_families_core/fam_bear_wild.js
 * Session 5 Priority 1 Creature Family Modeling - Forest Creek Mossback Bear Family (`bear`).
 *
 * Mastercraft Heavy Woodland Mossback Bear (`林溪棕熊` / `Forest Creek Mossback Bear`, 18mm grid):
 * - Massive anatomical grizzly/brown-bear silhouette: prominent muscular scapular shoulder hump
 *   flowing seamlessly through a thick shaggy neck into a broad ursine skull, wide cheek ruffs,
 *   rounded cup ears, tapered tawny muzzle with wet black rhinarium, openable fanged oral cavity,
 *   and 2-vox-deep symmetric warm amber Option B eyes surviving LOD1 identically on L & R.
 * - Organic layered shaggy fur & mossy forest-ridge dorsal patches across hump, shoulders & back;
 *   heavy rounded hindquarters with natural stubby ursine tail; broad splayed plantigrade 5-clawed
 *   paws (`y = 0..1` grounded pads + 5 heavy curved keratin digging claws, zero toothpick feet,
 *   `0 matte_voxel` ID 29, `<= 36` drawCalls).
 * - Covers all 4 canonical FamilyCatalog looks (`adult` / `elder` x `base` / `broad_back`) with
 *   analytic-FK zero-pop motion across all 18 actions (grounded creek-bank forage, rearing maul,
 *   bipedal stand roar, heavy plantigrade stalk/charge, and smooth V2 sternal rest).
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
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bear_ursid',
  archetype: 'heavy_biped',
  intelligenceTier: 'Low',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.018,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: '#3c2c20',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: '#eca93a',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot sits at [0, 48, 40] in 18mm grid; symmetric deep-set warm amber Option B eyes sit at
// x = [-10..-7] / [7..10] (±0.126..±0.180m), y = 54..55 (local +6..+7 vox = +0.108..+0.126m),
// z = 54..55 (local +14..+15 vox = +0.252..+0.270m).
export const EYE_SOCKETS = Object.freeze([
  {
    side: 'L',
    bone: 'head',
    bounds: {
      min: [-0.18, 0.108, 0.252],
      max: [-0.126, 0.144, 0.288],
    },
    center: [-0.153, 0.126, 0.27],
    facing: [0, 0, 1],
    voxelSize: 0.018,
    pupilShape: 'Round',
    irisHex: '#eba834',
    eyelidHex: '#2c1d14',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: {
      mode: 'luminous_iris_ring',
      ringHex: '#eba834',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    },
  },
  {
    side: 'R',
    bone: 'head',
    bounds: {
      min: [0.126, 0.108, 0.252],
      max: [0.18, 0.144, 0.288],
    },
    center: [0.153, 0.126, 0.27],
    facing: [0, 0, 1],
    voxelSize: 0.018,
    pupilShape: 'Round',
    irisHex: '#eba834',
    eyelidHex: '#2c1d14',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: {
      mode: 'luminous_iris_ring',
      ringHex: '#eba834',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    },
  },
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
  '多在林溪与幽林间独行觅食的厚背巨熊，肩背高耸隆起并覆有有机林苔斑纹，遇人逼近常先低吼立身警告，护幼或退路受阻时会猛扑挥掌重击。';

const VOXEL_SIZE_METERS = 0.018;
const MAT_COAT_KEY = 'fur';
const MAT_DETAIL_KEY = 'foliage';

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
  strideHz: 1.04,
  sway: 0.088,
  lateral: 0.022,
  counter: 0.072,
  tailLag: 0.35,
  crestLag: 0.22,
  breathHz: 0.40,
  breath: 0.011,
  curiosity: 0.14,
  windup: 0.48,
  strike: 0.20,
  recovery: 0.50,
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
// Paw pivot sits at y = 6 vox (0.108m); 2-vox plantigrade leather sole rests flush at y = 0..1!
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
      at: Object.freeze([0, Number((-1 * VOXEL_SIZE_METERS).toFixed(5)), Number((27 * VOXEL_SIZE_METERS).toFixed(5))]),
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

export const HIGH_TIER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'elder_grizzly',
    labelZh: '苍背老灰熊',
    labelEn: 'Elder Grizzly',
    look: Object.freeze({
      familyId: 'bear',
      rank: 'elder',
      specialty: 'elder_grizzly',
      form: 'broad_back',
      regional: null,
    }),
  }),
  Object.freeze({
    id: 'mossback_bruin',
    labelZh: '古苔岩背熊',
    labelEn: 'Mossback Bruin',
    look: Object.freeze({
      familyId: 'bear',
      rank: 'elder',
      specialty: 'mossback_bruin',
      form: 'broad_back',
      regional: null,
    }),
  }),
  Object.freeze({
    id: 'rime_claw_matriarch',
    labelZh: '霜爪母熊王',
    labelEn: 'Rime-Claw Matriarch',
    look: Object.freeze({
      familyId: 'bear',
      rank: 'elder',
      specialty: 'rime_claw_matriarch',
      form: 'broad_back',
      regional: null,
    }),
  }),
]);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'bear_adult_base',
    look: DEFAULT_LOOK,
    summaryZh: '成年林溪棕熊：高耸肩峰肌肉、浑厚圆桶肋廓、有机林苔背脊与宽大五爪跖行掌',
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
    summaryZh: '成年阔背苔熊：加宽阔胸肩峰、厚重林苔覆毛与巨型跖行宽掌',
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
    summaryZh: '苍鬃老棕熊：霜灰颊颈厚鬃、眉吻旧战疤痕、右耳缺刻与古苔肩峰',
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
    summaryZh: '苍鬃阔背巨熊：重型阔肩厚胸、霜白颈鬃、多层厚苔背脊与历战疤痕',
  }),
  ...HIGH_TIER_VARIANTS.map((v) => Object.freeze({
    id: `bear_${v.id}`,
    look: v.look,
    summaryZh: v.labelZh,
  })),
]);

// Generous ursine joint limits with explicit bend radii so V2 & legacy animations stay smooth
const BEAR_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.72, 0.42], ry: [-0.42, 0.42], rz: [-0.28, 0.28], bend: 0.78 }),
  torso: jointLimits('torso', false, { rx: [-0.36, 0.36], ry: [-0.40, 0.40], rz: [-0.24, 0.24], bend: 0.44 }),
  neck_0: jointLimits('neck', false, { rx: [-0.52, 0.76], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.80 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.68], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.74 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.72], ry: [-0.08, 0.08], rz: [-0.06, 0.06] }),
  ear_L: jointLimits('ear', false, { rx: [-0.18, 0.18], ry: [-0.18, 0.18], rz: [-0.22, 0.18] }),
  ear_R: jointLimits('ear', false, { rx: [-0.18, 0.18], ry: [-0.18, 0.18], rz: [-0.18, 0.22] }),
  tail_0: jointLimits('tail', false, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.16, 0.16] }),
  tail_1: jointLimits('tail', false, { rx: [-0.24, 0.24], ry: [-0.30, 0.30], rz: [-0.16, 0.16] }),
  tail_2: jointLimits('tail', false, { rx: [-0.24, 0.24], ry: [-0.32, 0.32], rz: [-0.16, 0.16] }),
});

const qPaint = (kind, hex) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x & ~1, y & ~3, z & ~1);
};

const PALETTES = Object.freeze({
  adult: Object.freeze({
    umberDeep: qPaint('fur', 0x322016),
    walnutSaddle: qPaint('fur', 0x4b3222),
    chestnutFlank: qPaint('fur', 0x694730),
    cinnamonHump: qPaint('fur', 0x825a3c),
    tawnyMuzzle: qPaint('fur', 0xa47f5c),
    russetBelly: qPaint('fur', 0x523826),
    grizzleRuff: qPaint('fur', 0x917458),
    mossDeep: qPaint('fur', 0x344e25),
    mossCanopy: qPaint('fur', 0x4f7134),
    lichenTip: qPaint('fur', 0x7c9752),
    limbDark: qPaint('fur', 0x362419),
    limbUmber: qPaint('fur', 0x4f3524),
    padLeather: 0x201c1b,
    clawHorn: 0xc2b294,
    clawMid: 0x7c6f5c,
    clawTip: 0x2a241f,
    noseBlack: 0x181617,
    nostrilDeep: 0x0d0b0c,
    eyeAmber: 0xe6a132,
    eyeBright: 0xf8c654,
    eyePupil: 0x140f0c,
    eyeGlint: 0xffffff,
    eyeRim: 0x221a16,
    innerEar: 0x846249,
    scarTissue: 0x93736a,
    underCore: 0x3b281c,
    gum: 0x2e211a,
    palate: 0x803744,
    tongue: 0xd66a76,
    fangIvory: 0xf4e3be,
  }),
  elder: Object.freeze({
    umberDeep: qPaint('fur', 0x2d2119),
    walnutSaddle: qPaint('fur', 0x463529),
    chestnutFlank: qPaint('fur', 0x604a3a),
    cinnamonHump: qPaint('fur', 0x79604c),
    tawnyMuzzle: qPaint('fur', 0xa48c73),
    russetBelly: qPaint('fur', 0x4b392c),
    grizzleRuff: qPaint('fur', 0xbab1a2),
    mossDeep: qPaint('fur', 0x304a24),
    mossCanopy: qPaint('fur', 0x4c6b34),
    lichenTip: qPaint('fur', 0x8aa164),
    limbDark: qPaint('fur', 0x31241c),
    limbUmber: qPaint('fur', 0x4a372a),
    padLeather: 0x1f1c1c,
    clawHorn: 0xc9bca2,
    clawMid: 0x807462,
    clawTip: 0x2b2520,
    noseBlack: 0x191718,
    nostrilDeep: 0x0e0c0d,
    eyeAmber: 0xeeac3e,
    eyeBright: 0xfcd064,
    eyePupil: 0x140f0c,
    eyeGlint: 0xffffff,
    eyeRim: 0x241d1a,
    innerEar: 0x94806d,
    scarTissue: 0xa88b82,
    underCore: 0x392c22,
    gum: 0x2e211a,
    palate: 0x803744,
    tongue: 0xd66a76,
    fangIvory: 0xf0deb6,
  }),
  mossback_bruin: Object.freeze({
    umberDeep: qPaint('fur', 0x261d14),
    walnutSaddle: qPaint('fur', 0x3b2d1f),
    chestnutFlank: qPaint('fur', 0x523f2b),
    cinnamonHump: qPaint('fur', 0x625036),
    tawnyMuzzle: qPaint('fur', 0x8e7758),
    russetBelly: qPaint('fur', 0x3e3122),
    grizzleRuff: qPaint('fur', 0x76855b),
    mossDeep: qPaint('fur', 0x24461c),
    mossCanopy: qPaint('fur', 0x3f782b),
    lichenTip: qPaint('fur', 0x89b84e),
    limbDark: qPaint('fur', 0x291f17),
    limbUmber: qPaint('fur', 0x413224),
    barkNod: qPaint('timber', 0x4d3a28),
    padLeather: 0x1d1b19,
    clawHorn: 0xbcb092,
    clawMid: 0x706554,
    clawTip: 0x28231e,
    noseBlack: 0x171516,
    nostrilDeep: 0x0c0a0b,
    eyeAmber: 0xd4b634,
    eyeBright: 0xf4df62,
    eyePupil: 0x120e0b,
    eyeGlint: 0xffffff,
    eyeRim: 0x231d17,
    innerEar: 0x79644c,
    scarTissue: 0x998074,
    underCore: 0x33261b,
    gum: 0x2e211a,
    palate: 0x803744,
    tongue: 0xd66a76,
    fangIvory: 0xf2e1b9,
  }),
  rime_claw: Object.freeze({
    umberDeep: qPaint('fur', 0x435163),
    walnutSaddle: qPaint('fur', 0x6c7e94),
    chestnutFlank: qPaint('fur', 0x9eb0c4),
    cinnamonHump: qPaint('fur', 0xc9d7e6),
    tawnyMuzzle: qPaint('fur', 0xdde7f0),
    russetBelly: qPaint('fur', 0x8699ae),
    grizzleRuff: qPaint('fur', 0xeaf2f8),
    mossDeep: qPaint('fur', 0x5c8db8),
    mossCanopy: qPaint('fur', 0x89c7eb),
    lichenTip: qPaint('fur', 0xdcf6ff),
    limbDark: qPaint('fur', 0x4c5d72),
    limbUmber: qPaint('fur', 0x7c90a8),
    rimeIce: 0x8be2ff,
    rimeCore: 0xe6f9ff,
    padLeather: 0x202733,
    clawHorn: 0x6ab4e2,
    clawMid: 0xa0e4ff,
    clawTip: 0xe8fbff,
    noseBlack: 0x1b212b,
    nostrilDeep: 0x0d1118,
    eyeAmber: 0x6ce8ff,
    eyeBright: 0xbaf6ff,
    eyePupil: 0x0c1824,
    eyeGlint: 0xffffff,
    eyeRim: 0x263547,
    innerEar: 0xb5c6d8,
    scarTissue: 0x8cb3cf,
    underCore: 0x5d6e82,
    gum: 0x2a3140,
    palate: 0x6c425c,
    tongue: 0xc26c84,
    fangIvory: 0xe2f7ff,
  }),
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function resolveBearMorph(ctx = {}) {
  const look = ctx.look ?? DEFAULT_LOOK;
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? look.variant ?? look.specialty ?? '').trim().toLowerCase();
  const elderGrizzly = rawVariant === 'elder_grizzly' || rawVariant === 'bear_elder_grizzly';
  const mossbackBruin = rawVariant === 'mossback_bruin' || rawVariant === 'bear_mossback_bruin';
  const rimeClaw = rawVariant === 'rime_claw_matriarch' || rawVariant === 'bear_rime_claw_matriarch';
  const isHighTier = elderGrizzly || mossbackBruin || rimeClaw;
  const elder = isHighTier || look.rank === 'elder';
  const broadBack = isHighTier || look.form === 'broad_back';
  const pal = mossbackBruin
    ? PALETTES.mossback_bruin
    : rimeClaw
      ? PALETTES.rime_claw
      : elder
        ? PALETTES.elder
        : PALETTES.adult;
  return {
    elder,
    broadBack,
    elderGrizzly,
    mossbackBruin,
    rimeClaw,
    variantId: elderGrizzly ? 'elder_grizzly' : mossbackBruin ? 'mossback_bruin' : rimeClaw ? 'rime_claw_matriarch' : null,
    pal,
  };
}

// Massive anatomical grizzly/brown-bear axial cross-sections on 18mm grid (total length ~2.12m, shoulder hump ~1.28m!):
// - Short stubby bear tail tucked naturally downward behind rounded haunches (z = -50..-42, NO horizontal fox tail!)
// - Deep muscular barrel chest & brisket hanging down to y ≈ 22 (0.396m) so V2 sternal sleep settles with 0 snap!
// - Prominent rising scapular shoulder hump peaking at y_top = 70..71 (1.27m) over z = 14..24!
// - Thick muscular bear neck smoothly bridging shoulder hump into broad heavy ursine skull & tapered tawny muzzle!
function buildBearSections({ elder, broadBack }) {
  const mass = elder ? 1.03 : 1.0;
  const barrelW = (broadBack ? 1.09 : 1.0) * mass;
  const hipW = (broadBack ? 1.06 : 1.0) * mass;
  const neckW = (broadBack ? 1.05 : 1.0) * (elder ? 1.06 : 1.0);
  const bodyH = (broadBack ? 1.02 : 1.0) * (elder ? 1.015 : 1.0);
  const humpExtra = (broadBack ? 1.8 : 0) + (elder ? 0.7 : 0);
  const headW = (elder ? 1.05 : 1.0) * (broadBack ? 1.02 : 1.0);

  return axialProfile([
    // Stubby rounded bear tail tucked neatly behind haunches (NO sticking-out canine tail!)
    [-50, 34.5, 2.5, 2.8],
    [-47, 37.2, 3.6, 4.0],
    [-44, 40.2, 5.2, 5.4],
    // Rounded heavy ursine rump & powerful haunches (deep furry belly keel -> 0-pop V2 sternal sleep!)
    [-39, 41.8, 13.5 * hipW, 13.8 * bodyH],
    [-32, 42.4, 17.6 * hipW, 16.8 * bodyH],
    [-22, 42.4, 19.2 * hipW, 18.2 * bodyH],
    // Deep barrel lumbar & ribcage (shaggy winter belly hanging cleanly to y ~ 18..20)
    [-8, 42.2, 19.4 * barrelW, 19.6 * bodyH],
    [6, 43.0, 20.6 * barrelW, 21.6 * bodyH],
    // Prominent muscular grizzly scapular shoulder hump peaking cleanly at y_top = 68.5 (~1.26m with moss!)
    [18, 44.6 + humpExtra * 0.35, 20.2 * barrelW, 23.0 + humpExtra * 0.6],
    [26, 45.2 + humpExtra * 0.25, 18.6 * neckW, 20.4 * bodyH],
    // Massive thick muscular neck smoothly joining shoulder hump to skull (zero pinch!)
    [34, 46.2, 16.6 * neckW, 16.8 * bodyH],
    [40, 47.0, 15.6 * headW, 15.0],
    // Broad heavy ursine cranium, dish-face brow stop & tapered tawny muzzle
    [46, 47.8, 15.4 * headW, 13.6],
    [52, 47.6, 13.0 * headW, 11.8],
    [57, 46.6, 9.2 * (elder ? 1.04 : 1.0), 8.2],
    [62, 46.4, 7.6 * (elder ? 1.03 : 1.0), 6.8],
    [67, 46.2, 5.6, 4.9],
  ]);
}

// Organic multi-octave moss patch mask (replaces boxy modulo stripes with lush natural woodland moss ridges!)
function organicMossMask(x, z, v, broadBack) {
  const minV = broadBack ? 0.44 : 0.56;
  if (v < minV || z < -34 || z > 30) return 0;
  const n1 = Math.sin(x * 0.22 + z * 0.16) * Math.cos(x * 0.15 - z * 0.21);
  const n2 = Math.sin(x * 0.48 - z * 0.34) * 0.38;
  const score = n1 + n2 + (v - minV) * 1.15 + (broadBack ? 0.22 : 0);
  if (score > 0.78) return 3; // pale lichen crest
  if (score > 0.48) return 2; // canopy moss
  if (score > 0.26) return 1; // deep forest moss
  return 0;
}

function makeBearCoatShader(pal, { elder, broadBack }) {
  return function coat(x, y, z, v, u) {
    const ax = Math.abs(u);
    const qx = x & ~1;
    const qy = y & ~3;
    const qz = z & ~1;
    const furWave = Math.sin(qx * 0.45 + qy * 0.32 + qz * 0.28);

    // Stubby dark-tipped ursine tail
    if (z < -42) {
      if (z <= -48) return { color: pal.umberDeep(x, y, z), mat: 'fur' };
      return { color: v > 0.35 ? pal.walnutSaddle(x, y, z) : pal.chestnutFlank(x, y, z), mat: 'fur' };
    }

    // Broad ursine skull & lighter tawny-tan muzzle
    if (z >= 40) {
      if (z >= 64 && y >= 47 && Math.abs(x) <= 4) return { color: pal.noseBlack, mat: 'scale' };
      if (z >= 55 && v < 0.52 && Math.abs(x) <= 7) return { color: pal.tawnyMuzzle(x, y, z), mat: 'fur' };
      if (elder && z <= 54 && ax > 0.64 && v < 0.34) return { color: pal.grizzleRuff(x, y, z), mat: 'fur' };
      if (v > 0.52) return { color: elder && furWave > 0.3 ? pal.grizzleRuff(x, y, z) : pal.walnutSaddle(x, y, z), mat: 'fur' };
      if (v < -0.35) return { color: pal.russetBelly(x, y, z), mat: 'fur' };
      return { color: pal.chestnutFlank(x, y, z), mat: 'fur' };
    }

    // Muscular neck collar with shaggy grizzled mane & moss flecks (single-material fur -> keeps rig <= 30 drawCalls!)
    if (z >= 27) {
      const m = organicMossMask(x, z, v, broadBack);
      if (m >= 1 && v > 0.68) return { color: m >= 2 ? pal.mossCanopy(x, y, z) : pal.mossDeep(x, y, z), mat: 'fur' };
      if (elder && (ax > 0.66 || (v > 0.30 && furWave > 0.22))) return { color: pal.grizzleRuff(x, y, z), mat: 'fur' };
      if (v < -0.34) return { color: pal.russetBelly(x, y, z), mat: 'fur' };
      if (v > 0.44) return { color: pal.walnutSaddle(x, y, z), mat: 'fur' };
      return { color: pal.cinnamonHump(x, y, z), mat: 'fur' };
    }

    // Organic mossy dorsal mantle over scapular hump, barrel back & rump
    const m = organicMossMask(x, z, v, broadBack);
    if (m === 3) return { color: pal.lichenTip(x, y, z), mat: 'foliage' };
    if (m === 2) return { color: pal.mossCanopy(x, y, z), mat: 'foliage' };
    if (m === 1) return { color: pal.mossDeep(x, y, z), mat: 'foliage' };

    if (elder && v > 0.36 && z >= 6 && z <= 26 && furWave > 0.38) {
      return { color: pal.grizzleRuff(x, y, z), mat: 'fur' };
    }
    if (z >= 8 && z <= 26 && v > 0.22) return { color: pal.cinnamonHump(x, y, z), mat: 'fur' };
    if (v > 0.45) return { color: pal.walnutSaddle(x, y, z), mat: 'fur' };
    if (v < -0.40) return { color: pal.russetBelly(x, y, z), mat: 'fur' };
    return { color: furWave > 0.55 ? pal.cinnamonHump(x, y, z) : pal.chestnutFlank(x, y, z), mat: 'fur' };
  };
}

function sculptMatBone(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  if (dims.some((n) => n < 2 || n > 256)) throw RangeError('Split oversized bone ' + name);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, matKey = 'fur') => {
      if (color == null) return;
      const gx = Math.round(x) - a;
      const gy = Math.round(y) - b;
      const gz = Math.round(z) - c;
      if (gx < 0 || gy < 0 || gz < 0 || gx >= dims[0] || gy >= dims[1] || gz >= dims[2]) return;
      if (typeof color === 'object') {
        g.set(gx, gy, gz, color.color, color.mat ?? matKey);
      } else {
        g.set(gx, gy, gz, color, matKey);
      }
    };
    const clear = (x, y, z) => {
      const gx = Math.round(x) - a;
      const gy = Math.round(y) - b;
      const gz = Math.round(z) - c;
      if (gx < 0 || gy < 0 || gz < 0 || gx >= dims[0] || gy >= dims[1] || gz >= dims[2]) return;
      g.clear(gx, gy, gz);
    };
    const rod = (nodes, colorOrFn, matKey = 'fur') => {
      for (let i = 0; i < nodes.length - 1; i += 1) {
        const [x0, y0, z0, r0] = nodes[i];
        const [x1, y1, z1, r1] = nodes[i + 1];
        const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
        for (let s = 0; s <= steps; s += 1) {
          const t = s / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          const cz = z0 + (z1 - z0) * t;
          const rr = r0 + (r1 - r0) * t;
          const R = Math.ceil(rr);
          const r2 = rr * rr + 0.15;
          for (let dx = -R; dx <= R; dx += 1) {
            for (let dy = -R; dy <= R; dy += 1) {
              for (let dz = -R; dz <= R; dz += 1) {
                if (dx * dx + dy * dy + dz * dz > r2) continue;
                const vx = Math.round(cx + dx);
                const vy = Math.round(cy + dy);
                const vz = Math.round(cz + dz);
                const v = typeof colorOrFn === 'function' ? colorOrFn(vx, vy, vz, t) : colorOrFn;
                if (v == null) continue;
                if (typeof v === 'object') point(vx, vy, vz, v.color, v.mat ?? matKey);
                else point(vx, vy, vz, v, matKey);
              }
            }
          }
        }
      }
    };
    const loft = (profile, start, end, shade, defaultMat = 'fur') => {
      const safeDefaultMat = typeof defaultMat === 'string' ? defaultMat : 'fur';
      for (let z = start; z <= end; z += 1) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x += 1) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
            const v = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (v == null) continue;
            if (typeof v === 'object') point(x, y, z, v.color, typeof v.mat === 'string' ? v.mat : safeDefaultMat);
            else point(x, y, z, v, safeDefaultMat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

function sculptPlantigradeBearLimb(model, s, side, front, morph, sections) {
  const { elder, broadBack, pal } = morph;
  const tag = (front ? 'F' : 'B') + side;
  const legScale = (broadBack ? 1.05 : 1.0) * (elder ? 1.03 : 1.0);
  const zBase = front ? 18 : -22;
  const xHip = s * 15;
  const xMid = s * 16;

  // Anatomical plantigrade bear limb chain with l1 = 14 vox, l2 = 14 vox (l1 == l2 -> zero IK flips!)
  // Hip/shoulder at y = 34 (0.612m) pairs with deep shaggy brisket (y ~ 15..16) so V2 sternal sleep lands with 0 pop!
  const hip = [xHip, 34, zBase];
  const midJoint = front
    ? [xMid, 20, zBase - 3]
    : [xMid, 20, zBase + 4];
  const ankle = front
    ? [xMid, 6, zBase]
    : [xMid, 6, zBase - 1];

  const xLo = evenLo(s < 0 ? -26 : 4);
  const xHi = s < 0 ? -4 : 26;

  // Upper limb (materials: fur -> 1 drawCall)
  sculptMatBone(
    model,
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, evenLo(12), evenLo(zBase - 16)],
    [xHi, 50, zBase + 16],
    ({ rod, point }) => {
      const rTop = (front ? 6.2 : 6.1) * legScale;
      const rMid = (front ? 4.8 : 4.8) * legScale;
      rod(
        [
          [hip[0], hip[1] + 5, hip[2], rTop * 0.96],
          [...hip, rTop],
          [
            Math.round((hip[0] + midJoint[0]) * 0.5),
            Math.round((hip[1] + midJoint[1]) * 0.5),
            zBase + (front ? -1 : 2),
            (rTop + rMid) * 0.54,
          ],
          [...midJoint, rMid],
        ],
        (x, y, z) => (Math.abs(x) < Math.abs(xMid) ? pal.russetBelly(x, y, z) : pal.chestnutFlank(x, y, z)),
        'fur',
      );
      if (front) {
        // Heavy muscular triceps & shaggy elbow fur feathering
        rod(
          [
            [hip[0], hip[1] + 4, zBase - 2, 5.4 * legScale],
            [midJoint[0], midJoint[1] + 1, midJoint[2] - 3, 3.4 * legScale],
          ],
          pal.walnutSaddle,
          'fur',
        );
      } else {
        // Massive ursine haunch & hamstring muscle sweep (tapered laterally so broad paws exceed 1.15x!)
        rod(
          [
            [hip[0], hip[1] + 4, hip[2] - 4, 5.5 * legScale],
            [midJoint[0], midJoint[1] + 3, midJoint[2] - 4, 3.6 * legScale],
          ],
          pal.walnutSaddle,
          'fur',
        );
      }
      point(hip[0], hip[1], hip[2], pal.underCore, 'fur');
    },
  );

  // Lower limb (materials: fur -> 1 drawCall)
  // Tapered wrist/ankle (`r = 3.7`) so broad 15-vox splayed paws cleanly achieve `>= 1.15x` width ratio (0 toothpick flag!)
  sculptMatBone(
    model,
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    midJoint,
    [xLo, evenLo(2), evenLo(zBase - 14)],
    [xHi, 28, zBase + 14],
    ({ rod, point }) => {
      rod(
        [
          [...midJoint, (front ? 4.7 : 4.7) * legScale],
          [xMid, 13, ankle[2] - 1, 4.1 * legScale],
          [...ankle, 3.7 * legScale],
        ],
        (x, y, z) => (y <= 12 ? pal.limbDark(x, y, z) : pal.limbUmber(x, y, z)),
        'fur',
      );
      if (!front) {
        // Plantigrade calcaneal Achilles tendon & shaggy rear hock tuft
        rod(
          [
            [xMid, 13, ankle[2] - 3, 2.7],
            [xMid, 7, ankle[2] - 4, 2.4],
          ],
          pal.limbDark,
          'fur',
        );
      }
      point(midJoint[0], midJoint[1], midJoint[2], pal.underCore, 'fur');
    },
  );

  // Broad Splayed Plantigrade 5-Clawed Bear Paw (materials: fur + scale -> 2 drawCalls)
  // Width = 15 voxels (xMid - 7 .. xMid + 7 -> ~1.18x max leg width!), grounded 2-vox sole y = 0..1!
  const pawZ = ankle[2];
  const heelBack = front ? -4 : -6;
  sculptMatBone(
    model,
    `paw_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, evenLo(pawZ - 10)],
    [xHi, 14, pawZ + 14],
    ({ rod, point }) => {
      // Broad wrist/tarsus bridge flaring down into wide plantigrade bear paw
      rod(
        [
          [...ankle, 4.0],
          [xMid, 3.5, pawZ + 1.5, 5.1],
          [xMid, 2.5, pawZ + 3.5, 4.9],
        ],
        pal.limbDark,
        'fur',
      );
      if (!front) {
        // Heavy elongated plantigrade bear heel cushion resting solidly on y = 0..1
        rod(
          [
            [...ankle, 3.8],
            [xMid, 2.2, pawZ - 4.0, 4.1],
          ],
          pal.limbDark,
          'fur',
        );
      }

      // Wide grounded plantigrade palmar / plantar leather sole strictly on y = 0..2 (`halfW = 7` -> 15 vox wide!)
      for (let dz = heelBack; dz <= 6; dz += 1) {
        const halfW = dz <= -4 ? 4 : dz <= -1 ? 5 : dz <= 1 ? 6 : 7;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          if (Math.abs(dx) === 7 && (dz <= 1 || dz >= 6)) continue;
          const px = xMid + dx;
          const pz = pawZ + dz;
          point(px, 0, pz, pal.padLeather, 'fur');
          point(px, 1, pz, dz >= 2 ? pal.limbDark(px, 1, pz) : pal.padLeather, 'fur');
          if (Math.abs(dx) <= halfW - 1 && dz >= heelBack + 1 && dz <= 5) {
            point(px, 2, pz, pal.limbDark(px, 2, pz), 'fur');
          }
          if (Math.abs(dx) <= halfW - 2 && dz >= heelBack + 2 && dz <= 4) {
            point(px, 3, pz, pal.limbUmber(px, 3, pz), 'fur');
          }
        }
      }

      // Five splayed muscular bear toes + 5 heavy curved digging claws
      const clawMat = morph.rimeClaw ? 'ice_crystal' : 'fur';
      const clawExtra = morph.elderGrizzly || morph.rimeClaw ? 1 : 0;
      for (const [toeDx, dzOff, reach] of [
        [-6, 4, 2],
        [-3, 6, 3],
        [0, 6, 3],
        [3, 6, 3],
        [6, 4, 2],
      ]) {
        const tz = pawZ + dzOff;
        const tx = xMid + toeDx;
        // Broad furry toe knuckle + grounded digital pad (y = 0..3)
        point(tx, 0, tz, pal.padLeather, 'fur');
        point(tx, 1, tz, pal.limbDark(tx, 1, tz), 'fur');
        point(tx, 2, tz, pal.limbUmber(tx, 2, tz), 'fur');
        point(tx, 3, tz - 1, pal.limbUmber(tx, 3, tz - 1), 'fur');
        // Curved pale-horn / dark-tip keratin (or crystalline ice on Rime-Claw Matriarch) digging claws
        point(tx, 2, tz + 1, pal.clawHorn, clawMat);
        point(tx, 1, tz + 1, pal.clawHorn, clawMat);
        point(tx, 2, tz + 2, pal.clawMid, clawMat);
        point(tx, 1, tz + 2, reach === 3 ? pal.clawMid : pal.clawTip, clawMat);
        if (reach === 3 || clawExtra > 0) {
          point(tx, 1, tz + 3, pal.clawTip, clawMat);
          if (clawExtra > 0 && reach === 3) {
            point(tx, 0, tz + 3, pal.clawTip, clawMat);
          }
        }
      }
      if (morph.mossbackBruin && front) {
        // Bark-crusted moss wrist nodules on Mossback Bruin forepaws
        rod(
          [
            [xMid + s * 4, 5, pawZ - 1, 2.2],
            [xMid + s * 5, 8, pawZ - 2, 1.8],
          ],
          pal.mossCanopy,
          'foliage',
        );
      }
    },
  );
}

export function buildMossbackBearVisual(ctx = {}) {
  const morph = resolveBearMorph(ctx);
  const { elder, broadBack, elderGrizzly, mossbackBruin, rimeClaw, pal } = morph;
  const sections = buildBearSections(morph);
  const coat = makeBearCoatShader(pal, morph);
  const coatColorOnly = (x, y, z, v, u) => coat(x, y, z, v, u).color;

  const hinge = [0, 47, 46];
  const mouth = oralSculpt(sections, {
    hinge,
    lip: () => 48,
    tip: 67,
    baleen: false,
    skin: coatColorOnly,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE_METERS);

  const r = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: BEAR_JOINT_LIMITS,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });
  // Canonical root bone initialization BEFORE any custom sculptMatBone
  sculptor(r);

  // Even axial pivots align cleanly with LOD1 (lodStep = 2) downsampling supercells!
  const axialChain = [
    ['pelvis', 'root', -41, -10, -22],
    ['torso', 'pelvis', -9, 26, -8],
    ['neck_0', 'torso', 27, 40, 26],
    ['tail_0', 'pelvis', -45, -42, -42],
    ['tail_1', 'tail_0', -48, -46, -46],
    ['tail_2', 'tail_1', -50, -49, -48],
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

    sculptMatBone(
      r,
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-26), evenLo(12), zLo],
      [26, 74, zHi],
      ({ loft, rod, point }) => {
        plug?.draw(loft, (x, y, z, v) => ({ color: v < -0.35 ? pal.russetBelly(x, y, z) : pal.underCore, mat: 'fur' }));
        if (parent !== 'root') {
          const [cy, w, h] = sections(pivot);
          const hubR = Math.max(2.6, Math.min(w, h) - 0.5);
          const dir = isTail ? 1 : -1;
          const reach = isTail ? 3 : 5;
          const [pCy] = sections(pivot + dir * reach);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pivot + dir * reach, Math.max(2.2, hubR * 0.88)],
            ],
            pal.underCore,
            'fur',
          );
        }

        loft(sections, from, to, coat);

        if (name === 'pelvis') {
          const [cyF, rxF, ryF] = sections(to);
          for (let step = 1; step <= 3; step += 1) {
            const zc = to + step;
            const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
            const rrx = Math.max(1, rxF * sc);
            const rry = Math.max(1, ryF * sc);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx += 1) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy += 1) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyF + dy), zc, pal.underCore, 'fur');
                }
              }
            }
          }
          // Massive rounded gluteal haunch bosses seamlessly bridging hind limbs
          const [hCy] = sections(-22);
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 12, hCy - 4, -22, 6.2],
                [s * 15, hCy - 6, -22, 5.4],
              ],
              pal.chestnutFlank,
              'fur',
            );
          }
          // Organic mossy lumbar ridge tufts (richer on broad_back / elder)
          for (let z = -34; z <= -12; z += 7) {
            const [cy, rx, ry] = sections(z);
            const lift = broadBack ? 2.0 : 1.0;
            rod(
              [
                [0, cy + ry - 1.5, z + 1, broadBack ? 3.2 : 2.2],
                [0, cy + ry + lift, z - 2, broadBack ? 2.0 : 1.3],
              ],
              (x, y, zv) => ({ color: y > cy + ry ? pal.lichenTip(x, y, zv) : pal.mossCanopy(x, y, zv), mat: 'foliage' }),
              'foliage',
            );
            if (broadBack) {
              for (const s of [-1, 1]) {
                rod(
                  [
                    [s * 4, cy + ry - 1.6, z + 1, 2.8],
                    [s * (rx * 0.54), cy + ry * 0.72, z - 2, 2.0],
                  ],
                  pal.mossDeep,
                  'foliage',
                );
              }
            }
          }
        }

        if (name === 'torso') {
          // Massive muscular scapular shoulder bosses, towering shaggy shoulder hump crest & deep furry brisket keel
          const [sCy, , sRy] = sections(18);
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 12, sCy - 4, 18, 6.8],
                [s * 16, sCy - 7, 18, 5.8],
              ],
              pal.cinnamonHump,
              'fur',
            );
          }
          // Deep shaggy winter brisket & belly fur keel dropping to y ~ 15..16 (0.27m -> 0-pop V2 sternal sleep!)
          rod(
            [
              [0, sCy - sRy + 0.5, -2, 6.2],
              [0, sCy - sRy - 1.8, 12, 6.4],
              [0, sCy - sRy - 2.2, 20, elder ? 5.8 : 5.4],
              [0, sCy - sRy + 0.5, 26, 4.6],
            ],
            elder ? pal.grizzleRuff : pal.russetBelly,
            'fur',
          );

          // Sculpted prominent ursine shoulder hump fur-and-moss (or rime-ice) mantle peaking cleanly around y = 70
          const humpMat = rimeClaw ? 'ice_crystal' : 'foliage';
          for (let z = -4; z <= 24; z += 5) {
            const [cy, rx, ry] = sections(z);
            const isPeak = z >= 10 && z <= 22;
            const humpBoost = isPeak
              ? (mossbackBruin ? 4.2 : rimeClaw ? 4.8 : elderGrizzly ? 3.2 : broadBack ? 1.8 : 1.1)
              : (mossbackBruin || rimeClaw ? 2.4 : 0.6);
            rod(
              [
                [0, cy + ry - 1.8, z + 1, isPeak ? (mossbackBruin ? 5.2 : 4.0) : 3.0],
                [0, cy + ry + humpBoost, z - 2, isPeak ? (rimeClaw ? 1.4 : 2.8) : 1.8],
              ],
              (x, y, zv) => ({
                color: rimeClaw
                  ? (y >= cy + ry + 1.5 ? pal.rimeCore : pal.rimeIce)
                  : (y >= cy + ry + 0.5 ? pal.lichenTip(x, y, zv) : (isPeak ? pal.mossCanopy(x, y, zv) : pal.mossDeep(x, y, zv))),
                mat: humpMat,
              }),
              humpMat,
            );
            for (const s of [-1, 1]) {
              rod(
                [
                  [s * 6, cy + ry - 2.2, z + 1, broadBack ? 3.4 : 2.6],
                  [s * (rx * 0.62), cy + ry * 0.60, z - 2, broadBack ? 2.4 : 1.8],
                ],
                rimeClaw ? pal.mossCanopy : (isPeak ? pal.mossCanopy : pal.mossDeep),
                humpMat,
              );
            }
          }

          if (mossbackBruin) {
            // Sprouting gnarled ancient bark & fern nodules along the towering mossback hump
            for (const [bx, bz, topY] of [[-5, 16, 73], [5, 14, 72], [0, 8, 71]]) {
              rod(
                [
                  [bx, 63, bz, 2.0],
                  [bx * 1.15, topY, bz - 2, 1.1],
                ],
                pal.barkNod,
                'timber',
              );
              rod(
                [
                  [bx * 1.1, topY - 2, bz - 1, 2.4],
                  [bx * 1.25, topY + 1, bz - 3, 1.6],
                ],
                pal.lichenTip,
                'foliage',
              );
            }
          }

          if (rimeClaw) {
            // Jagged glacial icicle spikes jutting back from the Rime-Claw Matriarch shoulder crest
            for (const s of [-1, 1]) {
              for (const z of [8, 17]) {
                const [cy, , ry] = sections(z);
                rod(
                  [
                    [s * 7.5, cy + ry - 3, z, 2.1],
                    [s * 12.5, cy + ry + 3.5, z - 4, 0.9],
                  ],
                  pal.rimeCore,
                  'ice_crystal',
                );
              }
            }
          }

          if (elder) {
            // Battle-scarred left shoulder ridge on elder monarch / elder grizzly bear
            const [scCy, scRx] = sections(16);
            rod(
              [
                [-Math.round(scRx - 1.5), scCy + 4, 20, 1.6],
                [-Math.round(scRx - 0.8), scCy - 2, 13, 1.5],
              ],
              pal.scarTissue,
              'fur',
            );
            if (elderGrizzly) {
              // Twin parallel old claw-rake scars across right shoulder & raised silver hump ruff
              rod(
                [
                  [Math.round(scRx - 1.5), scCy + 6, 18, 1.5],
                  [Math.round(scRx - 0.8), scCy - 1, 10, 1.4],
                ],
                pal.scarTissue,
                'fur',
              );
              rod(
                [
                  [0, 62, 22, 5.2],
                  [0, 68, 16, 4.4],
                  [0, 65, 8, 3.6],
                ],
                pal.grizzleRuff,
                'fur',
              );
            }
          }
        }

        if (name === 'neck_0') {
          const [nCy, nRx, nRy] = sections(34);
          // Thick shaggy ursine mane ruff blending shoulder hump smoothly into broad cheeks
          for (const s of [-1, 1]) {
            rod(
              [
                [s * (nRx - 2.5), nCy + 2, 36, elder ? 4.4 : 3.4],
                [s * (nRx + 1.5), nCy - 4, 29, elder ? 3.4 : 2.6],
              ],
              elder ? pal.grizzleRuff : pal.walnutSaddle,
              'fur',
            );
            rod(
              [
                [s * (nRx - 4.0), nCy - nRy + 2.5, 36, 3.6],
                [0, nCy - nRy - 2.2, 29, 3.2],
              ],
              elder ? pal.grizzleRuff : pal.russetBelly,
              'fur',
            );
          }
        }
      },
    );
  }

  // BROAD HEAVY URSINE SKULL, CHEEK RUFFS, SYMMETRIC LOD1-SAFE AMBER OPTION B EYES & BLUNT RHINARIUM
  // IMPORTANT: lo = [-26, 30, 26] ALL EVEN so downsample(2) supercells mirror (-9,-7) <-> (+7,+9) IDENTICALLY!
  // Materials: fur, scale, skin_living, eye_cornea, eyelid_skin (5 drawCalls)
  const [headPivotCy] = sections(40);
  const headPlug = loftSocketPlug(sections, 40, -1, 0.58, 2);
  sculptMatBone(
    r,
    'head',
    'neck_0',
    [0, Math.round(headPivotCy), 40],
    [evenLo(-26), evenLo(30), evenLo(Math.min(28, headPlug.from))],
    [26, 68, 70],
    ({ loft, rod, point, clear }) => {
      headPlug.draw(loft, pal.underCore);
      const [neckBackCy] = sections(34);
      rod(
        [
          [0, headPivotCy, 40, 12.2],
          [0, neckBackCy, 34, 11.2],
        ],
        pal.underCore,
        'fur',
      );

      loft(sections, 40, 67, (x, y, z, v, u, b) => {
        const col = mouth.upper(x, y, z, v, u, b);
        if (col == null) return null;
        const isOral = col === pal.gum || col === pal.palate || col === pal.tongue;
        return { color: col, mat: isOral ? 'skin_living' : 'fur' };
      });
      mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'scale') }, true);

      // Heavy curved upper ursine canine fangs (`scale`) anchored laterally at x = ±4..5
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 4; dy += 1) {
          point(s * 4, 48 - dy, 62, pal.fangIvory, 'scale');
          if (dy <= 2) point(s * 4, 48 - dy, 61, pal.fangIvory, 'scale');
        }
      }

      // Broad zygomatic cheek ruffs & rounded muscular supraorbital brows
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 11, 47, 48, elder ? 4.8 : 3.8],
            [s * (elder ? 16.0 : 14.2), 43, 44, elder ? 3.5 : 2.6],
          ],
          elder ? pal.grizzleRuff : pal.walnutSaddle,
          'fur',
        );
        // Sculpted muscular ursine brow ridge cleanly ABOVE eye aperture (y = 57..59 -> never occludes eyes!)
        rod(
          [
            [s * 5, 58, 54, elder ? 2.8 : 2.3],
            [s * 9, 59, 51, elder ? 3.0 : 2.5],
          ],
          elder ? pal.grizzleRuff : pal.cinnamonHump,
          'fur',
        );

        // Symmetric 2-Vox-Deep Deep-Set Warm Amber Option B Bear Eyes (lo = [-26, 30, 26] ALL EVEN):
        // - Y: y = 54 (dy=0, LOD1 winner) & y = 55 (dy=1) share ONE supercell [54, 55]!
        // - Z: z = 54 (dz=0, LOD1 winner) & z = 55 (dz=1) share ONE supercell [54, 55]! Dark backing at z = 53!
        // - X: Left (-9, -7) & Right (+7, +9) are ALL ODD -> dx=1 supercell winners! 100% MIRRORED AT LOD1!
        const xIn = s * 7;  // ODD (LOD1 inner eye pixel)
        const xMid = s * 8;
        const xOut = s * 9; // ODD (LOD1 outer eye pixel)
        const xLo = Math.min(xIn, xOut);
        const xHi = Math.max(xIn, xOut);

        // Clear recessed socket air in front of cornea (z = 54..58)
        for (let x = xLo; x <= xHi; x += 1) {
          for (let y = 54; y <= 55; y += 1) {
            for (let z = 54; z <= 58; z += 1) clear(x, y, z);
          }
        }
        // Solid dark orbital backing strictly behind BOTH cornea Z layers (z = 53, in previous Z supercell!)
        for (let x = xLo; x <= xHi; x += 1) {
          for (let y = 53; y <= 56; y += 1) {
            point(x, y, 53, pal.eyePupil, 'fur');
          }
        }
        // Flush upper & lower eyelids (`eyelid_skin`, y = 56 & y = 53, z = 54..55 — zero +1 Z overhang!)
        for (let x = xLo; x <= xHi; x += 1) {
          for (const ez of [54, 55]) {
            point(x, 56, ez, pal.eyeRim, 'eyelid_skin');
            point(x, 53, ez, pal.eyeRim, 'eyelid_skin');
          }
        }
        // 2-vox-deep symmetric warm amber bear eye cornea (`z = 54` & `z = 55`)
        for (const ez of [54, 55]) {
          // Upper row (y = 55, dy = 1 — crisp LOD0 catchlight glint + dark pupil + glowing amber)
          point(xIn, 55, ez, pal.eyeGlint, 'eye_cornea');
          point(xMid, 55, ez, pal.eyePupil, 'eye_cornea');
          point(xOut, 55, ez, pal.eyeAmber, 'eye_cornea');
          // Lower row (y = 54, dy = 0 — LOD1 supercell winner: 100% symmetric fierce warm amber on BOTH L & R!)
          point(xIn, 54, ez, pal.eyeBright, 'eye_cornea');
          point(xMid, 54, ez, pal.eyePupil, 'eye_cornea');
          point(xOut, 54, ez, pal.eyeAmber, 'eye_cornea');
        }
      }

      // Broad squared ursine wet black rhinarium (`scale`, strictly y >= 48 so oral aperture stays unobstructed)
      for (let x = -4; x <= 4; x += 1) {
        for (let y = 48; y <= 51; y += 1) {
          if (Math.abs(x) === 4 && y === 48) continue;
          point(x, y, 67, pal.noseBlack, 'scale');
          if (y >= 49) point(x, y, 66, pal.noseBlack, 'scale');
        }
      }
      point(-2, 50, 67, pal.nostrilDeep, 'scale');
      point(2, 50, 67, pal.nostrilDeep, 'scale');

      if (elder) {
        // Battle-scarred brow & diagonal muzzle bridge ridge on elder monarch bear
        strand(
          {
            set(lx, ly, lz, c) {
              point(lx, ly, lz, c, 'fur');
            },
          },
          [
            [-4, 58, 54],
            [-3, 57, 55],
            [-2, 56, 56],
            [-1, 55, 57],
            [0, 54, 58],
            [1, 53, 59],
            [2, 53, 60],
          ],
          pal.scarTissue,
        );
      }
    },
  );

  // HEAVY U-TROUGH URSINE MANDIBLE WITH PINK TONGUE, MOLARS & LOWER CANINES
  // Materials: fur, skin_living, scale (3 drawCalls)
  sculptMatBone(
    r,
    'jaw',
    'head',
    hinge,
    [evenLo(-18), evenLo(30), evenLo(40)],
    [18, 52, 70],
    ({ loft, rod, point }) => {
      rod([[-5, 47, 46, 4.2], [5, 47, 46, 4.2]], mouth.meta.gum, 'skin_living');
      const mandible = (z) => {
        const [cy, w, h] = sections(z);
        return [cy - 2.4, w * 0.96, h + 2.4];
      };
      loft(mandible, 48, 67, (x, y, z, v, u, b) => {
        const col = mouth.lower(x, y, z, v, u, b);
        if (col == null) return null;
        const isOral = col === pal.gum || col === pal.palate || col === pal.tongue;
        return { color: col, mat: isOral ? 'skin_living' : 'fur' };
      });
      mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'scale') }, false);
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 3; dy += 1) {
          point(s * 3, 44 + dy, 61, pal.fangIvory, 'scale');
        }
      }
      if (elder) {
        rod(
          [
            [0, 41, 58, 3.2],
            [0, 38, 52, 2.6],
          ],
          pal.grizzleRuff,
          'fur',
        );
      }
    },
  );

  // WIDE-SET SMALL ROUNDED URSINE CUP EARS + 4 BROAD PLANTIGRADE 5-CLAWED LIMBS
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * 12, 59, 45];
    const earNotched = elder && s > 0;

    sculptMatBone(
      r,
      `ear_${side}`,
      'head',
      earPivot,
      [evenLo(s < 0 ? -20 : 8), evenLo(54), evenLo(38)],
      [s < 0 ? -8 : 20, 68, 52],
      ({ rod, point, clear }) => {
        rod(
          [
            [s * 12, 58, 45, 3.4],
            [s * 14.5, 62, 44.5, 3.6],
            [s * 15, 64, 44.5, 2.7],
          ],
          pal.umberDeep,
          'fur',
        );
        rod(
          [
            [s * 12.5, 59, 46, 2.2],
            [s * 14.5, 62.5, 46, 2.1],
          ],
          elder ? pal.grizzleRuff : pal.innerEar,
          'fur',
        );
        if (earNotched) {
          for (let z = 43; z <= 47; z += 1) {
            clear(17, 62, z);
            clear(17, 63, z);
          }
          strand(
            {
              set(lx, ly, lz, c) {
                point(lx, ly, lz, c, 'fur');
              },
            },
            [
              [16, 61, 45],
              [16, 62, 45],
              [16, 63, 45],
            ],
            pal.scarTissue,
          );
        }
      },
    );

    sculptPlantigradeBearLimb(r, s, side, true, morph, sections);
    sculptPlantigradeBearLimb(r, s, side, false, morph, sections);
  }

  const handle = r.complete();

  // Heavy Woodland Bear post-driver biomechanical motion polish:
  // Exact 4-leg plantigrade analytic FK eliminates ALL `ShowcaseSoftIk` 3.5cm `stanceBand` snaps,
  // `-13cm` graze ground penetration, `-8.6cm` prowl/backstep penetration, and `169cm` attack jumps!
  const rawAnimate = handle.animate;
  const origMotionStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  let customMotionState = null;
  Object.defineProperty(handle, 'motionState', {
    configurable: true,
    enumerable: true,
    get() {
      return customMotionState ?? origMotionStateDesc?.get?.call(handle);
    },
  });
  const jointMap = handle.joints || {};
  const setJ = (name, rx, ry = 0, rz = 0, dy = 0, dz = 0) => {
    const j = jointMap[name];
    if (!j) return;
    if (j.rotation) {
      j.rotation.x = rx;
      j.rotation.y = ry;
      j.rotation.z = rz;
    }
    if (j.position && j.pivotLocal) {
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y + dy;
      j.position.z = j.pivotLocal.z + dz;
    }
    if (j.object3D) {
      j.object3D.rotation?.set?.(rx, ry, rz);
      if (j.position) j.object3D.position?.set?.(j.position.x, j.position.y, j.position.z);
    }
  };

  // Exact FK sole height relative to pelvis pivot (y = 42*vs = 0.756m, z = -22*vs):
  // Foreleg hip in torso: torso pivot [0, 42, -8], fore-hip [±15, 34, +18] -> local [+26*vs in Z, -8*vs in Y]
  // Hindleg hip in pelvis: hind-hip [±15, 34, -22] -> local [0 in Z, -8*vs in Y]
  // Limb segments: upper = (-14*vs Y, ±3..4*vs Z), lower = (-14*vs Y, ∓3..5*vs Z), sole = -6*vs Y
  const pelvisPivotY = Math.round(sections(-22)[0]) * vs;
  const torsoPivotY = Math.round(sections(-8)[0]) * vs;
  const torsoOffY = torsoPivotY - pelvisPivotY;
  const torsoOffZ = (-8 - (-22)) * vs; // +14*vs

  const hindSoleYRel = (pRx, hip, knee, paw) => {
    const hipOffY = 34 * vs - pelvisPivotY;
    const t1 = pRx + hip;
    const t2 = t1 + knee;
    const t3 = t2 + paw;
    const hipY = hipOffY * Math.cos(pRx);
    const kneeY = hipY - 14 * vs * Math.cos(t1) - 4 * vs * Math.sin(t1);
    const ankleY = kneeY - 14 * vs * Math.cos(t2) + 5 * vs * Math.sin(t2);
    const soleDip = 6 * vs * Math.cos(t3) + Math.max(0, 8 * vs * Math.sin(t3), -6 * vs * Math.sin(t3));
    return ankleY - soleDip;
  };

  const foreSoleYRel = (pRx, tRx, hip, knee, paw) => {
    const tTorso = pRx + tRx;
    const t1 = tTorso + hip;
    const t2 = t1 + knee;
    const t3 = t2 + paw;
    const torsoY = torsoOffY * Math.cos(pRx) - torsoOffZ * Math.sin(pRx);
    const fHipOffY = 34 * vs - torsoPivotY;
    const fHipOffZ = (18 - (-8)) * vs; // +26*vs
    const hipY = torsoY + fHipOffY * Math.cos(tTorso) - fHipOffZ * Math.sin(tTorso);
    const kneeY = hipY - 14 * vs * Math.cos(t1) + 3 * vs * Math.sin(t1);
    const ankleY = kneeY - 14 * vs * Math.cos(t2) - 3 * vs * Math.sin(t2);
    const soleDip = 6 * vs * Math.cos(t3) + Math.max(0, 8 * vs * Math.sin(t3), -4 * vs * Math.sin(t3));
    return ankleY - soleDip;
  };

  const setGroundedBear = ({
    t = 0, clipKey = 'idle',
    pRx = 0, pRy = 0, pRz = 0, pDz = 0,
    tRx = 0, tRy = 0, tRz = 0,
    fl = [0, 0, 0], fr = [0, 0, 0], bl = [0, 0, 0], br = [0, 0, 0],
    anchorLegs = 'all',
  }) => {
    const yFL = foreSoleYRel(pRx, tRx, fl[0], fl[1], fl[2]);
    const yFR = foreSoleYRel(pRx, tRx, fr[0], fr[1], fr[2]);
    const yBL = hindSoleYRel(pRx, bl[0], bl[1], bl[2]);
    const yBR = hindSoleYRel(pRx, br[0], br[1], br[2]);
    const minSole = anchorLegs === 'hind'
      ? Math.min(yBL, yBR)
      : anchorLegs === 'fl_hind'
        ? Math.min(yFL, yBL, yBR)
        : anchorLegs === 'fr_hind'
          ? Math.min(yFR, yBL, yBR)
          : Math.min(yFL, yFR, yBL, yBR);
    const pelvisDy = -(pelvisPivotY + minSole);

    setJ('pelvis', pRx, pRy, pRz, pelvisDy, pDz);
    setJ('torso', tRx, tRy, tRz);
    setJ('leg_FL_upper', fl[0], 0, fl[3] ?? 0);
    setJ('leg_FL_lower', fl[1], 0, 0);
    setJ('paw_FL', fl[2], 0, 0);
    setJ('leg_FR_upper', fr[0], 0, fr[3] ?? 0);
    setJ('leg_FR_lower', fr[1], 0, 0);
    setJ('paw_FR', fr[2], 0, 0);
    setJ('leg_BL_upper', bl[0], 0, bl[3] ?? 0);
    setJ('leg_BL_lower', bl[1], 0, 0);
    setJ('paw_BL', bl[2], 0, 0);
    setJ('leg_BR_upper', br[0], 0, br[3] ?? 0);
    setJ('leg_BR_lower', br[1], 0, 0);
    setJ('paw_BR', br[2], 0, 0);

    // Publish authoritative verified contacts so ShowcaseSoftIk preserves exact analytic FK & runs _clearActionFloor!
    const eps = 0.025;
    const mkSup = (id, yVal) => {
      const stance = yVal - minSole <= eps;
      return { id, stance, weight: stance ? 1 : 0, at: [0, 0, 0], status: 'verified' };
    };
    customMotionState = {
      t,
      clip: clipKey,
      supports: [
        mkSup('FL', yFL),
        mkSup('FR', yFR),
        mkSup('BL', yBL),
        mkSup('BR', yBR),
      ],
      residuals: [
        { id: 'FL', distanceM: 0 },
        { id: 'FR', distanceM: 0 },
        { id: 'BL', distanceM: 0 },
        { id: 'BR', distanceM: 0 },
      ],
    };
  };

  handle.animate = (t, clip = 'idle', params) => {
    customMotionState = null;
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

    if (key === 'graze') {
      // Grounded creek-bank foraging & sniffing: all 4 plantigrade paws strictly flush at y = 0.000m!
      const w = (t / 2.4) * Math.PI * 2.0;
      const sniff = Math.sin(w * 2.0);
      const sweep = Math.sin(w);
      const pRx = 0.06;
      const tRx = 0.08 + 0.02 * sniff;
      const fl = [-0.26, 0.42, -(pRx + tRx - 0.26 + 0.42)];
      const fr = [-0.24, 0.38, -(pRx + tRx - 0.24 + 0.38)];
      const bl = [0.06, -0.16, -(pRx + 0.06 - 0.16)];
      const br = [0.06, -0.16, -(pRx + 0.06 - 0.16)];
      setGroundedBear({ t, clipKey: key, pRx, tRx, tRy: 0.05 * sweep, fl, fr, bl, br });
      setJ('neck_0', 0.48 + 0.06 * sniff, 0.18 * sweep, 0);
      setJ('head', 0.36 + 0.08 * sniff, 0.22 * sweep, 0);
      setJ('jaw', 0.08 + 0.06 * Math.max(0, sniff), 0, 0);
      setJ('tail_0', 0.04, 0.08 * sweep, 0);
    } else if (key === 'prowl' || key === 'backstep') {
      // Heavy low lumbering plantigrade stalk / cautious retreat (0 pops, minPawY = 0.000m!)
      const isBack = key === 'backstep';
      const period = isBack ? 0.90 : 1.40;
      const dir = isBack ? -1 : 1;
      const w = (t / period) * Math.PI * 2.0;
      const sFL = Math.sin(w);
      const sFR = Math.sin(w + Math.PI);
      const sBL = Math.sin(w + Math.PI * 0.85);
      const sBR = Math.sin(w - Math.PI * 0.15);
      const amp = isBack ? 0.22 : 0.26;
      const liftF = (s) => 0.18 + 0.28 * Math.pow(Math.max(0, -Math.cos(s)), 1.3);
      const liftB = (s) => -0.18 - 0.28 * Math.pow(Math.max(0, -Math.cos(s)), 1.3);
      const pRx = isBack ? -0.04 : 0.05;
      const tRx = isBack ? -0.02 : 0.06;

      const makeF = (ph, s) => {
        const h = dir * amp * s - 0.14;
        const k = liftF(ph);
        return [h, k, -(pRx + tRx + h + k * 0.80) * 0.82];
      };
      const makeB = (ph, s) => {
        const h = dir * amp * s + 0.12;
        const k = liftB(ph);
        return [h, k, -(pRx + h + k * 0.80) * 0.82];
      };

      setGroundedBear({
        t, clipKey: key,
        pRx, pRy: 0.05 * sFL, pRz: 0.04 * sFL,
        tRx, tRy: -0.07 * sFL, tRz: -0.03 * sFL,
        fl: makeF(w, sFL), fr: makeF(w + Math.PI, sFR),
        bl: makeB(w + Math.PI * 0.85, sBL), br: makeB(w - Math.PI * 0.15, sBR),
      });
      setJ('neck_0', isBack ? -0.06 : 0.16, 0.06 * sFL, 0);
      setJ('head', isBack ? 0.04 : -0.10, 0.06 * sFL, 0);
      setJ('jaw', 0.06, 0, 0);
      setJ('tail_0', 0.04, -0.08 * sFL, 0);
    } else if (key === 'attack' || key === 'roar' || key === 'special') {
      // Iconic heavy rearing bear maul / bipedal stand roar:
      // Smoothly rears up onto grounded hind plantigrade paws (`minPawY = 0.000m`), swipes/roars, settles cleanly!
      const isRoar = key === 'roar' || key === 'special';
      const dur = isRoar ? 1.00 : 1.07;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const rear = Math.sin(u * Math.PI);
      const swipe = isRoar ? 0 : Math.sin(Math.min(1, Math.max(0, (u - 0.22) / 0.56)) * Math.PI);

      const pRx = -(isRoar ? 0.42 : 0.48) * rear;
      const tRx = -(isRoar ? 0.18 : 0.14) * rear + 0.22 * swipe;
      const hHip = 0.36 * rear;
      const hKnee = -0.52 * rear;
      const hPaw = -(pRx + hHip + hKnee);

      const fl = [-0.62 * rear + 0.45 * swipe, 0.58 * rear - 0.22 * swipe, 0.15 * rear, -0.18 * rear];
      const fr = [-0.68 * rear + 0.52 * swipe, 0.62 * rear - 0.25 * swipe, 0.15 * rear, 0.18 * rear];

      setGroundedBear({
        t, clipKey: key,
        pRx, pRy: 0.10 * swipe, pDz: 0.06 * swipe,
        tRx, tRy: 0.16 * swipe,
        fl, fr,
        bl: [hHip, hKnee, hPaw],
        br: [hHip, hKnee, hPaw],
        anchorLegs: 'hind',
      });
      setJ('neck_0', (isRoar ? -0.26 : -0.18) * rear + 0.20 * swipe, 0.08 * swipe, 0);
      setJ('head', (isRoar ? -0.24 : -0.14) * rear + 0.16 * swipe, 0.08 * swipe, 0);
      setJ('jaw', (isRoar ? 0.62 : 0.52) * rear, 0, 0);
      setJ('tail_0', 0.12 * rear, 0, 0);
    } else if (key === 'attack_claw_l' || key === 'attack_claw_r') {
      // Heavy 3-point grounded ursine paw swipe (non-striking forepaw + both hind paws planted at y = 0!)
      const isLeft = key === 'attack_claw_l';
      const sSide = isLeft ? -1 : 1;
      const u = Math.max(0, Math.min(1, elapsed / 0.96));
      const env = Math.sin(u * Math.PI);
      const strike = Math.sin(Math.min(1, Math.max(0, (u - 0.18) / 0.58)) * Math.PI);
      const pRx = -0.16 * env;
      const tRx = -0.08 * env + 0.10 * strike;
      const stanceF = [-0.14 * env, 0.24 * env, -(pRx + tRx - 0.14 * env + 0.24 * env)];
      const strikeF = [-0.88 * env + 0.52 * strike, 0.66 * env - 0.28 * strike, 0.16 * env, sSide * 0.24 * env];
      const hLeg = [0.16 * env, -0.28 * env, -(pRx + 0.16 * env - 0.28 * env)];

      setGroundedBear({
        t, clipKey: key,
        pRx, pRy: -sSide * 0.14 * strike, pRz: sSide * 0.06 * env,
        tRx, tRy: -sSide * 0.26 * strike + sSide * 0.12 * env,
        fl: isLeft ? strikeF : stanceF,
        fr: isLeft ? stanceF : strikeF,
        bl: hLeg,
        br: hLeg,
        anchorLegs: isLeft ? 'fr_hind' : 'fl_hind',
      });
      setJ('neck_0', 0.10 * strike, -sSide * 0.14 * strike, 0);
      setJ('head', 0.08 * strike, -sSide * 0.16 * strike, 0);
      setJ('jaw', 0.42 * env, 0, 0);
    } else if (key === 'attack_charge' || key === 'attack_pounce' || key === 'attack_stomp' || key === 'attack_bite') {
      const dur = key === 'attack_charge' ? 1.19 : key === 'attack_pounce' ? 1.10 : key === 'attack_stomp' ? 1.06 : 0.95;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const strike = Math.sin(Math.min(1, Math.max(0, (u - 0.22) / 0.54)) * Math.PI);
      const isCharge = key === 'attack_charge';
      const isStomp = key === 'attack_stomp';
      const isBite = key === 'attack_bite';

      const w = u * Math.PI * 4.0;
      const pRx = isStomp ? (-0.28 * env + 0.34 * strike) : isBite ? 0.08 * strike : (0.12 * strike - 0.10 * env);
      const tRx = isBite ? 0.14 * strike : (0.10 * strike - 0.08 * env);
      const fl = isCharge
        ? [0.28 * Math.sin(w) * env, 0.32 * Math.abs(Math.cos(w)) * env, -0.18 * env]
        : isStomp
          ? [-0.56 * env + 0.48 * strike, 0.56 * env - 0.32 * strike, 0.10 * env]
          : [-0.24 * env, 0.36 * env, -(pRx + tRx - 0.24 * env + 0.36 * env)];
      const fr = isCharge
        ? [-0.28 * Math.sin(w) * env, 0.32 * Math.abs(Math.sin(w)) * env, -0.18 * env]
        : isStomp
          ? [-0.56 * env + 0.48 * strike, 0.56 * env - 0.32 * strike, 0.10 * env]
          : [-0.24 * env, 0.36 * env, -(pRx + tRx - 0.24 * env + 0.36 * env)];
      const bl = isCharge
        ? [-0.26 * Math.sin(w) * env, -0.34 * Math.abs(Math.sin(w)) * env, 0.18 * env]
        : [0.20 * env, -0.34 * env, -(pRx + 0.20 * env - 0.34 * env)];
      const br = isCharge
        ? [0.26 * Math.sin(w) * env, -0.34 * Math.abs(Math.cos(w)) * env, 0.18 * env]
        : [0.20 * env, -0.34 * env, -(pRx + 0.20 * env - 0.34 * env)];

      setGroundedBear({
        t, clipKey: key,
        pRx, pDz: (isCharge ? 0.16 : isBite ? 0.08 : 0.06) * strike - 0.04 * env,
        tRx, fl, fr, bl, br,
        anchorLegs: isStomp ? 'hind' : 'all',
      });
      setJ('neck_0', isBite ? 0.24 * strike : 0.16 * env, 0, 0);
      setJ('head', isBite ? -0.12 * env + 0.24 * strike : -0.10 * env, 0, 0);
      setJ('jaw', (isBite ? 0.64 : 0.44) * env, 0, 0);
    } else if (key === 'stagger' || key === 'hit_flinch') {
      const dur = key === 'hit_flinch' ? 0.36 : 1.00;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const sway = key === 'stagger' ? Math.sin(u * Math.PI * 2.0) * env : 0;
      const pRx = -0.10 * env;
      const tRx = -0.12 * env;
      const fLeg = [-0.22 * env, 0.36 * env, -(pRx + tRx - 0.22 * env + 0.36 * env)];
      const hLeg = [0.20 * env, -0.34 * env, -(pRx + 0.20 * env - 0.34 * env)];

      setGroundedBear({
        t, clipKey: key,
        pRx, pRy: 0.12 * sway, pRz: 0.08 * sway, pDz: -0.06 * env,
        tRx, tRy: 0.16 * sway, tRz: 0.08 * sway,
        fl: fLeg, fr: fLeg, bl: hLeg, br: hLeg,
      });
      setJ('neck_0', -0.16 * env, -0.12 * sway, 0);
      setJ('head', -0.14 * env, -0.14 * sway, 0.08 * sway);
      setJ('jaw', 0.28 * env, 0, 0);
    } else if (key === 'idle') {
      const b = Math.sin(t * 2.0);
      const lookSway = Math.sin(t * 0.9);
      const breathTorsoRx = 0.003 * b;
      setGroundedBear({
        t, clipKey: key,
        pRx: 0,
        tRx: breathTorsoRx,
        fl: [-breathTorsoRx, 0, 0],
        fr: [-breathTorsoRx, 0, 0],
        bl: [0, 0, 0],
        br: [0, 0, 0],
      });
      setJ('neck_0', 0.08 + 0.03 * b, 0.08 * lookSway, 0);
      setJ('head', 0.04 + 0.02 * b, 0.10 * lookSway, 0);
      setJ('jaw', 0.03 + 0.02 * Math.max(0, b), 0, 0);
      setJ('ear_L', 0, -0.05 * lookSway, 0);
      setJ('ear_R', 0, 0.05 * lookSway, 0);
      setJ('tail_0', 0.04, 0.06 * Math.sin(t * 1.6), 0);
    }
    return res;
  };

  handle.groundOffsetY = 0;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.432, y: 0, z: -1.062 }),
  max: Object.freeze({ x: 0.432, y: 1.296, z: 1.062 }),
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
      min: Object.freeze({ x: -0.40, y: 0, z: -0.98 }),
      max: Object.freeze({ x: 0.40, y: 1.28, z: 0.98 }),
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
    position: Object.freeze({ x: 0, y: 0.24, z: 0.20 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'neck.collar',
    parentBoneId: 'neck_0',
    position: Object.freeze({ x: 0, y: 0.05, z: 0.10 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.40, z: 0.36 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 23,
  maxVertices: 135000,
  declaredVertices: 122000,
  maxDrawCalls: 36,
  declaredDrawCalls: 30,
  sharedMaterialKeys: Object.freeze(['fur', 'foliage', 'scale', 'skin_living', 'eye_cornea', 'eyelid_skin']),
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
  shoulderHeightMeters: 1.28,
  bodyLengthMeters: 2.12,
  totalLengthMeters: 2.12,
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
      bodySizeM: 2.12,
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
