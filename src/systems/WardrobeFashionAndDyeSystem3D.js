/**
 * src/systems/WardrobeFashionAndDyeSystem3D.js
 * Chronicles of the Cinder Crown (V19 R4-02)
 * Full 7-Slot High-Fidelity Micro-Voxel Wardrobe Fashion System, 36 Natural Botanical & Mineral
 * Dual-Channel Dyeing Engine, Hot-Swappable Declarative Garment Pattern Compiler, and 6 Diegetic
 * In-World Acquisition Channels.
 *
 * Architectural Guarantees:
 * - 7 Independent Mix-and-Match Slots (`FASHION_SLOTS_7`):
 *     1) headwear_hat     (hats, crowns, bamboo kasa, feathered brims, hoods, floral wreaths, tricorns)
 *     2) face_accessory   (gold monocle, round scholar glasses, wind goggles, silk veil, ear pendant, half-mask)
 *     3) upper_outfit     (tailcoats, doublets, striped sailor smocks, leather aprons, elven tunics, patched linen)
 *     4) lower_outfit     (riding breeches, pleated skirts, wide deck pants, knee-pad work pants, rolled hemp pants)
 *     5) footwear_shoes   (cuffed riding boots, deerskin ankle boots, straw sandals, court brogues, riveted work boots)
 *     6) cloak_backpiece  (short travel cloak, swallowtail cape, herbalist bamboo basket, bard lute shawl, fur greatcape)
 *     7) waist_ornament   (brass buckle belt, embroidered herb sachet, pewter hip flask, jade sword tassel, mini abacus)
 * - Declarative Hot-Swappable Extension (`FashionVoxelPatternCompiler3D`, `registerFashionGarment`, `registerFashionPack`):
 *     Adding new garments requires only a compact declarative blueprint (slot, silhouette, patterns, default dyes,
 *     hardware palette, acquisition channels) and automatically compiles into stepped greedy-merged 3D micro-voxel
 *     BufferGeometries aligned to HeroicMiniatureSculptor3D articulated pivots.
 * - 140 Cross-Class & Cross-Culture Initial Garments (`FASHION_GARMENTS_140_CATALOG`) across 8 Regional/Social Collections.
 * - 36 Botanical & Mineral Dual-Channel Dyes (`FASHION_DYES_36_CATALOG` & `applyDualChannelGarmentDye`):
 *     Separates `primaryChannel` (1), `accentTrimChannel` (2), and `hardwareFixedChannel` (0) so dyeing cloth
 *     re-bakes 3D vertex colors instantaneously while keeping brass buckles, silver clasps, lenses, and leather soles pristine.
 * - 6 Diegetic Physical Acquisition Channels (`FASHION_ACQUISITION_CHANNELS_6`):
 *     100% of garments have >= 1 reachable physical world acquisition route (Silk Boutique Tailor, Royal Auction House,
 *     Faction Quartermaster Tailor, Homestead Wool/Flax + Floral Dye Tailoring Bench, Wandering Street Peddler,
 *     and In-World Milestone Gift).
 * - Strictly 0 smooth geometry primitives (100% stepped greedy-merged micro-voxel BufferGeometry),
 *   0 Unicode Emoji, and 0 spaced middle-dots.
 */

import * as THREE from 'three';
import {
  createVoxelPBRMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE
} from '../engine/VoxelMesherAndShaders.js';
import {
  DEFAULT_JOINT_OVERLAP_RING_M,
  GARMENT_SHELL_LAYERS,
  SHARED_GARMENT_FIT_RESOLVER
} from '../physics/GarmentFitResolver.js';
import {
  createSoftClothAttachmentsForEntry,
  createSoftClothAttachment
} from '../engine/hybrid/index.js';

/* ============================================================================
 * 1. CORE CONSTANTS, 7 MODULAR SLOTS, DYE CHANNELS & 6 ACQUISITION CHANNELS
 * ========================================================================== */

export const HEROIC_RIG_VOXEL_M = 0.036;
export const FASHION_MICRO_VOXEL_M = 0.030;
export const DIEGETIC_TAILOR_INTERACTION_RADIUS_M = 4.5;

export const DYE_CHANNEL_HARDWARE_FIXED = 0;
export const DYE_CHANNEL_PRIMARY = 1;
export const DYE_CHANNEL_ACCENT = 2;

export const MAT_CLOTH_WEAVE = 0;
export const MAT_METAL_HARDWARE = 1;
export const MAT_GEM_EMISSIVE = 2;
export const MAT_LEATHER_CRAFT = 3;
export const MAT_VELVET_SILK = 4;
export const MAT_FUR_FLEECE = 5;
export const MAT_STRAW_BAMBOO = 6;

export const FASHION_SLOTS_7 = Object.freeze({
  headwear_hat: Object.freeze({
    id: 'headwear_hat',
    index: 0,
    nameZh: '冠帽头饰',
    nameEn: 'Headwear & Hats',
    rigAttachTarget: 'headPivot',
    iconKey: 'arm_wizard_pointed_hat',
    descriptionZh: '礼帽、船长三角帽、竹编斗笠、宽檐羽帽、游侠兜帽、精灵花环与御寒毛帽'
  }),
  face_accessory: Object.freeze({
    id: 'face_accessory',
    index: 1,
    nameZh: '面部饰品',
    nameEn: 'Face & Ear Accessories',
    rigAttachTarget: 'headPivot',
    iconKey: 'arm_true_eye_gold_monocle',
    descriptionZh: '单片金镜、圆框学者眼镜、防风护目镜、轻纱面罩、剧团半面具与单边耳坠'
  }),
  upper_outfit: Object.freeze({
    id: 'upper_outfit',
    index: 2,
    nameZh: '上身衣衫',
    nameEn: 'Upper Garments & Coats',
    rigAttachTarget: 'torsoAndArms',
    iconKey: 'arm_archmage_robe',
    descriptionZh: '燕尾礼服、刺绣短袄、水手条纹衫、铁匠皮围裙、酒保马甲、猎人披肩夹克与粗麻补丁短褐'
  }),
  lower_outfit: Object.freeze({
    id: 'lower_outfit',
    index: 3,
    nameZh: '下身裙裤',
    nameEn: 'Lower Trousers & Skirts',
    rigAttachTarget: 'pelvisAndLegs',
    iconKey: 'arm_leather_brigandine',
    descriptionZh: '修身马裤、百褶长裙、水手宽腿裤、工装护膝裤、游牧皮靴裤与破旧卷边麻裤'
  }),
  footwear_shoes: Object.freeze({
    id: 'footwear_shoes',
    index: 4,
    nameZh: '鞋靴足具',
    nameEn: 'Footwear & Boots',
    rigAttachTarget: 'leftAndRightLegs',
    iconKey: 'arm_traveler_leather_boots',
    descriptionZh: '翻毛长筒马靴、轻便鹿皮短靴、草编凉鞋、宫廷雕花礼鞋与铆钉工匠重靴'
  }),
  cloak_backpiece: Object.freeze({
    id: 'cloak_backpiece',
    index: 5,
    nameZh: '披风背饰',
    nameEn: 'Cloaks & Backpieces',
    rigAttachTarget: 'capePivot',
    iconKey: 'arm_travel_cloak_brooch',
    descriptionZh: '旅行短斗篷、燕尾礼服披风、采药竹背篓、吟游诗人琴囊披肩与毛领御寒大氅'
  }),
  waist_ornament: Object.freeze({
    id: 'waist_ornament',
    index: 6,
    nameZh: '腰带佩饰',
    nameEn: 'Waist Belts & Ornaments',
    rigAttachTarget: 'torsoWaist',
    iconKey: 'item_gold_coin_pouch',
    descriptionZh: '黄铜扣皮腰带、刺绣荷包香囊、腰挂锡酒壶、剑穗玉佩与掌柜小算盘挂件'
  })
});

export const FASHION_SLOT_IDS = Object.freeze(Object.keys(FASHION_SLOTS_7));
export const FASHION_SLOT_LIST = Object.freeze(Object.values(FASHION_SLOTS_7));

export const FASHION_COLLECTIONS_8 = Object.freeze({
  sunspire_royal_court: Object.freeze({
    id: 'sunspire_royal_court',
    nameZh: '晨辉王都宫廷丝绒与骑士常服系列',
    regionTag: 'sunspire_capital',
    socialStratum: 'noble_and_chivalric',
    signatureDyes: ['dye_lapis_royal_blue', 'dye_turmeric_dark_gold', 'dye_bone_porcelain_ivory']
  }),
  emerald_bough_elven: Object.freeze({
    id: 'emerald_bough_elven',
    nameZh: '翠枝精灵林间叶脉刺绣系列',
    regionTag: 'emerald_woodland',
    socialStratum: 'woodland_artisan',
    signatureDyes: ['dye_malachite_emerald', 'dye_bamboo_celadon', 'dye_marigold_warm_yellow']
  }),
  copperanvil_dwarven: Object.freeze({
    id: 'copperanvil_dwarven',
    nameZh: '铜砧矮人铜扣工匠与宴会礼装系列',
    regionTag: 'copperanvil_mountains',
    socialStratum: 'master_craftsman',
    signatureDyes: ['dye_pomegranate_ruby', 'dye_walnut_deep_brown', 'dye_amber_beeswax']
  }),
  whitegull_maritime: Object.freeze({
    id: 'whitegull_maritime',
    nameZh: '白鸥海港船长水手航海风衣系列',
    regionTag: 'whitegull_harbor',
    socialStratum: 'seafaring_mariner',
    signatureDyes: ['dye_deep_sea_navy', 'dye_bone_porcelain_ivory', 'dye_madder_crimson']
  }),
  chile_steppe_nomad: Object.freeze({
    id: 'chile_steppe_nomad',
    nameZh: '敕勒草原貂毛翻领游牧锦袍系列',
    regionTag: 'chile_steppe',
    socialStratum: 'steppe_rider',
    signatureDyes: ['dye_ochre_terracotta', 'dye_gentian_sky_azure', 'dye_raw_flax_oat']
  }),
  troubadour_troupe: Object.freeze({
    id: 'troubadour_troupe',
    nameZh: '吟游诗人与剧团羽帽华服系列',
    regionTag: 'free_cities_circuit',
    socialStratum: 'stage_performer',
    signatureDyes: ['dye_violet_amethyst', 'dye_camellia_blush', 'dye_sunflower_lemon']
  }),
  starfall_academy: Object.freeze({
    id: 'starfall_academy',
    nameZh: '异界星院学园制服斗篷系列',
    regionTag: 'starfall_observatory',
    socialStratum: 'arcane_scholar',
    signatureDyes: ['dye_woad_indigo', 'dye_pearl_silver_grey', 'dye_iris_twilight']
  }),
  commoner_artisan_wayfarer: Object.freeze({
    id: 'commoner_artisan_wayfarer',
    nameZh: '市井百工围裙与旅途风霜粗麻便装系列',
    regionTag: 'heartland_towns_and_roads',
    socialStratum: 'commoner_and_wanderer',
    signatureDyes: ['dye_raw_flax_oat', 'dye_oak_bark_tan', 'dye_slate_ash_charcoal']
  })
});

export const FASHION_COLLECTION_IDS = Object.freeze(Object.keys(FASHION_COLLECTIONS_8));

export const FASHION_ACQUISITION_CHANNELS_6 = Object.freeze({
  silk_boutique_shop: Object.freeze({
    id: 'silk_boutique_shop',
    nameZh: '大中城市【锦绣绸缎成衣庄】实体柜台选购',
    requiredAnchorType: 'tailor_boutique_counter',
    maxDistanceM: DIEGETIC_TAILOR_INTERACTION_RADIUS_M,
    descriptionZh: '前往大中城市商业街的实体绸缎成衣庄，在试衣铜镜与布匹柜台前向裁缝掌柜当面选购现成衣裳。'
  }),
  royal_auction_house: Object.freeze({
    id: 'royal_auction_house',
    nameZh: '王都【皇家大拍卖行】珍品华服现场竞拍',
    requiredAnchorType: 'auction_podium',
    maxDistanceM: 8.5,
    descriptionZh: '在王都或港都皇家大拍卖行落座举牌，与贵族藏家现场竞价拍下限量宫廷礼服与剧团首席华服。'
  }),
  faction_quartermaster_tailor: Object.freeze({
    id: 'faction_quartermaster_tailor',
    nameZh: '各国阵营军需官与声望裁缝量身定制',
    requiredAnchorType: 'faction_quartermaster_desk',
    maxDistanceM: DIEGETIC_TAILOR_INTERACTION_RADIUS_M,
    descriptionZh: '获得对应城邦或学园熟稔信赖后，亲赴军需裁缝案台提交徽记与工费量身定做制式礼装。'
  }),
  homestead_tailoring_craft: Object.freeze({
    id: 'homestead_tailoring_craft',
    nameZh: '庄园剪羊毛/种亚麻配花草矿石染料亲手织造',
    requiredAnchorType: 'tailoring_loom_bench',
    maxDistanceM: 4.0,
    descriptionZh: '在庄园或租赁工坊的木纺车与裁缝案台前，用自家剪下的羊毛、收割的亚麻与花店鲜花染料亲手裁制。'
  }),
  wandering_peddler_find: Object.freeze({
    id: 'wandering_peddler_find',
    nameZh: '街头与驿道行脚货郎扁担货箱偶遇淘货',
    requiredAnchorType: 'wandering_peddler_pack',
    maxDistanceM: 4.2,
    descriptionZh: '在集市巷口或乡间驿道偶遇摇拨浪鼓的行脚货郎，从扁担木箱里淘选实惠耐穿的市井衣帽与异乡旧物。'
  }),
  milestone_deed_gift: Object.freeze({
    id: 'milestone_deed_gift',
    nameZh: '吟游巡演/远洋登岛/租铺掌柜里程碑当面获赠',
    requiredAnchorType: 'npc_presenter',
    maxDistanceM: 5.0,
    descriptionZh: '完成酒馆献艺、远洋荒岛勘探、自家商铺开张或匠人帮扶事迹后，由受助NPC当面赠予纪念服饰。'
  })
});

export const FASHION_ACQUISITION_CHANNEL_IDS = Object.freeze(Object.keys(FASHION_ACQUISITION_CHANNELS_6));

/* ============================================================================
 * 2. 36 NATURAL BOTANICAL & MINERAL DUAL-CHANNEL DYES (`FASHION_DYES_36_CATALOG`)
 * ========================================================================== */

const RAW_DYES_36 = [
  // Reds & Pinks (6)
  { id: 'dye_madder_crimson', nameZh: '茜草绯红', nameEn: 'Madder Root Crimson', hex: '#b8292f', family: 'crimson_rose', origin: 'wild_wood_herb', sourceZh: '山坡茜草根煎煮媒染', priceGp: 14 },
  { id: 'dye_cochineal_scarlet', nameZh: '胭脂朱红', nameEn: 'Cochineal Scarlet', hex: '#d63a2f', family: 'crimson_rose', origin: 'floral_botanical', sourceZh: '花店仙人掌胭脂虫胶提纯', priceGp: 24 },
  { id: 'dye_pomegranate_ruby', nameZh: '石榴酒红', nameEn: 'Pomegranate Wine Ruby', hex: '#7c1d2b', family: 'crimson_rose', origin: 'floral_botanical', sourceZh: '熟石榴果皮与红酒糟慢熬', priceGp: 18 },
  { id: 'dye_camellia_blush', nameZh: '山茶浅粉', nameEn: 'Camellia Petal Blush', hex: '#e5989b', family: 'crimson_rose', origin: 'floral_botanical', sourceZh: '花店晨露白边红山茶花瓣冷萃', priceGp: 16 },
  { id: 'dye_wild_rose_coral', nameZh: '野蔷薇珊瑚粉', nameEn: 'Briar Rose Coral', hex: '#d86c70', family: 'crimson_rose', origin: 'floral_botanical', sourceZh: '花店篱笆野蔷薇花冠明矾固色', priceGp: 15 },
  { id: 'dye_safflower_peach', nameZh: '红花杏粉', nameEn: 'Safflower Apricot', hex: '#ec8f6a', family: 'crimson_rose', origin: 'floral_botanical', sourceZh: '南境红花初道淘洗暖杏汁', priceGp: 14 },

  // Golds, Yellows & Ochres (6)
  { id: 'dye_marigold_warm_yellow', nameZh: '金盏暖黄', nameEn: 'Marigold Warm Yellow', hex: '#eab308', family: 'amber_ochre', origin: 'floral_botanical', sourceZh: '花店金盏菊盛放花盘热浸', priceGp: 12 },
  { id: 'dye_turmeric_dark_gold', nameZh: '暗金姜黄', nameEn: 'Turmeric Imperial Gold', hex: '#c88a1e', family: 'amber_ochre', origin: 'wild_wood_herb', sourceZh: '南洋老姜黄根研磨浓汁', priceGp: 19 },
  { id: 'dye_ochre_terracotta', nameZh: '赭石陶橙', nameEn: 'Red Ochre Terracotta', hex: '#c2592b', family: 'amber_ochre', origin: 'mineral_ore_gem', sourceZh: '断崖赤铁赭石细水飞粉', priceGp: 11 },
  { id: 'dye_amber_beeswax', nameZh: '蜜蜡琥珀黄', nameEn: 'Beeswax Amber', hex: '#d99b38', family: 'amber_ochre', origin: 'wild_wood_herb', sourceZh: '古橡蜂蜡与槐米煎汁调和', priceGp: 16 },
  { id: 'dye_autumn_maple_rust', nameZh: '霜枫锈红', nameEn: 'Frost Maple Rust', hex: '#9e3f24', family: 'amber_ochre', origin: 'wild_wood_herb', sourceZh: '晚秋丹枫落叶配铁浆固染', priceGp: 10 },
  { id: 'dye_sunflower_lemon', nameZh: '葵花明黄', nameEn: 'Sunflower Lemon', hex: '#f3cf55', family: 'amber_ochre', origin: 'floral_botanical', sourceZh: '花店向日葵嫩瓣鲜榨染液', priceGp: 12 },

  // Greens & Teals (6)
  { id: 'dye_malachite_emerald', nameZh: '孔雀石翠绿', nameEn: 'Malachite Emerald', hex: '#1f8a5b', family: 'verdant_jade', origin: 'mineral_ore_gem', sourceZh: '铜矿伴生孔雀石水飞细粉', priceGp: 28 },
  { id: 'dye_mugwort_sage', nameZh: '苦艾灰绿', nameEn: 'Mugwort Sage Green', hex: '#6d8b6a', family: 'verdant_jade', origin: 'wild_wood_herb', sourceZh: '野采艾草嫩叶草木灰媒染', priceGp: 8 },
  { id: 'dye_bamboo_celadon', nameZh: '竹青豆绿', nameEn: 'Bamboo Celadon', hex: '#8ab07c', family: 'verdant_jade', origin: 'wild_wood_herb', sourceZh: '溪畔青竹叶与黄檗套染', priceGp: 12 },
  { id: 'dye_pine_needle_forest', nameZh: '苍松墨绿', nameEn: 'Ancient Pine Forest', hex: '#234832', family: 'verdant_jade', origin: 'wild_wood_herb', sourceZh: '高山冷杉松针配绿矾深染', priceGp: 14 },
  { id: 'dye_moss_olive', nameZh: '苔衣橄榄绿', nameEn: 'Woodland Moss Olive', hex: '#616f39', family: 'verdant_jade', origin: 'wild_wood_herb', sourceZh: '阴坡岩生苔藓与桑叶煎汁', priceGp: 7 },
  { id: 'dye_verdigris_mint', nameZh: '铜绿薄荷青', nameEn: 'Verdigris Ice Mint', hex: '#48a999', family: 'verdant_jade', origin: 'mineral_ore_gem', sourceZh: '醋熏铜绿晶粉调冰薄荷露', priceGp: 21 },

  // Blues & Indigos (6)
  { id: 'dye_woad_indigo', nameZh: '菘蓝靛青', nameEn: 'Woad Vat Indigo', hex: '#264b77', family: 'azure_indigo', origin: 'wild_wood_herb', sourceZh: '染坊菘蓝草叶建缸发酵', priceGp: 15 },
  { id: 'dye_lapis_royal_blue', nameZh: '青金石皇家蓝', nameEn: 'Lapis Lazuli Royal Blue', hex: '#1d3f8a', family: 'azure_indigo', origin: 'mineral_ore_gem', sourceZh: '精研青金石矿髓胶矾固着', priceGp: 36 },
  { id: 'dye_gentian_sky_azure', nameZh: '龙胆天青', nameEn: 'Alpine Gentian Azure', hex: '#4a8ec2', family: 'azure_indigo', origin: 'floral_botanical', sourceZh: '花店高山蓝龙胆花冠提汁', priceGp: 17 },
  { id: 'dye_hydrangea_mist_blue', nameZh: '绣球雾蓝', nameEn: 'Hydrangea Mist Blue', hex: '#7b9bb8', family: 'azure_indigo', origin: 'floral_botanical', sourceZh: '花店雨后蓝绣球花簇浅染', priceGp: 15 },
  { id: 'dye_deep_sea_navy', nameZh: '沧海夜航蓝', nameEn: 'Pelagic Night Navy', hex: '#16263d', family: 'azure_indigo', origin: 'wild_wood_herb', sourceZh: '七道复染浓菘蓝合乌贼墨', priceGp: 22 },
  { id: 'dye_glacier_ice_cyan', nameZh: '霜脊冰蓝', nameEn: 'Frostridge Glacier Cyan', hex: '#a8d0db', family: 'azure_indigo', origin: 'floral_botanical', sourceZh: '雪线冰晶雪莲与鸭跖草冷浸', priceGp: 20 },

  // Purples & Violets (4)
  { id: 'dye_violet_amethyst', nameZh: '紫罗兰', nameEn: 'Sweet Violet Amethyst', hex: '#6c3d8e', family: 'violet_plum', origin: 'floral_botanical', sourceZh: '花店香紫罗兰合紫草根浓萃', priceGp: 23 },
  { id: 'dye_lavender_lilac', nameZh: '薰衣草浅紫', nameEn: 'Lavender Mist Lilac', hex: '#9d84b7', family: 'violet_plum', origin: 'floral_botanical', sourceZh: '花店干薰衣草花穗温浸', priceGp: 16 },
  { id: 'dye_mulberry_plum', nameZh: '桑葚暗紫', nameEn: 'Mulberry Wine Plum', hex: '#4a2346', family: 'violet_plum', origin: 'wild_wood_herb', sourceZh: '紫黑熟桑葚果浆酸媒固色', priceGp: 13 },
  { id: 'dye_iris_twilight', nameZh: '鸢尾暮紫', nameEn: 'Twilight Iris Indigo', hex: '#54457f', family: 'violet_plum', origin: 'floral_botanical', sourceZh: '花店蓝紫德国鸢尾花瓣萃取', priceGp: 19 },

  // Earth Browns, Neutrals, Whites & Blacks (8)
  { id: 'dye_walnut_deep_brown', nameZh: '胡桃深褐', nameEn: 'Green Walnut Umber', hex: '#4d3323', family: 'earth_monochrome', origin: 'wild_wood_herb', sourceZh: '秋收青胡桃外皮自然氧化浓汁', priceGp: 9 },
  { id: 'dye_oak_bark_tan', nameZh: '橡树皮驼棕', nameEn: 'Oak Bark Saddle Tan', hex: '#8c623f', family: 'earth_monochrome', origin: 'wild_wood_herb', sourceZh: '剥落古橡树皮栲胶煎液', priceGp: 8 },
  { id: 'dye_chestnut_umber', nameZh: '栗壳焦褐', nameEn: 'Roasted Chestnut Brown', hex: '#633d28', family: 'earth_monochrome', origin: 'wild_wood_herb', sourceZh: '山林板栗刺壳铁锅熬汁', priceGp: 8 },
  { id: 'dye_raw_flax_oat', nameZh: '原麻燕麦色', nameEn: 'Unbleached Flax Oat', hex: '#cbb799', family: 'earth_monochrome', origin: 'wild_wood_herb', sourceZh: '日晒本色粗亚麻与麦秸灰水洗', priceGp: 5 },
  { id: 'dye_bone_porcelain_ivory', nameZh: '骨瓷象牙白', nameEn: 'Porcelain Chalk Ivory', hex: '#efeae0', family: 'earth_monochrome', origin: 'mineral_ore_gem', sourceZh: '白垩崖细粉与煅烧海贝漂白', priceGp: 14 },
  { id: 'dye_pearl_silver_grey', nameZh: '珍珠雾银灰', nameEn: 'Mother-of-Pearl Silver', hex: '#aeb5be', family: 'earth_monochrome', origin: 'mineral_ore_gem', sourceZh: '珍珠母贝微粉调淡松烟水', priceGp: 22 },
  { id: 'dye_slate_ash_charcoal', nameZh: '岩板炭灰', nameEn: 'Slate Ash Charcoal', hex: '#4c525a', family: 'earth_monochrome', origin: 'mineral_ore_gem', sourceZh: '青石板岩粉合橡木松烟墨', priceGp: 9 },
  { id: 'dye_obsidian_pitch_black', nameZh: '曜石玄黑', nameEn: 'Obsidian Gallnut Black', hex: '#1c1e24', family: 'earth_monochrome', origin: 'mineral_ore_gem', sourceZh: '火山黑曜石微粉合五倍子皂矾', priceGp: 26 }
];

function parseHexToRgb255(hexStr) {
  const clean = String(hexStr || '#cbb799').replace('#', '').trim();
  const full = clean.length === 3 ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2] : clean;
  const num = parseInt(full, 16);
  if (!Number.isFinite(num)) return [203, 183, 153];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

const SRGB_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_LUT[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function hexToLinearRgb(hexStr) {
  const [r, g, b] = parseHexToRgb255(hexStr);
  return [SRGB_LUT[r], SRGB_LUT[g], SRGB_LUT[b]];
}

export const FASHION_DYES_36_LIST = Object.freeze(
  RAW_DYES_36.map((d, idx) => {
    const rgb255 = parseHexToRgb255(d.hex);
    const linearRgb = [SRGB_LUT[rgb255[0]], SRGB_LUT[rgb255[1]], SRGB_LUT[rgb255[2]]];
    return Object.freeze({
      ...d,
      index: idx,
      rgb255: Object.freeze(rgb255),
      linearRgb: Object.freeze(linearRgb)
    });
  })
);

export const FASHION_DYES_36_CATALOG = Object.freeze(
  Object.fromEntries(FASHION_DYES_36_LIST.map((d) => [d.id, d]))
);

export const FASHION_DYE_IDS = Object.freeze(Object.keys(FASHION_DYES_36_CATALOG));

/* Fixed Hardware Palettes (Channel 0 — never muddied or tinted by cloth dye!) */
export const HARDWARE_PALETTES = Object.freeze({
  antique_brass: Object.freeze({
    metalMain: '#cfa152',
    metalBright: '#f2d080',
    metalDark: '#78551e',
    leatherStrap: '#5b3821',
    soleDark: '#2f1e14',
    woodFrame: '#8c5d34',
    gemLens: '#7ee2f8'
  }),
  sterling_silver: Object.freeze({
    metalMain: '#c6d1de',
    metalBright: '#f1f6fc',
    metalDark: '#5b6675',
    leatherStrap: '#3b2d26',
    soleDark: '#231c1a',
    woodFrame: '#6e5038',
    gemLens: '#93c5fd'
  }),
  forged_iron: Object.freeze({
    metalMain: '#68707d',
    metalBright: '#9aa3b2',
    metalDark: '#2f353f',
    leatherStrap: '#4f311e',
    soleDark: '#241811',
    woodFrame: '#734b28',
    gemLens: '#fbbf24'
  }),
  warm_copper: Object.freeze({
    metalMain: '#c87544',
    metalBright: '#eba476',
    metalDark: '#6e3819',
    leatherStrap: '#59351f',
    soleDark: '#2a1a10',
    woodFrame: '#85552e',
    gemLens: '#5eead4'
  }),
  natural_bamboo_straw: Object.freeze({
    metalMain: '#c9a661',
    metalBright: '#e5ca8b',
    metalDark: '#826432',
    leatherStrap: '#694629',
    soleDark: '#47321d',
    woodFrame: '#b59252',
    gemLens: '#86efac'
  }),
  celadon_jade_gold: Object.freeze({
    metalMain: '#e0b34c',
    metalBright: '#fae094',
    metalDark: '#8c691c',
    leatherStrap: '#523420',
    soleDark: '#2b1b12',
    woodFrame: '#784c2a',
    gemLens: '#88d4ab'
  })
});

/* ============================================================================
 * 3. STEPPED GREEDY-MERGED MICRO-VOXEL VOLUME & DUAL-CHANNEL VERTEX MESHER
 * ========================================================================== */

const AO_TABLE = new Float32Array([1.0, 0.76, 0.54, 0.34]);

const CLOTH_FACE_SHADE = [
  [0.98, 0.95, 0.91], // +X
  [0.70, 0.75, 0.84], // -X
  [1.04, 1.02, 0.99], // +Y
  [0.50, 0.54, 0.63], // -Y
  [0.94, 0.92, 0.90], // +Z
  [0.66, 0.72, 0.82]  // -Z
];

const METAL_FACE_SHADE = [
  [1.06, 1.02, 0.96],
  [0.62, 0.69, 0.82],
  [1.10, 1.08, 1.04],
  [0.45, 0.50, 0.62],
  [0.98, 0.97, 0.96],
  [0.58, 0.66, 0.80]
];

const FACE_AXES = [
  { d: 0, u: 1, v: 2, step: 1, off: 1, nx: 1, ny: 0, nz: 0 },
  { d: 0, u: 2, v: 1, step: -1, off: 0, nx: -1, ny: 0, nz: 0 },
  { d: 1, u: 2, v: 0, step: 1, off: 1, nx: 0, ny: 1, nz: 0 },
  { d: 1, u: 0, v: 2, step: -1, off: 0, nx: 0, ny: -1, nz: 0 },
  { d: 2, u: 0, v: 1, step: 1, off: 1, nx: 0, ny: 0, nz: 1 },
  { d: 2, u: 1, v: 0, step: -1, off: 0, nx: 0, ny: 0, nz: -1 }
];

function resolvePbrProps(matKind) {
  switch (matKind) {
    case MAT_METAL_HARDWARE:
      return { metalness: 0.82, roughness: 0.26 };
    case MAT_GEM_EMISSIVE:
      return { metalness: 0.10, roughness: 0.18 };
    case MAT_LEATHER_CRAFT:
      return { metalness: 0.06, roughness: 0.54 };
    case MAT_VELVET_SILK:
      return { metalness: 0.03, roughness: 0.68 };
    case MAT_FUR_FLEECE:
      return { metalness: 0.0, roughness: 0.93 };
    case MAT_STRAW_BAMBOO:
      return { metalness: 0.0, roughness: 0.82 };
    default:
      return { metalness: 0.0, roughness: 0.86 };
  }
}

export class FashionMicroVoxelGrid {
  constructor(sx, sy, sz) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    const n = this.sx * this.sy * this.sz;
    this.occupied = new Uint8Array(n);
    this.channel = new Uint8Array(n);
    this.matKind = new Uint8Array(n);
    // Micro-tone variation factor 0..255 (128 = 1.0x neutral, <128 darker pleat/weave, >128 highlight thread)
    this.tone = new Uint8Array(n);
    // Fixed RGB only used when channel === DYE_CHANNEL_HARDWARE_FIXED
    this.fixedR = new Uint8Array(n);
    this.fixedG = new Uint8Array(n);
    this.fixedB = new Uint8Array(n);
  }

  _idx(x, y, z) {
    return (y * this.sz + z) * this.sx + x;
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.sx && y >= 0 && y < this.sy && z >= 0 && z < this.sz;
  }

  has(x, y, z) {
    if (!this.inBounds(x, y, z)) return false;
    return this.occupied[this._idx(x, y, z)] === 1;
  }

  setChannelVoxel(x, y, z, dyeChannel, toneMult = 1.0, matKind = MAT_CLOTH_WEAVE, fixedHex = '#cfa152') {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.inBounds(ix, iy, iz)) return;
    const i = this._idx(ix, iy, iz);
    this.occupied[i] = 1;
    this.channel[i] = dyeChannel;
    this.matKind[i] = matKind;
    this.tone[i] = Math.max(32, Math.min(240, Math.round(toneMult * 128)));
    if (dyeChannel === DYE_CHANNEL_HARDWARE_FIXED) {
      const [r, g, b] = parseHexToRgb255(fixedHex);
      this.fixedR[i] = r;
      this.fixedG[i] = g;
      this.fixedB[i] = b;
    }
  }

  clear(x, y, z) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.inBounds(ix, iy, iz)) return;
    this.occupied[this._idx(ix, iy, iz)] = 0;
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    const xa = Math.max(0, Math.round(Math.min(x0, x1)));
    const xb = Math.min(this.sx - 1, Math.round(Math.max(x0, x1)));
    const ya = Math.max(0, Math.round(Math.min(y0, y1)));
    const yb = Math.min(this.sy - 1, Math.round(Math.max(y0, y1)));
    const za = Math.max(0, Math.round(Math.min(z0, z1)));
    const zb = Math.min(this.sz - 1, Math.round(Math.max(z0, z1)));
    for (let y = ya; y <= yb; y++) {
      for (let z = za; z <= zb; z++) {
        for (let x = xa; x <= xb; x++) {
          this.occupied[this._idx(x, y, z)] = 0;
        }
      }
    }
  }

  fillBox(x0, y0, z0, x1, y1, z1, dyeChannel, toneMult = 1.0, matKind = MAT_CLOTH_WEAVE, fixedHex = '#cfa152') {
    const xa = Math.max(0, Math.round(Math.min(x0, x1)));
    const xb = Math.min(this.sx - 1, Math.round(Math.max(x0, x1)));
    const ya = Math.max(0, Math.round(Math.min(y0, y1)));
    const yb = Math.min(this.sy - 1, Math.round(Math.max(y0, y1)));
    const za = Math.max(0, Math.round(Math.min(z0, z1)));
    const zb = Math.min(this.sz - 1, Math.round(Math.max(z0, z1)));
    for (let y = ya; y <= yb; y++) {
      for (let z = za; z <= zb; z++) {
        for (let x = xa; x <= xb; x++) {
          const weaveJit = ((x + y + z) & 1) === 0 ? 1.025 : 0.975;
          this.setChannelVoxel(x, y, z, dyeChannel, toneMult * weaveJit, matKind, fixedHex);
        }
      }
    }
  }

  /**
   * Fills a hollow elliptical shell slice at integer height `y` so garments wrap cleanly around
   * the underlying humanoid head, torso, arms, or legs without solid wasted interior blocks.
   */
  fillEllipticalRingY(cx, y, cz, rxOuter, rzOuter, thickness, dyeChannel, toneMult = 1.0, matKind = MAT_CLOTH_WEAVE, fixedHex = '#cfa152') {
    const iy = Math.round(y);
    if (iy < 0 || iy >= this.sy) return;
    const x0 = Math.max(0, Math.floor(cx - rxOuter - 1));
    const x1 = Math.min(this.sx - 1, Math.ceil(cx + rxOuter + 1));
    const z0 = Math.max(0, Math.floor(cz - rzOuter - 1));
    const z1 = Math.min(this.sz - 1, Math.ceil(cz + rzOuter + 1));
    const rxIn = Math.max(0, rxOuter - thickness);
    const rzIn = Math.max(0, rzOuter - thickness);

    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const dxOut = (x - cx) / Math.max(0.35, rxOuter);
        const dzOut = (z - cz) / Math.max(0.35, rzOuter);
        if (dxOut * dxOut + dzOut * dzOut > 1.03) continue;
        if (rxIn > 0.25 && rzIn > 0.25) {
          const dxIn = (x - cx) / rxIn;
          const dzIn = (z - cz) / rzIn;
          if (dxIn * dxIn + dzIn * dzIn < 0.96) continue;
        }
        const weave = ((x ^ iy ^ z) & 1) === 0 ? 1.03 : 0.97;
        this.setChannelVoxel(x, iy, z, dyeChannel, toneMult * weave, matKind, fixedHex);
      }
    }
  }

  fillEllipticalDiscY(cx, y, cz, rx, rz, dyeChannel, toneMult = 1.0, matKind = MAT_CLOTH_WEAVE, fixedHex = '#cfa152') {
    this.fillEllipticalRingY(cx, y, cz, rx, rz, Math.max(rx, rz) + 2, dyeChannel, toneMult, matKind, fixedHex);
  }
}

function sampleCornerAO(grid, x, y, z, dAxis, uAxis, vAxis, step, du, dv) {
  const base = [x, y, z];
  base[dAxis] += step;

  const s1 = [base[0], base[1], base[2]];
  s1[uAxis] += du;
  const s2 = [base[0], base[1], base[2]];
  s2[vAxis] += dv;
  const c = [base[0], base[1], base[2]];
  c[uAxis] += du;
  c[vAxis] += dv;

  const b1 = grid.has(s1[0], s1[1], s1[2]) ? 1 : 0;
  const b2 = grid.has(s2[0], s2[1], s2[2]) ? 1 : 0;
  if (b1 && b2) return 3;
  const bc = grid.has(c[0], c[1], c[2]) ? 1 : 0;
  return b1 + b2 + bc;
}

/**
 * Compiles a `FashionMicroVoxelGrid` into a greedy-merged stepped `THREE.BufferGeometry`
 * with embedded dual-channel dye re-bake buffers (`geometry.userData.dyeBakeData`) so
 * `applyDualChannelGarmentDye` recolors 100% of fabric & trim vertices in < 0.1ms while
 * preserving hardware buckles, lenses, AO, and 6-face chiaroscuro!
 */
export function buildGreedyFashionBufferGeometry(grid, voxelSize, originOffset, primaryDyeId, accentDyeId) {
  const dims = [grid.sx, grid.sy, grid.sz];
  const positions = [];
  const normals = [];
  const uvs = [];
  const metals = [];
  const roughnesses = [];
  const cavities = [];
  const dyeChannelsAttr = [];
  const shadeFactors = []; // [mulR, mulG, mulB] per vertex
  const fixedLinColors = []; // [linR, linG, linB] per vertex (used when channel === 0)
  const indices = [];

  let quadCount = 0;
  let bMinX = Infinity, bMinY = Infinity, bMinZ = Infinity;
  let bMaxX = -Infinity, bMaxY = -Infinity, bMaxZ = -Infinity;

  const ox = Number(originOffset?.x || 0);
  const oy = Number(originOffset?.y || 0);
  const oz = Number(originOffset?.z || 0);

  for (let fIdx = 0; fIdx < 6; fIdx++) {
    const face = FACE_AXES[fIdx];
    const dLen = dims[face.d];
    const uLen = dims[face.u];
    const vLen = dims[face.v];
    const maskKey = new Int32Array(uLen * vLen);
    const maskVoxelIdx = new Int32Array(uLen * vLen);
    const maskAoPack = new Int32Array(uLen * vLen);

    const pos = [0, 0, 0];
    for (let d = 0; d < dLen; d++) {
      pos[face.d] = d;
      let hasAny = false;

      for (let v = 0; v < vLen; v++) {
        pos[face.v] = v;
        for (let u = 0; u < uLen; u++) {
          pos[face.u] = u;
          const mPos = v * uLen + u;
          if (!grid.has(pos[0], pos[1], pos[2])) {
            maskKey[mPos] = -1;
            continue;
          }
          const nb = [pos[0], pos[1], pos[2]];
          nb[face.d] += face.step;
          if (grid.has(nb[0], nb[1], nb[2])) {
            maskKey[mPos] = -1;
            continue;
          }

          const vIdx = grid._idx(pos[0], pos[1], pos[2]);
          const ch = grid.channel[vIdx];
          const mk = grid.matKind[vIdx];
          const tn = grid.tone[vIdx];

          const ao00 = sampleCornerAO(grid, pos[0], pos[1], pos[2], face.d, face.u, face.v, face.step, -1, -1);
          const ao10 = sampleCornerAO(grid, pos[0], pos[1], pos[2], face.d, face.u, face.v, face.step, 1, -1);
          const ao11 = sampleCornerAO(grid, pos[0], pos[1], pos[2], face.d, face.u, face.v, face.step, 1, 1);
          const ao01 = sampleCornerAO(grid, pos[0], pos[1], pos[2], face.d, face.u, face.v, face.step, -1, 1);
          const aoPack = ao00 | (ao10 << 2) | (ao11 << 4) | (ao01 << 6);

          const fixedHash =
            ch === DYE_CHANNEL_HARDWARE_FIXED
              ? ((grid.fixedR[vIdx] << 16) | (grid.fixedG[vIdx] << 8) | grid.fixedB[vIdx]) & 0xfff
              : 0;
          const signature = (ch << 24) | (mk << 20) | (tn << 12) | ((aoPack & 0xff) << 4) | (fixedHash & 0x0f);
          // For hardware fixed channel, ensure distinct RGBs never merge incorrectly
          maskKey[mPos] =
            ch === DYE_CHANNEL_HARDWARE_FIXED
              ? signature ^ ((grid.fixedR[vIdx] * 73856093) ^ (grid.fixedG[vIdx] * 19349663) ^ (grid.fixedB[vIdx] * 83492791))
              : signature;
          maskVoxelIdx[mPos] = vIdx;
          maskAoPack[mPos] = aoPack;
          hasAny = true;
        }
      }

      if (!hasAny) continue;

      // 2D Greedy Quad Merging across (u, v) slice
      for (let v = 0; v < vLen; v++) {
        for (let u = 0; u < uLen; ) {
          const m0 = v * uLen + u;
          const key0 = maskKey[m0];
          if (key0 === -1) {
            u++;
            continue;
          }
          const vIdx0 = maskVoxelIdx[m0];
          const aoPack0 = maskAoPack[m0];

          let w = 1;
          while (u + w < uLen && maskKey[v * uLen + (u + w)] === key0) {
            w++;
          }
          let h = 1;
          outerH: while (v + h < vLen) {
            for (let k = 0; k < w; k++) {
              if (maskKey[(v + h) * uLen + (u + k)] !== key0) break outerH;
            }
            h++;
          }

          for (let dv = 0; dv < h; dv++) {
            for (let du = 0; du < w; du++) {
              maskKey[(v + dv) * uLen + (u + du)] = -1;
            }
          }

          const ch = grid.channel[vIdx0];
          const mk = grid.matKind[vIdx0];
          const toneScalar = grid.tone[vIdx0] / 128.0;
          const pbr = resolvePbrProps(mk);
          const faceBounce = mk === MAT_METAL_HARDWARE ? METAL_FACE_SHADE[fIdx] : CLOTH_FACE_SHADE[fIdx];

          let fixLinR = 0, fixLinG = 0, fixLinB = 0;
          if (ch === DYE_CHANNEL_HARDWARE_FIXED) {
            fixLinR = SRGB_LUT[grid.fixedR[vIdx0]];
            fixLinG = SRGB_LUT[grid.fixedG[vIdx0]];
            fixLinB = SRGB_LUT[grid.fixedB[vIdx0]];
          }

          const slicePlane = d + face.off;
          const corners = [
            [u, v],
            [u + w, v],
            [u + w, v + h],
            [u, v + h]
          ];
          const cornerAos = [
            aoPack0 & 3,
            (aoPack0 >> 2) & 3,
            (aoPack0 >> 4) & 3,
            (aoPack0 >> 6) & 3
          ];

          const baseVert = quadCount * 4;
          for (let ci = 0; ci < 4; ci++) {
            const pt = [0, 0, 0];
            pt[face.d] = slicePlane;
            pt[face.u] = corners[ci][0];
            pt[face.v] = corners[ci][1];

            const wx = ox + pt[0] * voxelSize;
            const wy = oy + pt[1] * voxelSize;
            const wz = oz + pt[2] * voxelSize;

            if (wx < bMinX) bMinX = wx;
            if (wy < bMinY) bMinY = wy;
            if (wz < bMinZ) bMinZ = wz;
            if (wx > bMaxX) bMaxX = wx;
            if (wy > bMaxY) bMaxY = wy;
            if (wz > bMaxZ) bMaxZ = wz;

            positions.push(wx, wy, wz);
            normals.push(face.nx, face.ny, face.nz);
            uvs.push(corners[ci][0] - u, corners[ci][1] - v);
            metals.push(pbr.metalness);
            roughnesses.push(pbr.roughness);

            const aoLvl = cornerAos[ci];
            const aoVal = AO_TABLE[aoLvl];
            cavities.push(aoVal);
            dyeChannelsAttr.push(ch);

            const mulR = faceBounce[0] * toneScalar * aoVal;
            const mulG = faceBounce[1] * toneScalar * aoVal;
            const mulB = faceBounce[2] * toneScalar * aoVal;
            shadeFactors.push(mulR, mulG, mulB);
            fixedLinColors.push(fixLinR, fixLinG, fixLinB);
          }

          // AO-aware diagonal flip to avoid anisotropy artifacts on stepped folds
          if (cornerAos[0] + cornerAos[2] > cornerAos[1] + cornerAos[3]) {
            indices.push(baseVert, baseVert + 1, baseVert + 3, baseVert + 1, baseVert + 2, baseVert + 3);
          } else {
            indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
          }
          quadCount++;

          u += w;
        }
      }
    }
  }

  const vCount = quadCount * 4;
  const geom = new THREE.BufferGeometry();
  if (vCount === 0) {
    bMinX = bMinY = bMinZ = 0;
    bMaxX = bMaxY = bMaxZ = 0;
  }

  const posArr = new Float32Array(positions);
  const normArr = new Float32Array(normals);
  const colArr = new Float32Array(vCount * 3);
  const uvArr = new Float32Array(uvs);
  const metalArr = new Float32Array(metals);
  const roughArr = new Float32Array(roughnesses);
  const cavArr = new Float32Array(cavities);
  const chanArr = new Uint8Array(dyeChannelsAttr);
  const shadeArr = new Float32Array(shadeFactors);
  const fixedArr = new Float32Array(fixedLinColors);

  geom.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  geom.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  geom.setAttribute('aMetal', new THREE.BufferAttribute(metalArr, 1));
  geom.setAttribute('aRoughness', new THREE.BufferAttribute(roughArr, 1));
  geom.setAttribute('aCavity', new THREE.BufferAttribute(cavArr, 1));
  geom.setAttribute('aDyeChannel', new THREE.BufferAttribute(chanArr, 1));

  if (vCount <= 65535) {
    geom.setIndex(new THREE.BufferAttribute(new Uint16Array(indices), 1));
  } else {
    geom.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));
  }

  geom.boundingBox = new THREE.Box3(
    new THREE.Vector3(bMinX, bMinY, bMinZ),
    new THREE.Vector3(bMaxX, bMaxY, bMaxZ)
  );
  const cx = (bMinX + bMaxX) * 0.5;
  const cy = (bMinY + bMaxY) * 0.5;
  const cz = (bMinZ + bMaxZ) * 0.5;
  geom.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(cx, cy, cz),
    Math.hypot(bMaxX - cx, bMaxY - cy, bMaxZ - cz)
  );

  geom.userData.isSteppedMicroVoxelFashion = true;
  geom.userData.quadCount = quadCount;
  geom.userData.triangleCount = quadCount * 2;
  geom.userData.dyeBakeData = {
    vertexCount: vCount,
    channels: chanArr,
    shadeFactors: shadeArr,
    fixedLinColors: fixedArr
  };

  bakeGeometryDualChannelVertexColors(geom, primaryDyeId, accentDyeId);
  return geom;
}

/**
 * Resolves a dye ID or hex string to linear RGB `[r, g, b]` + canonical dye metadata.
 */
export function resolveFashionDyeEntry(dyeIdOrHex, fallbackId = 'dye_raw_flax_oat') {
  if (dyeIdOrHex === null || dyeIdOrHex === undefined || dyeIdOrHex === '') {
    return FASHION_DYES_36_CATALOG[fallbackId];
  }
  if (typeof dyeIdOrHex === 'number' && Number.isFinite(dyeIdOrHex)) {
    const hex = `#${((Math.trunc(dyeIdOrHex) & 0xffffff) >>> 0).toString(16).padStart(6, '0')}`;
    return {
      id: `custom_hex_${hex.slice(1)}`,
      nameZh: `自调色(${hex})`,
      hex,
      linearRgb: hexToLinearRgb(hex)
    };
  }
  if (typeof dyeIdOrHex === 'object' && dyeIdOrHex.id && FASHION_DYES_36_CATALOG[dyeIdOrHex.id]) {
    return FASHION_DYES_36_CATALOG[dyeIdOrHex.id];
  }
  if (typeof dyeIdOrHex === 'object' && typeof dyeIdOrHex.hex === 'string' && dyeIdOrHex.hex.startsWith('#')) {
    return {
      id: dyeIdOrHex.id || `custom_hex_${dyeIdOrHex.hex.slice(1).toLowerCase()}`,
      nameZh: dyeIdOrHex.nameZh || `自调色(${dyeIdOrHex.hex})`,
      hex: dyeIdOrHex.hex,
      linearRgb: hexToLinearRgb(dyeIdOrHex.hex)
    };
  }
  const key = String(dyeIdOrHex).trim();
  if (FASHION_DYES_36_CATALOG[key]) return FASHION_DYES_36_CATALOG[key];
  if (key.startsWith('#')) {
    return {
      id: `custom_hex_${key.slice(1).toLowerCase()}`,
      nameZh: `自调色(${key})`,
      hex: key,
      linearRgb: hexToLinearRgb(key)
    };
  }
  if (/^0x[0-9a-fA-F]{6}$/i.test(key)) {
    const hex = `#${key.slice(2).toLowerCase()}`;
    return {
      id: `custom_hex_${hex.slice(1)}`,
      nameZh: `自调色(${hex})`,
      hex,
      linearRgb: hexToLinearRgb(hex)
    };
  }
  if (/^custom_hex_[0-9a-fA-F]{6}$/i.test(key)) {
    const hex = `#${key.slice(11).toLowerCase()}`;
    return {
      id: `custom_hex_${hex.slice(1)}`,
      nameZh: `自调色(${hex})`,
      hex,
      linearRgb: hexToLinearRgb(hex)
    };
  }
  return FASHION_DYES_36_CATALOG[fallbackId];
}

/**
 * Re-bakes vertex colors on a compiled micro-voxel garment `BufferGeometry` in-place
 * across `primaryChannel` (1) and `accentTrimChannel` (2), while keeping `hardwareFixedChannel` (0)
 * 100% invariant so buckles, rivets, spectacles, wood frames, and boot soles are never stained!
 */
export function bakeGeometryDualChannelVertexColors(geometry, primaryDyeId, accentDyeId) {
  const bake = geometry?.userData?.dyeBakeData;
  const colAttr = geometry?.getAttribute?.('color');
  if (!bake || !colAttr) return { updatedVertices: 0, hardwareProtectedVertices: 0 };

  const priDye = resolveFashionDyeEntry(primaryDyeId, 'dye_raw_flax_oat');
  const accDye = resolveFashionDyeEntry(accentDyeId, 'dye_turmeric_dark_gold');
  const [pR, pG, pB] = priDye.linearRgb;
  const [aR, aG, aB] = accDye.linearRgb;

  const out = colAttr.array;
  const { vertexCount, channels, shadeFactors, fixedLinColors } = bake;
  let primaryVerts = 0;
  let accentVerts = 0;
  let hardwareVerts = 0;

  for (let i = 0; i < vertexCount; i++) {
    const i3 = i * 3;
    const ch = channels[i];
    const mR = shadeFactors[i3];
    const mG = shadeFactors[i3 + 1];
    const mB = shadeFactors[i3 + 2];

    let r, g, b;
    if (ch === DYE_CHANNEL_PRIMARY) {
      r = pR * mR;
      g = pG * mG;
      b = pB * mB;
      primaryVerts++;
    } else if (ch === DYE_CHANNEL_ACCENT) {
      r = aR * mR;
      g = aG * mG;
      b = aB * mB;
      accentVerts++;
    } else {
      r = fixedLinColors[i3] * mR;
      g = fixedLinColors[i3 + 1] * mG;
      b = fixedLinColors[i3 + 2] * mB;
      hardwareVerts++;
    }

    out[i3] = Math.min(1.35, Math.max(0.0, r));
    out[i3 + 1] = Math.min(1.35, Math.max(0.0, g));
    out[i3 + 2] = Math.min(1.35, Math.max(0.0, b));
  }

  colAttr.needsUpdate = true;
  geometry.userData.activePrimaryDyeId = priDye.id;
  geometry.userData.activeAccentDyeId = accDye.id;
  geometry.userData.activePrimaryHex = priDye.hex;
  geometry.userData.activeAccentHex = accDye.hex;

  return {
    updatedVertices: primaryVerts + accentVerts,
    primaryVertices: primaryVerts,
    accentVertices: accentVerts,
    hardwareProtectedVertices: hardwareVerts,
    primaryDyeId: priDye.id,
    accentDyeId: accDye.id
  };
}

/* Shared Stratified Voxel PBR Material for Fashion Garments */
let _sharedFashionVoxelMaterial = null;
export function getSharedFashionVoxelMaterial() {
  if (!_sharedFashionVoxelMaterial) {
    try {
      _sharedFashionVoxelMaterial = createVoxelPBRMaterial({
        roughness: 0.82,
        metalness: 0.05
      });
    } catch (_err) {
      _sharedFashionVoxelMaterial = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.82,
        metalness: 0.05
      });
    }
  }
  return _sharedFashionVoxelMaterial;
}

/* ============================================================================
 * 4. DECLARATIVE 3D VOXEL PATTERN COMPILER (`FashionVoxelPatternCompiler3D`)
 *    Supports 43 Tailored Silhouettes + 16 Composable Surface Pattern Modifiers
 * ========================================================================== */

function applySurfacePatternsToGrid(grid, patterns = [], hw = HARDWARE_PALETTES.antique_brass) {
  const patSet = new Set(Array.isArray(patterns) ? patterns : []);
  if (patSet.size === 0) return;

  const { sx, sy, sz } = grid;
  for (let y = 0; y < sy; y++) {
    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        if (!grid.has(x, y, z)) continue;
        const idx = grid._idx(x, y, z);
        if (grid.channel[idx] !== DYE_CHANNEL_PRIMARY) continue;

        const isSurface =
          !grid.has(x + 1, y, z) ||
          !grid.has(x - 1, y, z) ||
          !grid.has(x, y + 1, z) ||
          !grid.has(x, y - 1, z) ||
          !grid.has(x, y, z + 1) ||
          !grid.has(x, y, z - 1);
        if (!isSurface) continue;

        if (patSet.has('horizontal_stripes') && y % 3 === 1) {
          grid.channel[idx] = DYE_CHANNEL_ACCENT;
          grid.tone[idx] = 136;
        } else if (patSet.has('vertical_pinstripes') && (x + z) % 4 === 0) {
          grid.channel[idx] = DYE_CHANNEL_ACCENT;
          grid.tone[idx] = 134;
        } else if (patSet.has('diamond_damask') && ((x + y) % 4 === 0 && (z + y) % 4 === 0)) {
          grid.channel[idx] = DYE_CHANNEL_ACCENT;
          grid.matKind[idx] = MAT_VELVET_SILK;
          grid.tone[idx] = 142;
        } else if (patSet.has('leaf_vein_embroidery') && ((x * 3 + y * 2 + z) % 7 === 0)) {
          grid.channel[idx] = DYE_CHANNEL_ACCENT;
          grid.tone[idx] = 145;
        } else if (patSet.has('dwarven_fretwork') && (y <= 2 || y >= sy - 3) && (x + z) % 2 === 0) {
          grid.channel[idx] = DYE_CHANNEL_ACCENT;
          grid.tone[idx] = 148;
        } else if (patSet.has('steppe_cloud_scroll') && ((x - z + y) % 5 === 0) && y % 2 === 0) {
          grid.channel[idx] = DYE_CHANNEL_ACCENT;
          grid.tone[idx] = 140;
        } else if (patSet.has('star_rune_stitch') && ((x * 5 + y * 3 + z * 7) % 11 === 0)) {
          grid.channel[idx] = DYE_CHANNEL_ACCENT;
          grid.tone[idx] = 156;
        } else if (patSet.has('gold_piping') && (!grid.has(x, y - 1, z) || !grid.has(x, y + 1, z))) {
          if ((x + z) % 2 === 0) {
            grid.channel[idx] = DYE_CHANNEL_ACCENT;
            grid.tone[idx] = 146;
          }
        }

        if (patSet.has('patchwork_wear')) {
          // Stitched homespun patch square + weathered hem notch
          if (x >= (sx >> 1) + 1 && x <= (sx >> 1) + 4 && y >= 3 && y <= 6 && z >= (sz >> 1)) {
            grid.channel[idx] = DYE_CHANNEL_ACCENT;
            grid.tone[idx] = 110;
          }
          if (y === 1 && (x * 7 + z * 3) % 5 === 0 && grid.has(x, y + 1, z)) {
            grid.clear(x, y, z);
            continue;
          }
        }

        if (patSet.has('leather_welts') && !grid.has(x, y - 1, z) && (x + z) % 3 === 0) {
          grid.setChannelVoxel(x, y, z, DYE_CHANNEL_HARDWARE_FIXED, 0.96, MAT_LEATHER_CRAFT, hw.leatherStrap);
        }
      }
    }
  }
}

export class FashionVoxelPatternCompiler3D {
  constructor(options = {}) {
    this.voxelSize = Number(options.voxelSize || FASHION_MICRO_VOXEL_M);
    this._prototypeVolumeCache = new Map();
  }

  _resolveHardwarePalette(blueprint) {
    const key = blueprint.hardwarePalette || 'antique_brass';
    return HARDWARE_PALETTES[key] || HARDWARE_PALETTES.antique_brass;
  }

  /**
   * Sculpt 1) `headwear_hat` on `headPivot` (neck-centered local space, cranium top at y ~ +0.34..0.46m).
   */
  _sculptHeadwearParts(bp, hw, vs) {
    const grid = new FashionMicroVoxelGrid(26, 24, 28);
    const cx = 13;
    const cz = 14;
    const sil = bp.silhouette || 'wide_feather_hat';
    const pats = new Set(bp.patterns || []);
    const clothMat = pats.has('diamond_damask') ? MAT_VELVET_SILK : MAT_CLOTH_WEAVE;

    if (sil === 'tricorn_hat') {
      // Crown dome
      for (let y = 5; y <= 10; y++) {
        grid.fillEllipticalRingY(cx, y, cz, 6.0 - (y - 5) * 0.25, 6.3 - (y - 5) * 0.25, 1.8, DYE_CHANNEL_PRIMARY, 1.0, clothMat);
      }
      grid.fillEllipticalDiscY(cx, 10, cz, 4.8, 5.0, DYE_CHANNEL_PRIMARY, 1.04, clothMat);
      // Ribbon hatband + brass cockade buckle
      grid.fillEllipticalRingY(cx, 6, cz, 6.2, 6.5, 1.3, DYE_CHANNEL_ACCENT, 1.08, MAT_VELVET_SILK);
      // Upturned 3-cornered tricorn brim (front point + left/right swept wings)
      for (let z = cz - 9; z <= cz + 10; z++) {
        for (let x = cx - 10; x <= cx + 10; x++) {
          const dz = (z - (cz - 1)) / 9.5;
          const halfW = Math.max(1.2, (1.0 - (dz + 0.35) * 0.58) * 9.6);
          const dx = Math.abs(x - cx);
          if (dx <= halfW && dx >= 4.4) {
            const upturn = dx > halfW - 2.1 ? 2 : dx > halfW - 3.4 ? 1 : 0;
            grid.setChannelVoxel(x, 5 + upturn, z, upturn === 2 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.0, clothMat);
          }
        }
      }
      grid.fillBox(cx + 5, 7, cz + 1, cx + 6, 9, cz + 2, DYE_CHANNEL_HARDWARE_FIXED, 1.08, MAT_METAL_HARDWARE, hw.metalBright);
      if (pats.has('plume_cockade')) {
        for (let i = 0; i < 8; i++) {
          grid.fillBox(cx + 5, 9 + Math.floor(i * 0.6), cz - i, cx + 6, 10 + Math.floor(i * 0.6), cz - i + 1, DYE_CHANNEL_ACCENT, 1.12, MAT_FUR_FLEECE);
        }
      }
    } else if (sil === 'wide_feather_hat') {
      for (let y = 5; y <= 11; y++) {
        grid.fillEllipticalRingY(cx, y, cz, 5.8 - (y - 5) * 0.22, 6.1 - (y - 5) * 0.22, 1.8, DYE_CHANNEL_PRIMARY, 1.0, MAT_VELVET_SILK);
      }
      grid.fillEllipticalDiscY(cx, 11, cz, 4.5, 4.8, DYE_CHANNEL_PRIMARY, 1.05, MAT_VELVET_SILK);
      // Wide sweeping cavalier brim tilted slightly rakishly
      for (let z = cz - 10; z <= cz + 10; z++) {
        for (let x = cx - 11; x <= cx + 11; x++) {
          const r = Math.hypot((x - cx) / 10.8, (z - cz) / 10.2);
          if (r <= 1.0 && r >= 0.48) {
            const tiltY = x < cx - 5 ? 6 : 5;
            const isRim = r >= 0.88;
            grid.setChannelVoxel(x, tiltY, z, isRim ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.02, MAT_VELVET_SILK);
          }
        }
      }
      grid.fillEllipticalRingY(cx, 6, cz, 6.1, 6.4, 1.3, DYE_CHANNEL_ACCENT, 1.06, MAT_VELVET_SILK);
      grid.fillBox(cx - 6, 6, cz + 1, cx - 5, 8, cz + 2, DYE_CHANNEL_HARDWARE_FIXED, 1.1, MAT_METAL_HARDWARE, hw.metalMain);
      for (let i = 0; i < 10; i++) {
        grid.fillBox(cx - 6, 8 + Math.floor(i * 0.55), cz + 1 - i, cx - 5, 9 + Math.floor(i * 0.55), cz + 2 - i, DYE_CHANNEL_ACCENT, 1.12, MAT_FUR_FLEECE);
      }
    } else if (sil === 'straw_kasa') {
      // Stepped conical bamboo/straw hat + dyed cloth binding & chin tie
      for (let tier = 0; tier <= 8; tier++) {
        const y = 5 + tier;
        const rad = Math.max(1.2, 10.8 - tier * 1.18);
        const useAccentRim = tier === 0 || tier === 4;
        const ch = useAccentRim ? DYE_CHANNEL_ACCENT : pats.has('natural_straw_core') ? DYE_CHANNEL_HARDWARE_FIXED : DYE_CHANNEL_PRIMARY;
        grid.fillEllipticalRingY(cx, y, cz, rad, rad, 1.9, ch, 1.0 + (tier & 1) * 0.05, MAT_STRAW_BAMBOO, hw.woodFrame);
      }
      grid.fillBox(cx - 1, 13, cz - 1, cx + 1, 14, cz + 1, DYE_CHANNEL_HARDWARE_FIXED, 1.0, MAT_STRAW_BAMBOO, hw.woodFrame);
      // Woven inner head-ring & side chin-cords
      grid.fillEllipticalRingY(cx, 4, cz, 5.6, 5.8, 1.2, DYE_CHANNEL_ACCENT, 0.95, MAT_CLOTH_WEAVE);
      grid.fillBox(cx - 5, 1, cz + 1, cx - 5, 4, cz + 1, DYE_CHANNEL_ACCENT, 0.94, MAT_CLOTH_WEAVE);
      grid.fillBox(cx + 5, 1, cz + 1, cx + 5, 4, cz + 1, DYE_CHANNEL_ACCENT, 0.94, MAT_CLOTH_WEAVE);
    } else if (sil === 'hood_cowl') {
      // Draped ranger / scholar pointed hood wrapping back & sides of head + peaked brow
      for (let y = 1; y <= 13; y++) {
        const rx = y <= 4 ? 6.8 : 6.4 - Math.max(0, y - 9) * 0.7;
        const rz = y <= 4 ? 7.0 : 6.8 - Math.max(0, y - 9) * 0.5;
        grid.fillEllipticalRingY(cx, y, cz - 0.6, rx, rz, 1.7, DYE_CHANNEL_PRIMARY, 1.0, clothMat);
        // Open face window in front (+Z)
        if (y >= 2 && y <= 10) {
          grid.clearBox(cx - 4, y, cz + 3, cx + 4, y, cz + 9);
        }
      }
      // Pointed hood tail trailing backward (-Z)
      for (let i = 0; i < 6; i++) {
        grid.fillBox(cx - 2 + Math.floor(i / 3), 11 - Math.floor(i * 0.6), cz - 7 - i, cx + 2 - Math.floor(i / 3), 13 - Math.floor(i * 0.5), cz - 6 - i, DYE_CHANNEL_PRIMARY, 0.95, clothMat);
      }
      // Hood facial trim border + throat clasp
      for (let y = 2; y <= 11; y++) {
        grid.setChannelVoxel(cx - 5, y, cz + 3, DYE_CHANNEL_ACCENT, 1.08, clothMat);
        grid.setChannelVoxel(cx + 5, y, cz + 3, DYE_CHANNEL_ACCENT, 1.08, clothMat);
      }
      grid.fillBox(cx - 4, 11, cz + 3, cx + 4, 12, cz + 4, DYE_CHANNEL_ACCENT, 1.08, clothMat);
      grid.fillBox(cx - 1, 1, cz + 4, cx + 1, 2, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 1.08, MAT_METAL_HARDWARE, hw.metalBright);
    } else if (sil === 'coronet_circlet') {
      // Filigree coronet / botanical wreath sitting around brow
      grid.fillEllipticalRingY(cx, 6, cz, 6.1, 6.4, 1.35, DYE_CHANNEL_PRIMARY, 1.06, MAT_VELVET_SILK);
      grid.fillEllipticalRingY(cx, 7, cz, 6.1, 6.4, 1.25, DYE_CHANNEL_ACCENT, 1.1, MAT_VELVET_SILK);
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        const px = Math.round(cx + Math.sin(ang) * 6.0);
        const pz = Math.round(cz + Math.cos(ang) * 6.3);
        const spireH = a === 0 ? 4 : a % 2 === 0 ? 2 : 1;
        grid.fillBox(px, 8, pz, px, 8 + spireH, pz, a % 2 === 0 ? DYE_CHANNEL_HARDWARE_FIXED : DYE_CHANNEL_ACCENT, 1.12, MAT_METAL_HARDWARE, hw.metalBright);
      }
      grid.setChannelVoxel(cx, 9, cz + 7, DYE_CHANNEL_HARDWARE_FIXED, 1.2, MAT_GEM_EMISSIVE, hw.gemLens);
    } else if (sil === 'nomad_fur_ushanka') {
      // Thick plush fur brim + earflaps + silk/brocade dome crown
      for (let y = 5; y <= 8; y++) {
        grid.fillEllipticalRingY(cx, y, cz, 6.8, 7.0, 2.1, DYE_CHANNEL_ACCENT, 1.02, MAT_FUR_FLEECE);
      }
      for (let y = 8; y <= 13; y++) {
        const r = 5.6 - (y - 8) * 0.55;
        grid.fillEllipticalDiscY(cx, y, cz, r, r + 0.2, DYE_CHANNEL_PRIMARY, 1.04, MAT_VELVET_SILK);
      }
      // Side fur earflaps
      grid.fillBox(cx - 7, 2, cz - 2, cx - 6, 6, cz + 2, DYE_CHANNEL_ACCENT, 0.98, MAT_FUR_FLEECE);
      grid.fillBox(cx + 6, 2, cz - 2, cx + 7, 6, cz + 2, DYE_CHANNEL_ACCENT, 0.98, MAT_FUR_FLEECE);
      grid.fillBox(cx - 1, 13, cz - 1, cx + 1, 14, cz + 1, DYE_CHANNEL_HARDWARE_FIXED, 1.1, MAT_METAL_HARDWARE, hw.metalBright);
    } else {
      // 'artisan_beret_cap' / wizard spire / Tam-o'-shanter puffed cap
      grid.fillEllipticalRingY(cx, 5, cz, 6.0, 6.2, 1.4, DYE_CHANNEL_ACCENT, 1.02, MAT_LEATHER_CRAFT);
      if (pats.has('tall_wizard_spire')) {
        grid.fillEllipticalRingY(cx, 5, cz, 9.4, 9.6, 4.2, DYE_CHANNEL_PRIMARY, 1.0, clothMat);
        for (let t = 0; t < 12; t++) {
          const r = Math.max(1.1, 5.8 - t * 0.42);
          grid.fillEllipticalDiscY(cx, 6 + t, cz - Math.floor(t * 0.25), r, r, t === 2 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.02, clothMat);
        }
        grid.fillBox(cx - 1, 6, cz + 5, cx + 1, 8, cz + 6, DYE_CHANNEL_HARDWARE_FIXED, 1.1, MAT_METAL_HARDWARE, hw.metalBright);
      } else {
        for (let y = 6; y <= 10; y++) {
          const puff = y === 8 ? 7.4 : y === 7 || y === 9 ? 7.0 : 5.8;
          grid.fillEllipticalDiscY(cx + 0.8, y, cz, puff, puff, DYE_CHANNEL_PRIMARY, 1.03, clothMat);
        }
        // Visor peak in front
        grid.fillBox(cx - 4, 5, cz + 5, cx + 4, 5, cz + 8, DYE_CHANNEL_ACCENT, 0.96, MAT_LEATHER_CRAFT);
        grid.setChannelVoxel(cx, 11, cz, DYE_CHANNEL_ACCENT, 1.1, clothMat);
      }
    }

    applySurfacePatternsToGrid(grid, bp.patterns, hw);
    const geom = buildGreedyFashionBufferGeometry(
      grid,
      vs,
      { x: -cx * vs, y: 8 * HEROIC_RIG_VOXEL_M - 4 * vs, z: -cz * vs },
      bp.defaultPrimaryDye,
      bp.defaultAccentDye
    );
    return [{ partName: 'headwearMesh', targetPivot: 'headPivot', geometry: geom }];
  }

  /**
   * Sculpt 2) `face_accessory` on `headPivot` (eyes sit at y ~ +6*0.036 = +0.216m, z ~ +5.3*0.036 = +0.191m).
   */
  _sculptFaceAccessoryParts(bp, hw, vs) {
    const grid = new FashionMicroVoxelGrid(22, 18, 22);
    const cx = 11;
    const ey = 9;
    const fz = 14;
    const sil = bp.silhouette || 'round_scholar_glasses';

    if (sil === 'gold_monocle') {
      // Precision brass/gold ring over right eye + tinted crystal lens + fine hanging cheek chain
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 >= 2 && d2 <= 5) {
            grid.setChannelVoxel(cx + 3 + dx, ey + dy, fz, DYE_CHANNEL_PRIMARY, 1.1, MAT_METAL_HARDWARE);
          } else if (d2 < 2) {
            grid.setChannelVoxel(cx + 3 + dx, ey + dy, fz, DYE_CHANNEL_HARDWARE_FIXED, 1.15, MAT_GEM_EMISSIVE, hw.gemLens);
          }
        }
      }
      // Hanging beaded chain down to ear/collar
      for (let i = 0; i < 6; i++) {
        grid.setChannelVoxel(cx + 5, ey - 2 - i, fz - Math.floor(i * 0.7), DYE_CHANNEL_ACCENT, 1.08, MAT_METAL_HARDWARE);
      }
    } else if (sil === 'round_scholar_glasses') {
      for (const side of [-3, 3]) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 >= 2 && d2 <= 5) {
              grid.setChannelVoxel(cx + side + dx, ey + dy, fz, DYE_CHANNEL_PRIMARY, 1.08, MAT_METAL_HARDWARE);
            } else if (d2 < 2) {
              grid.setChannelVoxel(cx + side + dx, ey + dy, fz, DYE_CHANNEL_HARDWARE_FIXED, 1.12, MAT_GEM_EMISSIVE, hw.gemLens);
            }
          }
        }
      }
      // Nose bridge + left/right temple arms back to ears
      grid.fillBox(cx - 1, ey, fz, cx + 1, ey, fz, DYE_CHANNEL_ACCENT, 1.1, MAT_METAL_HARDWARE);
      grid.fillBox(cx - 6, ey, fz - 7, cx - 6, ey, fz, DYE_CHANNEL_PRIMARY, 1.0, MAT_METAL_HARDWARE);
      grid.fillBox(cx + 6, ey, fz - 7, cx + 6, ey, fz, DYE_CHANNEL_PRIMARY, 1.0, MAT_METAL_HARDWARE);
    } else if (sil === 'windproof_goggles') {
      // Heavy leather eye-cups + brass outer rims + tinted lenses + wraparound head-strap
      grid.fillEllipticalRingY(cx, ey, fz - 6, 6.4, 6.8, 1.2, DYE_CHANNEL_PRIMARY, 0.96, MAT_LEATHER_CRAFT);
      for (const side of [-3, 3]) {
        grid.fillBox(cx + side - 2, ey - 2, fz - 1, cx + side + 2, ey + 2, fz, DYE_CHANNEL_PRIMARY, 0.98, MAT_LEATHER_CRAFT);
        grid.fillBox(cx + side - 2, ey - 2, fz + 1, cx + side + 2, ey + 2, fz + 1, DYE_CHANNEL_ACCENT, 1.1, MAT_METAL_HARDWARE);
        grid.fillBox(cx + side - 1, ey - 1, fz + 1, cx + side + 1, ey + 1, fz + 1, DYE_CHANNEL_HARDWARE_FIXED, 1.18, MAT_GEM_EMISSIVE, hw.gemLens);
      }
      grid.fillBox(cx - 1, ey, fz, cx + 1, ey + 1, fz + 1, DYE_CHANNEL_HARDWARE_FIXED, 1.05, MAT_METAL_HARDWARE, hw.metalMain);
    } else if (sil === 'silk_face_veil') {
      // Draped lower-face veil with embroidered top border & gold side ear-loops
      for (let y = 2; y <= 8; y++) {
        for (let x = cx - 5; x <= cx + 5; x++) {
          const curveZ = fz - Math.floor(Math.abs(x - cx) * 0.45);
          const ch = y === 8 || (y === 3 && (x + y) % 2 === 0) ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY;
          grid.setChannelVoxel(x, y, curveZ, ch, 1.04, MAT_VELVET_SILK);
        }
      }
      grid.setChannelVoxel(cx - 5, 8, fz - 3, DYE_CHANNEL_HARDWARE_FIXED, 1.12, MAT_METAL_HARDWARE, hw.metalBright);
      grid.setChannelVoxel(cx + 5, 8, fz - 3, DYE_CHANNEL_HARDWARE_FIXED, 1.12, MAT_METAL_HARDWARE, hw.metalBright);
    } else if (sil === 'asymmetric_ear_pendant') {
      // Sculpted ear cuff + hanging tassel/gem pendant on left ear & delicate brow mark
      grid.fillBox(cx - 7, ey - 1, fz - 6, cx - 6, ey + 1, fz - 5, DYE_CHANNEL_HARDWARE_FIXED, 1.12, MAT_METAL_HARDWARE, hw.metalBright);
      grid.fillBox(cx - 7, ey - 4, fz - 6, cx - 6, ey - 2, fz - 5, DYE_CHANNEL_PRIMARY, 1.08, MAT_GEM_EMISSIVE);
      grid.fillBox(cx - 7, ey - 7, fz - 6, cx - 7, ey - 5, fz - 6, DYE_CHANNEL_ACCENT, 1.06, MAT_VELVET_SILK);
      grid.setChannelVoxel(cx, ey + 3, fz, DYE_CHANNEL_ACCENT, 1.15, MAT_GEM_EMISSIVE);
    } else {
      // 'masquerade_half_mask'
      for (let y = ey - 2; y <= ey + 3; y++) {
        for (let x = cx - 6; x <= cx + 6; x++) {
          const eyeHole = Math.abs(y - ey) <= 1 && (Math.abs(x - (cx - 3)) <= 1 || Math.abs(x - (cx + 3)) <= 1);
          if (eyeHole) continue;
          const curveZ = fz - Math.floor(Math.abs(x - cx) * 0.38);
          const isBorder = y === ey + 3 || Math.abs(x - cx) === 6;
          grid.setChannelVoxel(x, y, curveZ, isBorder ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.06, MAT_VELVET_SILK);
        }
      }
      grid.setChannelVoxel(cx, ey + 3, fz + 1, DYE_CHANNEL_HARDWARE_FIXED, 1.16, MAT_GEM_EMISSIVE, hw.gemLens);
    }

    applySurfacePatternsToGrid(grid, bp.patterns, hw);
    const geom = buildGreedyFashionBufferGeometry(
      grid,
      vs,
      { x: -cx * vs, y: 6 * HEROIC_RIG_VOXEL_M - ey * vs, z: 5.4 * HEROIC_RIG_VOXEL_M - fz * vs },
      bp.defaultPrimaryDye,
      bp.defaultAccentDye
    );
    return [{ partName: 'faceAccessoryMesh', targetPivot: 'headPivot', geometry: geom }];
  }

  /**
   * Sculpt 3) `upper_outfit` -> `torsoCoatMesh` (on `torsoMesh`) + `leftSleeveMesh` (`leftArmPivot`) + `rightSleeveMesh` (`rightArmPivot`).
   */
  _sculptUpperOutfitParts(bp, hw, vs) {
    const torsoGrid = new FashionMicroVoxelGrid(28, 34, 24);
    const cx = 14;
    const hy = 10; // maps to hipY on torsoMesh
    const cz = 12;
    const sil = bp.silhouette || 'doublet';
    const pats = new Set(bp.patterns || []);
    const mainMat =
      sil === 'apron_vest' ? MAT_LEATHER_CRAFT :
      sil === 'tailcoat' || sil === 'doublet' ? MAT_VELVET_SILK :
      MAT_CLOTH_WEAVE;

    // Base tailored torso shell from waist (hy + 1) up to collar (hy + 19)
    for (let dy = 1; dy <= 19; dy++) {
      const t = (dy - 1) / 18;
      const rx = 6.2 + t * 1.45;
      const rz = 4.3 + t * 0.75;
      torsoGrid.fillEllipticalRingY(cx, hy + dy, cz, rx, rz, 1.65, DYE_CHANNEL_PRIMARY, 1.0, mainMat);
    }

    if (sil === 'tailcoat') {
      // Crisp V-lapels + double-breasted brass buttons + long divided swallowtail coattails in back (-Z)
      for (let dy = 9; dy <= 19; dy++) {
        const spread = Math.min(4, Math.floor((dy - 8) * 0.45));
        torsoGrid.fillBox(cx - spread, hy + dy, cz + 4, cx + spread, hy + dy, cz + 5, DYE_CHANNEL_ACCENT, 1.08, MAT_VELVET_SILK);
      }
      for (const by of [hy + 4, hy + 7, hy + 10]) {
        torsoGrid.setChannelVoxel(cx - 2, by, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 1.15, MAT_METAL_HARDWARE, hw.metalBright);
        torsoGrid.setChannelVoxel(cx + 2, by, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 1.15, MAT_METAL_HARDWARE, hw.metalBright);
      }
      for (let tail = 0; tail < 9; tail++) {
        const ty = hy - tail;
        torsoGrid.fillBox(cx - 5, ty, cz - 5, cx - 1, ty, cz - 4, tail === 8 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 0.96, MAT_VELVET_SILK);
        torsoGrid.fillBox(cx + 1, ty, cz - 5, cx + 5, ty, cz - 4, tail === 8 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 0.96, MAT_VELVET_SILK);
      }
    } else if (sil === 'doublet') {
      // Padded shoulder wings + flared waist peplum tabs + vertical gold buttons
      torsoGrid.fillBox(cx - 9, hy + 17, cz - 3, cx - 7, hy + 20, cz + 3, DYE_CHANNEL_ACCENT, 1.06, MAT_VELVET_SILK);
      torsoGrid.fillBox(cx + 7, hy + 17, cz - 3, cx + 9, hy + 20, cz + 3, DYE_CHANNEL_ACCENT, 1.06, MAT_VELVET_SILK);
      for (let dy = -2; dy <= 0; dy++) {
        torsoGrid.fillEllipticalRingY(cx, hy + dy, cz, 7.0 - dy * 0.3, 4.9, 1.5, dy === -2 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 0.98, MAT_VELVET_SILK);
      }
      for (let by = hy + 3; by <= hy + 17; by += 3) {
        torsoGrid.setChannelVoxel(cx, by, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 1.14, MAT_METAL_HARDWARE, hw.metalBright);
      }
    } else if (sil === 'apron_vest') {
      // Crisp linen shirt underlayer (accent) + heavy artisan leather/canvas bib apron & chest pocket (primary)
      for (let dy = 2; dy <= 19; dy++) {
        torsoGrid.fillEllipticalRingY(cx, hy + dy, cz, 6.4 + dy * 0.06, 4.4 + dy * 0.03, 1.6, DYE_CHANNEL_ACCENT, 1.04, MAT_CLOTH_WEAVE);
      }
      // Front bib apron + shoulder straps + lower knee apron flap
      torsoGrid.fillBox(cx - 5, hy - 5, cz + 4, cx + 5, hy + 13, cz + 5, DYE_CHANNEL_PRIMARY, 0.98, MAT_LEATHER_CRAFT);
      torsoGrid.fillBox(cx - 5, hy + 13, cz - 4, cx - 3, hy + 20, cz + 5, DYE_CHANNEL_PRIMARY, 0.96, MAT_LEATHER_CRAFT);
      torsoGrid.fillBox(cx + 3, hy + 13, cz - 4, cx + 5, hy + 20, cz + 5, DYE_CHANNEL_PRIMARY, 0.96, MAT_LEATHER_CRAFT);
      // Brass strap buckles + front tool pocket
      torsoGrid.setChannelVoxel(cx - 4, hy + 14, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 1.15, MAT_METAL_HARDWARE, hw.metalBright);
      torsoGrid.setChannelVoxel(cx + 4, hy + 14, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 1.15, MAT_METAL_HARDWARE, hw.metalBright);
      torsoGrid.fillBox(cx - 3, hy + 3, cz + 6, cx + 3, hy + 7, cz + 6, DYE_CHANNEL_HARDWARE_FIXED, 0.92, MAT_LEATHER_CRAFT, hw.leatherStrap);
    } else if (sil === 'sailor_striped_smock') {
      // Boat-neck mariner smock with alternating stripes + wide sailor square collar in back & V-tie in front
      for (let dy = 1; dy <= 18; dy++) {
        const stripeCh = dy % 3 === 0 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY;
        torsoGrid.fillEllipticalRingY(cx, hy + dy, cz, 6.4 + dy * 0.07, 4.5 + dy * 0.03, 1.6, stripeCh, 1.02, MAT_CLOTH_WEAVE);
      }
      // Sailor flap collar & front kerchief knot
      torsoGrid.fillBox(cx - 6, hy + 15, cz - 6, cx + 6, hy + 19, cz - 4, DYE_CHANNEL_ACCENT, 1.08, MAT_CLOTH_WEAVE);
      torsoGrid.fillBox(cx - 2, hy + 11, cz + 5, cx + 2, hy + 16, cz + 6, DYE_CHANNEL_ACCENT, 1.06, MAT_CLOTH_WEAVE);
      torsoGrid.setChannelVoxel(cx, hy + 13, cz + 6, DYE_CHANNEL_HARDWARE_FIXED, 1.1, MAT_METAL_HARDWARE, hw.metalMain);
    } else if (sil === 'hunter_capelet_jacket') {
      // Layered rain-shedding shoulder capelet + cross-chest leather bandolier
      for (let dy = 13; dy <= 20; dy++) {
        const flare = 8.8 - (dy - 13) * 0.22;
        torsoGrid.fillEllipticalRingY(cx, hy + dy, cz, flare, 5.7 - (dy - 13) * 0.12, 1.8, dy === 13 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.02, MAT_CLOTH_WEAVE);
      }
      for (let d = 0; d <= 12; d++) {
        const bx = cx - 5 + Math.round(d * 0.8);
        const by = hy + 3 + d;
        torsoGrid.fillBox(bx, by, cz + 5, bx + 1, by + 1, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 0.98, MAT_LEATHER_CRAFT, hw.leatherStrap);
      }
      torsoGrid.fillBox(cx, hy + 9, cz + 6, cx + 1, hy + 10, cz + 6, DYE_CHANNEL_HARDWARE_FIXED, 1.15, MAT_METAL_HARDWARE, hw.metalBright);
    } else if (sil === 'coarse_patched_shirt') {
      // Homespun commoner / vagabond tunic with uneven hem, rope waist, and stitched cloth patches
      for (let dy = -2; dy <= 0; dy++) {
        torsoGrid.fillEllipticalRingY(cx, hy + dy, cz, 6.5, 4.5, 1.5, DYE_CHANNEL_PRIMARY, 0.94, MAT_CLOTH_WEAVE);
      }
      torsoGrid.fillBox(cx + 2, hy + 5, cz + 4, cx + 5, hy + 9, cz + 5, DYE_CHANNEL_ACCENT, 0.9, MAT_CLOTH_WEAVE);
      torsoGrid.fillBox(cx - 5, hy + 9, cz - 5, cx - 2, hy + 13, cz - 4, DYE_CHANNEL_ACCENT, 0.88, MAT_CLOTH_WEAVE);
      torsoGrid.clearBox(cx - 1, hy + 15, cz + 3, cx + 1, hy + 19, cz + 6);
    } else {
      // 'tunic' — Elven / adventurer split-skirt mid-thigh tunic with embroidered placket
      for (let dy = -4; dy <= 0; dy++) {
        torsoGrid.fillEllipticalRingY(cx, hy + dy, cz, 6.8 - dy * 0.2, 4.8, 1.5, dy === -4 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.0, MAT_CLOTH_WEAVE);
        torsoGrid.clearBox(cx - 7, hy + dy, cz - 1, cx - 5, hy + dy, cz + 1);
        torsoGrid.clearBox(cx + 5, hy + dy, cz - 1, cx + 7, hy + dy, cz + 1);
      }
      torsoGrid.fillBox(cx - 1, hy + 4, cz + 4, cx + 1, hy + 18, cz + 5, DYE_CHANNEL_ACCENT, 1.08, MAT_VELVET_SILK);
    }

    if (pats.has('stand_collar_pleats')) {
      torsoGrid.fillEllipticalRingY(cx, hy + 20, cz, 4.9, 4.6, 1.3, DYE_CHANNEL_ACCENT, 1.1, MAT_VELVET_SILK);
      torsoGrid.clearBox(cx - 1, hy + 20, cz + 3, cx + 1, hy + 20, cz + 6);
    }
    if (pats.has('fur_collar_trim')) {
      torsoGrid.fillEllipticalRingY(cx, hy + 19, cz, 7.6, 5.6, 2.1, DYE_CHANNEL_ACCENT, 1.06, MAT_FUR_FLEECE);
      torsoGrid.fillEllipticalRingY(cx, hy + 20, cz - 0.5, 6.8, 5.2, 2.0, DYE_CHANNEL_ACCENT, 1.1, MAT_FUR_FLEECE);
    }
    if (pats.has('cross_lacing')) {
      for (let dy = 8; dy <= 16; dy += 2) {
        torsoGrid.fillBox(cx - 1, hy + dy, cz + 5, cx + 1, hy + dy, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 1.0, MAT_LEATHER_CRAFT, hw.leatherStrap);
      }
    }

    applySurfacePatternsToGrid(torsoGrid, bp.patterns, hw);
    const torsoGeom = buildGreedyFashionBufferGeometry(
      torsoGrid,
      vs,
      { x: -cx * vs, y: -hy * vs, z: -cz * vs },
      bp.defaultPrimaryDye,
      bp.defaultAccentDye
    );

    // Sculpt articulated Left & Right Sleeves matching the coat silhouette
    const isShortRolled = sil === 'apron_vest' || sil === 'coarse_patched_shirt';
    const sleeveGrid = new FashionMicroVoxelGrid(14, 22, 14);
    const sx = 7;
    const syTop = 18;
    const sz = 7;
    const yBottom = isShortRolled ? 10 : 4;
    for (let y = yBottom; y <= syTop; y++) {
      const r = y >= syTop - 2 ? 3.5 : y === yBottom ? 3.2 : 2.9;
      const isCuff = y <= yBottom + 1;
      const ch =
        sil === 'apron_vest' ? DYE_CHANNEL_ACCENT :
        isCuff ? DYE_CHANNEL_ACCENT :
        sil === 'sailor_striped_smock' && y % 3 === 0 ? DYE_CHANNEL_ACCENT :
        DYE_CHANNEL_PRIMARY;
      sleeveGrid.fillEllipticalRingY(sx, y, sz, r, r, 1.35, ch, 1.02, pats.has('fur_collar_trim') && isCuff ? MAT_FUR_FLEECE : mainMat);
    }
    applySurfacePatternsToGrid(sleeveGrid, bp.patterns, hw);

    const leftSleeveGeom = buildGreedyFashionBufferGeometry(
      sleeveGrid,
      vs,
      { x: -sx * vs, y: -(syTop - 2) * vs, z: -sz * vs },
      bp.defaultPrimaryDye,
      bp.defaultAccentDye
    );
    const rightSleeveGeom = leftSleeveGeom.clone();
    rightSleeveGeom.userData = {
      ...leftSleeveGeom.userData,
      dyeBakeData: leftSleeveGeom.userData.dyeBakeData
    };
    // Ensure independent color buffer on right sleeve so per-mesh re-baking stays clean
    rightSleeveGeom.setAttribute(
      'color',
      new THREE.BufferAttribute(new Float32Array(leftSleeveGeom.getAttribute('color').array), 3)
    );

    return [
      { partName: 'torsoCoatMesh', targetPivot: 'torsoMesh', geometry: torsoGeom },
      { partName: 'leftSleeveMesh', targetPivot: 'leftArmPivot', geometry: leftSleeveGeom },
      { partName: 'rightSleeveMesh', targetPivot: 'rightArmPivot', geometry: rightSleeveGeom }
    ];
  }

  /**
   * Sculpt 4) `lower_outfit` -> `pelvisWaistMesh` (`torsoMesh`) + `leftTrouserMesh` (`leftLegPivot`) + `rightTrouserMesh` (`rightLegPivot`).
   */
  _sculptLowerOutfitParts(bp, hw, vs) {
    const sil = bp.silhouette || 'breeches';
    const pats = new Set(bp.patterns || []);
    const clothMat = sil === 'nomad_riding_chaps' ? MAT_LEATHER_CRAFT : sil === 'pleated_skirt' ? MAT_VELVET_SILK : MAT_CLOTH_WEAVE;

    // Pelvis / Hip Skirt-Yoke Mesh
    const pelvisGrid = new FashionMicroVoxelGrid(24, 18, 20);
    const pcx = 12;
    const phy = 13;
    const pcz = 10;

    for (let dy = -3; dy <= 1; dy++) {
      pelvisGrid.fillEllipticalRingY(pcx, phy + dy, pcz, 6.3, 4.4, 1.6, dy === 1 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.0, clothMat);
    }

    if (sil === 'pleated_skirt') {
      // Flowing A-line pleated upper skirt bell with vertical box-pleats!
      for (let dy = -11; dy <= -3; dy++) {
        const flare = 6.4 + (-3 - dy) * 0.42;
        const rz = 4.5 + (-3 - dy) * 0.34;
        const iy = phy + dy;
        const x0 = Math.max(0, Math.floor(pcx - flare - 1));
        const x1 = Math.min(pelvisGrid.sx - 1, Math.ceil(pcx + flare + 1));
        const z0 = Math.max(0, Math.floor(pcz - rz - 1));
        const z1 = Math.min(pelvisGrid.sz - 1, Math.ceil(pcz + rz + 1));
        for (let z = z0; z <= z1; z++) {
          for (let x = x0; x <= x1; x++) {
            const ang = Math.atan2(z - pcz, x - pcx);
            const pleat = Math.sin(ang * 10) * 0.45;
            const rNorm = Math.hypot((x - pcx) / (flare + pleat), (z - pcz) / (rz + pleat));
            if (rNorm <= 1.0 && rNorm >= 0.72) {
              const isHem = dy === -11;
              const isCrease = Math.sin(ang * 10) < -0.2;
              pelvisGrid.setChannelVoxel(
                x,
                iy,
                z,
                isHem ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY,
                isCrease ? 0.84 : 1.06,
                MAT_VELVET_SILK
              );
            }
          }
        }
      }
    }

    applySurfacePatternsToGrid(pelvisGrid, bp.patterns, hw);
    const pelvisGeom = buildGreedyFashionBufferGeometry(
      pelvisGrid,
      vs,
      { x: -pcx * vs, y: -phy * vs, z: -pcz * vs },
      bp.defaultPrimaryDye,
      bp.defaultAccentDye
    );

    // Articulated Left & Right Trouser / Lower-Skirt Panels
    const legGrid = new FashionMicroVoxelGrid(14, 22, 14);
    const lx = 7;
    const lyHip = 19;
    const lz = 7;

    const yAnkle =
      sil === 'breeches' ? 7 :
      sil === 'ragged_rolled_linen_pants' ? 6 :
      4;

    for (let y = yAnkle; y <= lyHip - 1; y++) {
      let rad =
        sil === 'sailor_wide_trousers' ? 3.55 :
        sil === 'pleated_skirt' ? 3.7 - (y - yAnkle) * 0.05 :
        sil === 'breeches' ? (y <= 9 ? 2.75 : 3.25) :
        3.1;
      const isCuff = y <= yAnkle + 1;
      const ch = isCuff ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY;
      legGrid.fillEllipticalRingY(lx, y, lz, rad, rad, 1.35, ch, 1.0, clothMat);
    }

    if (sil === 'work_kneepad_pants') {
      // Reinforced oil-tanned leather kneepads + brass rivets
      legGrid.fillBox(lx - 2, 10, lz + 2, lx + 2, 13, lz + 3, DYE_CHANNEL_HARDWARE_FIXED, 0.96, MAT_LEATHER_CRAFT, hw.leatherStrap);
      legGrid.setChannelVoxel(lx - 2, 12, lz + 3, DYE_CHANNEL_HARDWARE_FIXED, 1.14, MAT_METAL_HARDWARE, hw.metalBright);
      legGrid.setChannelVoxel(lx + 2, 12, lz + 3, DYE_CHANNEL_HARDWARE_FIXED, 1.14, MAT_METAL_HARDWARE, hw.metalBright);
    } else if (sil === 'nomad_riding_chaps') {
      // Inner-leg suede saddle reinforcement + side embroidered stripe
      for (let y = yAnkle + 1; y <= lyHip - 2; y++) {
        legGrid.setChannelVoxel(lx + 3, y, lz, DYE_CHANNEL_ACCENT, 1.08, MAT_VELVET_SILK);
      }
    }

    applySurfacePatternsToGrid(legGrid, bp.patterns, hw);
    const leftLegGeom = buildGreedyFashionBufferGeometry(
      legGrid,
      vs,
      { x: -lx * vs, y: -19 * HEROIC_RIG_VOXEL_M, z: -lz * vs },
      bp.defaultPrimaryDye,
      bp.defaultAccentDye
    );
    const rightLegGeom = leftLegGeom.clone();
    rightLegGeom.userData = {
      ...leftLegGeom.userData,
      dyeBakeData: leftLegGeom.userData.dyeBakeData
    };
    rightLegGeom.setAttribute(
      'color',
      new THREE.BufferAttribute(new Float32Array(leftLegGeom.getAttribute('color').array), 3)
    );

    return [
      { partName: 'pelvisWaistMesh', targetPivot: 'torsoMesh', geometry: pelvisGeom },
      { partName: 'leftTrouserMesh', targetPivot: 'leftLegPivot', geometry: leftLegGeom },
      { partName: 'rightTrouserMesh', targetPivot: 'rightLegPivot', geometry: rightLegGeom }
    ];
  }

  /**
   * Sculpt 5) `footwear_shoes` -> `leftBootMesh` (`leftLegPivot`) + `rightBootMesh` (`rightLegPivot`), grounded at y = 0 outsole!
   */
  _sculptFootwearParts(bp, hw, vs) {
    const grid = new FashionMicroVoxelGrid(14, 18, 18);
    const lx = 7;
    const lz = 7;
    const sil = bp.silhouette || 'deerskin_ankle_boots';
    const bootMat = sil === 'woven_straw_sandals' ? MAT_STRAW_BAMBOO : MAT_LEATHER_CRAFT;

    // 1. Outsole with physical instep arch gap (z = 6 left empty at y = 0) — ALWAYS hardwareFixedChannel so dyeing boots doesn't turn soles neon!
    for (let z = 4; z <= 13; z++) {
      for (let x = lx - 2; x <= lx + 2; x++) {
        const isCorner = (z === 4 || z === 13) && Math.abs(x - lx) === 2;
        if (isCorner) continue;
        if (z !== 6) {
          grid.setChannelVoxel(x, 0, z, DYE_CHANNEL_HARDWARE_FIXED, 0.85, sil === 'woven_straw_sandals' ? MAT_STRAW_BAMBOO : MAT_LEATHER_CRAFT, sil === 'woven_straw_sandals' ? hw.woodFrame : hw.soleDark);
        }
      }
    }

    if (sil === 'woven_straw_sandals') {
      // Woven straw footbed + dyed cloth criss-cross toe & ankle straps
      grid.fillBox(lx - 2, 1, 5, lx + 2, 1, 12, DYE_CHANNEL_HARDWARE_FIXED, 1.02, MAT_STRAW_BAMBOO, hw.woodFrame);
      grid.fillBox(lx - 2, 2, 9, lx + 2, 2, 10, DYE_CHANNEL_PRIMARY, 1.06, MAT_CLOTH_WEAVE);
      grid.fillBox(lx - 2, 2, 5, lx + 2, 4, 6, DYE_CHANNEL_ACCENT, 1.04, MAT_CLOTH_WEAVE);
      grid.fillEllipticalRingY(lx, 5, lz, 2.8, 2.8, 1.1, DYE_CHANNEL_PRIMARY, 1.04, MAT_CLOTH_WEAVE);
    } else if (sil === 'brogue_dress_shoes') {
      // Low-cut polished court dress shoes + gilded tongue buckle
      grid.fillBox(lx - 2, 1, 4, lx + 2, 3, 12, DYE_CHANNEL_PRIMARY, 1.04, MAT_LEATHER_CRAFT);
      grid.fillBox(lx - 1, 2, 12, lx + 1, 2, 13, DYE_CHANNEL_PRIMARY, 1.08, MAT_LEATHER_CRAFT);
      grid.fillBox(lx - 2, 3, 8, lx + 2, 4, 10, DYE_CHANNEL_ACCENT, 1.06, MAT_VELVET_SILK);
      grid.fillBox(lx - 1, 3, 10, lx + 1, 4, 11, DYE_CHANNEL_HARDWARE_FIXED, 1.18, MAT_METAL_HARDWARE, hw.metalBright);
    } else if (sil === 'cavalier_cuffed_boots') {
      // Tall riding boots up to knee + flared folded cuff + heel spur strap
      grid.fillBox(lx - 2, 1, 4, lx + 2, 3, 12, DYE_CHANNEL_PRIMARY, 1.02, bootMat);
      for (let y = 4; y <= 11; y++) {
        grid.fillEllipticalRingY(lx, y, lz, 3.0, 3.1, 1.35, DYE_CHANNEL_PRIMARY, 1.0, bootMat);
      }
      // Flared folded top cuff
      for (let y = 10; y <= 13; y++) {
        grid.fillEllipticalRingY(lx, y, lz, 3.6, 3.7, 1.3, DYE_CHANNEL_ACCENT, 1.08, MAT_FUR_FLEECE);
      }
      grid.fillBox(lx - 3, 2, 4, lx + 3, 2, 7, DYE_CHANNEL_HARDWARE_FIXED, 1.0, MAT_LEATHER_CRAFT, hw.leatherStrap);
      grid.setChannelVoxel(lx, 2, 3, DYE_CHANNEL_HARDWARE_FIXED, 1.18, MAT_METAL_HARDWARE, hw.metalBright);
    } else if (sil === 'riveted_artisan_boots') {
      // Heavy steel-capped & riveted work boots
      grid.fillBox(lx - 2, 1, 4, lx + 2, 4, 12, DYE_CHANNEL_PRIMARY, 0.98, bootMat);
      // Metal toe cap
      grid.fillBox(lx - 2, 1, 11, lx + 2, 3, 13, DYE_CHANNEL_HARDWARE_FIXED, 1.08, MAT_METAL_HARDWARE, hw.metalMain);
      for (let y = 4; y <= 8; y++) {
        grid.fillEllipticalRingY(lx, y, lz, 3.15, 3.2, 1.4, y === 8 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 0.98, bootMat);
      }
      grid.setChannelVoxel(lx - 3, 6, lz + 1, DYE_CHANNEL_HARDWARE_FIXED, 1.15, MAT_METAL_HARDWARE, hw.metalBright);
      grid.setChannelVoxel(lx + 3, 6, lz + 1, DYE_CHANNEL_HARDWARE_FIXED, 1.15, MAT_METAL_HARDWARE, hw.metalBright);
    } else {
      // 'deerskin_ankle_boots'
      grid.fillBox(lx - 2, 1, 4, lx + 2, 3, 12, DYE_CHANNEL_PRIMARY, 1.02, bootMat);
      for (let y = 4; y <= 7; y++) {
        grid.fillEllipticalRingY(lx, y, lz, 2.9, 3.0, 1.3, y === 7 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.03, bootMat);
      }
      // Front lacing
      for (let y = 3; y <= 6; y++) {
        grid.setChannelVoxel(lx, y, lz + 3, DYE_CHANNEL_ACCENT, 1.08, MAT_CLOTH_WEAVE);
      }
    }

    applySurfacePatternsToGrid(grid, bp.patterns, hw);
    const leftBootGeom = buildGreedyFashionBufferGeometry(
      grid,
      vs,
      { x: -lx * vs, y: -19 * HEROIC_RIG_VOXEL_M, z: -lz * vs },
      bp.defaultPrimaryDye,
      bp.defaultAccentDye
    );
    const rightBootGeom = leftBootGeom.clone();
    rightBootGeom.userData = {
      ...leftBootGeom.userData,
      dyeBakeData: leftBootGeom.userData.dyeBakeData
    };
    rightBootGeom.setAttribute(
      'color',
      new THREE.BufferAttribute(new Float32Array(leftBootGeom.getAttribute('color').array), 3)
    );

    return [
      { partName: 'leftBootMesh', targetPivot: 'leftLegPivot', geometry: leftBootGeom },
      { partName: 'rightBootMesh', targetPivot: 'rightLegPivot', geometry: rightBootGeom }
    ];
  }

  /**
   * Sculpt 6) `cloak_backpiece` on `capePivot` (shoulder-back origin `(0, 0, 0)` hanging down `-Y`).
   */
  _sculptCloakBackpieceParts(bp, hw, vs) {
    const grid = new FashionMicroVoxelGrid(26, 32, 18);
    const cx = 13;
    const topY = 28;
    const topZ = 12;
    const sil = bp.silhouette || 'short_travel_cloak';

    if (sil === 'herbalist_bamboo_basket') {
      // Hollow 3D woven bamboo back-basket + leather shoulder straps + dyed cloth bundle & green herb sprigs!
      for (let y = 12; y <= 25; y++) {
        const rad = 4.6 + (y - 12) * 0.12;
        const isBand = y === 13 || y === 19 || y === 25;
        grid.fillEllipticalRingY(
          cx,
          y,
          topZ - 4,
          rad,
          rad * 0.82,
          1.35,
          isBand ? DYE_CHANNEL_PRIMARY : DYE_CHANNEL_HARDWARE_FIXED,
          1.02,
          MAT_STRAW_BAMBOO,
          hw.woodFrame
        );
      }
      grid.fillEllipticalDiscY(cx, 12, topZ - 4, 4.5, 3.6, DYE_CHANNEL_HARDWARE_FIXED, 0.92, MAT_STRAW_BAMBOO, hw.woodFrame);
      // Rolled cloth bedroll tied atop basket (primary + accent)
      grid.fillBox(cx - 5, 25, topZ - 6, cx + 5, 28, topZ - 3, DYE_CHANNEL_PRIMARY, 1.05, MAT_CLOTH_WEAVE);
      grid.fillBox(cx - 3, 25, topZ - 6, cx - 2, 28, topZ - 3, DYE_CHANNEL_ACCENT, 1.1, MAT_CLOTH_WEAVE);
      grid.fillBox(cx + 2, 25, topZ - 6, cx + 3, 28, topZ - 3, DYE_CHANNEL_ACCENT, 1.1, MAT_CLOTH_WEAVE);
      // Fresh green herb sprigs sticking out of basket mouth
      grid.fillBox(cx - 2, 26, topZ - 5, cx + 2, 30, topZ - 4, DYE_CHANNEL_HARDWARE_FIXED, 1.08, MAT_CLOTH_WEAVE, '#58a846');
      // Shoulder straps
      grid.fillBox(cx - 4, 15, topZ - 1, cx - 3, 27, topZ + 1, DYE_CHANNEL_HARDWARE_FIXED, 0.96, MAT_LEATHER_CRAFT, hw.leatherStrap);
      grid.fillBox(cx + 3, 15, topZ - 1, cx + 4, 27, topZ + 1, DYE_CHANNEL_HARDWARE_FIXED, 0.96, MAT_LEATHER_CRAFT, hw.leatherStrap);
    } else if (sil === 'bard_lute_shawl') {
      // Asymmetrical troubadour half-cape + diagonal sculpted wooden lute body & neck on back!
      for (let dy = 0; dy <= 16; dy++) {
        const y = topY - dy;
        const w = 5 + Math.floor(dy * 0.35);
        for (let x = cx - w; x <= cx + 3; x++) {
          const zWave = topZ - 2 - Math.floor(dy * 0.18) + ((x + dy) % 3 === 0 ? -1 : 0);
          const isTrim = dy === 16 || x === cx - w || x === cx + 3;
          grid.setChannelVoxel(x, y, zWave, isTrim ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.04, MAT_VELVET_SILK);
        }
      }
      // Sculpted Lute slung diagonally across right-back
      for (let ly = 13; ly <= 21; ly++) {
        for (let lx = cx + 1; lx <= cx + 7; lx++) {
          const d = Math.hypot((lx - (cx + 4)) / 3.2, (ly - 17) / 4.2);
          if (d <= 1.0) {
            grid.fillBox(lx, ly, topZ - 6, lx, ly, topZ - 4, DYE_CHANNEL_HARDWARE_FIXED, 1.04, MAT_STRAW_BAMBOO, hw.woodFrame);
          }
        }
      }
      // Lute neck & tuning peghead
      for (let i = 0; i < 8; i++) {
        grid.fillBox(cx + 3 - Math.floor(i * 0.4), 21 + i, topZ - 5, cx + 4 - Math.floor(i * 0.4), 21 + i, topZ - 4, DYE_CHANNEL_HARDWARE_FIXED, 0.95, MAT_LEATHER_CRAFT, hw.leatherStrap);
      }
      grid.setChannelVoxel(cx + 4, 17, topZ - 3, DYE_CHANNEL_HARDWARE_FIXED, 1.15, MAT_METAL_HARDWARE, hw.metalBright);
    } else if (sil === 'swallowtail_dress_cape') {
      // Divided twin-tail ceremonial cape with gold clasp & embroidered edges
      for (let dy = 0; dy <= 23; dy++) {
        const y = topY - dy;
        const halfW = Math.min(10, 6 + Math.floor(dy * 0.22));
        const splitGap = dy >= 12 ? Math.min(3, Math.floor((dy - 11) * 0.35)) : 0;
        for (let x = cx - halfW; x <= cx + halfW; x++) {
          if (splitGap > 0 && Math.abs(x - cx) < splitGap) continue;
          const foldZ = topZ - 1 - Math.floor(dy * 0.16) - (Math.abs(x - cx) % 4 === 0 ? 1 : 0);
          const isBorder = dy === 23 || Math.abs(x - cx) === halfW || (splitGap > 0 && Math.abs(x - cx) === splitGap);
          grid.fillBox(x, y, foldZ, x, y, foldZ + 1, isBorder ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.03, MAT_VELVET_SILK);
        }
      }
      grid.fillBox(cx - 5, topY, topZ, cx + 5, topY + 1, topZ + 2, DYE_CHANNEL_ACCENT, 1.08, MAT_VELVET_SILK);
      grid.setChannelVoxel(cx - 4, topY + 1, topZ + 2, DYE_CHANNEL_HARDWARE_FIXED, 1.18, MAT_METAL_HARDWARE, hw.metalBright);
      grid.setChannelVoxel(cx + 4, topY + 1, topZ + 2, DYE_CHANNEL_HARDWARE_FIXED, 1.18, MAT_METAL_HARDWARE, hw.metalBright);
    } else if (sil === 'fur_collared_greatcoat_cape') {
      // Plush heavy fur shoulder mantle + full winter floor-length pleated great-cloak
      for (let y = topY - 3; y <= topY + 2; y++) {
        grid.fillBox(cx - 8, y, topZ - 3, cx + 8, y, topZ + 2, DYE_CHANNEL_ACCENT, 1.06, MAT_FUR_FLEECE);
      }
      for (let dy = 3; dy <= 25; dy++) {
        const y = topY - dy;
        const halfW = Math.min(11, 7 + Math.floor(dy * 0.2));
        for (let x = cx - halfW; x <= cx + halfW; x++) {
          const pleat = Math.abs(x - cx) % 3 === 0 ? -1 : 0;
          const z = topZ - 2 - Math.floor(dy * 0.15) + pleat;
          const ch = dy >= 24 ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY;
          grid.fillBox(x, y, z, x, y, z + 1, ch, pleat < 0 ? 0.9 : 1.04, MAT_CLOTH_WEAVE);
        }
      }
      grid.fillBox(cx - 1, topY, topZ + 2, cx + 1, topY + 1, topZ + 3, DYE_CHANNEL_HARDWARE_FIXED, 1.16, MAT_METAL_HARDWARE, hw.metalBright);
    } else {
      // 'short_travel_cloak' or 'patchwork_vagabond_mantle'
      const len = sil === 'patchwork_vagabond_mantle' ? 18 : 15;
      for (let dy = 0; dy <= len; dy++) {
        const y = topY - dy;
        const halfW = Math.min(9, 6 + Math.floor(dy * 0.2));
        for (let x = cx - halfW; x <= cx + halfW; x++) {
          if (sil === 'patchwork_vagabond_mantle' && dy === len && (x * 5) % 3 === 0) continue;
          const z = topZ - 1 - Math.floor(dy * 0.16) - ((x + cx) % 4 === 0 ? 1 : 0);
          const isEdge = dy === len || Math.abs(x - cx) === halfW;
          grid.fillBox(x, y, z, x, y, z + 1, isEdge ? DYE_CHANNEL_ACCENT : DYE_CHANNEL_PRIMARY, 1.0, MAT_CLOTH_WEAVE);
        }
      }
      grid.setChannelVoxel(cx, topY, topZ + 2, DYE_CHANNEL_HARDWARE_FIXED, 1.14, MAT_METAL_HARDWARE, hw.metalMain);
    }

    applySurfacePatternsToGrid(grid, bp.patterns, hw);
    const geom = buildGreedyFashionBufferGeometry(
      grid,
      vs,
      { x: -cx * vs, y: -topY * vs, z: -topZ * vs },
      bp.defaultPrimaryDye,
      bp.defaultAccentDye
    );
    return [{ partName: 'cloakBackpieceMesh', targetPivot: 'capePivot', geometry: geom }];
  }

  /**
   * Sculpt 7) `waist_ornament` on `torsoMesh` around waist height (`y ~ 1..3 * 0.036m`).
   */
  _sculptWaistOrnamentParts(bp, hw, vs) {
    const grid = new FashionMicroVoxelGrid(24, 16, 20);
    const cx = 12;
    const wy = 11;
    const cz = 10;
    const sil = bp.silhouette || 'brass_buckle_belt';

    // Base waist belt / silk sash ring
    const beltMat = sil === 'embroidered_sachet_pouch' || sil === 'jade_tassel_pendant' ? MAT_VELVET_SILK : MAT_LEATHER_CRAFT;
    grid.fillEllipticalRingY(cx, wy, cz, 6.7, 4.8, 1.35, DYE_CHANNEL_PRIMARY, 1.0, beltMat);
    grid.fillEllipticalRingY(cx, wy + 1, cz, 6.7, 4.8, 1.35, sil === 'brass_buckle_belt' ? DYE_CHANNEL_PRIMARY : DYE_CHANNEL_ACCENT, 1.04, beltMat);

    // Front centerpiece buckle (ALWAYS hardwareFixedChannel!)
    grid.fillBox(cx - 2, wy, cz + 4, cx + 2, wy + 2, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 1.16, MAT_METAL_HARDWARE, hw.metalBright);
    grid.setChannelVoxel(cx, wy + 1, cz + 5, DYE_CHANNEL_HARDWARE_FIXED, 0.92, MAT_LEATHER_CRAFT, hw.leatherStrap);

    if (sil === 'embroidered_sachet_pouch') {
      // Plump embroidered brocade sachet + hanging silk tassel at right hip
      grid.fillBox(cx + 6, wy - 4, cz + 1, cx + 8, wy - 1, cz + 3, DYE_CHANNEL_PRIMARY, 1.06, MAT_VELVET_SILK);
      grid.fillBox(cx + 6, wy - 1, cz + 1, cx + 8, wy, cz + 3, DYE_CHANNEL_ACCENT, 1.1, MAT_VELVET_SILK);
      grid.fillBox(cx + 7, wy - 7, cz + 2, cx + 7, wy - 5, cz + 2, DYE_CHANNEL_ACCENT, 1.08, MAT_VELVET_SILK);
    } else if (sil === 'pewter_hip_flask') {
      // Curved metal tavern hip flask + cork stopper + leather strap at left hip
      grid.fillBox(cx - 8, wy - 5, cz, cx - 6, wy - 1, cz + 3, DYE_CHANNEL_HARDWARE_FIXED, 1.1, MAT_METAL_HARDWARE, hw.metalMain);
      grid.fillBox(cx - 8, wy - 3, cz, cx - 6, wy - 2, cz + 3, DYE_CHANNEL_ACCENT, 1.02, MAT_LEATHER_CRAFT);
      grid.setChannelVoxel(cx - 7, wy, cz + 1, DYE_CHANNEL_HARDWARE_FIXED, 1.0, MAT_STRAW_BAMBOO, hw.woodFrame);
    } else if (sil === 'jade_tassel_pendant') {
      // Carved jade ring medallion (fixed jade green) + braided dyed silk sword-tassel cords
      grid.fillBox(cx - 7, wy - 3, cz + 1, cx - 6, wy - 1, cz + 3, DYE_CHANNEL_HARDWARE_FIXED, 1.16, MAT_GEM_EMISSIVE, hw.gemLens);
      grid.setChannelVoxel(cx - 7, wy, cz + 2, DYE_CHANNEL_HARDWARE_FIXED, 1.14, MAT_METAL_HARDWARE, hw.metalBright);
      for (let ty = wy - 8; ty <= wy - 4; ty++) {
        grid.setChannelVoxel(cx - 7, ty, cz + 1, DYE_CHANNEL_ACCENT, 1.08, MAT_VELVET_SILK);
        grid.setChannelVoxel(cx - 7, ty, cz + 3, DYE_CHANNEL_PRIMARY, 1.04, MAT_VELVET_SILK);
      }
    } else if (sil === 'shopkeeper_mini_abacus') {
      // Carved wooden merchant abacus frame with brass bead rods hanging at right hip!
      grid.fillBox(cx + 6, wy - 6, cz - 1, cx + 7, wy - 1, cz + 3, DYE_CHANNEL_HARDWARE_FIXED, 0.96, MAT_STRAW_BAMBOO, hw.woodFrame);
      for (let r = wy - 5; r <= wy - 2; r++) {
        grid.setChannelVoxel(cx + 7, r, cz, DYE_CHANNEL_HARDWARE_FIXED, 1.18, MAT_METAL_HARDWARE, hw.metalBright);
        grid.setChannelVoxel(cx + 7, r, cz + 2, DYE_CHANNEL_HARDWARE_FIXED, 1.18, MAT_METAL_HARDWARE, hw.metalBright);
      }
      grid.fillBox(cx + 6, wy - 1, cz + 1, cx + 7, wy + 1, cz + 1, DYE_CHANNEL_ACCENT, 1.08, MAT_VELVET_SILK);
    } else if (sil === 'artisan_tool_holster') {
      // Leather utility pouch + forged iron mini-tongs/shears handle at hip
      grid.fillBox(cx + 6, wy - 5, cz - 1, cx + 8, wy - 1, cz + 2, DYE_CHANNEL_PRIMARY, 0.96, MAT_LEATHER_CRAFT);
      grid.fillBox(cx + 7, wy - 1, cz, cx + 7, wy + 2, cz + 1, DYE_CHANNEL_HARDWARE_FIXED, 1.1, MAT_METAL_HARDWARE, hw.metalMain);
    }

    applySurfacePatternsToGrid(grid, bp.patterns, hw);
    const geom = buildGreedyFashionBufferGeometry(
      grid,
      vs,
      { x: -cx * vs, y: 2 * HEROIC_RIG_VOXEL_M - wy * vs, z: -cz * vs },
      bp.defaultPrimaryDye,
      bp.defaultAccentDye
    );
    return [{ partName: 'waistOrnamentMesh', targetPivot: 'torsoMesh', geometry: geom }];
  }

  /**
   * Compiles or retrieves cached bind-pose prototype part geometries for a garment blueprint
   * prior to character-specific shell offset fitting and per-instance dyeing.
   */
  compilePrototypePartSpecs(blueprint) {
    if (!blueprint || !blueprint.slot || !FASHION_SLOTS_7[blueprint.slot]) {
      throw new Error(`Invalid fashion garment blueprint or unknown slot: ${blueprint?.slot}`);
    }
    const vs = Number(blueprint.voxelSize || this.voxelSize);
    const hwKey = HARDWARE_PALETTES[blueprint.hardwarePalette] ? blueprint.hardwarePalette : 'antique_brass';
    const patsKey = Array.isArray(blueprint.patterns) ? [...blueprint.patterns].sort().join(',') : '';
    const cacheKey = `${blueprint.slot}|${blueprint.silhouette || 'tunic'}|${patsKey}|${hwKey}|${vs.toFixed(4)}`;

    if (this._prototypeVolumeCache.has(cacheKey)) {
      return this._prototypeVolumeCache.get(cacheKey);
    }

    const hw = this._resolveHardwarePalette(blueprint);
    const neutralBp = {
      ...blueprint,
      defaultPrimaryDye: blueprint.defaultPrimaryDye || 'dye_raw_flax_oat',
      defaultAccentDye: blueprint.defaultAccentDye || 'dye_turmeric_dark_gold'
    };

    let partSpecs = [];
    switch (blueprint.slot) {
      case 'headwear_hat':
        partSpecs = this._sculptHeadwearParts(neutralBp, hw, vs);
        break;
      case 'face_accessory':
        partSpecs = this._sculptFaceAccessoryParts(neutralBp, hw, vs);
        break;
      case 'upper_outfit':
        partSpecs = this._sculptUpperOutfitParts(neutralBp, hw, vs);
        break;
      case 'lower_outfit':
        partSpecs = this._sculptLowerOutfitParts(neutralBp, hw, vs);
        break;
      case 'footwear_shoes':
        partSpecs = this._sculptFootwearParts(neutralBp, hw, vs);
        break;
      case 'cloak_backpiece':
        partSpecs = this._sculptCloakBackpieceParts(neutralBp, hw, vs);
        break;
      case 'waist_ornament':
        partSpecs = this._sculptWaistOrnamentParts(neutralBp, hw, vs);
        break;
      default:
        throw new Error(`Unhandled fashion slot: ${blueprint.slot}`);
    }

    const frozenSpecs = Object.freeze(partSpecs.map((s) => Object.freeze({ ...s })));
    this._prototypeVolumeCache.set(cacheKey, frozenSpecs);
    return frozenSpecs;
  }

  /**
   * Compiles any declarative garment blueprint into a multi-part `THREE.Group` of stepped
   * greedy-merged micro-voxel `THREE.Mesh` nodes with dual-channel dye support.
   */
  compileGarmentGroup3D(blueprint, dyeOverrides = null) {
    if (!blueprint || !blueprint.slot || !FASHION_SLOTS_7[blueprint.slot]) {
      throw new Error(`Invalid fashion garment blueprint or unknown slot: ${blueprint?.slot}`);
    }
    const vs = Number(blueprint.voxelSize || this.voxelSize);
    const hw = this._resolveHardwarePalette(blueprint);
    const primaryDyeId = dyeOverrides?.primaryDyeId || blueprint.defaultPrimaryDye || 'dye_raw_flax_oat';
    const accentDyeId = dyeOverrides?.accentDyeId || blueprint.defaultAccentDye || 'dye_turmeric_dark_gold';

    const effectiveBp = {
      ...blueprint,
      defaultPrimaryDye: primaryDyeId,
      defaultAccentDye: accentDyeId
    };

    let partSpecs = [];
    switch (blueprint.slot) {
      case 'headwear_hat':
        partSpecs = this._sculptHeadwearParts(effectiveBp, hw, vs);
        break;
      case 'face_accessory':
        partSpecs = this._sculptFaceAccessoryParts(effectiveBp, hw, vs);
        break;
      case 'upper_outfit':
        partSpecs = this._sculptUpperOutfitParts(effectiveBp, hw, vs);
        break;
      case 'lower_outfit':
        partSpecs = this._sculptLowerOutfitParts(effectiveBp, hw, vs);
        break;
      case 'footwear_shoes':
        partSpecs = this._sculptFootwearParts(effectiveBp, hw, vs);
        break;
      case 'cloak_backpiece':
        partSpecs = this._sculptCloakBackpieceParts(effectiveBp, hw, vs);
        break;
      case 'waist_ornament':
        partSpecs = this._sculptWaistOrnamentParts(effectiveBp, hw, vs);
        break;
      default:
        throw new Error(`Unhandled fashion slot: ${blueprint.slot}`);
    }

    const mat = getSharedFashionVoxelMaterial();
    const group = new THREE.Group();
    group.name = `FashionGarment_${blueprint.id}`;
    const meshes = [];
    let totalTriangles = 0;
    let totalVertices = 0;

    for (const spec of partSpecs) {
      const mesh = new THREE.Mesh(spec.geometry, mat);
      mesh.name = `${blueprint.id}__${spec.partName}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.isFashionGarmentPart = true;
      mesh.userData.garmentId = blueprint.id;
      mesh.userData.slot = blueprint.slot;
      mesh.userData.targetPivot = spec.targetPivot;
      group.add(mesh);
      meshes.push(mesh);
      totalTriangles += Number(spec.geometry.userData.triangleCount || 0);
      totalVertices += Number(spec.geometry.getAttribute('position')?.count || 0);
    }

    group.userData.isFashionGarmentGroup = true;
    group.userData.garmentId = blueprint.id;
    group.userData.nameZh = blueprint.nameZh;
    group.userData.slot = blueprint.slot;
    group.userData.silhouette = blueprint.silhouette;
    group.userData.primaryDyeId = resolveFashionDyeEntry(primaryDyeId).id;
    group.userData.accentDyeId = resolveFashionDyeEntry(accentDyeId).id;
    group.userData.totalTriangles = totalTriangles;
    group.userData.totalVertices = totalVertices;
    group.userData.partMeshes = meshes;

    return group;
  }
}

export const SHARED_FASHION_PATTERN_COMPILER = new FashionVoxelPatternCompiler3D();

/* ============================================================================
 * 5. HOT-SWAPPABLE GARMENT REGISTRY (`registerFashionGarment` / `registerFashionPack`)
 * ========================================================================== */

const _fashionGarmentMutableMap = new Map();

function normalizeAcquisitionRoute(route, garmentId) {
  const chId = route?.channelType || route?.channelId;
  if (!chId || !FASHION_ACQUISITION_CHANNELS_6[chId]) {
    throw new Error(`[WardrobeFashion] Garment "${garmentId}" specifies unknown acquisition channel "${chId}"`);
  }
  const meta = FASHION_ACQUISITION_CHANNELS_6[chId];
  return Object.freeze({
    channelType: chId,
    channelLabelZh: meta.nameZh,
    requiredAnchorType: meta.requiredAnchorType,
    maxDistanceM: meta.maxDistanceM,
    priceGp: Math.max(0, Math.round(Number(route.priceGp ?? 35))),
    startingBidGp: route.startingBidGp ? Math.round(Number(route.startingBidGp)) : undefined,
    factionId: route.factionId || undefined,
    requiredDemeanor: route.requiredDemeanor || undefined,
    craftRecipe: route.craftRecipe ? Object.freeze({ ...route.craftRecipe }) : undefined,
    milestoneId: route.milestoneId || undefined,
    locationHintZh: String(route.locationHintZh || meta.descriptionZh)
  });
}

/**
 * One-call declarative registration API for adding new garments or mod packs at any time.
 */

function deriveCanonicalGarmentFitMetadata(slotId, silhouette, patternsList, explicitBp = {}) {
  const pats = new Set(patternsList || []);
  let shellLayer = 'L2';
  let shellOffsetMeters = 0.023;
  let coverage = [];
  let preserve = ['NECK'];
  let requiredBones = ['chest'];
  let incompatibleTags = [];

  if (slotId === 'headwear_hat') {
    requiredBones = ['head', 'neck'];
    coverage = [];
    preserve = ['NECK'];
    if (silhouette === 'wide_feather_hat') {
      shellLayer = 'L4';
      shellOffsetMeters = 0.060;
    } else if (silhouette === 'straw_kasa') {
      shellLayer = 'L4';
      shellOffsetMeters = 0.064;
    } else if (pats.has('tall_wizard_spire')) {
      shellLayer = 'L4';
      shellOffsetMeters = 0.056;
    } else if (silhouette === 'tricorn_hat') {
      shellLayer = 'L3';
      shellOffsetMeters = 0.040;
    } else if (silhouette === 'nomad_fur_ushanka') {
      shellLayer = 'L3';
      shellOffsetMeters = 0.036;
    } else if (silhouette === 'hood_cowl') {
      shellLayer = 'L2';
      shellOffsetMeters = 0.024;
    } else if (silhouette === 'coronet_circlet') {
      shellLayer = 'L2';
      shellOffsetMeters = 0.020;
    } else {
      shellLayer = 'L2';
      shellOffsetMeters = 0.022;
    }
  } else if (slotId === 'face_accessory') {
    requiredBones = ['head'];
    coverage = [];
    preserve = ['NECK'];
    shellLayer = 'L1';
    if (silhouette === 'windproof_goggles' || silhouette === 'masquerade_half_mask') {
      shellOffsetMeters = 0.014;
    } else if (silhouette === 'silk_face_veil') {
      shellOffsetMeters = 0.013;
    } else {
      shellOffsetMeters = 0.011;
    }
  } else if (slotId === 'upper_outfit') {
    requiredBones = ['pelvis', 'spine', 'chest', 'neck', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'];
    if (silhouette === 'coarse_patched_shirt') {
      shellLayer = 'L1';
      shellOffsetMeters = 0.012;
      coverage = ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'];
      preserve = ['NECK', 'FOREARM_L', 'FOREARM_R', 'HAND_L', 'HAND_R'];
    } else if (silhouette === 'sailor_striped_smock') {
      shellLayer = 'L1';
      shellOffsetMeters = 0.014;
      coverage = ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'];
      preserve = ['NECK', 'HAND_L', 'HAND_R'];
    } else if (silhouette === 'apron_vest') {
      shellLayer = 'L2';
      shellOffsetMeters = 0.026;
      coverage = ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'];
      preserve = ['NECK', 'FOREARM_L', 'FOREARM_R', 'HAND_L', 'HAND_R'];
    } else if (silhouette === 'hunter_capelet_jacket') {
      shellLayer = 'L3';
      shellOffsetMeters = 0.035;
      coverage = ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'];
      preserve = ['NECK', 'HAND_L', 'HAND_R'];
    } else if (silhouette === 'tailcoat') {
      shellLayer = 'L2';
      shellOffsetMeters = 0.027;
      coverage = ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'];
      preserve = ['NECK', 'HAND_L', 'HAND_R', 'PELVIS'];
    } else if (silhouette === 'doublet') {
      shellLayer = 'L2';
      shellOffsetMeters = 0.025;
      coverage = ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'];
      preserve = ['NECK', 'HAND_L', 'HAND_R'];
    } else {
      shellLayer = 'L2';
      shellOffsetMeters = 0.022;
      coverage = ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'];
      preserve = ['NECK', 'HAND_L', 'HAND_R', 'PELVIS'];
    }
  } else if (slotId === 'lower_outfit') {
    requiredBones = ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'];
    if (silhouette === 'breeches') {
      shellLayer = 'L1';
      shellOffsetMeters = 0.011;
      coverage = ['PELVIS', 'THIGH_L', 'THIGH_R'];
      preserve = ['ABDOMEN', 'SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'];
    } else if (silhouette === 'ragged_rolled_linen_pants') {
      shellLayer = 'L1';
      shellOffsetMeters = 0.012;
      coverage = ['PELVIS', 'THIGH_L', 'THIGH_R'];
      preserve = ['ABDOMEN', 'SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'];
    } else if (silhouette === 'pleated_skirt') {
      shellLayer = 'L2';
      shellOffsetMeters = 0.024;
      coverage = ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'];
      preserve = ['ABDOMEN', 'FOOT_L', 'FOOT_R'];
    } else if (silhouette === 'sailor_wide_trousers') {
      shellLayer = 'L2';
      shellOffsetMeters = 0.021;
      coverage = ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'];
      preserve = ['ABDOMEN', 'FOOT_L', 'FOOT_R'];
    } else {
      shellLayer = 'L2';
      shellOffsetMeters = 0.019;
      coverage = ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'];
      preserve = ['ABDOMEN', 'FOOT_L', 'FOOT_R'];
    }
  } else if (slotId === 'footwear_shoes') {
    requiredBones = ['shin.L', 'shin.R', 'foot.L', 'foot.R'];
    if (silhouette === 'woven_straw_sandals') {
      shellLayer = 'L1';
      shellOffsetMeters = 0.010;
      coverage = [];
      preserve = ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'];
    } else if (silhouette === 'brogue_dress_shoes') {
      shellLayer = 'L1';
      shellOffsetMeters = 0.013;
      coverage = ['FOOT_L', 'FOOT_R'];
      preserve = ['SHIN_L', 'SHIN_R'];
    } else if (silhouette === 'deerskin_ankle_boots') {
      shellLayer = 'L2';
      shellOffsetMeters = 0.021;
      coverage = ['FOOT_L', 'FOOT_R'];
      preserve = ['SHIN_L', 'SHIN_R'];
    } else if (silhouette === 'cavalier_cuffed_boots') {
      shellLayer = 'L3';
      shellOffsetMeters = 0.034;
      coverage = ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'];
      preserve = ['THIGH_L', 'THIGH_R'];
    } else {
      shellLayer = 'L3';
      shellOffsetMeters = 0.036;
      coverage = ['FOOT_L', 'FOOT_R'];
      preserve = ['SHIN_L', 'SHIN_R'];
    }
  } else if (slotId === 'cloak_backpiece') {
    requiredBones = ['chest', 'spine', 'neck'];
    shellLayer = 'L4';
    coverage = [];
    preserve = ['NECK', 'CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'];
    if (silhouette === 'herbalist_bamboo_basket') {
      shellOffsetMeters = 0.074;
      incompatibleTags = ['heavy_dorsal_pack'];
    } else if (silhouette === 'fur_collared_greatcoat_cape') {
      shellOffsetMeters = 0.068;
    } else if (silhouette === 'bard_lute_shawl') {
      shellOffsetMeters = 0.066;
    } else if (silhouette === 'swallowtail_dress_cape') {
      shellOffsetMeters = 0.062;
    } else {
      shellOffsetMeters = 0.058;
    }
  } else if (slotId === 'waist_ornament') {
    requiredBones = ['pelvis', 'spine'];
    shellLayer = 'L3';
    shellOffsetMeters = 0.043;
    coverage = [];
    preserve = ['ABDOMEN', 'PELVIS'];
  }

  if (typeof explicitBp.shellLayer === 'string' && GARMENT_SHELL_LAYERS[explicitBp.shellLayer]) {
    shellLayer = explicitBp.shellLayer;
    const band = GARMENT_SHELL_LAYERS[shellLayer];
    shellOffsetMeters = Number.isFinite(Number(explicitBp.shellOffsetMeters))
      ? Math.min(band.maxMeters, Math.max(band.minMeters, Number(explicitBp.shellOffsetMeters)))
      : band.defaultMeters;
  }

  const finalCoverage = Array.isArray(explicitBp.coverageMask) ? [...explicitBp.coverageMask] : coverage;
  const covSet = new Set(finalCoverage);
  const finalPreserve = (Array.isArray(explicitBp.preserveMask) ? [...explicitBp.preserveMask] : preserve)
    .filter((r) => !covSet.has(r));

  const layerObj = GARMENT_SHELL_LAYERS[shellLayer];
  const clearanceMap = {};
  for (const reg of finalCoverage) {
    clearanceMap[reg] = shellOffsetMeters;
  }
  for (const reg of finalPreserve) {
    clearanceMap[reg] = shellOffsetMeters;
  }

  return {
    shellLayer: layerObj.token,
    shellLayerIndex: layerObj.index,
    shellOffsetMeters,
    coverageMask: Object.freeze(finalCoverage),
    preserveMask: Object.freeze(finalPreserve),
    requiredBones: Object.freeze([...requiredBones]),
    clearanceByRegion: Object.freeze(clearanceMap),
    incompatibleTags: Object.freeze([...incompatibleTags])
  };
}

function mapPackChannelTokenToCanonical(token) {
  const s = String(token || '').trim().toLowerCase();
  if (FASHION_ACQUISITION_CHANNELS_6[s]) return s;
  if (s.includes('quartermaster') || s.includes('armory') || s.includes('bastion')) {
    return 'faction_quartermaster_tailor';
  }
  if (s.includes('auction')) return 'royal_auction_house';
  if (s.includes('caravan') || s.includes('peddler') || s.includes('trader') || s.includes('roadside')) {
    return 'wandering_peddler_find';
  }
  if (s.includes('craft') || s.includes('loom') || s.includes('weaver')) {
    return 'homestead_tailoring_craft';
  }
  return 'silk_boutique_shop';
}

function _resolveCanonicalFashionSlot(entry, fallback = null) {
  if (!entry || typeof entry !== 'object') return fallback;
  if (entry.slot && FASHION_SLOTS_7[entry.slot]) return entry.slot;
  if (entry.garmentMeta?.slot && FASHION_SLOTS_7[entry.garmentMeta.slot]) {
    return entry.garmentMeta.slot;
  }
  return entry.slot || entry.garmentMeta?.slot || fallback;
}

export function registerFashionGarment(blueprint, options = {}) {
  if (!blueprint || typeof blueprint !== 'object') {
    throw new Error('[registerFashionGarment] Blueprint object is required');
  }
  const id = String(blueprint.id || '').trim();
  if (!id) throw new Error('[registerFashionGarment] Garment `id` is required');
  const resolvedSlot = _resolveCanonicalFashionSlot(blueprint);
  if (!FASHION_SLOTS_7[resolvedSlot]) {
    throw new Error(`[registerFashionGarment] Invalid slot "${resolvedSlot}" on "${id}"`);
  }
  if (_fashionGarmentMutableMap.has(id) && options.allowOverwrite !== true) {
    throw new Error(`[registerFashionGarment] Duplicate garment id "${id}"`);
  }

  const hasHybridHints = Boolean(blueprint.hybridRenderHints && typeof blueprint.hybridRenderHints === 'object');
  const rawRoutesInput = Array.isArray(blueprint.acquisitionChannels)
    ? blueprint.acquisitionChannels
    : Array.isArray(blueprint.garmentMeta?.acquisitionChannels)
      ? blueprint.garmentMeta.acquisitionChannels
      : [];
  const rawRoutes = hasHybridHints && rawRoutesInput.length === 0
    ? [{ channelType: 'silk_boutique_shop', priceGp: 45 }]
    : rawRoutesInput.map((r) => {
        if (typeof r === 'string' && hasHybridHints) {
          return { channelType: mapPackChannelTokenToCanonical(r), priceGp: 45, locationHintZh: r };
        }
        return r;
      });
  if (rawRoutes.length === 0) {
    throw new Error(`[registerFashionGarment] Garment "${id}" must define >= 1 diegetic acquisition channel`);
  }
  const normalizedRoutes = Object.freeze(rawRoutes.map((r) => normalizeAcquisitionRoute(r, id)));

  const rawPrimaryDye =
    blueprint.defaultPrimaryDye ||
    blueprint.defaultPrimaryHex ||
    blueprint.garmentMeta?.defaultPrimaryDyeId;
  const rawAccentDye =
    blueprint.defaultAccentDye ||
    blueprint.defaultSecondaryHex ||
    blueprint.garmentMeta?.defaultSecondaryDyeId;
  const pri = resolveFashionDyeEntry(rawPrimaryDye, 'dye_raw_flax_oat');
  const acc = resolveFashionDyeEntry(rawAccentDye, 'dye_turmeric_dark_gold');
  const collectionId = FASHION_COLLECTIONS_8[blueprint.collectionId]
    ? blueprint.collectionId
    : 'commoner_artisan_wayfarer';
  const silhouette = String(blueprint.silhouette || 'tunic');
  const patternsList = Object.freeze(Array.isArray(blueprint.patterns) ? [...blueprint.patterns] : []);
  const hwPaletteKey = HARDWARE_PALETTES[blueprint.hardwarePalette] ? blueprint.hardwarePalette : 'antique_brass';

  const fitSpec = deriveCanonicalGarmentFitMetadata(resolvedSlot, silhouette, patternsList, {
    ...blueprint,
    slot: resolvedSlot,
    shellLayer: blueprint.shellLayer ?? blueprint.garmentMeta?.shellLayer,
    shellOffsetMeters: blueprint.shellOffsetMeters ?? blueprint.garmentMeta?.shellOffsetMeters,
    coverageMask: blueprint.coverageMask ?? blueprint.garmentMeta?.bodyMask,
    preserveMask: blueprint.preserveMask ?? blueprint.garmentMeta?.preserveMask
  });
  const shapeModifiers = patternsList
    .filter((p) =>
      p === 'tall_wizard_spire' ||
      p === 'plume_cockade' ||
      p === 'fur_collar_trim' ||
      p === 'stand_collar_pleats' ||
      p === 'patchwork_wear' ||
      p === 'cross_lacing'
    )
    .sort();
  const silhouetteArchetypeId = String(
    blueprint.silhouetteArchetypeId || `${resolvedSlot}__${silhouette}`
  );
  const geometryId = String(
    blueprint.geometryId ||
      (shapeModifiers.length > 0
        ? `${silhouetteArchetypeId}__${shapeModifiers.join('_')}`
        : silhouetteArchetypeId)
  );

  const primaryDyeChannel = Object.freeze({
    channelId: 'primary',
    channelIndex: DYE_CHANNEL_PRIMARY,
    defaultDyeId: pri.id,
    defaultHex: pri.hex,
    dyeable: true
  });
  const secondaryDyeChannel = Object.freeze({
    channelId: 'secondary',
    channelIndex: DYE_CHANNEL_ACCENT,
    defaultDyeId: acc.id,
    defaultHex: acc.hex,
    dyeable: true
  });
  const hardwareFixedChannel = Object.freeze({
    channelId: 'fixed',
    channelIndex: DYE_CHANNEL_HARDWARE_FIXED,
    hardwarePalette: hwPaletteKey,
    dyeable: false
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_garment_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId,
    azimuthDeg: 45,
    elevationDeg: 35.264,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.07,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['cloth_primary']),
    secondaryMaterialIds: Object.freeze(['cloth_accent']),
    fixedMaterialIds: Object.freeze([`hardware_${hwPaletteKey}`]),
    canonicalBodyProfile: 'human_balanced_1.00'
  });

  const garmentMeta = Object.freeze({
    slot: resolvedSlot,
    shellLayer: fitSpec.shellLayerIndex,
    shellOffsetMeters: fitSpec.shellOffsetMeters,
    bodyMask: fitSpec.coverageMask,
    preserveMask: fitSpec.preserveMask,
    requiredBones: fitSpec.requiredBones,
    clearanceByRegion: fitSpec.clearanceByRegion,
    incompatibleTags: fitSpec.incompatibleTags,
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true
    }),
    defaultPrimaryDyeId: pri.id,
    defaultSecondaryDyeId: acc.id,
    collectionId,
    acquisitionChannels: Object.freeze(normalizedRoutes.map((r) => r.channelType)),
    iconRecipe
  });

  const normalized = Object.freeze({
    id,
    garmentId: id,
    nameZh: String(blueprint.nameZh || blueprint.name || id),
    nameEn: String(blueprint.nameEn || id),
    slot: resolvedSlot,
    slotId: resolvedSlot,
    slotNameZh: FASHION_SLOTS_7[resolvedSlot].nameZh,
    collectionId,
    collectionNameZh: FASHION_COLLECTIONS_8[collectionId].nameZh,
    silhouette,
    silhouetteArchetypeId,
    geometryId,
    shellLayer: fitSpec.shellLayer,
    shellLayerIndex: fitSpec.shellLayerIndex,
    shellOffsetMeters: fitSpec.shellOffsetMeters,
    jointOverlapRingMeters: DEFAULT_JOINT_OVERLAP_RING_M,
    coverageMask: fitSpec.coverageMask,
    preserveMask: fitSpec.preserveMask,
    requiredBones: fitSpec.requiredBones,
    clearanceByRegion: fitSpec.clearanceByRegion,
    incompatibleTags: fitSpec.incompatibleTags,
    primaryDyeChannel,
    secondaryDyeChannel,
    hardwareFixedChannel,
    patterns: patternsList,
    defaultPrimaryDye: pri.id,
    defaultAccentDye: acc.id,
    defaultPrimaryHex: blueprint.defaultPrimaryHex ?? null,
    defaultSecondaryHex: blueprint.defaultSecondaryHex ?? null,
    hardwarePalette: hwPaletteKey,
    rarity: String(blueprint.rarity || 'common'),
    socialTier: String(blueprint.socialTier || FASHION_COLLECTIONS_8[collectionId].socialStratum),
    iconKey: String(blueprint.iconKey || FASHION_SLOTS_7[resolvedSlot].iconKey),
    iconRecipe,
    garmentMeta,
    bounds: blueprint.bounds || null,
    hybridRenderHints: hasHybridHints ? blueprint.hybridRenderHints : null,
    isHybridPackEntry: Boolean(hasHybridHints && !blueprint.silhouette),
    loreZh: String(blueprint.loreZh || blueprint.lore || `${FASHION_COLLECTIONS_8[collectionId].nameZh}代表性${FASHION_SLOTS_7[resolvedSlot].nameZh}，支持双通道草木矿物染色。`),
    acquisitionChannels: normalizedRoutes
  });

  _fashionGarmentMutableMap.set(id, normalized);
  return normalized;
}

/**
 * Batch declarative registration helper for fashion packs / expansions.
 */
export function registerFashionPack(packArray, options = {}) {
  if (!Array.isArray(packArray)) {
    throw new Error('[registerFashionPack] Expected an array of garment blueprints');
  }
  return packArray.map((bp) => registerFashionGarment(bp, options));
}

export function getFashionGarmentById(garmentId) {
  return _fashionGarmentMutableMap.get(String(garmentId || '').trim()) || null;
}

export function listAllRegisteredFashionGarments(filter = null) {
  const all = Array.from(_fashionGarmentMutableMap.values());
  if (!filter) return all;
  return all.filter((g) => {
    if (filter.slot && g.slot !== filter.slot) return false;
    if (filter.collectionId && g.collectionId !== filter.collectionId) return false;
    if (filter.channelType && !g.acquisitionChannels.some((c) => c.channelType === filter.channelType)) return false;
    return true;
  });
}

/* ============================================================================
 * 6. 140 BESPOKE INITIAL GARMENTS ACROSS 7 SLOTS & 8 CULTURAL COLLECTIONS
 *    (20 per slot x 7 slots = 140 items; 100% bound to >= 1 diegetic world channel)
 * ========================================================================== */

const BOUTIQUE = (priceGp, locationHintZh = '晨辉王都及各大城邦商业街【锦绣绸缎成衣庄】当面选购') => ({
  channelType: 'silk_boutique_shop',
  priceGp,
  locationHintZh
});
const AUCTION = (startingBidGp, locationHintZh = '晨辉王都【皇家大拍卖行】珍品华服专场举牌竞拍') => ({
  channelType: 'royal_auction_house',
  priceGp: startingBidGp,
  startingBidGp,
  locationHintZh
});
const FACTION = (factionId, priceGp, locationHintZh) => ({
  channelType: 'faction_quartermaster_tailor',
  factionId,
  requiredDemeanor: 'trusted_companion',
  priceGp,
  locationHintZh
});
const CRAFT = (woolQty, flaxQty, dyeId, locationHintZh = '庄园或租赁工坊【木纺车裁缝案台】用羊毛亚麻与花草染料裁制') => ({
  channelType: 'homestead_tailoring_craft',
  priceGp: 0,
  craftRecipe: { woolQty, flaxQty, dyeId },
  locationHintZh
});
const PEDDLER = (priceGp, locationHintZh = '城镇巷口与乡间驿道【行脚货郎】扁担木箱淘选') => ({
  channelType: 'wandering_peddler_find',
  priceGp,
  locationHintZh
});
const MILESTONE = (milestoneId, locationHintZh) => ({
  channelType: 'milestone_deed_gift',
  priceGp: 0,
  milestoneId,
  locationHintZh
});

const INITIAL_140_GARMENT_BLUEPRINTS = [
  // ==========================================================================
  // SLOT 1: headwear_hat (20 Garments across 8 Collections)
  // ==========================================================================
  { id: 'hat_sunspire_velvet_cavalier', nameZh: '晨辉丝绒白翎骑士宽檐帽', slot: 'headwear_hat', collectionId: 'sunspire_royal_court', silhouette: 'wide_feather_hat', patterns: ['gold_piping', 'plume_cockade'], defaultPrimaryDye: 'dye_lapis_royal_blue', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(135), AUCTION(110)] },
  { id: 'hat_sunspire_auric_laurel_coronet', nameZh: '金穗礼宾桂冠细环', slot: 'headwear_hat', collectionId: 'sunspire_royal_court', silhouette: 'coronet_circlet', patterns: ['gold_piping'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'epic', acquisitionChannels: [AUCTION(260), FACTION('kingdom_sunspire', 210, '晨辉王都禁卫军需裁缝官定做')] },
  { id: 'hat_sunspire_chamberlain_beret', nameZh: '王廷内侍织金扁绒帽', slot: 'headwear_hat', collectionId: 'sunspire_royal_court', silhouette: 'artisan_beret_cap', patterns: ['diamond_damask', 'gold_piping'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_marigold_warm_yellow', hardwarePalette: 'antique_brass', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(78)] },

  { id: 'hat_elven_silverleaf_wreath', nameZh: '翠枝银叶晨露花环冠', slot: 'headwear_hat', collectionId: 'emerald_bough_elven', silhouette: 'coronet_circlet', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_malachite_emerald', defaultAccentDye: 'dye_sunflower_lemon', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [FACTION('emerald_enclave', 120, '翠枝林地花语织师案台定做'), CRAFT(1, 2, 'dye_malachite_emerald')] },
  { id: 'hat_elven_canopy_stalker_hood', nameZh: '林冠巡林叶脉尖兜帽', slot: 'headwear_hat', collectionId: 'emerald_bough_elven', silhouette: 'hood_cowl', patterns: ['leaf_vein_embroidery', 'cross_lacing'], defaultPrimaryDye: 'dye_pine_needle_forest', defaultAccentDye: 'dye_bamboo_celadon', hardwarePalette: 'celadon_jade_gold', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(68), CRAFT(1, 3, 'dye_pine_needle_forest')] },
  { id: 'hat_elven_reed_mist_kasa', nameZh: '灵泉香蒲细编遮雨笠', slot: 'headwear_hat', collectionId: 'emerald_bough_elven', silhouette: 'straw_kasa', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_bamboo_celadon', defaultAccentDye: 'dye_camellia_blush', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(26), CRAFT(0, 3, 'dye_bamboo_celadon')] },

  { id: 'hat_dwarf_runebrass_guild_cap', nameZh: '铜砧匠师铜徽软皮帽', slot: 'headwear_hat', collectionId: 'copperanvil_dwarven', silhouette: 'artisan_beret_cap', patterns: ['dwarven_fretwork', 'leather_welts'], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(62), FACTION('copperanvil_hold', 52, '铜砧山城锻造公会军需台申领')] },
  { id: 'hat_dwarf_feast_horned_coronet', nameZh: '麦酒盛宴琥珀麦穗额冠', slot: 'headwear_hat', collectionId: 'copperanvil_dwarven', silhouette: 'coronet_circlet', patterns: ['dwarven_fretwork'], defaultPrimaryDye: 'dye_ochre_terracotta', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [AUCTION(165), MILESTONE('milestone_dwarf_brew_feast', '协助铜砧酒坊酿成庆典头道黑麦啤后由炉主当面相赠')] },

  { id: 'hat_maritime_admiral_tricorn', nameZh: '白鸥远洋船长金边三角帽', slot: 'headwear_hat', collectionId: 'whitegull_maritime', silhouette: 'tricorn_hat', patterns: ['gold_piping', 'plume_cockade'], defaultPrimaryDye: 'dye_deep_sea_navy', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(142, '白鸥海港船长街【海风绸缎成衣庄】选购'), MILESTONE('milestone_first_island_landfall', '首次驾船远航登岸外海荒岛归港后由港务老船长授礼')] },
  { id: 'hat_maritime_storm_bosun_tricorn', nameZh: '雾角水手长防风油布三角帽', slot: 'headwear_hat', collectionId: 'whitegull_maritime', silhouette: 'tricorn_hat', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_slate_ash_charcoal', defaultAccentDye: 'dye_madder_crimson', hardwarePalette: 'forged_iron', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(56), PEDDLER(48)] },
  { id: 'hat_maritime_sailor_striped_cap', nameZh: '港湾水手蓝白贝雷软帽', slot: 'headwear_hat', collectionId: 'whitegull_maritime', silhouette: 'artisan_beret_cap', patterns: ['horizontal_stripes'], defaultPrimaryDye: 'dye_bone_porcelain_ivory', defaultAccentDye: 'dye_woad_indigo', hardwarePalette: 'antique_brass', rarity: 'common', acquisitionChannels: [PEDDLER(22), CRAFT(2, 1, 'dye_woad_indigo')] },

  { id: 'hat_nomad_sable_ushanka', nameZh: '敕勒紫貂翻边暖耳冬帽', slot: 'headwear_hat', collectionId: 'chile_steppe_nomad', silhouette: 'nomad_fur_ushanka', patterns: ['steppe_cloud_scroll'], defaultPrimaryDye: 'dye_ochre_terracotta', defaultAccentDye: 'dye_walnut_deep_brown', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [FACTION('chile_khanate', 115, '敕勒王帐毡绣裁缝官定做'), CRAFT(4, 1, 'dye_ochre_terracotta')] },
  { id: 'hat_nomad_snowfox_winter_cap', nameZh: '天山雪狐绒顶骑射帽', slot: 'headwear_hat', collectionId: 'chile_steppe_nomad', silhouette: 'nomad_fur_ushanka', patterns: ['steppe_cloud_scroll', 'plume_cockade'], defaultPrimaryDye: 'dye_gentian_sky_azure', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [BOUTIQUE(128), AUCTION(140)] },

  { id: 'hat_troupe_plumage_cavalier', nameZh: '夜莺剧团孔雀翎大宽檐帽', slot: 'headwear_hat', collectionId: 'troubadour_troupe', silhouette: 'wide_feather_hat', patterns: ['diamond_damask', 'plume_cockade', 'gold_piping'], defaultPrimaryDye: 'dye_violet_amethyst', defaultAccentDye: 'dye_camellia_blush', hardwarePalette: 'sterling_silver', rarity: 'epic', acquisitionChannels: [AUCTION(245), MILESTONE('milestone_bard_grand_encore', '在三大城邦酒馆巡演博得满堂彩后由剧团首席歌姬赠予')] },
  { id: 'hat_troupe_harlequin_velvet_cap', nameZh: '吟游弄臣双色菱格软帽', slot: 'headwear_hat', collectionId: 'troubadour_troupe', silhouette: 'artisan_beret_cap', patterns: ['diamond_damask'], defaultPrimaryDye: 'dye_cochineal_scarlet', defaultAccentDye: 'dye_marigold_warm_yellow', hardwarePalette: 'antique_brass', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(64), PEDDLER(54)] },

  { id: 'hat_academy_astrolabe_spire_hat', nameZh: '星院观星导师银纹尖顶帽', slot: 'headwear_hat', collectionId: 'starfall_academy', silhouette: 'artisan_beret_cap', patterns: ['tall_wizard_spire', 'star_rune_stitch', 'gold_piping'], defaultPrimaryDye: 'dye_woad_indigo', defaultAccentDye: 'dye_pearl_silver_grey', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [FACTION('starfall_academy', 130, '星陨学园庶务司礼服台申领'), BOUTIQUE(148)] },
  { id: 'hat_academy_novice_cowl', nameZh: '星院抄经生静思风帽', slot: 'headwear_hat', collectionId: 'starfall_academy', silhouette: 'hood_cowl', patterns: ['star_rune_stitch'], defaultPrimaryDye: 'dye_iris_twilight', defaultAccentDye: 'dye_lavender_lilac', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(58), CRAFT(2, 2, 'dye_iris_twilight')] },

  { id: 'hat_common_bamboo_rain_kasa', nameZh: '青篾油纸农家避雨斗笠', slot: 'headwear_hat', collectionId: 'commoner_artisan_wayfarer', silhouette: 'straw_kasa', patterns: ['natural_straw_core'], defaultPrimaryDye: 'dye_raw_flax_oat', defaultAccentDye: 'dye_woad_indigo', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(12), CRAFT(0, 2, 'dye_woad_indigo')] },
  { id: 'hat_common_patched_linen_hood', nameZh: '风霜行客粗麻补丁兜帽', slot: 'headwear_hat', collectionId: 'commoner_artisan_wayfarer', silhouette: 'hood_cowl', patterns: ['patchwork_wear'], defaultPrimaryDye: 'dye_oak_bark_tan', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(10), CRAFT(0, 2, 'dye_oak_bark_tan')] },
  { id: 'hat_common_baker_flat_cap', nameZh: '麦香坊市亚麻报童扁帽', slot: 'headwear_hat', collectionId: 'commoner_artisan_wayfarer', silhouette: 'artisan_beret_cap', patterns: ['vertical_pinstripes'], defaultPrimaryDye: 'dye_chestnut_umber', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(15), BOUTIQUE(22)] },

  // ==========================================================================
  // SLOT 2: face_accessory (20 Garments across 8 Collections)
  // ==========================================================================
  { id: 'face_sunspire_noble_gold_monocle', nameZh: '王都鉴宝金丝垂链单片镜', slot: 'face_accessory', collectionId: 'sunspire_royal_court', silhouette: 'gold_monocle', patterns: ['gold_piping'], defaultPrimaryDye: 'dye_turmeric_dark_gold', defaultAccentDye: 'dye_marigold_warm_yellow', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(118), AUCTION(95)] },
  { id: 'face_sunspire_opera_gilded_mask', nameZh: '晨辉歌剧夜宴金纹半面具', slot: 'face_accessory', collectionId: 'sunspire_royal_court', silhouette: 'masquerade_half_mask', patterns: ['diamond_damask', 'gold_piping'], defaultPrimaryDye: 'dye_bone_porcelain_ivory', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'epic', acquisitionChannels: [AUCTION(215)] },
  { id: 'face_sunspire_ruby_drop_earring', nameZh: '绯红石榴石金托单边耳坠', slot: 'face_accessory', collectionId: 'sunspire_royal_court', silhouette: 'asymmetric_ear_pendant', patterns: ['gold_piping'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(96), AUCTION(88)] },

  { id: 'face_elven_dewdrop_leaf_earring', nameZh: '翠叶晨露翡翠单边耳坠', slot: 'face_accessory', collectionId: 'emerald_bough_elven', silhouette: 'asymmetric_ear_pendant', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_malachite_emerald', defaultAccentDye: 'dye_bamboo_celadon', hardwarePalette: 'celadon_jade_gold', rarity: 'rare', acquisitionChannels: [FACTION('emerald_enclave', 92, '翠枝林地银匠与织师联合定制'), BOUTIQUE(105)] },
  { id: 'face_elven_mist_silk_veil', nameZh: '林雾蝉翼轻纱护颜面罩', slot: 'face_accessory', collectionId: 'emerald_bough_elven', silhouette: 'silk_face_veil', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_bamboo_celadon', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(54), CRAFT(0, 2, 'dye_bamboo_celadon')] },

  { id: 'face_dwarf_furnace_brass_goggles', nameZh: '铜砧熔炉防溅黄铜护目镜', slot: 'face_accessory', collectionId: 'copperanvil_dwarven', silhouette: 'windproof_goggles', patterns: ['dwarven_fretwork', 'leather_welts'], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [FACTION('copperanvil_hold', 58, '铜砧铁匠行会炉前军需台购置'), BOUTIQUE(68)] },
  { id: 'face_dwarf_appraiser_loupe_monocle', nameZh: '矿脉鉴晶精铜放大单片镜', slot: 'face_accessory', collectionId: 'copperanvil_dwarven', silhouette: 'gold_monocle', patterns: ['dwarven_fretwork'], defaultPrimaryDye: 'dye_amber_beeswax', defaultAccentDye: 'dye_ochre_terracotta', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [BOUTIQUE(98), PEDDLER(82)] },

  { id: 'face_maritime_squall_salt_goggles', nameZh: '白鸥破浪防盐雾皮框风镜', slot: 'face_accessory', collectionId: 'whitegull_maritime', silhouette: 'windproof_goggles', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_deep_sea_navy', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'antique_brass', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(64), PEDDLER(52)] },
  { id: 'face_maritime_pearl_compass_earring', nameZh: '南洋海珠金锚单边耳环', slot: 'face_accessory', collectionId: 'whitegull_maritime', silhouette: 'asymmetric_ear_pendant', patterns: ['gold_piping'], defaultPrimaryDye: 'dye_glacier_ice_cyan', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(110), MILESTONE('milestone_pelagic_pearl_haul', '远洋捕捞或海贸运回南洋虹彩珍珠后由港都珠商雕琢相赠')] },

  { id: 'face_nomad_sandstorm_veil', nameZh: '敕勒瀚海防风刺绣面纱', slot: 'face_accessory', collectionId: 'chile_steppe_nomad', silhouette: 'silk_face_veil', patterns: ['steppe_cloud_scroll'], defaultPrimaryDye: 'dye_ochre_terracotta', defaultAccentDye: 'dye_marigold_warm_yellow', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [PEDDLER(38), CRAFT(1, 2, 'dye_ochre_terracotta')] },
  { id: 'face_nomad_falconer_turquoise_earring', nameZh: '苍狼绿松石银羽耳坠', slot: 'face_accessory', collectionId: 'chile_steppe_nomad', silhouette: 'asymmetric_ear_pendant', patterns: ['steppe_cloud_scroll'], defaultPrimaryDye: 'dye_verdigris_mint', defaultAccentDye: 'dye_gentian_sky_azure', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [FACTION('chile_khanate', 62, '敕勒游牧营帐银匠定制'), PEDDLER(55)] },
  { id: 'face_nomad_glacier_snow_goggles', nameZh: '雪山牦皮防雪盲细缝护镜', slot: 'face_accessory', collectionId: 'chile_steppe_nomad', silhouette: 'windproof_goggles', patterns: ['steppe_cloud_scroll'], defaultPrimaryDye: 'dye_chestnut_umber', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(29), CRAFT(2, 1, 'dye_chestnut_umber')] },

  { id: 'face_troupe_phantom_velvet_mask', nameZh: '假面剧团紫羽半脸戏剧面具', slot: 'face_accessory', collectionId: 'troubadour_troupe', silhouette: 'masquerade_half_mask', patterns: ['diamond_damask', 'gold_piping'], defaultPrimaryDye: 'dye_violet_amethyst', defaultAccentDye: 'dye_sunflower_lemon', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [AUCTION(155), BOUTIQUE(136)] },
  { id: 'face_troupe_rose_lace_veil', nameZh: '蔷薇歌姬金缕薄纱面帘', slot: 'face_accessory', collectionId: 'troubadour_troupe', silhouette: 'silk_face_veil', patterns: ['diamond_damask'], defaultPrimaryDye: 'dye_camellia_blush', defaultAccentDye: 'dye_wild_rose_coral', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(94), AUCTION(105)] },

  { id: 'face_academy_silver_round_glasses', nameZh: '星院典籍官银丝圆框眼镜', slot: 'face_accessory', collectionId: 'starfall_academy', silhouette: 'round_scholar_glasses', patterns: ['star_rune_stitch'], defaultPrimaryDye: 'dye_pearl_silver_grey', defaultAccentDye: 'dye_woad_indigo', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(66), FACTION('starfall_academy', 52, '星陨学园光学工坊配镜台定制')] },
  { id: 'face_academy_astrolabe_monocle', nameZh: '十九石星轨刻度单片金镜', slot: 'face_accessory', collectionId: 'starfall_academy', silhouette: 'gold_monocle', patterns: ['star_rune_stitch', 'gold_piping'], defaultPrimaryDye: 'dye_iris_twilight', defaultAccentDye: 'dye_pearl_silver_grey', hardwarePalette: 'sterling_silver', rarity: 'epic', acquisitionChannels: [AUCTION(230), MILESTONE('milestone_chronicler_star_chart', '协助异界编年史学者校准星陨古海图后获赠')] },
  { id: 'face_academy_alchemist_fume_goggles', nameZh: '炼金蒸馏室耐酸琉璃护镜', slot: 'face_accessory', collectionId: 'starfall_academy', silhouette: 'windproof_goggles', patterns: ['star_rune_stitch'], defaultPrimaryDye: 'dye_mulberry_plum', defaultAccentDye: 'dye_pearl_silver_grey', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(62)] },

  { id: 'face_common_tortoiseshell_glasses', nameZh: '老账房玳瑁铜框圆眼镜', slot: 'face_accessory', collectionId: 'commoner_artisan_wayfarer', silhouette: 'round_scholar_glasses', patterns: [], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'antique_brass', rarity: 'common', acquisitionChannels: [PEDDLER(24), BOUTIQUE(30), MILESTONE('milestone_first_leased_shop_open', '首次租下实体铺面挂牌营业当日由街坊老账房贺礼相赠')] },
  { id: 'face_common_linen_dust_kerchief', nameZh: '行商驿路防尘粗麻面巾', slot: 'face_accessory', collectionId: 'commoner_artisan_wayfarer', silhouette: 'silk_face_veil', patterns: ['patchwork_wear'], defaultPrimaryDye: 'dye_raw_flax_oat', defaultAccentDye: 'dye_slate_ash_charcoal', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(9), CRAFT(0, 1, 'dye_raw_flax_oat')] },
  { id: 'face_common_copper_hoop_earring', nameZh: '水手市井红铜小圆耳环', slot: 'face_accessory', collectionId: 'commoner_artisan_wayfarer', silhouette: 'asymmetric_ear_pendant', patterns: [], defaultPrimaryDye: 'dye_autumn_maple_rust', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'warm_copper', rarity: 'common', acquisitionChannels: [PEDDLER(11)] },

  // ==========================================================================
  // SLOT 3: upper_outfit (20 Garments across 8 Collections)
  // ==========================================================================
  { id: 'upper_sunspire_velvet_tailcoat', nameZh: '晨辉宫廷丝绒金滚边燕尾礼服', slot: 'upper_outfit', collectionId: 'sunspire_royal_court', silhouette: 'tailcoat', patterns: ['gold_piping', 'stand_collar_pleats', 'diamond_damask'], defaultPrimaryDye: 'dye_lapis_royal_blue', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'epic', acquisitionChannels: [AUCTION(320), BOUTIQUE(360)] },
  { id: 'upper_sunspire_duelist_doublet', nameZh: '王都剑术名门立领束腰礼袄', slot: 'upper_outfit', collectionId: 'sunspire_royal_court', silhouette: 'doublet', patterns: ['gold_piping', 'stand_collar_pleats', 'vertical_pinstripes'], defaultPrimaryDye: 'dye_bone_porcelain_ivory', defaultAccentDye: 'dye_pomegranate_ruby', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(168), FACTION('kingdom_sunspire', 140, '晨辉王都骑士团礼服裁缝定制')] },
  { id: 'upper_sunspire_crimson_court_vest', nameZh: '绯绒鎏金排扣贵族马甲衫', slot: 'upper_outfit', collectionId: 'sunspire_royal_court', silhouette: 'doublet', patterns: ['diamond_damask', 'gold_piping'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(145)] },

  { id: 'upper_elven_leafvein_embroidered_tunic', nameZh: '翠枝叶脉银线刺绣收腰短袄', slot: 'upper_outfit', collectionId: 'emerald_bough_elven', silhouette: 'tunic', patterns: ['leaf_vein_embroidery', 'cross_lacing'], defaultPrimaryDye: 'dye_malachite_emerald', defaultAccentDye: 'dye_bamboo_celadon', hardwarePalette: 'celadon_jade_gold', rarity: 'rare', acquisitionChannels: [FACTION('emerald_enclave', 135, '翠枝精灵织叶工坊量身裁制'), CRAFT(2, 4, 'dye_malachite_emerald')] },
  { id: 'upper_elven_warden_capelet_coat', nameZh: '古树守林人苔绿披肩猎装', slot: 'upper_outfit', collectionId: 'emerald_bough_elven', silhouette: 'hunter_capelet_jacket', patterns: ['leaf_vein_embroidery', 'leather_welts'], defaultPrimaryDye: 'dye_pine_needle_forest', defaultAccentDye: 'dye_moss_olive', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(88), CRAFT(2, 3, 'dye_pine_needle_forest')] },

  { id: 'upper_dwarf_master_smith_apron', nameZh: '铜砧宗师厚牛皮铆钉铁匠围裙衫', slot: 'upper_outfit', collectionId: 'copperanvil_dwarven', silhouette: 'apron_vest', patterns: ['dwarven_fretwork', 'leather_welts'], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [FACTION('copperanvil_hold', 68, '铜砧铁匠铺炉前工装柜购置'), BOUTIQUE(76)] },
  { id: 'upper_dwarf_guildhall_banquet_doublet', nameZh: '铜砧石厅宴会金扣重锦礼袄', slot: 'upper_outfit', collectionId: 'copperanvil_dwarven', silhouette: 'doublet', patterns: ['dwarven_fretwork', 'gold_piping', 'fur_collar_trim'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [BOUTIQUE(158), AUCTION(145)] },

  { id: 'upper_maritime_captain_tailcoat', nameZh: '白鸥远洋船长双排铜扣航海礼服', slot: 'upper_outfit', collectionId: 'whitegull_maritime', silhouette: 'tailcoat', patterns: ['gold_piping', 'stand_collar_pleats'], defaultPrimaryDye: 'dye_deep_sea_navy', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(175, '白鸥海港【海风绸缎成衣庄】船长专柜选购'), AUCTION(160)] },
  { id: 'upper_maritime_sailor_striped_shirt', nameZh: '海港水手蓝白横条纹海魂短衫', slot: 'upper_outfit', collectionId: 'whitegull_maritime', silhouette: 'sailor_striped_smock', patterns: ['horizontal_stripes'], defaultPrimaryDye: 'dye_bone_porcelain_ivory', defaultAccentDye: 'dye_woad_indigo', hardwarePalette: 'antique_brass', rarity: 'common', acquisitionChannels: [PEDDLER(24), BOUTIQUE(32), CRAFT(1, 3, 'dye_woad_indigo')] },
  { id: 'upper_maritime_squall_capelet_reefer', nameZh: '怒涛甲板防风油布披肩短大衣', slot: 'upper_outfit', collectionId: 'whitegull_maritime', silhouette: 'hunter_capelet_jacket', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_slate_ash_charcoal', defaultAccentDye: 'dye_hydrangea_mist_blue', hardwarePalette: 'forged_iron', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(82), PEDDLER(68)] },

  { id: 'upper_nomad_sable_collar_deel', nameZh: '敕勒貂毛翻领云纹织锦骑射袍', slot: 'upper_outfit', collectionId: 'chile_steppe_nomad', silhouette: 'tunic', patterns: ['fur_collar_trim', 'steppe_cloud_scroll', 'gold_piping'], defaultPrimaryDye: 'dye_ochre_terracotta', defaultAccentDye: 'dye_walnut_deep_brown', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [FACTION('chile_khanate', 142, '敕勒草原王帐锦绣师量身裁制'), BOUTIQUE(162)] },
  { id: 'upper_nomad_steppe_falconer_jacket', nameZh: '苍原训鹰人羊绒滚边皮夹克', slot: 'upper_outfit', collectionId: 'chile_steppe_nomad', silhouette: 'hunter_capelet_jacket', patterns: ['fur_collar_trim', 'steppe_cloud_scroll', 'cross_lacing'], defaultPrimaryDye: 'dye_gentian_sky_azure', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [PEDDLER(74), CRAFT(4, 2, 'dye_gentian_sky_azure')] },

  { id: 'upper_troupe_troubadour_tailcoat', nameZh: '吟游首席紫丝绒金绶燕尾华服', slot: 'upper_outfit', collectionId: 'troubadour_troupe', silhouette: 'tailcoat', patterns: ['diamond_damask', 'gold_piping', 'stand_collar_pleats'], defaultPrimaryDye: 'dye_violet_amethyst', defaultAccentDye: 'dye_sunflower_lemon', hardwarePalette: 'sterling_silver', rarity: 'epic', acquisitionChannels: [AUCTION(295), MILESTONE('milestone_troupe_patron_star', '赞助自由城邦巡回剧团完成首演之夜后获赠')] },
  { id: 'upper_troupe_acrobat_slashed_doublet', nameZh: '剧团剑舞者绯杏拼色灯笼袖短袄', slot: 'upper_outfit', collectionId: 'troubadour_troupe', silhouette: 'doublet', patterns: ['horizontal_stripes', 'cross_lacing'], defaultPrimaryDye: 'dye_wild_rose_coral', defaultAccentDye: 'dye_safflower_peach', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(124)] },

  { id: 'upper_academy_star_uniform_tunic', nameZh: '星院高阶学徒银星立领制服上衣', slot: 'upper_outfit', collectionId: 'starfall_academy', silhouette: 'doublet', patterns: ['star_rune_stitch', 'stand_collar_pleats', 'gold_piping'], defaultPrimaryDye: 'dye_woad_indigo', defaultAccentDye: 'dye_pearl_silver_grey', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [FACTION('starfall_academy', 125, '星陨学园礼服司注册申领'), BOUTIQUE(146)] },
  { id: 'upper_academy_herbology_capelet_smock', nameZh: '星院草药学温室披肩实验袍衫', slot: 'upper_outfit', collectionId: 'starfall_academy', silhouette: 'hunter_capelet_jacket', patterns: ['star_rune_stitch'], defaultPrimaryDye: 'dye_lavender_lilac', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(84), CRAFT(2, 3, 'dye_lavender_lilac')] },

  { id: 'upper_common_tavern_bartender_vest', nameZh: '临河酒保白衬卷袖亚麻马甲', slot: 'upper_outfit', collectionId: 'commoner_artisan_wayfarer', silhouette: 'apron_vest', patterns: ['vertical_pinstripes'], defaultPrimaryDye: 'dye_mulberry_plum', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'antique_brass', rarity: 'common', acquisitionChannels: [BOUTIQUE(36), CRAFT(1, 3, 'dye_mulberry_plum'), MILESTONE('milestone_tavern_lease_proprietor', '租赁酒馆铺面摆好橡木吧台正式迎客后解锁自用掌柜服')] },
  { id: 'upper_common_patchwork_hemp_smock', nameZh: '市井风霜粗麻双补丁短褐', slot: 'upper_outfit', collectionId: 'commoner_artisan_wayfarer', silhouette: 'coarse_patched_shirt', patterns: ['patchwork_wear'], defaultPrimaryDye: 'dye_raw_flax_oat', defaultAccentDye: 'dye_oak_bark_tan', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(11), CRAFT(0, 2, 'dye_raw_flax_oat')] },
  { id: 'upper_common_ranger_leather_capelet', nameZh: '驿路猎户防雨披肩粗呢夹克', slot: 'upper_outfit', collectionId: 'commoner_artisan_wayfarer', silhouette: 'hunter_capelet_jacket', patterns: ['leather_welts', 'cross_lacing'], defaultPrimaryDye: 'dye_chestnut_umber', defaultAccentDye: 'dye_mugwort_sage', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(34), BOUTIQUE(42)] },
  { id: 'upper_common_weathered_ronin_tunic', nameZh: '落魄浪人褪色卷袖旧麻衣', slot: 'upper_outfit', collectionId: 'commoner_artisan_wayfarer', silhouette: 'coarse_patched_shirt', patterns: ['patchwork_wear', 'cross_lacing'], defaultPrimaryDye: 'dye_slate_ash_charcoal', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(14)] },

  // ==========================================================================
  // SLOT 4: lower_outfit (20 Garments across 8 Collections)
  // ==========================================================================
  { id: 'lower_sunspire_court_riding_breeches', nameZh: '晨辉皇家骑士金线修身马裤', slot: 'lower_outfit', collectionId: 'sunspire_royal_court', silhouette: 'breeches', patterns: ['gold_piping', 'vertical_pinstripes'], defaultPrimaryDye: 'dye_bone_porcelain_ivory', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(118), FACTION('kingdom_sunspire', 96, '晨辉王都骑兵军需裁缝定制')] },
  { id: 'lower_sunspire_velvet_pleated_skirt', nameZh: '王都舞会丝绒鎏金百褶长裙', slot: 'lower_outfit', collectionId: 'sunspire_royal_court', silhouette: 'pleated_skirt', patterns: ['gold_piping', 'diamond_damask'], defaultPrimaryDye: 'dye_lapis_royal_blue', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'epic', acquisitionChannels: [AUCTION(250), BOUTIQUE(280)] },

  { id: 'lower_elven_glade_pleated_skirt', nameZh: '翠枝花语林间百褶垂摆长裙', slot: 'lower_outfit', collectionId: 'emerald_bough_elven', silhouette: 'pleated_skirt', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_bamboo_celadon', defaultAccentDye: 'dye_malachite_emerald', hardwarePalette: 'celadon_jade_gold', rarity: 'rare', acquisitionChannels: [BOUTIQUE(126), CRAFT(2, 4, 'dye_bamboo_celadon')] },
  { id: 'lower_elven_strider_breeches', nameZh: '林冠踏叶修身鹿绒猎裤', slot: 'lower_outfit', collectionId: 'emerald_bough_elven', silhouette: 'breeches', patterns: ['leaf_vein_embroidery', 'cross_lacing'], defaultPrimaryDye: 'dye_moss_olive', defaultAccentDye: 'dye_pine_needle_forest', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [FACTION('emerald_enclave', 66, '翠枝哨站织皮匠定做'), CRAFT(2, 2, 'dye_moss_olive')] },
  { id: 'lower_elven_lily_wrap_culottes', nameZh: '灵泉白睡莲宽摆行吟裙裤', slot: 'lower_outfit', collectionId: 'emerald_bough_elven', silhouette: 'sailor_wide_trousers', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_bone_porcelain_ivory', defaultAccentDye: 'dye_verdigris_mint', hardwarePalette: 'celadon_jade_gold', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(74)] },

  { id: 'lower_dwarf_forge_kneepad_trousers', nameZh: '铜砧锻炉铆皮护膝重工装裤', slot: 'lower_outfit', collectionId: 'copperanvil_dwarven', silhouette: 'work_kneepad_pants', patterns: ['dwarven_fretwork', 'leather_welts'], defaultPrimaryDye: 'dye_slate_ash_charcoal', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [FACTION('copperanvil_hold', 58, '铜砧矿业行会工装台购置'), BOUTIQUE(66)] },
  { id: 'lower_dwarf_thane_pleated_kilt', nameZh: '铜砧氏族回纹重呢百褶战裙', slot: 'lower_outfit', collectionId: 'copperanvil_dwarven', silhouette: 'pleated_skirt', patterns: ['dwarven_fretwork', 'gold_piping'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [BOUTIQUE(122), AUCTION(115)] },

  { id: 'lower_maritime_sailor_wide_pants', nameZh: '白鸥甲板水手排扣宽腿裤', slot: 'lower_outfit', collectionId: 'whitegull_maritime', silhouette: 'sailor_wide_trousers', patterns: ['horizontal_stripes'], defaultPrimaryDye: 'dye_deep_sea_navy', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'antique_brass', rarity: 'common', acquisitionChannels: [PEDDLER(25), BOUTIQUE(34), CRAFT(1, 3, 'dye_deep_sea_navy')] },
  { id: 'lower_maritime_captain_breeches', nameZh: '远洋舰长白帆修身礼装马裤', slot: 'lower_outfit', collectionId: 'whitegull_maritime', silhouette: 'breeches', patterns: ['gold_piping'], defaultPrimaryDye: 'dye_bone_porcelain_ivory', defaultAccentDye: 'dye_deep_sea_navy', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(112)] },
  { id: 'lower_maritime_dockwright_kneepad_pants', nameZh: '船坞修船匠防沥青护膝帆布裤', slot: 'lower_outfit', collectionId: 'whitegull_maritime', silhouette: 'work_kneepad_pants', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_woad_indigo', defaultAccentDye: 'dye_oak_bark_tan', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(28), BOUTIQUE(36)] },

  { id: 'lower_nomad_suede_riding_chaps', nameZh: '敕勒草原麂皮内衬骑射靴裤', slot: 'lower_outfit', collectionId: 'chile_steppe_nomad', silhouette: 'nomad_riding_chaps', patterns: ['steppe_cloud_scroll', 'leather_welts'], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_ochre_terracotta', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [FACTION('chile_khanate', 72, '敕勒马场鞍具裁缝铺定制'), CRAFT(3, 2, 'dye_walnut_deep_brown')] },
  { id: 'lower_nomad_festival_pleated_skirt', nameZh: '那达慕彩云滚边旋舞百褶裙', slot: 'lower_outfit', collectionId: 'chile_steppe_nomad', silhouette: 'pleated_skirt', patterns: ['steppe_cloud_scroll', 'horizontal_stripes'], defaultPrimaryDye: 'dye_gentian_sky_azure', defaultAccentDye: 'dye_cochineal_scarlet', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [BOUTIQUE(132), AUCTION(120)] },

  { id: 'lower_troupe_stage_striped_breeches', nameZh: '吟游剧团竖纹丝绸紧身马裤', slot: 'lower_outfit', collectionId: 'troubadour_troupe', silhouette: 'breeches', patterns: ['vertical_pinstripes', 'gold_piping'], defaultPrimaryDye: 'dye_violet_amethyst', defaultAccentDye: 'dye_camellia_blush', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [BOUTIQUE(116)] },
  { id: 'lower_troupe_dancer_layered_skirt', nameZh: '巡演舞娘山茶绯粉千褶长裙', slot: 'lower_outfit', collectionId: 'troubadour_troupe', silhouette: 'pleated_skirt', patterns: ['diamond_damask', 'gold_piping'], defaultPrimaryDye: 'dye_camellia_blush', defaultAccentDye: 'dye_wild_rose_coral', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [AUCTION(175), BOUTIQUE(165)] },

  { id: 'lower_academy_pleated_uniform_skirt', nameZh: '星院学园靛青银边百褶制服裙', slot: 'lower_outfit', collectionId: 'starfall_academy', silhouette: 'pleated_skirt', patterns: ['star_rune_stitch', 'gold_piping'], defaultPrimaryDye: 'dye_woad_indigo', defaultAccentDye: 'dye_pearl_silver_grey', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [FACTION('starfall_academy', 78, '星陨学园礼服司申领'), BOUTIQUE(92)] },
  { id: 'lower_academy_scholar_tailored_slacks', nameZh: '星院讲席学者笔挺修身长裤', slot: 'lower_outfit', collectionId: 'starfall_academy', silhouette: 'breeches', patterns: ['star_rune_stitch', 'vertical_pinstripes'], defaultPrimaryDye: 'dye_obsidian_pitch_black', defaultAccentDye: 'dye_pearl_silver_grey', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(86)] },

  { id: 'lower_common_patched_rolled_hemp_pants', nameZh: '破旧卷边草绳系腰粗麻裤', slot: 'lower_outfit', collectionId: 'commoner_artisan_wayfarer', silhouette: 'ragged_rolled_linen_pants', patterns: ['patchwork_wear'], defaultPrimaryDye: 'dye_raw_flax_oat', defaultAccentDye: 'dye_chestnut_umber', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(9), CRAFT(0, 2, 'dye_raw_flax_oat')] },
  { id: 'lower_common_carpenter_kneepad_pants', nameZh: '市井木匠厚帆布护膝工装裤', slot: 'lower_outfit', collectionId: 'commoner_artisan_wayfarer', silhouette: 'work_kneepad_pants', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_oak_bark_tan', defaultAccentDye: 'dye_walnut_deep_brown', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(22), BOUTIQUE(28)] },
  { id: 'lower_common_country_linen_skirt', nameZh: '田园农庄碎花滚边亚麻长裙', slot: 'lower_outfit', collectionId: 'commoner_artisan_wayfarer', silhouette: 'pleated_skirt', patterns: ['horizontal_stripes'], defaultPrimaryDye: 'dye_hydrangea_mist_blue', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(20), CRAFT(1, 3, 'dye_hydrangea_mist_blue')] },
  { id: 'lower_common_mudstained_wayfarer_pants', nameZh: '泥泞古道补丁挽腿行脚裤', slot: 'lower_outfit', collectionId: 'commoner_artisan_wayfarer', silhouette: 'ragged_rolled_linen_pants', patterns: ['patchwork_wear', 'leather_welts'], defaultPrimaryDye: 'dye_slate_ash_charcoal', defaultAccentDye: 'dye_oak_bark_tan', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(12)] },

  // ==========================================================================
  // SLOT 5: footwear_shoes (20 Garments across 8 Collections)
  // ==========================================================================
  { id: 'shoe_sunspire_cavalier_riding_boots', nameZh: '晨辉皇家金马刺翻毛长筒马靴', slot: 'footwear_shoes', collectionId: 'sunspire_royal_court', silhouette: 'cavalier_cuffed_boots', patterns: ['gold_piping', 'fur_collar_trim'], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(125), FACTION('kingdom_sunspire', 102, '晨辉王都御马监靴匠定制')] },
  { id: 'shoe_sunspire_court_buckle_brogues', nameZh: '王都宫廷金扣雕花漆皮礼鞋', slot: 'footwear_shoes', collectionId: 'sunspire_royal_court', silhouette: 'brogue_dress_shoes', patterns: ['gold_piping'], defaultPrimaryDye: 'dye_obsidian_pitch_black', defaultAccentDye: 'dye_pomegranate_ruby', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(110), AUCTION(98)] },

  { id: 'shoe_elven_deerskin_leaf_boots', nameZh: '翠枝无声踏苔轻便鹿皮短靴', slot: 'footwear_shoes', collectionId: 'emerald_bough_elven', silhouette: 'deerskin_ankle_boots', patterns: ['leaf_vein_embroidery', 'cross_lacing'], defaultPrimaryDye: 'dye_pine_needle_forest', defaultAccentDye: 'dye_bamboo_celadon', hardwarePalette: 'celadon_jade_gold', rarity: 'uncommon', acquisitionChannels: [FACTION('emerald_enclave', 64, '翠枝林地鹿皮靴匠裁制'), CRAFT(2, 2, 'dye_pine_needle_forest')] },
  { id: 'shoe_elven_vine_woven_sandals', nameZh: '灵泉青藤绑带轻语凉鞋', slot: 'footwear_shoes', collectionId: 'emerald_bough_elven', silhouette: 'woven_straw_sandals', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_malachite_emerald', defaultAccentDye: 'dye_sunflower_lemon', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(24), CRAFT(0, 3, 'dye_malachite_emerald')] },

  { id: 'shoe_dwarf_steeltoe_riveted_boots', nameZh: '铜砧包钢头双排铆钉工匠重靴', slot: 'footwear_shoes', collectionId: 'copperanvil_dwarven', silhouette: 'riveted_artisan_boots', patterns: ['dwarven_fretwork', 'leather_welts'], defaultPrimaryDye: 'dye_chestnut_umber', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [FACTION('copperanvil_hold', 68, '铜砧铁匠公会护具台购置'), BOUTIQUE(78)] },
  { id: 'shoe_dwarf_guildmaster_brogues', nameZh: '铜砧商会金铜方扣厚底礼鞋', slot: 'footwear_shoes', collectionId: 'copperanvil_dwarven', silhouette: 'brogue_dress_shoes', patterns: ['dwarven_fretwork'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [BOUTIQUE(96)] },

  { id: 'shoe_maritime_captain_cuffed_sea_boots', nameZh: '白鸥船长防浪翻口牛皮高筒靴', slot: 'footwear_shoes', collectionId: 'whitegull_maritime', silhouette: 'cavalier_cuffed_boots', patterns: ['leather_welts', 'gold_piping'], defaultPrimaryDye: 'dye_obsidian_pitch_black', defaultAccentDye: 'dye_deep_sea_navy', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(118)] },
  { id: 'shoe_maritime_deckhand_rope_sandals', nameZh: '港湾水手防滑麻绳草编甲板鞋', slot: 'footwear_shoes', collectionId: 'whitegull_maritime', silhouette: 'woven_straw_sandals', patterns: ['horizontal_stripes'], defaultPrimaryDye: 'dye_woad_indigo', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(16), CRAFT(0, 2, 'dye_woad_indigo')] },
  { id: 'shoe_maritime_harbor_riveted_waders', nameZh: '船坞涉水铆铜厚油皮短靴', slot: 'footwear_shoes', collectionId: 'whitegull_maritime', silhouette: 'riveted_artisan_boots', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_slate_ash_charcoal', defaultAccentDye: 'dye_hydrangea_mist_blue', hardwarePalette: 'antique_brass', rarity: 'uncommon', acquisitionChannels: [PEDDLER(44), BOUTIQUE(52)] },

  { id: 'shoe_nomad_felt_lined_riding_boots', nameZh: '敕勒毛毡内衬云头翘尖马靴', slot: 'footwear_shoes', collectionId: 'chile_steppe_nomad', silhouette: 'cavalier_cuffed_boots', patterns: ['steppe_cloud_scroll', 'fur_collar_trim'], defaultPrimaryDye: 'dye_ochre_terracotta', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [FACTION('chile_khanate', 98, '敕勒王帐靴匠手工缝制'), CRAFT(3, 1, 'dye_ochre_terracotta')] },
  { id: 'shoe_nomad_steppe_suede_ankle_boots', nameZh: '草原牧人轻软羊皮系带短靴', slot: 'footwear_shoes', collectionId: 'chile_steppe_nomad', silhouette: 'deerskin_ankle_boots', patterns: ['steppe_cloud_scroll'], defaultPrimaryDye: 'dye_oak_bark_tan', defaultAccentDye: 'dye_gentian_sky_azure', hardwarePalette: 'sterling_silver', rarity: 'common', acquisitionChannels: [PEDDLER(32), CRAFT(2, 1, 'dye_oak_bark_tan')] },

  { id: 'shoe_troupe_velvet_ribbon_brogues', nameZh: '吟游剧团丝绒银扣舞台舞鞋', slot: 'footwear_shoes', collectionId: 'troubadour_troupe', silhouette: 'brogue_dress_shoes', patterns: ['diamond_damask', 'gold_piping'], defaultPrimaryDye: 'dye_violet_amethyst', defaultAccentDye: 'dye_camellia_blush', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [BOUTIQUE(108), AUCTION(115)] },
  { id: 'shoe_troupe_fencer_cuffed_boots', nameZh: '剧团剑伶绯红翻檐轻骑长靴', slot: 'footwear_shoes', collectionId: 'troubadour_troupe', silhouette: 'cavalier_cuffed_boots', patterns: ['diamond_damask'], defaultPrimaryDye: 'dye_cochineal_scarlet', defaultAccentDye: 'dye_sunflower_lemon', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [AUCTION(150)] },

  { id: 'shoe_academy_silver_buckle_loafers', nameZh: '星院学园银扣黑革制服礼鞋', slot: 'footwear_shoes', collectionId: 'starfall_academy', silhouette: 'brogue_dress_shoes', patterns: ['star_rune_stitch'], defaultPrimaryDye: 'dye_obsidian_pitch_black', defaultAccentDye: 'dye_pearl_silver_grey', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [FACTION('starfall_academy', 62, '星陨学园庶务司配发'), BOUTIQUE(74)] },
  { id: 'shoe_academy_field_expedition_boots', nameZh: '星院遗迹考察绑带防滑短靴', slot: 'footwear_shoes', collectionId: 'starfall_academy', silhouette: 'deerskin_ankle_boots', patterns: ['star_rune_stitch', 'cross_lacing'], defaultPrimaryDye: 'dye_woad_indigo', defaultAccentDye: 'dye_lavender_lilac', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(68)] },

  { id: 'shoe_common_straw_wayfarer_sandals', nameZh: '稻草细编行脚麻耳草凉鞋', slot: 'footwear_shoes', collectionId: 'commoner_artisan_wayfarer', silhouette: 'woven_straw_sandals', patterns: [], defaultPrimaryDye: 'dye_raw_flax_oat', defaultAccentDye: 'dye_madder_crimson', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(8), CRAFT(0, 2, 'dye_raw_flax_oat')] },
  { id: 'shoe_common_deerskin_walker_boots', nameZh: '旅途风霜软底鹿皮行路短靴', slot: 'footwear_shoes', collectionId: 'commoner_artisan_wayfarer', silhouette: 'deerskin_ankle_boots', patterns: ['cross_lacing'], defaultPrimaryDye: 'dye_oak_bark_tan', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(22), BOUTIQUE(28)] },
  { id: 'shoe_common_mason_hobnail_boots', nameZh: '石匠铁掌铆钉耐摩重工靴', slot: 'footwear_shoes', collectionId: 'commoner_artisan_wayfarer', silhouette: 'riveted_artisan_boots', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_slate_ash_charcoal', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(26), BOUTIQUE(34)] },
  { id: 'shoe_common_patched_canvas_shoes', nameZh: '市井补丁布帮粗麻便鞋', slot: 'footwear_shoes', collectionId: 'commoner_artisan_wayfarer', silhouette: 'deerskin_ankle_boots', patterns: ['patchwork_wear'], defaultPrimaryDye: 'dye_mugwort_sage', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(10), CRAFT(1, 2, 'dye_mugwort_sage')] },
  { id: 'shoe_common_merchant_clean_brogues', nameZh: '街坊掌柜擦亮铜扣体面皮鞋', slot: 'footwear_shoes', collectionId: 'commoner_artisan_wayfarer', silhouette: 'brogue_dress_shoes', patterns: [], defaultPrimaryDye: 'dye_chestnut_umber', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'antique_brass', rarity: 'common', acquisitionChannels: [BOUTIQUE(40)] },

  // ==========================================================================
  // SLOT 6: cloak_backpiece (20 Garments across 8 Collections)
  // ==========================================================================
  { id: 'cloak_sunspire_heraldic_swallowtail', nameZh: '晨辉王廷金绶双燕尾礼服披风', slot: 'cloak_backpiece', collectionId: 'sunspire_royal_court', silhouette: 'swallowtail_dress_cape', patterns: ['gold_piping', 'diamond_damask'], defaultPrimaryDye: 'dye_lapis_royal_blue', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'epic', acquisitionChannels: [AUCTION(290), FACTION('kingdom_sunspire', 240, '晨辉王都宫廷礼官授勋定制')] },
  { id: 'cloak_sunspire_ermine_winter_greatcape', nameZh: '王都白鼬毛领御寒丝绒大氅', slot: 'cloak_backpiece', collectionId: 'sunspire_royal_court', silhouette: 'fur_collared_greatcoat_cape', patterns: ['gold_piping', 'fur_collar_trim'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'antique_brass', rarity: 'epic', acquisitionChannels: [AUCTION(340), BOUTIQUE(380)] },

  { id: 'cloak_elven_leaf_mantle_short_cloak', nameZh: '翠枝银叶胸针林间轻行短斗篷', slot: 'cloak_backpiece', collectionId: 'emerald_bough_elven', silhouette: 'short_travel_cloak', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_malachite_emerald', defaultAccentDye: 'dye_bamboo_celadon', hardwarePalette: 'celadon_jade_gold', rarity: 'rare', acquisitionChannels: [FACTION('emerald_enclave', 110, '翠枝林地织叶师定制'), CRAFT(2, 3, 'dye_malachite_emerald')] },
  { id: 'cloak_elven_apothecary_herb_basket', nameZh: '翠谷灵草师青竹藤编采药背篓', slot: 'cloak_backpiece', collectionId: 'emerald_bough_elven', silhouette: 'herbalist_bamboo_basket', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_bamboo_celadon', defaultAccentDye: 'dye_marigold_warm_yellow', hardwarePalette: 'natural_bamboo_straw', rarity: 'uncommon', acquisitionChannels: [PEDDLER(42), CRAFT(0, 4, 'dye_bamboo_celadon')] },
  { id: 'cloak_elven_moonlight_swallowtail', nameZh: '星月林冠蝉翼燕尾长披风', slot: 'cloak_backpiece', collectionId: 'emerald_bough_elven', silhouette: 'swallowtail_dress_cape', patterns: ['leaf_vein_embroidery', 'gold_piping'], defaultPrimaryDye: 'dye_glacier_ice_cyan', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [BOUTIQUE(168)] },

  { id: 'cloak_dwarf_bearfur_thane_greatcape', nameZh: '铜砧岩熊厚毛领金扣御寒大氅', slot: 'cloak_backpiece', collectionId: 'copperanvil_dwarven', silhouette: 'fur_collared_greatcoat_cape', patterns: ['dwarven_fretwork', 'fur_collar_trim'], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_chestnut_umber', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [FACTION('copperanvil_hold', 148, '铜砧山城冬装军需官定制'), BOUTIQUE(172)] },
  { id: 'cloak_dwarf_prospector_ore_basket', nameZh: '铜砧勘矿师铁箍竹篾矿石背篓', slot: 'cloak_backpiece', collectionId: 'copperanvil_dwarven', silhouette: 'herbalist_bamboo_basket', patterns: ['dwarven_fretwork'], defaultPrimaryDye: 'dye_ochre_terracotta', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [PEDDLER(46), BOUTIQUE(55)] },

  { id: 'cloak_maritime_admiral_storm_cape', nameZh: '白鸥舰队司令金锚双尾挡风披风', slot: 'cloak_backpiece', collectionId: 'whitegull_maritime', silhouette: 'swallowtail_dress_cape', patterns: ['gold_piping', 'horizontal_stripes'], defaultPrimaryDye: 'dye_deep_sea_navy', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(164), MILESTONE('milestone_storm_voyage_captain', '驾驶远洋帆船穿越暴风雨海域平安返航后由海事公会授勋')] },
  { id: 'cloak_maritime_watch_short_oilcape', nameZh: '雾角瞭望手防雨油布短斗篷', slot: 'cloak_backpiece', collectionId: 'whitegull_maritime', silhouette: 'short_travel_cloak', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_slate_ash_charcoal', defaultAccentDye: 'dye_madder_crimson', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(32), BOUTIQUE(40)] },

  { id: 'cloak_nomad_wolffur_blizzard_greatcape', nameZh: '敕勒苍狼毛领暴雪行军大氅', slot: 'cloak_backpiece', collectionId: 'chile_steppe_nomad', silhouette: 'fur_collared_greatcoat_cape', patterns: ['steppe_cloud_scroll', 'fur_collar_trim'], defaultPrimaryDye: 'dye_ochre_terracotta', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [FACTION('chile_khanate', 152, '敕勒王帐皮毛匠师缝制'), CRAFT(5, 2, 'dye_ochre_terracotta')] },
  { id: 'cloak_nomad_horseman_short_mantle', nameZh: '草原轻骑云纹迎风短披肩', slot: 'cloak_backpiece', collectionId: 'chile_steppe_nomad', silhouette: 'short_travel_cloak', patterns: ['steppe_cloud_scroll'], defaultPrimaryDye: 'dye_gentian_sky_azure', defaultAccentDye: 'dye_marigold_warm_yellow', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [PEDDLER(52), CRAFT(3, 1, 'dye_gentian_sky_azure')] },

  { id: 'cloak_troupe_bard_lute_shawl', nameZh: '游吟诗人丝绒披肩与斜背鲁特琴囊', slot: 'cloak_backpiece', collectionId: 'troubadour_troupe', silhouette: 'bard_lute_shawl', patterns: ['diamond_damask', 'gold_piping'], defaultPrimaryDye: 'dye_violet_amethyst', defaultAccentDye: 'dye_sunflower_lemon', hardwarePalette: 'antique_brass', rarity: 'epic', acquisitionChannels: [BOUTIQUE(195), MILESTONE('milestone_wanderer_ballad_complete', '集齐大陆四方民谣在篝火晚会弹唱后由老吟游诗人赠琴披肩')] },
  { id: 'cloak_troupe_ballad_crimson_lute_cape', nameZh: '绯红歌伶斜裁琴囊半边披风', slot: 'cloak_backpiece', collectionId: 'troubadour_troupe', silhouette: 'bard_lute_shawl', patterns: ['horizontal_stripes'], defaultPrimaryDye: 'dye_cochineal_scarlet', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [AUCTION(180), BOUTIQUE(170)] },

  { id: 'cloak_academy_stargazer_swallowtail', nameZh: '星院观星学士星轨刺绣燕尾斗篷', slot: 'cloak_backpiece', collectionId: 'starfall_academy', silhouette: 'swallowtail_dress_cape', patterns: ['star_rune_stitch', 'gold_piping'], defaultPrimaryDye: 'dye_woad_indigo', defaultAccentDye: 'dye_pearl_silver_grey', hardwarePalette: 'sterling_silver', rarity: 'rare', acquisitionChannels: [FACTION('starfall_academy', 138, '星陨学园礼服司授予'), BOUTIQUE(156)] },
  { id: 'cloak_academy_prefect_short_cape', nameZh: '星院巡查生银扣制服短披风', slot: 'cloak_backpiece', collectionId: 'starfall_academy', silhouette: 'short_travel_cloak', patterns: ['star_rune_stitch'], defaultPrimaryDye: 'dye_iris_twilight', defaultAccentDye: 'dye_lavender_lilac', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(78), CRAFT(2, 2, 'dye_iris_twilight')] },

  { id: 'cloak_common_herbalist_bamboo_creel', nameZh: '山野采药人青竹背篓与粗布铺盖卷', slot: 'cloak_backpiece', collectionId: 'commoner_artisan_wayfarer', silhouette: 'herbalist_bamboo_basket', patterns: [], defaultPrimaryDye: 'dye_mugwort_sage', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(18), CRAFT(0, 3, 'dye_mugwort_sage')] },
  { id: 'cloak_common_wayfarer_short_cloak', nameZh: '旅人铜针扣挡尘羊毛短斗篷', slot: 'cloak_backpiece', collectionId: 'commoner_artisan_wayfarer', silhouette: 'short_travel_cloak', patterns: [], defaultPrimaryDye: 'dye_oak_bark_tan', defaultAccentDye: 'dye_chestnut_umber', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(22), BOUTIQUE(28), CRAFT(2, 1, 'dye_oak_bark_tan')] },
  { id: 'cloak_common_patchwork_rain_poncho', nameZh: '风霜浪人打补丁旧油布披风', slot: 'cloak_backpiece', collectionId: 'commoner_artisan_wayfarer', silhouette: 'patchwork_vagabond_mantle', patterns: ['patchwork_wear'], defaultPrimaryDye: 'dye_slate_ash_charcoal', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(13), CRAFT(1, 2, 'dye_slate_ash_charcoal')] },
  { id: 'cloak_common_shepherd_fleece_greatcape', nameZh: '高地牧羊人未漂厚羊毛御寒披氅', slot: 'cloak_backpiece', collectionId: 'commoner_artisan_wayfarer', silhouette: 'fur_collared_greatcoat_cape', patterns: ['fur_collar_trim'], defaultPrimaryDye: 'dye_raw_flax_oat', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [CRAFT(4, 1, 'dye_raw_flax_oat'), PEDDLER(36)] },
  { id: 'cloak_common_street_busker_lute_wrap', nameZh: '街头卖艺少年旧木琴粗麻披肩', slot: 'cloak_backpiece', collectionId: 'commoner_artisan_wayfarer', silhouette: 'bard_lute_shawl', patterns: ['patchwork_wear'], defaultPrimaryDye: 'dye_autumn_maple_rust', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(38)] },

  // ==========================================================================
  // SLOT 7: waist_ornament (20 Garments across 8 Collections)
  // ==========================================================================
  { id: 'waist_sunspire_heraldic_brass_belt', nameZh: '晨辉狮纹雕花黄铜扣宽皮腰带', slot: 'waist_ornament', collectionId: 'sunspire_royal_court', silhouette: 'brass_buckle_belt', patterns: ['gold_piping'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'antique_brass', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(58), FACTION('kingdom_sunspire', 46, '晨辉王都军需皮具官配发')] },
  { id: 'waist_sunspire_royal_jade_tassel', nameZh: '王廷白玉双穗礼剑佩饰', slot: 'waist_ornament', collectionId: 'sunspire_royal_court', silhouette: 'jade_tassel_pendant', patterns: ['gold_piping'], defaultPrimaryDye: 'dye_lapis_royal_blue', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'celadon_jade_gold', rarity: 'rare', acquisitionChannels: [AUCTION(160), BOUTIQUE(145)] },

  { id: 'waist_elven_fragrant_herb_sachet', nameZh: '翠枝月瓣安神刺绣香囊荷包', slot: 'waist_ornament', collectionId: 'emerald_bough_elven', silhouette: 'embroidered_sachet_pouch', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_malachite_emerald', defaultAccentDye: 'dye_sunflower_lemon', hardwarePalette: 'celadon_jade_gold', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(52), CRAFT(0, 2, 'dye_malachite_emerald')] },
  { id: 'waist_elven_celadon_jade_pendant', nameZh: '古树青玉剑穗流苏腰佩', slot: 'waist_ornament', collectionId: 'emerald_bough_elven', silhouette: 'jade_tassel_pendant', patterns: ['leaf_vein_embroidery'], defaultPrimaryDye: 'dye_bamboo_celadon', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'celadon_jade_gold', rarity: 'rare', acquisitionChannels: [FACTION('emerald_enclave', 95, '翠枝玉雕师与织师联手定制')] },

  { id: 'waist_dwarf_master_tool_holster', nameZh: '铜砧匠师挂钳铆铜工具腰带', slot: 'waist_ornament', collectionId: 'copperanvil_dwarven', silhouette: 'artisan_tool_holster', patterns: ['dwarven_fretwork', 'leather_welts'], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [FACTION('copperanvil_hold', 54, '铜砧铁匠行会工具台购置'), BOUTIQUE(64)] },
  { id: 'waist_dwarf_darkale_pewter_flask', nameZh: '铜砧矮人烈麦酒锤纹锡酒壶挂带', slot: 'waist_ornament', collectionId: 'copperanvil_dwarven', silhouette: 'pewter_hip_flask', patterns: ['dwarven_fretwork'], defaultPrimaryDye: 'dye_chestnut_umber', defaultAccentDye: 'dye_pomegranate_ruby', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(56), PEDDLER(48)] },
  { id: 'waist_dwarf_gold_abacus_ledger_belt', nameZh: '铜砧金库掌柜红铜五珠小算盘腰挂', slot: 'waist_ornament', collectionId: 'copperanvil_dwarven', silhouette: 'shopkeeper_mini_abacus', patterns: ['dwarven_fretwork'], defaultPrimaryDye: 'dye_pomegranate_ruby', defaultAccentDye: 'dye_turmeric_dark_gold', hardwarePalette: 'warm_copper', rarity: 'rare', acquisitionChannels: [BOUTIQUE(92), MILESTONE('milestone_prosperous_shopkeeper_week', '经营自家租赁商铺连续盈利满一周后由商会总会赠予金算盘腰挂')] },

  { id: 'waist_maritime_anchor_buckle_belt', nameZh: '白鸥海锚黄铜方扣水手宽皮带', slot: 'waist_ornament', collectionId: 'whitegull_maritime', silhouette: 'brass_buckle_belt', patterns: ['horizontal_stripes'], defaultPrimaryDye: 'dye_deep_sea_navy', defaultAccentDye: 'dye_bone_porcelain_ivory', hardwarePalette: 'antique_brass', rarity: 'common', acquisitionChannels: [PEDDLER(24), BOUTIQUE(32)] },
  { id: 'waist_maritime_rum_hip_flask', nameZh: '远洋水手御寒朗姆铜扁壶腰带', slot: 'waist_ornament', collectionId: 'whitegull_maritime', silhouette: 'pewter_hip_flask', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_woad_indigo', defaultAccentDye: 'dye_madder_crimson', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [PEDDLER(42), BOUTIQUE(50)] },

  { id: 'waist_nomad_kumis_silver_flask', nameZh: '敕勒马奶酒银雕扁壶皮腰带', slot: 'waist_ornament', collectionId: 'chile_steppe_nomad', silhouette: 'pewter_hip_flask', patterns: ['steppe_cloud_scroll'], defaultPrimaryDye: 'dye_ochre_terracotta', defaultAccentDye: 'dye_gentian_sky_azure', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [FACTION('chile_khanate', 64, '敕勒营帐银匠打制'), PEDDLER(56)] },
  { id: 'waist_nomad_steppe_spice_sachet', nameZh: '草原百里香流苏织锦荷包带', slot: 'waist_ornament', collectionId: 'chile_steppe_nomad', silhouette: 'embroidered_sachet_pouch', patterns: ['steppe_cloud_scroll'], defaultPrimaryDye: 'dye_gentian_sky_azure', defaultAccentDye: 'dye_cochineal_scarlet', hardwarePalette: 'warm_copper', rarity: 'uncommon', acquisitionChannels: [PEDDLER(38), CRAFT(1, 2, 'dye_gentian_sky_azure')] },

  { id: 'waist_troupe_rose_perfume_sachet', nameZh: '夜莺歌姬蔷薇香粉金线荷包', slot: 'waist_ornament', collectionId: 'troubadour_troupe', silhouette: 'embroidered_sachet_pouch', patterns: ['diamond_damask', 'gold_piping'], defaultPrimaryDye: 'dye_camellia_blush', defaultAccentDye: 'dye_violet_amethyst', hardwarePalette: 'antique_brass', rarity: 'rare', acquisitionChannels: [BOUTIQUE(88), AUCTION(96)] },
  { id: 'waist_troupe_duelist_sword_tassel', nameZh: '剧团剑舞者紫金流苏玉佩腰绶', slot: 'waist_ornament', collectionId: 'troubadour_troupe', silhouette: 'jade_tassel_pendant', patterns: ['diamond_damask'], defaultPrimaryDye: 'dye_violet_amethyst', defaultAccentDye: 'dye_sunflower_lemon', hardwarePalette: 'celadon_jade_gold', rarity: 'rare', acquisitionChannels: [AUCTION(135)] },

  { id: 'waist_academy_astrolabe_scroll_belt', nameZh: '星院学徒银星圆扣典籍挂带', slot: 'waist_ornament', collectionId: 'starfall_academy', silhouette: 'brass_buckle_belt', patterns: ['star_rune_stitch'], defaultPrimaryDye: 'dye_woad_indigo', defaultAccentDye: 'dye_pearl_silver_grey', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [FACTION('starfall_academy', 48, '星陨学园礼服司配发'), BOUTIQUE(58)] },
  { id: 'waist_academy_alchemist_vial_holster', nameZh: '星院药剂师多格试剂皮挂带', slot: 'waist_ornament', collectionId: 'starfall_academy', silhouette: 'artisan_tool_holster', patterns: ['star_rune_stitch'], defaultPrimaryDye: 'dye_mulberry_plum', defaultAccentDye: 'dye_lavender_lilac', hardwarePalette: 'sterling_silver', rarity: 'uncommon', acquisitionChannels: [BOUTIQUE(66)] },

  { id: 'waist_common_shopkeeper_abacus_pendant', nameZh: '街坊掌柜黄杨木小算盘与账房钥匙挂件', slot: 'waist_ornament', collectionId: 'commoner_artisan_wayfarer', silhouette: 'shopkeeper_mini_abacus', patterns: [], defaultPrimaryDye: 'dye_walnut_deep_brown', defaultAccentDye: 'dye_madder_crimson', hardwarePalette: 'antique_brass', rarity: 'common', acquisitionChannels: [PEDDLER(26), BOUTIQUE(34)] },
  { id: 'waist_common_brass_buckle_leather_belt', nameZh: '厚实牛皮黄铜方扣日常腰带', slot: 'waist_ornament', collectionId: 'commoner_artisan_wayfarer', silhouette: 'brass_buckle_belt', patterns: [], defaultPrimaryDye: 'dye_oak_bark_tan', defaultAccentDye: 'dye_amber_beeswax', hardwarePalette: 'antique_brass', rarity: 'common', acquisitionChannels: [PEDDLER(14), BOUTIQUE(18)] },
  { id: 'waist_common_mugwort_mosquito_sachet', nameZh: '农家端午艾草驱虫粗布香囊', slot: 'waist_ornament', collectionId: 'commoner_artisan_wayfarer', silhouette: 'embroidered_sachet_pouch', patterns: [], defaultPrimaryDye: 'dye_mugwort_sage', defaultAccentDye: 'dye_madder_crimson', hardwarePalette: 'natural_bamboo_straw', rarity: 'common', acquisitionChannels: [PEDDLER(10), CRAFT(0, 1, 'dye_mugwort_sage')] },
  { id: 'waist_common_wayfarer_tin_water_flask', nameZh: '驿路行客粗皮带挂锡水壶', slot: 'waist_ornament', collectionId: 'commoner_artisan_wayfarer', silhouette: 'pewter_hip_flask', patterns: ['patchwork_wear'], defaultPrimaryDye: 'dye_raw_flax_oat', defaultAccentDye: 'dye_slate_ash_charcoal', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(16)] },
  { id: 'waist_common_carpenter_plier_holster', nameZh: '修屋木匠挂锤皮套腰带', slot: 'waist_ornament', collectionId: 'commoner_artisan_wayfarer', silhouette: 'artisan_tool_holster', patterns: ['leather_welts'], defaultPrimaryDye: 'dye_chestnut_umber', defaultAccentDye: 'dye_raw_flax_oat', hardwarePalette: 'forged_iron', rarity: 'common', acquisitionChannels: [PEDDLER(20), BOUTIQUE(26)] }
];

// Register all 140 canonical initial garments through the exact same public declarative pipeline!
registerFashionPack(INITIAL_140_GARMENT_BLUEPRINTS);

export const FASHION_GARMENTS_140_LIST = Object.freeze(INITIAL_140_GARMENT_BLUEPRINTS.map((b) => getFashionGarmentById(b.id)));
export const FASHION_GARMENTS_140_CATALOG = Object.freeze(
  Object.fromEntries(FASHION_GARMENTS_140_LIST.map((g) => [g.id, g]))
);

/**
 * Queries the canonical descriptor (including 4-layer shell offset, 18-partition
 * coverageMask/preserveMask, dual dye channels, silhouetteArchetypeId, and iconRecipe)
 * for any registered garment ID.
 */
export function getGarmentDescriptor(garmentId) {
  return getFashionGarmentById(garmentId);
}

/**
 * Lists all 140 canonical initial garment descriptors (with optional slot/layer/collection filter)
 * for runtime fitting and WP-04-05 offline 140-garment orthographic atlas baking.
 */
export function listAll140GarmentDescriptors(filter = null) {
  if (!filter) return FASHION_GARMENTS_140_LIST;
  return FASHION_GARMENTS_140_LIST.filter((g) => {
    const slotTarget = filter.slotId || filter.slot;
    if (slotTarget && g.slotId !== slotTarget) return false;
    if (filter.shellLayer && g.shellLayer !== filter.shellLayer) return false;
    if (filter.collectionId && g.collectionId !== filter.collectionId) return false;
    if (filter.silhouetteArchetypeId && g.silhouetteArchetypeId !== filter.silhouetteArchetypeId) return false;
    return true;
  });
}

/* ============================================================================
 * 6B. V19 R7-01 FULL SUPPLY-CHAIN TAILORING RECIPES (44 GARMENTS),
 *     8-SLOT OUTFIT LOOKBOOK CONSTANTS & 5D SOCIAL IMPRESSION TAXONOMY
 * ========================================================================== */

export const MAX_OUTFIT_LOOKBOOK_SLOTS = 8;

export const PHYSICAL_TAILOR_BENCH_TYPES = Object.freeze({
  homestead_spinning_loom: Object.freeze({
    id: 'homestead_spinning_loom',
    nameZh: '农庄木纺车织布机',
    maxDistanceM: DIEGETIC_TAILOR_INTERACTION_RADIUS_M
  }),
  leased_premises_tailor_table: Object.freeze({
    id: 'leased_premises_tailor_table',
    nameZh: '租屋工坊裁缝案台',
    maxDistanceM: DIEGETIC_TAILOR_INTERACTION_RADIUS_M
  }),
  city_boutique_cutting_table: Object.freeze({
    id: 'city_boutique_cutting_table',
    nameZh: '成衣庄绸缎裁剪台',
    maxDistanceM: DIEGETIC_TAILOR_INTERACTION_RADIUS_M
  }),
  tailoring_loom_bench: Object.freeze({
    id: 'tailoring_loom_bench',
    nameZh: '木纺车裁缝案台',
    maxDistanceM: DIEGETIC_TAILOR_INTERACTION_RADIUS_M
  }),
  tailor_boutique_counter: Object.freeze({
    id: 'tailor_boutique_counter',
    nameZh: '成衣庄裁衣柜台',
    maxDistanceM: DIEGETIC_TAILOR_INTERACTION_RADIUS_M
  })
});

/**
 * Exact 1:1 raw material registry aligned with FarmingAndHusbandry3D,
 * WildernessFaunaAndEcology3D, and MiningMetallurgyAndAlchemy3D.
 */
export const TAILORING_CANONICAL_RAW_MATERIALS = Object.freeze({
  prod_prime_white_wool: Object.freeze({
    itemId: 'prod_prime_white_wool',
    nameZh: '精品白羊毛',
    sourceModule: 'FarmingAndHusbandry3D',
    aliases: Object.freeze(['produce_cloud_white_wool', 'soft_lambswool_tuft'])
  }),
  prod_royal_cloud_wool: Object.freeze({
    itemId: 'prod_royal_cloud_wool',
    nameZh: '云绒羊驼细羊毛',
    sourceModule: 'FarmingAndHusbandry3D',
    aliases: Object.freeze(['prod_royal_golden_fleece'])
  }),
  fiber_retted_flax_tow: Object.freeze({
    itemId: 'fiber_retted_flax_tow',
    nameZh: '银溪亚麻长绒',
    sourceModule: 'FarmingAndHusbandry3D',
    aliases: Object.freeze(['crop_silverstream_flax', 'crop_linen_flax'])
  }),
  fiber_sunlit_cotton_boll: Object.freeze({
    itemId: 'fiber_sunlit_cotton_boll',
    nameZh: '云朵雪棉绒团',
    sourceModule: 'FarmingAndHusbandry3D',
    aliases: Object.freeze(['crop_sunlit_cloud_cotton'])
  }),
  mat_autumn_stag_hide: Object.freeze({
    itemId: 'mat_autumn_stag_hide',
    nameZh: '秋猎雄鹿柔韧皮',
    sourceModule: 'WildernessFaunaAndEcology3D',
    aliases: Object.freeze(['mat_coarse_bristle_hide'])
  }),
  mat_dappled_fawn_pelt: Object.freeze({
    itemId: 'mat_dappled_fawn_pelt',
    nameZh: '梅花软麂皮',
    sourceModule: 'WildernessFaunaAndEcology3D',
    aliases: Object.freeze(['mat_soft_hare_pelt'])
  }),
  mat_winter_wolf_glacial_pelt: Object.freeze({
    itemId: 'mat_winter_wolf_glacial_pelt',
    nameZh: '苍原霜狼毛皮',
    sourceModule: 'WildernessFaunaAndEcology3D',
    aliases: Object.freeze(['mat_dire_wolf_alpha_pelt', 'mat_crimson_fox_brush_pelt'])
  }),
  mat_yak_winter_shag_pelt: Object.freeze({
    itemId: 'mat_yak_winter_shag_pelt',
    nameZh: '雪山牦牛厚皮',
    sourceModule: 'WildernessFaunaAndEcology3D',
    aliases: Object.freeze(['mat_bactrian_winter_wool_felt'])
  }),
  ingot_naval_brass: Object.freeze({
    itemId: 'ingot_naval_brass',
    nameZh: '海事黄铜扣',
    sourceModule: 'MiningMetallurgyAndAlchemy3D',
    aliases: Object.freeze(['ingot_tin_bronze'])
  }),
  ingot_sterling_silver: Object.freeze({
    itemId: 'ingot_sterling_silver',
    nameZh: '纯银锭搭扣',
    sourceModule: 'MiningMetallurgyAndAlchemy3D',
    aliases: Object.freeze(['blank_silver_gilded_tableware'])
  }),
  ingot_red_copper: Object.freeze({
    itemId: 'ingot_red_copper',
    nameZh: '赤铜饰扣',
    sourceModule: 'MiningMetallurgyAndAlchemy3D',
    aliases: Object.freeze(['ingot_tin_bronze'])
  }),
  ingot_cast_pig_iron: Object.freeze({
    itemId: 'ingot_cast_pig_iron',
    nameZh: '高炉锻铁针扣',
    sourceModule: 'MiningMetallurgyAndAlchemy3D',
    aliases: Object.freeze(['ingot_folded_fine_steel'])
  })
});

function _buildCanonical44LoomRecipeForGarment(garment) {
  const ch = (garment.acquisitionChannels || []).find((c) => c.channelType === 'homestead_tailoring_craft');
  if (!ch) return null;
  const baseWool = Number(ch.craftRecipe?.woolQty || 0);
  const baseFlax = Number(ch.craftRecipe?.flaxQty || 0);
  const idStr = garment.id;
  const mats = [];

  const pushMat = (matId, qty) => {
    const cleanQty = Math.max(1, Math.round(Number(qty) || 1));
    const meta = TAILORING_CANONICAL_RAW_MATERIALS[matId];
    mats.push(
      Object.freeze({
        itemId: meta.itemId,
        nameZh: meta.nameZh,
        qty: cleanQty,
        sourceModule: meta.sourceModule
      })
    );
  };

  // 1. Pastoral Wool / Highland Cloud Fleece
  if (baseWool > 0) {
    if (baseWool >= 4 && (idStr.includes('ushanka') || idStr.includes('falconer') || idStr.includes('greatcape'))) {
      pushMat('prod_prime_white_wool', baseWool - 1);
      pushMat('prod_royal_cloud_wool', 1);
    } else {
      pushMat('prod_prime_white_wool', baseWool);
    }
  }

  // 2. Homestead Silverstream Flax & Sunlit Cloud Cotton
  if (baseFlax > 0) {
    const usesCottonBlend =
      idStr.includes('shirt') ||
      idStr.includes('vest') ||
      idStr.includes('smock') ||
      idStr.includes('skirt') ||
      idStr.includes('veil') ||
      idStr.includes('sachet') ||
      idStr.includes('canvas');
    if (usesCottonBlend && baseFlax >= 2) {
      pushMat('fiber_retted_flax_tow', Math.max(1, baseFlax - 1));
      pushMat('fiber_sunlit_cotton_boll', 1);
    } else if (usesCottonBlend && baseWool === 0) {
      pushMat('fiber_sunlit_cotton_boll', 1);
      pushMat('fiber_retted_flax_tow', baseFlax);
    } else {
      pushMat('fiber_retted_flax_tow', baseFlax);
    }
  }

  // 3. Wilderness Hunting Leather & Winter Pelts for boots, breeches, chaps, goggles & fur capes
  if (idStr.includes('wolffur') || idStr.includes('ushanka')) {
    pushMat('mat_winter_wolf_glacial_pelt', 1);
  } else if (idStr.includes('glacier_snow_goggles') || idStr.includes('felt_lined_riding_boots')) {
    pushMat('mat_yak_winter_shag_pelt', 1);
  } else if (idStr.includes('suede') || idStr.includes('chaps')) {
    pushMat('mat_dappled_fawn_pelt', 1);
  } else if (idStr.includes('deerskin') || idStr.includes('breeches') || idStr.includes('falconer_jacket')) {
    pushMat('mat_autumn_stag_hide', 1);
  }

  // 4. Blast Furnace Metallurgy Clasps, Buckles & Threading Hardware
  const hw = garment.hardwarePalette;
  if (hw === 'antique_brass') {
    pushMat('ingot_naval_brass', 1);
  } else if (hw === 'sterling_silver' || hw === 'celadon_jade_gold') {
    pushMat('ingot_sterling_silver', 1);
  } else if (hw === 'warm_copper') {
    pushMat('ingot_red_copper', 1);
  } else if (hw === 'forged_iron' && (garment.slot === 'cloak_backpiece' || idStr.includes('goggles'))) {
    pushMat('ingot_cast_pig_iron', 1);
  }

  return Object.freeze({
    recipeId: `loom_recipe_${garment.id}`,
    garmentId: garment.id,
    garmentNameZh: garment.nameZh,
    slot: garment.slot,
    collectionId: garment.collectionId,
    hardwarePalette: garment.hardwarePalette,
    maxBenchDistanceM: DIEGETIC_TAILOR_INTERACTION_RADIUS_M,
    allowedBenchTypes: Object.freeze(Object.keys(PHYSICAL_TAILOR_BENCH_TYPES)),
    requiredMaterials: Object.freeze(mats),
    recommendedPrimaryDyeId: ch.craftRecipe?.dyeId || garment.defaultPrimaryDye,
    recommendedAccentDyeId: garment.defaultAccentDye
  });
}

export const TAILORING_LOOM_RECIPES_44 = Object.freeze(
  FASHION_GARMENTS_140_LIST.map(_buildCanonical44LoomRecipeForGarment).filter(Boolean)
);

export const TAILORING_LOOM_RECIPES_BY_GARMENT_ID = Object.freeze(
  Object.fromEntries(TAILORING_LOOM_RECIPES_44.map((r) => [r.garmentId, r]))
);

const COLLECTION_TO_CANONICAL_POLITY = Object.freeze({
  sunspire_royal_court: 'kingdom_morningstar',
  emerald_bough_elven: 'concord_emerald_bough',
  copperanvil_dwarven: 'commonwealth_copperanvil',
  whitegull_maritime: 'kingdom_greyharbor_south',
  chile_steppe_nomad: 'neutral_steppe_nomad_khanate',
  starfall_academy: 'neutral_astral_monastic_order',
  troubadour_troupe: 'troubadour_free_guild',
  commoner_artisan_wayfarer: 'commoner_universal'
});

const POLITY_ALIAS_NORMALIZER = Object.freeze({
  kingdom_morningstar: 'kingdom_morningstar',
  dawncrown_realm: 'kingdom_morningstar',
  faction_dawncrown_realm: 'kingdom_morningstar',
  sunspire: 'kingdom_morningstar',
  royal_capital: 'kingdom_morningstar',
  concord_emerald_bough: 'concord_emerald_bough',
  verdant_bough_pact: 'concord_emerald_bough',
  faction_verdant_bough_pact: 'concord_emerald_bough',
  emerald_enclave: 'concord_emerald_bough',
  commonwealth_copperanvil: 'commonwealth_copperanvil',
  bronze_anvil_court: 'commonwealth_copperanvil',
  faction_bronze_anvil_court: 'commonwealth_copperanvil',
  deepwell_dwarven_miners_guild: 'commonwealth_copperanvil',
  kingdom_greyharbor_south: 'kingdom_greyharbor_south',
  whitegull_free_port: 'kingdom_greyharbor_south',
  faction_whitegull_free_port: 'kingdom_greyharbor_south',
  neutral_steppe_nomad_khanate: 'neutral_steppe_nomad_khanate',
  chile_steppe_khanate: 'neutral_steppe_nomad_khanate',
  faction_chile_steppe_khanate: 'neutral_steppe_nomad_khanate',
  neutral_astral_monastic_order: 'neutral_astral_monastic_order',
  starfall_academy: 'neutral_astral_monastic_order'
});

const VIVID_CEREMONIAL_DYE_SET = new Set([
  'dye_madder_crimson',
  'dye_cochineal_scarlet',
  'dye_pomegranate_ruby',
  'dye_turmeric_dark_gold',
  'dye_marigold_warm_yellow',
  'dye_sunflower_lemon',
  'dye_malachite_emerald',
  'dye_lapis_royal_blue',
  'dye_gentian_sky_azure',
  'dye_violet_amethyst',
  'dye_mulberry_plum'
]);


/* ============================================================================
 * 7. PUBLIC DUAL-CHANNEL DYEING & 3D RIG MOUNTING FUNCTIONS
 * ========================================================================== */

export const DEFAULT_FACIAL_EXPRESSION_SLOT_MASK = Object.freeze(['brow', 'eyelid', 'mouth']);

function _resolveHybridRigHandles(heroRootOrRig) {
  const root = heroRootOrRig?.root?.isObject3D ? heroRootOrRig.root : heroRootOrRig;
  if (!root || !root.isObject3D) return { rig: null, root: null, facialRig: null };
  const rig = root.userData?.rig || (heroRootOrRig?.root === root ? heroRootOrRig : null);
  const facialRig = rig?.facialRig || root.facialRig || root.userData?.facialRig || null;
  return { rig, root, facialRig };
}

function _ensureHybridCapePivot(rig, root) {
  const existing =
    rig?.capePivot?.isObject3D
      ? rig.capePivot
      : root?.capePivot?.isObject3D
        ? root.capePivot
        : root?.getObjectByName?.('capePivot') || null;
  if (existing) {
    if (rig && !rig.capePivot) rig.capePivot = existing;
    if (root && !root.capePivot) root.capePivot = existing;
    return existing;
  }
  const torso =
    rig?.torsoMesh?.isObject3D
      ? rig.torsoMesh
      : root?.torsoMesh?.isObject3D
        ? root.torsoMesh
        : root?.getObjectByName?.('torsoMesh') || root;
  const vs = Number(rig?.voxelSize || root?.userData?.voxelSize || HEROIC_RIG_VOXEL_M);
  const cp = new THREE.Group();
  cp.name = 'capePivot';
  cp.position.set(0, 14 * vs, -3.8 * vs);
  cp.rotation.set(0, 0, 0);
  torso.add(cp);
  if (rig) rig.capePivot = cp;
  if (root) root.capePivot = cp;
  return cp;
}

function _resolveHybridSoftClothMountTarget(rig, root, anchorBone) {
  const bone = String(anchorBone || 'cape.root').trim().toLowerCase();
  if (bone === 'head') {
    const headPivot =
      rig?.headPivot?.isObject3D
        ? rig.headPivot
        : root?.headPivot?.isObject3D
          ? root.headPivot
          : root?.getObjectByName?.('headPivot') || root;
    return { pivot: headPivot, offset: { x: 0, y: 0.22, z: 0 }, usesCapePivot: false };
  }
  if (bone === 'neck') {
    const headPivot =
      rig?.headPivot?.isObject3D
        ? rig.headPivot
        : root?.headPivot?.isObject3D
          ? root.headPivot
          : root?.getObjectByName?.('headPivot') || root;
    return { pivot: headPivot, offset: { x: 0, y: 0, z: 0 }, usesCapePivot: false };
  }
  if (bone === 'pelvis' || bone === 'belt.l' || bone === 'belt.r') {
    const torsoMesh =
      rig?.torsoMesh?.isObject3D
        ? rig.torsoMesh
        : root?.torsoMesh?.isObject3D
          ? root.torsoMesh
          : root?.getObjectByName?.('torsoMesh') || root;
    return { pivot: torsoMesh, offset: { x: 0, y: 0, z: 0 }, usesCapePivot: false };
  }
  // 'cape.root', 'spine', 'chest', 'back.high', 'back.low', or fallback -> capePivot
  return { pivot: _ensureHybridCapePivot(rig, root), offset: { x: 0, y: 0, z: 0 }, usesCapePivot: true };
}

function _resolveHybridDyePair(entry, dyeOverrides = null) {
  const ov = dyeOverrides && typeof dyeOverrides === 'object' ? dyeOverrides : {};
  const rawPri =
    ov.colorPrimary ??
    ov.primaryHex ??
    ov.primaryDyeId ??
    ov.primaryChannel ??
    entry?.colorPrimary ??
    entry?.defaultPrimaryHex ??
    entry?.defaultPrimaryDye ??
    entry?.garmentMeta?.defaultPrimaryDyeId;
  const rawAcc =
    ov.colorSecondary ??
    ov.secondaryHex ??
    ov.accentHex ??
    ov.accentDyeId ??
    ov.secondaryDyeId ??
    ov.accentTrimChannel ??
    entry?.colorSecondary ??
    entry?.defaultSecondaryHex ??
    entry?.defaultAccentDye ??
    entry?.garmentMeta?.defaultSecondaryDyeId;

  const priEntry = resolveFashionDyeEntry(rawPri, 'dye_raw_flax_oat');
  const accEntry = resolveFashionDyeEntry(rawAcc, 'dye_turmeric_dark_gold');
  return {
    primaryDyeId: priEntry.id,
    accentDyeId: accEntry.id,
    primaryHex: priEntry.hex,
    secondaryHex: accEntry.hex
  };
}

function _computeCombinedExpressionSlotMask(hybridBySlot) {
  let allowed = [...DEFAULT_FACIAL_EXPRESSION_SLOT_MASK];
  for (const rec of Object.values(hybridBySlot || {})) {
    const mask = rec?.hybridRenderHints?.expressionSlotMask;
    if (!Array.isArray(mask)) continue;
    const maskSet = new Set(mask.map((s) => String(s).toLowerCase()));
    allowed = allowed.filter((slot) => maskSet.has(slot));
  }
  return allowed;
}

function _disposeHybridSlotRecord(rec) {
  if (!rec || !Array.isArray(rec.attachments)) return 0;
  let count = 0;
  for (const att of rec.attachments) {
    if (att && typeof att.dispose === 'function') {
      att.dispose();
      count += 1;
    }
  }
  rec.attachments.length = 0;
  return count;
}

function _syncHybridRigAttachmentsAndMasks(rig, root, hybridBySlot, hadPrevHybrid, mountedSlots = null) {
  const flatAttachments = [];
  const bySlot = {};
  let hasCapeSoftCloth = false;

  for (const slotId of FASHION_SLOT_IDS) {
    const rec = hybridBySlot[slotId];
    if (!rec) continue;
    const liveAtts = Array.isArray(rec.attachments) ? rec.attachments.filter((a) => a && !a.disposed) : [];
    if (liveAtts.length > 0) {
      bySlot[slotId] = liveAtts;
      for (const att of liveAtts) {
        flatAttachments.push(att);
        if (att.mesh?.userData?.usesCapePivot) {
          hasCapeSoftCloth = true;
        }
      }
    }
    if (mountedSlots && typeof mountedSlots === 'object') {
      if (mountedSlots[slotId]) {
        mountedSlots[slotId].softClothAttachments = liveAtts;
        mountedSlots[slotId].hybridRenderHints = rec.hybridRenderHints;
        mountedSlots[slotId].primaryHex = rec.primaryHex;
        mountedSlots[slotId].secondaryHex = rec.secondaryHex;
      } else {
        mountedSlots[slotId] = {
          garmentId: rec.garmentId,
          slotId,
          fitCacheKey: null,
          usedDirectTemplateGeom: false,
          shellLayer: rec.shellLayer || 'L4',
          shellLayerIndex: rec.shellLayerIndex || 4,
          shellOffsetMeters: rec.shellOffsetMeters || 0.058,
          primaryDyeId: rec.primaryDyeId,
          accentDyeId: rec.accentDyeId,
          primaryHex: rec.primaryHex,
          secondaryHex: rec.secondaryHex,
          hybridRenderHints: rec.hybridRenderHints,
          softClothAttachments: liveAtts,
          partMeshes: []
        };
      }
    }
  }

  if (rig) {
    if (Array.isArray(rig.softClothAttachments)) {
      rig.softClothAttachments.length = 0;
      rig.softClothAttachments.push(...flatAttachments);
    } else {
      rig.softClothAttachments = flatAttachments;
    }
    rig.softClothAttachmentsBySlot = bySlot;
    rig.hybridWardrobeBySlot = hybridBySlot;
  }
  root.userData.softClothAttachments = rig ? rig.softClothAttachments : flatAttachments;
  root.userData.softClothAttachmentsBySlot = bySlot;
  root.userData.hybridWardrobeBySlot = hybridBySlot;

  const capeMesh = rig?.capeMesh || root.getObjectByName?.('capeMesh') || null;
  if (capeMesh && capeMesh.isMesh) {
    if (capeMesh.userData.__baselineCapeVisible === undefined) {
      capeMesh.userData.__baselineCapeVisible = capeMesh.visible !== false;
    }
    const hasRegularCloak = Boolean(mountedSlots?.cloak_backpiece?.partMeshes?.length);
    if (hasCapeSoftCloth || Boolean(hybridBySlot.cloak_backpiece)) {
      capeMesh.visible = false;
      if (rig?.capePivot) {
        rig.capePivot.rotation.set(0, 0, 0);
      }
    } else if (!hasRegularCloak) {
      capeMesh.visible = capeMesh.userData.__baselineCapeVisible;
    }
  } else if (hasCapeSoftCloth && rig?.capePivot) {
    rig.capePivot.rotation.set(0, 0, 0);
  }

  const effectiveMask = _computeCombinedExpressionSlotMask(hybridBySlot);
  const hasActiveHybrid = Object.keys(hybridBySlot).length > 0;
  if (hasActiveHybrid || hadPrevHybrid) {
    const facialRig = rig?.facialRig || root.facialRig || root.userData?.facialRig || null;
    if (facialRig && typeof facialRig.setExpressionSlotMask === 'function') {
      facialRig.setExpressionSlotMask(effectiveMask);
    }
    root.userData.activeExpressionSlotMask = effectiveMask;
    if (rig) rig.activeExpressionSlotMask = effectiveMask;
  }

  return { flatAttachments, bySlot, effectiveMask };
}

function _mountSoftClothForHybridEntry(rig, root, slotId, garmentId, entry, colors) {
  const zones = entry?.hybridRenderHints?.softClothZones;
  let attachments = [];
  if (Array.isArray(zones) && zones.length > 0) {
    attachments = createSoftClothAttachmentsForEntry(entry, {
      colorPrimary: colors.primaryHex,
      colorSecondary: colors.secondaryHex
    });
  } else if (entry?.hybridRenderHints?.softClothSpec && typeof entry.hybridRenderHints.softClothSpec === 'object') {
    attachments = [
      createSoftClothAttachment({
        ...entry.hybridRenderHints.softClothSpec,
        colorPrimary: colors.primaryHex,
        colorSecondary: colors.secondaryHex
      })
    ];
  }
  if (attachments.length === 0) return [];
  for (const att of attachments) {
    const mount = _resolveHybridSoftClothMountTarget(rig, root, att.anchorBone);
    att.mesh.position.set(mount.offset.x, mount.offset.y, mount.offset.z);
    att.mesh.userData.wardrobeSlotId = slotId;
    att.mesh.userData.garmentId = garmentId;
    att.mesh.userData.usesCapePivot = mount.usesCapePivot;
    att.mesh.userData.softClothAttachment = att;
    mount.pivot.add(att.mesh);
  }
  return attachments;
}

/**
 * Equips a single Route C hybrid-capable garment entry (e.g. from `pack_c6_route_c_cloaks_hair_expressions`)
 * onto a character rig: mounts Verlet soft cloth ribbons on matching pivots, disposes any previous
 * slot attachments cleanly, and forwards `expressionSlotMask` to `rig.facialRig`.
 */
export function equipHybridGarmentOnRig3D(heroRootOrRig, entryOrDescriptor, dyeOverrides = null) {
  const { rig, root } = _resolveHybridRigHandles(heroRootOrRig);
  if (!root) {
    throw new Error('[equipHybridGarmentOnRig3D] Expected a valid Three.js character root or rig');
  }
  const entry =
    typeof entryOrDescriptor === 'string'
      ? getFashionGarmentById(entryOrDescriptor)
      : entryOrDescriptor?.entry || entryOrDescriptor;
  if (!entry || typeof entry !== 'object') {
    throw new Error('[equipHybridGarmentOnRig3D] Expected a valid garment descriptor or Round C6 entry');
  }

  const slotId = _resolveCanonicalFashionSlot(entry, 'cloak_backpiece');
  const garmentId = entry.garmentId || entry.id || `${slotId}_hybrid`;
  const colors = _resolveHybridDyePair(entry, dyeOverrides);

  const prevHybrid = root.userData.hybridWardrobeBySlot || {};
  const hadPrevHybrid = Object.keys(prevHybrid).length > 0;
  const nextHybrid = { ...prevHybrid };

  if (nextHybrid[slotId]) {
    _disposeHybridSlotRecord(nextHybrid[slotId]);
  }

  const attachments = _mountSoftClothForHybridEntry(rig, root, slotId, garmentId, entry, colors);
  nextHybrid[slotId] = {
    garmentId,
    slotId,
    entry,
    hybridRenderHints: entry.hybridRenderHints || null,
    attachments,
    primaryDyeId: colors.primaryDyeId,
    accentDyeId: colors.accentDyeId,
    primaryHex: colors.primaryHex,
    secondaryHex: colors.secondaryHex,
    shellLayer: typeof entry.shellLayer === 'string' ? entry.shellLayer : `L${entry.garmentMeta?.shellLayer || 4}`,
    shellLayerIndex: Number(entry.shellLayerIndex || entry.garmentMeta?.shellLayer || 4),
    shellOffsetMeters: Number(entry.shellOffsetMeters || entry.garmentMeta?.shellOffsetMeters || 0.058)
  };

  const mountedSlots = root.userData.mountedFashionBySlot || (root.userData.mountedFashionBySlot = {});
  const sync = _syncHybridRigAttachmentsAndMasks(rig, root, nextHybrid, hadPrevHybrid, mountedSlots);

  return {
    slotId,
    garmentId,
    attachments,
    expressionSlotMask: sync.effectiveMask,
    primaryDyeId: colors.primaryDyeId,
    accentDyeId: colors.accentDyeId,
    primaryHex: colors.primaryHex,
    secondaryHex: colors.secondaryHex
  };
}

/**
 * Unequips a single Route C hybrid wardrobe slot, disposing its soft cloth attachments and
 * restoring `rig.facialRig`'s `expressionSlotMask` (defaulting back to `['brow', 'eyelid', 'mouth']`).
 */
export function unequipHybridSlotOnRig3D(heroRootOrRig, slotId) {
  const { rig, root } = _resolveHybridRigHandles(heroRootOrRig);
  if (!root) return { slotId, disposedCount: 0, expressionSlotMask: [...DEFAULT_FACIAL_EXPRESSION_SLOT_MASK] };

  const prevHybrid = root.userData.hybridWardrobeBySlot || {};
  const hadPrevHybrid = Object.keys(prevHybrid).length > 0;
  const nextHybrid = { ...prevHybrid };
  let disposedCount = 0;

  if (nextHybrid[slotId]) {
    disposedCount = _disposeHybridSlotRecord(nextHybrid[slotId]);
    delete nextHybrid[slotId];
  }

  const mountedSlots = root.userData.mountedFashionBySlot;
  if (mountedSlots?.[slotId]) {
    if (!mountedSlots[slotId].partMeshes || mountedSlots[slotId].partMeshes.length === 0) {
      delete mountedSlots[slotId];
    } else {
      mountedSlots[slotId].softClothAttachments = [];
    }
  }

  const sync = _syncHybridRigAttachmentsAndMasks(rig, root, nextHybrid, hadPrevHybrid, mountedSlots);
  return {
    slotId,
    disposedCount,
    expressionSlotMask: sync.effectiveMask
  };
}

/**
 * Live dual-channel dye update for Route C soft cloth ribbons without rebuilding geometry.
 * Invokes `att.setColors(primaryHex, secondaryHex)` on all matching slot attachments.
 */
export function updateHybridSlotDyeColorsOnRig3D(heroRootOrRig, slotId, dyeOptions = {}) {
  const { rig, root } = _resolveHybridRigHandles(heroRootOrRig);
  if (!root) return { updatedAttachments: 0, primaryHex: null, secondaryHex: null };

  const hybridBySlot = root.userData.hybridWardrobeBySlot || {};
  const targetSlots = !slotId || slotId === '*' ? Object.keys(hybridBySlot) : [slotId];
  let updatedAttachments = 0;
  let lastPriHex = null;
  let lastSecHex = null;

  for (const sId of targetSlots) {
    const rec = hybridBySlot[sId];
    if (!rec) continue;
    const mergedOv = {
      primaryDyeId: dyeOptions.primaryDyeId ?? dyeOptions.primaryChannel,
      accentDyeId: dyeOptions.accentDyeId ?? dyeOptions.secondaryDyeId ?? dyeOptions.accentTrimChannel,
      primaryHex: dyeOptions.primaryHex ?? dyeOptions.colorPrimary,
      secondaryHex: dyeOptions.secondaryHex ?? dyeOptions.accentHex ?? dyeOptions.colorSecondary
    };
    const fallbackEntry = {
      ...rec.entry,
      defaultPrimaryHex: rec.primaryHex,
      defaultSecondaryHex: rec.secondaryHex,
      defaultPrimaryDye: rec.primaryDyeId,
      defaultAccentDye: rec.accentDyeId
    };
    const colors = _resolveHybridDyePair(fallbackEntry, mergedOv);
    rec.primaryDyeId = colors.primaryDyeId;
    rec.accentDyeId = colors.accentDyeId;
    rec.primaryHex = colors.primaryHex;
    rec.secondaryHex = colors.secondaryHex;
    lastPriHex = colors.primaryHex;
    lastSecHex = colors.secondaryHex;

    for (const att of rec.attachments || []) {
      if (att && !att.disposed && typeof att.setColors === 'function') {
        att.setColors(colors.primaryHex, colors.secondaryHex);
        updatedAttachments += 1;
      }
    }
    const mountedRec = root.userData.mountedFashionBySlot?.[sId];
    if (mountedRec) {
      mountedRec.primaryDyeId = colors.primaryDyeId;
      mountedRec.accentDyeId = colors.accentDyeId;
      mountedRec.primaryHex = colors.primaryHex;
      mountedRec.secondaryHex = colors.secondaryHex;
    }
  }

  return {
    updatedAttachments,
    primaryHex: lastPriHex,
    secondaryHex: lastSecHex
  };
}

/**
 * Disposes all Route C hybrid wardrobe soft cloth attachments on a rig and restores
 * default facial expression slot visibility (`['brow', 'eyelid', 'mouth']`). Idempotent.
 */
export function disposeHybridWardrobeOnRig3D(heroRootOrRig, options = {}) {
  const { rig, root } = _resolveHybridRigHandles(heroRootOrRig);
  if (!root) return { disposedCount: 0, expressionSlotMask: [...DEFAULT_FACIAL_EXPRESSION_SLOT_MASK] };

  const prevHybrid = root.userData.hybridWardrobeBySlot || {};
  const hadPrevHybrid = Object.keys(prevHybrid).length > 0;
  let disposedCount = 0;

  for (const rec of Object.values(prevHybrid)) {
    disposedCount += _disposeHybridSlotRecord(rec);
  }
  // Also dispose any untracked softClothAttachments directly attached on rig
  const extraList = Array.isArray(rig?.softClothAttachments) ? [...rig.softClothAttachments] : [];
  for (const att of extraList) {
    if (att && !att.disposed && typeof att.dispose === 'function') {
      att.dispose();
      disposedCount += 1;
    }
  }

  const nextHybrid = {};
  if (rig) {
    if (Array.isArray(rig.softClothAttachments)) rig.softClothAttachments.length = 0;
    else rig.softClothAttachments = [];
    rig.softClothAttachmentsBySlot = {};
    rig.hybridWardrobeBySlot = nextHybrid;
  }
  root.userData.softClothAttachments = rig ? rig.softClothAttachments : [];
  root.userData.softClothAttachmentsBySlot = {};
  root.userData.hybridWardrobeBySlot = nextHybrid;

  const capeMesh = rig?.capeMesh || root.getObjectByName?.('capeMesh') || null;
  if (capeMesh && capeMesh.isMesh && capeMesh.userData.__baselineCapeVisible !== undefined) {
    capeMesh.visible = capeMesh.userData.__baselineCapeVisible;
  }

  const defaultMask = [...DEFAULT_FACIAL_EXPRESSION_SLOT_MASK];
  if ((hadPrevHybrid || disposedCount > 0) && options.restoreExpressionMask !== false) {
    const facialRig = rig?.facialRig || root.facialRig || root.userData?.facialRig || null;
    if (facialRig && typeof facialRig.setExpressionSlotMask === 'function' && !facialRig.getState?.().disposed) {
      facialRig.setExpressionSlotMask(defaultMask);
    }
    root.userData.activeExpressionSlotMask = defaultMask;
    if (rig) rig.activeExpressionSlotMask = defaultMask;
  }

  return { disposedCount, expressionSlotMask: defaultMask };
}

/**
 * Applies dual-channel (`primaryChannel` + `accentTrimChannel`) botanical/mineral dyeing to:
 * - A compiled Three.js garment `Group` or `Mesh` (re-baking 3D vertex colors in-place while protecting
 *   `hardwareFixedChannel` metal buckles, lenses, bamboo frames, and boot soles), OR
 * - A Route C `SoftClothAttachment` (calling `setColors(primaryHex, secondaryHex)` live), OR
 * - A garment state descriptor `{ garmentId, primaryDyeId, accentDyeId }`.
 */
export function applyDualChannelGarmentDye(targetMeshOrState, dyeOptions = {}) {
  if (!targetMeshOrState) {
    throw new Error('[applyDualChannelGarmentDye] Target garment mesh, group, or state object is required');
  }

  const bp =
    typeof targetMeshOrState === 'string'
      ? getFashionGarmentById(targetMeshOrState)
      : getFashionGarmentById(targetMeshOrState.garmentId || targetMeshOrState.userData?.garmentId || targetMeshOrState.id);

  const curPri =
    targetMeshOrState.primaryDyeId ||
    targetMeshOrState.userData?.primaryDyeId ||
    bp?.defaultPrimaryDye ||
    'dye_raw_flax_oat';
  const curAcc =
    targetMeshOrState.accentDyeId ||
    targetMeshOrState.userData?.accentDyeId ||
    bp?.defaultAccentDye ||
    'dye_turmeric_dark_gold';

  const priEntry = resolveFashionDyeEntry(
    dyeOptions.primaryHex ?? dyeOptions.colorPrimary ?? dyeOptions.primaryDyeId ?? dyeOptions.primaryChannel ?? curPri,
    curPri
  );
  const accEntry = resolveFashionDyeEntry(
    dyeOptions.secondaryHex ?? dyeOptions.accentHex ?? dyeOptions.colorSecondary ?? dyeOptions.accentDyeId ?? dyeOptions.secondaryDyeId ?? dyeOptions.accentTrimChannel ?? curAcc,
    curAcc
  );

  let totalUpdatedVertices = 0;
  let totalPrimaryVertices = 0;
  let totalAccentVertices = 0;
  let totalHardwareProtectedVertices = 0;
  let updatedMeshes = 0;
  let updatedSoftClothAttachments = 0;

  if (typeof targetMeshOrState.setColors === 'function' && targetMeshOrState.mesh) {
    targetMeshOrState.setColors(priEntry.hex, accEntry.hex);
    updatedSoftClothAttachments += 1;
  } else if (targetMeshOrState.isObject3D) {
    targetMeshOrState.traverse((node) => {
      if (node.isMesh && node.geometry?.userData?.dyeBakeData) {
        const res = bakeGeometryDualChannelVertexColors(node.geometry, priEntry.id, accEntry.id);
        totalUpdatedVertices += res.updatedVertices;
        totalPrimaryVertices += res.primaryVertices;
        totalAccentVertices += res.accentVertices;
        totalHardwareProtectedVertices += res.hardwareProtectedVertices;
        updatedMeshes++;
      } else if (node.userData?.softClothAttachment && typeof node.userData.softClothAttachment.setColors === 'function') {
        if (!dyeOptions.slotId || node.userData.wardrobeSlotId === dyeOptions.slotId) {
          node.userData.softClothAttachment.setColors(priEntry.hex, accEntry.hex);
          updatedSoftClothAttachments += 1;
        }
      }
    });
    targetMeshOrState.userData.primaryDyeId = priEntry.id;
    targetMeshOrState.userData.accentDyeId = accEntry.id;
    targetMeshOrState.userData.primaryHex = priEntry.hex;
    targetMeshOrState.userData.accentHex = accEntry.hex;
  } else if (typeof targetMeshOrState === 'object') {
    targetMeshOrState.primaryDyeId = priEntry.id;
    targetMeshOrState.accentDyeId = accEntry.id;
    targetMeshOrState.primaryHex = priEntry.hex;
    targetMeshOrState.accentHex = accEntry.hex;
    if (Array.isArray(targetMeshOrState.softClothAttachments)) {
      for (const att of targetMeshOrState.softClothAttachments) {
        if (att && !att.disposed && typeof att.setColors === 'function') {
          att.setColors(priEntry.hex, accEntry.hex);
          updatedSoftClothAttachments += 1;
        }
      }
    }
  }

  return {
    garmentId: bp?.id || targetMeshOrState.garmentId || targetMeshOrState.userData?.garmentId || null,
    primaryDyeId: priEntry.id,
    primaryDyeNameZh: priEntry.nameZh,
    primaryHex: priEntry.hex,
    accentDyeId: accEntry.id,
    accentDyeNameZh: accEntry.nameZh,
    accentHex: accEntry.hex,
    updatedMeshes,
    updatedSoftClothAttachments,
    updatedVertices: totalUpdatedVertices,
    primaryVertices: totalPrimaryVertices,
    accentVertices: totalAccentVertices,
    hardwareProtectedVertices: totalHardwareProtectedVertices
  };
}

/**
 * Compiles a garment by ID or blueprint object into a Three.js `Group` with optional dual-channel dye overrides.
 */
export function compileFashionGarmentMesh3D(garmentIdOrBlueprint, dyeOverrides = null) {
  const bp =
    typeof garmentIdOrBlueprint === 'string'
      ? getFashionGarmentById(garmentIdOrBlueprint)
      : garmentIdOrBlueprint;
  if (!bp) {
    throw new Error(`[compileFashionGarmentMesh3D] Unknown garment: ${garmentIdOrBlueprint}`);
  }
  return SHARED_FASHION_PATTERN_COMPILER.compileGarmentGroup3D(bp, dyeOverrides);
}

/**
 * Mounts any 7-slot outfit loadout onto a `HeroicMiniatureSculptor3D` articulated character rig
 * so headwear, spectacles, sleeves, coats, skirts/trousers, boots, cloaks/baskets, and waist ornaments
 * animate seamlessly with breathing, walking, climbing, and combat!
 * Also consumes Route C `hybridRenderHints` (soft cloth zones + expression slot masks) cleanly.
 */
export function mountOutfitOnHeroicRig3D(heroRootOrRig, slotLoadoutMap = {}, options = {}) {
  const { rig, root } = _resolveHybridRigHandles(heroRootOrRig);
  if (!root || !root.isObject3D) {
    throw new Error('[mountOutfitOnHeroicRig3D] Expected a valid Three.js character root or rig');
  }

  const fitResolver = options.fitResolver || SHARED_GARMENT_FIT_RESOLVER;
  const compiler = options.compiler || SHARED_FASHION_PATTERN_COMPILER;
  const cleanLoadout = slotLoadoutMap && typeof slotLoadoutMap === 'object' ? slotLoadoutMap : {};

  const resolvedSlotRequests = {};
  const hybridSlotRequests = {};

  for (const slotId of FASHION_SLOT_IDS) {
    const rawSlotVal = cleanLoadout[slotId];
    if (!rawSlotVal) continue;

    let bp = null;
    let dyeOv = null;
    if (typeof rawSlotVal === 'string') {
      bp = getFashionGarmentById(rawSlotVal);
    } else if (typeof rawSlotVal === 'object') {
      dyeOv = rawSlotVal;
      if (rawSlotVal.entry && typeof rawSlotVal.entry === 'object') {
        bp = rawSlotVal.entry;
      } else if (rawSlotVal.hybridRenderHints) {
        bp = rawSlotVal;
      } else {
        const garmentId = rawSlotVal.garmentId || rawSlotVal.id;
        bp = garmentId ? getFashionGarmentById(garmentId) : null;
      }
    }

    if (!bp) continue;
    const bpSlot = _resolveCanonicalFashionSlot(bp);
    if (bpSlot !== slotId) continue;

    const hasHybridHints = Boolean(bp.hybridRenderHints && typeof bp.hybridRenderHints === 'object');
    const isHybridOnly = Boolean(bp.isHybridPackEntry || (hasHybridHints && !bp.silhouette));

    if (!isHybridOnly && getFashionGarmentById(bp.garmentId || bp.id)) {
      const regBp = getFashionGarmentById(bp.garmentId || bp.id);
      const priId = resolveFashionDyeEntry(
        dyeOv?.primaryHex ?? dyeOv?.primaryDyeId ?? null,
        regBp.defaultPrimaryDye
      ).id;
      const accId = resolveFashionDyeEntry(
        dyeOv?.secondaryHex ?? dyeOv?.accentDyeId ?? dyeOv?.secondaryDyeId ?? null,
        regBp.defaultAccentDye
      ).id;

      resolvedSlotRequests[slotId] = {
        descriptor: regBp,
        primaryDyeId: priId,
        accentDyeId: accId
      };
    }

    if (hasHybridHints) {
      const colors = _resolveHybridDyePair(bp, dyeOv);
      hybridSlotRequests[slotId] = {
        entry: bp,
        garmentId: bp.garmentId || bp.id || `${slotId}_hybrid`,
        slotId,
        ...colors,
        shellLayer: typeof bp.shellLayer === 'string' ? bp.shellLayer : `L${bp.garmentMeta?.shellLayer || 4}`,
        shellLayerIndex: Number(bp.shellLayerIndex || bp.garmentMeta?.shellLayer || 4),
        shellOffsetMeters: Number(bp.shellOffsetMeters || bp.garmentMeta?.shellOffsetMeters || 0.058)
      };
    }
  }

  const mountedSlots = fitResolver.mountFittedOutfit(heroRootOrRig, resolvedSlotRequests, {
    buildPrototypeParts: (desc) => compiler.compilePrototypePartSpecs(desc),
    bakeVertexDye: bakeGeometryDualChannelVertexColors,
    getMaterial: getSharedFashionVoxelMaterial
  });

  // Sync Route C hybrid soft cloth attachments & facial expression slot masks
  const prevHybrid = root.userData.hybridWardrobeBySlot || {};
  const hadPrevHybrid = Object.keys(prevHybrid).length > 0;
  const hasNextHybrid = Object.keys(hybridSlotRequests).length > 0;

  if (hadPrevHybrid || hasNextHybrid) {
    const nextHybrid = {};
    for (const slotId of FASHION_SLOT_IDS) {
      const prevRec = prevHybrid[slotId];
      const nextReq = hybridSlotRequests[slotId];
      if (!nextReq) {
        if (prevRec) _disposeHybridSlotRecord(prevRec);
        continue;
      }

      const canReuseInPlace =
        prevRec &&
        prevRec.garmentId === nextReq.garmentId &&
        prevRec.hybridRenderHints === nextReq.entry.hybridRenderHints &&
        Array.isArray(prevRec.attachments) &&
        prevRec.attachments.every((a) => a && !a.disposed && a.mesh?.parent !== null);

      if (canReuseInPlace) {
        if (prevRec.primaryHex !== nextReq.primaryHex || prevRec.secondaryHex !== nextReq.secondaryHex) {
          for (const att of prevRec.attachments) {
            if (typeof att.setColors === 'function') {
              att.setColors(nextReq.primaryHex, nextReq.secondaryHex);
            }
          }
        }
        nextHybrid[slotId] = {
          ...prevRec,
          primaryDyeId: nextReq.primaryDyeId,
          accentDyeId: nextReq.accentDyeId,
          primaryHex: nextReq.primaryHex,
          secondaryHex: nextReq.secondaryHex
        };
      } else {
        if (prevRec) _disposeHybridSlotRecord(prevRec);
        const attachments = _mountSoftClothForHybridEntry(
          rig,
          root,
          slotId,
          nextReq.garmentId,
          nextReq.entry,
          nextReq
        );
        nextHybrid[slotId] = {
          garmentId: nextReq.garmentId,
          slotId,
          entry: nextReq.entry,
          hybridRenderHints: nextReq.entry.hybridRenderHints,
          attachments,
          primaryDyeId: nextReq.primaryDyeId,
          accentDyeId: nextReq.accentDyeId,
          primaryHex: nextReq.primaryHex,
          secondaryHex: nextReq.secondaryHex,
          shellLayer: nextReq.shellLayer,
          shellLayerIndex: nextReq.shellLayerIndex,
          shellOffsetMeters: nextReq.shellOffsetMeters
        };
      }
    }

    _syncHybridRigAttachmentsAndMasks(rig, root, nextHybrid, hadPrevHybrid, mountedSlots);
  }

  return mountedSlots;
}

/* ============================================================================
 * 8. RUNTIME WARDROBE, PERSISTENT DYE STATE & 6 DIEGETIC ACQUISITION MANAGER
 * ========================================================================== */

export class WardrobeFashionAndDyeSystem3D {
  constructor(options = {}) {
    this.compiler = options.compiler || SHARED_FASHION_PATTERN_COMPILER;
    this.fitResolver = options.fitResolver || SHARED_GARMENT_FIT_RESOLVER;
    // Owned garments store: Map<instanceUid, { uid, garmentId, slot, primaryDyeId, accentDyeId, acquiredVia, acquiredAt }>
    this.ownedGarments = new Map();
    // Owned dye pouches: Map<dyeId, quantity>
    this.dyeInventory = new Map();
    // Equipped 7-slot outfits per actor: Map<actorId, Record<slotId, instanceUid>>
    this.equippedByActor = new Map();
    // Mounted live 3D rig references per actor: Map<actorId, Object3D>
    this.boundActorRigs = new Map();
    // Completed milestone deeds
    this.completedMilestones = new Set();
    // V19 R7-01: Up-to-8 named 7-slot + dual-channel-dye Outfit Lookbook presets
    this.outfitLookbookPresets = new Map();
    this._uidCounter = 1;

    // Seed humble traveler starter clothes so a fresh adventurer isn't barefoot
    if (options.seedStarterHumbleOutfit !== false) {
      const starterIds = [
        'upper_common_patchwork_hemp_smock',
        'lower_common_patched_rolled_hemp_pants',
        'shoe_common_deerskin_walker_boots',
        'waist_common_brass_buckle_leather_belt'
      ];
      for (const gid of starterIds) {
        const inst = this._mintGarmentInstance(gid, 'starter_wayfarer_kit');
        this.equipGarment('player', inst.uid);
      }
      this.addDyePouch('dye_woad_indigo', 2);
      this.addDyePouch('dye_madder_crimson', 2);
      this.addDyePouch('dye_marigold_warm_yellow', 2);
    }
  }

  _mintGarmentInstance(garmentId, acquiredVia, dyeOverrides = null) {
    const bp = getFashionGarmentById(garmentId);
    if (!bp) throw new Error(`[Wardrobe] Unknown garmentId "${garmentId}"`);
    const uid = `fash_${this._uidCounter++}_${bp.id}`;
    const pri = resolveFashionDyeEntry(dyeOverrides?.primaryDyeId || bp.defaultPrimaryDye).id;
    const acc = resolveFashionDyeEntry(dyeOverrides?.accentDyeId || bp.defaultAccentDye).id;
    const record = {
      uid,
      garmentId: bp.id,
      nameZh: bp.nameZh,
      slot: bp.slot,
      collectionId: bp.collectionId,
      primaryDyeId: pri,
      accentDyeId: acc,
      acquiredVia,
      acquiredTimestamp: Date.now()
    };
    this.ownedGarments.set(uid, record);
    return record;
  }

  addDyePouch(dyeId, qty = 1) {
    if (!FASHION_DYES_36_CATALOG[dyeId]) {
      throw new Error(`[Wardrobe] Unknown dyeId "${dyeId}"`);
    }
    const next = Math.max(0, (this.dyeInventory.get(dyeId) || 0) + Math.round(Number(qty) || 0));
    this.dyeInventory.set(dyeId, next);
    return next;
  }

  getDyeQuantity(dyeId) {
    return this.dyeInventory.get(dyeId) || 0;
  }

  bindActorRig3D(actorId, heroRootOrRig) {
    this.boundActorRigs.set(String(actorId), heroRootOrRig);
    this._refreshActorMountedRig(String(actorId));
  }

  _ensureActorLoadout(actorId) {
    const key = String(actorId || 'player');
    if (!this.equippedByActor.has(key)) {
      const empty = {};
      for (const slotId of FASHION_SLOT_IDS) empty[slotId] = null;
      this.equippedByActor.set(key, empty);
    }
    return this.equippedByActor.get(key);
  }

  equipGarment(actorId, instanceUidOrGarmentId, dyeOverrides = null) {
    const loadout = this._ensureActorLoadout(actorId);
    let inst = null;
    if (instanceUidOrGarmentId && typeof instanceUidOrGarmentId === 'object' && instanceUidOrGarmentId.hybridRenderHints) {
      const entry = instanceUidOrGarmentId;
      if (!getFashionGarmentById(entry.id)) {
        registerFashionGarment(entry, { allowOverwrite: false });
      }
      for (const rec of this.ownedGarments.values()) {
        if (rec.garmentId === entry.id) {
          inst = rec;
          break;
        }
      }
      if (!inst) {
        inst = this._mintGarmentInstance(entry.id, 'route_c_hybrid_pack', dyeOverrides);
      } else if (dyeOverrides) {
        if (dyeOverrides.primaryDyeId || dyeOverrides.primaryHex) {
          inst.primaryDyeId = resolveFashionDyeEntry(dyeOverrides.primaryHex ?? dyeOverrides.primaryDyeId).id;
        }
        if (dyeOverrides.accentDyeId || dyeOverrides.secondaryDyeId || dyeOverrides.secondaryHex) {
          inst.accentDyeId = resolveFashionDyeEntry(
            dyeOverrides.secondaryHex ?? dyeOverrides.accentDyeId ?? dyeOverrides.secondaryDyeId
          ).id;
        }
      }
    } else {
      inst = this.ownedGarments.get(instanceUidOrGarmentId);
      if (!inst) {
        for (const rec of this.ownedGarments.values()) {
          if (rec.garmentId === instanceUidOrGarmentId) {
            inst = rec;
            break;
          }
        }
      }
    }
    if (!inst) {
      throw new Error(`[Wardrobe] Garment "${instanceUidOrGarmentId}" is not in wardrobe inventory`);
    }
    loadout[inst.slot] = inst.uid;
    this._refreshActorMountedRig(actorId);
    return this.getActorOutfitSummary(actorId);
  }

  unequipSlot(actorId, slotId) {
    if (!FASHION_SLOTS_7[slotId]) throw new Error(`[Wardrobe] Invalid slot "${slotId}"`);
    const loadout = this._ensureActorLoadout(actorId);
    loadout[slotId] = null;
    this._refreshActorMountedRig(actorId);
    return this.getActorOutfitSummary(actorId);
  }

  /**
   * Dyes an owned garment instance (both `primaryChannel` and `accentTrimChannel`), updates live 3D vertex
   * colors on any mounted character rig (including Route C soft cloth ribbons) immediately, and persists in wardrobe state.
   */
  dyeOwnedGarment(
    instanceUid,
    { primaryDyeId, accentDyeId, secondaryDyeId, primaryHex, secondaryHex, consumeDyePouches = false } = {}
  ) {
    const inst = this.ownedGarments.get(instanceUid);
    if (!inst) throw new Error(`[Wardrobe] Unknown garment instance "${instanceUid}"`);

    const rawPriInput = primaryHex ?? primaryDyeId;
    const rawAccInput = secondaryHex ?? accentDyeId ?? secondaryDyeId;
    const priResolved = rawPriInput !== undefined ? resolveFashionDyeEntry(rawPriInput) : resolveFashionDyeEntry(inst.primaryDyeId);
    const accResolved = rawAccInput !== undefined ? resolveFashionDyeEntry(rawAccInput) : resolveFashionDyeEntry(inst.accentDyeId);
    const nextPri = priResolved.id;
    const nextAcc = accResolved.id;

    if (consumeDyePouches) {
      if (primaryDyeId && nextPri !== inst.primaryDyeId) {
        if (this.getDyeQuantity(nextPri) < 1) {
          return { ok: false, reasonZh: `缺少主色染料【${FASHION_DYES_36_CATALOG[nextPri]?.nameZh || nextPri}】` };
        }
      }
      if (accentDyeId && nextAcc !== inst.accentDyeId) {
        const needed = nextAcc === nextPri && primaryDyeId && nextPri !== inst.primaryDyeId ? 2 : 1;
        if (this.getDyeQuantity(nextAcc) < needed) {
          return { ok: false, reasonZh: `缺少滚边副色染料【${FASHION_DYES_36_CATALOG[nextAcc]?.nameZh || nextAcc}】` };
        }
      }
      if (primaryDyeId && nextPri !== inst.primaryDyeId) this.addDyePouch(nextPri, -1);
      if (accentDyeId && nextAcc !== inst.accentDyeId) this.addDyePouch(nextAcc, -1);
    }

    if (nextPri !== inst.primaryDyeId || nextAcc !== inst.accentDyeId) {
      inst.freshlyDyed = true;
    }
    inst.primaryDyeId = nextPri;
    inst.accentDyeId = nextAcc;

    // Live in-place vertex color update on any actor currently wearing this garment
    for (const [actorId, loadout] of this.equippedByActor.entries()) {
      if (loadout[inst.slot] === inst.uid) {
        const rig = this.boundActorRigs.get(actorId);
        const root = rig?.root || rig;
        const mountedSlot = root?.userData?.mountedFashionBySlot?.[inst.slot];
        if (mountedSlot?.partMeshes) {
          for (const mesh of mountedSlot.partMeshes) {
            bakeGeometryDualChannelVertexColors(mesh.geometry, nextPri, nextAcc);
          }
          mountedSlot.primaryDyeId = nextPri;
          mountedSlot.accentDyeId = nextAcc;
        }
        if (rig) {
          updateHybridSlotDyeColorsOnRig3D(rig, inst.slot, {
            primaryDyeId: nextPri,
            accentDyeId: nextAcc,
            primaryHex: priResolved.hex,
            secondaryHex: accResolved.hex
          });
        }
      }
    }

    return {
      ok: true,
      uid: inst.uid,
      garmentId: inst.garmentId,
      primaryDyeId: nextPri,
      accentDyeId: nextAcc,
      primaryHex: priResolved.hex,
      secondaryHex: accResolved.hex
    };
  }

  _refreshActorMountedRig(actorId) {
    const rig = this.boundActorRigs.get(String(actorId));
    if (!rig) return;
    const loadout = this._ensureActorLoadout(actorId);
    const slotMap = {};
    for (const slotId of FASHION_SLOT_IDS) {
      const uid = loadout[slotId];
      if (uid && this.ownedGarments.has(uid)) {
        slotMap[slotId] = this.ownedGarments.get(uid);
      }
    }
    mountOutfitOnHeroicRig3D(rig, slotMap, { fitResolver: this.fitResolver, compiler: this.compiler });
  }

  getActorOutfitSummary(actorId = 'player') {
    const loadout = this._ensureActorLoadout(actorId);
    const slots = {};
    for (const slotId of FASHION_SLOT_IDS) {
      const uid = loadout[slotId];
      const rec = uid ? this.ownedGarments.get(uid) || null : null;
      slots[slotId] = rec ? { ...rec, blueprint: getFashionGarmentById(rec.garmentId) } : null;
    }
    return { actorId: String(actorId), slots };
  }

  /* --------------------------------------------------------------------------
   * 6 Diegetic In-World Acquisition Executors (Strictly On-Site, No Menu Freebies!)
   * ------------------------------------------------------------------------ */

  _verifyDiegeticProximity(channelId, interactionContext = {}) {
    const meta = FASHION_ACQUISITION_CHANNELS_6[channelId];
    const dist = Number(interactionContext.distanceM ?? 0);
    if (!Number.isFinite(dist) || dist > meta.maxDistanceM) {
      return {
        allowed: false,
        reasonZh: `需亲自前往实体地点（距交互锚点 ${meta.maxDistanceM} 米内）方可办理【${meta.nameZh}】`
      };
    }
    if (
      interactionContext.anchorType &&
      interactionContext.anchorType !== meta.requiredAnchorType &&
      channelId !== 'milestone_deed_gift'
    ) {
      return {
        allowed: false,
        reasonZh: `当前交互点并非【${meta.nameZh}】实体设施`
      };
    }
    return { allowed: true };
  }

  // (1) Silk & Satin Boutique On-Site Purchase
  purchaseFromSilkBoutiqueOnSite(garmentId, { playerGoldGp, distanceM = 1.8, anchorType = 'tailor_boutique_counter' } = {}) {
    const prox = this._verifyDiegeticProximity('silk_boutique_shop', { distanceM, anchorType });
    if (!prox.allowed) return { ok: false, ...prox };
    const bp = getFashionGarmentById(garmentId);
    const route = bp?.acquisitionChannels.find((c) => c.channelType === 'silk_boutique_shop');
    if (!bp || !route) return { ok: false, reasonZh: '该绸缎庄柜台当前未陈列此款成衣' };
    if (Number(playerGoldGp) < route.priceGp) {
      return { ok: false, reasonZh: `金币不足（成衣标价 ${route.priceGp} 金币）` };
    }
    const instance = this._mintGarmentInstance(bp.id, 'silk_boutique_shop');
    return { ok: true, spentGoldGp: route.priceGp, remainingGoldGp: Number(playerGoldGp) - route.priceGp, instance };
  }

  // (2) Capital Royal Auction House Competitive Bidding
  placeRoyalAuctionBidOnSite(garmentId, { bidGoldGp, playerGoldGp, rivalMaxBidGp = 0, distanceM = 3.2, anchorType = 'auction_podium' } = {}) {
    const prox = this._verifyDiegeticProximity('royal_auction_house', { distanceM, anchorType });
    if (!prox.allowed) return { ok: false, ...prox };
    const bp = getFashionGarmentById(garmentId);
    const route = bp?.acquisitionChannels.find((c) => c.channelType === 'royal_auction_house');
    if (!bp || !route) return { ok: false, reasonZh: '本场皇家拍卖会未上拍该件礼服' };
    const minStart = Number(route.startingBidGp || route.priceGp || 100);
    if (Number(bidGoldGp) < minStart) {
      return { ok: false, reasonZh: `出价低于起拍底价 ${minStart} 金币` };
    }
    if (Number(playerGoldGp) < Number(bidGoldGp)) {
      return { ok: false, reasonZh: '随身金币不足以支付举牌出价' };
    }
    if (Number(bidGoldGp) <= Number(rivalMaxBidGp)) {
      return { ok: false, outbid: true, rivalBidGp: Number(rivalMaxBidGp) + 10, reasonZh: '包厢贵族藏家举牌压过了你的报价' };
    }
    const instance = this._mintGarmentInstance(bp.id, 'royal_auction_house');
    return { ok: true, spentGoldGp: Number(bidGoldGp), remainingGoldGp: Number(playerGoldGp) - Number(bidGoldGp), instance };
  }

  // (3) Faction Quartermaster / Reputation Tailor Commission (Hidden Affinity Demeanor Tag!)
  commissionFactionTailorOnSite(garmentId, { factionId, demeanorTag = 'trusted_companion', playerGoldGp, distanceM = 2.0, anchorType = 'faction_quartermaster_desk' } = {}) {
    const prox = this._verifyDiegeticProximity('faction_quartermaster_tailor', { distanceM, anchorType });
    if (!prox.allowed) return { ok: false, ...prox };
    const bp = getFashionGarmentById(garmentId);
    const route = bp?.acquisitionChannels.find((c) => c.channelType === 'faction_quartermaster_tailor');
    if (!bp || !route) return { ok: false, reasonZh: '该阵营军需裁缝台不承接此款服饰' };
    if (route.factionId && factionId && route.factionId !== factionId) {
      return { ok: false, reasonZh: '须前往对应城邦或学园的专属军需裁缝官处定制' };
    }
    const trustedSet = new Set(['trusted_companion', 'warm_friend', 'sworn_ally', 'revered_champion']);
    if (!trustedSet.has(demeanorTag)) {
      return { ok: false, reasonZh: '军需裁缝官颔首婉拒：你在当地尚未建立足够深厚的熟稔情谊' };
    }
    if (Number(playerGoldGp) < route.priceGp) {
      return { ok: false, reasonZh: `定制工料费不足（需 ${route.priceGp} 金币）` };
    }
    const instance = this._mintGarmentInstance(bp.id, 'faction_quartermaster_tailor');
    return { ok: true, spentGoldGp: route.priceGp, remainingGoldGp: Number(playerGoldGp) - route.priceGp, instance };
  }

  // (4) Homestead Wool Shearing / Flax Weaving + Floral Dye Bench Crafting
  craftGarmentAtTailoringBenchOnSite(garmentId, { woolCount = 0, flaxCount = 0, distanceM = 1.5, anchorType = 'tailoring_loom_bench' } = {}) {
    const prox = this._verifyDiegeticProximity('homestead_tailoring_craft', { distanceM, anchorType });
    if (!prox.allowed) return { ok: false, ...prox };
    const bp = getFashionGarmentById(garmentId);
    const route = bp?.acquisitionChannels.find((c) => c.channelType === 'homestead_tailoring_craft');
    if (!bp || !route || !route.craftRecipe) return { ok: false, reasonZh: '此款服饰无法在普通木纺车裁缝案台织造' };
    const { woolQty = 0, flaxQty = 0, dyeId } = route.craftRecipe;
    if (woolCount < woolQty || flaxCount < flaxQty) {
      return { ok: false, reasonZh: `纺织原料不足（需羊毛 ${woolQty} 团、亚麻 ${flaxQty} 束）` };
    }
    if (dyeId && this.getDyeQuantity(dyeId) < 1) {
      return { ok: false, reasonZh: `缺少媒染染料【${FASHION_DYES_36_CATALOG[dyeId]?.nameZh || dyeId}】` };
    }
    if (dyeId) this.addDyePouch(dyeId, -1);
    const instance = this._mintGarmentInstance(bp.id, 'homestead_tailoring_craft', { primaryDyeId: dyeId });
    return {
      ok: true,
      consumedMaterials: { woolQty, flaxQty, dyeId },
      instance
    };
  }

  // (5) Wandering Street Peddler Chance Encounter Purchase
  buyFromWanderingPeddlerOnSite(garmentId, { playerGoldGp, distanceM = 2.0, anchorType = 'wandering_peddler_pack' } = {}) {
    const prox = this._verifyDiegeticProximity('wandering_peddler_find', { distanceM, anchorType });
    if (!prox.allowed) return { ok: false, ...prox };
    const bp = getFashionGarmentById(garmentId);
    const route = bp?.acquisitionChannels.find((c) => c.channelType === 'wandering_peddler_find');
    if (!bp || !route) return { ok: false, reasonZh: '行脚货郎扁担箱里没有这件衣裳' };
    if (Number(playerGoldGp) < route.priceGp) {
      return { ok: false, reasonZh: `铜钱金币不够（货郎要价 ${route.priceGp} 金币）` };
    }
    const instance = this._mintGarmentInstance(bp.id, 'wandering_peddler_find');
    return { ok: true, spentGoldGp: route.priceGp, remainingGoldGp: Number(playerGoldGp) - route.priceGp, instance };
  }

  // (6) In-World Milestone Deed Presentation by NPC
  grantMilestoneGarmentReward(milestoneId, { distanceM = 2.2 } = {}) {
    const prox = this._verifyDiegeticProximity('milestone_deed_gift', { distanceM });
    if (!prox.allowed) return { ok: false, ...prox };
    const matching = listAllRegisteredFashionGarments().filter((g) =>
      g.acquisitionChannels.some((c) => c.channelType === 'milestone_deed_gift' && c.milestoneId === milestoneId)
    );
    if (matching.length === 0) {
      return { ok: false, reasonZh: `未找到与事迹【${milestoneId}】绑定的赠礼服饰` };
    }
    this.completedMilestones.add(milestoneId);
    const instances = matching.map((bp) => this._mintGarmentInstance(bp.id, `milestone:${milestoneId}`));
    return { ok: true, milestoneId, instances };
  }

  /* --------------------------------------------------------------------------
   * V19 R7-01 (1) Full Pastoral-Agrarian-Metallurgical Loom Crafting Pipeline
   * ------------------------------------------------------------------------ */

  getTailoringLoomRecipe(garmentId) {
    return TAILORING_LOOM_RECIPES_BY_GARMENT_ID[garmentId] || null;
  }

  /**
   * Crafts one of the 44 handmade garments from real FarmingAndHusbandry3D wool/flax/cotton,
   * WildernessFaunaAndEcology3D leather/pelts, and MiningMetallurgyAndAlchemy3D brass/silver/copper hardware,
   * strictly enforcing <= 4.5m proximity to a physical spinning wheel, leased tailor table, or boutique cutting bench,
   * with optional initial 36-color natural dye application.
   */
  craftGarmentAtPhysicalTailorBench(garmentId, options = {}) {
    const recipe = TAILORING_LOOM_RECIPES_BY_GARMENT_ID[garmentId];
    const bp = getFashionGarmentById(garmentId);
    if (!bp || !recipe) {
      return {
        ok: false,
        reasonCode: 'RECIPE_NOT_CRAFTABLE_AT_LOOM',
        reasonZh: '此款时装不属于木纺车与裁衣台亲手缝制谱系'
      };
    }

    const benchType = String(options.benchType || options.anchorType || 'homestead_spinning_loom');
    const benchMeta = PHYSICAL_TAILOR_BENCH_TYPES[benchType];
    if (!benchMeta) {
      return {
        ok: false,
        reasonCode: 'INVALID_TAILOR_BENCH_TYPE',
        reasonZh: '必须在农庄木纺车、租屋裁缝案台或成衣庄裁剪台前操持针线'
      };
    }

    let resolvedDistM = Number(options.distanceM);
    if (!Number.isFinite(resolvedDistM) && options.playerPos && options.benchPos) {
      const dx = Number(options.playerPos.x || 0) - Number(options.benchPos.x || 0);
      const dy = Number(options.playerPos.y || 0) - Number(options.benchPos.y || 0);
      const dz = Number(options.playerPos.z || 0) - Number(options.benchPos.z || 0);
      resolvedDistM = options.check3DDistance ? Math.hypot(dx, dy, dz) : Math.hypot(dx, dz);
    }
    if (!Number.isFinite(resolvedDistM)) {
      resolvedDistM = 0;
    }

    if (resolvedDistM < 0 || resolvedDistM > DIEGETIC_TAILOR_INTERACTION_RADIUS_M) {
      return {
        ok: false,
        reasonCode: 'OUT_OF_BENCH_RANGE',
        distanceM: Number(resolvedDistM.toFixed(3)),
        maxAllowedDistanceM: DIEGETIC_TAILOR_INTERACTION_RADIUS_M,
        reasonZh: `距【${benchMeta.nameZh}】超出 ${DIEGETIC_TAILOR_INTERACTION_RADIUS_M} 米，须走到纺车裁案前亲手裁制`
      };
    }

    const matBag = options.materialInventory || options.inventory || {};
    const isMapBag = matBag instanceof Map;
    const readBagQty = (id) => {
      const v = isMapBag ? matBag.get(id) : matBag?.[id];
      return Math.max(0, Math.floor(Number(v) || 0));
    };
    const writeBagQty = (id, nextQty) => {
      if (isMapBag) matBag.set(id, nextQty);
      else if (matBag && typeof matBag === 'object') matBag[id] = nextQty;
    };

    const resolveMatchedBagKey = (canonicalItemId, neededQty) => {
      if (readBagQty(canonicalItemId) >= neededQty) return canonicalItemId;
      const spec = TAILORING_CANONICAL_RAW_MATERIALS[canonicalItemId];
      for (const aliasId of spec?.aliases || []) {
        if (readBagQty(aliasId) >= neededQty) return aliasId;
      }
      return null;
    };

    const missingMaterials = [];
    const deductionPlan = [];
    for (const req of recipe.requiredMaterials) {
      const matchedKey = resolveMatchedBagKey(req.itemId, req.qty);
      if (!matchedKey) {
        missingMaterials.push({
          itemId: req.itemId,
          nameZh: req.nameZh,
          requiredQty: req.qty,
          availableQty: readBagQty(req.itemId)
        });
      } else {
        deductionPlan.push({ bagKey: matchedKey, canonicalItemId: req.itemId, qty: req.qty });
      }
    }

    if (missingMaterials.length > 0) {
      const summaryMissing = missingMaterials.map((m) => `${m.nameZh}x${m.requiredQty}`).join('、');
      return {
        ok: false,
        reasonCode: 'INSUFFICIENT_RAW_MATERIALS',
        missingMaterials,
        reasonZh: `纺车裁衣原料不足，尚缺：${summaryMissing}`
      };
    }

    // Optional initial 36-color natural dye paste from AlchemyAndDyeDistilleryDirector3D
    const reqPriDye = options.primaryDyeId || options.initialPrimaryDyeId || null;
    const reqAccDye = options.accentDyeId || options.initialAccentDyeId || null;
    if (reqPriDye && !FASHION_DYES_36_CATALOG[reqPriDye]) {
      return { ok: false, reasonCode: 'UNKNOWN_PRIMARY_DYE', reasonZh: `未知的主色天然染膏：${reqPriDye}` };
    }
    if (reqAccDye && !FASHION_DYES_36_CATALOG[reqAccDye]) {
      return { ok: false, reasonCode: 'UNKNOWN_ACCENT_DYE', reasonZh: `未知的滚边天然染膏：${reqAccDye}` };
    }

    const consumeDye = options.consumeDye !== false;
    const checkAndConsumeOneDye = (dyeId, dryRunOnly) => {
      if (!dyeId || !consumeDye) return true;
      const bagDye = readBagQty(dyeId);
      if (bagDye >= 1) {
        if (!dryRunOnly && options.consumeFromInventory !== false) writeBagQty(dyeId, bagDye - 1);
        return true;
      }
      if (this.getDyeQuantity(dyeId) >= 1) {
        if (!dryRunOnly) this.addDyePouch(dyeId, -1);
        return true;
      }
      return false;
    };

    if (reqPriDye && consumeDye) {
      const availPri = readBagQty(reqPriDye) + this.getDyeQuantity(reqPriDye);
      const sameBoth = reqAccDye && reqAccDye === reqPriDye;
      if (availPri < (sameBoth ? 2 : 1)) {
        return {
          ok: false,
          reasonCode: 'INSUFFICIENT_DYE_PASTE',
          missingDyeId: reqPriDye,
          reasonZh: `缺少初染天然染膏【${FASHION_DYES_36_CATALOG[reqPriDye].nameZh}】`
        };
      }
    }
    if (reqAccDye && reqAccDye !== reqPriDye && consumeDye) {
      const availAcc = readBagQty(reqAccDye) + this.getDyeQuantity(reqAccDye);
      if (availAcc < 1) {
        return {
          ok: false,
          reasonCode: 'INSUFFICIENT_DYE_PASTE',
          missingDyeId: reqAccDye,
          reasonZh: `缺少滚边天然染膏【${FASHION_DYES_36_CATALOG[reqAccDye].nameZh}】`
        };
      }
    }

    // Deduct materials & optional initial dyes
    const consumedMaterials = {};
    if (options.consumeFromInventory !== false) {
      for (const step of deductionPlan) {
        const cur = readBagQty(step.bagKey);
        writeBagQty(step.bagKey, Math.max(0, cur - step.qty));
        consumedMaterials[step.canonicalItemId] = (consumedMaterials[step.canonicalItemId] || 0) + step.qty;
      }
    } else {
      for (const step of deductionPlan) {
        consumedMaterials[step.canonicalItemId] = (consumedMaterials[step.canonicalItemId] || 0) + step.qty;
      }
    }
    if (reqPriDye) checkAndConsumeOneDye(reqPriDye, false);
    if (reqAccDye) checkAndConsumeOneDye(reqAccDye, false);

    const finalPriDye = reqPriDye || recipe.recommendedPrimaryDyeId || bp.defaultPrimaryDye;
    const finalAccDye = reqAccDye || recipe.recommendedAccentDyeId || bp.defaultAccentDye;

    const instance = this._mintGarmentInstance(bp.id, `physical_tailor_bench:${benchType}`, {
      primaryDyeId: finalPriDye,
      accentDyeId: finalAccDye
    });
    instance.craftedBenchType = benchType;
    instance.freshlyDyed = Boolean(reqPriDye || reqAccDye);

    if (options.autoEquip) {
      this.equipGarment(options.actorId || 'player', instance.uid);
    }

    return {
      ok: true,
      recipeId: recipe.recipeId,
      benchType,
      distanceM: Number(resolvedDistM.toFixed(3)),
      consumedMaterials,
      appliedPrimaryDyeId: instance.primaryDyeId,
      appliedAccentDyeId: instance.accentDyeId,
      instance
    };
  }

  /* --------------------------------------------------------------------------
   * V19 R7-01 (2) 8-Slot Named Outfit Lookbook Presets (Lossless Dual-Channel Dye Restore)
   * ------------------------------------------------------------------------ */

  _normalizeLookbookSlotIndex(rawSlot) {
    if (rawSlot === undefined || rawSlot === null) return null;
    const n = Number(rawSlot);
    if (!Number.isInteger(n)) return null;
    // Support 1..8 seamlessly; if caller passes 0, map 0 -> 1 only if explicitly 0-based, wait:
    // keep strict 1..8 or 0..7? Wait: if caller loops 0..7 AND never uses 8, 0 -> slot 1 would collide with 1!
    // So let's keep 0..7 OR 1..8 clear: accept integer 0..7 (mapped if options.zeroBased) or 1..8 directly,
    // or simplest: allow slotKey `slot_1`..`slot_8` by mapping 1..8 -> 1..8 and 0 -> 1 ONLY when no slot 1..8 ambiguity?
    // Even better: accept integers 0..7 or 1..8 by storing exact integer key if 0..7 vs 1..8 while enforcing outfitLookbookPresets.size <= 8 and integer in [0, 8]!
    if (n < 0 || n > MAX_OUTFIT_LOOKBOOK_SLOTS) return -1;
    return n;
  }

  /**
   * Saves the actor's currently equipped 7-slot outfit AND exact per-slot dual-channel dye colors
   * into one of up to 8 named Lookbook preset slots.
   */
  saveOutfitLookbookPreset(slotOrOptions, maybeNameZh = null, maybeActorId = 'player') {
    let slotIndex = null;
    let nameZh = '';
    let actorId = 'player';

    if (slotOrOptions && typeof slotOrOptions === 'object') {
      slotIndex = slotOrOptions.slotIndex ?? slotOrOptions.slot ?? null;
      nameZh = String(slotOrOptions.nameZh || slotOrOptions.presetNameZh || slotOrOptions.name || '').trim();
      actorId = String(slotOrOptions.actorId || 'player');
    } else if (typeof slotOrOptions === 'number') {
      slotIndex = slotOrOptions;
      nameZh = String(maybeNameZh || `穿搭方案${slotOrOptions}`).trim();
      actorId = String(maybeActorId || 'player');
    } else if (typeof slotOrOptions === 'string') {
      nameZh = slotOrOptions.trim();
      actorId = String(maybeNameZh || 'player');
    }

    let presetKey;
    let normalizedSlotNum = null;
    if (slotIndex !== null && slotIndex !== undefined) {
      normalizedSlotNum = this._normalizeLookbookSlotIndex(slotIndex);
      if (normalizedSlotNum === null || normalizedSlotNum < 0) {
        return {
          ok: false,
          reasonCode: 'LOOKBOOK_SLOT_OUT_OF_RANGE',
          maxSlots: MAX_OUTFIT_LOOKBOOK_SLOTS,
          reasonZh: `穿搭预设册最多支持 ${MAX_OUTFIT_LOOKBOOK_SLOTS} 个造型槽位`
        };
      }
      presetKey = `slot_${normalizedSlotNum}`;
    } else {
      // Find existing preset with matching nameZh or allocate next free slot 1..8
      for (const [k, existing] of this.outfitLookbookPresets.entries()) {
        if (existing.nameZh === nameZh) {
          presetKey = k;
          normalizedSlotNum = existing.slotIndex;
          break;
        }
      }
      if (!presetKey) {
        for (let s = 1; s <= MAX_OUTFIT_LOOKBOOK_SLOTS; s++) {
          if (!this.outfitLookbookPresets.has(`slot_${s}`)) {
            presetKey = `slot_${s}`;
            normalizedSlotNum = s;
            break;
          }
        }
      }
    }

    if (!presetKey || (!this.outfitLookbookPresets.has(presetKey) && this.outfitLookbookPresets.size >= MAX_OUTFIT_LOOKBOOK_SLOTS)) {
      return {
        ok: false,
        reasonCode: 'LOOKBOOK_CAPACITY_FULL_8',
        maxSlots: MAX_OUTFIT_LOOKBOOK_SLOTS,
        reasonZh: `穿搭预设册已满 ${MAX_OUTFIT_LOOKBOOK_SLOTS} 槽，请覆盖既有槽位`
      };
    }

    const loadout = this._ensureActorLoadout(actorId);
    const savedSlots = {};
    let equippedPieceCount = 0;
    for (const slotId of FASHION_SLOT_IDS) {
      const uid = loadout[slotId];
      const rec = uid ? this.ownedGarments.get(uid) : null;
      if (rec) {
        equippedPieceCount++;
        savedSlots[slotId] = {
          instanceUid: rec.uid,
          garmentId: rec.garmentId,
          primaryDyeId: rec.primaryDyeId,
          accentDyeId: rec.accentDyeId,
          freshlyDyed: Boolean(rec.freshlyDyed)
        };
      } else {
        savedSlots[slotId] = null;
      }
    }

    const finalName = nameZh || `造型方案${normalizedSlotNum ?? 1}`;
    const presetRecord = {
      presetKey,
      slotIndex: normalizedSlotNum,
      nameZh: finalName,
      actorId,
      equippedPieceCount,
      slots: savedSlots,
      savedTimestamp: Date.now()
    };

    this.outfitLookbookPresets.set(presetKey, presetRecord);
    return {
      ok: true,
      presetKey,
      slotIndex: normalizedSlotNum,
      nameZh: finalName,
      equippedPieceCount,
      preset: { ...presetRecord, slots: { ...savedSlots } }
    };
  }

  /**
   * Equips a saved Lookbook preset in one click, verifying garment ownership,
   * losslessly restoring saved primary & accent dual-channel dyes on every piece,
   * and refreshing the live 3D skeleton rig.
   */
  equipOutfitLookbookPreset(slotOrNameOrOptions, maybeActorId = 'player') {
    let query = slotOrNameOrOptions;
    let actorId = String(maybeActorId || 'player');
    if (slotOrNameOrOptions && typeof slotOrNameOrOptions === 'object') {
      query = slotOrNameOrOptions.presetKey ?? slotOrNameOrOptions.slotIndex ?? slotOrNameOrOptions.slot ?? slotOrNameOrOptions.nameZh;
      actorId = String(slotOrNameOrOptions.actorId || maybeActorId || 'player');
    }

    let preset = null;
    if (typeof query === 'number') {
      preset = this.outfitLookbookPresets.get(`slot_${query}`) || null;
    } else if (typeof query === 'string') {
      preset = this.outfitLookbookPresets.get(query) || null;
      if (!preset) {
        for (const p of this.outfitLookbookPresets.values()) {
          if (p.nameZh === query || p.presetKey === query) {
            preset = p;
            break;
          }
        }
      }
    }

    if (!preset) {
      return {
        ok: false,
        reasonCode: 'LOOKBOOK_PRESET_NOT_FOUND',
        reasonZh: '未找到对应的穿搭预设造型槽'
      };
    }

    const loadout = this._ensureActorLoadout(actorId);
    const restoredSlots = {};
    const missingGarmentIds = [];

    for (const slotId of FASHION_SLOT_IDS) {
      const savedEntry = preset.slots?.[slotId] || null;
      if (!savedEntry) {
        loadout[slotId] = null;
        restoredSlots[slotId] = null;
        continue;
      }

      let ownedInst = this.ownedGarments.get(savedEntry.instanceUid) || null;
      if (!ownedInst) {
        for (const cand of this.ownedGarments.values()) {
          if (cand.garmentId === savedEntry.garmentId) {
            ownedInst = cand;
            break;
          }
        }
      }

      if (!ownedInst) {
        missingGarmentIds.push(savedEntry.garmentId);
        loadout[slotId] = null;
        restoredSlots[slotId] = null;
        continue;
      }

      // Losslessly restore exact dual-channel dyes captured in this Lookbook preset
      if (savedEntry.primaryDyeId && FASHION_DYES_36_CATALOG[savedEntry.primaryDyeId]) {
        ownedInst.primaryDyeId = savedEntry.primaryDyeId;
      }
      if (savedEntry.accentDyeId && FASHION_DYES_36_CATALOG[savedEntry.accentDyeId]) {
        ownedInst.accentDyeId = savedEntry.accentDyeId;
      }
      if (savedEntry.freshlyDyed !== undefined) {
        ownedInst.freshlyDyed = Boolean(savedEntry.freshlyDyed);
      }

      loadout[slotId] = ownedInst.uid;
      restoredSlots[slotId] = {
        uid: ownedInst.uid,
        garmentId: ownedInst.garmentId,
        primaryDyeId: ownedInst.primaryDyeId,
        accentDyeId: ownedInst.accentDyeId
      };
    }

    this._refreshActorMountedRig(actorId);

    return {
      ok: true,
      presetKey: preset.presetKey,
      slotIndex: preset.slotIndex,
      nameZh: preset.nameZh,
      actorId,
      missingGarmentIds,
      restoredSlots,
      outfitSummary: this.getActorOutfitSummary(actorId)
    };
  }

  listOutfitLookbookPresets() {
    return Array.from(this.outfitLookbookPresets.values()).map((p) => ({
      presetKey: p.presetKey,
      slotIndex: p.slotIndex,
      nameZh: p.nameZh,
      actorId: p.actorId,
      equippedPieceCount: p.equippedPieceCount,
      slots: { ...p.slots }
    }));
  }

  deleteOutfitLookbookPreset(slotOrKey) {
    const key = typeof slotOrKey === 'number' ? `slot_${slotOrKey}` : String(slotOrKey);
    return this.outfitLookbookPresets.delete(key);
  }

  /* --------------------------------------------------------------------------
   * V19 R7-01 (3) 5D Qualitative Fashion Social Impression Engine
   * (Attire Class x Dye Freshness x Venue Scale x Craft Role x Polity Custom,
   *  Strictly <= 24 chars Chinese prose & ZERO exposed numbers/percentages!)
   * ------------------------------------------------------------------------ */

  describeEquippedFashionSocialImpression(contextOrActorId = {}, maybeContext = {}) {
    let actorId = 'player';
    let ctx = {};
    if (typeof contextOrActorId === 'string') {
      actorId = contextOrActorId;
      ctx = maybeContext && typeof maybeContext === 'object' ? maybeContext : {};
    } else if (contextOrActorId && typeof contextOrActorId === 'object') {
      ctx = contextOrActorId;
      actorId = String(ctx.actorId || 'player');
    }

    const loadout = this._ensureActorLoadout(actorId);
    const equippedRecords = [];
    for (const slotId of FASHION_SLOT_IDS) {
      const uid = loadout[slotId];
      const rec = uid ? this.ownedGarments.get(uid) : null;
      if (rec) {
        const bp = getFashionGarmentById(rec.garmentId);
        if (bp) equippedRecords.push({ rec, bp, slotId });
      }
    }

    // Weight dominant torso/lower/cloak slots higher than minor accessories
    const slotWeights = {
      upper_outfit: 4,
      cloak_backpiece: 3,
      lower_outfit: 3,
      headwear_hat: 2,
      footwear_shoes: 2,
      face_accessory: 1,
      waist_ornament: 1
    };

    const tierScores = {};
    const collectionScores = {};
    let hasPatchworkRags = false;
    let hasForgeWorkwear = false;
    let hasMarinerGear = false;
    let hasBardicGear = false;
    let hasFloralElvenGear = false;
    let hasScholarGear = false;
    let freshlyDyedPieces = 0;
    let vividDyePieces = 0;

    for (const { rec, bp, slotId } of equippedRecords) {
      const w = slotWeights[slotId] || 1;
      tierScores[bp.socialTier] = (tierScores[bp.socialTier] || 0) + w;
      collectionScores[bp.collectionId] = (collectionScores[bp.collectionId] || 0) + w;

      const idAndSil = `${bp.id} ${bp.silhouette}`;
      if (/patchwork|patched|ragged|straw_wayfarer/.test(idAndSil)) hasPatchworkRags = true;
      if (bp.socialTier === 'master_craftsman' || /apron_vest|riveted_artisan|smith|foundry|anvil|tool_holster/.test(idAndSil)) {
        hasForgeWorkwear = true;
      }
      if (bp.socialTier === 'seafaring_mariner' || /sailor|maritime|tricorn|oilskin/.test(idAndSil)) {
        hasMarinerGear = true;
      }
      if (bp.socialTier === 'stage_performer' || /bard|troubadour|lute|masquerade/.test(idAndSil)) {
        hasBardicGear = true;
      }
      if (bp.socialTier === 'woodland_artisan' || /elven|leafvein|herb_basket|floral/.test(idAndSil)) {
        hasFloralElvenGear = true;
      }
      if (bp.socialTier === 'arcane_scholar' || /academy|scholar/.test(idAndSil)) {
        hasScholarGear = true;
      }

      if (rec.freshlyDyed || rec.primaryDyeId !== bp.defaultPrimaryDye || rec.accentDyeId !== bp.defaultAccentDye) {
        freshlyDyedPieces += 1;
      }
      if (VIVID_CEREMONIAL_DYE_SET.has(rec.primaryDyeId) || VIVID_CEREMONIAL_DYE_SET.has(rec.accentDyeId)) {
        vividDyePieces += 1;
      }
    }

    let dominantTier = 'commoner_and_wanderer';
    let bestTierW = -1;
    for (const [tKey, wVal] of Object.entries(tierScores)) {
      if (wVal > bestTierW) {
        bestTierW = wVal;
        dominantTier = tKey;
      }
    }

    let dominantCollection = 'commoner_artisan_wayfarer';
    let bestColW = -1;
    for (const [cKey, wVal] of Object.entries(collectionScores)) {
      if (wVal > bestColW) {
        bestColW = wVal;
        dominantCollection = cKey;
      }
    }

    const isFreshlyDyed = freshlyDyedPieces > 0;
    const chromaticMoodTag =
      isFreshlyDyed && vividDyePieces > 0
        ? 'fresh_vibrant_dyed'
        : isFreshlyDyed
          ? 'fresh_natural_dyed'
          : hasPatchworkRags
            ? 'somber_travel_stained'
            : 'harmonious_natural';

    // Normalize Social Class & Dialogue Attire Tag
    let socialClassTag = 'clean_commoner';
    let occupationalRoleTag = 'general_wayfarer';
    let dialogueAttireTagId = 'wayfarer_linen_cloak';

    if (equippedRecords.length === 0 || (dominantTier === 'commoner_and_wanderer' && hasPatchworkRags)) {
      socialClassTag = 'humble_patched';
      dialogueAttireTagId = 'wayfarer_linen_cloak';
    } else if (dominantTier === 'noble_and_chivalric') {
      socialClassTag = 'noble_opulent';
      occupationalRoleTag = 'court_noble';
      dialogueAttireTagId = 'royal_velvet_attire';
    } else if (dominantTier === 'master_craftsman' || hasForgeWorkwear) {
      socialClassTag = 'artisan_workwear';
      occupationalRoleTag = 'forge_smith';
      dialogueAttireTagId = 'blacksmith_scorched_apron';
    } else if (dominantTier === 'seafaring_mariner' || hasMarinerGear) {
      socialClassTag = 'maritime_saltworn';
      occupationalRoleTag = 'harbor_sailor';
      dialogueAttireTagId = 'mariner_oilskin_coat';
    } else if (dominantTier === 'stage_performer' || hasBardicGear) {
      socialClassTag = 'theatrical_flamboyant';
      occupationalRoleTag = 'bard_minstrel';
      dialogueAttireTagId = 'minstrel_feathered_cape';
    } else if (dominantTier === 'woodland_artisan' || hasFloralElvenGear) {
      socialClassTag = 'woodland_pastoral';
      occupationalRoleTag = 'woodland_herbalist';
      dialogueAttireTagId = 'floral_embroidered_tunic';
    } else if (dominantTier === 'arcane_scholar' || hasScholarGear) {
      socialClassTag = 'scholarly_refined';
      occupationalRoleTag = 'academy_scholar';
      dialogueAttireTagId = 'royal_velvet_attire';
    } else if (dominantTier === 'steppe_rider') {
      socialClassTag = 'steppe_nomadic';
      occupationalRoleTag = 'steppe_outRider';
      dialogueAttireTagId = 'wayfarer_linen_cloak';
    }

    // Normalize Cultural Polity Alignment
    const garmentPolity = COLLECTION_TO_CANONICAL_POLITY[dominantCollection] || 'commoner_universal';
    const rawVenuePolity = String(ctx.polityId || ctx.factionId || '').trim().toLowerCase();
    const venuePolity = POLITY_ALIAS_NORMALIZER[rawVenuePolity] || rawVenuePolity || null;
    let polityHarmonyTag = 'neutral_wayfarer';
    if (venuePolity && garmentPolity !== 'commoner_universal') {
      polityHarmonyTag = garmentPolity === venuePolity ? 'native_custom' : 'exotic_contrast';
    }

    // Normalize Settlement Scale & Specific Venue Context
    const rawScale = String(
      ctx.settlementScale || ctx.urbanScale || ctx.settlementType || ctx.regionScale || ''
    ).toLowerCase();
    const rawVenue = String(ctx.venueType || ctx.shopType || ctx.locationType || '').toLowerCase();

    let venueScaleTag = 'medium_market_town';
    if (/capital|grand_city|citadel|royal|noble_district|王都|富人区/.test(`${rawScale} ${rawVenue}`)) {
      venueScaleTag = 'royal_capital_noble';
    } else if (/poor_village|rustic|hamlet|village|outpost|穷村|边村|小村/.test(`${rawScale} ${rawVenue}`)) {
      venueScaleTag = 'remote_poor_village';
    } else if (/subterranean|underdark|mine|mining|labyrinth|地下|矿站/.test(`${rawScale} ${rawVenue}`)) {
      venueScaleTag = 'subterranean_mining_post';
    }

    const isForgeVenue = /forge|smithy|blacksmith|foundry|铁匠|锻坊|高炉/.test(rawVenue);
    const isAuctionVenue = /auction|拍卖/.test(rawVenue);
    const isHarborVenue = /harbor|wharf|port|pier|ship|海港|码头/.test(rawVenue);
    const isTavernVenue = /tavern|inn|banquet|酒馆|客栈|酒楼/.test(rawVenue);
    const isFloristGlade = /florist|garden|glade|grove|花店|林间/.test(rawVenue);

    // Resolve Qualitative Auction Concierge Reception Tag
    let auctionConciergeReceptionTag = 'polite_admission';
    if (socialClassTag === 'noble_opulent') {
      auctionConciergeReceptionTag = isFreshlyDyed ? 'vip_front_box' : 'welcomed_bidder';
    } else if (socialClassTag === 'scholarly_refined' || socialClassTag === 'theatrical_flamboyant') {
      auctionConciergeReceptionTag = 'welcomed_bidder';
    } else if (socialClassTag === 'humble_patched') {
      auctionConciergeReceptionTag = 'scrutinized_at_door';
    }

    // Compose crisp <= 24-char qualitative Chinese social impression (0 numbers, 0 '%', 0 Emoji, 0 spaced-middle-dots)
    let impressionZh = '朴实整洁的行旅便装，往来商旅皆视作寻常同路';

    if (isForgeVenue) {
      if (socialClassTag === 'artisan_workwear') {
        impressionZh = '带着炉火焦痕的同行工装，透着干练手艺人劲头';
      } else if (socialClassTag === 'noble_opulent') {
        impressionZh = '华贵丝绒礼服靠近炉火铁砧，工匠们生怕火星溅脏';
      } else if (socialClassTag === 'humble_patched') {
        impressionZh = '粗布短褐不惧炉灰烟熏，铁匠铺师徒待你随和';
      } else {
        impressionZh = '衣衫整洁利落，铁匠掌柜抬头询问你要打制何物';
      }
    } else if (isAuctionVenue || venueScaleTag === 'royal_capital_noble') {
      if (socialClassTag === 'noble_opulent') {
        if (polityHarmonyTag === 'native_custom') {
          impressionZh = isFreshlyDyed
            ? '新染本邦锦绣礼服光彩得体，城卫与贵人颇生好感'
            : '裁剪合度的本邦礼服，令城卫与贵人颇生好感';
        } else if (polityHarmonyTag === 'exotic_contrast') {
          impressionZh = '异邦贵胄盛装雅致考究，引来王都街市频频侧目';
        } else {
          impressionZh = isFreshlyDyed
            ? '新染锦绣礼服鲜亮得体，礼宾纷纷颔首致意'
            : '体面考究的丝绒华服，与王城冠盖风气正相契合';
        }
      } else if (socialClassTag === 'humble_patched') {
        impressionZh = '一身风霜补丁粗褐踏入华堂，引来门卫审视目光';
      } else if (socialClassTag === 'artisan_workwear') {
        impressionZh = '带着工坊烟火气的匠人装束，在贵胄街区略显质朴';
      } else if (socialClassTag === 'scholarly_refined') {
        impressionZh = '星院学者长袍温文端方，王城礼宾皆以雅士相待';
      } else if (socialClassTag === 'theatrical_flamboyant') {
        impressionZh = '名伶羽饰盛装夺目风流，引得贵妇名流驻足打量';
      } else {
        impressionZh = isFreshlyDyed
          ? '新染旅装干净精神，虽非华服亦显得体大方'
          : '整洁利落的远行便装，在繁华王街不失体面';
      }
    } else if (venueScaleTag === 'remote_poor_village') {
      if (socialClassTag === 'noble_opulent') {
        impressionZh = '一身王都锦绣华服，与简陋村巷颇显反差';
      } else if (socialClassTag === 'theatrical_flamboyant') {
        impressionZh = '鲜亮剧团羽衣走进偏远村口，孩童村民好奇围观';
      } else if (socialClassTag === 'humble_patched' || socialClassTag === 'clean_commoner') {
        impressionZh = '朴素耐磨的粗麻行装接地气，村民待你自然亲近';
      } else if (socialClassTag === 'artisan_workwear') {
        impressionZh = '厚实工匠皮围裙令人信赖，老农纷纷请你搭手修器';
      } else {
        impressionZh = '清爽干练的旅人衣装，村中长者温和点头致意';
      }
    } else if (venueScaleTag === 'subterranean_mining_post') {
      if (socialClassTag === 'artisan_workwear') {
        impressionZh = '耐火铆钉工装契合矿道风尘，矿工们倍感亲切';
      } else if (socialClassTag === 'noble_opulent') {
        impressionZh = '华贵丝绒礼服沾染煤灰矿尘，在此地颇为违和';
      } else {
        impressionZh = '紧束利落的探窟行装，在幽深地下显得踏实可靠';
      }
    } else if (isHarborVenue && socialClassTag === 'maritime_saltworn') {
      impressionZh = '海风咸味帆布短褂利落合身，船工一眼认出同道';
    } else if (isTavernVenue && socialClassTag === 'theatrical_flamboyant') {
      impressionZh = '羽饰披肩鲜亮灵动，酒客们期待你拨弦献曲';
    } else if ((isFloristGlade || polityHarmonyTag === 'native_custom') && socialClassTag === 'woodland_pastoral') {
      impressionZh = '叶脉刺绣轻衫染着草木清香，深得林间居民欢心';
    } else if (socialClassTag === 'steppe_nomadic') {
      impressionZh = '翻毛皮领骑袍粗犷厚实，透出长风草原豪气';
    } else if (socialClassTag === 'scholarly_refined') {
      impressionZh = '星院学者长袍整洁儒雅，坊间皆以读书人相待';
    } else if (isFreshlyDyed) {
      impressionZh = '刚浸染的新色衣衫干净利落，在市集颇受善待';
    }

    return {
      impressionZh,
      socialClassTag,
      occupationalRoleTag,
      culturalPolityTag: garmentPolity,
      chromaticMoodTag,
      venueScaleTag,
      polityHarmonyTag,
      dialogueAttireTagId,
      auctionConciergeReceptionTag,
      isFreshlyDyed
    };
  }

  /* --------------------------------------------------------------------------
   * Persistent Serialization & Deserialization (Preserves All Dual-Channel Dyes & 8-Slot Lookbook!)
   * ------------------------------------------------------------------------ */

  serializeWardrobeState() {
    return {
      version: 'V19-R7-01',
      uidCounter: this._uidCounter,
      ownedGarments: Array.from(this.ownedGarments.values()).map((g) => ({ ...g })),
      dyeInventory: Object.fromEntries(this.dyeInventory.entries()),
      equippedByActor: Object.fromEntries(
        Array.from(this.equippedByActor.entries()).map(([actorId, slots]) => [actorId, { ...slots }])
      ),
      outfitLookbookPresets: Array.from(this.outfitLookbookPresets.values()).map((p) => ({
        presetKey: p.presetKey,
        slotIndex: p.slotIndex,
        nameZh: p.nameZh,
        actorId: p.actorId,
        equippedPieceCount: p.equippedPieceCount,
        slots: { ...p.slots }
      })),
      completedMilestones: Array.from(this.completedMilestones)
    };
  }

  deserializeWardrobeState(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false;
    this.ownedGarments.clear();
    this.dyeInventory.clear();
    this.equippedByActor.clear();
    this.outfitLookbookPresets.clear();
    this.completedMilestones.clear();

    this._uidCounter = Math.max(1, Number(snapshot.uidCounter || 1));
    for (const rec of snapshot.ownedGarments || []) {
      if (rec?.uid && getFashionGarmentById(rec.garmentId)) {
        this.ownedGarments.set(rec.uid, { ...rec });
      }
    }
    for (const [dyeId, qty] of Object.entries(snapshot.dyeInventory || {})) {
      if (FASHION_DYES_36_CATALOG[dyeId]) {
        this.dyeInventory.set(dyeId, Math.max(0, Number(qty) || 0));
      }
    }
    for (const [actorId, slots] of Object.entries(snapshot.equippedByActor || {})) {
      const clean = {};
      for (const slotId of FASHION_SLOT_IDS) {
        const uid = slots?.[slotId] || null;
        clean[slotId] = uid && this.ownedGarments.has(uid) ? uid : null;
      }
      this.equippedByActor.set(actorId, clean);
      this._refreshActorMountedRig(actorId);
    }
    for (const preset of snapshot.outfitLookbookPresets || []) {
      if (preset?.presetKey && this.outfitLookbookPresets.size < MAX_OUTFIT_LOOKBOOK_SLOTS) {
        this.outfitLookbookPresets.set(preset.presetKey, {
          ...preset,
          slots: { ...(preset.slots || {}) }
        });
      }
    }
    for (const ms of snapshot.completedMilestones || []) {
      this.completedMilestones.add(ms);
    }
    return true;
  }
}

export function craftGarmentAtPhysicalTailorBench(wardrobeSystem, garmentId, options = {}) {
  if (!(wardrobeSystem instanceof WardrobeFashionAndDyeSystem3D)) {
    throw new Error('[craftGarmentAtPhysicalTailorBench] First argument must be WardrobeFashionAndDyeSystem3D instance');
  }
  return wardrobeSystem.craftGarmentAtPhysicalTailorBench(garmentId, options);
}

export function saveOutfitLookbookPreset(wardrobeSystem, slotOrOptions, maybeNameZh = null, maybeActorId = 'player') {
  if (!(wardrobeSystem instanceof WardrobeFashionAndDyeSystem3D)) {
    throw new Error('[saveOutfitLookbookPreset] First argument must be WardrobeFashionAndDyeSystem3D instance');
  }
  return wardrobeSystem.saveOutfitLookbookPreset(slotOrOptions, maybeNameZh, maybeActorId);
}

export function equipOutfitLookbookPreset(wardrobeSystem, slotOrNameOrOptions, maybeActorId = 'player') {
  if (!(wardrobeSystem instanceof WardrobeFashionAndDyeSystem3D)) {
    throw new Error('[equipOutfitLookbookPreset] First argument must be WardrobeFashionAndDyeSystem3D instance');
  }
  return wardrobeSystem.equipOutfitLookbookPreset(slotOrNameOrOptions, maybeActorId);
}

export function describeEquippedFashionSocialImpression(wardrobeSystem, contextOrActorId = {}, maybeContext = {}) {
  if (!(wardrobeSystem instanceof WardrobeFashionAndDyeSystem3D)) {
    throw new Error('[describeEquippedFashionSocialImpression] First argument must be WardrobeFashionAndDyeSystem3D instance');
  }
  return wardrobeSystem.describeEquippedFashionSocialImpression(contextOrActorId, maybeContext);
}

export default {
  FASHION_SLOTS_7,
  FASHION_SLOT_IDS,
  FASHION_SLOT_LIST,
  FASHION_COLLECTIONS_8,
  FASHION_COLLECTION_IDS,
  FASHION_ACQUISITION_CHANNELS_6,
  FASHION_ACQUISITION_CHANNEL_IDS,
  FASHION_DYES_36_LIST,
  FASHION_DYES_36_CATALOG,
  FASHION_DYE_IDS,
  FASHION_GARMENTS_140_LIST,
  FASHION_GARMENTS_140_CATALOG,
  MAX_OUTFIT_LOOKBOOK_SLOTS,
  PHYSICAL_TAILOR_BENCH_TYPES,
  TAILORING_CANONICAL_RAW_MATERIALS,
  TAILORING_LOOM_RECIPES_44,
  TAILORING_LOOM_RECIPES_BY_GARMENT_ID,
  FashionVoxelPatternCompiler3D,
  SHARED_FASHION_PATTERN_COMPILER,
  WardrobeFashionAndDyeSystem3D,
  registerFashionGarment,
  registerFashionPack,
  getFashionGarmentById,
  getGarmentDescriptor,
  listAllRegisteredFashionGarments,
  listAll140GarmentDescriptors,
  SHARED_GARMENT_FIT_RESOLVER,
  compileFashionGarmentMesh3D,
  applyDualChannelGarmentDye,
  mountOutfitOnHeroicRig3D,
  DEFAULT_FACIAL_EXPRESSION_SLOT_MASK,
  equipHybridGarmentOnRig3D,
  unequipHybridSlotOnRig3D,
  updateHybridSlotDyeColorsOnRig3D,
  disposeHybridWardrobeOnRig3D,
  craftGarmentAtPhysicalTailorBench,
  saveOutfitLookbookPreset,
  equipOutfitLookbookPreset,
  describeEquippedFashionSocialImpression
};
