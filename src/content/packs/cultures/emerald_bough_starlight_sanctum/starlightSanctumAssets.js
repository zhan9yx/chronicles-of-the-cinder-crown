/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/starlightSanctumAssets.js
 * V2 Sculpted 12-piece cultural micro-voxel asset specifications for Round C4 C4-03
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
    gridDims: [82, 88, 78],
    emissiveHex: 0x7dd3fc,
    bounds: makeBounds([82, 88, 78], 0.10, -2.4),
    colliders: [
      makeAabbCollider('col_c4_eb_atelier_plinth', 'c4_eb_bld_silverloom_brocade_atelier', 0, -4.1, -2.4, -3.9, 4.1, 0.0, 3.9, false, 'foundation_plinth'),
      makeAabbCollider('col_c4_eb_atelier_rear_hall', 'c4_eb_bld_silverloom_brocade_atelier', 0, -3.8, 0.0, -3.5, 3.8, 6.2, -0.6, false, 'atelier_main_hall'),
      makeAabbCollider('col_c4_eb_atelier_west_cloister', 'c4_eb_bld_silverloom_brocade_atelier', 0, -3.8, 0.0, -0.6, -1.7, 4.0, 3.4, false, 'west_drying_cloister'),
      makeAabbCollider('col_c4_eb_atelier_east_cloister', 'c4_eb_bld_silverloom_brocade_atelier', 0, 1.7, 0.0, -0.6, 3.8, 4.0, 3.4, false, 'east_drying_cloister'),
    ],
    budget: makeBudget({
      category: 'building',
      maxPrimitives: 320,
      declaredPrimitives: 240,
      maxVertices: 24000,
      declaredVertices: 15500,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_stone_timber_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.10,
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
      doorClearWidthM: 1.70,
      doorClearHeightM: 2.50,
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
          bottomY: 2.9,
          topY: 3.1,
          normalX: 0,
          normalY: 1,
          normalZ: 0,
          flags: 17,
          revision: 1,
        }),
      ]),
      colliders: Object.freeze([
        makeAabbCollider('col_c4_eb_atelier_meta_plinth', 'c4_eb_bld_silverloom_brocade_atelier', 0, -4.1, -2.4, -3.9, 4.1, 0.0, 3.9, false, 'foundation_plinth'),
      ]),
      portals: Object.freeze([
        Object.freeze({
          id: 'portal_c4_eb_atelier_gatehouse',
          fromRoom: 0,
          toRoom: 1,
          center: Object.freeze({ x: 0, y: 1.25, z: 3.3 }),
          normal: Object.freeze({ x: 0, y: 0, z: 1 }),
          width: 1.70,
          height: 2.50,
          thresholdY: 0.0,
          doorState: 'open',
        }),
      ]),
      zeroFloatingVoxelsVerified: true,
    }),
    instanceConfig: {
      massingTopology: 'courtyard_compound',
      stories: 2,
      primaryWidthM: 8.2,
      primaryDepthM: 7.8,
      primaryWallHeightM: 5.8,
      foundationSkirtDepthM: 2.4,
      defaultConditionGrade: 'prosperous_dressed_stone',
    },
    sculptVolume(grid) {
      // iy = 0..23 maps to y = -2.40m .. 0.00m stepped moonstone courtyard foundation plinth
      grid.fillSteppedBox(4, 0, 4, 77, 18, 73, 0x94a3b8, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 19, 5, 76, 22, 72, 0xcbd5e1, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 23, 6, 75, 24, 71, 0xf1f5f9, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 0, 3, 8, 23, 8, 0x64748b, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 0, 69, 8, 23, 74, 0x64748b, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 21, 4, 77, 21, 73, 0x40916c, CHANNEL_PRIMARY);

      // Courtyard starlight silk-dyeing pool (iy = 24..27)
      grid.fillSteppedBox(30, 24, 39, 51, 26, 54, 0xcbd5e1, CHANNEL_PRIMARY);
      grid.fillSteppedBox(32, 25, 41, 49, 26, 52, 0x7dd3fc, CHANNEL_ACCENT);

      // Rear 2-story Silverloom Main Hall (iz = 8..33, iy = 24..68) — clean dressed moonstone walls
      grid.fillSteppedBox(8, 24, 8, 73, 68, 10, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 24, 10, 10, 68, 33, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(71, 24, 10, 73, 68, 33, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 24, 31, 73, 68, 33, 0xe2e8f0, CHANNEL_PRIMARY);
      // Carve 1.80m clear arched courtyard portal (ix = 32..49, iy = 25..50)
      grid.clearBox(32, 25, 30, 49, 50, 34);

      // Heartwood corner pilasters, mid-story timber cornice & 2F cantilevered courtyard balcony
      grid.fillMirroredX(7, 24, 7, 10, 68, 10, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(7, 24, 31, 10, 68, 34, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 48, 7, 74, 50, 34, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 66, 7, 74, 68, 34, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(27, 49, 34, 54, 50, 37, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(27, 51, 37, 54, 53, 37, 0x5c422c, CHANNEL_PRIMARY);

      // 2-voxel recessed mullioned windows across Main Hall
      for (const wx of [18, 63]) {
        grid.sculptRecessedWindow({
          axis: 'z',
          sign: 1,
          wallCoord: 33,
          uCenter: wx,
          yBottom: 31,
          width: 6,
          height: 10,
          frameColor: 0x5c422c,
          glassColor: 0x7dd3fc,
          shutterColor: 0x2d6a4f,
        });
        grid.sculptRecessedWindow({
          axis: 'z',
          sign: 1,
          wallCoord: 33,
          uCenter: wx,
          yBottom: 54,
          width: 6,
          height: 8,
          frameColor: 0x5c422c,
          glassColor: 0xe9d5ff,
          shutterColor: 0x2a9d8f,
        });
      }
      for (const rwx of [22, 41, 60]) {
        grid.sculptRecessedWindow({
          axis: 'z',
          sign: -1,
          wallCoord: 8,
          uCenter: rwx,
          yBottom: 54,
          width: 6,
          height: 8,
          frameColor: 0x5c422c,
          glassColor: 0xe9d5ff,
          shutterColor: 0x2a9d8f,
        });
      }
      for (const sideSign of [-1, 1]) {
        const wallX = sideSign < 0 ? 8 : 73;
        grid.sculptRecessedWindow({
          axis: 'x',
          sign: sideSign,
          wallCoord: wallX,
          uCenter: 20,
          yBottom: 54,
          width: 6,
          height: 8,
          frameColor: 0x5c422c,
          glassColor: 0x7dd3fc,
          shutterColor: 0x2d6a4f,
        });
      }

      // Main Hall full-height overhanging pitched gable roof
      grid.sculptElvenCurvedRoof(7, 74, 7, 34, 69, 'x', 0x2a9d8f, 0x64dfdf, 0xe2e8f0);

      // West & East silk-drying side cloister wings (iz = 34..66, iy = 24..48)
      grid.fillMirroredX(8, 24, 34, 10, 48, 66, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillMirroredX(8, 24, 65, 19, 48, 66, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillMirroredX(17, 24, 44, 19, 48, 46, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(17, 24, 55, 19, 48, 57, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(8, 45, 34, 19, 48, 66, 0x735438, CHANNEL_PRIMARY);
      for (const sideSign of [-1, 1]) {
        const wallX = sideSign < 0 ? 8 : 73;
        grid.sculptRecessedWindow({
          axis: 'x',
          sign: sideSign,
          wallCoord: wallX,
          uCenter: 50,
          yBottom: 31,
          width: 6,
          height: 8,
          frameColor: 0x5c422c,
          glassColor: 0xe9d5ff,
          shutterColor: 0x2d6a4f,
        });
      }
      grid.fillMirroredX(17, 30, 48, 17, 44, 53, 0xc084fc, CHANNEL_ACCENT);
      grid.sculptElvenCurvedRoof(7, 20, 34, 67, 49, 'z', 0x1f7a6e, 0x52b788, 0xe2e8f0);
      grid.sculptElvenCurvedRoof(61, 74, 34, 67, 49, 'z', 0x1f7a6e, 0x52b788, 0xe2e8f0);

      // South (+Z) floral vine gatehouse with 18-voxel (1.80m >= 1.70m) clear portal (ix = 32..49) + signboard & lantern
      grid.fillSteppedBox(19, 24, 65, 31, 50, 68, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(50, 24, 65, 62, 50, 68, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(19, 48, 65, 62, 51, 68, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(30, 46, 68, 51, 48, 69, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(25, 42, 68, 30, 43, 71, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(26, 37, 70, 29, 41, 71, 0x855e3c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(52, 43, 68, 53, 44, 71, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(52, 40, 70, 53, 42, 71, 0x7dd3fc, CHANNEL_ACCENT);
      grid.sculptElvenCurvedRoof(18, 63, 64, 69, 51, 'x', 0x2a9d8f, 0x64dfdf, 0xe2e8f0);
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
    gridDims: [80, 86, 74],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([80, 86, 74], 0.10, -2.2),
    colliders: [
      makeAabbCollider('col_c4_eb_boutique_plinth', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, -4.0, -2.2, -3.7, 4.0, 0.0, 3.7, false, 'foundation_plinth'),
      makeAabbCollider('col_c4_eb_boutique_west', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, -3.6, 0.0, -3.2, -0.85, 5.2, 3.0, false, 'boutique_west_hall'),
      makeAabbCollider('col_c4_eb_boutique_east', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, 0.85, 0.0, -3.2, 3.6, 5.2, 3.0, false, 'boutique_east_hall'),
      makeAabbCollider('col_c4_eb_boutique_signboard', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, -3.0, 0.88, 3.0, -1.7, 2.2, 3.5, true, 'lease_signboard_trigger'),
    ],
    budget: makeBudget({
      category: 'building',
      maxPrimitives: 320,
      declaredPrimitives: 220,
      maxVertices: 24000,
      declaredVertices: 15000,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_stone_timber_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.10,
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
      doorClearWidthM: 1.70,
      doorClearHeightM: 2.50,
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
          bottomY: 2.9,
          topY: 3.1,
          normalX: 0,
          normalY: 1,
          normalZ: 0,
          flags: 17,
          revision: 1,
        }),
      ]),
      colliders: Object.freeze([
        makeAabbCollider('col_c4_eb_boutique_meta_plinth', 'c4_eb_prem_moonpetal_perfumery_boutique', 0, -4.0, -2.2, -3.7, 4.0, 0.0, 3.7, false, 'foundation_plinth'),
      ]),
      portals: Object.freeze([
        Object.freeze({
          id: 'portal_c4_eb_boutique_front_door',
          fromRoom: 0,
          toRoom: 1,
          center: Object.freeze({ x: 0, y: 1.25, z: 2.8 }),
          normal: Object.freeze({ x: 0, y: 0, z: 1 }),
          width: 1.70,
          height: 2.50,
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
      // iy = 0..21 maps exactly to y = -2.20m .. 0.00m (22 * 0.10m = 2.20m) grounded foundation plinth!
      grid.fillSteppedBox(5, 0, 5, 74, 16, 68, 0x94a3b8, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 17, 6, 73, 20, 67, 0xcbd5e1, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 21, 7, 72, 22, 66, 0xf8fafc, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 0, 4, 10, 21, 10, 0x64748b, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 0, 63, 10, 21, 69, 0x64748b, CHANNEL_PRIMARY);

      // Two-story moonstone & heartwood boutique hall (ix = 9..64, iz = 10..56, iy = 22..62)
      grid.fillSteppedBox(9, 22, 10, 64, 62, 12, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(9, 22, 12, 11, 62, 56, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(62, 22, 12, 64, 62, 56, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(9, 22, 54, 64, 62, 56, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.clearBox(28, 23, 53, 45, 48, 57);

      // Attached East Floral Distillation Conservatory Bay (ix = 64..72, iz = 20..46, iy = 22..44)
      grid.fillSteppedBox(64, 22, 20, 72, 44, 46, 0xd8e2dc, CHANNEL_PRIMARY);
      grid.clearBox(64, 24, 23, 70, 41, 43);
      grid.sculptRecessedWindow({
        axis: 'x',
        sign: 1,
        wallCoord: 72,
        uCenter: 33,
        yBottom: 28,
        width: 10,
        height: 10,
        frameColor: 0x5c422c,
        glassColor: 0xe9d5ff,
        shutterColor: 0x2a9d8f,
      });
      grid.sculptElvenCurvedRoof(63, 73, 19, 47, 45, 'z', 0x1f7a6e, 0x52b788, 0xd8e2dc);

      // Heartwood framing pilasters, mid-story stringcourse & upper frieze
      grid.fillSteppedBox(8, 22, 9, 11, 62, 12, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(62, 22, 9, 65, 62, 12, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 22, 54, 11, 62, 57, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(62, 22, 54, 65, 62, 57, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 46, 9, 65, 48, 57, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 60, 9, 65, 62, 57, 0x5c422c, CHANNEL_PRIMARY);

      // 2-voxel recessed display vitrine windows & upper lancet windows across all 4 walls
      for (const fwx of [18, 55]) {
        grid.sculptRecessedWindow({
          axis: 'z',
          sign: 1,
          wallCoord: 56,
          uCenter: fwx,
          yBottom: 28,
          width: 8,
          height: 11,
          frameColor: 0x5c422c,
          glassColor: 0xe9d5ff,
          shutterColor: 0x2d6a4f,
        });
        grid.sculptRecessedWindow({
          axis: 'z',
          sign: 1,
          wallCoord: 56,
          uCenter: fwx,
          yBottom: 50,
          width: 6,
          height: 8,
          frameColor: 0x5c422c,
          glassColor: 0x7dd3fc,
          shutterColor: 0x2a9d8f,
        });
      }
      grid.sculptRecessedWindow({
        axis: 'z',
        sign: 1,
        wallCoord: 56,
        uCenter: 36,
        yBottom: 51,
        width: 7,
        height: 7,
        frameColor: 0x5c422c,
        glassColor: 0xe9d5ff,
        shutterColor: 0x2a9d8f,
      });
      for (const rwx of [20, 36, 52]) {
        grid.sculptRecessedWindow({
          axis: 'z',
          sign: -1,
          wallCoord: 10,
          uCenter: rwx,
          yBottom: 30,
          width: 6,
          height: 10,
          frameColor: 0x5c422c,
          glassColor: 0x7dd3fc,
          shutterColor: 0x2d6a4f,
        });
      }
      grid.sculptRecessedWindow({
        axis: 'x',
        sign: -1,
        wallCoord: 9,
        uCenter: 33,
        yBottom: 30,
        width: 8,
        height: 10,
        frameColor: 0x5c422c,
        glassColor: 0xe9d5ff,
        shutterColor: 0x2d6a4f,
      });

      // Physical wooden lease signboard bracket & floral porch awning micro-props on front (+Z)
      grid.fillSteppedBox(12, 22, 57, 14, 44, 59, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(14, 41, 58, 22, 42, 61, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(15, 34, 60, 21, 40, 61, 0x855e3c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(48, 22, 57, 58, 25, 60, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(49, 25, 58, 57, 27, 59, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(51, 27, 58, 55, 28, 59, 0xc084fc, CHANNEL_ACCENT);

      grid.fillSteppedBox(26, 48, 57, 47, 50, 62, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(32, 50, 61, 41, 51, 62, 0xe9d5ff, CHANNEL_ACCENT);
      grid.sculptElvenCurvedRoof(8, 65, 9, 57, 63, 'x', 0x2a9d8f, 0x64dfdf, 0xe2e8f0);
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
    gridDims: [40, 52, 40],
    emissiveHex: 0xa7f3d0,
    bounds: makeBounds([40, 52, 40], 0.036, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_loom_body', 'c4_eb_furn_heartwood_jacquard_silk_loom', 0, -0.72, 0, -0.72, 0.72, 1.86, 0.72, false, 'workbench_loom'),
    ],
    interactionSockets: [
      makeInteractionSocket('sock_c4_eb_loom_weave', 'c4_eb_furn_heartwood_jacquard_silk_loom', 'use_jacquard_silk_loom', 0.95, 0.68),
    ],
    budget: makeBudget({
      category: 'furnishing',
      maxPrimitives: 96,
      declaredPrimitives: 84,
      maxVertices: 4800,
      declaredVertices: 4300,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_wood_shared', 'voxel_eb_starlight_brocade_shared'],
      voxelSizeMeters: 0.036,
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
      voxelSize: 0.036,
      purchaseCostGp: 68,
      requiresFrontAccessClearance: true,
      contributionSpec: { comfortScoreDelta: 3, displaySlotCapacity: 2, storageSlotCapacity: 2, customerSeatCapacity: 0, lightRadiusM: 0 },
    },
    sculptVolume(grid) {
      // Carved heartwood base skids, stretcher rails & 4 foot treadle pedals (y = 0..4)
      grid.fillMirroredX(5, 0, 5, 8, 3, 32, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 2, 7, 31, 3, 9, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 2, 28, 31, 3, 30, 0x735438, CHANNEL_PRIMARY);
      for (const px of [12, 17, 22, 26]) {
        grid.fillSteppedBox(px, 0, 14, px + 2, 2, 29, 0x855e3c, CHANNEL_PRIMARY);
        grid.fillSteppedBox(px + 1, 2, 17, px + 1, 20, 17, 0xd8e2dc, CHANNEL_ACCENT);
      }

      // Upright carved posts, diagonal mortised knee braces & front/rear warp rollers
      grid.fillMirroredX(5, 3, 7, 8, 45, 10, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(5, 3, 27, 8, 26, 30, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(6, 4, 11, 7, 14, 15, 0x735438, CHANNEL_PRIMARY);
      grid.fillMirroredX(6, 18, 10, 7, 23, 27, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 20, 8, 31, 23, 11, 0x855e3c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(10, 20, 7, 29, 24, 11, 0xe2e8f0, CHANNEL_ACCENT);
      grid.fillSteppedBox(8, 20, 27, 31, 23, 30, 0x855e3c, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 19, 27, 4, 24, 30, 0x2d6a4f, CHANNEL_PRIMARY);

      // Tensioned emerald-and-silver starweave brocade cloth, beater reed & carved wooden shuttle
      grid.fillSteppedBox(10, 22, 12, 29, 22, 26, 0x2a9d8f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(13, 23, 14, 26, 23, 25, 0xa7f3d0, CHANNEL_ACCENT);
      grid.fillSteppedBox(16, 23, 18, 23, 24, 20, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(9, 21, 21, 30, 28, 22, 0x735438, CHANNEL_PRIMARY);

      // Overhead carved jacquard harness castle, leaf crest & silver heddle cords (y = 25..51)
      grid.fillSteppedBox(5, 43, 7, 34, 46, 12, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(10, 46, 8, 29, 49, 11, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(15, 49, 8, 24, 51, 11, 0x52b788, CHANNEL_PRIMARY);
      grid.fillSteppedBox(12, 24, 15, 27, 43, 16, 0xe2e8f0, CHANNEL_ACCENT);

      // Built-in weaver bench on +Z front & side silk-bobbin basket micro-prop
      grid.fillMirroredX(10, 0, 33, 12, 12, 37, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(9, 12, 32, 30, 14, 38, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(31, 0, 32, 36, 8, 37, 0x855e3c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(32, 8, 33, 35, 10, 36, 0xc084fc, CHANNEL_ACCENT);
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
    gridDims: [34, 48, 48],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([34, 48, 48], 0.042, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_daybed_body', 'c4_eb_furn_moss_canopy_cradle_daybed', 0, -0.714, 0, -1.008, 0.714, 1.98, 1.008, false, 'bed_rest_daybed'),
    ],
    interactionSockets: [
      makeInteractionSocket('sock_c4_eb_daybed_sleep', 'c4_eb_furn_moss_canopy_cradle_daybed', 'rest_on_bed', 0.92, 0.52),
    ],
    budget: makeBudget({
      category: 'furnishing',
      maxPrimitives: 96,
      declaredPrimitives: 86,
      maxVertices: 4800,
      declaredVertices: 4500,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_wood_shared', 'voxel_eb_starlight_brocade_shared'],
      voxelSizeMeters: 0.042,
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
        makeAabbCollider('col_c4_eb_daybed_meta', 'c4_eb_furn_moss_canopy_cradle_daybed', 0, -0.714, 0, -1.008, 0.714, 1.98, 1.008, false, 'bed_rest_daybed'),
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
      voxelSize: 0.042,
      purchaseCostGp: 74,
      requiresFrontAccessClearance: true,
      contributionSpec: { comfortScoreDelta: 9, displaySlotCapacity: 0, storageSlotCapacity: 1, customerSeatCapacity: 2, lightRadiusM: 1.8 },
    },
    sculptVolume(grid) {
      // Carved bentwood cradle runners, under-bed linen drawers & silverleaf pulls (y = 0..8)
      grid.fillMirroredX(3, 0, 3, 5, 3, 44, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 3, 3, 30, 8, 44, 0x735438, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 5, 13, 2, 7, 21, 0x855e3c, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 5, 26, 2, 7, 34, 0x855e3c, CHANNEL_PRIMARY);
      grid.fillMirroredX(1, 6, 17, 1, 6, 17, 0xe2e8f0, CHANNEL_ACCENT);
      grid.fillMirroredX(1, 6, 30, 1, 6, 30, 0xe2e8f0, CHANNEL_ACCENT);

      // Quilted moss-velvet mattress, arched scroll head/footboards & moon-silk bolster pillows
      grid.fillSteppedBox(5, 9, 6, 28, 12, 41, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 12, 16, 26, 13, 31, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 9, 3, 28, 17, 5, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(9, 17, 3, 24, 20, 5, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 9, 42, 28, 17, 44, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(9, 17, 42, 24, 20, 44, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 13, 7, 25, 15, 11, 0xf1f5f9, CHANNEL_ACCENT);
      grid.fillSteppedBox(8, 13, 36, 25, 15, 40, 0xf1f5f9, CHANNEL_ACCENT);

      // Four vine-spiraled corner canopy posts & tiered leafy tester crown (y = 9..47)
      grid.fillMirroredX(3, 9, 3, 5, 41, 5, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 9, 42, 5, 41, 44, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 42, 2, 31, 43, 45, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 44, 6, 27, 45, 41, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(11, 46, 12, 22, 47, 35, 0x52b788, CHANNEL_PRIMARY);
      grid.fillSteppedBox(16, 39, 23, 17, 41, 24, 0xe9d5ff, CHANNEL_ACCENT);

      // 1-voxel thin sheer lilac-silver canopy curtains via sculptThinMembrane (unified hue for crisp greedy quads)
      for (const sideX of [3, 30]) {
        grid.sculptThinMembrane(
          { x: sideX, y: 41, z: 5 },
          { x: sideX, y: 41, z: 15 },
          { x: sideX, y: 17, z: 6 },
          { color: 0xe9d5ff, edgeColor: 0xe9d5ff, channel: CHANNEL_ACCENT, steps: 11 }
        );
        grid.sculptThinMembrane(
          { x: sideX, y: 41, z: 42 },
          { x: sideX, y: 41, z: 32 },
          { x: sideX, y: 17, z: 41 },
          { color: 0xe9d5ff, edgeColor: 0xe9d5ff, channel: CHANNEL_ACCENT, steps: 11 }
        );
      }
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
    gridDims: [28, 34, 16],
    emissiveHex: 0xd8e2dc,
    bounds: makeBounds([28, 34, 16], 0.026, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_tunic_box', 'c4_eb_garment_starweave_ranger_tunic', 0, -0.364, 0, -0.208, 0.364, 0.884, 0.208, true, 'garment_bounds'),
    ],
    budget: makeBudget({
      category: 'garment',
      maxPrimitives: 84,
      declaredPrimitives: 72,
      maxVertices: 4200,
      declaredVertices: 2800,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_ranger_cloth_shared', 'voxel_eb_starlight_brocade_shared'],
      voxelSizeMeters: 0.026,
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
      // 1-voxel thin split leaf-skirted tunic tails grounded at y = 0..9 via sculptThinMembrane
      grid.sculptThinMembrane(
        { x: 7, y: 9, z: 4 },
        { x: 11, y: 9, z: 11 },
        { x: 6, y: 0, z: 8 },
        { color: 0x2d6a4f, edgeColor: 0x2d6a4f, channel: CHANNEL_PRIMARY, steps: 10 }
      );
      grid.sculptThinMembrane(
        { x: 20, y: 9, z: 4 },
        { x: 16, y: 9, z: 11 },
        { x: 21, y: 0, z: 8 },
        { color: 0x2d6a4f, edgeColor: 0x2d6a4f, channel: CHANNEL_PRIMARY, steps: 10 }
      );
      grid.fillMirroredX(7, 0, 5, 11, 8, 10, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.clearBox(8, 0, 6, 19, 7, 9);

      // Hollow fitted archer torso shell, cinched leather waist belt & heartwood-scale chest plackart (y = 8..28)
      grid.fillSteppedBox(7, 8, 4, 20, 28, 11, 0x1b4332, CHANNEL_PRIMARY);
      grid.clearBox(9, 8, 6, 18, 26, 9);
      grid.fillSteppedBox(6, 9, 3, 21, 11, 12, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(12, 9, 12, 15, 11, 13, 0xe2e8f0, CHANNEL_ACCENT);
      grid.fillSteppedBox(9, 13, 11, 18, 25, 12, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(9, 16, 12, 18, 18, 12, 0xe2e8f0, CHANNEL_ACCENT);

      // Layered leaf-pauldrons, articulated bracer sleeves & high notched archer collar
      grid.fillMirroredX(2, 12, 5, 6, 27, 10, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.clearBox(3, 12, 6, 5, 25, 9);
      grid.clearBox(22, 12, 6, 24, 25, 9);
      grid.fillMirroredX(1, 24, 4, 6, 29, 11, 0x40916c, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 12, 5, 5, 16, 10, 0xd8e2dc, CHANNEL_ACCENT);
      grid.fillSteppedBox(9, 28, 4, 18, 32, 10, 0x52b788, CHANNEL_PRIMARY);
      grid.clearBox(11, 28, 6, 16, 33, 10);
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
    gridDims: [24, 26, 20],
    emissiveHex: 0x95d5b2,
    bounds: makeBounds([24, 26, 20], 0.018, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_boots_box', 'c4_eb_garment_mossstep_soft_calf_boots', 0, -0.216, 0, -0.18, 0.216, 0.468, 0.18, true, 'footwear_bounds'),
    ],
    budget: makeBudget({
      category: 'garment',
      maxPrimitives: 84,
      declaredPrimitives: 68,
      maxVertices: 4200,
      declaredVertices: 2800,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_ranger_cloth_shared', 'voxel_eb_starlight_brocade_shared'],
      voxelSizeMeters: 0.018,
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
      grid.fillMirroredX(3, 0, 3, 9, 1, 7, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 0, 9, 9, 1, 16, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 1, 3, 8, 2, 17, 0x40916c, CHANNEL_PRIMARY);

      grid.fillMirroredX(3, 2, 4, 9, 6, 15, 0x735438, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 2, 15, 8, 5, 17, 0x855e3c, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 6, 4, 9, 22, 10, 0x5c422c, CHANNEL_PRIMARY);
      grid.clearBox(5, 8, 6, 7, 25, 8);
      grid.clearBox(16, 8, 6, 18, 25, 8);

      grid.fillMirroredX(2, 20, 3, 10, 24, 11, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 23, 10, 8, 25, 12, 0x52b788, CHANNEL_PRIMARY);
      grid.clearBox(5, 20, 5, 7, 25, 9);
      grid.clearBox(16, 20, 5, 18, 25, 9);
      for (const cy of [9, 13, 17]) {
        grid.fillMirroredX(3, cy, 10, 9, cy, 11, 0xe2e8f0, CHANNEL_ACCENT);
      }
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
    gridDims: [10, 56, 18],
    emissiveHex: 0xbae6fd,
    bounds: makeBounds([10, 56, 18], 0.024, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_longbow_box', 'c4_eb_wep_yew_heart_recurve_longbow', 0, -0.11, 0, -0.22, 0.11, 1.364, 0.22, true, 'weapon_clearance'),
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
        makeAabbCollider('col_c4_eb_longbow_attach', 'c4_eb_wep_yew_heart_recurve_longbow', 0, -0.11, 0, -0.22, 0.11, 1.364, 0.22, true, 'weapon_clearance'),
      ]),
      exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R', 'BACK_CENTER']),
    }),
    budget: makeBudget({
      category: 'weapon_tool',
      maxPrimitives: 64,
      declaredPrimitives: 54,
      maxVertices: 3000,
      declaredVertices: 2900,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_wood_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.024,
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
      // Double-recurve millennial yew limbs sculpted with unified heartwood tone so greedy quads merge cleanly
      grid.sculptTaperedSpine(
        [
          { x: 5, y: 1, z: 4, rx: 0.85, ry: 1.0, rz: 0.85 },
          { x: 5, y: 7, z: 3, rx: 1.0, ry: 1.2, rz: 1.0 },
          { x: 5, y: 16, z: 9, rx: 1.15, ry: 1.3, rz: 1.25 },
          { x: 5, y: 28, z: 12, rx: 1.3, ry: 1.5, rz: 1.4 },
          { x: 5, y: 40, z: 9, rx: 1.15, ry: 1.3, rz: 1.25 },
          { x: 5, y: 49, z: 3, rx: 1.0, ry: 1.2, rz: 1.0 },
          { x: 5, y: 54, z: 4, rx: 0.85, ry: 1.0, rz: 0.85 },
        ],
        { color: 0x735438, channel: CHANNEL_PRIMARY, stepsPerSeg: 5 }
      );
      // Grounded silver recurve horn tips & emerald leather riser grip
      grid.fillSteppedBox(4, 0, 3, 6, 2, 5, 0xe2e8f0, CHANNEL_ACCENT);
      grid.fillSteppedBox(4, 53, 3, 6, 55, 5, 0xe2e8f0, CHANNEL_ACCENT);
      grid.fillSteppedBox(4, 25, 11, 6, 31, 13, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 27, 13, 6, 29, 14, 0x7dd3fc, CHANNEL_ACCENT);

      // Taut starlight bowstring & nocked silverleaf arrow
      grid.fillSteppedBox(5, 2, 3, 5, 53, 3, 0xbae6fd, CHANNEL_ACCENT);
      grid.fillSteppedBox(4, 28, 3, 4, 28, 16, 0xd8e2dc, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 28, 15, 5, 28, 17, 0x7dd3fc, CHANNEL_ACCENT);
      grid.fillSteppedBox(4, 27, 3, 4, 29, 5, 0x52b788, CHANNEL_ACCENT);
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
    gridDims: [22, 28, 10],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([22, 28, 10], 0.018, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_lyre_box', 'c4_eb_inst_moonwillow_curved_lyre_harp', 0, -0.198, 0, -0.09, 0.198, 0.504, 0.09, true, 'instrument_clearance'),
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
        makeAabbCollider('col_c4_eb_lyre_attach', 'c4_eb_inst_moonwillow_curved_lyre_harp', 0, -0.198, 0, -0.09, 0.198, 0.504, 0.09, true, 'instrument_clearance'),
      ]),
      exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R', 'BACK_RIGHT']),
    }),
    budget: makeBudget({
      category: 'weapon_tool',
      maxPrimitives: 64,
      declaredPrimitives: 52,
      maxVertices: 3000,
      declaredVertices: 2600,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_sanctum_wood_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.018,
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
      // Rounded hollow moonwillow resonance soundbox grounded at y = 0..9
      grid.fillMirroredX(6, 0, 3, 8, 1, 6, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillEllipsoid(10.5, 4.8, 4.5, 6.2, 4.2, 2.6, 0x735438, CHANNEL_PRIMARY);
      grid.clearBox(8, 3, 4, 13, 6, 7);
      grid.fillSteppedBox(8, 2, 7, 13, 2, 7, 0x2d6a4f, CHANNEL_PRIMARY);

      // Swept ivory-antler lyre arms with unified ivory hue + brow tines
      for (const side of [-1, 1]) {
        const cx = 10.5;
        grid.sculptTaperedSpine(
          [
            { x: cx + side * 4.8, y: 7, z: 4.5, rx: 1.3, ry: 1.3, rz: 1.2 },
            { x: cx + side * 7.2, y: 14, z: 4.5, rx: 1.2, ry: 1.2, rz: 1.1 },
            { x: cx + side * 6.4, y: 22, z: 4.5, rx: 1.1, ry: 1.1, rz: 1.0 },
            { x: cx + side * 8.2, y: 26, z: 4.5, rx: 0.8, ry: 0.9, rz: 0.8 },
          ],
          { color: 0xf1f5f9, channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
        );
        grid.fillSteppedBox(
          side < 0 ? 1 : 19,
          17,
          4,
          side < 0 ? 2 : 20,
          19,
          5,
          0xf8fafc,
          CHANNEL_PRIMARY
        );
      }

      // Carved heartwood crossbar yoke, tuning pegs & glowing starlight strings
      grid.fillSteppedBox(4, 22, 3, 17, 24, 6, 0x5c422c, CHANNEL_PRIMARY);
      for (const sx of [6, 8, 10, 11, 13, 15]) {
        grid.setVoxel(sx, 25, 4, 0xe2e8f0, CHANNEL_ACCENT);
        grid.fillSteppedBox(sx, 8, 4, sx, 22, 4, 0xe9d5ff, CHANNEL_ACCENT);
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
    gridDims: [18, 18, 15],
    bounds: makeBounds([18, 18, 15], 0.016, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_ewerset', 'c4_eb_dish_elderflower_nectar_crystal_ewerset', 0, -0.144, 0, -0.12, 0.144, 0.288, 0.12, false, 'tableware_dish'),
    ],
    budget: makeBudget({
      category: 'dish_tableware',
      maxPrimitives: 48,
      declaredPrimitives: 40,
      maxVertices: 2400,
      declaredVertices: 2200,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_eb_sanctum_tableware_shared'],
      voxelSizeMeters: 0.016,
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
      // Carved emerald-jade leaf tray grounded at y = 0..2
      grid.fillEllipsoid(9, 0.7, 7.5, 7.5, 0.9, 5.8, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillEllipsoid(9, 1.4, 7.5, 6.2, 0.6, 4.6, 0x52b788, CHANNEL_PRIMARY);

      // Bulbous fluorite ewer body, golden elderflower nectar window, slender blossom neck & vine handle
      grid.sculptTaperedSpine(
        [
          { x: 6.5, y: 2, z: 7.5, rx: 2.5, ry: 1.0, rz: 2.5 },
          { x: 6.5, y: 5, z: 7.5, rx: 3.4, ry: 2.4, rz: 3.4 },
          { x: 6.5, y: 9.5, z: 7.5, rx: 1.6, ry: 1.8, rz: 1.6 },
          { x: 6.5, y: 14, z: 7.5, rx: 1.3, ry: 1.5, rz: 1.3 },
          { x: 7.5, y: 16.5, z: 7.5, rx: 2.0, ry: 1.0, rz: 1.8 },
        ],
        { color: 0xf1f5f9, channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
      );
      grid.fillSteppedBox(5, 4, 10, 8, 7, 10, 0xfde047, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 5, 7, 3, 13, 8, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 12, 7, 5, 13, 8, 0x40916c, CHANNEL_PRIMARY);

      // Twin celadon blossom tasting cups brimming with golden nectar + elderflower sprig
      for (const cz of [4.5, 10.5]) {
        grid.fillEllipsoid(13, 3.2, cz, 1.8, 1.8, 1.8, 0xa7f3d0, CHANNEL_PRIMARY);
        grid.setVoxel(13, 4, Math.round(cz), 0xfef08a, CHANNEL_PRIMARY);
      }
      grid.fillSteppedBox(9, 2, 11, 11, 2, 12, 0xe9d5ff, CHANNEL_PRIMARY);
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
    gridDims: [26, 12, 18],
    bounds: makeBounds([26, 12, 18], 0.014, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_leaf_rolls', 'c4_eb_dish_wild_fern_truffle_leaf_rolls', 0, -0.182, 0, -0.126, 0.182, 0.168, 0.126, false, 'tableware_dish'),
    ],
    budget: makeBudget({
      category: 'dish_tableware',
      maxPrimitives: 48,
      declaredPrimitives: 40,
      maxVertices: 2400,
      declaredVertices: 2200,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_eb_sanctum_tableware_shared'],
      voxelSizeMeters: 0.014,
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
      grid.fillMirroredX(4, 0, 4, 6, 1, 13, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 1, 2, 23, 3, 15, 0x74c69d, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 3, 4, 21, 3, 13, 0xd8f3dc, CHANNEL_PRIMARY);

      for (const rx of [5, 9, 13, 17]) {
        grid.fillEllipsoid(rx + 1.2, 5.2, 8.5, 1.7, 2.0, 4.2, 0x2d6a4f, CHANNEL_PRIMARY);
        grid.fillSteppedBox(rx, 5, 8, rx + 2, 7, 9, 0xfbbf24, CHANNEL_PRIMARY);
        grid.fillSteppedBox(rx, 7, 6, rx + 2, 8, 7, 0x292524, CHANNEL_PRIMARY);
        grid.fillSteppedBox(rx + 1, 7, 10, rx + 2, 8, 11, 0xfef3c7, CHANNEL_PRIMARY);
      }
      grid.fillSteppedBox(21, 4, 6, 22, 6, 11, 0x52b788, CHANNEL_PRIMARY);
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
    gridDims: [18, 28, 28],
    emissiveHex: 0xfafaf9,
    bounds: makeBounds([18, 28, 28], 0.021, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_fawn_body', 'c4_eb_pet_emerald_glade_fawn', 0, -0.189, 0, -0.294, 0.189, 0.588, 0.294, false, 'pet_hitbox'),
    ],
    creatureMeta: Object.freeze({
      rigCategory: 'quadruped',
      sizeTier: 'small_fauna',
      voxelSizeMeters: 0.021,
      sockets: Object.freeze([
        makeSocketTransform('head', 'head', 0, 0.48, 0.2, true),
        makeSocketTransform('neck', 'neck', 0, 0.36, 0.14, true),
      ]),
      colliders: Object.freeze([
        makeAabbCollider('col_c4_eb_fawn_meta', 'c4_eb_pet_emerald_glade_fawn', 0, -0.189, 0, -0.294, 0.189, 0.588, 0.294, false, 'pet_hitbox'),
      ]),
      plainNamingVerified: true,
      animateStates: Object.freeze(['idle', 'loyal_trot', 'curious_tilt', 'nibble_clover', 'nap']),
    }),
    budget: makeBudget({
      category: 'pet',
      maxPrimitives: 110,
      declaredPrimitives: 96,
      maxVertices: 5400,
      declaredVertices: 4600,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_fawn_coat_shared', 'voxel_eb_fawn_detail_shared'],
      voxelSizeMeters: 0.021,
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
      voxelSize: 0.021,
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
      // Four articulated slender fawn legs with cloven hooves grounded at y = 0 (unified coat color so AO shades naturally)
      for (const lx of [5.5, 11.5]) {
        grid.fillSteppedBox(Math.floor(lx), 0, 6, Math.ceil(lx), 1, 8, 0x292524, CHANNEL_ACCENT);
        grid.fillSteppedBox(Math.floor(lx), 0, 17, Math.ceil(lx), 1, 19, 0x292524, CHANNEL_ACCENT);
        grid.sculptTaperedSpine(
          [
            { x: lx, y: 1, z: 7, rx: 0.9, ry: 1.1, rz: 1.0 },
            { x: lx, y: 6, z: 6, rx: 1.0, ry: 1.2, rz: 1.1 },
            { x: lx, y: 11.5, z: 8, rx: 1.5, ry: 1.7, rz: 1.8 },
          ],
          { color: 0xc4733b, channel: CHANNEL_PRIMARY, stepsPerSeg: 6 }
        );
        grid.sculptTaperedSpine(
          [
            { x: lx, y: 1, z: 18, rx: 0.85, ry: 1.1, rz: 0.9 },
            { x: lx, y: 6.5, z: 17.5, rx: 0.95, ry: 1.2, rz: 1.0 },
            { x: lx, y: 11.5, z: 17, rx: 1.4, ry: 1.6, rz: 1.5 },
          ],
          { color: 0xc4733b, channel: CHANNEL_PRIMARY, stepsPerSeg: 6 }
        );
      }

      // Supple fawn ribcage, haunches, graceful neck & head
      grid.sculptTaperedSpine(
        [
          { x: 8.5, y: 13, z: 6.5, rx: 3.0, ry: 2.8, rz: 2.6 },
          { x: 8.5, y: 12.8, z: 12.5, rx: 3.4, ry: 3.1, rz: 3.6 },
          { x: 8.5, y: 13.5, z: 17.5, rx: 3.1, ry: 3.0, rz: 3.0 },
          { x: 8.5, y: 18, z: 20, rx: 1.9, ry: 2.1, rz: 2.0 },
          { x: 8.5, y: 22, z: 22, rx: 2.3, ry: 2.2, rz: 2.6 },
          { x: 8.5, y: 21, z: 25, rx: 1.4, ry: 1.3, rz: 1.7 },
        ],
        { color: 0xc4733b, channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
      );
      // Cream underbelly, chest blaze & fluffy white tail tuft (-Z)
      grid.fillEllipsoid(8.5, 10.8, 12.5, 2.3, 1.2, 4.8, 0xf5ebe0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 14, 20, 10, 19, 21, 0xf5ebe0, CHANNEL_PRIMARY);
      grid.fillEllipsoid(8.5, 15, 4.5, 1.3, 1.8, 1.5, 0xfafaf9, CHANNEL_ACCENT);

      // White sika spots across flanks + emerald woven collar with golden bell
      for (const [sy, sz] of [[14, 9], [15, 12], [14, 15], [12, 11], [12, 14]]) {
        grid.fillMirroredX(5, sy, sz, 5, sy, sz, 0xfafaf9, CHANNEL_ACCENT);
      }
      grid.fillSteppedBox(6, 16, 18, 11, 17, 21, 0x2a9d8f, CHANNEL_ACCENT);
      grid.setVoxel(8, 15, 22, 0xfde047, CHANNEL_ACCENT);
      grid.setVoxel(9, 15, 22, 0xfde047, CHANNEL_ACCENT);

      // Wide leaf-shaped fawn ears (`sculptThinMembrane`), expressive dark eyes & wet nose
      grid.sculptThinMembrane(
        { x: 7, y: 23, z: 21 },
        { x: 3, y: 26, z: 19 },
        { x: 5, y: 24, z: 22 },
        { color: 0xb4693a, edgeColor: 0xb4693a, channel: CHANNEL_PRIMARY, steps: 12 }
      );
      grid.sculptThinMembrane(
        { x: 10, y: 23, z: 21 },
        { x: 14, y: 26, z: 19 },
        { x: 12, y: 24, z: 22 },
        { color: 0xb4693a, edgeColor: 0xb4693a, channel: CHANNEL_PRIMARY, steps: 12 }
      );
      grid.setVoxel(6, 22, 23, 0x18181b, CHANNEL_ACCENT);
      grid.setVoxel(11, 22, 23, 0x18181b, CHANNEL_ACCENT);
      grid.fillSteppedBox(8, 21, 26, 9, 22, 26, 0x18181b, CHANNEL_ACCENT);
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
    gridDims: [20, 22, 20],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([20, 22, 20], 0.032, 0),
    colliders: [
      makeAabbCollider('col_c4_eb_weather_volume', 'c4_eb_weather_moonblossom_pollen_drift', 0, -0.32, 0, -0.32, 0.32, 0.704, 0.32, true, 'weather_curtain_preview'),
    ],
    budget: makeBudget({
      category: 'weather_curtain',
      maxPrimitives: 32,
      declaredPrimitives: 24,
      maxVertices: 1600,
      declaredVertices: 1500,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_moonpetal_litter_shared', 'voxel_eb_starlight_glow_shared'],
      voxelSizeMeters: 0.032,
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
      // Stepped moss-stone glade bed & fallen moonblossom petal carpet grounded at y = 0..1
      grid.fillSteppedBox(3, 0, 3, 15, 0, 15, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 1, 6, 12, 1, 13, 0xd8b4fe, CHANNEL_PRIMARY);
      grid.fillSteppedBox(11, 1, 4, 14, 1, 8, 0xe9d5ff, CHANNEL_ACCENT);

      // Gnarled moonblossom branch arch & blossom cluster (unified bark color for <= 1,350v total!)
      grid.fillSteppedBox(4, 1, 5, 6, 8, 7, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 8, 6, 8, 15, 8, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 15, 7, 13, 18, 9, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(10, 18, 6, 16, 20, 11, 0xc084fc, CHANNEL_PRIMARY);
      grid.fillSteppedBox(11, 20, 7, 15, 21, 10, 0xe9d5ff, CHANNEL_ACCENT);

      // Slanted wind-drifting moonblossom petals & golden pollen motes
      const petals = [
        [8, 5, 10, 9, 5, 11, 0xe9d5ff, CHANNEL_ACCENT],
        [12, 7, 13, 13, 7, 14, 0xc084fc, CHANNEL_PRIMARY],
        [15, 9, 9, 16, 9, 10, 0xa7f3d0, CHANNEL_ACCENT],
        [10, 11, 12, 11, 11, 13, 0xfef08a, CHANNEL_ACCENT],
        [14, 13, 15, 15, 13, 16, 0xe9d5ff, CHANNEL_ACCENT],
        [17, 16, 12, 18, 16, 13, 0xfef08a, CHANNEL_ACCENT],
      ];
      for (let i = 0; i < petals.length; i += 1) {
        const [x0, y0, z0, x1, y1, z1, hex, ch] = petals[i];
        grid.fillSteppedBox(x0, y0, z0, x1, y1, z1, hex, ch);
      }
    },
  },
]);
