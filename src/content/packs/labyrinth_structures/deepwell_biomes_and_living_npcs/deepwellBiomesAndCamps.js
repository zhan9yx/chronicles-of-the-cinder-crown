/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/deepwellBiomesAndCamps.js
 * Part A: 24 original 100-Floor Deepwell heterogeneous biome strata & subterranean
 * safe-zone rest camps (18 `SubterraneanStratumBiomeBase` biome wonders covering Floors 1-100
 * + 6 `LabyrinthInhabitedStructureBase` enterable safe-zone rest camps with >= 1.8m clear doors).
 */

import {
  LabyrinthInhabitedStructureBase,
  SubterraneanStratumBiomeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  DEEPWELL_CAMP_VOXEL_M,
  DEEPWELL_SHARED_MATERIAL_KEYS,
  DEEPWELL_WONDER_VOXEL_M,
  buildBiomeWonderLayers,
  buildDeepwellVisual,
  buildSafeCampBuildingLayers,
  buildSafeCampSpatialMeta,
  computeDeclaredLayerBudget,
  computeLayersBoundsAndAudit,
} from './deepwellVoxelBuilder.js';
import { upgradeDeepwellPart1Entry } from './mastercraftPart1.js';

function makeAtlasIconRecipe(id, azimuthDeg = 36, elevationDeg = 26) {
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
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function createDeepwellBiomeWonderEntry(spec, idx) {
  const layers = buildBiomeWonderLayers(spec.motifKind, idx);
  const { bounds } = computeLayersBoundsAndAudit(layers, DEEPWELL_WONDER_VOXEL_M);
  const { declaredPrimitives, declaredVertices, declaredDrawCalls } = computeDeclaredLayerBudget(
    layers,
    DEEPWELL_WONDER_VOXEL_M,
    spec.palette12
  );
  const cap = ASSET_BUDGETS.biome_wonder;

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_terrace`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_biome_terrace',
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: 'biome_wonder',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls,
    sharedMaterialKeys: DEEPWELL_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: DEEPWELL_WONDER_VOXEL_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const deepwellFloorBand = Object.freeze([spec.floorBand[0], spec.floorBand[1]]);
  const stratumIndex = Math.min(6, Math.max(1, Math.ceil((spec.floorBand[0] / 100) * 6)));

  const entry = Object.freeze({
    id: spec.id,
    i18nKey: `pack.c7.labyrinth_structures.${spec.id}.name`,
    i18nLoreKey: `pack.c7.labyrinth_structures.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'biome_wonder',
    domain: 'labyrinth_structures',
    baseClass: 'SubterraneanStratumBiomeBase',
    deepwellFloorBand,
    tags: Object.freeze(['deepwell', 'heterogeneous_stratum', ...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe: makeAtlasIconRecipe(spec.id, 38, 27),
    createInstance() {
      const inst = new SubterraneanStratumBiomeBase({
        id: spec.id,
        name: spec.name,
        lore: spec.lore,
        tags: ['deepwell', ...spec.tags],
        stratumIndex,
        stratumId: spec.id,
        nominalDepthBelowSurfaceM: -spec.floorBand[0] * 8,
        lightingProfile: {
          mode: spec.lightMode,
          skylightWarmHex: spec.palette12[8],
          bioColdPrimaryHex: spec.palette12[9],
          bioColdSecondaryHex: spec.palette12[10],
          magmaUpglowHex: spec.palette12[11],
          ambientLux: 0.36,
        },
      });
      inst.deepwellFloorBand = deepwellFloorBand;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildDeepwellVisual(entry, layers, spec.palette12, ctx);
    },
  });

  return entry;
}

function createDeepwellSafeCampEntry(spec, idx) {
  const layers = buildSafeCampBuildingLayers(spec.campStyle);
  const { bounds } = computeLayersBoundsAndAudit(layers, DEEPWELL_CAMP_VOXEL_M);
  const { declaredPrimitives, declaredVertices, declaredDrawCalls } = computeDeclaredLayerBudget(
    layers,
    DEEPWELL_CAMP_VOXEL_M,
    spec.palette12
  );
  const cap = ASSET_BUDGETS.building;
  const { colliders, buildingMeta } = buildSafeCampSpatialMeta({
    id: spec.id,
    ordinal: idx + 1,
    buildingRole: spec.buildingRole,
    polityId: spec.polityId,
    bounds,
  });

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls,
    sharedMaterialKeys: DEEPWELL_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: DEEPWELL_CAMP_VOXEL_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const deepwellFloorBand = Object.freeze([spec.floorBand[0], spec.floorBand[1]]);
  const stratumIndex = Math.min(6, Math.max(1, Math.ceil((spec.floorBand[0] / 100) * 6)));

  const entry = Object.freeze({
    id: spec.id,
    i18nKey: `pack.c7.labyrinth_structures.${spec.id}.name`,
    i18nLoreKey: `pack.c7.labyrinth_structures.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'building',
    domain: 'labyrinth_structures',
    baseClass: 'LabyrinthInhabitedStructureBase',
    deepwellFloorBand,
    tags: Object.freeze(['deepwell', 'safe_zone_camp', ...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    buildingMeta,
    budget,
    iconRecipe: makeAtlasIconRecipe(spec.id, 35, 25),
    createInstance() {
      const inst = new LabyrinthInhabitedStructureBase({
        id: spec.id,
        name: spec.name,
        lore: spec.lore,
        tags: ['deepwell', 'safe_zone_camp', ...spec.tags],
        structureArchetype: spec.structureArchetype,
        compatibleStrata: [stratumIndex],
        requiresRiverbank: spec.campStyle === 'boatyard',
        foundationSkirtDepthM: 2.4,
        footprintWidthM: 6.4,
        footprintDepthM: 5.2,
        wallHeightM: 3.4,
        stories: 1,
        doorSide: '+z',
        leftBehindJournals: [
          {
            slotId: `${spec.id}_log_01`,
            titleZh: spec.journalTitleZh,
            authorRoleZh: spec.journalAuthorZh,
            localOffset: { x: 1.4, y: 0.85, z: -0.4 },
            excerptZh: spec.journalExcerptZh,
          },
        ],
      });
      inst.deepwellFloorBand = deepwellFloorBand;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildDeepwellVisual(entry, layers, spec.palette12, ctx);
    },
  });

  return entry;
}

const RAW_DEEPWELL_BIOME_SPECS = Object.freeze([
  {
    id: 'c7_dw_weathered_wellhead_steps',
    name: '风化井口阶',
    nameEn: 'Weathered Deepwell Entry Steps',
    lore: '深井首层接引天光的螺旋风化石阶，石缝钻出耐阴蕨草，井栏铁桩拴着先遣队垂向幽暗井道的粗麻绳。',
    floorBand: [1, 6],
    motifKind: 'stepped_well_stair_gallery',
    lightMode: 'skylight_shafts',
    tags: ['floor_1_6', 'skylight_entry', 'stone_stair'],
    palette12: [
      0x7d786f, 0x948e83, 0x615c54, 0x4f6e43,
      0x5e422b, 0x7c593c, 0x454c54, 0xa89267,
      0xf5d68e, 0xd9ef9f, 0x8fb874, 0x6a8f52,
    ],
  },
  {
    id: 'c7_dw_bronze_bell_echo_gallery',
    name: '铜钟回音廊',
    nameEn: 'Patina Bronze Chime Echo Gallery',
    lore: '拱廊梁下悬着数口绿锈古铜钟，风穿井道便撞出低沉余音，探井客常借钟声回响探听前方岔路深浅。',
    floorBand: [7, 12],
    motifKind: 'stepped_well_stair_gallery',
    lightMode: 'skylight_shafts',
    tags: ['floor_7_12', 'echo_corridor', 'bronze_chime'],
    palette12: [
      0x596266, 0x707b80, 0x434b4f, 0x3d6b58,
      0x573d28, 0x7a5c38, 0x3f7868, 0x9e7d47,
      0x7de0c3, 0xe8b966, 0x56b89e, 0xc79246,
    ],
  },
  {
    id: 'c7_dw_white_salt_crystal_slope',
    name: '白盐结晶坡',
    nameEn: 'Brine-Crusted White Salt Terrace',
    lore: '干涸古卤水凝成层叠如梯田的雪白盐晶坡，踩上去嘎吱作响，盐壳下偶能撬出封存百年的洁净岩盐块。',
    floorBand: [13, 18],
    motifKind: 'terraced_mineral_cascade',
    lightMode: 'skylight_shafts',
    tags: ['floor_13_18', 'salt_terrace', 'mineral_harvest'],
    palette12: [
      0xd9dede, 0xedf2f2, 0xb7c0c2, 0x95a4a8,
      0x6b4e35, 0x876446, 0x576169, 0xb89668,
      0xaee8f5, 0xf7e1c6, 0xffffff, 0x7ec8db,
    ],
  },
  {
    id: 'c7_dw_dark_river_ferry_crossing',
    name: '暗河摆渡口',
    nameEn: 'Subterranean River Raft Crossing',
    lore: '冰冷暗河在此放缓成深潭，青石渡台立着绞索木桩与引航铜灯，旧平底木筏正泊在浅阶边待客过河。',
    floorBand: [19, 24],
    motifKind: 'underground_waterway_wharf',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_19_24', 'dark_river', 'raft_ferry'],
    palette12: [
      0x4a555e, 0x626f7a, 0x374047, 0x3d6652,
      0x69482e, 0x855e3d, 0x4f3622, 0xa8824a,
      0x2c6e85, 0x3b8aa3, 0xffc46b, 0x56b8a2,
    ],
  },
  {
    id: 'c7_dw_giant_root_trestle_span',
    name: '巨根悬栈桥',
    nameEn: 'World-Root Suspended Trestle Span',
    lore: '地表古树粗壮主根刺穿岩穹横跨裂谷，前人顺着盘结树根铺设杉木栈板与护栏，脚下便是百尺深涧。',
    floorBand: [25, 30],
    motifKind: 'chasm_trestle_and_floating_crags',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_25_30', 'root_bridge', 'chasm_crossing'],
    palette12: [
      0x544b42, 0x6b5d4d, 0x3f372e, 0x466b3d,
      0x754f30, 0x91653f, 0x593b23, 0xad8355,
      0x88d96c, 0x62bf84, 0xf0c46c, 0x479964,
    ],
  },
  {
    id: 'c7_dw_fluorite_star_vault_cavern',
    name: '萤石星穹窟',
    nameEn: 'Fluorite Starlight Vault Cavern',
    lore: '高阔洞顶嵌满青蓝与浅紫八角萤石簇，幽光映亮地面浅水洼，宛如地底倒悬的一片静谧寒夜星穹。',
    floorBand: [31, 36],
    motifKind: 'crystal_pillar_forest',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_31_36', 'fluorite_cavern', 'starlight_pool'],
    palette12: [
      0x393e52, 0x4d546e, 0x292d3d, 0x385e58,
      0x5e4633, 0x785b44, 0x677285, 0x9ca8bd,
      0x5ce1e6, 0x9b72f2, 0x70a9ff, 0x3785a8,
    ],
  },
  {
    id: 'c7_dw_rusted_armor_war_causeway',
    name: '锈甲古战道',
    nameEn: 'Rusted Halberd Bastion Causeway',
    lore: '狭窄石道两侧插满折断长戟与斑驳铁盾，石板刻着旧朝边军拒守深井裂口时的队列标线与战旗底座。',
    floorBand: [37, 42],
    motifKind: 'industrial_relic_causeway',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_37_42', 'ancient_battlefield', 'rusted_arms'],
    palette12: [
      0x57534e, 0x6e6963, 0x403d39, 0x4c5c43,
      0x6e422b, 0x87563a, 0x545c63, 0x9c4230,
      0xe07a38, 0xf2b45c, 0x8ab8a8, 0xb8532e,
    ],
  },
  {
    id: 'c7_dw_boiling_spring_steam_bridge',
    name: '沸泉蒸汽桥',
    nameEn: 'Sulfur Boiling Spring Steam Span',
    lore: '滚烫硫磺热泉在桥下嘶嘶翻涌，水汽凝在玄武石栏上滑腻潮热，桥头石龛备着供旅人烘衣的导热铁架。',
    floorBand: [43, 48],
    motifKind: 'underground_waterway_wharf',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_43_48', 'geothermal_spring', 'steam_span'],
    palette12: [
      0x4f4a45, 0x696157, 0x383430, 0x7d7a3b,
      0x634832, 0x495259, 0x353c42, 0xb89644,
      0x48b8a0, 0x6bd4ba, 0xf5c84c, 0xd98236,
    ],
  },
  {
    id: 'c7_dw_maglev_shattered_crag_vale',
    name: '磁浮碎岩谷',
    nameEn: 'Lodestone Suspended Crag Rift',
    lore: '富磁铁矿脉托起高低错落的阶梯岩台，铁锁连桥将各处磁岩墩紧扣相连，罗盘指针在此会不停轻颤。',
    floorBand: [49, 54],
    motifKind: 'chasm_trestle_and_floating_crags',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_49_54', 'lodestone_rift', 'chain_span'],
    palette12: [
      0x3d434f, 0x525a6b, 0x2a2f38, 0x45596b,
      0x5c6470, 0x757f8f, 0x3b404a, 0x9aa6b8,
      0x59c2ff, 0x809fff, 0xc2e6ff, 0x3d7acc,
    ],
  },
  {
    id: 'c7_dw_amber_resin_petrified_grove',
    name: '琥珀封脂林',
    nameEn: 'Petrified Amber Resin Pillar Grove',
    lore: '远古地底松脂化石林立如柱，金黄通透的树脂层里封着奇异古虫与蕨叶，敲击柱身会传出清脆木磬声。',
    floorBand: [55, 60],
    motifKind: 'crystal_pillar_forest',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_55_60', 'amber_pillars', 'fossil_resin'],
    palette12: [
      0x4f3d2f, 0x69513e, 0x382b21, 0x4f663b,
      0x785230, 0x94683d, 0x5c3e24, 0xb5884a,
      0xf2a922, 0xffca4b, 0xe07b1b, 0x9c5a19,
    ],
  },
  {
    id: 'c7_dw_sunken_hull_blackwater_cove',
    name: '沉船黑水湾',
    nameEn: 'Sunken Keel Blackwater Cove',
    lore: '地下暗湖回水湾搁着半截古旧木船龙骨，船板爬满夜光水苔，退水时能踏着压舱石摸进残破货舱。',
    floorBand: [61, 66],
    motifKind: 'underground_waterway_wharf',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_61_66', 'underground_lake', 'sunken_wreck'],
    palette12: [
      0x343d42, 0x475359, 0x242b2e, 0x2f5e4e,
      0x523c2b, 0x6b4f39, 0x3b2b1e, 0x7a8587,
      0x1f4552, 0x2b5c6b, 0x6ce6b8, 0x49b395,
    ],
  },
  {
    id: 'c7_dw_stalactite_dripstone_hall',
    name: '钟乳滴水厅',
    nameEn: 'Karst Dripstone Echoing Hall',
    lore: '千百根阶梯石笋与石柱交错成林，清冽水滴落入钙华石池叮咚成曲，池水饮之甘寒能解长途燥渴。',
    floorBand: [67, 72],
    motifKind: 'terraced_mineral_cascade',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_67_72', 'karst_dripstone', 'clear_pool'],
    palette12: [
      0x787062, 0x948a79, 0x5c554a, 0x4b6e58,
      0x5e4936, 0x7a6048, 0x4f5961, 0xa89b82,
      0x68c7d4, 0x8be0eb, 0xdbe8bd, 0x4ca3b0,
    ],
  },
  {
    id: 'c7_dw_basalt_hex_column_terrace',
    name: '玄武六方柱',
    nameEn: 'Stepped Basalt Organ-Pipe Terrace',
    lore: '墨黑棱柱状玄武岩如风琴管般层层拔起，柱顶平整好似天然棋盘阶台，岩隙间偶见青纹银细脉闪光。',
    floorBand: [73, 78],
    motifKind: 'crystal_pillar_forest',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_73_78', 'basalt_columns', 'veinsilver_seam'],
    palette12: [
      0x2c3036, 0x3d434c, 0x1e2126, 0x3b544c,
      0x574331, 0x6b7582, 0x4c545e, 0x8e9bab,
      0x99e6ff, 0xc2f0ff, 0x6bb8d9, 0x3b6e85,
    ],
  },
  {
    id: 'c7_dw_mycelium_hammock_canopy',
    name: '菌丝吊床群',
    nameEn: 'Giant Mycelium Web Canopy',
    lore: '柔韧雪白巨菌丝在两壁间织成厚实悬网，踩上去微带弹性，采菌客常借上层干爽菌网躲避谷底潮虫。',
    floorBand: [79, 83],
    motifKind: 'chasm_trestle_and_floating_crags',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_79_83', 'mycelium_canopy', 'fungal_net'],
    palette12: [
      0x474252, 0x5d576b, 0x332f3b, 0x3f6354,
      0xd9d2c5, 0xebe5da, 0xb8afa0, 0x8c7b65,
      0x75f0c7, 0xb58cff, 0xf2e394, 0x4cb896,
    ],
  },
  {
    id: 'c7_dw_clockwork_sluice_floodgate',
    name: '发条水闸门',
    nameEn: 'Ancient Brass Cogwheel Sluiceway',
    lore: '考工先贤筑起的青铜齿盘止水巨闸，借暗河落差带动配重铁箱升降，闸旁刻着清晰的水位泄洪刻度。',
    floorBand: [84, 88],
    motifKind: 'industrial_relic_causeway',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_84_88', 'clockwork_sluice', 'ancient_hydraulics'],
    palette12: [
      0x52585e, 0x697078, 0x3c4145, 0x3c695e,
      0x9e7438, 0xb88a46, 0x5c6670, 0x457568,
      0x5cd6c8, 0xffc859, 0x82ede0, 0x368f85,
    ],
  },
  {
    id: 'c7_dw_molten_gold_shaft_platform',
    name: '熔金竖井台',
    nameEn: 'Magma-Lit Firebrick Survey Deck',
    lore: '深层地热映红竖井石壁，耐火砖砌成的探矿悬台探入热浪上方，铁栏挂着测温铜牌与隔热石棉披风。',
    floorBand: [89, 93],
    motifKind: 'industrial_relic_causeway',
    lightMode: 'magma_upglow',
    tags: ['floor_89_93', 'geothermal_shaft', 'firebrick_deck'],
    palette12: [
      0x3b2a26, 0x543b35, 0x261b18, 0x6e4730,
      0x5c6066, 0x787d85, 0x996b36, 0xc29248,
      0xff6a1f, 0xffaa33, 0xffdc73, 0xc73b18,
    ],
  },
  {
    id: 'c7_dw_rime_ice_crystal_corridor',
    name: '霜结冰晶廊',
    nameEn: 'Subzero Hoarfrost Prism Corridor',
    lore: '奇异寒脉将整条石廊冻出棱角分明的蓝白冰晶柱，呼气成霜，冰层下隐约可见完好封冻的古探险路标。',
    floorBand: [94, 98],
    motifKind: 'terraced_mineral_cascade',
    lightMode: 'bioluminescent_giant_fungi',
    tags: ['floor_94_98', 'rime_frost', 'ice_corridor'],
    palette12: [
      0x4f6375, 0x688096, 0x394857, 0x7f9bb3,
      0x594536, 0x735b48, 0x8596a6, 0xb0c2d4,
      0xa6ecff, 0xdbf8ff, 0x69c9f2, 0x4aa3cc,
    ],
  },
  {
    id: 'c7_dw_deepwell_hundredth_threshold',
    name: '深井百层门',
    nameEn: 'Hundredth-Floor Obsidian Gatehouse',
    lore: '直抵深井第百层底部的黑曜巨石门阙，双柱镌满历代探井队留下的平安刻痕，门缝透出沉稳金色微光。',
    floorBand: [99, 100],
    motifKind: 'stepped_well_stair_gallery',
    lightMode: 'magma_upglow',
    tags: ['floor_99_100', 'bottom_threshold', 'obsidian_gate'],
    palette12: [
      0x25232b, 0x373440, 0x18161c, 0x4d4659,
      0x8c6d36, 0xb08b46, 0x5c5866, 0xd4ad59,
      0xffc94d, 0xffe494, 0xe08b2b, 0x9e621f,
    ],
  },
]);

const RAW_DEEPWELL_SAFE_CAMP_SPECS = Object.freeze([
  {
    id: 'c7_dw_camp_outpost_pavilion',
    name: '深井前哨帐',
    nameEn: 'Upper Deepwell Stone-Canvas Outpost',
    lore: '浅层台地围着矮石墙搭起的厚帆布石木前哨屋，门口挂着防风铜灯，屋内备有行军热汤锅与换班铺位。',
    floorBand: [5, 15],
    campStyle: 'outpost_pavilion',
    buildingRole: 'deepwell_safe_camp_outpost',
    polityId: 'kingdom_morningstar',
    structureArchetype: 'semi_sunken_stone_timber_cottage',
    journalTitleZh: '浅层前哨值夜簿',
    journalAuthorZh: '守井什长高文',
    journalExcerptZh: '初下深井的小队切记在五层前哨核对绳结与火绒，汤锅旁留有干饼与井口风向记录。',
    tags: ['safe_camp', 'upper_deepwell', 'hearth_rest'],
    palette12: [
      0x5e5a52, 0x787369, 0x8f7e63, 0xa89879,
      0x593e28, 0x755337, 0xb8a582, 0x997a45,
      0xe86a2c, 0xffbe59, 0xf5d68e, 0xb5b0a8,
    ],
  },
  {
    id: 'c7_dw_camp_cliff_lee_shelter',
    name: '岩壁避风棚',
    nameEn: 'Rock-Wall Leeward Slate Shelter',
    lore: '顺着内凹岩壁砌起的半嵌石木歇脚屋，厚实斜坡板岩顶能挡落石滴水，壁炉柴火把石炕烘得干爽暖和。',
    floorBand: [20, 35],
    campStyle: 'lee_shelter',
    buildingRole: 'deepwell_safe_camp_shelter',
    polityId: 'marches_ironthorn',
    structureArchetype: 'dwarven_ward_stone_lodge',
    journalTitleZh: '避风石棚烘衣记',
    journalAuthorZh: '巡路老兵巴克',
    journalExcerptZh: '过暗河后靴袜湿透最易冻伤，石炕下通着壁炉烟道，歇半个时辰便能恢复体力。',
    tags: ['safe_camp', 'cliff_shelter', 'warm_kangs'],
    palette12: [
      0x52575e, 0x6b717a, 0x3f4752, 0x2f363f,
      0x543a26, 0x6e4d33, 0x856042, 0x9c8468,
      0xd95f26, 0xf2b04c, 0xffe099, 0xa8afb5,
    ],
  },
  {
    id: 'c7_dw_camp_dark_river_boatyard',
    name: '暗河修船坞',
    nameEn: 'Subterranean River Boatwright Camp',
    lore: '紧挨地下河湾修筑的石拱船坞营房，门阔足以推入平底木舟，木架整齐码着桐油麻丝与备用船桨。',
    floorBand: [36, 50],
    campStyle: 'boatyard',
    buildingRole: 'deepwell_safe_camp_boatyard',
    polityId: 'kingdom_greyharbor_south',
    structureArchetype: 'underground_river_watermill',
    journalTitleZh: '暗河船工修补录',
    journalAuthorZh: '老船匠鲁平',
    journalExcerptZh: '中层暗河多尖锐钙华暗礁，出坞前务必在船头外覆一层铁皮并用桐油灰填实缝隙。',
    tags: ['safe_camp', 'river_boatyard', 'ferry_repair'],
    palette12: [
      0x4c585c, 0x657478, 0x38494f, 0x2a383d,
      0x63452c, 0x7d5839, 0x946d48, 0xb08d59,
      0xe06d2b, 0xf5c463, 0x8ce6d4, 0xa6b5b8,
    ],
  },
  {
    id: 'c7_dw_camp_adit_supply_hearth',
    name: '矿道补给炉',
    nameEn: 'Basalt Adit Twin-Hearth Supply Station',
    lore: '旧矿道交汇处的玄武岩拱顶补给站，双膛红砖炭炉终日不熄，既能热饭烘靴也能替探井队应急修镐。',
    floorBand: [51, 68],
    campStyle: 'supply_hearth',
    buildingRole: 'deepwell_safe_camp_forge',
    polityId: 'commonwealth_copperanvil',
    structureArchetype: 'monster_chef_hunter_safehouse',
    journalTitleZh: '深矿双炉火候志',
    journalAuthorZh: '炉工班长杜根',
    journalExcerptZh: '左膛无烟硬炭专供修补鹤嘴镐与甲扣，右膛文火煨着咸肉豆汤，取食请自觉添一块煤砖。',
    tags: ['safe_camp', 'supply_forge', 'twin_hearth'],
    palette12: [
      0x424045, 0x59565e, 0x7a3b30, 0x5c2c24,
      0x5c422e, 0x75553c, 0x697078, 0xa88246,
      0xf25c1d, 0xffad42, 0xffd97d, 0x9e9a95,
    ],
  },
  {
    id: 'c7_dw_camp_glowmoss_apothecary',
    name: '萤光药师营',
    nameEn: 'Fluorite-Lit Apothecary Sanctuary',
    lore: '借萤石柔光培育草药的地下石木药庐，檐下晾满驱瘴菌干，木柜常备解毒汤剂与干净止血亚麻绷带。',
    floorBand: [69, 85],
    campStyle: 'apothecary',
    buildingRole: 'deepwell_safe_camp_apothecary',
    polityId: 'neutral_mistfen_apothecary_coven',
    structureArchetype: 'semi_sunken_stone_timber_cottage',
    journalTitleZh: '深层驱瘴配药单',
    journalAuthorZh: '驻井药师白薇',
    journalExcerptZh: '七十层以下湿寒气重，饮水前投半片焙干萤光薄荷可防腹痛，柜内绷带用完请留字补登记。',
    tags: ['safe_camp', 'apothecary_hut', 'antidote_station'],
    palette12: [
      0x4b5752, 0x63736c, 0x3b5949, 0x2c4237,
      0x5e4733, 0x785c43, 0x6b8764, 0xb8a886,
      0x62e0b8, 0x99f2d6, 0xf5ca6e, 0xa8bab2,
    ],
  },
  {
    id: 'c7_dw_camp_winch_cage_station',
    name: '升降吊笼台',
    nameEn: 'Abyssal Iron-Winch Hoist Station',
    lore: '深层竖井旁加固铁梁砌成的绞盘营房，粗铁链连接上下运货方笼，守台老匠正握着制动木杆核对号牌。',
    floorBand: [86, 99],
    campStyle: 'winch_station',
    buildingRole: 'deepwell_safe_camp_hoist',
    polityId: 'neutral_clockwork_relic_expedition',
    structureArchetype: 'dwarven_ward_stone_lodge',
    journalTitleZh: '百层绞盘升降规',
    journalAuthorZh: '司闸考工师莫顿',
    journalExcerptZh: '重货入笼须四角配平，听见三短一长铜铃声方可松开棘轮制动杆，严禁超载急放。',
    tags: ['safe_camp', 'hoist_station', 'lower_deepwell'],
    palette12: [
      0x3d424a, 0x545b66, 0x4f4339, 0x383029,
      0x634832, 0x59626b, 0x8f6c38, 0xb58c4a,
      0xed6a26, 0xffbf4d, 0xffe38f, 0x9aa1a8,
    ],
  },
]);

export const DEEPWELL_BIOME_WONDER_ENTRIES = Object.freeze(
  RAW_DEEPWELL_BIOME_SPECS.map((spec, idx) => createDeepwellBiomeWonderEntry(spec, idx))
);

export const DEEPWELL_SAFE_CAMP_ENTRIES = Object.freeze(
  RAW_DEEPWELL_SAFE_CAMP_SPECS.map((spec, idx) => upgradeDeepwellPart1Entry(createDeepwellSafeCampEntry(spec, idx)))
);
