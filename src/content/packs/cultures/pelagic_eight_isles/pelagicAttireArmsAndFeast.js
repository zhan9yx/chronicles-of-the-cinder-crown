/**
 * @file src/content/packs/cultures/pelagic_eight_isles/pelagicAttireArmsAndFeast.js
 * Cultural Garments (2), Voyager Weapons & Instruments (2), Island Feast Dishes (2),
 * Twin-Outrigger Crab-Claw Proa Vessel (1), and Sunken Navigator Monolith Atoll (1)
 * for Track C Subagent C3-10 (`cultures/pelagic_eight_isles`).
 */

import {
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  OffshoreIslandAndSeaEncounterBase,
  SEAFARING_PROPULSION_RIG_TYPES,
  SeafaringVesselArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  PELAGIC_MATERIAL_KEYS,
  buildPelagicVisual,
} from './pelagicVoxelMesher.js';
import {
  makeIconRecipe,
  makeSocketTransform,
} from './pelagicArchitectureAndHome.js';

/* ============================================================================
 * 3. Two Cultural Garments (IsekaiRelicAndGuildArtifactBase, category = 'garment')
 * ========================================================================== */

function createPelagicGarmentEntry(spec) {
  const iconRecipe = makeIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.garment;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_garment_display`,
      kind: 'aabb',
      layerMask: 0,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: spec.bounds,
    }),
  ]);

  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
    bodyMask: Object.freeze([...spec.bodyMask]),
    preserveMask: Object.freeze([...spec.preserveMask]),
    requiredBones: Object.freeze([...spec.requiredBones]),
    clearanceByRegion: Object.freeze({ ...spec.clearanceByRegion }),
    incompatibleTags: Object.freeze([...spec.incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: 'pelagic_eight_isles_voyager',
    acquisitionChannels: Object.freeze(['greyharbor_island_trader', 'pelagic_atoll_barter']),
    iconRecipe,
  });

  const budget = Object.freeze({
    category: 'garment',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([
      PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
      PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
    ]),
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const entry = Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: 'cultures',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders,
    budget,
    iconRecipe,
    garmentMeta,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'unidentified_relic',
        requiredGuildPlateRank: 'E',
        appraisalDifficultyDc: 12,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.maskedNameZh,
          maskedLoreZh: '沾有远洋盐霜的群岛古法织物，需辨识贝珠走线以确认其护航祝福。',
          apparentRarity: 'uncommon',
          disguisedStats: { armorBonus: 0, weightKg: 1.1 },
          suspiciousAuraHintZh: '海风拂过贝珠领口时传来温润潮声',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: spec.trueStats,
          passivePowers: spec.passivePowers,
          otherworldInscriptionZh: spec.inscriptionZh,
        },
      });
      inst.garmentMeta = garmentMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildPelagicVisual(entry, ctx);
    },
  });

  return entry;
}

export const PELAGIC_GARMENT_ENTRIES = Object.freeze([
  // 3A. c3_pi_garment_shell_beaded_voyager_tunic (upper_outfit, shellLayer 2, 0.022m)
  createPelagicGarmentEntry({
    id: 'c3_pi_garment_shell_beaded_voyager_tunic',
    name: '八岛贝珠编织逐浪航海短衫',
    nameEn: 'Eight-Isles Shell-Beaded Wave-Chaser Voyager Tunic',
    lore:
      '以抗盐黄槿树皮纤维与海岛细麻混纺的开衩航海短衫。领口缀满珍珠母贝串珠，胸前佩海龟甲星向护心佩，腰束黑曜石扣织带，遇浪速干且行动矫健。',
    maskedNameZh: '盐霜贝珠树皮短衫',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.022,
    voxelSizeMeters: 0.03,
    declaredPrimitives: 10,
    declaredVertices: 248,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'FOREARM_L', 'FOREARM_R', 'HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R'],
    clearanceByRegion: {
      CHEST: 0.022,
      BACK: 0.022,
      ABDOMEN: 0.022,
      UPPER_ARM_L: 0.022,
      UPPER_ARM_R: 0.022,
    },
    incompatibleTags: ['heavy_plate_cuirass'],
    defaultPrimaryDyeId: 'dye_lagoon_teal',
    defaultSecondaryDyeId: 'dye_pandanus_sand',
    trueStats: { acBonus: 1, swimSpeedBonusMps: 1.2, coldSaltSprayResistPct: 15 },
    passivePowers: ['潮汐速干织面', '星盘操帆协调'],
    inscriptionZh: '愿八海暖流常托舟楫。',
    tags: [
      'culture_pelagic_eight_isles',
      'garment',
      'upper_outfit',
      'voyager_tunic',
      'shell_beaded',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.42, y: 0, z: -0.18 }),
      max: Object.freeze({ x: 0.42, y: 0.72, z: 0.18 }),
    }),
  }),

  // 3B. c3_pi_garment_sea_hawk_feather_headband (headwear_hat, shellLayer 2, 0.020m)
  createPelagicGarmentEntry({
    id: 'c3_pi_garment_sea_hawk_feather_headband',
    name: '白腹海雕羽饰藤编额冠',
    nameEn: 'White-Bellied Sea-Hawk Plume Rattan Brow Headband',
    lore:
      '八岛资深引航员获授的柔韧省藤编织额冠。正中镶嵌日曜珍珠母贝圆章，斜插三枚天然蜕落的白腹海雕主羽，在咸湿海雾中亦能护目辨向。',
    maskedNameZh: '海羽藤编旧额箍',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.02,
    voxelSizeMeters: 0.025,
    declaredPrimitives: 12,
    declaredVertices: 280,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'BACK'],
    requiredBones: ['head', 'neck'],
    clearanceByRegion: { NECK: 0.02 },
    incompatibleTags: ['closed_visored_helm'],
    defaultPrimaryDyeId: 'dye_sea_hawk_ivory',
    defaultSecondaryDyeId: 'dye_driftwood_umber',
    trueStats: { perceptionBonus: 1, navigatorBearingBonus: 2 },
    passivePowers: ['破雾鹰眼远眺', '逆风定星心神'],
    inscriptionZh: '随白雕掠波之处必见浅礁淡水。',
    tags: [
      'culture_pelagic_eight_isles',
      'garment',
      'headwear_hat',
      'sea_hawk_feather',
      'navigator_crown',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.15, y: 0, z: -0.15 }),
      max: Object.freeze({ x: 0.15, y: 0.325, z: 0.175 }),
    }),
  }),
]);

/* ============================================================================
 * 4. Voyager Weapon & Musical Instrument (IsekaiRelicAndGuildArtifactBase, weapon_tool)
 *    Strict unit-quaternion attachmentProfile (|q| === 1.0)
 * ========================================================================== */

function createPelagicWeaponOrInstrumentEntry(spec) {
  const iconRecipe = makeIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.weapon_tool;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_bounds`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: spec.bounds,
    }),
  ]);

  const attachmentProfile = Object.freeze({
    primarySocket: spec.primarySocket,
    primaryGrip: spec.primaryGrip,
    secondarySocket: spec.secondarySocket,
    secondaryGrip: spec.secondaryGrip,
    stowSocket: spec.stowSocket,
    stowGrip: spec.stowGrip,
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze([...spec.exclusiveChannels]),
  });

  const budget = Object.freeze({
    category: 'weapon_tool',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([
      PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
      PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
    ]),
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const entry = Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: 'cultures',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders,
    attachmentProfile,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: 13,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.maskedNameZh,
          maskedLoreZh: '带有椰棕绳绑扎痕迹的外海古木器物，需仔细鉴定刃口或琴腔铭文。',
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: spec.weightKg },
          suspiciousAuraHintZh: '木纹深处回荡着海岛火山与潮汐的韵律',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: spec.trueStats,
          passivePowers: spec.passivePowers,
          otherworldInscriptionZh: spec.inscriptionZh,
        },
      });
      inst.attachmentProfile = attachmentProfile;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildPelagicVisual(entry, ctx);
    },
  });

  return entry;
}

export const PELAGIC_WEAPON_INSTRUMENT_ENTRIES = Object.freeze([
  // 4A. c3_pi_wep_obsidian_tooth_shark_paddle_club (grip.R + grip.L, stow back.high)
  createPelagicWeaponOrInstrumentEntry({
    id: 'c3_pi_wep_obsidian_tooth_shark_paddle_club',
    name: '黑曜石嵌刃战桨棒',
    nameEn: 'Obsidian Shark-Tooth War-Paddle Club',
    lore:
      '八岛护航武士兼具划舟与近战之能的铁木重型战桨棒。阔叶桨身两侧以椰棕细绳紧缚六枚打制锋锐的火山黑曜石鲨齿片，中轴嵌珍珠母贝领航星纹。',
    maskedNameZh: '嵌黑石片的重木船桨',
    requiredGuildPlateRank: 'D',
    voxelSizeMeters: 0.025,
    declaredPrimitives: 13,
    declaredVertices: 336,
    weightKg: 3.2,
    primarySocket: 'grip.R',
    primaryGrip: makeSocketTransform('grip.R', 'hand.R', 0, 0.36, 0, 0, 0, 0, 1),
    secondarySocket: 'grip.L',
    secondaryGrip: makeSocketTransform('grip.L', 'hand.L', 0, 0.14, 0, 0, 0, 0, 1),
    stowSocket: 'back.high',
    // sin(15 deg) = 0.2588190451, cos(15 deg) = 0.9659258263 => exact unit quaternion
    stowGrip: makeSocketTransform(
      'back.high',
      'chest',
      0.06,
      0.52,
      -0.14,
      0,
      0,
      0.2588190451,
      0.9659258263
    ),
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_RIGHT'],
    trueStats: { damageDice: '1d10', damageType: 'slashing_bludgeoning', oarRowBoostPct: 18 },
    passivePowers: ['黑曜锯齿破甲割裂', '急流应急划桨推进'],
    inscriptionZh: '平波为桨，惊涛为刃。',
    tags: [
      'culture_pelagic_eight_isles',
      'weapon_tool',
      'war_paddle_club',
      'obsidian_tooth',
      'two_handed',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.15, y: 0, z: -0.05 }),
      max: Object.freeze({ x: 0.15, y: 1.35, z: 0.05 }),
    }),
  }),

  // 4B. c3_pi_inst_koa_wood_four_string_ukulele (grip.L + grip.R, stow back.low)
  createPelagicWeaponOrInstrumentEntry({
    id: 'c3_pi_inst_koa_wood_four_string_ukulele',
    name: '火山相思木四弦海岛小琴',
    nameEn: 'Volcanic Koa-Wood Four-String Island Ukulele',
    lore:
      '选用火山坡地陈年虎纹相思木掏制共鸣箱的四弦拨弦小琴。音孔边缘镶嵌珍珠母贝碎花，音色清脆欢快如浪花拍岸，吟游诗人与水手夜泊环礁时常以此伴唱星航歌谣。',
    maskedNameZh: '虎纹红木四弦小拨琴',
    requiredGuildPlateRank: 'E',
    voxelSizeMeters: 0.02,
    declaredPrimitives: 11,
    declaredVertices: 272,
    weightKg: 0.85,
    primarySocket: 'grip.L',
    primaryGrip: makeSocketTransform('grip.L', 'hand.L', 0, 0.44, 0, 0, 0, 0, 1),
    secondarySocket: 'grip.R',
    secondaryGrip: makeSocketTransform('grip.R', 'hand.R', 0.04, 0.16, 0.05, 0, 0, 0, 1),
    stowSocket: 'back.low',
    // sin(-10 deg) = -0.1736481777, cos(-10 deg) = 0.9848077530 => exact unit quaternion
    stowGrip: makeSocketTransform(
      'back.low',
      'spine',
      -0.05,
      0.26,
      -0.12,
      0,
      0,
      -0.1736481777,
      0.984807753
    ),
    exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_CENTER'],
    trueStats: { bardicSpellSaveDcBonus: 1, campMoraleRecoveryBonus: 3 },
    passivePowers: ['环礁暖风激励和弦', '远航思乡安抚曲'],
    inscriptionZh: '四弦轻拨，八岛皆成故里。',
    tags: [
      'culture_pelagic_eight_isles',
      'weapon_tool',
      'musical_instrument',
      'koa_ukulele',
      'bard_focus',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.12, y: 0, z: -0.04 }),
      max: Object.freeze({ x: 0.12, y: 0.64, z: 0.06 }),
    }),
  }),
]);

/* ============================================================================
 * 5. Two Island Feast Dishes & Tableware (MonsterCulinaryIngredientAndDishBase)
 *    category = 'dish_tableware' | bounds.min.y = 0 | declaredDrawCalls = 1
 * ========================================================================== */

function createPelagicDishEntry(spec) {
  const iconRecipe = makeIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.dish_tableware;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_platter`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: spec.bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: 'dish_tableware',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys: Object.freeze([PELAGIC_MATERIAL_KEYS.CULINARY_FEAST_MATTE]),
    instanced: false,
    voxelSizeMeters: 0.02,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const entry = Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'dish_tableware',
    domain: 'cultures',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        entryKind: 'dish',
        sourceMonsterIds: spec.sourceMonsterIds,
        anatomicalPartId: spec.anatomicalPartId,
        prepRequirements: spec.prepRequirements,
        cookwareAndHeatSpec: spec.cookwareAndHeatSpec,
        nutritionAndBuffs: spec.nutritionAndBuffs,
        companionTastingHooks: spec.companionTastingHooks,
        defaultTastingLineZh: spec.defaultTastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      return buildPelagicVisual(entry, ctx);
    },
  });

  return entry;
}

export const PELAGIC_DISH_ENTRIES = Object.freeze([
  // 5A. c3_pi_dish_banana_leaf_lava_roast_grouper (dish, declaredDrawCalls: 1)
  createPelagicDishEntry({
    id: 'c3_pi_dish_banana_leaf_lava_roast_grouper',
    name: '芭蕉叶火山石烤红东星斑',
    nameEn: 'Banana-Leaf Lava-Stone Roasted Coral Trout Grouper',
    lore:
      '八岛渔获庆典主菜。将珊瑚礁鲜捕红东星斑去鳃剔刺，裹入新鲜芭蕉叶置于烧热的玄武火山石板上焖烤锁汁，佐青柠辣椒与烤芋头，鱼皮焦香而鱼肉雪白弹嫩。',
    declaredPrimitives: 8,
    declaredVertices: 208,
    sourceMonsterIds: ['pelagic_reef_crimson_grouper'],
    anatomicalPartId: 'whole_scaled_fillet',
    prepRequirements: [
      {
        stepId: 'grouper_prep_gall_clean',
        method: 'detoxify',
        labelZh: '剔除礁鱼苦胆与背鳍毒棘并涂抹青柠海盐',
        checkSkill: '求生',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'reef_ciguatera_tingle',
        failureDescZh: '背鳍微毒未净导致唇舌发麻，饱腹增益减半',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'stone_oven',
      heatLevel: 'roaring_sear',
      cookDurationSec: 16,
      requiredIngredients: [
        { ingredientId: 'ing_reef_crimson_grouper', qty: 1 },
        { ingredientId: 'ing_fresh_banana_leaf', qty: 2 },
      ],
      optionalSeasonings: ['sea_lime_zest', 'island_bird_chili'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 820,
      satietyRestore: 62,
      hpRestore: 26,
      manaRestore: 10,
      durationMinutes: 45,
      statModifiers: { CON: 1, DEX: 1 },
      resistancesGranted: ['fire'],
      statusCures: ['exhaustion_mild'],
      wellFedBuffId: 'buff_pelagic_lava_grouper_vigor',
      wellFedBuffNameZh: '火山芭蕉烤斑饱腹壮魄',
    },
    companionTastingHooks: {
      companion_sailor_navigator: {
        rating: 'loved',
        lineZh: '芭蕉叶清香渗进火山石炙烤的东星斑鱼皮里，这正是八秘岛归航宴的头等美味！',
        moraleDelta: 8,
        affinityDelta: 4,
      },
    },
    defaultTastingLineZh: '滚烫火山石锁住了芭蕉叶与海鱼的鲜甜汁水，令人精神一振！',
    tags: [
      'culture_pelagic_eight_isles',
      'dish_tableware',
      'dish',
      'lava_roast_grouper',
      'island_feast',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.24, y: 0, z: -0.16 }),
      max: Object.freeze({ x: 0.24, y: 0.18, z: 0.16 }),
    }),
  }),

  // 5B. c3_pi_dish_carved_coconut_pineapple_nectar (dish, declaredDrawCalls: 1)
  createPelagicDishEntry({
    id: 'c3_pi_dish_carved_coconut_pineapple_nectar',
    name: '雕花椰壳盏冰镇凤梨椰乳饮',
    nameEn: 'Carved Coconut-Goblet Chilled Pineapple-Coconut Nectar',
    lore:
      '以精雕海浪纹老椰壳为盏、露兜草方垫承托的海岛消暑甘饮。将火山砂壤熟透的金凤梨捣汁，调入冰泉镇过的初榨浓椰乳，杯沿斜插鲜凤梨角与细竹吸管。',
    declaredPrimitives: 7,
    declaredVertices: 212,
    sourceMonsterIds: ['island_sun_pineapple_grove'],
    anatomicalPartId: 'golden_nectar_pulp',
    prepRequirements: [
      {
        stepId: 'pineapple_prep_brine_soak',
        method: 'acid_neutralize',
        labelZh: '以淡海盐泉水浸泡凤梨果肉中和蛋白酶涩感',
        checkSkill: '自然',
        checkDc: 11,
        mandatoryForEdibility: false,
        failurePenaltyType: 'tongue_tartness',
        failureDescZh: '果酸略显扎口，法力恢复小幅降低',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 8,
      requiredIngredients: [
        { ingredientId: 'ing_pelagic_sweet_coconut', qty: 1 },
        { ingredientId: 'ing_volcanic_gold_pineapple', qty: 1 },
      ],
      optionalSeasonings: ['crushed_glacier_ice', 'pandan_leaf_drop'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 360,
      satietyRestore: 28,
      hpRestore: 12,
      manaRestore: 28,
      durationMinutes: 40,
      statModifiers: { WIS: 1 },
      resistancesGranted: ['cold'],
      statusCures: ['heatstroke_fatigue'],
      wellFedBuffId: 'buff_pelagic_coconut_nectar_refresh',
      wellFedBuffNameZh: '椰乳凤梨沁凉醒神',
    },
    companionTastingHooks: {
      companion_apothecary_herbalist: {
        rating: 'loved',
        lineZh: '椰乳温润包裹着凤梨果香，海上燥热顿时消散无踪。',
        moraleDelta: 7,
        affinityDelta: 4,
      },
    },
    defaultTastingLineZh: '清甜冰爽的凤梨椰乳顺着竹管滑入喉间，暑气顿消！',
    tags: [
      'culture_pelagic_eight_isles',
      'dish_tableware',
      'dish',
      'coconut_nectar',
      'tropical_drink',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.12, y: 0, z: -0.12 }),
      max: Object.freeze({ x: 0.12, y: 0.34, z: 0.12 }),
    }),
  }),
]);

/* ============================================================================
 * 6A. Twin-Outrigger Crab-Claw Proa Vessel (SeafaringVesselArchetypeBase)
 *     draftDepthM = 0.65 | bounds.min.y = -0.65 | single_mast_lateen | helm/sail/pet stations
 * ========================================================================== */

function createPelagicOutriggerProaEntry() {
  const id = 'c3_pi_vessel_outrigger_crabclaw_proa';
  const name = '八岛双舷外浮木蟹爪帆轻舟';
  const nameEn = 'Eight-Isles Twin-Outrigger Crab-Claw Sail Proa';
  const lore =
    '外海八秘岛航海家横越珊瑚浅滩与远洋信风带的双舷外支架轻舟。主船体以整根相思大木凿制（吃水仅 0.65 米，可自由进出浅环礁），左右横梁对称伸出轻木浮筒抗击侧浪，主桅斜张露兜叶编织蟹爪三角帆，设船尾舵桨、主桅操帆与船首海龟图腾宠物迎风站位。';
  const tags = [
    'culture_pelagic_eight_isles',
    'vessel',
    'outrigger_proa',
    'single_mast_lateen',
    'shallow_draft',
    'greyharbor_south',
  ];

  const iconRecipe = makeIconRecipe(id);
  const budgetCap = ASSET_BUDGETS.vessel;
  const bounds = Object.freeze({
    min: Object.freeze({ x: -2.86, y: -0.65, z: -4.42 }),
    max: Object.freeze({ x: 2.86, y: 4.68, z: 4.68 }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: 'col_c3_pi_proa_main_hull',
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.78, y: -0.65, z: -4.42 }),
        max: Object.freeze({ x: 0.78, y: 1.3, z: 4.68 }),
      }),
    }),
    Object.freeze({
      id: 'col_c3_pi_proa_outrigger_span',
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -2.86, y: -0.39, z: -2.86 }),
        max: Object.freeze({ x: 2.86, y: 1.17, z: 2.86 }),
      }),
    }),
  ]);

  const budget = Object.freeze({
    category: 'vessel',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: 23,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: 660,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([
      PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
      PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
    ]),
    instanced: false,
    voxelSizeMeters: 0.13,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const deckStationAnchors = [
    {
      stationId: 'proa_stern_sweep_helm',
      role: 'helm',
      labelZh: '船尾长桨掌舵位',
      localOffset: { x: 0.0, y: 1.17, z: -3.2 },
    },
    {
      stationId: 'proa_crabclaw_mast_trim',
      role: 'sail_trim',
      labelZh: '蟹爪主桅缭绳操帆位',
      localOffset: { x: 0.0, y: 1.17, z: 0.25 },
    },
    {
      stationId: 'proa_port_aka_lookout',
      role: 'crew_deck',
      labelZh: '左舷横梁压舷观海位',
      localOffset: { x: -1.45, y: 1.17, z: -0.2 },
    },
    {
      stationId: 'proa_starboard_aka_lookout',
      role: 'crew_deck',
      labelZh: '右舷横梁压舷警戒位',
      localOffset: { x: 1.45, y: 1.17, z: -0.2 },
    },
    {
      stationId: 'proa_turtle_prow_pet_perch',
      role: 'pet_station',
      labelZh: '船首海龟图腾宠物迎风位',
      localOffset: { x: 0.0, y: 1.32, z: 3.75 },
    },
  ];

  const entry = Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'vessel',
    domain: 'cultures',
    baseClass: 'SeafaringVesselArchetypeBase',
    tags: Object.freeze(tags),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      return new SeafaringVesselArchetypeBase({
        id,
        name,
        nameEn,
        lore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        propulsionRigType: SEAFARING_PROPULSION_RIG_TYPES.SINGLE_MAST_LATEEN,
        draftDepthM: 0.65,
        hullLengthM: 9.1,
        beamWidthM: 5.72,
        baseCruiseSpeedMps: 7.4,
        maxHullDurability: 155,
        voxelSize: 0.13,
        logisticsSpec: {
          cargoCapacityKg: 480,
          cargoHoldSlots: 14,
          freshWaterCapacityLiters: 120,
          rationCapacityUnits: 72,
          waterBurnPerCrewPerDayLiters: 2.2,
          rationBurnPerCrewPerDayUnits: 1.4,
          maxCrewAndCompanions: 5,
        },
        deckStationAnchors,
      });
    },
    buildVisual(ctx = {}) {
      return buildPelagicVisual(entry, ctx);
    },
  });

  return entry;
}

/* ============================================================================
 * 6B. Sunken Navigator Monolith Atoll (OffshoreIslandAndSeaEncounterBase)
 *     category = 'biome_wonder' | bounds.min.y = -2.0 | anchorageDepthM = 1.50
 * ========================================================================== */

function createPelagicNavigatorAtollEntry() {
  const id = 'c3_pi_island_sunken_navigator_monolith_atoll';
  const name = '八岛古航海家石碑珊瑚浅环礁';
  const nameEn = 'Eight-Isles Ancient Navigator Monolith Coral Shallow Atoll';
  const lore =
    '外海八秘岛航线交汇处的半沉新月形白珊瑚浅环礁。水下礁盘深潜至 -2.0 米并围合出锚泊水深 1.50 米的碧绿泻湖（吃水 0.65 米的双舷外轻舟可直接驶入停靠，深水大帆船则需换乘舢板），沙洲高台矗立着镶嵌发光珍珠星图纹的远古黑曜石领航巨碑与斜倚椰树。';
  const tags = [
    'culture_pelagic_eight_isles',
    'biome_wonder',
    'offshore_island',
    'coral_atoll',
    'navigator_monolith',
    'greyharbor_south',
  ];

  const iconRecipe = makeIconRecipe(id);
  const budgetCap = ASSET_BUDGETS.biome_wonder;
  const bounds = Object.freeze({
    min: Object.freeze({ x: -6.0, y: -2.0, z: -6.0 }),
    max: Object.freeze({ x: 6.0, y: 6.75, z: 6.0 }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: 'col_c3_pi_atoll_reef_shelf',
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -6.0, y: -2.0, z: -6.0 }),
        max: Object.freeze({ x: 6.0, y: 1.25, z: 5.5 }),
      }),
    }),
    Object.freeze({
      id: 'col_c3_pi_atoll_obsidian_monolith',
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.75, y: 1.25, z: -4.0 }),
        max: Object.freeze({ x: 1.75, y: 6.75, z: -2.5 }),
      }),
    }),
  ]);

  const budget = Object.freeze({
    category: 'biome_wonder',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: 53,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: 9492,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([
      PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
      PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE,
    ]),
    instanced: false,
    voxelSizeMeters: 0.25,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const entry = Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'biome_wonder',
    domain: 'cultures',
    baseClass: 'OffshoreIslandAndSeaEncounterBase',
    tags: Object.freeze(tags),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      return new OffshoreIslandAndSeaEncounterBase({
        id,
        name,
        nameEn,
        lore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        siteKind: 'offshore_island',
        minOffshoreDistanceM: 320,
        anchorageDepthM: 1.5,
        islandFootprintRadiusM: 28,
        freshWaterSpringAvailable: true,
        nativeFaunaIds: ['pelagic_white_bellied_sea_hawk', 'atoll_green_sea_turtle'],
        salvageAndResourceIds: [
          'res_iridescent_pearl_oyster',
          'res_volcanic_obsidian_flake',
          'res_sweet_island_coconut',
        ],
        landingCoveLocalOffset: { x: 0.0, y: 0.25, z: 4.5 },
      });
    },
    buildVisual(ctx = {}) {
      return buildPelagicVisual(entry, ctx);
    },
  });

  return entry;
}

export const PELAGIC_MARITIME_ENTRIES = Object.freeze([
  createPelagicOutriggerProaEntry(),
  createPelagicNavigatorAtollEntry(),
]);
