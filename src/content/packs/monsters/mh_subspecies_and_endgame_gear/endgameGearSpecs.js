/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js
 * 16 Bespoke Endgame Monster Weapons (10 `weapon_tool`) & Route C v2 Soft-Cloth
 * Armors (6 `garment`) for Wave 8 Round C8 Agent 8 (`pack_c8_mh_subspecies_and_endgame_gear`).
 *
 * Strictly 1:1:1 cross-linked with `endgameMonsterSpecs.js` and `endgamePartSpecs.js`
 * via `endgameSpeciesSlug`. All 6 garments carry full `route_c_v2` `hybridRenderHints`.
 */

import { CH_BASE, CH_HARD } from './endgameVoxelMesher.js';

export const ENDGAME_GEAR_SPECS = Object.freeze([
  // 1. storm_azurewyvern — 雷翼斩大剑 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_storm_azurewyvern',
    endgameSpeciesSlug: 'storm_azurewyvern',
    gearArchetype: 'greatsword',
    name: '雷翼斩大剑',
    nameEn: 'Stormwing Capacitor Greatsword',
    lore: '宽阔剑腹嵌满苍翼蓄电膜，满蓄力下劈瞬间剑脊蓝电炸裂，纵是覆铁重甲亦会被雷光一剑两断。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.046,
    gridDims: [14, 24, 10],
    declaredPrimitives: 52,
    declaredVertices: 2300,
    tags: ['endgame_gear', 'weapon_tool', 'greatsword', 'storm_azurewyvern', 'thunder_weapon'],
    sculpt(g) {
      g.box(5, 0, 4, 8, 2, 5, 0xfacc15, CH_HARD);
      g.box(6, 2, 4, 7, 6, 5, 0x172554, CH_BASE);
      g.box(2, 6, 3, 11, 8, 6, 0xfacc15, CH_HARD);
      g.box(4, 8, 4, 9, 21, 5, 0x1d4ed8, CH_BASE);
      g.box(9, 8, 4, 10, 22, 5, 0xe0f2fe, CH_HARD);
      g.box(5, 10, 4, 8, 19, 6, 0x38bdf8, CH_HARD);
      g.box(5, 21, 4, 9, 23, 5, 0xfef08a, CH_HARD);
    },
  }),

  // 2. rediron_moltencrab — 赤铁重壁盾 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_rediron_moltencrab',
    endgameSpeciesSlug: 'rediron_moltencrab',
    gearArchetype: 'greatshield',
    name: '赤铁重壁盾',
    nameEn: 'Rediron Molten Bastion-Shield',
    lore: '整具赤铁巨蟹螯锻接成厚重方弧壁盾，盾面暗红矿纹可吸收火伤，架盾硬顶冲撞时稳若山岳壁垒。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'off_hand_shield',
    voxelSizeMeters: 0.048,
    gridDims: [16, 20, 10],
    declaredPrimitives: 50,
    declaredVertices: 2250,
    tags: ['endgame_gear', 'weapon_tool', 'greatshield', 'rediron_moltencrab', 'fire_shield'],
    sculpt(g) {
      g.mirroredBox(3, 0, 4, 5, 2, 6, 0x27272a, CH_HARD);
      g.box(2, 2, 4, 13, 18, 6, (ix, iy) => ((ix === 2 || ix === 13 || iy >= 16) ? 0x7f1d1d : 0xb91c1c), CH_HARD);
      g.box(6, 5, 6, 9, 16, 7, 0xf97316, CH_HARD);
      g.mirroredBox(3, 8, 6, 4, 13, 7, 0xfacc15, CH_HARD);
      g.box(4, 6, 2, 11, 13, 4, 0x27272a, CH_BASE);
    },
  }),

  // 3. frostbone_archmammoth — 霜骸碎地锤 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_frostbone_archmammoth',
    endgameSpeciesSlug: 'frostbone_archmammoth',
    gearArchetype: 'warhammer',
    name: '霜骸碎地锤',
    nameEn: 'Frostbone Earthshaker Hammer',
    lore: '交叉捆扎双截霜骸弯巨牙为重锤槌头，抡圆砸地激起刺骨冰刺冲击，最擅敲晕狂暴冲锋的大型巨兽。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.046,
    gridDims: [16, 22, 12],
    declaredPrimitives: 52,
    declaredVertices: 2300,
    tags: ['endgame_gear', 'weapon_tool', 'warhammer', 'frostbone_archmammoth', 'frost_hammer'],
    sculpt(g) {
      g.box(6, 0, 5, 9, 2, 6, 0x1e293b, CH_HARD);
      g.box(7, 2, 5, 8, 14, 6, (_ix, iy) => (iy % 3 === 0 ? 0xe2e8f0 : 0x334155), CH_BASE);
      g.box(2, 14, 3, 13, 19, 8, 0xf8fafc, CH_HARD);
      g.mirroredBox(1, 15, 4, 2, 20, 7, 0x38bdf8, CH_HARD);
      g.box(5, 13, 3, 10, 20, 8, 0x475569, CH_BASE);
      g.box(6, 20, 4, 9, 21, 7, 0xbae6fd, CH_HARD);
    },
  }),

  // 4. venomfog_plumeserpent — 毒羽双曲刃 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_venomfog_plumeserpent',
    endgameSpeciesSlug: 'venomfog_plumeserpent',
    gearArchetype: 'twin_blades',
    name: '毒羽双曲刃',
    nameEn: 'Venomplume Twin Scimitars',
    lore: '护手内藏飞蛇剧毒囊连通弯刃导毒槽，双刀疾舞如紫翠羽翼翻飞，数合连斩即可令猎物陷入剧毒麻痹。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'dual_wield',
    voxelSizeMeters: 0.042,
    gridDims: [14, 19, 12],
    declaredPrimitives: 50,
    declaredVertices: 2200,
    tags: ['endgame_gear', 'weapon_tool', 'twin_blades', 'venomfog_plumeserpent', 'poison_blades'],
    sculpt(g) {
      g.box(2, 0, 4, 11, 2, 7, 0x064e3b, CH_BASE);
      g.mirroredBox(3, 2, 5, 4, 6, 6, 0x047857, CH_BASE);
      g.mirroredBox(2, 6, 4, 5, 8, 7, 0xa855f7, CH_HARD);
      g.mirroredBox(3, 8, 5, 4, 13, 7, 0x10b981, CH_HARD);
      g.mirroredBox(3, 12, 6, 4, 16, 8, 0x34d399, CH_HARD);
      g.mirroredBox(3, 15, 7, 4, 18, 9, 0xd946ef, CH_HARD);
    },
  }),

  // 5. prismhorn_monocular — 晶角导魔杖 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_prismhorn_monocular',
    endgameSpeciesSlug: 'prismhorn_monocular',
    gearArchetype: 'arcane_staff',
    name: '晶角导魔杖',
    nameEn: 'Prismhorn Arcane Conduit-Staff',
    lore: '杖首托举整根独目折光角与纹银束箍，吟唱蓄魔时棱晶折射七彩辉光，可将分散法术收束为穿透光枪。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.044,
    gridDims: [12, 24, 12],
    declaredPrimitives: 50,
    declaredVertices: 2200,
    tags: ['endgame_gear', 'weapon_tool', 'arcane_staff', 'prismhorn_monocular', 'prism_staff'],
    sculpt(g) {
      g.box(5, 0, 5, 6, 15, 6, (_ix, iy) => (iy % 4 === 0 ? 0xe2e8f0 : 0x312e81), CH_BASE);
      g.box(3, 15, 4, 8, 17, 7, 0xe2e8f0, CH_HARD);
      g.mirroredBox(2, 16, 5, 3, 20, 6, 0xa855f7, CH_HARD);
      g.box(5, 17, 5, 6, 23, 6, 0x22d3ee, CH_HARD);
      g.box(4, 18, 6, 7, 20, 7, 0xfacc15, CH_HARD);
    },
  }),

  // 6. embermane_flamelion — 烬鬃重胸铠 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_embermane_flamelion',
    endgameSpeciesSlug: 'embermane_flamelion',
    gearArchetype: 'heavy_cuirass',
    name: '烬鬃重胸铠',
    nameEn: 'Embermane Flameplate Cuirass',
    lore: '黑铁胸甲外披厚密炎狮燃火鬃肩领，迎风奔袭时金红鬃尾随步幅猎猎摆动，兼具威猛气势与极寒防护。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.044,
    gridDims: [18, 19, 12],
    declaredPrimitives: 58,
    declaredVertices: 2700,
    garmentSpec: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.06,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'ember_crimson',
      defaultSecondaryDyeId: 'cinder_iron',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'clavicle_bridge',
        stiffness: 0.48,
        damping: 0.32,
        windScale: 0.76,
        collisionRadius: 0.14,
        maxSwingDeg: 34,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '燃火狮鬃披领',
          secondaryZoneLabel: '赤纹黑铁胸甲',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'embermane_shoulder_pelage',
            anchorBoneId: 'clavicle_bridge',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.12, 0.86]),
            stiffness: 0.48,
            damping: 0.32,
            windResponse: 0.76,
            collisionRadiusM: 0.14,
          }),
        ]),
        expressionBlendTags: Object.freeze(['sprint_mane_flare', 'battle_roar_heave']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'upper_outfit', 'embermane_flamelion', 'route_c_v2'],
    sculpt(g) {
      g.mirroredBox(4, 0, 3, 7, 4, 8, 0x7f1d1d, CH_BASE);
      g.box(4, 4, 3, 13, 14, 8, 0x27272a, CH_HARD);
      g.box(6, 7, 8, 11, 13, 9, 0xb91c1c, CH_HARD);
      g.mirroredBox(1, 12, 3, 5, 18, 9, 0xea580c, CH_BASE);
      g.box(4, 14, 2, 13, 18, 5, 0xfacc15, CH_HARD);
    },
  }),

  // 7. silvercrest_galehawk — 裂风复合弓 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_silvercrest_galehawk',
    endgameSpeciesSlug: 'silvercrest_galehawk',
    gearArchetype: 'composite_bow',
    name: '裂风复合弓',
    nameEn: 'Silvercrest Gale-Rift Bow',
    lore: '上下弓臂叠合四层银冠破风翎并辅以滑轮兽筋，拉弓轻巧却箭速惊人，百步外可精准射落高空飞禽。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.044,
    gridDims: [10, 24, 14],
    declaredPrimitives: 50,
    declaredVertices: 2200,
    tags: ['endgame_gear', 'weapon_tool', 'composite_bow', 'silvercrest_galehawk', 'gale_bow'],
    sculpt(g) {
      g.box(4, 0, 4, 5, 3, 7, 0xf8fafc, CH_HARD);
      g.box(4, 3, 6, 5, 9, 9, 0x94a3b8, CH_HARD);
      g.box(4, 9, 8, 5, 14, 10, 0x334155, CH_BASE);
      g.box(4, 14, 6, 5, 20, 9, 0x94a3b8, CH_HARD);
      g.box(4, 20, 4, 5, 23, 7, 0x38bdf8, CH_HARD);
      g.box(4, 1, 4, 5, 22, 4, 0xe2e8f0, CH_BASE);
      g.box(3, 11, 8, 6, 12, 11, 0xfacc15, CH_HARD);
    },
  }),

  // 8. abyssjaw_lanternwhale — 渊光长披风 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_abyssjaw_lanternwhale',
    endgameSpeciesSlug: 'abyssjaw_lanternwhale',
    gearArchetype: 'long_cape',
    name: '渊光长披风',
    nameEn: 'Abyssglow Whisker Long-Cape',
    lore: '深海黑革混合渊鲸诱光须织就的垂地长披风，下摆随暗夜微风柔和摇曳幽蓝磷光，水火不侵且静谧优雅。',
    category: 'garment',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.045,
    gridDims: [18, 20, 12],
    declaredPrimitives: 58,
    declaredVertices: 2650,
    garmentSpec: Object.freeze({
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.084,
      bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'hadal_midnight',
      defaultSecondaryDyeId: 'bioluminescent_cyan',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'clavicle_bridge',
        stiffness: 0.28,
        damping: 0.24,
        windScale: 0.96,
        collisionRadius: 0.12,
        maxSwingDeg: 48,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '深渊鲸革披身',
          secondaryZoneLabel: '诱光须磷光边',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'abyssglow_trailing_train',
            anchorBoneId: 'clavicle_bridge',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.1, 0.96]),
            stiffness: 0.28,
            damping: 0.24,
            windResponse: 0.96,
            collisionRadiusM: 0.12,
          }),
        ]),
        expressionBlendTags: Object.freeze(['night_breeze_billow', 'stealth_glide_drape']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'cloak_backpiece', 'abyssjaw_lanternwhale', 'route_c_v2'],
    sculpt(g) {
      g.mirroredBox(2, 0, 3, 7, 5, 5, 0x22d3ee, CH_HARD);
      g.box(2, 5, 3, 15, 16, 5, (ix, iy) => ((ix + iy) % 4 === 0 ? 0x0284c7 : 0x0f172a), CH_BASE);
      g.box(4, 16, 4, 13, 19, 8, 0x1e1b4b, CH_HARD);
      g.mirroredBox(3, 15, 6, 5, 18, 9, 0x38bdf8, CH_HARD);
    },
  }),

  // 9. jadeplate_pangolord — 翠鳞突刺枪 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_jadeplate_pangolord',
    endgameSpeciesSlug: 'jadeplate_pangolord',
    gearArchetype: 'lance',
    name: '翠鳞突刺枪',
    nameEn: 'Jadeplate Overlapping Pike-Lance',
    lore: '枪头由数十枚翠甲叠鳞片螺旋咬合而成，突刺命中硬壳绝不打滑偏折，回抽时倒鳞更能撕开深层甲缝。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.046,
    gridDims: [12, 24, 12],
    declaredPrimitives: 50,
    declaredVertices: 2200,
    tags: ['endgame_gear', 'weapon_tool', 'lance', 'jadeplate_pangolord', 'jade_lance'],
    sculpt(g) {
      g.box(5, 0, 5, 6, 7, 6, 0x064e3b, CH_BASE);
      g.box(3, 7, 3, 8, 9, 8, 0x047857, CH_HARD);
      g.box(4, 9, 4, 7, 15, 7, 0x10b981, CH_HARD);
      g.box(4, 15, 5, 7, 19, 6, 0x34d399, CH_HARD);
      g.box(5, 19, 5, 6, 23, 6, 0xa7f3d0, CH_HARD);
      g.box(3, 12, 5, 8, 13, 6, 0x6ee7b7, CH_BASE);
    },
  }),

  // 10. thunderhoof_violetstag — 紫角斩太刀 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_thunderhoof_violetstag',
    endgameSpeciesSlug: 'thunderhoof_violetstag',
    gearArchetype: 'katana',
    name: '紫角斩太刀',
    nameEn: 'Violet-Antler Thunder Tachi',
    lore: '紫鹿引雷角经古法锻延成修长微弯刀身，收刀蓄势时刀鞘电鸣不止，拔刀突进一闪即可麻痹大型猎物。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.042,
    gridDims: [10, 24, 12],
    declaredPrimitives: 48,
    declaredVertices: 2150,
    tags: ['endgame_gear', 'weapon_tool', 'katana', 'thunderhoof_violetstag', 'thunder_katana'],
    sculpt(g) {
      g.box(4, 0, 5, 5, 6, 6, (_ix, iy) => (iy % 2 === 0 ? 0x3b0764 : 0xfacc15), CH_BASE);
      g.box(2, 6, 4, 7, 7, 7, 0xfacc15, CH_HARD);
      g.box(4, 7, 5, 5, 15, 7, 0x6b21a8, CH_BASE);
      g.box(4, 7, 7, 5, 16, 8, 0xc084fc, CH_HARD);
      g.box(4, 15, 6, 5, 20, 8, 0xe879f9, CH_HARD);
      g.box(4, 19, 7, 5, 23, 9, 0xfef08a, CH_HARD);
    },
  }),

  // 11. obsidian_magmaape — 黑曜重战衣 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_obsidian_magmaape',
    endgameSpeciesSlug: 'obsidian_magmaape',
    gearArchetype: 'battle_coat',
    name: '黑曜重战衣',
    nameEn: 'Obsidian Magmaplate Battle-Coat',
    lore: '胸背镶满熔拳黑曜甲片并配耐火重革下摆，近身搏杀无惧利爪挥拍，受创时甲缝暗红微光更显悍勇。',
    category: 'garment',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.044,
    gridDims: [18, 19, 12],
    declaredPrimitives: 58,
    declaredVertices: 2700,
    garmentSpec: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.056,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'volcanic_obsidian',
      defaultSecondaryDyeId: 'magma_ember',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'spine_upper',
        stiffness: 0.54,
        damping: 0.36,
        windScale: 0.58,
        collisionRadius: 0.15,
        maxSwingDeg: 28,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '黑曜胸背重甲',
          secondaryZoneLabel: '耐火战衣下摆',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'obsidian_fireproof_coat_tails',
            anchorBoneId: 'spine_upper',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.18, 0.78]),
            stiffness: 0.54,
            damping: 0.36,
            windResponse: 0.58,
            collisionRadiusM: 0.15,
          }),
        ]),
        expressionBlendTags: Object.freeze(['brawler_guard_stance', 'heavy_impact_brace']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'upper_outfit', 'obsidian_magmaape', 'route_c_v2'],
    sculpt(g) {
      g.mirroredBox(3, 0, 3, 7, 6, 8, 0x450a0a, CH_BASE);
      g.box(4, 6, 3, 13, 16, 8, 0x09090b, CH_HARD);
      g.mirroredBox(1, 10, 4, 4, 17, 8, 0x18181b, CH_HARD);
      g.box(6, 9, 8, 11, 14, 9, 0xf97316, CH_HARD);
      g.mirroredSet(2, 15, 8, 0xfacc15, CH_HARD);
    },
  }),

  // 12. quicksand_goldmantis — 金镰双战刃 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_quicksand_goldmantis',
    endgameSpeciesSlug: 'quicksand_goldmantis',
    gearArchetype: 'twin_blades',
    name: '金镰双战刃',
    nameEn: 'Quicksand Gold-Scythe Twinblades',
    lore: '原汁原味保留金镰锯齿刃的弯折弧度与骨齿，正反交错挥斩毫无死角，专破高阶甲虫与飞龙腹下软鳞。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'dual_wield',
    voxelSizeMeters: 0.042,
    gridDims: [14, 19, 12],
    declaredPrimitives: 50,
    declaredVertices: 2200,
    tags: ['endgame_gear', 'weapon_tool', 'twin_blades', 'quicksand_goldmantis', 'gold_scythes'],
    sculpt(g) {
      g.box(2, 0, 4, 11, 2, 7, 0x78350f, CH_BASE);
      g.mirroredBox(3, 2, 5, 4, 7, 6, 0xb45309, CH_BASE);
      g.mirroredBox(2, 7, 4, 5, 8, 7, 0xd97706, CH_HARD);
      g.mirroredBox(3, 8, 5, 4, 14, 7, 0xf59e0b, CH_HARD);
      g.mirroredBox(3, 13, 6, 4, 18, 9, 0xfacc15, CH_HARD);
      g.mirroredBox(3, 10, 7, 4, 12, 8, 0xfef9c3, CH_HARD);
    },
  }),

  // 13. rimefeather_nightstrigid — 霜羽潜行氅 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_rimefeather_nightstrigid',
    endgameSpeciesSlug: 'rimefeather_nightstrigid',
    gearArchetype: 'stealth_cloak',
    name: '霜羽潜行氅',
    nameEn: 'Rimefeather Silent Stalker-Cloak',
    lore: '整袭灰白大氅密缀夜枭无声羽，翻滚疾走皆悄无声息且不留体温气味，是极寒夜猎与奇袭侦察的至宝。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.045,
    gridDims: [18, 20, 12],
    declaredPrimitives: 58,
    declaredVertices: 2650,
    garmentSpec: Object.freeze({
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.082,
      bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'rime_silver_grey',
      defaultSecondaryDyeId: 'night_slate',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'clavicle_bridge',
        stiffness: 0.3,
        damping: 0.34,
        windScale: 0.88,
        collisionRadius: 0.12,
        maxSwingDeg: 44,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '无声霜羽大氅',
          secondaryZoneLabel: '夜猎暗扣肩领',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'rimefeather_silent_wing_skirts',
            anchorBoneId: 'clavicle_bridge',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.12, 0.94]),
            stiffness: 0.3,
            damping: 0.34,
            windResponse: 0.88,
            collisionRadiusM: 0.12,
          }),
        ]),
        expressionBlendTags: Object.freeze(['crouch_silent_prowl', 'snowwind_soft_flutter']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'cloak_backpiece', 'rimefeather_nightstrigid', 'route_c_v2'],
    sculpt(g) {
      g.mirroredBox(2, 0, 3, 7, 5, 5, 0xf1f5f9, CH_BASE);
      g.box(2, 5, 3, 15, 15, 6, (ix, iy) => ((ix + iy) % 2 === 0 ? 0xcbd5e1 : 0x475569), CH_BASE);
      g.box(4, 15, 4, 13, 19, 8, 0x1e293b, CH_HARD);
      g.mirroredBox(2, 14, 5, 5, 18, 8, 0x7dd3fc, CH_HARD);
    },
  }),

  // 14. starfall_prismdrake — 星晶重战盔 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_starfall_prismdrake',
    endgameSpeciesSlug: 'starfall_prismdrake',
    gearArchetype: 'heavy_warhelm',
    name: '星晶重战盔',
    nameEn: 'Starfall Prismcore Heavy-Helm',
    lore: '陨铁战盔额心镶嵌搏动的星陨龙晶核，脑后垂落星蓝导魔织带，既能弹开吐息余波又令视野清明如昼。',
    category: 'garment',
    requiredGuildPlateRank: 'SSS',
    voxelSizeMeters: 0.038,
    gridDims: [14, 17, 15],
    declaredPrimitives: 58,
    declaredVertices: 2600,
    garmentSpec: Object.freeze({
      slot: 'headwear_hat',
      shellLayer: 3,
      shellOffsetMeters: 0.048,
      bodyMask: ['NECK'],
      requiredBones: ['head', 'neck'],
      defaultPrimaryDyeId: 'starfall_indigo',
      defaultSecondaryDyeId: 'prism_cyan',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'head_occipital',
        stiffness: 0.36,
        damping: 0.26,
        windScale: 0.84,
        collisionRadius: 0.09,
        maxSwingDeg: 40,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '陨铁棱晶盔体',
          secondaryZoneLabel: '脑后导魔织带',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'starfall_occipital_plume_ribbons',
            anchorBoneId: 'head_occipital',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.15, 0.9]),
            stiffness: 0.36,
            damping: 0.26,
            windResponse: 0.84,
            collisionRadiusM: 0.09,
          }),
        ]),
        expressionBlendTags: Object.freeze(['helm_plume_trail', 'focused_gaze_tilt']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'headwear_hat', 'starfall_prismdrake', 'route_c_v2'],
    sculpt(g) {
      // Trailing star-blue occipital plume ribbons & cheekplates grounded at y = 0..5 + prism-crested helm
      g.mirroredBox(4, 0, 2, 5, 9, 4, 0x4f46e5, CH_BASE);
      g.mirroredBox(3, 0, 6, 4, 8, 11, 0x1e1b4b, CH_HARD);
      g.box(3, 5, 4, 10, 12, 11, 0x312e81, CH_HARD);
      g.box(5, 8, 11, 8, 11, 12, 0xf0abfc, CH_HARD);
      g.box(6, 12, 5, 7, 16, 10, 0x38bdf8, CH_HARD);
    },
  }),

  // 15. blackmire_polyboa — 沼蟒重弩炮 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_blackmire_polyboa',
    endgameSpeciesSlug: 'blackmire_polyboa',
    gearArchetype: 'heavy_arbalest',
    name: '沼蟒重弩炮',
    nameEn: 'Blackmire Regenerating Heavy-Arbalest',
    lore: '弩臂缠满高弹力黑沼再生皮并设三联发箭槽，连射重矢后胶质皮筋瞬间回弹复位，火力凶猛持续不断。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.046,
    gridDims: [18, 12, 22],
    declaredPrimitives: 54,
    declaredVertices: 2350,
    tags: ['endgame_gear', 'weapon_tool', 'heavy_arbalest', 'blackmire_polyboa', 'mire_crossbow'],
    sculpt(g) {
      g.box(7, 0, 2, 10, 5, 6, 0x18181b, CH_BASE);
      g.mirroredBox(4, 0, 14, 5, 4, 15, 0x14532d, CH_HARD);
      g.box(6, 4, 4, 11, 8, 18, 0x27272a, CH_BASE);
      // Regenerating blackmire hide-wrapped prod limbs & triple serpent-head bolt rails (+Z)
      g.mirroredBox(1, 5, 12, 6, 8, 15, 0x14532d, CH_HARD);
      for (const rx of [6, 8, 10]) {
        g.box(rx, 8, 12, rx + 1, 9, 21, 0x22c55e, CH_HARD);
      }
      g.box(7, 6, 19, 10, 8, 21, 0xa855f7, CH_HARD);
    },
  }),

  // 16. galewing_dunefish — 飓翼轻护腿 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_galewing_dunefish',
    endgameSpeciesSlug: 'galewing_dunefish',
    gearArchetype: 'light_greaves',
    name: '飓翼轻护腿',
    nameEn: 'Galewing Levitation Light-Greaves',
    lore: '轻革胫甲外侧斜插一对沙鳐浮空鳍与飘逸沙裙片，冲刺跳跃时鳍孔导流托举身形，闪避重击灵动似风。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.042,
    gridDims: [18, 18, 12],
    declaredPrimitives: 58,
    declaredVertices: 2600,
    garmentSpec: Object.freeze({
      slot: 'lower_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.044,
      bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
      requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
      defaultPrimaryDyeId: 'dune_amber',
      defaultSecondaryDyeId: 'gale_turquoise',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'pelvis_back',
        stiffness: 0.34,
        damping: 0.25,
        windScale: 0.92,
        collisionRadius: 0.11,
        maxSwingDeg: 42,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '防沙轻革护腿',
          secondaryZoneLabel: '浮空鳍导风摆',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'galewing_split_sand_tassets',
            anchorBoneId: 'pelvis_back',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.14, 0.88]),
            stiffness: 0.34,
            damping: 0.25,
            windResponse: 0.92,
            collisionRadiusM: 0.11,
          }),
        ]),
        expressionBlendTags: Object.freeze(['aerial_dash_lift', 'sand_stride_flutter']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'lower_outfit', 'galewing_dunefish', 'route_c_v2'],
    sculpt(g) {
      g.mirroredBox(4, 0, 4, 7, 9, 8, 0xb45309, CH_BASE);
      g.mirroredBox(1, 3, 5, 3, 11, 7, 0x2dd4bf, CH_HARD);
      g.mirroredBox(4, 9, 4, 7, 14, 7, 0xf59e0b, CH_BASE);
      g.box(4, 14, 4, 13, 17, 7, 0x78350f, CH_HARD);
      g.box(7, 15, 7, 10, 17, 8, 0xfacc15, CH_HARD);
    },
  }),
]);
