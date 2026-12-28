/**
 * @file src/content/packs/culinary_tableware/culinary_feasts_and_elixirs/feastsB.js
 * Hero Props 4-6 of `pack_culinary_feasts_and_elixirs` (0.01m hero tabletop scale,
 * zero Three.js imports):
 *   4. cul_mistfen_mushroom_hotpot_cauldron (~0.80m x 0.42m x 0.78m)
 *   5. cul_grand_alchemist_elixir_flight (~0.96m x 0.46m x 0.54m)
 *   6. cul_dawncrest_harvest_pie_and_cider_set (~0.98m x 0.36m x 0.72m)
 *
 * Strictly canonical semantic materials (zero matte_voxel, zero static fluids),
 * drawCalls <= 12, 6-connected and grounded at y === 0 (rawPruned === 0) at LOD0 & LOD1.
 */

import {
  VOXEL_SIZE,
  makeCulinaryGrid,
  makeCulinaryPalettes,
  setSafe,
  fillBox,
  clearSafeBox,
  drawCap,
  drawRing,
  drawEllipsoid,
  drawBeam,
  drawHerbSprig,
  finishCulinary,
  hash2,
  mixHex,
} from './feastsA.js';

/**
 * 4. `cul_mistfen_mushroom_hotpot_cauldron` (~0.80m x 0.42m x 0.78m)
 * Tabletop dark-iron charcoal brazier cradling a cast-iron hotpot filled with glazed
 * savory herb stew (`glaze` + `emissive_rune` under-coals, zero static water!),
 * golden chanterelle caps, scored shiitake, lotus root slices, tofu, egg & oak ladles.
 */
export function buildMistfenMushroomHotpotCauldron(ctx = {}) {
  const id = 'cul_mistfen_mushroom_hotpot_cauldron';
  const g = makeCulinaryGrid(88, 46, 84, [
    'iron', 'forged_metal', 'brass', 'emissive_rune', 'stone',
    'glaze', 'plaster', 'foliage', 'timber', 'endgrain',
  ]);
  const P = makeCulinaryPalettes();

  const cx = 44;
  const cz = 41;

  // 1. Thick carved slate trivet mat protecting the table surface (grounded at y=0..2, ~0.77m diameter)
  drawCap(g, cx, 0, cz, 37.5, P.stoneDark, 'stone');
  drawCap(g, cx, 1, cz, 38.0, P.slateXZ, 'stone');
  drawRing(g, cx, 2, cz, 37.8, 34.8, P.stoneDark, 'stone');
  // Subtle brass corner rivet studs around trivet border
  for (let a = 0; a < 8; a += 1) {
    const th = (a / 8) * Math.PI * 2;
    drawEllipsoid(g, cx + Math.cos(th) * 36.3, 2.4, cz + Math.sin(th) * 36.3, 1.2, 0.8, 1.2, P.brass, 'brass');
  }

  // 2. Three stout forged-iron brazier feet & ventilated dark-iron charcoal bowl
  for (let a = 0; a < 3; a += 1) {
    const th = (a / 3) * Math.PI * 2 + Math.PI * 0.5;
    const fx = cx + Math.cos(th) * 20.5;
    const fz = cz + Math.sin(th) * 20.5;
    drawBeam(g, [fx, 2, fz], [cx + Math.cos(th) * 18, 8, cz + Math.sin(th) * 18], 3.1, 2.6, P.iron, 'iron');
    drawCap(g, fx, 2, fz, 3.8, P.ironRim, 'iron');
  }
  // Brazier ash pan floor (y = 5..7)
  drawCap(g, cx, 5, cz, 19.5, P.iron, 'iron');
  drawCap(g, cx, 6, cz, 21.0, P.iron, 'iron');
  // Glowing charcoal bed inside brazier (emissive_rune under-coals!)
  for (let z = cz - 19; z <= cz + 19; z += 1) {
    for (let x = cx - 19; x <= cx + 19; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > 18.5) continue;
      const h = d < 12 ? 11 : (d < 15.5 ? 10 : 9);
      for (let y = 7; y <= h; y += 1) {
        const col = d < 12 ? P.coalCore : (hash2(x, z, 37) > 0.35 ? P.coalHot : P.coalDeep);
        setSafe(g, x, y, z, col, 'emissive_rune');
      }
    }
  }
  // Ventilated iron brazier wall with 6 taller glowing open air-slots showing embers inside!
  for (let y = 7; y <= 14; y += 1) {
    const r = 21.0 + (y - 7) * 0.42;
    for (let a = 0; a < 140; a += 1) {
      const th = (a / 140) * Math.PI * 2;
      const slot = Math.abs(Math.sin(th * 3)) < 0.42;
      if (slot && y >= 8 && y <= 13) continue;
      const vx = cx + Math.cos(th) * r;
      const vz = cz + Math.sin(th) * r;
      drawEllipsoid(g, vx, y, vz, 1.4, 0.8, 1.4, y === 14 ? P.ironRim : P.iron, 'iron');
    }
  }
  // Brass trim collar around brazier mid-belly & 3 cast-iron cauldron support lugs
  for (let a = 0; a < 3; a += 1) {
    const th = (a / 3) * Math.PI * 2 + 0.52;
    const lx = cx + Math.cos(th) * 23.0;
    const lz = cz + Math.sin(th) * 23.0;
    drawBeam(g, [lx, 13, lz], [cx + Math.cos(th) * 18.5, 16, cz + Math.sin(th) * 18.5], 2.2, 2.0, P.ironRim, 'forged_metal');
    drawEllipsoid(g, cx + Math.cos(th) * 24.5, 14.2, cz + Math.sin(th) * 24.5, 2.0, 1.5, 2.0, P.brass, 'brass');
  }

  // 3. Heavy cast-iron hotpot cauldron cradled above the glowing coals (y = 12..25)
  for (let y = 12; y <= 24; y += 1) {
    const t = (y - 12) / 12;
    const bell = Math.sin(t * Math.PI * 0.88) * 3.8;
    const r = 18.5 + bell + t * 2.2;
    if (y <= 15) {
      drawCap(g, cx, y, cz, r, P.iron, 'iron');
    } else {
      drawRing(g, cx, y, cz, r + 0.6, r - 2.3, y >= 23 ? P.ironRim : P.iron, 'iron');
    }
  }
  // Rolled rim lip with subtle warm brass rivets & twin forged bail-ear handles
  drawRing(g, cx, 25, cz, 24.2, 20.6, P.ironRim, 'forged_metal');
  for (const s of [-1, 1]) {
    const X = (dx) => cx + s * dx;
    drawBeam(g, [X(23), 21, cz - 7], [X(30), 25, cz - 5], 1.7, 1.5, P.ironRim, 'forged_metal');
    drawBeam(g, [X(30), 25, cz - 5], [X(30), 25, cz + 5], 1.8, 1.8, P.oakBoardDark, 'timber');
    drawBeam(g, [X(30), 25, cz + 5], [X(23), 21, cz + 7], 1.5, 1.7, P.ironRim, 'forged_metal');
    drawEllipsoid(g, X(29.8), 25, cz - 5, 1.6, 1.4, 1.6, P.brassBright, 'brass');
    drawEllipsoid(g, X(29.8), 25, cz + 5, 1.6, 1.4, 1.6, P.brassBright, 'brass');
  }

  // 4. Rich glazed savory herb stew surface (GLAZE ONLY - zero static water!)
  for (let z = cz - 21; z <= cz + 21; z += 1) {
    for (let x = cx - 21; x <= cx + 21; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > 21.0) continue;
      const isOilSwirl = Math.sin((x - cx) * 0.45 + (z - cz) * 0.35) > 0.78 && d < 18.5;
      for (let y = 16; y <= 23; y += 1) {
        setSafe(g, x, y, z, y === 23 && isOilSwirl ? P.stewOil : P.stewBroth, 'glaze');
      }
    }
  }

  // 5. Sumptuous Mistfen forest toppings heaped above the simmering glaze!
  // Golden chanterelle mushroom caps (bright amber-gold focal cluster!)
  const chanterelles = [
    [cx - 8, cz - 5, 4.6],
    [cx - 2, cz - 10, 4.1],
    [cx - 12, cz + 4, 3.8],
    [cx + 6, cz + 9, 4.3],
  ];
  for (const [mx, mz, mr] of chanterelles) {
    drawEllipsoid(g, mx, 25.0, mz, mr, 2.0, mr, P.chanterelle, 'glaze');
    drawCap(g, mx, 23.5, mz, mr * 0.55, P.chanterelleGill, 'endgrain');
    // Subtle ruffled funnel dimple in cap top
    drawCap(g, mx, 26.8, mz, mr * 0.45, P.stewOil, 'glaze');
  }
  // Plump dark brown shiitake caps with classic ivory star-cut cross scoring
  const shiitakes = [
    [cx + 8, cz - 6, 4.8],
    [cx + 12, cz + 3, 4.2],
  ];
  for (const [sx, sz, sr] of shiitakes) {
    drawEllipsoid(g, sx, 25.2, sz, sr, 2.4, sr, P.shiitakeCap, 'endgrain');
    fillBox(g, sx - 2, 27, sz, sx + 2, 27, sz, P.lotusCream, 'plaster');
    fillBox(g, sx, 27, sz - 2, sx, 27, sz + 2, P.lotusCream, 'plaster');
  }
  // Perforated ivory lotus root slices floating proudly on top
  const lotuses = [
    [cx - 4, cz + 8],
    [cx + 2, cz + 1],
  ];
  for (const [lx, lz] of lotuses) {
    drawCap(g, lx, 24, lz, 4.1, P.lotusCream, 'plaster');
    drawCap(g, lx, 25, lz, 4.1, P.lotusCream, 'plaster');
    // Crisp dark cutout holes inside lotus slice
    for (let a = 0; a < 5; a += 1) {
      const th = (a / 5) * Math.PI * 2;
      setSafe(g, lx + Math.cos(th) * 2.1, 25, lz + Math.sin(th) * 2.1, P.stewBroth, 'glaze');
    }
    setSafe(g, lx, 25, lz, P.stewBroth, 'glaze');
  }
  // Silky diced tofu cubes
  fillBox(g, cx - 10, 23, cz + 10, cx - 6, 26, cz + 14, P.tofuCream, 'plaster');
  fillBox(g, cx + 1, 23, cz - 14, cx + 5, 26, cz - 10, P.tofuCream, 'plaster');
  // Soft-boiled halved egg with vivid golden-orange yolk
  drawEllipsoid(g, cx + 10, 24.4, cz - 1, 3.3, 1.8, 4.2, P.boneIvory, 'plaster');
  drawEllipsoid(g, cx + 10, 25.6, cz - 1, 2.0, 1.2, 2.0, P.eggYolk, 'glaze');
  // Fresh green bok choy leaves & scallion rings
  drawHerbSprig(g, cx - 5, 24.5, cz - 2, 1, 1, P, 6);
  drawHerbSprig(g, cx + 4, 24.5, cz + 5, -1, 1, P, 5);
  for (const [gx, gz] of [[cx - 1, cz + 3], [cx + 5, cz - 2], [cx - 7, cz - 11], [cx + 1, cz + 12]]) {
    drawRing(g, gx, 24.5, gz, 1.6, 0.7, P.herbBright, 'foliage');
  }

  // 6. Long carved oak soup ladle dipping cleanly into the stew & rising over rim!
  drawBeam(g, [cx - 1, 23, cz + 13], [cx + 2, 36, cz + 29], 1.2, 1.1, P.oakBoardXZ, 'timber');
  drawEllipsoid(g, cx + 2.5, 37.5, cz + 30.5, 2.0, 1.6, 1.8, P.oakBoardDark, 'timber');
  drawCap(g, cx - 2, 23.2, cz + 11, 3.4, P.endgrainOak, 'endgrain');
  // Hooked ladle brace resting securely on the iron rim edge for zero floating
  drawBeam(g, [cx + 0.5, 25, cz + 20], [cx + 1.5, 29, cz + 23], 1.1, 1.1, P.oakBoardDark, 'timber');

  // 7. Twin tiny ceramic Mistfen tasting bowls & resting oak skimmer on the stone trivet!
  function drawSmallBowl(bx, bz) {
    drawCap(g, bx, 2, bz, 4.6, P.stoneDark, 'glaze');
    for (let dy = 0; dy <= 5; dy += 1) {
      const r = 4.6 + dy * 0.5;
      drawRing(g, bx, 3 + dy, bz, r, r - 1.2, dy === 5 ? P.brass : P.stoneDark, dy === 5 ? 'brass' : 'glaze');
    }
    drawCap(g, bx, 6, bz, 4.8, P.stewBroth, 'glaze');
    drawCap(g, bx, 7, bz, 4.8, P.stewBroth, 'glaze');
    setSafe(g, bx, 7, bz, P.herbBright, 'foliage');
  }
  drawSmallBowl(19, 63);
  drawSmallBowl(69, 63);
  // Secondary resting ladle on front trivet rim
  drawBeam(g, [34, 3, 70], [54, 3, 70], 1.0, 0.9, P.endgrainOak, 'endgrain');
  drawEllipsoid(g, 33, 3.4, 70, 3.0, 1.4, 2.8, P.oakBoardXZ, 'timber');

  return finishCulinary(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 5. `cul_grand_alchemist_elixir_flight` (~0.96m x 0.46m x 0.54m)
 * Tiered dark-walnut guild apothecary tasting rack carrying 6 distinct luminous
 * faceted potion bottles: ruby health, sapphire mana, emerald stamina, amber fire-ward,
 * frost-cyan cryo & violet void! Translucent crystal `glass` shells surround vivid
 * `emissive_rune` inner cores so every elixir gleams unmistakably at LOD0 & LOD1.
 */
export function buildGrandAlchemistElixirFlight(ctx = {}) {
  const id = 'cul_grand_alchemist_elixir_flight';
  const g = makeCulinaryGrid(104, 52, 62, [
    'timber', 'endgrain', 'brass', 'iron', 'glass',
    'emissive_rune', 'ice', 'glaze', 'silk', 'plaster',
  ]);
  const P = makeCulinaryPalettes();

  // 1. Tiered dark-walnut guild apothecary tasting rack (x = 4..99, z = 6..55, height to y = 45)
  // Grounded scrolled walnut feet & base apron (y = 0..2)
  fillBox(g, 6, 0, 10, 17, 1, 52, P.walnutXZ, 'timber');
  fillBox(g, 86, 0, 10, 97, 1, 52, P.walnutXZ, 'timber');
  fillBox(g, 18, 0, 12, 85, 1, 20, P.walnutXY, 'timber');
  fillBox(g, 18, 0, 42, 85, 1, 50, P.walnutXY, 'timber');
  // Brass foot corner caps
  for (const [fx, fz] of [[6, 51], [97, 51], [6, 11], [97, 11]]) {
    fillBox(g, fx - 1, 0, fz - 1, fx + 1, 2, fz + 1, P.brassDark, 'brass');
  }
  // Stepped lower deck (y = 2..5, z = 10..52)
  fillBox(g, 5, 2, 10, 98, 5, 52, P.walnutXZ, 'timber');
  fillBox(g, 5, 5, 50, 98, 6, 52, P.walnutLight, 'timber'); // Raised front lip
  fillBox(g, 6, 3, 52, 97, 4, 52, P.brass, 'brass'); // Brass front inlay strip

  // Upper rear tier platform (y = 6..13, z = 10..30)
  fillBox(g, 8, 6, 10, 95, 13, 30, P.walnutXY, 'timber');
  fillBox(g, 7, 13, 9, 96, 14, 31, P.walnutXZ, 'timber');
  fillBox(g, 8, 12, 30, 95, 13, 31, P.brassBright, 'brass');

  // Turned dark-walnut & brass side uprights + ornate arched guild backboard (y = 14..45)
  for (const sx of [9, 94]) {
    fillBox(g, sx - 2, 6, 10, sx + 2, 39, 16, P.walnutXY, 'timber');
    fillBox(g, sx - 3, 38, 9, sx + 3, 40, 17, P.brass, 'brass');
    drawEllipsoid(g, sx, 42, 13, 2.3, 2.5, 2.3, P.brassBright, 'brass');
    // Curved side bracing strut tying upright to lower front tier
    drawBeam(g, [sx, 31, 15], [sx, 6, 46], 1.5, 1.5, P.walnutLight, 'timber');
    drawEllipsoid(g, sx, 6, 46, 2.0, 1.5, 2.0, P.brass, 'brass');
  }
  // Arched rear guild crest frame behind upper tier
  fillBox(g, 11, 14, 10, 92, 33, 12, P.walnutXY, 'timber');
  // Recessed decorative arched panel cutouts (dark velvet silk backing!)
  for (const panelX of [24, 52, 79]) {
    for (let y = 16; y <= 31; y += 1) {
      for (let x = panelX - 9; x <= panelX + 9; x += 1) {
        const dx = (x - panelX) / 9.0;
        const archY = 25 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 6.5;
        if (y <= archY) {
          setSafe(g, x, y, 12, P.plumSilk, 'silk');
        }
      }
    }
    // Thin brass arch molding frame
    for (let a = 0; a <= 24; a += 1) {
      const th = (a / 24) * Math.PI;
      setSafe(g, panelX + Math.cos(th) * 9.3, 25 + Math.sin(th) * 6.6, 13, P.brass, 'brass');
    }
  }
  // Central arched crown crest rising to y = 45 (~0.45m) with guild sun medallion!
  for (let x = 14; x <= 89; x += 1) {
    const nx = (x - 51.5) / 38.0;
    const crownTop = Math.round(33 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 10.5);
    fillBox(g, x, 33, 10, x, crownTop, 13, x % 12 === 0 ? P.walnutLight : P.walnutXY, 'timber');
    setSafe(g, x, crownTop, 13, P.brassBright, 'brass');
  }
  drawCap(g, 52, 39, 14, 3.6, P.brassBright, 'brass');
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx, dy) <= 3.3) setSafe(g, 52 + dx, 39 + dy, 14, Math.hypot(dx, dy) < 1.8 ? P.elixirAmber : P.brassBright, Math.hypot(dx, dy) < 1.8 ? 'emissive_rune' : 'brass');
    }
  }
  // Small dark-iron strap brackets across outer rack shoulders
  for (const sx of [6, 97]) {
    fillBox(g, sx - 1, 13, 12, sx + 1, 16, 29, P.iron, 'iron');
  }
  // Rear guild wainscoting pilasters & brass horizontal strap relief (360-degree craft!)
  for (const px of [24, 52, 79]) {
    fillBox(g, px - 2, 14, 9, px + 2, 34, 9, P.walnutLight, 'timber');
    setSafe(g, px, 24, 9, P.brassBright, 'brass');
  }
  fillBox(g, 11, 20, 9, 92, 21, 9, P.brassDark, 'brass');
  fillBox(g, 48, 18, 9, 56, 23, 9, P.brass, 'brass');
  fillBox(g, 50, 19, 9, 54, 22, 9, P.elixirAmber, 'emissive_rune');

  // Helper to stamp each distinct faceted luminous apothecary elixir bottle!
  function drawElixirBottle(bx, yBase, bz, shape, liquidFn, waxFn, opts = {}) {
    // Brass recessed socket ring & front brass nameplate plaque
    drawRing(g, bx, yBase, bz, 8.2, 6.2, P.brassDark, 'brass');
    drawCap(g, bx, yBase, bz, 6.4, P.brass, 'brass');
    fillBox(g, bx - 5, yBase - 3, bz + 9, bx + 5, yBase - 1, bz + 10, P.brassBright, 'brass');
    fillBox(g, bx - 3, yBase - 2, bz + 10, bx + 3, yBase - 2, bz + 10, waxFn, 'glaze');

    const bodyH = opts.bodyH ?? 14;
    const maxR = opts.maxR ?? 7.2;
    const glassFn = opts.isFrost ? P.glassFrost : P.glassClear;
    const glassMat = 'glass';

    const radiusAt = (dy) => {
      const t = dy / bodyH;
      if (shape === 'heart_orb') return 4.2 + Math.sin(t * Math.PI) * 3.8;
      if (shape === 'diamond_tear') return t < 0.4 ? 3.5 + (t / 0.4) * 4.0 : 7.5 - ((t - 0.4) / 0.6) * 4.8;
      if (shape === 'square_jug') return 6.2;
      if (shape === 'flame_retort') return 5.0 + Math.sin(Math.pow(t, 0.72) * Math.PI) * 3.2;
      if (shape === 'cryo_prism') return t < 0.75 ? 5.9 : 5.9 - ((t - 0.75) / 0.25) * 3.6;
      if (shape === 'mystic_waist') return 5.4 + Math.cos(t * Math.PI * 2.0) * 1.6;
      return maxR;
    };

    for (let dy = 1; dy <= bodyH; dy += 1) {
      const t = dy / bodyH;
      const r = radiusAt(dy);

      const isLiquid = t <= 0.79;
      const ir = Math.ceil(r + 0.5);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          let dNorm;
          if (shape === 'square_jug') {
            dNorm = Math.max(Math.abs(dx), Math.abs(dz)) / r;
          } else if (shape === 'cryo_prism') {
            // Sharp hexagonal icicle prism!
            dNorm = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.866) / r;
          } else {
            dNorm = Math.hypot(dx, dz) / r;
          }
          if (dNorm > 1.02) continue;
          const isShell = dNorm > 0.78 || !isLiquid;
          if (isShell) {
            setSafe(g, bx + dx, yBase + dy, bz + dz, glassFn, glassMat);
          } else {
            setSafe(g, bx + dx, yBase + dy, bz + dz, liquidFn, 'emissive_rune');
          }
        }
      }
    }

    // Faceted brass filigree collar & vertical neck (survives LOD1!)
    const neckY = yBase + bodyH;
    drawRing(g, bx, neckY, bz, 3.8, 2.2, P.brassBright, 'brass');
    for (let dy = 1; dy <= 5; dy += 1) {
      drawCap(g, bx, neckY + dy, bz, dy === 5 ? 3.5 : 2.6, dy === 5 ? P.brassBright : glassFn, dy === 5 ? 'brass' : glassMat);
      if (dy <= 3) setSafe(g, bx, neckY + dy, bz, liquidFn, 'emissive_rune');
    }
    // Turned cork stopper & dipped colored wax seal draping over bottle lip
    drawCap(g, bx, neckY + 6, bz, 2.2, P.cork, 'endgrain');
    drawCap(g, bx, neckY + 7, bz, 2.0, waxFn, 'glaze');
    drawCap(g, bx, neckY + 8, bz, 1.4, waxFn, 'glaze');
    // Wax drip beads hugging neck rim
    setSafe(g, bx - 1, neckY + 5, bz + 2, waxFn, 'glaze');
    setSafe(g, bx + 1, neckY + 4, bz + 2, waxFn, 'glaze');

    // Crisp parchment belly label tag curved flush onto the actual bottle front wall!
    for (let dy = 4; dy <= 8; dy += 1) {
      const rRow = radiusAt(dy);
      for (let lx = -3; lx <= 3; lx += 1) {
        const zWall = bz + Math.floor(Math.sqrt(Math.max(1, rRow * rRow - lx * lx)));
        const isSeal = Math.abs(lx) <= 1 && dy >= 5 && dy <= 7;
        setSafe(g, bx + lx, yBase + dy, zWall, isSeal ? waxFn : P.linenCream, isSeal ? 'silk' : 'plaster');
      }
    }

    if (opts.hasHandle) {
      drawBeam(g, [bx + 6, yBase + 11, bz], [bx + 9, yBase + 10, bz], 1.0, 0.9, glassFn, glassMat);
      drawBeam(g, [bx + 9, yBase + 10, bz], [bx + 9, yBase + 5, bz], 0.9, 0.9, glassFn, glassMat);
      drawBeam(g, [bx + 9, yBase + 5, bz], [bx + 6, yBase + 4, bz], 0.9, 1.0, P.brass, 'brass');
    }
    if (opts.isFrost) {
      // Ice-crystal shoulder shards crowning the cryo philter
      drawBeam(g, [bx - 4, yBase + 10, bz - 2], [bx - 7, yBase + 14, bz - 4], 1.2, 0.7, P.glassFrost, 'ice');
      drawBeam(g, [bx + 4, yBase + 10, bz + 2], [bx + 7, yBase + 14, bz + 4], 1.2, 0.7, P.glassFrost, 'ice');
    }
  }

  // LOWER TIER (yBase = 6, bz = 40): Ruby Health, Sapphire Mana, Emerald Stamina
  drawElixirBottle(24, 6, 40, 'heart_orb', P.elixirRuby, P.cheeseWax, { bodyH: 13, maxR: 7.4 });
  drawElixirBottle(52, 6, 40, 'diamond_tear', P.elixirSapphire, P.indigoCloth, { bodyH: 16, maxR: 7.2 });
  drawElixirBottle(80, 6, 40, 'square_jug', P.elixirEmerald, P.turquoiseDark, { bodyH: 13, maxR: 6.4, hasHandle: true });

  // UPPER TIER (yBase = 15, bz = 21): Amber Fire-Ward, Frost-Cyan Cryo, Violet Void!
  drawElixirBottle(24, 15, 21, 'flame_retort', P.elixirAmber, P.roastHoney, { bodyH: 15, maxR: 7.4 });
  drawElixirBottle(52, 15, 21, 'cryo_prism', P.elixirFrost, P.turquoiseGlaze, { bodyH: 16, maxR: 6.8, isFrost: true });
  drawElixirBottle(80, 15, 21, 'mystic_waist', P.elixirViolet, P.plumSilk, { bodyH: 15, maxR: 6.8 });

  // 2. Small front brass measuring cup & crystal tasting tumbler sitting on deck rim
  drawCap(g, 38, 6, 47, 2.3, P.brass, 'brass');
  drawRing(g, 38, 7, 47, 2.5, 1.5, P.brassBright, 'brass');
  drawRing(g, 38, 8, 47, 2.5, 1.5, P.brassBright, 'brass');
  drawCap(g, 38, 7, 47, 1.6, P.elixirAmber, 'emissive_rune');

  drawCap(g, 66, 6, 47, 2.2, P.glassClear, 'glass');
  drawRing(g, 66, 7, 47, 2.4, 1.4, P.glassClear, 'glass');
  drawRing(g, 66, 8, 47, 2.4, 1.4, P.glassClear, 'glass');
  drawCap(g, 66, 7, 47, 1.5, P.elixirRuby, 'emissive_rune');

  return finishCulinary(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 6. `cul_dawncrest_harvest_pie_and_cider_set` (~0.98m x 0.36m x 0.72m)
 * Golden lattice-crusted orchard apple pie on a ceramic platter with plated wedge slice,
 * warm glazed stoneware cider pitcher, crimson wax-rinded cheese wedge with carved holes,
 * twin oak cider tankards with frothy cream foam, orchard apples & brass pie server.
 */
export function buildDawncrestHarvestPieAndCiderSet(ctx = {}) {
  const id = 'cul_dawncrest_harvest_pie_and_cider_set';
  const g = makeCulinaryGrid(106, 42, 78, [
    'timber', 'endgrain', 'glaze', 'plaster', 'tile',
    'brass', 'foliage', 'fabric', 'silk', 'iron',
  ]);
  const P = makeCulinaryPalettes();

  // 1. Scrubbed honey-oak serving table board grounded cleanly at y = 0..2
  fillBox(g, 10, 0, 10, 95, 0, 67, P.oakBoardDark, 'timber');
  for (let z = 4; z <= 73; z += 1) {
    for (let x = 4; x <= 101; x += 1) {
      const dxC = Math.max(0, 11 - x, x - 94);
      const dzC = Math.max(0, 11 - z, z - 66);
      if (Math.hypot(dxC, dzC) > 7.4) continue;
      const isEdge = x <= 6 || x >= 99 || z <= 6 || z >= 71 || Math.hypot(dxC, dzC) > 5.4;
      setSafe(g, x, 1, z, isEdge ? P.oakBoardDark : P.oakBoardXY, isEdge ? 'endgrain' : 'timber');
      setSafe(g, x, 2, z, isEdge ? P.oakBoardDark : P.oakBoardXZ, isEdge ? 'endgrain' : 'timber');
    }
  }
  // Four brass corner rivets on the harvest board
  for (const [bx, bz] of [[9, 9], [96, 9], [9, 68], [96, 68]]) {
    setSafe(g, bx, 3, bz, P.brassBright, 'brass');
  }
  // Harvest ochre-and-cream woven linen table runner baked on y=2..3 so stripes survive LOD1!
  fillBox(g, 10, 2, 12, 62, 3, 64, P.linenCream, 'fabric');
  for (let x = 10; x <= 62; x += 8) {
    fillBox(g, x, 2, 12, x + 2, 3, 64, P.ochreCloth, 'silk');
  }

  // 2. Glazed ceramic pie platter (cream & cobalt-trimmed rim) cradling hero apple pie
  const pcx = 34;
  const pcz = 33;
  drawCap(g, pcx, 4, pcz, 20.5, P.stonewareCream, 'glaze');
  drawRing(g, pcx, 5, pcz, 22.0, 18.0, P.indigoCloth, 'glaze');
  drawCap(g, pcx, 5, pcz, 18.2, P.stonewareCream, 'glaze');

  // 3. Golden lattice-crusted orchard apple pie (with a wedge slice cut out in front!)
  const isInCutout = (dx, dz) => {
    const ang = Math.atan2(dz, dx);
    return ang > 0.72 && ang < 1.38 && Math.hypot(dx, dz) > 1.2;
  };
  for (let z = pcz - 18; z <= pcz + 18; z += 1) {
    for (let x = pcx - 18; x <= pcx + 18; x += 1) {
      const dx = x - pcx;
      const dz = z - pcz;
      const d = Math.hypot(dx, dz);
      if (d > 17.5 || isInCutout(dx, dz)) continue;
      // Flaky bottom & side crust
      if (d > 14.5) {
        const crimp = Math.round(0.9 * Math.sin(Math.atan2(dz, dx) * 18));
        for (let y = 5; y <= 11 + Math.max(0, crimp); y += 1) {
          setSafe(g, x, y, z, y >= 11 ? P.pastryGold : P.pastryToast, y >= 11 ? 'endgrain' : 'tile');
        }
      } else {
        // Deep bubbling cinnamon-apple filling glaze
        const dome = Math.round((1 - (d / 15.0) * (d / 15.0)) * 2.6);
        for (let y = 5; y <= 9 + dome; y += 1) {
          setSafe(g, x, y, z, P.appleFilling, 'glaze');
        }
        // Proudly elevated woven over-and-under lattice pastry crust strips!
        const stripeX = ((x - pcx + 30) % 7) <= 2;
        const stripeZ = ((z - pcz + 30) % 7) <= 2;
        if (stripeX || stripeZ) {
          const weaveLift = stripeX && stripeZ ? (((Math.floor((x - pcx + 30) / 7) + Math.floor((z - pcz + 30) / 7)) & 1) === 0 ? 1 : 0) : 0;
          const ly = 10 + dome + weaveLift;
          setSafe(g, x, ly, z, P.pastryGold, 'endgrain');
          setSafe(g, x, ly + 1, z, P.pastryGold, 'endgrain');
        }
      }
    }
  }
  // Cut wedge slice resting on a small ceramic saucer right in front of the pie!
  const scx = 39;
  const scz = 60;
  drawCap(g, scx, 4, scz, 8.8, P.stonewareCream, 'glaze');
  drawRing(g, scx, 5, scz, 9.6, 7.6, P.indigoCloth, 'glaze');
  for (let i = 0; i <= 11; i += 1) {
    const halfW = i * 0.42;
    for (let w = -halfW; w <= halfW; w += 1) {
      const px = scx + Math.round(w);
      const pz = scz - 5 + i;
      setSafe(g, px, 5, pz, P.pastryToast, 'tile');
      for (let y = 6; y <= 9; y += 1) {
        setSafe(g, px, y, pz, i >= 10 ? P.pastryToast : P.appleFilling, i >= 10 ? 'tile' : 'glaze');
      }
      setSafe(g, px, 10, pz, P.pastryGold, 'endgrain');
      setSafe(g, px, 11, pz, P.pastryGold, 'endgrain');
    }
  }
  // Brass pie server resting cleanly beside the saucer
  drawBeam(g, [18, 4, 62], [26, 4, 58], 1.1, 1.0, P.oakBoardDark, 'timber');
  drawBeam(g, [26, 4, 58], [32, 4, 55], 0.9, 1.8, P.brassBright, 'brass');

  // 4. Warm glazed stoneware cider pitcher (center-right tall silhouette rising to y=35!)
  const jcx = 76;
  const jcz = 25;
  const pitcherProfile = [
    [3, 8.2, P.stonewareOchre, 'tile'],
    [4, 8.8, P.stonewareOchre, 'tile'],
    [5, 9.6, P.stonewareOchre, 'tile'],
    [6, 10.6, P.stonewareOchre, 'tile'],
    [8, 11.8, P.stonewareOchre, 'tile'],
    [10, 12.2, P.stonewareOchre, 'tile'],
    [12, 12.2, P.stonewareOchre, 'tile'],
    [14, 11.8, P.stonewareOchre, 'tile'],
    [16, 11.0, P.brassDark, 'brass'],
    [17, 10.2, P.stonewareCream, 'glaze'],
    [19, 8.8, P.stonewareCream, 'glaze'],
    [22, 6.8, P.stonewareCream, 'glaze'],
    [25, 5.8, P.stonewareCream, 'glaze'],
    [28, 6.4, P.stonewareCream, 'glaze'],
    [31, 7.6, P.stonewareCream, 'glaze'],
    [33, 8.2, P.stonewareCream, 'glaze'],
  ];
  for (let y = 3; y <= 34; y += 1) {
    let seg = pitcherProfile[0];
    let next = pitcherProfile[pitcherProfile.length - 1];
    for (let i = 0; i < pitcherProfile.length - 1; i += 1) {
      if (y >= pitcherProfile[i][0] && y <= pitcherProfile[i + 1][0]) {
        seg = pitcherProfile[i];
        next = pitcherProfile[i + 1];
        break;
      }
    }
    const t = (y - seg[0]) / Math.max(1, next[0] - seg[0]);
    const r = seg[1] + (next[1] - seg[1]) * t;
    const isDip = y >= 17;
    if (y >= 29) {
      drawRing(g, jcx, y, jcz, r, r - 1.5, P.stonewareCream, 'glaze');
    } else if (y === 16) {
      drawCap(g, jcx, y, jcz, r, P.crimsonCloth, 'silk'); // Decorative ribbon collar!
    } else {
      drawCap(g, jcx, y, jcz, r, isDip ? P.stonewareCream : P.stonewareOchre, isDip ? 'glaze' : 'tile');
    }
  }
  // Golden amber cider glow inside open neck & pinched pouring spout (-X side)
  drawCap(g, jcx, 29, jcz, 5.8, P.ciderAmber, 'glaze');
  drawCap(g, jcx, 30, jcz, 6.0, P.ciderAmber, 'glaze');
  drawBeam(g, [jcx - 6, 32, jcz], [jcx - 10, 34, jcz], 1.8, 1.3, P.stonewareCream, 'glaze');
  // Sweeping sturdy pitcher handle (+X side)
  drawBeam(g, [jcx + 7, 29, jcz], [jcx + 15, 27, jcz], 1.5, 1.4, P.stonewareCream, 'glaze');
  drawBeam(g, [jcx + 15, 27, jcz], [jcx + 16, 15, jcz], 1.5, 1.5, P.stonewareOchre, 'tile');
  drawBeam(g, [jcx + 16, 15, jcz], [jcx + 10, 12, jcz], 1.4, 1.5, P.stonewareOchre, 'tile');

  // 5. Wax-rinded harvest cheese wedge with dimpled cream interior (front-right!)
  const qx = 76;
  const qz = 56;
  for (let i = 0; i <= 14; i += 1) {
    const halfW = i * 0.52;
    for (let w = -halfW; w <= halfW; w += 1) {
      const px = qx - 7 + i;
      const pz = qz + Math.round(w);
      const isBack = i >= 12;
      const isSide = Math.abs(Math.abs(w) - halfW) <= 1.1;
      for (let y = 3; y <= 13; y += 1) {
        const isWax = isBack || y === 13 || y === 3;
        const isEye = !isWax && (
          (i === 5 && Math.abs(w) < 1.2 && y === 8) ||
          (i === 9 && Math.abs(w - 2.5) < 1.4 && y === 6) ||
          (i === 9 && Math.abs(w + 2.5) < 1.3 && y === 10)
        );
        if (isEye && isSide) continue;
        setSafe(g, px, y, pz, isWax ? P.cheeseWax : P.cheeseBody, isWax ? 'glaze' : 'plaster');
      }
    }
  }
  // Small iron-and-oak cheese knife beside wedge
  drawBeam(g, [61, 3.5, 58], [67, 3.5, 58], 1.0, 0.9, P.oakBoardDark, 'timber');
  drawBeam(g, [67, 3.5, 58], [76, 3.5, 58], 0.75, 0.55, P.iron, 'iron');

  // 6. Twin oak cider tankards bound in brass hoops with frothy cream heads!
  function drawCiderTankard(tx, tz, handleSide) {
    for (let y = 3; y <= 15; y += 1) {
      const isBand = y === 5 || y === 13;
      drawCap(g, tx, y, tz, 4.9 - (y > 11 ? 0.3 : 0), isBand ? P.brassBright : P.oakStave, isBand ? 'brass' : 'timber');
    }
    // Carved handle
    const hx = tx + handleSide * 6;
    drawBeam(g, [tx + handleSide * 4, 13, tz], [hx, 13, tz], 1.0, 1.0, P.oakBoardDark, 'timber');
    drawBeam(g, [hx, 13, tz], [hx, 5, tz], 1.0, 1.0, P.oakBoardDark, 'timber');
    drawBeam(g, [hx, 5, tz], [tx + handleSide * 4, 5, tz], 1.0, 1.0, P.oakBoardDark, 'timber');
    // Frothy cream head (plaster, zero static water!)
    drawCap(g, tx, 15, tz, 4.2, P.ciderAmber, 'glaze');
    drawCap(g, tx, 16, tz, 4.3, P.foam, 'plaster');
    drawCap(g, tx, 17, tz, 2.8, P.foam, 'plaster');
  }
  drawCiderTankard(60, 44, -1);
  drawCiderTankard(91, 43, 1);

  // 7. Twin fresh orchard red-gold apples with stems & green leaf sprigs!
  for (const [ax, az] of [[15, 55], [56, 17]]) {
    drawEllipsoid(g, ax, 6.2, az, 3.8, 3.6, 3.8, P.appleRed, 'glaze');
    setSafe(g, ax, 10, az, P.oakBoardDark, 'timber');
    drawBeam(g, [ax, 10, az], [ax + 2, 11, az + 1], 0.9, 0.65, P.herbBright, 'foliage');
  }
  drawHerbSprig(g, 14, 4, 17, 1, 1, P, 5);

  return finishCulinary(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const FEASTS_B_BUILDERS = Object.freeze({
  cul_mistfen_mushroom_hotpot_cauldron: buildMistfenMushroomHotpotCauldron,
  cul_grand_alchemist_elixir_flight: buildGrandAlchemistElixirFlight,
  cul_dawncrest_harvest_pie_and_cider_set: buildDawncrestHarvestPieAndCiderSet,
});
