/**
 * src/systems/PetCompanionsAndBonding3D.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) - V19 R1-06
 * 3D Micro-Voxel Companion & Homestead/Shop Guard Pet System
 *
 * Features:
 * 1. 9 Plain-Named, Natural, Expressive 3D Micro-Voxel Companion Species (`PET_SPECIES_CATALOG`)
 *    with 28 Realistic Coat/Plumage/Cap Variants, 100% Stepped Greedy-Merged `BufferGeometry`
 *    (`MicroVoxelVolume` + `buildGreedyVoxelGeometry`, zero smooth Three.js geometry primitives):
 *      - `pastoral_hound` (田园猎犬: 黄白柴犬色 / 黑背牧羊色 / 斑点猎犬色)
 *      - `tabby_housecat` (虎斑家猫: 橘白虎斑 / 狸花 / 三花 / 乌云盖雪)
 *      - `woodland_red_fox` (林间赤狐: 赤褐白尾尖 / 秋叶金褐 / 林雾银灰)
 *      - `hunting_falcon` (巡林猎隼: 青灰游隼羽 / 栗背红隼羽 / 海崖白腹羽)
 *      - `tawny_owl` (灰林猫头鹰: 灰褐树皮斑 / 苍灰林鸮羽 / 暖赭奶油腹)
 *      - `moss_box_turtle` (青苔小岩龟: 翠苔玄岩壳 / 琥珀溪石壳 / 地衣花岗壳)
 *      - `masked_ferret` (灰耳雪貂: 灰耳黑眼罩 / 肉桂奶白 / 银灰霜腹)
 *      - `harbor_otter` (海港水獭: 栗褐海獭色 / 溪流焦茶色 / 浮木可可色)
 *      - `mini_walking_shroom` (小走路菇: 暖褐圆伞菇 / 金黄鸡油菌 / 幽蓝微光菇)
 * 2. Gentle Field Feeding & Petting Adoption (`spawnWildEncounterPet`, `crouchAndOfferFood`,
 *    `gentlyStrokeWildPet`) — 2~3 gentle crouch-and-feed / stroke interactions earn trust naturally.
 * 3. Strictly Non-Numeric Hidden Rapport — internal bond memory is stored privately in a closure WeakMap/Map
 *    and NEVER exposed as numbers in any UI summary; rapport is expressed exclusively through 3D posture cues:
 *    perked ears, figure-eight leg-orbit tail wagging, rolling onto back to show belly, shoulder nuzzling,
 *    and carrying back shiny river pebbles, rare herbs, lost keys, coins, or freshly caught fish.
 * 4. Full-Scene 3D Joint Kinematics & Multi-Domain State Machine (`PetCompanionDirector3D`):
 *    trot following, stop-and-head-tilt ground sniffing, sitting ear-scratch, curled-up napping,
 *    four-layer water swimming & diving fish-catching, sailing-ship bow windward lookout,
 *    player shoulder perching / low-altitude circling, and assignment to leased cabins/shops
 *    (`assignPetToLeasedPremises`) beside a 3D micro-voxel pet bed to prevent granary rodent loss,
 *    welcome customers with counter purring, and guard doorways.
 *
 * Strict Invariants:
 * - ZERO Unicode Emoji characters anywhere in code, strings, or comments.
 * - ZERO spaced middle-dots anywhere in code, strings, or comments.
 * - ZERO smooth Three.js geometry primitives (100% stepped greedy-merged micro-voxel BufferGeometry).
 */

import * as THREE from 'three';
import * as BaseRegistry from '../registry/PolymorphicBaseClasses.js';
import {
  ENTOURAGE_MIN_PAIRWISE_SEPARATION_M,
  solveCompanionEntourageFormation3D,
  enforcePairwiseCompanionRepulsionXZ,
} from './MountingAndAerialFlight3D.js';
import {
  LocalAvoidanceSolver,
  AVOIDANCE_PRIORITY,
} from '../physics/LocalAvoidance.js';
import {
  dispatchActorActionTransition,
} from '../physics/InteractionSocket.js';
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
} from '../engine/VoxelMesherAndShaders.js';

/* ============================================================================
 * 1. Polymorphic Base Compatibility & Core Constants
 * ========================================================================== */

function resolveSafePetBaseClass() {
  const Candidate = BaseRegistry?.TameablePetArchetypeBase;
  if (typeof Candidate !== 'function') {
    return class TameablePetArchetypeFallback {
      constructor(spec = {}) {
        Object.assign(this, spec);
      }
    };
  }
  try {
    const probe = new Candidate({
      id: 'pastoral_hound_probe',
      speciesId: 'pastoral_hound_probe',
      name: '田园猎犬',
      nameZh: '田园猎犬',
    });
    if (probe && typeof probe === 'object') {
      return Candidate;
    }
  } catch (_err) {
    // Fallback cleanly if parallel worker adds mandatory registry arguments to constructor
  }
  return class TameablePetArchetypeCompat {
    constructor(spec = {}) {
      Object.assign(this, spec);
    }
  };
}

const SafeTameablePetArchetypeBase = resolveSafePetBaseClass();

export const PET_VOXEL_SIZE = 0.024;
export const PET_BED_VOXEL_SIZE = 0.03;
export const PET_GIFT_VOXEL_SIZE = 0.018;

export const PET_FORMATION_MODES = Object.freeze({
  FLANK: 'flank',
  SINGLE_FILE: 'single_file',
});

export const PET_FLANK_DISTANCE_BOUNDS_M = Object.freeze({
  minM: 1.10,
  maxM: 1.80,
});

export const PET_SAFE_REJOIN_DISTANCE_BOUNDS_M = Object.freeze({
  minM: 2.00,
  maxM: 3.50,
  triggerDistM: 14.5,
});

export const PET_BEHAVIOR_STATES = Object.freeze({
  WILD_WARY: 'wild_wary',
  WILD_APPROACHING: 'wild_approaching',
  WILD_EATING: 'wild_eating',
  TROT_FOLLOW: 'trot_follow',
  PERCH_SHOULDER: 'perch_shoulder',
  LOW_ALTITUDE_CIRCLE: 'low_altitude_circle',
  STOP_HEAD_TILT_SNIFF: 'stop_head_tilt_sniff',
  SIT_SCRATCH_EAR: 'sit_scratch_ear',
  CURL_UP_NAP: 'curl_up_nap',
  SWIM_AND_DIVE: 'swim_and_dive',
  SHIP_BOW_LOOKOUT: 'ship_bow_lookout',
  LEASED_PREMISES_GUARD: 'leased_premises_guard',
  BOND_ORBIT_TAIL_WAG: 'bond_orbit_tail_wag',
  BOND_BELLY_ROLL: 'bond_belly_roll',
  BOND_PRESENT_GIFT: 'bond_present_gift',
  INDOOR_TABLE_SIDE_REST: 'indoor_table_side_rest',
  INDOOR_CUSHION_NAP: 'indoor_cushion_nap',
});

export const PET_FOOD_ITEMS_CATALOG = Object.freeze({
  pet_jerky: Object.freeze({
    id: 'pet_jerky',
    nameZh: '捕宠肉干',
    category: 'meat',
    aromaRadiusM: 6.5,
    descZh: '以风干鹿肉与迷迭香慢烘的耐嚼肉条，猎犬、赤狐、雪貂与猛禽都很爱吃。',
  }),
  fresh_minnow: Object.freeze({
    id: 'fresh_minnow',
    nameZh: '溪流鲜鱼',
    category: 'fish',
    aromaRadiusM: 6.0,
    descZh: '刚从河湾或海港浅滩捞起的小银鱼，家猫、水獭、猎隼与猫头鹰见了便会凑近。',
  }),
  dried_fish_fillet: Object.freeze({
    id: 'dried_fish_fillet',
    nameZh: '海港小鱼干',
    category: 'fish',
    aromaRadiusM: 5.5,
    descZh: '海风晒制的淡盐小鱼干，最能吸引巷口家猫与海港水獭。',
  }),
  sweet_forest_berry: Object.freeze({
    id: 'sweet_forest_berry',
    nameZh: '林间甜浆果',
    category: 'berry',
    aromaRadiusM: 5.2,
    descZh: '饱满多汁的森林野浆果，林间赤狐、小岩龟与小走路菇都喜欢啄食。',
  }),
  tender_watercress: Object.freeze({
    id: 'tender_watercress',
    nameZh: '鲜嫩水芹叶',
    category: 'greens',
    aromaRadiusM: 4.5,
    descZh: '带着溪水露珠的脆嫩水草，最合青苔小岩龟的胃口。',
  }),
  harbor_clam_meat: Object.freeze({
    id: 'harbor_clam_meat',
    nameZh: '鲜剥海蛤肉',
    category: 'shellfish',
    aromaRadiusM: 5.8,
    descZh: '海港浅滩现撬的鲜甜蛤肉，水獭最爱仰浮水面抱着品尝。',
  }),
  rotted_oak_humus: Object.freeze({
    id: 'rotted_oak_humus',
    nameZh: '湿润腐殖木屑团',
    category: 'humus',
    aromaRadiusM: 4.8,
    descZh: '混着甘甜泉露与落叶菌丝的营养木屑，能让地下迷宫的小走路菇安心驻足。',
  }),
});

export const PET_GIFT_TYPES_CATALOG = Object.freeze({
  shiny_river_pebble: Object.freeze({
    id: 'shiny_river_pebble',
    nameZh: '亮晶晶的河滩鹅卵石',
    primaryHex: 0x9ec8d8,
    accentHex: 0xdcf4ff,
    emissiveHex: 0x000000,
  }),
  rare_dew_herb: Object.freeze({
    id: 'rare_dew_herb',
    nameZh: '带露稀有药草枝',
    primaryHex: 0x4f9a52,
    accentHex: 0x8fd474,
    emissiveHex: 0x7be8b0,
  }),
  truffle_clod: Object.freeze({
    id: 'truffle_clod',
    nameZh: '刚刨出的黑松露块',
    primaryHex: 0x4b382a,
    accentHex: 0x7c5e46,
    emissiveHex: 0x000000,
  }),
  lost_brass_key: Object.freeze({
    id: 'lost_brass_key',
    nameZh: '石缝遗落的黄铜钥匙',
    primaryHex: 0xc9a048,
    accentHex: 0xe6c66e,
    emissiveHex: 0x000000,
    isMetal: true,
  }),
  crevice_silver_coin: Object.freeze({
    id: 'crevice_silver_coin',
    nameZh: '砖隙沾泥古银币',
    primaryHex: 0xbac4ce,
    accentHex: 0xe3ebf2,
    emissiveHex: 0x000000,
    isMetal: true,
  }),
  fresh_silver_trout: Object.freeze({
    id: 'fresh_silver_trout',
    nameZh: '刚潜捕的活蹦银鳟',
    primaryHex: 0x7398ad,
    accentHex: 0xd6e6ef,
    emissiveHex: 0x000000,
  }),
});

/* ============================================================================
 * 2. Nine Plain, Lifelike Micro-Voxel Pet Species Catalog (28 Coat Variants)
 * ========================================================================== */

export class PetSpeciesArchetype extends SafeTameablePetArchetypeBase {
  constructor(spec = {}) {
    super(spec);
    this.id = spec.id;
    this.speciesId = spec.id;
    this.name = spec.nameZh;
    this.nameZh = spec.nameZh;
    this.nameEn = spec.nameEn;
    this.locomotionClass = spec.locomotionClass;
    this.bodyScale = spec.bodyScale ?? 1.0;
    this.trotSpeedMps = spec.trotSpeedMps ?? 4.2;
    this.swimCapable = Boolean(spec.swimCapable);
    this.shoulderPerchCapable = Boolean(spec.shoulderPerchCapable);
    this.requiredTrustSteps = spec.requiredTrustSteps ?? 3;
    this.preferredFoods = Object.freeze([...(spec.preferredFoods || ['pet_jerky'])]);
    this.encounterBiomes = Object.freeze([...(spec.encounterBiomes || [])]);
    this.fieldSkillId = spec.fieldSkillId;
    this.fieldSkillNameZh = spec.fieldSkillNameZh;
    this.fieldSkillDescZh = spec.fieldSkillDescZh;
    this.homesteadRoleNameZh = spec.homesteadRoleNameZh;
    this.homesteadRoleDescZh = spec.homesteadRoleDescZh;
    this.giftPool = Object.freeze([...(spec.giftPool || ['shiny_river_pebble'])]);
    this.defaultCoatId = spec.coatVariants[0].id;
    this.coatVariants = Object.freeze(spec.coatVariants.map((c) => Object.freeze({ ...c })));
    Object.freeze(this);
  }

  resolveCoatVariant(coatId) {
    if (!coatId) return this.coatVariants[0];
    return this.coatVariants.find((c) => c.id === coatId) || this.coatVariants[0];
  }
}

const RAW_PET_SPECIES_SPECS = [
  {
    id: 'pastoral_hound',
    nameZh: '田园猎犬',
    nameEn: 'Pastoral Hound',
    locomotionClass: 'quadruped_agile',
    bodyScale: 1.0,
    trotSpeedMps: 5.4,
    swimCapable: true,
    shoulderPerchCapable: false,
    requiredTrustSteps: 2,
    preferredFoods: ['pet_jerky'],
    encounterBiomes: ['village_outskirts', 'pastoral_road', 'camp_clearing'],
    fieldSkillId: 'truffle_chest_sniff_and_camp_sentry',
    fieldSkillNameZh: '嗅探寻宝与夜营警戒',
    fieldSkillDescZh: '贴地敏锐嗅探地下松露与隐藏木箱，夜晚露营时立耳巡视营火外围吠叫防偷袭。',
    homesteadRoleNameZh: '门廊看家护院',
    homesteadRoleDescZh: '留守租屋门廊木窝旁巡视院落，驱赶宵小并在主人归家时摇尾迎门。',
    giftPool: ['truffle_clod', 'shiny_river_pebble'],
    coatVariants: [
      {
        id: 'tan_white_shiba',
        nameZh: '黄白柴犬色',
        primary: 0xc9823b,
        secondary: 0xf0e6d2,
        accent: 0x9e5c23,
        dark: 0x2b221c,
        eye: 0x231914,
        nose: 0x1f1917,
        collar: 0x8c3b2b,
      },
      {
        id: 'black_tan_shepherd',
        nameZh: '黑背牧羊色',
        primary: 0x2e2d30,
        secondary: 0xb8763c,
        accent: 0x1d1c1f,
        dark: 0x171618,
        eye: 0x2b1d12,
        nose: 0x151416,
        collar: 0x6e4e2e,
      },
      {
        id: 'dappled_pointer',
        nameZh: '斑点猎犬色',
        primary: 0xe6ded0,
        secondary: 0x6f472c,
        accent: 0x4a2f1d,
        dark: 0x29201a,
        eye: 0x332215,
        nose: 0x241a16,
        collar: 0x3b5e4a,
      },
    ],
  },
  {
    id: 'tabby_housecat',
    nameZh: '虎斑家猫',
    nameEn: 'Tabby Housecat',
    locomotionClass: 'quadruped_feline',
    bodyScale: 0.78,
    trotSpeedMps: 4.8,
    swimCapable: false,
    shoulderPerchCapable: false,
    requiredTrustSteps: 3,
    preferredFoods: ['fresh_minnow', 'dried_fish_fillet'],
    encounterBiomes: ['village_granary', 'tavern_hearth', 'harbor_alley'],
    fieldSkillId: 'granary_mouser_and_counter_purr',
    fieldSkillNameZh: '扑鼠护粮与呼噜招客',
    fieldSkillDescZh: '灵巧扑捉粮仓与墙角老鼠守护口粮，闲暇时揣爪打呼噜舒缓旅途紧绷心神。',
    homesteadRoleNameZh: '护粮防鼠与柜台招客',
    homesteadRoleDescZh: '保护租屋存粮零鼠患，在酒馆或商铺柜台蜷卧打呼噜吸引过往顾客驻足。',
    giftPool: ['shiny_river_pebble', 'crevice_silver_coin'],
    coatVariants: [
      {
        id: 'ginger_white_tabby',
        nameZh: '橘白虎斑',
        primary: 0xd87a32,
        secondary: 0xf5efe6,
        accent: 0xa65018,
        dark: 0x6e3310,
        eye: 0x6ca844,
        nose: 0xd98a82,
        collar: 0x477364,
      },
      {
        id: 'brown_mackerel_tabby',
        nameZh: '狸花',
        primary: 0x7d6852,
        secondary: 0xcbbfa8,
        accent: 0x3a2f25,
        dark: 0x241d17,
        eye: 0x7ab34b,
        nose: 0x8f524a,
        collar: 0x8a4236,
      },
      {
        id: 'calico_tricolor',
        nameZh: '三花',
        primary: 0xf2ece1,
        secondary: 0xd4722a,
        accent: 0x2b2726,
        dark: 0x231f1e,
        eye: 0xc29338,
        nose: 0xdc8e86,
        collar: 0x94493b,
      },
      {
        id: 'tuxedo_snow_paws',
        nameZh: '乌云盖雪',
        primary: 0x25262b,
        secondary: 0xf4f2ee,
        accent: 0x18191d,
        dark: 0x121316,
        eye: 0xb89e35,
        nose: 0x2c2829,
        collar: 0x8c342b,
      },
    ],
  },
  {
    id: 'woodland_red_fox',
    nameZh: '林间赤狐',
    nameEn: 'Woodland Red Fox',
    locomotionClass: 'quadruped_agile',
    bodyScale: 0.9,
    trotSpeedMps: 5.6,
    swimCapable: true,
    shoulderPerchCapable: false,
    requiredTrustSteps: 3,
    preferredFoods: ['sweet_forest_berry', 'pet_jerky'],
    encounterBiomes: ['pine_birch_forest', 'herb_meadow', 'mountain_trail'],
    fieldSkillId: 'herb_guide_and_flank_feint',
    fieldSkillNameZh: '林草寻药与绕后佯攻',
    fieldSkillDescZh: '在森林草丛悄无声息引路寻觅稀有药草，战斗中敏捷绕后佯攻分散敌方注意力。',
    homesteadRoleNameZh: '庭院晒暖与草药看护',
    homesteadRoleDescZh: '在租屋庭院晾药架旁蜷着蓬松白尖大尾小憩，驱离偷啄药草籽的野雀。',
    giftPool: ['rare_dew_herb', 'shiny_river_pebble'],
    coatVariants: [
      {
        id: 'russet_white_tip',
        nameZh: '赤褐白尾尖',
        primary: 0xc85224,
        secondary: 0xf4eee4,
        accent: 0x913514,
        dark: 0x27211f,
        eye: 0x9c6820,
        nose: 0x1e1918,
        collar: 0x3e6246,
      },
      {
        id: 'autumn_gold_fox',
        nameZh: '秋叶金褐',
        primary: 0xd4882e,
        secondary: 0xf5efe2,
        accent: 0xa15d18,
        dark: 0x2c231d,
        eye: 0x87581c,
        nose: 0x211b18,
        collar: 0x5c4632,
      },
      {
        id: 'silver_mist_fox',
        nameZh: '林雾银灰',
        primary: 0x555b66,
        secondary: 0xeaebf0,
        accent: 0x353942,
        dark: 0x1d2026,
        eye: 0xb0842c,
        nose: 0x181a1f,
        collar: 0x6e3d34,
      },
    ],
  },
  {
    id: 'hunting_falcon',
    nameZh: '巡林猎隼',
    nameEn: 'Hunting Falcon',
    locomotionClass: 'avian_raptor',
    bodyScale: 0.72,
    trotSpeedMps: 7.5,
    swimCapable: false,
    shoulderPerchCapable: true,
    requiredTrustSteps: 3,
    preferredFoods: ['pet_jerky', 'fresh_minnow'],
    encounterBiomes: ['canyon_crag', 'watchtower_ridge', 'coastal_headland'],
    fieldSkillId: 'aerial_ambush_and_reef_recon',
    fieldSkillNameZh: '高空侦伏与暗礁瞭望',
    fieldSkillDescZh: '停驻玩家肩臂或升入低空盘旋，以开阔视野侦察前方山道伏兵与远洋海岛暗礁。',
    homesteadRoleNameZh: '檐下栖架瞭望',
    homesteadRoleDescZh: '栖于租屋门檐木栖架上梳理飞羽，远眺街巷来客并以清越隼鸣迎主。',
    giftPool: ['shiny_river_pebble', 'rare_dew_herb'],
    coatVariants: [
      {
        id: 'slate_peregrine',
        nameZh: '青灰游隼羽',
        primary: 0x4f5d6b,
        secondary: 0xeae4d7,
        accent: 0x2f3942,
        dark: 0x1d2228,
        eye: 0x241d16,
        nose: 0xd9a830,
        collar: 0x7c5333,
      },
      {
        id: 'chestnut_kestrel',
        nameZh: '栗背红隼羽',
        primary: 0x9c4e2b,
        secondary: 0xe4d4bc,
        accent: 0x556270,
        dark: 0x241f1d,
        eye: 0x231a14,
        nose: 0xd6a42c,
        collar: 0x69482e,
      },
      {
        id: 'coastal_osprey_white',
        nameZh: '海崖白腹羽',
        primary: 0x4a3b31,
        secondary: 0xf2f0eb,
        accent: 0x2f251e,
        dark: 0x1c1714,
        eye: 0xc99c2e,
        nose: 0x3a3d42,
        collar: 0x5c4736,
      },
    ],
  },
  {
    id: 'tawny_owl',
    nameZh: '灰林猫头鹰',
    nameEn: 'Tawny Owl',
    locomotionClass: 'avian_owl',
    bodyScale: 0.74,
    trotSpeedMps: 6.2,
    swimCapable: false,
    shoulderPerchCapable: true,
    requiredTrustSteps: 3,
    preferredFoods: ['pet_jerky', 'fresh_minnow'],
    encounterBiomes: ['old_hollow_oak', 'labyrinth_entrance', 'abbey_ruins'],
    fieldSkillId: 'night_labyrinth_glow_and_trap_sense',
    fieldSkillNameZh: '夜迷微光导航与辨阱',
    fieldSkillDescZh: '在夜间与稀疏地下迷宫静音领航，敏锐听辨机括绊线异响并咕咕轻鸣预警隐匿陷阱。',
    homesteadRoleNameZh: '阁楼守夜捕鼠',
    homesteadRoleDescZh: '栖在租屋书架或梁木横杆上安静闭目养神，入夜守护仓廪账册免遭鼠虫啃啮。',
    giftPool: ['crevice_silver_coin', 'shiny_river_pebble'],
    coatVariants: [
      {
        id: 'tawny_bark_mottle',
        nameZh: '灰褐树皮斑',
        primary: 0x755943,
        secondary: 0xd8c7b0,
        accent: 0x4d3828,
        dark: 0x291e17,
        eye: 0xd89b28,
        nose: 0x6b5c48,
        collar: 0x5e4531,
      },
      {
        id: 'ash_grey_wood_owl',
        nameZh: '苍灰林鸮羽',
        primary: 0x6c7075,
        secondary: 0xdcdde0,
        accent: 0x484b50,
        dark: 0x242629,
        eye: 0xe0a832,
        nose: 0x575a5e,
        collar: 0x4c5866,
      },
      {
        id: 'ochre_barn_cream',
        nameZh: '暖赭奶油腹',
        primary: 0xb58042,
        secondary: 0xf4eee2,
        accent: 0x7d552a,
        dark: 0x332419,
        eye: 0x241a15,
        nose: 0xc79d6b,
        collar: 0x735238,
      },
    ],
  },
  {
    id: 'moss_box_turtle',
    nameZh: '青苔小岩龟',
    nameEn: 'Moss Box Turtle',
    locomotionClass: 'chelonian_steady',
    bodyScale: 0.82,
    trotSpeedMps: 3.1,
    swimCapable: true,
    shoulderPerchCapable: false,
    requiredTrustSteps: 2,
    preferredFoods: ['sweet_forest_berry', 'tender_watercress'],
    encounterBiomes: ['mossy_streambank', 'labyrinth_f1_spring', 'marsh_stepping_stones'],
    fieldSkillId: 'herb_vial_carrier_and_wade',
    fieldSkillNameZh: '背负药囊与涉水伴游',
    fieldSkillDescZh: '青苔背甲上稳稳背负皮革小药瓶袋，可涉水潜游过河，在营火旁给人沉稳安心的陪伴。',
    homesteadRoleNameZh: '水缸苔石静养伴侣',
    homesteadRoleDescZh: '安居租屋门廊青石浅水盆旁晒背，妥善看管备用草药小瓶并以慢悠悠探头迎客。',
    giftPool: ['rare_dew_herb', 'shiny_river_pebble'],
    coatVariants: [
      {
        id: 'emerald_moss_shell',
        nameZh: '翠苔玄岩壳',
        primary: 0x4a5248,
        secondary: 0x5a8c49,
        accent: 0x697362,
        dark: 0x2d332c,
        eye: 0x1f1d18,
        nose: 0x57634c,
        collar: 0x7d5332,
      },
      {
        id: 'amber_river_shell',
        nameZh: '琥珀溪石壳',
        primary: 0x7c5a34,
        secondary: 0x67944c,
        accent: 0xa67c46,
        dark: 0x3d2c1a,
        eye: 0x211b14,
        nose: 0x6a5e44,
        collar: 0x6b472b,
      },
      {
        id: 'lichen_granite_shell',
        nameZh: '地衣花岗壳',
        primary: 0x6d7370,
        secondary: 0x84a876,
        accent: 0x909692,
        dark: 0x3b403d,
        eye: 0x1d201e,
        nose: 0x5e6660,
        collar: 0x754e30,
      },
    ],
  },
  {
    id: 'masked_ferret',
    nameZh: '灰耳雪貂',
    nameEn: 'Masked Ferret',
    locomotionClass: 'mustelid_lithe',
    bodyScale: 0.75,
    trotSpeedMps: 5.2,
    swimCapable: true,
    shoulderPerchCapable: false,
    requiredTrustSteps: 2,
    preferredFoods: ['pet_jerky', 'fresh_minnow'],
    encounterBiomes: ['stone_wall_crevice', 'market_cellar', 'ruined_aqueduct'],
    fieldSkillId: 'crevice_key_and_coin_retrieval',
    fieldSkillNameZh: '钻缝拾钥与寻币',
    fieldSkillDescZh: '柔韧修长身躯可钻入狭窄石缝、塌方砖隙与铁栅后，帮主人取回掉落的钥匙与钱币。',
    homesteadRoleNameZh: '柜底巡查与迎客探头',
    homesteadRoleDescZh: '在商铺货架与地板缝隙间轻快穿梭，找回滚落的零钱铜币并直立后腿逗乐熟客。',
    giftPool: ['lost_brass_key', 'crevice_silver_coin'],
    coatVariants: [
      {
        id: 'sable_bandit_mask',
        nameZh: '灰耳黑眼罩',
        primary: 0xede3cf,
        secondary: 0x7a7672,
        accent: 0x3d2e26,
        dark: 0x261c17,
        eye: 0x1a1514,
        nose: 0xc97b74,
        collar: 0x854332,
      },
      {
        id: 'cinnamon_cream_ferret',
        nameZh: '肉桂奶白',
        primary: 0xc99668,
        secondary: 0xf4ece0,
        accent: 0x8c603c,
        dark: 0x4f3520,
        eye: 0x241915,
        nose: 0xd48880,
        collar: 0x456b58,
      },
      {
        id: 'silver_dewdrops_ferret',
        nameZh: '银灰霜腹',
        primary: 0x9aa0a8,
        secondary: 0xf2f4f7,
        accent: 0x5c626b,
        dark: 0x2d3138,
        eye: 0x1c1e22,
        nose: 0xb87674,
        collar: 0x78493a,
      },
    ],
  },
  {
    id: 'harbor_otter',
    nameZh: '海港水獭',
    nameEn: 'Harbor Otter',
    locomotionClass: 'mustelid_aquatic',
    bodyScale: 0.86,
    trotSpeedMps: 4.6,
    swimCapable: true,
    shoulderPerchCapable: false,
    requiredTrustSteps: 2,
    preferredFoods: ['fresh_minnow', 'harbor_clam_meat', 'dried_fish_fillet'],
    encounterBiomes: ['canal_harbor_quay', 'river_ford', 'coastal_shallows'],
    fieldSkillId: 'river_harbor_dive_fishing',
    fieldSkillNameZh: '四层水体潜游捉鱼献礼',
    fieldSkillDescZh: '在四层水体河道与近海船舷旁灵巧潜游捉鱼，浮出水面把刚捉到的鲜鱼双手捧献给主人。',
    homesteadRoleNameZh: '水岸栈桥看守与献鱼',
    homesteadRoleDescZh: '在临水租屋或港畔商铺木窝旁梳理防水厚毛，时常下水捞起鲜鱼添补厨房食材。',
    giftPool: ['fresh_silver_trout', 'shiny_river_pebble'],
    coatVariants: [
      {
        id: 'chestnut_sea_otter',
        nameZh: '栗褐海獭色',
        primary: 0x6b462e,
        secondary: 0xd9cbb8,
        accent: 0x4d311f,
        dark: 0x2b1b11,
        eye: 0x1c1512,
        nose: 0x241c19,
        collar: 0x3c6e78,
      },
      {
        id: 'river_umber_otter',
        nameZh: '溪流焦茶色',
        primary: 0x543b2a,
        secondary: 0xcfc4b4,
        accent: 0x3b281c,
        dark: 0x211610,
        eye: 0x1a1411,
        nose: 0x1e1816,
        collar: 0x52734e,
      },
      {
        id: 'driftwood_cocoa_otter',
        nameZh: '浮木可可色',
        primary: 0x7d5840,
        secondary: 0xe6dac8,
        accent: 0x5c3f2c,
        dark: 0x332218,
        eye: 0x211814,
        nose: 0x291f1b,
        collar: 0x855338,
      },
    ],
  },
  {
    id: 'mini_walking_shroom',
    nameZh: '小走路菇',
    nameEn: 'Mini Walking Shroom',
    locomotionClass: 'mycelium_biped',
    bodyScale: 0.76,
    trotSpeedMps: 3.6,
    swimCapable: false,
    shoulderPerchCapable: false,
    requiredTrustSteps: 2,
    preferredFoods: ['rotted_oak_humus', 'sweet_forest_berry'],
    encounterBiomes: ['labyrinth_f1_mycelium', 'labyrinth_f2_watermill', 'damp_forest_hollow'],
    fieldSkillId: 'soothing_spore_stamina_aura',
    fieldSkillNameZh: '舒缓孢子微幅回神',
    fieldSkillDescZh: '地下迷宫温顺小伴侣，迈着短胖菌脚跟随主人，轻晃菌伞散播舒缓孢子微幅恢复队伍精力。',
    homesteadRoleNameZh: '阴凉檐角润气醒神',
    homesteadRoleDescZh: '安坐在租屋潮润陶盆苔垫上轻晃菌伞，散发清润林间菌香令归家旅人神清气爽。',
    giftPool: ['rare_dew_herb', 'truffle_clod'],
    coatVariants: [
      {
        id: 'warm_russet_cap',
        nameZh: '暖褐圆伞菇',
        primary: 0xb35c37,
        secondary: 0xf0e6d4,
        accent: 0xf7f2e8,
        dark: 0x6e361e,
        eye: 0x261d18,
        nose: 0xd9c7b2,
        collar: 0x6b8c4e,
        emissive: 0x000000,
      },
      {
        id: 'moss_chanterelle_cap',
        nameZh: '金黄鸡油菌',
        primary: 0xd99b2e,
        secondary: 0xf5eedc,
        accent: 0xfff8e6,
        dark: 0x8c5e16,
        eye: 0x261e16,
        nose: 0xe3d4b8,
        collar: 0x588248,
        emissive: 0x000000,
      },
      {
        id: 'azure_glow_dew_cap',
        nameZh: '幽蓝微光菇',
        primary: 0x3b7c9c,
        secondary: 0xe4eff2,
        accent: 0x7ef0dc,
        dark: 0x234c63,
        eye: 0x16242b,
        nose: 0xcbe0e6,
        collar: 0x4b7568,
        emissive: 0x5ce8d4,
      },
    ],
  },
];

export const PET_SPECIES_CATALOG = Object.freeze(
  RAW_PET_SPECIES_SPECS.map((spec) => new PetSpeciesArchetype(spec))
);

export const PET_SPECIES_BY_ID = Object.freeze(
  Object.fromEntries(PET_SPECIES_CATALOG.map((entry) => [entry.id, entry]))
);

export function getPetSpeciesArchetype(speciesId) {
  return PET_SPECIES_BY_ID[speciesId] || null;
}

/* ============================================================================
 * 3. Shared Materials & Prototype Greedy-Merged Micro-Voxel Geometry Cache
 * ========================================================================== */

const PET_GEOMETRY_PROTOTYPE_CACHE = new Map();
let sharedPetPbrMaterial = null;
let sharedPetEmissiveMaterial = null;

function getSharedPetMaterials() {
  if (!sharedPetPbrMaterial) {
    sharedPetPbrMaterial = createVoxelPBRMaterial({ roughness: 0.82, metalness: 0.06 });
  }
  if (!sharedPetEmissiveMaterial) {
    sharedPetEmissiveMaterial = createVoxelEmissiveMaterial({ emissiveIntensity: 1.35 });
  }
  return {
    pbrMaterial: sharedPetPbrMaterial,
    emissiveMaterial: sharedPetEmissiveMaterial,
  };
}

export function clearPetGeometryPrototypeCache() {
  for (const entry of PET_GEOMETRY_PROTOTYPE_CACHE.values()) {
    entry.geometry?.dispose?.();
    entry.emissiveGeometry?.dispose?.();
  }
  PET_GEOMETRY_PROTOTYPE_CACHE.clear();
}

export function getPetGeometryCacheStats() {
  return {
    cachedPartCount: PET_GEOMETRY_PROTOTYPE_CACHE.size,
  };
}

function buildCachedPartGroup(cacheKey, voxelSize, originOffset, builderFn) {
  let cached = PET_GEOMETRY_PROTOTYPE_CACHE.get(cacheKey);
  if (!cached) {
    const vol = builderFn();
    const built = buildGreedyVoxelGeometry(vol, voxelSize, originOffset);
    built.geometry.userData = {
      ...(built.geometry.userData || {}),
      isSharedPetPrototype: true,
      isGreedyMicroVoxel: true,
      cacheKey,
    };
    if (built.emissiveGeometry) {
      built.emissiveGeometry.userData = {
        ...(built.emissiveGeometry.userData || {}),
        isSharedPetPrototype: true,
        isGreedyMicroVoxel: true,
        cacheKey: `${cacheKey}:emissive`,
      };
    }
    cached = built;
    PET_GEOMETRY_PROTOTYPE_CACHE.set(cacheKey, cached);
  }

  const mats = getSharedPetMaterials();
  const group = new THREE.Group();
  const solidMesh = new THREE.Mesh(cached.geometry, mats.pbrMaterial);
  solidMesh.castShadow = true;
  solidMesh.receiveShadow = true;
  solidMesh.name = 'voxel_solid';
  group.add(solidMesh);

  if (cached.emissiveGeometry) {
    const emMesh = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
    emMesh.castShadow = false;
    emMesh.receiveShadow = false;
    emMesh.name = 'voxel_emissive';
    group.add(emMesh);
  }

  group.userData.voxelStats = cached.stats;
  group.userData.isPureMicroVoxelGroup = true;
  return group;
}

/* ============================================================================
 * 4. Pure Micro-Voxel Sculptors for 9 Species, Gifts & Leased-Premises Beds
 * ========================================================================== */

function paintStripesOrSpots(vol, coatId, primary, secondary, accent) {
  for (let y = 0; y < vol.sy; y++) {
    for (let z = 0; z < vol.sz; z++) {
      for (let x = 0; x < vol.sx; x++) {
        const cur = vol.get(x, y, z);
        if (cur === 0) continue;
        const rgb = cur & 0x00ffffff;
        if (rgb !== primary) continue;
        if (coatId.includes('tabby') && z % 3 === 0 && y > 3) {
          vol.set(x, y, z, accent, MAT_MATTE);
        } else if (coatId === 'calico_tricolor') {
          const patch = ((x * 7 + z * 11 + y * 5) % 13);
          if (patch < 3 && y >= 3) vol.set(x, y, z, secondary, MAT_MATTE);
          else if (patch >= 10 && y >= 4) vol.set(x, y, z, accent, MAT_MATTE);
        } else if (coatId === 'dappled_pointer') {
          if (((x * 5 + z * 9 + y * 3) % 11) < 3 && y >= 2) {
            vol.set(x, y, z, secondary, MAT_MATTE);
          }
        } else if (coatId === 'black_tan_shepherd') {
          if (y <= 3) vol.set(x, y, z, secondary, MAT_MATTE);
        } else if (coatId.includes('mottle') || coatId.includes('peregrine') || coatId.includes('kestrel')) {
          if ((x + y + z) % 4 === 0) vol.set(x, y, z, accent, MAT_MATTE);
        }
      }
    }
  }
}

function buildQuadrupedTorsoPart(speciesId, coat, vs) {
  const isFeline = speciesId === 'tabby_housecat';
  const isFox = speciesId === 'woodland_red_fox';
  const isFerret = speciesId === 'masked_ferret';
  const isOtter = speciesId === 'harbor_otter';

  const sx = isFerret ? 10 : isFeline ? 11 : 13;
  const sy = isFerret ? 9 : isOtter ? 10 : 12;
  const sz = isFerret ? 22 : isOtter ? 22 : isFox ? 20 : 19;
  const key = `pet:${speciesId}:${coat.id}:torso:${vs}`;
  const cx = Math.floor(sx / 2);
  const cy = Math.floor(sy / 2);
  const cz = Math.floor(sz / 2);

  return buildCachedPartGroup(
    key,
    vs,
    { x: -cx * vs, y: -cy * vs, z: -cz * vs },
    () => {
      const vol = new MicroVoxelVolume(sx, sy, sz);
      const rx = isFerret ? 3.2 : isFeline ? 3.6 : 4.3;
      const ry = isFerret ? 2.9 : isOtter ? 3.3 : 4.1;
      const rz = isFerret ? 8.8 : isOtter ? 8.6 : 7.6;

      vol.ellipsoid(cx, cy, cz, rx, ry, rz, coat.primary, MAT_MATTE);
      // Warm cream/white chest & underbelly contour
      vol.ellipsoid(cx, cy - 1.3, cz + 1.2, rx * 0.76, ry * 0.62, rz * 0.82, coat.secondary, MAT_MATTE);
      if (isFox || speciesId === 'pastoral_hound') {
        // Fluffy chest ruff
        vol.ellipsoid(cx, cy - 0.3, cz + rz - 1.4, rx * 0.82, ry * 0.74, 2.4, coat.secondary, MAT_MATTE);
      }
      // Woven leather collar with tiny brass tag
      const collarZ = Math.min(sz - 2, Math.round(cz + rz - 2.0));
      vol.cylinder(cx, collarZ, cy - 2, cy + 2, rx * 0.72, rx * 0.72, coat.collar, MAT_MATTE);
      vol.set(cx, Math.max(0, cy - 3), Math.min(sz - 1, collarZ + 1), 0xd8b24c, MAT_METAL);

      paintStripesOrSpots(vol, coat.id, coat.primary, coat.secondary, coat.accent);
      return vol;
    }
  );
}

function buildQuadrupedHeadPart(speciesId, coat, vs) {
  const isFeline = speciesId === 'tabby_housecat';
  const isFox = speciesId === 'woodland_red_fox';
  const isFerret = speciesId === 'masked_ferret';
  const isOtter = speciesId === 'harbor_otter';

  const sx = 13;
  const sy = 12;
  const sz = 15;
  const cx = 6;
  const cy = 5;
  const cz = 5;

  const headGroup = buildCachedPartGroup(
    `pet:${speciesId}:${coat.id}:head:${vs}`,
    vs,
    { x: -cx * vs, y: -cy * vs, z: -cz * vs },
    () => {
      const vol = new MicroVoxelVolume(sx, sy, sz);
      const rx = isFeline ? 4.2 : isOtter ? 4.4 : isFerret ? 3.6 : 4.1;
      const ry = isOtter ? 3.5 : isFerret ? 3.2 : 3.9;
      const rz = isFeline ? 3.8 : 4.3;

      vol.ellipsoid(cx, cy, cz, rx, ry, rz, coat.primary, MAT_MATTE);
      // Lower cheeks & chin
      vol.ellipsoid(cx, cy - 1.2, cz + 1.0, rx * 0.84, ry * 0.56, rz * 0.78, coat.secondary, MAT_MATTE);

      // Snout / muzzle stepped sculpt
      const muzzleLen = isFox ? 4.2 : isFeline ? 2.0 : isOtter ? 2.6 : isFerret ? 2.8 : 3.4;
      const muzzleRx = isFox ? 1.8 : isFeline ? 2.1 : isOtter ? 2.6 : 2.2;
      vol.ellipsoid(cx, cy - 0.8, cz + 3.2, muzzleRx, 1.8, muzzleLen, coat.primary, MAT_MATTE);
      vol.ellipsoid(cx, cy - 1.4, cz + 3.3, muzzleRx * 0.88, 1.2, muzzleLen * 0.92, coat.secondary, MAT_MATTE);

      // Bandit mask on sable ferret
      if (isFerret && coat.id === 'sable_bandit_mask') {
        vol.box(cx - 3, cy, cz + 2, cx + 3, cy + 1, cz + 4, coat.accent, MAT_MATTE);
      }
      // Shiba / shepherd eyebrow pips
      if (speciesId === 'pastoral_hound') {
        vol.set(cx - 2, cy + 2, cz + 3, coat.secondary, MAT_MATTE);
        vol.set(cx + 2, cy + 2, cz + 3, coat.secondary, MAT_MATTE);
      }

      // Expressive eyes
      const eyeZ = Math.min(sz - 2, Math.round(cz + rz - 0.6));
      vol.set(cx - 2, cy + 1, eyeZ, coat.eye, MAT_MATTE);
      vol.set(cx + 2, cy + 1, eyeZ, coat.eye, MAT_MATTE);

      // Nose tip
      const noseZ = Math.min(sz - 1, Math.round(cz + 3.0 + muzzleLen));
      vol.box(cx - 1, cy - 1, noseZ - 1, cx + 1, cy, noseZ, coat.nose, MAT_MATTE);

      paintStripesOrSpots(vol, coat.id, coat.primary, coat.secondary, coat.accent);
      return vol;
    }
  );

  const earLeftPivot = new THREE.Group();
  const earRightPivot = new THREE.Group();
  const earOffsetX = (isOtter ? 3.3 : isFerret ? 2.8 : 2.6) * vs;
  const earOffsetY = (isOtter ? 1.8 : 2.9) * vs;
  const earOffsetZ = -0.4 * vs;
  earLeftPivot.position.set(earOffsetX, earOffsetY, earOffsetZ);
  earRightPivot.position.set(-earOffsetX, earOffsetY, earOffsetZ);

  const buildSingleEar = (sideKey) =>
    buildCachedPartGroup(
      `pet:${speciesId}:${coat.id}:ear_${sideKey}:${vs}`,
      vs,
      { x: -2 * vs, y: 0, z: -2 * vs },
      () => {
        const isSmallRound = isOtter || isFerret;
        const vol = new MicroVoxelVolume(5, isSmallRound ? 4 : 7, 5);
        const earOuter = isFox ? coat.dark : isFerret ? coat.secondary : coat.primary;
        const earInner = coat.secondary;
        if (isSmallRound) {
          vol.box(1, 0, 1, 3, 2, 3, earOuter, MAT_MATTE);
          vol.set(2, 1, 3, earInner, MAT_MATTE);
        } else if (coat.id === 'dappled_pointer') {
          // Folded hound ear
          vol.box(1, 0, 1, 3, 3, 3, coat.secondary, MAT_MATTE);
          vol.box(1, 1, 3, 3, 2, 4, coat.accent, MAT_MATTE);
        } else {
          // Pointed stepped triangular ear (cat / fox / shiba / shepherd)
          vol.box(0, 0, 1, 4, 2, 3, earOuter, MAT_MATTE);
          vol.box(1, 3, 1, 3, 4, 3, earOuter, MAT_MATTE);
          vol.set(2, 5, 2, earOuter, MAT_MATTE);
          vol.box(1, 1, 3, 3, 3, 3, earInner, MAT_MATTE);
        }
        return vol;
      }
    );

  earLeftPivot.add(buildSingleEar('L'));
  earRightPivot.add(buildSingleEar('R'));
  headGroup.add(earLeftPivot);
  headGroup.add(earRightPivot);

  const carriedGiftAnchor = new THREE.Group();
  const tipZ = (isFox ? 7.6 : isFeline ? 5.6 : 6.8) * vs;
  carriedGiftAnchor.position.set(0, -1.4 * vs, tipZ);
  headGroup.add(carriedGiftAnchor);

  return {
    headGroup,
    earLeftPivot,
    earRightPivot,
    carriedGiftAnchor,
  };
}

function buildQuadrupedTailPart(speciesId, coat, vs) {
  const isFox = speciesId === 'woodland_red_fox';
  const isFeline = speciesId === 'tabby_housecat';
  const isOtter = speciesId === 'harbor_otter';
  const isShiba = coat.id === 'tan_white_shiba';

  return buildCachedPartGroup(
    `pet:${speciesId}:${coat.id}:tail:${vs}`,
    vs,
    { x: -4 * vs, y: -2 * vs, z: -13 * vs },
    () => {
      const vol = new MicroVoxelVolume(9, 11, 15);
      if (isFox) {
        // Lush fluffy brush tail with snow-white tip
        vol.ellipsoid(4, 4, 8, 2.7, 2.6, 5.2, coat.primary, MAT_MATTE);
        vol.ellipsoid(4, 5, 3, 2.3, 2.3, 3.0, coat.secondary, MAT_MATTE);
      } else if (isFeline) {
        // Upright graceful feline tail with gentle hook at top
        vol.box(3, 2, 11, 5, 4, 13, coat.primary, MAT_MATTE);
        vol.box(3, 4, 9, 5, 8, 11, coat.primary, MAT_MATTE);
        vol.box(3, 8, 7, 5, 10, 9, coat.accent, MAT_MATTE);
      } else if (isOtter) {
        // Thick muscular tapered rudder tail
        vol.ellipsoid(4, 2, 7, 2.4, 1.5, 6.2, coat.primary, MAT_MATTE);
      } else if (isShiba) {
        // Curled sickle tail over back
        vol.box(3, 2, 10, 5, 5, 13, coat.primary, MAT_MATTE);
        vol.box(3, 5, 8, 5, 8, 11, coat.primary, MAT_MATTE);
        vol.box(3, 6, 10, 5, 8, 13, coat.secondary, MAT_MATTE);
      } else {
        vol.ellipsoid(4, 4, 7, 1.6, 1.6, 5.6, coat.primary, MAT_MATTE);
        vol.box(3, 4, 1, 5, 5, 3, coat.dark, MAT_MATTE);
      }
      return vol;
    }
  );
}

function buildQuadrupedLimbPart(speciesId, coat, limbTag, vs) {
  const isFerret = speciesId === 'masked_ferret';
  const isOtter = speciesId === 'harbor_otter';
  const isFox = speciesId === 'woodland_red_fox';
  const isCat = speciesId === 'tabby_housecat';
  const h = isFerret || isOtter ? 5 : isCat ? 7 : 8;

  return buildCachedPartGroup(
    `pet:${speciesId}:${coat.id}:limb_${limbTag}:${vs}`,
    vs,
    { x: -2 * vs, y: -h * vs, z: -2 * vs },
    () => {
      const vol = new MicroVoxelVolume(5, h + 1, 6);
      const upperCol = coat.id === 'black_tan_shepherd' ? coat.secondary : coat.primary;
      const pawCol =
        isFox
          ? coat.dark
          : coat.id === 'ginger_white_tabby' || coat.id === 'tuxedo_snow_paws' || coat.id === 'tan_white_shiba'
            ? coat.secondary
            : coat.dark;

      vol.box(1, 2, 1, 3, h, 3, upperCol, MAT_MATTE);
      // Stepped paw pad protruding +Z slightly
      vol.box(1, 0, 1, 3, 1, 4, pawCol, MAT_MATTE);
      if (isOtter) {
        // Webbed otter paw flare
        vol.box(0, 0, 2, 4, 0, 5, pawCol, MAT_MATTE);
      }
      return vol;
    }
  );
}

function assembleQuadrupedPetRig(species, coat, vs) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  const isFerret = species.id === 'masked_ferret';
  const isOtter = species.id === 'harbor_otter';
  const isCat = species.id === 'tabby_housecat';

  const legHeight = (isFerret || isOtter ? 4.8 : isCat ? 6.6 : 7.6) * vs;
  bodyPivot.position.set(0, legHeight + 2.8 * vs, 0);
  root.add(bodyPivot);

  const torsoMesh = buildQuadrupedTorsoPart(species.id, coat, vs);
  bodyPivot.add(torsoMesh);

  const headBuilt = buildQuadrupedHeadPart(species.id, coat, vs);
  const headPivot = new THREE.Group();
  const headZ = (isFerret || isOtter ? 7.8 : 6.8) * vs;
  const headY = (isFerret || isOtter ? 2.2 : 3.2) * vs;
  headPivot.position.set(0, headY, headZ);
  headPivot.add(headBuilt.headGroup);
  bodyPivot.add(headPivot);

  const tailPivot = new THREE.Group();
  const tailZ = -(isFerret || isOtter ? 7.8 : 6.8) * vs;
  tailPivot.position.set(0, 1.4 * vs, tailZ);
  tailPivot.add(buildQuadrupedTailPart(species.id, coat, vs));
  bodyPivot.add(tailPivot);

  const legX = (isFerret ? 2.2 : isCat ? 2.5 : 3.0) * vs;
  const legZ = (isFerret || isOtter ? 5.8 : 4.8) * vs;
  const legY = -1.8 * vs;

  const limbFLPivot = new THREE.Group();
  const limbFRPivot = new THREE.Group();
  const limbBLPivot = new THREE.Group();
  const limbBRPivot = new THREE.Group();

  limbFLPivot.position.set(legX, legY, legZ);
  limbFRPivot.position.set(-legX, legY, legZ);
  limbBLPivot.position.set(legX, legY, -legZ);
  limbBRPivot.position.set(-legX, legY, -legZ);

  limbFLPivot.add(buildQuadrupedLimbPart(species.id, coat, 'FL', vs));
  limbFRPivot.add(buildQuadrupedLimbPart(species.id, coat, 'FR', vs));
  limbBLPivot.add(buildQuadrupedLimbPart(species.id, coat, 'BL', vs));
  limbBRPivot.add(buildQuadrupedLimbPart(species.id, coat, 'BR', vs));

  bodyPivot.add(limbFLPivot, limbFRPivot, limbBLPivot, limbBRPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    earLeftPivot: headBuilt.earLeftPivot,
    earRightPivot: headBuilt.earRightPivot,
    tailPivot,
    limbFLPivot,
    limbFRPivot,
    limbBLPivot,
    limbBRPivot,
    wingLeftPivot: null,
    wingRightPivot: null,
    carriedGiftAnchor: headBuilt.carriedGiftAnchor,
  };
}

function assembleAvianPetRig(species, coat, vs) {
  const isOwl = species.id === 'tawny_owl';
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 5.5 * vs, 0);
  root.add(bodyPivot);

  const torso = buildCachedPartGroup(
    `pet:${species.id}:${coat.id}:torso:${vs}`,
    vs,
    { x: -5 * vs, y: -6 * vs, z: -6 * vs },
    () => {
      const vol = new MicroVoxelVolume(11, 13, 13);
      const rx = isOwl ? 4.3 : 3.6;
      const ry = isOwl ? 5.2 : 4.8;
      const rz = isOwl ? 4.2 : 4.6;
      vol.ellipsoid(5, 6, 6, rx, ry, rz, coat.primary, MAT_MATTE);
      vol.ellipsoid(5, 5, 7.2, rx * 0.8, ry * 0.78, rz * 0.7, coat.secondary, MAT_MATTE);
      paintStripesOrSpots(vol, coat.id, coat.primary, coat.secondary, coat.accent);
      // Speckled breast bars
      for (let y = 3; y <= 8; y += 2) {
        vol.set(4, y, 10, coat.accent, MAT_MATTE);
        vol.set(6, y, 10, coat.accent, MAT_MATTE);
      }
      return vol;
    }
  );
  bodyPivot.add(torso);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 4.6 * vs, 1.4 * vs);
  const headMesh = buildCachedPartGroup(
    `pet:${species.id}:${coat.id}:head:${vs}`,
    vs,
    { x: -5 * vs, y: -3 * vs, z: -5 * vs },
    () => {
      const vol = new MicroVoxelVolume(11, 10, 11);
      if (isOwl) {
        // Plump owl head with heart-shaped facial disc & small feather ear-tufts
        vol.ellipsoid(5, 4, 5, 4.4, 3.8, 3.8, coat.primary, MAT_MATTE);
        vol.ellipsoid(3.4, 4.2, 7.2, 2.0, 2.2, 1.2, coat.secondary, MAT_MATTE);
        vol.ellipsoid(6.6, 4.2, 7.2, 2.0, 2.2, 1.2, coat.secondary, MAT_MATTE);
        // Subtle owl feather tufts
        vol.box(1, 7, 4, 2, 8, 5, coat.accent, MAT_MATTE);
        vol.box(8, 7, 4, 9, 8, 5, coat.accent, MAT_MATTE);
        // Large luminous amber/dark owl eyes
        vol.box(2, 4, 8, 3, 5, 8, coat.eye, MAT_EMISSIVE);
        vol.box(7, 4, 8, 8, 5, 8, coat.eye, MAT_EMISSIVE);
        // Hooked beak between discs
        vol.box(5, 3, 8, 5, 4, 9, coat.nose, MAT_MATTE);
      } else {
        // Sleek hunting falcon head with malar tear-stripe & hooked raptor beak
        vol.ellipsoid(5, 4, 5, 3.4, 3.3, 3.8, coat.primary, MAT_MATTE);
        vol.ellipsoid(5, 3.2, 6.2, 2.6, 2.0, 2.5, coat.secondary, MAT_MATTE);
        // Malar dark tear-marks
        vol.box(2, 2, 7, 2, 4, 8, coat.dark, MAT_MATTE);
        vol.box(8, 2, 7, 8, 4, 8, coat.dark, MAT_MATTE);
        vol.set(3, 4, 8, coat.eye, MAT_MATTE);
        vol.set(7, 4, 8, coat.eye, MAT_MATTE);
        // Yellow cere + dark hooked raptor tip
        vol.box(4, 3, 8, 6, 4, 9, coat.nose, MAT_MATTE);
        vol.set(5, 2, 10, coat.dark, MAT_MATTE);
      }
      return vol;
    }
  );
  headPivot.add(headMesh);

  const carriedGiftAnchor = new THREE.Group();
  carriedGiftAnchor.position.set(0, -0.5 * vs, 5.2 * vs);
  headPivot.add(carriedGiftAnchor);
  bodyPivot.add(headPivot);

  const buildWing = (isLeft) =>
    buildCachedPartGroup(
      `pet:${species.id}:${coat.id}:wing_${isLeft ? 'L' : 'R'}:${vs}`,
      vs,
      { x: isLeft ? 0 : -13 * vs, y: -2 * vs, z: -5 * vs },
      () => {
        const vol = new MicroVoxelVolume(14, 5, 11);
        for (let span = 0; span < 13; span++) {
          const ix = isLeft ? span : 13 - span;
          const chord = Math.max(2, 9 - Math.floor(span * 0.55));
          const col = span > 8 ? coat.dark : span % 3 === 0 ? coat.accent : coat.primary;
          vol.box(ix, 2, 2, ix, 3, 2 + chord - 1, col, MAT_MATTE);
        }
        return vol;
      }
    );

  const wingLeftPivot = new THREE.Group();
  const wingRightPivot = new THREE.Group();
  wingLeftPivot.position.set(3.4 * vs, 2.2 * vs, 0.5 * vs);
  wingRightPivot.position.set(-3.4 * vs, 2.2 * vs, 0.5 * vs);
  wingLeftPivot.add(buildWing(true));
  wingRightPivot.add(buildWing(false));
  bodyPivot.add(wingLeftPivot, wingRightPivot);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -1.8 * vs, -3.5 * vs);
  tailPivot.add(
    buildCachedPartGroup(
      `pet:${species.id}:${coat.id}:tail:${vs}`,
      vs,
      { x: -4 * vs, y: -1 * vs, z: -8 * vs },
      () => {
        const vol = new MicroVoxelVolume(9, 3, 9);
        const len = isOwl ? 5 : 8;
        vol.box(2, 1, 8 - len, 6, 2, 8, coat.primary, MAT_MATTE);
        vol.box(1, 1, 8 - len, 7, 1, 8 - len + 2, coat.accent, MAT_MATTE);
        return vol;
      }
    )
  );
  bodyPivot.add(tailPivot);

  const buildTalon = (tag) =>
    buildCachedPartGroup(
      `pet:${species.id}:${coat.id}:talon_${tag}:${vs}`,
      vs,
      { x: -1 * vs, y: -4 * vs, z: -2 * vs },
      () => {
        const vol = new MicroVoxelVolume(3, 5, 5);
        const legCol = isOwl ? coat.secondary : 0xd6a632;
        vol.box(1, 1, 2, 1, 4, 2, legCol, MAT_MATTE);
        vol.box(0, 0, 1, 2, 0, 4, legCol, MAT_MATTE);
        return vol;
      }
    );

  const limbFLPivot = new THREE.Group();
  const limbFRPivot = new THREE.Group();
  limbFLPivot.position.set(1.8 * vs, -2.0 * vs, 0.6 * vs);
  limbFRPivot.position.set(-1.8 * vs, -2.0 * vs, 0.6 * vs);
  limbFLPivot.add(buildTalon('L'));
  limbFRPivot.add(buildTalon('R'));
  bodyPivot.add(limbFLPivot, limbFRPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    earLeftPivot: null,
    earRightPivot: null,
    tailPivot,
    limbFLPivot,
    limbFRPivot,
    limbBLPivot: null,
    limbBRPivot: null,
    wingLeftPivot,
    wingRightPivot,
    carriedGiftAnchor,
  };
}

function assembleTurtlePetRig(species, coat, vs) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 3.2 * vs, 0);
  root.add(bodyPivot);

  // Domed mossy rock shell + strapped mini apothecary herb-vial leather pouch!
  const shellAndPouch = buildCachedPartGroup(
    `pet:${species.id}:${coat.id}:torso:${vs}`,
    vs,
    { x: -8 * vs, y: -3 * vs, z: -9 * vs },
    () => {
      const vol = new MicroVoxelVolume(17, 13, 19);
      // Plastron (underbelly shell)
      vol.box(3, 1, 3, 13, 2, 15, 0xa89876, MAT_MATTE);
      // Domed stepped carapace
      vol.ellipsoid(8, 3.5, 9, 6.8, 5.2, 7.6, coat.primary, MAT_MATTE);
      // Carapace rim scutes
      vol.ellipsoid(8, 2.5, 9, 7.2, 1.4, 8.0, coat.accent, MAT_MATTE);
      // Lush moss tufts crowning the shell ridges
      for (let z = 4; z <= 14; z++) {
        for (let x = 4; x <= 12; x++) {
          if (((x * 3 + z * 5) % 4) !== 0) {
            for (let y = 10; y >= 5; y--) {
              if (vol.get(x, y, z) !== 0) {
                vol.set(x, Math.min(12, y + 1), z, coat.secondary, MAT_MATTE);
                break;
              }
            }
          }
        }
      }
      // Leather saddle strap + right/left mini potion vial pouches
      vol.box(1, 3, 8, 15, 8, 10, coat.collar, MAT_MATTE);
      // Left leather药袋 pouch with brass buckle
      vol.box(14, 3, 6, 16, 7, 11, coat.collar, MAT_MATTE);
      vol.set(16, 5, 8, 0xd8b44a, MAT_METAL);
      // Right mini rack with two corked glass herb vials (green restorative & cyan antidote)
      vol.box(0, 3, 6, 2, 6, 12, coat.collar, MAT_MATTE);
      vol.box(0, 6, 7, 1, 8, 8, 0x62d98b, MAT_EMISSIVE);
      vol.set(0, 9, 7, 0xb88954, MAT_MATTE);
      vol.box(0, 6, 10, 1, 8, 11, 0x5ccde8, MAT_EMISSIVE);
      vol.set(0, 9, 10, 0xb88954, MAT_MATTE);
      return vol;
    }
  );
  bodyPivot.add(shellAndPouch);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.2 * vs, 7.6 * vs);
  headPivot.add(
    buildCachedPartGroup(
      `pet:${species.id}:${coat.id}:head:${vs}`,
      vs,
      { x: -3 * vs, y: -2 * vs, z: -1 * vs },
      () => {
        const vol = new MicroVoxelVolume(7, 6, 8);
        vol.box(2, 1, 0, 4, 3, 3, coat.nose, MAT_MATTE);
        vol.ellipsoid(3, 2.6, 4.6, 2.4, 2.1, 2.8, coat.nose, MAT_MATTE);
        vol.set(1, 3, 6, coat.eye, MAT_MATTE);
        vol.set(5, 3, 6, coat.eye, MAT_MATTE);
        return vol;
      }
    )
  );
  const carriedGiftAnchor = new THREE.Group();
  carriedGiftAnchor.position.set(0, 0, 7.2 * vs);
  headPivot.add(carriedGiftAnchor);
  bodyPivot.add(headPivot);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.4 * vs, -7.8 * vs);
  tailPivot.add(
    buildCachedPartGroup(
      `pet:${species.id}:${coat.id}:tail:${vs}`,
      vs,
      { x: -1 * vs, y: -1 * vs, z: -4 * vs },
      () => {
        const vol = new MicroVoxelVolume(3, 3, 5);
        vol.box(1, 1, 1, 1, 2, 4, coat.nose, MAT_MATTE);
        vol.set(1, 1, 0, coat.dark, MAT_MATTE);
        return vol;
      }
    )
  );
  bodyPivot.add(tailPivot);

  const buildFlipperFoot = (tag) =>
    buildCachedPartGroup(
      `pet:${species.id}:${coat.id}:foot_${tag}:${vs}`,
      vs,
      { x: -2 * vs, y: -3 * vs, z: -2 * vs },
      () => {
        const vol = new MicroVoxelVolume(5, 4, 5);
        vol.box(1, 0, 1, 3, 3, 3, coat.nose, MAT_MATTE);
        vol.box(1, 0, 4, 3, 1, 4, coat.dark, MAT_MATTE);
        return vol;
      }
    );

  const limbFLPivot = new THREE.Group();
  const limbFRPivot = new THREE.Group();
  const limbBLPivot = new THREE.Group();
  const limbBRPivot = new THREE.Group();
  limbFLPivot.position.set(5.4 * vs, -0.4 * vs, 4.8 * vs);
  limbFRPivot.position.set(-5.4 * vs, -0.4 * vs, 4.8 * vs);
  limbBLPivot.position.set(5.2 * vs, -0.4 * vs, -4.8 * vs);
  limbBRPivot.position.set(-5.2 * vs, -0.4 * vs, -4.8 * vs);

  limbFLPivot.add(buildFlipperFoot('FL'));
  limbFRPivot.add(buildFlipperFoot('FR'));
  limbBLPivot.add(buildFlipperFoot('BL'));
  limbBRPivot.add(buildFlipperFoot('BR'));
  bodyPivot.add(limbFLPivot, limbFRPivot, limbBLPivot, limbBRPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    earLeftPivot: null,
    earRightPivot: null,
    tailPivot,
    limbFLPivot,
    limbFRPivot,
    limbBLPivot,
    limbBRPivot,
    wingLeftPivot: null,
    wingRightPivot: null,
    carriedGiftAnchor,
  };
}

function assembleWalkingShroomPetRig(species, coat, vs) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 3.6 * vs, 0);
  root.add(bodyPivot);

  // Plump cream mushroom stipe body with little stubby arms & gentle eyes
  const stipeTorso = buildCachedPartGroup(
    `pet:${species.id}:${coat.id}:torso:${vs}`,
    vs,
    { x: -6 * vs, y: -2 * vs, z: -6 * vs },
    () => {
      const vol = new MicroVoxelVolume(13, 10, 13);
      vol.cylinder(6, 6, 1, 8, 4.4, 3.5, coat.secondary, MAT_MATTE);
      // Ruffled spore ring collar around upper stipe
      vol.cylinder(6, 6, 6, 7, 4.6, 4.2, coat.nose, MAT_MATTE);
      // Cute dark bead eyes on front (+Z) of stipe
      vol.set(4, 5, 10, coat.eye, MAT_MATTE);
      vol.set(8, 5, 10, coat.eye, MAT_MATTE);
      // Stubby side mycelial arms
      vol.box(1, 3, 5, 2, 5, 7, coat.secondary, MAT_MATTE);
      vol.box(10, 3, 5, 11, 5, 7, coat.secondary, MAT_MATTE);
      return vol;
    }
  );
  bodyPivot.add(stipeTorso);

  // Mushroom cap mounted on headPivot so it can bob, tilt, and puff soothing spores!
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 6.2 * vs, 0);
  headPivot.add(
    buildCachedPartGroup(
      `pet:${species.id}:${coat.id}:cap:${vs}`,
      vs,
      { x: -9 * vs, y: -1 * vs, z: -9 * vs },
      () => {
        const vol = new MicroVoxelVolume(19, 10, 19);
        // Under-gill disc (soft emissive on azure_glow_dew_cap, cream matte otherwise)
        const gillFlag = coat.emissive ? MAT_EMISSIVE : MAT_MATTE;
        const gillCol = coat.emissive || coat.accent;
        vol.cylinder(9, 9, 1, 2, 7.6, 7.2, gillCol, gillFlag);
        // Domed stepped mushroom cap
        vol.ellipsoid(9, 2.5, 9, 8.4, 6.2, 8.4, coat.primary, MAT_MATTE);
        // Carve flat under-brim cleanly
        vol.box(0, 0, 0, 18, 0, 18, 0);
        // Natural cream/glow spots scattered on cap dome
        const spots = [
          [6, 6, 13],
          [12, 5, 12],
          [9, 8, 9],
          [5, 5, 6],
          [13, 6, 6],
          [14, 4, 10],
          [4, 4, 10],
        ];
        for (const [sx, sy, sz] of spots) {
          vol.box(sx, sy, sz, sx + 1, sy + 1, sz + 1, coat.accent, gillFlag);
        }
        return vol;
      }
    )
  );

  const carriedGiftAnchor = new THREE.Group();
  carriedGiftAnchor.position.set(0, -3.5 * vs, 4.8 * vs);
  headPivot.add(carriedGiftAnchor);
  bodyPivot.add(headPivot);

  const buildStubbyFoot = (tag) =>
    buildCachedPartGroup(
      `pet:${species.id}:${coat.id}:foot_${tag}:${vs}`,
      vs,
      { x: -2 * vs, y: -3 * vs, z: -2 * vs },
      () => {
        const vol = new MicroVoxelVolume(5, 4, 6);
        vol.box(1, 0, 1, 3, 3, 4, coat.secondary, MAT_MATTE);
        vol.box(1, 0, 2, 3, 0, 5, coat.nose, MAT_MATTE);
        return vol;
      }
    );

  const limbFLPivot = new THREE.Group();
  const limbFRPivot = new THREE.Group();
  limbFLPivot.position.set(2.4 * vs, -0.6 * vs, 0.4 * vs);
  limbFRPivot.position.set(-2.4 * vs, -0.6 * vs, 0.4 * vs);
  limbFLPivot.add(buildStubbyFoot('L'));
  limbFRPivot.add(buildStubbyFoot('R'));
  bodyPivot.add(limbFLPivot, limbFRPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    earLeftPivot: null,
    earRightPivot: null,
    tailPivot: null,
    limbFLPivot,
    limbFRPivot,
    limbBLPivot: null,
    limbBRPivot: null,
    wingLeftPivot: null,
    wingRightPivot: null,
    carriedGiftAnchor,
  };
}

export function buildMicroVoxelGiftProp(giftId = 'shiny_river_pebble', voxelSize = PET_GIFT_VOXEL_SIZE) {
  const spec = PET_GIFT_TYPES_CATALOG[giftId] || PET_GIFT_TYPES_CATALOG.shiny_river_pebble;
  const matFlag = spec.isMetal ? MAT_METAL : MAT_MATTE;
  return buildCachedPartGroup(
    `pet_gift:${spec.id}:${voxelSize}`,
    voxelSize,
    { x: -3 * voxelSize, y: -2 * voxelSize, z: -3 * voxelSize },
    () => {
      const vol = new MicroVoxelVolume(7, 5, 7);
      if (spec.id === 'rare_dew_herb') {
        vol.box(3, 1, 1, 3, 2, 6, spec.primaryHex, MAT_MATTE);
        vol.box(1, 2, 3, 2, 3, 4, spec.accentHex, MAT_MATTE);
        vol.box(4, 2, 4, 5, 3, 5, spec.accentHex, MAT_MATTE);
        vol.set(3, 3, 5, spec.emissiveHex, MAT_EMISSIVE);
      } else if (spec.id === 'lost_brass_key') {
        vol.box(2, 2, 0, 4, 2, 2, spec.primaryHex, matFlag);
        vol.set(3, 2, 1, 0);
        vol.box(3, 2, 3, 3, 2, 6, spec.accentHex, matFlag);
        vol.set(4, 2, 5, spec.primaryHex, matFlag);
        vol.set(4, 2, 6, spec.primaryHex, matFlag);
      } else if (spec.id === 'fresh_silver_trout') {
        vol.ellipsoid(3, 2, 3, 1.5, 1.3, 2.6, spec.primaryHex, MAT_MATTE);
        vol.ellipsoid(3, 1.5, 3, 1.2, 0.8, 2.2, spec.accentHex, MAT_MATTE);
        vol.box(3, 1, 0, 3, 3, 1, spec.primaryHex, MAT_MATTE);
      } else {
        vol.ellipsoid(3, 2, 3, 2.1, 1.5, 2.1, spec.primaryHex, matFlag);
        vol.set(3, 3, 4, spec.accentHex, matFlag);
      }
      return vol;
    }
  );
}

export function buildMicroVoxelPetBedProp(speciesId = 'pastoral_hound', voxelSize = PET_BED_VOXEL_SIZE) {
  const species = getPetSpeciesArchetype(speciesId) || PET_SPECIES_CATALOG[0];
  const isAvian = species.locomotionClass === 'avian_raptor' || species.locomotionClass === 'avian_owl';
  const isDamp =
    species.id === 'moss_box_turtle' ||
    species.id === 'harbor_otter' ||
    species.id === 'mini_walking_shroom';

  return buildCachedPartGroup(
    `pet_bed:${isAvian ? 'avian_perch' : isDamp ? 'moss_basin' : 'woven_basket'}:${voxelSize}`,
    voxelSize,
    { x: -11 * voxelSize, y: 0, z: -11 * voxelSize },
    () => {
      const vol = new MicroVoxelVolume(23, isAvian ? 18 : 7, 23);
      if (isAvian) {
        // Carved oak T-perch stand with brass water cup
        vol.cylinder(11, 11, 0, 2, 6.5, 5.8, 0x6b4b32, MAT_MATTE);
        vol.box(10, 2, 10, 12, 14, 12, 0x5c3e28, MAT_MATTE);
        vol.box(4, 14, 10, 18, 16, 12, 0x855f3e, MAT_MATTE);
        vol.box(17, 13, 13, 19, 15, 15, 0xc7a246, MAT_METAL);
      } else if (isDamp) {
        // Carved bluestone shallow mossy cushion basin
        vol.cylinder(11, 11, 0, 4, 9.8, 9.2, 0x606968, MAT_MATTE);
        vol.cylinder(11, 11, 2, 4, 7.6, 7.6, 0x56824c, MAT_MATTE);
        vol.cylinder(11, 11, 2, 3, 4.2, 4.2, 0x4b878c, MAT_MATTE);
      } else {
        // Warm woven wicker pet basket with wool blanket cushion & tiny food bowl
        vol.cylinder(10, 11, 0, 4, 8.8, 9.4, 0x8c6239, MAT_MATTE);
        vol.cylinder(10, 11, 1, 3, 7.0, 7.2, 0xd8c3a2, MAT_MATTE);
        // Front entry notch in basket rim
        vol.box(8, 2, 17, 12, 4, 21, 0);
        // Terracotta water/food bowl beside basket
        vol.cylinder(20, 16, 0, 2, 2.4, 2.6, 0x9c553b, MAT_MATTE);
        vol.set(20, 2, 16, 0x679db3, MAT_MATTE);
      }
      return vol;
    }
  );
}

export function buildPetCompanionMesh3D(speciesId, options = {}) {
  const species = getPetSpeciesArchetype(speciesId);
  if (!species) {
    throw new Error(`Unknown pet speciesId: ${speciesId}`);
  }
  const coat = species.resolveCoatVariant(options.coatId);
  const vs = (options.voxelSize || PET_VOXEL_SIZE) * species.bodyScale;

  let rig;
  if (species.locomotionClass === 'avian_raptor' || species.locomotionClass === 'avian_owl') {
    rig = assembleAvianPetRig(species, coat, vs);
  } else if (species.locomotionClass === 'chelonian_steady') {
    rig = assembleTurtlePetRig(species, coat, vs);
  } else if (species.locomotionClass === 'mycelium_biped') {
    rig = assembleWalkingShroomPetRig(species, coat, vs);
  } else {
    rig = assembleQuadrupedPetRig(species, coat, vs);
  }

  rig.root.name = `pet_${species.id}_${coat.id}`;
  rig.root.userData.petSpeciesId = species.id;
  rig.root.userData.coatVariantId = coat.id;
  rig.root.userData.isPureMicroVoxelPet = true;
  rig.root.userData.petRig = rig;
  return rig.root;
}

export function disposePetCompanionMesh3D(group) {
  if (!group) return;
  group.traverse((obj) => {
    if (obj.isMesh && obj.geometry && !obj.geometry.userData?.isSharedPetPrototype) {
      obj.geometry.dispose();
    }
  });
}

/* ============================================================================
 * 5. Hidden Non-Numeric Rapport & Full-Scene 3D Kinematic Pet Director
 * ========================================================================== */

/**
 * Private closure bond memory — strictly invisible to JSON serialization and UI getters
 * so zero numeric affection/affinity score can ever leak to any UI panel.
 */
const PRIVATE_HIDDEN_RAPPORT_VAULT = new WeakMap();

export const PET_RAPPORT_STAGE_IDS = Object.freeze({
  WARY_NEWCOMER: 'wary_newcomer',
  ATTENTIVE_COMPANION: 'attentive_companion',
  DEVOTED_PARTNER: 'devoted_partner',
  KINDRED_GUARDIAN: 'kindred_guardian',
});

const _PET_OPAQUE_MASK = new Uint8Array([0x5a, 0xc3, 0x91, 0x4e, 0x77, 0x2d, 0xb8, 0x65]);

function _encodeOpaquePetRapportToken(petInstanceId, rec) {
  const payload = JSON.stringify([
    String(petInstanceId || ''),
    Math.max(0, Number(rec?.moments ?? 1) | 0),
    Math.max(0, Number(rec?.giftWarmth ?? 0) | 0),
  ]);
  const rawBytes = new TextEncoder().encode(payload);
  const masked = new Uint8Array(rawBytes.length);
  for (let i = 0; i < rawBytes.length; i += 1) {
    masked[i] = rawBytes[i] ^ _PET_OPAQUE_MASK[i % _PET_OPAQUE_MASK.length] ^ ((i * 29) & 0xff);
  }
  const b64 = typeof Buffer !== 'undefined'
    ? Buffer.from(masked).toString('base64')
    : btoa(Array.from(masked, (b) => String.fromCharCode(b)).join(''));
  return `CINDERPET1.${b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')}`;
}

function _decodeOpaquePetRapportToken(token, expectedPetId = '') {
  if (typeof token !== 'string' || !token.startsWith('CINDERPET1.')) {
    return null;
  }
  try {
    const body = token.slice('CINDERPET1.'.length).replace(/-/g, '+').replace(/_/g, '/');
    const padded = body.padEnd(Math.ceil(body.length / 4) * 4, '=');
    const masked = typeof Buffer !== 'undefined'
      ? new Uint8Array(Buffer.from(padded, 'base64'))
      : Uint8Array.from(atob(padded), (c) => c.charCodeAt(0) & 0xff);
    const plain = new Uint8Array(masked.length);
    for (let i = 0; i < masked.length; i += 1) {
      plain[i] = masked[i] ^ _PET_OPAQUE_MASK[i % _PET_OPAQUE_MASK.length] ^ ((i * 29) & 0xff);
    }
    const parsed = JSON.parse(new TextDecoder().decode(plain));
    if (!Array.isArray(parsed)) return null;
    if (expectedPetId && parsed[0] && String(parsed[0]) !== String(expectedPetId)) {
      return null;
    }
    return {
      moments: Math.max(0, Number(parsed[1]) | 0),
      giftWarmth: Math.max(0, Number(parsed[2]) | 0),
    };
  } catch (_err) {
    return null;
  }
}

const QUALITATIVE_RAPPORT_TIERS = Object.freeze([
  Object.freeze({
    stageId: PET_RAPPORT_STAGE_IDS.WARY_NEWCOMER,
    minInternalMoments: 0,
    demeanorTagZh: '初识温顺',
    postureSummaryZh: '跟在主人身侧不远处轻步随行，偶尔抬头确认主人的方向。',
  }),
  Object.freeze({
    stageId: PET_RAPPORT_STAGE_IDS.ATTENTIVE_COMPANION,
    minInternalMoments: 3,
    demeanorTagZh: '熟稔亲近',
    postureSummaryZh: '听见呼唤便竖起耳朵小跑凑近，停步时会歪头贴近靴边。',
  }),
  Object.freeze({
    stageId: PET_RAPPORT_STAGE_IDS.DEVOTED_PARTNER,
    minInternalMoments: 7,
    demeanorTagZh: '默契相伴',
    postureSummaryZh: '摇着尾巴绕着小腿轻快转圈，常在草丛与岸边帮主人留意宝物。',
  }),
  Object.freeze({
    stageId: PET_RAPPORT_STAGE_IDS.KINDRED_GUARDIAN,
    minInternalMoments: 12,
    demeanorTagZh: '形影相依',
    postureSummaryZh: '安心翻出肚皮撒娇或轻蹭掌心，时常主动叼来亮晶晶的鹅卵石、药草与鲜鱼献给主人。',
  }),
]);

function resolveQualitativeRapportTier(petInternalToken) {
  const rec = PRIVATE_HIDDEN_RAPPORT_VAULT.get(petInternalToken) || { moments: 1 };
  let chosen = QUALITATIVE_RAPPORT_TIERS[0];
  for (const tier of QUALITATIVE_RAPPORT_TIERS) {
    if (rec.moments >= tier.minInternalMoments) {
      chosen = tier;
    }
  }
  return chosen;
}

function recordHiddenRapportMoment(petInternalToken, weight = 1) {
  const rec = PRIVATE_HIDDEN_RAPPORT_VAULT.get(petInternalToken) || { moments: 1, giftWarmth: 0 };
  rec.moments += Math.max(1, weight | 0);
  rec.giftWarmth += Math.max(1, weight | 0);
  PRIVATE_HIDDEN_RAPPORT_VAULT.set(petInternalToken, rec);
  return rec;
}

function resetRigNeutralPose(rig) {
  if (!rig) return;
  rig.bodyPivot.rotation.set(0, 0, 0);
  if (rig.headPivot) rig.headPivot.rotation.set(0, 0, 0);
  if (rig.earLeftPivot) rig.earLeftPivot.rotation.set(0, 0, 0);
  if (rig.earRightPivot) rig.earRightPivot.rotation.set(0, 0, 0);
  if (rig.tailPivot) rig.tailPivot.rotation.set(0, 0, 0);
  if (rig.limbFLPivot) rig.limbFLPivot.rotation.set(0, 0, 0);
  if (rig.limbFRPivot) rig.limbFRPivot.rotation.set(0, 0, 0);
  if (rig.limbBLPivot) rig.limbBLPivot.rotation.set(0, 0, 0);
  if (rig.limbBRPivot) rig.limbBRPivot.rotation.set(0, 0, 0);
  if (rig.wingLeftPivot) rig.wingLeftPivot.rotation.set(0, 0, 0);
  if (rig.wingRightPivot) rig.wingRightPivot.rotation.set(0, 0, 0);
}

export class PetCompanionDirector3D {
  constructor(options = {}) {
    this.sceneRoot = options.sceneRoot || new THREE.Group();
    this.sceneRoot.name = 'pet_companions_director_root';
    this.getTerrainHeight = typeof options.getTerrainHeight === 'function' ? options.getTerrainHeight : () => 0;
    this.getWaterSurfaceHeight =
      typeof options.getWaterSurfaceHeight === 'function' ? options.getWaterSurfaceHeight : () => null;

    this.canOccupy =
      typeof options.canOccupy === 'function'
        ? options.canOccupy
        : typeof options.isWalkable === 'function'
          ? options.isWalkable
          : null;
    this.walls = Array.isArray(options.walls) ? [...options.walls] : [];
    this.doorways = Array.isArray(options.doorways) ? [...options.doorways] : [];
    this.worldBounds = options.worldBounds || null;
    this.rejoinTriggerDistM = Math.max(
      6.0,
      Number(options.rejoinTriggerDistM ?? PET_SAFE_REJOIN_DISTANCE_BOUNDS_M.triggerDistM)
    );
    this.strictDuplicateTick = Boolean(options.strictDuplicateTick);
    this.lastFrameId = null;

    this.localAvoidance =
      options.localAvoidance instanceof LocalAvoidanceSolver
        ? options.localAvoidance
        : new LocalAvoidanceSolver({
            cellSizeM: 2.0,
            maxVerticalSeparationM: 1.20,
            constraintIterations: 3,
          });

    this._telemetry = {
      framesUpdated: 0,
      duplicateTicksSkipped: 0,
      safeRejoins: 0,
      singleFileSwitches: 0,
      directFootTeleports: 0,
    };

    this.wildEncounters = new Map();
    this.adoptedPets = new Map();
    this.leasedPremisesAssignments = new Map();
    this.activeFollowingPetIds = new Set();
    this._idSeq = 1;
  }

  getSimulationTelemetry() {
    return {
      ...this._telemetry,
      lastFrameId: this.lastFrameId,
      adoptedPetsCount: this.adoptedPets.size,
      localAvoidance: this.localAvoidance.getTelemetry(),
    };
  }

  resetSimulationTelemetry() {
    this._telemetry.framesUpdated = 0;
    this._telemetry.duplicateTicksSkipped = 0;
    this._telemetry.safeRejoins = 0;
    this._telemetry.singleFileSwitches = 0;
    this._telemetry.directFootTeleports = 0;
    this.lastFrameId = null;
    this.localAvoidance.resetTelemetry();
  }

  _nextId(prefix) {
    const id = `${prefix}_${this._idSeq}`;
    this._idSeq += 1;
    return id;
  }

  /* ------------------------------------------------------------------------
   * 5A. Gentle Wild Encounter & Crouch-Feeding / Petting Adoption Flow
   * ---------------------------------------------------------------------- */

  spawnWildEncounterPet(speciesId, worldPos = { x: 0, y: 0, z: 0 }, options = {}) {
    const species = getPetSpeciesArchetype(speciesId);
    if (!species) {
      throw new Error(`Unknown wild pet speciesId: ${speciesId}`);
    }
    const coat = species.resolveCoatVariant(options.coatId);
    const encounterId = options.encounterId || this._nextId('wild_pet');
    const meshGroup = buildPetCompanionMesh3D(species.id, { coatId: coat.id });
    const groundY = Number.isFinite(worldPos.y) ? worldPos.y : this.getTerrainHeight(worldPos.x || 0, worldPos.z || 0);
    meshGroup.position.set(worldPos.x || 0, groundY, worldPos.z || 0);
    meshGroup.rotation.y = Number.isFinite(options.yaw) ? options.yaw : 0;
    this.sceneRoot.add(meshGroup);

    const encounter = {
      encounterId,
      speciesId: species.id,
      coatId: coat.id,
      biomeTag: options.biomeTag || species.encounterBiomes[0] || 'village_outskirts',
      meshGroup,
      baseRestBodyY: meshGroup.userData.petRig.bodyPivot.position.y,
      behaviorState: PET_BEHAVIOR_STATES.WILD_WARY,
      animClock: 0,
      gentleStepsCompleted: 0,
      requiredSteps: species.requiredTrustSteps,
      fedFavoriteFood: false,
      lastCueZh: `${coat.nameZh}${species.nameZh}正竖着耳朵谨慎打量四周，蹲下投喂它喜欢的食物或许能让它放下戒心。`,
    };
    this.wildEncounters.set(encounterId, encounter);
    return encounter;
  }

  crouchAndOfferFood(encounterId, foodItemId, options = {}) {
    const enc = this.wildEncounters.get(encounterId);
    if (!enc) return { ok: false, reasonZh: '未找到该野外小动物。' };
    const species = getPetSpeciesArchetype(enc.speciesId);
    const food = PET_FOOD_ITEMS_CATALOG[foodItemId];
    const isCrouching = options.isPlayerCrouching !== false;
    if (isCrouching && options.actorController) {
      dispatchActorActionTransition(options.actorController, 'feeding_pet_crouch', {
        durationSec: 0.35,
      });
    }

    if (!isCrouching) {
      enc.behaviorState = PET_BEHAVIOR_STATES.WILD_WARY;
      enc.lastCueZh = `${species.nameZh}见你站立逼近，轻退半步缩起脖子，试着先蹲下身再递出食物吧。`;
      return {
        ok: false,
        adopted: false,
        behaviorState: enc.behaviorState,
        cueZh: enc.lastCueZh,
      };
    }

    const isPreferred = species.preferredFoods.includes(foodItemId);
    const foodName = food ? food.nameZh : '食物';
    if (!isPreferred) {
      enc.behaviorState = PET_BEHAVIOR_STATES.WILD_APPROACHING;
      enc.lastCueZh = `${species.nameZh}凑近嗅了嗅${foodName}，歪着脑袋似乎更馋${species.preferredFoods
        .map((fid) => PET_FOOD_ITEMS_CATALOG[fid]?.nameZh || fid)
        .join('或')}。`;
      return {
        ok: true,
        acceptedFood: false,
        adopted: false,
        behaviorState: enc.behaviorState,
        cueZh: enc.lastCueZh,
      };
    }

    enc.fedFavoriteFood = true;
    enc.gentleStepsCompleted += 1;
    enc.behaviorState = PET_BEHAVIOR_STATES.WILD_EATING;

    if (enc.gentleStepsCompleted >= enc.requiredSteps) {
      return this._completeGentleAdoption(enc, options.nicknameZh);
    }

    enc.lastCueZh = `${species.nameZh}小步凑到掌心前安静吃下了${foodName}，尾巴轻轻摆动，再温柔抚摸或再喂一次就能建立信任。`;
    return {
      ok: true,
      acceptedFood: true,
      adopted: false,
      behaviorState: enc.behaviorState,
      cueZh: enc.lastCueZh,
    };
  }

  gentlyStrokeWildPet(encounterId, options = {}) {
    const enc = this.wildEncounters.get(encounterId);
    if (!enc) return { ok: false, reasonZh: '未找到该野外小动物。' };
    const species = getPetSpeciesArchetype(enc.speciesId);
    const isCrouching = options.isPlayerCrouching !== false;
    if (isCrouching && options.actorController) {
      dispatchActorActionTransition(options.actorController, 'feeding_pet_crouch', {
        durationSec: 0.35,
      });
    }

    if (!isCrouching || !enc.fedFavoriteFood) {
      enc.lastCueZh = `${species.nameZh}还有些害羞，先蹲下投喂它爱吃的食物再伸手抚摸吧。`;
      return {
        ok: false,
        adopted: false,
        behaviorState: enc.behaviorState,
        cueZh: enc.lastCueZh,
      };
    }

    enc.gentleStepsCompleted += 1;
    if (enc.gentleStepsCompleted >= enc.requiredSteps) {
      return this._completeGentleAdoption(enc, options.nicknameZh);
    }

    enc.lastCueZh = `${species.nameZh}眯起眼睛轻蹭你的手指，已经十分放松了。`;
    return {
      ok: true,
      adopted: false,
      behaviorState: enc.behaviorState,
      cueZh: enc.lastCueZh,
    };
  }

  _completeGentleAdoption(enc, customNicknameZh) {
    this.wildEncounters.delete(enc.encounterId);
    const species = getPetSpeciesArchetype(enc.speciesId);
    const pos = enc.meshGroup.position.clone();
    const rotY = enc.meshGroup.rotation.y;
    this.sceneRoot.remove(enc.meshGroup);

    const pet = this.adoptCompanionDirect(enc.speciesId, {
      coatId: enc.coatId,
      nicknameZh: customNicknameZh || species.nameZh,
      position: { x: pos.x, y: pos.y, z: pos.z },
      yaw: rotY,
      existingMeshGroup: enc.meshGroup,
      initialRapportMoments: 3,
    });

    return {
      ok: true,
      acceptedFood: true,
      adopted: true,
      petInstanceId: pet.petInstanceId,
      cueZh: `${pet.nicknameZh}竖起耳朵亲昵地绕着你的脚边转了一圈，决定作为随行伙伴与你同行。`,
    };
  }

  adoptCompanionDirect(speciesId, options = {}) {
    const species = getPetSpeciesArchetype(speciesId);
    if (!species) {
      throw new Error(`Unknown pet speciesId: ${speciesId}`);
    }
    const coat = species.resolveCoatVariant(options.coatId);
    const petInstanceId = options.petInstanceId || this._nextId('pet');
    const meshGroup = options.existingMeshGroup || buildPetCompanionMesh3D(species.id, { coatId: coat.id });
    const startPos = options.position || { x: 0, y: 0, z: 0 };
    meshGroup.position.set(startPos.x || 0, startPos.y || 0, startPos.z || 0);
    meshGroup.rotation.y = Number.isFinite(options.yaw) ? options.yaw : 0;
    this.sceneRoot.add(meshGroup);

    const rapportToken = Object.freeze({ petInstanceId });
    PRIVATE_HIDDEN_RAPPORT_VAULT.set(rapportToken, {
      moments: Math.max(1, options.initialRapportMoments ?? 2),
      giftWarmth: 1,
    });

    const initialState = species.shoulderPerchCapable
      ? (options.perchOnShoulder ? PET_BEHAVIOR_STATES.PERCH_SHOULDER : PET_BEHAVIOR_STATES.LOW_ALTITUDE_CIRCLE)
      : PET_BEHAVIOR_STATES.TROT_FOLLOW;

    const record = {
      petInstanceId,
      speciesId: species.id,
      coatId: coat.id,
      nicknameZh: options.nicknameZh || species.nameZh,
      meshGroup,
      baseRestBodyY: meshGroup.userData.petRig.bodyPivot.position.y,
      rapportToken,
      behaviorState: initialState,
      activeBondCueZh: '耳朵微竖，轻快跟在主人身侧。',
      carriedGiftId: null,
      carriedGiftMesh: null,
      leasedPremisesId: null,
      leasedPremisesBedPos: null,
      leasedPremisesBedGroup: null,
      sailingShipAssignment: null,
      stationaryIdleTimer: 0,
      animClock: 0,
      orbitAngle: 0,
      formationMode: PET_FORMATION_MODES.FLANK,
      lastFormationTarget: null,
      lastSafeRejoin: null,
      _stuckTimerSec: 0,
      lastFieldDiscovery: null,
    };

    this.adoptedPets.set(petInstanceId, record);
    this.activeFollowingPetIds.add(petInstanceId);
    return record;
  }

  /* ------------------------------------------------------------------------
   * 5B. Leased Cabin / Shop Guarding & Sailing Ship Bow Placement
   * ---------------------------------------------------------------------- */

  assignPetToLeasedPremises(petInstanceId, premisesId, petBedPos = { x: 0, y: 0, z: 0 }, options = {}) {
    const pet = this.adoptedPets.get(petInstanceId);
    if (!pet) {
      throw new Error(`Pet instance not found: ${petInstanceId}`);
    }
    if (!premisesId) {
      throw new Error('premisesId is required for assignPetToLeasedPremises');
    }

    if (pet.leasedPremisesBedGroup) {
      this.sceneRoot.remove(pet.leasedPremisesBedGroup);
    }

    const bedGroup = buildMicroVoxelPetBedProp(pet.speciesId, PET_BED_VOXEL_SIZE);
    const bx = Number(petBedPos.x) || 0;
    const bz = Number(petBedPos.z) || 0;
    const by = Number.isFinite(petBedPos.y) ? petBedPos.y : this.getTerrainHeight(bx, bz);
    bedGroup.position.set(bx, by, bz);
    bedGroup.name = `leased_pet_bed_${premisesId}_${pet.petInstanceId}`;
    this.sceneRoot.add(bedGroup);

    const species = getPetSpeciesArchetype(pet.speciesId);
    const isAvian = species.locomotionClass === 'avian_raptor' || species.locomotionClass === 'avian_owl';
    const perchYOffset = isAvian ? 15.5 * PET_BED_VOXEL_SIZE : 2.2 * PET_BED_VOXEL_SIZE;

    pet.leasedPremisesId = premisesId;
    pet.leasedPremisesBedPos = { x: bx, y: by, z: bz };
    pet.leasedPremisesBedGroup = bedGroup;
    pet.sailingShipAssignment = null;
    pet.behaviorState = PET_BEHAVIOR_STATES.LEASED_PREMISES_GUARD;
    pet.meshGroup.position.set(bx, by + perchYOffset, bz);
    pet.meshGroup.rotation.y = Number.isFinite(options.facingYaw) ? options.facingYaw : 0;
    this.activeFollowingPetIds.delete(petInstanceId);

    const premisesEffect = this._computePremisesBenefit(pet, premisesId, options.premisesKind || 'shop_and_cabin');
    this.leasedPremisesAssignments.set(petInstanceId, premisesEffect);
    pet.activeBondCueZh = premisesEffect.liveBehaviorDescZh;
    recordHiddenRapportMoment(pet.rapportToken, 1);
    return premisesEffect;
  }

  recallPetFromLeasedPremises(petInstanceId) {
    const pet = this.adoptedPets.get(petInstanceId);
    if (!pet) return false;
    if (pet.leasedPremisesBedGroup) {
      this.sceneRoot.remove(pet.leasedPremisesBedGroup);
      pet.leasedPremisesBedGroup = null;
    }
    pet.leasedPremisesId = null;
    pet.leasedPremisesBedPos = null;
    this.leasedPremisesAssignments.delete(petInstanceId);
    pet.behaviorState = PET_BEHAVIOR_STATES.BOND_ORBIT_TAIL_WAG;
    pet.activeBondCueZh = '见主人回来接它，欢快地竖起耳朵绕着脚边摇尾转圈。';
    this.activeFollowingPetIds.add(petInstanceId);
    recordHiddenRapportMoment(pet.rapportToken, 2);
    return true;
  }

  _computePremisesBenefit(pet, premisesId, premisesKind) {
    const species = getPetSpeciesArchetype(pet.speciesId);
    return {
      petInstanceId: pet.petInstanceId,
      speciesId: pet.speciesId,
      nicknameZh: pet.nicknameZh,
      premisesId,
      premisesKind,
      roleNameZh: species.homesteadRoleNameZh,
      liveBehaviorDescZh: species.homesteadRoleDescZh,
      granaryRodentLossPrevented: pet.speciesId === 'tabby_housecat' || pet.speciesId === 'tawny_owl',
      customerBrowseDwellBoost: pet.speciesId === 'tabby_housecat' || pet.speciesId === 'masked_ferret',
      nightBurglaryAlertActive: pet.speciesId === 'pastoral_hound' || pet.speciesId === 'hunting_falcon',
      freshFishKitchenSupply: pet.speciesId === 'harbor_otter',
      restingStaminaComfortAura:
        pet.speciesId === 'mini_walking_shroom' || pet.speciesId === 'moss_box_turtle',
    };
  }

  _resolveTargetAdoptedPets(petInstanceId = '*') {
    if (!petInstanceId || petInstanceId === '*') {
      return Array.from(this.adoptedPets.values()).filter((p) => !p.leasedPremisesId);
    }
    const single = this.adoptedPets.get(petInstanceId);
    return single ? [single] : [];
  }

  placePetOnSailingShipBow(petInstanceId = '*', shipState = {}) {
    const targets = this._resolveTargetAdoptedPets(petInstanceId);
    if (targets.length === 0) return false;

    const headingYaw = Number.isFinite(Number(shipState.headingYaw)) ? Number(shipState.headingYaw) : 0;
    const fwdX = Math.sin(headingYaw);
    const fwdZ = Math.cos(headingYaw);
    const rightX = Math.cos(headingYaw);
    const rightZ = -Math.sin(headingYaw);
    const forwardBowDist = Math.max(2.6, Number(shipState.bowForwardOffsetM ?? 3.8));
    const baseShipX = Number(shipState.x ?? 0);
    const baseShipZ = Number(shipState.z ?? 0);
    const baseDeckY = Number(shipState.bowY ?? shipState.deckY ?? (Number(shipState.y ?? 3.8) + 1.35));

    for (let idx = 0; idx < targets.length; idx++) {
      const pet = targets[idx];
      const lateralSpread = idx === 0 ? 0.0 : (idx % 2 === 1 ? 1 : -1) * Math.ceil(idx / 2) * 1.15;
      const bowX = Number.isFinite(Number(shipState.bowX))
        ? Number(shipState.bowX) + rightX * lateralSpread
        : baseShipX + fwdX * forwardBowDist + rightX * lateralSpread;
      const bowZ = Number.isFinite(Number(shipState.bowZ))
        ? Number(shipState.bowZ) + rightZ * lateralSpread
        : baseShipZ + fwdZ * forwardBowDist + rightZ * lateralSpread;
      const bowY = baseDeckY;

      pet.indoorVenueState = null;
      pet.sailingShipAssignment = {
        bowX,
        bowY,
        bowZ,
        headingYaw,
        bowForwardOffsetM: forwardBowDist,
        lateralSpread,
      };
      pet.behaviorState = PET_BEHAVIOR_STATES.SHIP_BOW_LOOKOUT;
      pet.meshGroup.position.set(bowX, bowY, bowZ);
      pet.meshGroup.rotation.y = headingYaw;
      pet.meshGroup.updateMatrixWorld(true);
      pet.activeBondCueZh = `${pet.nicknameZh}轻快跃上帆船船首，迎着咸爽海风竖耳远眺盘旋海鸥与远洋鲸影。`;
      recordHiddenRapportMoment(pet.rapportToken, 1);
    }
    return true;
  }

  disembarkPetFromShip(petInstanceId = '*', ashoreSpec = {}) {
    const targets = this._resolveTargetAdoptedPets(petInstanceId);
    if (targets.length === 0) return false;
    const hasAshoreAnchor =
      ashoreSpec && Number.isFinite(Number(ashoreSpec.x)) && Number.isFinite(Number(ashoreSpec.z));
    const formation = hasAshoreAnchor
      ? solveCompanionEntourageFormation3D({
          leaderPos: ashoreSpec,
          leaderYaw: Number(ashoreSpec.yaw ?? 0),
          getGroundHeight: this.getTerrainHeight,
          packDonkey: ashoreSpec.hasPackDonkey !== false,
          pets: targets.map((p) => ({ id: p.petInstanceId, speciesId: p.speciesId })),
        })
      : null;

    for (const pet of targets) {
      pet.sailingShipAssignment = null;
      pet.behaviorState = PET_BEHAVIOR_STATES.TROT_FOLLOW;
      const slot = formation?.petTargetsById?.[pet.petInstanceId];
      if (slot) {
        pet.meshGroup.position.set(slot.x, slot.y, slot.z);
        pet.meshGroup.rotation.y = slot.yaw;
        pet.meshGroup.updateMatrixWorld(true);
      }
      pet.activeBondCueZh = `${pet.nicknameZh}随主人轻巧跳上码头石阶，摇着尾巴回到右侧伴行位置。`;
    }
    return true;
  }

  enterIndoorVenueScene(petInstanceId = '*', venueSpec = {}) {
    const targets = this._resolveTargetAdoptedPets(petInstanceId);
    if (targets.length === 0) return { ok: false, petCount: 0 };

    const venueKind = String(venueSpec.venueKind || 'grand_banquet_hall');
    const venueId = String(venueSpec.venueId || 'venue_grand_banquet_01');
    const seatPos = venueSpec.tablePos || venueSpec.interiorPos || { x: 0, y: 0, z: 0 };
    const seatYaw = Number(venueSpec.facingYaw ?? 0);
    const rightX = Math.cos(seatYaw);
    const rightZ = -Math.sin(seatYaw);
    const fwdX = Math.sin(seatYaw);
    const fwdZ = Math.cos(seatYaw);

    const settledPets = [];
    for (let idx = 0; idx < targets.length; idx++) {
      const pet = targets[idx];
      const species = getPetSpeciesArchetype(pet.speciesId);
      const isAvian = species.shoulderPerchCapable;
      const lateralM = 1.24 + idx * 1.18;
      const forwardM = 0.36;
      const tx = (Number(seatPos.x) || 0) + rightX * lateralM + fwdX * forwardM;
      const tz = (Number(seatPos.z) || 0) + rightZ * lateralM + fwdZ * forwardM;
      const baseFloorY = Number.isFinite(Number(seatPos.y))
        ? Number(seatPos.y)
        : this.getTerrainHeight(tx, tz);
      const ty = isAvian ? baseFloorY + 1.85 : baseFloorY;

      pet.sailingShipAssignment = null;
      pet.indoorVenueState = {
        venueId,
        venueKind,
        anchorPos: { x: tx, y: ty, z: tz },
        facingYaw: seatYaw,
        isCushionNap: venueKind === 'leased_cottage' || venueKind === 'leased_shop',
      };
      pet.behaviorState = pet.indoorVenueState.isCushionNap
        ? PET_BEHAVIOR_STATES.INDOOR_CUSHION_NAP
        : PET_BEHAVIOR_STATES.INDOOR_TABLE_SIDE_REST;
      pet.meshGroup.position.set(tx, ty, tz);
      pet.meshGroup.rotation.y = seatYaw;
      pet.meshGroup.updateMatrixWorld(true);
      pet.activeBondCueZh = pet.indoorVenueState.isCushionNap
        ? `${pet.nicknameZh}熟门熟路地蜷进屋内软垫窝里，发出均匀安稳的呼吸声。`
        : `${pet.nicknameZh}乖巧跟进室内，在餐桌侧旁安静趴卧，偶尔竖耳望向桌上的热菜香气。`;
      settledPets.push({
        petInstanceId: pet.petInstanceId,
        speciesId: pet.speciesId,
        behaviorState: pet.behaviorState,
        position: { x: tx, y: ty, z: tz },
      });
    }

    return {
      ok: true,
      venueId,
      venueKind,
      petCount: settledPets.length,
      settledPets,
    };
  }

  exitIndoorVenueScene(petInstanceId = '*', exteriorSpec = {}) {
    const targets = this._resolveTargetAdoptedPets(petInstanceId);
    if (targets.length === 0) return { ok: false, petCount: 0 };

    const hasExterior =
      exteriorSpec && Number.isFinite(Number(exteriorSpec.x)) && Number.isFinite(Number(exteriorSpec.z));
    const formation = hasExterior
      ? solveCompanionEntourageFormation3D({
          leaderPos: exteriorSpec,
          leaderYaw: Number(exteriorSpec.yaw ?? 0),
          getGroundHeight: this.getTerrainHeight,
          packDonkey: exteriorSpec.hasPackDonkey !== false,
          pets: targets.map((p) => ({ id: p.petInstanceId, speciesId: p.speciesId })),
        })
      : null;

    for (const pet of targets) {
      pet.indoorVenueState = null;
      const species = getPetSpeciesArchetype(pet.speciesId);
      pet.behaviorState = species.shoulderPerchCapable
        ? PET_BEHAVIOR_STATES.LOW_ALTITUDE_CIRCLE
        : PET_BEHAVIOR_STATES.TROT_FOLLOW;
      const slot = formation?.petTargetsById?.[pet.petInstanceId];
      if (slot) {
        pet.meshGroup.position.set(slot.x, slot.y, slot.z);
        pet.meshGroup.rotation.y = slot.yaw;
        pet.meshGroup.updateMatrixWorld(true);
      }
      pet.activeBondCueZh = `${pet.nicknameZh}精神抖擞地随主人步出大门，轻快小跑回到编队右翼。`;
    }
    return { ok: true, petCount: targets.length };
  }

  setAvianFlightMode(petInstanceId, mode = 'perch_shoulder') {
    const pet = this.adoptedPets.get(petInstanceId);
    if (!pet) return false;
    const species = getPetSpeciesArchetype(pet.speciesId);
    if (!species.shoulderPerchCapable) return false;
    pet.behaviorState =
      mode === 'low_altitude_circle'
        ? PET_BEHAVIOR_STATES.LOW_ALTITUDE_CIRCLE
        : PET_BEHAVIOR_STATES.PERCH_SHOULDER;
    return true;
  }

  /* ------------------------------------------------------------------------
   * 5C. Non-Numeric Interaction, Gift Offering & Field Utility Skills
   * ---------------------------------------------------------------------- */

  interactAffectionatelyWithAdoptedPet(petInstanceId, action = 'stroke_chin', options = {}) {
    return this.interactWithAdoptedPet(petInstanceId, action, options);
  }

  interactWithAdoptedPet(petInstanceId, action = 'stroke_chin', options = {}) {
    const pet = this.adoptedPets.get(petInstanceId);
    if (!pet) return null;
    const species = getPetSpeciesArchetype(pet.speciesId);
    if (options && options.actorController) {
      dispatchActorActionTransition(options.actorController, 'feeding_pet_crouch', {
        durationSec: 0.35,
      });
    }
    const foodId = options?.foodItemId ? String(options.foodItemId) : null;
    const isFavoriteFood = Boolean(foodId && species.preferredFoods.includes(foodId));
    const weight = isFavoriteFood ? 4 : (action === 'hand_feed_treat' || foodId ? 2 : 1);
    const rapportRec = recordHiddenRapportMoment(pet.rapportToken, weight);
    const tier = resolveQualitativeRapportTier(pet.rapportToken);

    if (pet.carriedGiftId) {
      const collectedId = pet.carriedGiftId;
      const giftSpec = PET_GIFT_TYPES_CATALOG[collectedId];
      this._clearCarriedGift(pet);
      pet.behaviorState = PET_BEHAVIOR_STATES.BOND_ORBIT_TAIL_WAG;
      pet.activeBondCueZh = `${pet.nicknameZh}把叼来的${giftSpec.nameZh}轻轻放在你掌心，开心地竖起耳朵摇尾巴。`;
      return {
        receivedGiftId: collectedId,
        receivedGiftNameZh: giftSpec.nameZh,
        demeanorTagZh: tier.demeanorTagZh,
        cueZh: pet.activeBondCueZh,
      };
    }

    if (rapportRec.moments >= 8 && action === 'stroke_chin' && !species.shoulderPerchCapable) {
      pet.behaviorState = PET_BEHAVIOR_STATES.BOND_BELLY_ROLL;
      pet.activeBondCueZh = `${pet.nicknameZh}完全放松地翻出软乎乎的肚皮轻轻晃爪撒娇。`;
    } else if (rapportRec.giftWarmth >= 3) {
      rapportRec.giftWarmth = 0;
      const pickedGift = species.giftPool[rapportRec.moments % species.giftPool.length];
      this._attachCarriedGift(pet, pickedGift);
      const giftSpec = PET_GIFT_TYPES_CATALOG[pickedGift];
      pet.behaviorState = PET_BEHAVIOR_STATES.BOND_PRESENT_GIFT;
      pet.activeBondCueZh = `${pet.nicknameZh}小跑一圈回来，嘴里小心叼着${giftSpec.nameZh}仰头望向你。`;
    } else {
      pet.behaviorState = species.shoulderPerchCapable
        ? PET_BEHAVIOR_STATES.PERCH_SHOULDER
        : PET_BEHAVIOR_STATES.BOND_ORBIT_TAIL_WAG;
      pet.activeBondCueZh = species.shoulderPerchCapable
        ? `${pet.nicknameZh}停在你肩头温顺地轻蹭脸颊并梳理飞羽。`
        : `${pet.nicknameZh}竖起耳朵摇着尾巴绕着你的小腿轻快转圈。`;
    }

    return {
      receivedGiftId: null,
      rapportStageId: tier.stageId,
      demeanorTagZh: tier.demeanorTagZh,
      cueZh: pet.activeBondCueZh,
    };
  }

  /**
   * Canonical WP-05-07 pet bonding entry point:
   * Dispatches 'feeding_pet_crouch' ('crouch_pet_and_feed_animal') on the actor controller,
   * advances implicit qualitative rapport stage, and evaluates newly unlocked field/combat assistance.
   */
  feedOrPetAdoptedCompanion(petInstanceId, options = {}) {
    const pet = this.adoptedPets.get(petInstanceId);
    if (!pet) {
      return { ok: false, errorCode: 'PET_NOT_FOUND' };
    }
    const species = getPetSpeciesArchetype(pet.speciesId);
    const beforeTier = resolveQualitativeRapportTier(pet.rapportToken);

    let actionDispatchResult = null;
    if (options.actorController) {
      actionDispatchResult = dispatchActorActionTransition(
        options.actorController,
        options.actionId || 'feeding_pet_crouch',
        { durationSec: options.durationSec ?? 0.35 }
      );
      if (!actionDispatchResult.ok) {
        return {
          ok: false,
          errorCode: actionDispatchResult.errorCode || 'ACTION_DISPATCH_FAILED',
          actionDispatchResult,
        };
      }
    }

    const foodItemId = options.foodItemId ? String(options.foodItemId) : null;
    const interactionType = foodItemId ? 'hand_feed_treat' : (options.interactionType || 'stroke_chin');
    const interactionOutcome = this.interactWithAdoptedPet(petInstanceId, interactionType, {
      ...options,
      actorController: null, // already dispatched and validated above
    });
    const afterTier = resolveQualitativeRapportTier(pet.rapportToken);
    const fieldSupport = this.evaluatePetExplorationAndCombatSupport(petInstanceId, options.worldContext || {});

    return Object.freeze({
      ok: true,
      petInstanceId: pet.petInstanceId,
      speciesId: species.id,
      previousRapportStageId: beforeTier.stageId,
      currentRapportStageId: afterTier.stageId,
      rapportStageAdvanced: beforeTier.stageId !== afterTier.stageId,
      demeanorTagZh: afterTier.demeanorTagZh,
      preferredFoodAccepted: Boolean(foodItemId && species.preferredFoods.includes(foodItemId)),
      receivedGiftId: interactionOutcome?.receivedGiftId || null,
      actionDispatchResult,
      fieldSupport,
      cueZh: interactionOutcome?.cueZh || pet.activeBondCueZh,
    });
  }

  /**
   * Evaluates concrete, verifiable exploration & combat assistance behaviors unlocked
   * by the companion pet's current qualitative rapport stage (zero numeric fields).
   */
  evaluatePetExplorationAndCombatSupport(petInstanceId, worldContext = {}) {
    const pet = this.adoptedPets.get(petInstanceId);
    if (!pet) return null;
    const species = getPetSpeciesArchetype(pet.speciesId);
    const tier = resolveQualitativeRapportTier(pet.rapportToken);
    const stageId = tier.stageId;

    const speciesResourceTargetMap = {
      pastoral_hound: 'buried_truffle_and_supply_chest',
      tabby_housecat: 'granary_pest_and_stealth_critter',
      woodland_red_fox: 'rare_forest_dew_herb_cluster',
      hunting_falcon: worldContext.isAtSea ? 'submerged_reef_and_shoal' : 'ridge_vantage_and_game_trail',
      tawny_owl: 'labyrinth_tripwire_and_hidden_switch',
      moss_box_turtle: 'streamside_apothecary_moss_node',
      masked_ferret: 'narrow_rock_crevice_key_cache',
      harbor_otter: 'deep_water_silver_trout_school',
      mini_walking_shroom: 'damp_cavern_luminescent_spore_patch',
    };

    const speciesCombatAssistMap = {
      pastoral_hound: 'night_sentry_bark_and_flank_harass',
      tabby_housecat: 'silent_low_crouch_stealth_sync',
      woodland_red_fox: 'rear_brush_feint_distraction',
      hunting_falcon: 'high_altitude_ambush_spotter_screech',
      tawny_owl: 'dark_corridor_stalker_reveal_hoot',
      moss_box_turtle: 'emergency_herb_vial_side_delivery',
      masked_ferret: 'skirmish_dropped_pouch_snatch',
      harbor_otter: 'waterside_ footing_splash_diversion',
      mini_walking_shroom: 'soothing_spore_stamina_recovery_pulse',
    };

    const isAttentiveOrHigher =
      stageId === PET_RAPPORT_STAGE_IDS.ATTENTIVE_COMPANION ||
      stageId === PET_RAPPORT_STAGE_IDS.DEVOTED_PARTNER ||
      stageId === PET_RAPPORT_STAGE_IDS.KINDRED_GUARDIAN;
    const isDevotedOrHigher =
      stageId === PET_RAPPORT_STAGE_IDS.DEVOTED_PARTNER ||
      stageId === PET_RAPPORT_STAGE_IDS.KINDRED_GUARDIAN;
    const isKindred = stageId === PET_RAPPORT_STAGE_IDS.KINDRED_GUARDIAN;

    let supportMode = 'basic_cautious_follow';
    let behaviorCueZh = `${pet.nicknameZh}安静跟在身侧熟悉步调，尚未主动离开脚边外出探查。`;
    if (isKindred) {
      supportMode = 'kindred_guardian_full_scout_and_fetch';
      behaviorCueZh = `${pet.nicknameZh}与你心意相通，不仅主动嗅探标出周边采集点与伏兵动向，还会衔回珍稀小礼。`;
    } else if (isDevotedOrHigher) {
      supportMode = 'tactical_ambush_alert_and_combat_assist';
      behaviorCueZh = `${pet.nicknameZh}敏锐留意四周风吹草动，在探索中标出采集目标并在遇袭时主动预警策应。`;
    } else if (isAttentiveOrHigher) {
      supportMode = 'proactive_resource_node_highlight';
      behaviorCueZh = `${pet.nicknameZh}开始主动替你嗅探与指引附近的自然采集点。`;
    }

    return Object.freeze({
      petInstanceId: pet.petInstanceId,
      speciesId: species.id,
      rapportStageId: stageId,
      demeanorTagZh: tier.demeanorTagZh,
      supportMode,
      proactiveResourceHighlight: isAttentiveOrHigher,
      highlightedResourceKind: isAttentiveOrHigher
        ? (speciesResourceTargetMap[species.id] || 'nearby_natural_curio')
        : null,
      ambushEarlyWarning: isDevotedOrHigher,
      combatFlankAssistance: isDevotedOrHigher,
      combatAssistActionId: isDevotedOrHigher
        ? (speciesCombatAssistMap[species.id] || 'companion_alert_posture')
        : null,
      spontaneousGiftRetrieval: isKindred,
      behaviorCueZh,
    });
  }

  _attachCarriedGift(pet, giftId) {
    this._clearCarriedGift(pet);
    const rig = pet.meshGroup.userData.petRig;
    if (!rig?.carriedGiftAnchor) return;
    const giftMesh = buildMicroVoxelGiftProp(giftId, PET_GIFT_VOXEL_SIZE);
    rig.carriedGiftAnchor.add(giftMesh);
    pet.carriedGiftId = giftId;
    pet.carriedGiftMesh = giftMesh;
  }

  _clearCarriedGift(pet) {
    if (pet.carriedGiftMesh && pet.carriedGiftMesh.parent) {
      pet.carriedGiftMesh.parent.remove(pet.carriedGiftMesh);
    }
    pet.carriedGiftId = null;
    pet.carriedGiftMesh = null;
  }

  triggerSpeciesFieldBehavior(petInstanceId, worldContext = {}) {
    const pet = this.adoptedPets.get(petInstanceId);
    if (!pet) return null;
    const species = getPetSpeciesArchetype(pet.speciesId);
    recordHiddenRapportMoment(pet.rapportToken, 1);

    let outcome = null;
    switch (species.id) {
      case 'pastoral_hound':
        pet.behaviorState = PET_BEHAVIOR_STATES.STOP_HEAD_TILT_SNIFF;
        outcome = worldContext.isNightCamp
          ? {
              skillId: species.fieldSkillId,
              effectType: 'night_camp_sentry_alert',
              cueZh: `${pet.nicknameZh}面向夜色林线竖耳低吠示警，成功识破营火外围的潜行窥探。`,
            }
          : {
              skillId: species.fieldSkillId,
              effectType: 'sniff_buried_truffle_or_chest',
              discoveredItemId: 'truffle_clod',
              cueZh: `${pet.nicknameZh}压低鼻吻沿草根嗅探数步，前爪轻刨泥土标出了一处地下松露与木箱埋藏点。`,
            };
        break;
      case 'tabby_housecat':
        outcome = {
          skillId: species.fieldSkillId,
          effectType: 'granary_mouse_pounce_and_purr',
          rodentLossRate: 0,
          cueZh: `${pet.nicknameZh}悄无声息伏低身子扑住墙角灰鼠，随后跃上木台揣起前爪发出安稳的呼噜声。`,
        };
        break;
      case 'woodland_red_fox':
        pet.behaviorState = PET_BEHAVIOR_STATES.STOP_HEAD_TILT_SNIFF;
        outcome = worldContext.inCombat
          ? {
              skillId: species.fieldSkillId,
              effectType: 'combat_flank_feint_distract',
              cueZh: `${pet.nicknameZh}压低蓬松白尖大尾从草丛疾掠敌方侧后佯攻，令敌方频频回头分神。`,
            }
          : {
              skillId: species.fieldSkillId,
              effectType: 'rare_herb_trail_lead',
              discoveredItemId: 'rare_dew_herb',
              cueZh: `${pet.nicknameZh}轻盈钻入林间蕨丛，回头轻晃白尖大尾引你找到了带露的稀有药草。`,
            };
        break;
      case 'hunting_falcon':
        pet.behaviorState = PET_BEHAVIOR_STATES.LOW_ALTITUDE_CIRCLE;
        outcome = {
          skillId: species.fieldSkillId,
          effectType: worldContext.isAtSea ? 'reef_shoal_recon' : 'ambush_ridge_recon',
          cueZh: worldContext.isAtSea
            ? `${pet.nicknameZh}贴着海风掠过白浪前方盘旋长鸣，提前标出了海岛浅滩下的隐蔽暗礁。`
            : `${pet.nicknameZh}振翅盘旋于峡谷高空清唳示警，将前方灌木后的伏兵方位尽收眼底。`,
        };
        break;
      case 'tawny_owl':
        pet.behaviorState = PET_BEHAVIOR_STATES.LOW_ALTITUDE_CIRCLE;
        outcome = {
          skillId: species.fieldSkillId,
          effectType: 'labyrinth_glow_and_trap_warning',
          cueZh: `${pet.nicknameZh}在幽暗回廊无声掠过并歪头咕咕轻鸣两声，琥珀眼眸映出了石砖下的绊线机关。`,
        };
        break;
      case 'moss_box_turtle':
        outcome = {
          skillId: species.fieldSkillId,
          effectType: 'apothecary_vial_support_and_wade',
          cueZh: `${pet.nicknameZh}稳稳迈步凑近靴边，背甲小皮袋里的草药露瓶轻轻碰撞，随时可供取用。`,
        };
        break;
      case 'masked_ferret':
        this._attachCarriedGift(pet, 'lost_brass_key');
        pet.behaviorState = PET_BEHAVIOR_STATES.BOND_PRESENT_GIFT;
        outcome = {
          skillId: species.fieldSkillId,
          effectType: 'narrow_crevice_key_coin_fetch',
          discoveredItemId: 'lost_brass_key',
          cueZh: `${pet.nicknameZh}一溜烟钻进狭窄石缝，片刻后探出灰耳小脑袋，嘴里叼回了遗落的黄铜钥匙与古银币。`,
        };
        break;
      case 'harbor_otter':
        this._attachCarriedGift(pet, 'fresh_silver_trout');
        pet.behaviorState = PET_BEHAVIOR_STATES.SWIM_AND_DIVE;
        outcome = {
          skillId: species.fieldSkillId,
          effectType: 'dive_catch_fish_gift',
          discoveredItemId: 'fresh_silver_trout',
          cueZh: `${pet.nicknameZh}翻身潜入清澈水体追逐鱼群，浮出水面后双手捧着刚捉到的银鳟献到你面前。`,
        };
        break;
      case 'mini_walking_shroom':
        outcome = {
          skillId: species.fieldSkillId,
          effectType: 'soothing_spore_stamina_pulse',
          staminaGentleRecovery: true,
          cueZh: `${pet.nicknameZh}迈着小短腿停在你脚边轻轻晃动菌伞，柔和舒缓的微光孢子驱散了迷宫行军的疲惫。`,
        };
        break;
      default:
        break;
    }

    pet.lastFieldDiscovery = outcome;
    if (outcome?.cueZh) {
      pet.activeBondCueZh = outcome.cueZh;
    }
    return outcome;
  }

  /* ------------------------------------------------------------------------
   * 5D. Per-Frame 3D Joint Kinematics & Multi-Environment Update
   * ---------------------------------------------------------------------- */

  _isPetPointWalkable(pet, species, wx, wz, refY, context = {}) {
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) return false;
    const petRadius = Number(pet?.capsuleRadius ?? species?.capsuleRadiusM ?? 0.30);
    const floorId = Number(context?.floorId ?? context?.activeFloor ?? 0);
    const domainId = Number.isInteger(context?.domainId) ? context.domainId : 0;
    const customCheck = context?.canOccupy || context?.isWalkable || this.canOccupy || null;

    const wallOk = this.localAvoidance.isPositionWalkable(
      { x: wx, y: refY, z: wz, radius: petRadius, floorId, domainId, petInstanceId: pet?.petInstanceId },
      wx,
      wz,
      {
        walls: context?.walls || this.walls,
        worldBounds: context?.worldBounds || this.worldBounds,
        canOccupy: typeof customCheck === 'function' ? (_a, x, z) => Boolean(customCheck(x, z, pet)) : null,
      }
    );
    if (!wallOk) return false;

    const gy = this.getTerrainHeight(wx, wz);
    if (!Number.isFinite(gy)) return false;
    const maxStep = Math.max(0.45, Number(context?.maxStepHeightM ?? 1.35));
    if (Number.isFinite(refY) && Math.abs(gy - refY) > maxStep) {
      return false;
    }

    if (!species?.swimCapable) {
      const wy = context?.waterSurfaceY ?? this.getWaterSurfaceHeight(wx, wz);
      if (Number.isFinite(wy) && wy - gy > 0.38) {
        return false;
      }
    }
    return true;
  }

  _detectNarrowPassageOrDoorway(playerPos, playerYaw, playerY, context = {}) {
    if (context?.isNarrowPassage === true || context?.inDoorway === true || context?.singleFileMode === true) {
      return true;
    }
    if (Number.isFinite(Number(context?.corridorWidthM)) && Number(context.corridorWidthM) < 2.5) {
      return true;
    }
    const px = Number(playerPos.x) || 0;
    const pz = Number(playerPos.z) || 0;

    const dk = context?.doorwayKeepout;
    if (dk && Number.isFinite(Number(dk.x)) && Number.isFinite(Number(dk.z))) {
      const dDoor = Math.hypot(px - Number(dk.x), pz - Number(dk.z));
      if (dDoor <= Math.max(2.2, Number(dk.clearRadiusM ?? 2.6))) {
        return true;
      }
    }

    const portals = context?.doorways || this.doorways;
    if (Array.isArray(portals)) {
      for (let i = 0; i < portals.length; i += 1) {
        const p = portals[i];
        const dx = px - Number(p.x ?? p.center?.x ?? 0);
        const dz = pz - Number(p.z ?? p.center?.z ?? 0);
        const width = Number(p.width ?? 1.6);
        if (width <= 2.5 && dx * dx + dz * dz <= 2.8 * 2.8) {
          return true;
        }
      }
    }

    // Spatial lateral wall/cliff clearance probe at +/- 1.15m beside owner
    const rightX = Math.cos(playerYaw);
    const rightZ = -Math.sin(playerYaw);
    const dummySpecies = { capsuleRadiusM: 0.28, swimCapable: true };
    const leftClear =
      this._isPetPointWalkable(null, dummySpecies, px - rightX * 1.15, pz - rightZ * 1.15, playerY, context) &&
      this._isPetPointWalkable(null, dummySpecies, px - rightX * 0.72, pz - rightZ * 0.72, playerY, context);
    const rightClear =
      this._isPetPointWalkable(null, dummySpecies, px + rightX * 1.15, pz + rightZ * 1.15, playerY, context) &&
      this._isPetPointWalkable(null, dummySpecies, px + rightX * 0.72, pz + rightZ * 0.72, playerY, context);

    return !leftClear && !rightClear;
  }

  _resolveElasticCompanionSlot(pet, species, slotIdx, playerPos, playerYaw, playerY, narrowMode, context = {}) {
    const px = Number(playerPos.x) || 0;
    const pz = Number(playerPos.z) || 0;
    const fwdX = Math.sin(playerYaw);
    const fwdZ = Math.cos(playerYaw);
    const rightX = Math.cos(playerYaw);
    const rightZ = -Math.sin(playerYaw);

    const toWorld = (rOff, fOff) => ({
      x: px + rightX * rOff + fwdX * fOff,
      z: pz + rightZ * rOff + fwdZ * fOff,
      rightM: rOff,
      forwardM: fOff,
    });

    if (narrowMode) {
      // Trailing single-file formation directly behind owner (slot 0 at 1.32m in [1.10, 1.80])
      const fOff = -1.32 - slotIdx * 0.92;
      const cand = toWorld(0.0, fOff);
      if (this._isPetPointWalkable(pet, species, cand.x, cand.z, playerY, context)) {
        return { ...cand, mode: PET_FORMATION_MODES.SINGLE_FILE };
      }
    }

    // Canonical left-rear / right-rear elastic flank anchors strictly within [1.10m, 1.80m]
    const hasLeftRearDonkey = Boolean(context?.packDonkeyPos && Number.isFinite(Number(context.packDonkeyPos.x)));
    let rightM;
    let forwardM;
    if (slotIdx === 0) {
      rightM = 0.96;
      forwardM = -0.88; // radial = 1.302m
    } else if (slotIdx === 1) {
      if (hasLeftRearDonkey) {
        rightM = 1.16;
        forwardM = -1.24; // radial = 1.698m
      } else {
        rightM = -0.96;
        forwardM = -0.98; // radial = 1.372m
      }
    } else if (slotIdx === 2) {
      rightM = 0.62;
      forwardM = -1.56; // radial = 1.679m
    } else if (slotIdx === 3) {
      rightM = -0.62;
      forwardM = -1.62; // radial = 1.735m
    } else {
      rightM = (slotIdx % 2 === 0 ? 1 : -1) * 0.52;
      forwardM = -1.65 - (slotIdx - 3) * 0.85;
    }

    const primary = toWorld(rightM, forwardM);
    if (this._isPetPointWalkable(pet, species, primary.x, primary.z, playerY, context)) {
      return { ...primary, mode: PET_FORMATION_MODES.FLANK };
    }

    // Try mirrored opposite rear-flank anchor before falling back to trailing single-file
    const mirrored = toWorld(-rightM, forwardM);
    if (this._isPetPointWalkable(pet, species, mirrored.x, mirrored.z, playerY, context)) {
      return { ...mirrored, mode: PET_FORMATION_MODES.FLANK };
    }

    const singleFileFallback = toWorld(0.0, -1.32 - slotIdx * 0.90);
    if (this._isPetPointWalkable(pet, species, singleFileFallback.x, singleFileFallback.z, playerY, context)) {
      return { ...singleFileFallback, mode: PET_FORMATION_MODES.SINGLE_FILE };
    }

    // Radial rear fan scan within [1.20m, 1.78m]
    const scanAngles = [Math.PI, Math.PI + 0.55, Math.PI - 0.55, Math.PI + 1.05, Math.PI - 1.05];
    for (let a = 0; a < scanAngles.length; a += 1) {
      const worldAng = playerYaw + scanAngles[a];
      const cx = px + Math.sin(worldAng) * 1.35;
      const cz = pz + Math.cos(worldAng) * 1.35;
      if (this._isPetPointWalkable(pet, species, cx, cz, playerY, context)) {
        return {
          x: cx,
          z: cz,
          rightM: 0,
          forwardM: -1.35,
          mode: PET_FORMATION_MODES.SINGLE_FILE,
        };
      }
    }

    return { ...singleFileFallback, mode: PET_FORMATION_MODES.SINGLE_FILE };
  }

  _findValidatedRearRejoinPoint(pet, species, playerPos, playerYaw, playerY, slotIdx, activeObstacles, context = {}) {
    const px = Number(playerPos.x) || 0;
    const pz = Number(playerPos.z) || 0;
    const radii = [2.40, 2.80, 2.15, 3.15, 3.42];
    const sideSign = slotIdx % 2 === 0 ? 1 : -1;
    const relRearAngles = [
      Math.PI + sideSign * 0.36,
      Math.PI - sideSign * 0.36,
      Math.PI,
      Math.PI + sideSign * 0.75,
      Math.PI - sideSign * 0.75,
      Math.PI + sideSign * 1.12,
      Math.PI - sideSign * 1.12,
      Math.PI + sideSign * 1.52,
      Math.PI - sideSign * 1.52,
      0.0,
    ];

    for (let a = 0; a < relRearAngles.length; a += 1) {
      const ang = playerYaw + relRearAngles[a];
      const sinA = Math.sin(ang);
      const cosA = Math.cos(ang);
      for (let rIdx = 0; rIdx < radii.length; rIdx += 1) {
        const rad = radii[rIdx];
        const cx = px + sinA * rad;
        const cz = pz + cosA * rad;
        const dOwner = Math.hypot(cx - px, cz - pz);
        if (
          dOwner < PET_SAFE_REJOIN_DISTANCE_BOUNDS_M.minM - 1e-4 ||
          dOwner > PET_SAFE_REJOIN_DISTANCE_BOUNDS_M.maxM + 1e-4
        ) {
          continue;
        }
        if (!this._isPetPointWalkable(pet, species, cx, cz, playerY, context)) {
          continue;
        }
        let clearOfPeers = true;
        for (let o = 0; o < activeObstacles.length; o += 1) {
          const obs = activeObstacles[o];
          if (obs._isOwner) continue;
          if (Math.hypot(cx - obs.x, cz - obs.z) < 0.85) {
            clearOfPeers = false;
            break;
          }
        }
        if (!clearOfPeers) continue;

        const gy = this.getTerrainHeight(cx, cz);
        return {
          x: cx,
          y: gy,
          z: cz,
          distToPlayerM: Number(dOwner.toFixed(3)),
        };
      }
    }
    return null;
  }

  update(dt = 0.016, context = {}) {
    const hasCtx = context !== null && typeof context === 'object';
    const frameId = hasCtx ? (context.frameId ?? context.tickId ?? null) : null;
    const strictDup = Boolean(hasCtx ? (context.strictDuplicateTick ?? this.strictDuplicateTick) : this.strictDuplicateTick);

    if (frameId !== null && frameId !== undefined) {
      if (this.lastFrameId === frameId) {
        this._telemetry.duplicateTicksSkipped += 1;
        if (strictDup) {
          throw new Error(`DUPLICATE_PET_DIRECTOR_TICK: frameId=${String(frameId)}`);
        }
        return { skippedDuplicateTick: true, frameId };
      }
      this.lastFrameId = frameId;
    }

    const rawDt = Number(dt);
    const safeDt = Number.isFinite(rawDt) ? Math.min(0.25, Math.max(0.0, rawDt)) : 0.016;
    this._telemetry.framesUpdated += 1;

    const playerPos = (hasCtx && context.playerPos) ? context.playerPos : { x: 0, y: 0, z: 0 };
    const playerYaw = Number(hasCtx ? context.playerYaw : 0) || 0;
    const playerSpeed = Math.max(0, Number(hasCtx ? context.playerSpeed : 0) || 0);
    const sailingShip = hasCtx ? (context.sailingShipState || null) : null;
    const playerY = Number.isFinite(Number(playerPos.y))
      ? Number(playerPos.y)
      : this.getTerrainHeight(Number(playerPos.x) || 0, Number(playerPos.z) || 0);

    for (const enc of this.wildEncounters.values()) {
      enc.animClock += safeDt;
      this._animateWildEncounterRig(enc);
    }

    const activeFollowingList = Array.from(this.adoptedPets.values()).filter(
      (p) => !p.leasedPremisesId && !p.indoorVenueState && !p.sailingShipAssignment && !sailingShip?.active
    );

    const avianPlan =
      activeFollowingList.some((p) => getPetSpeciesArchetype(p.speciesId)?.shoulderPerchCapable)
        ? solveCompanionEntourageFormation3D({
            leaderPos: playerPos,
            leaderYaw: playerYaw,
            leaderSpeed: playerSpeed,
            isMounted: context?.isMounted !== false,
            packDonkey: Boolean(context?.packDonkeyPos),
            doorwayKeepout: context?.doorwayKeepout || null,
            getGroundHeight: this.getTerrainHeight,
            minSeparationM: context?.minEntourageSeparationM || ENTOURAGE_MIN_PAIRWISE_SEPARATION_M,
            pets: activeFollowingList.map((p) => ({
              id: p.petInstanceId,
              speciesId: p.speciesId,
              avianMode:
                p.behaviorState === PET_BEHAVIOR_STATES.PERCH_SHOULDER
                  ? 'perch_shoulder'
                  : 'glide_hover',
            })),
          })
        : null;

    const narrowMode =
      activeFollowingList.length > 0
        ? this._detectNarrowPassageOrDoorway(playerPos, playerYaw, playerY, context)
        : false;

    const placedGroundPetObstacles = [];
    const activeGroundPetRecords = [];
    let companionSlotIdx = 0;

    for (const pet of this.adoptedPets.values()) {
      pet.animClock += safeDt;
      const species = getPetSpeciesArchetype(pet.speciesId);
      const rig = pet.meshGroup.userData.petRig;
      resetRigNeutralPose(rig);

      if (pet.leasedPremisesId && pet.leasedPremisesBedPos) {
        this._updateLeasedPremisesPet(pet, species, rig, safeDt, playerPos);
        pet.meshGroup.updateMatrixWorld(true);
        continue;
      }

      if (pet.indoorVenueState) {
        this._updateIndoorVenuePet(pet, species, rig, safeDt, playerPos);
        pet.meshGroup.updateMatrixWorld(true);
        continue;
      }

      if (pet.sailingShipAssignment || sailingShip?.active) {
        this._updateShipboardPet(pet, species, rig, safeDt, sailingShip || pet.sailingShipAssignment);
        pet.meshGroup.updateMatrixWorld(true);
        continue;
      }

      if (species.shoulderPerchCapable || species.locomotionClass === 'avian_raptor') {
        if (
          pet.behaviorState !== PET_BEHAVIOR_STATES.PERCH_SHOULDER &&
          pet.behaviorState !== PET_BEHAVIOR_STATES.LOW_ALTITUDE_CIRCLE
        ) {
          pet.behaviorState = PET_BEHAVIOR_STATES.LOW_ALTITUDE_CIRCLE;
        }
        this._updateAvianCompanion(
          pet,
          species,
          rig,
          safeDt,
          playerPos,
          playerYaw,
          playerSpeed,
          avianPlan?.petTargetsById?.[pet.petInstanceId] || null
        );
        pet.meshGroup.updateMatrixWorld(true);
        continue;
      }

      const elasticSlot = this._resolveElasticCompanionSlot(
        pet,
        species,
        companionSlotIdx,
        playerPos,
        playerYaw,
        playerY,
        narrowMode,
        context
      );
      if (pet.formationMode !== elasticSlot.mode) {
        if (elasticSlot.mode === PET_FORMATION_MODES.SINGLE_FILE) {
          this._telemetry.singleFileSwitches += 1;
        }
        pet.formationMode = elasticSlot.mode;
      }
      pet.lastFormationTarget = elasticSlot;

      this._updateGroundAndWaterCompanion(
        pet,
        species,
        rig,
        safeDt,
        playerPos,
        playerYaw,
        playerSpeed,
        companionSlotIdx,
        {
          ...context,
          playerY,
          narrowMode,
          formationSlot: elasticSlot,
          siblingPetObstacles: placedGroundPetObstacles,
        }
      );
      placedGroundPetObstacles.push({
        x: pet.meshGroup.position.x,
        y: pet.meshGroup.position.y,
        z: pet.meshGroup.position.z,
      });
      activeGroundPetRecords.push({ pet, species });
      companionSlotIdx += 1;
    }

    // Unified LocalAvoidance pass across multiple active ground pets, owner anchor & nearby actors
    if (activeGroundPetRecords.length > 0) {
      const ownerSafeR = Math.max(0.75, Number(context?.ownerSafeRadiusM ?? 1.12) - 0.30);
      const floorId = Number(context?.floorId ?? context?.activeFloor ?? 0);
      const domainId = Number.isInteger(context?.domainId) ? context.domainId : 0;
      const avoidAgents = [
        {
          id: '__pet_owner_anchor__',
          fixed: true,
          priority: AVOIDANCE_PRIORITY.PLAYER,
          invMass: 0,
          x: Number(playerPos.x) || 0,
          y: playerY,
          z: Number(playerPos.z) || 0,
          radius: ownerSafeR,
          floorId,
          domainId,
        },
      ];
      if (Array.isArray(context?.nearbyActors)) {
        for (let i = 0; i < context.nearbyActors.length; i += 1) {
          const na = context.nearbyActors[i];
          if (!na) continue;
          avoidAgents.push({
            id: na.id || `nearby_actor_${i}`,
            fixed: true,
            priority: AVOIDANCE_PRIORITY.NORMAL_NPC,
            invMass: 0,
            x: Number(na.x ?? na.position?.x ?? 0),
            y: Number(na.y ?? na.position?.y ?? playerY),
            z: Number(na.z ?? na.position?.z ?? 0),
            radius: Number(na.radius ?? 0.48),
            floorId: Number(na.floorId ?? na.activeFloor ?? floorId),
            domainId: Number.isInteger(na.domainId) ? na.domainId : domainId,
          });
        }
      }
      for (let i = 0; i < activeGroundPetRecords.length; i += 1) {
        const { pet, species } = activeGroundPetRecords[i];
        avoidAgents.push({
          id: pet.petInstanceId,
          _petRef: pet,
          _speciesRef: species,
          fixed: false,
          priority: AVOIDANCE_PRIORITY.COMPANION_PET,
          x: pet.meshGroup.position.x,
          y: pet.meshGroup.position.y,
          z: pet.meshGroup.position.z,
          radius: Number(species.capsuleRadiusM ?? 0.30),
          floorId,
          domainId,
        });
      }

      if (avoidAgents.length > 1) {
        this.localAvoidance.resolveSeparationOnly(avoidAgents, {
          walls: context?.walls || this.walls,
          doorways: context?.doorways || this.doorways,
          worldBounds: context?.worldBounds || this.worldBounds,
          canOccupy: (ag, wx, wz) => {
            if (!ag._petRef) return true;
            return this._isPetPointWalkable(ag._petRef, ag._speciesRef, wx, wz, playerY, context);
          },
        });
        for (let i = 0; i < avoidAgents.length; i += 1) {
          const ag = avoidAgents[i];
          if (!ag._petRef) continue;
          const pet = ag._petRef;
          pet.meshGroup.position.x = ag.x;
          pet.meshGroup.position.z = ag.z;
          if (pet.behaviorState !== PET_BEHAVIOR_STATES.SWIM_AND_DIVE) {
            pet.meshGroup.position.y = this.getTerrainHeight(ag.x, ag.z);
          }
          pet.meshGroup.updateMatrixWorld(true);
        }
      }
    }

    return { skippedDuplicateTick: false, frameId, updatedPets: this.adoptedPets.size };
  }

  _animateWildEncounterRig(enc) {
    const rig = enc.meshGroup.userData.petRig;
    resetRigNeutralPose(rig);
    const t = enc.animClock;
    rig.bodyPivot.position.y = enc.baseRestBodyY + Math.sin(t * 2.4) * 0.004;
    if (enc.behaviorState === PET_BEHAVIOR_STATES.WILD_EATING) {
      if (rig.headPivot) rig.headPivot.rotation.x = 0.42 + Math.sin(t * 9.0) * 0.1;
      if (rig.tailPivot) rig.tailPivot.rotation.y = Math.sin(t * 7.5) * 0.35;
    } else {
      if (rig.headPivot) {
        rig.headPivot.rotation.y = Math.sin(t * 1.6) * 0.28;
        rig.headPivot.rotation.z = Math.sin(t * 2.1) * 0.12;
      }
      if (rig.earLeftPivot && rig.earRightPivot) {
        rig.earLeftPivot.rotation.x = 0.14 + Math.sin(t * 3.0) * 0.08;
        rig.earRightPivot.rotation.x = 0.14 - Math.sin(t * 3.0) * 0.08;
      }
    }
  }

  _updateLeasedPremisesPet(pet, species, rig, dt, playerPos) {
    const t = pet.animClock;
    const bed = pet.leasedPremisesBedPos;
    const distToOwner = Math.hypot((playerPos.x || 0) - bed.x, (playerPos.z || 0) - bed.z);

    if (distToOwner < 3.2) {
      // Owner walked up to the leased home/shop: perk ears and wag tail joyfully!
      rig.bodyPivot.position.y = pet.baseRestBodyY + Math.abs(Math.sin(t * 6.5)) * 0.012;
      if (rig.headPivot) {
        rig.headPivot.rotation.x = -0.18;
        rig.headPivot.rotation.z = Math.sin(t * 4.2) * 0.16;
      }
      if (rig.earLeftPivot && rig.earRightPivot) {
        rig.earLeftPivot.rotation.x = 0.22;
        rig.earRightPivot.rotation.x = 0.22;
      }
      if (rig.tailPivot) {
        rig.tailPivot.rotation.y = Math.sin(t * 11.0) * 0.48;
      }
      return;
    }

    if (species.id === 'tabby_housecat') {
      // Curled-up counter purring & occasional lazy ear twitch to charm shop visitors
      rig.bodyPivot.position.y = pet.baseRestBodyY * 0.72 + Math.sin(t * 3.6) * 0.004;
      if (rig.headPivot) {
        rig.headPivot.rotation.y = 0.35;
        rig.headPivot.rotation.x = 0.15;
      }
      if (rig.tailPivot) {
        rig.tailPivot.rotation.y = 0.55 + Math.sin(t * 2.2) * 0.12;
      }
      if (rig.limbFLPivot && rig.limbFRPivot) {
        rig.limbFLPivot.rotation.x = -1.05;
        rig.limbFRPivot.rotation.x = -1.05;
      }
    } else if (species.id === 'pastoral_hound') {
      // Seated vigilant doorway sentry posture
      rig.bodyPivot.position.y = pet.baseRestBodyY * 0.88;
      rig.bodyPivot.rotation.x = -0.22;
      if (rig.headPivot) {
        rig.headPivot.rotation.y = Math.sin(t * 1.2) * 0.32;
        rig.headPivot.rotation.x = 0.18;
      }
      if (rig.limbBLPivot && rig.limbBRPivot) {
        rig.limbBLPivot.rotation.x = -0.95;
        rig.limbBRPivot.rotation.x = -0.95;
      }
    } else {
      // Cozy nap / gentle mushroom spore sway beside pet bed
      rig.bodyPivot.position.y = pet.baseRestBodyY * 0.8 + Math.sin(t * 2.0) * 0.005;
      if (rig.headPivot) {
        rig.headPivot.rotation.z = Math.sin(t * 1.8) * 0.1;
      }
    }
  }

  _updateIndoorVenuePet(pet, species, rig, _dt, playerPos) {
    const t = pet.animClock;
    const st = pet.indoorVenueState;
    const ax = Number(st.anchorPos?.x ?? 0);
    const ay = Number(st.anchorPos?.y ?? 0);
    const az = Number(st.anchorPos?.z ?? 0);
    const repulsed = enforcePairwiseCompanionRepulsionXZ(
      { x: ax, y: ay, z: az },
      playerPos ? [{ x: playerPos.x, z: playerPos.z, minRadiusM: 1.16 }] : [],
      1.16,
      (st.facingYaw || 0) + 1.2
    );
    pet.meshGroup.position.set(repulsed.x, ay, repulsed.z);
    pet.meshGroup.rotation.y = Number(st.facingYaw ?? 0);

    if (st.isCushionNap) {
      pet.behaviorState = PET_BEHAVIOR_STATES.INDOOR_CUSHION_NAP;
      rig.bodyPivot.position.y = pet.baseRestBodyY * 0.68 + Math.sin(t * 2.2) * 0.004;
      if (rig.headPivot) {
        rig.headPivot.rotation.y = 0.32;
        rig.headPivot.rotation.x = 0.16;
      }
      if (rig.limbFLPivot) rig.limbFLPivot.rotation.x = -1.08;
      if (rig.limbFRPivot) rig.limbFRPivot.rotation.x = -1.08;
      return;
    }

    pet.behaviorState = PET_BEHAVIOR_STATES.INDOOR_TABLE_SIDE_REST;
    rig.bodyPivot.position.y = pet.baseRestBodyY * 0.78 + Math.sin(t * 2.8) * 0.004;
    rig.bodyPivot.rotation.x = -0.18;
    if (rig.headPivot) {
      rig.headPivot.rotation.x = -0.16;
      rig.headPivot.rotation.y = Math.sin(t * 1.5) * 0.22;
    }
    if (rig.earLeftPivot && rig.earRightPivot) {
      rig.earLeftPivot.rotation.x = 0.2;
      rig.earRightPivot.rotation.x = 0.2;
    }
    if (rig.limbBLPivot && rig.limbBRPivot) {
      rig.limbBLPivot.rotation.x = -0.95;
      rig.limbBRPivot.rotation.x = -0.95;
    }
    if (rig.tailPivot) {
      rig.tailPivot.rotation.y = Math.sin(t * 3.8) * 0.2;
    }
  }

  _updateShipboardPet(pet, species, rig, dt, ship) {
    void dt;
    const t = pet.animClock;
    const headingYaw = Number(ship.headingYaw ?? pet.sailingShipAssignment?.headingYaw ?? 0);
    const fwdDist = Math.max(
      2.6,
      Number(ship.bowForwardOffsetM ?? pet.sailingShipAssignment?.bowForwardOffsetM ?? 3.8)
    );
    const latSpread = Number(pet.sailingShipAssignment?.lateralSpread ?? 0);
    const hasExplicitBow = Number.isFinite(Number(ship.bowX)) && Number.isFinite(Number(ship.bowZ));
    const bowX = hasExplicitBow
      ? Number(ship.bowX) + Math.cos(headingYaw) * latSpread
      : Number(ship.x ?? 0) + Math.sin(headingYaw) * fwdDist + Math.cos(headingYaw) * latSpread;
    const bowY = Number(ship.bowY ?? ship.deckY ?? (Number(ship.y ?? 3.8) + 1.35));
    const bowZ = hasExplicitBow
      ? Number(ship.bowZ) + -Math.sin(headingYaw) * latSpread
      : Number(ship.z ?? 0) + Math.cos(headingYaw) * fwdDist - Math.sin(headingYaw) * latSpread;
    const wavePitch = Math.sin(t * 1.9) * 0.06;

    if (species.id === 'hunting_falcon' && pet.behaviorState === PET_BEHAVIOR_STATES.LOW_ALTITUDE_CIRCLE) {
      const radius = 5.4;
      const ang = t * 1.1;
      pet.meshGroup.position.set(
        bowX + Math.cos(ang) * radius,
        bowY + 4.6 + Math.sin(t * 2.2) * 0.35,
        bowZ + Math.sin(ang) * radius
      );
      pet.meshGroup.rotation.y = -ang;
      rig.bodyPivot.rotation.z = -0.28;
      if (rig.wingLeftPivot && rig.wingRightPivot) {
        const flap = Math.sin(t * 5.2) * 0.22;
        rig.wingLeftPivot.rotation.z = flap;
        rig.wingRightPivot.rotation.z = -flap;
      }
      return;
    }

    pet.behaviorState = PET_BEHAVIOR_STATES.SHIP_BOW_LOOKOUT;
    pet.meshGroup.position.set(bowX, bowY + Math.sin(t * 1.9) * 0.04, bowZ);
    pet.meshGroup.rotation.y = headingYaw;
    rig.bodyPivot.position.y = pet.baseRestBodyY;
    rig.bodyPivot.rotation.x = -0.14 + wavePitch;
    if (rig.headPivot) {
      rig.headPivot.rotation.x = -0.18;
      rig.headPivot.rotation.y = Math.sin(t * 1.1) * 0.16;
    }
    if (rig.earLeftPivot && rig.earRightPivot) {
      rig.earLeftPivot.rotation.x = -0.16 + Math.sin(t * 6.0) * 0.06;
      rig.earRightPivot.rotation.x = -0.16 + Math.cos(t * 6.0) * 0.06;
    }
    if (rig.tailPivot) {
      rig.tailPivot.rotation.y = Math.sin(t * 4.5) * 0.24;
    }
  }

  _updateAvianCompanion(pet, species, rig, dt, playerPos, playerYaw, playerSpeed, formationSlot = null) {
    void dt;
    const t = pet.animClock;
    if (pet.behaviorState === PET_BEHAVIOR_STATES.LOW_ALTITUDE_CIRCLE || playerSpeed > 4.2) {
      const rightX = Math.cos(playerYaw);
      const rightZ = -Math.sin(playerYaw);
      const fwdX = Math.sin(playerYaw);
      const fwdZ = Math.cos(playerYaw);
      const centerX = formationSlot
        ? formationSlot.x
        : (playerPos.x || 0) + rightX * 1.26 + fwdX * 0.36;
      const centerZ = formationSlot
        ? formationSlot.z
        : (playerPos.z || 0) + rightZ * 1.26 + fwdZ * 0.36;
      const groundY = this.getTerrainHeight(centerX, centerZ);
      const baseAlt = Math.max(playerPos.y || 0, groundY) + 2.2;
      const hoverOrbitR = 0.55;
      const ang = t * 1.45;
      pet.meshGroup.position.set(
        centerX + Math.cos(ang) * hoverOrbitR,
        baseAlt + Math.sin(t * 2.6) * 0.16,
        centerZ + Math.sin(ang) * hoverOrbitR
      );
      pet.meshGroup.rotation.y = -ang;
      rig.bodyPivot.position.y = pet.baseRestBodyY;
      rig.bodyPivot.rotation.x = 0.24;
      rig.bodyPivot.rotation.z = -0.22;
      if (rig.wingLeftPivot && rig.wingRightPivot) {
        const flap = Math.sin(t * 8.4) * 0.45;
        rig.wingLeftPivot.rotation.z = flap;
        rig.wingRightPivot.rotation.z = -flap;
      }
      return;
    }

    // Perch steadily on player's right shoulder / falconer gauntlet
    const shoulderRightX = Math.cos(playerYaw) * 0.34 + Math.sin(playerYaw) * 0.06;
    const shoulderRightZ = -Math.sin(playerYaw) * 0.34 + Math.cos(playerYaw) * 0.06;
    pet.meshGroup.position.set(
      (playerPos.x || 0) + shoulderRightX,
      (playerPos.y || 0) + 1.46 + Math.sin(t * 2.5) * 0.008,
      (playerPos.z || 0) + shoulderRightZ
    );
    pet.meshGroup.rotation.y = playerYaw;
    rig.bodyPivot.position.y = pet.baseRestBodyY;
    // Folded wings tucked along flanks
    if (rig.wingLeftPivot && rig.wingRightPivot) {
      rig.wingLeftPivot.rotation.z = -1.18;
      rig.wingLeftPivot.rotation.y = -0.25;
      rig.wingRightPivot.rotation.z = 1.18;
      rig.wingRightPivot.rotation.y = 0.25;
    }
    if (rig.headPivot) {
      const owlSwivel = species.id === 'tawny_owl' ? 0.55 : 0.28;
      rig.headPivot.rotation.y = Math.sin(t * 1.4) * owlSwivel;
      rig.headPivot.rotation.z = Math.sin(t * 2.0) * 0.09;
    }
  }

  _updateGroundAndWaterCompanion(pet, species, rig, dt, playerPos, playerYaw, playerSpeed, slotIdx, context) {
    const t = pet.animClock;
    const px = Number(playerPos.x) || 0;
    const pz = Number(playerPos.z) || 0;
    const playerY = Number.isFinite(Number(context?.playerY))
      ? Number(context.playerY)
      : this.getTerrainHeight(px, pz);

    const ownerSafeKeepoutM = Math.max(
      PET_FLANK_DISTANCE_BOUNDS_M.minM,
      Number(context?.ownerSafeRadiusM ?? 1.14)
    );
    const minPeerSepM = Math.max(0.85, Number(context?.minEntourageSeparationM ?? 1.05));

    const slot = context?.formationSlot || {
      x: px + Math.cos(playerYaw) * 0.96 - Math.sin(playerYaw) * 0.88,
      z: pz - Math.sin(playerYaw) * 0.96 - Math.cos(playerYaw) * 0.88,
      mode: PET_FORMATION_MODES.FLANK,
    };
    const targetX = slot.x;
    const targetZ = slot.z;

    const activeObstacles = [
      { x: px, z: pz, minRadiusM: ownerSafeKeepoutM, _isOwner: true },
    ];
    if (context?.mountPos && Number.isFinite(Number(context.mountPos.x))) {
      activeObstacles.push({ x: Number(context.mountPos.x), z: Number(context.mountPos.z), minRadiusM: minPeerSepM });
    }
    if (context?.packDonkeyPos && Number.isFinite(Number(context.packDonkeyPos.x))) {
      activeObstacles.push({ x: Number(context.packDonkeyPos.x), z: Number(context.packDonkeyPos.z), minRadiusM: minPeerSepM });
    }
    if (Array.isArray(context?.siblingPetObstacles)) {
      for (const sib of context.siblingPetObstacles) {
        activeObstacles.push({ x: sib.x, z: sib.z, minRadiusM: minPeerSepM });
      }
    }

    // Bond figure-eight / leg-orbit animation strictly outside owner capsule (>= 1.24m, wall-checked)
    if (pet.behaviorState === PET_BEHAVIOR_STATES.BOND_ORBIT_TAIL_WAG) {
      pet.orbitAngle += dt * 3.2;
      const orbitR = Math.max(1.24, ownerSafeKeepoutM + 0.08);
      const rawOx = px + Math.cos(pet.orbitAngle) * orbitR;
      const rawOz = pz + Math.sin(pet.orbitAngle) * orbitR;
      const safeOrb = enforcePairwiseCompanionRepulsionXZ(
        { x: rawOx, y: 0, z: rawOz },
        activeObstacles,
        ownerSafeKeepoutM,
        playerYaw + Math.PI
      );
      if (this._isPetPointWalkable(pet, species, safeOrb.x, safeOrb.z, playerY, context)) {
        pet.meshGroup.position.set(safeOrb.x, this.getTerrainHeight(safeOrb.x, safeOrb.z), safeOrb.z);
        pet.meshGroup.rotation.y = -pet.orbitAngle + Math.PI * 0.5;
      }
      this._applyTrotCycle(rig, pet, species, t * 1.35);
      if (rig.earLeftPivot && rig.earRightPivot) {
        rig.earLeftPivot.rotation.x = 0.24;
        rig.earRightPivot.rotation.x = 0.24;
      }
      if (rig.tailPivot) rig.tailPivot.rotation.y = Math.sin(t * 14.0) * 0.52;
      if (pet.orbitAngle > Math.PI * 2.0) {
        pet.orbitAngle = 0;
        pet.behaviorState = PET_BEHAVIOR_STATES.TROT_FOLLOW;
      }
      return;
    }

    if (pet.behaviorState === PET_BEHAVIOR_STATES.BOND_BELLY_ROLL && playerSpeed < 0.35) {
      rig.bodyPivot.position.y = pet.baseRestBodyY * 0.72;
      rig.bodyPivot.rotation.z = Math.PI * 0.78 + Math.sin(t * 3.8) * 0.12;
      if (rig.headPivot) rig.headPivot.rotation.z = -0.25;
      if (rig.limbFLPivot && rig.limbFRPivot) {
        rig.limbFLPivot.rotation.x = -0.45 + Math.sin(t * 6.0) * 0.25;
        rig.limbFRPivot.rotation.x = -0.45 - Math.sin(t * 6.0) * 0.25;
      }
      if (rig.tailPivot) rig.tailPivot.rotation.y = Math.sin(t * 8.0) * 0.35;
      return;
    }

    // Safe distant / stuck rejoin: NEVER copy(playerPos) onto player's feet!
    // Must validate grounded, collision-free point at 2.0m - 3.5m behind / rear-flank of owner.
    const triggerDistM = Math.max(
      6.0,
      Number(context?.rejoinTriggerDistM ?? this.rejoinTriggerDistM ?? PET_SAFE_REJOIN_DISTANCE_BOUNDS_M.triggerDistM)
    );
    const curDistToOwner = Math.hypot(px - pet.meshGroup.position.x, pz - pet.meshGroup.position.z);
    if (curDistToOwner > triggerDistM || (pet._stuckTimerSec >= 2.0 && curDistToOwner > 6.0)) {
      const rejoinPt = this._findValidatedRearRejoinPoint(
        pet,
        species,
        playerPos,
        playerYaw,
        playerY,
        slotIdx,
        activeObstacles,
        context
      );
      if (rejoinPt) {
        pet.meshGroup.position.set(rejoinPt.x, rejoinPt.y, rejoinPt.z);
        pet.meshGroup.rotation.y = Math.atan2(targetX - rejoinPt.x, targetZ - rejoinPt.z);
        pet.behaviorState = PET_BEHAVIOR_STATES.TROT_FOLLOW;
        pet.stationaryIdleTimer = 0;
        pet._stuckTimerSec = 0;
        pet.lastSafeRejoin = rejoinPt;
        this._telemetry.safeRejoins += 1;
      }
    }

    const curX = pet.meshGroup.position.x;
    const curZ = pet.meshGroup.position.z;
    let steerGoalX = targetX;
    let steerGoalZ = targetZ;

    // Tangential arc guidance around owner's leg capsule when target slot is across the owner
    const segDx = targetX - curX;
    const segDz = targetZ - curZ;
    const segLenSq = segDx * segDx + segDz * segDz;
    if (segLenSq > 1e-5) {
      const tProj = Math.max(0, Math.min(1, ((px - curX) * segDx + (pz - curZ) * segDz) / segLenSq));
      const closeX = curX + segDx * tProj;
      const closeZ = curZ + segDz * tProj;
      const dLineToOwner = Math.hypot(closeX - px, closeZ - pz);
      if (dLineToOwner < ownerSafeKeepoutM) {
        const relCurAng = Math.atan2(curX - px, curZ - pz);
        const relTgtAng = Math.atan2(targetX - px, targetZ - pz);
        let diff = relTgtAng - relCurAng;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const stepAng = relCurAng + Math.sign(diff || 1) * Math.min(Math.abs(diff), 0.75);
        const arcR = ownerSafeKeepoutM + 0.14;
        const arcX = px + Math.sin(stepAng) * arcR;
        const arcZ = pz + Math.cos(stepAng) * arcR;
        if (this._isPetPointWalkable(pet, species, arcX, arcZ, playerY, context)) {
          steerGoalX = arcX;
          steerGoalZ = arcZ;
        }
      }
    }

    const dx = steerGoalX - curX;
    const dz = steerGoalZ - curZ;
    const distToGoal = Math.hypot(dx, dz);
    const distToSlot = Math.hypot(targetX - curX, targetZ - curZ);
    const liveDistToOwner = Math.hypot(px - curX, pz - curZ);

    const terrainY = this.getTerrainHeight(curX, curZ);
    const waterY = context?.waterSurfaceY ?? this.getWaterSurfaceHeight(curX, curZ);
    const isInSwimDepth = Number.isFinite(waterY) && waterY - terrainY > 0.22 && species.swimCapable;

    if (isInSwimDepth) {
      pet.behaviorState = PET_BEHAVIOR_STATES.SWIM_AND_DIVE;
      if (distToGoal > 0.25) {
        const step = Math.min(distToGoal, species.trotSpeedMps * 0.82 * dt);
        pet.meshGroup.position.x += (dx / distToGoal) * step;
        pet.meshGroup.position.z += (dz / distToGoal) * step;
        pet.meshGroup.rotation.y = Math.atan2(dx, dz);
      }
      const diveWave = species.id === 'harbor_otter' ? Math.sin(t * 2.4) * 0.08 : Math.sin(t * 2.0) * 0.025;
      pet.meshGroup.position.y = waterY - 0.09 + diveWave;
      rig.bodyPivot.position.y = pet.baseRestBodyY;
      rig.bodyPivot.rotation.x = species.id === 'harbor_otter' ? Math.cos(t * 2.4) * 0.18 : -0.08;
      const paddle = Math.sin(t * 10.0) * 0.55;
      if (rig.limbFLPivot) rig.limbFLPivot.rotation.x = paddle;
      if (rig.limbFRPivot) rig.limbFRPivot.rotation.x = -paddle;
      if (rig.limbBLPivot) rig.limbBLPivot.rotation.x = -paddle;
      if (rig.limbBRPivot) rig.limbBRPivot.rotation.x = paddle;
      if (rig.tailPivot) rig.tailPivot.rotation.y = Math.sin(t * 8.5) * 0.42;
      return;
    }

    const needsOwnerPushOut = liveDistToOwner < ownerSafeKeepoutM - 0.02;
    if (distToSlot > 0.22 || playerSpeed > 0.22 || needsOwnerPushOut) {
      pet.stationaryIdleTimer = 0;
      pet.behaviorState = pet.carriedGiftId
        ? PET_BEHAVIOR_STATES.BOND_PRESENT_GIFT
        : PET_BEHAVIOR_STATES.TROT_FOLLOW;

      const desiredSpeed = Math.max(species.trotSpeedMps, playerSpeed * 1.18);
      const moveDist = Math.min(distToGoal, desiredSpeed * dt);
      let nextPx = curX;
      let nextPz = curZ;
      if (distToGoal > 1e-4) {
        nextPx += (dx / distToGoal) * moveDist;
        nextPz += (dz / distToGoal) * moveDist;
      }

      // Enforce owner leg-capsule keepout
      const dNextOwner = Math.hypot(nextPx - px, nextPz - pz);
      if (dNextOwner < ownerSafeKeepoutM) {
        const outAng = dNextOwner > 1e-4
          ? Math.atan2(nextPx - px, nextPz - pz)
          : playerYaw + Math.PI;
        const pushedX = px + Math.sin(outAng) * ownerSafeKeepoutM;
        const pushedZ = pz + Math.cos(outAng) * ownerSafeKeepoutM;
        if (this._isPetPointWalkable(pet, species, pushedX, pushedZ, playerY, context)) {
          nextPx = pushedX;
          nextPz = pushedZ;
        }
      }

      let acceptedX = curX;
      let acceptedZ = curZ;
      if (this._isPetPointWalkable(pet, species, nextPx, nextPz, playerY, context)) {
        acceptedX = nextPx;
        acceptedZ = nextPz;
        pet._stuckTimerSec = 0;
      } else if (this._isPetPointWalkable(pet, species, nextPx, curZ, playerY, context)) {
        acceptedX = nextPx;
        pet._stuckTimerSec = 0;
      } else if (this._isPetPointWalkable(pet, species, curX, nextPz, playerY, context)) {
        acceptedZ = nextPz;
        pet._stuckTimerSec = 0;
      } else {
        pet._stuckTimerSec = (pet._stuckTimerSec || 0) + dt;
      }

      const stepVx = acceptedX - curX;
      const stepVz = acceptedZ - curZ;
      pet.meshGroup.position.x = acceptedX;
      pet.meshGroup.position.z = acceptedZ;
      if (Math.hypot(stepVx, stepVz) > 1e-4) {
        pet.meshGroup.rotation.y = Math.atan2(stepVx, stepVz);
      }
      pet.meshGroup.position.y = this.getTerrainHeight(acceptedX, acceptedZ);
      this._applyTrotCycle(rig, pet, species, t);
      return;
    }

    // Owner stopped and pet is safely outside owner's leg capsule within its flank/tail slot
    pet._stuckTimerSec = 0;
    if (liveDistToOwner < ownerSafeKeepoutM) {
      const outAng = liveDistToOwner > 1e-4
        ? Math.atan2(curX - px, curZ - pz)
        : playerYaw + Math.PI;
      const safeX = px + Math.sin(outAng) * ownerSafeKeepoutM;
      const safeZ = pz + Math.cos(outAng) * ownerSafeKeepoutM;
      if (this._isPetPointWalkable(pet, species, safeX, safeZ, playerY, context)) {
        pet.meshGroup.position.x = safeX;
        pet.meshGroup.position.z = safeZ;
      }
    }
    pet.meshGroup.position.y = this.getTerrainHeight(
      pet.meshGroup.position.x,
      pet.meshGroup.position.z
    );
    pet.stationaryIdleTimer += dt;

    if (pet.carriedGiftId) {
      pet.behaviorState = PET_BEHAVIOR_STATES.BOND_PRESENT_GIFT;
      rig.bodyPivot.position.y = pet.baseRestBodyY + Math.abs(Math.sin(t * 5.0)) * 0.008;
      if (rig.headPivot) rig.headPivot.rotation.x = -0.24;
      if (rig.tailPivot) rig.tailPivot.rotation.y = Math.sin(t * 10.5) * 0.42;
      return;
    }

    if (pet.stationaryIdleTimer < 4.5) {
      pet.behaviorState = PET_BEHAVIOR_STATES.STOP_HEAD_TILT_SNIFF;
      rig.bodyPivot.position.y = pet.baseRestBodyY;
      if (rig.headPivot) {
        rig.headPivot.rotation.x = 0.28 + Math.sin(t * 7.2) * 0.07;
        rig.headPivot.rotation.z = Math.sin(t * 2.4) * 0.22;
      }
      if (rig.earLeftPivot && rig.earRightPivot) {
        rig.earLeftPivot.rotation.x = 0.18;
        rig.earRightPivot.rotation.x = 0.18;
      }
      if (rig.tailPivot) rig.tailPivot.rotation.y = Math.sin(t * 4.5) * 0.22;
    } else if (pet.stationaryIdleTimer < 9.5 && rig.limbBLPivot) {
      pet.behaviorState = PET_BEHAVIOR_STATES.SIT_SCRATCH_EAR;
      rig.bodyPivot.position.y = pet.baseRestBodyY * 0.84;
      rig.bodyPivot.rotation.x = -0.28;
      if (rig.headPivot) {
        rig.headPivot.rotation.z = 0.26;
        rig.headPivot.rotation.x = 0.16;
      }
      if (rig.limbBLPivot) {
        rig.limbBLPivot.rotation.x = -1.15 + Math.sin(t * 16.0) * 0.32;
      }
      if (rig.limbBRPivot) {
        rig.limbBRPivot.rotation.x = -0.92;
      }
    } else {
      pet.behaviorState = PET_BEHAVIOR_STATES.CURL_UP_NAP;
      rig.bodyPivot.position.y = pet.baseRestBodyY * 0.68 + Math.sin(t * 2.1) * 0.004;
      if (rig.headPivot) {
        rig.headPivot.rotation.y = 0.34;
        rig.headPivot.rotation.x = 0.18;
      }
      if (rig.limbFLPivot) rig.limbFLPivot.rotation.x = -1.1;
      if (rig.limbFRPivot) rig.limbFRPivot.rotation.x = -1.1;
      if (rig.limbBLPivot) rig.limbBLPivot.rotation.x = 1.05;
      if (rig.limbBRPivot) rig.limbBRPivot.rotation.x = 1.05;
    }
  }

  _applyTrotCycle(rig, pet, species, t) {
    const freq = species.id === 'moss_box_turtle' ? 5.2 : species.id === 'mini_walking_shroom' ? 8.8 : 11.5;
    const stride = species.id === 'moss_box_turtle' ? 0.32 : 0.56;
    const phase = t * freq;

    rig.bodyPivot.position.y = pet.baseRestBodyY + Math.abs(Math.sin(phase)) * 0.014;
    if (species.id === 'mini_walking_shroom') {
      rig.bodyPivot.rotation.z = Math.sin(phase) * 0.12;
      if (rig.headPivot) rig.headPivot.rotation.z = -Math.sin(phase) * 0.08;
      if (rig.limbFLPivot) rig.limbFLPivot.rotation.x = Math.sin(phase) * 0.48;
      if (rig.limbFRPivot) rig.limbFRPivot.rotation.x = -Math.sin(phase) * 0.48;
      return;
    }

    const s = Math.sin(phase) * stride;
    if (rig.limbFLPivot) rig.limbFLPivot.rotation.x = s;
    if (rig.limbBRPivot) rig.limbBRPivot.rotation.x = s;
    if (rig.limbFRPivot) rig.limbFRPivot.rotation.x = -s;
    if (rig.limbBLPivot) rig.limbBLPivot.rotation.x = -s;
    if (rig.tailPivot) rig.tailPivot.rotation.y = Math.sin(phase * 0.8) * 0.28;
    if (rig.headPivot) rig.headPivot.rotation.x = Math.cos(phase * 2.0) * 0.05;
  }

  /* ------------------------------------------------------------------------
   * 5E. Pure Qualitative UI Summaries (ZERO Numeric Bond/Affection Fields!)
   * ---------------------------------------------------------------------- */

  getPetUiSummary(petInstanceId) {
    const pet = this.adoptedPets.get(petInstanceId);
    if (!pet) return null;
    const species = getPetSpeciesArchetype(pet.speciesId);
    const coat = species.resolveCoatVariant(pet.coatId);
    const tier = resolveQualitativeRapportTier(pet.rapportToken);
    const carriedSpec = pet.carriedGiftId ? PET_GIFT_TYPES_CATALOG[pet.carriedGiftId] : null;

    return Object.freeze({
      petInstanceId: pet.petInstanceId,
      speciesId: species.id,
      speciesNameZh: species.nameZh,
      coatVariantId: coat.id,
      coatNameZh: coat.nameZh,
      nicknameZh: pet.nicknameZh,
      behaviorState: pet.behaviorState,
      rapportStageId: tier.stageId,
      rapportDemeanorZh: tier.demeanorTagZh,
      rapportPostureDescZh: tier.postureSummaryZh,
      liveCueZh: pet.activeBondCueZh,
      fieldSkillNameZh: species.fieldSkillNameZh,
      fieldSkillDescZh: species.fieldSkillDescZh,
      leasedPremisesId: pet.leasedPremisesId || '',
      homesteadRoleNameZh: pet.leasedPremisesId ? species.homesteadRoleNameZh : '随行旅伴',
      carriedGiftNameZh: carriedSpec ? carriedSpec.nameZh : '',
    });
  }

  listAdoptedPetsForUi() {
    const list = [];
    for (const petInstanceId of this.adoptedPets.keys()) {
      const summary = this.getPetUiSummary(petInstanceId);
      if (summary) list.push(summary);
    }
    return Object.freeze(list);
  }

  getLeasedPremisesGuardSummaryForUi(premisesId) {
    const guards = [];
    for (const [petId, assignment] of this.leasedPremisesAssignments.entries()) {
      if (!premisesId || assignment.premisesId === premisesId) {
        const petSummary = this.getPetUiSummary(petId);
        guards.push(
          Object.freeze({
            petInstanceId: assignment.petInstanceId,
            nicknameZh: assignment.nicknameZh,
            speciesNameZh: petSummary?.speciesNameZh || '',
            coatNameZh: petSummary?.coatNameZh || '',
            premisesId: assignment.premisesId,
            roleNameZh: assignment.roleNameZh,
            liveBehaviorDescZh: assignment.liveBehaviorDescZh,
            rapportDemeanorZh: petSummary?.rapportDemeanorZh || '熟稔亲近',
          })
        );
      }
    }
    return Object.freeze(guards);
  }

  /**
   * Secondary frame-locked update entry point (e.g. when both world loop and entourage
   * coordinator invoke companion updates in the same physics frame). Delegates to
   * update() so each frameId advances simulation strictly ONCE.
   */
  stepPhysicsFrame(frameId, dt = 0.016, context = {}) {
    return this.update(dt, {
      ...(context && typeof context === 'object' ? context : {}),
      frameId,
    });
  }

  /**
   * Serializes all adopted pets, placements, and opaque non-numeric rapport tokens.
   * Guaranteed 0 plaintext numeric affinity/rapport fields in the snapshot.
   */
  serialize() {
    const pets = [];
    for (const pet of this.adoptedPets.values()) {
      const vaultRec = PRIVATE_HIDDEN_RAPPORT_VAULT.get(pet.rapportToken) || {
        moments: 1,
        giftWarmth: 0,
      };
      const tier = resolveQualitativeRapportTier(pet.rapportToken);
      pets.push(
        Object.freeze({
          petInstanceId: pet.petInstanceId,
          speciesId: pet.speciesId,
          coatId: pet.coatId,
          nicknameZh: pet.nicknameZh,
          behaviorState: pet.behaviorState,
          rapportStageId: tier.stageId,
          opaqueRapportToken: _encodeOpaquePetRapportToken(pet.petInstanceId, vaultRec),
          position: Object.freeze({
            x: Number(pet.meshGroup.position.x.toFixed(4)),
            y: Number(pet.meshGroup.position.y.toFixed(4)),
            z: Number(pet.meshGroup.position.z.toFixed(4)),
          }),
          yaw: Number((pet.meshGroup.rotation.y || 0).toFixed(4)),
          carriedGiftId: pet.carriedGiftId || null,
          leasedPremisesId: pet.leasedPremisesId || null,
          leasedPremisesBedPos: pet.leasedPremisesBedPos
            ? Object.freeze({
                x: Number(pet.leasedPremisesBedPos.x) || 0,
                y: Number(pet.leasedPremisesBedPos.y) || 0,
                z: Number(pet.leasedPremisesBedPos.z) || 0,
              })
            : null,
          sailingShipAssignment: pet.sailingShipAssignment
            ? Object.freeze({ ...pet.sailingShipAssignment })
            : null,
        })
      );
    }

    return Object.freeze({
      contractVersion: 1,
      adoptedPets: Object.freeze(pets),
    });
  }

  hydrate(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      return { ok: false, errorCode: 'INVALID_PET_SNAPSHOT' };
    }
    const list = Array.isArray(snapshot.adoptedPets)
      ? snapshot.adoptedPets
      : Array.isArray(snapshot.pets)
        ? snapshot.pets
        : null;
    if (!list) {
      return { ok: false, errorCode: 'MISSING_ADOPTED_PETS_ARRAY' };
    }

    this.dispose();
    this.lastFrameId = null;

    const stageFallbackMoments = {
      [PET_RAPPORT_STAGE_IDS.WARY_NEWCOMER]: 0,
      [PET_RAPPORT_STAGE_IDS.ATTENTIVE_COMPANION]: 4,
      [PET_RAPPORT_STAGE_IDS.DEVOTED_PARTNER]: 8,
      [PET_RAPPORT_STAGE_IDS.KINDRED_GUARDIAN]: 13,
    };

    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (!item || !item.speciesId) continue;

      const decoded = _decodeOpaquePetRapportToken(item.opaqueRapportToken, item.petInstanceId);
      const restoredMoments = decoded
        ? decoded.moments
        : (stageFallbackMoments[item.rapportStageId] ?? 1);

      const rec = this.adoptCompanionDirect(item.speciesId, {
        petInstanceId: item.petInstanceId,
        coatId: item.coatId,
        nicknameZh: item.nicknameZh,
        position: item.position || { x: 0, y: 0, z: 0 },
        yaw: Number(item.yaw) || 0,
        initialRapportMoments: Math.max(0, restoredMoments),
      });

      // Preserve exact 0-moment wary newcomer stage when serialized at stage 0
      PRIVATE_HIDDEN_RAPPORT_VAULT.set(rec.rapportToken, {
        moments: Math.max(0, restoredMoments),
        giftWarmth: decoded ? decoded.giftWarmth : 0,
      });

      if (item.behaviorState && Object.values(PET_BEHAVIOR_STATES).includes(item.behaviorState)) {
        rec.behaviorState = item.behaviorState;
      }
      if (item.carriedGiftId && PET_GIFT_TYPES_CATALOG[item.carriedGiftId]) {
        this._attachCarriedGift(rec, item.carriedGiftId);
      }
      if (item.leasedPremisesId && item.leasedPremisesBedPos) {
        this.assignPetToLeasedPremises(
          rec.petInstanceId,
          item.leasedPremisesId,
          item.leasedPremisesBedPos
        );
      } else if (item.sailingShipAssignment) {
        rec.sailingShipAssignment = { ...item.sailingShipAssignment };
      }
    }

    return {
      ok: true,
      restoredPetsCount: this.adoptedPets.size,
    };
  }

  restore(snapshot) {
    return this.hydrate(snapshot);
  }

  dispose() {
    for (const enc of this.wildEncounters.values()) {
      this.sceneRoot.remove(enc.meshGroup);
      disposePetCompanionMesh3D(enc.meshGroup);
    }
    this.wildEncounters.clear();

    for (const pet of this.adoptedPets.values()) {
      if (pet.leasedPremisesBedGroup) {
        this.sceneRoot.remove(pet.leasedPremisesBedGroup);
        disposePetCompanionMesh3D(pet.leasedPremisesBedGroup);
      }
      this.sceneRoot.remove(pet.meshGroup);
      disposePetCompanionMesh3D(pet.meshGroup);
    }
    this.adoptedPets.clear();
    this.leasedPremisesAssignments.clear();
    this.activeFollowingPetIds.clear();
  }
}

export default PetCompanionDirector3D;
