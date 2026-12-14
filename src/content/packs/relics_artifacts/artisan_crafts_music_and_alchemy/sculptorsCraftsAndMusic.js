/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/sculptorsCraftsAndMusic.js
 * Procedural 3D micro-voxel sculptors and specs for:
 *   - Group 1 (8 items, category: 'relic'): Ceramics, Brocade & Horology Fine Crafts
 *   - Group 2 (8 items, category: 'weapon_tool'): Eight Master Musical Instruments
 */

import {
  ArtisanVoxelGrid,
  MAT_GLOSS,
  MAT_MATTE,
  PALETTE,
} from './artisanVoxelMesher.js';

// ============================================================================
// Group 1 Sculptors: 8 Ceramics, Brocade & Horology Fine Crafts
// ============================================================================

function sculptCeladonTwinLugVase() {
  const g = new ArtisanVoxelGrid(16, 22, 16, 0.020);
  g.sculptDisplayPlinth(3, 3, 12, 12, PALETTE.walnut, PALETTE.crimson, PALETTE.brass.base);
  // High-fire celadon belly, shoulder, slender neck, flared lip & twin bronze lug handles
  g.octagonalSlice(8, 8, 3, 5, 3, 3, 0, MAT_GLOSS, PALETTE.celadon.dark);
  g.octagonalSlice(8, 8, 6, 10, 4, 4, 2, MAT_GLOSS, PALETTE.celadon.base);
  g.octagonalSlice(8, 8, 11, 13, 3, 3, 2, MAT_GLOSS, PALETTE.celadon.light);
  g.octagonalSlice(8, 8, 14, 18, 2, 2, 1, MAT_GLOSS, PALETTE.celadon.base);
  g.octagonalSlice(8, 8, 19, 20, 3, 3, 2, MAT_GLOSS, PALETTE.porcelain.light);
  // Crackle glaze accent band + twin bronze lug handles anchored symmetrically
  g.octagonalSlice(8, 8, 9, 9, 4, 4, 1, MAT_GLOSS, PALETTE.celadon.deep);
  g.box(4, 12, 7, 5, 17, 9, MAT_GLOSS, PALETTE.copper.base);
  g.box(11, 12, 7, 12, 17, 9, MAT_GLOSS, PALETTE.copper.base);
  g.set(4, 15, 8, MAT_GLOSS, PALETTE.gold.light);
  g.set(12, 15, 8, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptGoldthreadBrocadeRug() {
  const g = new ArtisanVoxelGrid(20, 18, 14, 0.022);
  // Walnut display rack cradle grounded at vy = 0
  g.box(2, 0, 3, 5, 3, 10, MAT_MATTE, PALETTE.walnut.deep);
  g.box(14, 0, 3, 17, 3, 10, MAT_MATTE, PALETTE.walnut.deep);
  g.box(3, 1, 5, 16, 2, 8, MAT_MATTE, PALETTE.walnut.base);
  g.box(3, 3, 4, 4, 15, 6, MAT_MATTE, PALETTE.walnut.light);
  g.box(15, 3, 4, 16, 15, 6, MAT_MATTE, PALETTE.walnut.light);
  g.box(2, 14, 4, 17, 15, 6, MAT_MATTE, PALETTE.mahogany.base);
  g.set(2, 15, 5, MAT_GLOSS, PALETTE.gold.light);
  g.set(17, 15, 5, MAT_GLOSS, PALETTE.gold.light);
  // Unfurled gold-thread jacquard tapestry sheet cascading down to the front base
  g.box(5, 2, 6, 14, 14, 7, MAT_MATTE, PALETTE.crimson.base);
  g.box(6, 3, 7, 13, 13, 7, MAT_MATTE, PALETTE.crimson.dark);
  for (let vy = 4; vy <= 12; vy += 2) {
    g.box(7, vy, 7, 12, vy, 8, MAT_GLOSS, PALETTE.gold.base);
    g.set(9, vy + 1, 8, MAT_GLOSS, PALETTE.gold.light);
  }
  g.box(5, 2, 7, 14, 2, 9, MAT_GLOSS, PALETTE.amber.light);
  g.box(6, 11, 7, 13, 11, 8, MAT_MATTE, PALETTE.cobalt.base);
  return g;
}

function sculptBrassChimeMusicBox() {
  const g = new ArtisanVoxelGrid(18, 16, 16, 0.020);
  g.sculptDisplayPlinth(2, 2, 15, 13, PALETTE.mahogany, PALETTE.cobalt, PALETTE.gold.base);
  // Engraved brass box body + hinged open lid revealing steel comb & pinned chime bar
  g.box(4, 3, 4, 13, 8, 11, MAT_GLOSS, PALETTE.brass.base);
  g.box(5, 4, 5, 12, 8, 10, MAT_MATTE, PALETTE.walnut.dark);
  // Tempered steel comb & golden chime roller inside open compartment
  g.box(6, 7, 6, 11, 8, 7, MAT_GLOSS, PALETTE.veinsilver.light);
  g.box(6, 7, 8, 11, 9, 9, MAT_GLOSS, PALETTE.gold.light);
  // Raised angled brass lid at rear + side winding key
  g.box(4, 8, 3, 13, 13, 4, MAT_GLOSS, PALETTE.brass.light);
  g.box(5, 9, 4, 12, 12, 4, MAT_MATTE, PALETTE.crimson.base);
  g.box(14, 5, 7, 16, 6, 8, MAT_GLOSS, PALETTE.gold.base);
  g.box(16, 4, 7, 16, 7, 8, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptOpenworkPocketWatch() {
  const g = new ArtisanVoxelGrid(16, 18, 14, 0.020);
  g.sculptDisplayPlinth(2, 2, 13, 11, PALETTE.ebony, PALETTE.crimson, PALETTE.brass.base);
  // Velvet cradle upright back + octagonal openwork brass pocket watch
  g.box(5, 3, 4, 10, 11, 5, MAT_MATTE, PALETTE.walnut.base);
  g.octagonalSlice(8, 7, 4, 12, 4, 2, 0, MAT_GLOSS, PALETTE.brass.base);
  g.octagonalSlice(8, 8, 5, 11, 3, 1, 0, MAT_GLOSS, PALETTE.porcelain.base);
  // Exposed escapement gears, blued hands & top pendant bow
  g.box(7, 7, 9, 9, 9, 9, MAT_GLOSS, PALETTE.gold.light);
  g.set(8, 8, 9, MAT_GLOSS, PALETTE.copper.base);
  g.set(8, 10, 9, MAT_GLOSS, PALETTE.cobalt.dark);
  g.set(9, 8, 9, MAT_GLOSS, PALETTE.cobalt.dark);
  g.box(7, 13, 6, 9, 15, 8, MAT_GLOSS, PALETTE.veinsilver.light);
  return g;
}

function sculptStainedGlazeGoblet() {
  const g = new ArtisanVoxelGrid(16, 20, 16, 0.020);
  g.sculptDisplayPlinth(3, 3, 12, 12, PALETTE.walnut, PALETTE.parchment, PALETTE.brass.base);
  // Faceted glass foot, stem knop, and polychrome cobalt/amber/emerald chalice bowl
  g.octagonalSlice(8, 8, 3, 4, 3, 3, 0, MAT_GLOSS, PALETTE.cyanGlass.dark);
  g.box(7, 5, 7, 9, 9, 9, MAT_GLOSS, PALETTE.gold.base);
  g.octagonalSlice(8, 8, 7, 7, 2, 2, 0, MAT_GLOSS, PALETTE.amber.light);
  g.octagonalSlice(8, 8, 10, 12, 3, 3, 0, MAT_GLOSS, PALETTE.cobalt.base);
  g.octagonalSlice(8, 8, 13, 16, 4, 4, 2, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.octagonalSlice(8, 8, 17, 17, 4, 4, 2, MAT_GLOSS, PALETTE.gold.light);
  // Polychrome mineral glaze mosaic facets on outer bowl
  g.set(4, 14, 8, MAT_GLOSS, PALETTE.amber.base);
  g.set(12, 14, 8, MAT_GLOSS, PALETTE.amber.base);
  g.set(8, 14, 12, MAT_GLOSS, PALETTE.emerald.light);
  g.set(8, 14, 4, MAT_GLOSS, PALETTE.auroraPink.light);
  return g;
}

function sculptCarvedWoodVanityBox() {
  const g = new ArtisanVoxelGrid(18, 16, 16, 0.020);
  // Three-tier walnut vanity casket with carved vine relief lid, pull drawer & Veinsilver hasp
  g.box(2, 0, 3, 15, 2, 12, MAT_MATTE, PALETTE.walnut.deep);
  g.box(3, 2, 4, 14, 9, 11, MAT_MATTE, PALETTE.walnut.base);
  // Slightly pulled-out lower jewelry drawer with crimson velvet & brass pulls
  g.box(4, 3, 11, 13, 5, 13, MAT_MATTE, PALETTE.mahogany.base);
  g.box(5, 5, 11, 12, 5, 12, MAT_MATTE, PALETTE.crimson.light);
  g.set(6, 4, 14, MAT_GLOSS, PALETTE.brass.light);
  g.set(11, 4, 14, MAT_GLOSS, PALETTE.brass.light);
  // Relief-carved vine top lid & Veinsilver lockplate
  g.box(2, 9, 3, 15, 11, 12, MAT_MATTE, PALETTE.walnut.light);
  g.box(4, 11, 5, 13, 12, 10, MAT_MATTE, PALETTE.maple.base);
  g.box(6, 12, 7, 11, 12, 8, MAT_MATTE, PALETTE.emerald.dark);
  g.box(8, 8, 12, 9, 10, 13, MAT_GLOSS, PALETTE.veinsilver.light);
  g.set(8, 7, 12, MAT_GLOSS, PALETTE.veinsilver.dark);
  return g;
}

function sculptFiligreeEnamelPlatter() {
  const g = new ArtisanVoxelGrid(18, 18, 14, 0.020);
  // Carved wooden easel holding upright cloisonne enamel copper platter
  g.box(3, 0, 3, 14, 2, 10, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 2, 8, 6, 5, 10, MAT_MATTE, PALETTE.walnut.base);
  g.box(11, 2, 8, 13, 5, 10, MAT_MATTE, PALETTE.walnut.base);
  g.box(7, 2, 4, 10, 11, 5, MAT_MATTE, PALETTE.walnut.light);
  // Upright octagonal copper-back cloisonne platter with peacock-blue, cinnabar & gold filigree
  g.octagonalSlice(9, 7, 3, 15, 6, 1, 0, MAT_GLOSS, PALETTE.copper.dark);
  g.octagonalSlice(9, 8, 4, 14, 5, 1, 0, MAT_GLOSS, PALETTE.cobalt.base);
  g.box(7, 7, 9, 11, 11, 9, MAT_GLOSS, PALETTE.crimson.light);
  g.box(8, 8, 9, 10, 10, 9, MAT_GLOSS, PALETTE.gold.light);
  g.set(6, 9, 9, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.set(12, 9, 9, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.set(9, 6, 9, MAT_GLOSS, PALETTE.emerald.light);
  g.set(9, 12, 9, MAT_GLOSS, PALETTE.emerald.light);
  return g;
}

function sculptMuttonfatPorcelainPot() {
  const g = new ArtisanVoxelGrid(18, 18, 16, 0.020);
  g.sculptDisplayPlinth(3, 3, 14, 12, PALETTE.ebony, PALETTE.emerald, PALETTE.brass.base);
  // Warm mutton-fat white porcelain teapot body, spout, lid & overhead bail handle
  g.octagonalSlice(9, 8, 3, 4, 3, 3, 0, MAT_GLOSS, PALETTE.porcelain.dark);
  g.octagonalSlice(9, 8, 5, 9, 4, 4, 2, MAT_GLOSS, PALETTE.porcelain.base);
  g.octagonalSlice(9, 8, 10, 11, 3, 3, 0, MAT_GLOSS, PALETTE.porcelain.light);
  g.set(9, 12, 8, MAT_GLOSS, PALETTE.gold.light);
  // Crisp stepped pouring spout on +X and woven-bamboo/brass overhead handle arch
  g.stepLine6Connected(13, 7, 8, 16, 10, 8, MAT_GLOSS, PALETTE.porcelain.light, 0, 0);
  g.box(5, 10, 8, 5, 15, 9, MAT_MATTE, PALETTE.maple.dark);
  g.box(13, 10, 8, 13, 15, 9, MAT_MATTE, PALETTE.maple.dark);
  g.box(5, 15, 8, 13, 16, 9, MAT_MATTE, PALETTE.maple.base);
  g.set(5, 10, 8, MAT_GLOSS, PALETTE.brass.light);
  g.set(13, 10, 8, MAT_GLOSS, PALETTE.brass.light);
  return g;
}

// ============================================================================
// Group 2 Sculptors: 8 Master Musical Instruments (`category: 'weapon_tool'`)
// ============================================================================

function sculptBellowsReedAccordion() {
  const g = new ArtisanVoxelGrid(20, 16, 14, 0.022);
  // Grounded cherrywood left bass frame + right treble keyboard frame + pleated sheepskin bellows
  g.box(2, 0, 3, 5, 13, 10, MAT_MATTE, PALETTE.mahogany.base);
  g.box(14, 0, 3, 17, 13, 10, MAT_MATTE, PALETTE.mahogany.base);
  g.box(2, 0, 3, 17, 1, 10, MAT_MATTE, PALETTE.walnut.deep);
  // Alternating pleated bellows folds between x = 6..13
  for (let vx = 6; vx <= 13; vx += 1) {
    const foldPad = (vx & 1) === 0 ? 0 : 1;
    const tone = (vx & 1) === 0 ? PALETTE.parchment.light : PALETTE.oxhide.base;
    g.box(vx, 1 + foldPad, 4 + foldPad, vx, 12 - foldPad, 9 - foldPad, MAT_MATTE, tone);
  }
  // Ivory treble keys, ebony sharps, brass reed grill & leather hand strap
  for (let vy = 2; vy <= 11; vy += 2) {
    g.box(17, vy, 9, 18, vy, 11, MAT_GLOSS, PALETTE.porcelain.light);
    g.set(17, vy + 1, 10, MAT_MATTE, PALETTE.ebony.base);
  }
  g.box(15, 3, 10, 16, 10, 11, MAT_GLOSS, PALETTE.brass.light);
  g.box(1, 4, 5, 2, 9, 8, MAT_MATTE, PALETTE.oxhide.dark);
  g.set(3, 6, 11, MAT_GLOSS, PALETTE.gold.light);
  g.set(3, 8, 11, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptCarvedWoodFrameHarp() {
  const g = new ArtisanVoxelGrid(18, 24, 14, 0.022);
  // Grounded carved maple pedestal foot, angled soundbox, fluted front pillar & curved neck
  g.box(3, 0, 4, 14, 2, 9, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 2, 5, 13, 3, 8, MAT_MATTE, PALETTE.maple.dark);
  // Front vertical fluted pillar at x = 4..5
  g.box(4, 3, 6, 5, 20, 7, MAT_MATTE, PALETTE.maple.light);
  g.box(4, 19, 5, 6, 21, 8, MAT_GLOSS, PALETTE.gold.base);
  // Angled hollow resonance box rising from (11, 3) to (14, 17)
  g.stepLine6Connected(11, 3, 6, 14, 17, 6, MAT_MATTE, PALETTE.mahogany.base, 1, 1);
  // Top harmonic curve connecting pillar top (5, 20) to soundbox top (14, 17)
  g.stepLine6Connected(5, 20, 6, 14, 17, 6, MAT_MATTE, PALETTE.walnut.light, 0, 1);
  // Brass tuning pins & vertical gut/copper harp chords anchored top-to-bottom
  for (let vx = 7; vx <= 11; vx += 2) {
    g.set(vx, 19, 7, MAT_GLOSS, PALETTE.brass.light);
    const chordColor = vx === 9 ? PALETTE.crimson.light : PALETTE.gold.light;
    g.box(vx, 3, 6, vx, 18, 6, MAT_GLOSS, chordColor);
  }
  return g;
}

function sculptPearwoodBentneckLute() {
  const g = new ArtisanVoxelGrid(16, 24, 16, 0.022);
  // Grounded wooden instrument cradle + pearwood ribbed gourd-bowl lute body & bent pegbox
  g.box(3, 0, 4, 12, 2, 11, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 2, 5, 11, 3, 10, MAT_MATTE, PALETTE.crimson.dark);
  // Ribbed pearwood bowl back (alternating maple/mahogany strips) + spruce soundboard
  g.octagonalSlice(8, 7, 3, 11, 4, 3, 0, MAT_MATTE, PALETTE.mahogany.base);
  g.box(6, 4, 4, 9, 10, 5, MAT_MATTE, PALETTE.maple.base);
  g.octagonalSlice(8, 9, 4, 10, 3, 1, 0, MAT_MATTE, PALETTE.spruce.light);
  // Carved rosette soundhole, ebony bridge, fingerboard neck & angled pegbox
  g.box(7, 7, 10, 9, 8, 10, MAT_GLOSS, PALETTE.gold.base);
  g.box(6, 5, 10, 10, 5, 10, MAT_MATTE, PALETTE.ebony.base);
  g.box(7, 11, 8, 9, 19, 9, MAT_MATTE, PALETTE.ebony.base);
  g.box(8, 5, 10, 8, 19, 10, MAT_GLOSS, PALETTE.veinsilver.light);
  g.stepLine6Connected(8, 19, 8, 8, 22, 5, MAT_MATTE, PALETTE.walnut.base, 1, 0);
  g.set(6, 20, 7, MAT_GLOSS, PALETTE.brass.light);
  g.set(10, 20, 7, MAT_GLOSS, PALETTE.brass.light);
  return g;
}

function sculptOxhideDoubleHeadedDrum() {
  const g = new ArtisanVoxelGrid(18, 18, 18, 0.022);
  // Crossed hardwood drum stand grounded at vy = 0
  g.box(3, 0, 4, 14, 2, 13, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 2, 5, 6, 5, 12, MAT_MATTE, PALETTE.walnut.base);
  g.box(11, 2, 5, 13, 5, 12, MAT_MATTE, PALETTE.walnut.base);
  // Horizontal oak barrel shell oriented along Z (`z = 3..14`) with twin taut oxhide heads
  for (let vz = 4; vz <= 13; vz += 1) {
    const tone = (vz & 1) === 0 ? PALETTE.mahogany.base : PALETTE.mahogany.dark;
    g.octagonalSlice(9, 9, 4, 14, 5, 5, 0, MAT_MATTE, tone);
  }
  // Front & rear taut oiled oxhide drumheads + hemp tension cords & brass lugs
  g.octagonalSlice(9, 14, 5, 13, 4, 1, 0, MAT_MATTE, PALETTE.parchment.light);
  g.octagonalSlice(9, 4, 5, 13, 4, 1, 0, MAT_MATTE, PALETTE.parchment.base);
  g.box(5, 9, 4, 13, 10, 14, MAT_MATTE, PALETTE.amber.base);
  g.set(4, 9, 6, MAT_GLOSS, PALETTE.brass.light);
  g.set(14, 9, 6, MAT_GLOSS, PALETTE.brass.light);
  g.set(4, 9, 12, MAT_GLOSS, PALETTE.brass.light);
  g.set(14, 9, 12, MAT_GLOSS, PALETTE.brass.light);
  g.set(9, 14, 9, MAT_GLOSS, PALETTE.crimson.light);
  return g;
}

function sculptPurpleBambooLongFlute() {
  const g = new ArtisanVoxelGrid(22, 14, 12, 0.020);
  // Carved ebony display stand with twin upright cradles
  g.box(2, 0, 3, 19, 1, 8, MAT_MATTE, PALETTE.ebony.base);
  g.box(5, 1, 5, 7, 8, 6, MAT_MATTE, PALETTE.walnut.base);
  g.box(14, 1, 5, 16, 8, 6, MAT_MATTE, PALETTE.walnut.base);
  g.set(4, 1, 4, MAT_GLOSS, PALETTE.brass.base);
  g.set(17, 1, 4, MAT_GLOSS, PALETTE.brass.base);
  // Aged purple-bamboo flute resting across both cradles with silk bindings, bamboo nodes & jade tassel
  g.box(2, 8, 5, 19, 9, 6, MAT_MATTE, PALETTE.purpleBamboo.base);
  for (const nx of [4, 9, 13, 17]) {
    g.box(nx, 8, 4, nx, 10, 7, MAT_MATTE, PALETTE.purpleBamboo.light);
    g.set(nx + 1, 9, 7, MAT_MATTE, PALETTE.crimson.base);
  }
  // Polished bone mouthpiece at right end + crimson silk & jade tassel hanging down to ebony base
  g.box(19, 8, 5, 20, 9, 6, MAT_GLOSS, PALETTE.porcelain.light);
  g.box(2, 1, 5, 2, 8, 5, MAT_MATTE, PALETTE.crimson.light);
  g.set(2, 4, 5, MAT_GLOSS, PALETTE.emerald.light);
  return g;
}

function sculptBrassCoiledHuntHorn() {
  const g = new ArtisanVoxelGrid(18, 18, 14, 0.020);
  g.sculptDisplayPlinth(3, 3, 14, 10, PALETTE.walnut, PALETTE.emerald, PALETTE.brass.base);
  // Twin walnut support posts holding hammered brass hunting horn loop & flared bell
  g.box(6, 3, 6, 7, 7, 7, MAT_MATTE, PALETTE.walnut.light);
  g.box(11, 3, 6, 12, 8, 7, MAT_MATTE, PALETTE.walnut.light);
  // Stepped square-chamfered brass horn loop + suede leather grip + wide crimson-lined bell
  g.box(5, 7, 6, 12, 8, 7, MAT_GLOSS, PALETTE.brass.base);
  g.box(4, 8, 6, 5, 13, 7, MAT_GLOSS, PALETTE.brass.dark);
  g.box(5, 13, 6, 11, 14, 7, MAT_MATTE, PALETTE.oxhide.base);
  g.box(11, 8, 6, 12, 13, 7, MAT_GLOSS, PALETTE.brass.light);
  // Flared bugle bell opening on +X (`x = 13..16`) & silver mouthpiece on -X (`x = 2..3`)
  g.box(12, 9, 5, 14, 13, 8, MAT_GLOSS, PALETTE.gold.base);
  g.box(15, 8, 4, 16, 14, 9, MAT_GLOSS, PALETTE.gold.light);
  g.box(16, 10, 6, 16, 12, 7, MAT_MATTE, PALETTE.crimson.dark);
  g.box(2, 11, 6, 3, 12, 7, MAT_GLOSS, PALETTE.veinsilver.light);
  return g;
}

function sculptSixChordClassicalGuitar() {
  const g = new ArtisanVoxelGrid(16, 24, 14, 0.022);
  // A-frame wooden floor stand + figure-eight spruce & rosewood classical guitar
  g.box(3, 0, 3, 12, 2, 10, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 2, 4, 11, 3, 9, MAT_MATTE, PALETTE.oxhide.dark);
  // Lower bout (`y = 3..8`) + waist (`y = 9..10`) + upper bout (`y = 11..14`)
  g.octagonalSlice(8, 6, 3, 8, 5, 2, 0, MAT_MATTE, PALETTE.mahogany.dark);
  g.octagonalSlice(8, 6, 9, 10, 3, 2, 0, MAT_MATTE, PALETTE.mahogany.base);
  g.octagonalSlice(8, 6, 11, 14, 4, 2, 0, MAT_MATTE, PALETTE.mahogany.dark);
  // Warm spruce soundboard face at z = 8
  g.box(5, 4, 8, 11, 8, 8, MAT_MATTE, PALETTE.spruce.light);
  g.box(6, 9, 8, 10, 13, 8, MAT_MATTE, PALETTE.spruce.base);
  // Bone saddle bridge, mosaic rosette, ebony fretboard, six silver chords & slotted headstock
  g.box(6, 5, 9, 10, 5, 9, MAT_MATTE, PALETTE.ebony.base);
  g.set(8, 5, 9, MAT_GLOSS, PALETTE.porcelain.light);
  g.box(7, 9, 9, 9, 10, 9, MAT_GLOSS, PALETTE.amber.base);
  g.box(7, 14, 7, 9, 20, 8, MAT_MATTE, PALETTE.ebony.base);
  g.box(8, 6, 9, 8, 20, 9, MAT_GLOSS, PALETTE.veinsilver.light);
  g.box(7, 20, 6, 9, 23, 8, MAT_MATTE, PALETTE.mahogany.light);
  g.set(6, 21, 7, MAT_GLOSS, PALETTE.gold.light);
  g.set(10, 21, 7, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptBrassBarMarimbaFrame() {
  const g = new ArtisanVoxelGrid(22, 14, 16, 0.022);
  // Trapezoidal birchwood resonator frame grounded on four sturdy legs connected by rails
  g.box(2, 0, 3, 4, 8, 12, MAT_MATTE, PALETTE.walnut.deep);
  g.box(17, 0, 4, 19, 8, 11, MAT_MATTE, PALETTE.walnut.deep);
  g.box(4, 1, 5, 17, 2, 10, MAT_MATTE, PALETTE.maple.dark);
  // Resonator box chamber + felt-cushioned support rails spanning under all 8 graduated bars
  g.box(4, 4, 5, 17, 8, 10, MAT_MATTE, PALETTE.maple.base);
  g.box(2, 8, 3, 19, 9, 6, MAT_MATTE, PALETTE.mahogany.base);
  g.box(2, 8, 9, 19, 9, 12, MAT_MATTE, PALETTE.mahogany.base);
  // Eight graduated tuned brass tone-bars from low bass (left) to high treble (right)
  for (let bIdx = 0; bIdx < 8; bIdx += 1) {
    const vx = 3 + bIdx * 2;
    const trim = Math.floor(bIdx / 3);
    const barHex = (bIdx & 1) === 0 ? PALETTE.brass.light : PALETTE.gold.base;
    g.box(vx, 9, 4 + trim, vx, 10, 11 - trim, MAT_GLOSS, barHex);
    g.set(vx, 10, 4 + trim, MAT_GLOSS, PALETTE.veinsilver.light);
  }
  // Pair of felt-tipped birch mallets resting across the lower frame rail
  g.box(6, 2, 3, 13, 2, 4, MAT_MATTE, PALETTE.spruce.light);
  g.box(13, 2, 3, 14, 3, 4, MAT_MATTE, PALETTE.crimson.light);
  return g;
}

// ============================================================================
// Exported 16 Specs (Groups 1 & 2)
// ============================================================================

export const CRAFTS_AND_MUSIC_SPECS = [
  // Group 1: 8 Ceramics, Brocade & Horology Fine Crafts (`category: 'relic'`)
  {
    id: 'c8_art_celadon_twin_lug_vase',
    name: '青釉双耳瓶',
    nameEn: 'Celadon Twin-Lug Kiln Vase',
    lore: '龙泉柴窑以千度松柴猛火烧出的粉青厚釉长颈瓶，双耳穿有暗铜提梁，釉层开片细密温润，深得南港行商追捧。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_greyharbor_south',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.44,
    declaredPrimitives: 38,
    declaredVertices: 1480,
    tags: ['relics_artifacts', 'c8_artisan', 'ceramics', 'celadon_kiln', 'trade_masterwork'],
    sculptFn: sculptCeladonTwinLugVase,
    artisanMasterworkMeta: {
      craftProfession: 'kiln_ceramics',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 260,
      regionalDemandPolities: ['kingdom_greyharbor_south', 'kingdom_morningstar', 'concord_emerald_bough'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_goldthread_brocade_rug',
    name: '金线织锦毯',
    nameEn: 'Gold-Thread Jacquard Tapestry Roll',
    lore: '双经六纬重机织就的羊毛混金线挂毯，卷架配胡桃木底座，几何麦穗纹在斜光下流转暖金光泽，馆藏估价颇丰。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.16,
    boundsHeight: 0.40,
    declaredPrimitives: 42,
    declaredVertices: 1620,
    tags: ['relics_artifacts', 'c8_artisan', 'tapestry', 'goldthread_brocade', 'trade_masterwork'],
    sculptFn: sculptGoldthreadBrocadeRug,
    artisanMasterworkMeta: {
      craftProfession: 'tapestry_weaving',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 420,
      regionalDemandPolities: ['kingdom_morningstar', 'neutral_steppe_nomad_khanate', 'marches_ironthorn'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_brass_chime_music_box',
    name: '铜壳八音盒',
    nameEn: 'Engraved Brass Comb Music Box',
    lore: '黄铜雕花方匣内嵌淬火钢音梳与拨齿滚轴，拧紧侧匙后叮咚奏出清脆旅店小调，机芯咬合精密，旅人常买作伴手礼。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'neutral_clockwork_relic_expedition',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.32,
    declaredPrimitives: 40,
    declaredVertices: 1380,
    tags: ['relics_artifacts', 'c8_artisan', 'horology', 'music_box', 'trade_masterwork'],
    sculptFn: sculptBrassChimeMusicBox,
    artisanMasterworkMeta: {
      craftProfession: 'horology_clockwork',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 310,
      regionalDemandPolities: ['neutral_clockwork_relic_expedition', 'kingdom_morningstar', 'commonwealth_copperanvil'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_openwork_pocket_watch',
    name: '镂空怀表匣',
    nameEn: 'Openwork Escapement Pocket Watch Case',
    lore: '绒布立匣内稳托一枚双盖镂空铜怀表，透过水晶表镜可见擒纵齿轮规律跳动，走时误差极小，钟表行会重金求购。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'neutral_clockwork_relic_expedition',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.14,
    boundsHeight: 0.36,
    declaredPrimitives: 40,
    declaredVertices: 1420,
    tags: ['relics_artifacts', 'c8_artisan', 'horology', 'pocket_watch', 'trade_masterwork'],
    sculptFn: sculptOpenworkPocketWatch,
    artisanMasterworkMeta: {
      craftProfession: 'horology_clockwork',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 540,
      regionalDemandPolities: ['neutral_clockwork_relic_expedition', 'commonwealth_copperanvil', 'kingdom_greyharbor_south'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_stained_glaze_goblet',
    name: '彩绘琉璃盏',
    nameEn: 'Polychrome Blown-Glass Goblet',
    lore: '坩埚高温吹制出的高足多棱琉璃饮盏，外壁点染钴蓝与琥珀色矿物彩釉，盛酒映光时杯壁折出斑斓色影。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.16,
    boundsHalfD: 0.16,
    boundsHeight: 0.40,
    declaredPrimitives: 38,
    declaredVertices: 1440,
    tags: ['relics_artifacts', 'c8_artisan', 'glassware', 'polychrome_goblet', 'trade_masterwork'],
    sculptFn: sculptStainedGlazeGoblet,
    artisanMasterworkMeta: {
      craftProfession: 'glassblowing_enamel',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 280,
      regionalDemandPolities: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_carved_wood_vanity_box',
    name: '浮雕木妆匣',
    nameEn: 'Relief-Carved Walnut Vanity Casket',
    lore: '陈年胡桃木整料挖制的三层首饰妆匣，盒盖浅浮雕藤叶纹并镶青纹银折页锁扣，开合顺滑且带淡淡木蜡清香。',
    category: 'relic',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'concord_emerald_bough',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.28,
    declaredPrimitives: 36,
    declaredVertices: 1260,
    tags: ['relics_artifacts', 'c8_artisan', 'woodcarving', 'vanity_casket', 'trade_masterwork'],
    sculptFn: sculptCarvedWoodVanityBox,
    artisanMasterworkMeta: {
      craftProfession: 'fine_woodcarving',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 190,
      regionalDemandPolities: ['concord_emerald_bough', 'kingdom_morningstar'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_filigree_enamel_platter',
    name: '掐丝珐琅盘',
    nameEn: 'Filigree Cloisonne Enamel Platter',
    lore: '紫铜胎盘面焊缀扁细铜丝勾勒繁花格纹，反复填烧孔雀蓝与朱砂珐琅釉再经炭石打磨，色泽浓郁历久不褪。',
    category: 'relic',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'ancient_golden_kingdom',
    polityId: 'commonwealth_copperanvil',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.14,
    boundsHeight: 0.34,
    declaredPrimitives: 40,
    declaredVertices: 1460,
    tags: ['relics_artifacts', 'c8_artisan', 'cloisonne_enamel', 'copperwork', 'trade_masterwork'],
    sculptFn: sculptFiligreeEnamelPlatter,
    artisanMasterworkMeta: {
      craftProfession: 'glassblowing_enamel',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 460,
      regionalDemandPolities: ['commonwealth_copperanvil', 'kingdom_morningstar', 'neutral_astral_monastic_order'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },
  {
    id: 'c8_art_muttonfat_porcelain_pot',
    name: '羊脂白瓷壶',
    nameEn: 'Warm-White Fine Porcelain Teapot',
    lore: '高岭细泥素烧再施厚白釉入窑慢煨的提梁茶壶，胎质洁白腻滑如凝脂，注水断水利落，名城茶肆掌柜视若珍宝。',
    category: 'relic',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'neutral_astral_monastic_order',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.16,
    boundsHeight: 0.36,
    declaredPrimitives: 38,
    declaredVertices: 1420,
    tags: ['relics_artifacts', 'c8_artisan', 'porcelain', 'teapot', 'trade_masterwork'],
    sculptFn: sculptMuttonfatPorcelainPot,
    artisanMasterworkMeta: {
      craftProfession: 'kiln_ceramics',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 320,
      regionalDemandPolities: ['neutral_astral_monastic_order', 'kingdom_greyharbor_south', 'kingdom_morningstar'],
      collectionSetId: 'set_c8_fine_ceramics_horology',
    },
  },

  // Group 2: 8 Master Musical Instruments (`category: 'weapon_tool'`)
  {
    id: 'c8_art_bellows_reed_accordion',
    name: '风箱手风琴',
    nameEn: 'Folded-Bellows Brass-Reed Accordion',
    lore: '羊皮涂胶折皱风箱两侧装配樱桃木琴框与黄铜簧片排键，推拉之间低音浑厚高音欢快，码头水手酒聚最爱伴奏。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'kingdom_greyharbor_south',
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.22,
    boundsHalfD: 0.15,
    boundsHeight: 0.34,
    declaredPrimitives: 42,
    declaredVertices: 1680,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'accordion', 'playable_tool'],
    sculptFn: sculptBellowsReedAccordion,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 340,
      regionalDemandPolities: ['kingdom_greyharbor_south', 'commonwealth_copperanvil'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'two_hand_bellows_squeeze',
      acousticTimbre: 'warm_brass_free_reed',
      tempoRangeBpm: [76, 152],
      audibleRadiusM: 18,
    },
  },
  {
    id: 'c8_art_carved_wood_frame_harp',
    name: '雕花木竖琴',
    nameEn: 'Carved Maple Pillar Frame Harp',
    lore: '弯曲枫木共鸣箱与雕花前柱构成稳固三角琴身，张紧十六根羊肠与铜缠琴线，拨动时泛音清亮绵长如林间溪流。',
    category: 'weapon_tool',
    guildRank: 'B',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'concord_emerald_bough',
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.20,
    boundsHalfD: 0.15,
    boundsHeight: 0.52,
    declaredPrimitives: 42,
    declaredVertices: 1580,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'frame_harp', 'playable_tool'],
    sculptFn: sculptCarvedWoodFrameHarp,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'grand_artisan_signature',
      tradeBaseValueGp: 480,
      regionalDemandPolities: ['concord_emerald_bough', 'kingdom_morningstar', 'neutral_astral_monastic_order'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'cradled_bilateral_pluck',
      acousticTimbre: 'crystalline_overtone_arp',
      tempoRangeBpm: [54, 128],
      audibleRadiusM: 20,
    },
  },
  {
    id: 'c8_art_pearwood_bentneck_lute',
    name: '梨木鲁特琴',
    nameEn: 'Pearwood Bent-Neck Acoustic Lute',
    lore: '多片深浅梨木拼合出饱满瓜棱背板，面板镂刻花窗音孔并配乌木旋轴，指弹中音温润醇厚，吟游诗人随身必备。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.18,
    boundsHalfD: 0.18,
    boundsHeight: 0.52,
    declaredPrimitives: 40,
    declaredVertices: 1520,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'lute', 'playable_tool'],
    sculptFn: sculptPearwoodBentneckLute,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 290,
      regionalDemandPolities: ['kingdom_morningstar', 'kingdom_greyharbor_south', 'concord_emerald_bough'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'bardic_fret_and_fingerpick',
      acousticTimbre: 'mellow_pearwood_midrange',
      tempoRangeBpm: [68, 144],
      audibleRadiusM: 16,
    },
  },
  {
    id: 'c8_art_oxhide_double_headed_drum',
    name: '牛皮双面鼓',
    nameEn: 'Oxhide Double-Headed March Drum',
    lore: '整段硬柞木掏空作腔，上下蒙紧浸油厚黄牛皮并以麻绳铜耳交错拉紧，掌击鼓心沉稳如雷，敲击鼓边清脆利落。',
    category: 'weapon_tool',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'neutral_steppe_nomad_khanate',
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.20,
    boundsHalfD: 0.20,
    boundsHeight: 0.38,
    declaredPrimitives: 38,
    declaredVertices: 1560,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'percussion_drum', 'playable_tool'],
    sculptFn: sculptOxhideDoubleHeadedDrum,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 210,
      regionalDemandPolities: ['neutral_steppe_nomad_khanate', 'marches_ironthorn'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'two_hand_palm_cadence',
      acousticTimbre: 'deep_resonant_thump',
      tempoRangeBpm: [80, 168],
      audibleRadiusM: 26,
    },
  },
  {
    id: 'c8_art_purple_bamboo_long_flute',
    name: '紫竹长笛箫',
    nameEn: 'Aged Purple-Bamboo Long Flute',
    lore: '挑选阴干五年的老紫竹通节开孔，管身缠扎黑漆丝线防裂并镶白骨吹口，气息吹入时音色幽远圆润且穿透力极强。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'neutral_astral_monastic_order',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.22,
    boundsHalfD: 0.12,
    boundsHeight: 0.26,
    declaredPrimitives: 34,
    declaredVertices: 1180,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'woodwind_flute', 'playable_tool'],
    sculptFn: sculptPurpleBambooLongFlute,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 240,
      regionalDemandPolities: ['neutral_astral_monastic_order', 'concord_emerald_bough'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.R',
      offhandSocket: 'grip.L',
      performancePosture: 'transverse_embouchure_fingering',
      acousticTimbre: 'clear_bamboo_breath_tone',
      tempoRangeBpm: [48, 132],
      audibleRadiusM: 22,
    },
  },
  {
    id: 'c8_art_brass_coiled_hunt_horn',
    name: '黄铜猎号角',
    nameEn: 'Hammered Brass Hunting Bugle Horn',
    lore: '熟黄铜片手工锻打扩口并盘折成便携弯角，握把处缠绕防滑麂皮条，昂首吹奏时铜音高亢嘹亮，可传遍整片林谷。',
    category: 'weapon_tool',
    guildRank: 'D',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'blessed',
    polityId: 'marches_ironthorn',
    voxelSizeMeters: 0.020,
    boundsHalfW: 0.18,
    boundsHalfD: 0.14,
    boundsHeight: 0.34,
    declaredPrimitives: 38,
    declaredVertices: 1360,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'brass_horn', 'playable_tool'],
    sculptFn: sculptBrassCoiledHuntHorn,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'journeyman_prime',
      tradeBaseValueGp: 230,
      regionalDemandPolities: ['marches_ironthorn', 'concord_emerald_bough', 'kingdom_morningstar'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.R',
      offhandSocket: 'grip.L',
      performancePosture: 'one_hand_raised_bugle_call',
      acousticTimbre: 'brilliant_brass_fanfare',
      tempoRangeBpm: [60, 140],
      audibleRadiusM: 34,
    },
  },
  {
    id: 'c8_art_six_chord_classical_guitar',
    name: '六弦古典琴',
    nameEn: 'Spruce-Top Six-Chord Classical Guitar',
    lore: '云杉薄面板搭配玫瑰木侧背板，琴桥以骨鞍传导六根粗细琴线振动，扫拂和弦层次饱满温暖，旅途篝火旁极受欢迎。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'kingdom_morningstar',
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.18,
    boundsHalfD: 0.15,
    boundsHeight: 0.52,
    declaredPrimitives: 42,
    declaredVertices: 1580,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'classical_guitar', 'playable_tool'],
    sculptFn: sculptSixChordClassicalGuitar,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 320,
      regionalDemandPolities: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.L',
      offhandSocket: 'grip.R',
      performancePosture: 'campfire_strum_and_arpeggio',
      acousticTimbre: 'warm_spruce_acoustic_chords',
      tempoRangeBpm: [64, 156],
      audibleRadiusM: 18,
    },
  },
  {
    id: 'c8_art_brass_bar_marimba_frame',
    name: '铜片木琴架',
    nameEn: 'Tuned Brass-Chime Xylophone Stand',
    lore: '梯形桦木共鸣底座上悬排八枚长短递减的精调黄铜音板，附一对软毡小槌，轻敲即发清越金石泛音，余韵悠长。',
    category: 'weapon_tool',
    guildRank: 'C',
    artifactCategory: 'otherworld_hero_keepsake',
    alignmentAspect: 'isekai_hero_relic',
    polityId: 'commonwealth_copperanvil',
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.24,
    boundsHalfD: 0.18,
    boundsHeight: 0.28,
    declaredPrimitives: 46,
    declaredVertices: 1640,
    tags: ['relics_artifacts', 'c8_artisan', 'musical_instrument', 'chime_xylophone', 'playable_tool'],
    sculptFn: sculptBrassBarMarimbaFrame,
    artisanMasterworkMeta: {
      craftProfession: 'luthier_instrument',
      masterworkTier: 'guild_masterwork',
      tradeBaseValueGp: 350,
      regionalDemandPolities: ['commonwealth_copperanvil', 'neutral_clockwork_relic_expedition'],
      collectionSetId: 'set_c8_master_instruments',
    },
    instrumentPlayMeta: {
      gripSocket: 'grip.R',
      offhandSocket: 'grip.L',
      performancePosture: 'dual_mallet_chime_strike',
      acousticTimbre: 'bell_like_brass_percussion',
      tempoRangeBpm: [72, 160],
      audibleRadiusM: 20,
    },
  },
];
