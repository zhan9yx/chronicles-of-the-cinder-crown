/**
 * @file src/content/packs/pets/rare_color_morph_companions/rareCritterSpecs.js
 * 14 Elusive Hidden-Encounter Companion Critters (`companionRole: 'companion'`,
 * `category: 'pet'`, `baseClass: 'TameablePetArchetypeBase'`,
 * `sizeTier: 'tiny_critter' | 'small_fauna'`).
 *
 * Every critter:
 * - Exposes >= 12 distinct surface color shades across anatomical coat/plumage/shell morphs & charms.
 * - Passes `validatePlainNaturalFaunaName` and carries complete `discoverySpec` (`companionEligible: true`).
 * - Zero external trademark terms and zero smooth geometry tokens.
 */

import {
  CH_COAT,
  CH_TACK,
  morphCellHash,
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
    voxelSizeMeters: 0.032,
    gridDims: [14, 15, 20],
    declaredPrimitives: 84,
    declaredVertices: 3200,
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
    sculpt(g, seed) {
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
      sculptSmallQuadrupedCompanion(g, pal, { legX: 3, seed });
      // Oversized frost-tipped fox ears & fluffy white-tipped brush tail
      g.mirroredBox(3, 11, 13, 4, 14, 14, (_ix, iy) => (iy === 14 ? 0xffffff : 0x0284c7), CH_COAT);
      g.box(5, 4, 0, 8, 8, 4, (_ix, _iy, iz) => (iz <= 1 ? 0xffffff : 0x38bdf8), CH_COAT);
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
    voxelSizeMeters: 0.03,
    gridDims: [16, 12, 18],
    declaredPrimitives: 84,
    declaredVertices: 3200,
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
    sculpt(g, seed) {
      for (const lz of [4, 11]) {
        g.mirroredBox(2, 0, lz, 3, 1, lz + 2, 0x134e4a, CH_COAT);
        g.mirroredBox(2, 1, lz, 4, 2, lz + 1, 0x0f766e, CH_COAT);
      }
      // Plastron & multi-layered translucent jade-glaze + gold-moss terraced carapace
      g.box(3, 1, 3, 12, 3, 13, 0xfef3c7, CH_COAT);
      g.box(2, 3, 3, 13, 7, 13, (ix, iy, iz) => {
        if (iy === 7) return 0x84cc16;
        const h = morphCellHash(ix, iy, iz, seed);
        if (h % 4 === 0) return 0x2dd4bf;
        if (h % 5 === 0) return 0xfacc15;
        return iy >= 5 ? 0x10b981 : 0x047857;
      }, CH_COAT);
      // Woven herb pannier strap & brass gourd charm on shell (CH_TACK: 4 shades)
      g.box(2, 3, 7, 13, 8, 9, (ix, iy) => (iy === 8 ? 0xb45309 : ix === 2 || ix === 13 ? 0x78350f : 0xd97706), CH_TACK);
      g.mirroredSet(2, 6, 8, 0xfde047, CH_TACK);
      g.box(6, 8, 7, 9, 10, 9, 0x65a30d, CH_TACK);
      // Terrapin head, beak, bright eyes & stubby tail
      g.box(6, 2, 13, 9, 5, 16, 0x14b8a6, CH_COAT);
      g.box(7, 2, 16, 8, 3, 17, 0x99f6e4, CH_COAT);
      g.mirroredSet(6, 4, 16, 0x1e293b, CH_COAT);
      g.mirroredSet(6, 4, 15, 0xffffff, CH_COAT);
      g.box(7, 2, 1, 8, 3, 3, 0x0f766e, CH_COAT);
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
    voxelSizeMeters: 0.031,
    gridDims: [14, 16, 16],
    declaredPrimitives: 84,
    declaredVertices: 3200,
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
    sculpt(g, seed) {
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
      sculptAvianCompanion(g, pal, { seed });
      // Upright golden owl ear-tuft plumes
      g.mirroredBox(3, 13, 10, 4, 15, 11, 0xfacc15, CH_COAT);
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
    voxelSizeMeters: 0.02,
    gridDims: [16, 12, 18],
    declaredPrimitives: 84,
    declaredVertices: 3100,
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
    sculpt(g, seed) {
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
        legX: 4,
        torsoY0: 2,
        torsoY1: 5,
        headY0: 4,
        headY1: 7,
        seed,
      });
      // Translucent amethyst-cyan dorsal & lateral crystal wing-fins + plump leopard-gecko tail
      g.mirroredBox(1, 5, 6, 3, 9, 11, (ix) => (ix === 1 ? 0x67e8f9 : 0xc084fc), CH_COAT);
      g.box(6, 2, 0, 9, 5, 4, (_ix, _iy, iz) => (iz % 2 === 0 ? 0xa855f7 : 0xfdba74), CH_COAT);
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
    voxelSizeMeters: 0.028,
    gridDims: [14, 14, 18],
    declaredPrimitives: 82,
    declaredVertices: 3100,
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
    sculpt(g, seed) {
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
        legX: 3,
        torsoY0: 2,
        torsoY1: 7,
        headY0: 6,
        headY1: 10,
        seed,
      });
      // Soft drooping peach-tipped lop ears & round cotton puff tail
      g.mirroredBox(2, 5, 13, 2, 10, 15, (_ix, iy) => (iy <= 6 ? 0xfda4af : 0xfff1f2), CH_COAT);
      g.box(5, 4, 2, 8, 7, 4, 0xffffff, CH_COAT);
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
    gridDims: [14, 15, 16],
    declaredPrimitives: 82,
    declaredVertices: 3000,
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
    sculpt(g, seed) {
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
      sculptAvianCompanion(g, pal, { seed });
      // Radiant fan-shaped golden crown crest
      g.box(6, 13, 9, 7, 14, 13, 0xfacc15, CH_COAT);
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
    voxelSizeMeters: 0.034,
    gridDims: [16, 12, 20],
    declaredPrimitives: 84,
    declaredVertices: 3200,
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
    sculpt(g, seed) {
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
        legX: 3,
        torsoY0: 2,
        torsoY1: 6,
        torsoZ0: 4,
        torsoZ1: 14,
        headY0: 4,
        headY1: 8,
        seed,
      });
      // Signature golden-amber dorsal mantle stripe from brow to stubby tail
      g.box(5, 6, 3, 10, 7, 16, (_ix, _iy, iz) => (iz % 3 === 0 ? 0xfef08a : 0xfbbf24), CH_COAT);
      g.box(6, 4, 1, 9, 6, 4, 0xd97706, CH_COAT);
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
    voxelSizeMeters: 0.033,
    gridDims: [14, 12, 20],
    declaredPrimitives: 84,
    declaredVertices: 3200,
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
    sculpt(g, seed) {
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
        legX: 3,
        torsoY0: 2,
        torsoY1: 5,
        torsoZ0: 5,
        torsoZ1: 14,
        headY0: 4,
        headY1: 8,
        seed,
      });
      // Tapered muscular swimmer rudder tail (-Z)
      g.box(5, 2, 0, 8, 4, 5, (_ix, _iy, iz) => (iz <= 1 ? 0x1e293b : 0x64748b), CH_COAT);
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
    voxelSizeMeters: 0.02,
    gridDims: [14, 16, 18],
    declaredPrimitives: 84,
    declaredVertices: 3100,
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
    sculpt(g, seed) {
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
        legX: 3,
        torsoY0: 2,
        torsoY1: 6,
        torsoZ0: 5,
        torsoZ1: 12,
        headY0: 6,
        headY1: 10,
        seed,
      });
      // Tufted white ear tips + towering maple-crimson & gold-edged curled plume tail
      g.mirroredBox(3, 10, 12, 4, 12, 13, 0xffffff, CH_COAT);
      g.box(4, 4, 1, 9, 14, 5, (ix, iy) => ((ix === 4 || ix === 9 || iy >= 13) ? 0xfbbf24 : 0xdc2626), CH_COAT);
    },
  }),

  // 24. 星点浮水母
  Object.freeze({
    id: 'c9_pet_starspot_float_jelly',
    companionRole: 'companion',
    name: '星点浮水母',
    nameEn: 'Star-Speckled Tide Jelly',
    lore: '外海荧光潮池偶遇的半透蔚蓝星斑小水母，伞盖脉动碎金柔光，触腕轻系珍珠海螺铭牌，可在潮湿海风中低浮随行。',
    rigCategory: 'aquatic',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.3,
    voxelSizeMeters: 0.022,
    gridDims: [14, 16, 14],
    declaredPrimitives: 84,
    declaredVertices: 3100,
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
    sculpt(g, seed) {
      // Grounded trailing ribbon tentacles at y = 0..7 supporting stepped umbrella bell cap at y = 7..15
      for (const [tx, tz, col] of [
        [4, 4, 0x38bdf8],
        [9, 4, 0x818cf8],
        [4, 9, 0x2dd4bf],
        [9, 9, 0x67e8f9],
      ]) {
        g.box(tx, 0, tz, tx + 1, 7, tz + 1, (_ix, iy) => (iy === 0 ? 0xe0f2fe : col), CH_COAT);
      }
      g.box(6, 2, 6, 7, 8, 7, 0xf0abfc, CH_COAT);

      // Pearl & coral identification clasp band around central oral pillar (CH_TACK: 4 shades)
      g.box(5, 5, 5, 8, 7, 8, (ix, iy) => (iy === 7 ? 0xf8fafc : ix === 5 ? 0xf43f5e : 0x0d9488), CH_TACK);
      g.set(6, 5, 8, 0xfacc15, CH_TACK);

      // Stepped starry-speckled umbrella bell cap (y = 8..15)
      g.box(2, 8, 2, 11, 12, 11, (ix, iy, iz) => {
        if (iy === 8) return 0xa5f3fc;
        const h = morphCellHash(ix, iy, iz, seed);
        if (h % 5 === 0) return 0xfef08a;
        if (h % 4 === 0) return 0xc084fc;
        return iy >= 11 ? 0x1d4ed8 : 0x0284c7;
      }, CH_COAT);
      g.box(4, 12, 4, 9, 15, 9, (ix, iy, iz) => ((ix + iy + iz) % 3 === 0 ? 0xfef9c3 : 0x3b82f6), CH_COAT);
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
    voxelSizeMeters: 0.032,
    gridDims: [14, 14, 20],
    declaredPrimitives: 84,
    declaredVertices: 3200,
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
    sculpt(g, seed) {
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
      sculptSmallQuadrupedCompanion(g, pal, { legX: 3, seed });
      // Curly apricot-spotted floppy hound ears, prominent black sniffer nose & side truffle pouch
      g.mirroredBox(2, 7, 13, 2, 10, 15, 0xb45309, CH_COAT);
      g.box(6, 8, 18, 7, 9, 19, 0x09090b, CH_COAT);
      g.mirroredBox(2, 5, 8, 2, 7, 10, 0x78350f, CH_TACK);
      g.box(6, 7, 2, 7, 10, 4, 0xfde68a, CH_COAT);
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
    voxelSizeMeters: 0.02,
    gridDims: [16, 13, 18],
    declaredPrimitives: 84,
    declaredVertices: 3100,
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
    sculpt(g, seed) {
      // Walking crab legs grounded at y = 0 + asymmetric coral-crimson pincers (+Z)
      for (const lz of [6, 9, 12]) {
        g.mirroredBox(2, 0, lz, 3, 2, lz, 0x9f1239, CH_COAT);
        g.mirroredBox(3, 2, lz, 5, 3, lz, 0xf43f5e, CH_COAT);
      }
      g.box(4, 1, 5, 11, 4, 13, 0xe11d48, CH_COAT);
      // Asymmetric front chelae
      g.box(2, 1, 13, 6, 4, 17, (_ix, iy) => (iy === 4 ? 0xfda4af : 0xfb7185), CH_COAT);
      g.box(10, 1, 13, 12, 3, 16, 0xf97316, CH_COAT);
      // Stalked eyes
      g.mirroredBox(6, 4, 13, 6, 6, 14, 0xfecdd3, CH_COAT);
      g.mirroredSet(6, 6, 14, 0x0f172a, CH_COAT);

      // Stepped spiral celadon porcelain shell on back (y = 3..12, z = 2..11)
      g.box(3, 3, 2, 12, 9, 11, (ix, iy, iz) => {
        const h = morphCellHash(ix, iy, iz, seed);
        if (h % 5 === 0) return 0xf8fafc;
        if (h % 4 === 0) return 0x5eead4;
        return iy >= 7 ? 0x99f6e4 : 0x2dd4bf;
      }, CH_COAT);
      g.box(5, 9, 3, 10, 12, 8, (_ix, iy) => (iy === 12 ? 0xccfbf1 : 0x0d9488), CH_COAT);

      // Braided cord & brass coin charm tied around shell waist (CH_TACK: 4 shades)
      g.box(3, 5, 6, 12, 6, 7, (ix) => (ix === 3 || ix === 12 ? 0xdc2626 : 0xb91c1c), CH_TACK);
      g.box(2, 3, 6, 2, 5, 7, 0xfacc15, CH_TACK);
      g.set(13, 5, 6, 0x38bdf8, CH_TACK);
      g.set(7, 9, 9, 0x78350f, CH_TACK);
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
    voxelSizeMeters: 0.03,
    gridDims: [14, 14, 19],
    declaredPrimitives: 84,
    declaredVertices: 3150,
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
    sculpt(g, seed) {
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
      sculptSmallQuadrupedCompanion(g, pal, { legX: 3, seed });
      // Pointed feline ears & upright S-curved striped cat tail
      g.mirroredBox(3, 11, 13, 4, 13, 14, 0x78350f, CH_COAT);
      g.box(6, 6, 2, 7, 12, 4, (_ix, iy) => (iy === 12 ? 0xffffff : iy % 2 === 0 ? 0x78350f : 0xf59e0b), CH_COAT);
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
    gridDims: [14, 14, 16],
    declaredPrimitives: 82,
    declaredVertices: 3000,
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
    sculpt(g, seed) {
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
      sculptAvianCompanion(g, pal, { seed });
    },
  }),
]);
