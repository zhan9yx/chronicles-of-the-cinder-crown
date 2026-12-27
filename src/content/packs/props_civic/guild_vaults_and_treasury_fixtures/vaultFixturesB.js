/**
 * @file src/content/packs/props_civic/guild_vaults_and_treasury_fixtures/vaultFixturesB.js
 * Pure-JS 0.025m micro-voxel sculptors for guild vaults & treasury fixtures 4-5:
 *   4. vlt_greyharbor_admiralty_sea_chest_rack     [kingdom_greyharbor_south, storage_chest]
 *   5. vlt_silverwoods_starlight_archive_reliquary [concord_emerald_bough, display_shelf]
 *
 * Every asset is grounded at minY === 0, 6-connected with rawPruned === 0 at LOD0,
 * LOD1 & downsampled grid, even-aligned for 0.00% drift, drawCalls <= 12,
 * zero matte_voxel, zero static fluids, RGB <= 0xf0.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawEvenChainVertical,
  drawEvenColumn,
  drawEvenOctagonSlab,
  drawEvenTube,
  drawTreasuryLantern,
  finishVaultProp,
  makeVaultGrid,
  makeVaultPalettes,
  setSafe,
  stampEven2,
} from './vaultCraftHelpers.js';

// ============================================================================
// 4. vlt_greyharbor_admiralty_sea_chest_rack (kingdom_greyharbor_south)
//    Heavy oak-and-iron admiralty customs strongbox rack on sturdy timber
//    trestle, brass spyglass case, wax-sealed shipping ledger stack, iron
//    padlock, and emerald harbor customs lamp (emissive_rune).
//    Exact occupied bounds: x:4..83 (80 -> 2.00m), y:0..83 (84 -> 2.10m), z:6..45 (40 -> 1.00m)
// ============================================================================
export function buildGreyharborAdmiraltySeaChestRack(ctx = {}) {
  const id = 'vlt_greyharbor_admiralty_sea_chest_rack';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
    'glass', 'iron', 'silk', 'stone', 'thatch', 'timber',
  ];
  const g = makeVaultGrid(88, 88, 52, mats);
  const P = makeVaultPalettes();

  // --- Weathered Salt-Granite Quay Base Flags (y=0..3, x:4..83, z:6..45) ---
  boxSafe(g, 4, 0, 6, 83, 1, 45, P.graniteDeep, 'stone');
  boxSafe(g, 6, 2, 8, 81, 3, 43, P.graniteXZ, 'ashlar');
  // Subtle ashlar stone curb edging front & rear
  boxSafe(g, 6, 2, 42, 81, 3, 43, P.graniteXY, 'ashlar');
  boxSafe(g, 6, 2, 8, 81, 3, 9, P.graniteXY, 'ashlar');
  // Corner forged-iron mooring tie-down bollards on quay apron
  for (const bx of [6, 80]) {
    boxSafe(g, bx, 4, 42, bx + 1, 5, 43, P.dwarfIron, 'forged_metal');
    boxSafe(g, bx, 4, 8, bx + 1, 5, 9, P.dwarfIron, 'forged_metal');
  }

  // --- Heavy Oak-and-Iron Admiralty Trestle Rack (x:6..81, y:4..57, z:10..41) ---
  // Four thick chamfered corner oak posts
  for (const px of [6, 78]) {
    for (const pz of [10, 38]) {
      boxSafe(g, px, 4, pz, px + 3, 41, pz + 3, P.harborOakXY, 'timber');
      // Forged-iron post base shoes gripping stone flags
      boxSafe(g, px, 4, pz, px + 3, 7, pz + 3, P.dwarfIron, 'forged_metal');
    }
    // End trestle horizontal tie stretchers & diagonal X-bracing
    boxSafe(g, px, 14, 14, px + 3, 17, 37, P.harborOakZY, 'timber');
    boxSafe(g, px, 38, 14, px + 3, 41, 37, P.harborOakZY, 'timber');
    drawEvenTube(g, [[px, 16, 14], [px, 38, 36]], P.harborOakDark, 'timber');
    drawEvenTube(g, [[px, 16, 36], [px, 38, 14]], P.harborOakDark, 'timber');
    // Exposed oak endgrain tenon pegs
    boxSafe(g, px, 14, 10, px + 3, 17, 11, P.harborOakEnd, 'endgrain');
    boxSafe(g, px, 14, 40, px + 3, 17, 41, P.harborOakEnd, 'endgrain');
  }

  // Lower heavy slatted timber shelf supporting the twin strongboxes (y=14..17)
  boxSafe(g, 10, 14, 12, 77, 17, 39, P.harborOakXZ, 'timber');
  // Front & rear shelf apron iron gusset straps
  boxSafe(g, 10, 14, 40, 77, 15, 41, P.dwarfIronMid, 'iron');
  boxSafe(g, 10, 14, 10, 77, 15, 11, P.dwarfIronMid, 'iron');
  // Center divider upright pier separating left sea-chest & right dispatch box
  boxSafe(g, 44, 18, 12, 47, 41, 39, P.harborOakXY, 'timber');
  boxSafe(g, 44, 18, 38, 47, 41, 41, P.dwarfIron, 'iron');

  // Upper heavy admiralty counter deck (y=42..45)
  boxSafe(g, 6, 42, 10, 81, 45, 41, P.harborOakXZ, 'timber');
  // Exposed deck endgrain plank butts along left & right edges
  boxSafe(g, 6, 42, 12, 7, 45, 39, P.harborOakEnd, 'endgrain');
  boxSafe(g, 80, 42, 12, 81, 45, 39, P.harborOakEnd, 'endgrain');
  // Brass corner edge-protectors wrapping upper deck
  for (const bx of [6, 78]) {
    boxSafe(g, bx, 42, 38, bx + 3, 45, 41, P.brassMid, 'brass');
    boxSafe(g, bx, 42, 10, bx + 3, 45, 13, P.brassMid, 'brass');
  }

  // Rear Admiralty Backboard Rail with Iron Straps, Rope Coil & Crest Medallion (z:10..13, y:46..57)
  boxSafe(g, 6, 46, 10, 11, 57, 13, P.harborOakXY, 'timber');
  boxSafe(g, 12, 46, 10, 73, 55, 13, P.harborOakXY, 'timber');
  boxSafe(g, 74, 46, 10, 81, 57, 13, P.harborOakXY, 'timber');
  boxSafe(g, 6, 56, 10, 81, 57, 13, P.harborOakDark, 'timber');
  // Rear vertical iron reinforcement straps & brass carriage bolts for crisp Back 3/4 view
  for (const sx of [20, 42, 62]) {
    boxSafe(g, sx, 46, 10, sx + 1, 55, 10, P.dwarfIron, 'forged_metal');
    setSafe(g, sx, 50, 10, P.goldBright, 'brass');
  }
  // Admiralty gold-and-navy anchor crest shield mounted center-backboard
  boxSafe(g, 36, 46, 14, 49, 55, 15, P.navyVelvet, 'silk');
  boxSafe(g, 42, 48, 15, 43, 53, 15, P.goldBright, 'brass');
  boxSafe(g, 40, 52, 15, 45, 53, 15, P.goldBright, 'brass');
  boxSafe(g, 38, 48, 15, 47, 49, 15, P.goldBright, 'brass');
  // Sculpted stepped octagonal coiled hemp hawser resting clearly on front-left stone apron
  drawEvenOctagonSlab(g, 18, 4, 7, 34, 6, 6, P.hempRopeDark, 'thatch');
  drawEvenOctagonSlab(g, 18, 8, 11, 34, 5, 5, P.hempRope, 'thatch');
  boxSafe(g, 16, 4, 32, 19, 11, 35, P.harborOakDark, 'timber');

  // --- Lower-Left: Massive Banded Iron-and-Oak Admiralty Sea-Chest (x:10..43, y:18..37, z:16..39) ---
  boxSafe(g, 10, 18, 16, 43, 33, 39, P.harborOakXY, 'timber');
  // Arched barrel-slat chest lid rising cleanly up to y=39 (with 2-vox air gap under deck y=42)
  boxSafe(g, 10, 34, 18, 43, 37, 37, P.harborOakXZ, 'timber');
  boxSafe(g, 12, 38, 22, 41, 39, 33, P.harborOakXZ, 'timber');
  // Heavy iron strapping bands wrapping over barrel lid
  for (const bx of [12, 26, 38]) {
    boxSafe(g, bx, 18, 16, bx + 3, 33, 39, P.dwarfIron, 'forged_metal');
    boxSafe(g, bx, 34, 18, bx + 3, 37, 37, P.dwarfIron, 'forged_metal');
    boxSafe(g, bx, 38, 22, bx + 3, 39, 33, P.dwarfIronHi, 'iron');
  }
  // Raised brass corner studs on chest front face
  for (const bx of [13, 27, 39]) {
    setSafe(g, bx, 22, 39, P.goldBright, 'brass');
    setSafe(g, bx, 30, 39, P.goldBright, 'brass');
  }
  // Bold Forged-Iron Padlock & Hasp hanging from front center band (z:40..43)
  boxSafe(g, 24, 28, 40, 31, 33, 41, P.brassMid, 'brass');
  boxSafe(g, 26, 22, 40, 29, 27, 43, P.dwarfIron, 'forged_metal');
  boxSafe(g, 26, 28, 42, 29, 29, 43, P.dwarfIronHi, 'iron');
  boxSafe(g, 26, 24, 43, 27, 25, 43, P.goldBright, 'brass');

  // --- Lower-Right: Brass-Bound Mahogany Customs Dispatch Chest (x:48..77, y:18..35, z:16..39) ---
  boxSafe(g, 48, 18, 16, 77, 35, 39, P.mahogXY, 'timber');
  boxSafe(g, 48, 34, 16, 77, 35, 39, P.mahogXZ, 'timber');
  // Brass corner edge brackets & twin front clasps
  for (const bx of [48, 74]) {
    boxSafe(g, bx, 18, 16, bx + 3, 35, 19, P.brassMid, 'brass');
    boxSafe(g, bx, 18, 36, bx + 3, 35, 39, P.brassMid, 'brass');
  }
  for (const cx of [54, 68]) {
    boxSafe(g, cx, 28, 40, cx + 3, 33, 41, P.goldBright, 'brass');
  }
  // Stamped front brass customs nameplate
  boxSafe(g, 60, 22, 40, 65, 25, 41, P.brassBright, 'brass');

  // --- Upper Deck Admiralty Customs Instruments (y:46..59) ---
  // 1. Open Brass Spyglass Presentation Case (x:10..35, z:18..35)
  boxSafe(g, 10, 46, 18, 35, 49, 35, P.mahogXZ, 'timber');
  // Deep navy velvet recessed cradle bed
  boxSafe(g, 12, 48, 20, 33, 49, 33, P.navyVelvet, 'silk');
  // Open hinged upright wooden case lid tilted against rear rail
  boxSafe(g, 10, 50, 18, 35, 57, 21, P.mahogXY, 'timber');
  boxSafe(g, 12, 50, 22, 33, 55, 23, P.navyVelvet, 'silk');
  // Telescopic stepped polished brass spyglass raised on twin cradles for Front visibility
  boxSafe(g, 14, 50, 24, 15, 51, 29, P.brassDark, 'brass');
  boxSafe(g, 28, 50, 24, 29, 51, 29, P.brassDark, 'brass');
  boxSafe(g, 14, 52, 24, 21, 55, 29, P.brassBright, 'brass');
  boxSafe(g, 22, 52, 25, 27, 54, 28, P.goldBright, 'brass');
  boxSafe(g, 28, 52, 26, 31, 53, 27, P.brassDark, 'brass');
  // Clear harbor lens glazing gleaming at spyglass objective end (2x2x2 even-aligned)
  boxSafe(g, 12, 52, 26, 13, 53, 27, P.emeraldGlass, 'glass');

  // 2. Wax-Sealed Shipping Ledger Stack (x:40..61, z:18..37)
  // Bottom thick navy folio
  boxSafe(g, 40, 46, 18, 61, 49, 37, P.ledgerNavy, 'fabric');
  boxSafe(g, 42, 47, 36, 59, 48, 37, P.parchmentCream, 'fabric');
  // Middle oxblood folio rotated slightly offset
  boxSafe(g, 42, 50, 20, 61, 53, 35, P.ledgerOxblood, 'fabric');
  boxSafe(g, 44, 51, 34, 59, 52, 35, P.parchmentCream, 'fabric');
  // Top teal customs manifest ledger with trailing crimson wax seal & ribbon
  boxSafe(g, 40, 54, 22, 57, 57, 35, P.ledgerTeal, 'fabric');
  boxSafe(g, 46, 56, 36, 49, 57, 37, P.waxSealRed, 'silk');
  boxSafe(g, 46, 58, 28, 49, 59, 31, P.waxSealRed, 'silk');
  // Standing brass wax-seal stamp beside ledger
  boxSafe(g, 58, 46, 36, 61, 49, 39, P.goldBright, 'brass');
  boxSafe(g, 58, 50, 36, 61, 53, 39, P.harborOakEnd, 'endgrain');

  // 3. Rolled Harbor Customs Chart Tied with Hemp Twine (x:64..77, z:20..35)
  boxSafe(g, 64, 46, 20, 77, 49, 31, P.parchmentRoll, 'fabric');
  boxSafe(g, 64, 46, 24, 77, 49, 27, P.hempRope, 'thatch');

  // --- Iron Davit Arm & Emerald Harbor Customs Lamp (x:74..77, z:12..28, y:46..83) ---
  drawEvenColumn(g, 74, 46, 81, 12, P.dwarfIron, 'forged_metal');
  boxSafe(g, 72, 46, 10, 77, 49, 15, P.brassMid, 'brass');
  // Arched iron davit arm curving smoothly forward over customs deck
  drawEvenTube(g, [
    [74, 80, 12],
    [74, 82, 16],
    [74, 82, 22],
    [74, 80, 28],
  ], P.dwarfIronHi, 'iron');
  drawEvenChainVertical(g, 74, 28, 79, 76, P.dwarfIron, P.dwarfIronHi, 'iron');
  // Bright Emerald Harbor Customs Beacon Lamp (emissive_rune survives LOD1!)
  drawTreasuryLantern(g, 74, 76, 28, {
    coreH: 8,
    half: 2,
    frameCol: P.dwarfIron,
    frameHi: P.brassBright,
    frameMat: 'iron',
    accentCol: P.goldBright,
    accentMat: 'brass',
    glowCol: P.harborEmeraldGlow,
    glassCol: P.emeraldGlass,
  });
  // Solidify even-aligned sea-glass beacon paperweight corner on deck so 'glass' survives LOD1
  boxSafe(g, 66, 46, 34, 69, 47, 37, P.emeraldGlass, 'glass');

  return finishVaultProp(id, g, ctx, {
    polityId: 'kingdom_greyharbor_south',
    hasEmissive: true,
  });
}

// ============================================================================
// 5. vlt_silverwoods_starlight_archive_reliquary (concord_emerald_bough)
//    Living pale-silverwood carved archive vitrine housing luminous
//    turquoise-jade ley-crystal prism pillars (emissive_rune), ribbon-bound
//    parchment scrolls, and filigree leaf-clasped pedestal.
//    Exact occupied bounds: x:4..67 (64 -> 1.60m), y:0..91 (92 -> 2.30m), z:6..49 (44 -> 1.10m)
// ============================================================================
export function buildSilverwoodsStarlightArchiveReliquary(ctx = {}) {
  const id = 'vlt_silverwoods_starlight_archive_reliquary';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'foliage', 'glass', 'glaze', 'silk', 'stone', 'timber',
  ];
  const g = makeVaultGrid(72, 96, 56, mats);
  const P = makeVaultPalettes();

  const cx = 34;
  const cz = 26;

  // --- Broad Octagonal Pale Stone Plinth & Curbed Woodland Moss Roots (y:0..5, x:4..67, z:6..49) ---
  // Chamfered stone base steps reaching exact bounds x:4..67, z:6..49 with sculpted curb border
  boxSafe(g, 16, 0, 6, 51, 1, 49, P.elvenStoneDeep, 'stone');
  boxSafe(g, 4, 0, 18, 67, 1, 37, P.elvenStoneDeep, 'stone');
  boxSafe(g, 10, 0, 12, 57, 1, 43, P.elvenStoneDeep, 'stone');
  boxSafe(g, 6, 0, 14, 65, 1, 41, P.elvenStoneDeep, 'stone');
  // Corner plinth curbing stones + delicate emerald moss cushions wrapping roots
  for (const [cx1, cz1] of [[16, 6], [50, 6], [16, 48], [50, 48]]) {
    boxSafe(g, cx1, 2, cz1, cx1 + 1, 2, cz1 + 1, P.elvenStoneXY, 'ashlar');
  }
  drawEvenOctagonSlab(g, cx, 2, 3, cz, 24, 18, P.elvenStoneXY, 'ashlar');
  drawEvenOctagonSlab(g, cx, 4, 5, cz, 20, 15, P.elvenStoneXZ, 'ashlar');

  // Richer emerald moss cushions & fern tufts tucked snugly against stepped pedestal base
  const mossPads = [
    [10, 2, 16], [58, 2, 14], [12, 2, 38], [56, 2, 40],
    [22, 2, 42], [44, 2, 10], [8, 2, 26], [58, 2, 26],
  ];
  for (const [mx, my, mz] of mossPads) {
    stampEven2(g, mx, my, mz, P.elvenLeafMid, 'foliage');
    stampEven2(g, mx + 2, my, mz, P.elvenLeafHi, 'foliage');
  }

  // --- Waisted Fluted Pedestal with Filigree Leaf Clasps (y:6..25) ---
  drawEvenOctagonSlab(g, cx, 6, 17, cz, 14, 12, P.elvenStoneXY, 'ashlar');
  // Recessed gilded waist band
  drawEvenOctagonSlab(g, cx, 10, 13, cz, 12, 10, P.brassDark, 'brass');
  // Upper sculpted archive vitrine deck cradling the silverwood pavilion
  drawEvenOctagonSlab(g, cx, 18, 21, cz, 18, 14, P.silverwoodXZ, 'timber');
  drawEvenOctagonSlab(g, cx, 22, 25, cz, 22, 16, P.elvenStoneXZ, 'ashlar');
  // Gilded brass bevel trim around archive deck edge
  drawEvenOctagonSlab(g, cx, 24, 25, cz, 23, 17, P.brassMid, 'brass');
  drawEvenOctagonSlab(g, cx, 24, 25, cz, 20, 14, P.silverwoodXZ, 'timber');

  // 4 Sweeping Filigree Emerald Leaf & Brass Clasps Embracing the Pedestal
  const claspDirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [dx, dz] of claspDirs) {
    drawEvenTube(g, [
      [cx + dx * 16, 4, cz + dz * 12],
      [cx + dx * 14, 10, cz + dz * 10],
      [cx + dx * 16, 18, cz + dz * 12],
      [cx + dx * 20, 24, cz + dz * 14],
    ], P.brassBright, 'brass');
    // Sculpted emerald leaf blade rising inside each golden clasp
    drawEvenTube(g, [
      [cx + dx * 12, 6, cz + dz * 10],
      [cx + dx * 14, 14, cz + dz * 10],
      [cx + dx * 18, 20, cz + dz * 12],
    ], P.elvenLeafMid, 'foliage');
    stampEven2(g, cx + dx * 18, 22, cz + dz * 12, P.elvenLeafHi, 'foliage');
  }

  // --- Living Pale-Silverwood Carved Archive Vitrine Frame (y:26..91) ---
  // Four gracefully bowed corner silverwood ribs converging into pointed elven canopy
  const ribCorners = [
    [14, 12], [54, 12], [14, 40], [54, 40],
  ];
  for (const [rx, rz] of ribCorners) {
    const sx = rx < cx ? 1 : -1;
    const sz = rz < cz ? 1 : -1;
    // Grounded flared root foot seated cleanly into deck
    drawEvenTube(g, [
      [rx, 26, rz],
      [rx, 42, rz],
      [rx + sx * 2, 58, rz + sz * 2],
      [rx + sx * 6, 72, rz + sz * 4],
      [cx + (rx < cx ? -4 : 4), 84, cz + (rz < cz ? -2 : 2)],
      [cx, 88, cz],
    ], P.silverwoodXY, 'timber');
    // Side carved silverwood endgrain medallions at pillar base & shoulder
    stampEven2(g, rx, 26, rz, P.silverwoodEnd, 'endgrain');
    stampEven2(g, rx + sx * 2, 58, rz + sz * 2, P.brassBright, 'brass');
  }
  // Curved arched silverwood transom rails linking upper ribs
  drawEvenTube(g, [[14, 62, 12], [26, 68, 12], [44, 68, 12], [54, 62, 12]], P.silverwoodShade, 'timber');
  drawEvenTube(g, [[14, 62, 40], [26, 68, 40], [44, 68, 40], [54, 62, 40]], P.silverwoodShade, 'timber');
  drawEvenTube(g, [[14, 62, 12], [14, 68, 26], [14, 62, 40]], P.silverwoodShade, 'timber');
  drawEvenTube(g, [[54, 62, 12], [54, 68, 26], [54, 62, 40]], P.silverwoodShade, 'timber');
  // Delicate gilded filigree canopy halo ring tying the upper ribs together at y=72..73
  drawEvenTube(g, [[20, 72, 16], [48, 72, 16]], P.brassBright, 'brass');
  drawEvenTube(g, [[20, 72, 36], [48, 72, 36]], P.brassBright, 'brass');
  drawEvenTube(g, [[20, 72, 16], [20, 72, 36]], P.brassBright, 'brass');
  drawEvenTube(g, [[48, 72, 16], [48, 72, 36]], P.brassBright, 'brass');
  // Subtle hanging elven brass drop finials under the front/rear arches
  boxSafe(g, 34, 64, 12, 35, 67, 13, P.brassBright, 'brass');
  boxSafe(g, 34, 64, 40, 35, 67, 41, P.brassBright, 'brass');

  // Pointed Elven Leaf-Filigree Spire Finial Crowning Canopy (y:86..91)
  boxSafe(g, cx - 2, 84, cz - 2, cx + 3, 87, cz + 3, P.brassBright, 'brass');
  boxSafe(g, cx, 88, cz, cx + 1, 91, cz + 1, P.goldBright, 'brass');
  // Draped silverwood ivy tendrils weaving lightly around outer rear ribs
  drawEvenTube(g, [[14, 66, 12], [14, 52, 12], [16, 42, 12]], P.elvenLeafMid, 'foliage');
  drawEvenTube(g, [[54, 66, 12], [54, 54, 12], [52, 44, 12]], P.elvenLeafHi, 'foliage');

  // Clear Crystal-Glass Vitrine Corner Panes (leaving front & sides open to showcase crystals!)
  for (const gx of [14, 54]) {
    boxSafe(g, gx, 30, 14, gx + 1, 57, 17, P.crystalGlass, 'glass');
    boxSafe(g, gx, 30, 36, gx + 1, 57, 39, P.crystalGlass, 'glass');
  }
  // Subtle glazed teal ceramic lotus collar beneath central crystal socket
  drawEvenOctagonSlab(g, cx, 26, 29, cz, 9, 9, P.crystalGlazeBase, 'glaze');

  // --- Luminous Turquoise-Jade Ley-Crystal Prism Pillars (emissive_rune, survives LOD1!) ---
  // Hero central stepped hexagonal crystal obelisk (x:30..39, z:22..31, y:30..75)
  boxSafe(g, cx - 2, 30, cz - 2, cx + 3, 67, cz + 3, P.leyCrystalGlow, 'emissive_rune');
  boxSafe(g, cx - 4, 34, cz - 1, cx + 5, 59, cz + 2, P.leyCrystalGlow, 'emissive_rune');
  boxSafe(g, cx - 1, 34, cz - 4, cx + 2, 59, cz + 5, P.leyCrystalGlow, 'emissive_rune');
  // Tapered crystal obelisk apex piercing toward canopy
  boxSafe(g, cx, 68, cz, cx + 1, 75, cz + 1, P.leyCrystalGlow, 'emissive_rune');
  // Gilded brass retaining calyx wrapping central crystal waist
  for (const [bx, bz] of [[cx - 4, cz - 2], [cx + 4, cz - 2], [cx - 4, cz + 2], [cx + 4, cz + 2]]) {
    boxSafe(g, bx, 30, bz, bx + 1, 37, bz + 1, P.brassBright, 'brass');
  }

  // Flanking Left Ley-Crystal Prism Pillar
  drawEvenOctagonSlab(g, 22, 26, 29, 22, 4, 4, P.brassDark, 'brass');
  boxSafe(g, 20, 30, 20, 23, 49, 23, P.leyCrystalGlow, 'emissive_rune');
  boxSafe(g, 20, 50, 20, 21, 53, 21, P.leyCrystalGlow, 'emissive_rune');
  // Flanking Right Ley-Crystal Prism Pillar
  drawEvenOctagonSlab(g, 46, 26, 29, 22, 4, 4, P.brassDark, 'brass');
  boxSafe(g, 44, 30, 20, 47, 51, 23, P.leyCrystalGlow, 'emissive_rune');
  boxSafe(g, 46, 52, 20, 47, 55, 21, P.leyCrystalGlow, 'emissive_rune');

  // --- Ribbon-Bound Parchment Scrolls & Illuminated Front Lectern (y:26..37, z:30..41) ---
  // Left scroll bundle (3 stacked horizontal parchment cylinders bound in jade silk)
  boxSafe(g, 18, 26, 32, 29, 29, 37, P.parchmentRoll, 'fabric');
  boxSafe(g, 22, 26, 32, 25, 29, 37, P.ribbonJade, 'silk');
  boxSafe(g, 18, 30, 34, 29, 33, 37, P.parchmentRoll, 'fabric');
  boxSafe(g, 24, 30, 34, 25, 33, 37, P.ribbonGold, 'silk');
  setSafe(g, 17, 27, 34, P.silverwoodEnd, 'endgrain');
  setSafe(g, 30, 27, 34, P.silverwoodEnd, 'endgrain');

  // Right scroll bundle + glazed ink phial
  boxSafe(g, 40, 26, 32, 51, 29, 37, P.parchmentRoll, 'fabric');
  boxSafe(g, 44, 26, 32, 47, 29, 37, P.ribbonGold, 'silk');
  boxSafe(g, 44, 30, 32, 49, 33, 37, P.crystalGlazeBase, 'glaze');
  setSafe(g, 39, 27, 34, P.silverwoodEnd, 'endgrain');
  setSafe(g, 52, 27, 34, P.silverwoodEnd, 'endgrain');

  // Center-Front Illuminated Star-Chart Scroll Lectern
  boxSafe(g, 32, 26, 36, 37, 29, 39, P.brassMid, 'brass');
  boxSafe(g, 30, 30, 34, 39, 33, 41, P.silverwoodXZ, 'timber');
  boxSafe(g, 32, 32, 36, 37, 33, 41, P.parchmentCream, 'fabric');
  boxSafe(g, 34, 33, 38, 35, 33, 41, P.ribbonJade, 'silk');

  // Ground rear-front decorative silverwood plinth trim ring for crisp silhouette from back 3/4
  drawEvenOctagonSlab(g, cx, 26, 27, 16, 10, 4, P.silverwoodShade, 'timber');
  // Small glowing ley-shard accent perched solidly behind main crystal
  boxSafe(g, 32, 28, 14, 35, 37, 17, P.leyCrystalGlow, 'emissive_rune');

  return finishVaultProp(id, g, ctx, {
    polityId: 'concord_emerald_bough',
    hasEmissive: true,
  });
}
