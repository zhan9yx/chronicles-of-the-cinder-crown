/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/deepforgeCatalog.js
 * Twelve Copperanvil Deepforge Railworks & Master Foundry micro-voxel asset recipes
 * for Track C Subagent C4-02 (`pack_c4_culture_copperanvil_deepforge_railworks`).
 *
 * Box tuple schema:
 *   [gx, gy, gz, sx, sy, sz, colorHex, tintChannel, keepInLod1, jointId?]
 */

export const DEEPFORGE_ASSET_SPECS = Object.freeze([
  // =========================================================================
  // 1. 重工建筑与地下矿轨站 (2 building entries, allowSubmergedBelowZero: true)
  // =========================================================================
  {
    id: 'c4_ca_bld_blast_furnace_trip_hammer_foundry',
    name: '铜砧水力锻锤重型铸造总坊',
    nameEn: 'Copperanvil Waterwheel Trip-Hammer Blast Foundry',
    lore: '铜砧炉堡重工区T字形双层铸造总坊，侧翼引山涧激流驱动八角阶梯铁木水轮与连杆巨型落锤，后翼并联双座地热鼓风高炉。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: ['culture', 'commonwealth_copperanvil', 'building', 'foundry', 'trip_hammer'],
    voxelSizeMeters: 0.1,
    allowSubmergedBelowZero: true,
    declaredVertices: 12488,
    declaredDrawCalls: 3,
    sharedMaterialKeys: [
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
      'voxel_copperanvil_verdigris_slate',
    ],
    massingConfig: {
      buildingRole: 'trip_hammer_foundry',
      massingTopology: 'T_junction',
      stories: 2,
      primaryWidthM: 8.4,
      primaryDepthM: 6.8,
      primaryWallHeightM: 5.8,
      foundationSkirtDepthM: 2.6,
      doorClearWidthM: 1.6,
      doorClearHeightM: 2.4,
      doorPortalCenter: { x: 0, y: 1.2, z: 3.0 },
    },
    boxes: [
      // -2.6m (-13 * 0.2m) anti-floating basalt foundation skirts (T-junction + side millrace)
      [-21, -13, 0, 42, 13, 16, 0x334155, 'fixed', true],
      [-12, -13, -18, 24, 13, 18, 0x334155, 'fixed', true],
      [-26, -13, 2, 5, 14, 12, 0x1e293b, 'fixed', true],
      // Ground floor basalt slabs (gy = 0..1)
      [-21, 0, 0, 42, 1, 16, 0x475569, 'primary', true],
      [-12, 0, -18, 24, 1, 18, 0x475569, 'primary', true],
      // Front forging hall walls with 1.6m x 2.4m unobstructed +Z doorway (gx: -4..4, gy: 1..13 open)
      [-21, 1, 14, 17, 28, 2, 0x64748b, 'primary', true],
      [4, 1, 14, 17, 28, 2, 0x64748b, 'primary', true],
      [-4, 13, 14, 8, 16, 2, 0x64748b, 'primary', true],
      [-21, 1, 0, 2, 28, 14, 0x475569, 'primary', true],
      [19, 1, 0, 2, 28, 14, 0x475569, 'primary', true],
      [-21, 1, 0, 9, 28, 2, 0x475569, 'primary', true],
      [12, 1, 0, 9, 28, 2, 0x475569, 'primary', true],
      // Stepped eight-sided iron-bound waterwheel & drive axle anchored to -X raceway & wall
      [-25, 1, 4, 3, 12, 8, 0x5c3a21, 'secondary', true],
      [-25, 3, 2, 3, 8, 12, 0x78350f, 'secondary', true],
      [-24, 6, 7, 5, 2, 2, 0xd97706, 'fixed', false],
      // Rear T-stem blast-furnace chamber walls
      [-12, 1, -18, 2, 26, 18, 0x475569, 'primary', true],
      [10, 1, -18, 2, 26, 18, 0x475569, 'primary', true],
      [-10, 1, -18, 20, 26, 2, 0x475569, 'primary', true],
      // Second-story crane catwalk slabs & brass-riveted front lintel girder
      [-19, 15, 2, 38, 1, 12, 0x78350f, 'fixed', true],
      [-10, 15, -16, 20, 1, 16, 0x78350f, 'fixed', true],
      [-21, 15, 16, 42, 2, 1, 0xb45309, 'secondary', false],
      [-15, 19, 16, 5, 5, 1, 0xf97316, 'secondary', false],
      [10, 19, 16, 5, 5, 1, 0xf97316, 'secondary', false],
      // Stepped verdigris-bronze gable roofs over main hall and rear T-wing
      [-22, 29, -1, 44, 3, 18, 0x115e59, 'secondary', true],
      [-18, 32, 2, 36, 3, 12, 0x0f766e, 'secondary', true],
      [-14, 35, 5, 28, 3, 6, 0x134e4a, 'secondary', true],
      [-13, 27, -19, 26, 3, 20, 0x115e59, 'secondary', true],
      [-9, 30, -17, 18, 3, 17, 0x0f766e, 'secondary', false],
      // Twin blast-furnace flue stacks rising from rear hearth floor
      [-7, 1, -15, 5, 41, 5, 0x334155, 'fixed', true],
      [2, 1, -15, 5, 41, 5, 0x334155, 'fixed', true],
      [-6, 42, -14, 3, 2, 3, 0xf97316, 'secondary', false],
      [3, 42, -14, 3, 2, 3, 0xf97316, 'secondary', false],
    ],
  },

  {
    id: 'c4_ca_lab_minecart_turntable_switchhouse',
    name: '深脉八角阶梯矿车转盘调度站',
    nameEn: 'Deepvein Stepped-Octagon Minecart Turntable Switchhouse',
    lore: '地下迷宫一至四层矿脉交汇处的玄武岩矿轨调度站，前坪嵌有八角阶梯黄铜齿轮转盘与停靠铁矿车，石屋内留有扳道长值守日志。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    tags: ['culture', 'commonwealth_copperanvil', 'building', 'labyrinth_structure', 'minecart_turntable'],
    voxelSizeMeters: 0.1,
    allowSubmergedBelowZero: true,
    declaredVertices: 8444,
    declaredDrawCalls: 3,
    sharedMaterialKeys: [
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
      'voxel_copperanvil_ember_glow',
    ],
    labyrinthConfig: {
      structureArchetype: 'dwarven_ward_stone_lodge',
      compatibleStrata: [1, 2, 3, 4],
      foundationSkirtDepthM: 2.4,
      footprintWidthM: 8.0,
      footprintDepthM: 7.6,
      wallHeightM: 3.8,
      doorClearWidthM: 1.6,
      doorClearHeightM: 2.4,
      doorPortalCenter: { x: 0, y: 1.2, z: -0.2 },
      journalTitleZh: '深脉三号转盘扳道长换班手记',
      journalAuthorZh: '铜砧护矿扳道长巴林',
      journalExcerptZh: '子夜矿车若满载白石英原矿须拨至东侧缓坡轨，切勿直冲熔渣竖井！炉上留有热炭烤角饼。',
    },
    boxes: [
      // -2.4m (-12 * 0.2m) subterranean anti-floating basalt terrace foundation skirts
      [-18, -12, -18, 36, 12, 18, 0x334155, 'fixed', true],
      [-14, -12, 0, 28, 12, 18, 0x334155, 'fixed', true],
      // Ground floor slabs for rear switchhouse lodge & front turntable apron (gy = 0..1)
      [-18, 0, -18, 36, 1, 18, 0x475569, 'primary', true],
      [-14, 0, 0, 28, 1, 18, 0x475569, 'primary', true],
      // Switchhouse lodge walls with 1.6m x 2.4m open +Z doorway (gx: -4..4, gy: 1..13 clear)
      [-18, 1, -2, 14, 18, 2, 0x64748b, 'primary', true],
      [4, 1, -2, 14, 18, 2, 0x64748b, 'primary', true],
      [-4, 13, -2, 8, 6, 2, 0x64748b, 'primary', true],
      [-18, 1, -18, 2, 18, 16, 0x475569, 'primary', true],
      [16, 1, -18, 2, 18, 16, 0x475569, 'primary', true],
      [-16, 1, -18, 32, 18, 2, 0x475569, 'primary', true],
      // Warm amber signal bay window & switchhouse stepped slate roof + hearth chimney
      [-13, 6, 0, 5, 5, 1, 0xfbbf24, 'secondary', false],
      [8, 6, 0, 5, 5, 1, 0xfbbf24, 'secondary', false],
      [-19, 19, -19, 38, 3, 19, 0x115e59, 'secondary', true],
      [-14, 22, -16, 28, 3, 13, 0x0f766e, 'secondary', true],
      [-15, 1, -16, 4, 26, 4, 0x334155, 'fixed', true],
      [-14, 27, -15, 2, 2, 2, 0xf97316, 'secondary', false],
      // Stepped eight-sided brass-and-iron turntable deck on front apron (gy = 1..2)
      [-8, 1, 3, 16, 1, 12, 0xb45309, 'secondary', true],
      [-6, 1, 1, 12, 1, 16, 0xb45309, 'secondary', true],
      // Orthogonal steel rail sleepers & rails across turntable
      [-9, 2, 7, 18, 1, 1, 0xcbd5e1, 'fixed', true],
      [-9, 2, 10, 18, 1, 1, 0xcbd5e1, 'fixed', true],
      [-2, 2, 1, 1, 1, 16, 0x94a3b8, 'fixed', false],
      [1, 2, 1, 1, 1, 16, 0x94a3b8, 'fixed', false],
      // Riveted iron ore minecart on stepped blocky wheels + mithril ore load
      [-4, 3, 6, 3, 2, 5, 0x1e293b, 'fixed', true],
      [1, 3, 6, 3, 2, 5, 0x1e293b, 'fixed', true],
      [-5, 5, 6, 10, 4, 6, 0x334155, 'primary', true],
      [-3, 9, 7, 6, 2, 4, 0x93c5fd, 'secondary', false],
      // Brass manual turntable switch lever stand at apron edge
      [10, 1, 12, 2, 6, 2, 0xd97706, 'secondary', false],
    ],
  },

  // =========================================================================
  // 2. 铸造工坊家具 (2 PlaceableInteriorFurnishingBase entries, bounds.min.y === 0)
  // =========================================================================
  {
    id: 'c4_ca_furn_double_horn_mithril_anvil_station',
    name: '秘银嵌面双角重型铁砧锻台',
    nameEn: 'Veinsilver-Faced Double-Horn Heavy Smithing Anvil Station',
    lore: '以三道黄铜箍紧固的百年铁木树墩为底座，托举镶嵌亮银秘银击打平面的双角玄铁重砧，侧挂夹钳与方头锻锤。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['culture', 'commonwealth_copperanvil', 'furnishing', 'workbench_anvil', 'mithril_anvil'],
    voxelSizeMeters: 0.03,
    declaredVertices: 1648,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_mithril_gleam'],
    furnishingConfig: {
      functionalSlotType: 'workbench_anvil',
      footprintW: 2,
      footprintD: 1,
      heightM: 1.02,
      purchaseCostGp: 76,
      requiresFrontAccessClearance: true,
      contributionSpec: {
        comfortScoreDelta: 3,
        displaySlotCapacity: 1,
        storageSlotCapacity: 2,
        customerSeatCapacity: 0,
        lightRadiusM: 0,
      },
      interactionActionId: 'forge_at_mithril_anvil_station',
    },
    boxes: [
      // Grounded basalt leveling plate & brass-hooped ironwood anvil block at gy = 0
      [-9, 0, -5, 18, 2, 10, 0x334155, 'fixed', true],
      [-6, 2, -4, 12, 6, 8, 0x5c3a21, 'secondary', true],
      [-7, 4, -4, 14, 1, 8, 0xb45309, 'secondary', false],
      // Heavy cast-steel anvil waist & flared feet
      [-5, 8, -3, 10, 3, 6, 0x1e293b, 'primary', true],
      [-6, 11, -4, 12, 4, 8, 0x334155, 'primary', true],
      // Stepped left & right double anvil horns + gleaming mithril top strike plate
      [-11, 12, -2, 5, 3, 4, 0x475569, 'primary', true],
      [-13, 13, -1, 2, 2, 2, 0x94a3b8, 'primary', false],
      [6, 12, -2, 5, 3, 4, 0x475569, 'primary', true],
      [11, 13, -1, 2, 2, 2, 0x94a3b8, 'primary', false],
      [-6, 15, -4, 12, 1, 8, 0xe2e8f0, 'secondary', true],
      // Resting blacksmith hammer on top of mithril anvil face (reaches gy = 17 -> 1.02m)
      [-2, 16, -1, 5, 1, 2, 0x78350f, 'fixed', false],
      [2, 16, -2, 2, 1, 4, 0x94a3b8, 'fixed', true],
    ],
  },

  {
    id: 'c4_ca_furn_basalt_quenching_oil_trough',
    name: '玄武岩黄铜箍淬火油槽架',
    nameEn: 'Brass-Hooped Basalt Quenching Oil Trough and Ingot Rack',
    lore: '整块致密玄武岩凿空并箍以黄铜铆带的深槽淬火池，槽内盛满秘制矿物淬火黑油，上方铜架可暂存待淬火红热剑坯与钢锭。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['culture', 'commonwealth_copperanvil', 'furnishing', 'storage_chest', 'quenching_trough'],
    voxelSizeMeters: 0.03,
    declaredVertices: 2272,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_riveted_brass'],
    furnishingConfig: {
      functionalSlotType: 'storage_chest',
      footprintW: 2,
      footprintD: 1,
      heightM: 0.96,
      purchaseCostGp: 54,
      requiresFrontAccessClearance: true,
      contributionSpec: {
        comfortScoreDelta: 2,
        displaySlotCapacity: 2,
        storageSlotCapacity: 14,
        customerSeatCapacity: 0,
        lightRadiusM: 1.5,
      },
      interactionActionId: 'quench_and_store_forged_ingots',
    },
    boxes: [
      // Grounded solid basalt trough floor & 4 thick stone walls at gy = 0
      [-11, 0, -5, 22, 2, 10, 0x334155, 'primary', true],
      [-11, 2, -5, 22, 8, 2, 0x475569, 'primary', true],
      [-11, 2, 3, 22, 8, 2, 0x475569, 'primary', true],
      [-11, 2, -3, 2, 8, 6, 0x475569, 'primary', true],
      [9, 2, -3, 2, 8, 6, 0x475569, 'primary', true],
      // Dark mineral quenching oil bath inside trough + glowing hot steel bar tip
      [-9, 2, -3, 18, 6, 6, 0x0f172a, 'fixed', true],
      [-3, 8, -1, 6, 1, 2, 0xf97316, 'secondary', false],
      // External riveted brass reinforcement bands
      [-12, 4, -5, 1, 3, 10, 0xb45309, 'secondary', false],
      [11, 4, -5, 1, 3, 10, 0xb45309, 'secondary', false],
      // Overhead brass drip-cooling rack uprights seated directly on basalt end walls (gy = 10..16)
      [-11, 10, -1, 2, 6, 2, 0xb45309, 'secondary', true],
      [9, 10, -1, 2, 6, 2, 0xb45309, 'secondary', true],
      [-11, 14, -1, 22, 2, 2, 0xd97706, 'secondary', true],
    ],
  },

  // =========================================================================
  // 3. 铸匠护具华服 (2 IsekaiRelicAndGuildArtifactBase garment entries)
  // =========================================================================
  {
    id: 'c4_ca_garment_welder_amber_goggle_mask',
    name: '黄铜铆钉琥珀晶防溅护目面罩',
    nameEn: 'Brass-Riveted Amber-Quartz Foundry Welder Goggle Mask',
    lore: '高炉出钢与秘银焊接专用的矮人半脸防溅护具，下颌覆耐火铆钉厚皮挡帘，双目镶嵌滤除刺目炉光的方形琥珀石英厚镜片。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'garment', 'face_accessory', 'goggles', 'artisan'],
    voxelSizeMeters: 0.02,
    declaredVertices: 984,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_riveted_brass', 'voxel_copperanvil_ember_glow'],
    garmentConfig: {
      slot: 'face_accessory',
      shellLayer: 3,
      shellOffsetMeters: 0.034,
      bodyMask: ['NECK'],
      preserveMask: ['CHEST', 'BACK'],
      requiredBones: ['head', 'neck'],
      clearanceByRegion: {
        NECK: 0.034,
      },
      incompatibleTags: ['full_visor_knight_helm'],
      defaultPrimaryDyeId: 'dye_copperanvil_burnished_brass',
      defaultSecondaryDyeId: 'dye_copperanvil_charred_oxhide',
      collectionId: 'copperanvil_dwarven',
      acquisitionChannels: ['copperanvil_foundry_quartermaster', 'clockwork_artisan_exchange'],
    },
    relicConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'D',
      appraisalDifficultyDc: 12,
      unidentifiedMask: {
        maskedNameZh: '熏黑的黄铜方镜皮面罩',
        maskedLoreZh: '皮革下摆留有细密火星灼痕，琥珀镜片依然澄澈透亮。',
      },
      revealedTrueState: {
        trueNameZh: '黄铜铆钉琥珀晶防溅护目面罩',
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: { flashBlindnessResistancePct: 50, metallurgyCheckBonus: 2 },
        passivePowers: ['glare_filter_precision_sight'],
      },
    },
    boxes: [
      // Grounded fireproof leather lower-jaw & neck spark-guard bib at gy = 0
      [-4, 0, 1, 8, 4, 2, 0x4a2e1b, 'secondary', true],
      [-5, 2, -4, 2, 3, 6, 0x5c3a21, 'secondary', true],
      [3, 2, -4, 2, 3, 6, 0x5c3a21, 'secondary', true],
      [-3, 2, -5, 6, 2, 2, 0x5c3a21, 'secondary', true],
      // Riveted brass nose-guard & twin square goggle housings
      [-5, 4, 1, 10, 4, 2, 0xb45309, 'primary', true],
      [-4, 5, 3, 3, 3, 2, 0xd97706, 'primary', true],
      [1, 5, 3, 3, 3, 2, 0xd97706, 'primary', true],
      // Glowing amber-quartz protective lenses & flip-up brow louver
      [-3, 6, 5, 2, 2, 1, 0xf59e0b, 'fixed', true],
      [1, 6, 5, 2, 2, 1, 0xf59e0b, 'fixed', true],
      [-4, 8, 2, 8, 1, 2, 0x78350f, 'primary', false],
    ],
  },

  {
    id: 'c4_ca_garment_steelcap_foundry_sabaton_boots',
    name: '重锻钢头隔热牛皮工坊靴',
    nameEn: 'Steel-Capped Heatproof Oxhide Foundry Sabaton Boots',
    lore: '专为穿梭滚烫矿渣地坪打造的矮人重工长靴，玄武岩防滑厚底之上有锻钢护趾铁头与黄铜搭扣护胫，踩踏炽热炉灰亦毫发无伤。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'garment', 'footwear_shoes', 'foundry_boots', 'dwarven'],
    voxelSizeMeters: 0.022,
    declaredVertices: 1692,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_cloth_matte', 'voxel_copperanvil_basalt_ashlar'],
    garmentConfig: {
      slot: 'footwear_shoes',
      shellLayer: 3,
      shellOffsetMeters: 0.03,
      bodyMask: ['FOOT_L', 'FOOT_R', 'SHIN_L', 'SHIN_R'],
      preserveMask: ['THIGH_L', 'THIGH_R'],
      requiredBones: ['foot.L', 'foot.R', 'shin.L', 'shin.R'],
      clearanceByRegion: {
        FOOT_L: 0.03,
        FOOT_R: 0.03,
        SHIN_L: 0.03,
        SHIN_R: 0.03,
      },
      incompatibleTags: ['barefoot_sandals'],
      defaultPrimaryDyeId: 'dye_copperanvil_charred_oxhide',
      defaultSecondaryDyeId: 'dye_basalt_slate_grey',
      collectionId: 'copperanvil_dwarven',
      acquisitionChannels: ['copperanvil_cobbler_guild', 'deepwell_miners_quartermaster'],
    },
    relicConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'D',
      appraisalDifficultyDc: 12,
      unidentifiedMask: {
        maskedNameZh: '铁头厚底旧工装皮靴',
        maskedLoreZh: '鞋头包着厚重黑钢，靴底钉满耐磨黄铜防滑钉。',
      },
      revealedTrueState: {
        trueNameZh: '重锻钢头隔热牛皮工坊靴',
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: { hotSurfaceDamageReductionPct: 60, knockbackStabilityBonus: 2 },
        passivePowers: ['slag_floor_heat_insulation'],
      },
    },
    boxes: [
      // Left boot: grounded heatproof sole (gy = 0), steel toe-cap, leather shaft & brass buckle
      [-6, 0, -4, 4, 2, 9, 0x1e293b, 'fixed', true],
      [-6, 2, 1, 4, 3, 4, 0x64748b, 'secondary', true],
      [-6, 2, -4, 4, 8, 5, 0x5c3a21, 'primary', true],
      [-7, 6, -2, 1, 2, 3, 0xd97706, 'fixed', false],
      // Right boot: grounded heatproof sole (gy = 0), steel toe-cap, leather shaft & brass buckle
      [2, 0, -4, 4, 2, 9, 0x1e293b, 'fixed', true],
      [2, 2, 1, 4, 3, 4, 0x64748b, 'secondary', true],
      [2, 2, -4, 4, 8, 5, 0x5c3a21, 'primary', true],
      [6, 6, -2, 1, 2, 3, 0xd97706, 'fixed', false],
      // Grounded basalt boot-rack floor crossbar linking pair cleanly at gy = 0
      [-2, 0, -2, 4, 1, 3, 0x334155, 'fixed', true],
    ],
  },

  // =========================================================================
  // 4. 锻造重器与石琴 (2 weapon_tool entries, unit quaternion, bonus <= +3)
  // =========================================================================
  {
    id: 'c4_ca_wep_runic_forge_maul_hammer',
    name: '铜砧符文破甲重锻锤',
    nameEn: 'Copperanvil Runic Armor-Breaker Forge Maul',
    lore: '兼具大师锻造与重装破甲之威的矮人双手方头大锤，乌钢锤头两侧包镶黄铜击面，侧面深镌炽橙炉火破甲符文。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'weapon_tool', 'maul', 'forge_hammer'],
    voxelSizeMeters: 0.018,
    declaredVertices: 1912,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_riveted_brass'],
    attachmentConfig: {
      primarySocket: 'grip.R',
      primaryBone: 'hand.R',
      primaryPos: { x: 0, y: 0.42, z: 0 },
      secondarySocket: 'grip.L',
      secondaryBone: 'hand.L',
      secondaryPos: { x: 0, y: 0.18, z: 0 },
      stowSocket: 'back.high',
      stowParentBone: 'chest',
      stowPos: { x: 0, y: 0.06, z: -0.15 },
    },
    relicConfig: {
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: 'B',
      appraisalDifficultyDc: 15,
      unidentifiedMask: {
        maskedNameZh: '包铜方头重铁锤',
        maskedLoreZh: '锤面沉重厚实，敲击铁砧时隐有暖流顺柄传至掌心。',
      },
      revealedTrueState: {
        trueNameZh: '铜砧符文破甲重锻锤',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { attackBonus: 2, damageBonus: 3, damageDice: '2d6+3', smithingMasteryBonus: 2 },
        passivePowers: ['dwarven_plate_dent_impact', 'runic_anvil_tempering'],
      },
    },
    boxes: [
      // Grounded brass pommel block at gy = 0 + iron-banded hickory maul shaft
      [-1, 0, -1, 2, 3, 2, 0xd97706, 'fixed', true],
      [-1, 3, -1, 2, 16, 2, 0x5c3a21, 'secondary', true],
      [-2, 10, -1, 4, 2, 2, 0xb45309, 'fixed', false],
      // Heavy chamfered rectangular dark-steel maul head + twin brass striking faces
      [-3, 19, -5, 6, 6, 10, 0x334155, 'primary', true],
      [-2, 18, -4, 4, 8, 8, 0x475569, 'primary', true],
      [-3, 19, 5, 6, 6, 2, 0xd97706, 'secondary', true],
      [-3, 19, -7, 6, 6, 2, 0xd97706, 'secondary', true],
      // Glowing forge-orange runic inlays on left & right cheeks + top cap
      [-4, 21, -2, 1, 2, 4, 0xf97316, 'secondary', false],
      [3, 21, -2, 1, 2, 4, 0xf97316, 'secondary', false],
      [-1, 26, -1, 2, 2, 2, 0xb45309, 'fixed', true],
    ],
  },

  {
    id: 'c4_ca_inst_resonant_basalt_lithophone',
    name: '山岳玄武岩音板敲击石琴',
    nameEn: 'Mountain Resonant Basalt-Bar Percussion Lithophone',
    lore: '采集铜砧深脉五种高密度柱状玄武岩与秘银矿片打磨成音阶长板的便携敲击石琴，以双槌敲击可奏出清越如钟磬的矿脉共鸣曲。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'weapon_tool', 'instrument', 'lithophone'],
    voxelSizeMeters: 0.018,
    declaredVertices: 2408,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_mithril_gleam'],
    attachmentConfig: {
      primarySocket: 'grip.L',
      primaryBone: 'hand.L',
      primaryPos: { x: -0.18, y: 0.08, z: 0 },
      secondarySocket: 'grip.R',
      secondaryBone: 'hand.R',
      secondaryPos: { x: 0.18, y: 0.14, z: 0.04 },
      stowSocket: 'back.low',
      stowParentBone: 'spine',
      stowPos: { x: 0, y: 0.04, z: -0.14 },
    },
    relicConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'C',
      appraisalDifficultyDc: 13,
      unidentifiedMask: {
        maskedNameZh: '排布石条的铁木琴匣',
        maskedLoreZh: '五条长短不一的青黑石板架在绒垫木框上，轻叩即鸣。',
      },
      revealedTrueState: {
        trueNameZh: '山岳玄武岩音板敲击石琴',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { performanceBonus: 2, bardicSaveDcBonus: 1, tremorSensePingRadiusM: 12 },
        passivePowers: ['harmonic_vein_echo_detection'],
      },
    },
    boxes: [
      // Grounded brass-riveted ironwood acoustic resonating box frame & felt support rails at gy = 0
      [-8, 0, -5, 16, 2, 10, 0x4a2e1b, 'secondary', true],
      [-8, 2, -5, 16, 2, 1, 0xb45309, 'fixed', true],
      [-8, 2, 4, 16, 2, 1, 0xb45309, 'fixed', true],
      [-7, 2, -3, 14, 2, 1, 0x78350f, 'secondary', true],
      [-7, 2, 2, 14, 2, 1, 0x78350f, 'secondary', true],
      [-8, 2, -4, 1, 2, 8, 0x5c3a21, 'secondary', true],
      [7, 2, -4, 1, 2, 8, 0x5c3a21, 'secondary', true],
      // Five graduated tuned basalt & mithril-veined tone bars resting face-to-face on support rails
      [-6, 4, -5, 2, 1, 10, 0x334155, 'primary', true],
      [-3, 4, -5, 2, 1, 9, 0x475569, 'primary', true],
      [0, 4, -4, 2, 1, 8, 0x64748b, 'primary', true],
      [3, 4, -4, 2, 1, 7, 0x94a3b8, 'primary', true],
      [5, 4, -3, 2, 1, 6, 0xcbd5e1, 'primary', false],
      // Twin brass-headed striking mallets clipped onto front rail
      [-5, 3, 5, 8, 1, 1, 0xd97706, 'fixed', false],
    ],
  },

  // =========================================================================
  // 5. 矿工炉火餐点 (2 MonsterCulinaryIngredientAndDishBase entries, drawCalls = 1)
  // =========================================================================
  {
    id: 'c4_ca_dish_coal_baked_mushroom_meat_pasty',
    name: '铜铆铁盒炭烤黑菌牛肉矿工角饼',
    nameEn: 'Copper-Riveted Tin Box Coal-Baked Myconid Beef Miner Pasty',
    lore: '深井矿工随身铁饭盒盛装的厚褶酥皮月牙角饼，内馅塞满黑椒荧光巨蕈丁与慢炖岩牛肉，捏合厚实饼边方便矿工黑手抓握食用。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['culture', 'commonwealth_copperanvil', 'dish_tableware', 'dish', 'miner_pasty'],
    voxelSizeMeters: 0.015,
    declaredVertices: 780,
    declaredDrawCalls: 1,
    sharedMaterialKeys: ['voxel_culinary_dwarven_feast_atlas'],
    culinaryConfig: {
      entryKind: 'dish',
      sourceMonsterIds: ['c2_mon_sporelight_walking_myconid_guard'],
      anatomicalPartId: 'thick_cut_glowmyconid_steak',
      prepRequirements: [
        {
          stepId: 'crimp_thick_lard_pastry_crust',
          method: 'parboil',
          labelZh: '猪油黑麦皮折边锁住菌肉汁',
          checkSkill: '巧手',
          checkDc: 10,
          mandatoryForEdibility: true,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'stone_oven',
        heatLevel: 'medium_braise',
        cookDurationSec: 16,
        requiredIngredients: [
          { ingredientId: 'ing_thick_cut_glowmyconid_steak', qty: 1 },
          { ingredientId: 'ing_highland_rye_flour', qty: 2 },
        ],
        optionalSeasonings: ['cracked_black_pepper', 'pickled_cave_radish'],
      },
      nutritionAndBuffs: {
        caloriesKcal: 940,
        satietyRestore: 68,
        hpRestore: 22,
        manaRestore: 10,
        durationMinutes: 50,
        statModifiers: { CON: 2, STR: 1 },
        resistancesGranted: ['poison'],
        wellFedBuffId: 'buff_deepforge_miner_pasty_stamina',
        wellFedBuffNameZh: '深井矿工持久耐力',
      },
      companionTastingHooks: {
        comp_dwarf_chef: {
          rating: 'love',
          lineZh: '外皮酥脆耐抓，咬开全是滚烫黑菌牛肉浓汁，下井干活带上一盒顶一整天！',
          moraleDelta: 9,
          affinityDelta: 5,
        },
      },
    },
    boxes: [
      // Grounded copper-riveted tin miner lunchbox base, walls & hinged open lid at gy = 0
      [-6, 0, -4, 12, 1, 8, 0x475569, 'fixed', true],
      [-6, 1, -4, 12, 2, 1, 0x64748b, 'fixed', true],
      [-6, 1, 3, 12, 2, 1, 0x64748b, 'fixed', true],
      [-6, 1, -3, 1, 2, 6, 0x64748b, 'fixed', true],
      [5, 1, -3, 1, 2, 6, 0x64748b, 'fixed', true],
      [-6, 2, -5, 12, 6, 1, 0xb45309, 'secondary', true],
      // Two golden-baked crimped miner pasties + savory dark-mushroom beef filling & radish garnish
      [-5, 1, -2, 5, 3, 4, 0xd97706, 'primary', true],
      [-5, 4, -1, 5, 1, 2, 0xf59e0b, 'primary', false],
      [0, 1, -2, 4, 3, 4, 0xd97706, 'primary', true],
      [0, 2, 2, 3, 2, 1, 0x7c2d12, 'secondary', false],
      [3, 1, -2, 2, 2, 2, 0xfef08a, 'secondary', false],
    ],
  },

  {
    id: 'c4_ca_dish_molten_cheese_stout_fondue_pot',
    name: '小铜炉黑啤熔岩奶酪蘸锅',
    nameEn: 'Brazier Copper Cauldron Stout and Molten Cave-Cheese Fondue',
    lore: '架于微型炭火铁座上的紫铜双耳小锅，将铜砧黑麦烈啤与陈年岩洞硬酪慢融成金黄拉丝浓浆，附双支长柄铁叉串烤黑麦面包块。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['culture', 'commonwealth_copperanvil', 'dish_tableware', 'dish', 'cheese_fondue'],
    voxelSizeMeters: 0.016,
    declaredVertices: 1240,
    declaredDrawCalls: 1,
    sharedMaterialKeys: ['voxel_culinary_dwarven_feast_atlas'],
    culinaryConfig: {
      entryKind: 'dish',
      sourceMonsterIds: [],
      anatomicalPartId: null,
      prepRequirements: [
        {
          stepId: 'emulsify_stout_aged_cheese',
          method: 'gentle_simmer',
          labelZh: '文火慢搅麦酒陈酪至丝滑起泡',
          checkSkill: '巧手',
          checkDc: 11,
          mandatoryForEdibility: false,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'dwarven_stockpot',
        heatLevel: 'gentle_simmer',
        cookDurationSec: 14,
        requiredIngredients: [
          { ingredientId: 'ing_aged_cave_goat_cheese', qty: 2 },
          { ingredientId: 'ing_highland_peated_barley_malt', qty: 1 },
        ],
        optionalSeasonings: ['nutmeg_grating', 'crusty_rye_bread_cubes'],
      },
      nutritionAndBuffs: {
        caloriesKcal: 1060,
        satietyRestore: 64,
        hpRestore: 20,
        manaRestore: 16,
        durationMinutes: 45,
        statModifiers: { CON: 2, WIS: 1 },
        resistancesGranted: ['cold'],
        wellFedBuffId: 'buff_deepforge_stout_fondue_warmth',
        wellFedBuffNameZh: '熔岩奶酪黑啤暖胃',
      },
      companionTastingHooks: {
        comp_dwarf_chef: {
          rating: 'love',
          lineZh: '黑麦酒香把浓厚奶酪化得恰到好处，裹满面包块趁热吃最驱寒气！',
          moraleDelta: 10,
          affinityDelta: 6,
        },
      },
    },
    boxes: [
      // Grounded wrought-iron coal stand & glowing charcoal burner tray at gy = 0
      [-4, 0, -4, 8, 2, 8, 0x1e293b, 'fixed', true],
      [-2, 2, -2, 4, 1, 4, 0xf97316, 'secondary', true],
      [-4, 2, -4, 2, 2, 2, 0x334155, 'fixed', true],
      [2, 2, -4, 2, 2, 2, 0x334155, 'fixed', true],
      [-4, 2, 2, 2, 2, 2, 0x334155, 'fixed', true],
      [2, 2, 2, 2, 2, 2, 0x334155, 'fixed', true],
      // Hammered copper fondue pot + twin side handles + bubbling molten golden cheese
      [-4, 4, -4, 8, 5, 8, 0xb45309, 'primary', true],
      [-6, 6, -1, 2, 1, 2, 0xd97706, 'primary', false],
      [4, 6, -1, 2, 1, 2, 0xd97706, 'primary', false],
      [-3, 9, -3, 6, 1, 6, 0xfacc15, 'secondary', true],
      // Dipping fork handle & toasted rye bread cube resting on pot rim
      [1, 10, -1, 5, 1, 1, 0x94a3b8, 'fixed', false],
      [-1, 10, -1, 2, 2, 2, 0x92400e, 'secondary', false],
    ],
  },

  // =========================================================================
  // 6. 构装魔像与铸匠雇员契约 (1 ArticulatedCreatureSculptBase + 1 HiredNpcStaffContractBase)
  // =========================================================================
  {
    id: 'c4_ca_mon_steam_slag_furnace_golem',
    name: '失控地热熔渣蒸汽铁魔像',
    nameEn: 'Runaway Geothermal Slag-Steam Furnace Golem',
    lore: '原本用于清运高炉白热铁渣的矮人重型蒸汽构装体，因调压芯阀过载而在深脉铸道暴走，腹腔炉栅喷涌炽红熔渣，右臂装配液压重锻夯锤。',
    category: 'creature',
    baseClass: 'ArticulatedCreatureSculptBase',
    tags: ['culture', 'commonwealth_copperanvil', 'creature', 'golem', 'steam_construct'],
    voxelSizeMeters: 0.06,
    declaredVertices: 3020,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_ember_glow'],
    creatureConfig: {
      rigCategory: 'colossus',
      sizeTier: 'large',
      combatStats: {
        level: 8,
        maxHp: 148,
        ac: 19,
        speed: 6.5,
        abilities: { STR: 20, DEX: 8, CON: 20, INT: 4, WIS: 10, CHA: 3 },
        actions: ['hydraulic_pile_hammer', 'scalding_slag_vent', 'steam_whistle_overdrive'],
        xpReward: 780,
      },
    },
    joints: {
      legL: { parent: 'torso', pivotGrid: [-3, 7, 0] },
      legR: { parent: 'torso', pivotGrid: [3, 7, 0] },
      torso: { parent: 'root', pivotGrid: [0, 7, 0] },
      head: { parent: 'torso', pivotGrid: [0, 16, 0] },
      armL: { parent: 'torso', pivotGrid: [-6, 14, 0] },
      armR: { parent: 'torso', pivotGrid: [6, 14, 0] },
    },
    boxes: [
      // Grounded cast-iron piston sabatons & leg columns at gy = 0
      [-5, 0, -3, 4, 2, 6, 0x1e293b, 'fixed', true, 'legL'],
      [-5, 2, -2, 4, 5, 4, 0x334155, 'primary', true, 'legL'],
      [1, 0, -3, 4, 2, 6, 0x1e293b, 'fixed', true, 'legR'],
      [1, 2, -2, 4, 5, 4, 0x334155, 'primary', true, 'legR'],
      // Riveted iron boiler torso + glowing molten slag furnace belly grate + twin dorsal brass steam stacks
      [-6, 7, -4, 12, 9, 8, 0x334155, 'primary', true, 'torso'],
      [-4, 9, 4, 8, 5, 1, 0xf97316, 'secondary', true, 'torso'],
      [-4, 16, -4, 2, 5, 2, 0xb45309, 'secondary', true, 'torso'],
      [2, 16, -4, 2, 5, 2, 0xb45309, 'secondary', false, 'torso'],
      // Riveted brass-dome pressure-gauge head + glowing amber furnace-slit visor
      [-3, 16, -2, 6, 4, 5, 0xb45309, 'secondary', true, 'head'],
      [-2, 18, 3, 4, 1, 1, 0xfef08a, 'fixed', true, 'head'],
      // Left slag-tongs claw arm
      [-9, 9, -2, 3, 7, 4, 0x475569, 'primary', true, 'armL'],
      [-9, 6, -2, 3, 3, 5, 0xb45309, 'secondary', true, 'armL'],
      // Right hydraulic pile-driver forge hammer arm
      [6, 9, -2, 3, 7, 4, 0x475569, 'primary', true, 'armR'],
      [5, 5, -3, 5, 4, 6, 0x1e293b, 'fixed', true, 'armR'],
      [5, 5, 3, 5, 4, 1, 0xf97316, 'secondary', false, 'armR'],
    ],
  },

  {
    id: 'c4_ca_staff_master_assay_forgesmith',
    name: '铜砧资深验金铸匠雇佣契约台',
    nameEn: 'Copperanvil Senior Assay Forgesmith Hiring Contract Desk',
    lore: '铜砧锻工行会核发驻铺匠师聘书的玄武岩铜饰契约讲台，立契后资深矮人验金铸匠托尔加将按班值守铁砧工位，街坊情谊深厚时还会主动免去押金。',
    category: 'prop',
    baseClass: 'HiredNpcStaffContractBase',
    tags: ['culture', 'commonwealth_copperanvil', 'prop', 'staff_contract', 'artisan'],
    voxelSizeMeters: 0.026,
    declaredVertices: 1348,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_riveted_brass'],
    staffConfig: {
      npcActorId: 'npc_copperanvil_forgesmith_thorgar',
      staffRole: 'artisan',
      baseDailyWageGp: 14,
      baseHiringDepositGp: 42,
      strictWageBounds: true,
      requiredFurnishingSlotType: 'workbench_anvil',
      shiftScheduleSpec: {
        shiftStartHour: 7,
        shiftEndHour: 19,
        mealBreakHour: 12,
        weeklyRestDayIndex: 6,
        skillProficiencyTier: 4,
      },
    },
    boxes: [
      // Grounded stepped basalt lectern plinth & fluted stone pillar at gy = 0
      [-6, 0, -5, 12, 2, 10, 0x334155, 'fixed', true],
      [-4, 2, -3, 8, 10, 6, 0x475569, 'primary', true],
      // Front hanging brass anvil-guild emblem shield on pillar
      [-3, 5, 3, 6, 5, 1, 0xb45309, 'secondary', true],
      [-1, 7, 4, 2, 2, 1, 0xfbbf24, 'fixed', false],
      // Brass-trimmed ironwood contract reading desk & wax-sealed employment charter scroll
      [-7, 12, -4, 14, 2, 9, 0x5c3a21, 'primary', true],
      [-5, 14, -2, 8, 1, 6, 0xfef3c7, 'secondary', true],
      [1, 15, 2, 1, 1, 1, 0xdc2626, 'fixed', false],
      // Brass assay stamp-hammer & inkwell on right corner of lectern
      [4, 14, -1, 2, 2, 2, 0xd97706, 'secondary', false],
    ],
  },
]);
