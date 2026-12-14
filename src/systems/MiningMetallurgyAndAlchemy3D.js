/**
 * src/systems/MiningMetallurgyAndAlchemy3D.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) - V19 R4-06
 * Three Hardcore Physical Production Pillars:
 *   1. Mining & Geological Causality (`MINERAL_VEINS_24_CATALOG`, `MiningAndGeologyDirector3D`):
 *      - 24 geologically placed 3D micro-voxel mineral veins & crystal clusters across alpine cliffs,
 *        quarries, coastal sea caves, and sparse subterranean F1~F6 strata.
 *      - On-site pickaxe mining gate (`<= 3.2m`, requires equipped pickaxe), 3-stage 3D micro-voxel
 *        depletion mesh transition (`intact_full -> cracked_half -> depleted_bedrock`), and 2~4 game-day
 *        natural geological regeneration.
 *   2. Blast-Furnace Metallurgy & Alloy Casting (`METALLURGY_CASTING_16_CATALOG`, `MetallurgySmeltingDirector3D`):
 *      - Strict on-site physical facility gate (`<= 3.6m` beside Royal Foundry, Town Blacksmith Blast Furnace,
 *        Dwarven Geothermal Smelter, or Leased Workshop Furnace).
 *      - 4-Step real metallurgy workflow: (1) Ore crushing & beneficiation -> (2) Charcoal/Anthracite fuel &
 *        Limestone/Borax/Soda-Ash flux charging -> (3) Bellows pumping across 4 thermal zones (`650C`, `1080C`,
 *        `1380C`, `1620C`) -> (4) Crucible sand-mold casting into 16 ingots, sword blanks, ship rivets,
 *        horseshoes, gilded silverware blanks, and silica-sand clear glass apothecary vials.
 *   3. Herbal Grinding, Retort Distillation & 36-Color Dye Making (`ALCHEMY_68_RECIPES_CATALOG`,
 *      `CRAFTABLE_GARMENT_DYES_36`, `AlchemyAndDyeDistilleryDirector3D`):
 *      - Strict on-site physical facility gate (`<= 3.6m` beside City Apothecary, Subterranean Myconid
 *        Herb Bench, or Leased Premises Alchemy Table).
 *      - 3-Step workflow: (1) Botanical/floral/mineral/small-fauna gland sorting -> (2) Bluestone mortar
 *        grinding or gentle drying -> (3) Base solvent extraction & glass alembic retort distillation
 *        producing 68 bounded D&D 5e items (20 medical/exploration remedies + 12 tactical blade oils &
 *        sapper tools + 36 natural plant & mineral garment dyes aligned 1:1 with WardrobeFashionAndDyeSystem3D).
 *
 * Strict Engineering & Style Invariants:
 * - ZERO Unicode Emoji characters anywhere in code, strings, or comments.
 * - ZERO spaced middle-dots anywhere in code, strings, or comments.
 * - ZERO smooth Three.js geometry primitives — 100% stepped greedy-merged micro-voxel BufferGeometry.
 */

import * as THREE from 'three';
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
 * 1. Core Physical Constants, Pickaxe Tiers & Facility Proximity Gates
 * ========================================================================== */

export const VEIN_VOXEL_SIZE = 0.042;
export const FURNACE_VOXEL_SIZE = 0.044;
export const ALCHEMY_BENCH_VOXEL_SIZE = 0.032;

export const MAX_MINING_STRIKE_DISTANCE_M = 3.2;
export const MAX_FACILITY_INTERACTION_DISTANCE_M = 3.6;

export const VEIN_DEPLETION_STAGES = Object.freeze({
  INTACT_FULL: 'intact_full',
  CRACKED_HALF: 'cracked_half',
  DEPLETED_BEDROCK: 'depleted_bedrock',
});

export const PICKAXE_TIERS = Object.freeze({
  bronze_pickaxe: Object.freeze({ id: 'bronze_pickaxe', nameZh: '青铜矿镐', hardnessRank: 1, strikesPerStage: 2 }),
  iron_pickaxe: Object.freeze({ id: 'iron_pickaxe', nameZh: '精铁矿镐', hardnessRank: 2, strikesPerStage: 2 }),
  steel_pickaxe: Object.freeze({ id: 'steel_pickaxe', nameZh: '百炼钢镐', hardnessRank: 3, strikesPerStage: 1 }),
  mithril_pickaxe: Object.freeze({ id: 'mithril_pickaxe', nameZh: '秘银重镐', hardnessRank: 4, strikesPerStage: 1 }),
});

export const METALLURGY_FACILITY_TYPES = Object.freeze({
  royal_capital_foundry: Object.freeze({
    id: 'royal_capital_foundry',
    nameZh: '王都冶金铸造坊高炉',
    maxTempC: 1680,
  }),
  town_blacksmith_blast_furnace: Object.freeze({
    id: 'town_blacksmith_blast_furnace',
    nameZh: '城镇铁匠鼓风高炉',
    maxTempC: 1460,
  }),
  dwarven_geothermal_smelter: Object.freeze({
    id: 'dwarven_geothermal_smelter',
    nameZh: '矮人矿站地热熔炉',
    maxTempC: 1720,
  }),
  leased_workshop_furnace: Object.freeze({
    id: 'leased_workshop_furnace',
    nameZh: '租屋工坊自置熔炉',
    maxTempC: 1650,
  }),
});

export const ALCHEMY_FACILITY_TYPES = Object.freeze({
  city_apothecary_shop: Object.freeze({
    id: 'city_apothecary_shop',
    nameZh: '城邦百草炼金药铺蒸馏台',
  }),
  subterranean_myconid_herb_bench: Object.freeze({
    id: 'subterranean_myconid_herb_bench',
    nameZh: '地下蕈人药圃青石研磨台',
  }),
  leased_premises_alchemy_table: Object.freeze({
    id: 'leased_premises_alchemy_table',
    nameZh: '租屋自置玻璃曲颈甑炼药台',
  }),
});

export const FURNACE_THERMAL_ZONES = Object.freeze({
  low_650c: Object.freeze({
    id: 'low_650c',
    nameZh: '低温熔锡铅温区',
    targetTempC: 650,
    minTempC: 580,
    maxTempC: 760,
  }),
  mid_1080c: Object.freeze({
    id: 'mid_1080c',
    nameZh: '中温铜金银合金温区',
    targetTempC: 1080,
    minTempC: 960,
    maxTempC: 1190,
  }),
  high_1380c: Object.freeze({
    id: 'high_1380c',
    nameZh: '高温钢铁与烧制玻璃温区',
    targetTempC: 1380,
    minTempC: 1280,
    maxTempC: 1490,
  }),
  extreme_1620c: Object.freeze({
    id: 'extreme_1620c',
    nameZh: '极高温地热魔晶焰秘银山铜温区',
    targetTempC: 1620,
    minTempC: 1550,
    maxTempC: 1730,
  }),
});

export const ALCHEMY_BASE_SOLVENTS = Object.freeze({
  solvent_mountain_spring_water: Object.freeze({
    id: 'solvent_mountain_spring_water',
    nameZh: '山泉净水',
    acquisitionZh: '高山溪流、村落石井取水或杂货铺购置',
  }),
  solvent_distilled_grain_spirit: Object.freeze({
    id: 'solvent_distilled_grain_spirit',
    nameZh: '蒸馏烈酒酒精',
    acquisitionZh: '城镇酒馆购置麦酒二次蒸馏或药铺采购',
  }),
  solvent_linseed_oil: Object.freeze({
    id: 'solvent_linseed_oil',
    nameZh: '冷榨亚麻籽油',
    acquisitionZh: '农庄种植亚麻压榨或集市粮油摊购置',
  }),
  solvent_beeswax_salve_base: Object.freeze({
    id: 'solvent_beeswax_salve_base',
    nameZh: '蜂蜡膏基',
    acquisitionZh: '野外蜂巢/农庄养蜂采集蜂蜡文火融化',
  }),
});

/* ============================================================================
 * 2. 24 Geologically Grounded Mineral Veins Catalog (`MINERAL_VEINS_24_CATALOG`)
 * ========================================================================== */

export const MINERAL_VEINS_24_CATALOG = Object.freeze([
  // A. Metallic Ores (8)
  Object.freeze({
    id: 'vein_cuprite_copper',
    nameZh: '赤铜矿脉',
    category: 'metallic_ore',
    geologyHabitats: Object.freeze(['alpine_cliff', 'open_quarry', 'subterranean_f1']),
    minPickaxeRank: 1,
    primaryItemId: 'ore_cuprite_copper',
    primaryItemNameZh: '赤铜原矿',
    companionItemId: 'pigment_ore_malachite',
    companionChance: 0.25,
    regenDaysMin: 2.0,
    regenDaysMax: 3.0,
    bedrockHex: 0x6e645b,
    orePrimaryHex: 0xb85d38,
    oreAccentHex: 0x569478,
    crystalMorph: 'banded_seam',
    matFlag: MAT_METAL,
  }),
  Object.freeze({
    id: 'vein_cassiterite_tin',
    nameZh: '锡石矿脉',
    category: 'metallic_ore',
    geologyHabitats: Object.freeze(['granite_gorge', 'open_quarry', 'coastal_cliff']),
    minPickaxeRank: 1,
    primaryItemId: 'ore_cassiterite_tin',
    primaryItemNameZh: '锡石原矿',
    companionItemId: 'mineral_quartz_silica_sand',
    companionChance: 0.3,
    regenDaysMin: 2.0,
    regenDaysMax: 3.0,
    bedrockHex: 0x767470,
    orePrimaryHex: 0x8f8a82,
    oreAccentHex: 0xbac0c6,
    crystalMorph: 'nodule_seam',
    matFlag: MAT_METAL,
  }),
  Object.freeze({
    id: 'vein_hematite_iron',
    nameZh: '褐铁赤铁矿脉',
    category: 'metallic_ore',
    geologyHabitats: Object.freeze(['alpine_cliff', 'open_quarry', 'subterranean_f1', 'subterranean_f2']),
    minPickaxeRank: 1,
    primaryItemId: 'ore_hematite_iron',
    primaryItemNameZh: '褐铁赤铁原矿',
    companionItemId: 'pigment_ore_red_ochre',
    companionChance: 0.3,
    regenDaysMin: 2.2,
    regenDaysMax: 3.4,
    bedrockHex: 0x5c534d,
    orePrimaryHex: 0x6e3228,
    oreAccentHex: 0x484c52,
    crystalMorph: 'banded_seam',
    matFlag: MAT_METAL,
  }),
  Object.freeze({
    id: 'vein_galena_sphalerite',
    nameZh: '方铅闪锌矿',
    category: 'metallic_ore',
    geologyHabitats: Object.freeze(['karst_fissure', 'subterranean_f1', 'subterranean_f2']),
    minPickaxeRank: 2,
    primaryItemId: 'ore_galena_sphalerite',
    primaryItemNameZh: '方铅闪锌伴生矿',
    companionItemId: 'ore_native_silver',
    companionChance: 0.18,
    regenDaysMin: 2.4,
    regenDaysMax: 3.5,
    bedrockHex: 0x56595e,
    orePrimaryHex: 0x6a7380,
    oreAccentHex: 0x8a643b,
    crystalMorph: 'cubic_cluster',
    matFlag: MAT_METAL,
  }),
  Object.freeze({
    id: 'vein_native_silver',
    nameZh: '自然白银脉',
    category: 'metallic_ore',
    geologyHabitats: Object.freeze(['alpine_cliff', 'subterranean_f2', 'subterranean_f3']),
    minPickaxeRank: 2,
    primaryItemId: 'ore_native_silver',
    primaryItemNameZh: '自然白银矿石',
    companionItemId: 'ore_galena_sphalerite',
    companionChance: 0.25,
    regenDaysMin: 2.8,
    regenDaysMax: 3.8,
    bedrockHex: 0x61666e,
    orePrimaryHex: 0xcfd8e2,
    oreAccentHex: 0xf0f5fa,
    crystalMorph: 'banded_seam',
    matFlag: MAT_METAL,
  }),
  Object.freeze({
    id: 'vein_auriferous_quartz_gold',
    nameZh: '砂金狗头金石英脉',
    category: 'metallic_ore',
    geologyHabitats: Object.freeze(['alpine_cliff', 'river_terrace', 'subterranean_f3', 'subterranean_f4']),
    minPickaxeRank: 2,
    primaryItemId: 'ore_gold_quartz',
    primaryItemNameZh: '含金石英狗头金矿',
    companionItemId: 'mineral_quartz_silica_sand',
    companionChance: 0.4,
    regenDaysMin: 3.0,
    regenDaysMax: 4.0,
    bedrockHex: 0x80796e,
    orePrimaryHex: 0xe6b83c,
    oreAccentHex: 0xf4efe6,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_METAL,
  }),
  Object.freeze({
    id: 'vein_deepwell_mithril',
    nameZh: '深井秘银晶脉',
    category: 'metallic_ore',
    geologyHabitats: Object.freeze(['subterranean_f4', 'subterranean_f5']),
    minPickaxeRank: 3,
    primaryItemId: 'ore_deepwell_mithril',
    primaryItemNameZh: '深井秘银晶矿',
    companionItemId: 'gem_fluorite_glow',
    companionChance: 0.25,
    regenDaysMin: 3.4,
    regenDaysMax: 4.0,
    bedrockHex: 0x3b4654,
    orePrimaryHex: 0x7fd8f5,
    oreAccentHex: 0xdcf7ff,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_METAL,
    emissiveTips: true,
  }),
  Object.freeze({
    id: 'vein_mantle_orichalcum',
    nameZh: '地幔山铜原石',
    category: 'metallic_ore',
    geologyHabitats: Object.freeze(['volcanic_rift', 'subterranean_f5', 'subterranean_f6']),
    minPickaxeRank: 3,
    primaryItemId: 'ore_mantle_orichalcum',
    primaryItemNameZh: '地幔山铜原石',
    companionItemId: 'mineral_obsidian_shard',
    companionChance: 0.35,
    regenDaysMin: 3.6,
    regenDaysMax: 4.0,
    bedrockHex: 0x362826,
    orePrimaryHex: 0xe87a38,
    oreAccentHex: 0xffc45c,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_METAL,
    emissiveTips: true,
  }),

  // B. Fuels, Metallurgical Fluxes & Chemical Minerals (8)
  Object.freeze({
    id: 'vein_anthracite_coal',
    nameZh: '无烟煤矿层',
    category: 'fuel_flux_chemical',
    geologyHabitats: Object.freeze(['open_quarry', 'sedimentary_bluff', 'subterranean_f1', 'subterranean_f3']),
    minPickaxeRank: 1,
    primaryItemId: 'fuel_anthracite_coal',
    primaryItemNameZh: '无烟精煤块',
    companionItemId: 'mineral_native_sulfur',
    companionChance: 0.15,
    regenDaysMin: 2.0,
    regenDaysMax: 2.8,
    bedrockHex: 0x5e5a55,
    orePrimaryHex: 0x1e2024,
    oreAccentHex: 0x343840,
    crystalMorph: 'banded_seam',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_limestone_flux',
    nameZh: '石灰石岩脉',
    category: 'fuel_flux_chemical',
    geologyHabitats: Object.freeze(['open_quarry', 'karst_fissure', 'coastal_cliff']),
    minPickaxeRank: 1,
    primaryItemId: 'flux_limestone_chunk',
    primaryItemNameZh: '石灰石助熔块',
    companionItemId: 'pigment_ore_white_chalk',
    companionChance: 0.3,
    regenDaysMin: 2.0,
    regenDaysMax: 2.6,
    bedrockHex: 0x9c9689,
    orePrimaryHex: 0xcfc8b8,
    oreAccentHex: 0xe6e0d2,
    crystalMorph: 'nodule_seam',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_quartz_silica_sand',
    nameZh: '石英硅砂脉',
    category: 'fuel_flux_chemical',
    geologyHabitats: Object.freeze(['coastal_sea_cave', 'river_terrace', 'open_quarry']),
    minPickaxeRank: 1,
    primaryItemId: 'mineral_quartz_silica_sand',
    primaryItemNameZh: '高纯石英硅砂',
    companionItemId: 'flux_limestone_chunk',
    companionChance: 0.25,
    regenDaysMin: 2.0,
    regenDaysMax: 2.6,
    bedrockHex: 0x948c7e,
    orePrimaryHex: 0xeae6dc,
    oreAccentHex: 0xffffff,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_native_brimstone_sulfur',
    nameZh: '天然硫磺晶',
    category: 'fuel_flux_chemical',
    geologyHabitats: Object.freeze(['volcanic_rift', 'subterranean_f3', 'subterranean_f4']),
    minPickaxeRank: 1,
    primaryItemId: 'mineral_native_sulfur',
    primaryItemNameZh: '天然硫磺晶块',
    companionItemId: 'mineral_obsidian_shard',
    companionChance: 0.2,
    regenDaysMin: 2.2,
    regenDaysMax: 3.2,
    bedrockHex: 0x524840,
    orePrimaryHex: 0xdcc838,
    oreAccentHex: 0xf5ea78,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_cavern_saltpeter_frost',
    nameZh: '洞穴硝石霜',
    category: 'fuel_flux_chemical',
    geologyHabitats: Object.freeze(['coastal_sea_cave', 'subterranean_f1', 'subterranean_f2']),
    minPickaxeRank: 1,
    primaryItemId: 'mineral_saltpeter_frost',
    primaryItemNameZh: '洞穴硝石晶霜',
    companionItemId: 'flux_limestone_chunk',
    companionChance: 0.25,
    regenDaysMin: 2.0,
    regenDaysMax: 3.0,
    bedrockHex: 0x54504c,
    orePrimaryHex: 0xe3e7eb,
    oreAccentHex: 0xc6cfd6,
    crystalMorph: 'nodule_seam',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_halite_rock_salt',
    nameZh: '岩盐晶块',
    category: 'fuel_flux_chemical',
    geologyHabitats: Object.freeze(['coastal_sea_cave', 'arid_salt_bluff', 'subterranean_f2']),
    minPickaxeRank: 1,
    primaryItemId: 'mineral_halite_rock_salt',
    primaryItemNameZh: '天然岩盐与纯碱晶',
    companionItemId: 'flux_borax_crystal',
    companionChance: 0.35,
    regenDaysMin: 2.0,
    regenDaysMax: 2.8,
    bedrockHex: 0x7c7066,
    orePrimaryHex: 0xf2dcd4,
    oreAccentHex: 0xfaf2ee,
    crystalMorph: 'cubic_cluster',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_obsidian_glass_seam',
    nameZh: '黑曜石岩脉',
    category: 'fuel_flux_chemical',
    geologyHabitats: Object.freeze(['volcanic_rift', 'alpine_cliff', 'subterranean_f4']),
    minPickaxeRank: 2,
    primaryItemId: 'mineral_obsidian_shard',
    primaryItemNameZh: '黑曜石原片',
    companionItemId: 'mineral_native_sulfur',
    companionChance: 0.22,
    regenDaysMin: 2.5,
    regenDaysMax: 3.6,
    bedrockHex: 0x3b3538,
    orePrimaryHex: 0x18151f,
    oreAccentHex: 0x3d2e4f,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_METAL,
  }),
  Object.freeze({
    id: 'vein_borax_evaporite',
    nameZh: '天然硼砂晶脉',
    category: 'fuel_flux_chemical',
    geologyHabitats: Object.freeze(['arid_salt_bluff', 'volcanic_rift', 'subterranean_f3']),
    minPickaxeRank: 1,
    primaryItemId: 'flux_borax_crystal',
    primaryItemNameZh: '天然硼砂助熔晶',
    companionItemId: 'mineral_halite_rock_salt',
    companionChance: 0.3,
    regenDaysMin: 2.0,
    regenDaysMax: 3.0,
    bedrockHex: 0x7d756b,
    orePrimaryHex: 0xdfe6e8,
    oreAccentHex: 0xf7fbfc,
    crystalMorph: 'cubic_cluster',
    matFlag: MAT_MATTE,
  }),

  // C. Gemstones & Natural Mineral Pigment Ores (8 -> Total 24)
  Object.freeze({
    id: 'vein_malachite_green',
    nameZh: '孔雀石颜料矿',
    category: 'gem_and_pigment',
    geologyHabitats: Object.freeze(['alpine_cliff', 'open_quarry', 'subterranean_f1']),
    minPickaxeRank: 1,
    primaryItemId: 'pigment_ore_malachite',
    primaryItemNameZh: '孔雀石翠绿原石',
    companionItemId: 'ore_cuprite_copper',
    companionChance: 0.35,
    regenDaysMin: 2.2,
    regenDaysMax: 3.2,
    bedrockHex: 0x615c54,
    orePrimaryHex: 0x228b5b,
    oreAccentHex: 0x5cd69c,
    crystalMorph: 'nodule_seam',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_lapis_lazuli_blue',
    nameZh: '青金石颜料矿',
    category: 'gem_and_pigment',
    geologyHabitats: Object.freeze(['alpine_cliff', 'subterranean_f2', 'subterranean_f3']),
    minPickaxeRank: 2,
    primaryItemId: 'pigment_ore_lapis_lazuli',
    primaryItemNameZh: '青金石群青原石',
    companionItemId: 'flux_limestone_chunk',
    companionChance: 0.25,
    regenDaysMin: 2.5,
    regenDaysMax: 3.6,
    bedrockHex: 0x6e6c68,
    orePrimaryHex: 0x1e4494,
    oreAccentHex: 0xd9af48,
    crystalMorph: 'cubic_cluster',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_cinnabar_vermilion',
    nameZh: '朱砂辰砂矿',
    category: 'gem_and_pigment',
    geologyHabitats: Object.freeze(['karst_fissure', 'volcanic_rift', 'subterranean_f3']),
    minPickaxeRank: 2,
    primaryItemId: 'pigment_ore_cinnabar',
    primaryItemNameZh: '朱砂辰砂原石',
    companionItemId: 'mineral_native_sulfur',
    companionChance: 0.2,
    regenDaysMin: 2.5,
    regenDaysMax: 3.5,
    bedrockHex: 0x5c4f4b,
    orePrimaryHex: 0xc42828,
    oreAccentHex: 0xf0564a,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_ochre_nodule',
    nameZh: '赭石颜料团块',
    category: 'gem_and_pigment',
    geologyHabitats: Object.freeze(['open_quarry', 'river_terrace', 'coastal_cliff']),
    minPickaxeRank: 1,
    primaryItemId: 'pigment_ore_red_ochre',
    primaryItemNameZh: '红黄赭石团块',
    companionItemId: 'ore_hematite_iron',
    companionChance: 0.28,
    regenDaysMin: 2.0,
    regenDaysMax: 2.8,
    bedrockHex: 0x756352,
    orePrimaryHex: 0xb55e2d,
    oreAccentHex: 0xd99438,
    crystalMorph: 'nodule_seam',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_amethyst_geode',
    nameZh: '紫水晶簇',
    category: 'gem_and_pigment',
    geologyHabitats: Object.freeze(['alpine_cliff', 'subterranean_f2', 'subterranean_f4']),
    minPickaxeRank: 2,
    primaryItemId: 'gem_amethyst_crystal',
    primaryItemNameZh: '紫水晶原簇',
    companionItemId: 'mineral_quartz_silica_sand',
    companionChance: 0.3,
    regenDaysMin: 2.8,
    regenDaysMax: 3.8,
    bedrockHex: 0x4d4752,
    orePrimaryHex: 0x7c3aed,
    oreAccentHex: 0xc4b5fd,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_fluorite_noctilucent',
    nameZh: '萤石夜光晶',
    category: 'gem_and_pigment',
    geologyHabitats: Object.freeze(['coastal_sea_cave', 'subterranean_f1', 'subterranean_f2', 'subterranean_f3']),
    minPickaxeRank: 1,
    primaryItemId: 'gem_fluorite_glow',
    primaryItemNameZh: '萤石夜光晶簇',
    companionItemId: 'flux_limestone_chunk',
    companionChance: 0.25,
    regenDaysMin: 2.4,
    regenDaysMax: 3.4,
    bedrockHex: 0x3b4a4c,
    orePrimaryHex: 0x38d9a9,
    oreAccentHex: 0xa3f7df,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_EMISSIVE,
    emissiveTips: true,
  }),
  Object.freeze({
    id: 'vein_imperial_topaz',
    nameZh: '黄玉晶脉',
    category: 'gem_and_pigment',
    geologyHabitats: Object.freeze(['alpine_cliff', 'granite_gorge', 'subterranean_f4']),
    minPickaxeRank: 2,
    primaryItemId: 'gem_topaz_amber',
    primaryItemNameZh: '金黄玉原晶',
    companionItemId: 'mineral_quartz_silica_sand',
    companionChance: 0.25,
    regenDaysMin: 2.8,
    regenDaysMax: 3.8,
    bedrockHex: 0x695d4f,
    orePrimaryHex: 0xe59f24,
    oreAccentHex: 0xffe082,
    crystalMorph: 'spired_cluster',
    matFlag: MAT_MATTE,
  }),
  Object.freeze({
    id: 'vein_chalk_calcite',
    nameZh: '白垩石层',
    category: 'gem_and_pigment',
    geologyHabitats: Object.freeze(['coastal_cliff', 'coastal_sea_cave', 'open_quarry']),
    minPickaxeRank: 1,
    primaryItemId: 'pigment_ore_white_chalk',
    primaryItemNameZh: '高纯白垩石块',
    companionItemId: 'flux_limestone_chunk',
    companionChance: 0.35,
    regenDaysMin: 2.0,
    regenDaysMax: 2.6,
    bedrockHex: 0xbab5aa,
    orePrimaryHex: 0xf0ede6,
    oreAccentHex: 0xffffff,
    crystalMorph: 'nodule_seam',
    matFlag: MAT_MATTE,
  }),
]);

export const MINERAL_VEINS_BY_ID = Object.freeze(
  Object.fromEntries(MINERAL_VEINS_24_CATALOG.map((v) => [v.id, v]))
);

/* ============================================================================
 * 3. Pure Stepped Greedy Micro-Voxel Sculptors (Veins x 3 Stages, Furnace, Bench)
 * ========================================================================== */

const PRODUCTION_VOXEL_PROTOTYPE_CACHE = new Map();
let sharedProdPbrMat = null;
let sharedProdEmissiveMat = null;

function getSharedProductionMaterials() {
  if (!sharedProdPbrMat) {
    sharedProdPbrMat = createVoxelPBRMaterial({ roughness: 0.78, metalness: 0.12 });
  }
  if (!sharedProdEmissiveMat) {
    sharedProdEmissiveMat = createVoxelEmissiveMaterial({ emissiveIntensity: 1.45 });
  }
  return { pbrMaterial: sharedProdPbrMat, emissiveMaterial: sharedProdEmissiveMat };
}

function buildCachedProductionVoxelGroup(cacheKey, voxelSize, originOffset, volumeBuilder) {
  let proto = PRODUCTION_VOXEL_PROTOTYPE_CACHE.get(cacheKey);
  if (!proto) {
    const vol = volumeBuilder();
    proto = buildGreedyVoxelGeometry(vol, voxelSize, originOffset);
    proto.geometry.userData = {
      ...(proto.geometry.userData || {}),
      isGreedyMicroVoxel: true,
      isSharedProductionPrototype: true,
      cacheKey,
    };
    if (proto.emissiveGeometry) {
      proto.emissiveGeometry.userData = {
        ...(proto.emissiveGeometry.userData || {}),
        isGreedyMicroVoxel: true,
        isSharedProductionPrototype: true,
        cacheKey: `${cacheKey}:emissive`,
      };
    }
    PRODUCTION_VOXEL_PROTOTYPE_CACHE.set(cacheKey, proto);
  }

  const mats = getSharedProductionMaterials();
  const group = new THREE.Group();
  const solidMesh = new THREE.Mesh(proto.geometry, mats.pbrMaterial);
  solidMesh.castShadow = true;
  solidMesh.receiveShadow = true;
  solidMesh.name = 'voxel_solid';
  group.add(solidMesh);

  if (proto.emissiveGeometry) {
    const emMesh = new THREE.Mesh(proto.emissiveGeometry, mats.emissiveMaterial);
    emMesh.name = 'voxel_emissive';
    group.add(emMesh);
  }

  group.userData.voxelStats = proto.stats;
  group.userData.isPureMicroVoxelGroup = true;
  return group;
}

export function buildMineralVeinMesh3D(
  veinId,
  stage = VEIN_DEPLETION_STAGES.INTACT_FULL,
  voxelSize = VEIN_VOXEL_SIZE
) {
  const spec = MINERAL_VEINS_BY_ID[veinId];
  if (!spec) {
    throw new Error(`Unknown mineral veinId: ${veinId}`);
  }
  const normStage =
    stage === VEIN_DEPLETION_STAGES.CRACKED_HALF || stage === VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK
      ? stage
      : VEIN_DEPLETION_STAGES.INTACT_FULL;

  const key = `vein:${spec.id}:${normStage}:${voxelSize}`;
  const group = buildCachedProductionVoxelGroup(
    key,
    voxelSize,
    { x: -12 * voxelSize, y: 0, z: -12 * voxelSize },
    () => {
      const vol = new MicroVoxelVolume(25, 22, 25);
      const rockDark = Math.max(0x111111, spec.bedrockHex - 0x141414);
      // Base stepped bedrock outcrop mound
      vol.ellipsoid(12, 2, 12, 10.5, 4.2, 10.0, spec.bedrockHex, MAT_MATTE);
      if (normStage !== VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK) {
        const heightScale = normStage === VEIN_DEPLETION_STAGES.INTACT_FULL ? 1.0 : 0.56;
        const maxRockY = Math.round(11 * heightScale) + 3;
        vol.ellipsoid(12, 5, 12, 8.2, maxRockY - 2, 7.8, spec.bedrockHex, MAT_MATTE);
        vol.ellipsoid(15, 4, 10, 5.4, Math.max(3, maxRockY - 4), 5.2, rockDark, MAT_MATTE);

        const tipFlag = spec.emissiveTips ? MAT_EMISSIVE : spec.matFlag;
        if (spec.crystalMorph === 'spired_cluster') {
          const spires =
            normStage === VEIN_DEPLETION_STAGES.INTACT_FULL
              ? [
                  [12, 12, 3, 18, 2.6],
                  [8, 13, 3, 15, 2.2],
                  [16, 14, 3, 14, 2.1],
                  [10, 9, 3, 13, 1.9],
                  [15, 9, 3, 12, 1.8],
                ]
              : [
                  [12, 12, 3, 10, 2.4],
                  [8, 13, 3, 9, 2.0],
                  [16, 14, 3, 8, 1.8],
                ];
          for (const [cx, cz, y0, y1, rad] of spires) {
            vol.cylinder(cx, cz, y0, y1 - 2, rad, Math.max(1.0, rad * 0.55), spec.orePrimaryHex, spec.matFlag);
            vol.cylinder(cx, cz, y1 - 2, y1, Math.max(1.0, rad * 0.55), 0.7, spec.oreAccentHex, tipFlag);
          }
        } else if (spec.crystalMorph === 'cubic_cluster') {
          const cubes =
            normStage === VEIN_DEPLETION_STAGES.INTACT_FULL
              ? [
                  [9, 5, 10, 14, 11, 15],
                  [13, 4, 8, 18, 9, 13],
                  [6, 4, 12, 10, 8, 16],
                  [11, 10, 11, 15, 14, 14],
                ]
              : [
                  [9, 4, 10, 14, 8, 15],
                  [13, 3, 8, 17, 7, 12],
                ];
          for (const [x0, y0, z0, x1, y1, z1] of cubes) {
            vol.box(x0, y0, z0, x1, y1, z1, spec.orePrimaryHex, spec.matFlag);
            vol.box(x0 + 1, y1, z0 + 1, x1 - 1, y1, z1 - 1, spec.oreAccentHex, tipFlag);
          }
        } else {
          // Banded metallic / coal / pigment ore seams exposed along rock terraces
          const topBand = normStage === VEIN_DEPLETION_STAGES.INTACT_FULL ? 12 : 7;
          for (let y = 3; y <= topBand; y += 2) {
            vol.box(5, y, 7, 19, y + 1, 17, y % 4 === 1 ? spec.oreAccentHex : spec.orePrimaryHex, spec.matFlag);
          }
        }

        if (normStage === VEIN_DEPLETION_STAGES.CRACKED_HALF) {
          // Carve pickaxe fracture cleft across top crown
          vol.box(11, 5, 6, 13, 14, 18, 0);
          vol.box(10, 4, 10, 14, 5, 14, rockDark, MAT_MATTE);
        }
      } else {
        // Depleted bedrock rubble scar
        vol.box(9, 2, 9, 15, 4, 15, 0);
        vol.box(6, 1, 10, 8, 2, 13, rockDark, MAT_MATTE);
        vol.box(16, 1, 11, 18, 2, 14, rockDark, MAT_MATTE);
      }
      // Clear underground slice below y=0
      vol.box(0, 0, 0, 24, 0, 24, spec.bedrockHex, MAT_MATTE);
      return vol;
    }
  );

  group.name = `mineral_vein_${spec.id}_${normStage}`;
  group.userData.veinId = spec.id;
  group.userData.depletionStage = normStage;
  return group;
}

export function buildBlastFurnaceAndCrucible3D(voxelSize = FURNACE_VOXEL_SIZE) {
  const group = buildCachedProductionVoxelGroup(
    `metallurgy_blast_furnace_station:${voxelSize}`,
    voxelSize,
    { x: -18 * voxelSize, y: 0, z: -14 * voxelSize },
    () => {
      const vol = new MicroVoxelVolume(36, 34, 28);
      // Heavy stone hearth plinth
      vol.box(1, 0, 2, 34, 3, 25, 0x4f4c48, MAT_MATTE);
      // Tapered brick blast furnace shaft (center-left x=6..20, z=6..20)
      vol.cylinder(13, 13, 3, 22, 7.6, 5.8, 0x6e4234, MAT_MATTE);
      vol.cylinder(13, 13, 22, 31, 5.6, 4.2, 0x54342a, MAT_MATTE);
      // Iron reinforcing bands
      vol.cylinder(13, 13, 10, 11, 7.3, 7.3, 0x363b42, MAT_METAL);
      vol.cylinder(13, 13, 19, 20, 6.3, 6.3, 0x363b42, MAT_METAL);
      // Top glowing chimney throat & front hearth arch embers
      vol.cylinder(13, 13, 30, 32, 2.8, 2.8, 0xff6a1a, MAT_EMISSIVE);
      vol.box(10, 4, 18, 16, 10, 21, 0x261a16, MAT_MATTE);
      vol.box(11, 4, 18, 15, 8, 20, 0xff8824, MAT_EMISSIVE);

      // Left twin-leather oak bellows (x=1..6, z=10..17)
      vol.box(1, 4, 10, 6, 6, 17, 0x6b472a, MAT_MATTE);
      vol.box(2, 6, 11, 6, 9, 16, 0x9c7b56, MAT_MATTE);
      vol.box(1, 9, 10, 6, 10, 17, 0x6b472a, MAT_MATTE);
      vol.box(6, 6, 13, 8, 7, 14, 0x454c54, MAT_METAL);

      // Right graphite crucible filled with molten metal + sand-casting mold trough (x=22..33)
      vol.cylinder(24, 18, 3, 9, 2.8, 3.2, 0x33363b, MAT_METAL);
      vol.cylinder(24, 18, 8, 9, 2.4, 2.4, 0xffaa2b, MAT_EMISSIVE);
      // Timber sand-mold box with glowing ingot channels
      vol.box(23, 3, 6, 33, 6, 14, 0x734e2e, MAT_MATTE);
      vol.box(24, 6, 7, 32, 6, 13, 0x9e8c72, MAT_MATTE);
      vol.box(25, 6, 8, 27, 6, 12, 0xff9429, MAT_EMISSIVE);
      vol.box(29, 6, 8, 31, 6, 12, 0xcfd6de, MAT_METAL);
      return vol;
    }
  );
  group.name = 'metallurgy_blast_furnace_and_crucible';
  return group;
}

export function buildAlchemyDistilleryBench3D(voxelSize = ALCHEMY_BENCH_VOXEL_SIZE) {
  const group = buildCachedProductionVoxelGroup(
    `alchemy_mortar_and_retort_bench:${voxelSize}`,
    voxelSize,
    { x: -18 * voxelSize, y: 0, z: -11 * voxelSize },
    () => {
      const vol = new MicroVoxelVolume(36, 28, 22);
      // Sturdy oak apothecary workbench legs & plank tabletop
      vol.box(2, 0, 3, 4, 13, 5, 0x5c3d24, MAT_MATTE);
      vol.box(31, 0, 3, 33, 13, 5, 0x5c3d24, MAT_MATTE);
      vol.box(2, 0, 16, 4, 13, 18, 0x5c3d24, MAT_MATTE);
      vol.box(31, 0, 16, 33, 13, 18, 0x5c3d24, MAT_MATTE);
      vol.box(1, 13, 2, 34, 15, 19, 0x7d5534, MAT_MATTE);
      // Lower storage shelf with ceramic dye jars
      vol.box(4, 4, 4, 31, 5, 17, 0x69462a, MAT_MATTE);
      vol.cylinder(9, 10, 5, 9, 2.0, 2.0, 0x23489c, MAT_MATTE);
      vol.cylinder(15, 10, 5, 9, 2.0, 2.0, 0xb82928, MAT_MATTE);
      vol.cylinder(21, 10, 5, 9, 2.0, 2.0, 0x287a52, MAT_MATTE);

      // 1) Carved bluestone mortar & angled pestle on left of bench (x=7, z=11)
      vol.cylinder(8, 11, 15, 19, 3.4, 4.0, 0x5a6368, MAT_MATTE);
      vol.cylinder(8, 11, 18, 19, 2.4, 2.4, 0x4b7d52, MAT_MATTE);
      vol.box(9, 18, 11, 11, 23, 12, 0x737d82, MAT_MATTE);

      // 2) Brass spirit burner + curved glass alembic retort flask + receiving vial (x=18..29)
      vol.cylinder(19, 11, 15, 17, 2.5, 2.5, 0xb89242, MAT_METAL);
      vol.box(18, 17, 10, 20, 18, 12, 0x47c8ff, MAT_EMISSIVE);
      // Iron tripod stand & spherical retort belly
      vol.ellipsoid(19, 21, 11, 3.4, 3.2, 3.4, 0x8be8dc, MAT_EMISSIVE);
      // Curved swan-neck condenser tube sloping down to receiving glass phial at x=28
      vol.box(21, 23, 10, 24, 24, 12, 0xa8f0e8, MAT_EMISSIVE);
      vol.box(24, 21, 10, 27, 23, 12, 0xa8f0e8, MAT_EMISSIVE);
      vol.box(27, 19, 10, 28, 21, 11, 0xa8f0e8, MAT_EMISSIVE);
      // Receiving clear glass vial
      vol.cylinder(28, 11, 15, 19, 2.0, 1.6, 0x56c8d8, MAT_EMISSIVE);
      return vol;
    }
  );
  group.name = 'alchemy_mortar_and_retort_distillery_bench';
  return group;
}

/* ============================================================================
 * 4. 16 Metallurgical Castings Catalog (`METALLURGY_CASTING_16_CATALOG`)
 * ========================================================================== */

export const METALLURGY_CASTING_16_CATALOG = Object.freeze([
  Object.freeze({
    id: 'ingot_tin_pewter',
    nameZh: '精炼锡铅白镴锭',
    category: 'ingot',
    thermalZoneId: 'low_650c',
    requiredConcentrates: Object.freeze({ concentrated_ore_cassiterite_tin: 1 }),
    optionalConcentrates: Object.freeze({ concentrated_ore_galena_sphalerite: 1 }),
    requiredFuelIds: Object.freeze(['fuel_charcoal', 'fuel_anthracite_coal']),
    requiredFluxId: 'flux_limestone_chunk',
    outputItemId: 'ingot_tin_pewter',
    outputQty: 1,
  }),
  Object.freeze({
    id: 'ingot_red_copper',
    nameZh: '标准赤铜锭',
    category: 'ingot',
    thermalZoneId: 'mid_1080c',
    requiredConcentrates: Object.freeze({ concentrated_ore_cuprite_copper: 2 }),
    requiredFuelIds: Object.freeze(['fuel_charcoal', 'fuel_anthracite_coal']),
    requiredFluxId: 'flux_limestone_chunk',
    outputItemId: 'ingot_red_copper',
    outputQty: 1,
  }),
  Object.freeze({
    id: 'ingot_tin_bronze',
    nameZh: '经典锡青铜合金锭',
    category: 'alloy_ingot',
    thermalZoneId: 'mid_1080c',
    requiredConcentrates: Object.freeze({
      concentrated_ore_cuprite_copper: 2,
      concentrated_ore_cassiterite_tin: 1,
    }),
    requiredFuelIds: Object.freeze(['fuel_charcoal', 'fuel_anthracite_coal']),
    requiredFluxId: 'flux_limestone_chunk',
    outputItemId: 'ingot_tin_bronze',
    outputQty: 2,
  }),
  Object.freeze({
    id: 'ingot_naval_brass',
    nameZh: '耐蚀海事黄铜锭',
    category: 'alloy_ingot',
    thermalZoneId: 'mid_1080c',
    requiredConcentrates: Object.freeze({
      concentrated_ore_cuprite_copper: 2,
      concentrated_ore_galena_sphalerite: 1,
    }),
    requiredFuelIds: Object.freeze(['fuel_charcoal', 'fuel_anthracite_coal']),
    requiredFluxId: 'flux_borax_crystal',
    outputItemId: 'ingot_naval_brass',
    outputQty: 2,
  }),
  Object.freeze({
    id: 'ingot_sterling_silver',
    nameZh: '精炼纯白银锭',
    category: 'precious_ingot',
    thermalZoneId: 'mid_1080c',
    requiredConcentrates: Object.freeze({ concentrated_ore_native_silver: 2 }),
    requiredFuelIds: Object.freeze(['fuel_charcoal', 'fuel_anthracite_coal']),
    requiredFluxId: 'flux_borax_crystal',
    outputItemId: 'ingot_sterling_silver',
    outputQty: 1,
  }),
  Object.freeze({
    id: 'ingot_fine_gold',
    nameZh: '足赤黄金锭',
    category: 'precious_ingot',
    thermalZoneId: 'mid_1080c',
    requiredConcentrates: Object.freeze({ concentrated_ore_gold_quartz: 2 }),
    requiredFuelIds: Object.freeze(['fuel_charcoal', 'fuel_anthracite_coal']),
    requiredFluxId: 'flux_borax_crystal',
    outputItemId: 'ingot_fine_gold',
    outputQty: 1,
  }),
  Object.freeze({
    id: 'ingot_cast_pig_iron',
    nameZh: '高炉灰口生铁锭',
    category: 'ingot',
    thermalZoneId: 'high_1380c',
    requiredConcentrates: Object.freeze({ concentrated_ore_hematite_iron: 2 }),
    requiredFuelIds: Object.freeze(['fuel_anthracite_coal', 'fuel_charcoal']),
    requiredFluxId: 'flux_limestone_chunk',
    outputItemId: 'ingot_cast_pig_iron',
    outputQty: 2,
  }),
  Object.freeze({
    id: 'ingot_folded_fine_steel',
    nameZh: '百炼精钢锭',
    category: 'alloy_ingot',
    thermalZoneId: 'high_1380c',
    requiredConcentrates: Object.freeze({ concentrated_ore_hematite_iron: 3 }),
    requiredFuelIds: Object.freeze(['fuel_anthracite_coal']),
    requiredFluxId: 'flux_limestone_chunk',
    outputItemId: 'ingot_folded_fine_steel',
    outputQty: 2,
  }),
  Object.freeze({
    id: 'ingot_damascus_pattern_steel',
    nameZh: '大马士革花纹钢锭',
    category: 'alloy_ingot',
    thermalZoneId: 'high_1380c',
    requiredConcentrates: Object.freeze({
      concentrated_ore_hematite_iron: 3,
      concentrated_mineral_obsidian_shard: 1,
    }),
    requiredFuelIds: Object.freeze(['fuel_anthracite_coal']),
    requiredFluxId: 'flux_borax_crystal',
    outputItemId: 'ingot_damascus_pattern_steel',
    outputQty: 1,
  }),
  Object.freeze({
    id: 'ingot_deepwell_mithril_alloy',
    nameZh: '深井秘银轻甲合金锭',
    category: 'mythic_alloy',
    thermalZoneId: 'extreme_1620c',
    requiredConcentrates: Object.freeze({
      concentrated_ore_deepwell_mithril: 2,
      concentrated_ore_native_silver: 1,
    }),
    requiredFuelIds: Object.freeze(['fuel_anthracite_coal', 'fuel_mana_ember_core']),
    requiredFluxId: 'flux_borax_crystal',
    outputItemId: 'ingot_deepwell_mithril_alloy',
    outputQty: 1,
  }),
  Object.freeze({
    id: 'ingot_mantle_orichalcum',
    nameZh: '神代山铜重铸锭',
    category: 'mythic_alloy',
    thermalZoneId: 'extreme_1620c',
    requiredConcentrates: Object.freeze({
      concentrated_ore_mantle_orichalcum: 2,
      concentrated_ore_cuprite_copper: 1,
    }),
    requiredFuelIds: Object.freeze(['fuel_anthracite_coal', 'fuel_mana_ember_core']),
    requiredFluxId: 'flux_borax_crystal',
    outputItemId: 'ingot_mantle_orichalcum',
    outputQty: 1,
  }),
  Object.freeze({
    id: 'blank_fine_steel_sword',
    nameZh: '百炼精钢剑坯',
    category: 'weapon_blank',
    thermalZoneId: 'high_1380c',
    requiredConcentrates: Object.freeze({ concentrated_ore_hematite_iron: 2 }),
    requiredFuelIds: Object.freeze(['fuel_anthracite_coal', 'fuel_charcoal']),
    requiredFluxId: 'flux_limestone_chunk',
    outputItemId: 'blank_fine_steel_sword',
    outputQty: 1,
  }),
  Object.freeze({
    id: 'hardware_bronze_ship_rivets',
    nameZh: '耐蚀青铜船钉铆件组',
    category: 'maritime_hardware',
    thermalZoneId: 'mid_1080c',
    requiredConcentrates: Object.freeze({
      concentrated_ore_cuprite_copper: 1,
      concentrated_ore_cassiterite_tin: 1,
    }),
    requiredFuelIds: Object.freeze(['fuel_charcoal', 'fuel_anthracite_coal']),
    requiredFluxId: 'flux_limestone_chunk',
    outputItemId: 'hardware_bronze_ship_rivets',
    outputQty: 4,
  }),
  Object.freeze({
    id: 'hardware_forged_horseshoes',
    nameZh: '精铁防滑马蹄铁组',
    category: 'equestrian_hardware',
    thermalZoneId: 'high_1380c',
    requiredConcentrates: Object.freeze({ concentrated_ore_hematite_iron: 1 }),
    requiredFuelIds: Object.freeze(['fuel_anthracite_coal', 'fuel_charcoal']),
    requiredFluxId: 'flux_limestone_chunk',
    outputItemId: 'hardware_forged_horseshoes',
    outputQty: 4,
  }),
  Object.freeze({
    id: 'blank_silver_gilded_tableware',
    nameZh: '金银餐具器皿坯',
    category: 'tableware_blank',
    thermalZoneId: 'mid_1080c',
    requiredConcentrates: Object.freeze({
      concentrated_ore_native_silver: 1,
      concentrated_ore_gold_quartz: 1,
    }),
    requiredFuelIds: Object.freeze(['fuel_charcoal', 'fuel_anthracite_coal']),
    requiredFluxId: 'flux_borax_crystal',
    outputItemId: 'blank_silver_gilded_tableware',
    outputQty: 2,
  }),
  Object.freeze({
    id: 'glass_clear_apothecary_vials',
    nameZh: '清透空玻璃药瓶与窗玻坯',
    category: 'glassware_blank',
    thermalZoneId: 'high_1380c',
    requiredConcentrates: Object.freeze({ concentrated_mineral_quartz_silica_sand: 2 }),
    requiredFuelIds: Object.freeze(['fuel_anthracite_coal', 'fuel_charcoal']),
    requiredFluxId: 'flux_limestone_chunk',
    outputItemId: 'empty_glass_vial',
    outputQty: 4,
  }),
]);

export const METALLURGY_CASTINGS_BY_ID = Object.freeze(
  Object.fromEntries(METALLURGY_CASTING_16_CATALOG.map((c) => [c.id, c]))
);

/* ============================================================================
 * 5. Complete Reagent Acquisition Ledger ("所有道具确保有方式可以获取")
 * ========================================================================== */

export const REAGENT_ACQUISITION_LEDGER = Object.freeze({
  // Botanical herbs & flowers (wild gathering + city flower shop + homestead garden)
  herb_yarrow_styptic: Object.freeze({ id: 'herb_yarrow_styptic', nameZh: '止血蓍草', sourceZh: '林间草甸采集、农庄种植或城邦花店药铺购置' }),
  herb_silverleaf_sprig: Object.freeze({ id: 'herb_silverleaf_sprig', nameZh: '银叶治愈草', sourceZh: '白桦森海采集、草食动物伴生草丛或百草药铺购置' }),
  herb_frostbloom_edelweiss: Object.freeze({ id: 'herb_frostbloom_edelweiss', nameZh: '霜脊雪绒花', sourceZh: '霜脊高山岩甸采集或行商药摊购置' }),
  herb_peppermint_leaf: Object.freeze({ id: 'herb_peppermint_leaf', nameZh: '清凉薄荷叶', sourceZh: '溪畔湿地采集、农庄菜畦种植或花店购置' }),
  herb_wormwood_sprig: Object.freeze({ id: 'herb_wormwood_sprig', nameZh: '驱瘴苦艾草', sourceZh: '荒原坡地采集、迷宫一层入口采摘或药铺购置' }),
  herb_kelp_bladderwrack: Object.freeze({ id: 'herb_kelp_bladderwrack', nameZh: '海港囊墨藻', sourceZh: '沿海六港浅滩拾取或海岛礁盘采集' }),
  herb_ginger_rhizome: Object.freeze({ id: 'herb_ginger_rhizome', nameZh: '暖胃山姜块', sourceZh: '农庄耕种收获或集市果蔬摊购置' }),
  herb_pine_resin_amber: Object.freeze({ id: 'herb_pine_resin_amber', nameZh: '灵松脂块', sourceZh: '针叶松林树干刮采或伐木锯木坊购置' }),
  flower_madder_root: Object.freeze({ id: 'flower_madder_root', nameZh: '茜草红根', sourceZh: '野外向阳坡采集或城邦花店购置' }),
  flower_woad_indigo: Object.freeze({ id: 'flower_woad_indigo', nameZh: '菘蓝靛青叶', sourceZh: '河谷草甸采集、农庄种植或城邦花店购置' }),
  flower_royal_cornflower: Object.freeze({ id: 'flower_royal_cornflower', nameZh: '皇家蓝矢车菊与蓝龙胆', sourceZh: '晨星平原花田采摘或王都花店购置' }),
  flower_wild_rose_petal: Object.freeze({ id: 'flower_wild_rose_petal', nameZh: '野蔷薇花瓣', sourceZh: '村落篱笆采摘或城邦花店购置' }),
  flower_sakura_blossom: Object.freeze({ id: 'flower_sakura_blossom', nameZh: '春樱与山茶花瓣', sourceZh: '春季花林拾取或城邦花店购置' }),
  flower_saffron_crocus: Object.freeze({ id: 'flower_saffron_crocus', nameZh: '藏红花与南境红花蕊', sourceZh: '高原向阳坡采集、花店精选购置或西域驼商互市' }),
  flower_weld_sunflower: Object.freeze({ id: 'flower_weld_sunflower', nameZh: '黄木犀与葵花瓣', sourceZh: '田园麦垄采摘、农庄种植或花店购置' }),
  flower_marigold_orange: Object.freeze({ id: 'flower_marigold_orange', nameZh: '金盏万寿菊', sourceZh: '村头花圃采摘或城邦花店购置' }),
  flower_chamomile_white: Object.freeze({ id: 'flower_chamomile_white', nameZh: '甜洋甘菊', sourceZh: '牧场草坡采摘或城邦花店购置' }),
  flower_lavender_spike: Object.freeze({ id: 'flower_lavender_spike', nameZh: '高原薰衣草穗', sourceZh: '断层高原草甸采摘或城邦花店购置' }),
  flower_purple_thistle: Object.freeze({ id: 'flower_purple_thistle', nameZh: '香紫罗兰与高地紫蓟', sourceZh: '北境山道采摘或城邦花店购置' }),
  flower_lilac_cluster: Object.freeze({ id: 'flower_lilac_cluster', nameZh: '德国鸢尾与蓝绣球簇', sourceZh: '庭院树丛采摘或城邦花店购置' }),
  berry_mulberry_grape: Object.freeze({ id: 'berry_mulberry_grape', nameZh: '熟桑葚与石榴果皮', sourceZh: '林间灌木采摘或农庄果园收获' }),
  bark_walnut_oak_gall: Object.freeze({ id: 'bark_walnut_oak_gall', nameZh: '胡桃青皮与橡树皮板栗壳', sourceZh: '阔叶林拾取或锯木坊购置' }),
  fungus_myconid_violet_gill: Object.freeze({ id: 'fungus_myconid_violet_gill', nameZh: '地下紫伞菌褶', sourceZh: '地下二层蕈人公社采集或暗河集市互市' }),

  // Small fauna & insect ecological reagents
  fauna_honeybee_beeswax: Object.freeze({ id: 'fauna_honeybee_beeswax', nameZh: '蜜蜂纯蜂蜡', sourceZh: '林间野蜂巢采集、农庄蜂箱收获或花店杂货铺购置' }),
  fauna_poison_toad_gland: Object.freeze({ id: 'fauna_poison_toad_gland', nameZh: '毒蟾耳后腺', sourceZh: '沼泽与溪岸捕捉毒蟾采集或地下黑市购置' }),
  fauna_firefly_light_sac: Object.freeze({ id: 'fauna_firefly_light_sac', nameZh: '萤火虫微光囊', sourceZh: '夏夜河畔与林间捕虫网采集' }),

  // Solvents, fuels, vessels & common workshop items
  solvent_mountain_spring_water: Object.freeze({ id: 'solvent_mountain_spring_water', nameZh: '山泉净水', sourceZh: '高山溪流、村落石井取水或杂货铺购置' }),
  solvent_distilled_grain_spirit: Object.freeze({ id: 'solvent_distilled_grain_spirit', nameZh: '蒸馏烈酒酒精', sourceZh: '城镇酒馆购置麦酒二次蒸馏或药铺采购' }),
  solvent_linseed_oil: Object.freeze({ id: 'solvent_linseed_oil', nameZh: '冷榨亚麻籽油', sourceZh: '农庄种植亚麻压榨或集市粮油摊购置' }),
  solvent_beeswax_salve_base: Object.freeze({ id: 'solvent_beeswax_salve_base', nameZh: '蜂蜡膏基', sourceZh: '野外蜂巢或农庄养蜂采集蜂蜡文火融化' }),
  fuel_charcoal: Object.freeze({ id: 'fuel_charcoal', nameZh: '窑烧硬木炭', sourceZh: '锯木坊炭窑烧制、劈柴焖烧或铁匠铺购置' }),
  fuel_mana_ember_core: Object.freeze({ id: 'fuel_mana_ember_core', nameZh: '地热魔晶火核', sourceZh: '地下四层地热矿站互市或熔岩魔物掉落' }),
  empty_glass_vial: Object.freeze({ id: 'empty_glass_vial', nameZh: '清透空玻璃药瓶', sourceZh: '冶金高炉以石英硅砂烧制或百草药铺购置' }),
  ceramic_dye_jar: Object.freeze({ id: 'ceramic_dye_jar', nameZh: '带盖陶制染膏罐', sourceZh: '集市杂货铺购置或河滩陶土烧制' }),
});

/* ============================================================================
 * 6. 36 Natural Plant & Mineral Garment Dyes (`CRAFTABLE_GARMENT_DYES_36`)
 *    Aligned 1:1 (exact IDs 0..35 & hex colors) with WardrobeFashionAndDyeSystem3D
 *    + 20 Bounded Medical/Exploration Potions + 12 Tactical Blade Oils/Tools
 *    = 68 Complete Practical Alchemy Recipes (`ALCHEMY_68_RECIPES_CATALOG`)
 * ========================================================================== */

const RAW_GARMENT_DYES_36_SPECS = [
  // 0..5 Crimson & Rose (crimson_rose)
  ['dye_madder_crimson', '茜草绯红染膏', '#b8292f', 'crimson_rose', ['flower_madder_root'], 'solvent_mountain_spring_water', ['crimson', 'madder_red']],
  ['dye_cochineal_scarlet', '胭脂朱红染膏', '#d63a2f', 'crimson_rose', ['pigment_ore_cinnabar', 'flower_madder_root'], 'solvent_beeswax_salve_base', ['vermilion', 'cinnabar_red', 'dye_cinnabar_vermilion', 'scarlet']],
  ['dye_pomegranate_ruby', '石榴酒红染膏', '#7c1d2b', 'crimson_rose', ['berry_mulberry_grape', 'flower_madder_root'], 'solvent_distilled_grain_spirit', ['burgundy', 'wine_red', 'dye_burgundy_wine']],
  ['dye_camellia_blush', '山茶浅粉染膏', '#e5989b', 'crimson_rose', ['flower_sakura_blossom', 'pigment_ore_white_chalk'], 'solvent_mountain_spring_water', ['sakura_pink', 'blush_pink', 'dye_sakura_blush_pink']],
  ['dye_wild_rose_coral', '野蔷薇珊瑚粉染膏', '#d86c70', 'crimson_rose', ['flower_wild_rose_petal'], 'solvent_mountain_spring_water', ['coral_pink', 'wild_rose']],
  ['dye_safflower_peach', '红花杏粉染膏', '#ec8f6a', 'crimson_rose', ['flower_saffron_crocus', 'flower_wild_rose_petal'], 'solvent_mountain_spring_water', ['safflower_peach', 'peach_pink']],

  // 6..11 Amber & Ochre (amber_ochre)
  ['dye_marigold_warm_yellow', '金盏暖黄染膏', '#eab308', 'amber_ochre', ['flower_marigold_orange'], 'solvent_mountain_spring_water', ['marigold_yellow', 'warm_yellow']],
  ['dye_turmeric_dark_gold', '暗金姜黄染膏', '#c88a1e', 'amber_ochre', ['herb_ginger_rhizome', 'flower_saffron_crocus'], 'solvent_distilled_grain_spirit', ['imperial_gold', 'saffron_gold', 'turmeric_gold', 'dye_saffron_imperial_gold']],
  ['dye_ochre_terracotta', '赭石陶橙染膏', '#c2592b', 'amber_ochre', ['pigment_ore_red_ochre', 'flower_marigold_orange'], 'solvent_linseed_oil', ['terracotta', 'ochre', 'golden_ochre']],
  ['dye_amber_beeswax', '蜜蜡琥珀黄染膏', '#d99b38', 'amber_ochre', ['fauna_honeybee_beeswax', 'gem_topaz_amber'], 'solvent_beeswax_salve_base', ['amber_yellow', 'honey_amber', 'dye_honey_beeswax_cream']],
  ['dye_autumn_maple_rust', '霜枫锈红染膏', '#9e3f24', 'amber_ochre', ['pigment_ore_red_ochre', 'bark_walnut_oak_gall'], 'solvent_linseed_oil', ['rust_red', 'autumn_rust', 'dye_terracotta_rust']],
  ['dye_sunflower_lemon', '葵花明黄染膏', '#f3cf55', 'amber_ochre', ['flower_weld_sunflower', 'flower_chamomile_white'], 'solvent_mountain_spring_water', ['sunflower_yellow', 'pale_lemon', 'dye_weld_sunflower_yellow']],

  // 12..17 Verdant & Jade (verdant_jade)
  ['dye_malachite_emerald', '孔雀石翠绿染膏', '#1f8a5b', 'verdant_jade', ['pigment_ore_malachite'], 'solvent_beeswax_salve_base', ['emerald_green', 'malachite_green']],
  ['dye_mugwort_sage', '苦艾灰绿染膏', '#6d8b6a', 'verdant_jade', ['herb_wormwood_sprig', 'pigment_ore_white_chalk'], 'solvent_mountain_spring_water', ['sage_green', 'mugwort_sage', 'dye_sage_herb_celadon']],
  ['dye_bamboo_celadon', '竹青豆绿染膏', '#8ab07c', 'verdant_jade', ['herb_silverleaf_sprig', 'flower_weld_sunflower'], 'solvent_mountain_spring_water', ['celadon', 'bamboo_green', 'sprout_green']],
  ['dye_pine_needle_forest', '苍松墨绿染膏', '#234832', 'verdant_jade', ['herb_pine_resin_amber', 'flower_woad_indigo'], 'solvent_mountain_spring_water', ['forest_green', 'hunter_green', 'dye_forest_hunter_green']],
  ['dye_moss_olive', '苔衣橄榄绿染膏', '#616f39', 'verdant_jade', ['herb_wormwood_sprig', 'bark_walnut_oak_gall'], 'solvent_mountain_spring_water', ['olive_green', 'moss_green', 'dye_olive_moss_green']],
  ['dye_verdigris_mint', '铜绿薄荷青染膏', '#48a999', 'verdant_jade', ['pigment_ore_malachite', 'herb_peppermint_leaf'], 'solvent_distilled_grain_spirit', ['mint_cyan', 'verdigris_mint', 'peacock_teal', 'dye_fluorite_mint_cyan']],

  // 18..23 Azure & Indigo (azure_indigo)
  ['dye_woad_indigo', '菘蓝靛青染膏', '#264b77', 'azure_indigo', ['flower_woad_indigo'], 'solvent_mountain_spring_water', ['indigo', 'woad_indigo']],
  ['dye_lapis_royal_blue', '青金石皇家蓝染膏', '#1d3f8a', 'azure_indigo', ['pigment_ore_lapis_lazuli', 'flower_royal_cornflower'], 'solvent_linseed_oil', ['royal_blue', 'lapis_blue', 'ultramarine', 'dye_royal_lapis_blue']],
  ['dye_gentian_sky_azure', '龙胆天青染膏', '#4a8ec2', 'azure_indigo', ['flower_royal_cornflower', 'pigment_ore_white_chalk'], 'solvent_mountain_spring_water', ['sky_blue', 'azure', 'dye_sky_flax_azure']],
  ['dye_hydrangea_mist_blue', '绣球雾蓝染膏', '#7b9bb8', 'azure_indigo', ['flower_lilac_cluster', 'pigment_ore_lapis_lazuli'], 'solvent_mountain_spring_water', ['mist_blue', 'hydrangea_blue']],
  ['dye_deep_sea_navy', '沧海夜航蓝染膏', '#16263d', 'azure_indigo', ['flower_woad_indigo', 'herb_kelp_bladderwrack'], 'solvent_mountain_spring_water', ['midnight_blue', 'navy', 'dye_midnight_navy']],
  ['dye_glacier_ice_cyan', '霜脊冰蓝染膏', '#a8d0db', 'azure_indigo', ['herb_frostbloom_edelweiss', 'gem_fluorite_glow'], 'solvent_mountain_spring_water', ['glacier_blue', 'ice_cyan', 'dye_glacier_cerulean']],

  // 24..27 Violet & Plum (violet_plum)
  ['dye_violet_amethyst', '紫罗兰紫晶染膏', '#6c3d8e', 'violet_plum', ['gem_amethyst_crystal', 'flower_purple_thistle'], 'solvent_distilled_grain_spirit', ['royal_purple', 'amethyst_purple', 'dye_amethyst_royal_purple']],
  ['dye_lavender_lilac', '薰衣草浅紫染膏', '#9d84b7', 'violet_plum', ['flower_lavender_spike'], 'solvent_distilled_grain_spirit', ['lavender', 'lilac', 'dye_lavender_heather']],
  ['dye_mulberry_plum', '桑葚暗紫染膏', '#4a2346', 'violet_plum', ['berry_mulberry_grape'], 'solvent_mountain_spring_water', ['plum_purple', 'mulberry']],
  ['dye_iris_twilight', '鸢尾暮紫染膏', '#54457f', 'violet_plum', ['flower_lilac_cluster', 'fungus_myconid_violet_gill'], 'solvent_distilled_grain_spirit', ['iris_purple', 'spore_violet', 'dye_myconid_violet_spore']],

  // 28..35 Earth & Monochrome (earth_monochrome)
  ['dye_walnut_deep_brown', '胡桃深褐染膏', '#4d3323', 'earth_monochrome', ['bark_walnut_oak_gall'], 'solvent_mountain_spring_water', ['walnut_brown', 'deep_brown', 'dye_walnut_chestnut_brown']],
  ['dye_oak_bark_tan', '橡树皮驼棕染膏', '#8c623f', 'earth_monochrome', ['bark_walnut_oak_gall', 'pigment_ore_red_ochre'], 'solvent_beeswax_salve_base', ['warm_tan', 'camel_brown', 'oak_tan', 'dye_cinnamon_tanned_tan']],
  ['dye_chestnut_umber', '栗壳焦褐染膏', '#633d28', 'earth_monochrome', ['bark_walnut_oak_gall', 'ore_hematite_iron'], 'solvent_mountain_spring_water', ['chestnut_brown', 'umber']],
  ['dye_raw_flax_oat', '原麻燕麦染膏', '#cbb799', 'earth_monochrome', ['flower_chamomile_white', 'fauna_honeybee_beeswax'], 'solvent_linseed_oil', ['oat_beige', 'raw_flax']],
  ['dye_bone_porcelain_ivory', '骨瓷象牙白染膏', '#efeae0', 'earth_monochrome', ['pigment_ore_white_chalk'], 'solvent_beeswax_salve_base', ['ivory_white', 'pure_white', 'chalk_white', 'dye_chalk_ivory_white']],
  ['dye_pearl_silver_grey', '珍珠雾银灰染膏', '#aeb5be', 'earth_monochrome', ['pigment_ore_white_chalk', 'fuel_charcoal'], 'solvent_mountain_spring_water', ['silver_grey', 'pearl_grey', 'dye_silver_birch_ash']],
  ['dye_slate_ash_charcoal', '岩板炭灰染膏', '#4c525a', 'earth_monochrome', ['fuel_charcoal', 'flux_limestone_chunk'], 'solvent_linseed_oil', ['charcoal_grey', 'slate_grey', 'dye_slate_charcoal_grey']],
  ['dye_obsidian_pitch_black', '曜石玄黑染膏', '#1c1e24', 'earth_monochrome', ['mineral_obsidian_shard', 'bark_walnut_oak_gall'], 'solvent_linseed_oil', ['raven_black', 'obsidian_black', 'pitch_black', 'dye_obsidian_raven_black']],
];

export const CRAFTABLE_GARMENT_DYES_36 = Object.freeze(
  RAW_GARMENT_DYES_36_SPECS.map(([id, nameZh, colorHex, colorFamily, rawReagents, solventId, aliases], index) =>
    Object.freeze({
      id,
      dyeId: id,
      wardrobeDyeIndex: index,
      nameZh,
      category: 'garment_dye',
      colorHex,
      colorFamily,
      rawReagents: Object.freeze([...rawReagents]),
      processMethod: 'mortar_grind',
      solventId,
      vesselItemId: 'ceramic_dye_jar',
      outputQty: 2,
      wardrobeAliases: Object.freeze([id, id.replace(/^dye_/, ''), ...aliases]),
      boundedEffect: Object.freeze({
        type: 'garment_dye_pigment',
        combatStatBonus: 0,
        permanentColorUnlock: false,
      }),
    })
  )
);

export const CRAFTABLE_GARMENT_DYES_BY_ID = Object.freeze(
  Object.fromEntries(CRAFTABLE_GARMENT_DYES_36.map((d) => [d.id, d]))
);

export function resolveCraftableGarmentDye(idOrAliasOrHex) {
  if (!idOrAliasOrHex) return null;
  const q = String(idOrAliasOrHex).trim().toLowerCase();
  if (CRAFTABLE_GARMENT_DYES_BY_ID[q]) return CRAFTABLE_GARMENT_DYES_BY_ID[q];
  for (const d of CRAFTABLE_GARMENT_DYES_36) {
    if (
      d.colorHex.toLowerCase() === q ||
      d.nameZh.includes(q) ||
      d.wardrobeAliases.some((al) => al.toLowerCase() === q)
    ) {
      return d;
    }
  }
  return null;
}

export const MEDICAL_AND_EXPLORATION_POTIONS_20 = Object.freeze([
  Object.freeze({
    id: 'potion_styptic_healing_draught',
    nameZh: '止血生肌药水',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['herb_yarrow_styptic', 'herb_silverleaf_sprig']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_mountain_spring_water',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ healDice: '2d4+2', maxHealCap: 10, removesBleeding: true, durationRounds: 0 }),
  }),
  Object.freeze({
    id: 'potion_greater_herbal_restorative',
    nameZh: '百草归元露',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['herb_silverleaf_sprig', 'herb_frostbloom_edelweiss']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_distilled_grain_spirit',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ healDice: '4d4+4', maxHealCap: 20, durationRounds: 0 }),
  }),
  Object.freeze({
    id: 'potion_antidote_miasma_draught',
    nameZh: '解毒清瘴饮',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['herb_wormwood_sprig', 'herb_peppermint_leaf']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_mountain_spring_water',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ curesPoison: true, poisonSaveAdvantageMin: 10, statBonusCap: 2 }),
  }),
  Object.freeze({
    id: 'potion_nightvision_glow_eyedrops',
    nameZh: '夜视微光滴眼液',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['fauna_firefly_light_sac', 'herb_silverleaf_sprig']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_mountain_spring_water',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ darkvisionRangeM: 18, durationMinutes: 10 }),
  }),
  Object.freeze({
    id: 'potion_frostward_warming_decoction',
    nameZh: '抗寒暖胃汤剂',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['herb_ginger_rhizome', 'flower_saffron_crocus']),
    processMethod: 'gentle_dry',
    solventId: 'solvent_distilled_grain_spirit',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ coldDamageReduction: 3, preventsHypothermia: true, durationMinutes: 15 }),
  }),
  Object.freeze({
    id: 'potion_underwater_breath_pill',
    nameZh: '水下闭气丸',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['herb_kelp_bladderwrack', 'herb_peppermint_leaf']),
    processMethod: 'gentle_dry',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'empty_glass_vial',
    outputQty: 2,
    boundedEffect: Object.freeze({ waterBreathingMinutes: 5 }),
  }),
  Object.freeze({
    id: 'potion_insect_beast_repellent_balm',
    nameZh: '驱蚊避兽香膏',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['herb_wormwood_sprig', 'fauna_honeybee_beeswax']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'empty_glass_vial',
    outputQty: 2,
    boundedEffect: Object.freeze({ critterAggroRadiusReductionPct: 45, durationMinutes: 15 }),
  }),
  Object.freeze({
    id: 'potion_peppermint_wakeful_smelling_salts',
    nameZh: '清醒薄荷嗅盐',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['herb_peppermint_leaf', 'mineral_halite_rock_salt']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_distilled_grain_spirit',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ clearsSleepAndDaze: true, wisdomSaveBonus: 2 }),
  }),
  Object.freeze({
    id: 'potion_soothing_burn_unguent',
    nameZh: '清凉退火敷膏',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['herb_frostbloom_edelweiss', 'fauna_honeybee_beeswax']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ clearsBurning: true, fireDamageReduction: 3, durationMinutes: 10 }),
  }),
  Object.freeze({
    id: 'potion_featherfall_wind_draught',
    nameZh: '轻身缓落饮',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['flower_chamomile_white', 'herb_silverleaf_sprig']),
    processMethod: 'gentle_dry',
    solventId: 'solvent_distilled_grain_spirit',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ fallDamageMultiplier: 0.5, durationMinutes: 5 }),
  }),
  Object.freeze({
    id: 'potion_steadfast_stomach_digestif',
    nameZh: '健胃消食苦艾露',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['herb_wormwood_sprig', 'herb_ginger_rhizome']),
    processMethod: 'gentle_dry',
    solventId: 'solvent_distilled_grain_spirit',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ shortRestTempHp: 4, clearsNausea: true }),
  }),
  Object.freeze({
    id: 'potion_stonefoot_traction_resin',
    nameZh: '稳足防滑松香膏',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['herb_pine_resin_amber', 'pigment_ore_white_chalk']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_linseed_oil',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ ignoresSlipperyDeckPenalty: true, balanceCheckBonus: 2 }),
  }),
  Object.freeze({
    id: 'potion_calm_spore_incense_drop',
    nameZh: '宁神定心丸',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['flower_lavender_spike', 'flower_chamomile_white']),
    processMethod: 'gentle_dry',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'empty_glass_vial',
    outputQty: 2,
    boundedEffect: Object.freeze({ fearSaveBonus: 2, durationMinutes: 10 }),
  }),
  Object.freeze({
    id: 'potion_coagulant_field_powder',
    nameZh: '急效凝血金疮散',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['herb_yarrow_styptic', 'pigment_ore_white_chalk']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'empty_glass_vial',
    outputQty: 2,
    boundedEffect: Object.freeze({ healDice: '1d4+2', maxHealCap: 6, stabilizesDying: true }),
  }),
  Object.freeze({
    id: 'potion_labyrinth_damp_ward_tea',
    nameZh: '祛湿御瘴姜茶',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['herb_ginger_rhizome', 'herb_wormwood_sprig']),
    processMethod: 'gentle_dry',
    solventId: 'solvent_mountain_spring_water',
    vesselItemId: 'empty_glass_vial',
    outputQty: 2,
    boundedEffect: Object.freeze({ subterraneanStaminaDrainReductionPct: 15, durationMinutes: 15 }),
  }),
  Object.freeze({
    id: 'potion_keen_ear_owl_tincture',
    nameZh: '明目聪耳滴剂',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['flower_royal_cornflower', 'herb_peppermint_leaf']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_mountain_spring_water',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ perceptionCheckBonus: 2, durationMinutes: 10 }),
  }),
  Object.freeze({
    id: 'potion_sea_sickness_ginger_lozenge',
    nameZh: '定浪止晕含片',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['herb_ginger_rhizome', 'fauna_honeybee_beeswax']),
    processMethod: 'gentle_dry',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'empty_glass_vial',
    outputQty: 2,
    boundedEffect: Object.freeze({ immuneToSeaStormSickness: true, concentrationSaveBonus: 1 }),
  }),
  Object.freeze({
    id: 'potion_throat_clear_singer_syrup',
    nameZh: '润喉清音蜜露',
    category: 'exploration_remedy',
    rawReagents: Object.freeze(['flower_wild_rose_petal', 'fauna_honeybee_beeswax']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_mountain_spring_water',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ performanceCheckBonus: 2, durationMinutes: 10 }),
  }),
  Object.freeze({
    id: 'potion_muscle_relief_arnica_liniment',
    nameZh: '活血舒筋擦剂',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['flower_marigold_orange', 'herb_ginger_rhizome']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_linseed_oil',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ athleticsCheckBonus: 1, relievesLaborFatigue: true }),
  }),
  Object.freeze({
    id: 'potion_pet_wound_gentle_balm',
    nameZh: '伴侣宠物温和护爪膏',
    category: 'medical_remedy',
    rawReagents: Object.freeze(['flower_chamomile_white', 'fauna_honeybee_beeswax']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'empty_glass_vial',
    outputQty: 2,
    boundedEffect: Object.freeze({ petComfortCare: true, healDice: '1d4+1', maxHealCap: 5 }),
  }),
]);

export const TACTICAL_OILS_AND_SAPPER_TOOLS_12 = Object.freeze([
  Object.freeze({
    id: 'tactical_silver_exorcism_blade_oil',
    nameZh: '银粉驱魔剑油',
    category: 'tactical_oil',
    rawReagents: Object.freeze(['ore_native_silver', 'herb_wormwood_sprig']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_linseed_oil',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ countsAsSilvered: true, bonusDiceVsUndeadFiend: '1d4', maxBonusDamageCap: 4, durationRounds: 5 }),
  }),
  Object.freeze({
    id: 'tactical_antirust_honing_oil',
    nameZh: '防锈磨刃油',
    category: 'tactical_oil',
    rawReagents: Object.freeze(['mineral_quartz_silica_sand', 'fauna_honeybee_beeswax']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_linseed_oil',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ flatWeaponDamageBonus: 1, preventsSaltwaterRust: true, durationRounds: 10 }),
  }),
  Object.freeze({
    id: 'tactical_pine_resin_fire_flask',
    nameZh: '松脂燃烧瓶',
    category: 'sapper_tool',
    rawReagents: Object.freeze(['herb_pine_resin_amber', 'mineral_native_sulfur']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_distilled_grain_spirit',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ aoeFireDice: '2d6', maxDamageCap: 12, radiusM: 2.5, saveDc: 12 }),
  }),
  Object.freeze({
    id: 'tactical_deepwell_black_powder_charge',
    nameZh: '深井开山黑火药包',
    category: 'sapper_tool',
    rawReagents: Object.freeze(['mineral_saltpeter_frost', 'mineral_native_sulfur', 'fuel_charcoal']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_distilled_grain_spirit',
    vesselItemId: 'ceramic_dye_jar',
    outputQty: 1,
    boundedEffect: Object.freeze({ breachesCrackedRockWall: true, blastDice: '3d6', maxDamageCap: 18, saveDc: 13 }),
  }),
  Object.freeze({
    id: 'tactical_magnesium_signal_flare',
    nameZh: '镁粉照明信号弹',
    category: 'sapper_tool',
    rawReagents: Object.freeze(['mineral_saltpeter_frost', 'gem_fluorite_glow']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'ceramic_dye_jar',
    outputQty: 2,
    boundedEffect: Object.freeze({ illuminationRadiusM: 22, dispelsDarknessTier: 1, durationRounds: 6 }),
  }),
  Object.freeze({
    id: 'tactical_smoke_escape_pellet',
    nameZh: '烟雾脱身弹',
    category: 'sapper_tool',
    rawReagents: Object.freeze(['herb_pine_resin_amber', 'fuel_charcoal']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'ceramic_dye_jar',
    outputQty: 2,
    boundedEffect: Object.freeze({ smokeRadiusM: 4.5, preventsOpportunityAttacks: true, durationRounds: 2 }),
  }),
  Object.freeze({
    id: 'tactical_toad_venom_edge_coating',
    nameZh: '毒蟾麻痹涂膏',
    category: 'tactical_oil',
    rawReagents: Object.freeze(['fauna_poison_toad_gland', 'herb_wormwood_sprig']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ poisonDice: '1d4', maxBonusDamageCap: 4, conSaveDc: 12, speedPenaltyRounds: 1 }),
  }),
  Object.freeze({
    id: 'tactical_chalk_grip_climber_pouch',
    nameZh: '白垩防滑攀岩粉袋',
    category: 'sapper_tool',
    rawReagents: Object.freeze(['pigment_ore_white_chalk', 'herb_pine_resin_amber']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_distilled_grain_spirit',
    vesselItemId: 'ceramic_dye_jar',
    outputQty: 1,
    boundedEffect: Object.freeze({ climbCheckBonus: 2, disarmGripProtection: true }),
  }),
  Object.freeze({
    id: 'tactical_sticky_pitch_caltrop_pot',
    nameZh: '焦油迟滞罐',
    category: 'sapper_tool',
    rawReagents: Object.freeze(['herb_pine_resin_amber', 'fuel_anthracite_coal']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_linseed_oil',
    vesselItemId: 'ceramic_dye_jar',
    outputQty: 1,
    boundedEffect: Object.freeze({ difficultTerrainRadiusM: 3.0, durationRounds: 3 }),
  }),
  Object.freeze({
    id: 'tactical_corrosive_rust_solvent',
    nameZh: '蚀锁酸液小瓶',
    category: 'sapper_tool',
    rawReagents: Object.freeze(['mineral_native_sulfur', 'mineral_saltpeter_frost']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_mountain_spring_water',
    vesselItemId: 'empty_glass_vial',
    outputQty: 1,
    boundedEffect: Object.freeze({ lockpickDcReduction: 2, corrodesRustedPadlock: true }),
  }),
  Object.freeze({
    id: 'tactical_waterproof_beeswax_bowstring',
    nameZh: '蜂蜡防水护弦膏',
    category: 'tactical_oil',
    rawReagents: Object.freeze(['fauna_honeybee_beeswax', 'herb_pine_resin_amber']),
    processMethod: 'gentle_dry',
    solventId: 'solvent_linseed_oil',
    vesselItemId: 'ceramic_dye_jar',
    outputQty: 2,
    boundedEffect: Object.freeze({ negatesRainBowPenalty: true, rangedAttackBonusInRain: 1 }),
  }),
  Object.freeze({
    id: 'tactical_phosphor_trail_chalk',
    nameZh: '夜光迷宫记号粉笔',
    category: 'sapper_tool',
    rawReagents: Object.freeze(['gem_fluorite_glow', 'pigment_ore_white_chalk']),
    processMethod: 'mortar_grind',
    solventId: 'solvent_beeswax_salve_base',
    vesselItemId: 'ceramic_dye_jar',
    outputQty: 3,
    boundedEffect: Object.freeze({ marksLabyrinthBreadcrumb: true, glowHours: 24 }),
  }),
]);

export const ALCHEMY_68_RECIPES_CATALOG = Object.freeze([
  ...MEDICAL_AND_EXPLORATION_POTIONS_20,
  ...TACTICAL_OILS_AND_SAPPER_TOOLS_12,
  ...CRAFTABLE_GARMENT_DYES_36,
]);

export const ALCHEMY_RECIPES_BY_ID = Object.freeze(
  Object.fromEntries(ALCHEMY_68_RECIPES_CATALOG.map((r) => [r.id, r]))
);

/* ============================================================================
 * 7. Director 1: MiningAndGeologyDirector3D
 * ========================================================================== */

function dist3D(a, b) {
  const dx = (Number(a?.x) || 0) - (Number(b?.x) || 0);
  const dy = (Number(a?.y) || 0) - (Number(b?.y) || 0);
  const dz = (Number(a?.z) || 0) - (Number(b?.z) || 0);
  return Math.hypot(dx, dy, dz);
}

const GAME_SECONDS_PER_DAY = 86400;

function isInventoryServiceLike(inv) {
  return Boolean(
    inv &&
      typeof inv === 'object' &&
      typeof inv.addItems === 'function' &&
      typeof inv.removeItems === 'function' &&
      typeof inv.createSavepoint === 'function' &&
      typeof inv.rollbackToSavepoint === 'function'
  );
}

function getLegacySlotCount(invMapOrObj) {
  if (!invMapOrObj || typeof invMapOrObj !== 'object') return 0;
  if (invMapOrObj instanceof Map) {
    let count = 0;
    for (const [k, v] of invMapOrObj.entries()) {
      if (String(k).startsWith('__')) continue;
      if ((Number(v) || 0) > 0) count += 1;
    }
    return count;
  }
  let count = 0;
  for (const [k, v] of Object.entries(invMapOrObj)) {
    if (k.startsWith('__')) continue;
    if ((Number(v) || 0) > 0) count += 1;
  }
  return count;
}

function getLegacyMaxSlots(invMapOrObj, fallbackMaxSlots = null) {
  if (typeof fallbackMaxSlots === 'number' && Number.isInteger(fallbackMaxSlots) && fallbackMaxSlots > 0) {
    return fallbackMaxSlots;
  }
  if (!invMapOrObj || typeof invMapOrObj !== 'object') return null;
  const raw = invMapOrObj instanceof Map ? invMapOrObj.get('__maxSlots') : invMapOrObj.__maxSlots;
  return typeof raw === 'number' && Number.isInteger(raw) && raw > 0 ? raw : null;
}

function createLegacyInventorySavepoint(invMapOrObj) {
  if (!invMapOrObj || typeof invMapOrObj !== 'object') return null;
  if (invMapOrObj instanceof Map) {
    return { kind: 'map', entries: Array.from(invMapOrObj.entries()) };
  }
  return { kind: 'object', entries: { ...invMapOrObj } };
}

function restoreLegacyInventorySavepoint(invMapOrObj, sp) {
  if (!invMapOrObj || !sp) return;
  if (sp.kind === 'map' && invMapOrObj instanceof Map) {
    invMapOrObj.clear();
    for (const [k, v] of sp.entries) invMapOrObj.set(k, v);
  } else if (sp.kind === 'object' && !(invMapOrObj instanceof Map)) {
    for (const k of Object.keys(invMapOrObj)) {
      if (!(k in sp.entries)) delete invMapOrObj[k];
    }
    for (const [k, v] of Object.entries(sp.entries)) {
      invMapOrObj[k] = v;
    }
  }
}

function addInventoryQty(invMapOrObj, itemId, qty, options = {}) {
  if (!invMapOrObj || !itemId || qty <= 0) return true;
  if (isInventoryServiceLike(invMapOrObj)) {
    const actorId = options.actorId || 'player';
    const res = invMapOrObj.addItems(actorId, [{ itemId, quantity: qty }], { suppressBusPublish: true });
    return Boolean(res && res.ok);
  }
  const cur = getInventoryQty(invMapOrObj, itemId);
  const maxSlots = getLegacyMaxSlots(invMapOrObj, options.maxSlots);
  if (cur <= 0 && maxSlots !== null && getLegacySlotCount(invMapOrObj) >= maxSlots) {
    return false;
  }
  if (invMapOrObj instanceof Map) {
    invMapOrObj.set(itemId, cur + qty);
  } else if (typeof invMapOrObj === 'object') {
    invMapOrObj[itemId] = cur + qty;
  }
  return true;
}

function getInventoryQty(invMapOrObj, itemId, options = {}) {
  if (!invMapOrObj || !itemId) return 0;
  if (isInventoryServiceLike(invMapOrObj)) {
    const actorId = options.actorId || 'player';
    return Number(invMapOrObj.getItemCount(actorId, itemId) || 0);
  }
  if (invMapOrObj instanceof Map) return Number(invMapOrObj.get(itemId) || 0);
  return Number(invMapOrObj[itemId] || 0);
}

function consumeInventoryQty(invMapOrObj, itemId, qty, options = {}) {
  if (!invMapOrObj || !itemId || qty <= 0) return false;
  if (isInventoryServiceLike(invMapOrObj)) {
    const actorId = options.actorId || 'player';
    const res = invMapOrObj.removeItems(actorId, [{ itemId, quantity: qty }], { suppressBusPublish: true });
    return Boolean(res && res.ok);
  }
  const cur = getInventoryQty(invMapOrObj, itemId);
  if (cur < qty) return false;
  const next = cur - qty;
  if (invMapOrObj instanceof Map) {
    if (next <= 0) invMapOrObj.delete(itemId);
    else invMapOrObj.set(itemId, next);
  } else {
    if (next <= 0) delete invMapOrObj[itemId];
    else invMapOrObj[itemId] = next;
  }
  return true;
}

/**
 * Execute an atomic multi-item inventory mutation (inputs -> outputs) across either
 * an authoritative InventoryService or a legacy Map/plain-object bag, rolling back
 * 100% of removed inputs if outputs cannot fit (INVENTORY_FULL) and strictly
 * adding 0 items when outputs is empty [].
 */
function commitAtomicInventoryExchange(inv, { actorId = 'player', maxSlots = null, consumed = [], produced = [] }) {
  if (!inv) {
    return { ok: true };
  }
  if (isInventoryServiceLike(inv)) {
    const sp = inv.createSavepoint();
    if (consumed.length > 0) {
      const rem = inv.removeItems(actorId, consumed, { suppressBusPublish: true });
      if (!rem.ok) {
        inv.rollbackToSavepoint(sp);
        return { ok: false, code: 'MISSING_MATERIALS', reason: rem.reason };
      }
    }
    if (produced.length > 0) {
      const add = inv.addItems(actorId, produced, { suppressBusPublish: true });
      if (!add.ok) {
        inv.rollbackToSavepoint(sp);
        return { ok: false, code: 'INVENTORY_FULL', reason: add.reason };
      }
    }
    return { ok: true };
  }

  const sp = createLegacyInventorySavepoint(inv);
  for (const item of consumed) {
    const q = Math.max(1, (item.quantity ?? item.qty ?? 1) | 0);
    if (!consumeInventoryQty(inv, item.itemId, q)) {
      restoreLegacyInventorySavepoint(inv, sp);
      return { ok: false, code: 'MISSING_MATERIALS', reason: `Missing material ${item.itemId}` };
    }
  }
  for (const item of produced) {
    const q = Math.max(1, (item.quantity ?? item.qty ?? 1) | 0);
    if (!addInventoryQty(inv, item.itemId, q, { maxSlots })) {
      restoreLegacyInventorySavepoint(inv, sp);
      return { ok: false, code: 'INVENTORY_FULL', reason: `Inventory full while adding ${item.itemId}` };
    }
  }
  return { ok: true };
}

function disposeProductionSceneGroup(group) {
  if (!group) return;
  group.traverse((child) => {
    if (child.geometry && !child.geometry.userData?.isSharedProductionPrototype) {
      child.geometry.dispose();
    }
    if (
      child.material &&
      child.material !== sharedProdPbrMat &&
      child.material !== sharedProdEmissiveMat &&
      typeof child.material.dispose === 'function'
    ) {
      child.material.dispose();
    }
  });
  if (group.parent && typeof group.parent.remove === 'function') {
    group.parent.remove(group);
  }
  while (group.children.length > 0) {
    group.remove(group.children[group.children.length - 1]);
  }
}

function buildCanonicalInteractionSocket({
  id,
  entityId,
  floorId = 'ground',
  actionId,
  position,
  approachOffsetZ = 1.15,
  approachRadius = 1.6,
  occupancy = 'free',
  occupantId,
  revision = 0,
}) {
  const px = Number(position?.x) || 0;
  const py = Number(position?.y) || 0;
  const pz = Number(position?.z) || 0;
  const socket = {
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: { x: 0, y: 0, z: approachOffsetZ },
    contactLocal: { x: 0, y: 0.9, z: 0.35 },
    exitLocal: { x: 0, y: 0, z: approachOffsetZ + 0.45 },
    actorAnchor: {
      position: { x: px, y: py, z: pz + approachOffsetZ },
      yawRad: Math.PI,
    },
    approachRadius,
    facingTolerance: 0.95,
    alignDuration: 0.18,
    occupancy,
    revision,
  };
  if (occupantId) {
    socket.occupantId = occupantId;
  }
  return socket;
}

function isPositionLike(val) {
  return Boolean(
    val &&
      typeof val === 'object' &&
      !Array.isArray(val) &&
      ('x' in val || 'z' in val) &&
      !('fuelItemId' in val) &&
      !('fluxItemId' in val) &&
      !('reagentCounts' in val)
  );
}

export class MiningAndGeologyDirector3D {
  constructor(options = {}) {
    this.sceneRoot = options.sceneRoot || new THREE.Group();
    this.sceneRoot.name = 'mining_and_geology_root';
    this.getTerrainHeight = typeof options.getTerrainHeight === 'function' ? options.getTerrainHeight : () => 0;
    this.veinNodes = new Map();
    this._seq = 1;
    this._transactionService = options.transactionService || null;
    this._defaultActorId = options.actorId || 'player';
    this._commandReceipts = new Map();
    this._disposed = false;
  }

  bindTransactionService(service, options = {}) {
    this._transactionService = service || null;
    if (options.actorId) {
      this._defaultActorId = options.actorId;
    }
    if (this._transactionService) {
      for (const node of this.veinNodes.values()) {
        this._transactionService.registerMineralVein(node.nodeId, node.veinId, {
          position: node.position,
          stage: node.stage,
          strikeProgress: node.strikeProgress,
          regenTargetDays: node.regenTargetDays,
          regenRemainingSeconds: node.regenRemainingSeconds,
          revision: node.stationRevision,
        });
      }
    }
    return this;
  }

  spawnMineralVeinNode(veinId, position = { x: 0, y: 0, z: 0 }, options = {}) {
    const spec = MINERAL_VEINS_BY_ID[veinId];
    if (!spec) throw new Error(`Unknown mineral veinId: ${veinId}`);
    const nodeId = options.nodeId || `vein_node_${this._seq++}`;
    const stage = options.initialStage || VEIN_DEPLETION_STAGES.INTACT_FULL;

    const anchorGroup = new THREE.Group();
    anchorGroup.name = `vein_anchor_${nodeId}`;
    const wx = Number(position.x) || 0;
    const wz = Number(position.z) || 0;
    const wy = Number.isFinite(position.y) ? position.y : this.getTerrainHeight(wx, wz);
    anchorGroup.position.set(wx, wy, wz);
    anchorGroup.rotation.y = Number(options.yaw) || 0;

    const stageMesh = buildMineralVeinMesh3D(spec.id, stage);
    anchorGroup.add(stageMesh);
    this.sceneRoot.add(anchorGroup);

    const regenTargetDays = Number(options.regenDays) || (spec.regenDaysMin + spec.regenDaysMax) * 0.5;
    const regenTargetSeconds = Math.round(regenTargetDays * GAME_SECONDS_PER_DAY);
    const regenRemainingSeconds =
      typeof options.regenRemainingSeconds === 'number' && options.regenRemainingSeconds >= 0
        ? Math.round(options.regenRemainingSeconds)
        : stage === VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK
          ? regenTargetSeconds
          : 0;

    const node = {
      nodeId,
      veinId: spec.id,
      habitat: options.habitat || spec.geologyHabitats[0],
      stratumFloor: options.stratumFloor ?? 0,
      position: { x: wx, y: wy, z: wz },
      yaw: Number(options.yaw) || 0,
      anchorGroup,
      stageMesh,
      stage,
      strikeProgress: Number(options.strikeProgress) || 0,
      regenRemainingSeconds,
      regenRemainingDays: regenRemainingSeconds / GAME_SECONDS_PER_DAY,
      regenTargetDays,
      regenTargetSeconds,
      stationRevision: Number(options.stationRevision) || 0,
    };
    this.veinNodes.set(nodeId, node);

    if (this._transactionService) {
      this._transactionService.registerMineralVein(nodeId, spec.id, {
        position: node.position,
        stage: node.stage,
        strikeProgress: node.strikeProgress,
        regenTargetDays: node.regenTargetDays,
        regenRemainingSeconds: node.regenRemainingSeconds,
        revision: node.stationRevision,
      });
    }
    return node;
  }

  populateCanonical24GeologicalSampleField(origin = { x: 0, y: 0, z: 0 }) {
    const spawned = [];
    MINERAL_VEINS_24_CATALOG.forEach((spec, idx) => {
      const col = idx % 6;
      const row = Math.floor(idx / 6);
      const pos = {
        x: (origin.x || 0) + col * 3.5,
        y: origin.y ?? 0,
        z: (origin.z || 0) + row * 3.5,
      };
      spawned.push(this.spawnMineralVeinNode(spec.id, pos));
    });
    return spawned;
  }

  _setVeinStage(node, nextStage) {
    if (node.stage === nextStage) return;
    node.stage = nextStage;
    if (node.stageMesh) {
      node.anchorGroup.remove(node.stageMesh);
    }
    node.stageMesh = buildMineralVeinMesh3D(node.veinId, nextStage);
    node.anchorGroup.add(node.stageMesh);
  }

  strikeMineralVeinWithPickaxe(nodeId, actorContext = {}) {
    const cmdId =
      typeof actorContext.commandId === 'string' && actorContext.commandId.trim().length > 0
        ? actorContext.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    const node = this.veinNodes.get(nodeId);
    if (!node) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'VEIN_NOT_FOUND',
        stationId: String(nodeId || 'missing_vein'),
        consumed: [],
        produced: [],
        yields: [],
        toolDurabilityDelta: 0,
        stationRevision: 0,
        elapsedGameSeconds: 0,
        messageZh: '未找到目标矿脉。',
      };
    }

    const spec = MINERAL_VEINS_BY_ID[node.veinId];

    if (this._transactionService && !actorContext.inventory) {
      const txRes = this._transactionService.mineMineralVein({
        commandId: cmdId || undefined,
        actorId: actorContext.actorId || this._defaultActorId,
        nodeId,
        actorPos: actorContext.actorPos,
        equippedPickaxeId: actorContext.equippedPickaxeId,
        hasEquippedPickaxe: actorContext.hasEquippedPickaxe,
        tool: actorContext.tool,
        toolDurabilityCost: actorContext.toolDurabilityCost,
        deterministicRoll: actorContext.deterministicRoll,
        missedStrike: actorContext.missedStrike === true,
        cancelled: actorContext.cancelled === true,
      });
      const veinState = this._transactionService.getVeinState(nodeId);
      if (veinState) {
        node.strikeProgress = veinState.strikeProgress;
        node.regenRemainingSeconds = veinState.regenRemainingSeconds;
        node.regenRemainingDays = veinState.regenRemainingDays;
        node.stationRevision = veinState.stationRevision;
        this._setVeinStage(node, veinState.stage);
      }
      const enriched = {
        ...txRes,
        yields: Array.isArray(txRes.yields)
          ? txRes.yields.map((y) => ({
              ...y,
              nameZh: y.itemId === spec.primaryItemId ? spec.primaryItemNameZh : undefined,
            }))
          : [],
        messageZh: txRes.ok
          ? txRes.transitionedStage
            ? `成功凿下${spec.primaryItemNameZh}，矿脉进入${
                node.stage === VEIN_DEPLETION_STAGES.CRACKED_HALF ? '裂纹半采' : '采空待再生'
              }阶段。`
            : `挥镐凿击${spec.nameZh}，表面浮现凿痕，尚未脱落矿石。`
          : txRes.reason || '采矿操作未完成。',
      };
      if (cmdId && txRes.ok) {
        this._commandReceipts.set(cmdId, enriched);
      }
      return enriched;
    }

    if (actorContext.cancelled === true) {
      return {
        ok: false,
        code: 'CANCELLED',
        reasonCode: 'CANCELLED',
        stationId: node.nodeId,
        consumed: [],
        produced: [],
        yields: [],
        toolDurabilityDelta: 0,
        stationRevision: node.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: '已取消采矿挥镐动作，未获得任何矿石。',
      };
    }

    // Dry / air-miss strike: STRICTLY 0 fallback minerals!
    if (actorContext.missedStrike === true) {
      node.stationRevision += 1;
      const missRes = {
        ok: true,
        transitionedStage: false,
        stage: node.stage,
        stationId: node.nodeId,
        consumed: [],
        produced: [],
        yields: [],
        toolDurabilityDelta: 0,
        stationRevision: node.stationRevision,
        elapsedGameSeconds: 2,
        reasonCode: 'MISSED_STRIKE',
        messageZh: '矿镐空挥未命中岩壁，未产出任何矿石。',
      };
      if (cmdId) this._commandReceipts.set(cmdId, missRes);
      return missRes;
    }

    const pickaxeId = actorContext.equippedPickaxeId || (actorContext.hasEquippedPickaxe ? 'iron_pickaxe' : null);
    const pickaxe = pickaxeId ? PICKAXE_TIERS[pickaxeId] || PICKAXE_TIERS.iron_pickaxe : null;

    if (!pickaxe) {
      return {
        ok: false,
        code: 'TOOL_BROKEN',
        reasonCode: 'MISSING_PICKAXE',
        stationId: node.nodeId,
        consumed: [],
        produced: [],
        yields: [],
        toolDurabilityDelta: 0,
        stationRevision: node.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: '必须先装备矿镐才能开采岩石矿脉。',
      };
    }

    const d = dist3D(actorContext.actorPos || { x: 9999, y: 0, z: 9999 }, node.position);
    if (d > MAX_MINING_STRIKE_DISTANCE_M) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'OUT_OF_RANGE',
        stationId: node.nodeId,
        distanceM: Number(d.toFixed(2)),
        consumed: [],
        produced: [],
        yields: [],
        toolDurabilityDelta: 0,
        stationRevision: node.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `距离矿脉过远（需走近至 ${MAX_MINING_STRIKE_DISTANCE_M} 米内挥镐开采）。`,
      };
    }

    if (node.stage === VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK) {
      return {
        ok: false,
        code: 'DEPLETED_NODE',
        reasonCode: 'ALREADY_DEPLETED',
        stationId: node.nodeId,
        regenRemainingSeconds: node.regenRemainingSeconds,
        regenRemainingDays: Number(node.regenRemainingDays.toFixed(2)),
        consumed: [],
        produced: [],
        yields: [],
        toolDurabilityDelta: 0,
        stationRevision: node.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `${spec.nameZh}已被采空为裸露母岩，尚需约 ${node.regenRemainingDays.toFixed(1)} 个游戏日自然再生。`,
      };
    }

    if (pickaxe.hardnessRank < spec.minPickaxeRank) {
      return {
        ok: false,
        code: 'TOOL_BROKEN',
        reasonCode: 'PICKAXE_TOO_SOFT',
        stationId: node.nodeId,
        consumed: [],
        produced: [],
        yields: [],
        toolDurabilityDelta: 0,
        stationRevision: node.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `${spec.nameZh}岩质极坚，当前${pickaxe.nameZh}无法凿入，需更高等级钢镐或秘银镐。`,
      };
    }

    const nextProgress = node.strikeProgress + 1;
    if (nextProgress < pickaxe.strikesPerStage) {
      node.strikeProgress = nextProgress;
      node.stationRevision += 1;
      const chipRes = {
        ok: true,
        transitionedStage: false,
        stage: node.stage,
        stationId: node.nodeId,
        consumed: [],
        produced: [],
        yields: [],
        toolDurabilityDelta: 0,
        stationRevision: node.stationRevision,
        elapsedGameSeconds: 3,
        messageZh: `挥动${pickaxe.nameZh}火星四溅，${spec.nameZh}表面浮现凿痕。`,
      };
      if (cmdId) this._commandReceipts.set(cmdId, chipRes);
      return chipRes;
    }

    // Calculate exact harvest yields (NEVER invent default iron ore when empty)
    const yields = [{ itemId: spec.primaryItemId, nameZh: spec.primaryItemNameZh, qty: 2, quantity: 2 }];
    const roll = Number.isFinite(actorContext.deterministicRoll)
      ? actorContext.deterministicRoll
      : ((node.position.x * 13 + node.position.z * 7 + (node.stage === VEIN_DEPLETION_STAGES.INTACT_FULL ? 1 : 2)) & 7) / 8;
    if (spec.companionItemId && roll <= spec.companionChance) {
      yields.push({ itemId: spec.companionItemId, qty: 1, quantity: 1 });
    }

    const produced = yields.map((y) => ({ itemId: y.itemId, quantity: y.qty }));

    // Atomic inventory commit BEFORE mutating node.stage or strikeProgress!
    if (actorContext.inventory) {
      const invCheck = commitAtomicInventoryExchange(actorContext.inventory, {
        actorId: actorContext.actorId || this._defaultActorId,
        maxSlots: actorContext.maxSlots ?? null,
        consumed: [],
        produced,
      });
      if (!invCheck.ok) {
        return {
          ok: false,
          code: invCheck.code,
          reasonCode: invCheck.code,
          stationId: node.nodeId,
          stage: node.stage,
          consumed: [],
          produced: [],
          yields: [],
          toolDurabilityDelta: 0,
          stationRevision: node.stationRevision,
          elapsedGameSeconds: 0,
          reason: invCheck.reason,
          messageZh: '行囊空间已满，无法装入新凿下的矿石，矿脉保持原状未损耗。',
        };
      }
    }

    node.strikeProgress = 0;
    if (node.stage === VEIN_DEPLETION_STAGES.INTACT_FULL) {
      this._setVeinStage(node, VEIN_DEPLETION_STAGES.CRACKED_HALF);
    } else {
      this._setVeinStage(node, VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK);
      node.regenRemainingSeconds = node.regenTargetSeconds;
      node.regenRemainingDays = node.regenTargetDays;
    }
    node.stationRevision += 1;

    const harvestRes = {
      ok: true,
      transitionedStage: true,
      stage: node.stage,
      stationId: node.nodeId,
      consumed: [],
      produced,
      yields,
      toolDurabilityDelta: 0,
      stationRevision: node.stationRevision,
      elapsedGameSeconds: 5,
      messageZh: `成功凿下${spec.primaryItemNameZh}，矿脉进入${
        node.stage === VEIN_DEPLETION_STAGES.CRACKED_HALF ? '裂纹半采' : '采空待再生'
      }阶段。`,
    };
    if (cmdId) this._commandReceipts.set(cmdId, harvestRes);
    return harvestRes;
  }

  advanceGeologicalTimeSeconds(elapsedGameSeconds = 0) {
    const dtSec = Math.max(0, Number(elapsedGameSeconds) || 0);
    if (dtSec <= 0) return { regeneratedCount: 0, regeneratedNodeIds: [] };
    let regeneratedCount = 0;
    const regeneratedNodeIds = [];
    for (const node of this.veinNodes.values()) {
      if (node.stage !== VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK) continue;
      node.regenRemainingSeconds = Math.max(0, node.regenRemainingSeconds - dtSec);
      node.regenRemainingDays = node.regenRemainingSeconds / GAME_SECONDS_PER_DAY;
      if (node.regenRemainingSeconds <= 0) {
        node.regenRemainingSeconds = 0;
        node.regenRemainingDays = 0;
        node.strikeProgress = 0;
        node.stationRevision += 1;
        this._setVeinStage(node, VEIN_DEPLETION_STAGES.INTACT_FULL);
        regeneratedCount += 1;
        regeneratedNodeIds.push(node.nodeId);
      }
    }
    return { regeneratedCount, regeneratedNodeIds };
  }

  advanceGeologicalDayTime(deltaGameDays = 1.0) {
    const dtDays = Math.max(0, Number(deltaGameDays) || 0);
    const res = this.advanceGeologicalTimeSeconds(dtDays * GAME_SECONDS_PER_DAY);
    return { regeneratedCount: res.regeneratedCount, regeneratedNodeIds: res.regeneratedNodeIds };
  }

  exportInteractionSockets() {
    const sockets = [];
    for (const node of this.veinNodes.values()) {
      sockets.push(
        buildCanonicalInteractionSocket({
          id: `socket_vein_${node.nodeId}`,
          entityId: node.nodeId,
          floorId: `stratum_${node.stratumFloor}`,
          actionId: 'mine_mineral_vein',
          position: node.position,
          approachOffsetZ: 1.2,
          approachRadius: MAX_MINING_STRIKE_DISTANCE_M,
          revision: node.stationRevision,
        })
      );
    }
    return sockets;
  }

  serialize() {
    return {
      schemaVersion: 1,
      seq: this._seq,
      veinNodes: Array.from(this.veinNodes.values()).map((n) => ({
        nodeId: n.nodeId,
        veinId: n.veinId,
        habitat: n.habitat,
        stratumFloor: n.stratumFloor,
        position: { ...n.position },
        yaw: n.yaw || 0,
        stage: n.stage,
        strikeProgress: n.strikeProgress,
        regenRemainingSeconds: n.regenRemainingSeconds,
        regenTargetDays: n.regenTargetDays,
        stationRevision: n.stationRevision,
      })),
    };
  }

  hydrate(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return;
    for (const node of this.veinNodes.values()) {
      disposeProductionSceneGroup(node.anchorGroup);
    }
    this.veinNodes.clear();
    if (typeof snapshot.seq === 'number' && snapshot.seq > 0) {
      this._seq = snapshot.seq;
    }
    if (Array.isArray(snapshot.veinNodes)) {
      for (const entry of snapshot.veinNodes) {
        this.spawnMineralVeinNode(entry.veinId, entry.position, {
          nodeId: entry.nodeId,
          habitat: entry.habitat,
          stratumFloor: entry.stratumFloor,
          yaw: entry.yaw,
          initialStage: entry.stage,
          strikeProgress: entry.strikeProgress,
          regenDays: entry.regenTargetDays,
          regenRemainingSeconds: entry.regenRemainingSeconds,
          stationRevision: entry.stationRevision,
        });
      }
    }
  }

  restore(snapshot) {
    return this.hydrate(snapshot);
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (const node of this.veinNodes.values()) {
      disposeProductionSceneGroup(node.anchorGroup);
    }
    this.veinNodes.clear();
    this._commandReceipts.clear();
    this._transactionService = null;
    if (this.sceneRoot) {
      disposeProductionSceneGroup(this.sceneRoot);
    }
  }
}

/* ============================================================================
 * 8. Director 2: MetallurgySmeltingDirector3D (4-Step Blast Furnace Workflow)
 * ========================================================================== */

export class MetallurgySmeltingDirector3D {
  constructor(options = {}) {
    this.sceneRoot = options.sceneRoot || new THREE.Group();
    this.sceneRoot.name = 'metallurgy_smelting_root';
    this.facilities = new Map();
    this._seq = 1;
    this._transactionService = options.transactionService || null;
    this._defaultActorId = options.actorId || 'player';
    this._commandReceipts = new Map();
    this._disposed = false;
  }

  bindTransactionService(service, options = {}) {
    this._transactionService = service || null;
    if (options.actorId) {
      this._defaultActorId = options.actorId;
    }
    if (this._transactionService) {
      for (const st of this.facilities.values()) {
        this._transactionService.registerSmeltingFurnace(st.facilityId, st.facilityType, {
          maxTempC: st.maxTempC,
          position: st.position,
          currentTempC: st.currentTempC,
          chargedFuelId: st.chargedFuelId,
          chargedFluxId: st.chargedFluxId,
          chargedConcentrates: st.chargedConcentrates,
          activeSmeltJob: st.activeSmeltJob,
          revision: st.stationRevision,
        });
      }
    }
    return this;
  }

  registerSmeltingFacility(facilityType, position = { x: 0, y: 0, z: 0 }, options = {}) {
    const typeSpec = METALLURGY_FACILITY_TYPES[facilityType];
    if (!typeSpec) throw new Error(`Unknown metallurgy facilityType: ${facilityType}`);
    const facilityId = options.facilityId || `furnace_${this._seq++}`;
    const meshGroup = buildBlastFurnaceAndCrucible3D();
    meshGroup.position.set(Number(position.x) || 0, Number(position.y) || 0, Number(position.z) || 0);
    this.sceneRoot.add(meshGroup);

    const station = {
      facilityId,
      facilityType: typeSpec.id,
      nameZh: options.nameZh || typeSpec.nameZh,
      maxTempC: options.maxTempC || typeSpec.maxTempC,
      position: { x: meshGroup.position.x, y: meshGroup.position.y, z: meshGroup.position.z },
      meshGroup,
      currentTempC: typeof options.currentTempC === 'number' ? options.currentTempC : 25,
      chargedFuelId: options.chargedFuelId ?? null,
      chargedFluxId: options.chargedFluxId ?? null,
      chargedConcentrates: options.chargedConcentrates ? { ...options.chargedConcentrates } : {},
      activeSmeltJob: options.activeSmeltJob ? { ...options.activeSmeltJob } : null,
      stationRevision: Number(options.stationRevision) || 0,
    };
    this.facilities.set(facilityId, station);
    if (this._transactionService) {
      this._transactionService.registerSmeltingFurnace(facilityId, typeSpec.id, {
        maxTempC: station.maxTempC,
        position: station.position,
        currentTempC: station.currentTempC,
        chargedFuelId: station.chargedFuelId,
        chargedFluxId: station.chargedFluxId,
        chargedConcentrates: station.chargedConcentrates,
        activeSmeltJob: station.activeSmeltJob,
        revision: station.stationRevision,
      });
    }
    return station;
  }

  _verifyFacilityProximity(facilityId, actorPos) {
    const station = this.facilities.get(facilityId);
    if (!station) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'FACILITY_NOT_FOUND',
        stationId: String(facilityId || 'missing_furnace'),
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: 0,
        elapsedGameSeconds: 0,
        messageZh: '未找到指定鼓风高炉设施。',
      };
    }
    const d = dist3D(actorPos || { x: 9999, y: 0, z: 9999 }, station.position);
    if (d > MAX_FACILITY_INTERACTION_DISTANCE_M) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'NOT_AT_FURNACE',
        stationId: station.facilityId,
        distanceM: Number(d.toFixed(2)),
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: station.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: '必须在王都铸造坊、铁匠高炉、矮人矿站或租屋熔炉旁（3.6米内）实地操作。',
      };
    }
    return { ok: true, station };
  }

  // Step 1: Crush & beneficiate raw ore at anvil/stamp trough beside furnace
  // Supports both (facilityId, actorPos, inventory, rawOreItemId, qty, opts)
  // and (facilityId, rawOreOrVeinId, { actorPos, inventory, qty, commandId })!
  crushAndBeneficiateOre(facilityId, actorPos, inventory, rawOreItemId, qty = 1, options = {}) {
    let normPos = actorPos;
    let normInv = inventory;
    let normOreId = rawOreItemId;
    let normQty = qty;
    let normOpts = options || {};

    if (typeof actorPos === 'string') {
      normOreId = actorPos;
      const ctx = inventory && typeof inventory === 'object' ? inventory : {};
      normPos = ctx.actorPos || this.facilities.get(facilityId)?.position || { x: 0, y: 0, z: 0 };
      normInv = ctx.inventory || null;
      normQty = ctx.qty ?? ctx.quantity ?? (typeof rawOreItemId === 'number' ? rawOreItemId : 1);
      normOpts = ctx;
    }

    const cmdId =
      typeof normOpts.commandId === 'string' && normOpts.commandId.trim().length > 0
        ? normOpts.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    const gate = this._verifyFacilityProximity(facilityId, normPos);
    if (!gate.ok) return gate;
    const station = gate.station;

    const resolvedOreId = MINERAL_VEINS_BY_ID[normOreId]?.primaryItemId || normOreId;
    const count = Math.max(1, normQty | 0);
    const concentrateId = String(resolvedOreId || '').startsWith('concentrated_')
      ? resolvedOreId
      : `concentrated_${resolvedOreId}`;

    const consumed = [{ itemId: resolvedOreId, quantity: count }];
    const produced = [{ itemId: concentrateId, quantity: count }];

    if (normInv) {
      const tx = commitAtomicInventoryExchange(normInv, {
        actorId: normOpts.actorId || this._defaultActorId,
        maxSlots: normOpts.maxSlots ?? null,
        consumed,
        produced,
      });
      if (!tx.ok) {
        return {
          ok: false,
          code: tx.code,
          reasonCode: tx.code === 'INVENTORY_FULL' ? 'INVENTORY_FULL' : 'INSUFFICIENT_RAW_ORE',
          stationId: station.facilityId,
          consumed: [],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: station.stationRevision,
          elapsedGameSeconds: 0,
          messageZh:
            tx.code === 'INVENTORY_FULL'
              ? '背包已满，无法容纳洗选后的精矿砂，原矿未扣除。'
              : `背包内缺少足够的原矿 (${resolvedOreId})。`,
        };
      }
    }

    station.stationRevision += 1;
    const res = {
      ok: true,
      stationId: station.facilityId,
      concentrateItemId: concentrateId,
      outputQty: count,
      consumed,
      produced,
      toolDurabilityDelta: 0,
      stationRevision: station.stationRevision,
      elapsedGameSeconds: 15 * count,
      messageZh: `已完成碎矿选矿，筛除脉石碎渣得到精洗矿砂 (${concentrateId} x${count})。`,
    };
    if (cmdId) this._commandReceipts.set(cmdId, res);
    return res;
  }

  // Step 2: Charge fuel, flux & beneficiated ore concentrates into furnace crucible
  // Supports both (facilityId, actorPos, inventory, chargeSpec, opts)
  // and (facilityId, chargeSpec, { actorPos, inventory, commandId })!
  chargeFurnaceFuelAndFlux(facilityId, actorPos, inventory, chargeSpec = {}, options = {}) {
    let normPos = actorPos;
    let normInv = inventory;
    let normSpec = chargeSpec || {};
    let normOpts = options || {};

    if (!isPositionLike(actorPos) && actorPos && typeof actorPos === 'object') {
      normSpec = actorPos;
      const ctx = inventory && typeof inventory === 'object' ? inventory : {};
      normPos = ctx.actorPos || this.facilities.get(facilityId)?.position || { x: 0, y: 0, z: 0 };
      normInv = ctx.inventory || null;
      normOpts = ctx;
    }

    const cmdId =
      typeof normOpts.commandId === 'string' && normOpts.commandId.trim().length > 0
        ? normOpts.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    const gate = this._verifyFacilityProximity(facilityId, normPos);
    if (!gate.ok) return gate;
    const station = gate.station;

    const { fuelItemId, fluxItemId, concentrates = {} } = normSpec;
    if (!fuelItemId) {
      return {
        ok: false,
        code: 'MISSING_MATERIALS',
        reasonCode: 'MISSING_FUEL',
        stationId: station.facilityId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: station.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: '缺少木炭或无烟精煤燃料。',
      };
    }
    if (!fluxItemId) {
      return {
        ok: false,
        code: 'MISSING_MATERIALS',
        reasonCode: 'MISSING_FLUX',
        stationId: station.facilityId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: station.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: '缺少石灰石或硼砂助熔剂。',
      };
    }

    if (normInv) {
      if (getInventoryQty(normInv, fuelItemId, normOpts) < 1) {
        return {
          ok: false,
          code: 'MISSING_MATERIALS',
          reasonCode: 'MISSING_FUEL',
          stationId: station.facilityId,
          consumed: [],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: station.stationRevision,
          elapsedGameSeconds: 0,
          messageZh: '缺少木炭或无烟精煤燃料。',
        };
      }
      if (getInventoryQty(normInv, fluxItemId, normOpts) < 1) {
        return {
          ok: false,
          code: 'MISSING_MATERIALS',
          reasonCode: 'MISSING_FLUX',
          stationId: station.facilityId,
          consumed: [],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: station.stationRevision,
          elapsedGameSeconds: 0,
          messageZh: '缺少石灰石或硼砂助熔剂。',
        };
      }
      for (const [cId, reqQty] of Object.entries(concentrates)) {
        const q = Math.max(1, reqQty | 0);
        if (getInventoryQty(normInv, cId, normOpts) < q) {
          return {
            ok: false,
            code: 'MISSING_MATERIALS',
            reasonCode: 'MISSING_CONCENTRATE',
            stationId: station.facilityId,
            consumed: [],
            produced: [],
            toolDurabilityDelta: 0,
            stationRevision: station.stationRevision,
            elapsedGameSeconds: 0,
            messageZh: `精矿配料不足：${cId}`,
          };
        }
      }
    }

    const consumed = [
      { itemId: fuelItemId, quantity: 1 },
      { itemId: fluxItemId, quantity: 1 },
    ];
    for (const [cId, reqQty] of Object.entries(concentrates)) {
      consumed.push({ itemId: cId, quantity: Math.max(1, reqQty | 0) });
    }

    if (normInv) {
      const tx = commitAtomicInventoryExchange(normInv, {
        actorId: normOpts.actorId || this._defaultActorId,
        maxSlots: normOpts.maxSlots ?? null,
        consumed,
        produced: [],
      });
      if (!tx.ok) {
        return {
          ok: false,
          code: tx.code,
          reasonCode: 'MISSING_CONCENTRATE',
          stationId: station.facilityId,
          consumed: [],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: station.stationRevision,
          elapsedGameSeconds: 0,
          messageZh: tx.reason,
        };
      }
    }

    for (const [cId, reqQty] of Object.entries(concentrates)) {
      const q = Math.max(1, reqQty | 0);
      station.chargedConcentrates[cId] = (station.chargedConcentrates[cId] || 0) + q;
    }
    station.chargedFuelId = fuelItemId;
    station.chargedFluxId = fluxItemId;
    station.stationRevision += 1;

    const res = {
      ok: true,
      stationId: station.facilityId,
      chargedFuelId: fuelItemId,
      chargedFluxId: fluxItemId,
      chargedConcentrates: { ...station.chargedConcentrates },
      consumed,
      produced: [],
      toolDurabilityDelta: 0,
      stationRevision: station.stationRevision,
      elapsedGameSeconds: 20,
      messageZh: '精矿、燃料与助熔剂已按配比投入高炉坩埚。',
    };
    if (cmdId) this._commandReceipts.set(cmdId, res);
    return res;
  }

  // Step 3: Pull bellows to bring furnace chamber into target thermal band (650C / 1080C / 1380C / 1620C)
  // Supports both (facilityId, actorPos, targetTempC, opts) and (facilityId, tempOrDeltaC, { actorPos, commandId })!
  pumpBellowsToTemperature(facilityId, actorPos, targetTempC, options = {}) {
    let normPos = actorPos;
    let rawTemp = targetTempC;
    let normOpts = options || {};
    let isDeltaForm = false;

    if (typeof actorPos === 'number') {
      rawTemp = actorPos;
      isDeltaForm = rawTemp > 0 && rawTemp < 400;
      const ctx = targetTempC && typeof targetTempC === 'object' ? targetTempC : {};
      normPos = ctx.actorPos || this.facilities.get(facilityId)?.position || { x: 0, y: 0, z: 0 };
      normOpts = ctx;
    }

    const cmdId =
      typeof normOpts.commandId === 'string' && normOpts.commandId.trim().length > 0
        ? normOpts.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    const gate = this._verifyFacilityProximity(facilityId, normPos);
    if (!gate.ok) return gate;
    const station = gate.station;
    if (!station.chargedFuelId) {
      return {
        ok: false,
        code: 'MISSING_MATERIALS',
        reasonCode: 'NO_FUEL_CHARGED',
        stationId: station.facilityId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: station.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: '炉膛尚未投入木炭或无烟煤燃料。',
      };
    }

    const desired = isDeltaForm
      ? Math.min(station.maxTempC, Math.max(station.currentTempC, 430) + Number(rawTemp))
      : Number(rawTemp) || 1080;

    if (desired > station.maxTempC) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'EXCEEDS_FURNACE_MAX_TEMP',
        stationId: station.facilityId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: station.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `${station.nameZh}最高炉温为 ${station.maxTempC}C，需前往王都铸造坊或矮人地热熔炉。`,
      };
    }
    if (desired >= 1250 && station.chargedFuelId === 'fuel_charcoal' && desired > 1400) {
      return {
        ok: false,
        code: 'CRAFT_FAILED',
        reasonCode: 'FUEL_CALORIFIC_LIMIT',
        stationId: station.facilityId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: station.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: '普通木炭难以维持极高温熔炼，请改用无烟精煤或地热魔晶火核。',
      };
    }

    station.currentTempC = desired;
    station.stationRevision += 1;
    const res = {
      ok: true,
      stationId: station.facilityId,
      currentTempC: station.currentTempC,
      consumed: [],
      produced: [],
      toolDurabilityDelta: 0,
      stationRevision: station.stationRevision,
      elapsedGameSeconds: 15,
      messageZh: `拉动双革风箱鼓风助燃，炉膛温度稳定升至 ${station.currentTempC}C。`,
    };
    if (cmdId) this._commandReceipts.set(cmdId, res);
    return res;
  }

  // Step 4: Pour molten crucible into foundry sand mold -> 16 standard ingots, blanks, fasteners & clear glass vials
  // Strictly 0 fallback ingots on thermal/flux failure or cancellation, and full rollback on INVENTORY_FULL!
  pourCrucibleIntoSandMold(facilityId, actorPos, inventory, castingRecipeId, options = {}) {
    let normPos = actorPos;
    let normInv = inventory;
    let normRecipeId = castingRecipeId;
    let normOpts = options || {};

    if (typeof actorPos === 'string') {
      normRecipeId = actorPos;
      const ctx = inventory && typeof inventory === 'object' ? inventory : {};
      normPos = ctx.actorPos || this.facilities.get(facilityId)?.position || { x: 0, y: 0, z: 0 };
      normInv = ctx.inventory || null;
      normOpts = ctx;
    }

    const cmdId =
      typeof normOpts.commandId === 'string' && normOpts.commandId.trim().length > 0
        ? normOpts.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    if (normOpts.cancelled === true) {
      return {
        ok: false,
        code: 'CANCELLED',
        reasonCode: 'CANCELLED',
        stationId: String(facilityId || 'missing_furnace'),
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: this.facilities.get(facilityId)?.stationRevision || 0,
        elapsedGameSeconds: 0,
        messageZh: '已取消浇铸脱模，未生成任何铸锭。',
      };
    }

    const gate = this._verifyFacilityProximity(facilityId, normPos);
    if (!gate.ok) return gate;
    const station = gate.station;
    const recipe = METALLURGY_CASTINGS_BY_ID[normRecipeId];
    if (!recipe) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'UNKNOWN_CASTING_RECIPE',
        stationId: station.facilityId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: station.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `未知熔铸配方：${normRecipeId}`,
      };
    }

    const zone = FURNACE_THERMAL_ZONES[recipe.thermalZoneId];
    if (station.currentTempC < zone.minTempC || station.currentTempC > zone.maxTempC) {
      return {
        ok: false,
        code: 'CRAFT_FAILED',
        reasonCode: 'WRONG_THERMAL_ZONE',
        stationId: station.facilityId,
        recipeId: recipe.id,
        currentTempC: station.currentTempC,
        expectedZone: zone,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: station.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `炉温不匹配：${recipe.nameZh}需处于${zone.nameZh}（${zone.minTempC}C~${zone.maxTempC}C），当前 ${station.currentTempC}C。`,
      };
    }

    if (station.chargedFluxId !== recipe.requiredFluxId) {
      return {
        ok: false,
        code: 'CRAFT_FAILED',
        reasonCode: 'FLUX_MISMATCH',
        stationId: station.facilityId,
        recipeId: recipe.id,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: station.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `${recipe.nameZh}需使用助熔剂 ${recipe.requiredFluxId} 造渣去杂。`,
      };
    }

    for (const [reqConc, reqQty] of Object.entries(recipe.requiredConcentrates)) {
      if ((station.chargedConcentrates[reqConc] || 0) < reqQty) {
        return {
          ok: false,
          code: 'MISSING_MATERIALS',
          reasonCode: 'INSUFFICIENT_CHARGED_CONCENTRATE',
          stationId: station.facilityId,
          recipeId: recipe.id,
          consumed: [],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: station.stationRevision,
          elapsedGameSeconds: 0,
          messageZh: `坩埚内缺少精矿 ${reqConc}（需 ${reqQty} 份）。`,
        };
      }
    }

    const produced = [{ itemId: recipe.outputItemId, quantity: recipe.outputQty }];

    // Verify bag space BEFORE draining crucible so INVENTORY_FULL loses 0 molten ore!
    if (normInv) {
      const tx = commitAtomicInventoryExchange(normInv, {
        actorId: normOpts.actorId || this._defaultActorId,
        maxSlots: normOpts.maxSlots ?? null,
        consumed: [],
        produced,
      });
      if (!tx.ok) {
        return {
          ok: false,
          code: tx.code,
          reasonCode: 'INVENTORY_FULL',
          stationId: station.facilityId,
          recipeId: recipe.id,
          consumed: [],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: station.stationRevision,
          elapsedGameSeconds: 0,
          messageZh: '背包已满，无法取出铸锭，炽热熔液仍保留于高炉坩埚中未损失。',
        };
      }
    }

    for (const [reqConc, reqQty] of Object.entries(recipe.requiredConcentrates)) {
      station.chargedConcentrates[reqConc] -= reqQty;
      if (station.chargedConcentrates[reqConc] <= 0) delete station.chargedConcentrates[reqConc];
    }
    station.chargedFuelId = null;
    station.chargedFluxId = null;
    station.currentTempC = 320;
    station.stationRevision += 1;

    const res = {
      ok: true,
      stationId: station.facilityId,
      recipeId: recipe.id,
      castingId: recipe.id,
      outputItemId: recipe.outputItemId,
      outputQty: recipe.outputQty,
      nameZh: recipe.nameZh,
      consumed: [],
      produced,
      toolDurabilityDelta: 0,
      stationRevision: station.stationRevision,
      elapsedGameSeconds: 30,
      messageZh: `倾倒炽热坩埚入砂模冷却脱模，成功铸出${recipe.nameZh} x${recipe.outputQty}。`,
    };
    if (cmdId) this._commandReceipts.set(cmdId, res);
    return res;
  }

  advanceSmeltingTimeSeconds(elapsedGameSeconds = 0) {
    const dtSec = Math.max(0, Number(elapsedGameSeconds) || 0);
    if (dtSec <= 0) return { completedFacilityIds: [] };
    const completedFacilityIds = [];
    for (const station of this.facilities.values()) {
      const job = station.activeSmeltJob;
      if (!job || job.status !== 'smelting') continue;
      job.elapsedSec = Math.min(job.totalDurationSec, (job.elapsedSec || 0) + dtSec);
      job.remainingSec = Math.max(0, job.totalDurationSec - job.elapsedSec);
      if (job.remainingSec <= 0) {
        job.remainingSec = 0;
        job.status = 'ready_to_collect';
        station.stationRevision += 1;
        completedFacilityIds.push(station.facilityId);
      }
    }
    return { completedFacilityIds };
  }

  exportInteractionSockets() {
    const sockets = [];
    for (const station of this.facilities.values()) {
      sockets.push(
        buildCanonicalInteractionSocket({
          id: `socket_furnace_${station.facilityId}`,
          entityId: station.facilityId,
          floorId: 'ground',
          actionId: 'smelt_metallurgy_furnace',
          position: station.position,
          approachOffsetZ: 1.35,
          approachRadius: MAX_FACILITY_INTERACTION_DISTANCE_M,
          revision: station.stationRevision,
        })
      );
      sockets.push(
        buildCanonicalInteractionSocket({
          id: `socket_anvil_${station.facilityId}`,
          entityId: station.facilityId,
          floorId: 'ground',
          actionId: 'forge_blacksmith_anvil',
          position: {
            x: station.position.x + 0.95,
            y: station.position.y,
            z: station.position.z + 0.25,
          },
          approachOffsetZ: 1.05,
          approachRadius: MAX_FACILITY_INTERACTION_DISTANCE_M,
          revision: station.stationRevision,
        })
      );
    }
    return sockets;
  }

  serialize() {
    return {
      schemaVersion: 1,
      seq: this._seq,
      facilities: Array.from(this.facilities.values()).map((s) => ({
        facilityId: s.facilityId,
        facilityType: s.facilityType,
        nameZh: s.nameZh,
        maxTempC: s.maxTempC,
        position: { ...s.position },
        currentTempC: s.currentTempC,
        chargedFuelId: s.chargedFuelId,
        chargedFluxId: s.chargedFluxId,
        chargedConcentrates: { ...s.chargedConcentrates },
        activeSmeltJob: s.activeSmeltJob ? { ...s.activeSmeltJob } : null,
        stationRevision: s.stationRevision,
      })),
    };
  }

  hydrate(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return;
    for (const st of this.facilities.values()) {
      disposeProductionSceneGroup(st.meshGroup);
    }
    this.facilities.clear();
    if (typeof snapshot.seq === 'number' && snapshot.seq > 0) {
      this._seq = snapshot.seq;
    }
    if (Array.isArray(snapshot.facilities)) {
      for (const entry of snapshot.facilities) {
        this.registerSmeltingFacility(entry.facilityType, entry.position, {
          facilityId: entry.facilityId,
          nameZh: entry.nameZh,
          maxTempC: entry.maxTempC,
          currentTempC: entry.currentTempC,
          chargedFuelId: entry.chargedFuelId,
          chargedFluxId: entry.chargedFluxId,
          chargedConcentrates: entry.chargedConcentrates,
          activeSmeltJob: entry.activeSmeltJob,
          stationRevision: entry.stationRevision,
        });
      }
    }
  }

  restore(snapshot) {
    return this.hydrate(snapshot);
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (const st of this.facilities.values()) {
      disposeProductionSceneGroup(st.meshGroup);
    }
    this.facilities.clear();
    this._commandReceipts.clear();
    this._transactionService = null;
    if (this.sceneRoot) {
      disposeProductionSceneGroup(this.sceneRoot);
    }
  }
}

/* ============================================================================
 * 9. Director 3: AlchemyAndDyeDistilleryDirector3D (Mortar + Retort + 36 Dyes)
 * ========================================================================== */

export class AlchemyAndDyeDistilleryDirector3D {
  constructor(options = {}) {
    this.sceneRoot = options.sceneRoot || new THREE.Group();
    this.sceneRoot.name = 'alchemy_and_dye_distillery_root';
    this.facilities = new Map();
    this._seq = 1;
    this._transactionService = options.transactionService || null;
    this._defaultActorId = options.actorId || 'player';
    this._commandReceipts = new Map();
    this._disposed = false;
  }

  bindTransactionService(service, options = {}) {
    this._transactionService = service || null;
    if (options.actorId) {
      this._defaultActorId = options.actorId;
    }
    if (this._transactionService) {
      for (const bench of this.facilities.values()) {
        this._transactionService.registerAlchemyBench(bench.benchId, bench.facilityType, {
          position: bench.position,
          sortedTray: bench.sortedTray,
          processedPowders: bench.processedPowders,
          revision: bench.stationRevision,
        });
      }
    }
    return this;
  }

  registerAlchemyBench(facilityType, position = { x: 0, y: 0, z: 0 }, options = {}) {
    const typeSpec = ALCHEMY_FACILITY_TYPES[facilityType];
    if (!typeSpec) throw new Error(`Unknown alchemy facilityType: ${facilityType}`);
    const benchId = options.benchId || `alchemy_bench_${this._seq++}`;
    const meshGroup = buildAlchemyDistilleryBench3D();
    meshGroup.position.set(Number(position.x) || 0, Number(position.y) || 0, Number(position.z) || 0);
    this.sceneRoot.add(meshGroup);

    const bench = {
      benchId,
      facilityType: typeSpec.id,
      nameZh: options.nameZh || typeSpec.nameZh,
      position: { x: meshGroup.position.x, y: meshGroup.position.y, z: meshGroup.position.z },
      meshGroup,
      sortedTray: options.sortedTray ? { ...options.sortedTray } : {},
      processedPowders: options.processedPowders ? { ...options.processedPowders } : {},
      stationRevision: Number(options.stationRevision) || 0,
    };
    this.facilities.set(benchId, bench);
    if (this._transactionService) {
      this._transactionService.registerAlchemyBench(benchId, typeSpec.id, {
        position: bench.position,
        sortedTray: bench.sortedTray,
        processedPowders: bench.processedPowders,
        revision: bench.stationRevision,
      });
    }
    return bench;
  }

  _verifyBenchProximity(benchId, actorPos) {
    const bench = this.facilities.get(benchId);
    if (!bench) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'BENCH_NOT_FOUND',
        stationId: String(benchId || 'missing_bench'),
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: 0,
        elapsedGameSeconds: 0,
        messageZh: '未找到指定炼金蒸馏台。',
      };
    }
    const d = dist3D(actorPos || { x: 9999, y: 0, z: 9999 }, bench.position);
    if (d > MAX_FACILITY_INTERACTION_DISTANCE_M) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'NOT_AT_ALCHEMY_BENCH',
        stationId: bench.benchId,
        distanceM: Number(d.toFixed(2)),
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: '必须在城邦百草药铺、地下蕈人药圃台或租屋炼金蒸馏台旁（3.6米内）实地配药熬染。',
      };
    }
    return { ok: true, bench };
  }

  // Step 0 (Optional Workshop Prep): Render raw beeswax, flaxseed, or grain harvest into base alchemy solvent
  prepareBaseSolventOnBench(benchId, actorPos, inventory, rawInputId, qty = 1, options = {}) {
    const cmdId =
      typeof options.commandId === 'string' && options.commandId.trim().length > 0
        ? options.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    const gate = this._verifyBenchProximity(benchId, actorPos);
    if (!gate.ok) return gate;
    const bench = gate.bench;
    const count = Math.max(1, qty | 0);
    const bridge = resolveUpstreamReagentBridgeEntry(rawInputId);
    const solventId =
      bridge?.convertibleSolventId ||
      (rawInputId === 'fauna_honeybee_beeswax' || rawInputId === 'pure_golden_beeswax'
        ? 'solvent_beeswax_salve_base'
        : rawInputId === 'crop_silverstream_flax'
          ? 'solvent_linseed_oil'
          : rawInputId === 'crop_brewers_two_row_barley' || rawInputId === 'crop_goldenspike_wheat'
            ? 'solvent_distilled_grain_spirit'
            : null);
    if (!solventId) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'NOT_SOLVENT_PRECURSOR',
        stationId: bench.benchId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `${rawInputId} 无法直接萃取或融化为炼金基底溶剂。`,
      };
    }
    const consumeId =
      getInventoryQty(inventory, rawInputId, options) >= count
        ? rawInputId
        : bridge && getInventoryQty(inventory, bridge.id, options) >= count
          ? bridge.id
          : rawInputId;

    const consumed = [{ itemId: consumeId, quantity: count }];
    const produced = [{ itemId: solventId, quantity: count }];

    const tx = commitAtomicInventoryExchange(inventory, {
      actorId: options.actorId || this._defaultActorId,
      maxSlots: options.maxSlots ?? null,
      consumed,
      produced,
    });
    if (!tx.ok) {
      return {
        ok: false,
        code: tx.code,
        reasonCode: tx.code === 'INVENTORY_FULL' ? 'INVENTORY_FULL' : 'MISSING_SOLVENT_PRECURSOR',
        stationId: bench.benchId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh:
          tx.code === 'INVENTORY_FULL'
            ? '背包空间已满，无法装入精制基底溶剂，原料未扣除。'
            : `背包内缺少足够的基底原料 (${rawInputId})。`,
      };
    }

    bench.stationRevision += 1;
    const solvName = ALCHEMY_BASE_SOLVENTS[solventId]?.nameZh || solventId;
    const res = {
      ok: true,
      stationId: bench.benchId,
      consumedItemId: consumeId,
      solventId,
      outputQty: count,
      consumed,
      produced,
      toolDurabilityDelta: 0,
      stationRevision: bench.stationRevision,
      elapsedGameSeconds: 20 * count,
      messageZh: `已在炼金台文火精制出【${solvName}】x${count}。`,
    };
    if (cmdId) this._commandReceipts.set(cmdId, res);
    return res;
  }

  // Step 1: Sort & clean raw herbs, flowers, pigment minerals, homestead crops, or gentle small-critter harvests onto bench tray
  sortRawReagentsOntoTray(benchId, actorPos, inventory, reagentCounts = {}, options = {}) {
    const cmdId =
      typeof options.commandId === 'string' && options.commandId.trim().length > 0
        ? options.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    const gate = this._verifyBenchProximity(benchId, actorPos);
    if (!gate.ok) return gate;
    const bench = gate.bench;

    const consumed = [];
    for (const [rId, rawQty] of Object.entries(reagentCounts)) {
      const q = Math.max(1, rawQty | 0);
      const bridge = resolveUpstreamReagentBridgeEntry(rId);
      const actualId =
        getInventoryQty(inventory, rId, options) >= q
          ? rId
          : bridge && getInventoryQty(inventory, bridge.id, options) >= q
            ? bridge.id
            : rId;
      if (inventory && getInventoryQty(inventory, actualId, options) < q) {
        return {
          ok: false,
          code: 'MISSING_MATERIALS',
          reasonCode: 'MISSING_RAW_REAGENT',
          stationId: bench.benchId,
          consumed: [],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: bench.stationRevision,
          elapsedGameSeconds: 0,
          messageZh: `缺少原料：${rId}`,
        };
      }
      consumed.push({ itemId: actualId, quantity: q });
    }

    if (inventory && consumed.length > 0) {
      const tx = commitAtomicInventoryExchange(inventory, {
        actorId: options.actorId || this._defaultActorId,
        maxSlots: options.maxSlots ?? null,
        consumed,
        produced: [],
      });
      if (!tx.ok) {
        return {
          ok: false,
          code: tx.code,
          reasonCode: 'MISSING_RAW_REAGENT',
          stationId: bench.benchId,
          consumed: [],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: bench.stationRevision,
          elapsedGameSeconds: 0,
          messageZh: tx.reason,
        };
      }
    }

    for (const item of consumed) {
      bench.sortedTray[item.itemId] = (bench.sortedTray[item.itemId] || 0) + item.quantity;
    }
    bench.stationRevision += 1;

    const res = {
      ok: true,
      stationId: bench.benchId,
      sortedTray: { ...bench.sortedTray },
      consumed,
      produced: [],
      toolDurabilityDelta: 0,
      stationRevision: bench.stationRevision,
      elapsedGameSeconds: 10,
      messageZh: '已完成药材、农庄本草、温和生物采集物与矿物原石净选分拣。',
    };
    if (cmdId) this._commandReceipts.set(cmdId, res);
    return res;
  }

  // Step 2: Grind in bluestone mortar (mortar_grind) or dry gently over low brazier (gentle_dry)
  grindOrDryReagentsInMortar(benchId, actorPos, reagentId, method = 'mortar_grind', qty = 1, options = {}) {
    const cmdId =
      typeof options.commandId === 'string' && options.commandId.trim().length > 0
        ? options.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    const gate = this._verifyBenchProximity(benchId, actorPos);
    if (!gate.ok) return gate;
    const bench = gate.bench;
    const count = Math.max(1, qty | 0);

    const bridge = resolveUpstreamReagentBridgeEntry(reagentId);
    let trayKey = (bench.sortedTray[reagentId] || 0) >= count ? reagentId : null;
    if (!trayKey && bridge && (bench.sortedTray[bridge.id] || 0) >= count) {
      trayKey = bridge.id;
    }
    if (!trayKey) {
      return {
        ok: false,
        code: 'MISSING_MATERIALS',
        reasonCode: 'REAGENT_NOT_SORTED_ON_TRAY',
        stationId: bench.benchId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `请先将 ${reagentId} 分拣至药台托盘再行研磨或烘干。`,
      };
    }
    bench.sortedTray[trayKey] -= count;
    if (bench.sortedTray[trayKey] <= 0) delete bench.sortedTray[trayKey];

    const prefix = method === 'gentle_dry' ? 'dried_' : 'ground_';
    const primaryCanon = bridge?.canonicalReagents?.[0] || trayKey;
    const processedKey = `${prefix}${primaryCanon}`;
    bench.processedPowders[processedKey] = (bench.processedPowders[processedKey] || 0) + count;
    if (!bench._processedOriginPool) bench._processedOriginPool = {};
    if (trayKey !== primaryCanon) {
      const rawProcessedKey = `${prefix}${trayKey}`;
      bench._processedOriginPool[rawProcessedKey] = (bench._processedOriginPool[rawProcessedKey] || 0) + count;
    }
    if (bridge && Array.isArray(bridge.canonicalReagents) && bridge.canonicalReagents.length > 1) {
      if (!bench._multiCanonicalTokens) bench._multiCanonicalTokens = [];
      for (let i = 0; i < count; i++) {
        bench._multiCanonicalTokens.push({
          methodPrefix: prefix,
          primaryCanon,
          alternates: [...bridge.canonicalReagents],
        });
      }
    }
    bench.stationRevision += 1;

    const res = {
      ok: true,
      stationId: bench.benchId,
      processedKey,
      canonicalReagentId: primaryCanon,
      sourceReagentId: trayKey,
      qty: count,
      consumed: [],
      produced: [],
      toolDurabilityDelta: 0,
      stationRevision: bench.stationRevision,
      elapsedGameSeconds: 12 * count,
      messageZh:
        method === 'gentle_dry'
          ? `已文火慢烘去除多余水汽，制得干制熟药 (${processedKey})。`
          : `已在青石药臼中细细捣碎研磨成均匀细粉 (${processedKey})。`,
    };
    if (cmdId) this._commandReceipts.set(cmdId, res);
    return res;
  }

  // Step 3: Simmer/distill in glass alembic retort with chosen base solvent & bottle into glass vial / dye jar
  // Strictly 0 fallback items on failure/cancellation, and full atomic rollback on INVENTORY_FULL!
  distillOrSimmerRecipe(benchId, actorPos, inventory, recipeIdOrAlias, chosenSolventId, options = {}) {
    const cmdId =
      typeof options.commandId === 'string' && options.commandId.trim().length > 0
        ? options.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    if (options.cancelled === true) {
      return {
        ok: false,
        code: 'CANCELLED',
        reasonCode: 'CANCELLED',
        stationId: String(benchId || 'missing_bench'),
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: this.facilities.get(benchId)?.stationRevision || 0,
        elapsedGameSeconds: 0,
        messageZh: '已取消蒸馏工序，未生成任何药剂或染膏。',
      };
    }

    const gate = this._verifyBenchProximity(benchId, actorPos);
    if (!gate.ok) return gate;
    const bench = gate.bench;

    const recipe =
      ALCHEMY_RECIPES_BY_ID[recipeIdOrAlias] || resolveCraftableGarmentDye(recipeIdOrAlias);
    if (!recipe) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'UNKNOWN_ALCHEMY_RECIPE',
        stationId: bench.benchId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `未知炼药或制染配方：${recipeIdOrAlias}`,
      };
    }

    const effectiveSolventId = chosenSolventId || recipe.solventId;
    const allowsBeeswaxPasteMordant =
      effectiveSolventId === 'solvent_beeswax_salve_base' &&
      (recipe.category === 'garment_dye' || recipe.id === 'potion_nightvision_glow_eyedrops');

    if (effectiveSolventId !== recipe.solventId && !allowsBeeswaxPasteMordant) {
      const expectedSolvent = ALCHEMY_BASE_SOLVENTS[recipe.solventId]?.nameZh || recipe.solventId;
      return {
        ok: false,
        code: 'CRAFT_FAILED',
        reasonCode: 'SOLVENT_MISMATCH',
        stationId: bench.benchId,
        recipeId: recipe.id,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `${recipe.nameZh}需要使用基底溶剂【${expectedSolvent}】进行萃取蒸馏。`,
      };
    }

    let actualSolventItemId = null;
    if (!inventory || getInventoryQty(inventory, effectiveSolventId, options) >= 1) {
      actualSolventItemId = effectiveSolventId;
    } else if (effectiveSolventId === 'solvent_beeswax_salve_base') {
      if (getInventoryQty(inventory, 'pure_golden_beeswax', options) >= 1) {
        actualSolventItemId = 'pure_golden_beeswax';
      } else if (getInventoryQty(inventory, 'fauna_honeybee_beeswax', options) >= 1) {
        actualSolventItemId = 'fauna_honeybee_beeswax';
      }
    }
    if (!actualSolventItemId) {
      return {
        ok: false,
        code: 'MISSING_MATERIALS',
        reasonCode: 'MISSING_SOLVENT',
        stationId: bench.benchId,
        recipeId: recipe.id,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `缺少基底溶剂：${ALCHEMY_BASE_SOLVENTS[effectiveSolventId]?.nameZh || effectiveSolventId}`,
      };
    }

    let usedVesselId = null;
    if (!inventory || getInventoryQty(inventory, recipe.vesselItemId, options) >= 1) {
      usedVesselId = recipe.vesselItemId;
    } else if (recipe.category === 'garment_dye' && getInventoryQty(inventory, 'empty_glass_vial', options) >= 1) {
      usedVesselId = 'empty_glass_vial';
    }
    if (!usedVesselId) {
      return {
        ok: false,
        code: 'MISSING_MATERIALS',
        reasonCode: 'MISSING_EMPTY_VESSEL',
        stationId: bench.benchId,
        recipeId: recipe.id,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `缺少盛装容器（${recipe.vesselItemId === 'empty_glass_vial' ? '空玻璃药瓶' : '陶制染膏罐或空玻璃药瓶'}）。`,
      };
    }

    const prefix = recipe.processMethod === 'gentle_dry' ? 'dried_' : 'ground_';
    const altPrefix = prefix === 'dried_' ? 'ground_' : 'dried_';

    const candidateRoutes = [
      recipe.rawReagents,
      ...(GENTLE_HARVEST_ALTERNATIVE_RECIPE_ROUTES[recipe.id] || []),
    ];

    let matchedPowderKeys = null;
    let firstMissingKey = `${prefix}${recipe.rawReagents[0]}`;

    for (const route of candidateRoutes) {
      const tempCounts = { ...bench.processedPowders };
      const chosenKeys = [];
      let routeOk = true;
      for (const reqRawId of route) {
        const exactKey = `${prefix}${reqRawId}`;
        const crossMethodKey = `${altPrefix}${reqRawId}`;
        if ((tempCounts[exactKey] || 0) >= 1) {
          tempCounts[exactKey] -= 1;
          chosenKeys.push(exactKey);
        } else if (
          Array.isArray(bench._multiCanonicalTokens) &&
          bench._multiCanonicalTokens.some(
            (tok) =>
              tok.alternates.includes(reqRawId) &&
              (tempCounts[`${tok.methodPrefix}${tok.primaryCanon}`] || 0) >= 1
          )
        ) {
          const tok = bench._multiCanonicalTokens.find(
            (t) =>
              t.alternates.includes(reqRawId) &&
              (tempCounts[`${t.methodPrefix}${t.primaryCanon}`] || 0) >= 1
          );
          const tokKey = `${tok.methodPrefix}${tok.primaryCanon}`;
          tempCounts[tokKey] -= 1;
          chosenKeys.push(tokKey);
        } else if (route !== recipe.rawReagents && (tempCounts[crossMethodKey] || 0) >= 1) {
          tempCounts[crossMethodKey] -= 1;
          chosenKeys.push(crossMethodKey);
        } else {
          if (route === recipe.rawReagents) firstMissingKey = exactKey;
          routeOk = false;
          break;
        }
      }
      if (routeOk) {
        matchedPowderKeys = chosenKeys;
        break;
      }
    }

    if (!matchedPowderKeys) {
      return {
        ok: false,
        code: 'MISSING_MATERIALS',
        reasonCode: 'MISSING_PROCESSED_POWDER',
        stationId: bench.benchId,
        recipeId: recipe.id,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `尚未在药臼完成预处理工序：需先制备 ${firstMissingKey}。`,
      };
    }

    const consumed = [
      { itemId: actualSolventItemId, quantity: 1 },
      { itemId: usedVesselId, quantity: 1 },
    ];
    const produced = [{ itemId: recipe.id, quantity: recipe.outputQty }];

    // Atomic bag exchange BEFORE deducting processedPowders!
    if (inventory) {
      const tx = commitAtomicInventoryExchange(inventory, {
        actorId: options.actorId || this._defaultActorId,
        maxSlots: options.maxSlots ?? null,
        consumed,
        produced,
      });
      if (!tx.ok) {
        return {
          ok: false,
          code: tx.code,
          reasonCode: tx.code === 'INVENTORY_FULL' ? 'INVENTORY_FULL' : 'MISSING_SOLVENT',
          stationId: bench.benchId,
          recipeId: recipe.id,
          consumed: [],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: bench.stationRevision,
          elapsedGameSeconds: 0,
          messageZh:
            tx.code === 'INVENTORY_FULL'
              ? '背包已满，无法装入炼成药剂或染膏，全部溶剂、空瓶与药粉均保留未扣。'
              : tx.reason,
        };
      }
    }

    for (const k of matchedPowderKeys) {
      bench.processedPowders[k] -= 1;
      if (bench.processedPowders[k] <= 0) delete bench.processedPowders[k];
    }
    bench.stationRevision += 1;

    const res = {
      ok: true,
      stationId: bench.benchId,
      recipeId: recipe.id,
      category: recipe.category,
      nameZh: recipe.nameZh,
      outputQty: recipe.outputQty,
      vesselUsedId: usedVesselId,
      solventUsedId: effectiveSolventId,
      colorHex: recipe.colorHex || null,
      boundedEffect: recipe.boundedEffect,
      consumed,
      produced,
      toolDurabilityDelta: 0,
      stationRevision: bench.stationRevision,
      elapsedGameSeconds: 60,
      messageZh: `玻璃曲颈甑文火冷凝萃取完毕，成功炼得【${recipe.nameZh}】x${recipe.outputQty}。`,
    };
    if (cmdId) this._commandReceipts.set(cmdId, res);
    return res;
  }

  /**
   * Executes the full 3-step physical bench workflow (sort -> mortar/dry -> alembic distill)
   * atomically with savepoint rollback if any stage (including INVENTORY_FULL or MISSING_SOLVENT) fails!
   */
  craftAlchemyOrDyeFromHarvestsAtBench(benchId, actorPos, inventory, craftSpec = {}, options = {}) {
    const mergedOpts = { ...craftSpec, ...options };
    const cmdId =
      typeof mergedOpts.commandId === 'string' && mergedOpts.commandId.trim().length > 0
        ? mergedOpts.commandId.trim()
        : null;
    if (cmdId && this._commandReceipts.has(cmdId)) {
      return { ...this._commandReceipts.get(cmdId), idempotentReplay: true };
    }

    const gate = this._verifyBenchProximity(benchId, actorPos);
    if (!gate.ok) return gate;
    const bench = gate.bench;

    const recipe =
      ALCHEMY_RECIPES_BY_ID[craftSpec.recipeId] || resolveCraftableGarmentDye(craftSpec.recipeId);
    if (!recipe) {
      return {
        ok: false,
        code: 'INVALID_STATION',
        reasonCode: 'UNKNOWN_ALCHEMY_RECIPE',
        stationId: bench.benchId,
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: bench.stationRevision,
        elapsedGameSeconds: 0,
        messageZh: `未知炼药或制染配方：${craftSpec.recipeId}`,
      };
    }

    const invSp = isInventoryServiceLike(inventory)
      ? inventory.createSavepoint()
      : createLegacyInventorySavepoint(inventory);
    const prevTray = { ...bench.sortedTray };
    const prevPowders = { ...bench.processedPowders };
    const prevTokens = Array.isArray(bench._multiCanonicalTokens)
      ? bench._multiCanonicalTokens.map((t) => ({ ...t, alternates: [...t.alternates] }))
      : undefined;
    const prevOriginPool = bench._processedOriginPool ? { ...bench._processedOriginPool } : undefined;
    const prevRevision = bench.stationRevision;

    const rollbackThreeSteps = () => {
      if (isInventoryServiceLike(inventory)) {
        inventory.rollbackToSavepoint(invSp);
      } else {
        restoreLegacyInventorySavepoint(inventory, invSp);
      }
      bench.sortedTray = prevTray;
      bench.processedPowders = prevPowders;
      bench._multiCanonicalTokens = prevTokens;
      bench._processedOriginPool = prevOriginPool;
      bench.stationRevision = prevRevision;
    };

    const rawList =
      Array.isArray(craftSpec.rawReagents) && craftSpec.rawReagents.length > 0
        ? craftSpec.rawReagents
        : [...recipe.rawReagents];
    const counts = {};
    for (const r of rawList) counts[r] = (counts[r] || 0) + 1;

    const sortRes = this.sortRawReagentsOntoTray(benchId, actorPos, inventory, counts, {
      actorId: mergedOpts.actorId,
      maxSlots: mergedOpts.maxSlots,
    });
    if (!sortRes.ok) {
      rollbackThreeSteps();
      return sortRes;
    }

    for (const [rId, q] of Object.entries(counts)) {
      const grindRes = this.grindOrDryReagentsInMortar(benchId, actorPos, rId, recipe.processMethod, q);
      if (!grindRes.ok) {
        rollbackThreeSteps();
        return grindRes;
      }
    }

    const chosenSolvent = craftSpec.solventId || recipe.solventId;
    const distillRes = this.distillOrSimmerRecipe(benchId, actorPos, inventory, recipe.id, chosenSolvent, {
      actorId: mergedOpts.actorId,
      maxSlots: mergedOpts.maxSlots,
      cancelled: mergedOpts.cancelled === true,
    });
    if (!distillRes.ok) {
      rollbackThreeSteps();
      return {
        ...distillRes,
        stationRevision: prevRevision,
      };
    }

    const combinedRes = {
      ...distillRes,
      consumed: [...(sortRes.consumed || []), ...(distillRes.consumed || [])],
    };
    if (cmdId) this._commandReceipts.set(cmdId, combinedRes);
    return combinedRes;
  }

  resolveReagentDownstreamRecipes(reagentIdOrAlias, options = {}) {
    return resolveReagentDownstreamRecipes(reagentIdOrAlias, options);
  }

  buildWardrobeDyeBindingTable(externalWardrobeDyes = []) {
    if (!Array.isArray(externalWardrobeDyes) || externalWardrobeDyes.length === 0) {
      return CRAFTABLE_GARMENT_DYES_36.map((d) => ({
        craftRecipeId: d.id,
        wardrobeDyeId: d.id,
        nameZh: d.nameZh,
        colorHex: d.colorHex,
      }));
    }
    return externalWardrobeDyes.slice(0, 36).map((ext, idx) => {
      const extId = typeof ext === 'string' ? ext : ext.id || ext.dyeId;
      const extHex = typeof ext === 'object' ? ext.colorHex || ext.hex : null;
      const matched =
        resolveCraftableGarmentDye(extId) ||
        (extHex && resolveCraftableGarmentDye(extHex)) ||
        CRAFTABLE_GARMENT_DYES_36[idx % CRAFTABLE_GARMENT_DYES_36.length];
      return {
        craftRecipeId: matched.id,
        wardrobeDyeId: extId || matched.id,
        nameZh: matched.nameZh,
        colorHex: extHex || matched.colorHex,
      };
    });
  }

  exportInteractionSockets() {
    const sockets = [];
    for (const bench of this.facilities.values()) {
      sockets.push(
        buildCanonicalInteractionSocket({
          id: `socket_alchemy_${bench.benchId}`,
          entityId: bench.benchId,
          floorId: 'ground',
          actionId: 'brew_alchemy_retort',
          position: bench.position,
          approachOffsetZ: 1.2,
          approachRadius: MAX_FACILITY_INTERACTION_DISTANCE_M,
          revision: bench.stationRevision,
        })
      );
    }
    return sockets;
  }

  serialize() {
    return {
      schemaVersion: 1,
      seq: this._seq,
      facilities: Array.from(this.facilities.values()).map((b) => ({
        benchId: b.benchId,
        facilityType: b.facilityType,
        nameZh: b.nameZh,
        position: { ...b.position },
        sortedTray: { ...b.sortedTray },
        processedPowders: { ...b.processedPowders },
        stationRevision: b.stationRevision,
      })),
    };
  }

  hydrate(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return;
    for (const b of this.facilities.values()) {
      disposeProductionSceneGroup(b.meshGroup);
    }
    this.facilities.clear();
    if (typeof snapshot.seq === 'number' && snapshot.seq > 0) {
      this._seq = snapshot.seq;
    }
    if (Array.isArray(snapshot.facilities)) {
      for (const entry of snapshot.facilities) {
        this.registerAlchemyBench(entry.facilityType, entry.position, {
          benchId: entry.benchId,
          nameZh: entry.nameZh,
          sortedTray: entry.sortedTray,
          processedPowders: entry.processedPowders,
          stationRevision: entry.stationRevision,
        });
      }
    }
  }

  restore(snapshot) {
    return this.hydrate(snapshot);
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (const b of this.facilities.values()) {
      disposeProductionSceneGroup(b.meshGroup);
    }
    this.facilities.clear();
    this._commandReceipts.clear();
    this._transactionService = null;
    if (this.sceneRoot) {
      disposeProductionSceneGroup(this.sceneRoot);
    }
  }
}

/* ============================================================================
 * 10. V19 R7-03 Bidirectional Reagent Equivalence & Downstream Recipe Tracer
 *     (42 Small-Critter Gentle Harvests + 38 Homestead Crops + Self-Blown Vials
 *      -> Potions, Blade Oils & 36 Natural Garment Dyes, Purpose Hint <= 26 Chars)
 * ========================================================================== */

export const MAX_REAGENT_PURPOSE_HINT_CHARS = 26;

const GENTLE_HARVEST_ALTERNATIVE_RECIPE_ROUTES = Object.freeze({
  // Gentle firefly dew + pure golden beeswax soothing ophthalmic drops into self-blown clear glass vial
  potion_nightvision_glow_eyedrops: Object.freeze([
    Object.freeze(['fauna_firefly_light_sac', 'fauna_honeybee_beeswax']),
    Object.freeze(['gem_fluorite_glow', 'herb_silverleaf_sprig']),
    Object.freeze(['fauna_firefly_light_sac']),
  ]),
  // Marsh toad antidote dew homeopathic detoxifying draught with peppermint / wormwood
  potion_antidote_miasma_draught: Object.freeze([
    Object.freeze(['fauna_poison_toad_gland', 'herb_peppermint_leaf']),
    Object.freeze(['fauna_poison_toad_gland', 'herb_wormwood_sprig']),
  ]),
  // Blue morpho wing scale dust + peppermint / spring water keen-eye perception tincture
  potion_keen_ear_owl_tincture: Object.freeze([
    Object.freeze(['pigment_ore_lapis_lazuli', 'herb_peppermint_leaf']),
  ]),
  // Golden marigold + pure beeswax warm yellow garment dye paste
  dye_marigold_warm_yellow: Object.freeze([
    Object.freeze(['flower_marigold_orange', 'fauna_honeybee_beeswax']),
  ]),
});

const RAW_UPSTREAM_REAGENT_BRIDGE_ENTRIES = [
  // A. Highlighted Gentle Small-Critter Harvests & All 42 Ecological Critter Items
  {
    id: 'firefly_dew_vial',
    aliases: ['critter_firefly_dew', '微光萤露', '流萤露', '萤火虫露'],
    nameZh: '微光萤露',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '夏夜河畔以细纱捕虫网与空玻瓶温和采集流萤微光露并放归',
    canonicalReagents: ['fauna_firefly_light_sac', 'gem_fluorite_glow'],
    purposeHintZh: '可炼夜视滴眼液、夜光粉笔与霜脊冰蓝染膏',
  },
  {
    id: 'pure_golden_beeswax',
    aliases: ['wild_golden_beeswax', '野蜂巢纯金蜂蜡', '纯金野蜂蜡', '野蜂蜡', '蜂蜡'],
    nameZh: '野蜂巢纯金蜂蜡',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '以苦艾微烟温和安抚林间野蜂巢或农庄蜂箱割取纯金蜂蜡',
    canonicalReagents: ['fauna_honeybee_beeswax'],
    convertibleSolventId: 'solvent_beeswax_salve_base',
    purposeHintZh: '可融蜂蜡膏基，炼防锈磨刃油护弦膏与蜜蜡黄染',
  },
  {
    id: 'marsh_toad_antidote_dew',
    aliases: ['toad_antidote_dew', '蟾酥解毒露', '蟾酥解毒药露', '蟾酥露'],
    nameZh: '蟾酥解毒露',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '溪岸草泽温和轻拭花背蟾蜍耳后腺收集解毒清露后放归',
    canonicalReagents: ['fauna_poison_toad_gland'],
    extraRecipeIds: ['potion_antidote_miasma_draught'],
    purposeHintZh: '以毒攻毒炼解毒清瘴饮，或调制毒蟾麻痹涂膏',
  },
  {
    id: 'iridescent_wing_scale_dust',
    aliases: ['blue_morpho_scale_powder', '蓝闪蝶鳞粉', '闪蝶翼鳞药粉', '闪蝶鳞粉'],
    nameZh: '蓝闪蝶鳞粉',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '花甸喂食花蜜引蓝闪蝶停驻指尖，收集自然散落的虹彩翼鳞粉',
    canonicalReagents: ['flower_royal_cornflower', 'pigment_ore_lapis_lazuli'],
    purposeHintZh: '可炼明目聪耳滴剂，并调龙胆天青与皇家蓝染',
  },
  {
    id: 'sea_urchin_shell_calcium_powder',
    aliases: ['calcified_reef_star_mineral', 'wave_polished_nacre_shell', 'spiral_tidal_conch_shell', '海胆壳钙粉', '礁盘海星钙质粉', '贝壳钙粉'],
    nameZh: '海胆壳钙粉',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '海岸潮间带拾取退潮空海胆壳与母贝壳，于青石臼捣成高纯钙粉',
    canonicalReagents: ['pigment_ore_white_chalk'],
    metallurgyFluxId: 'flux_limestone_chunk',
    purposeHintZh: '高纯海钙可炼凝血金疮散、攀岩粉与象牙白染',
  },
  {
    id: 'wild_forest_honey_jar',
    aliases: ['林间野蜂蜜'],
    nameZh: '林间野蜂蜜',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '苦艾烟安抚野蜂群后温和割蜜装罐',
    canonicalReagents: ['fauna_honeybee_beeswax', 'flower_wild_rose_petal'],
    purposeHintZh: '可熬润喉清音蜜露、护爪膏与蜜蜡琥珀黄染膏',
  },
  {
    id: 'wayfinder_luminescent_resin',
    aliases: ['引路萤甲微光脂'],
    nameZh: '引路萤甲微光脂',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '地下迷宫投喂甜浆果后拾取萤甲虫分泌的微光树脂',
    canonicalReagents: ['fauna_firefly_light_sac', 'gem_fluorite_glow'],
    purposeHintZh: '可炼夜视微光滴眼液、照明信号弹与夜光粉笔',
  },
  {
    id: 'shed_lizard_medicinal_tail',
    aliases: ['草蜥断尾药材'],
    nameZh: '草蜥断尾药材',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '草坡绿蜥受惊自切蜕尾逃生后拾取入药',
    canonicalReagents: ['herb_silverleaf_sprig'],
    purposeHintZh: '可入药炼止血生肌药水、百草归元露与夜视液',
  },
  {
    id: 'fermented_oak_amber_sap',
    aliases: ['miasma_midge_amber_resin_drop', '发酵橡树琥珀蜜露', '沼蚊凝结虫珀滴'],
    nameZh: '发酵橡树琥珀蜜露',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '古橡树皮锹甲觅食处刮取天然发酵琥珀树脂',
    canonicalReagents: ['herb_pine_resin_amber'],
    purposeHintZh: '可制防滑松香膏、蜂蜡防水护弦膏与苍松墨绿染',
  },
  {
    id: 'alpine_snow_ginseng_rootlet',
    aliases: ['高山雪参须'],
    nameZh: '高山雪参须',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '高山旱獭洞口交换松果获赠的耐寒雪参细须',
    canonicalReagents: ['herb_frostbloom_edelweiss'],
    purposeHintZh: '可炼百草归元露、清凉退火敷膏与霜脊冰蓝染',
  },
  {
    id: 'bitter_thorn_hemostatic_sap',
    aliases: ['苦荆止血树脂'],
    nameZh: '苦荆止血树脂',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '清理荆棘小精枯枝采集的天然收敛止血树汁',
    canonicalReagents: ['herb_yarrow_styptic'],
    purposeHintZh: '可炼止血生肌药水与急效凝血金疮散外敷止血',
  },
  {
    id: 'bog_reed_pollen_dust',
    aliases: ['黑沼芦苇花粉'],
    nameZh: '黑沼芦苇花粉',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '湿地芦苇荡采集的辛香辟瘴花粉',
    canonicalReagents: ['herb_wormwood_sprig'],
    purposeHintZh: '可炼解毒清瘴饮、驱蚊避兽香膏与苦艾灰绿染',
  },
  {
    id: 'redtail_scorpion_venom_sac',
    aliases: ['赤尾幼蝎毒囊'],
    nameZh: '赤尾幼蝎毒囊',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '荒漠岩缝击退赤尾蝎采集的微量麻痹毒腺',
    canonicalReagents: ['fauna_poison_toad_gland'],
    purposeHintZh: '可调制毒蟾麻痹涂膏，为兵刃附加麻痹减速',
  },
  {
    id: 'purified_ancient_bone_meal',
    aliases: ['净化的古墓骨粉'],
    nameZh: '净化的古墓骨粉',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '净化游荡骸骨碎屑所得的洁白磷酸钙粉',
    canonicalReagents: ['pigment_ore_white_chalk'],
    purposeHintZh: '可调骨瓷象牙白染膏、凝血金疮散与农庄磷肥',
  },
  {
    id: 'high_purity_iron_ore_sand',
    aliases: ['ferric_chitin_carapace', '高纯度精铁矿砂', '含铁几丁质甲壳'],
    nameZh: '高纯度精铁矿砂',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '矿道食铁锈螨巢穴筛取的高纯天然铁砂',
    canonicalReagents: ['ore_hematite_iron'],
    purposeHintZh: '可直入高炉炼百炼精钢锭，或调栗壳焦褐染膏',
  },
  {
    id: 'warm_fire_flint_crystal_core',
    aliases: ['温热火燧晶核'],
    nameZh: '温热火燧晶核',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '火山裂隙余烬小精灵消散留下的高热火燧晶芯',
    canonicalReagents: ['mineral_native_sulfur'],
    metallurgyFuelId: 'fuel_mana_ember_core',
    purposeHintZh: '可充高炉极高温魔晶燃料，或制松脂燃烧瓶',
  },
  {
    id: 'golden_sea_urchin_roe',
    aliases: ['sweet_crab_claw_meat', 'sweet_blind_river_shrimp', 'prime_plump_coconut_crab_meat', '鲜甜紫海胆黄'],
    nameZh: '鲜甜紫海胆黄与海产空壳',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '礁湾赶海采捕海胆刺身，空刺壳洗净捣粉入药制染',
    canonicalReagents: ['pigment_ore_white_chalk', 'herb_kelp_bladderwrack'],
    purposeHintZh: '黄肉入馔海胆刺身船，空壳捣粉炼闭气丸与白染',
  },
  {
    id: 'soft_lambswool_tuft',
    aliases: ['rare_sunbloom_flower_seed', 'auspicious_brocade_koi_scale', 'shed_calico_whisker_charm', 'granary_rescued_grain_pouch', 'oak_stag_chitin_horn', 'wild_hazelnut_and_truffle_crumb', 'shed_painted_terrapin_scute', 'resilient_bramble_heartwood_core', 'heavy_coconut_crab_carapace', 'crimson_scorpion_pincer_shell', 'coarse_rat_pelt_scrap', 'rat_incisor_bone_needle', 'gnawed_stolen_grain_sacklet', 'shiny_lucky_copper_coins', 'filched_copper_coin_pouch', 'lockpick_bent_iron_wire', 'tarnished_grave_copper_obol'],
    nameZh: '生态小生物温和馈赠杂项',
    sourceCategory: 'small_critter_gentle_harvest',
    acquisitionZh: '与野外友善及中立小生物温和投喂互动获赠',
    canonicalReagents: ['flower_chamomile_white', 'bark_walnut_oak_gall'],
    purposeHintZh: '可纺线裁衣、入膳增鲜，或研磨熬制大地色系染膏',
  },

  // B. All 38 Homestead Crops -> Alchemy, Blade Oils, Solvents & 36 Garment Dyes
  {
    id: 'crop_crimson_madder_dye',
    aliases: ['茜草', '绯红茜草染花'],
    nameZh: '绯红茜草染花',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄田垄播种绯红茜草良种收获，或于城邦花店购置',
    canonicalReagents: ['flower_madder_root'],
    purposeHintZh: '可熬制茜草绯红、胭脂朱红与石榴酒红染膏',
  },
  {
    id: 'crop_indigo_woad_dye',
    aliases: ['菘蓝', '靛青菘蓝染草'],
    nameZh: '靛青菘蓝染草',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄田垄播种菘蓝良种收获，或于河谷花甸采集',
    canonicalReagents: ['flower_woad_indigo'],
    purposeHintZh: '可萃取菘蓝靛青、苍松墨绿与沧海夜航蓝染膏',
  },
  {
    id: 'crop_marigold_gold_dye',
    aliases: ['金盏花', '暖阳金盏染花'],
    nameZh: '暖阳金盏染花',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄花畦播种金盏花收获，或于芬芳鲜花铺购置',
    canonicalReagents: ['flower_marigold_orange'],
    purposeHintZh: '可熬制金盏暖黄与陶橙染膏，或配活血舒筋擦剂',
  },
  {
    id: 'crop_lavender_violet_dye',
    aliases: ['薰衣草', '星谷紫薰衣草'],
    nameZh: '星谷紫薰衣草',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄向阳花垄种植收获，或于高原草甸采摘',
    canonicalReagents: ['flower_lavender_spike'],
    purposeHintZh: '可蒸馏薰衣草浅紫染膏，或配制宁神定心丸',
  },
  {
    id: 'crop_edelweiss_ice_mint',
    aliases: ['薄荷', '雪绒冰晶薄荷', 'ing_edelweiss_ice_mint'],
    nameZh: '雪绒冰晶薄荷',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄清泉菜畦种植收获，或于高山溪畔采集',
    canonicalReagents: ['herb_peppermint_leaf', 'herb_frostbloom_edelweiss'],
    purposeHintZh: '可炼解毒饮、清醒嗅盐闭气丸与薄荷青染膏',
  },
  {
    id: 'crop_moonpetal_healing_herb',
    aliases: ['月瓣治愈灵草'],
    nameZh: '月瓣治愈灵草',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄药草畦种植收获，兼具止血与归元药性',
    canonicalReagents: ['herb_silverleaf_sprig', 'herb_yarrow_styptic'],
    purposeHintZh: '可炼止血生肌药水、百草归元露与夜视滴眼液',
  },
  {
    id: 'crop_moonlight_wormwood_herb',
    aliases: ['晨露月光苦艾香草垄'],
    nameZh: '晨露月光苦艾香草垄',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄药圃种植收获，清苦芳香辟瘴驱虫',
    canonicalReagents: ['herb_wormwood_sprig'],
    purposeHintZh: '可炼解毒清瘴饮、银粉驱魔剑油与苦艾灰绿染',
  },
  {
    id: 'crop_ancient_oak_sunflower',
    aliases: ['古橡金葵花'],
    nameZh: '古橡金葵花',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄夏日向阳田垄种植收获金黄葵花盘',
    canonicalReagents: ['flower_weld_sunflower'],
    purposeHintZh: '可熬制葵花明黄与竹青豆绿天然植物染膏',
  },
  {
    id: 'crop_silverstream_flax',
    aliases: ['crop_linen_flax', '银溪长绒亚麻'],
    nameZh: '银溪长绒亚麻',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄河湾田垄种植收获亚麻茎纤与饱满亚麻籽',
    canonicalReagents: ['flower_chamomile_white'],
    convertibleSolventId: 'solvent_linseed_oil',
    purposeHintZh: '可冷榨炼药亚麻籽油基底，纺布并调原麻燕麦染',
  },
  {
    id: 'crop_royal_purple_grapevine',
    aliases: ['crop_cabernet_wine_grape', 'crop_riesling_ice_grape', 'crop_mana_berry_luminescent', 'crop_dawn_emerald_strawberry', '皇家紫葡萄藤', '赤霞珠酿酒红葡萄藤', '霜谷雷司令白葡萄藤', '异界星露魔素浆果丛', '晨露翡翠草莓'],
    nameZh: '庄园酿酒浆果与紫葡萄',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄葡萄架与浆果园采收，果肉入桶陈酿果皮熬染',
    canonicalReagents: ['berry_mulberry_grape'],
    purposeHintZh: '可入橡木桶陈酿果酒，果皮熬桑葚紫与石榴红染',
  },
  {
    id: 'crop_cindercrown_fire_chili',
    aliases: ['crop_windmill_onion_garlic', '烬冠火辣椒', '风车甜洋葱与紫蒜'],
    nameZh: '庄园辛香暖胃根果',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄向阳菜畦采收辛辣火椒与紫蒜块茎',
    canonicalReagents: ['herb_ginger_rhizome'],
    purposeHintZh: '可熬抗寒暖胃汤剂、祛湿姜茶与暗金姜黄染膏',
  },
  {
    id: 'crop_lemongrass_rosemary',
    aliases: ['crop_cloudpeak_mist_tea', 'crop_astragalus_clover_legume', '清香柠檬草与迷迭香', '云顶高山云雾茶树', '紫云英固氮绿肥豆草'],
    nameZh: '庄园芳香茶草与绿肥花叶',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄茶垄与香草畦采收清芬嫩叶',
    canonicalReagents: ['flower_chamomile_white', 'herb_peppermint_leaf'],
    purposeHintZh: '可炼轻身缓落饮、宁神定心丸与竹青薄荷青染',
  },
  {
    id: 'crop_starfall_glow_morel',
    aliases: ['crop_walking_mushroom_log', '星陨荧光羊肚菌', '驯化走路菇椴木菌床'],
    nameZh: '庄园荧光食用菌褶',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄荫棚椴木菌床采收微光菌盖与紫菌褶',
    canonicalReagents: ['fungus_myconid_violet_gill'],
    purposeHintZh: '除入馔炖鲜汤外，紫菌褶可熬制鸢尾暮紫染膏',
  },
  {
    id: 'crop_golden_mandrake',
    aliases: ['crop_muffled_sweet_mandrake', '黄金曼德拉草', '隔音厚土甜曼德拉草畦'],
    nameZh: '庄园驯化曼德拉灵参',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '佩戴蜂蜡隔音耳罩于农庄厚土畦无伤采收',
    canonicalReagents: ['flower_saffron_crocus', 'herb_silverleaf_sprig'],
    purposeHintZh: '可炼百草归元露、暖胃汤剂与暗金姜黄染膏',
  },
  {
    id: 'crop_goldenspike_wheat',
    aliases: ['crop_brewers_two_row_barley', 'crop_copperanvil_strong_hops', 'crop_goldenspike_oats', 'crop_reed_wild_fragrant_rice', '金穗冬小麦', '金穗酿酒二棱大麦', '铜砧烈性啤酒花', '金穗燕麦', '芦荡饱满野香米'],
    nameZh: '庄园酿酒麦芽与谷物',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄麦田丰收脱粒，可磨粉酿啤或二次蒸馏酒精',
    canonicalReagents: ['flower_chamomile_white'],
    convertibleSolventId: 'solvent_distilled_grain_spirit',
    purposeHintZh: '可蒸馏炼金烈酒酒精溶剂，或入橡木桶酿造麦啤',
  },
  {
    id: 'crop_ravencrown_potato',
    aliases: ['crop_emerald_crimson_tomato', 'crop_harvest_honey_pumpkin', 'crop_crispy_sweet_carrot', 'crop_homestead_red_apple', 'crop_golden_country_sun_apple_dwarf', 'crop_barometz_lamb_melon_vine', 'crop_sunlit_cloud_cotton', 'crop_emerald_sweet_pea', 'crop_emerald_crisp_cabbage'],
    nameZh: '庄园果蔬棉果副产花皮',
    sourceCategory: 'homestead_38_crop',
    acquisitionZh: '农庄果园与菜畦日常收获，果肉入厨果皮棉籽归药台',
    canonicalReagents: ['flower_wild_rose_petal', 'bark_walnut_oak_gall'],
    purposeHintZh: '果肉烹制三百佳肴，花皮果壳可熬珊瑚粉与驼棕染',
  },

  // C. High-Furnace Self-Blown Clear Glass Apothecary Vial & Ceramic Dye Jar
  {
    id: 'empty_glass_vial',
    aliases: ['glass_clear_apothecary_vials', 'empty_glass_apothecary_vial', '清透空玻璃药瓶', '空玻璃药瓶', '自烧空玻瓶'],
    nameZh: '清透空玻璃药瓶',
    sourceCategory: 'high_furnace_glassware',
    acquisitionZh: '开采高纯石英硅砂配石灰石助熔剂，于1380C高温高炉吹制成瓶',
    canonicalReagents: [],
    isAlchemyVessel: true,
    vesselId: 'empty_glass_vial',
    purposeHintZh: '盛装二十种疗伤探险药剂、战术剑油与封存染膏',
  },
  {
    id: 'ceramic_dye_jar',
    aliases: ['带盖陶制染膏罐', '陶制染膏罐'],
    nameZh: '带盖陶制染膏罐',
    sourceCategory: 'high_furnace_glassware',
    acquisitionZh: '巧匠木器家具行陶器柜购置或河滩陶土窑烧',
    canonicalReagents: [],
    isAlchemyVessel: true,
    vesselId: 'ceramic_dye_jar',
    purposeHintZh: '盛装三十六色天然草木矿物染膏与开山火药包',
  },
];

// Canonical Reagent Purpose Hints (all strictly <= 26 Chinese chars!)
const CANONICAL_REAGENT_PURPOSE_HINTS_26 = Object.freeze({
  herb_yarrow_styptic: '可炼止血生肌药水与急效凝血金疮散快速止血',
  herb_silverleaf_sprig: '可炼止血药水、百草归元露、夜视液与竹青染膏',
  herb_frostbloom_edelweiss: '可炼百草归元露、清凉退火敷膏与霜脊冰蓝染',
  herb_peppermint_leaf: '可炼解毒饮、清醒嗅盐、闭气丸与薄荷青染膏',
  herb_wormwood_sprig: '可炼解毒清瘴饮、银粉驱魔剑油与苦艾灰绿染',
  herb_kelp_bladderwrack: '可炼水下闭气丸，或配菘蓝熬沧海夜航蓝染膏',
  herb_ginger_rhizome: '可熬抗寒暖胃汤剂、定浪含片与暗金姜黄染膏',
  herb_pine_resin_amber: '可制防滑松香膏、松脂燃烧瓶、护弦膏与墨绿染',
  flower_madder_root: '可熬制茜草绯红、胭脂朱红与石榴酒红染膏',
  flower_woad_indigo: '可萃取菘蓝靛青、苍松墨绿与沧海夜航蓝染膏',
  flower_royal_cornflower: '可炼明目聪耳滴剂，并调皇家蓝与龙胆天青染',
  flower_wild_rose_petal: '可炼润喉清音蜜露，并熬野蔷薇粉与杏粉染膏',
  flower_sakura_blossom: '配高纯白垩粉可熬制温润雅致的山茶浅粉染膏',
  flower_saffron_crocus: '可熬抗寒暖胃汤剂，并调暗金姜黄与杏粉染膏',
  flower_weld_sunflower: '可熬制葵花明黄与竹青豆绿两款明快服装染膏',
  flower_marigold_orange: '可熬制金盏暖黄与陶橙染膏，或配活血舒筋擦剂',
  flower_chamomile_white: '可炼轻身缓落饮、宁神丸、护爪膏与燕麦染膏',
  flower_lavender_spike: '可蒸馏薰衣草浅紫染膏，或配蜂蜡制宁神定心丸',
  flower_purple_thistle: '配紫水晶细粉蒸馏高贵典雅的紫罗兰紫晶染膏',
  flower_lilac_cluster: '可调配绣球雾蓝与鸢尾暮紫两款冷调服装染膏',
  berry_mulberry_grape: '可熬制桑葚暗紫与石榴酒红两款醇厚果木染膏',
  bark_walnut_oak_gall: '可熬胡桃深褐、橡皮驼棕、栗壳褐与曜石黑染膏',
  fungus_myconid_violet_gill: '地下蕈人紫菌褶，配鸢尾花可熬鸢尾暮紫染膏',
  fauna_honeybee_beeswax: '可融蜂蜡膏基，炼防锈磨刃油护弦膏与蜜蜡黄染',
  fauna_poison_toad_gland: '可炼毒蟾麻痹涂膏附加减速，或精馏解毒清瘴饮',
  fauna_firefly_light_sac: '可炼夜视微光滴眼液，照亮幽暗地窟十八米视野',
  solvent_mountain_spring_water: '清冽山泉基底，供水萃草药汤剂与半数植物染膏',
  solvent_distilled_grain_spirit: '高纯烈酒基底，供醇萃花香精油、燃烧瓶与紫染',
  solvent_linseed_oil: '冷榨亚麻油基底，供调制驱魔防锈剑油与矿石染',
  solvent_beeswax_salve_base: '温润蜂蜡膏基，供封制金疮敷膏、粉笔与固色染',
  fuel_charcoal: '高炉中低温冶金木炭，亦可配制黑火药与银灰染',
  fuel_anthracite_coal: '高炉1380C炼钢烧玻璃主燃料，亦可调焦油迟滞罐',
  fuel_mana_ember_core: '高炉1620C熔炼深井秘银与神代山铜极高温火核',
  flux_limestone_chunk: '高炉造渣去杂助熔石灰石，亦可调岩板炭灰染膏',
  flux_borax_crystal: '高炉精炼金银秘银山铜与花纹钢必备硼砂助熔晶',
  mineral_quartz_silica_sand: '高炉1380C烧制空玻璃药瓶，或配蜂蜡炼防锈磨刃油',
  mineral_native_sulfur: '可制松脂燃烧瓶、开山黑火药包与蚀锁酸液小瓶',
  mineral_saltpeter_frost: '可制深井开山黑火药包、镁粉照明弹与蚀锁酸液',
  mineral_halite_rock_salt: '配清凉薄荷叶炼清醒薄荷嗅盐，亦可腌肉入厨',
  mineral_obsidian_shard: '可与赤铁共冶大马士革花纹钢，或调曜石玄黑染',
  pigment_ore_malachite: '可研磨调配孔雀石翠绿与铜绿薄荷青两款染膏',
  pigment_ore_lapis_lazuli: '可研磨调配青金石皇家蓝与绣球雾蓝名贵染膏',
  pigment_ore_cinnabar: '配茜草红根与蜂蜡膏基熬制鲜亮胭脂朱红染膏',
  pigment_ore_red_ochre: '可熬制赭石陶橙、霜枫锈红与橡树皮驼棕染膏',
  pigment_ore_white_chalk: '可炼凝血金疮散、防滑粉笔，并调象牙白等六染',
  gem_amethyst_crystal: '捣粉醇萃高贵紫罗兰染膏，亦可作兵刃导魔晶核',
  gem_fluorite_glow: '可制镁粉照明弹、夜光记号粉笔与霜脊冰蓝染膏',
  gem_topaz_amber: '配纯金蜂蜡熬制温润明亮的蜜蜡琥珀黄服装染膏',
  ore_cuprite_copper: '高炉1080C熔铸赤铜锭、锡青铜锭、黄铜锭与船钉',
  ore_cassiterite_tin: '高炉熔铸白镴锭、经典锡青铜合金锭与耐蚀船钉',
  ore_hematite_iron: '高炉1380C熔炼百炼精钢锭、精钢剑坯与防滑马蹄铁',
  ore_galena_sphalerite: '高炉配赤铜熔炼耐蚀海事黄铜锭，伴生自然白银',
  ore_native_silver: '高炉精炼纯白银锭与鎏金餐具坯，或磨银粉驱魔油',
  ore_gold_quartz: '高炉1080C精炼足赤黄金锭与皇家金银餐具器皿坯',
  ore_deepwell_mithril: '高炉1620C极高温熔铸深井秘银锭，锻造传世轻兵',
  ore_mantle_orichalcum: '高炉1620C熔铸神代山铜锭，铁砧重铸顶级破甲兵',
});

function enforceHintMax26Chars(hintZh) {
  const cleaned = String(hintZh || '可用于高炉冶金、炼药制油或调配天然服装染膏')
    .replace(/\s+/g, '')
    .replace(/\u00b7/g, '、');
  const chars = Array.from(cleaned);
  return chars.length <= MAX_REAGENT_PURPOSE_HINT_CHARS
    ? cleaned
    : chars.slice(0, MAX_REAGENT_PURPOSE_HINT_CHARS).join('');
}

const UPSTREAM_REAGENT_BRIDGE_BY_KEY = new Map();
for (const entry of RAW_UPSTREAM_REAGENT_BRIDGE_ENTRIES) {
  const frozen = Object.freeze({
    ...entry,
    aliases: Object.freeze([...(entry.aliases || [])]),
    canonicalReagents: Object.freeze([...(entry.canonicalReagents || [])]),
    extraRecipeIds: Object.freeze([...(entry.extraRecipeIds || [])]),
    purposeHintZh: enforceHintMax26Chars(entry.purposeHintZh),
  });
  UPSTREAM_REAGENT_BRIDGE_BY_KEY.set(frozen.id.toLowerCase(), frozen);
  UPSTREAM_REAGENT_BRIDGE_BY_KEY.set(frozen.nameZh.toLowerCase(), frozen);
  for (const al of frozen.aliases) {
    UPSTREAM_REAGENT_BRIDGE_BY_KEY.set(String(al).toLowerCase(), frozen);
  }
}

export const SMALL_CRITTER_AND_HOMESTEAD_REAGENT_BRIDGE = Object.freeze(
  RAW_UPSTREAM_REAGENT_BRIDGE_ENTRIES.map((e) => UPSTREAM_REAGENT_BRIDGE_BY_KEY.get(e.id.toLowerCase()))
);

function resolveUpstreamReagentBridgeEntry(reagentIdOrAlias) {
  if (!reagentIdOrAlias) return null;
  const q = String(reagentIdOrAlias).trim().toLowerCase();
  if (UPSTREAM_REAGENT_BRIDGE_BY_KEY.has(q)) return UPSTREAM_REAGENT_BRIDGE_BY_KEY.get(q);
  // Support Homestead `ing_*` cooking ingredient IDs derived from `crop_*`
  if (q.startsWith('ing_')) {
    const asCrop = `crop_${q.slice(4)}`;
    if (UPSTREAM_REAGENT_BRIDGE_BY_KEY.has(asCrop)) return UPSTREAM_REAGENT_BRIDGE_BY_KEY.get(asCrop);
  }
  return null;
}

/**
 * Bidirectional Reagent -> Downstream Potions, Blade Oils, 36 Garment Dyes & Metallurgy Castings Resolver.
 * Guarantees a concise `<= 26` Chinese-character `purposeHintZh` for every small-critter gentle harvest,
 * all 38 homestead crops, all 24 mineral vein yields, solvents, and high-furnace self-blown glass vials.
 */
export function resolveReagentDownstreamRecipes(reagentIdOrAlias, options = {}) {
  const rawQuery = String(reagentIdOrAlias || '').trim();
  if (!rawQuery) {
    return {
      ok: false,
      reasonCode: 'EMPTY_REAGENT_QUERY',
      purposeHintZh: '请指定待查询的本草、生物采集物或矿石原料',
      purposeHintCharCount: 20,
      downstreamRecipes: [],
      totalDownstreamCount: 0,
    };
  }

  const qLower = rawQuery.toLowerCase();
  const bridge = resolveUpstreamReagentBridgeEntry(rawQuery);

  // Also check direct canonical reagent / mineral vein / solvent match by ID or Chinese name
  let directCanonId = null;
  if (REAGENT_ACQUISITION_LEDGER[qLower] || CANONICAL_REAGENT_PURPOSE_HINTS_26[qLower]) {
    directCanonId = qLower;
  } else if (ALCHEMY_BASE_SOLVENTS[qLower]) {
    directCanonId = qLower;
  } else {
    for (const [rid, robj] of Object.entries(REAGENT_ACQUISITION_LEDGER)) {
      if (robj.nameZh === rawQuery || robj.nameZh.includes(rawQuery)) {
        directCanonId = rid;
        break;
      }
    }
    if (!directCanonId) {
      for (const vein of MINERAL_VEINS_24_CATALOG) {
        if (
          vein.primaryItemId.toLowerCase() === qLower ||
          vein.primaryItemNameZh === rawQuery ||
          vein.nameZh === rawQuery
        ) {
          directCanonId = vein.primaryItemId;
          break;
        }
      }
    }
  }

  const canonicalReagentSet = new Set();
  if (directCanonId) canonicalReagentSet.add(directCanonId);
  if (bridge) {
    for (const cr of bridge.canonicalReagents) canonicalReagentSet.add(cr);
  }

  const convertibleSolvents = [];
  if (bridge?.convertibleSolventId) {
    convertibleSolvents.push(bridge.convertibleSolventId);
  }
  if (directCanonId && ALCHEMY_BASE_SOLVENTS[directCanonId]) {
    convertibleSolvents.push(directCanonId);
  }
  if (directCanonId === 'fauna_honeybee_beeswax' && !convertibleSolvents.includes('solvent_beeswax_salve_base')) {
    convertibleSolvents.push('solvent_beeswax_salve_base');
  }

  const targetVesselId = bridge?.isAlchemyVessel
    ? bridge.vesselId
    : (directCanonId === 'empty_glass_vial' || directCanonId === 'ceramic_dye_jar' ? directCanonId : null);

  const extraRecipeSet = new Set(bridge?.extraRecipeIds || []);
  for (const [recId, altRoutes] of Object.entries(GENTLE_HARVEST_ALTERNATIVE_RECIPE_ROUTES)) {
    for (const route of altRoutes) {
      if (route.some((r) => canonicalReagentSet.has(r))) {
        extraRecipeSet.add(recId);
      }
    }
  }

  const includeSolventRecipes = options.includeSolventRecipes !== false;
  const matchedRecipesMap = new Map();

  for (const recipe of ALCHEMY_68_RECIPES_CATALOG) {
    const matchesReagent = recipe.rawReagents.some((r) => canonicalReagentSet.has(r));
    const matchesExtra = extraRecipeSet.has(recipe.id);
    const matchesVessel = Boolean(targetVesselId && (
      recipe.vesselItemId === targetVesselId ||
      (targetVesselId === 'empty_glass_vial' && options.includeGlassVialDyeSealing === true && recipe.category === 'garment_dye')
    ));
    const matchesSolvent =
      includeSolventRecipes &&
      convertibleSolvents.length > 0 &&
      convertibleSolvents.includes(recipe.solventId) &&
      (directCanonId?.startsWith('solvent_') || matchedRecipesMap.size < 12);

    if (matchesReagent || matchesExtra || matchesVessel || matchesSolvent) {
      matchedRecipesMap.set(recipe.id, {
        id: recipe.id,
        nameZh: recipe.nameZh,
        category: recipe.category,
        processMethod: recipe.processMethod,
        solventId: recipe.solventId,
        vesselItemId: recipe.vesselItemId,
        colorHex: recipe.colorHex || null,
        wardrobeDyeIndex: recipe.wardrobeDyeIndex ?? null,
        outputQty: recipe.outputQty,
      });
    }
  }

  // Also trace blast-furnace metallurgical castings if the item is a raw ore, silica sand, fuel, or flux
  const metallurgyCastings = [];
  const checkOreIds = new Set([qLower, ...canonicalReagentSet]);
  if (bridge?.metallurgyFluxId) checkOreIds.add(bridge.metallurgyFluxId);
  if (bridge?.metallurgyFuelId) checkOreIds.add(bridge.metallurgyFuelId);

  for (const cast of METALLURGY_CASTING_16_CATALOG) {
    const reqConcs = Object.keys(cast.requiredConcentrates || {});
    const usesOre = reqConcs.some((c) => checkOreIds.has(c) || checkOreIds.has(c.replace(/^concentrated_/, '')));
    const usesFlux = checkOreIds.has(cast.requiredFluxId);
    const usesFuel = (cast.requiredFuelIds || []).some((f) => checkOreIds.has(f));
    if (usesOre || usesFlux || usesFuel) {
      metallurgyCastings.push({
        id: cast.id,
        outputItemId: cast.outputItemId,
        nameZh: cast.nameZh,
        thermalZoneId: cast.thermalZoneId,
        outputQty: cast.outputQty,
      });
    }
  }

  const downstreamRecipes = [...matchedRecipesMap.values()];
  const potions = downstreamRecipes.filter(
    (r) => r.category === 'medical_remedy' || r.category === 'exploration_remedy'
  );
  const tacticalOilsAndTools = downstreamRecipes.filter(
    (r) => r.category === 'tactical_oil' || r.category === 'sapper_tool'
  );
  const garmentDyes = downstreamRecipes.filter((r) => r.category === 'garment_dye');

  const found =
    Boolean(bridge) ||
    Boolean(directCanonId) ||
    downstreamRecipes.length > 0 ||
    metallurgyCastings.length > 0;

  const rawHint =
    bridge?.purposeHintZh ||
    (directCanonId && CANONICAL_REAGENT_PURPOSE_HINTS_26[directCanonId]) ||
    (downstreamRecipes.length > 0
      ? `可在炼金蒸馏台配制${downstreamRecipes[0].nameZh}等${downstreamRecipes.length}种配方`
      : metallurgyCastings.length > 0
        ? `可在鼓风高炉熔铸${metallurgyCastings[0].nameZh}等${metallurgyCastings.length}种铸件`
        : '可用于炼金研磨、高炉冶铸或专精商铺交纳');
  const purposeHintZh = enforceHintMax26Chars(rawHint);

  const ledgerEntry = directCanonId ? REAGENT_ACQUISITION_LEDGER[directCanonId] : null;
  const veinEntry = MINERAL_VEINS_24_CATALOG.find((v) => v.primaryItemId === directCanonId);

  return {
    ok: found,
    queryId: rawQuery,
    reagentNameZh:
      bridge?.nameZh ||
      ledgerEntry?.nameZh ||
      ALCHEMY_BASE_SOLVENTS[directCanonId]?.nameZh ||
      veinEntry?.primaryItemNameZh ||
      rawQuery,
    sourceCategory:
      bridge?.sourceCategory ||
      (directCanonId?.startsWith('solvent_')
        ? 'alchemy_base_solvent'
        : veinEntry
          ? 'geological_mineral_vein'
          : 'mineral_or_botanical_reagent'),
    acquisitionZh:
      bridge?.acquisitionZh ||
      ledgerEntry?.sourceZh ||
      ALCHEMY_BASE_SOLVENTS[directCanonId]?.acquisitionZh ||
      (veinEntry ? `持矿镐在【${veinEntry.nameZh}】开采获得` : '野外生态采集或城邦专精商铺购置'),
    canonicalReagentIds: [...canonicalReagentSet],
    convertibleSolvents,
    purposeHintZh,
    purposeHintCharCount: Array.from(purposeHintZh).length,
    potions,
    tacticalOilsAndTools,
    garmentDyes,
    metallurgyCastings,
    downstreamRecipes,
    totalDownstreamCount: downstreamRecipes.length + metallurgyCastings.length,
  };
}

export function getProductionPrototypeCacheStats() {
  return {
    cachedPrototypeGeometries: PRODUCTION_VOXEL_PROTOTYPE_CACHE.size,
  };
}

export default {
  MINERAL_VEINS_24_CATALOG,
  METALLURGY_CASTING_16_CATALOG,
  ALCHEMY_68_RECIPES_CATALOG,
  CRAFTABLE_GARMENT_DYES_36,
  SMALL_CRITTER_AND_HOMESTEAD_REAGENT_BRIDGE,
  resolveReagentDownstreamRecipes,
  MiningAndGeologyDirector3D,
  MetallurgySmeltingDirector3D,
  AlchemyAndDyeDistilleryDirector3D,
};
