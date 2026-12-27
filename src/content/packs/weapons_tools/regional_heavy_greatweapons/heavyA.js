/**
 * @file src/content/packs/weapons_tools/regional_heavy_greatweapons/heavyA.js
 * Museum-grade procedural micro-voxel builders for Regional Heavy Greatweapons 1 to 3:
 *   1. hvy_morningstar_dawnbreaker_claymore  (Regal Morningstar steel claymore w/ sunburst guard)
 *   2. hvy_copperanvil_furnace_greatmaul     (Colossal Copperanvil Dwarven furnace rune war-maul)
 *   3. hvy_ironthorn_glacier_cleaver_greataxe (Ironthorn double-bitted glacier-edged battle greataxe)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with symmetric 2-vox boundary locks for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with >= 2-vox thick base contact, 2-vox thick guards, runes & blades
 * - Bold inlays aligned onto even 2x2 cells so emissive_rune / glaze / ice survive LOD1 pooling
 * - Zero Three.js imports, zero static fluids, zero matte_voxel fallbacks
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  clearBoxVox,
  darken,
  discVox,
  ellipsoidVox,
  mixShade,
  pEndgrain,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pTimber,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

/**
 * Stamps a strictly 6-connected 2x2x2-thick line between integer coordinates `a` and `b`
 * so curved crossguards, wing quillons, and struts survive LOD1 pooling intact.
 */
function line2Vox(g, a, b, colorFn, matKey) {
  const x0 = Math.round(a[0]);
  const y0 = Math.round(a[1]);
  const z0 = Math.round(a[2]);
  const x1 = Math.round(b[0]);
  const y1 = Math.round(b[1]);
  const z1 = Math.round(b[2]);
  const dist = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  const steps = Math.max(1, dist * 2);
  let px = x0;
  let py = y0;
  let pz = z0;

  const stamp = (x, y, z) => {
    const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
    boxVox(g, x, y, z, x + 1, y + 1, z + 1, c, matKey);
  };

  stamp(px, py, pz);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== px) {
      px = nx;
      stamp(px, py, pz);
    }
    if (ny !== py) {
      py = ny;
      stamp(px, py, pz);
    }
    if (nz !== pz) {
      pz = nz;
      stamp(px, py, pz);
    }
  }
}

/**
 * Continuous helical cord wrap painter (avoids checkerboard parity noise).
 */
function sculptHelicalGrip(g, cx, cz, y0, y1, rx, rz, opts) {
  const {
    baseFn,
    wrapFn,
    trimCol,
    baseMat = MAT.FABRIC,
    wrapMat = MAT.SILK,
    trimMat = MAT.BRASS,
    pitch = 4.2,
    midRing = false,
  } = opts;
  const fTrim = typeof trimCol === 'function' ? trimCol : pMetal(trimCol, 0.08);
  for (let y = y0; y <= y1; y += 1) {
    if (y === y0 || y === y0 + 1 || y === y1 - 1 || y === y1) {
      discVox(g, cx, y, cz, rx + 0.55, rz + 0.55, fTrim, trimMat);
      continue;
    }
    if (midRing && Math.abs(y - (y0 + y1) * 0.5) <= 1.0) {
      discVox(g, cx, y, cz, rx + 0.65, rz + 0.65, fTrim, trimMat);
      continue;
    }
    const x0 = Math.floor(cx - rx - 0.5);
    const x1 = Math.ceil(cx + rx + 0.5);
    const z0 = Math.floor(cz - rz - 0.5);
    const z1 = Math.ceil(cz + rz + 0.5);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / Math.max(0.5, rx);
        const dz = (z - cz) / Math.max(0.5, rz);
        const d2 = dx * dx + dz * dz;
        if (d2 <= 1.08) {
          const ang = Math.atan2(dz, dx);
          const wave = Math.sin((y / pitch) * Math.PI * 2 + ang * 1.0);
          const counter = Math.sin((y / pitch) * Math.PI * 2 - ang * 1.0);
          const isOuter = d2 >= 0.42;
          if (isOuter && wave > 0.72) {
            setVox(g, x, y, z, typeof wrapFn === 'function' ? wrapFn(x, y, z) : wrapFn, wrapMat);
          } else if (isOuter && counter > 0.80) {
            setVox(g, x, y, z, fTrim(x, y, z), trimMat);
          } else {
            setVox(g, x, y, z, typeof baseFn === 'function' ? baseFn(x, y, z) : baseFn, baseMat);
          }
        }
      }
    }
  }
}

/**
 * Brushed vertical steel blade painter with subtle folded-steel sheen ripples.
 */
function brushedSteelY(baseHex, brightHex, darkHex) {
  const f = pMetal(baseHex, 0.06);
  return (x, y, z) => {
    const ripple = Math.sin(y * 0.22 + Math.cos(x * 0.7 + z * 0.4) * 1.3) * 0.5 + 0.5;
    const c = f(x, y, z);
    if (ripple > 0.72) return mixShade(c, brightHex, 0.34);
    if (ripple < 0.24) return mixShade(c, darkHex, 0.24);
    return c;
  };
}

/**
 * Thick oak haft grain painter along +Y with subtle growth-ring arcs.
 */
function oakGrainY(baseHex, seamHex) {
  const f = pTimber(baseHex, 0.09);
  return (x, y, z) => {
    const ring = Math.sin(y * 0.14 + Math.sin(x * 0.8 + z * 0.6) * 1.5) * 0.5 + 0.5;
    return mixShade(f(x, y, z), seamHex, ring * 0.28);
  };
}

// ============================================================================
// 1. hvy_morningstar_dawnbreaker_claymore (kingdom_morningstar, T3, vs=0.014m)
//    Occupied bounds: W=36 (0.504m), H=128 (1.792m), D=10 (0.140m)
// ============================================================================
function morningstarDawnbreakerClaymore(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.FABRIC,
    MAT.SILK,
    MAT.LEATHER,
    MAT.GLAZE,
  ];
  const g = createScopedGrid(36, 128, 10, vs, matKeys);
  const cx = 17.5;
  const cz = 4.5;

  const bladeSteel = brushedSteelY(0xb8c4d2, 0xe8f0f8, 0x768292);
  const edgeBright = pMetal(0xe2ebf5, 0.04);
  const darkIron = pMetal(0x363d48, 0.09);
  const fullerIron = pMetal(0x232830, 0.07);
  const gold = pMetal(0xd6a43e, 0.08);
  const goldBright = 0xf7dc7c;
  const goldDeep = darken(0x9a6d20, 0.78);
  const royalBlue = pFabric(0x1f4788, 0.08);
  const royalBlueLight = pFabric(0x3063b5, 0.06);
  const goldCord = pFabric(0xe5bf5e, 0.06);
  const navyLeather = pLeather(0x1d2b45, 0.09);
  const cobaltGlaze = pGlaze(0x1e5bc6, 0.07);
  const cobaltBright = 0x5aa0ff;

  // Faceted brass scent-stopper / octagonal wheel pommel grounded cleanly at y = 0..1
  boxVox(g, 15, 0, 3, 20, 1, 6, goldDeep, MAT.BRASS); // flat grounded peen-nut plinth
  boxVox(g, 14, 1, 2, 21, 2, 7, gold, MAT.BRASS);
  for (let y = 2; y <= 11; y += 1) {
    const t = (y - 2) / 9;
    const bulge = Math.sin(t * Math.PI);
    const rx = 2.6 + bulge * 2.4;
    const rz = 2.1 + bulge * 1.9;
    for (let z = 1; z <= 8; z += 1) {
      for (let x = 12; x <= 23; x += 1) {
        const dx = Math.abs(x - cx) / rx;
        const dz = Math.abs(z - cz) / rz;
        // Octagonal chamfered facet norm
        if (dx + dz <= 1.38 && dx <= 1.0 && dz <= 1.0) {
          const isFacetRim = dx > 0.78 || dz > 0.78 || y === 6 || y === 7;
          const col = isFacetRim ? goldBright : gold(x, y, z);
          setVox(g, x, y, z, col, MAT.BRASS);
        }
      }
    }
  }
  // Royal cobalt enamel medallions inlaid symmetrically front & back of pommel (even-aligned 2x2)
  boxVox(g, 16, 6, 1, 19, 7, 1, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 16, 6, 8, 19, 7, 8, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 17, 6, 1, 18, 7, 1, cobaltBright, MAT.GLAZE);
  boxVox(g, 17, 6, 8, 18, 7, 8, cobaltBright, MAT.GLAZE);
  // Dark iron pommel neck collar
  discVox(g, cx, 11, cz, 2.5, 2.1, darkIron, MAT.IRON);
  discVox(g, cx, 12, cz, 2.3, 1.9, goldBright, MAT.BRASS);

  // Two-handed royal-blue cord-wrapped waisted grip (y = 12..36) — bold royal blue with crisp gold spiral inlay
  sculptHelicalGrip(g, cx, cz, 12, 36, 2.55, 2.15, {
    baseFn: (x, y, z) => (Math.sin(y * 0.42) > 0 ? royalBlue(x, y, z) : royalBlueLight(x, y, z)),
    wrapFn: goldCord,
    trimCol: gold,
    baseMat: MAT.FABRIC,
    wrapMat: MAT.SILK,
    trimMat: MAT.BRASS,
    pitch: 5.2,
    midRing: true,
  });

  // Regal central winged gilded sunburst crossguard (y = 35..54, locking x = 0..35, z = 0..9!)
  // Thick sculpted octagonal crossguard core block + sunburst collar
  boxVox(g, 13, 36, 2, 22, 43, 7, gold, MAT.BRASS);
  // Raised sunburst medallion front & back locking z = 0..1 and z = 8..9!
  ellipsoidVox(g, cx, 40.5, cz, 5.2, 5.2, 4.7, gold, MAT.BRASS);
  // 8-ray gilded sunburst flange collar around medallion
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const rx = Math.round(cx + Math.cos(ang) * 5.2);
    const ry = Math.round(40.5 + Math.sin(ang) * 5.2);
    boxVox(g, rx - 1, ry - 1, 2, rx + 1, ry + 1, 7, goldBright, MAT.BRASS);
  }
  // Proud cobalt enamel Morningstar emblem centered inside medallion (2x2 aligned for LOD1!)
  boxVox(g, 16, 38, 0, 19, 43, 1, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 16, 38, 8, 19, 43, 9, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 17, 40, 0, 18, 41, 0, cobaltBright, MAT.GLAZE);
  boxVox(g, 17, 40, 9, 18, 41, 9, cobaltBright, MAT.GLAZE);
  // Horizontal gold cross-star crest across medallion
  boxVox(g, 14, 40, 1, 21, 41, 1, goldBright, MAT.BRASS);
  boxVox(g, 14, 40, 8, 21, 41, 8, goldBright, MAT.BRASS);
  // Bright gilded upper sun-crown bridge framing transition into ricasso (removes dark shadow collar)
  boxVox(g, 14, 43, 2, 21, 45, 7, goldBright, MAT.BRASS);

  // Sweeping winged quillon arms + classic Scottish claymore quatrefoil clover terminals (x = 0..35)
  for (const dir of [-1, 1]) {
    const xBase = dir < 0 ? 13 : 21;
    const xMid = dir < 0 ? 7 : 27;
    const xTip = dir < 0 ? 2 : 32;
    // Main upper soaring golden wing rib (thick 2-vox core!)
    line2Vox(g, [xBase, 39, 4], [xMid, 43, 4], gold, MAT.BRASS);
    line2Vox(g, [xMid, 43, 4], [xTip, 49, 4], goldBright, MAT.BRASS);
    // Secondary lower trailing feather vane + sculpted golden wing fill
    line2Vox(g, [xBase, 37, 4], [xMid, 40, 4], goldDeep, MAT.BRASS);
    line2Vox(g, [xMid, 40, 4], [dir < 0 ? 4 : 30, 46, 4], gold, MAT.BRASS);
    // Wing body backing plate connecting ribs cleanly (zero gaps!)
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const wx = Math.round(xBase + (xTip - xBase) * t);
      const wyBot = Math.round(37 + t * 8);
      const wyTop = Math.round(41 + t * 9);
      boxVox(g, wx, wyBot, 3, wx + 1, wyTop, 6, t > 0.6 ? goldBright : gold, MAT.BRASS);
      if (s === 4 || s === 8) {
        // Raised feather quill ridges
        boxVox(g, wx, wyBot + 1, 2, wx + 1, wyTop - 1, 7, goldBright, MAT.BRASS);
      }
    }
    // Lower sweeping gilded rain-guard langet hugging blade shoulder
    boxVox(g, dir < 0 ? 12 : 22, 42, 3, dir < 0 ? 14 : 23, 48, 6, goldDeep, MAT.BRASS);
    // Classic claymore quatrefoil terminal locking exact x = 0..1 and x = 34..35!
    const qx = dir < 0 ? 1 : 33;
    boxVox(g, dir < 0 ? 0 : 32, 48, 3, dir < 0 ? 3 : 35, 51, 6, gold, MAT.BRASS);
    boxVox(g, qx, 47, 3, qx + 1, 52, 6, goldBright, MAT.BRASS);
    // Crisp cobalt gem inlay at terminal center
    boxVox(g, qx, 49, 2, qx + 1, 50, 7, cobaltBright, MAT.GLAZE);
  }

  // Leather-wrapped parrying ricasso (y = 44..56) with miniature horned parry lugs
  boxVox(g, 14, 44, 3, 21, 54, 6, navyLeather, MAT.LEATHER);
  boxVox(g, 13, 46, 3, 22, 47, 6, gold, MAT.BRASS);
  boxVox(g, 13, 53, 3, 22, 55, 6, goldBright, MAT.BRASS);
  // Subtle ricasso gilded side parry hooks (classic zweihander/claymore flair)
  for (const dir of [-1, 1]) {
    boxVox(g, dir < 0 ? 10 : 23, 55, 4, dir < 0 ? 13 : 25, 57, 5, gold, MAT.BRASS);
    boxVox(g, dir < 0 ? 10 : 24, 57, 4, dir < 0 ? 11 : 25, 58, 5, goldBright, MAT.BRASS);
  }

  // Towering broad diamond-section Morningstar claymore blade (y = 54..127)
  for (let y = 54; y <= 127; y += 1) {
    let halfW;
    if (y <= 108) {
      const t = (y - 54) / 54;
      halfW = 4.6 - t * 1.1;
    } else {
      const t = (y - 108) / 19;
      halfW = 3.5 * (1 - t * 0.72);
    }
    const x0 = Math.max(0, Math.round(cx - halfW));
    const x1 = Math.min(35, Math.round(cx + halfW));

    for (let x = x0; x <= x1; x += 1) {
      const distRatio = Math.abs(x - cx) / Math.max(0.5, halfW);
      const isEdge = distRatio >= 0.76 || x === x0 || x === x1;
      const col = isEdge ? edgeBright(x, y, 4) : bladeSteel(x, y, 4);

      if (isEdge || y >= 124) {
        // Sharp honed double-voxel cutting bevel (survives LOD1 crisply!)
        boxVox(g, x, y, 4, x, y, 5, col, MAT.STEEL);
      } else {
        // Full diamond blade body (z = 3..6)
        boxVox(g, x, y, 3, x, y, 6, col, MAT.STEEL);
      }
    }

    // Proud raised gilded spine ridge collar near base & mid-blade heraldic bands
    if (y === 56 || y === 57 || y === 76 || y === 77) {
      boxVox(g, x0 + 1, y, 3, x1 - 1, y, 6, goldBright, MAT.BRASS);
    }
  }

  // Deeply recessed 2-vox wide central fuller channel (y = 58..98)
  // Carve outer steel faces (z=3 and z=6) and line inner core (z=4..5) with dark burnished iron!
  clearBoxVox(g, 16, 58, 3, 19, 98, 3);
  clearBoxVox(g, 16, 58, 6, 19, 98, 6);
  boxVox(g, 16, 58, 4, 19, 98, 5, fullerIron, MAT.IRON);
  // Crisp gilded dawn-chevrons framing top & bottom of fuller
  boxVox(g, 16, 58, 3, 19, 59, 6, gold, MAT.BRASS);
  boxVox(g, 16, 98, 3, 19, 99, 6, goldBright, MAT.BRASS);
  // Raised iron fuller rib down dead center (subtle high-craft specular break)
  boxVox(g, 17, 60, 4, 18, 97, 5, darkIron, MAT.IRON);

  // Gleaming needle-sharp diamond claymore tip locking y = 126..127!
  boxVox(g, 16, 124, 4, 19, 125, 5, edgeBright, MAT.STEEL);
  boxVox(g, 17, 126, 4, 18, 127, 5, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [17, 29, 4],
    secondaryVox: [17, 17, 4],
    tipVox: [17, 126, 4],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. hvy_copperanvil_furnace_greatmaul (commonwealth_copperanvil, T3, vs=0.014m)
//    Occupied bounds: W=48 (0.672m), H=114 (1.596m), D=24 (0.336m)
// ============================================================================
function copperanvilFurnaceGreatmaul(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.LEATHER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(48, 114, 24, vs, matKeys);
  const cx = 23.5;
  const cz = 11.5;

  const iron = pMetal(0x3a3e46, 0.10);
  const ironDark = pMetal(0x23262c, 0.08);
  const steel = brushedSteelY(0x9ca9b8, 0xd4dfec, 0x606b78);
  const brass = pMetal(0xc68834, 0.09);
  const brassBright = 0xf4c45c;
  const bronzeDark = darken(0x7e4e1c, 0.72);
  const oak = oakGrainY(0x5c3a22, 0x2e1b0f);
  const oakEnd = pEndgrain(0x785032, 0.09);
  const leather = pLeather(0x4a2c1c, 0.09);
  const leatherCord = pLeather(0x78482c, 0.08);
  const runeAmber = 0xff9b1a;
  const runeCore = 0xffe67a;

  // Heavy bronze-and-iron Dwarven octagonal anvil-foot pommel grounded at y = 0..1
  boxVox(g, 20, 0, 8, 27, 1, 15, ironDark, MAT.IRON);
  boxVox(g, 19, 1, 7, 28, 3, 16, brass, MAT.BRASS);
  boxVox(g, 20, 3, 8, 27, 6, 15, iron, MAT.IRON);
  boxVox(g, 21, 6, 9, 26, 9, 14, brass, MAT.BRASS);
  // Corner forged studs on pommel foot
  for (const sx of [19, 27]) {
    for (const sz of [7, 15]) {
      boxVox(g, sx, 2, sz, sx + 1, 3, sz + 1, brassBright, MAT.BRASS);
    }
  }
  // Small glowing amber rune bead on front/back pommel face (2x2 aligned!)
  boxVox(g, 23, 4, 7, 24, 5, 8, runeAmber, MAT.EMISSIVE);
  boxVox(g, 23, 4, 15, 24, 5, 16, runeAmber, MAT.EMISSIVE);

  // Thick octagonal iron-banded oak haft (y = 9..84)
  for (let y = 9; y <= 84; y += 1) {
    const r = y > 68 ? 3.1 : 2.75;
    for (let z = 7; z <= 16; z += 1) {
      for (let x = 19; x <= 28; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx <= r && dz <= r && dx + dz <= r * 1.48) {
          setVox(g, x, y, z, oak(x, y, z), MAT.TIMBER);
        }
      }
    }
  }

  // Dual heavy Dwarven leather-wrapped two-handed grip zones
  sculptHelicalGrip(g, cx, cz, 14, 30, 3.0, 3.0, {
    baseFn: leather,
    wrapFn: leatherCord,
    trimCol: brass,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.BRASS,
    pitch: 4.0,
    midRing: false,
  });
  sculptHelicalGrip(g, cx, cz, 44, 62, 3.0, 3.0, {
    baseFn: leather,
    wrapFn: leatherCord,
    trimCol: brass,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.BRASS,
    pitch: 4.0,
    midRing: false,
  });

  // Heavy riveted iron & bronze collar bands along the haft
  for (const by of [36, 68, 76]) {
    boxVox(g, 20, by, 8, 27, by + 2, 15, ironDark, MAT.IRON);
    boxVox(g, 19, by + 1, 9, 28, by + 1, 14, brass, MAT.BRASS);
    boxVox(g, 21, by + 1, 7, 26, by + 1, 16, brass, MAT.BRASS);
    boxVox(g, 23, by + 1, 7, 24, by + 1, 7, brassBright, MAT.BRASS);
    boxVox(g, 23, by + 1, 16, 24, by + 1, 16, brassBright, MAT.BRASS);
  }

  // Forged vertical iron cheek-langets strapping shaft directly into hammer core (y = 66..86)
  boxVox(g, 19, 66, 10, 20, 86, 13, steel, MAT.STEEL);
  boxVox(g, 27, 66, 10, 28, 86, 13, steel, MAT.STEEL);
  boxVox(g, 22, 66, 7, 25, 86, 8, ironDark, MAT.IRON);
  boxVox(g, 22, 66, 15, 25, 86, 16, ironDark, MAT.IRON);

  // Colossal central bronze-and-iron furnace socket block (x = 15..32, y = 80..109, z = 2..21)
  boxVox(g, 15, 82, 3, 32, 107, 20, ironDark, MAT.IRON);
  boxVox(g, 17, 80, 4, 30, 109, 19, iron, MAT.IRON);
  // Sloped bronze armor casing plates wrapping center block front/back (locking z = 0..1 & z = 22..23!)
  boxVox(g, 18, 84, 0, 29, 105, 2, brass, MAT.BRASS);
  boxVox(g, 18, 84, 21, 29, 105, 23, brass, MAT.BRASS);
  boxVox(g, 19, 86, 0, 28, 103, 1, ironDark, MAT.IRON);
  boxVox(g, 19, 86, 22, 28, 103, 23, ironDark, MAT.IRON);
  // Proud bronze corner frame bolts on central block
  for (const bx of [18, 28]) {
    for (const by of [84, 104]) {
      boxVox(g, bx, by, 0, bx + 1, by + 1, 1, brassBright, MAT.BRASS);
      boxVox(g, bx, by, 22, bx + 1, by + 1, 23, brassBright, MAT.BRASS);
    }
  }
  // Glowing central furnace-core diamond sigil recessed on front (+Z) & back (-Z) (even-aligned 2x2!)
  boxVox(g, 21, 90, 0, 26, 99, 1, runeAmber, MAT.EMISSIVE);
  boxVox(g, 22, 92, 0, 25, 97, 0, runeCore, MAT.EMISSIVE);
  boxVox(g, 21, 90, 22, 26, 99, 23, runeAmber, MAT.EMISSIVE);
  boxVox(g, 22, 92, 23, 25, 97, 23, runeCore, MAT.EMISSIVE);
  // Forged horizontal furnace louver bars spanning full 2-vox Z pair (z=0..1 & z=22..23) so Front & Back match at LOD1!
  boxVox(g, 20, 94, 0, 27, 95, 1, ironDark, MAT.IRON);
  boxVox(g, 20, 94, 22, 27, 95, 23, ironDark, MAT.IRON);
  // Warm copper-bronze frame trim along central furnace cheeks
  boxVox(g, 18, 84, 1, 19, 105, 1, brass, MAT.BRASS);
  boxVox(g, 28, 84, 1, 29, 105, 1, brass, MAT.BRASS);
  boxVox(g, 18, 84, 22, 19, 105, 22, brass, MAT.BRASS);
  boxVox(g, 28, 84, 22, 29, 105, 22, brass, MAT.BRASS);

  // Crowned top anvil cap + oak endgrain mortise plug + amber vents (locking y = 112..113!)
  boxVox(g, 19, 108, 6, 28, 111, 17, brass, MAT.BRASS);
  boxVox(g, 21, 110, 8, 26, 113, 15, ironDark, MAT.IRON);
  boxVox(g, 22, 112, 9, 25, 113, 14, oakEnd, MAT.ENDGRAIN);
  boxVox(g, 23, 112, 10, 24, 113, 13, brassBright, MAT.BRASS);
  // Glowing top furnace vent slits flanking the cap
  boxVox(g, 17, 108, 8, 18, 109, 15, runeAmber, MAT.EMISSIVE);
  boxVox(g, 29, 108, 8, 30, 109, 15, runeAmber, MAT.EMISSIVE);

  // Twin monumental flaring octagonal forged-iron hammer bells (x = 0..16 & x = 31..47)
  for (const dir of [-1, 1]) {
    const startX = dir < 0 ? 15 : 32;
    const endX = dir < 0 ? 2 : 45;
    const dist = Math.abs(endX - startX);
    for (let step = 0; step <= dist; step += 1) {
      const t = step / dist;
      const x = startX + dir * step;
      // Flaring hourglass silhouette: tapers briefly at collar then widens dramatically to colossal face!
      const flare = 1.0 - 0.14 * Math.sin(t * Math.PI * 0.65) + Math.pow(t, 1.5) * 0.28;
      const halfY = Math.round(10.5 * flare);
      const halfZ = Math.round(7.8 * flare);
      const yMin = Math.max(82, Math.round(94.5 - halfY));
      const yMax = Math.min(107, Math.round(94.5 + halfY));
      const zMin = Math.max(2, Math.round(cz - halfZ));
      const zMax = Math.min(21, Math.round(cz + halfZ));

      for (let y = yMin; y <= yMax; y += 1) {
        for (let z = zMin; z <= zMax; z += 1) {
          const dy = Math.abs(y - 94.5) / Math.max(1, halfY);
          const dz = Math.abs(z - cz) / Math.max(1, halfZ);
          // Octagonal chamfered bell profile
          if (dy + dz > 1.46) continue;
          const isCorner = dy > 0.78 && dz > 0.72;
          const col = isCorner ? steel(x, y, z) : iron(x, y, z);
          const mat = isCorner ? MAT.STEEL : MAT.IRON;
          setVox(g, x, y, z, col, mat);
        }
      }

      // Riveted heavy bronze encircling straps at t = 0.25 and t = 0.72
      if (step === 3 || step === 4 || step === 9 || step === 10) {
        for (let y = yMin; y <= yMax; y += 1) {
          for (let z = zMin; z <= zMax; z += 1) {
            const dy = Math.abs(y - 94.5) / Math.max(1, halfY);
            const dz = Math.abs(z - cz) / Math.max(1, halfZ);
            if (dy + dz > 1.48) continue;
            if (y === yMin || y === yMax || z === zMin || z === zMax) {
              setVox(g, x, y, z, step % 2 === 0 ? brassBright : brass(x, y, z), MAT.BRASS);
            }
          }
        }
      }
    }

    // Bold 2-vox wide glowing amber Dwarven FORGE-RUNES inlaid cleanly into front & back bell cheeks!
    // Aligned to even Y/Z cells so every stroke blazes crisply at LOD1!
    const rx0 = dir < 0 ? 4 : 38;
    const rx1 = dir < 0 ? 9 : 43;
    const rm = dir < 0 ? 6 : 40;
    for (const faceZ of [2, 20]) {
      // Horizontal upper & lower rune bars + vertical anvil stem
      boxVox(g, rx0, 100, faceZ, rx1, 101, faceZ + 1, runeAmber, MAT.EMISSIVE);
      boxVox(g, rx0, 88, faceZ, rx1, 89, faceZ + 1, runeAmber, MAT.EMISSIVE);
      boxVox(g, rm, 88, faceZ, rm + 1, 101, faceZ + 1, runeCore, MAT.EMISSIVE);
      // Crossed bronze anvil-rune spur brackets
      boxVox(g, rx0, 94, faceZ, rx0 + 1, 95, faceZ + 1, runeAmber, MAT.EMISSIVE);
      boxVox(g, rx1 - 1, 94, faceZ, rx1, 95, faceZ + 1, runeAmber, MAT.EMISSIVE);
    }

    // Massive beveled hardened-steel waffle-studded striking face locking exact x = 0..1 & x = 46..47!
    const fx0 = dir < 0 ? 0 : 46;
    const fx1 = dir < 0 ? 1 : 47;
    const outerX = dir < 0 ? 0 : 47;
    for (let y = 84; y <= 105; y += 1) {
      for (let z = 3; z <= 20; z += 1) {
        const dy = Math.abs(y - 94.5) / 10.5;
        const dz = Math.abs(z - cz) / 8.5;
        if (dy + dz > 1.48) continue;
        // Bronze beveled impact border
        const border = y <= 85 || y >= 104 || z <= 4 || z >= 19;
        if (border) {
          boxVox(g, fx0, y, z, fx1, y, z, bronzeDark, MAT.BRASS);
        } else {
          // Deep iron recessed grid + proud hardened steel pyramidal studs!
          const stud = (Math.floor(y / 4) % 2 === 0 && Math.floor(z / 4) % 2 === 0);
          boxVox(g, fx0, y, z, fx1, y, z, stud ? steel : ironDark, stud ? MAT.STEEL : MAT.IRON);
          if (stud && (y % 4 === 1 || y % 4 === 2) && (z % 4 === 1 || z % 4 === 2)) {
            setVox(g, outerX, y, z, 0xd4dfec, MAT.STEEL);
          }
        }
      }
    }
  }

  return {
    grid: g,
    gripVox: [23, 53, 11],
    secondaryVox: [23, 22, 11],
    tipVox: [23, 112, 11],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. hvy_ironthorn_glacier_cleaver_greataxe (marches_ironthorn, T3, vs=0.014m)
//    Occupied bounds: W=52 (0.728m), H=122 (1.708m), D=14 (0.196m)
// ============================================================================
function ironthornGlacierCleaverGreataxe(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.ICE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(52, 122, 14, vs, matKeys);
  const cx = 25.5;
  const cz = 6.5;

  const iron = pMetal(0x31363f, 0.10);
  const ironDark = pMetal(0x1f232a, 0.08);
  const steel = brushedSteelY(0x98a6b6, 0xd6e2ee, 0x5c6876);
  const brass = pMetal(0xb59556, 0.09);
  const brassBright = 0xdec27d;
  const ashWood = oakGrainY(0x3e322a, 0x1f1914);
  const wolfHide = pLeather(0x3b3f46, 0.10);
  const wolfStrap = pLeather(0x5c4430, 0.08);
  const glacierGlaze = pGlaze(0x3a88b8, 0.08);
  const glacierDeep = pGlaze(0x215882, 0.08);
  const frostIce = pGlaze(0xa8ecff, 0.06);
  const frostBright = 0xdff8ff;
  const frostRune = 0x6ce8ff;
  const frostCore = 0xd8fbff;

  // Grounded iron alpine ice-shoe butt cap (y = 0..10) locking y = 0..1 cleanly
  boxVox(g, 23, 0, 4, 28, 2, 9, ironDark, MAT.IRON);
  boxVox(g, 22, 2, 3, 29, 5, 10, iron, MAT.IRON);
  boxVox(g, 23, 5, 4, 28, 7, 9, brass, MAT.BRASS);
  boxVox(g, 23, 7, 4, 28, 10, 9, steel, MAT.STEEL);
  // Twin forged ice-cleat teeth on lower shoe flanks
  boxVox(g, 21, 2, 6, 22, 4, 7, frostIce, MAT.ICE);
  boxVox(g, 29, 2, 6, 30, 4, 7, frostIce, MAT.ICE);

  // Dark alpine ash haft (y = 10..90)
  for (let y = 10; y <= 90; y += 1) {
    const rx = 2.6;
    const rz = 2.3;
    for (let z = 3; z <= 10; z += 1) {
      for (let x = 22; x <= 29; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz <= 1.08) {
          setVox(g, x, y, z, ashWood(x, y, z), MAT.TIMBER);
        }
      }
    }
  }

  // Dual winter-wolfhide wrapped two-handed grips
  sculptHelicalGrip(g, cx, cz, 16, 34, 2.75, 2.45, {
    baseFn: wolfHide,
    wrapFn: wolfStrap,
    trimCol: brass,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.BRASS,
    pitch: 4.2,
    midRing: false,
  });
  sculptHelicalGrip(g, cx, cz, 48, 66, 2.75, 2.45, {
    baseFn: wolfHide,
    wrapFn: wolfStrap,
    trimCol: brass,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.BRASS,
    pitch: 4.2,
    midRing: false,
  });

  // Forged iron strap rings & descending langets anchoring axe eye securely
  for (const by of [40, 72]) {
    boxVox(g, 22, by, 3, 29, by + 2, 10, ironDark, MAT.IRON);
    boxVox(g, 22, by + 1, 2, 29, by + 1, 11, brass, MAT.BRASS);
  }
  boxVox(g, 22, 68, 5, 23, 86, 8, steel, MAT.STEEL);
  boxVox(g, 28, 68, 5, 29, 86, 8, steel, MAT.STEEL);
  boxVox(g, 24, 68, 3, 27, 86, 4, ironDark, MAT.IRON);
  boxVox(g, 24, 68, 9, 27, 86, 10, ironDark, MAT.IRON);

  // Sculpted horned blackened-iron axe eye block locking z = 0..13!
  boxVox(g, 20, 82, 1, 31, 106, 12, ironDark, MAT.IRON);
  boxVox(g, 21, 84, 0, 30, 104, 13, iron, MAT.IRON);
  // Forged chevron armor collars bordering eye block
  boxVox(g, 20, 82, 0, 31, 84, 13, steel, MAT.STEEL);
  boxVox(g, 20, 104, 0, 31, 106, 13, steel, MAT.STEEL);
  // Brass rivet studs at four corners of eye plate
  for (const rx of [21, 29]) {
    for (const ry of [86, 100]) {
      boxVox(g, rx, ry, 0, rx + 1, ry + 1, 1, brassBright, MAT.BRASS);
      boxVox(g, rx, ry, 12, rx + 1, ry + 1, 13, brassBright, MAT.BRASS);
    }
  }

  // Bold pale-cyan emissive_rune FROST-SIGIL DIAMOND etched on both faces of the eye block (even-aligned 2x2!)
  for (const faceZ of [0, 12]) {
    boxVox(g, 24, 88, faceZ, 27, 99, faceZ + 1, frostRune, MAT.EMISSIVE);
    boxVox(g, 22, 92, faceZ, 29, 95, faceZ + 1, frostRune, MAT.EMISSIVE);
    boxVox(g, 24, 92, faceZ, 27, 95, faceZ + 1, frostCore, MAT.EMISSIVE);
    // Crisp dark iron 2-vox diamond corner cuts framing true Nordic snowflake silhouette at LOD0 & LOD1!
    boxVox(g, 22, 88, faceZ, 23, 91, faceZ + 1, ironDark, MAT.IRON);
    boxVox(g, 28, 88, faceZ, 29, 91, faceZ + 1, ironDark, MAT.IRON);
    boxVox(g, 22, 96, faceZ, 23, 99, faceZ + 1, ironDark, MAT.IRON);
    boxVox(g, 28, 96, faceZ, 29, 99, faceZ + 1, ironDark, MAT.IRON);
    boxVox(g, 25, 93, faceZ, 26, 94, faceZ + 1, ironDark, MAT.IRON);
  }

  // Monumental central iron & frosted-glacier spear-finial spike locking y = 120..121!
  for (let y = 106; y <= 121; y += 1) {
    const t = (y - 106) / 15;
    const hw = Math.max(0.9, 3.6 * (1 - t * 0.72));
    const x0 = Math.round(cx - hw);
    const x1 = Math.round(cx + hw);
    const z0 = t > 0.7 ? 5 : 4;
    const z1 = t > 0.7 ? 8 : 9;
    boxVox(g, x0, y, z0, x1, y, z1, t < 0.35 ? steel : glacierGlaze, t < 0.35 ? MAT.STEEL : MAT.GLAZE);
    // Crisp frosted ice side bevels
    if (x1 - x0 >= 2) {
      boxVox(g, x0, y, 5, x0, y, 8, frostIce, MAT.ICE);
      boxVox(g, x1, y, 5, x1, y, 8, frostIce, MAT.ICE);
    }
  }
  boxVox(g, 24, 118, 5, 27, 121, 8, frostBright, MAT.ICE);
  boxVox(g, 25, 120, 6, 26, 121, 7, frostCore, MAT.EMISSIVE);

  // Twin colossal double-bitted forged-iron & glacier-ice crescent cleaver wings (x = 0..51!)
  for (const dir of [-1, 1]) {
    // Sweeping crescent wing spans dx = 0 (at axe eye x=20/31) to dx = 20 (at outer arc x=0/51)
    for (let dx = 0; dx <= 20; dx += 1) {
      const t = dx / 20;
      const x = dir < 0 ? 20 - dx : 31 + dx;
      // Graceful flaring battle-axe crescent vertical span (narrow neck at t=0.2, huge flared horns at t=0.85!)
      const topY = Math.round(100 + Math.pow(t, 0.75) * 16 - Math.max(0, t - 0.85) * 32);
      const botY = Math.round(87 - Math.pow(t, 0.72) * 17 + Math.max(0, t - 0.85) * 34);

      for (let y = botY; y <= topY; y += 1) {
        // Taper blade cross-section smoothly from thick iron cheek (z=3..10) to razor glacier edge (z=5..8)
        let z0;
        let z1;
        if (t < 0.35) {
          z0 = 3;
          z1 = 10;
        } else if (t < 0.72) {
          z0 = 4;
          z1 = 9;
        } else {
          z0 = 5;
          z1 = 8;
        }

        const relY = Math.abs(y - 94) / Math.max(1, (topY - botY) * 0.5);
        // Material & color layering: forged iron spine -> translucent glaze glacier -> frosted cyan ICE edge!
        if (t <= 0.42) {
          const isRib = Math.abs(y - 94) <= 2 || y >= topY - 2 || y <= botY + 2;
          boxVox(g, x, y, z0, x, y, z1, isRib ? steel(x, y, 6) : iron(x, y, 6), isRib ? MAT.STEEL : MAT.IRON);
          // Subtle glowing frost-vein feeding from eye into blade mid-rib
          if (t >= 0.10 && t <= 0.38 && (y === 94 || y === 95)) {
            boxVox(g, x, y, 3, x, y, 10, frostRune, MAT.EMISSIVE);
          }
        } else if (t <= 0.80) {
          // Deep faceted glacier sapphire-blue translucent glaze body
          const isInnerVein = relY < 0.25;
          const col = isInnerVein ? glacierDeep(x, y, 6) : glacierGlaze(x, y, 6);
          boxVox(g, x, y, z0, x, y, z1, col, MAT.GLAZE);
          // Forged iron structural rib spurs curving out onto upper/lower blade cheeks
          if (t <= 0.62 && (y >= topY - 2 || y <= botY + 2)) {
            boxVox(g, x, y, z0 - 1, x, y, z1 + 1, ironDark, MAT.IRON);
          }
        } else {
          // Outer razor-sharp frosted pale-cyan GLACIER BLADE (t = 0.80..1.00, 3-4 vox thick in X!)
          const edgeCol = t >= 0.92 ? frostBright : frostIce(x, y, 6);
          boxVox(g, x, y, z0, x, y, z1, edgeCol, MAT.ICE);
        }
      }
    }

    // Proud upper & lower jagged crescent horn spurs locking razor ice silhouette!
    const hx = dir < 0 ? 3 : 47;
    boxVox(g, hx, 112, 5, hx + 1, 116, 8, frostIce, MAT.ICE);
    boxVox(g, hx, 72, 5, hx + 1, 76, 8, frostIce, MAT.ICE);
    // Razor outer apex lock at x = 0..1 and x = 50..51
    const ax0 = dir < 0 ? 0 : 50;
    boxVox(g, ax0, 86, 5, ax0 + 1, 101, 8, frostBright, MAT.ICE);
    // Subtle cyan rune accent embedded near upper/lower glaze shoulder (even-aligned 2x2!)
    const sx0 = dir < 0 ? 12 : 38;
    boxVox(g, sx0, 100, 4, sx0 + 1, 101, 9, frostRune, MAT.EMISSIVE);
    boxVox(g, sx0, 86, 4, sx0 + 1, 87, 9, frostRune, MAT.EMISSIVE);
  }

  return {
    grid: g,
    gripVox: [25, 57, 6],
    secondaryVox: [25, 25, 6],
    tipVox: [25, 120, 6],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const HEAVY_BUILDERS_A = Object.freeze({
  hvy_morningstar_dawnbreaker_claymore: morningstarDawnbreakerClaymore,
  hvy_copperanvil_furnace_greatmaul: copperanvilFurnaceGreatmaul,
  hvy_ironthorn_glacier_cleaver_greataxe: ironthornGlacierCleaverGreataxe,
});
