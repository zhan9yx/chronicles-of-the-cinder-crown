/**
 * @file src/content/packs/pets/rare_color_morph_companions/rareMountSpecs.js
 * 14 Rare Color-Morph & Hidden-Encounter Riding Mounts (`companionRole: 'mount'`,
 * `category: 'pet'`, `baseClass: 'TameablePetArchetypeBase'`, `sizeTier: 'large_beast'`).
 *
 * Every mount:
 * - Exposes >= 12 distinct surface color shades across anatomical coat morphs & riding tack.
 * - Mounts a canonical `saddle_seat` socket plus rein & saddlebag interaction sockets.
 * - Passes `validatePlainNaturalFaunaName` and carries complete `discoverySpec` for `discoveryMeta`.
 * - Zero external trademark terms and zero smooth geometry tokens.
 */

import {
  CH_COAT,
  CH_TACK,
  morphCellHash,
  sculptSaddledQuadrupedMount,
} from './rareCompanionVoxelMesher.js';

export const RARE_MOUNT_SPECS = Object.freeze([
  // 1. 白耳雪灵鹿
  Object.freeze({
    id: 'c9_pet_whiteear_snow_stag',
    companionRole: 'mount',
    name: '白耳雪灵鹿',
    nameEn: 'White-Eared Snow Stag',
    lore: '偶现于寒桦极光林隙的冰青异色雄鹿，双耳纯白如雪且分叉冰角晶莹，配白桦软革鞍与铜铃，踏雪疾驰轻盈无声。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.24,
    voxelSizeMeters: 0.088,
    gridDims: [18, 25, 24],
    declaredPrimitives: 92,
    declaredVertices: 3600,
    saddleOffset: [0, 1.16, -0.06],
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'frost_birch_lichen', labelZh: '霜桦嫩苔', latentBondShift: 22 }],
    dislikedBaitIds: ['charred_chili_jerky'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '竖起纯白双耳轻叩前蹄，朝雪层下掩埋的古旧秘匣吹出白气',
    idleShopBehaviorZh: '安静卧在庭院雪松荫下反刍嫩苔，引来路人驻足赞叹',
    tags: ['pet', 'mount', 'rare_morph', 'snow_stag', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'boreal_stag_mount',
      variantId: 'white_ear_frost_cyan_morph',
      appearanceSignature: 'morph_c9_whiteear_snow_stag_15shade',
      biomeTags: ['boreal_birch_glade', 'subarctic_snowfield'],
      climateTags: ['subarctic', 'temperate_cold'],
      cultureTags: ['concord_emerald_bough'],
      sourceEventTags: ['aurora_glade_rare_sighting', 'quiet_moss_offering'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x1e293b,
        lowerLimb: 0xcbd5e1,
        belly: 0xf8fafc,
        coatBase: 0xbae6fd,
        coatMid: 0x7dd3fc,
        coatDorsal: 0x38bdf8,
        morphSpot: 0xe0f2fe,
        maneCrest: 0xffffff,
        muzzleInnerEar: 0xfbcfe8,
        nose: 0x334155,
        eye: 0x0284c7,
        eyeHighlight: 0xfef9c3,
        tackPad: 0x065f46,
        tackLeather: 0x78350f,
        tackMetal: 0xfacc15,
        tackTrim: 0x34d399,
      };
      sculptSaddledQuadrupedMount(g, pal, { seed });
      // Pure snow-white elongated ears + branching frost-ivory antlers
      g.mirroredBox(5, 17, 18, 6, 20, 19, 0xffffff, CH_COAT);
      g.steppedChain(
        [
          [7, 17, 19, 0],
          [4, 21, 18, 0],
          [3, 24, 16, 0],
        ],
        0xe0f2fe,
        CH_COAT,
        true
      );
      g.mirroredBox(5, 21, 19, 5, 23, 20, 0x93c5fd, CH_COAT);
    },
  }),

  // 2. 银鬃重甲驹
  Object.freeze({
    id: 'c9_pet_silvermane_plate_steed',
    companionRole: 'mount',
    name: '银鬃重甲驹',
    nameEn: 'Silver-Maned Barded Destrier',
    lore: '晨星高地罕见的铁灰云斑良驹，颈披流瀑般银白长鬃，身覆纹银镶边半身马铠与深蓝绒鞍，冲锋步伐沉稳如钟。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.38,
    voxelSizeMeters: 0.09,
    gridDims: [18, 23, 24],
    declaredPrimitives: 94,
    declaredVertices: 3600,
    saddleOffset: [0, 1.19, -0.05],
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'honeyed_oat_cake', labelZh: '蜜烤燕麦饼', latentBondShift: 20 }],
    dislikedBaitIds: ['bitter_bog_root'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'night_camp_bark_watch',
    cueActionZh: '扬起银白长鬃重踏铁蹄长嘶示警，震退夜袭营地的游荡野兽',
    idleShopBehaviorZh: '立于店门拴马桩旁轻甩银尾，披甲英姿为店铺增添威望',
    tags: ['pet', 'mount', 'rare_morph', 'barded_destrier', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'highland_destrier_mount',
      variantId: 'dapple_slate_silvermane_morph',
      appearanceSignature: 'morph_c9_silvermane_plate_steed_15shade',
      biomeTags: ['highland_meadow', 'rolling_pasture'],
      climateTags: ['temperate'],
      cultureTags: ['kingdom_morningstar'],
      sourceEventTags: ['misty_pasture_stray_champion', 'oat_grooming_trial'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x0f172a,
        lowerLimb: 0xe2e8f0,
        belly: 0x94a3b8,
        coatBase: 0x64748b,
        coatMid: 0x475569,
        coatDorsal: 0x334155,
        morphSpot: 0xcbd5e1,
        maneCrest: 0xf8fafc,
        muzzleInnerEar: 0xd1d5db,
        nose: 0x1e293b,
        eye: 0x78350f,
        eyeHighlight: 0xfef08a,
        tackPad: 0x1e3a8a,
        tackLeather: 0x451a03,
        tackMetal: 0xe2e8f0,
        tackTrim: 0xf59e0b,
      };
      sculptSaddledQuadrupedMount(g, pal, { seed });
      // Flowing silver crest mane, veinsilver peytral chest barding & chanfron brow plate
      g.box(8, 13, 15, 9, 20, 18, 0xf8fafc, CH_COAT);
      g.box(4, 8, 16, 13, 12, 18, 0xcbd5e1, CH_TACK);
      g.box(7, 15, 20, 10, 18, 22, 0xe2e8f0, CH_TACK);
      g.box(8, 5, 0, 9, 11, 2, 0xf1f5f9, CH_COAT);
    },
  }),

  // 3. 赤羽疾走禽
  Object.freeze({
    id: 'c9_pet_redplume_swift_strider',
    companionRole: 'mount',
    name: '赤羽疾走禽',
    nameEn: 'Crimson-Plumed Swift Strider',
    lore: '栖息于暖风红土台地的异色大型走禽，颈背层叠赤金渐变硬羽，双足健硕善跨沟壑，配轻巧藤编骑鞍与皮缰。',
    rigCategory: 'biped',
    sizeTier: 'large_beast',
    bodySizeM: 2.18,
    voxelSizeMeters: 0.086,
    gridDims: [18, 24, 24],
    declaredPrimitives: 94,
    declaredVertices: 3600,
    saddleOffset: [0, 1.14, -0.04],
    habitatMedium: 'land',
    dietType: 'omnivore',
    favoriteBaits: [{ itemId: 'sun_dried_melon_seed', labelZh: '日晒甜瓜籽', latentBondShift: 21 }],
    dislikedBaitIds: ['salted_kelp_knot'],
    gaitStyle: 'perch_glide_hop',
    specialtyType: 'combat_feint_distract',
    cueActionZh: '鼓起赤金翼羽疾奔绕侧扬起沙尘，令敌方前排措手不及',
    idleShopBehaviorZh: '在院落里迈着高抬腿碎步巡视，偶尔用弯喙梳理赤金冠羽',
    tags: ['pet', 'mount', 'rare_morph', 'swift_strider_bird', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'mesa_runner_strider_mount',
      variantId: 'crimson_amber_plume_morph',
      appearanceSignature: 'morph_c9_redplume_swift_strider_15shade',
      biomeTags: ['redrock_mesa', 'savanna_scrub'],
      climateTags: ['arid_warm', 'temperate_warm'],
      cultureTags: ['neutral_steppe_nomad_khanate'],
      sourceEventTags: ['redmesa_wind_sprint_encounter', 'melon_seed_taming'],
    }),
    sculpt(g, seed) {
      // Three-toed running talons grounded at y = 0 & muscular scaled shanks
      g.mirroredBox(4, 0, 10, 6, 0, 14, 0x27272a, CH_COAT);
      g.mirroredBox(5, 1, 11, 6, 6, 12, (_ix, iy) => (iy <= 3 ? 0xd97706 : 0xf59e0b), CH_COAT);
      g.mirroredBox(4, 6, 10, 6, 9, 13, 0xb91c1c, CH_COAT);

      // Plump avian body with crimson-vermilion-gold morph plumage
      g.box(4, 7, 7, 13, 13, 16, (ix, iy, iz) => {
        if (iy === 7) return 0xfef3c7;
        if (iy === 13) return 0x7f1d1d;
        const h = morphCellHash(ix, iy, iz, seed);
        if ((ix === 4 || ix === 13) && h % 3 === 0) return 0xfbbf24;
        return iy >= 11 ? 0xdc2626 : 0xea580c;
      }, CH_COAT);

      // Folded wing pinions
      g.mirroredBox(3, 8, 8, 3, 12, 15, (_ix, iy) => (iy === 8 ? 0xfacc15 : 0x991b1b), CH_COAT);

      // Woven rattan & leather riding saddle, stirrups & travel canteen (CH_TACK)
      g.box(4, 11, 9, 13, 14, 13, (ix, iy) => (iy === 14 ? 0x78350f : ix === 4 || ix === 13 ? 0x15803d : 0xb45309), CH_TACK);
      g.mirroredBox(3, 8, 11, 3, 11, 11, 0xe2e8f0, CH_TACK);
      g.box(6, 14, 8, 11, 15, 9, 0x166534, CH_TACK);

      // Tall S-curved feathered neck, crested head, runner beak & eyes (+Z)
      g.box(7, 12, 15, 10, 19, 18, (_ix, iy) => (iy >= 17 ? 0xdc2626 : 0xea580c), CH_COAT);
      g.box(7, 14, 15, 10, 15, 18, 0x78350f, CH_TACK);
      g.box(6, 18, 16, 11, 21, 20, 0xb91c1c, CH_COAT);
      g.box(8, 21, 15, 9, 23, 19, 0xfacc15, CH_COAT);
      g.box(7, 18, 20, 10, 20, 22, 0xf59e0b, CH_COAT);
      g.box(8, 19, 22, 9, 20, 23, 0x451a03, CH_COAT);
      g.mirroredSet(6, 20, 19, 0x065f46, CH_COAT);
      g.mirroredSet(6, 20, 18, 0xfef9c3, CH_COAT);

      // Sweeping crimson-gold tail plumes (-Z)
      g.box(6, 10, 3, 11, 13, 7, 0x991b1b, CH_COAT);
      g.box(7, 12, 0, 10, 15, 4, 0xfbbf24, CH_COAT);
    },
  }),

  // 4. 黑角重甲犀
  Object.freeze({
    id: 'c9_pet_blackhorn_plate_rhino',
    companionRole: 'mount',
    name: '黑角重甲犀',
    nameEn: 'Blackhorn Armored Rhino',
    lore: '铁棘边疆砾石原罕见的玄青褶皮重犀，鼻端耸立乌黑双角且肋覆赭纹厚甲，背设铆铁宽鞍，涉水破障势不可挡。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.68,
    voxelSizeMeters: 0.095,
    gridDims: [20, 20, 26],
    declaredPrimitives: 92,
    declaredVertices: 3700,
    saddleOffset: [0, 1.24, -0.08],
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'sweet_thorn_pumpkin', labelZh: '甜棘南瓜块', latentBondShift: 22 }],
    dislikedBaitIds: ['sour_fermented_fish'],
    gaitStyle: 'waddle_scurry',
    specialtyType: 'night_camp_bark_watch',
    cueActionZh: '低垂乌黑双角稳踏地面发出闷雷鼻息，令觊觎营地的盗匪望而却步',
    idleShopBehaviorZh: '趴在货栈空地晒太阳打呼，犹如一座令人安心的重甲堡垒',
    tags: ['pet', 'mount', 'rare_morph', 'blackhorn_rhino', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 4,
      familyId: 'armored_rhino_mount',
      variantId: 'obsidian_horn_slate_ochre_morph',
      appearanceSignature: 'morph_c9_blackhorn_plate_rhino_15shade',
      biomeTags: ['gravel_steppe', 'thorn_scrubland'],
      climateTags: ['semi_arid', 'temperate'],
      cultureTags: ['marches_ironthorn'],
      sourceEventTags: ['duststorm_oasis_wallow', 'pumpkin_trough_trust'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x09090b,
        lowerLimb: 0x27272a,
        belly: 0x71717a,
        coatBase: 0x3f3f46,
        coatMid: 0x52525b,
        coatDorsal: 0x18181b,
        morphSpot: 0xb45309,
        maneCrest: 0x9ca3af,
        muzzleInnerEar: 0x64748b,
        nose: 0x09090b,
        eye: 0xd97706,
        eyeHighlight: 0xfef3c7,
        tackPad: 0x7f1d1d,
        tackLeather: 0x451a03,
        tackMetal: 0xd4d4d8,
        tackTrim: 0xea580c,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        legX: 4,
        torsoY0: 5,
        torsoY1: 12,
        torsoZ0: 4,
        torsoZ1: 18,
        headY0: 8,
        headY1: 13,
        seed,
      });
      // Overlapping natural armor folds + massive twin black keratin nasal horns (+Z)
      g.mirroredBox(2, 6, 6, 3, 12, 9, 0x27272a, CH_COAT);
      g.mirroredBox(2, 6, 14, 3, 12, 17, 0x27272a, CH_COAT);
      g.box(8, 11, 23, 11, 16, 25, 0x09090b, CH_COAT);
      g.box(8, 11, 21, 11, 14, 22, 0x1e293b, CH_COAT);
    },
  }),

  // 5. 星斑高地牛
  Object.freeze({
    id: 'c9_pet_starspot_highland_yak',
    companionRole: 'mount',
    name: '星斑高地牛',
    nameEn: 'Star-Dappled Highland Yak',
    lore: '云岭草甸稀有的深褐星斑长毛牦牛，腹侧垂毛点缀碎银白斑，双角宽阔微弯，配羊毛织毯宽鞍与铜壶挂架。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.46,
    voxelSizeMeters: 0.092,
    gridDims: [20, 21, 24],
    declaredPrimitives: 92,
    declaredVertices: 3600,
    saddleOffset: [0, 1.22, -0.06],
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'salted_barley_mash', labelZh: '盐拌青稞团', latentBondShift: 19 }],
    dislikedBaitIds: ['raw_squid_tentacle'],
    gaitStyle: 'waddle_scurry',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '用宽鼻拨开冻土草根喷出热气，拱出深埋山坡的草药与物资箱',
    idleShopBehaviorZh: '慢悠悠嚼着干草晃动颈下铜铃，厚实长毛吸引孩童轻轻依偎',
    tags: ['pet', 'mount', 'rare_morph', 'highland_yak', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 2,
      familyId: 'alpine_yak_mount',
      variantId: 'umber_starspot_shag_morph',
      appearanceSignature: 'morph_c9_starspot_highland_yak_15shade',
      biomeTags: ['alpine_pasture', 'windswept_plateau'],
      climateTags: ['alpine_cold', 'temperate_cold'],
      cultureTags: ['neutral_astral_monastic_order', 'neutral_steppe_nomad_khanate'],
      sourceEventTags: ['high_pass_blizzard_shelter', 'warm_barley_feeding'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x1c1917,
        lowerLimb: 0x44403c,
        belly: 0x292524,
        coatBase: 0x451a03,
        coatMid: 0x78350f,
        coatDorsal: 0x3f2305,
        morphSpot: 0xf8fafc,
        maneCrest: 0xe7e5e4,
        muzzleInnerEar: 0xa8a29e,
        nose: 0x1c1917,
        eye: 0x0f172a,
        eyeHighlight: 0xfef9c3,
        tackPad: 0xb91c1c,
        tackLeather: 0x713f12,
        tackMetal: 0xf59e0b,
        tackTrim: 0x0284c7,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        legX: 4,
        torsoY0: 5,
        torsoY1: 12,
        headY0: 10,
        headY1: 15,
        seed,
      });
      // Hanging starry-dappled shag skirt & sweeping wide curved yak horns
      g.mirroredBox(2, 3, 5, 3, 8, 16, (_ix, iy, iz) => ((iy + iz) % 4 === 0 ? 0xf8fafc : 0x292524), CH_COAT);
      g.mirroredBox(3, 14, 18, 7, 16, 19, 0xe7e5e4, CH_COAT);
      g.mirroredBox(2, 16, 19, 3, 19, 20, 0xfef3c7, CH_COAT);
    },
  }),

  // 6. 霜蓝披毛狼
  Object.freeze({
    id: 'c9_pet_frostblue_mane_wolf',
    companionRole: 'mount',
    name: '霜蓝披毛狼',
    nameEn: 'Frost-Blue Shaggy Direwolf',
    lore: '北境雪林极罕见的霜蓝渐变巨型林狼，肩颈披覆银蓝厚密围鬃，琥珀双瞳敏锐机警，配软毛猎鞍与骨扣胸带。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.08,
    voxelSizeMeters: 0.084,
    gridDims: [18, 20, 24],
    declaredPrimitives: 94,
    declaredVertices: 3600,
    saddleOffset: [0, 1.02, -0.05],
    habitatMedium: 'land',
    dietType: 'carnivore',
    favoriteBaits: [{ itemId: 'smoked_venison_rib', labelZh: '烟熏鹿肋条', latentBondShift: 24 }],
    dislikedBaitIds: ['pickled_turnip_slice'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'night_camp_bark_watch',
    cueActionZh: '竖起霜蓝颈鬃朝暗处低吼示警，牢牢护住篝火营地周界',
    idleShopBehaviorZh: '安静伏在门廊厚垫上眯眼假寐，夜间任何窃贼都不敢靠近半步',
    tags: ['pet', 'mount', 'rare_morph', 'frostblue_wolf', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 4,
      familyId: 'boreal_direwolf_mount',
      variantId: 'frost_blue_silver_ruff_morph',
      appearanceSignature: 'morph_c9_frostblue_mane_wolf_15shade',
      biomeTags: ['taiga_snow_forest', 'frozen_ridge'],
      climateTags: ['subarctic', 'alpine_cold'],
      cultureTags: ['marches_ironthorn'],
      sourceEventTags: ['lone_wolf_snare_rescue', 'venison_campfire_bond'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x0f172a,
        lowerLimb: 0xe2e8f0,
        belly: 0xf1f5f9,
        coatBase: 0x3b82f6,
        coatMid: 0x1d4ed8,
        coatDorsal: 0x1e3a8a,
        morphSpot: 0x93c5fd,
        maneCrest: 0xe0f2fe,
        muzzleInnerEar: 0xcbd5e1,
        nose: 0x09090b,
        eye: 0xf59e0b,
        eyeHighlight: 0xfef9c3,
        tackPad: 0x334155,
        tackLeather: 0x78350f,
        tackMetal: 0xfef3c7,
        tackTrim: 0x38bdf8,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        torsoY0: 5,
        torsoY1: 11,
        headY0: 11,
        headY1: 15,
        seed,
      });
      // Thick frost-silver shoulder mane ruff & bushy trailing wolf brush tail
      g.box(3, 8, 14, 14, 14, 18, (_ix, iy) => (iy >= 12 ? 0xe0f2fe : 0x60a5fa), CH_COAT);
      g.box(7, 5, 0, 10, 9, 3, (_ix, iy) => (iy <= 6 ? 0xf8fafc : 0x1d4ed8), CH_COAT);
    },
  }),

  // 7. 铜甲机巧驹
  Object.freeze({
    id: 'c9_pet_copperplate_gear_steed',
    companionRole: 'mount',
    name: '铜甲机巧驹',
    nameEn: 'Copper-Clad Clockwork Steed',
    lore: '铜砧工坊秘藏的青铜鎏金异色发条良驹，关节咬合精密齿簧且胸嵌蓝晶炉芯，配减震软革骑鞍，长途跋涉不知疲倦。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.28,
    voxelSizeMeters: 0.088,
    gridDims: [18, 22, 24],
    declaredPrimitives: 94,
    declaredVertices: 3600,
    saddleOffset: [0, 1.15, -0.05],
    habitatMedium: 'land',
    dietType: 'omnivore',
    favoriteBaits: [{ itemId: 'refined_clockwork_grease', labelZh: '精炼机巧润滑脂', latentBondShift: 22 }],
    dislikedBaitIds: ['corrosive_brine_sludge'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'combat_feint_distract',
    cueActionZh: '喷出两股温热白汽踏步旋身，铜甲铿锵鸣响吸引敌群注意',
    idleShopBehaviorZh: '保持标准站姿立于工坊橱窗前，胸前蓝晶微光规律明灭',
    tags: ['pet', 'mount', 'rare_morph', 'clockwork_steed', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 4,
      familyId: 'clockwork_automaton_mount',
      variantId: 'verdigris_burnished_copper_morph',
      appearanceSignature: 'morph_c9_copperplate_gear_steed_15shade',
      biomeTags: ['foundry_railyard', 'clockwork_ruins'],
      climateTags: ['temperate', 'subterranean'],
      cultureTags: ['commonwealth_copperanvil', 'neutral_clockwork_relic_expedition'],
      sourceEventTags: ['dormant_workshop_mainspring_repair', 'precision_oil_calibration'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x27272a,
        lowerLimb: 0x52525b,
        belly: 0x78350f,
        coatBase: 0xb45309,
        coatMid: 0xd97706,
        coatDorsal: 0x92400e,
        morphSpot: 0x2dd4bf,
        maneCrest: 0xfbbf24,
        muzzleInnerEar: 0xd4d4d8,
        nose: 0x18181b,
        eye: 0x38bdf8,
        eyeHighlight: 0xe0f2fe,
        tackPad: 0x7c2d12,
        tackLeather: 0x3f1d0b,
        tackMetal: 0xfacc15,
        tackTrim: 0x14b8a6,
      };
      sculptSaddledQuadrupedMount(g, pal, { seed });
      // Chest mana-furnace louver glow + brass shoulder gear plates + twin dorsal exhaust stacks
      g.box(7, 8, 17, 10, 10, 18, 0x38bdf8, CH_COAT);
      g.mirroredBox(3, 8, 13, 3, 11, 16, 0xfbbf24, CH_COAT);
      g.mirroredBox(6, 13, 5, 6, 15, 6, 0x52525b, CH_TACK);
    },
  }),

  // 8. 珊瑚海湾驼
  Object.freeze({
    id: 'c9_pet_coral_bay_camel',
    companionRole: 'mount',
    name: '珊瑚海湾驼',
    nameEn: 'Coral-Tinted Bay Camel',
    lore: '灰港南岸盐沼滩涂孕育的粉珊瑚色海湾单峰驼，蹄掌宽厚善踏潮湿浅滩，鞍侧悬挂彩贝水囊与防潮帆布包。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.44,
    voxelSizeMeters: 0.092,
    gridDims: [18, 24, 24],
    declaredPrimitives: 92,
    declaredVertices: 3600,
    saddleOffset: [0, 1.32, -0.06],
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'crisp_sea_glasswort', labelZh: '鲜脆海蓬草', latentBondShift: 20 }],
    dislikedBaitIds: ['smoked_lard_chunk'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '沿着退潮沙洲嗅出浪沙掩埋的漂流木箱，前膝微屈示意挖掘',
    idleShopBehaviorZh: '眯着长睫毛卧在海风凉棚下慢嚼盐草，鞍旁彩贝随风轻响',
    tags: ['pet', 'mount', 'rare_morph', 'coral_bay_camel', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 2,
      familyId: 'coastal_camel_mount',
      variantId: 'coral_rose_seafoam_morph',
      appearanceSignature: 'morph_c9_coral_bay_camel_15shade',
      biomeTags: ['coastal_saltmarsh', 'tidal_sandbar'],
      climateTags: ['coastal_humid', 'temperate_warm'],
      cultureTags: ['kingdom_greyharbor_south'],
      sourceEventTags: ['low_tide_sandbar_encounter', 'glasswort_forage_gift'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x475569,
        lowerLimb: 0xfecdd3,
        belly: 0xfff1f2,
        coatBase: 0xfda4af,
        coatMid: 0xfb7185,
        coatDorsal: 0xe11d48,
        morphSpot: 0x99f6e4,
        maneCrest: 0xfef3c7,
        muzzleInnerEar: 0xfce7f3,
        nose: 0x4c0519,
        eye: 0x0f766e,
        eyeHighlight: 0xfef9c3,
        tackPad: 0x0d9488,
        tackLeather: 0x78350f,
        tackMetal: 0xfbbf24,
        tackTrim: 0x38bdf8,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        torsoY0: 7,
        torsoY1: 13,
        headY0: 15,
        headY1: 19,
        seed,
      });
      // Elevated coastal camel hump framed by split riding saddle & shell water-flasks
      g.box(6, 13, 9, 11, 16, 13, 0xfb7185, CH_COAT);
      g.mirroredBox(3, 10, 9, 3, 13, 12, 0x38bdf8, CH_TACK);
    },
  }),

  // 9. 翠鞍林间麋
  Object.freeze({
    id: 'c9_pet_jadesaddle_grove_elk',
    companionRole: 'mount',
    name: '翠鞍林间麋',
    nameEn: 'Jade-Saddled Grove Moose',
    lore: '古树密林深处的苔绿棕纹异色巨麋，宽大掌状鹿角沾带晨露嫩芽，背负翠叶压花藤革骑鞍，穿林跨溪稳健自如。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.58,
    voxelSizeMeters: 0.094,
    gridDims: [20, 24, 24],
    declaredPrimitives: 94,
    declaredVertices: 3650,
    saddleOffset: [0, 1.26, -0.06],
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'dew_willow_shoots', labelZh: '晨露柳嫩枝', latentBondShift: 21 }],
    dislikedBaitIds: ['spicy_cinder_pepper'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '低头轻嗅潮湿腐叶层，用宽阔掌角拨开荆棘显露林间秘藏',
    idleShopBehaviorZh: '安静站在花圃外侧乘凉，宽角上偶尔停落歇脚的小巧林鸟',
    tags: ['pet', 'mount', 'rare_morph', 'grove_moose', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'forest_moose_mount',
      variantId: 'moss_dapple_umber_morph',
      appearanceSignature: 'morph_c9_jadesaddle_grove_elk_15shade',
      biomeTags: ['ancient_temperate_forest', 'mossy_riverbank'],
      climateTags: ['temperate_humid'],
      cultureTags: ['concord_emerald_bough'],
      sourceEventTags: ['emerald_spring_drinking_glade', 'willow_shoot_taming'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x1c1917,
        lowerLimb: 0xa8a29e,
        belly: 0xd6d3d1,
        coatBase: 0x57534e,
        coatMid: 0x3f6212,
        coatDorsal: 0x14532d,
        morphSpot: 0x84cc16,
        maneCrest: 0x365314,
        muzzleInnerEar: 0x78716c,
        nose: 0x1c1917,
        eye: 0x15803d,
        eyeHighlight: 0xfef9c3,
        tackPad: 0x059669,
        tackLeather: 0x713f12,
        tackMetal: 0xfacc15,
        tackTrim: 0x6ee7b7,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        legX: 4,
        torsoY0: 7,
        torsoY1: 13,
        headY0: 14,
        headY1: 18,
        seed,
      });
      // Broad palmate moose antler paddles & throat dewlap bell
      g.mirroredBox(1, 18, 17, 6, 22, 20, (_ix, iy) => (iy === 22 ? 0xbef264 : 0xe7e5e4), CH_COAT);
      g.box(9, 11, 18, 10, 14, 20, 0x365314, CH_COAT);
    },
  }),

  // 10. 金纹沙海驼
  Object.freeze({
    id: 'c9_pet_goldstripe_dune_camel',
    companionRole: 'mount',
    name: '金纹沙海驼',
    nameEn: 'Gold-Striped Dune Dromedary',
    lore: '大漠深处罕见的金纹琥珀毛色骏驼，背脊至胁腹流淌灿金涟漪条纹，配红蓝织锦遮阳高鞍，烈日行军耐力卓绝。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.52,
    voxelSizeMeters: 0.094,
    gridDims: [18, 24, 24],
    declaredPrimitives: 92,
    declaredVertices: 3600,
    saddleOffset: [0, 1.34, -0.06],
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'oasis_sweet_date', labelZh: '绿洲蜜枣干', latentBondShift: 21 }],
    dislikedBaitIds: ['raw_river_clam'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'night_camp_bark_watch',
    cueActionZh: '迎着夜风昂首喷鼻轻鸣，提前察觉沙丘背风处潜伏的动静',
    idleShopBehaviorZh: '盘腿卧在商铺遮阳篷下闭目养神，金纹毛色在阳光下熠熠生辉',
    tags: ['pet', 'mount', 'rare_morph', 'goldstripe_camel', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'desert_dromedary_mount',
      variantId: 'amber_gold_ripple_stripe_morph',
      appearanceSignature: 'morph_c9_goldstripe_dune_camel_15shade',
      biomeTags: ['golden_erg_desert', 'desert_oasis'],
      climateTags: ['arid_hot'],
      cultureTags: ['neutral_steppe_nomad_khanate', 'kingdom_greyharbor_south'],
      sourceEventTags: ['mirage_oasis_caravan_stray', 'sweet_date_handfeeding'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x451a03,
        lowerLimb: 0xfde68a,
        belly: 0xfef3c7,
        coatBase: 0xd97706,
        coatMid: 0xf59e0b,
        coatDorsal: 0x92400e,
        morphSpot: 0xfacc15,
        maneCrest: 0xfef08a,
        muzzleInnerEar: 0xfcd34d,
        nose: 0x292524,
        eye: 0x78350f,
        eyeHighlight: 0xffffff,
        tackPad: 0x991b1b,
        tackLeather: 0x451a03,
        tackMetal: 0xfbbf24,
        tackTrim: 0x1d4ed8,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        torsoY0: 7,
        torsoY1: 13,
        headY0: 15,
        headY1: 19,
        seed,
      });
      // Twin golden-striped desert humps cradling deep nomad saddle & brass-studded packs
      g.box(6, 13, 6, 11, 16, 8, 0xf59e0b, CH_COAT);
      g.box(6, 13, 13, 11, 16, 15, 0xfacc15, CH_COAT);
      g.mirroredBox(3, 10, 9, 3, 13, 12, 0x1d4ed8, CH_TACK);
    },
  }),

  // 11. 灰帆双鞍骡
  Object.freeze({
    id: 'c9_pet_greysail_twinsaddle_mule',
    companionRole: 'mount',
    name: '灰帆双鞍骡',
    nameEn: 'Greysail Twin-Saddle Mule',
    lore: '自由港商道偶遇的银灰十字背纹健骡，四蹄雪白踏石不滑，背设骑乘与货架一体双鞍及灰帆防雨布，负重涉险最可靠。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.04,
    voxelSizeMeters: 0.084,
    gridDims: [18, 22, 24],
    declaredPrimitives: 92,
    declaredVertices: 3550,
    saddleOffset: [0, 1.08, 0.02],
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'crisp_orchard_carrot', labelZh: '脆甜果园胡萝卜', latentBondShift: 20 }],
    dislikedBaitIds: ['rancid_tallow'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '转动长耳停在山道石缝前轻刨前蹄，指出旧商队遗落的藏货点',
    idleShopBehaviorZh: '乖巧站在货栈门边任伙计整理帆布包，偶尔抖动长耳驱赶飞虫',
    tags: ['pet', 'mount', 'rare_morph', 'greysail_mule', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 2,
      familyId: 'caravan_pack_mule_mount',
      variantId: 'silver_dun_cross_stripe_morph',
      appearanceSignature: 'morph_c9_greysail_twinsaddle_mule_15shade',
      biomeTags: ['coastal_trade_road', 'mountain_switchback'],
      climateTags: ['temperate', 'coastal_humid'],
      cultureTags: ['kingdom_greyharbor_south', 'commonwealth_copperanvil'],
      sourceEventTags: ['broken_axle_merchant_gift', 'orchard_carrot_reward'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x1e293b,
        lowerLimb: 0xf8fafc,
        belly: 0xe2e8f0,
        coatBase: 0x94a3b8,
        coatMid: 0x64748b,
        coatDorsal: 0x334155,
        morphSpot: 0xcbd5e1,
        maneCrest: 0x475569,
        muzzleInnerEar: 0xf1f5f9,
        nose: 0x0f172a,
        eye: 0x451a03,
        eyeHighlight: 0xfef9c3,
        tackPad: 0x475569,
        tackLeather: 0x78350f,
        tackMetal: 0xfbbf24,
        tackTrim: 0x0284c7,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        torsoY0: 6,
        torsoY1: 12,
        headY0: 13,
        headY1: 17,
        seed,
      });
      // Tall expressive mule ears + twin canvas pannier packs flanking the rear saddle
      g.mirroredBox(5, 17, 18, 6, 21, 19, 0x64748b, CH_COAT);
      g.mirroredBox(2, 9, 5, 3, 13, 9, 0xcbd5e1, CH_TACK);
    },
  }),

  // 12. 幽晶地底蜥
  Object.freeze({
    id: 'c9_pet_gloomcrystal_cavern_lizard',
    companionRole: 'mount',
    name: '幽晶地底蜥',
    nameEn: 'Gloom-Crystal Cavern Riding Lizard',
    lore: '深井萤石溶洞驯化的紫青异色骑乘岩蜥，背脊生有微光萤晶鳞簇，指爪吸盘善爬湿滑陡壁，配探洞提灯皮鞍。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.34,
    voxelSizeMeters: 0.088,
    gridDims: [20, 18, 26],
    declaredPrimitives: 94,
    declaredVertices: 3650,
    saddleOffset: [0, 0.88, -0.04],
    habitatMedium: 'land',
    dietType: 'insectivore',
    favoriteBaits: [{ itemId: 'glowcap_cave_cricket', labelZh: '萤盖洞穴蟋蟀', latentBondShift: 22 }],
    dislikedBaitIds: ['frozen_iceberry'],
    gaitStyle: 'waddle_scurry',
    specialtyType: 'rodent_and_fish_catch',
    cueActionZh: '吐出分叉蓝舌迅捷卷走暗处毒虫与害鼠，背晶微光映亮狭窄岩道',
    idleShopBehaviorZh: '贴着石墙阴凉处安静匍匐，背脊幽蓝晶鳞替夜间库房提供柔光',
    tags: ['pet', 'mount', 'rare_morph', 'cavern_lizard', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'subterranean_gecko_lizard_mount',
      variantId: 'fluorite_indigo_teal_morph',
      appearanceSignature: 'morph_c9_gloomcrystal_cavern_lizard_15shade',
      biomeTags: ['fluorite_grotto', 'subterranean_karst'],
      climateTags: ['subterranean'],
      cultureTags: ['commonwealth_copperanvil', 'neutral_mistfen_apothecary_coven'],
      sourceEventTags: ['deepwell_miner_lantern_rescue', 'cave_cricket_taming'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x2dd4bf,
        lowerLimb: 0x0f766e,
        belly: 0xccfbf1,
        coatBase: 0x312e81,
        coatMid: 0x4338ca,
        coatDorsal: 0x1e1b4b,
        morphSpot: 0x38bdf8,
        maneCrest: 0xa855f7,
        muzzleInnerEar: 0x818cf8,
        nose: 0x0f172a,
        eye: 0xfacc15,
        eyeHighlight: 0xffffff,
        tackPad: 0x115e59,
        tackLeather: 0x451a03,
        tackMetal: 0xfbbf24,
        tackTrim: 0xf97316,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        legX: 3,
        torsoY0: 3,
        torsoY1: 8,
        torsoZ0: 6,
        torsoZ1: 18,
        headY0: 6,
        headY1: 10,
        seed,
      });
      // Fluorite dorsal crystal spines ahead/behind saddle & long banded lizard tail (-Z)
      g.dorsalSpines(9, 10, 9, 14, 18, 2, 3, 0x6366f1, 0x2dd4bf, CH_COAT);
      g.box(8, 3, 0, 11, 6, 6, (_ix, _iy, iz) => (iz % 2 === 0 ? 0x312e81 : 0x2dd4bf), CH_COAT);
    },
  }),

  // 13. 琥珀滑翔兽
  Object.freeze({
    id: 'c9_pet_amber_glider_beast',
    companionRole: 'mount',
    name: '琥珀滑翔兽',
    nameEn: 'Amber-Membrane Glider Beast',
    lore: '巨木冠层偶见的金琥珀翼膜大型飞鼯兽，四肢间连有半透暖金皮翼，配轻革流线胸鞍，可自高坡御风长距滑翔。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.12,
    voxelSizeMeters: 0.085,
    gridDims: [22, 18, 24],
    declaredPrimitives: 94,
    declaredVertices: 3650,
    saddleOffset: [0, 0.92, -0.03],
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'amber_pine_nut_cluster', labelZh: '琥珀松子球', latentBondShift: 23 }],
    dislikedBaitIds: ['charred_bone_meal'],
    gaitStyle: 'padded_feline_prowl',
    specialtyType: 'combat_feint_distract',
    cueActionZh: '舒展两侧暖金皮翼自高处掠风滑降，扰乱敌阵视线并稳稳落地',
    idleShopBehaviorZh: '收拢皮翼抱住木梁横杆打盹，蓬松扁尾垂下随风轻晃',
    tags: ['pet', 'mount', 'rare_morph', 'amber_glider', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 4,
      familyId: 'canopy_glider_beast_mount',
      variantId: 'golden_amber_patagium_morph',
      appearanceSignature: 'morph_c9_amber_glider_beast_15shade',
      biomeTags: ['giant_redwood_canopy', 'cloud_forest_ridge'],
      climateTags: ['temperate_humid', 'temperate_warm'],
      cultureTags: ['concord_emerald_bough'],
      sourceEventTags: ['high_canopy_gale_rescue', 'pine_nut_resin_feast'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x451a03,
        lowerLimb: 0x92400e,
        belly: 0xfef3c7,
        coatBase: 0xd97706,
        coatMid: 0xf59e0b,
        coatDorsal: 0x78350f,
        morphSpot: 0xfde047,
        maneCrest: 0xfffbeb,
        muzzleInnerEar: 0xfde68a,
        nose: 0x292524,
        eye: 0x1e293b,
        eyeHighlight: 0xffffff,
        tackPad: 0x065f46,
        tackLeather: 0x713f12,
        tackMetal: 0xfacc15,
        tackTrim: 0x34d399,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        legX: 5,
        torsoY0: 4,
        torsoY1: 10,
        headY0: 9,
        headY1: 13,
        seed,
      });
      // Translucent amber gliding patagium folds stretching along both flanks + wide rudder tail
      g.mirroredBox(1, 6, 6, 4, 8, 15, (ix) => (ix === 1 ? 0xfef08a : 0xf59e0b), CH_COAT);
      g.box(7, 5, 0, 14, 7, 4, 0xb45309, CH_COAT);
    },
  }),

  // 14. 赤鬃攀岩羊
  Object.freeze({
    id: 'c9_pet_redmane_crag_ram',
    companionRole: 'mount',
    name: '赤鬃攀岩羊',
    nameEn: 'Red-Maned Crag Bighorn',
    lore: '断崖火成岩带特有的赤铜长鬃巨角岩羊，螺旋盘角粗壮如锤，蹄底具防滑软垫，配登山铆扣皮鞍，峭壁如履平地。',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 1.98,
    voxelSizeMeters: 0.084,
    gridDims: [18, 22, 24],
    declaredPrimitives: 94,
    declaredVertices: 3600,
    saddleOffset: [0, 1.06, -0.05],
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'crag_mineral_salt_lick', labelZh: '岩壁矿盐砖', latentBondShift: 20 }],
    dislikedBaitIds: ['bog_slime_jelly'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'combat_feint_distract',
    cueActionZh: '压低粗壮螺旋盘角蹬岩突进，以沉重头槌顶退拦路强敌',
    idleShopBehaviorZh: '跃上庭院假山最高处昂首远眺，赤铜胸鬃在风中格外醒目',
    tags: ['pet', 'mount', 'rare_morph', 'crag_bighorn_ram', 'saddle_mount'],
    discoverySpec: Object.freeze({
      rarityTier: 2,
      familyId: 'mountain_bighorn_mount',
      variantId: 'copper_redmane_basalt_morph',
      appearanceSignature: 'morph_c9_redmane_crag_ram_15shade',
      biomeTags: ['basalt_crag_cliff', 'alpine_scree'],
      climateTags: ['alpine_cold', 'semi_arid'],
      cultureTags: ['commonwealth_copperanvil', 'marches_ironthorn'],
      sourceEventTags: ['cliff_ledge_salt_vein_meeting', 'mineral_brick_offering'],
    }),
    sculpt(g, seed) {
      const pal = {
        hoofClaw: 0x18181b,
        lowerLimb: 0x52525b,
        belly: 0xfef2f2,
        coatBase: 0x78716c,
        coatMid: 0x57534e,
        coatDorsal: 0x292524,
        morphSpot: 0xdc2626,
        maneCrest: 0xb91c1c,
        muzzleInnerEar: 0xd6d3d1,
        nose: 0x1c1917,
        eye: 0xf59e0b,
        eyeHighlight: 0xfef9c3,
        tackPad: 0x1e3a8a,
        tackLeather: 0x451a03,
        tackMetal: 0xfbbf24,
        tackTrim: 0xef4444,
      };
      sculptSaddledQuadrupedMount(g, pal, {
        torsoY0: 6,
        torsoY1: 12,
        headY0: 13,
        headY1: 17,
        seed,
      });
      // Crimson chest beard/mane + thick stepped angular bighorn ram curls
      g.box(6, 7, 16, 11, 13, 19, 0xb91c1c, CH_COAT);
      g.mirroredBox(3, 14, 17, 5, 19, 20, (_ix, iy) => (iy >= 18 ? 0xd6d3d1 : 0x78350f), CH_COAT);
    },
  }),
]);
