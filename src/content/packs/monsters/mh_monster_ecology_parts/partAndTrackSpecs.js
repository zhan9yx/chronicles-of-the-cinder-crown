/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/partAndTrackSpecs.js
 * 24 Paired Field Tracks (`field_track`, `category: 'prop'`) & Breakable/Carvable
 * Trophy Parts (`carvable_trophy`, `category: 'relic'`) for Round C6 Agent 4
 * (`pack_c6_mh_monster_ecology_parts`).
 *
 * Paired 1-to-1 with the 24 monsters in `monsterSpecs.js` via `partMeta.monsterSlug`.
 */

import {
  CHANNEL_KERATIN,
  CHANNEL_PRIMARY,
} from './mhVoxelMesher.js';

export const MH_PART_AND_TRACK_SPECS = Object.freeze([
  // 1. cragback_lizard — 巨蜥锤尾
  Object.freeze({
    id: 'c6_mhe_part_cragback_lizard',
    monsterSlug: 'cragback_lizard',
    name: '巨蜥锤尾',
    nameEn: 'Cragback Club-Tail Trophy',
    lore: '斩落时仍沉重如实心铁砧，表层密布玄武岩硬瘤，铁匠常整块锻入大锤与重盾槌头。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'forged_greathammer_head_and_tower_shield_boss',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.055,
    gridDims: [14, 10, 18],
    declaredPrimitives: 46,
    declaredVertices: 2200,
    tags: ['monster_part', 'carvable_trophy', 'cragback_lizard', 'tail_club', 'blunt_material'],
    sculpt(g) {
      // Severed tail stump (+Z) with crimson muscle rim & white vertebra core resting at y = 0
      g.box(5, 0, 11, 8, 5, 16, 0x57534e, CHANNEL_PRIMARY);
      g.box(5, 1, 16, 8, 4, 16, 0x991b1b, CHANNEL_PRIMARY);
      g.box(6, 2, 16, 7, 3, 17, 0xf5f5f4, CHANNEL_KERATIN);
      // Heavy spiked basalt rock-hammer bulb (-Z) grounded at y = 0
      g.box(3, 0, 2, 10, 6, 11, 0x292524, CHANNEL_KERATIN);
      g.mirroredBox(1, 2, 4, 2, 4, 8, 0xa8a29e, CHANNEL_KERATIN);
      g.box(5, 6, 4, 8, 9, 8, 0x78716c, CHANNEL_KERATIN);
      g.box(6, 2, 0, 7, 4, 2, 0xd97706, CHANNEL_KERATIN);
    },
  }),

  // 2. frosthorn_stag — 古鹿霜角
  Object.freeze({
    id: 'c6_mhe_part_frosthorn_stag',
    monsterSlug: 'frosthorn_stag',
    name: '古鹿霜角',
    nameEn: 'Elder Stag Frosthorn',
    lore: '断口透出冰蓝年轮结晶，盛夏握持亦寒气刺骨，是镶嵌冰属性长弓与降温护符的上等角材。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'frost_longbow_limbs_and_cryo_ward_inlay',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.05,
    gridDims: [14, 16, 14],
    declaredPrimitives: 60,
    declaredVertices: 2100,
    tags: ['monster_part', 'carvable_trophy', 'frosthorn_stag', 'frost_antler', 'cryo_material'],
    sculpt(g) {
      // Dark bone burr coronet base resting on snow-dusted slate at y = 0
      g.box(4, 0, 4, 9, 2, 9, 0x334155, CHANNEL_PRIMARY);
      g.box(5, 2, 5, 8, 4, 8, 0xe2e8f0, CHANNEL_PRIMARY);
      // Sweeping 4-tine crystalline ice-blue antler beam rising upward
      g.steppedChain(
        [
          [6, 4, 6, 1],
          [5, 9, 7, 1],
          [3, 14, 9, 0],
        ],
        0x38bdf8,
        CHANNEL_KERATIN,
        false
      );
      g.steppedChain(
        [
          [6, 7, 7, 0],
          [9, 11, 5, 0],
          [11, 14, 4, 0],
        ],
        0x7dd3fc,
        CHANNEL_KERATIN,
        false
      );
      g.box(4, 11, 8, 5, 13, 10, 0xe0f2fe, CHANNEL_KERATIN);
    },
  }),

  // 3. redscale_wyvern — 飞龙赤鳞
  Object.freeze({
    id: 'c6_mhe_part_redscale_wyvern',
    monsterSlug: 'redscale_wyvern',
    name: '飞龙赤鳞',
    nameEn: 'Wyvern Crimson Scaleplate',
    lore: '边缘锋利带锯齿脊棱，炉火炙烤整夜亦不卷曲变色，叠铆成胸甲可抵挡烈焰直喷。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'fireproof_cuirass_lamellar_and_heater_shield',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.048,
    gridDims: [14, 12, 12],
    declaredPrimitives: 44,
    declaredVertices: 2000,
    tags: ['monster_part', 'carvable_trophy', 'redscale_wyvern', 'dragon_scale', 'fireproof'],
    sculpt(g) {
      // Charred basal hide edge grounded at y = 0 + angled spade-shaped crimson dragon scale
      g.box(3, 0, 4, 10, 2, 8, 0x1c1917, CHANNEL_PRIMARY);
      g.box(2, 2, 5, 11, 7, 7, 0x991b1b, CHANNEL_PRIMARY);
      g.box(3, 7, 4, 10, 9, 6, 0xdc2626, CHANNEL_KERATIN);
      g.box(5, 9, 3, 8, 11, 5, 0xef4444, CHANNEL_KERATIN);
      // Raised central dragon-keel spine & glowing ember vein
      g.box(6, 2, 6, 7, 10, 8, 0x7f1d1d, CHANNEL_KERATIN);
      g.box(6, 4, 8, 7, 8, 8, 0xf97316, CHANNEL_KERATIN);
    },
  }),

  // 4. mire_king_crab — 蟹王巨螯
  Object.freeze({
    id: 'c6_mhe_part_mire_king_crab',
    monsterSlug: 'mire_king_crab',
    name: '蟹王巨螯',
    nameEn: 'Mire King Crusher Chela',
    lore: '剥去外层干结腐泥后显露暗红厚甲，内侧白齿咬合力残留惊人，适合裁制重甲肩铠。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'heavy_pauldron_shell_and_crushing_gauntlet',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.055,
    gridDims: [14, 12, 18],
    declaredPrimitives: 48,
    declaredVertices: 2200,
    tags: ['monster_part', 'carvable_trophy', 'mire_king_crab', 'giant_chela', 'carapace'],
    sculpt(g) {
      // Mud-caked joint socket & broad lower propodus jaw grounded at y = 0
      g.box(4, 0, 2, 9, 5, 6, 0x57534e, CHANNEL_PRIMARY);
      g.box(3, 0, 6, 10, 5, 16, 0x9a3412, CHANNEL_PRIMARY);
      // Arched upper movable dactyl pincer with white molar crushing teeth inside the gap
      g.box(4, 5, 6, 9, 10, 12, 0xc2410c, CHANNEL_KERATIN);
      g.box(4, 7, 12, 9, 10, 16, 0xea580c, CHANNEL_KERATIN);
      g.box(5, 5, 15, 8, 7, 16, 0xea580c, CHANNEL_KERATIN);
      g.box(5, 5, 9, 8, 5, 13, 0xfafaf9, CHANNEL_KERATIN);
      g.box(5, 6, 7, 8, 7, 8, 0x78716c, CHANNEL_PRIMARY);
    },
  }),

  // 5. prism_beetle — 甲虫晶壳
  Object.freeze({
    id: 'c6_mhe_part_prism_beetle',
    monsterSlug: 'prism_beetle',
    name: '甲虫晶壳',
    nameEn: 'Prism Beetle Elytra Shell',
    lore: '半透明甲片在火光下折射青紫微芒，质轻却能偏转箭矢，多用于拼合轻便塔盾面层。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'spell_deflecting_buckler_and_light_brigandine',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.048,
    gridDims: [14, 10, 16],
    declaredPrimitives: 44,
    declaredVertices: 2000,
    tags: ['monster_part', 'carvable_trophy', 'prism_beetle', 'crystal_elytra', 'light_armor'],
    sculpt(g) {
      // Dark chitinous suture rim resting at y = 0 + vaulted iridescent cyan-violet prism dome
      g.box(2, 0, 2, 11, 2, 13, 0x1e1b4b, CHANNEL_PRIMARY);
      g.box(3, 2, 3, 10, 6, 12, (ix, _iy, iz) => ((ix + iz) % 2 === 0 ? 0x0891b2 : 0x4f46e5), CHANNEL_KERATIN);
      g.box(5, 6, 4, 8, 8, 11, 0x22d3ee, CHANNEL_KERATIN);
      g.box(6, 8, 6, 7, 9, 9, 0xa5f3fc, CHANNEL_KERATIN);
    },
  }),

  // 6. shadow_strigibear — 枭熊爪痕 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_shadow_strigibear',
    monsterSlug: 'shadow_strigibear',
    name: '枭熊爪痕',
    nameEn: 'Strigibear Claw Gouges',
    lore: '老树桩上残留三道入木三寸的平行撕裂痕，缝隙挂着灰紫绒羽，顺爪尖朝向可寻获巢洞。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'territory_direction_tracking_and_feather_lure',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.055,
    gridDims: [16, 12, 14],
    declaredPrimitives: 60,
    declaredVertices: 2100,
    tags: ['monster_track', 'field_track', 'shadow_strigibear', 'claw_gouge', 'tracking_clue'],
    sculpt(g) {
      // Mossy forest boulder & splintered stump base grounded at y = 0
      g.box(1, 0, 2, 14, 3, 11, 0x3f2e21, CHANNEL_PRIMARY);
      g.box(2, 3, 4, 13, 10, 9, 0x5c4028, CHANNEL_PRIMARY);
      g.box(2, 10, 5, 7, 11, 8, 0x15803d, CHANNEL_PRIMARY);
      // Three deep parallel diagonal dark-splintered claw gouges across front face (+Z) + snagged violet-grey feathers
      for (const gx of [4, 7, 10]) {
        g.steppedChain(
          [
            [gx - 1, 4, 9, 0],
            [gx, 7, 9, 0],
            [gx + 1, 9, 9, 0],
          ],
          0x09090b,
          CHANNEL_KERATIN,
          false
        );
        g.set(gx, 3, 10, 0xd6b482, CHANNEL_KERATIN);
      }
      g.box(10, 4, 10, 12, 6, 10, 0x6d28d9, CHANNEL_KERATIN);
      g.set(11, 6, 10, 0xc4b5fd, CHANNEL_KERATIN);
    },
  }),

  // 7. thunder_mane_lion — 山狮雷鬃
  Object.freeze({
    id: 'c6_mhe_part_thunder_mane_lion',
    monsterSlug: 'thunder_mane_lion',
    name: '山狮雷鬃',
    nameEn: 'Crag Lion Thunder-Mane',
    lore: '金硬毛束搓动时仍有细碎电花噼啪跳动，须浸入绝缘蜂蜡保存，可编入麻痹箭羽或护腕。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'shock_bracer_lining_and_paralysis_fletching',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.048,
    gridDims: [14, 14, 14],
    declaredPrimitives: 48,
    declaredVertices: 2100,
    tags: ['monster_part', 'carvable_trophy', 'thunder_mane_lion', 'storm_mane', 'thunder_material'],
    sculpt(g) {
      // Wax-bound hide strip base grounded at y = 0 + flaring golden-amber & cyan-spark mane spikes
      g.box(4, 0, 4, 9, 3, 9, 0x78350f, CHANNEL_PRIMARY);
      g.box(3, 2, 5, 10, 3, 8, 0x92400e, CHANNEL_PRIMARY);
      g.box(3, 3, 3, 10, 9, 10, 0xfacc15, CHANNEL_KERATIN);
      g.mirroredBox(1, 6, 5, 2, 11, 8, 0xf59e0b, CHANNEL_KERATIN);
      g.box(5, 9, 5, 8, 13, 8, 0x38bdf8, CHANNEL_KERATIN);
      g.mirroredSet(3, 10, 6, 0xe0f2fe, CHANNEL_KERATIN);
    },
  }),

  // 8. magmacore_tortoise — 铁龟熔核
  Object.freeze({
    id: 'c6_mhe_part_magmacore_tortoise',
    monsterSlug: 'magmacore_tortoise',
    name: '铁龟熔核',
    nameEn: 'Iron Tortoise Magmacore',
    lore: '黑铁碎壳包裹着暗红搏动矿核，置于锻炉底可令炉温倍增，是淬炼重型破甲兵器的火种。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'masterwork_forge_heart_and_thermal_hammer_core',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.05,
    gridDims: [14, 12, 14],
    declaredPrimitives: 46,
    declaredVertices: 2100,
    tags: ['monster_part', 'carvable_trophy', 'magmacore_tortoise', 'magma_core', 'fire_core'],
    sculpt(g) {
      // Cracked black-iron shell cradle at y = 0..4 holding incandescent molten orange-yellow core
      g.box(3, 0, 3, 10, 3, 10, 0x18181b, CHANNEL_PRIMARY);
      g.mirroredBox(2, 2, 4, 3, 7, 9, 0x27272a, CHANNEL_PRIMARY);
      g.box(4, 3, 4, 9, 9, 9, 0xea580c, CHANNEL_KERATIN);
      g.box(5, 5, 5, 8, 10, 8, 0xfacc15, CHANNEL_KERATIN);
      g.box(6, 10, 6, 7, 11, 7, 0xfef9c3, CHANNEL_KERATIN);
    },
  }),

  // 9. thorn_sand_scorpion — 沙蝎毒针
  Object.freeze({
    id: 'c6_mhe_part_thorn_sand_scorpion',
    monsterSlug: 'thorn_sand_scorpion',
    name: '沙蝎毒针',
    nameEn: 'Sand Scorpion Venom Stinger',
    lore: '弯钩尾针中空通连紫黑残毒，猎人剥取时必戴厚皮套，研磨淬刃可令轻弩箭矢见血封喉。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'envenomed_dagger_tip_and_toxic_crossbow_bolts',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.048,
    gridDims: [12, 15, 16],
    declaredPrimitives: 46,
    declaredVertices: 2000,
    tags: ['monster_part', 'carvable_trophy', 'thorn_sand_scorpion', 'venom_stinger', 'toxin'],
    sculpt(g) {
      // Swollen ochre-brown chitin venom bulb grounded at y = 0..5 + arched obsidian needle hook & violet venom drop
      g.box(3, 0, 3, 8, 5, 9, 0x92400e, CHANNEL_PRIMARY);
      g.box(4, 5, 4, 7, 8, 8, 0x78350f, CHANNEL_PRIMARY);
      g.steppedChain(
        [
          [5, 8, 6, 1],
          [5, 12, 8, 0],
          [5, 13, 12, 0],
          [5, 10, 13, 0],
        ],
        0x18181b,
        CHANNEL_KERATIN,
        false
      );
      g.box(5, 8, 13, 6, 9, 13, 0xc084fc, CHANNEL_KERATIN);
      g.box(4, 2, 5, 7, 4, 8, 0xa855f7, CHANNEL_KERATIN);
    },
  }),

  // 10. mist_scythe_mantis — 螳螂前镰
  Object.freeze({
    id: 'c6_mhe_part_mist_scythe_mantis',
    monsterSlug: 'mist_scythe_mantis',
    name: '螳螂前镰',
    nameEn: 'Bog Mantis Raptorial Scythe',
    lore: '翠绿几丁质镰刃薄如柳叶，内缘排布细密骨锯齿，无需重锻即可打磨成迅捷双刀刃身。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'twin_saber_blades_and_serrated_glaive_head',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.048,
    gridDims: [10, 14, 18],
    declaredPrimitives: 46,
    declaredVertices: 2000,
    tags: ['monster_part', 'carvable_trophy', 'mist_scythe_mantis', 'scythe_blade', 'sharp_chitin'],
    sculpt(g) {
      // Jointed coxa/femur base grounded at y = 0..3 + sweeping emerald scythe blade & white inner saw-teeth
      g.box(3, 0, 2, 6, 3, 7, 0x14532d, CHANNEL_PRIMARY);
      g.box(4, 2, 6, 5, 4, 7, 0xfacc15, CHANNEL_KERATIN);
      g.box(4, 3, 5, 5, 7, 8, 0x15803d, CHANNEL_PRIMARY);
      g.box(4, 6, 7, 5, 10, 11, 0x22c55e, CHANNEL_KERATIN);
      g.box(4, 9, 10, 5, 12, 15, 0x4ade80, CHANNEL_KERATIN);
      g.box(4, 7, 14, 5, 10, 16, 0x86efac, CHANNEL_KERATIN);
      g.box(4, 5, 8, 5, 6, 9, 0xfafaf9, CHANNEL_KERATIN);
      g.box(4, 8, 11, 5, 9, 13, 0xfafaf9, CHANNEL_KERATIN);
      g.box(4, 6, 15, 5, 7, 15, 0xfafaf9, CHANNEL_KERATIN);
    },
  }),

  // 11. gale_crest_hawk — 岚鹰风翎
  Object.freeze({
    id: 'c6_mhe_part_gale_crest_hawk',
    monsterSlug: 'gale_crest_hawk',
    name: '岚鹰风翎',
    nameEn: 'Galecrest Wind-Pinion Plumes',
    lore: '中空羽轴坚韧似钢簧，迎风挥动悄然无声，制箭师视之为远射破风羽箭的顶尖尾翎。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'silent_windpiercer_arrows_and_ranger_cap_plume',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.045,
    gridDims: [12, 16, 12],
    declaredPrimitives: 44,
    declaredVertices: 1900,
    tags: ['monster_part', 'carvable_trophy', 'gale_crest_hawk', 'wind_feather', 'fletching'],
    sculpt(g) {
      // Leather-wrapped hollow ivory quills grounded at y = 0..3 + 3 tall swept azure-teal primary vanes
      g.box(4, 0, 4, 7, 3, 7, 0x78350f, CHANNEL_PRIMARY);
      g.box(5, 3, 5, 6, 13, 6, 0xf8fafc, CHANNEL_KERATIN);
      g.box(4, 5, 5, 7, 15, 8, 0x0d9488, CHANNEL_PRIMARY);
      g.box(3, 4, 4, 4, 11, 6, 0x2dd4bf, CHANNEL_KERATIN);
      g.box(7, 6, 6, 8, 13, 9, 0x5eead4, CHANNEL_KERATIN);
    },
  }),

  // 12. obsidian_boar — 野猪泥蹄 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_obsidian_boar',
    monsterSlug: 'obsidian_boar',
    name: '野猪泥蹄',
    nameEn: 'Obsidian Boar Mire Hoofprint',
    lore: '湿黑泥地踩出深陷分叉蹄坑，旁侧伴随黑曜石碎屑与翻拱草根，泥浆未干说明刚冲过不久。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'charge_trail_tracking_and_obsidian_flake_salvage',
    requiredGuildPlateRank: 'F',
    voxelSizeMeters: 0.05,
    gridDims: [16, 6, 16],
    declaredPrimitives: 42,
    declaredVertices: 1900,
    tags: ['monster_track', 'field_track', 'obsidian_boar', 'hoofprint', 'mud_track'],
    sculpt(g) {
      // Continuous mud base slab at y = 0 + raised churned mud ridges around deep twin cloven-hoof depressions
      g.box(1, 0, 1, 14, 1, 14, 0x292524, CHANNEL_PRIMARY);
      g.box(2, 1, 2, 13, 3, 13, (ix, iy, iz) => {
        // Carve twin cloven-hoof print depressions down to y = 1
        const inLeftToe = ix >= 4 && ix <= 6 && iz >= 5 && iz <= 10;
        const inRightToe = ix >= 8 && ix <= 10 && iz >= 5 && iz <= 10;
        if (iy >= 2 && (inLeftToe || inRightToe)) return null;
        return 0x44403c;
      }, CHANNEL_PRIMARY);
      // Chipped glossy obsidian shards & uprooted turf furrow along front edge
      g.box(3, 3, 11, 5, 5, 12, 0x312e81, CHANNEL_KERATIN);
      g.box(10, 3, 3, 12, 4, 5, 0x65a30d, CHANNEL_PRIMARY);
      g.box(7, 1, 5, 7, 2, 10, 0x18181b, CHANNEL_KERATIN);
    },
  }),

  // 13. silversilk_spider — 洞蛛丝茧 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_silversilk_spider',
    monsterSlug: 'silversilk_spider',
    name: '洞蛛丝茧',
    nameEn: 'Cavern Spider Silversilk Cocoon',
    lore: '钟乳石笋上缠满柔韧银丝与半空卵壳，手指轻弹丝线即知张力方向，抬头便可锁定蛛巢。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'canopy_ambush_detection_and_bowstring_silk_thread',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.05,
    gridDims: [14, 14, 14],
    declaredPrimitives: 44,
    declaredVertices: 2000,
    tags: ['monster_track', 'field_track', 'silversilk_spider', 'silk_cocoon', 'cavern_clue'],
    sculpt(g) {
      // Damp karst stalagmite stone base at y = 0..3 + radial anchor silk ribs & ribbed silver-blue cocoon
      g.box(1, 0, 1, 12, 2, 12, 0x334155, CHANNEL_PRIMARY);
      g.box(3, 2, 3, 10, 4, 10, 0x475569, CHANNEL_PRIMARY);
      g.mirroredBox(1, 2, 5, 3, 6, 8, 0xe2e8f0, CHANNEL_KERATIN);
      g.box(5, 2, 1, 8, 6, 3, 0xe2e8f0, CHANNEL_KERATIN);
      g.box(5, 2, 10, 8, 6, 12, 0xe2e8f0, CHANNEL_KERATIN);
      g.box(4, 4, 4, 9, 11, 9, (ix, iy, iz) => ((iy + ix + iz) % 2 === 0 ? 0xf8fafc : 0xcbd5e1), CHANNEL_KERATIN);
      g.box(5, 11, 5, 8, 13, 8, 0xf1f5f9, CHANNEL_KERATIN);
      g.box(6, 6, 3, 7, 10, 10, 0x7dd3fc, CHANNEL_KERATIN);
      g.box(3, 6, 6, 10, 10, 7, 0xbae6fd, CHANNEL_KERATIN);
    },
  }),

  // 14. mossback_bear — 岩熊厚掌
  Object.freeze({
    id: 'c6_mhe_part_mossback_bear',
    monsterSlug: 'mossback_bear',
    name: '岩熊厚掌',
    nameEn: 'Boulder Bear Callused Forepaw',
    lore: '掌垫角质厚达数寸且嵌满溪石砂砾，五根弯爪钝而刚猛，鞣制后可做抗震攀岩护手。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'shock_absorbing_climbing_gauntlets_and_brawler_cestus',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.052,
    gridDims: [16, 9, 16],
    declaredPrimitives: 48,
    declaredVertices: 2100,
    tags: ['monster_part', 'carvable_trophy', 'mossback_bear', 'bear_paw', 'gauntlet_hide'],
    sculpt(g) {
      // Broad brown-furred bear paw trophy resting pad-upward at y = 0..4 + slate callused pads & 5 stone claws
      g.box(3, 0, 2, 12, 4, 11, 0x4a2f1d, CHANNEL_PRIMARY);
      g.box(5, 4, 4, 10, 6, 9, 0x57534e, CHANNEL_KERATIN);
      for (const cx of [3, 5, 7, 9, 11]) {
        g.box(cx, 1, 11, cx + 1, 3, 14, 0xd6cfc2, CHANNEL_KERATIN);
        g.set(cx, 4, 10, 0x292524, CHANNEL_KERATIN);
      }
      g.box(4, 3, 2, 11, 5, 3, 0x15803d, CHANNEL_PRIMARY);
    },
  }),

  // 15. venomcrest_salamander — 火蜥毒腺
  Object.freeze({
    id: 'c6_mhe_part_venomcrest_salamander',
    monsterSlug: 'venomcrest_salamander',
    name: '火蜥毒腺',
    nameEn: 'Salamander Twin Venom Gland',
    lore: '双叶紫囊内晃动着灼热酸毒原液，封入铅玻璃瓶交予药师，能调配腐蚀甲壳的投掷毒雾。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'armor_corroding_acid_flasks_and_antivenom_serum',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.045,
    gridDims: [14, 10, 14],
    declaredPrimitives: 44,
    declaredVertices: 1900,
    tags: ['monster_part', 'carvable_trophy', 'venomcrest_salamander', 'venom_sac', 'alchemy'],
    sculpt(g) {
      // Dark purple muscular membrane bed at y = 0..2 + twin distended magenta-violet sacs & orange thermal ducts
      g.box(2, 0, 3, 11, 2, 10, 0x2e1065, CHANNEL_PRIMARY);
      g.box(2, 2, 4, 6, 7, 9, 0xc026d3, CHANNEL_KERATIN);
      g.box(7, 2, 4, 11, 8, 9, 0xa855f7, CHANNEL_KERATIN);
      g.box(5, 4, 6, 8, 6, 11, 0xf97316, CHANNEL_KERATIN);
      g.set(4, 7, 6, 0xf0abfc, CHANNEL_KERATIN);
      g.set(9, 8, 6, 0xf0abfc, CHANNEL_KERATIN);
    },
  }),

  // 16. goldhorn_sandwyrm — 沙蛟金角
  Object.freeze({
    id: 'c6_mhe_part_goldhorn_sandwyrm',
    monsterSlug: 'goldhorn_sandwyrm',
    name: '沙蛟金角',
    nameEn: 'Sandwyrm Spiraled Goldhorn',
    lore: '螺旋角纹经狂沙常年打磨亮若赤金，敲击时发出低沉共鸣，可车削成穿透重甲的骑枪尖。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'armor_piercing_lance_head_and_earth_sense_tuning_rod',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.05,
    gridDims: [12, 17, 12],
    declaredPrimitives: 46,
    declaredVertices: 2000,
    tags: ['monster_part', 'carvable_trophy', 'goldhorn_sandwyrm', 'spiral_horn', 'lance_material'],
    sculpt(g) {
      // Weathered skull-plate boss at y = 0..2 + tall spiraled burnished-gold sandwyrm horn
      g.box(3, 0, 3, 8, 3, 8, 0x78350f, CHANNEL_PRIMARY);
      g.box(4, 3, 4, 7, 7, 7, 0xd97706, CHANNEL_KERATIN);
      g.box(4, 7, 5, 6, 11, 7, 0xf59e0b, CHANNEL_KERATIN);
      g.box(5, 11, 4, 6, 14, 6, 0xfacc15, CHANNEL_KERATIN);
      g.box(5, 14, 5, 5, 16, 5, 0xfef08a, CHANNEL_KERATIN);
      // Spiral ridge bands
      g.box(3, 5, 5, 8, 5, 6, 0xfacc15, CHANNEL_KERATIN);
      g.box(4, 9, 4, 7, 9, 5, 0xfef08a, CHANNEL_KERATIN);
    },
  }),

  // 17. abyss_lantern_shark — 灯鲛荧球
  Object.freeze({
    id: 'c6_mhe_part_abyss_lantern_shark',
    monsterSlug: 'abyss_lantern_shark',
    name: '灯鲛荧球',
    nameEn: 'Lantern Shark Bioluminescent Esca',
    lore: '离体数日依旧散发幽绿冷光，外覆柔韧软骨柄与透明胶膜，矿工与潜渊猎人常挂于腰间照明。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'everbright_abyss_belt_lantern_and_deepsea_bait',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.048,
    gridDims: [12, 15, 14],
    declaredPrimitives: 46,
    declaredVertices: 2000,
    tags: ['monster_part', 'carvable_trophy', 'abyss_lantern_shark', 'glow_esca', 'lantern'],
    sculpt(g) {
      // Deep-navy dermal denticle cartilage base at y = 0..2 + curved illicium stalk suspending glowing esca bulb
      g.box(3, 0, 2, 8, 2, 7, 0x0f172a, CHANNEL_PRIMARY);
      g.steppedChain(
        [
          [5, 2, 4, 1],
          [5, 9, 4, 0],
          [5, 13, 8, 0],
          [5, 10, 11, 0],
        ],
        0x334155,
        CHANNEL_PRIMARY,
        false
      );
      g.box(4, 6, 9, 7, 10, 12, 0x22d3ee, CHANNEL_KERATIN);
      g.box(5, 7, 10, 6, 9, 13, 0x86efac, CHANNEL_KERATIN);
    },
  }),

  // 18. whitefur_snow_ape — 雪猿拳印 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_whitefur_snow_ape',
    monsterSlug: 'whitefur_snow_ape',
    name: '雪猿拳印',
    nameEn: 'Glacier Ape Shattered Knuckle-Crater',
    lore: '冻岩台面被重拳砸出四指深坑与放射冰裂，坑沿挂着粗硬白毛，预示前方岩架有雪猿群盘踞。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'alpha_troop_size_estimation_and_frost_shard_gather',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.055,
    gridDims: [16, 7, 16],
    declaredPrimitives: 44,
    declaredVertices: 2000,
    tags: ['monster_track', 'field_track', 'whitefur_snow_ape', 'knuckle_crater', 'frost_track'],
    sculpt(g) {
      // Alpine slate & snow-crust slab grounded at y = 0 + sunken 4-knuckle impact crater & ice fracture rims
      g.box(1, 0, 1, 14, 1, 14, 0x334155, CHANNEL_PRIMARY);
      g.box(2, 1, 2, 13, 3, 13, (ix, iy, iz) => {
        const inCrater = ix >= 4 && ix <= 11 && iz >= 5 && iz <= 10;
        if (iy >= 2 && inCrater) return null;
        return 0xcbd5e1;
      }, CHANNEL_PRIMARY);
      // Raised shattered ice rim blocks & snagged white ape fur tuft
      g.mirroredBox(3, 3, 4, 4, 5, 5, 0x38bdf8, CHANNEL_KERATIN);
      g.mirroredBox(2, 3, 9, 3, 4, 11, 0x7dd3fc, CHANNEL_KERATIN);
      g.box(7, 3, 11, 9, 5, 12, 0xffffff, CHANNEL_KERATIN);
    },
  }),

  // 19. ironscale_pangolin — 穿山铁鳞
  Object.freeze({
    id: 'c6_mhe_part_ironscale_pangolin',
    monsterSlug: 'ironscale_pangolin',
    name: '穿山铁鳞',
    nameEn: 'Pangolin Ironplate Scale',
    lore: '铲状黑铁鳞片自带斜角刮痕，敲击声清越如精钢，无需回炉即可叠编成防刺鳞甲裙片。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'puncture_proof_scale_tassets_and_trench_spade_blade',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.048,
    gridDims: [14, 11, 14],
    declaredPrimitives: 44,
    declaredVertices: 1950,
    tags: ['monster_part', 'carvable_trophy', 'ironscale_pangolin', 'iron_scale', 'heavy_plate'],
    sculpt(g) {
      // Three overlapping spade-shaped dark-steel dermal scales fanned out from a leathery root at y = 0
      g.box(3, 0, 3, 10, 2, 8, 0x44403c, CHANNEL_PRIMARY);
      g.box(2, 1, 5, 6, 7, 7, 0x3f3f46, CHANNEL_KERATIN);
      g.box(7, 1, 5, 11, 7, 7, 0x3f3f46, CHANNEL_KERATIN);
      g.box(4, 2, 6, 9, 9, 8, 0x27272a, CHANNEL_KERATIN);
      g.box(5, 9, 7, 8, 10, 8, 0xe4e4e7, CHANNEL_KERATIN);
    },
  }),

  // 20. gloomglow_medusa — 浮母魔核
  Object.freeze({
    id: 'c6_mhe_part_gloomglow_medusa',
    monsterSlug: 'gloomglow_medusa',
    name: '浮母魔核',
    nameEn: 'Drift Medusa Mana Nucleus',
    lore: '多面紫晶核体悬浮于残余胶质触丝间，贴耳可闻细微潮汐脉动，是炼制魔素杖芯的珍品。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'arcane_catalyst_staff_focus_and_levitation_tonic',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.046,
    gridDims: [12, 14, 12],
    declaredPrimitives: 44,
    declaredVertices: 1950,
    tags: ['monster_part', 'carvable_trophy', 'gloomglow_medusa', 'mana_nucleus', 'arcane_core'],
    sculpt(g) {
      // Coiled indigo gelatinous tentacle nest at y = 0..4 cradling stepped radiant violet-pink mana nucleus
      g.box(2, 0, 2, 9, 3, 9, 0x3b0764, CHANNEL_PRIMARY);
      g.mirroredBox(2, 3, 4, 3, 6, 7, 0x6b21a8, CHANNEL_PRIMARY);
      g.box(4, 3, 4, 7, 11, 7, 0xc084fc, CHANNEL_KERATIN);
      g.box(3, 5, 5, 8, 9, 6, 0xe879f9, CHANNEL_KERATIN);
      g.box(5, 11, 5, 6, 13, 6, 0x38bdf8, CHANNEL_KERATIN);
    },
  }),

  // 21. redhorn_aurochs — 蛮牛赤角
  Object.freeze({
    id: 'c6_mhe_part_redhorn_aurochs',
    monsterSlug: 'redhorn_aurochs',
    name: '蛮牛赤角',
    nameEn: 'Wild Aurochs Crimson Horn',
    lore: '粗壮弯角通体呈暗血赤色，根部骨环厚实耐冲击，既能裁作重弩弓臂亦可雕成号角。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'siege_arbalest_prod_and_war_signal_horn',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.05,
    gridDims: [12, 14, 16],
    declaredPrimitives: 44,
    declaredVertices: 1950,
    tags: ['monster_part', 'carvable_trophy', 'redhorn_aurochs', 'crimson_horn', 'bow_limb'],
    sculpt(g) {
      // Blackened ridged horn root & ivory marrow ring at y = 0..4 + thick sweeping crimson horn arc
      g.box(4, 0, 2, 7, 4, 6, 0x18181b, CHANNEL_PRIMARY);
      g.box(5, 1, 1, 6, 3, 2, 0xf5f5f4, CHANNEL_KERATIN);
      g.steppedChain(
        [
          [5, 3, 5, 1],
          [5, 7, 9, 1],
          [5, 11, 13, 0],
          [5, 13, 14, 0],
        ],
        0xdc2626,
        CHANNEL_KERATIN,
        false
      );
      g.box(5, 12, 14, 6, 13, 14, 0xfca5a5, CHANNEL_KERATIN);
    },
  }),

  // 22. greywing_stonebeast — 石兽翼骨
  Object.freeze({
    id: 'c6_mhe_part_greywing_stonebeast',
    monsterSlug: 'greywing_stonebeast',
    name: '石兽翼骨',
    nameEn: 'Stonebeast Calcified Wing-Spar',
    lore: '钙化翼骨断面致密似青灰花岗岩，中空骨腔却意外轻巧，最宜充当巨剑剑脊与大盾骨架。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'greatsword_fuller_spine_and_pavise_frame',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.052,
    gridDims: [16, 13, 12],
    declaredPrimitives: 46,
    declaredVertices: 2050,
    tags: ['monster_part', 'carvable_trophy', 'greywing_stonebeast', 'wing_bone', 'stone_bone'],
    sculpt(g) {
      // Calcified humerus joint resting at y = 0..3 + angled stone wing-spar phalanges & ragged slate membrane
      g.box(2, 0, 4, 6, 3, 7, 0xd6d3d1, CHANNEL_KERATIN);
      g.steppedChain(
        [
          [4, 3, 5, 1],
          [8, 9, 5, 1],
          [13, 11, 5, 0],
        ],
        0xe7e5e4,
        CHANNEL_KERATIN,
        false
      );
      g.box(8, 10, 5, 9, 12, 6, 0x34d399, CHANNEL_KERATIN);
      g.box(6, 0, 5, 13, 8, 6, 0x52525b, CHANNEL_PRIMARY);
    },
  }),

  // 23. sandstone_boa — 土蟒蜕皮 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_sandstone_boa',
    monsterSlug: 'sandstone_boa',
    name: '土蟒蜕皮',
    nameEn: 'Sandstone Boa Shed Husk',
    lore: '半埋黄沙的干爽空心蛇蜕保留着完整菱斑腹鳞，鳞径宽阔说明本体已长成盘踞洞底的巨蟒。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'lair_girth_assessment_and_waterproof_scabbard_wrap',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.05,
    gridDims: [16, 8, 18],
    declaredPrimitives: 46,
    declaredVertices: 2100,
    tags: ['monster_track', 'field_track', 'sandstone_boa', 'shed_skin', 'desert_clue'],
    sculpt(g) {
      // Ochre desert sand dune bed at y = 0..1 + hollow arched banded dry snakeskin husk emerging from sand
      g.box(1, 0, 1, 14, 1, 16, 0xd97706, CHANNEL_PRIMARY);
      g.box(4, 1, 3, 11, 5, 14, (ix, iy, iz) => {
        // Hollow interior tunnel opening at both ends
        if (ix >= 6 && ix <= 9 && iy >= 2 && iy <= 3) return null;
        return (ix + iz) % 3 === 0 ? 0xfef3c7 : 0xd6c7b2;
      }, CHANNEL_KERATIN);
      g.box(2, 1, 7, 4, 3, 11, 0xb45309, CHANNEL_PRIMARY);
    },
  }),

  // 24. jadescale_waterbeast — 水兽巢卵 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_jadescale_waterbeast',
    monsterSlug: 'jadescale_waterbeast',
    name: '水兽巢卵',
    nameEn: 'Waterbeast Reed-Nest Eggshell Trace',
    lore: '芦苇泥滩压出宽阔腹滑沟槽，草窝内残留带翠斑的半裂软壳，粘液腥湿表明母兽就在近水潜伏。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'brood_marsh_ambush_warning_and_mucus_waterproofing',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.05,
    gridDims: [16, 8, 16],
    declaredPrimitives: 46,
    declaredVertices: 2100,
    tags: ['monster_track', 'field_track', 'jadescale_waterbeast', 'nest_eggshell', 'marsh_clue'],
    sculpt(g) {
      // Wet marsh mud bank with belly-slide groove & woven golden reed-stem rim at y = 0..2
      g.box(1, 0, 1, 14, 1, 14, 0x3f2e21, CHANNEL_PRIMARY);
      g.box(2, 1, 2, 5, 3, 13, 0xa16207, CHANNEL_PRIMARY);
      g.box(10, 1, 2, 13, 3, 13, 0xa16207, CHANNEL_PRIMARY);
      // Two cracked jade-speckled eggshell halves resting in the reed nest
      g.box(6, 1, 4, 9, 5, 7, (ix, iy) => ((ix + iy) % 2 === 0 ? 0xfafaf9 : 0x34d399), CHANNEL_KERATIN);
      g.box(6, 1, 9, 9, 4, 12, (ix, iy) => ((ix + iy) % 2 === 0 ? 0xfafaf9 : 0x10b981), CHANNEL_KERATIN);
      g.box(4, 3, 3, 4, 7, 4, 0x65a30d, CHANNEL_PRIMARY);
    },
  }),
]);
