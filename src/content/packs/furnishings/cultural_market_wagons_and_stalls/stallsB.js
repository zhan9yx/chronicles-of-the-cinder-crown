/**
 * @file src/content/packs/furnishings/cultural_market_wagons_and_stalls/stallsB.js
 * Remaining 2 cultural market stalls & merchant booths (`vs = 0.03m`):
 *   4. mkt_steppe_spice_and_carpet_bazaar      (96 x 84 x 64 -> 2.88 x 2.52 x 1.92m)
 *   5. mkt_morningstar_baker_and_cheese_stall  (88 x 80 x 52 -> 2.64 x 2.40 x 1.56m)
 *
 * Pure JS, zero three imports, zero matte fallback, zero static baked fluids,
 * grounded y === 0 at LOD0 & LOD1, strictly 6-connected canopies, carpets & lanterns.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBeam6,
  drawCylinderX,
  drawCylinderY,
  drawCylinderZ,
  drawEllipsoid,
  drawLanternCage,
  drawPitchedAwning,
  finishMkt,
  hash2,
  lerp,
  makeMktGrid,
  makeMktPalettes,
  setSafe,
} from './stallsA.js';

/**
 * Draw a geometric-patterned woven nomadic carpet hanging vertically across X [x0..x1], Y [y0..y1] at Z [z0..z1].
 */
function drawGeometricCarpet(g, x0, x1, y0, y1, z0, z1, opts, P) {
  const w = Math.max(1, x1 - x0);
  const h = Math.max(1, y1 - y0);
  const cx = (x0 + x1) * 0.5;
  const cy = (y0 + y1) * 0.5;
  const { bgFn, borderFn, motifFn, centerFn, matBg = 'fabric', matMotif = 'silk' } = opts;

  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = Math.abs(x - cx) / (w * 0.5);
      const dy = Math.abs(y - cy) / (h * 0.5);
      const isOuterBorder = x <= x0 + 1 || x >= x1 - 1 || y <= y0 + 2 || y >= y1 - 1;
      const isInnerBorder = x === x0 + 3 || x === x1 - 3 || y === y0 + 4 || y === y1 - 3;
      const manhattan = Math.abs(x - cx) / Math.max(1, w * 0.36) + Math.abs(y - cy) / Math.max(1, h * 0.34);

      let colFn = bgFn;
      let mat = matBg;
      if (isOuterBorder) {
        colFn = borderFn;
        mat = matMotif;
      } else if (isInnerBorder) {
        colFn = ((x + y) & 1) === 0 ? P.goldSilk : motifFn;
        mat = matMotif;
      } else if (manhattan < 0.32) {
        colFn = centerFn;
        mat = matMotif;
      } else if (manhattan >= 0.44 && manhattan <= 0.62) {
        colFn = motifFn;
        mat = matMotif;
      } else if (manhattan >= 0.78 && manhattan <= 0.94 && (dx < 0.75 && dy < 0.78)) {
        colFn = P.goldSilk;
        mat = 'silk';
      } else if (Math.abs((x - cx) * 0.7) > w * 0.22 && (Math.abs(y - cy) % 7 === 0)) {
        colFn = borderFn;
        mat = matMotif;
      }
      boxSafe(g, x, y, z0, x, y, z1, colFn, mat);
    }
  }
  // Sturdy cream braided bottom fringe tassels (2-vox wide for LOD1 survival)
  for (let x = x0 + 1; x <= x1 - 1; x += 3) {
    boxSafe(g, x, y0 - 2, z0, x + 1, y0 - 1, z1, P.tasselCream, 'thatch');
  }
}

/**
 * Draw a hammered footed brass spice bowl mounded with a vivid conical spice heap (`sand`).
 */
function drawSpiceBowl(g, cx, yBase, cz, bowlR, coneH, spiceFn, P, withScoop = false) {
  // Foot ring + flared hammered brass bowl
  drawCylinderY(g, cx, yBase, yBase, cz, bowlR - 1.4, P.brassDark, 'brass');
  for (let dy = 1; dy <= 3; dy += 1) {
    const r = bowlR - 0.8 + dy * 0.45;
    drawCylinderY(g, cx, yBase + dy, yBase + dy, cz, r, dy === 3 ? P.brassBright : P.brass, 'brass');
  }
  // Hollow upper lip slightly before filling conical mound
  const moundBaseR = bowlR - 0.1;
  for (let dy = 0; dy <= coneH; dy += 1) {
    const t = dy / Math.max(1, coneH);
    const r = Math.max(0.6, moundBaseR * (1 - t * 0.88));
    drawCylinderY(g, cx, yBase + 3 + dy, yBase + 3 + dy, cz, r, spiceFn, 'sand');
  }
  if (withScoop) {
    drawBeam6(g, [cx + 1, yBase + 4 + coneH * 0.4, cz], [cx + bowlR + 1.5, yBase + 5 + coneH, cz + 1], 0.55, 0.5, P.brassBright, 'brass');
  }
}

/**
 * Draw a plump rolled geometric nomad carpet resting along Z.
 */
function drawRolledCarpetZ(g, cx, cy, z0, z1, r, outerFn, stripeFn, P) {
  drawCylinderZ(g, cx, cy, z0, z1, r, outerFn, 'fabric');
  // Alternating woven bands along cylinder length
  for (let z = z0 + 2; z <= z1 - 2; z += 5) {
    drawCylinderZ(g, cx, cy, z, z + 1, r + 0.12, stripeFn, 'silk');
  }
  // Spiral concentric pattern visible on front/rear roll ends
  for (const ez of [z0, z1]) {
    const ir = Math.floor(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= r - 0.5) {
          setSafe(g, cx + dx, cy + dy, ez, Math.round(d) % 2 === 0 ? P.ivoryCloth : stripeFn, 'silk');
        }
      }
    }
  }
}

/**
 * Draw a glossy glazed ceramic spice/rosewater amphora jar.
 */
function drawAmphora(g, cx, yBase, cz, h, maxR, glazeFn, P) {
  for (let dy = 0; dy <= h; dy += 1) {
    const t = dy / h;
    let r = maxR * Math.sin(t * Math.PI * 0.85 + 0.25);
    if (t > 0.78) r = Math.max(1.1, maxR * 0.42);
    if (t > 0.9) r = Math.max(1.5, maxR * 0.55);
    drawCylinderY(g, cx, yBase + dy, yBase + dy, cz, r, glazeFn, 'glaze');
  }
  // Cork/brass stopper cap
  drawCylinderY(g, cx, yBase + h + 1, yBase + h + 1, cz, 1.1, P.brassBright, 'brass');
}

// ============================================================================
// 4. mkt_steppe_spice_and_carpet_bazaar (96 x 84 x 64 -> 2.88 x 2.52 x 1.92m)
//    Saffron-and-crimson nomadic bazaar tent draped with hanging geometric
//    woven carpets, stepped brass spice bowls mounded with turmeric, paprika,
//    saffron & indigo mounds & pierced brass lantern (neutral_steppe_nomad_khanate).
// ============================================================================
export function buildSteppeSpiceAndCarpetBazaar(ctx = {}) {
  const id = 'mkt_steppe_spice_and_carpet_bazaar';
  const mats = [
    'timber', 'endgrain', 'fabric', 'silk', 'fur', 'brass',
    'iron', 'thatch', 'sand', 'glaze', 'glass', 'emissive_rune',
  ];
  const g = makeMktGrid(100, 88, 68, mats);
  const P = makeMktPalettes();

  // Occupied target: x = 2..97 (96 vox = 2.88m), y = 0..83 (84 vox = 2.52m), z = 2..65 (64 vox = 1.92m)
  const cx = 50;
  const zMid = 34;

  // 1. Expansive woven nomadic ground rug grounding the entire bazaar footprint at y = 0..1
  for (let z = 6; z <= 61; z += 1) {
    for (let x = 6; x <= 93; x += 1) {
      const border = x <= 8 || x >= 91 || z <= 8 || z >= 59;
      const inner = x === 11 || x === 88 || z === 11 || z === 56;
      const med = Math.abs(x - cx) * 0.65 + Math.abs(z - 34) < 13;
      const colFn = border ? P.indigoSilk : (inner ? P.goldSilk : (med ? P.tealSilk : P.crimsonCloth));
      const mat = border || inner || med ? 'silk' : 'fabric';
      boxSafe(g, x, 0, z, x, 1, z, colFn, mat);
    }
  }
  // Cream braided rug tassels along customer front (+Z) & rear (-Z)
  for (let x = 8; x <= 91; x += 3) {
    boxSafe(g, x, 0, 62, x + 1, 0, 64, P.tasselCream, 'thatch');
    boxSafe(g, x, 0, 3, x + 1, 0, 5, P.tasselCream, 'thatch');
  }
  // Fur throw corner mat accent at front-left cushion zone
  boxSafe(g, 9, 2, 46, 20, 2, 57, P.furCream, 'fur');
  boxSafe(g, 11, 2, 48, 18, 2, 55, P.furTan, 'fur');

  // 2. Four stout cedar-and-brass tent corner poles grounded solidly into rug + iron shoes
  const poles = [[10, 12], [89, 12], [10, 56], [89, 56]];
  for (const [px, pz] of poles) {
    boxSafe(g, px - 2, 0, pz - 2, px + 2, 3, pz + 2, P.ironDark, 'iron');
    boxSafe(g, px - 1, 3, pz - 1, px + 1, 56, pz + 1, P.cedarXY, 'timber');
    for (const ry of [14, 34, 52]) {
      boxSafe(g, px - 2, ry, pz - 2, px + 2, ry + 2, pz + 2, P.brass, 'brass');
    }
  }
  // Upper tent frame perimeter rails
  boxSafe(g, 8, 53, 11, 91, 56, 13, P.cedarXY, 'timber');
  boxSafe(g, 8, 53, 55, 91, 56, 57, P.cedarXY, 'timber');
  boxSafe(g, 9, 53, 11, 11, 56, 57, P.cedarZY, 'timber');
  boxSafe(g, 88, 53, 11, 90, 56, 57, P.cedarZY, 'timber');

  // 3. Stepped cedar-and-brass spice counter risers (y = 2..30, x = 20..79, z = 23..49)
  // Base cabinet wrapped in carved cedar panels & brass corner straps
  boxSafe(g, 20, 2, 23, 79, 19, 49, P.cedarXY, 'timber');
  boxSafe(g, 20, 19, 23, 79, 20, 49, P.brass, 'brass');
  // Front decorative diamond cedar paneling + draped woven saddle-kilim runner (2-vox deep so LOD1 keeps motif)
  for (const dx of [25, 42, 59]) {
    boxSafe(g, dx, 5, 49, dx + 12, 16, 50, P.walnutXY, 'timber');
    boxSafe(g, dx + 1, 6, 49, dx + 11, 15, 50, dx === 42 ? P.crimsonCloth : P.indigoSilk, dx === 42 ? 'fabric' : 'silk');
    boxSafe(g, dx + 4, 8, 49, dx + 8, 13, 50, P.goldSilk, 'silk');
    boxSafe(g, dx + 5, 9, 49, dx + 7, 12, 50, P.brassBright, 'brass');
  }
  // Mid stepped tier (y = 21..25, z = 23..38)
  boxSafe(g, 21, 20, 23, 78, 25, 38, P.cedarXZ, 'timber');
  boxSafe(g, 21, 25, 38, 78, 25, 38, P.brassBright, 'brass');
  // Rear upper tier (y = 26..30, z = 23..30)
  boxSafe(g, 22, 26, 23, 77, 30, 30, P.endgrainDark, 'endgrain');
  boxSafe(g, 22, 30, 30, 77, 30, 30, P.brass, 'brass');

  // 4. Stepped HAMMERED BRASS SPICE BOWLS brimming with vivid turmeric/paprika/saffron/indigo mounds!
  // Front row (4 bold bowls at y = 21, z = 44)
  drawSpiceBowl(g, 28, 20, 44, 4.4, 5, P.spiceTurmeric, P, true);
  drawSpiceBowl(g, 42, 20, 44, 4.4, 6, P.spicePaprika, P, false);
  drawSpiceBowl(g, 57, 20, 44, 4.4, 5, P.spiceSaffron, P, true);
  drawSpiceBowl(g, 71, 20, 44, 4.4, 6, P.spiceIndigo, P, false);
  // Upper stepped row (4 bowls at y = 26, z = 34)
  drawSpiceBowl(g, 29, 26, 33, 3.8, 5, P.spiceSumac, P, false);
  drawSpiceBowl(g, 43, 26, 33, 3.8, 4, P.spiceSalt, P, false);
  drawSpiceBowl(g, 56, 26, 33, 3.8, 5, P.spiceCinnamon, P, false);
  drawSpiceBowl(g, 70, 26, 33, 3.8, 5, P.spiceAmaranth, P, false);

  // Flanking glazed cobalt & turquoise rosewater amphorae on rear upper tier
  drawAmphora(g, 27, 31, 26, 10, 3.2, P.glazeCobalt, P);
  drawAmphora(g, 72, 31, 26, 11, 3.4, P.glazeTeal, P);
  drawAmphora(g, 50, 31, 26, 9, 2.8, P.glazeTerracotta, P);

  // 5. Left-side low timber crib stacked with plump ROLLED GEOMETRIC CARPETS (x = 9..19, z = 32..52)
  boxSafe(g, 10, 2, 33, 19, 8, 51, P.cedarXY, 'timber');
  boxSafe(g, 10, 8, 33, 11, 16, 51, P.cedarZY, 'timber');
  drawRolledCarpetZ(g, 14, 11, 31, 53, 3.0, P.indigoSilk, P.goldSilk, P);
  drawRolledCarpetZ(g, 14, 17, 31, 53, 2.8, P.crimsonCloth, P.ivoryCloth, P);
  drawRolledCarpetZ(g, 17, 11, 31, 52, 2.6, P.tealSilk, P.saffronBright, P);

  // Right-side open woven burlap spice sacks overflowing with gold turmeric & paprika (x = 81..90)
  drawEllipsoid(g, 84, 7, 39, 4.2, 6.2, 4.2, P.wicker, 'thatch');
  drawCylinderY(g, 84, 11, 14, 39, 3.2, P.spiceTurmeric, 'sand');
  drawEllipsoid(g, 84, 6, 49, 3.8, 5.2, 3.8, P.wickerZY, 'thatch');
  drawCylinderY(g, 84, 9, 12, 49, 2.9, P.spicePaprika, 'sand');

  // 6. Grand HANGING GEOMETRIC WOVEN CARPETS across rear crossbar (grounded to low bench rail!)
  // Rear low bench beam at y = 2..15 ensures carpets stay firmly grounded from both ends
  boxSafe(g, 14, 2, 11, 85, 6, 15, P.cedarXY, 'timber');
  // Left indigo-and-crimson medallion tapestry
  drawGeometricCarpet(g, 18, 38, 16, 52, 12, 13, {
    bgFn: P.indigoSilk,
    borderFn: P.crimsonCloth,
    motifFn: P.saffronBright,
    centerFn: P.ivoryCloth,
  }, P);
  // Center saffron-and-teal saddle kilim
  drawGeometricCarpet(g, 42, 57, 22, 52, 12, 13, {
    bgFn: P.crimsonCloth,
    borderFn: P.tealSilk,
    motifFn: P.goldSilk,
    centerFn: P.indigoSilk,
  }, P);
  // Right teal-and-ochre stepped lozenge carpet
  drawGeometricCarpet(g, 61, 81, 16, 52, 12, 13, {
    bgFn: P.tealSilk,
    borderFn: P.ochreSilk,
    motifFn: P.crimsonBright,
    centerFn: P.ivoryCloth,
  }, P);
  // Right-side draped carpet over outer side frame rail with geometric gold diamond motif
  for (let y = 26; y <= 53; y += 1) {
    for (let z = 19; z <= 35; z += 1) {
      const d = Math.abs(z - 27) / 6 + Math.abs(y - 39) / 10;
      const border = z <= 20 || z >= 34 || y <= 27 || y >= 52;
      const colFn = border ? P.goldSilk : (d < 0.35 ? P.ivoryCloth : (d < 0.65 ? P.saffronBright : ((z % 4 < 2) ? P.crimsonCloth : P.indigoSilk)));
      const mat = border || d < 0.65 ? 'silk' : ((z % 4 < 2) ? 'fabric' : 'silk');
      boxSafe(g, 90, y, z, 91, y, z, colFn, mat);
    }
  }
  for (let z = 19; z <= 35; z += 4) {
    boxSafe(g, 91, 24, z, 91, 25, z + 1, P.tasselCream, 'thatch');
  }
  boxSafe(g, 89, 52, 18, 92, 55, 36, P.cedarZY, 'timber');

  // Soft cream fur cushions draped over front corner poles tiebacks
  boxSafe(g, 8, 22, 55, 13, 30, 57, P.furCream, 'fur');
  boxSafe(g, 86, 22, 55, 91, 30, 57, P.furCream, 'fur');
  boxSafe(g, 8, 26, 54, 13, 27, 58, P.goldSilk, 'silk');
  boxSafe(g, 86, 26, 54, 91, 27, 58, P.goldSilk, 'silk');

  // 7. Sweeping catenary SAFFRON-AND-CRIMSON nomadic pavilion tent roof (x = 2..97, z = 2..65, y = 48..79)
  const apexY = 78;
  const eaveY = 54;
  for (let z = 2; z <= 65; z += 1) {
    for (let x = 2; x <= 97; x += 1) {
      const nx = (x - cx) / 48;
      const nz = (z - zMid) / 32;
      const d = Math.max(Math.abs(nx), Math.abs(nz));
      const dBlend = Math.min(1, d * 0.65 + Math.hypot(nx, nz) * 0.35);
      // Graceful curved nomadic tent catenary slope
      const ySurf = Math.round(lerp(apexY, eaveY, Math.pow(dBlend, 1.38)));
      const wedgeAng = Math.atan2(z - zMid, x - cx);
      const stripeIdx = Math.floor(((wedgeAng + Math.PI) / (Math.PI * 2)) * 16);
      const isBorder = d > 0.88;
      const colFn = isBorder ? P.goldSilk : ((stripeIdx & 1) === 0 ? P.saffronCloth : P.crimsonCloth);
      const mat = isBorder ? 'silk' : 'fabric';
      boxSafe(g, x, ySurf - 1, z, x, ySurf, z, colFn, mat);
    }
  }
  // Sturdy central king-pole truss ties inside tent roof linking crossbars to apex
  drawBeam6(g, [10, 55, 12], [cx, apexY - 2, zMid], 1.2, 1.2, P.cedarXY, 'timber');
  drawBeam6(g, [89, 55, 12], [cx, apexY - 2, zMid], 1.2, 1.2, P.cedarXY, 'timber');
  drawBeam6(g, [10, 55, 56], [cx, apexY - 2, zMid], 1.2, 1.2, P.cedarXY, 'timber');
  drawBeam6(g, [89, 55, 56], [cx, apexY - 2, zMid], 1.2, 1.2, P.cedarXY, 'timber');

  // Scalloped gold-chevron tent valances draped around all 4 sides
  for (let x = 2; x <= 97; x += 1) {
    const wave = Math.abs(Math.sin(((x - 2) / 7) * Math.PI));
    const drop = Math.round(4 + wave * 3.5);
    const colFn = (Math.floor(x / 6) & 1) === 0 ? P.crimsonCloth : P.saffronCloth;
    for (let dy = 0; dy <= drop; dy += 1) {
      const isGold = dy === drop || dy === drop - 1;
      setSafe(g, x, eaveY - dy, 2, isGold ? P.goldSilk : colFn, isGold ? 'silk' : 'fabric');
      setSafe(g, x, eaveY - dy, 65, isGold ? P.goldSilk : colFn, isGold ? 'silk' : 'fabric');
    }
  }
  for (let z = 2; z <= 65; z += 1) {
    const wave = Math.abs(Math.sin(((z - 2) / 7) * Math.PI));
    const drop = Math.round(4 + wave * 3.5);
    const colFn = (Math.floor(z / 6) & 1) === 0 ? P.saffronCloth : P.crimsonCloth;
    for (let dy = 0; dy <= drop; dy += 1) {
      const isGold = dy === drop || dy === drop - 1;
      setSafe(g, 2, eaveY - dy, z, isGold ? P.goldSilk : colFn, isGold ? 'silk' : 'fabric');
      setSafe(g, 97, eaveY - dy, z, isGold ? P.goldSilk : colFn, isGold ? 'silk' : 'fabric');
    }
  }

  // Ornate brass melon-dome finial crowning peak (y = 78..83)
  drawCylinderY(g, cx, 78, 80, zMid, 3.2, P.brass, 'brass');
  drawEllipsoid(g, cx, 81, zMid, 2.3, 1.8, 2.3, P.brassBright, 'brass');
  boxSafe(g, cx, 82, zMid, cx, 83, zMid, P.brassBright, 'brass');

  // 8. Prominent PIERCED BRASS LANTERN with dark iron-bronze cage contrast!
  boxSafe(g, cx - 1, 51, 55, cx + 1, 55, 57, P.ironDark, 'iron');
  drawLanternCage(g, cx, 51, 56, {
    half: 3,
    bodyH: 6,
    chainLen: 4,
    capH: 2,
    frameFn: P.ironDark,
    frameMat: 'iron',
    trimFn: P.brassBright,
    trimMat: 'brass',
    glassFn: P.amberGlass,
    glowFn: P.amberGlow,
  });
  // Twin smaller teardrop brass lanterns hanging near front-left & front-right poles
  for (const lx of [22, 77]) {
    boxSafe(g, lx, 51, 55, lx + 1, 54, 56, P.brassDark, 'brass');
    drawLanternCage(g, lx, 51, 56, {
      half: 2,
      bodyH: 4,
      chainLen: 3,
      capH: 1,
      frameFn: P.brass,
      frameMat: 'brass',
      trimFn: P.brassBright,
      trimMat: 'brass',
      glassFn: P.amberGlass,
      glowFn: P.warmGlow,
    });
  }

  return finishMkt(id, g, ctx);
}

// ============================================================================
// 5. mkt_morningstar_baker_and_cheese_stall (88 x 80 x 52 -> 2.64 x 2.40 x 1.56m)
//    Half-timber capital market stall with crimson-and-ivory scalloped awning,
//    stacked golden cheddar cheese wheels, braided golden loaves, wicker pastry
//    baskets & warm street lantern (kingdom_morningstar).
// ============================================================================
export function buildMorningstarBakerAndCheeseStall(ctx = {}) {
  const id = 'mkt_morningstar_baker_and_cheese_stall';
  const mats = [
    'ashlar', 'plaster', 'timber', 'endgrain', 'thatch', 'glaze',
    'fabric', 'silk', 'iron', 'brass', 'glass', 'emissive_rune',
  ];
  const g = makeMktGrid(92, 84, 56, mats);
  const P = makeMktPalettes();

  // Occupied target: x = 2..89 (88 vox = 2.64m), y = 0..79 (80 vox = 2.40m), z = 2..53 (52 vox = 1.56m)
  const zMid = 27;

  // 1. Dressed warm limestone ashlar curb base grounded cleanly at y = 0..5
  boxSafe(g, 8, 0, 9, 83, 4, 44, P.limestoneXY, 'ashlar');
  boxSafe(g, 9, 5, 10, 82, 5, 43, P.limestoneXZ, 'ashlar');
  // Small ground-flush flour crate resting right beside front-left base
  boxSafe(g, 8, 0, 44, 19, 12, 51, P.cratePine, 'timber');
  boxSafe(g, 8, 11, 44, 19, 12, 51, P.oakDark, 'timber');
  boxSafe(g, 10, 12, 45, 17, 15, 49, P.ivoryCloth, 'fabric');

  // 2. Classic Morningstar half-timber stall body & cream lime-plaster infill (y = 6..30)
  boxSafe(g, 9, 6, 11, 82, 29, 43, P.plasterCreamXY, 'plaster');
  // Dark honey-oak horizontal sill, waist rail & top beam framing
  boxSafe(g, 8, 6, 10, 83, 8, 44, P.oakDark, 'timber');
  boxSafe(g, 8, 28, 10, 83, 30, 44, P.oakDark, 'timber');
  // Half-timber vertical mullions & crisp diagonal X-braces across front (+Z)
  for (const bx of [8, 27, 45, 63, 79]) {
    boxSafe(g, bx, 6, 42, bx + 3, 29, 44, P.oakXY, 'timber');
  }
  for (const segX of [11, 30, 48, 66]) {
    drawBeam6(g, [segX, 8, 43], [segX + 14, 27, 43], 0.95, 0.95, P.oakDark, 'timber');
    drawBeam6(g, [segX, 27, 43], [segX + 14, 8, 43], 0.95, 0.95, P.oakDark, 'timber');
  }
  // Side half-timber framing (+X and -X)
  for (const sx of [9, 82]) {
    boxSafe(g, sx, 6, 11, sx, 29, 43, P.plasterCreamZY, 'plaster');
    drawBeam6(g, [sx, 8, 12], [sx, 27, 41], 0.95, 0.95, P.oakDark, 'timber');
  }
  // Full matching rear (-Z) half-timber X-bracing & recessed service cupboard doors!
  for (const bx of [8, 27, 45, 63, 79]) {
    boxSafe(g, bx, 6, 10, bx + 3, 29, 12, P.oakXY, 'timber');
  }
  for (const segX of [11, 66]) {
    drawBeam6(g, [segX, 8, 10], [segX + 14, 27, 10], 0.95, 0.95, P.oakDark, 'timber');
    drawBeam6(g, [segX, 27, 10], [segX + 14, 8, 10], 0.95, 0.95, P.oakDark, 'timber');
  }
  for (const cx of [31, 49]) {
    boxSafe(g, cx, 9, 10, cx + 13, 26, 11, P.walnutXY, 'timber');
    boxSafe(g, cx + 1, 13, 9, cx + 4, 14, 10, P.iron, 'iron');
    boxSafe(g, cx + 1, 22, 9, cx + 4, 23, 10, P.iron, 'iron');
    boxSafe(g, cx + 10, 17, 9, cx + 11, 19, 10, P.brassBright, 'brass');
  }
  // Clear center front vertical mullion directly behind crimson cloth so LOD1 never bleeds timber through fabric
  boxSafe(g, 39, 17, 44, 52, 29, 44, P.crimsonCloth, 'fabric');
  boxSafe(g, 39, 17, 45, 52, 30, 46, P.crimsonCloth, 'fabric');
  boxSafe(g, 41, 17, 46, 50, 18, 46, P.goldSilk, 'silk');
  boxSafe(g, 44, 22, 46, 47, 25, 46, P.goldSilk, 'silk');

  // Heavy beveled flour-dusted oak counter slab (y = 29..32)
  boxSafe(g, 6, 29, 8, 85, 32, 47, P.oakXZ, 'timber');
  boxSafe(g, 11, 32, 27, 42, 32, 44, P.plasterCreamXY, 'plaster');

  // 3. Stacked GOLDEN CHEDDAR CHEESE WHEELS & crimson-waxed Edam rounds (right counter!)
  // Bottom trio pyramid on rustic carving board
  boxSafe(g, 52, 33, 27, 81, 34, 45, P.endgrainLight, 'endgrain');
  drawCylinderY(g, 59, 35, 39, 33, 4.6, P.cheddarWax, 'glaze');
  drawCylinderY(g, 71, 35, 39, 33, 4.6, P.cheddarWax, 'glaze');
  drawCylinderY(g, 65, 35, 39, 40, 4.8, P.cheddarWax, 'glaze');
  // Cut wedge exposing creamy pale-yellow cheddar interior on front hero wheel!
  boxSafe(g, 65, 35, 40, 70, 39, 44, P.cheddarCut, 'glaze');
  clearBoxSafe(g, 67, 35, 41, 71, 40, 46);
  // Top stacked aged cheddar wheel
  drawCylinderY(g, 65, 40, 44, 34, 4.2, P.cheddarWax, 'glaze');
  drawCylinderY(g, 65, 44, 44, 34, 3.4, P.cheddarCut, 'glaze');
  // Two bright crimson-waxed Edam cheese rounds + iron cheese-knife on front corner
  drawEllipsoid(g, 77, 37, 41, 3.2, 2.8, 3.2, P.edamWax, 'glaze');
  drawEllipsoid(g, 77, 42, 40, 2.5, 2.2, 2.5, P.edamWax, 'glaze');
  boxSafe(g, 54, 35, 42, 59, 35, 43, P.iron, 'iron');
  boxSafe(g, 52, 35, 42, 53, 35, 43, P.oakDark, 'timber');

  // 4. Angled woven wicker pastry baskets brimming with BRAIDED GOLDEN LOAVES & tarts!
  const drawWickerBasket = (bx0, bx1, bz0, bz1, by) => {
    boxSafe(g, bx0, by, bz0, bx1, by + 1, bz1, P.wickerDark, 'thatch');
    boxSafe(g, bx0, by + 1, bz0, bx1, by + 4, bz0 + 1, P.wicker, 'thatch');
    boxSafe(g, bx0, by + 1, bz1 - 1, bx1, by + 4, bz1, P.wicker, 'thatch');
    boxSafe(g, bx0, by + 1, bz0, bx0 + 1, by + 4, bz1, P.wickerZY, 'thatch');
    boxSafe(g, bx1 - 1, by + 1, bz0, bx1, by + 4, bz1, P.wickerZY, 'thatch');
    clearBoxSafe(g, bx0 + 2, by + 2, bz0 + 2, bx1 - 2, by + 5, bz1 - 2);
  };
  drawWickerBasket(11, 29, 31, 44, 33);
  // Two plump braided golden challah loaves raised prouder above wicker rims
  for (const lz of [34, 40]) {
    drawEllipsoid(g, 20, 37, lz, 6.2, 3.0, 2.3, P.breadGolden, 'endgrain');
    // Braided diagonal score marks
    for (let sx = 16; sx <= 24; sx += 3) {
      boxSafe(g, sx, 39, lz - 1, sx + 1, 40, lz + 1, P.breadScore, 'endgrain');
    }
  }
  // Center pastry basket with sourdough boule & glossy berry/custard tarts!
  drawWickerBasket(32, 49, 32, 44, 33);
  drawEllipsoid(g, 37, 36, 36, 3.6, 2.5, 3.2, P.breadCrust, 'endgrain');
  boxSafe(g, 36, 38, 35, 38, 38, 37, P.breadScore, 'endgrain');
  // Glossy cherry-berry & lemon-custard tarts
  drawCylinderY(g, 44, 35, 36, 36, 2.8, P.breadGolden, 'endgrain');
  drawCylinderY(g, 44, 36, 37, 36, 2.0, P.tartBerry, 'glaze');
  drawCylinderY(g, 43, 35, 36, 41, 2.5, P.breadGolden, 'endgrain');
  drawCylinderY(g, 43, 36, 37, 41, 1.8, P.tartCustard, 'glaze');

  // 5. Rear tiered bakery rack, standing baguettes & cream butter crock (z = 11..22)
  boxSafe(g, 14, 33, 12, 77, 48, 13, P.oakXY, 'timber');
  boxSafe(g, 14, 42, 13, 77, 44, 21, P.oakXZ, 'timber');
  boxSafe(g, 14, 33, 21, 77, 48, 22, P.oakDark, 'timber');
  // Clear shelf cavity cleanly so loaves sit inside an open rack!
  clearBoxSafe(g, 16, 33, 14, 75, 41, 22);
  clearBoxSafe(g, 16, 45, 14, 75, 50, 22);
  // Loaves on lower & upper shelves
  for (const lx of [22, 34, 46, 58, 70]) {
    drawEllipsoid(g, lx, 46, 17, 4.2, 2.2, 2.5, lx % 24 === 22 ? P.breadCrust : P.breadGolden, 'endgrain');
  }
  // Tall wicker baguette basket standing at rear-left with golden baguettes poking out!
  drawCylinderY(g, 20, 33, 41, 17, 3.3, P.wicker, 'thatch');
  drawBeam6(g, [19, 39, 17], [17, 50, 16], 1.1, 1.0, P.breadGolden, 'endgrain');
  drawBeam6(g, [21, 39, 17], [23, 49, 18], 1.1, 1.0, P.breadCrust, 'endgrain');
  // Cream stoneware butter/milk crock on upper shelf
  drawCylinderY(g, 38, 45, 51, 17, 2.5, P.glazeCream, 'glaze');
  drawCylinderY(g, 38, 51, 52, 17, 1.8, P.oakDark, 'timber');

  // 6. Four sturdy half-timber corner posts & exposed capital-style roof framing (y = 32..62)
  const posts = [[9, 11], [79, 11], [9, 41], [79, 41]];
  for (const [px, pz] of posts) {
    boxSafe(g, px, 32, pz, px + 3, 61, pz + 3, P.oakXY, 'timber');
    boxSafe(g, px - 1, 33, pz - 1, px + 4, 34, pz + 4, P.iron, 'iron');
    boxSafe(g, px - 1, 56, pz - 1, px + 4, 57, pz + 4, P.iron, 'iron');
  }
  boxSafe(g, 6, 58, 10, 85, 61, 14, P.oakDark, 'timber');
  boxSafe(g, 6, 58, 40, 85, 61, 44, P.oakDark, 'timber');
  boxSafe(g, 9, 58, 6, 12, 61, 48, P.oakDark, 'timber');
  boxSafe(g, 79, 58, 6, 82, 61, 48, P.oakDark, 'timber');
  // Exposed rafter tails & diagonal knee-braces
  drawBeam6(g, [11, 49, 42], [21, 58, 42], 1.2, 1.1, P.oakDark, 'timber');
  drawBeam6(g, [80, 49, 42], [70, 58, 42], 1.2, 1.1, P.oakDark, 'timber');
  for (let rx = 8; rx <= 84; rx += 12) {
    boxSafe(g, rx, 58, 4, rx + 2, 60, 50, P.oakXY, 'timber');
  }

  // 7. Bold Morningstar CRIMSON-AND-IVORY scalloped striped awning (x = 2..89, z = 2..53, y = 60..76)
  drawPitchedAwning(g, 2, 89, 2, 53, 61, 76, {
    zMid,
    stripeW: 6,
    colA: P.crimsonCloth,
    colB: P.ivoryCloth,
    matRoof: 'fabric',
    trimCol: P.goldSilk,
    trimMat: 'silk',
    valanceDrop: 5,
    scallopPeriod: 6,
    sag: 0.9,
  });
  // Turned oak ridgebeam + miniature golden morningstar finials peaking cleanly at y = 79
  boxSafe(g, 2, 76, zMid - 1, 89, 77, zMid + 1, P.oakDark, 'timber');
  for (const fx of [12, 46, 79]) {
    boxSafe(g, fx - 1, 77, zMid - 1, fx + 1, 78, zMid + 1, P.brass, 'brass');
    setSafe(g, fx, 79, zMid, P.brassBright, 'brass');
  }

  // 8. Front-left wrought-iron bracket hanging carved golden BRAIDED PRETZEL baker's sign!
  drawBeam6(g, [9, 55, 43], [4, 55, 48], 1.0, 0.9, P.ironDark, 'iron');
  boxSafe(g, 3, 52, 47, 4, 55, 48, P.brass, 'brass');
  // Rounded braided golden pretzel baker's emblem with twin daylight loops
  boxSafe(g, 2, 46, 47, 8, 51, 49, P.breadGolden, 'endgrain');
  boxSafe(g, 3, 45, 47, 7, 52, 49, P.pretzelCrust, 'endgrain');
  clearBoxSafe(g, 3, 48, 47, 4, 50, 49);
  clearBoxSafe(g, 6, 48, 47, 7, 50, 49);
  boxSafe(g, 5, 46, 47, 5, 51, 49, P.breadGolden, 'endgrain');

  // 9. Front-right wrought-iron hook holding warm Morningstar STREET LANTERN!
  drawBeam6(g, [80, 55, 43], [85, 55, 48], 1.1, 1.0, P.ironDark, 'iron', { bendY: 1.6 });
  drawLanternCage(g, 85, 54, 48, {
    half: 3,
    bodyH: 6,
    chainLen: 4,
    capH: 2,
    frameFn: P.ironDark,
    frameMat: 'iron',
    trimFn: P.brass,
    trimMat: 'brass',
    glassFn: P.amberGlass,
    glowFn: P.warmGlow,
  });

  // Grounding-safe wooden baker's peel paddle resting on counter corner right side
  drawBeam6(g, [83, 2, 42], [83, 38, 42], 0.9, 0.8, P.oakLight, 'timber');
  boxSafe(g, 81, 35, 39, 84, 45, 45, P.endgrainLight, 'endgrain');
  boxSafe(g, 81, 0, 40, 85, 2, 44, P.oakDark, 'timber');

  return finishMkt(id, g, ctx);
}

export const MARKET_STALLS_B_BUILDERS = Object.freeze({
  mkt_steppe_spice_and_carpet_bazaar: buildSteppeSpiceAndCarpetBazaar,
  mkt_morningstar_baker_and_cheese_stall: buildMorningstarBakerAndCheeseStall,
});
