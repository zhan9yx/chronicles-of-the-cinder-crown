/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/monsterSpecs.js
 * 24 Original Monster-Hunter-Style Ecological Monster Species Specifications &
 * High-Silhouette 3D Micro-Voxel Anatomical Sculptors (`c6_mhe_<monsterSlug>`).
 *
 * Strictly locked 1-to-1 with Agent 5 via `ecologyMeta.monsterSlug`.
 */

import {
  CHANNEL_EMISSIVE,
  CHANNEL_KERATIN,
  CHANNEL_PRIMARY,
} from './mhVoxelMesher.js';

/**
 * Shared helper: splayed reptile / amphibian quadruped chassis grounded at y = 0.
 */
function sculptSplayedSaurianBase(g, cfg) {
  // Four wide-splayed clawed feet grounded at y = 0..1 + bent knees at y = 2..4 -> torso
  for (const fz of [cfg.hindZ, cfg.foreZ]) {
    g.mirroredBox(1, 0, fz - 1, 2, 0, fz + 2, cfg.clawHex, CHANNEL_KERATIN);
    g.mirroredBox(2, 1, fz, 3, 3, fz + 1, cfg.limbHex, CHANNEL_PRIMARY);
    g.mirroredBox(3, 3, fz, 5, 5, fz + 1, cfg.hideHex, CHANNEL_PRIMARY);
  }
  // Low heavy barrel torso + pale ventral belly
  g.box(4, 3, cfg.torsoZ0, g.nx - 5, 7, cfg.torsoZ1, (ix, iy) => {
    if (iy === 3) return cfg.bellyHex;
    if (iy === 7) return cfg.backHex;
    return cfg.hideHex;
  }, CHANNEL_PRIMARY);
  // Broad neck, skull, lower jaw, fangs & glowing eyes
  const midX = g.nx >> 1;
  g.box(midX - 3, 4, cfg.torsoZ1, midX + 2, 8, cfg.torsoZ1 + 3, cfg.hideHex, CHANNEL_PRIMARY);
  g.box(midX - 3, 6, cfg.torsoZ1 + 3, midX + 2, 8, cfg.torsoZ1 + 6, cfg.backHex, CHANNEL_PRIMARY);
  g.box(midX - 2, 4, cfg.torsoZ1 + 3, midX + 1, 5, cfg.torsoZ1 + 6, cfg.bellyHex, CHANNEL_PRIMARY);
  g.mirroredSet(midX - 3, 5, cfg.torsoZ1 + 5, cfg.clawHex, CHANNEL_KERATIN);
  g.mirroredSet(midX - 3, 7, cfg.torsoZ1 + 4, cfg.eyeHex, CHANNEL_EMISSIVE);
}

/**
 * Shared helper: upright muscular quadruped (ungulate, feline, boar, bear, stonebeast) grounded at y = 0.
 */
function sculptMuscularQuadrupedBase(g, cfg) {
  for (const lz of [cfg.hindZ, cfg.foreZ]) {
    g.mirroredBox(cfg.legX, 0, lz, cfg.legX + 1, 1, lz + 2, cfg.hoofHex, CHANNEL_KERATIN);
    g.mirroredBox(cfg.legX, 2, lz, cfg.legX + 1, cfg.torsoY0, lz + 1, (ix, iy) =>
      iy === 3 ? cfg.jointHex : cfg.limbHex,
    CHANNEL_PRIMARY);
  }
  g.box(cfg.legX, cfg.torsoY0, cfg.torsoZ0, g.nx - 1 - cfg.legX, cfg.torsoY1, cfg.torsoZ1, (ix, iy) => {
    if (iy === cfg.torsoY0) return cfg.bellyHex;
    if (iy === cfg.torsoY1) return cfg.backHex;
    return cfg.hideHex;
  }, CHANNEL_PRIMARY);

  const midX = g.nx >> 1;
  g.box(midX - 2, cfg.torsoY1 - 2, cfg.torsoZ1 - 1, midX + 1, cfg.headY1 - 1, cfg.torsoZ1 + 2, cfg.hideHex, CHANNEL_PRIMARY);
  g.box(midX - 3, cfg.headY0, cfg.torsoZ1 + 1, midX + 2, cfg.headY1, cfg.torsoZ1 + 4, cfg.backHex, CHANNEL_PRIMARY);
  g.box(midX - 2, cfg.headY0, cfg.torsoZ1 + 4, midX + 1, cfg.headY0 + 2, cfg.torsoZ1 + 6, cfg.snoutHex, CHANNEL_PRIMARY);
  g.mirroredSet(midX - 3, cfg.headY1 - 1, cfg.torsoZ1 + 3, cfg.eyeHex, CHANNEL_EMISSIVE);
}

/**
 * Shared helper: bipedal winged wyvern / raptor chassis with articulated wing-spars & membrane.
 */
function sculptWingedBipedBase(g, cfg) {
  const midX = g.nx >> 1;
  // Grounded 3-talon raptor feet & bent avian/wyvern legs
  g.mirroredBox(midX - 4, 0, 10, midX - 2, 0, 14, cfg.clawHex, CHANNEL_KERATIN);
  g.mirroredBox(midX - 3, 1, 11, midX - 2, 5, 12, cfg.limbHex, CHANNEL_PRIMARY);
  g.mirroredBox(midX - 4, 5, 9, midX - 2, 9, 12, cfg.hideHex, CHANNEL_PRIMARY);

  // Inclined keeled chest & abdomen
  g.box(midX - 3, 7, 8, midX + 2, 12, 16, (ix, iy, iz) => {
    if (iy <= 8 && iz >= 11) return cfg.bellyHex;
    if (iy === 12) return cfg.backHex;
    return cfg.hideHex;
  }, CHANNEL_PRIMARY);

  // S-curved neck, fanged/beaked skull & glowing eyes
  g.box(midX - 2, 11, 15, midX + 1, 16, 18, cfg.hideHex, CHANNEL_PRIMARY);
  g.box(midX - 2, 14, 18, midX + 1, 17, 21, cfg.backHex, CHANNEL_PRIMARY);
  g.box(midX - 1, 14, 21, midX, 16, 23, cfg.beakHex, CHANNEL_KERATIN);
  g.mirroredSet(midX - 2, 16, 19, cfg.eyeHex, CHANNEL_EMISSIVE);

  // Swept wing-spar bones (CHANNEL_KERATIN) & stepped wing membranes (CHANNEL_PRIMARY)
  g.steppedChain(
    [
      [midX - 3, 11, 14, 0],
      [midX - 7, 14, 13, 0],
      [1, 16, 10, 0],
      [0, 13, 6, 0],
    ],
    cfg.sparHex,
    CHANNEL_KERATIN,
    true
  );
  g.mirroredBox(2, 11, 8, midX - 4, 14, 13, cfg.membraneHex, CHANNEL_PRIMARY);
  g.mirroredBox(0, 9, 5, 3, 13, 10, cfg.membraneHex, CHANNEL_PRIMARY);
  // Wing-thumb claws
  g.mirroredBox(1, 16, 11, 1, 17, 12, cfg.clawHex, CHANNEL_KERATIN);
}

export const MH_MONSTER_SPECS = Object.freeze([
  // 1. cragback_lizard — 岩背巨蜥
  Object.freeze({
    id: 'c6_mhe_cragback_lizard',
    monsterSlug: 'cragback_lizard',
    name: '岩背巨蜥',
    nameEn: 'Cragback Clubtail Lizard',
    lore: '常伏于断崖碎石滩晒背，尾端玄武岩骨锤横扫威力惊人，重击翻肚后喉腹软皮最易破防。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [18, 13, 28],
    declaredPrimitives: 112,
    declaredVertices: 4800,
    threatRank: 'C',
    habitatBiome: 'cliff_scree_badlands',
    breakableParts: ['tail_rock_hammer', 'dorsal_basalt_plates', 'jaw_crest'],
    weaknessDamageType: 'bludgeoning_ice',
    primaryStratumIndex: 1,
    dietCategory: 'lithovore',
    trophicTier: 3,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'reptile', 'cragback_lizard', 'breakable_tail'],
    sculpt(g) {
      sculptSplayedSaurianBase(g, {
        hindZ: 10,
        foreZ: 18,
        torsoZ0: 9,
        torsoZ1: 20,
        clawHex: 0xd6cfc2,
        limbHex: 0x57534e,
        hideHex: 0x6b645c,
        bellyHex: 0xc7b9a3,
        backHex: 0x3f3b37,
        eyeHex: 0xf59e0b,
      });
      // Layered basalt osteoderm armor slabs along back + brow horns
      g.dorsalSpines(6, 11, 8, 10, 19, 2, 3, 0x292524, 0x78716c, CHANNEL_KERATIN);
      g.mirroredBox(6, 9, 22, 6, 10, 23, 0xa8a29e, CHANNEL_KERATIN);
      // Muscular tail tapering backward into massive spiked basalt club-hammer (vz = 0..8)
      g.box(7, 3, 5, 10, 6, 9, 0x57534e, CHANNEL_PRIMARY);
      g.box(5, 2, 1, 12, 7, 5, 0x292524, CHANNEL_KERATIN);
      g.mirroredBox(3, 4, 2, 4, 5, 4, 0xa8a29e, CHANNEL_KERATIN);
      g.box(7, 7, 2, 10, 9, 4, 0x78716c, CHANNEL_KERATIN);
      g.box(8, 3, 0, 9, 6, 1, 0xd97706, CHANNEL_EMISSIVE);
    },
  }),

  // 2. frosthorn_stag — 霜角古鹿
  Object.freeze({
    id: 'c6_mhe_frosthorn_stag',
    monsterSlug: 'frosthorn_stag',
    name: '霜角古鹿',
    nameEn: 'Frosthorn Elder Stag',
    lore: '栖息在针叶雪林冰泉旁，吐息凝结白霜，双角分叉处脆裂怕钝击，折角后寒雾范围大减。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [20, 24, 24],
    declaredPrimitives: 118,
    declaredVertices: 5000,
    threatRank: 'B',
    habitatBiome: 'boreal_frost_pinewood',
    breakableParts: ['crystalline_frost_antlers', 'hoarfrost_chest_mane'],
    weaknessDamageType: 'fire_bludgeoning',
    primaryStratumIndex: 5,
    dietCategory: 'herbivore',
    trophicTier: 3,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'ecology', 'cervine', 'frosthorn_stag', 'frost_antler'],
    sculpt(g) {
      sculptMuscularQuadrupedBase(g, {
        legX: 6,
        hindZ: 5,
        foreZ: 14,
        torsoY0: 7,
        torsoY1: 12,
        torsoZ0: 4,
        torsoZ1: 16,
        headY0: 13,
        headY1: 16,
        hoofHex: 0x1e293b,
        jointHex: 0x64748b,
        limbHex: 0xcbd5e1,
        hideHex: 0x94a3b8,
        bellyHex: 0xf8fafc,
        backHex: 0x475569,
        snoutHex: 0xe2e8f0,
        eyeHex: 0x38bdf8,
      });
      // Thick hoarfrost chest beard & tail
      g.box(7, 5, 15, 12, 11, 18, 0xf1f5f9, CHANNEL_PRIMARY);
      g.box(9, 10, 2, 10, 12, 4, 0xf8fafc, CHANNEL_PRIMARY);
      // Swept ears + grand multi-branched crystalline ice-antler crown
      g.mirroredBox(5, 15, 17, 6, 16, 18, 0xcbd5e1, CHANNEL_PRIMARY);
      g.steppedChain(
        [
          [7, 16, 18, 0],
          [4, 19, 17, 0],
          [2, 22, 15, 0],
        ],
        0x7dd3fc,
        CHANNEL_KERATIN,
        true
      );
      g.mirroredBox(3, 20, 18, 4, 22, 19, 0xbae6fd, CHANNEL_EMISSIVE);
      g.mirroredBox(1, 21, 13, 2, 23, 14, 0xe0f2fe, CHANNEL_EMISSIVE);
    },
  }),

  // 3. redscale_wyvern — 赤鳞飞龙
  Object.freeze({
    id: 'c6_mhe_redscale_wyvern',
    monsterSlug: 'redscale_wyvern',
    name: '赤鳞飞龙',
    nameEn: 'Redscale Ridge Wyvern',
    lore: '盘踞火山熔岩台地高处筑巢，俯冲喷吐火球前胸腔会亮起红光，翼膜与逆鳞是弓箭弱点。',
    category: 'creature',
    rigCategory: 'winged_wyvern',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.14,
    gridDims: [26, 20, 26],
    declaredPrimitives: 138,
    declaredVertices: 5800,
    threatRank: 'A',
    habitatBiome: 'volcanic_basalt_mesa',
    breakableParts: ['wing_membranes', 'crimson_crest_horns', 'barbed_flame_tail'],
    weaknessDamageType: 'piercing_water_dragon',
    primaryStratumIndex: 6,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'wyvern', 'redscale_wyvern', 'fire_breather'],
    sculpt(g) {
      sculptWingedBipedBase(g, {
        clawHex: 0x1c1917,
        limbHex: 0x991b1b,
        hideHex: 0xb91c1c,
        bellyHex: 0xd6b88d,
        backHex: 0x7f1d1d,
        beakHex: 0x292524,
        sparHex: 0x7f1d1d,
        membraneHex: 0xd97706,
        eyeHex: 0xfef08a,
      });
      // Glowing flame-sac chest core, swept draconic horns & barbed spade tail
      g.box(11, 9, 15, 14, 11, 17, 0xf97316, CHANNEL_EMISSIVE);
      g.mirroredBox(10, 17, 17, 10, 19, 19, 0x292524, CHANNEL_KERATIN);
      g.dorsalSpines(12, 13, 13, 9, 15, 2, 2, 0x1c1917, 0xef4444, CHANNEL_KERATIN);
      g.steppedChain(
        [
          [12, 8, 8, 1],
          [12, 6, 4, 1],
          [12, 5, 1, 0],
        ],
        0x991b1b,
        CHANNEL_PRIMARY,
        false
      );
      g.box(10, 5, 0, 15, 6, 2, 0x1c1917, CHANNEL_KERATIN);
    },
  }),

  // 4. mire_king_crab — 沼泥蟹王
  Object.freeze({
    id: 'c6_mhe_mire_king_crab',
    monsterSlug: 'mire_king_crab',
    name: '沼泥蟹王',
    nameEn: 'Mire Carapace King Crab',
    lore: '潜伏芦苇腐泥深潭，背负硬化泥岩甲壳横行，用锤武器敲碎左巨螯关节可逼其吐泡僵直。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [24, 14, 20],
    declaredPrimitives: 126,
    declaredVertices: 5400,
    threatRank: 'B',
    habitatBiome: 'reed_peat_mire',
    breakableParts: ['crusher_giant_chela', 'mud_crusted_carapace'],
    weaknessDamageType: 'bludgeoning_thunder',
    primaryStratumIndex: 2,
    dietCategory: 'omnivore',
    trophicTier: 3,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'crustacean', 'mire_king_crab', 'giant_chela'],
    sculpt(g) {
      // 8 arched chitin walking legs grounded at y = 0
      for (const lz of [5, 8, 11, 14]) {
        g.mirroredBox(2, 0, lz, 3, 2, lz, 0x292524, CHANNEL_KERATIN);
        g.mirroredBox(3, 2, lz, 6, 4, lz, 0x9a3412, CHANNEL_PRIMARY);
      }
      // Broad serrated carapace crown + mud-stone dorsal ridge
      g.box(5, 3, 4, 18, 8, 15, (ix, iy) => (iy === 3 ? 0xd6c7b2 : 0xb45309), CHANNEL_PRIMARY);
      g.box(7, 8, 6, 16, 10, 13, 0x57534e, CHANNEL_KERATIN);
      g.dorsalSpines(8, 15, 10, 7, 12, 2, 2, 0x44403c, 0x78716c, CHANNEL_KERATIN);
      // Stalked compound eyes & foaming mandibles
      g.mirroredBox(9, 7, 15, 9, 9, 16, 0x38bdf8, CHANNEL_EMISSIVE);
      g.box(10, 4, 15, 13, 6, 16, 0xe0f2fe, CHANNEL_EMISSIVE);
      // Asymmetric giant left crusher pincer (x=1..6, z=15..19) & right cutter claw (x=18..21)
      g.box(2, 3, 14, 5, 6, 16, 0x9a3412, CHANNEL_PRIMARY);
      g.box(1, 3, 16, 6, 8, 19, 0xc2410c, CHANNEL_KERATIN);
      g.box(3, 5, 19, 5, 6, 19, 0xfafaf9, CHANNEL_KERATIN);
      g.box(18, 3, 14, 21, 6, 18, 0xb45309, CHANNEL_KERATIN);
    },
  }),

  // 5. prism_beetle — 晶壳甲虫
  Object.freeze({
    id: 'c6_mhe_prism_beetle',
    monsterSlug: 'prism_beetle',
    name: '晶壳甲虫',
    nameEn: 'Prism-Shell Goliath Beetle',
    lore: '夜宿地下石英晶洞吸食矿脉髓液，折光背甲可弹开斩击，趁其振翅散热时刺击腹节见效。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [20, 14, 24],
    declaredPrimitives: 118,
    declaredVertices: 4900,
    threatRank: 'C',
    habitatBiome: 'quartz_geode_cavern',
    breakableParts: ['prism_elytra_carapace', 'forked_rhino_horn'],
    weaknessDamageType: 'piercing_fire',
    primaryStratumIndex: 5,
    dietCategory: 'lithovore',
    trophicTier: 2,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'insect', 'prism_beetle', 'crystal_shell'],
    sculpt(g) {
      // 6 barbed beetle legs grounded at y = 0
      for (const lz of [5, 10, 15]) {
        g.mirroredBox(2, 0, lz, 3, 2, lz + 1, 0x0f172a, CHANNEL_KERATIN);
        g.mirroredBox(3, 2, lz, 5, 4, lz + 1, 0x1e293b, CHANNEL_PRIMARY);
      }
      // Dark segmented abdomen + iridescent prism elytra shell & crystal facets
      g.box(5, 3, 3, 14, 7, 14, 0x1e1b4b, CHANNEL_PRIMARY);
      g.box(4, 5, 3, 15, 9, 13, (ix, iy, iz) => ((ix + iz) % 3 === 0 ? 0x06b6d4 : 0x0e7490), CHANNEL_KERATIN);
      g.box(7, 9, 5, 12, 11, 11, 0x67e8f9, CHANNEL_EMISSIVE);
      // Armoured pronotum shield, compound eyes & long Y-forked rhinocerotid horn
      g.box(5, 4, 14, 14, 8, 18, 0x164e63, CHANNEL_KERATIN);
      g.mirroredSet(5, 6, 18, 0xfef08a, CHANNEL_EMISSIVE);
      g.steppedChain(
        [
          [9, 6, 18, 1],
          [9, 9, 21, 1],
        ],
        0x22d3ee,
        CHANNEL_KERATIN,
        false
      );
      g.box(8, 10, 21, 11, 11, 22, 0x22d3ee, CHANNEL_KERATIN);
      g.mirroredBox(7, 11, 22, 8, 12, 23, 0xa5f3fc, CHANNEL_EMISSIVE);
    },
  }),

  // 6. shadow_strigibear — 影翼枭熊 (English strictly Shadowwing Strigibear!)
  Object.freeze({
    id: 'c6_mhe_shadow_strigibear',
    monsterSlug: 'shadow_strigibear',
    name: '影翼枭熊',
    nameEn: 'Shadowwing Strigibear',
    lore: '昼伏老树洞夜出巡猎，树干三道深爪痕是领地标记，强光闪耀眼盘可令其扑击失衡坠地。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [20, 18, 22],
    declaredPrimitives: 122,
    declaredVertices: 5200,
    threatRank: 'B',
    habitatBiome: 'ancient_canopy_timberland',
    breakableParts: ['hooked_raptor_beak', 'foreleg_wing_mantles'],
    weaknessDamageType: 'fire_radiant_flash',
    primaryStratumIndex: 1,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'strigibear', 'shadow_strigibear', 'nocturnal_predator'],
    sculpt(g) {
      sculptMuscularQuadrupedBase(g, {
        legX: 5,
        hindZ: 4,
        foreZ: 13,
        torsoY0: 5,
        torsoY1: 12,
        torsoZ0: 3,
        torsoZ1: 15,
        headY0: 10,
        headY1: 15,
        hoofHex: 0xd6cfc2,
        jointHex: 0x1e1b4b,
        limbHex: 0x312e81,
        hideHex: 0x27272a,
        bellyHex: 0x71717a,
        backHex: 0x18181b,
        snoutHex: 0x3f3f46,
        eyeHex: 0xfacc15,
      });
      // Strigiform facial feather disc, hooked raptor beak & swept ear-tuft plumes
      g.box(6, 10, 17, 13, 15, 18, 0xa1a1aa, CHANNEL_PRIMARY);
      g.mirroredSet(7, 13, 18, 0xfacc15, CHANNEL_EMISSIVE);
      g.box(9, 10, 19, 10, 12, 20, 0xd97706, CHANNEL_KERATIN);
      g.mirroredBox(5, 15, 16, 6, 17, 17, 0x312e81, CHANNEL_KERATIN);
      // Layered shadow-feather wing mantles draped along forelimbs & flanks
      g.mirroredBox(3, 6, 7, 4, 12, 15, 0x1e1b4b, CHANNEL_KERATIN);
      g.mirroredBox(2, 5, 5, 3, 9, 11, 0x4c1d95, CHANNEL_PRIMARY);
    },
  }),

  // 7. thunder_mane_lion — 雷鬃山狮
  Object.freeze({
    id: 'c6_mhe_thunder_mane_lion',
    monsterSlug: 'thunder_mane_lion',
    name: '雷鬃山狮',
    nameEn: 'Thunder-Mane Crag Lion',
    lore: '雷雨天活跃于高山孤峰，颈部金鬃蓄电炸立时扑咬带麻痹，泼水或冰伤可令雷鬃短路熄灭。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [18, 18, 24],
    declaredPrimitives: 120,
    declaredVertices: 5100,
    threatRank: 'A',
    habitatBiome: 'storm_granite_crags',
    breakableParts: ['storm_charged_mane', 'sabre_fangs', 'forked_tail_tuft'],
    weaknessDamageType: 'ice_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'ecology', 'feline', 'thunder_mane_lion', 'lightning_mane'],
    sculpt(g) {
      sculptMuscularQuadrupedBase(g, {
        legX: 5,
        hindZ: 5,
        foreZ: 14,
        torsoY0: 5,
        torsoY1: 10,
        torsoZ0: 4,
        torsoZ1: 16,
        headY0: 9,
        headY1: 13,
        hoofHex: 0xfef3c7,
        jointHex: 0x78350f,
        limbHex: 0xb45309,
        hideHex: 0xd97706,
        bellyHex: 0xfef3c7,
        backHex: 0x92400e,
        snoutHex: 0xf59e0b,
        eyeHex: 0x38bdf8,
      });
      // Jagged storm-charged golden mane collar & glowing cyan lightning quills
      g.box(3, 7, 12, 14, 15, 17, 0xfacc15, CHANNEL_KERATIN);
      g.mirroredBox(2, 12, 13, 3, 16, 15, 0x38bdf8, CHANNEL_EMISSIVE);
      g.box(7, 15, 13, 10, 17, 16, 0x7dd3fc, CHANNEL_EMISSIVE);
      // Sabre fangs & forked lightning-bolt tail
      g.mirroredBox(7, 7, 20, 7, 9, 20, 0xfafaf9, CHANNEL_KERATIN);
      g.steppedChain(
        [
          [8, 9, 4, 0],
          [8, 12, 2, 0],
          [8, 14, 0, 1],
        ],
        0xfacc15,
        CHANNEL_KERATIN,
        false
      );
      g.box(7, 14, 0, 10, 15, 1, 0x38bdf8, CHANNEL_EMISSIVE);
    },
  }),

  // 8. magmacore_tortoise — 熔核铁龟
  Object.freeze({
    id: 'c6_mhe_magmacore_tortoise',
    monsterSlug: 'magmacore_tortoise',
    name: '熔核铁龟',
    nameEn: 'Magmacore Iron Tortoise',
    lore: '缓行于深层熔岩河岸啃食铁矿，甲缝喷涌热浪，待其缩壳蓄热后攻击背顶气孔可震露熔核。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.13,
    gridDims: [22, 15, 24],
    declaredPrimitives: 116,
    declaredVertices: 5000,
    threatRank: 'A',
    habitatBiome: 'magma_crucible_shore',
    breakableParts: ['dorsal_magma_chimney', 'ironclad_front_plates'],
    weaknessDamageType: 'water_ice_bludgeoning',
    primaryStratumIndex: 6,
    dietCategory: 'lithovore',
    trophicTier: 4,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'chelonian', 'magmacore_tortoise', 'molten_shell'],
    sculpt(g) {
      // Four stout iron-plated pillar feet grounded at y = 0
      for (const lz of [5, 15]) {
        g.mirroredBox(2, 0, lz, 4, 4, lz + 2, 0x27272a, CHANNEL_KERATIN);
      }
      // Heavy iron plastron & 3-tier domed black-iron carapace
      g.box(4, 2, 4, 17, 4, 18, 0x3f3f46, CHANNEL_PRIMARY);
      g.box(3, 4, 3, 18, 8, 19, 0x18181b, CHANNEL_KERATIN);
      g.box(5, 8, 5, 16, 11, 17, 0x27272a, CHANNEL_KERATIN);
      // Glowing molten magma fissures & central volcanic vent core
      g.box(9, 8, 4, 12, 11, 18, 0xf97316, CHANNEL_EMISSIVE);
      g.box(5, 8, 10, 16, 11, 12, 0xf97316, CHANNEL_EMISSIVE);
      g.box(8, 11, 9, 13, 13, 13, 0x18181b, CHANNEL_KERATIN);
      g.box(9, 12, 10, 12, 14, 12, 0xfef08a, CHANNEL_EMISSIVE);
      // Armoured snapping turtle head (+Z) & spiked tail (-Z)
      g.box(8, 3, 19, 13, 7, 22, 0x3f3f46, CHANNEL_PRIMARY);
      g.box(9, 3, 22, 12, 5, 23, 0x18181b, CHANNEL_KERATIN);
      g.mirroredSet(8, 6, 21, 0xf97316, CHANNEL_EMISSIVE);
      g.box(9, 3, 0, 12, 5, 3, 0x27272a, CHANNEL_KERATIN);
    },
  }),

  // 9. thorn_sand_scorpion — 棘尾沙蝎
  Object.freeze({
    id: 'c6_mhe_thorn_sand_scorpion',
    monsterSlug: 'thorn_sand_scorpion',
    name: '棘尾沙蝎',
    nameEn: 'Thorntail Dune Scorpion',
    lore: '白昼埋身滚烫沙丘仅露双钳，感受脚步震动便甩尾毒刺突袭，斩断尾节即可废除剧毒连击。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [22, 19, 24],
    declaredPrimitives: 128,
    declaredVertices: 5400,
    threatRank: 'B',
    habitatBiome: 'shifting_ochre_erg',
    breakableParts: ['venom_telson_stinger', 'twin_pedipalp_pincers'],
    weaknessDamageType: 'slashing_ice',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'arachnid', 'thorn_sand_scorpion', 'venom_tail'],
    sculpt(g) {
      // 8 desert chitin walking legs grounded at y = 0
      for (const lz of [6, 9, 12, 15]) {
        g.mirroredBox(2, 0, lz, 3, 2, lz, 0x451a03, CHANNEL_KERATIN);
        g.mirroredBox(3, 2, lz, 6, 4, lz, 0xb45309, CHANNEL_PRIMARY);
      }
      // Segmented ochre chitin mesosoma body
      g.box(6, 3, 5, 15, 6, 17, (ix, iy, iz) => (iz % 2 === 0 ? 0xd97706 : 0x92400e), CHANNEL_PRIMARY);
      g.mirroredSet(9, 6, 17, 0xa855f7, CHANNEL_EMISSIVE);
      // Twin serrated pedipalp pincers extending forward (+Z)
      g.mirroredBox(4, 3, 17, 6, 5, 20, 0xb45309, CHANNEL_PRIMARY);
      g.mirroredBox(3, 3, 20, 7, 6, 23, 0x78350f, CHANNEL_KERATIN);
      // High-arched overhead metasoma tail curving from rear (-Z) forward to dripping violet venom stinger!
      g.steppedChain(
        [
          [10, 6, 5, 1],
          [10, 11, 2, 1],
          [10, 16, 5, 1],
          [10, 17, 11, 1],
        ],
        0x78350f,
        CHANNEL_KERATIN,
        false
      );
      g.box(9, 14, 11, 12, 16, 13, 0xa855f7, CHANNEL_EMISSIVE);
      g.box(10, 12, 12, 11, 14, 13, 0x1c1917, CHANNEL_KERATIN);
    },
  }),

  // 10. mist_scythe_mantis — 雾镰螳螂
  Object.freeze({
    id: 'c6_mhe_mist_scythe_mantis',
    monsterSlug: 'mist_scythe_mantis',
    name: '雾镰螳螂',
    nameEn: 'Mist-Scythe Bog Mantis',
    lore: '借浓雾伪装成枯枝潜伏沼林，双前镰挥砍快若残影，火炬驱散湿雾后瞄准胸颈细轴最易断镰。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [20, 21, 24],
    declaredPrimitives: 124,
    declaredVertices: 5200,
    threatRank: 'B',
    habitatBiome: 'mistfen_cypress_bog',
    breakableParts: ['raptorial_fore_scythes', 'mist_wing_elytra'],
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 1,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'ecology', 'insect', 'mist_scythe_mantis', 'raptorial_scythe'],
    sculpt(g) {
      // 4 wide-stance rear walking legs grounded at y = 0
      for (const lz of [5, 11]) {
        g.mirroredBox(2, 0, lz, 3, 4, lz + 1, 0x14532d, CHANNEL_KERATIN);
        g.mirroredBox(3, 4, lz, 7, 6, lz + 1, 0x166534, CHANNEL_PRIMARY);
      }
      // Leaf-shaped abdomen + folded mist-jade wings
      g.box(7, 5, 2, 12, 8, 13, 0x15803d, CHANNEL_PRIMARY);
      g.box(6, 8, 1, 13, 9, 13, 0x86efac, CHANNEL_KERATIN);
      // Tall slender prothorax stalk + triangular head with bulging compound eyes
      g.box(8, 7, 13, 11, 16, 15, 0x166534, CHANNEL_PRIMARY);
      g.box(7, 16, 15, 12, 19, 18, 0x22c55e, CHANNEL_PRIMARY);
      g.mirroredBox(6, 17, 16, 6, 19, 18, 0xfef08a, CHANNEL_EMISSIVE);
      // Twin raised serrated raptorial fore-scythes (+Z)
      g.mirroredBox(5, 13, 15, 7, 15, 19, 0x15803d, CHANNEL_PRIMARY);
      g.mirroredBox(5, 8, 19, 6, 14, 22, 0x4ade80, CHANNEL_KERATIN);
      g.mirroredBox(5, 8, 18, 5, 12, 18, 0xfafaf9, CHANNEL_KERATIN);
    },
  }),

  // 11. gale_crest_hawk — 青羽岚鹰
  Object.freeze({
    id: 'c6_mhe_gale_crest_hawk',
    monsterSlug: 'gale_crest_hawk',
    name: '青羽岚鹰',
    nameEn: 'Galecrest Azure Hawk',
    lore: '借峡谷上升气流盘旋俯冲，青色冠羽能割裂风压，投掷捕网或射击尾羽根部可封锁其滑翔。',
    category: 'creature',
    rigCategory: 'avian',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [26, 19, 24],
    declaredPrimitives: 120,
    declaredVertices: 5100,
    threatRank: 'C',
    habitatBiome: 'windswept_canyon_spires',
    breakableParts: ['azure_aero_crest', 'primary_wind_pinions', 'rudder_tail_fan'],
    weaknessDamageType: 'piercing_thunder',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'avian', 'gale_crest_hawk', 'aerial_predator'],
    sculpt(g) {
      sculptWingedBipedBase(g, {
        clawHex: 0xd97706,
        limbHex: 0xf59e0b,
        hideHex: 0x0f766e,
        bellyHex: 0xe2e8f0,
        backHex: 0x115e59,
        beakHex: 0xfacc15,
        sparHex: 0x0d9488,
        membraneHex: 0x2dd4bf,
        eyeHex: 0xfef08a,
      });
      // Swept triple aero-crest crown plumes & broad fanned wind-rudder tail
      g.box(12, 17, 16, 13, 18, 20, 0x5eead4, CHANNEL_EMISSIVE);
      g.mirroredBox(10, 16, 15, 10, 18, 18, 0x2dd4bf, CHANNEL_KERATIN);
      g.box(9, 6, 3, 16, 8, 8, 0x0f766e, CHANNEL_PRIMARY);
      g.box(7, 5, 0, 18, 7, 4, 0x5eead4, CHANNEL_KERATIN);
    },
  }),

  // 12. obsidian_boar — 黑曜野猪
  Object.freeze({
    id: 'c6_mhe_obsidian_boar',
    monsterSlug: 'obsidian_boar',
    name: '黑曜野猪',
    nameEn: 'Obsidian Tusk Boar',
    lore: '喜在火山泥潭打滚裹满矿渣，低头直线猛冲难以急停，引诱其撞击岩壁便会卡住獠牙眩晕。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [18, 16, 24],
    declaredPrimitives: 112,
    declaredVertices: 4800,
    threatRank: 'C',
    habitatBiome: 'ash_mud_foothills',
    breakableParts: ['volcanic_ivory_tusks', 'obsidian_razorback_ridge'],
    weaknessDamageType: 'water_bludgeoning',
    primaryStratumIndex: 1,
    dietCategory: 'omnivore',
    trophicTier: 2,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'boar', 'obsidian_boar', 'charger'],
    sculpt(g) {
      sculptMuscularQuadrupedBase(g, {
        legX: 4,
        hindZ: 5,
        foreZ: 14,
        torsoY0: 4,
        torsoY1: 11,
        torsoZ0: 4,
        torsoZ1: 16,
        headY0: 5,
        headY1: 10,
        hoofHex: 0x09090b,
        jointHex: 0x27272a,
        limbHex: 0x3f2e21,
        hideHex: 0x292524,
        bellyHex: 0x44403c,
        backHex: 0x18181b,
        snoutHex: 0x57534e,
        eyeHex: 0xef4444,
      });
      // High humped razorback shoulders bristling with glossy obsidian shards
      g.box(5, 11, 10, 12, 13, 17, 0x18181b, CHANNEL_PRIMARY);
      g.dorsalSpines(7, 10, 13, 6, 16, 2, 2, 0x09090b, 0x6366f1, CHANNEL_KERATIN);
      // Huge upward-curving volcanic tusks & flat rooting snout disc
      g.mirroredBox(4, 5, 19, 5, 9, 22, 0xf5f5f4, CHANNEL_KERATIN);
      g.box(7, 5, 22, 10, 7, 23, 0x78716c, CHANNEL_PRIMARY);
      g.box(8, 8, 2, 9, 9, 4, 0x292524, CHANNEL_PRIMARY);
    },
  }),

  // 13. silversilk_spider — 银丝洞蛛
  Object.freeze({
    id: 'c6_mhe_silversilk_spider',
    monsterSlug: 'silversilk_spider',
    name: '银丝洞蛛',
    nameEn: 'Silversilk Cavern Spider',
    lore: '倒悬于钟乳暗洞顶织设韧丝陷阱，腹末纺器怕火烧，点燃蛛网后坠地翻仰时腹囊毫无防备。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [24, 14, 22],
    declaredPrimitives: 126,
    declaredVertices: 5300,
    threatRank: 'C',
    habitatBiome: 'karst_stalactite_cavern',
    breakableParts: ['silversilk_spinneret_sac', 'venom_chelicerae'],
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 2,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'arachnid', 'silversilk_spider', 'silk_weaver'],
    sculpt(g) {
      // 8 high-arched multi-jointed spider legs grounded at y = 0
      for (const lz of [6, 9, 12, 15]) {
        g.mirroredBox(1, 0, lz, 2, 5, lz, 0x334155, CHANNEL_KERATIN);
        g.mirroredBox(2, 5, lz, 5, 8, lz, 0x64748b, CHANNEL_KERATIN);
        g.mirroredBox(5, 4, lz, 8, 6, lz, 0x475569, CHANNEL_PRIMARY);
      }
      // Cephalothorax, cluster of 6 glowing eyes & dripping chelicerae fangs (+Z)
      g.box(8, 4, 11, 15, 8, 17, 0x1e293b, CHANNEL_PRIMARY);
      g.mirroredBox(9, 6, 17, 10, 7, 17, 0x38bdf8, CHANNEL_EMISSIVE);
      g.mirroredBox(9, 3, 17, 10, 5, 19, 0xe2e8f0, CHANNEL_KERATIN);
      // Bulbous silver-banded abdomen & glowing silk spinneret tip (-Z)
      g.box(7, 4, 2, 16, 11, 11, (ix, iy, iz) => ((iz + iy) % 3 === 0 ? 0xf8fafc : 0x475569), CHANNEL_PRIMARY);
      g.box(10, 5, 0, 13, 7, 2, 0xe0f2fe, CHANNEL_EMISSIVE);
    },
  }),

  // 14. mossback_bear — 苔背岩熊
  Object.freeze({
    id: 'c6_mhe_mossback_bear',
    monsterSlug: 'mossback_bear',
    name: '苔背岩熊',
    nameEn: 'Mossback Boulder Bear',
    lore: '常在溪谷瀑布下拍水捕鱼，厚重岩苔背甲抗劈砍，直立咆哮时集中火力打击咽喉白毛可击倒。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [20, 17, 24],
    declaredPrimitives: 118,
    declaredVertices: 5000,
    threatRank: 'B',
    habitatBiome: 'waterfall_boulder_gorge',
    breakableParts: ['stone_callused_forepaws', 'moss_granite_backplate'],
    weaknessDamageType: 'fire_piercing',
    primaryStratumIndex: 1,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'ursine', 'mossback_bear', 'heavy_forepaw'],
    sculpt(g) {
      // Heavy stone-callused forepaws & claws grounded at y = 0
      g.mirroredBox(4, 0, 5, 6, 5, 8, 0x451a03, CHANNEL_PRIMARY);
      g.mirroredBox(3, 0, 14, 6, 6, 17, 0x57534e, CHANNEL_KERATIN);
      g.mirroredBox(3, 0, 18, 6, 1, 18, 0xd6cfc2, CHANNEL_KERATIN);
      // Massive ursine torso + vulnerable white throat crescent
      g.box(4, 5, 4, 15, 12, 18, (ix, iy, iz) => {
        if (iy <= 7 && iz >= 16 && ix >= 7 && ix <= 12) return 0xfafaf9;
        return 0x5c3a21;
      }, CHANNEL_PRIMARY);
      // Granite slabs & lush emerald moss cushions across humped shoulders
      g.box(5, 12, 6, 14, 14, 16, 0x57534e, CHANNEL_KERATIN);
      g.box(6, 14, 8, 13, 15, 15, 0x15803d, CHANNEL_PRIMARY);
      // Broad bear skull, rounded ears, snout & amber eyes
      g.box(6, 8, 18, 13, 13, 21, 0x4a2f1d, CHANNEL_PRIMARY);
      g.mirroredBox(5, 13, 18, 6, 14, 19, 0x4a2f1d, CHANNEL_PRIMARY);
      g.box(8, 8, 21, 11, 10, 23, 0xa67c58, CHANNEL_PRIMARY);
      g.mirroredSet(6, 11, 21, 0xfbbf24, CHANNEL_EMISSIVE);
    },
  }),

  // 15. venomcrest_salamander — 毒冠火蜥
  Object.freeze({
    id: 'c6_mhe_venomcrest_salamander',
    monsterSlug: 'venomcrest_salamander',
    name: '毒冠火蜥',
    nameEn: 'Venomcrest Ember Salamander',
    lore: '穿梭于硫磺毒沼浅滩，受惊时颈侧紫红毒褶张开喷溅酸液，优先击破喉下鼓胀毒囊可绝后患。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [20, 14, 26],
    declaredPrimitives: 118,
    declaredVertices: 4900,
    threatRank: 'B',
    habitatBiome: 'sulfur_fumarole_fen',
    breakableParts: ['flared_poison_hood', 'gular_venom_sac'],
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 4,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'amphibian', 'venomcrest_salamander', 'poison_gland'],
    sculpt(g) {
      sculptSplayedSaurianBase(g, {
        hindZ: 8,
        foreZ: 16,
        torsoZ0: 7,
        torsoZ1: 18,
        clawHex: 0xf97316,
        limbHex: 0x3b0764,
        hideHex: 0x4c1d95,
        bellyHex: 0xc084fc,
        backHex: 0x1e1b4b,
        eyeHex: 0xfacc15,
      });
      // Flared violet-crimson poison frill hood + distended glowing gular venom sac
      g.mirroredBox(2, 5, 18, 6, 12, 19, 0xd946ef, CHANNEL_KERATIN);
      g.box(7, 2, 18, 12, 4, 22, 0xe879f9, CHANNEL_EMISSIVE);
      // Ember dorsal warning blotches & sinuous finned whip tail
      g.dorsalSpines(9, 10, 8, 8, 17, 3, 2, 0xf97316, 0xfacc15, CHANNEL_EMISSIVE);
      g.steppedChain(
        [
          [9, 4, 7, 1],
          [8, 3, 3, 1],
          [11, 2, 0, 0],
        ],
        0x4c1d95,
        CHANNEL_PRIMARY,
        false
      );
    },
  }),

  // 16. goldhorn_sandwyrm — 金角沙蛟
  Object.freeze({
    id: 'c6_mhe_goldhorn_sandwyrm',
    monsterSlug: 'goldhorn_sandwyrm',
    name: '金角沙蛟',
    nameEn: 'Goldhorn Dune Sandwyrm',
    lore: '贴着流沙层高速游弋冲撞商队，螺旋金角能导引地脉震波，趁其破沙跃起时投掷音爆最奏效。',
    category: 'creature',
    rigCategory: 'serpentine',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.13,
    gridDims: [20, 18, 28],
    declaredPrimitives: 124,
    declaredVertices: 5200,
    threatRank: 'A',
    habitatBiome: 'quicksand_dune_sea',
    breakableParts: ['spiraled_gold_horns', 'sand_plow_cheek_fins'],
    weaknessDamageType: 'ice_sonic_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'sandwyrm', 'goldhorn_sandwyrm', 'burrower'],
    sculpt(g) {
      // Grounded S-wave serpentine body coils (y = 0..5) rising to elevated draconic neck & head
      g.steppedChain(
        [
          [9, 1, 2, 1],
          [5, 2, 7, 2],
          [13, 2, 13, 2],
          [9, 5, 18, 2],
          [9, 11, 21, 2],
        ],
        0xb45309,
        CHANNEL_PRIMARY,
        false
      );
      // Grounded ventral sand-skimming keel plates ensuring solid y = 0 contact
      g.box(3, 0, 5, 7, 1, 9, 0xfde68a, CHANNEL_KERATIN);
      g.box(11, 0, 11, 15, 1, 15, 0xfde68a, CHANNEL_KERATIN);
      g.box(7, 0, 16, 11, 3, 20, 0xfde68a, CHANNEL_KERATIN);
      // Draconic sand-plowing jaw, whisker barbels & twin spiraled golden brow-horns
      g.box(7, 10, 21, 12, 14, 25, 0x92400e, CHANNEL_PRIMARY);
      g.mirroredBox(5, 10, 21, 6, 12, 24, 0xd97706, CHANNEL_KERATIN);
      g.mirroredSet(7, 13, 24, 0x38bdf8, CHANNEL_EMISSIVE);
      g.steppedChain(
        [
          [7, 14, 22, 0],
          [5, 16, 24, 0],
          [4, 17, 26, 0],
        ],
        0xfacc15,
        CHANNEL_EMISSIVE,
        true
      );
    },
  }),

  // 17. abyss_lantern_shark — 深海灯鲛
  Object.freeze({
    id: 'c6_mhe_abyss_lantern_shark',
    monsterSlug: 'abyss_lantern_shark',
    name: '深海灯鲛',
    nameEn: 'Abyssal Lantern Shark',
    lore: '游猎于幽暗海底裂谷与暗河深潭，额前荧球晃动诱敌入吻，击碎发光钓竿即可令其乱咬失准。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.13,
    gridDims: [22, 17, 28],
    declaredPrimitives: 122,
    declaredVertices: 5100,
    threatRank: 'A',
    habitatBiome: 'subterranean_abyss_trench',
    breakableParts: ['bioluminescent_esca_lure', 'serrated_dorsal_fin'],
    weaknessDamageType: 'thunder_piercing',
    primaryStratumIndex: 5,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'aquatic', 'abyss_lantern_shark', 'bioluminescent'],
    sculpt(g) {
      // Ventral keel & muscular reef-walking pectoral fins grounded at y = 0
      g.box(8, 0, 10, 13, 2, 21, 0xcbd5e1, CHANNEL_PRIMARY);
      g.mirroredBox(1, 0, 14, 7, 2, 18, 0x1e293b, CHANNEL_PRIMARY);
      // Fusiform deep-navy shark fuselage, tall dorsal fin & crescent caudal tail fin (-Z)
      g.box(7, 2, 8, 14, 9, 22, 0x0f172a, CHANNEL_PRIMARY);
      g.box(10, 9, 12, 11, 14, 16, 0x1e293b, CHANNEL_KERATIN);
      g.box(9, 3, 3, 12, 7, 8, 0x0f172a, CHANNEL_PRIMARY);
      g.box(10, 1, 0, 11, 12, 3, 0x1e293b, CHANNEL_KERATIN);
      // Cavernous fanged jaws (+Z) & overhanging bioluminescent lantern lure stalk
      g.box(7, 5, 22, 14, 8, 25, 0x0f172a, CHANNEL_PRIMARY);
      g.box(8, 2, 22, 13, 3, 25, 0x334155, CHANNEL_PRIMARY);
      g.mirroredBox(8, 4, 24, 8, 5, 24, 0xf8fafc, CHANNEL_KERATIN);
      g.mirroredSet(7, 7, 23, 0x22d3ee, CHANNEL_EMISSIVE);
      g.steppedChain(
        [
          [10, 9, 21, 0],
          [10, 13, 24, 0],
          [10, 11, 26, 0],
        ],
        0x334155,
        CHANNEL_KERATIN,
        false
      );
      g.box(9, 9, 26, 12, 11, 27, 0x4ade80, CHANNEL_EMISSIVE);
    },
  }),

  // 18. whitefur_snow_ape — 白毛雪猿
  Object.freeze({
    id: 'c6_mhe_whitefur_snow_ape',
    monsterSlug: 'whitefur_snow_ape',
    name: '白毛雪猿',
    nameEn: 'Whitefur Glacier Ape',
    lore: '群居于极寒冰川岩架，惯用结冰双拳砸碎地面掀翻猎人，火属性刀刃灼烧前臂可融去冰拳护甲。',
    category: 'creature',
    rigCategory: 'biped_brute',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [22, 20, 20],
    declaredPrimitives: 120,
    declaredVertices: 5100,
    threatRank: 'A',
    habitatBiome: 'glacier_ice_shelf',
    breakableParts: ['frost_armored_knuckles', 'icicle_shoulder_mane'],
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 5,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'primate', 'whitefur_snow_ape', 'ice_knuckle'],
    sculpt(g) {
      // Hind feet (z=6..9) + massive knuckle-walking frost-encrusted fore-fists (z=14..17) grounded at y=0
      g.mirroredBox(6, 0, 6, 8, 6, 8, 0xe2e8f0, CHANNEL_PRIMARY);
      g.mirroredBox(2, 0, 13, 5, 4, 17, 0x38bdf8, CHANNEL_KERATIN);
      g.mirroredBox(2, 4, 12, 5, 13, 15, 0xf8fafc, CHANNEL_PRIMARY);
      // Broad barrel chest, indigo bare pectorals & icicle shoulder mane
      g.box(5, 6, 7, 16, 15, 14, (ix, iy, iz) => {
        if (iz === 14 && ix >= 8 && ix <= 13 && iy <= 12) return 0x334155;
        return 0xf8fafc;
      }, CHANNEL_PRIMARY);
      g.mirroredBox(3, 13, 9, 6, 17, 14, 0xbae6fd, CHANNEL_KERATIN);
      // Sagittal-crested ape skull, indigo face mask, fangs & fierce crimson eyes
      g.box(8, 14, 12, 13, 19, 16, 0xf1f5f9, CHANNEL_PRIMARY);
      g.box(8, 14, 16, 13, 17, 17, 0x1e293b, CHANNEL_PRIMARY);
      g.mirroredSet(9, 14, 17, 0xfafaf9, CHANNEL_KERATIN);
      g.mirroredSet(9, 16, 17, 0xef4444, CHANNEL_EMISSIVE);
    },
  }),

  // 19. ironscale_pangolin — 铁甲穿山 (4 chars! English: Ironscale Pangolin Beast)
  Object.freeze({
    id: 'c6_mhe_ironscale_pangolin',
    monsterSlug: 'ironscale_pangolin',
    name: '铁甲穿山',
    nameEn: 'Ironscale Pangolin Beast',
    lore: '掘穴穿行于废矿铁脉，遇险蜷缩成铁球滚动碾压，听见清脆金属敲击声会好奇探头露出软鼻。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [18, 14, 26],
    declaredPrimitives: 118,
    declaredVertices: 5000,
    threatRank: 'B',
    habitatBiome: 'abandoned_iron_vein',
    breakableParts: ['overlapping_iron_scales', 'excavator_foreclaws'],
    weaknessDamageType: 'thunder_piercing',
    primaryStratumIndex: 3,
    dietCategory: 'lithovore',
    trophicTier: 3,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'pangolin', 'ironscale_pangolin', 'armored_roller'],
    sculpt(g) {
      // Sturdy hind legs & huge curved iron-digging foreclaws grounded at y = 0
      g.mirroredBox(4, 0, 7, 5, 4, 9, 0x3f3f46, CHANNEL_PRIMARY);
      g.mirroredBox(3, 0, 15, 5, 4, 17, 0x52525b, CHANNEL_PRIMARY);
      g.mirroredBox(3, 0, 18, 5, 2, 20, 0xd4d4d8, CHANNEL_KERATIN);
      // High-arched overlapping tiered dark-steel scale dome
      g.box(4, 3, 6, 13, 10, 18, (ix, iy, iz) => {
        if (iy === 3) return 0xa8a29e;
        return iz % 2 === 0 ? 0x27272a : 0x52525b;
      }, CHANNEL_KERATIN);
      g.dorsalSpines(6, 11, 10, 7, 17, 2, 2, 0x3f3f46, 0xe4e4e7, CHANNEL_KERATIN);
      // Tapered conical anteater snout (+Z) with soft pink nose tip & dragging armored tail (-Z)
      g.box(6, 3, 18, 11, 7, 22, 0x3f3f46, CHANNEL_KERATIN);
      g.box(7, 3, 22, 10, 5, 24, 0xa8a29e, CHANNEL_PRIMARY);
      g.box(8, 4, 24, 9, 4, 25, 0xfda4af, CHANNEL_EMISSIVE);
      g.mirroredSet(6, 6, 20, 0xfbbf24, CHANNEL_EMISSIVE);
      g.box(5, 1, 2, 12, 5, 6, 0x27272a, CHANNEL_KERATIN);
      g.box(6, 0, 0, 11, 3, 2, 0x52525b, CHANNEL_KERATIN);
    },
  }),

  // 20. gloomglow_medusa — 幽荧浮母
  Object.freeze({
    id: 'c6_mhe_gloomglow_medusa',
    monsterSlug: 'gloomglow_medusa',
    name: '幽荧浮母',
    nameEn: 'Gloomglow Drift Medusa',
    lore: '随地下潮湿气流漂浮于真菌洞窟，垂落触须带麻痹微光，远程射穿伞盖中央魔核可一击坠落。',
    category: 'creature',
    rigCategory: 'floating_cnidarian',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [20, 22, 20],
    declaredPrimitives: 138,
    declaredVertices: 5000,
    threatRank: 'B',
    habitatBiome: 'fungal_glowforest_dome',
    breakableParts: ['central_mana_nucleus', 'paralytic_oral_arms'],
    weaknessDamageType: 'piercing_fire',
    primaryStratumIndex: 4,
    dietCategory: 'mana_parasite',
    trophicTier: 3,
    circadianHabit: 'mana_tide_cycle',
    tags: ['monster', 'ecology', 'cnidarian', 'gloomglow_medusa', 'floating_core'],
    sculpt(g) {
      // Trailing spiral oral arms & stinging tentacle curtain grounded at y = 0
      g.box(8, 0, 8, 11, 12, 11, 0x4c1d95, CHANNEL_PRIMARY);
      for (const [tx, tz] of [[5, 5], [5, 14], [14, 5], [14, 14]]) {
        g.steppedChain(
          [
            [tx, 0, tz, 0],
            [tx, 6, tz, 0],
            [tx < 10 ? 7 : 12, 12, tz < 10 ? 7 : 12, 0],
          ],
          0xa855f7,
          CHANNEL_KERATIN,
          false
        );
      }
      // Multi-tiered stepped bell canopy + scalloped bioluminescent rim & internal mana core
      g.box(4, 12, 4, 15, 15, 15, 0x3b0764, CHANNEL_PRIMARY);
      g.box(3, 12, 3, 16, 13, 16, (ix, _iy, iz) => ((ix + iz) % 2 === 0 ? 0x38bdf8 : 0x6b21a8), CHANNEL_EMISSIVE);
      g.box(5, 15, 5, 14, 19, 14, 0x581c87, CHANNEL_PRIMARY);
      g.box(7, 19, 7, 12, 21, 12, 0x7e22ce, CHANNEL_PRIMARY);
      g.box(8, 14, 8, 11, 18, 11, 0xf0abfc, CHANNEL_EMISSIVE);
    },
  }),

  // 21. redhorn_aurochs — 赤角蛮牛
  Object.freeze({
    id: 'c6_mhe_redhorn_aurochs',
    monsterSlug: 'redhorn_aurochs',
    name: '赤角蛮牛',
    nameEn: 'Redhorn Wild Aurochs',
    lore: '游荡在荒原碎石坡的暴躁巨兽，血红宽角蓄力顶撞可碎盾牌，绕至后侧连续削砍跟腱能令其跪地。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [22, 18, 25],
    declaredPrimitives: 120,
    declaredVertices: 5100,
    threatRank: 'B',
    habitatBiome: 'steppe_shale_highlands',
    breakableParts: ['crimson_battle_horns', 'armored_shoulder_hump'],
    weaknessDamageType: 'slashing_ice',
    primaryStratumIndex: 0,
    dietCategory: 'herbivore',
    trophicTier: 3,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'bovine', 'redhorn_aurochs', 'heavy_charger'],
    sculpt(g) {
      sculptMuscularQuadrupedBase(g, {
        legX: 6,
        hindZ: 5,
        foreZ: 15,
        torsoY0: 6,
        torsoY1: 13,
        torsoZ0: 4,
        torsoZ1: 17,
        headY0: 8,
        headY1: 13,
        hoofHex: 0x18181b,
        jointHex: 0x292524,
        limbHex: 0x3f2e21,
        hideHex: 0x451a03,
        bellyHex: 0x292524,
        backHex: 0x271306,
        snoutHex: 0x78716c,
        eyeHex: 0xf97316,
      });
      // Towering muscular shoulder hump, throat dewlap & switch tail
      g.box(7, 13, 11, 14, 16, 17, 0x271306, CHANNEL_PRIMARY);
      g.box(9, 4, 16, 12, 8, 19, 0x292524, CHANNEL_PRIMARY);
      g.box(10, 6, 1, 11, 11, 4, 0x271306, CHANNEL_PRIMARY);
      // Wide forward-swept blood-crimson battle horns
      g.steppedChain(
        [
          [7, 12, 19, 1],
          [3, 13, 20, 1],
          [1, 15, 23, 0],
        ],
        0xdc2626,
        CHANNEL_KERATIN,
        true
      );
      g.mirroredSet(1, 16, 23, 0xfca5a5, CHANNEL_EMISSIVE);
    },
  }),

  // 22. greywing_stonebeast — 灰翼石兽
  Object.freeze({
    id: 'c6_mhe_greywing_stonebeast',
    monsterSlug: 'greywing_stonebeast',
    name: '灰翼石兽',
    nameEn: 'Greywing Gargoyle Stonebeast',
    lore: '常伪装成古堡残垣风化石像，灰岩翼膜拍击掀起砂尘，重锤猛砸钙化翼骨关节可使其无法腾空。',
    category: 'creature',
    rigCategory: 'winged_wyvern',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.11,
    gridDims: [24, 19, 24],
    declaredPrimitives: 126,
    declaredVertices: 5400,
    threatRank: 'A',
    habitatBiome: 'ruined_citadel_parapets',
    breakableParts: ['calcified_wing_spars', 'granite_brow_horns'],
    weaknessDamageType: 'bludgeoning_water',
    primaryStratumIndex: 3,
    dietCategory: 'lithovore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'gargoyle', 'greywing_stonebeast', 'stone_wing'],
    sculpt(g) {
      sculptMuscularQuadrupedBase(g, {
        legX: 6,
        hindZ: 5,
        foreZ: 14,
        torsoY0: 5,
        torsoY1: 11,
        torsoZ0: 4,
        torsoZ1: 16,
        headY0: 10,
        headY1: 14,
        hoofHex: 0x27272a,
        jointHex: 0x52525b,
        limbHex: 0x71717a,
        hideHex: 0x78716c,
        bellyHex: 0xa8a29e,
        backHex: 0x57534e,
        snoutHex: 0x52525b,
        eyeHex: 0x34d399,
      });
      // Thick calcified ash-bone wing-spars & weathered slate wing membranes rising from shoulders
      g.steppedChain(
        [
          [7, 11, 13, 0],
          [3, 16, 12, 1],
          [0, 14, 7, 0],
        ],
        0xd6d3d1,
        CHANNEL_KERATIN,
        true
      );
      g.mirroredBox(1, 8, 7, 5, 14, 12, 0x52525b, CHANNEL_PRIMARY);
      // Granite horns & spade gargoyle tail
      g.mirroredBox(8, 14, 17, 8, 17, 18, 0xd6d3d1, CHANNEL_KERATIN);
      g.box(10, 6, 0, 13, 8, 4, 0x57534e, CHANNEL_KERATIN);
    },
  }),

  // 23. sandstone_boa — 砂岩土蟒
  Object.freeze({
    id: 'c6_mhe_sandstone_boa',
    monsterSlug: 'sandstone_boa',
    name: '砂岩土蟒',
    nameEn: 'Sandstone Burrowing Boa',
    lore: '盘卷于干涸河床砂岩缝隙伺机绞杀，换皮期旧蜕留于洞口，冰霜冷却其腹部鳞片可大幅迟缓盘绕。',
    category: 'creature',
    rigCategory: 'serpentine',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [22, 16, 22],
    declaredPrimitives: 118,
    declaredVertices: 5000,
    threatRank: 'C',
    habitatBiome: 'dry_sandstone_arroyo',
    breakableParts: ['sandstone_hood_plates', 'rattle_tail_ridge'],
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'ecology', 'serpent', 'sandstone_boa', 'constrictor'],
    sculpt(g) {
      // Thick grounded outer constrictor base loop at y = 0..3 + inner rising strike S-neck
      g.box(3, 0, 3, 18, 3, 6, (ix, _iy, iz) => ((ix + iz) % 3 === 0 ? 0x78350f : 0xd6b482), CHANNEL_PRIMARY);
      g.box(3, 0, 15, 18, 3, 18, (ix, _iy, iz) => ((ix + iz) % 3 === 0 ? 0x78350f : 0xd6b482), CHANNEL_PRIMARY);
      g.box(3, 0, 6, 6, 3, 15, 0xc29b61, CHANNEL_PRIMARY);
      g.box(15, 0, 6, 18, 3, 15, 0xc29b61, CHANNEL_PRIMARY);
      // Elevated rattle-ridge tail tip inside rear loop & towering S-curved strike neck + pit-viper head
      g.box(13, 3, 4, 15, 7, 6, 0xa16207, CHANNEL_KERATIN);
      g.steppedChain(
        [
          [8, 3, 15, 1],
          [10, 8, 10, 2],
          [10, 13, 14, 1],
        ],
        0xc29b61,
        CHANNEL_PRIMARY,
        false
      );
      g.box(8, 12, 14, 13, 15, 19, 0x92400e, CHANNEL_KERATIN);
      g.mirroredSet(9, 11, 18, 0xfafaf9, CHANNEL_KERATIN);
      g.mirroredSet(8, 14, 17, 0xfacc15, CHANNEL_EMISSIVE);
    },
  }),

  // 24. jadescale_waterbeast — 翠鳞水兽
  Object.freeze({
    id: 'c6_mhe_jadescale_waterbeast',
    monsterSlug: 'jadescale_waterbeast',
    name: '翠鳞水兽',
    nameEn: 'Jadescale Marsh Waterbeast',
    lore: '栖居大泽芦苇泥滩，颈圈黄色海绵鬃毛饱吸河水防旱，火烤吸干颈鬃水分后其翻滚扑击便会枯竭。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.1,
    gridDims: [20, 14, 28],
    declaredPrimitives: 122,
    declaredVertices: 5100,
    threatRank: 'B',
    habitatBiome: 'reed_delta_mudflats',
    breakableParts: ['spongy_water_mane', 'jade_paddle_tail'],
    weaknessDamageType: 'fire_thunder',
    primaryStratumIndex: 2,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'leviathan', 'jadescale_waterbeast', 'amphibious'],
    sculpt(g) {
      sculptSplayedSaurianBase(g, {
        hindZ: 9,
        foreZ: 17,
        torsoZ0: 8,
        torsoZ1: 19,
        clawHex: 0xfef08a,
        limbHex: 0x0f766e,
        hideHex: 0x10b981,
        bellyHex: 0xd1fae5,
        backHex: 0x047857,
        eyeHex: 0x38bdf8,
      });
      // Voluminous golden water-storing sponge mane ruff around neck & shoulders
      g.box(3, 3, 17, 16, 10, 21, (ix, iy) => ((ix + iy) % 2 === 0 ? 0xfacc15 : 0xeab308), CHANNEL_KERATIN);
      // Emerald dorsal fin scutes & broad horizontal webbed paddle tail (-Z)
      g.dorsalSpines(9, 10, 8, 9, 16, 2, 2, 0x065f46, 0x34d399, CHANNEL_KERATIN);
      g.box(7, 2, 4, 12, 5, 8, 0x059669, CHANNEL_PRIMARY);
      g.box(5, 1, 0, 14, 3, 4, 0x34d399, CHANNEL_KERATIN);
    },
  }),
]);
