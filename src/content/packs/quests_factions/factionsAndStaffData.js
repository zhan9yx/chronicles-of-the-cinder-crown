/**
 * @file src/content/packs/quests_factions/factionsAndStaffData.js
 * Group C (5 Cross-Region Faction Territories & Patrol Caravan Networks: 4 preserved `c2_qf_faction_*`
 * + 1 new `c5_qf_faction_free_road_wardens_banner`, FactionTerritoryBase) and Group D (7 Hired NPC
 * Premises Staff Contracts: 6 preserved `c2_qf_staff_*` + 1 new `c5_qf_staff_town_lantern_night_watchman`
 * at 9 GP/day with brass gong stand, HiredNpcStaffContractBase, zero raw affinity number exposure)
 * for Track C C2-10 & Round C5 C5-06 (`quests_factions`).
 */

import {
  FactionTerritoryBase,
  HiredNpcStaffContractBase,
  HIRED_NPC_STAFF_ROLES,
} from '../../../registry/PolymorphicBaseClasses.js';
import { createGroundedPropDescriptor } from './questsAndSagaData.js';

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

/* ============================================================================
 * Group C: 5 Cross-Region Faction Territories & Patrol Caravan Networks
 * ========================================================================== */

const RAW_FACTION_TERRITORY_SPECS = Object.freeze([
  // C1. 万象行者与测绘冒险公会
  Object.freeze({
    id: 'c2_qf_faction_wayfarer_cartographer_guild',
    name: '万象行者与测绘冒险公会',
    nameEn: 'Wayfarer and Cartographer Adventurers Guild',
    lore:
      '总舵设于碎石水车峡谷驿并辐射鸦冠边城与金穗风车庄园的跨国冒险与舆图公会。麾下测绘游骑兵与驿道护送商队日夜巡行地表要道及浅层迷宫入口，以实测星图与悬赏铁牌维系各地互通。',
    philosophy: '丈量未知山海，守护四方驿路，凭实绩与信义授牌。',
    bannerColorHex: 0xc5a059,
    capitalSettlementId: 'anchor_mill_gorge',
    controlledSettlementIds: [
      'anchor_mill_gorge',
      'anchor_high_town',
      'settlement_goldensheaf_windmill',
    ],
    territoryCenters: [
      { x: 0.0, z: 0.0, radius: 92.0 },
      { x: 160.0, z: -94.0, radius: 84.0 },
    ],
    initialStanding: 15,
    allies: [
      'c2_qf_faction_deepforge_artificer_consortium',
      'c2_qf_faction_emerald_mist_wardens',
      'c5_qf_faction_free_road_wardens_banner',
    ],
    rivals: ['cinder_crown_cabal'],
    patrolRoutes: [
      {
        id: 'patrol_wayfarer_gorge_to_windmill',
        label: '峡谷驿至麦浪农庄测绘护商巡逻线',
        waypoints: [
          { x: 0.0, z: 0.0 },
          { x: 44.0, z: -14.0 },
          { x: 88.0, z: -28.0 },
        ],
        archetype: 'wayfarer_surveyor_escort',
        unitCount: 4,
      },
      {
        id: 'patrol_wayfarer_windmill_to_hightown',
        label: '麦浪农庄至鸦冠高城星历驿车线',
        waypoints: [
          { x: 88.0, z: -28.0 },
          { x: 126.0, z: -60.0 },
          { x: 160.0, z: -94.0 },
        ],
        archetype: 'wayfarer_mounted_outrider',
        unitCount: 5,
      },
    ],
    rankRewards: [
      {
        standingThreshold: 25,
        rankTitleZh: '青铜测绘行者',
        rewardItemId: 'wayfarer_bronze_compass_plate',
      },
      {
        standingThreshold: 50,
        rankTitleZh: '白银舆图执事',
        rewardItemId: 'wayfarer_silver_cartographer_cloak',
      },
      {
        standingThreshold: 75,
        rankTitleZh: '秘银星轨督察',
        rewardItemId: 'wayfarer_mithril_waystone_seal',
      },
    ],
    tags: ['faction_territory', 'banner_stand', 'wayfarer_guild', 'cartographer', 'patrol_network'],
    palette: {
      layer0PrimaryHex: 0x614730,
      layer0SecondaryHex: 0x6b7280,
      layer0TrimHex: 0x3d2e20,
      layer0MossHex: 0x4b6943,
      layer1PrimaryHex: 0x8a6d3b,
      layer1SecondaryHex: 0xd4aa50,
      layer1WaxHex: 0xc22226,
      layer1DetailHex: 0xf5e2a8,
    },
  }),

  // C2. 南洋灰港六海自由商团
  Object.freeze({
    id: 'c2_qf_faction_southern_free_maritime_syndicate',
    name: '南洋灰港六海自由商团',
    nameEn: 'Southern Greyharbor Six-Seas Free Maritime Syndicate',
    lore:
      '掌控南洋灰港渡镇与近海诸湾航运的自由海商联合会。以重帆护航编队与河湾税栈巡逻队保障香料、柚木、黑珍珠与深海渔获流通，严厉清剿私掠叛船。',
    philosophy: '潮汐所至皆为自由商路，契约与航保高于王权苛税。',
    bannerColorHex: 0x3b6e7d,
    capitalSettlementId: 'settlement_greyhaven_port',
    controlledSettlementIds: ['settlement_greyhaven_port', 'settlement_blackwake_cove'],
    territoryCenters: [
      { x: -210.0, z: 45.0, radius: 98.0 },
      { x: -285.0, z: 95.0, radius: 74.0 },
    ],
    initialStanding: 10,
    allies: ['c2_qf_faction_wayfarer_cartographer_guild'],
    rivals: ['blackwake_mutineer_corsairs'],
    patrolRoutes: [
      {
        id: 'patrol_maritime_harbor_to_blackwake',
        label: '灰港主栈桥至暗湾外礁缉私巡航线',
        waypoints: [
          { x: -210.0, z: 45.0 },
          { x: -248.0, z: 70.0 },
          { x: -285.0, z: 95.0 },
        ],
        archetype: 'greyharbor_marine_cutlass_guard',
        unitCount: 5,
      },
      {
        id: 'patrol_maritime_river_caravan_road',
        label: '灰港河湾香料陆运大蓬车线',
        waypoints: [
          { x: -210.0, z: 45.0 },
          { x: -152.0, z: 32.0 },
          { x: -96.0, z: 18.0 },
        ],
        archetype: 'syndicate_spice_wagon_convoy',
        unitCount: 4,
      },
    ],
    rankRewards: [
      {
        standingThreshold: 25,
        rankTitleZh: '潮汐准入海商',
        rewardItemId: 'syndicate_wharf_berth_token',
      },
      {
        standingThreshold: 50,
        rankTitleZh: '六海护航船东',
        rewardItemId: 'syndicate_admiral_stormcoat',
      },
      {
        standingThreshold: 75,
        rankTitleZh: '南十字黄金执政',
        rewardItemId: 'syndicate_southern_cross_charter',
      },
    ],
    tags: ['faction_territory', 'banner_stand', 'greyharbor', 'maritime_syndicate', 'patrol_network'],
    palette: {
      layer0PrimaryHex: 0x573e2b,
      layer0SecondaryHex: 0x58666e,
      layer0TrimHex: 0x38281c,
      layer0MossHex: 0x3f6659,
      layer1PrimaryHex: 0x2f687a,
      layer1SecondaryHex: 0xd4a64a,
      layer1WaxHex: 0xbf2228,
      layer1DetailHex: 0xf2e4bf,
    },
  }),

  // C3. 深炉矮人与考工联合矿业同盟
  Object.freeze({
    id: 'c2_qf_faction_deepforge_artificer_consortium',
    name: '深炉矮人与考工联合矿业同盟',
    nameEn: 'Deepforge Dwarven and Clockwork Artificer Mining Consortium',
    lore:
      '由铜砧矮人山岳联邦宗师工坊与发条遗迹考工学会缔结的重工同盟。运营山岳齿轮矿车索道与披甲精金押运队，向各大城邦供应耐火建材、高炉钢甲与精密机械构件。',
    philosophy: '千锤百炼不欺毫厘，以深炉真钢与精密齿轮铸就文明脊梁。',
    bannerColorHex: 0xc28b42,
    capitalSettlementId: 'settlement_copperanvil_hold',
    controlledSettlementIds: ['settlement_copperanvil_hold', 'settlement_frostridge_crag'],
    territoryCenters: [
      { x: -195.0, z: -215.0, radius: 96.0 },
      { x: -148.0, z: -156.0, radius: 68.0 },
    ],
    initialStanding: 12,
    allies: ['c2_qf_faction_wayfarer_cartographer_guild'],
    rivals: ['duergar_slag_raiders'],
    patrolRoutes: [
      {
        id: 'patrol_deepforge_copperanvil_to_frostridge',
        label: '铜砧深炉至霜脊断崖重甲矿车护送线',
        waypoints: [
          { x: -195.0, z: -215.0 },
          { x: -172.0, z: -186.0 },
          { x: -148.0, z: -156.0 },
        ],
        archetype: 'copperanvil_ironclad_cog_guard',
        unitCount: 6,
      },
      {
        id: 'patrol_deepforge_goblin_pass_sweep',
        label: '断桥山口矿脉清障巡防线',
        waypoints: [
          { x: -195.0, z: -215.0 },
          { x: -154.0, z: -152.0 },
          { x: -113.0, z: -90.0 },
        ],
        archetype: 'consortium_clockwork_sapper_squad',
        unitCount: 4,
      },
    ],
    rankRewards: [
      {
        standingThreshold: 25,
        rankTitleZh: '黑铁认许匠徒',
        rewardItemId: 'deepforge_tempered_tongs_badge',
      },
      {
        standingThreshold: 50,
        rankTitleZh: '黄铜齿轮监造',
        rewardItemId: 'deepforge_fireproof_forge_apron',
      },
      {
        standingThreshold: 75,
        rankTitleZh: '秘银深炉长老友邦',
        rewardItemId: 'deepforge_mithril_anvil_charter',
      },
    ],
    tags: ['faction_territory', 'banner_stand', 'copperanvil', 'clockwork', 'patrol_network'],
    palette: {
      layer0PrimaryHex: 0x523e2e,
      layer0SecondaryHex: 0x4c5059,
      layer0TrimHex: 0x33271d,
      layer0MossHex: 0x4d6147,
      layer1PrimaryHex: 0x8a482d,
      layer1SecondaryHex: 0xd9a14e,
      layer1WaxHex: 0xc22224,
      layer1DetailHex: 0xf7d794,
    },
  }),

  // C4. 翠环与雾沼自然守望结社
  Object.freeze({
    id: 'c2_qf_faction_emerald_mist_wardens',
    name: '翠环与雾沼自然守望结社',
    nameEn: 'Emerald Bough and Mistfen Natural Wardens Circle',
    lore:
      '翠环精灵古盟巡林客与雾沼百草药师结社共建的生态守望网络。常年巡护翡翠林地圣环与南境湿地药圃，采集奇花异草配制防疫药膳，并封堵腐化裂隙瘴气外溢。',
    philosophy: '万物枯荣自有法度，护佑林泉生机即是护佑众生性命。',
    bannerColorHex: 0x4d7c5e,
    capitalSettlementId: 'settlement_emerald_grove',
    controlledSettlementIds: ['settlement_emerald_grove'],
    territoryCenters: [
      { x: -74.0, z: 168.0, radius: 92.0 },
      { x: -18.0, z: 218.0, radius: 70.0 },
    ],
    initialStanding: 12,
    allies: ['c2_qf_faction_wayfarer_cartographer_guild'],
    rivals: ['blighted_rift_cultists'],
    patrolRoutes: [
      {
        id: 'patrol_wardens_grove_to_mistfen',
        label: '翡翠林地至雾沼百草庐采药护林线',
        waypoints: [
          { x: -74.0, z: 168.0 },
          { x: -46.0, z: 194.0 },
          { x: -18.0, z: 218.0 },
        ],
        archetype: 'emerald_warden_herbal_ranger',
        unitCount: 4,
      },
      {
        id: 'patrol_wardens_northern_meadow_edge',
        label: '林地北缘至峡谷河滩净水巡查线',
        waypoints: [
          { x: -74.0, z: 168.0 },
          { x: -52.0, z: 124.0 },
          { x: -30.0, z: 86.0 },
        ],
        archetype: 'mistfen_apothecary_field_envoy',
        unitCount: 3,
      },
    ],
    rankRewards: [
      {
        standingThreshold: 25,
        rankTitleZh: '晨露识草行客',
        rewardItemId: 'wardens_herbal_satchel_token',
      },
      {
        standingThreshold: 50,
        rankTitleZh: '苍林守望良伴',
        rewardItemId: 'wardens_leafvein_travel_cloak',
      },
      {
        standingThreshold: 75,
        rankTitleZh: '千年树冠誓约者',
        rewardItemId: 'wardens_moonwell_amber_brooch',
      },
    ],
    tags: ['faction_territory', 'banner_stand', 'emerald_bough', 'mistfen', 'patrol_network'],
    palette: {
      layer0PrimaryHex: 0x5e4732,
      layer0SecondaryHex: 0x58665e,
      layer0TrimHex: 0x3b2d1f,
      layer0MossHex: 0x4b784a,
      layer1PrimaryHex: 0x3f7054,
      layer1SecondaryHex: 0xc9b062,
      layer1WaxHex: 0xb82430,
      layer1DetailHex: 0xe6f2c9,
    },
  }),

  // C5 (Round C5 New). 王道巡路游侠团 — c5_qf_faction_free_road_wardens_banner
  Object.freeze({
    id: 'c5_qf_faction_free_road_wardens_banner',
    name: '王道巡路游侠团',
    nameEn: 'Free-Road Outrider Wardens Fellowship',
    lore:
      '驻守金穗农庄、古石拱桥与三岔驿亭沿线的轻骑护路游侠结社，战旗台悬挂金穗流苏与立体双剑交辉浮雕纹章。日夜巡查涵洞暗哨、维护指路碑长明灯并护送秋粮车队免遭流寇劫掠。',
    philosophy: '灯火不熄，驿路不断，凡持牌行商与农夫皆受双剑庇护。',
    bannerColorHex: 0x9c2c2c,
    capitalSettlementId: 'settlement_goldensheaf_windmill',
    controlledSettlementIds: ['settlement_goldensheaf_windmill', 'anchor_mill_gorge'],
    territoryCenters: [
      { x: 88.0, z: -28.0, radius: 78.0 },
      { x: 42.0, z: 36.0, radius: 64.0 },
    ],
    initialStanding: 14,
    allies: [
      'c2_qf_faction_wayfarer_cartographer_guild',
      'c2_qf_faction_emerald_mist_wardens',
    ],
    rivals: ['culvert_gnoll_marauders'],
    patrolRoutes: [
      {
        id: 'patrol_free_road_windmill_to_crossroads',
        label: '金穗风车庄园至三岔古界碑护粮骑巡线',
        waypoints: [
          { x: 88.0, z: -28.0 },
          { x: 64.0, z: 4.0 },
          { x: 42.0, z: 36.0 },
        ],
        archetype: 'free_road_twinblade_outrider',
        unitCount: 4,
      },
      {
        id: 'patrol_free_road_crossroads_to_gorge_bridge',
        label: '三岔界碑至峡谷石桥夜灯巡检线',
        waypoints: [
          { x: 42.0, z: 36.0 },
          { x: 22.0, z: 18.0 },
          { x: 4.0, z: 2.0 },
        ],
        archetype: 'free_road_lantern_warden',
        unitCount: 4,
      },
    ],
    rankRewards: [
      {
        standingThreshold: 25,
        rankTitleZh: '巡路引灯义士',
        rewardItemId: 'free_road_brass_whistle_cord',
      },
      {
        standingThreshold: 50,
        rankTitleZh: '双剑护商游骑',
        rewardItemId: 'free_road_tasseled_surcoat',
      },
      {
        standingThreshold: 75,
        rankTitleZh: '王道总巡守望官',
        rewardItemId: 'free_road_twinblade_signet_horn',
      },
    ],
    tags: ['faction_territory', 'banner_stand', 'free_road_wardens', 'tasseled_banner', 'patrol_network'],
    palette: {
      layer0PrimaryHex: 0x5c4028,
      layer0SecondaryHex: 0x636970,
      layer0TrimHex: 0x3b2919,
      layer0MossHex: 0x4c6e42,
      layer1PrimaryHex: 0x8f282c,
      layer1SecondaryHex: 0xd9a846,
      layer1WaxHex: 0xc92024,
      layer1DetailHex: 0xfce6a6,
    },
  }),
]);

export const FACTION_TERRITORY_ENTRIES = Object.freeze(
  RAW_FACTION_TERRITORY_SPECS.map((spec) =>
    createGroundedPropDescriptor({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      baseClass: 'FactionTerritoryBase',
      tags: spec.tags,
      blueprintKey: 'faction_banner_stand',
      palette: spec.palette,
      createInstance() {
        return new FactionTerritoryBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          icon: `icon_${spec.id}`,
          tags: [...spec.tags],
          philosophy: spec.philosophy,
          bannerColorHex: spec.bannerColorHex,
          capitalSettlementId: spec.capitalSettlementId,
          controlledSettlementIds: spec.controlledSettlementIds,
          territoryCenters: spec.territoryCenters,
          initialStanding: spec.initialStanding,
          allies: spec.allies,
          rivals: spec.rivals,
          patrolRoutes: spec.patrolRoutes,
          rankRewards: spec.rankRewards,
        });
      },
    })
  )
);

/* ============================================================================
 * Group D: 7 Hired NPC Premises Staff Contracts (HiredNpcStaffContractBase)
 *          100% 6 Roles Covered | Daily Wage 5-15 GP/day | 0 Raw Affinity Leaks
 * ========================================================================== */

const RAW_HIRED_STAFF_CONTRACT_SPECS = Object.freeze([
  // D1. shopkeeper — c2_qf_staff_abacus_shopkeeper_wendell
  Object.freeze({
    id: 'c2_qf_staff_abacus_shopkeeper_wendell',
    name: '金算盘掌柜温德尔雇佣契',
    nameEn: 'Abacus Master Shopkeeper Wendell Employment Contract',
    lore:
      '置于配齐鹅毛笔、墨水瓶与火漆铜印签押案上的老练掌柜温德尔雇佣账册。精通柜台收银、防伪验币与熟客议价，若平日多有街坊互助情分，会主动免去契约押金并自愿折减日薪。',
    blueprintKey: 'staff_contract_ledger',
    staffRole: HIRED_NPC_STAFF_ROLES.SHOPKEEPER,
    npcActorId: 'npc_staff_shopkeeper_wendell',
    baseDailyWageGp: 12,
    baseHiringDepositGp: 36,
    requiredFurnishingSlotType: 'counter',
    shiftScheduleSpec: {
      shiftStartHour: 8,
      shiftEndHour: 20,
      mealBreakHour: 13,
      weeklyRestDayIndex: 6,
      skillProficiencyTier: 4,
    },
    tags: ['staff_contract', 'ledger_prop', 'shopkeeper', 'counter', 'premises_staff'],
    palette: {
      layer0PrimaryHex: 0x6b4c35,
      layer0SecondaryHex: 0x575d66,
      layer0TrimHex: 0x453021,
      layer1PrimaryHex: 0xf2e7ce,
      layer1SecondaryHex: 0xc4943d,
      layer1WaxHex: 0xc22026,
      layer1DetailHex: 0xfaf7f0,
    },
  }),

  // D2. cook — c2_qf_staff_hearth_monster_cook_bram
  Object.freeze({
    id: 'c2_qf_staff_hearth_monster_cook_bram',
    name: '灶火魔物庖厨布拉姆雇佣契',
    nameEn: 'Hearth Monster-Cuisine Chef Bram Employment Contract',
    lore:
      '置于配齐鹅毛笔、墨水瓶与火漆印签押案上的豪爽庖厨布拉姆雇佣账册。擅长在石砌炉灶上料理魔物食材、慢炖药膳浓汤与麦芽陈酿，熟络之后常不计报酬留在后厨加菜犒劳同伴。',
    blueprintKey: 'staff_contract_ledger',
    staffRole: HIRED_NPC_STAFF_ROLES.COOK,
    npcActorId: 'npc_staff_monster_cook_bram',
    baseDailyWageGp: 11,
    baseHiringDepositGp: 33,
    requiredFurnishingSlotType: 'cooking_hearth',
    shiftScheduleSpec: {
      shiftStartHour: 7,
      shiftEndHour: 19,
      mealBreakHour: 14,
      weeklyRestDayIndex: 1,
      skillProficiencyTier: 4,
    },
    tags: ['staff_contract', 'ledger_prop', 'cook', 'cooking_hearth', 'premises_staff'],
    palette: {
      layer0PrimaryHex: 0x5e402c,
      layer0SecondaryHex: 0x54504c,
      layer0TrimHex: 0x3d281b,
      layer1PrimaryHex: 0xf0e2c4,
      layer1SecondaryHex: 0xbf893b,
      layer1WaxHex: 0xbd2228,
      layer1DetailHex: 0xf7f4eb,
    },
  }),

  // D3. artisan — c2_qf_staff_anvil_master_artisan_helga
  Object.freeze({
    id: 'c2_qf_staff_anvil_master_artisan_helga',
    name: '铁砧锻造宗师海尔嘉雇佣契',
    nameEn: 'Anvil Master Artisan Helga Employment Contract',
    lore:
      '出身铜砧山城炉匠世家的锻造与木作双修宗师海尔嘉雇佣签押案。驻守铁砧工坊台期间可高水准修缮兵甲、打造精工陈设；看待过命挚友重义轻利，绝不计较死板行规押金。',
    blueprintKey: 'staff_contract_ledger',
    staffRole: HIRED_NPC_STAFF_ROLES.ARTISAN,
    npcActorId: 'npc_staff_master_artisan_helga',
    baseDailyWageGp: 15,
    baseHiringDepositGp: 45,
    requiredFurnishingSlotType: 'workbench_anvil',
    shiftScheduleSpec: {
      shiftStartHour: 8,
      shiftEndHour: 18,
      mealBreakHour: 12,
      weeklyRestDayIndex: 0,
      skillProficiencyTier: 5,
    },
    tags: ['staff_contract', 'ledger_prop', 'artisan', 'workbench_anvil', 'premises_staff'],
    palette: {
      layer0PrimaryHex: 0x544b54,
      layer0SecondaryHex: 0x636870,
      layer0TrimHex: 0x363138,
      layer1PrimaryHex: 0xeadcc2,
      layer1SecondaryHex: 0xc99242,
      layer1WaxHex: 0xc22226,
      layer1DetailHex: 0xf7f5f0,
    },
  }),

  // D4. clerk — c2_qf_staff_nimble_floor_clerk_pip
  Object.freeze({
    id: 'c2_qf_staff_nimble_floor_clerk_pip',
    name: '伶俐跑堂理货员皮普雇佣契',
    nameEn: 'Nimble Floor Clerk Pip Employment Contract',
    lore:
      '手脚麻利、熟记百种货架陈列规矩的年轻跑堂理货员皮普雇佣签押案。负责博古展架补货、迎宾引座与茶水招呼，日薪亲民勤快可靠，最感念平日肯替街坊出头的东家。',
    blueprintKey: 'staff_contract_ledger',
    staffRole: HIRED_NPC_STAFF_ROLES.CLERK,
    npcActorId: 'npc_staff_floor_clerk_pip',
    baseDailyWageGp: 5,
    baseHiringDepositGp: 15,
    requiredFurnishingSlotType: 'display_shelf',
    shiftScheduleSpec: {
      shiftStartHour: 9,
      shiftEndHour: 20,
      mealBreakHour: 13,
      weeklyRestDayIndex: 2,
      skillProficiencyTier: 2,
    },
    tags: ['staff_contract', 'ledger_prop', 'clerk', 'display_shelf', 'premises_staff'],
    palette: {
      layer0PrimaryHex: 0x75553c,
      layer0SecondaryHex: 0x63605c,
      layer0TrimHex: 0x4d3726,
      layer1PrimaryHex: 0xf5ebd6,
      layer1SecondaryHex: 0xc49545,
      layer1WaxHex: 0xbf2228,
      layer1DetailHex: 0xfcfaf2,
    },
  }),

  // D5. buyer — c2_qf_staff_caravan_herb_buyer_lin
  Object.freeze({
    id: 'c2_qf_staff_caravan_herb_buyer_lin',
    name: '行商百草采买货郎阿琳雇佣契',
    nameEn: 'Caravan Herb and Goods Buyer Lin Employment Contract',
    lore:
      '熟稔雾沼药市、草原皮货与灰港船期行情的采买货郎阿琳雇佣签押案。依托储物大箱统筹原料进货与特产调拨，总能赶在涨价前替铺面备齐紧俏草药与染膏。',
    blueprintKey: 'staff_contract_ledger',
    staffRole: HIRED_NPC_STAFF_ROLES.BUYER,
    npcActorId: 'npc_staff_caravan_buyer_lin',
    baseDailyWageGp: 9,
    baseHiringDepositGp: 27,
    requiredFurnishingSlotType: 'storage_chest',
    shiftScheduleSpec: {
      shiftStartHour: 7,
      shiftEndHour: 17,
      mealBreakHour: 12,
      weeklyRestDayIndex: 4,
      skillProficiencyTier: 3,
    },
    tags: ['staff_contract', 'ledger_prop', 'buyer', 'storage_chest', 'premises_staff'],
    palette: {
      layer0PrimaryHex: 0x54614f,
      layer0SecondaryHex: 0x5c635e,
      layer0TrimHex: 0x374034,
      layer1PrimaryHex: 0xebe5cf,
      layer1SecondaryHex: 0xc29a46,
      layer1WaxHex: 0xb8242c,
      layer1DetailHex: 0xf7f5eb,
    },
  }),

  // D6. guard (nightWatch: true) — c2_qf_staff_nightwatch_shield_guard_tor
  Object.freeze({
    id: 'c2_qf_staff_nightwatch_shield_guard_tor',
    name: '守夜重盾护院托尔雇佣契',
    nameEn: 'Nightwatch Heavy-Shield Guard Tor Employment Contract',
    lore:
      '退役自铁荆北境边塞巡防营的重盾护院托尔雇佣签押案。专职晚八时至次日晨六时的跨子夜守夜值勤，严防宵小撬锁与夜袭惊扰，与东家结下深厚袍泽情谊后愿无押金护院。',
    blueprintKey: 'staff_contract_ledger',
    staffRole: HIRED_NPC_STAFF_ROLES.GUARD,
    npcActorId: 'npc_staff_nightwatch_guard_tor',
    baseDailyWageGp: 10,
    baseHiringDepositGp: 30,
    requiredFurnishingSlotType: 'counter',
    shiftScheduleSpec: {
      nightWatch: true,
      shiftStartHour: 20,
      shiftEndHour: 6,
      mealBreakHour: 1,
      weeklyRestDayIndex: 5,
      skillProficiencyTier: 4,
    },
    tags: ['staff_contract', 'ledger_prop', 'guard', 'night_watch', 'premises_staff'],
    palette: {
      layer0PrimaryHex: 0x4c525c,
      layer0SecondaryHex: 0x636873,
      layer0TrimHex: 0x32363d,
      layer1PrimaryHex: 0xe8e0d1,
      layer1SecondaryHex: 0xc49544,
      layer1WaxHex: 0xbd2026,
      layer1DetailHex: 0xf7f4ed,
    },
  }),

  // D7 (Round C5 New). guard (nightWatch: true, 9 GP/day) — c5_qf_staff_town_lantern_night_watchman
  Object.freeze({
    id: 'c5_qf_staff_town_lantern_night_watchman',
    name: '商铺夜间巡更护院铜锣更夫雇佣契约台',
    nameEn: 'Town Lantern and Brass-Gong Night-Watchman Employment Contract Desk',
    lore:
      '集成八角锻打黄铜巡更锣架、防风提灯、羽毛笔墨水与火漆名册的夜间护院更夫老韩雇佣契约台。日薪九金，每逢夜九时至次晨五时提灯执槌巡视街巷门锁、鸣锣示警防火防盗，邻里交厚后主动减免押金。',
    blueprintKey: 'watchman_gong_contract_desk',
    staffRole: HIRED_NPC_STAFF_ROLES.GUARD,
    npcActorId: 'npc_staff_lantern_watchman_han',
    baseDailyWageGp: 9,
    baseHiringDepositGp: 27,
    requiredFurnishingSlotType: 'counter',
    shiftScheduleSpec: {
      nightWatch: true,
      shiftStartHour: 21,
      shiftEndHour: 5,
      mealBreakHour: 1,
      weeklyRestDayIndex: 3,
      skillProficiencyTier: 3,
    },
    tags: ['staff_contract', 'watchman_gong_desk', 'guard', 'night_watch', 'premises_staff'],
    palette: {
      layer0PrimaryHex: 0x63462e,
      layer0SecondaryHex: 0x5a6069,
      layer0TrimHex: 0x3d2b1c,
      layer1PrimaryHex: 0xf0e4ca,
      layer1SecondaryHex: 0xd9a441,
      layer1WaxHex: 0xc42026,
      layer1DetailHex: 0xffe28a,
    },
  }),
]);

export const HIRED_STAFF_CONTRACT_ENTRIES = Object.freeze(
  RAW_HIRED_STAFF_CONTRACT_SPECS.map((spec) =>
    createGroundedPropDescriptor({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      baseClass: 'HiredNpcStaffContractBase',
      tags: spec.tags,
      blueprintKey: spec.blueprintKey || 'staff_contract_ledger',
      palette: spec.palette,
      createInstance() {
        return new HiredNpcStaffContractBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          icon: `icon_${spec.id}`,
          tags: [...spec.tags],
          staffRole: spec.staffRole,
          npcActorId: spec.npcActorId,
          baseDailyWageGp: spec.baseDailyWageGp,
          baseHiringDepositGp: spec.baseHiringDepositGp,
          strictWageBounds: true,
          requiredFurnishingSlotType: spec.requiredFurnishingSlotType,
          shiftScheduleSpec: spec.shiftScheduleSpec,
        });
      },
    })
  )
);
