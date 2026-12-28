/**
 * @file src/content/packs/furnishings/regional_guild_interiors_and_altars/guildB.js
 * Faction guildhall hero pieces 4-5 of `pack_regional_guild_interiors_and_altars`
 * (0.025m craft, zero Three.js imports):
 *   4. gld_merchant_vault_counting_counter (~2.50m x 1.65m x 1.10m) [kingdom_greyharbor_south]
 *   5. gld_druid_herbarium_specimen_cabinet (~2.00m x 2.30m x 0.90m) [concord_emerald_bough]
 *
 * Strictly canonical semantic materials (zero untagged fallbacks, zero static fluids),
 * 6-connected even-aligned bars/frames grounded at y === 0 (rawPruned === 0) at LOD0 & LOD1.
 */

import {
  VOXEL_SIZE,
  clearSafeBox,
  drawBeam,
  drawCap,
  drawEllipsoid,
  fillBox,
  finishGuild,
  makeGuildGrid,
  makeGuildPalettes,
  setSafe,
} from './guildA.js';

/**
 * 4. `gld_merchant_vault_counting_counter` (2.50m x 1.65m x 1.10m)
 * Ornate mahogany & wrought-iron Merchant Guild teller counter with gilded filigree
 * security grille (even-aligned bars surviving LOD1), dual-pan brass coin assay scale,
 * open leather accounting ledger, inkwell, stacked gold-coin trays & iron-banded strongbox.
 * Occupied bounds: x = 4..103 (100 vox = 2.50m), y = 0..65 (66 vox = 1.65m), z = 4..47 (44 vox = 1.10m).
 */
export function buildMerchantVaultCountingCounter(ctx = {}) {
  const id = 'gld_merchant_vault_counting_counter';
  const g = makeGuildGrid(108, 74, 52, [
    'timber', 'endgrain', 'ashlar', 'iron', 'forged_metal', 'brass',
    'plaster', 'silk', 'fur', 'glaze', 'glass', 'emissive_rune',
  ]);
  const P = makeGuildPalettes();

  // 1. Grounded slate-marble toe-kick plinth (x = 4..103 = 2.50m, z = 6..45, y = 0..2)
  fillBox(g, 4, 0, 6, 103, 2, 45, P.slateXZ, 'ashlar');
  // Brass patron foot-rail grounded along front apron (z = 46..47 -> exact 1.10m depth!)
  fillBox(g, 8, 5, 46, 99, 6, 47, P.brassBright, 'brass');
  for (const fx of [12, 38, 69, 95]) {
    fillBox(g, fx - 1, 0, 44, fx + 1, 7, 47, P.ironDark, 'iron');
    fillBox(g, fx - 1, 4, 45, fx + 1, 7, 47, P.brass, 'brass');
  }

  // 2. Ornate mahogany counter carcass (y = 3..37, x = 5..102, z = 8..43)
  fillBox(g, 5, 3, 8, 102, 37, 43, (x, y, z) => (
    x <= 6 || x >= 101 ? P.mahoganyZY(x, y, z) : P.mahoganyXY(x, y, z)
  ), 'timber');

  // Hollow rear teller-side workspace cubbies & locking vault bay (z = 8..22)
  clearSafeBox(g, 9, 5, 8, 62, 35, 22);
  fillBox(g, 9, 19, 8, 62, 20, 22, P.mahoganyDarkXZ, 'timber');
  // Rear cash drawers seated squarely on shelf y=20..34 and flush against inner back wall z=22
  for (const dx of [12, 29, 46]) {
    fillBox(g, dx, 21, 10, dx + 13, 34, 23, P.mahoganyXY, 'timber');
    fillBox(g, dx + 4, 27, 9, dx + 9, 29, 9, P.brassBright, 'brass');
  }
  // Open rear-right vault alcove housing heavy iron-banded strongbox grounded at y = 3
  clearSafeBox(g, 66, 3, 8, 98, 35, 26);
  fillBox(g, 66, 3, 8, 98, 4, 26, P.slateXZ, 'ashlar');
  // Heavy riveted iron-banded strongbox seated inside vault bay (x = 70..94, y = 5..21, z = 10..24)
  fillBox(g, 70, 5, 10, 94, 18, 24, P.mahoganyDarkXY, 'timber');
  fillBox(g, 71, 19, 11, 93, 21, 23, P.mahoganyDarkXZ, 'timber');
  // Wrought-iron straps, corner armor brackets & brass lock hasp on strongbox
  for (const sx of [70, 77, 86, 93]) {
    fillBox(g, sx, 5, 9, sx + 1, 21, 25, P.iron, 'iron');
  }
  fillBox(g, 69, 5, 9, 95, 6, 25, P.forged, 'forged_metal');
  fillBox(g, 69, 16, 9, 95, 18, 25, P.forged, 'forged_metal');
  fillBox(g, 80, 11, 8, 84, 16, 9, P.brassBright, 'brass');
  fillBox(g, 81, 12, 8, 83, 14, 8, P.ironDark, 'iron');
  // Forged side carrying handles
  fillBox(g, 69, 11, 14, 69, 14, 20, P.brass, 'brass');
  fillBox(g, 95, 11, 14, 95, 14, 20, P.brass, 'brass');

  // Front raised panelled bays with gilded brass molding & diamond medallions (z = 43..45)
  const pilasters = [5, 27, 50, 73, 98];
  for (const px of pilasters) {
    fillBox(g, px, 3, 43, px + 4, 37, 45, P.mahoganyDarkXY, 'timber');
    fillBox(g, px + 1, 5, 45, px + 3, 6, 45, P.brassBright, 'brass');
    fillBox(g, px + 1, 34, 45, px + 3, 35, 45, P.brassBright, 'brass');
    fillBox(g, px + 2, 10, 45, px + 2, 31, 45, P.brassDark, 'brass');
  }
  // Side raised mahogany panels with gilded brass molding matching front bays (for rich Side +/-X views!)
  for (const sx of [4, 103]) {
    fillBox(g, sx, 7, 13, sx, 33, 38, P.brassDark, 'brass');
    fillBox(g, sx, 9, 15, sx, 31, 36, P.mahoganyZY, 'timber');
    fillBox(g, sx, 18, 23, sx, 22, 28, P.brass, 'brass');
    fillBox(g, sx, 19, 24, sx, 21, 27, P.brassBright, 'brass');
  }
  const frontBays = [[11, 25], [33, 48], [56, 71], [79, 96]];
  for (const [x0, x1] of frontBays) {
    fillBox(g, x0, 7, 43, x1, 33, 44, P.brassDark, 'brass');
    fillBox(g, x0 + 2, 9, 44, x1 - 2, 31, 44, P.mahoganyXY, 'timber');
    const mx = Math.round((x0 + x1) * 0.5);
    // Paint medallion through even Z=44..45 so gilded brass diamonds survive LOD1 crisply!
    fillBox(g, mx - 2, 18, 44, mx + 2, 22, 45, P.brass, 'brass');
    fillBox(g, mx - 1, 19, 44, mx + 1, 21, 45, P.brassBright, 'brass');
  }

  // 3. Thick cream-marble & mahogany deal-slab countertop (x = 4..103, y = 38..40, z = 4..47)
  fillBox(g, 4, 38, 4, 103, 39, 46, P.mahoganyXZ, 'timber');
  fillBox(g, 4, 38, 46, 103, 39, 46, P.endgrainDark, 'endgrain');
  fillBox(g, 5, 40, 5, 102, 40, 45, P.marbleXZ, 'ashlar');
  fillBox(g, 4, 39, 4, 103, 40, 4, P.brassDark, 'brass');
  fillBox(g, 4, 39, 46, 103, 40, 46, P.brass, 'brass');
  // Recessed emerald velvet deal-mat beneath teller arch window
  fillBox(g, 41, 40, 26, 65, 40, 44, P.velvetEmerald, 'silk');
  fillBox(g, 41, 40, 43, 65, 40, 44, P.goldTrim, 'brass');

  // 4. Ornate gilded filigree security grille (y = 41..65, EVEN-ALIGNED 2x2 bars surviving LOD1!)
  const gZ = 36; // even aligned z = 36..37
  // Heavy side stanchions & central deal-window piers
  for (const px of [4, 38, 66, 98]) {
    fillBox(g, px, 41, gZ - 1, px + 5, 61, gZ + 2, P.mahoganyDarkXY, 'timber');
    fillBox(g, px + 1, 41, gZ + 2, px + 4, 43, gZ + 3, P.brass, 'brass');
    fillBox(g, px + 1, 58, gZ + 2, px + 4, 60, gZ + 3, P.brassBright, 'brass');
  }
  // Left & right even-aligned 2x2 vertical wrought-iron grille bars (x = 12, 18, 24, 30 & 74, 80, 86, 92)
  const barXs = [12, 18, 24, 30, 74, 80, 86, 92];
  for (const bx of barXs) {
    fillBox(g, bx, 41, gZ, bx + 1, 61, gZ + 1, P.iron, 'iron');
    // Small brass collar ring midway up each grille bar
    fillBox(g, bx, 52, gZ, bx + 1, 53, gZ + 1, P.brassBright, 'brass');
  }
  // Horizontal even-aligned brass filigree rails locking EVERY bar cleanly across both wings
  for (const ry of [42, 48, 56, 60]) {
    fillBox(g, 8, ry, gZ, 39, ry + 1, gZ + 1, P.brass, 'brass');
    fillBox(g, 70, ry, gZ, 99, ry + 1, gZ + 1, P.brass, 'brass');
  }
  // Gilded filigree diamond rosettes suspended solidly between grille bars on y = 52..53
  for (const mx of [15, 21, 27, 33, 77, 83, 89]) {
    fillBox(g, mx - 2, 52, gZ, mx + 2, 53, gZ + 1, P.brassBright, 'brass');
    fillBox(g, mx, 49, gZ, mx + 1, 56, gZ + 1, P.brass, 'brass');
  }
  // Central arched teller pass-through window (x = 44..65 open y = 41..51!)
  for (let x = 44; x <= 65; x += 1) {
    const nx = (x - 54.5) / 10.5;
    const archBot = Math.round(51 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6);
    fillBox(g, x, archBot, gZ, x, 61, gZ + 1, P.ironDark, 'iron');
    fillBox(g, x, archBot, gZ, x, archBot + 1, gZ + 2, P.brassBright, 'brass');
  }
  // Top stepped mahogany & brass crest cornice frieze spanning full width (y = 62..65 -> exact 1.65m!)
  fillBox(g, 4, 62, gZ - 2, 103, 63, gZ + 3, P.mahoganyDarkXZ, 'timber');
  fillBox(g, 4, 64, gZ - 1, 103, 64, gZ + 2, P.brass, 'brass');
  // Central Guild Teller nameplate emblem crest peaking cleanly at y = 65
  fillBox(g, 42, 62, gZ - 1, 67, 65, gZ + 3, P.mahoganyDarkXY, 'timber');
  fillBox(g, 44, 63, gZ + 3, 65, 64, gZ + 3, P.brassBright, 'brass');
  fillBox(g, 52, 63, gZ + 3, 57, 64, gZ + 3, P.goldCoin, 'brass');

  // 5. Dual-pan brass coin assay scale on teller side (x = 79, z = 22, y = 41..56)
  const scX = 79;
  const scZ = 22;
  drawCap(g, scX, 41, scZ, 4.0, P.mahoganyDarkXZ, 'timber');
  drawCap(g, scX, 42, scZ, 3.0, P.brassDark, 'brass');
  fillBox(g, scX - 1, 43, scZ - 1, scX, 55, scZ, P.brass, 'brass');
  fillBox(g, scX - 1, 56, scZ - 1, scX, 56, scZ, P.brassBright, 'brass');
  // Horizontal balance beam (even-aligned 2-vox tall)
  fillBox(g, scX - 8, 53, scZ - 1, scX + 8, 54, scZ, P.brassBright, 'brass');
  // Left & right hanging suspension rods (2-vox thick for LOD1 survival!) + weighing pans
  for (const dir of [-1, 1]) {
    const px = scX + dir * 7;
    fillBox(g, px, 45, scZ - 1, px + (dir > 0 ? 1 : 0), 53, scZ, P.brass, 'brass');
    drawCap(g, px, 44, scZ, 3.2, P.brassDark, 'brass');
    drawCap(g, px, 45, scZ, 2.8, P.brassBright, 'brass');
  }
  // Tiny gleaming gold coin stack on left pan, brass counterweight on right pan
  fillBox(g, scX - 8, 46, scZ - 1, scX - 6, 47, scZ + 1, P.goldCoin, 'brass');
  fillBox(g, scX + 6, 46, scZ - 1, scX + 8, 48, scZ + 1, P.iron, 'iron');

  // 6. Open burgundy-leather accounting ledger & cobalt inkwell with quill (x = 18..36, z = 14..30)
  fillBox(g, 16, 41, 14, 34, 41, 29, P.leatherBurgundy, 'fur');
  fillBox(g, 17, 42, 15, 24, 43, 28, P.pageCream, 'plaster');
  fillBox(g, 26, 42, 15, 33, 43, 28, P.pageCream, 'plaster');
  fillBox(g, 25, 42, 15, 25, 42, 28, P.leatherDark, 'fur');
  // Dark ink ruled accounting lines across both open pages
  for (let lz = 17; lz <= 26; lz += 3) {
    fillBox(g, 18, 43, lz, 23, 43, lz, P.ironDark, 'iron');
    fillBox(g, 27, 43, lz, 32, 43, lz, P.ironDark, 'iron');
  }
  // Crimson silk ribbon bookmark extending across page bottom
  fillBox(g, 25, 43, 26, 25, 43, 30, P.crimsonBright, 'silk');
  // Cobalt glazed inkwell & thick cream quill feather (6-connected through LOD1!)
  drawCap(g, 12, 41, 24, 2.2, P.glazeCobalt, 'glaze');
  drawCap(g, 12, 42, 24, 2.3, P.glazeCobalt, 'glaze');
  drawCap(g, 12, 43, 24, 1.4, P.brassBright, 'brass');
  drawBeam(g, [12, 43, 24], [15, 50, 21], 0.95, 0.85, P.pageCream, 'plaster');

  // 7. Stacked gold-coin trays behind teller window & customer pass-through ledge
  function drawCoinTray(x0, z0, w, d, stacks = []) {
    fillBox(g, x0, 41, z0, x0 + w - 1, 42, z0 + d - 1, P.mahoganyDarkXY, 'timber');
    fillBox(g, x0 + 1, 42, z0 + 1, x0 + w - 2, 42, z0 + d - 2, P.velvetBurgundy, 'silk');
    for (const [ox, oz, h] of stacks) {
      fillBox(g, x0 + ox, 43, z0 + oz, x0 + ox + 1, 42 + h, z0 + oz + 1, (x, y, z) => (
        (y & 1) === 0 ? P.goldCoin : P.goldCoinEdge
      ), 'brass');
    }
  }
  drawCoinTray(45, 16, 16, 12, [
    [2, 2, 4], [5, 2, 6], [8, 2, 3], [11, 2, 5],
    [3, 6, 5], [6, 6, 7], [9, 6, 4], [12, 6, 3],
  ]);
  drawCoinTray(48, 30, 10, 6, [[2, 2, 3], [5, 2, 2]]);

  // 8. Compact iron-banded counter lockbox resting on right rear marble ledge (x = 89..101, z = 11..24)
  fillBox(g, 89, 41, 11, 101, 48, 23, P.mahoganyDarkXY, 'timber');
  fillBox(g, 89, 41, 11, 101, 42, 23, P.iron, 'iron');
  fillBox(g, 89, 47, 11, 101, 48, 23, P.iron, 'iron');
  fillBox(g, 92, 41, 10, 93, 48, 24, P.forged, 'forged_metal');
  fillBox(g, 97, 41, 10, 98, 48, 24, P.forged, 'forged_metal');
  fillBox(g, 94, 43, 24, 96, 46, 24, P.brassBright, 'brass');

  // 9. Warm brass banker's desk lamp (left rear ledge x = 14, z = 11)
  fillBox(g, 11, 41, 8, 17, 42, 14, P.brassDark, 'brass');
  fillBox(g, 13, 43, 10, 15, 51, 12, P.brass, 'brass');
  fillBox(g, 11, 51, 9, 17, 53, 15, P.glassGreenTint, 'glass');
  fillBox(g, 12, 49, 10, 16, 51, 14, P.flameCore, 'emissive_rune');
  fillBox(g, 12, 53, 10, 16, 54, 14, P.brassBright, 'brass');

  return finishGuild(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 5. `gld_druid_herbarium_specimen_cabinet` (2.00m x 2.30m x 0.90m)
 * Emeraldbough carved pale-birch botanical & apothecary archive cabinet with labeled
 * spice drawers, recessed leaf-specimen frames, dried herb bundles hanging from carved
 * antler pegs, tinted glaze jars & glowing amber-emerald spore jar (emissive_rune).
 * Occupied bounds: x = 4..83 (80 vox = 2.00m), y = 0..91 (92 vox = 2.30m), z = 4..39 (36 vox = 0.90m).
 */
export function buildDruidHerbariumSpecimenCabinet(ctx = {}) {
  const id = 'gld_druid_herbarium_specimen_cabinet';
  const g = makeGuildGrid(88, 100, 44, [
    'timber', 'endgrain', 'ashlar', 'brass', 'plaster',
    'silk', 'fabric', 'foliage', 'glaze', 'glass', 'emissive_rune',
  ]);
  const P = makeGuildPalettes();

  // 1. Grounded slate plinth pads & sculpted organic pale-birch root bracket feet (y = 0..6)
  for (const fx of [4, 72]) {
    for (const fz of [4, 28]) {
      fillBox(g, fx, 0, fz, fx + 11, 1, fz + 9, P.slateXZ, 'ashlar');
      fillBox(g, fx + 1, 2, fz + 1, fx + 10, 5, fz + 8, P.birchDarkXY, 'timber');
      fillBox(g, fx, 6, fz, fx + 11, 6, fz + 9, P.birchXZ, 'timber');
    }
  }
  // Arched root-carved front & side stretcher aprons connecting feet
  fillBox(g, 15, 4, 32, 72, 6, 35, P.birchDarkXY, 'timber');
  fillBox(g, 15, 4, 5, 72, 6, 8, P.birchDarkXY, 'timber');
  fillBox(g, 38, 3, 33, 49, 4, 35, P.birchDarkXY, 'timber');
  fillBox(g, 42, 3, 36, 45, 5, 36, P.brass, 'brass');

  // 2. Lower apothecary spice-drawer bank (x = 5..82, y = 7..36, z = 5..36)
  fillBox(g, 5, 7, 5, 82, 36, 35, (x, y, z) => (
    x <= 6 || x >= 81 ? P.birchZY(x, y, z) : P.birchXY(x, y, z)
  ), 'timber');
  // Beadboard vertical rear elevation with dado waist molding & brass corner straps (rich Back 3/4!)
  for (let x = 9; x <= 78; x += 6) {
    fillBox(g, x, 7, 4, x + 3, 81, 4, P.birchDarkXY, 'timber');
  }
  fillBox(g, 5, 36, 4, 82, 39, 4, P.birchDarkXY, 'timber');
  fillBox(g, 5, 58, 4, 82, 60, 4, P.birchDarkXY, 'timber');
  for (const bx of [6, 77]) {
    fillBox(g, bx, 36, 4, bx + 5, 39, 4, P.brass, 'brass');
    fillBox(g, bx, 74, 4, bx + 5, 76, 4, P.brass, 'brass');
  }
  // 4 columns x 3 rows = 12 labeled spice drawers (pulls/labels written on even Z=36..37 for crisp LOD1!)
  const drawerRows = [9, 18, 27];
  const drawerCols = [10, 27, 44, 61];
  for (let r = 0; r < drawerRows.length; r += 1) {
    for (let c = 0; c < drawerCols.length; c += 1) {
      const dx = drawerCols[c];
      const dy = drawerRows[r];
      fillBox(g, dx, dy, 35, dx + 14, dy + 6, 36, P.birchDarkXY, 'timber');
      fillBox(g, dx + 1, dy + 1, 36, dx + 13, dy + 5, 36, P.birchXY, 'timber');
      // Cream parchment botanical label card + antique brass cup-pull (even Z=36..37!)
      fillBox(g, dx + 4, dy + 4, 36, dx + 10, dy + 5, 37, P.labelCream, 'plaster');
      fillBox(g, dx + 5, dy + 1, 36, dx + 9, dy + 2, 37, P.brass, 'brass');
      fillBox(g, dx + 6, dy + 1, 36, dx + 8, dy + 2, 37, P.brassBright, 'brass');
    }
  }
  // Side carved leaf relief stiles
  for (const sx of [4, 83]) {
    fillBox(g, sx, 11, 10, sx, 33, 30, P.birchDarkZY, 'timber');
    fillBox(g, sx, 18, 17, sx, 26, 23, P.fernLeaf, 'foliage');
    fillBox(g, sx, 21, 19, sx, 23, 21, P.brassBright, 'brass');
  }

  // 3. Thick overhanging pale-birch potting & specimen counter ledge (x = 4..83, z = 4..39 = 0.90m!)
  fillBox(g, 4, 37, 4, 83, 39, 39, P.birchXZ, 'timber');
  fillBox(g, 4, 37, 39, 83, 39, 39, P.endgrainBirch, 'endgrain');
  fillBox(g, 4, 38, 39, 7, 39, 39, P.brass, 'brass');
  fillBox(g, 80, 38, 39, 83, 39, 39, P.brass, 'brass');

  // Stone mortar & pestle resting on right-front corner of counter ledge
  drawCap(g, 74, 40, 32, 3.0, P.graniteMortar, 'ashlar');
  drawCap(g, 74, 41, 32, 3.4, P.graniteMortar, 'ashlar');
  drawCap(g, 74, 42, 32, 3.4, P.graniteMortar, 'ashlar');
  drawCap(g, 74, 43, 32, 2.4, P.herbMid, 'foliage');
  drawBeam(g, [74, 43, 32], [77, 48, 34], 0.9, 0.75, P.marbleXZ, 'ashlar');

  // 4. Upper open botanical specimen hutch (y = 40..84, x = 5..82, z = 5..27)
  fillBox(g, 5, 40, 5, 82, 82, 8, P.birchXY, 'timber');
  fillBox(g, 5, 40, 5, 9, 82, 26, P.birchZY, 'timber');
  fillBox(g, 78, 40, 5, 82, 82, 26, P.birchZY, 'timber');
  // Subtle recessed interior sage-cream linen backing behind specimen alcoves
  fillBox(g, 10, 40, 9, 77, 79, 9, P.birchDarkXY, 'timber');
  // Internal bay dividers separating Left Specimen Bay (10..33), Center Spore Altar (36..51), Right Apothecary (54..77)
  fillBox(g, 33, 40, 9, 35, 79, 25, P.birchZY, 'timber');
  fillBox(g, 52, 40, 9, 54, 79, 25, P.birchZY, 'timber');
  // Horizontal shelves inside right apothecary bay & left upper bay
  fillBox(g, 54, 53, 9, 77, 54, 24, P.birchXZ, 'timber');
  fillBox(g, 54, 67, 9, 77, 68, 24, P.birchXZ, 'timber');
  fillBox(g, 10, 56, 9, 33, 57, 24, P.birchXZ, 'timber');

  // 5. Left bay recessed leaf-specimen shadow-box frames (3 botanical plates!)
  function drawSpecimenFrame(x0, y0, w, h, variant) {
    // Raised dark-birch frame molding on back wall (z = 10..12)
    fillBox(g, x0, y0, 10, x0 + w - 1, y0 + h - 1, 12, P.birchDarkXY, 'timber');
    fillBox(g, x0 + 2, y0 + 2, 10, x0 + w - 3, y0 + h - 3, 11, P.parchmentSheet, 'plaster');
    // Clear pressed leaf specimen silhouette in foliage (z = 11..12, surviving LOD1!)
    const mx = Math.round(x0 + w * 0.5);
    const my = Math.round(y0 + h * 0.5);
    if (variant === 'fern') {
      fillBox(g, mx, y0 + 3, 11, mx, y0 + h - 4, 12, P.herbDried, 'foliage');
      for (let fy = y0 + 5; fy <= y0 + h - 5; fy += 3) {
        const span = Math.max(2, Math.round(4 - Math.abs(fy - my) * 0.35));
        fillBox(g, mx - span, fy, 11, mx + span, fy + 1, 12, P.fernLeaf, 'foliage');
      }
    } else if (variant === 'oak') {
      fillBox(g, mx, y0 + 3, 11, mx, y0 + h - 4, 12, P.herbDark, 'foliage');
      drawEllipsoid(g, mx, my, 11.5, 3.6, 4.4, 0.8, P.herbMid, 'foliage');
      fillBox(g, mx - 4, my - 1, 11, mx + 4, my + 1, 12, P.herbDark, 'foliage');
    } else {
      for (const [ox, oy] of [[-2, 2], [2, 2], [0, -2]]) {
        drawEllipsoid(g, mx + ox, my + oy, 11.5, 2.2, 2.2, 0.8, P.mossBright, 'foliage');
      }
      fillBox(g, mx, y0 + 3, 11, mx, my, 12, P.herbDark, 'foliage');
    }
    // Tiny brass botanical catalog plaque at frame bottom
    fillBox(g, mx - 2, y0 + 1, 12, mx + 2, y0 + 1, 12, P.brassBright, 'brass');
  }
  drawSpecimenFrame(12, 41, 19, 14, 'oak');
  drawSpecimenFrame(11, 59, 10, 17, 'fern');
  drawSpecimenFrame(22, 59, 10, 17, 'clover');

  // 6. Central arched altar niche housing GLOWING AMBER-EMERALD SPORE JAR (emissive_rune!)
  // Arch frame top molding over center bay (y = 70..79)
  for (let x = 36; x <= 51; x += 1) {
    const nx = (x - 43.5) / 7.5;
    const archBot = Math.round(70 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6);
    fillBox(g, x, archBot, 10, x, 79, 25, P.birchDarkXY, 'timber');
    setSafe(g, x, archBot, 25, P.brassBright, 'brass');
  }
  // Ornate brass-and-oak altar plinth inside center niche (y = 40..43)
  fillBox(g, 37, 40, 13, 50, 42, 27, P.birchDarkXZ, 'timber');
  fillBox(g, 38, 42, 14, 49, 43, 26, P.brass, 'brass');
  // Wide translucent bell-jar glass shell + mossy base + luminous amber-emerald spore core!
  const jX = 43;
  const jZ = 20;
  fillBox(g, jX - 4, 44, jZ - 4, jX + 5, 45, jZ + 5, P.mossBright, 'foliage');
  // Luminous glowing spore cluster (thick 2x2+ bright amber-emerald core surviving LOD1!)
  drawEllipsoid(g, jX + 0.5, 51, jZ + 0.5, 3.2, 5.0, 3.2, (x, y, z) => (
    y >= 52 ? P.sporeCoreBright : P.sporeAmberEmerald
  ), 'emissive_rune');
  fillBox(g, jX - 2, 46, jZ - 2, jX + 3, 47, jZ + 3, P.herbMid, 'foliage');
  // Translucent faceted bell jar wall wrapping outer edges around the glowing spores
  for (let y = 44; y <= 58; y += 1) {
    const r = y >= 55 ? 5 - (y - 54) * 0.7 : 5;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.3 && d >= r - 0.9) {
          setSafe(g, jX + dx, y, jZ + dz, P.glassGreenTint, 'glass');
        }
      }
    }
  }
  // Cork stopper & gilded brass bell-jar cap finial
  drawCap(g, jX + 0.5, 59, jZ + 0.5, 3.6, P.brass, 'brass');
  drawCap(g, jX + 0.5, 60, jZ + 0.5, 2.2, P.cork, 'endgrain');
  fillBox(g, jX, 61, jZ, jX + 1, 63, jZ + 1, P.brassBright, 'brass');

  // 7. Right bay tinted glaze apothecary jars & translucent reagent flasks
  function drawApothJar(cx, yBase, cz, h, r, bodyFn, bodyMat, stopperFn) {
    for (let y = yBase; y < yBase + h; y += 1) {
      const rr = y === yBase + h - 1 ? Math.max(1.2, r - 0.7) : r;
      drawCap(g, cx, y, cz, rr, bodyFn, bodyMat);
    }
    drawCap(g, cx, yBase + h, cz, Math.max(1.0, r - 0.9), stopperFn, 'endgrain');
    // Subtle front cream specimen label strip
    if (h >= 5) {
      fillBox(g, cx - 1, yBase + 2, cz + Math.ceil(r), cx + 1, yBase + 3, cz + Math.ceil(r), P.labelCream, 'plaster');
    }
  }
  // Lower right shelf (y = 40)
  drawApothJar(59, 40, 17, 9, 2.7, P.glazeCeladon, 'glaze', P.cork);
  drawApothJar(66, 40, 16, 7, 2.5, P.glazeAmber, 'glaze', P.cork);
  drawApothJar(73, 40, 17, 10, 2.4, P.glazeCobalt, 'glaze', P.cork);
  // Middle right shelf (y = 55)
  drawApothJar(58, 55, 16, 8, 2.3, P.glazePlum, 'glaze', P.cork);
  drawApothJar(65, 55, 17, 9, 2.5, P.glassGreenTint, 'glass', P.cork);
  drawApothJar(72, 55, 16, 7, 2.6, P.glazeSage, 'glaze', P.cork);
  // Top right shelf (y = 69)
  drawApothJar(60, 69, 17, 7, 2.3, P.glassAmberTint, 'glass', P.cork);
  drawApothJar(67, 69, 16, 8, 2.5, P.glazeCream, 'glaze', P.cork);
  drawApothJar(73, 69, 17, 6, 2.2, P.glassBlueTint, 'glass', P.cork);

  // 8. Carved antler pegs & hanging dried herb bundles (strictly 6-connected 2x2 stems!)
  // Mounted along prominent outer-front crossbar below arched hood (y = 75..78, z = 25..31)
  fillBox(g, 8, 76, 24, 79, 78, 27, P.birchDarkXY, 'timber');
  const bundles = [
    { x: 15, col: P.herbDried, tip: P.lavender, len: 11 },
    { x: 26, col: P.herbDark, tip: P.driedRose, len: 10 },
    { x: 60, col: P.herbMid, tip: P.lavenderDark, len: 10 },
    { x: 71, col: P.herbDried, tip: P.herbMid, len: 11 },
  ];
  for (const b of bundles) {
    // Ivory carved antler peg projecting solidly out from front bar (2x2 base for LOD1!)
    fillBox(g, b.x, 76, 27, b.x + 1, 78, 32, P.antlerIvory, 'plaster');
    drawBeam(g, [b.x, 78, 31], [b.x - 1, 81, 33], 0.85, 0.75, P.antlerShade, 'plaster');
    // Twine hanging cord (2x2 cross-section!) & inverted dried herb bouquet
    fillBox(g, b.x, 72, 29, b.x + 1, 76, 30, P.twine, 'silk');
    fillBox(g, b.x - 1, 70, 28, b.x + 2, 72, 31, P.twine, 'silk');
    for (let dy = 0; dy < b.len; dy += 1) {
      const yy = 70 - dy;
      const spread = dy < 3 ? 1.8 : dy < 7 ? 2.6 : 1.9;
      drawEllipsoid(g, b.x + 0.5, yy, 29.5, spread, 1.0, spread, dy >= b.len - 3 ? b.tip : b.col, dy >= b.len - 3 ? 'fabric' : 'foliage');
    }
  }

  // 9. Scalloped pale-birch arched crown hood peaking at exact y = 91 (2.30m)
  fillBox(g, 4, 80, 4, 83, 82, 28, P.birchDarkXZ, 'timber');
  fillBox(g, 4, 82, 4, 83, 83, 29, P.birchXZ, 'timber');
  for (let x = 14; x <= 73; x += 1) {
    const nx = (x - 43.5) / 29.5;
    const archTop = Math.round(83 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 8);
    fillBox(g, x, 83, 5, x, archTop, 27, (xx, yy, zz) => (
      yy === archTop ? P.birchXZ(xx, yy, zz) : P.birchXY(xx, yy, zz)
    ), 'timber');
    fillBox(g, x, Math.max(83, archTop - 1), 27, x, archTop, 28, P.birchDarkXY, 'timber');
    fillBox(g, x, Math.max(83, archTop - 1), 4, x, archTop, 5, P.birchDarkXY, 'timber');
  }
  // Subtle dark-birch crest ridge strip along top peak + corner brass acorn caps
  fillBox(g, 41, 90, 6, 46, 91, 26, P.birchDarkXZ, 'timber');
  for (const cx of [5, 81]) {
    fillBox(g, cx, 84, 26, cx + 1, 85, 27, P.brassBright, 'brass');
  }
  // Trailing birch-vine leaf garland draped across crown cornice
  for (let x = 10; x <= 76; x += 4) {
    const waveY = 82 + Math.round(Math.sin(x * 0.25) * 2);
    drawEllipsoid(g, x, waveY, 29, 2.2, 1.8, 1.3, (x & 4) === 0 ? P.fernLeaf : P.mossBright, 'foliage');
  }
  // Carved Emeraldbough brass moon-leaf crest medallion centered at exact peak (y = 91!)
  fillBox(g, 39, 85, 28, 48, 89, 29, P.brassDark, 'brass');
  fillBox(g, 41, 86, 29, 46, 89, 29, P.brassBright, 'brass');
  fillBox(g, 42, 87, 29, 45, 91, 29, P.fernLeaf, 'foliage');
  fillBox(g, 43, 88, 29, 44, 91, 29, P.brassBright, 'brass');
  // Ornate brass side carrying rings with small dried herb sprigs hanging cleanly on outer flanks
  for (const hx of [4, 83]) {
    fillBox(g, hx, 58, 16, hx, 62, 20, P.brassDark, 'brass');
    fillBox(g, hx, 59, 17, hx, 61, 19, P.brassBright, 'brass');
    fillBox(g, hx, 53, 17, hx, 58, 19, P.twine, 'silk');
    fillBox(g, hx, 47, 16, hx, 53, 20, P.herbDried, 'foliage');
    fillBox(g, hx, 45, 17, hx, 48, 19, P.lavender, 'fabric');
  }

  return finishGuild(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const GUILD_INTERIOR_B_BUILDERS = Object.freeze({
  gld_merchant_vault_counting_counter: buildMerchantVaultCountingCounter,
  gld_druid_herbarium_specimen_cabinet: buildDruidHerbariumSpecimenCabinet,
});
