/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/renewalAndFestivalVariants.js
 * 10 World-Event Architectural Renewal Building Variants for Wave 8 Round C9:
 * - 5 Post-War Reconstruction Renewal Variants
 * - 5 Four-Season & Grand Festival Renewal Variants
 *
 * Strict hygiene:
 * - Zero external IP terms, zero Mithril, zero Unicode emoji, zero spaced middle-dots
 * - All Chinese names strictly 2-6 pure Han chars; all lore strictly 25-60 chars
 * - Zero smooth primitives; 100% stepped micro-voxel greedy meshes
 * - Zero hardcoded world coordinates; 100% plot_local PortableBlueprint documents
 */

import {
  BLUEPRINT_FOUNDATION_VOXELS,
  sculptRichBlueprintHall,
  stampBlueprintFoundationSkirt,
  stampBlueprintShell4Facade,
  stampBlueprintPitchedRoof,
  stampBlueprintWindowsZ,
  stampBlueprintWindowsX,
  carveBlueprintPortal,
  stampBlueprintCourtyardRelief,
  createEstateOrRenewalDescriptor,
} from './blueprintVoxelEngine.js';

/* ============================================================================
 * A. 5 Post-War Reconstruction Renewal Variants
 * ========================================================================== */

function sculptRenewedStoneWatchtower(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 34, pz1: 32,
    x0: 9, z0: 9, x1: 27, z1: 25,
    wallH: 23,
    wainscotH: 7,
    slabs: [bVy + 9, bVy + 17],
    doorX: 18,
    winFrontX: [12, 24],
    upperWinFrontX: [12, 18, 24],
    winBackX: [12, 18, 24],
    winWestZ: [14, 20],
    winEastZ: [14, 20],
  });
  // Fresh light-ashlar repair masonry patches inlaid across battle-scarred walls
  vol.box(9, bVy + 10, 25, 13, bVy + 15, 25, pal.wallPlaster);
  vol.box(23, bVy + 11, 9, 27, bVy + 16, 9, pal.wallPlaster);
  vol.box(27, bVy + 8, 15, 27, bVy + 14, 19, pal.wallSecondary);
  // Newly carpentered oak watch-belfry & truce banner mast anchored to east battlement
  vol.box(26, bVy + 23, 24, 26, bVy + 30, 24, pal.timberLight);
  vol.box(27, bVy + 27, 24, 30, bVy + 29, 24, pal.awningB);
  vol.set(28, bVy + 28, 24, pal.roofRidge);
}

function sculptRebracedTimberGranary(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 36, pz1: 32,
    x0: 7, z0: 8, x1: 31, z1: 25,
    wallH: 16,
    wainscotH: 5,
    slabs: [bVy + 9],
    doorX: 19,
    winFrontX: [11, 27],
    winBackX: [11, 19, 27],
    winWestZ: [13, 20],
    winEastZ: [13, 20],
  });
  // Freshly hewn pine raking buttress struts anchored from plinth to upper eaves
  for (const bx of [9, 14, 24, 29]) {
    vol.box(bx, bVy + 1, 26, bx, bVy + 6, 27, pal.timberLight);
    vol.box(bx, bVy + 6, 25, bx, bVy + 14, 26, pal.timberLight);
  }
  // Harvest grain sacks & oak measuring bushels stacked on front-east apron
  vol.box(26, bVy + 1, 27, 31, bVy + 3, 29, pal.awningB);
  vol.box(27, bVy + 4, 28, 29, bVy + 4, 29, pal.crateWood);
}

function sculptPeaceArborMemorialArch(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, 4, 4, 36, 32, pal);
  // 4-pillar 3-bay ceremonial stone treaty pavilion-arch with flanked treaty scriptorium lodges
  stampBlueprintShell4Facade(vol, 6, bVy, 10, 34, bVy + 17, 24, pal, {
    wallThick: 2,
    wainscotH: 5,
    slabs: [bVy + 14],
  });
  stampBlueprintPitchedRoof(vol, 6, 10, 34, 24, bVy + 18, pal, { pitchRatio: 0.62 });

  // Straight through-archway carved cleanly through both +Z and -Z facades (2.5m wide x 3.25m high)
  carveBlueprintPortal(vol, '+z', 24, 2, 20, bVy, pal, { halfSpan: 5, clearH: 13 });
  carveBlueprintPortal(vol, '-z', 10, 2, 20, bVy, pal, { halfSpan: 5, clearH: 13 });
  vol.carveBox(16, bVy + 1, 10, 25, bVy + 13, 24);
  // Paved central ceremonial flagstone causeway
  vol.box(16, bVy, 6, 25, bVy, 30, pal.wallPlaster);

  stampBlueprintWindowsZ(vol, 24, [10, 30], bVy + 4, bVy + 8, pal, 1, true);
  stampBlueprintWindowsZ(vol, 10, [10, 30], bVy + 4, bVy + 8, pal, -1, true);
  stampBlueprintWindowsX(vol, 6, [17], bVy + 4, bVy + 8, pal, -1, true);
  stampBlueprintWindowsX(vol, 34, [17], bVy + 4, bVy + 8, pal, 1, true);

  // Birch floral arbor trellises & twin-color peace blossoms flanking the south causeway
  for (const ax of [13, 27]) {
    vol.box(ax, bVy + 1, 25, ax, bVy + 9, 29, pal.timberLight);
    vol.box(ax - 1, bVy + 9, 25, ax + 1, bVy + 9, 29, pal.foliageA);
    vol.set(ax, bVy + 10, 26, pal.bloomA);
    vol.set(ax, bVy + 10, 28, pal.bloomB);
  }
  // Engraved bronze covenant plaque centered above south archway
  vol.box(18, bVy + 15, 25, 23, bVy + 16, 25, pal.metalBronze);
  stampBlueprintCourtyardRelief(vol, 4, 4, 36, 32, pal, 20);
}

function sculptReopenedHearthSmithy(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 36, pz1: 32,
    x0: 7, z0: 8, x1: 30, z1: 25,
    wallH: 15,
    wainscotH: 5,
    doorX: 18,
    winFrontX: [11, 25],
    winBackX: [11, 18, 25],
    winWestZ: [13, 20],
    winEastZ: [13, 20],
  });
  // Rebuilt east gable patched with fresh red kiln-brick & wrought-iron tie rods
  vol.box(30, bVy + 5, 10, 30, bVy + 14, 22, pal.chimneyBrick);
  vol.box(30, bVy + 9, 11, 31, bVy + 9, 21, pal.metalIron);
  // Newly relit open forge hood & crimson reopening ribbon banner at front porch
  vol.box(31, bVy + 1, 14, 34, bVy + 5, 19, pal.plinthB);
  vol.box(32, bVy + 5, 15, 33, bVy + 5, 18, pal.hearthGlow);
  vol.box(22, bVy + 12, 26, 25, bVy + 13, 26, pal.awningA);
}

function sculptRedredgedCanalWatermill(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 3, pz0: 4, px1: 37, pz1: 32,
    x0: 10, z0: 8, x1: 33, z1: 25,
    wallH: 16,
    wainscotH: 5,
    slabs: [bVy + 9],
    doorX: 21,
    winFrontX: [14, 29],
    winBackX: [14, 21, 29],
    winWestZ: [13, 20],
    winEastZ: [13, 20],
  });
  // Newly redredged cut-ashlar stone canal brimming with clear glowing water on west side
  vol.box(4, bVy, 6, 9, bVy + 4, 29, pal.wallPlaster);
  vol.box(5, bVy + 3, 7, 8, bVy + 4, 28, pal.waterGlow);
  // Old iron hub fitted with bright new white-oak stepped paddles connected to west wall
  vol.box(7, bVy + 7, 16, 10, bVy + 7, 17, pal.metalIron);
  vol.box(7, bVy + 3, 13, 7, bVy + 11, 20, pal.timberLight);
  vol.box(7, bVy + 5, 12, 7, bVy + 9, 21, pal.awningB);
}

/* ============================================================================
 * B. 5 Grand Festival & Seasonal Renewal Variants
 * ========================================================================== */

function sculptLanternGalaTavern(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 36, pz1: 33,
    x0: 6, z0: 7, x1: 32, z1: 25,
    wallH: 18,
    slabs: [bVy + 10],
    doorX: 19,
    winFrontX: [10, 28],
    upperWinFrontX: [10, 19, 28],
    winBackX: [11, 19, 27],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // 2F festive balcony beam hung with warm paper lanterns & madder-crimson bunting
  for (const px of [8, 14, 24, 30]) {
    vol.box(px, bVy + 1, 27, px, bVy + 11, 27, pal.timberDark);
  }
  vol.box(8, bVy + 11, 25, 30, bVy + 11, 27, pal.timberLight);
  for (let x = 9; x <= 29; x += 2) {
    vol.set(x, bVy + 10, 27, x % 4 === 1 ? pal.windowGlow : pal.awningA);
  }
  // Pine-garland arch framing front portal & outdoor banquet cask table
  vol.box(15, bVy + 14, 26, 23, bVy + 14, 26, pal.foliageA);
  vol.box(8, bVy + 1, 28, 12, bVy + 3, 30, pal.crateWood);
}

function sculptGarlandRibbonBelltower(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 34, pz1: 32,
    x0: 9, z0: 9, x1: 27, z1: 25,
    wallH: 24,
    wainscotH: 6,
    slabs: [bVy + 10, bVy + 18],
    doorX: 18,
    winFrontX: [12, 24],
    upperWinFrontX: [12, 24],
    winBackX: [12, 18, 24],
    winWestZ: [14, 20],
    winEastZ: [14, 20],
  });
  // Long royal-blue & gilded celebration ribbons draped down all 4 tower corners
  for (const [rx, rz] of [[9, 26], [27, 26], [9, 8], [27, 8]]) {
    vol.box(rx, bVy + 8, rz, rx, bVy + 22, rz, rx === 9 ? pal.roofMain : pal.roofRidge);
  }
  // Floral ivy garland belt at belfry cornice + bronze ceremonial bell + 4 corner braziers
  vol.box(8, bVy + 21, 25, 28, bVy + 21, 26, pal.foliageB);
  vol.set(14, bVy + 21, 26, pal.bloomA);
  vol.set(22, bVy + 21, 26, pal.bloomB);
  vol.box(9, bVy + 23, 17, 27, bVy + 24, 18, pal.timberDark);
  vol.box(17, bVy + 21, 17, 19, bVy + 23, 18, pal.metalBronze);
  vol.box(6, bVy + 1, 28, 7, bVy + 3, 29, pal.metalIron);
  vol.set(6, bVy + 4, 28, pal.hearthGlow);
}

function sculptWheatsheafFestiveHall(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 3, pz0: 4, px1: 37, pz1: 33,
    x0: 6, z0: 7, x1: 34, z1: 25,
    wallH: 19,
    wainscotH: 5,
    slabs: [bVy + 10],
    doorX: 20,
    winFrontX: [11, 29],
    upperWinFrontX: [11, 20, 29],
    winBackX: [11, 20, 29],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // Civic front colonnade pillars wrapped in golden harvest wheatsheaves & crimson sashes
  for (const cx of [8, 14, 26, 32]) {
    vol.box(cx, bVy + 1, 27, cx, bVy + 13, 27, pal.wallPlaster);
    vol.box(cx, bVy + 4, 28, cx, bVy + 8, 28, pal.bloomB);
    vol.set(cx, bVy + 6, 28, pal.awningA);
    vol.box(cx, bVy + 13, 25, cx, bVy + 13, 27, pal.wallQuoin);
  }
  // Harvest emblem relief on front gable & pumpkin flower baskets flanking entry steps
  vol.box(18, bVy + 16, 26, 22, bVy + 18, 26, pal.roofRidge);
  vol.box(13, bVy + 1, 28, 14, bVy + 2, 29, pal.hearthGlow);
  vol.box(26, bVy + 1, 28, 27, bVy + 2, 29, pal.hearthGlow);
}

function sculptPineboughLanternWaystation(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 4, pz0: 4, px1: 38, pz1: 32,
    x0: 6, z0: 8, x1: 28, z1: 25,
    wallH: 16,
    slabs: [bVy + 9],
    wing: { x0: 28, z0: 10, x1: 36, z1: 24, wallH: 11, ridgeAlongZ: true },
    doorX: 17,
    winFrontX: [10, 24],
    winBackX: [10, 17, 24],
    winWestZ: [13, 20],
    winEastZ: [13, 20],
  });
  // Winter-solstice evergreen pine garlands & winterberry clusters along front eaves
  vol.box(7, bVy + 14, 26, 27, bVy + 14, 26, pal.foliageA);
  for (let x = 8; x <= 26; x += 3) {
    vol.set(x, bVy + 14, 26, pal.bloomA);
    vol.set(x + 1, bVy + 13, 26, pal.windowGlow);
  }
  // Side stable haystacks & steaming copper soup cauldron over hearth stones
  vol.box(30, bVy + 1, 26, 34, bVy + 3, 28, pal.bloomB);
  vol.box(25, bVy + 1, 27, 27, bVy + 2, 29, pal.metalBronze);
  vol.set(26, bVy + 1, 28, pal.hearthGlow);
}

function sculptPennantGuildExchange(vol, pal) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  sculptRichBlueprintHall(vol, pal, {
    px0: 3, pz0: 4, px1: 37, pz1: 33,
    x0: 6, z0: 7, x1: 34, z1: 25,
    wallH: 21,
    wainscotH: 6,
    slabs: [bVy + 9, bVy + 15],
    doorX: 20,
    winFrontX: [11, 29],
    upperWinFrontX: [11, 20, 29],
    winBackX: [11, 20, 29],
    winWestZ: [12, 20],
    winEastZ: [12, 20],
  });
  // Angled multi-polity triangular trade pennants projecting from 3F cornice brackets
  const pennantColors = [pal.awningA, pal.roofMain, pal.foliageB, pal.bloomB];
  const flagXs = [8, 14, 26, 32];
  for (let i = 0; i < flagXs.length; i += 1) {
    const fx = flagXs[i];
    vol.box(fx, bVy + 18, 25, fx, bVy + 20, 28, pal.timberDark);
    vol.box(fx, bVy + 16, 27, fx + 1, bVy + 18, 28, pennantColors[i]);
  }
  // Gold-fringed velvet window valances & ceremonial trade showcase podium by main portal
  vol.box(9, bVy + 13, 26, 13, bVy + 13, 26, pal.roofRidge);
  vol.box(27, bVy + 13, 26, 31, bVy + 13, 26, pal.roofRidge);
  vol.box(8, bVy + 1, 27, 12, bVy + 3, 29, pal.wallQuoin);
  vol.set(10, bVy + 4, 28, pal.veinsilverLamp);
}

/* ============================================================================
 * 10 Frozen Renewal & Festival Variant Entry Descriptors
 * ========================================================================== */

const RENEWAL_AND_FESTIVAL_SPECS = [
  // --- 5 Post-War Reconstruction Renewal Variants ---
  {
    id: 'c9_blp_renewed_stone_watchtower',
    name: '新石修缮哨塔',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'corner_turret',
    conditionGrade: 'weathered_commoner',
    polityId: 'marches_ironthorn',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'postwar_ashlar_repair',
    paletteKey: 'postwar_ashlar',
    rarityTier: 3,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'renewed_stone_watchtower',
    biomeTags: ['border_ridge', 'temperate_lowland'],
    climateTags: ['cool_temperate', 'clear_autumn'],
    cultureTags: ['marches_ironthorn', 'morningstar_truce_corps'],
    sourceEventTags: ['world_event_postwar_rebuild', 'armistice_beacon_lit'],
    nx: 38, ny: 46, nz: 36,
    stories: 3,
    tags: ['renewal', 'postwar_rebuild', 'watchtower', 'fresh_ashlar'],
    lore: '旧灰战损塔身嵌满新凿浅白补砌方石，顶层新架橡木望楼与铜制警钟，垛口插上象征停战的晨星旗。',
    iconMotif: 'repaired_watchtower_banner',
    iconPrimaryHex: '#8d8983',
    iconSecondaryHex: '#ebe5d8',
    sculpt: sculptRenewedStoneWatchtower,
  },
  {
    id: 'c9_blp_rebraced_timber_granary',
    name: '新梁加固谷仓',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'lean_to_annex',
    conditionGrade: 'prosperous_burgher',
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'postwar_timber_rebracing',
    paletteKey: 'postwar_ashlar',
    rarityTier: 2,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'rebraced_timber_granary',
    biomeTags: ['wheat_plains', 'river_valley'],
    climateTags: ['temperate', 'sunny_autumn'],
    cultureTags: ['kingdom_morningstar', 'yeoman_relief_guild'],
    sourceEventTags: ['world_event_postwar_rebuild', 'first_peacetime_harvest'],
    nx: 40, ny: 40, nz: 36,
    stories: 2,
    tags: ['renewal', 'postwar_rebuild', 'granary', 'timber_bracing'],
    lore: '焦痕未褪的老石墙上架起崭新松木斜撑桁架，屋脊换铺双色新陶瓦，仓门外堆满秋收新装麻袋与木斗。',
    iconMotif: 'rebraced_granary_sheaf',
    iconPrimaryHex: '#b48858',
    iconSecondaryHex: '#b85f3f',
    sculpt: sculptRebracedTimberGranary,
  },
  {
    id: 'c9_blp_peace_arbor_memorial_arch',
    name: '和平花廊牌坊',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'concord_emerald_bough',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'covenant_floral_arch',
    paletteKey: 'whitebirch_timber',
    rarityTier: 4,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'peace_arbor_memorial_arch',
    biomeTags: ['civic_promenade', 'garden_terrace'],
    climateTags: ['temperate', 'warm_spring'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    sourceEventTags: ['world_event_postwar_rebuild', 'concord_peace_treaty'],
    doorClearWidthM: 2.5,
    doorClearHeightM: 3.25,
    nx: 40, ny: 40, nz: 36,
    stories: 2,
    tags: ['renewal', 'peace_arch', 'floral_arbor', 'memorial'],
    lore: '四柱三间浅灰方石门坊重镌盟约铭牌，新搭桦木花架爬满常春藤与双色花簇，拱道下铺整洁青石板路。',
    iconMotif: 'peace_arbor_archway',
    iconPrimaryHex: '#6a8d73',
    iconSecondaryHex: '#e589a2',
    sculpt: sculptPeaceArborMemorialArch,
  },
  {
    id: 'c9_blp_reopened_hearth_smithy',
    name: '重开张铁匠铺',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'l_wing',
    conditionGrade: 'prosperous_burgher',
    polityId: 'commonwealth_copperanvil',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'relit_artisan_forge',
    paletteKey: 'copper_hearth',
    rarityTier: 3,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'reopened_hearth_smithy',
    biomeTags: ['artisan_quarter', 'mineral_foothills'],
    climateTags: ['temperate', 'four_season'],
    cultureTags: ['commonwealth_copperanvil', 'plowshare_smiths'],
    sourceEventTags: ['world_event_postwar_rebuild', 'guild_hearth_rekindled'],
    nx: 40, ny: 40, nz: 36,
    stories: 1,
    tags: ['renewal', 'postwar_rebuild', 'smithy', 'reopened_shop'],
    lore: '坍塌半边山墙以新烧红砖与锻铁拉杆补齐，重砌风箱炉膛燃起赤红炭火，门前新挂红绸开张铁砧木牌。',
    iconMotif: 'relit_anvil_ribbon',
    iconPrimaryHex: '#7a382a',
    iconSecondaryHex: '#ff581a',
    sculpt: sculptReopenedHearthSmithy,
  },
  {
    id: 'c9_blp_redredged_canal_watermill',
    name: '新浚石渠水磨',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'l_wing',
    conditionGrade: 'prosperous_burgher',
    polityId: 'kingdom_greyharbor_south',
    blueprintGroup: 'postwar_reconstruction_renewal',
    renewalTheme: 'canal_dredge_restoration',
    paletteKey: 'postwar_ashlar',
    rarityTier: 3,
    familyId: 'fam_c9_postwar_renewal',
    variantId: 'redredged_canal_watermill',
    biomeTags: ['river_canal', 'temperate_lowland'],
    climateTags: ['temperate', 'clear_spring'],
    cultureTags: ['kingdom_greyharbor_south', 'canal_millwrights'],
    sourceEventTags: ['world_event_postwar_rebuild', 'waterway_reopened'],
    nx: 40, ny: 40, nz: 36,
    stories: 2,
    tags: ['renewal', 'postwar_rebuild', 'watermill', 'stone_canal'],
    lore: '清淤后的青石引水渠重新注入清亮活水，新换浅色白橡叶片嵌入老水轮毂，磨坊檐下悬新麦开磨木匾。',
    iconMotif: 'canal_waterwheel_plaque',
    iconPrimaryHex: '#4fb0cf',
    iconSecondaryHex: '#ebe5d8',
    sculpt: sculptRedredgedCanalWatermill,
  },

  // --- 5 Grand Festival & Four-Season Renewal Variants ---
  {
    id: 'c9_blp_lantern_gala_tavern',
    name: '彩灯盛装酒馆',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'jettied_upper',
    conditionGrade: 'noble_gilded',
    polityId: 'kingdom_greyharbor_south',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'midsummer_lantern_gala',
    paletteKey: 'festival_gilded',
    rarityTier: 3,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'lantern_gala_tavern',
    biomeTags: ['harbor_promenade', 'market_square'],
    climateTags: ['warm_summer', 'temperate'],
    cultureTags: ['kingdom_greyharbor_south', 'freeport_vintners'],
    sourceEventTags: ['world_event_grand_festival', 'harbor_lantern_night'],
    nx: 40, ny: 42, nz: 38,
    stories: 2,
    tags: ['festival', 'lantern_gala', 'tavern', 'celebration'],
    lore: '二层外廊横拉暖光纸灯笼与茜红彩旗串，门框缠绕松枝花环，露台增设庆典长木桌与新开封麦酒木桶。',
    iconMotif: 'festival_lantern_tankard',
    iconPrimaryHex: '#b42f39',
    iconSecondaryHex: '#ffda7d',
    sculpt: sculptLanternGalaTavern,
  },
  {
    id: 'c9_blp_garland_ribbon_belltower',
    name: '花环绸带钟楼',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'spring_coronation_jubilee',
    paletteKey: 'festival_gilded',
    rarityTier: 4,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'garland_ribbon_belltower',
    biomeTags: ['civic_plaza', 'urban_terrace'],
    climateTags: ['warm_spring', 'temperate'],
    cultureTags: ['kingdom_morningstar', 'civic_bellringers'],
    sourceEventTags: ['world_event_grand_festival', 'spring_blossom_jubilee'],
    nx: 38, ny: 46, nz: 36,
    stories: 3,
    tags: ['festival', 'belltower', 'garland_ribbons', 'jubilee'],
    lore: '高耸方石钟塔四壁垂挂金蓝双色庆典长绸，敞轩铜钟下围满鲜花常春藤花环，基座四角燃起迎宾火盆。',
    iconMotif: 'ribbon_belltower_wreath',
    iconPrimaryHex: '#344c68',
    iconSecondaryHex: '#dfb24c',
    sculpt: sculptGarlandRibbonBelltower,
  },
  {
    id: 'c9_blp_wheatsheaf_festive_hall',
    name: '麦穗装饰市厅',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_u',
    conditionGrade: 'noble_gilded',
    polityId: 'kingdom_morningstar',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'autumn_harvest_thanksgiving',
    paletteKey: 'baycliff_limestone',
    rarityTier: 4,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'wheatsheaf_festive_hall',
    biomeTags: ['civic_plaza', 'wheat_plains'],
    climateTags: ['golden_autumn', 'temperate'],
    cultureTags: ['kingdom_morningstar', 'burgher_council'],
    sourceEventTags: ['world_event_grand_festival', 'autumn_harvest_convocation'],
    nx: 40, ny: 44, nz: 38,
    stories: 2,
    tags: ['festival', 'town_hall', 'harvest_wheatsheaf', 'civic'],
    lore: '市政厅石柱廊捆扎金黄丰收麦束与彩缎，山墙正中悬丰年木雕徽记，门前台阶两侧摆满南瓜花篮与灯柱。',
    iconMotif: 'wheatsheaf_civic_crest',
    iconPrimaryHex: '#a94f33',
    iconSecondaryHex: '#f4c954',
    sculpt: sculptWheatsheafFestiveHall,
  },
  {
    id: 'c9_blp_pinebough_lantern_waystation',
    name: '松枝暖灯驿站',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'l_wing',
    conditionGrade: 'prosperous_burgher',
    polityId: 'marches_ironthorn',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'winter_hearth_solstice',
    paletteKey: 'whitebirch_timber',
    rarityTier: 3,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'pinebough_lantern_waystation',
    biomeTags: ['highland_pass', 'pine_frontier'],
    climateTags: ['winter_frost', 'snow_hearth'],
    cultureTags: ['marches_ironthorn', 'courier_post_guild'],
    sourceEventTags: ['world_event_grand_festival', 'winter_solstice_truce'],
    nx: 42, ny: 40, nz: 36,
    stories: 2,
    tags: ['festival', 'waystation', 'winter_pinebough', 'warm_lanterns'],
    lore: '冬节松枝与红果花环覆满驿站木门楣，四面窗台点亮防风琥珀油灯，马厩侧棚备齐热汤铜锅与干草垛。',
    iconMotif: 'pinebough_storm_lantern',
    iconPrimaryHex: '#35753c',
    iconSecondaryHex: '#ffe094',
    sculpt: sculptPineboughLanternWaystation,
  },
  {
    id: 'c9_blp_pennant_guild_exchange',
    name: '万国旗商会楼',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'commonwealth_copperanvil',
    blueprintGroup: 'grand_festival_renewal',
    renewalTheme: 'inter_polity_trade_expo',
    paletteKey: 'festival_gilded',
    rarityTier: 4,
    familyId: 'fam_c9_festival_renewal',
    variantId: 'pennant_guild_exchange',
    biomeTags: ['grand_exchange_square', 'harbor_quay'],
    climateTags: ['temperate', 'four_season'],
    cultureTags: ['commonwealth_copperanvil', 'pan_polity_commerce_league'],
    sourceEventTags: ['world_event_grand_festival', 'charter_trade_concord'],
    nx: 40, ny: 46, nz: 38,
    stories: 3,
    tags: ['festival', 'guild_exchange', 'trade_pennants', 'commerce_hall'],
    lore: '三层石木商会大楼檐口斜挑各邦通商三角彩旗，拱窗外挂金穗绒布垂幔，正门设庆典展台与迎客青铜灯。',
    iconMotif: 'guild_pennant_facade',
    iconPrimaryHex: '#344c68',
    iconSecondaryHex: '#b42f39',
    sculpt: sculptPennantGuildExchange,
  },
];

export const RENEWAL_AND_FESTIVAL_ENTRIES = Object.freeze(
  RENEWAL_AND_FESTIVAL_SPECS.map((spec) => createEstateOrRenewalDescriptor(spec))
);
