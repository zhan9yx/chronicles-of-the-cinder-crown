/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/regattaVoxelMesher.js
 * Lazy 3D stepped micro-voxel greedy quad mesher, 6-connected BFS zero-floating-voxel
 * structural verifier, and 12 bespoke Pelagic Coral Sanctuary & Wind-Regatta blueprints
 * for Track C Subagent C4-10 (`cultures/pelagic_coral_sanctuary_regatta`).
 *
 * Enforces:
 * - Zero top-level Three.js or geometry instantiation (100% lazy inside buildRegattaVisual).
 * - 100% stepped axis-aligned micro-voxel boxes meshed into greedy coplanar voxel quads.
 * - Zero smooth analytic primitives, zero Unicode emoji, zero spaced middle-dots.
 */

export const REGATTA_MATERIAL_KEYS = Object.freeze({
  BASALT_CORAL_MASONRY: 'voxel_regatta_basalt_coral_masonry',
  DRIFTWOOD_KOA_TIMBER: 'voxel_regatta_driftwood_koa_timber',
  CLAM_PEARL_INLAY: 'voxel_regatta_clam_pearl_inlay',
  PANDANUS_FIBER_WEAVE: 'voxel_regatta_pandanus_fiber_weave',
  ISLAND_FEAST_PLATTER: 'voxel_regatta_island_feast_platter',
  PEARL_LAGOON_EMISSIVE: 'voxel_regatta_pearl_lagoon_emissive',
});

/**
 * All 12 bespoke stepped micro-voxel blueprints for `pack_c4_culture_pelagic_coral_sanctuary_regatta`.
 * Each box tuple is [x0, y0, z0, w, h, d, role] in integer voxel grid units,
 * with zero internal box overlaps inside any layer and 100% 6-connected support from minY.
 */
export const REGATTA_BLUEPRINTS = Object.freeze({
  // 1. 八岛漂流巨木图腾竞舟大船棚 (T_junction, voxelSize = 0.20m, min.y = -2.4m)
  c4_pi_bld_canoehouse_outrigger_boathall: Object.freeze({
    voxelSizeMeters: 0.2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'tidal_slipway_plinth_and_pillars',
        materialKey: REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
        emissive: false,
        primaryHex: 0xdfd8c8,
        secondaryHex: 0x363a45,
        boxes: Object.freeze([
          // Transverse front hall plinth (gy = -12..0)
          Object.freeze([-16, -12, -3, 32, 12, 13, 'secondary']),
          // Intersecting rear T-stem nave plinth (gy = -12..0)
          Object.freeze([-9, -12, -16, 18, 12, 13, 'secondary']),
          // Stepped front canoe launch ramp apron (gy = -12..-2)
          Object.freeze([-7, -12, 10, 14, 10, 4, 'primary']),
          // Transverse hall west & east coral-basalt walls (gy = 0..14)
          Object.freeze([-15, 0, -2, 2, 14, 11, 'primary']),
          Object.freeze([13, 0, -2, 2, 14, 11, 'primary']),
          // Transverse hall rear shoulders flanking T-stem (gy = 0..14)
          Object.freeze([-13, 0, -2, 5, 14, 2, 'secondary']),
          Object.freeze([8, 0, -2, 5, 14, 2, 'secondary']),
          // Front hall piers leaving 2.00m (gx = -5..5 => 10 * 0.20m >= 1.35m) clear slipway doorway!
          Object.freeze([-13, 0, 7, 8, 13, 2, 'primary']),
          Object.freeze([5, 0, 7, 8, 13, 2, 'primary']),
          Object.freeze([-13, 13, 7, 26, 1, 2, 'secondary']),
          // Rear T-stem high nave walls (gy = 0..16)
          Object.freeze([-8, 0, -15, 2, 16, 13, 'secondary']),
          Object.freeze([6, 0, -15, 2, 16, 13, 'secondary']),
          Object.freeze([-6, 0, -15, 12, 16, 2, 'primary']),
          // Interior canoe cradle chocks (gy = 0..3)
          Object.freeze([-3, 0, -10, 6, 3, 2, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'driftwood_keel_gable_and_totem',
        materialKey: REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
        emissive: false,
        primaryHex: 0x705339,
        secondaryHex: 0xe3efe8,
        boxes: Object.freeze([
          // Transverse front gable roof tiers (gy = 14..20)
          Object.freeze([-17, 14, -3, 34, 2, 14, 'primary']),
          Object.freeze([-16, 16, -1, 32, 2, 10, 'primary']),
          Object.freeze([-17, 18, 2, 34, 2, 4, 'secondary']),
          // Tall rear T-stem cross-gable roof tiers (gy = 16..24)
          Object.freeze([-10, 16, -16, 20, 2, 14, 'primary']),
          Object.freeze([-8, 18, -16, 16, 2, 16, 'primary']),
          Object.freeze([-5, 20, -16, 10, 2, 17, 'primary']),
          // Upturned voyaging canoe-prow ridge beam & giant-clam regatta crest (gy = 22..25)
          Object.freeze([-2, 22, -17, 4, 3, 22, 'secondary']),
          Object.freeze([-4, 14, 9, 8, 3, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 2. 火山玄武岩潮汐贝雕珍珠坊 (jettied_upper, stories = 2, voxelSize = 0.20m, min.y = -2.4m)
  c4_pi_bld_basalt_tidal_pearl_workshop: Object.freeze({
    voxelSizeMeters: 0.2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'basalt_plinth_and_ground_studio',
        materialKey: REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
        emissive: false,
        primaryHex: 0x454954,
        secondaryHex: 0xd6d0c2,
        boxes: Object.freeze([
          // Deep -2.4m volcanic basalt & coral masonry plinth (gy = -12..0)
          Object.freeze([-13, -12, -10, 28, 12, 20, 'primary']),
          // Recessed masonry ground story walls (gy = 0..14)
          Object.freeze([-11, 0, -9, 22, 14, 2, 'primary']),
          Object.freeze([-11, 0, -7, 2, 14, 14, 'primary']),
          Object.freeze([9, 0, -7, 2, 14, 14, 'primary']),
          // Front ground wall leaving gx = -4..4 (8 * 0.20 = 1.60m >= 1.35m) doorway!
          Object.freeze([-9, 0, 5, 5, 12, 2, 'secondary']),
          Object.freeze([4, 0, 5, 5, 12, 2, 'secondary']),
          Object.freeze([-9, 12, 5, 18, 2, 2, 'secondary']),
          // Ground tidal clam-polishing water trough (gy = 0..4)
          Object.freeze([-6, 0, -5, 8, 4, 3, 'secondary']),
          // External side stair bay masonry base & steps (gx = 11..15, gy = 0..14)
          Object.freeze([11, 0, -4, 4, 7, 8, 'secondary']),
          Object.freeze([11, 7, -4, 4, 7, 4, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'jettied_timber_gallery_and_thatch_roof',
        materialKey: REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
        emissive: false,
        primaryHex: 0x78583c,
        secondaryHex: 0xdfeee9,
        boxes: Object.freeze([
          // Cantilevered jettied upper floor joist deck overhanging ground story (gy = 14..16)
          Object.freeze([-13, 14, -10, 29, 2, 19, 'primary']),
          // Jettied upper gallery walls (gy = 16..26)
          Object.freeze([-13, 16, -10, 25, 10, 2, 'primary']),
          Object.freeze([-13, 16, -8, 2, 10, 15, 'primary']),
          Object.freeze([10, 16, -8, 2, 10, 15, 'primary']),
          Object.freeze([-11, 16, 7, 7, 10, 2, 'secondary']),
          Object.freeze([4, 16, 7, 6, 10, 2, 'secondary']),
          Object.freeze([-4, 16, 7, 8, 3, 2, 'primary']),
          Object.freeze([-4, 23, 7, 8, 3, 2, 'primary']),
          // Steep palm-thatch & ship-timber gable roof (gy = 26..33)
          Object.freeze([-14, 26, -11, 28, 2, 21, 'primary']),
          Object.freeze([-12, 28, -9, 24, 2, 17, 'primary']),
          Object.freeze([-9, 30, -7, 18, 2, 13, 'primary']),
          Object.freeze([-4, 32, -8, 8, 1, 16, 'secondary']),
          // Giant-clam pearl guild signboard hung on jettied front beam (gy = 13..16, gz = 9..10)
          Object.freeze([-3, 13, 9, 6, 3, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 3. 珍珠母贝与黑曜石镶嵌手工台 (workbench_anvil, 2x1, voxelSize = 0.05m, min.y = 0)
  c4_pi_furn_mother_of_pearl_inlay_bench: Object.freeze({
    voxelSizeMeters: 0.05,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'koa_and_basalt_inlay_workbench',
        materialKey: REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
        emissive: false,
        primaryHex: 0x734f34,
        secondaryHex: 0x3b3f4a,
        boxes: Object.freeze([
          Object.freeze([-14, 0, -6, 4, 16, 12, 'secondary']),
          Object.freeze([10, 0, -6, 4, 16, 12, 'secondary']),
          Object.freeze([-10, 4, -4, 20, 2, 8, 'primary']),
          Object.freeze([-15, 16, -7, 30, 3, 14, 'primary']),
          Object.freeze([-15, 19, -7, 30, 4, 2, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'pearl_mosaic_slab_and_obsidian_tools',
        materialKey: REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
        emissive: false,
        primaryHex: 0xe6f5f0,
        secondaryHex: 0x232630,
        boxes: Object.freeze([
          // Mother-of-pearl inlay work mat
          Object.freeze([-6, 19, -2, 12, 1, 7, 'primary']),
          // Coral-sand water polishing bowl
          Object.freeze([-13, 19, -2, 5, 2, 5, 'primary']),
          // Obsidian micro-chisel & shell-clamp vise
          Object.freeze([8, 19, -1, 5, 3, 4, 'secondary']),
          Object.freeze([-10, 23, -7, 20, 2, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 4. 巨型砗磲贝壳夜明珠柔和灯座 (lighting, 1x1, voxelSize = 0.05m, min.y = 0)
  c4_pi_furn_giant_clam_pearl_lamp_pedestal: Object.freeze({
    voxelSizeMeters: 0.05,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'basalt_pedestal_and_fluted_clam_valves',
        materialKey: REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
        emissive: false,
        primaryHex: 0xebe6da,
        secondaryHex: 0x3d424d,
        boxes: Object.freeze([
          // Basalt stepped pedestal base (y = 0..10)
          Object.freeze([-6, 0, -6, 12, 2, 12, 'secondary']),
          Object.freeze([-4, 2, -4, 8, 3, 8, 'secondary']),
          Object.freeze([-3, 5, -3, 6, 5, 6, 'secondary']),
          // Lower fluted giant-clam shell valve (y = 10..14)
          Object.freeze([-6, 10, -5, 12, 2, 10, 'primary']),
          Object.freeze([-7, 12, -6, 14, 2, 2, 'primary']),
          Object.freeze([-7, 12, 4, 14, 2, 2, 'primary']),
          Object.freeze([-7, 12, -4, 2, 2, 8, 'primary']),
          Object.freeze([5, 12, -4, 2, 2, 8, 'primary']),
          // Open upper fluted giant-clam canopy valve (y = 14..23, hinged at rear z = -6..-4)
          Object.freeze([-6, 14, -6, 12, 7, 2, 'primary']),
          Object.freeze([-5, 21, -5, 10, 2, 5, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'luminous_night_pearl_core',
        materialKey: REGATTA_MATERIAL_KEYS.PEARL_LAGOON_EMISSIVE,
        emissive: true,
        primaryHex: 0xfef3c7,
        secondaryHex: 0x99f6e4,
        boxes: Object.freeze([
          // Stepped micro-voxel sea-pearl resting on velvet coral cushion (y = 12..17)
          Object.freeze([-2, 12, -2, 4, 1, 4, 'secondary']),
          Object.freeze([-2, 13, -2, 4, 3, 4, 'primary']),
          Object.freeze([-1, 16, -1, 2, 1, 2, 'primary']),
        ]),
      }),
    ]),
  }),

  // 5. 八岛露兜叶彩编贝扣航海裹裙 (lower_outfit, shellLayer 2, voxelSize = 0.03m, min.y = 0)
  c4_pi_garment_pandanus_woven_sarong_skirt: Object.freeze({
    voxelSizeMeters: 0.03,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'pandanus_dyed_wrap_sarong',
        materialKey: REGATTA_MATERIAL_KEYS.PANDANUS_FIBER_WEAVE,
        emissive: false,
        primaryHex: 0xc26d48,
        secondaryHex: 0xd9c59a,
        boxes: Object.freeze([
          // Asymmetric side-slit lower sarong panels (y = 0..10)
          Object.freeze([-7, 0, -4, 6, 10, 8, 'secondary']),
          Object.freeze([0, 0, -4, 7, 10, 8, 'primary']),
          // Overlapping mid sarong wrap (y = 10..20)
          Object.freeze([-7, 10, -4, 14, 10, 8, 'primary']),
          // Braided pandanus high waistband (y = 20..24)
          Object.freeze([-7, 20, -4, 14, 4, 8, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'clam_shell_buckle_and_wave_trim',
        materialKey: REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
        emissive: false,
        primaryHex: 0xedf7f4,
        secondaryHex: 0x355e66,
        boxes: Object.freeze([
          // Carved giant-clam hip clasp & side drape sash
          Object.freeze([-5, 20, 4, 4, 3, 1, 'primary']),
          Object.freeze([-4, 8, 4, 2, 12, 1, 'secondary']),
          Object.freeze([1, 3, 4, 5, 2, 1, 'primary']),
          Object.freeze([-6, 3, -5, 12, 2, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 6. 海龟甲纹防水椰棕编织短披肩 (cloak_backpiece, shellLayer 4, voxelSize = 0.03m, min.y = 0)
  c4_pi_garment_turtle_carapace_navigator_cape: Object.freeze({
    voxelSizeMeters: 0.03,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'waterproof_coir_fiber_mantle',
        materialKey: REGATTA_MATERIAL_KEYS.PANDANUS_FIBER_WEAVE,
        emissive: false,
        primaryHex: 0x5c4733,
        secondaryHex: 0x3f5e56,
        boxes: Object.freeze([
          // Layered rain-shedding lower coir fringe (y = 0..6, z = -5..-3)
          Object.freeze([-9, 0, -5, 18, 6, 2, 'primary']),
          // Mid stepped coir back cape (y = 6..15, z = -5..-2)
          Object.freeze([-10, 6, -5, 20, 9, 3, 'primary']),
          // Broad storm-shedding shoulder mantle & collar yoke (y = 15..20)
          Object.freeze([-11, 15, -5, 22, 5, 8, 'secondary']),
          Object.freeze([-11, 12, 1, 4, 3, 2, 'secondary']),
          Object.freeze([7, 12, 1, 4, 3, 2, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'turtle_carapace_plates_and_pearl_clasp',
        materialKey: REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
        emissive: false,
        primaryHex: 0x455947,
        secondaryHex: 0xe8f5f0,
        boxes: Object.freeze([
          // Dorsal sea-turtle hexagonal stepped scute mosaic (z = -6..-5)
          Object.freeze([-5, 8, -6, 10, 9, 1, 'primary']),
          Object.freeze([-2, 10, -7, 4, 5, 1, 'secondary']),
          // Front mother-of-pearl cord clasp (z = 3..4)
          Object.freeze([-4, 16, 3, 8, 2, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 7. 白珊瑚缠藤黑曜三叉渔猎戟 (weapon_tool, voxelSize = 0.025m, min.y = 0)
  c4_pi_wep_coral_pronged_reef_trident: Object.freeze({
    voxelSizeMeters: 0.025,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'rattan_wrapped_ironwood_shaft',
        materialKey: REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
        emissive: false,
        primaryHex: 0x6b472e,
        secondaryHex: 0xc2ab7e,
        boxes: Object.freeze([
          // Obsidian-shod butt ferrule grounded at y = 0 (y = 0..4)
          Object.freeze([-1, 0, -1, 2, 4, 2, 'secondary']),
          // Main ironwood haft & rattan grip bands (y = 4..42)
          Object.freeze([-1, 4, -1, 2, 38, 2, 'primary']),
          Object.freeze([-2, 16, -2, 4, 3, 4, 'secondary']),
          Object.freeze([-2, 39, -2, 4, 3, 4, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'white_coral_crossbar_and_obsidian_prongs',
        materialKey: REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
        emissive: false,
        primaryHex: 0xebe7dc,
        secondaryHex: 0x242730,
        boxes: Object.freeze([
          // Bleached staghorn-coral trident crossbar (y = 42..45)
          Object.freeze([-6, 42, -1, 12, 3, 2, 'primary']),
          // Central coral socket & tall barbed obsidian spearhead (y = 45..60 => 1.50m)
          Object.freeze([-1, 45, -1, 2, 6, 2, 'primary']),
          Object.freeze([-1, 51, -1, 2, 9, 2, 'secondary']),
          Object.freeze([-2, 54, 0, 1, 2, 1, 'secondary']),
          Object.freeze([1, 54, 0, 1, 2, 1, 'secondary']),
          // Outer left coral-and-obsidian prong (y = 45..57)
          Object.freeze([-6, 45, -1, 2, 5, 2, 'primary']),
          Object.freeze([-6, 50, -1, 2, 7, 2, 'secondary']),
          // Outer right coral-and-obsidian prong (y = 45..57)
          Object.freeze([4, 45, -1, 2, 5, 2, 'primary']),
          Object.freeze([4, 50, -1, 2, 7, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 8. 雕花面包木海浪纹庆典立鼓 (weapon_tool, voxelSize = 0.025m, min.y = 0)
  c4_pi_inst_sharkskin_pahu_festival_drum: Object.freeze({
    voxelSizeMeters: 0.025,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'carved_breadfruit_wave_chamber',
        materialKey: REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
        emissive: false,
        primaryHex: 0x7d4e2d,
        secondaryHex: 0x4d311d,
        boxes: Object.freeze([
          // Grounded carved foot ring slab (y = 0..2)
          Object.freeze([-6, 0, -6, 12, 2, 12, 'secondary']),
          // Four openwork carved sea-wave arches (y = 2..8)
          Object.freeze([-6, 2, -6, 3, 6, 3, 'primary']),
          Object.freeze([3, 2, -6, 3, 6, 3, 'primary']),
          Object.freeze([-6, 2, 3, 3, 6, 3, 'primary']),
          Object.freeze([3, 2, 3, 3, 6, 3, 'primary']),
          Object.freeze([-3, 5, -3, 6, 3, 6, 'secondary']),
          // Main resonant breadfruit-wood drum kettle (y = 8..22)
          Object.freeze([-6, 8, -6, 12, 14, 12, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'taut_sharkskin_head_and_sennit_lashing',
        materialKey: REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
        emissive: false,
        primaryHex: 0xe3ded3,
        secondaryHex: 0xb89c6b,
        boxes: Object.freeze([
          // Taut sharkskin drumhead & lashing collar (y = 22..24 => 0.60m)
          Object.freeze([-7, 21, -7, 14, 2, 14, 'secondary']),
          Object.freeze([-6, 23, -6, 12, 1, 12, 'primary']),
          // Sennit vertical tension cords & resting hardwood drum beater
          Object.freeze([-7, 10, -1, 1, 11, 2, 'secondary']),
          Object.freeze([6, 10, -1, 1, 11, 2, 'secondary']),
          Object.freeze([-4, 24, -1, 9, 1, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 9. 砗磲白贝盘青柠椰浆生腌金枪鱼 (dish_tableware, declaredDrawCalls = 1, voxelSize = 0.02m, min.y = 0)
  c4_pi_dish_citrus_marinated_tuna_giant_shell: Object.freeze({
    voxelSizeMeters: 0.02,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'giant_clam_shell_citrus_tuna_ceviche',
        materialKey: REGATTA_MATERIAL_KEYS.ISLAND_FEAST_PLATTER,
        emissive: false,
        primaryHex: 0xc43c3c,
        secondaryHex: 0xefeae0,
        boxes: Object.freeze([
          // Grounded fluted giant-clam white shell base & fan ridges (y = 0..4)
          Object.freeze([-8, 0, -7, 16, 2, 14, 'secondary']),
          Object.freeze([-10, 2, -8, 20, 2, 3, 'secondary']),
          Object.freeze([-10, 2, 5, 20, 2, 3, 'secondary']),
          Object.freeze([-10, 2, -5, 3, 2, 10, 'secondary']),
          Object.freeze([7, 2, -5, 3, 2, 10, 'secondary']),
          // Coconut-lime cream bed & ruby marinated tuna cubes (y = 2..7)
          Object.freeze([-7, 2, -5, 14, 2, 10, 'secondary']),
          Object.freeze([-5, 4, -3, 10, 3, 6, 'primary']),
          Object.freeze([-2, 7, -2, 4, 2, 4, 'primary']),
        ]),
      }),
    ]),
  }),

  // 10. 斑斓叶编盘香芋椰奶糕 (dish_tableware, declaredDrawCalls = 1, voxelSize = 0.02m, min.y = 0)
  c4_pi_dish_taro_coconut_pudding_pandanus_tray: Object.freeze({
    voxelSizeMeters: 0.02,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'pandanus_tray_layered_taro_pudding',
        materialKey: REGATTA_MATERIAL_KEYS.ISLAND_FEAST_PLATTER,
        emissive: false,
        primaryHex: 0x8b68a6,
        secondaryHex: 0x5c854c,
        boxes: Object.freeze([
          // Woven green pandanus-leaf tray & raised rim (y = 0..3)
          Object.freeze([-9, 0, -7, 18, 2, 14, 'secondary']),
          Object.freeze([-9, 2, -7, 18, 1, 2, 'secondary']),
          Object.freeze([-9, 2, 5, 18, 1, 2, 'secondary']),
          // Layered purple taro & coconut-cream pudding cubes (y = 2..8)
          Object.freeze([-6, 2, -4, 5, 4, 4, 'primary']),
          Object.freeze([1, 2, -4, 5, 4, 4, 'primary']),
          Object.freeze([-6, 2, 1, 5, 4, 3, 'primary']),
          Object.freeze([1, 2, 1, 5, 4, 3, 'primary']),
          Object.freeze([-3, 6, -2, 6, 3, 4, 'primary']),
        ]),
      }),
    ]),
  }),

  // 11. 八岛双体连桥星航远洋大木筏 (vessel, twin_mast_square_brig, voxelSize = 0.17m, min.y = -0.85m)
  c4_pi_vessel_twin_hull_voyaging_catamaran: Object.freeze({
    voxelSizeMeters: 0.17,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'twin_koa_hulls_and_bridge_cabin',
        materialKey: REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
        emissive: false,
        primaryHex: 0x755033,
        secondaryHex: 0x453427,
        boxes: Object.freeze([
          // Port deep-V hull keel (-5 * 0.17 = -0.85m) & topsides (gx = -16..-10)
          Object.freeze([-15, -5, -24, 4, 3, 48, 'secondary']),
          Object.freeze([-16, -2, -28, 6, 6, 56, 'primary']),
          Object.freeze([-15, 4, 22, 4, 5, 8, 'primary']),
          Object.freeze([-15, 4, -30, 4, 4, 6, 'primary']),
          // Starboard deep-V hull keel (-0.85m) & topsides (gx = 10..16)
          Object.freeze([11, -5, -24, 4, 3, 48, 'secondary']),
          Object.freeze([10, -2, -28, 6, 6, 56, 'primary']),
          Object.freeze([11, 4, 22, 4, 5, 8, 'primary']),
          Object.freeze([11, 4, -30, 4, 4, 6, 'primary']),
          // Heavy transverse cross-beams tying twin hulls (gy = 4..6)
          Object.freeze([-16, 4, 14, 32, 2, 4, 'secondary']),
          Object.freeze([-16, 4, 0, 32, 2, 4, 'secondary']),
          Object.freeze([-16, 4, -14, 32, 2, 4, 'secondary']),
          // Wide central voyaging bridge deck & thatch navigator deckhouse (gy = 6..13)
          Object.freeze([-11, 6, -20, 22, 1, 40, 'primary']),
          Object.freeze([-5, 7, -8, 10, 5, 12, 'secondary']),
          Object.freeze([-6, 12, -9, 12, 2, 14, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'twin_masts_regatta_sails_and_totems',
        materialKey: REGATTA_MATERIAL_KEYS.PANDANUS_FIBER_WEAVE,
        emissive: false,
        primaryHex: 0xe6d9b8,
        secondaryHex: 0x366670,
        boxes: Object.freeze([
          // Foremast & woven pandanus square-rigged regatta sail (gz = 11..13)
          Object.freeze([-1, 7, 11, 2, 24, 2, 'secondary']),
          Object.freeze([-9, 27, 13, 18, 2, 1, 'secondary']),
          Object.freeze([-9, 15, 13, 18, 12, 1, 'primary']),
          // Mainmast & aft voyaging sail (gz = -13..-11)
          Object.freeze([-1, 7, -13, 2, 27, 2, 'secondary']),
          Object.freeze([-10, 30, -11, 20, 2, 1, 'secondary']),
          Object.freeze([-10, 16, -11, 20, 14, 1, 'primary']),
          // Twin-prow carved sea-turtle cross-beam totem
          Object.freeze([-11, 7, 25, 22, 2, 3, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 12. 八岛火山地热翡翠潟湖海龟湾 (biome_wonder, voxelSize = 0.22m, min.y = -2.2m, anchorage = 1.90m)
  c4_pi_island_geothermal_lagoon_turtle_cove: Object.freeze({
    voxelSizeMeters: 0.22,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'volcanic_basalt_cove_and_turtle_beach',
        materialKey: REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
        emissive: false,
        primaryHex: 0xd9d2c0,
        secondaryHex: 0x3b404a,
        boxes: Object.freeze([
          // Submerged volcanic reef floor (-10 * 0.22 = -2.20m = -2.2m)
          Object.freeze([-25, -10, -25, 50, 5, 50, 'secondary']),
          // Horseshoe volcanic headland enclosing +Z emerald anchorage cove
          Object.freeze([-22, -5, -22, 44, 8, 14, 'secondary']),
          Object.freeze([-22, -5, -8, 12, 7, 26, 'secondary']),
          Object.freeze([10, -5, -8, 12, 7, 26, 'secondary']),
          // Warm coral-and-black-sand sea-turtle nesting beach shelf (gy = 2..4)
          Object.freeze([-14, 3, -10, 28, 2, 6, 'primary']),
          // Stepped volcanic crag & geothermal spring terrace (gy = 3..18)
          Object.freeze([-16, 3, -20, 32, 5, 10, 'secondary']),
          Object.freeze([-11, 8, -19, 22, 5, 8, 'secondary']),
          Object.freeze([-6, 13, -18, 12, 6, 6, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'emerald_geothermal_pools_and_turtle_totem',
        materialKey: REGATTA_MATERIAL_KEYS.PEARL_LAGOON_EMISSIVE,
        emissive: true,
        primaryHex: 0x34d399,
        secondaryHex: 0xfde68a,
        boxes: Object.freeze([
          // Steaming upper geothermal emerald pool & cascade into lagoon
          Object.freeze([-8, 8, -14, 16, 1, 3, 'primary']),
          Object.freeze([-3, 3, -11, 6, 5, 1, 'primary']),
          // Luminous pearl-inlaid giant sea-turtle sanctuary beacon on volcanic peak (gy = 19..24)
          Object.freeze([-3, 19, -16, 6, 4, 3, 'secondary']),
          Object.freeze([-1, 23, -15, 2, 2, 2, 'primary']),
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
 */
export function verifyRegattaZeroFloatingVoxels6Bfs(blueprintKey) {
  const bp = REGATTA_BLUEPRINTS[blueprintKey];
  if (!bp) {
    throw new Error(`Unknown Regatta blueprint "${blueprintKey}"`);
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
export function buildRegattaGreedyLayerGeometry({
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

function createOwnedRegattaMaterial(layer) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.3 : 0.78,
    metalness: layer.materialKey === REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY ? 0.3 : 0.06,
    emissiveHex: layer.emissive ? layer.primaryHex : 0x000000,
    emissiveIntensity: layer.emissive ? 0.94 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Lazily constructs the 3D micro-voxel scene graph for any Pelagic Coral Sanctuary & Regatta asset.
 */
export function buildRegattaVisual(entry, ctx = {}) {
  const bp = REGATTA_BLUEPRINTS[entry.id];
  if (!bp) {
    throw new Error(`Missing Regatta blueprint for entry "${entry.id}"`);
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
    const geometry = buildRegattaGreedyLayerGeometry({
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
      material = createOwnedRegattaMaterial(layer);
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
