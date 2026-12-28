/**
 * @file src/content/packs/props_wilds/regional_hunting_blinds_and_ranger_caches/cachesA.js
 * Wilderness exploration micro-POIs 1-3 of
 * `pack_regional_hunting_blinds_and_ranger_caches` (vs = 0.035m):
 *   1. rng_silverwoods_canopy_ranger_blind    (whispering_forest, concord_emerald_bough)
 *   2. rng_ironthorn_snowdrift_trapper_cache  (alpine_frost_ridge, marches_ironthorn)
 *   3. rng_amber_canyon_prospector_assay_camp (amber_canyon_badlands, sunspire_sultanate)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids,
 * strictly 6-connected ladders/braces/straps/hangers, grounded at y === 0.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBeam6,
  drawBoulder,
  drawCap,
  drawCylinderY,
  drawEllipsoid,
  drawFernTuft,
  drawGroundMound,
  drawRangerLantern,
  drawRopeCoil,
  finishRangerCache,
  hash2,
  hash3,
  lerp,
  makeCappedPaint,
  makeRangerGrid,
  makeWeavePainter,
  mixHex,
  setSafe,
} from './rangerHelpers.js';

export const RANGER_VS = 0.035;

// ============================================================================
// 1. rng_silverwoods_canopy_ranger_blind
//    Leaf-woven mossy timber hunting blind on sturdy log pilings, angled wooden
//    ladder with crisp 2-vox rungs, strapped leather arrow-quiver, draped emerald
//    scout cloak, brass spyglass & case, and shuttered jade trail lantern.
// ============================================================================
export function buildSilverwoodsCanopyRangerBlind(ctx = {}) {
  const id = 'rng_silverwoods_canopy_ranger_blind';
  const mats = ['timber', 'foliage', 'soil', 'stone', 'fur', 'fabric', 'brass', 'emissive_rune'];
  const g = makeRangerGrid(80, 96, 76, RANGER_VS, mats);
  const cx = 40;
  const cz = 35;

  const P = {
    pineLogXY: makeCappedPaint('timber', 0x6f5136, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    pineLogZY: makeCappedPaint('timber', 0x5c422c, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakDeckXZ: makeCappedPaint('timber', 0x86613e, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),
    darkBark: makeCappedPaint('timber', 0x453222, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.09 }),
    birchRung: makeCappedPaint('timber', 0xc9be9f, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.06 }),
    mossStone: makeCappedPaint('ashlar', 0x6d7569, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.1 }),
    mossStoneDark: makeCappedPaint('ashlar', 0x4b5349, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.09 }),
    soilDuff: makeCappedPaint('plaster', 0x523e2a, { plane: 'xz', variance: 0.1 }),
    soilDark: makeCappedPaint('plaster', 0x3b2c1e, { plane: 'xz', variance: 0.09 }),
    leafDeep: (x, y, z) => {
      const h = hash3(x, y, z, 19);
      return h > 0.65 ? 0x3a6a38 : h > 0.3 ? 0x2b542b : 0x214223;
    },
    leafMid: (x, y, z) => {
      const h = hash3(x, y, z, 37);
      return h > 0.6 ? 0x598c44 : h > 0.25 ? 0x457638 : 0x37612d;
    },
    leafBright: (x, y, z) => (hash2(x, z, 71) > 0.45 ? 0x76aa52 : 0x5e9042),
    cloakEmerald: makeWeavePainter(0x286b4a, 0x1d5239, 5, 4),
    cloakTrim: makeWeavePainter(0xc69e46, 0xa88232, 4, 3),
    fletchCream: makeCappedPaint('silk', 0xdcd2b4, { variance: 0.05 }),
    fletchCrimson: makeCappedPaint('silk', 0xa63a2e, { variance: 0.06 }),
    ropeTan: makeCappedPaint('thatch', 0xbca068, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    leather: makeCappedPaint('fur', 0x6b4024, { variance: 0.08 }),
    leatherDark: makeCappedPaint('fur', 0x432714, { variance: 0.08 }),
    brass: makeCappedPaint('metal', 0xcfa03e, { variance: 0.06 }),
    brassDark: makeCappedPaint('metal', 0x876220, { variance: 0.07 }),
    brassBright: makeCappedPaint('metal', 0xe2c264, { variance: 0.05 }),
    jadeGlow: (x, y, z) => {
      const h = (x * 5 + y * 7 + z * 11) & 3;
      if (h === 0) return 0xaef0cc;
      if (h <= 2) return 0x44d88c;
      return 0x26a66a;
    },
  };

  // 1. Raised mossy forest-floor mound pad & stepping boulders (y = 0..2+)
  drawGroundMound(g, cx, cz + 2, 34, 30, 3, P.soilDuff, 'soil', P.leafDeep, 'foliage', {
    seed: 17,
    edgeWaveAmp: 0.1,
    topMask: (x, z, norm) => norm > 0.36 || hash2(x, z, 23) > 0.42,
  });
  drawGroundMound(g, cx, cz + 2, 26, 23, 2, P.soilDark, 'soil', P.soilDuff, 'soil', {
    seed: 29,
    topMask: (x, z) => hash2(x, z, 41) > 0.62,
  });

  // Flat stone stepping slab anchoring the ladder base at +Z
  drawBoulder(g, cx + 10, 0, cz + 26, 8.5, 2.8, 5.5, P.mossStone, P.mossStoneDark, 'stone', 11);
  // Corner piling anchor boulders
  const pX0 = cx - 18;
  const pX1 = cx + 18;
  const pZ0 = cz - 14;
  const pZ1 = cz + 14;
  for (const [px, pz, s] of [
    [pX0, pZ0, 3], [pX1, pZ0, 7], [pX0, pZ1, 13], [pX1, pZ1, 19],
  ]) {
    drawBoulder(g, px, 0, pz, 5.8, 5.2, 5.8, P.mossStone, P.mossStoneDark, 'stone', s);
    drawCap(g, px, 4, pz, 4.4, P.leafMid, 'foliage');
  }

  // Ground-level forest storytelling: ferns, mushrooms, firewood stack & coiled ranger rope
  drawFernTuft(g, cx - 26, 1, cz + 12, P.leafDeep, P.leafMid, 6, 8.5, 7.5, 13);
  drawFernTuft(g, cx + 25, 1, cz - 12, P.leafDeep, P.leafBright, 6, 8.5, 8.0, 29);
  drawFernTuft(g, cx - 24, 1, cz - 18, P.leafDeep, P.leafMid, 5, 7.5, 6.5, 43);
  // Woodland crimson-capped mushrooms nestled beside front-right & rear-left pilings
  for (const [mx, mz, mh] of [[cx + 22, cz + 8, 3], [cx + 25, cz + 11, 2], [cx - 21, cz + 2, 2]]) {
    drawCylinderY(g, mx, 1, 1 + mh, mz, 0.9, P.fletchCream, 'fabric');
    drawCap(g, mx, 2 + mh, mz, 2.0, P.fletchCrimson, 'fabric');
    setSafe(g, mx, 3 + mh, mz, P.fletchCream, 'fabric');
  }

  // Stacked dry pine firewood tucked under deck (center-left)
  for (let row = 0; row < 3; row += 1) {
    const count = 4 - row;
    for (let i = 0; i < count; i += 1) {
      const lx = cx - 11 + i * 4 + row * 2;
      const ly = 3 + row * 3;
      drawBeam6(g, [lx, ly, cz - 7], [lx, ly, cz + 5], 1.55, 1.55, P.darkBark, 'timber');
    }
  }
  // Low mossy stump stool & coiled rope leaning beside front-left piling
  drawCylinderY(g, cx - 2, 0, 10, cz + 8, 4.4, P.pineLogZY, 'timber');
  drawCap(g, cx - 2, 10, cz + 8, 4.2, P.birchRung, 'timber');
  drawRopeCoil(g, cx - 11, 2, cz + 14, 4.2, 3, P.ropeTan, 'fabric');

  // 2. Four sturdy slightly canted log pilings rising to elevated blind deck (y = 43)
  const deckY = 43;
  const topX0 = cx - 16;
  const topX1 = cx + 16;
  const topZ0 = cz - 12;
  const topZ1 = cz + 12;
  drawBeam6(g, [pX0, 1, pZ0], [topX0, deckY + 28, topZ0], 2.65, 2.15, P.pineLogXY, 'timber');
  drawBeam6(g, [pX1, 1, pZ0], [topX1, deckY + 26, topZ0], 2.65, 2.15, P.pineLogXY, 'timber');
  drawBeam6(g, [pX0, 1, pZ1], [topX0, deckY + 34, topZ1], 2.65, 2.15, P.pineLogXY, 'timber');
  drawBeam6(g, [pX1, 1, pZ1], [topX1, deckY + 32, topZ1], 2.65, 2.15, P.pineLogXY, 'timber');

  // Diagonal X-brace cross-poles binding rear and side bays cleanly
  drawBeam6(g, [pX0, 8, pZ0], [topX1, deckY - 3, topZ0], 1.25, 1.2, P.darkBark, 'timber');
  drawBeam6(g, [pX1, 8, pZ0], [topX0, deckY - 3, topZ0], 1.25, 1.2, P.darkBark, 'timber');
  drawBeam6(g, [pX0, 10, pZ0], [topX0, deckY - 4, topZ1], 1.2, 1.15, P.darkBark, 'timber');
  drawBeam6(g, [pX1, 10, pZ0], [topX1, deckY - 4, topZ1], 1.2, 1.15, P.darkBark, 'timber');
  // Rope lashings at X-brace junctions
  for (const [lx, ly, lz] of [
    [cx, 25, topZ0], [topX0, 24, cz], [topX1, 24, cz],
  ]) {
    boxSafe(g, lx - 2, ly - 2, lz - 2, lx + 2, ly + 2, lz + 2, P.leatherDark, 'fur');
  }

  // Heavy notch-cut floor bearers & overhanging slatted deck platform
  for (const bz of [topZ0, cz, topZ1]) {
    drawBeam6(g, [topX0 - 6, deckY - 2, bz], [topX1 + 6, deckY - 2, bz], 1.75, 1.75, P.darkBark, 'timber');
  }
  boxSafe(g, topX0 - 4, deckY, topZ0 - 4, topX1 + 4, deckY + 2, topZ1 + 4, P.oakDeckXZ, 'timber');
  // Clear ladder entry notch on front-right deck edge
  clearBoxSafe(g, cx + 4, deckY, topZ1 + 1, cx + 16, deckY + 2, topZ1 + 4);

  // 3. Chest-high woven mossy timber parapet walls with open trail-viewing embrasures
  const wallTopY = deckY + 17;
  // Back solid timber wall with external framing posts, rear peek-slit & climbing moss vines
  for (let y = deckY + 3; y <= wallTopY + 3; y += 1) {
    const shade = (y % 4 === 0) ? P.darkBark : P.pineLogXY;
    boxSafe(g, topX0 - 1, y, topZ0 - 2, topX1 + 1, y, topZ0 + 1, shade, 'timber');
  }
  // Shuttered rear trail-watch peek slit framed in dark oak trim
  clearBoxSafe(g, cx - 6, deckY + 12, topZ0 - 2, cx + 6, deckY + 16, topZ0 + 1);
  boxSafe(g, cx - 7, deckY + 11, topZ0 - 3, cx + 7, deckY + 12, topZ0 - 2, P.darkBark, 'timber');
  boxSafe(g, cx - 7, deckY + 16, topZ0 - 3, cx + 7, deckY + 17, topZ0 - 2, P.darkBark, 'timber');
  boxSafe(g, cx - 1, deckY + 12, topZ0 - 2, cx + 1, deckY + 16, topZ0 - 1, P.darkBark, 'timber');
  // External rear spare-rope sling & climbing moss ivy strips
  boxSafe(g, topX0 + 3, deckY + 4, topZ0 - 3, topX0 + 6, deckY + 19, topZ0 - 2, P.leafMid, 'foliage');
  boxSafe(g, topX1 - 6, deckY + 6, topZ0 - 3, topX1 - 3, deckY + 17, topZ0 - 2, P.leafDeep, 'foliage');
  drawRopeCoil(g, cx + 9, deckY + 9, topZ0 - 4, 3.0, 2, P.ropeTan, 'fabric');
  // Left & Right side walls with wide arrow-slit viewing apertures
  boxSafe(g, topX0 - 2, deckY + 3, topZ0, topX0 + 1, deckY + 14, topZ1, P.pineLogZY, 'timber');
  boxSafe(g, topX0 - 2, deckY + 14, topZ0, topX0 + 1, wallTopY, topZ1 - 6, P.pineLogZY, 'timber');
  boxSafe(g, topX1 - 1, deckY + 3, topZ0, topX1 + 2, deckY + 14, topZ1, P.pineLogZY, 'timber');
  boxSafe(g, topX1 - 1, deckY + 14, topZ0, topX1 + 2, wallTopY, topZ1 - 6, P.pineLogZY, 'timber');
  // Front parapet wall (left two-thirds enclosed, right side open to ladder landing)
  boxSafe(g, topX0 - 1, deckY + 3, topZ1 - 1, cx + 3, deckY + 14, topZ1 + 2, P.pineLogXY, 'timber');
  // Wide projecting front viewing ledge shelf
  boxSafe(g, topX0 - 2, deckY + 15, topZ1 - 2, cx + 4, deckY + 16, topZ1 + 4, P.oakDeckXZ, 'timber');
  // Upper front lintel crossbeam linking corner posts
  boxSafe(g, topX0 - 4, deckY + 31, topZ1 - 1, topX1 + 4, deckY + 34, topZ1 + 1, P.darkBark, 'timber');
  boxSafe(g, topX0 - 3, deckY + 25, topZ0 - 1, topX1 + 3, deckY + 28, topZ0 + 1, P.darkBark, 'timber');
  // Moss cushions nestled along wall sills
  for (let x = topX0 + 1; x <= cx + 1; x += 5) {
    if (hash2(x, topZ1, 88) > 0.35) {
      boxSafe(g, x, deckY + 16, topZ1 + 2, x + 2, deckY + 17, topZ1 + 4, P.leafMid, 'foliage');
    }
  }

  // 4. Sturdy angled wooden ladder leading directly from stepping stone to deck notch
  const ladX0 = cx + 6;
  const ladX1 = cx + 15;
  const ladZBot = cz + 25;
  const ladZTop = topZ1 + 1;
  drawBeam6(g, [ladX0, 1, ladZBot], [ladX0, deckY + 5, ladZTop], 1.25, 1.15, P.darkBark, 'timber');
  drawBeam6(g, [ladX1, 1, ladZBot], [ladX1, deckY + 5, ladZTop], 1.25, 1.15, P.darkBark, 'timber');
  // 6 evenly spaced 2-vox-thick birch ladder rungs surviving LOD1 cleanly
  for (let r = 0; r < 6; r += 1) {
    const t = (r + 0.65) / 6.6;
    const ry = Math.round(lerp(2, deckY, t));
    const rz = Math.round(lerp(ladZBot, ladZTop, t));
    boxSafe(g, ladX0, ry, rz - 1, ladX1, ry + 1, rz + 1, P.birchRung, 'timber');
  }

  // 5. Leaf-woven mossy timber camouflage canopy roof (sloped toward rear -Z)
  for (let x = topX0 - 8; x <= topX1 + 8; x += 1) {
    for (let z = topZ0 - 8; z <= topZ1 + 9; z += 1) {
      const tz = (z - (topZ0 - 8)) / (topZ1 + 9 - (topZ0 - 8));
      const sag = Math.sin((x - cx) * 0.14) * 1.4;
      const baseRoofY = Math.round(lerp(deckY + 25, deckY + 35, tz) + sag);
      // Timber rafter/lath deck underneath
      boxSafe(g, x, baseRoofY, z, x, baseRoofY + 1, z, P.darkBark, 'timber');
      // Thick organic leaf-woven camouflage bough layer crowning the blind roof
      const tuft = hash2(x, z, 101) > 0.55 ? 2 : hash2(x, z, 103) > 0.25 ? 1 : 0;
      const leafTop = baseRoofY + 2 + tuft + (tz > 0.3 && tz < 0.78 && Math.abs(x - cx) < 16 ? 2 : 0);
      const leafCol = (y) => (y >= baseRoofY + 4 ? P.leafBright : y >= baseRoofY + 3 ? P.leafMid : P.leafDeep);
      for (let y = baseRoofY + 2; y <= leafTop; y += 1) {
        setSafe(g, x, y, z, leafCol(y), 'foliage');
      }
    }
  }
  // Draping camouflage vine curtains (pulled clear of the front-left jade lantern!)
  for (const [vx, vz, len] of [
    [topX0 + 1, topZ1 + 8, 7], [topX0 + 12, topZ1 + 8, 8],
    [topX1 + 4, topZ1 + 7, 10], [topX0 - 7, cz - 2, 9], [topX1 + 7, cz + 2, 9],
    [topX0 - 6, topZ0 - 6, 8], [topX1 + 5, topZ0 - 6, 7],
  ]) {
    boxSafe(g, vx, deckY + 34 - len, vz, vx + 1, deckY + 36, vz + 1, P.leafMid, 'foliage');
    boxSafe(g, vx, deckY + 34 - len, vz, vx + 1, deckY + 36 - len, vz + 1, P.leafBright, 'foliage');
  }
  // Projecting dark bark rafter tails visible along front and rear roof eaves
  for (let rx = topX0 - 4; rx <= topX1 + 4; rx += 8) {
    boxSafe(g, rx, deckY + 33, topZ1 + 7, rx + 1, deckY + 35, topZ1 + 10, P.darkBark, 'timber');
    boxSafe(g, rx, deckY + 23, topZ0 - 10, rx + 1, deckY + 25, topZ0 - 7, P.darkBark, 'timber');
  }

  // 6. Draped emerald scout cloak hanging over front-left parapet rail
  const clkX0 = topX0 + 1;
  const clkX1 = topX0 + 12;
  for (let x = clkX0; x <= clkX1; x += 1) {
    const fold = Math.round(Math.sin((x - clkX0) * 0.65) * 1.1);
    const hemY = deckY + 2 - (Math.abs(x - (clkX0 + 5)) < 4 ? 3 : 0);
    // Over top of front ledge
    boxSafe(g, x, deckY + 15, topZ1 + 1, x, deckY + 17, topZ1 + 4, P.cloakEmerald, 'fabric');
    // Hanging drape slab (2 vox deep for crisp emerald silhouette at LOD1)
    for (let y = hemY; y <= deckY + 16; y += 1) {
      const col = y <= hemY + 2 ? P.cloakTrim : P.cloakEmerald;
      boxSafe(g, x, y, topZ1 + 3 + (fold > 0 ? 1 : 0), x, y, topZ1 + 4 + (fold > 0 ? 1 : 0), col, 'fabric');
    }
  }
  // Draped pointed cloak hood & brass clasp button on the ledge
  drawEllipsoid(g, clkX0 + 5, deckY + 18, topZ1 + 1, 3.6, 2.2, 3.0, P.cloakEmerald, 'fabric');
  boxSafe(g, clkX0 + 4, deckY + 16, topZ1 + 4, clkX0 + 6, deckY + 17, topZ1 + 5, P.brassBright, 'brass');

  // 7. Brass spyglass & leather spyglass case resting on front viewing ledge
  const sgX = cx - 3;
  const sgZ = topZ1 + 1;
  // Leather cylindrical case lying parallel to front rail
  boxSafe(g, sgX - 6, deckY + 17, sgZ - 3, sgX + 1, deckY + 20, sgZ, P.leather, 'fur');
  boxSafe(g, sgX - 3, deckY + 17, sgZ - 3, sgX - 2, deckY + 20, sgZ, P.brass, 'brass');
  // Extending brass spyglass angled slightly upward with dark lens bezel collar
  drawBeam6(g, [sgX + 2, deckY + 18, sgZ - 2], [sgX + 5, deckY + 22, sgZ + 6], 1.35, 1.85, P.brass, 'brass');
  boxSafe(g, sgX + 4, deckY + 20, sgZ + 5, sgX + 6, deckY + 23, sgZ + 7, P.brassDark, 'brass');
  boxSafe(g, sgX + 4, deckY + 21, sgZ + 7, sgX + 6, deckY + 22, sgZ + 7, P.soilDark, 'soil');

  // 8. Strapped leather arrow-quiver on front-right corner post with projecting fletched arrows
  const qx = topX1 + 2;
  const qz = topZ1 + 2;
  drawBeam6(g, [qx, deckY + 12, qz], [qx + 2, deckY + 26, qz + 1], 2.5, 2.9, P.leather, 'fur');
  // Leather mounting straps & brass buckles binding quiver straight into the corner post
  boxSafe(g, topX1 - 1, deckY + 16, topZ1 - 1, qx + 2, deckY + 17, qz + 2, P.leatherDark, 'fur');
  boxSafe(g, topX1 - 1, deckY + 22, topZ1 - 1, qx + 3, deckY + 23, qz + 3, P.leatherDark, 'fur');
  boxSafe(g, qx + 1, deckY + 16, qz + 2, qx + 2, deckY + 17, qz + 3, P.brassBright, 'brass');
  boxSafe(g, qx + 2, deckY + 22, qz + 2, qx + 3, deckY + 23, qz + 3, P.brassBright, 'brass');
  // 4 fanned arrow shafts with vivid cream & crimson fletchings (2 vox thick!)
  for (const [dx, dz, fCol] of [
    [0, 0, P.fletchCream], [2, -1, P.fletchCrimson], [3, 1, P.fletchCream], [1, 2, P.fletchCrimson],
  ]) {
    drawBeam6(g, [qx + 1, deckY + 25, qz + 1], [qx + 2 + dx, deckY + 32, qz + 1 + dz], 0.72, 0.72, P.birchRung, 'timber');
    boxSafe(g, qx + 2 + dx, deckY + 31, qz + dz, qx + 3 + dx, deckY + 33, qz + 1 + dz, fCol, 'fabric');
  }

  // 9. Shuttered jade trail lantern suspended from cantilevered front-left beam
  const lanX = topX0 - 6;
  const lanZ = topZ1 + 1;
  boxSafe(g, topX0 - 7, deckY + 31, topZ1 - 1, topX0 + 1, deckY + 34, topZ1 + 2, P.darkBark, 'timber');
  drawRangerLantern(g, lanX, deckY + 19, lanZ, {
    frameCol: P.brassDark,
    frameMat: 'brass',
    hoodCol: P.brass,
    hoodMat: 'brass',
    glowCol: P.jadeGlow,
    coreHalfW: 2,
    coreH: 5,
    shuttered: true,
    hangTopY: deckY + 32,
  });

  // Rear deck ranger satchel resting beside the interior lookout bench
  boxSafe(g, topX0 + 2, deckY + 3, topZ0 + 3, cx + 6, deckY + 9, topZ0 + 9, P.pineLogXY, 'timber');
  boxSafe(g, cx + 10, deckY + 3, topZ0 + 4, topX1 - 3, deckY + 9, topZ0 + 11, P.leatherDark, 'fur');
  boxSafe(g, cx + 11, deckY + 6, topZ0 + 10, cx + 14, deckY + 7, topZ0 + 11, P.brass, 'brass');

  return finishRangerCache(id, g, ctx);
}

// ============================================================================
// 2. rng_ironthorn_snowdrift_trapper_cache
//    Elevated notched-pine bear-proof wilderness supply crib with iron
//    anti-climb stilt collars, snow-dusted shake roof, bundled winter pelts,
//    leaning wooden climbing snowshoes, iron-banded ration chest, and warm
//    amber trail beacon.
// ============================================================================
export function buildIronthornSnowdriftTrapperCache(ctx = {}) {
  const id = 'rng_ironthorn_snowdrift_trapper_cache';
  const mats = ['timber', 'stone', 'snow', 'fur', 'iron', 'brass', 'fabric', 'emissive_rune'];
  const g = makeRangerGrid(80, 94, 76, RANGER_VS, mats);
  const cx = 40;
  const cz = 36;

  const P = {
    pineWallXY: makeCappedPaint('timber', 0x795131, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 }),
    pineWallZY: makeCappedPaint('timber', 0x674429, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 }),
    pineDark: makeCappedPaint('timber', 0x4b311d, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    shakeRoof: makeCappedPaint('tile', 0x5c4738, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 }),
    ashWood: makeCappedPaint('timber', 0xb68b5c, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.07 }),
    granite: makeCappedPaint('ashlar', 0x6d747d, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 }),
    graniteDark: makeCappedPaint('ashlar', 0x494f57, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.09 }),
    snowBright: (x, y, z) => (hash3(x, y, z, 11) > 0.45 ? 0xdce6f0 : 0xcddbe8),
    snowShadow: (x, y, z) => (hash2(x, z, 37) > 0.5 ? 0xb4c7da : 0x9fb5cb),
    wolfPelt: makeCappedPaint('fur', 0x919599, { variance: 0.09 }),
    wolfDark: makeCappedPaint('fur', 0x52565c, { variance: 0.09 }),
    foxPelt: makeCappedPaint('fur', 0xb87344, { variance: 0.08 }),
    leather: makeCappedPaint('fur', 0x663e23, { variance: 0.08 }),
    iron: makeCappedPaint('metal', 0x3b424c, { variance: 0.07 }),
    ironDark: makeCappedPaint('metal', 0x262b33, { variance: 0.07 }),
    ironEdge: makeCappedPaint('metal', 0x6f7987, { variance: 0.06 }),
    brass: makeCappedPaint('metal', 0xd1a23d, { variance: 0.06 }),
    brassDark: makeCappedPaint('metal', 0x876420, { variance: 0.07 }),
    bannerCrimson: makeWeavePainter(0x9a2f2b, 0x7c2320, 4, 4),
    ropeHemp: makeWeavePainter(0xbba06a, 0x9e834e, 3, 3),
    beaconGlow: (x, y, z) => {
      const h = (x * 5 + y * 11 + z * 7) % 5;
      if (h === 0) return 0xf0e490;
      if (h <= 2) return 0xf0b238;
      return 0xe47420;
    },
  };

  // 1. Alpine scree & wind-rippled snowdrift base (y = 0..5)
  drawGroundMound(g, cx, cz + 1, 34, 30, 3, P.graniteDark, 'stone', P.snowBright, 'snow', {
    seed: 31,
    edgeWaveAmp: 0.11,
    topMask: (x, z, norm) => norm < 0.92 || hash2(x, z, 59) > 0.35,
  });
  drawGroundMound(g, cx - 10, cz - 8, 20, 18, 4, P.snowShadow, 'snow', P.snowBright, 'snow', { seed: 47 });
  drawBoulder(g, cx - 22, 0, cz - 14, 7.5, 6.0, 7.0, P.granite, P.graniteDark, 'stone', 19);
  drawBoulder(g, cx + 23, 0, cz - 12, 6.5, 5.2, 6.5, P.granite, P.graniteDark, 'stone', 29);
  drawBoulder(g, cx + 20, 0, cz + 19, 5.8, 3.8, 5.0, P.granite, P.graniteDark, 'stone', 41);

  // 2. Elevated bear-proof notched-pine stilts with iron anti-climb flashing collars
  const stiltX0 = cx - 16;
  const stiltX1 = cx + 16;
  const stiltZ0 = cz - 12;
  const stiltZ1 = cz + 10;
  const cribBaseY = 30;

  for (const [sx, sz] of [
    [stiltX0, stiltZ0], [stiltX1, stiltZ0], [stiltX0, stiltZ1], [stiltX1, stiltZ1],
  ]) {
    // Stacked alpine cairn stone footing
    drawBoulder(g, sx, 0, sz, 5.2, 4.6, 5.2, P.granite, P.graniteDark, 'stone', sx + sz);
    // Stout pine stilt rising to crib bearers
    drawCylinderY(g, sx, 2, cribBaseY, sz, 2.7, P.pineDark, 'timber');
    // Flared iron anti-climb bear baffle collar wrapped around mid-stilt
    drawCap(g, sx, 15, sz, 4.6, P.iron, 'iron');
    drawCap(g, sx, 16, sz, 4.1, P.ironEdge, 'iron');
    drawCap(g, sx, 17, sz, 3.5, P.iron, 'iron');
    drawCylinderY(g, sx, 18, 20, sz, 3.0, P.ironDark, 'iron');
  }
  // Small dry birch/pine firewood bundle tucked beside front-right stilt for balance
  for (let row = 0; row < 2; row += 1) {
    for (let i = 0; i < 3 - row; i += 1) {
      drawBeam6(g, [stiltX1 - 3 + i * 3 + row, 3 + row * 3, stiltZ1 - 6], [stiltX1 - 3 + i * 3 + row, 3 + row * 3, stiltZ1 + 3], 1.4, 1.4, P.pineDark, 'timber');
    }
  }
  // Sub-crib stone dunnage pallet supporting the iron-banded ration chest (center-front!)
  boxSafe(g, cx - 10, 2, cz - 2, cx + 10, 5, cz + 14, P.granite, 'stone');
  boxSafe(g, cx - 9, 5, cz - 1, cx + 9, 6, cz + 13, P.pineDark, 'timber');

  // Heavy iron-banded ration chest resting visibly under the raised crib shelter
  const chX0 = cx - 7;
  const chX1 = cx + 7;
  const chZ0 = cz + 1;
  const chZ1 = cz + 11;
  boxSafe(g, chX0, 7, chZ0, chX1, 15, chZ1, P.pineWallXY, 'timber');
  // Domed chest lid
  boxSafe(g, chX0, 16, chZ0 + 1, chX1, 17, chZ1 - 1, P.pineDark, 'timber');
  boxSafe(g, chX0 + 1, 18, chZ0 + 2, chX1 - 1, 18, chZ1 - 2, P.pineWallXY, 'timber');
  // Three forged iron straps & brass lock plate
  for (const bx of [chX0 + 1, cx, chX1 - 1]) {
    boxSafe(g, bx - 1, 7, chZ0 - 1, bx, 18, chZ1 + 1, P.iron, 'iron');
    boxSafe(g, bx - 1, 18, chZ0 + 1, bx, 19, chZ1 - 1, P.ironEdge, 'iron');
  }
  boxSafe(g, cx - 2, 12, chZ1 + 1, cx + 2, 15, chZ1 + 2, P.brass, 'brass');
  drawRopeCoil(g, cx + 11, 6, cz + 8, 3.6, 3, P.ropeHemp, 'fabric');

  // 3. Elevated crib floor platform & interlocking saddle-notched pine log box
  boxSafe(g, stiltX0 - 4, cribBaseY, stiltZ0 - 4, stiltX1 + 4, cribBaseY + 2, stiltZ1 + 10, P.pineDark, 'timber');
  boxSafe(g, stiltX0 - 3, cribBaseY + 2, stiltZ0 - 3, stiltX1 + 3, cribBaseY + 3, stiltZ1 + 9, P.pineWallXY, 'timber');

  const wallY0 = cribBaseY + 4;
  const wallY1 = cribBaseY + 28;
  // Notched corner log ends projecting 3 vox past each side
  for (let y = wallY0; y <= wallY1; y += 1) {
    const isLogRow = (y - wallY0) % 4;
    const protrude = isLogRow < 2 ? 3 : 0;
    const cXY = isLogRow === 3 ? P.pineDark : P.pineWallXY;
    const cZY = isLogRow === 3 ? P.pineDark : P.pineWallZY;
    // Front & rear walls
    boxSafe(g, stiltX0 - 1 - protrude, y, stiltZ0 - 1, stiltX1 + 1 + protrude, y, stiltZ0 + 1, cXY, 'timber');
    boxSafe(g, stiltX0 - 1 - protrude, y, stiltZ1 - 1, stiltX1 + 1 + protrude, y, stiltZ1 + 1, cXY, 'timber');
    // Left & right walls
    const pZ = isLogRow >= 2 ? 3 : 0;
    boxSafe(g, stiltX0 - 1, y, stiltZ0 - 1 - pZ, stiltX0 + 1, y, stiltZ1 + 1 + pZ, cZY, 'timber');
    boxSafe(g, stiltX1 - 1, y, stiltZ0 - 1 - pZ, stiltX1 + 1, y, stiltZ1 + 1 + pZ, cZY, 'timber');
  }
  // Solid attic gable triangles closing front & back walls cleanly
  for (let dy = 0; dy <= 17; dy += 1) {
    const halfW = Math.max(0, Math.round(18 * (1 - dy / 18)));
    boxSafe(g, cx - halfW, wallY1 + 1 + dy, stiltZ0 - 1, cx + halfW, wallY1 + 1 + dy, stiltZ0 + 1, P.pineWallXY, 'timber');
    boxSafe(g, cx - halfW, wallY1 + 1 + dy, stiltZ1 - 1, cx + halfW, wallY1 + 1 + dy, stiltZ1 + 1, P.pineWallXY, 'timber');
  }

  // Heavy battened crib front door (+Z) with forged iron hinges & brass latch
  boxSafe(g, cx - 6, wallY0 + 1, stiltZ1 + 1, cx + 6, wallY0 + 20, stiltZ1 + 2, P.pineDark, 'timber');
  boxSafe(g, cx - 5, wallY0 + 2, stiltZ1 + 2, cx + 5, wallY0 + 19, stiltZ1 + 2, P.pineWallXY, 'timber');
  for (const hy of [wallY0 + 5, wallY0 + 16]) {
    boxSafe(g, cx - 6, hy, stiltZ1 + 2, cx + 1, hy + 1, stiltZ1 + 3, P.iron, 'iron');
  }
  boxSafe(g, cx + 3, wallY0 + 9, stiltZ1 + 2, cx + 5, wallY0 + 12, stiltZ1 + 3, P.brass, 'brass');
  // Rear wall shuttered frost louver vent, iron tie-bars & leaning spare timber brace
  boxSafe(g, cx - 5, wallY0 + 10, stiltZ0 - 2, cx + 5, wallY0 + 19, stiltZ0 - 1, P.pineDark, 'timber');
  for (let vy = wallY0 + 12; vy <= wallY0 + 17; vy += 2) {
    boxSafe(g, cx - 4, vy, stiltZ0 - 3, cx + 4, vy, stiltZ0 - 2, P.ashWood, 'timber');
  }
  boxSafe(g, stiltX0 + 3, wallY0 + 13, stiltZ0 - 2, stiltX0 + 6, wallY0 + 15, stiltZ0 - 1, P.iron, 'iron');
  boxSafe(g, stiltX1 - 6, wallY0 + 13, stiltZ0 - 2, stiltX1 - 3, wallY0 + 15, stiltZ0 - 1, P.iron, 'iron');
  // Brass iron-ring hanger & snow-dusted rear eave shelf
  boxSafe(g, stiltX0 + 2, wallY0 + 3, stiltZ0 - 4, stiltX1 - 2, wallY0 + 5, stiltZ0 - 1, P.pineDark, 'timber');
  drawRopeCoil(g, cx + 7, wallY0 + 6, stiltZ0 - 3, 2.8, 2, P.ropeHemp, 'fabric');

  // 4. Steeply pitched snow-dusted shake roof with organic wind-blown drifts & finials
  const ridgeY = wallY1 + 24;
  for (let z = stiltZ0 - 7; z <= stiltZ1 + 13; z += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const adx = Math.abs(dx);
      const roofY = Math.round(ridgeY - adx * 0.96);
      const thick = 3;
      boxSafe(g, cx + dx, roofY - thick, z, cx + dx, roofY, z, P.shakeRoof, 'timber');
      // Painterly undulating wind-blown snow pillows exposing natural cedar shake patches
      const pillow = Math.sin(z * 0.28 + dx * 0.19) * 1.15 + Math.cos(z * 0.17 - dx * 0.25) * 0.95;
      const windBias = dx < -2 ? 1.8 : 0.7;
      const shakePeek = dx > 4 && adx > 6 && adx < 19 && pillow < -0.55 && hash2(Math.floor((cx + dx) / 2), Math.floor(z / 2), 67) > 0.35;
      if (!shakePeek) {
        const snowH = Math.max(1, Math.round(windBias + pillow + (adx >= 19 ? 1.2 : 0.3)));
        for (let y = roofY + 1; y <= roofY + snowH; y += 1) {
          setSafe(g, cx + dx, y, z, y === roofY + snowH ? P.snowBright : P.snowShadow, 'snow');
        }
      }
    }
  }
  // Carved timber bargeboards & crossed dragon-gable finial projecting at front & back
  for (const fz of [stiltZ1 + 12, stiltZ0 - 6]) {
    drawBeam6(g, [cx - 2, ridgeY - 2, fz], [cx + 5, ridgeY + 7, fz], 1.15, 0.95, P.pineDark, 'timber');
    drawBeam6(g, [cx + 2, ridgeY - 2, fz], [cx - 5, ridgeY + 7, fz], 1.15, 0.95, P.pineDark, 'timber');
  }
  // Ridge pole cap
  boxSafe(g, cx - 2, ridgeY - 1, stiltZ0 - 7, cx + 2, ridgeY + 2, stiltZ1 + 13, P.pineDark, 'timber');
  boxSafe(g, cx - 2, ridgeY + 2, stiltZ0 - 7, cx + 2, ridgeY + 4, stiltZ1 + 13, P.snowBright, 'snow');

  // 5. Bundled winter pelts (`fur`) lashed to porch rail & side wall rack
  // Draped irregular silver wolf pelt over front-left porch rail (tapered hide + tail!)
  for (let x = stiltX0 - 1; x <= stiltX0 + 8; x += 1) {
    const u = (x - (stiltX0 + 3.5)) / 4.5;
    const isPaw = Math.abs(u) > 0.65;
    const isTail = Math.abs(u) < 0.28;
    const hemY = isTail ? cribBaseY - 1 : isPaw ? cribBaseY + 2 : cribBaseY + 4;
    boxSafe(g, x, cribBaseY + 10, stiltZ1 + 6, x, cribBaseY + 12, stiltZ1 + 9, P.wolfPelt, 'fur');
    for (let y = hemY; y <= cribBaseY + 11; y += 1) {
      const col = isTail || (Math.abs(u) < 0.36 && y > cribBaseY + 3) ? P.wolfDark : P.wolfPelt;
      boxSafe(g, x, y, stiltZ1 + 7, x, y, stiltZ1 + 9, col, 'fur');
    }
  }
  // Supporting porch rail bar
  drawBeam6(g, [stiltX0 - 3, cribBaseY + 11, stiltZ1 + 7], [cx - 6, cribBaseY + 11, stiltZ1 + 7], 1.1, 1.1, P.pineDark, 'timber');
  drawBeam6(g, [stiltX0 - 2, cribBaseY + 2, stiltZ1 + 7], [stiltX0 - 2, cribBaseY + 12, stiltZ1 + 7], 1.1, 1.1, P.pineDark, 'timber');
  drawBeam6(g, [cx - 7, cribBaseY + 2, stiltZ1 + 7], [cx - 7, cribBaseY + 12, stiltZ1 + 7], 1.1, 1.1, P.pineDark, 'timber');
  // Folded fox-and-wolf pelt bundle lashed onto right exterior rack
  boxSafe(g, stiltX1 + 1, wallY0 + 3, stiltZ0 + 3, stiltX1 + 5, wallY0 + 14, stiltZ1 - 2, P.foxPelt, 'fur');
  boxSafe(g, stiltX1 + 1, wallY0 + 15, stiltZ0 + 4, stiltX1 + 4, wallY0 + 21, stiltZ1 - 3, P.wolfPelt, 'fur');
  for (const lz of [stiltZ0 + 6, stiltZ1 - 5]) {
    boxSafe(g, stiltX1 + 1, wallY0 + 3, lz, stiltX1 + 5, wallY0 + 21, lz + 1, P.leather, 'fur');
    boxSafe(g, stiltX1 + 5, wallY0 + 11, lz, stiltX1 + 6, wallY0 + 12, lz + 1, P.brass, 'brass');
  }

  // 6. Leaning wooden climbing snowshoes & crampons against front-left piling
  for (const [offX, tiltZ] of [[-7, 0], [-1, 2]]) {
    const baseSX = stiltX0 + offX;
    const baseSZ = stiltZ1 + 10 + tiltZ;
    // Oval ash-wood bent frame (2 vox thick so silhouette survives LOD1!)
    for (let i = 0; i < 20; i += 1) {
      const a = (i / 20) * Math.PI * 2;
      const sx = baseSX + Math.cos(a) * 3.1;
      const tH = (Math.sin(a) + 1) * 0.5;
      const sy = 2 + tH * 19;
      const sz = lerp(baseSZ, stiltZ1 + 2, tH);
      boxSafe(g, sx, sy, sz, sx + 1, sy + 1, sz + 1, P.ashWood, 'timber');
    }
    // Cross-webbing & iron climbing crampon cleats
    for (let k = 0; k < 4; k += 1) {
      const tH = 0.25 + k * 0.16;
      const sy = 2 + tH * 19;
      const sz = lerp(baseSZ, stiltZ1 + 2, tH);
      drawBeam6(g, [baseSX - 2, sy, sz], [baseSX + 3, sy, sz], 0.72, 0.72, P.leather, 'fur');
    }
    boxSafe(g, baseSX - 1, 8, lerp(baseSZ, stiltZ1 + 2, 0.35) + 1, baseSX + 2, 11, lerp(baseSZ, stiltZ1 + 2, 0.35) + 2, P.ironEdge, 'iron');
  }

  // 7. Warm amber fuel beacon lantern hanging from forged iron gable bracket
  const lanZ = stiltZ1 + 12;
  boxSafe(g, cx - 2, ridgeY - 6, stiltZ1, cx + 2, ridgeY - 4, lanZ + 2, P.iron, 'iron');
  drawRangerLantern(g, cx, ridgeY - 19, lanZ, {
    frameCol: P.iron,
    frameMat: 'iron',
    hoodCol: P.brass,
    hoodMat: 'brass',
    glowCol: P.beaconGlow,
    coreHalfW: 2,
    coreH: 5,
    shuttered: false,
    hangTopY: ridgeY - 5,
  });

  // 8. Bold crimson-and-ivory alpine trail marker pennant lashed to corner cairn pole
  const mpX = stiltX1 + 7;
  const mpZ = stiltZ0 + 1;
  drawBoulder(g, mpX, 0, mpZ, 4.6, 4.2, 4.6, P.granite, P.graniteDark, 'stone', 73);
  drawBeam6(g, [mpX, 1, mpZ], [mpX + 1, 74, mpZ], 1.35, 1.15, P.pineDark, 'timber');
  for (let dx = 0; dx <= 12; dx += 1) {
    const h = Math.max(2, Math.round(10 * (1 - dx / 15)));
    const sway = Math.round(Math.sin(dx * 0.45) * 1.1);
    const col = dx >= 2 && dx <= 4 ? P.snowBright : P.bannerCrimson;
    boxSafe(g, mpX + 1 + dx, 71 - h, mpZ + sway, mpX + 1 + dx, 71, mpZ + sway + 1, col, 'fabric');
  }

  return finishRangerCache(id, g, ctx);
}

// ============================================================================
// 3. rng_amber_canyon_prospector_assay_camp
//    Striped ochre-and-indigo desert shade tarp tied over a red sandstone
//    boulder shelf, timber ore-sieve cradle, dry leather flasks, amber crystal
//    specimen crate, prospector pickaxe, and glowing desert watch-lantern.
// ============================================================================
export function buildAmberCanyonProspectorAssayCamp(ctx = {}) {
  const id = 'rng_amber_canyon_prospector_assay_camp';
  const mats = ['sand', 'stone', 'timber', 'fabric', 'fur', 'iron', 'brass', 'emissive_rune'];
  const g = makeRangerGrid(84, 88, 76, RANGER_VS, mats);
  const cx = 42;
  const cz = 37;

  const P = {
    sandWarm: (x, y, z) => {
      const ripple = Math.sin(x * 0.25 + z * 0.14);
      return ripple > 0.35 ? 0xdec08a : ripple < -0.35 ? 0xc0965e : 0xd1ab74;
    },
    sandDark: makeCappedPaint('plaster', 0xa87c4a, { plane: 'xz', variance: 0.08 }),
    redrock: (x, y, z) => {
      const band = Math.floor(y / 5) % 4;
      if (band === 0) return mixHex(0x9a4c32, 0x843f28, hash2(x, z, 11));
      if (band === 1) return mixHex(0xb86640, 0x9e5434, hash2(x, z, 17));
      if (band === 2) return mixHex(0xc98050, 0xad683e, hash2(x, z, 23));
      return mixHex(0x88442e, 0x6f3524, hash2(x, z, 31));
    },
    redrockDark: makeCappedPaint('ashlar', 0x6e3726, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 }),
    timberXY: makeCappedPaint('timber', 0x8c623b, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    timberDark: makeCappedPaint('timber', 0x5c3e24, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.09 }),
    tarpStripe: (x, y, z) => {
      const s = Math.abs(Math.floor((x + 6) / 6)) % 4;
      if (s === 0) return 0xc98a2e;
      if (s === 1) return 0x263f66;
      if (s === 2) return 0xddd0b0;
      return 0xb8642c;
    },
    tarpIndigo: makeWeavePainter(0x263f66, 0x1c2f4f, 4, 4),
    ropeTan: makeCappedPaint('thatch', 0xc4a46a, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    leather: makeCappedPaint('fur', 0x7a4826, { variance: 0.08 }),
    leatherLight: makeCappedPaint('fur', 0xa66f3e, { variance: 0.07 }),
    iron: makeCappedPaint('metal', 0x3b4048, { variance: 0.07 }),
    steel: makeCappedPaint('metal', 0x9aa4b2, { variance: 0.06 }),
    brass: makeCappedPaint('metal', 0xd69a2c, { variance: 0.06 }),
    amberBright: makeCappedPaint('metal', 0xe6b43e, { variance: 0.05 }),
    amberGlow: (x, y, z) => {
      const h = (x * 7 + y * 5 + z * 13) % 4;
      if (h === 0) return 0xf0e088;
      if (h <= 2) return 0xf0a62c;
      return 0xdc6e18;
    },
  };

  // 1. Rippled canyon sand base & layered red sandstone boulder shelf (-Z/-X overhang)
  drawGroundMound(g, cx, cz + 2, 36, 31, 3, P.sandDark, 'sand', P.sandWarm, 'sand', { seed: 61, edgeWaveAmp: 0.1 });
  // Tiered stepped red-sandstone crescent cliff with craggy crown (stops below rear tarp!)
  for (let y = 0; y <= 41; y += 1) {
    const t = y / 41;
    const rx = lerp(31, 20, t * 0.68);
    const rz = lerp(15, 9.5, t * 0.72);
    const offX = lerp(-6, -10, t);
    const offZ = lerp(-15, -20, t);
    for (let dz = -Math.ceil(rz + 2); dz <= Math.ceil(rz + 2); dz += 1) {
      for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx += 1) {
        const wave = 1.0 + 0.1 * Math.sin(dx * 0.25 + y * 0.12) + 0.08 * Math.cos(dz * 0.35 - y * 0.1);
        const d = Math.hypot(dx / rx, dz / rz) / wave;
        if (d <= 1.0) {
          // Carved horizontal flat assay table shelf ledge on front face around y = 18..20
          if (y > 20 && y < 34 && dz > rz * 0.25 && dx > -12 && dx < 14) continue;
          const isLow = d > 0.92 && y < 4;
          setSafe(g, cx + offX + dx, y, cz + offZ + dz, isLow ? P.redrockDark : P.redrock, 'stone');
        }
      }
    }
  }
  // Sculpted natural wind-worn sandstone hoodoo cap & rear cliff talus boulders (eliminates flat oval top!)
  drawBoulder(g, cx - 16, 36, cz - 21, 9.0, 9.5, 6.5, P.redrock, P.redrockDark, 'stone', 23);
  drawBoulder(g, cx - 3, 34, cz - 22, 8.2, 7.0, 5.8, P.redrock, P.redrockDark, 'stone', 37);
  drawBoulder(g, cx - 12, 0, cz - 25, 9.0, 12.0, 5.5, P.redrock, P.redrockDark, 'stone', 67);
  drawBoulder(g, cx + 6, 0, cz - 24, 7.0, 9.0, 5.0, P.redrock, P.redrockDark, 'stone', 71);
  // Additional flanking sandstone scree boulders
  drawBoulder(g, cx + 25, 0, cz - 11, 8.5, 11.0, 8.0, P.redrock, P.redrockDark, 'stone', 43);
  drawBoulder(g, cx - 28, 0, cz + 12, 7.2, 6.2, 6.8, P.redrock, P.redrockDark, 'stone', 57);

  // 2. Tall lashed desert timber tarp poles & striped ochre-and-indigo shade canopy (raised clear of rock!)
  const poleFL = [cx - 24, 1, cz + 18];
  const poleFR = [cx + 22, 1, cz + 18];
  const topFL = [cx - 22, 58, cz + 15];
  const topFR = [cx + 20, 55, cz + 15];
  const topBL = [cx - 22, 51, cz - 15];
  const topBR = [cx + 20, 49, cz - 13];

  for (const [bx, bz] of [[poleFL[0], poleFL[2]], [poleFR[0], poleFR[2]]]) {
    drawBoulder(g, bx, 0, bz, 4.8, 4.2, 4.8, P.redrock, P.redrockDark, 'stone', bx);
  }
  drawBeam6(g, poleFL, [topFL[0], topFL[1] + 5, topFL[2]], 1.9, 1.55, P.timberDark, 'timber');
  drawBeam6(g, poleFR, [topFR[0], topFR[1] + 5, topFR[2]], 1.9, 1.55, P.timberDark, 'timber');
  // Rear corner anchor cleats bedded deep into the red sandstone shelf
  drawBeam6(g, [topBL[0], 30, topBL[2]], [topBL[0], topBL[1] + 3, topBL[2]], 1.65, 1.5, P.timberDark, 'timber');
  drawBeam6(g, [topBR[0], 10, topBR[2]], [topBR[0], topBR[1] + 3, topBR[2]], 1.65, 1.5, P.timberDark, 'timber');

  // Sweeping striped ochre/indigo shade tarp (2 vox thick with scalloped valance)
  for (let z = topBL[2]; z <= topFL[2] + 1; z += 1) {
    const tz = (z - topBL[2]) / (topFL[2] + 1 - topBL[2]);
    for (let x = topFL[0] - 1; x <= topFR[0] + 1; x += 1) {
      const tx = (x - (topFL[0] - 1)) / (topFR[0] + 1 - (topFL[0] - 1));
      const yL = lerp(topBL[1], topFL[1], tz);
      const yR = lerp(topBR[1], topFR[1], tz);
      const sag = Math.sin(tx * Math.PI) * 5.0 + Math.sin(tz * Math.PI) * 2.4;
      const ty = Math.round(lerp(yL, yR, tx) - sag);
      boxSafe(g, x, ty, z, x, ty + 1, z, P.tarpStripe, 'fabric');
      // Scalloped indigo tasselled valance along front & outer edges
      if (z >= topFL[2] - 1 || x <= topFL[0] + 1 || x >= topFR[0] - 1) {
        const drop = 4 + (Math.abs(x + z) % 4 < 2 ? 2 : 0);
        boxSafe(g, x, ty - drop, z, x, ty - 1, z, P.tarpIndigo, 'fabric');
      }
    }
  }
  // Guy lines anchored straight down to grounded stakes (clean taut hemp cords)
  drawBeam6(g, [topFL[0], topFL[1] - 1, topFL[2]], [cx - 29, 3, cz + 20], 0.78, 0.78, P.ropeTan, 'fabric');
  drawBeam6(g, [topFR[0], topFR[1] - 1, topFR[2]], [cx + 29, 3, cz + 20], 0.78, 0.78, P.ropeTan, 'fabric');
  drawCylinderY(g, cx - 29, 0, 5, cz + 20, 1.4, P.timberDark, 'timber');
  drawCylinderY(g, cx + 29, 0, 5, cz + 20, 1.4, P.timberDark, 'timber');

  // 3. Timber ore-sieve cradle (center-front prominent focal prop!)
  const svX = cx - 4;
  const svZ = cz + 6;
  // Splayed trestle A-frame legs seated cleanly on rippled sand
  drawBeam6(g, [svX - 10, 1, svZ - 6], [svX - 8, 22, svZ + 3], 1.35, 1.2, P.timberDark, 'timber');
  drawBeam6(g, [svX - 10, 1, svZ + 9], [svX - 8, 22, svZ + 3], 1.35, 1.2, P.timberDark, 'timber');
  drawBeam6(g, [svX + 10, 1, svZ - 6], [svX + 8, 22, svZ + 3], 1.35, 1.2, P.timberDark, 'timber');
  drawBeam6(g, [svX + 10, 1, svZ + 9], [svX + 8, 22, svZ + 3], 1.35, 1.2, P.timberDark, 'timber');
  drawBeam6(g, [svX - 10, 10, svZ], [svX + 10, 10, svZ], 1.2, 1.2, P.timberDark, 'timber');

  // Sloped rectangular shaker-screen box with iron mesh bars & sifted gravel/amber ore
  for (let dz = -9; dz <= 9; dz += 1) {
    const sy = Math.round(18 - dz * 0.38);
    // Side & end rails
    boxSafe(g, svX - 9, sy, svZ + dz, svX - 8, sy + 5, svZ + dz, P.timberXY, 'timber');
    boxSafe(g, svX + 8, sy, svZ + dz, svX + 9, sy + 5, svZ + dz, P.timberXY, 'timber');
    if (dz <= -8 || dz >= 8) {
      boxSafe(g, svX - 9, sy, svZ + dz, svX + 9, sy + 5, svZ + dz, P.timberDark, 'timber');
    } else if (dz % 3 === 0) {
      boxSafe(g, svX - 8, sy + 1, svZ + dz, svX + 8, sy + 2, svZ + dz, P.iron, 'iron');
    }
  }
  for (let x = svX - 6; x <= svX + 6; x += 3) {
    drawBeam6(g, [x, 22, svZ - 8], [x, 15, svZ + 8], 0.72, 0.72, P.iron, 'iron');
  }
  // Sand pile & raw glinting amber nuggets inside the shaker box
  drawEllipsoid(g, svX - 1, 20, svZ - 2, 6.2, 2.2, 5.2, P.sandWarm, 'sand');
  drawEllipsoid(g, svX + 2, 22, svZ - 1, 2.2, 1.8, 2.0, P.amberBright, 'brass');
  drawEllipsoid(g, svX - 4, 21, svZ + 1, 1.8, 1.5, 1.7, P.amberGlow, 'emissive_rune');
  // Small cone of screened sand gathered below the sieve
  drawGroundMound(g, svX, svZ + 2, 8.5, 7.5, 4, P.sandDark, 'sand', P.sandWarm, 'sand', { seed: 91 });

  // 4. Amber crystal specimen crate & leaning prospector pickaxe (right-front)
  const crX0 = cx + 11;
  const crX1 = cx + 24;
  const crZ0 = cz - 2;
  const crZ1 = cz + 11;
  boxSafe(g, crX0, 1, crZ0, crX1, 12, crZ1, P.timberXY, 'timber');
  clearBoxSafe(g, crX0 + 2, 4, crZ0 + 2, crX1 - 2, 12, crZ1 - 2);
  // Brass corner straps
  for (const [bx, bz] of [[crX0, crZ0], [crX1, crZ0], [crX0, crZ1], [crX1, crZ1]]) {
    boxSafe(g, bx - 1, 1, bz - 1, bx + 1, 12, bz + 1, P.brass, 'brass');
  }
  // Packing sand bed inside crate with angled amber crystal cluster protruding
  boxSafe(g, crX0 + 2, 4, crZ0 + 2, crX1 - 2, 9, crZ1 - 2, P.sandDark, 'sand');
  drawBeam6(g, [crX0 + 6, 8, crZ0 + 5], [crX0 + 5, 22, crZ0 + 4], 2.1, 1.2, P.amberBright, 'brass');
  drawBeam6(g, [crX0 + 9, 8, crZ0 + 7], [crX0 + 11, 19, crZ0 + 8], 1.85, 1.1, P.amberGlow, 'emissive_rune');
  drawBeam6(g, [crX0 + 5, 8, crZ0 + 9], [crX0 + 3, 17, crZ0 + 10], 1.65, 1.0, P.amberBright, 'brass');

  // Prospector pickaxe resting beside right flank of crate (keeps glowing crystals clear!)
  drawBeam6(g, [crX1 + 2, 2, crZ1 - 1], [crX1 + 1, 24, crZ1 - 5], 1.05, 0.95, P.timberDark, 'timber');
  drawBeam6(g, [crX1 + 1, 24, crZ1 - 11], [crX1 + 1, 22, crZ1 + 2], 1.15, 0.78, P.iron, 'iron', { bendY: -2.4 });
  boxSafe(g, crX1, 21, crZ1 - 12, crX1 + 2, 23, crZ1 - 10, P.steel, 'iron');
  boxSafe(g, crX1, 19, crZ1 + 1, crX1 + 2, 21, crZ1 + 3, P.steel, 'iron');

  // 5. Dry leather water-flasks & rolled indigo rug on sandstone table ledge
  const ledgeY = 21;
  // Two plump leather canteens sitting prominently on the forward carved shelf ledge
  for (const [fx, fz] of [[cx - 10, cz - 3], [cx - 2, cz - 3]]) {
    drawEllipsoid(g, fx, ledgeY + 4, fz, 3.3, 4.2, 2.5, P.leather, 'fur');
    drawEllipsoid(g, fx, ledgeY + 4, fz + 1, 2.1, 2.8, 1.4, P.leatherLight, 'fur');
    boxSafe(g, fx - 1, ledgeY + 8, fz - 1, fx + 1, ledgeY + 10, fz + 1, P.timberDark, 'timber');
  }
  // Rolled indigo sleeping rug on floor left of sieve cradle
  for (let x = cx - 26; x <= cx - 15; x += 1) {
    drawEllipsoid(g, x, 5, cz + 4, 1.2, 3.4, 3.4, P.tarpIndigo, 'fabric');
  }
  boxSafe(g, cx - 23, 2, cz + 1, cx - 22, 9, cz + 7, P.leather, 'fur');
  boxSafe(g, cx - 18, 2, cz + 1, cx - 17, 9, cz + 7, P.leather, 'fur');

  // 6. Glowing Sunspire hexagonal watch-lantern cantilevered off right front tarp pole
  const lanX = topFR[0] - 4;
  const lanZ = topFR[2] + 3;
  boxSafe(g, lanX - 1, topFR[1] - 4, topFR[2] - 1, topFR[0] + 1, topFR[1] - 2, lanZ + 1, P.timberDark, 'timber');
  drawRangerLantern(g, lanX, topFR[1] - 16, lanZ, {
    frameCol: P.brass,
    frameMat: 'brass',
    hoodCol: P.brass,
    hoodMat: 'brass',
    glowCol: P.amberGlow,
    coreHalfW: 2,
    coreH: 5,
    shuttered: false,
    hangTopY: topFR[1] - 3,
  });

  return finishRangerCache(id, g, ctx);
}

export const CACHES_A_BUILDERS = Object.freeze({
  rng_silverwoods_canopy_ranger_blind: buildSilverwoodsCanopyRangerBlind,
  rng_ironthorn_snowdrift_trapper_cache: buildIronthornSnowdriftTrapperCache,
  rng_amber_canyon_prospector_assay_camp: buildAmberCanyonProspectorAssayCamp,
});
