/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/apexPartSpecs.js
 * 16 Breakable Monster Trophy Parts (`c7_apex_part_<apexFamilySlug>`, `category: 'relic'`)
 * for Wave 7 Round C7 Agent 9 (`pack_c7_mh_apex_monsters_and_gear`).
 *
 * Strictly 1:1:1 linked with `apexMonsterSpecs.js` and `apexGearSpecs.js` via `apexFamilySlug`.
 */

import { CH_BASE, CH_HARD } from './apexVoxelMesher.js';

export const APEX_PART_SPECS = Object.freeze([
  // 1. 雪原冻土家族 (3)
  Object.freeze({
    id: 'c7_apex_part_icecrown_mammoth',
    apexFamilySlug: 'icecrown_mammoth',
    partSlot: 'jaw',
    breakDamageType: 'fire_bludgeoning',
    name: '猛犸冻长牙',
    nameEn: 'Mammoth Permafrost Tusk',
    lore: '断面缠绕万年冻霜纹理，握持沉甸似玄铁且寒气不散，整根箍铁后可直接充当重战锤槌身。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.055,
    gridDims: [12, 16, 18],
    declaredPrimitives: 52,
    declaredVertices: 2200,
    tags: ['monster_part', 'breakable_part', 'tundra_permafrost', 'icecrown_mammoth', 'jaw'],
    sculpt(g) {
      // Shaggy frost-crusted socket root grounded at y = 0..4 + sweeping ice-veined ivory tusk arc
      g.box(3, 0, 2, 8, 4, 7, 0x4a3222, CH_BASE);
      g.box(4, 1, 1, 7, 3, 2, 0x991b1b, CH_BASE);
      g.steppedChain(
        [
          [5, 3, 6, 1],
          [5, 7, 11, 1],
          [5, 13, 15, 1],
          [5, 15, 14, 0],
        ],
        0xf1f5f9,
        CH_HARD,
        false
      );
      g.box(4, 9, 12, 7, 12, 14, 0x38bdf8, CH_HARD);
      g.box(5, 13, 15, 6, 15, 16, 0xbae6fd, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_frostwing_icedrake',
    apexFamilySlug: 'frostwing_icedrake',
    partSlot: 'wing_membrane',
    breakDamageType: 'fire_slashing',
    name: '冰脊霜翼膜',
    nameEn: 'Icedrake Frost-Wing Membrane',
    lore: '坚韧灰蓝翼皮表层嵌满细碎锋利冰晶，折叠锻压入刀脊后既轻盈又能令斩击附带刺骨寒霜。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.05,
    gridDims: [16, 14, 12],
    declaredPrimitives: 50,
    declaredVertices: 2200,
    tags: ['monster_part', 'breakable_part', 'tundra_permafrost', 'frostwing_icedrake', 'wing_membrane'],
    sculpt(g) {
      // Wing-bone spar base at y = 0..3 + fanned translucent frost membrane & glacial ridges
      g.box(2, 0, 4, 13, 2, 7, 0x334155, CH_BASE);
      g.box(2, 2, 5, 4, 12, 6, 0x94a3b8, CH_HARD);
      g.box(4, 2, 5, 13, 10, 6, (ix, iy) => ((ix + iy) % 3 === 0 ? 0xe0f2fe : 0x38bdf8), CH_HARD);
      g.box(7, 10, 5, 11, 13, 6, 0x7dd3fc, CH_HARD);
      g.box(3, 12, 5, 4, 13, 7, 0x0f172a, CH_BASE);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_avalanche_sabertooth',
    apexFamilySlug: 'avalanche_sabertooth',
    partSlot: 'jaw',
    breakDamageType: 'fire_bludgeoning',
    name: '剑齿寒霜牙',
    nameEn: 'Sabertooth Hoarfrost Fang',
    lore: '修长弧形犬齿内部中空凝满白霜髓液，天然血槽锋锐异常，成对打磨即可化作破冰双刺刃。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.046,
    gridDims: [12, 16, 14],
    declaredPrimitives: 48,
    declaredVertices: 2100,
    tags: ['monster_part', 'breakable_part', 'tundra_permafrost', 'avalanche_sabertooth', 'jaw'],
    sculpt(g) {
      // Dark gum-bone root grounded at y = 0..3 + curved razor-edged frost canine tooth with cryo blood-fuller
      g.box(3, 0, 3, 8, 3, 8, 0x475569, CH_BASE);
      g.box(4, 3, 4, 7, 7, 7, 0xe2e8f0, CH_HARD);
      g.box(4, 7, 5, 7, 11, 8, 0xf8fafc, CH_HARD);
      g.box(5, 11, 7, 6, 14, 10, 0xbae6fd, CH_HARD);
      g.box(5, 14, 9, 6, 15, 11, 0x38bdf8, CH_HARD);
      g.box(5, 5, 7, 6, 10, 8, 0x0284c7, CH_BASE);
    },
  }),

  // 2. 大漠黄沙家族 (3)
  Object.freeze({
    id: 'c7_apex_part_sandstorm_hornwhale',
    apexFamilySlug: 'sandstorm_hornwhale',
    partSlot: 'horn',
    breakDamageType: 'ice_sonic_piercing',
    name: '沙鲸螺旋角',
    nameEn: 'Hornwhale Spiral Drill-Horn',
    lore: '粗壮角体自带深邃螺旋导沙槽，质地坚密耐高速摩擦，车削掏空后正是螺旋突击长枪主干。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.055,
    gridDims: [12, 18, 12],
    declaredPrimitives: 52,
    declaredVertices: 2200,
    tags: ['monster_part', 'breakable_part', 'great_sand_sea', 'sandstorm_hornwhale', 'horn'],
    sculpt(g) {
      // Sand-scoured whale rostrum bone base at y = 0..3 + tall fluted spiral golden-ochre drill horn
      g.box(2, 0, 2, 9, 3, 9, 0x78350f, CH_BASE);
      g.box(3, 3, 3, 8, 8, 8, 0xb45309, CH_HARD);
      g.box(4, 8, 4, 7, 13, 7, 0xd97706, CH_HARD);
      g.box(5, 13, 5, 6, 17, 6, 0xfacc15, CH_HARD);
      // Helical sand-flute ridges
      g.box(2, 5, 4, 9, 6, 7, 0xf59e0b, CH_HARD);
      g.box(4, 10, 3, 7, 11, 8, 0xfde68a, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_goldplate_scorpking',
    apexFamilySlug: 'goldplate_scorpking',
    partSlot: 'carapace',
    breakDamageType: 'thunder_bludgeoning',
    name: '巨蝎鎏金螯',
    nameEn: 'Scorpking Gilded Great-Chela',
    lore: '金黄几丁质螯壳厚达数寸且弧面平滑，刀剑难留划痕，剖开镶上握把便是一面坚不可摧重塔盾。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.054,
    gridDims: [14, 13, 18],
    declaredPrimitives: 52,
    declaredVertices: 2300,
    tags: ['monster_part', 'breakable_part', 'great_sand_sea', 'goldplate_scorpking', 'carapace'],
    sculpt(g) {
      // Joint socket & broad gilded lower pincer shield grounded at y = 0..5
      g.box(4, 0, 2, 9, 5, 6, 0x78350f, CH_BASE);
      g.box(3, 0, 6, 10, 6, 16, 0xd97706, CH_HARD);
      // Heavy arched golden dactyl upper claw + ivory crushing teeth
      g.box(4, 6, 6, 9, 11, 13, 0xf59e0b, CH_HARD);
      g.box(4, 8, 13, 9, 11, 16, 0xfacc15, CH_HARD);
      g.box(5, 6, 9, 8, 6, 14, 0xfef9c3, CH_BASE);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_redsand_frilldrake',
    apexFamilySlug: 'redsand_frilldrake',
    partSlot: 'wing_membrane',
    breakDamageType: 'ice_piercing',
    name: '扇龙隔热褶',
    nameEn: 'Frilldrake Thermal Hood-Fold',
    lore: '柔韧赤红扇皮布满中空散热气腔，烈日炙烤亦清凉透气，裁制大氅最宜沙海远行防暑挡风。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.05,
    gridDims: [16, 13, 12],
    declaredPrimitives: 48,
    declaredVertices: 2100,
    tags: ['monster_part', 'breakable_part', 'great_sand_sea', 'redsand_frilldrake', 'wing_membrane'],
    sculpt(g) {
      // Cartilage collar base at y = 0..2 + wide pleated crimson-orange frill fan ribs
      g.box(4, 0, 4, 11, 2, 7, 0x7c2d12, CH_BASE);
      g.box(1, 2, 5, 14, 10, 6, (ix, _iy) => (ix % 2 === 0 ? 0xdc2626 : 0xf97316), CH_HARD);
      g.box(3, 10, 5, 12, 12, 6, 0xfacc15, CH_HARD);
      g.mirroredBox(2, 2, 6, 3, 9, 7, 0xfed7aa, CH_BASE);
    },
  }),

  // 3. 深海怒潮家族 (3)
  Object.freeze({
    id: 'c7_apex_part_riptide_seawyrm',
    apexFamilySlug: 'riptide_seawyrm',
    partSlot: 'carapace',
    breakDamageType: 'thunder_slashing',
    name: '海蛇逆浪鳞',
    nameEn: 'Seawyrm Riptide Scaleplate',
    lore: '青蓝鳞片富有惊人回弹韧性且滴水不沾，顺纹理胶合压制成反曲弓臂可射出破浪强矢。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.048,
    gridDims: [14, 13, 12],
    declaredPrimitives: 48,
    declaredVertices: 2100,
    tags: ['monster_part', 'breakable_part', 'abyssal_storm_sea', 'riptide_seawyrm', 'carapace'],
    sculpt(g) {
      // Sea-hide root at y = 0..2 + overlapping keeled azure-cyan reverse-wave scale plates
      g.box(3, 0, 4, 10, 2, 8, 0x0c4a6e, CH_BASE);
      g.box(2, 2, 5, 11, 8, 7, 0x0284c7, CH_HARD);
      g.box(4, 8, 4, 9, 11, 6, 0x22d3ee, CH_HARD);
      g.box(6, 3, 7, 7, 12, 8, 0xa5f3fc, CH_HARD);
      g.mirroredBox(3, 4, 4, 4, 7, 5, 0xe0f2fe, CH_BASE);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_ironbeak_hammershark',
    apexFamilySlug: 'ironbeak_hammershark',
    partSlot: 'jaw',
    breakDamageType: 'thunder_bludgeoning',
    name: '锤鲛铁骨吻',
    nameEn: 'Hammershark Iron Cephalofoil',
    lore: '宽扁吻骨富含深海铁质矿砂，比重远超寻常兽骨，横装于长柄顶端便是天生碎甲重锤。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.052,
    gridDims: [18, 10, 12],
    declaredPrimitives: 48,
    declaredVertices: 2100,
    tags: ['monster_part', 'breakable_part', 'abyssal_storm_sea', 'ironbeak_hammershark', 'jaw'],
    sculpt(g) {
      // Severed shark skull neck at y = 0..4 + ribbed T-bar dark-iron hammer rostrum & serrated ore-edge
      g.box(6, 0, 3, 11, 4, 8, 0x1e293b, CH_BASE);
      g.box(7, 0, 2, 10, 3, 3, 0xcbd5e1, CH_BASE);
      g.box(1, 3, 3, 16, 7, 8, (ix, iy) => ((ix + iy) % 2 === 0 ? 0x52525b : 0x27272a), CH_HARD);
      g.dorsalSpines(3, 14, 7, 4, 7, 2, 2, 0x3f3f46, 0xe4e4e7, CH_HARD);
      g.mirroredBox(1, 4, 8, 5, 6, 9, 0xd4d4d8, CH_HARD);
      g.box(7, 5, 8, 10, 7, 9, 0xf8fafc, CH_HARD);
      g.mirroredBox(1, 5, 4, 1, 7, 6, 0x38bdf8, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_coralback_seaturtle',
    apexFamilySlug: 'coralback_seaturtle',
    partSlot: 'carapace',
    breakDamageType: 'bludgeoning_thunder',
    name: '海龟珊瑚背',
    nameEn: 'Seaturtle Living-Coral Carapace',
    lore: '青灰龟甲与活体赤青石珊瑚共生钙化为一体，既能卸开重击又能导散雷电，宜锻造护胸重铠。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.052,
    gridDims: [16, 14, 16],
    declaredPrimitives: 52,
    declaredVertices: 2200,
    tags: ['monster_part', 'breakable_part', 'abyssal_storm_sea', 'coralback_seaturtle', 'carapace'],
    sculpt(g) {
      // Thick teal-slate turtle shell plate grounded at y = 0..5 sprouting vibrant branching reef coral
      g.box(2, 0, 2, 13, 3, 13, 0x115e59, CH_BASE);
      g.box(4, 3, 4, 11, 6, 11, 0x134e4a, CH_BASE);
      g.mirroredBox(3, 6, 5, 5, 11, 7, 0xf43f5e, CH_HARD);
      g.mirroredBox(4, 6, 9, 6, 10, 11, 0xfb923c, CH_HARD);
      g.box(7, 6, 7, 8, 13, 8, 0x22d3ee, CH_HARD);
      g.box(6, 11, 6, 9, 12, 9, 0xa5f3fc, CH_HARD);
    },
  }),

  // 4. 火山熔岩家族 (4)
  Object.freeze({
    id: 'c7_apex_part_magmacrown_tyrant',
    apexFamilySlug: 'magmacrown_tyrant',
    partSlot: 'horn',
    breakDamageType: 'water_ice_bludgeoning',
    name: '暴蜥熔岩冠',
    nameEn: 'Tyrant Saurian Magmacrown',
    lore: '黑曜角冠裂隙内依旧流淌暗红余温，硬度堪比精炼黑钢，整冠掏空衬皮即可铸成威慑重战盔。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.052,
    gridDims: [16, 14, 14],
    declaredPrimitives: 52,
    declaredVertices: 2200,
    tags: ['monster_part', 'breakable_part', 'volcanic_magma_rift', 'magmacrown_tyrant', 'horn'],
    sculpt(g) {
      // Heavy crimson-basalt brow ridge grounded at y = 0..4 + 3 blazing molten-veined crown horns
      g.box(2, 0, 3, 13, 4, 10, 0x450a0a, CH_BASE);
      g.box(3, 4, 4, 12, 7, 9, 0x18181b, CH_HARD);
      g.mirroredBox(2, 6, 5, 4, 12, 7, 0xf97316, CH_HARD);
      g.box(7, 7, 5, 8, 13, 8, 0xfacc15, CH_HARD);
      g.box(5, 4, 9, 10, 6, 10, 0xef4444, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_ashplume_firebird',
    apexFamilySlug: 'ashplume_firebird',
    partSlot: 'wing_membrane',
    breakDamageType: 'water_piercing',
    name: '火鸟余烬羽',
    nameEn: 'Firebird Glowing Ember-Plume',
    lore: '暗灰羽片末端常年跃动温润火星而不灼伤布帛，层叠编织成披风可抵御火山毒烟与严寒。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.046,
    gridDims: [12, 16, 12],
    declaredPrimitives: 48,
    declaredVertices: 2050,
    tags: ['monster_part', 'breakable_part', 'volcanic_magma_rift', 'ashplume_firebird', 'wing_membrane'],
    sculpt(g) {
      // Charred quill bundle grounded at y = 0..3 + fanned ash-slate vanes & glowing ember-orange tips
      g.box(4, 0, 4, 7, 3, 7, 0x27272a, CH_BASE);
      g.box(3, 3, 5, 8, 10, 6, 0x52525b, CH_BASE);
      g.box(2, 8, 5, 9, 13, 7, 0xea580c, CH_HARD);
      g.box(4, 12, 5, 7, 15, 7, 0xfacc15, CH_HARD);
      g.set(5, 15, 6, 0xfef9c3, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_blacksteel_taildrake',
    apexFamilySlug: 'blacksteel_taildrake',
    partSlot: 'tail',
    breakDamageType: 'ice_slashing',
    name: '锤龙黑钢尾',
    nameEn: 'Taildrake Blacksteel Tail-Mace',
    lore: '尾节外壳融结了高纯度磁铁矿渣，沉重刚猛自带粗粝刃棱，炉火略加锻打即可成断尾巨剑。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.055,
    gridDims: [14, 11, 18],
    declaredPrimitives: 50,
    declaredVertices: 2200,
    tags: ['monster_part', 'breakable_part', 'volcanic_magma_rift', 'blacksteel_taildrake', 'tail'],
    sculpt(g) {
      // Severed tail muscle & bone core (+Z) + massive bladed black-steel anvil block (-Z) at y = 0
      g.box(5, 0, 12, 8, 5, 16, 0x3f3f46, CH_BASE);
      g.box(6, 2, 16, 7, 3, 17, 0xf5f5f4, CH_HARD);
      g.box(3, 0, 2, 10, 8, 12, 0x18181b, CH_HARD);
      g.mirroredBox(1, 3, 3, 2, 5, 10, 0xd4d4d8, CH_HARD);
      g.box(5, 8, 4, 8, 10, 10, 0xf97316, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_brimstone_twinsalamander',
    apexFamilySlug: 'brimstone_twinsalamander',
    partSlot: 'venom_sac',
    breakDamageType: 'ice_piercing',
    name: '双鲵硫毒囊',
    nameEn: 'Twinsalamander Brimstone Venom-Sac',
    lore: '黄紫双腔皮囊分别储有硫火油与腐蚀毒浆，嵌于长戟分叉刃根可在挥砍时激起灼毒火花。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.048,
    gridDims: [16, 11, 14],
    declaredPrimitives: 48,
    declaredVertices: 2100,
    tags: ['monster_part', 'breakable_part', 'volcanic_magma_rift', 'brimstone_twinsalamander', 'venom_sac'],
    sculpt(g) {
      // Dark amphibian gular tissue bed at y = 0..2 + left sulfur-gold sac & right violet toxin sac
      g.box(2, 0, 3, 13, 2, 10, 0x3b0764, CH_BASE);
      g.box(2, 2, 4, 7, 9, 9, 0xfacc15, CH_HARD);
      g.box(8, 2, 4, 13, 9, 9, 0xa855f7, CH_HARD);
      g.box(6, 4, 5, 9, 7, 10, 0xf97316, CH_BASE);
      g.set(4, 9, 6, 0xfef9c3, CH_HARD);
      g.set(11, 9, 6, 0xf0abfc, CH_HARD);
    },
  }),

  // 5. 幽暗地底家族 (3)
  Object.freeze({
    id: 'c7_apex_part_crystalcluster_blinddrake',
    apexFamilySlug: 'crystalcluster_blinddrake',
    partSlot: 'horn',
    breakDamageType: 'bludgeoning_sonic',
    name: '盲龙共鸣晶',
    nameEn: 'Blinddrake Resonance Crystal-Cluster',
    lore: '通透紫青晶簇受声波叩击会持续嗡鸣导魔，切片缀入麂皮长袍肩领可大幅稳固吟唱法阵。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.048,
    gridDims: [14, 16, 14],
    declaredPrimitives: 50,
    declaredVertices: 2150,
    tags: ['monster_part', 'breakable_part', 'subterranean_gloom_cavern', 'crystalcluster_blinddrake', 'horn'],
    sculpt(g) {
      // Pale blinddrake ridge-hide base at y = 0..2 + 3 diverging violet/cyan acoustic quartz prisms
      g.box(3, 0, 3, 10, 3, 10, 0xcbd5e1, CH_BASE);
      g.box(5, 3, 5, 8, 15, 8, 0xa855f7, CH_HARD);
      g.box(2, 3, 5, 4, 11, 7, 0x38bdf8, CH_HARD);
      g.box(9, 3, 6, 11, 12, 8, 0xe879f9, CH_HARD);
      g.box(6, 13, 6, 7, 15, 9, 0xe0f2fe, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_gloomfungus_scythebug',
    apexFamilySlug: 'gloomfungus_scythebug',
    partSlot: 'carapace',
    breakDamageType: 'fire_slashing',
    name: '镰虫锯齿甲',
    nameEn: 'Scythebug Serrated Thorax-Plate',
    lore: '靛紫甲片极轻且边缘排布细密倒刺，内衬干爽菌绒吸震无声，最适合拼合游侠轻捷护腿。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.048,
    gridDims: [14, 12, 16],
    declaredPrimitives: 48,
    declaredVertices: 2100,
    tags: ['monster_part', 'breakable_part', 'subterranean_gloom_cavern', 'gloomfungus_scythebug', 'carapace'],
    sculpt(g) {
      // Soft mycelium cushion underside at y = 0..2 + curved indigo chitin plate & serrated cyan-violet barbs
      g.box(3, 0, 2, 10, 2, 13, 0xe2e8f0, CH_BASE);
      g.box(2, 2, 2, 11, 7, 13, 0x312e81, CH_HARD);
      g.dorsalSpines(3, 10, 7, 3, 12, 3, 3, 0x4f46e5, 0x22d3ee, CH_HARD);
      g.box(5, 6, 6, 8, 9, 9, 0xc084fc, CH_BASE);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_darkmagnet_armorrhino',
    apexFamilySlug: 'darkmagnet_armorrhino',
    partSlot: 'horn',
    breakDamageType: 'thunder_bludgeoning',
    name: '磁犀重铁角',
    nameEn: 'Magnet-Rhino Lodestone Great-Horn',
    lore: '乌黑重角蕴含天然强磁引力，成对架设于弩身前端可借磁轨推力将铁矢加速如雷霆重炮。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.052,
    gridDims: [12, 17, 14],
    declaredPrimitives: 48,
    declaredVertices: 2150,
    tags: ['monster_part', 'breakable_part', 'subterranean_gloom_cavern', 'darkmagnet_armorrhino', 'horn'],
    sculpt(g) {
      // Magnetite nasal bone block at y = 0..3 + massive faceted lodestone horn with glowing blue flux seams
      g.box(3, 0, 3, 8, 3, 9, 0x27272a, CH_BASE);
      g.box(4, 3, 4, 7, 10, 9, 0x18181b, CH_HARD);
      g.box(4, 10, 6, 7, 15, 10, 0x52525b, CH_HARD);
      g.box(5, 5, 9, 6, 16, 11, 0x38bdf8, CH_HARD);
      g.mirroredBox(3, 6, 6, 3, 9, 7, 0x818cf8, CH_BASE);
    },
  }),
]);
