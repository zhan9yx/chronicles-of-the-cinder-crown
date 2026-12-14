/**
 * @file src/content/packs/pets/rare_color_morph_companions/rareMountSpecs.js
 * 14 V2-Sculpted Rare Color-Morph & Hidden-Encounter Riding Mounts (`companionRole: 'mount'`,
 * `category: 'pet'`, `baseClass: 'TameablePetArchetypeBase'`, `sizeTier: 'large_beast'`).
 *
 * Every mount is sculpted at fine `0.042-0.050m` micro-voxel resolution using `VoxelCraftGrid`
 * organic primitives (`sculptTaperedSpine`, `mirroredSpine`, `mirroredMembrane`) + 26-neighbor
 * Baked Vertex AO, preserving 100% of V1 contracts, names, lores, sockets, and `discoveryMeta`.
 */

import {
  CH_COAT,
  CH_TACK,
  lerpColorHex,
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
    voxelSizeMeters: 0.045,
    gridDims: [34, 52, 50],
    sculptScale: 0.59,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.315, y: 0, z: -0.5625 }), max: Object.freeze({ x: 0.315, y: 1.395, z: 0.5625 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4600,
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
    sculpt(g) {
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
      sculptSaddledQuadrupedMount(g, pal, {
        legSpread: 4.8,
        torsoRx: 5.4,
        torsoRy: 5.0,
        hipY: 20,
        shoulderY: 21,
        bellyY: 16,
        neckTopY: 34,
        headZ: 38,
        defaultEars: false,
      });
      const cx = g.midX;
      // Elongated snow-white cervine ears with pale rose inner hollows
      g.mirroredSpine(
        [
          { x: cx - 2.4, y: 35.5, z: 37.0, rx: 1.3, ry: 1.3, rz: 1.1, color: 0xffffff },
          { x: cx - 6.2, y: 40.5, z: 36.2, rx: 0.75, ry: 1.2, rz: 0.8, color: 0xffffff },
        ],
        { channel: CH_COAT, stepsPerSeg: 14 }
      );
      g.mirroredEllipsoid(cx - 3.6, 37.5, 36.6, 1.1, 1.1, 1.1, 0xfbcfe8, CH_COAT);
      // Multi-tined frost-crystal stag antlers (main beam + brow tine + royal crown tines)
      g.mirroredSpine(
        [
          { x: cx - 1.8, y: 36.5, z: 37.5, r: 1.35, color: 0xe0f2fe },
          { x: cx - 5.5, y: 42.0, z: 35.0, r: 1.15, color: 0xbae6fd },
          { x: cx - 8.2, y: 46.5, z: 31.8, r: 0.95, color: 0x93c5fd },
          { x: cx - 6.8, y: 50.0, z: 34.0, r: 0.65, color: 0xffffff },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
      // Brow tines curving forward
      g.mirroredSpine(
        [
          { x: cx - 4.2, y: 40.2, z: 36.0, r: 0.95, color: 0xbae6fd },
          { x: cx - 5.0, y: 42.8, z: 40.2, r: 0.65, color: 0xffffff },
        ],
        { channel: CH_COAT, stepsPerSeg: 12 }
      );
      // Upper crown tines
      g.mirroredSpine(
        [
          { x: cx - 7.4, y: 45.2, z: 33.0, r: 0.85, color: 0x93c5fd },
          { x: cx - 10.2, y: 49.0, z: 30.0, r: 0.6, color: 0xe0f2fe },
        ],
        { channel: CH_COAT, stepsPerSeg: 12 }
      );
      // Fluffy snow-white throat ruff
      g.ellipsoid(cx, 25, 36.5, 3.2, 4.4, 2.8, 0xffffff, CH_COAT);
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
    voxelSizeMeters: 0.046,
    gridDims: [34, 48, 52],
    sculptScale: 0.59,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.23, y: 0, z: -0.598 }), max: Object.freeze({ x: 0.23, y: 1.15, z: 0.598 }) }),
    declaredPrimitives: 98,
    declaredVertices: 4050,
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
    sculpt(g) {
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
      sculptSaddledQuadrupedMount(g, pal, {
        legSpread: 5.2,
        torsoRx: 6.2,
        torsoRy: 5.8,
        hipY: 20,
        shoulderY: 21,
        bellyY: 16,
        neckTopY: 35,
        headZ: 40,
      });
      const cx = g.midX;
      // Cascading silver-white waterfall mane locks draping down left & right neck
      g.mirroredMembrane(
        { x: cx - 1.5, y: 37, z: 38 },
        { x: cx - 5.2, y: 27, z: 35 },
        { x: cx - 1.8, y: 26, z: 30 },
        { channel: CH_COAT, thickness: 1, steps: 26, color: 0xf8fafc, edgeColor: 0xe2e8f0 }
      );
      // Veinsilver fluted peytral chest barding + croup crupper plates + chanfron brow armor (CH_TACK)
      g.sculptTaperedSpine(
        [
          { x: cx - 6.6, y: 22, z: 30, rx: 1.4, ry: 3.4, rz: 2.2, color: 0xcbd5e1 },
          { x: cx, y: 20.5, z: 38.2, rx: 4.8, ry: 3.8, rz: 1.8, color: 0xe2e8f0 },
          { x: cx + 6.6, y: 22, z: 30, rx: 1.4, ry: 3.4, rz: 2.2, color: 0xcbd5e1 },
        ],
        { channel: CH_TACK, stepsPerSeg: 16 }
      );
      g.sculptTaperedSpine(
        [
          { x: cx, y: 36.8, z: 40.0, rx: 2.6, ry: 1.4, rz: 2.0, color: 0xe2e8f0 },
          { x: cx, y: 33.4, z: 45.2, rx: 1.6, ry: 1.1, rz: 2.0, color: 0xf59e0b },
        ],
        { channel: CH_TACK, stepsPerSeg: 12 }
      );
      // Croup flank tassets
      g.mirroredMembrane(
        { x: cx - 6.2, y: 23, z: 16 },
        { x: cx - 6.8, y: 17, z: 13 },
        { x: cx - 5.8, y: 17, z: 19 },
        { channel: CH_TACK, thickness: 1, steps: 20, color: 0x1e3a8a, edgeColor: 0xf59e0b }
      );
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
    voxelSizeMeters: 0.044,
    gridDims: [34, 50, 50],
    sculptScale: 0.62,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.242, y: 0, z: -0.594 }), max: Object.freeze({ x: 0.242, y: 1.32, z: 0.594 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4750,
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
    sculpt(g) {
      const cx = g.midX;
      const legX = cx - 4.8;
      // Grounded 3-toed running talons + reverse-hock avian drumstick legs
      g.mirroredBox(Math.round(legX - 2), 0, 21, Math.round(legX + 1), 1, 28, 0x27272a, CH_COAT);
      g.mirroredSpine(
        [
          { x: legX - 0.3, y: 1.2, z: 24.5, r: 1.5, color: 0xd97706 },
          { x: legX - 0.4, y: 10.0, z: 21.0, r: 1.65, color: 0xf59e0b },
          { x: legX, y: 18.5, z: 24.0, rx: 2.8, ry: 3.4, rz: 3.2, color: 0xb91c1c },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
      // Streamlined feathered runner body
      g.sculptTaperedSpine(
        [
          { x: cx, y: 22.0, z: 14.0, rx: 4.8, ry: 4.4, rz: 4.2, color: 0x991b1b },
          { x: cx, y: 22.5, z: 23.5, rx: 6.8, ry: 6.2, rz: 6.2, color: 0xdc2626 },
          { x: cx, y: 24.0, z: 31.5, rx: 5.4, ry: 5.4, rz: 4.8, color: 0xea580c },
        ],
        {
          channel: CH_COAT,
          stepsPerSeg: 20,
          colorFn: (_x, _y, z, _t, dx, dy) => {
            if (dy < -0.52) return 0xfef3c7;
            if (dy > 0.56) return 0x7f1d1d;
            if (Math.abs(dx) > 0.66 && ((Math.round(z) & 1) === 0)) return 0xfbbf24;
            return dy > 0.15 ? 0xdc2626 : 0xea580c;
          },
        }
      );
      // 1-voxel-thin layered crimson-and-gold wing pinions (`mirroredMembrane`)
      g.mirroredMembrane(
        { x: cx - 6.8, y: 26, z: 30 },
        { x: cx - 7.8, y: 22, z: 17 },
        { x: cx - 6.2, y: 17, z: 12 },
        { channel: CH_COAT, thickness: 2, steps: 30, color: 0xb91c1c, edgeColor: 0xfacc15 }
      );
      // Sweeping fanned tail plumes (-Z)
      g.sculptThinMembrane(
        { x: cx, y: 23, z: 14 },
        { x: cx - 5.2, y: 28, z: 3 },
        { x: cx + 5.2, y: 28, z: 3 },
        { channel: CH_COAT, thickness: 2, steps: 28, color: 0xdc2626, edgeColor: 0xfbbf24 }
      );
      // Tall S-curved runner neck -> crested avian skull -> hooked runner beak
      g.sculptTaperedSpine(
        [
          { x: cx, y: 25.5, z: 32.0, r: 3.3, color: 0xea580c },
          { x: cx, y: 33.0, z: 34.0, r: 2.5, color: 0xdc2626 },
          { x: cx, y: 40.0, z: 37.2, rx: 3.2, ry: 3.1, rz: 3.6, color: 0xb91c1c },
          { x: cx, y: 38.8, z: 43.2, rx: 1.5, ry: 1.35, rz: 2.4, color: 0xf59e0b },
          { x: cx, y: 37.8, z: 46.2, rx: 0.7, ry: 0.8, rz: 1.2, color: 0x451a03 },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
      // Swept-back golden crown crest feathers & emerald eyes
      g.sculptThinMembrane(
        { x: cx, y: 42.5, z: 38.5 },
        { x: cx - 1.4, y: 47.5, z: 32.5 },
        { x: cx + 1.4, y: 47.5, z: 32.5 },
        { channel: CH_COAT, thickness: 1, steps: 22, color: 0xfacc15, edgeColor: 0xfef08a }
      );
      g.mirroredBox(Math.round(cx - 3.2), 40, 38, Math.round(cx - 3.2), 41, 39, 0x065f46, CH_COAT);
      g.mirroredSet(Math.round(cx - 3.2), 41, 39, 0xfef9c3, CH_COAT);
      // Woven rattan & leather saddle, stirrups, neck rein collar & green canteen (CH_TACK)
      g.ellipsoid(cx, 27.2, 23.5, 6.6, 2.4, 5.2, (ix, iy) => (iy > 28 ? 0x78350f : Math.abs(ix - cx) > 5.2 ? 0x15803d : 0xb45309), CH_TACK);
      g.box(Math.round(cx - 3), 28, 19, Math.round(cx + 3), 30, 20, 0x78350f, CH_TACK);
      g.box(Math.round(cx - 2), 28, 27, Math.round(cx + 2), 30, 28, 0x78350f, CH_TACK);
      g.mirroredBox(Math.round(cx - 7.2), 18, 23, Math.round(cx - 7.2), 25, 23, 0x78350f, CH_TACK);
      g.mirroredBox(Math.round(cx - 7.2), 16, 22, Math.round(cx - 7.2), 18, 24, 0xe2e8f0, CH_TACK);
      g.ellipsoid(cx, 31.5, 33.8, 2.9, 1.1, 2.9, 0x78350f, CH_TACK);
      g.ellipsoid(cx, 29.5, 17.2, 3.2, 1.6, 1.6, 0x166534, CH_TACK);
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
    voxelSizeMeters: 0.05,
    gridDims: [38, 40, 54],
    sculptScale: 0.62,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.3, y: 0, z: -0.725 }), max: Object.freeze({ x: 0.3, y: 1.05, z: 0.725 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4450,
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
    sculpt(g) {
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
        legSpread: 6.2,
        torsoRx: 7.4,
        torsoRy: 6.4,
        hipY: 16,
        shoulderY: 18,
        bellyY: 13,
        neckTopY: 21,
        headZ: 40,
        defaultMane: false,
      });
      const cx = g.midX;
      // Layered heavy natural rhino dermal armor shields (shoulder & haunch folds with ochre seams)
      g.ellipsoid(cx, 19, 32, 8.2, 6.8, 3.4, (ix, iy) => (iy === 19 ? 0xb45309 : Math.abs(ix - cx) > 7 ? 0x27272a : 0x52525b), CH_COAT);
      g.ellipsoid(cx, 18, 14, 7.8, 6.4, 3.2, (_ix, iy) => (iy === 18 ? 0xb45309 : 0x27272a), CH_COAT);
      // Twin curved obsidian keratin nasal horns (+Z)
      g.sculptTaperedSpine(
        [
          { x: cx, y: 19.5, z: 45.5, rx: 2.3, ry: 2.0, rz: 2.4, color: 0x18181b },
          { x: cx, y: 25.5, z: 49.5, rx: 1.4, ry: 1.5, rz: 1.5, color: 0x09090b },
          { x: cx, y: 31.5, z: 50.8, rx: 0.65, ry: 0.75, rz: 0.75, color: 0x27272a },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
      g.sculptTaperedSpine(
        [
          { x: cx, y: 20.5, z: 41.8, r: 1.7, color: 0x1e293b },
          { x: cx, y: 25.8, z: 43.2, r: 0.7, color: 0x09090b },
        ],
        { channel: CH_COAT, stepsPerSeg: 12 }
      );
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
    voxelSizeMeters: 0.048,
    gridDims: [38, 44, 50],
    sculptScale: 0.53,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.384, y: 0, z: -0.552 }), max: Object.freeze({ x: 0.384, y: 1.056, z: 0.552 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4050,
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
    sculpt(g) {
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
        legSpread: 5.8,
        torsoRx: 7.0,
        torsoRy: 6.2,
        hipY: 17,
        shoulderY: 20,
        bellyY: 13,
        neckTopY: 26,
        headZ: 38,
      });
      const cx = g.midX;
      // High yak shoulder hump + layered hanging star-dappled belly shag curtains
      g.ellipsoid(cx, 25.5, 31.5, 5.2, 3.8, 4.8, 0x3f2305, CH_COAT);
      g.mirroredSpine(
        [
          { x: cx - 6.8, y: 12.0, z: 12.0, rx: 1.5, ry: 4.5, rz: 3.2, color: 0x292524 },
          { x: cx - 7.2, y: 11.0, z: 22.0, rx: 1.6, ry: 4.8, rz: 4.0, color: 0x451a03 },
          { x: cx - 6.6, y: 11.5, z: 32.0, rx: 1.5, ry: 4.5, rz: 3.2, color: 0x292524 },
        ],
        {
          channel: CH_COAT,
          stepsPerSeg: 14,
          colorFn: (_x, y, z) => ((Math.round(y * 0.5) + Math.round(z * 0.35)) % 4 === 0 ? 0xf8fafc : 0x292524),
        }
      );
      // Wide sweeping curved highland yak horns (`mirroredSpine`)
      g.mirroredSpine(
        [
          { x: cx - 2.6, y: 27.5, z: 37.5, r: 1.7, color: 0xd6d3d1 },
          { x: cx - 10.5, y: 28.5, z: 38.5, r: 1.35, color: 0xe7e5e4 },
          { x: cx - 14.5, y: 34.0, z: 40.5, r: 0.95, color: 0xfef3c7 },
          { x: cx - 13.0, y: 38.5, z: 41.2, r: 0.65, color: 0xffffff },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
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
    voxelSizeMeters: 0.043,
    gridDims: [34, 44, 52],
    sculptScale: 0.62,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.215, y: 0, z: -0.6235 }), max: Object.freeze({ x: 0.215, y: 0.946, z: 0.6235 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4550,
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
    sculpt(g) {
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
        legSpread: 5.2,
        torsoRx: 5.8,
        torsoRy: 5.2,
        hipY: 17,
        shoulderY: 19,
        bellyY: 14,
        neckTopY: 29,
        headZ: 39,
        defaultTail: false,
      });
      const cx = g.midX;
      // Multi-layered frost-silver direwolf shoulder & neck ruff
      g.sculptTaperedSpine(
        [
          { x: cx, y: 23.0, z: 31.5, rx: 7.2, ry: 6.4, rz: 4.0, color: 0x60a5fa },
          { x: cx, y: 26.5, z: 36.2, rx: 6.0, ry: 5.6, rz: 3.6, color: 0xe0f2fe },
        ],
        {
          channel: CH_COAT,
          stepsPerSeg: 14,
          colorFn: (_x, _y, _z, t, _dx, dy) => (dy > 0.35 || t > 0.55 ? 0xe0f2fe : 0x3b82f6),
        }
      );
      // Huge sweeping white-tipped wolf brush tail (-Z)
      g.sculptTaperedSpine(
        [
          { x: cx, y: 19.5, z: 10.5, r: 2.0, color: 0x1e3a8a },
          { x: cx, y: 15.0, z: 5.5, rx: 2.8, ry: 3.0, rz: 3.0, color: 0x3b82f6 },
          { x: cx, y: 12.0, z: 2.0, r: 1.6, color: 0xf8fafc },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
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
    voxelSizeMeters: 0.045,
    gridDims: [34, 48, 52],
    sculptScale: 0.59,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.225, y: 0, z: -0.585 }), max: Object.freeze({ x: 0.225, y: 1.08, z: 0.585 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4250,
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
    sculpt(g) {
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
      sculptSaddledQuadrupedMount(g, pal, {
        legSpread: 5.2,
        torsoRx: 6.0,
        torsoRy: 5.5,
        hipY: 20,
        shoulderY: 21,
        bellyY: 16,
        neckTopY: 34,
        headZ: 39,
      });
      const cx = g.midX;
      // Glowing azure crystal furnace core in chest + brass shoulder gear hubs + twin dorsal exhaust pipes
      g.ellipsoid(cx, 20.5, 37.8, 3.0, 2.8, 1.8, 0x38bdf8, CH_COAT);
      g.box(Math.round(cx - 1), 19, 39, Math.round(cx + 1), 22, 39, 0xe0f2fe, CH_COAT);
      g.mirroredEllipsoid(cx - 6.6, 21.0, 33.5, 1.4, 3.2, 3.2, 0xfbbf24, CH_COAT);
      g.mirroredEllipsoid(cx - 6.6, 19.5, 12.5, 1.3, 2.8, 2.8, 0xfbbf24, CH_COAT);
      g.mirroredSpine(
        [
          { x: cx - 3.6, y: 26.0, z: 15.0, r: 1.2, color: 0x52525b },
          { x: cx - 4.4, y: 32.5, z: 12.2, r: 1.0, color: 0xfacc15 },
        ],
        { channel: CH_TACK, stepsPerSeg: 12 }
      );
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
    voxelSizeMeters: 0.048,
    gridDims: [34, 50, 50],
    sculptScale: 0.59,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.24, y: 0, z: -0.624 }), max: Object.freeze({ x: 0.24, y: 1.296, z: 0.624 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4150,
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
    sculpt(g) {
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
        legSpread: 5.0,
        torsoRx: 6.0,
        torsoRy: 5.4,
        hipY: 22,
        shoulderY: 23,
        bellyY: 18,
        neckTopY: 38,
        headZ: 40,
      });
      const cx = g.midX;
      // High rounded single coastal camel hump + twin painted-shell water flasks on saddle flanks
      g.ellipsoid(cx, 29.5, 22.5, 4.4, 5.2, 5.4, (_ix, iy) => (iy > 32 ? 0xe11d48 : 0xfb7185), CH_COAT);
      g.mirroredEllipsoid(cx - 7.0, 23.0, 22.5, 1.8, 2.8, 3.0, 0x38bdf8, CH_TACK);
      g.mirroredSet(Math.round(cx - 8.2), 24, 23, 0xfbbf24, CH_TACK);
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
    voxelSizeMeters: 0.048,
    gridDims: [40, 50, 50],
    sculptScale: 0.56,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.432, y: 0, z: -0.576 }), max: Object.freeze({ x: 0.432, y: 1.296, z: 0.576 }) }),
    declaredPrimitives: 98,
    declaredVertices: 4650,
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
    sculpt(g) {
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
        legSpread: 5.5,
        torsoRx: 6.2,
        torsoRy: 5.8,
        hipY: 22,
        shoulderY: 24,
        bellyY: 18,
        neckTopY: 35,
        headZ: 38,
      });
      const cx = g.midX;
      // Moose throat bell dewlap
      g.sculptTaperedSpine(
        [
          { x: cx, y: 31.0, z: 39.0, r: 1.8, color: 0x365314 },
          { x: cx, y: 24.5, z: 38.2, r: 0.9, color: 0x14532d },
        ],
        { channel: CH_COAT, stepsPerSeg: 10 }
      );
      // Broad sweeping palmate moose antler paddles (`mirroredMembrane` + curved tine tips with green sprouts)
      g.mirroredSpine(
        [
          { x: cx - 2.2, y: 36.5, z: 37.0, r: 1.4, color: 0xd6d3d1 },
          { x: cx - 8.0, y: 40.0, z: 35.5, r: 1.3, color: 0xe7e5e4 },
        ],
        { channel: CH_COAT, stepsPerSeg: 12 }
      );
      g.mirroredMembrane(
        { x: cx - 6.0, y: 39.0, z: 36.5 },
        { x: cx - 16.5, y: 45.5, z: 39.5 },
        { x: cx - 15.5, y: 46.5, z: 30.5 },
        { channel: CH_COAT, thickness: 2, steps: 26, color: 0xe7e5e4, edgeColor: 0xbef264 }
      );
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
    voxelSizeMeters: 0.048,
    gridDims: [34, 50, 52],
    sculptScale: 0.59,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.24, y: 0, z: -0.648 }), max: Object.freeze({ x: 0.24, y: 1.296, z: 0.648 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4050,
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
    sculpt(g) {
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
        legSpread: 5.0,
        torsoRx: 6.0,
        torsoRy: 5.4,
        hipY: 22,
        shoulderY: 23,
        bellyY: 18,
        neckTopY: 39,
        headZ: 41,
      });
      const cx = g.midX;
      // Twin golden-striped desert humps cradling deep crimson-and-cobalt nomad saddle & panniers
      g.ellipsoid(cx, 30.0, 15.5, 4.0, 4.8, 3.6, (_ix, iy) => (iy > 32 ? 0xfacc15 : 0xf59e0b), CH_COAT);
      g.ellipsoid(cx, 30.5, 29.5, 4.0, 4.8, 3.6, (_ix, iy) => (iy > 32 ? 0xfacc15 : 0xd97706), CH_COAT);
      g.mirroredEllipsoid(cx - 7.0, 23.0, 22.5, 1.8, 2.8, 3.4, 0x1d4ed8, CH_TACK);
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
    voxelSizeMeters: 0.043,
    gridDims: [36, 46, 50],
    sculptScale: 0.62,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.258, y: 0, z: -0.559 }), max: Object.freeze({ x: 0.258, y: 1.204, z: 0.559 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4350,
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
    sculpt(g) {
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
        legSpread: 4.8,
        torsoRx: 5.6,
        torsoRy: 5.2,
        hipY: 19,
        shoulderY: 20,
        bellyY: 15,
        neckTopY: 33,
        headZ: 38,
        defaultEars: false,
      });
      const cx = g.midX;
      // Tall expressive tapered mule ears + twin rolled grey sailcloth cargo panniers flanking rear pack-rack
      g.mirroredSpine(
        [
          { x: cx - 2.2, y: 34.5, z: 37.0, r: 1.35, color: 0x64748b },
          { x: cx - 4.4, y: 43.0, z: 36.5, r: 0.85, color: 0x475569 },
        ],
        { channel: CH_COAT, stepsPerSeg: 14 }
      );
      g.mirroredEllipsoid(cx - 7.4, 21.5, 16.0, 2.2, 3.6, 4.4, 0xcbd5e1, CH_TACK);
      g.mirroredBox(Math.round(cx - 9.4), 21, 15, Math.round(cx - 6.0), 22, 17, 0x78350f, CH_TACK);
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
    voxelSizeMeters: 0.045,
    gridDims: [40, 36, 56],
    sculptScale: 0.65,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.315, y: 0, z: -0.72 }), max: Object.freeze({ x: 0.315, y: 0.675, z: 0.72 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4350,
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
    sculpt(g) {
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
        legSpread: 7.5,
        torsoRx: 6.4,
        torsoRy: 4.4,
        hipY: 11,
        shoulderY: 12,
        bellyY: 8,
        neckTopY: 16,
        headZ: 42,
        hindZ: 18,
        foreZ: 35,
        defaultEars: false,
        defaultMane: false,
        defaultTail: false,
      });
      const cx = g.midX;
      // Splayed sticky suction-pad gecko toes + long banded S-curving cavern tail (-Z)
      for (const lz of [18, 35]) {
        g.mirroredBox(Math.round(cx - 11), 0, lz - 2, Math.round(cx - 6), 1, lz + 2, 0x2dd4bf, CH_COAT);
      }
      g.sculptTaperedSpine(
        [
          { x: cx, y: 11.5, z: 16.0, rx: 4.2, ry: 3.4, rz: 3.5, color: 0x312e81 },
          { x: cx + 1.8, y: 8.5, z: 9.0, rx: 2.8, ry: 2.4, rz: 3.0, color: 0x4338ca },
          { x: cx - 1.2, y: 5.5, z: 3.0, rx: 1.4, ry: 1.3, rz: 2.2, color: 0x2dd4bf },
        ],
        {
          channel: CH_COAT,
          stepsPerSeg: 18,
          colorFn: (_x, _y, z) => ((Math.round(z * 0.5) & 1) === 0 ? 0x312e81 : 0x2dd4bf),
        }
      );
      // Glowing fluorite crystal spines ahead and behind saddle + miner's brass lantern on saddle side
      g.dorsalSpines(cx - 1, cx + 1, 16, 32, 40, 3, 5, 0x6366f1, 0x2dd4bf, CH_COAT);
      g.dorsalSpines(cx - 1, cx + 1, 14, 12, 18, 3, 4, 0xa855f7, 0x38bdf8, CH_COAT);
      g.ellipsoid(cx - 7.5, 13.5, 29.0, 1.6, 2.2, 1.6, 0xfbbf24, CH_TACK);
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
    voxelSizeMeters: 0.044,
    gridDims: [46, 38, 52],
    sculptScale: 0.65,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.572, y: 0, z: -0.66 }), max: Object.freeze({ x: 0.572, y: 0.88, z: 0.66 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4750,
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
    sculpt(g) {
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
        legSpread: 6.2,
        torsoRx: 5.8,
        torsoRy: 4.8,
        hipY: 14,
        shoulderY: 15,
        bellyY: 11,
        neckTopY: 23,
        headZ: 39,
        hindZ: 17,
        foreZ: 34,
        defaultTail: false,
      });
      const cx = g.midX;
      // 1-voxel-thin translucent golden-amber gliding patagia stretched between wrists & ankles (`mirroredMembrane`)
      g.mirroredMembrane(
        { x: cx - 5.0, y: 15.0, z: 34.0 },
        { x: cx - 19.5, y: 13.0, z: 25.5 },
        { x: cx - 5.0, y: 14.0, z: 17.0 },
        { channel: CH_COAT, thickness: 1, steps: 34, color: 0xf59e0b, edgeColor: 0xfef08a }
      );
      // Wide flat feathered rudder tail (-Z)
      g.sculptTaperedSpine(
        [
          { x: cx, y: 15.0, z: 14.5, rx: 4.4, ry: 1.8, rz: 3.0, color: 0x92400e },
          { x: cx, y: 16.5, z: 7.5, rx: 5.6, ry: 1.6, rz: 3.6, color: 0xd97706 },
          { x: cx, y: 17.5, z: 2.5, rx: 4.2, ry: 1.3, rz: 2.4, color: 0xfde68a },
        ],
        { channel: CH_COAT, stepsPerSeg: 14 }
      );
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
    voxelSizeMeters: 0.043,
    gridDims: [36, 46, 50],
    sculptScale: 0.56,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.258, y: 0, z: -0.516 }), max: Object.freeze({ x: 0.258, y: 0.989, z: 0.516 }) }),
    declaredPrimitives: 96,
    declaredVertices: 4450,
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
    sculpt(g) {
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
        legSpread: 5.0,
        torsoRx: 6.0,
        torsoRy: 5.4,
        hipY: 19,
        shoulderY: 20,
        bellyY: 15,
        neckTopY: 32,
        headZ: 38,
        defaultEars: false,
      });
      const cx = g.midX;
      // Blazing copper-crimson chest & throat mane ruff
      g.sculptTaperedSpine(
        [
          { x: cx, y: 27.0, z: 37.5, rx: 4.0, ry: 4.5, rz: 3.6, color: 0xb91c1c },
          { x: cx, y: 18.5, z: 36.5, rx: 4.6, ry: 4.2, rz: 3.4, color: 0xdc2626 },
        ],
        { channel: CH_COAT, stepsPerSeg: 14 }
      );
      // Massive 3D spiral-curled ridged bighorn ram horns curling back, down, and forward past cheeks
      g.mirroredSpine(
        [
          { x: cx - 2.2, y: 34.5, z: 37.5, r: 2.1, color: lerpColorHex(0x78350f, 0xd6d3d1, 0.2) },
          { x: cx - 7.0, y: 38.5, z: 34.5, r: 1.9, color: 0xa8a29e },
          { x: cx - 9.8, y: 33.0, z: 31.5, r: 1.6, color: 0xd6d3d1 },
          { x: cx - 9.2, y: 27.5, z: 36.5, r: 1.25, color: 0xe7e5e4 },
          { x: cx - 7.5, y: 29.5, z: 41.0, r: 0.85, color: 0xfef3c7 },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
    },
  }),
]);
