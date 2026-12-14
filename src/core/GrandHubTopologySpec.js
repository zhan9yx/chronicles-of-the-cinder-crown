/**
 * @file src/core/GrandHubTopologySpec.js
 * Authoritative L0 Fixed Hub Topology Specification ("四城一港") and Official Curated World Presets.
 *
 * Design mandate:
 * Shared fixed hubs are NEVER procedurally thrown together — they are monumental, luxurious,
 * richly articulated handcrafted centerpieces that players return to across worlds and seasons.
 *
 * Covers:
 * - `hub_grand_freeport` (Upgraded Grand Neutral Freeport, superseding sparse legacy anchor
 *   `enclave_caravan_greysail_cove_port`): 220m x 180m protected core across 3 coastal elevation
 *   terraces and 9 rich handcrafted districts.
 * - 4 Grand Capital Core Plazas (`capital_morningstar_dawncrest`, `capital_emeraldbough_whitebirch`,
 *   `capital_copperanvil_ironvein`, `capital_ironthorn_frostgate`), each 144m-160m square with
 *   5-6 signature districts, explicit sockets, ports, exhibits, protected polygons, and strict
 *   craftsmanship budgets (zero bare walls, high landmark density, multi-story facades).
 * - Official curated world presets (`OFFICIAL_STANDARD_WORLD_PRESETS`, including `standard_01`).
 */

export const GRAND_HUB_TOPOLOGY_VERSION = 1;

export const LEGACY_HUB_ANCHOR_ALIASES = Object.freeze({
  enclave_caravan_greysail_cove_port: 'hub_grand_freeport',
  greysail_cove_port: 'hub_grand_freeport',
  greysail_freeport: 'hub_grand_freeport',
  dawncrest_capital: 'capital_morningstar_dawncrest',
  whitebirch_capital: 'capital_emeraldbough_whitebirch',
  ironvein_capital: 'capital_copperanvil_ironvein',
  frostgate_capital: 'capital_ironthorn_frostgate',
});

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function rectPolygon(minX, maxX, minZ, maxZ) {
  return [
    { x: minX, z: minZ },
    { x: maxX, z: minZ },
    { x: maxX, z: maxZ },
    { x: minX, z: maxZ },
  ];
}

function makeSocket(socketId, kind, districtId, x, y, z, yawRad, extra = {}) {
  return {
    socketId,
    kind,
    districtId,
    position: { x, y, z },
    yawRad,
    floorId: extra.floorId ?? 0,
    interactionRadiusM: extra.interactionRadiusM ?? 3.2,
    labelKey: extra.labelKey ?? `hub.socket.${socketId}`,
    labelZh: extra.labelZh ?? socketId,
    ...extra,
  };
}

function makePort(portId, kind, edge, x, y, z, outwardYawRad, widthM, extra = {}) {
  return {
    portId,
    kind,
    edge,
    position: { x, y, z },
    outwardYawRad,
    widthM,
    connectsTo: extra.connectsTo ?? 'regional_network',
    labelZh: extra.labelZh ?? portId,
  };
}

function makeExhibitSocket(exhibitId, exhibitKind, districtId, x, y, z, yawRad, extra = {}) {
  return {
    exhibitId,
    exhibitKind,
    districtId,
    position: { x, y, z },
    yawRad,
    floorId: extra.floorId ?? 0,
    supportsProvenanceStamp: true,
    maxDisplayScaleM: extra.maxDisplayScaleM ?? 2.4,
    labelZh: extra.labelZh ?? exhibitId,
  };
}

const HUB_GRAND_FREEPORT = deepFreeze({
  hubId: 'hub_grand_freeport',
  topologyVersion: GRAND_HUB_TOPOLOGY_VERSION,
  hubKind: 'grand_neutral_freeport',
  polityId: 'neutral_free_caravan_harbor_league',
  kingdomId: 'neutral_south_coast',
  lexiconKey: 'hub.grand_freeport',
  nameKey: 'hub.grand_freeport.name',
  nameZh: '灰帆大自由港',
  nameEn: 'Greysail Grand Freeport',
  subtitleZh: '三阶临海宏城，跨国商贸、总公会与百层深井主门所在',
  legacyIds: ['enclave_caravan_greysail_cove_port'],
  fixedLocalSceneDomain: true,
  proceduralBuildingExclusionMarginM: 18,

  protectedCoreFootprintM: { width: 220, depth: 180 },
  localBounds: {
    minX: -110,
    maxX: 110,
    minY: -4,
    maxY: 46,
    minZ: -90,
    maxZ: 90,
  },

  elevationTerraces: [
    {
      terraceId: 'terrace_harbor_quay',
      level: 0,
      elevationY: 0.0,
      zRange: [26, 90],
      nameZh: '海湾码头下阶',
      nameEn: 'Lower Harbor Quay Terrace',
      retainingWallStyle: 'dressed_limestone_arches_with_bronze_moorings',
    },
    {
      terraceId: 'terrace_promenade_market',
      level: 1,
      elevationY: 5.5,
      zRange: [-34, 26],
      nameZh: '拱廊商贸中阶',
      nameEn: 'Middle Promenade & Market Terrace',
      retainingWallStyle: 'colonnaded_balustrade_with_hanging_lantern_gardens',
    },
    {
      terraceId: 'terrace_citadel_guild_crown',
      level: 2,
      elevationY: 11.5,
      zRange: [-90, -34],
      nameZh: '公会深井上阶',
      nameEn: 'Upper Guild & Deepwell Crown Terrace',
      retainingWallStyle: 'carved_granite_bastion_with_grand_ceremonial_stairs',
    },
  ],

  districts: [
    {
      districtId: 'freeport_lighthouse_sky_pier',
      nameKey: 'hub.freeport.district.lighthouse_sky_pier',
      nameZh: '灯塔云泊栈',
      nameEn: 'Lighthouse Sky Pier',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: -108, maxX: -40, minZ: 30, maxZ: 88 },
      stories: 5,
      signatureLandmarks: [
        'monumental_harbor_lighthouse_tower',
        'guest_ferry_arrival_pavilion',
        'airship_sky_mooring_spire',
        'brass_tide_clock_arch',
      ],
      serviceKinds: ['arrival_dock', 'airship_mooring', 'harbor_chart_desk', 'traveler_customs'],
      visualSignatureZh: '高耸石造航标灯塔与双层飞艇系泊廊桥俯瞰南湾泊位。',
    },
    {
      districtId: 'freeport_royal_auction_promenade',
      nameKey: 'hub.freeport.district.royal_auction_promenade',
      nameZh: '拱廊拍卖道',
      nameEn: 'Royal Auction Promenade',
      terraceLevel: 1,
      elevationY: 5.5,
      bounds: { minX: -54, maxX: 54, minZ: -26, maxZ: 22 },
      stories: 3,
      signatureLandmarks: [
        'grand_covered_market_arcade',
        'octagonal_auction_rotunda',
        'caravan_currency_exchange_hall',
        'stained_clerestory_trade_gallery',
      ],
      serviceKinds: ['auction_house', 'caravan_exchange', 'regional_merchant_stalls', 'escrow_clerk'],
      visualSignatureZh: '双层采光石柱拱廊串联八角拍卖圆厅与四国商队货栈。',
    },
    {
      districtId: 'freeport_grand_adventurers_guild',
      nameKey: 'hub.freeport.district.grand_adventurers_guild',
      nameZh: '冒险者总公会',
      nameEn: 'Grand Adventurers Guild',
      terraceLevel: 2,
      elevationY: 11.5,
      bounds: { minX: -104, maxX: -18, minZ: -86, maxZ: -36 },
      stories: 3,
      signatureLandmarks: [
        'three_story_grand_guildhall',
        'bounty_board_atrium',
        'party_recruitment_gallery',
        'apex_hunt_briefing_court',
      ],
      serviceKinds: ['guild_registry', 'bounty_board', 'party_board', 'hunt_briefing', 'contract_clerk'],
      visualSignatureZh: '三层挑高拱顶总公会大厅，中庭悬列各阶悬赏榜与狩猎舆图桌。',
    },
    {
      districtId: 'freeport_deepwell_monument_plaza',
      nameKey: 'hub.freeport.district.deepwell_monument_plaza',
      nameZh: '百层深井广场',
      nameEn: 'Deepwell Monument Plaza',
      terraceLevel: 2,
      elevationY: 11.5,
      bounds: { minX: -14, maxX: 104, minZ: -86, maxZ: -36 },
      stories: 3,
      signatureLandmarks: [
        'giant_circular_deepwell_wellhead',
        'counterweight_elevator_winch_house',
        'expedition_prep_supply_vault',
        'floor_record_monument_pillars',
      ],
      serviceKinds: ['deepwell_main_entrance', 'deepwell_elevator', 'expedition_vault', 'deepwell_quartermaster'],
      visualSignatureZh: '巨型环形石砌深井主井口配重绞车塔与百层攻略碑廊。',
    },
    {
      districtId: 'freeport_estate_embarkation_quay',
      nameKey: 'hub.freeport.district.estate_embarkation_quay',
      nameZh: '领地蓝图码头',
      nameEn: 'Estate Embarkation Quay',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: 42, maxX: 108, minZ: 30, maxZ: 88 },
      stories: 2,
      signatureLandmarks: [
        'friend_estate_visit_portal_arch',
        'blueprint_showcase_wharf',
        'land_registry_chancery',
        'miniature_estate_model_pavilion',
      ],
      serviceKinds: ['friend_estate_visit', 'blueprint_showcase', 'land_registry', 'charter_ferry'],
      visualSignatureZh: '海湾东栈设有好友领地渡门、缩微建筑蓝图展台与地契官署。',
    },
    {
      districtId: 'freeport_artisan_masterwork_row',
      nameKey: 'hub.freeport.district.artisan_masterwork_row',
      nameZh: '御工匠师街',
      nameEn: 'Artisan Masterwork Row',
      terraceLevel: 1,
      elevationY: 5.5,
      bounds: { minX: -108, maxX: -56, minZ: -30, maxZ: 24 },
      stories: 2,
      signatureLandmarks: [
        'master_waterwheel_smithy',
        'botanical_alchemy_conservatory',
        'silk_tailor_salon_and_dye_court',
        'acoustic_instrument_luthier_house',
      ],
      serviceKinds: ['master_smithy', 'alchemy_conservatory', 'tailor_dye_studio', 'instrument_luthier'],
      visualSignatureZh: '铁砧锻炉、玻璃炼金温室、双染裁缝沙龙与弦乐工坊沿阶排布。',
    },
    {
      districtId: 'freeport_hearth_tavern_amphitheater',
      nameKey: 'hub.freeport.district.hearth_tavern_amphitheater',
      nameZh: '临海炉火酒馆',
      nameEn: 'Hearth Tavern Amphitheater',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: -36, maxX: 38, minZ: 30, maxZ: 82 },
      stories: 3,
      signatureLandmarks: [
        'grand_seafront_three_story_tavern',
        'open_flame_culinary_stage',
        'stone_tiered_bard_amphitheater',
        'cellar_vintage_tasting_balcony',
      ],
      serviceKinds: ['grand_tavern', 'culinary_stage', 'bard_amphitheater', 'rumor_hearth', 'inn_lodging'],
      visualSignatureZh: '三层临海木石大酒馆外接露天厨艺灶台与半圆阶梯吟唱剧场。',
    },
    {
      districtId: 'freeport_hall_of_provenance',
      nameKey: 'hub.freeport.district.hall_of_provenance',
      nameZh: '传世铭刻展馆',
      nameEn: 'Hall of Provenance',
      terraceLevel: 1,
      elevationY: 5.5,
      bounds: { minX: 56, maxX: 108, minZ: -30, maxZ: 24 },
      stories: 2,
      signatureLandmarks: [
        'vaulted_provenance_exhibit_rotunda',
        'weapon_and_relic_pedestal_aisle',
        'garment_silhouette_runway_alcove',
        'companion_terrace_enclosure',
      ],
      serviceKinds: ['provenance_exhibit', 'provenance_curator', 'discovery_codex_archive'],
      visualSignatureZh: '挑高石拱展厅陈列各国冒险者带有来源铭刻的武器、衣冠与珍奇伙伴。',
    },
    {
      districtId: 'freeport_harbor_garden_walk',
      nameKey: 'hub.freeport.district.harbor_garden_walk',
      nameZh: '海景花园步道',
      nameEn: 'Harbor Garden Walk',
      terraceLevel: 1,
      elevationY: 5.5,
      bounds: { minX: -38, maxX: 38, minZ: 22, maxZ: 30 },
      stories: 1,
      signatureLandmarks: [
        'terraced_cypress_promenade',
        'four_realms_compass_fountain',
        'stone_fishing_breakwater',
        'sea_breeze_belvedere_benches',
      ],
      serviceKinds: ['scenic_promenade', 'fountain_meeting_point', 'fishing_breakwater'],
      visualSignatureZh: '海湾阶梯柏树花廊连接四国罗盘喷泉广场与垂钓防波堤。',
    },
  ],

  serviceSockets: [
    makeSocket('fp_srv_lighthouse_customs', 'traveler_customs', 'freeport_lighthouse_sky_pier', -68, 0, 56, 0.4, { labelZh: '港口登岸官署' }),
    makeSocket('fp_srv_airship_dockmaster', 'airship_mooring', 'freeport_lighthouse_sky_pier', -82, 12, 44, 0.8, { floorId: 2, labelZh: '飞艇泊位调度台' }),
    makeSocket('fp_srv_auction_rotunda', 'auction_house', 'freeport_royal_auction_promenade', 0, 5.5, -2, 0, { labelZh: '自由港大拍卖台' }),
    makeSocket('fp_srv_caravan_exchange', 'caravan_exchange', 'freeport_royal_auction_promenade', 26, 5.5, 4, -Math.PI / 2, { labelZh: '四国商队汇兑处' }),
    makeSocket('fp_srv_guild_bounty_board', 'bounty_board', 'freeport_grand_adventurers_guild', -60, 11.5, -56, 0, { labelZh: '总公会悬赏榜' }),
    makeSocket('fp_srv_guild_party_board', 'party_board', 'freeport_grand_adventurers_guild', -44, 11.5, -56, 0, { labelZh: '联机冒险招募板' }),
    makeSocket('fp_srv_guild_hunt_briefing', 'hunt_briefing', 'freeport_grand_adventurers_guild', -72, 16.0, -64, 0.3, { floorId: 1, labelZh: '大型魔物讨伐议事台' }),
    makeSocket('fp_srv_deepwell_winch', 'deepwell_main_entrance', 'freeport_deepwell_monument_plaza', 44, 11.5, -60, Math.PI, { interactionRadiusM: 5.0, labelZh: '百层深井主升降梯' }),
    makeSocket('fp_srv_deepwell_vault', 'expedition_vault', 'freeport_deepwell_monument_plaza', 74, 11.5, -52, -Math.PI / 2, { labelZh: '深井远征整备库' }),
    makeSocket('fp_srv_estate_visit_portal', 'friend_estate_visit', 'freeport_estate_embarkation_quay', 72, 0, 52, Math.PI, { interactionRadiusM: 4.0, labelZh: '好友领地拜访渡门' }),
    makeSocket('fp_srv_blueprint_wharf', 'blueprint_showcase', 'freeport_estate_embarkation_quay', 86, 0, 66, -Math.PI / 2, { labelZh: '建筑蓝图展示台' }),
    makeSocket('fp_srv_land_registry', 'land_registry', 'freeport_estate_embarkation_quay', 60, 0, 44, 0, { labelZh: '自由港地契登记署' }),
    makeSocket('fp_srv_master_smithy', 'master_smithy', 'freeport_artisan_masterwork_row', -86, 5.5, -12, Math.PI / 2, { labelZh: '大匠师锻造铁砧' }),
    makeSocket('fp_srv_alchemy_conservatory', 'alchemy_conservatory', 'freeport_artisan_masterwork_row', -74, 5.5, 6, Math.PI / 2, { labelZh: '炼金花房实验台' }),
    makeSocket('fp_srv_tailor_dye_salon', 'tailor_dye_studio', 'freeport_artisan_masterwork_row', -92, 5.5, 14, Math.PI / 2, { labelZh: '裁缝沙龙与双染坊' }),
    makeSocket('fp_srv_instrument_luthier', 'instrument_luthier', 'freeport_artisan_masterwork_row', -68, 5.5, -18, 0, { labelZh: '制琴师乐器铺' }),
    makeSocket('fp_srv_tavern_hearth_bar', 'grand_tavern', 'freeport_hearth_tavern_amphitheater', -6, 0, 52, 0, { labelZh: '临海酒馆主吧台' }),
    makeSocket('fp_srv_culinary_stage', 'culinary_stage', 'freeport_hearth_tavern_amphitheater', 14, 0, 58, -0.4, { labelZh: '露天厨艺展演灶' }),
    makeSocket('fp_srv_bard_stage', 'bard_amphitheater', 'freeport_hearth_tavern_amphitheater', 0, 0.8, 72, Math.PI, { labelZh: '吟游剧场演奏台' }),
    makeSocket('fp_srv_provenance_curator', 'provenance_curator', 'freeport_hall_of_provenance', 78, 5.5, -4, -Math.PI / 2, { labelZh: '铭刻展馆策展人' }),
    makeSocket('fp_srv_fishing_pier', 'fishing_breakwater', 'freeport_harbor_garden_walk', -24, 0.5, 86, 0, { labelZh: '防波堤海钓栈位' }),
  ],

  arrivalSockets: [
    makeSocket('fp_arr_guest_dock', 'guest_join_arrival', 'freeport_lighthouse_sky_pier', -56, 0, 68, -Math.PI * 0.75, { safeRadiusM: 4.5, labelZh: '联机访客登岸点' }),
    makeSocket('fp_arr_host_promenade', 'host_hub_arrival', 'freeport_harbor_garden_walk', 0, 5.5, 26, Math.PI, { safeRadiusM: 5.0, labelZh: '中央花园会合点' }),
    makeSocket('fp_arr_airship_deck', 'airship_arrival', 'freeport_lighthouse_sky_pier', -80, 12, 48, 0.5, { floorId: 2, safeRadiusM: 4.0, labelZh: '飞艇甲板落点' }),
    makeSocket('fp_arr_estate_return', 'estate_return_arrival', 'freeport_estate_embarkation_quay', 72, 0, 60, Math.PI, { safeRadiusM: 4.0, labelZh: '领地返航落点' }),
    makeSocket('fp_arr_deepwell_surface', 'deepwell_return_arrival', 'freeport_deepwell_monument_plaza', 36, 11.5, -46, 0, { safeRadiusM: 4.5, labelZh: '深井回升出口点' }),
  ],

  roadPorts: [
    makePort('fp_road_north_imperial', 'imperial_highway', 'north', 0, 11.5, -90, Math.PI, 14, { connectsTo: 'north_south_royal_highway', labelZh: '北门官道主桥' }),
    makePort('fp_road_west_caravan', 'caravan_road', 'west', -110, 5.5, -4, -Math.PI / 2, 10, { connectsTo: 'west_caravan_road', labelZh: '西门商队拱门' }),
    makePort('fp_road_east_coastal', 'coastal_trade_road', 'east', 110, 5.5, -4, Math.PI / 2, 10, { connectsTo: 'east_coastal_causeway', labelZh: '东门海滨栈道' }),
  ],

  harborPorts: [
    makePort('fp_harbor_main_deepwater', 'deepwater_merchant_slip', 'south', -58, 0, 90, 0, 26, { connectsTo: 'southbay_shipping_lane', labelZh: '深水主商船泊道' }),
    makePort('fp_harbor_guest_ferry', 'guest_ferry_slip', 'south', 0, 0, 90, 0, 18, { connectsTo: 'southbay_coastal_ferry', labelZh: '跨海客船渡口' }),
    makePort('fp_harbor_estate_charter', 'estate_charter_slip', 'south', 76, 0, 90, 0, 20, { connectsTo: 'southbay_estate_route', labelZh: '领地专船码头' }),
  ],

  exhibitSockets: [
    makeExhibitSocket('fp_exh_weapon_01', 'provenance_weapon_pedestal', 'freeport_hall_of_provenance', 68, 5.5, -18, Math.PI / 2, { labelZh: '传世兵器主展座' }),
    makeExhibitSocket('fp_exh_weapon_02', 'provenance_weapon_pedestal', 'freeport_hall_of_provenance', 68, 5.5, -8, Math.PI / 2, { labelZh: '魔物工造兵器展座' }),
    makeExhibitSocket('fp_exh_garment_01', 'provenance_garment_mannequin', 'freeport_hall_of_provenance', 92, 5.5, -16, -Math.PI / 2, { labelZh: '传世衣冠展示台一' }),
    makeExhibitSocket('fp_exh_garment_02', 'provenance_garment_mannequin', 'freeport_hall_of_provenance', 92, 5.5, 4, -Math.PI / 2, { labelZh: '传世衣冠展示台二' }),
    makeExhibitSocket('fp_exh_companion_01', 'provenance_companion_alcove', 'freeport_hall_of_provenance', 82, 5.5, 16, Math.PI, { maxDisplayScaleM: 3.6, labelZh: '珍奇伙伴展庭' }),
    makeExhibitSocket('fp_exh_blueprint_01', 'estate_blueprint_table', 'freeport_estate_embarkation_quay', 88, 0, 56, -Math.PI / 2, { maxDisplayScaleM: 3.0, labelZh: '领地缩微沙盘桌' }),
    makeExhibitSocket('fp_exh_guild_trophy_01', 'apex_hunt_trophy_plinth', 'freeport_grand_adventurers_guild', -52, 11.5, -70, 0, { maxDisplayScaleM: 3.2, labelZh: '总公会巨兽铭牌座' }),
  ],

  protectedZones: [
    { zoneId: 'fp_zone_core_envelope', purpose: 'entire_freeport_core', polygon: rectPolygon(-110, 110, -90, 90) },
    { zoneId: 'fp_zone_deepwell_rim', purpose: 'deepwell_wellhead_clearance', polygon: rectPolygon(16, 72, -84, -38) },
    { zoneId: 'fp_zone_central_spine', purpose: 'ceremonial_stair_sightline', polygon: rectPolygon(-18, 18, -90, 90) },
  ],

  craftsmanshipBudget: {
    tier: 'monumental_freeport',
    minLandmarkDensityPer1000Sqm: 2.2,
    minHandcraftedLandmarks: 36,
    minMultiStoryFacadeRatio: 0.78,
    maxBareWallSpanM: 4.0,
    minElevationTerraces: 3,
    minLightingFixtures: 72,
    minLushVegetationClusters: 36,
    minPublicSeatingAndVignettes: 48,
    zeroBareWalls: true,
    cameraSightlineCorridors: [
      {
        corridorId: 'fp_vista_harbor_to_deepwell',
        from: { x: 0, y: 2.0, z: 84 },
        to: { x: 0, y: 14.0, z: -64 },
        descriptionZh: '从南湾码头沿中央叠阶喷泉直望拱廊拍卖圆厅与上阶深井主塔。',
      },
      {
        corridorId: 'fp_vista_lighthouse_sweep',
        from: { x: -76, y: 14.0, z: 54 },
        to: { x: 76, y: 6.0, z: 12 },
        descriptionZh: '从灯塔云泊栈俯瞰临海酒馆剧场、花园步道与东岸传世展馆。',
      },
    ],
  },
});

const CAPITAL_DAWNCREST = deepFreeze({
  hubId: 'capital_morningstar_dawncrest',
  topologyVersion: GRAND_HUB_TOPOLOGY_VERSION,
  hubKind: 'royal_capital_core',
  polityId: 'polity_morningstar',
  kingdomId: 'greyharbor_south',
  lexiconKey: 'city.dawncrest',
  nameKey: 'hub.capital.dawncrest.name',
  nameZh: '晨辉圣冠王都',
  nameEn: 'Dawncrest Royal Capital',
  subtitleZh: '晨星王国首都核心，王室政务、骑士演武与丰饶粮市所在',
  legacyIds: ['dawncrest_capital'],
  fixedLocalSceneDomain: false,
  proceduralBuildingExclusionMarginM: 14,

  protectedCoreFootprintM: { width: 160, depth: 160 },
  localBounds: { minX: -80, maxX: 80, minY: -2, maxY: 36, minZ: -80, maxZ: 80 },

  elevationTerraces: [
    { terraceId: 'dc_terrace_civic', level: 0, elevationY: 0.0, zRange: [-10, 80], nameZh: '晨辉市民下广场', nameEn: 'Civic Plaza Terrace', retainingWallStyle: 'cream_sandstone_colonade' },
    { terraceId: 'dc_terrace_crown', level: 1, elevationY: 4.0, zRange: [-80, -10], nameZh: '圣冠王庭高阶', nameEn: 'Crown Court Terrace', retainingWallStyle: 'gilded_limestone_balustrade' },
  ],

  districts: [
    {
      districtId: 'dawncrest_sunlit_crown_plaza',
      nameKey: 'hub.dawncrest.district.sunlit_crown_plaza',
      nameZh: '晨辉圣冠广场',
      nameEn: 'Sunlit Crown Plaza',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: -32, maxX: 32, minZ: -8, maxZ: 44 },
      stories: 2,
      signatureLandmarks: ['sun_dial_obelisk_fountain', 'royal_proclamation_steps', 'dawn_banner_colonnade'],
      serviceKinds: ['town_crier', 'civic_fountain', 'fast_travel_waypoint'],
      visualSignatureZh: '日晷方尖碑喷泉居于铺石广场中央，两侧柱廊悬挂晨星旗帜。',
    },
    {
      districtId: 'dawncrest_knights_concord_court',
      nameKey: 'hub.dawncrest.district.knights_concord_court',
      nameZh: '骑士演武庭',
      nameEn: 'Knights Concord Court',
      terraceLevel: 1,
      elevationY: 4.0,
      bounds: { minX: -76, maxX: -12, minZ: -76, maxZ: -12 },
      stories: 3,
      signatureLandmarks: ['order_chapterhouse_keep', 'tournament_sparring_yard', 'heraldry_cloister'],
      serviceKinds: ['knight_trainer', 'combat_sparring', 'polity_bounty_clerk'],
      visualSignatureZh: '三层骑士团分部石楼俯瞰围栏演武场与纹章回廊。',
    },
    {
      districtId: 'dawncrest_grand_grain_exchange',
      nameKey: 'hub.dawncrest.district.grand_grain_exchange',
      nameZh: '丰饶粮市廊',
      nameEn: 'Grand Grain Exchange',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: 34, maxX: 78, minZ: -8, maxZ: 68 },
      stories: 2,
      signatureLandmarks: ['covered_granary_colonnade', 'caravan_weighbridge_arch', 'guild_assay_office'],
      serviceKinds: ['agricultural_exchange', 'caravan_contract', 'seed_merchant'],
      visualSignatureZh: '拱券粮市大厅配有地磅车门、谷物样柜与农商公会账房。',
    },
    {
      districtId: 'dawncrest_chancery_rotunda',
      nameKey: 'hub.dawncrest.district.chancery_rotunda',
      nameZh: '王室政务厅',
      nameEn: 'Royal Chancery Rotunda',
      terraceLevel: 1,
      elevationY: 4.0,
      bounds: { minX: 12, maxX: 76, minZ: -76, maxZ: -12 },
      stories: 3,
      signatureLandmarks: ['domed_chancery_rotunda', 'treaty_garden_courtyard', 'land_charter_archive'],
      serviceKinds: ['royal_chancery', 'estate_charter_office', 'diplomacy_envoy'],
      visualSignatureZh: '阶梯圆顶政务厅与条约庭院构成王国法典与领地册封中心。',
    },
    {
      districtId: 'dawncrest_belltower_atelier_lane',
      nameKey: 'hub.dawncrest.district.belltower_atelier_lane',
      nameZh: '钟楼织坊街',
      nameEn: 'Belltower Atelier Lane',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: -78, maxX: -34, minZ: -8, maxZ: 68 },
      stories: 2,
      signatureLandmarks: ['civic_clock_belltower', 'royal_tapestry_atelier', 'warmhearth_bakery_row'],
      serviceKinds: ['tailor_atelier', 'bakery_kitchen', 'craft_guild'],
      visualSignatureZh: '石筑钟楼下的双层骑楼汇聚织毯工坊、礼服裁缝与烘焙铺。',
    },
    {
      districtId: 'dawncrest_rivergate_landing',
      nameKey: 'hub.dawncrest.district.rivergate_landing',
      nameZh: '河门漕运栈',
      nameEn: 'Rivergate Landing',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: -32, maxX: 32, minZ: 46, maxZ: 78 },
      stories: 2,
      signatureLandmarks: ['rivergate_stone_arch', 'barge_loading_crane', 'traveler_welcome_terrace'],
      serviceKinds: ['river_barge_ferry', 'customs_weighhouse', 'traveler_inn'],
      visualSignatureZh: '双拱河门石桥俯瞰漕运平底船码头与旅人迎客石阶。',
    },
  ],

  serviceSockets: [
    makeSocket('dc_srv_chancery', 'royal_chancery', 'dawncrest_chancery_rotunda', 44, 4.0, -44, Math.PI, { labelZh: '王室政务官署' }),
    makeSocket('dc_srv_knights_master', 'knight_trainer', 'dawncrest_knights_concord_court', -44, 4.0, -42, 0, { labelZh: '骑士团教官台' }),
    makeSocket('dc_srv_grain_exchange', 'agricultural_exchange', 'dawncrest_grand_grain_exchange', 54, 0, 26, -Math.PI / 2, { labelZh: '丰饶粮市交易柜' }),
    makeSocket('dc_srv_atelier_tailor', 'tailor_atelier', 'dawncrest_belltower_atelier_lane', -56, 0, 24, Math.PI / 2, { labelZh: '钟楼礼服工坊' }),
    makeSocket('dc_srv_river_ferry', 'river_barge_ferry', 'dawncrest_rivergate_landing', 0, 0, 68, Math.PI, { labelZh: '漕运渡船栈口' }),
  ],

  arrivalSockets: [
    makeSocket('dc_arr_main_plaza', 'capital_arrival', 'dawncrest_sunlit_crown_plaza', 0, 0, 22, Math.PI, { safeRadiusM: 5.0, labelZh: '圣冠广场落点' }),
    makeSocket('dc_arr_rivergate', 'guest_join_arrival', 'dawncrest_rivergate_landing', 0, 0, 56, Math.PI, { safeRadiusM: 4.5, labelZh: '河门访客会合点' }),
  ],

  roadPorts: [
    makePort('dc_road_north', 'imperial_highway', 'north', 0, 4.0, -80, Math.PI, 12, { labelZh: '北门王道' }),
    makePort('dc_road_south', 'imperial_highway', 'south', 0, 0, 80, 0, 12, { labelZh: '南门漕道' }),
    makePort('dc_road_east', 'trade_road', 'east', 80, 0, 12, Math.PI / 2, 10, { labelZh: '东门商道' }),
    makePort('dc_road_west', 'trade_road', 'west', -80, 0, 12, -Math.PI / 2, 10, { labelZh: '西门织坊道' }),
  ],

  harborPorts: [
    makePort('dc_harbor_river_barge', 'river_barge_quay', 'south', 18, 0, 80, 0, 14, { connectsTo: 'morningstar_river_network', labelZh: '晨辉河运船闸' }),
  ],

  exhibitSockets: [
    makeExhibitSocket('dc_exh_heraldry_01', 'provenance_weapon_pedestal', 'dawncrest_knights_concord_court', -28, 4.0, -28, 0, { labelZh: '骑士团荣誉展座' }),
    makeExhibitSocket('dc_exh_garment_01', 'provenance_garment_mannequin', 'dawncrest_belltower_atelier_lane', -48, 0, 14, Math.PI / 2, { labelZh: '王都礼服展架' }),
    makeExhibitSocket('dc_exh_harvest_01', 'life_masterwork_stall', 'dawncrest_grand_grain_exchange', 48, 0, 12, -Math.PI / 2, { labelZh: '珍奇农产陈列台' }),
  ],

  protectedZones: [
    { zoneId: 'dc_zone_core_envelope', purpose: 'capital_core_protection', polygon: rectPolygon(-80, 80, -80, 80) },
  ],

  craftsmanshipBudget: {
    tier: 'grand_royal_capital',
    minLandmarkDensityPer1000Sqm: 1.9,
    minHandcraftedLandmarks: 20,
    minMultiStoryFacadeRatio: 0.72,
    maxBareWallSpanM: 4.2,
    minElevationTerraces: 2,
    minLightingFixtures: 44,
    minLushVegetationClusters: 28,
    minPublicSeatingAndVignettes: 32,
    zeroBareWalls: true,
    cameraSightlineCorridors: [
      { corridorId: 'dc_vista_river_to_chancery', from: { x: 0, y: 2, z: 72 }, to: { x: 0, y: 8, z: -60 }, descriptionZh: '穿河门沿圣冠广场直望王室圆顶高阶。' },
    ],
  },
});

const CAPITAL_WHITEBIRCH = deepFreeze({
  hubId: 'capital_emeraldbough_whitebirch',
  topologyVersion: GRAND_HUB_TOPOLOGY_VERSION,
  hubKind: 'royal_capital_core',
  polityId: 'polity_emeraldbough',
  kingdomId: 'crowncrag_east',
  lexiconKey: 'city.whitebirch',
  nameKey: 'hub.capital.whitebirch.name',
  nameZh: '白桦银月王都',
  nameEn: 'Whitebirch Sylvan Capital',
  subtitleZh: '翡翠枝林盟核心，银镜湖畔、药草温室与林织工艺所在',
  legacyIds: ['whitebirch_capital'],
  fixedLocalSceneDomain: false,
  proceduralBuildingExclusionMarginM: 14,

  protectedCoreFootprintM: { width: 152, depth: 152 },
  localBounds: { minX: -76, maxX: 76, minY: -2, maxY: 40, minZ: -76, maxZ: 76 },

  elevationTerraces: [
    { terraceId: 'wb_terrace_lakeshore', level: 0, elevationY: 0.0, zRange: [18, 76], nameZh: '银镜湖岸下阶', nameEn: 'Silvermirror Lakeshore', retainingWallStyle: 'pale_birch_stone_quay' },
    { terraceId: 'wb_terrace_gardens', level: 1, elevationY: 3.5, zRange: [-30, 18], nameZh: '草木织廊中阶', nameEn: 'Botanical Cloister Terrace', retainingWallStyle: 'moss_carved_arch_retaining_wall' },
    { terraceId: 'wb_terrace_canopy', level: 2, elevationY: 7.5, zRange: [-76, -30], nameZh: '树冠议厅上阶', nameEn: 'Canopy Concord Terrace', retainingWallStyle: 'living_bough_timber_balcony' },
  ],

  districts: [
    {
      districtId: 'whitebirch_silvermirror_terrace',
      nameKey: 'hub.whitebirch.district.silvermirror_terrace',
      nameZh: '银镜湖畔台',
      nameEn: 'Silvermirror Terrace',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: -40, maxX: 40, minZ: 22, maxZ: 72 },
      stories: 2,
      signatureLandmarks: ['moon_reflection_pavilion', 'curved_lantern_footbridges', 'lakeside_skiff_landing'],
      serviceKinds: ['lakeside_ferry', 'scenic_pavilion', 'rare_fishing_pier'],
      visualSignatureZh: '白桦木亭倒映圣镜大湖，弧形提灯木桥串联湖岸游廊。',
    },
    {
      districtId: 'whitebirch_canopy_concord_spire',
      nameKey: 'hub.whitebirch.district.canopy_concord_spire',
      nameZh: '林盟树冠厅',
      nameEn: 'Canopy Concord Spire',
      terraceLevel: 2,
      elevationY: 7.5,
      bounds: { minX: -36, maxX: 36, minZ: -74, maxZ: -32 },
      stories: 3,
      signatureLandmarks: ['woven_whitebirch_council_hall', 'suspended_canopy_walkways', 'star_reading_terrace'],
      serviceKinds: ['sylvan_council', 'lore_archive', 'shrine_omen_deck'],
      visualSignatureZh: '交织树冠承托三层林盟议厅与观星露台。',
    },
    {
      districtId: 'whitebirch_botanical_apothecary_ring',
      nameKey: 'hub.whitebirch.district.botanical_apothecary_ring',
      nameZh: '草木温室园',
      nameEn: 'Botanical Apothecary Ring',
      terraceLevel: 1,
      elevationY: 3.5,
      bounds: { minX: -74, maxX: -26, minZ: -28, maxZ: 20 },
      stories: 2,
      signatureLandmarks: ['glass_timber_conservatory', 'rare_seed_vault_pergola', 'herbal_infusion_court'],
      serviceKinds: ['botanical_alchemy', 'rare_seed_curator', 'orchard_grafting_master'],
      visualSignatureZh: '木格花窗温室与水渠药圃培植罕见果木与草药。',
    },
    {
      districtId: 'whitebirch_silk_loom_cloister',
      nameKey: 'hub.whitebirch.district.silk_loom_cloister',
      nameZh: '林织裁缝廊',
      nameEn: 'Silk Loom Cloister',
      terraceLevel: 1,
      elevationY: 3.5,
      bounds: { minX: 26, maxX: 74, minZ: -28, maxZ: 20 },
      stories: 2,
      signatureLandmarks: ['sylvan_loom_pavilion', 'botanical_dye_vat_court', 'master_tailor_gallery'],
      serviceKinds: ['master_tailor', 'natural_dye_studio', 'wardrobe_salon'],
      visualSignatureZh: '架空林织长廊悬挂草木染布匹与精工披风样衣。',
    },
    {
      districtId: 'whitebirch_lyric_amphitheater',
      nameKey: 'hub.whitebirch.district.lyric_amphitheater',
      nameZh: '林泉吟唱庭',
      nameEn: 'Lyric Amphitheater',
      terraceLevel: 1,
      elevationY: 3.5,
      bounds: { minX: -24, maxX: 24, minZ: -28, maxZ: 16 },
      stories: 1,
      signatureLandmarks: ['cascading_water_channel_stage', 'acoustic_whitebirch_bowl', 'luthier_arbor'],
      serviceKinds: ['bard_recital_stage', 'luthier_workshop', 'tea_pavilion'],
      visualSignatureZh: '清泉石渠环绕半圆林间剧场，回声清朗。',
    },
    {
      districtId: 'whitebirch_pilgrim_bough_gate',
      nameKey: 'hub.whitebirch.district.pilgrim_bough_gate',
      nameZh: '翠枝迎客门',
      nameEn: 'Pilgrim Bough Gate',
      terraceLevel: 2,
      elevationY: 7.5,
      bounds: { minX: -74, maxX: -38, minZ: -74, maxZ: -32 },
      stories: 2,
      signatureLandmarks: ['living_timber_archway', 'woodland_mount_stables', 'herbal_tea_waystation'],
      serviceKinds: ['mount_stables', 'ranger_wayfinder', 'traveler_rest'],
      visualSignatureZh: '活木编结城门迎候远行商旅，旁设林鹿马厩与茶亭。',
    },
  ],

  serviceSockets: [
    makeSocket('wb_srv_council', 'sylvan_council', 'whitebirch_canopy_concord_spire', 0, 7.5, -52, 0, { labelZh: '林盟议事长老席' }),
    makeSocket('wb_srv_conservatory', 'botanical_alchemy', 'whitebirch_botanical_apothecary_ring', -50, 3.5, -4, Math.PI / 2, { labelZh: '珍奇草木温室台' }),
    makeSocket('wb_srv_tailor_cloister', 'master_tailor', 'whitebirch_silk_loom_cloister', 50, 3.5, -4, -Math.PI / 2, { labelZh: '白桦林织裁缝坊' }),
    makeSocket('wb_srv_luthier_stage', 'bard_recital_stage', 'whitebirch_lyric_amphitheater', 0, 3.5, -6, 0, { labelZh: '林泉乐舞演奏台' }),
    makeSocket('wb_srv_lake_skiff', 'lakeside_ferry', 'whitebirch_silvermirror_terrace', 0, 0, 62, Math.PI, { labelZh: '银镜湖渡舟栈' }),
  ],

  arrivalSockets: [
    makeSocket('wb_arr_lyric_plaza', 'capital_arrival', 'whitebirch_lyric_amphitheater', 0, 3.5, 8, Math.PI, { safeRadiusM: 4.5, labelZh: '林泉广场落点' }),
    makeSocket('wb_arr_lake_dock', 'guest_join_arrival', 'whitebirch_silvermirror_terrace', 14, 0, 56, Math.PI, { safeRadiusM: 4.0, labelZh: '湖畔访客会合点' }),
  ],

  roadPorts: [
    makePort('wb_road_west', 'forest_highway', 'west', -76, 3.5, -4, -Math.PI / 2, 10, { labelZh: '西境林荫官道' }),
    makePort('wb_road_north', 'hill_trail', 'north', -56, 7.5, -76, Math.PI, 10, { labelZh: '北坡白桦古道' }),
    makePort('wb_road_east', 'sylvan_road', 'east', 76, 3.5, -4, Math.PI / 2, 10, { labelZh: '东境林海商路' }),
  ],

  harborPorts: [
    makePort('wb_harbor_lake_skiff', 'lakeside_skiff_dock', 'south', 0, 0, 76, 0, 14, { connectsTo: 'silvermirror_lake_routes', labelZh: '银镜湖轻舟泊位' }),
  ],

  exhibitSockets: [
    makeExhibitSocket('wb_exh_garment_01', 'provenance_garment_mannequin', 'whitebirch_silk_loom_cloister', 42, 3.5, 6, -Math.PI / 2, { labelZh: '林织传世披风展架' }),
    makeExhibitSocket('wb_exh_flora_01', 'life_masterwork_stall', 'whitebirch_botanical_apothecary_ring', -42, 3.5, 6, Math.PI / 2, { labelZh: '珍稀种苗花架' }),
    makeExhibitSocket('wb_exh_companion_01', 'provenance_companion_alcove', 'whitebirch_silvermirror_terrace', -24, 0, 44, 0.5, { labelZh: '湖畔灵鹿栖亭' }),
  ],

  protectedZones: [
    { zoneId: 'wb_zone_core_envelope', purpose: 'capital_core_protection', polygon: rectPolygon(-76, 76, -76, 76) },
  ],

  craftsmanshipBudget: {
    tier: 'grand_royal_capital',
    minLandmarkDensityPer1000Sqm: 2.0,
    minHandcraftedLandmarks: 20,
    minMultiStoryFacadeRatio: 0.70,
    maxBareWallSpanM: 4.0,
    minElevationTerraces: 3,
    minLightingFixtures: 48,
    minLushVegetationClusters: 42,
    minPublicSeatingAndVignettes: 34,
    zeroBareWalls: true,
    cameraSightlineCorridors: [
      { corridorId: 'wb_vista_lake_to_canopy', from: { x: 0, y: 2, z: 68 }, to: { x: 0, y: 12, z: -56 }, descriptionZh: '自银镜湖栈望林泉剧场与树冠议厅层叠而上。' },
    ],
  },
});

const CAPITAL_IRONVEIN = deepFreeze({
  hubId: 'capital_copperanvil_ironvein',
  topologyVersion: GRAND_HUB_TOPOLOGY_VERSION,
  hubKind: 'royal_capital_core',
  polityId: 'polity_copperanvil',
  kingdomId: 'copperanvil_west',
  lexiconKey: 'city.ironvein',
  nameKey: 'hub.capital.ironvein.name',
  nameZh: '铁脉赤砧王都',
  nameEn: 'Ironvein Royal Hold',
  subtitleZh: '铜砧山国核心，巨炉锻造、机巧工坊与青纹银验矿库所在',
  legacyIds: ['ironvein_capital'],
  fixedLocalSceneDomain: false,
  proceduralBuildingExclusionMarginM: 14,

  protectedCoreFootprintM: { width: 150, depth: 150 },
  localBounds: { minX: -75, maxX: 75, minY: -4, maxY: 42, minZ: -75, maxZ: 75 },

  elevationTerraces: [
    { terraceId: 'iv_terrace_gate', level: 0, elevationY: 0.0, zRange: [22, 75], nameZh: '栈道商栈下阶', nameEn: 'Causeway Gate Terrace', retainingWallStyle: 'cyclopean_granite_and_copper_rivets' },
    { terraceId: 'iv_terrace_forge', level: 1, elevationY: 5.0, zRange: [-28, 22], nameZh: '赤砧锻造中阶', nameEn: 'Great Furnace Terrace', retainingWallStyle: 'fluted_basalt_pillars_and_braziers' },
    { terraceId: 'iv_terrace_vault', level: 2, elevationY: 10.0, zRange: [-75, -28], nameZh: '青纹银库上阶', nameEn: 'Veinsilver Assay Crown', retainingWallStyle: 'carved_dwarven_relief_parapet' },
  ],

  districts: [
    {
      districtId: 'ironvein_great_furnace_plaza',
      nameKey: 'hub.ironvein.district.great_furnace_plaza',
      nameZh: '赤砧巨炉广场',
      nameEn: 'Great Furnace Plaza',
      terraceLevel: 1,
      elevationY: 5.0,
      bounds: { minX: -30, maxX: 30, minZ: -24, maxZ: 20 },
      stories: 3,
      signatureLandmarks: ['monumental_runed_anvil', 'waterwheel_forge_bellows', 'molten_bronze_channels'],
      serviceKinds: ['master_anvil', 'weapon_enhancement', 'guild_forge_contract'],
      visualSignatureZh: '巨型赤铜石砧居中，水车风箱与青铜暖渠环绕炉火广场。',
    },
    {
      districtId: 'ironvein_clockwork_guild_arcade',
      nameKey: 'hub.ironvein.district.clockwork_guild_arcade',
      nameZh: '机巧工匠街',
      nameEn: 'Clockwork Guild Arcade',
      terraceLevel: 1,
      elevationY: 5.0,
      bounds: { minX: -74, maxX: -32, minZ: -26, maxZ: 22 },
      stories: 2,
      signatureLandmarks: ['gearworks_assembly_hall', 'precision_optics_bench', 'counterweight_lift_tower'],
      serviceKinds: ['clockwork_artisan', 'engineering_blueprints', 'tool_master'],
      visualSignatureZh: '铜齿轮拱门内设精密工坊、测绘仪台与配重货运升降塔。',
    },
    {
      districtId: 'ironvein_veinsilver_assay_vault',
      nameKey: 'hub.ironvein.district.veinsilver_assay_vault',
      nameZh: '青纹银验矿库',
      nameEn: 'Veinsilver Assay Vault',
      terraceLevel: 2,
      elevationY: 10.0,
      bounds: { minX: -40, maxX: 40, minZ: -74, maxZ: -30 },
      stories: 3,
      signatureLandmarks: ['ore_assay_exchange_hall', 'gemcutting_terrace', 'deep_shaft_rail_gate'],
      serviceKinds: ['ore_assay', 'gemcutter', 'deep_mine_access'],
      visualSignatureZh: '高阶玄武岩殿堂掌管青纹银成色鉴定与深矿轨道闸口。',
    },
    {
      districtId: 'ironvein_alehall_stone_gallery',
      nameKey: 'hub.ironvein.district.alehall_stone_gallery',
      nameZh: '石穹麦酒厅',
      nameEn: 'Alehall Stone Gallery',
      terraceLevel: 1,
      elevationY: 5.0,
      bounds: { minX: 32, maxX: 74, minZ: -26, maxZ: 22 },
      stories: 2,
      signatureLandmarks: ['vaulted_granite_brewery', 'roasted_hearth_gallery', 'stone_carver_row'],
      serviceKinds: ['mountain_brewery', 'hearth_tavern', 'masonry_blueprints'],
      visualSignatureZh: '双层石穹酒馆内酿山地麦酒，炭火烤肉香飘满阶梯长廊。',
    },
    {
      districtId: 'ironvein_master_armory_court',
      nameKey: 'hub.ironvein.district.master_armory_court',
      nameZh: '百炼兵甲院',
      nameEn: 'Master Armory Court',
      terraceLevel: 2,
      elevationY: 10.0,
      bounds: { minX: 42, maxX: 74, minZ: -74, maxZ: -30 },
      stories: 2,
      signatureLandmarks: ['masterwork_smithing_bays', 'oil_quench_basins', 'masterpiece_weapon_gallery'],
      serviceKinds: ['armorsmith', 'apex_material_forging', 'provenance_engraver'],
      visualSignatureZh: '油淬水池与双层兵甲长廊展示山国历代名匠打造的重甲与战斧。',
    },
    {
      districtId: 'ironvein_granite_causeway_gate',
      nameKey: 'hub.ironvein.district.granite_causeway_gate',
      nameZh: '花岗岩关栈',
      nameEn: 'Granite Causeway Gate',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: -48, maxX: 48, minZ: 24, maxZ: 74 },
      stories: 3,
      signatureLandmarks: ['twin_bastion_bridge', 'mule_train_switching_yard', 'mountain_signal_beacon'],
      serviceKinds: ['caravan_depot', 'mountain_guide', 'toll_customs'],
      visualSignatureZh: '双塔花岗岩关桥连通山国驮队换装场与高耸矿脉烽火台。',
    },
  ],

  serviceSockets: [
    makeSocket('iv_srv_great_anvil', 'master_anvil', 'ironvein_great_furnace_plaza', 0, 5.0, -4, 0, { labelZh: '赤砧巨炉主铁砧' }),
    makeSocket('iv_srv_clockwork', 'clockwork_artisan', 'ironvein_clockwork_guild_arcade', -52, 5.0, 0, Math.PI / 2, { labelZh: '机巧行会大师台' }),
    makeSocket('iv_srv_assay_vault', 'ore_assay', 'ironvein_veinsilver_assay_vault', 0, 10.0, -52, 0, { labelZh: '青纹银验矿官席' }),
    makeSocket('iv_srv_alehall', 'mountain_brewery', 'ironvein_alehall_stone_gallery', 52, 5.0, 0, -Math.PI / 2, { labelZh: '石穹酿酒长吧' }),
    makeSocket('iv_srv_armory', 'apex_material_forging', 'ironvein_master_armory_court', 56, 10.0, -48, -Math.PI / 2, { labelZh: '魔物素材精锻工位' }),
  ],

  arrivalSockets: [
    makeSocket('iv_arr_furnace_plaza', 'capital_arrival', 'ironvein_great_furnace_plaza', 0, 5.0, 12, Math.PI, { safeRadiusM: 4.5, labelZh: '巨炉广场落点' }),
    makeSocket('iv_arr_causeway_gate', 'guest_join_arrival', 'ironvein_granite_causeway_gate', 0, 0, 52, Math.PI, { safeRadiusM: 4.5, labelZh: '关栈访客会合点' }),
  ],

  roadPorts: [
    makePort('iv_road_east_heartland', 'mountain_highway', 'east', 75, 0, 44, Math.PI / 2, 12, { labelZh: '东出中原矿道' }),
    makePort('iv_road_south_caravan', 'caravan_road', 'south', 0, 0, 75, 0, 12, { labelZh: '南向花岗岩栈桥' }),
    makePort('iv_road_west_alpine', 'alpine_pass', 'west', -75, 5.0, -4, -Math.PI / 2, 10, { labelZh: '西境高山矿道' }),
  ],

  harborPorts: [],

  exhibitSockets: [
    makeExhibitSocket('iv_exh_weapon_01', 'provenance_weapon_pedestal', 'ironvein_master_armory_court', 52, 10.0, -58, 0, { labelZh: '百炼传世兵器座' }),
    makeExhibitSocket('iv_exh_craft_01', 'life_masterwork_stall', 'ironvein_clockwork_guild_arcade', -46, 5.0, 10, Math.PI / 2, { labelZh: '机巧蓝图展台' }),
    makeExhibitSocket('iv_exh_brew_01', 'life_masterwork_stall', 'ironvein_alehall_stone_gallery', 46, 5.0, 10, -Math.PI / 2, { labelZh: '陈酿珍品展示架' }),
  ],

  protectedZones: [
    { zoneId: 'iv_zone_core_envelope', purpose: 'capital_core_protection', polygon: rectPolygon(-75, 75, -75, 75) },
  ],

  craftsmanshipBudget: {
    tier: 'grand_royal_capital',
    minLandmarkDensityPer1000Sqm: 2.0,
    minHandcraftedLandmarks: 20,
    minMultiStoryFacadeRatio: 0.76,
    maxBareWallSpanM: 4.0,
    minElevationTerraces: 3,
    minLightingFixtures: 52,
    minLushVegetationClusters: 14,
    minPublicSeatingAndVignettes: 30,
    zeroBareWalls: true,
    cameraSightlineCorridors: [
      { corridorId: 'iv_vista_causeway_to_vault', from: { x: 0, y: 2, z: 68 }, to: { x: 0, y: 14, z: -56 }, descriptionZh: '越双塔栈桥见赤砧巨炉火光与高阶青纹银殿。' },
    ],
  },
});

const CAPITAL_FROSTGATE = deepFreeze({
  hubId: 'capital_ironthorn_frostgate',
  topologyVersion: GRAND_HUB_TOPOLOGY_VERSION,
  hubKind: 'royal_capital_core',
  polityId: 'polity_ironthorn',
  kingdomId: 'frostspine_north',
  lexiconKey: 'city.frostgate',
  nameKey: 'hub.capital.frostgate.name',
  nameZh: '铁荆霜关重城',
  nameEn: 'Frostgate Citadel',
  subtitleZh: '铁棘边疆锁钥，巨兽狩猎长厅、北境驯马与远征军需所在',
  legacyIds: ['frostgate_capital'],
  fixedLocalSceneDomain: false,
  proceduralBuildingExclusionMarginM: 14,

  protectedCoreFootprintM: { width: 144, depth: 144 },
  localBounds: { minX: -72, maxX: 72, minY: -2, maxY: 38, minZ: -72, maxZ: 72 },

  elevationTerraces: [
    { terraceId: 'fg_terrace_parade', level: 0, elevationY: 0.0, zRange: [-12, 72], nameZh: '霜关校场下阶', nameEn: 'Parade & Stables Terrace', retainingWallStyle: 'dark_slate_and_iron_studs' },
    { terraceId: 'fg_terrace_watchkeep', level: 1, elevationY: 6.0, zRange: [-72, -12], nameZh: '烽火堡垒上阶', nameEn: 'Beacon Watchkeep Terrace', retainingWallStyle: 'crenellated_froststone_battlements' },
  ],

  districts: [
    {
      districtId: 'frostgate_beacon_parade_court',
      nameKey: 'hub.frostgate.district.beacon_parade_court',
      nameZh: '霜关烽火校场',
      nameEn: 'Beacon Parade Court',
      terraceLevel: 1,
      elevationY: 6.0,
      bounds: { minX: -36, maxX: 36, minZ: -70, maxZ: -16 },
      stories: 3,
      signatureLandmarks: ['great_brazier_parade_square', 'northpass_watchtower_keep', 'frontier_muster_arch'],
      serviceKinds: ['frontier_command', 'expedition_muster', 'watchtower_overlook'],
      visualSignatureZh: '常燃巨盆烽火映照石砌校场与三层北境瞭望主堡。',
    },
    {
      districtId: 'frostgate_apex_hunters_lodge',
      nameKey: 'hub.frostgate.district.apex_hunters_lodge',
      nameZh: '巨兽猎人长厅',
      nameEn: 'Apex Hunters Lodge',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: -70, maxX: -14, minZ: -10, maxZ: 44 },
      stories: 2,
      signatureLandmarks: ['timber_slate_trophy_hall', 'tracking_map_room', 'monster_part_tannery'],
      serviceKinds: ['apex_hunt_board', 'monster_part_tanner', 'tracker_mentor'],
      visualSignatureZh: '重木板岩猎人长厅陈列北境魔物踪迹舆图与鞣革工场。',
    },
    {
      districtId: 'frostgate_frostmane_stables_yard',
      nameKey: 'hub.frostgate.district.frostmane_stables_yard',
      nameZh: '北境驯马院',
      nameEn: 'Frostmane Stables Yard',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: 14, maxX: 70, minZ: -10, maxZ: 44 },
      stories: 2,
      signatureLandmarks: ['heated_stone_stables', 'pack_beast_training_ring', 'master_saddlery_shed'],
      serviceKinds: ['mount_breeder', 'saddlery_craft', 'companion_caretaker'],
      visualSignatureZh: '暖壁石砌马厩与驯兽沙圈专为长途雪原坐骑与驮兽修筑。',
    },
    {
      districtId: 'frostgate_expedition_quartermaster',
      nameKey: 'hub.frostgate.district.expedition_quartermaster',
      nameZh: '远征军需库',
      nameEn: 'Expedition Quartermaster',
      terraceLevel: 1,
      elevationY: 6.0,
      bounds: { minX: 38, maxX: 70, minZ: -70, maxZ: -16 },
      stories: 2,
      signatureLandmarks: ['insulated_supply_vaults', 'fur_lined_outfitter', 'siege_field_smithy'],
      serviceKinds: ['expedition_quartermaster', 'winter_outfitter', 'field_smithy'],
      visualSignatureZh: '厚壁仓库储藏防寒披风、远征干粮与重型破甲器械。',
    },
    {
      districtId: 'frostgate_warmhearth_garrison_inn',
      nameKey: 'hub.frostgate.district.warmhearth_garrison_inn',
      nameZh: '暖炉边塞旅馆',
      nameEn: 'Warmhearth Garrison Inn',
      terraceLevel: 0,
      elevationY: 0.0,
      bounds: { minX: -40, maxX: 40, minZ: 46, maxZ: 70 },
      stories: 2,
      signatureLandmarks: ['thick_walled_stew_hall', 'geothermal_bathhouse', 'frontier_bard_hearth'],
      serviceKinds: ['frontier_tavern', 'warm_bathhouse', 'rumor_scout'],
      visualSignatureZh: '热汤铁锅与地热暖池迎候风雪归来的猎手与商队。',
    },
  ],

  serviceSockets: [
    makeSocket('fg_srv_command', 'frontier_command', 'frostgate_beacon_parade_court', 0, 6.0, -44, 0, { labelZh: '霜关边防总署' }),
    makeSocket('fg_srv_hunters_lodge', 'apex_hunt_board', 'frostgate_apex_hunters_lodge', -42, 0, 16, Math.PI / 2, { labelZh: '巨兽追踪委托台' }),
    makeSocket('fg_srv_stables', 'mount_breeder', 'frostgate_frostmane_stables_yard', 42, 0, 16, -Math.PI / 2, { labelZh: '北境坐骑驯养师' }),
    makeSocket('fg_srv_quartermaster', 'expedition_quartermaster', 'frostgate_expedition_quartermaster', 52, 6.0, -42, -Math.PI / 2, { labelZh: '远征军需官' }),
    makeSocket('fg_srv_warmhearth', 'frontier_tavern', 'frostgate_warmhearth_garrison_inn', 0, 0, 58, Math.PI, { labelZh: '暖炉旅馆长桌' }),
  ],

  arrivalSockets: [
    makeSocket('fg_arr_parade_court', 'capital_arrival', 'frostgate_beacon_parade_court', 0, 6.0, -26, 0, { safeRadiusM: 4.5, labelZh: '烽火校场落点' }),
    makeSocket('fg_arr_south_inn', 'guest_join_arrival', 'frostgate_warmhearth_garrison_inn', 0, 0, 42, Math.PI, { safeRadiusM: 4.5, labelZh: '南关旅馆会合点' }),
  ],

  roadPorts: [
    makePort('fg_road_north_pass', 'snow_pass_highway', 'north', 0, 6.0, -72, Math.PI, 12, { labelZh: '极北山口隘门' }),
    makePort('fg_road_south_heartland', 'imperial_highway', 'south', 0, 0, 72, 0, 12, { labelZh: '南向中原官道' }),
    makePort('fg_road_east_hunters', 'hunter_trail', 'east', 72, 0, 18, Math.PI / 2, 8, { labelZh: '东坡猎径' }),
  ],

  harborPorts: [],

  exhibitSockets: [
    makeExhibitSocket('fg_exh_trophy_01', 'apex_hunt_trophy_plinth', 'frostgate_apex_hunters_lodge', -34, 0, 26, Math.PI / 2, { maxDisplayScaleM: 3.4, labelZh: '巨兽狩猎战利台' }),
    makeExhibitSocket('fg_exh_mount_01', 'provenance_companion_alcove', 'frostgate_frostmane_stables_yard', 34, 0, 26, -Math.PI / 2, { maxDisplayScaleM: 3.6, labelZh: '名驹良兽展栏' }),
  ],

  protectedZones: [
    { zoneId: 'fg_zone_core_envelope', purpose: 'capital_core_protection', polygon: rectPolygon(-72, 72, -72, 72) },
  ],

  craftsmanshipBudget: {
    tier: 'grand_royal_capital',
    minLandmarkDensityPer1000Sqm: 1.85,
    minHandcraftedLandmarks: 18,
    minMultiStoryFacadeRatio: 0.72,
    maxBareWallSpanM: 4.2,
    minElevationTerraces: 2,
    minLightingFixtures: 42,
    minLushVegetationClusters: 16,
    minPublicSeatingAndVignettes: 28,
    zeroBareWalls: true,
    cameraSightlineCorridors: [
      { corridorId: 'fg_vista_south_to_beacon', from: { x: 0, y: 2, z: 64 }, to: { x: 0, y: 12, z: -56 }, descriptionZh: '经暖炉旅馆仰望双侧猎厅马厩与高阶烽火主堡。' },
    ],
  },
});

export const GRAND_HUB_ANCHORS = deepFreeze({
  hub_grand_freeport: HUB_GRAND_FREEPORT,
  capital_morningstar_dawncrest: CAPITAL_DAWNCREST,
  capital_emeraldbough_whitebirch: CAPITAL_WHITEBIRCH,
  capital_copperanvil_ironvein: CAPITAL_IRONVEIN,
  capital_ironthorn_frostgate: CAPITAL_FROSTGATE,
});

export const GRAND_HUB_ANCHOR_LIST = Object.freeze([
  GRAND_HUB_ANCHORS.hub_grand_freeport,
  GRAND_HUB_ANCHORS.capital_morningstar_dawncrest,
  GRAND_HUB_ANCHORS.capital_emeraldbough_whitebirch,
  GRAND_HUB_ANCHORS.capital_copperanvil_ironvein,
  GRAND_HUB_ANCHORS.capital_ironthorn_frostgate,
]);

export const OFFICIAL_STANDARD_WORLD_PRESETS = deepFreeze({
  standard_01: {
    presetId: 'standard_01',
    mode: 'official_curated',
    nameKey: 'world.preset.standard_01.name',
    nameZh: '灰湾初纪',
    nameEn: 'Greybay First Era',
    descriptionKey: 'world.preset.standard_01.desc',
    descriptionZh: '官方精选验证大陆，四城一港与外域地貌分布均衡，便于社区交流探索路线与联机聚会。',
    worldSeed: 'CINDER-STD-01-GREYBAYS-4917',
    generatorVersion: 3,
    hubTopologyVersion: GRAND_HUB_TOPOLOGY_VERSION,
    gameplayManifestHash: 'cinder_gameplay_v20_std01_baseline',
    rulesetHash: 'cinder_ruleset_v20_balanced',
    rarityPlanVersion: 1,
    defaultRarityPresetId: 'STANDARD_BALANCED',
    fixedHubIds: [
      'hub_grand_freeport',
      'capital_morningstar_dawncrest',
      'capital_emeraldbough_whitebirch',
      'capital_copperanvil_ironvein',
      'capital_ironthorn_frostgate',
    ],
    recommendedForMultiplayer: true,
    seasonEligible: false,
  },
});

/**
 * Resolves either a canonical hub ID or a legacy anchor alias (such as
 * `enclave_caravan_greysail_cove_port`) to the canonical hub ID.
 *
 * @param {unknown} idOrAlias
 * @returns {string | null}
 */
export function resolveCanonicalHubId(idOrAlias) {
  if (typeof idOrAlias !== 'string') return null;
  const trimmed = idOrAlias.trim();
  if (!trimmed) return null;
  if (Object.prototype.hasOwnProperty.call(GRAND_HUB_ANCHORS, trimmed)) {
    return trimmed;
  }
  const aliased = LEGACY_HUB_ANCHOR_ALIASES[trimmed] ?? LEGACY_HUB_ANCHOR_ALIASES[trimmed.toLowerCase()] ?? null;
  if (aliased && Object.prototype.hasOwnProperty.call(GRAND_HUB_ANCHORS, aliased)) {
    return aliased;
  }
  return null;
}

/**
 * Resolves a hub anchor specification by canonical ID or legacy ID alias.
 * Maps `enclave_caravan_greysail_cove_port` cleanly to `hub_grand_freeport`.
 *
 * @param {unknown} idOrAlias
 * @returns {Readonly<object> | null}
 */
export function resolveHubAnchorByLegacyId(idOrAlias) {
  const canonicalId = resolveCanonicalHubId(idOrAlias);
  return canonicalId ? GRAND_HUB_ANCHORS[canonicalId] : null;
}

/**
 * Returns an official curated world preset descriptor by presetId, or null if not found.
 *
 * @param {string} presetId
 * @returns {Readonly<object> | null}
 */
export function getOfficialWorldPreset(presetId) {
  if (typeof presetId !== 'string') return null;
  return OFFICIAL_STANDARD_WORLD_PRESETS[presetId.trim()] ?? null;
}

/**
 * Lists all official curated world presets.
 *
 * @returns {ReadonlyArray<Readonly<object>>}
 */
export function listOfficialWorldPresets() {
  return Object.freeze(Object.values(OFFICIAL_STANDARD_WORLD_PRESETS));
}

/**
 * Validates a single Grand Hub Anchor specification against luxury footprint,
 * district density, socket completeness, and zero-bare-wall craftsmanship constraints.
 *
 * @param {object} anchor
 * @returns {Readonly<{ valid: boolean, errors: ReadonlyArray<{ path: string, code: string, message: string }> }>}
 */
export function validateGrandHubAnchor(anchor) {
  const errors = [];
  const push = (path, code, message) => errors.push(Object.freeze({ path, code, message }));

  if (!anchor || typeof anchor !== 'object') {
    push('anchor', 'INVALID_ANCHOR', 'Hub anchor must be an object');
    return Object.freeze({ ok: false, valid: false, errors: Object.freeze(errors) });
  }

  const isFreeport = anchor.hubId === 'hub_grand_freeport';
  const minW = isFreeport ? 220 : 140;
  const minD = isFreeport ? 180 : 140;
  const fp = anchor.protectedCoreFootprintM;
  if (!fp || fp.width < minW || fp.depth < minD) {
    push(
      `${anchor.hubId}.protectedCoreFootprintM`,
      'FOOTPRINT_TOO_SMALL',
      `Hub "${anchor.hubId}" requires at least ${minW}m x ${minD}m protected core footprint`
    );
  }

  const expectedMinDistricts = isFreeport ? 9 : 5;
  if (!Array.isArray(anchor.districts) || anchor.districts.length < expectedMinDistricts) {
    push(
      `${anchor.hubId}.districts`,
      'INSUFFICIENT_DISTRICTS',
      `Hub "${anchor.hubId}" requires at least ${expectedMinDistricts} handcrafted districts`
    );
  }

  if (isFreeport && (!Array.isArray(anchor.elevationTerraces) || anchor.elevationTerraces.length < 3)) {
    push(`${anchor.hubId}.elevationTerraces`, 'INSUFFICIENT_TERRACES', 'Grand Freeport requires at least 3 elevation terraces');
  }

  if (!Array.isArray(anchor.serviceSockets) || anchor.serviceSockets.length === 0) {
    push(`${anchor.hubId}.serviceSockets`, 'MISSING_SERVICE_SOCKETS', 'Hub requires explicit serviceSockets');
  }
  if (!Array.isArray(anchor.arrivalSockets) || anchor.arrivalSockets.length === 0) {
    push(`${anchor.hubId}.arrivalSockets`, 'MISSING_ARRIVAL_SOCKETS', 'Hub requires explicit arrivalSockets');
  }
  if (!Array.isArray(anchor.roadPorts) || anchor.roadPorts.length === 0) {
    push(`${anchor.hubId}.roadPorts`, 'MISSING_ROAD_PORTS', 'Hub requires explicit roadPorts');
  }
  if (!Array.isArray(anchor.exhibitSockets) || anchor.exhibitSockets.length === 0) {
    push(`${anchor.hubId}.exhibitSockets`, 'MISSING_EXHIBIT_SOCKETS', 'Hub requires explicit exhibitSockets');
  }
  if (!Array.isArray(anchor.protectedZones) || anchor.protectedZones.length === 0) {
    push(`${anchor.hubId}.protectedZones`, 'MISSING_PROTECTED_ZONES', 'Hub requires explicit protectedZones');
  }

  const budget = anchor.craftsmanshipBudget;
  if (!budget || budget.zeroBareWalls !== true || !(budget.maxBareWallSpanM > 0 && budget.maxBareWallSpanM <= 4.5)) {
    push(
      `${anchor.hubId}.craftsmanshipBudget`,
      'WEAK_CRAFTSMANSHIP_BUDGET',
      'Hub craftsmanshipBudget must enforce zeroBareWalls=true and maxBareWallSpanM <= 4.5'
    );
  }

  return Object.freeze({ ok: errors.length === 0, valid: errors.length === 0, errors: Object.freeze(errors) });
}

/**
 * Validates all 5 canonical fixed hubs ("四城一港").
 */
export function validateAllGrandHubs() {
  const allErrors = [];
  for (const anchor of GRAND_HUB_ANCHOR_LIST) {
    const res = validateGrandHubAnchor(anchor);
    if (!res.valid) {
      allErrors.push(...res.errors);
    }
  }
  return Object.freeze({
    ok: allErrors.length === 0,
    valid: allErrors.length === 0,
    hubCount: GRAND_HUB_ANCHOR_LIST.length,
    errors: Object.freeze(allErrors),
  });
}
