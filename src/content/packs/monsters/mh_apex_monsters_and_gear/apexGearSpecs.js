/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js
 * 16 Bespoke Monster-Material Forged Weapons (10 `weapon_tool`) & Route-C Hybrid-Ready
 * Armors (6 `garment`) for Wave 7 Round C7 Agent 9 (`pack_c7_mh_apex_monsters_and_gear`).
 *
 * Strictly 1:1:1 linked with `apexMonsterSpecs.js` and `apexPartSpecs.js` via `apexFamilySlug`.
 */

import { CH_BASE, CH_HARD } from './apexVoxelMesher.js';

export const APEX_GEAR_SPECS = Object.freeze([
  // =========================================================================
  // 1. 雪原冻土家族 (3 Weapons)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_icecrown_mammoth',
    apexFamilySlug: 'icecrown_mammoth',
    gearRole: 'heavy_warhammer',
    name: '冻牙重战锤',
    nameEn: 'Mammoth Frost-Tusk Warhammer',
    lore: '将整根猛犸冻长牙截段箍入寒铁锤框，重砸地面瞬间迸散冻雾，专克披甲重兽与高温熔壳。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.045,
    gridDims: [16, 22, 12],
    declaredPrimitives: 48,
    declaredVertices: 2200,
    tags: ['monster_gear', 'weapon_tool', 'warhammer', 'tundra_permafrost', 'icecrown_mammoth'],
    sculpt(g) {
      // Heavy iron pommel grounded at y = 0 + leather-wrapped mammoth-bone shaft (y = 0..14)
      g.box(6, 0, 5, 9, 2, 6, 0x334155, CH_HARD);
      g.box(7, 2, 5, 8, 14, 6, (_ix, iy) => (iy % 3 === 0 ? 0x4a3222 : 0x78563c), CH_BASE);
      // Colossal transverse permafrost tusk hammerhead banded with dark steel straps & ice-crystal faces
      g.box(2, 14, 3, 13, 19, 8, 0xf1f5f9, CH_HARD);
      g.mirroredBox(5, 13, 3, 6, 20, 8, 0x1e293b, CH_BASE);
      g.mirroredBox(1, 15, 4, 2, 18, 7, 0x38bdf8, CH_HARD);
      g.box(7, 20, 5, 8, 21, 6, 0xbae6fd, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_frostwing_icedrake',
    apexFamilySlug: 'frostwing_icedrake',
    gearRole: 'frost_tachi',
    name: '霜翼斩太刀',
    nameEn: 'Frostwing Icedrake Tachi',
    lore: '刀脊夹锻多层冰脊霜翼膜，修长弧刃轻盈如风，拔刀居合连斩会在伤口凝结迟缓霜痕。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.042,
    gridDims: [10, 24, 12],
    declaredPrimitives: 46,
    declaredVertices: 2100,
    tags: ['monster_gear', 'weapon_tool', 'katana', 'tundra_permafrost', 'frostwing_icedrake'],
    sculpt(g) {
      // Frost-scale pommel cap at y = 0, diamond-wrapped tsuka hilt (y = 1..6) & winged ice tsuba guard
      g.box(4, 0, 5, 5, 1, 6, 0x94a3b8, CH_HARD);
      g.box(4, 1, 5, 5, 6, 6, (_ix, iy) => (iy % 2 === 0 ? 0x1e293b : 0x38bdf8), CH_BASE);
      g.box(2, 6, 4, 7, 7, 7, 0xcbd5e1, CH_HARD);
      // Sweeping curved frost-membrane laminated tachi blade rising to razor kissaki tip (y = 7..23)
      g.box(4, 7, 5, 5, 14, 7, 0x475569, CH_BASE);
      g.box(4, 7, 7, 5, 15, 8, 0xe0f2fe, CH_HARD);
      g.box(4, 14, 6, 5, 20, 8, 0x7dd3fc, CH_HARD);
      g.box(4, 19, 7, 5, 23, 9, 0xf8fafc, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_avalanche_sabertooth',
    apexFamilySlug: 'avalanche_sabertooth',
    gearRole: 'twin_frost_daggers',
    name: '寒牙双刺刃',
    nameEn: 'Sabertooth Twin Frost-Fangs',
    lore: '成对剑齿寒霜牙保留中空冰髓血槽，反握贴身疾刺快若暴雪，背袭弱点可触发透骨冻伤。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'A',
    handedness: 'dual_wield',
    voxelSizeMeters: 0.04,
    gridDims: [14, 18, 12],
    declaredPrimitives: 48,
    declaredVertices: 2150,
    tags: ['monster_gear', 'weapon_tool', 'twin_blades', 'tundra_permafrost', 'avalanche_sabertooth'],
    sculpt(g) {
      // Crossed fur-lined display rack base at y = 0..1 anchoring twin curved sabertooth fang daggers!
      g.box(2, 0, 4, 11, 2, 7, 0x334155, CH_BASE);
      g.mirroredBox(3, 2, 5, 4, 6, 6, 0x64748b, CH_BASE);
      g.mirroredBox(2, 6, 4, 5, 7, 7, 0x94a3b8, CH_HARD);
      // Twin curved frost-fang blades with glowing cryo blood-grooves
      g.mirroredBox(3, 7, 5, 4, 12, 7, 0xf8fafc, CH_HARD);
      g.mirroredBox(3, 11, 6, 4, 15, 8, 0xbae6fd, CH_HARD);
      g.mirroredBox(3, 14, 7, 4, 17, 9, 0x38bdf8, CH_HARD);
      g.mirroredSet(3, 9, 7, 0x0284c7, CH_BASE);
    },
  }),

  // =========================================================================
  // 2. 大漠黄沙家族 (2 Weapons + 1 Route-C Garment)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_sandstorm_hornwhale',
    apexFamilySlug: 'sandstorm_hornwhale',
    gearRole: 'spiral_drill_lance',
    name: '沙鲸螺旋枪',
    nameEn: 'Hornwhale Spiral Drill-Lance',
    lore: '以沙鲸螺旋角车削成带导沙槽的重型骑枪，架盾突刺时枪尖高速旋转可钻透岩石硬甲。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.046,
    gridDims: [12, 24, 12],
    declaredPrimitives: 48,
    declaredVertices: 2200,
    tags: ['monster_gear', 'weapon_tool', 'lance', 'great_sand_sea', 'sandstorm_hornwhale'],
    sculpt(g) {
      // Counterweight bronze butt-spike at y = 0..2, grip shaft (y = 2..7) & flared vamplate hand-shield
      g.box(5, 0, 5, 6, 7, 6, 0x78350f, CH_BASE);
      g.box(3, 7, 3, 8, 9, 8, 0xb45309, CH_BASE);
      // Tall stepped spiral-fluted hornwhale lance spire rising to razor drill point (y = 9..23)
      g.box(4, 9, 4, 7, 14, 7, 0xd97706, CH_HARD);
      g.box(4, 14, 5, 7, 19, 6, 0xf59e0b, CH_HARD);
      g.box(5, 19, 5, 6, 23, 6, 0xfef08a, CH_HARD);
      g.box(3, 11, 5, 8, 12, 6, 0xfacc15, CH_HARD);
      g.box(5, 15, 3, 6, 16, 8, 0xfde68a, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_goldplate_scorpking',
    apexFamilySlug: 'goldplate_scorpking',
    gearRole: 'gilded_greatshield',
    name: '金螯重塔盾',
    nameEn: 'Scorpking Gilded Greatshield',
    lore: '整只巨蝎鎏金螯对剖拼合为厚重弧面塔盾，正面格挡猛撞纹丝不动，盾缘白齿亦可反顶破衡。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'off_hand_shield',
    voxelSizeMeters: 0.048,
    gridDims: [16, 20, 10],
    declaredPrimitives: 48,
    declaredVertices: 2250,
    tags: ['monster_gear', 'weapon_tool', 'greatshield', 'great_sand_sea', 'goldplate_scorpking'],
    sculpt(g) {
      // Twin pincer-tooth ground spikes at y = 0..2 + vaulted golden-chitin tower shield body
      g.mirroredBox(4, 0, 4, 6, 2, 6, 0xfef9c3, CH_HARD);
      g.box(2, 2, 4, 13, 18, 6, (ix, iy) => ((ix === 2 || ix === 13 || iy >= 16) ? 0xb45309 : 0xf59e0b), CH_HARD);
      // Central scorpion-chela ridge boss (+Z) & rear leather arm-straps (-Z)
      g.box(6, 5, 6, 9, 16, 7, 0xfacc15, CH_HARD);
      g.mirroredBox(2, 7, 6, 3, 13, 7, 0xfef9c3, CH_HARD);
      g.box(4, 7, 2, 11, 13, 4, 0x78350f, CH_BASE);
      g.box(5, 3, 3, 10, 7, 4, 0x451a03, CH_BASE);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_redsand_frilldrake',
    apexFamilySlug: 'redsand_frilldrake',
    gearRole: 'thermal_desert_cloak',
    name: '扇龙隔热氅',
    nameEn: 'Frilldrake Thermal Desert Mantle',
    lore: '整张扇龙隔热褶顺气腔剪裁为宽幅折扇大氅，沙海烈日下披挂清凉，亦可挡住热风与飞砂。',
    category: 'garment',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.046,
    gridDims: [18, 20, 12],
    declaredPrimitives: 56,
    declaredVertices: 2600,
    garmentSpec: Object.freeze({
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.082,
      bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'redsand_crimson',
      defaultSecondaryDyeId: 'sunbleached_bone',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['pleated_frill_mantle', 'split_sand_hem']),
        rigidVoxelZones: Object.freeze(['chitin_collar_clasp', 'shoulder_ridge_plates']),
        anchorSockets: Object.freeze(['cape.root', 'back.high', 'shoulder.L', 'shoulder.R']),
        expressionBlendTags: Object.freeze(['wind_billow_desert', 'crouch_drape_fold']),
        materialFinish: 'matte_pleated_drake_membrane_with_bone_clasps',
      }),
    }),
    tags: ['monster_gear', 'garment', 'cloak_backpiece', 'great_sand_sea', 'redsand_frilldrake'],
    sculpt(g) {
      // Split pleated desert hem grounded at y = 0..4 rising to wide ribbed crimson-amber frill cape & bone collar
      g.mirroredBox(2, 0, 3, 7, 6, 5, (ix, _iy) => (ix % 2 === 0 ? 0xdc2626 : 0xf97316), CH_BASE);
      g.box(2, 6, 3, 15, 15, 6, (ix, _iy) => (ix % 2 === 0 ? 0xb91c1c : 0xea580c), CH_BASE);
      g.box(3, 15, 4, 14, 18, 8, 0x7c2d12, CH_HARD);
      g.mirroredBox(2, 15, 5, 5, 19, 8, 0xfed7aa, CH_HARD);
      g.box(7, 15, 8, 10, 17, 9, 0xfacc15, CH_HARD);
    },
  }),

  // =========================================================================
  // 3. 深海怒潮家族 (2 Weapons + 1 Route-C Garment)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_riptide_seawyrm',
    apexFamilySlug: 'riptide_seawyrm',
    gearRole: 'riptide_recurve_bow',
    name: '海蛇破浪弓',
    nameEn: 'Seawyrm Riptide Recurve Bow',
    lore: '多层海蛇逆浪鳞反向胶合为强韧弓臂，雨夜海战弦力不衰，满弓射出的重箭可贯穿急流。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.044,
    gridDims: [10, 24, 14],
    declaredPrimitives: 50,
    declaredVertices: 2200,
    tags: ['monster_gear', 'weapon_tool', 'composite_bow', 'abyssal_storm_sea', 'riptide_seawyrm'],
    sculpt(g) {
      // Lower recurve horn-tip grounded at y = 0..2, laminated cyan scale limbs, sharkskin grip & taut bowstring
      g.box(4, 0, 4, 5, 3, 7, 0xe0f2fe, CH_HARD);
      g.box(4, 3, 6, 5, 9, 9, 0x0284c7, CH_HARD);
      g.box(4, 9, 8, 5, 14, 10, 0x0c4a6e, CH_BASE);
      g.box(4, 14, 6, 5, 20, 9, 0x0284c7, CH_HARD);
      g.box(4, 20, 4, 5, 23, 7, 0x22d3ee, CH_HARD);
      // Taut braided sinew bowstring spanning lower nock (z = 4, y = 1) to upper nock (z = 4, y = 22)
      g.box(4, 1, 4, 5, 22, 4, 0xf8fafc, CH_BASE);
      g.box(3, 11, 8, 6, 12, 11, 0xa5f3fc, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_ironbeak_hammershark',
    apexFamilySlug: 'ironbeak_hammershark',
    gearRole: 'cephalofoil_breaker_hammer',
    name: '铁吻碎甲锤',
    nameEn: 'Ironbeak Armor-Breaker Hammer',
    lore: '将锤鲛铁骨吻原样铆接在鲸骨长柄顶端，宽扁锤头横扫受力极猛，三击即可震裂重甲外壳。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'A',
    handedness: 'two_handed',
    voxelSizeMeters: 0.045,
    gridDims: [18, 22, 10],
    declaredPrimitives: 46,
    declaredVertices: 2150,
    tags: ['monster_gear', 'weapon_tool', 'warhammer', 'abyssal_storm_sea', 'ironbeak_hammershark'],
    sculpt(g) {
      // Finned pommel grounded at y = 0 + dark sharkskin-wrapped whalebone shaft (y = 0..15)
      g.box(7, 0, 4, 10, 2, 5, 0x475569, CH_HARD);
      g.box(8, 2, 4, 9, 15, 5, (_ix, iy) => (iy % 3 === 0 ? 0xcbd5e1 : 0x1e293b), CH_BASE);
      // Wide T-bar iron-cephalofoil hammerhead with silver impact faces & glowing eye-nodes
      g.box(1, 15, 3, 16, 19, 6, 0x52525b, CH_HARD);
      g.mirroredBox(1, 15, 3, 2, 19, 6, 0xd4d4d8, CH_HARD);
      g.mirroredSet(2, 18, 6, 0x38bdf8, CH_HARD);
      g.box(7, 19, 4, 10, 21, 5, 0x1e293b, CH_BASE);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_coralback_seaturtle',
    apexFamilySlug: 'coralback_seaturtle',
    gearRole: 'coral_carapace_cuirass',
    name: '珊甲护胸铠',
    nameEn: 'Coralback Carapace Cuirass',
    lore: '取海龟珊瑚背核心厚甲锻成护胸重铠，肩嵌钙化红珊瑚卸力棱，兼备深海抗压与雷击导散。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.044,
    gridDims: [18, 18, 12],
    declaredPrimitives: 58,
    declaredVertices: 2700,
    garmentSpec: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.058,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'abyssal_teal',
      defaultSecondaryDyeId: 'reef_coral_rose',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['kelp_weave_waist_tassets']),
        rigidVoxelZones: Object.freeze(['coral_carapace_breastplate', 'barnacle_pauldron_guards']),
        anchorSockets: Object.freeze(['chest', 'spine', 'shoulder.L', 'shoulder.R']),
        expressionBlendTags: Object.freeze(['breath_chest_heave', 'heavy_stance_brace']),
        materialFinish: 'calcified_reef_coral_plate_over_waxed_sea_leather',
      }),
    }),
    tags: ['monster_gear', 'garment', 'upper_outfit', 'abyssal_storm_sea', 'coralback_seaturtle'],
    sculpt(g) {
      // Kelp-leather waist tassets grounded at y = 0..4 + domed teal turtle-shell cuirass & coral pauldrons
      g.mirroredBox(4, 0, 3, 7, 4, 8, 0x0f766e, CH_BASE);
      g.box(4, 4, 3, 13, 14, 8, 0x115e59, CH_HARD);
      g.box(6, 6, 8, 11, 13, 9, 0xfef3c7, CH_BASE);
      g.mirroredBox(1, 11, 3, 4, 16, 8, 0x134e4a, CH_HARD);
      g.mirroredBox(1, 15, 4, 3, 17, 7, 0xf43f5e, CH_HARD);
      g.box(8, 9, 9, 9, 12, 9, 0x22d3ee, CH_HARD);
    },
  }),

  // =========================================================================
  // 4. 火山熔岩家族 (2 Route-C Garments + 2 Weapons)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_magmacrown_tyrant',
    apexFamilySlug: 'magmacrown_tyrant',
    gearRole: 'magmacrown_heavy_warhelm',
    name: '熔冠重战盔',
    nameEn: 'Magmacrown Heavy Warhelm',
    lore: '由暴蜥熔岩冠掏空内衬耐火蜥皮制成，额顶三道余温角棱威严狰狞，无惧落石与火球扑面。',
    category: 'garment',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.038,
    gridDims: [14, 16, 14],
    declaredPrimitives: 56,
    declaredVertices: 2500,
    garmentSpec: Object.freeze({
      slot: 'headwear_hat',
      shellLayer: 3,
      shellOffsetMeters: 0.048,
      bodyMask: ['NECK'],
      requiredBones: ['head', 'neck'],
      defaultPrimaryDyeId: 'obsidian_iron',
      defaultSecondaryDyeId: 'molten_amber',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['fireproof_scale_neck_aventail']),
        rigidVoxelZones: Object.freeze(['molten_crest_crown', 'basalt_cheek_guards']),
        anchorSockets: Object.freeze(['head', 'neck']),
        expressionBlendTags: Object.freeze(['visor_open_gaze', 'battle_roar_tilt']),
        materialFinish: 'forged_basalt_scale_iron_with_glowing_magma_seams',
      }),
    }),
    tags: ['monster_gear', 'garment', 'headwear_hat', 'volcanic_magma_rift', 'magmacrown_tyrant'],
    sculpt(g) {
      // Scale neck-guard aventail & basalt cheek-plates grounded at y = 0..4 + horned molten-crest helm dome
      g.box(3, 0, 3, 10, 4, 6, 0x7f1d1d, CH_BASE);
      g.mirroredBox(3, 0, 6, 4, 8, 10, 0x18181b, CH_HARD);
      g.box(3, 5, 3, 10, 11, 10, 0x27272a, CH_HARD);
      g.box(5, 8, 10, 8, 10, 11, 0xef4444, CH_HARD);
      g.mirroredBox(3, 11, 6, 4, 14, 8, 0xf97316, CH_HARD);
      g.box(6, 11, 5, 7, 15, 9, 0xfacc15, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_ashplume_firebird',
    apexFamilySlug: 'ashplume_firebird',
    gearRole: 'ember_plume_mantle',
    name: '余烬羽披风',
    nameEn: 'Ashplume Ember-Feather Cape',
    lore: '数百片火鸟余烬羽如鱼鳞层叠缝合，疾跑时披风尾端微星流转，既辟火山毒瘴亦御极北严寒。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.045,
    gridDims: [18, 20, 12],
    declaredPrimitives: 58,
    declaredVertices: 2650,
    garmentSpec: Object.freeze({
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.085,
      bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'cinder_slate',
      defaultSecondaryDyeId: 'ember_gold',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['layered_ember_tail_plumes', 'ash_feather_wing_skirts']),
        rigidVoxelZones: Object.freeze(['charred_quill_gorget', 'bronze_talon_brooch']),
        anchorSockets: Object.freeze(['cape.root', 'back.high', 'shoulder.L', 'shoulder.R']),
        expressionBlendTags: Object.freeze(['thermal_updraft_flutter', 'sprint_trail_flare']),
        materialFinish: 'iridescent_cinder_plumage_with_warm_ember_tips',
      }),
    }),
    tags: ['monster_gear', 'garment', 'cloak_backpiece', 'volcanic_magma_rift', 'ashplume_firebird'],
    sculpt(g) {
      // Swallowtail glowing ember plume tips grounded at y = 0..4 + layered ash-feather mantle & quill collar
      g.mirroredBox(2, 0, 3, 6, 4, 5, 0xfacc15, CH_HARD);
      g.box(2, 4, 3, 15, 10, 5, 0xea580c, CH_BASE);
      g.box(3, 10, 3, 14, 16, 6, 0x3f3f46, CH_BASE);
      g.box(4, 16, 4, 13, 19, 8, 0x18181b, CH_HARD);
      g.box(7, 15, 8, 10, 17, 9, 0xf59e0b, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_blacksteel_taildrake',
    apexFamilySlug: 'blacksteel_taildrake',
    gearRole: 'blacksteel_greatsword',
    name: '黑钢断尾剑',
    nameEn: 'Blacksteel Tail-Cleaver Greatsword',
    lore: '锤龙黑钢尾经重锤锻平开出宽厚锯刃，剑身沉重全凭惯性蓄力劈斩，最擅一刀斩断巨兽长尾。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.046,
    gridDims: [14, 24, 10],
    declaredPrimitives: 48,
    declaredVertices: 2250,
    tags: ['monster_gear', 'weapon_tool', 'greatsword', 'volcanic_magma_rift', 'blacksteel_taildrake'],
    sculpt(g) {
      // Heavy iron counterweight pommel at y = 0, two-handed grip (y = 1..6) & spiked tail-plate crossguard
      g.box(5, 0, 4, 8, 2, 5, 0x18181b, CH_HARD);
      g.box(6, 2, 4, 7, 6, 5, 0x7c2d12, CH_BASE);
      g.box(2, 6, 3, 11, 8, 6, 0x27272a, CH_HARD);
      // Massive broad black-steel cleaver blade with silver serrated edge & glowingslag core fuller
      g.box(4, 8, 4, 9, 21, 5, 0x18181b, CH_HARD);
      g.box(9, 8, 4, 10, 22, 5, 0xe4e4e7, CH_HARD);
      g.box(5, 21, 4, 9, 23, 5, 0xe4e4e7, CH_HARD);
      g.box(6, 10, 4, 7, 18, 6, 0xf97316, CH_BASE);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_brimstone_twinsalamander',
    apexFamilySlug: 'brimstone_twinsalamander',
    gearRole: 'brimstone_twin_halberd',
    name: '硫火双刃戟',
    nameEn: 'Brimstone Twin-Gland Halberd',
    lore: '长戟两端分嵌双鲵硫毒囊与黄紫月牙刃，旋身挥舞时交替泼洒灼火与酸毒，压制群敌极佳。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'A',
    handedness: 'two_handed',
    voxelSizeMeters: 0.045,
    gridDims: [16, 24, 10],
    declaredPrimitives: 50,
    declaredVertices: 2250,
    tags: ['monster_gear', 'weapon_tool', 'halberd', 'volcanic_magma_rift', 'brimstone_twinsalamander'],
    sculpt(g) {
      // Butt-ferrule at y = 0 + dark amphibian-hide polearm shaft (y = 0..17)
      g.box(7, 0, 4, 8, 17, 5, (_ix, iy) => (iy % 4 === 0 ? 0x581c87 : 0x27272a), CH_BASE);
      // Twin-sac collar housing (left yellow sulfur-fire crescent blade, right violet poison crescent blade) & top pike
      g.box(5, 15, 3, 10, 19, 6, 0x3b0764, CH_BASE);
      g.box(2, 14, 4, 5, 21, 5, 0xfacc15, CH_HARD);
      g.box(10, 14, 4, 13, 21, 5, 0xc084fc, CH_HARD);
      g.box(7, 19, 4, 8, 23, 5, 0xf97316, CH_HARD);
    },
  }),

  // =========================================================================
  // 5. 幽暗地底家族 (2 Route-C Garments + 1 Weapon)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_crystalcluster_blinddrake',
    apexFamilySlug: 'crystalcluster_blinddrake',
    gearRole: 'resonance_crystal_robe',
    name: '共鸣晶法袍',
    nameEn: 'Blinddrake Resonance Crystal Robe',
    lore: '苍白盲龙麂皮长袍双肩镶嵌盲龙共鸣晶，吟唱时晶簇随声波轻颤聚魔，并助术者在暗处听风辨位。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.044,
    gridDims: [18, 20, 12],
    declaredPrimitives: 58,
    declaredVertices: 2700,
    garmentSpec: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.044,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
      requiredBones: ['chest', 'spine', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
      defaultPrimaryDyeId: 'cavern_pearl',
      defaultSecondaryDyeId: 'resonance_violet',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['cavern_silk_flared_sleeves', 'draped_front_stole']),
        rigidVoxelZones: Object.freeze(['resonance_quartz_epaulets', 'pale_hide_chest_harness']),
        anchorSockets: Object.freeze(['chest', 'spine', 'shoulder.L', 'shoulder.R']),
        expressionBlendTags: Object.freeze(['spellcast_sleeve_sway', 'calm_meditation_drape']),
        materialFinish: 'pale_blinddrake_suede_inlaid_with_acoustic_quartz_prisms',
      }),
    }),
    tags: ['monster_gear', 'garment', 'upper_outfit', 'subterranean_gloom_cavern', 'crystalcluster_blinddrake'],
    sculpt(g) {
      // Draped robe skirt & front stole grounded at y = 0..6 + pale blinddrake suede bodice, wide sleeves & crystal epaulets
      g.box(4, 0, 3, 13, 8, 8, 0xe2e8f0, CH_BASE);
      g.box(7, 0, 8, 10, 14, 9, 0x6b21a8, CH_BASE);
      g.box(4, 8, 3, 13, 16, 8, 0xf8fafc, CH_BASE);
      g.mirroredBox(1, 6, 4, 3, 15, 7, 0xcbd5e1, CH_BASE);
      g.mirroredBox(2, 15, 4, 5, 19, 7, 0xa855f7, CH_HARD);
      g.mirroredSet(3, 19, 5, 0x38bdf8, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_gloomfungus_scythebug',
    apexFamilySlug: 'gloomfungus_scythebug',
    gearRole: 'scythebug_chitin_greaves',
    name: '镰虫轻护腿',
    nameEn: 'Scythebug Serrated Light Greaves',
    lore: '镰虫锯齿甲顺膝踝关节铰接成贴身轻护腿，内层菌绒踏地无声，腾跃踢击时胫甲倒刺可割裂兽皮。',
    category: 'garment',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.042,
    gridDims: [16, 18, 12],
    declaredPrimitives: 56,
    declaredVertices: 2550,
    garmentSpec: Object.freeze({
      slot: 'lower_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.042,
      bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
      requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
      defaultPrimaryDyeId: 'indigo_chitin',
      defaultSecondaryDyeId: 'spore_cyan',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['mycelium_padded_hip_flaps']),
        rigidVoxelZones: Object.freeze(['serrated_chitin_shin_greaves', 'articulated_knee_spurs']),
        anchorSockets: Object.freeze(['pelvis', 'belt.L', 'belt.R']),
        expressionBlendTags: Object.freeze(['agile_dash_flex', 'crouch_stalk_articulation']),
        materialFinish: 'matte_indigo_insect_chitin_with_glowing_spore_trim',
      }),
    }),
    tags: ['monster_gear', 'garment', 'lower_outfit', 'subterranean_gloom_cavern', 'gloomfungus_scythebug'],
    sculpt(g) {
      // Twin articulated chitin shin-greaves & boot-anklets grounded at y = 0..12 + mycelium hip belt (y = 12..17)
      g.mirroredBox(3, 0, 4, 6, 8, 8, 0x312e81, CH_HARD);
      g.mirroredBox(3, 8, 4, 6, 13, 7, 0x4338ca, CH_BASE);
      g.mirroredBox(4, 7, 8, 5, 10, 9, 0x22d3ee, CH_HARD);
      g.mirroredBox(2, 3, 5, 2, 6, 6, 0xc084fc, CH_HARD);
      g.box(3, 13, 4, 12, 17, 7, 0x1e1b4b, CH_BASE);
      g.box(6, 14, 7, 9, 16, 8, 0x22d3ee, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_darkmagnet_armorrhino',
    apexFamilySlug: 'darkmagnet_armorrhino',
    gearRole: 'magnet_horn_heavy_arbalest',
    name: '磁角重弩炮',
    nameEn: 'Darkmagnet Horn Heavy Arbalest',
    lore: '两根磁犀重铁角并列构成弩炮前端导磁双轨，扣动扳机瞬间电磁推射钢矢，穿透力冠绝远射兵械。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.046,
    gridDims: [18, 12, 22],
    declaredPrimitives: 52,
    declaredVertices: 2350,
    tags: ['monster_gear', 'weapon_tool', 'heavy_crossbow', 'subterranean_gloom_cavern', 'darkmagnet_armorrhino'],
    sculpt(g) {
      // Bipod iron support stand & buttstock grounded at y = 0..4 + heavy dark-steel arbalest stock
      g.box(7, 0, 2, 10, 5, 6, 0x3f3f46, CH_BASE);
      g.mirroredBox(4, 0, 14, 5, 4, 15, 0x27272a, CH_HARD);
      g.box(6, 4, 4, 11, 8, 17, 0x27272a, CH_BASE);
      // Swept lodestone prod arms (X = 1..16) + twin parallel magnetic rhino-horn accelerator rails (+Z)
      g.mirroredBox(1, 5, 12, 5, 7, 15, 0x52525b, CH_HARD);
      g.mirroredBox(6, 5, 15, 7, 8, 21, 0x18181b, CH_HARD);
      g.box(8, 6, 14, 9, 7, 21, 0x38bdf8, CH_HARD);
    },
  }),
]);
