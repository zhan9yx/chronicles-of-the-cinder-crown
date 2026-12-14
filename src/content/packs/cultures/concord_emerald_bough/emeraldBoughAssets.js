/**
 * @file src/content/packs/cultures/concord_emerald_bough/emeraldBoughAssets.js
 * Complete 12-piece cultural micro-voxel asset specifications for Concord of the Emerald Bough
 * (`concord_emerald_bough` — 翠环精灵林间古盟, Track C C3-03).
 *
 * Aesthetic leitmotif:
 * - Living heartwood vine blossom arches (`0x5c422c`, `0x2d6a4f`, `0x52b788`)
 * - Moon-white fluorite ashlar masonry (`0xf1f5f9`, `0xe2e8f0`, `0xcbd5e1`)
 * - Mossy verdigris scale-tile double-curved eaves (`0x2a9d8f`, `0x1f7a6e`, `0x64dfdf`)
 * - Moonlight orchid & silver-thread brocade (`0xc084fc`, `0xe9d5ff`, `0xd8e2dc`)
 */

import {
  CHANNEL_ACCENT,
  CHANNEL_PRIMARY,
} from './emeraldBoughVoxelMesher.js';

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
    approachRadius: 0.85,
    facingTolerance: 0.52,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export const EMERALD_BOUGH_ASSET_SPECS = Object.freeze([
  // =========================================================================
  // 1. ARCHITECTURAL BUILDINGS (2x ArchitecturalMassingAndDecayBase, bounds.min.y = -2.4)
  // =========================================================================
  {
    id: 'c3_eb_bld_heartwood_moonwell_pavilion',
    name: '活木曲檐月泉织锦阁',
    nameEn: 'Heartwood Curved-Eave Moonwell Brocade Pavilion',
    lore: '翠环古盟织月匠师依千年活木根脉筑起的双层曲檐楼阁，底层月白莹石台基深扎地脉，阁内引清冽月泉浸润银丝织锦，东北隅耸立八角尖顶观星花塔。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: ['cultures', 'concord_emerald_bough', 'building', 'turret_gable', 'moonwell_pavilion'],
    originY: -2.4,
    allowSubmergedBelowZero: true,
    verify6Bfs: true,
    gridDims: [40, 44, 34],
    emissiveHex: 0x7dd3fc,
    bounds: makeBounds([40, 44, 34], 0.24, -2.4),
    colliders: [
      makeAabbCollider('col_c3_eb_pavilion_plinth', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, -4.8, -2.4, -4.08, 4.8, 0.0, 4.08, false, 'foundation_plinth'),
      makeAabbCollider('col_c3_eb_pavilion_west_wall', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, -4.32, 0.0, -3.6, -0.75, 5.76, 3.6, false, 'pavilion_west_structure'),
      makeAabbCollider('col_c3_eb_pavilion_east_turret', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, 0.75, 0.0, -3.6, 4.32, 7.68, 3.6, false, 'pavilion_turret_structure'),
      makeAabbCollider('col_c3_eb_pavilion_moonwell', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, -0.96, 0.0, -1.2, 0.96, 1.44, 0.96, true, 'moonwell_loom_font'),
    ],
    budget: makeBudget({
      category: 'building',
      maxPrimitives: 320,
      declaredPrimitives: 148,
      maxVertices: 24000,
      declaredVertices: 11200,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_arch_stone_timber_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.24,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_bld_heartwood_moonwell_pavilion',
      'voxel_eb_arch_stone_timber_shared',
      'voxel_eb_moonlight_accent_shared',
      38,
      26
    ),
    buildingMeta: Object.freeze({
      buildingRole: 'moonwell_brocade_pavilion',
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
          ownerId: 301,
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
          ownerId: 301,
          bottomY: 2.88,
          topY: 3.12,
          normalX: 0,
          normalY: 1,
          normalZ: 0,
          flags: 17,
          revision: 1,
        }),
      ]),
      colliders: [
        makeAabbCollider('col_c3_eb_pavilion_plinth_meta', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, -4.8, -2.4, -4.08, 4.8, 0.0, 4.08, false, 'foundation_plinth'),
      ],
      portals: Object.freeze([
        Object.freeze({
          id: 'portal_c3_eb_pavilion_main_arch',
          fromRoom: 0,
          toRoom: 1,
          center: Object.freeze({ x: 0, y: 1.2, z: 3.12 }),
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
      massingTopology: 'turret_gable',
      stories: 2,
      primaryWidthM: 8.6,
      primaryDepthM: 7.0,
      primaryWallHeightM: 5.8,
      foundationSkirtDepthM: 2.4,
      defaultConditionGrade: 'prosperous_dressed_stone',
    },
    sculptVolume(grid) {
      // iy = 0..9 maps to y = -2.40m .. 0.00m anti-floating moonstone & heartwood root plinth
      grid.fillSteppedBox(3, 0, 3, 36, 9, 30, 0xcbd5e1, CHANNEL_PRIMARY);
      // Corner turret deep plinth down to iy = 0
      grid.fillSteppedBox(26, 0, 2, 37, 9, 13, 0xb6c4d4, CHANNEL_PRIMARY);
      // Ground floor moon-white fluorite pavement at iy = 9..10
      grid.fillSteppedBox(4, 9, 4, 35, 10, 29, 0xf1f5f9, CHANNEL_PRIMARY);

      // First-story moon-white walls (iy = 10..22)
      grid.fillSteppedBox(5, 10, 5, 33, 22, 6, 0xe2e8f0, CHANNEL_PRIMARY); // North back wall
      grid.fillSteppedBox(5, 10, 27, 16, 22, 28, 0xe2e8f0, CHANNEL_PRIMARY); // South front left wall
      grid.fillSteppedBox(23, 10, 27, 33, 22, 28, 0xe2e8f0, CHANNEL_PRIMARY); // South front right wall (6-voxel = 1.44m clear doorway at ix=17..22)
      grid.fillSteppedBox(16, 20, 27, 23, 22, 28, 0xe2e8f0, CHANNEL_PRIMARY); // Doorway arch lintel
      grid.fillSteppedBox(5, 10, 6, 6, 22, 27, 0xe2e8f0, CHANNEL_PRIMARY); // West wall
      grid.fillSteppedBox(32, 10, 12, 33, 22, 27, 0xe2e8f0, CHANNEL_PRIMARY); // East wall

      // Living heartwood corner pillars & flowering vine arch around +Z doorway
      grid.fillSteppedBox(4, 10, 4, 6, 31, 6, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 10, 27, 6, 31, 29, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(32, 10, 27, 34, 31, 29, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(16, 10, 29, 16, 21, 29, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(23, 10, 29, 23, 21, 29, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(16, 21, 29, 23, 22, 29, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(18, 22, 29, 21, 22, 29, 0xc084fc, CHANNEL_ACCENT);

      // Glowing interior moonwell basin & silver-brocade loom frame
      grid.fillSteppedBox(16, 10, 14, 22, 12, 20, 0xcbd5e1, CHANNEL_PRIMARY);
      grid.fillSteppedBox(17, 11, 15, 21, 12, 19, 0x7dd3fc, CHANNEL_ACCENT);

      // Second-story gallery slab (iy = 22..23) & upper walls (iy = 23..31)
      grid.fillSteppedBox(4, 22, 4, 34, 23, 29, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 23, 6, 32, 30, 7, 0xf1f5f9, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 23, 26, 32, 30, 27, 0xf1f5f9, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 23, 7, 7, 30, 26, 0xf1f5f9, CHANNEL_PRIMARY);
      // Glowing moonlight stained-lattice windows
      grid.fillSteppedBox(12, 25, 27, 15, 28, 27, 0xbae6fd, CHANNEL_ACCENT);
      grid.fillSteppedBox(23, 25, 27, 26, 28, 27, 0xbae6fd, CHANNEL_ACCENT);

      // Main hall verdigris scale-tile double-curved roof (iy = 30..38)
      grid.sculptElvenDoubleCurveRoof(2, 35, 3, 30, 30, 'x', 0x2a9d8f, 0x52b788);

      // Northeast corner octagonal-stepped elven turret tower rising to iy = 43
      grid.fillSteppedBox(27, 10, 3, 36, 36, 12, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(27, 31, 2, 36, 34, 2, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(30, 32, 12, 33, 34, 12, 0x7dd3fc, CHANNEL_ACCENT);
      grid.sculptElvenDoubleCurveRoof(25, 38, 1, 14, 36, 'pyramid', 0x1f7a6e, 0x64dfdf);
    },
  },

  {
    id: 'c3_eb_bld_canopy_herb_tea_house',
    name: '苍林藤拱星露茶叙轩',
    nameEn: 'Canopy Vine-Arch Starlight Herb Tea House',
    lore: '掩映于翠环林冠步道交汇处的曲翼茶叙轩，L形游廊以活木藤蔓花拱围合露天茶席，青苔铜绿鳞瓦飞檐下常年飘散着月光幽兰与凝露香草茶的清香。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: ['cultures', 'concord_emerald_bough', 'building', 'L_wing', 'tea_house'],
    originY: -2.4,
    allowSubmergedBelowZero: true,
    verify6Bfs: true,
    gridDims: [38, 40, 36],
    emissiveHex: 0xa7f3d0,
    bounds: makeBounds([38, 40, 36], 0.24, -2.4),
    colliders: [
      makeAabbCollider('col_c3_eb_teahouse_plinth', 'c3_eb_bld_canopy_herb_tea_house', 0, -4.56, -2.4, -4.32, 4.56, 0.0, 4.32, false, 'foundation_plinth'),
      makeAabbCollider('col_c3_eb_teahouse_nave', 'c3_eb_bld_canopy_herb_tea_house', 0, -4.08, 0.0, -3.84, 4.08, 5.52, 0.72, false, 'main_tea_nave'),
      makeAabbCollider('col_c3_eb_teahouse_wing', 'c3_eb_bld_canopy_herb_tea_house', 0, 0.72, 0.0, 0.72, 4.08, 5.04, 3.84, false, 'ell_tea_wing'),
      makeAabbCollider('col_c3_eb_teahouse_veranda', 'c3_eb_bld_canopy_herb_tea_house', 0, -3.84, 0.0, 0.72, 0.48, 2.88, 3.6, true, 'vine_veranda_seating'),
    ],
    budget: makeBudget({
      category: 'building',
      maxPrimitives: 320,
      declaredPrimitives: 142,
      maxVertices: 24000,
      declaredVertices: 10800,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_arch_stone_timber_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.24,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_bld_canopy_herb_tea_house',
      'voxel_eb_arch_stone_timber_shared',
      'voxel_eb_moonlight_accent_shared',
      35,
      27
    ),
    buildingMeta: Object.freeze({
      buildingRole: 'canopy_herb_tea_house',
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
          ownerId: 302,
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
          ownerId: 302,
          bottomY: 2.64,
          topY: 2.88,
          normalX: 0,
          normalY: 1,
          normalZ: 0,
          flags: 17,
          revision: 1,
        }),
      ]),
      colliders: [
        makeAabbCollider('col_c3_eb_teahouse_plinth_meta', 'c3_eb_bld_canopy_herb_tea_house', 0, -4.56, -2.4, -4.32, 4.56, 0.0, 4.32, false, 'foundation_plinth'),
      ],
      portals: Object.freeze([
        Object.freeze({
          id: 'portal_c3_eb_teahouse_veranda_door',
          fromRoom: 0,
          toRoom: 1,
          center: Object.freeze({ x: -1.44, y: 1.2, z: 0.96 }),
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
      massingTopology: 'L_wing',
      stories: 2,
      primaryWidthM: 8.2,
      primaryDepthM: 6.8,
      primaryWallHeightM: 5.4,
      foundationSkirtDepthM: 2.4,
      defaultConditionGrade: 'prosperous_dressed_stone',
    },
    sculptVolume(grid) {
      // L-shaped grounded foundation skirt iy = 0..9 (-2.40m .. 0.00m) + terrace deck
      grid.fillSteppedBox(3, 0, 3, 34, 9, 20, 0xcbd5e1, CHANNEL_PRIMARY); // Rear main nave foundation
      grid.fillSteppedBox(20, 0, 18, 34, 9, 32, 0xcbd5e1, CHANNEL_PRIMARY); // East forward L-wing foundation
      grid.fillSteppedBox(3, 0, 20, 20, 9, 31, 0x94a3b8, CHANNEL_PRIMARY); // West vine veranda terrace plinth
      grid.fillSteppedBox(4, 9, 4, 33, 10, 31, 0xf1f5f9, CHANNEL_PRIMARY);

      // Rear main hall 2-story moonstone & heartwood walls (iy = 10..28) with 6-voxel (1.44m) clear doorway at ix=10..15, iz=19..20
      grid.fillSteppedBox(4, 10, 4, 33, 28, 5, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 10, 5, 5, 28, 19, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(32, 10, 5, 33, 28, 31, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 10, 19, 9, 28, 20, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(16, 10, 19, 21, 28, 20, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(9, 20, 19, 16, 28, 20, 0xe2e8f0, CHANNEL_PRIMARY); // Doorway lintel above 2.4m opening

      // East forward L-wing walls (iy = 10..26)
      grid.fillSteppedBox(21, 10, 20, 22, 26, 31, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(21, 10, 30, 33, 26, 31, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(25, 14, 31, 29, 19, 31, 0xa7f3d0, CHANNEL_ACCENT);
      grid.fillSteppedBox(4, 21, 4, 33, 22, 20, 0x735438, CHANNEL_PRIMARY);
      grid.fillSteppedBox(21, 20, 20, 33, 21, 31, 0x735438, CHANNEL_PRIMARY);

      // West open tea veranda living heartwood vine arches & orchid blossoms
      grid.fillSteppedBox(4, 10, 29, 5, 20, 30, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(12, 10, 29, 13, 20, 30, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 19, 20, 21, 20, 30, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 20, 30, 10, 20, 30, 0xe9d5ff, CHANNEL_ACCENT);
      grid.fillSteppedBox(15, 20, 30, 18, 20, 30, 0xc084fc, CHANNEL_ACCENT);

      // Intersecting L-wing verdigris scale-tile double-curved roofs
      grid.sculptElvenDoubleCurveRoof(2, 35, 2, 22, 28, 'x', 0x2a9d8f, 0x52b788);
      grid.sculptElvenDoubleCurveRoof(19, 35, 18, 33, 26, 'z', 0x1f7a6e, 0x64dfdf);
    },
  },

  // =========================================================================
  // 2. INTERIOR FURNISHINGS (2x PlaceableInteriorFurnishingBase, bounds.min.y = 0)
  // =========================================================================
  {
    id: 'c3_eb_furn_vine_inlaid_silk_display_rack',
    name: '藤蔓银丝曲木锦缎展示架',
    nameEn: 'Vine-Inlaid Bentwood Silver Brocade Display Rack',
    lore: '以柔韧活木弯折出藤蔓花叶弧线的双格锦缎陈列架，横杆镶嵌秘银叶饰，用于垂挂翠环银丝礼袍与月染薄纱。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['cultures', 'concord_emerald_bough', 'furnishing', 'display_shelf', 'brocade'],
    originY: 0,
    gridDims: [24, 32, 12],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([24, 32, 12], 0.06, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_silk_rack_body', 'c3_eb_furn_vine_inlaid_silk_display_rack', 0, -0.72, 0, -0.36, 0.72, 1.92, 0.36, false, 'display_shelf_body'),
    ],
    interactionSockets: [
      makeInteractionSocket('sock_c3_eb_silk_rack_browse', 'c3_eb_furn_vine_inlaid_silk_display_rack', 'inspect_display_shelf', 0.68, 0.45),
    ],
    budget: makeBudget({
      category: 'furnishing',
      maxPrimitives: 96,
      declaredPrimitives: 52,
      maxVertices: 4800,
      declaredVertices: 2400,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_furnishing_wood_shared', 'voxel_eb_brocade_accent_shared'],
      voxelSizeMeters: 0.06,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_furn_vine_inlaid_silk_display_rack',
      'voxel_eb_furnishing_wood_shared',
      'voxel_eb_brocade_accent_shared',
      36,
      24
    ),
    furnishingMeta: Object.freeze({
      functionalSlotType: 'display_shelf',
      footprintW: 2,
      footprintD: 1,
      heightM: 1.92,
      requiresFrontAccessClearance: true,
      colliders: [
        makeAabbCollider('col_c3_eb_silk_rack_meta', 'c3_eb_furn_vine_inlaid_silk_display_rack', 0, -0.72, 0, -0.36, 0.72, 1.92, 0.36, false, 'display_shelf_body'),
      ],
      interactionSockets: [
        makeInteractionSocket('sock_c3_eb_silk_rack_browse', 'c3_eb_furn_vine_inlaid_silk_display_rack', 'inspect_display_shelf', 0.68, 0.45),
      ],
      contributionSpec: Object.freeze({
        comfortScoreDelta: 4,
        displaySlotCapacity: 8,
        storageSlotCapacity: 2,
        customerSeatCapacity: 0,
        lightRadiusM: 0,
      }),
      iconRecipe: makeIconRecipe(
        'c3_eb_furn_vine_inlaid_silk_display_rack',
        'voxel_eb_furnishing_wood_shared',
        'voxel_eb_brocade_accent_shared',
        36,
        24
      ),
    }),
    instanceConfig: {
      functionalSlotType: 'display_shelf',
      footprintW: 2,
      footprintD: 1,
      heightM: 1.92,
      voxelSize: 0.06,
      purchaseCostGp: 38,
      requiresFrontAccessClearance: true,
      contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 8, storageSlotCapacity: 2, customerSeatCapacity: 0, lightRadiusM: 0 },
      voxelPalette: { primaryHex: 0x5c422c, secondaryHex: 0x2a9d8f, accentHex: 0xd8e2dc, emissiveHex: 0xe9d5ff },
    },
    sculptVolume(grid) {
      // Grounded bentwood sleigh feet & bottom shelf deck at y = 0..2
      grid.fillMirroredX(2, 0, 2, 4, 2, 9, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 2, 3, 20, 3, 8, 0x735438, CHANNEL_PRIMARY);
      // Uprights with living vine inlay & top floral arch crest
      grid.fillMirroredX(3, 3, 5, 4, 28, 6, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 8, 4, 3, 24, 4, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 27, 5, 20, 29, 6, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 29, 5, 16, 31, 6, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(10, 30, 5, 13, 31, 6, 0xe9d5ff, CHANNEL_ACCENT);
      // Silver-inlaid crossbar & draped emerald-and-silver silk brocade bolts
      grid.fillSteppedBox(5, 24, 5, 18, 25, 6, 0xcbd5e1, CHANNEL_ACCENT);
      grid.fillSteppedBox(6, 9, 4, 10, 24, 7, 0x2a9d8f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(7, 10, 4, 9, 23, 7, 0xd8e2dc, CHANNEL_ACCENT);
      grid.fillSteppedBox(13, 11, 4, 17, 24, 7, 0x4c1d95, CHANNEL_PRIMARY);
      grid.fillSteppedBox(14, 12, 4, 16, 23, 7, 0xe9d5ff, CHANNEL_ACCENT);
    },
  },

  {
    id: 'c3_eb_furn_moonstone_lotus_hanging_lamp',
    name: '月白莹石花瓣落地清辉灯',
    nameEn: 'Moonstone Blossom Standing Glow Lamp',
    lore: '形如垂首幽兰的曲木落地灯柱，顶端悬垂月白莹石雕琢的多瓣花罩，内嵌微光凝露晶蕊，洒下柔和清凉的林间夜辉。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['cultures', 'concord_emerald_bough', 'furnishing', 'lighting', 'moonstone_lamp'],
    originY: 0,
    gridDims: [12, 32, 12],
    emissiveHex: 0xbae6fd,
    bounds: makeBounds([12, 32, 12], 0.055, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_lamp_stand', 'c3_eb_furn_moonstone_lotus_hanging_lamp', 0, -0.33, 0, -0.33, 0.33, 1.76, 0.33, false, 'standing_lamp_body'),
    ],
    interactionSockets: [
      makeInteractionSocket('sock_c3_eb_lamp_toggle', 'c3_eb_furn_moonstone_lotus_hanging_lamp', 'toggle_lamp_glow', 0.58, 0.38),
    ],
    budget: makeBudget({
      category: 'furnishing',
      maxPrimitives: 96,
      declaredPrimitives: 44,
      maxVertices: 4800,
      declaredVertices: 2000,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_furnishing_wood_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.055,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_furn_moonstone_lotus_hanging_lamp',
      'voxel_eb_furnishing_wood_shared',
      'voxel_eb_moonlight_accent_shared',
      38,
      24
    ),
    furnishingMeta: Object.freeze({
      functionalSlotType: 'lighting',
      footprintW: 1,
      footprintD: 1,
      heightM: 1.76,
      requiresFrontAccessClearance: false,
      colliders: [
        makeAabbCollider('col_c3_eb_lamp_meta', 'c3_eb_furn_moonstone_lotus_hanging_lamp', 0, -0.33, 0, -0.33, 0.33, 1.76, 0.33, false, 'standing_lamp_body'),
      ],
      interactionSockets: [
        makeInteractionSocket('sock_c3_eb_lamp_toggle', 'c3_eb_furn_moonstone_lotus_hanging_lamp', 'toggle_lamp_glow', 0.58, 0.38),
      ],
      contributionSpec: Object.freeze({
        comfortScoreDelta: 5,
        displaySlotCapacity: 0,
        storageSlotCapacity: 0,
        customerSeatCapacity: 0,
        lightRadiusM: 6.8,
      }),
      iconRecipe: makeIconRecipe(
        'c3_eb_furn_moonstone_lotus_hanging_lamp',
        'voxel_eb_furnishing_wood_shared',
        'voxel_eb_moonlight_accent_shared',
        38,
        24
      ),
    }),
    instanceConfig: {
      functionalSlotType: 'lighting',
      footprintW: 1,
      footprintD: 1,
      heightM: 1.76,
      voxelSize: 0.055,
      purchaseCostGp: 32,
      requiresFrontAccessClearance: false,
      contributionSpec: { comfortScoreDelta: 5, displaySlotCapacity: 0, storageSlotCapacity: 0, customerSeatCapacity: 0, lightRadiusM: 6.8 },
      voxelPalette: { primaryHex: 0x5c422c, secondaryHex: 0xf1f5f9, accentHex: 0x52b788, emissiveHex: 0xbae6fd },
    },
    sculptVolume(grid) {
      // Root-flared moonstone & heartwood base grounded at y = 0..3
      grid.fillSteppedBox(3, 0, 3, 8, 1, 8, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 1, 4, 7, 3, 7, 0x5c422c, CHANNEL_PRIMARY);
      // Curved living stem rising along back (-Z) and arching forward (+Z)
      grid.fillSteppedBox(5, 3, 3, 6, 22, 4, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 8, 5, 6, 19, 5, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 22, 4, 6, 29, 6, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 29, 6, 6, 31, 9, 0x5c422c, CHANNEL_PRIMARY);
      // Hanging silver chain & moon-white fluorite lotus petal shade + glowing core
      grid.fillSteppedBox(5, 26, 8, 6, 29, 9, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 23, 6, 8, 26, 11, 0xf8fafc, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 19, 7, 7, 23, 10, 0xbae6fd, CHANNEL_ACCENT);
      grid.fillSteppedBox(5, 17, 8, 6, 19, 9, 0xe9d5ff, CHANNEL_ACCENT);
    },
  },

  // =========================================================================
  // 3. CULTURAL GARMENTS (2x IsekaiRelicAndGuildArtifactBase, category = 'garment')
  // =========================================================================
  {
    id: 'c3_eb_garment_silverleaf_evening_mantle',
    name: '翠环银叶织月披肩长披风',
    nameEn: 'Emerald Bough Silverleaf Moonwoven Evening Mantle',
    lore: '以森林月蚕吐出的银丝混纺翠绿叶脉缎织就的修长礼装披风，双肩缀有秘银叶扣，夜行林间时如流淌的月华水波。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['cultures', 'concord_emerald_bough', 'garment', 'cloak_backpiece', 'silverleaf_mantle'],
    originY: 0,
    gridDims: [18, 30, 10],
    emissiveHex: 0xe2e8f0,
    bounds: makeBounds([18, 30, 10], 0.045, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_mantle_drape', 'c3_eb_garment_silverleaf_evening_mantle', 0, -0.405, 0, -0.225, 0.405, 1.35, 0.225, true, 'garment_bounds'),
    ],
    budget: makeBudget({
      category: 'garment',
      maxPrimitives: 84,
      declaredPrimitives: 42,
      maxVertices: 4200,
      declaredVertices: 2100,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_brocade_cloth_shared', 'voxel_eb_silver_trim_shared'],
      voxelSizeMeters: 0.045,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_garment_silverleaf_evening_mantle',
      'voxel_eb_brocade_cloth_shared',
      'voxel_eb_silver_trim_shared',
      210,
      22
    ),
    garmentMeta: Object.freeze({
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.064,
      bodyMask: Object.freeze(['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R']),
      preserveMask: Object.freeze(['CHEST', 'ABDOMEN']),
      requiredBones: Object.freeze(['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R']),
      clearanceByRegion: Object.freeze({
        BACK: 0.064,
        UPPER_ARM_L: 0.052,
        UPPER_ARM_R: 0.052,
      }),
      incompatibleTags: Object.freeze(['heavy_backpack_frame']),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: 'dye_emerald_canopy_green',
      defaultSecondaryDyeId: 'dye_moonlight_silver_silk',
      collectionId: 'concord_emerald_bough_court',
      acquisitionChannels: Object.freeze(['emerald_bough_silkwright', 'moonwell_festival']),
      iconRecipe: makeIconRecipe(
        'c3_eb_garment_silverleaf_evening_mantle',
        'voxel_eb_brocade_cloth_shared',
        'voxel_eb_silver_trim_shared',
        210,
        22
      ),
    }),
    instanceConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'C',
      appraisalDifficultyDc: 13,
      unidentifiedMask: {
        maskedNameZh: '缀银叶扣的翠绿长披风',
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: '翠环银叶织月披肩长披风',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { stealthForestBonus: 2, charismaCourtBonus: 1 },
        passivePowers: ['forest_moonlight_shimmer'],
      },
    },
    sculptVolume(grid) {
      // Swallowtail leaf-tip hem touching y = 0..4
      grid.fillMirroredX(3, 0, 2, 6, 4, 3, 0xd8e2dc, CHANNEL_ACCENT);
      // Flowing emerald brocade drape (y = 4..24) with silver-vein center embroidery
      grid.fillSteppedBox(3, 4, 2, 14, 24, 4, 0x2d6a4f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 5, 2, 9, 23, 2, 0xe2e8f0, CHANNEL_ACCENT);
      grid.fillMirroredX(3, 4, 2, 3, 23, 3, 0x95d5b2, CHANNEL_ACCENT);
      // Draped shoulder capelet & mithril leaf clasps (y = 23..29)
      grid.fillSteppedBox(2, 23, 2, 15, 28, 7, 0x1b4332, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 28, 3, 13, 29, 6, 0x40916c, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 26, 7, 5, 28, 8, 0xf8fafc, CHANNEL_ACCENT);
    },
  },

  {
    id: 'c3_eb_garment_antler_blossom_diadem',
    name: '灵鹿花枝秘银额饰冠',
    nameEn: 'Spirit-Antler Blossom Veinsilver Diadem',
    lore: '仿照林间白鹿初生茸角与盛放月光幽兰锻造的纤巧秘银额冠，额心镶嵌一颗澄澈翠玉露珠，为古盟吟游与司祭礼冠。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['cultures', 'concord_emerald_bough', 'garment', 'headwear_hat', 'mithril_diadem'],
    originY: 0,
    gridDims: [16, 12, 14],
    emissiveHex: 0xc084fc,
    bounds: makeBounds([16, 12, 14], 0.02, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_diadem_crown', 'c3_eb_garment_antler_blossom_diadem', 0, -0.16, 0, -0.14, 0.16, 0.24, 0.14, true, 'headwear_bounds'),
    ],
    budget: makeBudget({
      category: 'garment',
      maxPrimitives: 84,
      declaredPrimitives: 38,
      maxVertices: 4200,
      declaredVertices: 1700,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_silver_trim_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.02,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_garment_antler_blossom_diadem',
      'voxel_eb_silver_trim_shared',
      'voxel_eb_moonlight_accent_shared',
      34,
      25
    ),
    garmentMeta: Object.freeze({
      slot: 'headwear_hat',
      shellLayer: 2,
      shellOffsetMeters: 0.022,
      bodyMask: Object.freeze(['NECK']),
      preserveMask: Object.freeze(['CHEST']),
      requiredBones: Object.freeze(['head', 'neck']),
      clearanceByRegion: Object.freeze({
        NECK: 0.022,
      }),
      incompatibleTags: Object.freeze(['full_plate_visored_helm']),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: 'dye_moonorchid_violet',
      defaultSecondaryDyeId: 'dye_morning_dew_emerald',
      collectionId: 'concord_emerald_bough_court',
      acquisitionChannels: Object.freeze(['emerald_bough_silversmith', 'moonwell_festival']),
      iconRecipe: makeIconRecipe(
        'c3_eb_garment_antler_blossom_diadem',
        'voxel_eb_silver_trim_shared',
        'voxel_eb_moonlight_accent_shared',
        34,
        25
      ),
    }),
    instanceConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'C',
      appraisalDifficultyDc: 14,
      unidentifiedMask: {
        maskedNameZh: '雕花枝纹的纤细银额饰',
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: '灵鹿花枝秘银额饰冠',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { wisdomNatureBonus: 1 },
        passivePowers: ['woodland_calm_aura'],
      },
    },
    sculptVolume(grid) {
      // Grounded mithril brow band sitting cleanly on y = 0..2
      grid.fillSteppedBox(3, 0, 10, 12, 2, 11, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 0, 3, 3, 2, 10, 0xcbd5e1, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 0, 2, 11, 1, 3, 0xcbd5e1, CHANNEL_PRIMARY);
      // Forehead emerald dew gem (+Z)
      grid.fillSteppedBox(7, 1, 12, 8, 4, 12, 0x34d399, CHANNEL_ACCENT);
      // Twin rising spirit-deer antler boughs & moonlight orchid blossoms
      grid.fillMirroredX(2, 2, 8, 3, 7, 9, 0xf1f5f9, CHANNEL_PRIMARY);
      grid.fillMirroredX(1, 6, 7, 2, 11, 8, 0xf8fafc, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 7, 10, 4, 10, 11, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 4, 9, 3, 6, 10, 0xc084fc, CHANNEL_ACCENT);
      grid.fillMirroredX(0, 8, 7, 1, 10, 8, 0xe9d5ff, CHANNEL_ACCENT);
    },
  },

  // =========================================================================
  // 4. WEAPON & MUSICAL INSTRUMENT (2x IsekaiRelicAndGuildArtifactBase, category = 'weapon_tool')
  // =========================================================================
  {
    id: 'c3_eb_wep_moonbeam_twin_leafblade',
    name: '月影叶脉精锻双曲细剑',
    nameEn: 'Moonbeam Leaf-Vein Forged Sabre Rapier',
    lore: '剑身修长如柳叶微曲的精灵轻剑，中央血槽嵌有幽蓝月光银丝叶脉，活木剑柄缠绕翠绿藤皮护手，兼具灵巧刺击与流云劈斩。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['cultures', 'concord_emerald_bough', 'weapon_tool', 'leafblade', 'finesse_sword'],
    originY: 0,
    gridDims: [8, 36, 6],
    emissiveHex: 0x7dd3fc,
    bounds: makeBounds([8, 36, 6], 0.03, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_leafblade_box', 'c3_eb_wep_moonbeam_twin_leafblade', 0, -0.12, 0, -0.09, 0.12, 1.08, 0.09, true, 'weapon_clearance'),
    ],
    attachmentProfile: Object.freeze({
      primarySocket: 'grip.R',
      primaryGrip: makeSocketTransform('grip.R', 'hand.R', 0, 0.15, 0, false),
      stowSocket: 'belt.L',
      stowGrip: makeSocketTransform('belt.L', 'pelvis', -0.18, -0.05, 0.02, false),
      inheritScale: false,
      clearanceShapes: Object.freeze([
        makeAabbCollider('col_c3_eb_leafblade_attach', 'c3_eb_wep_moonbeam_twin_leafblade', 0, -0.12, 0, -0.09, 0.12, 1.08, 0.09, true, 'weapon_clearance'),
      ]),
      exclusiveChannels: Object.freeze(['HAND_R']),
    }),
    budget: makeBudget({
      category: 'weapon_tool',
      maxPrimitives: 64,
      declaredPrimitives: 32,
      maxVertices: 3000,
      declaredVertices: 1500,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_silver_trim_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.03,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_wep_moonbeam_twin_leafblade',
      'voxel_eb_silver_trim_shared',
      'voxel_eb_moonlight_accent_shared',
      42,
      24
    ),
    instanceConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'B',
      appraisalDifficultyDc: 15,
      unidentifiedMask: {
        maskedNameZh: '叶脉纹路的修长银细剑',
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: '月影叶脉精锻双曲细剑',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { attackBonus: 2, damageDice: '1d8+2', finesse: true },
        passivePowers: ['moonbeam_parry_riposte'],
      },
    },
    sculptVolume(grid) {
      // Dewdrop emerald pommel at y = 0..1 & vine-wrapped heartwood grip (y = 2..7)
      grid.fillSteppedBox(3, 0, 2, 4, 1, 3, 0x34d399, CHANNEL_ACCENT);
      grid.fillSteppedBox(3, 2, 2, 4, 7, 3, 0x5c422c, CHANNEL_PRIMARY);
      // Swept leaf-arch crossguard & knuckle bow (y = 7..10)
      grid.fillSteppedBox(1, 7, 2, 6, 8, 3, 0x2a9d8f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(1, 8, 2, 2, 10, 3, 0x52b788, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 6, 2, 6, 7, 3, 0x52b788, CHANNEL_PRIMARY);
      // Double-curved stepped silver leafblade with glowing moonbeam fuller vein (y = 8..35)
      grid.fillSteppedBox(3, 8, 2, 4, 16, 3, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 16, 2, 4, 24, 3, 0xf1f5f9, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 24, 2, 5, 31, 3, 0xf8fafc, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 31, 2, 4, 35, 3, 0xf8fafc, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 10, 2, 3, 30, 3, 0x7dd3fc, CHANNEL_ACCENT);
    },
  },

  {
    id: 'c3_eb_inst_elderwood_pan_flute',
    name: '千年接骨木银箍林间排箫',
    nameEn: 'Millennial Elderwood Silver-Bound Forest Pan Flute',
    lore: '甄选九根音高递进的陈年接骨木簧管并列排布，以秘银叶纹横箍与翠绿蚕丝穗带束紧，吹奏时能引来银冠林莺合鸣。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['cultures', 'concord_emerald_bough', 'weapon_tool', 'instrument', 'pan_flute'],
    originY: 0,
    gridDims: [14, 14, 5],
    emissiveHex: 0xa7f3d0,
    bounds: makeBounds([14, 14, 5], 0.022, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_pan_flute_box', 'c3_eb_inst_elderwood_pan_flute', 0, -0.154, 0, -0.055, 0.154, 0.308, 0.055, true, 'instrument_clearance'),
    ],
    attachmentProfile: Object.freeze({
      primarySocket: 'grip.L',
      primaryGrip: makeSocketTransform('grip.L', 'hand.L', -0.08, 0.14, 0, false),
      secondarySocket: 'grip.R',
      secondaryGrip: makeSocketTransform('grip.R', 'hand.R', 0.08, 0.14, 0, false),
      stowSocket: 'belt.R',
      stowGrip: makeSocketTransform('belt.R', 'pelvis', 0.17, -0.03, 0.03, false),
      inheritScale: false,
      clearanceShapes: Object.freeze([
        makeAabbCollider('col_c3_eb_pan_flute_attach', 'c3_eb_inst_elderwood_pan_flute', 0, -0.154, 0, -0.055, 0.154, 0.308, 0.055, true, 'instrument_clearance'),
      ]),
      exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    }),
    budget: makeBudget({
      category: 'weapon_tool',
      maxPrimitives: 64,
      declaredPrimitives: 30,
      maxVertices: 3000,
      declaredVertices: 1400,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_furnishing_wood_shared', 'voxel_eb_silver_trim_shared'],
      voxelSizeMeters: 0.022,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_inst_elderwood_pan_flute',
      'voxel_eb_furnishing_wood_shared',
      'voxel_eb_silver_trim_shared',
      32,
      22
    ),
    instanceConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'D',
      appraisalDifficultyDc: 12,
      unidentifiedMask: {
        maskedNameZh: '银箍束缚的木质排箫',
        apparentRarity: 'common',
      },
      revealedTrueState: {
        trueNameZh: '千年接骨木银箍林间排箫',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { bardicPerformanceBonus: 2 },
        passivePowers: ['songbird_harmony_resonance'],
      },
    },
    sculptVolume(grid) {
      // Graduated row of stepped elderwood reed pipes grounded on longest bass pipe at y = 0..13
      const pipeBottoms = [0, 1, 2, 3, 4, 5, 6, 7];
      for (let i = 0; i < pipeBottoms.length; i += 1) {
        const px = 2 + i;
        const y0 = pipeBottoms[i];
        const woodHex = i % 2 === 0 ? 0x855e3c : 0x6e492d;
        grid.fillSteppedBox(px, y0, 2, px, 13, 2, woodHex, CHANNEL_PRIMARY);
      }
      // Curved mithril cross-clasp band & emerald silk tassel
      grid.fillSteppedBox(1, 8, 1, 10, 9, 3, 0xe2e8f0, CHANNEL_ACCENT);
      grid.fillSteppedBox(1, 5, 1, 7, 6, 3, 0x2a9d8f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(10, 4, 2, 11, 8, 2, 0x34d399, CHANNEL_ACCENT);
    },
  },

  // =========================================================================
  // 5. FOREST BANQUET DISHES & TABLEWARE (2x MonsterCulinaryIngredientAndDishBase, declaredDrawCalls: 1)
  // =========================================================================
  {
    id: 'c3_eb_dish_chanterelle_blossom_clear_broth',
    name: '白玉荷叶碗鲜菌百花凝露羹',
    nameEn: 'White-Jade Lotus Bowl Chanterelle Blossom Dew Broth',
    lore: '盛于月白玉石雕荷叶深碗中的翠环清宴汤羹，以林间金鸡油菌、可食月兰花瓣与晨露慢火煨成，澄澈甘鲜且能宁神回魔。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['cultures', 'concord_emerald_bough', 'dish_tableware', 'dish', 'clear_broth'],
    originY: 0,
    gridDims: [12, 7, 12],
    bounds: makeBounds([12, 7, 12], 0.025, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_broth_bowl', 'c3_eb_dish_chanterelle_blossom_clear_broth', 0, -0.15, 0, -0.15, 0.15, 0.175, 0.15, false, 'tableware_dish'),
    ],
    budget: makeBudget({
      category: 'dish_tableware',
      maxPrimitives: 48,
      declaredPrimitives: 24,
      maxVertices: 2400,
      declaredVertices: 1200,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_eb_tableware_dish_shared'],
      voxelSizeMeters: 0.025,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_dish_chanterelle_blossom_clear_broth',
      'voxel_eb_tableware_dish_shared',
      'voxel_eb_tableware_dish_shared',
      38,
      34
    ),
    instanceConfig: {
      entryKind: 'dish',
      sourceMonsterIds: ['fungal_forest_chanterelle'],
      prepRequirements: [
        {
          stepId: 'brush_spore_dust',
          method: 'parboil',
          labelZh: '山泉轻焯拂去野生菌褶微涩孢粉',
          checkSkill: '求生',
          checkDc: 10,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'dwarven_stockpot',
        heatLevel: 'gentle_simmer',
        cookDurationSec: 16,
        requiredIngredients: [
          { ingredientId: 'ing_golden_chanterelle', qty: 2 },
          { ingredientId: 'ing_moon_orchid_petal', qty: 2 },
        ],
      },
      nutritionAndBuffs: {
        caloriesKcal: 420,
        satietyRestore: 38,
        hpRestore: 16,
        manaRestore: 28,
        durationMinutes: 45,
        wellFedBuffNameZh: '百花凝露清心盈魔',
      },
      defaultTastingLineZh: '金菌清甜与幽兰花香融于一碗，饮下后眉宇间魔素充盈舒畅。',
    },
    sculptVolume(grid) {
      // Footed white-jade lotus bowl grounded at y = 0..5
      grid.fillSteppedBox(4, 0, 4, 7, 1, 7, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 1, 2, 9, 3, 9, 0xf8fafc, CHANNEL_PRIMARY);
      grid.fillSteppedBox(1, 3, 1, 10, 5, 10, 0xf1f5f9, CHANNEL_PRIMARY);
      // Clear golden-emerald dew broth fill (y = 4) + chanterelle caps & violet orchid petals (y = 5..6)
      grid.fillSteppedBox(2, 3, 2, 9, 4, 9, 0xa7f3d0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 5, 4, 5, 5, 6, 0xf59e0b, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 5, 6, 8, 5, 8, 0xfbbf24, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 5, 3, 7, 6, 4, 0xc084fc, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 5, 7, 5, 5, 8, 0x52b788, CHANNEL_PRIMARY);
    },
  },

  {
    id: 'c3_eb_dish_honeyed_pinecone_berry_tart',
    name: '曲木叶盘松子蓝莓花蜜挞',
    nameEn: 'Bentwood Leaf-Platter Honeyed Pine-Nut Blueberry Tart',
    lore: '以翠绿阔叶曲木浅盘托载的酥脆林间果挞，烘烤松子仁与野生蓝莓浸满金黄椴树花蜜，是星露茶叙轩最受欢迎的茶点。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['cultures', 'concord_emerald_bough', 'dish_tableware', 'dish', 'berry_tart'],
    originY: 0,
    gridDims: [13, 6, 11],
    bounds: makeBounds([13, 6, 11], 0.024, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_tart_platter', 'c3_eb_dish_honeyed_pinecone_berry_tart', 0, -0.156, 0, -0.132, 0.156, 0.144, 0.132, false, 'tableware_dish'),
    ],
    budget: makeBudget({
      category: 'dish_tableware',
      maxPrimitives: 48,
      declaredPrimitives: 24,
      maxVertices: 2400,
      declaredVertices: 1200,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_eb_tableware_dish_shared'],
      voxelSizeMeters: 0.024,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_dish_honeyed_pinecone_berry_tart',
      'voxel_eb_tableware_dish_shared',
      'voxel_eb_tableware_dish_shared',
      35,
      36
    ),
    instanceConfig: {
      entryKind: 'dish',
      sourceMonsterIds: [],
      prepRequirements: [
        {
          stepId: 'roast_pine_nuts',
          method: 'sun_dry',
          labelZh: '文火焙香松子并滤净野蜂花蜜',
          checkSkill: '求生',
          checkDc: 9,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'stone_oven',
        heatLevel: 'medium_braise',
        cookDurationSec: 18,
        requiredIngredients: [
          { ingredientId: 'ing_roasted_pine_nut', qty: 3 },
          { ingredientId: 'ing_forest_blueberry', qty: 3 },
          { ingredientId: 'ing_blossom_honey', qty: 1 },
        ],
      },
      nutritionAndBuffs: {
        caloriesKcal: 590,
        satietyRestore: 52,
        hpRestore: 20,
        manaRestore: 18,
        durationMinutes: 40,
        wellFedBuffNameZh: '松果花蜜轻盈步履',
      },
      defaultTastingLineZh: '酥皮混着焙烤松子香与蓝莓酸甜果浆，配一杯林间热茶恰到好处。',
    },
    sculptVolume(grid) {
      // Tapered leaf-shaped bentwood & emerald-glazed platter grounded at y = 0..1
      grid.fillSteppedBox(2, 0, 2, 10, 1, 8, 0x5c422c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(1, 1, 3, 11, 1, 7, 0x2d6a4f, CHANNEL_PRIMARY);
      // Golden shortcrust tart shell (y = 2..3)
      grid.fillSteppedBox(3, 2, 3, 9, 3, 7, 0xd97706, CHANNEL_PRIMARY);
      // Wild blueberry filling, golden honey glaze & roasted ivory pine nuts + mint leaf (y = 4..5)
      grid.fillSteppedBox(4, 3, 4, 8, 4, 6, 0x312e81, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 4, 5, 7, 4, 5, 0xfbbf24, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 4, 4, 4, 5, 4, 0xfef3c7, CHANNEL_PRIMARY);
      grid.fillSteppedBox(8, 4, 6, 8, 5, 6, 0xfef3c7, CHANNEL_PRIMARY);
      grid.fillSteppedBox(6, 5, 5, 6, 5, 5, 0x34d399, CHANNEL_PRIMARY);
    },
  },

  // =========================================================================
  // 6. SACRED S-RANK RELIC & PLAIN SONGBIRD FAUNA (2 items, bounds.min.y = 0)
  // =========================================================================
  {
    id: 'c3_eb_relic_ancient_bough_seed_lantern',
    name: '母树初生微光种核提灯',
    nameEn: 'Ancient Mother-Bough Firstseed Glow Lantern',
    lore: '封存着翠环初代母树一枚休眠微光种核的秘银活木圣物提灯，唯有获授S级山铜铭牌的盟约守护者方可携行，可净化枯萎瘴气并复苏焦土草木。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['cultures', 'concord_emerald_bough', 'relic', 's_rank_plate', 'seed_lantern'],
    originY: 0,
    gridDims: [10, 18, 10],
    emissiveHex: 0x6ee7b7,
    bounds: makeBounds([10, 18, 10], 0.03, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_seed_lantern', 'c3_eb_relic_ancient_bough_seed_lantern', 0, -0.15, 0, -0.15, 0.15, 0.54, 0.15, false, 'sacred_relic_lantern'),
    ],
    budget: makeBudget({
      category: 'relic',
      maxPrimitives: 72,
      declaredPrimitives: 38,
      maxVertices: 3600,
      declaredVertices: 1800,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_silver_trim_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.03,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_relic_ancient_bough_seed_lantern',
      'voxel_eb_silver_trim_shared',
      'voxel_eb_moonlight_accent_shared',
      38,
      25
    ),
    instanceConfig: {
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: 'S',
      appraisalDifficultyDc: 21,
      requiresTrueSightEye: true,
      unidentifiedMask: {
        maskedNameZh: '缠满古藤根须的秘银旧提灯',
        maskedLoreZh: '灯笼骨架由不知名古木与白银交织而成，内部隐约传来如心跳般的温暖草木脉动。',
        apparentRarity: 'rare',
      },
      revealedTrueState: {
        trueNameZh: '母树初生微光种核提灯',
        trueLoreZh: '翠环林间古盟至高圣物之一，灯心悬浮母树初生微光种核，照耀之处瘴毒尽散。',
        alignmentAspect: 'blessed',
        trueRarity: 'legendary',
        trueStats: { natureSanctuaryRadiusM: 9.0, blightPurifyBonus: 5 },
        passivePowers: ['mother_bough_vitality_pulse', 'miasma_ward_sanctuary'],
      },
    },
    sculptVolume(grid) {
      // Mithril & heartwood root base grounded at y = 0..2
      grid.fillSteppedBox(2, 0, 2, 7, 1, 7, 0xe2e8f0, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 1, 3, 6, 3, 6, 0x5c422c, CHANNEL_PRIMARY);
      // Four intertwined living-wood & mithril corner ribs (y = 3..12)
      grid.fillMirroredX(2, 3, 2, 2, 12, 2, 0xcbd5e1, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 3, 7, 2, 12, 7, 0x2d6a4f, CHANNEL_PRIMARY);
      // Glowing emerald-gold Firstseed heart suspended on rooted calyx inside cage (y = 3..10)
      grid.fillSteppedBox(4, 3, 4, 5, 5, 5, 0x40916c, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 5, 3, 6, 9, 6, 0x6ee7b7, CHANNEL_ACCENT);
      grid.fillSteppedBox(4, 7, 4, 5, 10, 5, 0xfef08a, CHANNEL_ACCENT);
      // Verdigris scale-leaf lantern crown & top mithril bail handle (y = 12..17)
      grid.fillSteppedBox(2, 12, 2, 7, 13, 7, 0x2a9d8f, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 13, 3, 6, 15, 6, 0x1f7a6e, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 15, 4, 3, 17, 5, 0xf8fafc, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 17, 4, 5, 17, 5, 0xf8fafc, CHANNEL_PRIMARY);
    },
  },

  {
    id: 'c3_eb_fauna_silver_crest_songbird',
    name: '银冠林莺',
    nameEn: 'Silver-Crested Woodland Warbler',
    lore: '栖息于翠环古木花冠层的娇小鸣禽，头顶立有银白细羽小冠，背部呈淡雅青苔绿，清晨常立于茶轩藤拱枝头婉转啼鸣。',
    category: 'fauna',
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    tags: ['cultures', 'concord_emerald_bough', 'fauna', 'tiny_critter', 'arboreal_avian', 'songbird'],
    originY: 0,
    gridDims: [8, 10, 10],
    emissiveHex: 0xf8fafc,
    bounds: makeBounds([8, 10, 10], 0.02, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_songbird_body', 'c3_eb_fauna_silver_crest_songbird', 0, -0.08, 0, -0.1, 0.08, 0.2, 0.1, false, 'fauna_hitbox'),
    ],
    creatureMeta: Object.freeze({
      rigCategory: 'avian',
      sizeTier: 'tiny_critter',
      voxelSizeMeters: 0.02,
      sockets: Object.freeze([
        makeSocketTransform('head', 'head', 0, 0.15, 0.06, true),
        makeSocketTransform('back.high', 'spine', 0, 0.11, 0.0, true),
      ]),
      colliders: Object.freeze([
        makeAabbCollider('col_c3_eb_songbird_meta', 'c3_eb_fauna_silver_crest_songbird', 0, -0.08, 0, -0.1, 0.08, 0.2, 0.1, false, 'fauna_hitbox'),
      ]),
      plainNamingVerified: true,
      animateStates: Object.freeze(['idle', 'perch', 'sing', 'roam', 'flush_fly']),
    }),
    budget: makeBudget({
      category: 'fauna',
      maxPrimitives: 120,
      declaredPrimitives: 36,
      maxVertices: 6000,
      declaredVertices: 1500,
      maxDrawCalls: 3,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_fauna_plumage_shared', 'voxel_eb_silver_trim_shared'],
      voxelSizeMeters: 0.02,
    }),
    iconRecipe: makeIconRecipe(
      'c3_eb_fauna_silver_crest_songbird',
      'voxel_eb_fauna_plumage_shared',
      'voxel_eb_silver_trim_shared',
      36,
      24
    ),
    instanceConfig: {
      sizeTier: 'tiny_critter',
      bodySizeM: 0.19,
      rigCategory: 'avian',
      voxelSize: 0.02,
      habitatMedium: 'arboreal_avian',
      dietType: 'insectivore',
      boidsSpec: { minGroupSize: 3, maxGroupSize: 10, cruiseSpeedMps: 2.4, fleeBurstSpeedMps: 6.8 },
      ecologicalCycleSpec: {
        canPerchInTrees: true,
        perchHeightRangeM: [2.6, 7.2],
        waterDrinkingHours: [6, 7, 17],
      },
    },
    sculptVolume(grid) {
      // Slender songbird talons grounded at y = 0..2
      grid.fillMirroredX(2, 0, 4, 2, 0, 6, 0x94a3b8, CHANNEL_ACCENT);
      grid.fillMirroredX(2, 1, 5, 2, 2, 5, 0x94a3b8, CHANNEL_ACCENT);
      // Pale moon-cream breast & moss-emerald back plumage + folded teal wings
      grid.fillSteppedBox(2, 2, 3, 5, 5, 7, 0xf1f5f9, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 4, 3, 5, 5, 6, 0x40916c, CHANNEL_PRIMARY);
      grid.fillMirroredX(1, 3, 3, 1, 5, 6, 0x2a9d8f, CHANNEL_PRIMARY);
      // Slender forked tail feathers (-Z)
      grid.fillSteppedBox(3, 4, 0, 4, 5, 2, 0x1b4332, CHANNEL_PRIMARY);
      // Emerald head, upright silver feather crest, dark eyes & slender song-beak (+Z)
      grid.fillSteppedBox(2, 5, 6, 5, 8, 8, 0x52b788, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 8, 5, 4, 9, 7, 0xf8fafc, CHANNEL_ACCENT);
      grid.fillMirroredX(2, 6, 7, 2, 6, 7, 0x18181b, CHANNEL_ACCENT);
      grid.fillSteppedBox(3, 6, 9, 4, 6, 9, 0x334155, CHANNEL_ACCENT);
    },
  },
]);
