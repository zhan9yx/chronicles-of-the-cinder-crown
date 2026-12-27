/**
 * @file src/content/packs/props_civic/royal_chambers_and_scholar_studies/royalA.js
 * Furnishings 1-3 for `pack_royal_chambers_and_scholar_studies`
 * (vs = 0.025m, zero Three.js imports, zero static fluids):
 *   1. roy_morningstar_sovereign_fourposter_bed (2.05 x 2.65 x 2.30m) [kingdom_morningstar]
 *   2. roy_silver_spire_grand_bookcase_alcove   (2.10 x 2.65 x 0.90m) [silver_spire_academy]
 *   3. roy_emerald_carved_vanity_and_mirror     (1.50 x 2.10 x 1.15m) [concord_emerald_bough]
 *
 * All extreme bounds align strictly to [even, odd] voxel pairs so step=2 LOD1
 * downsampling achieves exact 0.00% drift and rawPruned === 0.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenTube,
  drawRoyalCandle,
  finishRoyalProp,
  hash2,
  hash3,
  lerp,
  makeRoyalGrid,
  makeRoyalPalettes,
  setSafe,
  stampEven2,
} from './craftCommon.js';

// ============================================================================
// 1. roy_morningstar_sovereign_fourposter_bed (2.05 x 2.65 x 2.30m, vs=0.025m)
//    Occupied bounds: x = 2..83 (82), y = 0..105 (106), z = 2..93 (92)
// ============================================================================
export function buildMorningstarSovereignFourposterBed(ctx = {}) {
  const id = 'roy_morningstar_sovereign_fourposter_bed';
  const mats = [
    'brass', 'emissive_rune', 'fabric', 'feather', 'iron', 'plaster', 'silk', 'timber',
  ];
  const g = makeRoyalGrid(86, 110, 96, mats);
  const P = makeRoyalPalettes();

  // Main four-poster bed footprint: x = 2..65 (1.60m wide), z = 2..93 (2.30m long)
  const bedX0 = 2;
  const bedX1 = 65;
  const bedCX = (bedX0 + bedX1) * 0.5; // 33.5
  const bedZ0 = 2;
  const bedZ1 = 93;

  // --- Four turned & carved walnut bedposts (grounded at y = 0..1) ---
  const postXs = [4, 60]; // each 4x4 block: 4..7 and 60..63 (even..odd)
  const postZs = [4, 88]; // each 4x4 block: 4..7 and 88..91 (even..odd)
  for (const px of postXs) {
    for (const pz of postZs) {
      // Wide molded plinth foot touching floor y = 0..1
      boxSafe(g, px - 2, 0, pz - 2, px + 5, 3, pz + 5, P.walnutDarkXY, 'timber');
      boxSafe(g, px - 1, 4, pz - 1, px + 4, 7, pz + 4, P.walnutXY, 'timber');
      // Iron corner bolt shoes
      boxSafe(g, px - 2, 0, pz - 2, px - 1, 1, pz - 1, P.ironDark, 'iron');
      boxSafe(g, px + 4, 0, pz + 4, px + 5, 1, pz + 5, P.ironDark, 'iron');
      // Brass foot collar ring
      boxSafe(g, px - 1, 8, pz - 1, px + 4, 9, pz + 4, P.brassDark, 'brass');
      // Lower turned shaft up to rail height
      boxSafe(g, px, 10, pz, px + 3, 27, pz + 3, P.walnutXY, 'timber');
      // Carved waist bulge & twin brass collars
      boxSafe(g, px - 1, 28, pz - 1, px + 4, 33, pz + 4, P.walnutCarved, 'timber');
      boxSafe(g, px - 1, 34, pz - 1, px + 4, 35, pz + 4, P.brass, 'brass');
      // Upper fluted column rising to cornice
      boxSafe(g, px, 36, pz, px + 3, 73, pz + 3, (x, y, z) => (
        (x === px + 1 || x === px + 2 || z === pz + 1 || z === pz + 2)
          ? P.walnutCarved(x, y, z)
          : P.walnutZY(x, y, z)
      ), 'timber');
      // Decorative mid-post brass ring
      boxSafe(g, px - 1, 54, pz - 1, px + 4, 55, pz + 4, P.brassDark, 'brass');
      // Capital collar beneath cornice
      boxSafe(g, px - 1, 74, pz - 1, px + 4, 79, pz + 4, P.walnutCarved, 'timber');
      boxSafe(g, px - 2, 80, pz - 2, px + 5, 83, pz + 5, P.brass, 'brass');
      // Tall turned gilded crown finial above cornice (octagonal taper peaking at y = 104..105)
      boxSafe(g, px - 1, 92, pz - 1, px + 4, 95, pz + 4, P.walnutCarved, 'timber');
      boxSafe(g, px, 96, pz, px + 3, 99, pz + 3, P.brass, 'brass');
      boxSafe(g, px, 100, pz, px + 3, 101, pz + 3, P.brassBright, 'brass');
      // Sculpted octagonal dome top (remove 1-vox outer corners only on y=104..105 for crisp finial tip)
      boxSafe(g, px, 102, pz, px + 3, 103, pz + 3, P.brass, 'brass');
      boxSafe(g, px + 1, 104, pz, px + 2, 105, pz + 3, P.brassBright, 'brass');
      boxSafe(g, px, 104, pz + 1, px + 3, 105, pz + 2, P.brassBright, 'brass');
    }
  }

  // --- Lower bedframe side rails, center slats & solid carved skirt (y = 8..19) ---
  boxSafe(g, 6, 8, 6, 61, 19, 89, P.walnutDarkXZ, 'timber');
  clearBoxSafe(g, 10, 8, 10, 57, 13, 85); // hollow shadowed under-bed clearance
  // Side carved moldings & brass stud rivets
  for (const sx of [4, 63]) {
    boxSafe(g, sx, 10, 8, sx + (sx === 4 ? 1 : 0), 17, 87, P.walnutCarved, 'timber');
    for (let rz = 16; rz <= 80; rz += 16) {
      boxSafe(g, sx, 13, rz, sx, 14, rz + 1, P.brass, 'brass');
    }
  }
  // Ornate brass corner brackets on lower frame rails
  for (const [bx, bz] of [[6, 8], [60, 8], [6, 86], [60, 86]]) {
    boxSafe(g, bx, 10, bz, bx + 1, 17, bz + 1, P.ironDark, 'iron');
  }

  // --- Arched tufted royal headboard (z = 2..9, y = 12..65) ---
  for (let y = 12; y <= 65; y += 1) {
    let halfW = 29;
    if (y > 46) {
      const t = (y - 46) / 19;
      halfW = Math.round(29 * Math.sqrt(Math.max(0, 1 - t * t * 0.72)));
    }
    const x0 = Math.max(4, Math.round(bedCX - halfW));
    const x1 = Math.min(63, Math.round(bedCX + halfW));
    boxSafe(g, x0, y, 4, x1, y, 9, P.walnutXY, 'timber');
    // Outer gilded beading edge
    boxSafe(g, x0, y, 3, x0 + 1, y, 3, P.walnutCarved, 'timber');
    boxSafe(g, x1 - 1, y, 3, x1, y, 3, P.walnutCarved, 'timber');
    if (y >= 46 && y <= 65) {
      boxSafe(g, x0, y, 4, x0 + 1, y, 9, P.brassDark, 'brass');
      boxSafe(g, x1 - 1, y, 4, x1, y, 9, P.brassDark, 'brass');
    }
  }
  // Front velvet diamond-tufted headboard cushion inset (z = 8..11)
  for (let y = 26; y <= 55; y += 1) {
    let halfW = 23;
    if (y > 43) {
      const t = (y - 43) / 13;
      halfW = Math.round(23 * Math.sqrt(Math.max(0, 1 - t * t * 0.75)));
    }
    const x0 = Math.round(bedCX - halfW);
    const x1 = Math.round(bedCX + halfW);
    boxSafe(g, x0, y, 8, x1, y, 10, (x, ay, z) => {
      const gx = (x + ay) % 8;
      const gy = Math.abs(x - ay) % 8;
      if (z === 10 && gx === 0 && gy === 0) return P.goldEmbroidery(x, ay, z);
      if (gx === 0 || gy === 0) return P.crimsonDeep(x, ay, z);
      return P.crimsonVelvet(x, ay, z);
    }, 'silk');
  }
  // Tufted brass button studs
  for (let ty = 32; ty <= 48; ty += 8) {
    for (let tx = 18; tx <= 50; tx += 8) {
      boxSafe(g, tx, ty, 11, tx + 1, ty + 1, 11, P.brassBright, 'brass');
    }
  }
  // Gilded Morningstar sunburst crest atop headboard center (y = 58..69, z = 4..10)
  drawDisc(g, bedCX, 61, 7, 5, P.brass, 'brass');
  boxSafe(g, 28, 56, 6, 39, 65, 9, P.walnutCarved, 'timber');
  boxSafe(g, 30, 58, 9, 37, 63, 10, P.brassGilt, 'brass');
  boxSafe(g, 32, 60, 10, 35, 65, 11, P.brassBright, 'brass');
  // Sunburst rays fanning radially on front and back of headboard crest
  for (const dx of [-8, -4, 0, 4, 8]) {
    boxSafe(g, bedCX + dx, 62 + (Math.abs(dx) === 0 ? 4 : Math.abs(dx) === 4 ? 2 : 0), 5, bedCX + dx + 1, 64 + (Math.abs(dx) === 0 ? 4 : Math.abs(dx) === 4 ? 2 : 0), 8, P.brassBright, 'brass');
  }

  // Rear of headboard: rich coffered walnut paneling + gilded rosette (never blank!)
  boxSafe(g, 8, 14, 2, 59, 45, 3, P.walnutDarkXY, 'timber');
  for (const [px0, px1] of [[12, 23], [28, 39], [44, 55]]) {
    boxSafe(g, px0, 18, 2, px1, 41, 2, P.walnutCarved, 'timber');
    boxSafe(g, px0 + 2, 21, 3, px1 - 2, 38, 3, P.walnutXY, 'timber');
    boxSafe(g, px0 + 4, 28, 2, px1 - 4, 31, 2, P.brassDark, 'brass');
  }
  boxSafe(g, 30, 50, 2, 37, 57, 3, P.brass, 'brass');
  boxSafe(g, 32, 52, 2, 35, 55, 2, P.brassBright, 'brass');

  // --- Carved paneled footboard with heraldic brass shield medallion (z = 86..93, y = 12..39) ---
  boxSafe(g, 6, 12, 86, 61, 33, 91, P.walnutXY, 'timber');
  boxSafe(g, 4, 34, 86, 63, 37, 93, P.walnutCarved, 'timber');
  boxSafe(g, 8, 36, 87, 59, 36, 92, P.brassDark, 'brass');
  // Recessed footboard panels (both inner & outer faces)
  for (const [px0, px1] of [[12, 23], [44, 55]]) {
    boxSafe(g, px0, 16, 92, px1, 29, 92, P.walnutCarved, 'timber');
    boxSafe(g, px0 + 2, 18, 91, px1 - 2, 27, 91, P.walnutDarkXY, 'timber');
  }
  // Center crimson & gilded Morningstar heraldic medallion (100% even-aligned symmetric at LOD0 & LOD1!)
  boxSafe(g, 28, 16, 92, 39, 29, 93, P.brass, 'brass');
  boxSafe(g, 30, 18, 92, 37, 27, 93, P.crimsonVelvet, 'silk');
  // Strictly symmetric 2x2-aligned golden sunburst diamond core & flanking crown base
  boxSafe(g, 32, 22, 92, 35, 25, 93, P.brassBright, 'brass');
  boxSafe(g, 30, 20, 92, 37, 21, 93, P.brass, 'brass');

  // --- Plush multi-layer mattress (y = 18..27) ---
  boxSafe(g, 8, 18, 10, 59, 27, 85, P.creamSheet, 'fabric');
  // Turned-down crisp ivory linen sheet band (z = 22..37)
  boxSafe(g, 7, 24, 22, 60, 29, 37, (x, y, z) => (
    y === 29 && z >= 35 ? P.ivoryLinen(x, y, z) : P.creamSheet(x, y, z)
  ), 'fabric');
  // Draped sheet side flaps overhanging mattress edge softly
  boxSafe(g, 6, 20, 22, 7, 28, 37, P.ivoryLinen, 'fabric');
  boxSafe(g, 60, 20, 22, 61, 28, 37, P.ivoryLinen, 'fabric');

  // --- Quilted crimson-and-gold embroidered counterpane (z = 36..87) ---
  for (let z = 36; z <= 87; z += 1) {
    for (let x = 6; x <= 61; x += 1) {
      const isEdge = x <= 8 || x >= 59 || z >= 85;
      const puff = isEdge ? 0 : Math.round(Math.sin((x - 8) * 0.14) * Math.sin((z - 36) * 0.12) * 0.9);
      const yTop = isEdge ? 26 : (29 + Math.max(0, puff));
      const yBot = isEdge ? 19 : 25;
      for (let y = yBot; y <= yTop; y += 1) {
        const dx = Math.abs((x - 33.5) % 10);
        const dz = Math.abs((z - 60) % 10);
        const isDiamond = y === yTop && !isEdge && (Math.abs(dx + dz - 10) <= 0.7 || z <= 38);
        const isGoldBorder = (z >= 36 && z <= 38 && y >= 27) || ((x === 8 || x === 59) && y === 20);
        if (isGoldBorder || isDiamond) {
          setSafe(g, x, y, z, P.goldEmbroidery, 'fabric');
        } else {
          setSafe(g, x, y, z, (x + z) % 2 === 0 ? P.crimsonVelvet : P.crimsonBright, 'silk');
        }
      }
    }
  }
  // Central gold embroidered Morningstar runner crest on top of blanket
  boxSafe(g, 28, 30, 52, 39, 30, 65, P.crimsonDeep, 'silk');
  boxSafe(g, 30, 30, 54, 37, 30, 63, P.goldEmbroidery, 'fabric');
  boxSafe(g, 32, 30, 56, 35, 30, 61, P.crimsonBright, 'silk');
  // Subtle quilted gold overhang skirts left/right
  boxSafe(g, 6, 17, 38, 7, 25, 83, P.crimsonDeep, 'silk');
  boxSafe(g, 60, 17, 38, 61, 25, 83, P.crimsonDeep, 'silk');
  boxSafe(g, 6, 17, 38, 7, 18, 83, P.goldTassel, 'fabric');
  boxSafe(g, 60, 17, 38, 61, 18, 83, P.goldTassel, 'fabric');

  // --- Plush ivory feather bolsters & stacked royal pillows (z = 11..28) ---
  // Full-width cylindrical ivory feather bolster tucked tightly against headboard
  drawEllipsoid(g, 33.5, 32, 16, 23, 4.2, 4.8, (x, y, z) => (
    x <= 12 || x >= 55 ? P.goldEmbroidery(x, y, z) : P.featherIvory(x, y, z)
  ), 'feather');
  // Left & right plump gold-piped feather pillows angled slightly forward
  for (const px of [21, 46]) {
    drawEllipsoid(g, px, 33, 23, 9.5, 3.6, 5.8, (x, y, z) => {
      const dist = Math.hypot((x - px) / 9.5, (z - 23) / 5.8);
      if (dist > 0.88 && y === 33) return P.featherPiping(x, y, z);
      return y < 32 ? P.featherShade(x, y, z) : P.featherIvory(x, y, z);
    }, 'feather');
  }
  // Small crimson-and-gold accent toss pillow centered in front
  drawEllipsoid(g, 33.5, 33, 28, 6.2, 2.8, 3.6, (x, y, z) => (
    Math.abs(x - 33.5) < 1.8 && Math.abs(z - 28) < 1.4
      ? P.goldEmbroidery(x, y, z)
      : P.crimsonVelvet(x, y, z)
  ), 'silk');

  // --- Crown valance cornice canopy (y = 82..93) ---
  boxSafe(g, 2, 84, 2, 65, 89, 93, P.walnutXY, 'timber');
  clearBoxSafe(g, 10, 84, 10, 57, 89, 85); // hollow interior ceiling vault
  // Canopy fabric ceiling liner with bold 2-vox gold border & diamond medallion (survives LOD1!)
  boxSafe(g, 8, 86, 8, 59, 87, 87, (x, y, z) => {
    const isOuterGold = x <= 11 || x >= 56 || z <= 11 || z >= 84;
    const isMidGold = x <= 17 && x >= 16 || x >= 50 && x <= 51 || z <= 17 && z >= 16 || z >= 78 && z <= 79;
    const d = Math.abs(x - bedCX) + Math.abs(z - 47.5);
    const isDiamond = (d >= 11 && d <= 14) || d <= 4;
    const isLattice = (((x + z) % 16) < 2) || ((Math.abs(x - z) % 16) < 2);
    if (isOuterGold || isDiamond) return P.goldEmbroidery(x, y, z);
    if (isMidGold || isLattice) return P.goldTassel(x, y, z);
    return P.crimsonDeep(x, y, z);
  }, 'silk');
  // Overhanging upper molded walnut crown cornice lip
  boxSafe(g, 2, 88, 2, 65, 91, 93, P.walnutCarved, 'timber');
  clearBoxSafe(g, 8, 88, 8, 59, 91, 87);
  // Gilded dentil cornice molding wrapping all 4 canopy faces
  for (let x = 6; x <= 61; x += 6) {
    boxSafe(g, x, 89, 2, x + 2, 90, 2, P.brass, 'brass');
    boxSafe(g, x, 89, 93, x + 2, 90, 93, P.brass, 'brass');
  }
  for (let z = 6; z <= 89; z += 6) {
    boxSafe(g, 2, 89, z, 2, 90, z + 2, P.brass, 'brass');
    boxSafe(g, 65, 89, z, 65, 90, z + 2, P.brass, 'brass');
  }
  // Scalloped crimson velvet valance fringe & gold trim hanging below cornice (y = 78..83)
  for (let x = 4; x <= 63; x += 1) {
    const drop = Math.round(2.5 + Math.sin(x * 0.42) * 1.8);
    for (const fz of [3, 92]) {
      boxSafe(g, x, 83 - drop, fz, x, 83, fz + (fz === 3 ? 1 : -1), P.crimsonVelvet, 'silk');
      setSafe(g, x, 83 - drop, fz, P.goldTassel, 'fabric');
      setSafe(g, x, 83 - drop, fz + (fz === 3 ? 1 : -1), P.goldTassel, 'fabric');
    }
  }
  for (let z = 4; z <= 91; z += 1) {
    const drop = Math.round(2.5 + Math.sin(z * 0.42) * 1.8);
    for (const fx of [3, 64]) {
      boxSafe(g, fx, 83 - drop, z, fx + (fx === 3 ? 1 : -1), 83, z, P.crimsonVelvet, 'silk');
      setSafe(g, fx, 83 - drop, z, P.goldTassel, 'fabric');
      setSafe(g, fx + (fx === 3 ? 1 : -1), 83 - drop, z, P.goldTassel, 'fabric');
    }
  }
  // Gilded crown crest arches along front (z=92..93) and rear (z=2..3) cornice centers
  for (const cz of [2, 92]) {
    boxSafe(g, 24, 92, cz, 43, 95, cz + 1, P.brass, 'brass');
    boxSafe(g, 28, 96, cz, 39, 99, cz + 1, P.brassBright, 'brass');
    boxSafe(g, 32, 100, cz, 35, 103, cz + 1, P.brassBright, 'brass');
    boxSafe(g, 26, 94, cz, 41, 95, cz + 1, P.crimsonVelvet, 'silk');
  }

  // --- Tied-back crimson velvet canopy drapes wrapping all 4 posts ---
  // Swept organically from canopy valance (y = 83) inward toward tie-backs (y = 35),
  // flaring gently to y = 14, anchored to posts with solid gold tie-back bands.
  for (const sideX of [0, 1]) {
    const postX = sideX === 0 ? 4 : 60;
    const inDir = sideX === 0 ? 1 : -1;
    for (const endZ of [0, 1]) {
      const postZ = endZ === 0 ? 4 : 88;
      const zDir = endZ === 0 ? 1 : -1;
      for (let y = 14; y <= 83; y += 1) {
        let sweep = 0;
        if (y > 37) {
          const t = (y - 37) / 46;
          sweep = Math.round(t * t * 11);
        } else {
          const t = (37 - y) / 23;
          sweep = Math.round(t * 4);
        }
        const waveZ = Math.round(Math.sin(y * 0.25) * 0.8);
        const dStart = inDir > 0 ? postX + 1 : postX + 2;
        const dEnd = dStart + inDir * (4 + sweep);
        const zBand0 = endZ === 0 ? postZ + 2 : postZ - 1;
        const zBand1 = endZ === 0 ? postZ + 6 + Math.round(sweep * 0.4) : postZ + 1 - Math.round(sweep * 0.4);
        // Sculpt thick pleated drape along X edge facing front/back
        boxSafe(
          g,
          Math.min(dStart, dEnd),
          y,
          zBand0 + waveZ,
          Math.max(dStart, dEnd),
          y,
          zBand0 + 2 + waveZ,
          (x, ay, z) => (
            ((x + Math.floor(ay * 0.25)) & 1) === 0 ? P.crimsonVelvet(x, ay, z) : P.crimsonDeep(x, ay, z)
          ),
          'silk'
        );
        // Wrap around outer Z side of post too so side elevation looks lush
        boxSafe(
          g,
          postX + (inDir > 0 ? 0 : 1),
          y,
          Math.min(zBand0, zBand1),
          postX + (inDir > 0 ? 2 : 3),
          y,
          Math.max(zBand0, zBand1),
          (x, ay, z) => (
            ((z + Math.floor(ay * 0.25)) & 1) === 0 ? P.crimsonBright(x, ay, z) : P.crimsonVelvet(x, ay, z)
          ),
          'silk'
        );
      }
      // Solid golden cord tie-back ring & hanging tassel at y = 34..37
      boxSafe(g, postX - 1, 34, postZ - 1, postX + 4, 37, postZ + 4, P.goldEmbroidery, 'fabric');
      boxSafe(g, postX + (inDir > 0 ? 4 : -1), 30, postZ + (zDir > 0 ? 2 : 1), postX + (inDir > 0 ? 5 : 0), 35, postZ + (zDir > 0 ? 3 : 2), P.goldTassel, 'fabric');
    }
  }

  // --- Ornate carved walnut bedside candle-stand (x = 68..83, z = 6..23, y = 0..27) ---
  // Grounded independently at y = 0..1 right beside the sovereign bed headboard
  const nsX0 = 68;
  const nsX1 = 83;
  const nsZ0 = 6;
  const nsZ1 = 23;
  // 4 carved bedside legs grounded cleanly at y = 0..1
  for (const lx of [nsX0, nsX1 - 3]) {
    for (const lz of [nsZ0, nsZ1 - 3]) {
      boxSafe(g, lx, 0, lz, lx + 3, 1, lz + 3, P.walnutDarkXY, 'timber');
      boxSafe(g, lx + 1, 2, lz + 1, lx + 2, 13, lz + 2, P.walnutXY, 'timber');
      // Brass claw shoe accents
      boxSafe(g, lx, 0, lz, lx + 3, 0, lz + 3, P.brassDark, 'brass');
    }
  }
  // Lower bedside shelf tray (y = 6..7)
  boxSafe(g, nsX0 + 1, 6, nsZ0 + 1, nsX1 - 1, 7, nsZ1 - 1, P.walnutXZ, 'timber');
  // Upper bedside cabinet & brass-pulled drawer (y = 14..25)
  boxSafe(g, nsX0 + 1, 14, nsZ0 + 1, nsX1 - 1, 25, nsZ1 - 1, P.walnutXY, 'timber');
  boxSafe(g, nsX0 + 3, 16, nsZ1 - 1, nsX1 - 3, 23, nsZ1 - 1, P.walnutCarved, 'timber');
  boxSafe(g, nsX0 + 7, 19, nsZ1, nsX0 + 8, 20, nsZ1, P.brassBright, 'brass'); // drawer pull
  // Molded overhanging walnut tabletop (y = 26..27)
  boxSafe(g, nsX0, 26, nsZ0, nsX1, 27, nsZ1, P.walnutCarved, 'timber');
  // Small crimson velvet doily mat
  boxSafe(g, nsX0 + 2, 28, nsZ0 + 2, nsX1 - 2, 28, nsZ1 - 2, P.crimsonVelvet, 'silk');
  // Closed leather-bound bedside prayer book with brass clasp
  boxSafe(g, nsX0 + 2, 29, nsZ0 + 4, nsX0 + 7, 30, nsZ0 + 11, P.prayerLeather, 'silk');
  boxSafe(g, nsX0 + 3, 29, nsZ0 + 5, nsX0 + 7, 29, nsZ0 + 10, P.ivoryCarved, 'fabric');
  boxSafe(g, nsX0 + 7, 29, nsZ0 + 7, nsX0 + 7, 30, nsZ0 + 8, P.brassBright, 'brass');
  // Tall brass bedside candle-stand with even-aligned 2x2x4 glowing flame (emissive_rune!)
  drawRoyalCandle(g, 76, 28, 12, 8, P, { saucerR: 2 });

  return finishRoyalProp(id, g, ctx);
}

// ============================================================================
// 2. roy_silver_spire_grand_bookcase_alcove (2.10 x 2.65 x 0.90m, vs=0.025m)
//    Occupied bounds: x = 2..85 (84), y = 0..105 (106), z = 2..37 (36)
// ============================================================================
export function buildSilverSpireGrandBookcaseAlcove(ctx = {}) {
  const id = 'roy_silver_spire_grand_bookcase_alcove';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
  ];
  const g = makeRoyalGrid(88, 110, 40, mats);
  const P = makeRoyalPalettes();

  const x0 = 2;
  const x1 = 85;
  const cx = (x0 + x1) * 0.5; // 43.5

  // --- Stepped mahogany plinth base (y = 0..5, x = 2..85, z = 2..29) ---
  boxSafe(g, x0, 0, 2, x1, 3, 29, P.mahoganyDark, 'timber');
  boxSafe(g, x0, 4, 2, x1, 5, 29, P.mahoganyXZ, 'timber');
  boxSafe(g, x0 + 2, 0, 29, x1 - 2, 1, 29, P.brassDark, 'brass'); // brass kickplate trim

  // --- Lower cabinet body & twin recessed paneled cupboard doors (y = 6..27) ---
  boxSafe(g, x0 + 2, 6, 2, x1 - 2, 27, 27, P.mahoganyXY, 'timber');
  // Four lower cupboard panels with molding frames & brass rosette pulls
  const doorRanges = [[10, 23], [27, 40], [47, 60], [64, 77]];
  for (let i = 0; i < doorRanges.length; i += 1) {
    const [dx0, dx1] = doorRanges[i];
    boxSafe(g, dx0, 9, 27, dx1, 24, 27, P.mahoganyDark, 'timber');
    boxSafe(g, dx0 + 2, 11, 26, dx1 - 2, 22, 26, P.mahoganyBead, 'timber');
    // Brass corner rosettes & knob pull
    const knobX = (i & 1) === 0 ? dx1 - 3 : dx0 + 2;
    boxSafe(g, knobX, 16, 28, knobX + 1, 17, 28, P.brassBright, 'brass');
    // Forged iron door hinges
    const hingeX = (i & 1) === 0 ? dx0 : dx1 - 1;
    boxSafe(g, hingeX, 11, 28, hingeX + 1, 12, 28, P.iron, 'iron');
    boxSafe(g, hingeX, 21, 28, hingeX + 1, 22, 28, P.iron, 'iron');
  }

  // --- Projecting molded reading/display ledge (y = 28..31, z = 2..31) ---
  boxSafe(g, x0, 28, 2, x1, 29, 29, P.mahoganyDark, 'timber');
  boxSafe(g, x0, 30, 2, x1, 31, 31, P.mahoganyXZ, 'timber');
  boxSafe(g, x0, 31, 30, x1, 31, 31, P.brassDark, 'brass');

  // --- Tall mahogany beadboard back panel (z = 2..5, y = 32..101) ---
  for (let y = 32; y <= 101; y += 1) {
    let halfW = 40;
    if (y > 77) {
      const t = (y - 77) / 24;
      halfW = Math.round(40 * Math.sqrt(Math.max(0, 1 - t * t)));
    }
    if (halfW >= 2) {
      const bx0 = Math.round(cx - halfW);
      const bx1 = Math.round(cx + halfW);
      boxSafe(g, bx0, y, 2, bx1, y, 5, (x, ay, z) => (
        z === 2 && (x % 4 === 0) ? P.mahoganyDark(x, ay, z) : P.mahoganyBead(x, ay, z)
      ), 'timber');
    }
  }
  // Rear exterior oak bracing rails, center molding & brass academy plaque (Back 3/4 craft!)
  for (const ry of [18, 46, 72]) {
    boxSafe(g, 8, ry, 2, 79, ry + 3, 2, P.ladderOak, 'timber');
    boxSafe(g, 10, ry + 1, 2, 11, ry + 2, 2, P.brassDark, 'brass');
    boxSafe(g, 76, ry + 1, 2, 77, ry + 2, 2, P.brassDark, 'brass');
  }
  boxSafe(g, 41, 18, 2, 46, 83, 2, P.mahoganyXZ, 'timber');
  boxSafe(g, 38, 54, 2, 49, 65, 2, P.brassDark, 'brass');
  boxSafe(g, 40, 56, 2, 47, 63, 2, P.mahoganyDark, 'timber');
  boxSafe(g, 42, 58, 2, 45, 61, 2, P.brassBright, 'brass');

  // --- Flanking fluted pilasters (x = 2..9 and x = 78..85, y = 32..83) ---
  for (const [px0, px1] of [[2, 9], [78, 85]]) {
    boxSafe(g, px0, 32, 4, px1, 83, 27, P.mahoganyZY, 'timber');
    // Vertical carved flutes on front face
    for (let fx = px0 + 2; fx <= px1 - 2; fx += 2) {
      boxSafe(g, fx, 36, 26, fx, 79, 26, P.mahoganyDark, 'timber');
    }
    // Pilaster brass capital & base collars
    boxSafe(g, px0, 32, 26, px1, 33, 28, P.brassDark, 'brass');
    boxSafe(g, px0, 78, 25, px1, 81, 28, P.brass, 'brass');
    boxSafe(g, px0, 82, 24, px1, 83, 29, P.mahoganyDark, 'timber');
  }

  // --- Vaulted gothic-academy outer arch cornice & dentils (y = 78..105) ---
  for (let a = 0; a <= 72; a += 1) {
    const ang = (a / 72) * Math.PI;
    const ax = cx + Math.cos(ang) * 39;
    const ay = 78 + Math.sin(ang) * 23;
    const isOuterKey = Math.abs(ang - Math.PI * 0.5) < 0.10;
    if (isOuterKey) {
      boxSafe(g, Math.round(ax - 3), Math.round(ay - 2), 4, Math.round(ax + 3), Math.min(103, Math.round(ay + 3)), 29, P.mahoganyDark, 'timber');
    } else {
      boxSafe(g, Math.round(ax - 2.5), Math.round(ay - 2), 4, Math.round(ax + 2.5), Math.min(101, Math.round(ay + 2)), 27, P.mahoganyXY, 'timber');
      // Brass inner arch trim molding
      if (a % 3 === 0) {
        boxSafe(g, Math.round(cx + Math.cos(ang) * 35), Math.round(78 + Math.sin(ang) * 19), 25, Math.round(cx + Math.cos(ang) * 35) + 1, Math.round(78 + Math.sin(ang) * 19) + 1, 26, P.brass, 'brass');
      }
    }
  }
  // Carved silver-brass academy spire-crest keystone reaching exact y = 104..105
  boxSafe(g, 38, 96, 26, 49, 99, 29, P.brassDark, 'brass');
  boxSafe(g, 40, 98, 26, 47, 101, 29, P.brass, 'brass');
  boxSafe(g, 42, 102, 26, 45, 105, 29, P.brassBright, 'brass');
  boxSafe(g, 42, 98, 29, 45, 101, 29, P.glassCerulean, 'glass');

  // --- Interior horizontal shelves & vertical dividers (z = 6..23) ---
  const shelfYs = [46, 60, 74];
  for (const sy of shelfYs) {
    boxSafe(g, 10, sy, 6, 77, sy + 1, 23, P.mahoganyXZ, 'timber');
    // Endgrain edge strip & brass index rail
    boxSafe(g, 10, sy, 23, 77, sy, 23, P.endgrainWarm, 'endgrain');
    boxSafe(g, 10, sy + 1, 23, 77, sy + 1, 23, P.brassDark, 'brass');
  }
  // Top arched shelf transom under crown
  boxSafe(g, 16, 86, 6, 71, 87, 21, P.mahoganyXZ, 'timber');
  // Vertical shelf dividers framing central orrery alcove (x = 32..33 and x = 54..55)
  boxSafe(g, 32, 32, 6, 33, 86, 23, P.mahoganyZY, 'timber');
  boxSafe(g, 54, 32, 6, 55, 86, 23, P.mahoganyZY, 'timber');
  // Carve out central display niche at y = 46..59 so the brass orrery gets a soaring 28-vox niche!
  clearBoxSafe(g, 34, 46, 6, 53, 59, 23);

  // --- Helper: pack variegated gilt-spined grimoires along a shelf bay ---
  const bookPalette = [
    [P.bookCrimson, 'silk'],
    [P.bookCobalt, 'silk'],
    [P.bookEmerald, 'silk'],
    [P.bookPlum, 'silk'],
    [P.bookUmber, 'fabric'],
    [P.bookOchre, 'fabric'],
    [P.bookSlate, 'silk'],
    [P.bookTeal, 'silk'],
    [P.bookVellum, 'plaster'],
  ];

  function fillBooks(bx0, bx1, yBase, maxH, seed) {
    let x = bx0;
    let idx = 0;
    while (x + 2 <= bx1) {
      const h = hash2(x, yBase, seed);
      if (h > 0.90 && x + 6 <= bx1) {
        // Horizontal stacked folio pair for natural scholar variety
        for (let st = 0; st < 2; st += 1) {
          const [bFn, bMat] = bookPalette[(idx + st * 3 + seed) % bookPalette.length];
          const by = yBase + st * 3;
          boxSafe(g, x, by, 10, x + 6, by + 2, 20, bFn, bMat);
          boxSafe(g, x + 1, by + 1, 20, x + 5, by + 1, 20, P.bookVellum, 'plaster');
          boxSafe(g, x, by, 21, x + 6, by + 2, 21, P.brassDark, 'brass');
        }
        x += 8;
        idx += 2;
        continue;
      }
      if (h < 0.08) {
        x += 2; // subtle breathing gap
        continue;
      }
      const bw = h > 0.52 ? 3 : 2;
      if (x + bw - 1 > bx1) break;
      const bh = Math.max(7, Math.min(maxH, Math.round(maxH * (0.68 + hash2(x + 3, yBase, seed + 17) * 0.30))));
      const bzFront = 20 + (hash2(x, yBase + 5, seed + 9) > 0.65 ? 1 : 0);
      const [bFn, bMat] = bookPalette[(idx + seed) % bookPalette.length];
      boxSafe(g, x, yBase, 10, x + bw - 1, yBase + bh - 1, bzFront, bFn, bMat);
      // Cream paper page block visible along top
      boxSafe(g, x, yBase + bh - 1, 10, x + bw - 1, yBase + bh - 1, bzFront - 2, P.bookVellum, 'plaster');
      // Gilt horizontal spine bands
      boxSafe(g, x, yBase + 2, bzFront, x + bw - 1, yBase + 2, bzFront, P.brassBright, 'brass');
      boxSafe(g, x, yBase + bh - 3, bzFront, x + bw - 1, yBase + bh - 3, bzFront, P.brass, 'brass');
      x += bw;
      idx += 1;
    }
  }

  // Lower tier flanking central orrery niche (y = 32..45)
  fillBooks(10, 31, 32, 12, 11);
  fillBooks(56, 77, 32, 12, 23);
  // Second tier (y = 48..59)
  fillBooks(10, 31, 48, 11, 37);
  fillBooks(56, 77, 48, 11, 41);
  // Third tier (y = 62..73)
  fillBooks(10, 31, 62, 11, 53);
  fillBooks(34, 53, 62, 11, 59);
  fillBooks(56, 77, 62, 11, 67);
  // Fourth tier (y = 76..85)
  fillBooks(12, 31, 76, 9, 73);
  fillBooks(34, 53, 76, 9, 79);
  fillBooks(56, 75, 76, 9, 83);
  // Crowned attic tier (y = 88..95) with stacked scrolls & ceramic specimen vase
  fillBooks(22, 35, 88, 7, 91);
  boxSafe(g, 39, 88, 12, 48, 89, 13, P.parchment, 'plaster');
  boxSafe(g, 39, 90, 12, 48, 91, 13, P.endgrainWarm, 'endgrain');
  boxSafe(g, 41, 88, 14, 46, 91, 14, P.brassDark, 'brass');
  // Glazed cobalt academy specimen vase on top right shelf
  drawCylinder(g, 58, 88, 91, 15, 2.0, 2.8, P.glazeCobalt, 'glaze');
  drawCylinder(g, 58, 92, 95, 15, 2.8, 1.4, P.glazeCobaltRim, 'glaze');
  drawDisc(g, 58, 96, 15, 1.9, P.brassBright, 'brass');

  // --- Miniature Brass Orrery inside tall central alcove (x = 34..53, y = 32..57, z = 12..23) ---
  // Stepped pale marble plinth base
  boxSafe(g, 38, 32, 12, 49, 33, 23, P.marblePale, 'ashlar');
  boxSafe(g, 40, 34, 14, 47, 35, 21, P.marbleVein, 'ashlar');
  // Turned brass stem & pedestal ring rising cleanly into glowing sun core (zero floating voxels!)
  boxSafe(g, 42, 36, 16, 45, 39, 19, P.brassDark, 'brass');
  boxSafe(g, 42, 40, 16, 45, 47, 19, P.brass, 'brass');
  // Intersecting even-aligned 2x2 brass armillary orbital rings
  drawEvenTube(g, [
    [36, 48, 16], [36, 52, 16], [40, 56, 16], [46, 56, 16],
    [50, 52, 16], [50, 48, 16], [46, 44, 16], [40, 44, 16], [36, 48, 16],
  ], P.brass, 'brass');
  drawEvenTube(g, [
    [42, 42, 10], [42, 48, 10], [42, 54, 14], [42, 56, 18],
    [42, 52, 22], [42, 46, 22], [42, 42, 18], [42, 42, 10],
  ], P.brassBright, 'brass');
  // Glowing golden sun core seated solidly on brass spindle (4x4x4 even-aligned)
  boxSafe(g, 42, 48, 16, 45, 51, 19, P.orrerySun, 'emissive_rune');
  // Subtle upper brass meridian pin linking sun crown to orbital ring apex
  boxSafe(g, 42, 52, 16, 43, 55, 17, P.brassBright, 'brass');
  // Orbiting glazed planet beads anchored on orbital rings
  stampEven2(g, 36, 50, 16, P.glazeTeal, 'glaze');
  stampEven2(g, 50, 48, 16, P.glazeRuby, 'glaze');
  stampEven2(g, 42, 54, 12, P.glassCerulean, 'glass');

  // --- Rolling brass-rail wooden library ladder (strictly 6-connected!) ---
  // Continuous solid 2x2 brass rail mounted into both pilasters at y = 80..81, z = 26..27
  boxSafe(g, 6, 80, 26, 81, 81, 27, P.brass, 'brass');
  boxSafe(g, 6, 78, 24, 9, 81, 27, P.brassDark, 'brass'); // left wall rail anchor bracket
  boxSafe(g, 78, 78, 24, 81, 81, 27, P.brassDark, 'brass'); // right wall rail anchor bracket
  // Twin angled oak ladder stiles grounded solidly at y = 0..1, z = 36..37 -> rail z = 26..27, y = 80..81
  const ladderXs = [58, 70]; // each 2 vox wide: 58..59 and 70..71 (even..odd)
  for (const lx of ladderXs) {
    let prevZ = 36;
    for (let y = 0; y <= 79; y += 2) {
      const t = y / 78;
      const cz = Math.floor(lerp(36, 28, t) / 2) * 2;
      // Step-bridge cleanly in Z so every 2x2 block stays 6-connected at LOD0 & LOD1!
      while (prevZ !== cz) {
        boxSafe(g, lx, y, prevZ, lx + 1, y + 1, prevZ + 1, P.ladderOak, 'timber');
        prevZ += Math.sign(cz - prevZ) * 2;
      }
      boxSafe(g, lx, y, cz, lx + 1, y + 1, cz + 1, P.ladderOak, 'timber');
      if (y === 0) {
        // Iron floor foot shoe grounded cleanly on y = 0..1, z = 36..37
        boxSafe(g, lx, 0, cz, lx + 1, 1, cz + 1, P.ironDark, 'iron');
      }
    }
    // Solid brass rolling hook roller clamping straight over the brass rail at y = 80..83, z = 26..29
    boxSafe(g, lx, 80, 26, lx + 1, 83, 29, P.brassBright, 'brass');
    boxSafe(g, lx, 78, 28, lx + 1, 79, 29, P.iron, 'iron');
  }
  // 7 sturdy oak rungs (2x2 even-aligned) linking both ladder stiles
  for (let ry = 10; ry <= 70; ry += 10) {
    const t = ry / 78;
    const rz = Math.floor(lerp(36, 28, t) / 2) * 2;
    boxSafe(g, 58, ry, rz, 71, ry + 1, rz + 1, P.ladderOak, 'timber');
    boxSafe(g, 60, ry, rz, 61, ry + 1, rz + 1, P.brassDark, 'brass');
    boxSafe(g, 68, ry, rz, 69, ry + 1, rz + 1, P.brassDark, 'brass');
  }

  // --- Twin glowing cerulean academy sconce globes (emissive_rune!) ---
  for (const sx of [4, 80]) {
    // Wall bracket & curved 2x2 brass sconce arm projecting forward
    boxSafe(g, sx, 64, 24, sx + 3, 67, 29, P.brassDark, 'brass');
    drawEvenTube(g, [
      [sx + 2, 66, 28],
      [sx + 2, 66, 32],
      [sx + 2, 68, 32],
    ], P.brass, 'brass');
    // Brass cup collar
    boxSafe(g, sx, 68, 30, sx + 3, 69, 33, P.brassBright, 'brass');
    // 4x4x4 glowing cerulean arcane sconce globe (survives step=2 LOD1 cleanly!)
    boxSafe(g, sx, 70, 30, sx + 3, 73, 33, (x, y, z) => (
      y >= 72 ? P.globeHalo(x, y, z) : P.globeCore(x, y, z)
    ), 'emissive_rune');
    // Thin translucent glass outer corners / crown cap
    boxSafe(g, sx, 74, 30, sx + 3, 74, 33, P.glassCerulean, 'glass');
    boxSafe(g, sx + 1, 74, 31, sx + 2, 75, 32, P.brassBright, 'brass');
  }

  return finishRoyalProp(id, g, ctx);
}

// ============================================================================
// 3. roy_emerald_carved_vanity_and_mirror (1.50 x 2.10 x 1.15m, vs=0.025m)
//    Occupied bounds: x = 2..61 (60), y = 0..83 (84), z = 2..47 (46)
// ============================================================================
export function buildEmeraldCarvedVanityAndMirror(ctx = {}) {
  const id = 'roy_emerald_carved_vanity_and_mirror';
  const mats = [
    'brass', 'emissive_rune', 'fabric', 'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
  ];
  const g = makeRoyalGrid(64, 86, 50, mats);
  const P = makeRoyalPalettes();

  const cx = 31.5;

  // --- Four curved pale-elm cabriole vanity legs grounded cleanly at y = 0..1 ---
  const legDefs = [
    [4, 4, 1, 1],
    [56, 4, -1, 1],
    [4, 22, 1, -1],
    [56, 22, -1, -1],
  ];
  for (const [lx, lz, dxIn, dzIn] of legDefs) {
    // Brass-tipped leaf foot grounded solidly on y = 0..1
    boxSafe(g, lx, 0, lz, lx + 3, 1, lz + 3, P.brassDark, 'brass');
    for (let y = 2; y <= 23; y += 1) {
      const t = (y - 2) / 21;
      // Graceful S-curve cabriole silhouette
      const bow = Math.round(Math.sin(t * Math.PI * 1.15) * 1.2);
      const sx = lx - dxIn * bow;
      const sz = lz - dzIn * Math.round(bow * 0.5);
      boxSafe(g, Math.max(4, Math.min(56, sx)), y, Math.max(4, Math.min(22, sz)),
        Math.max(4, Math.min(56, sx)) + 3, y, Math.max(4, Math.min(22, sz)) + 3,
        y > 16 ? P.elmCarved : P.elmZY, 'timber');
    }
  }
  // Delicate carved elm lower side & rear stretchers
  boxSafe(g, 6, 8, 6, 57, 9, 7, P.elmXY, 'timber');
  boxSafe(g, 6, 8, 6, 7, 9, 23, P.elmZY, 'timber');
  boxSafe(g, 56, 8, 6, 57, 9, 23, P.elmZY, 'timber');
  // Central brass floral finial at rear stretcher midpoint
  boxSafe(g, 30, 8, 6, 33, 11, 7, P.brass, 'brass');

  // --- Carved scalloped apron & 3 vanity drawers (y = 22..29, x = 4..59, z = 4..27) ---
  boxSafe(g, 4, 22, 4, 59, 29, 27, P.elmXY, 'timber');
  // Slight central knee-well arch carving on front underside
  clearBoxSafe(g, 18, 22, 24, 45, 23, 27);
  // Three recessed scalloped elm drawer fronts with brass vine-leaf pulls
  const drawers = [[8, 17], [22, 41], [46, 55]];
  for (const [dx0, dx1] of drawers) {
    boxSafe(g, dx0, 24, 27, dx1, 27, 27, P.elmCarved, 'timber');
    const mx = Math.floor((dx0 + dx1) / 2);
    boxSafe(g, mx, 25, 28, mx + 1, 26, 28, P.brassBright, 'brass');
    // Rear decorative panel trim (never blank!)
    boxSafe(g, dx0, 24, 4, dx1, 27, 4, P.elmDark, 'timber');
  }
  // Molded overhanging pale-elm tabletop (exact x = 2..61, z = 2..29, y = 30..31)
  boxSafe(g, 2, 30, 2, 61, 31, 29, P.elmXZ, 'timber');
  boxSafe(g, 2, 30, 29, 61, 30, 29, P.brassDark, 'brass');
  // Emerald embroidered silk center table runner with gold fringe ends
  boxSafe(g, 22, 32, 8, 41, 32, 29, P.emeraldVelvet, 'silk');
  boxSafe(g, 24, 32, 29, 39, 32, 29, P.goldEmbroidery, 'fabric');
  boxSafe(g, 22, 28, 29, 41, 31, 29, P.emeraldDeep, 'silk');
  boxSafe(g, 22, 27, 29, 41, 27, 29, P.goldTassel, 'fabric');

  // --- Tall oval beveled silver-glass mirror frame (y = 32..83, z = 6..11) ---
  // Twin scrolled pale-elm stanchion support posts bolted to rear tabletop
  for (const sx of [10, 50]) {
    boxSafe(g, sx, 32, 6, sx + 3, 56, 11, P.elmCarved, 'timber');
    boxSafe(g, sx, 32, 10, sx + 3, 35, 11, P.brass, 'brass');
    boxSafe(g, sx, 52, 8, sx + 3, 53, 11, P.brassDark, 'brass');
  }
  // Smooth sculpted oval mirror centered at (31.5, 58) with outer rx=18.5, ry=24.5 (tops at y = 83!)
  const mCY = 58;
  for (let y = 33; y <= 83; y += 1) {
    for (let x = 12; x <= 51; x += 1) {
      const nx = (x - cx) / 18.5;
      const ny = (y - mCY) / 24.5;
      const d = Math.hypot(nx, ny);
      if (d <= 1.01 && d >= 0.80) {
        // Smooth continuous pale-elm oval frame with graceful molded relief (no jagged gear teeth!)
        const isEdgeBevel = d >= 0.94;
        setSafe(g, x, y, 7, isEdgeBevel ? P.elmDark : P.elmXY, 'timber');
        setSafe(g, x, y, 8, isEdgeBevel ? P.elmXY : P.elmCarved, 'timber');
        setSafe(g, x, y, 9, isEdgeBevel ? P.elmXY : P.elmCarved, 'timber');
        // Subtle emerald-bough leaf accents clustered only at cardinal crown/sides/base on rear
        const ang = Math.atan2(ny, nx);
        const isCardinal = Math.abs(Math.sin(ang * 2)) < 0.22;
        if (isCardinal && d >= 0.84 && d <= 0.96) {
          setSafe(g, x, y, 6, P.emeraldVelvet, 'silk');
        }
      } else if (d < 0.80 && d >= 0.72) {
        // Gilt-brass inner beveled mirror molding
        setSafe(g, x, y, 7, P.elmDark, 'timber');
        setSafe(g, x, y, 8, P.brass, 'brass');
        setSafe(g, x, y, 9, P.brassBright, 'brass');
      } else if (d < 0.72) {
        // Uniform thick pale-elm backing slab (eliminates green bleed through translucent silver-glass!)
        setSafe(g, x, y, 6, P.elmXY, 'timber');
        setSafe(g, x, y, 7, P.elmDark, 'timber');
        setSafe(g, x, y, 8, P.mirrorSilver, 'glass');
      }
    }
  }
  // Crowned carved emerald-leaf crest finial at very top of oval mirror (y = 79..83)
  boxSafe(g, 28, 79, 8, 35, 83, 10, P.elmCarved, 'timber');
  boxSafe(g, 30, 81, 10, 33, 83, 10, P.brassBright, 'brass');
  boxSafe(g, 26, 78, 9, 27, 80, 10, P.emeraldLight, 'silk');
  boxSafe(g, 36, 78, 9, 37, 80, 10, P.emeraldLight, 'silk');
  // Rear mirror backing decorative carved elm rosette (strictly timber + tiny outer z=5 brass stud so zero glass bleed!)
  drawEllipsoid(g, cx, mCY, 5.5, 6.0, 9.0, 0.7, P.elmCarved, 'timber');
  boxSafe(g, 30, 56, 5, 33, 60, 5, P.brassDark, 'brass');

  // --- Twin slender brass vanity sconces flanking oval mirror (emissive_rune!) ---
  for (const [bx, outDir] of [[10, -1], [52, 1]]) {
    drawEvenTube(g, [
      [bx, 48, 8],
      [bx + outDir * 6, 48, 10],
      [bx + outDir * 6, 52, 12],
    ], P.brass, 'brass');
    drawRoyalCandle(g, bx + outDir * 6, 52, 12, 6, P, { saucerR: 1 });
  }

  // --- Dressing tabletop heirlooms (flush on y = 32) ---
  // Left: Tall amber glass perfume bottle + smaller amber bulb atomizer
  drawCylinder(g, 11, 32, 37, 19, 2.2, 2.4, P.glassAmber, 'glass');
  drawCylinder(g, 11, 38, 39, 19, 1.4, 1.0, P.glassAmberHi, 'glass');
  boxSafe(g, 10, 40, 18, 11, 41, 19, P.brassBright, 'brass');
  drawEllipsoid(g, 17, 34, 21, 2.0, 2.0, 2.0, P.glassAmberHi, 'glass');
  boxSafe(g, 16, 36, 20, 17, 37, 21, P.brass, 'brass');
  // Emerald glass elixir phial
  boxSafe(g, 14, 32, 13, 17, 35, 16, P.glassEmerald, 'glass');
  boxSafe(g, 15, 36, 14, 16, 37, 15, P.brassBright, 'brass');

  // Center-right: Carved ivory hairbrush resting on runner
  boxSafe(g, 28, 32, 19, 35, 33, 21, P.ivoryCarved, 'plaster'); // handle
  drawEllipsoid(g, 37, 33, 20, 3.6, 1.0, 2.5, P.ivoryShade, 'plaster'); // oval brush back
  boxSafe(g, 35, 34, 19, 39, 34, 21, P.ironDark, 'iron'); // bristles facing upward

  // Right: Lined emerald-and-brass jewelry box (slightly hinged open!)
  boxSafe(g, 44, 32, 14, 55, 36, 22, P.emeraldVelvet, 'silk');
  boxSafe(g, 44, 32, 14, 55, 32, 22, P.brassDark, 'brass');
  boxSafe(g, 46, 36, 16, 53, 36, 20, P.ivoryCarved, 'fabric'); // satin interior
  boxSafe(g, 47, 37, 17, 48, 37, 18, P.glazeRuby, 'glaze'); // ruby ring glint
  boxSafe(g, 50, 37, 17, 52, 37, 18, P.brassBright, 'brass'); // gold necklace glint
  // Hinged open lid propped up at back
  boxSafe(g, 44, 37, 14, 55, 42, 15, P.emeraldDeep, 'silk');
  boxSafe(g, 49, 41, 15, 50, 42, 15, P.brassBright, 'brass');
  // Small ivory glazed ring dish near front right
  drawDisc(g, 48, 32, 25, 2.6, P.glazeIvory, 'glaze');
  boxSafe(g, 47, 33, 24, 48, 33, 25, P.brassBright, 'brass');

  // --- Cushioned embroidered silk stool tucked in front (x = 20..43, z = 30..47) ---
  const stX0 = 20;
  const stX1 = 43;
  const stZ0 = 30;
  const stZ1 = 47;
  // 4 pale-elm stool legs grounded cleanly at y = 0..1
  for (const lx of [stX0, stX1 - 3]) {
    for (const lz of [stZ0, stZ1 - 3]) {
      boxSafe(g, lx, 0, lz, lx + 3, 1, lz + 3, P.brassDark, 'brass');
      boxSafe(g, lx + 1, 2, lz + 1, lx + 2, 13, lz + 2, P.elmXY, 'timber');
    }
  }
  // Delicate stool box stretchers
  boxSafe(g, stX0 + 2, 6, stZ0 + 1, stX1 - 2, 7, stZ0 + 2, P.elmDark, 'timber');
  boxSafe(g, stX0 + 2, 6, stZ1 - 2, stX1 - 2, 7, stZ1 - 1, P.elmDark, 'timber');
  boxSafe(g, stX0 + 1, 6, stZ0 + 2, stX0 + 2, 7, stZ1 - 2, P.elmDark, 'timber');
  boxSafe(g, stX1 - 2, 6, stZ0 + 2, stX1 - 1, 7, stZ1 - 2, P.elmDark, 'timber');
  // Carved elm seat apron
  boxSafe(g, stX0, 14, stZ0, stX1, 15, stZ1, P.elmCarved, 'timber');
  // Plump tufted emerald-and-gold embroidered silk cushion (y = 16..21)
  boxSafe(g, stX0, 16, stZ0, stX1, 19, stZ1, (x, y, z) => {
    const isPiping = (y === 16 || y === 19) && (x === stX0 || x === stX1 || z === stZ0 || z === stZ1);
    return isPiping ? P.goldEmbroidery(x, y, z) : P.emeraldVelvet(x, y, z);
  }, 'silk');
  // Slightly domed tufted crown with embroidered gold diamond motif
  boxSafe(g, stX0 + 2, 20, stZ0 + 2, stX1 - 2, 21, stZ1 - 2, (x, y, z) => {
    const d = Math.abs(x - cx) + Math.abs(z - 38.5);
    if (y === 21 && (Math.abs(d - 6) < 0.9 || d < 1.6)) return P.goldEmbroidery(x, y, z);
    return P.emeraldLight(x, y, z);
  }, 'silk');
  // Four tiny gold corner tassels hanging softly on cushion corners
  for (const [tx, tz] of [[stX0, stZ0], [stX1 - 1, stZ0], [stX0, stZ1 - 1], [stX1 - 1, stZ1 - 1]]) {
    boxSafe(g, tx, 14, tz, tx + 1, 15, tz + 1, P.goldTassel, 'fabric');
  }

  return finishRoyalProp(id, g, ctx);
}
