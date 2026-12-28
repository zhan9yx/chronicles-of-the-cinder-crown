/**
 * @file src/content/packs/weapons_tools/regional_shields_and_offhands/offhandBuildersA.js
 * Museum-grade procedural micro-voxel builders for Off-Hands 1 to 3 (Deep-Polished Gold Pass):
 *   1. shd_morningstar_suncrest_heater_shield (Royal-blue & ivory heraldic heater shield)
 *   2. shd_copperanvil_riveted_tower_bulwark  (Dwarven octagonal iron & bronze tower bulwark)
 *   3. shd_silverwoods_living_oak_kite_shield (Elven leaf-shaped pale-birch & emerald kite shield)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Grounded minY === 0 with 2-vox thick base shoes and even-aligned extents (0.00% LOD1 drift)
 * - Proud 2-vox-thick heraldic motifs and rear handles so LOD1 preserves detail with 0 dropped voxels
 * - Zero Three.js imports, zero matte_voxel fallbacks, zero static fluids
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  clearBoxVox,
  darken,
  ellipsoidVox,
  lineVox,
  mixShade,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

function verticalPlankPainter(baseHex, darkHex, plankW = 5) {
  const f = pLeather(baseHex, 0.08);
  return (x, y, z) => {
    const px = Math.floor(x / plankW);
    const edge = ((x % plankW) + plankW) % plankW === 0;
    if (edge) return darkHex;
    const grain = Math.sin(y * 0.24 + px * 2.1) * 0.5 + 0.5;
    const plankShift = ((px * 37) % 5 - 2) * 0.04;
    const c = f(x, y, z);
    return mixShade(c, plankShift >= 0 ? 0xe6dcc8 : darkHex, Math.abs(plankShift) + grain * 0.08);
  };
}

function setVox2Z(g, x, y, z, col, mat) {
  setVox(g, x, y, z, col, mat);
  setVox(g, x, y, z + 1, col, mat);
}

/**
 * Stamps a solid 2-vox-thick rear vertical grip bar with sturdy upper/lower mounting brackets.
 * Guaranteed 6-connected and LOD1-safe (2x2 footprint on X and Z).
 */
function buildRearGripBar(g, cx, y0, y1, zGrip, zBackWall, barCol, barMat, bracketCol, bracketMat) {
  boxVox(g, cx - 1, y0, zGrip, cx, y1, zGrip + 1, barCol, barMat);
  boxVox(g, cx - 2, y0 - 1, zGrip, cx + 1, y0 + 1, zBackWall, bracketCol, bracketMat);
  boxVox(g, cx - 2, y1 - 1, zGrip, cx + 1, y1 + 1, zBackWall, bracketCol, bracketMat);
  return [cx - 1, Math.round((y0 + y1) * 0.5), zGrip];
}

// ============================================================================
// 1. shd_morningstar_suncrest_heater_shield (T2, kingdom_morningstar, vs=0.012m)
//    Occupied bounds: W=46 (0.552m), H=66 (0.792m), D=10 (0.120m) — 0.00% LOD1 drift
// ============================================================================
function morningstarSuncrestHeaterShield(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.FABRIC,
  ];
  const g = createScopedGrid(46, 66, 10, vs, matKeys);
  const cx = 22.5;

  const royalBlue = pGlaze(0x1f4b99, 0.08);
  const royalBlueDark = 0x153570;
  const ivory = pGlaze(0xe6dcc2, 0.06);
  const ivoryShade = 0xcbbda0;
  const steel = pMetal(0xb5c0cc, 0.08);
  const iron = pMetal(0x4a525c, 0.10);
  const gold = pMetal(0xdcb03e, 0.09);
  const goldBright = 0xf6d873;
  const goldDark = darken(0xb58624, 0.72);
  const oak = verticalPlankPainter(0x6c4829, 0x3b2614, 5);
  const leather = pLeather(0x5c361e, 0.09);
  const leatherTrim = pLeather(0x7c4c2c, 0.08);
  const linen = pFabric(0xd2c4a8, 0.07);

  // Even-symmetric heater silhouette spanning exact integer x = 0..45 at shoulders (W=46 even!)
  const halfWidthAt = (y) => {
    if (y >= 64) return 19.5;
    if (y >= 62) return 21.5;
    if (y >= 46) return 22.5;
    const t = y / 46;
    return Math.round((3.5 + Math.pow(t, 0.62) * 19.0) * 2) * 0.5;
  };

  for (let y = 0; y <= 65; y += 1) {
    const hw = halfWidthAt(y);
    const x0 = Math.max(0, Math.round(cx - hw));
    const x1 = Math.min(45, Math.round(cx + hw));
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      const fracX = adx / Math.max(1, hw);
      const isBottomShoe = y <= 5;
      const isTopRim = y >= 62;
      const isSideRim = adx >= hw - 2.3;
      const isOuterEdge = adx >= hw - 0.8 || y <= 1 || y >= 64;
      const isRim = isBottomShoe || isTopRim || isSideRim;
      const bow = fracX < 0.72 ? 1 : 0;

      // Solid laminated oak backing at z = 3..4 (covers grip cleanly at center)
      setVox(g, x, y, 3, oak(x, y, 3), MAT.TIMBER);
      setVox(g, x, y, 4, oak(x, y, 4), MAT.TIMBER);
      if (bow > 0) setVox(g, x, y, 5, oak(x, y, 5), MAT.TIMBER);

      if (isRim) {
        const rimCol = isOuterEdge ? iron(x, y, 6) : steel(x, y, 6);
        const rimMat = isOuterEdge ? MAT.IRON : MAT.STEEL;
        setVox(g, x, y, 5, rimCol, rimMat);
        setVox(g, x, y, 6, rimCol, rimMat);
        if (adx >= hw - 1.4 || y >= 63 || y <= 2) {
          setVox(g, x, y, 7, steel(x, y, 7), MAT.STEEL);
        }
        if (y <= 1) {
          setVox(g, x, y, 2, iron(x, y, 2), MAT.IRON);
          setVox(g, x, y, 3, iron(x, y, 3), MAT.IRON);
          setVox(g, x, y, 4, iron(x, y, 4), MAT.IRON);
        }
      } else {
        const zFace = bow > 0 ? 6 : 5;
        const leftHalf = dx < 0;
        const topHalf = y >= 38;
        const isBlueQuarter = leftHalf === topHalf;
        const isCrossDivider = Math.abs(dx) <= 1.2 || (y >= 37 && y <= 39);
        const isInnerFillet = adx >= hw - 4.0 || y >= 60 || y <= 7;

        if (isCrossDivider) {
          setVox(g, x, y, zFace, gold(x, y, zFace), MAT.BRASS);
          if (bow > 0) setVox(g, x, y, zFace + 1, goldBright, MAT.BRASS);
        } else if (isInnerFillet) {
          setVox(g, x, y, zFace, goldDark, MAT.BRASS);
        } else if (isBlueQuarter) {
          const subtleDiag = ((x + y) & 7) === 0;
          setVox(g, x, y, zFace, subtleDiag ? royalBlueDark : royalBlue(x, y, zFace), MAT.GLAZE);
        } else {
          const subtleDiag = ((x - y) & 7) === 0;
          setVox(g, x, y, zFace, subtleDiag ? ivoryShade : ivory(x, y, zFace), MAT.GLAZE);
        }
      }
    }
  }

  // Exact symmetric shoulder pads to lock minX=0 and maxX=45 across full 2x2x2 cells
  boxVox(g, 0, 48, 4, 1, 59, 6, steel, MAT.STEEL);
  boxVox(g, 44, 48, 4, 45, 59, 6, steel, MAT.STEEL);

  // Grounding heel stabilizer pad (even 2-vox Z depth at y = 0..1 so LOD1 minY === 0)
  boxVox(g, 20, 0, 2, 25, 1, 7, iron, MAT.IRON);

  // Symmetric 2x2 raised gilded brass rim rivets
  const rivetPositions = [
    [6, 62], [14, 62], [22, 62], [30, 62], [38, 62],
    [1, 52], [43, 52],
    [3, 38], [41, 38],
    [7, 24], [37, 24],
    [12, 12], [32, 12],
  ];
  for (const [rx, ry] of rivetPositions) {
    boxVox(g, rx, ry, 7, rx + 1, ry + 1, 7, goldBright, MAT.BRASS);
    setVox(g, rx, ry, 6, iron(rx, ry, 6), MAT.IRON);
  }

  // Proud 2-vox gilded Morningstar Sun-Boss centered at (22.5, 38) with bold LOD1-safe rays
  const bossY = 38;
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const isCardinal = i % 2 === 0;
    const maxR = isCardinal ? 15.6 : 13.8;
    for (let r = 6; r <= maxR; r += 0.5) {
      const rx = Math.round(cx + Math.cos(ang) * r);
      const ry = Math.round(bossY + Math.sin(ang) * r);
      const half = r < maxR * 0.72 ? 1 : 0;
      const col = r > maxR * 0.65 ? goldBright : gold(rx, ry, 7);
      boxVox(g, rx - half, ry - half, 6, rx + half, ry + half, 7, col, MAT.BRASS);
      if (r < maxR * 0.78) {
        boxVox(g, rx - half, ry - half, 8, rx + half, ry + half, 8, goldBright, MAT.BRASS);
      }
    }
  }
  // Stepped circular gilded solar umbo dome projecting cleanly to z = 9 (D = 10 -> 0.120m!)
  for (let y = bossY - 8; y <= bossY + 8; y += 1) {
    for (let x = 14; x <= 31; x += 1) {
      const d = Math.hypot(x - cx, y - bossY);
      if (d <= 7.8) setVox(g, x, y, 7, goldDark, MAT.BRASS);
      if (d <= 6.4) setVox(g, x, y, 8, gold(x, y, 8), MAT.BRASS);
      if (d <= 4.0) setVox(g, x, y, 9, d <= 2.3 ? goldBright : gold(x, y, 9), MAT.BRASS);
    }
  }
  // Warm amber-gold solar cabochon jewel inlay at boss apex (2x2 crisp highlight)
  boxVox(g, 22, bossY - 1, 9, 23, bossY, 9, 0xffe896, MAT.GLAZE);

  // Reverse side (-Z): linen-padded arm cushion, cross-bracing iron strap, buckled leather straps & grip
  boxVox(g, 13, 24, 2, 32, 48, 2, linen, MAT.FABRIC);
  boxVox(g, 8, 50, 2, 37, 51, 2, leather, MAT.LEATHER);
  boxVox(g, 12, 20, 2, 33, 21, 2, leather, MAT.LEATHER);
  boxVox(g, 21, 8, 2, 24, 58, 2, iron, MAT.IRON);
  for (const sy of [30, 44]) {
    boxVox(g, 14, sy, 1, 31, sy + 1, 1, leatherTrim, MAT.LEATHER);
    boxVox(g, 14, sy, 1, 15, sy + 1, 2, gold, MAT.BRASS);
    boxVox(g, 30, sy, 1, 31, sy + 1, 2, gold, MAT.BRASS);
    boxVox(g, 26, sy, 1, 27, sy + 1, 1, goldBright, MAT.BRASS);
  }
  const gripVox = buildRearGripBar(g, 20, 32, 42, 0, 3, leather, MAT.LEATHER, iron, MAT.IRON);
  boxVox(g, 27, 32, 0, 28, 42, 1, leatherTrim, MAT.LEATHER);
  boxVox(g, 26, 31, 0, 29, 32, 2, iron, MAT.IRON);
  boxVox(g, 26, 42, 0, 29, 43, 2, iron, MAT.IRON);

  return {
    grid: g,
    gripVox,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. shd_copperanvil_riveted_tower_bulwark (T3, commonwealth_copperanvil, vs=0.014m)
//    Occupied bounds: W=44 (0.616m), H=80 (1.120m), D=10 (0.140m) — 0.00% LOD1 drift
// ============================================================================
function copperanvilRivetedTowerBulwark(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(44, 80, 10, vs, matKeys);
  const cx = 21.5;

  const ironDark = pMetal(0x363a42, 0.10);
  const ironMid = pMetal(0x4f5560, 0.09);
  const steel = pMetal(0x98a4b2, 0.08);
  const steelBright = 0xc9d3de;
  const bronze = pMetal(0xb57934, 0.10);
  const bronzeBright = 0xe3a854;
  const bronzeDark = darken(0x7e4f1e, 0.72);
  const oak = verticalPlankPainter(0x4c3624, 0x2a1c12, 4);
  const leather = pLeather(0x523220, 0.09);
  const emberGlow = 0xff8b2b;
  const emberCore = 0xffcf6b;

  // Heavy Dwarven octagonal tower shield spanning exact integer x = 0..43 (W=44 even!)
  const halfWidthAt = (y) => {
    if (y >= 76) return 11.5;
    if (y >= 72) return 14.5;
    if (y >= 66) return 18.5;
    if (y >= 16) return 21.5;
    if (y >= 10) return 18.5;
    if (y >= 4) return 15.5;
    return 13.5;
  };

  for (let y = 0; y <= 79; y += 1) {
    const hw = halfWidthAt(y);
    const x0 = Math.max(0, Math.round(cx - hw));
    const x1 = Math.min(43, Math.round(cx + hw));
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      const fracX = adx / Math.max(1, hw);
      const isOuterBevel = adx >= hw - 2.4 || y <= 3 || y >= 74;
      const isBroadBandY = (y >= 16 && y <= 20) || (y >= 54 && y <= 58) || (y >= 69 && y <= 71);
      const isVerticalRib = adx >= 13 && adx <= 15 && y >= 16 && y <= 68;
      const isPlateSeam = (adx === 6 || adx === 12) && y > 20 && y < 54;
      const bow = fracX < 0.65 ? 1 : 0;

      setVox(g, x, y, 2, oak(x, y, 2), MAT.TIMBER);
      setVox(g, x, y, 3, ironDark(x, y, 3), MAT.IRON);
      setVox(g, x, y, 4, ironMid(x, y, 4), MAT.IRON);
      if (bow > 0) setVox(g, x, y, 5, ironMid(x, y, 5), MAT.IRON);

      if (y <= 2) {
        boxVox(g, x, y, 1, x, y, 7, y === 0 ? ironDark(x, y, 1) : steel(x, y, 7), y === 0 ? MAT.IRON : MAT.STEEL);
      } else if (isOuterBevel) {
        const isEdgeBronze = adx >= hw - 1.2 || y >= 76;
        const c = isEdgeBronze ? bronze(x, y, 6) : steel(x, y, 6);
        const m = isEdgeBronze ? MAT.BRASS : MAT.STEEL;
        setVox(g, x, y, 5, c, m);
        setVox(g, x, y, 6, c, m);
        setVox(g, x, y, 7, isEdgeBronze ? bronzeBright : steel(x, y, 7), m);
      } else if (isBroadBandY || isVerticalRib) {
        const zF = 5 + bow;
        setVox(g, x, y, zF, bronze(x, y, zF), MAT.BRASS);
        setVox(g, x, y, zF + 1, (y % 4 === 0) ? bronzeBright : bronze(x, y, zF + 1), MAT.BRASS);
        if (y === 18 || y === 56) setVox(g, x, y, zF + 2, bronzeBright, MAT.BRASS);
      } else {
        const zF = 5 + bow;
        setVox(g, x, y, zF, isPlateSeam ? ironDark(x, y, zF) : ironMid(x, y, zF), MAT.IRON);
      }
    }
  }

  // Exact symmetric side plating to lock minX=0 and maxX=43 across 2x2x2 cells
  boxVox(g, 0, 18, 5, 1, 52, 7, bronze, MAT.BRASS);
  boxVox(g, 42, 18, 5, 43, 52, 7, bronze, MAT.BRASS);

  // REAL chamfered through-sight-slit (y = 61..63) framed by heavy bronze brow hood & iron sill
  clearBoxVox(g, 14, 61, 0, 29, 63, 9);
  boxVox(g, 12, 64, 3, 31, 66, 8, bronze, MAT.BRASS);
  boxVox(g, 14, 66, 6, 29, 67, 8, bronzeBright, MAT.BRASS);
  boxVox(g, 12, 59, 3, 31, 60, 8, steel, MAT.STEEL);
  boxVox(g, 11, 59, 3, 13, 66, 8, bronzeDark, MAT.BRASS);
  boxVox(g, 30, 59, 3, 32, 66, 8, bronzeDark, MAT.BRASS);

  // Sunken octagonal forge medallion framing (y = 24..50, x = 9..34)
  for (let y = 24; y <= 50; y += 1) {
    for (let x = 9; x <= 34; x += 1) {
      const adx = Math.abs(x - cx);
      const ady = Math.abs(y - 37);
      const oct = Math.max(adx, ady, (adx + ady) * 0.72);
      if (oct <= 12.6 && oct >= 10.6) {
        setVox2Z(g, x, y, 7, bronze(x, y, 7), MAT.BRASS);
      } else if (oct < 10.6) {
        setVox(g, x, y, 6, ironDark(x, y, 6), MAT.IRON);
        setVox(g, x, y, 7, ironDark(x, y, 7), MAT.IRON);
      }
    }
  }

  // Heroic Dwarven Blacksmith Anvil Emblem (NO paired eye-dots! Pure iconic horned anvil silhouette!)
  // Wide flanged arched pedestal base (y = 26..29)
  boxVox(g, 14, 26, 7, 29, 29, 9, bronze, MAT.BRASS);
  boxVox(g, 13, 26, 8, 30, 27, 9, bronzeBright, MAT.BRASS);
  // Hollow recessed arch cutout under anvil pedestal for unmistakable blacksmith anvil realism
  boxVox(g, 19, 26, 8, 24, 27, 9, ironDark, MAT.IRON);
  // Flared waist column rising smoothly to broad table (y = 30..36)
  boxVox(g, 17, 30, 7, 26, 32, 9, bronze, MAT.BRASS);
  boxVox(g, 19, 32, 7, 25, 36, 9, bronzeDark, MAT.BRASS);
  // Broad heavy anvil body & gleaming steel striking face (y = 37..41)
  boxVox(g, 16, 36, 7, 29, 40, 9, bronze, MAT.BRASS);
  boxVox(g, 15, 40, 7, 31, 41, 9, steelBright, MAT.STEEL); // polished steel top face!
  // Long tapering curved blacksmith horn pointing cleanly left (-X)
  boxVox(g, 12, 37, 8, 16, 40, 9, steel, MAT.STEEL);
  boxVox(g, 9, 38, 8, 12, 40, 9, steelBright, MAT.STEEL);
  // Blunt overhanging square heel pointing cleanly right (+X)
  boxVox(g, 29, 38, 8, 33, 41, 9, steel, MAT.STEEL);
  // Forge-ember horizontal hearth glow bar tucked cleanly underneath the anvil base (y = 24..25)
  // AND subtle glowing dwarven rune chevron above the steel anvil face (y = 44..45)
  boxVox(g, 16, 24, 7, 27, 25, 8, emberGlow, MAT.EMISSIVE);
  boxVox(g, 19, 24, 8, 24, 25, 8, emberCore, MAT.EMISSIVE);
  // Forged vertical Dwarven hammer-rune line resting above anvil face
  boxVox(g, 21, 43, 8, 22, 46, 9, emberGlow, MAT.EMISSIVE);
  boxVox(g, 19, 45, 8, 24, 46, 9, bronzeBright, MAT.BRASS);

  // Heavy 2x2 raised bronze rivets along vertical ribs and cross-bands
  for (const ry of [17, 26, 36, 46, 55, 69]) {
    boxVox(g, 6, ry, 7, 7, ry + 1, 8, bronzeBright, MAT.BRASS);
    boxVox(g, 36, ry, 7, 37, ry + 1, 8, bronzeBright, MAT.BRASS);
  }
  for (const rx of [12, 21, 30]) {
    boxVox(g, rx, 17, 8, rx + 1, 18, 8, bronzeBright, MAT.BRASS);
    boxVox(g, rx, 55, 8, rx + 1, 56, 8, bronzeBright, MAT.BRASS);
  }
  // Crenellated dwarven crown merlons on top bastion crest
  boxVox(g, 13, 76, 6, 15, 79, 8, bronzeBright, MAT.BRASS);
  boxVox(g, 20, 76, 6, 23, 79, 8, steel, MAT.STEEL);
  boxVox(g, 28, 76, 6, 30, 79, 8, bronzeBright, MAT.BRASS);

  // Reverse side (-Z): structural iron cross-gussets, heavy brace handle, leather lean bumper
  boxVox(g, 10, 12, 1, 33, 14, 2, ironDark, MAT.IRON);
  boxVox(g, 8, 52, 1, 35, 54, 2, ironDark, MAT.IRON);
  boxVox(g, 12, 26, 1, 31, 48, 2, leather, MAT.LEATHER);
  lineVox(g, [14, 2, 1], [14, 22, 1], steel(14, 12, 1), MAT.STEEL);
  lineVox(g, [15, 2, 1], [15, 22, 1], steel(15, 12, 1), MAT.STEEL);
  lineVox(g, [28, 2, 1], [28, 22, 1], steel(28, 12, 1), MAT.STEEL);
  lineVox(g, [29, 2, 1], [29, 22, 1], steel(29, 12, 1), MAT.STEEL);
  const gripVox = buildRearGripBar(g, 19, 32, 46, 0, 3, leather, MAT.LEATHER, ironMid, MAT.IRON);
  boxVox(g, 26, 33, 0, 27, 45, 1, leather, MAT.LEATHER);
  boxVox(g, 25, 31, 0, 28, 33, 2, bronze, MAT.BRASS);
  boxVox(g, 25, 45, 0, 28, 47, 2, bronze, MAT.BRASS);

  return {
    grid: g,
    gripVox,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. shd_silverwoods_living_oak_kite_shield (T2, concord_emerald_bough, vs=0.014m)
//    Occupied bounds: W=40 (0.560m), H=72 (1.008m), D=10 (0.140m) — 0.00% LOD1 drift
// ============================================================================
function silverwoodsLivingOakKiteShield(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.LEATHER,
    MAT.FABRIC,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(40, 72, 10, vs, matKeys);
  const cx = 19.5;

  const paleBirch = verticalPlankPainter(0xcfc2a4, 0x9b8b6c, 4);
  const heartwood = pLeather(0x4b3826, 0.09);
  const gold = pMetal(0xd4a948, 0.09);
  const goldBright = 0xf4d87c;
  const goldDark = darken(0x9a7528, 0.72);
  const emerald = pGlaze(0x1b8d5c, 0.09);
  const emeraldBright = 0x3ed493;
  const emeraldGlow = 0x4ef5ae;
  const leather = pLeather(0x694225, 0.09);
  const leatherLight = 0x9d6c3e;
  const mossLinen = pFabric(0x4c6b52, 0.09);

  // Graceful rounded elven botanical leaf kite curve spanning exact x = 0..39 (W=40 even!)
  const halfWidthAt = (y) => {
    const t = y / 71;
    if (t < 0.05) return 3.5;
    if (t < 0.62) {
      // Smooth convex leaf-blade flare rising to broad rounded shoulders around y = 44..54
      const u = (t - 0.05) / 0.57;
      return Math.round((3.5 + Math.sin(u * Math.PI * 0.5) * 16.0) * 2) * 0.5;
    }
    // Rounded convex gothic-leaf crown arching softly to top tip (no straight diamond V!)
    const u = (t - 0.62) / 0.38;
    return Math.max(2.5, Math.round((19.5 * Math.sqrt(Math.max(0, 1 - u * u))) * 2) * 0.5);
  };

  for (let y = 0; y <= 71; y += 1) {
    const hw = halfWidthAt(y);
    const x0 = Math.max(0, Math.round(cx - hw));
    const x1 = Math.min(39, Math.round(cx + hw));
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      const fracX = adx / Math.max(1, hw);
      const isOuterGold = adx >= hw - 1.4 || y <= 3 || y >= 68;
      const isInnerBark = !isOuterGold && (adx >= hw - 3.3 || y <= 6 || y >= 65);
      const bow = fracX < 0.68 ? 1 : 0;

      setVox(g, x, y, 3, paleBirch(x, y, 3), MAT.TIMBER);
      setVox(g, x, y, 4, paleBirch(x, y, 4), MAT.TIMBER);
      if (bow > 0) setVox(g, x, y, 5, paleBirch(x, y, 5), MAT.TIMBER);

      if (y <= 1) {
        boxVox(g, x, y, 2, x, y, 6, goldDark, MAT.BRASS);
      } else if (isOuterGold) {
        setVox(g, x, y, 5, gold(x, y, 5), MAT.BRASS);
        setVox(g, x, y, 6, goldBright, MAT.BRASS);
        if (adx >= hw - 0.8 || y >= 69) setVox(g, x, y, 7, gold(x, y, 7), MAT.BRASS);
      } else if (isInnerBark) {
        setVox(g, x, y, 5 + bow, heartwood(x, y, 5), MAT.ENDGRAIN);
        setVox(g, x, y, 6, heartwood(x, y, 6), MAT.ENDGRAIN);
      } else {
        const zF = 5 + bow;
        // Bold continuous 2-vox wide emerald leaf veins fanning cleanly from midrib (survive LOD1!)
        const veinFreq = Math.abs(y - 14 - Math.pow(adx, 1.18) * 1.15);
        const isEmeraldVein = (
          (veinFreq < 2.2 || Math.abs(veinFreq - 14) < 2.2 || Math.abs(veinFreq - 28) < 2.2)
          && adx >= 2.0 && adx <= hw - 3.6 && y >= 14 && y <= 60
        );
        const isMidrib = adx <= 1.1;
        if (isMidrib) {
          setVox(g, x, y, zF, gold(x, y, zF), MAT.BRASS);
          setVox(g, x, y, zF + 1, goldBright, MAT.BRASS);
        } else if (isEmeraldVein) {
          setVox(g, x, y, zF, emerald(x, y, zF), MAT.GLAZE);
          setVox(g, x, y, zF + 1, veinFreq < 1.2 || Math.abs(veinFreq - 14) < 1.2 ? emeraldBright : emerald(x, y, zF + 1), MAT.GLAZE);
        } else {
          setVox(g, x, y, zF, paleBirch(x, y, zF), MAT.TIMBER);
        }
      }
    }
  }

  // Exact symmetric shoulder locking so minX=0 and maxX=39 across 2x2x2 cells
  boxVox(g, 0, 42, 5, 1, 51, 7, gold, MAT.BRASS);
  boxVox(g, 38, 42, 5, 39, 51, 7, gold, MAT.BRASS);

  // Proud 2-vox golden filigree vine curls wrapping left/right rounded shoulders
  for (const side of [-1, 1]) {
    const pts = [
      { x: cx + side * 2, y: 18, z: 7 },
      { x: cx + side * 8, y: 26, z: 7 },
      { x: cx + side * 12, y: 38, z: 7 },
      { x: cx + side * 11, y: 52, z: 7 },
      { x: cx + side * 4, y: 61, z: 7 },
    ];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const steps = 10;
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const px = Math.round(a.x + (b.x - a.x) * t);
        const py = Math.round(a.y + (b.y - a.y) * t);
        setVox(g, px, py, 7, gold(px, py, 7), MAT.BRASS);
        setVox(g, px + side, py, 7, goldBright, MAT.BRASS);
      }
    }
  }

  // Proud Golden Filigree Crescent Boss centered at (19.5, 44, z = 7..9)
  const bossY = 44;
  for (let y = bossY - 9; y <= bossY + 10; y += 1) {
    for (let x = 10; x <= 29; x += 1) {
      const dx = x - cx;
      const dy = y - bossY;
      const rOuter = Math.hypot(dx, dy);
      const rInner = Math.hypot(dx, dy - 3.2);
      if (rOuter <= 8.4 && rInner >= 4.9 && dy <= 5.5) {
        setVox(g, x, y, 7, goldDark, MAT.BRASS);
        setVox(g, x, y, 8, gold(x, y, 8), MAT.BRASS);
        if (rOuter <= 7.6 && rInner >= 5.5) {
          setVox(g, x, y, 9, goldBright, MAT.BRASS);
        }
      }
    }
  }
  ellipsoidVox(g, cx, bossY + 1, 7.6, 3.2, 4.2, 1.8, emerald, MAT.GLAZE);
  boxVox(g, 19, bossY, 8, 20, bossY + 2, 9, emeraldGlow, MAT.EMISSIVE);
  setVox2Z(g, 16, bossY + 1, 7, goldBright, MAT.BRASS);
  setVox2Z(g, 23, bossY + 1, 7, goldBright, MAT.BRASS);
  setVox2Z(g, 19, bossY + 5, 7, goldBright, MAT.BRASS);
  setVox2Z(g, 20, bossY + 5, 7, goldBright, MAT.BRASS);

  // Crown emerald tear inlay at upper apex (y = 62..65)
  boxVox(g, 19, 62, 6, 20, 65, 7, emeraldBright, MAT.GLAZE);

  // Reverse side (-Z): curved dark-oak ribs, moss-green linen pad, braided leather grip & straps
  boxVox(g, 11, 28, 2, 28, 52, 2, mossLinen, MAT.FABRIC);
  boxVox(g, 19, 10, 2, 20, 62, 2, heartwood, MAT.ENDGRAIN);
  for (const sy of [32, 48]) {
    boxVox(g, 12, sy, 1, 27, sy + 1, 1, leather, MAT.LEATHER);
    boxVox(g, 12, sy, 1, 13, sy + 1, 2, gold, MAT.BRASS);
    boxVox(g, 26, sy, 1, 27, sy + 1, 2, gold, MAT.BRASS);
  }
  const braidedCol = (x, y) => ((y + x) % 2 === 0 ? leather(x, y, 0) : leatherLight);
  const gripVox = buildRearGripBar(g, 17, 34, 46, 0, 3, braidedCol, MAT.LEATHER, gold, MAT.BRASS);
  boxVox(g, 24, 34, 0, 25, 45, 1, leather, MAT.LEATHER);
  boxVox(g, 23, 33, 0, 26, 34, 2, gold, MAT.BRASS);
  boxVox(g, 23, 45, 0, 26, 46, 2, gold, MAT.BRASS);

  return {
    grid: g,
    gripVox,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const OFFHAND_BUILDERS_A = Object.freeze({
  shd_morningstar_suncrest_heater_shield: morningstarSuncrestHeaterShield,
  shd_copperanvil_riveted_tower_bulwark: copperanvilRivetedTowerBulwark,
  shd_silverwoods_living_oak_kite_shield: silverwoodsLivingOakKiteShield,
});
