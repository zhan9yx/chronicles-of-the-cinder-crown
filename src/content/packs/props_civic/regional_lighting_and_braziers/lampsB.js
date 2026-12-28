/**
 * @file src/content/packs/props_civic/regional_lighting_and_braziers/lampsB.js
 * Last 3 cultural outdoor streetlamps & brazier pillars for
 * `pack_regional_lighting_and_braziers`:
 *   4. lgt_frostgate_blueflame_torch_pillar  (marches_ironthorn, 6800K frost teal)
 *   5. lgt_desert_pierced_brass_lantern_post (amber_canyon_badlands, 2200K warm honey)
 *   6. lgt_drow_violet_crystal_sconce_pillar (underdark_mycelium_cavern, 9200K astral violet)
 *
 * Zero Three.js imports, zero matte_voxel fallbacks, zero static fluids,
 * open-barred cages so emissive_rune shines cleanly at LOD0 & LOD1,
 * strictly 6-connected (`rawPruned === 0`) and grounded at y === 0.
 */

import {
  boxSafe,
  drawBeam,
  drawCap,
  drawOctRing,
  drawOctSlab,
  drawPolyline,
  finishLamp,
  lerp,
  makeLampGrid,
  makeLampPalettes,
  setSafe,
} from './lampsA.js';

// ============================================================================
// 4. lgt_frostgate_blueflame_torch_pillar (~1.05m x 1.05m x 3.35m, vs = 0.025m)
//    Frost-draped octagonal granite pass bollard crowned with a forged-iron
//    wind-baffle basket burning signature Frostgate copper-salt blue-teal fire.
// ============================================================================
export function buildFrostgateBlueflameTorchPillar(ctx = {}) {
  const id = 'lgt_frostgate_blueflame_torch_pillar';
  const vs = 0.025;
  const mats = [
    'stone', 'ashlar', 'iron', 'forged_metal',
    'brass', 'snow', 'ice', 'emissive_rune',
  ];
  const g = makeLampGrid(44, 138, 44, vs, mats);
  const P = makeLampPalettes();
  const cx = 22;
  const cz = 22;

  // Heavy stepped octagonal alpine-granite pass bollard base grounded at y = 0..10
  drawOctSlab(g, cx, 0, 4, cz, 14, 14, 5, (x, y, z) => (y <= 1 ? P.alpineDark(x, y, z) : (y === 4 ? P.alpineXZ(x, y, z) : P.alpineXY(x, y, z))), 'stone');
  drawOctSlab(g, cx, 5, 10, cz, 12, 12, 4, P.alpineZY, 'ashlar');
  // Wind-drifted snow banks tucked across base ledges
  for (const [sx, sz, sr] of [
    [-10, 6, 3.8], [9, 8, 3.4], [-9, -9, 3.6], [10, -7, 3.2],
  ]) {
    drawCap(g, cx + sx, 5, cz + sz, sr, P.snowDrift, 'snow');
    drawCap(g, cx + sx, 6, cz + sz, sr * 0.62, P.snowShade, 'snow');
  }
  // Small ground-locked jagged frost crystals flanking plinth toes
  for (const [ix, iz, h] of [[-12, 2, 5], [11, -3, 4], [2, 12, 4]]) {
    drawBeam(g, [cx + ix, 0, cz + iz], [cx + ix * 0.85, h, cz + iz * 0.85], 1.5, 0.55, P.iceTint, 'ice');
  }

  // Tapered fortified octagonal granite bollard shaft (y = 11..75)
  for (let y = 11; y <= 75; y += 1) {
    const t = (y - 11) / 64;
    const r = Math.round(lerp(10.6, 7.6, t));
    const ch = Math.max(2, Math.round(r * 0.36));
    drawOctSlab(g, cx, y, y, cz, r, r, ch, (x, ay, z) => (Math.abs(x - cx) > r - 2 ? P.alpineZY(x, ay, z) : P.alpineXY(x, ay, z)), 'ashlar');
  }
  // Four forged-iron corner armor straps bolted up the bollard with verdigris-brass rivets
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let y = 12; y <= 74; y += 1) {
      const r = Math.round(lerp(10.6, 7.6, (y - 11) / 64));
      boxSafe(
        g,
        cx + dx * r - (dz !== 0 ? 1 : 0),
        y,
        cz + dz * r - (dx !== 0 ? 1 : 0),
        cx + dx * r + (dz !== 0 ? 1 : 0),
        y,
        cz + dz * r + (dx !== 0 ? 1 : 0),
        P.wroughtDark,
        'iron'
      );
      if (y % 12 === 6) {
        setSafe(g, cx + dx * (r + 1), y, cz + dz * (r + 1), P.verdigrisLight, 'brass');
      }
    }
    // Iron horizontal armor hoop collar bands
    if (dx === 1) {
      drawOctRing(g, cx, 26, cz, 10, 8, 4, 3, P.wroughtIron, 'forged_metal');
      drawOctRing(g, cx, 50, cz, 9, 7, 3, 2, P.wroughtIron, 'forged_metal');
    }
  }
  // Carved recessed directional chevron rune markers on cardinal bollard faces
  for (const s of [-1, 1]) {
    boxSafe(g, cx - 2, 34, cz + s * 9, cx + 2, 42, cz + s * 9, P.alpineDark, 'stone');
    setSafe(g, cx, 36, cz + s * 9, P.tealMid, 'emissive_rune');
    setSafe(g, cx, 37, cz + s * 9, P.tealCore, 'emissive_rune');
    setSafe(g, cx, 38, cz + s * 9, P.tealCore, 'emissive_rune');
    setSafe(g, cx - 1, 39, cz + s * 9, P.tealMid, 'emissive_rune');
    setSafe(g, cx + 1, 39, cz + s * 9, P.tealMid, 'emissive_rune');
    setSafe(g, cx, 40, cz + s * 9, P.tealEdge, 'emissive_rune');
  }

  // Stepped frost-draped shoulder cornice (y = 74..79) with hanging icicle teeth
  drawOctSlab(g, cx, 74, 77, cz, 11, 11, 4, P.alpineXZ, 'ashlar');
  drawOctSlab(g, cx, 78, 79, cz, 10, 10, 3, P.alpineDark, 'stone');
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      boxSafe(g, cx + sx * 6, 78, cz + sz * 6, cx + sx * 10, 80, cz + sz * 10, P.snowDrift, 'snow');
      setSafe(g, cx + sx * 9, 81, cz + sz * 9, P.snowShade, 'snow');
      // 6-connected hanging icicles tucked beneath cornice corners
      drawBeam(g, [cx + sx * 8, 74, cz + sz * 8], [cx + sx * 8, 67, cz + sz * 8], 1.0, 0.5, P.iceTint, 'ice');
    }
  }
  boxSafe(g, cx - 11, 78, cz + 1, cx - 9, 79, cz + 3, P.snowDrift, 'snow');
  boxSafe(g, cx + 9, 78, cz - 3, cx + 11, 79, cz - 1, P.snowDrift, 'snow');

  // Flared riveted forged-iron & verdigris copper-salt brazier bowl (y = 80..93)
  for (let y = 80; y <= 92; y += 1) {
    const t = (y - 80) / 12;
    const r = Math.round(lerp(6.5, 11.8, Math.pow(t, 0.85)));
    const ch = Math.max(2, Math.round(r * 0.35));
    const isCopperBand = y === 86 || y === 91;
    if (y < 89) {
      drawOctSlab(g, cx, y, y, cz, r, r, ch, isCopperBand ? P.verdigris : P.wroughtDark, isCopperBand ? 'brass' : 'iron');
    } else {
      // Hollow upper rim cradling glowing copper-salt coal bed
      drawOctRing(g, cx, y, cz, r, r - 2, ch, Math.max(1, ch - 1), isCopperBand ? P.verdigrisLight : P.wroughtIron, isCopperBand ? 'brass' : 'forged_metal');
    }
  }
  // Glowing blue-teal copper-salt coal bed seated solidly at y = 88..91
  drawOctSlab(g, cx, 89, 90, cz, 8, 8, 3, P.tealEdge, 'emissive_rune');
  drawOctSlab(g, cx, 91, 91, cz, 7, 7, 2, P.tealMid, 'emissive_rune');

  // 4 sweeping heavy forged-iron wind-baffle corner fins + 4 thinner upper vane arches
  // Wide open faces on all 4 cardinal directions so the blue-teal fire blazes unobstructed!
  const yBowlTop = 92;
  const yHoodBase = 117;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      drawPolyline(g, [
        [cx + sx * 8.2, yBowlTop, cz + sz * 8.2, 1.5],
        [cx + sx * 10.2, 100, cz + sz * 10.2, 1.35],
        [cx + sx * 10.4, 109, cz + sz * 10.4, 1.3],
        [cx + sx * 8.4, yHoodBase, cz + sz * 8.4, 1.3],
      ], P.wroughtDark, 'forged_metal');
      // Brass baffle rivets framing each iron rib
      setSafe(g, cx + sx * 11, 104, cz + sz * 10, P.verdigrisLight, 'brass');
      // Diagonal wind-deflector fin ears mounted outward on rib shoulders
      drawBeam(g, [cx + sx * 10, 99, cz + sz * 10], [cx + sx * 12, 107, cz + sz * 12], 0.9, 0.7, P.wroughtEdge, 'forged_metal');
    }
  }

  // Open crown ring + stepped iron storm-cap pagoda hood & northern spear finial (y = 116..134)
  drawOctRing(g, cx, yHoodBase, cz, 11, 7, 4, 2, P.wroughtIron, 'forged_metal');
  drawOctSlab(g, cx, 118, 119, cz, 12, 12, 4, P.wroughtDark, 'iron');
  drawOctSlab(g, cx, 120, 121, cz, 9, 9, 3, P.wroughtEdge, 'forged_metal');
  drawOctSlab(g, cx, 122, 123, cz, 6, 6, 2, P.verdigris, 'brass');
  drawOctSlab(g, cx, 124, 125, cz, 3, 3, 1, P.wroughtDark, 'iron');
  // Wind-dusted snow accents resting thickly on storm-cap shoulders (reads crisp at LOD0 & LOD1)
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    boxSafe(g, cx + sx * 8 - 2, 120, cz + sz * 8 - 2, cx + sx * 8 + 2, 121, cz + sz * 8 + 2, P.snowDrift, 'snow');
  }
  drawBeam(g, [cx, 125, cz], [cx, 134, cz], 1.35, 0.5, P.wroughtEdge, 'forged_metal');
  boxSafe(g, cx - 2, 129, cz - 1, cx + 2, 130, cz + 1, P.wroughtIron, 'forged_metal');

  // Roaring Frostgate copper-salt blue-teal fire tongues (thick multi-tone volume for LOD0 & LOD1!)
  for (let y = 92; y <= 115; y += 1) {
    const vt = (y - 92) / 23;
    const baseR = vt < 0.25
      ? lerp(5.4, 6.0, vt / 0.25)
      : lerp(6.0, 1.9, (vt - 0.25) / 0.75);
    const ir = Math.ceil(baseR + 1.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const tongue = Math.sin(ang * 4 + vt * 5.2) * (0.95 * vt);
        const swirl = Math.cos(vt * Math.PI * 2.2) * 0.55;
        const d = Math.hypot(dx - swirl, dz + swirl * 0.5);
        if (d <= baseR + tongue + 0.1) {
          const isCore = d <= baseR * 0.45 && vt <= 0.65;
          const isOuter = d >= baseR - 0.65 || vt > 0.72;
          const fn = isCore ? P.tealCore : (isOuter ? P.tealEdge : P.tealMid);
          setSafe(g, cx + dx, y, cz + dz, fn, 'emissive_rune');
        }
      }
    }
  }
  // Connect top flame apex to storm hood underside smoke plate so zero detached embers
  drawBeam(g, [cx, 114, cz], [cx, 118, cz], 1.1, 1.1, P.wroughtDark, 'iron');

  return finishLamp(id, g, ctx, { polityId: 'marches_ironthorn', kelvin: 6800 });
}

// ============================================================================
// 5. lgt_desert_pierced_brass_lantern_post (~1.08m x 0.68m x 3.50m, vs = 0.025m)
//    Warm ochre-sandstone base & carved acacia bracket suspending an ornate
//    star-pierced hammered-brass desert oasis lantern emitting warm honey light.
// ============================================================================
export function buildDesertPiercedBrassLanternPost(ctx = {}) {
  const id = 'lgt_desert_pierced_brass_lantern_post';
  const vs = 0.025;
  const mats = [
    'stone', 'ashlar', 'sand', 'timber',
    'endgrain', 'brass', 'glaze', 'emissive_rune',
  ];
  const g = makeLampGrid(54, 144, 36, vs, mats);
  const P = makeLampPalettes();
  const cx = 16;
  const cz = 18;
  const lx = 37;

  // Warm wind-scoured ochre-sandstone stepped oasis plinth grounded at y = 0..31
  drawOctSlab(g, cx, 0, 4, cz, 11, 11, 4, (x, y, z) => (y <= 1 ? P.ochreDark(x, y, z) : (y === 4 ? P.ochreXZ(x, y, z) : P.ochreXY(x, y, z))), 'stone');
  drawOctSlab(g, cx, 5, 11, cz, 9, 9, 3, P.ochreZY, 'ashlar');
  // Wind-drifted golden desert sand mounds gathered along base steps
  for (const [dx, dz, r, h] of [
    [-9, 6, 3.8, 3], [8, -7, 3.4, 2], [-7, -8, 3.2, 2], [9, 6, 3.5, 3],
  ]) {
    for (let y = 0; y <= h; y += 1) {
      drawCap(g, cx + dx, y, cz + dz, r * (1 - y * 0.24), P.sandDrift, 'sand');
    }
  }

  // Carved sandstone dado with turquoise-and-lapis oasis glazed diamond tile band
  boxSafe(g, cx - 7, 12, cz - 7, cx + 7, 27, cz + 7, (x, y, z) => (Math.abs(x - cx) > 5 ? P.ochreZY(x, y, z) : P.ochreXY(x, y, z)), 'ashlar');
  // Hammered brass framing trim strips above and below mosaic band
  drawOctSlab(g, cx, 14, 14, cz, 8, 8, 2, P.brassDark, 'brass');
  drawOctSlab(g, cx, 24, 24, cz, 8, 8, 2, P.brassDark, 'brass');
  for (const s of [-1, 1]) {
    for (let u = -5; u <= 5; u += 1) {
      for (let y = 15; y <= 23; y += 1) {
        const isDiamond = Math.abs(u) + Math.abs(y - 19) <= 3;
        const isRim = Math.abs(u) + Math.abs(y - 19) === 3;
        const fn = isRim ? P.brassBright : (isDiamond ? P.oasisLapis : P.oasisTurq);
        const mk = isRim ? 'brass' : 'glaze';
        setSafe(g, cx + u, y, cz + s * 7, fn, mk);
        setSafe(g, cx + s * 7, y, cz + u, fn, mk);
      }
    }
  }
  drawOctSlab(g, cx, 28, 30, cz, 8, 8, 3, P.ochreXZ, 'stone');
  drawOctSlab(g, cx, 31, 33, cz, 6, 6, 2, P.brass, 'brass');

  // Robust carved sun-bleached acacia timber post with hammered-brass ferrules (y = 33..133)
  for (let y = 33; y <= 133; y += 1) {
    const isBand = y === 46 || y === 68 || y === 90 || y === 112 || y === 128;
    const r = y < 56 ? 4 : 3;
    const ch = y < 56 ? 1 : (y % 8 < 4 ? 1 : 0);
    if (isBand) {
      drawOctSlab(g, cx, y, y + 1, cz, r + 1, r + 1, 2, P.brassBright, 'brass');
      y += 1;
    } else {
      drawOctSlab(g, cx, y, y, cz, r, r, ch, y % 16 === 0 ? P.acaciaDark : P.acaciaXY, 'timber');
    }
  }
  // Decorative acacia-wood endgrain crown block & brass crescent-sun finial (y = 134..141)
  drawOctSlab(g, cx, 134, 135, cz, 4, 4, 1, P.endgrain, 'endgrain');
  drawOctSlab(g, cx, 136, 137, cz, 3, 3, 1, P.brass, 'brass');
  drawBeam(g, [cx, 137, cz], [cx, 142, cz], 1.25, 0.5, P.brassBright, 'brass');
  drawCap(g, cx, 140, cz, 1.5, P.oasisTurq, 'glaze');

  // Carved acacia cantilevered Moorish bracket arm extending toward +X (y = 114..132)
  boxSafe(g, cx - 2, 125, cz - 2, lx + 2, 129, cz + 2, P.acaciaXY, 'timber');
  boxSafe(g, cx - 1, 130, cz - 1, lx, 131, cz + 1, P.acaciaLight, 'timber');
  // Stepped notched wood tip finial & brass ring end-cap
  boxSafe(g, lx + 2, 126, cz - 2, lx + 4, 128, cz + 2, P.brass, 'brass');
  setSafe(g, lx + 5, 127, cz, P.brassBright, 'brass');
  // Ornate stepped diagonal acacia knee-brace + curved hammered-brass ogee arch spandrel
  drawBeam(g, [cx + 3, 106, cz], [cx + 15, 126, cz], 1.65, 1.35, P.acaciaDark, 'timber');
  drawPolyline(g, [
    [cx + 3, 113, cz, 1.15],
    [cx + 9, 117, cz, 1.0],
    [cx + 13, 124, cz, 1.0],
    [cx + 19, 125, cz, 1.0],
  ], P.brassBright, 'brass');
  // Carved pierced bracket bead inside arch triangle
  drawCap(g, cx + 8, 121, cz, 1.4, P.oasisTurq, 'glaze');

  // 6-connected hammered-brass hanging chain (y = 125 -> 119)
  for (let y = 125; y >= 119; y -= 1) {
    setSafe(g, lx, y, cz, P.brassBright, 'brass');
    setSafe(g, lx + (y % 2 === 0 ? 1 : 0), y, cz + (y % 2 === 1 ? 1 : 0), P.brassDark, 'brass');
  }

  // Ornate bulbous star-pierced hammered-brass desert oasis lantern (lx = 37, y = 84..119)
  // Scalloped onion-dome hammered-brass roof cap (rich bulbous oasis silhouette)
  drawBeam(g, [lx, 117, cz], [lx, 120, cz], 1.25, 0.75, P.brassBright, 'brass');
  drawOctSlab(g, lx, 115, 116, cz, 3, 3, 1, P.oasisTurq, 'glaze');
  drawOctSlab(g, lx, 112, 114, cz, 6, 6, 2, P.brassBright, 'brass');
  drawOctSlab(g, lx, 109, 111, cz, 8, 8, 3, P.brass, 'brass');
  drawOctSlab(g, lx, 108, 108, cz, 8, 8, 3, P.brassDark, 'brass');

  // Star-pierced open-lattice octagonal brass lantern body (y = 92..108)
  const yBot = 92;
  const yTop = 108;
  drawOctRing(g, lx, yBot, cz, 7, 4, 3, 2, P.brassDark, 'brass');
  drawOctRing(g, lx, yTop - 1, cz, 7, 4, 3, 2, P.brass, 'brass');
  // 4 solid corner brass ribs (2x2 beveled for LOD0/LOD1 robustness)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      boxSafe(g, lx + sx * 5, yBot, cz + sz * 5, lx + sx * 6, yTop, cz + sz * 5, P.brass, 'brass');
      boxSafe(g, lx + sx * 5, yBot, cz + sz * 6, lx + sx * 5, yTop, cz + sz * 6, P.brassDark, 'brass');
      // Small brass corner dome finials projecting off eaves
      setSafe(g, lx + sx * 7, 109, cz + sz * 5, P.brassBright, 'brass');
    }
  }
  // Star-pierced brass ogee-arch spandrels connected cleanly to upper & lower rims,
  // framing wide open diamond star apertures around the warm honey glow!
  for (const side of [-1, 1]) {
    // Bottom & top pierced chevron teeth attached continuously to rim
    for (const dy of [0, 1, 2]) {
      const span = 2 - dy;
      boxSafe(g, lx + side * 6, yBot + dy, cz - span, lx + side * 6, yBot + dy, cz + span, dy === 2 ? P.brassBright : P.brassDark, 'brass');
      boxSafe(g, lx + side * 6, yTop - 1 - dy, cz - span, lx + side * 6, yTop - 1 - dy, cz + span, dy === 2 ? P.brassBright : P.brassDark, 'brass');
      boxSafe(g, lx - span, yBot + dy, cz + side * 6, lx + span, yBot + dy, cz + side * 6, dy === 2 ? P.brassBright : P.brassDark, 'brass');
      boxSafe(g, lx - span, yTop - 1 - dy, cz + side * 6, lx + span, yTop - 1 - dy, cz + side * 6, dy === 2 ? P.brassBright : P.brassDark, 'brass');
    }
    // Bridge side chevron base into outer octagonal rim collar
    setSafe(g, lx + side * 5, yBot, cz, P.brassDark, 'brass');
    setSafe(g, lx, yBot, cz + side * 5, P.brassDark, 'brass');
  }

  // Scalloped lower hammered-brass drip saucer & brass tassel drop finial (y = 84..91)
  drawOctSlab(g, lx, 90, 91, cz, 6, 6, 2, P.brass, 'brass');
  drawOctSlab(g, lx, 88, 89, cz, 4, 4, 1, P.brassDark, 'brass');
  drawBeam(g, [lx, 88, cz], [lx, 84, cz], 1.25, 0.55, P.brassBright, 'brass');

  // Rich warm-honey lantern core blazing through star-pierced open lattice (thick for LOD1!)
  for (let y = yBot + 1; y <= yTop - 2; y += 1) {
    const vt = (y - (yBot + 1)) / Math.max(1, yTop - yBot - 3);
    const bulge = Math.sin(vt * Math.PI);
    const r = 2.8 + bulge * 1.45;
    const ir = Math.ceil(r + 0.4);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.14) {
          setSafe(g, lx + dx, y, cz + dz, d <= r * 0.52 ? P.honeyCore : P.honeyMid, 'emissive_rune');
        }
      }
    }
  }
  // Anchor honey flame cleanly onto base drip pan & upper roof dome so 100% 6-connected
  drawBeam(g, [lx, yBot, cz], [lx, yBot + 2, cz], 1.5, 1.5, P.brassBright, 'brass');
  drawBeam(g, [lx, yTop - 2, cz], [lx, yTop, cz], 1.2, 1.2, P.brassDark, 'brass');

  return finishLamp(id, g, ctx, { polityId: 'amber_canyon_badlands', kelvin: 2200 });
}

// ============================================================================
// 6. lgt_drow_violet_crystal_sconce_pillar (~0.98m x 0.98m x 3.72m, vs = 0.025m)
//    Sleek faceted dark-basalt Underdark avenue spire topped with wrought-silver
//    spiderweb prongs cradling a radiant violet crystal prism.
// ============================================================================
export function buildDrowVioletCrystalSconcePillar(ctx = {}) {
  const id = 'lgt_drow_violet_crystal_sconce_pillar';
  const vs = 0.025;
  const mats = [
    'stone', 'ashlar', 'iron', 'forged_metal',
    'glaze', 'foliage', 'emissive_rune',
  ];
  const g = makeLampGrid(44, 152, 44, vs, mats);
  const P = makeLampPalettes();
  const cx = 22;
  const cz = 22;

  // Razor-sharp faceted obsidian-basalt plinth grounded cleanly at y = 0..24
  drawOctSlab(g, cx, 0, 4, cz, 12, 12, 5, (x, y, z) => (y <= 1 ? P.drowObsidian(x, y, z) : (y === 4 ? P.drowBasaltXZ(x, y, z) : P.drowBasaltXY(x, y, z))), 'stone');
  drawOctSlab(g, cx, 5, 11, cz, 10, 10, 4, P.drowBasaltZY, 'ashlar');
  // Four sleek gothic-spindle corner buttress fins curving aggressively inward
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      drawPolyline(g, [
        [cx + sx * 10, 1, cz + sz * 10, 1.5],
        [cx + sx * 9, 10, cz + sz * 9, 1.3],
        [cx + sx * 6.5, 22, cz + sz * 6.5, 1.15],
        [cx + sx * 4.5, 32, cz + sz * 4.5, 0.95],
      ], P.drowObsidian, 'stone');
      // Silver inlay rib line edging each basalt buttress crest (thickened for LOD1 continuity)
      drawPolyline(g, [
        [cx + sx * 10.2, 5, cz + sz * 10.2, 0.95],
        [cx + sx * 9.0, 12, cz + sz * 9.0, 0.9],
        [cx + sx * 6.8, 22, cz + sz * 6.8, 0.9],
      ], P.silver, 'forged_metal');
    }
  }
  // Subtle bioluminescent Underdark cave-moss & pale lilac mycelium tufts at plinth toes
  for (const [mx, mz, mr, fn] of [
    [-11, 5, 2.2, P.lichenViolet],
    [10, 6, 2.0, P.lichenTeal],
    [-8, -10, 2.0, P.lichenTeal],
    [10, -8, 1.9, P.lichenViolet],
  ]) {
    drawCap(g, cx + mx, 0, cz + mz, mr, fn, 'foliage');
    drawCap(g, cx + mx, 1, cz + mz, mr * 0.65, fn, 'foliage');
    setSafe(g, cx + mx, 2, cz + mz, P.violetEdge, 'emissive_rune');
  }

  // Sleek waisted & flared dark-basalt Underdark avenue monolith shaft (y = 12..101)
  for (let y = 12; y <= 101; y += 1) {
    const t = (y - 12) / 89;
    // Dramatic slender pinch around t = 0.58 then flared gothic crown head
    const r = t < 0.62
      ? lerp(7.8, 4.1, Math.sin((t / 0.62) * (Math.PI * 0.5)))
      : lerp(4.1, 6.4, Math.pow((t - 0.62) / 0.38, 1.25));
    const ir = Math.ceil(r + 0.6);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct <= r) {
          const isCornerFlute = (Math.abs(dx) === Math.abs(dz)) && oct >= r - 0.75;
          const fn = isCornerFlute ? P.silverDark : (oct >= r - 0.6 ? P.drowBasaltXY : P.drowObsidian);
          setSafe(g, cx + dx, y, cz + dz, fn, isCornerFlute ? 'iron' : 'ashlar');
        }
      }
    }
  }
  // Symmetric recessed amethyst glaze bands & 2-vox wide violet rune dashes aligned for crisp LOD1!
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (const [y0, y1] of [[28, 35], [48, 55], [68, 75], [84, 89]]) {
      for (let y = y0; y <= y1; y += 1) {
        const t = (y - 12) / 89;
        const r = t < 0.62
          ? Math.round(lerp(7.8, 4.1, Math.sin((t / 0.62) * (Math.PI * 0.5))))
          : Math.round(lerp(4.1, 6.4, Math.pow((t - 0.62) / 0.38, 1.25)));
        const isCore = y >= y0 + 1 && y <= y1 - 1;
        const fn = isCore ? P.violetMid : P.amethystGlaze;
        const mk = isCore ? 'emissive_rune' : 'glaze';
        if (dx !== 0) {
          setSafe(g, cx + dx * r, y, cz, fn, mk);
          setSafe(g, cx + dx * r, y, cz + 1, fn, mk);
        } else {
          setSafe(g, cx, y, cz + dz * r, fn, mk);
          setSafe(g, cx + 1, y, cz + dz * r, fn, mk);
        }
      }
    }
  }

  // Ornate wrought-silver gothic spider-collar cuff & downward barbed skirt spikes (y = 95..105)
  drawOctRing(g, cx, 96, cz, 7, 4, 3, 2, P.silverDark, 'iron');
  drawOctSlab(g, cx, 99, 102, cz, 8, 8, 3, P.silver, 'forged_metal');
  drawOctSlab(g, cx, 103, 105, cz, 7, 7, 3, P.silverBright, 'forged_metal');
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawBeam(g, [cx + dx * 7, 100, cz + dz * 7], [cx + dx * 8.8, 91, cz + dz * 8.8], 1.15, 0.75, P.silverBright, 'forged_metal');
  }

  // 6 sweeping arachnid-curved wrought-silver spiderweb prongs cradling the hovering prism
  const prongAngles = [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * Math.PI * 2 + Math.PI / 6);
  const prongRings = [
    { y: 103, r: 6.2 },
    { y: 112, r: 10.6 },
    { y: 124, r: 12.2 },
    { y: 136, r: 10.6 },
    { y: 145, r: 7.4 },
    { y: 149, r: 5.4 },
  ];
  for (const ang of prongAngles) {
    const pts = prongRings.map((ring, idx) => [
      cx + Math.cos(ang) * ring.r,
      ring.y,
      cz + Math.sin(ang) * ring.r,
      idx === 0 ? 1.5 : (idx <= 3 ? 1.25 : 0.95),
    ]);
    drawPolyline(g, pts, P.silverBright, 'forged_metal');
    // Subtle outer spider-joint barb knee on every prong at y = 124
    const kx = cx + Math.cos(ang) * 12.2;
    const kz = cz + Math.sin(ang) * 12.2;
    drawBeam(g, [kx, 124, kz], [cx + Math.cos(ang) * 14.2, 127, cz + Math.sin(ang) * 14.2], 1.05, 0.75, P.silver, 'forged_metal');
  }
  // Delicate concentric wrought-silver spiderweb cross-strands strictly in LOWER cradle (y = 110..113)
  // and subtle upper crown lace arc (y = 143), leaving the ENTIRE middle crystal blazing open!
  for (let i = 0; i < prongAngles.length; i += 1) {
    const a0 = prongAngles[i];
    const a1 = prongAngles[(i + 1) % prongAngles.length];
    // Lower cupped web strand bowing inward slightly
    const mx = Math.cos((a0 + a1) * 0.5) * 8.2;
    const mz = Math.sin((a0 + a1) * 0.5) * 8.2;
    drawBeam(
      g,
      [cx + Math.cos(a0) * 10.4, 112, cz + Math.sin(a0) * 10.4],
      [cx + mx, 108, cz + mz],
      0.7,
      0.7,
      P.silver,
      'forged_metal'
    );
    drawBeam(
      g,
      [cx + mx, 108, cz + mz],
      [cx + Math.cos(a1) * 10.4, 112, cz + Math.sin(a1) * 10.4],
      0.7,
      0.7,
      P.silver,
      'forged_metal'
    );
    // Tiny secondary lower inner web strut anchoring to collar neck
    drawBeam(g, [cx + mx, 108, cz + mz], [cx + mx * 0.65, 103, cz + mz * 0.65], 0.65, 0.65, P.silverDark, 'iron');
  }

  // Faceted wrought-silver cradle socket seating the crystal prism cleanly (zero floating!)
  drawOctSlab(g, cx, 105, 107, cz, 5, 5, 2, P.silverDark, 'iron');
  drawOctSlab(g, cx, 108, 109, cz, 4, 4, 1, P.silverBright, 'forged_metal');

  // Radiant double-terminated faceted violet crystal prism (y = 108..146, thick for LOD0 & LOD1!)
  for (let y = 108; y <= 146; y += 1) {
    const vt = (y - 108) / 38;
    const r = vt < 0.25
      ? lerp(2.2, 5.1, vt / 0.25)
      : (vt <= 0.72
        ? lerp(5.1, 4.7, (vt - 0.25) / 0.47)
        : lerp(4.7, 0.9, (vt - 0.72) / 0.28));
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        // Sharp hexagonal/octagonal faceted prism cross-section
        const facet = Math.max(Math.abs(dx) * 0.96, Math.abs(dz) * 0.96, (Math.abs(dx) + Math.abs(dz)) * 0.70);
        if (facet <= r + 0.1) {
          const isInnerCore = facet <= r * 0.45 && vt >= 0.18 && vt <= 0.78;
          const isHighlightRidge = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.5 && facet >= r - 1.1;
          const isDarkEdge = facet >= r - 0.65 && vt < 0.3;
          const fn = isInnerCore || isHighlightRidge ? P.violetCore : (isDarkEdge ? P.violetEdge : P.violetMid);
          setSafe(g, cx + dx, y, cz + dz, fn, 'emissive_rune');
        }
      }
    }
  }
  // Two angled auxiliary violet mineral crystal shards sprouting from the cradle socket
  drawBeam(g, [cx + 2, 108, cz + 1], [cx + 6.5, 118, cz + 3.5], 1.65, 0.55, P.violetCore, 'emissive_rune');
  drawBeam(g, [cx - 2, 108, cz - 1], [cx - 6.0, 116, cz - 3.5], 1.5, 0.5, P.violetMid, 'emissive_rune');

  return finishLamp(id, g, ctx, { polityId: 'underdark_drow_enclave', kelvin: 9200 });
}

export const LAMPS_B_BUILDERS = Object.freeze({
  lgt_frostgate_blueflame_torch_pillar: buildFrostgateBlueflameTorchPillar,
  lgt_desert_pierced_brass_lantern_post: buildDesertPiercedBrassLanternPost,
  lgt_drow_violet_crystal_sconce_pillar: buildDrowVioletCrystalSconcePillar,
});
