/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameMonsterSpecs.js
 * 16 Subspecies & Endgame Original Ecological Monsters (`c8_end_<endgameSpeciesSlug>`)
 * for Wave 8 Round C8 Agent 8 (`pack_c8_mh_subspecies_and_endgame_gear`).
 *
 * Strictly 1:1:1 cross-linked with `endgamePartSpecs.js` and `endgameGearSpecs.js`
 * via `endgameSpeciesSlug`. Zero external IP names and zero smooth geometry words.
 */

import { CH_BASE, CH_GLOW, CH_HARD } from './endgameVoxelMesher.js';

function sculptSubspeciesQuadruped(g, cfg) {
  for (const lz of [cfg.hindZ, cfg.foreZ]) {
    g.mirroredBox(cfg.legX, 0, lz, cfg.legX + 1, 1, lz + 2, cfg.footHex, CH_HARD);
    g.mirroredBox(cfg.legX, 2, lz, cfg.legX + 1, cfg.torsoY0, lz + 2, cfg.limbHex, CH_BASE);
  }
  g.box(cfg.legX, cfg.torsoY0, cfg.torsoZ0, g.nx - 1 - cfg.legX, cfg.torsoY1, cfg.torsoZ1, (_ix, iy) => {
    if (iy === cfg.torsoY0) return cfg.bellyHex;
    if (iy === cfg.torsoY1) return cfg.backHex;
    return cfg.hideHex;
  }, CH_BASE);

  const midX = g.nx >> 1;
  g.box(midX - 3, cfg.torsoY1 - 3, cfg.torsoZ1 - 1, midX + 2, cfg.headY1 - 1, cfg.torsoZ1 + 2, cfg.hideHex, CH_BASE);
  g.box(midX - 3, cfg.headY0, cfg.torsoZ1 + 1, midX + 2, cfg.headY1, cfg.torsoZ1 + 5, cfg.backHex, CH_BASE);
  if (cfg.monocular !== true) {
    g.mirroredSet(midX - 3, cfg.headY1 - 1, cfg.torsoZ1 + 4, cfg.eyeHex, CH_GLOW);
  }
}

function sculptSubspeciesWingedBiped(g, cfg) {
  const midX = g.nx >> 1;
  g.mirroredBox(midX - 4, 0, 10, midX - 2, 0, 14, cfg.clawHex, CH_HARD);
  g.mirroredBox(midX - 3, 1, 11, midX - 2, 6, 12, cfg.limbHex, CH_BASE);
  g.mirroredBox(midX - 4, 6, 9, midX - 2, 10, 13, cfg.hideHex, CH_BASE);

  g.box(midX - 3, 7, 8, midX + 2, 13, 17, (_ix, iy, iz) => {
    if (iy <= 8 && iz >= 11) return cfg.bellyHex;
    if (iy === 13) return cfg.backHex;
    return cfg.hideHex;
  }, CH_BASE);

  g.box(midX - 2, 11, 16, midX + 1, 16, 19, cfg.hideHex, CH_BASE);
  g.box(midX - 2, 14, 19, midX + 1, 17, 23, cfg.backHex, CH_BASE);
  g.box(midX - 1, 13, 20, midX, 14, 24, cfg.jawHex, CH_HARD);
  g.mirroredSet(midX - 2, 16, 21, cfg.eyeHex, CH_GLOW);

  g.steppedChain(
    [
      [midX - 3, 12, 15, 0],
      [midX - 7, 15, 14, 1],
      [1, 17, 10, 0],
    ],
    cfg.sparHex,
    CH_HARD,
    true
  );
  g.mirroredBox(2, 11, 8, midX - 4, 15, 14, cfg.membraneHex, cfg.membraneCh ?? CH_BASE);
  g.mirroredBox(0, 9, 5, 3, 14, 10, cfg.membraneHex, cfg.membraneCh ?? CH_BASE);
}

export const ENDGAME_MONSTER_SPECS = Object.freeze([
  // 1. storm_azurewyvern — 雷暴苍翼龙
  Object.freeze({
    id: 'c8_end_storm_azurewyvern',
    endgameSpeciesSlug: 'storm_azurewyvern',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'thunderhead_sky_crags',
    threatTier: 'SS',
    name: '雷暴苍翼龙',
    nameEn: 'Stormwing Azure Wyvern',
    lore: '常年穿行雷暴云海的高阶飞龙亚种，双翼翼膜布满蓝白导电脉络，趁其落地引雷充能时冰刃斩翼可破蓄电膜。',
    category: 'creature',
    rigCategory: 'biped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.14,
    gridDims: [26, 21, 26],
    declaredPrimitives: 136,
    declaredVertices: 5800,
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'storm_azurewyvern', 'thunder_wyvern'],
    sculpt(g) {
      sculptSubspeciesWingedBiped(g, {
        clawHex: 0x0f172a,
        limbHex: 0x1e3a8a,
        hideHex: 0x1d4ed8,
        bellyHex: 0xe0f2fe,
        backHex: 0x172554,
        jawHex: 0x94a3b8,
        sparHex: 0xfacc15,
        membraneHex: 0x38bdf8,
        membraneCh: CH_GLOW,
        eyeHex: 0xfef08a,
      });
      // Conductive lightning wing-vein ribs, twin storm-horns & forked capacitor tail
      g.mirroredBox(3, 13, 10, 7, 15, 11, 0xfef08a, CH_GLOW);
      g.mirroredBox(10, 17, 18, 10, 20, 20, 0xfacc15, CH_HARD);
      g.dorsalSpines(12, 13, 14, 9, 16, 2, 3, 0x1e40af, 0x7dd3fc, CH_GLOW);
      g.steppedChain(
        [
          [12, 8, 8, 1],
          [12, 5, 4, 1],
          [12, 4, 1, 0],
        ],
        0x1e3a8a,
        CH_BASE,
        false
      );
      g.mirroredBox(10, 4, 0, 11, 6, 2, 0x38bdf8, CH_GLOW);
    },
  }),

  // 2. rediron_moltencrab — 赤铁熔甲蟹
  Object.freeze({
    id: 'c8_end_rediron_moltencrab',
    endgameSpeciesSlug: 'rediron_moltencrab',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'hydrothermal_magma_vent',
    threatTier: 'S',
    name: '赤铁熔甲蟹',
    nameEn: 'Rediron Molten-Shell Crab',
    lore: '栖居海底火山热泉口的变异巨蟹，甲壳吸饱赤铁矿浆通红发烫，水冰重锤连击铰链冷却脆化后可敲断巨蟹螯。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.13,
    gridDims: [24, 16, 22],
    declaredPrimitives: 132,
    declaredVertices: 5600,
    weaknessDamageType: 'water_ice_bludgeoning',
    primaryStratumIndex: 6,
    dietCategory: 'lithovore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'subspecies', 'endgame', 'rediron_moltencrab', 'molten_crustacean'],
    sculpt(g) {
      for (const lz of [5, 8, 11, 14]) {
        g.mirroredBox(2, 0, lz, 3, 3, lz, 0x27272a, CH_HARD);
        g.mirroredBox(3, 3, lz, 6, 5, lz, 0x7f1d1d, CH_BASE);
      }
      g.box(5, 3, 4, 18, 9, 15, (_ix, iy) => (iy === 3 ? 0x450a0a : 0x991b1b), CH_HARD);
      g.dorsalSpines(7, 16, 9, 6, 13, 2, 3, 0x27272a, 0xf97316, CH_GLOW);
      g.mirroredBox(9, 8, 15, 9, 10, 16, 0xfef08a, CH_GLOW);
      // Twin massive red-iron siege pincers glowing with molten slag seams (+Z)
      g.mirroredBox(2, 3, 15, 6, 7, 18, 0x7f1d1d, CH_BASE);
      g.mirroredBox(1, 3, 18, 7, 9, 21, 0xb91c1c, CH_HARD);
      g.mirroredBox(3, 5, 21, 6, 7, 21, 0xfacc15, CH_GLOW);
    },
  }),

  // 3. frostbone_archmammoth — 霜骸古猛犸
  Object.freeze({
    id: 'c8_end_frostbone_archmammoth',
    endgameSpeciesSlug: 'frostbone_archmammoth',
    variantClassification: 'elder_deviant',
    habitatBiome: 'polar_glacier_graveyard',
    threatTier: 'SS',
    name: '霜骸古猛犸',
    nameEn: 'Frostbone Arch-Mammoth',
    lore: '存活数百年的雪原古猛犸历战个体，外覆苍白冻骨甲片，引其蓄力冲撞冰壁卡牙硬直时火锤猛砸可断弯巨牙。',
    category: 'creature',
    rigCategory: 'colossus',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.16,
    gridDims: [22, 23, 30],
    declaredPrimitives: 134,
    declaredVertices: 5700,
    weaknessDamageType: 'fire_bludgeoning',
    primaryStratumIndex: 5,
    dietCategory: 'herbivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'frostbone_archmammoth', 'bone_mammoth'],
    sculpt(g) {
      for (const lz of [6, 16]) {
        g.mirroredBox(4, 0, lz, 6, 2, lz + 3, 0x1e293b, CH_HARD);
        g.mirroredBox(4, 2, lz, 6, 8, lz + 3, 0x334155, CH_BASE);
      }
      g.box(3, 5, 5, 18, 16, 20, 0x475569, CH_BASE);
      // External pale frost-bone rib & spine exoskeleton plates!
      g.dorsalSpines(6, 15, 16, 7, 19, 3, 3, 0xe2e8f0, 0x38bdf8, CH_HARD);
      g.mirroredBox(2, 8, 8, 3, 14, 17, 0xf1f5f9, CH_HARD);
      // Bone-armored skull, trunk & double-curved ancient frost-bone tusks (+Z)
      g.box(6, 12, 20, 15, 19, 24, 0xe2e8f0, CH_HARD);
      g.mirroredSet(6, 16, 23, 0x38bdf8, CH_GLOW);
      g.box(9, 2, 24, 12, 13, 26, 0x334155, CH_BASE);
      g.steppedChain(
        [
          [6, 10, 23, 1],
          [2, 7, 26, 1],
          [3, 14, 29, 0],
        ],
        0xf8fafc,
        CH_HARD,
        true
      );
      g.mirroredBox(3, 14, 28, 4, 16, 29, 0x38bdf8, CH_GLOW);
    },
  }),

  // 4. venomfog_plumeserpent — 毒雾飞羽蛇
  Object.freeze({
    id: 'c8_end_venomfog_plumeserpent',
    endgameSpeciesSlug: 'venomfog_plumeserpent',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'miasma_sinkhole_canopy',
    threatTier: 'S',
    name: '毒雾飞羽蛇',
    nameEn: 'Venomfog Plumed Serpent',
    lore: '盘踞雨林瘴气天坑的羽翼蛇龙亚种，振羽散播紫绿腐毒浓雾，趁其昂首吸气鼓喉瞬间火矢射穿颈腹可取剧毒囊。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.13,
    gridDims: [24, 21, 26],
    declaredPrimitives: 132,
    declaredVertices: 5500,
    weaknessDamageType: 'fire_piercing',
    primaryStratumIndex: 4,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'subspecies', 'endgame', 'venomfog_plumeserpent', 'plumed_serpent'],
    sculpt(g) {
      // Grounded S-coiled emerald-violet serpent base + rising neck & feathered wings!
      g.box(5, 0, 4, 18, 3, 8, 0x065f46, CH_BASE);
      g.box(5, 0, 13, 18, 3, 17, 0x065f46, CH_BASE);
      g.box(5, 0, 8, 8, 3, 13, 0x047857, CH_BASE);
      g.steppedChain(
        [
          [15, 2, 15, 2],
          [11, 8, 16, 2],
          [11, 15, 19, 1],
        ],
        0x10b981,
        CH_BASE,
        false
      );
      // Plumed violet-emerald wings bridged symmetrically to central neck + glowing gular poison sac
      g.box(9, 10, 15, 14, 15, 18, 0x10b981, CH_BASE);
      g.mirroredBox(1, 10, 14, 9, 16, 17, 0x7e22ce, CH_HARD);
      g.mirroredBox(1, 14, 15, 6, 18, 16, 0x34d399, CH_GLOW);
      g.box(9, 11, 19, 13, 14, 22, 0xd946ef, CH_GLOW);
      g.box(9, 15, 19, 13, 18, 24, 0x065f46, CH_BASE);
      g.box(10, 18, 18, 12, 20, 22, 0xc084fc, CH_GLOW);
    },
  }),

  // 5. prismhorn_monocular — 晶角独目兽 (Strictly 100% original Prismhorn Monocular Beast!)
  Object.freeze({
    id: 'c8_end_prismhorn_monocular',
    endgameSpeciesSlug: 'prismhorn_monocular',
    variantClassification: 'abyssal_apex',
    habitatBiome: 'refraction_quartz_abyss',
    threatTier: 'SS',
    name: '晶角独目兽',
    nameEn: 'Prismhorn Monocular Beast',
    lore: '栖息深层折光晶洞的四足重甲异兽，额心巨型复眼借头顶棱晶角聚光灼敌，趁晶角过热暗淡时钝击可断折光角。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.12,
    gridDims: [22, 21, 26],
    declaredPrimitives: 128,
    declaredVertices: 5400,
    weaknessDamageType: 'bludgeoning_thunder',
    primaryStratumIndex: 5,
    dietCategory: 'lithovore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'subspecies', 'endgame', 'prismhorn_monocular', 'prism_quadruped'],
    sculpt(g) {
      sculptSubspeciesQuadruped(g, {
        legX: 5,
        hindZ: 6,
        foreZ: 15,
        torsoY0: 5,
        torsoY1: 12,
        torsoZ0: 5,
        torsoZ1: 18,
        headY0: 8,
        headY1: 14,
        footHex: 0x1e1b4b,
        limbHex: 0x312e81,
        hideHex: 0x3730a3,
        bellyHex: 0xc7d2fe,
        backHex: 0x1e1b4b,
        eyeHex: 0xfef08a,
        monocular: true,
      });
      // Single giant faceted golden-cyan monocular organ centered on armored forehead + towering prism horn!
      g.box(9, 10, 23, 12, 13, 24, 0xfacc15, CH_GLOW);
      g.box(10, 11, 24, 11, 12, 24, 0x38bdf8, CH_GLOW);
      g.box(9, 14, 20, 12, 20, 23, 0x22d3ee, CH_GLOW);
      g.mirroredBox(7, 14, 20, 8, 18, 22, 0xa855f7, CH_HARD);
      g.dorsalSpines(9, 12, 12, 7, 16, 3, 3, 0x4338ca, 0x67e8f9, CH_HARD);
      g.box(9, 7, 1, 12, 10, 5, 0x312e81, CH_BASE);
    },
  }),

  // 6. embermane_flamelion — 烬鬃炎狮兽
  Object.freeze({
    id: 'c8_end_embermane_flamelion',
    endgameSpeciesSlug: 'embermane_flamelion',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'cinder_ash_caldera',
    threatTier: 'S',
    name: '烬鬃炎狮兽',
    nameEn: 'Embermane Flame-Crag Lion',
    lore: '适应火山灰原的赤黑山狮亚种，颈肩金红火鬃甩动即撒出爆燃火星，水弹浇灭鬃焰后连斩颈侧可削下燃火鬃。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [20, 19, 25],
    declaredPrimitives: 126,
    declaredVertices: 5300,
    weaknessDamageType: 'water_slashing',
    primaryStratumIndex: 6,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'subspecies', 'endgame', 'embermane_flamelion', 'flame_lion'],
    sculpt(g) {
      sculptSubspeciesQuadruped(g, {
        legX: 5,
        hindZ: 5,
        foreZ: 14,
        torsoY0: 5,
        torsoY1: 11,
        torsoZ0: 4,
        torsoZ1: 16,
        headY0: 9,
        headY1: 14,
        footHex: 0x18181b,
        limbHex: 0x450a0a,
        hideHex: 0x7f1d1d,
        bellyHex: 0x27272a,
        backHex: 0x18181b,
        eyeHex: 0xfef08a,
      });
      // Roaring blazing crimson-gold ember mane collar & fiery brush tail
      g.box(3, 7, 12, 16, 16, 18, 0xea580c, CH_HARD);
      g.mirroredBox(2, 12, 13, 4, 18, 16, 0xfacc15, CH_GLOW);
      g.box(7, 16, 14, 12, 18, 17, 0xfef08a, CH_GLOW);
      g.box(8, 9, 21, 11, 11, 23, 0x991b1b, CH_BASE);
      g.steppedChain(
        [
          [9, 9, 4, 0],
          [9, 13, 1, 1],
        ],
        0xf97316,
        CH_GLOW,
        false
      );
    },
  }),

  // 7. silvercrest_galehawk — 银冠裂风鹰
  Object.freeze({
    id: 'c8_end_silvercrest_galehawk',
    endgameSpeciesSlug: 'silvercrest_galehawk',
    variantClassification: 'elder_deviant',
    habitatBiome: 'stratosphere_ice_ridge',
    threatTier: 'S',
    name: '银冠裂风鹰',
    nameEn: 'Silvercrest Gale-Rift Hawk',
    lore: '筑巢极高雪峰风口的高阶猛禽，银白顶冠与主翼翎可劈出真空风刃，借闪光致盲坠地翻滚时可斩获破风翎。',
    category: 'creature',
    rigCategory: 'avian',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.12,
    gridDims: [26, 20, 24],
    declaredPrimitives: 126,
    declaredVertices: 5400,
    weaknessDamageType: 'thunder_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'silvercrest_galehawk', 'gale_raptor'],
    sculpt(g) {
      sculptSubspeciesWingedBiped(g, {
        clawHex: 0xd97706,
        limbHex: 0x475569,
        hideHex: 0x94a3b8,
        bellyHex: 0xf8fafc,
        backHex: 0x334155,
        jawHex: 0xfacc15,
        sparHex: 0xe2e8f0,
        membraneHex: 0xcbd5e1,
        membraneCh: CH_HARD,
        eyeHex: 0x38bdf8,
      });
      // Tall swept Veinsilver-white aero blade crest & twin-forked wind-cutter tail plumes
      g.box(12, 17, 16, 13, 19, 22, 0xf8fafc, CH_GLOW);
      g.mirroredBox(10, 16, 15, 10, 18, 19, 0x38bdf8, CH_GLOW);
      g.mirroredBox(7, 5, 0, 10, 8, 7, 0xe2e8f0, CH_HARD);
    },
  }),

  // 8. abyssjaw_lanternwhale — 渊颚灯笼鲸
  Object.freeze({
    id: 'c8_end_abyssjaw_lanternwhale',
    endgameSpeciesSlug: 'abyssjaw_lanternwhale',
    variantClassification: 'abyssal_apex',
    habitatBiome: 'hadal_bioluminescent_trench',
    threatTier: 'SS',
    name: '渊颚灯笼鲸',
    nameEn: 'Abyssjaw Lantern Leviathan',
    lore: '潜游无光海渊裂谷的巨颚古鲸，下颌垂落数十根幽蓝发光触须诱捕猎物，雷枪麻痹下颚张口时可割取诱光须。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.16,
    gridDims: [24, 17, 30],
    declaredPrimitives: 130,
    declaredVertices: 5500,
    weaknessDamageType: 'thunder_piercing',
    primaryStratumIndex: 5,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'subspecies', 'endgame', 'abyssjaw_lanternwhale', 'abyss_whale'],
    sculpt(g) {
      // Ventral belly & broad pectoral flippers + glowing chin lure whiskers grounded at y = 0!
      g.box(7, 0, 9, 16, 3, 21, 0x1e293b, CH_BASE);
      g.mirroredBox(1, 0, 13, 6, 3, 18, 0x0f172a, CH_BASE);
      for (const wx of [8, 11, 14]) {
        g.box(wx, 0, 23, wx + 1, 5, 25, 0x22d3ee, CH_GLOW);
      }
      // Cavernous abyssal whale body, upper & lower fanged jaws (+Z) & broad tail flukes (-Z)
      g.box(6, 3, 8, 17, 12, 22, 0x0f172a, CH_BASE);
      g.box(7, 8, 22, 16, 13, 28, 0x1e1b4b, CH_BASE);
      g.box(7, 4, 21, 16, 6, 27, 0x1e293b, CH_HARD);
      g.mirroredBox(7, 6, 24, 7, 8, 26, 0xf8fafc, CH_HARD);
      g.mirroredSet(6, 11, 24, 0x38bdf8, CH_GLOW);
      g.box(9, 4, 3, 14, 8, 8, 0x0f172a, CH_BASE);
      g.box(4, 4, 0, 19, 6, 3, 0x312e81, CH_HARD);
    },
  }),

  // 9. jadeplate_pangolord — 翠甲穿山兽
  Object.freeze({
    id: 'c8_end_jadeplate_pangolord',
    endgameSpeciesSlug: 'jadeplate_pangolord',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'emerald_vein_karst',
    threatTier: 'S',
    name: '翠甲穿山兽',
    nameEn: 'Jadeplate Emerald Pangolord',
    lore: '啃食翡翠原石变异的巨型穿山甲兽，通体叠覆青翠晶化硬鳞，待其蜷滚撞岩弹开仰翻时重击肩背可撬落叠鳞片。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [20, 15, 28],
    declaredPrimitives: 126,
    declaredVertices: 5300,
    weaknessDamageType: 'bludgeoning_thunder',
    primaryStratumIndex: 3,
    dietCategory: 'lithovore',
    trophicTier: 4,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'subspecies', 'endgame', 'jadeplate_pangolord', 'jade_pangolin'],
    sculpt(g) {
      g.mirroredBox(4, 0, 7, 6, 4, 10, 0x064e3b, CH_BASE);
      g.mirroredBox(3, 0, 16, 5, 4, 19, 0x065f46, CH_BASE);
      g.mirroredBox(3, 0, 19, 5, 2, 22, 0xa7f3d0, CH_HARD);
      // Tiered crystalline emerald-jade overlapping scale dome & heavy armored tail
      g.box(4, 3, 7, 15, 11, 19, (_ix, iy, iz) => (iy === 3 ? 0xd1fae5 : iz % 2 === 0 ? 0x047857 : 0x10b981), CH_HARD);
      g.dorsalSpines(7, 12, 11, 8, 18, 2, 3, 0x059669, 0x6ee7b7, CH_GLOW);
      g.box(7, 3, 19, 12, 8, 24, 0x047857, CH_HARD);
      g.box(8, 3, 24, 11, 5, 26, 0xa7f3d0, CH_BASE);
      g.mirroredSet(7, 6, 22, 0xfef08a, CH_GLOW);
      g.box(6, 0, 0, 13, 5, 7, 0x065f46, CH_HARD);
    },
  }),

  // 10. thunderhoof_violetstag — 雷蹄紫角鹿
  Object.freeze({
    id: 'c8_end_thunderhoof_violetstag',
    endgameSpeciesSlug: 'thunderhoof_violetstag',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'fulgurite_violet_steppe',
    threatTier: 'S',
    name: '雷蹄紫角鹿',
    nameEn: 'Thunderhoof Violet-Antler Stag',
    lore: '踏电疾驰于雷鸣荒原的紫毛古鹿亚种，踏蹄即在地面留存电弧，冰属性重击冻结前蹄后集中打头可折引雷角。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [20, 24, 24],
    declaredPrimitives: 126,
    declaredVertices: 5300,
    weaknessDamageType: 'ice_bludgeoning',
    primaryStratumIndex: 0,
    dietCategory: 'herbivore',
    trophicTier: 4,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'subspecies', 'endgame', 'thunderhoof_violetstag', 'thunder_stag'],
    sculpt(g) {
      sculptSubspeciesQuadruped(g, {
        legX: 6,
        hindZ: 5,
        foreZ: 14,
        torsoY0: 7,
        torsoY1: 12,
        torsoZ0: 4,
        torsoZ1: 16,
        headY0: 13,
        headY1: 16,
        footHex: 0xfacc15,
        limbHex: 0x4c1d95,
        hideHex: 0x6b21a8,
        bellyHex: 0xf3e8ff,
        backHex: 0x3b0764,
        eyeHex: 0xfef08a,
      });
      // Sparking thunder-hoof spurs, mane & towering violet-gold lightning-rod antler crown!
      g.mirroredBox(5, 0, 14, 5, 2, 15, 0x38bdf8, CH_GLOW);
      g.box(7, 6, 15, 12, 12, 18, 0xd8b4fe, CH_BASE);
      g.steppedChain(
        [
          [7, 16, 18, 0],
          [4, 19, 17, 0],
          [2, 23, 15, 0],
        ],
        0xc084fc,
        CH_HARD,
        true
      );
      g.mirroredBox(3, 20, 18, 4, 23, 19, 0xfacc15, CH_GLOW);
      g.box(9, 10, 2, 10, 12, 4, 0xfacc15, CH_GLOW);
    },
  }),

  // 11. obsidian_magmaape — 黑曜熔拳猿
  Object.freeze({
    id: 'c8_end_obsidian_magmaape',
    endgameSpeciesSlug: 'obsidian_magmaape',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'basalt_lava_chasm',
    threatTier: 'SS',
    name: '黑曜熔拳猿',
    nameEn: 'Obsidian Magma-Fist Ape',
    lore: '横行火山熔岩洞的暴烈巨猿亚种，双臂裹满冷却黑曜石与赤红岩浆，冰刃急冻脆化拳壳后猛击前臂可碎黑曜甲。',
    category: 'creature',
    rigCategory: 'biped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.12,
    gridDims: [22, 20, 20],
    declaredPrimitives: 126,
    declaredVertices: 5300,
    weaknessDamageType: 'ice_bludgeoning',
    primaryStratumIndex: 6,
    dietCategory: 'omnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'obsidian_magmaape', 'magma_ape'],
    sculpt(g) {
      g.mirroredBox(6, 0, 6, 8, 6, 8, 0x27272a, CH_BASE);
      // Massive knuckle-walking obsidian-armored fists & magma-veined forearms grounded at y = 0
      g.mirroredBox(2, 0, 13, 5, 5, 17, 0x09090b, CH_HARD);
      g.mirroredBox(2, 2, 17, 5, 4, 17, 0xf97316, CH_GLOW);
      g.mirroredBox(2, 5, 12, 5, 13, 15, 0x18181b, CH_HARD);
      // Broad charcoal chest, flame-mane shoulders & fanged skull
      g.box(5, 6, 7, 16, 15, 14, 0x27272a, CH_BASE);
      g.mirroredBox(3, 13, 9, 6, 17, 14, 0xea580c, CH_GLOW);
      g.box(8, 14, 12, 13, 19, 17, 0x18181b, CH_BASE);
      g.mirroredSet(9, 16, 17, 0xfef08a, CH_GLOW);
    },
  }),

  // 12. quicksand_goldmantis — 流沙金镰虫
  Object.freeze({
    id: 'c8_end_quicksand_goldmantis',
    endgameSpeciesSlug: 'quicksand_goldmantis',
    variantClassification: 'elder_deviant',
    habitatBiome: 'sunken_gold_erg',
    threatTier: 'S',
    name: '流沙金镰虫',
    nameEn: 'Quicksand Gold-Scythe Mantis',
    lore: '潜伏大漠流沙漩涡底部的金壳巨虫，挥舞灿金锯齿双镰掀起沙暴，音爆震出沙面翻仰时重斩前肢可断锯齿刃。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [20, 21, 24],
    declaredPrimitives: 126,
    declaredVertices: 5300,
    weaknessDamageType: 'ice_sonic_slashing',
    primaryStratumIndex: 3,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'quicksand_goldmantis', 'gold_mantis'],
    sculpt(g) {
      for (const lz of [5, 11]) {
        g.mirroredBox(2, 0, lz, 3, 4, lz + 1, 0x78350f, CH_HARD);
        g.mirroredBox(3, 4, lz, 7, 6, lz + 1, 0xb45309, CH_BASE);
      }
      g.box(7, 5, 2, 12, 8, 13, 0xd97706, CH_BASE);
      g.box(6, 8, 1, 13, 9, 13, 0xfacc15, CH_HARD);
      g.box(8, 7, 13, 11, 16, 15, 0xb45309, CH_BASE);
      g.box(7, 16, 15, 12, 19, 18, 0xf59e0b, CH_HARD);
      g.mirroredBox(6, 17, 16, 6, 19, 18, 0x38bdf8, CH_GLOW);
      // Twin burnished-gold serrated raptorial scythes (+Z)
      g.mirroredBox(5, 13, 15, 7, 15, 19, 0xd97706, CH_BASE);
      g.mirroredBox(5, 7, 19, 6, 14, 22, 0xfacc15, CH_HARD);
      g.mirroredBox(5, 8, 22, 5, 13, 23, 0xfef9c3, CH_GLOW);
    },
  }),

  // 13. rimefeather_nightstrigid — 凝霜夜枭兽
  Object.freeze({
    id: 'c8_end_rimefeather_nightstrigid',
    endgameSpeciesSlug: 'rimefeather_nightstrigid',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'polar_night_taiga',
    threatTier: 'S',
    name: '凝霜夜枭兽',
    nameEn: 'Rimefeather Night-Strigid Beast',
    lore: '极夜寒林无声滑翔的冰霜枭兽亚种，翅缘绒羽可冻结空气消弭声响，火炬灼烧翼肩融去霜层后可剥落无声羽。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [22, 19, 22],
    declaredPrimitives: 124,
    declaredVertices: 5200,
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 5,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'subspecies', 'endgame', 'rimefeather_nightstrigid', 'frost_strigid'],
    sculpt(g) {
      sculptSubspeciesQuadruped(g, {
        legX: 6,
        hindZ: 4,
        foreZ: 13,
        torsoY0: 5,
        torsoY1: 12,
        torsoZ0: 3,
        torsoZ1: 15,
        headY0: 10,
        headY1: 15,
        footHex: 0x0f172a,
        limbHex: 0x334155,
        hideHex: 0x1e293b,
        bellyHex: 0xe2e8f0,
        backHex: 0x0f172a,
        eyeHex: 0x38bdf8,
      });
      // Pale hoarfrost strigid facial disc, hooked ice-black beak, frost ear-plumes & broad silent rime-wings
      g.box(7, 10, 17, 14, 15, 18, 0xf1f5f9, CH_BASE);
      g.mirroredSet(8, 13, 18, 0x38bdf8, CH_GLOW);
      g.box(10, 10, 19, 11, 12, 20, 0x0f172a, CH_HARD);
      g.mirroredBox(6, 15, 16, 7, 18, 17, 0x7dd3fc, CH_GLOW);
      g.mirroredBox(2, 5, 5, 5, 13, 15, 0xcbd5e1, CH_HARD);
      g.mirroredBox(1, 6, 6, 2, 11, 13, 0xe0f2fe, CH_GLOW);
    },
  }),

  // 14. starfall_prismdrake — 星陨晶脊龙
  Object.freeze({
    id: 'c8_end_starfall_prismdrake',
    endgameSpeciesSlug: 'starfall_prismdrake',
    variantClassification: 'abyssal_apex',
    habitatBiome: 'starfall_crater_leyline',
    threatTier: 'SSS',
    name: '星陨晶脊龙',
    nameEn: 'Starfall Prism-Spine Drake',
    lore: '盘踞陨石坑晶化地脉的高阶古龙种，背脊星蓝晶簇蓄满魔素光流，趁其喷吐光束后力竭倒伏时敲击胸腔取龙晶核。',
    category: 'creature',
    rigCategory: 'biped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.15,
    gridDims: [26, 22, 28],
    declaredPrimitives: 140,
    declaredVertices: 6000,
    weaknessDamageType: 'bludgeoning_dragon',
    primaryStratumIndex: 5,
    dietCategory: 'mana_parasite',
    trophicTier: 5,
    circadianHabit: 'mana_tide_cycle',
    tags: ['monster', 'subspecies', 'endgame', 'starfall_prismdrake', 'starfall_drake'],
    sculpt(g) {
      sculptSubspeciesWingedBiped(g, {
        clawHex: 0x1e1b4b,
        limbHex: 0x1e293b,
        hideHex: 0x0f172a,
        bellyHex: 0x818cf8,
        backHex: 0x312e81,
        jawHex: 0xc7d2fe,
        sparHex: 0x6366f1,
        membraneHex: 0x38bdf8,
        membraneCh: CH_GLOW,
        eyeHex: 0xfef08a,
      });
      // Exposed radiant starfall chest core, towering prism dorsal spires & tail crystal mace
      g.box(11, 9, 15, 14, 12, 18, 0xf0abfc, CH_GLOW);
      g.dorsalSpines(12, 13, 14, 8, 16, 2, 5, 0x4f46e5, 0xe0f2fe, CH_GLOW);
      g.mirroredBox(10, 17, 19, 10, 21, 21, 0xa5f3fc, CH_GLOW);
      g.steppedChain(
        [
          [12, 8, 8, 1],
          [12, 5, 3, 1],
          [12, 5, 0, 1],
        ],
        0x1e1b4b,
        CH_BASE,
        false
      );
      g.box(10, 4, 0, 15, 8, 3, 0x38bdf8, CH_GLOW);
    },
  }),

  // 15. blackmire_polyboa — 黑沼多头蟒
  Object.freeze({
    id: 'c8_end_blackmire_polyboa',
    endgameSpeciesSlug: 'blackmire_polyboa',
    variantClassification: 'elder_deviant',
    habitatBiome: 'tar_bog_abyssal_fen',
    threatTier: 'SS',
    name: '黑沼多头蟒',
    nameEn: 'Blackmire Multi-Headed Boa',
    lore: '腐殖黑沼深处演化出三首颈躯的剧毒巨蟒，表皮受伤会迅速分泌黑胶愈合，火油封住伤口再生后剥取黑沼再生皮。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.13,
    gridDims: [24, 19, 24],
    declaredPrimitives: 134,
    declaredVertices: 5600,
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 4,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'subspecies', 'endgame', 'blackmire_polyboa', 'multihead_serpent'],
    sculpt(g) {
      // Heavy grounded black-tar constrictor coil loop at y = 0..4
      g.box(4, 0, 3, 19, 4, 7, 0x18181b, CH_BASE);
      g.box(4, 0, 13, 19, 4, 17, 0x18181b, CH_BASE);
      g.box(4, 0, 7, 8, 4, 13, 0x27272a, CH_BASE);
      g.box(15, 0, 7, 19, 4, 13, 0x27272a, CH_BASE);
      // Central trunk splitting into THREE connected fanged serpent necks & heads (+Z)!
      g.box(9, 3, 12, 14, 11, 16, 0x14532d, CH_BASE);
      g.mirroredBox(5, 4, 13, 9, 10, 16, 0x166534, CH_BASE);
      // Center alpha head + venomous dorsal spines
      g.box(10, 10, 14, 13, 17, 21, 0x18181b, CH_HARD);
      g.box(10, 16, 21, 13, 18, 22, 0x4ade80, CH_GLOW);
      g.dorsalSpines(11, 12, 17, 15, 20, 2, 2, 0x15803d, 0x4ade80, CH_GLOW);
      // Left & right flanking heads
      g.mirroredBox(3, 8, 14, 7, 14, 20, 0x27272a, CH_HARD);
      g.mirroredBox(4, 13, 20, 6, 15, 21, 0xa855f7, CH_GLOW);
    },
  }),

  // 16. galewing_dunefish — 飓翼沙海鳐
  Object.freeze({
    id: 'c8_end_galewing_dunefish',
    endgameSpeciesSlug: 'galewing_dunefish',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'tempest_dune_basin',
    threatTier: 'S',
    name: '飓翼沙海鳐',
    nameEn: 'Galewing Dune-Glider Ray',
    lore: '乘热砂风暴贴地滑翔的宽翼沙鳐亚种，两侧浮空胸鳍排布风囊气孔，投网坠地后连续劈砍翼缘即可切下浮空鳍。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.13,
    gridDims: [28, 12, 26],
    declaredPrimitives: 124,
    declaredVertices: 5200,
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 0,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'galewing_dunefish', 'sand_manta'],
    sculpt(g) {
      // Ventral sand-skimming sled keel grounded at y = 0..2 + wide diamond manta-ray pectoral wings (X = 0..27)!
      g.box(10, 0, 8, 17, 3, 20, 0xfef3c7, CH_BASE);
      g.box(8, 3, 7, 19, 7, 22, 0xd97706, CH_BASE);
      g.mirroredBox(3, 3, 9, 8, 6, 19, 0xf59e0b, CH_HARD);
      g.mirroredBox(0, 4, 11, 3, 6, 17, 0x2dd4bf, CH_GLOW);
      // Forward cephalic wind-scoop horns (+Z), dorsal aero-vents & long whip stinger tail (-Z)
      g.mirroredBox(8, 4, 22, 10, 7, 25, 0xfacc15, CH_HARD);
      g.mirroredSet(8, 6, 22, 0x38bdf8, CH_GLOW);
      g.dorsalSpines(13, 14, 7, 9, 19, 3, 3, 0x78350f, 0x5eead4, CH_GLOW);
      g.box(13, 3, 0, 14, 5, 7, 0x78350f, CH_HARD);
    },
  }),
]);
