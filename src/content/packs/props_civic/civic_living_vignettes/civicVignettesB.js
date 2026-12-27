/**
 * @file src/content/packs/props_civic/civic_living_vignettes/civicVignettesB.js
 * Next 3 Living-Town Civic Social Vignette builders for `pack_civic_living_vignettes`:
 *   4. cvig_guard_patrol_bell_sentry_box
 *   5. cvig_market_canvas_rain_shelter_awning
 *   6. cvig_caravan_waypost_hitching_rail
 *
 * Zero Three.js imports, zero matte_voxel, zero static water inside dry troughs,
 * strictly 6-connected and grounded at y === 0.
 */

import {
  drawBeam,
  drawCap,
  drawChain,
  drawHangingLantern,
  drawRectPad,
  finishVignette,
  hash2,
  lerp,
  makeCivicGrid,
  makeCivicPalettes,
  setSafe,
} from './civicVignettesA.js';

/**
 * 4. `cvig_guard_patrol_bell_sentry_box` (~2.0m x 1.9m x 3.2m)
 * Narrow slate-roofed timber-and-stone town watchman's sentry box with overhanging
 * brass raid-alarm bell & pull-chain, mounted halberd rack & warm brass watch-lantern.
 */
export function buildGuardPatrolBellSentryBox(ctx = {}) {
  const id = 'cvig_guard_patrol_bell_sentry_box';
  const VS = 0.025;
  const g = makeCivicGrid(92, 136, 84, VS, [
    'ashlar', 'stone', 'timber', 'endgrain', 'tile', 'iron', 'forged_metal', 'brass', 'fabric', 'glass', 'emissive_rune',
  ]);
  const P = makeCivicPalettes();
  const cx = 42;
  const cz = 42;

  // Grounded stone watchman plinth pad (~1.95m x 1.80m, y=0..1)
  drawRectPad(g, cx - 36, cz - 34, cx + 41, cz + 35, 1, P.cobbleXZ, 'ashlar', P.graniteXZ, 'stone', {
    cornerR: 4,
    curbW: 3,
  });

  // Raised dressed-stone foundation slab & entry threshold step (y=2..9)
  g.box(cx - 26, 2, cz - 24, cx + 26, 8, cz + 23, P.graniteXY, 'stone');
  g.box(cx - 27, 2, cz - 25, cx + 27, 4, cz + 24, P.graniteDark, 'stone');
  // Front stone step
  g.box(cx - 17, 2, cz + 24, cx + 17, 5, cz + 30, P.limeXY, 'ashlar');
  g.box(cx - 18, 2, cz + 31, cx + 18, 3, cz + 31, P.graniteDark, 'stone');
  // Iron boot-scraper beside front doorway step
  g.box(cx - 24, 2, cz + 26, cx - 24, 7, cz + 28, P.ironDark, 'iron');
  g.box(cx - 20, 2, cz + 26, cx - 20, 7, cz + 28, P.ironDark, 'iron');
  g.box(cx - 24, 6, cz + 27, cx - 20, 6, cz + 27, P.iron, 'iron');

  // --- Narrow timber-and-stone sentry box shell (x=cx-23..cx+23, z=cz-21..cz+20) ---
  const xL = cx - 23;
  const xR = cx + 23;
  const zB = cz - 21;
  const zF = cz + 20;
  const dadoTop = 44;
  const eaveY = 92;

  // Interior plank floor (y=9)
  g.box(xL + 2, 9, zB + 2, xR - 2, 9, zF - 1, P.oakXZ, 'timber');

  // Stone lower dado walls (y=9..dadoTop) on left, right, and rear
  for (let y = 9; y <= dadoTop; y += 1) {
    const isSill = y === dadoTop || y === dadoTop - 1;
    const matFn = isSill ? P.limeTrim : (y < 14 ? P.graniteXY : P.limeXY);
    const matKey = isSill ? 'ashlar' : (y < 14 ? 'stone' : 'ashlar');
    // Rear wall
    g.box(xL, y, zB, xR, y, zB + 3, matFn, matKey);
    // Left & right walls
    g.box(xL, y, zB, xL + 3, y, zF, matFn, matKey);
    g.box(xR - 3, y, zB, xR, y, zF, matFn, matKey);
    // Front doorway flanking jamb piers (clear wide opening cx-13..cx+13 -> ~0.68m half = 1.3m? No, 27*0.025=0.675m!)
    // Make opening wider: cx-17..cx+17 (~0.88m clear!)
    g.box(xL, y, zF - 3, cx - 18, y, zF, matFn, matKey);
    g.box(cx + 18, y, zF - 3, xR, y, zF, matFn, matKey);
  }
  // Molding cap ledge on sill
  g.box(xL - 1, dadoTop, zB - 1, xR + 1, dadoTop + 1, zB + 4, P.limeTrim, 'ashlar');
  g.box(xL - 1, dadoTop, zB - 1, xL + 4, dadoTop + 1, zF + 1, P.limeTrim, 'ashlar');
  g.box(xR - 4, dadoTop, zB - 1, xR + 1, dadoTop + 1, zF + 1, P.limeTrim, 'ashlar');

  // Heavy half-timbered corner posts (y=9..eaveY)
  for (const [px, pz] of [[xL + 1, zB + 1], [xR - 1, zB + 1], [xL + 1, zF - 1], [xR - 1, zF - 1]]) {
    g.box(px - 2, 9, pz - 2, px + 2, eaveY, pz + 2, P.oakDarkXY, 'timber');
  }
  // Doorframe jamb posts & arched timber lintel overhead
  g.box(cx - 18, 9, zF - 3, cx - 16, eaveY - 4, zF + 1, P.oakDarkXY, 'timber');
  g.box(cx + 16, 9, zF - 3, cx + 18, eaveY - 4, zF + 1, P.oakDarkXY, 'timber');
  g.box(xL - 1, eaveY - 6, zF - 3, xR + 1, eaveY - 1, zF + 2, P.oakDarkXY, 'timber');
  // Arched front doorway spandrel corners
  for (let i = 0; i <= 6; i += 1) {
    const h = 6 - i;
    g.box(cx - 16, eaveY - 7 - h, zF - 2, cx - 16 + i, eaveY - 7, zF, P.oakDarkXY, 'timber');
    g.box(cx + 16 - i, eaveY - 7 - h, zF - 2, cx + 16, eaveY - 7, zF, P.oakDarkXY, 'timber');
  }

  // Upper wall infill (y=46..eaveY-2): half-timbered rear wall + side peek-windows!
  // Rear wall solid timber-framed plaster/ashlar infill
  g.box(xL + 3, dadoTop + 2, zB + 1, xR - 3, eaveY - 2, zB + 3, P.limeXY, 'ashlar');
  // Rear X-braces inside timber framing
  drawBeam(g, [xL + 4, dadoTop + 3, zB], [xR - 4, eaveY - 4, zB], 0.9, 0.9, P.oakDarkXY, 'timber');
  drawBeam(g, [xR - 4, dadoTop + 3, zB], [xL + 4, eaveY - 4, zB], 0.9, 0.9, P.oakDarkXY, 'timber');

  // Left & right upper walls with clear framed peek-window openings (y=58..78, z=cz-7..cz+7)
  for (const sx of [xL + 1, xR - 1]) {
    g.box(sx - 1, dadoTop + 2, zB + 3, sx + 1, eaveY - 2, zF - 3, P.limeZY, 'ashlar');
    // Clear window opening cleanly after stamping infill
    g.clearBox(sx - 2, 58, cz - 7, sx + 2, 78, cz + 7);
    // Timber window frame sill, lintel, jambs & cross-mullion bars
    g.box(sx - 2, 56, cz - 9, sx + 2, 57, cz + 9, P.oakDarkZY, 'timber');
    g.box(sx - 2, 79, cz - 9, sx + 2, 80, cz + 9, P.oakDarkZY, 'timber');
    g.box(sx - 2, 58, cz - 9, sx + 2, 78, cz - 8, P.oakDarkZY, 'timber');
    g.box(sx - 2, 58, cz + 8, sx + 2, 78, cz + 9, P.oakDarkZY, 'timber');
    // Slim wrought-iron security bars inside open peek-window
    g.box(sx, 58, cz - 2, sx, 78, cz - 2, P.iron, 'iron');
    g.box(sx, 58, cz + 2, sx, 78, cz + 2, P.iron, 'iron');
    g.box(sx, 68, cz - 8, sx, 68, cz + 8, P.iron, 'iron');
  }

  // Interior watchman fold-down bench & mounted heraldic shield on rear wall
  g.box(cx - 12, 24, zB + 4, cx + 12, 26, zB + 14, P.oakXZ, 'timber');
  g.box(cx - 10, 10, zB + 10, cx - 8, 24, zB + 12, P.oakDarkXY, 'timber');
  g.box(cx + 8, 10, zB + 10, cx + 10, 24, zB + 12, P.oakDarkXY, 'timber');
  // Small heraldic town watch shield hanging inside rear wall
  for (let dy = -6; dy <= 6; dy += 1) {
    const hw = dy < 0 ? Math.max(1, Math.round(5.5 * (1 + dy / 7))) : 5;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isEdge = Math.abs(dx) === hw || dy === 6;
      const isCross = dx === 0 || dy === 1;
      setSafe(g, cx + dx, 64 + dy, zB + 4, isEdge ? P.brass : (isCross ? P.goldTrim : P.navyCloth), isEdge ? 'brass' : 'fabric');
    }
  }
  setSafe(g, cx, 65, zB + 5, P.brassBright, 'brass');

  // --- Steep pitched blue-grey slate roof (y=90..124, ridge along Z) ---
  const roofOverX = 8;
  const roofOverZ = 7;
  // Upper eave wall-plates supporting rafters
  g.box(xL - 3, eaveY - 2, zB - 3, xR + 3, eaveY + 1, zF + 3, P.oakDarkXY, 'timber');
  // Gable triangle infill front & rear (x-varying height, leaving roof slope shells crisp!)
  const peakY = 121;
  for (let y = eaveY + 1; y <= peakY - 2; y += 1) {
    const t = (y - (eaveY + 1)) / (peakY - 2 - (eaveY + 1));
    const hw = Math.max(1, Math.round(23 * (1 - t)));
    // Front & rear gable pediments
    g.box(cx - hw, y, zB + 1, cx + hw, y, zB + 3, P.limeXY, 'ashlar');
    g.box(cx - hw, y, zF - 3, cx + hw, y, zF - 1, P.limeXY, 'ashlar');
    // Vertical king-post & trim along front gable
    if (hw >= 3) {
      g.box(cx - 1, y, zF, cx + 1, y, zF, P.oakDarkXY, 'timber');
    }
  }
  // Small circular brass town-watch emblem medallion in front gable pediment
  drawCap(g, cx, 102, zF, 3.0, P.oakDarkXY, 'timber');
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx, dy) <= 3.1) {
        setSafe(g, cx + dx, 102 + dy, zF + 1, Math.hypot(dx, dy) > 2.1 ? P.brass : P.navyCloth, Math.hypot(dx, dy) > 2.1 ? 'brass' : 'fabric');
      }
    }
  }
  setSafe(g, cx, 102, zF + 2, P.brassBright, 'brass');

  // Coursed pitched slate roof slabs + exposed dark rafter tails under eaves
  for (let rz = zB - roofOverZ; rz <= zF + roofOverZ; rz += 1) {
    const isRafter = (rz - zB) % 10 === 0;
    for (let s = 0; s <= 31; s += 1) {
      const t = s / 31;
      const rxOff = Math.round(t * (23 + roofOverX));
      const ry = Math.round(peakY - t * (peakY - (eaveY - 2)));
      for (const side of [-1, 1]) {
        const px = cx + side * rxOff;
        const isCourse = Math.floor(s / 4) % 2 === 0;
        const slateFn = isCourse ? P.slateXY : P.slateDark;
        // 3-voxel thick pitched roof shell so ridge/eaves look solid from every angle
        setSafe(g, px, ry, rz, slateFn, 'tile');
        setSafe(g, px, ry - 1, rz, slateFn, 'tile');
        setSafe(g, px, ry - 2, rz, isRafter ? P.oakDarkZY : P.slateDark, isRafter ? 'timber' : 'tile');
      }
    }
  }
  // Ridge cresting cap & pointed forged-iron + brass spire finial (~3.20m -> y=128)
  g.box(cx - 2, peakY, zB - roofOverZ, cx + 2, peakY + 2, zF + roofOverZ, P.slateDark, 'tile');
  g.box(cx - 1, peakY + 2, cz - 1, cx + 1, peakY + 4, cz + 1, P.brass, 'brass');
  drawBeam(g, [cx, peakY + 3, cz], [cx, peakY + 8, cz], 0.9, 0.45, P.brassBright, 'brass');
  setSafe(g, cx, peakY + 9, cz, P.brassBright, 'brass');
  // Small iron cross-accent on finial
  g.box(cx - 2, peakY + 6, cz, cx + 2, peakY + 6, cz, P.iron, 'iron');

  // --- Overhanging brass raid-alarm bell & pull-chain cantilevered on +X side ---
  const bAnchorX = xR;
  const bCenterX = xR + 14;
  const bZ = cz + 8;
  // Heavy oak gallows beam & angled knee brace projecting past eaves
  g.box(bAnchorX - 2, 92, bZ - 2, bCenterX + 4, 96, bZ + 2, P.oakDarkXY, 'timber');
  g.box(bCenterX + 4, 92, bZ - 2, bCenterX + 4, 96, bZ + 2, P.endgrain, 'endgrain');
  drawBeam(g, [bAnchorX + 1, 76, bZ], [bCenterX - 1, 92, bZ], 1.4, 1.3, P.oakDarkXY, 'timber');
  // Forged iron strap binding beam to wall post & hanging saddle
  g.box(bAnchorX + 1, 91, bZ - 3, bAnchorX + 4, 97, bZ + 3, P.iron, 'iron');
  g.box(bCenterX - 2, 91, bZ - 3, bCenterX + 2, 97, bZ + 3, P.iron, 'iron');
  // Short iron hanger bar dropping from beam to bell crown
  g.box(bCenterX - 1, 86, bZ - 1, bCenterX + 1, 91, bZ + 1, P.ironDark, 'iron');
  // Oak bell yoke crossbar
  g.box(bCenterX - 4, 86, bZ - 2, bCenterX + 4, 88, bZ + 2, P.oakXY, 'timber');
  // Flared cast-brass raid-alarm bell (hollow lower skirt + raised sound-bow bands!)
  for (let dy = 0; dy <= 13; dy += 1) {
    const t = dy / 13;
    const r = 2.0 + Math.pow(t, 1.35) * 4.8;
    const y = 85 - dy;
    const ir = Math.ceil(r + 0.5);
    const isBand = dy === 3 || dy === 9 || dy === 12 || dy === 13;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (dy <= 2 ? d <= r : (d >= r - 1.35 && d <= r + 0.1)) {
          setSafe(g, bCenterX + dx, y, bZ + dz, isBand ? P.brassBright : P.brass, 'brass');
        }
      }
    }
  }
  // Iron clapper suspended straight down center of bell
  drawBeam(g, [bCenterX, 83, bZ], [bCenterX, 70, bZ], 0.65, 0.9, P.ironDark, 'iron');
  drawCap(g, bCenterX, 70, bZ, 1.1, P.iron, 'iron');

  // Pull-lever arm extending from yoke + vertical 6-connected pull-chain welded to guide cleat
  drawBeam(g, [bCenterX - 3, 87, bZ + 2], [bCenterX - 10, 87, bZ + 10], 0.8, 0.7, P.iron, 'iron');
  drawChain(g, [bCenterX - 10, 87, bZ + 10], [xR + 2, 46, zF + 1], 0, P.brass, 'brass');
  // Wall guide bracket ring welding pull-chain firmly to sentry corner post
  g.box(xR, 48, zF - 1, xR + 3, 49, zF + 2, P.iron, 'iron');
  // Brass pull-handle ring at chest height
  drawCap(g, xR + 2, 45, zF + 1, 1.4, P.brassBright, 'brass');

  // --- Mounted exterior halberd rack holding 2 gleaming halberds (right flank -Z..+Z) ---
  const hrX = xR + 2;
  // Stone-trimmed iron drip tray seated on plinth pad (y=2..5)
  g.box(hrX - 1, 2, zB + 4, hrX + 5, 5, zB + 19, P.ironDark, 'iron');
  // Upper & lower oak retention bracket bars mounted solidly to side wall
  g.box(xR, 28, zB + 4, hrX + 4, 30, zB + 19, P.oakDarkZY, 'timber');
  g.box(xR, 54, zB + 4, hrX + 4, 56, zB + 19, P.oakDarkZY, 'timber');
  for (const hz of [zB + 8, zB + 15]) {
    // Ash wood pole shaft seated directly into drip tray y=5..86
    g.box(hrX + 2, 5, hz, hrX + 3, 86, hz, P.oakXY, 'timber');
    // Iron ferrule collar below blade
    g.box(hrX + 1, 68, hz - 1, hrX + 4, 70, hz + 1, P.iron, 'iron');
    // Forged steel halberd head: top thrust spike + curved axe blade (+Z/-Z) + rear hook
    drawBeam(g, [hrX + 2, 71, hz], [hrX + 2, 88, hz], 0.85, 0.4, P.steel, 'forged_metal');
    // Axe crescent blade projecting along +Z
    for (let dy = 0; dy <= 10; dy += 1) {
      const bladeW = 1 + Math.round(Math.sin((dy / 10) * Math.PI) * 3.5);
      for (let dz = 1; dz <= bladeW; dz += 1) {
        setSafe(g, hrX + 2, 71 + dy, hz + dz, dz === bladeW ? P.steel : P.pewter, 'forged_metal');
      }
    }
    // Rear armor-piercing beak fluke projecting along -Z
    drawBeam(g, [hrX + 2, 76, hz - 1], [hrX + 2, 74, hz - 4], 0.65, 0.4, P.steel, 'forged_metal');
  }

  // --- Warm brass watch-lantern mounted on left front corner post ---
  const lArmX = xL - 9;
  const lArmZ = zF + 4;
  drawBeam(g, [xL + 1, 74, zF - 1], [lArmX, 78, lArmZ], 0.9, 0.8, P.iron, 'iron');
  drawBeam(g, [xL + 1, 67, zF - 1], [lArmX + 4, 75, lArmZ - 2], 0.75, 0.7, P.iron, 'iron');
  drawChain(g, [lArmX, 78, lArmZ], [lArmX, 72, lArmZ], 0, P.iron, 'iron');
  drawHangingLantern(g, lArmX, 71, lArmZ, 9, 2.8, P.brass, 'brass', P.warmGlow, P.lanternGlass);

  return finishVignette(id, g, ctx);
}

/**
 * 5. `cvig_market_canvas_rain_shelter_awning` (~4.6m x 3.2m x 3.1m)
 * Sturdy four-post braced oak rain-shelter pergola topped with pitched ochre-and-cream
 * striped waterproof canvas awning, dry stone curb benches & hanging storm lanterns.
 */
export function buildMarketCanvasRainShelterAwning(ctx = {}) {
  const id = 'cvig_market_canvas_rain_shelter_awning';
  const VS = 0.025;
  const g = makeCivicGrid(192, 132, 136, VS, [
    'ashlar', 'stone', 'timber', 'endgrain', 'fabric', 'silk', 'thatch', 'iron', 'brass', 'glass', 'emissive_rune',
  ]);
  const P = makeCivicPalettes();
  const cx = 96;
  const cz = 68;

  // Grounded elevated dry-flagstone shelter pad (~4.55m x 3.15m, y=0..4)
  drawRectPad(g, cx - 90, cz - 62, cx + 90, cz + 62, 4, P.limeXZ, 'ashlar', P.graniteXZ, 'stone', {
    cornerR: 8,
    curbW: 5,
  });
  // Slight rainwater runnel edge groove detail along front/rear curb corners
  for (const sx of [-78, 78]) {
    for (const sz of [-60, 60]) {
      g.box(cx + sx - 1, 4, cz + sz - 2, cx + sx + 1, 4, cz + sz + 2, P.graniteDark, 'stone');
    }
  }

  // --- Four heavy corner oak pergola posts on chamfered stone plinth footings ---
  const pXOff = 74;
  const pZOff = 47;
  const eaveY = 89;
  const ridgeY = 120;
  const postCoords = [
    [cx - pXOff, cz - pZOff],
    [cx + pXOff, cz - pZOff],
    [cx - pXOff, cz + pZOff],
    [cx + pXOff, cz + pZOff],
  ];

  for (const [px, pz] of postCoords) {
    // Chamfered stone plinth base lifting oak clear of rain splash (y=5..16)
    g.box(px - 6, 5, pz - 6, px + 6, 9, pz + 6, P.graniteXY, 'stone');
    g.box(px - 5, 10, pz - 5, px + 5, 15, pz + 5, P.limeTrim, 'ashlar');
    g.box(px - 4, 16, pz - 4, px + 4, 16, pz + 4, P.graniteDark, 'stone');
    // Heavy squared oak post (y=17..eaveY)
    g.box(px - 3, 17, pz - 3, px + 3, eaveY, pz + 3, P.oakXY, 'timber');
    // Forged-iron collar straps & cleats for awning rope tie-downs
    g.box(px - 4, 22, pz - 4, px + 4, 24, pz + 4, P.iron, 'iron');
    g.box(px - 4, 62, pz - 4, px + 4, 63, pz + 4, P.iron, 'iron');
    g.box(px - 4, eaveY - 4, pz - 4, px + 4, eaveY - 2, pz + 4, P.iron, 'iron');
    // Brass rope cleat peg outward on post corner
    const ox = px < cx ? -5 : 5;
    g.box(px + ox, 59, pz - 1, px + (ox > 0 ? ox : ox), 61, pz + 1, P.brass, 'brass');
  }

  // Longitudinal eaves beams (front + rear) stepped strictly beneath canopy underside (<= eaveY - 2)
  g.box(cx - pXOff - 10, eaveY - 5, cz - pZOff - 3, cx + pXOff + 10, eaveY, cz - pZOff + 3, P.oakDarkXY, 'timber');
  g.box(cx - pXOff - 10, eaveY - 5, cz + pZOff - 3, cx + pXOff + 10, eaveY, cz + pZOff + 3, P.oakDarkXY, 'timber');
  g.box(cx - pXOff - 10, eaveY - 5, cz - pZOff - 2, cx - pXOff - 10, eaveY, cz - pZOff + 2, P.endgrain, 'endgrain');
  g.box(cx + pXOff + 10, eaveY - 5, cz - pZOff - 2, cx + pXOff + 10, eaveY, cz - pZOff + 2, P.endgrain, 'endgrain');

  // Heavy cross tie-beams tucked cleanly within post span (never poking past sloped canvas roof!)
  for (const bx of [cx - pXOff, cx, cx + pXOff]) {
    g.box(bx - 3, eaveY - 5, cz - pZOff - 3, bx + 3, eaveY, cz + pZOff + 3, P.oakDarkZY, 'timber');
    // King-post truss rising from tie-beam center to ridge beam
    g.box(bx - 2, eaveY, cz - 2, bx + 2, ridgeY - 1, cz + 2, P.oakXY, 'timber');
    // Diagonal truss struts from king-post base to mid-rafters
    drawBeam(g, [bx, eaveY + 1, cz], [bx, eaveY + 15, cz - 24], 1.5, 1.3, P.oakDarkZY, 'timber');
    drawBeam(g, [bx, eaveY + 1, cz], [bx, eaveY + 15, cz + 24], 1.5, 1.3, P.oakDarkZY, 'timber');
  }
  // Center ridge beam running full shelter length with end overhangs & brass caps
  g.box(cx - pXOff - 14, ridgeY - 4, cz - 3, cx + pXOff + 14, ridgeY + 1, cz + 3, P.oakDarkXY, 'timber');
  for (const sx of [-1, 1]) {
    const rx = cx + sx * (pXOff + 14);
    g.box(rx, ridgeY - 3, cz - 2, rx, ridgeY, cz + 2, P.endgrain, 'endgrain');
    drawCap(g, rx, ridgeY + 3, cz, 2.2, P.brass, 'brass');
    setSafe(g, rx, ridgeY + 4, cz, P.brassBright, 'brass');
  }

  // Diagonal mortised knee braces at ALL four corner posts (both X and Z axes!)
  for (const [px, pz] of postCoords) {
    const dx = px < cx ? 1 : -1;
    const dz = pz < cz ? 1 : -1;
    drawBeam(g, [px, eaveY - 20, pz], [px + dx * 20, eaveY - 1, pz], 2.0, 1.8, P.oakDarkXY, 'timber');
    drawBeam(g, [px, eaveY - 20, pz], [px, eaveY - 1, pz + dz * 18], 2.0, 1.8, P.oakDarkZY, 'timber');
    // Iron bolt studs at knee-brace joints
    setSafe(g, px + dx * 18, eaveY - 1, pz + dz * 3, P.iron, 'iron');
    setSafe(g, px + dx * 3, eaveY - 18, pz + dz * 3, P.iron, 'iron');
  }

  // Exposed intermediate rafters sloping cleanly under the canvas awning
  const rafterXs = [cx - 74, cx - 37, cx, cx + 37, cx + 74];
  const awHalfX = pXOff + 16; // ~90 -> 4.50m
  const awHalfZ = pZOff + 14; // ~61 -> 3.05m
  const canvasY = (x, absZ) => {
    const tz = absZ / awHalfZ;
    // Slight natural cloth sag between rafters spaced 37 voxels apart (always clearing beam tops!)
    const spanU = ((x - (cx - 74)) % 37 + 37) % 37 / 37;
    const sag = (Math.abs(x - cx) <= 74) ? Math.sin(spanU * Math.PI) * 1.4 : 0.35;
    return ridgeY + 4 - tz * (ridgeY + 4 - (eaveY - 1)) - sag;
  };
  for (const rx of rafterXs) {
    drawBeam(g, [rx, ridgeY - 2, cz], [rx, eaveY - 6, cz - awHalfZ + 4], 1.35, 1.15, P.oakZY, 'timber');
    drawBeam(g, [rx, ridgeY - 2, cz], [rx, eaveY - 6, cz + awHalfZ - 4], 1.35, 1.15, P.oakZY, 'timber');
  }

  // --- Pitched ochre-and-cream striped waterproof canvas awning with scalloped valance ---
  const stripeW = 15;
  for (let x = cx - awHalfX; x <= cx + awHalfX; x += 1) {
    const stripeIdx = Math.floor((x - (cx - awHalfX)) / stripeW);
    const isOchre = (stripeIdx & 1) === 0;
    const isSeam = (x - (cx - awHalfX)) % stripeW === 0;
    const topCol = isSeam ? P.ropeDark : (isOchre ? P.ochreCanvas : P.creamCanvas);
    const underCol = isOchre ? P.ochreDark : P.creamShade;
    const topMat = isSeam ? 'thatch' : 'fabric';

    for (let z = cz - awHalfZ; z <= cz + awHalfZ; z += 1) {
      const absZ = Math.abs(z - cz);
      const gy = Math.round(canvasY(x, absZ));
      // 2-voxel thick waterproof waxed canvas membrane
      setSafe(g, x, gy, z, topCol, topMat);
      setSafe(g, x, gy - 1, z, underCol, 'fabric');
      // Ridge waterproof cap strip & hemp rope lashing ridge knots
      if (absZ <= 2) {
        setSafe(g, x, gy + 1, z, absZ === 0 && (x % 12 === 0) ? P.rope : P.ochreDark, absZ === 0 && (x % 12 === 0) ? 'thatch' : 'fabric');
      }
    }

    // Scalloped front & rear hanging awning valances (5-6 vox drop, clear headroom!)
    const scallop = Math.round(Math.sin(((x - (cx - awHalfX)) % stripeW) / stripeW * Math.PI) * 3.0);
    const valDrop = 4 + scallop;
    for (const sz of [cz - awHalfZ, cz + awHalfZ]) {
      const eaveGy = Math.round(canvasY(x, awHalfZ));
      for (let d = 0; d <= valDrop; d += 1) {
        const isTrim = d === valDrop;
        setSafe(
          g,
          x,
          eaveGy - d,
          sz,
          isTrim ? P.goldTrim : (isOchre ? P.ochreCanvas : P.creamCanvas),
          isTrim ? 'silk' : 'fabric'
        );
      }
      // Small brass grommet ring at each stripe peak
      if ((x - (cx - awHalfX)) % stripeW === Math.floor(stripeW * 0.5)) {
        setSafe(g, x, eaveGy - 2, sz + (sz > cz ? 1 : -1), P.brassBright, 'brass');
      }
    }
  }

  // Hemp corner tie-down ropes connecting awning grommet corners firmly to post cleats
  for (const [px, pz] of postCoords) {
    const sx = px < cx ? -1 : 1;
    const sz = pz < cz ? -1 : 1;
    const awCornerX = px + sx * 10;
    const awCornerZ = pz + sz * 12;
    const awCornerY = Math.round(canvasY(awCornerX, awHalfZ)) - 1;
    drawBeam(g, [awCornerX, awCornerY, awCornerZ], [px + sx * 5, 60, pz], 0.55, 0.55, P.rope, 'thatch');
  }

  // --- Twin dry carved limestone curb benches with weathered-oak seat planks ---
  // Tucked along -X and +X interior flanks leaving wide center standing room for rain crowds!
  for (const side of [-1, 1]) {
    const bx = cx + side * 56;
    // Carved stone pedestal supports grounded at y=5..19
    for (const lz of [cz - 24, cz, cz + 24]) {
      g.box(bx - 6, 5, lz - 3, bx + 6, 7, lz + 3, P.graniteDark, 'stone');
      g.box(bx - 5, 8, lz - 2, bx + 5, 17, lz + 2, P.limeZY, 'ashlar');
    }
    // Molded dry stone seat slab (y=18..19)
    g.box(bx - 7, 18, cz - 30, bx + 7, 19, cz + 30, P.limeTrim, 'ashlar');
    // Warm bolted oak comfort seat planks on top (y=20)
    g.box(bx - 6, 20, cz - 29, bx - 1, 20, cz + 29, P.oakXZ, 'timber');
    g.box(bx + 1, 20, cz - 29, bx + 6, 20, cz + 29, P.oakLightXZ, 'timber');
    for (const lz of [cz - 24, cz + 24]) {
      setSafe(g, bx - 4, 21, lz, P.iron, 'iron');
      setSafe(g, bx + 4, 21, lz, P.iron, 'iron');
    }
  }

  // --- Twin warm hanging storm lanterns lowered cleanly below awning valance ---
  for (const lx of [cx - 34, cx + 34]) {
    drawChain(g, [lx, ridgeY - 4, cz], [lx, ridgeY - 34, cz], 0, P.iron, 'iron');
    drawHangingLantern(g, lx, ridgeY - 35, cz, 10, 2.8, P.brass, 'brass', P.warmGlow, P.lanternGlass);
  }

  return finishVignette(id, g, ctx);
}

/**
 * 6. `cvig_caravan_waypost_hitching_rail` (~3.8m x 1.6m x 2.6m)
 * Stout bolted oak horse-hitching rail with dry glazed watering trough, hay bale,
 * coiled lead-rope & carved multi-directional kingdom road signpost.
 */
export function buildCaravanWaypostHitchingRail(ctx = {}) {
  const id = 'cvig_caravan_waypost_hitching_rail';
  const VS = 0.025;
  const g = makeCivicGrid(164, 112, 76, VS, [
    'timber', 'endgrain', 'ashlar', 'stone', 'glaze', 'thatch', 'iron', 'brass', 'plaster', 'soil', 'glass', 'emissive_rune',
  ]);
  const P = makeCivicPalettes();
  const cx = 82;
  const cz = 38;

  // Grounded roadside gravel/cobble verge pad (~3.75m x 1.55m, y=0..1)
  drawRectPad(g, cx - 75, cz - 31, cx + 75, cz + 31, 1, P.soil, 'soil', P.cobbleXZ, 'stone', {
    cornerR: 8,
    curbW: 6,
  });
  // Dressed flagstone path strip beneath hitching rail & signpost base
  g.box(cx - 66, 1, cz - 20, cx + 66, 1, cz + 4, P.cobbleXZ, 'ashlar');
  // Subtle mossy/grassy verge pebbles
  for (let i = 0; i < 18; i += 1) {
    const px = cx - 68 + Math.floor(hash2(i, 3, 21) * 136);
    const pz = cz + (i % 2 === 0 ? 22 : -22) + Math.floor((hash2(i, 7, 29) - 0.5) * 6);
    setSafe(g, px, 2, pz, P.graniteDark, 'stone');
  }

  // --- Stout bolted oak horse-hitching rail (left/center zone) ---
  const postXs = [cx - 58, cx - 14, cx + 30];
  const rZ = cz - 14;

  for (const px of postXs) {
    // Chamfered dressed stone anchor collar socket (y=2..9)
    g.box(px - 5, 2, rZ - 5, px + 5, 6, rZ + 5, P.graniteXY, 'stone');
    g.box(px - 4, 7, rZ - 4, px + 4, 9, rZ + 4, P.limeTrim, 'ashlar');
    // Stout squared oak post (y=10..42 -> ~1.05m)
    g.box(px - 3, 10, rZ - 3, px + 3, 42, rZ + 3, P.oakXY, 'timber');
    // Endgrain beveled pyramid post cap
    g.box(px - 2, 43, rZ - 2, px + 2, 43, rZ + 2, P.endgrain, 'endgrain');
    g.box(px - 1, 44, rZ - 1, px + 1, 44, rZ + 1, P.oakDarkXY, 'timber');
    // Forged-iron collar strap band
    g.box(px - 4, 15, rZ - 4, px + 4, 16, rZ + 4, P.iron, 'iron');
  }
  // Twin stout horizontal oak cross-rails spanning the 3 posts
  for (const ry of [24, 37]) {
    g.box(cx - 64, ry, rZ - 2, cx + 35, ry + 3, rZ + 2, P.oakDarkXY, 'timber');
    g.box(cx - 64, ry, rZ - 2, cx - 64, ry + 3, rZ + 2, P.endgrain, 'endgrain');
    g.box(cx + 35, ry, rZ - 2, cx + 35, ry + 3, rZ + 2, P.endgrain, 'endgrain');
    // Forged-iron bolted strap plates at each post intersection
    for (const px of postXs) {
      g.box(px - 4, ry - 1, rZ - 3, px + 4, ry + 4, rZ + 3, P.iron, 'iron');
      setSafe(g, px, ry + 1, rZ + 4, P.brass, 'brass');
      setSafe(g, px, ry + 2, rZ - 4, P.brass, 'brass');
    }
  }
  // Three forged-iron hitching rings welded solidly along front face of upper rail (strict 6-connected)
  for (const hx of [cx - 42, cx - 28, cx + 8]) {
    g.box(hx - 1, 38, rZ + 3, hx + 1, 39, rZ + 4, P.ironDark, 'iron');
    setSafe(g, hx - 2, 38, rZ + 4, P.iron, 'iron');
    setSafe(g, hx + 2, 38, rZ + 4, P.iron, 'iron');
    setSafe(g, hx - 2, 37, rZ + 4, P.iron, 'iron');
    setSafe(g, hx + 2, 37, rZ + 4, P.iron, 'iron');
    setSafe(g, hx - 2, 36, rZ + 4, P.iron, 'iron');
    setSafe(g, hx + 2, 36, rZ + 4, P.iron, 'iron');
    setSafe(g, hx - 2, 35, rZ + 4, P.iron, 'iron');
    setSafe(g, hx + 2, 35, rZ + 4, P.iron, 'iron');
    g.box(hx - 2, 34, rZ + 4, hx + 2, 34, rZ + 4, P.iron, 'iron');
  }

  // --- Dry glazed ceramic-lined horse watering trough (ZERO static water!) ---
  // Positioned forward of the hitching rail (x=cx-54..cx+14, z=cz+2..cz+25, y=2..23)
  const trX0 = cx - 54;
  const trX1 = cx + 14;
  const trZ0 = cz + 2;
  const trZ1 = cz + 25;
  // Twin stone cradle chock blocks grounding trough at y=2..5
  g.box(trX0 + 6, 2, trZ0 + 1, trX0 + 15, 5, trZ1 - 1, P.graniteXY, 'stone');
  g.box(trX1 - 15, 2, trZ0 + 1, trX1 - 6, 5, trZ1 - 1, P.graniteXY, 'stone');
  // Thick carved limestone trough floor & outer shell (y=6..21)
  g.box(trX0, 6, trZ0, trX1, 9, trZ1, P.limeXY, 'ashlar');
  // Outer thick walls (4 voxels thick) & glazed slate-blue dry inner basin lining!
  for (let y = 10; y <= 21; y += 1) {
    for (let z = trZ0; z <= trZ1; z += 1) {
      for (let x = trX0; x <= trX1; x += 1) {
        const edgeDist = Math.min(x - trX0, trX1 - x, z - trZ0, trZ1 - z);
        if (edgeDist <= 3) {
          const isInner = edgeDist === 3;
          setSafe(g, x, y, z, isInner ? (y % 3 === 0 ? P.ceramicSlateDark : P.ceramicSlate) : P.limeXY, isInner ? 'glaze' : 'ashlar');
        }
      }
    }
  }
  // Glazed dry floor tiles inside cavity (y=10) + recessed iron drain plug
  for (let z = trZ0 + 4; z <= trZ1 - 4; z += 1) {
    for (let x = trX0 + 4; x <= trX1 - 4; x += 1) {
      const checker = ((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0;
      setSafe(g, x, 10, z, checker ? P.ceramicSlate : P.ceramicSlateDark, 'glaze');
    }
  }
  drawCap(g, Math.round((trX0 + trX1) * 0.5), 10, Math.round((trZ0 + trZ1) * 0.5), 1.6, P.ironDark, 'iron');
  // Beveled overhanging limestone coping rim (y=22) + iron tension bands wrapping trough
  g.box(trX0 - 1, 22, trZ0 - 1, trX1 + 1, 22, trZ0 + 3, P.limeTrim, 'ashlar');
  g.box(trX0 - 1, 22, trZ1 - 3, trX1 + 1, 22, trZ1 + 1, P.limeTrim, 'ashlar');
  g.box(trX0 - 1, 22, trZ0 - 1, trX0 + 3, 22, trZ1 + 1, P.limeTrim, 'ashlar');
  g.box(trX1 - 3, 22, trZ0 - 1, trX1 + 1, 22, trZ1 + 1, P.limeTrim, 'ashlar');
  for (const bx of [trX0 + 14, trX1 - 14]) {
    g.box(bx - 1, 7, trZ0 - 1, bx + 1, 21, trZ0 - 1, P.iron, 'iron');
    g.box(bx - 1, 7, trZ1 + 1, bx + 1, 21, trZ1 + 1, P.iron, 'iron');
    g.box(bx - 1, 6, trZ0 - 1, bx + 1, 6, trZ1 + 1, P.ironDark, 'iron');
  }

  // --- Banded golden hay bale stacked cleanly next to trough & signpost ---
  const hbX0 = cx + 22;
  const hbX1 = cx + 48;
  const hbZ0 = cz + 3;
  const hbZ1 = cz + 22;
  for (let y = 2; y <= 20; y += 1) {
    for (let z = hbZ0; z <= hbZ1; z += 1) {
      for (let x = hbX0; x <= hbX1; x += 1) {
        const isEdge = x === hbX0 || x === hbX1 || z === hbZ0 || z === hbZ1 || y === 20;
        const jitter = isEdge && hash2(x * 3 + y, z * 5 + y, 88) > 0.88;
        if (jitter && y < 19) continue; // natural tufted straw edge
        const isBand = x === hbX0 + 7 || x === hbX1 - 7;
        setSafe(g, x, y, z, isBand ? P.ropeDark : (y === 20 ? P.hay : P.hayXY), 'thatch');
      }
    }
  }
  // Sparse loose straw wisps seated on ground pad right beside bale
  for (let i = 0; i < 9; i += 1) {
    const sx = hbX0 - 2 + Math.floor(hash2(i, 1, 61) * 30);
    const sz = hbZ1 + 1 + Math.floor(hash2(i, 2, 63) * 3);
    setSafe(g, sx, 2, sz, P.hay, 'thatch');
    setSafe(g, sx + 1, 2, sz, P.hay, 'thatch');
  }

  // --- Coiled hemp lead-rope draped clearly across front-left hitching post + ground coil ---
  const rpX = cx - 58;
  for (let loop = 0; loop < 3; loop += 1) {
    const drop = 15 + loop * 2.5;
    const rad = 2.4 + loop * 0.45;
    drawBeam(g, [rpX, 41, rZ + 2], [rpX - 2 - loop, 30, rZ + 4 + loop], 0.8, 0.8, P.rope, 'thatch', { bendY: 1.5 });
    drawBeam(g, [rpX - 2 - loop, 30, rZ + 4 + loop], [rpX + 1, 41 - drop, rZ + 4], 0.75, 0.75, P.rope, 'thatch', { bendZ: rad * 0.6 });
    drawBeam(g, [rpX + 1, 41 - drop, rZ + 4], [rpX, 41, rZ + 2], 0.75, 0.75, P.rope, 'thatch');
  }
  // Tidy flat coiled lead-rope sitting atop the cobbles near front-left of trough
  const cX = cx - 64;
  const cZ = cz + 14;
  for (let turn = 0; turn < 3; turn += 1) {
    const rr = 2.2 + turn * 1.4;
    const segs = 20;
    for (let s = 0; s < segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      setSafe(g, Math.round(cX + Math.cos(a) * rr), 2, Math.round(cZ + Math.sin(a) * rr), P.rope, 'thatch');
      if (turn < 2) setSafe(g, Math.round(cX + Math.cos(a) * rr), 3, Math.round(cZ + Math.sin(a) * rr), P.rope, 'thatch');
    }
  }
  // Bridge center of rope coil so it sits solidly
  drawCap(g, cX, 2, cZ, 2.2, P.ropeDark, 'thatch');

  // --- Carved multi-directional kingdom road signpost (right end, rising to ~2.60m!) ---
  const spX = cx + 57;
  const spZ = cz - 10;
  // Mossy dressed stone milestone plinth (y=2..14)
  g.box(spX - 7, 2, spZ - 7, spX + 7, 7, spZ + 7, P.graniteXY, 'stone');
  g.box(spX - 6, 8, spZ - 6, spX + 6, 13, spZ + 6, P.limeXY, 'ashlar');
  g.box(spX - 5, 14, spZ - 5, spX + 5, 14, spZ + 5, P.limeTrim, 'ashlar');
  // Stout chamfered oak milestone post (y=15..98 -> ~2.48m + finial -> 2.60m)
  g.box(spX - 3, 15, spZ - 3, spX + 3, 98, spZ + 3, P.oakDarkXY, 'timber');
  for (const cy of [24, 52, 92]) {
    g.box(spX - 4, cy, spZ - 4, spX + 4, cy + 1, spZ + 4, P.iron, 'iron');
  }
  // Copper/brass pyramidal finial cap (y=99..104)
  for (let dy = 0; dy <= 3; dy += 1) {
    const r = 3 - dy;
    g.box(spX - r, 99 + dy, spZ - r, spX + r, 99 + dy, spZ + r, dy >= 2 ? P.brassBright : P.brass, 'brass');
  }
  setSafe(g, spX, 103, spZ, P.brassBright, 'brass');

  // Helper to sculpt crisp beveled arrow-pointed wooden signboard with painted parchment face & heraldic tip
  const drawSignArrow = (yBase, len, dirX, dirZ, tipCol, tipMat) => {
    const perpX = -dirZ;
    const perpZ = dirX;
    for (let u = 2; u <= len; u += 1) {
      const tipT = u > len - 6 ? (len - u) / 6 : 1;
      const halfH = Math.max(0, Math.round(3.4 * tipT));
      const bx = spX + dirX * u;
      const bz = spZ + dirZ * u;
      // Iron clamp collar where signboard bolts onto post
      if (u <= 4) {
        g.box(bx - 1, yBase - 4, bz - 1, bx + 1, yBase + 4, bz + 1, P.iron, 'iron');
      }
      for (let dy = -halfH; dy <= halfH; dy += 1) {
        const isBorder = Math.abs(dy) === halfH || u === len;
        const isTip = u > len - 6;
        // Core oak plank (2 vox thick perpendicular to arrow)
        setSafe(g, bx, yBase + dy, bz, isTip ? tipCol : (isBorder ? P.oakDarkXY : P.oakXY), isTip ? tipMat : 'timber');
        // Recessed painted cream parchment face & dark carved rune lettering dashes on both faces
        const isText = !isTip && !isBorder && Math.abs(dy) <= 1 && (u % 3 !== 0) && u >= 6 && u <= len - 8;
        const faceCol = isTip ? tipCol : (isBorder ? P.oakDarkXY : (isText ? P.ironDark : P.parchment));
        const faceMat = isTip ? tipMat : (isBorder ? 'timber' : (isText ? 'iron' : 'plaster'));
        setSafe(g, bx + perpX, yBase + dy, bz + perpZ, faceCol, faceMat);
        setSafe(g, bx - perpX, yBase + dy, bz - perpZ, faceCol, faceMat);
      }
    }
  };

  // Four staggered directional kingdom road arrows:
  drawSignArrow(86, 22, 1, 0, P.crimson, 'glaze');      // +X East: Morningstar Capital
  drawSignArrow(77, 25, -1, 0, P.navyCloth, 'glaze');   // -X West: Greyharbor Port
  drawSignArrow(68, 21, 0, 1, P.bronze, 'brass');       // +Z South: Copperanvil Holds
  drawSignArrow(59, 20, 0, -1, P.sageCloth, 'glaze');   // -Z North: Emerald Bough

  // Small iron scroll lantern arm mounted high on -X face of signpost lighting the signs
  drawBeam(g, [spX - 3, 94, spZ], [spX - 16, 98, spZ + 4], 0.85, 0.75, P.iron, 'iron');
  drawChain(g, [spX - 16, 98, spZ + 4], [spX - 16, 92, spZ + 4], 0, P.iron, 'iron');
  drawHangingLantern(g, spX - 16, 91, spZ + 4, 8, 2.3, P.ironDark, 'iron', P.warmGlow, P.lanternGlass);

  // Subtle brass milestone plaque inset on front of signpost stone plinth
  g.box(spX - 3, 9, spZ + 6, spX + 3, 12, spZ + 7, P.brass, 'brass');

  return finishVignette(id, g, ctx, {
    forbidStaticWater: true,
    fluidContainers: [
      {
        id: 'watering_trough_shell',
        kind: 'open_stone_trough',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: +((1.50 * 0.38 * 0.28) * 1000).toFixed(1),
        rimY: +(22 * VS).toFixed(4),
        material: 'glaze',
      },
    ],
  });
}

export const CIVIC_VIGNETTES_B_BUILDERS = Object.freeze({
  cvig_guard_patrol_bell_sentry_box: buildGuardPatrolBellSentryBox,
  cvig_market_canvas_rain_shelter_awning: buildMarketCanvasRainShelterAwning,
  cvig_caravan_waypost_hitching_rail: buildCaravanWaypostHitchingRail,
});
