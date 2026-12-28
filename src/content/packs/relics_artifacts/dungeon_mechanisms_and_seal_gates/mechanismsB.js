/**
 * @file src/content/packs/relics_artifacts/dungeon_mechanisms_and_seal_gates/mechanismsB.js
 * Last 2 iconic dungeon mechanisms & seal gates (vs = 0.03m):
 *   4. dng_sunken_bell_iron_portcullis_gate (100 x 114 x 48 -> 3.00 x 3.42 x 1.44m)
 *   5. dng_cinder_obsidian_brazier_lock_altar (96 x 68 x 100 -> 2.88 x 2.04 x 3.00m)
 *
 * Pure JS, zero external engine imports, zero matte fallback, zero static
 * fluids, even 2x2 emissive rune alignment, strictly 6-connected and grounded
 * minY === 0 at both LOD0 and LOD1.
 */

import {
  VOXEL_SIZE,
  boxSafe,
  clearBoxSafe,
  drawBeam6,
  drawChain6,
  drawCylinderY,
  drawCylinderZ,
  drawDiscY,
  drawEllipsoid,
  drawHexRingY,
  drawHexSlabY,
  drawRingY,
  finishDmProp,
  hash2,
  hash3,
  lerp,
  makeDmGrid,
  makeDmPalettes,
  setSafe,
  stampEvenRuneBox,
  stampEvenRuneY,
  stampEvenRuneZ,
} from './shared.js';

// ============================================================================
// 4. dng_sunken_bell_iron_portcullis_gate
//    Neutral Sunken Bell Order / Mistfen Willow Mire
//    Occupied: x 2..101 (100 = 3.00m), y 0..113 (114 = 3.42m), z 2..49 (48 = 1.44m)
// ============================================================================
function pointedArchInnerHalfWidth(y, springY = 48, apexY = 82, halfSpan = 28) {
  if (y <= springY) return halfSpan;
  if (y >= apexY) return 0;
  const t = (y - springY) / (apexY - springY);
  // Crisp Gothic lancet/equilateral pointed curve
  return Math.max(0, halfSpan * Math.pow(1 - t * t, 0.78));
}

export function buildSunkenBellIronPortcullisGate(ctx = {}) {
  const id = 'dng_sunken_bell_iron_portcullis_gate';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain',
    'foliage', 'forged_metal', 'iron', 'soil',
    'stone', 'timber',
  ];
  const g = makeDmGrid(104, 116, 52, mats, VOXEL_SIZE);
  const P = makeDmPalettes();
  const cx = 52;
  const portZ = 24;

  // 1) Damp moss-stained limestone threshold slab (y: 0..4, z: 2..49)
  boxSafe(g, 2, 0, 2, 101, 3, 49, P.limeXZ, 'stone');
  boxSafe(g, 2, 4, 2, 101, 4, 49, P.limeMossy, 'ashlar');
  // Recessed iron spike-receiver drop trench directly beneath portcullis grating
  clearBoxSafe(g, 24, 3, 22, 79, 4, 27);
  boxSafe(g, 24, 0, 22, 79, 2, 27, P.forgedCharcoal, 'forged_metal');
  for (let x = 27; x <= 75; x += 8) {
    boxSafe(g, x, 2, 23, x + 1, 2, 26, P.ironDark, 'iron');
  }
  // Damp willow-mire soil pockets & creeping moss edges on floor corners
  boxSafe(g, 4, 4, 40, 14, 4, 47, P.mireSoil, 'soil');
  boxSafe(g, 89, 4, 40, 99, 4, 47, P.mireSoil, 'soil');
  boxSafe(g, 6, 4, 4, 14, 5, 9, P.mireMoss, 'foliage');
  boxSafe(g, 89, 4, 4, 97, 5, 9, P.mireMoss, 'foliage');
  boxSafe(g, 6, 5, 42, 15, 6, 47, P.mireMoss, 'foliage');
  boxSafe(g, 88, 5, 42, 97, 6, 47, P.mireMoss, 'foliage');

  // 2) Twin massive buttressed Gothic limestone piers (x: 4..23 & 80..99)
  const piers = [
    { x0: 6, x1: 23, side: -1, bX0: 4, bX1: 11 },
    { x0: 80, x1: 97, side: 1, bX0: 92, bX1: 99 },
  ];
  for (const p of piers) {
    // Splayed weathering plinth base (y: 5..14)
    boxSafe(g, p.x0 - (p.side < 0 ? 2 : 0), 5, 6, p.x1 + (p.side > 0 ? 2 : 0), 11, 44, P.limeMossy, 'stone');
    boxSafe(g, p.x0 - (p.side < 0 ? 1 : 0), 12, 8, p.x1 + (p.side > 0 ? 1 : 0), 14, 42, P.limeCarved, 'ashlar');
    // Main pier masonry core (y: 15..56)
    boxSafe(g, p.x0, 15, 10, p.x1, 58, 39, P.limeXY, 'ashlar');
    // Outer projecting Gothic stepped buttresses (front & rear)
    boxSafe(g, p.bX0, 12, 6, p.bX1, 42, 43, P.limeZY, 'ashlar');
    boxSafe(g, p.bX0, 43, 9, p.bX1, 66, 40, P.limeZY, 'ashlar');
    // Sloped stone drip-hood caps on buttress offsets
    boxSafe(g, p.bX0 - (p.side < 0 ? 1 : 0), 42, 5, p.bX1 + (p.side > 0 ? 1 : 0), 43, 44, P.limeCarved, 'ashlar');
    boxSafe(g, p.bX0 - (p.side < 0 ? 1 : 0), 67, 8, p.bX1 + (p.side > 0 ? 1 : 0), 69, 41, P.limeCarved, 'ashlar');

    // Inner recessed vertical guide slot for portcullis iron rail
    const slotX0 = p.side < 0 ? 22 : 80;
    clearBoxSafe(g, slotX0, 5, 22, slotX0 + 1, 58, 27);
    boxSafe(g, slotX0 + (p.side < 0 ? 0 : 1), 5, 22, slotX0 + (p.side < 0 ? 0 : 1), 58, 27, P.forgedCharcoal, 'forged_metal');

    // Gothic pointed blind-niche holding pale-jade vigil lantern sconces (front & rear)
    const nMid = Math.floor((p.x0 + p.x1) / 2);
    for (const lz of [9, 39]) {
      const zIn = lz < 20 ? 9 : 37;
      const zOut = lz < 20 ? 7 : 41;
      const zS0 = Math.min(zIn, zOut);
      const zS1 = Math.max(zIn, zOut);
      // Caged iron lantern bracket
      boxSafe(g, nMid - 3, 38, zS0, nMid + 2, 39, zS1, P.forgedCharcoal, 'forged_metal');
      boxSafe(g, nMid - 3, 47, zS0, nMid + 2, 48, zS1, P.forgedCharcoal, 'forged_metal');
      boxSafe(g, nMid - 3, 40, zS0, nMid - 2, 46, zS1, P.iron, 'iron');
      boxSafe(g, nMid + 1, 40, zS0, nMid + 2, 46, zS1, P.iron, 'iron');
      // Even 2x2 glowing pale-jade vigil core
      stampEvenRuneZ(g, nMid - 1, 42, zS0, zS1, P.jadeRune, 'emissive_rune');
      stampEvenRuneZ(g, nMid - 1, 44, zS0, zS1, P.jadeRune, 'emissive_rune');
    }

    // Crocketed Gothic outer corner pinnacle turrets rising from buttress tops (y: 70..92)
    const tX0 = p.side < 0 ? 6 : 86;
    const tX1 = tX0 + 11;
    boxSafe(g, tX0, 70, 14, tX1, 81, 34, P.limeXY, 'ashlar');
    boxSafe(g, tX0 + 2, 82, 17, tX1 - 2, 87, 31, P.limeCarved, 'ashlar');
    boxSafe(g, tX0 + 4, 88, 20, tX1 - 4, 92, 28, P.brassDark, 'brass');
    // Creeping hanging moss & mire vines cascading down limestone pier flanks (2 vox thick!)
    const mossX = p.side < 0 ? 8 : 92;
    boxSafe(g, mossX, 46, 39, mossX + 3, 66, 41, P.mireMoss, 'foliage');
    boxSafe(g, mossX + 1, 28, 39, mossX + 2, 45, 40, P.mireMoss, 'foliage');
    boxSafe(g, mossX, 50, 9, mossX + 3, 64, 11, P.mireMoss, 'foliage');
  }

  // 3) Soaring Gothic pointed limestone archway (springY = 48, apex = 82)
  const springY = 48;
  const apexY = 82;
  for (let y = springY; y <= 89; y += 1) {
    const innerHW = pointedArchInnerHalfWidth(y, springY, apexY, 28);
    const outerHW = innerHW + 14;
    for (let x = 6; x <= 97; x += 1) {
      const dx = Math.abs(x - cx);
      if (dx < innerHW || dx > outerHW) continue;
      const isInnerOrder = dx < innerHW + 4.5;
      const isHood = dx > outerHW - 2.6;
      const col = isHood ? P.limeCarved : (isInnerOrder ? P.limeRecess : (hash2(x >> 1, y >> 1, 17) > 0.72 ? P.limeMossy : P.limeXY));
      // Full masonry thickness across z: 12..37, recessed inner arch reveal
      const z0 = isInnerOrder ? 14 : (isHood ? 10 : 11);
      const z1 = isInnerOrder ? 35 : (isHood ? 39 : 38);
      boxSafe(g, x, y, z0, x, y, z1, col, 'ashlar');
    }
  }
  // Spandrel stone shoulders tying arch smoothly into side buttresses & belfry base
  for (let y = 58; y <= 82; y += 1) {
    const innerHW = pointedArchInnerHalfWidth(y, springY, apexY, 28);
    const xLeftOut = Math.max(12, Math.floor(cx - innerHW - 11));
    const xRightOut = Math.min(91, Math.ceil(cx + innerHW + 11));
    boxSafe(g, 12, y, 12, Math.max(12, Math.floor(cx - innerHW - 2)), y, 37, P.limeXY, 'ashlar');
    boxSafe(g, Math.min(91, Math.ceil(cx + innerHW + 2)), y, 12, 91, y, 37, P.limeXY, 'ashlar');
    if (y >= 78) {
      boxSafe(g, xLeftOut, y, 11, xRightOut, y, 38, P.limeCarved, 'ashlar');
    }
  }
  // Moss pillows draped gently along outer arch hood shoulders
  boxSafe(g, 18, 72, 37, 29, 75, 39, P.mireMoss, 'foliage');
  boxSafe(g, 74, 70, 37, 85, 73, 39, P.mireMoss, 'foliage');
  boxSafe(g, 20, 72, 10, 29, 75, 12, P.mireMoss, 'foliage');

  // Heavy horizontal stone lintel cornice base for the upper belfry gable (y: 80..83)
  boxSafe(g, 26, 80, 10, 77, 83, 39, P.limeCarved, 'ashlar');
  // Carved timber reinforcement beam beneath the bell deck
  boxSafe(g, 32, 83, 14, 71, 84, 35, P.oakDarkXY, 'timber');

  // 4) Open Gothic belfry gable housing the hanging tarnished bronze bell (y: 84..113)
  // Left & right belfry masonry jamb piers (x: 32..37 and 66..71, y: 84..101)
  boxSafe(g, 32, 84, 14, 37, 101, 35, P.limeXY, 'ashlar');
  boxSafe(g, 66, 84, 14, 71, 101, 35, P.limeXY, 'ashlar');
  // Stepped pitched limestone gable roof meeting cleanly at apex (y: 100..113)
  for (let y = 100; y <= 111; y += 1) {
    const t = (y - 100) / 11;
    const hw = Math.round(lerp(22, 4, t));
    boxSafe(g, cx - hw, y, 12, cx - hw + 4, y, 37, P.limeCarved, 'ashlar');
    boxSafe(g, cx + hw - 4, y, 12, cx + hw, y, 37, P.limeCarved, 'ashlar');
    if (y >= 107) {
      boxSafe(g, cx - hw, y, 12, cx + hw, y, 37, P.limeMossy, 'ashlar');
    }
  }
  // Tarnished bronze gable finial crest rising to y = 113
  boxSafe(g, cx - 2, 110, 22, cx + 1, 113, 27, P.bellBronze, 'brass');
  boxSafe(g, cx - 4, 111, 23, cx + 3, 112, 26, P.brassDark, 'brass');

  // Massive horizontal oak headstock yoke beam anchored across both belfry piers
  boxSafe(g, 34, 98, 21, 69, 101, 28, P.oakMidXY, 'timber');
  boxSafe(g, 33, 99, 22, 34, 100, 27, P.endgrain, 'endgrain');
  boxSafe(g, 69, 99, 22, 70, 100, 27, P.endgrain, 'endgrain');
  // Forged iron yoke mounting straps
  boxSafe(g, 46, 97, 20, 48, 102, 29, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, 55, 97, 20, 57, 102, 29, P.forgedCharcoal, 'forged_metal');

  // Hanging flared tarnished bronze sunken bell (y: 86..98, centered cx=52, cz=24.5)
  const bellProfile = [
    [97, 3.6], [96, 4.4], [95, 4.9], [94, 5.2], [93, 5.5],
    [92, 5.8], [91, 6.2], [90, 6.6], [89, 7.2], [88, 8.0], [87, 8.8], [86, 9.4],
  ];
  for (const [by, r] of bellProfile) {
    // Hollow shell for lower bell skirt so clapper is clearly visible inside mouth!
    if (by <= 93) {
      drawRingY(g, cx, by, 24.5, r - 2.1, r, by <= 87 ? P.bellRim : P.bellBronze, 'brass');
    } else {
      drawDiscY(g, cx, by, 24.5, r, P.bellBronze, 'brass');
    }
  }
  // Glowing pale-jade sunken-order rune ring embossed on bell waist (even 2x2)
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI * 2) / 16;
    if (Math.abs(Math.sin(a)) > 0.55) {
      stampEvenRuneBox(g, cx + Math.cos(a) * 6.0, 90, 24.5 + Math.sin(a) * 6.0, P.jadeRune, 'emissive_rune');
    }
  }
  // Iron clapper rod hanging directly from solid upper bell crown down to flared rim mouth
  drawCylinderY(g, cx, 84, 94, 24.5, 1.3, 1.3, P.forgedCharcoal, 'forged_metal');
  drawEllipsoid(g, cx, 85, 24.5, 2.3, 2.2, 2.3, P.iron, 'iron');

  // 5) Heavy raised wrought-iron spiked portcullis grating
  // Bottom rail y = 40..42, dagger spikes drop to y = 32 (leaving generous open doorway y: 5..31!)
  const barXs = [27, 35, 43, 51, 59, 67, 75];
  for (const bx of barXs) {
    const distFromCenter = Math.abs(bx + 0.5 - cx);
    // Calculate exact top height reaching solidly into the pointed arch masonry!
    let topY = apexY + 2;
    for (let y = springY; y <= apexY + 2; y += 1) {
      if (pointedArchInnerHalfWidth(y, springY, apexY, 28) < distFromCenter + 0.5) {
        topY = y + 3;
        break;
      }
    }
    // 2x2 thick vertical wrought-iron bar (100% LOD1 survival!)
    boxSafe(g, bx, 40, portZ - 1, bx + 1, topY, portZ + 1, P.ironRust, 'iron');
    // Sharp tapered forged downward spike spearhead (broad collar -> mid shank -> crisp blade tip)
    boxSafe(g, bx - 1, 38, portZ - 1, bx + 2, 39, portZ + 1, P.forgedCharcoal, 'forged_metal');
    boxSafe(g, bx, 34, portZ - 1, bx + 1, 37, portZ, P.iron, 'iron');
    boxSafe(g, bx, 31, portZ - 1, bx, 33, portZ, P.steelBody, 'forged_metal');
    boxSafe(g, bx + 1, 32, portZ - 1, bx + 1, 33, portZ, P.forgedCharcoal, 'forged_metal');
  }
  // Heavy riveted horizontal crossbars (y: 40..42, 52..54, 64..66)
  for (const [cyBar, halfW] of [[40, 29], [52, 27], [64, 21]]) {
    boxSafe(g, cx - halfW, cyBar, portZ - 2, cx + halfW - 1, cyBar + 2, portZ + 2, P.forgedCharcoal, 'forged_metal');
    // Raised square bronze/iron rivet nail bosses at every bar intersection
    for (const bx of barXs) {
      if (Math.abs(bx - cx) > halfW - 1) continue;
      boxSafe(g, bx, cyBar, portZ - 3, bx + 1, cyBar + 1, portZ - 3, P.brassDark, 'brass');
      boxSafe(g, bx, cyBar, portZ + 3, bx + 1, cyBar + 1, portZ + 3, P.brassDark, 'brass');
    }
  }

  // 6) Twin side chain winches & heavy 6-connected hoist chains rising into portcullis shoulders
  const winchSpecs = [
    { side: -1, xOut: 6, xIn: 19, pulX: 22, shoulderX: 35, crankX: 4 },
    { side: 1, xOut: 84, xIn: 97, pulX: 81, shoulderX: 67, crankX: 98 },
  ];
  for (const w of winchSpecs) {
    // Sturdy projecting limestone & oak mounting bracket anchored to front pier face
    boxSafe(g, w.xOut, 15, 38, w.xIn, 22, 48, P.limeMossy, 'stone');
    boxSafe(g, w.xOut + 1, 22, 39, w.xOut + 3, 35, 47, P.oakDarkZY, 'timber');
    boxSafe(g, w.xIn - 3, 22, 39, w.xIn - 1, 35, 47, P.oakDarkZY, 'timber');
    // Horizontal oak-and-iron spooled winch drum cylinder (x-aligned)
    for (let x = w.xOut + 2; x <= w.xIn - 2; x += 1) {
      const isCoil = (x & 2) === 0;
      boxSafe(g, x, 27, 41, x, 32, 46, isCoil ? P.forgedCharcoal : P.iron, isCoil ? 'forged_metal' : 'iron');
    }
    // Exposed oak endgrain axle caps (even 2x2x4 blocks so LOD1 keeps endgrain!) & forged ratchet wheel
    boxSafe(g, w.xOut, 28, 42, w.xOut + 1, 31, 45, P.endgrain, 'endgrain');
    boxSafe(g, w.xIn - 1, 28, 42, w.xIn, 31, 45, P.endgrain, 'endgrain');
    const rX = w.side < 0 ? w.xIn : w.xOut;
    boxSafe(g, rX, 25, 39, rX + (w.side < 0 ? 1 : -1), 34, 48, P.ironRust, 'iron');
    // Outer exposed endgrain cap protruding past bracket face (guaranteed LOD1 survival)
    const capX0 = w.side < 0 ? w.xOut : w.xIn;
    boxSafe(g, capX0, 28, 42, capX0 + 1, 31, 45, P.endgrain, 'endgrain');
    // Forged crank arm & dark wooden handle grip
    const armX = w.side < 0 ? w.xOut - 1 : w.xIn + 1;
    boxSafe(g, armX, 29, 43, armX + (w.side < 0 ? -1 : 1), 35, 44, P.brassDark, 'brass');
    boxSafe(g, w.crankX, 34, 43, w.crankX + (w.side < 0 ? -2 : 2), 36, 45, P.oakMidXY, 'timber');

    // Upper stone & iron pulley hawse-bracket jutting above pier springline
    const pMid = w.side < 0 ? 12 : 91;
    boxSafe(g, pMid - 3, 66, 36, pMid + 3, 71, 46, P.forgedCharcoal, 'forged_metal');
    drawCylinderZ(g, pMid, 68, 42, 45, 3.2, 3.2, P.brassDark, 'brass');

    // Thick 6-connected hoist chain rising straight from winch drum up to pulley & over into portcullis shoulder
    drawChain6(g, [pMid, 31, 43], [pMid, 68, 43], P.forgedCharcoal, P.iron, 'forged_metal', { linkStep: 5 });
    drawChain6(g, [pMid, 68, 42], [w.shoulderX, 65, portZ], P.forgedCharcoal, P.iron, 'forged_metal', { linkStep: 5, bendY: -2 });
  }

  return finishDmProp(id, g, ctx);
}

// ============================================================================
// 5. dng_cinder_obsidian_brazier_lock_altar
//    Cinder Abyss Cult / Cinder Charred Thicket
//    Occupied: x 6..102 -> 96 (2.88m), y 0..67 (68 = 2.04m), z 2..101 (100 = 3.00m)
//    Note: ZERO static magma/oil/water fluid! Dry ember coals use emissive_rune!
// ============================================================================
function sculptDryEmberBrazier(g, P, bx, bz) {
  // Heavy stepped hexagonal basalt & forged-iron footing (y: 4..10)
  drawHexSlabY(g, bx, bz, 4, 6, 8.6, P.basaltDarkXZ, 'stone', false);
  drawHexSlabY(g, bx, bz, 7, 10, 6.8, P.forgedCharcoal, 'forged_metal', false);
  drawHexRingY(g, bx, bz, 8, 9, 6.2, 7.2, P.brassDark, 'brass', false);

  // Solid central ash-drop forged pedestal stem guaranteeing crisp LOD1 connectivity
  drawCylinderY(g, bx, 10, 22, bz, 2.8, 3.6, P.ironDark, 'iron');

  // Three bold scrolled forged-iron tripod legs flaring outward up to fire-basket rim
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const lx0 = bx + Math.cos(a) * 5.2;
    const lz0 = bz + Math.sin(a) * 5.2;
    const lx1 = bx + Math.cos(a) * 7.8;
    const lz1 = bz + Math.sin(a) * 7.8;
    drawBeam6(g, [lx0, 10, lz0], [lx1, 28, lz1], 1.15, 1.05, P.ironRust, 'iron', {
      bendX: Math.cos(a) * 2.2,
      bendZ: Math.sin(a) * 2.2,
    });
    // Brass scrolled collar rivets at leg knee
    boxSafe(g, lx1 - 1, 20, lz1 - 1, lx1 + 1, 22, lz1 + 1, P.brassBright, 'brass');
  }

  // Deep flared octagonal/round iron dry fire-basket bowl (y: 22..33)
  const bowlProfile = [
    [22, 4.4], [23, 5.6], [24, 6.6], [25, 7.3],
    [26, 7.9], [27, 8.3], [28, 8.6], [29, 8.8], [30, 9.0],
  ];
  for (const [by, r] of bowlProfile) {
    if (by <= 25) {
      drawDiscY(g, bx, by, bz, r, P.forgedCharcoal, 'forged_metal');
    } else {
      drawRingY(g, bx, by, bz, r - 2.0, r, P.forgedCharcoal, 'forged_metal');
    }
  }
  // Open ribbed iron cage bars around basket upper rim revealing glowing coals!
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI * 2) / 8;
    const rx = bx + Math.cos(a) * 8.4;
    const rz = bz + Math.sin(a) * 8.4;
    boxSafe(g, rx - 1, 26, rz - 1, rx + 1, 33, rz + 1, P.iron, 'iron');
  }
  // Heavy riveted top basket rim collar + brass studs
  drawRingY(g, bx, 32, bz, 7.4, 9.6, P.forgedCharcoal, 'forged_metal');
  drawRingY(g, bx, 33, bz, 7.8, 9.8, P.ironRust, 'iron');
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI * 2) / 4 + Math.PI / 4;
    boxSafe(g, bx + Math.cos(a) * 9.5 - 1, 32, bz + Math.sin(a) * 9.5 - 1, bx + Math.cos(a) * 9.5 + 1, 33, bz + Math.sin(a) * 9.5 + 1, P.brassBright, 'brass');
  }

  // Sculpted dry charred-ash & charcoal coal bed (stone + soil — NO static fluid!)
  drawDiscY(g, bx, 26, bz, 6.6, P.cinderAsh, 'soil');
  drawDiscY(g, bx, 27, bz, 6.4, P.forgedCharcoal, 'forged_metal');
  drawDiscY(g, bx, 28, bz, 5.6, P.basaltDarkXZ, 'stone');
  // Radiant even-aligned 2x2 glowing ember coal mounds & sculpted dry flame tongues
  for (let oz = -4; oz <= 4; oz += 2) {
    for (let ox = -4; ox <= 4; ox += 2) {
      if (Math.hypot(ox, oz) <= 5.2) {
        stampEvenRuneBox(g, bx + ox, 28, bz + oz, P.emberCoal, 'emissive_rune');
        if (Math.hypot(ox, oz) <= 3.8) {
          stampEvenRuneBox(g, bx + ox, 30, bz + oz, P.emberCoal, 'emissive_rune');
        }
      }
    }
  }
  // Stepped glowing ember-coal fire crown rising cleanly inside basket
  stampEvenRuneBox(g, bx - 2, 32, bz - 2, P.emberCrest, 'emissive_rune');
  stampEvenRuneBox(g, bx, 32, bz - 2, P.emberCrest, 'emissive_rune');
  stampEvenRuneBox(g, bx - 2, 32, bz, P.emberCrest, 'emissive_rune');
  stampEvenRuneBox(g, bx, 32, bz, P.emberCrest, 'emissive_rune');
  stampEvenRuneBox(g, bx - 1, 34, bz - 1, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneBox(g, bx - 1, 36, bz - 1, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneBox(g, bx - 1, 38, bz - 1, P.emberCrest, 'emissive_rune');
  // Slight side ember licks (grounded onto coal pile below)
  stampEvenRuneBox(g, bx - 3, 32, bz + 1, P.emberCoal, 'emissive_rune');
  stampEvenRuneBox(g, bx + 2, 32, bz - 1, P.emberCoal, 'emissive_rune');
  stampEvenRuneBox(g, bx - 3, 34, bz + 1, P.emberCrest, 'emissive_rune');
  stampEvenRuneBox(g, bx + 2, 34, bz - 1, P.emberCrest, 'emissive_rune');
}

export function buildCinderObsidianBrazierLockAltar(ctx = {}) {
  const id = 'dng_cinder_obsidian_brazier_lock_altar';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'forged_metal',
    'glaze', 'iron', 'metal', 'soil',
    'stone',
  ];
  const g = makeDmGrid(108, 76, 104, mats, VOXEL_SIZE);
  const P = makeDmPalettes();
  const cx = 54;
  const cz = 52;

  // 1) Hexagonal stepped cinder-basalt arena dais (y: 0..7, pointy-top Z-tall: r=42)
  // Align outer iron corner clamps to even-min / odd-max extents so LOD1 drift === 0.00%
  drawHexSlabY(g, cx, cz, 0, 3, 42, P.basaltDarkXZ, 'stone', false);
  drawHexRingY(g, cx, cz, 2, 3, 39.2, 42.2, P.basaltTrimXZ, 'ashlar', false);
  drawHexSlabY(g, cx, cz, 4, 7, 34, P.basaltXZ, 'stone', false);
  drawHexRingY(g, cx, cz, 5, 7, 31.8, 34.4, P.forgedCharcoal, 'forged_metal', false);
  drawHexRingY(g, cx, cz, 7, 7, 32.0, 33.6, P.brassDark, 'brass', false);

  // Even-aligned cardinal & hex-corner dais anchor spurs (guarantee exact [12..97] x [4..99] even/odd bounds)
  boxSafe(g, 12, 0, 50, 13, 5, 53, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, 96, 0, 50, 97, 5, 53, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, 52, 0, 4, 55, 5, 5, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, 52, 0, 98, 55, 5, 99, P.forgedCharcoal, 'forged_metal');
  // Grounded stone approach pads beneath north/south spurs
  boxSafe(g, 48, 0, 4, 59, 3, 9, P.basaltDarkXZ, 'stone');
  boxSafe(g, 48, 0, 94, 59, 3, 99, P.basaltDarkXZ, 'stone');
  boxSafe(g, 12, 0, 46, 17, 3, 57, P.basaltDarkXZ, 'stone');
  boxSafe(g, 92, 0, 46, 97, 3, 57, P.basaltDarkXZ, 'stone');

  // Outer dais corner forged-iron clamps & ash pockets for rich silhouette breakup
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI * 2) / 6 + Math.PI / 6;
    const vx = Math.floor((cx + Math.cos(a) * 41.0) / 2) * 2;
    const vz = Math.floor((cz + Math.sin(a) * 41.0) / 2) * 2;
    boxSafe(g, vx - 2, 0, vz - 2, vx + 1, 5, vz + 1, P.forgedCharcoal, 'forged_metal');
    boxSafe(g, vx - 1, 5, vz - 1, vx, 6, vz, P.brass, 'brass');
    // Subtle ash soot mounds near outer hex facets
    const ax = cx + Math.cos(a + 0.5) * 37;
    const az = cz + Math.sin(a + 0.5) * 37;
    boxSafe(g, ax - 3, 4, az - 3, ax + 3, 4, az + 3, P.cinderAsh, 'soil');
  }

  // Three equilateral stepped brazier anchor positions on the arena dais
  const braziers = [
    [cx, 18],        // rear-center guardian brazier
    [24, 70],        // front-left flanking brazier
    [84, 70],        // front-right flanking brazier
  ];

  // 2) Inlaid glowing molten-amber floor conduit channels linking each brazier to altar!
  // Pass A: Raised dais spurs + dark forged-iron conduit curb lips at y = 7
  for (const [bx, bz] of braziers) {
    drawHexSlabY(g, bx, bz, 0, 5, 11.4, P.basaltDarkXZ, 'stone', false);
    drawHexRingY(g, bx, bz, 4, 5, 9.6, 11.5, P.iron, 'iron', false);

    const dist = Math.hypot(bx - cx, bz - cz);
    const steps = Math.ceil(dist * 2);
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = lerp(cx, bx, t);
      const pz = lerp(cz, bz, t);
      // Raised dark iron curb bed (wider 7x7 lip)
      boxSafe(g, px - 3, 7, pz - 3, px + 3, 7, pz + 3, P.forgedCharcoal, 'forged_metal');
    }
  }
  // Pass B: Uncovered continuous glowing molten-amber rune core down channel center (y = 6..7)
  // Stamped strictly AFTER Pass A iron curbs so TOP-DOWN 3/4 displays blazing unbroken channels!
  for (const [bx, bz] of braziers) {
    const dist = Math.hypot(bx - cx, bz - cz);
    const steps = Math.ceil(dist * 2);
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = lerp(cx, bx, t);
      const pz = lerp(cz, bz, t);
      stampEvenRuneY(g, px, 6, pz, t > 0.72 || t < 0.28 ? P.amberRuneHot : P.emberCoal, 'emissive_rune');
      // Subtle twin brass flanking bridge cleats at mid-conduit (leaving center rune exposed!)
      if (Math.abs(t - 0.52) < 0.025) {
        const ang = Math.atan2(bz - cz, bx - cx);
        const nx = -Math.sin(ang) * 3.0;
        const nz = Math.cos(ang) * 3.0;
        boxSafe(g, px + nx - 1, 7, pz + nz - 1, px + nx + 1, 8, pz + nz + 1, P.brassBright, 'brass');
        boxSafe(g, px - nx - 1, 7, pz - nz - 1, px - nx + 1, 8, pz - nz + 1, P.brassBright, 'brass');
      }
    }
  }

  // Sculpt the 3 dry ember braziers after the conduits so tripod legs lock solidly into the spurs
  for (const [bx, bz] of braziers) {
    sculptDryEmberBrazier(g, P, bx, bz);
  }

  // 3) Central hexagonal cracked obsidian puzzle-lock pedestal (y: 8..57)
  // Broad stepped obsidian plinth base
  drawHexSlabY(g, cx, cz, 8, 12, 16.5, P.obsXY, 'ashlar', false);
  drawHexRingY(g, cx, cz, 12, 14, 13.0, 16.0, P.obsRim, 'ashlar', false);
  drawHexSlabY(g, cx, cz, 13, 16, 13.5, P.forgedCharcoal, 'forged_metal', false);

  // 6 heavy forged-iron claw buttress fins gripping the plinth over the conduit junctions
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI * 2) / 6 + Math.PI / 6;
    drawBeam6(
      g,
      [cx + Math.cos(a) * 16.5, 8, cz + Math.sin(a) * 16.5],
      [cx + Math.cos(a) * 10.2, 27, cz + Math.sin(a) * 10.2],
      1.35, 1.05, P.iron, 'iron'
    );
    boxSafe(g, cx + Math.cos(a) * 15.8 - 1, 9, cz + Math.sin(a) * 15.8 - 1, cx + Math.cos(a) * 15.8 + 1, 11, cz + Math.sin(a) * 15.8 + 1, P.brassBright, 'brass');
  }

  // Fluted tapering cracked volcanic obsidian hexagonal shaft (y: 17..46)
  for (let y = 17; y <= 46; y += 1) {
    const t = (y - 17) / 29;
    // Slight graceful hourglass flare into the upper capital
    const r = 10.6 - Math.sin(t * Math.PI) * 1.4 + t * 2.2;
    drawHexSlabY(g, cx, cz, y, y, r, (ax, ay, az) => (hash3(ax >> 1, ay >> 1, az >> 1, 67) > 0.72 ? P.obsGlaze(ax, ay, az) : P.obsFacet(ax, ay, az)), (y & 3) === 0 ? 'glaze' : 'ashlar', false);
  }
  // Iron fracture-binding collar bands around waist & neck of obsidian shaft
  drawHexRingY(g, cx, cz, 26, 28, 9.0, 11.4, P.forgedCharcoal, 'forged_metal', false);
  drawHexRingY(g, cx, cz, 44, 46, 11.0, 13.6, P.brassDark, 'brass', false);

  // Branching glowing amber puzzle-lock fissures spiralling up 3 faces from the conduits!
  for (let i = 0; i < 3; i += 1) {
    const baseAngle = i === 0 ? -Math.PI / 2 : (i === 1 ? Math.PI * 0.76 : Math.PI * 0.24);
    for (let y = 14; y <= 46; y += 2) {
      const t = (y - 14) / 32;
      const a = baseAngle + Math.sin(t * Math.PI * 2.1) * 0.22;
      const r = 10.6 - Math.sin(t * Math.PI) * 1.2 + t * 1.8;
      const fx = cx + Math.cos(a) * (r - 0.3);
      const fz = cz + Math.sin(a) * (r - 0.3);
      // Even-aligned 2x2 glowing molten-amber lock crack core
      stampEvenRuneBox(g, fx, y, fz, y > 38 || y < 20 ? P.amberRuneHot : P.emberCoal, 'emissive_rune');
    }
  }

  // Flared hexagonal key-socket capital plinth (y: 47..56)
  drawHexSlabY(g, cx, cz, 47, 50, 14.5, P.obsXY, 'ashlar', false);
  drawHexSlabY(g, cx, cz, 51, 55, 16.8, P.obsRim, 'ashlar', false);
  drawHexRingY(g, cx, cz, 52, 55, 15.2, 17.6, P.forgedCharcoal, 'forged_metal', false);
  // 6 projecting beveled brass lock-chevron plates around the capital perimeter
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI * 2) / 6;
    const kx = cx + Math.cos(a) * 17.2;
    const kz = cz + Math.sin(a) * 17.2;
    boxSafe(g, kx - 2, 51, kz - 2, kx + 2, 56, kz + 2, P.brassBright, 'brass');
    if (i % 2 === 0) {
      stampEvenRuneBox(g, kx - 1, 52, kz - 1, P.amberRuneHot, 'emissive_rune');
    }
  }

  // Recessed top key-socket basin & central Zelda Boss-Key lock mechanism (y: 54..67)
  drawHexSlabY(g, cx, cz, 56, 57, 13.8, P.forgedCharcoal, 'forged_metal', false);
  clearBoxSafe(g, cx - 7, 56, cz - 7, cx + 6, 57, cz + 6);
  // Inner recessed dark socket seat
  drawDiscY(g, cx, 55, cz, 7.2, P.ironDark, 'iron');
  // 3 glowing amber brazier-charge lock pips inset around the central key socket
  for (const [bx, bz] of braziers) {
    const ang = Math.atan2(bz - cz, bx - cx);
    stampEvenRuneY(g, cx + Math.cos(ang) * 9.8, 56, cz + Math.sin(ang) * 9.8, P.amberRuneHot, 'emissive_rune');
  }
  // Half-inserted grounded amber seal-crystal core emerging from dark keyhole slot
  drawCylinderY(g, cx, 55, 58, cz, 4.6, 4.2, P.steelBody, 'metal');
  boxSafe(g, cx - 3, 56, cz - 3, cx + 2, 61, cz + 2, P.amberGlaze, 'glaze');
  stampEvenRuneBox(g, cx - 2, 58, cz - 2, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneBox(g, cx, 58, cz - 2, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneBox(g, cx - 2, 58, cz, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneBox(g, cx, 58, cz, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneBox(g, cx - 1, 60, cz - 1, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneBox(g, cx - 1, 62, cz - 1, P.emberCrest, 'emissive_rune');
  // Three upturned curved bronze locking talons gripping the central seal crystal (apex y=67)
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
    drawBeam6(
      g,
      [cx + Math.cos(a) * 6.8, 56, cz + Math.sin(a) * 6.8],
      [cx + Math.cos(a) * 2.2, 66, cz + Math.sin(a) * 2.2],
      1.15, 0.9, P.brassBright, 'brass',
      { bendX: Math.cos(a) * 2.6, bendZ: Math.sin(a) * 2.6 }
    );
  }
  // Subtle polished steel rivet band framing top inner lip
  drawRingY(g, cx, 56, cz, 12.2, 13.8, P.steelBody, 'metal');

  return finishDmProp(id, g, ctx);
}

export const MECHANISMS_B_BUILDERS = Object.freeze({
  dng_sunken_bell_iron_portcullis_gate: buildSunkenBellIronPortcullisGate,
  dng_cinder_obsidian_brazier_lock_altar: buildCinderObsidianBrazierLockAltar,
});
