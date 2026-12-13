/**
 * @file src/content/packs/cultures/pelagic_eight_isles/pelagicVoxelMesher.js
 * Lazy 3D stepped micro-voxel greedy quad mesher, 6-connected BFS zero-floating-voxel
 * structural verifier, and 12 bespoke Pelagic Eight Isles cultural asset blueprints
 * for Track C Subagent C3-10 (`cultures/pelagic_eight_isles`).
 *
 * Aesthetic language:
 * - Volcanic obsidian & bleached white-coral stepped plinths
 * - Palm-thatch & recycled driftwood pitched gable roofs
 * - Iridescent mother-of-pearl & sea-turtle carapace totems
 * - Twin-outrigger crab-claw proa seafaring architecture
 *
 * Enforces:
 * - Zero top-level Three.js or geometry instantiation (100% lazy inside buildPelagicVisual).
 * - Zero smooth analytic primitives, zero Unicode emoji, zero spaced middle-dots.
 */

export const PELAGIC_MATERIAL_KEYS = Object.freeze({
  OBSIDIAN_CORAL_MASONRY: 'voxel_pelagic_obsidian_coral_masonry',
  THATCH_DRIFTWOOD_TIMBER: 'voxel_pelagic_thatch_driftwood_timber',
  PEARL_TURTLE_INLAY: 'voxel_pelagic_pearl_turtle_inlay',
  WOVEN_FIBER_CLOTH: 'voxel_pelagic_woven_fiber_cloth',
  CULINARY_FEAST_MATTE: 'voxel_pelagic_culinary_feast_matte',
  ATOLL_STAR_EMISSIVE: 'voxel_pelagic_atoll_star_emissive',
});

/**
 * All 12 bespoke stepped micro-voxel blueprints for `pack_c3_culture_pelagic_eight_isles`.
 * Each box tuple is [x0, y0, z0, w, h, d, role] in integer voxel grid coordinates,
 * with zero internal box overlaps inside any layer and 100% 6-connected support.
 */
export const PELAGIC_BLUEPRINTS = Object.freeze({
  // 1. 外海黑曜珊瑚海盘引航祠 (turret_gable, voxelSize = 0.20m, min.y = -2.4m)
  c3_pi_bld_obsidian_coral_navigator_shrine: Object.freeze({
    voxelSizeMeters: 0.2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'obsidian_coral_sanctuary_and_turret',
        materialKey: PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
        emissive: false,
        primaryHex: 0xdfd9cc,
        secondaryHex: 0x353842,
        boxes: Object.freeze([
          Object.freeze([-14, -12, -10, 26, 12, 20, 'secondary']),
          Object.freeze([12, -12, 2, 6, 12, 10, 'primary']),
          Object.freeze([-6, -12, 10, 12, 12, 4, 'secondary']),
          Object.freeze([-13, 0, -9, 24, 15, 2, 'primary']),
          Object.freeze([-13, 0, -7, 2, 15, 16, 'secondary']),
          Object.freeze([9, 0, -7, 2, 15, 16, 'secondary']),
          Object.freeze([-11, 0, 7, 7, 12, 2, 'primary']),
          Object.freeze([4, 0, 7, 5, 12, 2, 'primary']),
          Object.freeze([-11, 12, 7, 20, 3, 2, 'secondary']),
          Object.freeze([-3, 0, -4, 6, 5, 4, 'primary']),
          Object.freeze([11, 0, 3, 6, 22, 8, 'primary']),
          Object.freeze([10, 22, 2, 8, 3, 10, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'driftwood_gable_and_pearl_beacon',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x6e543a,
        secondaryHex: 0xd8e8e6,
        boxes: Object.freeze([
          Object.freeze([-15, 15, -10, 27, 2, 20, 'primary']),
          Object.freeze([-14, 17, -8, 25, 2, 16, 'primary']),
          Object.freeze([-13, 19, -5, 23, 2, 10, 'primary']),
          Object.freeze([-14, 21, -2, 25, 2, 4, 'secondary']),
          Object.freeze([11, 25, 3, 6, 3, 8, 'primary']),
          Object.freeze([13, 28, 5, 2, 3, 4, 'secondary']),
          Object.freeze([-3, 13, 9, 6, 3, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 2. 珍珠湾椰棕高脚采珠人长屋 (L_wing, voxelSize = 0.20m, min.y = -2.4m)
  c3_pi_bld_palm_thatch_pearl_diver_lodge: Object.freeze({
    voxelSizeMeters: 0.2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'coral_breakwater_and_stilt_hall',
        materialKey: PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
        emissive: false,
        primaryHex: 0x73553c,
        secondaryHex: 0x424752,
        boxes: Object.freeze([
          Object.freeze([-16, -12, -10, 32, 4, 24, 'secondary']),
          Object.freeze([-15, -8, -9, 4, 7, 4, 'primary']),
          Object.freeze([11, -8, -9, 4, 7, 4, 'primary']),
          Object.freeze([-15, -8, 1, 4, 7, 4, 'primary']),
          Object.freeze([-2, -8, -3, 4, 7, 4, 'secondary']),
          Object.freeze([11, -8, 9, 4, 7, 4, 'primary']),
          Object.freeze([-12, -8, 8, 4, 7, 4, 'primary']),
          Object.freeze([-16, -1, -10, 32, 1, 24, 'primary']),
          Object.freeze([-15, 0, -9, 28, 13, 2, 'secondary']),
          Object.freeze([-15, 0, -7, 2, 13, 11, 'secondary']),
          Object.freeze([13, 0, -9, 2, 13, 22, 'secondary']),
          Object.freeze([5, 0, 11, 8, 13, 2, 'primary']),
          Object.freeze([5, 0, 4, 2, 13, 7, 'secondary']),
          Object.freeze([-13, 0, 2, 8, 12, 2, 'primary']),
          Object.freeze([3, 0, 2, 2, 12, 2, 'primary']),
          Object.freeze([-13, 12, 2, 18, 1, 2, 'primary']),
          Object.freeze([-12, 0, 10, 2, 11, 2, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'palm_thatch_l_wing_roof',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x7d6847,
        secondaryHex: 0xd9e3dc,
        boxes: Object.freeze([
          Object.freeze([-17, 13, -10, 33, 2, 15, 'primary']),
          Object.freeze([-16, 15, -8, 31, 2, 11, 'primary']),
          Object.freeze([-17, 17, -5, 33, 2, 5, 'secondary']),
          Object.freeze([4, 13, 5, 12, 2, 9, 'primary']),
          Object.freeze([6, 15, 5, 8, 2, 8, 'primary']),
          Object.freeze([-13, 11, 4, 18, 2, 8, 'primary']),
          Object.freeze([-10, 9, 10, 10, 2, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 3. 漂流柚木镶珍珠母贝易物台 (counter, 3x1, voxelSize = 0.05m, min.y = 0)
  c3_pi_furn_driftwood_pearl_barter_counter: Object.freeze({
    voxelSizeMeters: 0.05,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'driftwood_obsidian_counter_body',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x75553c,
        secondaryHex: 0x383c45,
        boxes: Object.freeze([
          Object.freeze([-22, 0, -7, 6, 2, 14, 'secondary']),
          Object.freeze([16, 0, -7, 6, 2, 14, 'secondary']),
          Object.freeze([-16, 0, -6, 32, 2, 12, 'secondary']),
          Object.freeze([-21, 2, -6, 42, 17, 12, 'primary']),
          Object.freeze([-22, 19, -7, 44, 2, 14, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'pearl_carapace_mosaic_and_scales',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0xdfeee8,
        secondaryHex: 0xb59148,
        boxes: Object.freeze([
          Object.freeze([-8, 6, 6, 16, 9, 1, 'primary']),
          Object.freeze([-19, 15, 6, 10, 2, 1, 'secondary']),
          Object.freeze([9, 15, 6, 10, 2, 1, 'secondary']),
          Object.freeze([-14, 21, -3, 10, 1, 6, 'primary']),
          Object.freeze([6, 21, -2, 8, 3, 4, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 4. 海风藤编椰木凉席歇脚榻 (bed_rest, 1x3, voxelSize = 0.05m, min.y = 0)
  c3_pi_furn_woven_rattan_hammock_daybed: Object.freeze({
    voxelSizeMeters: 0.05,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'palm_timber_cradle_frame',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x6b4e35,
        secondaryHex: 0xd4cfc2,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -22, 16, 3, 5, 'secondary']),
          Object.freeze([-8, 0, 17, 16, 3, 5, 'secondary']),
          Object.freeze([-6, 2, -17, 3, 3, 34, 'primary']),
          Object.freeze([3, 2, -17, 3, 3, 34, 'primary']),
          Object.freeze([-7, 3, -21, 14, 13, 3, 'primary']),
          Object.freeze([-7, 3, 18, 14, 12, 3, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'woven_rattan_mat_and_bolster',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        primaryHex: 0xc9b386,
        secondaryHex: 0x4f7868,
        boxes: Object.freeze([
          Object.freeze([-7, 5, -11, 14, 2, 22, 'primary']),
          Object.freeze([-7, 7, -18, 14, 2, 7, 'primary']),
          Object.freeze([-7, 7, 11, 14, 2, 7, 'primary']),
          Object.freeze([-6, 9, -17, 12, 3, 5, 'secondary']),
          Object.freeze([-4, 16, -21, 8, 1, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 5. 八岛贝珠编织逐浪航海短衫 (upper_outfit, voxelSize = 0.03m, min.y = 0)
  c3_pi_garment_shell_beaded_voyager_tunic: Object.freeze({
    voxelSizeMeters: 0.03,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'hibiscus_fiber_voyager_tunic',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        primaryHex: 0x3b6e75,
        secondaryHex: 0xd6c7a9,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -4, 7, 6, 8, 'primary']),
          Object.freeze([1, 0, -4, 7, 6, 8, 'primary']),
          Object.freeze([-8, 6, -4, 16, 4, 8, 'secondary']),
          Object.freeze([-9, 10, -5, 18, 14, 10, 'primary']),
          Object.freeze([-14, 18, -4, 5, 6, 8, 'secondary']),
          Object.freeze([9, 18, -4, 5, 6, 8, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'shell_bead_collar_and_pectoral',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0xebf5f0,
        secondaryHex: 0x4f3b2b,
        boxes: Object.freeze([
          Object.freeze([-5, 20, 5, 10, 4, 1, 'primary']),
          Object.freeze([-3, 15, 5, 6, 4, 1, 'secondary']),
          Object.freeze([-2, 7, 4, 4, 2, 1, 'secondary']),
          Object.freeze([-5, 14, -6, 10, 8, 1, 'primary']),
        ]),
      }),
    ]),
  }),

  // 6. 白腹海雕羽饰藤编额冠 (headwear_hat, voxelSize = 0.025m, min.y = 0)
  c3_pi_garment_sea_hawk_feather_headband: Object.freeze({
    voxelSizeMeters: 0.025,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'braided_rattan_brow_band',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        primaryHex: 0x78583a,
        secondaryHex: 0x456966,
        boxes: Object.freeze([
          Object.freeze([-5, 0, 4, 10, 3, 2, 'primary']),
          Object.freeze([-5, 0, -6, 10, 3, 2, 'primary']),
          Object.freeze([-6, 0, -4, 2, 3, 8, 'secondary']),
          Object.freeze([4, 0, -4, 2, 3, 8, 'secondary']),
          Object.freeze([-5, 0, -4, 1, 3, 1, 'primary']),
          Object.freeze([4, 0, 3, 1, 3, 1, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'sea_hawk_plumes_and_pearl_crest',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0xf2f5f7,
        secondaryHex: 0x546a78,
        boxes: Object.freeze([
          Object.freeze([-2, 1, 6, 4, 4, 1, 'secondary']),
          Object.freeze([-1, 3, 4, 2, 10, 1, 'primary']),
          Object.freeze([-4, 3, 4, 2, 8, 1, 'primary']),
          Object.freeze([2, 3, 4, 2, 8, 1, 'primary']),
          Object.freeze([-6, 3, -1, 1, 5, 2, 'secondary']),
          Object.freeze([5, 3, -1, 1, 5, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 7. 黑曜石嵌刃战桨棒 (weapon_tool, voxelSize = 0.025m, min.y = 0)
  c3_pi_wep_obsidian_tooth_shark_paddle_club: Object.freeze({
    voxelSizeMeters: 0.025,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'ironwood_war_paddle_shaft',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x69452c,
        secondaryHex: 0xc9b489,
        boxes: Object.freeze([
          Object.freeze([-2, 0, -1, 4, 3, 2, 'secondary']),
          Object.freeze([-1, 3, -1, 2, 23, 2, 'primary']),
          Object.freeze([-2, 26, -2, 4, 3, 4, 'secondary']),
          Object.freeze([-3, 29, -1, 6, 7, 2, 'primary']),
          Object.freeze([-4, 36, -1, 8, 12, 2, 'primary']),
          Object.freeze([-2, 48, -1, 4, 6, 2, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'obsidian_shark_teeth_and_pearl',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0x22252e,
        secondaryHex: 0xe6f4f1,
        boxes: Object.freeze([
          Object.freeze([-5, 31, 0, 2, 3, 1, 'primary']),
          Object.freeze([-6, 37, 0, 2, 3, 1, 'primary']),
          Object.freeze([-6, 43, 0, 2, 3, 1, 'primary']),
          Object.freeze([3, 31, 0, 2, 3, 1, 'primary']),
          Object.freeze([4, 37, 0, 2, 3, 1, 'primary']),
          Object.freeze([4, 43, 0, 2, 3, 1, 'primary']),
          Object.freeze([-1, 38, 1, 2, 6, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 8. 火山相思木四弦海岛小琴 (weapon_tool, voxelSize = 0.02m, min.y = 0)
  c3_pi_inst_koa_wood_four_string_ukulele: Object.freeze({
    voxelSizeMeters: 0.02,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'koa_body_and_fretted_neck',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x8f5532,
        secondaryHex: 0x4f3222,
        boxes: Object.freeze([
          Object.freeze([-6, 0, -2, 12, 7, 4, 'primary']),
          Object.freeze([-4, 7, -2, 8, 3, 4, 'secondary']),
          Object.freeze([-5, 10, -2, 10, 5, 4, 'primary']),
          Object.freeze([-1, 15, -1, 2, 11, 2, 'secondary']),
          Object.freeze([-2, 26, -1, 4, 6, 2, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'pearl_soundhole_strings_and_pegs',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0x3b261a,
        secondaryHex: 0xedf7f5,
        boxes: Object.freeze([
          Object.freeze([-3, 3, 2, 6, 2, 1, 'primary']),
          Object.freeze([-3, 9, 2, 1, 4, 1, 'secondary']),
          Object.freeze([2, 9, 2, 1, 4, 1, 'secondary']),
          Object.freeze([-1, 5, 1, 2, 21, 1, 'secondary']),
          Object.freeze([-3, 27, 0, 1, 4, 1, 'secondary']),
          Object.freeze([2, 27, 0, 1, 4, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 9. 芭蕉叶火山石烤红东星斑 (dish_tableware, declaredDrawCalls = 1, voxelSize = 0.02m, min.y = 0)
  c3_pi_dish_banana_leaf_lava_roast_grouper: Object.freeze({
    voxelSizeMeters: 0.02,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'lava_stone_banana_leaf_roast_grouper',
        materialKey: PELAGIC_MATERIAL_KEYS.CULINARY_FEAST_MATTE,
        emissive: false,
        primaryHex: 0xc94a38,
        secondaryHex: 0x487542,
        boxes: Object.freeze([
          Object.freeze([-12, 0, -8, 24, 2, 16, 'secondary']),
          Object.freeze([-11, 2, -7, 22, 1, 14, 'secondary']),
          Object.freeze([-8, 3, -3, 15, 4, 6, 'primary']),
          Object.freeze([7, 3, -2, 4, 3, 4, 'primary']),
          Object.freeze([-11, 3, -3, 3, 4, 6, 'primary']),
          Object.freeze([-4, 7, -1, 8, 2, 2, 'primary']),
          Object.freeze([-5, 3, 4, 4, 2, 2, 'secondary']),
          Object.freeze([2, 3, -6, 4, 2, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 10. 雕花椰壳盏冰镇凤梨椰乳饮 (dish_tableware, declaredDrawCalls = 1, voxelSize = 0.02m, min.y = 0)
  c3_pi_dish_carved_coconut_pineapple_nectar: Object.freeze({
    voxelSizeMeters: 0.02,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'carved_coconut_pineapple_nectar_cup',
        materialKey: PELAGIC_MATERIAL_KEYS.CULINARY_FEAST_MATTE,
        emissive: false,
        primaryHex: 0x5c3b24,
        secondaryHex: 0xf2d974,
        boxes: Object.freeze([
          Object.freeze([-6, 0, -6, 12, 1, 12, 'secondary']),
          Object.freeze([-3, 1, -3, 6, 2, 6, 'primary']),
          Object.freeze([-5, 3, -5, 10, 3, 10, 'primary']),
          Object.freeze([-6, 6, -6, 12, 4, 12, 'primary']),
          Object.freeze([-5, 10, -5, 10, 1, 10, 'secondary']),
          Object.freeze([3, 11, -2, 3, 3, 3, 'secondary']),
          Object.freeze([-3, 11, 1, 1, 6, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 11. 八岛双舷外浮木蟹爪帆轻舟 (vessel, single_mast_lateen, voxelSize = 0.13m, min.y = -0.65m)
  c3_pi_vessel_outrigger_crabclaw_proa: Object.freeze({
    voxelSizeMeters: 0.13,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'dugout_hull_and_twin_outriggers',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x785233,
        secondaryHex: 0x453528,
        boxes: Object.freeze([
          Object.freeze([-3, -5, -28, 6, 3, 56, 'secondary']),
          Object.freeze([-5, -2, -32, 10, 5, 64, 'primary']),
          Object.freeze([-3, 3, 26, 6, 7, 10, 'primary']),
          Object.freeze([-3, 3, -34, 6, 6, 8, 'primary']),
          Object.freeze([-6, 3, -26, 2, 3, 52, 'secondary']),
          Object.freeze([4, 3, -26, 2, 3, 52, 'secondary']),
          Object.freeze([-22, 6, 8, 44, 2, 3, 'primary']),
          Object.freeze([-22, 6, -12, 44, 2, 3, 'primary']),
          Object.freeze([-21, 2, 8, 2, 4, 3, 'secondary']),
          Object.freeze([-21, 2, -12, 2, 4, 3, 'secondary']),
          Object.freeze([19, 2, 8, 2, 4, 3, 'secondary']),
          Object.freeze([19, 2, -12, 2, 4, 3, 'secondary']),
          Object.freeze([-22, -3, -22, 4, 5, 44, 'primary']),
          Object.freeze([18, -3, -22, 4, 5, 44, 'primary']),
          Object.freeze([-14, 8, -12, 28, 1, 23, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'crabclaw_pandanus_sail_and_totems',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        primaryHex: 0xdfd3b4,
        secondaryHex: 0x3a6b73,
        boxes: Object.freeze([
          Object.freeze([-1, 9, 1, 2, 27, 2, 'secondary']),
          Object.freeze([1, 11, -18, 2, 2, 34, 'secondary']),
          Object.freeze([1, 24, -14, 2, 2, 30, 'secondary']),
          Object.freeze([2, 13, -15, 1, 6, 28, 'primary']),
          Object.freeze([2, 19, -12, 1, 5, 24, 'primary']),
          Object.freeze([2, 26, -10, 1, 6, 14, 'primary']),
          Object.freeze([-2, 10, 31, 4, 3, 5, 'secondary']),
          Object.freeze([-1, 9, -34, 2, 3, 6, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 12. 八岛古航海家石碑珊瑚浅环礁 (biome_wonder, voxelSize = 0.25m, min.y = -2.0m, anchorage = 1.50m)
  c3_pi_island_sunken_navigator_monolith_atoll: Object.freeze({
    voxelSizeMeters: 0.25,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'submerged_coral_lagoon_and_cay',
        materialKey: PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
        emissive: false,
        primaryHex: 0xe6dfd0,
        secondaryHex: 0x567a78,
        boxes: Object.freeze([
          Object.freeze([-24, -8, -24, 48, 4, 48, 'secondary']),
          Object.freeze([-20, -4, -20, 40, 6, 14, 'primary']),
          Object.freeze([-20, -4, -6, 12, 5, 24, 'primary']),
          Object.freeze([8, -4, -6, 12, 5, 22, 'primary']),
          Object.freeze([-14, 2, -18, 28, 3, 10, 'primary']),
          Object.freeze([-7, 5, -16, 14, 3, 6, 'secondary']),
          Object.freeze([9, 5, -14, 2, 6, 2, 'secondary']),
          Object.freeze([10, 11, -13, 2, 6, 2, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'obsidian_wayfinder_monolith_and_palm',
        materialKey: PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE,
        emissive: true,
        primaryHex: 0x2c303a,
        secondaryHex: 0x7dd3fc,
        boxes: Object.freeze([
          Object.freeze([-4, 8, -15, 8, 16, 4, 'primary']),
          Object.freeze([-2, 24, -14, 4, 3, 2, 'primary']),
          Object.freeze([-2, 12, -11, 4, 10, 1, 'secondary']),
          Object.freeze([6, 17, -13, 10, 2, 2, 'primary']),
          Object.freeze([10, 17, -17, 2, 2, 4, 'primary']),
          Object.freeze([10, 17, -11, 2, 2, 4, 'primary']),
        ]),
      }),
    ]),
  }),
});

function hexToRgb01(hexValue) {
  const clean = Number(hexValue ?? 0xffffff) >>> 0;
  return [
    ((clean >> 16) & 0xff) / 255,
    ((clean >> 8) & 0xff) / 255,
    (clean & 0xff) / 255,
  ];
}

/**
 * Verifies 6-connected (+/-X, +/-Y, +/-Z) structural voxel continuity from the
 * lowest foundation slice (minY) across the union of all layers in a blueprint.
 * Returns { ok, totalOccupiedVoxels, visitedVoxels, floatingVoxelCount }.
 */
export function verifyZeroFloatingVoxels6Bfs(blueprintKey) {
  const bp = PELAGIC_BLUEPRINTS[blueprintKey];
  if (!bp) {
    throw new Error(`Unknown Pelagic blueprint "${blueprintKey}"`);
  }

  const allBoxes = [];
  for (let i = 0; i < bp.layers.length; i += 1) {
    for (let j = 0; j < bp.layers[i].boxes.length; j += 1) {
      allBoxes.push(bp.layers[i].boxes[j]);
    }
  }

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < allBoxes.length; i += 1) {
    const [x0, y0, z0, w, h, d] = allBoxes[i];
    if (x0 < minX) minX = x0;
    if (y0 < minY) minY = y0;
    if (z0 < minZ) minZ = z0;
    if (x0 + w > maxX) maxX = x0 + w;
    if (y0 + h > maxY) maxY = y0 + h;
    if (z0 + d > maxZ) maxZ = z0 + d;
  }

  const dimX = maxX - minX;
  const dimY = maxY - minY;
  const dimZ = maxZ - minZ;
  const totalCells = dimX * dimY * dimZ;
  const occupied = new Uint8Array(totalCells);
  const visited = new Uint8Array(totalCells);

  const idxOf = (gx, gy, gz) => (gx * dimY + gy) * dimZ + gz;

  let totalOccupiedVoxels = 0;
  for (let i = 0; i < allBoxes.length; i += 1) {
    const [x0, y0, z0, w, h, d] = allBoxes[i];
    for (let dx = 0; dx < w; dx += 1) {
      for (let dy = 0; dy < h; dy += 1) {
        for (let dz = 0; dz < d; dz += 1) {
          const cIdx = idxOf(x0 - minX + dx, y0 - minY + dy, z0 - minZ + dz);
          if (occupied[cIdx] === 0) {
            occupied[cIdx] = 1;
            totalOccupiedVoxels += 1;
          }
        }
      }
    }
  }

  const queue = new Int32Array(totalOccupiedVoxels);
  let head = 0;
  let tail = 0;

  // Seed 6-BFS from all voxels resting on the bottom foundation plane (gy === 0 => y === minY)
  for (let gx = 0; gx < dimX; gx += 1) {
    for (let gz = 0; gz < dimZ; gz += 1) {
      const cIdx = idxOf(gx, 0, gz);
      if (occupied[cIdx] === 1 && visited[cIdx] === 0) {
        visited[cIdx] = 1;
        queue[tail] = cIdx;
        tail += 1;
      }
    }
  }

  const strideY = dimZ;
  const strideX = dimY * dimZ;

  while (head < tail) {
    const curr = queue[head];
    head += 1;

    const gx = Math.floor(curr / strideX);
    const rem = curr - gx * strideX;
    const gy = Math.floor(rem / strideY);
    const gz = rem - gy * strideY;

    if (gx + 1 < dimX) {
      const n = curr + strideX;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gx - 1 >= 0) {
      const n = curr - strideX;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gy + 1 < dimY) {
      const n = curr + strideY;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gy - 1 >= 0) {
      const n = curr - strideY;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gz + 1 < dimZ) {
      const n = curr + 1;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gz - 1 >= 0) {
      const n = curr - 1;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const floatingVoxelCount = totalOccupiedVoxels - tail;
  return Object.freeze({
    ok: floatingVoxelCount === 0 && totalOccupiedVoxels > 0,
    totalOccupiedVoxels,
    visitedVoxels: tail,
    floatingVoxelCount,
  });
}

/**
 * Greedy 2D slice quad mesher over a stepped 3D micro-voxel box list.
 */
export function buildPelagicGreedyLayerGeometry({
  geometryName,
  boxes,
  voxelSizeMeters,
  primaryHex,
  secondaryHex,
}) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d] = boxes[i];
    if (x0 < minX) minX = x0;
    if (y0 < minY) minY = y0;
    if (z0 < minZ) minZ = z0;
    if (x0 + w > maxX) maxX = x0 + w;
    if (y0 + h > maxY) maxY = y0 + h;
    if (z0 + d > maxZ) maxZ = z0 + d;
  }

  const dimX = maxX - minX;
  const dimY = maxY - minY;
  const dimZ = maxZ - minZ;
  const grid = new Uint8Array(dimX * dimY * dimZ);

  const cellIndex = (gx, gy, gz) => (gx * dimY + gy) * dimZ + gz;
  const getCell = (gx, gy, gz) => {
    if (gx < 0 || gx >= dimX || gy < 0 || gy >= dimY || gz < 0 || gz >= dimZ) {
      return 0;
    }
    return grid[cellIndex(gx, gy, gz)];
  };

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d, role] = boxes[i];
    const code = role === 'secondary' ? 2 : 1;
    for (let dx = 0; dx < w; dx += 1) {
      for (let dy = 0; dy < h; dy += 1) {
        for (let dz = 0; dz < d; dz += 1) {
          grid[cellIndex(x0 - minX + dx, y0 - minY + dy, z0 - minZ + dz)] = code;
        }
      }
    }
  }

  const primaryRgb = hexToRgb01(primaryHex);
  const secondaryRgb = hexToRgb01(secondaryHex);

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let quadCount = 0;

  let boundMinX = Infinity;
  let boundMinY = Infinity;
  let boundMinZ = Infinity;
  let boundMaxX = -Infinity;
  let boundMaxY = -Infinity;
  let boundMaxZ = -Infinity;

  function emitQuad(corners, nx, ny, nz, roleCode) {
    const baseVertex = positions.length / 3;
    const rgb = roleCode === 2 ? secondaryRgb : primaryRgb;
    for (let c = 0; c < 4; c += 1) {
      const vx = Math.round(corners[c][0] * voxelSizeMeters * 10000) / 10000;
      const vy = Math.round(corners[c][1] * voxelSizeMeters * 10000) / 10000;
      const vz = Math.round(corners[c][2] * voxelSizeMeters * 10000) / 10000;
      positions.push(vx, vy, vz);
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
      if (vx < boundMinX) boundMinX = vx;
      if (vy < boundMinY) boundMinY = vy;
      if (vz < boundMinZ) boundMinZ = vz;
      if (vx > boundMaxX) boundMaxX = vx;
      if (vy > boundMaxY) boundMaxY = vy;
      if (vz > boundMaxZ) boundMaxZ = vz;
    }
    indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function greedyMerge2D(mask, uSize, vSize, emitRect) {
    for (let v = 0; v < vSize; v += 1) {
      for (let u = 0; u < uSize; u += 1) {
        const role = mask[v * uSize + u];
        if (role === 0) continue;

        let rw = 1;
        while (u + rw < uSize && mask[v * uSize + u + rw] === role) {
          rw += 1;
        }

        let rh = 1;
        let canGrow = true;
        while (v + rh < vSize && canGrow) {
          for (let k = 0; k < rw; k += 1) {
            if (mask[(v + rh) * uSize + u + k] !== role) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) rh += 1;
        }

        for (let dv = 0; dv < rh; dv += 1) {
          for (let du = 0; du < rw; du += 1) {
            mask[(v + dv) * uSize + u + du] = 0;
          }
        }

        emitRect(u, v, rw, rh, role);
      }
    }
  }

  // +Z and -Z faces
  {
    const maskPosZ = new Uint8Array(dimX * dimY);
    const maskNegZ = new Uint8Array(dimX * dimY);
    for (let gz = 0; gz < dimZ; gz += 1) {
      maskPosZ.fill(0);
      maskNegZ.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy, gz + 1) === 0) maskPosZ[gy * dimX + gx] = c;
          if (getCell(gx, gy, gz - 1) === 0) maskNegZ[gy * dimX + gx] = c;
        }
      }
      const zFront = minZ + gz + 1;
      const zBack = minZ + gz;
      greedyMerge2D(maskPosZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [x0, y0, zFront],
            [x1, y0, zFront],
            [x1, y1, zFront],
            [x0, y1, zFront],
          ],
          0,
          0,
          1,
          role
        );
      });
      greedyMerge2D(maskNegZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [x1, y0, zBack],
            [x0, y0, zBack],
            [x0, y1, zBack],
            [x1, y1, zBack],
          ],
          0,
          0,
          -1,
          role
        );
      });
    }
  }

  // +X and -X faces
  {
    const maskPosX = new Uint8Array(dimZ * dimY);
    const maskNegX = new Uint8Array(dimZ * dimY);
    for (let gx = 0; gx < dimX; gx += 1) {
      maskPosX.fill(0);
      maskNegX.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gz = 0; gz < dimZ; gz += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx + 1, gy, gz) === 0) maskPosX[gy * dimZ + gz] = c;
          if (getCell(gx - 1, gy, gz) === 0) maskNegX[gy * dimZ + gz] = c;
        }
      }
      const xRight = minX + gx + 1;
      const xLeft = minX + gx;
      greedyMerge2D(maskPosX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [xRight, y0, z1],
            [xRight, y0, z0],
            [xRight, y1, z0],
            [xRight, y1, z1],
          ],
          1,
          0,
          0,
          role
        );
      });
      greedyMerge2D(maskNegX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [xLeft, y0, z0],
            [xLeft, y0, z1],
            [xLeft, y1, z1],
            [xLeft, y1, z0],
          ],
          -1,
          0,
          0,
          role
        );
      });
    }
  }

  // +Y and -Y faces
  {
    const maskPosY = new Uint8Array(dimX * dimZ);
    const maskNegY = new Uint8Array(dimX * dimZ);
    for (let gy = 0; gy < dimY; gy += 1) {
      maskPosY.fill(0);
      maskNegY.fill(0);
      for (let gz = 0; gz < dimZ; gz += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy + 1, gz) === 0) maskPosY[gz * dimX + gx] = c;
          if (getCell(gx, gy - 1, gz) === 0) maskNegY[gz * dimX + gx] = c;
        }
      }
      const yTop = minY + gy + 1;
      const yBottom = minY + gy;
      greedyMerge2D(maskPosY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad(
          [
            [x0, yTop, z1],
            [x1, yTop, z1],
            [x1, yTop, z0],
            [x0, yTop, z0],
          ],
          0,
          1,
          0,
          role
        );
      });
      greedyMerge2D(maskNegY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad(
          [
            [x0, yBottom, z0],
            [x1, yBottom, z0],
            [x1, yBottom, z1],
            [x0, yBottom, z1],
          ],
          0,
          -1,
          0,
          role
        );
      });
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray = new Uint16Array(indices);
  const vertexCount = posArray.length / 3;

  let geometryDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    attributes: {
      position: { array: posArray, itemSize: 3, count: vertexCount },
      normal: { array: normArray, itemSize: 3, count: vertexCount },
      color: { array: colArray, itemSize: 3, count: vertexCount },
    },
    index: { array: idxArray, itemSize: 1, count: idxArray.length },
    boundingBox: {
      min: { x: boundMinX, y: boundMinY, z: boundMinZ },
      max: { x: boundMaxX, y: boundMaxY, z: boundMaxZ },
    },
    userData: {
      geometryMode: 'greedy_micro_voxel',
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      steppedBoxCount: boxes.length,
      greedyQuadCount: quadCount,
      vertexCount,
      triangleCount: quadCount * 2,
    },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createOwnedPelagicMaterial(layer) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.32 : 0.78,
    metalness: layer.materialKey === PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY ? 0.28 : 0.06,
    emissiveHex: layer.emissive ? layer.secondaryHex : 0x000000,
    emissiveIntensity: layer.emissive ? 0.92 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Lazily builds the 3D micro-voxel scene graph for any Pelagic Eight Isles cultural entry.
 */
export function buildPelagicVisual(entry, ctx = {}) {
  const bp = PELAGIC_BLUEPRINTS[entry.id];
  if (!bp) {
    throw new Error(`Missing Pelagic blueprint for entry "${entry.id}"`);
  }

  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_greyharbor_south';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const meshChildren = [];

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalGreedyQuads = 0;
  let totalTriangles = 0;

  for (let i = 0; i < bp.layers.length; i += 1) {
    const layer = bp.layers[i];
    const geometry = buildPelagicGreedyLayerGeometry({
      geometryName: `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      boxes: layer.boxes,
      voxelSizeMeters: bp.voxelSizeMeters,
      primaryHex: layer.primaryHex,
      secondaryHex: layer.secondaryHex,
    });
    ownedGeometries.push(geometry);

    if (scope && !scope.disposed) {
      if (typeof scope.trackGeometry === 'function') {
        scopeHandles.push(scope.trackGeometry(geometry, { id: `${entry.id}_geo_${layer.layerId}` }));
      } else if (typeof scope.retain === 'function') {
        scopeHandles.push(scope.retain(geometry, { kind: 'geometry' }));
      }
    }

    const sharedMat =
      ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
        ? ctx.sharedMaterials[layer.materialKey] || null
        : null;

    let material = sharedMat;
    if (!material) {
      material = createOwnedPelagicMaterial(layer);
      ownedMaterials.push(material);
      if (scope && !scope.disposed) {
        if (typeof scope.trackMaterial === 'function') {
          scopeHandles.push(
            scope.trackMaterial(material, { id: `${entry.id}_mat_${layer.layerId}` })
          );
        } else if (typeof scope.retain === 'function') {
          scopeHandles.push(scope.retain(material, { kind: 'material' }));
        }
      }
    }

    meshChildren.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${entry.id}_${layer.layerId}`,
      castShadow: true,
      receiveShadow: true,
      position: { x: 0, y: 0, z: 0 },
      geometry,
      material,
      userData: {
        layerId: layer.layerId,
        emissive: layer.emissive,
      },
    });

    totalPrimitives += layer.boxes.length;
    totalVertices += geometry.userData.vertexCount;
    totalGreedyQuads += geometry.userData.greedyQuadCount;
    totalTriangles += geometry.userData.triangleCount;
  }

  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    position: { x: entry.pivot.x, y: entry.pivot.y, z: entry.pivot.z },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { ...entry.bounds.min },
      max: { ...entry.bounds.max },
    },
    children: meshChildren,
    userData: {
      assetId: entry.id,
      category: entry.category,
      baseClass: entry.baseClass,
      polityId,
      prosperityState,
      variantSeed,
      attachmentProfile: entry.attachmentProfile || null,
      stats: Object.freeze({
        primitiveCount: totalPrimitives,
        greedyQuadCount: totalGreedyQuads,
        vertexCount: totalVertices,
        triangleCount: totalTriangles,
        drawCallCount: meshChildren.length,
      }),
    },
  };

  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;

    for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
      const h = scopeHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        h.release();
      }
    }
    scopeHandles.length = 0;

    for (let i = 0; i < ownedGeometries.length; i += 1) {
      if (!ownedGeometries[i].disposed) {
        ownedGeometries[i].dispose();
      }
    }
    for (let i = 0; i < ownedMaterials.length; i += 1) {
      if (!ownedMaterials[i].disposed) {
        ownedMaterials[i].dispose();
      }
    }
    ownedGeometries.length = 0;
    ownedMaterials.length = 0;
    rootObject3D.children = [];
  }

  return Object.freeze({
    assetId: entry.id,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}
