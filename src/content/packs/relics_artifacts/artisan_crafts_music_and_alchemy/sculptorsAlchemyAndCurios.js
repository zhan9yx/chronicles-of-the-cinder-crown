/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/sculptorsAlchemyAndCurios.js
 * Procedural 3D micro-voxel sculptors and specs for:
 *   - Group 3 (8 items, category: 'relic'): Brewed Elixirs & Enchanted Travel Lanterns
 *   - Group 4 (8 items, category: 'relic'): Astrolabe, Navigation & Naturalist Collector Journals
 */

import {
  ArtisanVoxelGrid,
  MAT_GLOSS,
  MAT_MATTE,
  PALETTE,
} from './artisanVoxelMesher.js';

// ============================================================================
// Group 3 Sculptors: 8 Brewed Elixirs & Enchanted Travel Lanterns
// ============================================================================

function sculptAuroraMendingElixir() {
  const g = new ArtisanVoxelGrid(16, 20, 16, 0.020);
  g.sculptDisplayPlinth(3, 3, 12, 12, PALETTE.walnut, PALETTE.obsidian, PALETTE.brass.base);
  // Thick faceted crystal flask with dual cyan-pink aurora liquid gradient, wax collar & cork
  g.octagonalSlice(8, 8, 3, 5, 4, 4, 0, MAT_GLOSS, PALETTE.auroraPink.dark);
  g.octagonalSlice(8, 8, 6, 8, 4, 4, 0, MAT_GLOSS, PALETTE.auroraPink.light);
  g.octagonalSlice(8, 8, 9, 11, 4, 4, 0, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.octagonalSlice(8, 8, 12, 13, 3, 3, 1, MAT_GLOSS, PALETTE.porcelain.light);
  g.octagonalSlice(8, 8, 14, 15, 2, 2, 0, MAT_GLOSS, PALETTE.brass.base);
  g.box(7, 16, 7, 9, 17, 9, MAT_MATTE, PALETTE.oxhide.light);
  g.box(6, 13, 11, 7, 14, 11, MAT_MATTE, PALETTE.crimson.light);
  g.box(6, 7, 12, 10, 9, 12, MAT_MATTE, PALETTE.parchment.light);
  return g;
}

function sculptClarityManaDraught() {
  const g = new ArtisanVoxelGrid(16, 20, 16, 0.020);
  g.sculptDisplayPlinth(3, 3, 12, 12, PALETTE.ebony, PALETTE.parchment, PALETTE.veinsilver.base);
  // Triple-distilled sapphire mana flask with silver crystal sand bed & Veinsilver neck band
  g.octagonalSlice(8, 8, 3, 4, 4, 4, 0, MAT_GLOSS, PALETTE.veinsilver.light);
  g.octagonalSlice(8, 8, 5, 8, 4, 4, 0, MAT_GLOSS, PALETTE.cobalt.dark);
  g.octagonalSlice(8, 8, 9, 11, 4, 4, 0, MAT_GLOSS, PALETTE.cobalt.light);
  g.octagonalSlice(8, 8, 12, 13, 3, 3, 0, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.octagonalSlice(8, 8, 14, 15, 2, 2, 0, MAT_GLOSS, PALETTE.veinsilver.dark);
  g.box(7, 16, 7, 9, 18, 9, MAT_GLOSS, PALETTE.cyanGlass.base);
  g.box(6, 7, 12, 10, 9, 12, MAT_MATTE, PALETTE.maple.light);
  g.set(8, 8, 12, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptNightvisionCateyeTonic() {
  const g = new ArtisanVoxelGrid(16, 20, 16, 0.020);
  g.sculptDisplayPlinth(3, 3, 12, 12, PALETTE.walnut, PALETTE.ebony, PALETTE.brass.base);
  // Dark light-shielding apothecary bottle with golden-amber body & emerald cat-eye slit window
  g.octagonalSlice(8, 8, 3, 11, 4, 3, 0, MAT_GLOSS, PALETTE.obsidian.base);
  g.box(6, 5, 11, 10, 10, 11, MAT_GLOSS, PALETTE.amber.base);
  g.box(7, 6, 11, 9, 9, 11, MAT_GLOSS, PALETTE.amber.light);
  g.box(8, 6, 11, 8, 9, 11, MAT_GLOSS, PALETTE.jadeMoss.light);
  // Narrow neck + leather cord wrap + wax-sealed stopper
  g.box(7, 12, 7, 9, 15, 9, MAT_GLOSS, PALETTE.obsidian.light);
  g.box(6, 13, 6, 10, 13, 10, MAT_MATTE, PALETTE.oxhide.base);
  g.box(7, 16, 7, 9, 17, 9, MAT_MATTE, PALETTE.emerald.base);
  return g;
}

function sculptFrostwardWarmingCordial() {
  const g = new ArtisanVoxelGrid(18, 18, 14, 0.020);
  // Stoneware base + stitched oxhide hip-flask wrap + glowing spiced orange-amber window & strap
  g.box(4, 0, 4, 13, 2, 9, MAT_MATTE, PALETTE.darkIron.base);
  g.box(3, 2, 4, 14, 7, 9, MAT_MATTE, PALETTE.oxhide.dark);
  g.box(3, 7, 4, 14, 12, 9, MAT_MATTE, PALETTE.oxhide.base);
  // Spiced amber-crimson cordial viewing window on front & back
  g.box(6, 5, 9, 11, 10, 10, MAT_GLOSS, PALETTE.crimson.light);
  g.box(7, 6, 10, 10, 9, 10, MAT_GLOSS, PALETTE.amber.light);
  // Shoulder neck, copper screw cap & side leather buckle loop
  g.box(6, 12, 5, 11, 13, 8, MAT_MATTE, PALETTE.maple.dark);
  g.box(7, 14, 6, 10, 16, 7, MAT_GLOSS, PALETTE.copper.light);
  g.box(8, 16, 6, 9, 17, 7, MAT_GLOSS, PALETTE.gold.light);
  g.box(2, 4, 6, 3, 11, 7, MAT_MATTE, PALETTE.walnut.deep);
  g.set(2, 8, 7, MAT_GLOSS, PALETTE.brass.light);
  return g;
}

function sculptEnchantedStormLantern() {
  const g = new ArtisanVoxelGrid(16, 22, 16, 0.020);
  // Rune-engraved heavy brass base + four corner crash bars + thick glass housing + warm crystal core
  g.octagonalSlice(8, 8, 0, 2, 5, 5, 0, MAT_GLOSS, PALETTE.brass.dark);
  g.octagonalSlice(8, 8, 2, 3, 4, 4, 0, MAT_MATTE, PALETTE.obsidian.base);
  g.set(8, 2, 12, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.set(8, 2, 4, MAT_GLOSS, PALETTE.cyanGlass.light);
  // Glass storm housing (`y = 4..13`) enclosing glowing warm-white & golden crystal wick
  g.octagonalSlice(8, 8, 4, 13, 3, 3, 1, MAT_GLOSS, PALETTE.cyanGlass.base);
  g.box(7, 4, 7, 9, 9, 9, MAT_GLOSS, PALETTE.amber.light);
  g.box(8, 6, 8, 8, 11, 8, MAT_GLOSS, PALETTE.porcelain.light);
  // Four corner brass guard pillars connecting base (`y = 2`) to storm hood (`y = 14`)
  for (const [px, pz] of [[4, 4], [12, 4], [4, 12], [12, 12]]) {
    g.box(px, 2, pz, px, 14, pz, MAT_GLOSS, PALETTE.brass.light);
  }
  // Tiered brass rain hood & top carry bail
  g.octagonalSlice(8, 8, 14, 15, 5, 5, 0, MAT_GLOSS, PALETTE.brass.base);
  g.octagonalSlice(8, 8, 16, 17, 3, 3, 0, MAT_MATTE, PALETTE.copper.dark);
  g.box(6, 17, 8, 6, 20, 8, MAT_GLOSS, PALETTE.gold.light);
  g.box(10, 17, 8, 10, 20, 8, MAT_GLOSS, PALETTE.gold.light);
  g.box(6, 20, 8, 10, 20, 8, MAT_MATTE, PALETTE.oxhide.base);
  return g;
}

function sculptFireflyWickerLantern() {
  const g = new ArtisanVoxelGrid(16, 22, 16, 0.020);
  // Bamboo foot base + octagonal green-bamboo lattice cage + glowing moss cluster + wood handle pole
  g.octagonalSlice(8, 8, 0, 1, 4, 4, 0, MAT_MATTE, PALETTE.walnut.deep);
  g.octagonalSlice(8, 8, 2, 2, 4, 4, 0, MAT_MATTE, PALETTE.emerald.dark);
  // Translucent oiled paper & glowing jade-moss core inside (`y = 3..12`)
  g.octagonalSlice(8, 8, 3, 12, 3, 3, 0, MAT_MATTE, PALETTE.parchment.light);
  g.box(7, 5, 7, 9, 10, 9, MAT_GLOSS, PALETTE.jadeMoss.light);
  g.set(8, 7, 11, MAT_GLOSS, PALETTE.jadeMoss.base);
  g.set(8, 8, 5, MAT_GLOSS, PALETTE.amber.light);
  // Four bamboo ribs framing the lantern + top bamboo cap & wooden hand-carry arch
  for (const [bx, bz] of [[4, 8], [12, 8], [8, 4], [8, 12]]) {
    g.box(bx, 2, bz, bx, 13, bz, MAT_MATTE, PALETTE.emerald.base);
  }
  g.octagonalSlice(8, 8, 13, 14, 4, 4, 0, MAT_MATTE, PALETTE.walnut.base);
  g.box(8, 14, 4, 8, 19, 5, MAT_MATTE, PALETTE.maple.base);
  g.box(8, 18, 5, 8, 19, 12, MAT_MATTE, PALETTE.maple.light);
  g.set(8, 14, 8, MAT_GLOSS, PALETTE.brass.light);
  g.set(8, 18, 12, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptPurifyingCrystalPitcher() {
  const g = new ArtisanVoxelGrid(18, 22, 16, 0.020);
  g.sculptDisplayPlinth(3, 3, 13, 12, PALETTE.walnut, PALETTE.cobalt, PALETTE.brass.base);
  // Lower clear water carafe (`y = 3..9`)
  g.octagonalSlice(8, 8, 3, 9, 4, 4, 0, MAT_GLOSS, PALETTE.cyanGlass.light);
  // Mid-section brass sieve collar (`y = 10`) + charcoal & white-quartz filter bed (`y = 11..13`)
  g.octagonalSlice(8, 8, 10, 10, 4, 4, 0, MAT_GLOSS, PALETTE.brass.base);
  g.octagonalSlice(8, 8, 11, 12, 4, 4, 0, MAT_MATTE, PALETTE.obsidian.base);
  g.octagonalSlice(8, 8, 13, 14, 4, 4, 0, MAT_GLOSS, PALETTE.porcelain.light);
  // Upper intake funnel chamber (`y = 15..18`), pouring lip & sturdy side handle
  g.octagonalSlice(8, 8, 15, 18, 4, 4, 1, MAT_GLOSS, PALETTE.cyanGlass.base);
  g.box(3, 17, 7, 4, 19, 9, MAT_GLOSS, PALETTE.porcelain.base);
  g.box(12, 6, 7, 14, 7, 9, MAT_MATTE, PALETTE.copper.base);
  g.box(14, 7, 7, 15, 16, 9, MAT_MATTE, PALETTE.copper.dark);
  g.box(12, 15, 7, 14, 16, 9, MAT_MATTE, PALETTE.copper.base);
  return g;
}

function sculptPestwardIncenseCasket() {
  const g = new ArtisanVoxelGrid(18, 16, 16, 0.020);
  // Carved mahogany feet + flat square red-copper censer box with cloud-fret vents & mica tray
  g.box(3, 0, 3, 14, 2, 12, MAT_MATTE, PALETTE.mahogany.deep);
  g.box(3, 2, 3, 14, 8, 12, MAT_GLOSS, PALETTE.copper.base);
  g.box(4, 4, 3, 13, 6, 12, MAT_GLOSS, PALETTE.copper.dark);
  // Glowing mica liner, compressed mugwort-camphor cake & openwork brass lattice lid
  g.box(5, 8, 5, 12, 9, 10, MAT_GLOSS, PALETTE.porcelain.base);
  g.box(6, 9, 6, 11, 10, 9, MAT_MATTE, PALETTE.emerald.dark);
  g.set(8, 10, 7, MAT_GLOSS, PALETTE.amber.light);
  g.box(3, 8, 3, 14, 10, 4, MAT_GLOSS, PALETTE.brass.light);
  g.box(3, 8, 11, 14, 10, 12, MAT_GLOSS, PALETTE.brass.light);
  for (let vx = 4; vx <= 13; vx += 2) {
    g.box(vx, 10, 4, vx, 11, 11, MAT_GLOSS, PALETTE.brass.base);
  }
  g.box(8, 11, 7, 9, 13, 8, MAT_GLOSS, PALETTE.jadeMoss.base);
  return g;
}

// ============================================================================
// Group 4 Sculptors: 8 Astrolabe, Navigation & Naturalist Collector Journals
// ============================================================================

function sculptAstralBrassCompass() {
  const g = new ArtisanVoxelGrid(18, 16, 18, 0.020);
  g.sculptDisplayPlinth(2, 2, 15, 15, PALETTE.walnut, PALETTE.cobalt, PALETTE.brass.base);
  // Heavy two-tier brass azimuth housing + 28-mansion dial + magnetized meteorite needle
  g.octagonalSlice(9, 10, 3, 6, 5, 5, 0, MAT_GLOSS, PALETTE.brass.base);
  g.octagonalSlice(9, 10, 7, 7, 4, 4, 0, MAT_MATTE, PALETTE.parchment.light);
  g.box(9, 7, 7, 9, 8, 13, MAT_GLOSS, PALETTE.darkIron.base);
  g.set(9, 8, 13, MAT_GLOSS, PALETTE.crimson.light);
  g.set(9, 8, 10, MAT_GLOSS, PALETTE.gold.light);
  // Hinged open brass cover with crystal window rising at rear (`z = 4..5`)
  g.box(5, 6, 4, 13, 14, 5, MAT_GLOSS, PALETTE.brass.light);
  g.box(6, 8, 5, 12, 13, 5, MAT_GLOSS, PALETTE.cyanGlass.light);
  return g;
}

function sculptBotanicalHerbariumTome() {
  const g = new ArtisanVoxelGrid(20, 12, 16, 0.022);
  // Open thick oxhide-bound folio resting flat with cotton-rag pages, pressed snow-lotus & fern
  g.box(2, 0, 2, 17, 2, 13, MAT_MATTE, PALETTE.oxhide.deep);
  g.box(1, 1, 2, 2, 3, 13, MAT_MATTE, PALETTE.oxhide.base);
  g.box(17, 1, 2, 18, 3, 13, MAT_MATTE, PALETTE.oxhide.base);
  g.set(1, 2, 7, MAT_GLOSS, PALETTE.brass.light);
  g.set(18, 2, 7, MAT_GLOSS, PALETTE.brass.light);
  // Left & right thick cream cotton pages separated by spine gutter at x = 9..10
  g.box(3, 2, 3, 8, 4, 12, MAT_MATTE, PALETTE.parchment.light);
  g.box(11, 2, 3, 16, 4, 12, MAT_MATTE, PALETTE.parchment.base);
  g.box(9, 2, 2, 10, 3, 13, MAT_MATTE, PALETTE.walnut.base);
  // Left page: pressed alpine snow-lotus blossom + silk bookmark ribbon
  g.box(5, 4, 6, 6, 5, 9, MAT_MATTE, PALETTE.emerald.base);
  g.box(4, 5, 8, 7, 5, 10, MAT_GLOSS, PALETTE.porcelain.light);
  g.set(5, 5, 9, MAT_GLOSS, PALETTE.gold.light);
  g.box(9, 3, 1, 10, 4, 4, MAT_MATTE, PALETTE.crimson.light);
  // Right page: luminous glowing fern frond + neat ink annotations
  g.box(13, 4, 5, 14, 5, 10, MAT_GLOSS, PALETTE.jadeMoss.light);
  g.box(12, 4, 4, 15, 4, 4, MAT_MATTE, PALETTE.ebony.base);
  return g;
}

function sculptInsectAmberDisplayCase() {
  const g = new ArtisanVoxelGrid(18, 16, 16, 0.020);
  // Walnut museum display box lined in deep teal-emerald velvet + clear golden amber block
  g.box(2, 0, 3, 15, 3, 12, MAT_MATTE, PALETTE.walnut.deep);
  g.box(3, 3, 4, 14, 4, 11, MAT_MATTE, PALETTE.walnut.light);
  g.box(4, 4, 5, 13, 5, 10, MAT_MATTE, PALETTE.cobalt.dark);
  g.set(2, 2, 3, MAT_GLOSS, PALETTE.brass.light);
  g.set(15, 2, 3, MAT_GLOSS, PALETTE.brass.light);
  g.set(2, 2, 12, MAT_GLOSS, PALETTE.brass.light);
  g.set(15, 2, 12, MAT_GLOSS, PALETTE.brass.light);
  // Exposed deep-teal velvet rim + faceted honey-amber resin block enclosing golden ancient beetle
  g.box(3, 4, 4, 14, 5, 11, MAT_MATTE, PALETTE.cobalt.dark);
  g.octagonalSlice(9, 8, 5, 10, 4, 3, 0, MAT_GLOSS, PALETTE.amber.base);
  g.octagonalSlice(9, 8, 11, 12, 3, 2, 0, MAT_GLOSS, PALETTE.amber.light);
  g.set(9, 12, 8, MAT_GLOSS, PALETTE.emerald.light);
  // Visible golden beetle carapace & spread wing tips on top/front facet
  g.box(8, 8, 10, 10, 10, 11, MAT_GLOSS, PALETTE.gold.light);
  g.set(7, 9, 10, MAT_MATTE, PALETTE.ebony.base);
  g.set(11, 9, 10, MAT_MATTE, PALETTE.ebony.base);
  g.box(7, 3, 12, 10, 4, 13, MAT_GLOSS, PALETTE.veinsilver.base);
  return g;
}

function sculptNauticalBrassSextant() {
  const g = new ArtisanVoxelGrid(18, 18, 14, 0.020);
  // Slotted mahogany cradle base grounded at vy = 0
  g.sculptDisplayPlinth(2, 3, 15, 10, PALETTE.mahogany, PALETTE.emerald, PALETTE.brass.base);
  g.box(5, 3, 6, 7, 5, 7, MAT_MATTE, PALETTE.mahogany.light);
  g.box(11, 3, 6, 13, 5, 7, MAT_MATTE, PALETTE.mahogany.light);
  // Graduated lower brass limb (`y = 5..6`) + A-frame struts meeting at apex (`x = 9, y = 15`)
  g.box(4, 5, 6, 14, 6, 7, MAT_GLOSS, PALETTE.brass.base);
  g.box(4, 5, 8, 14, 5, 8, MAT_GLOSS, PALETTE.veinsilver.light);
  g.stepLine6Connected(5, 6, 6, 9, 15, 6, MAT_GLOSS, PALETTE.brass.light, 0, 1);
  g.stepLine6Connected(13, 6, 6, 9, 15, 6, MAT_GLOSS, PALETTE.brass.light, 0, 1);
  // Pivoting index arm, silvered index mirror at apex, dark sun-filter glass & sighting scope
  g.box(8, 6, 8, 10, 15, 8, MAT_GLOSS, PALETTE.gold.base);
  g.box(8, 15, 5, 10, 16, 8, MAT_GLOSS, PALETTE.veinsilver.base);
  g.box(6, 10, 8, 7, 11, 9, MAT_GLOSS, PALETTE.cobalt.dark);
  g.box(11, 10, 5, 15, 11, 8, MAT_MATTE, PALETTE.ebony.base);
  return g;
}

function sculptVeinProspectorHammer() {
  const g = new ArtisanVoxelGrid(20, 16, 14, 0.020);
  // Heavy ironstone & timber tool rack holding angled tempered-steel prospector hammer
  g.box(2, 0, 3, 17, 2, 10, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 2, 5, 6, 7, 8, MAT_MATTE, PALETTE.walnut.light);
  g.box(13, 2, 5, 15, 9, 8, MAT_MATTE, PALETTE.walnut.light);
  // Sample ore cluster resting on rack base (gold-veined quartz & emerald malachite)
  g.box(8, 2, 7, 11, 4, 9, MAT_MATTE, PALETTE.darkIron.dark);
  g.set(9, 4, 9, MAT_GLOSS, PALETTE.gold.light);
  g.set(10, 3, 9, MAT_GLOSS, PALETTE.emerald.light);
  // White-ash handle with Veinsilver magnetic butt-cap + dual flat/pick high-carbon steel head
  g.stepLine6Connected(3, 6, 6, 15, 10, 6, MAT_MATTE, PALETTE.spruce.light, 0, 1);
  g.box(2, 5, 5, 3, 7, 7, MAT_GLOSS, PALETTE.veinsilver.light);
  g.box(4, 6, 5, 6, 7, 7, MAT_MATTE, PALETTE.oxhide.base);
  g.box(14, 7, 5, 16, 14, 7, MAT_GLOSS, PALETTE.darkIron.light);
  g.box(14, 13, 5, 17, 15, 7, MAT_GLOSS, PALETTE.brass.base);
  g.stepLine6Connected(14, 7, 6, 15, 4, 6, MAT_GLOSS, PALETTE.veinsilver.dark, 0, 0);
  return g;
}

function sculptQuillCrystalInkstand() {
  const g = new ArtisanVoxelGrid(18, 20, 16, 0.020);
  // Chamfered obsidian desk tray with brass border studs
  g.box(2, 0, 3, 15, 2, 12, MAT_MATTE, PALETTE.obsidian.base);
  g.box(3, 2, 4, 14, 2, 11, MAT_MATTE, PALETTE.obsidian.light);
  g.set(2, 1, 3, MAT_GLOSS, PALETTE.brass.light);
  g.set(15, 1, 3, MAT_GLOSS, PALETTE.brass.light);
  g.set(2, 1, 12, MAT_GLOSS, PALETTE.brass.light);
  g.set(15, 1, 12, MAT_GLOSS, PALETTE.brass.light);
  // Left: faceted cut-glass inkwell filled with glossy iron-gall black-blue ink + brass lid
  g.box(4, 3, 5, 8, 7, 10, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.box(5, 3, 6, 7, 6, 9, MAT_GLOSS, PALETTE.cobalt.dark);
  g.box(5, 7, 6, 7, 8, 9, MAT_GLOSS, PALETTE.brass.base);
  // Right: copper pounce sand shaker + angled white goose-quill pen rising from holder
  g.box(10, 3, 5, 13, 7, 8, MAT_GLOSS, PALETTE.copper.base);
  g.box(10, 7, 5, 13, 8, 8, MAT_GLOSS, PALETTE.gold.light);
  g.box(11, 3, 10, 12, 5, 11, MAT_GLOSS, PALETTE.brass.dark);
  g.stepLine6Connected(11, 5, 10, 15, 18, 7, MAT_MATTE, PALETTE.porcelain.light, 0, 0);
  g.box(13, 11, 8, 16, 17, 9, MAT_MATTE, PALETTE.porcelain.base);
  g.set(14, 15, 9, MAT_MATTE, PALETTE.amber.light);
  return g;
}

function sculptSealingWaxStampKit() {
  const g = new ArtisanVoxelGrid(18, 14, 16, 0.020);
  // Compartmentalized walnut box with brass signet stamp, copper melting spoon & vermilion wax sticks
  g.box(2, 0, 3, 15, 4, 12, MAT_MATTE, PALETTE.walnut.deep);
  g.box(3, 2, 4, 14, 3, 11, MAT_MATTE, PALETTE.crimson.dark);
  g.box(8, 2, 4, 8, 4, 11, MAT_MATTE, PALETTE.walnut.light);
  // Left bay: upright turned-rosewood & engraved-brass signet stamp
  g.box(5, 4, 6, 7, 6, 8, MAT_GLOSS, PALETTE.brass.light);
  g.box(5, 6, 6, 7, 11, 8, MAT_MATTE, PALETTE.mahogany.light);
  g.set(6, 11, 7, MAT_GLOSS, PALETTE.gold.light);
  // Right bay: twin vermilion & gold sealing-wax sticks + copper melting spoon
  g.box(10, 4, 5, 11, 5, 10, MAT_GLOSS, PALETTE.crimson.light);
  g.box(12, 4, 5, 13, 5, 10, MAT_GLOSS, PALETTE.amber.light);
  g.box(10, 5, 8, 14, 6, 9, MAT_GLOSS, PALETTE.copper.light);
  // Open rear box lid trimmed in Veinsilver
  g.box(2, 4, 2, 15, 11, 3, MAT_MATTE, PALETTE.walnut.base);
  g.box(4, 6, 3, 13, 9, 3, MAT_MATTE, PALETTE.parchment.light);
  g.set(8, 10, 3, MAT_GLOSS, PALETTE.veinsilver.light);
  return g;
}

function sculptAncientCoinCollectorTray() {
  const g = new ArtisanVoxelGrid(20, 10, 18, 0.020);
  // Brass-cornered mahogany shallow tray lined with crimson velvet & 3x3 ancient gold/silver/bronze coins
  g.box(2, 0, 2, 17, 3, 15, MAT_MATTE, PALETTE.mahogany.deep);
  g.box(3, 2, 3, 16, 3, 14, MAT_MATTE, PALETTE.crimson.base);
  for (const [cx, cz] of [[2, 2], [17, 2], [2, 15], [17, 15]]) {
    g.box(cx, 1, cz, cx, 4, cz, MAT_GLOSS, PALETTE.brass.light);
  }
  // Wooden grid dividers + 9 distinct minted ancient coins (gold, Veinsilver, aged bronze, patinated copper)
  const coinColors = [
    PALETTE.gold.light,
    PALETTE.gold.base,
    PALETTE.veinsilver.light,
    PALETTE.veinsilver.dark,
    PALETTE.brass.base,
    PALETTE.copper.light,
    PALETTE.copper.dark,
    PALETTE.emerald.base,
    PALETTE.amber.light,
  ];
  let idx = 0;
  for (const rowZ of [4, 8, 12]) {
    for (const colX of [4, 9, 14]) {
      g.box(colX, 3, rowZ, colX + 2, 4, rowZ + 1, MAT_GLOSS, coinColors[idx]);
      idx += 1;
    }
  }
  // Tilted back prop stand so the coin tray displays at a readable collector angle
  g.box(5, 3, 2, 14, 6, 3, MAT_MATTE, PALETTE.mahogany.light);
  return g;
}

// ============================================================================
// Exported 16 Specs (Groups 3 & 4)
// ============================================================================

export const ALCHEMY_AND_CURIOS_SPECS = [
  // Group 3: 8 Brewed Elixirs & Enchanted Travel Lanterns (`category: 'relic'`)
  {
    id: 'c8_art_aurora_mending_elixir',
    name: '极光愈合瓶',
    nameEn: 'Aurora Refraction Mending Flask',
    lore: '厚壁多棱水晶瓶内封存浓缩红景天与月露凝液，晃动时液面折出青粉双色极光微芒，拔塞即散清凉草木甜香。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'concord_emerald_bough',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.36,
    declaredPrimitives: 38,
    declaredVertices: 1380,
    tags: ['relics_artifacts', 'c8_artisan', 'alchemy', 'healing_elixir', 'trade_masterwork'],
    sculptFn: sculptAuroraMendingElixir,
    artisanMasterworkMeta: {
      craftProfession: 'alchemical_brewing',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 240,
      regionalDemandPolities: ['concord_emerald_bough', 'marches_ironthorn', 'kingdom_morningstar'],
      collectionSetId: 'set_c8_elixirs_lanterns',
    },
  },
  {
    id: 'c8_art_clarity_mana_draught',
    name: '澄澈回魔剂',
    nameEn: 'Limpid Starleaf Mana Draught',
    lore: '三重蒸馏滤尽杂质的湛蓝魔力药剂，瓶底沉淀细碎银光晶砂，入口微苦回甘并带薄荷冷香，施法者行囊常备硬通货。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'neutral_astral_monastic_order',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.38,
    declaredPrimitives: 38,
    declaredVertices: 1360,
    tags: ['relics_artifacts', 'c8_artisan', 'alchemy', 'mana_draught', 'trade_masterwork'],
    sculptFn: sculptClarityManaDraught,
    artisanMasterworkMeta: {
      craftProfession: 'alchemical_brewing',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 260,
      regionalDemandPolities: ['neutral_astral_monastic_order', 'kingdom_morningstar'],
      collectionSetId: 'set_c8_elixirs_lanterns',
    },
  },
  {
    id: 'c8_art_nightvision_cateye_tonic',
    name: '夜视猫眼液',
    nameEn: 'Amber Cat-Eye Nightvision Tonic',
    lore: '窄颈避光黑玻瓶盛装的金珀色荧光药液，倾斜时中心浮现一抹翠绿折光，气味微辛刺鼻，饮下后暗巷轮廓纤毫毕现。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'neutral_mistfen_apothecary_coven',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.36,
    declaredPrimitives: 36,
    declaredVertices: 1320,
    tags: ['relics_artifacts', 'c8_artisan', 'alchemy', 'nightvision_tonic', 'trade_masterwork'],
    sculptFn: sculptNightvisionCateyeTonic,
    artisanMasterworkMeta: {
      craftProfession: 'alchemical_brewing',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 275,
      regionalDemandPolities: ['neutral_mistfen_apothecary_coven', 'neutral_clockwork_relic_expedition'],
      collectionSetId: 'set_c8_elixirs_lanterns',
    },
  },
  {
    id: 'c8_art_frostward_warming_cordial',
    name: '抗寒暖身露',
    nameEn: 'Spiced Frostward Warming Cordial',
    lore: '陶底裹皮扁壶内精酿肉桂姜根与火绒果烈露，药液呈透亮橙红琥珀光泽，开盖热气伴随浓郁辛香，雪原行商争相囤积。',
    category: 'relic',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'marches_ironthorn',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.14,
    boundsHeight: 0.36,
    declaredPrimitives: 36,
    declaredVertices: 1280,
    tags: ['relics_artifacts', 'c8_artisan', 'alchemy', 'frostward_cordial', 'trade_masterwork'],
    sculptFn: sculptFrostwardWarmingCordial,
    artisanMasterworkMeta: {
      craftProfession: 'alchemical_brewing',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 185,
      regionalDemandPolities: ['marches_ironthorn', 'neutral_steppe_nomad_khanate'],
      collectionSetId: 'set_c8_elixirs_lanterns',
    },
  },
  {
    id: 'c8_art_enchanted_storm_lantern',
    name: '附魔防风灯',
    nameEn: 'Runic Brass Stormproof Lantern',
    lore: '四角黄铜防撞护栏包覆厚玻璃灯罩，底座铭刻恒温微风符文托举暖白晶芯，狂风暴雨中光束依旧稳定不灭。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'kingdom_greyharbor_south',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.42,
    declaredPrimitives: 44,
    declaredVertices: 1620,
    tags: ['relics_artifacts', 'c8_artisan', 'lanternsmith', 'storm_lantern', 'trade_masterwork'],
    sculptFn: sculptEnchantedStormLantern,
    artisanMasterworkMeta: {
      craftProfession: 'runic_lanternsmith',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 390,
      regionalDemandPolities: ['kingdom_greyharbor_south', 'marches_ironthorn', 'neutral_clockwork_relic_expedition'],
      collectionSetId: 'set_c8_elixirs_lanterns',
    },
  },
  {
    id: 'c8_art_firefly_wicker_lantern',
    name: '萤火提灯笼',
    nameEn: 'Glowmoss Bamboo-Frame Hand Lantern',
    lore: '细蔑青竹编出八角透光灯笼架并配木提柄，内悬涂有养分蜜蜡的翠绿萤光苔团，柔光护眼不惊动林间夜栖兽群。',
    category: 'relic',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'concord_emerald_bough',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.40,
    declaredPrimitives: 40,
    declaredVertices: 1440,
    tags: ['relics_artifacts', 'c8_artisan', 'lanternsmith', 'firefly_lantern', 'trade_masterwork'],
    sculptFn: sculptFireflyWickerLantern,
    artisanMasterworkMeta: {
      craftProfession: 'runic_lanternsmith',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 170,
      regionalDemandPolities: ['concord_emerald_bough', 'neutral_mistfen_apothecary_coven'],
      collectionSetId: 'set_c8_elixirs_lanterns',
    },
  },
  {
    id: 'c8_art_purifying_crystal_pitcher',
    name: '净水滤晶壶',
    nameEn: 'Charcoal-Quartz Water Filter Pitcher',
    lore: '上下双层透明玻璃滤水壶，中段铜筛格分层铺满白石英砂与活化木炭粒，沼泽浑水注入片刻即滴落清冽甘泉。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'neutral_mistfen_apothecary_coven',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.40,
    declaredPrimitives: 40,
    declaredVertices: 1480,
    tags: ['relics_artifacts', 'c8_artisan', 'alchemy', 'water_purifier', 'trade_masterwork'],
    sculptFn: sculptPurifyingCrystalPitcher,
    artisanMasterworkMeta: {
      craftProfession: 'alchemical_brewing',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 250,
      regionalDemandPolities: ['neutral_mistfen_apothecary_coven', 'neutral_steppe_nomad_khanate', 'kingdom_greyharbor_south'],
      collectionSetId: 'set_c8_elixirs_lanterns',
    },
  },
  {
    id: 'c8_art_pestward_incense_casket',
    name: '驱虫香薰匣',
    nameEn: 'Hollow-Carved Pestward Censer Box',
    lore: '镂刻云雷气孔的扁方紫铜香薰匣，内置防火云母垫与艾草樟脑压制香饼，点燃后青烟细匀清苦，雨林露营百虫退避。',
    category: 'relic',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'neutral_mistfen_apothecary_coven',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.28,
    declaredPrimitives: 38,
    declaredVertices: 1360,
    tags: ['relics_artifacts', 'c8_artisan', 'alchemy', 'incense_censer', 'trade_masterwork'],
    sculptFn: sculptPestwardIncenseCasket,
    artisanMasterworkMeta: {
      craftProfession: 'alchemical_brewing',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 165,
      regionalDemandPolities: ['neutral_mistfen_apothecary_coven', 'concord_emerald_bough'],
      collectionSetId: 'set_c8_elixirs_lanterns',
    },
  },

  // Group 4: 8 Astrolabe, Navigation & Naturalist Collector Journals (`category: 'relic'`)
  {
    id: 'c8_art_astral_brass_compass',
    name: '星象铜罗盘',
    nameEn: 'Engraved Astral Brass Compass',
    lore: '双层沉甸熟铜方位盘内嵌磁化陨铁指针与二十八宿刻度盘，翻盖镶有防刮水晶镜面，远洋船长与遗迹猎人重金收藏。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'ancient_golden_kingdom',
    polityId: 'neutral_astral_monastic_order',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.18,
    boundsHeight: 0.30,
    declaredPrimitives: 40,
    declaredVertices: 1420,
    tags: ['relics_artifacts', 'c8_artisan', 'navigation', 'astral_compass', 'trade_masterwork'],
    sculptFn: sculptAstralBrassCompass,
    artisanMasterworkMeta: {
      craftProfession: 'cartography_naturalist',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 490,
      regionalDemandPolities: ['neutral_astral_monastic_order', 'kingdom_greyharbor_south', 'neutral_clockwork_relic_expedition'],
      collectionSetId: 'set_c8_astrolabe_naturalist',
    },
  },
  {
    id: 'c8_art_botanical_herbarium_tome',
    name: '植物标本册',
    nameEn: 'Pressed-Flora Herbarium Folio',
    lore: '厚牛皮搭扣硬壳手账夹着吸潮棉纸，平整压制高山雪莲与荧光蕨叶标本，页边附工整墨水产地批注，药师公会上品。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'concord_emerald_bough',
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.18,
    boundsHeight: 0.20,
    declaredPrimitives: 38,
    declaredVertices: 1320,
    tags: ['relics_artifacts', 'c8_artisan', 'naturalist', 'herbarium_folio', 'trade_masterwork'],
    sculptFn: sculptBotanicalHerbariumTome,
    artisanMasterworkMeta: {
      craftProfession: 'cartography_naturalist',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 310,
      regionalDemandPolities: ['concord_emerald_bough', 'neutral_mistfen_apothecary_coven', 'kingdom_morningstar'],
      collectionSetId: 'set_c8_astrolabe_naturalist',
    },
  },
  {
    id: 'c8_art_insect_amber_display_case',
    name: '昆虫琥珀匣',
    nameEn: 'Fossilized Beetle Amber Display Box',
    lore: '衬有深青丝绒的胡桃木展匣内嵌一整块澄黄透明松脂琥珀，内封展翅金甲古虫毫发毕现，博物藏家出价一向慷慨。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'ancient_golden_kingdom',
    polityId: 'concord_emerald_bough',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.28,
    declaredPrimitives: 38,
    declaredVertices: 1360,
    tags: ['relics_artifacts', 'c8_artisan', 'naturalist', 'amber_specimen', 'trade_masterwork'],
    sculptFn: sculptInsectAmberDisplayCase,
    artisanMasterworkMeta: {
      craftProfession: 'cartography_naturalist',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 520,
      regionalDemandPolities: ['kingdom_morningstar', 'concord_emerald_bough', 'neutral_clockwork_relic_expedition'],
      collectionSetId: 'set_c8_astrolabe_naturalist',
    },
  },
  {
    id: 'c8_art_nautical_brass_sextant',
    name: '航海六分仪',
    nameEn: 'Precision Nautical Brass Sextant',
    lore: '扇形刻度铜架装配双组银膜反射镜与深色滤光片，附红木卡槽底座固定，阴晴海面皆可精准测算星辰仰角与纬度。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'kingdom_greyharbor_south',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.14,
    boundsHeight: 0.34,
    declaredPrimitives: 42,
    declaredVertices: 1460,
    tags: ['relics_artifacts', 'c8_artisan', 'navigation', 'nautical_sextant', 'trade_masterwork'],
    sculptFn: sculptNauticalBrassSextant,
    artisanMasterworkMeta: {
      craftProfession: 'cartography_naturalist',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 470,
      regionalDemandPolities: ['kingdom_greyharbor_south', 'neutral_astral_monastic_order'],
      collectionSetId: 'set_c8_astrolabe_naturalist',
    },
  },
  {
    id: 'c8_art_vein_prospector_hammer',
    name: '矿脉勘测锤',
    nameEn: 'Tempered Ore-Vein Prospector Hammer',
    lore: '高碳钢一体锻造的平头尖尾双用地质锤，白蜡木柄尾端嵌有测磁青纹银试片，敲击岩壁听音即可分辨富矿走向。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'commonwealth_copperanvil',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.20,
    boundsHalfD: 0.14,
    boundsHeight: 0.32,
    declaredPrimitives: 40,
    declaredVertices: 1380,
    tags: ['relics_artifacts', 'c8_artisan', 'prospecting', 'geology_hammer', 'trade_masterwork'],
    sculptFn: sculptVeinProspectorHammer,
    artisanMasterworkMeta: {
      craftProfession: 'metallurgy_prospecting',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 285,
      regionalDemandPolities: ['commonwealth_copperanvil', 'marches_ironthorn', 'neutral_clockwork_relic_expedition'],
      collectionSetId: 'set_c8_astrolabe_naturalist',
    },
  },
  {
    id: 'c8_art_quill_crystal_inkstand',
    name: '羽毛墨水台',
    nameEn: 'Goose-Quill & Cut-Glass Inkstand',
    lore: '切角黑曜石托盘上并列防洒水晶墨瓶与吸墨铜砂罐，斜插一支修尖白鹅毛笔，铁胆墨汁色泽乌亮耐水不洇纸。',
    category: 'relic',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.38,
    declaredPrimitives: 38,
    declaredVertices: 1340,
    tags: ['relics_artifacts', 'c8_artisan', 'calligraphy', 'quill_inkstand', 'trade_masterwork'],
    sculptFn: sculptQuillCrystalInkstand,
    artisanMasterworkMeta: {
      craftProfession: 'cartography_naturalist',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 195,
      regionalDemandPolities: ['kingdom_morningstar', 'neutral_astral_monastic_order'],
      collectionSetId: 'set_c8_astrolabe_naturalist',
    },
  },
  {
    id: 'c8_art_sealing_wax_stamp_kit',
    name: '封蜡印章匣',
    nameEn: 'Signet Brass Stamp & Wax Casket',
    lore: '分格木匣内整齐收纳雕纹黄铜火漆印章、熔蜡小铜勺与朱红松香蜡条，盖印边缘挺括油亮，商会契约文书必备。',
    category: 'relic',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.24,
    declaredPrimitives: 38,
    declaredVertices: 1320,
    tags: ['relics_artifacts', 'c8_artisan', 'calligraphy', 'wax_signet_kit', 'trade_masterwork'],
    sculptFn: sculptSealingWaxStampKit,
    artisanMasterworkMeta: {
      craftProfession: 'cartography_naturalist',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 205,
      regionalDemandPolities: ['kingdom_morningstar', 'kingdom_greyharbor_south', 'commonwealth_copperanvil'],
      collectionSetId: 'set_c8_astrolabe_naturalist',
    },
  },
  {
    id: 'c8_art_ancient_coin_collector_tray',
    name: '古币收藏盘',
    nameEn: 'Velvet-Slotted Ancient Coin Tray',
    lore: '镶铜角红木浅盘内铺绯红天鹅绒格槽，按年代陈列九枚古今金银铜铸币，钱文包浆醇厚清晰，古董行商竞价热门。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'ancient_golden_kingdom',
    polityId: 'commonwealth_copperanvil',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.20,
    boundsHalfD: 0.18,
    boundsHeight: 0.16,
    declaredPrimitives: 42,
    declaredVertices: 1440,
    tags: ['relics_artifacts', 'c8_artisan', 'numismatics', 'ancient_coin_tray', 'trade_masterwork'],
    sculptFn: sculptAncientCoinCollectorTray,
    artisanMasterworkMeta: {
      craftProfession: 'cartography_naturalist',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 580,
      regionalDemandPolities: ['commonwealth_copperanvil', 'kingdom_morningstar', 'kingdom_greyharbor_south'],
      collectionSetId: 'set_c8_astrolabe_naturalist',
    },
  },
];
