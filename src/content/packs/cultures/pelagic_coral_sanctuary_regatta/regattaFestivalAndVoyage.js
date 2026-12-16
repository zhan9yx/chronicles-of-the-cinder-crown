/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/regattaFestivalAndVoyage.js
 * Festival Attire (2), Reef Trident & Pahu Festival Drum (2), Coastal Feast Dishes (2),
 * Twin-Hull Star-Voyaging Catamaran (1), and Geothermal Lagoon Turtle Cove (1)
 * for Track C Subagent C4-10 (`cultures/pelagic_coral_sanctuary_regatta`).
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
  REGATTA_MATERIAL_KEYS,
  buildRegattaVisual,
  getRegattaBlueprintMetrics,
} from './regattaVoxelMesher.js';
import {
  makeRegattaIconRecipe,
  makeRegattaSocketTransform,
} from './regattaArchitectureAndCraft.js';

/* ============================================================================
 * 3. Two Regatta Festival Garments (IsekaiRelicAndGuildArtifactBase, garment)
 * ========================================================================== */

function createRegattaGarmentEntry(spec) {
  const iconRecipe = makeRegattaIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.garment;
  const metrics = getRegattaBlueprintMetrics(spec.id);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_garment_display`,
      kind: 'aabb',
      layerMask: 0,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: metrics.bounds,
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
    collectionId: 'pelagic_regatta_festival_attire',
    acquisitionChannels: Object.freeze(['pelagic_regatta_champion_vendor', 'tidal_pearl_workshop']),
    iconRecipe,
  });

  const budget = Object.freeze({
    category: 'garment',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: metrics.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: metrics.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: metrics.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.PANDANUS_FIBER_WEAVE,
      REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
    ]),
    instanced: false,
    voxelSizeMeters: metrics.voxelSizeMeters,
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
    bounds: metrics.bounds,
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
          maskedLoreZh: '带有天然植物染香与海贝雕扣的群岛节庆织物，需辨识织纹寓意以唤醒祝福。',
          apparentRarity: 'uncommon',
          disguisedStats: { acBonus: 0, weightKg: 1.0 },
          suspiciousAuraHintZh: '织纹间流转着乘风破浪的轻盈灵韵',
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
      return buildRegattaVisual(entry, ctx);
    },
  });

  return entry;
}

export const REGATTA_GARMENT_ENTRIES = Object.freeze([
  // 3A. c4_pi_garment_pandanus_woven_sarong_skirt (lower_outfit, shellLayer: 2, 0.022m)
  createRegattaGarmentEntry({
    id: 'c4_pi_garment_pandanus_woven_sarong_skirt',
    name: '八岛露兜叶彩编贝扣航海裹裙',
    nameEn: 'Eight-Isles Pandanus Colour-Woven Shell-Clasp Voyager Sarong',
    lore:
      '乘风竞舟节舵手与舞者穿戴的柔韧露兜嫩叶混麻斜裹长裙。采用珊瑚赭与海沙双色经纬交织成浪花几何纹，侧腰以精雕砗磲白贝扣固定，跨步攀桅灵便自如。',
    maskedNameZh: '彩纹草叶贝扣裹裙',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.022,
    declaredPrimitives: 8,
    declaredVertices: 172,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R', 'ABDOMEN'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    clearanceByRegion: {
      PELVIS: 0.022,
      THIGH_L: 0.022,
      THIGH_R: 0.022,
      SHIN_L: 0.022,
      SHIN_R: 0.022,
    },
    incompatibleTags: ['heavy_greaves_plate'],
    defaultPrimaryDyeId: 'dye_coral_terracotta',
    defaultSecondaryDyeId: 'dye_atoll_sand_gold',
    trueStats: { dexSaveBonus: 1, deckBalanceCheckBonus: 2 },
    passivePowers: ['湿甲板防滑稳步', '浅滩涉水零迟滞'],
    inscriptionZh: '顺潮踏浪，步履生风。',
    tags: [
      'culture_pelagic_regatta',
      'garment',
      'lower_outfit',
      'pandanus_sarong',
      'regatta_festival',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.21, y: 0, z: -0.15 }),
      max: Object.freeze({ x: 0.21, y: 0.72, z: 0.15 }),
    }),
  }),

  // 3B. c4_pi_garment_turtle_carapace_navigator_cape (cloak_backpiece, shellLayer: 4, 0.056m)
  createRegattaGarmentEntry({
    id: 'c4_pi_garment_turtle_carapace_navigator_cape',
    name: '海龟甲纹防水椰棕编织短披肩',
    nameEn: 'Sea-Turtle Carapace Waterproof Coir Navigator Mantle Cape',
    lore:
      '远洋双体筏领航长抵御暴雨盐雾的叠层椰棕蓑衣短披肩。外背镶拼六角海龟甲纹青绿染片与珍珠母贝定星扣，雨水顺棕丝滑落不沾内衫。',
    maskedNameZh: '龟纹椰棕防雨短蓑披',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.056,
    declaredPrimitives: 8,
    declaredVertices: 208,
    bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'FOREARM_L', 'FOREARM_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    clearanceByRegion: {
      BACK: 0.056,
      UPPER_ARM_L: 0.056,
      UPPER_ARM_R: 0.056,
    },
    incompatibleTags: ['tower_backpack_frame'],
    defaultPrimaryDyeId: 'dye_coir_bark_umber',
    defaultSecondaryDyeId: 'dye_sea_turtle_verdigris',
    trueStats: { acBonus: 1, stormRainPenaltyMitigationPct: 35 },
    passivePowers: ['狂澜暴雨疏水护体', '绿海龟长航耐力祝福'],
    inscriptionZh: '负甲归洋，风雨不侵。',
    tags: [
      'culture_pelagic_regatta',
      'garment',
      'cloak_backpiece',
      'turtle_carapace_cape',
      'waterproof_coir',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.33, y: 0, z: -0.21 }),
      max: Object.freeze({ x: 0.33, y: 0.6, z: 0.12 }),
    }),
  }),
]);

/* ============================================================================
 * 4. Coral Reef Trident & Pahu Festival Drum (IsekaiRelicAndGuildArtifactBase, weapon_tool)
 *    Strict unit-quaternion attachmentProfile (|q| === 1.0)
 * ========================================================================== */

function createRegattaWeaponOrInstrumentEntry(spec) {
  const iconRecipe = makeRegattaIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.weapon_tool;
  const metrics = getRegattaBlueprintMetrics(spec.id);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_bounds`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: metrics.bounds,
    }),
  ]);

  const gripSockets = Object.freeze([
    spec.primaryGrip,
    spec.secondaryGrip,
    spec.stowGrip,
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
    declaredPrimitives: metrics.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: metrics.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: metrics.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
      REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
    ]),
    instanced: false,
    voxelSizeMeters: metrics.voxelSizeMeters,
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
    bounds: metrics.bounds,
    colliders,
    gripSockets,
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
          maskedLoreZh: '带有白珊瑚与藤绳缠绕工艺的八秘岛礼战器物，需经行家擦拭海盐验看真貌。',
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: spec.weightKg },
          suspiciousAuraHintZh: '握持时似有竞舟鼓点与浪涌共振',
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
      inst.gripSockets = gripSockets;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildRegattaVisual(entry, ctx);
    },
  });

  return entry;
}

export const REGATTA_WEAPON_INSTRUMENT_ENTRIES = Object.freeze([
  // 4A. c4_pi_wep_coral_pronged_reef_trident (grip.R + grip.L, stow back.high)
  createRegattaWeaponOrInstrumentEntry({
    id: 'c4_pi_wep_coral_pronged_reef_trident',
    name: '白珊瑚缠藤黑曜三叉渔猎戟',
    nameEn: 'White-Coral Rattan-Wrapped Obsidian Reef Trident',
    lore:
      '八岛礁盘猎手在水下与甲板作战皆无往不利的三叉长戟。铁木长杆缠绕防滑省藤，戟格选用石化鹿角白珊瑚横梁，三枚倒刺戟尖皆以高纯火山黑曜石精琢而成。',
    maskedNameZh: '缠藤白珊瑚三叉鱼叉',
    requiredGuildPlateRank: 'D',
    declaredPrimitives: 13,
    declaredVertices: 320,
    weightKg: 2.9,
    primarySocket: 'grip.R',
    primaryGrip: makeRegattaSocketTransform('grip.R', 'hand.R', 0, 0.58, 0, 0, 0, 0, 1),
    secondarySocket: 'grip.L',
    secondaryGrip: makeRegattaSocketTransform('grip.L', 'hand.L', 0, 0.24, 0, 0, 0, 0, 1),
    stowSocket: 'back.high',
    // sin(12 deg) = 0.2079116908, cos(12 deg) = 0.9781476007 => exact unit quaternion
    stowGrip: makeRegattaSocketTransform(
      'back.high',
      'chest',
      0.05,
      0.62,
      -0.14,
      0,
      0,
      0.2079116908,
      0.9781476007
    ),
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_RIGHT'],
    trueStats: { damageDice: '1d8', versatileDamageDice: '1d10', damageType: 'piercing' },
    passivePowers: ['水下突刺无阻减免', '礁盘巨鱼倒刺锁止'],
    inscriptionZh: '三叉破浪，百礁臣服。',
    tags: [
      'culture_pelagic_regatta',
      'weapon_tool',
      'reef_trident',
      'coral_obsidian',
      'versatile_polearm',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.15, y: 0, z: -0.05 }),
      max: Object.freeze({ x: 0.15, y: 1.5, z: 0.05 }),
    }),
  }),

  // 4B. c4_pi_inst_sharkskin_pahu_festival_drum (grip.L + grip.R, stow back.low)
  createRegattaWeaponOrInstrumentEntry({
    id: 'c4_pi_inst_sharkskin_pahu_festival_drum',
    name: '雕花面包木海浪纹庆典立鼓',
    nameEn: 'Carved Breadfruit-Wood Sea-Wave Pahu Festival Drum',
    lore:
      '乘风竞舟节在双体主筏船首擂响领航节拍的传统立鼓。整段陈年面包木掏空底座并镂刻四向海浪拱足，鼓面以双股椰棕绳紧绷海鲨厚革，鼓声浑厚可穿云破雾十里可闻。',
    maskedNameZh: '镂雕木座皮面海岛鼓',
    requiredGuildPlateRank: 'E',
    declaredPrimitives: 12,
    declaredVertices: 300,
    weightKg: 3.6,
    primarySocket: 'grip.L',
    primaryGrip: makeRegattaSocketTransform('grip.L', 'hand.L', -0.16, 0.34, 0, 0, 0, 0, 1),
    secondarySocket: 'grip.R',
    secondaryGrip: makeRegattaSocketTransform('grip.R', 'hand.R', 0.12, 0.56, 0.04, 0, 0, 0, 1),
    stowSocket: 'back.low',
    stowGrip: makeRegattaSocketTransform('back.low', 'spine', 0, 0.28, -0.18, 0, 0, 0, 1),
    exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_CENTER'],
    trueStats: { bardicInspirationRowSpeedPct: 15, thunderousCadenceRadiusM: 18 },
    passivePowers: ['竞舟齐桨加速鼓点', '震慑近海掠食海兽'],
    inscriptionZh: '一鼓潮生，万桨齐发。',
    tags: [
      'culture_pelagic_regatta',
      'weapon_tool',
      'musical_instrument',
      'pahu_festival_drum',
      'regatta_cadence',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.175, y: 0, z: -0.175 }),
      max: Object.freeze({ x: 0.175, y: 0.625, z: 0.175 }),
    }),
  }),
]);

/* ============================================================================
 * 5. Two Archipelago Coastal Feast Dishes (MonsterCulinaryIngredientAndDishBase)
 *    category = 'dish_tableware' | bounds.min.y = 0 | declaredDrawCalls = 1
 * ========================================================================== */

function createRegattaDishEntry(spec) {
  const iconRecipe = makeRegattaIconRecipe(spec.id);
  const budgetCap = ASSET_BUDGETS.dish_tableware;
  const metrics = getRegattaBlueprintMetrics(spec.id);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_platter`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: metrics.bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: 'dish_tableware',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: metrics.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: metrics.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: metrics.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([REGATTA_MATERIAL_KEYS.ISLAND_FEAST_PLATTER]),
    instanced: false,
    voxelSizeMeters: metrics.voxelSizeMeters,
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
    bounds: metrics.bounds,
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
      return buildRegattaVisual(entry, ctx);
    },
  });

  return entry;
}

export const REGATTA_DISH_ENTRIES = Object.freeze([
  // 5A. c4_pi_dish_citrus_marinated_tuna_giant_shell (dish, declaredDrawCalls: 1)
  createRegattaDishEntry({
    id: 'c4_pi_dish_citrus_marinated_tuna_giant_shell',
    name: '砗磲白贝盘青柠椰浆生腌金枪鱼',
    nameEn: 'Giant-Clam Platter Citrus and Coconut-Cream Marinated Yellowfin Tuna',
    lore:
      '竞舟夺魁后的清凉海味头盘。盛于洁白扇棱砗磲贝盘之内，将刚出水放血的深海黄鳍金枪鱼赤身切作方丁，以鲜榨海岛青柠汁冷熟锁鲜，拌入浓醇初榨椰浆与脆爽海葡萄。',
    declaredPrimitives: 8,
    declaredVertices: 120,
    sourceMonsterIds: ['pelagic_bluewater_yellowfin_tuna'],
    anatomicalPartId: 'chilled_crimson_loin_cubes',
    prepRequirements: [
      {
        stepId: 'tuna_prep_bleed_and_citrus_cure',
        method: 'bloodlet',
        labelZh: '活鱼冰水放血青柠汁冷腌去腥',
        checkSkill: '求生',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'fishy_metallic_aftertaste',
        failureDescZh: '放血略迟残留铁腥气，敏捷增益折半',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'iron_skillet',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 6,
      requiredIngredients: [
        { ingredientId: 'ing_yellowfin_tuna_loin', qty: 1 },
        { ingredientId: 'ing_island_key_lime', qty: 2 },
        { ingredientId: 'ing_fresh_coconut_cream', qty: 1 },
      ],
      optionalSeasonings: ['green_sea_grapes', 'diced_chili_shallot'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 640,
      satietyRestore: 52,
      hpRestore: 22,
      manaRestore: 16,
      durationMinutes: 45,
      statModifiers: { DEX: 2 },
      resistancesGranted: ['cold'],
      statusCures: ['sea_sickness_dizziness'],
      wellFedBuffId: 'buff_regatta_citrus_tuna_reflex',
      wellFedBuffNameZh: '青柠椰浆鲜金枪轻捷反应',
    },
    companionTastingHooks: {
      companion_sailor_navigator: {
        rating: 'loved',
        lineZh: '青柠酸香把金枪鱼的鲜甜衬得恰到好处，再裹一层丝滑椰浆，一口下去神清气爽！',
        moraleDelta: 8,
        affinityDelta: 4,
      },
    },
    defaultTastingLineZh: '冰凉弹牙的青柠椰浆金枪鱼入口即化，海风咸香回味无穷！',
    tags: [
      'culture_pelagic_regatta',
      'dish_tableware',
      'dish',
      'citrus_marinated_tuna',
      'giant_clam_platter',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.2, y: 0, z: -0.16 }),
      max: Object.freeze({ x: 0.2, y: 0.18, z: 0.16 }),
    }),
  }),

  // 5B. c4_pi_dish_taro_coconut_pudding_pandanus_tray (dish, declaredDrawCalls: 1)
  createRegattaDishEntry({
    id: 'c4_pi_dish_taro_coconut_pudding_pandanus_tray',
    name: '斑斓叶编盘香芋椰奶糕',
    nameEn: 'Pandanus-Woven Tray Layered Taro and Coconut-Milk Pudding',
    lore:
      '八岛庆典家家户户蒸制互赠的吉祥甜点。翠绿斑斓与露兜叶编织方盘上，码放紫粉色火山水田香芋泥与雪白椰奶冻交替叠蒸的方糕，顶撒微焦椰丝，软糯清香。',
    declaredPrimitives: 8,
    declaredVertices: 212,
    sourceMonsterIds: ['volcanic_spring_purple_taro'],
    anatomicalPartId: 'steamed_starch_corm',
    prepRequirements: [
      {
        stepId: 'taro_prep_parboil_oxalate',
        method: 'parboil',
        labelZh: '野生紫芋削皮透蒸化去麻刺',
        checkSkill: '自然',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'throat_oxalate_itch',
        failureDescZh: '芋心未曾蒸透微痒刺喉，恢复效果下降',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'medium_braise',
      cookDurationSec: 14,
      requiredIngredients: [
        { ingredientId: 'ing_volcanic_purple_taro', qty: 2 },
        { ingredientId: 'ing_rich_coconut_milk', qty: 1 },
      ],
      optionalSeasonings: ['pandan_leaf_essence', 'palm_blossom_sugar'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 590,
      satietyRestore: 56,
      hpRestore: 18,
      manaRestore: 24,
      durationMinutes: 50,
      statModifiers: { CON: 1, CHA: 1 },
      resistancesGranted: ['poison'],
      statusCures: ['mild_fatigue'],
      wellFedBuffId: 'buff_regatta_taro_pudding_harmony',
      wellFedBuffNameZh: '斑斓香芋椰糕温润和气',
    },
    companionTastingHooks: {
      companion_bard_chronicler: {
        rating: 'loved',
        lineZh: '绵密紫芋混着斑斓叶与椰奶甜香，吃上两块连唱三首船歌都不觉得累！',
        moraleDelta: 8,
        affinityDelta: 4,
      },
    },
    defaultTastingLineZh: '绵软香芋与清润椰奶层层交融，斑斓叶香气沁人心脾！',
    tags: [
      'culture_pelagic_regatta',
      'dish_tableware',
      'dish',
      'taro_coconut_pudding',
      'pandanus_tray',
    ],
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.18, y: 0, z: -0.14 }),
      max: Object.freeze({ x: 0.18, y: 0.18, z: 0.14 }),
    }),
  }),
]);

/* ============================================================================
 * 6A. Twin-Hull Star-Voyaging Catamaran (SeafaringVesselArchetypeBase)
 *     draftDepthM = 0.85 | bounds.min.y = -0.85 | twin_mast_square_brig
 * ========================================================================== */

function createRegattaVoyagingCatamaranEntry() {
  const id = 'c4_pi_vessel_twin_hull_voyaging_catamaran';
  const name = '八岛双体连桥星航远洋大木筏';
  const nameEn = 'Eight-Isles Twin-Hull Bridge-Deck Star-Voyaging Catamaran';
  const lore =
    '外海八秘岛远洋迁徙与乘风竞舟节旗舰级双体星航大木筏。左右并列两具修长相思木深V浮舟（吃水 0.85 米，稳健抗击大洋长浪且能驶入深潟湖），三道巨木横梁托起宽敞连桥甲板与椰棕领航舱，前后双桅高悬露兜叶编织竞舟大帆，完备配置船尾双舵掌舵位、双桅操帆位、连桥甲板观星位与双船首海龟横梁宠物站位。';
  const tags = [
    'culture_pelagic_regatta',
    'vessel',
    'twin_hull_catamaran',
    'twin_mast_brig',
    'twin_mast_square_brig',
    'greyharbor_south',
  ];

  const iconRecipe = makeRegattaIconRecipe(id);
  const budgetCap = ASSET_BUDGETS.vessel;
  const metrics = getRegattaBlueprintMetrics(id);
  const bounds = metrics.bounds;

  const colliders = Object.freeze([
    Object.freeze({
      id: 'col_c4_pi_catamaran_port_hull',
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -2.72, y: -0.85, z: -5.1 }),
        max: Object.freeze({ x: -1.7, y: 1.53, z: 5.1 }),
      }),
    }),
    Object.freeze({
      id: 'col_c4_pi_catamaran_starboard_hull',
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: 1.7, y: -0.85, z: -5.1 }),
        max: Object.freeze({ x: 2.72, y: 1.53, z: 5.1 }),
      }),
    }),
    Object.freeze({
      id: 'col_c4_pi_catamaran_bridge_deck',
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.87, y: 0.68, z: -3.4 }),
        max: Object.freeze({ x: 1.87, y: 1.19, z: 3.4 }),
      }),
    }),
  ]);

  const budget = Object.freeze({
    category: 'vessel',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: metrics.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: metrics.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: metrics.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
      REGATTA_MATERIAL_KEYS.PANDANUS_FIBER_WEAVE,
    ]),
    instanced: false,
    voxelSizeMeters: metrics.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const deckStationAnchors = [
    {
      stationId: 'catamaran_aft_twin_rudder_helm',
      role: 'helm',
      labelZh: '连桥船尾双舵连杆掌舵位',
      localOffset: { x: 0.0, y: 1.19, z: -2.95 },
    },
    {
      stationId: 'catamaran_fore_and_main_sail_trim',
      role: 'sail_trim',
      labelZh: '前后双桅竞舟主缭操帆位',
      localOffset: { x: 0.0, y: 1.19, z: 1.45 },
    },
    {
      stationId: 'catamaran_port_bridge_deck',
      role: 'crew_deck',
      labelZh: '左舷连桥甲板擂鼓助威位',
      localOffset: { x: -1.35, y: 1.19, z: 0.2 },
    },
    {
      stationId: 'catamaran_starboard_bridge_deck',
      role: 'crew_deck',
      labelZh: '右舷连桥甲板观星测向位',
      localOffset: { x: 1.35, y: 1.19, z: 0.2 },
    },
    {
      stationId: 'catamaran_prow_beam_pet_station',
      role: 'pet_station',
      labelZh: '双船首海龟横梁宠物迎风站位',
      localOffset: { x: 0.0, y: 1.53, z: 4.35 },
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
    waterlineY: 0,
    hullProfile: Object.freeze({
      lengthMeters: 5.27,
      beamMeters: 2.55,
      draftMeters: 0.85,
      waterlineY: 0,
    }),
    vehicleMeta: Object.freeze({
      kind: 'watercraft',
      propulsion: 'sail',
      waterlineY: 0,
      draftMeters: 0.85,
      lengthMeters: 5.27,
      beamMeters: 2.55,
    }),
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
        propulsionRigType: SEAFARING_PROPULSION_RIG_TYPES.TWIN_MAST_SQUARE_BRIG,
        draftDepthM: 0.85,
        hullLengthM: 5.27,
        beamWidthM: 2.55,
        baseCruiseSpeedMps: 7.9,
        maxHullDurability: 230,
        voxelSize: metrics.voxelSizeMeters,
        logisticsSpec: {
          cargoCapacityKg: 920,
          cargoHoldSlots: 24,
          freshWaterCapacityLiters: 240,
          rationCapacityUnits: 140,
          waterBurnPerCrewPerDayLiters: 2.4,
          rationBurnPerCrewPerDayUnits: 1.5,
          maxCrewAndCompanions: 8,
        },
        deckStationAnchors,
      });
    },
    buildVisual(ctx = {}) {
      return buildRegattaVisual(entry, ctx);
    },
  });

  return entry;
}

/* ============================================================================
 * 6B. Geothermal Emerald Lagoon Sea-Turtle Cove (OffshoreIslandAndSeaEncounterBase)
 *     category = 'biome_wonder' | bounds.min.y = -2.2 | anchorageDepthM = 1.90
 * ========================================================================== */

function createRegattaGeothermalTurtleCoveEntry() {
  const id = 'c4_pi_island_geothermal_lagoon_turtle_cove';
  const name = '八岛火山地热翡翠潟湖海龟湾';
  const nameEn = 'Eight-Isles Volcanic Geothermal Emerald Lagoon Sea-Turtle Cove';
  const lore =
    '外海八秘岛乘风竞舟节终点圣地。半月形火山玄武岩海岬环抱水下深达 -2.2 米的避风海湾（锚泊水深 1.90 米，足以令吃水 0.85 米的双体星航大木筏直接入湾停靠，深海重型大舰则需换乘小艇），地热山泉自阶梯岩台倾注入海化作温暖翡翠潟湖，吸引绿海龟群登岸栖息，峰顶矗立发光夜明珠龟甲圣灯碑。';
  const tags = [
    'culture_pelagic_regatta',
    'biome_wonder',
    'offshore_island',
    'geothermal_lagoon',
    'turtle_cove',
    'greyharbor_south',
  ];

  const iconRecipe = makeRegattaIconRecipe(id);
  const budgetCap = ASSET_BUDGETS.biome_wonder;
  const metrics = getRegattaBlueprintMetrics(id);
  const bounds = metrics.bounds;

  const colliders = Object.freeze([
    Object.freeze({
      id: 'col_c4_pi_cove_reef_basin',
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -5.5, y: -2.2, z: -5.5 }),
        max: Object.freeze({ x: 5.5, y: 1.1, z: 4.8 }),
      }),
    }),
    Object.freeze({
      id: 'col_c4_pi_cove_geothermal_crag',
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -3.52, y: 0.66, z: -4.4 }),
        max: Object.freeze({ x: 3.52, y: 5.5, z: -2.2 }),
      }),
    }),
  ]);

  const budget = Object.freeze({
    category: 'biome_wonder',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: budgetCap.maxPrimitives,
    declaredPrimitives: metrics.declaredPrimitives,
    maxVertices: budgetCap.maxVertices,
    declaredVertices: metrics.declaredVertices,
    maxDrawCalls: budgetCap.maxDrawCalls,
    declaredDrawCalls: metrics.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
      REGATTA_MATERIAL_KEYS.PEARL_LAGOON_EMISSIVE,
    ]),
    instanced: false,
    voxelSizeMeters: metrics.voxelSizeMeters,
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
        minOffshoreDistanceM: 380,
        anchorageDepthM: 1.9,
        islandFootprintRadiusM: 32,
        freshWaterSpringAvailable: true,
        nativeFaunaIds: ['pelagic_emerald_lagoon_sea_turtle', 'geothermal_cove_reef_heron'],
        salvageAndResourceIds: [
          'res_giant_tridacna_pearl_shell',
          'res_volcanic_spring_purple_taro',
          'res_pandanus_weaving_fronds',
        ],
        landingCoveLocalOffset: { x: 0.0, y: 0.44, z: 3.8 },
      });
    },
    buildVisual(ctx = {}) {
      return buildRegattaVisual(entry, ctx);
    },
  });

  return entry;
}

export const REGATTA_MARITIME_ENTRIES = Object.freeze([
  createRegattaVoyagingCatamaranEntry(),
  createRegattaGeothermalTurtleCoveEntry(),
]);
