/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_bat_giant.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 7 (Cavern Echo Giant Bat).
 *
 * Implements the V3.2 Mastercraft articulated avian_winged model for the hostile
 * giant bat family (`giant_bat` / `giant_bat`), covering all 4 structural looks:
 * ranks `['adult', 'young']` x forms `['base', 'long_ear']` x regional `[null]`.
 *
 * Key anatomical highlights:
 * - 4-fold articulated chiropteran wings (`shoulder -> inner -> wrist -> tip`) per side
 *   with humerus, radius/ulna forearm, curved ivory hooked thumb claw (pollex), and
 *   4 radiating elongated finger spars (Digits II, III, IV, V) framing concave scalloped
 *   patagium membrane arcs (strictly no 2-fold flat boards).
 * - Vaulted oral cavity sculpted via `oralSculpt` passing `oralCavityIntegrityAudit`
 *   (sealed pharynx, arched palate, tongue ridge, sharp canines, articulated jaw).
 * - Grounded hooked hind roosting claws (`minY = 0`, `footGap = 0`).
 * - Genuine 3D structural morphs: `long_ear` (dramatically elongated acoustic sonar
 *   pinnae with raised inner tragus ridges and notched helix margins) and `young`
 *   (leaner juvenile silhouette, softer smoky-grey fur mantle, ~1.49m wingspan).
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
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "chiroptera_bat",
  archetype: "avian_percher_and_raptor",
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
      eyelidHex: "#362d38",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5a632",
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
        -0.128,
        0.08,
        0.208
      ],
      "max": [
        -0.096,
        0.112,
        0.256
      ]
    },
    "center": [
      -0.112,
      0.096,
      0.232
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5a632",
    "eyelidHex": "#26222a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5a632",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.112,
        0.08,
        0.208
      ],
      "max": [
        0.144,
        0.112,
        0.256
      ]
    },
    "center": [
      0.128,
      0.096,
      0.232
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5a632",
    "eyelidHex": "#26222a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5a632",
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


const ASSET_ID = 'cfam_bat_echo_giant';
const ASSET_NAME_ZH = '回声巨蝠';
const ASSET_NAME_EN = 'Cavern Echo Giant Bat';
const ASSET_LORE_ZH =
  '成群倒挂在洞窟、幽暗岩廊与断崖穹顶的大型夜行翼兽，黄昏成批出洞并靠叶鼻与宽大耳廓发射尖啸回声在漆黑岩道俯冲袭扰，利齿与带钩翼爪极具威胁，畏强光与金属巨响。';

const VOXEL_SIZE_METERS = 0.016;

export const eyeProfile = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.56,
  moodTint: Object.freeze([0.92, 0.28, 0.20]),
});

export const intelligenceTier = 'Low';

export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

const _W7B_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.128, 0.08, 0.208], max: [-0.096, 0.112, 0.256] }, center: [-0.112, 0.096, 0.232], facing: [-1, 0, 0], voxelSize: 0.016, pupilShape: 'VerticalSlit', irisHex: '#d98a2b', eyelidHex: '#26222a', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.112, 0.08, 0.208], max: [0.144, 0.112, 0.256] }, center: [0.128, 0.096, 0.232], facing: [1, 0, 0], voxelSize: 0.016, pupilShape: 'VerticalSlit', irisHex: '#d98a2b', eyelidHex: '#26222a', nocturnal: true },
]);


const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -0.08, 0.032]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -0.08, 0.032]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0192, 0.384]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

/* ==========================================================================
 * DIRECTIONAL MICRO-VOXEL SURFACE PALETTES & ORAL TISSUE CONSTANTS
 * ========================================================================== */

const PALETTES = Object.freeze({
  adult: Object.freeze({
    dorsalFur: paint('fur', 0x26222a),
    mantleFur: paint('fur', 0x482c2d),
    keelFur: paint('fur', 0x5c3633),
    bellyFur: paint('fur', 0x3b262a),
    snoutFur: paint('fur', 0x2f252e),
    patagiumMain: paint('silk', 0x3c2129),
    patagiumRib: paint('silk', 0x4f2e37),
    patagiumEdge: paint('silk', 0x27151b),
    sparBone: paint('timber', 0x3d2a2d),
    earOuter: paint('fur', 0x2c232d),
    earInner: paint('glaze', 0x7c5765),
    earRidge: paint('glaze', 0x62414f),
    noseLeaf: paint('glaze', 0x724e5b),
    noseCrest: paint('glaze', 0x8b6270),
    clawIvory: paint('plaster', 0xdfd2ba),
    clawDark: paint('ashlar', 0x493b39),
    eyeAmber: 0xd98a2b,
    eyePupil: 0x161216,
    gum: 0x2e2420,
    palate: 0x843344,
    tongue: 0xd46070,
    fangIvory: 0xf4e4c2,
  }),
  young: Object.freeze({
    dorsalFur: paint('fur', 0x484a54),
    mantleFur: paint('fur', 0x656470),
    keelFur: paint('fur', 0x7b7986),
    bellyFur: paint('fur', 0x5c5b67),
    snoutFur: paint('fur', 0x4d4b57),
    patagiumMain: paint('silk', 0x473545),
    patagiumRib: paint('silk', 0x5a4356),
    patagiumEdge: paint('silk', 0x342634),
    sparBone: paint('timber', 0x4b3f4a),
    earOuter: paint('fur', 0x4a4954),
    earInner: paint('glaze', 0x8d7282),
    earRidge: paint('glaze', 0x725968),
    noseLeaf: paint('glaze', 0x826776),
    noseCrest: paint('glaze', 0x997c8c),
    clawIvory: paint('plaster', 0xe2d9c8),
    clawDark: paint('ashlar', 0x565058),
    eyeAmber: 0xe39e3c,
    eyePupil: 0x18151b,
    gum: 0x2e2420,
    palate: 0x843344,
    tongue: 0xd46070,
    fangIvory: 0xf4e4c2,
  }),
  echo_screech_stalker: Object.freeze({
    dorsalFur: paint('fur', 0x1e1d32),
    mantleFur: paint('fur', 0x2f2b4d),
    keelFur: paint('fur', 0x453b6b),
    bellyFur: paint('fur', 0x2b2742),
    snoutFur: paint('fur', 0x26223d),
    patagiumMain: paint('silk', 0x262040),
    patagiumRib: paint('silk', 0x4b3878),
    patagiumEdge: paint('silk', 0x19142b),
    sparBone: paint('timber', 0x352e4f),
    earOuter: paint('fur', 0x241f3b),
    earInner: paint('glaze', 0x8e64c8),
    earRidge: paint('glaze', 0xba8cff),
    noseLeaf: paint('glaze', 0x7b56ad),
    noseCrest: paint('glaze', 0xbc8cff),
    clawIvory: paint('plaster', 0xe2daf0),
    clawDark: paint('ashlar', 0x413a54),
    eyeAmber: 0xc28cff,
    eyePupil: 0x120d20,
    gum: 0x2b2030,
    palate: 0x783058,
    tongue: 0xc8588c,
    fangIvory: 0xf4ecf8,
    sonicGlow: 0xba7eff,
  }),
  bloodwing_colony_lord: Object.freeze({
    dorsalFur: paint('fur', 0x241418),
    mantleFur: paint('fur', 0x521822),
    keelFur: paint('fur', 0x78202c),
    bellyFur: paint('fur', 0x3a141c),
    snoutFur: paint('fur', 0x2b151a),
    patagiumMain: paint('silk', 0x6b1824),
    patagiumRib: paint('silk', 0x992634),
    patagiumEdge: paint('silk', 0x360c13),
    sparBone: paint('timber', 0x471a20),
    earOuter: paint('fur', 0x2d141a),
    earInner: paint('glaze', 0xa63848),
    earRidge: paint('glaze', 0x7c2230),
    noseLeaf: paint('glaze', 0x8a2836),
    noseCrest: paint('glaze', 0xb83c4c),
    clawIvory: paint('plaster', 0xf2e4cc),
    clawDark: paint('ashlar', 0x4d2a2d),
    eyeAmber: 0xff3b46,
    eyePupil: 0x1a080a,
    gum: 0x36141a,
    palate: 0x962032,
    tongue: 0xe0485c,
    fangIvory: 0xfcf2de,
  }),
  pale_cavern_swooper: Object.freeze({
    dorsalFur: paint('fur', 0xc7c2cc),
    mantleFur: paint('fur', 0xdcd7e0),
    keelFur: paint('fur', 0xebe6ee),
    bellyFur: paint('fur', 0xd2ccd8),
    snoutFur: paint('fur', 0xc2bcc8),
    patagiumMain: paint('silk', 0xc8bac4),
    patagiumRib: paint('silk', 0xdfd2da),
    patagiumEdge: paint('silk', 0xa694a2),
    sparBone: paint('timber', 0xb4a7b2),
    earOuter: paint('fur', 0xc9c2ce),
    earInner: paint('glaze', 0xe2b4c2),
    earRidge: paint('glaze', 0xc996a8),
    noseLeaf: paint('glaze', 0xd9a8b8),
    noseCrest: paint('glaze', 0xebc2d0),
    clawIvory: paint('plaster', 0xf5f0e8),
    clawDark: paint('ashlar', 0x8c828a),
    eyeAmber: 0xff5a6e,
    eyePupil: 0x3b121a,
    gum: 0x6b3a44,
    palate: 0xa84c5e,
    tongue: 0xe07688,
    fangIvory: 0xfaf6ec,
  }),
  ashwing_shrieker: Object.freeze({
    dorsalFur: paint('fur', 0x1e1b1f),
    mantleFur: paint('fur', 0x3b3235),
    keelFur: paint('fur', 0x523e3a),
    bellyFur: paint('fur', 0x2c2629),
    snoutFur: paint('fur', 0x262124),
    patagiumMain: paint('silk', 0x292123),
    patagiumRib: paint('silk', 0x6e3824),
    patagiumEdge: paint('silk', 0x191416),
    sparBone: paint('timber', 0x3c2c28),
    earOuter: paint('fur', 0x231e21),
    earInner: paint('glaze', 0x6b453a),
    earRidge: paint('glaze', 0x995838),
    noseLeaf: paint('glaze', 0x5c3c34),
    noseCrest: paint('glaze', 0x9e5430),
    clawIvory: paint('plaster', 0xd8c8b0),
    clawDark: paint('ashlar', 0x3b302d),
    eyeAmber: 0xffa624,
    eyePupil: 0x180e0a,
    gum: 0x2c1b18,
    palate: 0x803228,
    tongue: 0xd0583c,
    fangIvory: 0xf0e0c0,
    emberGlow: 0xff6e1e,
  }),
});

/* ==========================================================================
 * FAMILY CATALOG CONTRACT, MOTION DNA & VARIANT MATRIX
 * ========================================================================== */

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'giant_bat',
  ranks: Object.freeze(['adult', 'young', 'elite']),
  forms: Object.freeze(['base', 'long_ear', 'ashwing', 'echo_lord', 'bloodwing']),
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  attackStyle: 'raptor_talon_dive',
  intelligenceTier,
  eyeProfile,
  emergentActions,
  idle: 'perch',
  strideHz: 1.85,
  sway: 0.055,
  lateral: 0.015,
  counter: 0.045,
  wingAsymmetry: 0.08,
  glideRatio: 0.44,
  wingLag: 0.58,
  tailLag: 0.62,
  crestLag: 0.28,
  breathHz: 0.52,
  breath: 0.008,
  curiosity: 0.16,
  windup: 0.36,
  strike: 0.17,
  recovery: 0.42,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'hit_flinch',
  'death',
  'fly_flap',
  'sleep',
  'takeoff',
  'fly_glide',
  'attack',
  'special',
  'attack_bite',
  'land',
  'roar',
  'stagger',
  'walk',
  'run',
]);

export const DEFAULT_LOOK = Object.freeze({
  familyId: 'giant_bat',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'giant_bat',
  speciesId: 'giant_bat',
  assetId: ASSET_ID,
  coveredCount: 7,
  looks: Object.freeze([
    Object.freeze({
      key: 'giant_bat_adult_base',
      id: 'giant_bat_adult_base',
      look: DEFAULT_LOOK,
      summaryZh: '成年普通回声巨蝠：约2.10m宽阔四折蝠翼、深炭棕龙骨胸肌、标准阔杯耳廓与叶鼻獠牙',
    }),
    Object.freeze({
      key: 'giant_bat_adult_long_ear',
      id: 'giant_bat_adult_long_ear',
      look: Object.freeze({
        familyId: 'giant_bat',
        rank: 'adult',
        specialty: null,
        form: 'long_ear',
        regional: null,
      }),
      summaryZh: '成年长耳回声巨蝠：大幅拉长的深杯状声呐长耳，具高耸内耳屏脊与三段缺刻耳轮',
    }),
    Object.freeze({
      key: 'giant_bat_young_base',
      id: 'giant_bat_young_base',
      look: Object.freeze({
        familyId: 'giant_bat',
        rank: 'young',
        specialty: null,
        form: 'base',
        regional: null,
      }),
      summaryZh: '幼年普通回声巨蝠：约1.49m收窄翼展、纤瘦幼体躯干与柔和烟灰毛披肩',
    }),
    Object.freeze({
      key: 'giant_bat_young_long_ear',
      id: 'giant_bat_young_long_ear',
      look: Object.freeze({
        familyId: 'giant_bat',
        rank: 'young',
        specialty: null,
        form: 'long_ear',
        regional: null,
      }),
      summaryZh: '幼年长耳回声巨蝠：纤瘦烟灰幼体配修长深杯声呐耳廓、隆起内耳屏脊与缺刻耳轮',
    }),
    Object.freeze({
      key: 'giant_bat_adult_ashwing',
      id: 'giant_bat_adult_ashwing',
      look: Object.freeze({
        familyId: 'giant_bat',
        rank: 'adult',
        specialty: null,
        form: 'ashwing',
        regional: null,
      }),
      summaryZh: '烬翼啸蝠：焦炭残破翼梢配余烬琥珀眼眸与火山灰厚绒颈领',
    }),
    Object.freeze({
      key: 'giant_bat_elite_bloodwing',
      id: 'giant_bat_elite_bloodwing',
      look: Object.freeze({
        familyId: 'giant_bat',
        rank: 'elite',
        specialty: null,
        form: 'bloodwing',
        regional: null,
      }),
      summaryZh: '血翼蝠君：猩红脉络扇形翼膜、双曲骨冠耳角、带刺拇指翼爪与绯红华贵绒领',
    }),
    Object.freeze({
      key: 'giant_bat_elite_echo_lord',
      id: 'giant_bat_elite_echo_lord',
      look: Object.freeze({
        familyId: 'giant_bat',
        rank: 'elite',
        specialty: null,
        form: 'echo_lord',
        regional: null,
      }),
      summaryZh: '深井回声领主：硕大碟状声呐巨耳、吻部与胸骨荧光青共鸣脊及半透明幽邃翼膜滚边',
    }),
  ]),
});

/* ==========================================================================
 * MORPH RESOLUTION & AXIAL BODY LOFT
 * ========================================================================== */

function resolveBatMorph(ctx = {}) {
  const look = ctx.look ?? DEFAULT_LOOK;
  const young = look.rank === 'young';
  const form = look.form ?? 'base';
  const isBloodwingForm = form === 'bloodwing';
  const isEchoLordForm = form === 'echo_lord';
  const isAshwingForm = form === 'ashwing';
  const longEar = form === 'long_ear' || isEchoLordForm;
  const biomeId = ctx.appearance?.biomeId ?? null;
  const bloodwingLord = isBloodwingForm || (!young && form === 'base' && biomeId === 'abyssal_crag');
  const echoScreech = isEchoLordForm || (!young && form === 'long_ear' && biomeId === 'abyssal_crag');
  const paleSwooper = !young && form === 'long_ear' && !echoScreech;
  const ashwing = isAshwingForm;
  const pal = isEchoLordForm
    ? {
        ...PALETTES.echo_screech_stalker,
        earInner: paint('glaze', 0x2f8aa8),
        earRidge: paint('glaze', 0x48e4ff),
        sonicGlow: 0x3ef0ff,
        eyeAmber: 0x3ee8ff,
      }
    : echoScreech
      ? PALETTES.echo_screech_stalker
      : bloodwingLord
        ? PALETTES.bloodwing_colony_lord
        : ashwing
          ? PALETTES.ashwing_shrieker
          : paleSwooper
            ? PALETTES.pale_cavern_swooper
            : young
              ? PALETTES.young
              : PALETTES.adult;
  return {
    young,
    longEar,
    isBloodwingForm,
    isEchoLordForm,
    ashwing,
    echoScreech,
    bloodwingLord,
    paleSwooper,
    variantId: isEchoLordForm
      ? 'echo_lord'
      : isBloodwingForm
        ? 'bloodwing'
        : ashwing
          ? 'ashwing'
          : echoScreech
            ? 'echo_screech_stalker'
            : bloodwingLord
              ? 'bloodwing_colony_lord'
              : paleSwooper
                ? 'pale_cavern_swooper'
                : null,
    pal,
    // Adult wingspan ~2.10m (half-span 64 voxels), Young wingspan ~1.49m (half-span 44 voxels)
    wingCuts: young ? [9, 18, 28, 37, 44] : [10, 22, 36, 51, 64],
    yOff: young ? -2 : 0,
    tipZ: young ? 52 : 54,
    tailEndZ: young ? -30 : -34,
  };
}

function buildBatSections({ young, yOff, tipZ, tailEndZ }) {
  const bw = young ? 0.84 : 1.0;
  const bh = young ? 0.86 : 1.0;
  const hw = young ? 0.94 : 1.0;
  const hh = young ? 0.96 : 1.0;
  const y = (v) => v + yOff;
  const tailMidZ = Math.round((tailEndZ - 16) * 0.5);

  return axialProfile([
    [tailEndZ, y(17.5), 1.8 * bw, 1.8 * bh],
    [tailMidZ, y(20.5), 3.6 * bw, 3.2 * bh],
    [-16, y(24.0), 6.8 * bw, 5.8 * bh],
    [-10, y(26.5), 8.8 * bw, 7.6 * bh],
    [-2, y(29.0), 9.5 * bw, 8.6 * bh],
    [6, y(33.2), 12.2 * bw, 11.6 * bh],
    [14, y(36.0), 12.8 * bw, 12.2 * bh],
    [20, y(38.2), 10.4 * bw, 9.8 * bh],
    [26, y(42.0), 8.2 * hw, 7.6 * hh],
    [30, y(45.2), 8.4 * hw, 8.0 * hh],
    [35, y(47.2), 10.4 * hw, 9.6 * hh],
    [40, y(47.2), 10.0 * hw, 9.0 * hh],
    [46, y(46.6), 8.2 * hw, 7.4 * hh],
    [tipZ, y(46.2), 5.4 * hw, 5.0 * hh],
  ]);
}

function makeBodyShader(pal) {
  return function shadeBody(x, y, z, v, u) {
    const ax = Math.abs(u);
    // Tail uropatagium spine
    if (z < -15) {
      return v > 0.25 ? pal.dorsalFur(x, y, z) : pal.patagiumMain(x, y, z);
    }
    // Head & snout mask
    if (z >= 30) {
      if (v > 0.32) return pal.dorsalFur(x, y, z);
      if (v < -0.25) return pal.bellyFur(x, y, z);
      return pal.snoutFur(x, y, z);
    }
    // Neck ruff & muscular pectoral keel chest
    if (z >= 4 && z <= 25 && v < -0.1 && ax < 0.68) {
      return pal.keelFur(x, y, z);
    }
    if (z >= 10 && z <= 29 && v > -0.15 && v < 0.45) {
      return pal.mantleFur(x, y, z);
    }
    if (v > 0.35) return pal.dorsalFur(x, y, z);
    if (v < -0.3) return pal.bellyFur(x, y, z);
    return pal.mantleFur(x, y, z);
  };
}

/* ==========================================================================
 * 4-FOLD CHIROPTERAN WING SCULPTOR (4 RADIATING PHALANGES + SCALLOPED ARCS)
 * ========================================================================== */

function sculptChiropteranWing(part, s, side, morph) {
  const { pal, wingCuts, young, yOff } = morph;
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const uStartAll = wingCuts[0];
  const uEndAll = wingCuts[4];
  const spanTotal = uEndAll - uStartAll;
  const baseY = 38 + yOff;
  const baseZ = 12;

  // Smooth elevated leading-edge arch peaking at carpal wrist, sweeping to pointed tip
  const ridge = (u) => {
    const t = Math.max(0, Math.min(1, (u - uStartAll) / spanTotal));
    const arch = Math.sin(t * Math.PI * 0.78);
    return baseY + Math.round((young ? 8.5 : 11.5) * arch - 2.0 * t);
  };

  // Leading-edge Z sweeps forward to wrist (propatagium) then sweeps back to wingtip
  const edge = (u) => {
    const t = Math.max(0, Math.min(1, (u - uStartAll) / spanTotal));
    return baseZ + Math.round((young ? 7 : 10) * Math.sin(t * Math.PI * 0.85) - (young ? 4 : 6) * t * t);
  };

  // Trailing-edge chord with deep concave chiropteran patagium scallops between finger spars
  const chordAt = (u, foldIdx, along) => {
    const t = Math.max(0, Math.min(1, (u - uStartAll) / spanTotal));
    const maxChord = young ? 23 : 32;
    const baseEnvelope =
      foldIdx === 0
        ? (young ? 15 : 20) + along * (young ? 5 : 8)
        : foldIdx === 1
          ? (young ? 20 : 28) + along * (young ? 3 : 4)
          : foldIdx === 2
            ? maxChord * (1 - 0.38 * along)
            : maxChord * 0.62 * (1 - 0.82 * along);

    // Concave chiropteran scallop bays between Digit V, IV, III, II
    let scallopDepth = 0;
    if (foldIdx === 0) {
      scallopDepth = (young ? 2.5 : 3.5) * Math.sin(Math.PI * along);
    } else if (foldIdx === 1) {
      // Plagiopatagium deep concave trailing bay
      scallopDepth = (young ? 5.0 : 7.0) * Math.sin(Math.PI * along);
    } else if (foldIdx === 2) {
      // Twin dactylopatagium bays separated by Digit IV spar at along = 0.5
      scallopDepth = (young ? 4.5 : 6.5) * Math.abs(Math.sin(2 * Math.PI * along));
    } else {
      // Wingtip concave scallop between Digit III and Digit II tip
      scallopDepth = (young ? 3.5 : 5.0) * Math.sin(Math.PI * along);
    }
    return Math.max(4, Math.floor(baseEnvelope - scallopDepth * (1 - 0.25 * t)));
  };

  const bonePrefix = `wing_${side}_`;

  for (let i = 0; i < 4; i++) {
    const start = wingCuts[i];
    const end = wingCuts[i + 1];
    const parent = i === 0 ? 'torso' : bonePrefix + names[i - 1];
    const pivot = [s * start, ridge(start), edge(start)];

    // Compute tight per-bone AABB covering overlap collar, spars, thumb claw, and cambered membrane
    const uLo = start - 2;
    const uHi = end + 1;
    const xLo = s < 0 ? -uHi - 2 : uLo - 2;
    const xHi = s < 0 ? -uLo + 2 : uHi + 2;
    const yLo = baseY - (young ? 14 : 18);
    const yHi = baseY + (young ? 18 : 24);
    const zLo = baseZ - (young ? 28 : 36);
    const zHi = baseZ + (young ? 18 : 24);

    part(bonePrefix + names[i], parent, pivot, [xLo, yLo, zLo], [xHi, yHi, zHi], ({ point, rod }) => {
      // 1. Cambered 3D patagium membrane with scalloped concave trailing edge (2-voxel solid shell)
      for (let u = start - 1; u <= end; u++) {
        const along = Math.max(0, Math.min(1, (u - start) / Math.max(1, end - start)));
        const chord = chordAt(u, i, along);
        const top = ridge(u);
        const front = edge(u);
        const camber = Math.max(0.15, Math.sin(Math.PI * along));
        let prevY = top;
        for (let z = 0; z <= chord; z++) {
          // Ragged burned notches along outer Ashwing wingtips
          if (morph.ashwing && i === 3 && z >= chord - 4 && ((u + foldCharSeed(u)) % 3 === 0)) continue;
          const zFrac = z / Math.max(1, chord);
          const droop = camber * (3.5 * zFrac + 2.2 * Math.sin(Math.PI * zFrac));
          const nextY = Math.round(top - droop);
          const isLead = z < 3;
          const isTrail = z >= chord - 2;
          const isVein = (u + z) % 5 === 0 && z > 3 && z < chord - 3;
          const tintFn = isLead || isTrail ? pal.patagiumEdge : isVein ? pal.patagiumRib : pal.patagiumMain;
          let cellMat = 'fabric';
          let cellHex = null;
          if (morph.isEchoLordForm && isTrail && i >= 1) {
            cellMat = 'fabric';
            cellHex = 0x4ad8f0;
          } else if (morph.ashwing && i === 3 && z >= chord - 3 && (u % 2 === 0)) {
            cellMat = 'fabric';
            cellHex = pal.emberGlow;
          }
          const yMin = Math.min(prevY, nextY) - 1;
          const yMax = Math.max(prevY, nextY);
          for (let yy = yMin; yy <= yMax; yy++) {
            point(s * u, yy, front - z, cellHex ?? tintFn(s * u, yy, front - z), cellMat);
          }
          prevY = nextY;
        }
      }

      // 2. Leading-edge skeletal spar (Humerus -> Radius/Ulna -> Metacarpal -> Digit II)
      const rLeadStart = i === 0 ? 3.0 : i === 1 ? 2.6 : i === 2 ? 2.3 : 1.9;
      const rLeadEnd = i === 0 ? 2.6 : i === 1 ? 2.4 : i === 2 ? 2.0 : 1.2;
      const colSpar = (x, y, z) => (i === 0 ? pal.dorsalFur(x, y, z) : pal.sparBone(x, y, z));
      rod(
        [
          [s * (start - 2), ridge(Math.max(uStartAll, start - 2)), edge(Math.max(uStartAll, start - 2)), rLeadStart],
          [s * start, ridge(start), edge(start), rLeadStart],
          [s * end, ridge(end), edge(end), rLeadEnd],
        ],
        colSpar,
        'fabric'
      );

      // 3. Radiating chiropteran finger phalanges (Digits V, IV, III, II) + Hooked Thumb Claw
      if (i === 0) {
        // Muscular deltoid-humerus shoulder boss embedding cleanly into torso
        rod(
          [
            [s * (start - 2), ridge(start) - 1, edge(start) - 1, 3.6],
            [s * (start + 3), ridge(start + 3), edge(start + 3), 2.8],
          ],
          pal.dorsalFur,
          'fabric'
        );
      } else if (i === 1) {
        // Forearm extensor spar + proximal trailing spar + Hooked Thumb Claw (pollex) at carpal wrist
        const wristU = end;
        const wy = ridge(wristU);
        const wz = edge(wristU);
        const cEnd = chordAt(wristU, 1, 1);
        rod(
          [
            [s * start, ridge(start), edge(start), 2.0],
            [s * (start + 3), ridge(start) - 2, edge(start) - chordAt(start, 1, 0) + 2, 1.3],
          ],
          pal.sparBone,
          'fabric'
        );
        // Hooked ivory thumb claw (+ twin curved bloodwing battle spurs on Bloodwing Colony Lord!)
        const clawBoost = morph.bloodwingLord ? 3 : 0;
        rod(
          [
            [s * (wristU - 1), wy + 1, wz + 1, morph.bloodwingLord ? 2.1 : 1.8],
            [s * wristU, wy + 5 + clawBoost * 0.5, wz + 4 + clawBoost * 0.5, 1.4],
            [s * (wristU + 1), wy + 7 + clawBoost, wz + 7 + clawBoost, 0.9],
          ],
          pal.clawIvory,
          'fabric'
        );
        if (morph.bloodwingLord) {
          rod(
            [
              [s * (wristU - 4), wy + 2, wz - 2, 1.6],
              [s * (wristU - 2), wy + 8, wz - 4, 0.85],
            ],
            pal.clawIvory,
            'fabric'
          );
        }
        // Proximal anchor of Digit V at wrist boundary
        rod(
          [
            [s * wristU, wy, wz, 2.0],
            [s * (wristU - 1), wy - 2, wz - Math.floor(cEnd * 0.45), 1.3],
          ],
          pal.sparBone
        );
      } else if (i === 2) {
        // Carpal wrist fans out 3 distinct elongated finger spars (Digit V, Digit IV, Digit III)
        const wy = ridge(start);
        const wz = edge(start);
        const midU = Math.round((start + end) * 0.5);
        const cStart = chordAt(start, 2, 0);
        const cMid = chordAt(midU, 2, 0.5);
        const cEnd = chordAt(end, 2, 1);
        // Digit V: sweeps straight back along proximal trailing boundary
        rod(
          [
            [s * start, wy, wz, 2.0],
            [s * (start + 2), wy - 2, wz - cStart + 2, 1.2],
          ],
          pal.sparBone
        );
        // Digit IV: sweeps diagonally back-outward to central trailing scallop peak
        rod(
          [
            [s * start, wy, wz, 1.9],
            [s * midU, ridge(midU) - 2, edge(midU) - cMid + 1, 1.2],
          ],
          pal.sparBone
        );
        // Digit III: sweeps out-and-back to distal wrist scallop peak
        rod(
          [
            [s * start, wy, wz, 1.9],
            [s * end, ridge(end) - 2, edge(end) - cEnd + 1, 1.2],
          ],
          pal.sparBone
        );
      } else if (i === 3) {
        // Wingtip: Digit III distal phalanx + Digit II pointed wingtip spar
        const wy = ridge(start);
        const wz = edge(start);
        const cStart = chordAt(start, 3, 0);
        const midU = Math.round((start + end) * 0.55);
        const cMid = chordAt(midU, 3, 0.55);
        rod(
          [
            [s * start, wy, wz, 1.8],
            [s * (start + 2), wy - 2, wz - cStart + 2, 1.1],
          ],
          pal.sparBone
        );
        rod(
          [
            [s * start, wy, wz, 1.6],
            [s * midU, ridge(midU) - 1, edge(midU) - cMid + 1, 1.0],
          ],
          pal.sparBone
        );
      }
    }, 'fabric');
  }
}

function foldCharSeed(u) {
  return Math.abs((u * 7 + 3) % 5);
}

/* ==========================================================================
 * ACOUSTIC ECHOLOCATION PINNAE (BASE VS. LONG_EAR STRUCTURAL VARIANT)
 * ========================================================================== */

function sculptEcholocationEar(part, s, side, morph) {
  const { pal, longEar, echoScreech, isEchoLordForm, young, yOff } = morph;
  const earX = young ? 6 : 7;
  const earY = 52 + yOff;
  const earZ = 36;
  const height = isEchoLordForm ? 33 : echoScreech ? 31 : longEar ? (young ? 22 : 26) : young ? 12 : 14;
  const maxWidth = isEchoLordForm ? 10.5 : echoScreech ? 9.0 : longEar ? (young ? 6.5 : 7.5) : young ? 5.0 : 6.0;
  const tiltOut = isEchoLordForm ? 11.0 : echoScreech ? 9.5 : longEar ? 7.5 : 4.5;
  const tiltFwd = isEchoLordForm ? 5.0 : echoScreech ? 4.5 : longEar ? 3.5 : 1.5;

  const pivot = [s * earX, earY, earZ];
  const xLo = s < 0 ? -earX - Math.ceil(tiltOut + maxWidth) - 4 : earX - 5;
  const xHi = s < 0 ? -earX + 5 : earX + Math.ceil(tiltOut + maxWidth) + 4;
  const yLo = earY - 5;
  const yHi = earY + height + 3;
  const zLo = earZ - 6;
  const zHi = earZ + Math.ceil(tiltFwd) + 6;

  part(`ear_${side}`, 'head', pivot, [xLo, yLo, zLo], [xHi, yHi, zHi], ({ point, rod }) => {
    // Solid cartilage root embedded into cranium for gap-free LOD0/LOD1 articulation
    rod(
      [
        [s * (earX - 2), earY - 2, earZ, 3.0],
        [s * earX, earY + 1, earZ, 2.8],
      ],
      pal.earOuter
    );

    // Deeply cupped parabolic pinna bowl with transverse acoustic ridges
    for (let dy = 0; dy <= height; dy++) {
      const t = dy / height;
      const halfW = Math.max(1, Math.round(maxWidth * Math.sin(Math.max(0.18, Math.pow(t, 0.72) * Math.PI * 0.92))));

      // Notched helix margins on `long_ear` (3 acoustic serrations along outer rim)
      const notchHit =
        longEar &&
        ((dy >= Math.round(height * 0.28) && dy <= Math.round(height * 0.34)) ||
          (dy >= Math.round(height * 0.54) && dy <= Math.round(height * 0.6)) ||
          (dy >= Math.round(height * 0.76) && dy <= Math.round(height * 0.81)));

      const cx = s * (earX + Math.round(t * tiltOut));
      const cz = earZ + Math.round(t * tiltFwd);
      const isBaffle = dy % 3 === 0 && dy > 2 && dy < height - 2;

      for (let w = -halfW; w <= halfW; w++) {
        // Carve helix notch strictly on the outer lateral edge
        const isOuterEdge = s < 0 ? w <= -halfW + 1 : w >= halfW - 1;
        if (notchHit && isOuterEdge && halfW >= 3) continue;

        const normW = Math.abs(w) / Math.max(1, halfW);
        // Parabolic forward cupping: rims curve forward (+Z), center dish recesses (-Z)
        const cupZ = Math.round(normW * normW * (longEar ? 3.2 : 2.2));
        const px = cx + w;
        const py = earY + dy;
        const pz = cz + cupZ;

        // Back furred shell (2 voxels thick for LOD1 survival)
        point(px, py, pz - 2, pal.earOuter(px, py, pz - 2));
        point(px, py, pz - 1, pal.earOuter(px, py, pz - 1));
        // Inner acoustic cartilage bowl + transverse sonar baffle ribs
        if (normW < 0.88) {
          const innerFn = isBaffle ? pal.earRidge : pal.earInner;
          point(px, py, pz, innerFn(px, py, pz));
        } else {
          // Dark furred helix rim
          point(px, py, pz, pal.earOuter(px, py, pz));
        }
      }
    }

    // Raised inner tragus acoustic flap (tall & prominent on `long_ear`, compact on `base`)
    const tragusH = longEar ? Math.round(height * 0.52) : Math.round(height * 0.32);
    const tx0 = s * (earX + 1);
    rod(
      [
        [tx0, earY + 1, earZ + 1, 1.3],
        [tx0 + s * (longEar ? 2 : 1), earY + tragusH, earZ + (longEar ? 3 : 2), 0.9],
      ],
      pal.noseCrest
    );
  });
}

/* ==========================================================================
 * GROUNDED HIND ROOSTING LEGS & HOOKED CLAWS (minY = 0, footGap = 0)
 * ========================================================================== */

function sculptHindLeg(part, s, side, morph) {
  const { pal, young, yOff } = morph;
  const hipX = young ? 6 : 7;
  const kneeX = young ? 8 : 9;
  const ankleX = young ? 7 : 8;
  const hip = [s * hipX, 24 + yOff, -8];
  const knee = [s * kneeX, 13 + Math.round(yOff * 0.5), -12];
  const ankle = [s * ankleX, 5, -9];

  const xLo = s < 0 ? -ankleX - 9 : 1;
  const xHi = s < 0 ? -1 : ankleX + 9;

  part(`leg_B${side}_upper`, 'pelvis', hip, [xLo, 9, -20], [xHi, 30, 0], ({ rod }) => {
    rod(
      [
        [s * (hipX - 2), hip[1] + 2, hip[2] + 1, 3.8],
        [...hip, 3.4],
        [...knee, 2.8],
      ],
      pal.dorsalFur
    );
  });

  part(`leg_B${side}_lower`, `leg_B${side}_upper`, knee, [xLo, 2, -18], [xHi, 18, -2], ({ rod }) => {
    rod(
      [
        [...knee, 2.8],
        [...ankle, 2.3],
      ],
      pal.bellyFur
    );
  });

  part(`paw_B${side}`, `leg_B${side}_lower`, ankle, [xLo, 0, -16], [xHi, 9, 4], ({ rod, point }) => {
    // Ankle tarsus hub overlapping lower shin cleanly
    rod(
      [
        [...ankle, 2.4],
        [s * ankleX, 2, ankle[2] + 3, 2.5],
      ],
      pal.clawDark
    );
    // 4 splayed hooked ivory roosting talons grounded strictly at y = 0
    for (const dx of [-3, -1, 1, 3]) {
      const tx = s * ankleX + dx;
      const tipX = s * ankleX + Math.round(dx * 1.4);
      const tipZ = ankle[2] + 8 - Math.abs(dx);
      rod(
        [
          [tx, 2, ankle[2] + 3, 1.3],
          [tipX, 1, tipZ, 1.0],
        ],
        pal.clawIvory
      );
      // Flat grounded claw tip at y = 0 ensuring minY = 0 & footGap = 0
      point(tipX, 0, tipZ, pal.clawIvory(tipX, 0, tipZ));
      point(tipX, 0, tipZ - 1, pal.clawIvory(tipX, 0, tipZ - 1));
    }
    // Rear hallux balancing spur grounded at y = 0
    rod(
      [
        [s * ankleX, 2, ankle[2], 1.2],
        [s * ankleX, 1, ankle[2] - 4, 1.0],
      ],
      pal.clawIvory
    );
    point(s * ankleX, 0, ankle[2] - 4, pal.clawIvory(s * ankleX, 0, ankle[2] - 4));
  });
}

/* ==========================================================================
 * MASTER RIG BUILDER
 * ========================================================================== */

export function buildGiantBatRig(id = ASSET_ID, ctx = {}) {
  const morph = resolveBatMorph(ctx);
  const { pal, young, yOff, tipZ, tailEndZ } = morph;
  const sections = buildBatSections(morph);
  const shadeBody = makeBodyShader(pal);

  const hingeY = 44 + yOff;
  const hinge = [0, hingeY, 35];
  const mouth = oralSculpt(sections, {
    hinge,
    lip: () => hingeY + 2,
    tip: tipZ,
    baleen: false,
    skin: shadeBody,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const r = rig(id, VOXEL_SIZE_METERS, 'avian', ctx, {
    oral: mouth.meta,
    lodStep: 2,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
  });

  // Initialize canonical root bone, then route all bones through semantic-material sculptBoneWithMat ('fur' default -> 0 matte_voxel!)
  sculptor(r);
  const part = (name, parent, pivot, lo, hi, draw, defaultMat = 'fur') =>
    sculptBoneWithMat(r, name, parent, pivot, lo, hi, draw, defaultMat);
  const tailMidZ = Math.round((tailEndZ - 16) * 0.5);

  // Axial body chain: pelvis -> torso -> neck_0 & pelvis -> tail_0 -> tail_1
  const axialChain = [
    ['pelvis', 'root', -16, -1, -8],
    ['torso', 'pelvis', 0, 20, 0],
    ['neck_0', 'torso', 21, 30, 21],
    ['tail_0', 'pelvis', tailEndZ, -17, -17],
  ];

  for (const [name, parent, from, to, pivotZ] of axialChain) {
    const isTail = name.startsWith('tail');
    const bend = isTail ? 0.5 : name === 'torso' ? 0.28 : 0.44;
    const plug = parent === 'root' ? null : loftSocketPlug(sections, pivotZ, isTail ? 1 : -1, bend, 3);
    let zLo = Math.min(from, plug?.from ?? from) - 2;
    if (isTail && ((pivotZ - zLo) & 1)) zLo -= 1;
    const zHi = Math.max(to, plug?.to ?? to) + (isTail ? 5 : name === 'pelvis' ? 5 : 2);
    const [pivY] = sections(pivotZ);

    part(name, parent, [0, Math.round(pivY), pivotZ], [-18, 10, zLo], [18, 58, zHi], ({ loft, rod, point }) => {
      plug?.draw(loft, (x, y, z) => pal.bellyFur(x, y, z));
      if (isTail) {
        const [cy, w, h] = sections(pivotZ);
        const rad = Math.max(2.8, Math.min(w, h));
        rod(
          [
            [0, cy, pivotZ - 2, rad],
            [0, cy, pivotZ + 4, rad],
          ],
          pal.dorsalFur
        );
      }
      loft(sections, from, to, shadeBody);
      if (name === 'pelvis') {
        const [pCy, pRx, pRy] = sections(to);
        for (const [dz, sc] of [[1, 0.86], [2, 0.66], [3, 0.42]]) {
          loft(() => [pCy, pRx * sc, pRy * sc], to + dz, to + dz, shadeBody);
        }
      }

      // Muscular sternum keel ridge on torso chest (+ royal crimson fur shoulder mantle on Bloodwing Lord!)
      if (name === 'torso') {
        const [c6] = sections(8);
        const [c16] = sections(16);
        rod(
          [
            [0, c6 - (young ? 9 : 11), 8, young ? 3.2 : 4.0],
            [0, c16 - (young ? 9.5 : 11.5), 16, young ? 2.8 : 3.6],
          ],
          pal.keelFur
        );
        if (morph.bloodwingLord) {
          for (const s of [-1, 1]) {
            rod([[s * 9, c16 + 7, 17, 4.2], [s * 14, c16 + 4, 11, 3.0]], pal.mantleFur);
          }
          if (morph.isBloodwingForm) {
            // Regal crimson furred shoulder collar encircling upper chest
            for (const s of [-1, 1]) {
              rod([[s * 5, c16 + 10, 19, 3.2], [s * 11, c16 + 8, 13, 3.6], [s * 15, c16 + 5, 5, 2.8]], pal.keelFur);
            }
          }
        } else if (morph.isEchoLordForm) {
          // Bioluminescent cyan resonance ridges along sternal keel ribs
          for (const rz of [4, 9, 14, 18]) {
            for (const s of [-1, 1]) {
              point(s * 3, c6 - 10, rz, pal.sonicGlow, 'fur');
              point(s * 4, c6 - 9, rz, pal.sonicGlow, 'fur');
            }
          }
        } else if (morph.ashwing) {
          // Volcanic soot-ash fur ruff & glowing ember flecks on chest keel
          for (const s of [-1, 1]) {
            rod([[s * 6, c16 + 8, 18, 3.4], [s * 12, c16 + 6, 11, 3.2]], pal.mantleFur);
          }
          point(0, c16 - 9, 15, pal.emberGlow, 'fur');
          point(0, c6 - 10, 9, pal.emberGlow, 'fur');
        }
      }

      // Chiropteran uropatagium tail membrane wings flanking caudal vertebrae
      if (isTail) {
        for (let z = from; z <= to; z++) {
          const [cy, rx] = sections(z);
          const flankW = Math.max(2, Math.round(rx + (z >= tailMidZ ? 4 : 2)));
          for (const s of [-1, 1]) {
            for (let dx = Math.floor(rx); dx <= flankW; dx++) {
              const px = s * dx;
              const py = Math.round(cy);
              point(px, py, z, pal.patagiumMain(px, py, z));
              point(px, py - 1, z, pal.patagiumEdge(px, py - 1, z));
            }
          }
        }
      }
    });
  }

  // Head: chiropteran skull + vaulted oral palate + echolocation leaf-nose + fangs + eyes
  const headPivotY = Math.round(sections(30)[0]);
  sculptBoneWithMat(r, 'head', 'neck_0', [0, headPivotY, 30], [-14, 34 + yOff, 22], [14, 66 + yOff, tipZ + 4], ({ loft, rod, point, clear }) => {
    loftSocketPlug(sections, 30, -1, 0.46, 3).draw(loft, (x, y, z) => pal.dorsalFur(x, y, z));
    rod(
      [
        [0, headPivotY, 30, 5.6],
        [0, headPivotY, 28, 5.2],
      ],
      pal.dorsalFur
    );
    const isOral = (c) => c === mouth.meta.gum || c === mouth.meta.palate || c === mouth.meta.tongue || c === mouth.meta.throat;
    loft(sections, 30, tipZ, (x, y, z, v, u, d) => {
      const c = mouth.upper(x, y, z, v, u, d);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.52 || z >= tipZ - 2)) return shadeBody(x, y, z, v, u);
      return c;
    });
    mouth.dentition({ point }, true);

    // Prominent curved upper vampire/chiropteran canines (+ elongated saber fangs on Bloodwing Colony Lord!)
    const canineZ = tipZ - 4;
    const [, cw] = sections(canineZ);
    const fx = Math.max(2, Math.round(cw * 0.62));
    const fangDrop = morph.bloodwingLord ? 5 : 3;
    for (const s of [-1, 1]) {
      for (let i = 0; i <= fangDrop; i++) {
        point(s * fx, hingeY + 3 - i, canineZ, pal.fangIvory);
        if (i < 2) point(s * fx, hingeY + 3 - i, canineZ + 1, pal.fangIvory);
      }
    }

    // Sculpted echolocation horseshoe & upright spear leaf-nose on dorsal snout tip
    const [tipCy] = sections(tipZ);
    const leafY = Math.round(tipCy) + 2;
    const leafBoost = morph.echoScreech ? 3 : 0;
    for (let dx = -3; dx <= 3; dx++) {
      const h = 5 + leafBoost - Math.abs(dx);
      for (let dy = 0; dy <= h; dy++) {
        const isCrest = Math.abs(dx) <= 1 && dy >= 2;
        const fn = isCrest ? pal.noseCrest : pal.noseLeaf;
        const nMat = 'fur';
        const nCol = morph.echoScreech && isCrest && dy >= h - 2 ? pal.sonicGlow : fn(dx, leafY + dy, tipZ);
        point(dx, leafY + dy, tipZ, nCol, nMat);
        if (Math.abs(dx) <= 2 && dy <= h - 1) {
          point(dx, leafY + dy, tipZ + 1, fn(dx, leafY + dy, tipZ + 1));
        }
      }
    }
    // Twin dark nostrils flanking leaf-nose base
    for (const s of [-1, 1]) {
      point(s * 2, leafY, tipZ + 1, pal.eyePupil);
    }
    if (morph.isBloodwingForm) {
      // Twin curved bone-crown ear crests arching off cranium brow
      for (const s of [-1, 1]) {
        rod([
          [s * 5, 53 + yOff, 37, 1.9],
          [s * 9, 59 + yOff, 36, 1.5],
          [s * 12, 64 + yOff, 33, 0.9],
        ], pal.clawIvory, 'fur');
      }
    } else if (morph.isEchoLordForm) {
      // Bioluminescent cyan resonance ridge crest sweeping back along snout midline
      for (let z = 39; z <= tipZ - 1; z += 2) {
        const [ry] = sections(z);
        point(0, Math.round(ry) + 8, z, pal.sonicGlow, 'fur');
      }
    }

    // Option B Living Nocturnal Eyes at exact original coordinates
    const eyeZ = 43;
    const [eyeCy, eyeRx] = sections(eyeZ);
    const ex = Math.max(5, Math.round(eyeRx) - 1);
    const ey = Math.round(eyeCy) + 3;
    for (const s of [-1, 1]) {
      for (const dx of [0, 1, 2]) {
        for (let dy = 0; dy <= 3; dy++) {
          for (let dz = 0; dz <= 2; dz++) clear(s * (ex + dx), ey + dy, eyeZ + dz);
        }
      }
      for (let dy = 0; dy <= 3; dy++) {
        for (let dz = 0; dz <= 2; dz++) point(s * (ex - 2), ey + dy, eyeZ + dz, pal.eyePupil);
      }
      for (const dx of [-1, 0]) {
        for (let dy = 0; dy <= 1; dy++) {
          for (let dz = 0; dz <= 2; dz++) {
            const col = (dy === 1 && dz === 2 && dx === 0) ? 0xfef5d8 : (dz === 1 ? pal.eyePupil : pal.eyeAmber);
            point(s * (ex + dx), ey + dy, eyeZ + dz, col, 'eye_cornea');
          }
        }
      }
      for (const dx of [-1, 0]) {
        for (let dy = 2; dy <= 3; dy++) {
          for (let dz = 0; dz <= 2; dz++) {
            point(s * (ex + dx), ey + dy, eyeZ + dz, pal.dorsalFur(s * (ex + dx), ey + dy, eyeZ + dz), 'eyelid_skin');
          }
        }
      }
      for (let dz = 0; dz <= 2; dz++) {
        point(s * (ex + 1), ey + 4, eyeZ + dz, pal.dorsalFur(s * (ex + 1), ey + 4, eyeZ + dz));
      }
    }
  });

  // Articulated lower jaw: condyle + vaulted floor/tongue trough + lower canines
  part('jaw', 'head', hinge, [-12, 34 + yOff, 29], [12, 52 + yOff, tipZ + 2], ({ loft, rod, point }) => {
    const isOral = (c) => c === mouth.meta.gum || c === mouth.meta.palate || c === mouth.meta.tongue || c === mouth.meta.throat;
    loft(sections, 35, tipZ, (x, y, z, v, u, d) => {
      const c = mouth.lower(x, y, z, v, u, d);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.52 || z >= tipZ - 2)) return shadeBody(x, y, z, v, u);
      return c;
    });
    mouth.dentition({ point }, false);

    // Lower canines interlocking just behind upper fangs
    const canineZ = tipZ - 6;
    const [, cw] = sections(canineZ);
    const fx = Math.max(2, Math.round(cw * 0.56));
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 2; i++) {
        point(s * fx, hingeY - 1 + i, canineZ, pal.fangIvory);
      }
    }
  });

  // Bilateral echolocation pinnae (`base` vs `long_ear`), 4-fold chiropteran wings, and hind roosting legs
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    sculptEcholocationEar(part, s, side, morph);
    sculptChiropteranWing(part, s, side, morph);
    sculptHindLeg(part, s, side, morph);
  }

  const handle = r.complete();
  handle.motionFit = ctx.motionFit ?? motionFit;
  return handle;
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR & EXPORTS
 * ========================================================================== */

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, draw, defaultMat = 'fur') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, matKey = defaultMat) => {
      const hex = typeof color === 'function' ? color(Math.round(x), Math.round(y), Math.round(z)) : color;
      if (hex != null) g.set(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c, hex, matKey ?? defaultMat);
    };
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const rod = (nodes, color, matKey = defaultMat) => {
      const fn = typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : null;
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color: typeof color === 'number' ? color : 0x26222a, colorFn: fn, stepsPerSeg: 44, matKey: matKey ?? defaultMat },
      );
    };
    function loft(profile, start, end, shade, matKey = defaultMat) {
      const mk = typeof matKey === 'string' ? matKey : defaultMat;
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
    draw({ point, rod, loft, clear });
  });
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.048, y: 0, z: -0.72 }),
  max: Object.freeze({ x: 1.048, y: 1.072, z: 0.72 }),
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

const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'mouth.bite',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.0, z: 0.36 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'wing.L.wrist',
    parentBoneId: 'wing_L_wrist',
    position: Object.freeze({ x: 0, y: 0.06, z: 0.08 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'wing.R.wrist',
    parentBoneId: 'wing_R_wrist',
    position: Object.freeze({ x: 0, y: 0.06, z: 0.08 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'giant_bat',
    'avian_winged',
    'cavern',
    'dungeon',
    'cliff',
    'nocturnal',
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
    maxPrimitives: 160,
    declaredPrimitives: 23,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['fur', 'fabric', 'ashlar', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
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
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    eyeProfile,
    intelligenceTier,
    emergentActions,
    rigCategory: 'avian',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    wingFoldCount: 4,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      wingspanAdultMeters: 2.096,
      wingspanYoungMeters: 1.488,
      stature: 1.072,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'fly_flap', 'fly_glide', 'takeoff', 'land', 'attack_bite', 'sleep']),
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 34,
    ac: 13,
    speed: 12.0,
    abilities: Object.freeze({ STR: 13, DEX: 16, CON: 12, INT: 3, WIS: 14, CHA: 6 }),
    actions: Object.freeze(['echo_dive_bite', 'sonic_screech', 'wing_gust_rake']),
    xpReward: 200,
  }),
  createInstance() {
    const inst = new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      icon: ASSET_ENTRY.iconRecipe.recipeId,
      rigCategory: 'avian',
      voxelSize: VOXEL_SIZE_METERS,
      combatStats: {
        ...ASSET_ENTRY.combatStats,
        abilities: { ...ASSET_ENTRY.combatStats.abilities },
        actions: [...ASSET_ENTRY.combatStats.actions],
      },
      buildRigFn(_materials, _voxelSize = VOXEL_SIZE_METERS, variantSeed = 0) {
        const seededLook =
          VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
        return buildGiantBatRig(ASSET_ENTRY.id, { look: seededLook });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
    inst.sizeTier = 'medium';
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildGiantBatRig(ASSET_ENTRY.id, ctx);
    if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
      const rawDispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(rawDispose);
      handle.dispose = () => {
        cancel?.();
        rawDispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
