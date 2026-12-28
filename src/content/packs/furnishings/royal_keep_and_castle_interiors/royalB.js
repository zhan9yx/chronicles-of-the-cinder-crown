/**
 * @file src/content/packs/furnishings/royal_keep_and_castle_interiors/royalB.js
 * Royal castle keep interior hero pieces 4-5 of `pack_royal_keep_and_castle_interiors`
 * (0.025m craft, zero Three.js imports):
 *   4. ryl_great_hall_banquet_feast_table (~3.00m x 1.30m x 1.50m)
 *   5. ryl_stone_hearth_mantel_and_tapestry (~2.60m x 2.60m x 1.10m)
 *
 * Strictly canonical semantic materials, even-aligned 2-vox candelabra arms,
 * fire-tools & heraldic tapestry crests surviving LOD1 unbroken, grounded at
 * y === 0 with rawPruned === 0 at both LOD0 and LOD1.
 */

import {
  VOXEL_SIZE,
  clearSafeBox,
  drawBeam,
  drawCap,
  drawCylinderX,
  drawEllipsoid,
  drawSunburstMedallion,
  fillBox,
  finishRoyal,
  makeRoyalGrid,
  makeRoyalPalettes,
  setSafe,
} from './royalA.js';

/**
 * 4. `ryl_great_hall_banquet_feast_table` (3.00m x 1.30m x 1.50m)
 * Long carved-walnut royal banquet trestle table with gold-fringed scarlet runner,
 * twin ornate brass candelabras (`emissive_rune`), gilded goblets, ceramic decanters,
 * centerpiece roast platter & 6 flanking carved walnut high-back chairs.
 * Occupied bounds: x = 4..123 (120 vox = 3.00m), y = 0..51 (52 vox = 1.30m), z = 4..63 (60 vox = 1.50m).
 */
export function buildGreatHallBanquetFeastTable(ctx = {}) {
  const id = 'ryl_great_hall_banquet_feast_table';
  const g = makeRoyalGrid(128, 60, 68, [
    'timber', 'endgrain', 'ashlar', 'brass', 'iron', 'fabric',
    'silk', 'glaze', 'plaster', 'foliage', 'emissive_rune', 'fur',
  ]);
  const P = makeRoyalPalettes();

  // 1. Heavy carved walnut banquet trestle table (x = 4..123 = 3.00m, z = 16..51, y = 0..31)
  // Three massive pedestal trestles resting on slate pads & iron corner shoes
  for (const tx of [22, 63, 105]) {
    fillBox(g, tx - 4, 0, 18, tx + 4, 1, 49, P.slateXZ, 'ashlar');
    fillBox(g, tx - 5, 0, 18, tx + 5, 3, 21, P.ironDark, 'iron');
    fillBox(g, tx - 5, 0, 46, tx + 5, 3, 49, P.ironDark, 'iron');
    fillBox(g, tx - 4, 2, 19, tx + 4, 4, 48, P.walnutDarkZY, 'timber');
    fillBox(g, tx - 3, 5, 22, tx + 3, 6, 45, P.walnutZY, 'timber');
    // Twin fluted walnut pedestal columns per trestle with brass ring collars
    for (const tz of [25, 42]) {
      fillBox(g, tx - 3, 7, tz - 3, tx + 3, 24, tz + 3, P.walnutDarkXY, 'timber');
      fillBox(g, tx - 4, 13, tz - 4, tx + 4, 14, tz + 4, P.brass, 'brass');
      fillBox(g, tx - 4, 20, tz - 4, tx + 4, 21, tz + 4, P.brassBright, 'brass');
    }
    // Lower mortise bridge & upper bolster supporting tabletop
    fillBox(g, tx - 2, 8, 27, tx + 2, 13, 40, P.walnutZY, 'timber');
    fillBox(g, tx - 3, 24, 19, tx + 3, 27, 48, P.walnutZY, 'timber');
    // Forged-iron diagonal knee braces tying bolsters into pedestal columns
    drawBeam(g, [tx, 16, 25], [tx, 25, 19], 0.9, 0.9, P.iron, 'iron', { even2: true });
    drawBeam(g, [tx, 16, 42], [tx, 25, 48], 0.9, 0.9, P.iron, 'iron', { even2: true });
  }

  // Long wedged central walnut stretcher with contrasting endgrain tenons & brass clasps
  fillBox(g, 14, 9, 31, 113, 12, 36, P.walnutXY, 'timber');
  fillBox(g, 13, 7, 32, 15, 14, 35, P.endgrainDark, 'endgrain');
  fillBox(g, 112, 7, 32, 114, 14, 35, P.endgrainDark, 'endgrain');
  for (const cx of [42, 84]) {
    fillBox(g, cx - 2, 8, 30, cx + 2, 13, 37, P.brassDark, 'brass');
    fillBox(g, cx - 1, 9, 30, cx + 1, 12, 37, P.brassBright, 'brass');
  }

  // Carved walnut under-table apron & brass diamond rosettes along BOTH long sides
  fillBox(g, 8, 24, 18, 119, 28, 49, P.walnutDarkXY, 'timber');
  for (const ax of [18, 38, 56, 70, 88, 108]) {
    fillBox(g, ax, 25, 17, ax + 3, 27, 17, P.brass, 'brass');
    fillBox(g, ax, 25, 50, ax + 3, 27, 50, P.brass, 'brass');
  }

  // Massive bevelled walnut banquet tabletop (x = 4..123 = 3.00m, z = 16..51, y = 29..31)
  fillBox(g, 5, 28, 17, 122, 28, 50, P.walnutDarkXZ, 'timber');
  fillBox(g, 4, 29, 16, 123, 31, 51, P.walnutXZ, 'timber');
  fillBox(g, 4, 29, 16, 4, 31, 51, P.endgrainDark, 'endgrain');
  fillBox(g, 123, 29, 16, 123, 31, 51, P.endgrainDark, 'endgrain');
  // Ornate brass corner gussets framing tabletop edges
  for (const [cx, sx] of [[4, 1], [123, -1]]) {
    for (const [cz, sz] of [[16, 1], [51, -1]]) {
      fillBox(g, cx, 29, cz, cx + sx * 6, 31, cz + sz * 2, P.brass, 'brass');
      fillBox(g, cx, 29, cz, cx + sx * 2, 31, cz + sz * 6, P.brass, 'brass');
    }
  }

  // 2. Gold-fringed scarlet royal runner cascading down BOTH short table ends (x = 4 & 123)
  fillBox(g, 4, 32, 27, 123, 32, 40, (x, y, z) => {
    if (z <= 28 || z >= 39) return P.goldSilk(x, y, z);
    if (z === 29 || z === 38) return P.crimsonDark(x, y, z);
    return P.scarletFabric(x, y, z);
  }, 'fabric');
  // Draped end cascades (x = 4 & x = 123, y = 18..31) with gold fringe & Morningstar crest
  for (const rx of [4, 123]) {
    fillBox(g, rx, 19, 27, rx, 31, 40, (x, y, z) => {
      if (z <= 28 || z >= 39 || y <= 20) return P.goldFringe(x, y, z);
      return P.scarletSilk(x, y, z);
    }, 'silk');
    // Subtle raised diamond gold emblem centered on short overhangs
    fillBox(g, rx, 24, 32, rx, 27, 35, P.goldSilk, 'silk');
    fillBox(g, rx, 25, 33, rx, 26, 34, P.brassBright, 'brass');
  }

  // 3. Twin ornate 3-arm brass candelabras with glowing emissive_rune flames (peak EXACT y = 51 = 1.30m!)
  const drawCandelabra = (cbX, cbZ) => {
    // Stepped round brass base
    drawCap(g, cbX, 32, cbZ, 3.8, P.brassDark, 'brass');
    drawCap(g, cbX, 33, cbZ, 2.8, P.brass, 'brass');
    // Central turned even-aligned brass stem (cbX-1..cbX, cbZ-1..cbZ)
    fillBox(g, cbX - 1, 34, cbZ - 1, cbX, 43, cbZ, P.brass, 'brass');
    drawCap(g, cbX, 38, cbZ, 2.1, P.brassBright, 'brass');
    // Sweeping even-aligned 2x2 curved side arms spanning Z across table depth for dramatic side & 3/4 reads!
    drawBeam(g, [cbX, 40, cbZ], [cbX, 42, cbZ - 7], 0.9, 0.9, P.brassBright, 'brass', { even2: true });
    drawBeam(g, [cbX, 40, cbZ], [cbX, 42, cbZ + 7], 0.9, 0.9, P.brassBright, 'brass', { even2: true });
    // Center elevated candle (y = 44..51 exact!)
    fillBox(g, cbX - 2, 43, cbZ - 2, cbX + 1, 44, cbZ + 1, P.brassBright, 'brass');
    fillBox(g, cbX - 1, 45, cbZ - 1, cbX, 48, cbZ, P.waxCream, 'plaster');
    fillBox(g, cbX - 1, 49, cbZ - 1, cbX, 51, cbZ, P.flameCore, 'emissive_rune');
    // Twin side branch candles (z = cbZ - 7 & cbZ + 7, y = 43..49)
    for (const sz of [cbZ - 8, cbZ + 6]) {
      fillBox(g, cbX - 2, 42, sz - 1, cbX + 1, 43, sz + 2, P.brassBright, 'brass');
      fillBox(g, cbX - 1, 44, sz, cbX, 46, sz + 1, P.waxCream, 'plaster');
      fillBox(g, cbX - 1, 47, sz, cbX, 48, sz + 1, P.flameMid, 'emissive_rune');
      fillBox(g, cbX, 49, sz, cbX, 49, sz + 1, P.flameCore, 'emissive_rune');
    }
  };
  drawCandelabra(36, 34);
  drawCandelabra(92, 34);

  // 4. Grand centerpiece gilded roast platter, feast roast fowl/boar, herbs & baked apples
  const rpX = 64;
  const rpZ = 34;
  drawEllipsoid(g, rpX, 33, rpZ, 11.2, 0.9, 7.6, P.brassDark, 'brass');
  drawEllipsoid(g, rpX, 33, rpZ, 10.2, 0.9, 6.6, P.brassBright, 'brass');
  fillBox(g, rpX - 12, 33, rpZ - 2, rpX - 10, 34, rpZ + 2, P.brassBright, 'brass');
  fillBox(g, rpX + 10, 33, rpZ - 2, rpX + 12, 34, rpZ + 2, P.brassBright, 'brass');
  // Fresh green herb garnish bed ringing the roast
  drawEllipsoid(g, rpX, 34, rpZ, 8.8, 0.9, 5.4, P.herbDark, 'foliage');
  // Plump glazed golden-brown roasted beast/fowl crown with crisp highlights
  drawEllipsoid(g, rpX, 36.2, rpZ, 6.4, 3.0, 4.0, (x, y, z) => (
    y >= 38 ? P.roastGold(x, y, z) : P.roastCrust(x, y, z)
  ), 'endgrain');
  // Subtle dark crispy roast ridge glaze
  fillBox(g, rpX - 3, 39, rpZ - 1, rpX + 3, 39, rpZ + 1, P.leatherDark, 'fur');
  // Ivory bone drumsticks angled out cleanly at front/back flanks
  for (const sx of [-1, 1]) {
    drawBeam(g, [rpX + sx * 4, 36, rpZ + 2], [rpX + sx * 7, 37, rpZ + 4], 0.9, 0.8, P.boneIvory, 'plaster', { even2: true });
    drawBeam(g, [rpX + sx * 4, 36, rpZ - 2], [rpX + sx * 7, 37, rpZ - 4], 0.9, 0.8, P.boneIvory, 'plaster', { even2: true });
  }
  // Glazed ruby baked apples nestled on the herb garnish
  for (const [ax, az] of [[rpX - 8, rpZ], [rpX + 8, rpZ], [rpX - 2, rpZ + 5], [rpX + 2, rpZ - 5]]) {
    fillBox(g, ax, 34, az, ax + 1, 35, az + 1, P.glazeApple, 'glaze');
  }

  // Ceramic fruit bowls, glazed wine decanters (dry, corked!), & crusty hearth bread boards
  // Left & right glazed fruit bowls brimming with green grapes & ruby berries
  for (const [bx, bz] of [[48, 30], [80, 38]]) {
    drawCap(g, bx, 33, bz, 3.5, P.glazeCobalt, 'glaze');
    drawCap(g, bx, 34, bz, 4.0, P.glazeCream, 'glaze');
    drawEllipsoid(g, bx, 35, bz, 3.0, 1.5, 3.0, P.grapeGreen, 'foliage');
    fillBox(g, bx - 2, 35, bz, bx - 1, 36, bz + 1, P.glazeApple, 'glaze');
  }
  // Emerald & cobalt glazed wine decanters with brass collars & cork stoppers
  for (const [dx, dz, colFn] of [[47, 38, P.glazeEmerald], [81, 29, P.glazeCobalt], [15, 34, P.glazeAmber], [112, 34, P.glazeEmerald]]) {
    drawCap(g, dx, 33, dz, 2.2, colFn, 'glaze');
    drawCap(g, dx, 34, dz, 2.4, colFn, 'glaze');
    drawCap(g, dx, 35, dz, 2.2, colFn, 'glaze');
    drawCap(g, dx, 36, dz, 1.4, P.brassBright, 'brass');
    drawCap(g, dx, 37, dz, 1.2, P.endgrainDark, 'endgrain');
    drawCap(g, dx, 38, dz, 1.0, colFn, 'glaze');
  }
  // Artisan bread loaves on timber boards near short ends
  for (const [lx, lz] of [[24, 34], [103, 34]]) {
    fillBox(g, lx - 4, 33, lz - 3, lx + 4, 33, lz + 3, P.walnutXZ, 'timber');
    drawEllipsoid(g, lx, 34.5, lz, 3.5, 1.8, 2.2, (x) => (
      x % 3 === 0 ? P.breadScore : P.breadCrust
    ), 'endgrain');
  }

  // 5. 6 royal place settings (ivory trencher plates, crimson napkins & gilded brass goblets)
  const seatXs = [22, 63, 104];
  for (const sx of seatXs) {
    for (const [pz, napDir, gobOff] of [[21, 1, 6], [46, -1, -6]]) {
      // Ivory porcelain charger plate with brass rim
      drawCap(g, sx, 32, pz, 3.6, P.brass, 'brass');
      drawCap(g, sx, 32, pz, 3.0, P.porcelain, 'plaster');
      // Folded cream/gold linen napkin beside plate
      fillBox(g, sx - 6, 32, pz - 2, sx - 4, 33, pz + 2, P.napkinCream, 'plaster');
      fillBox(g, sx - 5, 33, pz - 1, sx - 5, 33, pz + 1, P.scarletSilk, 'silk');
      // Gleaming gilded brass goblet (even-aligned sturdy stem!)
      const gx = sx + gobOff;
      const gz = pz + napDir * 2;
      fillBox(g, gx - 1, 32, gz - 1, gx, 32, gz, P.brassDark, 'brass');
      fillBox(g, gx - 1, 33, gz - 1, gx, 34, gz, P.brass, 'brass');
      fillBox(g, gx - 1, 35, gz - 1, gx + 1, 37, gz + 1, P.brassBright, 'brass');
      setSafe(g, gx, 37, gz, P.brassDark, 'brass');
    }
  }

  // 6. 6 flanking carved walnut high-back royal chairs (rear z=4..17, front z=49..63 -> EXACT 1.50m!)
  const drawHighBackChair = (cx, faceSign) => {
    // faceSign = +1 (rear chair at -Z facing +Z), -1 (front chair at +Z facing -Z)
    const zBack = faceSign > 0 ? 4 : 62; // 2-vox thick back plane reaching exact z=4 / z=63!
    const zFront = faceSign > 0 ? 17 : 49;
    const zMin = Math.min(zBack, zFront);
    const zMax = Math.max(zBack, zFront) + 1;
    const x0 = cx - 7;
    const x1 = cx + 7;

    // Four sturdy 2x2 grounded walnut chair legs (y = 0..17)
    for (const lx of [x0, x1 - 1]) {
      fillBox(g, lx, 0, zFront, lx + 1, 17, zFront + 1, P.walnutDarkXY, 'timber');
      fillBox(g, lx, 0, zBack, lx + 1, 45, zBack + 1, P.walnutDarkXY, 'timber');
      // Brass foot caps grounding chair cleanly + gilded brass crown finials at y=46..47!
      fillBox(g, lx, 0, zFront, lx + 1, 1, zFront + 1, P.brassDark, 'brass');
      fillBox(g, lx, 0, zBack, lx + 1, 1, zBack + 1, P.brassDark, 'brass');
      fillBox(g, lx, 46, zBack, lx + 1, 47, zBack + 1, P.brassBright, 'brass');
    }
    // Lower H-stretcher rails locking legs solidly
    fillBox(g, x0, 6, zMin + 1, x0 + 1, 7, zMax - 1, P.walnutZY, 'timber');
    fillBox(g, x1 - 1, 6, zMin + 1, x1, 7, zMax - 1, P.walnutZY, 'timber');
    fillBox(g, x0, 6, Math.round((zMin + zMax) * 0.5), x1, 7, Math.round((zMin + zMax) * 0.5) + 1, P.walnutXY, 'timber');

    // Framed carved walnut seat deck (y = 17..19) & plush crimson velvet cushion (y = 20..21)
    fillBox(g, x0, 17, zMin, x1, 19, zMax, P.walnutXZ, 'timber');
    fillBox(g, x0 + 1, 20, zMin + 1, x1 - 1, 21, zMax - 1, (x, y, z) => (
      x <= x0 + 2 || x >= x1 - 2 || z <= zMin + 2 || z >= zMax - 2 ? P.goldSilk(x, y, z) : P.scarletSilk(x, y, z)
    ), 'silk');

    // Tall royal cathedral high-backrest frame with burgundy leather/velvet inlay & brass crest
    fillBox(g, x0 + 2, 23, zBack, x1 - 2, 25, zBack + 1, P.walnutXY, 'timber');
    fillBox(g, x0 + 2, 41, zBack, x1 - 2, 43, zBack + 1, P.walnutXY, 'timber');
    fillBox(g, x0 + 2, 26, zBack, x1 - 2, 40, zBack + 1, P.leatherBurgundy, 'fur');
    // Subtle gold brass diamond crest centered on both front & rear backrest faces!
    const zOuter = faceSign > 0 ? zBack : zBack + 1;
    const zInner = faceSign > 0 ? zBack + 1 : zBack;
    fillBox(g, cx - 2, 31, zInner, cx + 2, 35, zInner, P.brassBright, 'brass');
    fillBox(g, cx - 1, 32, zOuter, cx + 1, 34, zOuter, P.brass, 'brass');
    fillBox(g, x0 + 2, 44, zBack, x1 - 2, 45, zBack + 1, P.brass, 'brass');
    fillBox(g, cx - 2, 45, zBack, cx + 2, 46, zBack + 1, P.brassBright, 'brass');
  };
  for (const sx of seatXs) {
    drawHighBackChair(sx, 1);
    drawHighBackChair(sx, -1);
  }

  return finishRoyal(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 5. `ryl_stone_hearth_mantel_and_tapestry` (2.60m x 2.60m x 1.10m)
 * Grand dressed-limestone castle fireplace mantel with carved heraldic crest lintel,
 * glowing stacked hearth logs (`emissive_rune`), wrought-iron fire-tools rack, firewood
 * basket, mantel brass candlesticks & hung gilded royal tapestry banner above.
 * Occupied bounds: x = 4..107 (104 vox = 2.60m), y = 0..103 (104 vox = 2.60m), z = 4..47 (44 vox = 1.10m).
 */
export function buildStoneHearthMantelAndTapestry(ctx = {}) {
  const id = 'ryl_stone_hearth_mantel_and_tapestry';
  const g = makeRoyalGrid(112, 112, 52, [
    'ashlar', 'stone', 'timber', 'endgrain', 'iron', 'forged_metal',
    'brass', 'fabric', 'silk', 'plaster', 'emissive_rune',
  ]);
  const P = makeRoyalPalettes();
  const cx = 56; // even aligned pair 55..56

  // 1. Broad raised dressed-limestone hearth apron slab (x = 4..107 = 2.60m, z = 4..47 = 1.10m, y = 0..3!)
  fillBox(g, 4, 0, 4, 107, 1, 47, P.slateXZ, 'ashlar');
  fillBox(g, 4, 2, 4, 107, 3, 47, P.limestoneXZ, 'ashlar');
  // Recessed soot-darkened firebox stone hearth floor
  fillBox(g, 28, 3, 12, 83, 4, 34, P.sootStoneXZ, 'stone');
  // Wrought-iron & brass hearth fender rail protecting front rim (y = 4..7, z = 40..42)
  for (const fx of [24, 86]) {
    fillBox(g, fx, 4, 39, fx + 1, 7, 42, P.iron, 'iron');
    fillBox(g, fx, 8, 40, fx + 1, 9, 41, P.brassBright, 'brass');
  }
  fillBox(g, 24, 6, 40, 87, 7, 41, P.ironDark, 'iron');
  fillBox(g, 26, 7, 40, 85, 7, 41, P.brass, 'brass');

  // 2. Full dressed-limestone chimneybreast rear wall (x = 12..99, z = 4..13, y = 4..103)
  fillBox(g, 12, 4, 4, 99, 52, 13, P.limestoneXY, 'ashlar');
  // Rear stone flue pilaster relief & forged-iron tie plates (rich Back 3/4 view!)
  fillBox(g, 24, 4, 4, 87, 103, 5, P.limestoneDarkXY, 'ashlar');
  for (const iy of [24, 50, 78]) {
    fillBox(g, 20, iy, 4, 91, iy + 2, 4, P.iron, 'iron');
    fillBox(g, 28, iy - 2, 4, 30, iy + 4, 4, P.forged, 'forged_metal');
    fillBox(g, 81, iy - 2, 4, 83, iy + 4, 4, P.forged, 'forged_metal');
  }

  // 3. Lower limestone fireplace jamb piers with rusticated quoins & scroll corbels (y = 4..47)
  for (const [x0, x1, isLeft] of [[12, 31, true], [80, 99, false]]) {
    fillBox(g, x0, 4, 14, x1, 47, 36, (x, y, z) => (
      x <= x0 + 1 || x >= x1 - 1 ? P.limestoneZY(x, y, z) : P.limestoneXY(x, y, z)
    ), 'ashlar');
    // Stepped plinth base molding
    fillBox(g, x0 - 1, 4, 14, x1 + 1, 8, 38, P.limestoneDarkXY, 'ashlar');
    // Alternating long-short dressed rusticated stone quoins along outer corners
    for (let y = 10; y <= 34; y += 6) {
      const longQ = ((y - 10) / 6) % 2 === 0;
      const qx0 = isLeft ? x0 - (longQ ? 2 : 1) : x1 - (longQ ? 3 : 2);
      const qx1 = isLeft ? x0 + (longQ ? 3 : 2) : x1 + (longQ ? 2 : 1);
      fillBox(g, qx0, y, 34, qx1, y + 4, 37, P.limestoneDarkXY, 'ashlar');
    }
    // Deep recessed Gothic vertical panel on jamb face
    fillBox(g, x0 + 5, 13, 36, x1 - 5, 32, 36, P.limestoneDarkXY, 'ashlar');
    // Sculpted limestone scroll corbel bracket supporting mantel overhang (y = 33..47)
    const cx0 = x0 + 4;
    const cx1 = x1 - 4;
    fillBox(g, cx0, 33, 36, cx1, 36, 38, P.limestoneDarkXY, 'ashlar');
    fillBox(g, cx0, 37, 36, cx1, 41, 40, P.limestoneXY, 'ashlar');
    fillBox(g, cx0, 42, 36, cx1, 47, 42, P.limestoneDarkXY, 'ashlar');
    fillBox(g, cx0 + 2, 38, 40, cx1 - 2, 41, 41, P.brass, 'brass');
  }

  // Soot-darkened split stone firebox liner walls & back
  fillBox(g, 32, 4, 14, 79, 36, 15, P.sootStoneXY, 'stone');
  fillBox(g, 32, 4, 14, 33, 36, 33, P.sootStoneXY, 'stone');
  fillBox(g, 78, 4, 14, 79, 36, 33, P.sootStoneXY, 'stone');

  // 4. Heavy dressed-limestone Gothic-arch lintel & CARVED HERALDIC CREST (y = 32..47)
  fillBox(g, 30, 36, 14, 81, 47, 37, P.limestoneXY, 'ashlar');
  // Carve curved vaulted stone arch opening inside fireplace mouth
  for (let x = 34; x <= 77; x += 1) {
    const nx = (x - 55.5) / 21.5;
    const archTop = Math.round(31 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6);
    clearSafeBox(g, x, 5, 16, x, archTop - 1, 37);
    fillBox(g, x, archTop, 35, x, archTop + 2, 38, P.limestoneDarkXY, 'ashlar');
  }
  // Proud central carved limestone heraldic shield crest with Morningstar brass sunburst!
  fillBox(g, 46, 37, 37, 65, 47, 40, P.limestoneDarkXY, 'ashlar');
  fillBox(g, 48, 38, 38, 63, 46, 40, P.shieldCarved, 'plaster');
  fillBox(g, 50, 37, 38, 61, 38, 40, P.shieldCarved, 'plaster');
  drawSunburstMedallion(g, cx, 42, 40, 41, 2.5, 5.0, 3.6, 8, P, P.brassBright, 'brass');

  // 5. Projecting molded limestone mantel shelf & mantel props (x = 6..105, z = 4..43, y = 48..52)
  fillBox(g, 8, 48, 4, 103, 49, 41, P.limestoneDarkXZ, 'ashlar');
  // Dentil molding row beneath mantel overhang
  for (let dx = 10; dx <= 100; dx += 4) {
    fillBox(g, dx, 48, 41, dx + 1, 49, 42, P.limestoneXY, 'ashlar');
  }
  fillBox(g, 6, 50, 4, 105, 52, 43, P.limestoneXZ, 'ashlar');

  // Twin ornate brass mantel candlesticks with warm beeswax tapers & glowing flames
  for (const mx of [16, 95]) {
    const mz = 34;
    drawCap(g, mx, 53, mz, 3.0, P.brassDark, 'brass');
    fillBox(g, mx - 1, 54, mz - 1, mx, 61, mz, P.brass, 'brass');
    drawCap(g, mx, 62, mz, 2.3, P.brassBright, 'brass');
    fillBox(g, mx - 1, 63, mz - 1, mx, 69, mz, P.waxCream, 'plaster');
    fillBox(g, mx - 1, 70, mz - 1, mx, 72, mz, P.flameCore, 'emissive_rune');
    fillBox(g, mx, 73, mz, mx, 73, mz, P.flameOuter, 'emissive_rune');
  }
  // Royal brass trophy chalice & bound heraldic ledger + rolled crimson-tied decree scroll on mantel flanks
  fillBox(g, 24, 53, 30, 32, 55, 36, P.crimsonDark, 'fabric');
  fillBox(g, 25, 54, 31, 31, 54, 36, P.parchment, 'plaster');
  fillBox(g, 24, 53, 36, 25, 55, 36, P.brassBright, 'brass');
  fillBox(g, 31, 53, 36, 32, 55, 36, P.brassBright, 'brass');
  // Rolled parchment decree scroll resting across book cover with crimson ribbon band
  fillBox(g, 25, 56, 32, 31, 57, 33, P.parchment, 'plaster');
  fillBox(g, 27, 56, 32, 29, 57, 33, P.crimsonBright, 'silk');
  fillBox(g, 80, 53, 31, 86, 54, 36, P.brassDark, 'brass');
  fillBox(g, 82, 55, 33, 84, 58, 35, P.brass, 'brass');
  fillBox(g, 81, 58, 32, 85, 61, 36, P.brassBright, 'brass');

  // 6. Wrought-iron fireback plate, andirons, grate basket, stacked logs & glowing fire!
  // Embossed cast-iron fireback against rear soot wall (z = 16..17)
  fillBox(g, 40, 6, 16, 71, 29, 17, P.iron, 'iron');
  fillBox(g, 42, 8, 17, 69, 27, 17, P.forged, 'forged_metal');
  drawSunburstMedallion(g, cx, 19, 17, 18, 3.0, 5.2, 3.8, 8, P);
  // Ash bed scattering under grate
  drawEllipsoid(g, cx, 4.5, 24, 16.0, 1.0, 7.0, P.ashPale, 'plaster');
  // Twin heavy wrought-iron & brass-balled andirons flanking hearth mouth
  for (const ax of [37, 74]) {
    fillBox(g, ax - 1, 5, 20, ax + 1, 6, 33, P.ironDark, 'iron');
    fillBox(g, ax - 1, 5, 31, ax + 1, 15, 33, P.iron, 'iron');
    fillBox(g, ax - 1, 16, 30, ax + 2, 18, 33, P.brassBright, 'brass');
  }
  // Forged grate basket cradle bars
  fillBox(g, 38, 7, 20, 73, 8, 29, P.ironDark, 'iron');
  for (const gx of [40, 48, 56, 64, 72]) {
    fillBox(g, gx, 7, 29, gx + 1, 12, 30, P.iron, 'iron');
  }
  // Glowing red-orange coal & ember bed nestled directly under logs (emissive_rune!)
  drawEllipsoid(g, cx, 8.8, 24, 13.0, 2.2, 5.2, P.emberBed, 'emissive_rune');
  // Criss-crossed split oak & birch hearth firewood logs (bark + bright endgrain ends!)
  drawCylinderX(g, 39, 71, 11, 21, 2.8, P.barkOak, 'timber', P.logCut, 'endgrain');
  drawCylinderX(g, 41, 70, 11, 27, 2.5, P.barkBirch, 'timber', P.logCut, 'endgrain');
  drawCylinderX(g, 43, 66, 15, 23, 2.4, P.barkOak, 'timber', P.logCut, 'endgrain');
  // Sculpted flickering layered hearth flames rising cleanly inside firebox throat (y = 12..29!)
  drawEllipsoid(g, cx, 17, 24, 9.5, 6.2, 3.6, P.flameOuter, 'emissive_rune');
  drawEllipsoid(g, cx - 2, 19, 24, 6.2, 6.8, 2.8, P.flameMid, 'emissive_rune');
  drawEllipsoid(g, cx + 2, 18, 24, 5.5, 6.0, 2.6, P.flameMid, 'emissive_rune');
  drawEllipsoid(g, cx, 18, 25, 4.0, 4.8, 2.0, P.flameCore, 'emissive_rune');
  // Flickering flame tongues peaking dynamically (even-aligned 2x2 so LOD1 keeps full blaze!)
  fillBox(g, cx - 6, 20, 23, cx - 4, 25, 25, P.flameMid, 'emissive_rune');
  fillBox(g, cx - 1, 22, 23, cx + 1, 29, 25, P.flameMid, 'emissive_rune');
  fillBox(g, cx, 24, 24, cx + 1, 27, 25, P.flameCore, 'emissive_rune');
  fillBox(g, cx + 4, 20, 23, cx + 6, 24, 25, P.flameOuter, 'emissive_rune');

  // 7. Flanking left firewood basket & right wrought-iron fire-tools stand (y = 4..34!)
  // Left wrought-iron cradled log basket stocked with split oak & birch logs (x = 7..22, z = 31..43)
  fillBox(g, 8, 4, 32, 21, 5, 42, P.ironDark, 'iron');
  for (const bx of [8, 20]) {
    fillBox(g, bx, 5, 32, bx + 1, 14, 42, P.iron, 'iron');
    fillBox(g, bx, 14, 32, bx + 1, 15, 33, P.brass, 'brass');
    fillBox(g, bx, 14, 41, bx + 1, 15, 42, P.brass, 'brass');
  }
  fillBox(g, 8, 12, 32, 21, 13, 33, P.forged, 'forged_metal');
  fillBox(g, 8, 12, 41, 21, 13, 42, P.forged, 'forged_metal');
  // Cut firewood stacked facing +Z so concentric endgrain rings shine!
  for (const [lx, ly, r, barkFn] of [[12, 8, 2.2, P.barkOak], [17, 8, 2.2, P.barkBirch], [14, 13, 2.3, P.barkOak], [18, 12, 1.9, P.barkOak]]) {
    for (let z = 31; z <= 43; z += 1) {
      const isEnd = z === 31 || z === 43;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dy) <= r) {
            setSafe(g, lx + dx, ly + dy, z, isEnd ? P.logCut : barkFn, isEnd ? 'endgrain' : 'timber');
          }
        }
      }
    }
  }

  // Right wrought-iron fire-tools stand (poker, shovel, tongs, broom — spaced clearly so all 4 read individually!)
  const ftX = 95;
  const ftZ = 40;
  drawCap(g, ftX, 4, ftZ, 6.2, P.ironDark, 'iron');
  drawCap(g, ftX, 5, ftZ, 5.2, P.iron, 'iron');
  // Sturdy 2x2 central forged iron shaft rising to brass crown ring
  fillBox(g, ftX - 1, 6, ftZ - 1, ftX, 34, ftZ, P.iron, 'iron');
  fillBox(g, ftX - 1, 35, ftZ - 1, ftX, 37, ftZ, P.brassBright, 'brass');
  // Wide crown cross-arm hanger bar (even-aligned 2x2!)
  fillBox(g, ftX - 8, 32, ftZ - 1, ftX + 7, 33, ftZ, P.ironDark, 'iron');
  fillBox(g, ftX - 8, 33, ftZ - 1, ftX + 7, 33, ftZ, P.brass, 'brass');
  // 4 spaced hanging tools (distinct iron/forged shafts & gleaming brass finials!)
  const tools = [
    { x: ftX - 7, tip: 'poker' },
    { x: ftX - 3, tip: 'shovel' },
    { x: ftX + 1, tip: 'tongs' },
    { x: ftX + 5, tip: 'brush' },
  ];
  for (const t of tools) {
    fillBox(g, t.x, 9, ftZ - 1, t.x + 1, 32, ftZ, t.tip === 'shovel' || t.tip === 'brush' ? P.forged : P.iron, 'forged_metal');
    fillBox(g, t.x, 30, ftZ - 1, t.x + 1, 31, ftZ, P.brassBright, 'brass');
    fillBox(g, t.x, 34, ftZ - 1, t.x + 1, 35, ftZ, P.brassBright, 'brass');
    if (t.tip === 'shovel') {
      fillBox(g, t.x - 1, 6, ftZ - 1, t.x + 2, 11, ftZ + 1, P.ironDark, 'iron');
    } else if (t.tip === 'brush') {
      fillBox(g, t.x - 1, 6, ftZ - 1, t.x + 2, 9, ftZ + 1, P.parchment, 'plaster');
    } else if (t.tip === 'tongs') {
      fillBox(g, t.x, 6, ftZ - 1, t.x + 1, 9, ftZ + 1, P.iron, 'iron');
    } else {
      fillBox(g, t.x, 6, ftZ - 1, t.x + 1, 9, ftZ, P.ironDark, 'iron');
    }
  }

  // 8. Tapered limestone chimneybreast hood (y = 53..103 = 2.60m exact!)
  for (let y = 53; y <= 100; y += 1) {
    const t = (y - 53) / 47;
    const xInset = Math.round(t * 10);
    const zFront = Math.round(28 - t * 6);
    fillBox(g, 14 + xInset, y, 4, 97 - xInset, y, zFront, (x, yy, z) => (
      x <= 15 + xInset || x >= 96 - xInset ? P.limestoneZY(x, yy, z) : P.limestoneXY(x, yy, z)
    ), 'ashlar');
  }
  // Stepped upper crown stone cornice molding peaking cleanly at EXACT y = 103 (2.60m!)
  fillBox(g, 22, 100, 4, 89, 101, 24, P.limestoneDarkXZ, 'ashlar');
  fillBox(g, 20, 102, 4, 91, 103, 25, P.limestoneXZ, 'ashlar');

  // 9. Hung GILDED ROYAL TAPESTRY BANNER & brass spear-finial rod (y = 56..96, z = 25..31)
  // Compute hood front Z right beneath rod (y = 95 -> t=42/47 -> zFront ≈ 23)
  const rodY = 94;
  // Twin heavy forged-iron & brass mounting brackets plugged solidly into stone chimney hood!
  for (const bx of [32, 78]) {
    fillBox(g, bx, rodY - 1, 18, bx + 2, rodY + 2, 30, P.iron, 'iron');
    fillBox(g, bx, rodY, 26, bx + 2, rodY + 1, 30, P.brassBright, 'brass');
  }
  // Gilded brass tapestry crossbar with turned spear finials (2-vox thick even-aligned!)
  fillBox(g, 27, rodY, 28, 84, rodY + 1, 29, P.brass, 'brass');
  fillBox(g, 24, rodY - 1, 27, 27, rodY + 2, 30, P.brassBright, 'brass');
  fillBox(g, 84, rodY - 1, 27, 87, rodY + 2, 30, P.brassBright, 'brass');
  fillBox(g, 23, rodY, 28, 24, rodY + 1, 29, P.endgrainDark, 'endgrain');
  fillBox(g, 87, rodY, 28, 88, rodY + 1, 29, P.endgrainDark, 'endgrain');

  // Thick pleated woven royal tapestry banner (x = 34..77, y = 58..93, z = 28..30 — 2-vox thick!)
  for (let y = 58; y <= 93; y += 1) {
    for (let x = 34; x <= 77; x += 1) {
      const wave = Math.round(Math.sin((x - 34) * 0.30) * 0.6);
      const isBorder = x <= 36 || x >= 75 || y <= 60 || y >= 91;
      const isGoldPiping = x === 37 || x === 74 || y === 61 || y === 90;
      const z0 = 28 + wave;
      const z1 = 29 + wave;
      const colFn = isBorder ? P.royalBlue : isGoldPiping ? P.goldSilk : P.crimsonFabric;
      const mat = isGoldPiping ? 'silk' : 'fabric';
      fillBox(g, x, y, z0, x, y, z1, colFn, mat);
    }
  }
  // Scalloped hanging gold fringe & pendant silk tassels across bottom hem (y = 56..58)
  for (let x = 34; x <= 77; x += 2) {
    const drop = (x % 4 === 0) ? 56 : 57;
    fillBox(g, x, drop, 28, x + 1, 58, 29, P.goldFringe, 'silk');
  }
  // Crisp hanging backing bridge anchoring tapestry top solidly into chimney hood at y=91..93 so LOD1 stays 100% connected
  fillBox(g, 34, 90, 22, 77, 94, 28, P.royalBlueDark, 'fabric');
  // Embroidered proud Morningstar golden sunburst crest centered on tapestry face (explicit 'plaster' gemMat!)
  drawSunburstMedallion(g, cx, 76, 29, 31, 6.2, 12.0, 8.8, 12, P, P.parchment, 'plaster');

  return finishRoyal(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const ROYAL_INTERIOR_B_BUILDERS = Object.freeze({
  ryl_great_hall_banquet_feast_table: buildGreatHallBanquetFeastTable,
  ryl_stone_hearth_mantel_and_tapestry: buildStoneHearthMantelAndTapestry,
});
