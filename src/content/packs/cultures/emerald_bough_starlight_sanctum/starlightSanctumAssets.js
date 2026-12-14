/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/starlightSanctumAssets.js
 * Complete 12-piece cultural micro-voxel asset specifications for Round C4 C4-03
 * (`cultures/emerald_bough_starlight_sanctum` — 翠环星露织造圣所与树冠弓术苑专包).
 */

import {
  CHANNEL_ACCENT,
  CHANNEL_PRIMARY,
} from './starlightSanctumMesher.js';

const UNIT_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function roundM(v) {
  return Math.round(v * 10000) / 10000;
}

function makeBounds(gridDims, voxelSizeMeters, originY = 0) {
  const halfW = roundM((gridDims[0] * voxelSizeMeters) * 0.5);
  const maxY = roundM(originY + gridDims[1] * voxelSizeMeters);
  const halfD = roundM((gridDims[2] * voxelSizeMeters) * 0.5);
  return Object.freeze({
    min: Object.freeze({ x: -halfW, y: originY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
}

function makeAabbCollider(id, ownerId, floorId, minX, minY, minZ, maxX, maxY, maxZ, isTrigger = false, tag = 'solid') {
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: isTrigger ? 2 : 1,
    isTrigger,
    ownerId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({ x: minX, y: minY, z: minZ }),
      max: Object.freeze({ x: maxX, y: maxY, z: maxZ }),
    }),
  });
}

function makeIconRecipe(id, primaryMat, secondaryMat, azimuthDeg = 38, elevationDeg = 26) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([primaryMat]),
    secondaryMaterialIds: Object.freeze([secondaryMat]),
    fixedMaterialIds: Object.freeze([primaryMat]),
  });
}

function makeBudget({
  category,
  maxPrimitives,
  declaredPrimitives,
  maxVertices,
  declaredVertices,
  maxDrawCalls,
  declaredDrawCalls,
  sharedMaterialKeys,
  voxelSizeMeters,
}) {
  return Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives,
    declaredPrimitives,
    maxVertices,
    declaredVertices,
    maxDrawCalls,
    declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...sharedMaterialKeys]),
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function makeSocketTransform(socketId, parentBoneId, x, y, z, inheritScale = false) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: UNIT_QUAT,
    scale: UNIT_SCALE,
    inheritScale,
  });
}

function makeInteractionSocket(id, entityId, actionId, approachZ, contactZ) {
  return Object.freeze({
    id,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeSocketTransform(`${id}_approach`, 'root', 0, 0, approachZ, false),
    contactLocal: makeSocketTransform(`${id}_contact`, 'root', 0, 0, contactZ, false),
    exitLocal: makeSocketTransform(`${id}_exit`, 'root', 0, 0, approachZ + 0.25, false),
    actorAnchor: 'feet',
    approachRadius: 0.9,
    facingTolerance: 0.55,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export const STARLIGHT_SANCTUM_ASSET_SPECS = Object.freeze([
  // =========================================================================
  // 1. ARCHITECTURAL WORKSHOP & LEASABLE BOUTIQUE (2x category: 'building')
  // =========================================================================
  {
    id: 'c4_eb_bld_silverloom_brocade_atelier',
    name: '月光银梭双曲飞檐织锦工坊阁',
    nameEn: 'Moonlight Silverloom Curved-Eave Brocade Atelier',
    lore: '围合星露染池内院的四合院落式精灵织锦圣坊，正堂二层陈列大型活木提花机，东西厢廊悬挂晾晒染就银辉的月蚕礼缎，双曲青绿鳞瓦在林间微风中熠熠生辉。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: ['cultures', 'concord_emerald_bough', 'building', 'courtyard_compound', 'silverloom_atelier'],
    originY: -2.4,
    allowSubmergedBelowZero: true,
    verify6Bfs: true,
    gridDims: [40, 42, 38],
    emissiveHex: 0x7dd3fc,
    bounds: makeBounds([40, 42, 38], 0.24, -2.4),
    colliders: [
      makeAabbCollider('col_c4_eb_atelier_plinth', 'c4_eb_bld_silverloom_brocade_atelier', 0, -4.8, -2.4, -4.56, 4.8, 0.0, 4.56, false, 'foundation_plinth'),
      makeAabbCollider('col_c4_eb_atelier_rear_hall', 'c4_eb_bld_silverloom_brocade_atelier', 0, -4.32, 0.0, -4.08, 4.32, 6.96, -0.72, false, 'atelier_main_hall'),
      makeAabbCollider('col_c4_eb_atelier_west_cloister', 'c4_eb_bld_silverloom_brocade_atelier', 0, -4.32, 0.0, -0.72, -1.92, 4.32, 3.84, false, 'west_drying_cloister'),
      makeAabbCollider('col_c4_eb_atelier_east_cloister', 'c4_eb_bld_silverloom_brocade_atelier', 0, 1.92, 0.0, -0.72, 4.32, 4.32, 3.84, false, 'east_drying_cloister'),
    ],
    budget: makeBudget({
      category: 'building',
      maxPrimitives: 320,
      declaredPrimitives: 164,
      maxVertices: 24000,
      declaredVertices: 12800,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_stone_timber_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.24,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_bld_silverloom_brocade_atelier',
      'voxel_eb_sanctum_stone_timber_shared',
      'voxel_eb_starlight_glow_shared',
      38,
      27
    ),
    buildingMeta: Object.freeze({
      buildingRole: 'silverloom_brocade_atelier',
      polityId: 'concord_emerald_bough',
      stories: 2,
      prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
      doorClearWidthM: 1.44,
      doorClearHeightM: 2.4,
      floors: Object.freeze([
        Object.freeze({
          id: 1,
          domainId: 0,
          floorId: 0,
          ownerId: 401,
          bottomY: -2.4,
          topY: 0.0,
          normalX: 0,
          normalY: 1,
          normalZ: 0,
          flags: 1,
          revision: 1,
        }),
        Object.freeze({
          id: 2,
          domainId: 0,
          floorId: 1,
          ownerId: 401,
          bottomY: 2.88,
          topY: 3.12,
          normalX: 0,
          normalY: 1,
          normalZ: 0,
          flags: 17,
          revision: 1,
        }),
      ]),
      colliders: Object.freeze([
        makeAabbCollider('col_c4_eb_atelier_meta_plinth', 'c4_eb_bld_silverloom_brocade_atelier', 0, -4.8, -2.4, -4.56, 4.8, 0.0, 4.56, false, 'foundation_plinth'),
      ]),
      portals: Object.freeze([
        Object.freeze({
          id: 'portal_c4_eb_atelier_gatehouse',
          fromRoom: 0,
          toRoom: 1,
          center: Object.freeze({ x: 0, y: 1.2, z: 3.6 }),
          normal: Object.freeze({ x: 0, y: 0, z: 1 }),
          width: 1.44,
          height: 2.4,
          thresholdY: 0.0,
          doorState: 'open',
        }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
    instanceConfig: {
      massingTopology: 'courtyard_compound',
      stories: 2,
      primaryWidthM: 8.8,
      primaryDepthM: 8.2,
      primaryWallHeightM: 6.0,
      foundationSkirtDepthM: 2.4,
      defaultConditionGrade: 'prosperous_dressed_stone',
    },
    sculptVolume(grid) {
      // iy = 0..9 maps to y = -2.40m .. 0.00m anti-floating moonstone courtyard foundation plinth
      grid.fillSteppedBox(2, 0, 2, 37, 9, 35, 0xcbd5e1, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 9, 3, 36, 10, 34, 0xf1f5f9, CHANNEL_PRIMARY);

      // Central courtyard starlight silk-dyeing pool (iy = 10..11)
      grid.fillSteppedBox(15, 10, 19, 24, 11, 26, 0x94a3b8, CHANNEL_PRIMARY);
      grid.fillSteppedBox(16, 11, 20, 23, 11, 25, 0x7dd3fc, CHANNEL_ACCENT);

      // Rear 2-story Silverloom Main Hall (iz = 3..16, iy = 10..30) with courtyard doorway at ix = 17..22
      grid.fillSteppedBox(4, 10, 4, 35, 30, 5, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 10, 5, 5, 30, 16, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(34, 10, 5, 35, 30, 16, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 10, 15, 16, 30, 16, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(23, 10, 15, 35, 30, 16, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(16, 20, 15, 23, 30, 16, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 21, 4, 35, 22, 16, 0x735438, CHANNEL_PRIMARY);
      // Glowing upper loom windows
      grid.fillSteppedBox(10, 24, 16, 14, 27, 16, 0xe9d5ff, CHANNEL_ACCENT);
      grid.fillSteppedBox(25, 24, 16, 29, 27, 16, 0xe9d5ff, CHANNEL_ACCENT);
      grid.sculptElvenCurvedRoof(2, 37, 2, 18, 30, 'x', 0x2a9d8f, 0x64dfdf);

      // West & East silk-drying side cloister wings (iz = 16..33, iy = 10..21)
      grid.fillMirroredX(4, 10, 16, 10, 21, 17, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 10, 17, 5, 21, 33, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillMirroredX(9, 10, 22, 10, 21, 23, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(9, 10, 28, 10, 21, 29, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 19, 16, 10, 21, 33, 0x735438, CHANNEL_PRIMARY);
      // Draped dyed brocade silk banners inside cloisters
      grid.fillMirroredX(9, 13, 24, 9, 19, 27, 0xc084fc, CHANNEL_ACCENT);
      grid.sculptElvenCurvedRoof(3, 11, 15, 34, 21, 'z', 0x1f7a6e, 0x52b788);
      grid.sculptElvenCurvedRoof(28, 36, 15, 34, 21, 'z', 0x1f7a6e, 0x52b788);

      // South (+Z) floral vine gatehouse arch with 6-voxel (1.44m >= 1.35m) clear portal at ix = 17..22
      grid.fillSteppedBox(10, 10, 32, 16, 22, 33, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(23, 10, 32, 29, 22, 33, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(10, 20, 32, 29, 22, 33, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(18, 21, 34, 21, 22, 34, 0x7dd3fc, CHANNEL_ACCENT);
      grid.sculptElvenCurvedRoof(10, 29, 30, 35, 22, 'x', 0x2a9d8f, 0x64dfdf);
    },
  },

  {
    id: 'c4_eb_prem_moonpetal_perfumery_boutique',
    name: '翠环花露香氛与丝绸精品可租铺',
    nameEn: 'Moonpetal Floral Perfumery and Silk Leasable Boutique',
    lore: '坐落于翠环林荫商街的月白莹石花拱精品店，门廊悬挂活木雕花招租字号牌，周租64金币且绝不外露房东好感数值，铺内可自由摆设蒸馏香台与锦缎展架。',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    tags: ['cultures', 'concord_emerald_bough', 'building', 'leasable_premises', 'perfumery_boutique'],
    originY: -2.2,
    allowSubmergedBelowZero: true,
    verify6Bfs: true,
    gridDims: [38, 38, 34],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([38, 38, 34], 0.22, -2.2),
    colliders: [
      makeAabbCollider('col_c4_eb_boutique_plinth', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, -4.18, -2.2, -3.74, 4.18, 0.0, 3.74, false, 'foundation_plinth'),
      makeAabbCollider('col_c4_eb_boutique_west', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, -3.74, 0.0, -3.3, -0.77, 5.28, 3.08, false, 'boutique_west_hall'),
      makeAabbCollider('col_c4_eb_boutique_east', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, 0.77, 0.0, -3.3, 3.74, 5.28, 3.08, false, 'boutique_east_hall'),
      makeAabbCollider('col_c4_eb_boutique_signboard', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, -3.08, 0.88, 3.08, -1.76, 2.2, 3.52, true, 'lease_signboard_trigger'),
    ],
    budget: makeBudget({
      category: 'building',
      maxPrimitives: 320,
      declaredPrimitives: 136,
      maxVertices: 24000,
      declaredVertices: 10600,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_stone_timber_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.22,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_prem_moonpetal_perfumery_boutique',
      'voxel_eb_sanctum_stone_timber_shared',
      'voxel_eb_starlight_glow_shared',
      35,
      26
    ),
    buildingMeta: Object.freeze({
      buildingRole: 'leasable_perfumery_boutique',
      polityId: 'concord_emerald_bough',
      stories: 2,
      prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
      doorClearWidthM: 1.54,
      doorClearHeightM: 2.42,
      floors: Object.freeze([
        Object.freeze({
          id: 1,
          domainId: 0,
          floorId: 0,
          ownerId: 402,
          bottomY: -2.2,
          topY: 0.0,
          normalX: 0,
          normalY: 1,
          normalZ: 0,
          flags: 1,
          revision: 1,
        }),
        Object.freeze({
          id: 2,
          domainId: 0,
          floorId: 1,
          ownerId: 402,
          bottomY: 2.86,
          topY: 3.08,
          normalX: 0,
          normalY: 1,
          normalZ: 0,
          flags: 17,
          revision: 1,
        }),
      ]),
      colliders: Object.freeze([
        makeAabbCollider('col_c4_eb_boutique_meta_plinth', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, -4.18, -2.2, -3.74, 4.18, 0.0, 3.74, false, 'foundation_plinth'),
      ]),
      portals: Object.freeze([
        Object.freeze({
          id: 'portal_c4_eb_boutique_front_door',
          fromRoom: 0,
          toRoom: 1,
          center: Object.freeze({ x: 0, y: 1.21, z: 2.86 }),
          normal: Object.freeze({ x: 0, y: 0, z: 1 }),
          width: 1.54,
          height: 2.42,
          thresholdY: 0.0,
          doorState: 'open',
        }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
    instanceConfig: {
      premisesCategory: 'apothecary_lab',
      isCommercialAllowed: true,
      isResidentialAllowed: true,
      weeklyRentGp: 64,
      securityDepositGp: 128,
      strictRentBounds: true,
      landlordNpcId: 'npc_emerald_bough_steward_lyra',
      interiorGridSpec: {
        gridW: 10,
        gridD: 8,
        ceilingH: 3.3,
        cellSizeM: 0.75,
      },
      signboardAnchorSpec: {
        localOffset: { x: -2.4, y: 1.54, z: 3.3 },
        yawRad: 0,
        vacantPlaqueTextZh: '翠环花露香铺招租 - 周租六十四金',
        defaultShopPlaqueZh: '月瓣凝露香氛坊',
      },
      workstationAndTrafficSpec: {
        maxWorkstationSlots: 4,
        maxStaffHeadcount: 3,
        baseDailyCustomerFootfall: 18,
        maxConcurrentPatrons: 9,
        avgSpendPerCustomerGp: 2.4,
      },
    },
    sculptVolume(grid) {
      // iy = 0..9 maps exactly to y = -2.20m .. 0.00m (10 * 0.22m = 2.20m) grounded foundation plinth!
      grid.fillSteppedBox(3, 0, 3, 34, 9, 30, 0xcbd5e1, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 9, 4, 33, 10, 29, 0xf8fafc, CHANNEL_PRIMARY);

      // Two-story moonstone & heartwood boutique walls (iy = 10..27) with 7-voxel (1.54m >= 1.35m) doorway at ix = 16..22
      grid.fillSteppedBox(5, 10, 5, 32, 27, 6, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 10, 6, 6, 27, 27, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(31, 10, 6, 32, 27, 27, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 10, 26, 15, 27, 27, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(23, 10, 26, 32, 27, 27, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(15, 21, 26, 23, 27, 27, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 22, 5, 32, 23, 27, 0x735438, CHANNEL_PRIMARY);

      // Glowing perfumery display vitrine windows & hanging heartwood lease signboard on front facade (+Z)
      grid.fillSteppedBox(8, 13, 27, 13, 18, 27, 0xe9d5ff, CHANNEL_ACCENT);
      grid.fillSteppedBox(25, 13, 27, 29, 18, 27, 0xbae6fd, CHANNEL_ACCENT);
      // Physical wooden lease signboard bracket anchored solidly to west front pilaster (ix = 6..9, iz = 27..29)
      grid.fillSteppedBox(6, 10, 27, 7, 22, 28, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 18, 28, 11, 19, 29, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 15, 29, 11, 18, 29, 0x855e3c, CHANNEL_PRIMARY);

      // Flowering vine awning & double-curved verdigris scale-tile roof
      grid.fillSteppedBox(14, 21, 28, 24, 22, 29, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(17, 22, 29, 21, 22, 29, 0xc084fc, CHANNEL_ACCENT);
      grid.sculptElvenCurvedRoof(3, 34, 3, 29, 27, 'x', 0x2a9d8f, 0x64dfdf);
    },
  },

  // =========================================================================
  // 2. WEAVING & LIVING FURNISHINGS (2x PlaceableInteriorFurnishingBase, bounds.min.y = 0)
  // =========================================================================
  {
    id: 'c4_eb_furn_heartwood_jacquard_silk_loom',
    name: '活木雕花踏板提花织绸机',
    nameEn: 'Heartwood Carved Treadle Jacquard Silk Loom',
    lore: '翠环织锦工坊核心的双格踏板提花木织机，上梁悬垂秘银综丝提花龙门，经纬间正织出嵌有星露银叶纹的翡翠礼缎。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['cultures', 'concord_emerald_bough', 'furnishing', 'workbench_anvil', 'silk_loom'],
    originY: 0,
    gridDims: [24, 31, 24],
    emissiveHex: 0xa7f3d0,
    bounds: makeBounds([24, 31, 24], 0.06, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_loom_body', 'c4_eb_furn_heartwood_jacquard_silk_loom', 0, -0.72, 0, -0.72, 0.72, 1.86, 0.72, false, 'workbench_loom'),
    ],
    interactionSockets: [
      makeInteractionSocket('sock_c4_eb_loom_weave', 'c4_eb_furn_heartwood_jacquard_silk_loom', 'use_jacquard_silk_loom', 0.95, 0.68),
    ],
    budget: makeBudget({
      category: 'furnishing',
      maxPrimitives: 96,
      declaredPrimitives: 58,
      maxVertices: 4800,
      declaredVertices: 2600,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_wood_shared', 'voxel_eb_starlight_brocade_shared'],
      voxelSizeMeters: 0.06,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_furn_heartwood_jacquard_silk_loom',
      'voxel_eb_sanctum_wood_shared',
      'voxel_eb_starlight_brocade_shared',
      38,
      25
    ),
    furnishingMeta: Object.freeze({
      functionalSlotType: 'workbench_anvil',
      footprintW: 2,
      footprintD: 2,
      heightM: 1.86,
      requiresFrontAccessClearance: true,
      colliders: Object.freeze([
        makeAabbCollider('col_c4_eb_loom_meta', 'c4_eb_furn_heartwood_jacquard_silk_loom', 0, -0.72, 0, -0.72, 0.72, 1.86, 0.72, false, 'workbench_loom'),
      ]),
      interactionSockets: Object.freeze([
        makeInteractionSocket('sock_c4_eb_loom_weave', 'c4_eb_furn_heartwood_jacquard_silk_loom', 'use_jacquard_silk_loom', 0.95, 0.68),
      ]),
      contributionSpec: Object.freeze({
        comfortScoreDelta: 3,
        displaySlotCapacity: 2,
        storageSlotCapacity: 2,
        customerSeatCapacity: 0,
        lightRadiusM: 0,
      }),
      iconRecipe: makeIconRecipe(
        'c4_eb_furn_heartwood_jacquard_silk_loom',
        'voxel_eb_sanctum_wood_shared',
        'voxel_eb_starlight_brocade_shared',
        38,
        25
      ),
    }),
    instanceConfig: {
      functionalSlotType: 'workbench_anvil',
      footprintW: 2,
      footprintD: 2,
      heightM: 1.86,
      voxelSize: 0.06,
      purchaseCostGp: 68,
      requiresFrontAccessClearance: true,
      contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 2, storageSlotCapacity: 2, customerSeatCapacity: 0, lightRadiusM: 0 },
    },
    sculptVolume(grid) {
      // Four grounded heartwood base skids & foot treadle pedals at y = 0..2
      grid.fillMirroredX(3, 0, 3, 5, 2, 20, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 0, 10, 10, 1, 18, 0x855e3c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(13, 0, 10, 15, 1, 18, 0x855e3c, CHANNEL_PRIMARY);
      // Four upright carved loom posts & mid warp/cloth beams (y = 2..15)
      grid.fillMirroredX(3, 2, 4, 5, 27, 6, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 2, 17, 5, 16, 19, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 12, 5, 18, 14, 6, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 12, 17, 18, 14, 18, 0x735438, CHANNEL_PRIMARY);
      // Tensioned emerald-and-silver starweave silk web & shuttle (y = 13..14)
      grid.fillSteppedBox(6, 13, 7, 17, 13, 16, 0x2a9d8f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(9, 14, 8, 14, 14, 15, 0xa7f3d0, CHANNEL_ACCENT);
      // Overhead carved jacquard harness castle & silver heddle cords (y = 24..30)
      grid.fillSteppedBox(3, 26, 4, 20, 28, 7, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 28, 4, 16, 30, 7, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 15, 10, 15, 26, 11, 0xe2e8f0, CHANNEL_ACCENT);
      // Built-in weaver bench on +Z front (y = 0..8)
      grid.fillMirroredX(6, 0, 20, 7, 7, 22, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 7, 20, 17, 8, 22, 0x735438, CHANNEL_PRIMARY);
    },
  },

  {
    id: 'c4_eb_furn_moss_canopy_cradle_daybed',
    name: '藤萝垂幔曲木软垫卧榻',
    nameEn: 'Moss-Vine Draped Canopy Bentwood Cradle Daybed',
    lore: '以整根曲木雕出摇篮般柔美床沿的精灵起居卧榻，铺设青苔绒毯与银丝长枕，四角藤柱垂下微光薄纱帐幔，休憩时安神解乏。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['cultures', 'concord_emerald_bough', 'furnishing', 'bed_rest', 'canopy_daybed'],
    originY: 0,
    gridDims: [24, 33, 34],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([24, 33, 34], 0.06, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_daybed_body', 'c4_eb_furn_moss_canopy_cradle_daybed', 0, -0.72, 0, -1.02, 0.72, 1.98, 1.02, false, 'bed_rest_daybed'),
    ],
    interactionSockets: [
      makeInteractionSocket('sock_c4_eb_daybed_sleep', 'c4_eb_furn_moss_canopy_cradle_daybed', 'rest_on_bed', 0.92, 0.52),
    ],
    budget: makeBudget({
      category: 'furnishing',
      maxPrimitives: 96,
      declaredPrimitives: 60,
      maxVertices: 4800,
      declaredVertices: 2800,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_wood_shared', 'voxel_eb_starlight_brocade_shared'],
      voxelSizeMeters: 0.06,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_furn_moss_canopy_cradle_daybed',
      'voxel_eb_sanctum_wood_shared',
      'voxel_eb_starlight_brocade_shared',
      38,
      24
    ),
    furnishingMeta: Object.freeze({
      functionalSlotType: 'bed_rest',
      footprintW: 2,
      footprintD: 3,
      heightM: 1.98,
      requiresFrontAccessClearance: true,
      colliders: Object.freeze([
        makeAabbCollider('col_c4_eb_daybed_meta', 'c4_eb_furn_moss_canopy_cradle_daybed', 0, -0.72, 0, -1.02, 0.72, 1.98, 1.02, false, 'bed_rest_daybed'),
      ]),
      interactionSockets: Object.freeze([
        makeInteractionSocket('sock_c4_eb_daybed_sleep', 'c4_eb_furn_moss_canopy_cradle_daybed', 'rest_on_bed', 0.92, 0.52),
      ]),
      contributionSpec: Object.freeze({
        comfortScoreDelta: 9,
        displaySlotCapacity: 0,
        storageSlotCapacity: 1,
        customerSeatCapacity: 2,
        lightRadiusM: 1.8,
      }),
      iconRecipe: makeIconRecipe(
        'c4_eb_furn_moss_canopy_cradle_daybed',
        'voxel_eb_sanctum_wood_shared',
        'voxel_eb_starlight_brocade_shared',
        38,
        24
      ),
    }),
    instanceConfig: {
      functionalSlotType: 'bed_rest',
      footprintW: 2,
      footprintD: 3,
      heightM: 1.98,
      voxelSize: 0.06,
      purchaseCostGp: 74,
      requiresFrontAccessClearance: true,
      contributionSpec: { comfortScoreDelta: 9, displaySlotCapacity: 0, storageSlotCapacity: 1, customerSeatCapacity: 2, lightRadiusM: 1.8 },
    },
    sculptVolume(grid) {
      // Grounded bentwood cradle runners & bedstead platform at y = 0..5
      grid.fillMirroredX(2, 0, 2, 3, 2, 31, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 2, 2, 21, 5, 31, 0x735438, CHANNEL_PRIMARY);
      // Moss-velvet mattress, carved headboard/footboard & moon-silk bolster pillows (y = 6..11)
      grid.fillSteppedBox(4, 6, 4, 19, 7, 29, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 6, 2, 19, 11, 3, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 6, 30, 19, 11, 31, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 8, 4, 17, 9, 7, 0xf1f5f9, CHANNEL_ACCENT);
      grid.fillSteppedBox(6, 8, 26, 17, 9, 29, 0xf1f5f9, CHANNEL_ACCENT);
      // Four even-aligned vine-wrapped corner canopy posts & stepped floral tester crown (y = 6..31)
      grid.fillMirroredX(2, 6, 2, 3, 27, 3, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 6, 30, 3, 27, 31, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 28, 2, 21, 29, 31, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 30, 4, 19, 31, 29, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 32, 8, 15, 32, 25, 0x52b788, CHANNEL_PRIMARY);
      // Draped lilac-silver sheer side curtains tied cleanly along even blocks
      grid.fillMirroredX(2, 14, 4, 3, 27, 9, 0xe9d5ff, CHANNEL_ACCENT);
      grid.fillMirroredX(2, 14, 24, 3, 27, 29, 0xe9d5ff, CHANNEL_ACCENT);
    },
  },

  // =========================================================================
  // 3. WOODLAND RANGER GARMENTS (2x IsekaiRelicAndGuildArtifactBase, category = 'garment')
  // =========================================================================
  {
    id: 'c4_eb_garment_starweave_ranger_tunic',
    name: '星露叶纹林间游侠猎装',
    nameEn: 'Starweave Leaf-Pattern Woodland Ranger Tunic',
    lore: '树冠弓术苑游侠的标准紧身猎装，采用柔韧翠绿叶脉皮缎与银丝锁边裁制，肘部与胸甲内衬轻巧活木鳞片，拉弓腾跃毫无滞涩。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['cultures', 'concord_emerald_bough', 'garment', 'upper_outfit', 'ranger_tunic'],
    originY: 0,
    gridDims: [18, 22, 10],
    emissiveHex: 0xd8e2dc,
    bounds: makeBounds([18, 22, 10], 0.04, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_tunic_box', 'c4_eb_garment_starweave_ranger_tunic', 0, -0.36, 0, -0.2, 0.36, 0.88, 0.2, true, 'garment_bounds'),
    ],
    budget: makeBudget({
      category: 'garment',
      maxPrimitives: 84,
      declaredPrimitives: 40,
      maxVertices: 4200,
      declaredVertices: 2000,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_ranger_cloth_shared', 'voxel_eb_starlight_brocade_shared'],
      voxelSizeMeters: 0.04,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_garment_starweave_ranger_tunic',
      'voxel_eb_ranger_cloth_shared',
      'voxel_eb_starlight_brocade_shared',
      34,
      22
    ),
    garmentMeta: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.024,
      bodyMask: Object.freeze([
        'CHEST',
        'BACK',
        'ABDOMEN',
        'UPPER_ARM_L',
        'UPPER_ARM_R',
        'FOREARM_L',
        'FOREARM_R',
      ]),
      preserveMask: Object.freeze(['NECK', 'HAND_L', 'HAND_R']),
      requiredBones: Object.freeze([
        'spine',
        'chest',
        'shoulder.L',
        'shoulder.R',
        'upperArm.L',
        'upperArm.R',
        'forearm.L',
        'forearm.R',
      ]),
      clearanceByRegion: Object.freeze({
        CHEST: 0.024,
        BACK: 0.024,
        ABDOMEN: 0.022,
        UPPER_ARM_L: 0.022,
        UPPER_ARM_R: 0.022,
        FOREARM_L: 0.02,
        FOREARM_R: 0.02,
      }),
      incompatibleTags: Object.freeze(['heavy_full_torso_cuirass']),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: 'dye_canopy_moss_green',
      defaultSecondaryDyeId: 'dye_starlight_silver_trim',
      collectionId: 'emerald_bough_canopy_archers',
      acquisitionChannels: Object.freeze(['silverloom_brocade_atelier', 'ranger_archery_court']),
      iconRecipe: makeIconRecipe(
        'c4_eb_garment_starweave_ranger_tunic',
        'voxel_eb_ranger_cloth_shared',
        'voxel_eb_starlight_brocade_shared',
        34,
        22
      ),
    }),
    instanceConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'C',
      appraisalDifficultyDc: 13,
      unidentifiedMask: {
        maskedNameZh: '叶纹银边轻皮猎装',
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: '星露叶纹林间游侠猎装',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { acBonus: 1, stealthCheckBonus: 2 },
        passivePowers: ['canopy_dappled_camouflage'],
      },
    },
    sculptVolume(grid) {
      // Split leaf-skirted tunic hem grounded at y = 0..4
      grid.fillMirroredX(4, 0, 2, 7, 5, 7, 0x2d6a4f, CHANNEL_PRIMARY);
      // Fitted archer torso & diagonal silverleaf baldric strap (y = 5..18)
      grid.fillSteppedBox(4, 5, 2, 13, 18, 7, 0x1b4332, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 7, 7, 11, 17, 7, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 10, 7, 11, 12, 8, 0xe2e8f0, CHANNEL_ACCENT);
      // Leaf-layered shoulders, bracer sleeves & high collar (y = 9..21)
      grid.fillMirroredX(1, 9, 3, 3, 18, 6, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillMirroredX(1, 9, 3, 2, 12, 6, 0xd8e2dc, CHANNEL_ACCENT);
      grid.fillSteppedBox(6, 18, 3, 11, 21, 6, 0x52b788, CHANNEL_PRIMARY);
    },
  },

  {
    id: 'c4_eb_garment_mossstep_soft_calf_boots',
    name: '无声踏苔鹿皮缠藤长靴',
    nameEn: 'Moss-Step Soft Deerskin Vine-Wrapped Calf Boots',
    lore: '靴底夹入柔韧树胶与厚绒青苔的翻毛鹿皮长靴，靴筒盘绕秘银细藤扣带，即便踩过枯枝落叶亦寂然无声。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['cultures', 'concord_emerald_bough', 'garment', 'footwear_shoes', 'ranger_boots'],
    originY: 0,
    gridDims: [14, 15, 11],
    emissiveHex: 0x95d5b2,
    bounds: makeBounds([14, 15, 11], 0.03, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_boots_box', 'c4_eb_garment_mossstep_soft_calf_boots', 0, -0.21, 0, -0.165, 0.21, 0.45, 0.165, true, 'footwear_bounds'),
    ],
    budget: makeBudget({
      category: 'garment',
      maxPrimitives: 84,
      declaredPrimitives: 36,
      maxVertices: 4200,
      declaredVertices: 1700,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_ranger_cloth_shared', 'voxel_eb_starlight_brocade_shared'],
      voxelSizeMeters: 0.03,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_garment_mossstep_soft_calf_boots',
      'voxel_eb_ranger_cloth_shared',
      'voxel_eb_starlight_brocade_shared',
      38,
      24
    ),
    garmentMeta: Object.freeze({
      slot: 'footwear_shoes',
      shellLayer: 2,
      shellOffsetMeters: 0.022,
      bodyMask: Object.freeze(['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R']),
      preserveMask: Object.freeze(['THIGH_L', 'THIGH_R']),
      requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
      clearanceByRegion: Object.freeze({
        SHIN_L: 0.022,
        SHIN_R: 0.022,
        FOOT_L: 0.022,
        FOOT_R: 0.022,
      }),
      incompatibleTags: Object.freeze(['heavy_sabaton_greaves']),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: 'dye_heartwood_buckskin',
      defaultSecondaryDyeId: 'dye_canopy_moss_green',
      collectionId: 'emerald_bough_canopy_archers',
      acquisitionChannels: Object.freeze(['silverloom_brocade_atelier', 'ranger_archery_court']),
      iconRecipe: makeIconRecipe(
        'c4_eb_garment_mossstep_soft_calf_boots',
        'voxel_eb_ranger_cloth_shared',
        'voxel_eb_starlight_brocade_shared',
        38,
        24
      ),
    }),
    instanceConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'D',
      appraisalDifficultyDc: 12,
      unidentifiedMask: {
        maskedNameZh: '青苔软底鹿皮靴',
        apparentRarity: 'common',
      },
      revealedTrueState: {
        trueNameZh: '无声踏苔鹿皮缠藤长靴',
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: { silentStepBonus: 2 },
        passivePowers: ['muffled_woodland_footfall'],
      },
    },
    sculptVolume(grid) {
      // Paired left & right moss-cushioned soles grounded at y = 0..1 (+Z toes)
      grid.fillMirroredX(2, 0, 2, 5, 1, 9, 0x2d6a4f, CHANNEL_PRIMARY);
      // Soft buckskin vamps & calf shafts (y = 1..13)
      grid.fillMirroredX(2, 1, 2, 5, 4, 8, 0x735438, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 4, 2, 5, 13, 5, 0x5c422c, CHANNEL_PRIMARY);
      // Leaf-folded cuffs & silver vine wrap clasps
      grid.fillMirroredX(2, 12, 2, 5, 14, 6, 0x40916c, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 7, 5, 5, 8, 6, 0xe2e8f0, CHANNEL_ACCENT);
    },
  },

  // =========================================================================
  // 4. LONGBOW & CURVED LYRE HARP (2x weapon_tool, unit-quat attachmentProfile, bonus <= +3)
  // =========================================================================
  {
    id: 'c4_eb_wep_yew_heart_recurve_longbow',
    name: '千年紫杉银弦反曲长弓',
    nameEn: 'Millennial Yew-Heart Silverstring Recurve Longbow',
    lore: '取树冠弓术苑自然风干的千年紫杉心材精制而成的双反曲长弓，弓臂嵌有月光银叶导槽，星蚕银弦满弓时清越如鹤鸣。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['cultures', 'concord_emerald_bough', 'weapon_tool', 'longbow', 'canopy_archery'],
    originY: 0,
    gridDims: [6, 38, 12],
    emissiveHex: 0xbae6fd,
    bounds: makeBounds([6, 38, 12], 0.036, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_longbow_box', 'c4_eb_wep_yew_heart_recurve_longbow', 0, -0.108, 0, -0.216, 0.108, 1.368, 0.216, true, 'weapon_clearance'),
    ],
    attachmentProfile: Object.freeze({
      primarySocket: 'grip.L',
      primaryGrip: makeSocketTransform('grip.L', 'hand.L', 0, 0.68, 0.06, false),
      secondarySocket: 'grip.R',
      secondaryGrip: makeSocketTransform('grip.R', 'hand.R', 0, 0.68, -0.14, false),
      stowSocket: 'back.high',
      stowGrip: makeSocketTransform('back.high', 'chest', 0.04, 0.12, -0.16, false),
      inheritScale: false,
      clearanceShapes: Object.freeze([
        makeAabbCollider('col_c4_eb_longbow_attach', 'c4_eb_wep_yew_heart_recurve_longbow', 0, -0.108, 0, -0.216, 0.108, 1.368, 0.216, true, 'weapon_clearance'),
      ]),
      exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R', 'BACK_CENTER']),
    }),
    budget: makeBudget({
      category: 'weapon_tool',
      maxPrimitives: 64,
      declaredPrimitives: 34,
      maxVertices: 3000,
      declaredVertices: 1600,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_wood_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.036,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_wep_yew_heart_recurve_longbow',
      'voxel_eb_sanctum_wood_shared',
      'voxel_eb_starlight_glow_shared',
      42,
      22
    ),
    instanceConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'B',
      appraisalDifficultyDc: 15,
      unidentifiedMask: {
        maskedNameZh: '银叶嵌纹紫杉反曲弓',
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: '千年紫杉银弦反曲长弓',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { attackBonus: 2, damageBonus: 2, damageDice: '1d8+2', rangeMeters: 48 },
        passivePowers: ['canopy_wind_compensation'],
      },
    },
    sculptVolume(grid) {
      // Lower recurve tip grounded at y = 0..4, arching forward (+Z) into yew riser (y = 14..23) and upper recurve tip (y = 33..37)
      grid.fillSteppedBox(2, 0, 2, 3, 4, 4, 0xe2e8f0, CHANNEL_ACCENT);
      grid.fillSteppedBox(2, 4, 4, 3, 11, 7, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 11, 7, 3, 16, 9, 0x5c422c, CHANNEL_PRIMARY);
      // Sculpted emerald-wrapped archer riser grip (y = 16..21)
      grid.fillSteppedBox(2, 16, 8, 3, 21, 10, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 18, 10, 3, 19, 10, 0x7dd3fc, CHANNEL_ACCENT);
      // Upper yew limb & recurve horn tip
      grid.fillSteppedBox(2, 21, 7, 3, 26, 9, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 26, 4, 3, 33, 7, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 33, 2, 3, 37, 4, 0xe2e8f0, CHANNEL_ACCENT);
      // Taut silver bowstring spanning from lower nock (y=2, z=2) to upper nock (y=35, z=2)
      grid.fillSteppedBox(2, 2, 2, 2, 35, 2, 0xbae6fd, CHANNEL_ACCENT);
    },
  },

  {
    id: 'c4_eb_inst_moonwillow_curved_lyre_harp',
    name: '月柳鹿角共鸣抱琴',
    nameEn: 'Moonwillow Antler-Yoke Resonance Lyre Harp',
    lore: '以空心月柳曲木为共鸣琴箱、自然脱落的灵鹿白角为双臂横轭的林间抱琴，七根银丝琴弦拨动时泛起温润的星露微光。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['cultures', 'concord_emerald_bough', 'weapon_tool', 'instrument', 'lyre_harp'],
    originY: 0,
    gridDims: [14, 18, 6],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([14, 18, 6], 0.028, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_lyre_box', 'c4_eb_inst_moonwillow_curved_lyre_harp', 0, -0.196, 0, -0.084, 0.196, 0.504, 0.084, true, 'instrument_clearance'),
    ],
    attachmentProfile: Object.freeze({
      primarySocket: 'grip.L',
      primaryGrip: makeSocketTransform('grip.L', 'hand.L', -0.12, 0.22, 0, false),
      secondarySocket: 'grip.R',
      secondaryGrip: makeSocketTransform('grip.R', 'hand.R', 0.08, 0.24, 0.02, false),
      stowSocket: 'back.low',
      stowGrip: makeSocketTransform('back.low', 'spine', -0.1, 0.06, -0.14, false),
      inheritScale: false,
      clearanceShapes: Object.freeze([
        makeAabbCollider('col_c4_eb_lyre_attach', 'c4_eb_inst_moonwillow_curved_lyre_harp', 0, -0.196, 0, -0.084, 0.196, 0.504, 0.084, true, 'instrument_clearance'),
      ]),
      exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R', 'BACK_RIGHT']),
    }),
    budget: makeBudget({
      category: 'weapon_tool',
      maxPrimitives: 64,
      declaredPrimitives: 32,
      maxVertices: 3000,
      declaredVertices: 1500,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_wood_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.028,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_inst_moonwillow_curved_lyre_harp',
      'voxel_eb_sanctum_wood_shared',
      'voxel_eb_starlight_glow_shared',
      34,
      24
    ),
    instanceConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'C',
      appraisalDifficultyDc: 13,
      unidentifiedMask: {
        maskedNameZh: '白鹿角臂曲木小竖琴',
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: '月柳鹿角共鸣抱琴',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { bardicSpellSaveBonus: 1, performanceBonus: 2 },
        passivePowers: ['starlight_lullaby_chord'],
      },
    },
    sculptVolume(grid) {
      // Moonwillow resonance soundbox grounded at y = 0..5
      grid.fillSteppedBox(3, 0, 1, 10, 5, 4, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 2, 4, 8, 4, 4, 0x2d6a4f, CHANNEL_PRIMARY);
      // Swept ivory-antler lyre arms & emerald-inlaid crossbar yoke (y = 5..17)
      grid.fillMirroredX(1, 5, 2, 3, 15, 3, 0xf1f5f9, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 15, 2, 11, 17, 3, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(0, 14, 2, 1, 17, 3, 0xf8fafc, CHANNEL_PRIMARY);
      // Glowing silver-moonlight harp strings spanning soundbox to yoke
      for (const sx of [4, 6, 7, 9]) {
        grid.fillSteppedBox(sx, 5, 2, sx, 15, 2, 0xe9d5ff, CHANNEL_ACCENT);
      }
    },
  },

  // =========================================================================
  // 5. FLORAL DEW BANQUET DISHES (2x MonsterCulinaryIngredientAndDishBase, declaredDrawCalls: 1)
  // =========================================================================
  {
    id: 'c4_eb_dish_elderflower_nectar_crystal_ewerset',
    name: '莹石花颈壶接骨木花蜜露饮',
    nameEn: 'Fluorite Blossom-Neck Ewer Set of Elderflower Nectar',
    lore: '以半透明月白莹石琢出细长花茎壶颈的酒具组合，配两只青玉小盏，壶内接骨木花与晨露酿就的蜜饮清冽微甜。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['cultures', 'concord_emerald_bough', 'dish_tableware', 'dish', 'elderflower_nectar'],
    originY: 0,
    gridDims: [12, 11, 10],
    bounds: makeBounds([12, 11, 10], 0.024, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_ewerset', 'c4_eb_dish_elderflower_nectar_crystal_ewerset', 0, -0.144, 0, -0.12, 0.144, 0.264, 0.12, false, 'tableware_dish'),
    ],
    budget: makeBudget({
      category: 'dish_tableware',
      maxPrimitives: 48,
      declaredPrimitives: 24,
      maxVertices: 2400,
      declaredVertices: 1300,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_eb_sanctum_tableware_shared'],
      voxelSizeMeters: 0.024,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_dish_elderflower_nectar_crystal_ewerset',
      'voxel_eb_sanctum_tableware_shared',
      'voxel_eb_sanctum_tableware_shared',
      36,
      30
    ),
    instanceConfig: {
      entryKind: 'dish',
      sourceMonsterIds: [],
      prepRequirements: [
        {
          stepId: 'filter_elderflower_dew',
          method: 'detoxify',
          labelZh: '细绢滤净野生接骨木花粉杂质',
          checkSkill: '求生',
          checkDc: 9,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'dwarven_stockpot',
        heatLevel: 'gentle_simmer',
        cookDurationSec: 12,
        requiredIngredients: [
          { ingredientId: 'ing_elderflower_umbel', qty: 2 },
          { ingredientId: 'ing_starlight_honey', qty: 1 },
        ],
      },
      nutritionAndBuffs: {
        caloriesKcal: 310,
        satietyRestore: 26,
        hpRestore: 12,
        manaRestore: 32,
        durationMinutes: 45,
        wellFedBuffNameZh: '花露沁心敏捷加成',
      },
      defaultTastingLineZh: '冰凉莹石壶倒出的花蜜露饮清香扑鼻，令紧绷的拉弓手臂顿觉舒缓。',
    },
    sculptVolume(grid) {
      // Carved emerald-jade leaf tray grounded at y = 0..1
      grid.fillSteppedBox(1, 0, 1, 10, 1, 8, 0x2d6a4f, CHANNEL_PRIMARY);
      // Slender moon-white fluorite ewer with golden elderflower nectar window & vine handle (y = 1..10)
      grid.fillSteppedBox(2, 1, 3, 6, 5, 7, 0xf1f5f9, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 2, 7, 5, 4, 7, 0xfde047, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 5, 4, 5, 9, 6, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 9, 5, 6, 10, 6, 0xf8fafc, CHANNEL_PRIMARY);
      grid.fillSteppedBox(1, 3, 4, 2, 8, 5, 0x52b788, CHANNEL_PRIMARY);
      // Twin celadon blossom tasting cups (y = 1..4)
      grid.fillSteppedBox(8, 1, 2, 9, 4, 3, 0xa7f3d0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 1, 6, 9, 4, 7, 0xa7f3d0, CHANNEL_PRIMARY);
    },
  },

  {
    id: 'c4_eb_dish_wild_fern_truffle_leaf_rolls',
    name: '碧玉长盘松露蕨菜嫩叶卷',
    nameEn: 'Jade Platter of Black-Truffle Fiddlehead Fern Leaf Rolls',
    lore: '青碧玉石长盘上整齐码放的四枚翠绿阔叶卷，内裹林间幼鹿寻获的黑松露碎、鲜嫩拳头蕨与松仁白酪，咸鲜醇厚。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['cultures', 'concord_emerald_bough', 'dish_tableware', 'dish', 'truffle_leaf_rolls'],
    originY: 0,
    gridDims: [14, 5, 9],
    bounds: makeBounds([14, 5, 9], 0.024, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_leaf_rolls', 'c4_eb_dish_wild_fern_truffle_leaf_rolls', 0, -0.168, 0, -0.108, 0.168, 0.12, 0.108, false, 'tableware_dish'),
    ],
    budget: makeBudget({
      category: 'dish_tableware',
      maxPrimitives: 48,
      declaredPrimitives: 22,
      maxVertices: 2400,
      declaredVertices: 1100,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_eb_sanctum_tableware_shared'],
      voxelSizeMeters: 0.024,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_dish_wild_fern_truffle_leaf_rolls',
      'voxel_eb_sanctum_tableware_shared',
      'voxel_eb_sanctum_tableware_shared',
      35,
      36
    ),
    instanceConfig: {
      entryKind: 'dish',
      sourceMonsterIds: [],
      prepRequirements: [
        {
          stepId: 'blanch_fiddlehead_fern',
          method: 'parboil',
          labelZh: '沸水快焯拳头蕨去除草酸涩味',
          checkSkill: '求生',
          checkDc: 10,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'iron_skillet',
        heatLevel: 'flash_boil',
        cookDurationSec: 14,
        requiredIngredients: [
          { ingredientId: 'ing_fiddlehead_fern', qty: 3 },
          { ingredientId: 'ing_glade_black_truffle', qty: 1 },
        ],
      },
      nutritionAndBuffs: {
        caloriesKcal: 540,
        satietyRestore: 48,
        hpRestore: 22,
        manaRestore: 16,
        durationMinutes: 40,
        wellFedBuffNameZh: '林野松露敏锐感知',
      },
      defaultTastingLineZh: '嫩叶清脆爽口，咬开后黑松露浓郁菌香与松仁奶酪在舌尖层层化开。',
    },
    sculptVolume(grid) {
      // Rectangular celadon-jade footed platter grounded at y = 0..1
      grid.fillSteppedBox(1, 0, 1, 12, 1, 7, 0x74c69d, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 1, 2, 11, 1, 6, 0xd8f3dc, CHANNEL_PRIMARY);
      // Four rolled emerald herb-leaf parcels with dark truffle & amber glaze tops (y = 2..4)
      for (const rx of [2, 5, 8, 10]) {
        grid.fillSteppedBox(rx, 2, 2, rx + 1, 3, 6, 0x2d6a4f, CHANNEL_PRIMARY);
        grid.fillSteppedBox(rx, 4, 3, rx + 1, 4, 4, 0x292524, CHANNEL_PRIMARY);
        grid.fillSteppedBox(rx, 4, 5, rx, 4, 5, 0xfbbf24, CHANNEL_PRIMARY);
      }
    },
  },

  // =========================================================================
  // 6. TAMEABLE FAWN PET & NIGHT-GLOW PETAL WEATHER CURTAIN (2 items, bounds.min.y = 0)
  // =========================================================================
  {
    id: 'c4_eb_pet_emerald_glade_fawn',
    name: '梅花幼鹿',
    nameEn: 'Spotted Woodland Fawn',
    lore: '常在翠环林间草甸与茶轩廊下徘徊的温顺梅花幼鹿，栗色细毛点缀浅白梅斑，偏爱蜜渍三叶草，熟悉后会贴身轻快随行并嗅寻林下松露。',
    category: 'pet',
    baseClass: 'TameablePetArchetypeBase',
    tags: ['cultures', 'concord_emerald_bough', 'pet', 'small_fauna', 'fawn', 'truffle_sniff'],
    originY: 0,
    gridDims: [10, 16, 16],
    emissiveHex: 0xfafaf9,
    bounds: makeBounds([10, 16, 16], 0.036, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_fawn_body', 'c4_eb_pet_emerald_glade_fawn', 0, -0.18, 0, -0.288, 0.18, 0.576, 0.288, false, 'pet_hitbox'),
    ],
    creatureMeta: Object.freeze({
      rigCategory: 'quadruped',
      sizeTier: 'small_fauna',
      voxelSizeMeters: 0.036,
      sockets: Object.freeze([
        makeSocketTransform('head', 'head', 0, 0.48, 0.2, true),
        makeSocketTransform('neck', 'neck', 0, 0.36, 0.14, true),
      ]),
      colliders: Object.freeze([
        makeAabbCollider('col_c4_eb_fawn_meta', 'c4_eb_pet_emerald_glade_fawn', 0, -0.18, 0, -0.288, 0.18, 0.576, 0.288, false, 'pet_hitbox'),
      ]),
      plainNamingVerified: true,
      animateStates: Object.freeze(['idle', 'loyal_trot', 'curious_tilt', 'nibble_clover', 'nap']),
    }),
    budget: makeBudget({
      category: 'pet',
      maxPrimitives: 110,
      declaredPrimitives: 48,
      maxVertices: 5400,
      declaredVertices: 2200,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_fawn_coat_shared', 'voxel_eb_fawn_detail_shared'],
      voxelSizeMeters: 0.036,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_pet_emerald_glade_fawn',
      'voxel_eb_fawn_coat_shared',
      'voxel_eb_fawn_detail_shared',
      38,
      24
    ),
    instanceConfig: {
      sizeTier: 'small_fauna',
      bodySizeM: 0.58,
      rigCategory: 'quadruped',
      voxelSize: 0.036,
      habitatMedium: 'terrestrial',
      dietType: 'herbivore',
      favoriteBaits: [
        { itemId: 'honeyed_clover_sprig', labelZh: '蜜渍三叶草嫩芽', latentBondShift: 26 },
        { itemId: 'sweet_forest_apple', labelZh: '脆甜林果片', latentBondShift: 20 },
      ],
      dislikedBaitIds: ['charred_bitter_ash_jerky'],
      followGaitSpec: {
        gaitStyle: 'bounding_trot',
        idealFollowDistM: 1.75,
        catchUpSprintDistM: 5.0,
        canBoardSeafaringVessel: true,
      },
      fieldSpecialtySpec: {
        specialtyType: 'truffle_and_chest_sniff',
        detectionRadiusM: 15.0,
        baseSkillCheckBonus: 3,
        cueActionZh: '竖起绒耳轻踏前蹄，鼻尖指向苔藓下掩藏的松露或古匣',
      },
      homePremisesBehaviorSpec: {
        customerFootfallBonusPct: 0.16,
        pestAndRodentSuppressionPct: 0.3,
        nightBurglaryDeterrenceBonus: 0.15,
        preferredRestSlotType: 'pet_bed',
        idleShopBehaviorZh: '安静卧在香铺花廊软垫旁眨着湿润黑眼，引来往来旅人欢喜驻足',
      },
    },
    sculptVolume(grid) {
      // Four slender hooves & fawn legs grounded at y = 0..5
      grid.fillMirroredX(2, 0, 3, 2, 0, 4, 0x292524, CHANNEL_ACCENT);
      grid.fillMirroredX(2, 0, 10, 2, 0, 11, 0x292524, CHANNEL_ACCENT);
      grid.fillMirroredX(2, 1, 3, 2, 5, 4, 0xc4733b, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 1, 10, 2, 5, 11, 0xc4733b, CHANNEL_PRIMARY);
      // Warm fawn torso, cream belly, white tail tuft (-Z) & white sika spots
      grid.fillSteppedBox(2, 5, 3, 7, 9, 11, 0xc4733b, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 5, 4, 6, 5, 10, 0xf5ebe0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 8, 1, 5, 10, 2, 0xfafaf9, CHANNEL_ACCENT);
      grid.fillMirroredX(2, 8, 5, 2, 8, 5, 0xfafaf9, CHANNEL_ACCENT);
      grid.fillMirroredX(2, 8, 8, 2, 8, 8, 0xfafaf9, CHANNEL_ACCENT);
      // Slender neck, gentle head, wide ears, dark eyes & wet nose (+Z) + emerald ribbon collar
      grid.fillSteppedBox(3, 8, 10, 6, 12, 12, 0xc4733b, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 9, 10, 6, 9, 12, 0x2a9d8f, CHANNEL_ACCENT);
      grid.fillSteppedBox(3, 11, 11, 6, 14, 14, 0xc4733b, CHANNEL_PRIMARY);
      grid.fillMirroredX(1, 13, 11, 2, 15, 12, 0xb4693a, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 13, 13, 3, 13, 13, 0x18181b, CHANNEL_ACCENT);
      grid.fillSteppedBox(4, 12, 15, 5, 12, 15, 0x18181b, CHANNEL_ACCENT);
    },
  },

  {
    id: 'c4_eb_weather_moonblossom_pollen_drift',
    name: '翠环夜光花瓣微风幕',
    nameEn: 'Emerald Bough Night-Glow Moonblossom Petal Breeze Curtain',
    lore: '星露圣所林冠间特有的轻柔花风，微光月兰花瓣与淡金荧光花粉随斜向林风缓缓飘旋，在屋檐与苔径上铺落一层薄薄花茵。',
    category: 'weather_curtain',
    baseClass: 'VolumetricWeatherCurtainProfileBase',
    tags: ['cultures', 'concord_emerald_bough', 'weather_curtain', 'moonblossom_petals', 'pollen_drift'],
    originY: 0,
    gridDims: [16, 16, 16],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([16, 16, 16], 0.12, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_weather_volume', 'c4_eb_weather_moonblossom_pollen_drift', 0, -0.96, 0, -0.96, 0.96, 1.92, 0.96, true, 'weather_curtain_preview'),
    ],
    budget: makeBudget({
      category: 'weather_curtain',
      maxPrimitives: 32,
      declaredPrimitives: 24,
      maxVertices: 1600,
      declaredVertices: 960,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_moonpetal_litter_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.12,
    }),
    iconRecipe: makeIconRecipe(
      'c4_eb_weather_moonblossom_pollen_drift',
      'voxel_eb_moonpetal_litter_shared',
      'voxel_eb_starlight_glow_shared',
      36,
      25
    ),
    instanceConfig: {
      weatherStateKey: 'spring_sakura_breeze',
      seasonAffinity: 'spring',
      particleCurtainSpec: {
        morphology: 'sakura_petals',
        maxParticleCount: 1650,
        curtainRadiusM: 44.0,
        curtainHeightM: 26.0,
        fallSpeedRangeMps: [0.95, 2.05],
        flutterFrequencyHz: 1.85,
        flutterAmplitudeM: 0.68,
        particleScaleRangeM: [0.06, 0.14],
        primaryHex: 0xe9d5ff,
        secondaryHex: 0xa7f3d0,
        emissiveStrength: 0.65,
        opacity: 0.88,
      },
      windVectorSpec: {
        dirX: 0.72,
        dirY: -0.18,
        dirZ: 0.42,
        baseWindSpeedMps: 3.1,
        gustAmplitudeMps: 1.35,
        gustFrequencyHz: 0.22,
        slantAngleRad: 0.24,
      },
      surfaceNormalOverlaySpec: {
        wetnessRippleFactor: 0.08,
        puddleCoverage: 0.0,
        snowAccumulationTopNormalFactor: 0.0,
        ashAccumulationTopNormalFactor: 0.0,
        petalOrLeafLitterFactor: 0.64,
        topNormalThreshold: 0.52,
        overlayTintHex: 0xe9d5ff,
      },
      explorationAndCombatModifiers: {
        moveSpeedMultiplier: 1.04,
        rangedAccuracyMod: 0,
        stealthDetectionMultiplier: 0.9,
        visibilityRadiusM: 135,
      },
    },
    sculptVolume(grid) {
      // Grounded fallen moonblossom petal & moss-dew carpet patches at y = 0
      grid.fillSteppedBox(2, 0, 3, 6, 0, 7, 0xd8b4fe, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 0, 8, 13, 0, 12, 0x95d5b2, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 0, 10, 7, 0, 12, 0xe9d5ff, CHANNEL_ACCENT);

      // Slanted wind-drifting moonblossom petal ribbons & glowing starlight pollen motes (<= 14 total primitives, <= 400 vertices!)
      const petals = [
        [2, 3, 2, 3, 3, 3, 0xe9d5ff, CHANNEL_ACCENT],
        [5, 5, 4, 6, 5, 5, 0xc084fc, CHANNEL_PRIMARY],
        [9, 4, 6, 10, 4, 7, 0xa7f3d0, CHANNEL_ACCENT],
        [12, 7, 3, 13, 7, 4, 0xe9d5ff, CHANNEL_ACCENT],
        [4, 8, 9, 5, 8, 10, 0xc084fc, CHANNEL_PRIMARY],
        [7, 10, 7, 9, 10, 8, 0xfef08a, CHANNEL_ACCENT],
        [11, 11, 11, 12, 11, 12, 0xe9d5ff, CHANNEL_ACCENT],
        [3, 12, 5, 4, 12, 6, 0xa7f3d0, CHANNEL_PRIMARY],
        [8, 14, 4, 9, 14, 5, 0xe9d5ff, CHANNEL_ACCENT],
        [12, 15, 9, 13, 15, 10, 0xfef08a, CHANNEL_ACCENT],
      ];
      for (let i = 0; i < petals.length; i += 1) {
        const [x0, y0, z0, x1, y1, z1, hex, ch] = petals[i];
        grid.fillSteppedBox(x0, y0, z0, x1, y1, z1, hex, ch);
      }
    },
  },
]);
