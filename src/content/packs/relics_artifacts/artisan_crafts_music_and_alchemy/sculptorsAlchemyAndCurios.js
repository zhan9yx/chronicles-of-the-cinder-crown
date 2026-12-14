/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/sculptorsAlchemyAndCurios.js
 * V2 Sculpted Micro-Voxel & Baked-AO Sculptors and Specs for:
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
  const g = new ArtisanVoxelGrid(22, 26, 22, 0.015);
  g.sculptDisplayPlinth(4, 4, 17, 17, PALETTE.walnut, PALETTE.obsidian, PALETTE.brass.base);
  // Solid lower faceted crystal flask (`wallThick = 0` so 100% 6-connected!) with aurora gradient & hollow upper lip
  g.sculptProfileStack(11, 11, [
    [4, 5, 4, 4, 0, MAT_GLOSS, PALETTE.auroraPink.deep],
    [6, 8, 5, 5, 0, MAT_GLOSS, PALETTE.auroraPink.base],
    [9, 11, 5, 5, 0, MAT_GLOSS, PALETTE.auroraPink.light],
    [12, 14, 5, 5, 0, MAT_GLOSS, PALETTE.cyanGlass.light],
    [15, 16, 4, 4, 0, MAT_GLOSS, PALETTE.porcelain.light],
    [17, 18, 3, 3, 0, MAT_GLOSS, PALETTE.brass.base],
    [19, 20, 3, 3, 1, MAT_GLOSS, PALETTE.cyanGlass.base],
  ]);
  // External helical glass distillation condenser coil anchored into flask belly & brass collar
  g.sculptCurvedSpine(
    [
      { x: 15, y: 7, z: 11, r: 0.7 },
      { x: 16, y: 10, z: 15, r: 0.7 },
      { x: 11, y: 12, z: 17, r: 0.7 },
      { x: 6, y: 14, z: 14, r: 0.7 },
      { x: 7, y: 16, z: 10, r: 0.7 },
      { x: 10, y: 18, z: 10, r: 0.7 },
    ],
    [PALETTE.cyanGlass.light, PALETTE.auroraPink.light, PALETTE.gold.light],
    MAT_GLOSS
  );
  // Cork stopper, faceted aurora crystal crown (`y = 20..23`), parchment tag & crimson wax seal
  g.box(10, 20, 10, 12, 21, 12, MAT_MATTE, PALETTE.oxhide.light);
  g.box(10, 22, 10, 12, 24, 12, MAT_GLOSS, PALETTE.auroraPink.light);
  g.box(8, 8, 16, 14, 10, 16, MAT_MATTE, PALETTE.parchment.light);
  g.box(13, 15, 15, 14, 16, 16, MAT_MATTE, PALETTE.crimson.light);
  return g;
}

function sculptClarityManaDraught() {
  const g = new ArtisanVoxelGrid(20, 26, 20, 0.015);
  g.sculptDisplayPlinth(3, 3, 16, 16, PALETTE.ebony, PALETTE.parchment, PALETTE.veinsilver.base);
  // Waisted sapphire mana flask with glittering silver-sand bed & Veinsilver filigree ribs
  g.sculptProfileStack(10, 10, [
    [4, 5, 4, 4, 0, MAT_GLOSS, PALETTE.veinsilver.light],
    [6, 9, 5, 5, 0, MAT_GLOSS, PALETTE.cobalt.deep],
    [10, 13, 5, 5, 0, MAT_GLOSS, PALETTE.cobalt.base],
    [14, 15, 4, 4, 0, MAT_GLOSS, PALETTE.cobalt.light],
    [16, 17, 3, 3, 0, MAT_GLOSS, PALETTE.cyanGlass.light],
    [18, 20, 2, 2, 0, MAT_GLOSS, PALETTE.veinsilver.dark],
  ]);
  for (const [rx, rz] of [[5, 10], [15, 10], [10, 5], [10, 15]]) {
    g.box(rx, 6, rz, rx, 14, rz, MAT_GLOSS, PALETTE.veinsilver.base);
  }
  g.box(8, 9, 15, 12, 11, 15, MAT_MATTE, PALETTE.maple.light);
  g.set(10, 10, 16, MAT_GLOSS, PALETTE.gold.light);
  g.box(9, 21, 9, 11, 23, 11, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.set(10, 24, 10, MAT_GLOSS, PALETTE.porcelain.light);
  return g;
}

function sculptNightvisionCateyeTonic() {
  const g = new ArtisanVoxelGrid(24, 26, 22, 0.014);
  g.sculptDisplayPlinth(3, 3, 20, 18, PALETTE.walnut, PALETTE.ebony, PALETTE.brass.base);
  g.sculptProfileStack(12, 11, [
    [4, 5, 5, 4, 0, MAT_GLOSS, PALETTE.obsidian.deep],
    [6, 14, 6, 4, 0, MAT_GLOSS, PALETTE.obsidian.base],
    [15, 16, 4, 3, 0, MAT_GLOSS, PALETTE.obsidian.light],
    [17, 19, 2, 2, 0, MAT_GLOSS, PALETTE.obsidian.base],
  ]);
  g.box(6, 7, 7, 18, 8, 15, MAT_MATTE, PALETTE.oxhide.dark);
  g.box(8, 15, 8, 16, 16, 14, MAT_MATTE, PALETTE.oxhide.base);
  for (const wz of [15, 7]) {
    g.box(9, 8, wz, 15, 14, wz, MAT_GLOSS, PALETTE.amber.base);
    g.box(10, 9, wz, 14, 13, wz, MAT_GLOSS, PALETTE.amber.light);
    g.box(12, 8, wz, 12, 14, wz, MAT_GLOSS, PALETTE.jadeMoss.light);
  }
  g.sculptCurvedSpine(
    [
      { x: 9, y: 16, z: 11, r: 0.6 },
      { x: 6, y: 14, z: 11, r: 0.7 },
      { x: 6, y: 11, z: 11, r: 0.7 },
    ],
    [PALETTE.brass.light],
    MAT_GLOSS
  );
  g.sculptCurvedSpine(
    [
      { x: 15, y: 16, z: 11, r: 0.6 },
      { x: 18, y: 14, z: 11, r: 0.7 },
      { x: 18, y: 11, z: 11, r: 0.7 },
    ],
    [PALETTE.brass.light],
    MAT_GLOSS
  );
  g.box(10, 20, 9, 14, 21, 13, MAT_MATTE, PALETTE.emerald.base);
  g.box(11, 22, 10, 13, 23, 12, MAT_GLOSS, PALETTE.jadeMoss.base);
  return g;
}

function sculptFrostwardWarmingCordial() {
  const g = new ArtisanVoxelGrid(26, 26, 20, 0.014);
  g.box(5, 0, 5, 20, 3, 14, MAT_MATTE, PALETTE.darkIron.dark);
  g.box(6, 3, 6, 19, 4, 13, MAT_MATTE, PALETTE.darkIron.light);
  g.set(10, 1, 14, MAT_GLOSS, PALETTE.amber.light);
  g.set(15, 1, 14, MAT_GLOSS, PALETTE.crimson.light);
  g.box(5, 4, 6, 20, 11, 13, MAT_MATTE, PALETTE.oxhide.dark);
  g.box(5, 11, 6, 20, 17, 13, MAT_MATTE, PALETTE.oxhide.base);
  g.box(7, 17, 7, 18, 19, 12, MAT_MATTE, PALETTE.maple.dark);
  for (const [bx, by] of [[5, 5], [20, 5], [5, 16], [20, 16]]) {
    g.set(bx, by, 13, MAT_GLOSS, PALETTE.brass.light);
  }
  g.box(9, 7, 13, 16, 14, 14, MAT_GLOSS, PALETTE.crimson.base);
  g.box(10, 8, 14, 15, 13, 14, MAT_GLOSS, PALETTE.amber.light);
  g.box(11, 9, 14, 14, 12, 14, MAT_GLOSS, PALETTE.gold.light);
  g.box(10, 19, 8, 15, 22, 11, MAT_GLOSS, PALETTE.copper.base);
  g.box(11, 22, 8, 14, 24, 11, MAT_GLOSS, PALETTE.gold.light);
  g.box(15, 18, 12, 18, 20, 13, MAT_MATTE, PALETTE.mahogany.light);
  g.sculptCurvedSpine(
    [
      { x: 5, y: 15, z: 9, r: 0.8 },
      { x: 3, y: 11, z: 9, r: 0.9 },
      { x: 3, y: 5, z: 9, r: 0.9 },
      { x: 5, y: 3, z: 9, r: 0.8 },
    ],
    [PALETTE.walnut.deep, PALETTE.brass.light, PALETTE.walnut.deep],
    MAT_MATTE
  );
  return g;
}

function sculptEnchantedStormLantern() {
  const g = new ArtisanVoxelGrid(22, 28, 22, 0.015);
  // Chamfered runic brass & obsidian storm pedestal (`y = 0..4`) inlaid with cyan wind-runes
  g.box(5, 0, 5, 16, 2, 16, MAT_GLOSS, PALETTE.brass.dark);
  g.box(6, 2, 6, 15, 4, 15, MAT_MATTE, PALETTE.obsidian.base);
  for (const [rx, rz] of [[10, 15], [10, 6], [15, 10], [6, 10]]) {
    g.set(rx, 3, rz, MAT_GLOSS, PALETTE.cyanGlass.light);
  }
  // Faceted chamfered glass storm chimney (`y = 4..17`) with glowing warm-white & amber crystal wick
  g.box(7, 4, 7, 14, 17, 14, MAT_GLOSS, PALETTE.cyanGlass.base);
  for (const [cx, cz] of [[7, 7], [14, 7], [7, 14], [14, 14]]) {
    g.clearBox(cx, 5, cz, cx, 16, cz);
  }
  // Glowing golden-amber & white-hot crystal panes visible on all 4 faces
  g.box(9, 6, 7, 12, 14, 14, MAT_GLOSS, PALETTE.amber.light);
  g.box(7, 6, 9, 14, 14, 12, MAT_GLOSS, PALETTE.amber.light);
  g.box(10, 8, 7, 11, 13, 14, MAT_GLOSS, PALETTE.porcelain.light);
  g.box(7, 8, 10, 14, 13, 11, MAT_GLOSS, PALETTE.porcelain.light);
  // Four corner brass crash-bars (`y = 2..18`) + mid-height protective brass girdle (`y = 10`)
  for (const [px, pz] of [[5, 5], [16, 5], [5, 16], [16, 16]]) {
    g.box(px, 2, pz, px, 18, pz, MAT_GLOSS, PALETTE.brass.light);
  }
  g.box(5, 10, 5, 16, 10, 5, MAT_GLOSS, PALETTE.brass.base);
  g.box(5, 10, 16, 16, 10, 16, MAT_GLOSS, PALETTE.brass.base);
  g.box(5, 10, 5, 5, 10, 16, MAT_GLOSS, PALETTE.brass.base);
  g.box(16, 10, 5, 16, 10, 16, MAT_GLOSS, PALETTE.brass.base);
  // Tiered vented brass & copper rain cupola (`y = 18..22`) + leather-wrapped top bail (`y = 22..26`)
  g.box(4, 18, 4, 17, 19, 17, MAT_GLOSS, PALETTE.brass.base);
  g.box(6, 20, 6, 15, 21, 15, MAT_MATTE, PALETTE.copper.dark);
  g.box(9, 22, 9, 12, 23, 12, MAT_GLOSS, PALETTE.gold.base);
  g.box(7, 20, 10, 7, 25, 11, MAT_GLOSS, PALETTE.gold.light);
  g.box(14, 20, 10, 14, 25, 11, MAT_GLOSS, PALETTE.gold.light);
  g.box(7, 25, 10, 14, 26, 11, MAT_MATTE, PALETTE.oxhide.base);
  return g;
}

function sculptFireflyWickerLantern() {
  const g = new ArtisanVoxelGrid(22, 26, 22, 0.015);
  // Carved walnut foot (`y = 0..2`) & woven green-bamboo bottom collar (`y = 2..3`)
  g.box(6, 0, 6, 15, 1, 15, MAT_MATTE, PALETTE.walnut.deep);
  g.box(5, 2, 5, 16, 3, 16, MAT_MATTE, PALETTE.emerald.dark);
  // Chamfered oiled-parchment lantern body (`y = 4..16`) with open lattice windows revealing glowmoss
  g.box(6, 4, 6, 15, 16, 15, MAT_MATTE, PALETTE.parchment.light);
  for (const [cx, cz] of [[6, 6], [15, 6], [6, 15], [15, 15]]) {
    g.clearBox(cx, 4, cz, cx, 16, cz);
  }
  // Recessed glowing jade-moss & warm amber firefly windows on all 4 sides
  g.box(8, 6, 6, 13, 14, 15, MAT_GLOSS, PALETTE.jadeMoss.base);
  g.box(6, 6, 8, 15, 14, 13, MAT_GLOSS, PALETTE.jadeMoss.base);
  g.box(9, 8, 6, 12, 12, 15, MAT_GLOSS, PALETTE.jadeMoss.light);
  g.set(10, 10, 15, MAT_GLOSS, PALETTE.amber.light);
  g.set(11, 11, 6, MAT_GLOSS, PALETTE.gold.light);
  // Green-bamboo corner ribs & waist band (`y = 10`)
  for (const [bx, bz] of [[6, 7], [15, 7], [6, 14], [15, 14], [7, 6], [14, 6], [7, 15], [14, 15]]) {
    g.box(bx, 3, bz, bx, 17, bz, MAT_MATTE, PALETTE.emerald.base);
  }
  g.box(5, 10, 5, 16, 10, 16, MAT_MATTE, PALETTE.emerald.light);
  // Walnut pagoda cap (`y = 17..19`) + overarching curved maple carry pole & crimson charm tassel
  g.box(5, 17, 5, 16, 18, 16, MAT_MATTE, PALETTE.walnut.base);
  g.box(8, 19, 8, 13, 19, 13, MAT_GLOSS, PALETTE.brass.base);
  g.sculptCurvedSpine(
    [
      { x: 10, y: 18, z: 6, r: 0.8 },
      { x: 10, y: 23, z: 7, r: 0.8 },
      { x: 10, y: 24, z: 13, r: 0.8 },
      { x: 10, y: 23, z: 18, r: 0.7 },
    ],
    [PALETTE.maple.dark, PALETTE.maple.light],
    MAT_MATTE
  );
  g.box(10, 19, 18, 10, 22, 18, MAT_MATTE, PALETTE.crimson.light);
  g.set(10, 18, 18, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptPurifyingCrystalPitcher() {
  const g = new ArtisanVoxelGrid(24, 26, 20, 0.015);
  g.sculptDisplayPlinth(4, 3, 18, 16, PALETTE.walnut, PALETTE.cobalt, PALETTE.brass.base);
  // Dual-chamber filtration carafe (`wallThick = 0` lower body for 100% 6-connectivity, hollow top rim)
  g.sculptProfileStack(11, 10, [
    [4, 5, 4, 4, 0, MAT_GLOSS, PALETTE.cyanGlass.dark],
    [6, 10, 5, 5, 0, MAT_GLOSS, PALETTE.cyanGlass.light],
    [11, 11, 4, 4, 0, MAT_GLOSS, PALETTE.cobalt.light],
    [12, 13, 4, 4, 0, MAT_GLOSS, PALETTE.brass.base],
    [14, 15, 5, 5, 0, MAT_MATTE, PALETTE.obsidian.base],
    [16, 17, 5, 5, 0, MAT_GLOSS, PALETTE.porcelain.light],
    [18, 21, 5, 5, 0, MAT_GLOSS, PALETTE.cyanGlass.base],
    [22, 23, 5, 5, 2, MAT_GLOSS, PALETTE.porcelain.base],
  ]);
  // Beaked pouring lip on -X (`x = 4..6, y = 21..24`) & vented brass strainer lid
  g.sculptCurvedSpine(
    [
      { x: 6, y: 20, z: 10, r: 0.9 },
      { x: 4, y: 23, z: 10, r: 0.7 },
    ],
    [PALETTE.porcelain.light],
    MAT_GLOSS
  );
  g.box(9, 23, 8, 13, 24, 12, MAT_GLOSS, PALETTE.brass.light);
  g.set(11, 25, 10, MAT_GLOSS, PALETTE.gold.light);
  // Sweeping riveted copper D-handle on +X (`x = 16..20, y = 8..20`)
  g.sculptCurvedSpine(
    [
      { x: 16, y: 20, z: 10, r: 0.9 },
      { x: 19, y: 19, z: 10, r: 0.9 },
      { x: 20, y: 14, z: 10, r: 0.9 },
      { x: 19, y: 9, z: 10, r: 0.9 },
      { x: 16, y: 8, z: 10, r: 0.9 },
    ],
    [PALETTE.copper.light, PALETTE.copper.base, PALETTE.copper.dark],
    MAT_MATTE
  );
  return g;
}

function sculptPestwardIncenseCasket() {
  const g = new ArtisanVoxelGrid(24, 22, 20, 0.014);
  g.sculptDisplayPlinth(4, 3, 19, 16, PALETTE.mahogany, PALETTE.obsidian, PALETTE.brass.base);
  // Rectangular hammered red-copper censer chest (`y = 4..11`) with recessed cloud-fret vents
  g.box(5, 4, 4, 18, 11, 15, MAT_GLOSS, PALETTE.copper.base);
  g.box(6, 6, 4, 17, 9, 15, MAT_GLOSS, PALETTE.copper.dark);
  g.clearBox(7, 8, 6, 16, 11, 13);
  g.box(3, 7, 8, 5, 9, 11, MAT_GLOSS, PALETTE.brass.light);
  g.box(18, 7, 8, 20, 9, 11, MAT_GLOSS, PALETTE.brass.light);
  // Fireproof white mica bed & smoldering emerald-mugwort incense cake (`y = 8..10`)
  g.box(7, 8, 6, 16, 8, 13, MAT_GLOSS, PALETTE.porcelain.light);
  g.box(9, 9, 7, 14, 10, 12, MAT_MATTE, PALETTE.emerald.dark);
  g.box(11, 10, 9, 12, 11, 10, MAT_GLOSS, PALETTE.amber.light);
  // Tiered openwork brass lattice cover (`y = 11..16`) with jade-moss finial (`y = 17..18`)
  g.box(5, 11, 4, 18, 13, 5, MAT_GLOSS, PALETTE.brass.light);
  g.box(5, 11, 14, 18, 13, 15, MAT_GLOSS, PALETTE.brass.light);
  for (let vx = 6; vx <= 17; vx += 3) {
    g.box(vx, 12, 5, vx + 1, 15, 14, MAT_GLOSS, PALETTE.brass.base);
  }
  g.box(8, 15, 7, 15, 16, 12, MAT_GLOSS, PALETTE.gold.base);
  g.box(10, 17, 8, 13, 18, 11, MAT_GLOSS, PALETTE.jadeMoss.light);
  return g;
}

// ============================================================================
// Group 4 Sculptors: 8 Astrolabe, Navigation & Naturalist Collector Journals
// ============================================================================

function sculptAstralBrassCompass() {
  const g = new ArtisanVoxelGrid(22, 22, 22, 0.015);
  g.sculptDisplayPlinth(3, 3, 18, 18, PALETTE.walnut, PALETTE.cobalt, PALETTE.brass.base);
  // Heavy two-tier brass 28-mansion azimuth bowl (`y = 4..9`) with recessed parchment degree dial
  g.sculptProfileStack(11, 12, [
    [4, 6, 5, 5, 0, MAT_GLOSS, PALETTE.brass.dark],
    [7, 8, 6, 6, 0, MAT_GLOSS, PALETTE.brass.base],
    [9, 9, 6, 6, 2, MAT_GLOSS, PALETTE.gold.base],
  ]);
  g.octagonalSlice(11, 12, 8, 8, 4, 4, 0, MAT_MATTE, PALETTE.parchment.light);
  for (const [mx, mz] of [[11, 15], [11, 9], [14, 12], [8, 12]]) {
    g.set(mx, 9, mz, MAT_MATTE, PALETTE.cobalt.dark);
  }
  g.box(11, 9, 8, 11, 9, 16, MAT_GLOSS, PALETTE.darkIron.base);
  g.box(11, 9, 14, 11, 10, 16, MAT_GLOSS, PALETTE.crimson.light);
  g.set(11, 10, 12, MAT_GLOSS, PALETTE.gold.light);
  // Hinged octagonal brass & crystal protective lid propped open at rear (`z = 5..6, y = 9..19`)
  g.box(6, 9, 5, 16, 19, 6, MAT_GLOSS, PALETTE.brass.light);
  g.box(8, 11, 6, 14, 17, 6, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.box(10, 19, 5, 12, 20, 6, MAT_GLOSS, PALETTE.gold.light);
  return g;
}

function sculptBotanicalHerbariumTome() {
  const g = new ArtisanVoxelGrid(26, 18, 22, 0.015);
  // Slanted walnut collector lectern cradle (`y = 0..8` at rear) lifting open folio to `y = 14` (> 0.12m)
  g.box(3, 0, 4, 22, 2, 17, MAT_MATTE, PALETTE.walnut.deep);
  g.box(5, 2, 5, 20, 7, 9, MAT_MATTE, PALETTE.walnut.base);
  g.box(5, 2, 10, 20, 4, 13, MAT_MATTE, PALETTE.walnut.light);
  // Stepped tilted oxhide-bound folio covers & cotton-rag page blocks (3 clean terrace tiers)
  const tiers = [
    [5, 8, 7],
    [9, 12, 5],
    [13, 16, 3],
  ];
  for (const [z0, z1, baseY] of tiers) {
    g.box(2, baseY, z0, 23, baseY + 1, z1, MAT_MATTE, PALETTE.oxhide.base);
    g.box(4, baseY + 2, z0, 11, baseY + 3, z1, MAT_MATTE, PALETTE.parchment.light);
    g.box(14, baseY + 2, z0, 21, baseY + 3, z1, MAT_MATTE, PALETTE.parchment.base);
    g.box(12, baseY + 1, z0, 13, baseY + 2, z1, MAT_MATTE, PALETTE.walnut.deep);
  }
  g.set(2, 8, 5, MAT_GLOSS, PALETTE.brass.light);
  g.set(23, 8, 5, MAT_GLOSS, PALETTE.brass.light);
  g.set(2, 4, 16, MAT_GLOSS, PALETTE.brass.light);
  g.set(23, 4, 16, MAT_GLOSS, PALETTE.brass.light);
  // Left page: pressed alpine white-and-gold snow-lotus with emerald stem & crimson ribbon
  g.box(7, 7, 10, 8, 9, 14, MAT_MATTE, PALETTE.emerald.base);
  g.box(6, 10, 6, 9, 11, 8, MAT_GLOSS, PALETTE.porcelain.light);
  g.set(7, 11, 7, MAT_GLOSS, PALETTE.gold.light);
  g.box(12, 3, 15, 13, 5, 19, MAT_MATTE, PALETTE.crimson.light);
  // Right page: glowing jade-moss fern frond, ebony ink marginalia & brass lectern crest (`y = 11..13`)
  g.box(17, 7, 9, 18, 9, 14, MAT_GLOSS, PALETTE.jadeMoss.base);
  g.box(16, 10, 6, 19, 11, 8, MAT_GLOSS, PALETTE.jadeMoss.light);
  g.box(15, 8, 11, 20, 8, 11, MAT_MATTE, PALETTE.ebony.base);
  g.box(10, 10, 4, 15, 13, 5, MAT_GLOSS, PALETTE.gold.base);
  return g;
}

function sculptInsectAmberDisplayCase() {
  const g = new ArtisanVoxelGrid(26, 24, 22, 0.014);
  g.sculptDisplayPlinth(3, 3, 22, 18, PALETTE.walnut, PALETTE.cobalt, PALETTE.brass.base);
  g.box(4, 3, 4, 21, 6, 17, MAT_MATTE, PALETTE.walnut.base);
  g.box(6, 6, 6, 19, 6, 15, MAT_MATTE, PALETTE.cobalt.dark);
  g.box(10, 4, 18, 15, 5, 18, MAT_GLOSS, PALETTE.veinsilver.light);
  g.box(4, 6, 3, 21, 20, 5, MAT_MATTE, PALETTE.walnut.light);
  g.box(6, 8, 4, 19, 18, 5, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.sculptProfileStack(13, 11, [
    [7, 11, 5, 4, 0, MAT_GLOSS, PALETTE.amber.dark],
    [12, 15, 5, 4, 0, MAT_GLOSS, PALETTE.amber.base],
    [16, 17, 4, 3, 0, MAT_GLOSS, PALETTE.amber.light],
  ]);
  g.box(11, 11, 14, 15, 15, 15, MAT_GLOSS, PALETTE.gold.light);
  g.box(12, 15, 14, 14, 17, 15, MAT_GLOSS, PALETTE.emerald.light);
  g.set(11, 17, 15, MAT_MATTE, PALETTE.ebony.base);
  g.set(15, 17, 15, MAT_MATTE, PALETTE.ebony.base);
  for (const ly of [11, 13, 15]) {
    g.set(9, ly, 14, MAT_MATTE, PALETTE.ebony.base);
    g.set(17, ly, 14, MAT_MATTE, PALETTE.ebony.base);
  }
  return g;
}

function sculptNauticalBrassSextant() {
  const g = new ArtisanVoxelGrid(26, 26, 20, 0.014);
  g.sculptDisplayPlinth(3, 4, 22, 15, PALETTE.mahogany, PALETTE.emerald, PALETTE.brass.base);
  g.box(7, 4, 9, 9, 7, 11, MAT_MATTE, PALETTE.mahogany.light);
  g.box(17, 4, 9, 19, 7, 11, MAT_MATTE, PALETTE.mahogany.light);
  g.sculptCurvedSpine(
    [
      { x: 5, y: 10, z: 10, r: 1.0 },
      { x: 9, y: 7, z: 10, r: 1.0 },
      { x: 13, y: 6, z: 10, r: 1.0 },
      { x: 17, y: 7, z: 10, r: 1.0 },
      { x: 21, y: 10, z: 10, r: 1.0 },
    ],
    [PALETTE.brass.base, PALETTE.veinsilver.light, PALETTE.brass.base],
    MAT_GLOSS
  );
  g.sculptCurvedSpine(
    [
      { x: 6, y: 9, z: 10, r: 0.8 },
      { x: 13, y: 21, z: 10, r: 0.9 },
    ],
    [PALETTE.brass.light],
    MAT_GLOSS
  );
  g.sculptCurvedSpine(
    [
      { x: 20, y: 9, z: 10, r: 0.8 },
      { x: 13, y: 21, z: 10, r: 0.9 },
    ],
    [PALETTE.brass.light],
    MAT_GLOSS
  );
  g.box(9, 13, 10, 17, 14, 10, MAT_GLOSS, PALETTE.brass.dark);
  g.box(12, 6, 11, 14, 22, 12, MAT_GLOSS, PALETTE.gold.light);
  g.box(11, 21, 8, 15, 23, 12, MAT_GLOSS, PALETTE.veinsilver.base);
  g.box(8, 14, 11, 10, 16, 13, MAT_GLOSS, PALETTE.cobalt.dark);
  g.box(9, 12, 11, 10, 13, 13, MAT_GLOSS, PALETTE.amber.base);
  g.box(16, 13, 8, 22, 15, 11, MAT_MATTE, PALETTE.ebony.base);
  g.set(22, 14, 9, MAT_GLOSS, PALETTE.cyanGlass.light);
  return g;
}

function sculptVeinProspectorHammer() {
  const g = new ArtisanVoxelGrid(28, 24, 20, 0.014);
  g.sculptDisplayPlinth(3, 4, 24, 15, PALETTE.walnut, PALETTE.obsidian, PALETTE.brass.base);
  g.box(6, 4, 8, 8, 10, 11, MAT_MATTE, PALETTE.walnut.light);
  g.box(18, 4, 8, 20, 12, 11, MAT_MATTE, PALETTE.walnut.light);
  g.box(10, 4, 9, 16, 8, 14, MAT_MATTE, PALETTE.darkIron.dark);
  g.box(11, 7, 11, 14, 9, 13, MAT_GLOSS, PALETTE.gold.light);
  g.box(14, 5, 12, 16, 7, 14, MAT_GLOSS, PALETTE.emerald.light);
  g.sculptCurvedSpine(
    [
      { x: 4, y: 9, z: 10, r: 1.0 },
      { x: 12, y: 12, z: 10, r: 1.0 },
      { x: 21, y: 16, z: 10, r: 1.1 },
    ],
    [PALETTE.oxhide.base, PALETTE.spruce.light, PALETTE.maple.base],
    MAT_MATTE
  );
  g.box(3, 8, 9, 4, 10, 11, MAT_GLOSS, PALETTE.veinsilver.light);
  g.box(19, 14, 8, 22, 18, 12, MAT_GLOSS, PALETTE.brass.base);
  g.box(18, 18, 8, 21, 21, 12, MAT_GLOSS, PALETTE.darkIron.light);
  g.box(18, 20, 8, 21, 21, 12, MAT_GLOSS, PALETTE.veinsilver.base);
  g.sculptCurvedSpine(
    [
      { x: 21, y: 15, z: 10, r: 1.2 },
      { x: 23, y: 12, z: 10, r: 0.9 },
      { x: 24, y: 8, z: 10, r: 0.6 },
    ],
    [PALETTE.darkIron.base, PALETTE.veinsilver.light],
    MAT_GLOSS
  );
  return g;
}

function sculptQuillCrystalInkstand() {
  const g = new ArtisanVoxelGrid(26, 28, 22, 0.014);
  g.sculptDisplayPlinth(3, 4, 22, 17, PALETTE.obsidian, PALETTE.walnut, PALETTE.brass.light);
  g.box(6, 3, 15, 19, 3, 16, MAT_GLOSS, PALETTE.gold.base);
  g.octagonalSlice(8, 10, 4, 10, 3, 3, 0, MAT_GLOSS, PALETTE.cyanGlass.light);
  g.octagonalSlice(8, 10, 5, 8, 2, 2, 0, MAT_GLOSS, PALETTE.cobalt.deep);
  g.octagonalSlice(8, 10, 11, 12, 2, 2, 0, MAT_GLOSS, PALETTE.brass.light);
  g.octagonalSlice(16, 8, 4, 9, 2, 2, 0, MAT_GLOSS, PALETTE.copper.base);
  g.octagonalSlice(16, 8, 10, 10, 2, 2, 0, MAT_GLOSS, PALETTE.gold.light);
  g.box(16, 4, 12, 18, 7, 14, MAT_GLOSS, PALETTE.brass.dark);
  g.set(17, 6, 13, MAT_GLOSS, PALETTE.veinsilver.light);
  g.sculptCurvedSpine(
    [
      { x: 17, y: 7, z: 13, r: 0.6 },
      { x: 19, y: 13, z: 11, r: 0.7 },
      { x: 21, y: 20, z: 9, r: 0.7 },
      { x: 23, y: 26, z: 8, r: 0.6 },
    ],
    [PALETTE.amber.light, PALETTE.porcelain.light],
    MAT_MATTE
  );
  for (let vy = 12; vy <= 25; vy += 1) {
    const qx = 18 + Math.floor(((vy - 12) * 5) / 13);
    const qz = 11 - Math.floor(((vy - 12) * 3) / 13);
    g.box(qx - 2, vy, qz, qx + 1, vy, qz + 1, MAT_MATTE, PALETTE.porcelain.light);
    if ((vy & 1) === 0) g.set(qx - 2, vy, qz + 1, MAT_MATTE, PALETTE.porcelain.dark);
  }
  return g;
}

function sculptSealingWaxStampKit() {
  const g = new ArtisanVoxelGrid(26, 22, 22, 0.014);
  g.sculptDisplayPlinth(3, 4, 22, 17, PALETTE.walnut, PALETTE.crimson, PALETTE.brass.base);
  g.box(4, 3, 5, 21, 7, 16, MAT_MATTE, PALETTE.walnut.dark);
  g.clearBox(5, 5, 6, 11, 7, 15);
  g.clearBox(13, 5, 6, 20, 7, 15);
  g.box(5, 5, 6, 11, 5, 15, MAT_MATTE, PALETTE.crimson.dark);
  g.box(13, 5, 6, 20, 5, 15, MAT_MATTE, PALETTE.crimson.dark);
  g.box(12, 4, 16, 13, 6, 17, MAT_GLOSS, PALETTE.veinsilver.light);
  g.octagonalSlice(8, 10, 6, 8, 2, 2, 0, MAT_GLOSS, PALETTE.brass.light);
  g.box(7, 9, 9, 9, 13, 11, MAT_MATTE, PALETTE.mahogany.base);
  g.octagonalSlice(8, 10, 14, 15, 2, 2, 0, MAT_MATTE, PALETTE.mahogany.light);
  g.set(8, 16, 10, MAT_GLOSS, PALETTE.gold.light);
  g.box(7, 6, 13, 9, 6, 14, MAT_GLOSS, PALETTE.crimson.light);
  g.box(14, 6, 7, 15, 7, 14, MAT_GLOSS, PALETTE.crimson.light);
  g.box(16, 6, 7, 17, 7, 14, MAT_GLOSS, PALETTE.amber.light);
  g.box(18, 6, 7, 19, 7, 14, MAT_GLOSS, PALETTE.emerald.base);
  g.box(14, 7, 11, 22, 8, 13, MAT_GLOSS, PALETTE.copper.light);
  g.box(4, 7, 3, 21, 19, 5, MAT_MATTE, PALETTE.walnut.base);
  g.box(6, 9, 5, 19, 17, 5, MAT_MATTE, PALETTE.parchment.light);
  g.box(11, 12, 5, 14, 14, 5, MAT_MATTE, PALETTE.crimson.base);
  return g;
}

function sculptAncientCoinCollectorTray() {
  const g = new ArtisanVoxelGrid(28, 18, 24, 0.014);
  g.box(3, 0, 4, 24, 2, 19, MAT_MATTE, PALETTE.mahogany.deep);
  g.box(6, 2, 5, 9, 11, 8, MAT_MATTE, PALETTE.walnut.base);
  g.box(18, 2, 5, 21, 11, 8, MAT_MATTE, PALETTE.walnut.base);
  for (let vz = 5; vz <= 18; vz += 1) {
    const ty = 2 + Math.floor(((18 - vz) * 9) / 13);
    g.box(3, ty, vz, 24, ty + 2, vz, MAT_MATTE, PALETTE.mahogany.base);
    if (vz >= 6 && vz <= 17) {
      g.box(5, ty + 2, vz, 22, ty + 2, vz, MAT_MATTE, PALETTE.crimson.base);
    }
  }
  g.box(9, 12, 5, 18, 15, 6, MAT_GLOSS, PALETTE.brass.base);
  g.box(12, 14, 5, 15, 15, 6, MAT_GLOSS, PALETTE.gold.light);
  const coinPalette = [
    PALETTE.gold.light,
    PALETTE.gold.base,
    PALETTE.veinsilver.light,
    PALETTE.veinsilver.dark,
    PALETTE.brass.light,
    PALETTE.copper.light,
    PALETTE.copper.dark,
    PALETTE.emerald.light,
    PALETTE.amber.light,
  ];
  let idx = 0;
  for (const rz of [7, 11, 15]) {
    const cy = 3 + Math.floor(((18 - rz) * 9) / 13);
    for (const cx of [6, 12, 18]) {
      g.box(cx, cy + 1, rz, cx + 3, cy + 2, rz + 1, MAT_GLOSS, coinPalette[idx]);
      g.set(cx + 1, cy + 2, rz, MAT_MATTE, PALETTE.obsidian.base);
      idx += 1;
    }
  }
  g.box(19, 4, 17, 23, 6, 19, MAT_GLOSS, PALETTE.cyanGlass.light);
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
    voxelSizeMeters: 0.015,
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
    voxelSizeMeters: 0.015,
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
    voxelSizeMeters: 0.014,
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
    voxelSizeMeters: 0.014,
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
    voxelSizeMeters: 0.015,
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
    voxelSizeMeters: 0.015,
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
    voxelSizeMeters: 0.015,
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
    voxelSizeMeters: 0.014,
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
    voxelSizeMeters: 0.015,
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
    voxelSizeMeters: 0.015,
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
    voxelSizeMeters: 0.014,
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
    voxelSizeMeters: 0.014,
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
    voxelSizeMeters: 0.014,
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
    voxelSizeMeters: 0.014,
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
    voxelSizeMeters: 0.014,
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
    voxelSizeMeters: 0.014,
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
