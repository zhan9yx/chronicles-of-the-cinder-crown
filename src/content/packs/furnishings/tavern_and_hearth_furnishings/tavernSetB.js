/**
 * @file src/content/packs/furnishings/tavern_and_hearth_furnishings/tavernSetB.js
 * Hero furnishings 4-6 of `pack_tavern_and_hearth_furnishings` (0.025m craft,
 * zero Three.js imports):
 *   4. tvn_alchemy_apothecary_wall_shelf (~2.20m x 0.90m x 2.50m)
 *   5. tvn_forged_iron_candelabrum_stand (~1.20m x 1.20m x 2.40m)
 *   6. tvn_cozy_timber_bunk_and_chest (~2.20m x 1.60m x 1.50m)
 *
 * Strictly canonical semantic materials (zero matte_voxel, zero static fluids),
 * 6-connected and grounded at y === 0 (rawPruned === 0) at LOD0 and LOD1.
 */

import {
  VOXEL_SIZE,
  clearSafeBox,
  drawBeam,
  drawCandleWithHolder,
  drawCap,
  drawEllipsoid,
  drawRing,
  fillBox,
  finishTavern,
  hash2,
  lerp,
  makeTavernGrid,
  makeTavernPalettes,
  setSafe,
} from './tavernSetA.js';

/**
 * Draw a round-shouldered potion jar with optional glowing reagent core and stopper.
 */
function drawPotionJar(g, cx, yBase, cz, bellyR, bellyH, neckH, coreFn, P, opts = {}) {
  const glassFn = opts.glassFn ?? P.glassClear;
  const ir = Math.ceil(bellyR + 1);
  const cy = yBase + Math.max(1.4, bellyH * 0.48);
  const ry = Math.max(1.5, bellyH * 0.52);

  drawCap(g, cx, yBase, cz, Math.max(1.1, bellyR * 0.72), glassFn, opts.bodyMat ?? 'glass');
  for (let dy = 0; dy <= Math.ceil(bellyH); dy += 1) {
    const y = yBase + dy;
    const ny = (y - cy) / ry;
    if (Math.abs(ny) > 1.05) continue;
    const r = Math.max(1.0, bellyR * Math.sqrt(Math.max(0, 1 - ny * ny)));
    const isCore = coreFn && dy >= 1 && dy <= Math.round(bellyH * (opts.fillRatio ?? 0.76));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15) {
          if (isCore && d <= Math.max(0.8, r - 0.75)) {
            setSafe(g, cx + dx, y, cz + dz, coreFn, 'emissive_rune');
          } else {
            setSafe(g, cx + dx, y, cz + dz, glassFn, opts.bodyMat ?? 'glass');
          }
        }
      }
    }
  }
  const neckStart = yBase + Math.round(bellyH);
  const neckR = Math.max(0.95, bellyR * 0.42);
  for (let y = neckStart; y < neckStart + neckH; y += 1) {
    drawCap(g, cx, y, cz, y === neckStart + neckH - 1 ? neckR + 0.3 : neckR, glassFn, opts.bodyMat ?? 'glass');
  }
  const capMat = opts.capMat ?? 'endgrain';
  const capFn = opts.capFn ?? P.cork;
  drawCap(g, cx, neckStart + neckH, cz, Math.max(0.95, neckR * 0.95), capFn, capMat);
}

/**
 * Draw a glazed ceramic elixir bottle with stout shoulder and cork stopper.
 */
function drawElixirBottle(g, cx, yBase, cz, r, h, glazeFn, P, opts = {}) {
  const neckH = opts.neckH ?? 2;
  for (let y = yBase; y < yBase + h - neckH; y += 1) {
    const t = (y - yBase) / Math.max(1, h - neckH - 1);
    const rr = t > 0.78 ? lerp(r, Math.max(1.0, r * 0.55), (t - 0.78) / 0.22) : r;
    drawCap(g, cx, y, cz, rr, glazeFn, 'glaze');
  }
  for (let y = yBase + h - neckH; y < yBase + h; y += 1) {
    drawCap(g, cx, y, cz, 1.0, glazeFn, 'glaze');
  }
  drawCap(g, cx, yBase + h, cz, 0.9, P.cork, 'endgrain');
}

/**
 * Draw a standing leather-bound codex or tome leaning straight against a shelf back.
 */
function drawBook(g, x0, yBase, zFront, zBack, w, h, spineFn, P) {
  fillBox(g, x0, yBase, zBack, x0 + w - 1, yBase + h - 1, zFront, spineFn, 'silk');
  // Recessed cream parchment pages visible on top & outer edge
  if (w >= 3) {
    fillBox(g, x0 + 1, yBase + 1, zBack + 1, x0 + w - 2, yBase + h - 2, zFront - 1, P.pageCream, 'plaster');
  }
  // Brass spine bands & clasp studs on front face
  fillBox(g, x0, yBase + 2, zFront, x0 + w - 1, yBase + 2, zFront, P.brass, 'brass');
  fillBox(g, x0, yBase + h - 3, zFront, x0 + w - 1, yBase + h - 3, zFront, P.brassBright, 'brass');
}

/**
 * Draw an inverted hanging bundle of dried lavender sprigs tied with twine.
 */
function drawHangingLavender(g, cx, yCeiling, cz, len, P) {
  // Anchored twine hook pinned solidly into shelf underside yCeiling
  fillBox(g, cx, yCeiling - 2, cz, cx, yCeiling, cz, P.twine, 'fabric');
  fillBox(g, cx - 1, yCeiling - 3, cz - 1, cx + 1, yCeiling - 2, cz + 1, P.twine, 'fabric');
  // Splayed sage stems descending downward
  for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) {
    drawBeam(
      g,
      [cx, yCeiling - 3, cz],
      [cx + ox * 2, yCeiling - len + 3, cz + oz * 1],
      0.55, 0.55, P.herbMid, 'foliage'
    );
    drawEllipsoid(
      g,
      cx + ox * 2, yCeiling - len + 2, cz + oz,
      1.3, 2.2, 1.3,
      ox === 0 ? P.lavender : P.lavenderDark,
      'foliage'
    );
  }
}

/**
 * 4. `tvn_alchemy_apothecary_wall_shelf` (~2.20m x 0.90m x 2.50m)
 * Tall dark-walnut guild apothecary cabinet stocked with colorful glazed elixir bottles,
 * glowing cyan/emerald potion jars, bundled lavender sprigs, leather-bound codices,
 * mortar & pestle, and an ornate brass balance scale.
 */
export function buildAlchemyApothecaryWallShelf(ctx = {}) {
  const id = 'tvn_alchemy_apothecary_wall_shelf';
  const g = makeTavernGrid(96, 108, 44, [
    'timber', 'endgrain', 'brass', 'iron', 'glass', 'glaze',
    'emissive_rune', 'foliage', 'fabric', 'silk', 'plaster', 'ashlar',
  ]);
  const P = makeTavernPalettes();

  // 1. Grounded slate leveling plinth & lower dark-walnut apothecary drawer chest
  // Outer footprint: x = 4..91 (88 vox = 2.20m), z = 4..39 (36 vox = 0.90m), y = 0..99 (100 vox = 2.50m)
  fillBox(g, 4, 0, 4, 91, 1, 39, P.slateXZ, 'ashlar');
  fillBox(g, 5, 2, 5, 90, 4, 38, P.walnutXY, 'timber');
  fillBox(g, 6, 5, 5, 89, 25, 36, (x, y, z) => (
    x <= 7 || x >= 88 ? P.walnutZY(x, y, z) : P.walnutXY(x, y, z)
  ), 'timber');
  // 3 x 4 bank of apothecary herb drawers with brass cup-pulls & centered parchment labels
  for (let row = 0; row < 3; row += 1) {
    const dy0 = 6 + row * 6;
    for (let col = 0; col < 4; col += 1) {
      const dx0 = 10 + col * 19;
      fillBox(g, dx0, dy0, 36, dx0 + 16, dy0 + 4, 37, P.darkOakXY, 'timber');
      // Brass cup-pull centered lower half, parchment label spaced cleanly on right/upper border
      fillBox(g, dx0 + 6, dy0 + 1, 38, dx0 + 10, dy0 + 2, 38, P.brassBright, 'brass');
      fillBox(g, dx0 + 1, dy0 + 3, 37, dx0 + 4, dy0 + 3, 37, P.pageCream, 'plaster');
      fillBox(g, dx0 + 12, dy0 + 3, 37, dx0 + 15, dy0 + 3, 37, P.pageCream, 'plaster');
    }
  }
  // Waist prep counter deck overhanging forward to z = 39
  fillBox(g, 4, 26, 4, 91, 28, 39, P.darkOakXZ, 'timber');
  fillBox(g, 4, 26, 39, 91, 28, 39, P.endgrainDark, 'endgrain');

  // 2. Upper tall shelving hutch (x = 6..89, z = 4..30, y = 29..99)
  // Paneled beadboard back wall (clean front & back appearance!)
  fillBox(g, 6, 29, 4, 89, 91, 7, P.walnutXY, 'timber');
  // Side cheeks & central fluted divider pilaster
  fillBox(g, 6, 29, 4, 9, 92, 30, P.walnutZY, 'timber');
  fillBox(g, 86, 29, 4, 89, 92, 30, P.walnutZY, 'timber');
  fillBox(g, 46, 29, 7, 49, 92, 29, P.darkOakXY, 'timber');
  // Iron corner strap braces along cheeks
  for (const by of [30, 58, 86]) {
    fillBox(g, 5, by, 28, 10, by + 2, 30, P.ironDark, 'iron');
    fillBox(g, 85, by, 28, 90, by + 2, 30, P.ironDark, 'iron');
  }
  // Three horizontal shelves at y = 46..47, 63..64, 79..80
  for (const sy of [46, 63, 79]) {
    fillBox(g, 8, sy, 7, 87, sy + 1, 29, P.oakXZ, 'timber');
    fillBox(g, 8, sy, 29, 87, sy + 1, 29, P.endgrain, 'endgrain');
    // Slender brass shelf lip rail
    fillBox(g, 10, sy + 2, 29, 45, sy + 2, 29, P.brass, 'brass');
    fillBox(g, 50, sy + 2, 29, 85, sy + 2, 29, P.brass, 'brass');
  }

  // Stepped crowned cornice pediment & arched brass guild crest medallion (peak y = 99 = 2.50m!)
  fillBox(g, 5, 91, 4, 90, 93, 31, P.walnutXZ, 'timber');
  fillBox(g, 4, 94, 4, 91, 95, 32, P.darkOakXZ, 'timber');
  for (let x = 28; x <= 67; x += 1) {
    const nx = (x - 47.5) / 19.5;
    const archY = Math.round(95 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 4);
    fillBox(g, x, 95, 6, x, archY, 31, P.walnutXY, 'timber');
  }
  drawCap(g, 48, 97, 32, 2.2, P.brassBright, 'brass');
  fillBox(g, 45, 96, 32, 50, 97, 32, P.brass, 'brass');

  // 3. Waist counter ledge treasures (y = 29): stone mortar/pestle, recipe scroll & brass balance scale
  // Stone mortar & angled pestle (left side)
  for (let y = 29; y <= 34; y += 1) {
    const r = y === 29 ? 3.2 : lerp(3.5, 4.4, (y - 29) / 5);
    drawCap(g, 20, y, 31, r, P.ashlarWarmXY, 'ashlar');
  }
  clearSafeBox(g, 18, 32, 29, 22, 34, 33);
  drawBeam(g, [21, 32, 31], [25, 39, 34], 0.85, 1.0, P.ashlarLight, 'ashlar');
  // Unrolled herb recipe parchment with tiny herb sprig
  fillBox(g, 28, 29, 29, 42, 29, 37, P.parchment, 'plaster');
  fillBox(g, 28, 29, 29, 28, 30, 37, P.parchmentEdge, 'plaster');
  fillBox(g, 42, 29, 29, 42, 30, 37, P.parchmentEdge, 'plaster');
  // Ornate brass balance scale (center-right counter y = 29..43)
  const scX = 67;
  const scZ = 31;
  drawCap(g, scX, 29, scZ, 3.8, P.brassDark, 'brass');
  drawCap(g, scX, 30, scZ, 2.6, P.brass, 'brass');
  fillBox(g, scX, 31, scZ, scX + 1, 42, scZ + 1, P.brassBright, 'brass');
  fillBox(g, scX - 9, 41, scZ, scX + 10, 42, scZ + 1, P.brass, 'brass');
  setSafe(g, scX, 43, scZ, P.brassBright, 'brass');
  // Twin hanging chains & brass weighing pans
  for (const px of [scX - 8, scX + 9]) {
    fillBox(g, px, 35, scZ, px, 41, scZ, P.brassDark, 'brass');
    drawCap(g, px, 34, scZ, 2.5, P.brassBright, 'brass');
    drawCap(g, px, 35, scZ, 1.6, px < scX ? P.herbMid : P.lavender, 'foliage');
  }

  // 4. Lower bay behind counter (y = 29..45): glazed crocks, glowing emerald jar & upright herb urn
  drawPotionJar(g, 18, 29, 18, 3.4, 7.5, 2, P.glowEmerald, P, { capFn: P.brass, capMat: 'brass' });
  drawElixirBottle(g, 29, 29, 17, 2.6, 10, P.glazeRuby, P);
  drawElixirBottle(g, 38, 29, 19, 2.8, 12, P.glazeCobalt, P);
  // Upright ceramic herb crock brimming with fresh lavender sprigs (right bay)
  for (let y = 29; y <= 35; y += 1) {
    drawCap(g, 58, y, 16, y === 35 ? 3.2 : 2.9, P.glazeCream, 'glaze');
  }
  drawEllipsoid(g, 58, 38, 16, 3.4, 3.0, 2.8, P.herbMid, 'foliage');
  drawEllipsoid(g, 57, 41, 16, 1.8, 2.2, 1.8, P.lavender, 'foliage');
  drawEllipsoid(g, 60, 40, 17, 1.6, 2.0, 1.6, P.lavenderDark, 'foliage');
  drawElixirBottle(g, 77, 29, 18, 2.7, 11, P.glazeAmber, P);

  // 5. Middle shelf (y = 48..62): glowing cyan jar, leather-bound codices & hanging lavender
  drawElixirBottle(g, 15, 48, 19, 2.3, 10, P.glazeSage, P);
  drawElixirBottle(g, 22, 48, 17, 2.1, 8, P.glazeOchre, P);
  drawPotionJar(g, 32, 48, 19, 3.6, 8.0, 2, P.glowCyan, P, { capFn: P.brass, capMat: 'brass' });
  // Row of rich leather-bound codices in right bay
  const bookSpecs = [
    { x: 52, w: 3, h: 12, fn: P.crimson },
    { x: 56, w: 4, h: 13, fn: P.royalBlue },
    { x: 61, w: 3, h: 11, fn: P.forestBook },
    { x: 65, w: 4, h: 13, fn: P.plumBook },
    { x: 70, w: 3, h: 10, fn: P.ochreDark },
  ];
  for (const bk of bookSpecs) {
    drawBook(g, bk.x, 48, 24, 11, bk.w, bk.h, bk.fn, P);
  }
  // Stacked flat tome beside books
  fillBox(g, 74, 48, 12, 84, 51, 24, P.crimsonDark, 'silk');
  fillBox(g, 75, 49, 13, 83, 50, 23, P.pageCream, 'plaster');
  fillBox(g, 75, 52, 14, 83, 54, 22, P.royalBlueDark, 'silk');

  // 6. Upper shelf (y = 65..78): twin glowing potion jars, colorful glass bottles & lavender bundles
  drawElixirBottle(g, 16, 65, 18, 2.2, 9, P.glazePlum, P);
  drawElixirBottle(g, 24, 65, 19, 2.4, 10, P.glazeCobalt, P);
  drawElixirBottle(g, 34, 65, 18, 2.2, 8, P.glazeAmber, P);
  drawPotionJar(g, 41, 65, 19, 2.6, 6.5, 2, P.glowEmerald, P, { capFn: P.brass, capMat: 'brass' });
  // Right upper bay
  drawPotionJar(g, 57, 65, 19, 3.1, 7.0, 2, P.glowCyan, P, { capFn: P.brass, capMat: 'brass' });
  drawElixirBottle(g, 68, 65, 17, 2.5, 10, P.glazeRuby, P);
  drawElixirBottle(g, 78, 65, 19, 2.4, 9, P.glazeSage, P);
  // Hanging dried lavender sprigs suspended directly from shelf undersides!
  drawHangingLavender(g, 20, 62, 23, 10, P);
  drawHangingLavender(g, 70, 78, 24, 10, P);

  // 7. Top crown shelf (y = 81..90): apothecary jars & stacked folio books
  drawElixirBottle(g, 16, 81, 18, 2.2, 7, P.glazeOchre, P);
  drawElixirBottle(g, 25, 81, 20, 2.5, 8, P.glazeRuby, P);
  drawElixirBottle(g, 35, 81, 17, 2.3, 7, P.glazeCobalt, P);
  fillBox(g, 54, 81, 12, 68, 84, 24, P.forestBook, 'silk');
  fillBox(g, 55, 85, 13, 66, 88, 23, P.plumBook, 'silk');
  drawElixirBottle(g, 78, 81, 19, 2.6, 8, P.glazeSage, P);

  return finishTavern(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 5. `tvn_forged_iron_candelabrum_stand` (~1.20m x 1.20m x 2.40m)
 * Ornate scrolled forged-iron tavern floor candelabrum & iron-bound oak wagon-wheel
 * ring lamp crowned with 8 dripping beeswax pillar candles emitting warm golden glow.
 */
export function buildForgedIronCandelabrumStand(ctx = {}) {
  const id = 'tvn_forged_iron_candelabrum_stand';
  const g = makeTavernGrid(56, 104, 56, [
    'iron', 'forged_metal', 'brass', 'timber', 'plaster', 'emissive_rune', 'ashlar',
  ]);
  const P = makeTavernPalettes();
  const CX = 27.5;
  const CZ = 27.5;

  // 1. Heavy octagonal hearth-slate floor weight stone at center (y = 0..2)
  drawCap(g, CX, 0, CZ, 8.2, P.slateXZ, 'ashlar');
  drawCap(g, CX, 1, CZ, 7.6, P.slateXZ, 'ashlar');
  drawCap(g, CX, 2, CZ, 6.2, P.slateXY, 'ashlar');

  // 2. Four sweeping scrolled forged-iron cabriole legs reaching exact r = 24 (1.20m span!)
  for (let i = 0; i < 4; i += 1) {
    const ang = (i * Math.PI) / 2;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    const sx = Math.abs(dx) > 0.5 ? Math.sign(dx) : 0;
    const sz = Math.abs(dz) > 0.5 ? Math.sign(dz) : 0;
    const footX = CX + sx * 21.5;
    const footZ = CZ + sz * 21.5;
    // Heavy curled scroll foot pad solidly grounded at y = 0..2 (exact span 4..51 = 1.20m)
    drawEllipsoid(g, footX, 1.5, footZ, 1.9, 1.6, 1.9, P.ironDark, 'iron');
    const padX = sx === 0 ? Math.floor(CX) : (sx > 0 ? 50 : 5);
    const padZ = sz === 0 ? Math.floor(CZ) : (sz > 0 ? 50 : 5);
    fillBox(g, padX - 1, 0, padZ - 1, padX + 1, 2, padZ + 1, P.ironDark, 'iron');
    // Sweeping lower cabriole arch rising inward to central hub collar (y = 18)
    drawBeam(g, [footX, 2, footZ], [CX + dx * 12, 11, CZ + dz * 12], 1.35, 1.25, P.forged, 'forged_metal', { bendY: 3.0 });
    drawBeam(g, [CX + dx * 12, 11, CZ + dz * 12], [CX + dx * 2.5, 22, CZ + dz * 2.5], 1.2, 1.1, P.iron, 'iron', { bendY: -2.0 });
    // Decorative brass stud rivet at knee
    drawEllipsoid(g, CX + dx * 12, 11, CZ + dz * 12, 1.2, 1.2, 1.2, P.brass, 'brass');
    // Lower bracing strut from shaft base out to knee
    drawBeam(g, [CX, 5, CZ], [CX + dx * 13, 8, CZ + dz * 13], 0.9, 0.9, P.ironDark, 'iron');
  }
  // Lower wrought-iron stability ring connecting all 4 legs
  drawRing(g, CX, 9, CZ, 12.2, 10.6, P.iron, 'iron');
  drawRing(g, CX, 10, CZ, 12.0, 10.8, P.forged, 'forged_metal');

  // 3. Fluted forged-iron central shaft & turned brass knop collars (y = 2..95)
  for (let y = 2; y <= 88; y += 1) {
    const isKnop = y === 19 || y === 20 || y === 37 || y === 38 || y === 55 || y === 56 || y === 70 || y === 71 || y === 84 || y === 85;
    if (isKnop) {
      drawCap(g, CX, y, CZ, y === 55 || y === 56 ? 3.4 : 2.8, P.brassBright, 'brass');
    } else {
      const r = y < 22 ? 2.4 : y < 60 ? 2.0 : 1.7;
      drawCap(g, CX, y, CZ, r, (y & 2) === 0 ? P.iron : P.forged, (y & 2) === 0 ? 'iron' : 'forged_metal');
    }
  }
  // Decorative waist S-scroll volutes (y = 33..46)
  for (let i = 0; i < 4; i += 1) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    drawBeam(g, [CX + dx * 2, 34, CZ + dz * 2], [CX + dx * 8.5, 41, CZ + dz * 8.5], 0.8, 0.8, P.forged, 'forged_metal', { bendY: -2.0 });
    drawBeam(g, [CX + dx * 8.5, 41, CZ + dz * 8.5], [CX + dx * 2, 49, CZ + dz * 2], 0.8, 0.8, P.iron, 'iron', { bendY: 2.0 });
  }

  // 4. Sweeping iron support arms & oak/iron-bound wagon-wheel ring lamp (y = 64..69)
  const wheelY = 65;
  const wheelR = 18.8;
  for (let i = 0; i < 4; i += 1) {
    const ang = (i * Math.PI) / 2;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    // Lower sweeping forged-iron bracket arms rising from knop (y = 49) to ring underside
    drawBeam(
      g,
      [CX + dx * 2, 50, CZ + dz * 2],
      [CX + dx * wheelR, wheelY, CZ + dz * wheelR],
      1.05, 0.95, P.iron, 'iron',
      { bendY: -4.0 }
    );
    // Diagonal upper forged-iron suspension rods connecting wheel ring to crown collar (y = 84)
    drawBeam(
      g,
      [CX + dx * (wheelR - 0.5), wheelY + 3, CZ + dz * (wheelR - 0.5)],
      [CX + dx * 2.2, 84, CZ + dz * 2.2],
      0.8, 0.8, P.forged, 'forged_metal'
    );
  }
  // Wagon-wheel dark oak rim wrapped in thick outer & inner hammered iron tire bands
  for (let y = wheelY; y <= wheelY + 3; y += 1) {
    const isBand = y === wheelY || y === wheelY + 3;
    drawRing(g, CX, y, CZ, wheelR + 1.4, wheelR - 1.4, isBand ? P.ironDark : P.walnutXZ, isBand ? 'iron' : 'timber');
    drawRing(g, CX, y, CZ, wheelR + 1.9, wheelR + 1.2, P.forged, 'forged_metal');
    drawRing(g, CX, y, CZ, wheelR - 1.2, wheelR - 1.8, P.iron, 'iron');
  }
  // Inner horizontal cross-spokes tying wheel cleanly into central iron hub
  for (let i = 0; i < 4; i += 1) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    drawBeam(
      g,
      [CX, wheelY + 1, CZ],
      [CX + Math.cos(ang) * (wheelR - 1), wheelY + 1, CZ + Math.sin(ang) * (wheelR - 1)],
      0.85, 0.85, P.walnutXY, 'timber'
    );
  }

  // 5. Eight dripping beeswax pillar candles seated around the wagon-wheel ring!
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const kx = CX + Math.cos(ang) * (wheelR + 0.4);
    const kz = CZ + Math.sin(ang) * (wheelR + 0.4);
    const candleH = 7 + ((k * 3) % 4); // Natural varied lived-in candle heights (7..10 vox)
    // Forged-iron drip cup mounted onto wagon wheel rim
    drawCap(g, kx, wheelY + 3, kz, 2.9, P.forged, 'forged_metal');
    drawCandleWithHolder(g, kx, wheelY + 4, kz, candleH, 1.85, P, {
      holderMat: 'forged_metal',
      holderFn: P.forged,
    });
    // Brass stud rivet below each candle arm on wheel exterior
    setSafe(g, CX + Math.cos(ang) * (wheelR + 2.0), wheelY + 1, CZ + Math.sin(ang) * (wheelR + 2.0), P.brassBright, 'brass');
  }

  // 6. Crowned brass & wrought-iron spear finial peaking cleanly at y = 95 (exact 2.40m!)
  for (let i = 0; i < 4; i += 1) {
    const ang = (i * Math.PI) / 2;
    drawBeam(
      g,
      [CX + Math.cos(ang) * 2, 83, CZ + Math.sin(ang) * 2],
      [CX + Math.cos(ang) * 5.5, 88, CZ + Math.sin(ang) * 5.5],
      0.7, 0.7, P.brass, 'brass'
    );
    drawBeam(
      g,
      [CX + Math.cos(ang) * 5.5, 88, CZ + Math.sin(ang) * 5.5],
      [CX + Math.cos(ang) * 1.5, 92, CZ + Math.sin(ang) * 1.5],
      0.7, 0.7, P.brassBright, 'brass'
    );
  }
  drawCap(g, CX, 89, CZ, 2.1, P.brass, 'brass');
  drawCap(g, CX, 90, CZ, 1.6, P.brassBright, 'brass');
  fillBox(g, 27, 91, 27, 28, 95, 28, P.brassBright, 'brass');
  setSafe(g, 27, 95, 27, P.brass, 'brass');

  return finishTavern(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 6. `tvn_cozy_timber_bunk_and_chest` (~2.20m x 1.60m x 1.50m)
 * Inviting inn oak-frame traveler bed dressed with a layered crimson-and-ochre quilted
 * wool blanket, plump cream pillow, fur foot-throw, bolted iron-strapped footlocker chest,
 * woven bedside rug, and carved oak nightstand with glowing warm candle & mug.
 */
export function buildCozyTimberBunkAndChest(ctx = {}) {
  const id = 'tvn_cozy_timber_bunk_and_chest';
  const g = makeTavernGrid(96, 68, 72, [
    'timber', 'endgrain', 'iron', 'brass', 'fabric',
    'silk', 'fur', 'plaster', 'emissive_rune', 'glaze',
  ]);
  const P = makeTavernPalettes();

  // Outer footprint: x = 4..91 (88 vox = 2.20m), z = 4..67 (64 vox = 1.60m), y = 0..59 (60 vox = 1.50m)
  // Bed frame occupies x = 4..73, z = 4..47; footlocker chest x = 76..91, z = 8..43; nightstand x = 6..25, z = 49..67.

  // 1. Cozy fringed woven bedside rug grounded flush at y = 0 (x = 27..73, z = 48..66)
  for (let z = 48; z <= 66; z += 1) {
    for (let x = 27; x <= 73; x += 1) {
      const isBorder = x <= 29 || x >= 71 || z <= 50 || z >= 64;
      const diamond = ((Math.abs(x - 50) + Math.abs(z - 57)) % 10) < 2;
      const col = isBorder ? P.ochreDark : (diamond ? P.ochre : P.crimsonDark);
      setSafe(g, x, 0, z, col, 'fabric');
    }
  }
  // Rug woven fringe tassels on short side
  for (let z = 50; z <= 64; z += 2) {
    setSafe(g, 74, 0, z, P.creamShadow, 'plaster');
  }

  // 2. Oak-frame traveler bed posts, headboard & slatted footboard
  const posts = [
    { x: 4, z: 4, h: 57 },
    { x: 4, z: 44, h: 57 },
    { x: 70, z: 4, h: 34 },
    { x: 70, z: 44, h: 34 },
  ];
  for (const p of posts) {
    fillBox(g, p.x, 0, p.z, p.x + 3, 2, p.z + 3, P.ironDark, 'iron');
    fillBox(g, p.x, 3, p.z, p.x + 3, p.h - 2, p.z + 3, P.oakXY, 'timber');
    // Turned brass collar & acorn endgrain finial peaking cleanly at y = 59 (1.50m!)
    fillBox(g, p.x - 0, p.h - 2, p.z, p.x + 3, p.h - 1, p.z + 3, P.brass, 'brass');
    fillBox(g, p.x + 1, p.h, p.z + 1, p.x + 2, p.h + 2, p.z + 2, P.endgrain, 'endgrain');
  }
  // Arched paneled oak headboard (x = 4..7, z = 4..47, y = 9..54)
  for (let z = 6; z <= 45; z += 1) {
    const nz = (z - 25.5) / 19.5;
    const archH = Math.round(46 + Math.sqrt(Math.max(0, 1 - nz * nz)) * 8);
    fillBox(g, 4, 9, z, 7, archH, z, P.darkOakZY, 'timber');
  }
  // Recessed headboard decorative panels & brass studs
  for (const [z0, z1] of [[10, 23], [28, 41]]) {
    fillBox(g, 7, 26, z0, 7, 42, z1, P.oakZY, 'timber');
    fillBox(g, 7, 28, z0 + 2, 7, 40, z1 - 2, P.walnutZY, 'timber');
    setSafe(g, 8, 34, Math.round((z0 + z1) * 0.5), P.brassBright, 'brass');
  }
  // Slatted footboard (x = 70..73, z = 6..45, y = 9..30)
  fillBox(g, 70, 9, 6, 73, 14, 45, P.darkOakZY, 'timber');
  fillBox(g, 70, 27, 6, 73, 30, 45, P.darkOakZY, 'timber');
  for (let z = 10; z <= 41; z += 6) {
    fillBox(g, 71, 15, z, 72, 26, z + 2, P.oakZY, 'timber');
  }
  // Bed box side rails & sturdy plank base deck
  fillBox(g, 7, 9, 4, 70, 16, 7, P.darkOakXY, 'timber');
  fillBox(g, 7, 9, 44, 70, 16, 47, P.darkOakXY, 'timber');
  fillBox(g, 8, 13, 8, 69, 16, 43, P.oakXZ, 'timber');
  // Under-bed strapped oak storage trundle box tucked neatly beside front rail (y = 0..8)
  fillBox(g, 34, 0, 28, 52, 7, 42, P.darkOakXZ, 'timber');
  fillBox(g, 35, 1, 29, 51, 6, 42, P.oakXY, 'timber');
  fillBox(g, 34, 6, 28, 52, 7, 43, P.walnutXZ, 'timber');
  fillBox(g, 38, 0, 42, 39, 7, 43, P.ironDark, 'iron');
  fillBox(g, 47, 0, 42, 48, 7, 43, P.ironDark, 'iron');
  fillBox(g, 42, 3, 43, 44, 4, 43, P.brass, 'brass');

  // 3. Plump cream mattress & rounded sleeping pillow
  for (let z = 8; z <= 43; z += 1) {
    for (let x = 8; x <= 69; x += 1) {
      const edgeX = Math.min(x - 8, 69 - x);
      const edgeZ = Math.min(z - 8, 43 - z);
      const isCrown = edgeX >= 3 && edgeZ >= 3;
      fillBox(g, x, 17, z, x, isCrown ? 22 : 21, z, (x + z) % 8 === 0 ? P.creamShadow : P.creamCloth, 'plaster');
    }
  }
  // Plump cream pillow (x = 9..23, z = 11..40, y = 23..28)
  drawEllipsoid(g, 16, 24.5, 25.5, 7.2, 3.6, 14.2, P.creamCloth, 'plaster');
  // Folded cream sheet turn-down lip at collar of quilt
  fillBox(g, 24, 22, 8, 28, 25, 43, P.creamCloth, 'plaster');
  fillBox(g, 23, 21, 7, 29, 24, 7, P.creamShadow, 'plaster');
  fillBox(g, 23, 21, 44, 29, 24, 44, P.creamShadow, 'plaster');

  // 4. Layered crimson-and-ochre quilted wool blanket draped organically over mattress!
  for (let z = 7; z <= 44; z += 1) {
    for (let x = 28; x <= 69; x += 1) {
      // Diagonal quilted patchwork diamonds in crimson, ochre, and cream stitch highlights
      const du = (x - 28) % 12;
      const dv = (z - 7) % 12;
      const isStitch = du === dv || du + dv === 11;
      const checker = (Math.floor((x - 28) / 12) + Math.floor((z - 7) / 12)) & 1;
      const isEdge = x <= 29 || x >= 68;
      let col;
      let mat = 'fabric';
      if (isEdge) {
        col = P.goldTrim;
        mat = 'silk';
      } else if (isStitch) {
        col = P.ochre;
      } else {
        col = checker === 0 ? P.crimson : P.crimsonBright;
      }
      const quiltBump = isStitch ? 0 : 1;
      fillBox(g, x, 23, z, x, 24 + quiltBump, z, col, mat);
      // Soft blanket side drape hanging down past mattress rails
      if (z === 7 || z === 44) {
        const dropLen = 6 + Math.round(Math.sin(x * 0.25) * 1.5);
        fillBox(g, x, 24 - dropLen, z, x, 23, z, checker === 0 ? P.crimsonDark : P.crimson, 'fabric');
        setSafe(g, x, 24 - dropLen, z, P.ochre, 'silk');
      }
    }
  }
  // Cozy warm brown fur throw laid across lower foot of bed
  for (let z = 6; z <= 45; z += 1) {
    for (let x = 51; x <= 67; x += 1) {
      const h = hash2(x, z, 97);
      const col = h > 0.65 ? P.furTip : h > 0.25 ? P.furBrown : P.furDark;
      fillBox(g, x, 25, z, x, 26, z, col, 'fur');
      if (z === 6 || z === 45) {
        fillBox(g, x, 19, z, x, 25, z, P.furDark, 'fur');
      }
    }
  }

  // 5. Bolted iron-strapped oak footlocker chest (x = 75..90, lockplate at 91 -> exact 2.20m!)
  fillBox(g, 75, 0, 8, 90, 1, 43, P.ironDark, 'iron');
  fillBox(g, 75, 2, 8, 90, 13, 43, (x, y, z) => (
    x <= 76 || x >= 89 ? P.darkOakZY(x, y, z) : P.oakXY(x, y, z)
  ), 'timber');
  // Slightly arched domed hinged lid (y = 14..19)
  for (let x = 75; x <= 90; x += 1) {
    const nx = (x - 82.5) / 7.5;
    const lidY = Math.round(14 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 5);
    fillBox(g, x, 14, 8, x, lidY, 43, P.darkOakXZ, 'timber');
  }
  // Three forged-iron reinforcement straps wrapping body & domed lid
  for (const sz of [11, 25, 39]) {
    for (let x = 74; x <= 91; x += 1) {
      const nx = Math.min(1, Math.abs(x - 82.5) / 8.5);
      const lidY = Math.round(14 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 5);
      fillBox(g, x, 2, sz, x, lidY, sz + 1, P.ironDark, 'iron');
      if (x === 74 || x === 91) {
        fillBox(g, x, 2, sz, x, 14, sz + 1, P.iron, 'iron');
      }
    }
  }
  // Centered brass lockplate & clasp hasp on exposed +X face
  fillBox(g, 90, 9, 23, 91, 14, 28, P.brass, 'brass');
  fillBox(g, 91, 11, 25, 91, 13, 26, P.brassBright, 'brass');
  // Iron carrying handles on side ends
  fillBox(g, 81, 8, 7, 84, 10, 7, P.iron, 'iron');
  fillBox(g, 81, 8, 44, 84, 10, 44, P.iron, 'iron');

  // 6. Carved oak nightstand with warm glowing candle, glazed mug & traveler's journal (x = 6..25, z = 49..67)
  const nX0 = 6;
  const nX1 = 25;
  const nZ0 = 49;
  const nZ1 = 67;
  // Grounded legs (y = 0..21)
  for (const [lx, lz] of [[nX0, nZ0], [nX1 - 2, nZ0], [nX0, nZ1 - 2], [nX1 - 2, nZ1 - 2]]) {
    fillBox(g, lx, 0, lz, lx + 2, 21, lz + 2, P.darkOakXY, 'timber');
    fillBox(g, lx, 0, lz, lx + 2, 1, lz + 2, P.ironDark, 'iron');
  }
  // Open lower shelf holding a folded cream linen cloth
  fillBox(g, nX0 + 1, 5, nZ0 + 1, nX1 - 1, 6, nZ1 - 1, P.oakXZ, 'timber');
  fillBox(g, nX0 + 4, 7, nZ0 + 4, nX1 - 4, 9, nZ1 - 4, P.creamCloth, 'plaster');
  // Upper enclosed drawer box with brass pull on +Z face
  fillBox(g, nX0 + 1, 14, nZ0 + 1, nX1 - 1, 20, nZ1 - 1, P.walnutXY, 'timber');
  fillBox(g, nX0 + 3, 15, nZ1, nX1 - 3, 19, nZ1, P.oakXY, 'timber');
  fillBox(g, 14, 17, nZ1, 17, 17, nZ1, P.brassBright, 'brass');
  // Overhanging tabletop (y = 21..22)
  fillBox(g, nX0, 21, nZ0, nX1, 22, nZ1, P.darkOakXZ, 'timber');
  fillBox(g, nX0, 21, nZ1, nX1, 22, nZ1, P.endgrainDark, 'endgrain');

  // Warm beeswax candle in scalloped brass saucer (peak y = 33)
  drawCandleWithHolder(g, 12, 23, 55, 6, 1.9, P);
  // Small cobalt glazed night-tea mug
  for (let y = 23; y <= 27; y += 1) {
    drawCap(g, 20, y, 54, 1.9, P.glazeCobalt, 'glaze');
  }
  setSafe(g, 23, 24, 54, P.glazeCobalt, 'glaze');
  setSafe(g, 23, 25, 54, P.glazeCobalt, 'glaze');
  setSafe(g, 23, 26, 54, P.glazeCobalt, 'glaze');
  setSafe(g, 22, 24, 54, P.glazeCobalt, 'glaze');
  setSafe(g, 22, 26, 54, P.glazeCobalt, 'glaze');
  // Crimson leather-bound traveler journal lying flat on front corner
  fillBox(g, 10, 23, 60, 21, 24, 65, P.crimson, 'silk');
  fillBox(g, 11, 24, 61, 20, 24, 64, P.pageCream, 'plaster');
  setSafe(g, 16, 25, 63, P.brassBright, 'brass');

  return finishTavern(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const TAVERN_SET_B_BUILDERS = Object.freeze({
  tvn_alchemy_apothecary_wall_shelf: buildAlchemyApothecaryWallShelf,
  tvn_forged_iron_candelabrum_stand: buildForgedIronCandelabrumStand,
  tvn_cozy_timber_bunk_and_chest: buildCozyTimberBunkAndChest,
});
