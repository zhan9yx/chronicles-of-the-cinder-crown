/**
 * @file src/content/packs/settlement_layouts/polities.js
 * Section A: Nine Polity Nation Archetypes (`PolityNationArchetype`, `category: 'prop'`)
 * defining heraldic crests, muted historical architectural palettes, roof & fortification
 * doctrines, tax policies, legion cohorts, and 3D stepped micro-voxel heraldic crest pillars.
 */

import {
  PolityNationArchetype,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  MicroVoxelGrid,
  MAT_BUCKET_MATTE,
  MAT_BUCKET_METAL,
  MAT_BUCKET_EMISSIVE,
  buildGreedyVoxelAssetHandle,
  makeAabbCollider,
  makeIconRecipe,
  makeInteractionSocket,
} from './voxelMesher.js';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export class CinderCrownPolityArchetype extends PolityNationArchetype {
  constructor(config = {}) {
    super(config);
    this.canonicalPolityId = String(config.canonicalPolityId || config.id);
    this.crestSculptKey = String(config.crestSculptKey || 'crown_shield');
    this.architectureSummaryZh = String(config.architectureSummaryZh || '');
  }
}

const POLITY_SPECS = Object.freeze([
  {
    id: 'c1_settle_polity_morningstar',
    canonicalPolityId: 'kingdom_morningstar',
    name: '晨星王冠领',
    nameEn: 'Crownlands of Morningstar',
    lore: '统治金穗河谷与冠岩高地的古老人类与半精灵封建王国，建筑讲究暖白切角灰岩拱券、深橡木雕花挑梁与风化青灰板岩坡顶。',
    governmentType: 'feudal_constitutional_monarchy',
    linkedFactionId: 'morningstar_royal_crown',
    dominantRaces: ['human', 'half_elf'],
    preferredBiomes: ['highland_meadow', 'river_valley_farmland'],
    regionQuadrant: 'east_central',
    crestSculptKey: 'sunburst_crown',
    architectureSummaryZh: '暖白切角灰岩、深橡木半木框架与青灰风化板岩陡坡顶',
    tags: ['polity', 'morningstar', 'feudal_kingdom', 'heraldic_pillar', 'limestone_tudor'],
    heraldry: {
      primaryHex: 0x365578,
      secondaryHex: 0x263d57,
      emblemHex: 0xd4a94e,
      trimHex: 0xb88b35,
      poleHex: 0x473121,
      emblemMotif: 'dawn_sunburst_crown',
      bannerAspect: 'tall_vertical',
    },
    materialPalette: {
      foundationStone: 0x646a73,
      foundationTrim: 0x828994,
      wallPrimary: 0xd9d2c5,
      wallSecondary: 0xc4bba9,
      wallQuoin: 0x7e858f,
      timberFrame: 0x4d3625,
      timberPlank: 0x705038,
      roofPrimary: 0x4e5761,
      roofSecondary: 0x424a52,
      roofRidge: 0x78726a,
      metalPrimary: 0x4a525e,
      metalAccent: 0xc29948,
      windowGlow: 0xffc66e,
      sanctumGlow: 0x7dd3fc,
      cobblePrimary: 0x78736a,
      cobbleSecondary: 0x635f57,
      mossHex: 0x526b49,
      vineHex: 0x3f5937,
      flowerPalette: [0xd97757, 0xd4a94e, 0x7aa2c4, 0xeae6df],
      charredTimber: 0x211c19,
      rubbleStone: 0x59554f,
      emberGlow: 0xe8612c,
      eerieGlow: 0x45b8a8,
    },
    roofStyle: {
      pitchRatio: 0.74,
      profileType: 'tudor_steep',
      overhangM: 0.5,
      gableStyle: 'half_timbered',
      hasSteppedGables: false,
      hasDoubleCurve: false,
      hasDormers: true,
      finialStyle: 'wrought_crown_spire',
    },
    fortificationStyle: {
      wallThicknessM: 2.5,
      parapetHeightM: 5.5,
      merlonStyle: 'crenellated_coped',
      towerShape: 'octagonal_stepped',
      hasPortcullis: true,
      hasMachicolations: true,
      outerBarrierType: 'ashlar_curtain',
    },
    taxPolicy: {
      baseTaxRate: 0.12,
      tariffRate: 0.08,
      guildTitheRate: 0.04,
      rebuildInvestmentPerTierGold: 440,
    },
    legionOrganization: {
      legionName: '晨星王冠近卫军团',
      standardCohortSize: 24,
      frontlineUnit: 'royal_halberdier',
      rangedUnit: 'longbow_yeoman',
      eliteUnit: 'suncrest_paladin',
      siegeSpecialty: 'counterweight_trebuchet',
      watchCadenceM: 18,
    },
  },
  {
    id: 'c1_settle_polity_copperanvil',
    canonicalPolityId: 'commonwealth_copperanvil',
    name: '铜砧矮人山岳联邦',
    nameEn: 'Commonwealth of Copperanvil',
    lore: '由十二座深炉氏族议会共治的矮人山岳重工联邦，建筑以深灰玄武岩阶梯扶壁、黄铜铆钉箍带与氧化古铜阶梯山墙著称。',
    governmentType: 'clan_forge_syndicate_republic',
    linkedFactionId: 'copperanvil_guild_council',
    dominantRaces: ['dwarf', 'gnome'],
    preferredBiomes: ['basalt_peaks', 'geothermal_gorge'],
    regionQuadrant: 'west_mountains',
    crestSculptKey: 'crossed_hammer_anvil',
    architectureSummaryZh: '玄武岩阶梯扶壁、锻造黄铜铆带与古铜板岩阶梯山墙',
    tags: ['polity', 'copperanvil', 'dwarven_commonwealth', 'heraldic_pillar', 'basalt_brass'],
    heraldry: {
      primaryHex: 0x7d4930,
      secondaryHex: 0x573221,
      emblemHex: 0xd49b4b,
      trimHex: 0xb87e33,
      poleHex: 0x3d3f47,
      emblemMotif: 'twin_hammer_anvil',
      bannerAspect: 'heavy_square_pennon',
    },
    materialPalette: {
      foundationStone: 0x4c5059,
      foundationTrim: 0x636975,
      wallPrimary: 0x696e78,
      wallSecondary: 0x565b63,
      wallQuoin: 0x7b828f,
      timberFrame: 0x4f3b2b,
      timberPlank: 0x6b503a,
      roofPrimary: 0x474b52,
      roofSecondary: 0x3d4147,
      roofRidge: 0x87755e,
      metalPrimary: 0x3f434a,
      metalAccent: 0xc28b42,
      windowGlow: 0xffa94d,
      sanctumGlow: 0xff9238,
      cobblePrimary: 0x5c6069,
      cobbleSecondary: 0x494d54,
      mossHex: 0x596649,
      vineHex: 0x47523a,
      flowerPalette: [0xd48a46, 0xc96a4b, 0x9aa38f],
      charredTimber: 0x1d1a18,
      rubbleStone: 0x45484f,
      emberGlow: 0xff6b24,
      eerieGlow: 0x48b5a3,
    },
    roofStyle: {
      pitchRatio: 0.65,
      profileType: 'dwarven_stepped_gable',
      overhangM: 0.25,
      gableStyle: 'corbie_stepped_brass',
      hasSteppedGables: true,
      hasDoubleCurve: false,
      hasDormers: false,
      finialStyle: 'anvil_brazier_crest',
    },
    fortificationStyle: {
      wallThicknessM: 3.5,
      parapetHeightM: 6.0,
      merlonStyle: 'dwarven_battered_brass',
      towerShape: 'battered_octagonal',
      hasPortcullis: true,
      hasMachicolations: true,
      outerBarrierType: 'basalt_battered_revetment',
    },
    taxPolicy: {
      baseTaxRate: 0.10,
      tariffRate: 0.11,
      guildTitheRate: 0.06,
      rebuildInvestmentPerTierGold: 510,
    },
    legionOrganization: {
      legionName: '铜砧铁卫重甲军团',
      standardCohortSize: 28,
      frontlineUnit: 'ironbreaker_shieldwall',
      rangedUnit: 'heavy_arbalest_engineer',
      eliteUnit: 'runeforge_hammerguard',
      siegeSpecialty: 'steam_torsion_bombard',
      watchCadenceM: 15,
    },
  },
  {
    id: 'c1_settle_polity_emerald_bough',
    canonicalPolityId: 'concord_emerald_bough',
    name: '翠环精灵林间古盟',
    nameEn: 'Concord of the Emerald Bough',
    lore: '世代守护苍翠古林与月露泉脉的精灵及德鲁伊盟邦，以活木心材花拱、月白莹石柱廊与苔绿鳞瓦双曲飞檐融于林海。',
    governmentType: 'sylvan_elder_concord',
    linkedFactionId: 'emerald_bough_wardens',
    dominantRaces: ['elf', 'half_elf', 'firbolg'],
    preferredBiomes: ['ancient_canopy_forest', 'moonwell_glade'],
    regionQuadrant: 'southwest_woods',
    crestSculptKey: 'heartwood_bough_moon',
    architectureSummaryZh: '活木藤蔓花拱、月白莹石细柱与苔绿铜鳞双曲挑檐',
    tags: ['polity', 'emerald_bough', 'elven_concord', 'heraldic_pillar', 'heartwood_marble'],
    heraldry: {
      primaryHex: 0x3f6952,
      secondaryHex: 0x2e4f3d,
      emblemHex: 0xd8e6be,
      trimHex: 0x9eb89c,
      poleHex: 0x5c4632,
      emblemMotif: 'crescent_bough_antler',
      bannerAspect: 'slender_leaf_pennant',
    },
    materialPalette: {
      foundationStone: 0x58665e,
      foundationTrim: 0x76877d,
      wallPrimary: 0xdfdace,
      wallSecondary: 0xc7c4b4,
      wallQuoin: 0x86968c,
      timberFrame: 0x5e4732,
      timberPlank: 0x7d6045,
      roofPrimary: 0x4d5e54,
      roofSecondary: 0x414f47,
      roofRidge: 0x768573,
      metalPrimary: 0x4d5e55,
      metalAccent: 0xa2bf9f,
      windowGlow: 0xffe49e,
      sanctumGlow: 0x99f6e4,
      cobblePrimary: 0x6f7a72,
      cobbleSecondary: 0x5b665e,
      mossHex: 0x5c8c54,
      vineHex: 0x467341,
      flowerPalette: [0xe8d7f1, 0xf2e29f, 0x8fd6c8, 0xf5f7f2],
      charredTimber: 0x221e1a,
      rubbleStone: 0x545c56,
      emberGlow: 0xe36b32,
      eerieGlow: 0x5eead4,
    },
    roofStyle: {
      pitchRatio: 0.78,
      profileType: 'elven_double_curve',
      overhangM: 0.65,
      gableStyle: 'flared_silver_finial',
      hasSteppedGables: false,
      hasDoubleCurve: true,
      hasDormers: true,
      finialStyle: 'upturned_jade_horn',
    },
    fortificationStyle: {
      wallThicknessM: 2.0,
      parapetHeightM: 5.2,
      merlonStyle: 'elven_arched_colonnade',
      towerShape: 'stepped_spire',
      hasPortcullis: false,
      hasMachicolations: false,
      outerBarrierType: 'living_root_stone_screen',
    },
    taxPolicy: {
      baseTaxRate: 0.08,
      tariffRate: 0.07,
      guildTitheRate: 0.05,
      rebuildInvestmentPerTierGold: 420,
    },
    legionOrganization: {
      legionName: '翠环林影巡林卫队',
      standardCohortSize: 20,
      frontlineUnit: 'glaive_wardancer',
      rangedUnit: 'heartwood_longbow_ranger',
      eliteUnit: 'moonwell_druid_sentinel',
      siegeSpecialty: 'entangling_ballista',
      watchCadenceM: 22,
    },
  },
  {
    id: 'c1_settle_polity_ironthorn',
    canonicalPolityId: 'marches_ironthorn',
    name: '铁荆与霜脊北境军政领',
    nameEn: 'Ironthorn and Frostspine Northern Marches',
    lore: '扼守北境冰风山口与黑曜荒原前线的军事边疆领，全部聚落按战备棱堡标准修筑抗冻花岗岩厚墙与铁刺拒马。',
    governmentType: 'warden_martial_margravate',
    linkedFactionId: 'ironthorn_border_wardens',
    dominantRaces: ['human', 'goliath', 'half_orc'],
    preferredBiomes: ['frost_taiga', 'obsidian_march'],
    regionQuadrant: 'far_north',
    crestSculptKey: 'iron_halberd_tower',
    architectureSummaryZh: '抗冻黑花岗岩棱堡、烟熏落叶松厚木与黑铁尖齿雉堞',
    tags: ['polity', 'ironthorn', 'northern_marches', 'heraldic_pillar', 'granite_bastion'],
    heraldry: {
      primaryHex: 0x3f4a57,
      secondaryHex: 0x2b323b,
      emblemHex: 0xcbd5e1,
      trimHex: 0x8c96a3,
      poleHex: 0x382d24,
      emblemMotif: 'spiked_iron_thorn_shield',
      bannerAspect: 'split_war_gonfalon',
    },
    materialPalette: {
      foundationStone: 0x464c54,
      foundationTrim: 0x626a75,
      wallPrimary: 0x9399a1,
      wallSecondary: 0x787f87,
      wallQuoin: 0x5c636e,
      timberFrame: 0x453529,
      timberPlank: 0x5e4938,
      roofPrimary: 0x424852,
      roofSecondary: 0x363b42,
      roofRidge: 0x636970,
      metalPrimary: 0x373c45,
      metalAccent: 0x9aa4b2,
      windowGlow: 0xffba5c,
      sanctumGlow: 0x93c5fd,
      cobblePrimary: 0x595f66,
      cobbleSecondary: 0x474c52,
      mossHex: 0x4a5e50,
      vineHex: 0x394a3e,
      flowerPalette: [0xdbe4ee, 0x9bb0c4, 0xc79c63],
      charredTimber: 0x1a1715,
      rubbleStone: 0x44484f,
      emberGlow: 0xf25c22,
      eerieGlow: 0x38bdf8,
    },
    roofStyle: {
      pitchRatio: 0.82,
      profileType: 'ironthorn_bastion_pitched',
      overhangM: 0.35,
      gableStyle: 'crenellated_stone_shoulder',
      hasSteppedGables: true,
      hasDoubleCurve: false,
      hasDormers: false,
      finialStyle: 'iron_pike_ridge',
    },
    fortificationStyle: {
      wallThicknessM: 3.2,
      parapetHeightM: 6.2,
      merlonStyle: 'ironthorn_spiked_angular',
      towerShape: 'angular_bastion',
      hasPortcullis: true,
      hasMachicolations: true,
      outerBarrierType: 'chevaux_de_frise_and_ditch',
    },
    taxPolicy: {
      baseTaxRate: 0.14,
      tariffRate: 0.06,
      guildTitheRate: 0.03,
      rebuildInvestmentPerTierGold: 480,
    },
    legionOrganization: {
      legionName: '铁荆霜脊边防兵团',
      standardCohortSize: 30,
      frontlineUnit: 'pavise_halberd_veteran',
      rangedUnit: 'windlass_crossbowman',
      eliteUnit: 'frostspine_greatsword_warden',
      siegeSpecialty: 'heavy_bolt_scorpion',
      watchCadenceM: 14,
    },
  },
  {
    id: 'c1_settle_polity_steppe_khanate',
    canonicalPolityId: 'neutral_steppe_nomad_khanate',
    name: '草原游牧金帐汗庭',
    nameEn: 'Golden-Tent Steppe Nomad Khanate',
    lore: '驰骋于长风草海与马奶河滩的游牧诸部盟廷，定居冬营采用雕花白桦木廊柱、防风驼绒毡顶与鎏金盘羊角苏鲁锭徽标。',
    governmentType: 'kurultai_nomad_khanate',
    linkedFactionId: 'golden_tent_riders',
    dominantRaces: ['human', 'centaur_kin', 'half_orc'],
    preferredBiomes: ['windswept_steppe', 'amber_grassland'],
    regionQuadrant: 'northeast_steppe',
    crestSculptKey: 'golden_horn_standard',
    architectureSummaryZh: '雕花白桦回廊、防风厚驼毡坡穹顶与鎏金牛羊角脊饰',
    tags: ['polity', 'steppe_khanate', 'nomad_horde', 'heraldic_pillar', 'birch_felt'],
    heraldry: {
      primaryHex: 0x8c5538,
      secondaryHex: 0x633b26,
      emblemHex: 0xe3ba62,
      trimHex: 0xc99642,
      poleHex: 0x5c3d28,
      emblemMotif: 'sulde_horn_falcon',
      bannerAspect: 'horsehair_tugh_standard',
    },
    materialPalette: {
      foundationStone: 0x6b6052,
      foundationTrim: 0x827564,
      wallPrimary: 0xdfd5c3,
      wallSecondary: 0xc9bca6,
      wallQuoin: 0x8a7b68,
      timberFrame: 0x63432b,
      timberPlank: 0x855b3b,
      roofPrimary: 0x736b60,
      roofSecondary: 0x5e574e,
      roofRidge: 0x968c7b,
      metalPrimary: 0x4f473f,
      metalAccent: 0xc99846,
      windowGlow: 0xffc970,
      sanctumGlow: 0xfcd34d,
      cobblePrimary: 0x786d5e,
      cobbleSecondary: 0x63594c,
      mossHex: 0x6e7849,
      vineHex: 0x586138,
      flowerPalette: [0xd9824c, 0xe3c16f, 0x85a1c2],
      charredTimber: 0x241d17,
      rubbleStone: 0x5e5549,
      emberGlow: 0xf06529,
      eerieGlow: 0x4ecdc4,
    },
    roofStyle: {
      pitchRatio: 0.58,
      profileType: 'tudor_steep',
      overhangM: 0.45,
      gableStyle: 'carved_birch_collar',
      hasSteppedGables: false,
      hasDoubleCurve: false,
      hasDormers: false,
      finialStyle: 'gilded_horn_tugh',
    },
    fortificationStyle: {
      wallThicknessM: 2.2,
      parapetHeightM: 4.8,
      merlonStyle: 'crenellated_coped',
      towerShape: 'chamfered_watchtower',
      hasPortcullis: false,
      hasMachicolations: false,
      outerBarrierType: 'timber_palisade_earthwork',
    },
    taxPolicy: {
      baseTaxRate: 0.07,
      tariffRate: 0.10,
      guildTitheRate: 0.03,
      rebuildInvestmentPerTierGold: 380,
    },
    legionOrganization: {
      legionName: '金帐苍狼怯薛骑军',
      standardCohortSize: 26,
      frontlineUnit: 'lancer_out_rider',
      rangedUnit: 'composite_bow_horse_archer',
      eliteUnit: 'golden_quiver_keshig',
      siegeSpecialty: 'fire_pitch_ traction_mangonel',
      watchCadenceM: 24,
    },
  },
  {
    id: 'c1_settle_polity_greyharbor_south',
    canonicalPolityId: 'kingdom_greyharbor_south',
    name: '南洋灰港与自由海商同盟',
    nameEn: 'Southern Greyharbor and Free Maritime League',
    lore: '由六座深水良港与远洋船长公会缔结的海商同盟，擅长以珊瑚白灰岩柱廊、退役大帆船柚木曲梁与防浪青灰海石瓦营建港城。',
    governmentType: 'maritime_admiralty_league',
    linkedFactionId: 'greyharbor_free_captains',
    dominantRaces: ['human', 'half_elf', 'water_genasi'],
    preferredBiomes: ['coastal_cove', 'archipelago_harbor'],
    regionQuadrant: 'south_coast',
    crestSculptKey: 'anchor_compass_crest',
    architectureSummaryZh: '珊瑚白灰岩拱廊、远洋帆船柚木肋梁与防风青灰海石瓦',
    tags: ['polity', 'greyharbor_south', 'maritime_league', 'heraldic_pillar', 'coral_teak'],
    heraldry: {
      primaryHex: 0x3b606e,
      secondaryHex: 0x28434d,
      emblemHex: 0xdec484,
      trimHex: 0xbd9348,
      poleHex: 0x4f3928,
      emblemMotif: 'sextant_fouled_anchor',
      bannerAspect: 'swallowtail_naval_ensign',
    },
    materialPalette: {
      foundationStone: 0x58666e,
      foundationTrim: 0x73838c,
      wallPrimary: 0xe3dfd3,
      wallSecondary: 0xcac5b6,
      wallQuoin: 0x7a8891,
      timberFrame: 0x573e2b,
      timberPlank: 0x75553c,
      roofPrimary: 0x4f5e63,
      roofSecondary: 0x435054,
      roofRidge: 0x82796c,
      metalPrimary: 0x3f474f,
      metalAccent: 0xbd9348,
      windowGlow: 0xffcc73,
      sanctumGlow: 0x67e8f9,
      cobblePrimary: 0x6e787d,
      cobbleSecondary: 0x596266,
      mossHex: 0x497366,
      vineHex: 0x385c51,
      flowerPalette: [0xe07a5f, 0xf2cc8f, 0x6ba3be],
      charredTimber: 0x1f1b18,
      rubbleStone: 0x535c61,
      emberGlow: 0xeb642c,
      eerieGlow: 0x2dd4bf,
    },
    roofStyle: {
      pitchRatio: 0.68,
      profileType: 'tudor_steep',
      overhangM: 0.55,
      gableStyle: 'shipwright_teak_bargeboard',
      hasSteppedGables: false,
      hasDoubleCurve: false,
      hasDormers: true,
      finialStyle: 'brass_weathervane_mast',
    },
    fortificationStyle: {
      wallThicknessM: 2.8,
      parapetHeightM: 5.6,
      merlonStyle: 'crenellated_coped',
      towerShape: 'octagonal_stepped',
      hasPortcullis: true,
      hasMachicolations: true,
      outerBarrierType: 'sea_bastion_breakwater',
    },
    taxPolicy: {
      baseTaxRate: 0.08,
      tariffRate: 0.14,
      guildTitheRate: 0.05,
      rebuildInvestmentPerTierGold: 460,
    },
    legionOrganization: {
      legionName: '灰港海政护航舰队陆战团',
      standardCohortSize: 24,
      frontlineUnit: 'boarding_pike_marine',
      rangedUnit: 'deck_swivel_marksman',
      eliteUnit: 'admiralty_cutlass_captain',
      siegeSpecialty: 'harbor_chain_battery',
      watchCadenceM: 18,
    },
  },
  {
    id: 'c1_settle_polity_astral_order',
    canonicalPolityId: 'neutral_astral_monastic_order',
    name: '星陨观星修会',
    nameEn: 'Astral Starfall Monastic Order',
    lore: '隐修于星陨山脊与高天台地的学者僧团，以青白雪花石尖拱、黄铜浑天星轨环与深靛石板阶梯尖塔观测天象裂隙。',
    governmentType: 'scholastic_monastic_synod',
    linkedFactionId: 'starfall_observatory_synod',
    dominantRaces: ['human', 'elf', 'aasimar'],
    preferredBiomes: ['starfall_plateau', 'alpine_crag'],
    regionQuadrant: 'central_peaks',
    crestSculptKey: 'octagram_astrolabe',
    architectureSummaryZh: '青白雪花石尖拱、黄铜星轨浑天饰带与暗靛石板阶梯尖顶',
    tags: ['polity', 'astral_order', 'monastic_synod', 'heraldic_pillar', 'alabaster_brass'],
    heraldry: {
      primaryHex: 0x464d6e,
      secondaryHex: 0x31364f,
      emblemHex: 0xebd9a0,
      trimHex: 0xc9a34e,
      poleHex: 0x4a3e36,
      emblemMotif: 'octagram_orrery_star',
      bannerAspect: 'tall_vertical',
    },
    materialPalette: {
      foundationStone: 0x595e6e,
      foundationTrim: 0x757b8f,
      wallPrimary: 0xe5e3dc,
      wallSecondary: 0xcbc8be,
      wallQuoin: 0x83899c,
      timberFrame: 0x4f4037,
      timberPlank: 0x695447,
      roofPrimary: 0x4b505e,
      roofSecondary: 0x3f434f,
      roofRidge: 0x948c7a,
      metalPrimary: 0x404452,
      metalAccent: 0xc9a34e,
      windowGlow: 0xffe89e,
      sanctumGlow: 0xbae6fd,
      cobblePrimary: 0x6f7382,
      cobbleSecondary: 0x5a5e6b,
      mossHex: 0x526e68,
      vineHex: 0x3f5752,
      flowerPalette: [0xdde7f5, 0xe8d595, 0x9ab3d6],
      charredTimber: 0x1e1b1c,
      rubbleStone: 0x545763,
      emberGlow: 0xe06834,
      eerieGlow: 0x7dd3fc,
    },
    roofStyle: {
      pitchRatio: 0.84,
      profileType: 'elven_double_curve',
      overhangM: 0.45,
      gableStyle: 'pointed_alabaster_arch',
      hasSteppedGables: false,
      hasDoubleCurve: true,
      hasDormers: true,
      finialStyle: 'brass_astrolabe_needle',
    },
    fortificationStyle: {
      wallThicknessM: 2.4,
      parapetHeightM: 5.8,
      merlonStyle: 'elven_arched_colonnade',
      towerShape: 'octagonal_stepped',
      hasPortcullis: true,
      hasMachicolations: false,
      outerBarrierType: 'inscribed_monolith_curtain',
    },
    taxPolicy: {
      baseTaxRate: 0.06,
      tariffRate: 0.06,
      guildTitheRate: 0.09,
      rebuildInvestmentPerTierGold: 470,
    },
    legionOrganization: {
      legionName: '星陨守夜秘仪卫队',
      standardCohortSize: 18,
      frontlineUnit: 'astral_glaive_custodian',
      rangedUnit: 'starlight_crossbow_acolyte',
      eliteUnit: 'celestial_astrolabe_warden',
      siegeSpecialty: 'prism_focus_balista',
      watchCadenceM: 20,
    },
  },
  {
    id: 'c1_settle_polity_mistfen_coven',
    canonicalPolityId: 'neutral_mistfen_apothecary_coven',
    name: '雾沼百草药师结社',
    nameEn: 'Mistfen Hundred-Herb Apothecary Coven',
    lore: '扎根于南境云梦泽与百草芦苇荡的药师与草木学者结社，建筑多设防潮青石高脚基座、苦竹通风木构与蒲草叠瓦坡顶。',
    governmentType: 'herbalist_circle_syndicate',
    linkedFactionId: 'mistfen_apothecary_circle',
    dominantRaces: ['human', 'halfling', 'lizardfolk_kin'],
    preferredBiomes: ['mist_wetland', 'lotus_river_delta'],
    regionQuadrant: 'southeast_marsh',
    crestSculptKey: 'herb_gourd_lantern',
    architectureSummaryZh: '防潮苍苔青石高脚墩、苦竹通风木构与深褐蒲草叠瓦顶',
    tags: ['polity', 'mistfen_coven', 'apothecary_guild', 'heraldic_pillar', 'moss_bamboo'],
    heraldry: {
      primaryHex: 0x456351,
      secondaryHex: 0x31473a,
      emblemHex: 0x99e6b3,
      trimHex: 0x8fa387,
      poleHex: 0x4d3e2f,
      emblemMotif: 'alembic_gourd_lotus',
      bannerAspect: 'reed_woven_scroll',
    },
    materialPalette: {
      foundationStone: 0x4f5c55,
      foundationTrim: 0x64756c,
      wallPrimary: 0xc7c9be,
      wallSecondary: 0xafb3a6,
      wallQuoin: 0x6c7a71,
      timberFrame: 0x4d3e2f,
      timberPlank: 0x63503a,
      roofPrimary: 0x59564b,
      roofSecondary: 0x4a473e,
      roofRidge: 0x707564,
      metalPrimary: 0x3f4743,
      metalAccent: 0x8fa387,
      windowGlow: 0xffd27d,
      sanctumGlow: 0x6ee7b7,
      cobblePrimary: 0x5e6961,
      cobbleSecondary: 0x4b544e,
      mossHex: 0x58855c,
      vineHex: 0x426946,
      flowerPalette: [0xb8e0d2, 0xe8d7a0, 0xc79ecf],
      charredTimber: 0x1e1d18,
      rubbleStone: 0x4a524c,
      emberGlow: 0xd96b38,
      eerieGlow: 0x6ee7b7,
    },
    roofStyle: {
      pitchRatio: 0.70,
      profileType: 'tudor_steep',
      overhangM: 0.60,
      gableStyle: 'bamboo_louvered_gable',
      hasSteppedGables: false,
      hasDoubleCurve: false,
      hasDormers: true,
      finialStyle: 'ceramic_gourd_ridge',
    },
    fortificationStyle: {
      wallThicknessM: 2.1,
      parapetHeightM: 4.9,
      merlonStyle: 'crenellated_coped',
      towerShape: 'chamfered_watchtower',
      hasPortcullis: false,
      hasMachicolations: false,
      outerBarrierType: 'raised_causeway_stake_dyke',
    },
    taxPolicy: {
      baseTaxRate: 0.07,
      tariffRate: 0.09,
      guildTitheRate: 0.07,
      rebuildInvestmentPerTierGold: 390,
    },
    legionOrganization: {
      legionName: '雾沼百草巡泽护卫团',
      standardCohortSize: 20,
      frontlineUnit: 'reed_shield_spearman',
      rangedUnit: 'alchemical_sling_herbalist',
      eliteUnit: 'mist_lantern_warden',
      siegeSpecialty: 'spore_smoke_catapult',
      watchCadenceM: 20,
    },
  },
  {
    id: 'c1_settle_polity_clockwork_society',
    canonicalPolityId: 'neutral_clockwork_relic_expedition',
    name: '发条遗迹考工学会',
    nameEn: 'Clockwork Relic Engineering Society',
    lore: '汇集各族巧匠与古遗迹测绘师的独立考工城邦联盟，以精密耐火砖拱、红铜齿轮梁托与采光折线天窗营造工坊街区。',
    governmentType: 'artificer_guild_directorate',
    linkedFactionId: 'clockwork_survey_society',
    dominantRaces: ['gnome', 'human', 'dwarf'],
    preferredBiomes: ['ancient_ruin_basin', 'terraced_quarry'],
    regionQuadrant: 'central_west',
    crestSculptKey: 'stepped_cog_caliper',
    architectureSummaryZh: '耐火砖石拱架、红铜铆接桁架与折线采光工坊顶',
    tags: ['polity', 'clockwork_society', 'artificer_league', 'heraldic_pillar', 'copper_truss'],
    heraldry: {
      primaryHex: 0x785239,
      secondaryHex: 0x543826,
      emblemHex: 0xe3bd78,
      trimHex: 0xb87b44,
      poleHex: 0x3f424a,
      emblemMotif: 'interlocking_escape_wheel',
      bannerAspect: 'riveted_ guild_standard',
    },
    materialPalette: {
      foundationStone: 0x56545c,
      foundationTrim: 0x6e6b75,
      wallPrimary: 0xd1c7ba,
      wallSecondary: 0xb8ad9e,
      wallQuoin: 0x75717d,
      timberFrame: 0x573d2e,
      timberPlank: 0x734e38,
      roofPrimary: 0x4f555c,
      roofSecondary: 0x42474d,
      roofRidge: 0x827268,
      metalPrimary: 0x3f424a,
      metalAccent: 0xb87b44,
      windowGlow: 0xffcf75,
      sanctumGlow: 0xfbbf24,
      cobblePrimary: 0x696670,
      cobbleSecondary: 0x55525c,
      mossHex: 0x546b5c,
      vineHex: 0x405447,
      flowerPalette: [0xd99b52, 0xe6cfa8, 0x7fa3b8],
      charredTimber: 0x1f1b1a,
      rubbleStone: 0x524f57,
      emberGlow: 0xf26d29,
      eerieGlow: 0x38bdf8,
    },
    roofStyle: {
      pitchRatio: 0.66,
      profileType: 'dwarven_stepped_gable',
      overhangM: 0.40,
      gableStyle: 'copper_truss_mansard',
      hasSteppedGables: true,
      hasDoubleCurve: false,
      hasDormers: true,
      finialStyle: 'escapement_lightning_rod',
    },
    fortificationStyle: {
      wallThicknessM: 2.7,
      parapetHeightM: 5.6,
      merlonStyle: 'dwarven_battered_brass',
      towerShape: 'battered_octagonal',
      hasPortcullis: true,
      hasMachicolations: true,
      outerBarrierType: 'counterweight_drawbridge_wall',
    },
    taxPolicy: {
      baseTaxRate: 0.09,
      tariffRate: 0.12,
      guildTitheRate: 0.06,
      rebuildInvestmentPerTierGold: 490,
    },
    legionOrganization: {
      legionName: '考工学会发条守备团',
      standardCohortSize: 22,
      frontlineUnit: 'clockwork_pike_automaton_handler',
      rangedUnit: 'repeating_arbalest_artificer',
      eliteUnit: 'aether_coil_engineer',
      siegeSpecialty: 'geared_torsion_onager',
      watchCadenceM: 16,
    },
  },
]);

const POLITY_INSTANCE_BY_ANY_ID = new Map();
const POLITY_INSTANCE_LIST = [];

function ensurePolityInstancesInitialized() {
  if (POLITY_INSTANCE_LIST.length > 0) return;
  for (const spec of POLITY_SPECS) {
    const inst = new CinderCrownPolityArchetype({
      ...spec,
      icon: `icon_${spec.id}`,
    });
    POLITY_INSTANCE_LIST.push(inst);
    POLITY_INSTANCE_BY_ANY_ID.set(inst.id, inst);
    POLITY_INSTANCE_BY_ANY_ID.set(inst.canonicalPolityId, inst);
  }
  POLITY_INSTANCE_BY_ANY_ID.set('morningstar', POLITY_INSTANCE_BY_ANY_ID.get('kingdom_morningstar'));
  POLITY_INSTANCE_BY_ANY_ID.set('copperanvil', POLITY_INSTANCE_BY_ANY_ID.get('commonwealth_copperanvil'));
  POLITY_INSTANCE_BY_ANY_ID.set('emerald_bough', POLITY_INSTANCE_BY_ANY_ID.get('concord_emerald_bough'));
  POLITY_INSTANCE_BY_ANY_ID.set('ironthorn', POLITY_INSTANCE_BY_ANY_ID.get('marches_ironthorn'));
  POLITY_INSTANCE_BY_ANY_ID.set('steppe_khanate', POLITY_INSTANCE_BY_ANY_ID.get('neutral_steppe_nomad_khanate'));
  POLITY_INSTANCE_BY_ANY_ID.set('greyharbor_south', POLITY_INSTANCE_BY_ANY_ID.get('kingdom_greyharbor_south'));
  POLITY_INSTANCE_BY_ANY_ID.set('astral_order', POLITY_INSTANCE_BY_ANY_ID.get('neutral_astral_monastic_order'));
  POLITY_INSTANCE_BY_ANY_ID.set('mistfen_coven', POLITY_INSTANCE_BY_ANY_ID.get('neutral_mistfen_apothecary_coven'));
  POLITY_INSTANCE_BY_ANY_ID.set('clockwork_society', POLITY_INSTANCE_BY_ANY_ID.get('neutral_clockwork_relic_expedition'));
}

export function getAllPolityArchetypes() {
  ensurePolityInstancesInitialized();
  return [...POLITY_INSTANCE_LIST];
}

export function resolvePolityArchetype(polityOrId) {
  ensurePolityInstancesInitialized();
  if (polityOrId instanceof PolityNationArchetype) {
    return polityOrId;
  }
  if (polityOrId && typeof polityOrId === 'object' && typeof polityOrId.id === 'string') {
    const found = POLITY_INSTANCE_BY_ANY_ID.get(polityOrId.id);
    if (found) return found;
  }
  if (typeof polityOrId === 'string') {
    const found = POLITY_INSTANCE_BY_ANY_ID.get(polityOrId.trim());
    if (found) return found;
  }
  return POLITY_INSTANCE_LIST[0];
}

/**
 * Stamps a distinctive 3D stepped micro-voxel Heraldic Crest Pillar (`12x28x12` at 0.10m = 1.2m x 2.8m x 1.2m)
 * grounded strictly at y = 0 (`vy = 0`).
 */
function buildPolityHeraldicCrestPillarHandle(spec, ctx = {}) {
  const polity = new CinderCrownPolityArchetype({ ...spec, icon: `icon_${spec.id}` });
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);
  const grid = new MicroVoxelGrid(12, 28, 12, 0.1);

  // 1. Grounded 3-step octagonal/chamfered masonry pedestal (vy = 0..4 -> 0.0m..0.5m)
  grid.box(1, 0, 1, 10, 1, 10, pal.foundationStone, MAT_BUCKET_MATTE);
  grid.set(1, 0, 1, 0); grid.set(10, 0, 1, 0); grid.set(1, 0, 10, 0); grid.set(10, 0, 10, 0);
  grid.set(1, 1, 1, 0); grid.set(10, 1, 1, 0); grid.set(1, 1, 10, 0); grid.set(10, 1, 10, 0);
  grid.box(2, 2, 2, 9, 3, 9, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(3, 4, 3, 8, 4, 8, pal.wallQuoin, MAT_BUCKET_MATTE);

  // 2. Central fluted architectural column shaft (vy = 5..18 -> 0.5m..1.9m)
  grid.box(4, 5, 4, 7, 18, 7, (vx, vy, vz) =>
    (((vx + vy + vz) & 1) === 0 ? pal.wallPrimary : pal.wallSecondary),
    MAT_BUCKET_MATTE
  );
  // Corner timber/stone rib moldings
  for (const cx of [3, 8]) {
    grid.box(cx, 5, 4, cx, 6, 7, pal.wallQuoin, MAT_BUCKET_MATTE);
  }
  grid.box(4, 11, 4, 7, 11, 7, pal.metalAccent, MAT_BUCKET_METAL);
  grid.box(3, 18, 3, 8, 19, 8, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(3, 19, 3, 8, 19, 8, pal.metalAccent, MAT_BUCKET_METAL);

  // 3. Front & rear hanging heraldic banner / shield (z = 8 and z = 3, vy = 8..17)
  const bannerPrimary = pal.bannerPrimary || polity.heraldry.primaryHex;
  const bannerSecondary = pal.bannerSecondary || polity.heraldry.secondaryHex;
  const bannerEmblem = pal.bannerEmblem || polity.heraldry.emblemHex;

  // Crossbar arm at vy = 17
  grid.box(2, 17, 8, 9, 17, 8, pal.timberFrame, MAT_BUCKET_MATTE);
  grid.set(2, 17, 8, pal.metalAccent, MAT_BUCKET_METAL);
  grid.set(9, 17, 8, pal.metalAccent, MAT_BUCKET_METAL);
  // Vertical heraldic cloth banner
  grid.box(4, 8, 8, 7, 16, 8, (vx, vy) =>
    (((vx + vy) & 2) === 0 ? bannerPrimary : bannerSecondary),
    MAT_BUCKET_MATTE
  );
  // Stepped swallowtail bottom tip & central crest emblem on banner
  grid.set(5, 7, 8, bannerPrimary, MAT_BUCKET_MATTE);
  grid.set(6, 7, 8, bannerPrimary, MAT_BUCKET_MATTE);
  grid.box(5, 12, 8, 6, 14, 8, bannerEmblem, MAT_BUCKET_METAL);

  // Rear carved stone shield plaque
  grid.box(4, 11, 3, 7, 16, 3, bannerSecondary, MAT_BUCKET_MATTE);
  grid.box(5, 13, 3, 6, 14, 3, bannerEmblem, MAT_BUCKET_METAL);

  // 4. Polity-specific 3D sculptural capital crest (vy = 20..27 -> 2.0m..2.8m)
  switch (spec.crestSculptKey) {
    case 'sunburst_crown': {
      // Stepped royal crown & dawn sunburst rays
      grid.box(4, 20, 4, 7, 22, 7, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(4, 23, 4, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(7, 23, 4, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(4, 23, 7, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(7, 23, 7, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(5, 23, 5, 6, 26, 6, bannerEmblem, MAT_BUCKET_METAL);
      grid.box(3, 24, 5, 8, 24, 6, bannerEmblem, MAT_BUCKET_METAL);
      break;
    }
    case 'crossed_hammer_anvil': {
      // Heavy stepped dwarven horn-anvil & vertical forge hammer
      grid.box(3, 20, 4, 8, 22, 7, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.box(2, 22, 5, 9, 23, 6, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.box(5, 24, 5, 6, 26, 6, pal.timberFrame, MAT_BUCKET_MATTE);
      grid.box(4, 26, 5, 7, 27, 6, pal.metalAccent, MAT_BUCKET_METAL);
      break;
    }
    case 'heartwood_bough_moon': {
      // Living heartwood twin bough arch & luminous moonstone core
      grid.box(4, 20, 5, 4, 25, 6, pal.timberFrame, MAT_BUCKET_MATTE);
      grid.box(7, 20, 5, 7, 25, 6, pal.timberFrame, MAT_BUCKET_MATTE);
      grid.box(3, 22, 5, 3, 24, 6, pal.mossHex, MAT_BUCKET_MATTE);
      grid.box(8, 22, 5, 8, 24, 6, pal.mossHex, MAT_BUCKET_MATTE);
      grid.box(4, 25, 5, 7, 26, 6, pal.mossHex, MAT_BUCKET_MATTE);
      grid.box(5, 22, 5, 6, 24, 6, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);
      break;
    }
    case 'iron_halberd_tower': {
      // Spiked northern bastion turret & iron halberd crest
      grid.box(3, 20, 3, 8, 22, 8, pal.foundationStone, MAT_BUCKET_MATTE);
      grid.set(3, 23, 3, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.set(8, 23, 3, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.set(3, 23, 8, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.set(8, 23, 8, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.box(5, 23, 5, 6, 27, 6, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.box(4, 25, 5, 7, 26, 6, pal.metalAccent, MAT_BUCKET_METAL);
      break;
    }
    case 'golden_horn_standard': {
      // Steppe khanate carved birch plinth with sweeping golden horn & tugh spire
      grid.box(4, 20, 4, 7, 21, 7, pal.timberPlank, MAT_BUCKET_MATTE);
      grid.box(3, 21, 5, 3, 24, 6, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(8, 21, 5, 8, 24, 6, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(2, 24, 5, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(9, 24, 5, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(5, 22, 5, 6, 27, 6, bannerEmblem, MAT_BUCKET_METAL);
      break;
    }
    case 'anchor_compass_crest': {
      // Naval anchor flukes, stock & brass compass finial
      grid.box(5, 20, 5, 6, 26, 6, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.box(3, 21, 5, 8, 21, 6, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.set(3, 22, 5, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(8, 22, 5, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(4, 24, 5, 7, 24, 6, pal.timberFrame, MAT_BUCKET_MATTE);
      grid.box(5, 26, 5, 6, 27, 6, pal.metalAccent, MAT_BUCKET_METAL);
      break;
    }
    case 'octagram_astrolabe': {
      // Stepped square-octagram brass astrolabe frame & starfall crystal core
      grid.box(4, 20, 5, 7, 20, 6, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(3, 21, 5, 3, 24, 6, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(8, 21, 5, 8, 24, 6, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(4, 25, 5, 7, 25, 6, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(5, 22, 5, 6, 23, 6, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);
      grid.box(5, 26, 5, 6, 27, 6, pal.metalAccent, MAT_BUCKET_METAL);
      break;
    }
    case 'herb_gourd_lantern': {
      // Stepped apothecary double-gourd vessel & glowing marsh herb lantern
      grid.box(4, 20, 4, 7, 22, 7, pal.mossHex, MAT_BUCKET_MATTE);
      grid.box(5, 23, 5, 6, 23, 6, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(4, 24, 4, 7, 25, 7, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);
      grid.box(5, 26, 5, 6, 27, 6, pal.timberFrame, MAT_BUCKET_MATTE);
      break;
    }
    case 'stepped_cog_caliper':
    default: {
      // Stepped 8-tooth cogwheel crest & brass caliper spire
      grid.box(4, 21, 5, 7, 24, 6, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(3, 22, 5, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.set(8, 22, 5, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.set(3, 23, 6, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.set(8, 23, 6, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.box(5, 20, 5, 6, 20, 6, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.box(5, 25, 5, 6, 27, 6, pal.metalAccent, MAT_BUCKET_METAL);
      break;
    }
  }

  // Weathering / ruin variations while preserving 100% ground support at vy = 0
  if (state === PROSPERITY_STATES.WEATHERED) {
    grid.set(2, 2, 8, pal.mossHex, MAT_BUCKET_MATTE);
    grid.set(2, 3, 8, pal.mossHex, MAT_BUCKET_MATTE);
    grid.set(3, 4, 7, pal.vineHex, MAT_BUCKET_MATTE);
  } else if (state === PROSPERITY_STATES.RUINED) {
    grid.box(5, 25, 4, 8, 27, 8, 0);
    grid.set(2, 0, 9, pal.rubbleStone, MAT_BUCKET_MATTE);
    grid.set(9, 0, 2, pal.rubbleStone, MAT_BUCKET_MATTE);
  } else if (state === PROSPERITY_STATES.PROSPEROUS) {
    const flower = (pal.flowerPalette && pal.flowerPalette[0]) || 0xd4a94e;
    grid.set(2, 4, 8, pal.mossHex, MAT_BUCKET_MATTE);
    grid.set(9, 4, 8, flower, MAT_BUCKET_MATTE);
  }

  grid.pruneFloatingVoxels();

  return buildGreedyVoxelAssetHandle(spec.id, grid, ctx, {
    yOffset: 0,
    maxBuckets: 2,
    materialKeys: {
      matte: 'mat_c1_settle_heraldic_matte',
      metal: 'mat_c1_settle_heraldic_metal',
    },
  });
}

export const POLITY_ENTRIES = Object.freeze(
  POLITY_SPECS.map((spec) => {
    const bounds = {
      min: { x: -0.6, y: 0, z: -0.6 },
      max: { x: 0.6, y: 2.8, z: 0.6 },
    };
    const collider = makeAabbCollider(
      `${spec.id}_col_pillar`,
      spec.id,
      { x: -0.5, y: 0, z: -0.5 },
      { x: 0.5, y: 2.8, z: 0.5 },
      0,
      false
    );
    return Object.freeze({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      category: 'prop',
      domain: 'settlement_layouts',
      baseClass: 'PolityNationArchetype',
      tags: [...spec.tags],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      bounds,
      colliders: [collider],
      interactionSockets: [
        makeInteractionSocket({
          id: `${spec.id}_sock_heraldry`,
          entityId: spec.id,
          floorId: 0,
          actionId: 'inspect_polity_heraldry',
          approachPos: { x: 0, y: 0, z: 1.1 },
          contactPos: { x: 0, y: 0, z: 0.75 },
          exitPos: { x: 0, y: 0, z: 1.2 },
          approachRadius: 1.0,
        }),
      ],
      budget: {
        category: 'prop',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 48,
        maxVertices: 3200,
        declaredVertices: 1600,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: ['mat_c1_settle_heraldic_matte', 'mat_c1_settle_heraldic_metal'],
        instanced: false,
        voxelSizeMeters: 0.1,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(
        spec.id,
        'mat_c1_settle_heraldic_matte',
        'mat_c1_settle_heraldic_metal',
        { outputSizePx: 96, bakeResolutionPx: 256 }
      ),
      createInstance: () => new CinderCrownPolityArchetype({ ...spec, icon: `icon_${spec.id}` }),
      buildVisual: (ctx = {}) => buildPolityHeraldicCrestPillarHandle(spec, ctx),
    });
  })
);
