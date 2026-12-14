/**
 * @file src/extensions/exploration/PelagicEightIslandsRegistry.js
 * WP-05-06 Authoritative Eight Pelagic Offshore Islands Registry, Explicit Evidence-Backed
 * Legacy ID Mapping Dictionary, Grounded Landing Anchors & Mainland Return Voyage Closed Loop.
 *
 * Blueprint Red-Line Invariant:
 *   Legacy island IDs MUST NEVER be mapped by array index (`islands[idx]`) or numeric prefix guessing.
 *   Only explicitly verified 1-to-1 semantic correspondences grounded in code and ecological evidence
 *   are mapped; any unverified or unknown legacy island ID/record is preserved verbatim in
 *   `unmappedLegacyIslandRecords` with a structured diagnostic report.
 */

import { SEA_LEVEL_Y } from '../../world/MacroWorldGraph.js';
import { SPATIAL_DOMAIN_IDS } from '../../ui/maps/index.js';

export const PELAGIC_EIGHT_ISLANDS_SCHEMA_VERSION = 1;

export const CANONICAL_PELAGIC_ISLAND_IDS = Object.freeze([
  'island_01_cliff_lighthouse_islet',
  'island_02_coral_atoll_pearl_lagoon',
  'island_03_sunken_golden_galleon_reef',
  'island_04_sea_cave_smuggler_cove',
  'island_05_volcanic_hotspring_blacksand',
  'island_06_chalk_cliff_seabird_roost',
  'island_07_mist_elven_astrolabe_ruins',
  'island_08_whaler_driftwood_supply_cay',
]);

export const CANONICAL_PELAGIC_ISLAND_ID_SET = new Set(CANONICAL_PELAGIC_ISLAND_IDS);

/**
 * Explicit 1-to-1 semantic correspondence evidence table between historical/platform island IDs
 * (SteamPlatformAndSaves.js:79-88, LegacySaveAdapter.js:77-86, FactionTerritoriesAndDiplomacy.js:5574)
 * and canonical runtime offshore island IDs (MaritimeSeafaringAndShips3D.js:2056-2240).
 *
 * Notice that ordinals 03, 04, 05, 06, 08 DO NOT align by array index, proving why index-based
 * mapping is strictly prohibited.
 */
export const EXPLICIT_LEGACY_ISLAND_EVIDENCE_CATALOG = Object.freeze([
  Object.freeze({
    legacyId: 'island_01_whitegull_lighthouse_key',
    canonicalIslandId: 'island_01_cliff_lighthouse_islet',
    sourceRef: 'src/platform/SteamPlatformAndSaves.js:80',
    evidenceZh: '南洋玄武岩断崖古灯塔孤岛，唯一灯塔守望人奥里安驻守航标岛，语义与方位完全唯一对应。',
  }),
  Object.freeze({
    legacyId: 'island_02_coral_siren_atoll',
    canonicalIslandId: 'island_02_coral_atoll_pearl_lagoon',
    sourceRef: 'src/platform/SteamPlatformAndSaves.js:81',
    evidenceZh: '东南暖海珊瑚环礁翡翠泻湖，唯一鹿角红珊与虹彩砗磲海珠环礁群岛。',
  }),
  Object.freeze({
    legacyId: 'island_03_basalt_guano_crag',
    canonicalIslandId: 'island_06_chalk_cliff_seabird_roost',
    sourceRef: 'src/platform/SteamPlatformAndSaves.js:82',
    evidenceZh: '信天翁与远洋海鸟筑巢沉积灵肥（maritime_albatross_guano_sack）的唯一海鸟崖岛（旧序号03对应运行态06）。',
  }),
  Object.freeze({
    legacyId: 'island_04_sunken_galleon_shoal',
    canonicalIslandId: 'island_03_sunken_golden_galleon_reef',
    sourceRef: 'src/platform/SteamPlatformAndSaves.js:83',
    evidenceZh: '倾斜卡于礁盘裂隙的沉没黄金香料大帆船暗礁区（旧序号04对应运行态03）。',
  }),
  Object.freeze({
    legacyId: 'island_05_ambergris_whale_isle',
    canonicalIslandId: 'island_08_whaler_driftwood_supply_cay',
    sourceRef: 'src/platform/SteamPlatformAndSaves.js:84',
    evidenceZh: '巨鲸肋骨拱门与老捕鲸人伊什梅尔驻守的鲸骨龙涎香浮木栈岛（旧序号05对应运行态08）。',
  }),
  Object.freeze({
    legacyId: 'island_06_monsoon_spice_archipelago',
    canonicalIslandId: 'island_04_sea_cave_smuggler_cove',
    sourceRef: 'src/platform/SteamPlatformAndSaves.js:85',
    evidenceZh: '西南海蚀石拱穹顶溶洞黑市贸易藏船湾，与 LegacySaveAdapter.js:83 权威双向存档映射完全一致（旧序号06对应运行态04）。',
  }),
  Object.freeze({
    legacyId: 'island_07_starfall_astrolabe_reef',
    canonicalIslandId: 'island_07_mist_elven_astrolabe_ruins',
    sourceRef: 'src/platform/SteamPlatformAndSaves.js:86',
    evidenceZh: '西洋薄雾中环列白理石残柱与自转青铜月长石航海星盘的古精灵遗迹岛。',
  }),
  Object.freeze({
    legacyId: 'island_08_cinder_volcanic_caldera_isle',
    canonicalIslandId: 'island_05_volcanic_hotspring_blacksand',
    sourceRef: 'src/platform/SteamPlatformAndSaves.js:87',
    evidenceZh: '海底地热喷发堆叠而成的火山硫晶温泉黑沙岛（旧序号08对应运行态05）。',
  }),
  Object.freeze({
    legacyId: 'island_06_sunken_galleon_atoll',
    canonicalIslandId: 'island_03_sunken_golden_galleon_reef',
    sourceRef: 'src/factions/FactionTerritoriesAndDiplomacy.js:5574',
    evidenceZh: '王都铁牢独腿老舵手密闻明确指明：白崖灯塔东南偏南航线双暗礁下满载海图的旧朝沉没商船，对应 (180, 1290) 沉没黄金商船暗礁区。',
  }),
]);

export const LEGACY_ISLAND_ID_TO_CANONICAL_MAP = Object.freeze(
  Object.fromEntries(
    EXPLICIT_LEGACY_ISLAND_EVIDENCE_CATALOG.map((entry) => [entry.legacyId, entry.canonicalIslandId])
  )
);

export const LEGACY_ISLAND_EVIDENCE_BY_ID = Object.freeze(
  Object.fromEntries(
    EXPLICIT_LEGACY_ISLAND_EVIDENCE_CATALOG.map((entry) => [entry.legacyId, entry])
  )
);

export const CANONICAL_TO_LEGACY_PLATFORM_ISLAND_MAP = Object.freeze({
  island_01_cliff_lighthouse_islet: 'island_01_whitegull_lighthouse_key',
  island_02_coral_atoll_pearl_lagoon: 'island_02_coral_siren_atoll',
  island_03_sunken_golden_galleon_reef: 'island_04_sunken_galleon_shoal',
  island_04_sea_cave_smuggler_cove: 'island_06_monsoon_spice_archipelago',
  island_05_volcanic_hotspring_blacksand: 'island_08_cinder_volcanic_caldera_isle',
  island_06_chalk_cliff_seabird_roost: 'island_03_basalt_guano_crag',
  island_07_mist_elven_astrolabe_ruins: 'island_07_starfall_astrolabe_reef',
  island_08_whaler_driftwood_supply_cay: 'island_05_ambergris_whale_isle',
});

/**
 * Mainland Mother Harbors paired with the 8 Pelagic Islands for deterministic return voyages.
 * Coordinates match SIX_COASTAL_HARBOR_WHARVES in MaritimeSeafaringAndShips3D.js.
 */
export const MAINLAND_RETURN_HARBORS_BY_ID = Object.freeze({
  harbor_01_seagull_estuary_port: Object.freeze({
    harborId: 'harbor_01_seagull_estuary_port',
    nameZh: '白鸥河口王家深水商港',
    harborOrigin: Object.freeze({ x: 320, y: SEA_LEVEL_Y, z: 746 }),
    seawardApproachPos: Object.freeze({ x: 327.6, y: SEA_LEVEL_Y, z: 770.5 }),
    pierDisembarkPos: Object.freeze({ x: 323.2, y: SEA_LEVEL_Y + 1.0, z: 755.5 }),
  }),
  harbor_02_coralwatch_emerald_wharf: Object.freeze({
    harborId: 'harbor_02_coralwatch_emerald_wharf',
    nameZh: '珊瑚望海翠环木栈港',
    harborOrigin: Object.freeze({ x: 880, y: SEA_LEVEL_Y, z: 754 }),
    seawardApproachPos: Object.freeze({ x: 890.5, y: SEA_LEVEL_Y, z: 777.4 }),
    pierDisembarkPos: Object.freeze({ x: 885.2, y: SEA_LEVEL_Y + 1.0, z: 763.9 }),
  }),
  harbor_03_bellchannel_free_anchorage: Object.freeze({
    harborId: 'harbor_03_bellchannel_free_anchorage',
    nameZh: '圣钟海峡自由锚地栈桥',
    harborOrigin: Object.freeze({ x: -180, y: SEA_LEVEL_Y, z: 822 }),
    seawardApproachPos: Object.freeze({ x: -172.4, y: SEA_LEVEL_Y, z: 846.5 }),
    pierDisembarkPos: Object.freeze({ x: -176.0, y: SEA_LEVEL_Y + 1.0, z: 832.5 }),
  }),
  harbor_04_warmbay_copperanvil_foundry_pier: Object.freeze({
    harborId: 'harbor_04_warmbay_copperanvil_foundry_pier',
    nameZh: '暖湾矮人铁栈煤港',
    harborOrigin: Object.freeze({ x: -760, y: SEA_LEVEL_Y, z: 814 }),
    seawardApproachPos: Object.freeze({ x: -748.1, y: SEA_LEVEL_Y, z: 836.7 }),
    pierDisembarkPos: Object.freeze({ x: -754.2, y: SEA_LEVEL_Y + 1.0, z: 823.6 }),
  }),
  harbor_05_sunset_cove_west_jetty: Object.freeze({
    harborId: 'harbor_05_sunset_cove_west_jetty',
    nameZh: '落日西湾礁石长栈',
    harborOrigin: Object.freeze({ x: -1068, y: SEA_LEVEL_Y, z: 520 }),
    seawardApproachPos: Object.freeze({ x: -1092.5, y: SEA_LEVEL_Y, z: 527.6 }),
    pierDisembarkPos: Object.freeze({ x: -1078.5, y: SEA_LEVEL_Y + 1.0, z: 524.0 }),
  }),
  harbor_06_mistcape_northwest_wharf: Object.freeze({
    harborId: 'harbor_06_mistcape_northwest_wharf',
    nameZh: '雾角西海捕鲸古码头',
    harborOrigin: Object.freeze({ x: -1194, y: SEA_LEVEL_Y, z: 240 }),
    seawardApproachPos: Object.freeze({ x: -1218.5, y: SEA_LEVEL_Y, z: 247.6 }),
    pierDisembarkPos: Object.freeze({ x: -1204.5, y: SEA_LEVEL_Y + 1.0, z: 244.0 }),
  }),
});

function buildReturnRouteSpec(islandCenter, anchoragePoint, homeHarborId) {
  const harbor = MAINLAND_RETURN_HARBORS_BY_ID[homeHarborId] || MAINLAND_RETURN_HARBORS_BY_ID.harbor_01_seagull_estuary_port;
  const midX = Number(((anchoragePoint.x + harbor.seawardApproachPos.x) * 0.5).toFixed(2));
  const midZ = Number(((anchoragePoint.z + harbor.seawardApproachPos.z) * 0.5).toFixed(2));
  const dx = harbor.seawardApproachPos.x - anchoragePoint.x;
  const dz = harbor.seawardApproachPos.z - anchoragePoint.z;
  return Object.freeze({
    homeHarborId: harbor.harborId,
    homeHarborNameZh: harbor.nameZh,
    voyageDistanceM: Number(Math.hypot(dx, dz).toFixed(2)),
    returnHeadingYawRad: Number(Math.atan2(dx, dz).toFixed(4)),
    harborSeawardApproachPos: harbor.seawardApproachPos,
    harborPierDisembarkPos: harbor.pierDisembarkPos,
    waypoints: Object.freeze([
      Object.freeze({ step: 'anchorage_departure', x: anchoragePoint.x, y: SEA_LEVEL_Y, z: anchoragePoint.z }),
      Object.freeze({ step: 'open_sea_fairway', x: midX, y: SEA_LEVEL_Y, z: midZ }),
      Object.freeze({
        step: 'harbor_channel_approach',
        x: harbor.seawardApproachPos.x,
        y: SEA_LEVEL_Y,
        z: harbor.seawardApproachPos.z,
      }),
      Object.freeze({
        step: 'harbor_pier_landfall',
        x: harbor.pierDisembarkPos.x,
        y: harbor.pierDisembarkPos.y,
        z: harbor.pierDisembarkPos.z,
      }),
    ]),
    islandCenterRef: Object.freeze({ x: islandCenter.x, z: islandCenter.z }),
  });
}

function createAuthoritativeIslandEntry(raw) {
  const center = Object.freeze({ x: raw.x, y: SEA_LEVEL_Y, z: raw.z });
  const anchoragePoint = Object.freeze({
    x: raw.anchoragePoint.x,
    y: SEA_LEVEL_Y,
    z: raw.anchoragePoint.z,
  });
  const landingAnchorPos = Object.freeze({
    x: raw.landingPos.x,
    y: Number((SEA_LEVEL_Y + raw.landingElevationAboveSeaM).toFixed(3)),
    z: raw.landingPos.z,
    yawRad: raw.landingYawRad,
    clearanceRadiusM: 2.2,
    surfaceElevationAboveSeaM: raw.landingElevationAboveSeaM,
  });
  const returnEmbarkAnchorPos = Object.freeze({
    x: Number((landingAnchorPos.x + raw.embarkOffset.x).toFixed(2)),
    y: Number(Math.max(SEA_LEVEL_Y + 0.48, landingAnchorPos.y - 0.06).toFixed(3)),
    z: Number((landingAnchorPos.z + raw.embarkOffset.z).toFixed(2)),
    interactRadiusM: 6.5,
    promptZh: '[F] 登艇返回大船并启航归港',
  });
  const returnVoyageRoute = buildReturnRouteSpec(center, anchoragePoint, raw.homeReturnHarborId);
  const markers = Object.freeze([
    ...raw.markers.map((m) =>
      Object.freeze({
        markerId: m.markerId,
        kind: m.kind,
        labelZh: m.labelZh,
        x: Number((center.x + m.offset.x).toFixed(2)),
        y: Number((SEA_LEVEL_Y + m.offset.y).toFixed(3)),
        z: Number((center.z + m.offset.z).toFixed(2)),
        interactRadiusM: m.interactRadiusM || 4.5,
        rewardOrActionId: m.rewardOrActionId || null,
      })
    ),
    Object.freeze({
      markerId: `${raw.islandId}__marker_return_skiff`,
      kind: 'return_embark_post',
      labelZh: `${raw.nameZh}系缆返航栈桩`,
      x: returnEmbarkAnchorPos.x,
      y: returnEmbarkAnchorPos.y,
      z: returnEmbarkAnchorPos.z,
      interactRadiusM: returnEmbarkAnchorPos.interactRadiusM,
      rewardOrActionId: 'embark_and_return_voyage',
    }),
  ]);

  return Object.freeze({
    islandId: raw.islandId,
    id: raw.islandId,
    legacyPlatformId: CANONICAL_TO_LEGACY_PLATFORM_ISLAND_MAP[raw.islandId],
    nameZh: raw.nameZh,
    nameEn: raw.nameEn,
    oceanRegion: raw.oceanRegion,
    archetype: raw.archetype,
    spatialDomainId: SPATIAL_DOMAIN_IDS.VESSEL_DECK,
    center,
    x: raw.x,
    y: SEA_LEVEL_Y,
    z: raw.z,
    islandRadiusM: raw.islandRadiusM,
    rockCoreObstacleRadiusM: raw.rockCoreObstacleRadiusM,
    anchorageRadiusM: raw.anchorageRadiusM,
    minApproachDraftM: raw.minApproachDraftM,
    anchoragePoint,
    landingAnchorPos,
    landingBeachPos: Object.freeze({
      x: landingAnchorPos.x,
      y: landingAnchorPos.y,
      z: landingAnchorPos.z,
    }),
    returnEmbarkAnchorPos,
    homeReturnHarborId: raw.homeReturnHarborId,
    returnVoyageRoute,
    specialtyCargoId: raw.specialtyCargoId,
    explorationMarkers: markers,
  });
}

export const PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG = Object.freeze([
  createAuthoritativeIslandEntry({
    islandId: 'island_01_cliff_lighthouse_islet',
    nameZh: '断崖古灯塔孤岛',
    nameEn: 'Crag-Cliff Ancient Lighthouse Islet',
    oceanRegion: 'southern_ocean',
    archetype: 'cliff_lighthouse_islet',
    x: -240,
    z: 1120,
    islandRadiusM: 28.0,
    rockCoreObstacleRadiusM: 6.5,
    anchorageRadiusM: 54.0,
    minApproachDraftM: 0.4,
    anchoragePoint: { x: -240, z: 1084 },
    landingPos: { x: -240, z: 1096 },
    landingElevationAboveSeaM: 0.65,
    landingYawRad: 0.0,
    embarkOffset: { x: 1.4, z: -2.2 },
    homeReturnHarborId: 'harbor_03_bellchannel_free_anchorage',
    specialtyCargoId: 'item_ancient_nautical_star_chart',
    markers: [
      {
        markerId: 'marker_isl01_keeper_orion',
        kind: 'resident_npc',
        labelZh: '守塔老水手奥里安',
        offset: { x: 2.5, y: 5.4, z: -3.0 },
        rewardOrActionId: 'npc_old_keeper_orion',
      },
      {
        markerId: 'marker_isl01_seasoned_spruce_rack',
        kind: 'specialty_harvest',
        labelZh: '三年海风风干云杉木架',
        offset: { x: -4.5, y: 5.2, z: -2.0 },
        rewardOrActionId: 'node_lighthouse_wind_seasoned_spruce',
      },
    ],
  }),
  createAuthoritativeIslandEntry({
    islandId: 'island_02_coral_atoll_pearl_lagoon',
    nameZh: '珊瑚环礁珍珠浅湾',
    nameEn: 'Coral Atoll Pearl Lagoon',
    oceanRegion: 'southeastern_warm_sea',
    archetype: 'coral_atoll_lagoon',
    x: 640,
    z: 1140,
    islandRadiusM: 34.0,
    rockCoreObstacleRadiusM: 4.0,
    anchorageRadiusM: 60.0,
    minApproachDraftM: 0.4,
    anchoragePoint: { x: 640, z: 1098 },
    landingPos: { x: 640, z: 1112 },
    landingElevationAboveSeaM: 0.55,
    landingYawRad: 0.0,
    embarkOffset: { x: -1.5, z: -2.4 },
    homeReturnHarborId: 'harbor_02_coralwatch_emerald_wharf',
    specialtyCargoId: 'maritime_rainbow_sea_pearl',
    markers: [
      {
        markerId: 'marker_isl02_rainbow_pearl_bed',
        kind: 'specialty_harvest',
        labelZh: '泻湖虹彩砗磲珍珠母贝床',
        offset: { x: 0.8, y: 0.55, z: 3.6 },
        rewardOrActionId: 'node_atoll_rainbow_pearl_oyster',
      },
      {
        markerId: 'marker_isl02_sea_urchin_shelf',
        kind: 'specialty_harvest',
        labelZh: '翡翠泻湖紫棘海胆礁盘',
        offset: { x: -3.6, y: 0.55, z: 2.2 },
        rewardOrActionId: 'node_atoll_purple_sea_urchin_bed',
      },
    ],
  }),
  createAuthoritativeIslandEntry({
    islandId: 'island_03_sunken_golden_galleon_reef',
    nameZh: '沉没黄金商船暗礁区',
    nameEn: 'Sunken Golden Galleon Jagged Reefs',
    oceanRegion: 'deep_southern_reefs',
    archetype: 'sunken_galleon_reef',
    x: 180,
    z: 1290,
    islandRadiusM: 30.0,
    rockCoreObstacleRadiusM: 5.2,
    anchorageRadiusM: 58.0,
    minApproachDraftM: 0.45,
    anchoragePoint: { x: 180, z: 1252 },
    landingPos: { x: 184, z: 1278 },
    landingElevationAboveSeaM: 0.60,
    landingYawRad: -0.25,
    embarkOffset: { x: -1.6, z: -2.5 },
    homeReturnHarborId: 'harbor_03_bellchannel_free_anchorage',
    specialtyCargoId: 'maritime_brine_gilded_spice_chest',
    markers: [
      {
        markerId: 'marker_isl03_gilded_stern_hold',
        kind: 'shipwreck_salvage',
        labelZh: '黄金大帆船倾侧尾舱遗宝箱',
        offset: { x: 5.0, y: 0.9, z: 2.0 },
        rewardOrActionId: 'maritime_brine_gilded_spice_chest',
      },
      {
        markerId: 'marker_isl03_nautical_chart_tube',
        kind: 'relic_discovery',
        labelZh: '蜡封铜管羊皮古海图',
        offset: { x: -3.0, y: 0.85, z: -4.0 },
        rewardOrActionId: 'item_ancient_nautical_star_chart',
      },
    ],
  }),
  createAuthoritativeIslandEntry({
    islandId: 'island_04_sea_cave_smuggler_cove',
    nameZh: '海蚀溶洞走私者藏船湾',
    nameEn: 'Sea-Cave Smuggler Hidden Cove',
    oceanRegion: 'southwestern_sea_stacks',
    archetype: 'sea_erosion_smuggler_cove',
    x: -820,
    z: 1160,
    islandRadiusM: 32.0,
    rockCoreObstacleRadiusM: 5.5,
    anchorageRadiusM: 58.0,
    minApproachDraftM: 0.38,
    anchoragePoint: { x: -820, z: 1122 },
    landingPos: { x: -820, z: 1146 },
    landingElevationAboveSeaM: 0.62,
    landingYawRad: 0.0,
    embarkOffset: { x: 1.5, z: -2.5 },
    homeReturnHarborId: 'harbor_04_warmbay_copperanvil_foundry_pier',
    specialtyCargoId: 'maritime_smuggler_ambergris_cask',
    markers: [
      {
        markerId: 'marker_isl04_broker_vesper',
        kind: 'resident_npc',
        labelZh: '暗潮账房维斯帕',
        offset: { x: -3.2, y: 1.5, z: 2.0 },
        rewardOrActionId: 'npc_cove_broker_vesper',
      },
      {
        markerId: 'marker_isl04_ambergris_catwalk',
        kind: 'specialty_harvest',
        labelZh: '海蚀悬挑木栈灰琥珀龙涎香桶',
        offset: { x: -5.5, y: 1.2, z: -1.5 },
        rewardOrActionId: 'maritime_smuggler_ambergris_cask',
      },
    ],
  }),
  createAuthoritativeIslandEntry({
    islandId: 'island_05_volcanic_hotspring_blacksand',
    nameZh: '火山温泉黑沙岛',
    nameEn: 'Volcanic Hot-Spring Black-Sand Island',
    oceanRegion: 'southwestern_volcanic_trench',
    archetype: 'volcanic_hotspring_blacksand',
    x: -1360,
    z: 960,
    islandRadiusM: 34.0,
    rockCoreObstacleRadiusM: 8.2,
    anchorageRadiusM: 62.0,
    minApproachDraftM: 0.5,
    anchoragePoint: { x: -1320, z: 942 },
    landingPos: { x: -1336, z: 952 },
    landingElevationAboveSeaM: 0.65,
    landingYawRad: -1.18,
    embarkOffset: { x: 2.4, z: -1.4 },
    homeReturnHarborId: 'harbor_04_warmbay_copperanvil_foundry_pier',
    specialtyCargoId: 'maritime_volcanic_brimstone_crystal',
    markers: [
      {
        markerId: 'marker_isl05_geothermal_spring_pool',
        kind: 'restoration_shrine',
        labelZh: '翠蓝地热硫磺温泉疗愈池',
        offset: { x: 4.2, y: 4.8, z: -2.0 },
        rewardOrActionId: 'hotspring_vitality_soak',
      },
      {
        markerId: 'marker_isl05_brimstone_outcrop',
        kind: 'specialty_harvest',
        labelZh: '黑沙火山口高纯硫晶簇',
        offset: { x: 6.5, y: 4.6, z: 1.8 },
        rewardOrActionId: 'maritime_volcanic_brimstone_crystal',
      },
    ],
  }),
  createAuthoritativeIslandEntry({
    islandId: 'island_06_chalk_cliff_seabird_roost',
    nameZh: '远洋海鸟栖息白垩崖岛',
    nameEn: 'Pelagic Seabird Chalk-Cliff Roost Island',
    oceanRegion: 'southeastern_pelagic_shelf',
    archetype: 'chalk_cliff_seabird_roost',
    x: 1080,
    z: 1110,
    islandRadiusM: 29.0,
    rockCoreObstacleRadiusM: 7.0,
    anchorageRadiusM: 55.0,
    minApproachDraftM: 0.45,
    anchoragePoint: { x: 1080, z: 1072 },
    landingPos: { x: 1076, z: 1086 },
    landingElevationAboveSeaM: 0.62,
    landingYawRad: 0.16,
    embarkOffset: { x: 1.2, z: -2.2 },
    homeReturnHarborId: 'harbor_02_coralwatch_emerald_wharf',
    specialtyCargoId: 'maritime_albatross_guano_sack',
    markers: [
      {
        markerId: 'marker_isl06_chalk_rope_ladder',
        kind: 'climbing_access',
        labelZh: '白垩北壁攀崖麻绳梯',
        offset: { x: 0.0, y: 1.2, z: -14.0 },
        rewardOrActionId: 'ascend_chalk_roost_terrace',
      },
      {
        markerId: 'marker_isl06_albatross_guano_terrace',
        kind: 'specialty_harvest',
        labelZh: '信天翁筑巢崖顶沃土灵肥台',
        offset: { x: -3.5, y: 5.5, z: -4.5 },
        rewardOrActionId: 'maritime_albatross_guano_sack',
      },
    ],
  }),
  createAuthoritativeIslandEntry({
    islandId: 'island_07_mist_elven_astrolabe_ruins',
    nameZh: '迷雾古精灵航海星盘遗迹岛',
    nameEn: 'Mist-Shrouded Elven Celestial Astrolabe Ruin Island',
    oceanRegion: 'far_western_mist_sea',
    archetype: 'elven_astrolabe_ruins',
    x: -1480,
    z: 620,
    islandRadiusM: 32.0,
    rockCoreObstacleRadiusM: 6.2,
    anchorageRadiusM: 60.0,
    minApproachDraftM: 0.5,
    anchoragePoint: { x: -1438, z: 620 },
    landingPos: { x: -1454, z: 620 },
    landingElevationAboveSeaM: 0.68,
    landingYawRad: -Math.PI * 0.5,
    embarkOffset: { x: 2.5, z: 1.2 },
    homeReturnHarborId: 'harbor_05_sunset_cove_west_jetty',
    specialtyCargoId: 'maritime_moonstone_astrolabe_shard',
    markers: [
      {
        markerId: 'marker_isl07_celestial_astrolabe_core',
        kind: 'navigation_monument',
        labelZh: '古精灵青铜月长石自转星盘',
        offset: { x: 0.0, y: 5.2, z: 0.0 },
        rewardOrActionId: 'attune_astral_wind_bonus',
      },
      {
        markerId: 'marker_isl07_silver_string_pillar',
        kind: 'specialty_harvest',
        labelZh: '白理石残柱星辉银弦晶丝龛',
        offset: { x: 7.2, y: 4.4, z: -4.2 },
        rewardOrActionId: 'elven_astral_silver_string_filament',
      },
    ],
  }),
  createAuthoritativeIslandEntry({
    islandId: 'island_08_whaler_driftwood_supply_cay',
    nameZh: '远洋捕鲸人与老渔夫浮木补给栈岛',
    nameEn: 'Pelagic Whaler & Old Fisherman Driftwood Supply Cay',
    oceanRegion: 'northwestern_pelagic_grounds',
    archetype: 'whaler_driftwood_supply_cay',
    x: -1460,
    z: 310,
    islandRadiusM: 27.0,
    rockCoreObstacleRadiusM: 4.5,
    anchorageRadiusM: 54.0,
    minApproachDraftM: 0.4,
    anchoragePoint: { x: -1422, z: 310 },
    landingPos: { x: -1436, z: 310 },
    landingElevationAboveSeaM: 0.72,
    landingYawRad: -Math.PI * 0.5,
    embarkOffset: { x: 2.4, z: -1.2 },
    homeReturnHarborId: 'harbor_06_mistcape_northwest_wharf',
    specialtyCargoId: 'maritime_smuggler_ambergris_cask',
    markers: [
      {
        markerId: 'marker_isl08_old_whaler_ishmael',
        kind: 'resident_npc',
        labelZh: '老捕鲸人伊什梅尔补给栈台',
        offset: { x: 3.0, y: 1.4, z: 1.5 },
        rewardOrActionId: 'npc_old_whaler_ishmael',
      },
      {
        markerId: 'marker_isl08_smokehouse_whalebone_rack',
        kind: 'specialty_harvest',
        labelZh: '巨鲸肋骨熏鱼棚与陈化琴码架',
        offset: { x: -4.8, y: 1.35, z: 3.2 },
        rewardOrActionId: 'seasoned_whalebone_bridge_blank',
      },
    ],
  }),
]);

export const PELAGIC_EIGHT_ISLANDS_BY_ID = Object.freeze(
  Object.fromEntries(PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG.map((isl) => [isl.islandId, isl]))
);

function clonePlainJson(value) {
  if (value === null || value === undefined) return value;
  return JSON.parse(JSON.stringify(value));
}

/**
 * Resolves a canonical or verified legacy island ID strictly by explicit dictionary lookup.
 * NEVER maps numeric array indices (0..7, 1..8) or bare ordinal prefixes ('island_03').
 */
export function resolvePelagicIslandId(rawIdOrRecord, sourceField = 'unknown') {
  const rawRecord =
    rawIdOrRecord && typeof rawIdOrRecord === 'object' ? clonePlainJson(rawIdOrRecord) : rawIdOrRecord;

  if (typeof rawIdOrRecord === 'number') {
    return {
      ok: false,
      mapped: false,
      isCanonical: false,
      canonicalIslandId: null,
      legacySourceId: null,
      evidence: null,
      unmappedRecord: {
        rawId: String(rawIdOrRecord),
        rawRecord,
        sourceField,
        reasonCode: 'ARRAY_INDEX_GUESSING_FORBIDDEN',
        diagnosticZh: `拒绝按数值下标 (${rawIdOrRecord}) 盲猜岛屿映射，已原样保留记录。`,
      },
    };
  }

  const candidateStr =
    typeof rawIdOrRecord === 'string'
      ? rawIdOrRecord.trim()
      : rawIdOrRecord && typeof rawIdOrRecord === 'object'
        ? String(rawIdOrRecord.islandId ?? rawIdOrRecord.id ?? '').trim()
        : '';

  if (!candidateStr) {
    return {
      ok: false,
      mapped: false,
      isCanonical: false,
      canonicalIslandId: null,
      legacySourceId: null,
      evidence: null,
      unmappedRecord: {
        rawId: '',
        rawRecord,
        sourceField,
        reasonCode: 'EMPTY_OR_NON_STRING_ISLAND_RECORD',
        diagnosticZh: '岛屿标识为空或缺少可验证字符串字段，已原样保留原始记录。',
      },
    };
  }

  if (/^(?:\d+|island_0?[1-9])$/i.test(candidateStr)) {
    return {
      ok: false,
      mapped: false,
      isCanonical: false,
      canonicalIslandId: null,
      legacySourceId: candidateStr,
      evidence: null,
      unmappedRecord: {
        rawId: candidateStr,
        rawRecord,
        sourceField,
        reasonCode: 'BARE_ORDINAL_INDEX_FORBIDDEN',
        diagnosticZh: `裸序号标识 "${candidateStr}" 缺乏语义证据，严禁按数组下标猜测映射，已原样保留。`,
      },
    };
  }

  if (CANONICAL_PELAGIC_ISLAND_ID_SET.has(candidateStr)) {
    return {
      ok: true,
      mapped: true,
      isCanonical: true,
      canonicalIslandId: candidateStr,
      legacySourceId: null,
      evidence: null,
      unmappedRecord: null,
    };
  }

  const mappedCanonical = LEGACY_ISLAND_ID_TO_CANONICAL_MAP[candidateStr] || null;
  if (mappedCanonical) {
    return {
      ok: true,
      mapped: true,
      isCanonical: false,
      canonicalIslandId: mappedCanonical,
      legacySourceId: candidateStr,
      evidence: LEGACY_ISLAND_EVIDENCE_BY_ID[candidateStr] || null,
      unmappedRecord: null,
    };
  }

  return {
    ok: false,
    mapped: false,
    isCanonical: false,
    canonicalIslandId: null,
    legacySourceId: candidateStr,
    evidence: null,
    unmappedRecord: {
      rawId: candidateStr,
      rawRecord,
      sourceField,
      reasonCode: 'UNVERIFIED_LEGACY_ISLAND_ID_PRESERVED',
      diagnosticZh: `未知历史岛屿 ID "${candidateStr}" 无确凿一对一语义证据，按蓝图规范保留原始数据并附诊断报告。`,
    },
  };
}

export class PelagicEightIslandsRegistry {
  constructor(options = {}) {
    this.seaLevelY = Number.isFinite(Number(options.seaLevelY)) ? Number(options.seaLevelY) : SEA_LEVEL_Y;
    this._discoveredIslandIds = new Set();
    this._landedIslandIds = new Set();
    this._visitRecordsById = new Map();
    this._unmappedLegacyIslandRecords = [];
    this._activeIslandLanding = null;

    if (options.initialSnapshot) {
      this.restore(options.initialSnapshot);
    }
  }

  getAllIslands() {
    return PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG;
  }

  getDiscoveredIslandIds() {
    return [...this._discoveredIslandIds];
  }

  getLandedIslandIds() {
    return [...this._landedIslandIds];
  }

  getUnmappedLegacyIslandRecords() {
    return this._unmappedLegacyIslandRecords.map((rec) => clonePlainJson(rec));
  }

  getActiveIslandLanding() {
    return this._activeIslandLanding ? clonePlainJson(this._activeIslandLanding) : null;
  }

  resolveIslandId(rawIdOrRecord, sourceField = 'lookup') {
    return resolvePelagicIslandId(rawIdOrRecord, sourceField);
  }

  getIslandDescriptor(rawIdOrRecord) {
    const res = resolvePelagicIslandId(rawIdOrRecord, 'descriptor_query');
    if (!res.ok || !res.canonicalIslandId) return null;
    return PELAGIC_EIGHT_ISLANDS_BY_ID[res.canonicalIslandId] || null;
  }

  /**
   * Computes deterministic dry-land ground elevation on an offshore island, including its
   * landing beach apron / timber jetty (`landingAnchorPos`) and elevated summit terrace,
   * guaranteeing characters never sink below `SEA_LEVEL_Y`.
   */
  sampleIslandGroundElevation(islandIdOrLegacy, wx, wz) {
    const desc = this.getIslandDescriptor(islandIdOrLegacy);
    if (!desc) return null;
    const x = Number(wx);
    const z = Number(wz);
    if (!Number.isFinite(x) || !Number.isFinite(z)) {
      return desc.landingAnchorPos.y;
    }

    const dLanding = Math.hypot(x - desc.landingAnchorPos.x, z - desc.landingAnchorPos.z);
    if (dLanding <= 6.5) {
      return desc.landingAnchorPos.y;
    }

    const dEmbark = Math.hypot(x - desc.returnEmbarkAnchorPos.x, z - desc.returnEmbarkAnchorPos.z);
    if (dEmbark <= 4.5) {
      return desc.returnEmbarkAnchorPos.y;
    }

    const dCenter = Math.hypot(x - desc.center.x, z - desc.center.z);
    if (dCenter <= desc.islandRadiusM + 2.0) {
      const t = Math.max(0, 1 - dCenter / (desc.islandRadiusM + 2.0));
      const domeLift = 0.55 + t * 3.8;
      return Number((this.seaLevelY + domeLift).toFixed(3));
    }

    return null;
  }

  /**
   * Verifies that a candidate landing position on an island is strictly above sea level
   * and outside any central impassable rock core / lighthouse masonry tower.
   */
  isSafeIslandFootPosition(islandIdOrLegacy, pos) {
    const desc = this.getIslandDescriptor(islandIdOrLegacy);
    if (!desc || !pos) return { ok: false, reason: 'unknown_island_or_position' };
    const x = Number(pos.x);
    const y = Number(pos.y);
    const z = Number(pos.z);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      return { ok: false, reason: 'non_finite_coordinates' };
    }
    if (y < this.seaLevelY + 0.35) {
      return {
        ok: false,
        reason: 'submerged_below_safe_beach_elevation',
        y,
        minSafeY: Number((this.seaLevelY + 0.35).toFixed(3)),
      };
    }
    const dCenter = Math.hypot(x - desc.center.x, z - desc.center.z);
    if (dCenter < desc.rockCoreObstacleRadiusM) {
      return {
        ok: false,
        reason: 'inside_central_rock_or_tower_core',
        distanceToCenterM: Number(dCenter.toFixed(2)),
        minClearRadiusM: desc.rockCoreObstacleRadiusM,
      };
    }
    if (dCenter > desc.islandRadiusM + 6.0) {
      return {
        ok: false,
        reason: 'outside_island_shore_perimeter',
        distanceToCenterM: Number(dCenter.toFixed(2)),
      };
    }
    return { ok: true, islandId: desc.islandId, distanceToCenterM: Number(dCenter.toFixed(2)) };
  }

  /**
   * Audits all 8 islands against WP-05-06 acceptance gates:
   * unique IDs, 1:1 legacy platform counterparts, grounded above-sea landingAnchorPos,
   * zero rock interior penetration, interactive markers, and mainland return voyage route.
   */
  validateAllEightIslandsIntegrity() {
    const issues = [];
    const seenIds = new Set();
    const seenLegacyIds = new Set();

    if (PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG.length !== 8) {
      issues.push(`Expected 8 pelagic islands, found ${PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG.length}`);
    }

    for (const isl of PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG) {
      if (seenIds.has(isl.islandId)) {
        issues.push(`Duplicate canonical islandId: ${isl.islandId}`);
      }
      seenIds.add(isl.islandId);

      if (!isl.legacyPlatformId || seenLegacyIds.has(isl.legacyPlatformId)) {
        issues.push(`Missing or duplicate legacyPlatformId on ${isl.islandId}`);
      }
      seenLegacyIds.add(isl.legacyPlatformId);

      const footCheck = this.isSafeIslandFootPosition(isl.islandId, isl.landingAnchorPos);
      if (!footCheck.ok) {
        issues.push(`Unsafe landingAnchorPos on ${isl.islandId}: ${footCheck.reason}`);
      }

      if (!Array.isArray(isl.explorationMarkers) || isl.explorationMarkers.length < 2) {
        issues.push(`Insufficient explorationMarkers on ${isl.islandId}`);
      }

      const route = isl.returnVoyageRoute;
      if (
        !route ||
        !MAINLAND_RETURN_HARBORS_BY_ID[route.homeHarborId] ||
        !Array.isArray(route.waypoints) ||
        route.waypoints.length < 4 ||
        route.harborPierDisembarkPos.y <= this.seaLevelY
      ) {
        issues.push(`Invalid returnVoyageRoute on ${isl.islandId}`);
      }
    }

    return {
      ok: issues.length === 0,
      islandCount: PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG.length,
      issues,
    };
  }

  _ensureVisitRecord(canonicalIslandId) {
    let rec = this._visitRecordsById.get(canonicalIslandId);
    if (!rec) {
      const desc = PELAGIC_EIGHT_ISLANDS_BY_ID[canonicalIslandId];
      rec = {
        islandId: canonicalIslandId,
        discovered: false,
        landed: false,
        landedCount: 0,
        lastLandingPos: null,
        interactedMarkerIds: [],
        returnHarborId: desc?.homeReturnHarborId || 'harbor_01_seagull_estuary_port',
      };
      this._visitRecordsById.set(canonicalIslandId, rec);
    }
    return rec;
  }

  _appendUnmappedRecord(unmappedRecord) {
    if (!unmappedRecord) return;
    const dedupeKey = `${unmappedRecord.sourceField}::${unmappedRecord.rawId}::${JSON.stringify(unmappedRecord.rawRecord)}`;
    const exists = this._unmappedLegacyIslandRecords.some(
      (r) => `${r.sourceField}::${r.rawId}::${JSON.stringify(r.rawRecord)}` === dedupeKey
    );
    if (!exists) {
      this._unmappedLegacyIslandRecords.push(clonePlainJson(unmappedRecord));
    }
  }

  /**
   * Ingests an array or list of legacy/canonical island IDs or save objects.
   * Verified IDs map 1-to-1; unknown or unverified IDs are preserved verbatim in
   * `unmappedLegacyIslandRecords` and reported in the returned diagnostic summary.
   */
  ingestLegacyIslandSaveRecords(rawEntries = [], sourceField = 'discoveredOffshoreIslandIds', options = {}) {
    const entries = Array.isArray(rawEntries) ? rawEntries : [rawEntries];
    const mappedIslandIds = [];
    const newlyPreservedUnmapped = [];

    for (const item of entries) {
      if (item === null || item === undefined) continue;
      const resolved = resolvePelagicIslandId(item, sourceField);
      if (resolved.ok && resolved.canonicalIslandId) {
        mappedIslandIds.push(resolved.canonicalIslandId);
        this._discoveredIslandIds.add(resolved.canonicalIslandId);
        const rec = this._ensureVisitRecord(resolved.canonicalIslandId);
        rec.discovered = true;
        if (options.markLanded === true || (item && typeof item === 'object' && item.landed === true)) {
          this._landedIslandIds.add(resolved.canonicalIslandId);
          rec.landed = true;
          rec.landedCount = Math.max(1, Number(item?.landedCount || rec.landedCount || 1));
        }
        if (item && typeof item === 'object' && Array.isArray(item.interactedMarkerIds)) {
          for (const mid of item.interactedMarkerIds) {
            const cleanMid = String(mid || '').trim();
            if (cleanMid && !rec.interactedMarkerIds.includes(cleanMid)) {
              rec.interactedMarkerIds.push(cleanMid);
            }
          }
        }
      } else if (resolved.unmappedRecord) {
        this._appendUnmappedRecord(resolved.unmappedRecord);
        newlyPreservedUnmapped.push(resolved.unmappedRecord);
      }
    }

    return {
      ok: true,
      mappedIslandIds: [...new Set(mappedIslandIds)],
      unmappedRecordsPreserved: newlyPreservedUnmapped,
      totalUnmappedCount: this._unmappedLegacyIslandRecords.length,
    };
  }

  recordDiscovery(rawIdOrRecord, sourceField = 'runtime_discovery') {
    const res = resolvePelagicIslandId(rawIdOrRecord, sourceField);
    if (!res.ok || !res.canonicalIslandId) {
      if (res.unmappedRecord) this._appendUnmappedRecord(res.unmappedRecord);
      return {
        ok: false,
        reason: res.unmappedRecord?.reasonCode || 'invalid_island_id',
        unmappedRecord: res.unmappedRecord,
      };
    }
    this._discoveredIslandIds.add(res.canonicalIslandId);
    const rec = this._ensureVisitRecord(res.canonicalIslandId);
    rec.discovered = true;
    return {
      ok: true,
      islandId: res.canonicalIslandId,
      legacySourceId: res.legacySourceId,
    };
  }

  /**
   * Executes physical landfall onto an offshore island's safe dry-land `landingAnchorPos`.
   */
  landOnIsland(rawIslandId, options = {}) {
    const res = resolvePelagicIslandId(rawIslandId, 'landOnIsland');
    if (!res.ok || !res.canonicalIslandId) {
      if (res.unmappedRecord) this._appendUnmappedRecord(res.unmappedRecord);
      return {
        ok: false,
        reason: res.unmappedRecord?.reasonCode || 'unknown_island_id',
        unmappedRecord: res.unmappedRecord,
      };
    }

    const desc = PELAGIC_EIGHT_ISLANDS_BY_ID[res.canonicalIslandId];
    const requestedPos = options.customLandingPos || null;
    let landingPos = {
      x: desc.landingAnchorPos.x,
      y: desc.landingAnchorPos.y,
      z: desc.landingAnchorPos.z,
      yaw: desc.landingAnchorPos.yawRad,
    };

    if (requestedPos) {
      const check = this.isSafeIslandFootPosition(desc.islandId, requestedPos);
      if (check.ok) {
        const groundY = Math.max(
          Number(requestedPos.y) || desc.landingAnchorPos.y,
          this.sampleIslandGroundElevation(desc.islandId, requestedPos.x, requestedPos.z) || desc.landingAnchorPos.y
        );
        landingPos = {
          x: Number(requestedPos.x),
          y: groundY,
          z: Number(requestedPos.z),
          yaw: Number.isFinite(Number(requestedPos.yaw)) ? Number(requestedPos.yaw) : desc.landingAnchorPos.yawRad,
        };
      }
    }

    const originHarborId =
      options.originHarborId && MAINLAND_RETURN_HARBORS_BY_ID[options.originHarborId]
        ? options.originHarborId
        : desc.homeReturnHarborId;

    this._discoveredIslandIds.add(desc.islandId);
    this._landedIslandIds.add(desc.islandId);
    const rec = this._ensureVisitRecord(desc.islandId);
    rec.discovered = true;
    rec.landed = true;
    rec.landedCount += 1;
    rec.lastLandingPos = { ...landingPos };
    rec.returnHarborId = originHarborId;

    this._activeIslandLanding = {
      islandId: desc.islandId,
      islandNameZh: desc.nameZh,
      vesselInstanceId: options.vesselInstanceId ? String(options.vesselInstanceId) : 'vessel_pelagic_active',
      vesselArchetypeId: options.vesselArchetypeId ? String(options.vesselArchetypeId) : 'twin_mast_armed_caravel',
      vesselAnchoragePos: options.vesselAnchoragePos
        ? {
            x: Number(options.vesselAnchoragePos.x),
            y: Number(options.vesselAnchoragePos.y ?? this.seaLevelY),
            z: Number(options.vesselAnchoragePos.z),
          }
        : { ...desc.anchoragePoint },
      landingAnchorPos: { ...desc.landingAnchorPos },
      localPlayerPos: { ...landingPos },
      originHarborId,
      explorationMarkers: desc.explorationMarkers.map((m) => ({ ...m })),
    };

    return {
      ok: true,
      islandId: desc.islandId,
      legacyPlatformId: desc.legacyPlatformId,
      islandNameZh: desc.nameZh,
      landingAnchorPos: { ...landingPos },
      vesselAnchoragePos: { ...this._activeIslandLanding.vesselAnchoragePos },
      returnEmbarkAnchorPos: { ...desc.returnEmbarkAnchorPos },
      returnVoyageRoute: desc.returnVoyageRoute,
      explorationMarkers: desc.explorationMarkers,
    };
  }

  updateActiveIslandPlayerPos(pos = {}) {
    if (!this._activeIslandLanding) {
      return { ok: false, reason: 'not_currently_landed_on_island' };
    }
    const islId = this._activeIslandLanding.islandId;
    const desc = PELAGIC_EIGHT_ISLANDS_BY_ID[islId];
    const x = Number.isFinite(Number(pos.x)) ? Number(pos.x) : this._activeIslandLanding.localPlayerPos.x;
    const z = Number.isFinite(Number(pos.z)) ? Number(pos.z) : this._activeIslandLanding.localPlayerPos.z;
    const minGroundY = this.sampleIslandGroundElevation(islId, x, z) ?? desc.landingAnchorPos.y;
    const y = Number.isFinite(Number(pos.y)) ? Math.max(minGroundY, Number(pos.y)) : minGroundY;
    const yaw = Number.isFinite(Number(pos.yaw)) ? Number(pos.yaw) : (this._activeIslandLanding.localPlayerPos.yaw || 0);

    const check = this.isSafeIslandFootPosition(islId, { x, y, z });
    if (!check.ok) {
      return check;
    }

    this._activeIslandLanding.localPlayerPos = { x, y, z, yaw };
    const rec = this._ensureVisitRecord(islId);
    rec.lastLandingPos = { x, y, z, yaw };
    return {
      ok: true,
      islandId: islId,
      localPlayerPos: { ...this._activeIslandLanding.localPlayerPos },
    };
  }

  interactWithIslandMarker(islandIdOrLegacy = null, markerId = null, playerPos = null) {
    const targetId = islandIdOrLegacy || this._activeIslandLanding?.islandId;
    const desc = this.getIslandDescriptor(targetId);
    if (!desc) return { ok: false, reason: 'unknown_island_id' };

    const marker = markerId
      ? desc.explorationMarkers.find((m) => m.markerId === markerId || m.kind === markerId)
      : desc.explorationMarkers[0];
    if (!marker) {
      return {
        ok: false,
        reason: 'unknown_island_marker',
        availableMarkerIds: desc.explorationMarkers.map((m) => m.markerId),
      };
    }

    if (playerPos && Number.isFinite(Number(playerPos.x)) && Number.isFinite(Number(playerPos.z))) {
      const dist = Math.hypot(Number(playerPos.x) - marker.x, Number(playerPos.z) - marker.z);
      if (dist > marker.interactRadiusM + 20.0) {
        return {
          ok: false,
          reason: 'too_far_from_island_marker',
          distanceM: Number(dist.toFixed(2)),
          maxInteractM: marker.interactRadiusM + 20.0,
        };
      }
    }

    const rec = this._ensureVisitRecord(desc.islandId);
    if (!rec.interactedMarkerIds.includes(marker.markerId)) {
      rec.interactedMarkerIds.push(marker.markerId);
    }

    return {
      ok: true,
      islandId: desc.islandId,
      markerId: marker.markerId,
      markerKind: marker.kind,
      labelZh: marker.labelZh,
      rewardOrActionId: marker.rewardOrActionId,
      interactedMarkerIds: [...rec.interactedMarkerIds],
    };
  }

  /**
   * Boards the anchored vessel from the island beach/pier to resume open-sea navigation.
   */
  embarkReturnToShip(playerPos = null) {
    if (!this._activeIslandLanding) {
      return { ok: false, reason: 'not_currently_landed_on_island' };
    }
    const active = this._activeIslandLanding;
    const desc = PELAGIC_EIGHT_ISLANDS_BY_ID[active.islandId];
    if (playerPos && Number.isFinite(Number(playerPos.x)) && Number.isFinite(Number(playerPos.z))) {
      const dLanding = Math.hypot(
        Number(playerPos.x) - desc.landingAnchorPos.x,
        Number(playerPos.z) - desc.landingAnchorPos.z
      );
      const dEmbark = Math.hypot(
        Number(playerPos.x) - desc.returnEmbarkAnchorPos.x,
        Number(playerPos.z) - desc.returnEmbarkAnchorPos.z
      );
      if (Math.min(dLanding, dEmbark) > 28.0) {
        return {
          ok: false,
          reason: 'too_far_from_island_embark_anchor',
          distanceM: Number(Math.min(dLanding, dEmbark).toFixed(2)),
        };
      }
    }

    const shipPos = { ...active.vesselAnchoragePos };
    const originHarborId = active.originHarborId || desc.homeReturnHarborId;
    this._activeIslandLanding = null;

    return {
      ok: true,
      departedIslandId: desc.islandId,
      vesselInstanceId: active.vesselInstanceId,
      shipWorldPos: shipPos,
      recommendedReturnHarborId: originHarborId,
      returnVoyageRoute: buildReturnRouteSpec(desc.center, shipPos, originHarborId),
    };
  }

  /**
   * Completes the full return voyage from an offshore island (or its offshore anchorage)
   * back to the designated mainland coastal harbor pier disembark point.
   */
  voyageReturnToMainlandHarbor(targetHarborId = null, fromIslandId = null) {
    const activeIslandId = fromIslandId || this._activeIslandLanding?.islandId || null;
    const desc = activeIslandId ? this.getIslandDescriptor(activeIslandId) : null;
    const resolvedHarborId =
      (targetHarborId && MAINLAND_RETURN_HARBORS_BY_ID[targetHarborId] ? targetHarborId : null) ||
      this._activeIslandLanding?.originHarborId ||
      desc?.homeReturnHarborId ||
      'harbor_01_seagull_estuary_port';

    const harbor = MAINLAND_RETURN_HARBORS_BY_ID[resolvedHarborId];
    const startAnchor =
      this._activeIslandLanding?.vesselAnchoragePos ||
      desc?.anchoragePoint || { x: harbor.seawardApproachPos.x, y: this.seaLevelY, z: harbor.seawardApproachPos.z + 180 };

    const route = buildReturnRouteSpec(
      desc?.center || startAnchor,
      startAnchor,
      harbor.harborId
    );

    this._activeIslandLanding = null;

    return {
      ok: true,
      departedIslandId: desc?.islandId || null,
      harborId: harbor.harborId,
      harborNameZh: harbor.nameZh,
      pierDisembarkPos: { ...harbor.pierDisembarkPos },
      shipMooredApproachPos: { ...harbor.seawardApproachPos },
      voyageDistanceM: route.voyageDistanceM,
      waypoints: route.waypoints,
    };
  }

  serialize() {
    const visitRecords = {};
    for (const [islandId, rec] of this._visitRecordsById.entries()) {
      visitRecords[islandId] = {
        islandId,
        discovered: Boolean(rec.discovered),
        landed: Boolean(rec.landed),
        landedCount: Number(rec.landedCount || 0),
        lastLandingPos: rec.lastLandingPos ? { ...rec.lastLandingPos } : null,
        interactedMarkerIds: [...rec.interactedMarkerIds],
        returnHarborId: rec.returnHarborId || null,
      };
    }

    return {
      schemaVersion: PELAGIC_EIGHT_ISLANDS_SCHEMA_VERSION,
      discoveredIslandIds: [...this._discoveredIslandIds],
      legacyPlatformDiscoveredIds: [...this._discoveredIslandIds].map(
        (id) => CANONICAL_TO_LEGACY_PLATFORM_ISLAND_MAP[id] || id
      ),
      landedIslandIds: [...this._landedIslandIds],
      visitRecords,
      activeIslandLanding: this._activeIslandLanding ? clonePlainJson(this._activeIslandLanding) : null,
      unmappedLegacyIslandRecords: this.getUnmappedLegacyIslandRecords(),
    };
  }

  restore(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object') {
      return { ok: false, reason: 'invalid_pelagic_registry_snapshot' };
    }

    this._discoveredIslandIds.clear();
    this._landedIslandIds.clear();
    this._visitRecordsById.clear();
    this._unmappedLegacyIslandRecords = [];
    this._activeIslandLanding = null;

    if (Array.isArray(snapshot.unmappedLegacyIslandRecords)) {
      for (const rawUnmapped of snapshot.unmappedLegacyIslandRecords) {
        if (rawUnmapped && typeof rawUnmapped === 'object') {
          this._appendUnmappedRecord(rawUnmapped);
        }
      }
    }

    if (Array.isArray(snapshot.discoveredIslandIds)) {
      this.ingestLegacyIslandSaveRecords(snapshot.discoveredIslandIds, 'discoveredIslandIds');
    }
    if (Array.isArray(snapshot.discoveredOffshoreIslandIds)) {
      this.ingestLegacyIslandSaveRecords(snapshot.discoveredOffshoreIslandIds, 'discoveredOffshoreIslandIds');
    }
    if (Array.isArray(snapshot.landedIslandIds)) {
      this.ingestLegacyIslandSaveRecords(snapshot.landedIslandIds, 'landedIslandIds', { markLanded: true });
    }

    if (snapshot.visitRecords && typeof snapshot.visitRecords === 'object') {
      for (const [rawKey, recVal] of Object.entries(snapshot.visitRecords)) {
        const res = resolvePelagicIslandId(rawKey, 'visitRecords');
        if (res.ok && res.canonicalIslandId && recVal && typeof recVal === 'object') {
          const target = this._ensureVisitRecord(res.canonicalIslandId);
          target.discovered = Boolean(recVal.discovered || this._discoveredIslandIds.has(res.canonicalIslandId));
          target.landed = Boolean(recVal.landed || this._landedIslandIds.has(res.canonicalIslandId));
          target.landedCount = Math.max(target.landedCount, Number(recVal.landedCount || 0));
          target.lastLandingPos = recVal.lastLandingPos ? clonePlainJson(recVal.lastLandingPos) : target.lastLandingPos;
          target.returnHarborId = recVal.returnHarborId || target.returnHarborId;
          if (Array.isArray(recVal.interactedMarkerIds)) {
            target.interactedMarkerIds = [...new Set(recVal.interactedMarkerIds.map((m) => String(m)))];
          }
          if (target.discovered) this._discoveredIslandIds.add(res.canonicalIslandId);
          if (target.landed) this._landedIslandIds.add(res.canonicalIslandId);
        } else if (res.unmappedRecord) {
          this._appendUnmappedRecord({
            ...res.unmappedRecord,
            rawRecord: clonePlainJson(recVal),
          });
        }
      }
    }

    if (snapshot.activeIslandLanding && typeof snapshot.activeIslandLanding === 'object') {
      const activeRaw = snapshot.activeIslandLanding;
      const res = resolvePelagicIslandId(activeRaw.islandId, 'activeIslandLanding');
      if (res.ok && res.canonicalIslandId) {
        const desc = PELAGIC_EIGHT_ISLANDS_BY_ID[res.canonicalIslandId];
        this.landOnIsland(desc.islandId, {
          vesselInstanceId: activeRaw.vesselInstanceId,
          vesselArchetypeId: activeRaw.vesselArchetypeId,
          vesselAnchoragePos: activeRaw.vesselAnchoragePos,
          originHarborId: activeRaw.originHarborId,
          customLandingPos: activeRaw.localPlayerPos || activeRaw.landingAnchorPos,
        });
      } else if (res.unmappedRecord) {
        this._appendUnmappedRecord(res.unmappedRecord);
      }
    }

    return {
      ok: true,
      discoveredCount: this._discoveredIslandIds.size,
      landedCount: this._landedIslandIds.size,
      activeIslandId: this._activeIslandLanding?.islandId || null,
      unmappedLegacyCount: this._unmappedLegacyIslandRecords.length,
    };
  }
}

export default PelagicEightIslandsRegistry;
