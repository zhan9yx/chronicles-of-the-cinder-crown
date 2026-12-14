/**
 * @file src/domain/encounters/RareEncounterCatalog.js
 * Causal, multi-clue, multi-solution Rare Encounter Template Catalog (T0..T4)
 * for Chronicles of the Cinder Crown (Wave 8 Track B W8-B6-08).
 *
 * Design guarantees (ASTRA Review Sections 2.3 - 2.5):
 * - Pure logical domain data: ZERO Three.js meshes, ZERO particles, ZERO DOM side effects.
 * - Causal generation order: terrain/climate -> local industry/ecology -> household livelihood
 *   -> concrete friction/opportunity -> observable field/market/rumor clues -> multi-route
 *   resolutions -> permanent WorldMutations / RegionOperations + orthogonal reward bindings.
 * - Non-linear entry: every T2-T4 encounter exposes 2-5 independent field, market, rumor,
 *   ledger, or ecological clues; players can enter from ANY single clue without linear
 *   overhead exclamation-mark dialogue chains.
 * - Includes the 3 canonical flagship encounters from Section 2.5:
 *   1. `tpl_t3_mill_water_dispute` (磨坊争水 — T3 Life/Management, extending `c7_dw_npc_mill_water_dispute`)
 *   2. `tpl_t3_saltflat_footprints` (盐滩上的脚印 — T3 Adventure/Apex Ecology)
 *   3. `tpl_t4_old_tailor_last_order` (老裁缝的最后一单 — T4 Heirloom Life/Apparel Craft)
 *   Plus a full T0-T4 multi-polity, dual-line (`life` + `adventure`) original catalog.
 * - Combat is NEVER privileged as the sole top-quality reward path.
 */

import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { ENCOUNTER_TIER_IDS } from '../../core/RarityTuningConfig.js';
import {
  TRADE_ELIGIBILITY,
  filterRewardsForWorld,
  isRewardAvailableInWorld,
} from '../../core/WorldLootAvailability.js';
import {
  assertNoChecklistLeak,
  buildPersonalTravelJournalView,
} from '../../core/DiscoveryJournalRules.js';

export const RARE_ENCOUNTER_CATALOG_VERSION = 1;

export const CANONICAL_RARITY_POLITIES = Object.freeze([
  'polity_morningstar',
  'polity_emeraldbough',
  'polity_copperanvil',
  'polity_ironthorn',
]);

export const POLITY_ALIASES = Object.freeze({
  polity_morningstar: 'polity_morningstar',
  morningstar: 'polity_morningstar',
  kingdom_morningstar: 'polity_morningstar',
  greyharbor_south: 'polity_morningstar',
  kingdom_greyharbor_south: 'polity_morningstar',

  polity_emeraldbough: 'polity_emeraldbough',
  emeraldbough: 'polity_emeraldbough',
  concord_emerald_bough: 'polity_emeraldbough',
  crowncrag_east: 'polity_emeraldbough',
  kingdom_crowncrag_east: 'polity_emeraldbough',

  polity_copperanvil: 'polity_copperanvil',
  copperanvil: 'polity_copperanvil',
  commonwealth_copperanvil: 'polity_copperanvil',
  copperanvil_west: 'polity_copperanvil',

  polity_ironthorn: 'polity_ironthorn',
  ironthorn: 'polity_ironthorn',
  margrave_ironthorn: 'polity_ironthorn',
  marches_ironthorn: 'polity_ironthorn',
  frostspine_north: 'polity_ironthorn',
});

export function normalizePolityId(polityOrKingdomId) {
  if (typeof polityOrKingdomId !== 'string') return null;
  const key = polityOrKingdomId.trim().toLowerCase();
  return POLITY_ALIASES[key] ?? null;
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

/**
 * Default deterministic 24-region logical geography across the 4 canonical polities
 * (6 regions per polity with symmetric neighbor adjacency) used whenever a caller
 * initializes WorldRarityState before 3D world chunks are streamed.
 */
export const DEFAULT_WORLD_RARITY_REGIONS = deepFreeze([
  // 1. polity_morningstar (晨辉王领 — 河谷麦田、磨坊、港湾市镇)
  {
    regionId: 'reg_ms_millbrook_valley',
    polityId: 'polity_morningstar',
    nameZh: '溪口水磨谷',
    biomeTags: ['river_valley', 'farmland'],
    terrainTags: ['stream_bank', 'terraced_fields'],
    ecologyTags: ['freshwater_fish', 'crop_rotation'],
    adjacentRegionIds: ['reg_ms_sunwheat_market', 'reg_ms_reedferry_crossing', 'reg_eb_birchdew_border'],
  },
  {
    regionId: 'reg_ms_sunwheat_market',
    polityId: 'polity_morningstar',
    nameZh: '金穗集市镇',
    biomeTags: ['farmland', 'meadow'],
    terrainTags: ['gentle_plain', 'paved_road'],
    ecologyTags: ['grain_belt', 'orchard_bees'],
    adjacentRegionIds: ['reg_ms_millbrook_valley', 'reg_ms_southquay_cove', 'reg_ms_belltower_downs'],
  },
  {
    regionId: 'reg_ms_southquay_cove',
    polityId: 'polity_morningstar',
    nameZh: '南湾避风埠',
    biomeTags: ['coastal_bay', 'estuary'],
    terrainTags: ['harbor_quay', 'tidal_shoal'],
    ecologyTags: ['coastal_shoal', 'seabird_roost'],
    adjacentRegionIds: ['reg_ms_sunwheat_market', 'reg_ms_reedferry_crossing', 'reg_ca_saltpan_basin'],
  },
  {
    regionId: 'reg_ms_reedferry_crossing',
    polityId: 'polity_morningstar',
    nameZh: '苇渡古津口',
    biomeTags: ['wetland', 'river_valley'],
    terrainTags: ['marsh_ford', 'wooden_pier'],
    ecologyTags: ['reed_heron', 'river_eel'],
    adjacentRegionIds: ['reg_ms_millbrook_valley', 'reg_ms_southquay_cove', 'reg_ms_oldvine_winery'],
  },
  {
    regionId: 'reg_ms_belltower_downs',
    polityId: 'polity_morningstar',
    nameZh: '残钟丘陵坡',
    biomeTags: ['rolling_hills', 'meadow'],
    terrainTags: ['limestone_ridge', 'old_watchroad'],
    ecologyTags: ['grazing_flock', 'wild_herbs'],
    adjacentRegionIds: ['reg_ms_sunwheat_market', 'reg_ms_oldvine_winery', 'reg_it_southgate_post'],
  },
  {
    regionId: 'reg_ms_oldvine_winery',
    polityId: 'polity_morningstar',
    nameZh: '古藤酿酒庄',
    biomeTags: ['orchard_hills', 'farmland'],
    terrainTags: ['sunny_slope', 'cellar_terrace'],
    ecologyTags: ['vineyard_yeast', 'songbird_grove'],
    adjacentRegionIds: ['reg_ms_reedferry_crossing', 'reg_ms_belltower_downs'],
  },

  // 2. polity_emeraldbough (翡翠枝林盟 — 白桦林海、茶坡、镜湖、染织小镇)
  {
    regionId: 'reg_eb_whitebirch_outskirts',
    polityId: 'polity_emeraldbough',
    nameZh: '白桦织染镇',
    biomeTags: ['temperate_forest', 'birch_woodland'],
    terrainTags: ['forest_clearing', 'moss_lane'],
    ecologyTags: ['dye_lichen', 'silk_moth'],
    adjacentRegionIds: ['reg_eb_mirrorlake_shore', 'reg_eb_stardew_teaslope', 'reg_eb_birchdew_border'],
  },
  {
    regionId: 'reg_eb_mirrorlake_shore',
    polityId: 'polity_emeraldbough',
    nameZh: '镜湖星渚岸',
    biomeTags: ['lakeshore', 'birch_woodland'],
    terrainTags: ['calm_basin', 'stone_jetty'],
    ecologyTags: ['silver_trout', 'glow_fern'],
    adjacentRegionIds: ['reg_eb_whitebirch_outskirts', 'reg_eb_coralwatch_bay', 'reg_eb_ancient_graft_grove'],
  },
  {
    regionId: 'reg_eb_stardew_teaslope',
    polityId: 'polity_emeraldbough',
    nameZh: '星露茶梯坡',
    biomeTags: ['mist_hills', 'orchard_hills'],
    terrainTags: ['terraced_fields', 'spring_gully'],
    ecologyTags: ['tea_camellia', 'mountain_newt'],
    adjacentRegionIds: ['reg_eb_whitebirch_outskirts', 'reg_eb_ancient_graft_grove', 'reg_eb_coralwatch_bay'],
  },
  {
    regionId: 'reg_eb_birchdew_border',
    polityId: 'polity_emeraldbough',
    nameZh: '桦露林荫道',
    biomeTags: ['temperate_forest', 'river_valley'],
    terrainTags: ['canopy_trail', 'timber_bridge'],
    ecologyTags: ['stag_trail', 'wild_morel'],
    adjacentRegionIds: ['reg_ms_millbrook_valley', 'reg_eb_whitebirch_outskirts', 'reg_it_pinewind_ridge'],
  },
  {
    regionId: 'reg_eb_coralwatch_bay',
    polityId: 'polity_emeraldbough',
    nameZh: '珊瑚望海湾',
    biomeTags: ['coastal_bay', 'lakeshore'],
    terrainTags: ['tidal_shoal', 'cliff_promenade'],
    ecologyTags: ['kelp_forest', 'pearl_oyster'],
    adjacentRegionIds: ['reg_eb_mirrorlake_shore', 'reg_eb_stardew_teaslope'],
  },
  {
    regionId: 'reg_eb_ancient_graft_grove',
    polityId: 'polity_emeraldbough',
    nameZh: '双生古果林',
    biomeTags: ['temperate_forest', 'orchard_hills'],
    terrainTags: ['hollow_glade', 'root_terrace'],
    ecologyTags: ['heirloom_fruit', 'pollinator_swarm'],
    adjacentRegionIds: ['reg_eb_mirrorlake_shore', 'reg_eb_stardew_teaslope', 'reg_it_mistfen_hollow'],
  },

  // 3. polity_copperanvil (铜砧山岳联邦 — 低洼盐湖、矿麓、石窑、深井侧脉)
  {
    regionId: 'reg_ca_saltpan_basin',
    polityId: 'polity_copperanvil',
    nameZh: '白晶干盐滩',
    biomeTags: ['salt_lake', 'arid_basin'],
    terrainTags: ['exposed_saltflat', 'abandoned_sluice'],
    ecologyTags: ['migratory_megafauna', 'brine_shoal'],
    adjacentRegionIds: ['reg_ms_southquay_cove', 'reg_ca_galesteppe_post', 'reg_ca_redcopper_mine'],
  },
  {
    regionId: 'reg_ca_redcopper_mine',
    polityId: 'polity_copperanvil',
    nameZh: '赤铜山麓矿',
    biomeTags: ['highland_crag', 'quarry_slope'],
    terrainTags: ['ore_terrace', 'rail_trestle'],
    ecologyTags: ['cave_bat', 'mineral_seep'],
    adjacentRegionIds: ['reg_ca_saltpan_basin', 'reg_ca_cinderbell_shaft', 'reg_ca_stonekiln_village'],
  },
  {
    regionId: 'reg_ca_cinderbell_shaft',
    polityId: 'polity_copperanvil',
    nameZh: '哑钟古竖井',
    biomeTags: ['highland_crag', 'subterranean_rim'],
    terrainTags: ['sinkhole_collar', 'granite_bridge'],
    ecologyTags: ['deepwell_draft', 'echo_beetle'],
    adjacentRegionIds: ['reg_ca_redcopper_mine', 'reg_ca_stonekiln_village', 'reg_ca_skyglass_pasture'],
  },
  {
    regionId: 'reg_ca_stonekiln_village',
    polityId: 'polity_copperanvil',
    nameZh: '岩窑炭火村',
    biomeTags: ['quarry_slope', 'rolling_hills'],
    terrainTags: ['kiln_terrace', 'paved_road'],
    ecologyTags: ['hardwood_coppice', 'hearth_yeast'],
    adjacentRegionIds: ['reg_ca_redcopper_mine', 'reg_ca_cinderbell_shaft', 'reg_ca_galesteppe_post'],
  },
  {
    regionId: 'reg_ca_galesteppe_post',
    polityId: 'polity_copperanvil',
    nameZh: '苍风高原驿',
    biomeTags: ['highland_steppe', 'arid_basin'],
    terrainTags: ['wind_plateau', 'caravan_yard'],
    ecologyTags: ['pack_goat', 'ridge_crab'],
    adjacentRegionIds: ['reg_ca_saltpan_basin', 'reg_ca_stonekiln_village', 'reg_ca_skyglass_pasture'],
  },
  {
    regionId: 'reg_ca_skyglass_pasture',
    polityId: 'polity_copperanvil',
    nameZh: '天镜高山牧',
    biomeTags: ['highland_steppe', 'meadow'],
    terrainTags: ['alpine_basin', 'stone_corral'],
    ecologyTags: ['wool_flock', 'alpine_gentian'],
    adjacentRegionIds: ['reg_ca_cinderbell_shaft', 'reg_ca_galesteppe_post', 'reg_it_frostpass_watch'],
  },

  // 4. polity_ironthorn (铁荆北境边领 — 雪隘、猎场、寒松岭、暖泉营)
  {
    regionId: 'reg_it_frostpass_watch',
    polityId: 'polity_ironthorn',
    nameZh: '霜关断戟隘',
    biomeTags: ['snow_pass', 'alpine_ridge'],
    terrainTags: ['icewall_gorge', 'watchtower_spur'],
    ecologyTags: ['frost_stag', 'ridge_raptor'],
    adjacentRegionIds: ['reg_ca_skyglass_pasture', 'reg_it_warmhearth_springs', 'reg_it_pinewind_ridge'],
  },
  {
    regionId: 'reg_it_warmhearth_springs',
    polityId: 'polity_ironthorn',
    nameZh: '地热暖泉营',
    biomeTags: ['geothermal_valley', 'snow_pass'],
    terrainTags: ['hot_spring_terrace', 'timber_palisade'],
    ecologyTags: ['thermal_moss', 'winter_herb'],
    adjacentRegionIds: ['reg_it_frostpass_watch', 'reg_it_southgate_post', 'reg_it_wolftrack_heath'],
  },
  {
    regionId: 'reg_it_pinewind_ridge',
    polityId: 'polity_ironthorn',
    nameZh: '寒松猎风岭',
    biomeTags: ['boreal_forest', 'alpine_ridge'],
    terrainTags: ['pine_ravine', 'hunter_trail'],
    ecologyTags: ['timber_wolf', 'resin_pine'],
    adjacentRegionIds: ['reg_eb_birchdew_border', 'reg_it_frostpass_watch', 'reg_it_mistfen_hollow'],
  },
  {
    regionId: 'reg_it_southgate_post',
    polityId: 'polity_ironthorn',
    nameZh: '铁荆南关驿',
    biomeTags: ['boreal_forest', 'highland_steppe'],
    terrainTags: ['paved_road', 'caravan_yard'],
    ecologyTags: ['pack_horse', 'crow_roost'],
    adjacentRegionIds: ['reg_ms_belltower_downs', 'reg_it_warmhearth_springs', 'reg_it_wolftrack_heath'],
  },
  {
    regionId: 'reg_it_mistfen_hollow',
    polityId: 'polity_ironthorn',
    nameZh: '寒雾芦苇泽',
    biomeTags: ['wetland', 'boreal_forest'],
    terrainTags: ['peat_bog', 'boardwalk'],
    ecologyTags: ['marsh_strider', 'bog_cranberry'],
    adjacentRegionIds: ['reg_eb_ancient_graft_grove', 'reg_it_pinewind_ridge', 'reg_it_wolftrack_heath'],
  },
  {
    regionId: 'reg_it_wolftrack_heath',
    polityId: 'polity_ironthorn',
    nameZh: '苍狼砾石原',
    biomeTags: ['highland_steppe', 'boreal_forest'],
    terrainTags: ['scree_plain', 'beacon_knoll'],
    ecologyTags: ['steppe_bison', 'frost_lichen'],
    adjacentRegionIds: ['reg_it_warmhearth_springs', 'reg_it_southgate_post', 'reg_it_mistfen_hollow'],
  },
]);

/* ============================================================================
 * 1. Canonical Flagship Templates (ASTRA Review Section 2.5) + Full T4/T3 Pool
 * ========================================================================== */

const T4_HEIRLOOM_TEMPLATES = [
  // Flagship Case 3 (Section 2.5): 老裁缝的最后一单 (T4 Life)
  {
    templateId: 'tpl_t4_old_tailor_last_order',
    familyId: 'fam_old_tailor_last_order',
    rarityTier: 4,
    branchAxis: 'life',
    polityAffinity: ['polity_emeraldbough', 'polity_morningstar'],
    dilemmaArchetype: 'artisan_final_commission',
    primaryNpcRole: 'retired_master_tailor',
    resolutionStructure: 'reunion_craft_atelier_shuttle',
    nameKey: 'encounter.t4.old_tailor_last_order.name',
    nameZh: '老裁缝的最后一单',
    summaryZh: '闭门多年的老裁缝玛塔指节僵硬，只接下最后一件婚宴礼服，而远走邻国的徒弟音讯久绝。',
    requirements: {
      biomeTags: ['temperate_forest', 'birch_woodland', 'farmland'],
      terrainTags: ['forest_clearing', 'moss_lane', 'paved_road'],
      ecologyTags: ['dye_lichen', 'silk_moth'],
      seasonTags: ['spring', 'autumn'],
      npcRoleTags: ['retired_master_tailor', 'cloth_merchant', 'estranged_apprentice'],
      settlementNeeds: ['ceremonial_garment', 'apprentice_succession'],
    },
    actors: [
      {
        actorSlotId: 'slot_master_tailor',
        npcId: 'npc_tailor_marta',
        nameZh: '老裁缝玛塔',
        roleTag: 'retired_master_tailor',
        essential: true,
        livelihoodZh: '昔日林镇首席礼服裁缝，现靠修补旧披肩维持清静晚年。',
      },
      {
        actorSlotId: 'slot_estranged_apprentice',
        npcId: 'npc_apprentice_helen',
        nameZh: '裁缝徒弟海伦',
        roleTag: 'estranged_apprentice',
        essential: false,
        livelihoodZh: '赌气远赴邻国商埠缝制船帆，心底仍记挂师父的双衬斜裁手艺。',
      },
      {
        actorSlotId: 'slot_bride_steward',
        npcId: 'npc_bride_mother_lin',
        nameZh: '筹婚主母林氏',
        roleTag: 'town_matron',
        essential: false,
        livelihoodZh: '筹备女儿秋日婚礼，盼望重现三十年前白桦礼服的温润垂感。',
      },
    ],
    causes: [
      { causeId: 'cause_humid_birch_weave', layer: 'ecology_industry', summaryZh: '白桦林雾湿润孕育出双经林地织布，唯手工斜裁可保垂坠不皱。' },
      { causeId: 'cause_aging_hands_and_rift', layer: 'household_friction', summaryZh: '玛塔指节难拈细针，师徒昔年因工坊去留争执断联七载。' },
    ],
    clues: [
      {
        clueId: 'clue_secondhand_shop_lined_hem',
        sourceKind: 'field_artifact',
        labelZh: '旧衣铺双衬残摆',
        observationZh: '旧衣铺角落挂着半幅旧礼服下摆，内衬暗藏罕见的双色铜扣锁边针脚。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_wedding_banquet_missing_gown',
        sourceKind: 'social_rumor',
        labelZh: '婚宴礼服迟交传闻',
        observationZh: '镇上筹备婚礼的亲友低声议论，闭门多年的玛塔破例接了最后一单却迟迟未试衣。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_caravan_woodland_cloth_order',
        sourceKind: 'market_ledger',
        labelZh: '商队特种织布货单',
        observationZh: '跨国商队账册记有一匹寄往后巷裁衣坊的林地双经布，收货栏仅捺了半枚铜顶针印。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_post_unopened_apprentice_letter',
        sourceKind: 'correspondence_trace',
        labelZh: '驿站积压邻国旧信',
        observationZh: '边境邮驿木格里压着一封寄自邻国港口的退回信函，封口画着熟悉的双剪徽记。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_reunite_estranged_apprentice',
        approach: 'relationship_reunion',
        labelZh: '寻回徒弟师徒合缝',
        summaryZh: '赴邻国劝回徒弟海伦，师徒冰释前嫌合力赶在婚期前缝成收官礼服。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_tailor_master_apprentice_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_tailor_marta',
            summaryZh: '玛塔与海伦每日清晨一同开启街角衣坊传授双衬裁衣。',
            payload: { mentorReunited: true, apprenticeId: 'npc_apprentice_helen', dailyWorkshopOpen: true },
          },
          {
            mutationId: 'mut_tailor_custom_dye_lining_stock',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'shop_whitebirch_atelier',
            summaryZh: '衣坊恢复承接双通道独立染衬披风与节庆礼服定制。',
            payload: { unlockedService: 'dual_channel_cloak_lining', stockTier: 4 },
          },
          {
            mutationId: 'mut_tailor_reunion_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_old_tailor_reunited',
            summaryZh: '白桦镇记下师徒重聚完礼佳话。',
            payload: { flagKey: 'old_tailor_master_apprentice_reunited', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_skl_t4_layered_cloak_tailoring',
            category: 'skill_art',
            grantScope: 'per_player',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_master_specialty_cloth_personally',
        approach: 'artisan_mastery',
        labelZh: '亲习织物代师完单',
        summaryZh: '在玛塔口授下亲手掌握林地织布预缩与斜裁锁边，独立替老人圆满交付礼服。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_tailor_wedding_gown_delivered',
            operationKind: 'quest.branch.resolved',
            targetEntityId: 'event_town_autumn_wedding',
            summaryZh: '秋日婚宴新娘身披双衬礼服登场，老裁缝安心封针颐养。',
            payload: { branchId: 'handcrafted_by_traveler', gownCompleted: true },
          },
          {
            mutationId: 'mut_tailor_retirement_tea_routine',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_tailor_marta',
            summaryZh: '玛塔午后常坐廊下品茶指点过往旅人针线门道。',
            payload: { retiredPeacefully: true, sharesTailorLore: true },
          },
          {
            mutationId: 'mut_tailor_personal_craft_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_old_tailor_handcrafted',
            summaryZh: '玩家亲手接续老裁缝收官手艺。',
            payload: { flagKey: 'old_tailor_commission_handcrafted', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_lif_t4_old_tailor_brass_shears',
            category: 'life_masterwork',
            grantScope: 'world_unique',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_acquire_shop_and_reopen_atelier',
        approach: 'shopkeeping_enterprise',
        labelZh: '盘下老铺聘徒重张',
        summaryZh: '出资修缮百年老铺并聘请徒弟海伦担任主理，使地方礼服工艺成为重振商路招牌。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_tailor_town_prosperity_boom',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_whitebirch_outskirts',
            summaryZh: '百年衣坊重张吸引四国商队采买织物，市镇迈入兴盛。',
            payload: { prosperityState: 'prosperous', textileTradeMultiplier: 1.25 },
          },
          {
            mutationId: 'mut_tailor_atelier_signboard_placed',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_reopened_marta_atelier',
            summaryZh: '老街挂起镶铜双剪新招牌与试衣橱窗。',
            payload: { structureId: 'reopened_marta_tailor_atelier', interactive: true },
          },
          {
            mutationId: 'mut_tailor_atelier_revived_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_old_tailor_atelier_revived',
            summaryZh: '老裁缝衣坊正式成为长期经营地标。',
            payload: { flagKey: 'old_tailor_atelier_revived', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_app_t4_double_lined_travel_cloak',
            category: 'signature_appearance',
            grantScope: 'world_unique',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_secret_compartment_ancient_shuttle',
        approach: 'serendipity_heirloom',
        labelZh: '暗格古梭共创传世',
        summaryZh: '借游方织匠点拨启开裁案暗格寻得黄杨古织梭，与师徒共织首件铭纹双层旅行披风。',
        isCombatRoute: false,
        requiresTwistPolarity: 'serendipitous',
        requiresTwistTags: ['branch_wandering_master', 'branch_hidden_third_way', 'branch_serendipitous_clue'],
        minCluesRequired: 2,
        worldMutations: [
          {
            mutationId: 'mut_tailor_ancient_shuttle_guild_fame',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_whitebirch_outskirts',
            summaryZh: '失传双经古梭织法重现，白桦镇成为跨国织染圣地。',
            payload: { prosperityState: 'prosperous', renownTag: 'grand_weaving_guild_seat' },
          },
          {
            mutationId: 'mut_tailor_shuttle_exhibit_stock',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'shop_whitebirch_atelier',
            summaryZh: '工坊永久展出古织梭礼服样衣并开放跨体型披肩改制。',
            payload: { heirloomShuttleDisplayed: true, crossRaceFitTailoring: true },
          },
          {
            mutationId: 'mut_tailor_shuttle_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_old_tailor_shuttle_masterpiece',
            summaryZh: '古织梭传世披风首件铭刻载入地方志。',
            payload: { flagKey: 'old_tailor_hidden_shuttle_masterpiece', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_skl_t4_layered_cloak_tailoring',
            category: 'skill_art',
            grantScope: 'per_player',
            provenanceClass: 'world_unique',
          },
          {
            rewardSlotId: 'slot_commemorative',
            rewardDefinitionId: 'rew_app_t4_double_lined_travel_cloak',
            category: 'signature_appearance',
            grantScope: 'world_unique',
            provenanceClass: 'world_unique',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t4_old_tailor_legacy',
    fallbackPolicies: [
      {
        fallbackId: 'fb_tailor_pattern_chest_via_dyer',
        whenActorSlotUnavailable: 'slot_master_tailor',
        replacementLeadZh: '玛塔卧病静养时，隔壁染坊掌柜转交其手绘纸样木匣与铜顶针信物，可照常寻徒或亲手完单。',
        preservesSolutionIds: [
          'sol_reunite_estranged_apprentice',
          'sol_master_specialty_cloth_personally',
          'sol_acquire_shop_and_reopen_atelier',
        ],
      },
    ],
  },

  // T4 Life #2: 沉木琴师的绝响
  {
    templateId: 'tpl_t4_sunken_spruce_lute',
    familyId: 'fam_harbor_cedar_luthier',
    rarityTier: 4,
    branchAxis: 'life',
    polityAffinity: ['polity_morningstar', 'polity_emeraldbough'],
    dilemmaArchetype: 'lost_acoustic_timber',
    primaryNpcRole: 'harbor_luthier',
    resolutionStructure: 'salvage_seasoning_concert_patron',
    nameKey: 'encounter.t4.sunken_spruce_lute.name',
    nameZh: '沉木琴师的绝响',
    summaryZh: '海湾退潮露出半截百年沉船雪松龙骨，老制琴师认出那是制作无杂音共鸣面板的绝品阴沉木。',
    requirements: {
      biomeTags: ['coastal_bay', 'estuary', 'lakeshore'],
      terrainTags: ['harbor_quay', 'tidal_shoal', 'stone_jetty'],
      ecologyTags: ['coastal_shoal', 'kelp_forest'],
      npcRoleTags: ['harbor_luthier', 'shipwright'],
      settlementNeeds: ['festival_music', 'timber_allocation'],
    },
    actors: [
      { actorSlotId: 'slot_luthier', npcId: 'npc_luthier_baird', nameZh: '老琴师贝尔德', roleTag: 'harbor_luthier', essential: true, livelihoodZh: '在港湾修补水手琴弦维生。' },
      { actorSlotId: 'slot_shipwright', npcId: 'npc_shipwright_keel', nameZh: '船匠老柯尔', roleTag: 'shipwright', essential: false, livelihoodZh: '打算将沉船旧木劈作修船垫木。' },
    ],
    causes: [
      { causeId: 'cause_spring_low_tide_wreck', layer: 'terrain_climate', summaryZh: '大潮退却令埋藏海底泥层的百年雪松木重见天日。' },
      { causeId: 'cause_lumber_vs_instrument', layer: 'household_friction', summaryZh: '船坞急需垫木修驳船，老琴师却无力高价竞买整根古木。' },
    ],
    clues: [
      { clueId: 'clue_shoal_resonant_plank', sourceKind: 'field_artifact', labelZh: '退潮浅滩鸣木', observationZh: '海滩淤泥露出的深褐旧木被海风吹拂时竟发出清越低鸣。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_shipyard_salvage_auction', sourceKind: 'market_ledger', labelZh: '船坞旧木拍牌', observationZh: '码头货栈挂出沉船杂木低价拆卖木牌，一名老人连日徘徊。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_tavern_broken_string_lament', sourceKind: 'social_rumor', labelZh: '酒馆断弦叹息', observationZh: '夜泊水手谈起港里最后一位懂古法烘木的老琴师即将封刀。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_co_craft_cedar_lute',
        approach: 'artisan_mastery',
        labelZh: '替船坞换材护木制琴',
        summaryZh: '以结实橡木替船坞置换阴沉雪松，随老琴师慢火阴干刨制传世鲁特琴。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_luthier_concert_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_luthier_baird', summaryZh: '老琴师每晚于港湾石阶试奏新曲。', payload: { eveningPerformance: true } },
          { mutationId: 'mut_luthier_shop_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'shop_harbor_luthier', summaryZh: '弦乐坊新增古谱与防潮琴弦售卖。', payload: { unlockedCatalog: 'coastal_ballad_scores' } },
          { mutationId: 'mut_luthier_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_sunken_lute_crafted', summaryZh: '港湾诞生雪松沉木鲁特琴。', payload: { flagKey: 'sunken_cedar_lute_crafted', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_lif_t4_freeport_luthier_cedar_lute', category: 'life_masterwork', grantScope: 'world_unique', provenanceClass: 'world_unique' }],
      },
      {
        solutionId: 'sol_host_harbor_feast_premiere',
        approach: 'social_festival',
        labelZh: '举办海湾百席首演宴',
        summaryZh: '促成船匠与琴师合办海湾庆典首演，打响港口夜宴名声。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_harbor_feast_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_southquay_cove', summaryZh: '港湾夜宴吸引远洋商船停靠消费。', payload: { prosperityState: 'prosperous' } },
          { mutationId: 'mut_harbor_stage_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_quay_music_pavilion', summaryZh: '海湾码头竖起露天木构奏乐亭。', payload: { structureId: 'harbor_music_pavilion' } },
          { mutationId: 'mut_harbor_premiere_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_harbor_premiere', summaryZh: '海湾夜宴成为常设节庆。', payload: { flagKey: 'harbor_cedar_concert_tradition', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t3_hundred_feast_chef', category: 'title', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_split_keel_for_fleet_compass_box',
        approach: 'navigation_craft',
        labelZh: '分材精制抗磁罗盘匣',
        summaryZh: '取沉木无节心材为远洋领航员打造防潮罗盘木匣，余材归琴坊制琴面板。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_fleet_route_opened', operationKind: 'merchant.stock.changed', targetEntityId: 'harbor_chart_exchange', summaryZh: '远洋船队新辟安全航线带回异域香料。', payload: { newSeaRoute: true } },
          { mutationId: 'mut_shipwright_peace', operationKind: 'quest.branch.resolved', targetEntityId: 'quest_sunken_keel_share', summaryZh: '船坞与琴坊共享沉木各得其所。', payload: { sharedKeel: true } },
          { mutationId: 'mut_keel_compass_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_keel_compass', summaryZh: '沉木罗盘护佑夜航船只。', payload: { flagKey: 'sunken_keel_compass_forged', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t4_deepwell_lantern_compass', category: 'armor_relic', grantScope: 'world_unique', provenanceClass: 'world_unique' }],
      },
    ],
    rewardPoolId: 'pool_t4_harbor_cedar_lute',
    fallbackPolicies: [
      {
        fallbackId: 'fb_luthier_workbench_notes',
        whenActorSlotUnavailable: 'slot_luthier',
        replacementLeadZh: '老琴师外出访友时，徒弟凭工坊刨木图谱仍可协助完成沉木阴干与制琴。',
        preservesSolutionIds: ['sol_co_craft_cedar_lute', 'sol_split_keel_for_fleet_compass_box'],
      },
    ],
  },

  // T4 Life #3: 岩窑百年老酵母
  {
    templateId: 'tpl_t4_stone_oven_century_starter',
    familyId: 'fam_copper_century_yeast',
    rarityTier: 4,
    branchAxis: 'life',
    polityAffinity: ['polity_copperanvil', 'polity_ironthorn'],
    dilemmaArchetype: 'heritage_fermentation_rescue',
    primaryNpcRole: 'hearth_master_baker',
    resolutionStructure: 'kiln_repair_starter_culture_convoy',
    nameKey: 'encounter.t4.stone_oven_century_starter.name',
    nameZh: '岩窑百年老酵母',
    summaryZh: '矿麓石窑地脉微震震裂保温砖膛，传承四代的麦香老酵种面临失温断代之危。',
    requirements: {
      biomeTags: ['quarry_slope', 'highland_steppe', 'geothermal_valley'],
      terrainTags: ['kiln_terrace', 'hot_spring_terrace'],
      ecologyTags: ['hearth_yeast', 'hardwood_coppice'],
      npcRoleTags: ['hearth_master_baker', 'kiln_mason'],
      settlementNeeds: ['expedition_rations', 'hearth_preservation'],
    },
    actors: [
      { actorSlotId: 'slot_baker', npcId: 'npc_baker_barto', nameZh: '窑主巴尔托', roleTag: 'hearth_master_baker', essential: true, livelihoodZh: '看守百年石窑为矿工与商队烤制耐储酸面包。' },
    ],
    causes: [
      { causeId: 'cause_tremor_kiln_crack', layer: 'terrain_climate', summaryZh: '矿脉余震令老石窑内壁开裂漏风。' },
      { causeId: 'cause_mother_dough_chilling', layer: 'household_friction', summaryZh: '母酵陶瓮需恒温养菌，停火三日便会酸败绝种。' },
    ],
    clues: [
      { clueId: 'clue_miner_ration_shortage', sourceKind: 'market_ledger', labelZh: '矿队干粮断供牌', observationZh: '补给站挂出酸面包停售告示，矿工纷纷抱怨普通麦饼易硬。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_kiln_chimney_cold_ash', sourceKind: 'field_artifact', labelZh: '岩窑烟囱冷灰', observationZh: '往日昼夜冒白烟的石窑烟囱反常冰冷，窑侧堆着耐火泥坯。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_spring_warm_crock_tracks', sourceKind: 'ecology_footprint', labelZh: '暖泉石阶抱瓮印', observationZh: '通往地热泉眼的小径留有匆忙搬运重陶瓮的湿泥脚印。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_rebuild_double_dome_kiln',
        approach: 'infrastructure_craft',
        labelZh: '重砌双拱保温石窑',
        summaryZh: '调配耐火黏土重砌双层蓄热窑顶，令百年母酵重焕甘醇麦香。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_kiln_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_double_dome_hearth', summaryZh: '村口建起双拱恒温大石窑。', payload: { structureId: 'double_dome_stone_kiln' } },
          { mutationId: 'mut_kiln_ration_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'shop_stonekiln_bakery', summaryZh: '石窑长期供应远征耐储酸面包。', payload: { unlockedItem: 'century_hearth_loaf' } },
          { mutationId: 'mut_kiln_restored_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_century_kiln', summaryZh: '岩窑老酵种得以永续保存。', payload: { flagKey: 'century_yeast_kiln_restored', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'world_unique' }],
      },
      {
        solutionId: 'sol_cultivate_geothermal_starter_branch',
        approach: 'artisan_mastery',
        labelZh: '地热暖瓮分株育酵',
        summaryZh: '借温泉恒温岩龛分株驯化老酵种，创出兼具矿泉甘味的远行烘培秘方。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_baker_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_baker_barto', summaryZh: '窑主定期往返暖泉岩龛巡视分株母瓮。', payload: { thermalStarterActive: true } },
          { mutationId: 'mut_village_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_stonekiln_village', summaryZh: '各地酒馆争相求购分株酵引，山村兴旺。', payload: { prosperityState: 'flourishing' } },
          { mutationId: 'mut_starter_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_thermal_starter', summaryZh: '暖泉分株母酵培育成功。', payload: { flagKey: 'thermal_yeast_lineage_cultivated', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_lif_t0_stone_hearth_sourdough', category: 'life_masterwork', grantScope: 'per_player', provenanceClass: 'world_unique' }],
      },
      {
        solutionId: 'sol_charter_guild_feast_bakeoff',
        approach: 'social_festival',
        labelZh: '联办四国新麦开窑宴',
        summaryZh: '邀集行商与工匠合力修窑并举办新麦品鉴宴，确立百年烘焙名号。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_bakeoff_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_stonekiln_village', summaryZh: '新麦开窑宴成为山麓年度盛事。', payload: { prosperityState: 'prosperous' } },
          { mutationId: 'mut_bakeoff_branch', operationKind: 'quest.branch.resolved', targetEntityId: 'event_kiln_feast', summaryZh: '四国旅人共证老酵重燃。', payload: { festivalEstablished: true } },
          { mutationId: 'mut_bakeoff_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_kiln_feast', summaryZh: '开窑宴传统正式确立。', payload: { flagKey: 'stonekiln_feast_chartered', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t3_hundred_feast_chef', category: 'title', grantScope: 'per_player', provenanceClass: 'world_unique' }],
      },
    ],
    rewardPoolId: 'pool_t4_century_yeast',
    fallbackPolicies: [
      {
        fallbackId: 'fb_kiln_warm_crock_cellar',
        whenActorSlotUnavailable: 'slot_baker',
        replacementLeadZh: '窑主不在场时，可根据窖门火漆字条直接在暖泉岩龛抢救母酵陶瓮并修砌石窑。',
        preservesSolutionIds: ['sol_rebuild_double_dome_kiln', 'sol_cultivate_geothermal_starter_branch'],
      },
    ],
  },

  // T4 Adventure #1: 哑钟深井的回响
  {
    templateId: 'tpl_t4_cinder_bell_silent_watch',
    familyId: 'fam_deepwell_cinder_bell',
    rarityTier: 4,
    branchAxis: 'adventure',
    polityAffinity: ['polity_copperanvil', 'polity_morningstar'],
    dilemmaArchetype: 'sunken_warning_bell',
    primaryNpcRole: 'deepwell_bell_warden',
    resolutionStructure: 'acoustic_seal_reforge_vanguard_guide',
    nameKey: 'encounter.t4.cinder_bell_silent_watch.name',
    nameZh: '哑钟深井的回响',
    summaryZh: '古竖井底部的青铜警世钟沉寂百年后忽在子夜无风自鸣，侧井岩层随之渗出灼热灰雾。',
    requirements: {
      biomeTags: ['highland_crag', 'subterranean_rim', 'rolling_hills'],
      terrainTags: ['sinkhole_collar', 'granite_bridge', 'limestone_ridge'],
      ecologyTags: ['deepwell_draft', 'echo_beetle'],
      npcRoleTags: ['deepwell_bell_warden', 'surveyor'],
      settlementNeeds: ['deepwell_warning', 'seismic_safety'],
    },
    actors: [
      { actorSlotId: 'slot_bell_warden', npcId: 'npc_warden_torin', nameZh: '守钟人托林', roleTag: 'deepwell_bell_warden', essential: true, livelihoodZh: '世代驻守古井口记录地脉风声变化。' },
    ],
    causes: [
      { causeId: 'cause_deep_vent_pressure', layer: 'terrain_climate', summaryZh: '深层热脉气流冲刷断层空腔引起古铜钟低频共鸣。' },
      { causeId: 'cause_cracked_bell_yoke', layer: 'household_friction', summaryZh: '悬钟铁梁锈蚀欲坠，贸然炸封会塌埋侧井捷径，放任则引来穴居巨兽。' },
    ],
    clues: [
      { clueId: 'clue_midnight_subsonic_hum', sourceKind: 'field_artifact', labelZh: '井栏子夜铜鸣', observationZh: '贴近花岗岩井栏可听见地底传来的沉稳钟振，罗盘指针微微偏摆。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_echo_beetle_upward_swarm', sourceKind: 'ecology_anomaly', labelZh: '回声甲虫逆迁', observationZh: '原本栖息暗层的回声甲虫成群爬上地表岩缝避热。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_guild_old_shaft_survey_map', sourceKind: 'market_ledger', labelZh: '勘井司残缺剖面图', observationZh: '旧档记载此竖井曾悬有一口镇压风脉流向的铭文铜钟。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_scorched_winch_chain', sourceKind: 'infrastructure_trace', labelZh: '焦痕斑驳绞链', observationZh: '废弃绞车铁链末端沾有罕见的金红火山玻璃细砂。', leadsToStage: 'climax', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_rehang_and_tune_warning_bell',
        approach: 'engineering_survey',
        labelZh: '加固铁梁调谐镇脉钟',
        summaryZh: '深入侧井更换悬钟横梁并疏导热风泄压孔，使古钟化为永久地脉预警灯塔。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_bell_shortcut_opened', operationKind: 'plot.object.placed', targetEntityId: 'landmark_tuned_cinder_bell', summaryZh: '古竖井开通安全升降笼与地脉预警钟亭。', payload: { deepwellShortcutUnlocked: true } },
          { mutationId: 'mut_bell_warden_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_warden_torin', summaryZh: '守钟人每日公布深层风压与安全下井时段。', payload: { publishesDeepwellForecast: true } },
          { mutationId: 'mut_bell_tuned_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_cinder_bell_tuned', summaryZh: '哑钟重鸣守护矿麓平安。', payload: { flagKey: 'cinder_bell_harmonized', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t4_deepwell_lantern_compass', category: 'armor_relic', grantScope: 'world_unique', provenanceClass: 'world_unique' }],
      },
      {
        solutionId: 'sol_slay_vent_stalker_and_reforge_clapper',
        approach: 'tactical_hunt',
        labelZh: '讨伐热脉潜兽重铸钟舌',
        summaryZh: '下井击退盘踞风口的热脉巨兽，取掉落的古铜钟舌残片锻成共鸣长戟。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_vent_beast_defeated', operationKind: 'boss.defeated', targetEntityId: 'boss_deep_vent_drake', summaryZh: '盘踞风口的热脉潜兽被肃清，灰雾消散。', payload: { bossId: 'boss_deep_vent_drake', cleared: true } },
          { mutationId: 'mut_mine_prosperity_up', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_redcopper_mine', summaryZh: '深层矿道重归安全，采矿产率回升。', payload: { prosperityState: 'flourishing' } },
          { mutationId: 'mut_halberd_forged_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_cinder_halberd', summaryZh: '古钟舌重铸为传世长戟。', payload: { flagKey: 'cinder_bell_clapper_reforged', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_wpn_t4_cinder_bell_halberd', category: 'weapon', grantScope: 'world_unique', provenanceClass: 'world_unique' }],
      },
      {
        solutionId: 'sol_chart_hidden_side_shaft_network',
        approach: 'cartography_expedition',
        labelZh: '测绘暗层侧井连通舆图',
        summaryZh: '顺钟声回波徒手测绘三条隐秘侧井风道并立碑指路，惠及所有探井旅人。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_side_shaft_charts_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'guild_deepwell_chart_desk', summaryZh: '总公会舆图台新增侧井风道捷径海图。', payload: { unlockedChartId: 'chart_cinder_side_shafts' } },
          { mutationId: 'mut_side_shaft_branch', operationKind: 'quest.branch.resolved', targetEntityId: 'quest_cinder_bell_chart', summaryZh: '侧井导航石碑沿途竖立。', payload: { milestonesErected: 3 } },
          { mutationId: 'mut_pathfinder_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_cinder_pathfinder', summaryZh: '测绘者获尊深井领路人。', payload: { flagKey: 'cinder_bell_passages_charted', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t4_deepwell_pathfinder', category: 'title', grantScope: 'per_player', provenanceClass: 'world_unique' }],
      },
    ],
    rewardPoolId: 'pool_t4_cinder_bell_heirloom',
    fallbackPolicies: [
      {
        fallbackId: 'fb_warden_stone_log_tablet',
        whenActorSlotUnavailable: 'slot_bell_warden',
        replacementLeadZh: '守钟人不在岗时，井亭石匣内的测风铜简记载了完整下井锚点与调谐刻线。',
        preservesSolutionIds: [
          'sol_rehang_and_tune_warning_bell',
          'sol_slay_vent_stalker_and_reforge_clapper',
          'sol_chart_hidden_side_shaft_network',
        ],
      },
    ],
  },

  // T4 Adventure #2: 霜关断戟守望碑
  {
    templateId: 'tpl_t4_frostgate_broken_vanguard',
    familyId: 'fam_frostgate_icewall_oath',
    rarityTier: 4,
    branchAxis: 'adventure',
    polityAffinity: ['polity_ironthorn', 'polity_copperanvil'],
    dilemmaArchetype: 'avalanche_buried_garrison_oath',
    primaryNpcRole: 'frontier_watch_captain',
    resolutionStructure: 'martial_inheritance_avalanche_wall_honorguard',
    nameKey: 'encounter.t4.frostgate_broken_vanguard.name',
    nameZh: '霜关断戟守望碑',
    summaryZh: '冰川消融露出百年前边塞前锋营挡住雪崩的断戟石碑与未归还的守关战谱。',
    requirements: {
      biomeTags: ['snow_pass', 'alpine_ridge', 'boreal_forest'],
      terrainTags: ['icewall_gorge', 'watchtower_spur'],
      ecologyTags: ['frost_stag', 'ridge_raptor'],
      npcRoleTags: ['frontier_watch_captain', 'veteran_smith'],
      settlementNeeds: ['avalanche_defense', 'frontier_morale'],
    },
    actors: [
      { actorSlotId: 'slot_captain', npcId: 'npc_captain_halvar', nameZh: '巡关校尉哈瓦尔', roleTag: 'frontier_watch_captain', essential: true, livelihoodZh: '率斥候巡查北境雪崩险段。' },
    ],
    causes: [
      { causeId: 'cause_glacier_retreat', layer: 'terrain_climate', summaryZh: '暖风季令冰舌后退三十步，显露旧哨所石龛。' },
      { causeId: 'cause_unstable_cornice', layer: 'household_friction', summaryZh: '上方悬冰随时崩落，急需在封山前决定抢修导雪墙还是迁走遗物。' },
    ],
    clues: [
      { clueId: 'clue_half_melted_halberd_shaft', sourceKind: 'field_artifact', labelZh: '冰层斜插断戟', observationZh: '蓝冰裂隙间露出一截刻有旧边军防风阵图的白蜡木戟杆。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_raptor_circling_ice_niche', sourceKind: 'ecology_anomaly', labelZh: '山鹰盘旋石龛', observationZh: '数只高山雪雕连日停在背风岩龛上方避风不散。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_garrison_missing_roll_ledger', sourceKind: 'market_ledger', labelZh: '军需库缺页名册', observationZh: '边塞旧名册载有一支百年前护送商队出关后未销假的前锋小队。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_decipher_icewall_breaker_manual',
        approach: 'martial_study',
        labelZh: '参悟石碑破冰守御架势',
        summaryZh: '拓印碑阴演武刻图并与边军对练，复原失传的霜关破阵守御战技。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_garrison_drill_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_captain_halvar', summaryZh: '边塞校场每日晨练复原的破冰稳阵步法。', payload: { vanguardDrillRestored: true } },
          { mutationId: 'mut_frost_pass_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_frostpass_watch', summaryZh: '边军士气大振，商旅通行倍增。', payload: { prosperityState: 'flourishing' } },
          { mutationId: 'mut_stance_restored_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_frostgate_stance', summaryZh: '霜关破冰架势重现北境。', payload: { flagKey: 'frostgate_breaker_stance_restored', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t4_frostgate_breaker_stance', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'world_unique' }],
      },
      {
        solutionId: 'sol_build_stone_avalanche_wedge',
        approach: 'infrastructure_craft',
        labelZh: '修筑分雪石棱护碑墙',
        summaryZh: '在悬冰下方砌筑三角分雪石棱，永久保护古碑与北向商道免受雪崩掩埋。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_avalanche_wedge_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_avalanche_divider', summaryZh: '山口屹立花岗岩分雪棱墙。', payload: { structureId: 'granite_avalanche_wedge' } },
          { mutationId: 'mut_winter_caravan_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'frostgate_quartermaster', summaryZh: '冬季北境商路不再封关断货。', payload: { winterRouteOpen: true } },
          { mutationId: 'mut_wedge_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_avalanche_wedge', summaryZh: '霜关雪崩隐患彻底解除。', payload: { flagKey: 'frostgate_avalanche_wedge_built', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_afx_t3_companion_ward_echo', category: 'rare_affix', grantScope: 'per_player', provenanceClass: 'world_unique' }],
      },
      {
        solutionId: 'sol_repel_frost_wyrm_from_pass',
        approach: 'tactical_hunt',
        labelZh: '击退借雪崩筑巢的霜脊兽',
        summaryZh: '迎战盘踞冰檐震落积雪的霜脊巨兽，夺回前锋营遗留的引路提灯。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_frost_beast_slain', operationKind: 'boss.defeated', targetEntityId: 'boss_icecornice_behemoth', summaryZh: '盘踞冰檐的霜脊巨兽被击退。', payload: { bossId: 'boss_icecornice_behemoth', cleared: true } },
          { mutationId: 'mut_oath_resolved', operationKind: 'quest.branch.resolved', targetEntityId: 'quest_vanguard_return', summaryZh: '前锋营百年守关信物正式归档军祠。', payload: { honorsRendered: true } },
          { mutationId: 'mut_frost_hunt_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_frost_behemoth', summaryZh: '山口巨兽威胁解除。', payload: { flagKey: 'frostgate_cornice_beast_cleared', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t4_deepwell_lantern_compass', category: 'armor_relic', grantScope: 'world_unique', provenanceClass: 'world_unique' }],
      },
    ],
    rewardPoolId: 'pool_t4_frostgate_oath',
    fallbackPolicies: [
      {
        fallbackId: 'fb_frostgate_stele_rubbing',
        whenActorSlotUnavailable: 'slot_captain',
        replacementLeadZh: '巡关校尉出征时，可直接凭冰龛石碑拓片与烽火台军需官核验战谱并加固分雪墙。',
        preservesSolutionIds: ['sol_decipher_icewall_breaker_manual', 'sol_build_stone_avalanche_wedge'],
      },
    ],
  },

  // T4 Adventure #3: 镜湖迷途星盘仪
  {
    templateId: 'tpl_t4_starwell_drifting_astrolabe',
    familyId: 'fam_whitebirch_star_compass',
    rarityTier: 4,
    branchAxis: 'adventure',
    polityAffinity: ['polity_emeraldbough', 'polity_ironthorn'],
    dilemmaArchetype: 'submerged_astronomical_observatory',
    primaryNpcRole: 'star_cartographer',
    resolutionStructure: 'calibrate_drain_preserve_expedition',
    nameKey: 'encounter.t4.starwell_drifting_astrolabe.name',
    nameZh: '镜湖迷途星盘仪',
    summaryZh: '镜湖秋分水位下降，湖心石台显露一座随夜星自动旋齿的青铜水力星盘。',
    requirements: {
      biomeTags: ['lakeshore', 'mist_hills', 'wetland'],
      terrainTags: ['calm_basin', 'stone_jetty'],
      ecologyTags: ['silver_trout', 'glow_fern'],
      npcRoleTags: ['star_cartographer', 'ferryman'],
      settlementNeeds: ['night_navigation', 'water_level_balance'],
    },
    actors: [
      { actorSlotId: 'slot_astronomer', npcId: 'npc_astro_selene', nameZh: '观星师瑟琳', roleTag: 'star_cartographer', essential: true, livelihoodZh: '常年在湖畔校订林间夜行星图。' },
    ],
    causes: [
      { causeId: 'cause_equinox_low_water', layer: 'terrain_climate', summaryZh: '秋分晴旱令湖心古观星水台露出水面。' },
      { causeId: 'cause_jammed_bronze_gear', layer: 'household_friction', summaryZh: '水垢与苔螺卡住主齿环，强行拆取会毁坏水脉刻度。' },
    ],
    clues: [
      { clueId: 'clue_lake_center_bronze_glint', sourceKind: 'field_artifact', labelZh: '湖心青铜反光', observationZh: '晨雾散尽时湖心浅滩隐约可见精密齿环折射日光。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_glow_fern_ring_bloom', sourceKind: 'ecology_anomaly', labelZh: '荧光蕨环状盛放', observationZh: '浅水石阶四周的荧光蕨顺着暗渠水流排成同心圆。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_ferryman_compass_spin', sourceKind: 'social_rumor', labelZh: '渡船夜航罗盘偏转', observationZh: '夜渡船夫称每逢子时经过湖心，船头引路灯火便指向水下暗门。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_clean_gears_and_restore_observatory',
        approach: 'precision_restoration',
        labelZh: '清苔校齿复原水力星台',
        summaryZh: '以草酸细刷清除苔螺并校正秋分赤纬齿环，令湖心星台重现夜航指引。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_astrolabe_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_mirrorlake_astrolabe', summaryZh: '镜湖心恢复运转的青铜水力观星台。', payload: { structureId: 'mirrorlake_water_astrolabe' } },
          { mutationId: 'mut_astro_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_astro_selene', summaryZh: '观星师每逢晴夜登台为远征队校对星盘。', payload: { observatoryActive: true } },
          { mutationId: 'mut_astrolabe_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_mirrorlake_astrolabe', summaryZh: '镜湖水力星台重归运转。', payload: { flagKey: 'mirrorlake_astrolabe_calibrated', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t4_deepwell_lantern_compass', category: 'armor_relic', grantScope: 'world_unique', provenanceClass: 'world_unique' }],
      },
      {
        solutionId: 'sol_trace_star_azimuth_to_sunken_vault',
        approach: 'cartography_expedition',
        labelZh: '顺星盘方位开启湖岸暗窖',
        summaryZh: '推算齿环指向的湖岸石壁仰角，开启先代巡林测绘师封存的避水秘匣。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_star_vault_opened', operationKind: 'container.mutated', targetEntityId: 'vault_mirrorlake_surveyor', summaryZh: '湖岸测绘师石窖开启并移交古星图。', payload: { vaultOpened: true } },
          { mutationId: 'mut_lake_chart_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'whitebirch_map_guild', summaryZh: '林盟舆图坊印行新版东境夜航星图。', payload: { starAtlasPublished: true } },
          { mutationId: 'mut_star_vault_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_star_vault', summaryZh: '先代测绘秘匣重见天日。', payload: { flagKey: 'mirrorlake_surveyor_vault_opened', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t4_deepwell_pathfinder', category: 'title', grantScope: 'per_player', provenanceClass: 'world_unique' }],
      },
      {
        solutionId: 'sol_harmonize_tidal_weir_currents',
        approach: 'hydrology_engineering',
        labelZh: '疏浚暗渠稳固四季湖位',
        summaryZh: '修整湖口溢流石堰使星台四季露顶不淹，同时滋养沿岸银鳟产卵浅滩。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_lake_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_mirrorlake_shore', summaryZh: '湖位恒稳带动渔获与观星旅舍繁荣。', payload: { prosperityState: 'prosperous' } },
          { mutationId: 'mut_weir_resolved', operationKind: 'quest.branch.resolved', targetEntityId: 'quest_mirrorlake_weir', summaryZh: '石堰与观星台水脉长期平衡。', payload: { weirBalanced: true } },
          { mutationId: 'mut_weir_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_mirrorlake_weir', summaryZh: '镜湖四季水位恒定。', payload: { flagKey: 'mirrorlake_tidal_weir_balanced', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_afx_t4_saltwind_surface_shift', category: 'rare_affix', grantScope: 'per_player', provenanceClass: 'world_unique' }],
      },
    ],
    rewardPoolId: 'pool_t4_starwell_astrolabe',
    fallbackPolicies: [
      {
        fallbackId: 'fb_astrolabe_engraved_vernier',
        whenActorSlotUnavailable: 'slot_astronomer',
        replacementLeadZh: '观星师远行时，石台基座镌刻的游标星历足以支撑玩家独立校齿或推算湖岸暗窖方位。',
        preservesSolutionIds: ['sol_clean_gears_and_restore_observatory', 'sol_trace_star_azimuth_to_sunken_vault'],
      },
    ],
  },
];

const T3_EPIC_TEMPLATES = [
  // Flagship Case 1 (Section 2.5): 磨坊争水 (T3 Life, extending c7_dw_npc_mill_water_dispute)
  {
    templateId: 'tpl_t3_mill_water_dispute',
    familyId: 'fam_mill_water_dispute',
    legacySourceId: 'c7_dw_npc_mill_water_dispute',
    rarityTier: 3,
    branchAxis: 'life',
    polityAffinity: ['polity_morningstar'],
    dilemmaArchetype: 'drought_water_allocation',
    primaryNpcRole: 'watermill_master',
    resolutionStructure: 'timeshare_canal_flour_heirloomseed',
    nameKey: 'encounter.t3.mill_water_dispute.name',
    nameZh: '磨坊争水',
    summaryZh: '旱季溪流减半，磨坊主林满仓为赶交面粉订单提前落闸蓄水，下游种菜的秦阿婆连日取不到灌溉水。',
    requirements: {
      biomeTags: ['river_valley', 'farmland'],
      terrainTags: ['stream_bank', 'terraced_fields'],
      ecologyTags: ['freshwater_fish', 'crop_rotation'],
      seasonTags: ['summer', 'autumn', 'dry_spell'],
      npcRoleTags: ['watermill_master', 'vegetable_grower', 'tavern_baker'],
      settlementNeeds: ['flour_supply', 'vegetable_irrigation'],
    },
    actors: [
      {
        actorSlotId: 'slot_miller_lin',
        npcId: 'npc_miller_lin_mancang',
        nameZh: '磨坊主林满仓',
        roleTag: 'watermill_master',
        essential: true,
        livelihoodZh: '守着溪口水磨赶磨营地十袋面粉，误期需赔违约银。',
      },
      {
        actorSlotId: 'slot_gardener_qin',
        npcId: 'npc_gardener_grandma_qin',
        nameZh: '菜农秦阿婆',
        roleTag: 'vegetable_grower',
        essential: true,
        livelihoodZh: '靠下游三亩青菜供给集市鲜蔬，断水三日菜苗即枯。',
      },
      {
        actorSlotId: 'slot_baker_zhou',
        npcId: 'npc_baker_zhou',
        nameZh: '面包师老周',
        roleTag: 'tavern_baker',
        essential: false,
        livelihoodZh: '每日清早等磨坊新粉开炉烤饼。',
      },
    ],
    causes: [
      { causeId: 'cause_half_month_dry_spell', layer: 'terrain_climate', summaryZh: '连晴半月令上游山溪水量骤减一半。' },
      { causeId: 'cause_sluice_lockout_conflict', layer: 'household_friction', summaryZh: '林满仓提前落闸蓄水冲轮，致使下游灌溉支沟彻底断流。' },
    ],
    clues: [
      {
        clueId: 'clue_market_veg_price_spike',
        sourceKind: 'market_price_anomaly',
        labelZh: '集市青菜连日涨价',
        observationZh: '晨辉集市菜摊鲜蔬价格连涨三成，摊主摇头叹道溪口秦阿婆已两日没挑菜进镇。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_cracked_furrows_spinning_wheel',
        sourceKind: 'field_physical_evidence',
        labelZh: '干裂菜畦与满转水轮',
        observationZh: '小河下游菜畦泥土干裂起卷，百步外的上游木闸却紧闭蓄水、水磨轮飞转不休。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_tavern_baker_late_flour',
        sourceKind: 'tavern_rumor',
        labelZh: '酒馆面包师催粉抱怨',
        observationZh: '酒馆炉台旁的面包师抱怨新面粉又迟交一天，听说老林正与下游街坊在闸口争执。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_overgrown_side_branch_canal',
        sourceKind: 'infrastructure_trace',
        labelZh: '荒草掩埋的旧支渠口',
        observationZh: '磨坊侧后方荆棘丛下露出一道早年砌筑却被淤泥堵死的分水石槽。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_time_share_water_pact',
        approach: 'social_mediation',
        labelZh: '说服早磨面午放水',
        summaryZh: '拟定晨间蓄水磨粉、午后开闸浇菜的错峰分水契，两家握手言和恢复生计。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_mill_food_prices_normalize',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'market_sunwheat_provisions',
            summaryZh: '集市面粉与青菜供应双双恢复，地方食品价格稳步回落。',
            payload: { foodPriceMultiplier: 0.88, steadyProduceSupply: true, unlockedRecipeId: 'recipe_millbrook_greens_pie' },
          },
          {
            mutationId: 'mut_mill_alternating_sluice_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_miller_lin_mancang',
            summaryZh: '林满仓卯时磨面、秦阿婆未时引水灌畦井然有序。',
            payload: { morningMilling: true, afternoonIrrigation: true },
          },
          {
            mutationId: 'mut_mill_accord_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_mill_time_share_pact',
            summaryZh: '错峰分水木牌立于溪口闸旁。',
            payload: { flagKey: 'c7_dw_mill_time_share_pact', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_ttl_t2_mill_accord_mediator',
            category: 'title',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_repair_abandoned_branch_canal',
        approach: 'infrastructure_craft',
        labelZh: '修缮废弃石砌支渠',
        summaryZh: '清淤重砌磨轮下方的废弃导流支渠，尾水直灌下游农田并拓出新耕地。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_mill_new_arable_land_settlers',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_millbrook_valley',
            summaryZh: '村庄新增三亩水浇良田，吸引外乡新住户迁入定居。',
            payload: { prosperityState: 'flourishing', arablePlotsDelta: 3, newHouseholdsMovedIn: 2 },
          },
          {
            mutationId: 'mut_mill_branch_flume_placed',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_millbrook_branch_canal',
            summaryZh: '溪畔建成石砌双流分水渠与木制水门。',
            payload: { structureId: 'restored_stone_branch_canal' },
          },
          {
            mutationId: 'mut_mill_canal_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_mill_branch_canal',
            summaryZh: '废弃支渠重通活水。',
            payload: { flagKey: 'c7_dw_mill_flume_upgraded', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_skl_t1_river_channel_masonry',
            category: 'skill_art',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_advance_caravan_flour_order',
        approach: 'commerce_patronage',
        labelZh: '垫付外地面粉结单',
        summaryZh: '自垫一批优质外地麦粉助磨坊提前交付急单，腾出整周溪水专供菜畦急救。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_mill_caravan_procurement_privilege',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'caravan_grain_exchange',
            summaryZh: '磨坊与行商签订互保契约，向玩家开放商队长期批发采购资格。',
            payload: { caravanLongTermProcurementUnlocked: true, wholesaleFlourDiscountPct: 10 },
          },
          {
            mutationId: 'mut_mill_order_early_resolved',
            operationKind: 'quest.branch.resolved',
            targetEntityId: 'order_millbrook_flour_batch',
            summaryZh: '磨坊急单提前结清，木闸全开润透下游菜地。',
            payload: { orderFulfilledEarly: true },
          },
          {
            mutationId: 'mut_mill_caravan_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_mill_caravan_charter',
            summaryZh: '溪口磨坊纳入跨区商队直采名录。',
            payload: { flagKey: 'millbrook_caravan_procurement_charter', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions',
            category: 'skill_art',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_propagate_grandma_drought_seed',
        approach: 'serendipity_horticulture',
        labelZh: '繁育阿婆耐旱老种',
        summaryZh: '偶得秦阿婆旧陶罐底保存的耐旱金芥老种并试种成功，令全村旱季亦能丰收新蔬。',
        isCombatRoute: false,
        requiresTwistPolarity: 'serendipitous',
        requiresTwistTags: ['branch_hidden_third_way', 'branch_serendipitous_clue', 'branch_wandering_master'],
        minCluesRequired: 2,
        worldMutations: [
          {
            mutationId: 'mut_mill_new_drought_crop_harvest',
            operationKind: 'crop.harvested',
            targetEntityId: 'crop_millbrook_drought_brassica',
            summaryZh: '当地菜畦育成耐旱金芥新品系，酒馆随之推出新乡土菜式。',
            payload: { newRegionalCropId: 'drought_heirloom_brassica', unlockedDishId: 'dish_crispy_brassica_galette' },
          },
          {
            mutationId: 'mut_mill_seed_market_stock',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'market_sunwheat_provisions',
            summaryZh: '农市新增耐旱菜种与特色金芥菜肴供应。',
            payload: { specialtyProduceAvailable: true },
          },
          {
            mutationId: 'mut_mill_heirloom_seed_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_mill_heirloom_seed',
            summaryZh: '耐旱老种成为溪口村传家作物。',
            payload: { flagKey: 'millbrook_drought_heirloom_propagated', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_lif_t2_drought_heirloom_seedling',
            category: 'life_masterwork',
            grantScope: 'world_unique',
            provenanceClass: 'world_unique',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t3_mill_water_dispute',
    fallbackPolicies: [
      {
        fallbackId: 'fb_mill_village_water_steward',
        whenActorSlotUnavailable: 'slot_miller_lin',
        replacementLeadZh: '磨坊主外出送粉时，村老与看闸学徒可凭水牌账册代签分水契或配合重修废弃支渠。',
        preservesSolutionIds: [
          'sol_time_share_water_pact',
          'sol_repair_abandoned_branch_canal',
          'sol_advance_caravan_flour_order',
        ],
      },
    ],
  },

  // Flagship Case 2 (Section 2.5): 盐滩上的脚印 (T3 Adventure / Apex Ecology)
  {
    templateId: 'tpl_t3_saltflat_footprints',
    familyId: 'fam_saltflat_footprints',
    rarityTier: 3,
    branchAxis: 'adventure',
    polityAffinity: ['polity_copperanvil'],
    dilemmaArchetype: 'migratory_megafauna_breeding_ground',
    primaryNpcRole: 'saltlake_ferryman',
    resolutionStructure: 'hunt_waterway_sanctuary_fawn',
    nameKey: 'encounter.t3.saltflat_footprints.name',
    nameZh: '盐滩上的脚印',
    summaryZh: '低洼盐湖旱季退水露出白晶盐滩，过往商队驮兽夜间频频受惊，陌生巨兽足迹指向废弃西盐场。',
    requirements: {
      biomeTags: ['salt_lake', 'arid_basin', 'coastal_bay'],
      terrainTags: ['exposed_saltflat', 'abandoned_sluice'],
      ecologyTags: ['migratory_megafauna', 'brine_shoal'],
      seasonTags: ['summer', 'dry_spell'],
      npcRoleTags: ['saltlake_ferryman', 'caravan_drover', 'frontier_hunter'],
      settlementNeeds: ['caravan_safety', 'ecological_balance'],
    },
    actors: [
      {
        actorSlotId: 'slot_old_boatman',
        npcId: 'npc_boatman_reed',
        nameZh: '老船夫芦伯',
        roleTag: 'saltlake_ferryman',
        essential: true,
        livelihoodZh: '守着盐湖旧渡口摆渡采盐人与行商。',
      },
      {
        actorSlotId: 'slot_local_hunter',
        npcId: 'npc_hunter_keegan',
        nameZh: '猎手基根',
        roleTag: 'frontier_hunter',
        essential: false,
        livelihoodZh: '受商队雇请夜间巡查盐湖东道。',
      },
    ],
    causes: [
      { causeId: 'cause_drought_exposed_saltflat', layer: 'terrain_climate', summaryZh: '大旱令盐湖缩水露出一片十年难见的水下盐滩。' },
      { causeId: 'cause_migratory_breeding_overlap', layer: 'ecology_industry', summaryZh: '远道迁徙的白耳苇角巨兽借干盐滩育幼，夜间低鸣惊扰了贴湖夜行的商队驮兽。' },
    ],
    clues: [
      {
        clueId: 'clue_unfamiliar_giant_salt_tracks',
        sourceKind: 'ecology_footprint',
        labelZh: '盐滩陌生巨兽足迹',
        observationZh: '白晶盐壳上印着一串宽大带蹼的双趾深印，步幅与本地已知岩兽截然不同。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_shoal_fish_migration_shift',
        sourceKind: 'ecology_anomaly',
        labelZh: '浅水鱼群改道异动',
        observationZh: '平日聚集湖口觅食的耐盐银鱼群反常退往东南暖湾，水面漂着洁白绒毛。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_old_boatman_white_calf_memory',
        sourceKind: 'tavern_rumor',
        labelZh: '老船夫忆及白色幼兽',
        observationZh: '渡口老船夫摩挲烟斗回忆，四十年前大旱退水时他也曾在芦苇深处见过白耳幼兽。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_west_saltworks_dry_waterway',
        sourceKind: 'infrastructure_trace',
        labelZh: '废盐场停用旧水道',
        observationZh: '湖西废弃晒盐场后方留有一条被盐块淤塞的分水石渠，恰可引水隔开商路与浅滩。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_guild_organized_expedition_hunt',
        approach: 'tactical_hunt',
        labelZh: '委托公会组织讨伐',
        summaryZh: '联合猎手公会讨伐领头成年巨兽，迫使迁徙兽群提前离境并取得晶化角材锻造权。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_saltflat_apex_driven_off',
            operationKind: 'boss.defeated',
            targetEntityId: 'boss_saltflat_reedhorn_matriarch',
            summaryZh: '迁徙巨兽群离开盐滩，商路夜行惊驮隐患消除。',
            payload: { bossId: 'boss_saltflat_reedhorn_matriarch', herdDeparted: true },
          },
          {
            mutationId: 'mut_saltflat_smithing_unlock',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'copperanvil_guild_smithy',
            summaryZh: '工匠行会开放盐晶骨枪与鳞甲定制配方。',
            payload: { unlockedCraftLine: 'saltflat_apex_armory' },
          },
          {
            mutationId: 'mut_saltflat_hunted_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_saltflat_hunted',
            summaryZh: '盐滩讨伐战绩记入猎手公会榜单。',
            payload: { flagKey: 'saltflat_migratory_herd_hunted', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_wpn_t3_saltflat_glassray_spear',
            category: 'weapon',
            grantScope: 'world_unique',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_restore_old_saltworks_waterway',
        approach: 'hydrology_engineering',
        labelZh: '恢复废盐场旧水道',
        summaryZh: '凿通西盐场停用水道引浅水环护育幼沙洲，将迁徙栖息地与东岸商路自然隔开。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_saltflat_channel_restored',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_west_saltworks_sluice',
            summaryZh: '西盐场旧水道重涌清流，形成天然护沙浅渠。',
            payload: { structureId: 'restored_saltworks_waterway', annualMigrationEvent: true },
          },
          {
            mutationId: 'mut_saltflat_annual_migration_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_saltflat_annual_ecology',
            summaryZh: '此后每年旱季盐湖皆如期迎来和平迁徙生态奇观。',
            payload: { flagKey: 'saltflat_annual_migration_cycle_active', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_afx_t4_saltwind_surface_shift',
            category: 'rare_affix',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_establish_saltflat_sanctuary',
        approach: 'ecological_sanctuary',
        labelZh: '划定盐滩生态保护区',
        summaryZh: '说服商队改走高坡驿道并设立育幼保护界碑，带动居民发展生态观测与盐生草饲育业。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_saltflat_sanctuary_industry',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_galesteppe_post',
            summaryZh: '居民转型发展盐滩生态观察、珍稀盐草采集与温顺幼兽饲育业。',
            payload: { prosperityState: 'flourishing', industryShift: 'ecology_observation_and_husbandry' },
          },
          {
            mutationId: 'mut_hunter_becomes_warden',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_hunter_keegan',
            summaryZh: '猎手基根受聘为盐湖巡护员引导商队绕行。',
            payload: { newRole: 'sanctuary_ranger' },
          },
          {
            mutationId: 'mut_saltflat_sanctuary_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_saltflat_sanctuary',
            summaryZh: '白晶盐滩正式列为受保护迁徙繁育地。',
            payload: { flagKey: 'saltflat_breeding_sanctuary_established', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_rel_t3_ember_surface_signet',
            category: 'armor_relic',
            grantScope: 'world_unique',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_nurture_stray_white_eared_calf',
        approach: 'companion_care',
        labelZh: '长期照料落单白耳幼兽',
        summaryZh: '连日以温盐泉草喂养受伤落单的白色幼兽直至痊愈，幼兽主动随行结为独特伙伴。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 2,
        worldMutations: [
          {
            mutationId: 'mut_saltflat_fawn_bonded',
            operationKind: 'encounter.resolved',
            targetEntityId: 'companion_white_eared_fawn',
            summaryZh: '母兽群鸣谢北归，痊愈的白耳苇角幼鹿自愿追随照料者远行。',
            payload: { companionGranted: 'rew_lif_t3_white_eared_reedhorn_fawn', peacefulDeparture: true },
          },
          {
            mutationId: 'mut_saltflat_fawn_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_saltflat_white_fawn',
            summaryZh: '盐滩白耳幼兽结伴传闻传遍西境驿站。',
            payload: { flagKey: 'saltflat_white_eared_calf_bonded', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_lif_t3_white_eared_reedhorn_fawn',
            category: 'life_masterwork',
            grantScope: 'world_unique',
            provenanceClass: 'world_unique',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t3_saltflat_footprints',
    fallbackPolicies: [
      {
        fallbackId: 'fb_boatman_cabin_logbook',
        whenActorSlotUnavailable: 'slot_old_boatman',
        replacementLeadZh: '老船夫未出船时，渡口木屋内的旧旱年航道手札与现场盐滩足迹同样可定位西盐场水道与繁育洲。',
        preservesSolutionIds: [
          'sol_guild_organized_expedition_hunt',
          'sol_restore_old_saltworks_waterway',
          'sol_establish_saltflat_sanctuary',
          'sol_nurture_stray_white_eared_calf',
        ],
      },
    ],
  },

  // T3 Life #2 (Emeraldbough): 双生古果树嫁接纷争
  {
    templateId: 'tpl_t3_twin_orchard_grafting',
    familyId: 'fam_sylvan_twin_grafting',
    rarityTier: 3,
    branchAxis: 'life',
    polityAffinity: ['polity_emeraldbough'],
    dilemmaArchetype: 'aging_mother_tree_blight',
    primaryNpcRole: 'orchard_keeper',
    resolutionStructure: 'dual_graft_bee_pollination_cider_cellar',
    nameKey: 'encounter.t3.twin_orchard_grafting.name',
    nameZh: '古果林的枯枝危局',
    summaryZh: '林盟双生母果树半侧树皮染霜斑，果农争执该砍伐重栽还是冒险嫁接山野耐寒砧木。',
    requirements: {
      biomeTags: ['temperate_forest', 'orchard_hills'],
      terrainTags: ['hollow_glade', 'root_terrace'],
      ecologyTags: ['heirloom_fruit', 'pollinator_swarm'],
      npcRoleTags: ['orchard_keeper', 'herbalist'],
      settlementNeeds: ['fruit_harvest', 'tree_conservation'],
    },
    actors: [
      { actorSlotId: 'slot_orchardist', npcId: 'npc_orchard_lyra', nameZh: '果园主莱拉', roleTag: 'orchard_keeper', essential: true, livelihoodZh: '照料林间百年双生梨果母树。' },
    ],
    causes: [
      { causeId: 'cause_early_frost_bark_split', layer: 'terrain_climate', summaryZh: '倒春寒冻裂老树南侧输液韧皮。' },
      { causeId: 'cause_replant_vs_graft', layer: 'household_friction', summaryZh: '砍树重栽需等十年挂果，嫁接野砧又缺懂斜舌接穗的老手。' },
    ],
    clues: [
      { clueId: 'clue_wilted_blossom_branch', sourceKind: 'field_physical_evidence', labelZh: '半树繁花半树枯', observationZh: '古果树北枝满缀白花，南枝却渗出琥珀树胶迟迟不发芽。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_fruit_wine_preorders_paused', sourceKind: 'market_price_anomaly', labelZh: '果酒坊暂停预售', observationZh: '镇上果酒铺撤下了秋酿预订木牌，掌柜忧心今年鲜果减产。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_wild_crabapple_rootstock', sourceKind: 'ecology_footprint', labelZh: '岩坡耐寒野海棠', observationZh: '背风石坡生长着根系遒劲的野生耐寒山海棠。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_bridge_graft_wild_rootstock',
        approach: 'horticulture_craft',
        labelZh: '桥接野砧复壮双果',
        summaryZh: '采耐寒山海棠枝条做活体桥接，令母树一株同结清甜秋梨与红海棠双果。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_orchard_dual_harvest', operationKind: 'crop.harvested', targetEntityId: 'tree_twin_mother_pear', summaryZh: '百年母树愈合抽新枝，秋季同产双色佳果。', payload: { dualFruitYield: true } },
          { mutationId: 'mut_orchard_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_orchard_grafted', summaryZh: '桥接嫁接技艺在林盟推广。', payload: { flagKey: 'twin_orchard_bridge_grafted', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t3_orchard_dual_grafting', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_introduce_moss_bee_hives',
        approach: 'ecological_sanctuary',
        labelZh: '引殖林间苔蜂授粉护创',
        summaryZh: '以蜂胶封涂树皮冻裂口并安置苔蜂木箱，大幅提升周边果林坐果率。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_orchard_honey_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'shop_grove_apiary', summaryZh: '果林新增梨花蜜与蜂胶药膏出产。', payload: { honeySupplyUnlocked: true } },
          { mutationId: 'mut_orchard_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_ancient_graft_grove', summaryZh: '果农与养蜂人合作增收。', payload: { prosperityState: 'flourishing' } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_app_t2_whitebirch_dyed_shawl', category: 'signature_appearance', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_brew_amber_sap_vintage',
        approach: 'commerce_patronage',
        labelZh: '收购减产果酿陈年冰酒',
        summaryZh: '指导果农适度疏果减负，将少量浓缩晚秋果酿成高价陈年冰梨酒度过难关。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_ice_perry_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'tavern_whitebirch_cellar', summaryZh: '酒窖推出限量晚秋冰梨陈酿。', payload: { vintageUnlocked: 'autumn_ice_perry' } },
          { mutationId: 'mut_orchard_rest_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_orchard_lyra', summaryZh: '果园主按季轮休养护老树根系。', payload: { treeRecoveryCycle: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t3_hundred_feast_chef', category: 'title', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t3_twin_orchard',
    fallbackPolicies: [
      {
        fallbackId: 'fb_orchard_pruning_shed_journal',
        whenActorSlotUnavailable: 'slot_orchardist',
        replacementLeadZh: '果园主不在林中时，工具棚内的修枝日志标明了冻裂树干位置与野砧采枝坡向。',
        preservesSolutionIds: ['sol_bridge_graft_wild_rootstock', 'sol_introduce_moss_bee_hives'],
      },
    ],
  },

  // T3 Adventure #2 (Emeraldbough): 珊瑚浅湾沉锚迷雾
  {
    templateId: 'tpl_t3_coralbay_sunken_beacon',
    familyId: 'fam_coralbay_reef_lantern',
    rarityTier: 3,
    branchAxis: 'adventure',
    polityAffinity: ['polity_emeraldbough'],
    dilemmaArchetype: 'reef_wreck_navigation_hazard',
    primaryNpcRole: 'coastal_beacon_keeper',
    resolutionStructure: 'buoy_crab_salvage_tidechart',
    nameKey: 'encounter.t3.coralbay_sunken_beacon.name',
    nameZh: '珊瑚湾的熄灯暗礁',
    summaryZh: '外湾引航石灯塔基座被巨型岩甲蟹掏空倾斜，夜航渔船屡屡擦碰暗礁。',
    requirements: {
      biomeTags: ['coastal_bay', 'lakeshore'],
      terrainTags: ['tidal_shoal', 'cliff_promenade'],
      ecologyTags: ['kelp_forest', 'pearl_oyster'],
      npcRoleTags: ['coastal_beacon_keeper', 'fisher_captain'],
      settlementNeeds: ['harbor_safety', 'reef_passage'],
    },
    actors: [
      { actorSlotId: 'slot_keeper', npcId: 'npc_beacon_maren', nameZh: '守灯人玛伦', roleTag: 'coastal_beacon_keeper', essential: true, livelihoodZh: '每晚划小舢板点亮外湾礁灯。' },
    ],
    causes: [
      { causeId: 'cause_reef_undercut', layer: 'terrain_climate', summaryZh: '秋潮冲刷令外礁灯座沙基流失。' },
      { causeId: 'cause_giant_crab_burrow', layer: 'ecology_industry', summaryZh: '迁入礁洞的巨型背甲蟹钳断了锚链浮标。' },
    ],
    clues: [
      { clueId: 'clue_dark_outer_reef_lamp', sourceKind: 'field_physical_evidence', labelZh: '外湾礁灯倾斜熄灭', observationZh: '入夜后外海第三座引航石灯倾斜无光，浪花拍打暗礁。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_scraped_hull_planks', sourceKind: 'market_ledger', labelZh: '船厂刮伤船底激增', observationZh: '修船栈桥连着停了三艘龙骨擦伤的轻帆渔船。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_severed_iron_buoy_chain', sourceKind: 'ecology_footprint', labelZh: '齐口剪断的铁浮链', observationZh: '冲上沙滩的浮标铁环留有巨鳌夹断的月牙压痕。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_hunt_reef_carapace_lord',
        approach: 'tactical_hunt',
        labelZh: '退潮登礁讨伐巨甲蟹',
        summaryZh: '趁大退潮登上外礁击败掏洞巨蟹，以坚硬背甲锻制护盾并扶正石灯。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_reef_crab_defeated', operationKind: 'boss.defeated', targetEntityId: 'boss_coral_carapace_king', summaryZh: '外礁巨蟹被肃清，礁灯重燃。', payload: { bossId: 'boss_coral_carapace_king', cleared: true } },
          { mutationId: 'mut_bay_fish_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'market_coralwatch_quays', summaryZh: '夜捕渔船恢复出港，海产充盈。', payload: { nightFishingRestored: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t2_ridge_crab_carapace_buckler', category: 'armor_relic', grantScope: 'world_unique', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_relocate_crab_with_kelp_baits',
        approach: 'ecological_sanctuary',
        labelZh: '海带诱迁巨蟹护礁',
        summaryZh: '用深海昆布将岩甲蟹引往无人北礁安家，并以石笼加固灯座根基。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_beacon_gabion_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_reinforced_reef_beacon', summaryZh: '外礁石灯加筑稳固石笼防波堤。', payload: { structureId: 'gabion_reef_beacon' } },
          { mutationId: 'mut_reef_molt_harvest', operationKind: 'world.flag.set', targetEntityId: 'flag_reef_crab_coexist', summaryZh: '北礁每年可拾取自然蜕落的完好甲壳。', payload: { flagKey: 'coralbay_crab_relocated', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_afx_t2_shallow_stride', category: 'rare_affix', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_sound_new_deepwater_channel',
        approach: 'navigation_craft',
        labelZh: '测绘避礁深水新航道',
        summaryZh: '乘小艇垂铅测深辟出绕开险礁的东侧深水道，并增设双浮灯标。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_bay_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_coralwatch_bay', summaryZh: '新深水航道可容大型商船直靠内湾。', payload: { prosperityState: 'flourishing' } },
          { mutationId: 'mut_keeper_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_beacon_maren', summaryZh: '守灯人改守岸上双联浮标绞盘，免受风浪之险。', payload: { shoreWinchDuty: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t1_harbor_seasoned_captain', category: 'title', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t3_coralbay_beacon',
    fallbackPolicies: [
      {
        fallbackId: 'fb_beacon_tide_slate',
        whenActorSlotUnavailable: 'slot_keeper',
        replacementLeadZh: '守灯人未归时，栈桥潮汐石板载明了退潮登礁时刻与备用浮灯位置。',
        preservesSolutionIds: ['sol_hunt_reef_carapace_lord', 'sol_relocate_crab_with_kelp_baits', 'sol_sound_new_deepwater_channel'],
      },
    ],
  },

  // T3 Life #3 (Copperanvil): 天镜牧场雪绒混群案
  {
    templateId: 'tpl_t3_skyglass_wool_flock',
    familyId: 'fam_skyglass_alpine_flock',
    rarityTier: 3,
    branchAxis: 'life',
    polityAffinity: ['polity_copperanvil'],
    dilemmaArchetype: 'pasture_boundary_and_breed_strain',
    primaryNpcRole: 'alpine_shepherd',
    resolutionStructure: 'corral_share_herb_fodder_selective_breed',
    nameKey: 'encounter.t3.skyglass_wool_flock.name',
    nameZh: '高山牧场的混群风波',
    summaryZh: '暴风雪吹塌天镜草甸木栏，两家牧户的细绒绵羊与岩角山羊混群，剪毛季归属难分。',
    requirements: {
      biomeTags: ['highland_steppe', 'meadow'],
      terrainTags: ['alpine_basin', 'stone_corral'],
      ecologyTags: ['wool_flock', 'alpine_gentian'],
      npcRoleTags: ['alpine_shepherd', 'wool_weaver'],
      settlementNeeds: ['winter_wool', 'pasture_fencing'],
    },
    actors: [
      { actorSlotId: 'slot_shepherd', npcId: 'npc_shepherd_garrick', nameZh: '牧人加里克', roleTag: 'alpine_shepherd', essential: true, livelihoodZh: '放牧高山细绒羊群供织坊冬衣原料。' },
    ],
    causes: [
      { causeId: 'cause_blizzard_fence_collapse', layer: 'terrain_climate', summaryZh: '夜半狂风吹折老旧木栅栏。' },
      { causeId: 'cause_unmarked_yearlings', layer: 'household_friction', summaryZh: '今春新羔尚未打耳标便混入邻群，两家争执不下耽误剪毛。' },
    ],
    clues: [
      { clueId: 'clue_toppled_timber_corral', sourceKind: 'field_physical_evidence', labelZh: '吹塌的高山木羊栏', observationZh: '草甸分界处的木桩连根倾倒，两种蹄印交错漫过山坡。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_weaver_raw_wool_delay', sourceKind: 'market_price_anomaly', labelZh: '毛纺坊原毛缺货', observationZh: '高原驿站毛纺铺贴出高价收新绒木牌，老板叹今年春剪迟了半旬。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_gentian_grazing_stain', sourceKind: 'ecology_footprint', labelZh: '羊蹄染蓝龙胆汁痕', observationZh: '北坡羊群蹄边沾有龙胆草蓝汁，恰可分辨各自常去的草场。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_sort_by_hoof_herb_and_coop_shear',
        approach: 'social_mediation',
        labelZh: '凭草汁辨群合办春剪',
        summaryZh: '依蹄间草汁与母羔叫声公允分群，促成两家合雇剪毛工共享毛纺订单。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_wool_market_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'market_galesteppe_wool', summaryZh: '高原细绒毛线如期上市且品质更优。', payload: { fineWoolRestocked: true } },
          { mutationId: 'mut_shepherd_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_shepherd_garrick', summaryZh: '两家牧户按旬轮牧养护草场。', payload: { rotationalGrazing: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_app_t2_whitebirch_dyed_shawl', category: 'signature_appearance', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_build_dry_stone_windbreak_corral',
        approach: 'infrastructure_craft',
        labelZh: '干砌防风石墙羊圈',
        summaryZh: '就地取材垒筑抗暴风干砌片石围栏与避风暖棚，一劳永逸杜绝吹塌混群。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_stone_corral_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_skyglass_stone_corral', summaryZh: '高山草甸建成坚固防风石羊圈。', payload: { structureId: 'dry_stone_windbreak_corral' } },
          { mutationId: 'mut_pasture_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_skyglass_pasture', summaryZh: '冬羔成活率大增，牧庄富足。', payload: { prosperityState: 'flourishing' } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t1_river_channel_masonry', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_preserve_silver_fleece_crossbreed',
        approach: 'companion_care',
        labelZh: '留育混群银绒耐寒新羔',
        summaryZh: '发现混群孕育的兼具厚绒与攀岩蹄质的银耳羔羊，协助建立良种谱系。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_silver_flock_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_skyglass_silver_breed', summaryZh: '天镜银绒耐寒羊成为高原名产。', payload: { flagKey: 'skyglass_silver_fleece_lineage', value: true } },
          { mutationId: 'mut_breed_resolved', operationKind: 'quest.branch.resolved', targetEntityId: 'quest_skyglass_flock', summaryZh: '两家合组良种繁育牧社。', payload: { breedingCoopFormed: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_lif_t3_white_eared_reedhorn_fawn', category: 'life_masterwork', grantScope: 'world_unique', provenanceClass: 'world_unique' }],
      },
    ],
    rewardPoolId: 'pool_t3_skyglass_flock',
    fallbackPolicies: [
      {
        fallbackId: 'fb_shepherd_earmark_tally_board',
        whenActorSlotUnavailable: 'slot_shepherd',
        replacementLeadZh: '牧人转场时，石棚悬挂的木刻耳标筹码板可据以清点羊群并修筑防风石栏。',
        preservesSolutionIds: ['sol_sort_by_hoof_herb_and_coop_shear', 'sol_build_dry_stone_windbreak_corral'],
      },
    ],
  },

  // T3 Adventure #3 (Ironthorn): 寒雾芦苇泽沉没栈道
  {
    templateId: 'tpl_t3_mistfen_sunken_causeway',
    familyId: 'fam_mistfen_reed_causeway',
    rarityTier: 3,
    branchAxis: 'adventure',
    polityAffinity: ['polity_ironthorn'],
    dilemmaArchetype: 'marsh_causeway_subsidence',
    primaryNpcRole: 'bog_guide',
    resolutionStructure: 'reed_piling_hunt_detour_ferry',
    nameKey: 'encounter.t3.mistfen_sunken_causeway.name',
    nameZh: '寒雾泽的沉陷木栈',
    summaryZh: '泥炭沼泽春融下沉淹没了南向补给木栈道，水下长枪芦苇丛潜伏着袭扰挑夫的泽栖掠食兽。',
    requirements: {
      biomeTags: ['wetland', 'boreal_forest'],
      terrainTags: ['peat_bog', 'boardwalk'],
      ecologyTags: ['marsh_strider', 'bog_cranberry'],
      npcRoleTags: ['bog_guide', 'supply_porter'],
      settlementNeeds: ['road_continuity', 'marsh_safety'],
    },
    actors: [
      { actorSlotId: 'slot_guide', npcId: 'npc_guide_fenna', nameZh: '引路人芬娜', roleTag: 'bog_guide', essential: true, livelihoodZh: '持探泥长竿领商队穿过芦苇泥泽。' },
    ],
    causes: [
      { causeId: 'cause_spring_peat_thaw', layer: 'terrain_climate', summaryZh: '冻土消融令旧松木栈桩陷入软泥半尺。' },
      { causeId: 'cause_lurking_fen_stalkers', layer: 'ecology_industry', summaryZh: '浅水漫栈引来泽兽伏击运粮挑夫。' },
    ],
    clues: [
      { clueId: 'clue_submerged_plank_markers', sourceKind: 'field_physical_evidence', labelZh: '没入黑水的栈道标竿', observationZh: '绑着红布条的指路竹竿斜沉水面，栈板下冒出沼气水泡。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_delayed_medicinal_peat_carts', sourceKind: 'market_ledger', labelZh: '南关药草车误期单', observationZh: '驿站货运单显示经寒雾泽北上的三车蔓越莓与草药迟迟未到。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_claw_scored_alder_pilings', sourceKind: 'ecology_footprint', labelZh: '抓痕累累的赤杨木桩', observationZh: '浅滩木桩水线处刻着利爪刮擦的深槽。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_drive_charred_larch_pilings',
        approach: 'infrastructure_craft',
        labelZh: '打入炭化落叶松新桩',
        summaryZh: '将表层炭化防腐的落叶松长桩打入硬砾层，抬升木栈道高出春汛水面。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_fen_boardwalk_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_elevated_fen_boardwalk', summaryZh: '寒雾泽架起高架防腐木栈桥。', payload: { structureId: 'elevated_larch_causeway' } },
          { mutationId: 'mut_fen_trade_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'post_ironthorn_southgate', summaryZh: '南北药草与皮毛货运畅通无阻。', payload: { fenRouteSpeedBonus: 0.2 } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_afx_t2_shallow_stride', category: 'rare_affix', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_clear_fen_ambush_predator',
        approach: 'tactical_hunt',
        labelZh: '浅滩设饵肃清伏击泽兽',
        summaryZh: '借芦苇掩护诱出并讨伐潜伏栈桥下的领头掠食兽，锻制长柄苇刃戟。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_fen_beast_defeated', operationKind: 'boss.defeated', targetEntityId: 'boss_mistfen_lurker', summaryZh: '寒雾泽浅水伏击兽被讨平。', payload: { bossId: 'boss_mistfen_lurker', cleared: true } },
          { mutationId: 'mut_fen_safe_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_mistfen_safe', summaryZh: '挑夫恢复白日结伴通行。', payload: { flagKey: 'mistfen_predator_cleared', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_wpn_t2_marsh_reed_glaive', category: 'weapon', grantScope: 'world_unique', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_open_flatbottom_punt_ferry',
        approach: 'commerce_patronage',
        labelZh: '改辟平底撑篙苇舟渡线',
        summaryZh: '顺沼泽明水带开辟平底木舟摆渡线，既避开沉陷泥段又兼采泽中红果。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_guide_ferry_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_guide_fenna', summaryZh: '芬娜每日撑平底苇舟护送客商渡泽。', payload: { puntFerryActive: true } },
          { mutationId: 'mut_cranberry_harvest', operationKind: 'crop.harvested', targetEntityId: 'crop_bog_cranberry', summaryZh: '水路顺带采收野生沼泽红果供应边塞。', payload: { bogBerrySupply: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t1_ferryman_oilskin_boots', category: 'armor_relic', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t3_mistfen_causeway',
    fallbackPolicies: [
      {
        fallbackId: 'fb_fen_sounding_pole_cache',
        whenActorSlotUnavailable: 'slot_guide',
        replacementLeadZh: '引路人出泽时，渡头木箱留有刻满水深尺度的探泥竿与栈桩修缮草图。',
        preservesSolutionIds: ['sol_drive_charred_larch_pilings', 'sol_clear_fen_ambush_predator'],
      },
    ],
  },

  // T3 Life #4 (Ironthorn): 地热暖泉药浴池争端
  {
    templateId: 'tpl_t3_warmhearth_spring_diversion',
    familyId: 'fam_warmhearth_thermal_baths',
    rarityTier: 3,
    branchAxis: 'life',
    polityAffinity: ['polity_ironthorn'],
    dilemmaArchetype: 'geothermal_water_cooling',
    primaryNpcRole: 'bathhouse_healer',
    resolutionStructure: 'pipe_insulation_greenhouse_mineral_cure',
    nameKey: 'encounter.t3.warmhearth_spring_diversion.name',
    nameZh: '暖泉营的失温汤池',
    summaryZh: '寒潮冻结外露木笕，营地伤兵药浴池水温骤降，而马厩亦需热水防冻饮马。',
    requirements: {
      biomeTags: ['geothermal_valley', 'snow_pass'],
      terrainTags: ['hot_spring_terrace', 'timber_palisade'],
      ecologyTags: ['thermal_moss', 'winter_herb'],
      npcRoleTags: ['bathhouse_healer', 'stable_master'],
      settlementNeeds: ['frostbite_care', 'mount_wintering'],
    },
    actors: [
      { actorSlotId: 'slot_healer', npcId: 'npc_healer_sigrid', nameZh: '医师希格莉', roleTag: 'bathhouse_healer', essential: true, livelihoodZh: '以地热硫泉配草药救治冻伤斥候。' },
    ],
    causes: [
      { causeId: 'cause_arctic_snap', layer: 'terrain_climate', summaryZh: '极寒风雪令露天引水竹木槽散热结冰。' },
      { causeId: 'cause_clinic_vs_stables', layer: 'household_friction', summaryZh: '药浴池与战马暖厩争引仅剩的一股高热泉眼。' },
    ],
    clues: [
      { clueId: 'clue_icicle_hung_aqueduct', sourceKind: 'field_physical_evidence', labelZh: '挂满冰凌的引泉木槽', observationZh: '架空木水槽接缝处垂下尺余冰柱，末端水温已仅微温。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_frostbite_salve_spike', sourceKind: 'market_price_anomaly', labelZh: '冻伤药膏紧缺告示', observationZh: '军需处急征烈酒与姜油填补药浴停开后的防寒缺口。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_steaming_lower_fissure', sourceKind: 'ecology_footprint', labelZh: '岩壁下层冒汽裂隙', observationZh: '马厩后坡积雪融出一条长满翠绿热泉苔的蒸汽石缝。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_wrap_slate_insulated_conduit',
        approach: 'infrastructure_craft',
        labelZh: '砌筑夹毡石板暗渠',
        summaryZh: '以毛毡裹陶管埋入石板暗渠，泉水零损耗先浴伤员再以余温暖厩。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_thermal_conduit_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_insulated_spring_duct', summaryZh: '暖泉营建成双级余热循环暗渠。', payload: { structureId: 'insulated_thermal_conduit' } },
          { mutationId: 'mut_springs_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_warmhearth_springs', summaryZh: '药浴池与暖厩双双满负荷运转。', payload: { prosperityState: 'flourishing' } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t1_river_channel_masonry', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_build_thermal_herb_greenhouse',
        approach: 'horticulture_craft',
        labelZh: '借蒸汽裂隙建冬草暖房',
        summaryZh: '在马厩后坡蒸汽缝上搭玻璃木棚，寒冬亦能鲜采祛寒药草入汤。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_winter_herb_harvest', operationKind: 'crop.harvested', targetEntityId: 'crop_thermal_gingerleaf', summaryZh: '地热暖房四季产出鲜嫩暖姜叶。', payload: { winterHerbsActive: true } },
          { mutationId: 'mut_clinic_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'clinic_warmhearth_apoth', summaryZh: '医馆长期平价供应抗寒汤剂。', payload: { frostResistTonicAvailable: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_lif_t2_drought_heirloom_seedling', category: 'life_masterwork', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_blend_mineral_salt_rub',
        approach: 'artisan_mastery',
        labelZh: '提炼泉华温脉浴盐',
        summaryZh: '刮取泉口硫磺晶华配松脂制成干搓温脉盐，令巡逻队野外亦能御寒。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_healer_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_healer_sigrid', summaryZh: '医师定期为出关斥候分发温脉盐包。', payload: { distributesThermalSalt: true } },
          { mutationId: 'mut_salt_rub_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_warmhearth_salt', summaryZh: '暖泉浴盐配方列为边塞常备。', payload: { flagKey: 'warmhearth_mineral_rub_crafted', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t3_ember_surface_signet', category: 'armor_relic', grantScope: 'world_unique', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t3_warmhearth_springs',
    fallbackPolicies: [
      {
        fallbackId: 'fb_clinic_ apprentice_ledger',
        whenActorSlotUnavailable: 'slot_healer',
        replacementLeadZh: '医师出诊时，药庐学徒与泉眼测温木牌可照常指引改造暗渠或搭建蒸汽暖房。',
        preservesSolutionIds: ['sol_wrap_slate_insulated_conduit', 'sol_build_thermal_herb_greenhouse'],
      },
    ],
  },

  // T3 Adventure #4 (Morningstar): 苇渡沉船封航案
  {
    templateId: 'tpl_t3_reedferry_sunken_barge',
    familyId: 'fam_reedferry_barge_channel',
    rarityTier: 3,
    branchAxis: 'adventure',
    polityAffinity: ['polity_morningstar'],
    dilemmaArchetype: 'river_chokepoint_wreck',
    primaryNpcRole: 'river_ferry_master',
    resolutionStructure: 'winch_salvage_pontoon_eel_reef',
    nameKey: 'encounter.t3.reedferry_sunken_barge.name',
    nameZh: '苇渡口的沉驳阻航',
    summaryZh: '满载石料的平底驳船在古津窄弯触桩半沉，运粮船队受阻，沉舱内却聚起珍稀河鳗群。',
    requirements: {
      biomeTags: ['wetland', 'river_valley'],
      terrainTags: ['marsh_ford', 'wooden_pier'],
      ecologyTags: ['reed_heron', 'river_eel'],
      npcRoleTags: ['river_ferry_master', 'barge_skipper'],
      settlementNeeds: ['river_shipping', 'fishery_yield'],
    },
    actors: [
      { actorSlotId: 'slot_ferryman', npcId: 'npc_ferry_old_tomas', nameZh: '渡头老托马斯', roleTag: 'river_ferry_master', essential: true, livelihoodZh: '掌管苇渡绳索横水渡船。' },
    ],
    causes: [
      { causeId: 'cause_night_fog_snag', layer: 'terrain_climate', summaryZh: '夜雾迷航令运石重驳撞上水下旧桥桩。' },
      { causeId: 'cause_shipping_vs_salvage', layer: 'household_friction', summaryZh: '炸毁沉船最快通航却会震散鱼群并赔光船主家底。' },
    ],
    clues: [
      { clueId: 'clue_queued_grain_boats', sourceKind: 'field_physical_evidence', labelZh: '河湾排队的运粮船', observationZh: '渡口上下游停着五六艘降帆等待的粮船，河心露出半截斜桅。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_stone_freight_claim_notice', sourceKind: 'market_ledger', labelZh: '石料商悬赏打捞榜', observationZh: '码头木柱贴着求借绞盘与潜水好手卸石起船的告示。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_herons_diving_wreck_hold', sourceKind: 'ecology_anomaly', labelZh: '苍鹭群聚沉舱觅食', observationZh: '十几只灰苍鹭站在半露船舷上频频啄食舱内游出的银鳗。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_counterweight_float_and_refit',
        approach: 'engineering_survey',
        labelZh: '空桶浮力起驳保船',
        summaryZh: '绑扎二十只空酒桶趁涨水浮起沉驳并回收条石，船主与粮队皆免损失。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_ferry_channel_cleared', operationKind: 'merchant.stock.changed', targetEntityId: 'dock_reedferry_exchange', summaryZh: '水路重开，沿河谷物与石料运费下调。', payload: { riverFreightNormal: true } },
          { mutationId: 'mut_ferry_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_reedferry_refloated', summaryZh: '空桶起驳巧技传为水路美谈。', payload: { flagKey: 'reedferry_barge_refloated', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t1_ferryman_oilskin_boots', category: 'armor_relic', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_dredge_bypass_and_keep_eel_reef',
        approach: 'ecological_sanctuary',
        labelZh: '拓宽东汊留舱作鱼礁',
        summaryZh: '疏浚东岸旧河汊供大船通行，保留半沉木舱化作天然河鳗繁育鱼巢。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_reedferry_eel_fishery', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_reedferry_crossing', summaryZh: '渡口新增富饶河鳗渔场与熏鳗食肆。', payload: { prosperityState: 'flourishing', eelFisheryActive: true } },
          { mutationId: 'mut_ferry_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_ferry_old_tomas', summaryZh: '老托马斯兼管东汊航标与鱼礁禁捕期。', payload: { managesEelReef: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t1_harbor_seasoned_captain', category: 'title', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_drive_off_snapping_mire_turtle',
        approach: 'tactical_hunt',
        labelZh: '驱离盘踞船底的巨泥龟',
        summaryZh: '潜入浅滩击退咬住锚索筑窝的凶猛泥甲巨龟，打通主航道。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_mire_turtle_defeated', operationKind: 'boss.defeated', targetEntityId: 'boss_reedferry_snapping_turtle', summaryZh: '阻塞主航道的巨泥龟被驱离。', payload: { bossId: 'boss_reedferry_snapping_turtle', cleared: true } },
          { mutationId: 'mut_barge_salvaged', operationKind: 'quest.branch.resolved', targetEntityId: 'quest_reedferry_channel', summaryZh: '沉石打捞上岸加固渡口驳岸。', payload: { pierReinforced: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_wpn_t2_marsh_reed_glaive', category: 'weapon', grantScope: 'world_unique', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t3_reedferry_barge',
    fallbackPolicies: [
      {
        fallbackId: 'fb_ferry_capstan_manifest',
        whenActorSlotUnavailable: 'slot_ferryman',
        replacementLeadZh: '渡头不在时，岸边绞盘亭内的水深图与空桶栈单可直接用于组织起驳或开挖东汊。',
        preservesSolutionIds: ['sol_counterweight_float_and_refit', 'sol_dredge_bypass_and_keep_eel_reef'],
      },
    ],
  },

  // T3 Life #5 (Morningstar): 古藤庄霜夜护窖
  {
    templateId: 'tpl_t3_oldvine_cellar_frost',
    familyId: 'fam_oldvine_autumn_press',
    rarityTier: 3,
    branchAxis: 'life',
    polityAffinity: ['polity_morningstar'],
    dilemmaArchetype: 'early_frost_harvest_race',
    primaryNpcRole: 'vintner_master',
    resolutionStructure: 'smoke_pots_late_icewine_cooper_alliance',
    nameKey: 'encounter.t3.oldvine_cellar_frost.name',
    nameZh: '古藤庄的早霜抢收',
    summaryZh: '秋雨初霁骤降严霜预警，百年老藤葡萄尚未足糖，提前抢摘或冒险留树各藏得失。',
    requirements: {
      biomeTags: ['orchard_hills', 'farmland'],
      terrainTags: ['sunny_slope', 'cellar_terrace'],
      ecologyTags: ['vineyard_yeast', 'songbird_grove'],
      npcRoleTags: ['vintner_master', 'cooper'],
      settlementNeeds: ['vintage_quality', 'seasonal_labor'],
    },
    actors: [
      { actorSlotId: 'slot_vintner', npcId: 'npc_vintner_claire', nameZh: '庄主克莱尔', roleTag: 'vintner_master', essential: true, livelihoodZh: '经营南坡三代古藤酒窖。' },
    ],
    causes: [
      { causeId: 'cause_clear_sky_radiation_frost', layer: 'terrain_climate', summaryZh: '北风扫空云层导致夜间坡谷辐射急冻。' },
      { causeId: 'cause_sour_harvest_vs_freeze_loss', layer: 'household_friction', summaryZh: '青果急摘酿酒酸涩难卖，留藤又恐一夜冻烂绝收。' },
    ],
    clues: [
      { clueId: 'clue_vineyard_straw_piles', sourceKind: 'field_physical_evidence', labelZh: '垄间急堆的湿麦秸', observationZh: '葡萄架每隔十步堆起未点着的湿草捆与陶火盆。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_cooper_oak_cask_cancellation', sourceKind: 'market_ledger', labelZh: '桶匠铺橡木桶退单', observationZh: '镇上箍桶匠叹息古藤庄临时缩减了一半新酒桶订单。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_starlings_flocking_low_vines', sourceKind: 'ecology_anomaly', labelZh: '椋鸟低飞啄食甜果', observationZh: '向阳矮坡的老藤果粒已泛紫起霜，引得鸟群争啄。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_tend_night_smoke_pots',
        approach: 'horticulture_craft',
        labelZh: '彻夜熏烟护藤保收',
        summaryZh: '按风向布设温烟草盆笼罩坡谷阻隔霜冻，助老藤平安度过寒夜足糖采收。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_vintage_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'cellar_oldvine_estate', summaryZh: '秋酿红酒满额入窖，供应各大酒馆。', payload: { fullAutumnVintage: true } },
          { mutationId: 'mut_vine_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_oldvine_saved', summaryZh: '熏烟防霜法写入农事历。', payload: { flagKey: 'oldvine_frost_warded', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t3_hundred_feast_chef', category: 'title', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_press_frost_kissed_nectar',
        approach: 'artisan_mastery',
        labelZh: '趁霜破晓压榨冰甜酿',
        summaryZh: '精选破晓挂霜结冰的老藤果粒带冰压榨，意外创出澄澈甘冽的琥珀冰酒。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_winery_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_oldvine_winery', summaryZh: '琥珀冰酒名动自由港，酒庄晋入兴盛。', payload: { prosperityState: 'prosperous' } },
          { mutationId: 'mut_vintner_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_vintner_claire', summaryZh: '庄主开辟专门的晚霜留树冰酿坡段。', payload: { icewineSlopeDedicated: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_graft_hardy_root_shelterbelt',
        approach: 'ecological_sanctuary',
        labelZh: '北岭补植防风灌木带',
        summaryZh: '在坡顶风口栽种常青防风荆篱阻挡冷空气倒灌，兼作益鸟栖息林带。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_windbreak_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_oldvine_shelterbelt', summaryZh: '北坡筑起浓密常青防风林篱。', payload: { structureId: 'evergreen_vineyard_windbreak' } },
          { mutationId: 'mut_shelter_resolved', operationKind: 'quest.branch.resolved', targetEntityId: 'quest_oldvine_shelter', summaryZh: '坡谷微气候回升两度，鸟虫相衡。', payload: { microclimateStabilized: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t3_orchard_dual_grafting', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t3_oldvine_frost',
    fallbackPolicies: [
      {
        fallbackId: 'fb_cellar_hydrometer_slate',
        whenActorSlotUnavailable: 'slot_vintner',
        replacementLeadZh: '庄主巡园未归时，压榨房黑板记有测糖读数与火盆布点图，可由窖工配合执行防霜或冰榨。',
        preservesSolutionIds: ['sol_tend_night_smoke_pots', 'sol_press_frost_kissed_nectar'],
      },
    ],
  },

  // T3 Adventure #5 (Copperanvil): 苍风驿断轨矿车
  {
    templateId: 'tpl_t3_redcopper_trestle_derail',
    familyId: 'fam_redcopper_ore_trestle',
    rarityTier: 3,
    branchAxis: 'adventure',
    polityAffinity: ['polity_copperanvil'],
    dilemmaArchetype: 'mountain_trestle_sabotage_or_wear',
    primaryNpcRole: 'trestle_foreman',
    resolutionStructure: 'brace_trestle_clear_burrower_aerial_ropeway',
    nameKey: 'encounter.t3.redcopper_trestle_derail.name',
    nameZh: '赤铜矿的悬栈惊魂',
    summaryZh: '跨谷运矿木栈桥第三根立柱悬空倾斜，重矿车停摆，谷底岩缝隐有噬石甲兽刨土声。',
    requirements: {
      biomeTags: ['highland_crag', 'quarry_slope'],
      terrainTags: ['ore_terrace', 'rail_trestle'],
      ecologyTags: ['cave_bat', 'mineral_seep'],
      npcRoleTags: ['trestle_foreman', 'miner'],
      settlementNeeds: ['ore_transport', 'bridge_stability'],
    },
    actors: [
      { actorSlotId: 'slot_foreman', npcId: 'npc_foreman_durgan', nameZh: '工头杜尔甘', roleTag: 'trestle_foreman', essential: true, livelihoodZh: '督管山麓至冶炼炉的矿车轨道。' },
    ],
    causes: [
      { causeId: 'cause_mineral_seep_erosion', layer: 'terrain_climate', summaryZh: '酸性矿水渗蚀柱础页岩。' },
      { causeId: 'cause_burrower_nesting', layer: 'ecology_industry', summaryZh: '嗜食铜锈盐土的掘岩兽掏松了桥墩砾石。' },
    ],
    clues: [
      { clueId: 'clue_tilted_rail_span', sourceKind: 'field_physical_evidence', labelZh: '悬空微晃的栈桥木墩', observationZh: '跨涧铁轨中段下沉寸许，桥墩底部碎石不断滑落。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_smelter_ore_shortage', sourceKind: 'market_price_anomaly', labelZh: '冶炼坊粗铜停炉牌', observationZh: '山脚锻坊因矿石断运暂缓接单，铜锭价格看涨。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_copper_salt_burrow_mounds', sourceKind: 'ecology_footprint', labelZh: '泛绿铜盐新刨土堆', observationZh: '谷底渗水处堆着一圈混有碎爪壳的青绿新土。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_install_iron_arch_truss',
        approach: 'engineering_survey',
        labelZh: '架设跨涧生铁斜撑拱',
        summaryZh: '绕开松软谷底直接锚入两侧花岗岩壁架起斜撑铁拱，永久承托重载矿车。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_iron_truss_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_redcopper_iron_truss', summaryZh: '跨谷矿栈升级为生铁拱架桥。', payload: { structureId: 'iron_arch_ore_trestle' } },
          { mutationId: 'mut_copper_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'forge_redcopper_smelter', summaryZh: '矿车恢复通行，精炼铜材供应充足。', payload: { oreSupplyRestored: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t2_ridge_crab_carapace_buckler', category: 'armor_relic', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_hunt_gorge_rock_burrower',
        approach: 'tactical_hunt',
        labelZh: '下谷清剿噬石巨甲兽',
        summaryZh: '下至涧底讨伐掏空柱础的成年掘岩兽，夯实桥墩石基。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_burrower_defeated', operationKind: 'boss.defeated', targetEntityId: 'boss_gorge_ore_burrower', summaryZh: '涧底掘岩兽被肃清，桥基稳固。', payload: { bossId: 'boss_gorge_ore_burrower', cleared: true } },
          { mutationId: 'mut_trestle_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_trestle_cleared', summaryZh: '运矿栈道重归安全。', payload: { flagKey: 'redcopper_trestle_secured', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_wpn_t3_saltflat_glassray_spear', category: 'weapon', grantScope: 'world_unique', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_rig_overhead_pulley_cableway',
        approach: 'infrastructure_craft',
        labelZh: '改建悬索滑轮吊斗线',
        summaryZh: '改用凌空钢索吊斗直传矿筐入炉，既免谷底水患又省一半推车人力。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_mine_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_redcopper_mine', summaryZh: '悬索运矿效率倍增，矿镇欣欣向荣。', payload: { prosperityState: 'flourishing' } },
          { mutationId: 'mut_foreman_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_foreman_durgan', summaryZh: '工头转驻索道绞盘房调度吊斗。', payload: { cablewayActive: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_afx_t3_companion_ward_echo', category: 'rare_affix', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t3_redcopper_trestle',
    fallbackPolicies: [
      {
        fallbackId: 'fb_trestle_winch_house_blueprint',
        whenActorSlotUnavailable: 'slot_foreman',
        replacementLeadZh: '工头下井时，桥头绞盘房内的跨度结构图可供玩家直接加固铁拱或清剿谷底岩兽。',
        preservesSolutionIds: ['sol_install_iron_arch_truss', 'sol_hunt_gorge_rock_burrower'],
      },
    ],
  },

  // T3 Adventure #6 (Ironthorn): 寒松岭失踪信鸽哨
  {
    templateId: 'tpl_t3_pinewind_falcon_roost',
    familyId: 'fam_pinewind_messenger_roost',
    rarityTier: 3,
    branchAxis: 'adventure',
    polityAffinity: ['polity_ironthorn'],
    dilemmaArchetype: 'broken_courier_bird_corridor',
    primaryNpcRole: 'falconer_scout',
    resolutionStructure: 'tame_raptor_beacon_relay_clear_poacher',
    nameKey: 'encounter.t3.pinewind_falcon_roost.name',
    nameZh: '寒松岭的断羽信路',
    summaryZh: '往来南北关隘的军驿信鸽接连在寒松岭失踪，边防急报被迫改派骑兵冒雪绕行。',
    requirements: {
      biomeTags: ['boreal_forest', 'alpine_ridge'],
      terrainTags: ['pine_ravine', 'hunter_trail'],
      ecologyTags: ['timber_wolf', 'resin_pine'],
      npcRoleTags: ['falconer_scout', 'courier_rider'],
      settlementNeeds: ['message_relay', 'border_communication'],
    },
    actors: [
      { actorSlotId: 'slot_falconer', npcId: 'npc_falconer_soren', nameZh: '驯禽官索伦', roleTag: 'falconer_scout', essential: true, livelihoodZh: '在岭顶哨塔驯养传书灰鸽与巡山隼。' },
    ],
    causes: [
      { causeId: 'cause_windshear_and_stray_hawk', layer: 'ecology_industry', summaryZh: '北岭风切变迫使信鸽低飞穿过松谷，恰逢一只带旧脚环的流散猎隼在此育雏拦食。' },
    ],
    clues: [
      { clueId: 'clue_brass_message_tubes_under_pine', sourceKind: 'field_physical_evidence', labelZh: '松根散落的铜信管', observationZh: '巨松树冠下的积雪里落着三枚空铜信管，封蜡完好未拆。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_exhausted_dispatch_horses', sourceKind: 'tavern_rumor', labelZh: '南关驿累乏的传令马', observationZh: '驿卒感叹近来空中信路断绝，快马一日跑废两匹蹄铁。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_tagged_peregrine_eyrie', sourceKind: 'ecology_footprint', labelZh: '戴银环的崖顶游隼巢', observationZh: '望远镜可见悬崖古松顶筑巢的雌隼脚踝套着褪色旧边军银环。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_retrain_ringed_falcon_line',
        approach: 'companion_care',
        labelZh: '投喂认环重训边军隼裔',
        summaryZh: '以鲜肉安抚育雏雌隼并重续旧哨笛口令，令猛禽护航信鸽免受野鸦侵扰。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_falcon_relay_restored', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_falconer_soren', summaryZh: '寒松岭恢复全天候隼护飞鸽传书线。', payload: { courierFalconEscort: true } },
          { mutationId: 'mut_falcon_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_pinewind_falcon', summaryZh: '旧边军猎隼血脉重归哨塔。', payload: { flagKey: 'pinewind_falcon_escort_active', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_afx_t3_companion_ward_echo', category: 'rare_affix', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_erect_mirror_semaphore_towers',
        approach: 'infrastructure_craft',
        labelZh: '架设山脊铜镜旗语台',
        summaryZh: '在两处迎风山嘴增设日光铜镜与夜火灯语转接台，恶劣风雪亦能瞬传军情。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_semaphore_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_pinewind_semaphore', summaryZh: '山脊竖起双联铜镜灯语哨台。', payload: { structureId: 'ridge_mirror_semaphore' } },
          { mutationId: 'mut_post_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_southgate_post', summaryZh: '关隘调度迅捷，商旅盘查时间减半。', payload: { prosperityState: 'flourishing' } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t4_deepwell_pathfinder', category: 'title', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_arrest_ridge_message_interceptors',
        approach: 'tactical_hunt',
        labelZh: '清剿张网截信的走私哨',
        summaryZh: '循山坳细麻网线揪出偷截商情信鸽的走私暗哨并缴获赃物。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_smuggler_cleared', operationKind: 'boss.defeated', targetEntityId: 'boss_ridge_net_poacher', summaryZh: '松谷截信暗哨被拔除。', payload: { bossId: 'boss_ridge_net_poacher', cleared: true } },
          { mutationId: 'mut_courier_resolved', operationKind: 'quest.branch.resolved', targetEntityId: 'quest_pinewind_couriers', summaryZh: '追回积压商队密函发还原主。', payload: { lettersRecovered: 9 } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_wpn_t0_militia_billhook', category: 'weapon', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t3_pinewind_roost',
    fallbackPolicies: [
      {
        fallbackId: 'fb_roost_whistle_and_log',
        whenActorSlotUnavailable: 'slot_falconer',
        replacementLeadZh: '驯禽官巡岭未归时，鸽舍铜哨与飞羽登记簿可指引玩家前往松顶崖巢或清理谷中暗网。',
        preservesSolutionIds: ['sol_retrain_ringed_falcon_line', 'sol_erect_mirror_semaphore_towers', 'sol_arrest_ridge_message_interceptors'],
      },
    ],
  },

  // T3 Life #6 (Emeraldbough): 星露茶坡春焙断炭
  {
    templateId: 'tpl_t3_stardew_tea_roast',
    familyId: 'fam_stardew_spring_tea_kiln',
    rarityTier: 3,
    branchAxis: 'life',
    polityAffinity: ['polity_emeraldbough'],
    dilemmaArchetype: 'smokeless_charcoal_shortage_at_harvest',
    primaryNpcRole: 'tea_roaster',
    resolutionStructure: 'bamboo_charcoal_sun_wither_caravan_blend',
    nameKey: 'encounter.t3.stardew_tea_roast.name',
    nameZh: '星露坡的春茶急焙',
    summaryZh: '明前鲜叶满篓待杀青，预订的白桦无烟炭却因塌方受阻，用杂柴生火会熏坏整季茶香。',
    requirements: {
      biomeTags: ['mist_hills', 'orchard_hills'],
      terrainTags: ['terraced_fields', 'spring_gully'],
      ecologyTags: ['tea_camellia', 'mountain_newt'],
      npcRoleTags: ['tea_roaster', 'charcoal_burner'],
      settlementNeeds: ['tea_processing', 'clean_fuel'],
    },
    actors: [
      { actorSlotId: 'slot_tea_master', npcId: 'npc_tea_yun', nameZh: '茶师青筠', roleTag: 'tea_roaster', essential: true, livelihoodZh: '主持星露梯田头道春茶手工杀青。' },
    ],
    causes: [
      { causeId: 'cause_rain_landslide_charcoal_delay', layer: 'terrain_climate', summaryZh: '夜雨滑坡阻断了东山炭窑驴队。' },
      { causeId: 'cause_fresh_leaf_oxidation_clock', layer: 'household_friction', summaryZh: '雨前嫩芽摊放逾六个时辰即红梗失香。' },
    ],
    clues: [
      { clueId: 'clue_full_bamboo_wither_trays', sourceKind: 'field_physical_evidence', labelZh: '摊满竹匾的待焙鲜叶', observationZh: '茶寮廊下层层竹匾铺满翠芽，铁锅灶膛却冷着未添炭。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_teahouse_spring_lot_postponed', sourceKind: 'market_price_anomaly', labelZh: '茶庄新茶开秤推迟', observationZh: '城里茶商焦急等候头锅星露芽，新茶定金一路看涨。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
      { clueId: 'clue_dry_aged_fruitwood_pile', sourceKind: 'field_artifact', labelZh: '果园修剪的陈年干梨木', observationZh: '邻坡果林堆着两垛去年阴干的无脂老梨树枝。', leadsToStage: 'investigation', bypassesDialogueOrder: true },
    ],
    solutions: [
      {
        solutionId: 'sol_roast_with_aged_pearwood_embers',
        approach: 'artisan_mastery',
        labelZh: '选老梨木暗火果香焙茶',
        summaryZh: '去皮烧透陈年梨木取净红暗炭杀青，焙出带有淡雅梨花冷香的新品春茶。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_pear_blossom_tea_stock', operationKind: 'merchant.stock.changed', targetEntityId: 'teahouse_stardew_pavilion', summaryZh: '茶寮推出梨香星露春茶成为抢手名品。', payload: { specialtyTeaId: 'pearwood_roast_stardew' } },
          { mutationId: 'mut_tea_flag', operationKind: 'world.flag.set', targetEntityId: 'flag_stardew_pear_roast', summaryZh: '果木暗炭焙茶法载入茶谱。', payload: { flagKey: 'stardew_pearwood_tea_invented', value: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_convert_to_sun_dried_white_tea',
        approach: 'horticulture_craft',
        labelZh: '借晴风改制不炒白茶',
        summaryZh: '顺山风薄摊日光萎凋改制自然甜润的银毫白茶，无需炭火反成耐藏珍品。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_white_tea_prosperity', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_stardew_teaslope', summaryZh: '陈年白茶耐远洋储运，商队争相包销。', payload: { prosperityState: 'flourishing' } },
          { mutationId: 'mut_tea_schedule', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_tea_yun', summaryZh: '茶寮增设晴日晒青竹台。', payload: { whiteTeaLineActive: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_app_t2_whitebirch_dyed_shawl', category: 'signature_appearance', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_clear_gully_slide_for_charcoal_mules',
        approach: 'infrastructure_craft',
        labelZh: '抢通山涧滑坡迎炭队',
        summaryZh: '架木排清开涧口碎石接应白桦炭驴队赶在午时前入寮开锅。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          { mutationId: 'mut_tea_trail_placed', operationKind: 'plot.object.placed', targetEntityId: 'landmark_stardew_retaining_wall', summaryZh: '炭道险段砌起护坡挡石墙。', payload: { structureId: 'tea_trail_retaining_wall' } },
          { mutationId: 'mut_tea_on_time', operationKind: 'quest.branch.resolved', targetEntityId: 'quest_stardew_charcoal', summaryZh: '传统白桦炭春茶如期满额开秤。', payload: { classicRoastSaved: true } },
        ],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t1_river_channel_masonry', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t3_stardew_tea',
    fallbackPolicies: [
      {
        fallbackId: 'fb_tea_shed_wither_hourglass',
        whenActorSlotUnavailable: 'slot_tea_master',
        replacementLeadZh: '茶师上山巡园时，焙房沙漏与摊青记录板可供副手配合改制白茶或果木焙青。',
        preservesSolutionIds: ['sol_roast_with_aged_pearwood_embers', 'sol_convert_to_sun_dried_white_tea'],
      },
    ],
  },
];

/* ============================================================================
 * 2. Rich T2 / T1 / T0 Multi-Polity Dual-Line Catalog Builders
 * ========================================================================== */

function buildCompactTemplate({
  templateId,
  familyId,
  rarityTier,
  branchAxis,
  polityId,
  dilemmaArchetype,
  primaryNpcRole,
  resolutionStructure,
  nameZh,
  summaryZh,
  biomeTags,
  clues,
  solutions,
  rewardPoolId,
}) {
  return {
    templateId,
    familyId,
    rarityTier,
    branchAxis,
    polityAffinity: [polityId],
    dilemmaArchetype,
    primaryNpcRole,
    resolutionStructure,
    nameKey: `encounter.t${rarityTier}.${templateId}.name`,
    nameZh,
    summaryZh,
    requirements: {
      biomeTags,
      terrainTags: ['regional_path'],
      ecologyTags: ['local_habitat'],
      npcRoleTags: [primaryNpcRole],
      settlementNeeds: [dilemmaArchetype],
    },
    actors: [
      {
        actorSlotId: 'slot_lead_actor',
        npcId: `npc_${templateId}_lead`,
        nameZh: '当地主事人',
        roleTag: primaryNpcRole,
        essential: rarityTier >= 2,
        livelihoodZh: summaryZh,
      },
    ],
    causes: [
      { causeId: `cause_${templateId}`, layer: 'household_friction', summaryZh },
    ],
    clues: clues.map((c, idx) => ({
      clueId: c.clueId || `clue_${templateId}_${idx + 1}`,
      sourceKind: c.sourceKind,
      labelZh: c.labelZh,
      observationZh: c.observationZh,
      leadsToStage: 'investigation',
      bypassesDialogueOrder: true,
    })),
    solutions: solutions.map((s) => ({
      solutionId: s.solutionId,
      approach: s.approach,
      labelZh: s.labelZh,
      summaryZh: s.summaryZh,
      isCombatRoute: Boolean(s.isCombatRoute),
      requiresTwistPolarity: s.requiresTwistPolarity || null,
      requiresTwistTags: s.requiresTwistTags || [],
      minCluesRequired: 1,
      worldMutations: s.worldMutations,
      rewardBindings: s.rewardBindings,
    })),
    rewardPoolId,
    fallbackPolicies: [
      {
        fallbackId: `fb_${templateId}_ledger`,
        whenActorSlotUnavailable: 'slot_lead_actor',
        replacementLeadZh: '主事人暂离时，现场遗留的账册与物证足以继续完成处置并登记地方变更。',
        preservesSolutionIds: solutions.map((s) => s.solutionId),
      },
    ],
  };
}

const T2_RARE_TEMPLATES = [
  // Morningstar (3: 2 life, 1 adventure)
  buildCompactTemplate({
    templateId: 'tpl_t2_ms_bakery_grain_weevil',
    familyId: 'fam_t2_ms_granary_vent',
    rarityTier: 2,
    branchAxis: 'life',
    polityId: 'polity_morningstar',
    dilemmaArchetype: 'granary_damp_ventilation',
    primaryNpcRole: 'granary_keeper',
    resolutionStructure: 'herb_sachet_lime_floor',
    nameZh: '金穗粮仓的潮气隐忧',
    summaryZh: '连绵春雨令镇公仓底层麦袋返潮发热，急需通风除湿以免新粮霉变。',
    biomeTags: ['farmland', 'meadow'],
    clues: [
      { sourceKind: 'field_physical_evidence', labelZh: '仓门温湿麦糠味', observationZh: '公仓木门缝散出微热潮气，檐下麻雀不啄返潮落粒。' },
      { sourceKind: 'market_price_anomaly', labelZh: '干艾草束突然售罄', observationZh: '药铺防虫苦艾与生石灰被仓吏一早买空。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_ms_granary_lime_airduct',
        approach: 'infrastructure_craft',
        labelZh: '铺设架空竹笼通风道',
        summaryZh: '以竹编风笼穿插麦垛引穿堂风散湿，保住全仓新麦。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ms_granary', operationKind: 'merchant.stock.changed', targetEntityId: 'granary_sunwheat', summaryZh: '金穗镇新麦品质完好平价入市。', payload: { grainSaved: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_t2_ms_granary_fast_roast_malt',
        approach: 'artisan_mastery',
        labelZh: '受潮麦粒抢焙焦香麦芽',
        summaryZh: '将微潮底麦及时发芽烘焙成琥珀麦芽转售酿酒坊，反亏为盈。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ms_malt', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_sunwheat_market', summaryZh: '镇酒坊新增焦香麦芽饮。', payload: { prosperityState: 'flourishing' } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_lif_t0_stone_hearth_sourdough', category: 'life_masterwork', grantScope: 'per_player', provenanceClass: 'crafted_signed' }],
      },
    ],
    rewardPoolId: 'pool_t2_ms_granary',
  }),
  buildCompactTemplate({
    templateId: 'tpl_t2_ms_belltower_stray_hound',
    familyId: 'fam_t2_ms_shepherd_hound',
    rarityTier: 2,
    branchAxis: 'adventure',
    polityId: 'polity_morningstar',
    dilemmaArchetype: 'mistaken_stock_raider',
    primaryNpcRole: 'hill_herder',
    resolutionStructure: 'track_real_culprit_adopt_hound',
    nameZh: '残钟坡的背锅牧犬',
    summaryZh: '丘陵羊圈夜失羔羊，村民误怪流浪老牧犬，草坡实则留有狡猾郊狼爪印。',
    biomeTags: ['rolling_hills', 'meadow'],
    clues: [
      { sourceKind: 'ecology_footprint', labelZh: '羊圈双叠异种爪印', observationZh: '泥地除钝甲犬印外，另有一串窄长带血狼迹通向石洞。' },
      { sourceKind: 'tavern_rumor', labelZh: '牧童替老犬求情声', observationZh: '牧童坚称缺耳老灰犬昨夜一直狂吠示警而非偷羊。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_ms_clear_hill_coyote',
        approach: 'tactical_hunt',
        labelZh: '循迹驱逐偷羊郊狼群',
        summaryZh: '追至残钟石穴击退偷羊郊狼，替老牧犬洗刷冤屈。',
        isCombatRoute: true,
        worldMutations: [{ mutationId: 'mut_t2_ms_coyote', operationKind: 'boss.defeated', targetEntityId: 'pack_belltower_coyotes', summaryZh: '丘陵偷羊狼患平息。', payload: { packCleared: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_wpn_t0_militia_billhook', category: 'weapon', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_t2_ms_heal_and_retrain_hound',
        approach: 'companion_care',
        labelZh: '包扎老犬重配铜铃护群',
        summaryZh: '治好老牧犬搏斗咬伤并配防狼钉领，令其重掌羊群夜巡。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ms_hound', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_belltower_herder', summaryZh: '老灰犬领群夜巡残钟草坡。', payload: { houndClearedAndGuarding: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t2_mill_accord_mediator', category: 'title', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t2_ms_hound',
  }),
  buildCompactTemplate({
    templateId: 'tpl_t2_ms_harbor_net_dye',
    familyId: 'fam_t2_ms_tannin_nets',
    rarityTier: 2,
    branchAxis: 'life',
    polityId: 'polity_morningstar',
    dilemmaArchetype: 'fishing_net_rot_in_warm_tide',
    primaryNpcRole: 'net_mender',
    resolutionStructure: 'bark_tannin_kelp_twine',
    nameZh: '南湾渔网的早朽之困',
    summaryZh: '暖流提前北上令麻织渔网浸海易腐，渔家急寻耐盐树皮栲胶染网固线。',
    biomeTags: ['coastal_bay', 'estuary'],
    clues: [
      { sourceKind: 'field_physical_evidence', labelZh: '晒网架频繁断股麻网', observationZh: '码头晾晒的浅白麻网一扯即断，染缸空置多日。' },
      { sourceKind: 'market_ledger', labelZh: '红树皮栲胶求购单', observationZh: '渔业行会高价征集橡树碗与松皮熬制染网汁。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_ms_boil_oak_bark_vat',
        approach: 'artisan_mastery',
        labelZh: '熬制橡皮松脂固网汤',
        summaryZh: '调配橡树皮单宁染液浸煮渔网，令麻线呈红褐色且耐盐抗腐倍增。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ms_nets', operationKind: 'merchant.stock.changed', targetEntityId: 'quay_southbay_fishery', summaryZh: '南湾红褐固线网普及，渔获稳增。', payload: { tannedNetsAdopted: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t1_ferryman_oilskin_boots', category: 'armor_relic', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_t2_ms_braid_reed_trap_pots',
        approach: 'infrastructure_craft',
        labelZh: '改编柳条沉笼捕蟹虾',
        summaryZh: '教渔民改用耐泡柳条蟹笼替代拖网，兼护幼鱼生态。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ms_pots', operationKind: 'world.flag.set', targetEntityId: 'flag_southbay_pots', summaryZh: '南湾推广护幼柳条鱼笼。', payload: { flagKey: 'southbay_wicker_traps', value: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t1_harbor_seasoned_captain', category: 'title', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t2_ms_nets',
  }),

  // Emeraldbough (3)
  buildCompactTemplate({
    templateId: 'tpl_t2_eb_lichen_dye_vat',
    familyId: 'fam_t2_eb_indigo_moss',
    rarityTier: 2,
    branchAxis: 'life',
    polityId: 'polity_emeraldbough',
    dilemmaArchetype: 'turned_dye_fermentation_vat',
    primaryNpcRole: 'forest_dyer',
    resolutionStructure: 'wood_ash_alkali_two_tone_batik',
    nameZh: '白桦染坊的翻缸蓝靛',
    summaryZh: '雷雨夜气压骤变令染坊青苔蓝靛缸酸败发灰，一批节庆披肩面临毁色。',
    biomeTags: ['temperate_forest', 'birch_woodland'],
    clues: [
      { sourceKind: 'field_physical_evidence', labelZh: '染院晾出灰白花布', observationZh: '竹竿新晾的林地披肩色泽暗淡无花，染匠频频添搅木灰。' },
      { sourceKind: 'market_price_anomaly', labelZh: '白桦草木灰急收牌', observationZh: '染坊向各家茶灶收购纯净硬木白灰调碱救缸。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_eb_revive_vat_with_birch_ash',
        approach: 'artisan_mastery',
        labelZh: '筛白桦细灰配蜜救缸',
        summaryZh: '以桦木碱水配野蜜唤醒靛菌，染出清亮胜旧的翠青色泽。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_eb_dye', operationKind: 'merchant.stock.changed', targetEntityId: 'shop_whitebirch_dyer', summaryZh: '染坊新推翠青双染披肩。', payload: { emeraldIndigoRestored: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_app_t2_whitebirch_dyed_shawl', category: 'signature_appearance', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_t2_eb_wax_resist_mist_pattern',
        approach: 'commerce_patronage',
        labelZh: '顺灰底蜡染林雾云纹',
        summaryZh: '将浅灰底布蜂蜡点染复浸青绿，化瑕疵为独树一帜的雾林云纹。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_eb_batik', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_whitebirch_outskirts', summaryZh: '雾林蜡染披肩风靡行商。', payload: { prosperityState: 'flourishing' } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_app_t2_whitebirch_dyed_shawl', category: 'signature_appearance', grantScope: 'per_player', provenanceClass: 'crafted_signed' }],
      },
    ],
    rewardPoolId: 'pool_t2_eb_dye',
  }),
  buildCompactTemplate({
    templateId: 'tpl_t2_eb_timber_bridge_stag',
    familyId: 'fam_t2_eb_antler_crossing',
    rarityTier: 2,
    branchAxis: 'adventure',
    polityId: 'polity_emeraldbough',
    dilemmaArchetype: 'rutting_stag_blocking_footbridge',
    primaryNpcRole: 'forest_warden',
    resolutionStructure: 'salt_lick_diversion_vine_railing',
    nameZh: '桦露桥的守桥白鹿',
    summaryZh: '一头换角期的巨角雄鹿霸占林荫木桥磨角护领，采菇人与邮差不敢过溪。',
    biomeTags: ['temperate_forest', 'river_valley'],
    clues: [
      { sourceKind: 'ecology_footprint', labelZh: '桥栏刮满茸皮木屑', observationZh: '杉木桥栏被鹿角顶蹭得木刺翻卷，桥头聚着绕路的采菌妇。' },
      { sourceKind: 'tavern_rumor', labelZh: '林荫邮路延误闲谈', observationZh: '林间信使笑称桥头立着一位不收买路钱却顶人的大角将军。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_eb_place_mineral_lick_grove',
        approach: 'ecological_sanctuary',
        labelZh: '上游设岩盐砖与磨角桩',
        summaryZh: '在溪湾静林立粗糙松桩并置矿盐砖，引雄鹿安心迁离木桥。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_eb_stag', operationKind: 'world.flag.set', targetEntityId: 'flag_birch_stag_glade', summaryZh: '溪湾形成林鹿观赏林间空地。', payload: { flagKey: 'birchdew_stag_salt_glade', value: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_afx_t2_shallow_stride', category: 'rare_affix', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_t2_eb_subdue_frenzied_boar_rival',
        approach: 'tactical_hunt',
        labelZh: '驱逐惊扰鹿群的荆鬃野猪',
        summaryZh: '查明雄鹿守桥实为阻挡对岸暴躁野猪护佑母幼，击退野猪解围。',
        isCombatRoute: true,
        worldMutations: [{ mutationId: 'mut_t2_eb_boar', operationKind: 'boss.defeated', targetEntityId: 'boss_thornbristle_boar', summaryZh: '对岸荆鬃野猪被驱离，鹿群归林。', payload: { boarCleared: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_wpn_t2_marsh_reed_glaive', category: 'weapon', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t2_eb_stag',
  }),
  buildCompactTemplate({
    templateId: 'tpl_t2_eb_glow_morel_poachers',
    familyId: 'fam_t2_eb_mycelium_log',
    rarityTier: 2,
    branchAxis: 'life',
    polityId: 'polity_emeraldbough',
    dilemmaArchetype: 'overharvested_forest_mushroom_beds',
    primaryNpcRole: 'mushroom_forager',
    resolutionStructure: 'inoculate_logs_seasonal_marker',
    nameZh: '镜湖林的菌床断根',
    summaryZh: '外地商贩连根翻挖腐殖土抢采荧光羊肚菌，致使湖畔老菌窝面临绝产。',
    biomeTags: ['lakeshore', 'birch_woodland'],
    clues: [
      { sourceKind: 'field_physical_evidence', labelZh: '被翻乱裸露的腐叶土', observationZh: '白桦阴坡的苔藓层被铁耙粗暴掀开，白色菌丝暴露干枯。' },
      { sourceKind: 'market_price_anomaly', labelZh: '带泥生拔野菌贱卖', observationZh: '路边生面孔小贩成筐抛售未剪泥根的幼嫩野菌。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_eb_teach_birch_log_inoculation',
        approach: 'horticulture_craft',
        labelZh: '覆苔救丝并殖倒木菌段',
        summaryZh: '回填湿苔救活野生菌丝，并以桦木段人工点种培育稳产菌圃。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_eb_morel', operationKind: 'crop.harvested', targetEntityId: 'crop_birch_log_morel', summaryZh: '湖畔建成可持续倒木野菌圃。', payload: { sustainableMorelBed: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_lif_t2_drought_heirloom_seedling', category: 'life_masterwork', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_t2_eb_set_knife_cut_guild_rule',
        approach: 'social_mediation',
        labelZh: '立剪柄留根行规换收购权',
        summaryZh: '约法仅收齐泥平剪留根熟菌，违规生拔者茶肆拒收。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_eb_rule', operationKind: 'merchant.stock.changed', targetEntityId: 'market_mirrorlake_herbs', summaryZh: '林菌品质提升且年年复生。', payload: { cleanCutStandard: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_ttl_t2_mill_accord_mediator', category: 'title', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t2_eb_morel',
  }),

  // Copperanvil (3)
  buildCompactTemplate({
    templateId: 'tpl_t2_ca_bellows_leather_crack',
    familyId: 'fam_t2_ca_forge_bellows',
    rarityTier: 2,
    branchAxis: 'life',
    polityId: 'polity_copperanvil',
    dilemmaArchetype: 'dowry_forge_bellows_leak',
    primaryNpcRole: 'mountain_blacksmith',
    resolutionStructure: 'oil_hide_patch_water_trompe',
    nameZh: '山麓铁铺的漏风皮囊',
    summaryZh: '老铁匠赶打急单时双腔牛皮风箱干裂漏气，炉温差半成升不上锻接火候。',
    biomeTags: ['quarry_slope', 'highland_crag'],
    clues: [
      { sourceKind: 'field_physical_evidence', labelZh: '锻炉嘶嘶漏风与暗红炭火', observationZh: '铁匠铺拉动风箱时发出漏气声，炉火偏暗红升不上亮黄。' },
      { sourceKind: 'market_ledger', labelZh: '熟牛皮与蜂蜡急购帖', observationZh: '皮匠铺外挂着铁匠高价求购厚熟皮的木签。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_ca_beeswax_supple_hide_patch',
        approach: 'artisan_mastery',
        labelZh: '蜂蜡羊脂揉皮双层密缝',
        summaryZh: '以温热羊脂蜂蜡软化厚皮斜贴补缝，风箱鼓风强劲如初。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ca_forge', operationKind: 'merchant.stock.changed', targetEntityId: 'smithy_redcopper_rim', summaryZh: '铁铺按期交出精锻刃具。', payload: { highHeatForgeReady: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t2_ridge_crab_carapace_buckler', category: 'armor_relic', grantScope: 'per_player', provenanceClass: 'crafted_signed' }],
      },
      {
        solutionId: 'sol_t2_ca_build_waterfall_air_trompe',
        approach: 'infrastructure_craft',
        labelZh: '引山涧落水建水力鼓风管',
        summaryZh: '借铺后落差山泉竖立木制水风筒，免拉风箱即可昼夜恒定送风。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ca_trompe', operationKind: 'plot.object.placed', targetEntityId: 'landmark_water_trompe_forge', summaryZh: '铁铺装上省力恒压水力风筒。', payload: { structureId: 'hydraulic_forge_trompe' } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t1_river_channel_masonry', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t2_ca_bellows',
  }),
  buildCompactTemplate({
    templateId: 'tpl_t2_ca_ridge_crab_caravan',
    familyId: 'fam_t2_ca_steppe_shell',
    rarityTier: 2,
    branchAxis: 'adventure',
    polityId: 'polity_copperanvil',
    dilemmaArchetype: 'salt_cart_ambushed_by_rock_crabs',
    primaryNpcRole: 'salt_caravan_guard',
    resolutionStructure: 'hunt_shell_tar_axle',
    nameZh: '苍风道的拦车岩蟹',
    summaryZh: '运盐大车轴木沾满卤水，每经乱石坡便引来嗜盐岩甲蟹围啃车轮。',
    biomeTags: ['highland_steppe', 'arid_basin'],
    clues: [
      { sourceKind: 'field_physical_evidence', labelZh: '缺辐条的卤渍木车轮', observationZh: '驿站院内卸着几只轮辐被硬钳夹断的运盐重车。' },
      { sourceKind: 'ecology_footprint', labelZh: '石缝横行的八足刮痕', observationZh: '官道碎石坡两旁留有密集的横向步足沙印。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_ca_coat_axles_with_pine_tar',
        approach: 'artisan_mastery',
        labelZh: '涂刷苦松焦油封住盐味',
        summaryZh: '以浓烈松焦油混合辣椒末涂封车轴木毂，岩蟹闻味退避三舍。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ca_tar', operationKind: 'merchant.stock.changed', targetEntityId: 'post_galesteppe_wheelwright', summaryZh: '运盐车队损耗骤降，食盐运价回稳。', payload: { tarredAxlesStandard: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_t2_ca_clear_alpha_ridge_crab',
        approach: 'tactical_hunt',
        labelZh: '清剿石坡领头巨岩蟹',
        summaryZh: '以卤水草捆诱出并击败盘踞隘口的巨型岩甲蟹，取整块背甲制盾。',
        isCombatRoute: true,
        worldMutations: [{ mutationId: 'mut_t2_ca_crab', operationKind: 'boss.defeated', targetEntityId: 'boss_galesteppe_ridge_crab', summaryZh: '乱石坡岩蟹群四散退入深谷。', payload: { crabCleared: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t2_ridge_crab_carapace_buckler', category: 'armor_relic', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t2_ca_crab',
  }),
  buildCompactTemplate({
    templateId: 'tpl_t2_ca_echo_shaft_lanterns',
    familyId: 'fam_t2_ca_safety_lamps',
    rarityTier: 2,
    branchAxis: 'adventure',
    polityId: 'polity_copperanvil',
    dilemmaArchetype: 'firedamp_mine_lamp_hazard',
    primaryNpcRole: 'lamp_smith',
    resolutionStructure: 'copper_gauze_lamp_vent_chimney',
    nameZh: '古矿巷的明火惊险',
    summaryZh: '浅层老矿巷偶有沼气渗出，普通油灯易引燃闪火，矿工亟需防爆灯罩。',
    biomeTags: ['highland_crag', 'subterranean_rim'],
    clues: [
      { sourceKind: 'field_physical_evidence', labelZh: '巷口熏黑的破油灯', observationZh: '矿洞口挂着几盏玻璃震裂的铜灯与禁止明火木牌。' },
      { sourceKind: 'tavern_rumor', labelZh: '老矿工谈蓝色火苗', observationZh: '矿工提及深巷灯焰忽拉长变蓝便是地气聚拢之兆。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_ca_weave_fine_copper_gauze_hood',
        approach: 'artisan_mastery',
        labelZh: '精编细密铜丝散热安全灯',
        summaryZh: '用细铜丝网罩隔绝内外火焰，既能测气示警又绝不引燃巷道。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ca_lamp', operationKind: 'merchant.stock.changed', targetEntityId: 'quartermaster_cinderbell', summaryZh: '矿区全面换装铜网安全测气灯。', payload: { safetyGauzeLampAdopted: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t2_ridge_crab_carapace_buckler', category: 'armor_relic', grantScope: 'per_player', provenanceClass: 'crafted_signed' }],
      },
      {
        solutionId: 'sol_t2_ca_open_updraft_vent_flue',
        approach: 'engineering_survey',
        labelZh: '凿通山背拔风排气管',
        summaryZh: '打通山脊竖向风眼利用温差自然抽走积聚沼气。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_ca_flue', operationKind: 'world.flag.set', targetEntityId: 'flag_mine_updraft', summaryZh: '老矿巷通风清朗重开采掘。', payload: { flagKey: 'cinderbell_updraft_flue_opened', value: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_skl_t1_river_channel_masonry', category: 'skill_art', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t2_ca_lamps',
  }),

  // Ironthorn (3)
  buildCompactTemplate({
    templateId: 'tpl_t2_it_saddlery_frost_oil',
    familyId: 'fam_t2_it_winter_harness',
    rarityTier: 2,
    branchAxis: 'life',
    polityId: 'polity_ironthorn',
    dilemmaArchetype: 'brittle_frozen_leather_tack',
    primaryNpcRole: 'frontier_saddler',
    resolutionStructure: 'marrow_wax_felt_pad',
    nameZh: '北关马具的冻裂肚带',
    summaryZh: '严寒令巡逻战马皮制肚带冻硬脆断，鞍匠急调防冻揉革脂膏。',
    biomeTags: ['snow_pass', 'highland_steppe'],
    clues: [
      { sourceKind: 'field_physical_evidence', labelZh: '马厩成堆冻断的僵硬皮带', observationZh: '鞍架上挂着数条折口发白如硬木的断裂马肚带。' },
      { sourceKind: 'market_ledger', labelZh: '牛骨髓油与桦焦油征购单', observationZh: '鞍匠铺贴条收购熬制防冻革油的牛羊骨髓。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_it_compound_marrow_birch_balm',
        approach: 'artisan_mastery',
        labelZh: '熬制骨髓桦油柔革膏',
        summaryZh: '配出零下亦柔韧不冻的护革油膏，边骑鞍具再无崩断之虞。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_it_tack', operationKind: 'merchant.stock.changed', targetEntityId: 'saddlery_frostgate_outpost', summaryZh: '北境驿站常备防冻护革膏与冬鞍。', payload: { frostProofTackAvailable: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t1_ferryman_oilskin_boots', category: 'armor_relic', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_t2_it_weave_wool_webbing_girth',
        approach: 'infrastructure_craft',
        labelZh: '改织多层粗毛宽编肚带',
        summaryZh: '改用耐寒吸汗的高山羊毛宽编织带替代纯硬皮肚带，轻暖且不磨马腹。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_it_wool_girth', operationKind: 'settlement.prosperity.changed', targetEntityId: 'settlement_southgate_post', summaryZh: '羊毛编织鞍带成为北境新标配。', payload: { prosperityState: 'flourishing' } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_app_t2_whitebirch_dyed_shawl', category: 'signature_appearance', grantScope: 'per_player', provenanceClass: 'crafted_signed' }],
      },
    ],
    rewardPoolId: 'pool_t2_it_tack',
  }),
  buildCompactTemplate({
    templateId: 'tpl_t2_it_wolftrack_beacon_wood',
    familyId: 'fam_t2_it_resin_firewood',
    rarityTier: 2,
    branchAxis: 'adventure',
    polityId: 'polity_ironthorn',
    dilemmaArchetype: 'wet_beacon_fuel_and_prowling_pack',
    primaryNpcRole: 'beacon_sentry',
    resolutionStructure: 'pitch_pine_bundle_wolf_deterrent',
    nameZh: '砾石原的湿柴烽火',
    summaryZh: '连日雨夹雪打湿烽火台薪柴，砾石原又有荒原狼群趁夜窥伺落单旅人。',
    biomeTags: ['highland_steppe', 'boreal_forest'],
    clues: [
      { sourceKind: 'field_physical_evidence', labelZh: '冒黑烟难燃的烽火柴垛', observationZh: '山包烽火铁篮内的桦木柴浸冰难燃，防雨棚布被狂风撕破。' },
      { sourceKind: 'ecology_footprint', labelZh: '绕哨台踩出的狼群雪圈', observationZh: '坡下碎石雪地留有一圈试探性的灰狼梅花足迹。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_it_pack_pine_resin_firecones',
        approach: 'infrastructure_craft',
        labelZh: '封制松脂油布引火筒',
        summaryZh: '收集寒松明子浸松脂裹油布封存，狂风暴雪亦能一擦即燃冲天亮焰。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_it_beacon', operationKind: 'plot.object.placed', targetEntityId: 'landmark_allweather_beacon', summaryZh: '砾石原烽火台升级为全天候防风火亭。', payload: { structureId: 'weatherproof_signal_beacon' } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_afx_t3_companion_ward_echo', category: 'rare_affix', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
      {
        solutionId: 'sol_t2_it_repel_heath_wolf_alpha',
        approach: 'tactical_hunt',
        labelZh: '夜巡击退窥哨头狼',
        summaryZh: '借火光设伏正面挫败试探哨台的荒原头狼，狼群远遁深林。',
        isCombatRoute: true,
        worldMutations: [{ mutationId: 'mut_t2_it_wolves', operationKind: 'boss.defeated', targetEntityId: 'boss_heath_grey_alpha', summaryZh: '砾石原夜行商道恢复安宁。', payload: { wolfPackDrivenOff: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_wpn_t0_militia_billhook', category: 'weapon', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t2_it_beacon',
  }),
  buildCompactTemplate({
    templateId: 'tpl_t2_it_snowpass_sled_dogs',
    familyId: 'fam_t2_it_snow_relay',
    rarityTier: 2,
    branchAxis: 'life',
    polityId: 'polity_ironthorn',
    dilemmaArchetype: 'ice_crust_cutting_sled_paws',
    primaryNpcRole: 'sled_driver',
    resolutionStructure: 'leather_booties_packed_trail',
    nameZh: '雪隘口的冰壳伤爪',
    summaryZh: '昼融夜冻在雪面结出锋利冰壳，送信雪橇犬脚掌屡被割伤停运。',
    biomeTags: ['snow_pass', 'alpine_ridge'],
    clues: [
      { sourceKind: 'ecology_footprint', labelZh: '雪道点点浅红梅花印', observationZh: '通往北隘的硬雪壳上印着渗血的雪橇犬足迹。' },
      { sourceKind: 'tavern_rumor', labelZh: '邮橇驭手缝皮碎布', observationZh: '旅馆炉边驭手正笨拙裁剪麂皮碎料想给领头犬裹脚。' },
    ],
    solutions: [
      {
        solutionId: 'sol_t2_it_stitch_waxed_buckskin_booties',
        approach: 'companion_care',
        labelZh: '缝制涂蜡软麂皮护爪靴',
        summaryZh: '设计束踝防掉的浸蜡软麂皮犬靴并涂蜂蜡护掌膏，邮橇畅行冰面。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_it_sled', operationKind: 'npc.schedule.changed', targetEntityId: 'npc_frostpass_musher', summaryZh: '北隘雪橇邮路准点往返无伤。', payload: { sledBootiesEquipped: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_rel_t1_ferryman_oilskin_boots', category: 'armor_relic', grantScope: 'per_player', provenanceClass: 'crafted_signed' }],
      },
      {
        solutionId: 'sol_t2_it_drag_weighted_log_roller',
        approach: 'infrastructure_craft',
        labelZh: '马拉重木滚碾平冰壳道',
        summaryZh: '用带齿重圆木碾碎表层脆冰压实雪道，人马雪橇皆好走。',
        isCombatRoute: false,
        worldMutations: [{ mutationId: 'mut_t2_it_roller', operationKind: 'world.flag.set', targetEntityId: 'flag_snowpass_groomed', summaryZh: '北隘建立雪后滚木压道惯例。', payload: { flagKey: 'frostpass_groomed_sled_trail', value: true } }],
        rewardBindings: [{ rewardSlotId: 'slot_primary', rewardDefinitionId: 'rew_afx_t2_shallow_stride', category: 'rare_affix', grantScope: 'per_player', provenanceClass: 'regional_notable' }],
      },
    ],
    rewardPoolId: 'pool_t2_it_sled',
  }),
];

function buildTierPoolForPolities(rarityTier, entries) {
  return entries.map((item) =>
    buildCompactTemplate({
      templateId: item.id,
      familyId: `fam_${item.id}`,
      rarityTier,
      branchAxis: item.axis,
      polityId: item.polityId,
      dilemmaArchetype: item.dilemma,
      primaryNpcRole: item.role,
      resolutionStructure: item.structure,
      nameZh: item.nameZh,
      summaryZh: item.summaryZh,
      biomeTags: item.biomes,
      clues: [
        { sourceKind: 'field_physical_evidence', labelZh: item.clue1Label, observationZh: item.clue1Obs },
        { sourceKind: 'tavern_rumor', labelZh: item.clue2Label, observationZh: item.clue2Obs },
      ],
      solutions: [
        {
          solutionId: `sol_${item.id}_craft`,
          approach: 'life_craft_or_mediation',
          labelZh: item.sol1Label,
          summaryZh: item.sol1Sum,
          isCombatRoute: false,
          worldMutations: [
            {
              mutationId: `mut_${item.id}_a`,
              operationKind: 'merchant.stock.changed',
              targetEntityId: `target_${item.id}`,
              summaryZh: item.sol1Sum,
              payload: { resolvedBy: 'craft_or_mediation', tier: rarityTier },
            },
          ],
          rewardBindings: [
            {
              rewardSlotId: 'slot_primary',
              rewardDefinitionId: item.reward1,
              category: item.cat1,
              grantScope: 'per_player',
              provenanceClass: rarityTier >= 1 ? 'crafted_signed' : 'mundane',
            },
          ],
        },
        {
          solutionId: `sol_${item.id}_alt`,
          approach: item.axis === 'adventure' ? 'tactical_patrol' : 'community_aid',
          labelZh: item.sol2Label,
          summaryZh: item.sol2Sum,
          isCombatRoute: item.axis === 'adventure',
          worldMutations: [
            {
              mutationId: `mut_${item.id}_b`,
              operationKind: 'world.flag.set',
              targetEntityId: `flag_${item.id}`,
              summaryZh: item.sol2Sum,
              payload: { flagKey: `${item.id}_resolved`, value: true },
            },
          ],
          rewardBindings: [
            {
              rewardSlotId: 'slot_primary',
              rewardDefinitionId: item.reward2,
              category: item.cat2,
              grantScope: 'per_player',
              provenanceClass: rarityTier >= 1 ? 'crafted_signed' : 'mundane',
            },
          ],
        },
      ],
      rewardPoolId: `pool_${item.id}`,
    })
  );
}

const T1_UNCOMMON_TEMPLATES = buildTierPoolForPolities(1, [
  { id: 't1_ms_culvert_silt', axis: 'life', polityId: 'polity_morningstar', dilemma: 'road_culvert_clog', role: 'road_warden', structure: 'dredge_or_grate', nameZh: '官道涵洞的积淤', summaryZh: '春雨树叶堵住路下石涵漫水湿路。', biomes: ['farmland'], clue1Label: '漫过车辙的浑水洼', clue1Obs: '石板路低处积水漫过脚踝。', clue2Label: '车夫抱怨泥水溅货', clue2Obs: '货车经过时纷纷减速绕边。', sol1Label: '清掏淤叶加装铁篦', sol1Sum: '疏通涵洞并加拦叶格栅。', reward1: 'rew_skl_t1_river_channel_masonry', cat1: 'skill_art', sol2Label: '垫高路肩碎石排水', sol2Sum: '铺设鹅卵石盲沟导水入溪。', reward2: 'rew_rel_t1_ferryman_oilskin_boots', cat2: 'armor_relic' },
  { id: 't1_ms_harbor_buoy_bell', axis: 'adventure', polityId: 'polity_morningstar', dilemma: 'fog_bell_rusted', role: 'harbor_watch', structure: 'oil_hinge_or_patrol', nameZh: '雾港失声的浪钟', summaryZh: '港外浮标铜浪钟摇臂锈卡，晨雾天渔船难辨礁位。', biomes: ['coastal_bay'], clue1Label: '大雾中沉默的浮标', clue1Obs: '浪涌拍打浮筒却无钟声传回。', clue2Label: '老水手听浪辨向闲谈', clue2Obs: '码头水手提醒近来进港需格外当心。', sol1Label: '划艇除锈涂鲸脂油', sol1Sum: '修复浮标浪钟清脆鸣响。', reward1: 'rew_ttl_t1_harbor_seasoned_captain', cat1: 'title', sol2Label: '驱散盘踞浮筒的海蛇', sol2Sum: '清理缠绕钟锤的海蛇恢复航标。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
  { id: 't1_eb_birch_sap_taps', axis: 'life', polityId: 'polity_emeraldbough', dilemma: 'unplugged_sap_spiles', role: 'sap_gatherer', structure: 'beeswax_plug_or_syrup', nameZh: '白桦林的溢汁木嘴', summaryZh: '采汁季尾声部分桦树导流木嘴未及时封堵恐伤树势。', biomes: ['birch_woodland'], clue1Label: '树干滴落的清甜桦汁', clue1Obs: '数株大白桦树皮木管仍在缓慢滴液。', clue2Label: '林农急寻蜂蜡木塞', clue2Obs: '采汁人忙于熬糖顾不上远坡林段。', sol1Label: '削桦木塞封涂蜂蜡', sol1Sum: '妥善封合采孔护佑母树愈合。', reward1: 'rew_app_t2_whitebirch_dyed_shawl', cat1: 'signature_appearance', sol2Label: '收集余汁慢熬桦糖膏', sol2Sum: '将尾季鲜汁熬成润喉桦糖分赠邻里。', reward2: 'rew_lif_t0_stone_hearth_sourdough', cat2: 'life_masterwork' },
  { id: 't1_eb_lake_otter_nets', axis: 'adventure', polityId: 'polity_emeraldbough', dilemma: 'playful_otters_opening_creels', role: 'lake_angler', structure: 'latch_knot_or_guard', nameZh: '镜湖巧爪偷鱼獭', summaryZh: '机灵水獭学会拨开竹鱼篓木栓偷食活鳟。', biomes: ['lakeshore'], clue1Label: '栈桥敞开的空鱼篓', clue1Obs: '竹篓完好无损唯独木插销被拨开。', clue2Label: '石滩整齐的鱼尾骨', clue2Obs: '湖岸扁石上留有水獭进食残迹。', sol1Label: '改制双扣旋锁竹篓', sol1Sum: '巧改机关木销守住渔获且不伤水獭。', reward1: 'rew_rel_t1_ferryman_oilskin_boots', cat1: 'armor_relic', sol2Label: '巡岸驱离偷食水兽', sol2Sum: '夜间守栈鸣锣吓退成群水獭。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
  { id: 't1_ca_charcoal_clamp_draft', axis: 'life', polityId: 'polity_copperanvil', dilemma: 'wind_cracking_earth_kiln', role: 'charcoal_burner', structure: 'clay_seal_or_windscreen', nameZh: '炭窑坡的迎风裂泥', summaryZh: '山风吹裂闷炭土窑封泥，进氧过猛恐令整窑木炭烧成白灰。', biomes: ['quarry_slope'], clue1Label: '土窑顶飘出刺眼青烟', clue1Obs: '本该冒白水汽的闷窑窜出火星蓝烟。', clue2Label: '炭工挑泥急奔脚印', clue2Obs: '溪边取黏土的小路满是急促鞋印。', sol1Label: '湿草拌泥拍实封火口', sol1Sum: '及时封堵裂口保住整窑钢炭。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '垒筑迎风碎石挡墙', sol2Sum: '在窑北砌起挡风矮墙稳住窑温。', reward2: 'rew_skl_t1_river_channel_masonry', cat2: 'skill_art' },
  { id: 't1_ca_steppe_packgoat_stray', axis: 'adventure', polityId: 'polity_copperanvil', dilemma: ' cliff_ledged_pack_goat', role: 'caravan_boy', structure: 'rope_harness_or_predator', nameZh: '岩崖受困的驮盐羊', summaryZh: '受惊驮羊跃上陡窄岩台下不来，背上还驮着两袋精盐。', biomes: ['highland_steppe'], clue1Label: '半山岩台咩叫回音', clue1Obs: '抬头可见窄石台上站着驮货山羊。', clue2Label: '路旁散落的断牵绳', clue2Obs: '驿道转弯处丢着半截磨断麻绳。', sol1Label: '垂绳编兜稳稳吊救', sol1Sum: '攀岩系好肚兜将羊与盐袋平安降下。', reward1: 'rew_rel_t1_ferryman_oilskin_boots', cat1: 'armor_relic', sol2Label: '驱赶窥伺岩台的秃鹫', sol2Sum: '射退盘旋啄食的猛禽护羊脱险。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
  { id: 't1_it_chimney_soot_fire', axis: 'life', polityId: 'polity_ironthorn', dilemma: 'resin_soot_clogging_flue', role: 'inn_keeper', structure: 'pine_brush_or_draft_cap', nameZh: '边塞旅馆的倒烟灶', summaryZh: '冬日久烧松柴令石烟囱凝满松油厚垢，暖堂浓烟倒灌。', biomes: ['snow_pass'], clue1Label: '旅馆檐口呛人黑烟', clue1Obs: '推门即见旅人掩鼻开窗散烟。', clue2Label: '屋顶梯旁绑刺柏枝', clue2Obs: '伙计正准备捆扎带刺圆柏刷烟道。', sol1Label: '坠石牵刺柏刷通烟道', sol1Sum: '清尽松油烟垢令炉火重归旺畅。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '加装旋转防风烟帽', sol2Sum: '铁皮折制顺风烟帽杜绝狂风倒灌。', reward2: 'rew_skl_t1_river_channel_masonry', cat2: 'skill_art' },
  { id: 't1_it_pine_trail_deadfall', axis: 'adventure', polityId: 'polity_ironthorn', dilemma: 'snow_toppled_pine_across_pass', role: 'border_patrol', structure: 'saw_timber_or_clear_lynx', nameZh: '猎风岭的雪压倒木', summaryZh: '积雪压折合抱寒松横挡猎径，树冠下竟藏着带崽山猫。', biomes: ['boreal_forest'], clue1Label: '横截山道的覆雪巨松', clue1Obs: '折断松干堵死窄路，车马难越。', clue2Label: '松枝间低沉护崽呼噜', clue2Obs: '浓密松针下闪过一对机警黄瞳。', sol1Label: '留树洞护窝锯开主道', sol1Sum: '分段锯开路中主干并保留侧枝兽窝。', reward1: 'rew_rel_t1_ferryman_oilskin_boots', cat1: 'armor_relic', sol2Label: '惊走野兽劈柴归营', sol2Sum: '鸣哨驱离山猫并将干松劈作军柴。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
]);

const T0_COMMON_TEMPLATES = buildTierPoolForPolities(0, [
  { id: 't0_ms_loose_cart_wheel', axis: 'life', polityId: 'polity_morningstar', dilemma: 'shrunk_wooden_wheel_felloe', role: 'grain_carter', structure: 'wedge_iron_tire', nameZh: '麦田路的松箍木轮', summaryZh: '晴燥天令运麦木轮干缩松脱铁箍。', biomes: ['farmland'], clue1Label: '路边支起的独木千斤', clue1Obs: '麦车歪停路肩，铁箍半脱。', clue2Label: '铁匠学徒借锤闲谈', clue2Obs: '车夫正找木楔紧轮。', sol1Label: '打入硬木楔浸水胀紧', sol1Sum: '巧镶枣木楔浇水令轮毂严丝合缝。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '护送慢车直抵集市', sol2Sum: '替车夫分担重袋护送进镇。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
  { id: 't0_ms_crow_raid_scarecrow', axis: 'adventure', polityId: 'polity_morningstar', dilemma: 'crows_pecking_newly_sown_barley', role: 'farm_hand', structure: 'tin_clapper_or_chase', nameZh: '春麦垄的啄种鸦群', summaryZh: '新播大麦引来成群黑鸦翻啄麦种。', biomes: ['meadow'], clue1Label: '歪倒破草帽稻草人', clue1Obs: '田心草人失了响铃，黑鸦停肩不惧。', clue2Label: '农妇敲盆驱鸟声', clue2Obs: '地头回荡急促敲铜盆声。', sol1Label: '悬挂风动铁片响铃阵', sol1Sum: '借田风撞击碎铁片长效护苗。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '巡田驱散领头老鸦', sol2Sum: '弹弓惊走鸦群护住春播麦垄。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
  { id: 't0_eb_spilled_tea_baskets', axis: 'life', polityId: 'polity_emeraldbough', dilemma: 'slippery_moss_step_spill', role: 'tea_picker', structure: 'chisel_tread_or_gather', nameZh: '青苔阶的散落茶篓', summaryZh: '露水打滑石阶令采茶女跌散一篓鲜芽。', biomes: ['mist_hills'], clue1Label: '石阶散落的嫩绿茶青', clue1Obs: '湿滑青石板上撒着未沾泥的春芽。', clue2Label: '茶坡互助吆喝声', clue2Obs: '邻垄同伴正赶来帮捡。', sol1Label: '细拣净芽并凿防滑纹', sol1Sum: '保住茶青并在滑石阶刻出横纹。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '编草绳缠阶防滑', sol2Sum: '以稻草绳绑护陡阶助挑夫稳行。', reward2: 'rew_rel_t1_ferryman_oilskin_boots', cat2: 'armor_relic' },
  { id: 't0_eb_badger_herb_patch', axis: 'adventure', polityId: 'polity_emeraldbough', dilemma: 'badger_digging_herb_roots', role: 'novice_herbalist', structure: 'thorn_hedge_or_chase', nameZh: '林间药圃的拱土獾', summaryZh: '夜行狗獾翻拱药园偷嚼甜甘草根。', biomes: ['temperate_forest'], clue1Label: '药畦新刨圆洞', clue1Obs: '甘草垄边多出碗口大湿泥洞。', clue2Label: '篱笆挂着的黑白粗毛', clue2Obs: '竹篱下角粘着几根硬獾毛。', sol1Label: '编荆棘矮篱护根', sol1Sum: '密植带刺蔷薇挡住狗獾钻洞。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '蹲守驱赶贪食狗獾', sol2Sum: '敲竹梆将狗獾赶回远林。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
  { id: 't0_ca_loose_rail_spikes', axis: 'life', polityId: 'polity_copperanvil', dilemma: 'rattling_handcart_track', role: 'track_walker', structure: 'hammer_spikes_or_shim', nameZh: '矿麓支线的松道钉', summaryZh: '推车震动令坡脚几枚铁道钉松起。', biomes: ['quarry_slope'], clue1Label: '叮当异响的轻便轨', clue1Obs: '空车推过弯道时铁轨微翘发响。', clue2Label: '巡轨工遗落的道锤袋', clue2Obs: '路旁石墩放着装满铁楔的帆布袋。', sol1Label: '补垫枕木砸实道钉', sol1Sum: '校正轨距锤紧道钉消除隐患。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '替矿徒推重车过坡', sol2Sum: '合力稳推矿车越过陡弯。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
  { id: 't0_ca_marmot_ration_sack', axis: 'adventure', polityId: 'polity_copperanvil', dilemma: 'marmots_chewing_grain_sacks', role: 'camp_cook', structure: 'hang_rack_or_chase', nameZh: '高原营的偷粮旱獭', summaryZh: '肥壮高山旱獭趁伙夫打水咬破干粮麻袋。', biomes: ['highland_steppe'], clue1Label: '洒出燕麦粒的破角麻袋', clue1Obs: '帐外粮垛下留有细密门齿印。', clue2Label: '石堆顶站哨的灰旱獭', clue2Obs: '三十步外乱石顶两只旱獭直立张望。', sol1Label: '搭悬空防鼠吊粮架', sol1Sum: '将干粮悬吊离地并套防爬陶盘。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '封堵营旁旱獭盗洞', sol2Sum: '驱离旱獭并用碎石封实帐后洞口。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
  { id: 't0_it_frozen_water_trough', axis: 'life', polityId: 'polity_ironthorn', dilemma: 'iced_over_relay_horse_trough', role: 'post_groom', structure: 'hot_stone_or_straw_wrap', nameZh: '北驿马槽的厚冰盖', summaryZh: '清晨驿站饮马木槽结出三寸硬冰，过往驼马焦躁难饮。', biomes: ['snow_pass'], clue1Label: '马蹄刨击的冰封水槽', clue1Obs: '几匹驿马围着结冰木槽喷着白气。', clue2Label: '马夫烧热鹅卵石', clue2Obs: '灶边火盆正煨着几块干净河石。', sol1Label: '投热石融冰裹草帘保温', sol1Sum: '化开冰层并给槽壁围扎厚草席。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '凿冰挑温井水补槽', sol2Sum: '破冰换入深井活水供战马畅饮。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
  { id: 't0_it_raven_shiny_buckle', axis: 'adventure', polityId: 'polity_ironthorn', dilemma: 'raven_stole_officer_dispatch_seal', role: 'gate_corporal', structure: 'shiny_swap_or_climb', nameZh: '南关哨楼的衔印渡鸦', summaryZh: '喜欢亮物的北境渡鸦叼走了哨官桌上的黄铜通关印章。', biomes: ['boreal_forest'], clue1Label: '印泥盒旁凌乱黑羽', observationZh: '值班木案留有红印泥爪印与一根黑亮飞羽。', clue1Obs: '值班木案留有红印泥爪印与一根黑亮飞羽。', clue2Label: '松梢鸦巢闪烁铜光', clue2Obs: '哨楼旁老松高枝鸦窝边露出一角黄铜纽。', sol1Label: '以锡箔亮片智换铜印', sol1Sum: '用无害亮锡球换回完好通关铜印。', reward1: 'rew_lif_t0_stone_hearth_sourdough', cat1: 'life_masterwork', sol2Label: '攀松驱鸦取回印信', sol2Sum: '敏捷攀上高枝惊走渡鸦取回公印。', reward2: 'rew_wpn_t0_militia_billhook', cat2: 'weapon' },
]);

/* ============================================================================
 * 3. Wave 8 Round B7 (W8-B7-09): 8 World-Pool-Scoped C9 T3/T4 Nonlinear Templates
 * ========================================================================== */

export const C9_WORLD_POOL_EPIC_TEMPLATES = deepFreeze([
  // 1. T4 Life (Morningstar): 倾覆金车的八音契
  {
    templateId: 'tpl_t4_gilded_coach_repeater_pledge',
    familyId: 'fam_c9_morningstar_chime_pledge',
    rarityTier: 4,
    branchAxis: 'life',
    worldPoolScoped: true,
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    polityAffinity: ['polity_morningstar'],
    dilemmaArchetype: 'sunken_convoy_horology_pledge',
    primaryNpcRole: 'royal_horologist_envoy',
    resolutionStructure: 'reassemble_chime_audit_ledger_intercept_raiders',
    nameKey: 'encounter.t4.gilded_coach_repeater_pledge.name',
    nameZh: '倾覆金车的八音契',
    summaryZh: '溪谷断桥边倾覆了一辆押送报时钟芯的鎏金马车，三重铁箱内的修桥善款与八音怀表下落成谜。',
    c9AssetAnchors: {
      clueSitePackId: 'pack_c9_rare_encounter_clue_sites',
      clueSiteIds: [
        'c9_clu_overturned_gilded_coach',
        'c9_clu_severed_bridge_satchel',
        'c9_clu_triple_locked_iron_chest',
        'c9_clu_letter_tube_old_post',
      ],
      signatureWeaponIds: ['c9_wpn_dawn_giltridge_longsword'],
      signatureRelicOrGarmentIds: ['c9_sig_relic_chime_repeater_watch', 'c9_sig_cape_goldthread_star'],
    },
    worldPoolRewardIds: [
      'rew_rel_t4_deepwell_lantern_compass',
      'rew_app_t4_double_lined_travel_cloak',
      'rew_wpn_t4_cinder_bell_halberd',
    ],
    requirements: {
      biomeTags: ['river_valley', 'farmland', 'rolling_hills'],
      terrainTags: ['stream_bank', 'paved_road', 'old_watchroad'],
      ecologyTags: ['grain_belt', 'freshwater_fish'],
      seasonTags: ['spring', 'autumn'],
      npcRoleTags: ['royal_horologist_envoy', 'bridge_mason', 'post_rider'],
      settlementNeeds: ['bridge_endowment', 'clocktower_calibration'],
    },
    actors: [
      {
        actorSlotId: 'slot_horologist_envoy',
        npcId: 'npc_horologist_julian',
        nameZh: '钟表匠尤里安',
        roleTag: 'royal_horologist_envoy',
        essential: true,
        livelihoodZh: '奉命护送八音报时母表与修桥契书前往南湾钟楼的精密匠师。',
      },
      {
        actorSlotId: 'slot_bridge_notary',
        npcId: 'npc_notary_claire',
        nameZh: '公证人克莱尔',
        roleTag: 'town_notary',
        essential: false,
        livelihoodZh: '负责核验河谷善款印鉴与行会账册的集市公证人。',
      },
    ],
    causes: [
      { causeId: 'cause_flash_flood_bridge_wash', layer: 'terrain_climate', summaryZh: '夜雨山洪冲毁旧木桥引致押运金车侧翻浅滩。' },
      { causeId: 'cause_scattered_keys_and_watchwork', layer: 'household_friction', summaryZh: '三把分管钥匙散落沿途，报时擒纵轮受潮停摆。' },
    ],
    clues: [
      {
        clueId: 'clue_c9_overturned_gilded_coach',
        clueSiteAssetId: 'c9_clu_overturned_gilded_coach',
        sourceKind: 'field_physical_evidence',
        labelZh: '倾覆鎏金马车',
        observationZh: '浅滩侧翻的鎏金车厢暗格被撬开一半，绒垫上残留黄铜齿轮油印。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_severed_bridge_satchel',
        clueSiteAssetId: 'c9_clu_severed_bridge_satchel',
        sourceKind: 'field_artifact',
        labelZh: '断桥遗落行囊',
        observationZh: '断桩藤蔓挂着油布皮囊，内有半份修桥善款清单与一枚音叉钥匙。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_triple_locked_iron_chest',
        clueSiteAssetId: 'c9_clu_triple_locked_iron_chest',
        sourceKind: 'mechanism_trace',
        labelZh: '三重锁沉铁箱',
        observationZh: '芦苇泥滩半埋着沉重铁箱，三道锁孔分别刻着音叉、桥拱与晨星纹。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_letter_tube_old_post',
        clueSiteAssetId: 'c9_clu_letter_tube_old_post',
        sourceKind: 'correspondence_trace',
        labelZh: '系筒传书木桩',
        observationZh: '古道传书铜筒塞着钟表匠急件，注明母表发条匣已被劫匪顺水携往丘陵废哨。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_calibrate_chime_repeater_movement',
        approach: 'artisan_mastery',
        labelZh: '校准八音擒纵复契',
        summaryZh: '洗净泥沙重新装配八音报时轮系，以准点钟声开启铁箱兑现修桥工钱。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ms_clock_bell_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_horologist_julian',
            summaryZh: '尤里安常驻集市钟楼每日正午鸣响八音报时。',
            payload: { chimeRestored: true, dailyNoonBell: true },
          },
          {
            mutationId: 'mut_c9_ms_stone_bridge_rebuilt',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_millbrook_arch_bridge',
            summaryZh: '断桥原址砌起单拱石桥，商车通行无阻。',
            payload: { structureId: 'stone_arch_bridge_restored' },
          },
          {
            mutationId: 'mut_c9_ms_horology_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_morningstar_chime_pledge',
            summaryZh: '河谷准点报时与修桥善契传为美谈。',
            payload: { flagKey: 'morningstar_chime_repeater_restored', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_rel_t4_deepwell_lantern_compass',
            signatureAssetId: 'c9_sig_relic_chime_repeater_watch',
            linkedAffixId: 'afx_joinery_seamless_mortise',
            category: 'armor_relic',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_mediate_bridge_guild_trust_endowment',
        approach: 'civic_mediation',
        labelZh: '公证断桥商契兴学',
        summaryZh: '联合公证人与车行核清三方印信，将铁箱善款转为河谷义渡与匠徒讲堂基金。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ms_guild_prosperity',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_sunwheat_market',
            summaryZh: '义渡与匠徒讲堂落成带动金穗集市商贸兴旺。',
            payload: { prosperityState: 'flourishing', endowmentActive: true },
          },
          {
            mutationId: 'mut_c9_ms_star_cape_tailor_stock',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'shop_sunwheat_drapery',
            summaryZh: '集市绸缎庄上新金线星纹礼氅定制。',
            payload: { unlockedGarmentAssetId: 'c9_sig_cape_goldthread_star' },
          },
          {
            mutationId: 'mut_c9_ms_endowment_branch',
            operationKind: 'quest.branch.resolved',
            targetEntityId: 'quest_gilded_coach_pledge',
            summaryZh: '修桥商契以公证义学方案圆满结案。',
            payload: { branchId: 'civic_trust_endowment' },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_app_t4_double_lined_travel_cloak',
            signatureAssetId: 'c9_sig_cape_goldthread_star',
            linkedAffixId: 'afx_tailor_zero_waste_bias_cut',
            category: 'signature_appearance',
            grantScope: 'per_player',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_recover_stolen_mainspring_from_raiders',
        approach: 'tactical_expedition',
        labelZh: '追回发条护印归城',
        summaryZh: '循车辙突袭丘陵废哨夺回失窃发条匣与仪仗长剑，护送押运队安全入城。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ms_raider_camp_cleared',
            operationKind: 'boss.defeated',
            targetEntityId: 'boss_belltower_highway_chief',
            summaryZh: '盘踞残钟丘陵的劫道头目被击溃，商路重归安宁。',
            payload: { roadSafetyRestored: true },
          },
          {
            mutationId: 'mut_c9_ms_patrol_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_notary_claire',
            summaryZh: '护路巡骑恢复每日沿溪谷护送商车。',
            payload: { escortRouteActive: true },
          },
          {
            mutationId: 'mut_c9_ms_giltridge_claimed',
            operationKind: 'unique.reward.claimed',
            targetEntityId: 'c9_wpn_dawn_giltridge_longsword',
            summaryZh: '晨辉金脊剑由护契功臣正式佩受。',
            payload: { signatureAssetId: 'c9_wpn_dawn_giltridge_longsword' },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_wpn_t4_cinder_bell_halberd',
            signatureAssetId: 'c9_wpn_dawn_giltridge_longsword',
            linkedAffixId: 'afx_veinsilver_riposte_chime',
            category: 'weapon',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t4_c9_gilded_coach_repeater',
    fallbackPolicies: [
      {
        fallbackId: 'fb_horologist_workbench_blueprint',
        whenActorSlotUnavailable: 'slot_horologist_envoy',
        replacementLeadZh: '钟表匠赴港采买零件期间，车厢暗格内的擒纵装配图与公证处封存印谱可照常完成核验。',
        preservesSolutionIds: [
          'sol_calibrate_chime_repeater_movement',
          'sol_mediate_bridge_guild_trust_endowment',
        ],
      },
    ],
  },

  // 2. T4 Life (Emeraldbough): 风鸣琴与月石秘林
  {
    templateId: 'tpl_t4_wind_harp_moonstone_sanctuary',
    familyId: 'fam_c9_emeraldbough_windharp_grove',
    rarityTier: 4,
    branchAxis: 'life',
    worldPoolScoped: true,
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    polityAffinity: ['polity_emeraldbough'],
    dilemmaArchetype: 'resonant_orchard_pollination_silence',
    primaryNpcRole: 'hermit_soundboard_keeper',
    resolutionStructure: 'retune_windharp_distill_nectar_open_conservatory',
    nameKey: 'encounter.t4.wind_harp_moonstone_sanctuary.name',
    nameZh: '风鸣琴与月石秘林',
    summaryZh: '深林悬崖的风鸣木琴断弦失音后，循声授粉的林蜂结晶停飞，百年异香果圃面临绝收。',
    c9AssetAnchors: {
      clueSitePackId: 'pack_c9_rare_encounter_clue_sites',
      clueSiteIds: [
        'c9_clu_wind_self_playing_harp',
        'c9_clu_century_fragrant_orchard',
        'c9_clu_crystallized_cliff_hive',
        'c9_clu_bell_hung_withered_altar',
      ],
      signatureWeaponIds: ['c9_wpn_verdant_hollow_rapierblade'],
      signatureRelicOrGarmentIds: ['c9_sig_cloak_silvermoon_feather', 'c9_sig_relic_silvermirror_moonstone'],
    },
    worldPoolRewardIds: [
      'rew_lif_t4_freeport_luthier_cedar_lute',
      'rew_skl_t3_orchard_dual_grafting',
      'rew_app_t4_double_lined_travel_cloak',
    ],
    requirements: {
      biomeTags: ['temperate_forest', 'orchard_hills', 'birch_woodland'],
      terrainTags: ['hollow_glade', 'root_terrace', 'forest_clearing'],
      ecologyTags: ['heirloom_fruit', 'pollinator_swarm', 'dye_lichen'],
      seasonTags: ['spring', 'summer'],
      npcRoleTags: ['hermit_soundboard_keeper', 'apiarist_elder'],
      settlementNeeds: ['pollination_harmony', 'aromatic_harvest'],
    },
    actors: [
      {
        actorSlotId: 'slot_soundboard_keeper',
        npcId: 'npc_hermit_sylas',
        nameZh: '守琴隐士瑟拉斯',
        roleTag: 'hermit_soundboard_keeper',
        essential: true,
        livelihoodZh: '隐居古果林调校风鸣共鸣箱以引导林蜂迁飞的制琴老匠。',
      },
    ],
    causes: [
      { causeId: 'cause_gale_snapped_silk_strings', layer: 'terrain_climate', summaryZh: '早春急风吹断蚕丝共鸣弦，崖壁蜂群失去低频引路音。' },
      { causeId: 'cause_crystallized_honey_seal', layer: 'ecology_industry', summaryZh: '旧蜜凝结封住巢口，果花盛放却无蜂群采粉。' },
    ],
    clues: [
      {
        clueId: 'clue_c9_wind_self_playing_harp',
        clueSiteAssetId: 'c9_clu_wind_self_playing_harp',
        sourceKind: 'field_artifact',
        labelZh: '风鸣自奏木琴',
        observationZh: '林冠风口立着杉木风琴，三根主共鸣弦断裂，音梁刻有蜂群律吕刻度。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_century_fragrant_orchard',
        clueSiteAssetId: 'c9_clu_century_fragrant_orchard',
        sourceKind: 'ecological_sign',
        labelZh: '异香无人果圃',
        observationZh: '古果树满枝白花香气馥郁，花蕊花粉堆积却不见一只林蜂造访。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_crystallized_cliff_hive',
        clueSiteAssetId: 'c9_clu_crystallized_cliff_hive',
        sourceKind: 'ecological_sign',
        labelZh: '晶化悬崖蜂巢',
        observationZh: '背风岩壁悬挂琥珀色晶化巨巢，蜂群伏于内室待暖音唤醒。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_bell_hung_withered_altar',
        clueSiteAssetId: 'c9_clu_bell_hung_withered_altar',
        sourceKind: 'folk_shrine_trace',
        labelZh: '挂铃枯树祭坛',
        observationZh: '古树洞供奉银镜月石与备用冰蚕琴弦，石匣留有守琴人调音手记。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_retune_cedar_windharp_for_bees',
        approach: 'acoustic_craft',
        labelZh: '重调风弦引蜂归林',
        summaryZh: '换上冰蚕弦并以月石校音，谷风拂弦唤醒崖蜂重返果圃授粉。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_eb_windharp_placed',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_graft_grove_windharp',
            summaryZh: '风鸣木琴重响温润和弦，林间蜂鸣不绝。',
            payload: { windHarpActive: true, beeSwarmRestored: true },
          },
          {
            mutationId: 'mut_c9_eb_orchard_crop_harvest',
            operationKind: 'crop.harvested',
            targetEntityId: 'orchard_century_fragrant_grove',
            summaryZh: '百年异香果圃迎来丰产金秋。',
            payload: { yieldQuality: 'heirloom', pollinationComplete: true },
          },
          {
            mutationId: 'mut_c9_eb_moonstone_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_windharp_grove_awakened',
            summaryZh: '风琴引蜂佳话记入林盟岁时记。',
            payload: { flagKey: 'emeraldbough_windharp_restored', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_lif_t4_freeport_luthier_cedar_lute',
            signatureAssetId: 'c9_sig_relic_silvermirror_moonstone',
            linkedAffixId: 'afx_joinery_seamless_mortise',
            category: 'life_masterwork',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_harvest_amber_honey_warm_ferment',
        approach: 'culinary_horticulture',
        labelZh: '慢酿晶蜜护佑古株',
        summaryZh: '以温蒸汽化开封巢晶蜜分饲幼蜂，并用花蜜涂护老树嫁接创口。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_eb_amber_honey_stock',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'market_whitebirch_apothecary',
            summaryZh: '白桦药肆新增古林晶蜜与润喉花露。',
            payload: { unlockedItem: 'cliff_amber_nectar' },
          },
          {
            mutationId: 'mut_c9_eb_hermit_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_hermit_sylas',
            summaryZh: '瑟拉斯定期下山与果农分享养蜂嫁接心得。',
            payload: { visitsTownMarket: true },
          },
          {
            mutationId: 'mut_c9_eb_nectar_branch',
            operationKind: 'quest.branch.resolved',
            targetEntityId: 'quest_wind_harp_orchard',
            summaryZh: '晶蜜温养与古树复壮双双功成。',
            payload: { branchId: 'amber_honey_symbiosis' },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_skl_t3_orchard_dual_grafting',
            signatureAssetId: 'c9_sig_cloak_silvermoon_feather',
            linkedAffixId: 'afx_kiln_steady_ember_preserve',
            category: 'skill_art',
            grantScope: 'per_player',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_open_moonlight_weave_conservatory',
        approach: 'community_atelier',
        labelZh: '共筑月影林间染苑',
        summaryZh: '利用落花天然香染与洁净蜂蜡建立林间织染苑，织出银月白羽帔。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_eb_conservatory_prosperity',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_whitebirch_outskirts',
            summaryZh: '月影香染织物享誉四方，白桦织染镇生计兴隆。',
            payload: { prosperityState: 'flourishing' },
          },
          {
            mutationId: 'mut_c9_eb_conservatory_placed',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_moonstone_dye_pavilion',
            summaryZh: '果林溪畔落成无烟花染凉亭。',
            payload: { structureId: 'moonstone_dye_pavilion' },
          },
          {
            mutationId: 'mut_c9_eb_cloak_claimed',
            operationKind: 'unique.reward.claimed',
            targetEntityId: 'c9_sig_cloak_silvermoon_feather',
            summaryZh: '首袭银月白羽帔赠予护林旅人。',
            payload: { signatureAssetId: 'c9_sig_cloak_silvermoon_feather' },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_app_t4_double_lined_travel_cloak',
            signatureAssetId: 'c9_sig_cloak_silvermoon_feather',
            linkedAffixId: 'afx_tailor_zero_waste_bias_cut',
            category: 'signature_appearance',
            grantScope: 'per_player',
            provenanceClass: 'world_unique',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t4_c9_wind_harp_moonstone',
    fallbackPolicies: [
      {
        fallbackId: 'fb_altar_tuning_journal_box',
        whenActorSlotUnavailable: 'slot_soundboard_keeper',
        replacementLeadZh: '守琴隐士巡林未归时，枯树祭坛石匣中的律吕手记与备用蚕弦可直接用于重调风鸣木琴。',
        preservesSolutionIds: [
          'sol_retune_cedar_windharp_for_bees',
          'sol_harvest_amber_honey_warm_ferment',
        ],
      },
    ],
  },

  // 3. T4 Adventure (Copperanvil): 磁浮石盘与黄铜井
  {
    templateId: 'tpl_t4_lodestone_brass_gear_foundry',
    familyId: 'fam_c9_copperanvil_lodestone_shaft',
    rarityTier: 4,
    branchAxis: 'adventure',
    worldPoolScoped: true,
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    polityAffinity: ['polity_copperanvil'],
    dilemmaArchetype: 'magnetic_overload_subterranean_hoist',
    primaryNpcRole: 'chief_magnetism_artificer',
    resolutionStructure: 'rebalance_lodestone_forge_shield_sunder_core',
    nameKey: 'encounter.t4.lodestone_brass_gear_foundry.name',
    nameZh: '磁浮石盘与黄铜井',
    summaryZh: '赤铜山麓地脉磁暴令矿崖黄铜升降井悬停半空，紫烟石缝深处传来晶核异响。',
    c9AssetAnchors: {
      clueSitePackId: 'pack_c9_rare_encounter_clue_sites',
      clueSiteIds: [
        'c9_clu_lodestone_hover_array',
        'c9_clu_half_exposed_gear_shaft',
        'c9_clu_violet_fume_rock_seam',
        'c9_clu_cliff_recessed_lift_cage',
      ],
      signatureWeaponIds: ['c9_wpn_stormquartz_faceted_maul', 'c9_wpn_brasswheel_repeating_crossbow'],
      signatureRelicOrGarmentIds: ['c9_sig_upper_goldbuckle_forgemaster_robe', 'c9_sig_cloak_copperanvil_scales'],
    },
    worldPoolRewardIds: [
      'rew_rel_t4_deepwell_lantern_compass',
      'rew_afx_t4_saltwind_surface_shift',
      'rew_wpn_t4_cinder_bell_halberd',
    ],
    requirements: {
      biomeTags: ['highland_crag', 'quarry_slope', 'subterranean_rim'],
      terrainTags: ['ore_terrace', 'sinkhole_collar', 'rail_trestle'],
      ecologyTags: ['deepwell_draft', 'mineral_seep'],
      seasonTags: ['summer', 'autumn', 'winter'],
      npcRoleTags: ['chief_magnetism_artificer', 'hoist_engineer'],
      settlementNeeds: ['safe_hoist_descent', 'magnetic_stabilization'],
    },
    actors: [
      {
        actorSlotId: 'slot_magnetism_artificer',
        npcId: 'npc_artificer_bram',
        nameZh: '磁工总匠布拉姆',
        roleTag: 'chief_magnetism_artificer',
        essential: true,
        livelihoodZh: '主持矿麓无绳磁浮配重井与防磁护具锻造的老匠师。',
      },
    ],
    causes: [
      { causeId: 'cause_deep_lodestone_polarity_shift', layer: 'terrain_climate', summaryZh: '深层天然磁石脉极性反转吸死铁质滑轮与矿车。' },
      { causeId: 'cause_trapped_survey_crates_in_cage', layer: 'household_friction', summaryZh: '嵌壁吊笼卡在半山腰，内载全村过冬精锻模具。' },
    ],
    clues: [
      {
        clueId: 'clue_c9_lodestone_hover_array',
        clueSiteAssetId: 'c9_clu_lodestone_hover_array',
        sourceKind: 'field_physical_evidence',
        labelZh: '磁浮碎石石盘',
        observationZh: '井口石盘上方铁砂与碎矿石反常悬浮旋转，指南铜针剧烈打转。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_half_exposed_gear_shaft',
        clueSiteAssetId: 'c9_clu_half_exposed_gear_shaft',
        sourceKind: 'mechanism_trace',
        labelZh: '半露黄铜齿井',
        observationZh: '非铁质的黄铜主齿轮完好无损，唯独外圈钢制棘爪被磁力死死吸偏。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_violet_fume_rock_seam',
        clueSiteAssetId: 'c9_clu_violet_fume_rock_seam',
        sourceKind: 'ecological_sign',
        labelZh: '紫烟地脉石缝',
        observationZh: '岩壁裂隙溢出微温紫雾，隐约可见深处雷晶簇周期脉动。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_cliff_recessed_lift_cage',
        clueSiteAssetId: 'c9_clu_cliff_recessed_lift_cage',
        sourceKind: 'field_artifact',
        labelZh: '嵌壁断崖吊笼',
        observationZh: '悬停崖壁的吊笼留有纯铜泄磁插销槽，只需三枚青铜楔即可脱磁缓降。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_rebalance_lodestone_counterweights',
        approach: 'mechanism_engineering',
        labelZh: '重配磁盘稳降吊笼',
        summaryZh: '换装全青铜棘爪并调平石盘配重，不伤分毫将悬崖吊笼平稳降落。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ca_hoist_restored',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_brass_counterweight_hoist',
            summaryZh: '全青铜抗磁升降井恢复全天运矿。',
            payload: { hoistOperational: true, nonMagneticBrassUpgrade: true },
          },
          {
            mutationId: 'mut_c9_ca_artificer_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_artificer_bram',
            summaryZh: '布拉姆重开井口精密锻坊指导防磁器械。',
            payload: { workshopOpen: true },
          },
          {
            mutationId: 'mut_c9_ca_lodestone_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_copperanvil_brass_hoist',
            summaryZh: '赤铜矿麓记下青铜解磁巧思。',
            payload: { flagKey: 'copperanvil_lodestone_balanced', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_rel_t4_deepwell_lantern_compass',
            signatureAssetId: 'c9_sig_upper_goldbuckle_forgemaster_robe',
            linkedAffixId: 'afx_leyline_stone_anchor',
            category: 'armor_relic',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_forge_copper_faraday_lining_for_miners',
        approach: 'artisan_smithing',
        labelZh: '锻制铜鳞隔磁护披',
        summaryZh: '引紫烟余热锻打赤砧铜鳞披风分护井工，顺势导引地脉磁流化为锻锤助力。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ca_copper_scale_stock',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'smithy_redcopper_terrace',
            summaryZh: '矿麓铁匠铺新增铜鳞隔磁披甲与青铜工具。',
            payload: { unlockedAssetId: 'c9_sig_cloak_copperanvil_scales' },
          },
          {
            mutationId: 'mut_c9_ca_mine_prosperity',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_stonekiln_village',
            summaryZh: '磁力助锻令岩窑炭火村精工产量倍增。',
            payload: { prosperityState: 'flourishing' },
          },
          {
            mutationId: 'mut_c9_ca_smith_branch',
            operationKind: 'quest.branch.resolved',
            targetEntityId: 'quest_lodestone_shaft',
            summaryZh: '矿区完成隔磁护具普及与磁脉驯化。',
            payload: { branchId: 'copper_scale_shielding' },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_afx_t4_saltwind_surface_shift',
            signatureAssetId: 'c9_sig_cloak_copperanvil_scales',
            linkedAffixId: 'afx_amethyst_prism_refraction',
            category: 'rare_affix',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_sunder_rogue_quartz_golem_at_seam',
        approach: 'tactical_expedition',
        labelZh: '破击晶核清通深井',
        summaryZh: '深入紫烟石缝击碎暴走雷晶岩卫，取回风暴八棱重锤彻底解除磁暴源头。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ca_quartz_boss_defeated',
            operationKind: 'boss.defeated',
            targetEntityId: 'boss_stormquartz_seam_warden',
            summaryZh: '深层暴走雷晶岩卫被击碎，地脉磁压重归平缓。',
            payload: { magneticAnomalyCleared: true },
          },
          {
            mutationId: 'mut_c9_ca_maul_claimed',
            operationKind: 'unique.reward.claimed',
            targetEntityId: 'c9_wpn_stormquartz_faceted_maul',
            summaryZh: '雷晶八棱锤自晶脉核心锻成出世。',
            payload: { signatureAssetId: 'c9_wpn_stormquartz_faceted_maul' },
          },
          {
            mutationId: 'mut_c9_ca_seam_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_stormquartz_seam_cleared',
            summaryZh: '赤铜深井下层晶道正式贯通。',
            payload: { flagKey: 'stormquartz_seam_pacified', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_wpn_t4_cinder_bell_halberd',
            signatureAssetId: 'c9_wpn_stormquartz_faceted_maul',
            linkedAffixId: 'afx_carapace_joint_sunder',
            category: 'weapon',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t4_c9_lodestone_brass_foundry',
    fallbackPolicies: [
      {
        fallbackId: 'fb_brass_hoist_manual_lever_log',
        whenActorSlotUnavailable: 'slot_magnetism_artificer',
        replacementLeadZh: '总匠下井巡检时，齿井旁铜制铭牌与配重刻度表记载了完整青铜泄磁步骤。',
        preservesSolutionIds: [
          'sol_rebalance_lodestone_counterweights',
          'sol_forge_copper_faraday_lining_for_miners',
        ],
      },
    ],
  },

  // 4. T4 Adventure (Ironthorn): 逆流霜泉与温石巢
  {
    templateId: 'tpl_t4_upflow_frost_steaming_eyrie',
    familyId: 'fam_c9_ironthorn_frostfount_eyrie',
    rarityTier: 4,
    branchAxis: 'adventure',
    worldPoolScoped: true,
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    polityAffinity: ['polity_ironthorn'],
    dilemmaArchetype: 'thermal_inversion_apex_hatchery',
    primaryNpcRole: 'glacier_osteologist_warden',
    resolutionStructure: 'channel_warmth_boneflute_pact_hold_narrows',
    nameKey: 'encounter.t4.upflow_frost_steaming_eyrie.name',
    nameZh: '逆流霜泉与温石巢',
    summaryZh: '寒潮倒灌令地热泉眼逆流结霜，断崖岩巢内一枚尚带余温的巨禽遗卵正遭冰原掠兽窥伺。',
    c9AssetAnchors: {
      clueSitePackId: 'pack_c9_rare_encounter_clue_sites',
      clueSiteIds: [
        'c9_clu_upflow_frost_fount',
        'c9_clu_steaming_unhatched_egg',
        'c9_clu_painted_bone_cave_arch',
        'c9_clu_gold_plume_crag_eyrie',
      ],
      signatureWeaponIds: ['c9_wpn_frostpass_armorbreak_pike'],
      signatureRelicOrGarmentIds: ['c9_sig_relic_frostgate_boneflute_charm', 'c9_sig_cloak_deepcrystal_explorer'],
    },
    worldPoolRewardIds: [
      'rew_lif_t3_white_eared_reedhorn_fawn',
      'rew_skl_t4_frostgate_breaker_stance',
      'rew_wpn_t4_cinder_bell_halberd',
    ],
    requirements: {
      biomeTags: ['snow_pass', 'geothermal_valley', 'alpine_ridge'],
      terrainTags: ['icewall_gorge', 'hot_spring_terrace', 'watchtower_spur'],
      ecologyTags: ['ridge_raptor', 'thermal_moss'],
      seasonTags: ['autumn', 'winter'],
      npcRoleTags: ['glacier_osteologist_warden', 'ridge_scout'],
      settlementNeeds: ['geothermal_flow', 'sky_route_safety'],
    },
    actors: [
      {
        actorSlotId: 'slot_osteologist_warden',
        npcId: 'npc_warden_torvald',
        nameZh: '守骨巡卫托瓦德',
        roleTag: 'glacier_osteologist_warden',
        essential: true,
        livelihoodZh: '世代看护北境古兽骨门与金羽猛禽迁徙走廊的边塞老巡卫。',
      },
    ],
    causes: [
      { causeId: 'cause_ice_plug_blocking_hot_vent', layer: 'terrain_climate', summaryZh: '冰崩碎块堵塞地热主口，逼得冷泉倒涌冻结崖巢。' },
      { causeId: 'cause_unhatched_golden_raptor_egg', layer: 'ecology_industry', summaryZh: '母禽外出引开掠兽未归，石巢余温将尽。' },
    ],
    clues: [
      {
        clueId: 'clue_c9_upflow_frost_fount',
        clueSiteAssetId: 'c9_clu_upflow_frost_fount',
        sourceKind: 'field_physical_evidence',
        labelZh: '逆流结霜泉眼',
        observationZh: '本应冒热气的石泉反常倒吸寒雾，泉底压着一块刻有导流槽的玄武岩板。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_steaming_unhatched_egg',
        clueSiteAssetId: 'c9_clu_steaming_unhatched_egg',
        sourceKind: 'ecological_sign',
        labelZh: '余温巨兽石巢',
        observationZh: '高崖石窝卧着金纹巨卵，垫巢暖苔边缘已开始凝结白霜。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_painted_bone_cave_arch',
        clueSiteAssetId: 'c9_clu_painted_bone_cave_arch',
        sourceKind: 'folk_shrine_trace',
        labelZh: '彩绘兽骨洞门',
        observationZh: '避风骨洞壁画绘有先民吹响骨笛与金羽巨禽共御寒狼的古约。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_gold_plume_crag_eyrie',
        clueSiteAssetId: 'c9_clu_gold_plume_crag_eyrie',
        sourceKind: 'field_artifact',
        labelZh: '金羽散落岩巢',
        observationZh: '岩台散落数根坚韧金羽与一枚旧骨笛坠，远处冰峡传来掠兽嚎叫。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_divert_geothermal_vein_to_warm_nest',
        approach: 'ecological_stewardship',
        labelZh: '导暖地脉护卵破壳',
        summaryZh: '凿通玄武岩导热暗渠令暖气回流岩巢，护佑金羽雏禽平安破壳。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_it_warm_vent_restored',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_frostpass_warm_conduit',
            summaryZh: '逆流霜泉重化暖泉，岩巢四季温润如春。',
            payload: { geothermalRestored: true },
          },
          {
            mutationId: 'mut_c9_it_warden_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_warden_torvald',
            summaryZh: '托瓦德在暖泉台设立高山观禽护站。',
            payload: { eyrieSanctuaryOpen: true },
          },
          {
            mutationId: 'mut_c9_it_hatch_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_ironthorn_goldplume_hatched',
            summaryZh: '北境金羽雏禽重返霜关天际。',
            payload: { flagKey: 'ironthorn_goldplume_eyrie_saved', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_lif_t3_white_eared_reedhorn_fawn',
            signatureAssetId: 'c9_sig_cloak_deepcrystal_explorer',
            linkedAffixId: 'afx_frost_ridge_bastion_ward',
            category: 'life_masterwork',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_sound_ancestral_boneflute_sky_truce',
        approach: 'ritual_harmony',
        labelZh: '吹响骨笛立下空盟',
        summaryZh: '依骨洞古谱吹响霜关骨笛唤回成年金羽巨禽，惊退兽群并重续边塞空盟。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_it_sky_truce_branch',
            operationKind: 'quest.branch.resolved',
            targetEntityId: 'quest_frost_eyrie_pact',
            summaryZh: '金羽巨禽盘旋护佑北隘商旅免受雪崩迷途。',
            payload: { branchId: 'ancestral_boneflute_pact' },
          },
          {
            mutationId: 'mut_c9_it_springs_prosperity',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_warmhearth_springs',
            summaryZh: '暖泉营因空盟庇护成为北境最安心的歇脚驿。',
            payload: { prosperityState: 'flourishing' },
          },
          {
            mutationId: 'mut_c9_it_boneflute_claimed',
            operationKind: 'unique.reward.claimed',
            targetEntityId: 'c9_sig_relic_frostgate_boneflute_charm',
            summaryZh: '霜关骨笛坠交予续约吹笛人佩存。',
            payload: { signatureAssetId: 'c9_sig_relic_frostgate_boneflute_charm' },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_skl_t4_frostgate_breaker_stance',
            signatureAssetId: 'c9_sig_relic_frostgate_boneflute_charm',
            linkedAffixId: 'afx_frostbell_guard_harmony',
            category: 'skill_art',
            grantScope: 'per_player',
            provenanceClass: 'world_unique',
          },
        ],
      },
      {
        solutionId: 'sol_hold_ice_narrows_against_frost_prowlers',
        approach: 'tactical_defense',
        labelZh: '扼守冰峡击退掠兽',
        summaryZh: '执破甲长枪立于冰峡窄口正面击退偷袭兽群，力保岩巢至母禽归来。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_it_prowler_alpha_defeated',
            operationKind: 'boss.defeated',
            targetEntityId: 'boss_icegorge_prowler_alpha',
            summaryZh: '窥伺岩巢的冰峡掠兽首领被击退。',
            payload: { gorgeSecured: true },
          },
          {
            mutationId: 'mut_c9_it_pike_claimed',
            operationKind: 'unique.reward.claimed',
            targetEntityId: 'c9_wpn_frostpass_armorbreak_pike',
            summaryZh: '霜关破甲枪正式授予守峡勇士。',
            payload: { signatureAssetId: 'c9_wpn_frostpass_armorbreak_pike' },
          },
          {
            mutationId: 'mut_c9_it_narrows_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_frostpass_eyrie_defended',
            summaryZh: '霜关守峡战绩刻上骨门石柱。',
            payload: { flagKey: 'frostpass_narrows_defended', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_wpn_t4_cinder_bell_halberd',
            signatureAssetId: 'c9_wpn_frostpass_armorbreak_pike',
            linkedAffixId: 'afx_veinsilver_riposte_chime',
            category: 'weapon',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t4_c9_frost_steaming_eyrie',
    fallbackPolicies: [
      {
        fallbackId: 'fb_bone_arch_carved_flute_tab',
        whenActorSlotUnavailable: 'slot_osteologist_warden',
        replacementLeadZh: '守骨巡卫巡山不在时，骨洞壁画指法图与泉底导热槽可独立完成暖巢或吹笛立盟。',
        preservesSolutionIds: [
          'sol_divert_geothermal_vein_to_warm_nest',
          'sol_sound_ancestral_boneflute_sky_truce',
        ],
      },
    ],
  },

  // 5. T3 Life (Morningstar): 双影日晷与浅滩闸
  {
    templateId: 'tpl_t3_twin_sundial_submerged_sluice',
    familyId: 'fam_c9_morningstar_tidal_sundial',
    rarityTier: 3,
    branchAxis: 'life',
    worldPoolScoped: true,
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    polityAffinity: ['polity_morningstar'],
    dilemmaArchetype: 'estuary_tidegate_desync_salinization',
    primaryNpcRole: 'tidal_sluice_timekeeper',
    resolutionStructure: 'realign_gnomon_reed_buffer_clear_barnacles',
    nameKey: 'encounter.t3.twin_sundial_submerged_sluice.name',
    nameZh: '双影日晷与浅滩闸',
    summaryZh: '海湾河口双影日晷沉降偏角，导致浅滩防咸铜闸错时启闭，咸潮频频倒灌低处稻畦。',
    c9AssetAnchors: {
      clueSitePackId: 'pack_c9_rare_encounter_clue_sites',
      clueSiteIds: [
        'c9_clu_twin_shadow_sundial',
        'c9_clu_submerged_bronze_sluice',
        'c9_clu_salt_crusted_totem_pile',
      ],
      signatureWeaponIds: ['c9_wpn_coral_tidepart_trident'],
      signatureRelicOrGarmentIds: ['c9_sig_relic_tidal_silver_watch'],
    },
    worldPoolRewardIds: [
      'rew_rel_t3_ember_surface_signet',
      'rew_lif_t2_drought_heirloom_seedling',
      'rew_wpn_t3_saltflat_glassray_spear',
    ],
    requirements: {
      biomeTags: ['coastal_bay', 'estuary', 'wetland'],
      terrainTags: ['harbor_quay', 'tidal_shoal', 'marsh_ford'],
      ecologyTags: ['coastal_shoal', 'reed_heron'],
      npcRoleTags: ['tidal_sluice_timekeeper', 'polder_farmer'],
      settlementNeeds: ['freshwater_protection', 'tide_timing'],
    },
    actors: [
      {
        actorSlotId: 'slot_sluice_timekeeper',
        npcId: 'npc_timekeeper_owen',
        nameZh: '司闸人欧文',
        roleTag: 'tidal_sluice_timekeeper',
        essential: true,
        livelihoodZh: '看守南湾河口双影日晷与防咸铜闸的老水利匠。',
      },
    ],
    causes: [
      { causeId: 'cause_soft_silt_tilted_sundial', layer: 'terrain_climate', summaryZh: '秋潮淘空基座令日晷南倾半寸，报潮时刻滞后半个时辰。' },
    ],
    clues: [
      {
        clueId: 'clue_c9_twin_shadow_sundial',
        clueSiteAssetId: 'c9_clu_twin_shadow_sundial',
        sourceKind: 'mechanism_trace',
        labelZh: '双影错时日晷',
        observationZh: '堤岸石晷投下两道错开寸许的铜针影，底座北侧垫石明显下陷。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_submerged_bronze_sluice',
        clueSiteAssetId: 'c9_clu_submerged_bronze_sluice',
        sourceKind: 'field_physical_evidence',
        labelZh: '浅滩微光铜闸',
        observationZh: '水下青铜闸板卡满藤壶硬壳，涨潮时仍留有两指宽缝渗入咸水。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_salt_crusted_totem_pile',
        clueSiteAssetId: 'c9_clu_salt_crusted_totem_pile',
        sourceKind: 'folk_shrine_trace',
        labelZh: '盐壳海神木雕',
        observationZh: '田头水位木桩结出一圈新白盐霜，比往年警戒线高出三寸。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_realign_sundial_and_bronze_tidegate',
        approach: 'hydraulic_craft',
        labelZh: '校准晷针按潮启闸',
        summaryZh: '垫平石晷基座并配校潮汐银怀表，令防咸铜闸分秒不差阻截咸潮。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ms_sundial_level',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_southquay_tidal_sundial',
            summaryZh: '河口双影日晷重归精准，铜闸按潮自动落锁。',
            payload: { sundialCalibrated: true },
          },
          {
            mutationId: 'mut_c9_ms_polder_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_southquay_salinity_stopped',
            summaryZh: '湾畔稻畦彻底免受咸潮侵扰。',
            payload: { flagKey: 'southquay_tidegate_synced', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_rel_t3_ember_surface_signet',
            signatureAssetId: 'c9_sig_relic_tidal_silver_watch',
            linkedAffixId: 'afx_tidal_mirror_convergence',
            category: 'armor_relic',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_plant_halophyte_reed_buffer_beds',
        approach: 'ecological_farming',
        labelZh: '补植耐盐芦苇护田',
        summaryZh: '在河口内外滩密植吸盐芦苇与耐碱绿肥，涵养淡水反哺低洼农田。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ms_reed_crop',
            operationKind: 'crop.harvested',
            targetEntityId: 'wetland_southquay_reed_buffer',
            summaryZh: '河口新生芦苇带滤净咸水并产出韧苇编材。',
            payload: { reedBufferEstablished: true },
          },
          {
            mutationId: 'mut_c9_ms_owen_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_timekeeper_owen',
            summaryZh: '欧文兼管苇滩育苗向农家分赠耐碱良种。',
            payload: { distributesHalophyteSeed: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_lif_t2_drought_heirloom_seedling',
            signatureAssetId: 'c9_sig_relic_tidal_silver_watch',
            linkedAffixId: 'afx_kiln_steady_ember_preserve',
            category: 'life_masterwork',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_clear_barnacle_crabs_jamming_sluice',
        approach: 'tactical_clearance',
        labelZh: '撬除闸底硬壳巨蟹',
        summaryZh: '趁退潮潜入浅滩击退盘踞闸槽的硬壳礁蟹群，令青铜闸板严密合拢。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ms_sluice_crab_cleared',
            operationKind: 'boss.defeated',
            targetEntityId: 'boss_barnacle_sluice_crusher',
            summaryZh: '卡死铜闸的巨型礁蟹被驱散，闸门重新闭合。',
            payload: { sluiceChannelCleared: true },
          },
          {
            mutationId: 'mut_c9_ms_harbor_fish_stock',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'market_southquay_fishmonger',
            summaryZh: '南湾鱼市新增肥美礁蟹鲜货。',
            payload: { freshCrabStock: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_wpn_t3_saltflat_glassray_spear',
            signatureAssetId: 'c9_wpn_coral_tidepart_trident',
            linkedAffixId: 'afx_horn_crest_stagger_drive',
            category: 'weapon',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t3_c9_tidal_sundial_sluice',
    fallbackPolicies: [
      {
        fallbackId: 'fb_sundial_plumb_bob_stone',
        whenActorSlotUnavailable: 'slot_sluice_timekeeper',
        replacementLeadZh: '司闸人外出巡堤时，石晷底座挂有铅锤水平尺与潮汐时刻木牌可供直接校晷。',
        preservesSolutionIds: [
          'sol_realign_sundial_and_bronze_tidegate',
          'sol_plant_halophyte_reed_buffer_beds',
        ],
      },
    ],
  },

  // 6. T3 Adventure (Emeraldbough): 星图望楼与藤锁门
  {
    templateId: 'tpl_t3_star_tower_vine_vault_codex',
    familyId: 'fam_c9_emeraldbough_star_vault',
    rarityTier: 3,
    branchAxis: 'adventure',
    worldPoolScoped: true,
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    polityAffinity: ['polity_emeraldbough'],
    dilemmaArchetype: 'overgrown_astral_archive_prism_leak',
    primaryNpcRole: 'sylvan_ephemeris_keeper',
    resolutionStructure: 'align_stardial_trellis_vines_disperse_flares',
    nameKey: 'encounter.t3.star_tower_vine_vault_codex.name',
    nameZh: '星图望楼与藤锁门',
    summaryZh: '镜湖畔残破星图望楼的地下书库被百年老藤封死，顶层折光镜漏入林间的光束频频惊扰夜鸟。',
    c9AssetAnchors: {
      clueSitePackId: 'pack_c9_rare_encounter_clue_sites',
      clueSiteIds: [
        'c9_clu_star_chart_ruined_tower',
        'c9_clu_chained_vine_vault_door',
        'c9_clu_star_engraved_stone_dial',
      ],
      signatureWeaponIds: ['c9_wpn_astrolabe_brasshoop_staff'],
      signatureRelicOrGarmentIds: ['c9_sig_relic_openwork_astral_watch', 'c9_sig_relic_veinsilver_signet_band'],
    },
    worldPoolRewardIds: [
      'rew_rel_t3_ember_surface_signet',
      'rew_skl_t3_orchard_dual_grafting',
      'rew_afx_t3_companion_ward_echo',
    ],
    requirements: {
      biomeTags: ['lakeshore', 'birch_woodland', 'temperate_forest'],
      terrainTags: ['calm_basin', 'stone_jetty', 'canopy_trail'],
      ecologyTags: ['glow_fern', 'silver_trout'],
      npcRoleTags: ['sylvan_ephemeris_keeper', 'forest_archivist'],
      settlementNeeds: ['seasonal_almanac', 'canopy_light_balance'],
    },
    actors: [
      {
        actorSlotId: 'slot_ephemeris_keeper',
        npcId: 'npc_keeper_lyra',
        nameZh: '星历官莱拉',
        roleTag: 'sylvan_ephemeris_keeper',
        essential: true,
        livelihoodZh: '负责修订林盟农时星历与湖畔观星台透镜养护的学者。',
      },
    ],
    causes: [
      { causeId: 'cause_ivy_locked_stone_vault', layer: 'ecology_industry', summaryZh: '古藤穿入锁孔抱死石门，旧岁星历母本困于库内。' },
    ],
    clues: [
      {
        clueId: 'clue_c9_star_chart_ruined_tower',
        clueSiteAssetId: 'c9_clu_star_chart_ruined_tower',
        sourceKind: 'field_physical_evidence',
        labelZh: '星图残破望楼',
        observationZh: '望楼穹顶铜镜斜垂，每逢月升便将一道银光射向湖岸石盘。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_chained_vine_vault_door',
        clueSiteAssetId: 'c9_clu_chained_vine_vault_door',
        sourceKind: 'mechanism_trace',
        labelZh: '藤链封锁古门',
        observationZh: '石门铁链与粗壮活藤交缠，硬砍恐震塌门楣压毁库内星图羊皮卷。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_star_engraved_stone_dial',
        clueSiteAssetId: 'c9_clu_star_engraved_stone_dial',
        sourceKind: 'field_artifact',
        labelZh: '星图刻纹石盘',
        observationZh: '苔藓石盘外环刻着二十八宿槽位，唯独春分宿位缺了一枚脉银印戒导光。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_align_equinox_stardial_gentle_open',
        approach: 'astronomical_puzzle',
        labelZh: '对准春分星盘启门',
        summaryZh: '旋动刻纹石盘对准湖面星影解锁暗栓，毫发无伤取出古星历母本。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_eb_almanac_restored',
            operationKind: 'quest.branch.resolved',
            targetEntityId: 'quest_star_tower_codex',
            summaryZh: '林盟春耕秋收星历如期校订颁行。',
            payload: { branchId: 'equinox_dial_unlocked' },
          },
          {
            mutationId: 'mut_c9_eb_lyra_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_keeper_lyra',
            summaryZh: '莱拉夜间在望楼顶层向旅人开放观星讲席。',
            payload: { observatoryOpenNightly: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_rel_t3_ember_surface_signet',
            signatureAssetId: 'c9_sig_relic_openwork_astral_watch',
            linkedAffixId: 'afx_starlight_arc_relay',
            category: 'armor_relic',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_coax_living_vines_into_canopy_trellis',
        approach: 'horticulture_craft',
        labelZh: '引藤上架护书不损',
        summaryZh: '搭设桦木引藤廊架温和移开锁孔活藤，既保古藤生机又让书库重见天日。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_eb_vine_trellis_placed',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_mirrorlake_vine_arch',
            summaryZh: '望楼前化成翠绿藤廊读书亭。',
            payload: { structureId: 'living_vine_reading_arbor' },
          },
          {
            mutationId: 'mut_c9_eb_vault_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_star_tower_living_arbor',
            summaryZh: '护藤启库之举受林盟长老称道。',
            payload: { flagKey: 'star_vault_vine_arbor_preserved', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_skl_t3_orchard_dual_grafting',
            signatureAssetId: 'c9_sig_relic_veinsilver_signet_band',
            linkedAffixId: 'afx_hearth_purifying_circle',
            category: 'skill_art',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_disperse_refracted_flare_constructs',
        approach: 'tactical_expedition',
        labelZh: '破除失控折光守卫',
        summaryZh: '登上残楼顶层击散聚集透镜的躁动光灵，复位星象铜环并安靖夜林。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_eb_flare_warden_defeated',
            operationKind: 'boss.defeated',
            targetEntityId: 'boss_mirrorlake_prism_sentinel',
            summaryZh: '望楼顶层失控折光守卫散去，夜林恢复静谧。',
            payload: { domeLensStabilized: true },
          },
          {
            mutationId: 'mut_c9_eb_tower_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_mirrorlake_dome_pacified',
            summaryZh: '镜湖夜航灯标重新柔和点亮。',
            payload: { flagKey: 'mirrorlake_prism_dome_calm', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_afx_t3_companion_ward_echo',
            signatureAssetId: 'c9_wpn_astrolabe_brasshoop_staff',
            linkedAffixId: 'afx_amethyst_prism_refraction',
            category: 'rare_affix',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t3_c9_star_tower_codex',
    fallbackPolicies: [
      {
        fallbackId: 'fb_stone_dial_lunar_notch',
        whenActorSlotUnavailable: 'slot_ephemeris_keeper',
        replacementLeadZh: '星历官赴林盟议事时，石盘侧刻有春分对影基准线与引藤木桩图，旅人可自行操作启库。',
        preservesSolutionIds: [
          'sol_align_equinox_stardial_gentle_open',
          'sol_coax_living_vines_into_canopy_trellis',
        ],
      },
    ],
  },

  // 7. T3 Life (Copperanvil): 自沸药釜与雷琉坑
  {
    templateId: 'tpl_t3_boiling_cauldron_vitrified_kiln',
    familyId: 'fam_c9_copperanvil_fulgurite_cauldron',
    rarityTier: 3,
    branchAxis: 'life',
    worldPoolScoped: true,
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    polityAffinity: ['polity_copperanvil'],
    dilemmaArchetype: 'geothermal_cauldron_fulgurite_glaze',
    primaryNpcRole: 'wandering_glaze_apothecary',
    resolutionStructure: 'temper_glaze_decant_balm_cap_vent',
    nameKey: 'encounter.t3.boiling_cauldron_vitrified_kiln.name',
    nameZh: '自沸药釜与雷琉坑',
    summaryZh: '高原雷雨击出琉璃沙坑并引通微热地气，令荒野石灶上的铜药釜昼夜自沸不止。',
    c9AssetAnchors: {
      clueSitePackId: 'pack_c9_rare_encounter_clue_sites',
      clueSiteIds: [
        'c9_clu_boiling_alchemy_cauldron',
        'c9_clu_vitrified_lightning_pit',
        'c9_clu_warm_unattended_hearth',
      ],
      signatureWeaponIds: ['c9_wpn_rediron_flamegrain_halberd'],
      signatureRelicOrGarmentIds: ['c9_sig_relic_copperanvil_warmjade'],
    },
    worldPoolRewardIds: [
      'rew_ttl_t3_hundred_feast_chef',
      'rew_rel_t3_ember_surface_signet',
      'rew_afx_t3_companion_ward_echo',
    ],
    requirements: {
      biomeTags: ['highland_steppe', 'arid_basin', 'quarry_slope'],
      terrainTags: ['wind_plateau', 'kiln_terrace', 'caravan_yard'],
      ecologyTags: ['mineral_seep', 'alpine_gentian'],
      npcRoleTags: ['wandering_glaze_apothecary', 'kiln_potter'],
      settlementNeeds: ['heatproof_pottery', 'miner_joint_salve'],
    },
    actors: [
      {
        actorSlotId: 'slot_glaze_apothecary',
        npcId: 'npc_apothecary_doran',
        nameZh: '游方药陶匠多兰',
        roleTag: 'wandering_glaze_apothecary',
        essential: true,
        livelihoodZh: '擅长以高原矿砂烧制耐火药瓮并熬制护骨温膏的行脚匠人。',
      },
    ],
    causes: [
      { causeId: 'cause_lightning_opened_warm_vent', layer: 'terrain_climate', summaryZh: '雷击熔砂结成琉璃管直通浅层温气，药釜久沸恐干裂挥发。' },
    ],
    clues: [
      {
        clueId: 'clue_c9_boiling_alchemy_cauldron',
        clueSiteAssetId: 'c9_clu_boiling_alchemy_cauldron',
        sourceKind: 'field_artifact',
        labelZh: '自沸荒野药釜',
        observationZh: '灶下并无柴火，釜中龙胆草与矿泉却咕嘟翻滚散出清苦药香。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_vitrified_lightning_pit',
        clueSiteAssetId: 'c9_clu_vitrified_lightning_pit',
        sourceKind: 'field_physical_evidence',
        labelZh: '琉璃雷击沙坑',
        observationZh: '十步外沙坑凝结着树枝状半透雷琉璃，中心细孔正往外冒稳恒暖风。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_warm_unattended_hearth',
        clueSiteAssetId: 'c9_clu_warm_unattended_hearth',
        sourceKind: 'mechanism_trace',
        labelZh: '余温无人石灶',
        observationZh: '石灶旁摆着半筐未上釉的粗陶药罐与一张缺了耐火硅砂的釉方。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_grind_fulgurite_for_crackproof_glaze',
        approach: 'ceramic_mastery',
        labelZh: '研雷琉砂烧制耐热釉',
        summaryZh: '采雷击琉璃细研入釉，借稳恒地气烧成永不炸裂的耐火药陶瓮。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ca_fulgurite_pottery_stock',
            operationKind: 'merchant.stock.changed',
            targetEntityId: 'market_galesteppe_caravan',
            summaryZh: '高原驿集市新增雷琉耐火砂锅与行军保温瓮。',
            payload: { specialtyWare: 'fulgurite_glazed_crock' },
          },
          {
            mutationId: 'mut_c9_ca_kiln_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_copperanvil_fulgurite_glaze',
            summaryZh: '雷琉耐热釉方传遍岩窑陶坊。',
            payload: { flagKey: 'fulgurite_glaze_mastered', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_ttl_t3_hundred_feast_chef',
            signatureAssetId: 'c9_sig_relic_copperanvil_warmjade',
            linkedAffixId: 'afx_kiln_steady_ember_preserve',
            category: 'title',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_decant_mineral_salve_for_quarry_crews',
        approach: 'community_aid',
        labelZh: '分装温矿药膏济矿工',
        summaryZh: '趁药力最醇将自沸温膏分装封蜡，送往采石坡治愈矿工冬日冻伤。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ca_quarry_prosperity',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_galesteppe_post',
            summaryZh: '温矿护骨膏令高原驮队与矿工安度寒冬。',
            payload: { prosperityState: 'thriving' },
          },
          {
            mutationId: 'mut_c9_ca_doran_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_apothecary_doran',
            summaryZh: '多兰在苍风驿搭起常设温膏义诊棚。',
            payload: { clinicActive: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_rel_t3_ember_surface_signet',
            signatureAssetId: 'c9_sig_relic_copperanvil_warmjade',
            linkedAffixId: 'afx_hearth_purifying_circle',
            category: 'armor_relic',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_cap_volatile_sulfur_pocket_with_iron_hood',
        approach: 'infrastructure_craft',
        labelZh: '镇封躁动火脉防喷溅',
        summaryZh: '锻造带阀门的铸铁导气罩稳住地气喷口，改造成过往商旅皆可温食的公用暖灶。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_ca_public_hearth_placed',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_steppe_public_warm_hearth',
            summaryZh: '荒野地气口建成安全的商道公用暖灶亭。',
            payload: { structureId: 'steppe_geothermal_hearth' },
          },
          {
            mutationId: 'mut_c9_ca_hearth_branch',
            operationKind: 'quest.branch.resolved',
            targetEntityId: 'quest_boiling_cauldron_vent',
            summaryZh: '地气喷口完成稳压改造。',
            payload: { branchId: 'regulated_public_hearth' },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_afx_t3_companion_ward_echo',
            signatureAssetId: 'c9_wpn_rediron_flamegrain_halberd',
            linkedAffixId: 'afx_leyline_stone_anchor',
            category: 'rare_affix',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t3_c9_boiling_cauldron_kiln',
    fallbackPolicies: [
      {
        fallbackId: 'fb_stone_hearth_glaze_recipe_slate',
        whenActorSlotUnavailable: 'slot_glaze_apothecary',
        replacementLeadZh: '药陶匠采药未返时，石灶青石板压着釉料配比与分装陶罐，旅人可照方收膏或护灶。',
        preservesSolutionIds: [
          'sol_grind_fulgurite_for_crackproof_glaze',
          'sol_decant_mineral_salve_for_quarry_crews',
        ],
      },
    ],
  },

  // 8. T3 Adventure (Ironthorn): 插石古剑与折旗营
  {
    templateId: 'tpl_t3_unrusted_blade_snapped_banner',
    familyId: 'fam_c9_ironthorn_banner_oathstone',
    rarityTier: 3,
    branchAxis: 'adventure',
    worldPoolScoped: true,
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    polityAffinity: ['polity_ironthorn'],
    dilemmaArchetype: 'forgotten_rearguard_ceasefire_marker',
    primaryNpcRole: 'border_chronicle_herald',
    resolutionStructure: 'unseal_roster_rebuild_waypost_clear_ravine',
    nameKey: 'encounter.t3.unrusted_blade_snapped_banner.name',
    nameZh: '插石古剑与折旗营',
    summaryZh: '苍狼砾石原涸溪畔现出一座折旗荒营与插石不锈的青纹古剑，铁盖暗窖封存着昔年停战信物。',
    c9AssetAnchors: {
      clueSitePackId: 'pack_c9_rare_encounter_clue_sites',
      clueSiteIds: [
        'c9_clu_unrusted_stone_blade',
        'c9_clu_snapped_banner_camp',
        'c9_clu_arrow_riddled_signpost',
        'c9_clu_dry_riverbed_trapdoor',
      ],
      signatureWeaponIds: ['c9_wpn_frostpass_armorbreak_pike', 'c9_wpn_rediron_flamegrain_halberd'],
      signatureRelicOrGarmentIds: ['c9_sig_relic_veinsilver_signet_band'],
    },
    worldPoolRewardIds: [
      'rew_rel_t3_ember_surface_signet',
      'rew_afx_t3_companion_ward_echo',
      'rew_wpn_t3_saltflat_glassray_spear',
    ],
    requirements: {
      biomeTags: ['highland_steppe', 'boreal_forest', 'snow_pass'],
      terrainTags: ['scree_plain', 'beacon_knoll', 'hunter_trail'],
      ecologyTags: ['steppe_bison', 'timber_wolf'],
      npcRoleTags: ['border_chronicle_herald', 'veteran_quartermaster'],
      settlementNeeds: ['border_wayfinding', 'fallen_remembrance'],
    },
    actors: [
      {
        actorSlotId: 'slot_chronicle_herald',
        npcId: 'npc_herald_kestrel',
        nameZh: '边志史官凯斯',
        roleTag: 'border_chronicle_herald',
        essential: true,
        livelihoodZh: '寻访北境旧哨站核录停战盟约与戍边名录的修史官。',
      },
    ],
    causes: [
      { causeId: 'cause_drought_exposed_bed_cellar', layer: 'terrain_climate', summaryZh: '溪流改道露出河床暗窖铁盖，昔年殿后斥候封存的盟书重现天日。' },
    ],
    clues: [
      {
        clueId: 'clue_c9_unrusted_stone_blade',
        clueSiteAssetId: 'c9_clu_unrusted_stone_blade',
        sourceKind: 'field_artifact',
        labelZh: '插石青纹古剑',
        observationZh: '砾石墩顶深插一柄青纹剑，剑格朝向正指干涸溪湾。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_snapped_banner_camp',
        clueSiteAssetId: 'c9_clu_snapped_banner_camp',
        sourceKind: 'field_physical_evidence',
        labelZh: '折旗荒弃营地',
        observationZh: '残破营帐石圈整洁有序，并非溃败逃散而是奉命掩护撤离后主动封营。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_arrow_riddled_signpost',
        clueSiteAssetId: 'c9_clu_arrow_riddled_signpost',
        sourceKind: 'field_physical_evidence',
        labelZh: '攒箭旧指路牌',
        observationZh: '木牌背面用炭笔刻着暗窖开启口令与避风驿方位。',
        leadsToStage: 'investigation',
        bypassesDialogueOrder: true,
      },
      {
        clueId: 'clue_c9_dry_riverbed_trapdoor',
        clueSiteAssetId: 'c9_clu_dry_riverbed_trapdoor',
        sourceKind: 'mechanism_trace',
        labelZh: '涸溪暗窖铁盖',
        observationZh: '河卵石间露出一扇蜡封铁活门，锁鼻印着与古剑一致的青纹徽记。',
        leadsToStage: 'climax',
        bypassesDialogueOrder: true,
      },
    ],
    solutions: [
      {
        solutionId: 'sol_unseal_cellar_roster_and_return_keepsakes',
        approach: 'historical_restoration',
        labelZh: '启窖核名归还遗物',
        summaryZh: '按木牌口令开启蜡封暗窖，将完好无损的停战盟册与铜铭牌送归南关故人。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_it_roster_branch',
            operationKind: 'quest.branch.resolved',
            targetEntityId: 'quest_ironthorn_banner_roster',
            summaryZh: '殿后斥候全员清名入册，家属获颁抚恤荣誉。',
            payload: { branchId: 'keepsakes_returned_with_honor' },
          },
          {
            mutationId: 'mut_c9_it_kestrel_schedule',
            operationKind: 'npc.schedule.changed',
            targetEntityId: 'npc_herald_kestrel',
            summaryZh: '凯斯在南关驿设馆陈列北境和平盟册。',
            payload: { archiveExhibitOpen: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_rel_t3_ember_surface_signet',
            signatureAssetId: 'c9_sig_relic_veinsilver_signet_band',
            linkedAffixId: 'afx_bastion_counter_pulse',
            category: 'armor_relic',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_reerect_waypost_as_shelter_relay',
        approach: 'infrastructure_craft',
        labelZh: '重立指路碑辟避风站',
        summaryZh: '以荒营石圈与暗窖干燥储仓为基础筑起砾石原避风歇脚站，便利往来行商。',
        isCombatRoute: false,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_it_shelter_placed',
            operationKind: 'plot.object.placed',
            targetEntityId: 'landmark_wolftrack_wind_shelter',
            summaryZh: '砾石原新添石砌避风站与清晰指路木碑。',
            payload: { structureId: 'steppe_wayfarer_shelter' },
          },
          {
            mutationId: 'mut_c9_it_waypost_flag',
            operationKind: 'world.flag.set',
            targetEntityId: 'flag_wolftrack_waypost_rebuilt',
            summaryZh: '北境商道风雪迷途事故大减。',
            payload: { flagKey: 'wolftrack_shelter_relay_active', value: true },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_afx_t3_companion_ward_echo',
            signatureAssetId: 'c9_sig_relic_veinsilver_signet_band',
            linkedAffixId: 'afx_frost_ridge_bastion_ward',
            category: 'rare_affix',
            grantScope: 'per_player',
            provenanceClass: 'regional_notable',
          },
        ],
      },
      {
        solutionId: 'sol_drive_off_scavenger_pack_from_ravine',
        approach: 'tactical_patrol',
        labelZh: '肃清涸溪盘踞掠食群',
        summaryZh: '击退借涸溪伏击商队的荒原恶狼群，拔出护营长兵重开砾石捷径。',
        isCombatRoute: true,
        requiresTwistPolarity: null,
        requiresTwistTags: [],
        minCluesRequired: 1,
        worldMutations: [
          {
            mutationId: 'mut_c9_it_ravine_pack_defeated',
            operationKind: 'boss.defeated',
            targetEntityId: 'boss_drybed_scavenger_leader',
            summaryZh: '涸溪伏击狼群被肃清，砾石近道恢复畅通。',
            payload: { shortcutReopened: true },
          },
          {
            mutationId: 'mut_c9_it_southgate_prosperity',
            operationKind: 'settlement.prosperity.changed',
            targetEntityId: 'settlement_southgate_post',
            summaryZh: '近道重开令铁荆南关驿皮毛货流回暖。',
            payload: { prosperityState: 'thriving' },
          },
        ],
        rewardBindings: [
          {
            rewardSlotId: 'slot_primary',
            rewardDefinitionId: 'rew_wpn_t3_saltflat_glassray_spear',
            signatureAssetId: 'c9_wpn_frostpass_armorbreak_pike',
            linkedAffixId: 'afx_carapace_joint_sunder',
            category: 'weapon',
            grantScope: 'world',
            provenanceClass: 'world_unique',
          },
        ],
      },
    ],
    rewardPoolId: 'pool_t3_c9_unrusted_blade_banner',
    fallbackPolicies: [
      {
        fallbackId: 'fb_signpost_cipher_wax_seal',
        whenActorSlotUnavailable: 'slot_chronicle_herald',
        replacementLeadZh: '史官在南关编纂档案时，指路牌背面的暗窖口令与驿站收件匣可直接完成盟册归档。',
        preservesSolutionIds: [
          'sol_unseal_cellar_roster_and_return_keepsakes',
          'sol_reerect_waypost_as_shelter_relay',
        ],
      },
    ],
  },
]);

export const DEFAULT_RARE_ENCOUNTER_TEMPLATES = deepFreeze([
  ...T4_HEIRLOOM_TEMPLATES,
  ...C9_WORLD_POOL_EPIC_TEMPLATES.filter((t) => t.rarityTier === 4),
  ...T3_EPIC_TEMPLATES,
  ...C9_WORLD_POOL_EPIC_TEMPLATES.filter((t) => t.rarityTier === 3),
  ...T2_RARE_TEMPLATES,
  ...T1_UNCOMMON_TEMPLATES,
  ...T0_COMMON_TEMPLATES,
]);

/**
 * Computes a stable, deterministic catalog content digest for `WorldRarityState.candidateCatalogHash`.
 *
 * @param {ReadonlyArray<object>} [templates=DEFAULT_RARE_ENCOUNTER_TEMPLATES]
 * @returns {string}
 */
export function computeEncounterCatalogHash(templates = DEFAULT_RARE_ENCOUNTER_TEMPLATES) {
  const canonicalSummary = [...templates]
    .sort((a, b) => String(a.templateId).localeCompare(String(b.templateId)))
    .map(
      (t) =>
        `${t.templateId}:${t.familyId}:T${t.rarityTier}:${t.branchAxis}:${(t.clues || []).length}:${(t.solutions || []).length}`
    )
    .join('|');
  return computeDeterministicHash128(`cinder:rare_encounter_catalog:v${RARE_ENCOUNTER_CATALOG_VERSION}:${canonicalSummary}`);
}

/**
 * Validates an encounter template against ASTRA Section 2.4 design minimums:
 * - T2: >= 2 clues, >= 2 solutions, >= 1 worldMutation
 * - T3: >= 3 clues, >= 3 solutions, >= 2 worldMutations, mandatory fallbackPolicies
 * - T4: >= 3 clues (3-5), >= 3 solutions, >= 3 worldMutations, mandatory fallbackPolicies
 * - Non-combat parity: combat must never be the sole solution on T2-T4 templates.
 */
export function validateRareEncounterTemplate(template) {
  const errors = [];
  const push = (path, code, message) => errors.push(Object.freeze({ path, code, message }));

  if (!template || typeof template !== 'object') {
    push('template', 'INVALID_TEMPLATE', 'Encounter template must be an object');
    return Object.freeze({ ok: false, valid: false, errors: Object.freeze(errors) });
  }

  const tier = Number(template.rarityTier);
  if (!ENCOUNTER_TIER_IDS.includes(tier)) {
    push('rarityTier', 'INVALID_RARITY_TIER', `rarityTier must be 0..4 (got ${String(template.rarityTier)})`);
  }
  if (typeof template.templateId !== 'string' || !template.templateId.trim()) {
    push('templateId', 'MISSING_TEMPLATE_ID', 'templateId is required');
  }
  if (typeof template.familyId !== 'string' || !template.familyId.trim()) {
    push('familyId', 'MISSING_FAMILY_ID', 'familyId is required');
  }
  if (!['life', 'adventure', 'hybrid'].includes(template.branchAxis)) {
    push('branchAxis', 'INVALID_BRANCH_AXIS', 'branchAxis must be life, adventure, or hybrid');
  }

  const clues = Array.isArray(template.clues) ? template.clues : [];
  const solutions = Array.isArray(template.solutions) ? template.solutions : [];
  const fallbacks = Array.isArray(template.fallbackPolicies) ? template.fallbackPolicies : [];

  const minClues = tier >= 3 ? 3 : tier === 2 ? 2 : 1;
  if (clues.length < minClues) {
    push('clues', 'INSUFFICIENT_CLUES', `Tier ${tier} requires at least ${minClues} independent clues (got ${clues.length})`);
  }

  const minSolutions = tier >= 3 ? 3 : tier === 2 ? 2 : 1;
  if (solutions.length < minSolutions) {
    push(
      'solutions',
      'INSUFFICIENT_SOLUTIONS',
      `Tier ${tier} requires at least ${minSolutions} distinct solutions (got ${solutions.length})`
    );
  }

  if (tier >= 2 && solutions.length > 0) {
    const nonCombatCount = solutions.filter((s) => !s.isCombatRoute).length;
    if (nonCombatCount === 0) {
      push('solutions', 'COMBAT_MONOPOLY_FORBIDDEN', 'T2-T4 encounters must include non-combat resolution paths');
    }
  }

  if (tier >= 3 && fallbacks.length === 0) {
    push('fallbackPolicies', 'MISSING_FALLBACK_POLICY', `Tier ${tier} encounters require key-NPC fallbackPolicies`);
  }

  if (tier >= 3) {
    const minMutations = tier === 4 ? 3 : 2;
    for (let i = 0; i < solutions.length; i += 1) {
      const mutCount = Array.isArray(solutions[i]?.worldMutations) ? solutions[i].worldMutations.length : 0;
      if (mutCount < minMutations) {
        push(
          `solutions[${i}].worldMutations`,
          'INSUFFICIENT_WORLD_MUTATIONS',
          `Tier ${tier} solution "${solutions[i]?.solutionId}" requires >= ${minMutations} observable worldMutations (got ${mutCount})`
        );
      }
    }
  }

  return Object.freeze({
    ok: errors.length === 0,
    valid: errors.length === 0,
    errors: Object.freeze(errors),
  });
}

/**
 * Immutable read-only lookup index for Rare Encounter Templates.
 */
export class RareEncounterCatalog {
  /**
   * @param {ReadonlyArray<object>} [templates=DEFAULT_RARE_ENCOUNTER_TEMPLATES]
   */
  constructor(templates = DEFAULT_RARE_ENCOUNTER_TEMPLATES) {
    if (!Array.isArray(templates) || templates.length === 0) {
      throw new TypeError('RareEncounterCatalog requires a non-empty array of templates');
    }
    this._byId = new Map();
    this._byTier = new Map(ENCOUNTER_TIER_IDS.map((t) => [t, []]));
    this._byFamily = new Map();

    for (const raw of templates) {
      const check = validateRareEncounterTemplate(raw);
      if (!check.valid) {
        const msg = check.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
        throw new RangeError(`Invalid encounter template "${raw?.templateId}": ${msg}`);
      }
      if (this._byId.has(raw.templateId)) {
        throw new RangeError(`Duplicate encounter templateId "${raw.templateId}"`);
      }
      const frozen = deepFreeze(raw);
      this._byId.set(frozen.templateId, frozen);
      this._byTier.get(frozen.rarityTier).push(frozen);
      if (!this._byFamily.has(frozen.familyId)) {
        this._byFamily.set(frozen.familyId, []);
      }
      this._byFamily.get(frozen.familyId).push(frozen);
    }

    this._all = Object.freeze(Array.from(this._byId.values()));
    this._catalogHash = computeEncounterCatalogHash(this._all);
  }

  get catalogHash() {
    return this._catalogHash;
  }

  get size() {
    return this._all.length;
  }

  listAll() {
    return this._all;
  }

  getTemplate(templateId) {
    if (typeof templateId !== 'string') return null;
    return this._byId.get(templateId.trim()) ?? null;
  }

  listByTier(tier, filter = {}) {
    const list = this._byTier.get(Number(tier)) || [];
    const normPolity = filter.polityId ? normalizePolityId(filter.polityId) : null;
    const axis = filter.branchAxis || null;
    const disabledSet = Array.isArray(filter.disabledFamilyIds) ? new Set(filter.disabledFamilyIds) : null;

    return Object.freeze(
      list.filter((tpl) => {
        if (disabledSet && disabledSet.has(tpl.familyId)) return false;
        if (axis && tpl.branchAxis !== axis) return false;
        if (normPolity && !tpl.polityAffinity.includes(normPolity)) return false;
        return true;
      })
    );
  }

  listByFamily(familyId) {
    return Object.freeze([...(this._byFamily.get(familyId) || [])]);
  }

  listWorldPoolScoped(filter = {}) {
    const normPolity = filter.polityId ? normalizePolityId(filter.polityId) : null;
    const axis = filter.branchAxis || null;
    const tier = filter.rarityTier !== undefined ? Number(filter.rarityTier) : null;
    return Object.freeze(
      this._all.filter((tpl) => {
        if (tpl.worldPoolScoped !== true) return false;
        if (tier !== null && tpl.rarityTier !== tier) return false;
        if (axis && tpl.branchAxis !== axis) return false;
        if (normPolity && !tpl.polityAffinity.includes(normPolity)) return false;
        return true;
      })
    );
  }

  /**
   * Filters encounter templates against a single world's WorldLootAvailability subset
   * without ever exposing total catalog denominators or unlit checklist slots.
   */
  listAvailableForWorld(worldLootAvailability, filter = {}) {
    const onlyWorldPoolScoped = filter.onlyWorldPoolScoped === true;
    const normPolity = filter.polityId ? normalizePolityId(filter.polityId) : null;
    const axis = filter.branchAxis || null;
    const tier = filter.rarityTier !== undefined ? Number(filter.rarityTier) : null;

    return Object.freeze(
      this._all.filter((tpl) => {
        if (onlyWorldPoolScoped && tpl.worldPoolScoped !== true) return false;
        if (tier !== null && tpl.rarityTier !== tier) return false;
        if (axis && tpl.branchAxis !== axis) return false;
        if (normPolity && !tpl.polityAffinity.includes(normPolity)) return false;
        return isEncounterAvailableInWorldPool(tpl, worldLootAvailability);
      })
    );
  }
}

/**
 * Evaluates whether a worldPoolScoped T3/T4 encounter belongs to the given single-world
 * availability pool (combining WorldLootAvailability reward membership and deterministic
 * world digest selection so every world seed offers a distinct, trade-complementary subset).
 */
export function isEncounterAvailableInWorldPool(template, worldLootAvailability) {
  if (!template || typeof template !== 'object') return false;
  if (template.worldPoolScoped !== true) return true;
  if (!worldLootAvailability || typeof worldLootAvailability !== 'object') return false;

  const digest = String(
    worldLootAvailability.originWorldDigest || worldLootAvailability.worldId || ''
  ).trim();
  if (!digest) return false;

  const poolRewards = Array.isArray(template.worldPoolRewardIds)
    ? template.worldPoolRewardIds
    : (template.solutions || []).flatMap((s) =>
        (s.rewardBindings || []).map((b) => b.rewardDefinitionId)
      );
  const matchingRewards = filterRewardsForWorld(worldLootAvailability, poolRewards);
  const hasRewardMatch =
    matchingRewards.length > 0 ||
    poolRewards.some((id) => isRewardAvailableInWorld(worldLootAvailability, id));

  const rollHex = computeDeterministicHash128(
    `cinder:world_encounter_pool:v1:${digest}:${template.templateId}`
  );
  const roll = (parseInt(rollHex.slice(0, 8), 16) >>> 0) / 4294967296;
  const threshold = hasRewardMatch ? 0.65 : 0.3;
  return roll < threshold;
}

/**
 * Formats an experienced encounter outcome into a pure personal travel journal view
 * compliant with DiscoveryJournalRules (strictly 0 checklist denominators or unlit slots).
 */
export function buildEncounterPersonalJournalView(experiencedRecords = [], options = {}) {
  const journalEntries = experiencedRecords.map((rec, index) => ({
    entryId: rec.entryId || `enc_jrn_${index + 1}`,
    category: 'encounters_experienced',
    experienced: true,
    titleZh: rec.titleZh || rec.nameZh || '旅途奇遇纪事',
    noteZh: rec.noteZh || rec.summaryZh || '在旅途中亲历并妥善化解了一桩地方奇遇。',
    regionNameZh: rec.regionNameZh || '边境旅途',
    recordedAtGameDay: Number.isFinite(rec.recordedAtGameDay) ? rec.recordedAtGameDay : 1,
    outcomeLabelZh: rec.outcomeLabelZh || '已亲历结案',
  }));
  const view = buildPersonalTravelJournalView(journalEntries, options);
  const check = assertNoChecklistLeak(view);
  if (!check.ok) {
    throw new Error(`Checklist leak detected in encounter journal view: ${check.violations.join('; ')}`);
  }
  return view;
}

export function createDefaultRareEncounterCatalog() {
  return new RareEncounterCatalog(DEFAULT_RARE_ENCOUNTER_TEMPLATES);
}
