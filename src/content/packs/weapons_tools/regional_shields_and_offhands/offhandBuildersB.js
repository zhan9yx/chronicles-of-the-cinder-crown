/**
 * @file src/content/packs/weapons_tools/regional_shields_and_offhands/offhandBuildersB.js
 * Museum-grade procedural micro-voxel builders for Off-Hands 4 to 6 (Deep-Polished Gold Pass):
 *   4. shd_blacksail_studded_buckler_and_hook (Pirate shipwreck-oak round buckler & barbed hook)
 *   5. shd_drow_chitin_crescent_targe         (Underdark indigo chitin & silverweb crescent targe)
 *   6. shd_scholar_chained_astral_grimoire    (Armored open-spread arcane spell grimoire)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Grounded minY === 0 with 2-vox thick base contact and even-aligned extents (0.00% LOD1 drift)
 * - Proud 2-vox-thick heraldic/rune relief & rear grips so LOD1 preserves detail with 0 dropped voxels
 * - Zero Three.js imports, zero matte_voxel fallbacks, zero static fluids
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  darken,
  ellipsoidVox,
  lineVox,
  mixShade,
  pFabric,
  pLeather,
  pMetal,
  pScale,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

function horizontalPlankPainter(baseHex, seamHex, plankH = 5) {
  const f = pLeather(baseHex, 0.09);
  return (x, y, z) => {
    const py = Math.floor(y / plankH);
    const edge = ((y % plankH) + plankH) % plankH === 0;
    if (edge) return seamHex;
    const grain = Math.sin(x * 0.25 + py * 2.7) * 0.5 + 0.5;
    const shift = ((py * 29) % 5 - 2) * 0.045;
    const c = f(x, y, z);
    return mixShade(c, shift >= 0 ? 0x9b8974 : seamHex, Math.abs(shift) + grain * 0.09);
  };
}

function buildRearGripBar(g, cx, y0, y1, zGrip, zBackWall, barCol, barMat, bracketCol, bracketMat) {
  boxVox(g, cx - 1, y0, zGrip, cx, y1, zGrip + 1, barCol, barMat);
  boxVox(g, cx - 2, y0 - 1, zGrip, cx + 1, y0 + 1, zBackWall, bracketCol, bracketMat);
  boxVox(g, cx - 2, y1 - 1, zGrip, cx + 1, y1 + 1, zBackWall, bracketCol, bracketMat);
  return [cx - 1, Math.round((y0 + y1) * 0.5), zGrip];
}

// ============================================================================
// 4. shd_blacksail_studded_buckler_and_hook (T2, black_sail_brotherhood, vs=0.012m)
//    Occupied bounds: W=46 (0.552m), H=52 (0.624m), D=10 (0.120m) — 0.00% LOD1 drift
// ============================================================================
function blacksailStuddedBucklerAndHook(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.FABRIC,
  ];
  const g = createScopedGrid(46, 52, 10, vs, matKeys);
  const cx = 20.5;
  const cy = 23.5;

  const driftwood = horizontalPlankPainter(0x5c4636, 0x261d17, 5);
  const plankEdge = pLeather(0x3a2a1e, 0.10);
  const iron = pMetal(0x3a3f47, 0.11);
  const steel = pMetal(0x8c98a8, 0.08);
  const steelBright = 0xc6d0dc;
  const brass = pMetal(0xc89535, 0.10);
  const brassBright = 0xefd06c;
  const brassDark = darken(0x88611e, 0.70);
  const tarCanvas = pFabric(0x312c27, 0.09);
  const leather = pLeather(0x4d311f, 0.10);

  const outerR = 19.6;
  const rimInR = 16.0;

  // Convex round shipwreck-oak hull plank buckler disc
  for (let y = 3; y <= 44; y += 1) {
    for (let x = 1; x <= 40; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > outerR) continue;
      const dome = r < 12.5 ? 1 : 0;

      setVox(g, x, y, 3, driftwood(x, y, 3), MAT.TIMBER);
      setVox(g, x, y, 4, driftwood(x, y, 4), MAT.TIMBER);
      if (dome > 0) setVox(g, x, y, 5, driftwood(x, y, 5), MAT.TIMBER);

      if (r >= rimInR) {
        const isBevel = r >= outerR - 1.3;
        setVox(g, x, y, 5, iron(x, y, 5), MAT.IRON);
        setVox(g, x, y, 6, isBevel ? steel(x, y, 6) : iron(x, y, 6), isBevel ? MAT.STEEL : MAT.IRON);
        setVox(g, x, y, 7, isBevel ? iron(x, y, 7) : steel(x, y, 7), MAT.IRON);
        if (r >= outerR - 2.0) setVox(g, x, y, 2, iron(x, y, 2), MAT.IRON);
      } else {
        const zF = 5 + dome;
        const isSaltWash = (Math.sin(x * 0.19 + y * 0.14) > 0.72) && r > 10;
        setVox(g, x, y, zF, isSaltWash ? 0x6f675b : driftwood(x, y, zF), MAT.TIMBER);
        if (r >= 13.8 && r < 15.0) {
          setVox(g, x, y, zF, plankEdge(x, y, zF), MAT.ENDGRAIN);
        }
      }
    }
  }

  // Grounding bottom keel spike / chape locking rim solidly to y = 0..1
  boxVox(g, 17, 2, 2, 24, 5, 7, iron, MAT.IRON);
  boxVox(g, 18, 0, 2, 23, 2, 7, steel, MAT.STEEL);

  // Sleek curved Corsair Barbed Boarding Gaff Hook arcing cleanly off upper-right rim (+X, +Y)
  boxVox(g, 31, 36, 2, 36, 41, 7, brass, MAT.BRASS);
  boxVox(g, 32, 37, 7, 35, 40, 8, brassBright, MAT.BRASS);
  const hookPts = [
    [33, 40], [35, 43], [38, 46], [41, 49], [43, 50],
    [44, 48], [44, 45], [42, 42],
  ];
  for (let i = 0; i < hookPts.length - 1; i += 1) {
    const [ax, ay] = hookPts[i];
    const [bx, by] = hookPts[i + 1];
    const steps = 6;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const hx = Math.round(ax + (bx - ax) * t);
      const hy = Math.round(ay + (by - ay) * t);
      const isBladeTip = i >= 4;
      const col = isBladeTip ? steelBright : steel(hx, hy, 5);
      boxVox(g, Math.min(44, hx), Math.min(50, hy), 4, Math.min(45, hx + 1), Math.min(51, hy + 1), 6, col, isBladeTip ? MAT.STEEL : MAT.IRON);
    }
  }
  // Curved forged iron supporting gusset joining outer rim to boarding shank
  lineVox(g, [38, 33, 5], [40, 44, 5], iron(39, 38, 5), MAT.IRON);
  lineVox(g, [39, 33, 5], [41, 44, 5], steel(40, 38, 5), MAT.STEEL);
  // Crisp tapered downward-pointing barb tooth at hook end
  boxVox(g, 41, 41, 4, 42, 43, 6, steelBright, MAT.STEEL);
  // Sleek tapered iron parry-catcher spur on lower-left rim (-X), locked cleanly to rim contour
  boxVox(g, 0, 17, 4, 3, 21, 6, steel, MAT.STEEL);
  boxVox(g, 0, 14, 4, 2, 17, 6, steelBright, MAT.STEEL);
  boxVox(g, 2, 17, 3, 4, 21, 7, brassDark, MAT.BRASS);

  // 12 proud 2x2 brass dome rim studs seated flush on forged iron rim (z = 7..8)
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2;
    const sx = Math.round(cx + Math.cos(ang) * 17.6);
    const sy = Math.round(cy + Math.sin(ang) * 17.6);
    boxVox(g, sx, sy, 7, sx + 1, sy + 1, 8, brassBright, MAT.BRASS);
  }

  // Proud 2-vox Brass Kraken-Star Boss (8 sinuous twisting tentacles + sculpted faceted bronze umbo — NO eye-dots!)
  for (let i = 0; i < 8; i += 1) {
    const baseAng = (i / 8) * Math.PI * 2;
    const maxR = i % 2 === 0 ? 14.2 : 11.8;
    for (let r = 5; r <= maxR; r += 0.5) {
      const twist = Math.sin((r - 5) * 0.45) * 0.22 * (i % 2 === 0 ? 1 : -1);
      const ax = Math.round(cx + Math.cos(baseAng + twist) * r);
      const ay = Math.round(cy + Math.sin(baseAng + twist) * r);
      const half = r < maxR * 0.65 ? 1 : 0;
      const isHighlight = r > maxR * 0.72 || Math.sin(r * 1.4) > 0.42;
      const col = isHighlight ? brassBright : brass(ax, ay, 7);
      boxVox(g, ax - half, ay - half, 6, ax + half, ay + half, 7, col, MAT.BRASS);
      if (r < 9.5) {
        boxVox(g, ax - half, ay - half, 8, ax + half, ay + half, 8, r < 6.8 ? brass(ax, ay, 8) : brassBright, MAT.BRASS);
      }
    }
  }
  // Faceted octagonal kraken mantle dome rising cleanly to z = 9 (no smiling dot eyes!)
  for (let y = 16; y <= 31; y += 1) {
    for (let x = 13; x <= 28; x += 1) {
      const adx = Math.abs(x - cx);
      const ady = Math.abs(y - cy);
      const d = Math.hypot(adx, ady);
      const starFacet = Math.max(adx, ady, (adx + ady) * 0.707);
      if (d <= 7.2) setVox(g, x, y, 7, brassDark, MAT.BRASS);
      if (starFacet <= 5.2) setVox(g, x, y, 8, brass(x, y, 8), MAT.BRASS);
      if (starFacet <= 3.0) {
        // Raised forged-iron center compass rivet cap for fierce nautical contrast
        const isRidge = adx <= 0.8 || ady <= 0.8;
        setVox(g, x, y, 9, isRidge ? brassBright : brass(x, y, 9), MAT.BRASS);
      }
    }
  }
  // Proud central iron spike cap at center of kraken star
  boxVox(g, 20, 23, 9, 21, 24, 9, steelBright, MAT.STEEL);

  // Reverse side (-Z): tarred canvas backing, diagonal oak battens, leather knuckle pad & iron bar grip
  for (let y = 13; y <= 34; y += 1) {
    for (let x = 10; x <= 31; x += 1) {
      if (Math.hypot(x - cx, y - cy) <= 11.2) {
        setVox(g, x, y, 2, tarCanvas(x, y, 2), MAT.FABRIC);
      }
    }
  }
  lineVox(g, [9, 15, 2], [32, 32, 2], plankEdge(20, 23, 2), MAT.ENDGRAIN);
  lineVox(g, [9, 16, 2], [32, 33, 2], plankEdge(20, 23, 2), MAT.ENDGRAIN);
  lineVox(g, [9, 32, 2], [32, 15, 2], plankEdge(20, 23, 2), MAT.ENDGRAIN);
  lineVox(g, [9, 33, 2], [32, 16, 2], plankEdge(20, 23, 2), MAT.ENDGRAIN);
  boxVox(g, 16, 17, 2, 25, 30, 2, leather, MAT.LEATHER);
  const gripVox = buildRearGripBar(g, 21, 18, 29, 0, 3, iron, MAT.IRON, brass, MAT.BRASS);

  return {
    grid: g,
    gripVox,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. shd_drow_chitin_crescent_targe (T3, underdark_drow_enclave, vs=0.012m)
//    Occupied bounds: even-aligned W=40 (0.480m), H=56 (0.672m), D=10 (0.120m) — 0.00% LOD1 drift
// ============================================================================
function drowChitinCrescentTarge(vs) {
  const matKeys = [
    MAT.CHITIN,
    MAT.STEEL,
    MAT.METAL,
    MAT.LEATHER,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(46, 56, 10, vs, matKeys);

  const chitinDeep = pScale(0x1f193c, 0.12);
  const chitinMid = pScale(0x362a61, 0.14);
  const chitinPlum = pScale(0x4b3478, 0.12);
  const chitinHi = 0x625096;
  const silver = pMetal(0xc4cde0, 0.08);
  const silverBright = 0xe8eeff;
  const silverDark = pMetal(0x6e7891, 0.10);
  const leather = pLeather(0x2d2438, 0.10);
  const spidersilk = pFabric(0x47386e, 0.10);
  const violetGlow = 0x9c48ff;
  const violetCore = 0xebccff;

  // Sleek true crescent-moon targe silhouette:
  // Outer right convex spine sweeps continuously from grounded lower talon (y=0) to high horn (y=55).
  // Inner left edge sweeps smoothly inward like a razor scythe-crescent (NO flat horizontal finger!).
  const isInsideTarge = (x, y) => {
    // Union of large outer ellipse on +X shifted slightly left, minus sleek eccentric inner moon ellipse on -X
    const outerD = Math.hypot((x - 19.0) / 22.8, (y - 27.5) / 27.8);
    if (outerD > 1.0) return false;
    // Sleek sweeping inner concave crescent cutout shifted cleanly up-left
    const innerD = Math.hypot((x - 3.5) / 14.5, (y - 31.5) / 23.0);
    if (innerD < 1.0) return false;
    // Clip outer top/bottom very gently to create sharp crescent horns instead of blunt oval poles
    if (y > 49 && x < 17) return false;
    return true;
  };

  const heartX = 26;
  const heartY = 27;

  for (let y = 0; y <= 55; y += 1) {
    for (let x = 0; x <= 45; x += 1) {
      if (!isInsideTarge(x, y)) continue;
      const isEdge1 = !isInsideTarge(x - 1, y) || !isInsideTarge(x + 1, y)
        || !isInsideTarge(x, y - 1) || !isInsideTarge(x, y + 1);
      const isEdge2 = !isEdge1 && (!isInsideTarge(x - 2, y) || !isInsideTarge(x + 2, y)
        || !isInsideTarge(x, y - 2) || !isInsideTarge(x, y + 2));

      const dCenter = Math.hypot(x - heartX, y - heartY);
      const bow = dCenter < 13.5 ? 1 : 0;

      // Rich layered iridescent indigo-plum carapace backing (visible from back 3/4!)
      const backScallop = Math.sin(dCenter * 0.72 + Math.atan2(y - heartY, x - heartX) * 2.0);
      const backCol = backScallop > 0.55 ? chitinPlum(x, y, 3) : backScallop < -0.5 ? chitinDeep(x, y, 3) : chitinMid(x, y, 3);
      setVox(g, x, y, 3, backCol, MAT.CHITIN);
      setVox(g, x, y, 4, chitinMid(x, y, 4), MAT.CHITIN);
      if (bow > 0) setVox(g, x, y, 5, chitinMid(x, y, 5), MAT.CHITIN);

      if (isEdge1 || isEdge2) {
        const isInnerCrescent = x < 21;
        setVox(g, x, y, 5, silverDark(x, y, 5), MAT.METAL);
        setVox(g, x, y, 6, isEdge1 ? silverBright : silver(x, y, 6), isEdge1 ? MAT.STEEL : MAT.METAL);
        if (isInnerCrescent || isEdge1) {
          setVox(g, x, y, 7, isInnerCrescent ? silverBright : silver(x, y, 7), MAT.STEEL);
        }
      } else {
        const zF = 5 + bow;
        const scallop = Math.sin(dCenter * 0.8 + Math.atan2(y - heartY, x - heartX) * 1.5);
        const col = scallop > 0.65
          ? chitinHi
          : scallop > 0.1
            ? chitinPlum(x, y, zF)
            : scallop < -0.55
              ? chitinDeep(x, y, zF)
              : chitinMid(x, y, zF);
        setVox(g, x, y, zF, col, MAT.CHITIN);
      }
    }
  }

  // Sturdy grounded lower crescent claw shoe (y = 0..2, 2+ vox thick for LOD1!)
  boxVox(g, 14, 0, 2, 23, 2, 7, silverDark, MAT.METAL);
  boxVox(g, 15, 0, 4, 22, 3, 7, silver, MAT.STEEL);
  // Crisp sweeping upper crescent horn tip locked solidly (y = 51..55)
  boxVox(g, 18, 51, 4, 25, 55, 7, silver, MAT.STEEL);
  boxVox(g, 19, 53, 5, 24, 55, 7, silverBright, MAT.STEEL);

  // Asymmetric silverweb radial filigree ribs arching cleanly across crescent plates
  const webAngles = [-1.85, -1.05, -0.35, 0.35, 1.05, 1.75];
  for (const ang of webAngles) {
    for (let r = 6; r <= 24; r += 0.6) {
      const curve = Math.sin(r * 0.14) * 0.1;
      const wx = Math.round(heartX + Math.cos(ang + curve) * r);
      const wy = Math.round(heartY + Math.sin(ang + curve) * r);
      if (!isInsideTarge(wx, wy)) break;
      setVox(g, wx, wy, 7, silver(wx, wy, 7), MAT.STEEL);
      setVox(g, wx + 1, wy, 7, r < 11 ? silverBright : silverDark(wx + 1, wy, 7), MAT.METAL);
    }
  }
  // Curved silverweb cross-arc lacing bridging the crescent ribs
  for (let i = 0; i < 36; i += 1) {
    const a = -1.7 + (i / 35) * 3.4;
    const rx = Math.round(heartX + Math.cos(a) * 11.5);
    const ry = Math.round(heartY + Math.sin(a) * 12.2);
    if (isInsideTarge(rx, ry)) {
      boxVox(g, rx, ry, 7, rx + 1, ry, 7, silverBright, MAT.STEEL);
    }
  }

  // Subtle glowing violet Underdark rune pockets tucked neatly along crescent spine
  boxVox(g, 24, 41, 7, 25, 46, 7, violetGlow, MAT.EMISSIVE);
  boxVox(g, 22, 8, 7, 23, 13, 7, violetGlow, MAT.EMISSIVE);
  boxVox(g, 35, 26, 7, 38, 27, 7, violetGlow, MAT.EMISSIVE);

  // Proud faceted DIAMOND Glowing Violet emissive_rune Crystal Heart (survives LOD1 as diamond!)
  for (let y = heartY - 7; y <= heartY + 7; y += 1) {
    for (let x = heartX - 6; x <= heartX + 6; x += 1) {
      const dx = Math.abs(x - heartX);
      const dy = Math.abs(y - heartY);
      const diamond = dx / 6.2 + dy / 7.6;
      if (diamond <= 1.05) {
        setVox(g, x, y, 7, silverDark(x, y, 7), MAT.METAL);
      }
      if (diamond <= 0.86) {
        setVox(g, x, y, 8, violetGlow, MAT.EMISSIVE);
      }
      if (diamond <= 0.50) {
        setVox(g, x, y, 9, violetCore, MAT.EMISSIVE);
      }
    }
  }
  // 4 sleek silver claw prongs hugging diagonal facets so the crystal stays a sharp diamond at LOD1
  boxVox(g, heartX - 6, heartY - 1, 7, heartX - 5, heartY + 1, 9, silverBright, MAT.STEEL);
  boxVox(g, heartX + 5, heartY - 1, 7, heartX + 6, heartY + 1, 9, silverBright, MAT.STEEL);
  boxVox(g, heartX - 1, heartY - 7, 7, heartX + 1, heartY - 6, 9, silverBright, MAT.STEEL);
  boxVox(g, heartX - 1, heartY + 6, 7, heartX + 1, heartY + 7, 9, silverBright, MAT.STEEL);

  // Reverse side (-Z): spidersilk padded cushion, silver-trimmed carapace straps & grip bar
  ellipsoidVox(g, heartX, heartY, 2, 7.5, 9.5, 0.6, spidersilk, MAT.SILK);
  for (const sy of [20, 33]) {
    boxVox(g, 19, sy, 1, 33, sy + 1, 1, leather, MAT.LEATHER);
    boxVox(g, 19, sy, 1, 20, sy + 1, 2, silver, MAT.METAL);
    boxVox(g, 32, sy, 1, 33, sy + 1, 2, silver, MAT.METAL);
  }
  const gripVox = buildRearGripBar(g, 24, 21, 32, 0, 3, silverDark, MAT.STEEL, silver, MAT.METAL);
  boxVox(g, 30, 22, 0, 31, 31, 1, leather, MAT.LEATHER);
  boxVox(g, 29, 21, 0, 32, 22, 2, silver, MAT.METAL);
  boxVox(g, 29, 31, 0, 32, 32, 2, silver, MAT.METAL);

  return {
    grid: g,
    gripVox,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. shd_scholar_chained_astral_grimoire (T3, silver_spire_academy, vs=0.012m)
//    Occupied bounds: W=46 (0.552m), H=38 (0.456m), D=12 (0.144m) — 0.00% LOD1 drift
//    weaponClass: 'focus', handedness: 'off_hand'
// ============================================================================
function scholarChainedAstralGrimoire(vs) {
  const matKeys = [
    MAT.LEATHER,
    MAT.BRASS,
    MAT.IRON,
    MAT.FABRIC,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(46, 38, 12, vs, matKeys);
  const cx = 22.5;

  const indigo = pLeather(0x243063, 0.09);
  const indigoMid = 0x2f3e7a;
  const indigoDark = 0x161d3e;
  const brass = pMetal(0xcfa03e, 0.09);
  const brassBright = 0xf5d674;
  const brassDark = darken(0x8e6922, 0.72);
  const ironChain = pMetal(0x525a68, 0.10);
  const parchment = pFabric(0xeee2c2, 0.05);
  const parchmentWarm = 0xe2d3ae;
  const parchmentGutter = 0xc2b08d;
  const goldSilk = pFabric(0xdba734, 0.08);
  const cerulean = 0x24b4ff;
  const ceruleanCore = 0xa8f2ff;

  const getPageFrontZ = (x) => {
    const adx = Math.abs(x - cx);
    const wingT = Math.min(1, adx / 22.5);
    const zCover = 2 + Math.round(wingT * 3.0);
    const pageT = Math.min(1, adx / 20.4);
    const pageArch = adx <= 1.2 ? 0 : Math.round(Math.sin(Math.pow(pageT, 0.72) * Math.PI) * 3.1);
    return Math.min(11, Math.max(zCover + 2, zCover + 2 + pageArch));
  };

  for (let y = 2; y <= 37; y += 1) {
    for (let x = 0; x <= 45; x += 1) {
      const adx = Math.abs(x - cx);
      const wingT = Math.min(1, adx / 22.5);
      const zCover = 2 + Math.round(wingT * 3.0);
      const isCoverCorner = (adx >= 16.5 && (y <= 8 || y >= 31));
      const isCoverBorder = adx >= 20.5 || y <= 3 || y >= 36;
      const isSpine = adx <= 2.6;

      if (isSpine) {
        const isClaspY = (y >= 6 && y <= 9) || (y >= 25 && y <= 32);
        setVox(g, x, y, 1, isClaspY ? brassBright : brass(x, y, 1), MAT.BRASS);
        setVox(g, x, y, 2, isClaspY ? brass(x, y, 2) : indigoDark, isClaspY ? MAT.BRASS : MAT.LEATHER);
        setVox(g, x, y, 3, indigoDark, MAT.LEATHER);
      } else if (isCoverCorner || isCoverBorder) {
        setVox(g, x, y, zCover, brassDark, MAT.BRASS);
        setVox(g, x, y, zCover + 1, isCoverCorner ? brassBright : brass(x, y, zCover + 1), MAT.BRASS);
        if (isCoverCorner && (adx >= 18.5 && (y <= 6 || y >= 33))) {
          setVox(g, x, y, zCover + 2, brassBright, MAT.BRASS);
        }
      } else {
        // Subtle embossed cover border accent panels on indigo leather back boards
        const isInlayFrame = adx >= 14.2 && adx <= 15.2 && y >= 7 && y <= 32;
        setVox(g, x, y, zCover, isInlayFrame ? indigoMid : indigoDark, MAT.LEATHER);
        setVox(g, x, y, zCover + 1, isInlayFrame ? brassDark : indigo(x, y, zCover + 1), isInlayFrame ? MAT.BRASS : MAT.LEATHER);
      }

      // Thick curved cream parchment page blocks with zero zebra striping
      if (adx <= 20.4 && y >= 5 && y <= 34) {
        const zPageBack = zCover + 2;
        const zPageFront = getPageFrontZ(x);
        const isPageOuterEdge = adx >= 18.8 || y === 5 || y === 34;

        for (let z = zPageBack; z <= zPageFront; z += 1) {
          if (isPageOuterEdge && z < zPageFront) {
            setVox(g, x, y, z, brass(x, y, z), MAT.BRASS);
          } else if (adx <= 1.6) {
            setVox(g, x, y, z, parchmentGutter, MAT.FABRIC);
          } else if (z === zPageFront) {
            // Smooth warm cream front surface with soft curvature tone (clean in LOD0 & LOD1!)
            const nearGutter = adx < 4.5;
            const col = nearGutter ? parchmentWarm : parchment(x, y, z);
            setVox(g, x, y, z, col, MAT.FABRIC);
          } else {
            setVox(g, x, y, z, (y & 1) === 0 ? parchmentWarm : parchmentGutter, MAT.FABRIC);
          }
        }
      }
    }
  }

  const stampRune = (x, y, bright = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 4 || ix > 41 || iy < 6 || iy > 33) return;
    const zF = getPageFrontZ(ix);
    const col = bright ? ceruleanCore : cerulean;
    // Stamp 2 vox deep inside page face (and capping smoothly up to z = 11!)
    setVox(g, ix, iy, zF, col, MAT.EMISSIVE);
    setVox(g, ix, iy, Math.min(11, zF + 1), col, MAT.EMISSIVE);
    if (zF > 4) setVox(g, ix, iy, zF - 1, cerulean, MAT.EMISSIVE);
  };

  // LEFT PAGE (x = 4..20): Bold Glowing Cerulean Astral Astrolabe Circle & Star
  const lcx = 12;
  const lcy = 20;
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    const rx = lcx + Math.cos(a) * 6.0;
    const ry = lcy + Math.sin(a) * 6.8;
    stampRune(rx, ry, i % 8 === 0);
  }
  boxVox(g, lcx - 1, lcy - 1, getPageFrontZ(lcx), lcx, lcy, 11, ceruleanCore, MAT.EMISSIVE);
  for (let k = -5; k <= 5; k += 1) {
    if (Math.abs(k) >= 2) {
      stampRune(lcx + k, lcy, Math.abs(k) === 5);
      stampRune(lcx, lcy + k, Math.abs(k) === 5);
    }
  }
  for (let rx = 7; rx <= 17; rx += 1) {
    if (rx !== 12) stampRune(rx, 30, false);
    if (rx >= 8 && rx <= 16) stampRune(rx, 9, false);
  }

  // RIGHT PAGE (x = 25..41): Glowing Cerulean Crescent Moon, Star & Arcane Script
  const rcx = 33;
  const rcy = 22;
  for (let y = 14; y <= 30; y += 1) {
    for (let x = 26; x <= 40; x += 1) {
      const rOut = Math.hypot(x - rcx, y - rcy);
      const rIn = Math.hypot(x - (rcx - 2.6), y - rcy);
      if (rOut <= 5.8 && rIn >= 3.6) {
        stampRune(x, y, rOut <= 5.0);
      }
    }
  }
  boxVox(g, rcx + 1, rcy - 1, getPageFrontZ(rcx + 1), rcx + 2, rcy, 11, ceruleanCore, MAT.EMISSIVE);
  for (let rx = 27; rx <= 39; rx += 1) {
    if (rx !== 32) stampRune(rx, 13, false);
    if (rx !== 35 && rx <= 37) stampRune(rx, 10, false);
    if (rx >= 29 && rx <= 36) stampRune(rx, 7, false);
  }

  // Solid brass bottom resting rail & corner shoes cleanly grounding y = 0..2
  boxVox(g, 0, 0, 4, 5, 3, 7, brass, MAT.BRASS);
  boxVox(g, 40, 0, 4, 45, 3, 7, brass, MAT.BRASS);
  boxVox(g, 19, 0, 1, 26, 3, 6, brassDark, MAT.BRASS);
  boxVox(g, 4, 1, 2, 41, 2, 6, brassDark, MAT.BRASS);

  // Twin thick Gold Bookmark Tassels flowing cleanly from bottom spine gutter down onto y = 0..2
  for (const tx of [14, 30]) {
    const startX = tx < 22 ? 21 : 24;
    lineVox(g, [startX, 11, 5], [tx, 4, 8], goldSilk(tx, 7, 7), MAT.SILK);
    lineVox(g, [startX, 11, 6], [tx, 4, 9], brassBright, MAT.SILK);
    boxVox(g, tx, 2, 7, tx + 1, 5, 9, goldSilk, MAT.SILK);
    boxVox(g, tx - 1, 2, 7, tx + 2, 3, 9, brassBright, MAT.BRASS);
    boxVox(g, tx - 1, 0, 7, tx + 2, 1, 10, goldSilk, MAT.SILK);
  }

  // Ornate brass spine crown finial with glowing cerulean seal gem (visible front & back!)
  boxVox(g, 20, 35, 1, 25, 37, 5, brass, MAT.BRASS);
  boxVox(g, 21, 35, 0, 24, 37, 1, brassBright, MAT.BRASS);
  boxVox(g, 22, 36, 1, 23, 37, 4, ceruleanCore, MAT.EMISSIVE);

  // Reverse side (-Z): Prominent unobstructed glowing cerulean seal ABOVE grip bar (y = 28..31)
  boxVox(g, 21, 27, 0, 24, 31, 1, brassBright, MAT.BRASS);
  boxVox(g, 22, 28, 0, 23, 30, 1, ceruleanCore, MAT.EMISSIVE);

  // Bold armored brass-and-iron binding chain draped cleanly in twin catenary arcs onto cover lugs
  for (const side of [-1, 1]) {
    const lugX = side < 0 ? 5 : 40;
    boxVox(g, lugX - 1, 13, 3, lugX + 1, 17, 6, brassBright, MAT.BRASS);
    const chainSteps = 16;
    for (let s = 0; s <= chainSteps; s += 1) {
      const t = s / chainSteps;
      const fx = lugX + (cx - lugX) * t;
      const fy = 15 - Math.sin(t * Math.PI) * 6.5;
      const fz = 4 - t * 3.0;
      const ix = Math.round(fx);
      const iy = Math.round(fy);
      const iz = Math.round(fz);
      const isBrassLink = s % 2 === 0;
      const col = isBrassLink ? brassBright : ironChain(ix, iy, iz);
      const mat = isBrassLink ? MAT.BRASS : MAT.IRON;
      boxVox(g, ix, iy, Math.max(0, iz), ix + 1, iy + 1, Math.min(5, iz + 1), col, mat);
    }
  }

  // Rear Scholar Leather-and-Brass Grip Handle tucked neatly below the upper spine seal
  const gripVox = buildRearGripBar(g, 22, 10, 22, 0, 3, indigo, MAT.LEATHER, brass, MAT.BRASS);
  boxVox(g, 13, 19, 1, 32, 21, 3, indigo, MAT.LEATHER);
  boxVox(g, 13, 19, 1, 14, 21, 4, brass, MAT.BRASS);
  boxVox(g, 31, 19, 1, 32, 21, 4, brass, MAT.BRASS);

  return {
    grid: g,
    gripVox,
    tipVox: [Math.round(cx), 22, getPageFrontZ(12)],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const OFFHAND_BUILDERS_B = Object.freeze({
  shd_blacksail_studded_buckler_and_hook: blacksailStuddedBucklerAndHook,
  shd_drow_chitin_crescent_targe: drowChitinCrescentTarge,
  shd_scholar_chained_astral_grimoire: scholarChainedAstralGrimoire,
});
