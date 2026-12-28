/**
 * @file src/content/packs/props_civic/ancient_graveyard_and_crypt_props/cryptB.js
 * Remaining 2 gothic cemetery & memorial hero props for
 * `pack_ancient_graveyard_and_crypt_props` (vs = 0.035m):
 *   4. cry_misted_gravekeeper_lantern_cart (~2.38 x 1.68 x 1.40m)
 *   5. cry_runic_hero_cenotaph_obelisk     (~2.24 x 3.36 x 2.24m)
 *
 * Zero Three.js imports, zero forbidden fallbacks, zero static fluids,
 * strictly 6-connected (`rawPruned === 0`) and grounded at y === 0 across LOD0 and LOD1.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBeam,
  drawClimbingIvy,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawMossCluster,
  drawOpenLantern,
  drawPolyline,
  drawRoundedSlab,
  drawThickBar,
  finishCryptProp,
  hash2,
  lerp,
  makeCryptGrid,
  makeCryptPalettes,
  setSafe,
} from './cryptA.js';

// ============================================================================
// 4. cry_misted_gravekeeper_lantern_cart (~2.38 x 1.68 x 1.40m, vs = 0.035m)
//    Weathered dark-oak caretaker 2-wheel handcart (2-vox spoked wheels!)
//    carrying an iron spade, brass-bound pickaxe, freshly chiseled granite
//    headstone slab, coiled rope & hanging pale-teal emissive_rune fog-lantern.
// ============================================================================
export function buildMistedGravekeeperLanternCart(ctx = {}) {
  const id = 'cry_misted_gravekeeper_lantern_cart';
  const vs = 0.035;
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
    'iron', 'soil', 'stone', 'thatch', 'timber',
  ];
  const g = makeCryptGrid(76, 54, 48, vs, mats);
  const P = makeCryptPalettes();
  const cx = 38; // occupied X: 4..71 = 68 vox = 2.38m (pull handles toward +X)
  const cz = 24; // occupied Z: 4..43 = 40 vox = 1.40m

  const wheelX = cx - 8; // 30
  const wheelY = 12;     // bottom rim at y = 0!
  const wheelR = 11.2;

  // --- Twin 2-Vox-Thick Spoked Wooden Wheels (left z=6..8, right z=39..41) ---
  const drawSpokedWheel = (wz) => {
    const segs = 40;
    // Outer forged-iron tire rim (2-vox thick across Z for LOD1 survival)
    for (let i = 0; i < segs; i += 1) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const x0 = wheelX + Math.cos(a0) * wheelR;
      const y0 = wheelY + Math.sin(a0) * wheelR;
      const x1 = wheelX + Math.cos(a1) * wheelR;
      const y1 = wheelY + Math.sin(a1) * wheelR;
      // Iron outer tire band
      drawBeam(g, [x0, y0, wz], [x1, y1, wz], 1.15, 1.15, P.ironDark, 'iron');
      // Inner weathered oak felloe ring
      const fx0 = wheelX + Math.cos(a0) * (wheelR - 1.7);
      const fy0 = wheelY + Math.sin(a0) * (wheelR - 1.7);
      const fx1 = wheelX + Math.cos(a1) * (wheelR - 1.7);
      const fy1 = wheelY + Math.sin(a1) * (wheelR - 1.7);
      drawBeam(g, [fx0, fy0, wz], [fx1, fy1, wz], 1.05, 1.05, P.darkOakXY, 'timber');
    }
    // 8 radial 2-vox-thick oak spokes spanning hub to inner felloe
    for (let s = 0; s < 8; s += 1) {
      const ang = (s / 8) * Math.PI * 2;
      const ex = wheelX + Math.cos(ang) * (wheelR - 1.4);
      const ey = wheelY + Math.sin(ang) * (wheelR - 1.4);
      drawThickBar(g, [wheelX, wheelY, wz], [ex, ey, wz], 0.95, P.endgrain, 'endgrain');
    }
    // Turned wooden hub boss + symmetric verdigris/brass axle hubcap (exact 39 vox = 1.365m)
    const dir = wz < cz ? -1 : 1;
    boxSafe(g, wheelX - 2, wheelY - 2, wz - 2, wheelX + 2, wheelY + 2, wz + 2, P.agedOakDark, 'timber');
    boxSafe(g, wheelX - 1, wheelY - 1, wz + dir * 2, wheelX + 1, wheelY + 1, wz + dir * 3, P.brassTrim, 'brass');
    // Subtle mire mud coating along lower wheel rim contact patch + grounded y=0 pad
    boxSafe(g, wheelX - 3, 0, wz - 1, wheelX + 3, 1, wz + 1, P.soilDark, 'soil');
    boxSafe(g, wheelX - 2, 0, wz - 1, wheelX + 2, 1, wz + 1, P.ironDark, 'iron');
  };

  drawSpokedWheel(cz - 16); // z = 8 (outer hubcap reaches z = 5)
  drawSpokedWheel(cz + 16); // z = 40 (outer hubcap reaches z = 43)

  // Heavy forged-iron axle connecting both wheel hubs (y = 11..13)
  boxSafe(g, wheelX - 1, wheelY - 1, cz - 15, wheelX + 1, wheelY + 1, cz + 15, P.iron, 'forged_metal');

  // Twin oak chassis rail bolsters + front ground-resting prop legs (y = 0..15)
  const bx0 = cx - 28; // 10
  const bx1 = cx + 14; // 52
  const bz0 = cz - 12; // 12
  const bz1 = cz + 12; // 36
  for (const lz of [bz0 + 2, bz1 - 2]) {
    // Underbed longitudinal beam running out into twin curved pull-handles (+X to 70!)
    boxSafe(g, bx0 - 2, 13, lz - 1, bx1 + 2, 15, lz + 1, P.agedOakDark, 'timber');
    drawBeam(g, [bx1 + 2, 14, lz], [cx + 32, 18, lz], 1.15, 1.05, P.darkOakXY, 'timber');
    // Brass grip ferrules at handle ends
    boxSafe(g, cx + 28, 17, lz - 1, cx + 33, 19, lz + 1, P.brassTrim, 'brass');
    // Front angled iron-shod resting kick-legs seated flush at y = 0!
    drawThickBar(g, [bx1 - 3, 13, lz], [bx1 - 1, 1, lz], 1.05, P.agedOakDark, 'timber');
    boxSafe(g, bx1 - 2, 0, lz - 1, bx1, 2, lz + 1, P.ironDark, 'iron');
  }
  // Crossbar bridging front prop legs & handle neck for extra silhouette strength
  boxSafe(g, bx1 - 2, 6, bz0 + 2, bx1 - 1, 7, bz1 - 2, P.iron, 'iron');
  boxSafe(g, bx1 + 6, 15, bz0 + 2, bx1 + 8, 16, bz1 - 2, P.agedOakDark, 'timber');
  // Crosswise bolster beams resting right on iron axle
  boxSafe(g, wheelX - 2, 13, bz0, wheelX + 2, 15, bz1, P.darkOakZY, 'timber');
  // Endgrain beam stubs along rear & front rail ends
  for (const lz of [bz0 + 2, bz1 - 2]) {
    boxSafe(g, bx0 - 3, 13, lz - 1, bx0 - 2, 15, lz + 1, P.endgrain, 'endgrain');
  }

  // --- Weathered Dark-Oak Slatted Handcart Bed (y = 16..28) ---
  // Thick plank floor deck with subtle damp mire mud patches
  boxSafe(g, bx0, 16, bz0, bx1, 17, bz1, (x, y, z) => (
    hash2(x, z, 29) > 0.84 ? P.soilDark(x, y, z) : P.darkOakXZ(x, y, z)
  ), 'timber');
  // Small dried soil scatter on deck around spade & sack
  boxSafe(g, bx0 + 4, 18, bz0 + 3, bx0 + 13, 18, bz0 + 11, P.soil, 'soil');

  // Four stout oak corner stakes strapped in forged-iron corner plates
  for (const px of [bx0 + 1, bx1 - 1]) {
    for (const pz of [bz0 + 1, bz1 - 1]) {
      boxSafe(g, px - 1, 16, pz - 1, px + 1, 29, pz + 1, P.agedOakDark, 'timber');
      boxSafe(g, px - 1, 18, pz - 1, px + 1, 19, pz + 1, P.iron, 'forged_metal');
      boxSafe(g, px - 1, 26, pz - 1, px + 1, 27, pz + 1, P.iron, 'forged_metal');
      boxSafe(g, px - 1, 29, pz - 1, px + 1, 29, pz + 1, P.endgrain, 'endgrain');
    }
  }
  // Open-slatted sideboards (front & rear walls + left & right side walls)
  for (const sy of [20, 24, 28]) {
    boxSafe(g, bx0, sy, bz0, bx1, sy + 1, bz0 + 1, P.darkOakXY, 'timber');
    boxSafe(g, bx0, sy, bz1 - 1, bx1, sy + 1, bz1, P.darkOakXY, 'timber');
    boxSafe(g, bx0, sy, bz0, bx0 + 1, sy + 1, bz1, P.darkOakZY, 'timber');
    boxSafe(g, bx1 - 1, sy, bz0, bx1, sy + 1, bz1, P.darkOakZY, 'timber');
  }

  // --- Cargo 1: Freshly Chiseled Granite Headstone Slab propped with gentle ~12 deg tilt ---
  // Smooth continuous arch profile (minimal stair-stepping from side & top views!)
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const hy = 18 + i;
    const hz = Math.round(lerp(cz - 4, cz - 8, t));
    const halfW = i <= 11 ? 7 : Math.max(2, Math.round(7 - Math.pow((i - 11) / 7, 1.55) * 5.0));
    boxSafe(g, bx0 + 11 - halfW, hy, hz - 1, bx0 + 11 + halfW, hy, hz + 2, (x, y, z) => (
      (Math.abs(x - (bx0 + 11)) === halfW || i === 18) ? P.graniteChip() : P.graniteFresh(x, y, z)
    ), 'ashlar');
    // Carved inner sunken-bell emblem indentation
    if (i >= 6 && i <= 12) {
      boxSafe(g, bx0 + 9, hy, hz + 2, bx0 + 13, hy, hz + 2, P.graniteDark, 'stone');
    }
  }
  // Wooden chock wedge bracing headstone foot squarely on deck
  boxSafe(g, bx0 + 6, 18, cz - 1, bx0 + 16, 19, cz + 1, P.endgrain, 'endgrain');

  // --- Cargo 2: Iron Gravekeeper Spade resting diagonally proud across rear rail ---
  const sp0 = [bx0 + 7, 18, cz + 6];
  const sp1 = [bx0 - 6, 36, cz + 8];
  // Long ash wooden shaft (thickened slightly for clear silhouette)
  drawBeam(g, sp0, sp1, 0.95, 0.95, P.ashWood, 'timber');
  // Prominent D-grip iron handle above rear sideboard
  boxSafe(g, sp1[0] - 1, sp1[1], sp1[2] - 2, sp1[0] + 1, sp1[1] + 3, sp1[2] + 2, P.iron, 'iron');
  // Broad forged-iron curved shovel blade resting on cart bed
  boxSafe(g, bx0 + 4, 18, cz + 3, bx0 + 12, 19, cz + 9, P.ironEdge, 'forged_metal');
  boxSafe(g, bx0 + 10, 18, cz + 4, bx0 + 13, 19, cz + 8, P.soilDark, 'soil'); // mire mud on blade tip

  // --- Cargo 3: Brass-Bound Pickaxe raised boldly over front-right sideboard ---
  const pkShaft0 = [bx1 - 15, 20, cz + 4];
  const pkShaft1 = [bx1 - 2, 36, cz + 10];
  drawBeam(g, pkShaft0, pkShaft1, 1.05, 1.05, P.ashWood, 'timber');
  // Brass binding collar at the pickaxe eye socket, raised clearly above rail & seated via shaft!
  const eyeX = bx1 - 10;
  const eyeY = 27;
  const eyeZ = cz + 7;
  boxSafe(g, eyeX - 2, eyeY - 2, eyeZ - 2, eyeX + 2, eyeY + 2, eyeZ + 2, P.brassBright, 'brass');
  // Dual curved forged-iron pick tines peeking clearly over the side rails
  drawBeam(g, [eyeX, eyeY + 1, eyeZ], [eyeX - 5, eyeY + 5, eyeZ - 5], 1.15, 0.95, P.steelBlade, 'forged_metal');
  drawBeam(g, [eyeX, eyeY + 1, eyeZ], [eyeX + 5, eyeY + 5, eyeZ + 4], 1.15, 0.95, P.steelBlade, 'forged_metal');

  // --- Cargo 4: Coiled Hemp Rope resting on rear-right deck corner (thatch) ---
  const rcX = bx1 - 10;
  const rcZ = cz - 5;
  for (let ry = 18; ry <= 22; ry += 1) {
    const r = ry === 22 ? 3.5 : 4.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 1.6 && d <= r) {
          setSafe(g, rcX + dx, ry, rcZ + dz, ry % 2 === 0 ? P.hempRope : P.hempDark, 'thatch');
        }
      }
    }
  }
  // Trailing hemp rope tail draped cleanly down over the side slat
  drawBeam(g, [rcX + 2, 22, rcZ - 3], [rcX + 3, 29, bz0 + 1], 0.85, 0.85, P.hempRope, 'thatch');
  drawBeam(g, [rcX + 3, 29, bz0 + 1], [rcX + 3, 20, bz0 - 1], 0.85, 0.75, P.hempDark, 'thatch');

  // --- Cargo 5: Tied Burlap Soil/Lime Sack tucked behind headstone ---
  drawEllipsoid(g, bx0 + 25, 22, cz + 6, 4.4, 4.0, 4.0, P.burlap, 'fabric');
  boxSafe(g, bx0 + 24, 25, cz + 5, bx0 + 26, 26, cz + 7, P.burlapBand, 'fabric');
  drawDisc(g, bx0 + 25, 27, cz + 6, 1.8, P.burlap, 'fabric');

  // --- Curved Iron Lantern Mast & Hanging Pale-Teal Fog-Lantern (`emissive_rune`) ---
  // Bolted solidly into front-right oak corner stake (bx1 - 1, bz1 - 1)
  const mastX = bx1 - 1;
  const mastZ = bz1 - 1;
  boxSafe(g, mastX - 1, 28, mastZ - 1, mastX + 1, 43, mastZ + 1, P.iron, 'forged_metal');
  // Gooseneck wrought-iron crook extending forward over the pull handles
  drawPolyline(g, [
    [mastX, 42, mastZ, 1.1],
    [mastX + 3, 46, mastZ, 1.05],
    [mastX + 8, 46, mastZ - 1, 1.0],
    [mastX + 11, 43, mastZ - 2, 0.95],
  ], P.iron, 'forged_metal');
  // Small decorative brass collar & scroll brace beneath crook
  boxSafe(g, mastX - 1, 37, mastZ - 1, mastX + 1, 38, mastZ + 1, P.verdigris, 'brass');
  drawBeam(g, [mastX + 1, 38, mastZ], [mastX + 5, 45, mastZ], 0.75, 0.75, P.verdigrisDark, 'brass');
  // Hanging open-cage pale-teal fog-lantern (2x2x3+ emissive_rune core!)
  drawOpenLantern(g, mastX + 11, 40, mastZ - 2, 7, 2.2, P.verdigris, 'brass', P.tealCore);

  return finishCryptProp(id, g, ctx, {
    archetype: 'gravekeeper_lantern_cart',
    biomeId: 'mistfen_willow_mire',
    polityId: 'kingdom_greyharbor_south',
  });
}

// ============================================================================
// 5. cry_runic_hero_cenotaph_obelisk (~2.24 x 3.36 x 2.24m, vs = 0.035m)
//    Stepped mossy granite memorial obelisk inlaid with a verdigris-bronze
//    heater shield plaque, 2-vox deep glowing pale-cyan ancient epitaph runes
//    (`emissive_rune`), stone offerings & carved laurel wreath.
// ============================================================================
export function buildRunicHeroCenotaphObelisk(ctx = {}) {
  const id = 'cry_runic_hero_cenotaph_obelisk';
  const vs = 0.035;
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'plaster', 'soil', 'stone',
  ];
  const g = makeCryptGrid(72, 102, 72, vs, mats);
  const P = makeCryptPalettes();
  const cx = 36; // occupied X: 4..67 = 64 vox = 2.24m
  const cz = 36; // occupied Z: 4..67 = 64 vox = 2.24m

  // --- Three-Tier Stepped Mossy Granite Dais (strictly grounded y = 0..11) ---
  drawRoundedSlab(g, cx - 32, cz - 32, cx + 31, cz + 31, 0, 3, 9, (x, y, z) => (
    y === 3 ? P.graniteXZ(x, y, z) : P.graniteDark(x, y, z)
  ), 'stone');
  drawRoundedSlab(g, cx - 24, cz - 24, cx + 23, cz + 23, 4, 7, 7, (x, y, z) => (
    y === 7 ? P.graniteXZ(x, y, z) : (Math.abs(x - cx) > 21 ? P.graniteZY(x, y, z) : P.graniteXY(x, y, z))
  ), 'ashlar');
  drawRoundedSlab(g, cx - 18, cz - 18, cx + 17, cz + 17, 8, 11, 5, (x, y, z) => (
    y === 11 ? P.graniteLight(x, y, z) : P.graniteDark(x, y, z)
  ), 'stone');

  // Four low carved granite corner bollards capping the outer dais corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * 25;
      const bz = cz + sz * 25;
      boxSafe(g, bx - 3, 4, bz - 3, bx + 3, 12, bz + 3, P.graniteXY, 'stone');
      boxSafe(g, bx - 2, 13, bz - 2, bx + 2, 14, bz + 2, P.graniteLight, 'ashlar');
      boxSafe(g, bx - 1, 15, bz - 1, bx + 1, 16, bz + 1, P.verdigris, 'brass');
    }
  }

  // Meadow soil, moss cushions & wildflower tufts tucked around dais steps
  for (const [mx, mz, mr, sd] of [
    [cx - 21, cz + 27, 3.0, 11],
    [cx + 20, cz + 27, 3.2, 23],
    [cx - 27, cz - 18, 3.1, 31],
    [cx + 27, cz - 20, 2.9, 43],
    [cx - 12, cz + 29, 2.2, 53],
    [cx + 15, cz - 28, 2.4, 61],
  ]) {
    drawMossCluster(g, mx, 0, mz, mr, P, sd, true);
  }
  // Wildflower meadow dots on moss tufts (buttercup gold & bluebell sky)
  for (const [fx, fy, fz, col] of [
    [cx - 22, 2, cz + 27, P.flowerGold],
    [cx - 20, 2, cz + 28, P.flowerIvory],
    [cx + 21, 2, cz + 27, P.flowerBlue],
    [cx + 19, 2, cz + 28, P.flowerGold],
    [cx - 27, 2, cz - 19, P.flowerBlue],
    [cx + 27, 2, cz - 19, P.flowerIvory],
  ]) {
    setSafe(g, fx, fy, fz, col, 'foliage');
  }

  // --- Molded Monument Pedestal Plinth (y = 12..33) ---
  boxSafe(g, cx - 15, 12, cz - 15, cx + 15, 14, cz + 15, P.graniteDark, 'stone');
  boxSafe(g, cx - 13, 15, cz - 13, cx + 13, 29, cz + 13, (x, y, z) => (
    Math.abs(x - cx) > 11 ? P.graniteZY(x, y, z) : P.graniteXY(x, y, z)
  ), 'ashlar');
  // Recessed carved inscription border panels on all 4 pedestal faces
  for (const f of [-1, 1]) {
    clearBoxSafe(g, cx - 9, 17, cz + f * 13, cx + 9, 27, cz + f * 13);
    clearBoxSafe(g, cx + f * 13, 17, cz - 9, cx + f * 13, 27, cz + 9);
    // Bold wrought-iron corner anchor straps bracing side panels (survives LOD1!)
    for (const ry of [17, 26]) {
      boxSafe(g, cx + f * 12, ry, cz - 11, cx + f * 13, ry + 1, cz - 10, P.iron, 'iron');
      boxSafe(g, cx + f * 12, ry, cz + 10, cx + f * 13, ry + 1, cz + 11, P.iron, 'iron');
    }
  }
  // Projecting overhanging cornice cap (y = 30..33)
  boxSafe(g, cx - 15, 30, cz - 15, cx + 15, 31, cz + 15, P.graniteDark, 'stone');
  boxSafe(g, cx - 16, 32, cz - 16, cx + 16, 33, cz + 16, P.graniteLight, 'ashlar');
  boxSafe(g, cx - 13, 34, cz - 13, cx + 13, 35, cz + 13, P.graniteXZ, 'stone');

  // --- Verdigris-Bronze Heater Shield Plaque & Carved Laurel Wreath (Front +Z & Rear -Z) ---
  // Front hero heater shield mounted prominently at cz + 13..15
  for (let dy = 0; dy <= 12; dy += 1) {
    const sy = 16 + dy;
    const hw = dy < 6 ? Math.max(1, Math.round((dy / 6) * 6)) : 6;
    boxSafe(g, cx - hw, sy, cz + 13, cx + hw, sy, cz + 14, P.verdigris, 'brass');
    // Polished bronze raised border & Morningstar cross emblem relief
    if (dy === 12 || dy === 11) {
      boxSafe(g, cx - hw, sy, cz + 15, cx + hw, sy, cz + 15, P.bronze, 'brass');
    }
    setSafe(g, cx - hw, sy, cz + 15, P.verdigrisLight, 'brass');
    setSafe(g, cx + hw, sy, cz + 15, P.verdigrisLight, 'brass');
  }
  // Bright antique bronze Morningstar cross relief (2 vox thick in Z so LOD1 keeps golden cross crisp!)
  boxSafe(g, cx - 1, 18, cz + 14, cx + 1, 26, cz + 16, P.brassBright, 'brass');
  boxSafe(g, cx - 4, 22, cz + 14, cx + 4, 23, cz + 16, P.brassBright, 'brass');
  // Forged iron mounting brackets securing shield corners to granite
  for (const bx of [cx - 7, cx + 7]) {
    boxSafe(g, bx, 25, cz + 13, bx, 27, cz + 14, P.iron, 'forged_metal');
  }

  // Rear heraldic verdigris medallion + bronze rim so Back 3/4 view shines
  drawEllipsoid(g, cx, 22, cz - 13.5, 4.5, 5.2, 1.5, P.verdigris, 'brass');
  boxSafe(g, cx - 1, 19, cz - 15, cx + 1, 25, cz - 15, P.brassTrim, 'brass');
  boxSafe(g, cx - 3, 21, cz - 15, cx + 3, 23, cz - 15, P.brassTrim, 'brass');

  // Sculpted laurel wreath encircling lower front heater shield (foliage + gilded tie!)
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const ang = lerp(-Math.PI * 0.92, -Math.PI * 0.08, t);
    const lx = cx + Math.cos(ang) * 8.2;
    const ly = 21.5 + Math.sin(ang) * 6.5;
    drawEllipsoid(g, lx, ly, cz + 14.5, 1.5, 1.3, 1.2, P.laurelLeaf, 'foliage');
    if (i % 4 === 0) {
      setSafe(g, lx, ly, cz + 15.5, P.flowerGold, 'foliage');
    }
  }
  boxSafe(g, cx - 1, 14, cz + 15, cx + 1, 16, cz + 16, P.brassTrim, 'brass'); // gilded bow tie

  // Carved stone memorial tribute wreath laid resting on middle front dais step!
  for (let i = 0; i < 20; i += 1) {
    const ang = (i / 20) * Math.PI * 2;
    const wx = cx - 9 + Math.cos(ang) * 3.8;
    const wz = cz + 20 + Math.sin(ang) * 3.4;
    drawEllipsoid(g, wx, 8.8, wz, 1.3, 1.1, 1.3, i % 3 === 0 ? P.mossMid : P.laurelLeaf, 'foliage');
    if (i % 5 === 0) setSafe(g, wx, 10, wz, P.flowerBlue, 'foliage');
  }

  // --- Stone Offerings & Remembrance Candles on Dais Steps (strictly DRY!) ---
  // 1) Dry carved limestone offering bowl on front-right middle step
  drawCylinder(g, cx + 11, 8, 9, cz + 20, 2.2, 3.0, P.graniteLight, 'stone');
  drawCylinder(g, cx + 11, 10, 11, cz + 20, 3.2, 3.5, P.graniteXY, 'ashlar');
  clearBoxSafe(g, cx + 9, 10, cz + 18, cx + 13, 11, cz + 22);
  // Small bronze token & ivory petal offerings inside dry bowl
  boxSafe(g, cx + 10, 9, cz + 19, cx + 11, 10, cz + 20, P.brassBright, 'brass');
  setSafe(g, cx + 12, 9, cz + 21, P.flowerIvory, 'foliage');

  // 2) Stacked remembrance pebble cairn on rear-left step
  drawEllipsoid(g, cx - 18, 5, cz - 14, 3.0, 1.5, 2.6, P.graniteLight, 'stone');
  drawEllipsoid(g, cx - 18, 7.2, cz - 14, 2.1, 1.2, 1.9, P.graniteXY, 'stone');
  drawEllipsoid(g, cx - 18, 8.9, cz - 14, 1.3, 0.9, 1.2, P.graniteChip(), 'ashlar');

  // 3) Pair of thick memorial beeswax candles seated cleanly on front dais corners
  for (const side of [-1, 1]) {
    const kX = cx + side * 15;
    const kZ = cz + 18;
    drawDisc(g, kX, 8, kZ, 1.9, P.verdigris, 'brass');
    boxSafe(g, kX - 1, 9, kZ - 1, kX + 1, 13, kZ + 1, P.beeswax, 'plaster');
    // Pale-cyan emissive vigil flame (2x2x2 core for LOD1)
    boxSafe(g, kX, 14, kZ, kX + 1, 15, kZ + 1, P.cyanCore, 'emissive_rune');
  }

  // --- Tapered Monolithic Granite Memorial Obelisk Shaft (y = 36..82) ---
  for (let y = 36; y <= 82; y += 1) {
    const t = (y - 36) / 46;
    const hw = Math.round(lerp(10, 6, t));
    boxSafe(g, cx - hw, y, cz - hw, cx + hw, y, cz + hw, (x, yy, z) => (
      (Math.abs(x - cx) === hw || Math.abs(z - cz) === hw)
        ? (Math.abs(x - cx) > Math.abs(z - cz) ? P.graniteZY(x, yy, z) : P.graniteXY(x, yy, z))
        : P.graniteDark(x, yy, z)
    ), 'ashlar');
    // Molded bronze binding bands near base & shoulder
    if (y === 40 || y === 41 || y === 79 || y === 80) {
      boxSafe(g, cx - hw - 1, y, cz - hw - 1, cx + hw + 1, y, cz + hw + 1, P.verdigris, 'brass');
    }
  }

  // --- 2-Vox-Deep Glowing Pale-Cyan Ancient Epitaph Runes on ALL 4 Faces ---
  // Four distinct geometric glyphs (diamond, chevron, forked chalice, star-cross),
  // aligned cleanly on even 2-vox boundaries so LOD1 preserves every rune crisply!
  const halfAtY = (y) => Math.round(lerp(10, 6, (y - 36) / 46));
  const stampRuneSeg = (u0, y0, u1, y1, colFn) => {
    for (let y = y0; y <= y1; y += 1) {
      const hw = halfAtY(y);
      const col = colFn ? colFn(y) : (y % 2 === 0 ? P.cyanCore : P.cyanRune);
      // Front (+Z) & Back (-Z) — 2 vox deep into granite face!
      boxSafe(g, cx + u0, y, cz + hw - 1, cx + u1, y, cz + hw, col, 'emissive_rune');
      boxSafe(g, cx + u0, y, cz - hw, cx + u1, y, cz - hw + 1, col, 'emissive_rune');
      // Left (-X) & Right (+X) — 2 vox deep into granite face!
      boxSafe(g, cx + hw - 1, y, cz + u0, cx + hw, y, cz + u1, col, 'emissive_rune');
      boxSafe(g, cx - hw, y, cz + u0, cx - hw + 1, y, cz + u1, col, 'emissive_rune');
    }
  };

  // Glyph 1 (bottom, y=44..50): Hollow lozenge / diamond seal rune
  stampRuneSeg(-2, 44, 1, 45);
  stampRuneSeg(-4, 46, -2, 48);
  stampRuneSeg(1, 46, 3, 48);
  stampRuneSeg(-2, 49, 1, 50);

  // Glyph 2 (lower-mid, y=54..59): Twin chevron rising spear rune
  stampRuneSeg(-1, 54, 0, 59, () => P.cyanCore);
  stampRuneSeg(-4, 55, -2, 56, () => P.cyanRune);
  stampRuneSeg(1, 55, 3, 56, () => P.cyanRune);
  stampRuneSeg(-3, 57, -1, 58, () => P.cyanRune);
  stampRuneSeg(0, 57, 2, 58, () => P.cyanRune);

  // Glyph 3 (upper-mid, y=63..68): Sunken-bell forked chalice rune
  stampRuneSeg(-3, 63, 2, 64, () => P.cyanRune);
  stampRuneSeg(-1, 64, 0, 66, () => P.cyanCore);
  stampRuneSeg(-3, 66, -1, 68, () => P.cyanRune);
  stampRuneSeg(0, 66, 2, 68, () => P.cyanRune);

  // Glyph 4 (top, y=72..76): Horizontal crown bar + dot star sigil
  stampRuneSeg(-3, 72, 2, 73, () => P.cyanCore);
  stampRuneSeg(-1, 74, 0, 76, () => P.cyanRune);

  // --- Stepped Pyramidion Cap (y = 83..95 = 3.36m!) ---
  for (let i = 0; i <= 11; i += 1) {
    const y = 83 + i;
    const hw = Math.max(1, Math.round(lerp(6, 1, i / 11)));
    const capMat = i >= 8 ? 'brass' : (i % 2 === 0 ? 'stone' : 'ashlar');
    const capCol = i >= 8 ? P.bronzePatina : P.graniteLight;
    boxSafe(g, cx - hw, y, cz - hw, cx + hw, y, cz + hw, capCol, capMat);
  }
  boxSafe(g, cx - 1, 94, cz - 1, cx + 1, 95, cz + 1, P.brassBright, 'brass');
  setSafe(g, cx, 95, cz, P.brassBright, 'brass');

  // Subtle trailing climbing ivy creeping from dais up pedestal side
  drawClimbingIvy(g, cx - 13, cz + 13, 0.5, 0.5, 12, 26, P, 91, 0.8);
  // Subtle lichen moss on rear obelisk base shoulder
  drawMossCluster(g, cx + 7, 34, cz - 8, 2.2, P, 79, false);

  return finishCryptProp(id, g, ctx, {
    archetype: 'hero_cenotaph_obelisk',
    biomeId: 'wildflower_meadow',
    polityId: 'kingdom_morningstar',
  });
}

export const CRYPT_B_BUILDERS = Object.freeze({
  cry_misted_gravekeeper_lantern_cart: buildMistedGravekeeperLanternCart,
  cry_runic_hero_cenotaph_obelisk: buildRunicHeroCenotaphObelisk,
});
