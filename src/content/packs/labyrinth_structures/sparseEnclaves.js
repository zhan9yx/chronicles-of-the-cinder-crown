/**
 * @file src/content/packs/labyrinth_structures/sparseEnclaves.js
 * Four sparse V2 subterranean native faction enclaves inheriting from
 * SubterraneanSparseEnclaveBase, covering all four SUBTERRANEAN_FOUR_FACTIONS
 * with minEnclaveSpacingM >= 280m (>= 260m), coverageDensityRatioVsSurface <= 0.24 (<= 0.28),
 * 0.11m V2 resolution (<= 0.125m), and >= 1.8m clear stone arch doorway.
 */

import { SubterraneanSparseEnclaveBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createAtlasIconRecipe,
  createInteractionSocket,
  createVoxelBudget,
  makeAabbCollider,
} from './spatialHelpers.js';
import { buildSubterraneanEnclaveVisual } from './voxelMeshBuilder.js';
import { upgradeLabyrinthV3Entry } from './mastercraftPart1.js';

const PROSPERITY_STATES_ALL = Object.freeze([
  'ruined',
  'weathered',
  'flourishing',
  'prosperous',
]);

const ENCLAVE_SPECS = Object.freeze([
  {
    ordinal: 9,
    id: 'c1_lab_enclave_deep_forge_rail_outpost',
    name: '深炉矮人地热矿轨转盘聚落',
    nameEn: 'Deep-Forge Dwarven Guild Geothermal Mine-Rail Turntable Enclave',
    lore: '深炉矮人矿工公会在地热矿脉交汇台地建立的稀疏中继聚落，聚落间距严格大于三百米以避免抽空周边热压，核心由阶梯石砌调度庐、矿灯实物交易台、避风火塘铺位以及双轨矿车矩形转盘栈桥构成。',
    buildingRole: 'subterranean_faction_enclave_rail',
    polityId: 'commonwealth_copperanvil',
    subterraneanFactionId: 'deep_forge_dwarven_guild',
    causalInfrastructureType: 'geothermal_mine_rail',
    minEnclaveSpacingM: 300,
    coverageDensityRatioVsSurface: 0.22,
    targetStratumIndices: [3, 5, 6],
    maxBuildingCount: 3,
    enclaveRadiusM: 35,
    foundationSkirtDepthM: 2.5,
    clusterWidthM: 12.0,
    clusterDepthM: 12.0,
    declaredPrimitives: 540,
    declaredVertices: 17600,
    azimuthDeg: 42,
    elevationDeg: 30,
    tags: [
      'labyrinth_enclave',
      'sparse_subterranean_enclave',
      'deep_forge_dwarven_guild',
      'geothermal_mine_rail',
      'barter_lantern_station',
      'rest_hearth_bunk',
    ],
    palette: {
      foundationStone: 0x3b3d45,
      foundationTrim: 0x585d69,
      floorStone: 0x4a4e59,
      wallPrimary: 0x6c7280,
      wallSecondary: 0x575c69,
      timberFrame: 0x8a6838,
      roofPrimary: 0x454b57,
      roofRidge: 0xa67c3e,
      ironAccent: 0x2e3238,
      windowGlow: 0xf5b14c,
      hearthEmber: 0xf06529,
      smokeHex: 0x9ea4ad,
      parchmentHex: 0xe0d3b8,
      bunkClothHex: 0x6e4835,
      mossHex: 0x4c6154,
      bannerHex: 0xc28734,
    },
    tradeAndRestStations: [
      {
        stationId: 'c1_lab_enclave_deep_forge_rail_outpost_barter_counter',
        stationType: 'trade_counter',
        labelZh: '深炉矮人矿灯精金以物易物台',
        localOffset: { x: 3.1, y: 0.0, z: -1.8 },
      },
      {
        stationId: 'c1_lab_enclave_deep_forge_rail_outpost_campfire_rest',
        stationType: 'rest_hearth_bunk',
        labelZh: '地热石龛避风火塘与矿工歇脚铺',
        localOffset: { x: -2.9, y: 0.0, z: 1.6 },
      },
      {
        stationId: 'c1_lab_enclave_deep_forge_rail_outpost_rail_hub',
        stationType: 'geothermal_mine_rail',
        labelZh: '地热双轨矿车转盘调度栈桥',
        localOffset: { x: 0.0, y: 0.25, z: 4.2 },
      },
    ],
  },
  {
    ordinal: 10,
    id: 'c1_lab_enclave_sporelight_myconid_wharf',
    name: '微光蕈人暗河以物易物渡口',
    nameEn: 'Sporelight Myconid Commune Underground River Barter Wharf',
    lore: '微光蕈人公社在第四层荧光菌林与地下暗河缓湾处开辟的静谧易物渡口，聚落密度不足地表村镇五分之一，青苔条石阶梯码头停靠平底木驳船，蕈人药师在此以解毒孢粉交换旅人的干粮与旧铁器。',
    buildingRole: 'subterranean_faction_enclave_wharf',
    polityId: 'neutral_mistfen_apothecary_coven',
    subterraneanFactionId: 'sporelight_myconid_commune',
    causalInfrastructureType: 'underground_river_wharf',
    minEnclaveSpacingM: 290,
    coverageDensityRatioVsSurface: 0.20,
    targetStratumIndices: [2, 4],
    maxBuildingCount: 3,
    enclaveRadiusM: 36,
    foundationSkirtDepthM: 2.5,
    clusterWidthM: 12.0,
    clusterDepthM: 12.5,
    declaredPrimitives: 530,
    declaredVertices: 17400,
    azimuthDeg: 36,
    elevationDeg: 29,
    tags: [
      'labyrinth_enclave',
      'sparse_subterranean_enclave',
      'sporelight_myconid_commune',
      'underground_river_wharf',
      'barter_lantern_station',
      'rest_hearth_bunk',
    ],
    palette: {
      foundationStone: 0x3d4d4c,
      foundationTrim: 0x536966,
      floorStone: 0x475957,
      wallPrimary: 0x677d75,
      wallSecondary: 0x546961,
      timberFrame: 0x524135,
      roofPrimary: 0x3e6963,
      roofRidge: 0x2d4f4b,
      ironAccent: 0x3a4747,
      windowGlow: 0x72dec2,
      hearthEmber: 0xe38842,
      smokeHex: 0xa3bab5,
      parchmentHex: 0xd9dec2,
      bunkClothHex: 0x4c6e5d,
      mossHex: 0x4f8a6b,
      bannerHex: 0x59b39c,
    },
    tradeAndRestStations: [
      {
        stationId: 'c1_lab_enclave_sporelight_myconid_wharf_barter_counter',
        stationType: 'trade_counter',
        labelZh: '微光孢灯药材实物交换台',
        localOffset: { x: 3.1, y: 0.0, z: -1.9 },
      },
      {
        stationId: 'c1_lab_enclave_sporelight_myconid_wharf_campfire_rest',
        stationType: 'rest_hearth_bunk',
        labelZh: '暖苔石龛火塘与菌毯歇脚铺',
        localOffset: { x: -2.9, y: 0.0, z: 1.5 },
      },
      {
        stationId: 'c1_lab_enclave_sporelight_myconid_wharf_dock_hub',
        stationType: 'underground_river_wharf',
        labelZh: '暗河阶梯条石系舟渡口',
        localOffset: { x: 0.0, y: -0.25, z: 4.5 },
      },
    ],
  },
  {
    ordinal: 11,
    id: 'c1_lab_enclave_sunken_crown_cistern_ward',
    name: '沉冠遗民古蓄水池守望聚落',
    nameEn: 'Sunken-Crown Remnant Wardens Karst Cistern Crossing Enclave',
    lore: '昔日沉没王领守望者后裔在地下古蓄水池拱桥要冲维系的稀疏守望聚落，依托二点五米深条石沉箱横跨净水涵池，为迷宫探索者提供洁净饮水补给、古籍拓片校勘与长明火盆庇护。',
    buildingRole: 'subterranean_faction_enclave_cistern',
    polityId: 'kingdom_morningstar',
    subterraneanFactionId: 'sunken_crown_remnant_wardens',
    causalInfrastructureType: 'karst_cistern_crossing',
    minEnclaveSpacingM: 310,
    coverageDensityRatioVsSurface: 0.21,
    targetStratumIndices: [2, 3, 5],
    maxBuildingCount: 3,
    enclaveRadiusM: 35,
    foundationSkirtDepthM: 2.5,
    clusterWidthM: 12.0,
    clusterDepthM: 12.0,
    declaredPrimitives: 550,
    declaredVertices: 17800,
    azimuthDeg: 40,
    elevationDeg: 31,
    tags: [
      'labyrinth_enclave',
      'sparse_subterranean_enclave',
      'sunken_crown_remnant_wardens',
      'karst_cistern_crossing',
      'barter_lantern_station',
      'rest_hearth_bunk',
    ],
    palette: {
      foundationStone: 0x575248,
      foundationTrim: 0x787062,
      floorStone: 0x696153,
      wallPrimary: 0x9e937d,
      wallSecondary: 0x857b68,
      timberFrame: 0x5c452d,
      roofPrimary: 0x5e6973,
      roofRidge: 0x9e8144,
      ironAccent: 0x4a4843,
      windowGlow: 0xf7c368,
      hearthEmber: 0xe67332,
      smokeHex: 0xbab4a8,
      parchmentHex: 0xede0c2,
      bunkClothHex: 0x7d623c,
      mossHex: 0x5d7348,
      bannerHex: 0xc99b3b,
    },
    tradeAndRestStations: [
      {
        stationId: 'c1_lab_enclave_sunken_crown_cistern_ward_barter_counter',
        stationType: 'trade_counter',
        labelZh: '沉冠遗民净水与圣遗物易物台',
        localOffset: { x: 3.1, y: 0.0, z: -1.8 },
      },
      {
        stationId: 'c1_lab_enclave_sunken_crown_cistern_ward_campfire_rest',
        stationType: 'rest_hearth_bunk',
        labelZh: '古拱石龛长明火塘与守望铺位',
        localOffset: { x: -2.9, y: 0.0, z: 1.6 },
      },
      {
        stationId: 'c1_lab_enclave_sunken_crown_cistern_ward_cistern_hub',
        stationType: 'karst_cistern_crossing',
        labelZh: '古蓄水池石拱涵桥与净水闸',
        localOffset: { x: 0.0, y: 0.25, z: 4.1 },
      },
    ],
  },
  {
    ordinal: 12,
    id: 'c1_lab_enclave_shadow_caravan_delver_camp',
    name: '影篷自由掘金客暗河驿寨',
    nameEn: 'Shadow-Caravan Free Delvers Underground River Wharf Outpost',
    lore: '影篷自由掘金客商队沿地下暗河航道设立的稀疏中立驿寨，严格恪守两百八十五米以上隐蔽间距与低覆盖率铁律，备有暗河系舟石阶、魔石称重矿灯柜台、热汤铁锅火塘与手记情报桌。',
    buildingRole: 'subterranean_faction_enclave_delver_wharf',
    polityId: 'marches_ironthorn',
    subterraneanFactionId: 'shadow_caravan_free_delvers',
    causalInfrastructureType: 'underground_river_wharf',
    minEnclaveSpacingM: 285,
    coverageDensityRatioVsSurface: 0.23,
    targetStratumIndices: [1, 2, 3, 4],
    maxBuildingCount: 3,
    enclaveRadiusM: 34,
    foundationSkirtDepthM: 2.5,
    clusterWidthM: 12.0,
    clusterDepthM: 12.5,
    declaredPrimitives: 536,
    declaredVertices: 17500,
    azimuthDeg: 38,
    elevationDeg: 29,
    tags: [
      'labyrinth_enclave',
      'sparse_subterranean_enclave',
      'shadow_caravan_free_delvers',
      'underground_river_wharf',
      'barter_lantern_station',
      'rest_hearth_bunk',
    ],
    palette: {
      foundationStone: 0x3b3838,
      foundationTrim: 0x575252,
      floorStone: 0x4a4545,
      wallPrimary: 0x6e635c,
      wallSecondary: 0x59504a,
      timberFrame: 0x422f24,
      roofPrimary: 0x453a4a,
      roofRidge: 0x2e2633,
      ironAccent: 0x303338,
      windowGlow: 0xf2a949,
      hearthEmber: 0xe8612c,
      smokeHex: 0xa69f9a,
      parchmentHex: 0xdfd0b2,
      bunkClothHex: 0x693e47,
      mossHex: 0x4d6142,
      bannerHex: 0x8c4759,
    },
    tradeAndRestStations: [
      {
        stationId: 'c1_lab_enclave_shadow_caravan_delver_camp_barter_counter',
        stationType: 'trade_counter',
        labelZh: '影篷魔石估值与矿灯易物柜台',
        localOffset: { x: 3.1, y: 0.0, z: -1.9 },
      },
      {
        stationId: 'c1_lab_enclave_shadow_caravan_delver_camp_campfire_rest',
        stationType: 'rest_hearth_bunk',
        labelZh: '掘金客避风火塘与行军歇脚铺',
        localOffset: { x: -2.9, y: 0.0, z: 1.5 },
      },
      {
        stationId: 'c1_lab_enclave_shadow_caravan_delver_camp_wharf_hub',
        stationType: 'underground_river_wharf',
        labelZh: '暗河走私轻驳石阶码头',
        localOffset: { x: 0.0, y: -0.25, z: 4.5 },
      },
    ],
  },
]);

function createEnclaveDescriptor(spec) {
  const halfW = spec.clusterWidthM * 0.5;
  const halfD = spec.clusterDepthM * 0.5;
  const foundationM = spec.foundationSkirtDepthM;
  const doorClearWidthM = 1.8;
  const doorClearHeightM = 2.3;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: -halfW,
      y: -foundationM,
      z: -halfD,
    }),
    max: Object.freeze({
      x: halfW,
      y: 7.5,
      z: halfD,
    }),
  });

  // Main enclave terrace skirt + enterable warden lodge walls (leaving 1.8m doorway open) + stall counter
  const lodgeMinX = -halfW + 1.0;
  const lodgeMaxX = 0.5;
  const lodgeMinZ = -halfD + 1.0;
  const lodgeMaxZ = -0.2;
  const lodgeMidX = (lodgeMinX + lodgeMaxX) * 0.5;
  const wallT = 0.5;
  const halfDoor = doorClearWidthM * 0.5;

  const colliders = Object.freeze([
    makeAabbCollider(
      `${spec.id}_col_terrace_skirt`,
      spec.id,
      0,
      -halfW + 0.5,
      -foundationM,
      -halfD + 0.5,
      halfW - 0.5,
      0.0,
      halfD - 0.5,
      'foundation_skirt'
    ),
    makeAabbCollider(
      `${spec.id}_col_lodge_north`,
      spec.id,
      0,
      lodgeMinX,
      0,
      lodgeMinZ,
      lodgeMaxX,
      3.5,
      lodgeMinZ + wallT,
      'wall_masonry'
    ),
    makeAabbCollider(
      `${spec.id}_col_lodge_west`,
      spec.id,
      0,
      lodgeMinX,
      0,
      lodgeMinZ + wallT,
      lodgeMinX + wallT,
      3.5,
      lodgeMaxZ - wallT,
      'wall_masonry'
    ),
    makeAabbCollider(
      `${spec.id}_col_lodge_east`,
      spec.id,
      0,
      lodgeMaxX - wallT,
      0,
      lodgeMinZ + wallT,
      lodgeMaxX,
      3.5,
      lodgeMaxZ - wallT,
      'wall_masonry'
    ),
    makeAabbCollider(
      `${spec.id}_col_lodge_south_left`,
      spec.id,
      0,
      lodgeMinX,
      0,
      lodgeMaxZ - wallT,
      lodgeMidX - halfDoor,
      3.5,
      lodgeMaxZ,
      'wall_door_jamb'
    ),
    makeAabbCollider(
      `${spec.id}_col_lodge_south_right`,
      spec.id,
      0,
      lodgeMidX + halfDoor,
      0,
      lodgeMaxZ - wallT,
      lodgeMaxX,
      3.5,
      lodgeMaxZ,
      'wall_door_jamb'
    ),
    makeAabbCollider(
      `${spec.id}_col_barter_counter`,
      spec.id,
      0,
      1.5,
      0,
      -2.5,
      4.5,
      1.1,
      -1.5,
      'barter_counter'
    ),
  ]);

  const baseSpanId = 6300 + spec.ordinal * 10;
  const floors = Object.freeze([
    Object.freeze({
      id: baseSpanId,
      domainId: 1,
      floorId: 0,
      ownerId: 600 + spec.ordinal,
      bottomY: -0.25,
      topY: 0.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: baseSpanId + 1,
      domainId: 1,
      floorId: 0,
      ownerId: 600 + spec.ordinal,
      bottomY: -0.25,
      topY: 0.25,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 5,
      revision: 1,
    }),
  ]);

  const portalId = `${spec.id}_portal_lodge_01`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({
        x: Math.round(lodgeMidX * 1000) / 1000,
        y: Math.round((doorClearHeightM * 0.5) * 1000) / 1000,
        z: Math.round((lodgeMaxZ - wallT * 0.5) * 1000) / 1000,
      }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({
          x: Math.round(lodgeMidX * 1000) / 1000,
          y: 1.75,
          z: Math.round(((lodgeMinZ + lodgeMaxZ) * 0.5) * 1000) / 1000,
        }),
        halfExtents: Object.freeze({
          x: Math.round(((lodgeMaxX - lodgeMinX) * 0.5 - wallT) * 1000) / 1000,
          y: 1.75,
          z: Math.round(((lodgeMaxZ - lodgeMinZ) * 0.5 - wallT) * 1000) / 1000,
        }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([baseSpanId + 9]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.polityId,
    stories: 1,
    prosperityStatesSupported: PROSPERITY_STATES_ALL,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const barterOffset = spec.tradeAndRestStations[0].localOffset;
  const restOffset = spec.tradeAndRestStations[1].localOffset;
  const infraOffset = spec.tradeAndRestStations[2].localOffset;

  const interactionSockets = Object.freeze([
    createInteractionSocket({
      id: `${spec.id}_sock_barter_counter`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'barter_mining_lamp_counter',
      x: barterOffset.x,
      y: barterOffset.y,
      z: barterOffset.z,
      approachDx: 0,
      approachDz: 0.9,
      yawRad: 3.1416,
    }),
    createInteractionSocket({
      id: `${spec.id}_sock_alcove_bunk`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'rest_stone_alcove_bunk',
      x: restOffset.x,
      y: restOffset.y,
      z: restOffset.z,
      approachDx: 0.7,
      approachDz: 0.5,
      yawRad: -2.3562,
    }),
    createInteractionSocket({
      id: `${spec.id}_sock_cooking_hearth`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'cook_hearth_pot',
      x: restOffset.x + 1.2,
      y: 0,
      z: restOffset.z + 0.3,
      approachDx: 0.2,
      approachDz: 0.85,
      yawRad: 3.1416,
    }),
    createInteractionSocket({
      id: `${spec.id}_sock_journal_ledger`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'read_left_behind_journal',
      x: Math.round((lodgeMaxX - 1.1) * 100) / 100,
      y: 0,
      z: Math.round((lodgeMinZ + 1.1) * 100) / 100,
      approachDx: -0.35,
      approachDz: 0.8,
      yawRad: 3.1416,
    }),
    createInteractionSocket({
      id: `${spec.id}_sock_infra_anchor`,
      entityId: spec.id,
      floorId: 0,
      actionId: `use_${spec.causalInfrastructureType}`,
      x: infraOffset.x,
      y: 0,
      z: infraOffset.z,
      approachDx: 0,
      approachDz: -0.95,
      yawRad: 0,
    }),
  ]);

  const budget = createVoxelBudget({
    category: 'complex',
    maxPrimitives: 640,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 48000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 12,
    declaredDrawCalls: 4,
    voxelSizeMeters: 0.11,
  });

  const iconRecipe = createAtlasIconRecipe(spec.id, {
    azimuthDeg: spec.azimuthDeg,
    elevationDeg: spec.elevationDeg,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
  });

  const buildSpec = Object.freeze({
    ...spec,
    budget,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'complex',
    domain: 'labyrinth_structures',
    baseClass: 'SubterraneanSparseEnclaveBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    createInstance() {
      return new SubterraneanSparseEnclaveBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        subterraneanFactionId: spec.subterraneanFactionId,
        strictSparsityBounds: true,
        minEnclaveSpacingM: spec.minEnclaveSpacingM,
        coverageDensityRatioVsSurface: spec.coverageDensityRatioVsSurface,
        targetStratumIndices: [...spec.targetStratumIndices],
        causalInfrastructureType: spec.causalInfrastructureType,
        maxBuildingCount: spec.maxBuildingCount,
        enclaveRadiusM: spec.enclaveRadiusM,
        tradeAndRestStations: spec.tradeAndRestStations.map((st) => ({
          ...st,
          localOffset: { ...st.localOffset },
        })),
      });
    },
    buildVisual(ctx = {}) {
      return buildSubterraneanEnclaveVisual(buildSpec, ctx);
    },
  });
}

export const SUBTERRANEAN_SPARSE_ENCLAVE_ENTRIES = Object.freeze(
  ENCLAVE_SPECS.map((spec) => upgradeLabyrinthV3Entry(createEnclaveDescriptor(spec)))
);
