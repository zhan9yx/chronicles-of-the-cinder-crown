/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/rareCropsAndOrchardsCatalog.js
 * 12 three-stage rare mutant crops and heirloom orchard trees (category: 'flora',
 * baseClass: 'BiomeAndLandformBase') with dynamic `growthStage` ('seedling' -> 'flowering' -> 'fruiting')
 * 3D micro-voxel geometry and C9 `discoveryMeta`.
 */

import { RareHarvestVoxelVolume, normalizeGrowthStage } from './rareHarvestVoxelMesher.js';

function makeThreeStages(cfg) {
  return Object.freeze([
    Object.freeze({
      stageId: 'seedling',
      labelZh: '幼苗期',
      daysToReach: cfg.days[0],
      heightMeters: cfg.heights[0],
      primaryFoliageHex: cfg.sproutHex,
      accentFlowerOrFruitHex: cfg.leafHex,
      yieldMin: 0,
      yieldMax: 0,
    }),
    Object.freeze({
      stageId: 'flowering',
      labelZh: '扬花期',
      daysToReach: cfg.days[1],
      heightMeters: cfg.heights[1],
      primaryFoliageHex: cfg.leafHex,
      accentFlowerOrFruitHex: cfg.flowerHex,
      yieldMin: 0,
      yieldMax: 0,
    }),
    Object.freeze({
      stageId: 'fruiting',
      labelZh: '熟果期',
      daysToReach: cfg.days[2],
      heightMeters: cfg.heights[2],
      primaryFoliageHex: cfg.leafDeepHex,
      accentFlowerOrFruitHex: cfg.fruitHex,
      yieldMin: cfg.yieldRange[0],
      yieldMax: cfg.yieldRange[1],
    }),
  ]);
}

/**
 * Sculpts the shared stone-curbed fertile terrace bed + wooden cultivator label stake
 * so even the seedling stage has rich botanical craft and >= 10 exposed colors.
 */
function stampCultivatedPlotBase(vol, p) {
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  // Stone curb border + mossy corners (y = 0..1)
  vol.box(1, 0, 1, maxX - 1, 1, maxZ - 1, p.curbStone);
  vol.box(1, 1, 1, 2, 1, 2, p.curbMoss);
  vol.box(maxX - 2, 1, maxZ - 2, maxX - 1, 1, maxZ - 1, p.curbMoss);
  // Dark subsoil + rich topsoil + mineral mulch ridge (y = 0..2)
  vol.box(2, 0, 2, maxX - 2, 1, maxZ - 2, p.soilDark);
  vol.box(2, 2, 2, maxX - 2, 2, maxZ - 2, p.soilLoam);
  vol.box(3, 2, 3, 4, 2, maxZ - 3, p.mulchFleck);
  // Corner wooden nursery tag stake + painted plaque
  vol.box(maxX - 3, 2, 2, maxX - 3, 5, 2, p.stakeWood);
  vol.box(maxX - 4, 4, 2, maxX - 2, 5, 2, p.tagPlaque);
}

/**
 * Dynamic 3-stage micro-voxel sculptor across 6 botanical growth archetypes.
 * Guaranteed: bounds.min.y === 0, 0 floating voxels (6-BFS), >= 10 exposed colors on every stage,
 * primitiveStamps <= 44 (cap 48), vertexCount <= 2200 (cap 2400), drawCalls === 1.
 */
export function sculptRareCropOrOrchard(spec, rawStage = 'fruiting') {
  const stage = normalizeGrowthStage(rawStage);
  const p = spec.palette;
  const vol = new RareHarvestVoxelVolume(spec.grid.sx, spec.grid.sy, spec.grid.sz, spec.voxelSizeMeters, 1);
  const cx = vol.cx;
  const cz = vol.cz;

  stampCultivatedPlotBase(vol, p);

  const arch = spec.sculptArchetype;

  if (arch === 'crystal_grain_terrace') {
    const stalkTop = stage === 'seedling' ? 6 : stage === 'flowering' ? 10 : 13;
    for (const [ox, oz] of [
      [-3, -2],
      [0, -2],
      [3, -2],
      [-3, 2],
      [0, 2],
      [3, 2],
    ]) {
      vol.box(cx + ox, 3, cz + oz, cx + ox, stalkTop, cz + oz, stage === 'seedling' ? p.leafSprout : p.stemBase);
      vol.box(cx + ox - 1, stalkTop - 1, cz + oz, cx + ox + 1, stalkTop - 1, cz + oz, p.leafMain);
      if (stage === 'seedling') {
        vol.set(cx + ox, stalkTop + 1, cz + oz, p.fruitHighlight);
      } else if (stage === 'flowering') {
        vol.box(cx + ox, stalkTop + 1, cz + oz, cx + ox, stalkTop + 2, cz + oz, p.flowerPetal);
        vol.set(cx + ox + 1, stalkTop + 1, cz + oz, p.flowerCore);
      } else {
        vol.box(cx + ox, stalkTop + 1, cz + oz, cx + ox + 1, stalkTop + 2, cz + oz, p.fruitMain);
        vol.set(cx + ox + 1, stalkTop, cz + oz, p.fruitHighlight);
      }
    }
  } else if (arch === 'trellis_vine_crop') {
    // Stone/timber A-trellis frame grounded in bed
    const postTop = stage === 'seedling' ? 8 : 13;
    vol.box(3, 3, cz, 3, postTop, cz, p.stemBase);
    vol.box(vol.sx - 4, 3, cz, vol.sx - 4, postTop, cz, p.stemBase);
    vol.box(3, postTop, cz, vol.sx - 4, postTop, cz, p.stakeWood);
    if (stage === 'seedling') {
      vol.box(4, 3, cz - 1, 6, 6, cz + 1, p.leafSprout);
      vol.box(vol.sx - 7, 3, cz - 1, vol.sx - 5, 6, cz + 1, p.leafMain);
      vol.set(5, 7, cz, p.fruitHighlight);
    } else if (stage === 'flowering') {
      vol.box(3, 6, cz - 1, vol.sx - 4, 12, cz + 1, [p.leafMain, p.leafSprout]);
      vol.box(5, 8, cz - 2, 7, 10, cz + 2, p.flowerPetal);
      vol.box(9, 9, cz - 2, 11, 11, cz + 2, p.flowerCore);
    } else {
      vol.box(3, 7, cz - 2, vol.sx - 4, 13, cz + 2, [p.leafMain, p.leafSprout]);
      vol.box(5, 5, cz - 1, 6, 7, cz + 1, p.fruitMain);
      vol.box(8, 4, cz - 1, 9, 7, cz + 1, p.fruitMain);
      vol.box(11, 5, cz - 1, 12, 7, cz + 1, p.fruitHighlight);
      vol.set(8, 8, cz + 2, p.flowerPetal);
    }
  } else if (arch === 'cloud_tea_terrace') {
    if (stage === 'seedling') {
      vol.box(cx - 3, 3, cz - 2, cx - 1, 5, cz + 2, p.leafSprout);
      vol.box(cx + 1, 3, cz - 2, cx + 3, 5, cz + 2, p.leafMain);
      vol.set(cx - 2, 6, cz, p.fruitHighlight);
    } else if (stage === 'flowering') {
      vol.box(cx - 4, 3, cz - 3, cx + 4, 7, cz + 3, [p.leafMain, p.leafSprout]);
      vol.box(cx - 3, 8, cz - 2, cx + 3, 9, cz + 2, p.leafSprout);
      vol.box(cx - 2, 9, cz - 2, cx - 1, 10, cz - 1, p.flowerPetal);
      vol.box(cx + 1, 9, cz + 1, cx + 2, 10, cz + 2, p.flowerCore);
    } else {
      vol.box(cx - 5, 3, cz - 3, cx + 5, 8, cz + 3, [p.leafMain, p.stemBase]);
      vol.box(cx - 4, 9, cz - 2, cx + 4, 11, cz + 2, [p.leafSprout, p.fruitMain]);
      vol.box(cx - 2, 12, cz - 1, cx + 2, 12, cz + 1, p.fruitHighlight);
      vol.set(cx, 12, cz + 1, p.flowerPetal);
    }
  } else if (arch === 'luminescent_fungus_cluster') {
    // Grounded mossy nurse-log across center
    vol.box(3, 3, cz - 2, vol.sx - 4, 4, cz + 2, p.stemBase);
    if (stage === 'seedling') {
      vol.box(cx - 2, 5, cz - 1, cx - 1, 6, cz, p.leafSprout);
      vol.box(cx + 1, 5, cz, cx + 2, 7, cz + 1, p.fruitMain);
      vol.set(cx + 1, 8, cz, p.fruitHighlight);
    } else if (stage === 'flowering') {
      vol.box(cx - 3, 5, cz - 1, cx - 2, 8, cz, p.leafSprout);
      vol.box(cx - 4, 8, cz - 2, cx - 1, 9, cz + 1, p.flowerPetal);
      vol.box(cx + 1, 5, cz, cx + 2, 9, cz + 1, p.leafMain);
      vol.box(cx, 9, cz - 1, cx + 3, 10, cz + 2, p.flowerCore);
    } else {
      vol.box(cx - 3, 5, cz - 1, cx - 2, 9, cz, p.leafSprout);
      vol.box(cx - 5, 9, cz - 3, cx, 11, cz + 2, [p.fruitMain, p.flowerPetal]);
      vol.box(cx + 1, 5, cz, cx + 2, 11, cz + 1, p.leafSprout);
      vol.box(cx - 1, 11, cz - 2, cx + 4, 13, cz + 3, [p.fruitMain, p.fruitHighlight]);
      vol.box(cx + 3, 5, cz - 2, cx + 4, 7, cz - 1, p.flowerCore);
    }
  } else if (arch === 'bush_fruit_ridge') {
    if (stage === 'seedling') {
      vol.box(cx - 1, 3, cz - 1, cx + 1, 5, cz + 1, p.stemBase);
      vol.box(cx - 2, 5, cz - 2, cx + 2, 6, cz + 2, p.leafSprout);
      vol.set(cx, 7, cz, p.leafMain);
    } else if (stage === 'flowering') {
      vol.box(cx - 1, 3, cz - 1, cx + 1, 7, cz + 1, p.stemBase);
      vol.box(cx - 4, 6, cz - 3, cx + 4, 9, cz + 3, [p.leafMain, p.leafSprout]);
      vol.box(cx - 3, 10, cz - 2, cx - 1, 10, cz, p.flowerPetal);
      vol.box(cx + 1, 10, cz, cx + 3, 10, cz + 2, p.flowerCore);
    } else {
      vol.box(cx - 1, 3, cz - 1, cx + 1, 8, cz + 1, p.stemBase);
      vol.box(cx - 4, 6, cz - 4, cx + 4, 11, cz + 4, [p.leafMain, p.leafSprout]);
      vol.box(cx - 4, 5, cz - 2, cx - 2, 7, cz, p.fruitMain);
      vol.box(cx + 2, 5, cz + 1, cx + 4, 7, cz + 3, p.fruitMain);
      vol.box(cx - 1, 11, cz - 1, cx + 2, 13, cz + 2, [p.fruitMain, p.fruitHighlight]);
      vol.set(cx - 3, 11, cz + 2, p.flowerPetal);
    }
  } else {
    // 'gnarled_orchard_tree' (for雪线冰糖苹, 古藤血橙树, 赤金向阳葵 tall stalk/crown)
    if (stage === 'seedling') {
      vol.box(cx - 1, 3, cz - 1, cx + 1, 7, cz + 1, p.stemBase);
      vol.box(cx - 2, 7, cz - 2, cx + 2, 9, cz + 2, [p.leafSprout, p.leafMain]);
      vol.set(cx, 10, cz, p.fruitHighlight);
    } else if (stage === 'flowering') {
      vol.box(cx - 1, 3, cz - 1, cx + 1, 10, cz + 1, p.stemBase);
      vol.octagonalStack(cx, cz, 4, 9, 13, [p.leafMain, p.leafSprout]);
      vol.box(cx - 3, 13, cz - 2, cx - 1, 14, cz, p.flowerPetal);
      vol.box(cx + 1, 12, cz + 1, cx + 3, 14, cz + 3, p.flowerCore);
    } else {
      vol.box(cx - 1, 3, cz - 1, cx + 1, 11, cz + 1, p.stemBase);
      vol.octagonalStack(cx, cz, 5, 10, 15, [p.leafMain, p.leafSprout]);
      vol.octagonalStack(cx, cz, 3, 15, 17, [p.leafMain, p.flowerPetal]);
      vol.box(cx - 4, 10, cz - 2, cx - 3, 11, cz - 1, p.fruitMain);
      vol.box(cx + 3, 10, cz + 1, cx + 4, 11, cz + 2, p.fruitMain);
      vol.box(cx - 2, 12, cz + 3, cx - 1, 13, cz + 4, p.fruitHighlight);
      vol.box(cx + 1, 13, cz - 4, cx + 2, 14, cz - 3, p.fruitMain);
    }
  }

  return vol;
}

export const RARE_CROPS_AND_ORCHARDS_SPECS = Object.freeze([
  {
    id: 'c9_har_starfrost_crystal_rice',
    name: '星霜晶穗稻',
    nameEn: 'Starfrost Crystal Panicle Rice',
    lore: '高山冷泉梯田孕育的异变晚稻，夜露凝结时稻壳泛起细碎星芒，脱壳米粒晶莹弹牙且自带清冽甘香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'crystal_grain_terrace',
    rarityTier: 3,
    familyId: 'fam_c9_mutant_grain',
    variantId: 'var_starfrost_rice',
    appearanceSignature: 'sig_c9_starfrost_crystal_panicle',
    biomeTags: ['alpine_terrace', 'cold_spring'],
    climateTags: ['cool_mist', 'frost_night'],
    cultureTags: ['neutral_astral_monastic_order', 'kingdom_morningstar'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 18, sz: 14 },
    declaredPrimitives: 38,
    declaredVertices: 1800,
    tags: ['c9', 'flora', 'rare_crop', 'rice', 'three_stage', 'slow_life'],
    palette: {
      curbStone: 0x64748b,
      curbMoss: 0x4d7c0f,
      soilDark: 0x3b2f2f,
      soilLoam: 0x524139,
      mulchFleck: 0x7dd3fc,
      stakeWood: 0x78350f,
      tagPlaque: 0xe2e8f0,
      stemBase: 0x65a30d,
      leafSprout: 0xa3e635,
      leafMain: 0x16a34a,
      flowerPetal: 0xbae6fd,
      flowerCore: 0xfef08a,
      fruitMain: 0x38bdf8,
      fruitHighlight: 0xf8fafc,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['autumn', 'winter']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 0,
      stages: makeThreeStages({
        days: [3, 7, 12],
        heights: [0.35, 0.6, 0.8],
        sproutHex: 0xa3e635,
        leafHex: 0x16a34a,
        leafDeepHex: 0x65a30d,
        flowerHex: 0xbae6fd,
        fruitHex: 0x38bdf8,
        yieldRange: [3, 6],
      }),
    }),
  },
  {
    id: 'c9_har_silvermirror_moon_grape',
    name: '银镜月露葡',
    nameEn: 'Silvermirror Moondew Grapevine',
    lore: '攀附青石棚架生长的厚皮白葡萄，果粉如银镜般映照月色，破皮后涌出沁凉蜜汁与淡雅白花香气。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'trellis_vine_crop',
    rarityTier: 3,
    familyId: 'fam_c9_trellis_vine',
    variantId: 'var_silvermirror_grape',
    appearanceSignature: 'sig_c9_silvermirror_moon_cluster',
    biomeTags: ['limestone_slope', 'river_valley'],
    climateTags: ['clear_autumn', 'dewy_night'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 32,
    declaredVertices: 1600,
    tags: ['c9', 'flora', 'rare_crop', 'grape', 'trellis_vine', 'slow_life'],
    palette: {
      curbStone: 0x71717a,
      curbMoss: 0x3f6212,
      soilDark: 0x422006,
      soilLoam: 0x5c3a21,
      mulchFleck: 0xa1a1aa,
      stakeWood: 0x6b4423,
      tagPlaque: 0xfef3c7,
      stemBase: 0x4a2e16,
      leafSprout: 0x86efac,
      leafMain: 0x15803d,
      flowerPetal: 0xf1f5f9,
      flowerCore: 0xfde047,
      fruitMain: 0xcbd5e1,
      fruitHighlight: 0xf8fafc,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 4,
      stages: makeThreeStages({
        days: [3, 8, 13],
        heights: [0.4, 0.65, 0.75],
        sproutHex: 0x86efac,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xf1f5f9,
        fruitHex: 0xcbd5e1,
        yieldRange: [4, 7],
      }),
    }),
  },
  {
    id: 'c9_har_goldvein_cloud_tea',
    name: '金脉云雾茶',
    nameEn: 'Goldvein Cloudcliff Tea Shrub',
    lore: '扎根云雾崖壁的老丛茶树，墨绿叶片嵌着天然金黄叶脉，沸水冲泡后汤色澄明且兰韵回甘绵长。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'cloud_tea_terrace',
    rarityTier: 4,
    familyId: 'fam_c9_heritage_tea',
    variantId: 'var_goldvein_tea',
    appearanceSignature: 'sig_c9_goldvein_tea_canopy',
    biomeTags: ['cloud_cliff', 'mist_highland'],
    climateTags: ['humid_fog', 'spring_drizzle'],
    cultureTags: ['concord_emerald_bough', 'neutral_astral_monastic_order'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 28,
    declaredVertices: 1500,
    tags: ['c9', 'flora', 'rare_crop', 'tea_shrub', 'slow_life'],
    palette: {
      curbStone: 0x57534e,
      curbMoss: 0x365314,
      soilDark: 0x3e2723,
      soilLoam: 0x5d4037,
      mulchFleck: 0xa8a29e,
      stakeWood: 0x7c2d12,
      tagPlaque: 0xfde68a,
      stemBase: 0x451a03,
      leafSprout: 0x4ade80,
      leafMain: 0x065f46,
      flowerPetal: 0xffffff,
      flowerCore: 0xf59e0b,
      fruitMain: 0xeab308,
      fruitHighlight: 0xfef08a,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['spring', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 3,
      stages: makeThreeStages({
        days: [4, 9, 14],
        heights: [0.3, 0.5, 0.65],
        sproutHex: 0x4ade80,
        leafHex: 0x065f46,
        leafDeepHex: 0x064e3b,
        flowerHex: 0xffffff,
        fruitHex: 0xeab308,
        yieldRange: [2, 5],
      }),
    }),
  },
  {
    id: 'c9_har_azure_nightglow_mushroom',
    name: '幽蓝夜光菇',
    nameEn: 'Azure Nightglow Timber Fungus',
    lore: '朽木苔衣间簇生的伞状菌蕈，入夜后菌褶散出柔和幽蓝微光，文火慢煎可激出浓郁鲜醇的森林菌香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'luminescent_fungus_cluster',
    rarityTier: 2,
    familyId: 'fam_c9_rare_fungi',
    variantId: 'var_azure_nightglow',
    appearanceSignature: 'sig_c9_azure_nightglow_caps',
    biomeTags: ['moss_woodland', 'damp_grotto'],
    climateTags: ['shaded_humid', 'misty_night'],
    cultureTags: ['neutral_mistfen_apothecary_coven', 'concord_emerald_bough'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 28,
    declaredVertices: 1500,
    tags: ['c9', 'flora', 'rare_crop', 'mushroom', 'luminescent', 'slow_life'],
    palette: {
      curbStone: 0x475569,
      curbMoss: 0x15803d,
      soilDark: 0x27272a,
      soilLoam: 0x3f3f46,
      mulchFleck: 0x22d3ee,
      stakeWood: 0x5c3a21,
      tagPlaque: 0xe0f2fe,
      stemBase: 0x4a3525,
      leafSprout: 0xbae6fd,
      leafMain: 0x0284c7,
      flowerPetal: 0x38bdf8,
      flowerCore: 0x818cf8,
      fruitMain: 0x2563eb,
      fruitHighlight: 0x67e8f9,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['spring', 'summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 3,
      stages: makeThreeStages({
        days: [2, 5, 8],
        heights: [0.35, 0.5, 0.68],
        sproutHex: 0xbae6fd,
        leafHex: 0x0284c7,
        leafDeepHex: 0x1d4ed8,
        flowerHex: 0x38bdf8,
        fruitHex: 0x67e8f9,
        yieldRange: [3, 6],
      }),
    }),
  },
  {
    id: 'c9_har_crimson_sunwarm_pepper',
    name: '赤砧暖阳椒',
    nameEn: 'Crimson Anvil Sunwarm Pepper',
    lore: '火山砂壤栽种的厚肉灯笼红椒，果皮油亮似锻铁赤砧，辣味温润不呛喉并带有焦糖般的果甜尾韵。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'bush_fruit_ridge',
    rarityTier: 2,
    familyId: 'fam_c9_solanum_bush',
    variantId: 'var_crimson_pepper',
    appearanceSignature: 'sig_c9_crimson_anvil_pepper',
    biomeTags: ['volcanic_loam', 'warm_terrace'],
    climateTags: ['arid_sun', 'warm_breeze'],
    cultureTags: ['commonwealth_copperanvil', 'marches_ironthorn'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 30,
    declaredVertices: 1550,
    tags: ['c9', 'flora', 'rare_crop', 'pepper', 'spice_crop', 'slow_life'],
    palette: {
      curbStone: 0x57534e,
      curbMoss: 0x4d7c0f,
      soilDark: 0x3b1f18,
      soilLoam: 0x5c3224,
      mulchFleck: 0xa8a29e,
      stakeWood: 0x78350f,
      tagPlaque: 0xfef3c7,
      stemBase: 0x3f6212,
      leafSprout: 0x84cc16,
      leafMain: 0x15803d,
      flowerPetal: 0xfef9c3,
      flowerCore: 0xf59e0b,
      fruitMain: 0xdc2626,
      fruitHighlight: 0xf97316,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 3,
      stages: makeThreeStages({
        days: [2, 6, 10],
        heights: [0.32, 0.52, 0.66],
        sproutHex: 0x84cc16,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xfef9c3,
        fruitHex: 0xdc2626,
        yieldRange: [4, 7],
      }),
    }),
  },
  {
    id: 'c9_har_snowline_rockcandy_apple',
    name: '雪线冰糖苹',
    nameEn: 'Snowline Rockcandy Apple Tree',
    lore: '耐寒矮化古苹果树在初霜后结出红霞果子，横切果心凝着半透明冰糖蜜块，咬下清脆多汁满口蜜香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'gnarled_orchard_tree',
    rarityTier: 3,
    familyId: 'fam_c9_heirloom_orchard',
    variantId: 'var_snowline_apple',
    appearanceSignature: 'sig_c9_snowline_honeycore_apple',
    biomeTags: ['highland_orchard', 'snowline_meadow'],
    climateTags: ['crisp_frost', 'alpine_sun'],
    cultureTags: ['kingdom_morningstar', 'marches_ironthorn'],
    voxelSizeMeters: 0.06,
    grid: { sx: 16, sy: 20, sz: 16 },
    declaredPrimitives: 32,
    declaredVertices: 1750,
    tags: ['c9', 'flora', 'orchard_tree', 'apple', 'three_stage', 'slow_life'],
    palette: {
      curbStone: 0x78716c,
      curbMoss: 0x65a30d,
      soilDark: 0x443126,
      soilLoam: 0x634838,
      mulchFleck: 0xe2e8f0,
      stakeWood: 0x713f12,
      tagPlaque: 0xfef2f2,
      stemBase: 0x5c3a21,
      leafSprout: 0x86efac,
      leafMain: 0x15803d,
      flowerPetal: 0xfbcfe8,
      flowerCore: 0xfef08a,
      fruitMain: 0xe11d48,
      fruitHighlight: 0xfde68a,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['autumn', 'winter']),
      isOrchardTree: true,
      regrowAfterHarvestDays: 5,
      stages: makeThreeStages({
        days: [5, 11, 17],
        heights: [0.55, 0.85, 1.05],
        sproutHex: 0x86efac,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xfbcfe8,
        fruitHex: 0xe11d48,
        yieldRange: [4, 8],
      }),
    }),
  },
  {
    id: 'c9_har_amber_resin_fungus',
    name: '琥珀流脂菌',
    nameEn: 'Amber Pine-Resin Bolete Cluster',
    lore: '松针腐殖层孕育的肥厚黄褐色珍菌，菌盖边缘凝着晶亮琥珀松脂珠，炖汤时能融出醇厚坚果清香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'luminescent_fungus_cluster',
    rarityTier: 3,
    familyId: 'fam_c9_rare_fungi',
    variantId: 'var_amber_bolete',
    appearanceSignature: 'sig_c9_amber_resin_bolete',
    biomeTags: ['pine_understory', 'resin_grove'],
    climateTags: ['autumn_dew', 'temperate_forest'],
    cultureTags: ['concord_emerald_bough', 'commonwealth_copperanvil'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 28,
    declaredVertices: 1500,
    tags: ['c9', 'flora', 'rare_crop', 'fungus', 'amber_bolete', 'slow_life'],
    palette: {
      curbStone: 0x6b7280,
      curbMoss: 0x4d7c0f,
      soilDark: 0x3b2618,
      soilLoam: 0x573a24,
      mulchFleck: 0xd97706,
      stakeWood: 0x6c4327,
      tagPlaque: 0xfef3c7,
      stemBase: 0x4a2c18,
      leafSprout: 0xfef08a,
      leafMain: 0xb45309,
      flowerPetal: 0xf59e0b,
      flowerCore: 0xfde68a,
      fruitMain: 0xd97706,
      fruitHighlight: 0xfbbf24,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 4,
      stages: makeThreeStages({
        days: [3, 6, 10],
        heights: [0.35, 0.5, 0.66],
        sproutHex: 0xfef08a,
        leafHex: 0xb45309,
        leafDeepHex: 0x92400e,
        flowerHex: 0xf59e0b,
        fruitHex: 0xfbbf24,
        yieldRange: [2, 5],
      }),
    }),
  },
  {
    id: 'c9_har_coral_seasalt_eggplant',
    name: '珊瑚海盐茄',
    nameEn: 'Coral Seasalt Striped Eggplant',
    lore: '海风滩涂菜畦培育的绯红条纹圆茄，果肉细嫩无籽且吸饱天然微咸海雾，炭火炙烤后绵软似膏。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'bush_fruit_ridge',
    rarityTier: 2,
    familyId: 'fam_c9_solanum_bush',
    variantId: 'var_coral_eggplant',
    appearanceSignature: 'sig_c9_coral_seasalt_eggplant',
    biomeTags: ['coastal_terrace', 'saltmarsh_garden'],
    climateTags: ['sea_breeze', 'warm_summer'],
    cultureTags: ['kingdom_greyharbor_south'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 30,
    declaredVertices: 1550,
    tags: ['c9', 'flora', 'rare_crop', 'eggplant', 'coastal_crop', 'slow_life'],
    palette: {
      curbStone: 0x64748b,
      curbMoss: 0x0d9488,
      soilDark: 0x3f342d,
      soilLoam: 0x5c4d42,
      mulchFleck: 0xf1f5f9,
      stakeWood: 0x7c4a2d,
      tagPlaque: 0xffe4e6,
      stemBase: 0x3b5228,
      leafSprout: 0x6ee7b7,
      leafMain: 0x047857,
      flowerPetal: 0xc084fc,
      flowerCore: 0xfacc15,
      fruitMain: 0xf43f5e,
      fruitHighlight: 0xfda4af,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 3,
      stages: makeThreeStages({
        days: [2, 5, 9],
        heights: [0.3, 0.5, 0.65],
        sproutHex: 0x6ee7b7,
        leafHex: 0x047857,
        leafDeepHex: 0x065f46,
        flowerHex: 0xc084fc,
        fruitHex: 0xf43f5e,
        yieldRange: [3, 6],
      }),
    }),
  },
  {
    id: 'c9_har_violet_vanilla_orchid',
    name: '紫穗香草兰',
    nameEn: 'Violet Panicle Vanilla Orchid',
    lore: '攀援腐木支架的紫瓣兰科香草，霜降后结出饱满乌亮香荚，晾晒发酵后散出馥郁温暖的奶甜芬芳。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'trellis_vine_crop',
    rarityTier: 4,
    familyId: 'fam_c9_trellis_vine',
    variantId: 'var_violet_vanilla',
    appearanceSignature: 'sig_c9_violet_vanilla_pod',
    biomeTags: ['warm_glade', 'canopy_terrace'],
    climateTags: ['humid_warm', 'filtered_sun'],
    cultureTags: ['concord_emerald_bough', 'neutral_mistfen_apothecary_coven'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 32,
    declaredVertices: 1600,
    tags: ['c9', 'flora', 'rare_crop', 'vanilla_orchid', 'aromatic', 'slow_life'],
    palette: {
      curbStone: 0x6b7280,
      curbMoss: 0x4d7c0f,
      soilDark: 0x3b2316,
      soilLoam: 0x573624,
      mulchFleck: 0xd8b4fe,
      stakeWood: 0x6b4226,
      tagPlaque: 0xf3e8ff,
      stemBase: 0x4a2f1d,
      leafSprout: 0x86efac,
      leafMain: 0x15803d,
      flowerPetal: 0xa855f7,
      flowerCore: 0xfef08a,
      fruitMain: 0x3b1d14,
      fruitHighlight: 0xc084fc,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 4,
      stages: makeThreeStages({
        days: [4, 9, 15],
        heights: [0.4, 0.65, 0.75],
        sproutHex: 0x86efac,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xa855f7,
        fruitHex: 0x3b1d14,
        yieldRange: [2, 5],
      }),
    }),
  },
  {
    id: 'c9_har_emerald_honey_melon',
    name: '翡翠蜜甜瓜',
    nameEn: 'Emerald Goldnet Honey Melon',
    lore: '沙地匍匐藤蔓结出的细密金网纹圆瓜，切开可见碧绿如翡翠的厚实瓜肉，冰镇后入口即化清甜沁脾。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'bush_fruit_ridge',
    rarityTier: 2,
    familyId: 'fam_c9_sweet_melon',
    variantId: 'var_emerald_melon',
    appearanceSignature: 'sig_c9_emerald_goldnet_melon',
    biomeTags: ['oasis_sand', 'riverbank_loam'],
    climateTags: ['hot_day_cool_night', 'dry_summer'],
    cultureTags: ['neutral_steppe_nomad_khanate', 'kingdom_morningstar'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 30,
    declaredVertices: 1550,
    tags: ['c9', 'flora', 'rare_crop', 'melon', 'sweet_fruit', 'slow_life'],
    palette: {
      curbStone: 0x78716c,
      curbMoss: 0x65a30d,
      soilDark: 0x573d28,
      soilLoam: 0x78553a,
      mulchFleck: 0xfde68a,
      stakeWood: 0x713f12,
      tagPlaque: 0xd1fae5,
      stemBase: 0x4d7c0f,
      leafSprout: 0xa3e635,
      leafMain: 0x15803d,
      flowerPetal: 0xfacc15,
      flowerCore: 0xea580c,
      fruitMain: 0x10b981,
      fruitHighlight: 0xfbbf24,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 0,
      stages: makeThreeStages({
        days: [2, 6, 11],
        heights: [0.3, 0.5, 0.65],
        sproutHex: 0xa3e635,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xfacc15,
        fruitHex: 0x10b981,
        yieldRange: [2, 4],
      }),
    }),
  },
  {
    id: 'c9_har_gilded_sunflower_crown',
    name: '赤金向阳葵',
    nameEn: 'Crimson-Gold Giant Sunflower',
    lore: '挺拔粗壮的重瓣巨型向日葵，金红花盘镶满乌亮饱满油葵籽，烘炒后壳薄仁香且能榨出澄黄香油。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'crystal_grain_terrace',
    rarityTier: 3,
    familyId: 'fam_c9_oilseed_bloom',
    variantId: 'var_gilded_sunflower',
    appearanceSignature: 'sig_c9_crimson_gold_sunflower',
    biomeTags: ['sunlit_plain', 'hillside_farm'],
    climateTags: ['bright_summer', 'warm_autumn'],
    cultureTags: ['kingdom_morningstar', 'neutral_steppe_nomad_khanate'],
    voxelSizeMeters: 0.05,
    grid: { sx: 16, sy: 18, sz: 14 },
    declaredPrimitives: 38,
    declaredVertices: 1800,
    tags: ['c9', 'flora', 'rare_crop', 'sunflower', 'oilseed', 'slow_life'],
    palette: {
      curbStone: 0x78716c,
      curbMoss: 0x4d7c0f,
      soilDark: 0x432818,
      soilLoam: 0x603a22,
      mulchFleck: 0xfde047,
      stakeWood: 0x78350f,
      tagPlaque: 0xfef9c3,
      stemBase: 0x3f6212,
      leafSprout: 0x84cc16,
      leafMain: 0x15803d,
      flowerPetal: 0xf59e0b,
      flowerCore: 0xb91c1c,
      fruitMain: 0x292524,
      fruitHighlight: 0xfacc15,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 0,
      stages: makeThreeStages({
        days: [3, 7, 11],
        heights: [0.35, 0.6, 0.8],
        sproutHex: 0x84cc16,
        leafHex: 0x15803d,
        leafDeepHex: 0x3f6212,
        flowerHex: 0xf59e0b,
        fruitHex: 0x292524,
        yieldRange: [4, 8],
      }),
    }),
  },
  {
    id: 'c9_har_oldvine_blood_orange',
    name: '古藤血橙树',
    nameEn: 'Old-Trunk Ruby Blood Orange Tree',
    lore: '盘根错节的百年柑橘老树挂满橙红果实，剥开薄皮可见玛瑙色果瓣，酸甜浓烈并透着莓果与晨露清香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'gnarled_orchard_tree',
    rarityTier: 4,
    familyId: 'fam_c9_heirloom_orchard',
    variantId: 'var_blood_orange',
    appearanceSignature: 'sig_c9_oldvine_ruby_orange',
    biomeTags: ['coastal_orchard', 'warm_valley'],
    climateTags: ['mild_winter', 'mediterranean_sun'],
    cultureTags: ['kingdom_greyharbor_south', 'kingdom_morningstar'],
    voxelSizeMeters: 0.06,
    grid: { sx: 16, sy: 20, sz: 16 },
    declaredPrimitives: 32,
    declaredVertices: 1750,
    tags: ['c9', 'flora', 'orchard_tree', 'blood_orange', 'citrus', 'slow_life'],
    palette: {
      curbStone: 0x71717a,
      curbMoss: 0x4d7c0f,
      soilDark: 0x452719,
      soilLoam: 0x633b27,
      mulchFleck: 0xfdba74,
      stakeWood: 0x78350f,
      tagPlaque: 0xffedd5,
      stemBase: 0x4a2e1b,
      leafSprout: 0x86efac,
      leafMain: 0x166534,
      flowerPetal: 0xffffff,
      flowerCore: 0xfacc15,
      fruitMain: 0xea580c,
      fruitHighlight: 0xbe123c,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['autumn', 'winter']),
      isOrchardTree: true,
      regrowAfterHarvestDays: 5,
      stages: makeThreeStages({
        days: [5, 11, 18],
        heights: [0.55, 0.85, 1.05],
        sproutHex: 0x86efac,
        leafHex: 0x166534,
        leafDeepHex: 0x14532d,
        flowerHex: 0xffffff,
        fruitHex: 0xea580c,
        yieldRange: [5, 9],
      }),
    }),
  },
]);
