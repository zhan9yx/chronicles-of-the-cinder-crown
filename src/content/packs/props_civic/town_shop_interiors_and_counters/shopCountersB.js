/**
 * @file src/content/packs/props_civic/town_shop_interiors_and_counters/shopCountersB.js
 * Hero retail shop counters 4-5 for `pack_town_shop_interiors_and_counters` (vs = 0.025m):
 *   4. shp_greyharbor_jeweler_velvet_showcase       (display_shelf, kingdom_greyharbor_south)
 *   5. shp_ironthorn_general_store_drygoods_counter (counter, marches_ironthorn)
 */

import {
  boxSafe,
  buildCenteredGlassPanes,
  clearBoxSafe,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenTube,
  drawHangingShopLamp,
  finishShopProp,
  makeShopGrid,
  makeShopPalettes,
  measureOccupiedBounds,
  setSafe,
} from './shared.js';

// ============================================================================
// 4. shp_greyharbor_jeweler_velvet_showcase (2.20 x 1.75 x 1.00m, vs = 0.025m)
//    Occupied bounds: x = 4..91 (88), y = 0..69 (70), z = 4..43 (40)
// ============================================================================
export function buildGreyharborJewelerVelvetShowcase(ctx = {}) {
  const id = 'shp_greyharbor_jeweler_velvet_showcase';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'forged_metal',
    'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
  ];
  const g = makeShopGrid(96, 76, 48, mats);
  const P = makeShopPalettes();

  // --- Grounded Dark-Walnut Pedestal Cabinet & Central Open Strongbox Alcove (y = 0..37) ---
  // Broad stepped plinth base grounded flush across y = 0..3, exact x = 4..91, z = 4..43!
  boxSafe(g, 4, 0, 4, 91, 3, 43, P.walnutDarkXY, 'timber');
  // Burnished brass toe kickplate trim framing entire plinth
  boxSafe(g, 4, 1, 42, 91, 2, 43, P.brassDark, 'brass');
  boxSafe(g, 4, 1, 4, 91, 2, 5, P.brassDark, 'brass');
  boxSafe(g, 4, 1, 4, 5, 2, 43, P.brassDark, 'brass');
  boxSafe(g, 90, 1, 4, 91, 2, 43, P.brassDark, 'brass');

  // Left & right lockable dark-walnut pedestal cabinets (x = 6..27 and x = 68..89)
  for (const px0 of [6, 68]) {
    boxSafe(g, px0, 4, 6, px0 + 21, 35, 41, P.walnutXY, 'timber');
    // Front (+Z) mitered coffered walnut panel + brass keyhole escutcheon!
    boxSafe(g, px0 + 4, 9, 41, px0 + 17, 30, 41, P.walnutDarkXY, 'timber');
    boxSafe(g, px0 + 3, 8, 41, px0 + 18, 8, 42, P.brass, 'brass');
    boxSafe(g, px0 + 3, 31, 41, px0 + 18, 31, 42, P.brass, 'brass');
    boxSafe(g, px0 + 10, 19, 41, px0 + 11, 23, 42, P.brassBright, 'brass');
    // Rear (-Z) clerk velvet-lined shallow pull drawers with brass pulls
    for (const dy of [12, 24]) {
      boxSafe(g, px0 + 3, dy, 5, px0 + 18, dy + 7, 6, P.walnutDarkXY, 'timber');
      boxSafe(g, px0 + 9, dy + 3, 4, px0 + 12, dy + 4, 5, P.brassBright, 'brass');
    }
    // Exposed sawn dark-walnut endgrain cheek inlay
    const outerX = px0 < 40 ? px0 : px0 + 21;
    boxSafe(g, outerX, 12, 12, outerX, 27, 35, P.walnutDarkZY, 'timber');
    boxSafe(g, outerX, 16, 16, outerX, 23, 31, P.brassDark, 'brass');
    boxSafe(g, outerX, 17, 17, outerX, 22, 30, P.walnutZY, 'timber');
  }
  // 4 fluted corner pilasters projecting crisply to x = 4..91
  for (const [cx, cz] of [[4, 6], [88, 6], [4, 38], [88, 38]]) {
    boxSafe(g, cx, 4, cz, cx + 3, 35, cz + 3, P.walnutDarkZY, 'timber');
    boxSafe(g, cx, 32, cz, cx + 3, 34, cz + 3, P.brass, 'brass');
    boxSafe(g, cx, 5, cz, cx + 3, 6, cz + 3, P.brassDark, 'brass');
  }
  // Solid rear panel bridging upper half of central alcove so clerk sees clean walnut wainscoting
  boxSafe(g, 28, 4, 6, 67, 35, 11, P.walnutDarkXY, 'timber');
  // Brass Greyharbor Jeweler Guild Crest plaque on rear panel (-Z)
  boxSafe(g, 40, 16, 5, 55, 25, 6, P.brassDark, 'brass');
  boxSafe(g, 42, 18, 5, 53, 23, 5, P.parchment, 'plaster');
  boxSafe(g, 46, 20, 5, 49, 21, 5, P.gemSapphire, 'glaze');

  // --- Locked Riveted Iron Cash-Strongbox nested inside Central Open Vault Alcove! ---
  // Heavy iron strongbox (x = 34..61, y = 4..23, z = 14..37)
  boxSafe(g, 34, 4, 14, 61, 19, 37, P.ironDark, 'iron');
  // Curved arched iron lid (y = 20..23)
  boxSafe(g, 34, 20, 16, 61, 21, 35, P.iron, 'iron');
  boxSafe(g, 36, 22, 18, 59, 23, 33, P.iron, 'forged_metal');
  // Heavy forged-iron reinforcing corner straps with gleaming brass rivet studs!
  for (const sx of [34, 47, 60]) {
    boxSafe(g, sx, 4, 13, sx + 1, 21, 38, P.iron, 'forged_metal');
    boxSafe(g, sx, 6, 38, sx + 1, 7, 38, P.brassBright, 'brass');
    boxSafe(g, sx, 16, 38, sx + 1, 17, 38, P.brassBright, 'brass');
  }
  // Ornate gilded brass padlock & dial lockplate facing front (+Z)
  boxSafe(g, 45, 11, 38, 50, 17, 39, P.brassDark, 'brass');
  boxSafe(g, 46, 12, 39, 49, 16, 39, P.brassBright, 'brass');
  boxSafe(g, 47, 13, 39, 48, 15, 39, P.ironDark, 'iron'); // keyhole slot
  // Twin forged-iron side carrying bail handles
  boxSafe(g, 32, 12, 22, 33, 15, 29, P.brass, 'brass');
  boxSafe(g, 62, 12, 22, 63, 15, 29, P.brass, 'brass');
  // Subtle cream merchant appraisal ledger stack tucked above strongbox alcove? No, keep alcove crisp!
  boxSafe(g, 28, 30, 12, 67, 35, 39, P.walnutDarkXZ, 'timber'); // upper vault lintel soffit beam

  // --- Overhanging Polished Dark-Walnut Table Slab & Indigo Velvet Vitrine Deck (y = 36..41) ---
  boxSafe(g, 4, 36, 4, 91, 39, 43, P.walnutXZ, 'timber');
  boxSafe(g, 4, 37, 43, 91, 38, 43, P.brassBright, 'brass');
  boxSafe(g, 4, 37, 4, 91, 38, 4, P.brassDark, 'brass');
  boxSafe(g, 4, 38, 22, 4, 39, 25, P.endgrainDark, 'endgrain');
  boxSafe(g, 91, 38, 22, 91, 39, 25, P.endgrainDark, 'endgrain');

  // --- Brass-Framed Glass Display Vitrine (x = 6..89, y = 40..57, z = 6..41) ---
  // Raised brass frame sill lip & plush indigo velvet showcase bed!
  boxSafe(g, 6, 40, 6, 89, 41, 41, P.brassDark, 'brass');
  boxSafe(g, 8, 41, 8, 87, 41, 39, P.velvetIndigo, 'silk');
  // Deep indigo velvet stepped inner display platform runner for jewelry contrast
  boxSafe(g, 14, 42, 14, 81, 43, 27, P.velvetIndigoDeep, 'silk');
  boxSafe(g, 14, 42, 27, 81, 42, 27, P.brassBright, 'brass');
  // 4 slender vertical brass & walnut vitrine corner stanchions (solid up to y = 57!)
  for (const [mx, mz] of [[6, 6], [88, 6], [6, 40], [88, 40]]) {
    boxSafe(g, mx, 42, mz, mx + 1, 55, mz + 1, P.brass, 'brass');
    boxSafe(g, mx, 42, mz, mx + 1, 43, mz + 1, P.brassBright, 'brass');
    boxSafe(g, mx, 54, mz, mx + 1, 55, mz + 1, P.brassBright, 'brass');
  }
  // Center slender brass front/rear glazing mullion bars
  boxSafe(g, 33, 42, 40, 34, 55, 41, P.brassDark, 'brass');
  boxSafe(g, 61, 42, 40, 62, 55, 41, P.brassDark, 'brass');
  boxSafe(g, 33, 42, 6, 34, 55, 7, P.brassDark, 'brass');
  boxSafe(g, 61, 42, 6, 62, 55, 7, P.brassDark, 'brass');
  // Top stepped brass vitrine roof framing (clear transparent top glassPanes!)
  boxSafe(g, 6, 56, 6, 89, 57, 7, P.brass, 'brass');
  boxSafe(g, 6, 56, 40, 89, 57, 41, P.brass, 'brass');
  boxSafe(g, 6, 56, 6, 7, 57, 41, P.brass, 'brass');
  boxSafe(g, 88, 56, 6, 89, 57, 41, P.brass, 'brass');
  boxSafe(g, 33, 56, 6, 34, 57, 41, P.brassDark, 'brass');
  boxSafe(g, 61, 56, 6, 62, 57, 41, P.brassDark, 'brass');

  // --- 3 Raised Indigo Velvet Necklace Busts inside the Vitrine! ---
  const drawNecklaceBust = (cx, cz, gemCol, gemHiCol, baseH) => {
    // Turned brass pedestal foot resting on velvet platform (y = 44..45)
    drawCylinder(g, cx, 44, 45, cz, 3.0, 2.2, P.brass, 'brass');
    // Tapered indigo velvet chest-and-shoulder bust silhouette (y = 46..46+baseH)
    for (let y = 46; y <= 46 + baseH; y += 1) {
      const t = (y - 46) / baseH;
      const rx = t < 0.65 ? 2.2 + t * 4.4 : 5.0 - (t - 0.65) * 8.2;
      const rz = t < 0.65 ? 1.8 + t * 1.4 : 2.7 - (t - 0.65) * 3.0;
      drawEllipsoid(g, cx, y, cz, rx, 0.7, rz, P.velvetIndigoLight, 'silk');
    }
    // Gleaming curved gold collar necklace draping across front (+Z) chest!
    const neckY = 46 + Math.round(baseH * 0.78);
    boxSafe(g, cx - 3, neckY, cz + 2, cx - 2, neckY + 1, cz + 3, P.brassBright, 'brass');
    boxSafe(g, cx + 2, neckY, cz + 2, cx + 3, neckY + 1, cz + 3, P.brassBright, 'brass');
    boxSafe(g, cx - 2, neckY - 2, cz + 2, cx + 2, neckY - 1, cz + 3, P.brassBright, 'brass');
    // Bold 2x2 faceted gemstone pendant surviving LOD1 vividly!
    boxSafe(g, cx - 1, neckY - 4, cz + 3, cx, neckY - 3, cz + 3, gemCol, 'glaze');
    setSafe(g, cx - 1, neckY - 3, cz + 3, gemHiCol, 'glaze');
  };
  // Left: Ruby Pendant | Center (slightly taller hero!): Emerald Medallion | Right: Sapphire Star
  drawNecklaceBust(21.5, 20.5, P.gemRuby, P.gemRubyBright, 7);
  drawNecklaceBust(47.5, 20.5, P.gemEmerald, P.gemEmeraldBright, 8);
  drawNecklaceBust(73.5, 20.5, P.gemSapphire, P.gemSapphireBright, 7);

  // --- Slotted Velvet Ring Display Bars with Gold & Ruby/Emerald/Sapphire Rings (front deck y=42..47!) ---
  const ringSpecs = [
    [16, P.gemRubyBright],
    [22, P.gemDiamond],
    [28, P.gemSapphireBright],
    [39, P.gemEmeraldBright],
    [47, P.gemRubyBright],
    [55, P.gemSapphireBright],
    [67, P.gemEmeraldBright],
    [73, P.gemDiamond],
    [79, P.gemRubyBright],
  ];
  // Two low indigo velvet sloped display pillows
  boxSafe(g, 13, 42, 30, 31, 44, 36, P.velvetIndigoDeep, 'silk');
  boxSafe(g, 36, 42, 30, 59, 44, 36, P.velvetIndigoDeep, 'silk');
  boxSafe(g, 64, 42, 30, 82, 44, 36, P.velvetIndigoDeep, 'silk');
  for (const [rx, gemCol] of ringSpecs) {
    // 2x2 gleaming gold ring hoop + crisp 2x2 gemstone crown facing up & forward
    boxSafe(g, rx, 44, 32, rx + 1, 45, 33, P.brassBright, 'brass');
    boxSafe(g, rx, 46, 32, rx + 1, 47, 33, gemCol, 'glaze');
  }

  // --- Top-of-Vitrine Inspection Pad: Brass Magnifying Loupe, Open Ring Gift Box & Appraisal Scroll ---
  // Notice y = 58 sits atop the solid brass cornice frame rail or small inlaid walnut corner bridge!
  boxSafe(g, 64, 56, 26, 87, 57, 40, P.walnutDarkXZ, 'timber');
  boxSafe(g, 66, 58, 28, 85, 58, 38, P.velvetIndigo, 'silk');
  // Brass Magnifying Loupe (ring frame + clear translucent 'glass' lens + dark walnut handle!)
  drawCylinder(g, 72.5, 59, 60, 33.5, 3.0, 3.0, P.brassBright, 'brass');
  drawCylinder(g, 72.5, 59, 60, 33.5, 1.9, 1.9, P.glassClear, 'glass');
  drawEvenTube(g, [[74, 59, 34], [78, 59, 36]], P.walnutDarkXZ, 'timber');
  // Tiny popped-open velvet ruby ring gift box right beside loupe
  boxSafe(g, 80, 59, 30, 84, 60, 34, P.velvetCrimson, 'silk');
  boxSafe(g, 80, 61, 29, 84, 64, 30, P.velvetCrimson, 'silk'); // open hinged lid!
  boxSafe(g, 82, 61, 32, 83, 62, 33, P.gemRubyBright, 'glaze'); // ruby gleaming inside!
  // Folded cream parchment gem-appraisal certificate on left top frame bridge
  boxSafe(g, 10, 56, 28, 29, 57, 39, P.walnutDarkXZ, 'timber');
  boxSafe(g, 12, 58, 30, 27, 58, 37, P.parchmentTop, 'plaster');
  boxSafe(g, 14, 58, 32, 23, 58, 32, P.parchmentInk, 'plaster');
  boxSafe(g, 24, 58, 35, 25, 59, 36, P.waxCrimson, 'glaze');

  // --- Twin Tall Arched Brass Jewel-Lamps illuminating Gems from Rear Vitrine Corners (peak y=69=1.75m!) ---
  for (const lx of [14, 80]) {
    // Solid brass corner mounting bridge spanning rear rail (y = 56..57, z = 6..13)
    boxSafe(g, lx - 3, 56, 6, lx + 4, 57, 12, P.walnutDarkXZ, 'timber');
    boxSafe(g, lx - 3, 56, 6, lx + 4, 57, 7, P.brass, 'brass');
    // Solid brass base collar grounded onto rear frame rail (y = 58..59)
    drawCylinder(g, lx + 0.5, 58, 59, 9.5, 2.8, 2.2, P.brassDark, 'brass');
    // Graceful curving brass swan-neck arm arching forward over necklace busts (peaking y=69!)
    drawEvenTube(g, [
      [lx, 58, 8],
      [lx, 66, 10],
      [lx, 68, 16],
      [lx, 68, 20],
    ], P.brassBright, 'brass');
    // Exposed warm golden jewel-lamp glowing downward onto ruby/emerald/sapphire busts
    boxSafe(g, lx - 1, 66, 18, lx + 2, 67, 23, P.brass, 'brass');
    boxSafe(g, lx, 60, 19, lx + 1, 65, 22, P.jewelLampCore, 'emissive_rune');
    boxSafe(g, lx - 1, 62, 20, lx + 2, 65, 23, P.warmLampTip, 'emissive_rune');
    // Grounded tiny glass lens guard rim underneath shade
    boxSafe(g, lx, 60, 19, lx + 1, 61, 20, P.glassWarm, 'glass');
  }
  // Center decorative brass tiara crest finial crowning rear frame rail at y = 62!
  boxSafe(g, 42, 58, 6, 53, 59, 7, P.brass, 'brass');
  boxSafe(g, 46, 60, 6, 49, 61, 7, P.brassBright, 'brass');
  boxSafe(g, 47, 62, 6, 48, 62, 7, P.gemSapphireBright, 'glaze');

  // Exact occupied bounds centered crystal-clear glassPanes (front/rear/sides/top!)
  const occ = measureOccupiedBounds(g);
  const glassPanes = buildCenteredGlassPanes(occ, [
    // Front (+Z) 3 showcase viewing bays
    { gx: 20.5, gy: 49, gz: 41.0, w: 25, h: 14, rotation: [0, 0, 0], tint: 0xd8ecf6, opacity: 0.22 },
    { gx: 48.0, gy: 49, gz: 41.0, w: 26, h: 14, rotation: [0, 0, 0], tint: 0xd8ecf6, opacity: 0.22 },
    { gx: 75.5, gy: 49, gz: 41.0, w: 25, h: 14, rotation: [0, 0, 0], tint: 0xd8ecf6, opacity: 0.22 },
    // Rear (-Z) viewing panes so clerk side shows jewelry cleanly too!
    { gx: 20.5, gy: 49, gz: 7.0, w: 25, h: 14, rotation: [0, 0, 0], tint: 0xd8ecf6, opacity: 0.20 },
    { gx: 48.0, gy: 49, gz: 7.0, w: 26, h: 14, rotation: [0, 0, 0], tint: 0xd8ecf6, opacity: 0.20 },
    { gx: 75.5, gy: 49, gz: 7.0, w: 25, h: 14, rotation: [0, 0, 0], tint: 0xd8ecf6, opacity: 0.20 },
    // Left & right cheek glass panes
    { gx: 6.8, gy: 49, gz: 24.0, w: 32, h: 14, rotation: [0, Math.PI * 0.5, 0], tint: 0xd8ecf6, opacity: 0.22 },
    { gx: 89.2, gy: 49, gz: 24.0, w: 32, h: 14, rotation: [0, Math.PI * 0.5, 0], tint: 0xd8ecf6, opacity: 0.22 },
    // Top center clear viewing pane (avoiding left/right walnut inspection pads)
    { gx: 48.0, gy: 57.0, gz: 24.0, w: 26, h: 32, rotation: [-Math.PI * 0.5, 0, 0], tint: 0xe6f2fa, opacity: 0.18 },
  ]);

  return finishShopProp(id, g, ctx, { glassPanes });
}

// ============================================================================
// 5. shp_ironthorn_general_store_drygoods_counter (2.50 x 1.95 x 1.25m, vs = 0.025m)
//    Occupied bounds: x = 4..103 (100), y = 0..77 (78), z = 4..53 (50)
// ============================================================================
export function buildIronthornGeneralStoreDrygoodsCounter(ctx = {}) {
  const id = 'shp_ironthorn_general_store_drygoods_counter';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
    'glass', 'glaze', 'iron', 'plaster', 'thatch', 'timber',
  ];
  const g = makeShopGrid(108, 84, 58, mats);
  const P = makeShopPalettes();

  // --- Left Flanking Open Burlap Grain Sacks on Low Duckboard Pallet (x = 4..23, y = 0..29, z = 12..47) ---
  // Slatted spruce floor duckboard pallet grounded cleanly at y = 0..3 (anchors minX = 4 even!)
  boxSafe(g, 4, 0, 14, 23, 3, 45, P.spruceDarkXZ, 'timber');
  boxSafe(g, 4, 0, 14, 5, 3, 45, P.ironDark, 'iron');
  // Plump upright CLOSED grain sack (rear-left, x = 6..19, y = 4..25, z = 15..29)
  drawEllipsoid(g, 12.5, 13, 21.5, 6.2, 9.5, 6.0, P.burlap, 'thatch');
  drawCylinder(g, 12.5, 4, 14, 21.5, 6.2, 6.2, P.burlapDark, 'thatch');
  // Cinched twine sack neck + flared ruffled top mouth!
  drawCylinder(g, 12.5, 22, 23, 21.5, 3.4, 3.4, P.ropeHempDark, 'thatch');
  drawCylinder(g, 12.5, 24, 27, 21.5, 3.6, 4.8, P.burlap, 'thatch');
  // Plump OPEN leaning grain sack (front-left, brimming with pale oat grain & wooden scoop!)
  drawEllipsoid(g, 14.5, 12, 37.5, 6.4, 8.2, 6.4, P.burlap, 'thatch');
  drawCylinder(g, 14.5, 4, 13, 37.5, 6.4, 6.4, P.burlapDark, 'thatch');
  // Rolled open burlap lip collar exposing heaped golden oat grain!
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    boxSafe(g, 14.5 + Math.cos(a) * 5.2, 18, 37.5 + Math.sin(a) * 5.2, 14.5 + Math.cos(a) * 5.2 + 1, 20, 37.5 + Math.sin(a) * 5.2 + 1, P.burlapDark, 'thatch');
  }
  drawEllipsoid(g, 14.5, 21, 37.5, 5.2, 3.0, 5.2, P.grainOat, 'plaster');
  // Carved spruce grain scoop sticking diagonally upward out of grain sack!
  drawEvenTube(g, [[14, 21, 38], [10, 25, 38], [8, 29, 38]], P.spruceXZ, 'timber');
  boxSafe(g, 12, 21, 36, 15, 22, 39, P.endgrainWarm, 'endgrain');

  // --- Right Flanking Wooden Rope-Coil Bin (x = 80..103, y = 0..29, z = 12..47) ---
  // Slatted iron-hooped spruce barrel-crate grounded solidly at y = 0..1 (anchors maxX = 103 odd!)
  boxSafe(g, 80, 0, 14, 103, 21, 45, P.spruceZY, 'timber');
  // Twin forged-iron binding hoops with brass carriage bolt heads
  for (const hy of [4, 16]) {
    boxSafe(g, 80, hy, 14, 103, hy + 1, 45, P.ironDark, 'forged_metal');
    for (const bz of [18, 30, 42]) {
      setSafe(g, 103, hy, bz, P.brassBright, 'brass');
    }
  }
  // Exposed vertical slat shadow grooves on outer front/right faces
  for (let x = 84; x <= 98; x += 6) {
    boxSafe(g, x, 2, 45, x, 19, 45, P.spruceDarkXY, 'timber');
  }
  // Hollow top interior filled richly with thick coiled hemp mooring rope!
  clearBoxSafe(g, 82, 18, 16, 101, 21, 43);
  for (let y = 18; y <= 25; y += 2) {
    const r = y <= 21 ? 8.2 : 6.6;
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      boxSafe(
        g,
        91.5 + Math.cos(a) * r,
        y,
        29.5 + Math.sin(a) * r,
        91.5 + Math.cos(a) * r + 1,
        y + 1,
        29.5 + Math.sin(a) * r + 1,
        y % 4 === 0 ? P.ropeHemp : P.ropeHempDark,
        'thatch'
      );
    }
  }
  // Solid coiled rope core resting cleanly inside bin bottom
  drawCylinder(g, 91.5, 16, 22, 29.5, 6.2, 5.2, P.ropeHempDark, 'thatch');
  // Small fat extra front grain sack leaning at right front (anchors exact maxZ = 53 odd!)
  drawEllipsoid(g, 89.5, 9, 48.5, 5.0, 6.8, 4.5, P.burlap, 'thatch');
  drawCylinder(g, 89.5, 0, 10, 48.5, 4.6, 4.6, P.burlapDark, 'thatch');
  drawCylinder(g, 89.5, 15, 17, 48.5, 2.4, 2.8, P.ropeHemp, 'thatch');
  boxSafe(g, 86, 0, 52, 93, 1, 53, P.burlapDark, 'thatch'); // guarantees exact maxZ=53 grounded!

  // --- Sturdy Frontier Spruce Mercantile Counter Body (x = 24..79, y = 0..37, z = 4..45) ---
  // Heavy iron-strapped timber sleeper skids grounded at y = 0..3 (anchors minZ = 4 even!)
  boxSafe(g, 24, 0, 4, 79, 3, 45, P.spruceDarkXY, 'timber');
  boxSafe(g, 24, 1, 4, 79, 2, 5, P.ironDark, 'iron');
  boxSafe(g, 24, 1, 44, 79, 2, 45, P.ironDark, 'iron');
  // Main rough-sawn spruce front counter cabinet leaving rear clerk bulk cubbies open
  boxSafe(g, 24, 4, 20, 79, 33, 43, P.spruceXY, 'timber');
  boxSafe(g, 24, 4, 6, 31, 33, 21, P.spruceZY, 'timber');
  boxSafe(g, 72, 4, 6, 79, 33, 21, P.spruceZY, 'timber');
  // Front (+Z) frontier spruce diagonal X-brace barn battens & iron carriage straps!
  boxSafe(g, 24, 6, 43, 79, 8, 44, P.spruceDarkXY, 'timber');
  boxSafe(g, 24, 28, 43, 79, 30, 44, P.spruceDarkXY, 'timber');
  for (const vx of [24, 50, 76]) {
    boxSafe(g, vx, 4, 43, vx + 3, 33, 44, P.spruceDarkZY, 'timber');
    boxSafe(g, vx, 6, 44, vx + 3, 8, 45, P.ironDark, 'forged_metal');
    boxSafe(g, vx, 28, 44, vx + 3, 30, 45, P.ironDark, 'forged_metal');
    boxSafe(g, vx + 1, 7, 45, vx + 2, 7, 45, P.brassBright, 'brass');
    boxSafe(g, vx + 1, 29, 45, vx + 2, 29, 45, P.brassBright, 'brass');
  }
  // Diagonal cross-braces spanning both front spruce bays
  drawEvenTube(g, [[28, 8, 43], [38, 18, 43], [48, 28, 43]], P.spruceDarkXY, 'timber');
  drawEvenTube(g, [[54, 28, 43], [64, 18, 43], [74, 8, 43]], P.spruceDarkXY, 'timber');
  // Front iron-bracketed guest parcel-rest rail (y = 20..21, z = 44..47)
  boxSafe(g, 28, 20, 46, 75, 21, 47, P.spruceDarkXZ, 'timber');
  for (const bx of [32, 52, 70]) {
    boxSafe(g, bx, 18, 44, bx + 1, 21, 47, P.ironDark, 'forged_metal');
  }

  // Rear (-Z) clerk bulk-goods cubby shelves: flannel bolts, spice crocks, tin canisters!
  boxSafe(g, 32, 4, 8, 71, 7, 19, P.spruceDarkXZ, 'timber');
  boxSafe(g, 32, 18, 8, 71, 19, 19, P.spruceDarkXZ, 'timber');
  // Lower cubby: folded plaid & cobalt wool flannel bolts
  boxSafe(g, 34, 8, 10, 49, 13, 19, P.flannelRed, 'fabric');
  boxSafe(g, 34, 14, 10, 47, 17, 18, P.flannelPlaid, 'fabric');
  boxSafe(g, 54, 8, 10, 69, 14, 19, P.flannelBlue, 'fabric');
  // Upper cubby: glazed stoneware spice crocks & merchant tin canisters
  drawCylinder(g, 39, 20, 26, 13, 3.2, 2.8, P.ceramicBrown, 'glaze');
  drawCylinder(g, 39, 27, 28, 13, 2.6, 2.6, P.ceramicCream, 'glaze');
  drawCylinder(g, 49, 20, 27, 13, 2.8, 2.8, P.tinCanister, 'iron');
  drawCylinder(g, 59, 20, 25, 13, 3.0, 2.8, P.ceramicCobalt, 'glaze');
  boxSafe(g, 65, 20, 10, 70, 23, 17, P.brassDark, 'brass'); // locked coin till box

  // Thick overhanging plank-jointed frontier spruce counter slab (y = 34..37, z = 4..45)
  boxSafe(g, 24, 34, 4, 79, 37, 45, P.spruceXZ, 'timber');
  // Hammered iron corner guards & sawn spruce endgrain faces
  for (const [cx, cz] of [[24, 4], [76, 4], [24, 42], [76, 42]]) {
    boxSafe(g, cx, 34, cz, cx + 3, 37, cz + 3, P.ironDark, 'forged_metal');
  }
  boxSafe(g, 24, 35, 20, 24, 36, 28, P.endgrainWarm, 'endgrain');
  boxSafe(g, 79, 35, 20, 79, 36, 28, P.endgrainWarm, 'endgrain');

  // --- Countertop Stacked Iron Storm Lanterns (x = 26..43, y = 38..61, z = 14..33!) ---
  const drawStormLantern = (cx, y0, cz) => {
    const bx = Math.floor(Math.round(cx) / 2) * 2;
    const bz = Math.floor(Math.round(cz) / 2) * 2;
    // Heavy iron base tank
    boxSafe(g, bx - 2, y0, bz - 2, bx + 3, y0 + 2, bz + 3, P.ironDark, 'forged_metal');
    // Glass chimney cage with radiant glowing amber core on all 4 window faces!
    boxSafe(g, bx - 2, y0 + 3, bz - 2, bx + 3, y0 + 8, bz + 3, P.glassWarm, 'glass');
    boxSafe(g, bx, y0 + 4, bz - 2, bx + 1, y0 + 7, bz + 3, P.warmLampCore, 'emissive_rune');
    boxSafe(g, bx - 2, y0 + 4, bz, bx + 3, y0 + 7, bz + 1, P.warmLampCore, 'emissive_rune');
    boxSafe(g, bx, y0 + 5, bz - 2, bx + 1, y0 + 7, bz + 3, P.warmLampTip, 'emissive_rune');
    // 4 forged-iron corner wire guards
    for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
      boxSafe(g, bx + ox, y0 + 3, bz + oz, bx + ox, y0 + 8, bz + oz, P.ironDark, 'iron');
    }
    // Hooded iron vent cap + top bail handle
    boxSafe(g, bx - 2, y0 + 9, bz - 2, bx + 3, y0 + 10, bz + 3, P.iron, 'forged_metal');
    boxSafe(g, bx, y0 + 11, bz, bx + 1, y0 + 12, bz + 1, P.brassBright, 'brass');
  };
  // Solid display pair: 2 bottom storm lanterns side-by-side + 1 perched on wooden crate riser!
  drawStormLantern(30, 38, 22);
  drawStormLantern(38, 38, 20);
  // Small stacked wooden lantern shipping crate beside them holding 3rd glowing lantern higher!
  boxSafe(g, 26, 38, 28, 37, 45, 39, P.spruceDarkXZ, 'timber');
  boxSafe(g, 26, 40, 28, 37, 41, 39, P.ironDark, 'iron');
  drawStormLantern(32, 46, 34);

  // --- Wooden Merchant Ledger Register & Coin Till (x = 56..77, y = 38..49, z = 20..41) ---
  boxSafe(g, 58, 38, 22, 75, 43, 39, P.spruceDarkXZ, 'timber');
  // Cash register front drawer + gleaming brass knob pull
  boxSafe(g, 60, 39, 39, 73, 41, 40, P.spruceXY, 'timber');
  boxSafe(g, 66, 40, 40, 67, 41, 41, P.brassBright, 'brass');
  // Slanted upper lectern lid holding open cream parchment account book!
  for (let z = 23; z <= 38; z += 1) {
    const dy = Math.round(46 - (z - 23) * 0.16);
    boxSafe(g, 58, dy, z, 75, dy + 1, z, P.spruceXZ, 'timber');
    if (z >= 25 && z <= 36) {
      boxSafe(g, 60, dy + 1, z, 65, dy + 1, z, P.parchmentTop, 'plaster');
      boxSafe(g, 68, dy + 1, z, 73, dy + 1, z, P.parchmentWarm, 'plaster');
      if (z % 2 === 0) {
        boxSafe(g, 61, dy + 1, z, 64, dy + 1, z, P.parchmentInk, 'plaster');
        boxSafe(g, 69, dy + 1, z, 72, dy + 1, z, P.parchmentInk, 'plaster');
      }
    }
  }
  // Tiny crimson wax blotter & ink pot seated beside ledger register
  boxSafe(g, 74, 38, 22, 77, 41, 25, P.ceramicBrown, 'glaze');
  boxSafe(g, 75, 42, 23, 76, 43, 24, P.brassBright, 'brass');

  // --- Overhead Iron-Braced Timber Gallows Post & Hung Brass Pan-Scales (peaks y = 77 = 1.95m!) ---
  // Heavy 4x4 frontier spruce upright anchored solidly at rear counter beam (x=48..51, z=8..11)
  boxSafe(g, 48, 38, 8, 51, 75, 11, P.spruceDarkZY, 'timber');
  boxSafe(g, 47, 38, 7, 52, 41, 12, P.ironDark, 'forged_metal'); // bolted steel floor collar
  boxSafe(g, 47, 68, 7, 52, 71, 12, P.ironDark, 'forged_metal'); // top iron collar strap
  // Diagonal iron knee-brace gusset supporting forward crossbar arm
  drawEvenTube(g, [[49, 62, 10], [49, 68, 16], [49, 72, 20]], P.ironDark, 'forged_metal');
  // Projecting forged-iron crossbar arm reaching forward over counter center (z = 8..31, y = 72..75)
  boxSafe(g, 48, 72, 8, 51, 75, 31, P.ironDark, 'forged_metal');
  boxSafe(g, 48, 76, 8, 51, 77, 11, P.brassBright, 'brass'); // finial cap anchors EXACT maxY = 77!
  // Short iron hanging hook & central brass scale suspension pivot
  boxSafe(g, 49, 66, 26, 50, 71, 27, P.ironDark, 'iron');
  // Poised slightly-tilted brass scale crossbar beam (x = 42..57, y = 64..67)
  boxSafe(g, 42, 66, 26, 49, 67, 27, P.brassBright, 'brass');
  boxSafe(g, 50, 64, 26, 57, 65, 27, P.brassBright, 'brass');
  boxSafe(g, 49, 64, 25, 50, 67, 28, P.brass, 'brass'); // pivot housing
  // Solid even-safe brass chains suspending left & right deep brass weighing pans!
  boxSafe(g, 42, 54, 26, 43, 65, 27, P.brassDark, 'brass');
  drawCylinder(g, 42.5, 51, 53, 26.5, 3.6, 4.2, P.brass, 'brass');
  boxSafe(g, 56, 50, 26, 57, 63, 27, P.brassDark, 'brass');
  drawCylinder(g, 56.5, 47, 49, 26.5, 3.6, 4.2, P.brass, 'brass');
  // Tiny merchant burlap nail pouch seated inside lower right scale pan!
  drawEllipsoid(g, 56.5, 51, 26.5, 2.0, 2.0, 2.0, P.burlap, 'thatch');

  return finishShopProp(id, g, ctx);
}

export const SHOP_COUNTERS_B_BUILDERS = Object.freeze({
  shp_greyharbor_jeweler_velvet_showcase: buildGreyharborJewelerVelvetShowcase,
  shp_ironthorn_general_store_drygoods_counter: buildIronthornGeneralStoreDrygoodsCounter,
});
