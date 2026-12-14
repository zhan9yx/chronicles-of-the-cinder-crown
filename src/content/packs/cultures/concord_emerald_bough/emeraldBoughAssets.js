/**
 * @file src/content/packs/cultures/concord_emerald_bough/emeraldBoughAssets.js
 * Complete 12-piece V2 VoxelCraftKernel cultural asset specifications for Concord of the
 * Emerald Bough (`concord_emerald_bough`, Resculpt Wave R2-10b).
 *
 * Aesthetic leitmotif:
 * - Living heartwood vine blossom arches (`0x5c422c`, `0x2d6a4f`, `0x52b788`)
 * - Moon-white fluorite ashlar masonry (`0xf1f5f9`, `0xe2e8f0`, `0xcbd5e1`)
 * - Mossy verdigris scale-tile pitched eaves (`0x2a9d8f`, `0x1f7a6e`, `0x64dfdf`)
 * - Moonlight orchid & silver-thread brocade (`0xc084fc`, `0xe9d5ff`, `0xd8e2dc`)
 */

import {
  CHANNEL_ACCENT,
  CHANNEL_PRIMARY,
} from './emeraldBoughVoxelMesher.js';

const P = Object.freeze({
  fluoriteBright: 0xf8fafc,
  fluoriteLight: 0xf1f5f9,
  fluoriteMid: 0xe2e8f0,
  fluoriteQuoin: 0xcbd5e1,
  fluoriteBase: 0x94a3b8,
  heartwoodDark: 0x46301f,
  heartwoodMid: 0x5c422c,
  heartwoodWarm: 0x7a583b,
  elderwoodLight: 0x9c7248,
  canopyDeep: 0x1b4332,
  canopyMid: 0x2d6a4f,
  canopyLeaf: 0x40916c,
  canopySprout: 0x52b788,
  verdigrisDark: 0x1f7a6e,
  verdigrisTile: 0x2a9d8f,
  verdigrisCrest: 0x64dfdf,
  moonlightBlue: 0x7dd3fc,
  moonlightPale: 0xbae6fd,
  dewEmerald: 0x34d399,
  dewGlow: 0x6ee7b7,
  orchidDeep: 0x7e22ce,
  orchidMid: 0xc084fc,
  orchidPale: 0xe9d5ff,
  silverBrocade: 0xd8e2dc,
  amberHoney: 0xf59e0b,
  tartCrust: 0xd97706,
  berryIndigo: 0x312e81,
  pineNutCream: 0xfef3c7,
  sunCore: 0xfef08a,
  obsidianEye: 0x18181b,
  slateTalon: 0x475569,
});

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

function stampElvenRootButtress(grid, wallX, wallZ, dirX, dirZ, y0, yTop) {
  const yMid = Math.floor((y0 + yTop) * 0.55);
  const xA = Math.min(wallX + dirX, wallX + dirX * 2);
  const xB = Math.max(wallX + dirX, wallX + dirX * 2);
  const zA = Math.min(wallZ + dirZ, wallZ + dirZ * 2);
  const zB = Math.max(wallZ + dirZ, wallZ + dirZ * 2);
  grid.fillSteppedBox(
    dirX !== 0 ? xA : wallX,
    y0,
    dirZ !== 0 ? zA : wallZ,
    dirX !== 0 ? xB : wallX,
    yMid,
    dirZ !== 0 ? zB : wallZ,
    P.heartwoodMid,
    CHANNEL_PRIMARY
  );
  grid.fillSteppedBox(
    wallX + dirX,
    yMid + 1,
    wallZ + dirZ,
    wallX + dirX,
    yTop,
    wallZ + dirZ,
    P.canopyMid,
    CHANNEL_PRIMARY
  );
  grid.setVoxel(wallX + dirX, yTop + 1, wallZ + dirZ, P.orchidPale, CHANNEL_ACCENT);
}

function stampMoonLanternSconce(grid, x, y, z, dx, dz) {
  grid.setVoxel(x, y + 1, z, P.heartwoodDark, CHANNEL_PRIMARY);
  grid.setVoxel(x + dx, y + 1, z + dz, P.heartwoodMid, CHANNEL_PRIMARY);
  grid.setVoxel(x + dx, y, z + dz, P.moonlightPale, CHANNEL_ACCENT);
  grid.setVoxel(x + dx, y - 1, z + dz, P.orchidMid, CHANNEL_ACCENT);
}

export const EMERALD_BOUGH_ASSET_SPECS = Object.freeze([
  // =========================================================================
  // 1. ARCHITECTURAL BUILDINGS (2x ArchitecturalMassingAndDecayBase, 0.12m, min.y = -2.4)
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
    gridDims: [60, 78, 52],
    emissiveHex: 0x7dd3fc,
    bounds: makeBounds([60, 78, 52], 0.12, -2.4),
    colliders: [
      makeAabbCollider('col_c3_eb_pavilion_plinth', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, -3.6, -2.4, -3.12, 3.6, 0.0, 3.12, false, 'foundation_plinth'),
      makeAabbCollider('col_c3_eb_pavilion_west_wall', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, -3.24, 0.0, -2.76, -0.92, 5.76, 2.76, false, 'pavilion_west_structure'),
      makeAabbCollider('col_c3_eb_pavilion_east_turret', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, 0.92, 0.0, -2.76, 3.24, 7.68, 2.76, false, 'pavilion_turret_structure'),
      makeAabbCollider('col_c3_eb_pavilion_moonwell', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, -0.84, 0.0, -1.08, 0.84, 1.32, 0.72, true, 'moonwell_loom_font'),
    ],
    budget: makeBudget({
      category: 'building',
      maxPrimitives: 320,
      declaredPrimitives: 58,
      maxVertices: 24000,
      declaredVertices: 11892,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_arch_stone_timber_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.12,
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
      doorClearWidthM: 1.8,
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
        makeAabbCollider('col_c3_eb_pavilion_plinth_meta', 'c3_eb_bld_heartwood_moonwell_pavilion', 0, -3.6, -2.4, -3.12, 3.6, 0.0, 3.12, false, 'foundation_plinth'),
      ],
      portals: Object.freeze([
        Object.freeze({
          id: 'portal_c3_eb_pavilion_main_arch',
          fromRoom: 0,
          toRoom: 1,
          center: Object.freeze({ x: 0, y: 1.2, z: 2.16 }),
          normal: Object.freeze({ x: 0, y: 0, z: 1 }),
          width: 1.8,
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
      primaryWidthM: 7.0,
      primaryDepthM: 6.0,
      primaryWallHeightM: 5.8,
      foundationSkirtDepthM: 2.4,
      defaultConditionGrade: 'prosperous_dressed_stone',
    },
    sculptVolume(grid) {
      const cx = 30;
      const cz = 26;

      // L1: -2.40m..0.00m (20 * 0.12m = vy 0..19) submerged moonstone & heartwood root plinth + turret pad
      grid.fillSteppedBox(cx - 24, 0, cz - 18, cx + 24, 19, cz + 20, P.fluoriteBase, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 10, 0, cz - 22, cx + 26, 19, cz - 6, P.fluoriteQuoin, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 25, 18, cz - 19, cx + 25, 20, cz + 21, P.fluoriteQuoin, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 9, 18, cz - 23, cx + 27, 20, cz - 5, P.fluoriteMid, CHANNEL_PRIMARY);

      // L2: Two-story moon-white fluorite pavilion hall (vy = 21..48) + heartwood gallery cornice & tie-slab vy = 49
      grid.hollowBox(cx - 21, 21, cz - 15, cx + 21, 48, cz + 17, 2, P.fluoriteLight, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 21, 49, cz - 15, cx + 21, 49, cz + 17, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.hollowBox(cx - 22, 35, cz - 16, cx + 22, 36, cz + 18, 1, P.heartwoodMid, CHANNEL_PRIMARY);

      // Glowing interior moonwell basin visible through main portal
      grid.fillSteppedBox(cx - 5, 21, cz - 4, cx + 4, 23, cz + 4, P.fluoriteQuoin, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 4, 23, cz - 3, cx + 3, 24, cz + 3, P.moonlightBlue, CHANNEL_ACCENT);

      // Living heartwood root buttresses & climbing emerald vine pillars
      for (const bz of [cz - 8, cz + 8]) {
        stampElvenRootButtress(grid, cx - 21, bz, -1, 0, 21, 46);
      }
      stampElvenRootButtress(grid, cx + 21, cz + 8, 1, 0, 21, 46);
      for (const bx of [cx - 10, cx + 4]) {
        stampElvenRootButtress(grid, bx, cz - 15, 0, -1, 21, 46);
      }

      // L3: Northeast octagonal-stepped starlight turret rising to vy = 58 + verdigris spire
      grid.hollowBox(cx + 11, 21, cz - 20, cx + 24, 57, cz - 7, 2, P.fluoriteMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 11, 58, cz - 20, cx + 24, 58, cz - 7, P.heartwoodDark, CHANNEL_PRIMARY);
      grid.pitchedRoof({
        x0: cx + 11,
        x1: cx + 24,
        yBase: 59,
        z0: cz - 20,
        z1: cz - 7,
        overhang: 1,
        pitchSlope: 0.90,
        ridgeAlongZ: true,
        shinglePrimary: P.verdigrisDark,
        shingleSecondary: P.verdigrisTile,
        trimColor: P.heartwoodMid,
        gableFillColor: P.fluoriteLight,
      });

      // L4: True 2-voxel-deep `sculptRecessedWindow` moonlight windows + orchid flower boxes
      for (const [wx, wy] of [
        [cx - 14, 26],
        [cx + 14, 26],
        [cx - 14, 39],
        [cx + 14, 39],
      ]) {
        grid.recessedWindow({
          axis: 'z',
          sign: 1,
          wallCoord: cz + 17,
          uCenter: wx,
          yBottom: wy,
          width: 4,
          height: 5,
          frameColor: P.heartwoodMid,
          glassColor: P.moonlightPale,
          shutterColor: P.canopyMid,
        });
      }
      grid.recessedWindow({
        axis: 'z',
        sign: -1,
        wallCoord: cz - 15,
        uCenter: cx - 5,
        yBottom: 27,
        width: 5,
        height: 6,
        frameColor: P.heartwoodMid,
        glassColor: P.moonlightBlue,
        shutterColor: P.canopyMid,
      });
      grid.recessedWindow({
        axis: 'x',
        sign: -1,
        wallCoord: cx - 21,
        uCenter: cz,
        yBottom: 38,
        width: 5,
        height: 6,
        frameColor: P.heartwoodMid,
        glassColor: P.orchidPale,
        shutterColor: P.canopyLeaf,
      });

      // L5: Unobstructed 1.80m x 2.40m portal (15 voxels: cx-7..cx+7, vy=21..40) + living vine-blossom porch arch
      grid.clearBox(cx - 7, 21, cz + 14, cx + 7, 40, cz + 21);
      grid.fillSteppedBox(cx - 9, 21, cz + 18, cx - 8, 41, cz + 20, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 8, 21, cz + 18, cx + 9, 41, cz + 20, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 9, 41, cz + 18, cx + 9, 42, cz + 21, P.canopyMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 4, 42, cz + 21, cx + 4, 43, cz + 21, P.orchidMid, CHANNEL_ACCENT);

      // L6: Full-height `sculptPitchedGableRoof` (`overhang: 1` onto vy = 49 tie-slab)
      grid.pitchedRoof({
        x0: cx - 21,
        x1: cx + 21,
        yBase: 50,
        z0: cz - 15,
        z1: cz + 17,
        overhang: 1,
        pitchSlope: 0.58,
        ridgeAlongZ: false,
        shinglePrimary: P.verdigrisTile,
        shingleSecondary: P.verdigrisTile,
        trimColor: P.heartwoodMid,
        gableFillColor: P.fluoriteLight,
      });

      // L7..L10: Brocade-loom signboard, moonstone sconces & forecourt bench / orchid planter
      grid.fillSteppedBox(cx + 9, 38, cz + 20, cx + 9, 38, cz + 24, P.heartwoodDark, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 9, 34, cz + 22, cx + 9, 37, cz + 24, P.orchidMid, CHANNEL_ACCENT);
      stampMoonLanternSconce(grid, cx - 9, 33, cz + 20, 0, 1);
      stampMoonLanternSconce(grid, cx + 9, 33, cz + 20, 0, 1);

      grid.fillSteppedBox(cx - 18, 21, cz + 18, cx - 13, 23, cz + 20, P.fluoriteQuoin, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 13, 21, cz + 18, cx + 17, 23, cz + 20, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 14, 24, cz + 18, cx + 16, 25, cz + 20, P.orchidPale, CHANNEL_ACCENT);
      grid.setSteppedPrimitives(58);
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
    gridDims: [58, 74, 54],
    emissiveHex: 0xa7f3d0,
    bounds: makeBounds([58, 74, 54], 0.12, -2.4),
    colliders: [
      makeAabbCollider('col_c3_eb_teahouse_plinth', 'c3_eb_bld_canopy_herb_tea_house', 0, -3.48, -2.4, -3.24, 3.48, 0.0, 3.24, false, 'foundation_plinth'),
      makeAabbCollider('col_c3_eb_teahouse_nave', 'c3_eb_bld_canopy_herb_tea_house', 0, -3.0, 0.0, -2.76, 3.0, 5.52, 0.24, false, 'main_tea_nave'),
      makeAabbCollider('col_c3_eb_teahouse_wing', 'c3_eb_bld_canopy_herb_tea_house', 0, 0.6, 0.0, 0.24, 3.0, 5.04, 2.88, false, 'ell_tea_wing'),
      makeAabbCollider('col_c3_eb_teahouse_veranda', 'c3_eb_bld_canopy_herb_tea_house', 0, -2.88, 0.0, 0.36, 0.48, 2.88, 2.64, true, 'vine_veranda_seating'),
    ],
    budget: makeBudget({
      category: 'building',
      maxPrimitives: 320,
      declaredPrimitives: 54,
      maxVertices: 24000,
      declaredVertices: 10168,
      maxDrawCalls: 6,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_arch_stone_timber_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.12,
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
      doorClearWidthM: 1.8,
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
        makeAabbCollider('col_c3_eb_teahouse_plinth_meta', 'c3_eb_bld_canopy_herb_tea_house', 0, -3.48, -2.4, -3.24, 3.48, 0.0, 3.24, false, 'foundation_plinth'),
      ],
      portals: Object.freeze([
        Object.freeze({
          id: 'portal_c3_eb_teahouse_veranda_door',
          fromRoom: 0,
          toRoom: 1,
          center: Object.freeze({ x: -0.96, y: 1.2, z: 0.48 }),
          normal: Object.freeze({ x: 0, y: 0, z: 1 }),
          width: 1.8,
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
      primaryWidthM: 6.8,
      primaryDepthM: 6.2,
      primaryWallHeightM: 5.4,
      foundationSkirtDepthM: 2.4,
      defaultConditionGrade: 'prosperous_dressed_stone',
    },
    sculptVolume(grid) {
      const cx = 29;
      const cz = 27;

      // L1: L-shaped submerged foundation skirt (-2.40m..0.00m -> vy 0..19) + vine-veranda terrace plinth
      grid.fillSteppedBox(cx - 23, 0, cz - 21, cx + 23, 19, cz + 4, P.fluoriteBase, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 4, 0, cz + 4, cx + 23, 19, cz + 22, P.fluoriteBase, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 21, 0, cz + 4, cx + 4, 19, cz + 19, P.fluoriteQuoin, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 24, 18, cz - 22, cx + 24, 20, cz + 23, P.fluoriteMid, CHANNEL_PRIMARY);

      // L2: Rear 2-story herb-tea nave (vy = 21..46) + tie-slab vy = 47
      grid.hollowBox(cx - 21, 21, cz - 19, cx + 21, 46, cz + 2, 2, P.fluoriteLight, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 21, 47, cz - 19, cx + 21, 47, cz + 2, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.hollowBox(cx - 22, 34, cz - 20, cx + 22, 35, cz + 3, 1, P.heartwoodMid, CHANNEL_PRIMARY);

      // East forward L-wing tasting parlor (x: cx+5..cx+21, z: cz+2..cz+20, vy = 21..43) + tie-slab vy = 44
      grid.hollowBox(cx + 5, 21, cz + 2, cx + 21, 43, cz + 20, 2, P.fluoriteMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 5, 44, cz + 2, cx + 21, 44, cz + 20, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.clearBox(cx + 8, 21, cz, cx + 18, 40, cz + 4);

      // Root buttresses
      for (const bx of [cx - 13, cx + 13]) {
        stampElvenRootButtress(grid, bx, cz - 19, 0, -1, 21, 44);
      }
      for (const bz of [cz - 10, cz + 11]) {
        stampElvenRootButtress(grid, cx + 21, bz, 1, 0, 21, 42);
      }
      stampElvenRootButtress(grid, cx + 13, cz + 20, 0, 1, 21, 42);

      // L3: Open west vine-trellis tea veranda (x: cx-20..cx+3, z: cz+4..cz+18) + low heartwood tea table
      for (const px of [cx - 20, cx - 10, cx]) {
        grid.fillSteppedBox(px, 21, cz + 17, px + 1, 34, cz + 18, P.heartwoodMid, CHANNEL_PRIMARY);
      }
      grid.fillSteppedBox(cx - 21, 34, cz + 3, cx + 4, 35, cz + 19, P.canopyMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 17, 35, cz + 18, cx - 12, 36, cz + 19, P.orchidPale, CHANNEL_ACCENT);
      grid.fillSteppedBox(cx - 7, 35, cz + 18, cx - 2, 36, cz + 19, P.orchidMid, CHANNEL_ACCENT);
      grid.fillSteppedBox(cx - 16, 21, cz + 10, cx - 11, 23, cz + 14, P.heartwoodWarm, CHANNEL_PRIMARY);
      grid.setVoxel(cx - 13, 24, cz + 12, P.dewGlow, CHANNEL_ACCENT);

      // L4: True 2-voxel-deep `sculptRecessedWindow` glowing windows
      grid.recessedWindow({
        axis: 'z',
        sign: 1,
        wallCoord: cz + 20,
        uCenter: cx + 13,
        yBottom: 27,
        width: 5,
        height: 6,
        frameColor: P.heartwoodMid,
        glassColor: P.dewGlow,
        shutterColor: P.canopyMid,
      });
      for (const wx of [cx - 10, cx + 6]) {
        grid.recessedWindow({
          axis: 'z',
          sign: -1,
          wallCoord: cz - 19,
          uCenter: wx,
          yBottom: 27,
          width: 5,
          height: 6,
          frameColor: P.heartwoodMid,
          glassColor: P.moonlightPale,
          shutterColor: P.canopyLeaf,
        });
      }
      grid.recessedWindow({
        axis: 'x',
        sign: 1,
        wallCoord: cx + 21,
        uCenter: cz + 11,
        yBottom: 27,
        width: 5,
        height: 6,
        frameColor: P.heartwoodMid,
        glassColor: P.dewGlow,
        shutterColor: P.canopyMid,
      });

      // L5: Unobstructed 1.80m x 2.40m veranda doorway (15 voxels: cx-15..cx-1, vy=21..40)
      grid.clearBox(cx - 15, 21, cz - 1, cx - 1, 40, cz + 5);

      // L6: Intersecting cross-gable mossy verdigris roofs (`sculptPitchedGableRoof`, `overhang: 1`) + chimney
      grid.pitchedRoof({
        x0: cx - 21,
        x1: cx + 21,
        yBase: 48,
        z0: cz - 19,
        z1: cz + 2,
        overhang: 1,
        pitchSlope: 0.58,
        ridgeAlongZ: false,
        shinglePrimary: P.verdigrisTile,
        shingleSecondary: P.verdigrisTile,
        trimColor: P.heartwoodMid,
        gableFillColor: P.fluoriteLight,
      });
      grid.pitchedRoof({
        x0: cx + 5,
        x1: cx + 21,
        yBase: 45,
        z0: cz + 2,
        z1: cz + 20,
        overhang: 1,
        pitchSlope: 0.60,
        ridgeAlongZ: true,
        shinglePrimary: P.verdigrisDark,
        shingleSecondary: P.verdigrisDark,
        trimColor: P.heartwoodMid,
        gableFillColor: P.fluoriteMid,
      });
      grid.fillSteppedBox(cx - 15, 47, cz - 16, cx - 10, 66, cz - 11, P.fluoriteQuoin, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 16, 66, cz - 17, cx - 9, 67, cz - 10, P.verdigrisDark, CHANNEL_PRIMARY);

      // L7..L10: Jade-teapot hanging signboard & moonstone sconces
      grid.fillSteppedBox(cx + 5, 38, cz + 21, cx + 5, 38, cz + 25, P.heartwoodDark, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 5, 34, cz + 23, cx + 5, 37, cz + 25, P.dewGlow, CHANNEL_ACCENT);
      stampMoonLanternSconce(grid, cx - 20, 31, cz + 18, 0, 1);
      stampMoonLanternSconce(grid, cx + 8, 32, cz + 20, 0, 1);
      grid.setSteppedPrimitives(54);
    },
  },

  // =========================================================================
  // 2. INTERIOR FURNISHINGS (2x PlaceableInteriorFurnishingBase, 0.028-0.032m, 900..4,200v)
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
    gridDims: [44, 58, 22],
    emissiveHex: 0xe9d5ff,
    bounds: makeBounds([44, 58, 22], 0.032, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_silk_rack_body', 'c3_eb_furn_vine_inlaid_silk_display_rack', 0, -0.72, 0, -0.36, 0.72, 1.92, 0.36, false, 'display_shelf_body'),
    ],
    interactionSockets: [
      makeInteractionSocket('sock_c3_eb_silk_rack_browse', 'c3_eb_furn_vine_inlaid_silk_display_rack', 'inspect_display_shelf', 0.68, 0.45),
    ],
    budget: makeBudget({
      category: 'furnishing',
      maxPrimitives: 96,
      declaredPrimitives: 30,
      maxVertices: 4800,
      declaredVertices: 3036,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_furnishing_wood_shared', 'voxel_eb_brocade_accent_shared'],
      voxelSizeMeters: 0.032,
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
      voxelSize: 0.032,
      purchaseCostGp: 38,
      requiresFrontAccessClearance: true,
      contributionSpec: { comfortScoreDelta: 4, displaySlotCapacity: 8, storageSlotCapacity: 2, customerSeatCapacity: 0, lightRadiusM: 0 },
      voxelPalette: { primaryHex: 0x5c422c, secondaryHex: 0x2a9d8f, accentHex: 0xd8e2dc, emissiveHex: 0xe9d5ff },
    },
    sculptVolume(grid) {
      // Carved bentwood sleigh feet, lower slatted shoe/bolt shelf & diagonal vine braces (vy = 0..8)
      grid.fillMirroredX(3, 0, 3, 6, 3, 18, P.heartwoodDark, CHANNEL_PRIMARY);
      grid.fillSteppedBox(5, 3, 5, 38, 5, 16, P.heartwoodWarm, CHANNEL_PRIMARY);
      for (let i = 0; i < 6; i += 1) {
        grid.fillMirroredX(5 + i, 5 + i, 10, 6 + i, 6 + i, 11, P.heartwoodMid, CHANNEL_PRIMARY);
      }

      // Rolled silk bolt basket & folded brocade stacks resting on lower shelf
      grid.fillSteppedBox(10, 6, 7, 18, 9, 14, P.canopyMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(25, 6, 7, 33, 8, 14, P.orchidMid, CHANNEL_ACCENT);

      // Twin living-heartwood uprights inlaid with climbing emerald vine tendrils (vy = 4..50)
      grid.fillMirroredX(4, 4, 9, 6, 50, 12, P.heartwoodMid, CHANNEL_PRIMARY);
      for (let y = 10; y <= 44; y += 6) {
        grid.fillMirroredX(3, y, 10, 3, y + 3, 11, P.canopyLeaf, CHANNEL_PRIMARY);
      }

      // Arched floral heartwood crown & moonlight orchid blossom crest (vy = 49..56)
      grid.fillSteppedBox(4, 50, 9, 39, 52, 12, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(11, 52, 9, 32, 54, 12, P.canopyMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(18, 54, 9, 25, 56, 12, P.orchidPale, CHANNEL_ACCENT);

      // Veinsilver hanging rod (vy = 45..46) + 4 vertical 1-voxel-thin draped silk brocade panels (`thinQuad`)
      grid.fillSteppedBox(6, 45, 9, 37, 46, 12, P.fluoriteMid, CHANNEL_ACCENT);
      grid.thinQuad([9, 15, 12], [16, 15, 12], [9, 45, 12], [16, 45, 12], P.verdigrisTile, CHANNEL_PRIMARY, 1);
      grid.thinQuad([9, 14, 9], [16, 14, 9], [9, 45, 9], [16, 45, 9], P.silverBrocade, CHANNEL_ACCENT, 1);
      grid.thinQuad([19, 17, 12], [25, 17, 12], [19, 45, 12], [25, 45, 12], P.orchidDeep, CHANNEL_PRIMARY, 1);
      grid.thinQuad([28, 15, 12], [35, 15, 12], [28, 45, 12], [35, 45, 12], P.orchidPale, CHANNEL_ACCENT, 1);
      grid.setSteppedPrimitives(30);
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
    gridDims: [24, 60, 24],
    emissiveHex: 0xbae6fd,
    bounds: makeBounds([24, 60, 24], 0.028, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_lamp_stand', 'c3_eb_furn_moonstone_lotus_hanging_lamp', 0, -0.33, 0, -0.33, 0.33, 1.76, 0.33, false, 'standing_lamp_body'),
    ],
    interactionSockets: [
      makeInteractionSocket('sock_c3_eb_lamp_toggle', 'c3_eb_furn_moonstone_lotus_hanging_lamp', 'toggle_lamp_glow', 0.58, 0.38),
    ],
    budget: makeBudget({
      category: 'furnishing',
      maxPrimitives: 96,
      declaredPrimitives: 24,
      maxVertices: 4800,
      declaredVertices: 1384,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_eb_furnishing_wood_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.028,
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
      voxelSize: 0.028,
      purchaseCostGp: 32,
      requiresFrontAccessClearance: false,
      contributionSpec: { comfortScoreDelta: 5, displaySlotCapacity: 0, storageSlotCapacity: 0, customerSeatCapacity: 0, lightRadiusM: 6.8 },
      voxelPalette: { primaryHex: 0x5c422c, secondaryHex: 0xf1f5f9, accentHex: 0x52b788, emissiveHex: 0xbae6fd },
    },
    sculptVolume(grid) {
      const cx = 12;
      const cz = 12;

      // Root-flared moonstone & carved heartwood pedestal grounded at vy = 0..7
      grid.fillSteppedBox(cx - 7, 0, cz - 7, cx + 6, 2, cz + 6, P.fluoriteMid, CHANNEL_PRIMARY);
      grid.clearBox(cx - 7, 0, cz - 7, cx - 6, 2, cz - 6);
      grid.clearBox(cx + 5, 0, cz - 7, cx + 6, 2, cz - 6);
      grid.clearBox(cx - 7, 0, cz + 5, cx - 6, 2, cz + 6);
      grid.clearBox(cx + 5, 0, cz + 5, cx + 6, 2, cz + 6);
      grid.fillSteppedBox(cx - 4, 3, cz - 5, cx + 3, 7, cz + 3, P.heartwoodMid, CHANNEL_PRIMARY);

      // Graceful S-curved living heartwood stem arching back (-Z) then sweeping forward (+Z, vy = 8..57)
      grid.fillSteppedBox(cx - 2, 8, cz - 5, cx + 1, 38, cz - 2, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 1, 14, cz - 1, cx, 34, cz - 1, P.canopyLeaf, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 2, 38, cz - 4, cx + 1, 50, cz + 1, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 2, 50, cz, cx + 1, 56, cz + 7, P.heartwoodWarm, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 1, 55, cz + 5, cx, 58, cz + 8, P.canopyMid, CHANNEL_PRIMARY);

      // Veinsilver suspension chain + scalloped moon-white fluorite lotus shade & glowing dew-crystal core
      grid.fillSteppedBox(cx - 1, 47, cz + 6, cx, 55, cz + 7, P.fluoriteBright, CHANNEL_PRIMARY);
      grid.hollowBox(cx - 5, 41, cz + 2, cx + 4, 45, cz + 10, 1, P.fluoriteBright, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 5, 45, cz + 2, cx + 4, 47, cz + 10, P.fluoriteLight, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 3, 37, cz + 4, cx + 2, 45, cz + 8, P.moonlightPale, CHANNEL_ACCENT);
      grid.fillSteppedBox(cx - 1, 34, cz + 5, cx, 37, cz + 7, P.orchidPale, CHANNEL_ACCENT);
      grid.setSteppedPrimitives(24);
    },
  },

  // =========================================================================
  // 3. CULTURAL GARMENTS (2x IsekaiRelicAndGuildArtifactBase, 0.020-0.024m, 650..2,400v)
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
    gridDims: [28, 42, 16],
    emissiveHex: 0xe2e8f0,
    bounds: makeBounds([28, 42, 16], 0.026, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_mantle_drape', 'c3_eb_garment_silverleaf_evening_mantle', 0, -0.364, 0, -0.208, 0.364, 1.092, 0.208, true, 'garment_bounds'),
    ],
    budget: makeBudget({
      category: 'garment',
      maxPrimitives: 84,
      declaredPrimitives: 18,
      maxVertices: 4200,
      declaredVertices: 1312,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_brocade_cloth_shared', 'voxel_eb_silver_trim_shared'],
      voxelSizeMeters: 0.026,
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
      const cx = 14;

      // 1-voxel-thin (`sculptThinMembrane` via `thinQuad`, `thickness: 1`) swallowtail emerald mantle panels grounded at vy = 0
      grid.thinQuad([4, 0, 4], [12, 5, 4], [5, 33, 4], [13, 33, 4], P.canopyMid, CHANNEL_PRIMARY, 1);
      grid.thinQuad([16, 5, 4], [23, 0, 4], [15, 33, 4], [22, 33, 4], P.canopyMid, CHANNEL_PRIMARY, 1);
      grid.thinQuad([12, 5, 4], [16, 5, 4], [12, 33, 4], [16, 33, 4], P.canopyLeaf, CHANNEL_PRIMARY, 1);

      // Crisp 1-voxel silverleaf hem border & central moonwoven leaf-vein spine
      grid.fillMirroredX(4, 0, 4, 7, 2, 4, P.silverBrocade, CHANNEL_ACCENT);
      grid.fillSteppedBox(cx - 1, 6, 3, cx, 32, 4, P.fluoriteMid, CHANNEL_ACCENT);

      // Draped dark-canopy shoulder capelet & twin faceted veinsilver leaf clasps (vy = 32..40)
      grid.hollowBox(4, 32, 4, 23, 38, 12, 2, P.canopyDeep, CHANNEL_PRIMARY);
      grid.clearBox(9, 32, 9, 18, 38, 13);
      grid.hollowBox(7, 38, 5, 20, 40, 11, 2, P.canopyLeaf, CHANNEL_PRIMARY);
      grid.clearBox(10, 38, 8, 17, 40, 12);
      grid.fillMirroredX(6, 35, 12, 8, 37, 13, P.fluoriteBright, CHANNEL_ACCENT);
      grid.setSteppedPrimitives(18);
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
    gridDims: [22, 18, 20],
    emissiveHex: 0xc084fc,
    bounds: makeBounds([22, 18, 20], 0.020, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_diadem_crown', 'c3_eb_garment_antler_blossom_diadem', 0, -0.22, 0, -0.20, 0.22, 0.36, 0.20, true, 'headwear_bounds'),
    ],
    budget: makeBudget({
      category: 'garment',
      maxPrimitives: 84,
      declaredPrimitives: 18,
      maxVertices: 4200,
      declaredVertices: 1592,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_silver_trim_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.020,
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
      // Trailing 1-voxel-thin silk ribbons grounded at vy = 0..4 (`thinQuad`) + delicate veinsilver circlet ring (vy = 3..5)
      grid.thinQuad([7, 0, 2], [9, 0, 2], [7, 4, 3], [9, 4, 3], P.orchidPale, CHANNEL_ACCENT, 1);
      grid.thinQuad([12, 0, 2], [14, 0, 2], [12, 4, 3], [14, 4, 3], P.orchidPale, CHANNEL_ACCENT, 1);
      grid.hollowBox(4, 3, 3, 17, 5, 16, 1, P.fluoriteMid, CHANNEL_PRIMARY);

      // Forehead V-shaped silver filigree crest & faceted emerald dewdrop jewel (+Z)
      grid.fillSteppedBox(9, 4, 16, 12, 8, 17, P.fluoriteBright, CHANNEL_PRIMARY);
      grid.fillSteppedBox(10, 5, 17, 11, 7, 18, P.dewEmerald, CHANNEL_ACCENT);

      // Twin branching spirit-deer veinsilver antler boughs & blooming moonlight-orchid petals (vy = 6..16)
      grid.fillMirroredX(3, 5, 11, 4, 11, 13, P.fluoriteLight, CHANNEL_PRIMARY);
      grid.fillMirroredX(2, 10, 9, 3, 16, 11, P.fluoriteBright, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 10, 13, 5, 14, 15, P.fluoriteMid, CHANNEL_PRIMARY);
      grid.fillMirroredX(1, 13, 7, 2, 16, 9, P.fluoriteBright, CHANNEL_PRIMARY);
      grid.fillMirroredX(3, 7, 13, 4, 9, 14, P.orchidMid, CHANNEL_ACCENT);
      grid.fillMirroredX(1, 11, 10, 2, 13, 11, P.orchidPale, CHANNEL_ACCENT);
      grid.setSteppedPrimitives(18);
    },
  },

  // =========================================================================
  // 4. WEAPON & MUSICAL INSTRUMENT (2x IsekaiRelicAndGuildArtifactBase, 0.015-0.016m, 800..2,600v)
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
    gridDims: [18, 66, 10],
    emissiveHex: 0x7dd3fc,
    bounds: makeBounds([18, 66, 10], 0.016, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_leafblade_box', 'c3_eb_wep_moonbeam_twin_leafblade', 0, -0.144, 0, -0.08, 0.144, 1.056, 0.08, true, 'weapon_clearance'),
    ],
    attachmentProfile: Object.freeze({
      primarySocket: 'grip.R',
      primaryGrip: makeSocketTransform('grip.R', 'hand.R', 0, 0.15, 0, false),
      stowSocket: 'belt.L',
      stowGrip: makeSocketTransform('belt.L', 'pelvis', -0.18, -0.05, 0.02, false),
      inheritScale: false,
      clearanceShapes: Object.freeze([
        makeAabbCollider('col_c3_eb_leafblade_attach', 'c3_eb_wep_moonbeam_twin_leafblade', 0, -0.144, 0, -0.08, 0.144, 1.056, 0.08, true, 'weapon_clearance'),
      ]),
      exclusiveChannels: Object.freeze(['HAND_R']),
    }),
    budget: makeBudget({
      category: 'weapon_tool',
      maxPrimitives: 64,
      declaredPrimitives: 14,
      maxVertices: 3000,
      declaredVertices: 1028,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_silver_trim_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.016,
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
      const cx = 9;
      const cz = 5;

      // Dewdrop emerald pommel grounded at vy = 0..3 & vine-wrapped heartwood grip (vy = 4..14)
      grid.fillSteppedBox(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, P.dewEmerald, CHANNEL_ACCENT);
      grid.fillSteppedBox(cx - 1, 3, cz - 1, cx + 1, 14, cz + 1, P.heartwoodMid, CHANNEL_PRIMARY);
      for (const gy of [5, 9, 12]) {
        grid.fillSteppedBox(cx - 2, gy, cz - 1, cx + 2, gy, cz + 1, P.canopyLeaf, CHANNEL_PRIMARY);
      }

      // Swept verdigris-and-silver leaf-arch crossguard & knuckle-bow (vy = 4..18)
      grid.fillSteppedBox(cx - 6, 14, cz - 1, cx + 6, 16, cz + 1, P.verdigrisTile, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 7, 16, cz - 1, cx - 5, 19, cz + 1, P.canopySprout, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 4, 4, cz, cx + 6, 14, cz, P.canopySprout, CHANNEL_PRIMARY);
      grid.clearBox(cx + 2, 5, cz - 1, cx + 4, 13, cz + 1);

      // True V2 `sculptTaperedBlade` leafblade (vy = 16..64) with diamond spine, 1-vox silver edges & glowing fuller
      grid.taperedBlade({
        cx,
        cz,
        yStart: 16,
        yTip: 64,
        baseHalfW: 3,
        edgeColor: P.fluoriteBright,
        coreColor: P.fluoriteQuoin,
        fullerColor: P.moonlightBlue,
        channel: CHANNEL_PRIMARY,
      });
      grid.fillSteppedBox(cx, 19, cz - 1, cx, 52, cz + 1, P.moonlightBlue, CHANNEL_ACCENT);
      grid.setSteppedPrimitives(14);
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
    gridDims: [24, 26, 12],
    emissiveHex: 0xa7f3d0,
    bounds: makeBounds([24, 26, 12], 0.015, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_pan_flute_box', 'c3_eb_inst_elderwood_pan_flute', 0, -0.18, 0, -0.09, 0.18, 0.39, 0.09, true, 'instrument_clearance'),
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
        makeAabbCollider('col_c3_eb_pan_flute_attach', 'c3_eb_inst_elderwood_pan_flute', 0, -0.18, 0, -0.09, 0.18, 0.39, 0.09, true, 'instrument_clearance'),
      ]),
      exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    }),
    budget: makeBudget({
      category: 'weapon_tool',
      maxPrimitives: 64,
      declaredPrimitives: 20,
      maxVertices: 3000,
      declaredVertices: 1712,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_furnishing_wood_shared', 'voxel_eb_silver_trim_shared'],
      voxelSizeMeters: 0.015,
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
      // Carved moonstone & heartwood display cradle grounded at vy = 0..3
      grid.fillSteppedBox(2, 0, 3, 21, 2, 8, P.heartwoodDark, CHANNEL_PRIMARY);
      grid.fillSteppedBox(3, 2, 4, 8, 5, 7, P.fluoriteMid, CHANNEL_ACCENT);

      // 8 graduated elderwood reed pipes (2 voxels wide each, subtle slight curve in Z)
      for (let i = 0; i < 8; i += 1) {
        const px = 3 + i * 2;
        const y0 = 2 + Math.floor(i * 1.4);
        const zOff = (i === 0 || i === 7) ? 6 : 5;
        const woodHex = i % 2 === 0 ? P.elderwoodLight : P.heartwoodWarm;
        grid.fillSteppedBox(px, y0, zOff, px + 1, 24, zOff + 1, woodHex, CHANNEL_PRIMARY);
        grid.setVoxel(px, 24, zOff, P.heartwoodDark, CHANNEL_PRIMARY);
      }

      // Twin veinsilver leaf-filigree binding straps & hanging 1-voxel emerald silk tassel
      grid.fillSteppedBox(2, 15, 4, 19, 17, 8, P.fluoriteBright, CHANNEL_ACCENT);
      grid.fillSteppedBox(2, 10, 4, 14, 11, 8, P.verdigrisTile, CHANNEL_PRIMARY);
      grid.thinQuad([19, 4, 6], [21, 4, 6], [19, 15, 6], [21, 15, 6], P.dewEmerald, CHANNEL_ACCENT, 1);
      grid.setSteppedPrimitives(20);
    },
  },

  // =========================================================================
  // 5. FOREST BANQUET DISHES & TABLEWARE (2x MonsterCulinaryIngredientAndDishBase, 1 DC, <= 2,200v)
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
    gridDims: [22, 13, 22],
    bounds: makeBounds([22, 13, 22], 0.015, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_broth_bowl', 'c3_eb_dish_chanterelle_blossom_clear_broth', 0, -0.165, 0, -0.165, 0.165, 0.195, 0.165, false, 'tableware_dish'),
    ],
    budget: makeBudget({
      category: 'dish_tableware',
      maxPrimitives: 48,
      declaredPrimitives: 14,
      maxVertices: 2400,
      declaredVertices: 1028,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_eb_tableware_dish_shared'],
      voxelSizeMeters: 0.015,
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
      const cx = 11;
      const cz = 11;

      // Carved emerald-leaf bentwood coaster & footed white-jade scalloped lotus bowl (vy = 0..9, 1 DC!)
      grid.fillSteppedBox(cx - 8, 0, cz - 8, cx + 8, 0, cz + 8, P.canopyDeep, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 4, 1, cz - 4, cx + 4, 2, cz + 4, P.fluoriteMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 7, 3, cz - 7, cx + 7, 5, cz + 7, P.fluoriteBright, CHANNEL_PRIMARY);
      grid.hollowBox(cx - 8, 6, cz - 8, cx + 8, 8, cz + 8, 1, P.fluoriteLight, CHANNEL_PRIMARY);

      // Shimmering dew-emerald clear broth surface (vy = 6..7)
      grid.fillSteppedBox(cx - 7, 6, cz - 7, cx + 7, 7, cz + 7, P.dewGlow, CHANNEL_PRIMARY);

      // Sculpted golden chanterelle mushrooms, floating moon-orchid petals, herb leaf & white-jade spoon
      grid.fillSteppedBox(cx - 4, 8, cz - 3, cx - 1, 9, cz, P.amberHoney, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 2, 8, cz + 1, cx + 5, 9, cz + 4, P.tartCrust, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 1, 8, cz - 5, cx + 4, 9, cz - 3, P.orchidMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 5, 8, cz + 3, cx - 2, 8, cz + 5, P.canopySprout, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 5, 8, cz - 2, cx + 9, 10, cz - 1, P.fluoriteBright, CHANNEL_PRIMARY);
      grid.setSteppedPrimitives(14);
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
    gridDims: [24, 11, 20],
    bounds: makeBounds([24, 11, 20], 0.015, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_tart_platter', 'c3_eb_dish_honeyed_pinecone_berry_tart', 0, -0.18, 0, -0.15, 0.18, 0.165, 0.15, false, 'tableware_dish'),
    ],
    budget: makeBudget({
      category: 'dish_tableware',
      maxPrimitives: 48,
      declaredPrimitives: 16,
      maxVertices: 2400,
      declaredVertices: 1148,
      maxDrawCalls: 1,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_eb_tableware_dish_shared'],
      voxelSizeMeters: 0.015,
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
      const cx = 12;
      const cz = 10;

      // Tapered leaf-shaped bentwood & emerald-glazed tea platter grounded at vy = 0..2 (1 DC!)
      grid.fillSteppedBox(cx - 8, 0, cz - 6, cx + 8, 1, cz + 6, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 9, 1, cz - 7, cx + 9, 1, cz + 7, P.canopyMid, CHANNEL_PRIMARY);
      grid.hollowBox(cx - 9, 2, cz - 7, cx + 9, 2, cz + 7, 1, P.canopyMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 11, 1, cz - 1, cx - 9, 2, cz + 1, P.heartwoodDark, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx + 9, 1, cz - 2, cx + 10, 2, cz + 2, P.canopyLeaf, CHANNEL_PRIMARY);

      // Fluted golden-baked shortcrust tart shell (vy = 2..5)
      grid.fillSteppedBox(cx - 6, 2, cz - 5, cx + 6, 3, cz + 5, P.tartCrust, CHANNEL_PRIMARY);
      grid.hollowBox(cx - 6, 4, cz - 5, cx + 6, 5, cz + 5, 1, P.amberHoney, CHANNEL_PRIMARY);

      // Wild blueberry compote filling, honey glaze ribbons, roasted pine nuts & emerald mint sprig (vy = 4..8)
      grid.fillSteppedBox(cx - 5, 4, cz - 4, cx + 5, 6, cz + 4, P.berryIndigo, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 4, 7, cz - 1, cx + 4, 7, cz, P.amberHoney, CHANNEL_PRIMARY);
      for (const [px, pz] of [
        [cx - 3, cz - 3],
        [cx + 2, cz - 3],
        [cx - 2, cz + 2],
        [cx + 3, cz + 2],
      ]) {
        grid.fillSteppedBox(px, 7, pz, px + 1, 8, pz + 1, P.pineNutCream, CHANNEL_PRIMARY);
      }
      grid.fillSteppedBox(cx - 1, 8, cz - 1, cx + 1, 9, cz + 1, P.dewEmerald, CHANNEL_PRIMARY);
      grid.setSteppedPrimitives(16);
    },
  },

  // =========================================================================
  // 6. SACRED S-RANK RELIC (800..2,600v) & PLAIN SONGBIRD FAUNA (1,800..4,800v)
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
    gridDims: [20, 32, 20],
    emissiveHex: 0x6ee7b7,
    bounds: makeBounds([20, 32, 20], 0.018, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_seed_lantern', 'c3_eb_relic_ancient_bough_seed_lantern', 0, -0.18, 0, -0.18, 0.18, 0.576, 0.18, false, 'sacred_relic_lantern'),
    ],
    budget: makeBudget({
      category: 'relic',
      maxPrimitives: 72,
      declaredPrimitives: 20,
      maxVertices: 3600,
      declaredVertices: 2248,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_silver_trim_shared', 'voxel_eb_moonlight_accent_shared'],
      voxelSizeMeters: 0.018,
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
      const cx = 10;
      const cz = 10;

      // Intertwined veinsilver & heartwood root pedestal grounded at vy = 0..5
      grid.fillSteppedBox(cx - 7, 0, cz - 7, cx + 6, 2, cz + 6, P.fluoriteMid, CHANNEL_PRIMARY);
      grid.clearBox(cx - 7, 0, cz - 7, cx - 6, 2, cz - 6);
      grid.clearBox(cx + 5, 0, cz - 7, cx + 6, 2, cz - 6);
      grid.clearBox(cx - 7, 0, cz + 5, cx - 6, 2, cz + 6);
      grid.clearBox(cx + 5, 0, cz + 5, cx + 6, 2, cz + 6);
      grid.fillSteppedBox(cx - 6, 3, cz - 6, cx + 5, 5, cz + 5, P.heartwoodMid, CHANNEL_PRIMARY);

      // Four arched living-wood & veinsilver lantern ribs (vy = 6..21)
      grid.hollowBox(4, 13, 4, 15, 14, 15, 1, P.fluoriteBright, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 6, 4, 5, 21, 5, P.fluoriteLight, CHANNEL_PRIMARY);
      grid.fillMirroredX(4, 6, 14, 5, 21, 15, P.canopyMid, CHANNEL_PRIMARY);

      // Rooted emerald calyx cradling the radiant Firstseed crystal core (vy = 6..18)
      grid.fillSteppedBox(cx - 2, 6, cz - 2, cx + 1, 9, cz + 1, P.canopyLeaf, CHANNEL_PRIMARY);
      grid.ellipsoid(cx - 0.5, 13, cz - 0.5, 3.2, 4.5, 3.2, (_x, y) =>
        (y >= 14 ? P.sunCore : P.dewGlow),
      CHANNEL_ACCENT);

      // Mossy verdigris scale-leaf pagoda crown & veinsilver bail handle ring (vy = 21..30)
      grid.fillSteppedBox(cx - 7, 21, cz - 7, cx + 6, 22, cz + 6, P.verdigrisTile, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 5, 23, cz - 5, cx + 4, 25, cz + 4, P.verdigrisDark, CHANNEL_PRIMARY);
      grid.fillSteppedBox(cx - 2, 26, cz - 2, cx + 1, 27, cz + 1, P.orchidMid, CHANNEL_ACCENT);
      grid.hollowBox(cx - 3, 27, cz - 1, cx + 2, 30, cz, 1, P.fluoriteBright, CHANNEL_PRIMARY);
      grid.setSteppedPrimitives(20);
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
    gridDims: [24, 28, 30],
    emissiveHex: 0xf8fafc,
    bounds: makeBounds([24, 28, 30], 0.014, 0),
    colliders: [
      makeAabbCollider('col_c3_eb_songbird_body', 'c3_eb_fauna_silver_crest_songbird', 0, -0.12, 0, -0.15, 0.12, 0.34, 0.15, false, 'fauna_hitbox'),
    ],
    creatureMeta: Object.freeze({
      rigCategory: 'avian',
      sizeTier: 'tiny_critter',
      voxelSizeMeters: 0.014,
      sockets: Object.freeze([
        makeSocketTransform('head', 'head', 0, 0.24, 0.08, true),
        makeSocketTransform('back.high', 'spine', 0, 0.17, 0.0, true),
      ]),
      colliders: Object.freeze([
        makeAabbCollider('col_c3_eb_songbird_meta', 'c3_eb_fauna_silver_crest_songbird', 0, -0.12, 0, -0.15, 0.12, 0.34, 0.15, false, 'fauna_hitbox'),
      ]),
      plainNamingVerified: true,
      animateStates: Object.freeze(['idle', 'perch', 'sing', 'roam', 'flush_fly']),
    }),
    budget: makeBudget({
      category: 'fauna',
      maxPrimitives: 120,
      declaredPrimitives: 24,
      maxVertices: 6000,
      declaredVertices: 4180,
      maxDrawCalls: 3,
      declaredDrawCalls: 2,
      sharedMaterialKeys: ['voxel_eb_fauna_plumage_shared', 'voxel_eb_silver_trim_shared'],
      voxelSizeMeters: 0.014,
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
      bodySizeM: 0.24,
      rigCategory: 'avian',
      voxelSize: 0.014,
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
      const cx = 12;

      // Grounded mossy flowering heartwood perch bough (vy = 0..4) with emerald leaves & violet orchid blossom
      grid.fillSteppedBox(3, 0, 12, 20, 2, 15, P.heartwoodDark, CHANNEL_PRIMARY);
      grid.fillSteppedBox(2, 2, 13, 21, 3, 16, P.heartwoodMid, CHANNEL_PRIMARY);
      grid.fillSteppedBox(4, 3, 15, 7, 4, 18, P.canopySprout, CHANNEL_PRIMARY);
      grid.fillSteppedBox(17, 3, 11, 20, 5, 14, P.orchidMid, CHANNEL_ACCENT);
      grid.setVoxel(18, 5, 12, P.orchidPale, CHANNEL_ACCENT);

      // Articulated slender slate-silver avian talons & tibiotarsus legs gripping the bough (vy = 2..8)
      for (const lx of [cx - 3, cx + 2]) {
        grid.fillSteppedBox(lx, 2, 12, lx + 1, 4, 17, P.slateTalon, CHANNEL_ACCENT);
        grid.fillSteppedBox(lx, 4, 14, lx + 1, 8, 15, P.slateTalon, CHANNEL_ACCENT);
      }

      // Plump songbird torso (`ellipsoid`): moon-cream breast, warm buff underbelly & moss-emerald dorsal mantle (vy = 7..17)
      grid.ellipsoid(cx - 0.5, 12.5, 15, 5.2, 5.0, 6.8, (x, y, z) => {
        if (y >= 14 && z <= 18) return P.canopyLeaf;
        if (y >= 12 && Math.abs(x - (cx - 0.5)) >= 3.6) return P.verdigrisTile;
        if (y <= 9.5) return P.pineNutCream;
        return P.fluoriteLight;
      }, CHANNEL_PRIMARY);

      // Layered 1-voxel-thin folded teal & silver-edged wing feathers (`thinQuad`, `thickness: 1`)
      grid.thinQuad([6, 9, 8], [6, 13, 8], [7, 11, 19], [7, 15, 19], P.verdigrisTile, CHANNEL_PRIMARY, 1);
      grid.thinQuad([17, 9, 8], [17, 13, 8], [16, 11, 19], [16, 15, 19], P.verdigrisTile, CHANNEL_PRIMARY, 1);
      grid.fillMirroredX(6, 10, 9, 6, 11, 17, P.fluoriteBright, CHANNEL_ACCENT);

      // Long 1-voxel-thin forked swallowtail feathers (`thinQuad`, z = 1..10)
      grid.thinQuad([9, 10, 1], [11, 11, 9], [10, 12, 2], [11, 13, 10], P.canopyDeep, CHANNEL_PRIMARY, 1);
      grid.thinQuad([12, 11, 9], [14, 10, 1], [12, 13, 10], [13, 12, 2], P.canopyDeep, CHANNEL_PRIMARY, 1);
      grid.fillMirroredX(9, 11, 1, 10, 12, 3, P.silverBrocade, CHANNEL_ACCENT);

      // Rounded emerald head, obsidian eyes with white eye-ring, tapered song-beak & 3-plume silver crest (vy = 15..26)
      grid.ellipsoid(cx - 0.5, 18.5, 20.5, 3.8, 3.6, 4.0, (_x, y, z) =>
        (y <= 17.5 && z >= 21 ? P.fluoriteLight : P.canopySprout),
      CHANNEL_PRIMARY);
      grid.setVoxel(8, 19, 22, P.obsidianEye, CHANNEL_ACCENT);
      grid.setVoxel(15, 19, 22, P.obsidianEye, CHANNEL_ACCENT);
      grid.setVoxel(8, 20, 21, P.fluoriteBright, CHANNEL_ACCENT);
      grid.setVoxel(15, 20, 21, P.fluoriteBright, CHANNEL_ACCENT);

      // Tapered song-beak (+Z)
      grid.fillSteppedBox(11, 18, 24, 12, 19, 26, P.slateTalon, CHANNEL_ACCENT);
      grid.setVoxel(11, 18, 27, P.obsidianEye, CHANNEL_ACCENT);

      // Upright 3-plume silver feather crest sweeping back (`vy = 21..26`)
      grid.thinQuad([11, 21, 18], [12, 21, 21], [11, 26, 15], [12, 25, 19], P.fluoriteBright, CHANNEL_ACCENT, 1);
      grid.setVoxel(11, 26, 15, P.moonlightPale, CHANNEL_ACCENT);
      grid.setSteppedPrimitives(24);
    },
  },
]);
