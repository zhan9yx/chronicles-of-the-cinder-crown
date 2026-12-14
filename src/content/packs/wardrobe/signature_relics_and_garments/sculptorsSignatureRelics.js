/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/sculptorsSignatureRelics.js
 * Procedural 3D micro-voxel sculptors & specifications for the 12 Signature Carved
 * Heirloom Relics (`category: 'relic'`, `rewardCategory: 'armor_relic'`):
 *   - Subgroup 2A (3 items): Carved Signet & Filigree Finger Bands
 *   - Subgroup 2B (3 items): Precision Heirloom Pocket Watches
 *   - Subgroup 2C (3 items): Honor Badges & Charter Emblems
 *   - Subgroup 2D (3 items): Ancient Talismans & Charms
 *
 * Every relic sits on a grounded hardwood-and-velvet display plinth (`bounds.min.y === 0`),
 * exposes >= 10 distinct colors, and maintains 6-BFS 0 floating voxels.
 */

import {
  CH_EMPTY,
  CH_FIXED,
  CH_MATTE_FIXED,
  HW_PALETTE,
  SignatureVoxelGrid,
} from './signatureVoxelMesher.js';

// ============================================================================
// Subgroup 2A Sculptors: 3 Carved Signet & Filigree Finger Bands
// ============================================================================

function sculptVeinsilverSignetBand() {
  const g = new SignatureVoxelGrid(16, 16, 16, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 13, HW_PALETTE.velvetCrimson, HW_PALETTE.velvetCrimsonLight);
  // Upright octagonal Veinsilver signet band set into the velvet cushion slot (`y = 3..12`)
  g.octagonalBand(8, 8, 3, 11, 4, 2, 2, CH_FIXED, HW_PALETTE.veinsilver);
  g.box(6, 5, 7, 10, 9, 9, CH_EMPTY);
  g.box(5, 11, 6, 11, 12, 10, CH_FIXED, HW_PALETTE.veinsilverDark);
  // Flat octagonal signet bezel engraved with wheat crest & fine gold border
  g.box(6, 12, 6, 10, 13, 10, CH_FIXED, HW_PALETTE.starGold);
  g.box(7, 13, 7, 9, 13, 9, CH_FIXED, HW_PALETTE.lapisBlue);
  g.setFixed(8, 13, 8, HW_PALETTE.pearlIvory);
  g.setFixed(7, 3, 12, HW_PALETTE.warmBronze);
  return g;
}

function sculptAmberBeetleBand() {
  const g = new SignatureVoxelGrid(16, 16, 16, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 13, HW_PALETTE.velvetEmerald, HW_PALETTE.forestAmber);
  // Twisted red-gold band shank + bezel-set translucent fossil-amber cabochon enclosing tiny beetle
  g.octagonalBand(8, 8, 3, 10, 4, 2, 2, CH_FIXED, HW_PALETTE.starGold);
  g.box(6, 5, 7, 10, 8, 9, CH_EMPTY);
  g.setFixed(4, 7, 8, HW_PALETTE.warmBronze);
  g.setFixed(12, 7, 8, HW_PALETTE.warmBronze);
  // Honey-amber resin crown (`y = 10..13`) with golden beetle carapace speck inside
  g.box(5, 10, 6, 11, 12, 10, CH_FIXED, HW_PALETTE.amberGem);
  g.box(6, 12, 7, 10, 13, 9, CH_FIXED, HW_PALETTE.amberLight);
  g.setFixed(8, 13, 8, HW_PALETTE.ebonyBase);
  g.setFixed(7, 13, 8, HW_PALETTE.veinsilver);
  return g;
}

function sculptTwinConchGoldBand() {
  const g = new SignatureVoxelGrid(16, 16, 16, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 13, HW_PALETTE.velvetNavy, HW_PALETTE.lapisBlue);
  // Filigree gold band + twin opposing spiral conch crowns studded with pearl & aquamarine
  g.octagonalBand(8, 8, 3, 10, 4, 2, 2, CH_FIXED, HW_PALETTE.agedBrass);
  g.box(6, 5, 7, 10, 8, 9, CH_EMPTY);
  // Left & right stepped conch shells meeting at crown (`y = 10..13`)
  g.box(4, 10, 6, 7, 12, 10, CH_FIXED, HW_PALETTE.starGold);
  g.box(9, 10, 6, 12, 12, 10, CH_FIXED, HW_PALETTE.warmBronze);
  g.box(6, 12, 7, 7, 13, 9, CH_FIXED, HW_PALETTE.pearlIvory);
  g.box(9, 12, 7, 10, 13, 9, CH_FIXED, HW_PALETTE.cyanCrystal);
  g.setFixed(8, 11, 10, HW_PALETTE.moonstoneBlue);
  return g;
}

// ============================================================================
// Subgroup 2B Sculptors: 3 Precision Heirloom Pocket Watches
// ============================================================================

function sculptTidalSilverWatch() {
  const g = new SignatureVoxelGrid(16, 18, 14, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 11, HW_PALETTE.velvetNavy, HW_PALETTE.lapisBlue);
  // Mahogany easel backrest + brushed Veinsilver watch case with blue-white tidal moonphase subdial
  g.box(5, 3, 4, 10, 11, 5, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  g.octagonalBand(8, 7, 4, 12, 4, 2, 0, CH_FIXED, HW_PALETTE.veinsilver);
  g.octagonalBand(8, 8, 5, 11, 3, 1, 0, CH_FIXED, HW_PALETTE.pearlIvory);
  // Tidal moonphase window (`y = 8..10`) + blued hands + top silver bow
  g.box(7, 9, 9, 9, 10, 9, CH_FIXED, HW_PALETTE.moonstoneBlue);
  g.setFixed(8, 10, 9, HW_PALETTE.starGold);
  g.setFixed(8, 7, 9, HW_PALETTE.darkIron);
  g.setFixed(9, 7, 9, HW_PALETTE.cyanCrystal);
  g.box(7, 13, 6, 9, 15, 8, CH_FIXED, HW_PALETTE.veinsilverDark);
  return g;
}

function sculptOpenworkAstralWatch() {
  const g = new SignatureVoxelGrid(16, 18, 14, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 11, HW_PALETTE.velvetCrimson, HW_PALETTE.velvetCrimsonLight);
  g.box(5, 3, 4, 10, 11, 5, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  // Double crystal skeletonized brass case exposing three interlocking star-wheels & ruby pivots
  g.octagonalBand(8, 7, 4, 12, 4, 2, 0, CH_FIXED, HW_PALETTE.agedBrass);
  g.octagonalBand(8, 8, 5, 11, 3, 1, 0, CH_FIXED, HW_PALETTE.cyanCrystal);
  g.box(6, 7, 9, 8, 9, 9, CH_FIXED, HW_PALETTE.starGold);
  g.box(8, 6, 9, 10, 8, 9, CH_FIXED, HW_PALETTE.warmBronze);
  g.setFixed(7, 8, 9, HW_PALETTE.hearthJade);
  g.setFixed(9, 7, 9, HW_PALETTE.veinsilver);
  g.box(7, 13, 6, 9, 15, 8, CH_FIXED, HW_PALETTE.starGold);
  return g;
}

function sculptChimeRepeaterWatch() {
  const g = new SignatureVoxelGrid(16, 18, 14, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 11, HW_PALETTE.velvetEmerald, HW_PALETTE.forestAmber);
  g.box(5, 3, 4, 10, 11, 5, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  // Heavy gold repeater pocket watch with side chime-slider lever & visible twin steel hammers
  g.octagonalBand(8, 7, 4, 12, 4, 2, 0, CH_FIXED, HW_PALETTE.starGold);
  g.octagonalBand(8, 8, 5, 11, 3, 1, 0, CH_FIXED, HW_PALETTE.pearlIvory);
  g.box(6, 6, 9, 7, 7, 9, CH_FIXED, HW_PALETTE.veinsilver);
  g.box(9, 6, 9, 10, 7, 9, CH_FIXED, HW_PALETTE.meteorIron);
  g.setFixed(8, 9, 9, HW_PALETTE.lapisBlue);
  // Side quarter-chime slide trigger on left flank (`x = 3..4, y = 7..9`)
  g.box(3, 7, 6, 4, 9, 8, CH_FIXED, HW_PALETTE.warmBronze);
  g.box(7, 13, 6, 9, 15, 8, CH_FIXED, HW_PALETTE.agedBrass);
  return g;
}

// ============================================================================
// Subgroup 2C Sculptors: 3 Honor Badges & Charter Emblems
// ============================================================================

function sculptPioneerIronBadge() {
  const g = new SignatureVoxelGrid(16, 18, 14, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 11, HW_PALETTE.velvetCrimson, HW_PALETTE.velvetCrimsonLight);
  g.box(5, 3, 4, 10, 11, 5, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  // Heater-shield meteor-iron badge rimmed in brass, embossed with crossed pickaxe & glowing torch
  g.box(4, 5, 6, 11, 13, 8, CH_FIXED, HW_PALETTE.meteorIron);
  g.box(5, 4, 6, 10, 5, 8, CH_FIXED, HW_PALETTE.darkIron);
  g.box(4, 12, 6, 11, 13, 8, CH_FIXED, HW_PALETTE.agedBrass);
  // Embossed pickaxe & torch flame on badge face (`z = 9`)
  g.box(7, 6, 9, 8, 11, 9, CH_FIXED, HW_PALETTE.warmBronze);
  g.box(5, 10, 9, 10, 11, 9, CH_FIXED, HW_PALETTE.veinsilver);
  g.setFixed(8, 12, 9, HW_PALETTE.amberLight);
  g.setFixed(7, 12, 9, HW_PALETTE.hearthJade);
  return g;
}

function sculptFreeportTradeEmblem() {
  const g = new SignatureVoxelGrid(18, 18, 14, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 15, 11, HW_PALETTE.velvetNavy, HW_PALETTE.lapisBlue);
  g.box(6, 3, 4, 11, 11, 5, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  // Eight-pointed cloisonne gold trade-charter emblem with lapis-lazuli balance scale relief
  g.octagonalBand(9, 7, 4, 14, 5, 2, 0, CH_FIXED, HW_PALETTE.starGold);
  g.octagonalBand(9, 8, 5, 13, 4, 1, 0, CH_FIXED, HW_PALETTE.lapisBlue);
  // Golden balance beam & twin weighing pans on front face (`z = 9`)
  g.box(6, 10, 9, 12, 10, 9, CH_FIXED, HW_PALETTE.pearlIvory);
  g.box(9, 7, 9, 9, 12, 9, CH_FIXED, HW_PALETTE.agedBrass);
  g.setFixed(6, 8, 9, HW_PALETTE.amberLight);
  g.setFixed(12, 8, 9, HW_PALETTE.amberLight);
  g.setFixed(9, 12, 9, HW_PALETTE.cyanCrystal);
  return g;
}

function sculptColossusBoneMedal() {
  const g = new SignatureVoxelGrid(16, 18, 14, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 11, HW_PALETTE.velvetEmerald, HW_PALETTE.forestAmber);
  g.box(5, 3, 4, 10, 10, 5, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  // Carved apex-beast tusk fang medal clasped in inscribed red-copper collar + crimson ribbon knot
  g.box(6, 11, 6, 9, 14, 8, CH_MATTE_FIXED, HW_PALETTE.velvetCrimsonLight);
  g.box(5, 9, 6, 10, 11, 8, CH_FIXED, HW_PALETTE.warmBronze);
  g.box(6, 5, 6, 9, 9, 8, CH_FIXED, HW_PALETTE.carvedBone);
  g.box(7, 4, 7, 8, 5, 8, CH_FIXED, HW_PALETTE.pearlIvory);
  g.setFixed(7, 10, 9, HW_PALETTE.starGold);
  g.setFixed(8, 10, 9, HW_PALETTE.veinsilver);
  g.setFixed(7, 7, 9, HW_PALETTE.hearthJade);
  return g;
}

// ============================================================================
// Subgroup 2D Sculptors: 3 Ancient Talismans & Charms
// ============================================================================

function sculptSilvermirrorMoonstone() {
  const g = new SignatureVoxelGrid(16, 18, 14, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 11, HW_PALETTE.velvetNavy, HW_PALETTE.lapisBlue);
  g.box(5, 3, 4, 10, 12, 5, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  // Mirror-polished oval Veinsilver backing + luminous ice-blue moonstone cabochon & gold-silver cord beads
  g.octagonalBand(8, 7, 4, 13, 4, 2, 0, CH_FIXED, HW_PALETTE.veinsilver);
  g.box(6, 6, 8, 10, 11, 9, CH_FIXED, HW_PALETTE.moonstoneBlue);
  g.box(7, 7, 9, 9, 10, 9, CH_FIXED, HW_PALETTE.cyanCrystal);
  g.setFixed(8, 9, 9, HW_PALETTE.pearlIvory);
  // Braided cord bail with alternating gold & dark-silver spacer beads
  g.box(6, 13, 6, 6, 15, 7, CH_FIXED, HW_PALETTE.starGold);
  g.box(10, 13, 6, 10, 15, 7, CH_FIXED, HW_PALETTE.veinsilverDark);
  g.box(6, 15, 6, 10, 15, 7, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  return g;
}

function sculptCopperanvilWarmjade() {
  const g = new SignatureVoxelGrid(16, 18, 14, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 13, 11, HW_PALETTE.velvetEmerald, HW_PALETTE.forestAmber);
  g.box(5, 3, 4, 10, 11, 5, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  // Square geothermal red-jade amulet framed by four fretwork brass corner brackets & braided knot
  g.box(5, 5, 6, 10, 11, 8, CH_FIXED, HW_PALETTE.hearthJade);
  g.box(6, 6, 8, 9, 10, 9, CH_FIXED, HW_PALETTE.amberGem);
  g.setFixed(7, 8, 9, HW_PALETTE.amberLight);
  for (const [cx, cy] of [[4, 4], [11, 4], [4, 11], [11, 11]]) {
    g.box(cx, cy, 6, cx, cy + 1, 8, CH_FIXED, HW_PALETTE.agedBrass);
  }
  g.box(7, 12, 6, 8, 15, 7, CH_MATTE_FIXED, HW_PALETTE.velvetCrimsonLight);
  g.setFixed(7, 13, 8, HW_PALETTE.starGold);
  return g;
}

function sculptFrostgateBonefluteCharm() {
  const g = new SignatureVoxelGrid(18, 16, 14, 0.020);
  g.sculptRelicDisplayPlinth(2, 2, 15, 11, HW_PALETTE.velvetCrimson, HW_PALETTE.velvetCrimsonLight);
  // Twin walnut support cradles holding three-hole runic eagle-bone whistle charm bound in silver
  g.box(5, 3, 6, 6, 7, 8, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  g.box(11, 3, 6, 12, 7, 8, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  g.box(3, 7, 6, 14, 9, 8, CH_FIXED, HW_PALETTE.carvedBone);
  g.box(4, 8, 6, 13, 9, 8, CH_FIXED, HW_PALETTE.pearlIvory);
  // Veinsilver mouthpiece & end cap + three dark sound holes + vermilion lacquer waypoint runes
  g.box(2, 7, 6, 3, 9, 8, CH_FIXED, HW_PALETTE.veinsilver);
  g.box(14, 7, 6, 15, 9, 8, CH_FIXED, HW_PALETTE.veinsilverDark);
  for (const hx of [6, 9, 12]) {
    g.setFixed(hx, 9, 7, HW_PALETTE.ebonyBase);
    g.setFixed(hx, 8, 8, HW_PALETTE.hearthJade);
  }
  g.box(8, 9, 5, 9, 12, 6, CH_FIXED, HW_PALETTE.cyanCrystal);
  return g;
}

// ============================================================================
// Exported 12 Signature Carved Heirloom Relic Specifications
// ============================================================================

export const SIGNATURE_RELIC_SPECS = [
  // Subgroup 2A: 3 Carved Signet & Filigree Finger Bands
  {
    id: 'c9_sig_relic_veinsilver_signet_band',
    name: '青纹印章戒',
    nameEn: 'Veinsilver Crest Signet Band',
    lore: '整块青纹银精雕而成的厚重八角印章戒，戒面阴刻晨星麦穗徽记并镶细金边，安放于深红绒垫木座之上光泽凛然。',
    category: 'relic',
    polityId: 'kingdom_morningstar',
    rarityTier: 3,
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    familyId: 'fam_c9_sig_signet_band',
    biomeTags: ['capital_terrace', 'temperate_highland'],
    cultureTags: ['kingdom_morningstar', 'heraldic_goldsmith'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'signet_band', 'veinsilver'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.28,
    declaredPrimitives: 38,
    declaredVertices: 1360,
    sculptFn: sculptVeinsilverSignetBand,
  },
  {
    id: 'c9_sig_relic_amber_beetle_band',
    name: '琥珀虫指环',
    nameEn: 'Fossil-Amber Gold Finger Band',
    lore: '赤金扭丝戒托稳稳包镶一枚蜜黄透亮古松脂琥珀，琥珀正中凝封展翅微虫，斜光照入时虫翼金斑清晰灵动。',
    category: 'relic',
    polityId: 'concord_emerald_bough',
    rarityTier: 3,
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'ancient_golden_kingdom',
    familyId: 'fam_c9_sig_amber_band',
    biomeTags: ['ancient_woodland', 'mistfen_wetland'],
    cultureTags: ['concord_emerald_bough', 'naturalist_lapidary'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'finger_band', 'fossil_amber'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.28,
    declaredPrimitives: 38,
    declaredVertices: 1340,
    sculptFn: sculptAmberBeetleBand,
  },
  {
    id: 'c9_sig_relic_twin_conch_gold_band',
    name: '双海螺金戒',
    nameEn: 'Twin-Conch Filigree Gold Band',
    lore: '灰港老金匠以细金丝盘出首尾相接的双海螺戒冠，螺口点缀温润白珠与海蓝宝碎粒，寓意远航顺风平安归港。',
    category: 'relic',
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 2,
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    familyId: 'fam_c9_sig_conch_band',
    biomeTags: ['coastal_archipelago', 'pelagic_sea'],
    cultureTags: ['kingdom_greyharbor_south', 'seafarer_heirloom'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'finger_band', 'maritime_gold'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.28,
    declaredPrimitives: 38,
    declaredVertices: 1360,
    sculptFn: sculptTwinConchGoldBand,
  },

  // Subgroup 2B: 3 Precision Heirloom Pocket Watches
  {
    id: 'c9_sig_relic_tidal_silver_watch',
    name: '潮汐银怀表',
    nameEn: 'Tidal-Phase Veinsilver Pocket Watch',
    lore: '青纹银拉丝表壳正面设有蓝白双色潮汐涨落月相小盘，背面镌刻海港经纬刻度，老船长凭它即可推算入港潮时。',
    category: 'relic',
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 3,
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    familyId: 'fam_c9_sig_tidal_watch',
    biomeTags: ['coastal_archipelago', 'tidal_estuary'],
    cultureTags: ['kingdom_greyharbor_south', 'navigator_horology'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'pocket_watch', 'tidal_dial'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.14,
    boundsHeight: 0.32,
    declaredPrimitives: 40,
    declaredVertices: 1420,
    sculptFn: sculptTidalSilverWatch,
  },
  {
    id: 'c9_sig_relic_openwork_astral_watch',
    name: '镂空星铜表',
    nameEn: 'Openwork Astral Brass Chronometer',
    lore: '双面透明水晶表盖完整展露三层咬合黄铜星轮与红宝石轴眼，秒针跳动清脆匀称，乃钟表匠师毕生得意代表作。',
    category: 'relic',
    polityId: 'neutral_clockwork_relic_expedition',
    rarityTier: 4,
    guildRank: 'A',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    familyId: 'fam_c9_sig_astral_chronometer',
    biomeTags: ['deepwell_cavern', 'capital_terrace'],
    cultureTags: ['neutral_clockwork_relic_expedition', 'grand_horology'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'pocket_watch', 'openwork_gears'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.14,
    boundsHeight: 0.32,
    declaredPrimitives: 42,
    declaredVertices: 1460,
    sculptFn: sculptOpenworkAstralWatch,
  },
  {
    id: 'c9_sig_relic_chime_repeater_watch',
    name: '八音报时表',
    nameEn: 'Quarter-Chime Gold Repeater Watch',
    lore: '拨动表侧滑簧即可驱动微型钢锤敲击内圈音簧，按刻钟奏出高低双音清响，夜间无需点灯亦能听音知晓时刻。',
    category: 'relic',
    polityId: 'kingdom_morningstar',
    rarityTier: 3,
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    familyId: 'fam_c9_sig_repeater_watch',
    biomeTags: ['capital_terrace', 'temperate_highland'],
    cultureTags: ['kingdom_morningstar', 'horology_guild'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'pocket_watch', 'chime_repeater'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.14,
    boundsHeight: 0.32,
    declaredPrimitives: 42,
    declaredVertices: 1480,
    sculptFn: sculptChimeRepeaterWatch,
  },

  // Subgroup 2C: 3 Honor Badges & Charter Emblems
  {
    id: 'c9_sig_relic_pioneer_iron_badge',
    name: '先驱铁徽章',
    nameEn: 'Deepwell Pioneer Meteor-Iron Badge',
    lore: '由深井首层采出的陨铁混合黄铜锻压成的盾形胸章，表面浮雕镐锤与火炬纹，背面刻有首批开拓队的编号铭文。',
    category: 'relic',
    polityId: 'neutral_clockwork_relic_expedition',
    rarityTier: 2,
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    familyId: 'fam_c9_sig_pioneer_badge',
    biomeTags: ['deepwell_cavern', 'subterranean_vein'],
    cultureTags: ['neutral_clockwork_relic_expedition', 'delver_vanguard'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'honor_badge', 'deepwell_pioneer'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.14,
    boundsHeight: 0.30,
    declaredPrimitives: 40,
    declaredVertices: 1380,
    sculptFn: sculptPioneerIronBadge,
  },
  {
    id: 'c9_sig_relic_freeport_trade_emblem',
    name: '通商金徽记',
    nameEn: 'Freeport Golden Trade-Charter Emblem',
    lore: '五大商埠联席颁授的掐丝珐琅纯金通行徽记，正中嵌青金石天平浮雕，持此徽记者在各大行会钱庄皆享贵宾礼遇。',
    category: 'relic',
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 4,
    guildRank: 'A',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'ancient_golden_kingdom',
    familyId: 'fam_c9_sig_freeport_emblem',
    biomeTags: ['coastal_archipelago', 'capital_terrace'],
    cultureTags: ['kingdom_greyharbor_south', 'freeport_charter'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'honor_badge', 'trade_charter'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.14,
    boundsHeight: 0.32,
    declaredPrimitives: 42,
    declaredVertices: 1460,
    sculptFn: sculptFreeportTradeEmblem,
  },
  {
    id: 'c9_sig_relic_colossus_bone_medal',
    name: '讨伐巨骨章',
    nameEn: 'Colossus-Hunt Carved Bone Medal',
    lore: '截取荒原巨兽致密獠牙骨芯雕出的獠牙勋章，外箍赤铜铭文束带并坠红绒绶结，见证小队合力讨伐强敌的荣光。',
    category: 'relic',
    polityId: 'neutral_steppe_nomad_khanate',
    rarityTier: 3,
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    familyId: 'fam_c9_sig_colossus_medal',
    biomeTags: ['windswept_steppe', 'subarctic_tundra'],
    cultureTags: ['neutral_steppe_nomad_khanate', 'apex_hunt_trophy'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'honor_badge', 'carved_bone'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.14,
    boundsHeight: 0.30,
    declaredPrimitives: 40,
    declaredVertices: 1380,
    sculptFn: sculptColossusBoneMedal,
  },

  // Subgroup 2D: 3 Ancient Talismans & Charms
  {
    id: 'c9_sig_relic_silvermirror_moonstone',
    name: '银镜月石坠',
    nameEn: 'Silver-Mirror Moonstone Talisman',
    lore: '抛光如镜的青纹银椭圆底托中央镶嵌半透明冰蓝月长石，编绳穿有金银隔珠，转动角度时石心浮现柔和幽蓝晕彩。',
    category: 'relic',
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 3,
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    familyId: 'fam_c9_sig_moonstone_talisman',
    biomeTags: ['starlit_plateau', 'alpine_sanctuary'],
    cultureTags: ['neutral_astral_monastic_order', 'astral_liturgy'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'ancient_talisman', 'moonstone'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.14,
    boundsHeight: 0.32,
    declaredPrimitives: 40,
    declaredVertices: 1420,
    sculptFn: sculptSilvermirrorMoonstone,
  },
  {
    id: 'c9_sig_relic_copperanvil_warmjade',
    name: '赤砧暖玉符',
    nameEn: 'Copperanvil Hearth-Jade Amulet',
    lore: '产自地脉火口旁天然温润赤玉雕成的方形平安佩，四角包镶黄铜回纹护边，贴身佩戴终年微暖，可驱矿洞寒湿。',
    category: 'relic',
    polityId: 'commonwealth_copperanvil',
    rarityTier: 2,
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    familyId: 'fam_c9_sig_warmjade_amulet',
    biomeTags: ['volcanic_foundry', 'subterranean_vein'],
    cultureTags: ['commonwealth_copperanvil', 'hearth_ward'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'ancient_talisman', 'hearth_jade'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.14,
    boundsHeight: 0.32,
    declaredPrimitives: 40,
    declaredVertices: 1400,
    sculptFn: sculptCopperanvilWarmjade,
  },
  {
    id: 'c9_sig_relic_frostgate_boneflute_charm',
    name: '霜关骨笛坠',
    nameEn: 'Frostgate Runic Bone-Whistle Charm',
    lore: '风干雪雕翅骨截制的三孔微型哨坠，管壁阴刻朱漆防迷途路标刻痕并包银口，暴雪迷雾中吹响可穿透数里风声。',
    category: 'relic',
    polityId: 'marches_ironthorn',
    rarityTier: 3,
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    familyId: 'fam_c9_sig_bonewhistle_charm',
    biomeTags: ['subarctic_tundra', 'alpine_pass'],
    cultureTags: ['marches_ironthorn', 'frostgate_warden'],
    tags: ['wardrobe', 'c9_signature', 'heirloom_relic', 'ancient_talisman', 'bone_whistle'],
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.14,
    boundsHeight: 0.28,
    declaredPrimitives: 40,
    declaredVertices: 1380,
    sculptFn: sculptFrostgateBonefluteCharm,
  },
];
