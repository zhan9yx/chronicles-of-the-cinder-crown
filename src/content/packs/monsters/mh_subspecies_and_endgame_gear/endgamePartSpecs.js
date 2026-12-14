/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgamePartSpecs.js
 * 16 Rare Part Drops (`c8_end_part_<endgameSpeciesSlug>`, `category: 'relic'`)
 * for Wave 8 Round C8 Agent 8 (`pack_c8_mh_subspecies_and_endgame_gear`).
 *
 * Strictly 1:1:1 cross-linked with `endgameMonsterSpecs.js` and `endgameGearSpecs.js`.
 */

import { CH_BASE, CH_HARD } from './endgameVoxelMesher.js';

export const ENDGAME_PART_SPECS = Object.freeze([
  // 1. storm_azurewyvern — 苍翼蓄电膜
  Object.freeze({
    id: 'c8_end_part_storm_azurewyvern',
    endgameSpeciesSlug: 'storm_azurewyvern',
    partSlot: 'wing_membrane',
    breakCondition: 'sever_charged_wing_with_ice_blade',
    name: '苍翼蓄电膜',
    nameEn: 'Stormwing Capacitor Membrane',
    lore: '深蓝半透翼皮内交织银亮雷脉，离体后仍吸附静电火花，夹锻入宽阔大剑剑腹可令蓄力斩迸发落雷。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.05,
    gridDims: [16, 14, 12],
    declaredPrimitives: 52,
    declaredVertices: 2200,
    tags: ['monster_part', 'rare_drop', 'endgame', 'storm_azurewyvern', 'wing_membrane'],
    sculpt(g) {
      g.box(2, 0, 4, 13, 2, 7, 0x172554, CH_BASE);
      g.box(2, 2, 5, 4, 12, 6, 0xfacc15, CH_HARD);
      g.box(4, 2, 5, 13, 10, 6, (ix, iy) => ((ix + iy) % 2 === 0 ? 0x38bdf8 : 0x1d4ed8), CH_HARD);
      g.dorsalSpines(5, 12, 10, 5, 6, 2, 3, 0x7dd3fc, 0xfef08a, CH_HARD);
      g.box(6, 5, 6, 11, 6, 7, 0xfef08a, CH_HARD);
    },
  }),

  // 2. rediron_moltencrab — 赤铁巨蟹螯
  Object.freeze({
    id: 'c8_end_part_rediron_moltencrab',
    endgameSpeciesSlug: 'rediron_moltencrab',
    partSlot: 'carapace',
    breakCondition: 'shatter_cooled_chela_hinge_with_blunt_ice',
    name: '赤铁巨蟹螯',
    nameEn: 'Rediron Molten Great-Chela',
    lore: '暗红螯甲凝结致密赤铁矿层，敲击声沉厚如巨钟且火烧不熔，整具剖开铆合便是无惧龙息的重壁盾。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.054,
    gridDims: [14, 13, 18],
    declaredPrimitives: 52,
    declaredVertices: 2300,
    tags: ['monster_part', 'rare_drop', 'endgame', 'rediron_moltencrab', 'carapace'],
    sculpt(g) {
      g.box(4, 0, 2, 9, 5, 6, 0x27272a, CH_BASE);
      g.box(3, 0, 6, 10, 6, 16, 0x7f1d1d, CH_HARD);
      g.box(4, 6, 6, 9, 11, 14, 0xb91c1c, CH_HARD);
      g.box(5, 8, 13, 8, 12, 16, 0xf97316, CH_HARD);
      g.box(5, 6, 9, 8, 6, 14, 0xfef08a, CH_BASE);
    },
  }),

  // 3. frostbone_archmammoth — 霜骸弯巨牙
  Object.freeze({
    id: 'c8_end_part_frostbone_archmammoth',
    endgameSpeciesSlug: 'frostbone_archmammoth',
    partSlot: 'jaw',
    breakCondition: 'smash_icewall_lodged_tusk_with_fire_hammer',
    name: '霜骸弯巨牙',
    nameEn: 'Frostbone Curved Arch-Tusk',
    lore: '古猛犸钙化冻骨长牙泛着幽蓝冷光，内部髓腔凝成实心冰玉，箍上玄铁砧座即可锻成崩裂冻土的碎地锤。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.055,
    gridDims: [12, 16, 18],
    declaredPrimitives: 54,
    declaredVertices: 2250,
    tags: ['monster_part', 'rare_drop', 'endgame', 'frostbone_archmammoth', 'jaw'],
    sculpt(g) {
      g.box(3, 0, 2, 8, 4, 7, 0x334155, CH_BASE);
      g.steppedChain(
        [
          [5, 3, 6, 1],
          [5, 7, 12, 1],
          [5, 13, 15, 1],
          [5, 15, 13, 0],
        ],
        0xf8fafc,
        CH_HARD,
        false
      );
      g.box(4, 8, 12, 7, 12, 14, 0x38bdf8, CH_HARD);
      g.mirroredBox(3, 2, 4, 3, 4, 6, 0xcbd5e1, CH_HARD);
    },
  }),

  // 4. venomfog_plumeserpent — 飞蛇剧毒囊
  Object.freeze({
    id: 'c8_end_part_venomfog_plumeserpent',
    endgameSpeciesSlug: 'venomfog_plumeserpent',
    partSlot: 'venom_sac',
    breakCondition: 'pierce_inflated_throat_sac_during_inhale',
    name: '飞蛇剧毒囊',
    nameEn: 'Plumeserpent Miasma Venom-Sac',
    lore: '翠紫双色毒腺表皮覆满细密绒鳞，挤压即渗出雾化麻痹毒液，连通双曲刃血槽可令每次旋斩散播毒雾。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.048,
    gridDims: [14, 12, 14],
    declaredPrimitives: 50,
    declaredVertices: 2150,
    tags: ['monster_part', 'rare_drop', 'endgame', 'venomfog_plumeserpent', 'venom_sac'],
    sculpt(g) {
      g.box(3, 0, 3, 10, 2, 10, 0x064e3b, CH_BASE);
      g.box(2, 2, 4, 6, 9, 9, 0x10b981, CH_HARD);
      g.box(7, 2, 4, 11, 10, 9, 0xa855f7, CH_HARD);
      g.box(5, 5, 5, 8, 8, 11, 0xd946ef, CH_HARD);
      g.mirroredBox(2, 3, 3, 3, 6, 4, 0x34d399, CH_BASE);
    },
  }),

  // 5. prismhorn_monocular — 独目折光角
  Object.freeze({
    id: 'c8_end_part_prismhorn_monocular',
    endgameSpeciesSlug: 'prismhorn_monocular',
    partSlot: 'horn',
    breakCondition: 'blunt_strike_overheated_forehead_prism',
    name: '独目折光角',
    nameEn: 'Monocular Refraction Prism-Horn',
    lore: '六棱晶角通体澄澈如紫青琉璃，迎光即在尖端汇聚灼热焦斑，镶于导魔长杖顶端能成倍放大奥术射线。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.048,
    gridDims: [14, 17, 14],
    declaredPrimitives: 52,
    declaredVertices: 2200,
    tags: ['monster_part', 'rare_drop', 'endgame', 'prismhorn_monocular', 'horn'],
    sculpt(g) {
      g.box(3, 0, 3, 10, 3, 10, 0x1e1b4b, CH_BASE);
      g.box(5, 3, 5, 8, 12, 8, 0x22d3ee, CH_HARD);
      g.box(5, 12, 5, 8, 16, 8, 0xa5f3fc, CH_HARD);
      g.mirroredBox(3, 4, 5, 4, 10, 8, 0xa855f7, CH_HARD);
      g.box(6, 6, 8, 7, 9, 9, 0xfacc15, CH_BASE);
    },
  }),

  // 6. embermane_flamelion — 炎狮燃火鬃
  Object.freeze({
    id: 'c8_end_part_embermane_flamelion',
    endgameSpeciesSlug: 'embermane_flamelion',
    partSlot: 'mane_pelage',
    breakCondition: 'douse_mane_flames_then_slash_neck_ruff',
    name: '炎狮燃火鬃',
    nameEn: 'Flamelion Burning Mane-Pelage',
    lore: '赤金刚毛根根滚烫挺括且刀剑难断，抖动时洒落余烬微光，编作重胸铠肩领可彻底隔绝烈焰与寒霜。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.048,
    gridDims: [14, 15, 14],
    declaredPrimitives: 50,
    declaredVertices: 2150,
    tags: ['monster_part', 'rare_drop', 'endgame', 'embermane_flamelion', 'mane_pelage'],
    sculpt(g) {
      g.box(4, 0, 4, 9, 3, 9, 0x450a0a, CH_BASE);
      g.box(3, 3, 3, 10, 9, 10, 0xea580c, CH_HARD);
      g.mirroredBox(1, 5, 5, 2, 12, 8, 0xf97316, CH_HARD);
      g.box(5, 9, 5, 8, 14, 8, 0xfacc15, CH_HARD);
      g.set(6, 14, 6, 0xfef08a, CH_HARD);
    },
  }),

  // 7. silvercrest_galehawk — 银冠破风翎
  Object.freeze({
    id: 'c8_end_part_silvercrest_galehawk',
    endgameSpeciesSlug: 'silvercrest_galehawk',
    partSlot: 'tail_plume',
    breakCondition: 'flash_ground_and_slice_crown_pinions',
    name: '银冠破风翎',
    nameEn: 'Silvercrest Wind-Cleaver Pinion',
    lore: '银白主翎边缘薄锐如剃刀且坚韧不折，顺风挥掠毫无风阻，用作复合弓上下弓翼可令箭矢破空无声。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.046,
    gridDims: [12, 17, 12],
    declaredPrimitives: 48,
    declaredVertices: 2050,
    tags: ['monster_part', 'rare_drop', 'endgame', 'silvercrest_galehawk', 'tail_plume'],
    sculpt(g) {
      g.box(4, 0, 4, 7, 3, 7, 0x334155, CH_BASE);
      g.box(5, 3, 5, 6, 15, 6, 0xf8fafc, CH_HARD);
      g.box(3, 5, 5, 8, 13, 7, 0xcbd5e1, CH_BASE);
      g.box(4, 11, 5, 7, 16, 8, 0x38bdf8, CH_HARD);
      g.set(2, 7, 6, 0xe2e8f0, CH_HARD);
    },
  }),

  // 8. abyssjaw_lanternwhale — 渊鲸诱光须
  Object.freeze({
    id: 'c8_end_part_abyssjaw_lanternwhale',
    endgameSpeciesSlug: 'abyssjaw_lanternwhale',
    partSlot: 'lure_whisker',
    breakCondition: 'paralyze_lower_jaw_and_sever_chin_barbels',
    name: '渊鲸诱光须',
    nameEn: 'Abyssjaw Bioluminescent Whisker',
    lore: '修长柔韧的深海触须在暗处流转幽蓝冷芒，水浸火烘皆不褪色，抽丝织成披风可在深渊潜行时惑敌视线。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.048,
    gridDims: [14, 16, 12],
    declaredPrimitives: 66,
    declaredVertices: 2150,
    tags: ['monster_part', 'rare_drop', 'endgame', 'abyssjaw_lanternwhale', 'lure_whisker'],
    sculpt(g) {
      g.box(3, 0, 3, 10, 3, 8, 0x0f172a, CH_BASE);
      g.steppedChain(
        [
          [4, 3, 5, 0],
          [3, 9, 6, 0],
          [5, 14, 7, 0],
        ],
        0x22d3ee,
        CH_HARD,
        true
      );
      g.box(6, 3, 5, 7, 13, 6, 0x38bdf8, CH_HARD);
      g.mirroredBox(4, 13, 6, 5, 15, 8, 0xa5f3fc, CH_HARD);
      g.box(5, 1, 8, 8, 2, 9, 0x312e81, CH_BASE);
    },
  }),

  // 9. jadeplate_pangolord — 翠甲叠鳞片
  Object.freeze({
    id: 'c8_end_part_jadeplate_pangolord',
    endgameSpeciesSlug: 'jadeplate_pangolord',
    partSlot: 'carapace',
    breakCondition: 'heavy_strike_rebounded_dorsal_plates',
    name: '翠甲叠鳞片',
    nameEn: 'Jadeplate Overlapping Emerald-Scale',
    lore: '半透明翡翠硬鳞层层咬合自成卸力斜面，硬度胜过精锻重钢，螺旋叠铆于长枪前端可轻易刺穿重甲。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.048,
    gridDims: [14, 13, 14],
    declaredPrimitives: 50,
    declaredVertices: 2100,
    tags: ['monster_part', 'rare_drop', 'endgame', 'jadeplate_pangolord', 'carapace'],
    sculpt(g) {
      g.box(3, 0, 3, 10, 2, 9, 0x064e3b, CH_BASE);
      g.box(2, 2, 5, 6, 8, 7, 0x047857, CH_HARD);
      g.box(7, 2, 5, 11, 8, 7, 0x047857, CH_HARD);
      g.box(4, 3, 6, 9, 10, 8, 0x10b981, CH_HARD);
      g.box(5, 10, 7, 8, 12, 8, 0x6ee7b7, CH_HARD);
      g.box(5, 2, 8, 8, 5, 9, 0xd1fae5, CH_BASE);
    },
  }),

  // 10. thunderhoof_violetstag — 紫鹿引雷角
  Object.freeze({
    id: 'c8_end_part_thunderhoof_violetstag',
    endgameSpeciesSlug: 'thunderhoof_violetstag',
    partSlot: 'horn',
    breakCondition: 'freeze_forehooves_then_shatter_antler_crown',
    name: '紫鹿引雷角',
    nameEn: 'Violetstag Lightning-Rod Antler',
    lore: '紫晶分叉鹿角内部贯通天然金丝雷髓，挥动时自带清越雷鸣，锻打成修长太刀刃身可引落九霄电弧。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.05,
    gridDims: [14, 17, 14],
    declaredPrimitives: 66,
    declaredVertices: 2150,
    tags: ['monster_part', 'rare_drop', 'endgame', 'thunderhoof_violetstag', 'horn'],
    sculpt(g) {
      g.box(4, 0, 4, 9, 3, 9, 0x3b0764, CH_BASE);
      g.steppedChain(
        [
          [6, 3, 6, 1],
          [5, 10, 7, 1],
          [3, 15, 9, 0],
        ],
        0xa855f7,
        CH_HARD,
        false
      );
      g.steppedChain(
        [
          [6, 7, 7, 0],
          [10, 12, 5, 0],
          [11, 16, 5, 0],
        ],
        0xfacc15,
        CH_HARD,
        false
      );
      g.box(4, 12, 8, 5, 14, 10, 0xfef08a, CH_HARD);
    },
  }),

  // 11. obsidian_magmaape — 熔拳黑曜甲
  Object.freeze({
    id: 'c8_end_part_obsidian_magmaape',
    endgameSpeciesSlug: 'obsidian_magmaape',
    partSlot: 'carapace',
    breakCondition: 'flash_freeze_molten_forearm_then_blunt_shatter',
    name: '熔拳黑曜甲',
    nameEn: 'Magma-Ape Obsidian Knuckle-Plate',
    lore: '拳壳表层黑曜玻璃与暗红熔岩脉交融一体，抗冲击力惊人，裁切拼合为重战衣胸背甲片可硬抗重锤。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.052,
    gridDims: [16, 11, 14],
    declaredPrimitives: 50,
    declaredVertices: 2200,
    tags: ['monster_part', 'rare_drop', 'endgame', 'obsidian_magmaape', 'carapace'],
    sculpt(g) {
      g.box(2, 0, 3, 13, 3, 10, 0x27272a, CH_BASE);
      g.box(2, 3, 4, 13, 8, 9, 0x09090b, CH_HARD);
      for (const kx of [3, 6, 9, 12]) {
        g.box(kx, 7, 8, kx, 10, 11, 0x18181b, CH_HARD);
      }
      g.box(4, 5, 9, 11, 7, 10, 0xf97316, CH_HARD);
      g.box(6, 8, 5, 9, 9, 8, 0xfacc15, CH_BASE);
    },
  }),

  // 12. quicksand_goldmantis — 金镰锯齿刃
  Object.freeze({
    id: 'c8_end_part_quicksand_goldmantis',
    endgameSpeciesSlug: 'quicksand_goldmantis',
    partSlot: 'jaw',
    breakCondition: 'sonic_unearth_and_sever_fore_scythe',
    name: '金镰锯齿刃',
    nameEn: 'Goldmantis Serrated Scythe-Blade',
    lore: '灿金几丁质前镰排布百余枚倒钩骨齿，无需淬火便吹毛断发，成对装柄即是撕裂甲缝的金镰双战刃。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.048,
    gridDims: [10, 15, 18],
    declaredPrimitives: 50,
    declaredVertices: 2100,
    tags: ['monster_part', 'rare_drop', 'endgame', 'quicksand_goldmantis', 'jaw'],
    sculpt(g) {
      g.box(3, 0, 2, 6, 3, 7, 0x78350f, CH_BASE);
      g.box(4, 3, 5, 5, 8, 9, 0xd97706, CH_BASE);
      g.box(4, 7, 8, 5, 12, 13, 0xf59e0b, CH_HARD);
      g.box(4, 10, 12, 5, 14, 16, 0xfacc15, CH_HARD);
      g.box(4, 6, 9, 5, 7, 10, 0xfef9c3, CH_HARD);
      g.box(4, 9, 13, 5, 10, 15, 0xfef9c3, CH_HARD);
    },
  }),

  // 13. rimefeather_nightstrigid — 夜枭无声羽
  Object.freeze({
    id: 'c8_end_part_rimefeather_nightstrigid',
    endgameSpeciesSlug: 'rimefeather_nightstrigid',
    partSlot: 'wing_membrane',
    breakCondition: 'melt_wing_frost_crust_then_slash_coverts',
    name: '夜枭无声羽',
    nameEn: 'Night-Strigid Silent Rime-Plume',
    lore: '灰白霜羽边缘生满吸音细绒，掠过耳畔亦听不见半点风声，缝制潜行大氅可令猎人在雪夜隐没行迹。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.046,
    gridDims: [14, 16, 12],
    declaredPrimitives: 48,
    declaredVertices: 2050,
    tags: ['monster_part', 'rare_drop', 'endgame', 'rimefeather_nightstrigid', 'wing_membrane'],
    sculpt(g) {
      g.box(4, 0, 4, 9, 3, 7, 0x1e293b, CH_BASE);
      g.box(3, 3, 5, 10, 11, 6, 0xcbd5e1, CH_BASE);
      g.box(2, 7, 5, 11, 14, 7, 0xf1f5f9, CH_HARD);
      g.mirroredBox(2, 10, 6, 3, 15, 7, 0x7dd3fc, CH_HARD);
      g.box(6, 12, 5, 7, 15, 7, 0xe0f2fe, CH_HARD);
    },
  }),

  // 14. starfall_prismdrake — 星陨龙晶核
  Object.freeze({
    id: 'c8_end_part_starfall_prismdrake',
    endgameSpeciesSlug: 'starfall_prismdrake',
    partSlot: 'core_crystal',
    breakCondition: 'crack_exposed_chest_furnace_after_beam_exhaust',
    name: '星陨龙晶核',
    nameEn: 'Starfall Prismdrake Mana-Core',
    lore: '胸腔剥出的多面星蓝晶核日夜搏动天外魔素，坚不可摧且清心醒神，嵌于重战盔额心可偏转元素吐息。',
    category: 'relic',
    requiredGuildPlateRank: 'SSS',
    voxelSizeMeters: 0.048,
    gridDims: [14, 15, 14],
    declaredPrimitives: 52,
    declaredVertices: 2200,
    tags: ['monster_part', 'rare_drop', 'endgame', 'starfall_prismdrake', 'core_crystal'],
    sculpt(g) {
      g.box(3, 0, 3, 10, 3, 10, 0x1e1b4b, CH_BASE);
      g.mirroredBox(2, 2, 5, 3, 7, 8, 0x312e81, CH_BASE);
      g.box(4, 3, 4, 9, 12, 9, 0x38bdf8, CH_HARD);
      g.box(3, 6, 5, 10, 10, 8, 0xa855f7, CH_HARD);
      g.box(5, 12, 5, 8, 14, 8, 0xf0abfc, CH_HARD);
    },
  }),

  // 15. blackmire_polyboa — 黑沼再生皮
  Object.freeze({
    id: 'c8_end_part_blackmire_polyboa',
    endgameSpeciesSlug: 'blackmire_polyboa',
    partSlot: 'carapace',
    breakCondition: 'cauterize_severed_neck_stump_with_fire_oil',
    name: '黑沼再生皮',
    nameEn: 'Blackmire Regenerating Hide',
    lore: '乌黑蛇皮富有惊人弹性与自愈胶质，拉扯千次亦不留裂纹，绞合包裹重弩炮弓臂可承受极高弦压张力。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.05,
    gridDims: [16, 11, 14],
    declaredPrimitives: 50,
    declaredVertices: 2150,
    tags: ['monster_part', 'rare_drop', 'endgame', 'blackmire_polyboa', 'carapace'],
    sculpt(g) {
      // Rolled layered black-emerald regenerating serpent hide scroll resting on wooden stretcher at y = 0
      g.box(2, 0, 3, 13, 2, 10, 0x3f2e21, CH_BASE);
      g.box(3, 2, 4, 12, 8, 9, (ix, iy) => ((ix + iy) % 2 === 0 ? 0x18181b : 0x14532d), CH_HARD);
      g.mirroredBox(2, 4, 5, 3, 9, 8, 0x22c55e, CH_HARD);
      g.box(6, 8, 5, 9, 10, 8, 0xa855f7, CH_HARD);
    },
  }),

  // 16. galewing_dunefish — 沙鳐浮空鳍
  Object.freeze({
    id: 'c8_end_part_galewing_dunefish',
    endgameSpeciesSlug: 'galewing_dunefish',
    partSlot: 'fin_vane',
    breakCondition: 'net_ground_and_slice_outer_pectoral_fin',
    name: '沙鳐浮空鳍',
    nameEn: 'Dunefish Levitation Fin-Vane',
    lore: '薄韧琥珀鳍翼内含微缩气囊阵列，注入风劲即产生轻盈浮力，贴合护腿胫侧可令穿戴者踏沙健步如飞。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.05,
    gridDims: [16, 13, 12],
    declaredPrimitives: 50,
    declaredVertices: 2100,
    tags: ['monster_part', 'rare_drop', 'endgame', 'galewing_dunefish', 'fin_vane'],
    sculpt(g) {
      g.box(2, 0, 4, 11, 2, 7, 0x78350f, CH_BASE);
      g.box(3, 2, 5, 13, 9, 6, 0xf59e0b, CH_HARD);
      g.box(7, 8, 5, 14, 12, 6, 0x2dd4bf, CH_HARD);
      g.dorsalSpines(4, 10, 4, 6, 6, 2, 3, 0xfacc15, 0x5eead4, CH_HARD);
    },
  }),
]);
