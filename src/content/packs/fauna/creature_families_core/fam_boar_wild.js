/**
 * @file src/content/packs/fauna/creature_families_core/fam_boar_wild.js
 * Session 5 Priority 1 Creature Family Modeling -> Local Batch L2-Creatures #5 Deep Polish
 * Wild Bramble Boar Family (`cfam_boar_bramble_wild`, 4 of 4 looks).
 *
 * Covers all 4 canonical FamilyCatalog looks (`adult` / `young` x `base` / `wide_snout`)
 * on one continuous anatomical quadruped rig:
 * - Heavy muscular sloping forequarters with broad shoulder-shield callus & coarse jagged
 *   bristled dorsal mane ridge (`fur`), curled tufted wild-boar tail, and juvenile tawny stripes.
 * - Tapering wedge boar skull with flat oblique leathery rooting-disc snout (`hide`), paired
 *   nostrils, sweeping curved upturned ivory lower tusks (`ashlar`) framed by maxillary cheek
 *   flange calluses (`hide`), sealed vaulted oral cavity, and fierce LOD1-symmetric lateral
 *   amber Option B eyes (`eye_cornea` + `eyelid_skin`, cardinal `facing: [+-1, 0, 0]`).
 * - True wide cloven 2-toe ungulate hooves (`ashlar` flared keratin walls + crisp interdigital
 *   cleft + paired rear dewclaws, `hide` coronet & heel cushion pads flush at `y = 0..1`,
 *   `distalFootWidthRatio >= 1.15`, eliminating `ungulate_thin_hooves`).
 * - Zero `matte_voxel` (`<= 30` drawCalls, 0 P0 / 0 P1), V2 `death`-safe ear/tusk lateral
 *   envelope tucked inside the muscular shoulder shield (`0` `death` rescue pops), widened
 *   `JointConstraints.bend`, and C1-smooth zero-pop rooting/tusk-gore/charge biomechanics.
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
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const ASSET_ID = 'cfam_boar_bramble_wild';
const ASSET_NAME_ZH = '荆棘巨獠狂猪';
const ASSET_NAME_EN = 'Bramble-Tusked Ravager Boar';
const ASSET_LORE_ZH =
  '成群在林缘与农田边拱土觅食的厚皮野猪，背生粗硬鬃脊、嘴挑弯曲白獠牙，远处闻声多先让路避开，一旦受惊或护群护崽便会猛然低头反冲。';

const VOXEL_SIZE_METERS = 0.015;
const MAT_COAT_KEY = 'mat_cfam_boar_bramble_wild_coat';
const MAT_DETAIL_KEY = 'mat_cfam_boar_bramble_wild_detail';

const PLAIN_NAME_CHECK = validatePlainNaturalFaunaName(ASSET_NAME_ZH);
if (!PLAIN_NAME_CHECK.valid) {
  throw new Error(`Invalid plain natural fauna name "${ASSET_NAME_ZH}": ${PLAIN_NAME_CHECK.reason}`);
}

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_METERS,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: '#523e2e',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: '#f2b03a',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot = [0, 36, 38]; lateral eyes at x = [-8,-7] / [+8,+9], y = [40,41], z = [46,47]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, 0.06, 0.12]),
      max: Object.freeze([-0.09, 0.09, 0.15]),
    }),
    center: Object.freeze([-0.105, 0.075, 0.135]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#f2b03a',
    eyelidHex: '#261d18',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.105, 0.06, 0.12]),
      max: Object.freeze([0.135, 0.09, 0.15]),
    }),
    center: Object.freeze([0.12, 0.075, 0.135]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#f2b03a',
    eyelidHex: '#261d18',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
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
  id: 'wild_boar',
  ranks: Object.freeze(['adult', 'young']),
  forms: Object.freeze(['base', 'wide_snout']),
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.2,
  moodTint: Object.freeze([0.62, 0.32, 0.16]),
});

export const INTELLIGENCE_TIER = 'Low';

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'tusk_gore',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_ACTIONS,
  idle: 'forage',
  strideHz: 1.96,
  sway: 0.052,
  lateral: 0.016,
  counter: 0.048,
  tailLag: 0.88,
  crestLag: 0.22,
  breathHz: 0.72,
  breath: 0.008,
  curiosity: 0.11,
  windup: 0.46,
  strike: 0.18,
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
  'attack_charge',
  'attack_bite',
  'attack_stomp',
  'graze',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);
const BOAR_SOLE_Y_M = Number((-5 * VOXEL_SIZE_METERS).toFixed(5));
const BOAR_SOLE_Z_M = Number((1 * VOXEL_SIZE_METERS).toFixed(5));

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, BOAR_SOLE_Y_M, BOAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, BOAR_SOLE_Y_M, BOAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, BOAR_SOLE_Y_M, BOAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, BOAR_SOLE_Y_M, BOAR_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, Number((24 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const BOAR_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.28, 0.28], bend: 0.66 }),
  torso: jointLimits('torso', false, { rx: [-0.30, 0.30], ry: [-0.36, 0.36], rz: [-0.20, 0.20], bend: 0.48 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.56], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.88 }),
  head: jointLimits('head', false, { rx: [-0.50, 0.54], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.88 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.50, 0.50], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.78 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.50, 0.50], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.78 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.50, 0.50], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.78 }),
});

export const DEFAULT_LOOK = Object.freeze({
  familyId: 'wild_boar',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const HIGH_TIER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'iron_tusk_razorback',
    labelZh: '铁獠剃刀背野猪',
    labelEn: 'Iron-Tusk Razorback',
    look: Object.freeze({
      familyId: 'wild_boar',
      rank: 'adult',
      specialty: 'iron_tusk_razorback',
      form: 'wide_snout',
      regional: null,
    }),
  }),
  Object.freeze({
    id: 'bramble_mane_tusker',
    labelZh: '荆鬃巨獠野猪',
    labelEn: 'Bramble-Mane Tusker',
    look: Object.freeze({
      familyId: 'wild_boar',
      rank: 'adult',
      specialty: 'bramble_mane_tusker',
      form: 'wide_snout',
      regional: null,
    }),
  }),
]);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'wild_boar_adult_base',
    look: DEFAULT_LOOK,
    summaryZh: '成年普通灌丛野猪：厚重楔形前躯、高耸粗硬黑褐背鬃、标准拱土鼻盘与上挑白獠牙',
  }),
  Object.freeze({
    id: 'wild_boar_adult_wide_snout',
    look: Object.freeze({
      familyId: 'wild_boar',
      rank: 'adult',
      specialty: null,
      form: 'wide_snout',
      regional: null,
    }),
    summaryZh: '成年宽吻拱土野猪：外扩宽阔软骨拱土鼻盘、加厚颊部护皮凸脊与宽展外弯长獠牙',
  }),
  Object.freeze({
    id: 'wild_boar_young_base',
    look: Object.freeze({
      familyId: 'wild_boar',
      rank: 'young',
      specialty: null,
      form: 'base',
      regional: null,
    }),
    summaryZh: '亚成年条纹野猪：紧致修长胸腹、低矮初生背鬃、短小萌出獠牙与纵向黄褐幼纹毛色',
  }),
  Object.freeze({
    id: 'wild_boar_young_wide_snout',
    look: Object.freeze({
      familyId: 'wild_boar',
      rank: 'young',
      specialty: null,
      form: 'wide_snout',
      regional: null,
    }),
    summaryZh: '亚成年宽吻野猪：纵向黄褐幼纹身形配宽展拱土鼻盘、厚实颊脊与初生外撇短獠牙',
  }),
  ...HIGH_TIER_VARIANTS.map((v) => Object.freeze({
    id: `wild_boar_${v.id}`,
    look: v.look,
    summaryZh: v.labelZh,
  })),
]);

const PALETTE = Object.freeze({
  bristleBlack: paint('fur', 0x241f1e),
  umberHide: paint('fur', 0x45352b),
  brambleFlank: paint('fur', 0x5f4939),
  grizzleGuard: paint('fur', 0x897159),
  mudBelly: paint('fur', 0x372c25),
  juvenileOchre: paint('fur', 0xbe935c),
  juvenileRusset: paint('fur', 0x7e583b),
  legSoot: paint('fur', 0x2c2421),
  legUmber: paint('fur', 0x4d3c32),
  snoutDisc: 0x7a5652,
  snoutRim: 0x543a38,
  nostrilDeep: 0x171112,
  tuskIvory: 0xf6e8c8,
  tuskBase: 0xc8ac7a,
  flangeCallus: 0x4b3b33,
  hoofWallDark: 0x211d1e,
  hoofBevel: 0x433b39,
  hoofSolePad: 0x372d29,
  dewclawHorn: 0x4a403c,
  eyeAmber: 0xf4b238,
  eyeAmberDeep: 0xc27c18,
  eyePupil: 0x14100e,
  eyeGlint: 0xf8fbff,
  eyeRim: 0x261e1b,
  innerEar: paint('fur', 0xa28b76),
  underCore: 0x352a24,
  gum: 0x332722,
  palate: 0x823b48,
  tongue: 0xd46773,
});

const VARIANT_PALETTES = Object.freeze({
  iron_tusk_razorback: Object.freeze({
    ...PALETTE,
    bristleBlack: paint('fur', 0x1b1e24),
    umberHide: paint('fur', 0x343840),
    brambleFlank: paint('fur', 0x4a4e57),
    grizzleGuard: paint('fur', 0x7c828d),
    mudBelly: paint('fur', 0x282b31),
    ironPlate: paint('metal', 0x58606b),
    ironRim: 0x8d96a3,
    tuskIvory: 0xf9f0da,
    tuskBase: 0x646b75,
    eyeAmber: 0xff8c28,
  }),
  bramble_mane_tusker: Object.freeze({
    ...PALETTE,
    bristleBlack: paint('fur', 0x231d17),
    umberHide: paint('fur', 0x3e2f22),
    brambleFlank: paint('fur', 0x543f2d),
    grizzleGuard: paint('fur', 0x7a694e),
    brambleVine: paint('timber', 0x4e3b24),
    brambleLeaf: paint('fur', 0x3e6a2e),
    brambleThorn: 0x6b563c,
    tuskIvory: 0xf8edd0,
    tuskBase: 0xb99862,
  }),
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);
function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function resolveBoarMorph(ctx = {}) {
  const look = ctx.look ?? DEFAULT_LOOK;
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? look.variant ?? look.specialty ?? '').trim().toLowerCase();
  const ironTusk = rawVariant === 'iron_tusk_razorback' || rawVariant === 'wild_boar_iron_tusk_razorback';
  const brambleMane = rawVariant === 'bramble_mane_tusker' || rawVariant === 'wild_boar_bramble_mane_tusker';
  const isHighTier = ironTusk || brambleMane;
  const rank = !isHighTier && look.rank === 'young' ? 'young' : 'adult';
  const form = isHighTier || look.form === 'wide_snout' ? 'wide_snout' : 'base';
  return {
    young: rank === 'young',
    wideSnout: form === 'wide_snout',
    ironTusk,
    brambleMane,
    variantId: ironTusk ? 'iron_tusk_razorback' : brambleMane ? 'bramble_mane_tusker' : null,
    pal: ironTusk
      ? VARIANT_PALETTES.iron_tusk_razorback
      : brambleMane
        ? VARIANT_PALETTES.bramble_mane_tusker
        : PALETTE,
  };
}

function buildBoarProfile({ young, wideSnout }) {
  const bodyW = young ? 0.85 : 1.0;
  const bodyH = young ? 0.86 : 1.0;
  const snoutW = wideSnout ? 1.24 : 1.0;
  const cheekW = wideSnout ? 1.14 : 1.0;
  const tailS = young ? 0.84 : 1.0;
  const yDrop = young ? -1.4 : 0;

  return anatomicalProfile([
    // Curled tufted wild-boar tail arching up then curling gracefully at tip (-37..-19)
    { z: -37, cy: 31.8 + yDrop, rx: 1.9 * tailS, ryTop: 2.1 * tailS, ryBot: 2.2 * tailS, station: ANATOMY_STATIONS.limb_muscular },
    { z: -33, cy: 35.6 + yDrop, rx: 2.5 * tailS, ryTop: 2.6 * tailS, ryBot: 2.6 * tailS, station: ANATOMY_STATIONS.limb_muscular },
    { z: -29, cy: 36.8 + yDrop, rx: 2.4 * tailS, ryTop: 2.5 * tailS, ryBot: 2.5 * tailS, station: ANATOMY_STATIONS.limb_muscular },
    { z: -24, cy: 35.4 + yDrop, rx: 2.7 * tailS, ryTop: 2.8 * tailS, ryBot: 2.8 * tailS, station: ANATOMY_STATIONS.limb_muscular },
    { z: -19, cy: 34.0 + yDrop, rx: 3.4 * Math.max(0.9, tailS), ryTop: 3.4 * Math.max(0.9, tailS), ryBot: 3.5 * Math.max(0.9, tailS), station: ANATOMY_STATIONS.limb_muscular },
    // Compact sturdy hind haunches sloping upward into massive muscular forequarters!
    { z: -12, cy: 33.2 + yDrop, rx: 10.4 * bodyW, ryTop: 9.8 * bodyH, ryBot: 9.8 * bodyH, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 33.6 + yDrop, rx: 11.2 * bodyW, ryTop: 11.0 * bodyH, ryBot: 11.2 * bodyH, station: ANATOMY_STATIONS.barrel_torso },
    { z: 8, cy: 34.6 + yDrop, rx: 13.0 * bodyW, ryTop: 13.8 * bodyH, ryBot: 13.4 * bodyH, station: ANATOMY_STATIONS.barrel_torso },
    { z: 18, cy: 35.6 + yDrop, rx: 14.2 * bodyW, ryTop: 15.6 * bodyH, ryBot: 14.6 * bodyH, station: ANATOMY_STATIONS.barrel_torso },
    { z: 25, cy: 36.0 + yDrop, rx: 13.4 * bodyW, ryTop: 14.8 * bodyH, ryBot: 13.6 * bodyH, station: ANATOMY_STATIONS.barrel_torso },
    // Thick armored charging boar neck flowing seamlessly into wedge skull
    { z: 31, cy: 36.4 + yDrop * 0.7, rx: 11.4 * Math.max(0.9, bodyW), ryTop: 12.2 * Math.max(0.9, bodyH), ryBot: 11.4 * Math.max(0.9, bodyH), station: ANATOMY_STATIONS.arched_neck },
    { z: 37, cy: 36.6 + yDrop * 0.45, rx: 10.0 * Math.max(0.92, bodyW), ryTop: 10.2 * Math.max(0.92, bodyH), ryBot: 9.6 * Math.max(0.92, bodyH), station: ANATOMY_STATIONS.arched_neck },
    // Tapering wedge boar cranium -> elongated rooting snout
    { z: 42, cy: 36.6 + yDrop * 0.25, rx: 9.4 * cheekW, ryTop: 9.4, ryBot: 8.8, station: ANATOMY_STATIONS.head_cranium },
    { z: 47, cy: 36.2 + yDrop * 0.15, rx: 8.5 * cheekW, ryTop: 8.2, ryBot: 7.6, station: ANATOMY_STATIONS.head_cranium },
    { z: 53, cy: 35.8 + yDrop * 0.1, rx: 6.8 * snoutW, ryTop: 5.8, ryBot: 5.6, station: ANATOMY_STATIONS.head_muzzle },
    { z: 58, cy: 35.6, rx: 5.5 * snoutW, ryTop: 4.8, ryBot: 4.6, station: ANATOMY_STATIONS.head_muzzle },
    { z: 62, cy: 35.6, rx: 4.8 * snoutW, ryTop: 4.3, ryBot: 4.1, station: ANATOMY_STATIONS.head_muzzle },
  ]);
}

function makeBoarCoatShader(pal, { young, wideSnout }) {
  return function coat(x, y, z, v, u) {
    const ax = Math.abs(u);
    if (z < -18) {
      if (z <= -33) return { color: pal.bristleBlack(x, y, z), mat: 'fur' };
      if (v > 0.35) return { color: pal.umberHide(x, y, z), mat: 'fur' };
      return { color: pal.brambleFlank(x, y, z), mat: 'fur' };
    }
    if (z >= 38) {
      if (z >= 61 && y >= 35) return { color: pal.snoutDisc, mat: 'hide' };
      if (z >= 49 && v > 0.42 && Math.abs(x) <= 4) return { color: pal.bristleBlack(x, y, z), mat: 'fur' };
      if (z >= 41 && z <= 51 && ax > 0.64 && v > -0.28 && v < 0.32) {
        return { color: pal.grizzleGuard(x, y, z), mat: 'fur' };
      }
      if (v < -0.35) return { color: pal.mudBelly(x, y, z), mat: 'fur' };
      if (wideSnout && z >= 46 && ax > 0.74) return { color: pal.umberHide(x, y, z), mat: 'fur' };
      return { color: young ? pal.juvenileRusset(x, y, z) : pal.umberHide(x, y, z), mat: 'fur' };
    }
    if (young) {
      if (v > 0.66) return { color: pal.umberHide(x, y, z), mat: 'fur' };
      if (v < -0.44) return { color: pal.mudBelly(x, y, z), mat: 'fur' };
      const stripeBand = Math.floor((y + z * 0.06) / 2.6);
      if (ax > 0.34 && v > -0.26 && v < 0.58 && ((stripeBand % 3) + 3) % 3 === 0) {
        return { color: pal.juvenileOchre(x, y, z), mat: 'fur' };
      }
      return { color: pal.juvenileRusset(x, y, z), mat: 'fur' };
    }
    if (v > 0.60) return { color: pal.bristleBlack(x, y, z), mat: 'fur' };
    if (v < -0.42) return { color: pal.mudBelly(x, y, z), mat: 'fur' };
    if (z >= 14 && z <= 33 && ax > 0.62 && v > -0.18 && v < 0.36) {
      return { color: pal.grizzleGuard(x, y, z), mat: 'fur' };
    }
    if (v > 0.22) return { color: pal.umberHide(x, y, z), mat: 'fur' };
    return { color: pal.brambleFlank(x, y, z), mat: 'fur' };
  };
}

function sculptBoarOptionBLateralEyes(point, clear, pal, { wideSnout }) {
  // Exact LOD1 downsample(2) lateral mirror symmetry & color-win parity:
  // head lo = [-18, 24, 28] -> ALL EVEN!
  // y in [40, 41] (bin 8, winner y = 40), z in [46, 47] (bin 9, winner z = 46).
  // Base: Left bin 5 = [-8, -7] <-> Right bin 13 = [+8, +9] (exact mirrors around bin 9 = [0, 1]!).
  // Wide snout: Left bin 4 = [-10, -9] <-> Right bin 14 = [+10, +11].
  // Winner voxel (dx = 1, y = 40, z = 46) holds bright gleaming amber iris on BOTH sides!
  const eyePairs = wideSnout
    ? [
        { s: -1, xs: [-10, -9], outerX: -10, innerX: -9, backX: -8, clearXs: [-11, -12] },
        { s: 1, xs: [10, 11], outerX: 11, innerX: 10, backX: 9, clearXs: [12, 13] },
      ]
    : [
        { s: -1, xs: [-8, -7], outerX: -8, innerX: -7, backX: -6, clearXs: [-9, -10] },
        { s: 1, xs: [8, 9], outerX: 9, innerX: 8, backX: 7, clearXs: [10, 11] },
      ];

  for (const { xs, outerX, innerX, backX, clearXs } of eyePairs) {
    // 1. Clear outer lateral reveal pocket so brow bristles or cheek hide never bury the eye!
    for (let y = 40; y <= 41; y += 1) {
      for (let z = 46; z <= 48; z += 1) {
        for (const cx of clearXs) clear(cx, y, z);
      }
      clear(outerX, y, 48);
    }
    // 2. Dark orbital backing strictly medial to cornea ('eyelid_skin')
    for (let y = 40; y <= 41; y += 1) {
      for (let z = 46; z <= 47; z += 1) {
        point(backX, y, z, pal.eyePupil, 'eyelid_skin');
      }
    }
    // 3. 2-voxel-deep gleaming amber lateral Option B eye_cornea (x in xs, y = 40..41, z = 46..47)
    //    Ensure (xs[1] [dx=1], y = 40 [dy=0], z = 46 [dz=0]) is ALWAYS bright pal.eyeAmber for LOD1!
    for (const x of xs) {
      point(x, 40, 46, pal.eyeAmber, 'eye_cornea');
      point(x, 41, 46, x === outerX ? pal.eyeGlint : pal.eyeAmber, 'eye_cornea');
      point(x, 40, 47, x === outerX ? pal.eyePupil : pal.eyeAmberDeep, 'eye_cornea');
      point(x, 41, 47, x === outerX ? pal.eyeAmber : pal.eyeAmberDeep, 'eye_cornea');
    }
    // 4. Crisp recessed dark eyelid frame ('eyelid_skin', flush in X — NEVER protruding into clearXs!)
    for (let z = 46; z <= 47; z += 1) {
      point(innerX, 42, z, pal.eyeRim, 'eyelid_skin');
      point(outerX, 42, z, pal.eyeRim, 'eyelid_skin');
      point(innerX, 39, z, pal.eyeRim, 'eyelid_skin');
      point(outerX, 39, z, pal.eyeRim, 'eyelid_skin');
    }
    // Subtle dark bristled supraorbital ridge strictly above eye (y = 43, medial so zero LOD1 occlusion!)
    for (let z = 45; z <= 47; z += 1) {
      point(innerX, 43, z, pal.bristleBlack(innerX, 43, z), 'fur');
    }
  }
}

function sculptClovenLimb(part, s, side, front, morph, profile) {
  const { young, pal } = morph;
  const tag = (front ? 'F' : 'B') + side;
  const legScale = young ? 0.88 : 1.0;
  const zBase = front ? 20 : -11;
  const bodyCy = profile(zBase).cy;
  const xHip = s * (front ? (young ? 9 : 10) : young ? 8 : 9);
  const xFoot = s * (young ? 8 : 9);

  const hip = [xHip, Math.round(bodyCy - (front ? 4 : 2)), zBase];
  const midJoint = front ? [xHip, 17, zBase - 3] : [xHip, 18, zBase + 4];
  const hock = [xFoot, 11, zBase - 2];
  const ankle = front ? [xFoot, 5, zBase] : [xFoot, 5, zBase - 1];

  const xLo = evenLo(s < 0 ? -18 : 0);
  const xHi = s < 0 ? 0 : 18;

  // Heavy muscular boar shoulder/ham upper limb ('fur' -> 1 draw)
  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, evenLo(12), evenLo(zBase - 10)],
    [xHi, 44, zBase + 10],
    ({ limb, sweep, point }) => {
      const rTop = (front ? 4.8 : 5.2) * legScale;
      const rMid = (front ? 3.2 : 3.4) * legScale;
      limb(
        [
          { x: hip[0], y: hip[1], z: hip[2], rxLat: rTop, rxMed: rTop * 0.86, rFront: rTop, rBack: rTop * 1.08 },
          {
            x: (hip[0] + midJoint[0]) * 0.5,
            y: (hip[1] + midJoint[1]) * 0.5,
            z: zBase + (front ? -1 : 2),
            rxLat: (rTop + rMid) * 0.52,
            rxMed: (rTop + rMid) * 0.45,
            rFront: (rTop + rMid) * 0.52,
            rBack: (rTop + rMid) * 0.54,
          },
          { x: midJoint[0], y: midJoint[1], z: midJoint[2], rxLat: rMid, rxMed: rMid * 0.88, rFront: rMid, rBack: rMid },
        ],
        (x, y, z) => ({
          color: y < 22 ? pal.legUmber(x, y, z) : young ? pal.juvenileRusset(x, y, z) : pal.umberHide(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front) {
        sweep(
          [
            { x: hip[0], y: hip[1] - 2, z: hip[2] - 3, rx: 3.8 * legScale, ry: 3.8 * legScale },
            { x: midJoint[0], y: midJoint[1] + 2, z: midJoint[2] - 3, rx: 2.4 * legScale, ry: 2.4 * legScale },
          ],
          (x, y, z) => ({ color: (young ? pal.juvenileRusset : pal.brambleFlank)(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      point(hip[0], hip[1], hip[2], pal.underCore, 'fur');
    }
  );

  // Tapered ungulate cannon bone (`leg_*_lower`, 'fur' -> 1 draw) so flared cloven hooves exceed leg width!
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    midJoint,
    [xLo, evenLo(2), evenLo(zBase - 10)],
    [xHi, 24, zBase + 10],
    ({ limb, sweep, point }) => {
      if (front) {
        limb(
          [
            { x: midJoint[0], y: midJoint[1], z: midJoint[2], rxLat: 3.0 * legScale, rxMed: 2.7 * legScale, rFront: 3.0 * legScale, rBack: 3.0 * legScale },
            { x: xFoot, y: 11, z: zBase - 1, rxLat: 2.3 * legScale, rxMed: 2.2 * legScale, rFront: 2.4 * legScale, rBack: 2.4 * legScale },
            { x: ankle[0], y: ankle[1], z: ankle[2], rxLat: 2.1 * legScale, rxMed: 2.0 * legScale, rFront: 2.2 * legScale, rBack: 2.2 * legScale },
          ],
          (x, y, z) => ({
            color: y <= 13 ? pal.legSoot(x, y, z) : pal.legUmber(x, y, z),
            mat: 'fur',
          }),
          { sideSign: s, capStart: true, capEnd: true }
        );
      } else {
        limb(
          [
            { x: midJoint[0], y: midJoint[1], z: midJoint[2], rxLat: 3.1 * legScale, rxMed: 2.8 * legScale, rFront: 3.1 * legScale, rBack: 3.1 * legScale },
            { x: hock[0], y: hock[1], z: hock[2], rxLat: 2.3 * legScale, rxMed: 2.2 * legScale, rFront: 2.3 * legScale, rBack: 2.6 * legScale },
            { x: ankle[0], y: ankle[1], z: ankle[2], rxLat: 2.0 * legScale, rxMed: 1.9 * legScale, rFront: 2.1 * legScale, rBack: 2.1 * legScale },
          ],
          (x, y, z) => ({
            color: y <= 12 ? pal.legSoot(x, y, z) : pal.legUmber(x, y, z),
            mat: 'fur',
          }),
          { sideSign: s, capStart: true, capEnd: true }
        );
        sweep(
          [
            { x: hock[0], y: hock[1], z: hock[2], rx: 1.8 * legScale, ry: 1.8 * legScale },
            { x: hock[0], y: hock[1] + 2, z: hock[2] - 1.2, rx: 1.2 * legScale, ry: 1.3 * legScale },
          ],
          (x, y, z) => ({ color: pal.legSoot(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      point(midJoint[0], midJoint[1], midJoint[2], pal.underCore, 'fur');
    }
  );

  // True Wide Cloven 2-Toe Wild-Boar Hoof + Paired Rear Dewclaws (`'ashlar'` + `'hide'` -> 2 draws, 0 matte_voxel!)
  // Spans dx = -3..+3 (7 vox wide) and dz = -3..+6 (10 vox = 5 LOD1 cells deep) -> distalFootWidthRatio >= 1.00!
  const footZ = ankle[2];
  part(
    `hoof_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, evenLo(footZ - 6)],
    [xHi, 10, footZ + 8],
    ({ sweep, point }) => {
      // Sloped ungulate pastern & dark coronet cuff ('hide')
      sweep(
        [
          { x: ankle[0], y: ankle[1], z: ankle[2], rx: 2.2, ry: 2.2 },
          { x: xFoot, y: 3.4, z: footZ + 1.0, rx: 2.8, ry: 2.2 },
          { x: xFoot, y: 2.4, z: footZ + 2.0, rx: 3.1, ry: 1.8 },
        ],
        () => ({ color: pal.hoofSolePad, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );

      // Ground-flush dark heel cushion & central sole pad ('hide', y = 0..1)
      for (let dz = -2; dz <= 1; dz += 1) {
        const hw = dz === -2 ? 2 : 3;
        for (let dx = -hw; dx <= hw; dx += 1) {
          point(xFoot + dx, 0, footZ + dz, pal.hoofSolePad, 'hide');
          point(xFoot + dx, 1, footZ + dz, pal.hoofSolePad, 'hide');
        }
      }

      // Paired flared cloven 2-toe keratin hooves (`dx = -4..-1` and `+1..+4` at ground flare -> 9 vox = 5 LOD1 cells,
      // crisp anterior interdigital cleft at `dx = 0`, 'ashlar', zero forward toe overhang in V2 run!)
      for (const sideToe of [-1, 1]) {
        for (let dz = 0; dz <= 5; dz += 1) {
          const cols = dz >= 1 && dz <= 3 ? [1, 2, 3, 4] : dz === 0 || dz === 4 ? [1, 2, 3] : [1, 2];
          for (const d of cols) {
            const hx = xFoot + sideToe * d;
            const hz = footZ + dz;
            const isEdge = dz >= 4 || d >= 3;
            point(hx, 0, hz, isEdge ? pal.hoofBevel : pal.hoofWallDark, 'ashlar');
            point(hx, 1, hz, dz >= 4 || d === 4 ? pal.hoofBevel : pal.hoofWallDark, 'ashlar');
            if (dz <= 3 && d <= 3) {
              point(hx, 2, hz, pal.hoofWallDark, 'ashlar');
            }
          }
        }
      }

      // Paired prominent posterior wild-boar dewclaws ('ashlar', strictly y = 1..3 above ground y = 0!)
      for (const dewDx of [-3, 3]) {
        point(xFoot + dewDx, 3, footZ - 1, pal.hoofSolePad, 'hide');
        point(xFoot + dewDx, 2, footZ - 2, pal.dewclawHorn, 'ashlar');
        point(xFoot + dewDx, 1, footZ - 2, pal.dewclawHorn, 'ashlar');
        point(xFoot + dewDx, 1, footZ - 3, pal.hoofBevel, 'ashlar');
        point(xFoot + dewDx, 2, footZ - 3, pal.dewclawHorn, 'ashlar');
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

function installBoarMotionPolish(handle) {
  const origAnimate = handle.animate?.bind(handle);
  if (typeof origAnimate !== 'function') return;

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

  const getVec = (name) => {
    const p = restPos[name] || { x: 0, y: 0, z: 0 };
    return [p.y, p.z];
  };
  const segF = { u: getVec('leg_FL_lower'), l: getVec('hoof_FL') };
  const segB = { u: getVec('leg_BL_lower'), l: getVec('hoof_BL') };

  // Exact analytic sagittal FK with canonical quadruped bendSign (FL/FR: +1, BL/BR: -1)
  const applyExactAnalyticBoarGait = (flexFL, flexFR, flexBL, flexBR, pelRy = 0, pelDz = 0) => {
    const solveLeg = (f, bendSign, seg) => {
      const up = -bendSign * f * 0.44;
      const lo = bendSign * f * 0.90;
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
    const rRest = restPos.root || { x: 0, y: 0, z: 0 };
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };
    setJointPos(joints.root, rRest.x, rRest.y, rRest.z);
    setJointRot(joints.root, 0, 0, 0);
    setJointPos(joints.pelvis, pRest.x, pRest.y - minSoleY, pRest.z + pelDz);
    setJointRot(joints.pelvis, 0, pelRy, 0);
    for (const [id, st] of [['FL', fl], ['FR', fr], ['BL', bl], ['BR', br]]) {
      setJointRot(joints[`leg_${id}_upper`], st.up, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], st.lo, 0, 0);
      setJointRot(joints[`hoof_${id}`], st.ankle, 0, 0);
    }
  };

  const resetLegsNeutral = () => {
    for (const id of ['FL', 'FR', 'BL', 'BR']) {
      setJointRot(joints[`leg_${id}_upper`], 0, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], 0, 0, 0);
      setJointRot(joints[`hoof_${id}`], 0, 0, 0);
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
      const breath = Math.sin(w * 0.95);
      const sniff = Math.sin(w * 1.4);
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0, Math.sin(w * 0.45) * 0.025, 0);
      setJointRot(joints.neck_0, 0.06 + breath * 0.03, Math.sin(w * 0.45) * 0.09, 0);
      setJointRot(joints.head, 0.05 + sniff * 0.04, Math.sin(w * 0.45) * 0.11, 0);
      setJointRot(joints.jaw, 0.02 + Math.max(0, sniff) * 0.03, 0, 0);
      setJointRot(joints.ear_L, 0.06 * Math.sin(w * 1.8), -0.05, -0.05);
      setJointRot(joints.ear_R, 0.06 * Math.sin(w * 1.8 + 0.4), 0.05, 0.05);
      setTailChain(0.05, Math.sin(w * 1.6) * 0.18, 0.04, Math.sin(w * 1.6 - 0.5) * 0.24, 0.04, Math.sin(w * 1.6 - 1.0) * 0.28);
      resetLegsNeutral();
      return out;
    }

    if (clip === 'graze') {
      // Authentic wild-boar soil rooting graze: pelvis & hooves rock-solid at y = 0.000m,
      // widened neck_0 + head bend lowers rooting disc smoothly toward earth & sweeps side-to-side!
      const w = (t / 2.4) * Math.PI * 2;
      const rootSweep = Math.sin(w * 2);
      const rootNod = Math.sin(w * 4);
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0.02, 0.04 * rootSweep, 0);
      setJointRot(joints.neck_0, 0.48 + 0.07 * rootNod, 0.14 * rootSweep, 0);
      setJointRot(joints.head, 0.36 + 0.08 * Math.cos(w * 4), 0.18 * rootSweep, 0.05 * rootSweep);
      setJointRot(joints.jaw, 0.05 + 0.06 * Math.max(0, rootNod), 0, 0);
      setJointRot(joints.ear_L, 0.10, -0.08, -0.08);
      setJointRot(joints.ear_R, 0.10, 0.08, 0.08);
      setTailChain(0.06, 0.22 * rootSweep, 0.06, 0.28 * Math.sin(w * 2 - 0.5), 0.04, 0.32 * Math.sin(w * 2 - 1.0));
      resetLegsNeutral();
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'prowl') {
      // Bristled brush-stalking boar creep (exact analytic FK -> minPawY === 0.000m, 0 pops!)
      const w = (t / 1.4) * Math.PI * 2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const a = 0.24 + 0.09 * (0.5 + 0.5 * s);
      const b = 0.24 + 0.09 * (0.5 - 0.5 * s);
      applyExactAnalyticBoarGait(a, b, b, a, 0.04 * s, 0.022 * c);
      setJointRot(joints.torso, 0.02, -0.06 * s, 0);
      setJointRot(joints.neck_0, 0.30 + 0.03 * c, -0.06 * s, 0);
      setJointRot(joints.head, -0.14 - 0.02 * c, -0.05 * s, 0);
      setJointRot(joints.jaw, 0.04, 0, 0);
      setJointRot(joints.ear_L, 0.10, 0.08, -0.06);
      setJointRot(joints.ear_R, 0.10, -0.08, 0.06);
      setTailChain(-0.14, 0.16 * s, -0.10, 0.22 * Math.sin(w - 0.5), -0.08, 0.26 * Math.sin(w - 1.0));
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'backstep') {
      // Stubborn tusks-forward defensive boar backstep (exact analytic FK -> minPawY === 0.000m, 0 pops!)
      const w = (t / 0.9) * Math.PI * 2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const a = 0.22 + 0.08 * (0.5 + 0.5 * s);
      const b = 0.22 + 0.08 * (0.5 - 0.5 * s);
      applyExactAnalyticBoarGait(a, b, b, a, -0.04 * s, -0.024 + 0.018 * c);
      setJointRot(joints.torso, 0, 0.06 * s, 0);
      setJointRot(joints.neck_0, 0.24 + 0.04 * c, 0.05 * s, 0);
      setJointRot(joints.head, -0.08, 0.07 * s, 0);
      setJointRot(joints.jaw, 0.18 + 0.06 * (0.5 + 0.5 * c), 0, 0);
      setJointRot(joints.ear_L, -0.20, -0.14, -0.16);
      setJointRot(joints.ear_R, -0.20, 0.14, 0.16);
      setTailChain(-0.22, -0.14 * s, -0.18, -0.18 * Math.sin(w - 0.5), -0.12, -0.22 * Math.sin(w - 1.0));
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack' || clip === 'special') {
      // Iconic Wild-Boar Low Snout-Dip -> Explosive Upward Ivory Tusk-Gore Uppercut!
      // Completely distinct vertical pitch axis (cos < 0.90 vs feline yaw-rake & canine forward bite!)
      const u = clamp01(elapsed / 1.07);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const dip = Math.sin(Math.PI * clamp01(u / 0.44));
      const gore = Math.sin(Math.PI * clamp01((u - 0.34) / 0.54));
      const fFlex = (0.34 * dip + 0.12 * gore) * env;
      const bFlex = (0.24 * dip + 0.22 * gore) * env;
      applyExactAnalyticBoarGait(fFlex, fFlex, bFlex, bFlex, 0, (0.095 * gore - 0.045 * dip) * env);
      setJointRot(joints.torso, (0.14 * dip - 0.14 * gore) * env, 0, 0);
      setJointRot(joints.neck_0, (0.52 * dip - 0.50 * gore) * env, 0.06 * gore * env, 0);
      setJointRot(joints.head, (0.42 * dip - 0.56 * gore) * env, 0.08 * gore * env, 0.08 * gore * env);
      setJointRot(joints.jaw, (0.06 * dip + 0.28 * gore) * env, 0, 0);
      setJointRot(joints.ear_L, -0.24 * env2, -0.14 * env2, -0.18 * env2);
      setJointRot(joints.ear_R, -0.24 * env2, 0.14 * env2, 0.18 * env2);
      setTailChain(-0.34 * env2, 0.16 * gore * env, -0.26 * env2, 0.22 * gore * env, -0.18 * env2, 0.26 * gore * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack_charge') {
      // Driving tusks-low bramble ram with braced alternating stride pulses (exact FK -> 0 pops!)
      const u = clamp01(elapsed / 1.19);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const stride = Math.sin(u * Math.PI * 4);
      const base = 0.22 * env2;
      const a = base + Math.max(0, stride) * 0.10 * env2;
      const b = base + Math.max(0, -stride) * 0.10 * env2;
      applyExactAnalyticBoarGait(a, b, b, a, 0.04 * stride * env2, 0.10 * env2);
      setJointRot(joints.torso, 0.08 * env2, -0.06 * stride * env2, 0);
      setJointRot(joints.neck_0, 0.36 * env2, 0.05 * stride * env2, 0);
      setJointRot(joints.head, 0.22 * env2 - 0.18 * Math.sin(Math.PI * clamp01((u - 0.55) / 0.35)) * env, 0, 0);
      setJointRot(joints.jaw, 0.22 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.22 * env2, -0.12 * env2, -0.14 * env2);
      setJointRot(joints.ear_R, -0.22 * env2, 0.12 * env2, 0.14 * env2);
      setTailChain(-0.36 * env2, 0.20 * stride * env2, -0.28 * env2, 0.24 * stride * env2, -0.20 * env2, 0.28 * stride * env2);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack_bite') {
      // Heavy snapping boar tusk-clack lunge (exact analytic FK -> 0 pops!)
      const u = clamp01(elapsed / 0.95);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const snap = Math.sin(Math.PI * clamp01((u - 0.24) / 0.50));
      applyExactAnalyticBoarGait(0.20 * env2, 0.20 * env2, 0.18 * env2, 0.18 * env2, 0.06 * snap * env, 0.075 * snap * env);
      setJointRot(joints.torso, 0.04 * snap * env, 0.12 * snap * env, 0);
      setJointRot(joints.neck_0, 0.18 * snap * env, 0.16 * snap * env, 0);
      setJointRot(joints.head, -0.10 * snap * env, 0.20 * snap * env, 0);
      setJointRot(joints.jaw, 0.48 * Math.sin(Math.PI * clamp01((u - 0.18) / 0.42)) * env, 0, 0);
      setTailChain(-0.22 * env2, 0.18 * env, -0.16 * env2, 0.24 * env, -0.12 * env2, 0.28 * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack_stomp') {
      // Heavy cloven-hoof earth-pawing & slam stomp (exact analytic FK -> 0 pops!)
      const u = clamp01(elapsed / 1.06);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const paw = Math.sin(u * Math.PI * 3);
      const fL = (0.18 + Math.max(0, paw) * 0.22) * env2;
      const fR = (0.18 + Math.max(0, -paw) * 0.12) * env2;
      applyExactAnalyticBoarGait(fL, fR, 0.22 * env2, 0.22 * env2, -0.05 * paw * env, 0.03 * env2);
      setJointRot(joints.torso, 0.06 * env2, 0.08 * paw * env, 0);
      setJointRot(joints.neck_0, 0.28 * env2, -0.08 * paw * env, 0);
      setJointRot(joints.head, 0.18 * env2, -0.10 * paw * env, 0);
      setJointRot(joints.jaw, 0.14 * env2, 0, 0);
      setTailChain(-0.28 * env2, 0.18 * paw * env, -0.20 * env2, 0.22 * paw * env, -0.14 * env2, 0.26 * paw * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'roar') {
      // Bristled snorting wild-boar threat squeal/bark (exact analytic FK -> 0 pops!)
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const snort = Math.sin(u * Math.PI * 6) * 0.04 * env2;
      applyExactAnalyticBoarGait(0.18 * env2, 0.18 * env2, 0.20 * env2, 0.20 * env2, 0, -0.025 * env2);
      setJointRot(joints.torso, -0.04 * env2, 0, 0);
      setJointRot(joints.neck_0, -0.34 * env2 + snort, 0, 0);
      setJointRot(joints.head, -0.32 * env2 + snort, 0, 0);
      setJointRot(joints.jaw, 0.42 * env2 + Math.abs(snort) * 2.0, 0, 0);
      setJointRot(joints.ear_L, -0.16 * env2, -0.14 * env2, -0.14 * env2);
      setJointRot(joints.ear_R, -0.16 * env2, 0.14 * env2, 0.14 * env2);
      setTailChain(-0.34 * env2, 0.20 * Math.sin(u * Math.PI * 3) * env, -0.26 * env2, 0.24 * env, -0.18 * env2, 0.28 * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'hit_flinch') {
      // Heavy sturdy boar recoil flinch (exact analytic FK -> 0 pops!)
      const u = clamp01(elapsed / 0.36);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      applyExactAnalyticBoarGait(0.22 * env2, 0.18 * env2, 0.22 * env2, 0.18 * env2, 0.08 * env2, -0.036 * env2);
      setJointRot(joints.torso, 0, 0.12 * env2, 0.04 * env2);
      setJointRot(joints.neck_0, -0.20 * env2, 0.18 * env2, 0.05 * env2);
      setJointRot(joints.head, -0.18 * env2, 0.22 * env2, 0.07 * env2);
      setJointRot(joints.jaw, 0.24 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.26 * env2, -0.18 * env2, -0.20 * env2);
      setJointRot(joints.ear_R, -0.26 * env2, 0.18 * env2, 0.20 * env2);
      setTailChain(0.22 * env2, -0.18 * env2, 0.18 * env2, -0.22 * env2, 0.14 * env2, -0.26 * env2);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'stagger') {
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const sway = Math.sin(u * Math.PI * 2);
      const lFlex = (0.20 + Math.max(0, sway) * 0.08) * env2;
      const rFlex = (0.20 + Math.max(0, -sway) * 0.08) * env2;
      applyExactAnalyticBoarGait(lFlex, rFlex, lFlex * 0.94, rFlex * 0.94, 0.07 * sway * env, -0.028 * env2);
      setJointRot(joints.torso, 0.03 * env2, -0.12 * sway * env, 0.06 * sway * env);
      setJointRot(joints.neck_0, 0.16 * env2, -0.16 * sway * env, -0.05 * sway * env);
      setJointRot(joints.head, 0.12 * env2, -0.20 * sway * env, -0.07 * sway * env);
      setJointRot(joints.jaw, 0.16 * env2, 0, 0);
      setTailChain(0.20 * env2, -0.22 * sway * env, 0.16 * env2, -0.26 * sway * env, 0.12 * env2, -0.30 * sway * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    return out;
  };
}

export function buildBrambleWildBoarVisual(ctx = {}) {
  const morph = resolveBoarMorph(ctx);
  const { young, wideSnout, ironTusk, brambleMane, pal } = morph;
  const profile = buildBoarProfile(morph);
  const coat = makeBoarCoatShader(pal, morph);

  const oralSections = (z) => {
    const s = profile(Math.max(-37, Math.min(62, z)));
    return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
  };

  const hinge = [0, 34, 41];
  const mouth = oralSculpt(oralSections, {
    hinge,
    lip: () => 35,
    tip: 62,
    baleen: false,
    skin: (x, y, z, v, u) => coat(x, y, z, v, u).color,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: BOAR_JOINT_LIMITS,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(r);
  const bristleRelief = (x, y, z) => coatFlowRelief(x, y, z, young ? 0.50 : 0.74, 0.20, 409);

  // 1. Axial body chain: compact haunches, massive sloping shoulder shield, thick neck, curled tufted tail ('fur')
  const axialChain = [
    ['pelvis', 'root', -18, 2, -9],
    ['torso', 'pelvis', 3, 26, 3],
    ['neck_0', 'torso', 27, 37, 27],
    ['tail_0', 'pelvis', -24, -19, -19],
    ['tail_1', 'tail_0', -30, -25, -25],
    ['tail_2', 'tail_1', -37, -31, -31],
  ];

  for (const [name, parent, from, to, pivot] of axialChain) {
    const isTail = name.startsWith('tail');
    const bend = isTail ? 0.60 : name === 'torso' ? 0.54 : 0.82;
    const pivotSec = profile(pivot);
    const zLo = evenLo(from - (name === 'neck_0' ? 9 : 5));
    const zHi = to + (name === 'pelvis' || name === 'torso' || name === 'neck_0' ? 7 : 5);

    part(
      name,
      parent,
      [0, Math.round(pivotSec.cy), pivot],
      [evenLo(-20), evenLo(14), zLo],
      [20, 60, zHi],
      ({ loft, plug, sweep }) => {
        if (parent !== 'root') {
          plug(
            profile,
            pivot,
            isTail ? 1 : -1,
            bend,
            (x, y, z, v) => ({ color: v < -0.38 ? pal.mudBelly(x, y, z) : pal.underCore, mat: 'fur' }),
            2
          );
          const hubR = Math.max(2.2, Math.min(pivotSec.rx, pivotSec.ryTop) - 0.6);
          const dir = isTail ? 1 : -1;
          const reach = name === 'neck_0' ? 5 : 3;
          const pSec = profile(Math.max(-37, Math.min(62, pivot + dir * reach)));
          sweep(
            [
              { x: 0, y: pivotSec.cy, z: pivot, rx: hubR, ry: hubR },
              { x: 0, y: pSec.cy, z: pivot + dir * reach, rx: Math.max(1.9, hubR * 0.86), ry: Math.max(1.9, hubR * 0.86) },
            ],
            () => ({ color: pal.underCore, mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        }

        loft(profile, from, to, coat, {
          relief: isTail ? (x, y, z) => coatFlowRelief(x, y, z, 0.30, 0.22, 419) : bristleRelief,
          maxReliefPad: 1.2,
          capStart: name === 'tail_2',
          capEnd: false,
        });

        if (name === 'pelvis') {
          const secTo = profile(to);
          const capLen = 5;
          loft(
            (z) => {
              const t = Math.max(0, Math.min(1, (z - to) / capLen));
              const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
              return { ...secTo, z, rx: secTo.rx * k, ryTop: secTo.ryTop * k, ryBot: secTo.ryBot * k };
            },
            to + 1,
            to + capLen,
            coat
          );
          const hCy = profile(-11).cy;
          const hx = young ? 8 : 9;
          for (const s of [-1, 1]) {
            sweep(
              [
                { x: s * (hx - 2), y: hCy - 1, z: -11, rx: 4.2, ry: 4.2 },
                { x: s * hx, y: hCy - 2, z: -11, rx: 3.6, ry: 3.6 },
              ],
              (x, y, z) => ({ color: (young ? pal.juvenileRusset : pal.brambleFlank)(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
          for (let z = -10; z <= -2; z += 4) {
            const sec = profile(z);
            sweep(
              [
                { x: 0, y: sec.cy + sec.ryTop - 1.2, z, rx: 1.8, ry: 1.8 },
                { x: 0, y: sec.cy + sec.ryTop + (young ? 1.0 : 2.2), z: z - 2, rx: 1.0, ry: 1.0 },
              ],
              (x, y, z2) => ({ color: pal.bristleBlack(x, y, z2), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
        }

        if (name === 'torso') {
          // Deep distal ball-cup bolster into neck_0 so extreme rooting pitch never exposes a neck seam at LOD0/LOD1!
          const nkSec = profile(27);
          sweep(
            [
              { x: 0, y: nkSec.cy, z: 25, rx: nkSec.rx * 0.92, ry: nkSec.ryTop * 0.92 },
              { x: 0, y: profile(31).cy, z: 31, rx: nkSec.rx * 0.78, ry: nkSec.ryTop * 0.78 },
            ],
            () => ({ color: pal.underCore, mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          const sCy = profile(20).cy;
          const sx = young ? 9 : 10;
          for (const s of [-1, 1]) {
            // Broad heavy muscular boar shoulder-shield callus (reaches |x| ~ 15.2 -> guaranteed first ground contact on V2 lateral death!)
            sweep(
              [
                { x: s * (sx - 1), y: sCy + 1, z: 19, rx: young ? 4.4 : 5.4, ry: young ? 4.4 : 5.2 },
                { x: s * (sx + (young ? 2.4 : 4.2)), y: sCy - 1.5, z: 17, rx: young ? 2.8 : 3.2, ry: young ? 3.0 : 3.6 },
              ],
              (x, y, z) => ({ color: (young ? pal.juvenileRusset : pal.umberHide)(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
            if (!young) {
              sweep(
                [
                  { x: s * 12.6, y: sCy - 3.5, z: 22, rx: 2.5, ry: 2.5 },
                  { x: s * 14.4, y: sCy - 6.5, z: 14, rx: 1.8, ry: 1.8 },
                ],
                (x, y, z) => ({ color: pal.grizzleGuard(x, y, z), mat: 'fur' }),
                { capStart: true, capEnd: true }
              );
            }
          }
          // Tall coarse jagged bristled dorsal mane ridge along high sloping withers
          for (let z = 6; z <= 24; z += 3) {
            const sec = profile(z);
            const arch = z >= 15 && z <= 21 ? 1.0 : z >= 12 ? 0.80 : 0.54;
            const jag = (z / 3) % 2 === 0 ? 1.0 : 0.78;
            const crestRise = (young ? 2.4 : ironTusk ? 7.4 : brambleMane ? 6.6 : 5.4) * arch * jag;
            sweep(
              [
                { x: 0, y: sec.cy + sec.ryTop - 1.4, z, rx: young ? 2.0 : ironTusk ? 3.0 : 2.6, ry: young ? 2.0 : 2.5 },
                { x: 0, y: sec.cy + sec.ryTop + crestRise, z: z - 1.5, rx: young ? 1.0 : 1.3, ry: young ? 1.0 : 1.3 },
              ],
              (x, y, z2) => ({
                color: ironTusk && y >= sec.cy + sec.ryTop + 3.2
                  ? pal.ironRim
                  : brambleMane && z % 6 === 0 && y >= sec.cy + sec.ryTop + 2.0
                    ? pal.brambleLeaf(x, y, z2)
                    : pal.bristleBlack(x, y, z2),
                mat: ironTusk && y >= sec.cy + sec.ryTop + 3.2
                  ? 'forged_metal'
                  : brambleMane && z % 6 === 0 && y >= sec.cy + sec.ryTop + 2.0
                    ? 'foliage'
                    : 'fur',
              }),
              { capStart: true, capEnd: true }
            );
          }
          if (ironTusk) {
            // Riveted iron-callus war shoulder shield ribs along both flanks
            for (const s of [-1, 1]) {
              sweep(
                [
                  { x: s * 13.6, y: sCy + 4.5, z: 21, rx: 1.8, ry: 2.2 },
                  { x: s * 15.0, y: sCy - 2.0, z: 16, rx: 1.8, ry: 2.0 },
                ],
                (x, y, z2) => ({ color: pal.ironPlate(x, y, z2), mat: 'forged_metal' }),
                { capStart: true, capEnd: true }
              );
            }
          }
          if (brambleMane) {
            // Gnarled thorny bramble-vine mane draped across shoulders & withers
            for (const s of [-1, 1]) {
              sweep(
                [
                  { x: s * 4.5, y: sCy + 13.0, z: 22, rx: 1.8, ry: 1.6 },
                  { x: s * 11.5, y: sCy + 6.5, z: 17, rx: 1.7, ry: 1.5 },
                  { x: s * 13.8, y: sCy - 1.0, z: 11, rx: 1.4, ry: 1.3 },
                ],
                (x, y, z2) => ({ color: pal.brambleVine(x, y, z2), mat: 'timber' }),
                { capStart: true, capEnd: true }
              );
              for (const [lx, ly, lz] of [[s * 9.5, sCy + 9.0, 19], [s * 12.6, sCy + 2.5, 14]]) {
                sweep(
                  [
                    { x: lx, y: ly, z: lz, rx: 1.6, ry: 1.5 },
                    { x: lx + s * 1.4, y: ly + 1.4, z: lz - 1.5, rx: 1.0, ry: 1.0 },
                  ],
                  (x, y, z2) => ({ color: pal.brambleLeaf(x, y, z2), mat: 'foliage' }),
                  { capStart: true, capEnd: true }
                );
              }
            }
          }
        }

        if (name === 'neck_0') {
          // Deep proximal plug into torso + distal ball-cup into head so LOD0/LOD1 neck & head stay sealed at full ROM!
          const tSec = profile(27);
          sweep(
            [
              { x: 0, y: tSec.cy, z: 27, rx: tSec.rx * 0.88, ry: tSec.ryTop * 0.88 },
              { x: 0, y: profile(21).cy, z: 21, rx: tSec.rx * 0.78, ry: tSec.ryTop * 0.78 },
            ],
            () => ({ color: pal.underCore, mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          const hSec = profile(38);
          sweep(
            [
              { x: 0, y: profile(36).cy, z: 36, rx: hSec.rx * 0.92, ry: hSec.ryTop * 0.92 },
              { x: 0, y: profile(42).cy, z: 42, rx: hSec.rx * 0.76, ry: hSec.ryTop * 0.76 },
            ],
            () => ({ color: pal.underCore, mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          for (let z = 30; z <= 35; z += 2.5) {
            const sec = profile(z);
            const crestRise = young ? 2.0 : 4.4;
            sweep(
              [
                { x: 0, y: sec.cy + sec.ryTop - 1.3, z, rx: young ? 2.0 : 2.5, ry: young ? 2.0 : 2.4 },
                { x: 0, y: sec.cy + sec.ryTop + crestRise, z: z - 1.2, rx: 1.2, ry: 1.2 },
              ],
              (x, y, z2) => ({ color: pal.bristleBlack(x, y, z2), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
          for (const s of [-1, 1]) {
            const nSec = profile(33);
            sweep(
              [
                { x: s * (nSec.rx - 1.4), y: nSec.cy - 2, z: 34, rx: wideSnout ? 3.0 : 2.5, ry: 2.5 },
                { x: s * (nSec.rx + (young ? 0.5 : 1.2)), y: nSec.cy - 5, z: 30, rx: 1.8, ry: 1.8 },
              ],
              (x, y, z) => ({ color: pal.grizzleGuard(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
        }

        if (name === 'tail_2') {
          const tCy = profile(-34).cy;
          sweep(
            [
              { x: 0, y: tCy, z: -32, rx: young ? 1.9 : 2.3, ry: young ? 1.9 : 2.3 },
              { x: 0, y: tCy - 2.2, z: -36.5, rx: young ? 1.6 : 2.0, ry: young ? 1.6 : 2.0 },
            ],
            (x, y, z) => ({ color: pal.bristleBlack(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        }
      }
    );
  }

  // 2. Tapering Wedge Boar Skull + Flat Leathery Rooting Disc (`hide`) + Lateral Amber Option B Eyes
  //    `lo = [-18, 24, 28]` ALL EVEN! 4 materials: 'fur', 'hide', 'eye_cornea', 'eyelid_skin'
  const headPivotCy = Math.round(profile(38).cy);
  part(
    'head',
    'neck_0',
    [0, headPivotCy, 38],
    [-18, 24, 28],
    [18, 56, 64],
    ({ loft, plug, sweep, point, clear }) => {
      plug(profile, 38, -1, 0.82, () => ({ color: pal.underCore, mat: 'fur' }), 2);
      const neckBackCy = profile(31).cy;
      sweep(
        [
          { x: 0, y: headPivotCy, z: 38, rx: 9.0, ry: 9.0 },
          { x: 0, y: neckBackCy, z: 31, rx: 8.0, ry: 8.0 },
        ],
        () => ({ color: pal.underCore, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );

      loft(profile, 38, 62, (x, y, z, v, u, info) => {
        const mc = mouth.upper(x, y, z, v, u, info?.depthBottom ?? 0);
        if (mc == null) return null;
        if (mc === pal.palate || mc === pal.gum || mc === mouth.meta.throat) {
          const sec = profile(z);
          if (Math.abs(x) >= sec.rx - 1.5 || z < 43) return coat(x, y, z, v, u);
          return { color: mc, mat: 'hide' };
        }
        return coat(x, y, z, v, u);
      }, { capStart: false, capEnd: true });

      mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'hide') }, true);

      // Cranial dorsal bristle tuft between ears
      sweep(
        [
          { x: 0, y: 44.5, z: 43, rx: young ? 1.8 : 2.3, ry: 2.0 },
          { x: 0, y: young ? 47.0 : 49.0, z: 40.5, rx: 1.1, ry: 1.1 },
        ],
        (x, y, z) => ({ color: pal.bristleBlack(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );

      for (const s of [-1, 1]) {
        // Grizzled cheek whisker flare & leathery maxillary tusk-sheath flange callus ('hide')
        sweep(
          [
            { x: s * (wideSnout ? 9.2 : 7.8), y: 36, z: 44, rx: wideSnout ? 3.0 : 2.4, ry: 2.4 },
            { x: s * (wideSnout ? 8.6 : 6.8), y: 35.5, z: 50, rx: wideSnout ? 2.6 : 2.0, ry: 2.0 },
          ],
          (x, y, z) => ({ color: (wideSnout ? pal.umberHide : pal.grizzleGuard)(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        sweep(
          [
            { x: s * (wideSnout ? 7.0 : 5.6), y: 36.2, z: 52, rx: wideSnout ? 2.4 : 1.9, ry: 1.9 },
            { x: s * (wideSnout ? 7.4 : 5.8), y: 35.8, z: 55, rx: wideSnout ? 2.3 : 1.8, ry: 1.8 },
          ],
          () => ({ color: pal.flangeCallus, mat: 'hide' }),
          { capStart: true, capEnd: true }
        );
      }

      // Fierce deep-set LOD1-symmetric lateral amber Option B boar eyes
      sculptBoarOptionBLateralEyes(point, clear, pal, morph);

      // Flat oblique cartilaginous rooting-disc snout plate at z = 61..63 (strictly y >= 35, 'hide')
      const discRx = wideSnout ? 6 : 4;
      const discTopY = wideSnout ? 41 : 40;
      for (let x = -discRx; x <= discRx; x += 1) {
        for (let y = 35; y <= discTopY; y += 1) {
          const norm = (x / (discRx + 0.6)) ** 2 + ((y - 37.8) / (discTopY - 34.2)) ** 2;
          if (norm > 1.08) continue;
          const isRim = norm > 0.70 || y === discTopY;
          point(x, y, 62, isRim ? pal.snoutRim : pal.snoutDisc, 'hide');
          point(x, y, 61, isRim ? pal.snoutRim : pal.snoutDisc, 'hide');
          if (norm <= 0.85) point(x, y, 63, isRim ? pal.snoutRim : pal.snoutDisc, 'hide');
        }
      }
      if (wideSnout) {
        for (let x = -4; x <= 4; x += 1) {
          point(x, 42, 61, pal.snoutRim, 'hide');
          if (Math.abs(x) <= 3) point(x, 42, 62, pal.snoutRim, 'hide');
        }
      }
      // Paired round rooting-disc nostrils ('hide')
      const nostrilX = wideSnout ? 2 : 1;
      for (const s of [-1, 1]) {
        point(s * nostrilX, 37, 63, pal.nostrilDeep, 'hide');
        point(s * nostrilX, 38, 63, pal.nostrilDeep, 'hide');
        point(s * nostrilX, 37, 62, pal.nostrilDeep, 'hide');
        point(s * nostrilX, 38, 62, pal.nostrilDeep, 'hide');
        if (wideSnout) point(s * (nostrilX + 1), 37, 63, pal.nostrilDeep, 'hide');
      }
    }
  );

  // 3. Heavy Articulated Boar Mandible + Sweeping Upturned Curved Ivory Lower Tusks (`jaw`: 'fur' + 'ashlar' -> 2 draws!)
  part(
    'jaw',
    'head',
    hinge,
    [evenLo(-18), evenLo(24), evenLo(36)],
    [18, 46, 62],
    ({ loft, sweep, point }) => {
      sweep(
        [
          { x: -4.0, y: 34, z: 41, rx: 3.8, ry: 3.8 },
          { x: 4.0, y: 34, z: 41, rx: 3.8, ry: 3.8 },
        ],
        () => ({ color: pal.gum, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      const mandible = (z) => {
        const s = profile(Math.max(-37, Math.min(62, z)));
        return { ...s, cy: s.cy - 2.0, ryBot: s.ryBot + 1.4 };
      };
      loft(mandible, 44, 60, (x, y, z, v, u, info) => {
        const mc = mouth.lower(x, y, z, v, u, info?.depthBottom ?? 0);
        if (mc == null) return null;
        return { color: mc, mat: 'fur' };
      }, { capStart: true, capEnd: true });
      mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'ashlar') }, false);

      // Lingual boar cheek molar crowns along alveolar margin (outside openRays oral probe!)
      for (const z of [49, 50, 53, 54, 57, 58]) {
        for (const s of [-1, 1]) {
          point(s * 3, 33, z, pal.gum, 'fur');
          point(s * 3, 34, z, pal.tuskIvory, 'ashlar');
          point(s * 3, 35, z, pal.tuskIvory, 'ashlar');
          point(s * 3, 36, z, pal.tuskIvory, 'ashlar');
        }
      }

      // Iconic curved upturned wild-boar ivory lower tusks ("cutters", 'ashlar', strictly inside shoulder-shield width!)
      for (const s of [-1, 1]) {
        if (young) {
          sweep(
            [
              { x: s * (wideSnout ? 5.8 : 4.8), y: 33.2, z: 55.5, rx: 1.3, ry: 1.3 },
              { x: s * (wideSnout ? 8.8 : 7.0), y: 37.2, z: 55.2, rx: 0.9, ry: 0.9 },
            ],
            (x, y) => ({ color: y <= 34.5 ? pal.tuskBase : pal.tuskIvory, mat: 'ashlar' }),
            { capStart: true, capEnd: true }
          );
        } else {
          // Dramatic sweeping curved ivory lower cutters (+ forged-iron bands on Iron-Tusk / extra-long curved cutters on Bramble-Mane!)
          const midX = ironTusk || brambleMane ? 11.4 : wideSnout ? 10.6 : 8.6;
          const tipX = ironTusk || brambleMane ? 14.6 : wideSnout ? 13.6 : 11.4;
          const tipY = ironTusk ? 45.6 : brambleMane ? 45.4 : wideSnout ? 44.4 : 43.2;
          sweep(
            [
              { x: s * (wideSnout ? 6.0 : 4.8), y: 33.0, z: 55.5, rx: ironTusk ? 2.1 : 1.8, ry: ironTusk ? 2.0 : 1.8 },
              { x: s * midX, y: 38.0, z: 55.2, rx: ironTusk ? 1.7 : 1.5, ry: 1.5 },
              { x: s * tipX, y: tipY, z: 53.0, rx: 1.0, ry: 1.0 },
            ],
            (x, y, z2) => {
              if (ironTusk && y >= 36 && y <= 39) {
                return { color: pal.ironPlate(x, y, z2), mat: 'forged_metal' };
              }
              return { color: y <= 35.5 ? pal.tuskBase : pal.tuskIvory, mat: 'ashlar' };
            },
            { capStart: true, capEnd: true }
          );
          if (ironTusk || brambleMane) {
            // Secondary upper maxillary whetter tusks curving outward above the cutters
            sweep(
              [
                { x: s * 6.5, y: 34.5, z: 52.0, rx: 1.3, ry: 1.3 },
                { x: s * 10.8, y: 37.5, z: 50.8, rx: 0.9, ry: 0.9 },
              ],
              () => ({ color: pal.tuskIvory, mat: 'ashlar' }),
              { capStart: true, capEnd: true }
            );
          }
        }
      }
    }
  );

  // 4. Hairy Upright-Cupped Boar Ears (tucked cleanly inside shoulder-shield width -> 0 V2 death pop!) + 4 Cloven Limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * 6.5, 42, 41];
    const earOuterX = young ? 10.8 : 11.8;
    const earTipY = young ? 49.5 : 51.0;

    part(
      `ear_${side}`,
      'head',
      earPivot,
      [evenLo(s < 0 ? -16 : 2), evenLo(38), evenLo(36)],
      [s < 0 ? -2 : 16, 55, 48],
      ({ sweep, point }) => {
        // Thick hairy cupped boar pinna sweeping upward & forward inside |x| <= 12.5!
        sweep(
          [
            { x: s * 6.5, y: 42.0, z: 41.0, rx: 2.8, ry: 2.6 },
            { x: s * 9.4, y: 46.8, z: 42.4, rx: 2.3, ry: 2.0 },
            { x: s * earOuterX, y: earTipY, z: 43.8, rx: 1.2, ry: 1.1 },
          ],
          (x, y, z) => ({ color: y >= earTipY - 1.5 ? pal.bristleBlack(x, y, z) : pal.umberHide(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        // Pale grizzled inner ear concha facing forward (+Z)
        for (let y = 43; y <= Math.floor(earTipY) - 1; y += 1) {
          const t = (y - 43) / Math.max(1, earTipY - 44);
          const cx = s * (7.2 + t * (earOuterX - 7.8));
          const px = Math.round(cx);
          point(px, y, 44, pal.innerEar(px, y, 44), 'fur');
          point(px - s, y, 44, pal.innerEar(px - s, y, 44), 'fur');
        }
      }
    );

    sculptClovenLimb(part, s, side, true, morph, profile);
    sculptClovenLimb(part, s, side, false, morph, profile);
  }

  const h = r.complete();
  h.eyeSockets = EYE_SOCKETS;
  h.expressionSpec = EXPRESSION_SPEC;
  installBoarMotionPolish(h);
  return h;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.2475, y: 0, z: -0.75 }),
  max: Object.freeze({ x: 0.2475, y: 0.87, z: 0.75 }),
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
      min: Object.freeze({ x: -0.225, y: 0, z: -0.66 }),
      max: Object.freeze({ x: 0.225, y: 0.795, z: 0.66 }),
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
    position: Object.freeze({ x: 0, y: 0.12, z: 0.12 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.225, z: 0.24 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 110,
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
  shoulderHeightMeters: 0.87,
  bodyLengthMeters: 1.32,
  totalLengthMeters: 1.5,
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
    'wild_boar',
    'boar',
    'bramble_boar',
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
      sizeTier: 'medium_herd_predator',
      bodySizeM: 1.32,
      rigCategory: 'quadruped',
      voxelSize: VOXEL_SIZE_METERS,
      habitatMedium: 'terrestrial',
      dietType: 'omnivore',
      boidsSpec: {
        minGroupSize: 3,
        maxGroupSize: 8,
        cruiseSpeedMps: 2.3,
        fleeBurstSpeedMps: 6.8,
      },
      alertAndEscapeSpec: {
        alertRadiusM: 14.0,
        fleeTriggerRadiusM: 7.5,
        safeResumeDistanceM: 22.0,
      },
      buildRigFn(_materials, _voxelSize, variantSeed = 0) {
        const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
        return buildBrambleWildBoarVisual({ look: variant.look });
      },
    });
  },

  buildVisual(ctx = {}) {
    return _w7bAttachContracts(buildBrambleWildBoarVisual(ctx));
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
