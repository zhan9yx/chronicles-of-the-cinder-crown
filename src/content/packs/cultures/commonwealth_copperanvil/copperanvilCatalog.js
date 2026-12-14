/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/copperanvilCatalog.js
 * Twelve Copperanvil Dwarven Mountain Commonwealth cultural micro-voxel asset recipes
 * covering architecture, furnishings, garments, weapons/instruments, hearth dishes,
 * S-rank ancestral charter relic, and 3-stage geothermal engineering quest console.
 *
 * Box tuple schema:
 *   [gx, gy, gz, sx, sy, sz, colorHex, tintChannel, keepInLod1]
 */

export const COPPERANVIL_ASSET_SPECS = Object.freeze([
  // =========================================================================
  // 1. 建筑 (2 ArchitecturalMassingAndDecayBase entries, bounds.min.y === -2.6)
  // =========================================================================
  {
    id: 'c3_ca_bld_stepped_gable_assay_guildhall',
    name: '铜砧阶梯山墙矿石验金公所',
    nameEn: 'Copperanvil Stepped-Gable Ore Assay Guildhall',
    lore: '铜砧炉堡主街核心的T字形双层矿石验金与度量公所，深灰玄武岩阶梯山墙镶嵌黄铜铆钉箍带，后翼直通地热试金高炉烟道。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: ['culture', 'commonwealth_copperanvil', 'building', 'assay_guildhall', 'stepped_gable'],
    voxelSizeMeters: 0.2,
    allowSubmergedBelowZero: true,
    declaredVertices: 804,
    declaredDrawCalls: 3,
    sharedMaterialKeys: [
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
      'voxel_copperanvil_verdigris_slate',
    ],
    massingConfig: {
      buildingRole: 'assay_guildhall',
      massingTopology: 'T_junction',
      stories: 2,
      primaryWidthM: 8.0,
      primaryDepthM: 6.8,
      primaryWallHeightM: 5.8,
      foundationSkirtDepthM: 2.6,
      doorClearWidthM: 1.6,
      doorClearHeightM: 2.4,
      doorPortalCenter: { x: 0, y: 1.2, z: 3.0 },
    },
    boxes: [
      // -2.6m (-13 * 0.2m) anti-floating basalt foundation skirts (T-junction footprint)
      [-20, -13, 0, 40, 13, 16, 0x334155, 'fixed', true],
      [-11, -13, -18, 22, 13, 18, 0x334155, 'fixed', true],
      [-22, -13, 4, 2, 30, 6, 0x475569, 'primary', true],
      [20, -13, 4, 2, 30, 6, 0x475569, 'primary', true],
      // Ground floor basalt ashlar slabs (gy = 0..1)
      [-20, 0, 0, 40, 1, 16, 0x475569, 'primary', true],
      [-11, 0, -18, 22, 1, 18, 0x475569, 'primary', true],
      // Front hall walls with 1.6m x 2.4m unobstructed +Z portal (gx: -4..4, gy: 1..13 open)
      [-20, 1, 14, 16, 28, 2, 0x64748b, 'primary', true],
      [4, 1, 14, 16, 28, 2, 0x64748b, 'primary', true],
      [-4, 13, 14, 8, 16, 2, 0x64748b, 'primary', true],
      [-20, 1, 0, 2, 28, 14, 0x475569, 'primary', true],
      [18, 1, 0, 2, 28, 14, 0x475569, 'primary', true],
      [-20, 1, 0, 9, 28, 2, 0x475569, 'primary', true],
      [11, 1, 0, 9, 28, 2, 0x475569, 'primary', true],
      // Rear T-stem assay hall walls
      [-11, 1, -18, 2, 26, 18, 0x475569, 'primary', true],
      [9, 1, -18, 2, 26, 18, 0x475569, 'primary', true],
      [-9, 1, -18, 18, 26, 2, 0x475569, 'primary', true],
      // Second-story walkable mezzanine slabs (y = 3.2m) & brass-riveted girdle band
      [-18, 15, 2, 36, 1, 12, 0x78350f, 'fixed', true],
      [-9, 15, -16, 18, 1, 16, 0x78350f, 'fixed', true],
      [-20, 15, 16, 40, 2, 1, 0xd97706, 'secondary', false],
      // Forge-amber stained lancet windows embedded in front & side walls
      [-14, 18, 16, 4, 5, 1, 0xf59e0b, 'secondary', false],
      [10, 18, 16, 4, 5, 1, 0xf59e0b, 'secondary', false],
      // Oxidized verdigris-bronze stepped gable roof over front transverse hall
      [-21, 29, -1, 42, 3, 18, 0x115e59, 'secondary', true],
      [-18, 32, 2, 36, 3, 12, 0x0f766e, 'secondary', true],
      [-15, 35, 5, 30, 3, 6, 0x134e4a, 'secondary', true],
      [-12, 38, 7, 24, 2, 2, 0xd97706, 'fixed', false],
      // Stepped gable roof over rear T-wing + geothermal assay blast chimney
      [-12, 27, -19, 24, 3, 20, 0x115e59, 'secondary', true],
      [-8, 30, -17, 16, 3, 17, 0x0f766e, 'secondary', true],
      [-3, 1, -16, 6, 41, 6, 0x334155, 'fixed', true],
      [-2, 42, -15, 4, 2, 4, 0xf97316, 'secondary', false],
    ],
  },

  {
    id: 'c3_ca_bld_geothermal_malt_brewhouse',
    name: '地热铜釜黑麦精酿酒坊',
    nameEn: 'Copperanvil Geothermal Copper-Kettle Malt Brewhouse',
    lore: '依托山岳地热蒸汽管网运作的L字翼双层矮人黑麦酒坊，外墙侧翼矗立巨型铆接紫铜糖化釜，二层设烘麦阁楼与重檐烟囱。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: ['culture', 'commonwealth_copperanvil', 'building', 'brewhouse', 'geothermal'],
    voxelSizeMeters: 0.2,
    allowSubmergedBelowZero: true,
    declaredVertices: 784,
    declaredDrawCalls: 3,
    sharedMaterialKeys: [
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
      'voxel_copperanvil_verdigris_slate',
    ],
    massingConfig: {
      buildingRole: 'malt_brewhouse',
      massingTopology: 'L_wing',
      stories: 2,
      primaryWidthM: 7.6,
      primaryDepthM: 6.4,
      primaryWallHeightM: 5.4,
      foundationSkirtDepthM: 2.6,
      doorClearWidthM: 1.6,
      doorClearHeightM: 2.4,
      doorPortalCenter: { x: -1.2, y: 1.2, z: 0.6 },
    },
    boxes: [
      // -2.6m (-13 * 0.2m) basalt foundation skirts (L-wing + porch + copper kettle pier)
      [-18, -13, -14, 36, 13, 18, 0x334155, 'fixed', true],
      [2, -13, 4, 16, 13, 14, 0x334155, 'fixed', true],
      [-14, -13, 4, 16, 13, 6, 0x475569, 'fixed', true],
      [-22, -13, -10, 4, 14, 8, 0x334155, 'fixed', true],
      // Ground floor slabs (gy = 0..1)
      [-18, 0, -14, 36, 1, 18, 0x475569, 'primary', true],
      [2, 0, 4, 16, 1, 14, 0x475569, 'primary', true],
      [-14, 0, 4, 16, 1, 6, 0x64748b, 'primary', true],
      // Main nave walls with 1.6m x 2.4m open +Z doorway (gx: -10..-2, gy: 1..13 clear)
      [-18, 1, 2, 8, 26, 2, 0x64748b, 'primary', true],
      [-10, 13, 2, 8, 14, 2, 0x64748b, 'primary', true],
      [-2, 1, 2, 4, 26, 2, 0x64748b, 'primary', true],
      [-18, 1, -14, 2, 26, 16, 0x475569, 'primary', true],
      [-16, 1, -14, 32, 26, 2, 0x475569, 'primary', true],
      [16, 1, -14, 2, 26, 18, 0x475569, 'primary', true],
      // Front-right L-wing taproom walls
      [2, 1, 4, 2, 24, 14, 0x64748b, 'primary', true],
      [16, 1, 4, 2, 24, 14, 0x64748b, 'primary', true],
      [4, 1, 16, 12, 24, 2, 0x64748b, 'primary', true],
      [8, 6, 18, 4, 5, 1, 0xfbbf24, 'secondary', false],
      // Entry porch stone corner pier & lean-to brass-trimmed roof
      [-14, 1, 8, 2, 13, 2, 0x475569, 'primary', true],
      [-14, 14, 4, 16, 2, 6, 0xb45309, 'secondary', true],
      // Second-story malt-drying loft slabs
      [-16, 14, -12, 32, 1, 14, 0x78350f, 'fixed', true],
      [4, 14, 4, 12, 1, 12, 0x78350f, 'fixed', true],
      // Exterior riveted burnished-copper mash kettle & brass steam conduit
      [-22, 1, -9, 4, 12, 6, 0xb45309, 'secondary', true],
      [-20, 13, -7, 2, 5, 2, 0xd97706, 'secondary', false],
      [-18, 16, -7, 2, 2, 2, 0xd97706, 'secondary', false],
      // Stepped verdigris-bronze roofs over main nave and L-wing + geothermal chimney
      [-19, 27, -15, 38, 3, 20, 0x115e59, 'secondary', true],
      [-15, 30, -12, 30, 3, 14, 0x0f766e, 'secondary', true],
      [-11, 33, -9, 22, 3, 8, 0x134e4a, 'secondary', true],
      [1, 25, 3, 18, 3, 16, 0x115e59, 'secondary', true],
      [5, 28, 5, 10, 3, 12, 0x0f766e, 'secondary', false],
      [10, 1, -12, 4, 38, 4, 0x334155, 'fixed', true],
      [11, 39, -11, 2, 2, 2, 0xf97316, 'secondary', false],
    ],
  },

  // =========================================================================
  // 2. 室内家具 (2 PlaceableInteriorFurnishingBase entries, bounds.min.y === 0)
  // =========================================================================
  {
    id: 'c3_ca_furn_riveted_strongbox_vault_counter',
    name: '玄武岩基铁木铆铜金库掌柜台',
    nameEn: 'Basalt-Plinth Riveted Brass Strongbox Vault Counter',
    lore: '铜砧矿石行会与铁匠铺标配的三格重型掌柜台，玄武岩底座内嵌双门黄铜密码金库，铁木台面置有验金天平与账册。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['culture', 'commonwealth_copperanvil', 'furnishing', 'counter', 'strongbox_vault'],
    voxelSizeMeters: 0.08,
    declaredVertices: 316,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_riveted_brass'],
    furnishingConfig: {
      functionalSlotType: 'counter',
      footprintW: 3,
      footprintD: 1,
      heightM: 1.12,
      purchaseCostGp: 68,
      requiresFrontAccessClearance: true,
      contributionSpec: {
        comfortScoreDelta: 4,
        displaySlotCapacity: 4,
        storageSlotCapacity: 8,
        customerSeatCapacity: 0,
        lightRadiusM: 0,
      },
      interactionActionId: 'operate_dwarven_vault_counter',
    },
    boxes: [
      // Grounded 3x1 basalt ashlar plinth at gy = 0 (26 * 0.08 = 2.08m wide, 10 * 0.08 = 0.80m deep)
      [-13, 0, -5, 26, 2, 10, 0x334155, 'fixed', true],
      // Heavy ironwood cabinet body + recessed strongbox vault doors
      [-12, 2, -4, 24, 9, 8, 0x4a2e1b, 'primary', true],
      [-10, 3, 4, 8, 7, 1, 0xb45309, 'secondary', true],
      [2, 3, 4, 8, 7, 1, 0xb45309, 'secondary', true],
      [-7, 6, 5, 2, 2, 1, 0xfbbf24, 'fixed', false],
      [5, 6, 5, 2, 2, 1, 0xfbbf24, 'fixed', false],
      // Corner vertical brass-riveted strap bands
      [-13, 2, -4, 1, 9, 9, 0xd97706, 'secondary', false],
      [12, 2, -4, 1, 9, 9, 0xd97706, 'secondary', false],
      // Thick polished dark-ironwood counter slab
      [-13, 11, -5, 26, 2, 10, 0x5c3a21, 'primary', true],
      // Assay brass balance scale & dwarven ledger resting on countertop
      [-8, 13, -1, 4, 1, 3, 0xd97706, 'secondary', true],
      [-7, 14, 0, 2, 2, 1, 0xfbbf24, 'fixed', false],
      [3, 13, -2, 6, 1, 4, 0x7f1d1d, 'secondary', true],
    ],
  },

  {
    id: 'c3_ca_furn_geothermal_slag_brazier_lamp',
    name: '地热熔渣黄铜栅格暖炉灯柱',
    nameEn: 'Geothermal Slag Brass-Grille Brazier Lamp Pillar',
    lore: '以耐火玄武岩方柱托举黄铜栅格炉膛的室内取暖照明一体灯柱，炉芯盛放长明赤铁地热熔渣晶块，暖光可照亮整座石厅。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['culture', 'commonwealth_copperanvil', 'furnishing', 'lighting', 'geothermal_brazier'],
    voxelSizeMeters: 0.07,
    declaredVertices: 360,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_ember_glow'],
    furnishingConfig: {
      functionalSlotType: 'lighting',
      footprintW: 1,
      footprintD: 1,
      heightM: 1.68,
      purchaseCostGp: 42,
      requiresFrontAccessClearance: false,
      contributionSpec: {
        comfortScoreDelta: 6,
        displaySlotCapacity: 0,
        storageSlotCapacity: 0,
        customerSeatCapacity: 0,
        lightRadiusM: 7.5,
      },
      interactionActionId: 'stoke_geothermal_brazier_valve',
    },
    boxes: [
      // Stepped basalt pedestal base grounded at gy = 0
      [-5, 0, -5, 10, 2, 10, 0x334155, 'fixed', true],
      [-4, 2, -4, 8, 2, 8, 0x475569, 'primary', true],
      // Fluted basalt shaft + brass pressure-valve collar
      [-2, 4, -2, 4, 8, 4, 0x475569, 'primary', true],
      [-3, 7, -3, 6, 2, 6, 0xb45309, 'secondary', false],
      // Brass brazier fire-bowl tray
      [-4, 12, -4, 8, 2, 8, 0xd97706, 'secondary', true],
      // Glowing geothermal slag ember core + 4 corner brass grille posts
      [-2, 14, -2, 4, 6, 4, 0xf97316, 'secondary', true],
      [-4, 14, -4, 1, 6, 1, 0xb45309, 'secondary', false],
      [3, 14, -4, 1, 6, 1, 0xb45309, 'secondary', false],
      [-4, 14, 3, 1, 6, 1, 0xb45309, 'secondary', false],
      [3, 14, 3, 1, 6, 1, 0xb45309, 'secondary', false],
      // Stepped verdigris-brass heat hood cap (reaches gy = 24 -> 1.68m)
      [-4, 20, -4, 8, 2, 8, 0x115e59, 'primary', true],
      [-2, 22, -2, 4, 2, 4, 0xd97706, 'secondary', false],
    ],
  },

  // =========================================================================
  // 3. 文化华服 (2 IsekaiRelicAndGuildArtifactBase garment entries, bounds.min.y === 0)
  // =========================================================================
  {
    id: 'c3_ca_garment_runesmith_leather_apron_coat',
    name: '宗师符文金铆耐火锻造大衣',
    nameEn: 'Master Runesmith Brass-Riveted Fireproof Apron Coat',
    lore: '铜砧高阶铁匠宗师执锤时穿戴的厚重岩牛皮锻造外衣，胸前覆有双层黄铜铆钉隔热护裙与工具挂袋，下摆镌刻山岳耐火符文。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'garment', 'dwarven', 'apron', 'runesmith'],
    voxelSizeMeters: 0.05,
    declaredVertices: 404,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_cloth_matte', 'voxel_copperanvil_riveted_brass'],
    garmentConfig: {
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.038,
      bodyMask: [
        'CHEST',
        'BACK',
        'ABDOMEN',
        'PELVIS',
        'UPPER_ARM_L',
        'UPPER_ARM_R',
        'FOREARM_L',
        'FOREARM_R',
      ],
      preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
      requiredBones: [
        'spine',
        'chest',
        'pelvis',
        'upperArm.L',
        'upperArm.R',
        'forearm.L',
        'forearm.R',
      ],
      clearanceByRegion: {
        CHEST: 0.038,
        BACK: 0.038,
        ABDOMEN: 0.038,
        PELVIS: 0.038,
        UPPER_ARM_L: 0.034,
        UPPER_ARM_R: 0.034,
        FOREARM_L: 0.034,
        FOREARM_R: 0.034,
      },
      incompatibleTags: ['full_plate_surcoat'],
      defaultPrimaryDyeId: 'dye_copperanvil_charred_oxhide',
      defaultSecondaryDyeId: 'dye_forge_ember_ochre',
      collectionId: 'copperanvil_dwarven',
      acquisitionChannels: ['copperanvil_master_armorer', 'smithing_guild_rank_reward'],
    },
    relicConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'C',
      appraisalDifficultyDc: 13,
      unidentifiedMask: {
        maskedNameZh: '烟熏铆钉厚皮铁匠围裙',
        maskedLoreZh: '沾满炉灰与铁屑的厚实皮大衣，内衬隐约可见暗金符文针脚。',
      },
      revealedTrueState: {
        trueNameZh: '宗师符文金铆耐火锻造大衣',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { fireResistancePct: 25, smithingCheckBonus: 2 },
        passivePowers: ['forge_spark_immunity', 'copperanvil_brotherhood_salute'],
      },
    },
    boxes: [
      // Grounded lower fireproof split-leather apron skirt hem at gy = 0
      [-5, 0, -3, 4, 8, 6, 0x5c3a21, 'primary', true],
      [1, 0, -3, 4, 8, 6, 0x5c3a21, 'primary', true],
      [-3, 2, -3, 6, 6, 6, 0x4a2e1b, 'primary', true],
      // Brass-buckled smithing tool belt & side caliper pouch
      [-6, 8, -4, 12, 2, 8, 0xb45309, 'secondary', true],
      [-2, 8, 4, 4, 2, 1, 0xfbbf24, 'fixed', true],
      [6, 6, -2, 2, 4, 4, 0x78350f, 'secondary', false],
      // Heavy quilted oxhide chest & back coat + front riveted forge bib
      [-5, 10, -3, 10, 9, 6, 0x5c3a21, 'primary', true],
      [-4, 11, 3, 8, 7, 1, 0x92400e, 'secondary', true],
      [-3, 16, 4, 1, 1, 1, 0xfbbf24, 'fixed', false],
      [2, 16, 4, 1, 1, 1, 0xfbbf24, 'fixed', false],
      // Rolled collar & reinforced brass-riveted shoulder/forearm sleeves
      [-3, 19, -3, 6, 2, 5, 0x3b2314, 'primary', true],
      [-8, 12, -2, 3, 7, 4, 0x5c3a21, 'primary', true],
      [-8, 9, -2, 3, 3, 4, 0xd97706, 'secondary', true],
      [5, 12, -2, 3, 7, 4, 0x5c3a21, 'primary', true],
      [5, 9, -2, 3, 3, 4, 0xd97706, 'secondary', true],
    ],
  },

  {
    id: 'c3_ca_garment_miner_lantern_brass_helm',
    name: '矮人黄铜防落石矿灯盔',
    nameEn: 'Dwarven Brass Rockfall-Guard Miner Lantern Helm',
    lore: '深井勘探队与发条考工技师通用的阶梯脊棱黄铜重盔，额前铆接防爆水晶矿石灯匣，两侧垂下护颈铆皮衬垫。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'garment', 'headwear', 'miner_helm', 'dwarven'],
    voxelSizeMeters: 0.04,
    declaredVertices: 300,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_riveted_brass', 'voxel_copperanvil_ember_glow'],
    garmentConfig: {
      slot: 'headwear_hat',
      shellLayer: 3,
      shellOffsetMeters: 0.032,
      bodyMask: ['NECK'],
      preserveMask: ['CHEST', 'BACK'],
      requiredBones: ['head', 'neck'],
      clearanceByRegion: {
        NECK: 0.032,
      },
      incompatibleTags: ['hood_up_cloak'],
      defaultPrimaryDyeId: 'dye_copperanvil_burnished_brass',
      defaultSecondaryDyeId: 'dye_basalt_slate_grey',
      collectionId: 'copperanvil_dwarven',
      acquisitionChannels: ['deepwell_miners_quartermaster', 'copperanvil_armorer'],
    },
    relicConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'D',
      appraisalDifficultyDc: 12,
      unidentifiedMask: {
        maskedNameZh: '带灯匣的旧黄铜矿工盔',
        maskedLoreZh: '盔顶有数道落石砸出的浅坑，额前水晶灯匣仍完好无损。',
      },
      revealedTrueState: {
        trueNameZh: '矮人黄铜防落石矿灯盔',
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: { darkvisionBonusM: 12, rockfallBluntMitigationPct: 18 },
        passivePowers: ['hands_free_tunnel_illumination'],
      },
    },
    boxes: [
      // Grounded padded leather neck-guard flaps & rim base at gy = 0
      [-5, 0, -5, 2, 4, 8, 0x4a2e1b, 'secondary', true],
      [3, 0, -5, 2, 4, 8, 0x4a2e1b, 'secondary', true],
      [-3, 0, -5, 6, 4, 2, 0x4a2e1b, 'secondary', true],
      // Wide stepped brass rockfall brim
      [-6, 3, -6, 12, 2, 12, 0xb45309, 'primary', true],
      // Stepped rectangular brass dome & rock-deflecting spine crest
      [-5, 5, -5, 10, 4, 10, 0xd97706, 'primary', true],
      [-4, 9, -4, 8, 2, 8, 0xb45309, 'primary', true],
      [-1, 11, -5, 2, 2, 10, 0xfbbf24, 'fixed', true],
      // Forehead brass carbide-crystal lantern housing + warm glowing lens
      [-2, 5, 5, 4, 4, 2, 0x78350f, 'fixed', true],
      [-1, 6, 7, 2, 2, 1, 0xfef08a, 'secondary', true],
      [-5, 6, 5, 2, 1, 1, 0x94a3b8, 'fixed', false],
      [3, 6, 5, 2, 1, 1, 0x94a3b8, 'fixed', false],
    ],
  },

  // =========================================================================
  // 4. 兵器工具与乐器 (2 IsekaiRelicAndGuildArtifactBase weapon_tool entries)
  // =========================================================================
  {
    id: 'c3_ca_wep_mithril_inlaid_greataxe',
    name: '秘银嵌纹双刃破岩战斧',
    nameEn: 'Mithril-Inlaid Twin-Bit Rockbreaker Greataxe',
    lore: '铜砧山岳铁卫将领执掌的双刃重型破岩战斧，黑钢斧刃嵌有亮银山岳几何秘银纹，既可劈裂重甲亦可一击凿穿矿脉岩障。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'weapon_tool', 'greataxe', 'mithril', 'two_handed'],
    voxelSizeMeters: 0.05,
    declaredVertices: 400,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_mithril_gleam'],
    attachmentConfig: {
      primarySocket: 'grip.R',
      primaryPos: { x: 0, y: 0.45, z: 0 },
      secondarySocket: 'grip.L',
      secondaryPos: { x: 0, y: 0.2, z: 0 },
      stowSocket: 'back.high',
      stowParentBone: 'chest',
      stowPos: { x: 0, y: 0.08, z: -0.15 },
    },
    relicConfig: {
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: 'B',
      appraisalDifficultyDc: 15,
      unidentifiedMask: {
        maskedNameZh: '沉重的双刃玄铁大斧',
        maskedLoreZh: '斧面覆着灰黑矿垢，挥动时刃口隐现银蓝寒芒。',
      },
      revealedTrueState: {
        trueNameZh: '秘银嵌纹双刃破岩战斧',
        alignmentAspect: 'blessed',
        trueRarity: 'very_rare',
        trueStats: { damageDice: '1d12+3', armorPenetration: 3, rockVeinBonusMultiplier: 1.8 },
        passivePowers: ['sunder_stone_constructs', 'mithril_edge_keenness'],
      },
    },
    boxes: [
      // Grounded brass-shod pommel spike resting at gy = 0
      [-1, 0, -1, 2, 3, 2, 0xd97706, 'fixed', true],
      // Leather-wrapped ironwood two-handed haft
      [-1, 3, -1, 2, 22, 2, 0x5c3a21, 'secondary', true],
      [-2, 8, -1, 4, 2, 2, 0xb45309, 'fixed', false],
      // Central brass-riveted axe collar block
      [-2, 18, -2, 4, 6, 4, 0xd97706, 'fixed', true],
      // Left & right stepped twin-bit dark-steel axe blades + mithril rune inlays
      [-7, 17, -1, 5, 8, 2, 0x334155, 'primary', true],
      [-10, 15, -1, 3, 12, 2, 0xcbd5e1, 'primary', true],
      [-11, 16, 0, 1, 10, 1, 0xe0f2fe, 'secondary', false],
      [-6, 20, 1, 3, 2, 1, 0x93c5fd, 'secondary', true],
      [2, 17, -1, 5, 8, 2, 0x334155, 'primary', true],
      [7, 15, -1, 3, 12, 2, 0xcbd5e1, 'primary', true],
      [10, 16, 0, 1, 10, 1, 0xe0f2fe, 'secondary', false],
      [3, 20, 1, 3, 2, 1, 0x93c5fd, 'secondary', true],
      // Top rock-splitting armor spike
      [-1, 25, -1, 2, 4, 2, 0xe2e8f0, 'primary', true],
    ],
  },

  {
    id: 'c3_ca_inst_forged_bronze_carillon_horn',
    name: '先祖山岳共鸣青铜低音号角',
    nameEn: 'Ancestral Mountain-Resonance Forged Bronze Bass Horn',
    lore: '以整块锻打青铜折弯铆接而成的矮人军乐低音方口号角，吹奏时浑厚泛音可在深邃山谷与地下矿道间传递十里军情。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'weapon_tool', 'instrument', 'bronze_horn'],
    voxelSizeMeters: 0.05,
    declaredVertices: 300,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_riveted_brass', 'voxel_copperanvil_verdigris_slate'],
    attachmentConfig: {
      primarySocket: 'grip.R',
      primaryPos: { x: 0, y: 0.3, z: 0.05 },
      secondarySocket: 'grip.L',
      secondaryPos: { x: 0, y: 0.35, z: 0.22 },
      stowSocket: 'back.low',
      stowParentBone: 'spine',
      stowPos: { x: 0.12, y: 0.04, z: -0.14 },
    },
    relicConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'C',
      appraisalDifficultyDc: 13,
      unidentifiedMask: {
        maskedNameZh: '铜绿斑驳的折角重铜号',
        maskedLoreZh: '沉甸甸的方截面锻铜乐器，号口刻有矮人行军节拍符记。',
      },
      revealedTrueState: {
        trueNameZh: '先祖山岳共鸣青铜低音号角',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { bardicMoraleRadiusM: 18, thunderResonanceBonus: 2 },
        passivePowers: ['stonehall_echo_rally', 'shatter_loose_stalactites'],
      },
    },
    boxes: [
      // Grounded flared rectangular forged-bronze bell resting at gy = 0
      [-4, 0, 2, 8, 6, 4, 0xb45309, 'primary', true],
      [-3, 1, 6, 6, 4, 1, 0x451a03, 'fixed', true],
      [-5, 0, 5, 10, 1, 2, 0xd97706, 'secondary', false],
      [-5, 5, 5, 10, 1, 2, 0xd97706, 'secondary', false],
      // Stepped U-bent resonating bronze sound-chambers & verdigris bracing bars
      [-2, 1, -3, 4, 4, 5, 0xb45309, 'primary', true],
      [-2, 5, -5, 4, 7, 3, 0x92400e, 'primary', true],
      [-3, 8, -2, 6, 2, 4, 0x115e59, 'secondary', true],
      // Upper lead-pipe & silver-rimmed mouthpiece
      [-1, 12, -5, 2, 4, 7, 0xd97706, 'primary', true],
      [-1, 13, 2, 2, 2, 3, 0xe2e8f0, 'fixed', true],
      // Tassel banner hanging beneath upper pipe
      [-1, 9, 0, 2, 3, 1, 0x991b1b, 'secondary', false],
    ],
  },

  // =========================================================================
  // 5. 山岳炉宴与器皿 (2 MonsterCulinaryIngredientAndDishBase entries, drawCalls = 1)
  // =========================================================================
  {
    id: 'c3_ca_dish_charcoal_rockboar_rib_skillet',
    name: '黑铁方盘炭烤岩猪肋排配蒜泥',
    nameEn: 'Cast-Iron Skillet Charcoal Rockboar Ribs with Roasted Garlic',
    lore: '铜砧炉堡矿工收工必点的黑铁双耳方盘硬菜，以黄金乡矿盐与黑麦啤腌渍整扇厚切岩猪肋排，地热炭火猛烤至焦香流油，佐烤蒜泥球。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['culture', 'commonwealth_copperanvil', 'dish_tableware', 'dish', 'rockboar_ribs'],
    voxelSizeMeters: 0.03,
    declaredVertices: 436,
    declaredDrawCalls: 1,
    sharedMaterialKeys: ['voxel_culinary_dwarven_feast_atlas'],
    culinaryConfig: {
      entryKind: 'dish',
      sourceMonsterIds: ['c2_mon_magma_crucible_salamander'],
      anatomicalPartId: 'rockboar_prime_rib_rack',
      prepRequirements: [
        {
          stepId: 'rub_halite_malt_glaze',
          method: 'parboil',
          labelZh: '以魔素矿盐与黑麦酒揉搓去腥软化厚筋',
          checkSkill: '求生',
          checkDc: 11,
          mandatoryForEdibility: true,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'iron_skillet',
        heatLevel: 'roaring_sear',
        cookDurationSec: 18,
        requiredIngredients: [
          { ingredientId: 'ing_rockboar_rib_rack', qty: 2 },
          { ingredientId: 'ing_mana_halite_salt_core', qty: 1 },
        ],
        optionalSeasonings: ['mountain_roasted_garlic', 'rosemary_sprig'],
      },
      nutritionAndBuffs: {
        caloriesKcal: 1180,
        satietyRestore: 72,
        hpRestore: 28,
        manaRestore: 8,
        durationMinutes: 45,
        statModifiers: { STR: 2, CON: 1 },
        resistancesGranted: ['cold'],
        wellFedBuffId: 'buff_copperanvil_rib_feast',
        wellFedBuffNameZh: '铜砧炉火铁胃刚力',
      },
      companionTastingHooks: {
        comp_dwarf_chef: {
          rating: 'love',
          lineZh: '焦壳锁住滚烫肉汁，蒜香直冲天灵盖，这才叫正宗铜砧炉堡下酒硬菜！',
          moraleDelta: 10,
          affinityDelta: 6,
        },
      },
    },
    boxes: [
      // Grounded heavy rectangular cast-iron skillet base, rim walls & twin handles at gy = 0
      [-7, 0, -5, 14, 1, 10, 0x1e293b, 'fixed', true],
      [-7, 1, -5, 14, 2, 1, 0x334155, 'fixed', true],
      [-7, 1, 4, 14, 2, 1, 0x334155, 'fixed', true],
      [-7, 1, -4, 1, 2, 8, 0x334155, 'fixed', true],
      [6, 1, -4, 1, 2, 8, 0x334155, 'fixed', true],
      [-9, 1, -2, 2, 1, 4, 0x1e293b, 'fixed', false],
      [7, 1, -2, 2, 1, 4, 0x1e293b, 'fixed', false],
      // Glazed chargrilled rockboar rib slab + 4 exposed ivory rib bones
      [-5, 1, -3, 7, 3, 6, 0x7c2d12, 'primary', true],
      [-4, 4, -2, 5, 1, 4, 0xb45309, 'primary', true],
      [-5, 2, 3, 1, 2, 2, 0xf5f5f4, 'fixed', true],
      [-3, 2, 3, 1, 2, 2, 0xf5f5f4, 'fixed', true],
      [-1, 2, 3, 1, 2, 2, 0xf5f5f4, 'fixed', true],
      [1, 2, 3, 1, 2, 2, 0xf5f5f4, 'fixed', false],
      // Mashed roasted garlic mound & mountain rosemary garnish
      [2, 1, -2, 3, 2, 4, 0xfef3c7, 'secondary', true],
      [3, 3, -1, 1, 1, 2, 0x15803d, 'secondary', false],
    ],
  },

  {
    id: 'c3_ca_dish_oak_barrel_single_malt_stein',
    name: '黄铜盖石雕酒杯泥煤单一麦芽酒',
    nameEn: 'Hinged Brass-Lid Carved Stone Stein of Peated Single Malt',
    lore: '以八角阶梯玄武岩掏膛精雕并配铰链黄铜防尘盖的矮人重酒杯，杯中琥珀金泥煤黑麦烈酒覆着绵密雪白麦沫。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['culture', 'commonwealth_copperanvil', 'dish_tableware', 'dish', 'malt_stein'],
    voxelSizeMeters: 0.025,
    declaredVertices: 336,
    declaredDrawCalls: 1,
    sharedMaterialKeys: ['voxel_culinary_dwarven_feast_atlas'],
    culinaryConfig: {
      entryKind: 'dish',
      sourceMonsterIds: [],
      anatomicalPartId: null,
      prepRequirements: [
        {
          stepId: 'peat_smoke_malt_mash',
          method: 'sun_dry',
          labelZh: '以地热泥煤慢烘高地黑麦芽提取烟熏麦汁',
          checkSkill: '巧手',
          checkDc: 10,
          mandatoryForEdibility: false,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'dwarven_stockpot',
        heatLevel: 'gentle_simmer',
        cookDurationSec: 12,
        requiredIngredients: [{ ingredientId: 'ing_highland_peated_barley_malt', qty: 2 }],
        optionalSeasonings: ['oak_char_chip'],
      },
      nutritionAndBuffs: {
        caloriesKcal: 420,
        satietyRestore: 24,
        hpRestore: 10,
        manaRestore: 18,
        durationMinutes: 40,
        statModifiers: { CON: 2, CHA: 1 },
        resistancesGranted: ['fear', 'cold'],
        wellFedBuffId: 'buff_copperanvil_single_malt_courage',
        wellFedBuffNameZh: '铜砧泥煤麦酒豪胆',
      },
      companionTastingHooks: {
        comp_dwarf_chef: {
          rating: 'love',
          lineZh: '泥煤烟香混着橡木桶回甘，一口下去连深井寒霜都化作暖风！',
          moraleDelta: 9,
          affinityDelta: 5,
        },
      },
    },
    boxes: [
      // Grounded brass foot base & carved basalt stone stein body at gy = 0
      [-4, 0, -4, 8, 2, 8, 0xb45309, 'secondary', true],
      [-4, 2, -4, 8, 9, 8, 0x475569, 'primary', true],
      [-5, 5, -3, 10, 2, 6, 0xd97706, 'secondary', false],
      // Sturdy square D-shaped carved basalt & brass mug handle on +X
      [4, 3, -1, 3, 2, 2, 0x334155, 'primary', true],
      [5, 5, -1, 2, 4, 2, 0x334155, 'primary', true],
      [4, 8, -1, 3, 2, 2, 0x334155, 'primary', true],
      // Golden amber malt liquor surface & frothy white foam head
      [-3, 11, -3, 6, 1, 6, 0xd97706, 'secondary', true],
      [-3, 12, -3, 6, 2, 6, 0xf8fafc, 'fixed', true],
      [-2, 14, -2, 4, 1, 4, 0xf1f5f9, 'fixed', false],
      // Tilted-open hinged brass stein lid attached above handle hinge
      [3, 10, -2, 2, 4, 4, 0xb45309, 'secondary', true],
      [4, 14, -3, 2, 5, 6, 0xfbbf24, 'secondary', true],
    ],
  },

  // =========================================================================
  // 6. 圣物与文化任务 (1 S-Rank Relic + 1 3-Stage Quest Chain Blueprint Console)
  // =========================================================================
  {
    id: 'c3_ca_relic_ancestral_anvil_charter_tablet',
    name: '先祖初锻山铜铁契碑',
    nameEn: 'Ancestral First-Forge Orichalcum Anvil Charter Tablet',
    lore: '铜砧七氏族开山立盟时以第一炉神代山铜与陨铁共锻的圣契方碑，基座铸成重型双角铁砧形制，碑面秘银古篆唯S级星陨秘银铭牌持有者可引动先祖炉火共鸣。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'relic', 's_rank', 'orichalcum_charter'],
    voxelSizeMeters: 0.06,
    declaredVertices: 304,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_mithril_gleam'],
    relicConfig: {
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: 'S',
      appraisalDifficultyDc: 19,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: '沉重无比的古铜铁砧残碑',
        maskedLoreZh: '被玄武岩熔壳包裹的古老金属碑，常人双手难移分毫，唯炉火靠近时发出低沉嗡鸣。',
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: '先祖初锻山铜铁契碑',
        trueLoreZh: '铜砧矮人山岳联邦立国圣契原碑，铭刻七大炉堡互通地热与永不背弃之铁誓。',
        alignmentAspect: 'ancient_golden_kingdom',
        trueRarity: 'legendary',
        trueStats: {
          smithingMasterworkChanceBonusPct: 35,
          copperanvilStandingGainMultiplier: 1.5,
          fireAndMagmaImmunityAuraM: 6,
        },
        passivePowers: ['seven_clans_oath_resonance', 'orichalcum_unbreakable_temper'],
        otherworldInscriptionZh: '锤落山岳开，火熄誓不灭。七砧同此契，万载共炉光。',
      },
    },
    boxes: [
      // Grounded stepped basalt altar plinth at gy = 0
      [-7, 0, -5, 14, 2, 10, 0x334155, 'fixed', true],
      [-6, 2, -4, 12, 2, 8, 0x475569, 'fixed', true],
      // Twin-horn sacred dwarven iron-anvil pedestal block
      [-4, 4, -3, 8, 4, 6, 0x1e293b, 'primary', true],
      [-8, 6, -2, 4, 2, 4, 0x334155, 'primary', true],
      [4, 6, -2, 4, 2, 4, 0x334155, 'primary', true],
      // Upright glowing orichalcum-bronze charter stele tablet + mithril rune inlays
      [-5, 8, -2, 10, 12, 4, 0xb45309, 'secondary', true],
      [-3, 10, 2, 6, 8, 1, 0x38bdf8, 'secondary', true],
      [-4, 20, -2, 8, 2, 4, 0xd97706, 'secondary', true],
      [-2, 22, -1, 4, 2, 2, 0xfbbf24, 'fixed', false],
      [-6, 9, -2, 1, 10, 4, 0x94a3b8, 'fixed', false],
      [5, 9, -2, 1, 10, 4, 0x94a3b8, 'fixed', false],
    ],
  },

  {
    id: 'c3_ca_quest_deepvein_pressure_valve_crisis',
    name: '深脉地热总阀失压抢修',
    nameEn: 'Deepvein Geothermal Master Pressure-Valve Crisis',
    lore: '铜砧炉堡下层地热总阀蒸汽分配台突发秘银垫片老化失压，若不及时抢修或分流，酒坊区与试金高炉将面临停摆或蒸汽爆管危机。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    tags: ['culture', 'commonwealth_copperanvil', 'quest', 'prop', 'geothermal_valve'],
    voxelSizeMeters: 0.07,
    declaredVertices: 344,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_riveted_brass', 'voxel_copperanvil_basalt_ashlar'],
    questConfig: {
      regionId: 'commonwealth_copperanvil',
      factionId: 'commonwealth_copperanvil',
      recommendedLevel: 5,
      prerequisiteFlags: [],
      linkedQuestIds: ['saga_copperanvil_deepwell_accord'],
      yieldsExhibitIds: ['exhibit_deepvein_mithril_gasket_blueprint'],
      startStageId: 'stage_1_diagnose_manifold',
      stages: [
        {
          id: 'stage_1_diagnose_manifold',
          titleZh: '勘验失压地热铜管总成',
          objectiveZh: '前往铜砧验金公所地热总阀蓝图台，核查三路蒸汽压力表读数与裂缝源头。',
          skillChecks: [
            { skill: '调查', dc: 13, passNextStageId: 'stage_2_forge_mithril_gasket' },
            { skill: '奥秘', dc: 14, passNextStageId: 'stage_2_forge_mithril_gasket' },
          ],
        },
        {
          id: 'stage_2_forge_mithril_gasket',
          titleZh: '急锻秘银耐压密封法兰',
          objectiveZh: '收集白石英秘银矿簇与赤铁熔渣，在炉堡铁砧锻出耐高温密封环垫。',
          skillChecks: [
            { skill: '运动', dc: 14, passNextStageId: 'stage_3_vent_or_reroute_decision' },
            { skill: '巧手', dc: 14, passNextStageId: 'stage_3_vent_or_reroute_decision' },
          ],
        },
        {
          id: 'stage_3_vent_or_reroute_decision',
          titleZh: '抉择：保高炉军工或保民生酒坊供暖',
          objectiveZh: '在总阀合拢前决定优先将余压导向军械试金炉堡，或均分至平民街区与黑麦酒坊。',
          branches: [
            {
              branchId: 'branch_balanced_civic_warmth',
              labelZh: '启用双路减压阀均分地热，守护全城暖炉与酒坊生计',
              worldMutations: { copperanvil_civic_geothermal_stable: true },
              standingDelta: 18,
            },
            {
              branchId: 'branch_max_arsenal_blast_furnace',
              labelZh: '全压灌注军工试金高炉，提前产出精金重甲配额',
              worldMutations: { copperanvil_arsenal_overdrive: true },
              standingDelta: 12,
            },
          ],
        },
      ],
    },
    boxes: [
      // Grounded basalt drafting-console base & twin brass manifold pipes at gy = 0
      [-8, 0, -5, 16, 3, 10, 0x334155, 'fixed', true],
      [-7, 3, -3, 14, 7, 7, 0x475569, 'primary', true],
      // Slanted dwarven blueprint drafting tabletop + unrolled azure engineering blueprint
      [-8, 10, -4, 16, 2, 9, 0x5c3a21, 'primary', true],
      [-6, 12, -2, 12, 1, 6, 0x1d4ed8, 'secondary', true],
      [-4, 12, -1, 8, 1, 4, 0x93c5fd, 'secondary', false],
      // Twin vertical geothermal brass riser pipes, cross-manifold & crimson shutoff wheel
      [-6, 3, -5, 2, 14, 2, 0xb45309, 'secondary', true],
      [4, 3, -5, 2, 14, 2, 0xb45309, 'secondary', true],
      [-6, 15, -5, 12, 2, 2, 0xd97706, 'secondary', true],
      [-2, 14, -3, 4, 4, 1, 0xdc2626, 'fixed', true],
      [-5, 17, -5, 3, 3, 2, 0xfef08a, 'fixed', false],
      [2, 17, -5, 3, 3, 2, 0xfef08a, 'fixed', false],
    ],
  },
]);
