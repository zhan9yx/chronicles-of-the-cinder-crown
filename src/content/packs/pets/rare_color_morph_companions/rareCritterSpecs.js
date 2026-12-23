/**
 * @file src/content/packs/pets/rare_color_morph_companions/rareCritterSpecs.js
 * 14 V2-Sculpted Elusive Hidden-Encounter Companion Critters (`companionRole: 'companion'`,
 * `category: 'pet'`, `baseClass: 'TameablePetArchetypeBase'`,
 * `sizeTier: 'tiny_critter' | 'small_fauna'`).
 *
 * Every critter is sculpted at fine `0.018-0.026m` micro-voxel resolution using `VoxelCraftGrid`
 * organic primitives (`sculptTaperedSpine`, `mirroredSpine`, `mirroredMembrane`) + 26-neighbor
 * Baked Vertex AO, preserving 100% of V1 contracts, names, lores, and `discoveryMeta`.
 */

import {
  CH_COAT,
  CH_TACK,
  lerpColorHex,
  sculptAvianCompanion,
  sculptSmallQuadrupedCompanion,
} from './rareCompanionVoxelMesher.js';

export const RARE_CRITTER_SPECS = Object.freeze([
  // 15. 霜蓝小雪狐
  Object.freeze({
    id: 'c9_pet_frostblue_snow_fox',
    companionRole: 'companion',
    name: '霜蓝小雪狐',
    nameEn: 'Frost-Blue Kit Fox',
    lore: '暴风雪后偶现冰原灌木的霜蓝幼狐，耳尖泛银白渐变且蓬松大尾缀满冰蓝斑纹，颈系红绒小铜铃，脚步轻巧机灵。',
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.54,
    voxelSizeMeters: 0.022,
    gridDims: [28, 30, 38],
    sculptScale: 0.88,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.121, y: 0, z: -0.319 }), max: Object.freeze({ x: 0.121, y: 0.55, z: 0.319 }) }),
    declaredPrimitives: 88,
    declaredVertices: 4650,
    habitatMedium: 'land',
    dietType: 'carnivore',
    favoriteBaits: [{ itemId: 'dried_arctic_char', labelZh: '风干北极红点鲑', latentBondShift: 22 }],
    dislikedBaitIds: ['sour_vinegar_plum'],
    gaitStyle: 'padded_feline_prowl',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '竖起银尖大耳纵身跃入雪堆，精准刨出埋藏地下的闪亮遗物',
    idleShopBehaviorZh: '把蓬松霜蓝大尾垫在鼻尖下蜷在柜台边打盹，乖巧讨喜',
    tags: ['pet', 'companion', 'rare_morph', 'frostblue_fox', 'small_fauna'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'snow_fox_companion',
      variantId: 'frost_blue_silver_tip_morph',
      appearanceSignature: 'morph_c9_frostblue_snow_fox_15shade',
      biomeTags: ['subarctic_tundra', 'snow_shrubland'],
      climateTags: ['subarctic'],
      cultureTags: ['marches_ironthorn'],
      sourceEventTags: ['post_blizzard_burrow_peep', 'salmon_strip_coaxing'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0x1e293b,
        lowerLimb: 0xcbd5e1,
        belly: 0xf8fafc,
        coatBase: 0x7dd3fc,
        coatMid: 0x38bdf8,
        coatDorsal: 0x0284c7,
        morphSpot: 0xe0f2fe,
        maneCrest: 0xffffff,
        muzzleInnerEar: 0xfbcfe8,
        nose: 0x0f172a,
        eye: 0xf59e0b,
        eyeHighlight: 0xfef9c3,
        tackPad: 0xdc2626,
        tackLeather: 0x7f1d1d,
        tackMetal: 0xfacc15,
        tackTrim: 0xfde047,
      };
      sculptSmallQuadrupedCompanion(g, pal, {
        legSpread: 3.6,
        torsoRx: 4.5,
        torsoRy: 3.8,
        hipY: 10,
        shoulderY: 11,
        headY: 17,
        headZ: 28,
        hindZ: 13,
        foreZ: 24,
      });
      const cx = g.midX;
      // Oversized triangular silver-tipped kit-fox ears with rose inner hollows
      g.mirroredSpine(
        [
          { x: cx - 2.3, y: 19.5, z: 27.5, rx: 1.5, ry: 1.4, rz: 1.1, color: 0x0284c7 },
          { x: cx - 5.2, y: 26.5, z: 27.0, rx: 0.75, ry: 1.2, rz: 0.75, color: 0xffffff },
        ],
        { channel: CH_COAT, stepsPerSeg: 14 }
      );
      g.mirroredSet(Math.round(cx - 3.6), 22, 28, 0xfbcfe8, CH_COAT);
      // Huge plush S-curved snow-tipped fox brush tail (`sculptTaperedSpine`)
      g.sculptTaperedSpine(
        [
          { x: cx, y: 11.5, z: 11.5, r: 1.8, color: 0x0284c7 },
          { x: cx + 1.0, y: 14.5, z: 6.5, rx: 3.4, ry: 3.5, rz: 3.4, color: 0x38bdf8 },
          { x: cx + 0.5, y: 18.0, z: 3.0, rx: 2.6, ry: 2.8, rz: 2.6, color: 0xe0f2fe },
          { x: cx, y: 20.5, z: 1.8, r: 1.4, color: 0xffffff },
        ],
        { channel: CH_COAT, stepsPerSeg: 18 }
      );
    },
  }),

  // 16. 琉璃苔石龟
  Object.freeze({
    id: 'c9_pet_glazemoss_stone_turtle',
    companionRole: 'companion',
    name: '琉璃苔石龟',
    nameEn: 'Glaze-Moss Terrapin',
    lore: '灵泉幽潭孕育的半透翠玉背甲小石龟，甲脊覆着金绿绒苔与露珠斑点，背绑迷你药草竹篓，慢步随行稳重讨喜。',
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.44,
    voxelSizeMeters: 0.021,
    gridDims: [30, 24, 34],
    sculptScale: 0.8,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0, z: -0.2625 }), max: Object.freeze({ x: 0.168, y: 0.294, z: 0.2625 }) }),
    declaredPrimitives: 88,
    declaredVertices: 4350,
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'sweet_watercress_leaf', labelZh: '鲜嫩水田芥叶', latentBondShift: 20 }],
    dislikedBaitIds: ['dry_chili_powder'],
    gaitStyle: 'waddle_scurry',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '慢吞吞爬到潮湿石缝前伸长脖颈轻叩龟甲，示意下方藏有宝物',
    idleShopBehaviorZh: '趴在店铺水盆石阶上晒背，背甲翠苔水润透亮令客人心情舒畅',
    tags: ['pet', 'companion', 'rare_morph', 'glazemoss_turtle', 'small_fauna'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'moss_terrapin_companion',
      variantId: 'celadon_glaze_goldmoss_morph',
      appearanceSignature: 'morph_c9_glazemoss_stone_turtle_15shade',
      biomeTags: ['mineral_hot_spring', 'misty_fen_stream'],
      climateTags: ['temperate_humid'],
      cultureTags: ['neutral_mistfen_apothecary_coven', 'concord_emerald_bough'],
      sourceEventTags: ['spring_stone_basking_sighting', 'watercress_leaf_gift'],
    }),
    sculpt(g) {
      const cx = g.midX;
      // 4 sturdy clawed flipper-legs grounded at y = 0..1
      for (const [lz, zBias] of [[9, -1.2], [22, 1.4]]) {
        g.mirroredSpine(
          [
            { x: cx - 6.0, y: 4.0, z: lz, r: 2.0, color: 0x0f766e },
            { x: cx - 8.6, y: 1.2, z: lz + zBias, rx: 2.0, ry: 1.2, rz: 2.3, color: 0x134e4a },
          ],
          { channel: CH_COAT, stepsPerSeg: 12 }
        );
        g.mirroredBox(Math.round(cx - 10), 0, Math.round(lz + zBias - 1), Math.round(cx - 7), 1, Math.round(lz + zBias + 1), 0x134e4a, CH_COAT);
      }
      // Cream plastron belly plate + scalloped marginal carapace rim
      g.ellipsoid(cx, 3.8, 15.5, 8.2, 2.2, 9.6, 0xfef3c7, CH_COAT);
      g.ellipsoid(cx, 5.2, 15.5, 9.6, 2.0, 11.0, 0x047857, CH_COAT);
      // High domed celadon-glaze carapace with hexagonal scute ridge grid & gold-moss cushions
      g.ellipsoid(
        cx,
        7.5,
        15.5,
        8.6,
        5.8,
        9.8,
        (ix, iy, iz) => {
          if (iy >= 12) return 0x84cc16;
          // Hexagonal scute lattice ridges
          const hx = Math.abs(((ix - cx) % 4));
          const hz = Math.abs(((iz - 15) % 4));
          if (hx <= 0.7 || hz <= 0.7) return 0x065f46;
          if (iy >= 10 && ((ix + iz) % 5 === 0)) return 0xfacc15;
          return iy >= 8 ? 0x2dd4bf : 0x10b981;
        },
        CH_COAT
      );
      // Lush moss tufts & glistening dewdrop beads on upper shell
      g.ellipsoid(cx - 2.2, 12.6, 13.5, 3.2, 1.6, 3.4, 0x84cc16, CH_COAT);
      g.ellipsoid(cx + 2.4, 12.2, 17.5, 2.6, 1.5, 2.8, 0xa3e635, CH_COAT);
      g.set(Math.round(cx - 2), 14, 14, 0xe0f2fe, CH_COAT);
      // Extended terrapin neck, beaked head, bright eyes & stubby tail
      g.sculptTaperedSpine(
        [
          { x: cx, y: 4.8, z: 24.5, r: 2.3, color: 0x0f766e },
          { x: cx, y: 7.2, z: 29.2, rx: 2.6, ry: 2.4, rz: 2.8, color: 0x14b8a6 },
          { x: cx, y: 6.4, z: 31.8, rx: 1.4, ry: 1.2, rz: 1.5, color: 0x99f6e4 },
        ],
        { channel: CH_COAT, stepsPerSeg: 14 }
      );
      g.mirroredSet(Math.round(cx - 2.4), 8, 30, 0x1e293b, CH_COAT);
      g.mirroredSet(Math.round(cx - 2.4), 8, 29, 0xffffff, CH_COAT);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 4.4, z: 6.0, r: 1.6, color: 0x0f766e },
          { x: cx, y: 3.6, z: 2.2, r: 0.75, color: 0x134e4a },
        ],
        { channel: CH_COAT, stepsPerSeg: 10 }
      );
      // Woven bamboo herb basket, leather cinch belt & brass gourd charm (CH_TACK)
      g.box(Math.round(cx - 9), 5, 14, Math.round(cx + 9), 7, 16, 0x78350f, CH_TACK);
      g.ellipsoid(cx, 14.5, 15.5, 3.2, 2.4, 2.8, (ix, iy) => (iy >= 16 ? 0x65a30d : ((ix & 1) === 0 ? 0xd97706 : 0xb45309)), CH_TACK);
      g.mirroredEllipsoid(cx - 9.2, 6.2, 15.0, 1.2, 1.6, 1.2, 0xfde047, CH_TACK);
    },
  }),

  // 17. 夜光金林鸮
  Object.freeze({
    id: 'c9_pet_nightglow_gold_owl',
    companionRole: 'companion',
    name: '夜光金林鸮',
    nameEn: 'Nightglow Golden Wood-Owl',
    lore: '星夜古橡林罕见的金羽蓝斑小型林鸮，羽尖在夜色里泛起淡淡星辉，脚戴纹银信筒脚环，夜巡捕鼠百发百中。',
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    bodySizeM: 0.46,
    voxelSizeMeters: 0.021,
    gridDims: [28, 30, 28],
    sculptScale: 1,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.126, y: 0, z: -0.189 }), max: Object.freeze({ x: 0.126, y: 0.609, z: 0.189 }) }),
    declaredPrimitives: 88,
    declaredVertices: 4750,
    prunePolicy: 'largest_component',
    habitatMedium: 'air',
    dietType: 'carnivore',
    favoriteBaits: [{ itemId: 'cured_field_vole_jerky', labelZh: '风干田鼠肉条', latentBondShift: 23 }],
    dislikedBaitIds: ['boiled_cabbage_leaf'],
    gaitStyle: 'perch_glide_hop',
    specialtyType: 'rodent_and_fish_catch',
    cueActionZh: '悄无声息掠过草丛精准擒获偷粮灰鼠，歪头眨动灿金圆眼邀功',
    idleShopBehaviorZh: '立在账房横梁高处静静守夜，粮仓与货架从此绝无鼠患',
    tags: ['pet', 'companion', 'rare_morph', 'nightglow_gold_owl', 'small_fauna'],
    discoverySpec: Object.freeze({
      rarityTier: 4,
      familyId: 'wood_owl_companion',
      variantId: 'starlight_gold_indigo_fleck_morph',
      appearanceSignature: 'morph_c9_nightglow_gold_owl_15shade',
      biomeTags: ['starlit_oak_woodland', 'monastery_cliff_grove'],
      climateTags: ['temperate', 'temperate_cold'],
      cultureTags: ['neutral_astral_monastic_order', 'concord_emerald_bough'],
      sourceEventTags: ['meteor_night_belfry_roost', 'quiet_jerky_perch_taming'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0x334155,
        lowerLimb: 0xfde68a,
        belly: 0xfef9c3,
        coatBase: 0xf59e0b,
        coatMid: 0xd97706,
        coatDorsal: 0x1e1b4b,
        morphSpot: 0x38bdf8,
        maneCrest: 0xfef08a,
        muzzleInnerEar: 0xfffbeb,
        nose: 0x1e293b,
        eye: 0x0284c7,
        eyeHighlight: 0xffffff,
        tackPad: 0x312e81,
        tackLeather: 0x78350f,
        tackMetal: 0xe2e8f0,
        tackTrim: 0x60a5fa,
      };
      sculptAvianCompanion(g, pal, { bodyY: 11, headY: 20 });
      const cx = g.midX;
      // Heart-shaped owl facial disc rim & swept upright golden plumicorns (ear tufts)
      g.mirroredEllipsoid(cx - 1.8, 20.5, 18.8, 2.4, 2.5, 1.0, 0xfffbeb, CH_COAT);
      g.mirroredBox(Math.round(cx - 2.4), 20, 19, Math.round(cx - 1.4), 21, 20, 0x0284c7, CH_COAT);
      g.mirroredSet(Math.round(cx - 2.2), 21, 20, 0xffffff, CH_COAT);
      g.mirroredSpine(
        [
          { x: cx - 2.6, y: 23.0, z: 16.5, r: 1.2, color: 0xf59e0b },
          { x: cx - 5.2, y: 27.8, z: 15.2, r: 0.7, color: 0xfef08a },
        ],
        { channel: CH_COAT, stepsPerSeg: 12 }
      );
    },
  }),

  // 18. 晶翼小岩蜥
  Object.freeze({
    id: 'c9_pet_crystalwing_rock_gecko',
    companionRole: 'companion',
    name: '晶翼小岩蜥',
    nameEn: 'Crystal-Fin Rock Gecko',
    lore: '晶脉石窟偶遇的紫晶橙纹袖珍岩守宫，胁侧舒展一对折光薄晶背鳍，颈系细巧编绳矿灯坠，善钻狭缝探查宝矿。',
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    voxelSizeMeters: 0.018,
    gridDims: [32, 24, 34],
    sculptScale: 0.8,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.198, y: 0, z: -0.216 }), max: Object.freeze({ x: 0.198, y: 0.288, z: 0.216 }) }),
    declaredPrimitives: 88,
    declaredVertices: 3650,
    habitatMedium: 'land',
    dietType: 'insectivore',
    favoriteBaits: [{ itemId: 'honey_cave_moth', labelZh: '蜜露洞蛾', latentBondShift: 21 }],
    dislikedBaitIds: ['bitter_kelp_ash'],
    gaitStyle: 'waddle_scurry',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '顺着岩壁裂隙轻快窜上高处，摇晃薄晶背鳍折射微光指示晶簇矿脉',
    idleShopBehaviorZh: '吸附在橱窗木框边眨眼捕食飞蚊，紫晶背鳍在灯下流光溢彩',
    tags: ['pet', 'companion', 'rare_morph', 'crystal_rock_gecko', 'tiny_critter'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'rock_gecko_companion',
      variantId: 'amethyst_fin_tangerine_morph',
      appearanceSignature: 'morph_c9_crystalwing_rock_gecko_15shade',
      biomeTags: ['amethyst_geode_vein', 'warm_sandstone_ledge'],
      climateTags: ['subterranean', 'arid_warm'],
      cultureTags: ['commonwealth_copperanvil'],
      sourceEventTags: ['geode_crack_shimmer_discovery', 'honey_moth_lure'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0xfde047,
        lowerLimb: 0xf97316,
        belly: 0xffedd5,
        coatBase: 0xfb923c,
        coatMid: 0xa855f7,
        coatDorsal: 0x6b21a8,
        morphSpot: 0x38bdf8,
        maneCrest: 0xe879f9,
        muzzleInnerEar: 0xfdba74,
        nose: 0x431407,
        eye: 0x0f172a,
        eyeHighlight: 0xfef9c3,
        tackPad: 0x0f766e,
        tackLeather: 0x78350f,
        tackMetal: 0xfacc15,
        tackTrim: 0x2dd4bf,
      };
      sculptSmallQuadrupedCompanion(g, pal, {
        legSpread: 4.8,
        torsoRx: 4.4,
        torsoRy: 3.0,
        hipY: 6,
        shoulderY: 7,
        headY: 9,
        headZ: 25,
        hindZ: 12,
        foreZ: 21,
      });
      const cx = g.midX;
      // 1-voxel-thin faceted amethyst-and-cyan crystal dorsal wing-fins (`mirroredMembrane`)
      g.mirroredMembrane(
        { x: cx - 2.6, y: 9.0, z: 21.0 },
        { x: cx - 12.5, y: 18.5, z: 15.5 },
        { x: cx - 2.8, y: 8.5, z: 12.5 },
        { channel: CH_COAT, thickness: 1, steps: 28, color: 0xc084fc, edgeColor: 0x67e8f9 }
      );
      // Plump banded leopard-gecko nutrient tail (-Z)
      g.sculptTaperedSpine(
        [
          { x: cx, y: 6.5, z: 11.0, r: 2.4, color: 0xa855f7 },
          { x: cx, y: 5.5, z: 5.5, rx: 3.0, ry: 2.4, rz: 3.0, color: 0xfdba74 },
          { x: cx, y: 4.0, z: 1.5, r: 1.1, color: 0x6b21a8 },
        ],
        {
          channel: CH_COAT,
          stepsPerSeg: 14,
          colorFn: (_x, _y, z) => ((Math.round(z) & 1) === 0 ? 0xa855f7 : 0xfdba74),
        }
      );
    },
  }),

  // 19. 雪绒垂耳兔
  Object.freeze({
    id: 'c9_pet_snowfluff_lop_rabbit',
    companionRole: 'companion',
    name: '雪绒垂耳兔',
    nameEn: 'Snowfluff Lop-Eared Rabbit',
    lore: '高山草甸稀有的奶白浅桃渐变长毛垂耳兔，一对软厚绒耳垂至腮边，颈扎青草编花领结，蹦跳随行温顺亲人。',
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    voxelSizeMeters: 0.022,
    gridDims: [26, 26, 32],
    sculptScale: 1,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.132, y: 0, z: -0.286 }), max: Object.freeze({ x: 0.132, y: 0.44, z: 0.286 }) }),
    declaredPrimitives: 86,
    declaredVertices: 4700,
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'sweet_clover_blossom', labelZh: '甜三叶草花球', latentBondShift: 20 }],
    dislikedBaitIds: ['smoked_herring_head'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'combat_feint_distract',
    cueActionZh: '灵巧急停变向连续蹦跳穿梭草丛，引开追敌视线后钻回主人靴后',
    idleShopBehaviorZh: '蹲在迎客花篮旁用前爪洗脸理耳，软萌模样吸引众多顾客驻足',
    tags: ['pet', 'companion', 'rare_morph', 'snowfluff_lop_rabbit', 'small_fauna'],
    discoverySpec: Object.freeze({
      rarityTier: 2,
      familyId: 'meadow_lop_rabbit_companion',
      variantId: 'snow_cream_peach_ear_morph',
      appearanceSignature: 'morph_c9_snowfluff_lop_rabbit_15shade',
      biomeTags: ['clover_meadow', 'orchard_hedgerow'],
      climateTags: ['temperate'],
      cultureTags: ['kingdom_morningstar', 'concord_emerald_bough'],
      sourceEventTags: ['morning_dew_clover_patch', 'blossom_hand_taming'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0xfecdd3,
        lowerLimb: 0xfff1f2,
        belly: 0xffffff,
        coatBase: 0xf8fafc,
        coatMid: 0xfef2f2,
        coatDorsal: 0xfde68a,
        morphSpot: 0xfda4af,
        maneCrest: 0xfbcfe8,
        muzzleInnerEar: 0xf9a8d4,
        nose: 0xf43f5e,
        eye: 0x9f1239,
        eyeHighlight: 0xffffff,
        tackPad: 0x16a34a,
        tackLeather: 0x15803d,
        tackMetal: 0xfacc15,
        tackTrim: 0xf472b6,
      };
      sculptSmallQuadrupedCompanion(g, pal, {
        legSpread: 3.4,
        torsoRx: 5.0,
        torsoRy: 4.6,
        hipY: 9,
        shoulderY: 8,
        headY: 15,
        headZ: 23,
        hindZ: 10,
        foreZ: 20,
      });
      const cx = g.midX;
      // Soft plush peach-gradient lop ears draping gracefully down both cheeks + cotton puff tail
      g.mirroredSpine(
        [
          { x: cx - 2.8, y: 18.5, z: 22.5, r: 1.5, color: 0xfff1f2 },
          { x: cx - 5.2, y: 14.0, z: 23.2, rx: 1.3, ry: 2.0, rz: 1.8, color: 0xfbcfe8 },
          { x: cx - 5.0, y: 8.5, z: 24.0, rx: 1.2, ry: 1.6, rz: 1.6, color: 0xfda4af },
        ],
        { channel: CH_COAT, stepsPerSeg: 14 }
      );
      g.ellipsoid(cx, 11.0, 5.8, 2.8, 2.8, 2.8, 0xffffff, CH_COAT);
    },
  }),

  // 20. 金冠报晓雀
  Object.freeze({
    id: 'c9_pet_goldcrest_dawn_finch',
    companionRole: 'companion',
    name: '金冠报晓雀',
    nameEn: 'Gold-Crested Dawn Finch',
    lore: '晨星果园偶见的灿金羽冠绯胸小鸣雀，翼羽交织金橙晴蓝三色斑纹，脚系细铜音铃，拂晓啼鸣清脆悦耳。',
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.21,
    voxelSizeMeters: 0.018,
    gridDims: [26, 28, 28],
    sculptScale: 1,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.108, y: 0, z: -0.162 }), max: Object.freeze({ x: 0.108, y: 0.504, z: 0.162 }) }),
    declaredPrimitives: 86,
    declaredVertices: 4300,
    prunePolicy: 'largest_component',
    habitatMedium: 'air',
    dietType: 'omnivore',
    favoriteBaits: [{ itemId: 'honey_millet_sprig', labelZh: '蜜渍粟米穗', latentBondShift: 20 }],
    dislikedBaitIds: ['bitter_ash_fungus'],
    gaitStyle: 'perch_glide_hop',
    specialtyType: 'night_camp_bark_watch',
    cueActionZh: '立于帐篷顶杆振翅清脆连啼，第一时间唤醒营地防备林间异动',
    idleShopBehaviorZh: '停在招牌木架上婉转鸣唱，清亮歌喉令整条街巷充满生机',
    tags: ['pet', 'companion', 'rare_morph', 'goldcrest_dawn_finch', 'tiny_critter'],
    discoverySpec: Object.freeze({
      rarityTier: 2,
      familyId: 'songbird_finch_companion',
      variantId: 'sunburst_goldcrest_coral_morph',
      appearanceSignature: 'morph_c9_goldcrest_dawn_finch_15shade',
      biomeTags: ['sunlit_orchard', 'birch_forest_edge'],
      climateTags: ['temperate', 'temperate_warm'],
      cultureTags: ['kingdom_morningstar'],
      sourceEventTags: ['first_light_orchard_chorus', 'millet_sprig_whistle'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0x78350f,
        lowerLimb: 0xd97706,
        belly: 0xfef3c7,
        coatBase: 0xfb7185,
        coatMid: 0xf97316,
        coatDorsal: 0x0284c7,
        morphSpot: 0x38bdf8,
        maneCrest: 0xfacc15,
        muzzleInnerEar: 0xfde047,
        nose: 0x451a03,
        eye: 0x0f172a,
        eyeHighlight: 0xffffff,
        tackPad: 0x15803d,
        tackLeather: 0x92400e,
        tackMetal: 0xfbbf24,
        tackTrim: 0xf43f5e,
      };
      sculptAvianCompanion(g, pal, { bodyY: 11, headY: 19 });
      const cx = g.midX;
      // Radiant fan-shaped sunburst golden crown crest (`sculptThinMembrane`)
      g.sculptThinMembrane(
        { x: cx, y: 21.5, z: 17.5 },
        { x: cx, y: 26.8, z: 16.5 },
        { x: cx, y: 25.0, z: 10.5 },
        { channel: CH_COAT, thickness: 2, steps: 22, color: 0xfacc15, edgeColor: 0xfef9c3 }
      );
    },
  }),

  // 21. 琥珀纹蜜獾
  Object.freeze({
    id: 'c9_pet_amberstripe_honey_badger',
    companionRole: 'companion',
    name: '琥珀纹蜜獾',
    nameEn: 'Amber-Striped Honey Badger',
    lore: '砾石灌丛极为少见的金琥珀背披异色蜜獾，自额顶至尾根覆着暖金宽纹，背挎迷你皮水壶，胆大护主寸步不退。',
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.64,
    voxelSizeMeters: 0.025,
    gridDims: [28, 22, 34],
    sculptScale: 1,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.1625, y: 0, z: -0.375 }), max: Object.freeze({ x: 0.1625, y: 0.375, z: 0.375 }) }),
    declaredPrimitives: 86,
    declaredVertices: 4500,
    habitatMedium: 'land',
    dietType: 'omnivore',
    favoriteBaits: [{ itemId: 'wild_comb_honey_chunk', labelZh: '野蜂巢蜜块', latentBondShift: 23 }],
    dislikedBaitIds: ['stale_seaweed_broth'],
    gaitStyle: 'waddle_scurry',
    specialtyType: 'combat_feint_distract',
    cueActionZh: '亮出厚实前爪悍然扑咬敌方脚踝，凶悍气势令体型数倍的对手分神',
    idleShopBehaviorZh: '大摇大摆巡视库房角落并驱逐蛇虫，抱紧专属蜜罐酣睡',
    tags: ['pet', 'companion', 'rare_morph', 'amberstripe_badger', 'small_fauna'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'honey_badger_companion',
      variantId: 'golden_amber_mantle_morph',
      appearanceSignature: 'morph_c9_amberstripe_honey_badger_15shade',
      biomeTags: ['acacia_scrubland', 'rocky_foothills'],
      climateTags: ['arid_warm', 'semi_arid'],
      cultureTags: ['marches_ironthorn', 'neutral_steppe_nomad_khanate'],
      sourceEventTags: ['wild_beehive_standoff', 'honeycomb_peace_treaty'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0xe7e5e4,
        lowerLimb: 0x18181b,
        belly: 0x09090b,
        coatBase: 0x27272a,
        coatMid: 0xd97706,
        coatDorsal: 0xfbbf24,
        morphSpot: 0xfef08a,
        maneCrest: 0xfde68a,
        muzzleInnerEar: 0x3f3f46,
        nose: 0x09090b,
        eye: 0x78350f,
        eyeHighlight: 0xffffff,
        tackPad: 0x991b1b,
        tackLeather: 0x451a03,
        tackMetal: 0xe2e8f0,
        tackTrim: 0x22c55e,
      };
      sculptSmallQuadrupedCompanion(g, pal, {
        legSpread: 4.5,
        torsoRx: 5.4,
        torsoRy: 3.8,
        hipY: 7,
        shoulderY: 7,
        headY: 10,
        headZ: 25,
        hindZ: 10,
        foreZ: 21,
      });
      const cx = g.midX;
      // Signature golden-amber dorsal mantle blanket from forehead to stout badger tail + side canteen
      g.sculptTaperedSpine(
        [
          { x: cx, y: 12.8, z: 26.5, rx: 3.2, ry: 1.4, rz: 2.5, color: 0xfef08a },
          { x: cx, y: 11.4, z: 16.0, rx: 4.8, ry: 1.8, rz: 4.5, color: 0xfbbf24 },
          { x: cx, y: 8.8, z: 4.5, rx: 2.2, ry: 1.6, rz: 2.8, color: 0xd97706 },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
      g.ellipsoid(cx - 5.8, 8.8, 16.0, 1.4, 2.0, 2.2, 0x991b1b, CH_TACK);
    },
  }),

  // 22. 银斑溪水獭
  Object.freeze({
    id: 'c9_pet_silverspot_brook_otter',
    companionRole: 'companion',
    name: '银斑溪水獭',
    nameEn: 'Silver-Spotted Brook Otter',
    lore: '清冽山涧偶遇的银灰碎斑流线水獭，喉腹雪白柔顺且扁尾灵动有力，胸挂装有圆润鹅卵石的小网兜，善捕鲜鱼。',
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.62,
    voxelSizeMeters: 0.024,
    gridDims: [26, 22, 36],
    sculptScale: 1,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0, z: -0.408 }), max: Object.freeze({ x: 0.144, y: 0.36, z: 0.408 }) }),
    declaredPrimitives: 86,
    declaredVertices: 4250,
    habitatMedium: 'amphibious',
    dietType: 'carnivore',
    favoriteBaits: [{ itemId: 'fresh_brook_trout', labelZh: '鲜活溪鳟鱼', latentBondShift: 22 }],
    dislikedBaitIds: ['dry_sawdust_biscuit'],
    gaitStyle: 'waddle_scurry',
    specialtyType: 'rodent_and_fish_catch',
    cueActionZh: '噗通潜入溪湾激流，转眼叼回肥美河鱼并在岸边拍手讨赏',
    idleShopBehaviorZh: '仰躺在院内水缸边把玩心爱的光滑鹅卵石，引得邻里笑声不断',
    tags: ['pet', 'companion', 'rare_morph', 'silverspot_otter', 'small_fauna'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'river_otter_companion',
      variantId: 'silver_dapple_slate_morph',
      appearanceSignature: 'morph_c9_silverspot_brook_otter_15shade',
      biomeTags: ['clearwater_mountain_brook', 'estuary_reedbed'],
      climateTags: ['temperate', 'coastal_humid'],
      cultureTags: ['kingdom_greyharbor_south', 'concord_emerald_bough'],
      sourceEventTags: ['waterfall_eddy_pebble_juggle', 'brook_trout_sharing'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0x334155,
        lowerLimb: 0x475569,
        belly: 0xf8fafc,
        coatBase: 0x64748b,
        coatMid: 0x94a3b8,
        coatDorsal: 0x1e293b,
        morphSpot: 0xe2e8f0,
        maneCrest: 0xf1f5f9,
        muzzleInnerEar: 0xcbd5e1,
        nose: 0x0f172a,
        eye: 0x0284c7,
        eyeHighlight: 0xfef9c3,
        tackPad: 0x0284c7,
        tackLeather: 0x78350f,
        tackMetal: 0xfacc15,
        tackTrim: 0x38bdf8,
      };
      sculptSmallQuadrupedCompanion(g, pal, {
        legSpread: 4.0,
        torsoRx: 4.6,
        torsoRy: 3.4,
        hipY: 6,
        shoulderY: 7,
        headY: 11,
        headZ: 27,
        hindZ: 13,
        foreZ: 23,
      });
      const cx = g.midX;
      // Small rounded otter ears + thick tapered muscular swimmer rudder tail (-Z)
      g.mirroredEllipsoid(cx - 3.6, 13.0, 26.5, 1.2, 1.2, 1.0, 0x64748b, CH_COAT);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 6.5, z: 12.0, rx: 3.4, ry: 2.2, rz: 3.0, color: 0x64748b },
          { x: cx, y: 4.0, z: 6.0, rx: 2.5, ry: 1.5, rz: 3.0, color: 0x475569 },
          { x: cx, y: 2.2, z: 1.5, rx: 1.2, ry: 0.9, rz: 2.0, color: 0x1e293b },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
    },
  }),

  // 23. 红叶尾松鼠
  Object.freeze({
    id: 'c9_pet_mapleleaf_tail_squirrel',
    companionRole: 'companion',
    name: '红叶尾松鼠',
    nameEn: 'Maple-Tail Red Squirrel',
    lore: '秋枫山谷独有的枫红金边蓬尾小松鼠，耳端立着俏皮白绒毛簇，斜挎橡果小布囊，攀枝跃石敏捷如风。',
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.27,
    voxelSizeMeters: 0.019,
    gridDims: [26, 32, 32],
    sculptScale: 0.84,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.076, y: 0, z: -0.209 }), max: Object.freeze({ x: 0.076, y: 0.494, z: 0.209 }) }),
    declaredPrimitives: 88,
    declaredVertices: 4450,
    habitatMedium: 'land',
    dietType: 'herbivore',
    favoriteBaits: [{ itemId: 'roasted_sweet_hazelnut', labelZh: '烘烤甜榛果', latentBondShift: 20 }],
    dislikedBaitIds: ['pickled_eel_bone'],
    gaitStyle: 'perch_glide_hop',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '蹿上树杈吱吱轻叫并抛下松果，精准标出树洞与岩缝里的藏宝处',
    idleShopBehaviorZh: '坐在柜台榛果罐旁捧着坚果飞快啃咬，枫红大尾竖在身后像把小伞',
    tags: ['pet', 'companion', 'rare_morph', 'mapleleaf_squirrel', 'tiny_critter'],
    discoverySpec: Object.freeze({
      rarityTier: 2,
      familyId: 'forest_squirrel_companion',
      variantId: 'autumn_maple_crimson_gold_morph',
      appearanceSignature: 'morph_c9_mapleleaf_tail_squirrel_15shade',
      biomeTags: ['maple_highland_grove', 'oak_acorn_wood'],
      climateTags: ['temperate'],
      cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
      sourceEventTags: ['autumn_acorn_cache_raid', 'roasted_hazelnut_gift'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0x451a03,
        lowerLimb: 0x9a3412,
        belly: 0xfef3c7,
        coatBase: 0xea580c,
        coatMid: 0xdc2626,
        coatDorsal: 0x991b1b,
        morphSpot: 0xfbbf24,
        maneCrest: 0xffffff,
        muzzleInnerEar: 0xfdba74,
        nose: 0x292524,
        eye: 0x1c1917,
        eyeHighlight: 0xffffff,
        tackPad: 0x15803d,
        tackLeather: 0x78350f,
        tackMetal: 0xfacc15,
        tackTrim: 0xa3e635,
      };
      sculptSmallQuadrupedCompanion(g, pal, {
        legSpread: 3.4,
        torsoRx: 4.2,
        torsoRy: 4.0,
        hipY: 8,
        shoulderY: 10,
        headY: 16,
        headZ: 22,
        hindZ: 12,
        foreZ: 20,
      });
      const cx = g.midX;
      // White-tufted squirrel ears + towering S-curled maple-crimson & golden-edged umbrella plume tail
      g.mirroredSpine(
        [
          { x: cx - 2.4, y: 18.8, z: 21.5, r: 1.2, color: 0xdc2626 },
          { x: cx - 3.6, y: 23.5, z: 21.0, r: 0.75, color: 0xffffff },
        ],
        { channel: CH_COAT, stepsPerSeg: 10 }
      );
      g.sculptTaperedSpine(
        [
          { x: cx, y: 9.0, z: 10.5, r: 2.2, color: 0x991b1b },
          { x: cx, y: 15.5, z: 5.5, rx: 4.2, ry: 4.2, rz: 3.6, color: 0xdc2626 },
          { x: cx, y: 23.5, z: 6.5, rx: 4.6, ry: 4.0, rz: 3.8, color: 0xea580c },
          { x: cx, y: 27.5, z: 11.5, rx: 3.2, ry: 2.6, rz: 2.8, color: 0xfbbf24 },
        ],
        {
          channel: CH_COAT,
          stepsPerSeg: 18,
          colorFn: (_x, _y, _z, t, dx) => (Math.abs(dx) > 0.72 || t > 0.78 ? 0xfbbf24 : 0xdc2626),
        }
      );
    },
  }),

  // 24. 星点浮水母
  Object.freeze({
    id: 'c9_pet_starspot_float_jelly',
    eyelessWaiver: true,
    companionRole: 'companion',
    name: '星点浮水母',
    nameEn: 'Star-Speckled Tide Jelly',
    lore: '外海荧光潮池偶遇的半透蔚蓝星斑小水母，伞盖脉动碎金柔光，触腕轻系珍珠海螺铭牌，可在潮湿海风中低浮随行。',
    rigCategory: 'aquatic',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.3,
    voxelSizeMeters: 0.02,
    gridDims: [28, 30, 28],
    sculptScale: 0.76,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.15, y: 0, z: -0.15 }), max: Object.freeze({ x: 0.15, y: 0.42, z: 0.15 }) }),
    declaredPrimitives: 88,
    declaredVertices: 4700,
    prunePolicy: 'largest_component',
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    favoriteBaits: [{ itemId: 'luminous_plankton_drop', labelZh: '荧光浮游凝露', latentBondShift: 23 }],
    dislikedBaitIds: ['parched_rock_salt'],
    gaitStyle: 'perch_glide_hop',
    specialtyType: 'combat_feint_distract',
    cueActionZh: '伞盖轻盈舒张闪烁迷离星点微光，令近身敌手一时目眩迟疑',
    idleShopBehaviorZh: '在店堂琉璃水钵上方缓缓脉动幽蓝星光，宛如一盏活体夜灯',
    tags: ['pet', 'companion', 'rare_morph', 'starspot_jelly', 'tiny_critter'],
    discoverySpec: Object.freeze({
      rarityTier: 4,
      familyId: 'bioluminescent_jelly_companion',
      variantId: 'astral_cyan_starfleck_morph',
      appearanceSignature: 'morph_c9_starspot_float_jelly_15shade',
      biomeTags: ['bioluminescent_tidepool', 'coral_lagoon'],
      climateTags: ['coastal_humid', 'tropical_maritime'],
      cultureTags: ['kingdom_greyharbor_south'],
      sourceEventTags: ['spring_tide_glow_lagoon', 'plankton_dew_feeding'],
    }),
    sculpt(g) {
      const cx = g.midX;
      const cz = (g.nz - 1) * 0.5;
      // Domed translucent astral-blue bell cap with starlight gold & violet bioluminescent spots
      g.ellipsoid(
        cx,
        20.5,
        cz,
        10.2,
        7.8,
        10.2,
        (ix, iy, iz) => {
          if (iy < 16) return null;
          if (iy === 16) return ((ix + iz) & 1) === 0 ? 0xa5f3fc : 0x67e8f9;
          const star = ((ix * 7 + iz * 11 + iy * 5) % 13);
          if (star === 0) return 0xfef9c3;
          if (star === 4) return 0xc084fc;
          return iy > 24 ? 0x3b82f6 : iy > 20 ? 0x1d4ed8 : 0x0284c7;
        },
        CH_COAT
      );
      // Inner glowing gonad core & central frilled oral arms
      g.ellipsoid(cx, 18.0, cz, 4.6, 3.2, 4.6, 0xf0abfc, CH_COAT);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 17.5, z: cz, r: 2.8, color: 0xe879f9 },
          { x: cx + 1.0, y: 10.0, z: cz - 0.8, r: 1.8, color: 0x818cf8 },
          { x: cx - 0.8, y: 2.5, z: cz + 0.6, r: 1.0, color: 0xe0f2fe },
        ],
        { channel: CH_COAT, stepsPerSeg: 16 }
      );
      // 6 symmetrically curving outer ribbon tentacles reaching gently down
      const tentacleAngles = [
        [-5.8, -4.5, 0x38bdf8],
        [-6.4, 1.5, 0x2dd4bf],
        [-4.2, 5.8, 0x67e8f9],
      ];
      for (const [dx, dz, col] of tentacleAngles) {
        g.mirroredSpine(
          [
            { x: cx + dx, y: 16.5, z: cz + dz, r: 1.25, color: 0xa5f3fc },
            { x: cx + dx * 1.15, y: 9.5, z: cz + dz * 0.9, r: 0.95, color: col },
            { x: cx + dx * 0.85, y: 1.5, z: cz + dz * 1.1, r: 0.75, color: 0xe0f2fe },
          ],
          { channel: CH_COAT, stepsPerSeg: 14 }
        );
      }
      // Pearl, coral & gold conch identification clasp around oral pillar (CH_TACK)
      g.ellipsoid(cx, 13.5, cz, 3.6, 1.3, 3.6, (ix) => (Math.abs(ix - cx) > 2.4 ? 0xf43f5e : 0xf8fafc), CH_TACK);
      g.ellipsoid(cx, 12.2, cz + 3.6, 1.3, 1.4, 1.3, 0xfacc15, CH_TACK);
      g.mirroredSet(Math.round(cx - 3), 14, Math.round(cz + 2), 0x0d9488, CH_TACK);
    },
  }),

  // 25. 黑鼻寻宝犬
  Object.freeze({
    id: 'c9_pet_blacknose_truffle_hound',
    companionRole: 'companion',
    name: '黑鼻寻宝犬',
    nameEn: 'Black-Nosed Truffle Pup',
    lore: '橡林农庄培育的奶油卷毛黑鼻寻菌小猎犬，双耳微卷沾带麦色斑点，背系小巧铲袋皮鞍，嗅觉灵敏冠绝群宠。',
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.56,
    voxelSizeMeters: 0.023,
    gridDims: [26, 26, 36],
    sculptScale: 0.88,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.1495, y: 0, z: -0.3105 }), max: Object.freeze({ x: 0.1495, y: 0.437, z: 0.3105 }) }),
    declaredPrimitives: 88,
    declaredVertices: 4650,
    habitatMedium: 'land',
    dietType: 'omnivore',
    favoriteBaits: [{ itemId: 'buttered_marrow_biscuit', labelZh: '黄油骨髓脆饼', latentBondShift: 22 }],
    dislikedBaitIds: ['raw_chili_pod'],
    gaitStyle: 'bounding_trot',
    specialtyType: 'truffle_and_chest_sniff',
    cueActionZh: '湿润黑鼻贴地一路疾嗅，停在老树根旁欢快摇尾刨出松露与藏宝箱',
    idleShopBehaviorZh: '趴在门槛边摇着卷毛短尾迎客，熟客进门便亲昵蹭裤脚',
    tags: ['pet', 'companion', 'rare_morph', 'truffle_hound', 'small_fauna'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'truffle_hound_companion',
      variantId: 'cream_curl_apricot_ear_morph',
      appearanceSignature: 'morph_c9_blacknose_truffle_hound_15shade',
      biomeTags: ['oak_truffle_grove', 'pastoral_farmland'],
      climateTags: ['temperate'],
      cultureTags: ['kingdom_morningstar', 'commonwealth_copperanvil'],
      sourceEventTags: ['lost_truffle_basket_trail', 'marrow_biscuit_reward'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0x451a03,
        lowerLimb: 0xfef3c7,
        belly: 0xffffff,
        coatBase: 0xfef9c3,
        coatMid: 0xfde68a,
        coatDorsal: 0xd97706,
        morphSpot: 0xb45309,
        maneCrest: 0xfffbeb,
        muzzleInnerEar: 0xfcd34d,
        nose: 0x09090b,
        eye: 0x3f1d0b,
        eyeHighlight: 0xffffff,
        tackPad: 0x991b1b,
        tackLeather: 0x78350f,
        tackMetal: 0xfacc15,
        tackTrim: 0x2563eb,
      };
      sculptSmallQuadrupedCompanion(g, pal, {
        legSpread: 3.6,
        torsoRx: 4.8,
        torsoRy: 4.2,
        hipY: 9,
        shoulderY: 10,
        headY: 15,
        headZ: 27,
        hindZ: 11,
        foreZ: 22,
      });
      const cx = g.midX;
      // Curly apricot-spotted floppy hound ears, glossy black sniffer nose, wagging curl tail & side trowel saddlebags
      g.mirroredSpine(
        [
          { x: cx - 3.2, y: 17.0, z: 26.5, r: 1.5, color: 0xd97706 },
          { x: cx - 5.2, y: 11.5, z: 27.0, rx: 1.3, ry: 2.2, rz: 2.0, color: 0xb45309 },
        ],
        { channel: CH_COAT, stepsPerSeg: 12 }
      );
      g.ellipsoid(cx, 14.5, 32.5, 1.6, 1.5, 1.6, 0x09090b, CH_COAT);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 11.5, z: 9.5, r: 1.7, color: 0xfde68a },
          { x: cx, y: 17.5, z: 5.5, r: 1.6, color: 0xfef9c3 },
          { x: cx, y: 20.0, z: 7.2, r: 1.1, color: 0xffffff },
        ],
        { channel: CH_COAT, stepsPerSeg: 14 }
      );
      g.mirroredEllipsoid(cx - 5.4, 11.5, 16.5, 1.5, 2.4, 2.8, 0x78350f, CH_TACK);
    },
  }),

  // 26. 青瓷寄居蟹
  Object.freeze({
    id: 'c9_pet_celadon_hermit_crab',
    companionRole: 'companion',
    name: '青瓷寄居蟹',
    nameEn: 'Celadon-Shell Hermit Crab',
    lore: '珊瑚浅湾偶见的珊瑚红螯小寄居蟹，背负一只温润天青冰裂纹古瓷螺壳，壳腰缠着彩绳铜钱坠，横行碎步憨态可掬。',
    rigCategory: 'arachnid',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.26,
    voxelSizeMeters: 0.019,
    gridDims: [30, 26, 32],
    sculptScale: 0.72,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.171, y: 0, z: -0.1805 }), max: Object.freeze({ x: 0.171, y: 0.342, z: 0.1805 }) }),
    declaredPrimitives: 90,
    declaredVertices: 4350,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    favoriteBaits: [{ itemId: 'sweet_coconut_flake', labelZh: '甜椰肉薄片', latentBondShift: 20 }],
    dislikedBaitIds: ['bitter_soot_powder'],
    gaitStyle: 'waddle_scurry',
    specialtyType: 'rodent_and_fish_catch',
    cueActionZh: '挥舞大小珊瑚红双螯咔嚓夹住浅滩鱼虾，背着青瓷壳一路小跑献宝',
    idleShopBehaviorZh: '缩进天青瓷壳里冒出两只黑亮眼柄打量客人，仿佛一件会动的古玩',
    tags: ['pet', 'companion', 'rare_morph', 'celadon_hermit_crab', 'tiny_critter'],
    discoverySpec: Object.freeze({
      rarityTier: 3,
      familyId: 'hermit_crab_companion',
      variantId: 'celadon_crackle_shell_coral_claw_morph',
      appearanceSignature: 'morph_c9_celadon_hermit_crab_15shade',
      biomeTags: ['sunken_porcelain_shoal', 'sandy_cove'],
      climateTags: ['coastal_humid', 'tropical_maritime'],
      cultureTags: ['kingdom_greyharbor_south'],
      sourceEventTags: ['shipwreck_cove_shell_swap', 'coconut_flake_offering'],
    }),
    sculpt(g) {
      const cx = g.midX;
      // Coral-crimson cephalothorax & 3 pairs of jointed bent crab walking legs grounded at y = 0
      g.ellipsoid(cx, 4.5, 17.5, 5.4, 2.8, 5.2, 0xe11d48, CH_COAT);
      for (const [lz, zTip] of [[13, 12], [17, 17], [21, 23]]) {
        g.mirroredSpine(
          [
            { x: cx - 4.5, y: 4.5, z: lz, r: 1.4, color: 0xf43f5e },
            { x: cx - 9.2, y: 5.8, z: lz, r: 1.2, color: 0xfb7185 },
            { x: cx - 11.8, y: 0.8, z: zTip, r: 0.95, color: 0x9f1239 },
          ],
          { channel: CH_COAT, stepsPerSeg: 12 }
        );
        g.mirroredSet(Math.round(cx - 12), 0, zTip, 0x9f1239, CH_COAT);
      }
      // Asymmetric front chelae: oversized left crusher claw + nimble right pincher claw (+Z)
      g.sculptTaperedSpine(
        [
          { x: cx - 3.6, y: 4.2, z: 21.5, r: 1.6, color: 0xe11d48 },
          { x: cx - 6.5, y: 4.0, z: 26.5, rx: 3.0, ry: 2.4, rz: 3.4, color: 0xfb7185 },
          { x: cx - 4.2, y: 3.6, z: 29.8, r: 1.2, color: 0xfda4af },
        ],
        { channel: CH_COAT, stepsPerSeg: 14 }
      );
      g.sculptTaperedSpine(
        [
          { x: cx + 3.6, y: 4.2, z: 21.5, r: 1.4, color: 0xe11d48 },
          { x: cx + 5.8, y: 3.6, z: 26.0, rx: 2.0, ry: 1.8, rz: 2.6, color: 0xf97316 },
          { x: cx + 4.4, y: 3.4, z: 28.5, r: 0.95, color: 0xfecdd3 },
        ],
        { channel: CH_COAT, stepsPerSeg: 12 }
      );
      // Stalked eyes with glossy black tips & white catchlights
      g.mirroredSpine(
        [
          { x: cx - 1.8, y: 6.2, z: 22.0, r: 0.85, color: 0xfecdd3 },
          { x: cx - 2.4, y: 10.2, z: 23.8, r: 1.05, color: 0x0f172a },
        ],
        { channel: CH_COAT, stepsPerSeg: 10 }
      );
      g.mirroredSet(Math.round(cx - 2.4), 11, 24, 0xffffff, CH_COAT);
      // Multi-whorl conical spiral celadon crackle-glaze porcelain shell on back
      g.sculptTaperedSpine(
        [
          { x: cx, y: 8.5, z: 16.0, rx: 7.4, ry: 6.4, rz: 6.2, color: 0x2dd4bf },
          { x: cx + 0.8, y: 12.2, z: 11.5, rx: 5.8, ry: 5.2, rz: 5.0, color: 0x5eead4 },
          { x: cx - 0.6, y: 16.5, z: 8.0, rx: 4.0, ry: 3.8, rz: 3.8, color: 0x99f6e4 },
          { x: cx + 0.4, y: 20.5, z: 5.5, rx: 2.3, ry: 2.2, rz: 2.3, color: 0xccfbf1 },
          { x: cx, y: 23.2, z: 3.8, r: 1.0, color: 0xf8fafc },
        ],
        {
          channel: CH_COAT,
          stepsPerSeg: 18,
          colorFn: (x, y, z, t) => {
            if (((Math.round(x * 3 + y * 5 + z * 7)) % 11) === 0) return 0x0d9488;
            return lerpColorHex(0x2dd4bf, 0xccfbf1, t);
          },
        }
      );
      // Braided crimson cord & brass coin charm tied around celadon shell waist (CH_TACK)
      g.ellipsoid(cx, 11.0, 12.8, 6.6, 1.4, 5.6, (ix) => (Math.abs(ix - cx) > 5.4 ? 0xdc2626 : 0xb91c1c), CH_TACK);
      g.ellipsoid(cx - 7.0, 8.2, 13.0, 1.2, 2.0, 2.0, 0xfacc15, CH_TACK);
      g.set(Math.round(cx + 6.8), 11, 13, 0x38bdf8, CH_TACK);
    },
  }),

  // 27. 暖炉虎斑猫
  Object.freeze({
    id: 'c9_pet_hearth_tabby_cat',
    companionRole: 'companion',
    name: '暖炉虎斑猫',
    nameEn: 'Hearthside Amber Tabby Cat',
    lore: '旅店壁炉边偶遇的肉桂金玫瑰纹异色虎斑猫，四爪雪白如戴绒套，翠绿杏眼温润清亮，颈系蓝缎小鱼铜牌。',
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    voxelSizeMeters: 0.022,
    gridDims: [26, 28, 36],
    sculptScale: 1,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.11, y: 0, z: -0.33 }), max: Object.freeze({ x: 0.11, y: 0.594, z: 0.33 }) }),
    declaredPrimitives: 88,
    declaredVertices: 4500,
    habitatMedium: 'land',
    dietType: 'carnivore',
    favoriteBaits: [{ itemId: 'warm_cream_sprat', labelZh: '温奶小银鱼', latentBondShift: 22 }],
    dislikedBaitIds: ['sour_lemon_peel'],
    gaitStyle: 'padded_feline_prowl',
    specialtyType: 'rodent_and_fish_catch',
    cueActionZh: '悄然弓背潜行一跃按住阴影里的偷油灰鼠，轻喵一声昂起胡须',
    idleShopBehaviorZh: '蜷在柜台软垫上发出呼噜声烘爪，引得往来旅人纷纷驻足逗弄',
    tags: ['pet', 'companion', 'rare_morph', 'hearth_tabby_cat', 'small_fauna'],
    discoverySpec: Object.freeze({
      rarityTier: 2,
      familyId: 'domestic_tabby_cat_companion',
      variantId: 'cinnamon_rosette_white_mitten_morph',
      appearanceSignature: 'morph_c9_hearth_tabby_cat_15shade',
      biomeTags: ['hearthside_tavern', 'cobblestone_alley'],
      climateTags: ['temperate'],
      cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
      sourceEventTags: ['rainy_eve_tavern_porch_shelter', 'warm_sprat_saucer'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0xffffff,
        lowerLimb: 0xfef3c7,
        belly: 0xfffbeb,
        coatBase: 0xf59e0b,
        coatMid: 0xd97706,
        coatDorsal: 0x78350f,
        morphSpot: 0x9a3412,
        maneCrest: 0xfde68a,
        muzzleInnerEar: 0xfda4af,
        nose: 0xf43f5e,
        eye: 0x10b981,
        eyeHighlight: 0xfef9c3,
        tackPad: 0x1d4ed8,
        tackLeather: 0x1e3a8a,
        tackMetal: 0xfacc15,
        tackTrim: 0x38bdf8,
      };
      sculptSmallQuadrupedCompanion(g, pal, {
        legSpread: 3.4,
        torsoRx: 4.4,
        torsoRy: 3.9,
        hipY: 10,
        shoulderY: 10,
        headY: 16,
        headZ: 27,
        hindZ: 12,
        foreZ: 23,
      });
      const cx = g.midX;
      // Pointed feline ears with pink inner pinnae + graceful upright S-curved striped cat tail
      g.mirroredSpine(
        [
          { x: cx - 2.3, y: 18.8, z: 26.5, r: 1.35, color: 0xd97706 },
          { x: cx - 4.0, y: 23.2, z: 26.5, r: 0.7, color: 0x78350f },
        ],
        { channel: CH_COAT, stepsPerSeg: 12 }
      );
      g.mirroredSet(Math.round(cx - 3.0), 21, 27, 0xfda4af, CH_COAT);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 12.0, z: 10.2, r: 1.5, color: 0xd97706 },
          { x: cx, y: 18.5, z: 6.2, r: 1.45, color: 0x78350f },
          { x: cx, y: 24.0, z: 4.5, r: 1.35, color: 0xf59e0b },
          { x: cx, y: 25.8, z: 6.5, r: 1.05, color: 0xffffff },
        ],
        {
          channel: CH_COAT,
          stepsPerSeg: 16,
          colorFn: (_x, y, _z, t) => (t > 0.84 ? 0xffffff : ((Math.round(y * 0.5) & 1) === 0 ? 0x78350f : 0xf59e0b)),
        }
      );
    },
  }),

  // 28. 翠羽小山雀
  Object.freeze({
    id: 'c9_pet_jadeplume_chickadee',
    companionRole: 'companion',
    name: '翠羽小山雀',
    nameEn: 'Jade-Plumed Mountain Tit',
    lore: '翠环竹溪间偶见的翡翠背羽白颊小山雀，尾羽点缀天青微斑，颈挂迷你红果编绳坠，常停在旅人肩头叽喳引路。',
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.19,
    voxelSizeMeters: 0.018,
    gridDims: [24, 26, 28],
    sculptScale: 1,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.108, y: 0, z: -0.162 }), max: Object.freeze({ x: 0.108, y: 0.414, z: 0.162 }) }),
    declaredPrimitives: 84,
    declaredVertices: 4050,
    prunePolicy: 'largest_component',
    habitatMedium: 'air',
    dietType: 'omnivore',
    favoriteBaits: [{ itemId: 'peeled_sunflower_kernel', labelZh: '去壳葵花仁', latentBondShift: 20 }],
    dislikedBaitIds: ['salted_anchovy_paste'],
    gaitStyle: 'perch_glide_hop',
    specialtyType: 'night_camp_bark_watch',
    cueActionZh: '绕着林间岔路轻盈盘旋鸣叫，提醒队伍避开灌木后的伏兵',
    idleShopBehaviorZh: '在窗台花盆与算盘架间欢快蹦跳，啄食掌心葵花仁毫不怕生',
    tags: ['pet', 'companion', 'rare_morph', 'jadeplume_chickadee', 'tiny_critter'],
    discoverySpec: Object.freeze({
      rarityTier: 2,
      familyId: 'mountain_tit_companion',
      variantId: 'emerald_back_white_cheek_morph',
      appearanceSignature: 'morph_c9_jadeplume_chickadee_15shade',
      biomeTags: ['bamboo_mountain_stream', 'emerald_canopy'],
      climateTags: ['temperate_humid'],
      cultureTags: ['concord_emerald_bough'],
      sourceEventTags: ['misty_bamboo_branch_hop', 'sunflower_palm_perch'],
    }),
    sculpt(g) {
      const pal = {
        hoofClaw: 0x334155,
        lowerLimb: 0x64748b,
        belly: 0xf8fafc,
        coatBase: 0x10b981,
        coatMid: 0x059669,
        coatDorsal: 0x064e3b,
        morphSpot: 0x38bdf8,
        maneCrest: 0xa7f3d0,
        muzzleInnerEar: 0xffffff,
        nose: 0x0f172a,
        eye: 0x1e293b,
        eyeHighlight: 0xfef9c3,
        tackPad: 0xb91c1c,
        tackLeather: 0x78350f,
        tackMetal: 0xfbbf24,
        tackTrim: 0xf43f5e,
      };
      sculptAvianCompanion(g, pal, { bodyY: 10, headY: 18 });
      const cx = g.midX;
      // Signature chickadee snowy-white cheek patches & dark charcoal crown cap
      g.mirroredEllipsoid(cx - 2.6, 18.0, 16.5, 1.6, 1.8, 2.0, 0xffffff, CH_COAT);
      g.ellipsoid(cx, 21.2, 15.2, 3.0, 1.3, 3.2, 0x0f172a, CH_COAT);
    },
  }),
]);
