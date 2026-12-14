/**
 * @file src/content/packs/subterranean/strataDefinitions.js
 * Canonical 12 subterranean biome wonder specifications spanning Strata 1 to 6
 * for Track C pack_c1_subterranean_six_strata (C1-03).
 */

import {
  deterministicRoll01,
  hashSeedString32,
  SUBTERRANEAN_STRATUM_IDS,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  CHANNEL_EMISSIVE,
  CHANNEL_ROCK,
  sculptGroundedCavernArchWithStalactites,
  sculptHydrothermalChimney,
  sculptKarstTerraceBase,
  sculptSteppedGiantMushroom,
  sculptSteppedPrismaticCrystal,
  sculptSteppedStalagmite,
  SHARED_EMISSIVE_MATERIAL_KEY,
  SHARED_ROCK_MATERIAL_KEY,
  SUBTERRANEAN_VOXEL_SIZE_M,
} from './voxelSubterraneanMesher.js';

function makeAabbCollider(id, ownerId, floorId, minX, minY, minZ, maxX, maxY, maxZ, isTrigger = false, tag = 'solid_strata') {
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

function makeBiomeBudget(declaredPrimitives, declaredVertices, declaredDrawCalls = 2) {
  return Object.freeze({
    category: 'biome_wonder',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 240,
    declaredPrimitives,
    maxVertices: 18000,
    declaredVertices,
    maxDrawCalls: 4,
    declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([
      SHARED_ROCK_MATERIAL_KEY,
      SHARED_EMISSIVE_MATERIAL_KEY,
    ]),
    instanced: false,
    voxelSizeMeters: SUBTERRANEAN_VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function makeBiomeIconRecipe(id, azimuthDeg = 38, elevationDeg = 28) {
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
    primaryMaterialIds: Object.freeze([SHARED_ROCK_MATERIAL_KEY]),
    secondaryMaterialIds: Object.freeze([SHARED_EMISSIVE_MATERIAL_KEY]),
    fixedMaterialIds: Object.freeze([SHARED_ROCK_MATERIAL_KEY]),
  });
}

export const SUBTERRANEAN_STRATA_SPECS = Object.freeze([
  // =========================================================================
  // STRATUM 1: Sunlit Sinkhole & Ivy Skylight Colonnade
  // =========================================================================
  {
    id: 'c1_sub_s1_sunlit_sinkhole_meadow',
    name: '天光漏斗陷落草甸遗迹',
    nameEn: 'Sunlit Sinkhole Ruin Meadow',
    lore: '地表岩盖坍塌形成的漏斗状天窗将正午暖阳投射至第一层地底，碎裂的古矮人灰岩残垣之间铺满耐阴牧草与浅黄野花，清冽渗水在阶地低洼处汇成浅潭。',
    stratumIndex: 1,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_1_SUNLIT_RUIN_MEADOW,
    polityId: 'commonwealth_copperanvil',
    nominalDepthBelowSurfaceM: -19.0,
    tags: ['subterranean', 'stratum_1', 'sinkhole_meadow', 'sunlit_ruin', 'commonwealth_copperanvil'],
    gridDims: [36, 30, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 6.6, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s1_sinkhole_base', 'c1_sub_s1_sunlit_sinkhole_meadow', -1, -3.96, 0, -3.96, 3.96, 1.54, 3.96, false, 'meadow_terrace'),
      makeAabbCollider('col_c1_sub_s1_sinkhole_west_ruin', 'c1_sub_s1_sunlit_sinkhole_meadow', -1, -3.08, 1.1, -1.98, -1.54, 5.28, 1.98, false, 'ruined_ashlar_pier'),
      makeAabbCollider('col_c1_sub_s1_sinkhole_east_ruin', 'c1_sub_s1_sunlit_sinkhole_meadow', -1, 1.54, 1.1, -1.98, 3.08, 4.62, 1.98, false, 'ruined_ashlar_pier'),
      makeAabbCollider('col_c1_sub_s1_sinkhole_sunbeam', 'c1_sub_s1_sunlit_sinkhole_meadow', -1, -1.32, 0.88, -1.32, 1.32, 6.38, 1.32, true, 'skylight_shaft_zone'),
    ],
    budget: makeBiomeBudget(84, 13200, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s1_sunlit_sinkhole_meadow', 36, 30),
    elevationRange: [-23.0, -14.0],
    moistureRange: [0.46, 0.78],
    temperatureRange: [0.48, 0.66],
    topTurfPalette: [0x5c8a28, 0x6a994e, 0x84a942],
    subSoilPalette: [0x5c4636, 0x4b382a],
    cliffStrataPalette: [0x7d776f, 0x68625b, 0x918a80],
    weatherPreference: 'summer_sunlit_pollen',
    ambientMood: 'sunlit_subterranean_meadow',
    floraTypes: ['shade_clover', 'sinkhole_buttercup', 'hanging_fern'],
    terrainMorphology: {
      baseFloorY: -19.0,
      ceilingSpanM: 28.0,
      hillAmplitudeM: 3.6,
      terraceStepHeightM: 1.2,
      terraceBlendWeight: 0.34,
      stalactiteDensity: 0.18,
      riverChannelWidthM: 3.8,
      riverDepthM: 1.1,
      waterSurfaceOffsetM: -0.55,
      sunkenLakeThreshold: 0.24,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'skylight_shafts',
      skylightShaftProbability: 0.84,
      skylightWarmHex: 0xf5e8c8,
      bioColdPrimaryHex: 0x67b59e,
      bioColdSecondaryHex: 0x7a9ec2,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.56,
      fogHex: 0x33443c,
      fogDensity: 0.008,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.86,
      mossAndFernWeight: 0.74,
      giantMushroomWeight: 0.14,
      stalagmiteWeight: 0.22,
      springWaterWeight: 0.58,
      sunkenReedWeight: 0.42,
      thermalVentWeight: 0.0,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s1_meadow_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 3,
        terraceAmplitudeVoxels: 4,
        terraceStepVoxels: 2,
        rockPalette: [0x6e685f, 0x7d776e, 0x5c564f],
        topPalette: [0x5c8a28, 0x6a994e, 0x7ca942],
        channelMode: 'none',
      });

      // Central sunken clear spring basin
      grid.fillSteppedBox(13, 1, 13, 22, 2, 22, 0x5b554d, CHANNEL_ROCK);
      grid.fillSteppedBox(14, 2, 14, 21, 3, 21, 0x56cfe1, CHANNEL_EMISSIVE);

      // Broken dwarven ashlar archway & ruined terrace walls
      grid.fillSteppedBox(6, 3, 11, 10, 21, 15, 0x8d867c, CHANNEL_ROCK);
      grid.fillSteppedBox(6, 21, 11, 13, 23, 15, 0x9c958a, CHANNEL_ROCK);
      grid.fillSteppedBox(25, 3, 11, 29, 18, 15, 0x857e74, CHANNEL_ROCK);
      grid.fillSteppedBox(22, 18, 11, 29, 20, 15, 0x948d82, CHANNEL_ROCK);

      // Moss caps & hanging turf blocks connected to broken arch piers
      grid.fillSteppedBox(6, 24, 11, 12, 24, 15, 0x4f772d, CHANNEL_ROCK);
      grid.fillSteppedBox(23, 21, 11, 29, 21, 15, 0x5c8a28, CHANNEL_ROCK);
      grid.fillSteppedBox(12, 17, 12, 12, 20, 13, 0x3f6212, CHANNEL_ROCK);
      grid.fillSteppedBox(22, 15, 13, 22, 17, 14, 0x3f6212, CHANNEL_ROCK);

      // Stepped sinkhole rim boulders & blooming golden sunlit wildflowers
      for (let i = 0; i < 14; i += 1) {
        const fx = 4 + Math.floor(deterministicRoll01(s, i * 3 + 1) * 27);
        const fz = 4 + Math.floor(deterministicRoll01(s, i * 3 + 2) * 27);
        if (fx >= 13 && fx <= 22 && fz >= 13 && fz <= 22) continue;
        grid.fillSteppedBox(fx, 4, fz, fx + 1, 6, fz + 1, 0x4d7c0f, CHANNEL_ROCK);
        grid.fillSteppedBox(fx, 7, fz, fx, 7, fz, i % 2 === 0 ? 0xfacc15 : 0xfef08a, CHANNEL_EMISSIVE);
      }

      // Sunlit shrine milestone & warm skylight pollen motes anchored above spring rim
      grid.fillSteppedBox(17, 3, 24, 19, 11, 26, 0x9a9286, CHANNEL_ROCK);
      grid.fillSteppedBox(18, 12, 25, 18, 14, 25, 0xfef3c7, CHANNEL_EMISSIVE);
      grid.fillSteppedBox(17, 3, 9, 18, 6, 10, 0x7c756b, CHANNEL_ROCK);
      grid.fillSteppedBox(17, 7, 9, 18, 7, 10, 0xfde68a, CHANNEL_EMISSIVE);
    },
  },

  {
    id: 'c1_sub_s1_ivy_colonnade_shaft',
    name: '垂藤天井古石柱廊',
    nameEn: 'Ivy Colonnade Skylight Shaft',
    lore: '沿着垂直裂隙构筑的星院古石柱廊深嵌于第一层岩壁，常春垂藤顺着方石立柱自采光天井垂落，苔痕斑驳的石阶下方回荡着细密水滴声。',
    stratumIndex: 1,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_1_SUNLIT_RUIN_MEADOW,
    polityId: 'neutral_astral_monastic_order',
    nominalDepthBelowSurfaceM: -25.0,
    tags: ['subterranean', 'stratum_1', 'ivy_colonnade', 'skylight_shaft', 'neutral_astral_monastic_order'],
    gridDims: [36, 34, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 7.48, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s1_colonnade_floor', 'c1_sub_s1_ivy_colonnade_shaft', -1, -3.96, 0, -3.96, 3.96, 1.32, 3.96, false, 'flagstone_terrace'),
      makeAabbCollider('col_c1_sub_s1_colonnade_west_row', 'c1_sub_s1_ivy_colonnade_shaft', -1, -2.86, 0.88, -3.3, -1.76, 6.82, 3.3, false, 'west_stone_colonnade'),
      makeAabbCollider('col_c1_sub_s1_colonnade_east_row', 'c1_sub_s1_ivy_colonnade_shaft', -1, 1.76, 0.88, -3.3, 2.86, 6.82, 3.3, false, 'east_stone_colonnade'),
      makeAabbCollider('col_c1_sub_s1_colonnade_well', 'c1_sub_s1_ivy_colonnade_shaft', -1, -1.1, 0.66, -1.1, 1.1, 3.3, 1.1, true, 'astral_dew_basin'),
    ],
    budget: makeBiomeBudget(96, 14400, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s1_ivy_colonnade_shaft', 42, 27),
    elevationRange: [-28.0, -18.0],
    moistureRange: [0.52, 0.82],
    temperatureRange: [0.45, 0.62],
    topTurfPalette: [0x4a7c59, 0x3f6b4e, 0x658e52],
    subSoilPalette: [0x4c463f, 0x3c3731],
    cliffStrataPalette: [0x828489, 0x6b6d72, 0x989aa0],
    weatherPreference: 'spring_sakura_breeze',
    ambientMood: 'monastic_skylight_echo',
    floraTypes: ['hanging_ivy', 'pillar_moss', 'silver_dew_fern'],
    terrainMorphology: {
      baseFloorY: -25.0,
      ceilingSpanM: 26.0,
      hillAmplitudeM: 4.1,
      terraceStepHeightM: 1.4,
      terraceBlendWeight: 0.56,
      stalactiteDensity: 0.25,
      riverChannelWidthM: 3.2,
      riverDepthM: 1.25,
      waterSurfaceOffsetM: -0.6,
      sunkenLakeThreshold: 0.18,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'skylight_shafts',
      skylightShaftProbability: 0.72,
      skylightWarmHex: 0xede2c4,
      bioColdPrimaryHex: 0x5da899,
      bioColdSecondaryHex: 0x6f8fb8,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.48,
      fogHex: 0x2c3b38,
      fogDensity: 0.01,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.64,
      mossAndFernWeight: 0.88,
      giantMushroomWeight: 0.18,
      stalagmiteWeight: 0.3,
      springWaterWeight: 0.46,
      sunkenReedWeight: 0.28,
      thermalVentWeight: 0.0,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s1_colonnade_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 3,
        terraceAmplitudeVoxels: 2,
        terraceStepVoxels: 1,
        rockPalette: [0x67696e, 0x787a80, 0x54565b],
        topPalette: [0x83868c, 0x527946, 0x74777d],
        channelMode: 'none',
      });

      // Stepped processional stone stair & central astral dew font
      grid.fillSteppedBox(11, 3, 4, 24, 4, 31, 0x8e9196, CHANNEL_ROCK);
      grid.fillSteppedBox(15, 4, 15, 20, 6, 20, 0xa1a4aa, CHANNEL_ROCK);
      grid.fillSteppedBox(16, 6, 16, 19, 7, 19, 0x7dd3fc, CHANNEL_EMISSIVE);

      // Twin colonnade rows (3 west + 3 east square pillars) + continuous top entablature beams
      const zPillars = [6, 17, 28];
      for (let i = 0; i < zPillars.length; i += 1) {
        const pz = zPillars[i];
        // West pillar
        grid.fillSteppedBox(5, 3, pz - 2, 9, 5, pz + 2, 0x7b7e84, CHANNEL_ROCK);
        grid.fillSteppedBox(6, 5, pz - 1, 8, 27, pz + 1, 0x979aa1, CHANNEL_ROCK);
        // East pillar
        grid.fillSteppedBox(26, 3, pz - 2, 30, 5, pz + 2, 0x7b7e84, CHANNEL_ROCK);
        grid.fillSteppedBox(27, 5, pz - 1, 29, 27, pz + 1, 0x979aa1, CHANNEL_ROCK);
      }

      // Longitudinal stone lintels & transverse skylight cross-beams
      grid.fillSteppedBox(5, 27, 4, 9, 30, 31, 0x8a8d94, CHANNEL_ROCK);
      grid.fillSteppedBox(26, 27, 4, 30, 30, 31, 0x8a8d94, CHANNEL_ROCK);
      grid.fillSteppedBox(9, 28, 5, 26, 30, 8, 0x7c7f86, CHANNEL_ROCK);
      grid.fillSteppedBox(9, 28, 27, 26, 30, 30, 0x7c7f86, CHANNEL_ROCK);

      // Cascading ivy vines clinging to lintels & pillars + glowing skylight dew blossoms
      for (let k = 0; k < 10; k += 1) {
        const vz = 6 + k * 2 + (k % 2);
        const dropW = 8 + Math.floor(deterministicRoll01(s, k + 11) * 11);
        const dropE = 7 + Math.floor(deterministicRoll01(s, k + 31) * 12);
        grid.fillSteppedBox(9, 28 - dropW, vz, 9, 28, vz, 0x3f6b38, CHANNEL_ROCK);
        grid.fillSteppedBox(26, 28 - dropE, vz, 26, 28, vz, 0x4b7f42, CHANNEL_ROCK);
        if (k % 2 === 0) {
          grid.fillSteppedBox(9, 28 - dropW, vz, 9, 28 - dropW, vz, 0xd9f99d, CHANNEL_EMISSIVE);
          grid.fillSteppedBox(26, 28 - dropE, vz, 26, 28 - dropE, vz, 0xbef264, CHANNEL_EMISSIVE);
        }
      }
    },
  },

  // =========================================================================
  // STRATUM 2: Travertine Karst River & Glowworm Curtain Grotto
  // =========================================================================
  {
    id: 'c1_sub_s2_travertine_karst_river',
    name: '钙华梯田钟乳暗河',
    nameEn: 'Travertine Terrace Karst River',
    lore: '富含碳酸盐的地下暗河翻越层叠钙华梯田，乳白与赭黄交错的跌水池映出上方密集钟乳石群的微光，是地下商路木筏停靠与汲取净水的天然河阶。',
    stratumIndex: 2,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_2_STALACTITE_UNDERGROUND_RIVER,
    polityId: 'commonwealth_copperanvil',
    nominalDepthBelowSurfaceM: -43.0,
    tags: ['subterranean', 'stratum_2', 'travertine_terrace', 'underground_river', 'karst'],
    gridDims: [36, 32, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 7.04, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s2_travertine_bed', 'c1_sub_s2_travertine_karst_river', -2, -3.96, 0, -3.96, 3.96, 1.54, 3.96, false, 'karst_riverbed'),
      makeAabbCollider('col_c1_sub_s2_travertine_upper', 'c1_sub_s2_travertine_karst_river', -2, -3.96, 0.88, -3.96, -0.66, 2.86, 3.96, false, 'travertine_terrace_west'),
      makeAabbCollider('col_c1_sub_s2_travertine_arch', 'c1_sub_s2_travertine_karst_river', -2, -3.74, 0, -3.74, 3.74, 6.6, -2.2, false, 'stalactite_arch_north'),
      makeAabbCollider('col_c1_sub_s2_river_flow', 'c1_sub_s2_travertine_karst_river', -2, -0.88, 0.22, -3.96, 1.76, 1.32, 3.96, true, 'karst_river_current'),
    ],
    budget: makeBiomeBudget(108, 14800, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s2_travertine_karst_river', 35, 29),
    elevationRange: [-48.0, -36.0],
    moistureRange: [0.68, 0.95],
    temperatureRange: [0.38, 0.54],
    topTurfPalette: [0xd6c7a9, 0xc2b08e, 0xa99573],
    subSoilPalette: [0x6e6253, 0x574d41],
    cliffStrataPalette: [0x757067, 0x5c5851, 0x8f887d],
    weatherPreference: 'coastal_tradewind_spray',
    ambientMood: 'underground_karst_river',
    floraTypes: ['cave_liverwort', 'karst_reed', 'blue_drip_moss'],
    terrainMorphology: {
      baseFloorY: -43.0,
      ceilingSpanM: 24.0,
      hillAmplitudeM: 4.6,
      terraceStepHeightM: 0.95,
      terraceBlendWeight: 0.78,
      stalactiteDensity: 0.58,
      riverChannelWidthM: 6.4,
      riverDepthM: 2.1,
      waterSurfaceOffsetM: -0.35,
      sunkenLakeThreshold: 0.32,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'skylight_shafts',
      skylightShaftProbability: 0.38,
      skylightWarmHex: 0xe6dac0,
      bioColdPrimaryHex: 0x4fc4cf,
      bioColdSecondaryHex: 0x5c8ab8,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.38,
      fogHex: 0x22353f,
      fogDensity: 0.013,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.28,
      mossAndFernWeight: 0.66,
      giantMushroomWeight: 0.34,
      stalagmiteWeight: 0.78,
      springWaterWeight: 0.92,
      sunkenReedWeight: 0.48,
      thermalVentWeight: 0.02,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s2_travertine_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 3,
        terraceAmplitudeVoxels: 4,
        terraceStepVoxels: 2,
        rockPalette: [0x6e665c, 0x82786c, 0x59534b],
        topPalette: [0xd9ccb2, 0xc8b89a, 0xb5a282],
        channelMode: 'river',
        channelHalfWidth: 4,
        fluidLevelVoxel: 2,
        fluidPalette: [0x22d3ee, 0x38bdf8],
        fluidChannel: CHANNEL_EMISSIVE,
      });

      // Three cascading stepped travertine rimstone pool basins on west bank
      const poolSpecs = [
        { x0: 2, z0: 4, x1: 12, z1: 12, yBase: 4, yTop: 9 },
        { x0: 3, z0: 13, x1: 13, z1: 21, yBase: 4, yTop: 7 },
        { x0: 2, z0: 22, x1: 12, z1: 30, yBase: 3, yTop: 5 },
      ];
      for (let i = 0; i < poolSpecs.length; i += 1) {
        const p = poolSpecs[i];
        grid.fillSteppedBox(p.x0, p.yBase, p.z0, p.x1, p.yTop, p.z1, 0xd8cab0, CHANNEL_ROCK);
        grid.fillSteppedBox(p.x0 + 1, p.yTop, p.z0 + 1, p.x1 - 1, p.yTop, p.z1 - 1, 0x48cae4, CHANNEL_EMISSIVE);
      }

      // Grounded north karst arch rib with hanging calcite stalactites
      sculptGroundedCavernArchWithStalactites(grid, {
        zCenter: 5,
        zHalfThickness: 2,
        archTopY: 28,
        pillarWidth: 4,
        rockPalette: [0x746d63, 0x8e8579, 0xa69b8d],
        stalactiteCount: 6,
        curtainEmissiveHex: 0x67e8f9,
        curtainDropVoxels: 4,
        seed: s,
      });

      // East bank stalagmite cluster
      sculptSteppedStalagmite(grid, 28, 4, 14, 11, 2, [0x8c8275, 0xa89d8e, 0xc7bba8], 0x5eead4);
      sculptSteppedStalagmite(grid, 31, 4, 23, 8, 2, [0x7d7468, 0x998f80], null);
      sculptSteppedStalagmite(grid, 26, 3, 27, 6, 1, [0x998f80, 0xbab09f], 0x5eead4);
    },
  },

  {
    id: 'c1_sub_s2_glowworm_curtain_grotto',
    name: '萤光水帘石笋洞窟',
    nameEn: 'Glowworm Curtain Stalagmite Grotto',
    lore: '洞顶岩拱垂下数以千计的幽蓝萤虫丝线，与渗流而下的薄雾水帘交织成静谧星幕，林立的湿润石笋间生长着雾沼药巫秘采的夜光苔藓。',
    stratumIndex: 2,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_2_STALACTITE_UNDERGROUND_RIVER,
    polityId: 'neutral_mistfen_apothecary_coven',
    nominalDepthBelowSurfaceM: -49.0,
    tags: ['subterranean', 'stratum_2', 'glowworm_grotto', 'stalagmite_hall', 'neutral_mistfen_apothecary_coven'],
    gridDims: [36, 34, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 7.48, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s2_grotto_floor', 'c1_sub_s2_glowworm_curtain_grotto', -2, -3.96, 0, -3.96, 3.96, 1.32, 3.96, false, 'grotto_basin_floor'),
      makeAabbCollider('col_c1_sub_s2_grotto_vault_left', 'c1_sub_s2_glowworm_curtain_grotto', -2, -3.96, 0, -2.64, -2.42, 7.04, 2.64, false, 'grotto_buttress_west'),
      makeAabbCollider('col_c1_sub_s2_grotto_vault_right', 'c1_sub_s2_glowworm_curtain_grotto', -2, 2.42, 0, -2.64, 3.96, 7.04, 2.64, false, 'grotto_buttress_east'),
      makeAabbCollider('col_c1_sub_s2_grotto_curtain', 'c1_sub_s2_glowworm_curtain_grotto', -2, -2.2, 1.32, -1.54, 2.2, 6.6, 1.54, true, 'glowworm_water_curtain'),
    ],
    budget: makeBiomeBudget(124, 15400, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s2_glowworm_curtain_grotto', 40, 26),
    elevationRange: [-54.0, -43.0],
    moistureRange: [0.74, 0.98],
    temperatureRange: [0.36, 0.5],
    topTurfPalette: [0x335c67, 0x3d6e70, 0x4b5563],
    subSoilPalette: [0x2b3440, 0x1f2937],
    cliffStrataPalette: [0x475569, 0x334155, 0x64748b],
    weatherPreference: 'astral_mana_aurora_spore',
    ambientMood: 'bioluminescent_grotto',
    floraTypes: ['glowworm_silk_moss', 'mistfen_cave_fern', 'azure_drip_cup'],
    terrainMorphology: {
      baseFloorY: -49.0,
      ceilingSpanM: 21.5,
      hillAmplitudeM: 5.1,
      terraceStepHeightM: 1.45,
      terraceBlendWeight: 0.52,
      stalactiteDensity: 0.76,
      riverChannelWidthM: 4.8,
      riverDepthM: 1.75,
      waterSurfaceOffsetM: -0.4,
      sunkenLakeThreshold: 0.36,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'bioluminescent_giant_fungi',
      skylightShaftProbability: 0.16,
      skylightWarmHex: 0xdfd3b8,
      bioColdPrimaryHex: 0x3ed6c8,
      bioColdSecondaryHex: 0x4f7ee0,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.35,
      fogHex: 0x1b2d3b,
      fogDensity: 0.015,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.18,
      mossAndFernWeight: 0.82,
      giantMushroomWeight: 0.46,
      stalagmiteWeight: 0.88,
      springWaterWeight: 0.84,
      sunkenReedWeight: 0.34,
      thermalVentWeight: 0.0,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s2_glowworm_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 3,
        terraceAmplitudeVoxels: 3,
        terraceStepVoxels: 1,
        rockPalette: [0x334155, 0x475569, 0x1e293b],
        topPalette: [0x3b5266, 0x2f5e63, 0x475569],
        channelMode: 'river',
        channelHalfWidth: 5,
        fluidLevelVoxel: 2,
        fluidPalette: [0x2dd4bf, 0x38bdf8],
        fluidChannel: CHANNEL_EMISSIVE,
      });

      // Twin vaulted cavern arches spanning the grotto with dense glowworm silk curtains
      sculptGroundedCavernArchWithStalactites(grid, {
        zCenter: 11,
        zHalfThickness: 2,
        archTopY: 31,
        pillarWidth: 4,
        rockPalette: [0x334155, 0x475569, 0x64748b],
        stalactiteCount: 7,
        curtainEmissiveHex: 0x22d3ee,
        curtainDropVoxels: 11,
        seed: s ^ 0x11,
      });

      sculptGroundedCavernArchWithStalactites(grid, {
        zCenter: 23,
        zHalfThickness: 2,
        archTopY: 29,
        pillarWidth: 4,
        rockPalette: [0x334155, 0x475569, 0x526075],
        stalactiteCount: 6,
        curtainEmissiveHex: 0x60a5fa,
        curtainDropVoxels: 9,
        seed: s ^ 0x47,
      });

      // Stalagmite garden rising from wet slate shelves
      const stalPoints = [
        [9, 17, 13, 2, 0x2dd4bf],
        [26, 17, 15, 2, 0x38bdf8],
        [13, 7, 9, 1, 0x818cf8],
        [23, 28, 10, 2, 0x2dd4bf],
        [10, 28, 8, 1, null],
      ];
      for (let i = 0; i < stalPoints.length; i += 1) {
        const [sx, sz, sh, span, glow] = stalPoints[i];
        sculptSteppedStalagmite(grid, sx, 3, sz, sh, span, [0x475569, 0x64748b, 0x94a3b8], glow);
      }
    },
  },

  // =========================================================================
  // STRATUM 3: Sunken Golden Pasture & Drowned Belfry Lake Isle
  // =========================================================================
  {
    id: 'c1_sub_s3_sunken_golden_pasture',
    name: '沉没黄金乡地下牧野',
    nameEn: 'Sunken Golden Country Subterranean Pasture',
    lore: '第三层穹顶镶嵌的古魔素辉石散发出恒久如秋日黄昏的暖金微光，低矮干砌石墙围拢着金穗地麦草甸与地下清泉水渠，留存着旧王城沉陷前的农耕田垄。',
    stratumIndex: 3,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_3_SUNKEN_GOLDEN_VILLAGE,
    polityId: 'commonwealth_copperanvil',
    nominalDepthBelowSurfaceM: -66.0,
    tags: ['subterranean', 'stratum_3', 'golden_country', 'sunken_pasture', 'commonwealth_copperanvil'],
    gridDims: [36, 30, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 6.6, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s3_pasture_ground', 'c1_sub_s3_sunken_golden_pasture', -3, -3.96, 0, -3.96, 3.96, 1.54, 3.96, false, 'golden_pasture_soil'),
      makeAabbCollider('col_c1_sub_s3_pasture_wall_n', 'c1_sub_s3_sunken_golden_pasture', -3, -3.3, 1.1, -1.1, 3.3, 2.42, -0.44, false, 'drystone_paddock_wall'),
      makeAabbCollider('col_c1_sub_s3_pasture_shrine', 'c1_sub_s3_sunken_golden_pasture', -3, 1.32, 1.1, 1.1, 2.86, 4.84, 2.64, false, 'golden_milestone_shrine'),
      makeAabbCollider('col_c1_sub_s3_pasture_canal', 'c1_sub_s3_sunken_golden_pasture', -3, -3.96, 0.22, 0.22, 3.96, 1.32, 1.32, true, 'irrigation_spring_canal'),
    ],
    budget: makeBiomeBudget(92, 12800, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s3_sunken_golden_pasture', 38, 30),
    elevationRange: [-71.0, -61.0],
    moistureRange: [0.48, 0.76],
    temperatureRange: [0.5, 0.68],
    topTurfPalette: [0xc9a227, 0xb59121, 0x8da338],
    subSoilPalette: [0x6b533b, 0x54402d],
    cliffStrataPalette: [0x8c7f6a, 0x736856, 0xa3957e],
    weatherPreference: 'autumn_maple_gust',
    ambientMood: 'sunken_golden_country',
    floraTypes: ['golden_cave_barley', 'amber_clover', 'canal_watercress'],
    terrainMorphology: {
      baseFloorY: -66.0,
      ceilingSpanM: 30.0,
      hillAmplitudeM: 3.9,
      terraceStepHeightM: 1.1,
      terraceBlendWeight: 0.62,
      stalactiteDensity: 0.22,
      riverChannelWidthM: 4.6,
      riverDepthM: 1.5,
      waterSurfaceOffsetM: -0.5,
      sunkenLakeThreshold: 0.26,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'bioluminescent_giant_fungi',
      skylightShaftProbability: 0.12,
      skylightWarmHex: 0xf2c96b,
      bioColdPrimaryHex: 0xe6b84c,
      bioColdSecondaryHex: 0x8fb07a,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.46,
      fogHex: 0x363122,
      fogDensity: 0.011,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.91,
      mossAndFernWeight: 0.54,
      giantMushroomWeight: 0.28,
      stalagmiteWeight: 0.24,
      springWaterWeight: 0.64,
      sunkenReedWeight: 0.58,
      thermalVentWeight: 0.02,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s3_pasture_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 4,
        terraceAmplitudeVoxels: 3,
        terraceStepVoxels: 2,
        rockPalette: [0x786c58, 0x8c7e68, 0x615746],
        topPalette: [0xc9a227, 0xd4b23c, 0x99a832],
        channelMode: 'none',
      });

      // Stone-lined subterranean irrigation canal across Z = 18..21 with footbridge
      grid.fillSteppedBox(0, 2, 17, 35, 5, 22, 0x8a7f6d, CHANNEL_ROCK);
      grid.fillSteppedBox(0, 3, 18, 35, 4, 21, 0x38bdf8, CHANNEL_EMISSIVE);
      grid.fillSteppedBox(15, 5, 16, 20, 6, 23, 0xa39782, CHANNEL_ROCK);

      // Dry-stone paddock walls & terraced golden barley rows
      grid.fillSteppedBox(3, 5, 13, 14, 8, 14, 0x918673, CHANNEL_ROCK);
      grid.fillSteppedBox(21, 5, 13, 32, 8, 14, 0x918673, CHANNEL_ROCK);

      for (let row = 0; row < 3; row += 1) {
        const rz = 4 + row * 3;
        grid.fillSteppedBox(4, 5, rz, 14, 7, rz + 1, 0xb59121, CHANNEL_ROCK);
        grid.fillSteppedBox(4, 8, rz, 14, 8, rz, 0xfbbf24, CHANNEL_EMISSIVE);
        grid.fillSteppedBox(21, 5, rz, 31, 7, rz + 1, 0xc9a227, CHANNEL_ROCK);
        grid.fillSteppedBox(21, 8, rz, 31, 8, rz, 0xfde047, CHANNEL_EMISSIVE);
      }

      // Weathered golden-country field shrine & glowing sunstone lantern
      grid.fillSteppedBox(24, 5, 25, 30, 8, 31, 0x8b806e, CHANNEL_ROCK);
      grid.fillSteppedBox(25, 8, 26, 29, 17, 30, 0xa39784, CHANNEL_ROCK);
      grid.fillSteppedBox(26, 14, 27, 28, 16, 29, 0xf59e0b, CHANNEL_EMISSIVE);
      grid.fillSteppedBox(24, 17, 25, 30, 19, 31, 0x786d5c, CHANNEL_ROCK);
      grid.fillSteppedBox(26, 19, 27, 28, 21, 29, 0x918573, CHANNEL_ROCK);
    },
  },

  {
    id: 'c1_sub_s3_drowned_belfry_lake_isle',
    name: '古钟楼半淹暗湖洲岛',
    nameEn: 'Drowned Belfry Underground Lake Isle',
    lore: '幽深暗湖环抱着高出水面半截的古石砾洲岛，倾颓的方石钟楼基座浸泡在微光芦苇荡中，每当暗流涌动，残存的青铜钟架便会发出低沉共鸣。',
    stratumIndex: 3,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_3_SUNKEN_GOLDEN_VILLAGE,
    polityId: 'neutral_astral_monastic_order',
    nominalDepthBelowSurfaceM: -74.0,
    tags: ['subterranean', 'stratum_3', 'drowned_belfry', 'sunken_lake', 'neutral_astral_monastic_order'],
    gridDims: [36, 38, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 8.36, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s3_belfry_lakebed', 'c1_sub_s3_drowned_belfry_lake_isle', -3, -3.96, 0, -3.96, 3.96, 0.88, 3.96, false, 'sunken_lakebed'),
      makeAabbCollider('col_c1_sub_s3_belfry_isle', 'c1_sub_s3_drowned_belfry_lake_isle', -3, -1.98, 0.44, -1.98, 1.98, 1.98, 1.98, false, 'gravel_lake_isle'),
      makeAabbCollider('col_c1_sub_s3_belfry_tower', 'c1_sub_s3_drowned_belfry_lake_isle', -3, -1.32, 1.54, -1.32, 1.32, 7.92, 1.32, false, 'sunken_stone_belfry'),
      makeAabbCollider('col_c1_sub_s3_belfry_water', 'c1_sub_s3_drowned_belfry_lake_isle', -3, -3.96, 0.22, -3.96, 3.96, 1.1, 3.96, true, 'subterranean_lake_water'),
    ],
    budget: makeBiomeBudget(116, 15200, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s3_drowned_belfry_lake_isle', 41, 27),
    elevationRange: [-80.0, -68.0],
    moistureRange: [0.76, 0.99],
    temperatureRange: [0.42, 0.56],
    topTurfPalette: [0x627c63, 0x75856c, 0x8b867a],
    subSoilPalette: [0x3d484f, 0x2c363d],
    cliffStrataPalette: [0x646e78, 0x4c555e, 0x7f8a94],
    weatherPreference: 'monsoon_slanted_rain',
    ambientMood: 'drowned_belfry_echo',
    floraTypes: ['glow_lake_reed', 'bell_tower_moss', 'pale_water_lily'],
    terrainMorphology: {
      baseFloorY: -74.0,
      ceilingSpanM: 27.0,
      hillAmplitudeM: 4.4,
      terraceStepHeightM: 1.35,
      terraceBlendWeight: 0.46,
      stalactiteDensity: 0.34,
      riverChannelWidthM: 7.2,
      riverDepthM: 2.45,
      waterSurfaceOffsetM: -0.15,
      sunkenLakeThreshold: 0.64,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'bioluminescent_giant_fungi',
      skylightShaftProbability: 0.08,
      skylightWarmHex: 0xe0c589,
      bioColdPrimaryHex: 0x57b8b0,
      bioColdSecondaryHex: 0x5c76a8,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.36,
      fogHex: 0x202d36,
      fogDensity: 0.014,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.48,
      mossAndFernWeight: 0.72,
      giantMushroomWeight: 0.32,
      stalagmiteWeight: 0.38,
      springWaterWeight: 0.95,
      sunkenReedWeight: 0.88,
      thermalVentWeight: 0.0,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s3_belfry_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 4,
        terraceAmplitudeVoxels: 2,
        terraceStepVoxels: 1,
        rockPalette: [0x3f4a54, 0x525f6b, 0x2e3740],
        topPalette: [0x5d7564, 0x727d71, 0x818a84],
        channelMode: 'lake',
        fluidLevelVoxel: 3,
        fluidPalette: [0x2ec4b6, 0x3a86ff],
        fluidChannel: CHANNEL_EMISSIVE,
      });

      // Central stepped stone island plinth
      grid.fillSteppedBox(10, 2, 10, 25, 6, 25, 0x6b747d, CHANNEL_ROCK);
      grid.fillSteppedBox(12, 6, 12, 23, 8, 23, 0x828b94, CHANNEL_ROCK);

      // Square half-drowned belfry shaft & four corner piers for open bell chamber
      grid.fillSteppedBox(13, 8, 13, 22, 21, 22, 0x8e969f, CHANNEL_ROCK);
      grid.carveSteppedBox(15, 9, 13, 20, 17, 22);
      grid.carveSteppedBox(13, 9, 15, 22, 17, 20);

      // Upper belfry corner piers
      grid.fillSteppedBox(13, 21, 13, 15, 30, 15, 0x9aa2ab, CHANNEL_ROCK);
      grid.fillSteppedBox(20, 21, 13, 22, 30, 15, 0x9aa2ab, CHANNEL_ROCK);
      grid.fillSteppedBox(13, 21, 20, 15, 30, 22, 0x9aa2ab, CHANNEL_ROCK);
      grid.fillSteppedBox(20, 21, 20, 22, 30, 22, 0x9aa2ab, CHANNEL_ROCK);

      // Stepped pyramidal stone roof & bronze bell + glowing beacon core
      grid.fillSteppedBox(12, 30, 12, 23, 32, 23, 0x57616b, CHANNEL_ROCK);
      grid.fillSteppedBox(14, 32, 14, 21, 34, 21, 0x68737d, CHANNEL_ROCK);
      grid.fillSteppedBox(16, 34, 16, 19, 36, 19, 0x7c8791, CHANNEL_ROCK);
      // Hanging bronze bell anchored directly under roof beam at y = 26..29
      grid.fillSteppedBox(16, 26, 16, 19, 29, 19, 0xb08938, CHANNEL_ROCK);
      grid.fillSteppedBox(17, 12, 17, 18, 15, 18, 0xfbbf24, CHANNEL_EMISSIVE);

      // Glowing sunken reed clumps around island shore
      const reedCoords = [[8, 14], [9, 22], [26, 13], [27, 21], [15, 8], [21, 27]];
      for (let i = 0; i < reedCoords.length; i += 1) {
        const [rx, rz] = reedCoords[i];
        grid.fillSteppedBox(rx, 3, rz, rx, 7, rz, 0x4d7c5b, CHANNEL_ROCK);
        grid.fillSteppedBox(rx, 8, rz, rx, 8, rz, 0x67e8f9, CHANNEL_EMISSIVE);
      }
    },
  },

  // =========================================================================
  // STRATUM 4: Giant Bioluminescent Canopy Forest & Mycelium Spore Bridge Fen
  // =========================================================================
  {
    id: 'c1_sub_s4_giant_biolum_canopy_forest',
    name: '巨型荧光伞菌冠林',
    nameEn: 'Giant Bioluminescent Canopy Mushroom Forest',
    lore: '第四层潮湿恒温的腐殖岩床孕育出高达数丈的巨型荧光伞菌，层叠菌盖如林冠遮蔽洞顶，青翠与幽紫的发光菌褶缓缓飘落富含魔素的微光孢子。',
    stratumIndex: 4,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_4_GIANT_FUNGAL_GLOWFOREST,
    polityId: 'neutral_mistfen_apothecary_coven',
    nominalDepthBelowSurfaceM: -93.0,
    tags: ['subterranean', 'stratum_4', 'giant_fungi', 'bioluminescent_forest', 'neutral_mistfen_apothecary_coven'],
    gridDims: [36, 38, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 8.36, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s4_canopy_floor', 'c1_sub_s4_giant_biolum_canopy_forest', -4, -3.96, 0, -3.96, 3.96, 1.32, 3.96, false, 'mycelium_loam_bed'),
      makeAabbCollider('col_c1_sub_s4_main_stipe', 'c1_sub_s4_giant_biolum_canopy_forest', -4, -0.88, 0.66, -0.88, 0.88, 7.26, 0.88, false, 'matriarch_mushroom_stipe'),
      makeAabbCollider('col_c1_sub_s4_main_cap', 'c1_sub_s4_giant_biolum_canopy_forest', -4, -2.42, 5.72, -2.42, 2.42, 7.92, 2.42, false, 'matriarch_mushroom_cap'),
      makeAabbCollider('col_c1_sub_s4_spore_cloud', 'c1_sub_s4_giant_biolum_canopy_forest', -4, -3.08, 1.32, -3.08, 3.08, 6.16, 3.08, true, 'glow_spore_pollen_zone'),
    ],
    budget: makeBiomeBudget(118, 14900, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s4_giant_biolum_canopy_forest', 37, 25),
    elevationRange: [-99.0, -86.0],
    moistureRange: [0.68, 0.94],
    temperatureRange: [0.46, 0.6],
    topTurfPalette: [0x2d4f4e, 0x3b3355, 0x365c4d],
    subSoilPalette: [0x2b2538, 0x1f1b29],
    cliffStrataPalette: [0x4a4458, 0x383345, 0x5e576e],
    weatherPreference: 'astral_mana_aurora_spore',
    ambientMood: 'fungal_glowforest',
    floraTypes: ['matriarch_umbrella_cap', 'violet_lantern_shroom', 'emerald_mycelium_mat'],
    terrainMorphology: {
      baseFloorY: -93.0,
      ceilingSpanM: 29.0,
      hillAmplitudeM: 5.2,
      terraceStepHeightM: 1.5,
      terraceBlendWeight: 0.44,
      stalactiteDensity: 0.32,
      riverChannelWidthM: 5.0,
      riverDepthM: 1.65,
      waterSurfaceOffsetM: -0.45,
      sunkenLakeThreshold: 0.28,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'bioluminescent_giant_fungi',
      skylightShaftProbability: 0.02,
      skylightWarmHex: 0xd6cfb8,
      bioColdPrimaryHex: 0x3ef0b9,
      bioColdSecondaryHex: 0x8b6cf6,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.42,
      fogHex: 0x1d2b38,
      fogDensity: 0.016,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.14,
      mossAndFernWeight: 0.86,
      giantMushroomWeight: 0.98,
      stalagmiteWeight: 0.34,
      springWaterWeight: 0.62,
      sunkenReedWeight: 0.44,
      thermalVentWeight: 0.04,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s4_canopy_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 3,
        terraceAmplitudeVoxels: 3,
        terraceStepVoxels: 1,
        rockPalette: [0x383345, 0x4a4458, 0x2a2536],
        topPalette: [0x2d5a54, 0x3d355c, 0x2f6659],
        channelMode: 'none',
      });

      // Towering central matriarch bioluminescent canopy mushroom
      sculptSteppedGiantMushroom(grid, {
        cx: 18,
        cz: 18,
        baseY: 3,
        stemHeight: 24,
        stemHalfW: 2,
        capHalfSpan: 9,
        stemHex: 0xd9d4e6,
        gillEmissiveHex: 0x34d399,
        capPrimaryHex: 0x4c3a85,
        capAccentHex: 0x5eead4,
      });

      // Flanking secondary turquoise & violet umbrella mushrooms
      sculptSteppedGiantMushroom(grid, {
        cx: 8,
        cz: 10,
        baseY: 3,
        stemHeight: 13,
        stemHalfW: 1,
        capHalfSpan: 5,
        stemHex: 0xcbd5e1,
        gillEmissiveHex: 0xa78bfa,
        capPrimaryHex: 0x1e6b68,
        capAccentHex: 0x67e8f9,
      });

      sculptSteppedGiantMushroom(grid, {
        cx: 27,
        cz: 26,
        baseY: 3,
        stemHeight: 16,
        stemHalfW: 1,
        capHalfSpan: 6,
        stemHex: 0xcbd5e1,
        gillEmissiveHex: 0x2dd4bf,
        capPrimaryHex: 0x5b3b8c,
        capAccentHex: 0xc084fc,
      });

      // Bracket shelf fungi steps climbing the central stipe + glowing floor puffballs
      grid.fillSteppedBox(14, 10, 17, 16, 11, 20, 0x2dd4bf, CHANNEL_EMISSIVE);
      grid.fillSteppedBox(20, 15, 16, 22, 16, 19, 0xa78bfa, CHANNEL_EMISSIVE);
      grid.fillSteppedBox(15, 20, 15, 17, 21, 17, 0x34d399, CHANNEL_EMISSIVE);

      const puffCoords = [[12, 25], [24, 11], [6, 24], [30, 14]];
      for (let i = 0; i < puffCoords.length; i += 1) {
        const [px, pz] = puffCoords[i];
        grid.fillSteppedBox(px - 1, 3, pz - 1, px + 1, 5, pz + 1, 0x4338ca, CHANNEL_ROCK);
        grid.fillSteppedBox(px, 6, pz, px, 6, pz, 0x5eead4, CHANNEL_EMISSIVE);
      }
    },
  },

  {
    id: 'c1_sub_s4_mycelium_spore_bridge_fen',
    name: '菌丝拱桥微光孢子泽',
    nameEn: 'Mycelium Arch Bridge Spore Fen',
    lore: '粗壮纠结的钙化白菌丝横跨幽暗泥炭孢子泽，构筑出可容旅队通行的天然菌索拱桥，泽面漂浮着脉动琥珀与青蓝微光的浮萍孢囊。',
    stratumIndex: 4,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_4_GIANT_FUNGAL_GLOWFOREST,
    polityId: 'neutral_mistfen_apothecary_coven',
    nominalDepthBelowSurfaceM: -101.0,
    tags: ['subterranean', 'stratum_4', 'mycelium_bridge', 'spore_fen', 'neutral_mistfen_apothecary_coven'],
    gridDims: [36, 32, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 7.04, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s4_fen_bed', 'c1_sub_s4_mycelium_spore_bridge_fen', -4, -3.96, 0, -3.96, 3.96, 1.1, 3.96, false, 'spore_fen_peat_bed'),
      makeAabbCollider('col_c1_sub_s4_fen_bridge_deck', 'c1_sub_s4_mycelium_spore_bridge_fen', -4, -3.52, 1.54, -1.1, 3.52, 3.74, 1.1, false, 'calcified_mycelium_arch'),
      makeAabbCollider('col_c1_sub_s4_fen_shroom_cluster', 'c1_sub_s4_mycelium_spore_bridge_fen', -4, -3.52, 0.88, 1.54, -1.54, 5.72, 3.52, false, 'fen_guardian_mushroom'),
      makeAabbCollider('col_c1_sub_s4_fen_mire', 'c1_sub_s4_mycelium_spore_bridge_fen', -4, -1.32, 0.22, -3.96, 1.32, 1.1, 3.96, true, 'bioluminescent_fen_water'),
    ],
    budget: makeBiomeBudget(106, 14100, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s4_mycelium_spore_bridge_fen', 39, 28),
    elevationRange: [-106.0, -95.0],
    moistureRange: [0.78, 0.98],
    temperatureRange: [0.45, 0.58],
    topTurfPalette: [0x2e4c48, 0x3b4259, 0x455e4d],
    subSoilPalette: [0x232733, 0x1a1d26],
    cliffStrataPalette: [0x495061, 0x373d4a, 0x5f677a],
    weatherPreference: 'astral_mana_aurora_spore',
    ambientMood: 'spore_fen_crossing',
    floraTypes: ['calcified_mycelium_cord', 'amber_spore_sac', 'fen_parasol_fungus'],
    terrainMorphology: {
      baseFloorY: -101.0,
      ceilingSpanM: 23.0,
      hillAmplitudeM: 4.2,
      terraceStepHeightM: 1.25,
      terraceBlendWeight: 0.38,
      stalactiteDensity: 0.41,
      riverChannelWidthM: 6.8,
      riverDepthM: 1.9,
      waterSurfaceOffsetM: -0.25,
      sunkenLakeThreshold: 0.54,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'bioluminescent_giant_fungi',
      skylightShaftProbability: 0.01,
      skylightWarmHex: 0xd9c282,
      bioColdPrimaryHex: 0x50e3c2,
      bioColdSecondaryHex: 0xa374f7,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.37,
      fogHex: 0x21293a,
      fogDensity: 0.018,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.12,
      mossAndFernWeight: 0.84,
      giantMushroomWeight: 0.91,
      stalagmiteWeight: 0.29,
      springWaterWeight: 0.78,
      sunkenReedWeight: 0.76,
      thermalVentWeight: 0.05,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s4_bridge_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 4,
        terraceAmplitudeVoxels: 3,
        terraceStepVoxels: 1,
        rockPalette: [0x2e3545, 0x3f475c, 0x222733],
        topPalette: [0x2c5750, 0x3b4461, 0x3a6657],
        channelMode: 'river',
        channelHalfWidth: 6,
        fluidLevelVoxel: 2,
        fluidPalette: [0x2dd4bf, 0x818cf8],
        fluidChannel: CHANNEL_EMISSIVE,
      });

      // Stepped calcified white-ivory mycelium arch bridge spanning X = 4..31 over the central fen
      const archSegments = [
        [4, 8, 5, 8],
        [8, 12, 8, 11],
        [12, 16, 11, 14],
        [16, 20, 13, 16],
        [20, 24, 11, 14],
        [24, 28, 8, 11],
        [28, 32, 5, 8],
      ];
      for (let i = 0; i < archSegments.length; i += 1) {
        const [x0, x1, y0, y1] = archSegments[i];
        grid.fillSteppedBox(x0, y0, 15, x1, y1, 20, 0xd8d4c7, CHANNEL_ROCK);
        // Braided mycelium side Tendril rails & glowing amber/cyan spore nodes
        grid.fillSteppedBox(x0, y1 + 1, 15, x1, y1 + 1, 15, 0xbdb7a6, CHANNEL_ROCK);
        grid.fillSteppedBox(x0, y1 + 1, 20, x1, y1 + 1, 20, 0xbdb7a6, CHANNEL_ROCK);
        if (i % 2 === 1) {
          grid.fillSteppedBox(x0 + 1, y1 + 2, 15, x0 + 2, y1 + 2, 15, 0x5eead4, CHANNEL_EMISSIVE);
          grid.fillSteppedBox(x0 + 1, y1 + 2, 20, x0 + 2, y1 + 2, 20, 0xfbbf24, CHANNEL_EMISSIVE);
        }
      }
      // Bridge abutments anchored solidly to banks down to y = 2
      grid.fillSteppedBox(3, 2, 14, 7, 6, 21, 0xc2bca9, CHANNEL_ROCK);
      grid.fillSteppedBox(29, 2, 14, 33, 6, 21, 0xc2bca9, CHANNEL_ROCK);

      // Flanking fen sentinel mushrooms
      sculptSteppedGiantMushroom(grid, {
        cx: 7,
        cz: 27,
        baseY: 4,
        stemHeight: 15,
        stemHalfW: 1,
        capHalfSpan: 5,
        stemHex: 0xd6d3c9,
        gillEmissiveHex: 0x50e3c2,
        capPrimaryHex: 0x3b4d7a,
        capAccentHex: 0xa374f7,
      });
      sculptSteppedGiantMushroom(grid, {
        cx: 29,
        cz: 8,
        baseY: 4,
        stemHeight: 12,
        stemHalfW: 1,
        capHalfSpan: 4,
        stemHex: 0xd6d3c9,
        gillEmissiveHex: 0xfbbf24,
        capPrimaryHex: 0x276761,
        capAccentHex: 0x50e3c2,
      });
    },
  },

  // =========================================================================
  // STRATUM 5: Frozen Crystal Aquifer Vault & Rime Stalagmite Echo Hall
  // =========================================================================
  {
    id: 'c1_sub_s5_frozen_crystal_aquifer_vault',
    name: '冰封棱晶地下蓄水穹窿',
    nameEn: 'Frozen Prismatic Crystal Aquifer Vault',
    lore: '第五层吸热寒晶矿脉令整座地下蓄水层凝结为半透明玄冰台地，巨大的六方棱角魔素冰晶自冻结暗湖破冰斜刺而出，在冷蓝幽光中折射出清澈星芒。',
    stratumIndex: 5,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_5_FROZEN_CRYSTAL_AQUIFER,
    polityId: 'neutral_astral_monastic_order',
    nominalDepthBelowSurfaceM: -119.0,
    tags: ['subterranean', 'stratum_5', 'frozen_aquifer', 'prismatic_crystal', 'neutral_astral_monastic_order'],
    gridDims: [36, 36, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 7.92, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s5_aquifer_ice', 'c1_sub_s5_frozen_crystal_aquifer_vault', -5, -3.96, 0, -3.96, 3.96, 1.32, 3.96, false, 'glacier_aquifer_shelf'),
      makeAabbCollider('col_c1_sub_s5_primary_crystal', 'c1_sub_s5_frozen_crystal_aquifer_vault', -5, -1.76, 0.88, -1.54, 1.98, 7.26, 1.54, false, 'prismatic_mana_crystal'),
      makeAabbCollider('col_c1_sub_s5_secondary_crystal', 'c1_sub_s5_frozen_crystal_aquifer_vault', -5, -3.3, 0.88, 0.66, -1.1, 5.5, 2.86, false, 'flanking_ice_crystal'),
      makeAabbCollider('col_c1_sub_s5_chill_aura', 'c1_sub_s5_frozen_crystal_aquifer_vault', -5, -3.52, 0.88, -3.52, 3.52, 6.6, 3.52, true, 'endothermic_frost_zone'),
    ],
    budget: makeBiomeBudget(114, 14600, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s5_frozen_crystal_aquifer_vault', 34, 29),
    elevationRange: [-125.0, -112.0],
    moistureRange: [0.55, 0.86],
    temperatureRange: [0.05, 0.22],
    topTurfPalette: [0x93c5fd, 0xbfdbfe, 0x60a5fa],
    subSoilPalette: [0x1e3a5f, 0x172554],
    cliffStrataPalette: [0x334155, 0x475569, 0x64748b],
    weatherPreference: 'winter_gentle_snowfall',
    ambientMood: 'frozen_crystal_aquifer',
    floraTypes: ['frost_lichen', 'ice_prism_moss'],
    terrainMorphology: {
      baseFloorY: -119.0,
      ceilingSpanM: 26.5,
      hillAmplitudeM: 4.9,
      terraceStepHeightM: 1.55,
      terraceBlendWeight: 0.66,
      stalactiteDensity: 0.62,
      riverChannelWidthM: 5.8,
      riverDepthM: 1.95,
      waterSurfaceOffsetM: -0.3,
      sunkenLakeThreshold: 0.44,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'bioluminescent_giant_fungi',
      skylightShaftProbability: 0.0,
      skylightWarmHex: 0xdbeafe,
      bioColdPrimaryHex: 0x67e8f9,
      bioColdSecondaryHex: 0x60a5fa,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.4,
      fogHex: 0x172a3d,
      fogDensity: 0.013,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.03,
      mossAndFernWeight: 0.22,
      giantMushroomWeight: 0.16,
      stalagmiteWeight: 0.86,
      springWaterWeight: 0.74,
      sunkenReedWeight: 0.08,
      thermalVentWeight: 0.02,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s5_aquifer_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 3,
        terraceAmplitudeVoxels: 4,
        terraceStepVoxels: 2,
        rockPalette: [0x27364f, 0x334866, 0x1e293b],
        topPalette: [0x93c5fd, 0xbfdbfe, 0x7dd3fc],
        channelMode: 'river',
        channelHalfWidth: 6,
        fluidLevelVoxel: 3,
        fluidPalette: [0x38bdf8, 0x67e8f9],
        fluidChannel: CHANNEL_EMISSIVE,
      });

      // Monumental stepped diagonal prismatic crystal cluster bursting from frozen aquifer
      sculptSteppedPrismaticCrystal(grid, {
        baseX: 16,
        baseY: 3,
        baseZ: 17,
        segments: 8,
        segHeight: 3,
        leanX: 1,
        leanZ: 0,
        halfSpan: 2,
        outerIceHex: 0x93c5fd,
        coreEmissiveHex: 0x67e8f9,
      });

      sculptSteppedPrismaticCrystal(grid, {
        baseX: 11,
        baseY: 3,
        baseZ: 22,
        segments: 6,
        segHeight: 3,
        leanX: -1,
        leanZ: 1,
        halfSpan: 2,
        outerIceHex: 0x60a5fa,
        coreEmissiveHex: 0xa5f3fc,
      });

      sculptSteppedPrismaticCrystal(grid, {
        baseX: 24,
        baseY: 3,
        baseZ: 12,
        segments: 6,
        segHeight: 3,
        leanX: 1,
        leanZ: -1,
        halfSpan: 2,
        outerIceHex: 0xbfdbfe,
        coreEmissiveHex: 0x38bdf8,
      });

      sculptSteppedPrismaticCrystal(grid, {
        baseX: 23,
        baseY: 3,
        baseZ: 25,
        segments: 5,
        segHeight: 2,
        leanX: 0,
        leanZ: 1,
        halfSpan: 1,
        outerIceHex: 0x93c5fd,
        coreEmissiveHex: 0x818cf8,
      });
    },
  },

  {
    id: 'c1_sub_s5_rime_stalagmite_echo_hall',
    name: '霜晶石笋回音冰廊',
    nameEn: 'Rime Stalagmite Acoustic Ice Hall',
    lore: '凛冽地底穿堂寒风在第五层狭长岩廊表面凝出层叠白霜，成排耸立的霜壳石笋与垂挂冰凌如同巨型管风琴，细微脚步声也会激起清越绵长的冰晶回响。',
    stratumIndex: 5,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_5_FROZEN_CRYSTAL_AQUIFER,
    polityId: 'marches_ironthorn',
    nominalDepthBelowSurfaceM: -128.0,
    tags: ['subterranean', 'stratum_5', 'rime_stalagmite', 'echo_ice_hall', 'marches_ironthorn'],
    gridDims: [36, 36, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 7.92, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s5_echo_floor', 'c1_sub_s5_rime_stalagmite_echo_hall', -5, -3.96, 0, -3.96, 3.96, 1.32, 3.96, false, 'rime_corridor_floor'),
      makeAabbCollider('col_c1_sub_s5_echo_west_wall', 'c1_sub_s5_rime_stalagmite_echo_hall', -5, -3.96, 0, -3.96, -2.2, 7.48, 3.96, false, 'rime_organ_wall_west'),
      makeAabbCollider('col_c1_sub_s5_echo_east_wall', 'c1_sub_s5_rime_stalagmite_echo_hall', -5, 2.2, 0, -3.96, 3.96, 7.48, 3.96, false, 'rime_organ_wall_east'),
      makeAabbCollider('col_c1_sub_s5_echo_resonance', 'c1_sub_s5_rime_stalagmite_echo_hall', -5, -1.76, 0.88, -3.52, 1.76, 5.72, 3.52, true, 'acoustic_ice_echo_corridor'),
    ],
    budget: makeBiomeBudget(132, 15800, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s5_rime_stalagmite_echo_hall', 43, 27),
    elevationRange: [-134.0, -121.0],
    moistureRange: [0.46, 0.78],
    temperatureRange: [0.03, 0.18],
    topTurfPalette: [0xdbeafe, 0xe2e8f0, 0x93c5fd],
    subSoilPalette: [0x1e293b, 0x0f172a],
    cliffStrataPalette: [0x475569, 0x64748b, 0x94a3b8],
    weatherPreference: 'frostspine_polar_blizzard',
    ambientMood: 'rime_echo_corridor',
    floraTypes: ['hoarfrost_crust', 'echo_ice_needle'],
    terrainMorphology: {
      baseFloorY: -128.0,
      ceilingSpanM: 24.0,
      hillAmplitudeM: 5.4,
      terraceStepHeightM: 1.7,
      terraceBlendWeight: 0.72,
      stalactiteDensity: 0.82,
      riverChannelWidthM: 4.2,
      riverDepthM: 1.6,
      waterSurfaceOffsetM: -0.5,
      sunkenLakeThreshold: 0.22,
      hasLavaRift: false,
      lavaRiftWidthM: 0,
    },
    lightingProfile: {
      mode: 'bioluminescent_giant_fungi',
      skylightShaftProbability: 0.0,
      skylightWarmHex: 0xe0f2fe,
      bioColdPrimaryHex: 0x7dd3fc,
      bioColdSecondaryHex: 0x818cf8,
      magmaUpglowHex: 0xd96532,
      ambientLux: 0.33,
      fogHex: 0x162336,
      fogDensity: 0.015,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.02,
      mossAndFernWeight: 0.18,
      giantMushroomWeight: 0.12,
      stalagmiteWeight: 0.95,
      springWaterWeight: 0.52,
      sunkenReedWeight: 0.04,
      thermalVentWeight: 0.03,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s5_echo_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 3,
        terraceAmplitudeVoxels: 2,
        terraceStepVoxels: 1,
        rockPalette: [0x334155, 0x475569, 0x1e293b],
        topPalette: [0xcbd5e1, 0xe2e8f0, 0x93c5fd],
        channelMode: 'none',
      });

      // Glowing frozen acoustic ice vein running down center of echo hall
      grid.fillSteppedBox(15, 2, 2, 20, 3, 33, 0x38bdf8, CHANNEL_EMISSIVE);

      // Overhead frost-ribbed vault arch with hanging icicle pipes
      sculptGroundedCavernArchWithStalactites(grid, {
        zCenter: 18,
        zHalfThickness: 3,
        archTopY: 33,
        pillarWidth: 4,
        rockPalette: [0x64748b, 0x94a3b8, 0xcbd5e1],
        stalactiteCount: 7,
        curtainEmissiveHex: 0xa5f3fc,
        curtainDropVoxels: 8,
        seed: s ^ 0x55,
      });

      // Organ-pipe rows of stepped rime stalagmites along west and east corridor flanks
      const zStops = [6, 12, 24, 30];
      for (let i = 0; i < zStops.length; i += 1) {
        const pz = zStops[i];
        const hW = 11 + (i % 3) * 4;
        const hE = 13 + ((i + 1) % 3) * 3;
        sculptSteppedStalagmite(grid, 8, 3, pz, hW, 2, [0x94a3b8, 0xcbd5e1, 0xf1f5f9], 0x7dd3fc);
        sculptSteppedStalagmite(grid, 27, 3, pz, hE, 2, [0x94a3b8, 0xcbd5e1, 0xf1f5f9], 0x818cf8);
      }
    },
  },

  // =========================================================================
  // STRATUM 6: Magma Abyss Basalt Crucible & Obsidian Vent Arch Rift (hasLavaRift: true)
  // =========================================================================
  {
    id: 'c1_sub_s6_magma_abyss_basalt_crucible',
    name: '熔岩深渊玄武地热坩埚',
    nameEn: 'Magma Abyss Basalt Geothermal Crucible',
    lore: '第六层地幔裂谷翻涌着炽白与赤金交织的熔岩暗流，两侧耸立着棱角分明的阶梯状玄武岩方柱阶地，铜砧矮人远征军曾在此借地热余温锻打寒钢重锤。',
    stratumIndex: 6,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_6_MAGMA_ABYSS_CRUCIBLE,
    polityId: 'commonwealth_copperanvil',
    nominalDepthBelowSurfaceM: -149.0,
    tags: ['subterranean', 'stratum_6', 'magma_crucible', 'basalt_columns', 'lava_rift', 'commonwealth_copperanvil'],
    gridDims: [36, 34, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 7.48, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s6_crucible_bed', 'c1_sub_s6_magma_abyss_basalt_crucible', -6, -3.96, 0, -3.96, 3.96, 0.88, 3.96, false, 'basalt_abyss_bed'),
      makeAabbCollider('col_c1_sub_s6_crucible_west_shelf', 'c1_sub_s6_magma_abyss_basalt_crucible', -6, -3.96, 0.66, -3.96, -1.1, 4.84, 3.96, false, 'basalt_column_terrace_west'),
      makeAabbCollider('col_c1_sub_s6_crucible_east_shelf', 'c1_sub_s6_magma_abyss_basalt_crucible', -6, 1.1, 0.66, -3.96, 3.96, 4.4, 3.96, false, 'basalt_column_terrace_east'),
      makeAabbCollider('col_c1_sub_s6_crucible_lava_rift', 'c1_sub_s6_magma_abyss_basalt_crucible', -6, -1.32, 0.22, -3.96, 1.32, 1.54, 3.96, true, 'molten_magma_rift_hazard'),
    ],
    budget: makeBiomeBudget(128, 15200, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s6_magma_abyss_basalt_crucible', 36, 30),
    elevationRange: [-156.0, -141.0],
    moistureRange: [0.02, 0.14],
    temperatureRange: [0.84, 1.0],
    topTurfPalette: [0x292524, 0x3f3a36, 0x1c1917],
    subSoilPalette: [0x1c1917, 0x0c0a09],
    cliffStrataPalette: [0x3f3f46, 0x27272a, 0x52525b],
    weatherPreference: 'volcanic_cinder_ashfall',
    ambientMood: 'magma_abyss_crucible',
    floraTypes: ['cinder_sulfur_crust', 'ember_thermophile_mat'],
    terrainMorphology: {
      baseFloorY: -149.0,
      ceilingSpanM: 31.0,
      hillAmplitudeM: 5.6,
      terraceStepHeightM: 1.65,
      terraceBlendWeight: 0.82,
      stalactiteDensity: 0.44,
      riverChannelWidthM: 0.0,
      riverDepthM: 2.35,
      waterSurfaceOffsetM: -2.0,
      sunkenLakeThreshold: 0.0,
      hasLavaRift: true,
      lavaRiftWidthM: 6.4,
    },
    lightingProfile: {
      mode: 'magma_upglow',
      skylightShaftProbability: 0.0,
      skylightWarmHex: 0xffb36b,
      bioColdPrimaryHex: 0xf97316,
      bioColdSecondaryHex: 0xef4444,
      magmaUpglowHex: 0xff5a1f,
      ambientLux: 0.44,
      fogHex: 0x2e1712,
      fogDensity: 0.017,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.0,
      mossAndFernWeight: 0.04,
      giantMushroomWeight: 0.05,
      stalagmiteWeight: 0.68,
      springWaterWeight: 0.0,
      sunkenReedWeight: 0.0,
      thermalVentWeight: 0.94,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s6_crucible_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 4,
        terraceAmplitudeVoxels: 4,
        terraceStepVoxels: 2,
        rockPalette: [0x27272a, 0x3f3f46, 0x18181b],
        topPalette: [0x3f3a36, 0x292524, 0x524b44],
        channelMode: 'lava',
        channelHalfWidth: 5,
        fluidLevelVoxel: 3,
        fluidPalette: [0xff5a1f, 0xfbbf24, 0xef4444],
        fluidChannel: CHANNEL_EMISSIVE,
      });

      // Central glowing crucible magma pool & incandescent core veins
      grid.fillSteppedBox(12, 2, 12, 23, 4, 23, 0xf97316, CHANNEL_EMISSIVE);
      grid.fillSteppedBox(15, 4, 15, 20, 4, 20, 0xfef08a, CHANNEL_EMISSIVE);

      // Stepped square basalt pillar clusters flanking both sides of the magma crucible
      const westColumns = [
        [3, 5, 16],
        [7, 8, 12],
        [4, 15, 21],
        [8, 22, 14],
        [3, 27, 18],
      ];
      for (let i = 0; i < westColumns.length; i += 1) {
        const [cx, cz, ch] = westColumns[i];
        grid.fillSteppedBox(cx, 3, cz, cx + 3, 3 + ch, cz + 3, i % 2 === 0 ? 0x27272a : 0x3f3f46, CHANNEL_ROCK);
        if (i % 2 === 0) {
          grid.fillSteppedBox(cx + 1, 3 + ch + 1, cz + 1, cx + 2, 3 + ch + 1, cz + 2, 0xf97316, CHANNEL_EMISSIVE);
        }
      }

      const eastColumns = [
        [28, 6, 19],
        [25, 13, 11],
        [29, 19, 23],
        [25, 26, 15],
      ];
      for (let i = 0; i < eastColumns.length; i += 1) {
        const [cx, cz, ch] = eastColumns[i];
        grid.fillSteppedBox(cx, 3, cz, cx + 3, 3 + ch, cz + 3, i % 2 === 0 ? 0x292524 : 0x44403c, CHANNEL_ROCK);
      }

      // Dwarven geothermal forge anvil platform overhanging east crucible rim
      grid.fillSteppedBox(21, 5, 15, 27, 8, 21, 0x57534e, CHANNEL_ROCK);
      grid.fillSteppedBox(22, 8, 17, 25, 11, 19, 0x78716c, CHANNEL_ROCK);
      grid.fillSteppedBox(23, 11, 18, 24, 11, 18, 0xfbbf24, CHANNEL_EMISSIVE);
    },
  },

  {
    id: 'c1_sub_s6_obsidian_vent_arch_rift',
    name: '黑曜烟囱热泉石桥裂谷',
    nameEn: 'Obsidian Vent Natural Arch Lava Rift',
    lore: '漆黑带玻璃光泽的黑曜岩天然石拱飞跨咆哮的第六层熔岩裂谷，两侧簇拥着不断喷吐硫磺火星的地热黑烟囱，是深入烬冠地核裂隙唯一的险峻通道。',
    stratumIndex: 6,
    canonicalStratumGroup: SUBTERRANEAN_STRATUM_IDS.STRATUM_6_MAGMA_ABYSS_CRUCIBLE,
    polityId: 'marches_ironthorn',
    nominalDepthBelowSurfaceM: -161.0,
    tags: ['subterranean', 'stratum_6', 'obsidian_arch', 'hydrothermal_vent', 'lava_rift', 'marches_ironthorn'],
    gridDims: [36, 36, 36],
    bounds: {
      min: { x: -3.96, y: 0, z: -3.96 },
      max: { x: 3.96, y: 7.92, z: 3.96 },
    },
    colliders: [
      makeAabbCollider('col_c1_sub_s6_rift_floor', 'c1_sub_s6_obsidian_vent_arch_rift', -6, -3.96, 0, -3.96, 3.96, 0.88, 3.96, false, 'obsidian_rift_bed'),
      makeAabbCollider('col_c1_sub_s6_obsidian_arch', 'c1_sub_s6_obsidian_vent_arch_rift', -6, -3.74, 1.32, -1.32, 3.74, 4.84, 1.32, false, 'obsidian_natural_arch_bridge'),
      makeAabbCollider('col_c1_sub_s6_vent_north', 'c1_sub_s6_obsidian_vent_arch_rift', -6, -3.52, 0.88, -3.52, -1.54, 6.16, -1.54, false, 'hydrothermal_black_smoker_nw'),
      makeAabbCollider('col_c1_sub_s6_rift_magma', 'c1_sub_s6_obsidian_vent_arch_rift', -6, -1.54, 0.22, -3.96, 1.54, 1.32, 3.96, true, 'lava_fissure_stream'),
    ],
    budget: makeBiomeBudget(122, 15000, 2),
    iconRecipe: makeBiomeIconRecipe('c1_sub_s6_obsidian_vent_arch_rift', 40, 28),
    elevationRange: [-168.0, -153.0],
    moistureRange: [0.02, 0.12],
    temperatureRange: [0.88, 1.0],
    topTurfPalette: [0x18181b, 0x27272a, 0x3f3f46],
    subSoilPalette: [0x09090b, 0x18181b],
    cliffStrataPalette: [0x27272a, 0x18181b, 0x52525b],
    weatherPreference: 'volcanic_cinder_ashfall',
    ambientMood: 'obsidian_vent_rift',
    floraTypes: ['sulfur_vent_crust', 'cinder_glass_shard'],
    terrainMorphology: {
      baseFloorY: -161.0,
      ceilingSpanM: 28.5,
      hillAmplitudeM: 6.0,
      terraceStepHeightM: 1.8,
      terraceBlendWeight: 0.76,
      stalactiteDensity: 0.52,
      riverChannelWidthM: 0.0,
      riverDepthM: 2.6,
      waterSurfaceOffsetM: -2.2,
      sunkenLakeThreshold: 0.0,
      hasLavaRift: true,
      lavaRiftWidthM: 5.8,
    },
    lightingProfile: {
      mode: 'magma_upglow',
      skylightShaftProbability: 0.0,
      skylightWarmHex: 0xffa94d,
      bioColdPrimaryHex: 0xfb923c,
      bioColdSecondaryHex: 0xdc2626,
      magmaUpglowHex: 0xe84c18,
      ambientLux: 0.39,
      fogHex: 0x261310,
      fogDensity: 0.019,
    },
    floraAndWaterWeights: {
      grassCoverWeight: 0.0,
      mossAndFernWeight: 0.02,
      giantMushroomWeight: 0.03,
      stalagmiteWeight: 0.74,
      springWaterWeight: 0.0,
      sunkenReedWeight: 0.0,
      thermalVentWeight: 0.98,
    },
    sculptWonderVolume(grid, variantSeed = 0) {
      const s = hashSeedString32(`s6_obsidian_${variantSeed}`);
      sculptKarstTerraceBase(grid, {
        seed: s,
        baseVoxels: 4,
        terraceAmplitudeVoxels: 4,
        terraceStepVoxels: 2,
        rockPalette: [0x18181b, 0x27272a, 0x3f3f46],
        topPalette: [0x1c1917, 0x292524, 0x3f3f46],
        channelMode: 'lava',
        channelHalfWidth: 6,
        fluidLevelVoxel: 3,
        fluidPalette: [0xe84c18, 0xf97316, 0xfacc15],
        fluidChannel: CHANNEL_EMISSIVE,
      });

      // Jagged stepped obsidian natural arch bridge spanning X = 3..32 across the lava rift
      const bridgeSteps = [
        [3, 8, 5, 10],
        [8, 13, 9, 14],
        [13, 18, 13, 18],
        [18, 23, 13, 18],
        [23, 28, 9, 14],
        [28, 33, 5, 10],
      ];
      for (let i = 0; i < bridgeSteps.length; i += 1) {
        const [x0, x1, y0, y1] = bridgeSteps[i];
        grid.fillSteppedBox(x0, y0, 14, x1, y1, 21, 0x18181b, CHANNEL_ROCK);
        // Glossy obsidian dorsal spines & glowing ember fissures
        grid.fillSteppedBox(x0 + 1, y1 + 1, 14, x1 - 1, y1 + 2, 15, 0x27272a, CHANNEL_ROCK);
        grid.fillSteppedBox(x0 + 1, y1 + 1, 20, x1 - 1, y1 + 2, 21, 0x27272a, CHANNEL_ROCK);
        if (i === 2 || i === 3) {
          grid.fillSteppedBox(x0 + 1, y0, 17, x1 - 1, y0, 18, 0xf97316, CHANNEL_EMISSIVE);
        }
      }
      // Solid grounded bridge buttresses on west & east banks
      grid.fillSteppedBox(2, 2, 13, 7, 6, 22, 0x27272a, CHANNEL_ROCK);
      grid.fillSteppedBox(29, 2, 13, 34, 6, 22, 0x27272a, CHANNEL_ROCK);

      // Towering hydrothermal black-smoker vent chimneys with glowing magma throats
      sculptHydrothermalChimney(grid, {
        cx: 7,
        baseY: 4,
        cz: 7,
        heightVoxels: 19,
        baseHalfW: 3,
        basaltHex: 0x27272a,
        obsidianHex: 0x18181b,
        sulfurRimHex: 0xd97706,
        magmaEmissiveHex: 0xff5a1f,
      });

      sculptHydrothermalChimney(grid, {
        cx: 28,
        baseY: 4,
        cz: 28,
        heightVoxels: 21,
        baseHalfW: 3,
        basaltHex: 0x27272a,
        obsidianHex: 0x18181b,
        sulfurRimHex: 0xeab308,
        magmaEmissiveHex: 0xf97316,
      });

      sculptHydrothermalChimney(grid, {
        cx: 29,
        baseY: 4,
        cz: 7,
        heightVoxels: 13,
        baseHalfW: 2,
        basaltHex: 0x292524,
        obsidianHex: 0x1c1917,
        sulfurRimHex: 0xd97706,
        magmaEmissiveHex: 0xfb923c,
      });
    },
  },
]);
