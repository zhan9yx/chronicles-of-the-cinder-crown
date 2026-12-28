/**
 * @file src/content/packs/props_wilds/campsite_and_wayfarer_gear/campsiteB.js
 * Remaining 2 wilderness campsite interactive props for
 * `pack_campsite_and_wayfarer_gear` (vs = 0.03m):
 *   4. cmp_surveyor_spyglass_and_map_easel (~2.04m x 1.98m x 1.56m)
 *   5. cmp_ancient_waystone_campfire_ring  (~2.64m x 1.80m x 2.40m)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel` fallbacks, zero static
 * fluids, strictly 6-connected cords/legs/stays/staves, grounded at y === 0.
 */

import {
  CAMP_VS,
  boxSafe,
  drawBeam6,
  drawBrassCampLantern,
  drawCampGroundPad,
  drawCap,
  drawCylinderX,
  drawCylinderY,
  drawEllipsoid,
  drawFlameCluster,
  finishCamp,
  hash2,
  lerp,
  makeCampGrid,
  makeCampPalettes,
  setSafe,
} from './campsiteA.js';

// ============================================================================
// 4. cmp_surveyor_spyglass_and_map_easel (~2.04m x 1.98m x 1.56m, vs = 0.03m)
//    Cartographer's sturdy 3-legged oak field drafting easel with pinned
//    valley parchment map (2-vox crisp ink relief), brass tripod spyglass tube,
//    stowed scroll case & hanging brass lantern.
// ============================================================================
export function buildSurveyorSpyglassAndMapEasel(ctx = {}) {
  const id = 'cmp_surveyor_spyglass_and_map_easel';
  const mats = [
    'soil', 'foliage', 'stone', 'timber', 'endgrain', 'plaster',
    'fabric', 'silk', 'fur', 'iron', 'brass', 'emissive_rune',
  ];
  const g = makeCampGrid(72, 70, 56, CAMP_VS, mats);
  const P = makeCampPalettes();
  const cx = 36;
  const cz = 27;

  // 1. Grounded clearing pad (~2.04m x 1.56m footprint)
  drawCampGroundPad(g, cx, cz, 33.5, 25.0, P, { seed: 83, grassEdge: 0.72, pebbleCount: 8 });
  // Flat surveyor standing stone slightly ahead of easel
  drawCylinderY(g, cx - 7, 0, 2, cz + 14, 6.2, P.graniteTop, 'stone');
  drawCap(g, cx - 7, 2, cz + 14, 5.4, P.cobbleWarm, 'stone');

  // 2. Sturdy 3-legged oak field drafting easel (positioned left-of-center)
  const ex = cx - 9;
  const ez = cz - 1;
  const legTopY = 58;

  // Two splayed front oak legs rising from y = 0..1 to crest cross-bar
  const legLX0 = ex - 15;
  const legRX0 = ex + 15;
  const legFZ = ez + 10;
  const legTopZ = ez - 5;

  drawBeam6(g, [legLX0, 1, legFZ], [ex - 7, legTopY, legTopZ], 1.7, 1.4, P.oakXY, 'timber');
  drawBeam6(g, [legRX0, 1, legFZ], [ex + 7, legTopY, legTopZ], 1.7, 1.4, P.oakXY, 'timber');
  // Rear hinged raking third leg anchored cleanly at y = 0..1
  drawBeam6(g, [ex, 1, ez - 18], [ex, legTopY - 2, legTopZ - 1], 1.75, 1.45, P.oakDark, 'timber');

  // Iron-shod spiked feet & stone footing collars
  for (const [fx, fz] of [[legLX0, legFZ], [legRX0, legFZ], [ex, ez - 18]]) {
    drawCylinderY(g, fx, 0, 2, fz, 2.4, P.cobbleDark, 'stone');
    drawCylinderY(g, fx, 1, 5, fz, 1.7, P.ironDark, 'iron');
  }
  // Ornate notched crest crossbar + brass hinge bracket linking rear leg
  boxSafe(g, ex - 10, legTopY - 3, legTopZ - 2, ex + 10, legTopY + 1, legTopZ + 1, P.oakDark, 'timber');
  boxSafe(g, ex - 2, legTopY - 3, legTopZ - 3, ex + 2, legTopY + 1, legTopZ + 2, P.brass, 'brass');
  drawEllipsoid(g, ex - 10, legTopY - 1, legTopZ, 1.4, 1.5, 1.4, P.endgrain, 'endgrain');
  drawEllipsoid(g, ex + 10, legTopY - 1, legTopZ, 1.4, 1.5, 1.4, P.endgrain, 'endgrain');

  // Lower horizontal shelf brace & taut iron/brass stay chain linking front to rear leg
  drawBeam6(g, [ex - 12, 20, ez + 5], [ex + 12, 20, ez + 5], 1.35, 1.35, P.oakDark, 'timber');
  drawBeam6(g, [ex - 12, 20, ez + 5], [ex, 19, ez - 12], 0.85, 0.85, P.iron, 'iron');
  drawBeam6(g, [ex + 12, 20, ez + 5], [ex, 19, ez - 12], 0.85, 0.85, P.iron, 'iron');

  // Projecting drafting ledge tray (y = 26..29, gentler tilt for zero LOD1 backing bleed!)
  const boardZAtY = (y) => Math.round(lerp(ez + 4.0, ez - 0.5, (y - 26) / 28));
  const trayZ = boardZAtY(26);
  boxSafe(g, ex - 17, 25, trayZ - 3, ex + 17, 28, trayZ + 4, P.oakXY, 'timber');
  boxSafe(g, ex - 17, 28, trayZ + 3, ex + 17, 29, trayZ + 4, P.oakLight, 'timber');
  // Brass inkwell, folded brass dividers & white chalk stub resting on ledge tray
  drawCylinderY(g, ex - 11, 28, 32, trayZ + 1, 1.5, P.brassDark, 'brass');
  boxSafe(g, ex - 12, 32, trayZ, ex - 10, 33, trayZ + 2, P.brassBright, 'brass');
  boxSafe(g, ex + 7, 28, trayZ + 2, ex + 12, 29, trayZ + 3, P.linenIvory, 'plaster');
  boxSafe(g, ex + 1, 28, trayZ + 2, ex + 5, 30, trayZ + 3, P.brassBright, 'brass');

  // 3. Tilted oak drafting board + 2-vox-thick pinned valley parchment map (crisp at LOD0 & LOD1!)
  const mMinX = ex - 14;
  const mMaxX = ex + 14;
  const mMinY = 29;
  const mMaxY = 52;

  for (let y = mMinY - 1; y <= mMaxY + 1; y += 1) {
    const bz = boardZAtY(y);
    // Solid oak backing panel recessed cleanly behind the 2-vox parchment face
    boxSafe(g, mMinX - 2, y, bz - 4, mMaxX + 2, y, bz - 1, P.oakXY, 'timber');
    // Framed oak bezel molding around board edge
    if (y === mMinY - 1 || y === mMaxY + 1) {
      boxSafe(g, mMinX - 2, y, bz - 1, mMaxX + 2, y, bz + 1, P.oakDark, 'timber');
    } else {
      boxSafe(g, mMinX - 2, y, bz - 1, mMinX - 1, y, bz + 1, P.oakDark, 'timber');
      boxSafe(g, mMaxX + 1, y, bz - 1, mMaxX + 2, y, bz + 1, P.oakDark, 'timber');
    }

    if (y < mMinY || y > mMaxY) continue;
    const pz = bz + 1;
    const v = (y - mMinY) / (mMaxY - mMinY);

    for (let x = mMinX; x <= mMaxX; x += 1) {
      const u = (x - mMinX) / (mMaxX - mMinX);
      const isEdge = x <= mMinX + 1 || x >= mMaxX - 1 || y <= mMinY + 1 || y >= mMaxY - 1;
      let col = isEdge ? P.parchmentEdge : P.parchment;
      let mat = 'plaster';

      // Crisp 2-vox river valley meandering diagonally across map (`silk` inkSlate)
      const riverU = 0.24 + 0.48 * v + 0.14 * Math.sin(v * Math.PI * 2.2);
      if (Math.abs(u - riverU) < 0.068 && !isEdge) {
        col = P.inkSlate;
        mat = 'silk';
      }

      // Forested emerald woodland contour patches (`foliage`)
      const inForestW = Math.hypot((u - 0.22) * 1.1, (v - 0.72)) < 0.18;
      const inForestE = Math.hypot((u - 0.78) * 1.1, (v - 0.34)) < 0.17;
      if ((inForestW || inForestE) && Math.abs(u - riverU) > 0.08 && !isEdge) {
        col = P.herbSage;
        mat = 'foliage';
      }

      // Sepia mountain ridge chevron peaks near top-left & upper-right (`parchmentInk`)
      for (const [px, py, ph] of [[0.34, 0.80, 0.12], [0.56, 0.83, 0.11], [0.74, 0.76, 0.11]]) {
        const dyM = py - v;
        const dxM = Math.abs(u - px);
        if (dyM >= 0 && dyM <= ph && Math.abs(dxM - dyM * 0.85) < 0.042 && !isEdge) {
          col = P.parchmentInk;
          mat = 'plaster';
        }
      }

      // Dashed ochre trail crossing river toward waypoint X
      const trailV = 0.18 + 0.56 * u + 0.07 * Math.sin(u * Math.PI * 2);
      if (Math.abs(v - trailV) < 0.045 && ((x + y) % 4 < 3) && Math.abs(u - riverU) > 0.05 && !isEdge) {
        col = P.parchmentPath;
        mat = 'plaster';
      }

      // Crimson X waypoint marker (center-right)
      const wu = Math.abs(u - 0.64);
      const wv = Math.abs(v - 0.56);
      if (wu < 0.095 && wv < 0.095 && Math.abs(wu - wv) < 0.042) {
        col = P.ribbonRed;
        mat = 'silk';
      }

      // Golden compass rose emblem (bottom-left)
      const cu = Math.abs(u - 0.18);
      const cv = Math.abs(v - 0.22);
      if ((cu < 0.04 && cv < 0.12) || (cv < 0.04 && cu < 0.12)) {
        col = P.inkCompass;
        mat = 'silk';
      }

      // Write 2-vox-thick parchment + ink relief (bz & bz+1) so LOD1 never drops map ink
      const curl = (u > 0.86 && v < 0.18) ? 1 : 0;
      setSafe(g, x, y, pz - 1, col, mat);
      setSafe(g, x, y, pz + curl, col, mat);
      if (curl) setSafe(g, x, y, pz, P.parchmentEdge, 'plaster');
    }
  }
  // 4 protruding brass corner map tacks
  for (const [tx, ty] of [[mMinX + 1, mMinY + 1], [mMaxX - 1, mMinY + 1], [mMinX + 1, mMaxY - 1], [mMaxX - 1, mMaxY - 1]]) {
    const bz = boardZAtY(ty);
    boxSafe(g, tx - 1, ty - 1, bz + 2, tx, ty, bz + 2, P.brassBright, 'brass');
  }
  // Brass corner reinforcement brackets on drafting board
  boxSafe(g, mMinX - 2, mMaxY, boardZAtY(mMaxY) - 1, mMinX, mMaxY + 1, boardZAtY(mMaxY) + 1, P.brass, 'brass');
  boxSafe(g, mMaxX, mMaxY, boardZAtY(mMaxY) - 1, mMaxX + 2, mMaxY + 1, boardZAtY(mMaxY) + 1, P.brass, 'brass');

  // 4. Overhanging bent-iron crook & hanging brass surveyor camp-lantern
  drawBeam6(g, [ex - 7, legTopY - 2, legTopZ], [ex - 16, 65, legTopZ + 2], 1.15, 1.0, P.ironDark, 'iron', { bendY: 3.0 });
  drawBeam6(g, [ex - 16, 65, legTopZ + 2], [ex - 20, 62, legTopZ + 12], 1.05, 0.95, P.ironDark, 'iron', { bendY: 2.0 });
  drawBrassCampLantern(g, ex - 20, 62, legTopZ + 12, P, { chainLen: 4, half: 2, bodyH: 5 });

  // 5. Stowed stitched leather scroll case leaning left of easel (clearly visible in Front 3/4!)
  const scX = ex - 22;
  const scZ = ez + 9;
  drawCylinderY(g, scX, 0, 2, scZ, 4.0, P.cobbleDark, 'stone');
  drawBeam6(g, [scX, 2, scZ], [scX + 4, 21, scZ - 1], 3.1, 3.0, P.leather, 'fur');
  // Brass end-cap base & throat collar bands
  drawCylinderY(g, scX, 2, 4, scZ, 3.2, P.brass, 'brass');
  drawCylinderY(g, scX + 4, 18, 20, scZ - 1, 3.25, P.brassBright, 'brass');
  // Two rolled vellum scrolls tied with crimson silk ribbon peeking out the top!
  drawBeam6(g, [scX + 3, 19, scZ - 1], [scX + 3, 29, scZ + 1], 1.35, 1.35, P.parchment, 'plaster');
  drawBeam6(g, [scX + 5, 19, scZ - 2], [scX + 6, 27, scZ - 2], 1.25, 1.25, P.parchmentEdge, 'plaster');
  boxSafe(g, scX + 2, 24, scZ, scX + 4, 26, scZ + 2, P.ribbonRed, 'silk');
  boxSafe(g, scX + 5, 22, scZ - 3, scX + 7, 24, scZ - 1, P.ribbonRed, 'silk');
  // Attached leather shoulder strap slung to easel leg
  drawBeam6(g, [scX + 3, 18, scZ + 2], [ex - 14, 14, legFZ - 1], 0.85, 0.85, P.leatherDark, 'fur', { bendY: -2.0 });

  // 6. Brass tripod spyglass tube positioned on right side (x = cx + 19)
  const tx = cx + 19;
  const tz = cz + 2;
  const hubY = 39;
  // 3 splayed walnut tripod legs anchored firmly into y = 0..2 ground collars
  for (let i = 0; i < 3; i += 1) {
    const ang = (i / 3) * Math.PI * 2 + 0.45;
    const fx = Math.round(tx + Math.cos(ang) * 11.5);
    const fz = Math.round(tz + Math.sin(ang) * 11.5);
    drawCylinderY(g, fx, 0, 2, fz, 2.2, P.cobbleDark, 'stone');
    drawCylinderY(g, fx, 1, 4, fz, 1.4, P.ironDark, 'iron');
    drawBeam6(g, [fx, 2, fz], [tx, hubY, tz], 1.25, 1.15, P.oakDark, 'timber');
    // Mid-leg brass adjustment ferrules
    const mx = Math.round(lerp(fx, tx, 0.45));
    const my = Math.round(lerp(2, hubY, 0.45));
    const mz = Math.round(lerp(fz, tz, 0.45));
    boxSafe(g, mx - 1, my - 1, mz - 1, mx + 1, my + 1, mz + 1, P.brass, 'brass');
  }
  // Brass tripod yoke hub & elevation fork
  drawCylinderY(g, tx, hubY - 1, hubY + 2, tz, 2.8, P.brass, 'brass');
  boxSafe(g, tx - 2, hubY + 2, tz - 1, tx + 2, hubY + 7, tz + 1, P.brassDark, 'brass');

  // Stepped 3-draw telescoping brass spyglass tube tilted skyward ~18 deg toward +Z
  const tubePts = [
    [-11, -3.5, 1.65, P.brassDark],
    [-6, -1.8, 2.0, P.brass],
    [-1, 0.0, 2.35, P.brassBright],
    [5, 2.0, 2.75, P.brass],
    [11, 3.8, 3.1, P.brassBright],
  ];
  for (let i = 0; i < tubePts.length - 1; i += 1) {
    const [zA, yA, rA, col] = tubePts[i];
    const [zB, yB] = tubePts[i + 1];
    drawBeam6(g, [tx, hubY + 7 + yA, tz + zA], [tx, hubY + 7 + yB, tz + zB], rA, rA, col, 'brass');
  }
  // Flared objective lens hood collar & dark iron optical bezel recess
  const lensZ = tz + 12;
  const lensY = hubY + 11;
  drawEllipsoid(g, tx, lensY, lensZ, 3.4, 3.4, 1.8, P.brassBright, 'brass');
  drawEllipsoid(g, tx, lensY, lensZ + 1, 2.2, 2.2, 1.2, P.ironDark, 'iron');
  // Eyepiece cup rim & focus thumb-wheel knob
  drawEllipsoid(g, tx, hubY + 3.5, tz - 12, 1.8, 1.8, 1.2, P.iron, 'iron');
  boxSafe(g, tx + 2, hubY + 6, tz - 3, tx + 4, hubY + 8, tz - 1, P.brassBright, 'brass');

  // Compact folded oak field canvas-stool tucked beneath right tripod edge
  const stX = cx + 12;
  const stZ = cz - 14;
  drawBeam6(g, [stX - 5, 1, stZ - 4], [stX + 5, 12, stZ - 4], 1.1, 1.0, P.oakXY, 'timber');
  drawBeam6(g, [stX + 5, 1, stZ - 4], [stX - 5, 12, stZ - 4], 1.1, 1.0, P.oakXY, 'timber');
  drawBeam6(g, [stX - 5, 1, stZ + 4], [stX + 5, 12, stZ + 4], 1.1, 1.0, P.oakXY, 'timber');
  drawBeam6(g, [stX + 5, 1, stZ + 4], [stX - 5, 12, stZ + 4], 1.1, 1.0, P.oakXY, 'timber');
  boxSafe(g, stX - 6, 12, stZ - 5, stX + 6, 13, stZ + 5, P.cloakOlive, 'fabric');

  return finishCamp(id, g, ctx, { forbidStaticWater: true });
}

// ============================================================================
// 5. cmp_ancient_waystone_campfire_ring (~2.64m x 1.80m x 2.40m, vs = 0.03m)
//    Mossy circle of carved granite traveler seats & stacked rune waystone
//    cairn around a glowing charcoal-ember hearth, leaning oak walking staff
//    & carved wooden trail signpost.
// ============================================================================
export function buildAncientWaystoneCampfireRing(ctx = {}) {
  const id = 'cmp_ancient_waystone_campfire_ring';
  const mats = [
    'soil', 'foliage', 'stone', 'ashlar', 'timber', 'endgrain',
    'thatch', 'fabric', 'iron', 'brass', 'glaze', 'emissive_rune',
  ];
  const g = makeCampGrid(92, 64, 84, CAMP_VS, mats);
  const P = makeCampPalettes();
  const cx = 46;
  const cz = 42;

  // 1. Wide inviting mossy camp clearing (~2.64m x 2.40m)
  drawCampGroundPad(g, cx, cz, 43.2, 39.2, P, { seed: 109, grassEdge: 0.68, pebbleCount: 16 });

  // 2. Central sunken charcoal-ember hearth & beveled cobblestone ring (no cauldron!)
  drawCylinderY(g, cx, 0, 2, cz, 11.4, P.ashBed, 'ashlar');
  const ringN = 12;
  for (let i = 0; i < ringN; i += 1) {
    const ang = (i / ringN) * Math.PI * 2 + 0.05;
    const rx = cx + Math.cos(ang) * 13.6;
    const rz = cz + Math.sin(ang) * 13.6;
    const sr = 3.0 + (i % 2) * 0.4;
    drawEllipsoid(g, rx, 2.2, rz, sr, 2.8, sr * 0.9, i % 3 === 0 ? P.cobbleWarm : P.cobble, 'stone');
    drawCylinderY(g, Math.round(rx), 0, 1, Math.round(rz), sr * 0.85, P.cobbleDark, 'stone');
    if (i % 3 === 0) {
      setSafe(g, Math.round(rx), 4, Math.round(rz), P.moss, 'foliage');
      setSafe(g, Math.round(rx) + 1, 4, Math.round(rz), P.moss, 'foliage');
    }
  }
  for (let i = 0; i < 20; i += 1) {
    const ang = (i / 20) * Math.PI * 2;
    drawCylinderY(g, Math.round(cx + Math.cos(ang) * 10.6), 1, 3, Math.round(cz + Math.sin(ang) * 10.6), 1.2, P.sootStone, 'ashlar');
  }
  // Split charred campfire logs + glowing embers & flame tongues
  const fireLogs = [
    [[cx - 8, 3, cz - 6], [cx + 8, 6, cz + 6]],
    [[cx + 8, 3, cz - 6], [cx - 8, 6, cz + 6]],
    [[cx - 9, 3, cz + 1], [cx + 9, 4, cz - 1]],
    [[cx + 1, 3, cz - 8], [cx - 1, 4, cz + 8]],
  ];
  for (const [a, b] of fireLogs) {
    drawBeam6(g, a, b, 1.75, 1.6, P.charLog, 'timber');
    drawEllipsoid(g, a[0], a[1], a[2], 1.6, 1.6, 1.6, P.endgrainChar, 'endgrain');
    drawEllipsoid(g, b[0], b[1], b[2], 1.6, 1.6, 1.6, P.endgrainChar, 'endgrain');
  }
  drawCylinderY(g, cx, 2, 4, cz, 7.2, P.emberGlow, 'emissive_rune');
  drawFlameCluster(g, cx, 4, cz, 5.8, 12.5, P, 73);
  drawFlameCluster(g, cx - 2, 4, cz + 2, 2.8, 9.5, P, 89);

  // Small flat hearth-edge supper stone with ceramic camp mug & wrapped ration bundle
  const supX = cx + 12;
  const supZ = cz + 15;
  drawCylinderY(g, supX, 0, 3, supZ, 5.0, P.cobbleWarm, 'stone');
  drawCylinderY(g, supX - 1, 4, 8, supZ, 1.8, P.clayCeladon, 'glaze');
  drawCap(g, supX - 1, 8, supZ, 1.6, P.clayCream, 'glaze');
  boxSafe(g, supX - 3, 5, supZ, supX - 3, 7, supZ, P.clayOchre, 'glaze');
  // Small timber trencher board
  boxSafe(g, supX + 1, 4, supZ - 2, supX + 4, 4, supZ + 2, P.oakLight, 'timber');

  // 3. Three mossy carved granite traveler seat benches arranged around fire
  //    (leaving front +Z open corridor for player approach!)
  const seatAngles = [Math.PI * 0.92, Math.PI * 1.48, Math.PI * 0.14];
  for (let i = 0; i < seatAngles.length; i += 1) {
    const baseAng = seatAngles[i];
    const spanRad = 0.56;
    const rad = 26.5;
    for (let s = -10; s <= 10; s += 1) {
      const ang = baseAng + (s / 10) * (spanRad * 0.5);
      const isEnd = Math.abs(s) >= 8;
      for (let dr = -4; dr <= 4; dr += 1) {
        const bx = Math.round(cx + Math.cos(ang) * (rad + dr));
        const bz = Math.round(cz + Math.sin(ang) * (rad + dr));
        // Rugged granite plinth base seated firmly y = 0..7
        const baseMaxY = isEnd ? 9 : 7;
        for (let y = 0; y <= baseMaxY; y += 1) {
          if (y >= 8 && Math.abs(dr) > 3) continue;
          setSafe(g, bx, y, bz, (y <= 1 || isEnd) ? P.graniteDark : P.granite, y <= 1 ? 'stone' : 'ashlar');
        }
        // Dressed overhanging carved granite bench seat slab (y = 8..11)
        if (Math.abs(s) <= 10 && Math.abs(dr) <= 4) {
          const bevel = (Math.abs(s) === 10 || Math.abs(dr) === 4);
          for (let y = 8; y <= (bevel ? 10 : 11); y += 1) {
            const isNotch = y === 9 && (Math.abs(s) % 4 === 0) && Math.abs(dr) === 4;
            setSafe(g, bx, y, bz, isNotch ? P.graniteDark : (y === 11 ? P.graniteTop : P.granite), 'ashlar');
          }
        }
        // Natural moss tufts clinging to bench outer shoulders
        if ((Math.abs(dr) >= 3 || Math.abs(s) >= 9) && hash2(bx, bz, 37 + i) > 0.72) {
          setSafe(g, bx, isEnd ? 10 : 11, bz, P.moss, 'foliage');
        }
      }
    }
    // Folded teal-ochre wool traveler blanket draped over rear seat bench!
    if (i === 1) {
      for (let s = -4; s <= 4; s += 1) {
        const ang = baseAng + (s / 10) * (spanRad * 0.5);
        for (let dr = -5; dr <= 3; dr += 1) {
          const bx = Math.round(cx + Math.cos(ang) * (rad + dr));
          const bz = Math.round(cz + Math.sin(ang) * (rad + dr));
          setSafe(g, bx, 12, bz, P.blanketTeal, 'fabric');
          if (dr <= -4) {
            for (let y = 6; y <= 11; y += 1) {
              setSafe(g, bx, y, bz, P.blanketTeal, 'fabric');
            }
          }
        }
      }
    }
  }

  // 4. Stacked ancient rune waystone cairn (rear-left: -X, -Z, height ~1.71m)
  const wx = cx - 28;
  const wz = cz - 23;
  // Wide mossy boulder foundation plinth (y = 0..10)
  drawCylinderY(g, wx, 0, 5, wz, 11.2, P.graniteDark, 'stone');
  drawEllipsoid(g, wx, 7.5, wz, 10.2, 5.5, 9.0, P.granite, 'stone');
  // Middle carved monolith tier (y = 11..34)
  for (let y = 11; y <= 34; y += 1) {
    const t = (y - 11) / 23;
    const hw = Math.round(lerp(7.5, 5.6, t));
    const hd = Math.round(lerp(6.2, 4.6, t));
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= hw + hd - 2) {
          setSafe(g, wx + dx, y, wz + dz, y % 9 === 0 ? P.graniteDark : P.granite, 'ashlar');
        }
      }
    }
  }
  // Upper balancing rune slab & mossy cap stone (y = 35..57)
  boxSafe(g, wx - 6, 35, wz - 4, wx + 6, 40, wz + 4, P.graniteDark, 'ashlar');
  for (let y = 41; y <= 55; y += 1) {
    const t = (y - 41) / 14;
    const hw = Math.round(lerp(5.2, 2.5, t));
    const hd = Math.round(lerp(4.0, 2.2, t));
    boxSafe(g, wx - hw, y, wz - hd, wx + hw, y, wz + hd, P.granite, 'ashlar');
  }
  drawEllipsoid(g, wx, 55.5, wz, 3.0, 2.2, 2.6, P.graniteTop, 'stone');
  // Glowing incised ancient teal-cyan rune glyphs facing campfire (+X, +Z side!)
  const runeCells = [
    // Diamond top sigil
    [0, 49], [-1, 47], [1, 47], [0, 45],
    // Vertical spine + chevron branches facing hearth
    [0, 32], [0, 30], [0, 28], [0, 26], [0, 24], [0, 22], [0, 20],
    [-2, 29], [-1, 28], [1, 28], [2, 29],
    [-2, 23], [-1, 22], [1, 22], [2, 23],
  ];
  for (const [rx, ry] of runeCells) {
    const gz = wz + (ry >= 41 ? 4 : 5);
    boxSafe(g, wx + rx, ry, gz - 1, wx + rx + (rx === 0 ? 1 : 0), ry + 1, gz, P.runeTealGlow, 'emissive_rune');
  }
  // Secondary small moss shelves hugging cairn tiers
  boxSafe(g, wx - 9, 10, wz - 2, wx - 5, 12, wz + 3, P.moss, 'foliage');
  boxSafe(g, wx + 3, 39, wz - 3, wx + 6, 41, wz + 2, P.moss, 'foliage');
  boxSafe(g, wx - 5, 39, wz + 1, wx - 2, 41, wz + 4, P.grass, 'foliage');

  // Closed decorative celadon ceramic trail jug nestled at cairn base (no static liquid!)
  const jx = wx + 11;
  const jz = wz + 8;
  drawCylinderY(g, jx, 0, 2, jz, 3.0, P.clayOchre, 'glaze');
  drawEllipsoid(g, jx, 5.5, jz, 3.8, 4.2, 3.8, P.clayCeladon, 'glaze');
  drawCylinderY(g, jx, 9, 12, jz, 1.8, P.clayCream, 'glaze');
  drawBeam6(g, [jx + 3, 6, jz], [jx + 2, 10, jz], 0.7, 0.7, P.clayOchre, 'glaze', { bendX: 1.4 });

  // 5. Carved wooden trail signpost (rear-right: +X, -Z, height ~1.77m)
  const px = cx + 27;
  const pz = cz - 21;
  // Stacked stone anchor cairn collar around post foot
  drawCylinderY(g, px, 0, 5, pz, 6.2, P.cobble, 'stone');
  drawEllipsoid(g, px - 3, 3, pz + 3, 3.0, 2.5, 2.8, P.cobbleWarm, 'stone');
  drawEllipsoid(g, px + 3, 3, pz - 2, 2.8, 2.2, 2.8, P.cobbleDark, 'stone');
  setSafe(g, px - 3, 5, pz + 3, P.moss, 'foliage');
  // Main oak post (y = 0..56) with iron reinforcing collar & brass finial cap
  boxSafe(g, px - 2, 0, pz - 2, px + 2, 54, pz + 2, P.oakXY, 'timber');
  boxSafe(g, px - 3, 34, pz - 3, px + 3, 36, pz + 3, P.ironDark, 'iron');
  boxSafe(g, px - 3, 47, pz - 3, px + 3, 49, pz + 3, P.ironDark, 'iron');
  boxSafe(g, px - 3, 54, pz - 3, px + 3, 55, pz + 3, P.brass, 'brass');
  drawBrassCampLantern(g, px, 58, pz + 5, P, { chainLen: 2, half: 2, bodyH: 4 });
  drawBeam6(g, [px, 53, pz], [px, 58, pz + 5], 1.1, 1.0, P.ironDark, 'iron', { bendY: 1.5 });

  // Two angled directional arrow wooden sign blades with carved dark glyphs & brass rivets
  // Upper sign pointing left (-X)
  for (let i = 0; i <= 17; i += 1) {
    const sx = px + 2 - i;
    const tipCut = i > 13 ? Math.round((i - 13) * 0.85) : 0;
    const y0 = 44 + tipCut;
    const y1 = 50 - tipCut;
    if (y0 > y1) continue;
    boxSafe(g, sx, y0, pz - 1, sx, y1, pz + 2, i >= 14 ? P.endgrain : P.oakLight, i >= 14 ? 'endgrain' : 'timber');
    if (i >= 3 && i <= 11 && (i % 3 === 0)) {
      boxSafe(g, sx, 46, pz + 2, sx + 1, 48, pz + 2, P.oakDark, 'timber');
    }
  }
  boxSafe(g, px - 1, 46, pz + 2, px + 1, 48, pz + 3, P.brassBright, 'brass');

  // Lower sign pointing right-forward (+X, +Z)
  for (let i = 0; i <= 16; i += 1) {
    const sx = px - 2 + i;
    const sz = pz + Math.round(i * 0.25);
    const tipCut = i > 12 ? Math.round((i - 12) * 0.85) : 0;
    const y0 = 33 + tipCut;
    const y1 = 39 - tipCut;
    if (y0 > y1) continue;
    boxSafe(g, sx, y0, sz - 1, sx, y1, sz + 2, i >= 13 ? P.endgrain : P.oakXY, i >= 13 ? 'endgrain' : 'timber');
    if (i >= 3 && i <= 10 && (i % 3 === 1)) {
      boxSafe(g, sx, 35, sz + 2, sx + 1, 37, sz + 2, P.oakDark, 'timber');
    }
  }
  boxSafe(g, px - 1, 35, pz + 2, px + 1, 37, pz + 3, P.brassBright, 'brass');

  // 6. Leaning carved oak walking staff resting solidly against left outer shoulder
  //    of the rune waystone monolith so it reads 100% physically supported from every angle!
  const staffBot = [wx - 11, 1, wz + 12];
  const staffTop = [wx - 5, 42, wz + 2];
  drawCylinderY(g, staffBot[0], 0, 3, staffBot[2], 1.5, P.ironDark, 'iron');
  drawBeam6(g, staffBot, staffTop, 1.15, 1.05, P.oakLight, 'timber', { bendX: -0.9, bendY: 0.4 });
  // Braided rope grip wrap mid-staff
  const gripMid = [
    Math.round(lerp(staffBot[0], staffTop[0], 0.56)),
    Math.round(lerp(staffBot[1], staffTop[1], 0.56)),
    Math.round(lerp(staffBot[2], staffTop[2], 0.56)),
  ];
  drawEllipsoid(g, gripMid[0], gripMid[1], gripMid[2], 1.8, 3.6, 1.8, P.rope, 'thatch');
  // Brass ferrule collar & dangling traveler cloth ribbon near curved staff crook
  boxSafe(g, staffTop[0] - 1, staffTop[1] - 3, staffTop[2] - 1, staffTop[0] + 1, staffTop[1] - 1, staffTop[2] + 1, P.brassBright, 'brass');
  drawBeam6(g, staffTop, [staffTop[0] - 2, staffTop[1] + 5, staffTop[2] - 1], 1.15, 1.0, P.oakLight, 'timber', { bendX: 1.6 });
  drawBeam6(g, [staffTop[0], staffTop[1] - 2, staffTop[2] + 1], [staffTop[0] - 4, staffTop[1] - 9, staffTop[2] + 4], 0.85, 0.72, P.blanketTeal, 'fabric', { bendX: -1.0 });

  return finishCamp(id, g, ctx, { forbidStaticWater: true });
}

export const CAMPSITE_B_BUILDERS = Object.freeze({
  cmp_surveyor_spyglass_and_map_easel: buildSurveyorSpyglassAndMapEasel,
  cmp_ancient_waystone_campfire_ring: buildAncientWaystoneCampfireRing,
});
