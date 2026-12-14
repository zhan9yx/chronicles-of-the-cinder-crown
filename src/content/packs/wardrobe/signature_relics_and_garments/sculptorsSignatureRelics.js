/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/sculptorsSignatureRelics.js
 * V2 Miniature Micro-Voxel Sculptors & Specifications for the 12 Signature Carved
 * Heirloom Relics (`category: 'relic'`, `rewardCategory: 'armor_relic'`, `voxelSizeMeters: 0.012-0.014m`):
 *   - Subgroup 2A (3 items): Carved Signet & Filigree Finger Bands (shank + claw/bezel-set gems)
 *   - Subgroup 2B (3 items): Precision Heirloom Pocket Watches (dial + hands + bow loop + chain)
 *   - Subgroup 2C (3 items): Honor Badges & Charter Emblems (multi-layer raised heraldic reliefs)
 *   - Subgroup 2D (3 items): Ancient Talismans & Charms (cabochon & carved jade/bone amulets)
 *
 * Every relic rests on a beveled hardwood-and-velvet display plinth (`bounds.min.y === 0`),
 * exposes >= 10 distinct colors, and maintains 6-BFS `floatingVoxels === 0`.
 */

import {
  CH_EMPTY,
  CH_FIXED,
  CH_MATTE_FIXED,
  HW_PALETTE,
  SignatureVoxelGrid,
} from './signatureVoxelMesher.js';

// ============================================================================
// Subgroup 2A Sculptors: 3 Carved Signet & Filigree Finger Bands (0.012m)
// ============================================================================

function sculptVeinsilverSignetBand() {
  const g = new SignatureVoxelGrid(20, 20, 18, 0.012);
  g.sculptRelicDisplayPlinth(2, 2, 17, 15, HW_PALETTE.velvetCrimson, HW_PALETTE.velvetCrimsonLight);
  // Velvet cushion cleft + upright hollow octagonal Veinsilver band shank (`y = 3..13`)
  g.box(6, 3, 8, 13, 3, 9, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  g.octagonalBand(10, 9, 3, 13, 5, 2, 2, CH_FIXED, HW_PALETTE.veinsilver);
  g.box(7, 5, 7, 13, 11, 11, CH_EMPTY);
  // Stepped signet shoulders with dark-silver fluting
  g.box(5, 11, 8, 6, 13, 10, CH_FIXED, HW_PALETTE.veinsilverDark);
  g.box(14, 11, 8, 15, 13, 10, CH_FIXED, HW_PALETTE.veinsilverDark);
  // Raised octagonal signet bezel (`y = 13..16`) with fine gold rim & engraved wheat-crest lapis table
  g.octagonalBand(10, 9, 13, 15, 4, 3, 0, CH_FIXED, HW_PALETTE.starGold);
  g.box(8, 15, 7, 12, 16, 11, CH_FIXED, HW_PALETTE.lapisBlue);
  g.box(10, 16, 8, 10, 16, 10, CH_FIXED, HW_PALETTE.brightGold);
  g.setFixed(9, 16, 9, HW_PALETTE.pearlIvory);
  g.setFixed(11, 16, 9, HW_PALETTE.pearlIvory);
  return g;
}

function sculptAmberBeetleBand() {
  const g = new SignatureVoxelGrid(20, 20, 18, 0.012);
  g.sculptRelicDisplayPlinth(2, 2, 17, 15, HW_PALETTE.velvetEmerald, HW_PALETTE.forestAmber);
  // Twisted red-gold & bronze band shank (`y = 3..12`) with true hollow finger aperture
  g.octagonalBand(10, 9, 3, 12, 5, 2, 2, CH_FIXED, HW_PALETTE.starGold);
  g.box(7, 5, 7, 13, 10, 11, CH_EMPTY);
  for (const vy of [6, 8, 10]) {
    g.setFixed(5, vy, 9, HW_PALETTE.warmBronze);
    g.setFixed(15, vy, 9, HW_PALETTE.warmBronze);
  }
  // Open gallery basket + 4 red-gold claw prongs gripping domed honey-amber cabochon (`y = 12..17`)
  g.octagonalBand(10, 9, 12, 15, 4, 3, 0, CH_FIXED, HW_PALETTE.amberGem);
  g.box(8, 15, 8, 12, 16, 10, CH_FIXED, HW_PALETTE.amberLight);
  for (const [px, pz] of [
    [6, 7],
    [14, 7],
    [6, 11],
    [14, 11],
  ]) {
    g.box(px, 12, pz, px, 16, pz, CH_FIXED, HW_PALETTE.brightGold);
  }
  // Fossilized golden-winged beetle suspended at center of amber crown
  g.box(9, 16, 9, 11, 16, 9, CH_FIXED, HW_PALETTE.ebonyBase);
  g.setFixed(9, 16, 8, HW_PALETTE.veinsilverBright);
  g.setFixed(11, 16, 10, HW_PALETTE.veinsilverBright);
  return g;
}

function sculptTwinConchGoldBand() {
  const g = new SignatureVoxelGrid(20, 20, 18, 0.012);
  g.sculptRelicDisplayPlinth(2, 2, 17, 15, HW_PALETTE.velvetNavy, HW_PALETTE.lapisBlue);
  // Filigree aged-brass & star-gold hollow band shank (`y = 3..12`)
  g.octagonalBand(10, 9, 3, 12, 5, 2, 2, CH_FIXED, HW_PALETTE.agedBrass);
  g.box(7, 5, 7, 13, 10, 11, CH_EMPTY);
  // Opposing left & right stepped spiral conch crowns (`y = 12..16`) cradling pearl & aquamarine gems
  g.box(5, 12, 7, 9, 14, 11, CH_FIXED, HW_PALETTE.starGold);
  g.box(6, 14, 8, 8, 15, 10, CH_FIXED, HW_PALETTE.brightGold);
  g.box(11, 12, 7, 15, 14, 11, CH_FIXED, HW_PALETTE.warmBronze);
  g.box(12, 14, 8, 14, 15, 10, CH_FIXED, HW_PALETTE.starGold);
  // Bezel-set pearl & sea-blue crystal at conch mouths + 4 corner prongs
  g.box(8, 15, 8, 9, 16, 10, CH_FIXED, HW_PALETTE.pearlIvory);
  g.box(11, 15, 8, 12, 16, 10, CH_FIXED, HW_PALETTE.cyanCrystal);
  g.setFixed(10, 14, 11, HW_PALETTE.moonstoneBlue);
  g.setFixed(10, 15, 9, HW_PALETTE.veinsilverBright);
  return g;
}

// ============================================================================
// Subgroup 2B Sculptors: 3 Precision Heirloom Pocket Watches (0.013m)
// ============================================================================

/**
 * Sculpts the shared pocket-watch easel cradle, top winding stem, open bow chain loop,
 * and draped fob chain resting across the front velvet cushion.
 */
function sculptPocketWatchEaselAndChain(g, easelWoodHex, caseMetalHex, chainMetalHex) {
  // Slanted hardwood easel backrest supporting the watch case (`z = 4..6, y = 3..13`)
  g.box(6, 3, 4, 13, 12, 5, CH_MATTE_FIXED, easelWoodHex);
  g.box(7, 3, 6, 12, 5, 7, CH_MATTE_FIXED, easelWoodHex);
  // Octagonal stepped watch case (`cx = 10, cz = 8, y = 4..14`)
  g.octagonalBand(10, 8, 4, 14, 5, 2, 0, CH_FIXED, caseMetalHex);
  // Top winding neck + ridged crown wheel (`y = 15..16`) + open bow loop (`y = 16..19`)
  g.box(9, 15, 7, 11, 16, 9, CH_FIXED, chainMetalHex);
  g.box(8, 16, 8, 12, 19, 8, CH_FIXED, caseMetalHex);
  g.box(9, 17, 8, 11, 18, 8, CH_EMPTY);
  // Draped watch fob chain curving from bow down onto front-right velvet cushion
  g.sculptTaperedSpine(
    [
      { x: 12, y: 17, z: 8, r: 0.6, channel: CH_FIXED, shadeOrHex: chainMetalHex },
      { x: 15, y: 11, z: 9, r: 0.6, channel: CH_FIXED, shadeOrHex: chainMetalHex },
      { x: 15, y: 4, z: 11, r: 0.7, channel: CH_FIXED, shadeOrHex: chainMetalHex },
      { x: 12, y: 3, z: 12, r: 0.7, channel: CH_FIXED, shadeOrHex: HW_PALETTE.starGold },
    ],
    { stepsPerSeg: 8 }
  );
}

function sculptTidalSilverWatch() {
  const g = new SignatureVoxelGrid(20, 22, 16, 0.013);
  g.sculptRelicDisplayPlinth(2, 2, 17, 14, HW_PALETTE.velvetNavy, HW_PALETTE.velvetNavyLight);
  sculptPocketWatchEaselAndChain(g, HW_PALETTE.mahoganyBase, HW_PALETTE.veinsilver, HW_PALETTE.veinsilverDark);
  // Recessed ivory enamel dial face (`z = 10`) + raised silver bezel rim
  g.octagonalBand(10, 9, 5, 13, 4, 1, 0, CH_FIXED, HW_PALETTE.pearlIvory);
  // Upper blue-and-gold tidal moonphase subdial + perpendicular blued-steel hour & minute hands
  g.box(9, 10, 10, 11, 11, 10, CH_FIXED, HW_PALETTE.lapisBlue);
  g.setFixed(10, 11, 10, HW_PALETTE.brightGold);
  // Center pinion + minute hand (+Y/+X) + hour hand (-X) + small seconds subdial
  g.box(10, 9, 10, 10, 12, 10, CH_FIXED, HW_PALETTE.darkIron);
  g.box(8, 9, 10, 10, 9, 10, CH_FIXED, HW_PALETTE.darkIron);
  g.setFixed(10, 6, 10, HW_PALETTE.cyanCrystal);
  return g;
}

function sculptOpenworkAstralWatch() {
  const g = new SignatureVoxelGrid(20, 22, 16, 0.013);
  g.sculptRelicDisplayPlinth(2, 2, 17, 14, HW_PALETTE.velvetCrimson, HW_PALETTE.velvetCrimsonLight);
  sculptPocketWatchEaselAndChain(g, HW_PALETTE.ebonyBase, HW_PALETTE.agedBrass, HW_PALETTE.starGold);
  // Translucent cyan-crystal skeleton dial window (`z = 10`) revealing 3 interlocking gear wheels
  g.octagonalBand(10, 9, 5, 13, 4, 1, 0, CH_FIXED, HW_PALETTE.cyanCrystal);
  g.box(7, 9, 10, 9, 11, 10, CH_FIXED, HW_PALETTE.starGold);
  g.box(10, 7, 10, 12, 9, 10, CH_FIXED, HW_PALETTE.warmBronze);
  g.box(8, 6, 10, 10, 8, 10, CH_FIXED, HW_PALETTE.brightGold);
  // Ruby jewel pivot bearings + veinsilver hands
  g.setFixed(8, 10, 10, HW_PALETTE.hearthJade);
  g.setFixed(11, 8, 10, HW_PALETTE.hearthJade);
  g.box(10, 9, 10, 12, 11, 10, CH_FIXED, HW_PALETTE.veinsilverBright);
  return g;
}

function sculptChimeRepeaterWatch() {
  const g = new SignatureVoxelGrid(20, 22, 16, 0.013);
  g.sculptRelicDisplayPlinth(2, 2, 17, 14, HW_PALETTE.velvetEmerald, HW_PALETTE.forestAmber);
  sculptPocketWatchEaselAndChain(g, HW_PALETTE.mahoganyBase, HW_PALETTE.starGold, HW_PALETTE.agedBrass);
  // Ivory dial (`z = 10`) with lower cutaway aperture showing twin polished steel chime hammers
  g.octagonalBand(10, 9, 5, 13, 4, 1, 0, CH_FIXED, HW_PALETTE.pearlIvory);
  g.box(8, 6, 10, 9, 7, 10, CH_FIXED, HW_PALETTE.veinsilverBright);
  g.box(11, 6, 10, 12, 7, 10, CH_FIXED, HW_PALETTE.meteorIron);
  // Blued-steel hands + lapis 12-o'clock index + left-flank quarter-repeater slide lever (`x = 4..5`)
  g.box(10, 9, 10, 10, 12, 10, CH_FIXED, HW_PALETTE.lapisBlue);
  g.box(10, 9, 10, 12, 9, 10, CH_FIXED, HW_PALETTE.darkIron);
  g.box(4, 8, 7, 5, 11, 9, CH_FIXED, HW_PALETTE.redCopper);
  return g;
}

// ============================================================================
// Subgroup 2C Sculptors: 3 Honor Badges & Charter Emblems (0.013m)
// ============================================================================

function sculptPioneerIronBadge() {
  const g = new SignatureVoxelGrid(20, 20, 16, 0.013);
  g.sculptRelicDisplayPlinth(2, 2, 17, 14, HW_PALETTE.velvetCrimson, HW_PALETTE.velvetCrimsonLight);
  g.box(6, 3, 4, 13, 12, 5, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  // Tapered meteor-iron heater shield (`y = 4..15`) framed by riveted aged-brass border
  g.box(8, 4, 6, 11, 5, 8, CH_FIXED, HW_PALETTE.darkIron);
  g.box(6, 6, 6, 13, 8, 8, CH_FIXED, HW_PALETTE.meteorIron);
  g.box(5, 9, 6, 14, 14, 8, CH_FIXED, HW_PALETTE.meteorIron);
  g.box(5, 14, 6, 14, 15, 8, CH_FIXED, HW_PALETTE.agedBrass);
  // Raised 3D relief on shield face (`z = 9..10`): crossed miner pickaxe & glowing amber torch
  g.box(9, 6, 9, 10, 13, 9, CH_FIXED, HW_PALETTE.warmBronze);
  g.box(6, 11, 9, 13, 12, 9, CH_FIXED, HW_PALETTE.veinsilver);
  g.setFixed(6, 10, 9, HW_PALETTE.veinsilverDark);
  g.setFixed(13, 10, 9, HW_PALETTE.veinsilverDark);
  g.box(9, 13, 9, 10, 14, 10, CH_FIXED, HW_PALETTE.amberLight);
  g.setFixed(10, 15, 10, HW_PALETTE.hearthJade);
  return g;
}

function sculptFreeportTradeEmblem() {
  const g = new SignatureVoxelGrid(20, 20, 16, 0.013);
  g.sculptRelicDisplayPlinth(2, 2, 17, 14, HW_PALETTE.velvetNavy, HW_PALETTE.velvetNavyLight);
  g.box(6, 3, 4, 13, 13, 5, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  // Eight-pointed cloisonne gold starburst (`cx = 10, y = 4..16`) with cardinal & diagonal rays
  g.octagonalBand(10, 7, 5, 15, 5, 2, 0, CH_FIXED, HW_PALETTE.starGold);
  g.box(9, 15, 7, 11, 17, 8, CH_FIXED, HW_PALETTE.brightGold);
  g.box(4, 9, 7, 5, 11, 8, CH_FIXED, HW_PALETTE.brightGold);
  g.box(15, 9, 7, 16, 11, 8, CH_FIXED, HW_PALETTE.brightGold);
  // Deep lapis-lazuli enamel medallion field (`z = 9`) + raised balance-scale relief (`z = 10`)
  g.octagonalBand(10, 8, 6, 14, 4, 1, 0, CH_FIXED, HW_PALETTE.lapisBlue);
  g.box(10, 7, 10, 10, 13, 10, CH_FIXED, HW_PALETTE.agedBrass);
  g.box(7, 11, 10, 13, 11, 10, CH_FIXED, HW_PALETTE.pearlIvory);
  g.box(6, 8, 10, 8, 9, 10, CH_FIXED, HW_PALETTE.amberLight);
  g.box(12, 8, 10, 14, 9, 10, CH_FIXED, HW_PALETTE.amberLight);
  g.setFixed(10, 13, 10, HW_PALETTE.cyanCrystal);
  return g;
}

function sculptColossusBoneMedal() {
  const g = new SignatureVoxelGrid(20, 20, 16, 0.013);
  g.sculptRelicDisplayPlinth(2, 2, 17, 14, HW_PALETTE.velvetEmerald, HW_PALETTE.forestAmber);
  g.box(6, 3, 4, 13, 13, 5, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  // Top pleated crimson silk suspension ribbon & gold pin bar (`y = 13..17`)
  g.box(6, 16, 6, 13, 17, 8, CH_FIXED, HW_PALETTE.agedBrass);
  g.box(7, 13, 6, 12, 16, 8, CH_MATTE_FIXED, HW_PALETTE.velvetCrimsonLight);
  g.box(8, 13, 8, 11, 15, 8, CH_MATTE_FIXED, HW_PALETTE.velvetCrimson);
  // Inscribed red-copper collar (`y = 10..12`) clasping curved carved colossus tusk fang (`y = 4..10`)
  g.box(6, 10, 6, 13, 12, 9, CH_FIXED, HW_PALETTE.redCopper);
  g.setFixed(8, 11, 9, HW_PALETTE.starGold);
  g.setFixed(11, 11, 9, HW_PALETTE.veinsilver);
  g.sculptTaperedSpine(
    [
      { x: 9.5, y: 10, z: 7.5, rx: 2.6, ry: 1.4, rz: 1.6, channel: CH_FIXED, shadeOrHex: HW_PALETTE.carvedBone },
      { x: 10.0, y: 7, z: 8.2, rx: 1.9, ry: 1.4, rz: 1.4, channel: CH_FIXED, shadeOrHex: HW_PALETTE.pearlIvory },
      { x: 11.2, y: 4, z: 9.0, rx: 1.0, ry: 1.0, rz: 1.0, channel: CH_FIXED, shadeOrHex: HW_PALETTE.pearlIvory },
    ],
    { stepsPerSeg: 8 }
  );
  g.setFixed(10, 8, 9, HW_PALETTE.hearthJade);
  return g;
}

// ============================================================================
// Subgroup 2D Sculptors: 3 Ancient Talismans & Charms (0.013m)
// ============================================================================

function sculptSilvermirrorMoonstone() {
  const g = new SignatureVoxelGrid(20, 22, 16, 0.013);
  g.sculptRelicDisplayPlinth(2, 2, 17, 14, HW_PALETTE.velvetNavy, HW_PALETTE.velvetNavyLight);
  g.box(6, 3, 4, 13, 14, 5, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  // Mirror-polished oval Veinsilver backing plate (`y = 4..14`) with filigree silver prongs
  g.octagonalBand(10, 7, 4, 14, 5, 2, 0, CH_FIXED, HW_PALETTE.veinsilver);
  g.octagonalBand(10, 8, 5, 13, 4, 1, 0, CH_FIXED, HW_PALETTE.veinsilverBright);
  // Domed translucent ice-blue moonstone cabochon (`z = 9..10`) with shimmering cyan-ivory core
  g.box(7, 6, 9, 13, 12, 9, CH_FIXED, HW_PALETTE.moonstoneBlue);
  g.box(8, 7, 10, 12, 11, 10, CH_FIXED, HW_PALETTE.cyanCrystal);
  g.box(9, 9, 10, 11, 10, 10, CH_FIXED, HW_PALETTE.pearlIvory);
  // Braided cord bail (`y = 14..18`) threaded with alternating gold & dark-silver spacer beads
  g.box(7, 14, 6, 7, 17, 7, CH_FIXED, HW_PALETTE.starGold);
  g.box(13, 14, 6, 13, 17, 7, CH_FIXED, HW_PALETTE.veinsilverDark);
  g.box(7, 17, 6, 13, 18, 7, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  g.setFixed(10, 18, 7, HW_PALETTE.brightGold);
  return g;
}

function sculptCopperanvilWarmjade() {
  const g = new SignatureVoxelGrid(20, 22, 16, 0.013);
  g.sculptRelicDisplayPlinth(2, 2, 17, 14, HW_PALETTE.velvetEmerald, HW_PALETTE.forestAmber);
  g.box(6, 3, 4, 13, 13, 5, CH_MATTE_FIXED, HW_PALETTE.ebonyBase);
  // Carved geothermal hearth-jade tablet (`x = 6..13, y = 5..12`) with center auspicious window
  g.box(6, 5, 6, 13, 12, 8, CH_FIXED, HW_PALETTE.hearthJade);
  g.box(7, 6, 8, 12, 11, 9, CH_FIXED, HW_PALETTE.amberGem);
  g.box(9, 8, 6, 10, 9, 9, CH_EMPTY);
  g.setFixed(8, 10, 9, HW_PALETTE.amberLight);
  g.setFixed(11, 7, 9, HW_PALETTE.hearthJadeDeep);
  // Four fretwork aged-brass corner brackets clasping the jade tablet
  for (const [cx, cy] of [
    [5, 4],
    [13, 4],
    [5, 11],
    [13, 11],
  ]) {
    g.box(cx, cy, 6, cx + 1, cy + 2, 9, CH_FIXED, HW_PALETTE.agedBrass);
  }
  // Crimson mystic knot bail (`y = 13..18`) with golden bead clasp
  g.box(8, 13, 6, 11, 17, 7, CH_MATTE_FIXED, HW_PALETTE.velvetCrimsonLight);
  g.box(7, 15, 6, 12, 16, 7, CH_MATTE_FIXED, HW_PALETTE.velvetCrimson);
  g.box(9, 14, 8, 10, 15, 8, CH_FIXED, HW_PALETTE.starGold);
  return g;
}

function sculptFrostgateBonefluteCharm() {
  const g = new SignatureVoxelGrid(22, 18, 16, 0.013);
  g.sculptRelicDisplayPlinth(2, 2, 19, 13, HW_PALETTE.velvetCrimson, HW_PALETTE.velvetCrimsonLight);
  // Twin carved mahogany display cradles (`x = 6..7` & `x = 14..15`, `y = 3..8`)
  g.box(6, 3, 6, 7, 8, 9, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  g.box(14, 3, 6, 15, 8, 9, CH_MATTE_FIXED, HW_PALETTE.mahoganyBase);
  // Tapered eagle-bone whistle body (`x = 3..18, y = 8..11`) with Veinsilver mouthpiece & end cap
  g.box(4, 8, 6, 17, 11, 9, CH_FIXED, HW_PALETTE.carvedBone);
  g.box(5, 9, 6, 16, 11, 9, CH_FIXED, HW_PALETTE.pearlIvory);
  g.box(2, 8, 7, 4, 10, 8, CH_FIXED, HW_PALETTE.veinsilverBright);
  g.box(17, 8, 6, 19, 11, 9, CH_FIXED, HW_PALETTE.veinsilverDark);
  // Carved fipple window, three dark finger holes, and vermilion waypoint rune inlays
  g.box(5, 11, 7, 6, 11, 8, CH_FIXED, HW_PALETTE.ebonyBase);
  for (const hx of [8, 11, 14]) {
    g.setFixed(hx, 11, 7, HW_PALETTE.ebonyBase);
    g.setFixed(hx, 10, 9, HW_PALETTE.hearthJade);
  }
  // Silver suspension collar & cyan-crystal frost-ward charm drop
  g.box(10, 8, 5, 11, 13, 6, CH_FIXED, HW_PALETTE.agedBrass);
  g.box(10, 12, 4, 11, 14, 5, CH_FIXED, HW_PALETTE.cyanCrystal);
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
    voxelSizeMeters: 0.012,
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
    voxelSizeMeters: 0.012,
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
    voxelSizeMeters: 0.012,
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
    voxelSizeMeters: 0.013,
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
    voxelSizeMeters: 0.013,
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
    voxelSizeMeters: 0.013,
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
    voxelSizeMeters: 0.013,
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
    voxelSizeMeters: 0.013,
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
    voxelSizeMeters: 0.013,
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
    voxelSizeMeters: 0.013,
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
    voxelSizeMeters: 0.013,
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
    voxelSizeMeters: 0.013,
    sculptFn: sculptFrostgateBonefluteCharm,
  },
];
