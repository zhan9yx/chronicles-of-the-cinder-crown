/**
 * @file src/content/packs/props_civic/festivals_stage_and_hearth_celebrations/festivalsB.js
 * Remaining 2 living-town festival celebration props for
 * `pack_festivals_stage_and_hearth_celebrations` (vs = 0.03m, zero Three.js imports):
 *   4. fst_astral_lantern_release_archway  (3.00 x 3.24 x 1.44m) [concord_emerald_bough]
 *   5. fst_street_puppeteer_theater_booth  (2.40 x 2.76 x 1.44m) [kingdom_greyharbor_south]
 *
 * Strictly canonical semantic materials, zero untagged fallbacks, zero static fluids,
 * orthogonal face-tangent timber/stone grain painters, RGB channels capped <= 0xf0,
 * and 6-connected even-friendly geometry grounded at y === 0 across LOD0 and LOD1.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBeam,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenCord,
  drawEvenTube,
  drawOpenLantern,
  drawPaperSkyLantern,
  drawPolyline,
  finishFestivalProp,
  hash2,
  lerp,
  makeFestivalGrid,
  makeFestivalPalettes,
  setSafe,
} from './festivalsA.js';

// ============================================================================
// 4. fst_astral_lantern_release_archway (3.00 x 3.24 x 1.44m, vs = 0.03m)
//    Occupied bounds: x = 4..103 (100), y = 0..107 (108), z = 4..51 (48)
// ============================================================================
export function buildAstralLanternReleaseArchway(ctx = {}) {
  const id = 'fst_astral_lantern_release_archway';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage',
    'forged_metal', 'glaze', 'iron', 'soil', 'stone', 'timber',
  ];
  const g = makeFestivalGrid(108, 112, 56, mats);
  const P = makeFestivalPalettes();
  const cx = 54;
  const cz = 28;

  // Grounded flagstone ceremonial threshold apron spanning x=4..103, z=4..51, y=0..1
  boxSafe(g, 4, 0, 4, 103, 1, 51, P.cobbleXZ, 'ashlar');
  boxSafe(g, 4, 0, 4, 103, 1, 6, P.graniteXZ, 'stone');
  boxSafe(g, 4, 0, 49, 103, 1, 51, P.graniteXZ, 'stone');
  boxSafe(g, 4, 0, 4, 6, 1, 51, P.graniteXZ, 'stone');
  boxSafe(g, 101, 0, 4, 103, 1, 51, P.graniteXZ, 'stone');
  // Subtle recessed central mosaic stepping stones along walkthrough (y = 1)
  for (let x = 28; x <= 79; x += 6) {
    boxSafe(g, x, 1, 14, x + 4, 1, 41, P.limeXZ, 'ashlar');
  }

  // Twin broad carved stone pedestal plinths (left x=8..26, right x=81..99, open arch 27..80!)
  const pillarXs = [17, 90];
  for (const px of pillarXs) {
    boxSafe(g, px - 9, 2, 10, px + 9, 5, 45, P.graniteXY, 'stone');
    boxSafe(g, px - 7, 6, 12, px + 7, 13, 43, P.limeXY, 'ashlar');
    boxSafe(g, px - 8, 13, 11, px + 8, 15, 44, P.limeTrim, 'ashlar');
    // Carved concord_emerald_bough jade inset medallion on plinth front/back faces
    for (const faceZ of [11, 44]) {
      boxSafe(g, px - 2, 8, faceZ, px + 2, 11, faceZ, P.glazeJadeBright, 'glaze');
      setSafe(g, px, 9, faceZ, P.brassBright, 'brass');
    }

    // Twin stout lacquered-crimson double columns rising per side (front z=35, rear z=20)
    for (const pz of [20, 35]) {
      // Ornate lotus drum stone & brass shoe collar
      drawCylinder(g, px, 16, 19, pz, 5.2, 4.4, P.graniteDark, 'stone');
      drawDisc(g, px, 20, pz, 4.7, P.brass, 'brass');
      // Tapered crimson lacquered timber column (y = 21..76)
      drawCylinder(g, px, 21, 76, pz, 4.0, 3.3, (x, y, z) => (
        Math.abs(x - px) > 2 ? P.lacquerCrimsonZY(x, y, z) : P.lacquerCrimsonXY(x, y, z)
      ), 'timber');
      // Gilded brass decorative collar rings along columns
      for (const ry of [28, 48, 63, 73]) {
        drawCylinder(g, px, ry, ry + 1, pz, 4.15, 4.15, P.brass, 'brass');
      }
      // Stepped gilt capital corbel bracket supporting lower tie-beam
      boxSafe(g, px - 4, 74, pz - 4, px + 4, 76, pz + 4, P.lacquerCrimsonDark, 'timber');
      boxSafe(g, px - 5, 76, pz - 5, px + 5, 77, pz + 5, P.brassBright, 'brass');
    }
    // Cross-connecting side timber tie-rails between front & rear twin columns
    for (const ty of [34, 52, 66]) {
      boxSafe(g, px - 2, ty, 20, px + 2, ty + 3, 35, P.lacquerCrimsonDark, 'timber');
      boxSafe(g, px - 3, ty + 1, 27, px + 3, ty + 2, 28, P.brass, 'brass');
    }
    // Carved stone blossom bowl overflowing with greenery tucked beside front/outer plinth
    const bowlX = px < cx ? px + 6 : px - 6;
    drawCylinder(g, bowlX, 2, 7, 46, 3.2, 4.2, P.graniteXY, 'stone');
    drawDisc(g, bowlX, 7, 46, 3.4, P.soil, 'soil');
    drawEllipsoid(g, bowlX, 9.5, 46, 4.2, 2.8, 3.6, P.leafMid, 'foliage');
    drawEllipsoid(g, bowlX - 1, 11.2, 47, 1.8, 1.6, 1.6, P.blossomRose, 'foliage');
    drawEllipsoid(g, bowlX + 2, 10.8, 45, 1.6, 1.4, 1.6, P.blossomIvory, 'foliage');
  }

  // --- Lower main carved crimson-and-gilt cross-lintel (y = 65..69) ---
  boxSafe(g, 8, 65, 17, 99, 69, 38, P.lacquerCrimsonXY, 'timber');
  boxSafe(g, 7, 65, 16, 100, 66, 39, P.brass, 'brass');
  boxSafe(g, 7, 69, 16, 100, 70, 39, P.brassBright, 'brass');
  // Carved knee braces cradling the lower cross-lintel gracefully
  for (const px of pillarXs) {
    const dir = px < cx ? 1 : -1;
    for (const pz of [20, 35]) {
      drawBeam(g, [px + dir * 2, 53, pz], [px + dir * 13, 66, pz], 1.45, 1.25, P.lacquerCrimsonDark, 'timber');
      drawBeam(g, [px - dir * 2, 57, pz], [px - dir * 9, 66, pz], 1.2, 1.0, P.brass, 'brass');
    }
  }
  // Open fretwork gilt spacer struts dividing the upper frieze window (y = 70..83)
  for (const fx of [26, 44, 63, 81]) {
    boxSafe(g, fx - 1, 70, 24, fx + 1, 84, 31, P.lacquerCrimsonDark, 'timber');
    boxSafe(g, fx - 2, 75, 23, fx + 2, 77, 32, P.brass, 'brass');
  }

  // --- Grand curving upper arch saddle & sweeping upturned jade-glazed eaves (x=4..103, y=82..107!) ---
  for (let x = 4; x <= 103; x += 1) {
    const nx = (x - cx) / 50; // -1..+1
    const absX = Math.abs(nx);
    // Graceful classic arch rise in center, dip near shoulders, upturned dragon-scroll tips at ends!
    const archCurve = absX < 0.72
      ? Math.cos((absX / 0.72) * Math.PI * 0.5) * 9.5
      : Math.pow((absX - 0.72) / 0.28, 1.8) * 6.5;
    const baseY = Math.round(83 + archCurve);
    const zHalf = Math.round(lerp(18, 13, absX * 0.7));
    // Solid crimson & gilt curved fascia beam directly under roof
    boxSafe(g, x, baseY - 3, cz - zHalf + 3, x, baseY - 1, cz + zHalf - 3, P.lacquerCrimsonXY, 'timber');
    boxSafe(g, x, baseY - 2, cz - zHalf + 2, x, baseY - 1, cz + zHalf - 2, absX > 0.85 ? P.brassBright : P.brass, 'brass');
    // Pitched jade-teal glazed roof tile canopy curving outward and upward to peak ridge!
    const slopeSteps = Math.max(4, Math.round(lerp(10, 6, absX)));
    for (let s = 0; s <= slopeSteps; s += 1) {
      const zOff = zHalf - Math.round((s / slopeSteps) * zHalf);
      const ry = baseY + Math.round((s / slopeSteps) * 7.5);
      const tileFn = (Math.floor(x / 4) + s) % 2 === 0 ? P.glazeJadeTile : P.glazeJadeBright;
      boxSafe(g, x, ry, cz + zOff - 1, x, ry + 1, cz + zOff, tileFn, 'glaze');
      boxSafe(g, x, ry, cz - zOff, x, ry + 1, cz - zOff + 1, tileFn, 'glaze');
    }
    // Gilded ridge spine crest
    const ridgeY = Math.min(102, baseY + 8);
    boxSafe(g, x, ridgeY, cz - 2, x, ridgeY + 2, cz + 2, P.brassBright, 'brass');
  }
  // Fill upper gable inner timber saddle firmly behind gong frieze (x=14..93)
  boxSafe(g, 14, 82, cz - 10, 93, 86, cz + 10, P.lacquerCrimsonDark, 'timber');
  // Upturned brass corner dragon-scroll roof finials at both arch tips (x=4..6, x=101..103)
  for (const side of [-1, 1]) {
    const ex = side < 0 ? 5 : 102;
    drawPolyline(g, [
      [ex, 92, cz, 1.5],
      [ex, 98, cz, 1.2],
      [ex - side * 2, 101, cz, 0.9],
    ], P.brassBright, 'brass');
  }
  // Central astral crescent-and-star gilded crest finial reaching y = 107 exact (3.24m!)
  boxSafe(g, cx - 5, 100, cz - 3, cx + 5, 102, cz + 3, P.brass, 'brass');
  drawEllipsoid(g, cx, 104, cz, 2.5, 2.5, 2.0, P.goldGlow, 'emissive_rune');
  drawBeam(g, [cx - 4, 102, cz], [cx, 107, cz], 1.0, 0.75, P.brassBright, 'brass');
  drawBeam(g, [cx + 4, 102, cz], [cx, 107, cz], 1.0, 0.75, P.brassBright, 'brass');

  // --- Hanging brass gong chime centered inside the upper arch frieze bay (y = 70..84) ---
  // Central grand hammered brass gong (cx = 54, cy = 77, r = 6.2) with crisp dark-bronze boss
  drawEvenCord(g, cx - 2, 85, 80, cz - 1, P.brass, 'brass');
  drawEvenCord(g, cx + 2, 85, 80, cz - 1, P.brass, 'brass');
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.0) {
        const isRim = d > 4.6;
        const isBoss = d <= 2.1;
        boxSafe(
          g,
          cx + dx,
          77 + dy,
          cz - 2,
          cx + dx,
          77 + dy,
          cz + 1,
          isBoss ? P.ironDark : (isRim ? P.brassBright : P.brass),
          isBoss ? 'forged_metal' : 'brass'
        );
      }
    }
  }
  boxSafe(g, cx - 1, 76, cz + 2, cx + 1, 78, cz + 2, P.brassBright, 'brass');
  boxSafe(g, cx - 1, 76, cz - 3, cx + 1, 78, cz - 3, P.brassBright, 'brass');
  // Flanking twin smaller brass resonance chime discs suspended either side (x=38, x=69)
  for (const gx of [38, 69]) {
    drawEvenCord(g, gx, 85, 79, cz, P.brass, 'brass');
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dy) <= 3.2) {
          boxSafe(g, gx + dx, 76 + dy, cz - 1, gx + dx, 76 + dy, cz + 1, Math.hypot(dx, dy) < 1.2 ? P.ironDark : P.brassBright, 'brass');
        }
      }
    }
    drawEvenCord(g, gx, 73, 70, cz, P.iron, 'iron');
  }

  // --- Tiered rows of warm glowing paper sky-lanterns (emissive_rune on 2-vox cords!) ---
  // Tier 1: Outer wing-tip sky-lanterns hanging CLEAR of lower lintel under upturned eaves!
  drawPaperSkyLantern(g, 6, 86, 28, 22, 2.5, 8, P.amberCore, P.brass, P.brassBright, P.roseCloth);
  drawPaperSkyLantern(g, 100, 86, 28, 22, 2.5, 8, P.amberCore, P.brass, P.brassBright, P.roseCloth);
  // Extra wing-tip upper strut tying outer lantern cords solidly to roof eave tips
  boxSafe(g, 4, 86, 27, 8, 88, 29, P.brass, 'brass');
  boxSafe(g, 99, 86, 27, 103, 88, 29, P.brass, 'brass');
  // Tier 2: Flanking upper-arch rose & gold sky lanterns (outside columns / inner shoulders)
  drawPaperSkyLantern(g, 28, 66, 36, 7, 3.1, 7, P.roseGlow, P.brass, P.brassBright, P.goldCloth);
  drawPaperSkyLantern(g, 78, 66, 36, 7, 3.1, 7, P.roseGlow, P.brass, P.brassBright, P.goldCloth);
  drawPaperSkyLantern(g, 28, 66, 20, 7, 3.1, 7, P.goldGlow, P.brass, P.brassBright, P.crimsonCloth);
  drawPaperSkyLantern(g, 78, 66, 20, 7, 3.1, 7, P.goldGlow, P.brass, P.brassBright, P.crimsonCloth);
  // Tier 3: Mid inner cascading crescent sky lanterns keeping generous walkthrough clearance!
  drawPaperSkyLantern(g, 38, 66, 28, 10, 2.8, 6, P.amberCore, P.brass, P.brassBright, P.roseCloth);
  drawPaperSkyLantern(g, 68, 66, 28, 10, 2.8, 6, P.amberCore, P.brass, P.brassBright, P.roseCloth);
  // Small ground-level side pedestal sconce lanterns attached cleanly to outer stone plinth arms
  for (const px of pillarXs) {
    const outDir = px < cx ? -1 : 1;
    const armX = px + outDir * 9;
    drawBeam(g, [px, 34, 28], [armX, 34, 28], 1.1, 0.9, P.ironDark, 'forged_metal');
    drawOpenLantern(g, armX, 32, 28, 6, 2, P.brass, 'brass', P.goldGlow);
  }

  // --- Lush floral swags draping across lower lintel and spiraling up columns ---
  const blossomPool = [P.blossomRose, P.blossomPeach, P.blossomIvory, P.blossomGold];
  for (const fz of [16, 39]) {
    // Sweeping thick garland swag tied at columns and mid-lintel
    drawEvenTube(g, [
      [18, 65, fz],
      [34, 61, fz],
      [54, 64, fz],
      [74, 61, fz],
      [90, 65, fz],
    ], (x, y, z) => {
      const h = hash2(x, y, fz);
      return h > 0.62 ? blossomPool[Math.floor(h * 12) % 4](x, y, z) : P.leafMid(x, y, z);
    }, 'foliage');
    // Extra lush hanging floral rosettes anchored strictly at tie points
    for (let i = 0; i <= 4; i += 1) {
      const fx = 18 + i * 18;
      const fy = i % 2 === 1 ? 61 : 65;
      drawEllipsoid(g, fx, fy, fz, 2.3, 2.0, 1.8, blossomPool[i % 4], 'foliage');
    }
  }
  // Organic spiraling emerald vines climbing lower half of both front columns
  for (const px of pillarXs) {
    const pts = [];
    for (let y = 18; y <= 58; y += 2) {
      const a = y * 0.28;
      pts.push([px + Math.cos(a) * 4.4, y, 35 + Math.sin(a) * 4.4]);
    }
    drawEvenTube(g, pts, (x, y, z) => (
      (y % 8 === 0) ? blossomPool[(y >> 3) % 4](x, y, z) : P.leafDark(x, y, z)
    ), 'foliage');
  }

  // Flowing royal emerald-and-gold ceremonial side ribbons anchored on plinth brackets
  for (const px of pillarXs) {
    const dir = px < cx ? -1 : 1;
    for (let y = 40; y <= 65; y += 1) {
      const sway = Math.round(Math.sin((65 - y) * 0.24) * 1.4);
      boxSafe(g, px + dir * (4 + (sway > 0 ? 1 : 0)), y, 26, px + dir * (5 + (sway > 0 ? 1 : 0)), y, 29, y < 44 ? P.goldTrim : P.roseCloth, 'fabric');
    }
  }

  return finishFestivalProp(id, g, ctx, {
    polityId: 'concord_emerald_bough',
  });
}

// ============================================================================
// 5. fst_street_puppeteer_theater_booth (2.40 x 2.76 x 1.44m, vs = 0.03m)
//    Occupied bounds: x = 4..83 (80), y = 0..91 (92), z = 4..51 (48)
// ============================================================================
export function buildStreetPuppeteerTheaterBooth(ctx = {}) {
  const id = 'fst_street_puppeteer_theater_booth';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'foliage', 'forged_metal', 'iron', 'plaster', 'tile', 'timber',
  ];
  const g = makeFestivalGrid(88, 96, 56, mats);
  const P = makeFestivalPalettes();
  const cx = 44;

  // Grounded traveling timber chassis platform, skids & stabilizer feet (y = 0..2)
  boxSafe(g, 11, 0, 12, 76, 2, 43, P.oakDarkXZ, 'timber');
  // Front wooden viewer foot-board & corner iron wheel chocks
  boxSafe(g, 13, 0, 43, 74, 1, 46, P.oakXZ, 'timber');
  for (const sx of [12, 73]) {
    boxSafe(g, sx, 0, 10, sx + 3, 2, 45, P.oakDarkXY, 'timber');
  }

  // Twin carved iron-rimmed wooden transport wheels on left & right flanks (grounded y = 0!)
  for (const side of [-1, 1]) {
    const wx0 = side < 0 ? 6 : 77;
    const wx1 = side < 0 ? 10 : 81;
    const wcy = 9;
    const wcz = 27;
    const wR = 9;
    // Wheel chocks wedging wheels solidly to y = 0
    boxSafe(g, wx0, 0, wcz - 9, wx1, 2, wcz + 9, P.oakDarkXY, 'timber');
    for (let dy = -wR; dy <= wR; dy += 1) {
      for (let dz = -wR; dz <= wR; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d <= wR + 0.15 && d >= wR - 2.1) {
          const isRim = d > wR - 1.1;
          boxSafe(g, wx0, wcy + dy, wcz + dz, wx1, wcy + dy, wcz + dz, isRim ? P.ironDark : P.oakZY, isRim ? 'iron' : 'timber');
        }
      }
    }
    // Thick oak spokes & endgrain hub cap tied into booth chassis
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI;
      drawBeam(
        g,
        [Math.round((wx0 + wx1) * 0.5), wcy + Math.sin(a) * (wR - 1.5), wcz + Math.cos(a) * (wR - 1.5)],
        [Math.round((wx0 + wx1) * 0.5), wcy - Math.sin(a) * (wR - 1.5), wcz - Math.cos(a) * (wR - 1.5)],
        0.95,
        0.95,
        P.oakDarkZY,
        'timber'
      );
    }
    // Axle beam connecting wheel into lower booth frame
    boxSafe(g, side < 0 ? 5 : 75, wcy - 2, wcz - 2, side < 0 ? 13 : 82, wcy + 2, wcz + 2, P.endgrain, 'endgrain');
    boxSafe(g, side < 0 ? 5 : 81, wcy - 1, wcz - 1, side < 0 ? 6 : 82, wcy + 1, wcz + 1, P.brassBright, 'brass');
  }

  // --- Painted oak lower booth cabinet (x = 12..75, z = 13..42, y = 3..36) ---
  boxSafe(g, 12, 3, 13, 75, 35, 42, (x, y, z) => (
    z === 13 || z === 42 ? P.honeyOakXY(x, y, z) : P.oakZY(x, y, z)
  ), 'timber');
  // Hollow out back interior recess above waist for authentic puppeteer booth feel
  clearBoxSafe(g, 16, 6, 15, 71, 34, 38);
  // Corner carved harbor-teal & gold vertical pilasters
  for (const px of [12, 72]) {
    boxSafe(g, px, 3, 12, px + 3, 36, 43, P.harborTealXY, 'timber');
    boxSafe(g, px, 34, 12, px + 3, 36, 43, P.brass, 'brass');
  }

  // Front royal-blue-and-gold harlequin painted wainscot panels (2-vox deep z=42..43 so LOD1 keeps diamonds!)
  for (let p = 0; p < 3; p += 1) {
    const x0 = 17 + p * 18;
    const x1 = x0 + 15;
    boxSafe(g, x0, 6, 42, x1, 32, 43, P.harborBlueXY, 'timber');
    const pmx = Math.round((x0 + x1) * 0.5);
    const pmy = 19;
    for (let dy = -9; dy <= 9; dy += 1) {
      const span = 6 - Math.floor(Math.abs(dy) * 0.58);
      if (span >= 0) {
        const isEdge = Math.abs(dy) >= 6;
        const dFn = isEdge ? P.goldCloth : (p === 1 ? P.crimsonBright : P.goldCloth);
        boxSafe(g, pmx - span, pmy + dy, 42, pmx + span, pmy + dy, 43, dFn, 'fabric');
      }
    }
    // Inner jewel diamond for strong LOD0 & LOD1 contrast
    for (let dy = -4; dy <= 4; dy += 1) {
      const span = 3 - Math.floor(Math.abs(dy) * 0.65);
      if (span >= 0) {
        boxSafe(g, pmx - span, pmy + dy, 42, pmx + span, pmy + dy, 43, p === 1 ? P.goldTrim : P.crimsonCloth, 'fabric');
      }
    }
    boxSafe(g, pmx - 1, pmy - 1, 44, pmx + 1, pmy + 1, 44, P.brassBright, 'brass');
  }
  // Projecting front puppet stage sill / ticket ledge (y = 35..37, z = 42..46)
  boxSafe(g, 11, 35, 13, 76, 37, 46, P.honeyOakXZ, 'timber');
  boxSafe(g, 11, 35, 46, 76, 36, 46, P.brass, 'brass');
  // Front corner brass tip-chest resting on ledge & small painted wooden bill-board
  boxSafe(g, 15, 38, 42, 22, 42, 45, P.oakDarkXY, 'timber');
  boxSafe(g, 15, 40, 45, 22, 41, 45, P.brassBright, 'brass');
  // Cute flower box hanging beneath left front window sill
  boxSafe(g, 60, 31, 44, 71, 34, 47, P.oakDarkXY, 'timber');
  drawEllipsoid(g, 63, 35, 45.5, 2.2, 1.8, 1.8, P.leafMid, 'foliage');
  drawEllipsoid(g, 68, 35, 45.5, 2.2, 1.8, 1.8, P.leafTip, 'foliage');
  setSafe(g, 62, 36, 46, P.blossomRose, 'foliage');
  setSafe(g, 66, 36, 46, P.blossomGold, 'foliage');
  setSafe(g, 69, 36, 46, P.blossomIvory, 'foliage');

  // Rear puppeteer half-door with wrought-iron strap hinges, latch & step-stool (Back 3/4 polish!)
  boxSafe(g, 33, 4, 12, 54, 30, 14, P.harborTealXY, 'timber');
  boxSafe(g, 32, 4, 12, 33, 32, 13, P.oakDarkXY, 'timber');
  boxSafe(g, 54, 4, 12, 55, 32, 13, P.oakDarkXY, 'timber');
  boxSafe(g, 32, 30, 12, 55, 32, 13, P.oakDarkXY, 'timber');
  // Forged iron strap hinges & brass doorknob
  for (const hy of [10, 24]) {
    boxSafe(g, 34, hy, 11, 45, hy + 1, 12, P.ironDark, 'forged_metal');
  }
  boxSafe(g, 50, 17, 11, 52, 19, 11, P.brassBright, 'brass');
  // Low wooden puppeteer entry step-stool on rear platform
  boxSafe(g, 37, 2, 7, 50, 6, 11, P.oakXZ, 'timber');
  boxSafe(g, 37, 2, 7, 39, 5, 11, P.oakDarkXY, 'timber');
  boxSafe(g, 48, 2, 7, 50, 5, 11, P.oakDarkXY, 'timber');

  // --- Upper puppet stage proscenium box (x = 12..75, y = 38..71, z = 13..42) ---
  // Left/right painted timber side walls, brass trim & detailed rear wall (Back 3/4 polish!)
  boxSafe(g, 12, 38, 13, 17, 70, 42, P.oakDarkZY, 'timber');
  boxSafe(g, 70, 38, 13, 75, 70, 42, P.oakDarkZY, 'timber');
  // Decorative harbor-blue & brass trim belt across side walls so Side (+X) reads vibrant
  for (const sx of [12, 75]) {
    boxSafe(g, sx, 49, 15, sx, 58, 39, P.harborBlueXY, 'timber');
    boxSafe(g, sx, 50, 24, sx, 56, 30, P.brass, 'brass');
    boxSafe(g, sx, 52, 26, sx, 54, 28, P.crimsonBright, 'fabric');
  }
  boxSafe(g, 17, 38, 13, 70, 70, 16, P.oakDarkXY, 'timber');
  // Rear upper wall timber framing battens, X-braces & small brass-barred vent peep-window
  boxSafe(g, 12, 38, 12, 16, 69, 13, P.harborTealXY, 'timber');
  boxSafe(g, 71, 38, 12, 75, 69, 13, P.harborTealXY, 'timber');
  boxSafe(g, 16, 52, 12, 71, 54, 13, P.honeyOakXY, 'timber');
  boxSafe(g, 36, 55, 12, 51, 64, 13, P.harborBlueXY, 'timber');
  boxSafe(g, 38, 57, 12, 49, 62, 12, P.brass, 'brass');
  boxSafe(g, 41, 58, 12, 46, 61, 12, P.amberWarm, 'emissive_rune');
  boxSafe(g, 43, 57, 12, 44, 62, 12, P.ironDark, 'forged_metal');
  drawBeam(g, [17, 39, 12], [35, 51, 12], 0.75, 0.75, P.honeyOakXY, 'timber');
  drawBeam(g, [70, 39, 12], [52, 51, 12], 0.75, 0.75, P.honeyOakXY, 'timber');
  // Ornate gilded front proscenium pilasters framing stage opening
  for (const px of [12, 70]) {
    boxSafe(g, px, 38, 39, px + 5, 69, 43, P.harborBlueXY, 'timber');
    boxSafe(g, px + 1, 40, 43, px + 4, 67, 43, P.brass, 'brass');
    boxSafe(g, px, 68, 39, px + 5, 71, 44, P.brassBright, 'brass');
  }
  // Ornate proscenium arch header lintel
  boxSafe(g, 12, 66, 39, 75, 71, 43, P.harborBlueXY, 'timber');
  boxSafe(g, 12, 67, 43, 75, 70, 44, P.brass, 'brass');

  // --- Miniature painted castle backdrop diorama (inside stage z = 17..22!) ---
  for (let y = 38; y <= 65; y += 1) {
    const isHorizon = y <= 48;
    boxSafe(g, 18, y, 17, 69, y, 18, isHorizon ? P.skyHorizon : P.skyTwilight, 'plaster');
  }
  // Painted pale crescent moon & twinkling emissive stars on sky mural
  drawEllipsoid(g, 28, 59, 18, 2.8, 2.8, 0.8, P.moonCream, 'plaster');
  drawEllipsoid(g, 29.5, 60, 18, 2.2, 2.2, 1.0, P.skyTwilight, 'plaster');
  for (const [sx, sy] of [[38, 61], [52, 62], [62, 58], [46, 56]]) {
    boxSafe(g, sx, sy, 18, sx + 1, sy + 1, 18, P.goldGlow, 'emissive_rune');
  }
  // Rolling emerald meadow hills (parallax relief layers!)
  for (let x = 18; x <= 69; x += 1) {
    const hill1 = Math.round(44 + Math.sin((x - 18) * 0.12) * 3.5);
    const hill2 = Math.round(41 + Math.cos((x - 18) * 0.16) * 2.5);
    boxSafe(g, x, 38, 19, x, hill1, 20, P.leafDark, 'foliage');
    boxSafe(g, x, 38, 21, x, hill2, 22, P.leafMid, 'foliage');
  }
  // 3D relief miniature stone turret castle perched center-hill (x = 34..54, y = 42..62, z = 19..24)
  boxSafe(g, 36, 42, 19, 51, 51, 22, P.castleStoneXY, 'ashlar');
  // Gate arch & warm lit castle window dots
  boxSafe(g, 42, 42, 22, 45, 47, 22, P.oakDarkXY, 'timber');
  boxSafe(g, 38, 47, 22, 39, 48, 22, P.amberCore, 'emissive_rune');
  boxSafe(g, 48, 47, 22, 49, 48, 22, P.amberCore, 'emissive_rune');
  // Crenellations along keep wall
  for (let bx = 36; bx <= 51; bx += 3) {
    boxSafe(g, bx, 52, 20, bx + 1, 53, 22, P.castleStoneDark, 'ashlar');
  }
  // Flanking conical slate-blue turrets + crimson pennant flags
  for (const tx of [35, 52]) {
    drawCylinder(g, tx, 42, 54, 21, 2.5, 2.3, P.castleStoneXY, 'ashlar');
    boxSafe(g, tx, 50, 23, tx, 51, 23, P.amberCore, 'emissive_rune');
    for (let r = 0; r <= 4; r += 1) {
      drawDisc(g, tx, 55 + r, 21, Math.max(0.8, 3.0 - r * 0.55), P.shingleBlue, 'tile');
    }
    boxSafe(g, tx, 60, 21, tx + 2, 62, 21, P.crimsonBright, 'fabric');
  }
  // Tall center keep turret
  drawCylinder(g, cx, 49, 58, 20.5, 3.1, 2.8, P.castleStoneXY, 'ashlar');
  for (let r = 0; r <= 5; r += 1) {
    drawDisc(g, cx, 59 + r, 20.5, Math.max(0.8, 3.6 - r * 0.55), P.shingleBlue, 'tile');
  }

  // --- Two joyful miniature hand-puppets on wooden rods peeking above front sill! ---
  // Left puppet: Tiny silver knight with crimson cape
  boxSafe(g, 33, 38, 31, 34, 42, 32, P.oakDarkXY, 'timber');
  boxSafe(g, 31, 42, 30, 36, 46, 33, P.royalBlueCloth, 'fabric');
  boxSafe(g, 31, 42, 29, 36, 45, 29, P.crimsonBright, 'fabric');
  boxSafe(g, 32, 46, 30, 35, 50, 33, P.pewter, 'forged_metal');
  boxSafe(g, 33, 50, 31, 34, 52, 32, P.crimsonBright, 'fabric');
  boxSafe(g, 37, 43, 32, 38, 49, 32, P.brassBright, 'brass'); // miniature sword
  // Right puppet: Cheerful gold-and-crimson court jester / princess
  boxSafe(g, 52, 38, 31, 53, 42, 32, P.oakDarkXY, 'timber');
  boxSafe(g, 50, 42, 30, 55, 46, 33, P.crimsonCloth, 'fabric');
  boxSafe(g, 51, 46, 30, 54, 49, 33, P.parchment, 'plaster');
  boxSafe(g, 50, 49, 30, 55, 51, 33, P.goldCloth, 'fabric');
  boxSafe(g, 49, 51, 31, 50, 52, 32, P.crimsonBright, 'fabric');
  boxSafe(g, 55, 51, 31, 56, 52, 32, P.royalBlueBright, 'fabric');

  // --- Pleated crimson velvet stage curtains with gold cord tiebacks & valance ---
  for (const side of [-1, 1]) {
    for (let y = 38; y <= 65; y += 1) {
      const t = (y - 38) / 27; // 0 bottom -> 1 top
      // Gathered cinch waist around y = 50 via golden tieback!
      const cinch = Math.exp(-Math.pow((y - 50) / 7, 2)) * 4.5;
      const w = Math.max(4, Math.round(lerp(8, 12, t) - cinch));
      const xStart = side < 0 ? 18 : 69 - w;
      const xEnd = side < 0 ? 18 + w : 69;
      for (let x = xStart; x <= xEnd; x += 1) {
        const pleat = Math.sin(x * 0.9);
        const fn = pleat > 0.35 ? P.crimsonBright : (pleat < -0.35 ? P.crimsonPleat : P.crimsonCloth);
        boxSafe(g, x, y, 36, x, y, 39, fn, 'fabric');
      }
      // Gold vertical braided edge trim on inner curtain edge
      const ex = side < 0 ? xEnd : xStart;
      boxSafe(g, ex, y, 38, ex, y, 39, P.goldCloth, 'fabric');
    }
    // Golden curtain tieback sash & tassel ball cinched at y = 49..51
    const tx0 = side < 0 ? 18 : 62;
    const tx1 = side < 0 ? 25 : 69;
    boxSafe(g, tx0, 49, 36, tx1, 51, 40, P.goldTrim, 'fabric');
  }
  // Scalloped gold-fringed upper crimson valance drape sweeping across top of opening
  for (let x = 18; x <= 69; x += 1) {
    const wave = Math.round(Math.abs(Math.sin(((x - 18) / 13) * Math.PI)) * 3.5);
    const yBot = 60 + (3 - wave);
    boxSafe(g, x, yBot, 37, x, 66, 40, (x & 3) === 0 ? P.crimsonBright : P.crimsonCloth, 'fabric');
    boxSafe(g, x, yBot, 40, x, yBot + 1, 40, P.goldCloth, 'fabric');
  }

  // --- Twin glowing brass proscenium lamps on ornate scroll brackets (emissive_rune!) ---
  for (const side of [-1, 1]) {
    const postX = side < 0 ? 12 : 75;
    const lampX = side < 0 ? 9 : 78;
    // Wrought-iron S-bracket extending outward & forward from pilaster
    drawBeam(g, [postX, 58, 41], [lampX, 58, 45], 1.1, 0.9, P.ironDark, 'forged_metal');
    drawBeam(g, [postX, 51, 41], [lampX, 56, 45], 0.85, 0.8, P.iron, 'forged_metal');
    drawOpenLantern(g, lampX, 55, 45, 7, 2, P.brass, 'brass', P.amberCore);
  }

  // --- Striped royal-blue-and-gold carnival awning roof (x=4..83, z=4..51, y=69..85!) ---
  const peakZ = 27;
  for (let i = 0; i <= 14; i += 1) {
    const y = 70 + i;
    const zF = peakZ + 24 - Math.round(i * 1.65);
    const zB = peakZ - 23 + Math.round(i * 1.65);
    for (let x = 4; x <= 83; x += 1) {
      const isGold = Math.floor((x - 4) / 5) % 2 === 1;
      const colFn = isGold ? P.goldCloth : P.royalBlueCloth;
      boxSafe(g, x, y, Math.max(4, zF - 2), x, y + 1, Math.min(51, zF), colFn, 'fabric');
      boxSafe(g, x, y, Math.max(4, zB), x, y + 1, Math.min(51, zB + 2), colFn, 'fabric');
    }
  }
  // Solid painted timber gable triangles anchoring the striped roof
  for (const gx of [12, 73]) {
    for (let i = 0; i <= 12; i += 1) {
      const zh = Math.max(2, 16 - Math.round(i * 1.25));
      boxSafe(g, gx, 70 + i, peakZ - zh, gx + 2, 70 + i, peakZ + zh, P.oakDarkZY, 'timber');
    }
  }
  // Scalloped striped hanging valance flaps around front & back awning eaves
  for (let x = 4; x <= 83; x += 1) {
    const isGold = Math.floor((x - 4) / 5) % 2 === 1;
    const drop = Math.round(Math.abs(Math.sin(((x - 4) / 10) * Math.PI)) * 2.5);
    boxSafe(g, x, 67 - drop, 50, x, 70, 51, isGold ? P.goldCloth : P.royalBlueCloth, 'fabric');
    boxSafe(g, x, 67 - drop, 4, x, 70, 5, isGold ? P.goldCloth : P.royalBlueCloth, 'fabric');
    setSafe(g, x, 67 - drop, 51, P.goldTrim, 'fabric');
    setSafe(g, x, 67 - drop, 4, P.goldTrim, 'fabric');
  }
  // Gilded ridge crest beam & twin tapered fluttering swallowtail pennant finials reaching y = 91 exact!
  boxSafe(g, 4, 83, peakZ - 2, 83, 85, peakZ + 2, P.brass, 'brass');
  for (const fx of [15, 72]) {
    boxSafe(g, fx, 85, peakZ, fx + 1, 91, peakZ + 1, P.brassBright, 'brass');
    // Swallowtail crimson-and-gold pennant
    boxSafe(g, fx + 2, 87, peakZ, fx + 6, 90, peakZ + 1, P.crimsonBright, 'fabric');
    boxSafe(g, fx + 2, 88, peakZ, fx + 5, 89, peakZ + 1, P.goldCloth, 'fabric');
    boxSafe(g, fx + 7, 89, peakZ, fx + 8, 90, peakZ + 1, P.crimsonBright, 'fabric');
    boxSafe(g, fx + 7, 87, peakZ, fx + 8, 87, peakZ + 1, P.crimsonBright, 'fabric');
  }
  // Central gilded theater crest medallion knob on roof peak
  boxSafe(g, cx - 2, 85, peakZ - 1, cx + 2, 88, peakZ + 1, P.brassBright, 'brass');
  setSafe(g, cx, 89, peakZ, P.brassBright, 'brass');

  return finishFestivalProp(id, g, ctx, {
    polityId: 'kingdom_greyharbor_south',
  });
}

export const FESTIVALS_B_BUILDERS = Object.freeze({
  fst_astral_lantern_release_archway: buildAstralLanternReleaseArchway,
  fst_street_puppeteer_theater_booth: buildStreetPuppeteerTheaterBooth,
});
