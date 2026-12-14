/**
 * src/world/SpecializedCivicAndCommercialBuildings3D.js
 * Chronicles of the Cinder Crown (《烬冠之门》) — V19 Wave-4 Track R4-10
 *
 * Differentiated Kingdom Citadel, Market-Town & Rustic-Hamlet Specialized Civic & Commercial
 * 3D Micro-Voxel Architecture System (12 Non-Matchbox Compound Building Builders) +
 * Cultural Material Styles & Exclusive Specialty Goods Matrix Across 4 Kingdoms & 6 Leagues.
 *
 * Architectural & Visual Invariants:
 *   - 100% pure stepped micro-voxel BufferGeometry built via MicroVoxelVolume + buildGreedyVoxelGeometry.
 *   - Strictly ZERO smooth analytic geometric primitives anywhere; 100% stepped micro-voxel meshes.
 *   - Every building sits on a -3.25m (<= -3.0m) anti-floating stepped masonry foundation plinth skirt
 *     and features non-matchbox compound massing (turrets, porticos, cantilevered upper galleries,
 *     sloped glass-frame sunrooms, L-shaped lumber yards, arched coach gateways, and 3D trade signboards).
 *   - Muted, weathered, historically grounded roof & wall pigments (0 garish pure red or pure blue roofs).
 *   - Strictly ZERO Unicode Emoji characters and ZERO spaced middle-dots anywhere in this file.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import { SeededRNG } from './MacroWorldGraph.js';
import { ArchitecturalBuildingBase } from '../registry/PolymorphicBaseClasses.js';

/* ============================================================================
 * 1. Core Scale Tiers, Foundation Constants & Shared PBR Material Bundle
 * ========================================================================== */

export const CIVIC_COMMERCIAL_VOXEL_SIZE = 0.25;
export const CIVIC_FOUNDATION_PLINTH_VOXELS = 13; // 13 * 0.25m = 3.25m -> localMinY = -3.25m (<= -3.0m!)
export const CIVIC_FOUNDATION_PLINTH_DEPTH_M =
  CIVIC_FOUNDATION_PLINTH_VOXELS * CIVIC_COMMERCIAL_VOXEL_SIZE;

export const SETTLEMENT_ADMISSION_TIERS = Object.freeze({
  CAPITAL_OR_MAJOR_CITADEL_ONLY: 'capital_or_major_citadel_only',
  MEDIUM_MARKET_TOWN_AND_ABOVE: 'medium_market_town_and_above',
  SMALL_RUSTIC_HAMLET_ONLY: 'small_rustic_hamlet_only',
});

export const NORMALIZED_URBAN_SCALES = Object.freeze({
  CAPITAL_CITADEL: 'capital_or_major_citadel',
  MEDIUM_MARKET_TOWN: 'medium_market_town',
  SMALL_RUSTIC_HAMLET: 'small_rustic_hamlet',
});

let SHARED_CIVIC_PBR_MATERIALS = null;
const CIVIC_BUILDING_GEOMETRY_CACHE = new Map();

export function getSharedCivicBuildingMaterials(overrides = null) {
  if (overrides && overrides.opaqueMaterial && overrides.metalMaterial && overrides.emissiveMaterial) {
    return overrides;
  }
  if (!SHARED_CIVIC_PBR_MATERIALS) {
    SHARED_CIVIC_PBR_MATERIALS = Object.freeze({
      opaqueMaterial: createVoxelPBRMaterial({
        roughness: 0.80,
        metalness: 0.06,
      }),
      metalMaterial: createVoxelPBRMaterial({
        roughness: 0.36,
        metalness: 0.84,
      }),
      emissiveMaterial: createVoxelEmissiveMaterial(),
    });
  }
  return SHARED_CIVIC_PBR_MATERIALS;
}

export function clearSpecializedCivicBuildingCache() {
  for (const entry of CIVIC_BUILDING_GEOMETRY_CACHE.values()) {
    entry.solidGeometry?.dispose?.();
    entry.metalGeometry?.dispose?.();
    entry.emissiveGeometry?.dispose?.();
  }
  CIVIC_BUILDING_GEOMETRY_CACHE.clear();
}

/* ============================================================================
 * 2. Polity Cultural Architectural Styles & Exclusive Goods Matrix
 *    (4 Kingdoms + 6 Coastal / Steppe / Free Leagues)
 * ========================================================================== */

const RAW_POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES = Object.freeze({
  kingdom_morningstar: Object.freeze({
    polityId: 'kingdom_morningstar',
    nameZh: '晨星王冠领',
    nameEn: 'Crownlands of Morningstar',
    cultureMotif: 'royal_limestone_half_timber',
    architectureDescZh: '暖白切角灰岩拱券、深橡木雕花挑梁与风化青灰板岩坡顶',
    palette: Object.freeze({
      plinthStoneA: 0x646a73,
      plinthStoneB: 0x50565f,
      plinthQuoin: 0x7e858f,
      wallPrimary: 0xd9d2c5,
      wallSecondary: 0xc4bba9,
      timberFrame: 0x573f2c,
      timberLight: 0x75543a,
      roofMain: 0x4e5761,     // Weathered slate blue-grey (linearSat <= 0.36, 0 garish blue)
      roofAlt: 0x424a52,
      roofRidge: 0x78726a,
      accentRoof: 0x6e5f59,   // Muted kiln-baked terracotta sienna (linearSat <= 0.35, 0 garish red)
      metalTrim: 0xb59148,    // Aged royal brass
      ironTrim: 0x424852,
      bannerMain: 0x8a6d3b,
      bannerTrim: 0xd6c394,
      windowGlow: 0xffc66e,
      lanternGlow: 0xffb84d,
      mossAccent: 0x526b49,
    }),
    exclusiveSpecialtiesByRole: Object.freeze({
      prison: [
        { id: 'ms_royal_pardon_writ', nameZh: '王冠枢密保释特赦令笺', priceGold: 185, rarity: 'rare' },
      ],
      auction: [
        { id: 'ms_suncrest_coronation_cloak', nameZh: '晨星先王金线礼仪披风', priceGold: 640, rarity: 'epic' },
        { id: 'ms_manor_freehold_charter', nameZh: '金穗河谷庄园世袭地契', priceGold: 920, rarity: 'epic' },
      ],
      fashion: [
        { id: 'ms_velvet_court_doublet', nameZh: '晨星织金天鹅绒宫廷礼服', priceGold: 260, rarity: 'rare' },
        { id: 'ms_sunflower_ochre_dye', nameZh: '王室金盏暖琥珀染膏', priceGold: 42, rarity: 'uncommon' },
      ],
      luthier: [
        { id: 'ms_pearwood_archlute', nameZh: '晨星梨木十二弦宫廷鲁特琴', priceGold: 210, rarity: 'rare' },
        { id: 'ms_score_ballad_of_dawn', nameZh: '古曲谱《破晓冠岩颂》', priceGold: 75, rarity: 'uncommon' },
      ],
      banquet: [
        { id: 'ms_roast_pheasant_truffle_feast', nameZh: '松露蜜烤山雉王都御宴', priceGold: 68, rarity: 'rare' },
        { id: 'ms_spiced_abbey_mead', nameZh: '修道院陈酿肉桂蜂蜜酒', priceGold: 24, rarity: 'uncommon' },
      ],
      armory: [
        { id: 'ms_knightly_fluted_cuirass', nameZh: '晨星骑士棱纹半身板甲', priceGold: 310, rarity: 'rare' },
      ],
      materials: [
        { id: 'ms_dressed_limestone_ashlar_pack', nameZh: '王都精琢白灰岩条石垛', priceGold: 48, rarity: 'common' },
      ],
      florist: [
        { id: 'ms_dawn_gold_rose_bouquet', nameZh: '晨曦金边玫瑰花束', priceGold: 32, rarity: 'uncommon' },
      ],
      pet_shop: [
        { id: 'ms_royal_hound_cushion', nameZh: '王室猎犬刺绣软垫窝', priceGold: 54, rarity: 'uncommon' },
      ],
      furniture: [
        { id: 'ms_carved_oak_four_poster_bed', nameZh: '晨星雕花橡木四柱帷幔床', priceGold: 175, rarity: 'rare' },
      ],
      coaching: [
        { id: 'ms_royal_highway_express_pass', nameZh: '王家大道四轮轻便驿车通票', priceGold: 35, rarity: 'common' },
      ],
    }),
  }),

  commonwealth_copperanvil: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    nameZh: '铜砧矮人山岳联邦',
    nameEn: 'Commonwealth of Copperanvil',
    cultureMotif: 'dwarven_basalt_brass_rivet',
    architectureDescZh: '深灰玄武岩阶梯扶壁、黄铜铆钉箍带与氧化古铜板岩重檐',
    palette: Object.freeze({
      plinthStoneA: 0x4c5059,
      plinthStoneB: 0x3f434b,
      plinthQuoin: 0x636975,
      wallPrimary: 0x626770,
      wallSecondary: 0x51565e,
      timberFrame: 0x523e2e,
      timberLight: 0x6e513b,
      roofMain: 0x474b52,     // Heavy basalt slate (linearSat <= 0.28)
      roofAlt: 0x3d4147,
      roofRidge: 0x7a7064,    // Patinated bronze ridge crest (linearSat <= 0.36)
      accentRoof: 0x635950,   // Oxidized copper-brown (linearSat <= 0.36)
      metalTrim: 0xc28b42,    // Forged dwarf brass
      ironTrim: 0x3f434a,
      bannerMain: 0x854d32,
      bannerTrim: 0xd4a15a,
      windowGlow: 0xffa94d,
      lanternGlow: 0xff8c2e,
      mossAccent: 0x596649,
    }),
    exclusiveSpecialtiesByRole: Object.freeze({
      prison: [
        { id: 'ca_runic_shackle_bounty_seal', nameZh: '铜砧矿律重犯缉拿铁契', priceGold: 210, rarity: 'rare' },
      ],
      auction: [
        { id: 'ca_mithril_inlaid_warhorn', nameZh: '秘银镶边先祖山岳号角', priceGold: 710, rarity: 'epic' },
        { id: 'ca_deepvein_foundry_lease_deed', nameZh: '地热锻炉工坊永久承租铁券', priceGold: 880, rarity: 'epic' },
      ],
      fashion: [
        { id: 'ca_fireproof_forge_master_coat', nameZh: '矮人宗师耐火金铆皮礼袍', priceGold: 245, rarity: 'rare' },
        { id: 'ca_cinnabar_slag_ochre_dye', nameZh: '赤铁矿赭石矿物染粉', priceGold: 38, rarity: 'uncommon' },
      ],
      luthier: [
        { id: 'ca_brass_resonator_hammer_dulcimer', nameZh: '铜砧黄铜共鸣扬琴', priceGold: 225, rarity: 'rare' },
        { id: 'ca_score_anvil_chorus_march', nameZh: '古曲谱《千锤深炉进行曲》', priceGold: 78, rarity: 'uncommon' },
      ],
      banquet: [
        { id: 'ca_smoked_boar_rib_ironpot_feast', nameZh: '炭烤岩猪排与黑麦烈酒炉宴', priceGold: 72, rarity: 'rare' },
        { id: 'ca_peat_smoked_malt_whisky', nameZh: '铜砧泥煤橡桶单一麦芽烈酒', priceGold: 34, rarity: 'uncommon' },
      ],
      armory: [
        { id: 'ca_black_iron_blast_plate_set', nameZh: '黑铁高炉重铆矮人胸甲', priceGold: 345, rarity: 'rare' },
      ],
      materials: [
        { id: 'ca_black_iron_furnace_fitting_crate', nameZh: '黑铁高炉耐火砖与黄铜铆件箱', priceGold: 66, rarity: 'uncommon' },
      ],
      florist: [
        { id: 'ca_ember_lichen_stone_bonsai', nameZh: '地热暖岩金苔石斛盆景', priceGold: 36, rarity: 'uncommon' },
      ],
      pet_shop: [
        { id: 'ca_ironbound_badger_burrow_box', nameZh: '铜箍橡木矮人矿獾暖窝', priceGold: 58, rarity: 'uncommon' },
      ],
      furniture: [
        { id: 'ca_riveted_ironwood_strongbox_counter', nameZh: '铁木铆铜防盗账房大柜台', priceGold: 195, rarity: 'rare' },
      ],
      coaching: [
        { id: 'ca_mountain_cog_wagon_ticket', nameZh: '山岳铁轮重型驿车护送契', priceGold: 40, rarity: 'common' },
      ],
    }),
  }),

  concord_emerald_bough: Object.freeze({
    polityId: 'concord_emerald_bough',
    nameZh: '翠环精灵林间古盟',
    nameEn: 'Concord of the Emerald Bough',
    cultureMotif: 'elven_living_heartwood_vine_arch',
    architectureDescZh: '苍翠活木藤蔓花拱、月白莹石墙垣与青苔铜绿鳞瓦曲面檐',
    palette: Object.freeze({
      plinthStoneA: 0x58665e,
      plinthStoneB: 0x47544d,
      plinthQuoin: 0x72857a,
      wallPrimary: 0xdfdace,
      wallSecondary: 0xc7c4b4,
      timberFrame: 0x5e4732,
      timberLight: 0x7d6045,
      roofMain: 0x4d5e54,     // Mossy verdigris forest slate (linearSat <= 0.38)
      roofAlt: 0x414f47,
      roofRidge: 0x768573,
      accentRoof: 0x5b6e60,
      metalTrim: 0x9eb89c,    // Elven silver-verdigris bronze
      ironTrim: 0x414f48,
      bannerMain: 0x466e56,
      bannerTrim: 0xd9e5c3,
      windowGlow: 0xffe49e,
      lanternGlow: 0x99f6e4,
      mossAccent: 0x5c8c54,
    }),
    exclusiveSpecialtiesByRole: Object.freeze({
      prison: [
        { id: 'eb_thorn_ward_penance_token', nameZh: '翠环荆棘誓约赎罪木符', priceGold: 175, rarity: 'rare' },
      ],
      auction: [
        { id: 'eb_starlight_silver_harp', nameZh: '古精灵秘银月弦竖琴', priceGold: 760, rarity: 'epic' },
        { id: 'eb_moonwell_dew_phylactery', nameZh: '千年古树月露凝香瓶', priceGold: 620, rarity: 'epic' },
      ],
      fashion: [
        { id: 'eb_leafvein_silk_evening_gown', nameZh: '翠环叶脉银丝织锦礼裙', priceGold: 275, rarity: 'rare' },
        { id: 'eb_moonlight_flower_dew_dye', nameZh: '月光花露天然翠青染膏', priceGold: 48, rarity: 'rare' },
      ],
      luthier: [
        { id: 'eb_living_willow_lyric_harp', nameZh: '精灵活柳二十四弦竖琴', priceGold: 240, rarity: 'rare' },
        { id: 'eb_score_whisper_of_ancient_bough', nameZh: '古曲谱《苍林月影夜曲》', priceGold: 82, rarity: 'uncommon' },
      ],
      banquet: [
        { id: 'eb_blossom_nectar_venison_banquet', nameZh: '百花凝露鲜菌灵果清宴', priceGold: 66, rarity: 'rare' },
        { id: 'eb_elderflower_dew_wine', nameZh: '接骨木花晨露清酿', priceGold: 28, rarity: 'uncommon' },
      ],
      armory: [
        { id: 'eb_heartwood_recurve_longbow', nameZh: '古树心材复合反曲长弓', priceGold: 295, rarity: 'rare' },
      ],
      materials: [
        { id: 'eb_seasoned_cedar_heartwood_beams', nameZh: '翠环防虫香柏心材大梁垛', priceGold: 56, rarity: 'uncommon' },
      ],
      florist: [
        { id: 'eb_moonlight_orchid_camellia_basket', nameZh: '月光幽兰与白山茶花篮', priceGold: 38, rarity: 'rare' },
      ],
      pet_shop: [
        { id: 'eb_owl_falcon_living_branch_perch', nameZh: '灵林枭鹰藤编栖木架与松果粮', priceGold: 52, rarity: 'uncommon' },
      ],
      furniture: [
        { id: 'eb_vine_carved_herb_display_shelf', nameZh: '藤蔓浮雕曲木博古展示架', priceGold: 180, rarity: 'rare' },
      ],
      coaching: [
        { id: 'eb_stag_light_carriage_voucher', nameZh: '林间轻木游猎驿车通行叶签', priceGold: 36, rarity: 'common' },
      ],
    }),
  }),

  marches_ironthorn: Object.freeze({
    polityId: 'marches_ironthorn',
    nameZh: '铁荆与霜脊北境军政领',
    nameEn: 'Ironthorn & Frostspine Northern Marches',
    cultureMotif: 'northern_granite_crenellated_larch',
    architectureDescZh: '抗冻黑花岗岩雉堞垛口、烟熏落叶松厚木墙与铁灰陡坡雪瓦',
    palette: Object.freeze({
      plinthStoneA: 0x4f555e,
      plinthStoneB: 0x41464f,
      plinthQuoin: 0x68707a,
      wallPrimary: 0x9aa0a8,
      wallSecondary: 0x7e858f,
      timberFrame: 0x4d3c2f,
      timberLight: 0x634d3c,
      roofMain: 0x454b54,     // Steep frost-iron slate (linearSat <= 0.35)
      roofAlt: 0x3b4047,
      roofRidge: 0x666c73,
      accentRoof: 0x574e49,
      metalTrim: 0x8c96a3,
      ironTrim: 0x3e434d,
      bannerMain: 0x4c5866,
      bannerTrim: 0xcbd5e1,
      windowGlow: 0xffba5c,
      lanternGlow: 0xff9e3d,
      mossAccent: 0x4f6354,
    }),
    exclusiveSpecialtiesByRole: Object.freeze({
      prison: [
        { id: 'it_frontier_deserter_manhunt_writ', nameZh: '边塞重犯铁荆悬赏缉捕令', priceGold: 195, rarity: 'rare' },
      ],
      auction: [
        { id: 'it_frostwyrm_scale_greatcloak', nameZh: '霜脊冰龙鳞边帅大氅', priceGold: 690, rarity: 'epic' },
      ],
      fashion: [
        { id: 'it_winter_wolf_fur_greatcoat', nameZh: '北境雪狼毛领防寒军礼大衣', priceGold: 250, rarity: 'rare' },
        { id: 'it_pine_soot_slate_indigo_dye', nameZh: '寒松烟墨灰蓝防褪色染膏', priceGold: 36, rarity: 'uncommon' },
      ],
      luthier: [
        { id: 'it_bone_inlaid_war_tagelharpa', nameZh: '霜脊鹿骨镶嵌低音弓弦琴', priceGold: 195, rarity: 'rare' },
      ],
      banquet: [
        { id: 'it_venison_juniper_hotpot_feast', nameZh: '杜松子炖雪鹿肉驱寒大锅宴', priceGold: 64, rarity: 'rare' },
      ],
      armory: [
        { id: 'it_ironthorn_halberd_and_pavise', nameZh: '铁荆破甲长戟与重型塔盾', priceGold: 320, rarity: 'rare' },
      ],
      materials: [
        { id: 'it_frost_seasoned_larch_and_slate', nameZh: '北境耐寒落叶松原木与厚石瓦垛', priceGold: 50, rarity: 'common' },
      ],
      florist: [
        { id: 'it_snowdrop_edelweiss_pot', nameZh: '霜岭雪绒花与寒梅耐冻花桶', priceGold: 30, rarity: 'uncommon' },
      ],
      pet_shop: [
        { id: 'it_insulated_timber_wolfhound_kennel', nameZh: '双层防风毛毡雪原犬木屋', priceGold: 56, rarity: 'uncommon' },
      ],
      furniture: [
        { id: 'it_iron_banded_hearth_dining_table', nameZh: '铁箍厚松木边塞长餐桌', priceGold: 165, rarity: 'uncommon' },
      ],
      coaching: [
        { id: 'it_armored_sleigh_coach_pass', nameZh: '铁荆披甲防袭驿车护行票', priceGold: 38, rarity: 'common' },
      ],
    }),
  }),

  neutral_steppe_nomad_khanate: Object.freeze({
    polityId: 'neutral_steppe_nomad_khanate',
    nameZh: '草原游牧金帐汗庭',
    nameEn: 'Golden-Tent Steppe Nomad Khanate',
    cultureMotif: 'steppe_carved_birch_felt_pavilion',
    architectureDescZh: '雕花白桦木回廊、厚重防风毛毡穹庐顶与鎏金牛角脊饰',
    palette: Object.freeze({
      plinthStoneA: 0x6b6052,
      plinthStoneB: 0x544b3f,
      plinthQuoin: 0x827564,
      wallPrimary: 0xdfd5c3,
      wallSecondary: 0xc9bca6,
      timberFrame: 0x63432b,
      timberLight: 0x855b3b,
      roofMain: 0x736b60,     // Oiled steppe camel-felt ochre-taupe (linearSat <= 0.34)
      roofAlt: 0x5e574e,
      roofRidge: 0x968c7b,
      accentRoof: 0x6e5e57,   // Muted steppe madder-taupe carpet trim (linearSat <= 0.39)
      metalTrim: 0xc99846,
      ironTrim: 0x47413b,
      bannerMain: 0x8c583a,
      bannerTrim: 0xe6cf9c,
      windowGlow: 0xffc970,
      lanternGlow: 0xffb347,
      mossAccent: 0x6e7849,
    }),
    exclusiveSpecialtiesByRole: Object.freeze({
      auction: [
        { id: 'sk_golden_eagle_khan_saddle', nameZh: '金帐汗王猎鹰错金马鞍', priceGold: 680, rarity: 'epic' },
      ],
      fashion: [
        { id: 'sk_sable_collar_silk_deel_robe', nameZh: '草原紫貂领织锦骑射锦袍', priceGold: 255, rarity: 'rare' },
        { id: 'sk_safflower_madder_dye_cake', nameZh: '红花茜草草原毡毯染砖', priceGold: 36, rarity: 'uncommon' },
      ],
      luthier: [
        { id: 'sk_carved_horsehead_morin_khuur', nameZh: '汗庭精雕檀木马头琴', priceGold: 220, rarity: 'rare' },
        { id: 'sk_score_long_song_of_wind_steppe', nameZh: '古曲谱《苍狼长风牧歌》', priceGold: 74, rarity: 'uncommon' },
      ],
      banquet: [
        { id: 'sk_whole_roast_lamb_kumis_banquet', nameZh: '金帐手把全羊与陈年马奶酒盛宴', priceGold: 70, rarity: 'rare' },
        { id: 'sk_fermented_mare_milk_kumis_jar', nameZh: '皮囊精酿烈性马奶酒', priceGold: 22, rarity: 'uncommon' },
      ],
      armory: [
        { id: 'sk_horn_composite_cavalry_bow', nameZh: '草原盘羊角筋复合骑弓', priceGold: 285, rarity: 'rare' },
      ],
      pet_shop: [
        { id: 'sk_leather_falconry_hood_and_perch', nameZh: '游牧猎隼皮帽与雕木架', priceGold: 55, rarity: 'uncommon' },
      ],
      coaching: [
        { id: 'sk_steppe_fast_relay_horse_token', nameZh: '草原八百里快马换乘铜牌', priceGold: 34, rarity: 'uncommon' },
      ],
    }),
  }),

  kingdom_greyharbor_south: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    nameZh: '南洋灰港与自由海商同盟',
    nameEn: 'Southern Greyharbor & Free Maritime League',
    cultureMotif: 'maritime_coral_limestone_ship_teak',
    architectureDescZh: '海风珊瑚白灰岩柱廊、退役大帆船柚木曲肋挑檐与青灰海石瓦',
    palette: Object.freeze({
      plinthStoneA: 0x58666e,
      plinthStoneB: 0x475259,
      plinthQuoin: 0x73838c,
      wallPrimary: 0xe3dfd3,
      wallSecondary: 0xcac5b6,
      timberFrame: 0x573e2b,
      timberLight: 0x75553c,
      roofMain: 0x4f5e63,     // Sea-weathered muted slate-teal (linearSat <= 0.39)
      roofAlt: 0x435054,
      roofRidge: 0x82796c,
      accentRoof: 0x6b5f58,
      metalTrim: 0xbd9348,    // Naval sextant brass
      ironTrim: 0x3f474f,
      bannerMain: 0x446673,
      bannerTrim: 0xe3d5b3,
      windowGlow: 0xffcc73,
      lanternGlow: 0xffb84d,
      mossAccent: 0x497366,
    }),
    exclusiveSpecialtiesByRole: Object.freeze({
      prison: [
        { id: 'gh_corsair_bounty_letter_of_marque', nameZh: '南洋海盗悬赏私掠缉拿状', priceGold: 205, rarity: 'rare' },
      ],
      auction: [
        { id: 'gh_sunken_galleon_pearl_crown', nameZh: '黄金沉船打捞南洋黑珍珠冠', priceGold: 790, rarity: 'epic' },
        { id: 'gh_private_wharf_warehouse_deed', nameZh: '自由港深水栈桥货仓契书', priceGold: 860, rarity: 'epic' },
      ],
      fashion: [
        { id: 'gh_admiral_tricorn_storm_trenchcoat', nameZh: '远洋船长金边三角帽与防浪风衣', priceGold: 268, rarity: 'rare' },
        { id: 'gh_murex_sea_purple_dye_vial', nameZh: '南洋骨螺古紫天然染液', priceGold: 52, rarity: 'rare' },
      ],
      luthier: [
        { id: 'gh_mother_of_pearl_concertina', nameZh: '珍珠母贝镶嵌水手六角手风琴', priceGold: 198, rarity: 'rare' },
        { id: 'gh_score_shanty_of_southern_cross', nameZh: '古曲谱《南十字星远航船歌》', priceGold: 72, rarity: 'uncommon' },
      ],
      banquet: [
        { id: 'gh_bluefin_octopus_seafood_grand_feast', nameZh: '深海蓝鳍金枪与炭烤章鱼海鲜盛宴', priceGold: 76, rarity: 'rare' },
        { id: 'gh_black_oak_spiced_dark_rum', nameZh: '焦油橡桶陈酿南洋黑朗姆酒', priceGold: 26, rarity: 'uncommon' },
      ],
      armory: [
        { id: 'gh_naval_brass_cutlass_and_buckler', nameZh: '海商护航黄铜护手弯刀与圆盾', priceGold: 275, rarity: 'rare' },
      ],
      materials: [
        { id: 'gh_shipwright_teak_and_tar_oakum_pack', nameZh: '远洋修船柚木板与焦油麻絮桶', priceGold: 62, rarity: 'uncommon' },
      ],
      florist: [
        { id: 'gh_tropical_hibiscus_plumeria_tub', nameZh: '南洋鸡蛋花与扶桑鲜花木桶', priceGold: 34, rarity: 'uncommon' },
      ],
      pet_shop: [
        { id: 'gh_harbor_otter_shell_hammock_and_fish', nameZh: '海港水獭贝壳吊床与小银鱼干', priceGold: 54, rarity: 'uncommon' },
      ],
      furniture: [
        { id: 'gh_captain_mahogany_chart_desk', nameZh: '船长红木海图罗盘大书案', priceGold: 188, rarity: 'rare' },
      ],
      coaching: [
        { id: 'gh_coastal_port_express_coach_ticket', nameZh: '滨海六港联运快车船票', priceGold: 36, rarity: 'common' },
      ],
    }),
  }),

  neutral_astral_monastic_order: Object.freeze({
    polityId: 'neutral_astral_monastic_order',
    nameZh: '星陨观星修会',
    nameEn: 'Astral Starfall Monastic Order',
    cultureMotif: 'astral_alabaster_brass_orrery',
    architectureDescZh: '星辉青白石尖拱、黄铜星轨环饰与深靛灰石板穹顶',
    palette: Object.freeze({
      plinthStoneA: 0x595e6e,
      plinthStoneB: 0x474b59,
      plinthQuoin: 0x757b8f,
      wallPrimary: 0xe5e3dc,
      wallSecondary: 0xcbc8be,
      timberFrame: 0x4f4037,
      timberLight: 0x695447,
      roofMain: 0x4b505e,
      roofAlt: 0x3f434f,
      roofRidge: 0x948c7a,
      accentRoof: 0x5b5769,
      metalTrim: 0xc9a34e,
      ironTrim: 0x404452,
      bannerMain: 0x4e5473,
      bannerTrim: 0xebe0b5,
      windowGlow: 0xffe89e,
      lanternGlow: 0xbae6fd,
      mossAccent: 0x526e68,
    }),
    exclusiveSpecialtiesByRole: Object.freeze({
      fashion: [
        { id: 'as_stargazer_astrologer_mantle', nameZh: '观星修会金星轨暗靛礼袍', priceGold: 262, rarity: 'rare' },
      ],
      luthier: [
        { id: 'as_celestial_glass_harmonica_lute', nameZh: '星陨水晶共鸣八音琴匣', priceGold: 235, rarity: 'rare' },
      ],
      furniture: [
        { id: 'as_brass_armillary_study_lectern', nameZh: '黄铜浑天仪观星阅书台', priceGold: 192, rarity: 'rare' },
      ],
    }),
  }),

  neutral_mistfen_apothecary_coven: Object.freeze({
    polityId: 'neutral_mistfen_apothecary_coven',
    nameZh: '雾沼百草药师结社',
    nameEn: 'Mistfen Hundred-Herb Apothecary Coven',
    cultureMotif: 'mistfen_moss_stone_reed_gable',
    architectureDescZh: '苍苔青石矮墙、防潮苦竹木构与深褐蒲草叠瓦坡顶',
    palette: Object.freeze({
      plinthStoneA: 0x4f5c55,
      plinthStoneB: 0x414d46,
      plinthQuoin: 0x64756c,
      wallPrimary: 0xc7c9be,
      wallSecondary: 0xafb3a6,
      timberFrame: 0x4d3e2f,
      timberLight: 0x63503a,
      roofMain: 0x59564b,
      roofAlt: 0x4a473e,
      roofRidge: 0x707564,
      accentRoof: 0x505e53,
      metalTrim: 0x8fa387,
      ironTrim: 0x3f4743,
      bannerMain: 0x4d6b58,
      bannerTrim: 0xd4dec8,
      windowGlow: 0xffd27d,
      lanternGlow: 0x6ee7b7,
      mossAccent: 0x58855c,
    }),
    exclusiveSpecialtiesByRole: Object.freeze({
      florist: [
        { id: 'mf_ghost_orchid_indigo_dye_paste', nameZh: '雾沼幽兰与蓼蓝三十六色母膏', priceGold: 44, rarity: 'rare' },
      ],
      pet_shop: [
        { id: 'mf_moss_turtle_shallow_pond_tray', nameZh: '苔甲灵龟浅水石盆窝与草药粮', priceGold: 49, rarity: 'uncommon' },
      ],
      banquet: [
        { id: 'mf_lotus_root_medicinal_duck_soup', nameZh: '雾沼百草莲藕老鸭药膳煲', priceGold: 58, rarity: 'uncommon' },
      ],
    }),
  }),

  neutral_clockwork_relic_expedition: Object.freeze({
    polityId: 'neutral_clockwork_relic_expedition',
    nameZh: '发条遗迹考工学会',
    nameEn: 'Clockwork Relic Engineering Society',
    cultureMotif: 'clockwork_red_copper_glass_truss',
    architectureDescZh: '精密砖石拱架、红铜齿轮梁托与采光玻璃折线顶',
    palette: Object.freeze({
      plinthStoneA: 0x56545c,
      plinthStoneB: 0x45434a,
      plinthQuoin: 0x6e6b75,
      wallPrimary: 0xd1c7ba,
      wallSecondary: 0xb8ad9e,
      timberFrame: 0x573d2e,
      timberLight: 0x734e38,
      roofMain: 0x4f555c,
      roofAlt: 0x42474d,
      roofRidge: 0x827268,
      accentRoof: 0x635850,
      metalTrim: 0xb87b44,
      ironTrim: 0x3f424a,
      bannerMain: 0x78533a,
      bannerTrim: 0xe3cba8,
      windowGlow: 0xffcf75,
      lanternGlow: 0xfbbf24,
      mossAccent: 0x546b5c,
    }),
    exclusiveSpecialtiesByRole: Object.freeze({
      luthier: [
        { id: 'cw_clockwork_polyphonic_hurdy_gurdy', nameZh: '发条齿轮多声部手摇风琴', priceGold: 230, rarity: 'rare' },
      ],
      furniture: [
        { id: 'cw_pulley_drafting_workbench', nameZh: '考工滑轮升降绘图大书案', priceGold: 190, rarity: 'rare' },
      ],
      materials: [
        { id: 'cw_tempered_skylight_glass_and_brass', nameZh: '阳光花房钢化玻璃板与红铜槽件', priceGold: 64, rarity: 'uncommon' },
      ],
    }),
  }),
});

const POLITY_STYLE_ALIASES = Object.freeze({
  morningstar: 'kingdom_morningstar',
  kingdom_crowncrag_east: 'kingdom_morningstar',
  crowncrag: 'kingdom_morningstar',
  copperanvil: 'commonwealth_copperanvil',
  kingdom_copperanvil_west: 'commonwealth_copperanvil',
  copperanvil_dwarves: 'commonwealth_copperanvil',
  dwarven: 'commonwealth_copperanvil',
  emerald_bough: 'concord_emerald_bough',
  neutral_druidic_grove_circle: 'concord_emerald_bough',
  emerald_circle_druids: 'concord_emerald_bough',
  elven: 'concord_emerald_bough',
  ironthorn: 'marches_ironthorn',
  kingdom_frostspine_north: 'marches_ironthorn',
  frostspine: 'marches_ironthorn',
  steppe_khanate: 'neutral_steppe_nomad_khanate',
  khanate: 'neutral_steppe_nomad_khanate',
  nomad: 'neutral_steppe_nomad_khanate',
  greyharbor: 'kingdom_greyharbor_south',
  neutral_free_caravan_harbor_league: 'kingdom_greyharbor_south',
  harbor_league: 'kingdom_greyharbor_south',
  coastal_harbor: 'kingdom_greyharbor_south',
  astral_order: 'neutral_astral_monastic_order',
  starfall_arcanists: 'neutral_astral_monastic_order',
  mistfen: 'neutral_mistfen_apothecary_coven',
  clockwork: 'neutral_clockwork_relic_expedition',
});

export const POLITY_STYLE_IDS = Object.freeze(Object.keys(RAW_POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES));

const _polityMapObj = Object.assign({}, RAW_POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES);
for (const [aliasKey, targetKey] of Object.entries(POLITY_STYLE_ALIASES)) {
  if (!Object.prototype.hasOwnProperty.call(_polityMapObj, aliasKey) && RAW_POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[targetKey]) {
    Object.defineProperty(_polityMapObj, aliasKey, {
      value: RAW_POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[targetKey],
      enumerable: false,
      configurable: false,
      writable: false,
    });
  }
}
export const POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES = Object.freeze(_polityMapObj);

export function resolvePolityStyleAndSpecialties(polityId = 'kingdom_morningstar') {
  const raw = String(polityId || 'kingdom_morningstar').trim();
  if (POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[raw]) {
    return POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[raw];
  }
  const lower = raw.toLowerCase();
  const mapped = POLITY_STYLE_ALIASES[lower];
  if (mapped && POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[mapped]) {
    return POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[mapped];
  }
  return POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES.kingdom_morningstar;
}

export function normalizeUrbanSettlementScale(settlementMetaOrType = 'market_town') {
  const raw =
    typeof settlementMetaOrType === 'string'
      ? settlementMetaOrType
      : (settlementMetaOrType?.scaleTier ||
         settlementMetaOrType?.settlementScaleTier ||
         settlementMetaOrType?.settlementType ||
         settlementMetaOrType?.type ||
         'market_town');
  const key = String(raw || '').trim().toLowerCase();
  if (
    key.includes('capital') ||
    key.includes('metropolis') ||
    key.includes('grand_city') ||
    key.includes('citadel') ||
    key === 'tier_4' ||
    key === 'tier_5'
  ) {
    return NORMALIZED_URBAN_SCALES.CAPITAL_CITADEL;
  }
  if (
    key.includes('village') ||
    key.includes('hamlet') ||
    key.includes('rustic') ||
    key.includes('outpost_camp') ||
    key === 'small' ||
    key === 'tier_1'
  ) {
    return NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET;
  }
  return NORMALIZED_URBAN_SCALES.MEDIUM_MARKET_TOWN;
}

/* ============================================================================
 * 3. Low-Level Stepped Micro-Voxel Compound Architectural Sculpting Helpers
 * ========================================================================== */

function mixHex(hexA, hexB, t = 0.5) {
  const u = Math.max(0, Math.min(1, t));
  const rA = (hexA >>> 16) & 0xff;
  const gA = (hexA >>> 8) & 0xff;
  const bA = hexA & 0xff;
  const rB = (hexB >>> 16) & 0xff;
  const gB = (hexB >>> 8) & 0xff;
  const bB = hexB & 0xff;
  const r = Math.round(rA + (rB - rA) * u);
  const g = Math.round(gA + (gB - gA) * u);
  const b = Math.round(bA + (bB - bA) * u);
  return (r << 16) | (g << 8) | b;
}

function ditherStone(vx, vy, vz, colA, colB, quoinCol = null, isCorner = false) {
  if (isCorner && quoinCol !== null) return quoinCol;
  const h = ((vx * 73856093) ^ (vy * 19349663) ^ (vz * 83492791)) >>> 0;
  return (h & 3) === 0 ? colB : colA;
}

/**
 * Stamps a -3.25m (13-voxel at 0.25m) anti-floating stepped masonry foundation plinth skirt
 * beneath any compound L-wing, courtyard, portico, or octagonal building footprint.
 */
function stampDeepAntiFloatingPlinth(vol, x0, z0, x1, z1, gV, pal, withFrontSteps = true, stepCenterX = null) {
  const sx = vol.sx;
  const sz = vol.sz;
  const ax0 = Math.max(1, x0);
  const ax1 = Math.min(sx - 2, x1);
  const az0 = Math.max(1, z0);
  const az1 = Math.min(sz - 2, z1);

  for (let vy = 0; vy <= gV; vy++) {
    const flare = vy <= 4 ? 1 : 0;
    const bx0 = Math.max(0, ax0 - flare);
    const bx1 = Math.min(sx - 1, ax1 + flare);
    const bz0 = Math.max(0, az0 - flare);
    const bz1 = Math.min(sz - 1, az1 + flare);
    for (let vz = bz0; vz <= bz1; vz++) {
      for (let vx = bx0; vx <= bx1; vx++) {
        const onOuter = vx === bx0 || vx === bx1 || vz === bz0 || vz === bz1;
        const onFlareStep = vy === 4 && (vx <= bx0 + 1 || vx >= bx1 - 1 || vz <= bz0 + 1 || vz >= bz1 - 1);
        // Watertight 6-connected outer masonry shell + 2-voxel flare step shelf + solid 2-voxel top floor slab
        if (!onOuter && !onFlareStep && vy < gV - 1) continue;
        const isCorner = (vx <= bx0 + 1 || vx >= bx1 - 1) && (vz <= bz0 + 1 || vz >= bz1 - 1);
        let col = ditherStone(vx, vy, vz, pal.plinthStoneA, pal.plinthStoneB, pal.plinthQuoin, isCorner);
        if (vy >= gV - 3 && vy < gV && ((vx * 5 + vz * 7 + vy) % 9) === 0) {
          col = mixHex(col, pal.mossAccent, 0.45);
        }
        vol.set(vx, vy, vz, col, MAT_MATTE);
      }
    }
  }

  if (withFrontSteps && az1 + 2 < sz) {
    const midX = stepCenterX !== null ? stepCenterX : Math.round((ax0 + ax1) * 0.5);
    vol.box(Math.max(1, midX - 3), 0, az1 + 1, Math.min(sx - 2, midX + 3), gV, az1 + 1, pal.plinthQuoin, MAT_MATTE);
    vol.box(Math.max(1, midX - 3), 0, az1 + 2, Math.min(sx - 2, midX + 3), gV - 1, az1 + 2, pal.plinthStoneA, MAT_MATTE);
  }
}

/**
 * Stamps hollow timber-framed or ashlar stone walls with open front foyer doorway,
 * 3D recessed mullioned windows with projecting sills/lintels/hinged shutters/flowerboxes,
 * stepped projecting corner ashlar quoins, horizontal water-table & under-eave corbels,
 * 4-facade half-timber diagonal cross-bracing, doorway sconce lanterns, and base wall props.
 */
function stampCompoundWingShell(vol, x0, z0, x1, z1, y0, y1, pal, opts = {}) {
  const doorCenterX = opts.doorCenterX !== undefined ? opts.doorCenterX : Math.round((x0 + x1) * 0.5);
  const doorHalfW = opts.doorHalfW !== undefined ? opts.doorHalfW : 2;
  const hasFrontDoor = opts.hasFrontDoor !== false;
  const winGlow = opts.windowGlow || pal.windowGlow;
  const motif = opts.cultureMotif || 'royal_limestone_half_timber';
  const winY0 = y0 + 3;
  const winY1 = Math.min(y1 - 2, y0 + 7);
  const midZ = Math.round((z0 + z1) * 0.5);
  const midY = Math.round((y0 + y1) * 0.5);
  const shutterCol =
    motif === 'dwarven_basalt_brass_rivet'
      ? pal.metalTrim
      : motif === 'elven_living_heartwood_vine_arch'
        ? pal.mossAccent
        : (pal.timberLight || pal.timberFrame);
  const shutterMat = motif === 'dwarven_basalt_brass_rivet' ? MAT_METAL : MAT_MATTE;
  const flowerColors = [0xa85549, 0xd4a44a, 0x6c8868, 0x856c8f];

  // Interior plank/flagstone floor
  vol.box(x0 + 1, y0 - 1, z0 + 1, x1 - 1, y0 - 1, z1 - 1, pal.timberFrame, MAT_MATTE);

  for (let vy = y0; vy <= y1; vy++) {
    const isPlate = vy === y1 || vy === y0 || (y1 - y0 >= 10 && vy === midY);
    for (let vz = z0; vz <= z1; vz++) {
      for (let vx = x0; vx <= x1; vx++) {
        const onX = vx === x0 || vx === x1;
        const onZ = vz === z0 || vz === z1;
        if (!onX && !onZ) continue;

        if (hasFrontDoor && vz === z1 && Math.abs(vx - doorCenterX) <= doorHalfW && vy <= y0 + 7) {
          if (vy <= y0 + 5 || Math.abs(vx - doorCenterX) <= Math.max(1, doorHalfW - 1)) continue;
        }
        if (hasFrontDoor && vz === z1 && Math.abs(vx - doorCenterX) === doorHalfW + 1 && vy <= y0 + 8) {
          vol.set(vx, vy, vz, pal.timberFrame, MAT_MATTE);
          continue;
        }

        const isSideWin = !opts.solidSides && onX && Math.abs(vz - midZ) <= 2 && vy >= winY0 && vy <= winY1;
        const isBackWin = !opts.solidBack && vz === z0 && Math.abs(vx - doorCenterX) <= 2 && vy >= winY0 && vy <= winY1;
        const isFrontWin =
          !opts.noFrontWindows &&
          vz === z1 &&
          Math.abs(vx - doorCenterX) >= doorHalfW + 4 &&
          (Math.abs(vx - (x0 + 4)) <= 1 || Math.abs(vx - (x1 - 4)) <= 1) &&
          vy >= winY0 &&
          vy <= winY1;

        if (isSideWin || isBackWin || isFrontWin) {
          const isMullion =
            vy === Math.round((winY0 + winY1) * 0.5) ||
            (isSideWin && vz === midZ) ||
            (isBackWin && vx === doorCenterX);
          vol.set(vx, vy, vz, isMullion ? pal.timberFrame : winGlow, isMullion ? MAT_MATTE : MAT_EMISSIVE);
          continue;
        }

        const isCorner = onX && onZ;
        const dyFromBase = vy - y0;
        const isStud =
          motif === 'royal_limestone_half_timber'
            ? (vx % 5 === 0 || vz % 5 === 0)
            : motif === 'dwarven_basalt_brass_rivet'
              ? (vy === y0 + 4 || (vy === y1 - 2 && ((vx + vz) % 3 === 0)))
              : motif === 'elven_living_heartwood_vine_arch'
                ? (vx % 6 === 0 || vz % 6 === 0)
                : (vx % 6 === 0 || vz % 6 === 0);
        const isDiagBrace =
          motif === 'royal_limestone_half_timber' &&
          dyFromBase >= 1 &&
          dyFromBase <= 4 &&
          ((onZ && (vx === x0 + dyFromBase || vx === x1 - dyFromBase)) ||
            (onX && (vz === z0 + dyFromBase || vz === z1 - dyFromBase)));

        if (isCorner || isPlate || isStud || isDiagBrace) {
          const trimMat = motif === 'dwarven_basalt_brass_rivet' && (vy === y0 + 4 || vy === midY) ? MAT_METAL : MAT_MATTE;
          const trimCol = trimMat === MAT_METAL ? pal.metalTrim : pal.timberFrame;
          vol.set(vx, vy, vz, trimCol, trimMat);
        } else {
          const wCol = ditherStone(vx, vy, vz, pal.wallPrimary, pal.wallSecondary);
          vol.set(vx, vy, vz, wCol, MAT_MATTE);
        }
      }
    }
  }

  // 3D Facade Relief Pass (1-voxel proud trims strictly inside vol bounds [1..sx-2, 1..sz-2])
  const canOutNegX = x0 - 1 >= 1;
  const canOutPosX = x1 + 1 <= vol.sx - 2;
  const canOutNegZ = z0 - 1 >= 1;
  const canOutPosZ = z1 + 1 <= vol.sz - 2;

  // 1) Stepped alternating ashlar corner quoins on all 4 vertical exterior edges
  for (let vy = y0; vy <= y1 - 1; vy++) {
    const qStep = ((vy - y0) >> 1) & 1;
    if (qStep === 0) {
      if (canOutNegX) {
        vol.set(x0 - 1, vy, z0, pal.plinthQuoin, MAT_MATTE);
        vol.set(x0 - 1, vy, z1, pal.plinthQuoin, MAT_MATTE);
      }
      if (canOutPosX) {
        vol.set(x1 + 1, vy, z0, pal.plinthQuoin, MAT_MATTE);
        vol.set(x1 + 1, vy, z1, pal.plinthQuoin, MAT_MATTE);
      }
    } else {
      if (canOutNegZ) {
        vol.set(x0, vy, z0 - 1, pal.plinthQuoin, MAT_MATTE);
        vol.set(x1, vy, z0 - 1, pal.plinthQuoin, MAT_MATTE);
      }
      if (canOutPosZ) {
        vol.set(x0, vy, z1 + 1, pal.plinthQuoin, MAT_MATTE);
        vol.set(x1, vy, z1 + 1, pal.plinthQuoin, MAT_MATTE);
      }
    }
  }

  // 2) Horizontal water-table drip plinth (y0) & rhythmic under-eave corbel dentils (y1) on all 4 walls
  for (let vx = x0 + 1; vx <= x1 - 1; vx++) {
    const inDoor = hasFrontDoor && Math.abs(vx - doorCenterX) <= doorHalfW + 1;
    if (canOutNegZ) {
      vol.set(vx, y0, z0 - 1, pal.plinthStoneB, MAT_MATTE);
      if ((vx & 1) === 0) vol.set(vx, y1, z0 - 1, pal.timberFrame, MAT_MATTE);
    }
    if (canOutPosZ) {
      if (!inDoor) vol.set(vx, y0, z1 + 1, pal.plinthStoneB, MAT_MATTE);
      if ((vx & 1) === 0) vol.set(vx, y1, z1 + 1, pal.timberFrame, MAT_MATTE);
    }
  }
  for (let vz = z0 + 1; vz <= z1 - 1; vz++) {
    if (canOutNegX) {
      vol.set(x0 - 1, y0, vz, pal.plinthStoneB, MAT_MATTE);
      if ((vz & 1) === 0) vol.set(x0 - 1, y1, vz, pal.timberFrame, MAT_MATTE);
    }
    if (canOutPosX) {
      vol.set(x1 + 1, y0, vz, pal.plinthStoneB, MAT_MATTE);
      if ((vz & 1) === 0) vol.set(x1 + 1, y1, vz, pal.timberFrame, MAT_MATTE);
    }
  }

  // 3) Sculpted doorway architrave canopy & twin warm wrought-iron sconce lanterns
  if (hasFrontDoor && canOutPosZ && y0 + 8 <= y1) {
    const dL = Math.max(x0 + 1, doorCenterX - doorHalfW - 1);
    const dR = Math.min(x1 - 1, doorCenterX + doorHalfW + 1);
    vol.box(dL, y0 + 8, z1 + 1, dR, y0 + 8, z1 + 1, pal.timberFrame, MAT_MATTE);
    vol.set(dL, y0 + 7, z1 + 1, pal.ironTrim, MAT_METAL);
    vol.set(dR, y0 + 7, z1 + 1, pal.ironTrim, MAT_METAL);
    vol.set(dL, y0 + 6, z1 + 1, pal.lanternGlow, MAT_EMISSIVE);
    vol.set(dR, y0 + 6, z1 + 1, pal.lanternGlow, MAT_EMISSIVE);
  }

  // 4) Projecting window sills, lintel hoods, open hinged shutters & flowerboxes on front, back, and sides
  const stampZWindowRelief = (wx0, wx1, faceZ, outZ) => {
    if (outZ < 1 || outZ > vol.sz - 2 || winY0 < y0 + 1 || winY1 >= y1) return;
    vol.box(wx0, winY0 - 1, outZ, wx1, winY0 - 1, outZ, pal.plinthQuoin, MAT_MATTE);
    vol.box(wx0, winY1 + 1, outZ, wx1, winY1 + 1, outZ, pal.timberFrame, MAT_MATTE);
    if (wx0 - 1 > x0) vol.box(wx0 - 1, winY0, outZ, wx0 - 1, winY1, outZ, shutterCol, shutterMat);
    if (wx1 + 1 < x1) vol.box(wx1 + 1, winY0, outZ, wx1 + 1, winY1, outZ, shutterCol, shutterMat);
    // Low-saturation flowerbox perched on projecting sill
    if (motif !== 'dwarven_basalt_brass_rivet') {
      vol.set(wx0, winY0, outZ, pal.mossAccent, MAT_MATTE);
      if (wx1 > wx0) vol.set(wx1, winY0, outZ, flowerColors[(wx0 + faceZ) % flowerColors.length], MAT_MATTE);
    }
  };
  const stampXWindowRelief = (wz0, wz1, faceX, outX) => {
    if (outX < 1 || outX > vol.sx - 2 || winY0 < y0 + 1 || winY1 >= y1) return;
    vol.box(outX, winY0 - 1, wz0, outX, winY0 - 1, wz1, pal.plinthQuoin, MAT_MATTE);
    vol.box(outX, winY1 + 1, wz0, outX, winY1 + 1, wz1, pal.timberFrame, MAT_MATTE);
    if (wz0 - 1 > z0) vol.box(outX, winY0, wz0 - 1, outX, winY1, wz0 - 1, shutterCol, shutterMat);
    if (wz1 + 1 < z1) vol.box(outX, winY0, wz1 + 1, outX, winY1, wz1 + 1, shutterCol, shutterMat);
    if (motif !== 'dwarven_basalt_brass_rivet') {
      vol.set(outX, winY0, wz0, pal.mossAccent, MAT_MATTE);
      if (wz1 > wz0) vol.set(outX, winY0, wz1, flowerColors[(wz0 + faceX) % flowerColors.length], MAT_MATTE);
    }
  };

  if (!opts.noFrontWindows && canOutPosZ) {
    if (Math.abs((x0 + 4) - doorCenterX) >= doorHalfW + 4) {
      stampZWindowRelief(x0 + 3, x0 + 5, z1, z1 + 1);
    }
    if (Math.abs((x1 - 4) - doorCenterX) >= doorHalfW + 4) {
      stampZWindowRelief(x1 - 5, x1 - 3, z1, z1 + 1);
    }
  }
  if (!opts.solidBack && canOutNegZ && doorCenterX - 2 > x0 && doorCenterX + 2 < x1) {
    stampZWindowRelief(doorCenterX - 2, doorCenterX + 2, z0, z0 - 1);
  }
  if (!opts.solidSides && midZ - 2 > z0 && midZ + 2 < z1) {
    if (canOutNegX) stampXWindowRelief(midZ - 2, midZ + 2, x0, x0 - 1);
    if (canOutPosX) stampXWindowRelief(midZ - 2, midZ + 2, x1, x1 + 1);
  }

  // 5) Climbing ivy accents & grounded plinth oak barrel/crate detail on side flank
  if (canOutNegX && z0 + 3 < z1 - 3) {
    for (let vy = y0 + 1; vy <= Math.min(y1 - 2, y0 + 6); vy++) {
      const vzVine = z0 + 2 + ((vy - y0) & 1);
      if (vol.get(x0 - 1, vy, vzVine) === 0) {
        vol.set(x0 - 1, vy, vzVine, pal.mossAccent, MAT_MATTE);
      }
    }
  }
  if (canOutPosX && z1 - 4 > z0 + 2 && y0 + 2 < y1) {
    // Grounded oak storage barrel hugging side wall plinth
    vol.box(x1 + 1, y0 + 1, z1 - 3, x1 + 1, y0 + 2, z1 - 2, pal.timberLight || pal.timberFrame, MAT_MATTE);
    vol.set(x1 + 1, y0 + 1, z1 - 3, pal.ironTrim, MAT_METAL);
  }
}

/**
 * Stamps a pitched gable roof with subtle cultural eave curvature, gable infill, and low-saturation tiles.
 */
function stampGableRoofWithCulturalEaves(vol, x0, z0, x1, z1, eaveY, riseV, axis, pal, opts = {}) {
  const rMain = opts.useAccentRoof ? pal.accentRoof : pal.roofMain;
  const rAlt = opts.useAccentRoof ? mixHex(pal.accentRoof, 0x464646, 0.18) : pal.roofAlt;
  const motif = opts.cultureMotif || '';

  if (axis === 'x') {
    const midZ = (z0 + z1) * 0.5;
    const halfSpan = Math.max(1, (z1 - z0) * 0.5);
    for (let vz = z0; vz <= z1; vz++) {
      const u = Math.abs(vz - midZ) / halfSpan;
      // Subtle upturned sweeping eaves for Elven / Maritime / Banquet halls
      const curve = motif.includes('elven') || opts.sweptEaves ? Math.pow(1 - u, 1.28) : (1 - u);
      const ry = Math.min(vol.sy - 2, eaveY + Math.round(curve * riseV));
      for (let vx = x0; vx <= x1; vx++) {
        const isRidge = Math.abs(vz - midZ) <= 0.65;
        const isVerge = vx === x0 || vx === x1;
        const col = isRidge
          ? pal.roofRidge
          : isVerge
            ? pal.timberFrame
            : (((vx >> 1) + vz) & 1) === 0 ? rMain : rAlt;
        vol.box(vx, Math.max(eaveY, ry - 1), vz, vx, ry, vz, col, MAT_MATTE);
        if ((vx === x0 + 1 || vx === x1 - 1) && ry - 2 >= eaveY) {
          const midZi = Math.round(midZ);
          for (let gy = eaveY; gy <= ry - 2; gy++) {
            const isKingPost = vz === midZi;
            const isCollar = gy === eaveY + Math.floor(riseV * 0.45);
            const isOculus = Math.abs(vz - midZi) <= 1 && Math.abs(gy - (eaveY + Math.floor(riseV * 0.52))) <= 1 && riseV >= 6;
            if (isOculus) {
              const isPane = vz === midZi && gy === eaveY + Math.floor(riseV * 0.52);
              vol.set(vx, gy, vz, isPane ? pal.windowGlow : pal.timberFrame, isPane ? MAT_EMISSIVE : MAT_MATTE);
            } else if (isKingPost || isCollar) {
              vol.set(vx, gy, vz, pal.timberFrame, MAT_MATTE);
            } else {
              vol.set(vx, gy, vz, ditherStone(vx, gy, vz, pal.wallPrimary, pal.wallSecondary), MAT_MATTE);
            }
          }
        }
      }
    }
  } else {
    const midX = (x0 + x1) * 0.5;
    const halfSpan = Math.max(1, (x1 - x0) * 0.5);
    for (let vx = x0; vx <= x1; vx++) {
      const u = Math.abs(vx - midX) / halfSpan;
      const curve = motif.includes('elven') || opts.sweptEaves ? Math.pow(1 - u, 1.28) : (1 - u);
      const ry = Math.min(vol.sy - 2, eaveY + Math.round(curve * riseV));
      for (let vz = z0; vz <= z1; vz++) {
        const isRidge = Math.abs(vx - midX) <= 0.65;
        const isVerge = vz === z0 || vz === z1;
        const col = isRidge
          ? pal.roofRidge
          : isVerge
            ? pal.timberFrame
            : (((vz >> 1) + vx) & 1) === 0 ? rMain : rAlt;
        vol.box(vx, Math.max(eaveY, ry - 1), vz, vx, ry, vz, col, MAT_MATTE);
        if ((vz === z0 + 1 || vz === z1 - 1) && ry - 2 >= eaveY) {
          const midXi = Math.round(midX);
          for (let gy = eaveY; gy <= ry - 2; gy++) {
            const isKingPost = vx === midXi;
            const isCollar = gy === eaveY + Math.floor(riseV * 0.45);
            const isOculus = Math.abs(vx - midXi) <= 1 && Math.abs(gy - (eaveY + Math.floor(riseV * 0.52))) <= 1 && riseV >= 6;
            if (isOculus) {
              const isPane = vx === midXi && gy === eaveY + Math.floor(riseV * 0.52);
              vol.set(vx, gy, vz, isPane ? pal.windowGlow : pal.timberFrame, isPane ? MAT_EMISSIVE : MAT_MATTE);
            } else if (isKingPost || isCollar) {
              vol.set(vx, gy, vz, pal.timberFrame, MAT_MATTE);
            } else {
              vol.set(vx, gy, vz, ditherStone(vx, gy, vz, pal.wallPrimary, pal.wallSecondary), MAT_MATTE);
            }
          }
        }
      }
    }
  }

  // Polity cultural crowning accent anchored directly to roof ridge (100% 6-connected)
  const cx = Math.round((x0 + x1) * 0.5);
  const cz = Math.round((z0 + z1) * 0.5);
  const peakY = Math.min(vol.sy - 4, eaveY + riseV);
  const finialZ = axis === 'z' ? z1 : cz;
  if (motif === 'elven_living_heartwood_vine_arch') {
    for (let dx = -2; dx <= 2; dx++) {
      if (cx + dx >= 1 && cx + dx < vol.sx - 1) {
        vol.box(cx + dx, peakY, finialZ, cx + dx, peakY + 1, finialZ, pal.mossAccent, MAT_MATTE);
      }
    }
    vol.set(cx, peakY + 2, finialZ, pal.lanternGlow, MAT_EMISSIVE);
  } else if (motif === 'dwarven_basalt_brass_rivet') {
    vol.box(cx - 1, peakY, cz - 1, cx + 1, peakY + 2, cz + 1, pal.metalTrim, MAT_METAL);
  } else if (motif === 'steppe_carved_birch_felt_pavilion') {
    vol.box(cx - 1, peakY, finialZ, cx + 1, peakY + 1, finialZ, pal.metalTrim, MAT_METAL);
    vol.set(cx, peakY + 2, finialZ, pal.bannerTrim, MAT_MATTE);
  } else if (motif === 'maritime_coral_limestone_ship_teak') {
    vol.box(cx, peakY, finialZ, cx, peakY + 2, finialZ, pal.timberLight, MAT_MATTE);
    if (finialZ + 1 < vol.sz) vol.set(cx, peakY + 1, finialZ + 1, pal.lanternGlow, MAT_EMISSIVE);
  }
}

function stampCrookedStoneChimney(vol, x0, z0, yBase, yTop, pal) {
  const sx = vol.sx;
  const sy = vol.sy;
  const sz = vol.sz;
  const topV = Math.min(sy - 3, yTop);
  for (let vy = yBase; vy <= topV; vy++) {
    const shift = vy > (yBase + topV) * 0.55 ? 1 : 0;
    const bx = Math.max(1, Math.min(sx - 4, x0 + shift));
    const bz = Math.max(1, Math.min(sz - 4, z0));
    vol.box(bx, vy, bz, bx + 2, vy, bz + 2, (vy & 1) === 0 ? pal.plinthStoneA : pal.plinthStoneB, MAT_MATTE);
    if (vy === topV) {
      vol.set(bx + 1, vy, bz + 1, 0xff7b29, MAT_EMISSIVE);
    }
  }
}

function stampHangingTradeBanner(vol, bx, by, bz, pal) {
  if (bx < 2 || bx >= vol.sx - 1 || bz < 1 || bz >= vol.sz - 1 || by < 5 || by >= vol.sy - 2) return;
  vol.box(bx - 1, by, bz - 1, bx, by, Math.min(vol.sz - 2, bz + 2), pal.ironTrim, MAT_METAL);
  for (let dy = 1; dy <= 4; dy++) {
    const col = dy === 4 ? pal.bannerTrim : pal.bannerMain;
    vol.box(bx, by - dy, bz, bx, by - dy, Math.min(vol.sz - 2, bz + 1), col, MAT_MATTE);
  }
}

/**
 * Guarantees post-AO dark masonry and shadowed stone vertices never crush below CIE L* >= 0.185
 * (minLinearY = 0.030 corresponds to normalized CIE L* = 0.2004 >= 0.185).
 */
function enforceMinLinearLuminanceCieLStar(geometry, minLinearY = 0.030) {
  const colAttr = geometry?.attributes?.color;
  if (!colAttr || !colAttr.array) return geometry;
  const arr = colAttr.array;
  for (let i = 0; i < arr.length; i += 3) {
    const r = arr[i];
    const g = arr[i + 1];
    const b = arr[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum < minLinearY) {
      if (lum > 1e-6) {
        const scale = minLinearY / lum;
        arr[i] = Math.min(1.0, r * scale);
        arr[i + 1] = Math.min(1.0, g * scale);
        arr[i + 2] = Math.min(1.0, b * scale);
      } else {
        arr[i] = minLinearY;
        arr[i + 1] = minLinearY;
        arr[i + 2] = minLinearY;
      }
    }
  }
  colAttr.needsUpdate = true;
  return geometry;
}

/* ============================================================================
 * 4. Base Class for the 12 Specialized Civic & Commercial Building Builders
 * ========================================================================== */

export class SpecializedCivicCommercialBuildingBase extends ArchitecturalBuildingBase {
  constructor(config = {}) {
    super({
      ...config,
      voxelSize: CIVIC_COMMERCIAL_VOXEL_SIZE,
    });
    this.id = String(config.id);
    this.className = this.constructor.name;
    this.nameZh = String(config.nameZh);
    this.nameEn = String(config.nameEn);
    this.roleCategory = String(config.roleCategory || 'commercial');
    this.minSettlementScaleTier = String(
      config.minSettlementScaleTier || SETTLEMENT_ADMISSION_TIERS.MEDIUM_MARKET_TOWN_AND_ABOVE
    );
    this.tier = this.minSettlementScaleTier;
    this.widthM = Number(config.widthM || 13.0);
    this.depthM = Number(config.depthM || 12.0);
    this.heightM = Number(config.heightM || 9.5);
    this.plinthDepthM = CIVIC_FOUNDATION_PLINTH_DEPTH_M;
    this.massingTopology = String(config.massingTopology || 'compound_wing_and_portico');
    this.serviceCounterLocalOffset = Object.freeze(
      config.serviceCounterLocalOffset || { x: 0.0, y: 0.0, z: this.depthM * 0.42 }
    );
    this.services = Object.freeze(Array.isArray(config.services) ? [...config.services] : []);
    this.standardWares = Object.freeze(Array.isArray(config.standardWares) ? [...config.standardWares] : []);
    this.allowsLuxuryOrPolityExclusives = config.allowsLuxuryOrPolityExclusives !== false;
    this.signatureFeaturesZh = String(config.signatureFeaturesZh || '');
  }

  isAllowedInSettlementScale(settlementMetaOrScale) {
    const scale = normalizeUrbanSettlementScale(settlementMetaOrScale);
    if (this.minSettlementScaleTier === SETTLEMENT_ADMISSION_TIERS.CAPITAL_OR_MAJOR_CITADEL_ONLY) {
      return scale === NORMALIZED_URBAN_SCALES.CAPITAL_CITADEL;
    }
    if (this.minSettlementScaleTier === SETTLEMENT_ADMISSION_TIERS.MEDIUM_MARKET_TOWN_AND_ABOVE) {
      return (
        scale === NORMALIZED_URBAN_SCALES.MEDIUM_MARKET_TOWN ||
        scale === NORMALIZED_URBAN_SCALES.CAPITAL_CITADEL
      );
    }
    if (this.minSettlementScaleTier === SETTLEMENT_ADMISSION_TIERS.SMALL_RUSTIC_HAMLET_ONLY) {
      return scale === NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET;
    }
    return false;
  }

  createVolumeGrid() {
    const vs = CIVIC_COMMERCIAL_VOXEL_SIZE;
    const gV = CIVIC_FOUNDATION_PLINTH_VOXELS;
    const sx = Math.max(32, Math.ceil(this.widthM / vs) + 4);
    const sz = Math.max(32, Math.ceil(this.depthM / vs) + 4);
    const sy = gV + Math.max(28, Math.ceil(this.heightM / vs) + 6);
    return {
      vol: new MicroVoxelVolume(sx, sy, sz),
      vs,
      gV,
      sx,
      sy,
      sz,
      cx: Math.floor(sx * 0.5),
      cz: Math.floor(sz * 0.5),
    };
  }

  sculptCompoundVolume(_ctx, _polityStyle) {
    throw new Error(`[${this.className}] Subclass must implement sculptCompoundVolume()`);
  }

  build3D(options = {}) {
    const polityStyle = resolvePolityStyleAndSpecialties(options.polityId || 'kingdom_morningstar');
    const mats = getSharedCivicBuildingMaterials(options.materials);
    const cacheKey = `v19_r4_10_civic:${this.id}:${polityStyle.polityId}`;

    let cached = CIVIC_BUILDING_GEOMETRY_CACHE.get(cacheKey);
    if (!cached) {
      const ctx = this.createVolumeGrid();
      this.sculptCompoundVolume(ctx, polityStyle);
      ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(ctx.vol);
      const originOffset = {
        x: -ctx.cx * ctx.vs,
        y: -ctx.gV * ctx.vs, // Strictly -3.25m (<= -3.0m)!
        z: -ctx.cz * ctx.vs,
      };
      const built = buildGreedyVoxelGeometry(ctx.vol, ctx.vs, originOffset);
      enforceMinLinearLuminanceCieLStar(built.geometry, 0.030);
      if (built.metalGeometry) {
        enforceMinLinearLuminanceCieLStar(built.metalGeometry, 0.030);
      }
      built.geometry.computeBoundingBox();
      const bbox = built.geometry.boundingBox;
      cached = Object.freeze({
        cacheKey,
        solidGeometry: built.geometry,
        metalGeometry: built.metalGeometry || null,
        emissiveGeometry: built.emissiveGeometry || null,
        stats: built.stats,
        localMinY: Number((bbox ? bbox.min.y : originOffset.y).toFixed(3)),
        localMaxY: Number((bbox ? bbox.max.y : (ctx.sy - ctx.gV) * ctx.vs).toFixed(3)),
      });
      CIVIC_BUILDING_GEOMETRY_CACHE.set(cacheKey, cached);
    }

    const group = new THREE.Group();
    group.name = `${this.className}_${polityStyle.polityId}`;

    if (cached.solidGeometry && cached.stats.solidQuads > 0) {
      const solidMesh = new THREE.Mesh(cached.solidGeometry, mats.opaqueMaterial);
      solidMesh.name = `${this.id}_voxel_solid`;
      solidMesh.castShadow = true;
      solidMesh.receiveShadow = true;
      group.add(solidMesh);
    }
    if (cached.metalGeometry && cached.stats.metalQuads > 0) {
      const metalMesh = new THREE.Mesh(cached.metalGeometry, mats.metalMaterial);
      metalMesh.name = `${this.id}_voxel_metal`;
      metalMesh.castShadow = true;
      metalMesh.receiveShadow = true;
      group.add(metalMesh);
    }
    if (cached.emissiveGeometry && cached.stats.emissiveQuads > 0) {
      const emissiveMesh = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
      emissiveMesh.name = `${this.id}_voxel_emissive`;
      group.add(emissiveMesh);
    }

    if (options.position) {
      group.position.set(
        Number(options.position.x || 0),
        Number(options.position.y || 0),
        Number(options.position.z || 0)
      );
    }
    if (typeof options.rotationY === 'number') {
      group.rotation.y = options.rotationY;
    }

    group.userData.buildingId = this.id;
    group.userData.className = this.className;
    group.userData.nameZh = this.nameZh;
    group.userData.polityId = polityStyle.polityId;
    group.userData.polityNameZh = polityStyle.nameZh;
    group.userData.cultureMotif = polityStyle.cultureMotif;
    group.userData.minSettlementScaleTier = this.minSettlementScaleTier;
    group.userData.localMinY = cached.localMinY;
    group.userData.localMaxY = cached.localMaxY;
    group.userData.plinthDepthM = this.plinthDepthM;
    group.userData.serviceCounterLocalOffset = { ...this.serviceCounterLocalOffset };
    return group;
  }
}

/* ============================================================================
 * 5. TIER 1 — Royal Capital & Major Citadel Exclusive Institutions (5 Classes)
 * ========================================================================== */

/**
 * 1) RoyalBastionPrisonDungeon3D — 王城铁栅治安牢狱 / 城堡地牢
 */
export class RoyalBastionPrisonDungeon3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'royal_bastion_prison_dungeon',
      nameZh: '王城铁栅治安牢狱',
      nameEn: 'Royal Bastion Iron-Barred Prison & Gaol Keep',
      buildingRole: 'prison',
      roleCategory: 'prison',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.CAPITAL_OR_MAJOR_CITADEL_ONLY,
      widthM: 15.0,
      depthM: 13.5,
      heightM: 11.0,
      massingTopology: 'bastion_keep_with_corner_turret_and_portcullis',
      serviceCounterLocalOffset: { x: -2.2, y: 0.0, z: 5.8 },
      services: [
        'turn_in_wanted_outlaw_bounty',
        'pay_bail_release_prisoner',
        'visit_cell_underworld_intel',
      ],
      standardWares: [
        { id: 'bounty_manacles_iron_set', nameZh: '治安官精铁缉拿手铐', priceGold: 28 },
        { id: 'gaol_visitation_pass', nameZh: '地牢探监通行木牌', priceGold: 15 },
      ],
      signatureFeaturesZh: '厚重条石角楼、铁刺吊闸门、狱卒长值班室、三间锻铁栅栏牢房与门外悬赏通缉铁牌',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz, cx } = ctx;
    const pal = polityStyle.palette;
    const x0 = 4, x1 = sx - 13, z0 = 5, z1 = sz - 9;

    // Main Bastion Plinth + Protruding Northeast Octagonal Corner Watch-Turret Plinth
    stampDeepAntiFloatingPlinth(vol, x0, z0, sx - 5, z1 + 3, gV, pal, true, cx - 2);

    // Heavy dressed-ashlar prison block with narrow slit loopholes
    const stonePal = {
      ...pal,
      wallPrimary: pal.plinthStoneA,
      wallSecondary: pal.plinthStoneB,
    };
    stampCompoundWingShell(vol, x0, z0, x1, z1, gV + 1, gV + 18, stonePal, {
      doorCenterX: cx - 2,
      doorHalfW: 3,
      cultureMotif: polityStyle.cultureMotif,
    });

    // Spiked Wrought-Iron Portcullis Gate (角楼铁刺吊闸) with iron winch hoist chains & machicolated gatehouse crown
    const gx0 = cx - 6, gx1 = cx + 2;
    vol.box(gx0, gV + 1, z1, gx0 + 1, gV + 22, z1 + 2, pal.plinthQuoin, MAT_MATTE);
    vol.box(gx1 - 1, gV + 1, z1, gx1, gV + 22, z1 + 2, pal.plinthQuoin, MAT_MATTE);
    vol.box(gx0, gV + 18, z1, gx1, gV + 23, z1 + 2, pal.plinthStoneA, MAT_MATTE);
    for (let mx = gx0; mx <= gx1; mx += 2) {
      vol.box(mx, gV + 22, z1 + 2, mx, gV + 24, Math.min(sz - 2, z1 + 3), pal.plinthQuoin, MAT_MATTE);
    }
    for (let vx = gx0 + 2; vx <= gx1 - 2; vx += 2) {
      vol.box(vx, gV + 5, z1 + 1, vx, gV + 18, z1 + 1, pal.ironTrim, MAT_METAL);
      vol.box(vx, gV + 3, z1 + 1, vx, gV + 4, z1 + 1, pal.metalTrim, MAT_METAL); // Heavy spiked iron teeth
    }
    vol.box(gx0 + 1, gV + 9, z1 + 1, gx1 - 1, gV + 9, z1 + 1, pal.ironTrim, MAT_METAL);
    vol.box(gx0 + 1, gV + 14, z1 + 1, gx1 - 1, gV + 14, z1 + 1, pal.ironTrim, MAT_METAL);
    vol.box(gx0 + 2, gV + 18, z1 + 2, gx0 + 2, gV + 21, z1 + 2, pal.metalTrim, MAT_METAL);
    vol.box(gx1 - 2, gV + 18, z1 + 2, gx1 - 2, gV + 21, z1 + 2, pal.metalTrim, MAT_METAL);

    // Interior: Warden Duty Desk (-X side) & 3 Forged-Iron Barred Prison Cells (三间锻铁栅栏牢房)
    vol.box(x0 + 2, gV + 1, z1 - 6, x0 + 7, gV + 4, z1 - 4, pal.timberLight, MAT_MATTE);
    vol.set(x0 + 3, gV + 5, z1 - 5, pal.lanternGlow, MAT_EMISSIVE);
    const cellSpan = Math.max(5, Math.floor((x1 - x0 - 4) / 3));
    for (let c = 0; c < 3; c++) {
      const cx0 = x0 + 2 + c * cellSpan;
      const cx1 = Math.min(x1 - 2, cx0 + cellSpan);
      vol.box(cx1, gV + 1, z0 + 1, cx1, gV + 11, z0 + 9, pal.plinthStoneB, MAT_MATTE);
      for (let bx = cx0 + 1; bx <= cx1 - 1; bx += 2) {
        vol.box(bx, gV + 1, z0 + 9, bx, gV + 10, z0 + 9, pal.ironTrim, MAT_METAL);
      }
      // Straw bunk inside cell
      vol.box(cx0 + 1, gV + 1, z0 + 2, Math.min(cx1 - 1, cx0 + 3), gV + 2, z0 + 4, 0x9c824c, MAT_MATTE);
    }

    // Crenellated Battlement Parapet atop Main Gaol Block
    for (let vx = x0; vx <= x1; vx++) {
      for (let vz = z0; vz <= z1; vz++) {
        vol.set(vx, gV + 19, vz, pal.roofMain, MAT_MATTE);
        if ((vx === x0 || vx === x1 || vz === z0 || vz === z1) && ((vx + vz) & 1) === 0) {
          vol.box(vx, gV + 20, vz, vx, gV + 22, vz, pal.plinthQuoin, MAT_MATTE);
        }
      }
    }

    // Compound Asymmetric Corner Watch-Turret (+X wing rising 3 stories above bastion)
    const tx0 = x1 - 1, tx1 = sx - 5, tz0 = z0 + 1, tz1 = z0 + 15;
    stampCompoundWingShell(vol, tx0, tz0, tx1, tz1, gV + 1, gV + 28, stonePal, {
      hasFrontDoor: false,
      cultureMotif: polityStyle.cultureMotif,
    });
    for (let vx = tx0 - 1; vx <= tx1 + 1; vx++) {
      for (let vz = tz0 - 1; vz <= tz1 + 1; vz++) {
        if (vx === tx0 - 1 || vx === tx1 + 1 || vz === tz0 - 1 || vz === tz1 + 1) {
          vol.box(vx, gV + 29, vz, vx, gV + 31, vz, ((vx + vz) & 1) === 0 ? pal.plinthQuoin : pal.plinthStoneA, MAT_MATTE);
        } else {
          vol.set(vx, gV + 29, vz, pal.roofMain, MAT_MATTE);
        }
      }
    }
    vol.box(tx1 - 3, gV + 30, tz1 - 3, tx1 - 2, gV + 32, tz1 - 2, pal.lanternGlow, MAT_EMISSIVE);

    // Outdoor Iron Wanted-Bounty Notice Board (悬赏通缉铁牌) beside gatehouse
    const bx0 = x0 + 2, bx1 = x0 + 8, bz = z1 + 2;
    vol.box(bx0, gV + 1, bz, bx0, gV + 9, bz, pal.ironTrim, MAT_METAL);
    vol.box(bx1, gV + 1, bz, bx1, gV + 9, bz, pal.ironTrim, MAT_METAL);
    vol.box(bx0, gV + 4, bz, bx1, gV + 9, bz, pal.timberFrame, MAT_MATTE);
    for (let px = bx0 + 1; px <= bx1 - 1; px += 2) {
      vol.box(px, gV + 5, bz + 1, px, gV + 7, bz + 1, 0xebe3d0, MAT_MATTE);
      vol.set(px, gV + 8, bz + 1, 0x9e3b33, MAT_MATTE);
    }
  }
}

/**
 * 2) GrandDomedAuctionHouse3D — 皇家八角穹顶大拍卖行
 */
export class GrandDomedAuctionHouse3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'grand_domed_auction_house',
      nameZh: '皇家八角穹顶大拍卖行',
      nameEn: 'Grand Octagonal-Domed Royal Auction House',
      buildingRole: 'auction',
      roleCategory: 'auction',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.CAPITAL_OR_MAJOR_CITADEL_ONLY,
      widthM: 15.5,
      depthM: 15.0,
      heightM: 12.5,
      massingTopology: 'colonnaded_portico_and_octagonal_ribbed_dome',
      serviceCounterLocalOffset: { x: 0.0, y: 0.0, z: 6.2 },
      services: [
        'live_paddle_bid_rare_lot',
        'consign_rare_treasure_lot',
        'inspect_polity_exclusive_catalog',
      ],
      standardWares: [
        { id: 'auction_bidder_ivory_paddle', nameZh: '竞拍席鎏金号牌证', priceGold: 50 },
        { id: 'antique_estate_appraisal_scroll', nameZh: '孤品遗物官鉴证书', priceGold: 65 },
      ],
      signatureFeaturesZh: '四柱石砌门廊、鎏金天平拍卖槌门徽、八角采光肋拱大穹顶、室内阶梯红绒竞拍席与中央珍品展台',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sy, sz, cx, cz } = ctx;
    const pal = polityStyle.palette;
    const x0 = 5, x1 = sx - 6, z0 = 5, z1 = sz - 11;

    stampDeepAntiFloatingPlinth(vol, x0, z0, x1, z1 + 5, gV, pal, true, cx);

    // Grand Hall Drum + Side Treasury Annex Wings
    stampCompoundWingShell(vol, x0, z0, x1, z1, gV + 1, gV + 16, pal, {
      doorCenterX: cx,
      doorHalfW: 3,
      cultureMotif: polityStyle.cultureMotif,
    });

    // Interior Tiered Velvet Bidding Benches (室内阶梯红绒竞拍席, muted crimson-velvet 0x7a3438) & Central Relic Podium
    for (let row = 0; row < 3; row++) {
      const rz = z1 - 5 - row * 4;
      if (rz > z0 + 6) {
        vol.box(x0 + 4, gV + 1 + row, rz, cx - 4, gV + 2 + row, rz + 1, 0x7a3438, MAT_MATTE);
        vol.box(cx + 4, gV + 1 + row, rz, x1 - 4, gV + 2 + row, rz + 1, 0x7a3438, MAT_MATTE);
      }
    }
    // Central illuminated treasure & couture display podium (中央珍品展台)
    vol.box(cx - 3, gV + 1, z0 + 5, cx + 3, gV + 4, z0 + 9, pal.timberFrame, MAT_MATTE);
    vol.box(cx - 2, gV + 4, z0 + 6, cx + 2, gV + 4, z0 + 8, pal.metalTrim, MAT_METAL);
    vol.box(cx, gV + 5, z0 + 7, cx, gV + 7, z0 + 7, 0xfef08a, MAT_EMISSIVE);

    // Front 4-Column Stone Portico + Entablature + Pediment + Gilded Balance-Scale & Gavel Crest (鎏金天平拍卖槌门徽)
    const pz = z1 + 4;
    for (const colX of [x0 + 3, cx - 5, cx + 5, x1 - 3]) {
      vol.box(colX, gV + 1, pz, colX + 1, gV + 14, pz + 1, pal.wallPrimary, MAT_MATTE);
    }
    vol.box(x0 + 2, gV + 14, z1, x1 - 2, gV + 15, pz + 1, pal.wallSecondary, MAT_MATTE);
    stampGableRoofWithCulturalEaves(vol, x0 + 2, z1, x1 - 2, pz + 1, gV + 15, 6, 'z', pal, {
      cultureMotif: polityStyle.cultureMotif,
    });
    // Gilded Balance Scale & Auction Gavel Relief on Pediment Front
    vol.box(cx - 3, gV + 17, pz + 1, cx + 3, gV + 17, pz + 1, pal.metalTrim, MAT_METAL);
    vol.box(cx, gV + 16, pz + 1, cx, gV + 19, pz + 1, pal.metalTrim, MAT_METAL);
    vol.set(cx - 3, gV + 16, pz + 1, pal.lanternGlow, MAT_EMISSIVE);
    vol.set(cx + 3, gV + 16, pz + 1, pal.lanternGlow, MAT_EMISSIVE);

    // Flat Balustrade Roof Terrace around Octagonal Ribbed Dome (100% 6-connected overlapping rings)
    vol.box(x0, gV + 17, z0, x1, gV + 17, z1, pal.roofMain, MAT_MATTE);
    const domeCY = cz - 2;
    const baseR = Math.min(cx - x0 - 3, 15);
    let lastDomeY = gV + 18;
    for (let dy = 0; dy <= 15 && gV + 18 + dy < sy - 4; dy++) {
      const t = dy / 15;
      const rOct = Math.max(2.2, baseR * Math.cos(t * Math.PI * 0.44));
      lastDomeY = gV + 18 + dy;
      for (let vz = Math.max(z0, Math.floor(domeCY - rOct - 1)); vz <= Math.min(z1, Math.ceil(domeCY + rOct + 1)); vz++) {
        for (let vx = Math.max(x0, Math.floor(cx - rOct - 1)); vx <= Math.min(x1, Math.ceil(cx + rOct + 1)); vx++) {
          const dx = Math.abs(vx - cx);
          const dz = Math.abs(vz - domeCY);
          const octDist = Math.max(dx, dz, (dx + dz) * 0.7071);
          if (octDist <= rOct && octDist >= rOct - 2.15) {
            const isRib = dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1;
            const isClerestory = dy >= 2 && dy <= 4 && !isRib;
            if (isClerestory) {
              vol.box(vx, gV + 17 + dy, vz, vx, gV + 18 + dy, vz, pal.windowGlow, MAT_EMISSIVE);
            } else {
              vol.box(
                vx,
                gV + 17 + dy,
                vz,
                vx,
                gV + 18 + dy,
                vz,
                isRib ? pal.metalTrim : pal.roofMain,
                isRib ? MAT_METAL : MAT_MATTE
              );
            }
          }
        }
      }
    }
    // Solid crown ring + Lantern Cupola Finial atop Octagonal Dome
    vol.box(cx - 3, lastDomeY - 2, domeCY - 3, cx + 3, lastDomeY, domeCY + 3, pal.roofMain, MAT_MATTE);
    vol.box(cx - 1, lastDomeY + 1, domeCY - 1, cx + 1, Math.min(sy - 3, lastDomeY + 2), domeCY + 1, pal.lanternGlow, MAT_EMISSIVE);
    vol.set(cx, Math.min(sy - 2, lastDomeY + 3), domeCY, pal.metalTrim, MAT_METAL);
  }
}

/**
 * 3) SilkAndBrocadeFashionBoutique3D — 锦绣绸缎成衣庄与染布坊
 */
export class SilkAndBrocadeFashionBoutique3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'silk_brocade_fashion_boutique',
      nameZh: '锦绣绸缎成衣庄与染布坊',
      nameEn: 'Silk & Brocade Couture Boutique and Dye-Works',
      buildingRole: 'fashion',
      roleCategory: 'fashion',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.CAPITAL_OR_MAJOR_CITADEL_ONLY,
      widthM: 13.5,
      depthM: 13.0,
      heightM: 9.8,
      massingTopology: 'cantilevered_upper_gallery_with_rear_dye_courtyard',
      serviceCounterLocalOffset: { x: -1.4, y: 0.0, z: 5.2 },
      services: [
        'purchase_couture_attire',
        'custom_garment_36_dye_fitting',
      ],
      standardWares: [
        { id: 'silk_traveler_cloak_dyed', nameZh: '精纺绸缎披风', priceGold: 95 },
        { id: 'tailor_36_color_dye_kit', nameZh: '三十六色织物固色染匣', priceGold: 46 },
      ],
      signatureFeaturesZh: '二层雕花挑楼、宽幅玻璃橱窗内三维微体素礼服假人模特、后院彩色晾晒染布横杆与青石染缸',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz, cx } = ctx;
    const pal = polityStyle.palette;
    const x0 = 5, x1 = sx - 8, z0 = 15, z1 = sz - 6;

    // Full compound plinth covering front boutique & rear open-air dye-works courtyard (z = 4..15)
    stampDeepAntiFloatingPlinth(vol, 4, 4, sx - 5, z1, gV, pal, true, cx - 1);

    // 1st Floor Couture Showroom with Large Recessed Display Showcases (玻璃橱窗)
    stampCompoundWingShell(vol, x0, z0, x1, z1, gV + 1, gV + 12, pal, {
      doorCenterX: cx - 1,
      doorHalfW: 2,
      noFrontWindows: true,
      cultureMotif: polityStyle.cultureMotif,
    });

    // Two Wide Front Showcase Bay Windows with Polychrome 3D Formal-Wear Wooden Mannequins (彩色礼服木人模特)!
    for (const [winCX, gownHex, trimHex] of [[x0 + 5, 0x9e4b56, 0xe8d5a7], [x1 - 5, 0x4b7a78, 0xd9b86c]]) {
      if (Math.abs(winCX - (cx - 1)) <= 4) continue;
      vol.carve(winCX - 3, gV + 2, z1, winCX + 3, gV + 10, z1);
      vol.box(winCX - 3, gV + 1, z1 - 2, winCX + 3, gV + 1, z1 + 1, pal.timberFrame, MAT_MATTE);
      vol.box(winCX - 3, gV + 10, z1, winCX + 3, gV + 10, z1 + 1, pal.timberLight, MAT_MATTE);
      // Turned wooden mannequin pedestal stand
      vol.box(winCX, gV + 1, z1 - 1, winCX, gV + 2, z1 - 1, pal.timberLight, MAT_MATTE);
      // Layered flared brocade formal gown skirt & petticoat hem
      vol.box(winCX - 1, gV + 3, z1 - 1, winCX + 1, gV + 3, z1, trimHex, MAT_MATTE);
      vol.box(winCX - 1, gV + 4, z1 - 1, winCX + 1, gV + 5, z1 - 1, gownHex, MAT_MATTE);
      // Gilded waist sash + tailored doublet bodice + puffed shoulders + carved wooden neck/head finial
      vol.set(winCX, gV + 6, z1 - 1, pal.metalTrim, MAT_METAL);
      vol.box(winCX - 1, gV + 7, z1 - 1, winCX + 1, gV + 7, z1 - 1, mixHex(gownHex, 0xf5ebd6, 0.28), MAT_MATTE);
      vol.set(winCX, gV + 8, z1 - 1, pal.timberLight, MAT_MATTE);
      vol.set(winCX, gV + 9, z1, pal.windowGlow, MAT_EMISSIVE);
    }
    // Gilded Tailor-Shears & Silk-Bolt 3D Signboard above Boutique Entrance
    const bDoorX = cx - 1;
    if (z1 + 2 < sz) {
      vol.box(bDoorX - 2, gV + 11, z1, bDoorX + 2, gV + 11, z1 + 1, pal.ironTrim, MAT_METAL);
      vol.box(bDoorX - 2, gV + 10, z1 + 1, bDoorX + 2, gV + 10, z1 + 1, pal.metalTrim, MAT_METAL);
      vol.set(bDoorX - 1, gV + 9, z1 + 1, 0x9e4b56, MAT_MATTE);
      vol.set(bDoorX + 1, gV + 9, z1 + 1, 0x4b7a78, MAT_MATTE);
    }

    // 2nd Floor Carved Cantilevered Upper Gallery (二层雕花挑楼 overhanging +Z and +X)
    const ux0 = x0 - 1, ux1 = x1 + 2, uz0 = z0 - 1, uz1 = z1 + 2;
    vol.box(ux0, gV + 13, uz0, ux1, gV + 13, uz1, pal.timberFrame, MAT_MATTE);
    stampCompoundWingShell(vol, ux0, uz0, ux1, uz1, gV + 14, gV + 23, pal, {
      hasFrontDoor: false,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampGableRoofWithCulturalEaves(vol, ux0 - 1, uz0 - 1, ux1 + 1, uz1 + 1, gV + 24, 9, 'x', pal, {
      sweptEaves: true,
      useAccentRoof: true,
      cultureMotif: polityStyle.cultureMotif,
    });

    // Rear Open-Air Dyeing Courtyard (后院石染缸与彩色染布晾晒横杆, z = 5..14)
    for (const [vxVat, dyeCol] of [[8, 0x8f3f49], [15, 0x3f6e82], [22, 0xc7923e]]) {
      if (vxVat + 3 < sx - 5) {
        vol.box(vxVat, gV + 1, 6, vxVat + 3, gV + 3, 9, pal.plinthStoneA, MAT_MATTE);
        vol.box(vxVat + 1, gV + 3, 7, vxVat + 2, gV + 3, 8, dyeCol, MAT_MATTE);
      }
    }
    // Overhead drying poles with hanging colorful dyed silk fabric sheets
    vol.box(7, gV + 1, 11, 7, gV + 11, 11, pal.timberFrame, MAT_MATTE);
    vol.box(sx - 9, gV + 1, 11, sx - 9, gV + 11, 11, pal.timberFrame, MAT_MATTE);
    vol.box(7, gV + 11, 11, sx - 9, gV + 11, 11, pal.timberLight, MAT_MATTE);
    const clothColors = [0xa84c58, 0x4d7c8a, 0xd4a34b, 0x568259];
    for (let cIdx = 0; cIdx < 4; cIdx++) {
      const fx = 10 + cIdx * 7;
      if (fx + 3 < sx - 10) {
        vol.box(fx, gV + 5, 11, fx + 3, gV + 10, 11, clothColors[cIdx], MAT_MATTE);
      }
    }
    stampHangingTradeBanner(vol, ux1 + 1, gV + 19, uz1 - 2, pal);
  }
}

/**
 * 4) MasterLuthierInstrumentConservatory3D — 天籁珍奇乐器坊
 */
export class MasterLuthierInstrumentConservatory3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'master_luthier_instrument_conservatory',
      nameZh: '天籁珍奇乐器坊',
      nameEn: 'Master Luthier Musical Instrument Conservatory',
      buildingRole: 'luthier',
      roleCategory: 'luthier',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.CAPITAL_OR_MAJOR_CITADEL_ONLY,
      widthM: 12.5,
      depthM: 12.0,
      heightM: 10.2,
      massingTopology: 'acoustic_rotunda_and_giant_lute_gable',
      serviceCounterLocalOffset: { x: 0.5, y: 0.0, z: 4.8 },
      services: [
        'purchase_12_musical_instruments',
        'acquire_rare_ballad_scores',
      ],
      standardWares: [
        { id: 'spruce_concert_lute', nameZh: '云杉共鸣六弦鲁特琴', priceGold: 115 },
        { id: 'silver_reed_flute', nameZh: '银键枫木长笛', priceGold: 68 },
        { id: 'bardic_travel_lyre', nameZh: '行吟诗人七弦竖琴', priceGold: 92 },
      ],
      signatureFeaturesZh: '门楣悬挂巨型微体素鲁特琴木雕招牌、半圆声学琴厅偏厦、暖光琴室陈列竖琴提琴与黄铜曲谱架',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz, cx, cz } = ctx;
    const pal = polityStyle.palette;
    const x0 = 5, x1 = sx - 12, z0 = 6, z1 = sz - 7;

    stampDeepAntiFloatingPlinth(vol, x0, z0, sx - 5, z1 + 2, gV, pal, true, Math.round((x0 + x1) * 0.5));

    const doorX = Math.round((x0 + x1) * 0.5);
    stampCompoundWingShell(vol, x0, z0, x1, z1, gV + 1, gV + 15, pal, {
      doorCenterX: doorX,
      doorHalfW: 3,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampGableRoofWithCulturalEaves(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 16, 10, 'z', pal, {
      sweptEaves: true,
      cultureMotif: polityStyle.cultureMotif,
    });

    // Asymmetric Semicircular Acoustic Chamber Side-Rotunda (+X wing)
    const rxC = x1 + 2, rzC = cz, rRot = 7;
    for (let vy = gV + 1; vy <= gV + 13; vy++) {
      for (let vz = rzC - rRot; vz <= rzC + rRot; vz++) {
        for (let vx = x1; vx <= Math.min(sx - 5, rxC + rRot); vx++) {
          const d = Math.hypot(vx - rxC, vz - rzC);
          if (d <= rRot && d >= rRot - 1.4) {
            const isWin = vy >= gV + 5 && vy <= gV + 9 && ((vx + vz) % 4 === 0);
            vol.set(vx, vy, vz, isWin ? pal.windowGlow : pal.wallSecondary, isWin ? MAT_EMISSIVE : MAT_MATTE);
          }
        }
      }
    }
    for (let s = 0; s < 6; s++) {
      const rCap = Math.max(1.2, (rRot + 0.8) * (1 - s / 6));
      for (let vz = Math.floor(rzC - rCap); vz <= Math.ceil(rzC + rCap); vz++) {
        for (let vx = x1; vx <= Math.min(sx - 4, Math.ceil(rxC + rCap)); vx++) {
          if (Math.hypot(vx - rxC, vz - rzC) <= rCap) {
            vol.set(vx, gV + 14 + s, vz, pal.accentRoof, MAT_MATTE);
          }
        }
      }
    }

    // Interior Warm Showroom: Standing Golden Harp, Cello/Viol & Sheet-Music Stand (陈列竖琴提琴与曲谱架)
    vol.box(x0 + 3, gV + 1, z1 - 5, x0 + 3, gV + 8, z1 - 5, pal.metalTrim, MAT_METAL);
    vol.box(x0 + 3, gV + 2, z1 - 5, x0 + 6, gV + 2, z1 - 5, pal.metalTrim, MAT_METAL);
    vol.line(x0 + 3, gV + 8, z1 - 5, x0 + 6, gV + 4, z1 - 5, 0.7, pal.metalTrim, MAT_METAL);
    vol.box(x0 + 4, gV + 3, z1 - 5, x0 + 5, gV + 6, z1 - 5, 0xfef08a, MAT_EMISSIVE); // Glowing harp strings
    // Brass sheet-music stand + open parchment score
    vol.box(doorX + 4, gV + 1, z1 - 4, doorX + 4, gV + 4, z1 - 4, pal.metalTrim, MAT_METAL);
    vol.box(doorX + 3, gV + 5, z1 - 4, doorX + 5, gV + 5, z1 - 4, 0xf5ebd6, MAT_MATTE);

    // High-Relief 3D Micro-Voxel Carved Lute Emblem on Front Gable Lintel (门楣立体鲁特琴浮雕)!
    const szSign = z1 + 2;
    if (szSign < sz - 1) {
      // Backing heraldic hardwood cartouche anchored directly to front gable lintel (z1..z1+1)
      vol.box(doorX - 3, gV + 12, z1, doorX + 3, gV + 19, z1 + 1, pal.timberFrame, MAT_MATTE);
      vol.box(doorX - 1, gV + 20, z1, doorX + 1, gV + 20, szSign, pal.ironTrim, MAT_METAL);
      // Vaulted pear-shaped spruce & mahogany lute soundbox in 3D high relief at szSign
      for (let dy = -3; dy <= 2; dy++) {
        const hw = dy <= -1 ? 2 : dy <= 1 ? 2 : 1;
        const bodyCol = (dy & 1) === 0 ? 0xa36a3c : 0x85532b;
        vol.box(doorX - hw, gV + 15 + dy, z1 + 1, doorX + hw, gV + 15 + dy, szSign, bodyCol, MAT_MATTE);
      }
      // Ebony tailpiece bridge, gilded soundhole rosette, fretted neck & angled tuning pegbox
      vol.box(doorX - 1, gV + 13, szSign, doorX + 1, gV + 13, szSign, pal.timberFrame, MAT_MATTE);
      vol.set(doorX, gV + 15, szSign, pal.metalTrim, MAT_METAL);
      vol.box(doorX, gV + 18, z1 + 1, doorX, gV + 23, szSign, pal.timberFrame, MAT_MATTE);
      vol.box(doorX, gV + 16, szSign, doorX, gV + 21, szSign, pal.metalTrim, MAT_METAL); // Golden lute strings
      vol.box(doorX - 1, gV + 23, z1 + 1, doorX + 1, gV + 23, szSign, pal.metalTrim, MAT_METAL);
    }
    void cx;
  }
}

/**
 * 5) GrandThreeStoryBanquetRestaurant3D — 三层飞檐迎宾大酒楼餐馆
 */
export class GrandThreeStoryBanquetRestaurant3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'grand_three_story_banquet_restaurant',
      nameZh: '三层飞檐迎宾大酒楼',
      nameEn: 'Grand Three-Story Tiered-Eave Banquet Restaurant',
      buildingRole: 'banquet',
      roleCategory: 'banquet',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.CAPITAL_OR_MAJOR_CITADEL_ONLY,
      widthM: 15.0,
      depthM: 14.0,
      heightM: 13.0,
      massingTopology: 'three_story_stepped_swept_eaves_with_balcony_galleries',
      serviceCounterLocalOffset: { x: 0.0, y: 0.0, z: 5.8 },
      services: [
        'order_polity_signature_banquet',
        'listen_bard_chronicle_performance',
        'host_companion_feast',
      ],
      standardWares: [
        { id: 'eight_treasure_roast_goose_platter', nameZh: '八珍脆皮烧鹅大拼盘', priceGold: 42 },
        { id: 'aged_amber_cellar_wine_flagon', nameZh: '地窖十年陈酿琥珀酒壶', priceGold: 26 },
      ],
      signatureFeaturesZh: '三层飞檐挑廊与暖光灯笼串、二楼凭栏雅座、一楼多张摆放三维器皿酒菜的实木八仙桌与角落吟游诗人驻唱小舞台',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz, cx } = ctx;
    const pal = polityStyle.palette;
    const x0 = 5, x1 = sx - 6, z0 = 6, z1 = sz - 7;

    stampDeepAntiFloatingPlinth(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 3, gV, pal, true, cx);

    // 1st Floor Wide Banquet Hall + 3D Square/Long Dining Tables with Dishes & Corner Bard Stage!
    stampCompoundWingShell(vol, x0, z0, x1, z1, gV + 1, gV + 11, pal, {
      doorCenterX: cx,
      doorHalfW: 4,
      cultureMotif: polityStyle.cultureMotif,
    });
    // Multiple 1st-floor solid wood banquet tables (八仙桌) topped with 3D plates, roast platters & wine flagons
    for (const [tx, tz] of [[x0 + 6, z0 + 7], [x1 - 7, z0 + 7], [x0 + 6, z1 - 6]]) {
      vol.box(tx - 2, gV + 1, tz - 2, tx + 2, gV + 3, tz + 2, pal.timberLight, MAT_MATTE);
      vol.set(tx, gV + 4, tz, 0xc9643b, MAT_MATTE);       // Roast meat platter
      vol.set(tx - 1, gV + 4, tz + 1, 0xebe5d8, MAT_MATTE); // Porcelain dish
      vol.set(tx + 1, gV + 4, tz - 1, pal.metalTrim, MAT_METAL); // Wine flagon
    }
    // Corner Raised Wooden Bard Stage (角落吟游诗人驻唱小舞台) at (+X, +Z-interior)
    vol.box(x1 - 9, gV + 1, z1 - 8, x1 - 2, gV + 2, z1 - 2, pal.timberFrame, MAT_MATTE);
    vol.box(x1 - 5, gV + 3, z1 - 5, x1 - 4, gV + 5, z1 - 5, pal.metalTrim, MAT_METAL);
    vol.set(x1 - 3, gV + 3, z1 - 3, pal.lanternGlow, MAT_EMISSIVE);

    // 1st-Floor Sweeping Eave Skirt + Cantilevered Gallery Warm Lantern Row (暖光挑廊灯笼)
    stampGableRoofWithCulturalEaves(vol, x0 - 2, z0 - 2, x1 + 2, z1 + 2, gV + 12, 3, 'x', pal, {
      sweptEaves: true,
      cultureMotif: polityStyle.cultureMotif,
    });
    // Gilded entrance welcome plaque above main banquet portal
    vol.box(cx - 4, gV + 10, z1 + 1, cx + 4, gV + 11, z1 + 1, pal.timberFrame, MAT_MATTE);
    vol.box(cx - 3, gV + 10, z1 + 1, cx + 3, gV + 10, z1 + 1, pal.metalTrim, MAT_METAL);
    for (let lx = x0 + 1; lx <= x1 - 1; lx += 5) {
      if (z1 + 2 < sz) {
        vol.set(lx, gV + 11, z1 + 2, pal.ironTrim, MAT_METAL);
        vol.box(lx, gV + 9, z1 + 2, lx, gV + 10, z1 + 2, pal.lanternGlow, MAT_EMISSIVE);
        vol.set(lx, gV + 8, z1 + 2, pal.metalTrim, MAT_METAL);
      }
    }

    // Full 2nd-Floor Structural Gallery Deck Slab + Recessed Hall + Balustrade Dining Balcony (二楼凭栏雅座)
    const x2A = x0 + 2, x2B = x1 - 2, z2A = z0 + 2, z2B = z1 - 3;
    vol.box(x0, gV + 13, z0, x1, gV + 14, z1, pal.timberFrame, MAT_MATTE);
    for (let vx = x0; vx <= x1; vx++) {
      vol.set(vx, gV + 15, z1, pal.timberFrame, MAT_MATTE);
      if ((vx & 1) === 0) vol.set(vx, gV + 16, z1, pal.timberLight, MAT_MATTE);
    }
    stampCompoundWingShell(vol, x2A, z2A, x2B, z2B, gV + 14, gV + 23, pal, {
      doorCenterX: cx,
      doorHalfW: 2,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampGableRoofWithCulturalEaves(vol, x2A - 2, z2A - 2, x2B + 2, z2B + 3, gV + 24, 3, 'x', pal, {
      sweptEaves: true,
      useAccentRoof: true,
      cultureMotif: polityStyle.cultureMotif,
    });
    for (let lx = x2A + 1; lx <= x2B - 1; lx += 6) {
      if (z2B + 3 < sz) {
        vol.set(lx, gV + 23, z2B + 3, pal.ironTrim, MAT_METAL);
        vol.box(lx, gV + 21, z2B + 3, lx, gV + 22, z2B + 3, pal.lanternGlow, MAT_EMISSIVE);
      }
    }

    // Full 3rd-Floor Structural Deck Slab + Belvedere Banquet Pavilion + Crown Swept Hip-Gable Roof + Kitchen Chimney
    const x3A = x2A + 3, x3B = x2B - 3, z3A = z2A + 2, z3B = z2B - 1;
    vol.box(x2A, gV + 25, z2A, x2B, gV + 25, z2B, pal.timberFrame, MAT_MATTE);
    stampCompoundWingShell(vol, x3A, z3A, x3B, z3B, gV + 26, gV + 33, pal, {
      hasFrontDoor: false,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampGableRoofWithCulturalEaves(vol, x3A - 2, z3A - 2, x3B + 2, z3B + 2, gV + 34, 8, 'x', pal, {
      sweptEaves: true,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampCrookedStoneChimney(vol, x0 + 2, z0 + 2, gV + 14, gV + 39, pal);
  }
}

/* ============================================================================
 * 6. TIER 2 — Medium Market Town & Above Guilds & Specialty Shops (6 Classes)
 * ========================================================================== */

/**
 * 6) WeaponAndArmoryGuildShop3D — 百兵铁匠甲胄行
 */
export class WeaponAndArmoryGuildShop3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'weapon_and_armory_guild_shop',
      nameZh: '百兵铁匠甲胄行',
      nameEn: 'Hundred-Arms Blacksmith & Armory Guildhall',
      buildingRole: 'armory',
      roleCategory: 'armory',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.MEDIUM_MARKET_TOWN_AND_ABOVE,
      widthM: 13.5,
      depthM: 11.5,
      heightM: 8.8,
      massingTopology: 'armory_hall_with_side_blast_furnace_courtyard',
      serviceCounterLocalOffset: { x: -1.8, y: 0.0, z: 4.6 },
      services: [
        'purchase_polity_weapons_armor',
        'temper_and_repair_equipment',
      ],
      standardWares: [
        { id: 'tempered_steel_longsword', nameZh: '百炼精钢长剑', priceGold: 120 },
        { id: 'riveted_brigandine_hauberk', nameZh: '铆铁布面锁子甲', priceGold: 145 },
      ],
      signatureFeaturesZh: '前店悬挂立体剑盾铁招牌、武器陈列架、侧院敞篷红光高炉与双角黑铁砧淬火槽',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz } = ctx;
    const pal = polityStyle.palette;
    const x0 = 4, x1 = sx - 18, z0 = 6, z1 = sz - 7;

    stampDeepAntiFloatingPlinth(vol, x0, z0, sx - 5, z1 + 2, gV, pal, true, Math.round((x0 + x1) * 0.5));

    const doorX = Math.round((x0 + x1) * 0.5);
    stampCompoundWingShell(vol, x0, z0, x1, z1, gV + 1, gV + 13, pal, {
      doorCenterX: doorX,
      doorHalfW: 2,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampGableRoofWithCulturalEaves(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 14, 9, 'x', pal, {
      cultureMotif: polityStyle.cultureMotif,
    });

    // Hanging 3D Crossed-Sword & Heraldic Shield Signboard anchored to Front Shopfront
    if (z1 + 2 < sz) {
      vol.box(doorX - 2, gV + 11, z1, doorX + 2, gV + 15, z1 + 1, pal.metalTrim, MAT_METAL);
      vol.box(doorX, gV + 9, z1 + 1, doorX, gV + 16, z1 + 2, pal.ironTrim, MAT_METAL);
      vol.box(doorX - 2, gV + 13, z1 + 2, doorX + 2, gV + 13, z1 + 2, pal.ironTrim, MAT_METAL);
    }

    // Crimson-Lit Open Forge Shed with Sloped Canopy, Blast Hearth & Double-Horned Anvil (红光铁砧炉棚)
    const fx0 = x1 + 1, fx1 = sx - 5;
    for (let vx = fx0; vx <= fx1; vx++) {
      const slopeY = Math.max(gV + 10, gV + 13 - Math.floor((vx - fx0) * 0.25));
      vol.box(vx, slopeY - 1, z0 + 1, vx, slopeY, z1 - 1, ((vx & 1) === 0) ? pal.roofMain : pal.roofAlt, MAT_MATTE);
    }
    vol.box(fx1, gV + 1, z0 + 2, fx1, gV + 10, z0 + 2, pal.timberFrame, MAT_MATTE);
    vol.box(fx1, gV + 1, z1 - 2, fx1, gV + 10, z1 - 2, pal.timberFrame, MAT_MATTE);
    // Blazing crimson blast furnace + glowing coal bed + tall stone chimney
    vol.box(fx0 + 2, gV + 1, z0 + 2, fx0 + 8, gV + 14, z0 + 8, pal.plinthStoneB, MAT_MATTE);
    vol.box(fx0 + 3, gV + 2, z0 + 5, fx0 + 7, gV + 6, z0 + 8, 0xff4d1a, MAT_EMISSIVE);
    vol.box(fx0 + 4, gV + 2, z0 + 8, fx0 + 6, gV + 3, z0 + 9, 0xff7b29, MAT_EMISSIVE);
    stampCrookedStoneChimney(vol, fx0 + 4, z0 + 4, gV + 14, gV + 26, pal);
    // Double-horned black-iron anvil on oak stump + glowing red-hot steel blade billet + stone quench trough
    const ax = fx0 + 6, az = z1 - 6;
    vol.box(ax - 1, gV + 1, az, ax + 1, gV + 2, az + 1, pal.timberFrame, MAT_MATTE);
    vol.box(ax - 2, gV + 3, az, ax + 2, gV + 4, az + 1, pal.ironTrim, MAT_METAL);
    vol.set(ax - 3, gV + 4, az, pal.ironTrim, MAT_METAL);
    vol.set(ax + 3, gV + 4, az, pal.ironTrim, MAT_METAL);
    vol.box(ax - 1, gV + 5, az, ax + 1, gV + 5, az, 0xff591f, MAT_EMISSIVE); // Red-hot blade billet on anvil
    vol.box(ax + 4, gV + 1, az - 1, Math.min(fx1 - 1, ax + 6), gV + 3, az + 2, pal.plinthStoneA, MAT_MATTE);
  }
}

/**
 * 7) TimberStoneBuildingMaterialYard3D — 木石砖瓦建材行
 */
export class TimberStoneBuildingMaterialYard3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'timber_stone_building_material_yard',
      nameZh: '木石砖瓦建材行',
      nameEn: 'Timber, Ashlar Stone & Roof-Tile Building Material Yard',
      buildingRole: 'materials',
      roleCategory: 'materials',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.MEDIUM_MARKET_TOWN_AND_ABOVE,
      widthM: 14.5,
      depthM: 13.0,
      heightM: 8.2,
      massingTopology: 'l_shaped_sawmill_shed_and_open_material_yard',
      serviceCounterLocalOffset: { x: -2.6, y: 0.0, z: 5.0 },
      services: [
        'buy_premises_renovation_lumber_stone',
        'buy_furniture_craft_timber',
        'buy_shipwright_oak_and_tar',
      ],
      standardWares: [
        { id: 'seasoned_oak_plank_bundle', nameZh: '风干橡木板材捆', priceGold: 28 },
        { id: 'cut_ashlar_granite_pallet', nameZh: '切角花岗条石托盘', priceGold: 34 },
        { id: 'kiln_slate_roof_tile_crate', nameZh: '窑烧青灰屋瓦箱', priceGold: 26 },
        { id: 'hemp_cordage_and_pitch_cask', nameZh: '大麻缆绳与防水沥青桶', priceGold: 30 },
      ],
      signatureFeaturesZh: 'L型木作计件工棚、露天码放整齐的原木垛、切角条石堆、古陶青瓦垛与修船麻绳沥青桶',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz } = ctx;
    const pal = polityStyle.palette;

    stampDeepAntiFloatingPlinth(vol, 4, 4, sx - 5, sz - 5, gV, pal, true, 14);

    // L-Shaped Office & Covered Sawmill Shed (West Wing + North Canopy)
    stampCompoundWingShell(vol, 5, 6, 21, sz - 8, gV + 1, gV + 11, pal, {
      doorCenterX: 13,
      doorHalfW: 2,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampGableRoofWithCulturalEaves(vol, 4, 5, 22, sz - 7, gV + 12, 7, 'z', pal, {
      cultureMotif: polityStyle.cultureMotif,
    });
    // North open-front storage canopy of the L-wing
    vol.box(22, gV + 10, 6, sx - 6, gV + 11, 17, pal.roofMain, MAT_MATTE);
    for (const px of [26, 36, sx - 7]) {
      if (px < sx - 5) vol.box(px, gV + 1, 16, px + 1, gV + 9, 17, pal.timberFrame, MAT_MATTE);
    }

    // Open-Air Yard Prop 1: Neatly Stacked Peeled Timber Log Piles (原木垛)
    for (let layer = 0; layer < 3; layer++) {
      for (let k = 0; k < 4 - layer; k++) {
        const lx = 25 + layer + k * 3;
        if (lx + 1 < sx - 6) {
          vol.box(lx, gV + 1 + layer * 2, 8, lx + 1, gV + 2 + layer * 2, 15, 0x7d5838, MAT_MATTE);
        }
      }
    }
    // Prop 2: Dressed Ashlar Cut-Stone Block Stack (切角条石堆)
    vol.box(25, gV + 1, 21, 33, gV + 5, 28, pal.plinthQuoin, MAT_MATTE);
    vol.box(26, gV + 6, 22, 31, gV + 8, 26, pal.wallPrimary, MAT_MATTE);

    // Prop 3: Stacked Terracotta & Slate Roof-Tile Pallets (古陶屋瓦垛)
    if (sx - 16 > 34) {
      vol.box(36, gV + 1, 21, Math.min(sx - 7, 44), gV + 4, 27, pal.accentRoof, MAT_MATTE);
      vol.box(36, gV + 5, 22, Math.min(sx - 7, 43), gV + 6, 26, pal.roofMain, MAT_MATTE);
    }

    // Prop 4: Hemp Rope Coils & Weathered Pitch/Tar Barrels (麻绳与修船沥青桶) near front yard entrance
    vol.box(25, gV + 1, sz - 12, 27, gV + 4, sz - 10, 0x42464f, MAT_MATTE);
    vol.box(29, gV + 1, sz - 12, 31, gV + 4, sz - 10, 0x42464f, MAT_MATTE);
    vol.box(33, gV + 1, sz - 12, 35, gV + 3, sz - 10, 0xb89b6a, MAT_MATTE);
  }
}

/**
 * 8) BloomingFloristAndHerbGardenShop3D — 芬芳鲜花与花艺染料铺
 */
export class BloomingFloristAndHerbGardenShop3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'blooming_florist_and_herb_garden_shop',
      nameZh: '芬芳鲜花与花艺染料铺',
      nameEn: 'Blooming Florist Conservatory & Natural Dye Botanical Shop',
      buildingRole: 'florist',
      roleCategory: 'florist',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.MEDIUM_MARKET_TOWN_AND_ABOVE,
      widthM: 12.5,
      depthM: 11.5,
      heightM: 8.4,
      massingTopology: 'cottage_with_sloped_glass_sunroom_and_tiered_flower_racks',
      serviceCounterLocalOffset: { x: -1.5, y: 0.0, z: 4.8 },
      services: [
        'buy_bouquet_for_npc_affinity',
        'extract_36_natural_floral_dyes',
      ],
      standardWares: [
        { id: 'crimson_velvet_rose_bouquet', nameZh: '绯绒玫瑰花束', priceGold: 22 },
        { id: 'amethyst_violet_bouquet', nameZh: '紫罗兰香草花束', priceGold: 18 },
        { id: 'golden_marigold_dye_bundle', nameZh: '金盏花天然明黄染材束', priceGold: 20 },
        { id: 'tulip_camellia_gift_basket', nameZh: '郁金香山茶礼盒', priceGold: 28 },
      ],
      signatureFeaturesZh: '斜坡玻璃阳光花房偏厦、门前阶梯木架摆满五彩微体素鲜花桶（玫瑰、紫罗兰、金盏花、山茶、郁金香）与染膏研磨台',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz } = ctx;
    const pal = polityStyle.palette;
    const x0 = 5, x1 = sx - 16, z0 = 6, z1 = sz - 10;

    stampDeepAntiFloatingPlinth(vol, 4, z0 - 1, sx - 5, sz - 5, gV, pal, true, Math.round((x0 + x1) * 0.5));

    const doorX = Math.round((x0 + x1) * 0.5);
    stampCompoundWingShell(vol, x0, z0, x1, z1, gV + 1, gV + 12, pal, {
      doorCenterX: doorX,
      doorHalfW: 2,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampGableRoofWithCulturalEaves(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 13, 8, 'x', pal, {
      useAccentRoof: true,
      cultureMotif: polityStyle.cultureMotif,
    });

    // Asymmetric Sloped Glass-Pane Sunroom Conservatory Side-Wing (斜坡玻璃阳光花房偏厦, +X side)
    const gx0 = x1 + 1, gx1 = sx - 6, gz0 = z0 + 2, gz1 = z1;
    for (let vz = gz0; vz <= gz1; vz++) {
      for (let vx = gx0; vx <= gx1; vx++) {
        const slopeTop = Math.max(gV + 6, gV + 12 - Math.floor((vx - gx0) * 0.55));
        const onOuter = vx === gx1 || vz === gz0 || vz === gz1;
        if (onOuter) {
          for (let vy = gV + 1; vy < slopeTop; vy++) {
            const isFrame = vy <= gV + 2 || (vx + vz) % 3 === 0;
            vol.set(vx, vy, vz, isFrame ? pal.timberLight : 0xbae6fd, isFrame ? MAT_MATTE : MAT_EMISSIVE);
          }
        }
        const isRoofRib = (vz - gz0) % 3 === 0 || vx === gx1;
        vol.set(vx, slopeTop, vz, isRoofRib ? pal.metalTrim : 0xdbeafe, isRoofRib ? MAT_METAL : MAT_EMISSIVE);
      }
    }
    // Lush greenery & blooms inside conservatory
    vol.box(gx0 + 2, gV + 1, gz0 + 3, gx1 - 2, gV + 3, gz1 - 3, 0x4d7c46, MAT_MATTE);

    // 3-Tier Stepped Front Wooden Display Stands Packed with 5-Color Flower Buckets (门前三层五彩花架)!
    const flowerPalette = [0xc44d58, 0x7e61ab, 0xd99b38, 0xd4748c, 0xcfa83c];
    for (let step = 0; step < 3; step++) {
      const rz = z1 + 1 + step;
      const shelfTopY = gV + 1 + (2 - step);
      if (rz >= sz - 2) break;
      // Continuous stepped cedar rack shelf on either side of shop entrance
      if (doorX - 4 >= x0) {
        vol.box(x0, gV + 1, rz, doorX - 4, shelfTopY, rz, pal.timberFrame, MAT_MATTE);
      }
      if (gx1 - 1 >= doorX + 4) {
        vol.box(doorX + 4, gV + 1, rz, gx1 - 1, shelfTopY, rz, pal.timberFrame, MAT_MATTE);
      }
      for (let fx = x0; fx <= gx1 - 2; fx += 3) {
        if (Math.abs(fx - doorX) <= 3) continue;
        // Staved wooden flower tub + leafy foliage crown + multi-petal 5-color blossoms
        vol.box(fx, shelfTopY + 1, rz, fx + 1, shelfTopY + 1, rz, pal.timberLight, MAT_MATTE);
        vol.set(fx, shelfTopY + 2, rz, 0x4f7a49, MAT_MATTE);
        vol.set(fx + 1, shelfTopY + 2, rz, flowerPalette[(fx + step) % flowerPalette.length], MAT_MATTE);
        vol.set(fx, shelfTopY + 3, rz, flowerPalette[(fx + step + 2) % flowerPalette.length], MAT_MATTE);
        vol.set(fx + 1, shelfTopY + 3, rz, flowerPalette[(fx + step + 4) % flowerPalette.length], MAT_MATTE);
      }
    }
    // Floral wreath emblem above florist doorway
    vol.box(doorX - 2, gV + 10, z1 + 1, doorX + 2, gV + 11, z1 + 1, 0x4f7a49, MAT_MATTE);
    vol.set(doorX - 1, gV + 11, z1 + 1, 0xc44d58, MAT_MATTE);
    vol.set(doorX + 1, gV + 10, z1 + 1, 0xd99b38, MAT_MATTE);
  }
}

/**
 * 9) CompanionPetAndFeedEmporium3D — 百兽萌宠与宠粮铺
 */
export class CompanionPetAndFeedEmporium3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'companion_pet_and_feed_emporium',
      nameZh: '百兽萌宠与宠粮铺',
      nameEn: 'Companion Pet Adoption, Kennel & Gourmet Feed Emporium',
      buildingRole: 'pet_shop',
      roleCategory: 'pet_shop',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.MEDIUM_MARKET_TOWN_AND_ABOVE,
      widthM: 13.5,
      depthM: 11.5,
      heightM: 8.2,
      massingTopology: 'pet_cabin_with_fenced_play_paddock_and_aviary_perches',
      serviceCounterLocalOffset: { x: -2.0, y: 0.0, z: 4.6 },
      services: [
        'adopt_town_companion_pet',
        'buy_pet_beds_and_gourmet_feed',
      ],
      standardWares: [
        { id: 'dried_venison_pet_strips', nameZh: '精烘鹿肉宠物零食条', priceGold: 14 },
        { id: 'salmon_cat_otter_kibble_sack', nameZh: '鲜鲑鱼干猫獭口粮袋', priceGold: 16 },
        { id: 'woven_wicker_pet_sleeping_bed', nameZh: '暖绒藤编宠物睡窝', priceGold: 38 },
      ],
      signatureFeaturesZh: '暖木萌宠店堂、原木围栏嬉戏小院、精致斜顶木狗屋、多层猫爬架与鸟架及肉干鱼粮麻袋垛',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz } = ctx;
    const pal = polityStyle.palette;
    const x0 = 5, x1 = sx - 19, z0 = 6, z1 = sz - 7;

    stampDeepAntiFloatingPlinth(vol, 4, 5, sx - 5, z1 + 2, gV, pal, true, Math.round((x0 + x1) * 0.5));

    const doorX = Math.round((x0 + x1) * 0.5);
    stampCompoundWingShell(vol, x0, z0, x1, z1, gV + 1, gV + 12, pal, {
      doorCenterX: doorX,
      doorHalfW: 2,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampGableRoofWithCulturalEaves(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 13, 8, 'z', pal, {
      cultureMotif: polityStyle.cultureMotif,
    });

    // Timber-Fenced Pet Paddock Courtyard (+X side: x1+2 .. sx-6)
    const px0 = x1 + 2, px1 = sx - 6, pz0 = z0 + 1, pz1 = z1;
    vol.box(px0, gV, pz0, px1, gV, pz1, pal.mossAccent, MAT_MATTE);
    for (let fx = px0; fx <= px1; fx++) {
      const hFence = (fx & 1) === 0 ? 3 : 2;
      vol.box(fx, gV + 1, pz0, fx, gV + hFence, pz0, pal.timberLight, MAT_MATTE);
      if (fx > px0 + 3) vol.box(fx, gV + 1, pz1, fx, gV + hFence, pz1, pal.timberLight, MAT_MATTE);
    }
    for (let fz = pz0; fz <= pz1; fz++) {
      vol.box(px1, gV + 1, fz, px1, gV + ((fz & 1) === 0 ? 3 : 2), fz, pal.timberLight, MAT_MATTE);
    }

    // Miniature Pitched-Roof Wooden Doghouse (精致木狗屋, 100% 6-connected eave & ridge) inside paddock
    const kx = px0 + 3, kz = pz0 + 3;
    vol.box(kx, gV + 1, kz, kx + 4, gV + 4, kz + 4, pal.timberLight, MAT_MATTE);
    vol.carve(kx + 2, gV + 1, kz + 4, kx + 2, gV + 3, kz + 4);
    vol.box(kx - 1, gV + 4, kz - 1, kx + 5, gV + 5, kz + 5, pal.accentRoof, MAT_MATTE);
    vol.box(kx + 1, gV + 6, kz - 1, kx + 3, gV + 6, kz + 5, pal.roofRidge, MAT_MATTE);

    // Multi-Tier Cat Climbing Tree & Bird Perch Frame (猫爬架与鸟架)
    const cxTree = Math.min(px1 - 3, px0 + 10), czTree = pz1 - 5;
    vol.box(cxTree, gV + 1, czTree, cxTree, gV + 10, czTree, 0xb89b6a, MAT_MATTE);
    vol.box(cxTree - 1, gV + 4, czTree - 1, cxTree + 1, gV + 4, czTree + 1, pal.timberLight, MAT_MATTE);
    vol.box(cxTree - 1, gV + 8, czTree - 1, cxTree + 1, gV + 8, czTree + 1, pal.timberLight, MAT_MATTE);
    vol.box(cxTree - 2, gV + 10, czTree, cxTree + 2, gV + 10, czTree, pal.timberFrame, MAT_MATTE);

    // Stacked Burlap Sacks of Dried Meat & Fish Pet Feed (肉干鱼粮麻袋) beside shop porch
    vol.box(x0 + 1, gV + 1, z1 + 1, x0 + 4, gV + 3, z1 + 2, 0xc2a678, MAT_MATTE);
  }
}

/**
 * 10) ArtisanFurnitureCarpentryHall3D — 巧匠木器家具行
 */
export class ArtisanFurnitureCarpentryHall3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'artisan_furniture_carpentry_hall',
      nameZh: '巧匠木器家具行',
      nameEn: 'Master Joiner & Artisan Furniture Carpentry Hall',
      buildingRole: 'furniture',
      roleCategory: 'furniture',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.MEDIUM_MARKET_TOWN_AND_ABOVE,
      widthM: 14.0,
      depthM: 12.0,
      heightM: 8.8,
      massingTopology: 'double_gable_showroom_and_carpenter_workbench_veranda',
      serviceCounterLocalOffset: { x: -1.6, y: 0.0, z: 4.8 },
      services: [
        'purchase_42_premises_furnishings',
        'commission_polity_custom_cabinetry',
      ],
      standardWares: [
        { id: 'joiner_oak_shop_counter', nameZh: '榫卯橡木商铺迎客柜台', priceGold: 85 },
        { id: 'tall_scroll_bookshelf', nameZh: '五层雕花藏书博古架', priceGold: 76 },
        { id: 'hearthside_bedstead_and_chest', nameZh: '实木软垫卧榻与衣箱套组', priceGold: 112 },
      ],
      signatureFeaturesZh: '双山墙陈列厅、敞廊微体素床榻/柜台/书架样品展示与带木刨锯末的巧匠木工台',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz, cx } = ctx;
    const pal = polityStyle.palette;
    const x0 = 5, x1 = sx - 16, z0 = 6, z1 = sz - 8;

    stampDeepAntiFloatingPlinth(vol, 4, 5, sx - 5, z1 + 3, gV, pal, true, Math.round((x0 + x1) * 0.5));

    const doorX = Math.round((x0 + x1) * 0.5);
    stampCompoundWingShell(vol, x0, z0, x1, z1, gV + 1, gV + 13, pal, {
      doorCenterX: doorX,
      doorHalfW: 3,
      cultureMotif: polityStyle.cultureMotif,
    });
    stampGableRoofWithCulturalEaves(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 14, 8, 'x', pal, {
      cultureMotif: polityStyle.cultureMotif,
    });

    // Interior Sample Furniture Models: 3D Micro-Voxel Bedstead, Counter & Tall Bookshelf!
    // Sample Bedstead (-X interior)
    vol.box(x0 + 2, gV + 1, z0 + 3, x0 + 7, gV + 2, z0 + 7, pal.timberLight, MAT_MATTE);
    vol.box(x0 + 2, gV + 1, z0 + 3, x0 + 2, gV + 5, z0 + 7, pal.timberFrame, MAT_MATTE);
    vol.box(x0 + 3, gV + 3, z0 + 3, x0 + 6, gV + 3, z0 + 7, 0xd9cbb8, MAT_MATTE);
    // Sample Tall Bookshelf (rear wall)
    vol.box(doorX + 2, gV + 1, z0 + 2, Math.min(x1 - 2, doorX + 7), gV + 9, z0 + 3, pal.timberFrame, MAT_MATTE);

    // Side Covered Carpentry Veranda (+X wing) with Woodworking Planer Bench & Sawdust Shavings (木刨锯末工作台)
    const vx0 = x1 + 1, vx1 = sx - 6;
    vol.box(vx0, gV + 11, z0 + 2, vx1, gV + 12, z1, pal.roofAlt, MAT_MATTE);
    vol.box(vx1, gV + 1, z0 + 3, vx1, gV + 10, z0 + 3, pal.timberFrame, MAT_MATTE);
    vol.box(vx1, gV + 1, z1 - 1, vx1, gV + 10, z1 - 1, pal.timberFrame, MAT_MATTE);
    // Joiner's workbench + iron hand-plane + golden wood-shaving curls on floor
    vol.box(vx0 + 3, gV + 1, z0 + 8, vx1 - 3, gV + 3, z0 + 12, pal.timberLight, MAT_MATTE);
    vol.set(vx0 + 5, gV + 4, z0 + 10, pal.ironTrim, MAT_METAL);
    vol.set(vx0 + 4, gV + 1, z0 + 13, 0xd6b87c, MAT_MATTE);
    vol.set(vx0 + 6, gV + 1, z0 + 14, 0xd6b87c, MAT_MATTE);
    void cx;
  }
}

/**
 * 11) RegionalCoachingPostAndStables3D — 四方官道车马大驿站
 */
export class RegionalCoachingPostAndStables3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'regional_coaching_post_and_stables',
      nameZh: '四方官道车马大驿站',
      nameEn: 'Regional Highway Coaching Inn, Archway & Stables',
      buildingRole: 'coaching',
      roleCategory: 'coaching',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.MEDIUM_MARKET_TOWN_AND_ABOVE,
      widthM: 15.5,
      depthM: 13.0,
      heightM: 9.2,
      massingTopology: 'coaching_archway_office_with_multi_stall_stables_and_stagecoach',
      serviceCounterLocalOffset: { x: -4.2, y: 0.0, z: 5.2 },
      services: [
        'book_intercity_stagecoach_passage',
        'board_mount_and_buy_fodder',
      ],
      standardWares: [
        { id: 'intercity_stagecoach_day_ticket', nameZh: '跨城四轮驿马车班次客票', priceGold: 30 },
        { id: 'sweet_clover_oats_fodder_bag', nameZh: '上等蜜燕麦精制马料袋', priceGold: 16 },
      ],
      signatureFeaturesZh: '宽阔石拱马车穿行门洞、驿丞售票柜台、多格石槽饮水马厩与停靠待发的带顶四轮驿站马车',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sz, cx } = ctx;
    const pal = polityStyle.palette;

    stampDeepAntiFloatingPlinth(vol, 4, 5, sx - 5, sz - 5, gV, pal, true, 12);

    // West Postmaster Ticket Office Wing (x = 5..19)
    stampCompoundWingShell(vol, 5, 7, 19, sz - 8, gV + 1, gV + 13, pal, {
      doorCenterX: 12,
      doorHalfW: 2,
      cultureMotif: polityStyle.cultureMotif,
    });

    // Central Wide Stone-Arched Carriage Pass-Through Gateway (宽阔石拱马车门洞, x = 20..32)
    vol.box(20, gV + 11, 7, 32, gV + 15, sz - 8, pal.wallPrimary, MAT_MATTE);
    vol.box(20, gV + 10, sz - 8, 22, gV + 11, sz - 8, pal.plinthQuoin, MAT_MATTE);
    vol.box(30, gV + 10, sz - 8, 32, gV + 11, sz - 8, pal.plinthQuoin, MAT_MATTE);
    stampGableRoofWithCulturalEaves(vol, 4, 6, 33, sz - 7, gV + 16, 8, 'x', pal, {
      cultureMotif: polityStyle.cultureMotif,
    });

    // East Multi-Stall Horse Stables & Water Troughs (多格饮水马厩, x = 33..sx-6)
    const sx0 = 33, sx1 = sx - 6;
    vol.box(sx0, gV + 10, 7, sx1, gV + 12, sz - 10, pal.roofAlt, MAT_MATTE);
    vol.box(sx0, gV + 1, 7, sx1, gV + 9, 7, pal.timberFrame, MAT_MATTE);
    for (let postX = sx0; postX <= sx1; postX += 7) {
      vol.box(postX, gV + 1, 8, postX, gV + 9, sz - 11, pal.timberLight, MAT_MATTE);
    }
    // Stone drinking water trough & clover hay along front of stalls
    vol.box(sx0 + 2, gV + 1, sz - 10, Math.min(sx1 - 2, sx0 + 10), gV + 3, sz - 8, pal.plinthStoneA, MAT_MATTE);
    vol.box(sx0 + 3, gV + 3, sz - 9, Math.min(sx1 - 3, sx0 + 9), gV + 3, sz - 9, 0x38bdf8, MAT_EMISSIVE);

    // Parked 3D Micro-Voxel Covered 4-Wheel Stagecoach (带顶四轮驿站马车) inside carriage archway/forecourt!
    const wxC = 26, wzC = sz - 13;
    // 4 spoked wheels
    for (const [dxW, dzW] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
      vol.box(wxC + dxW, gV + 1, wzC + dzW - 1, wxC + dxW, gV + 3, wzC + dzW + 1, pal.timberFrame, MAT_MATTE);
      vol.set(wxC + dxW, gV + 2, wzC + dzW, pal.metalTrim, MAT_METAL);
    }
    // Carriage cabin + curved roof + brass coach lantern
    vol.box(wxC - 2, gV + 3, wzC - 4, wxC + 2, gV + 7, wzC + 4, pal.timberLight, MAT_MATTE);
    vol.box(wxC - 3, gV + 8, wzC - 4, wxC + 3, gV + 8, wzC + 4, pal.accentRoof, MAT_MATTE);
    vol.set(wxC + 2, gV + 7, wzC + 4, pal.lanternGlow, MAT_EMISSIVE);
    void cx;
  }
}

/* ============================================================================
 * 7. TIER 3 — Small Rustic Hamlet Exclusive Humble Stall & Well (1 Class)
 * ========================================================================== */

export const RUSTIC_HAMLET_BASIC_STAPLES_ONLY = Object.freeze([
  Object.freeze({ id: 'rustic_coarse_rock_salt', nameZh: '粗粒海盐包', priceGold: 3, isLuxury: false }),
  Object.freeze({ id: 'rustic_black_rye_bread', nameZh: '乡野黑麦粗面包', priceGold: 2, isLuxury: false }),
  Object.freeze({ id: 'rustic_farm_eggs_half_dozen', nameZh: '农家草鸡蛋篮', priceGold: 3, isLuxury: false }),
  Object.freeze({ id: 'rustic_woven_straw_sandals', nameZh: '手编耐磨草鞋', priceGold: 4, isLuxury: false }),
  Object.freeze({ id: 'rustic_twisted_hemp_rope', nameZh: '粗搓麻绳卷', priceGold: 5, isLuxury: false }),
]);

/**
 * 12) RusticVillageBarterStallAndWell3D — 村口破木棚小杂货摊与古石井
 */
export class RusticVillageBarterStallAndWell3D extends SpecializedCivicCommercialBuildingBase {
  constructor() {
    super({
      id: 'rustic_village_barter_stall_and_well',
      nameZh: '村口破木棚小杂货摊与古石井',
      nameEn: 'Rustic Village Patched-Plank Barter Stall, Old Tree & Mossy Stone Well',
      buildingRole: 'rustic_barter_stall',
      roleCategory: 'rustic_barter_stall',
      minSettlementScaleTier: SETTLEMENT_ADMISSION_TIERS.SMALL_RUSTIC_HAMLET_ONLY,
      widthM: 10.5,
      depthM: 9.5,
      heightM: 7.5,
      massingTopology: 'gnarled_tree_lean_to_shanty_stall_and_stone_draw_well',
      serviceCounterLocalOffset: { x: -1.2, y: 0.0, z: 2.8 },
      services: ['barter_rustic_staples_only'],
      standardWares: RUSTIC_HAMLET_BASIC_STAPLES_ONLY,
      allowsLuxuryOrPolityExclusives: false, // Strictly ZERO luxury or royal items in impoverished villages!
      signatureFeaturesZh: '老歪脖子树旁简陋拼补破木棚小摊、古苔石砌辘轳水井与粗盐黑面包鸡蛋草鞋麻绳竹筐（零奢侈品）',
    });
  }

  sculptCompoundVolume(ctx, polityStyle) {
    const { vol, gV, sx, sy, sz } = ctx;
    const pal = polityStyle.palette;

    // -3.25m Weathered Dry-Stone Cobble Apron Foundation Skirt
    stampDeepAntiFloatingPlinth(vol, 4, 4, sx - 5, sz - 5, gV, pal, false);

    // 1. Gnarled Old Village Shade Tree at (-X, -Z) Corner
    const tx = 11, tz = 11;
    for (let h = 1; h <= 13; h++) {
      const lean = Math.floor(h * 0.22);
      vol.box(tx + lean, gV + h, tz, tx + 2 + lean, gV + h, tz + 2, 0x523823, MAT_MATTE);
    }
    for (let dz = -4; dz <= 4; dz++) {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.abs(dx) + Math.abs(dz) + dy <= 7) {
            const cxLeaf = Math.max(1, Math.min(sx - 2, tx + 3 + dx));
            const cyLeaf = Math.min(sy - 2, gV + 13 + dy);
            const czLeaf = Math.max(1, Math.min(sz - 2, tz + 1 + dz));
            vol.set(cxLeaf, cyLeaf, czLeaf, ((dx + dy + dz) & 1) === 0 ? pal.mossAccent : 0x4b6344, MAT_MATTE);
          }
        }
      }
    }

    // 2. Humble Crooked Patched-Plank Lean-To Barter Stall beneath the Old Tree
    const sx0 = 10, sx1 = 24, sz0 = 15, sz1 = 25;
    vol.box(sx0, gV + 1, sz0, sx0, gV + 9, sz0, 0x4d3828, MAT_MATTE);
    vol.box(sx1, gV + 1, sz0, sx1, gV + 9, sz0, 0x4d3828, MAT_MATTE);
    vol.box(sx0, gV + 1, sz1, sx0, gV + 7, sz1, 0x4d3828, MAT_MATTE);
    vol.box(sx1, gV + 1, sz1, sx1, gV + 7, sz1, 0x4d3828, MAT_MATTE);
    // Rough plank barter counter with damp mossy base + leaning cracked clay water jar (靠墙破水缸)
    vol.box(sx0 + 1, gV + 1, sz1 - 2, sx1 - 1, gV + 3, sz1, 0x69492f, MAT_MATTE);
    vol.box(sx0 + 1, gV + 1, sz1, sx1 - 1, gV + 1, sz1, pal.mossAccent, MAT_MATTE);
    vol.box(sx0 - 2, gV + 1, sz1 - 2, sx0, gV + 3, sz1, 0x6e594d, MAT_MATTE);
    vol.set(sx0 - 1, gV + 2, sz1 - 1, 0x4b7f8f, MAT_MATTE);
    vol.set(sx0, gV + 3, sz1, 0); // Jagged chipped rim on cracked clay water jar
    vol.set(sx0 + 3, gV + 4, sz1 - 1, 0xe5e5e0, MAT_MATTE); // Coarse salt sack
    vol.set(sx0 + 6, gV + 4, sz1 - 1, 0x4a3321, MAT_MATTE); // Black rye bread loaf
    vol.set(sx0 + 9, gV + 4, sz1 - 1, 0xf3e5ab, MAT_MATTE); // Basket of farm eggs
    vol.set(sx0 + 12, gV + 4, sz1 - 1, 0xb59b6d, MAT_MATTE); // Straw sandals & hemp rope

    // Crooked patched plank & thatch lean-to roof (6-connected stepped courses with mossy patches)
    for (let vz = sz0 - 1; vz <= sz1 + 1; vz++) {
      const ry = gV + 9 - Math.floor((vz - (sz0 - 1)) * 0.25);
      const prevRy = vz > sz0 - 1 ? (gV + 9 - Math.floor((vz - 1 - (sz0 - 1)) * 0.25)) : ry;
      for (let vx = sx0 - 1; vx <= sx1 + 1; vx++) {
        const patchCol = ((vx >> 1) + vz) % 4 === 0 ? pal.mossAccent : (((vx >> 1) + vz) % 3 === 0 ? 0x786e5e : 0x5e5246);
        vol.box(vx, ry, vz, vx, prevRy, vz, patchCol, MAT_MATTE);
      }
    }

    // 3. Ancient Mossy Stone Draw-Well with Timber Windlass Frame (+X side)
    const wx = sx - 12, wz = 20;
    vol.box(wx - 3, gV + 1, wz - 3, wx + 3, gV + 4, wz + 3, pal.plinthStoneA, MAT_MATTE);
    vol.carve(wx - 1, gV + 2, wz - 1, wx + 1, gV + 4, wz + 1);
    vol.box(wx - 1, gV + 1, wz - 1, wx + 1, gV + 1, wz + 1, 0x38bdf8, MAT_EMISSIVE);
    vol.box(wx - 3, gV + 5, wz, wx - 3, gV + 10, wz, 0x4d3421, MAT_MATTE);
    vol.box(wx + 3, gV + 5, wz, wx + 3, gV + 10, wz, 0x4d3421, MAT_MATTE);
    vol.box(wx - 3, gV + 10, wz, wx + 3, gV + 10, wz, 0x69492f, MAT_MATTE);
  }
}

/* ============================================================================
 * 8. Unified 12-Building Registry, Builder API, Urban Planner & Counter Generator
 * ========================================================================== */

const BUILDING_INSTANCES_12 = [
  new RoyalBastionPrisonDungeon3D(),
  new GrandDomedAuctionHouse3D(),
  new SilkAndBrocadeFashionBoutique3D(),
  new MasterLuthierInstrumentConservatory3D(),
  new GrandThreeStoryBanquetRestaurant3D(),
  new WeaponAndArmoryGuildShop3D(),
  new TimberStoneBuildingMaterialYard3D(),
  new BloomingFloristAndHerbGardenShop3D(),
  new CompanionPetAndFeedEmporium3D(),
  new ArtisanFurnitureCarpentryHall3D(),
  new RegionalCoachingPostAndStables3D(),
  new RusticVillageBarterStallAndWell3D(),
];

for (const inst of BUILDING_INSTANCES_12) {
  Object.defineProperty(BUILDING_INSTANCES_12, inst.id, {
    value: inst,
    enumerable: false,
    configurable: false,
    writable: false,
  });
  Object.defineProperty(BUILDING_INSTANCES_12, inst.className, {
    value: inst,
    enumerable: false,
    configurable: false,
    writable: false,
  });
}

export const SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12 = Object.freeze(BUILDING_INSTANCES_12);

export const SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID = Object.freeze(
  Object.fromEntries(BUILDING_INSTANCES_12.map((b) => [b.id, b]))
);

export const SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_CLASS = Object.freeze(
  Object.fromEntries(BUILDING_INSTANCES_12.map((b) => [b.className, b]))
);

export function resolveSpecializedCivicBuildingArchetype(buildingIdOrClass) {
  if (!buildingIdOrClass) return null;
  if (buildingIdOrClass instanceof SpecializedCivicCommercialBuildingBase) {
    return buildingIdOrClass;
  }
  if (typeof buildingIdOrClass === 'function' && buildingIdOrClass.prototype instanceof SpecializedCivicCommercialBuildingBase) {
    return SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_CLASS[buildingIdOrClass.name] || new buildingIdOrClass();
  }
  const key = String(buildingIdOrClass).trim();
  return (
    SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID[key] ||
    SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_CLASS[key] ||
    null
  );
}

export function buildSpecializedCivicOrCommercialBuilding3D(buildingIdOrClass, options = {}) {
  const arch = resolveSpecializedCivicBuildingArchetype(buildingIdOrClass);
  if (!arch) {
    throw new Error(`Unknown specialized civic/commercial building: ${String(buildingIdOrClass)}`);
  }
  return arch.build3D(options);
}

/**
 * Generates an on-site diegetic service counter & shopkeeper/officer inventory manifest for a
 * placed building, combining its standard wares with polity-exclusive cultural specialty items
 * (and enforcing 0 luxury items for small rustic hamlet barter stalls).
 */
export function generateDiegeticBuildingServiceCounterManifest(
  buildingIdOrClass,
  polityId = 'kingdom_morningstar',
  settlementMeta = {}
) {
  const arch = resolveSpecializedCivicBuildingArchetype(buildingIdOrClass);
  if (!arch) return null;
  const polityStyle = resolvePolityStyleAndSpecialties(polityId);
  const urbanScale = normalizeUrbanSettlementScale(settlementMeta);

  const bx = Number(settlementMeta?.x ?? settlementMeta?.position?.x ?? 0);
  const by = Number(settlementMeta?.y ?? settlementMeta?.position?.y ?? 0);
  const bz = Number(settlementMeta?.z ?? settlementMeta?.position?.z ?? 0);
  const yaw = Number(settlementMeta?.rotationY ?? settlementMeta?.yaw ?? 0);
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const off = arch.serviceCounterLocalOffset;

  const counterWorldPos = {
    x: Number((bx + off.x * cosY + off.z * sinY).toFixed(3)),
    y: Number((by + (off.y || 0)).toFixed(3)),
    z: Number((bz - off.x * sinY + off.z * cosY).toFixed(3)),
  };

  const polityExclusives =
    arch.allowsLuxuryOrPolityExclusives && urbanScale !== NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET
      ? (polityStyle.exclusiveSpecialtiesByRole[arch.roleCategory] || []).map((it) => ({
          ...it,
          polityExclusive: true,
          originPolityId: polityStyle.polityId,
          originPolityNameZh: polityStyle.nameZh,
        }))
      : [];

  const standardWares = arch.standardWares.map((it) => ({
    ...it,
    polityExclusive: false,
  }));

  return {
    counterId: `counter_${polityStyle.polityId}_${arch.id}`,
    buildingId: arch.id,
    buildingClassName: arch.className,
    buildingNameZh: `${polityStyle.nameZh}${arch.nameZh}`,
    polityId: polityStyle.polityId,
    polityNameZh: polityStyle.nameZh,
    cultureMotif: polityStyle.cultureMotif,
    urbanScale,
    minSettlementScaleTier: arch.minSettlementScaleTier,
    interactRadiusM: 4.5,
    counterWorldPos,
    services: [...arch.services],
    allowsLuxuryItems: arch.allowsLuxuryOrPolityExclusives && urbanScale !== NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET,
    standardWares,
    polityExclusiveSpecialties: polityExclusives,
    combinedInventory: [...standardWares, ...polityExclusives],
  };
}

/**
 * Allocates non-overlapping specialized civic & commercial buildings for a settlement strictly by
 * its urban scale (Royal Capital / Major Citadel vs. Medium Market Town vs. Small Rustic Hamlet)
 * and Polity cultural identity, returning full parcel placements & on-site service counter manifests.
 */
export function planSettlementSpecializedBuildingsByScaleAndPolity(settlementMeta = {}) {
  const settlementId = String(settlementMeta.settlementId || settlementMeta.id || 'settlement_default');
  const polityStyle = resolvePolityStyleAndSpecialties(
    settlementMeta.polityId || settlementMeta.factionId || 'kingdom_morningstar'
  );
  const urbanScale = normalizeUrbanSettlementScale(settlementMeta);
  const center = {
    x: Number(settlementMeta.x ?? settlementMeta.worldPos?.x ?? 0),
    y: Number(settlementMeta.y ?? settlementMeta.worldPos?.y ?? 0),
    z: Number(settlementMeta.z ?? settlementMeta.worldPos?.z ?? 0),
  };
  const rng = new SeededRNG(`v19_civic_planner::${settlementId}::${polityStyle.polityId}::${urbanScale}`);

  const eligibleArchetypes = SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12.filter((arch) =>
    arch.isAllowedInSettlementScale(urbanScale)
  );

  // Place buildings along an organized civic avenue / market square ring with 0.00 m^2 AABB overlap
  const placements = [];
  const serviceCounters = [];
  const minClearanceGapM = 3.5;

  const overlapsExisting = (minX, maxX, minZ, maxZ) => {
    for (const p of placements) {
      if (
        maxX + minClearanceGapM > p.aabb.minX &&
        minX - minClearanceGapM < p.aabb.maxX &&
        maxZ + minClearanceGapM > p.aabb.minZ &&
        minZ - minClearanceGapM < p.aabb.maxZ
      ) {
        return true;
      }
    }
    return false;
  };

  for (let idx = 0; idx < eligibleArchetypes.length; idx++) {
    const arch = eligibleArchetypes[idx];
    let placed = null;

    if (urbanScale === NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET) {
      // Single humble barter stall & stone well right at the village entrance oak tree
      const wx = center.x + 6.5;
      const wz = center.z + 5.5;
      const halfW = arch.widthM * 0.5;
      const halfD = arch.depthM * 0.5;
      placed = {
        wx,
        wz,
        yaw: 0,
        aabb: {
          minX: Number((wx - halfW).toFixed(2)),
          maxX: Number((wx + halfW).toFixed(2)),
          minZ: Number((wz - halfD).toFixed(2)),
          maxZ: Number((wz + halfD).toFixed(2)),
        },
      };
    } else {
      for (let ring = 0; ring < 10 && !placed; ring++) {
        const baseRad = (urbanScale === NORMALIZED_URBAN_SCALES.CAPITAL_CITADEL ? 28.0 : 21.0) + ring * 16.5;
        const slotsInRing = Math.max(6, eligibleArchetypes.length);
        for (let s = 0; s < slotsInRing; s++) {
          const ang = ((idx + s) / slotsInRing) * Math.PI * 2 + rng.range(-0.04, 0.04);
          const wx = Number((center.x + Math.cos(ang) * baseRad).toFixed(2));
          const wz = Number((center.z + Math.sin(ang) * baseRad).toFixed(2));
          // Face inward toward civic plaza / main street along cardinal orientations
          const dx = center.x - wx;
          const dz = center.z - wz;
          const yawStep = Math.abs(dx) > Math.abs(dz) ? (dx >= 0 ? 1 : 3) : (dz >= 0 ? 0 : 2);
          const yaw = yawStep * (Math.PI * 0.5);
          const swap = (yawStep & 1) === 1;
          const halfW = (swap ? arch.depthM : arch.widthM) * 0.5;
          const halfD = (swap ? arch.widthM : arch.depthM) * 0.5;
          const minX = Number((wx - halfW).toFixed(2));
          const maxX = Number((wx + halfW).toFixed(2));
          const minZ = Number((wz - halfD).toFixed(2));
          const maxZ = Number((wz + halfD).toFixed(2));
          if (!overlapsExisting(minX, maxX, minZ, maxZ)) {
            placed = {
              wx,
              wz,
              yaw,
              aabb: { minX, maxX, minZ, maxZ },
            };
            break;
          }
        }
      }
    }

    if (placed) {
      const counter = generateDiegeticBuildingServiceCounterManifest(arch, polityStyle.polityId, {
        ...settlementMeta,
        scaleTier: urbanScale,
        x: placed.wx,
        y: center.y,
        z: placed.wz,
        rotationY: placed.yaw,
      });
      serviceCounters.push(counter);
      placements.push({
        slotIndex: idx,
        buildingId: arch.id,
        className: arch.className,
        nameZh: arch.nameZh,
        roleCategory: arch.roleCategory,
        minSettlementScaleTier: arch.minSettlementScaleTier,
        polityId: polityStyle.polityId,
        polityNameZh: polityStyle.nameZh,
        cultureMotif: polityStyle.cultureMotif,
        position: { x: placed.wx, y: center.y, z: placed.wz },
        rotationY: Number(placed.yaw.toFixed(4)),
        footprintM: {
          widthM: arch.widthM,
          depthM: arch.depthM,
          heightM: arch.heightM,
          plinthDepthM: arch.plinthDepthM,
        },
        aabb: placed.aabb,
        serviceCounter: counter,
      });
    }
  }

  return {
    settlementId,
    urbanScale,
    polityId: polityStyle.polityId,
    polityNameZh: polityStyle.nameZh,
    cultureMotif: polityStyle.cultureMotif,
    buildingCount: placements.length,
    buildingIds: placements.map((p) => p.buildingId),
    hasPrisonDungeon: placements.some((p) => p.buildingId === 'royal_bastion_prison_dungeon'),
    hasAuctionHouse: placements.some((p) => p.buildingId === 'grand_domed_auction_house'),
    hasFashionBoutique: placements.some((p) => p.buildingId === 'silk_brocade_fashion_boutique'),
    hasLuthierConservatory: placements.some((p) => p.buildingId === 'master_luthier_instrument_conservatory'),
    hasGrandBanquetRestaurant: placements.some((p) => p.buildingId === 'grand_three_story_banquet_restaurant'),
    hasRusticBarterStallOnly:
      placements.length === 1 && placements[0].buildingId === 'rustic_village_barter_stall_and_well',
    placements,
    serviceCounters,
  };
}

export default {
  CIVIC_COMMERCIAL_VOXEL_SIZE,
  CIVIC_FOUNDATION_PLINTH_VOXELS,
  CIVIC_FOUNDATION_PLINTH_DEPTH_M,
  SETTLEMENT_ADMISSION_TIERS,
  NORMALIZED_URBAN_SCALES,
  POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES,
  POLITY_STYLE_IDS,
  RUSTIC_HAMLET_BASIC_STAPLES_ONLY,
  SpecializedCivicCommercialBuildingBase,
  RoyalBastionPrisonDungeon3D,
  GrandDomedAuctionHouse3D,
  SilkAndBrocadeFashionBoutique3D,
  MasterLuthierInstrumentConservatory3D,
  GrandThreeStoryBanquetRestaurant3D,
  WeaponAndArmoryGuildShop3D,
  TimberStoneBuildingMaterialYard3D,
  BloomingFloristAndHerbGardenShop3D,
  CompanionPetAndFeedEmporium3D,
  ArtisanFurnitureCarpentryHall3D,
  RegionalCoachingPostAndStables3D,
  RusticVillageBarterStallAndWell3D,
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12,
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID,
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_CLASS,
  resolvePolityStyleAndSpecialties,
  normalizeUrbanSettlementScale,
  resolveSpecializedCivicBuildingArchetype,
  buildSpecializedCivicOrCommercialBuilding3D,
  generateDiegeticBuildingServiceCounterManifest,
  planSettlementSpecializedBuildingsByScaleAndPolity,
  clearSpecializedCivicBuildingCache,
};
