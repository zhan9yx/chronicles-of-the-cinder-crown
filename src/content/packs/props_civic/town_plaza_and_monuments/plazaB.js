/**
 * @file src/content/packs/props_civic/town_plaza_and_monuments/plazaB.js
 * Remaining 2 living-town civic plaza focal monument builders for
 * `pack_town_plaza_and_monuments` (vs = 0.04m):
 *   4. plz_town_crier_bell_rostrum_and_board (~3.20 x 3.20 x 2.40m)
 *   5. plz_festival_maypole_and_garland_booth (~3.60 x 4.40 x 3.60m)
 *
 * Zero Three.js imports, zero matte_voxel fallbacks, zero static fluids,
 * strictly 6-connected and grounded at y === 0 across LOD0 and LOD1.
 */

import {
  boxSafe,
  drawBeam,
  drawCylinder,
  drawDisc,
  drawOctRing,
  drawOctSlab,
  drawOpenLantern,
  drawPolyline,
  finishPlazaMonument,
  hash2,
  lerp,
  makePlazaGrid,
  makePlazaPalettes,
  setSafe,
} from './plazaA.js';

/**
 * Helper: rounded cobblestone plaza apron pad strictly grounded y = 0..topY.
 */
function drawRoundedRectPad(g, x0, z0, x1, z1, topY, floorFn, floorMat, curbFn, curbMat, cornerR = 4, curbW = 2) {
  for (let z = Math.round(z0); z <= Math.round(z1); z += 1) {
    for (let x = Math.round(x0); x <= Math.round(x1); x += 1) {
      const ix = Math.max(x0 + cornerR, Math.min(x1 - cornerR, x));
      const iz = Math.max(z0 + cornerR, Math.min(z1 - cornerR, z));
      const cd = Math.hypot(x - ix, z - iz);
      if (cd > cornerR + 0.25) continue;
      const edgeDist = Math.min(x - x0, x1 - x, z - z0, z1 - z);
      const isCurb = edgeDist < curbW || cd > cornerR - curbW + 0.4;
      for (let y = 0; y <= topY; y += 1) {
        setSafe(g, x, y, z, isCurb ? curbFn : floorFn, isCurb ? curbMat : floorMat);
      }
    }
  }
}

/**
 * Helper: 6-connected notice board framed in heavy oak posts, sloped slate
 * weather-hood, and varied 2-vox proud parchment proclamations with wax seals.
 */
function drawNoticeBoard(g, bx0, bx1, zFace, P, seed = 11) {
  const bTop = 52;
  const bBot = 20;
  const zBack = zFace - 3;

  // Stone shoe bases seated cleanly on cobblestone pad (y = 2..6)
  for (const px of [bx0, bx1]) {
    boxSafe(g, px - 2, 2, zBack - 2, px + 2, 6, zFace + 2, P.graniteXY, 'stone');
    boxSafe(g, px - 1, 7, zBack - 1, px + 1, bTop + 4, zFace + 1, P.oakDarkXY, 'timber');
    // Endgrain cap under hood
    boxSafe(g, px - 1, bTop + 4, zFace + 1, px + 1, bTop + 5, zFace + 1, P.endgrain, 'endgrain');
  }
  // Framing cross rails & dark-walnut backing board
  boxSafe(g, bx0 + 1, bBot - 2, zBack, bx1 - 1, bBot, zFace, P.oakDarkXY, 'timber');
  boxSafe(g, bx0 + 1, bTop, zBack, bx1 - 1, bTop + 2, zFace, P.oakDarkXY, 'timber');
  boxSafe(g, bx0 + 1, bBot + 1, zBack, bx1 - 1, bTop - 1, zFace - 1, P.walnutXY, 'timber');
  // Carved timber X-brace & iron corner plates on the rear face so Back 3/4 reads richly finished
  drawBeam(g, [bx0 + 2, bBot + 2, zBack - 1], [bx1 - 2, bTop - 2, zBack - 1], 0.85, 0.85, P.oakDarkXY, 'timber');
  drawBeam(g, [bx1 - 2, bBot + 2, zBack - 1], [bx0 + 2, bTop - 2, zBack - 1], 0.85, 0.85, P.oakDarkXY, 'timber');
  for (const hx of [bx0 + 2, bx1 - 2]) {
    boxSafe(g, hx - 1, bBot + 1, zBack - 1, hx + 1, bBot + 3, zBack - 1, P.iron, 'forged_metal');
    boxSafe(g, hx - 1, bTop - 3, zBack - 1, hx + 1, bTop - 1, zBack - 1, P.iron, 'forged_metal');
  }
  // Tiny brass header frieze plaque below slate hood on front
  boxSafe(g, bx0 + 5, bTop + 1, zFace + 1, bx1 - 5, bTop + 1, zFace + 1, P.brass, 'brass');

  // Mini pitched slate shingle weather-hood protecting proclamations from rain
  for (let i = 0; i <= 5; i += 1) {
    const y = bTop + 3 + i;
    const zF = zFace + 5 - i;
    const zB = zBack - 5 + i;
    boxSafe(g, bx0 - 2, y, zF - 1, bx1 + 2, y, zF, i % 2 === 0 ? P.slateXY : P.slateDark, 'tile');
    boxSafe(g, bx0 - 2, y, zB, bx1 + 2, y, zB + 1, i % 2 === 0 ? P.slateXY : P.slateDark, 'tile');
  }
  boxSafe(g, bx0 - 2, bTop + 8, zBack + 1, bx1 + 2, bTop + 9, zFace - 1, P.slateDark, 'tile');
  // Brass ridge bar finial tips
  setSafe(g, bx0 - 2, bTop + 10, zBack + 2, P.brassBright, 'brass');
  setSafe(g, bx1 + 2, bTop + 10, zBack + 2, P.brassBright, 'brass');

  // Varied 2-vox proud parchment scrolls pinned squarely on front board face (zFace .. zFace + 1)!
  const scrolls = [
    { x0: bx0 + 3, x1: bx0 + 8, y0: 36, y1: 47, seal: true, warm: false },
    { x0: bx0 + 10, x1: bx0 + 13, y0: 39, y1: 48, seal: false, warm: true },
    { x0: bx0 + 3, x1: bx0 + 9, y0: 23, y1: 33, seal: true, warm: true },
    { x0: bx0 + 10, x1: bx0 + 13, y0: 25, y1: 35, seal: true, warm: false },
  ];
  for (let idx = 0; idx < scrolls.length; idx += 1) {
    const sc = scrolls[idx];
    if (sc.x1 >= bx1 - 1) continue;
    const pFn = sc.warm ? P.parchmentWarm : P.parchment;
    // 2 voxels proud so LOD1 pooling preserves crisp cream parchment contrast!
    boxSafe(g, sc.x0, sc.y0, zFace, sc.x1, sc.y1, zFace + 1, pFn, 'plaster');
    // Ink title line & ruled text rows
    boxSafe(g, sc.x0 + 1, sc.y1 - 2, zFace + 1, sc.x1 - 1, sc.y1 - 2, zFace + 1, P.inkMark, 'timber');
    for (let ly = sc.y1 - 4; ly >= sc.y0 + 3; ly -= 2) {
      if (hash2(idx, ly, seed) > 0.25) {
        boxSafe(g, sc.x0 + 1, ly, zFace + 1, sc.x1 - 1, ly, zFace + 1, P.inkMark, 'timber');
      }
    }
    // Corner brass thumbtack pins
    setSafe(g, sc.x0, sc.y1, zFace + 1, P.brassBright, 'brass');
    setSafe(g, sc.x1, sc.y1, zFace + 1, P.brassBright, 'brass');
    // Optional crimson wax royal seal & tiny ribbon tail
    if (sc.seal) {
      const sx = Math.round((sc.x0 + sc.x1) * 0.5);
      boxSafe(g, sx, sc.y0 + 1, zFace + 1, sx + 1, sc.y0 + 2, zFace + 1, P.crimsonBright, 'fabric');
      setSafe(g, sx, sc.y0, zFace + 1, P.crimsonDark, 'fabric');
    }
  }
}

// ============================================================================
// 4. plz_town_crier_bell_rostrum_and_board (~3.20 x 3.20 x 2.40m, vs = 0.04m)
//    Stepped cobblestone-and-oak civic announcement stage with crimson draped
//    lectern, swinging bronze town-bell frame, twin timber notice-scroll boards
//    (2-vox proud parchment) & glowing street-post lantern (`emissive_rune`).
// ============================================================================
export function buildTownCrierBellRostrumAndBoard(ctx = {}) {
  const id = 'plz_town_crier_bell_rostrum_and_board';
  const vs = 0.04;
  const mats = [
    'ashlar', 'stone', 'timber', 'endgrain', 'tile', 'brass', 'iron', 'forged_metal', 'fabric', 'plaster', 'emissive_rune',
  ];
  const g = makePlazaGrid(88, 86, 68, vs, mats);
  const P = makePlazaPalettes();
  const cx = 44; // X span: 4..83 = 80 vox = 3.20m
  const cz = 34; // Z span: 4..63 = 60 vox = 2.40m

  // Broad stepped cobblestone plaza apron strictly grounded y = 0..2
  drawRoundedRectPad(g, cx - 40, cz - 30, cx + 39, cz + 29, 2, P.cobbleXZ, 'ashlar', P.graniteXZ, 'stone', 5, 3);

  // Raised dressed-stone & oak-decked civic announcement stage (y = 3..14)
  const sx0 = cx - 19;
  const sx1 = cx + 19;
  const sz0 = cz - 14;
  const sz1 = cz + 17;
  boxSafe(g, sx0, 3, sz0, sx1, 11, sz1, (x, y, z) => (
    Math.abs(x - cx) > 17 ? P.limeZY(x, y, z) : P.limeXY(x, y, z)
  ), 'ashlar');
  // Base granite molding plinth & corner stone quoins
  boxSafe(g, sx0 - 1, 3, sz0 - 1, sx1 + 1, 5, sz1 + 1, P.graniteDark, 'stone');
  for (const qx of [sx0, sx1]) {
    for (const qz of [sz0, sz1]) {
      boxSafe(g, qx - 1, 3, qz - 1, qx + 1, 13, qz + 1, P.limeTrim, 'ashlar');
    }
  }
  // Heavy oak plank stage deck overhanging stone plinth slightly (y = 12..14)
  boxSafe(g, sx0 - 1, 12, sz0 - 1, sx1 + 1, 13, sz1 + 1, P.oakDarkXY, 'timber');
  boxSafe(g, sx0 - 1, 14, sz0 - 1, sx1 + 1, 14, sz1 + 1, P.oakXZ, 'timber');

  // Three wide front limestone entry steps (z = sz1+1 .. sz1+10 -> z = 52..61)
  boxSafe(g, cx - 11, 3, sz1 + 1, cx + 11, 10, sz1 + 4, P.limeXY, 'ashlar');
  boxSafe(g, cx - 11, 3, sz1 + 5, cx + 11, 7, sz1 + 7, P.limeXY, 'ashlar');
  boxSafe(g, cx - 11, 3, sz1 + 8, cx + 11, 4, sz1 + 10, P.limeXZ, 'ashlar');
  // Flanking low stone cheek-wall stringers beside front stairs
  for (const side of [-1, 1]) {
    const cxSt = cx + side * 12;
    boxSafe(g, cxSt - 1, 3, sz1 + 1, cxSt + 1, 12, sz1 + 4, P.limeTrim, 'ashlar');
    boxSafe(g, cxSt - 1, 3, sz1 + 5, cxSt + 1, 9, sz1 + 7, P.limeTrim, 'ashlar');
    boxSafe(g, cxSt - 1, 3, sz1 + 8, cxSt + 1, 6, sz1 + 10, P.limeTrim, 'ashlar');
    setSafe(g, cxSt, 13, sz1 + 2, P.brassBright, 'brass');
  }

  // Turned oak-and-iron safety guardrail balustrades along stage side edges (rear left/right)
  for (const side of [-1, 1]) {
    const rx = side < 0 ? sx0 + 1 : sx1 - 1;
    boxSafe(g, rx - 1, 15, sz0 + 1, rx + 1, 28, sz0 + 3, P.oakDarkXY, 'timber');
    boxSafe(g, rx - 1, 15, sz1 - 2, rx + 1, 28, sz1, P.oakDarkXY, 'timber');
    boxSafe(g, rx - 1, 27, sz0 + 1, rx + 1, 28, sz1, P.oakXY, 'timber');
    for (let z = sz0 + 5; z <= sz1 - 4; z += 4) {
      boxSafe(g, rx, 15, z, rx, 27, z, P.iron, 'forged_metal');
    }
    setSafe(g, rx, 29, sz1 - 1, P.brassBright, 'brass');
  }

  // --- Crimson-draped carved oak speaking lectern centered forward on stage ---
  const lecZ = cz + 10;
  // Stepped oak pedestal base & vertical column
  boxSafe(g, cx - 5, 15, lecZ - 3, cx + 5, 17, lecZ + 3, P.oakDarkXY, 'timber');
  boxSafe(g, cx - 4, 18, lecZ - 2, cx + 4, 32, lecZ + 2, P.oakXY, 'timber');
  // Rich crimson velvet lectern drape hanging down front face with gilded sunburst fringe
  boxSafe(g, cx - 5, 20, lecZ + 3, cx + 5, 35, lecZ + 4, P.crimson, 'fabric');
  boxSafe(g, cx - 5, 19, lecZ + 3, cx + 5, 19, lecZ + 4, P.goldCloth, 'fabric');
  for (let fx = cx - 4; fx <= cx + 4; fx += 2) {
    setSafe(g, fx, 18, lecZ + 4, P.goldCloth, 'fabric');
  }
  boxSafe(g, cx - 5, 20, lecZ + 4, cx - 5, 35, lecZ + 4, P.goldCloth, 'fabric');
  boxSafe(g, cx + 5, 20, lecZ + 4, cx + 5, 35, lecZ + 4, P.goldCloth, 'fabric');
  // Small brass sunburst badge embroidered on drape
  boxSafe(g, cx - 1, 26, lecZ + 5, cx + 1, 28, lecZ + 5, P.brassBright, 'brass');
  setSafe(g, cx, 29, lecZ + 5, P.brass, 'brass');
  setSafe(g, cx, 25, lecZ + 5, P.brass, 'brass');
  // Angled oak reading desk surface + brass book-stop lip + open royal decree parchment
  for (let i = 0; i <= 5; i += 1) {
    const z = lecZ + 3 - i;
    const y = 34 + Math.round(i * 0.65);
    boxSafe(g, cx - 6, y - 1, z, cx + 6, y, z, P.oakXZ, 'timber');
  }
  boxSafe(g, cx - 6, 35, lecZ + 3, cx + 6, 35, lecZ + 3, P.brassBright, 'brass');
  // Open cream parchment scroll/tome resting flat on sloped desk
  boxSafe(g, cx - 4, 36, lecZ - 1, cx + 4, 37, lecZ + 2, P.parchment, 'plaster');
  boxSafe(g, cx, 36, lecZ - 1, cx, 37, lecZ + 2, P.inkMark, 'timber');
  setSafe(g, cx + 2, 37, lecZ + 1, P.crimsonBright, 'fabric');

  // --- Swinging bronze town-bell timber belfry frame behind lectern (y = 15..79 = 3.20m!) ---
  const bZ = cz - 7;
  const pL = cx - 12;
  const pR = cx + 12;
  for (const px of [pL, pR]) {
    // Stone pier collars + heavy chamfered oak belfry uprights
    boxSafe(g, px - 2, 15, bZ - 2, px + 2, 19, bZ + 2, P.limeDark, 'stone');
    boxSafe(g, px - 2, 20, bZ - 2, px + 2, 66, bZ + 2, P.oakDarkXY, 'timber');
    // Iron strap reinforcement bands
    boxSafe(g, px - 2, 32, bZ - 2, px + 2, 33, bZ + 2, P.iron, 'forged_metal');
    boxSafe(g, px - 2, 54, bZ - 2, px + 2, 55, bZ + 2, P.iron, 'forged_metal');
    // Angled knee braces supporting cross-beam
    drawBeam(g, [px, 50, bZ], [px + Math.sign(cx - px) * 7, 62, bZ], 1.15, 1.05, P.oakDarkXY, 'timber');
  }
  // Heavy top cross-beam & endgrain tips
  boxSafe(g, pL - 4, 62, bZ - 2, pR + 4, 66, bZ + 2, P.oakDarkXY, 'timber');
  boxSafe(g, pL - 4, 62, bZ - 2, pL - 4, 66, bZ + 2, P.endgrain, 'endgrain');
  boxSafe(g, pR + 4, 62, bZ - 2, pR + 4, 66, bZ + 2, P.endgrain, 'endgrain');

  // Pitched gabled slate-shingle belfry canopy roof (y = 65..74) + Morningstar finial to y = 79!
  for (let i = 0; i <= 8; i += 1) {
    const ry = 65 + i;
    const zF = bZ + 9 - i;
    const zB = bZ - 9 + i;
    boxSafe(g, pL - 6, ry, zF - 1, pR + 6, ry, zF, Math.floor(i / 2) % 2 === 0 ? P.slateXY : P.slateDark, 'tile');
    boxSafe(g, pL - 6, ry, zB, pR + 6, ry, zB + 1, Math.floor(i / 2) % 2 === 0 ? P.slateXY : P.slateDark, 'tile');
  }
  // Fill gable triangles inside roof ends cleanly so canopy never floats or looks thin
  for (const px of [pL - 1, pR - 1]) {
    for (let i = 0; i <= 6; i += 1) {
      boxSafe(g, px, 66 + i, bZ - 7 + i, px + 2, 66 + i, bZ + 7 - i, P.oakXY, 'timber');
    }
  }
  // Slate ridge cap, brass cresting & sun-tip finial spire reaching y = 79 exact (80 * 0.04 = 3.20m!)
  boxSafe(g, pL - 6, 73, bZ - 1, pR + 6, 74, bZ + 1, P.slateDark, 'tile');
  boxSafe(g, cx - 2, 74, bZ - 2, cx + 2, 75, bZ + 2, P.brass, 'brass');
  drawBeam(g, [cx, 75, bZ], [cx, 79, bZ], 1.15, 0.55, P.brassBright, 'brass');
  boxSafe(g, cx - 2, 77, bZ, cx + 2, 77, bZ, P.brassBright, 'brass');

  // Cast-bronze swinging town bell suspended from heavy oak yoke under belfry beam
  boxSafe(g, cx - 6, 59, bZ - 2, cx + 6, 61, bZ + 2, P.oakXY, 'timber');
  boxSafe(g, cx - 2, 56, bZ - 2, cx + 2, 62, bZ + 2, P.ironDark, 'forged_metal');
  // Hollow flared bronze bell skirt with raised sound-bow rings
  for (let dy = 0; dy <= 14; dy += 1) {
    const t = dy / 14;
    const r = 2.6 + Math.pow(t, 1.3) * 5.6;
    const y = 56 - dy;
    const ir = Math.ceil(r + 0.5);
    const isBand = dy === 3 || dy === 9 || dy === 13 || dy === 14;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (dy <= 2 ? d <= r : (d >= r - 1.5 && d <= r + 0.12)) {
          setSafe(g, cx + dx, y, bZ + dz, isBand ? P.brassBright : P.bronze, 'brass');
        }
      }
    }
  }
  // Iron clapper suspended inside center of bell
  drawBeam(g, [cx, 54, bZ], [cx, 40, bZ], 0.85, 1.05, P.ironDark, 'iron');
  drawDisc(g, cx, 40, bZ, 1.4, P.iron, 'iron');

  // Bell ringing lever arm & 6-connected hemp pull-rope anchored to brass cleat on right post
  drawBeam(g, [cx + 4, 60, bZ + 2], [cx + 10, 56, bZ + 4], 0.9, 0.85, P.iron, 'forged_metal');
  drawBeam(g, [cx + 10, 56, bZ + 4], [pR + 2, 28, bZ + 3], 0.72, 0.72, P.rope, 'thatch');
  boxSafe(g, pR, 27, bZ + 1, pR + 3, 29, bZ + 4, P.brassBright, 'brass');

  // --- Twin flanking timber notice-scroll boards (left & right wings of plaza!) ---
  drawNoticeBoard(g, cx - 37, cx - 22, cz - 7, P, 19);
  drawNoticeBoard(g, cx + 22, cx + 37, cz - 7, P, 31);
  // Subtle wooden crate & brass handbell/scroll basket by right notice board
  boxSafe(g, cx + 24, 3, cz + 4, cx + 34, 12, cz + 12, P.oakXY, 'timber');
  boxSafe(g, cx + 24, 11, cz + 4, cx + 34, 12, cz + 12, P.oakDarkXY, 'timber');
  // Stacked rolled parchment decrees resting on crate
  for (const [rx, rz] of [[cx + 27, cz + 7], [cx + 29, cz + 9], [cx + 31, cz + 7]]) {
    drawCylinder(g, rx, 13, 18, rz, 1.2, 1.2, P.parchmentWarm, 'plaster');
    drawDisc(g, rx, 15, rz, 1.35, P.crimson, 'fabric');
  }

  // --- Tall wrought-iron civic street-post lantern on front-left plaza corner (`emissive_rune`) ---
  const lx = cx - 26;
  const lz = cz + 16;
  boxSafe(g, lx - 3, 3, lz - 3, lx + 3, 8, lz + 3, P.graniteXY, 'stone');
  boxSafe(g, lx - 2, 9, lz - 2, lx + 2, 13, lz + 2, P.limeTrim, 'ashlar');
  drawCylinder(g, lx, 14, 58, lz, 1.6, 1.15, P.ironDark, 'forged_metal');
  drawDisc(g, lx, 26, lz, 2.0, P.brass, 'brass');
  drawDisc(g, lx, 44, lz, 1.8, P.brass, 'brass');
  // Sweeping gooseneck bracket arm reaching inward over stage steps
  drawPolyline(g, [
    [lx, 56, lz, 1.15],
    [lx + 2, 65, lz, 1.05],
    [lx + 8, 67, lz, 0.95],
    [lx + 10, 63, lz, 0.9],
  ], P.iron, 'forged_metal');
  // Hanging open-cage dark-bronze/brass civic lantern (2x2x3 luminous amber core!)
  drawOpenLantern(g, lx + 10, 60, lz, 7, 2, P.ironDark, 'forged_metal', P.amberMid);
  setSafe(g, lx + 10, 52, lz, P.brassBright, 'brass');

  return finishPlazaMonument(id, g, ctx, {
    polityId: 'kingdom_morningstar',
  });
}

// ============================================================================
// 5. plz_festival_maypole_and_garland_booth (~3.60 x 4.40 x 3.60m, vs = 0.04m)
//    Carved cedar harvest festival ribbon-pole topped with a gilded wreath
//    crown & 8 curved 6-connected colorful sloped fabric streamer bands anchored
//    down to a circular flower-and-lantern garland timber booth ring.
// ============================================================================
export function buildFestivalMaypoleAndGarlandBooth(ctx = {}) {
  const id = 'plz_festival_maypole_and_garland_booth';
  const vs = 0.04;
  const mats = [
    'ashlar', 'stone', 'timber', 'brass', 'fabric', 'silk', 'foliage', 'soil', 'thatch', 'iron', 'emissive_rune',
  ];
  const g = makePlazaGrid(96, 116, 96, vs, mats);
  const P = makePlazaPalettes();
  const cx = 48;
  const cz = 48; // R = 44 -> 89..90 vox = 3.56..3.60m!

  // Circular dressed-limestone & cobblestone festival court pad strictly grounded y = 0..2
  for (let dz = -45; dz <= 45; dz += 1) {
    for (let dx = -45; dx <= 45; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 44.5) {
        const isCurb = d > 41.2;
        const isInnerRing = d >= 14 && d <= 16.5;
        const colFn = isCurb ? P.graniteXZ : (isInnerRing ? P.limeXZ : P.cobbleXZ);
        const mat = isCurb ? 'stone' : 'ashlar';
        for (let y = 0; y <= 2; y += 1) {
          setSafe(g, cx + dx, y, cz + dz, colFn, mat);
        }
      }
    }
  }
  // Meadow clover/moss tufts nestled around outer stone curb
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.39;
    const mx = Math.round(cx + Math.cos(a) * 41);
    const mz = Math.round(cz + Math.sin(a) * 41);
    drawDisc(g, mx, 2, mz, 2.2, P.moss, 'foliage');
    setSafe(g, mx, 3, mz, i % 2 === 0 ? P.flowerGold : P.flowerIvory, 'foliage');
  }

  // --- Circular flower-and-lantern garland timber booth ring (r = 38, 8 cedar posts) ---
  const ringR = 38;
  const postTopY = 50;
  const postCoords = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.round(cx + Math.cos(a) * ringR);
    const pz = Math.round(cz + Math.sin(a) * ringR);
    postCoords.push({ x: px, z: pz, a });
    // Chamfered stone socket shoe + brass base band
    boxSafe(g, px - 2, 2, pz - 2, px + 2, 8, pz + 2, P.limeXY, 'ashlar');
    boxSafe(g, px - 2, 8, pz - 2, px + 2, 9, pz + 2, P.brass, 'brass');
    // Carved cedar upright booth post
    boxSafe(g, px - 1, 9, pz - 1, px + 1, postTopY, pz + 1, P.cedarXY, 'timber');
    // Decorative brass finial cap & collar at top of every post
    boxSafe(g, px - 2, 44, pz - 2, px + 2, 46, pz + 2, P.cedarDark, 'timber');
    boxSafe(g, px - 2, postTopY, pz - 2, px + 2, postTopY + 1, pz + 2, P.brass, 'brass');
    setSafe(g, px, postTopY + 2, pz, P.brassBright, 'brass');
  }

  // Connect adjacent posts with cedar pergola beams, garland vines, bunting & glowing paper lanterns!
  const paperPalette = [P.goldPaper, P.coralPaper, P.creamPaper, P.amberCore];
  const flowerPalette = [P.flowerGold, P.flowerRose, P.flowerLavender, P.flowerIvory];
  const ribbonColors = [
    P.crimsonBright,
    P.cobaltCloth,
    P.goldCloth,
    P.emeraldCloth,
    P.plumCloth,
    P.coralCloth,
    P.tealCloth,
    P.ivoryCloth,
  ];

  for (let i = 0; i < 8; i += 1) {
    const p0 = postCoords[i];
    const p1 = postCoords[(i + 1) % 8];
    // Top cedar arch-lintel pergola beam (48..49) connecting all 8 posts into a solid ring
    drawBeam(g, [p0.x, 47, p0.z], [p1.x, 47, p1.z], 1.35, 1.35, P.cedarDark, 'timber');
    // Angled cedar knee braces tying posts cleanly into pergola lintels
    const tA = [lerp(p0.x, p1.x, 0.22), 47, lerp(p0.z, p1.z, 0.22)];
    const tB = [lerp(p0.x, p1.x, 0.78), 47, lerp(p0.z, p1.z, 0.78)];
    drawBeam(g, [p0.x, 40, p0.z], tA, 0.8, 0.8, P.cedarDark, 'timber');
    drawBeam(g, [p1.x, 40, p1.z], tB, 0.8, 0.8, P.cedarDark, 'timber');
    // Lush draped emerald ivy garland swag spiraling beneath every lintel
    drawBeam(g, [p0.x, 45, p0.z], [p1.x, 45, p1.z], 1.15, 1.15, (x, y, z, t) => (
      hash2(x, z, 7) > 0.72 ? flowerPalette[(i + Math.round(t * 4)) % 4](x, y, z) : P.leafMid(x, y, z)
    ), 'foliage', { bendY: -4.2 });

    // Glowing suspended festival paper lantern hung mid-span from pergola beam (2x2x2+ emissive core!)
    const mx = Math.round((p0.x + p1.x) * 0.5);
    const mz = Math.round((p0.z + p1.z) * 0.5);
    drawBeam(g, [mx, 46, mz], [mx, 40, mz], 0.6, 0.6, P.iron, 'iron');
    // Paper lantern caps & glowing core (radius 2 -> 3x3x4 luminous core survives LOD1 vividly!)
    boxSafe(g, mx - 2, 39, mz - 2, mx + 2, 40, mz + 2, P.cedarDark, 'timber');
    boxSafe(g, mx - 2, 33, mz - 2, mx + 2, 34, mz + 2, P.cedarDark, 'timber');
    boxSafe(g, mx - 2, 35, mz - 2, mx + 2, 38, mz + 2, paperPalette[i % paperPalette.length], 'emissive_rune');
    setSafe(g, mx, 32, mz, P.brassBright, 'brass');

    // Alternating 4 open entryways vs 4 flower-and-garland timber booth planter counters!
    if ((i % 2) === 0) {
      // Curved timber booth planter box between diagonal posts (y = 2..17)
      drawBeam(g, [p0.x, 2, p0.z], [p1.x, 2, p1.z], 3.2, 3.2, P.limeDark, 'stone');
      for (let by = 4; by <= 15; by += 1) {
        const isTrim = by === 4 || by === 14 || by === 15;
        drawBeam(g, [p0.x, by, p0.z], [p1.x, by, p1.z], 2.9, 2.9, isTrim ? P.cedarDark : P.cedarXY, 'timber');
      }
      // Scalloped colorful bunting swag draped along outer booth apron + brass floral medallion
      const outDx = (mx - cx) / Math.max(1, Math.hypot(mx - cx, mz - cz));
      const outDz = (mz - cz) / Math.max(1, Math.hypot(mx - cx, mz - cz));
      drawBeam(
        g,
        [Math.round(p0.x + outDx * 2.5), 14, Math.round(p0.z + outDz * 2.5)],
        [Math.round(p1.x + outDx * 2.5), 14, Math.round(p1.z + outDz * 2.5)],
        0.95, 0.95,
        ribbonColors[i % ribbonColors.length], 'fabric',
        { bendY: -4.2 }
      );
      const bx = Math.round(mx + outDx * 2.4);
      const bz = Math.round(mz + outDz * 2.4);
      boxSafe(g, bx, 12, bz, bx, 13, bz, P.brassBright, 'brass');
      // Soil bed + dense lush foliage + organic varied-height festival blossoms crowning planter counter!
      drawBeam(g, [p0.x, 16, p0.z], [p1.x, 16, p1.z], 2.2, 2.2, P.soil, 'soil');
      for (let s = 1; s <= 7; s += 1) {
        const t = s / 8;
        const fx = Math.round(lerp(p0.x, p1.x, t));
        const fz = Math.round(lerp(p0.z, p1.z, t));
        const hLift = (s % 3 === 0) ? 2 : ((s % 2 === 0) ? 1 : 0);
        drawDisc(g, fx, 17, fz, 2.4, P.leafDark, 'foliage');
        drawDisc(g, fx, 18, fz, 1.9, P.leafMid, 'foliage');
        if (hLift > 0) drawDisc(g, fx, 19, fz, 1.3, P.leafTip, 'foliage');
        if (hLift > 1) setSafe(g, fx, 20, fz, P.leafMid, 'foliage');
        const fl = flowerPalette[(i + s) % flowerPalette.length];
        setSafe(g, fx, 19 + hLift, fz, fl, 'foliage');
        setSafe(g, fx + 1, 19 + Math.max(0, hLift - 1), fz, fl, 'foliage');
        if (hLift > 1) setSafe(g, fx + 1, 19, fz, P.leafMid, 'foliage');
        setSafe(g, fx, 19, fz + 1, P.leafTip, 'foliage');
      }
    }
  }

  // --- Tall central carved cedar harvest festival maypole (y = 2..109 -> 4.40m!) ---
  // Stepped octagonal limestone base altar collar + circular flower trough ring
  drawOctSlab(g, cx, 2, 4, cz, 14, 8, P.graniteXY, 'stone');
  drawOctRing(g, cx, 5, 9, cz, 13, 8, 8, 5, P.limeXY, 'ashlar');
  drawOctSlab(g, cx, 5, 8, cz, 9, 5, P.soil, 'soil');
  // Ring of golden wheat sheaves & harvest flowers tucked against maypole base
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const fx = Math.round(cx + Math.cos(a) * 10);
    const fz = Math.round(cz + Math.sin(a) * 10);
    drawDisc(g, fx, 9, fz, 2.2, i % 2 === 0 ? P.leafMid : P.leafDark, 'foliage');
    drawDisc(g, fx, 10, fz, 1.2, flowerPalette[i % 4], 'foliage');
  }
  for (const [wx, wz] of [[cx + 7, cz + 7], [cx - 7, cz - 7]]) {
    drawCylinder(g, wx, 9, 20, wz, 2.6, 1.7, P.wheat, 'thatch');
    drawDisc(g, wx, 14, wz, 2.1, P.crimson, 'fabric');
  }

  // Tapered carved cedar maypole mast with continuous helical spiral ribbons!
  for (let y = 7; y <= 96; y += 1) {
    const t = (y - 7) / (96 - 7);
    const r = lerp(3.4, 2.0, t);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.14) {
          const ang = Math.atan2(dz, dx);
          const helix = Math.sin(y * 0.24 + ang * 2.0);
          if (y >= 16 && y <= 84 && Math.abs(helix) > 0.35) {
            setSafe(g, cx + dx, y, cz + dz, helix > 0 ? P.crimsonBright : P.ivoryCloth, 'silk');
          } else {
            setSafe(g, cx + dx, y, cz + dz, y % 12 === 0 ? P.cedarDark : P.cedarXY, 'timber');
          }
        }
      }
    }
  }
  // Forged iron & brass base collar rings along mast
  for (const ry of [14, 52, 82]) {
    drawDisc(g, cx, ry, cz, 3.6, P.brass, 'brass');
  }

  // --- Gilded brass & lush floral wreath crown ring (y = 85..92, r = 13) ---
  const crownY = 88;
  const crownR = 13;
  // 4 strong timber/brass diagonal strut brackets bolting wreath rigidly to mast
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    drawBeam(
      g,
      [cx, crownY - 6, cz],
      [cx + Math.cos(a) * crownR, crownY, cz + Math.sin(a) * crownR],
      1.05, 0.95, P.brass, 'brass'
    );
  }
  // Lush circular wreath ring covered in ivy, blossoms & gilded leaf medallions
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    const wx = cx + Math.cos(a) * crownR;
    const wz = cz + Math.sin(a) * crownR;
    const wy = crownY + Math.round(Math.sin(a * 4) * 1.2);
    const isBlossom = (i % 4) === 0;
    const isBrass = (i % 8) === 2;
    const fn = isBrass ? P.brassBright : (isBlossom ? flowerPalette[(i >> 2) % 4] : P.leafMid);
    const mat = isBrass ? 'brass' : 'foliage';
    drawBeam(g, [wx, wy, wz], [wx, wy + 1, wz], 1.75, 1.55, fn, mat);
  }
  // Top gilded harvest wreath hoop halo + 4 dangling brass bell tassels beneath wreath!
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    setSafe(g, cx + Math.cos(a) * (crownR + 1), crownY + 2, cz + Math.sin(a) * (crownR + 1), P.brassBright, 'brass');
    setSafe(g, cx + Math.cos(a) * (crownR - 1), crownY - 1, cz + Math.sin(a) * (crownR - 1), P.brass, 'brass');
  }
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const tx = Math.round(cx + Math.cos(a) * crownR);
    const tz = Math.round(cz + Math.sin(a) * crownR);
    drawBeam(g, [tx, crownY - 1, tz], [tx, crownY - 6, tz], 0.65, 0.85, P.brassBright, 'brass');
  }

  // --- 8 sweeping loftier curved 6-connected colorful fabric streamer bands (2-vox thick!) ---
  for (let i = 0; i < 8; i += 1) {
    const p = postCoords[i];
    const startA = p.a - 0.12;
    const sx = Math.round(cx + Math.cos(startA) * crownR);
    const sz = Math.round(cz + Math.sin(startA) * crownR);
    // Clean tent-canopy curve & gentle playful helical swirl anchoring directly into post collar!
    drawBeam(
      g,
      [sx, crownY, sz],
      [p.x, postTopY - 3, p.z],
      1.05, 0.95,
      ribbonColors[i % ribbonColors.length],
      'silk',
      { bendY: -3.8, swirl: 0.28, cx, cz }
    );
    // Small brass tie-ring clasp at post anchor point
    boxSafe(g, p.x - 1, postTopY - 5, p.z - 1, p.x + 1, postTopY - 3, p.z + 1, P.brassBright, 'brass');
  }

  // --- Upper gilded brass sunburst & fluttering crest finial reaching y = 109 (4.40m!) ---
  drawBeam(g, [cx, 93, cz], [cx, 109, cz], 1.25, 0.6, P.brassBright, 'brass');
  // Small glowing festival top star-lantern orb seated cleanly on mast peak
  boxSafe(g, cx - 2, 99, cz - 2, cx + 2, 103, cz + 2, P.brass, 'brass');
  boxSafe(g, cx - 1, 100, cz - 1, cx + 1, 102, cz + 1, P.goldPaper, 'emissive_rune');
  // Tiny diagonal brass rays crowning top star
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawBeam(g, [cx, 101, cz], [cx + dx * 5, 101, cz + dz * 5], 0.75, 0.55, P.brassBright, 'brass');
  }

  return finishPlazaMonument(id, g, ctx, {
    polityId: 'kingdom_morningstar',
    secondaryPolityId: 'concord_emerald_bough',
  });
}

export const PLAZA_B_BUILDERS = Object.freeze({
  plz_town_crier_bell_rostrum_and_board: buildTownCrierBellRostrumAndBoard,
  plz_festival_maypole_and_garland_booth: buildFestivalMaypoleAndGarlandBooth,
});
