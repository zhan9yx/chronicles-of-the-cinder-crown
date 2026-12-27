/**
 * @file src/content/packs/relics_artifacts/dungeon_chamber_setpieces/chambersB.js
 * Last 2 dungeon chamber focal setpieces (vs = 0.03m):
 *   4. dng_dwarven_pressure_plate_treasure_pedestal (72 x 64 x 72 -> 2.16 x 1.92 x 2.16m)
 *   5. dng_chained_obsidian_ward_pillar             (64 x 104 x 64 -> 1.92 x 3.12 x 1.92m)
 *
 * Pure JS, zero external engine imports, zero matte fallback, zero static
 * fluids, strictly 6-connected (rawPruned === 0) and grounded minY === 0 at
 * LOD0 & LOD1.
 */

import {
  VOXEL_SIZE,
  boxSafe,
  clearBoxSafe,
  drawBeam6,
  drawChain6,
  drawCylinderY,
  drawDisc,
  drawEllipsoid,
  drawRingY,
  drawRoundedSlab,
  finishDngProp,
  hash3,
  lerp,
  makeDngGrid,
  makeDngPalettes,
  setSafe,
  stampEvenRuneY,
} from './chambersA.js';

// ============================================================================
// 4. dng_dwarven_pressure_plate_treasure_pedestal (72 x 64 x 72 -> 2.16 x 1.92 x 2.16m)
//    Stepped bronze-and-basalt dungeon trap-room treasure pedestal ringed by a
//    sunken brass pressure-plate floor lip, beveled iron spring-dart ports &
//    gleaming gilded casket atop a crimson cushion.
// ============================================================================
export function buildDwarvenPressurePlateTreasurePedestal(ctx = {}) {
  const id = 'dng_dwarven_pressure_plate_treasure_pedestal';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'fabric',
    'forged_metal', 'glaze', 'iron', 'metal',
    'silk', 'stone', 'timber',
  ];
  const g = makeDngGrid(76, 68, 76, mats, VOXEL_SIZE);
  const P = makeDngPalettes();
  const cx = 37.5;
  const cz = 37.5;

  // Occupied target: x: 2..73 (72 = 2.16m), y: 0..63 (64 = 1.92m), z: 2..73 (72 = 2.16m)
  // 1) Outer armored dwarven basalt trap-floor ring (y: 0..5, chamfered octagon)
  drawRoundedSlab(g, 2, 2, 73, 73, 0, 2, 10, (x, y, z) => (
    y === 0 ? P.basaltDarkXZ(x, y, z) : P.basaltXY(x, y, z)
  ), 'stone');
  // Raised angular outer curb enclosing the sunken brass pressure-plate trench (y: 3..5)
  drawRoundedSlab(g, 2, 2, 73, 73, 3, 5, 10, P.basaltTrimXZ, 'ashlar');
  clearBoxSafe(g, 8, 4, 8, 67, 5, 67);
  // Restore chamfered corner stone blocks inside the curb so octagon reads sharp
  for (const [bx, bz] of [[8, 8], [62, 8], [8, 62], [62, 62]]) {
    boxSafe(g, bx, 3, bz, bx + 5, 5, bz + 5, P.basaltDarkXY, 'stone');
    boxSafe(g, bx + 1, 5, bz + 1, bx + 4, 6, bz + 4, P.bronzeDark, 'brass');
    setSafe(g, bx + 2, 7, bz + 2, P.iron, 'forged_metal');
    setSafe(g, bx + 3, 7, bz + 3, P.iron, 'forged_metal');
  }

  // 2) Sunken brass pressure-plate floor lip (y: 2..4) with recessed trigger seam!
  //    Sits 1 voxel lower than the outer basalt rim (y = 5) so the depression reads clearly.
  drawRoundedSlab(g, 10, 10, 65, 65, 3, 4, 8, (x, y, z) => {
    const dx = Math.abs(x - cx);
    const dz = Math.abs(z - cz);
    const onCrossSeam = dx < 1.2 || dz < 1.2;
    const onDiagSeam = Math.abs(dx - dz) < 1.2 && dx > 14;
    if (onCrossSeam || onDiagSeam) return P.ironDark(x, y, z);
    const isOuterLip = Math.max(dx, dz) > 25.0;
    return isOuterLip ? P.brassBright(x, y, z) : P.bronze(x, y, z);
  }, 'brass');
  // Subtle recessed dark-iron channel pins + warm amber tension-rune ticks at seam corners
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2;
    const gx = Math.round(cx + Math.cos(a) * 26.8);
    const gz = Math.round(cz + Math.sin(a) * 26.8);
    stampEvenRuneY(g, gx, 4, gz, P.amberTrapGlow, 'emissive_rune', 2);
  }
  // 8 dwarven bronze floor rivet studs anchoring the sunken pressure plate
  for (const [rx, rz] of [
    [15, 22], [15, 53], [60, 22], [60, 53],
    [22, 15], [53, 15], [22, 60], [53, 60],
  ]) {
    boxSafe(g, rx, 4, rz, rx + 1, 5, rz + 1, P.iron, 'forged_metal');
  }

  // 3) 4 Beveled iron spring-dart trap port housings on cardinal outer edges (y: 3..11)
  const drawDartPort = (x, z, dirX, dirZ) => {
    // Orthogonal basis along port width
    const px = -dirZ;
    const pz = dirX;
    // Heavy beveled iron housing block gripping the outer curb
    for (let h = 3; h <= 11; h += 1) {
      const slope = h >= 8 ? (h - 7) : 0;
      for (let w = -5; w <= 5; w += 1) {
        for (let d = -2; d <= 2 - Math.floor(slope * 0.5); d += 1) {
          const vx = Math.round(x + px * w + dirX * d);
          const vz = Math.round(z + pz * w + dirZ * d);
          const isTrim = Math.abs(w) === 5 || h === 11;
          setSafe(g, vx, h, vz, isTrim ? P.bronzeDark : P.ironDark, isTrim ? 'brass' : 'forged_metal');
        }
      }
    }
    // 3 dark recessed dart barrel slots with glinting steel dart tips facing OUTWARD toward trespassers!
    for (const off of [-3, 0, 3]) {
      const sxOut = Math.round(x + px * off - dirX * 2);
      const szOut = Math.round(z + pz * off - dirZ * 2);
      const sxMid = Math.round(x + px * off - dirX * 1);
      const szMid = Math.round(z + pz * off - dirZ * 1);
      setSafe(g, sxOut, 7, szOut, P.steelBright, 'metal');
      setSafe(g, sxMid, 7, szMid, P.ironRust, 'iron');
      setSafe(g, sxOut, 6, szOut, P.ironDark, 'iron');
      setSafe(g, sxOut, 8, szOut, P.ironDark, 'iron');
      // Mirror slight bronze louver vent slit on inner edge too
      setSafe(g, Math.round(x + px * off + dirX * 2), 7, Math.round(z + pz * off + dirZ * 2), P.bronzeDark, 'brass');
    }
    // Tiny warm warning glint jewel atop dart housing
    setSafe(g, Math.round(x), 11, Math.round(z), P.amberTrapGlow, 'emissive_rune');
    setSafe(g, Math.round(x + px), 11, Math.round(z + pz), P.amberTrapGlow, 'emissive_rune');
  };
  drawDartPort(cx, 6, 0, 1);
  drawDartPort(cx, 69, 0, -1);
  drawDartPort(6, cz, 1, 0);
  drawDartPort(69, cz, -1, 0);

  // 4) Stepped bronze-and-basalt central dwarven pedestal (y: 5..38 -> 1.14m tall)
  // Broad stepped octagonal base (y: 5..12)
  drawRoundedSlab(g, 20, 20, 55, 55, 5, 8, 5, P.basaltXY, 'stone');
  drawRoundedSlab(g, 22, 22, 53, 53, 9, 12, 4, (x, y, z) => (
    y === 12 ? P.bronzeBright(x, y, z) : P.basaltDarkXY(x, y, z)
  ), 'ashlar');
  // Cast bronze corner armor brackets gripping the base
  for (const [bx, bz] of [[21, 21], [50, 21], [21, 50], [50, 50]]) {
    boxSafe(g, bx, 5, bz, bx + 4, 13, bz + 4, P.bronze, 'brass');
    boxSafe(g, bx + 1, 13, bz + 1, bx + 3, 14, bz + 3, P.brassBright, 'brass');
  }

  // Carved tapered octagonal pedestal shaft (y: 13..30)
  for (let y = 13; y <= 30; y += 1) {
    const pinch = Math.sin(((y - 13) / 17) * Math.PI) * 1.5;
    const hw = Math.round(12 - pinch);
    drawRoundedSlab(g, cx - hw, cz - hw, cx + hw, cz + hw, y, y, 3, (x, yy, z) => {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const isCorner = dx > hw - 2.5 && dz > hw - 2.5;
      return isCorner ? P.bronzeDark(x, yy, z) : P.basaltXY(x, yy, z);
    }, 'stone');
  }
  // Recessed geometric dwarven chevron panels + iron dart-trigger pipes on all 4 shaft faces
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const px = -dz;
    const pz = dx;
    // Recessed shaft band
    for (let y = 16; y <= 27; y += 1) {
      for (let w = -5; w <= 5; w += 1) {
        const vx = Math.round(cx + dx * 11 + px * w);
        const vz = Math.round(cz + dz * 11 + pz * w);
        const isEdge = Math.abs(w) === 5 || y === 16 || y === 27;
        setSafe(g, vx, y, vz, isEdge ? P.bronze : P.basaltDarkXY, isEdge ? 'brass' : 'ashlar');
      }
      // Vertical tension rod & mid dart-slot pinhole
      const rx = Math.round(cx + dx * 12);
      const rz = Math.round(cz + dz * 12);
      if (y === 21 || y === 22) {
        setSafe(g, rx, y, rz, P.steelBright, 'metal');
      } else {
        setSafe(g, rx, y, rz, P.ironDark, 'forged_metal');
      }
    }
    // Glowing recessed amber-bronze dwarven rune slit on lower shaft collar
    stampEvenRuneY(g, Math.round(cx + dx * 13), 14, Math.round(cz + dz * 13), P.amberTrapGlow, 'emissive_rune', 2);
  }

  // Heavy flared bronze-and-basalt corbeled pedestal capital (y: 31..38 -> top y = 38 EVEN!)
  drawRoundedSlab(g, 24, 24, 51, 51, 31, 33, 4, P.basaltTrim, 'ashlar');
  drawRoundedSlab(g, 21, 21, 54, 54, 34, 36, 4, P.bronze, 'brass');
  drawRoundedSlab(g, 20, 20, 55, 55, 37, 38, 4, (x, y, z) => {
    const rim = x <= 22 || x >= 53 || z <= 22 || z >= 53;
    return rim ? P.brassBright(x, y, z) : P.basaltDarkXZ(x, y, z);
  }, 'brass');
  // 4 projecting dwarven anvil-lug spurs holding glowing amber trap-arm indicators
  for (const [lx, lz] of [[21, 21], [54, 21], [21, 54], [54, 54]]) {
    boxSafe(g, lx - 2, 34, lz - 2, lx + 2, 38, lz + 2, P.ironDark, 'forged_metal');
    boxSafe(g, lx - 1, 39, lz - 1, lx + 1, 40, lz + 1, P.amberTrapGlow, 'emissive_rune');
  }

  // 5) Plush crimson velvet treasure cushion (y: 39..43) with golden corner tassels!
  drawEllipsoid(g, cx, 41, cz, 12.2, 3.0, 9.6, (x, y, z) => (
    y >= 42 ? P.crimsonVelvet(x, y, z) : P.crimsonDark(x, y, z)
  ), 'fabric');
  // Smooth raised pillow corners
  for (const [tx, tz] of [[26, 29], [49, 29], [26, 46], [49, 46]]) {
    boxSafe(g, tx - 1, 39, tz - 1, tx + 1, 41, tz + 1, P.crimsonVelvet, 'fabric');
    boxSafe(g, tx, 38, tz, tx + 1, 39, tz + 1, P.crimsonTassel, 'silk');
    setSafe(g, tx, 37, tz, P.crimsonTassel, 'silk');
  }
  // Golden braided seam piping across cushion crest
  boxSafe(g, 28, 43, 30, 47, 43, 30, P.brassBright, 'silk');
  boxSafe(g, 28, 43, 45, 47, 43, 45, P.brassBright, 'silk');

  // 6) Gleaming gilded treasure casket resting squarely on crimson cushion (y: 44..63 -> exact 1.92m!)
  const ckX0 = 26;
  const ckX1 = 49;
  const ckZ0 = 29;
  const ckZ1 = 46;
  // Dark mahogany/ironwood body clad in rich hammered gold-brass straps
  boxSafe(g, ckX0, 44, ckZ0, ckX1, 53, ckZ1, (x, y, z) => {
    const isBandX = x === ckX0 || x === ckX0 + 1 || x === ckX1 - 1 || x === ckX1 || (x >= 32 && x <= 33) || (x >= 42 && x <= 43);
    const isBandY = y === 44 || y === 45 || y === 52 || y === 53;
    return (isBandX || isBandY) ? P.goldGilded(x, y, z) : P.mahogany(x, y, z);
  }, 'timber');
  // Re-tag brass bands explicitly on semantic 'brass' so mahogany panels pop against gold ribs!
  for (const bx of [ckX0, ckX1 - 1, 32, 42]) {
    boxSafe(g, bx, 44, ckZ0, bx + 1, 53, ckZ1, P.goldGilded, 'brass');
  }
  boxSafe(g, ckX0, 44, ckZ0, ckX1, 45, ckZ1, P.brass, 'brass');
  boxSafe(g, ckX0, 52, ckZ0, ckX1, 53, ckZ1, P.brassBright, 'brass');

  // Vaulted stepped gilded dome lid (y: 54..61) with contrasting dark mahogany slats between gold ribs
  for (let i = 0; i <= 7; i += 1) {
    const ly = 54 + i;
    const zIn = Math.round((i / 7) * 6.5);
    const xIn = i >= 6 ? 1 : 0;
    for (let z = ckZ0 + zIn; z <= ckZ1 - zIn; z += 1) {
      for (let x = ckX0 + xIn; x <= ckX1 - xIn; x += 1) {
        const isBand = x <= ckX0 + 1 || x >= ckX1 - 1 || (x >= 32 && x <= 33) || (x >= 42 && x <= 43) || i >= 6;
        const isRivet = (x === ckX0 + 1 || x === ckX1 - 1) && i % 3 === 1;
        setSafe(
          g, x, ly, z,
          isRivet ? P.bronzeDark : (isBand ? P.brassBright : P.mahogany),
          isBand ? 'brass' : 'timber'
        );
      }
    }
  }
  // Ornate ruby-gemmed front lock escutcheon on +Z face (z = ckZ1 + 1..2)
  boxSafe(g, 35, 48, ckZ1 + 1, 40, 54, ckZ1 + 1, P.brassBright, 'brass');
  boxSafe(g, 36, 50, ckZ1 + 1, 39, 52, ckZ1 + 2, P.rubyGlaze, 'glaze');
  setSafe(g, 37, 51, ckZ1 + 2, P.amberTrapGlow, 'emissive_rune');
  setSafe(g, 38, 51, ckZ1 + 2, P.amberTrapGlow, 'emissive_rune');
  // Heavy side iron carrying rings on -X / +X casket flanks
  for (const sx of [ckX0 - 1, ckX1 + 1]) {
    boxSafe(g, sx, 48, 36, sx, 51, 39, P.iron, 'iron');
  }
  // Dorsal dwarven crown finial & crest ridge rising to exact y = 63 (1.92m!)
  boxSafe(g, 33, 61, 36, 42, 62, 39, P.brassBright, 'brass');
  boxSafe(g, 36, 62, 36, 39, 63, 39, P.goldGilded, 'brass');
  boxSafe(g, 37, 63, 37, 38, 63, 38, P.rubyGlaze, 'glaze');

  return finishDngProp(id, g, ctx, {
    role: 'dwarven_pressure_plate_treasure_pedestal',
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
  });
}

// ============================================================================
// 5. dng_chained_obsidian_ward_pillar (64 x 104 x 64 -> 1.92 x 3.12 x 1.92m)
//    Faceted black-obsidian dungeon magic-binding monolith anchored by 4
//    diagonal 2-vox forged-iron chains to bolted floor shackles, etched with
//    glowing cerulean-violet emissive_rune seal bands.
// ============================================================================
export function buildChainedObsidianWardPillar(ctx = {}) {
  const id = 'dng_chained_obsidian_ward_pillar';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'forged_metal',
    'glass', 'glaze', 'iron', 'metal',
    'soil', 'stone',
  ];
  const g = makeDngGrid(68, 108, 68, mats, VOXEL_SIZE);
  const P = makeDngPalettes();
  const cx = 33.5;
  const cz = 33.5;

  // Occupied target: x: 2..65 (64 = 1.92m), y: 0..103 (104 = 3.12m), z: 2..65 (64 = 1.92m)
  // 1) Stepped octagonal dark-basalt binding pad (y: 0..5, r ~ 31.8 -> spans 2..65)
  drawRoundedSlab(g, 2, 2, 65, 65, 0, 2, 11, (x, y, z) => (
    y === 0 ? P.basaltDarkXZ(x, y, z) : P.basaltXY(x, y, z)
  ), 'stone');
  drawRoundedSlab(g, 4, 4, 63, 63, 3, 5, 10, (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    return r > 26.5 ? P.basaltTrimXZ(x, y, z) : P.basaltDarkXZ(x, y, z);
  }, 'ashlar');
  // Subtle bronze magic-containment ring inlaid flush on pad (y = 5)
  drawRingY(g, cx, 5, cz, 19.5, 21.2, P.bronzeDark, 'brass');
  drawRingY(g, cx, 5, cz, 15.2, 16.5, P.brass, 'brass');
  // Dusty dark cavern rubble pockets scattered near outer rim
  for (let k = 0; k < 4; k += 1) {
    const a = k * (Math.PI / 2);
    drawDisc(g, cx + Math.cos(a) * 26.5, 6, cz + Math.sin(a) * 26.5, 2.2, P.ashSoil, 'soil');
  }

  // 2) Heavy bolted floor shackles at the 4 diagonal corners (radius ~ 24.5)
  const shackleCorners = [
    [13, 13], [54, 13], [13, 54], [54, 54],
  ];
  for (const [sx, sz] of shackleCorners) {
    // Heavy bolted cast-iron anchor plate grounded into pad (y: 5..7)
    boxSafe(g, sx - 4, 5, sz - 4, sx + 4, 7, sz + 4, P.ironDark, 'forged_metal');
    // 4 stout corner anchor bolts
    for (const [bx, bz] of [[sx - 3, sz - 3], [sx + 3, sz - 3], [sx - 3, sz + 3], [sx + 3, sz + 3]]) {
      boxSafe(g, bx, 8, bz, bx, 9, bz, P.steel, 'metal');
    }
    // Thick forged-iron D-ring eye-shackle rising to y = 13
    boxSafe(g, sx - 2, 8, sz - 2, sx + 2, 12, sz + 2, P.ironRust, 'iron');
    boxSafe(g, sx - 1, 9, sz - 1, sx + 1, 13, sz + 1, P.iron, 'forged_metal');
    // Subtle glowing seal pips facing outward on both corner faces of each bolted shackle
    const ox = sx < cx ? -4 : 4;
    const oz = sz < cz ? -4 : 4;
    setSafe(g, sx + ox, 7, sz, P.ceruleanVioletRune, 'emissive_rune');
    setSafe(g, sx, 7, sz + oz, P.ceruleanVioletRune, 'emissive_rune');
    setSafe(g, sx + ox, 6, sz, P.ceruleanVioletRune, 'emissive_rune');
    setSafe(g, sx, 6, sz + oz, P.ceruleanVioletRune, 'emissive_rune');
  }

  // 3) Socketed bronze-and-iron plinth collar gripping the monolith base (y: 6..15)
  drawRoundedSlab(g, 20, 20, 47, 47, 6, 9, 5, P.basaltDarkXY, 'stone');
  drawRoundedSlab(g, 22, 22, 45, 45, 10, 14, 5, P.ironDark, 'forged_metal');
  drawRingY(g, cx, 14, cz, 9.6, 11.8, P.bronze, 'brass');
  drawRingY(g, cx, 15, cz, 8.6, 10.6, P.iron, 'forged_metal');

  // 4) Faceted black-obsidian monolith rising dramatically to y = 103 (3.12m exact!)
  //    8-facet beveled cross-section pinching near waist (y: 24..34) & flaring at shoulder (y: 68..78)
  for (let y = 13; y <= 103; y += 1) {
    let hw;
    let chamfer;
    if (y <= 32) {
      const t = (y - 13) / 19;
      hw = lerp(9.4, 7.6, Math.sin(t * Math.PI * 0.5));
      chamfer = 4.6;
    } else if (y <= 76) {
      const t = (y - 32) / 44;
      hw = lerp(7.6, 10.2, Math.pow(t, 0.92));
      chamfer = 5.4;
    } else {
      // Jagged faceted asymmetric crystal spire taper to peak y = 103
      const t = (y - 76) / 27;
      hw = lerp(10.2, 1.35, Math.pow(t, 1.15));
      chamfer = lerp(5.4, 0.0, t);
    }

    const xOff = y > 82 ? Math.sin((y - 82) * 0.14) * 0.5 : 0;
    const zOff = y > 82 ? Math.cos((y - 82) * 0.11) * 0.4 : 0;
    const rcx = cx + xOff;
    const rcz = cz + zOff;

    const ix0 = Math.round(rcx - hw);
    const ix1 = Math.round(rcx + hw);
    const iz0 = Math.round(rcz - hw);
    const iz1 = Math.round(rcz + hw);

    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const dx = Math.abs(x - rcx);
        const dz = Math.abs(z - rcz);
        const edgeSum = (hw - dx) + (hw - dz);
        if (edgeSum < chamfer) continue;
        // Faceted obsidian edge highlights vs glassy diagonal planes
        const onBevel = Math.abs(edgeSum - chamfer) < 1.35;
        const onRidge = Math.abs(dx - hw) < 1.1 && Math.abs(dz - hw) < 1.1;
        const nearTop = y >= 82;
        const col = onBevel || onRidge
          ? P.obsEdge(x, y, z)
          : (nearTop || hash3(x, y, z, 113) > 0.72)
            ? P.obsGlaze(x, y, z)
            : (dx > dz ? P.obsZY(x, y, z) : P.obsXY(x, y, z));
        const mat = (onBevel || nearTop || ((x + y) % 7 === 0 && (y % 5) === 0)) ? 'glaze' : 'stone';
        setSafe(g, x, y, z, col, mat);
      }
    }
  }
  // Sharp jagged secondary crystal obsidian shoulder facets for asymmetrical silhouette
  drawBeam6(g, [cx - 8, 66, cz + 2], [cx - 10, 86, cz + 1], 2.0, 0.7, P.obsGlaze, 'glaze');
  drawBeam6(g, [cx + 8, 64, cz - 3], [cx + 10, 82, cz - 2], 1.9, 0.7, P.obsGlaze, 'glaze');

  // 5) 3 Glowing cerulean-violet emissive_rune seal bands etched deep (2-vox even-aligned!)
  //    at y = 26..27, y = 48..49, y = 70..71 wrapping all 8 facets!
  for (const bandY of [26, 48, 70]) {
    const hwBand = bandY === 26 ? 8.2 : (bandY === 48 ? 8.8 : 10.2);
    const chBand = bandY === 26 ? 4.8 : (bandY === 48 ? 5.2 : 5.4);
    for (let z = 20; z <= 46; z += 1) {
      for (let x = 20; x <= 46; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const edgeSum = (hwBand - dx) + (hwBand - dz);
        const isShell = (dx <= hwBand + 0.5 && dz <= hwBand + 0.5)
          && edgeSum >= chBand - 0.5
          && (edgeSum <= chBand + 2.2 || dx >= hwBand - 1.9 || dz >= hwBand - 1.9);
        if (!isShell) continue;
        // Alternate hot cyan core with deep arcane violet along even vertical band
        boxSafe(g, x, bandY, z, x, bandY + 1, z, (ax, ay, az) => (
          ay === bandY ? P.ceruleanVioletRune(ax, ay, az) : P.ceruleanVioletHot(ax, ay, az)
        ), 'emissive_rune');
      }
    }
  }
  // Vertical glowing rune script columns linking the 3 seal bands along all 4 cardinal faces
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const px = -dz;
    const pz = dx;
    for (let y = 28; y <= 69; y += 2) {
      const t = (y - 28) / 41;
      const dist = lerp(7.8, 9.7, t);
      const bx = Math.round(cx + dx * dist);
      const bz = Math.round(cz + dz * dist);
      // Alternating rune-bar glyph cadence
      const glyphW = ((y / 2) % 3 === 0) ? 1 : 0;
      for (let w = -glyphW; w <= glyphW; w += 1) {
        const vx = bx + px * w;
        const vz = bz + pz * w;
        boxSafe(g, vx, y, vz, vx + Math.abs(px), y + 1, vz + Math.abs(pz), P.ceruleanVioletHot, 'emissive_rune');
      }
    }
  }

  // 6) Forged-iron ward binding clamp collars bracketing upper shaft (y: 56..60 & y: 74..78)
  for (const cy of [56, 74]) {
    const hr = cy === 56 ? 10.6 : 11.4;
    drawRoundedSlab(g, cx - hr, cz - hr, cx + hr, cz + hr, cy, cy + 3, 4.5, P.ironDark, 'forged_metal');
    drawRoundedSlab(g, cx - hr + 2, cz - hr + 2, cx + hr - 2, cz + hr - 2, cy, cy + 3, 4.0, P.obsXY, 'stone');
    // Brass lock-studs at cardinal points
    for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      boxSafe(
        g,
        cx + dx * hr - 1, cy + 1, cz + dz * hr - 1,
        cx + dx * hr + 1, cy + 2, cz + dz * hr + 1,
        P.brass, 'brass'
      );
    }
  }
  // 4 projecting upper collar chain-lug eyelets on the diagonals (y: 56..60)
  const collarLugs = [
    [cx - 9, 58, cz - 9],
    [cx + 9, 58, cz - 9],
    [cx - 9, 58, cz + 9],
    [cx + 9, 58, cz + 9],
  ];
  for (let i = 0; i < 4; i += 1) {
    const [lx, ly, lz] = collarLugs[i];
    const [sx, sz] = shackleCorners[i];
    boxSafe(g, lx - 2, ly - 2, lz - 2, lx + 2, ly + 2, lz + 2, P.ironRust, 'iron');
    // Heavy 2-vox forged-iron diagonal anchor chain with slight gravity sag!
    drawChain6(
      g,
      [sx, 11, sz],
      [lx, ly, lz],
      P.ironDark,
      P.ironRust,
      'forged_metal',
      { bendY: -4.2, linkStep: 5, baseR: 0.96, collarR: 1.38 }
    );
  }

  // 7) 4 Sweeping forged-iron arcane ward prongs rising from upper collar cradling glass/rune pips!
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const p0 = [cx + dx * 9.5, 76, cz + dz * 9.5];
    const pMid = [cx + dx * 12.2, 86, cz + dz * 12.2];
    const pTip = [cx + dx * 7.8, 95, cz + dz * 7.8];
    drawBeam6(g, p0, pMid, 1.35, 1.1, P.ironDark, 'forged_metal');
    drawBeam6(g, pMid, pTip, 1.1, 0.9, P.iron, 'iron');
    // Vivid glowing cerulean ward orb cradled cleanly onto each iron prong tip with 2x2 outer glass lens cap
    boxSafe(g, pTip[0] - 1, pTip[1] - 1, pTip[2] - 1, pTip[0] + 1, pTip[1] + 1, pTip[2] + 1, P.ceruleanVioletHot, 'emissive_rune');
    const gx = Math.floor(pTip[0] / 2) * 2;
    const gz = Math.floor(pTip[2] / 2) * 2;
    boxSafe(g, gx, pTip[1] + 2, gz, gx + 1, pTip[1] + 2, gz + 1, P.clearGlass, 'glass');
    boxSafe(g, gx, pTip[1] + 3, gz, gx + 1, pTip[1] + 3, gz + 1, P.clearGlass, 'glass');
    setSafe(g, pTip[0] + dx * 2, pTip[1], pTip[2], P.clearGlass, 'glass');
    setSafe(g, pTip[0], pTip[1], pTip[2] + dz * 2, P.clearGlass, 'glass');
  }

  return finishDngProp(id, g, ctx, {
    role: 'chained_obsidian_ward_pillar',
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
  });
}

export const CHAMBERS_B_BUILDERS = Object.freeze({
  dng_dwarven_pressure_plate_treasure_pedestal: buildDwarvenPressurePlateTreasurePedestal,
  dng_chained_obsidian_ward_pillar: buildChainedObsidianWardPillar,
});
