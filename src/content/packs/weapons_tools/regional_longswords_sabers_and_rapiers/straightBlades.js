/**
 * @file src/content/packs/weapons_tools/regional_longswords_sabers_and_rapiers/straightBlades.js
 * Museum-grade procedural micro-voxel builders for 3 regional 1H straight-bladed swords:
 *   1. swd_morningstar_dawnbreaker_arming_sword (kingdom_morningstar, cruciform arming sword)
 *   2. swd_ironthorn_frostbite_broadsword       (marches_ironthorn, antler-quillon broadsword)
 *   3. swd_copperanvil_runed_shortsword_gladius (commonwealth_copperanvil, leaf-blade runed gladius)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with symmetric 2x2x2 boundary locks for 0.00% LOD0->LOD1 bounds drift
 * - Grounded minY === 0 with strictly 6-connected anatomy (rawPruned === 0 at LOD0 & LOD1)
 * - Even-aligned 2x2 emissive_rune / ice / glaze inlays for vivid LOD1 survival
 * - Valid VoxelV3SurfaceCraft paint() presets only (via sculptHelpers)
 * - Zero Three.js imports, zero static fluids, zero fallback matte materials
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
  pBone,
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
 * so angled quillons, antler tines, and pommel rims survive LOD1 downsampling unbroken.
 */
export function line2Vox(g, a, b, colorFn, matKey) {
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
 * Continuous helical wrapped leather / silk / wire grip (zero checkerboard noise).
 */
export function sculptHelicalGrip(g, cx, cz, y0, y1, rx, rz, opts) {
  const {
    baseFn,
    wrapFn,
    trimFn,
    baseMat = MAT.LEATHER,
    wrapMat = MAT.BRASS,
    trimMat = MAT.BRASS,
    pitch = 3.2,
    swell = 0.35,
    midBand = false,
  } = opts;
  const span = Math.max(1, y1 - y0);
  const midY = Math.round((y0 + y1) * 0.5);
  for (let y = y0; y <= y1; y += 1) {
    if (y === y0 || y === y1) {
      discVox(g, cx, y, cz, rx + 0.6, rz + 0.6, trimFn, trimMat);
      continue;
    }
    if (midBand && Math.abs(y - midY) <= 0.5) {
      discVox(g, cx, y, cz, rx + 0.65, rz + 0.65, trimFn, trimMat);
      continue;
    }
    const t = (y - y0) / span;
    const curRx = rx + Math.sin(t * Math.PI) * swell;
    const curRz = rz + Math.sin(t * Math.PI) * swell * 0.85;
    const x0 = Math.floor(cx - curRx - 0.5);
    const x1 = Math.ceil(cx + curRx + 0.5);
    const z0 = Math.floor(cz - curRz - 0.5);
    const z1 = Math.ceil(cz + curRz + 0.5);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / Math.max(0.5, curRx);
        const dz = (z - cz) / Math.max(0.5, curRz);
        const d2 = dx * dx + dz * dz;
        if (d2 <= 1.08) {
          const ang = Math.atan2(dz, dx);
          const wave = Math.sin((y / pitch) * Math.PI * 2 + ang * 1.5);
          if (d2 >= 0.28 && wave > 0.52) {
            const wc = typeof wrapFn === 'function' ? wrapFn(x, y, z) : wrapFn;
            setVox(g, x, y, z, wc, wrapMat);
          } else {
            const bc = typeof baseFn === 'function' ? baseFn(x, y, z) : baseFn;
            setVox(g, x, y, z, bc, baseMat);
          }
        }
      }
    }
  }
}

/**
 * Longitudinal rich hardwood grain painter along +Y.
 */
export function woodGrainY(baseHex, seamHex, variance = 0.08) {
  const f = pTimber(baseHex, variance);
  return (x, y, z) => {
    const ring = Math.sin(y * 0.24 + Math.sin(x * 0.82 + z * 0.65) * 1.35) * 0.5 + 0.5;
    return mixShade(f(x, y, z), seamHex, ring * 0.30);
  };
}

// ============================================================================
// 1. swd_morningstar_dawnbreaker_arming_sword (kingdom_morningstar, vs=0.011m)
//    Occupied bounds: W=32 (0.352m), H=92 (1.012m), D=12 (0.132m)
//    Materials (6 <= 8): forged_metal, iron, brass, silk, glaze, emissive_rune
// ============================================================================
function morningstarDawnbreakerArmingSword(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.SILK,
    MAT.GLAZE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(32, 92, 12, vs, matKeys);
  const cx = 15.5;
  const cz = 5.5;

  const steelLight = pMetal(0xd2e0ee, 0.05);
  const steelDark = pMetal(0x8fa3b8, 0.06);
  const edgeBright = 0xf4f9fe;
  const fullerIron = pMetal(0x323f50, 0.08);
  const gold = pMetal(0xd9a734, 0.07);
  const goldDeep = darken(0x9a6d18, 0.80);
  const goldBright = 0xf8df7c;
  const crimsonSilk = pFabric(0x961828, 0.07);
  const crimsonHighlight = 0xc92d40;
  const cobaltGlaze = pGlaze(0x1b4ca8, 0.07);
  const cobaltBright = 0x569cff;
  const sunGlow = 0xffca48;
  const sunCore = 0xfff0a2;

  // 1. Grounded Sunburst Wheel-Pommel (y = 0..11, exact flush y = 0..1 base!)
  boxVox(g, 13, 0, 3, 18, 1, 8, goldDeep, MAT.BRASS);
  boxVox(g, 12, 1, 4, 19, 2, 7, gold, MAT.BRASS);
  // Circular beveled golden wheel disk
  for (let y = 1; y <= 10; y += 1) {
    for (let x = 10; x <= 21; x += 1) {
      const dx = (x - cx) / 5.4;
      const dy = (y - 5.5) / 4.8;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1.04) {
        const isRim = d2 >= 0.62;
        const zLo = isRim ? 3 : 2;
        const zHi = isRim ? 8 : 9;
        const col = isRim ? (y >= 8 || y <= 2 ? goldDeep : gold(x, y, 5)) : goldBright;
        boxVox(g, x, y, zLo, x, y, zHi, col, MAT.BRASS);
      }
    }
  }
  // 8-point sunburst perimeter rays (even-aligned 2-vox flares)
  boxVox(g, 9, 5, 4, 22, 6, 7, goldBright, MAT.BRASS);
  boxVox(g, 14, 0, 4, 17, 11, 7, goldBright, MAT.BRASS);
  boxVox(g, 11, 2, 4, 20, 3, 7, gold, MAT.BRASS);
  boxVox(g, 11, 8, 4, 20, 9, 7, gold, MAT.BRASS);
  // Twin recessed cobalt enamel sun-roundels + glowing emissive core (2x2x2 aligned!)
  boxVox(g, 13, 3, 1, 18, 8, 2, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 13, 3, 9, 18, 8, 10, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 14, 4, 1, 17, 7, 1, cobaltBright, MAT.GLAZE);
  boxVox(g, 14, 4, 10, 17, 7, 10, cobaltBright, MAT.GLAZE);
  boxVox(g, 14, 4, 0, 17, 7, 1, sunGlow, MAT.EMISSIVE);
  boxVox(g, 14, 4, 10, 17, 7, 11, sunGlow, MAT.EMISSIVE);
  boxVox(g, 15, 5, 0, 16, 6, 1, sunCore, MAT.EMISSIVE);
  boxVox(g, 15, 5, 10, 16, 6, 11, sunCore, MAT.EMISSIVE);
  // Stepped pommel neck collar joining wheel to grip
  boxVox(g, 13, 10, 3, 18, 11, 8, goldDeep, MAT.BRASS);

  // 2. Waisted Crimson Silk-Wrapped Arming Grip with helical gold wire (y = 11..25)
  sculptHelicalGrip(g, cx, cz, 11, 25, 2.05, 1.95, {
    baseFn: (x, y, z) => ((y & 3) === 0 ? crimsonHighlight : crimsonSilk(x, y, z)),
    wrapFn: goldBright,
    trimFn: goldBright,
    baseMat: MAT.SILK,
    wrapMat: MAT.BRASS,
    trimMat: MAT.BRASS,
    pitch: 3.1,
    swell: 0.42,
    midBand: true,
  });

  // 3. Flared Golden Cruciform Crossguard with Glowing Sun-Crest Inlay (y = 22..30)
  //    Locks x = 0..31 and z = 0..11 symmetrically with 2x2x2 thickness!
  for (const dir of [-1, 1]) {
    const startX = dir < 0 ? 11 : 19;
    const midX = dir < 0 ? 5 : 25;
    const endX = dir < 0 ? 1 : 29;
    line2Vox(g, [startX, 25, 5], [midX, 26, 5], gold, MAT.BRASS);
    line2Vox(g, [midX, 26, 5], [endX, 27, 5], goldBright, MAT.BRASS);
    // Graceful flared gilded trefoil knightly quillon finial locking x = 0..1 & x = 30..31
    const fxInner = dir < 0 ? 2 : 28;
    const fxOuter = dir < 0 ? 0 : 30;
    boxVox(g, fxInner, 25, 3, fxInner + 1, 29, 8, gold, MAT.BRASS);
    boxVox(g, fxOuter, 24, 4, fxOuter + 1, 30, 7, goldBright, MAT.BRASS);
    boxVox(g, fxOuter, 26, 3, fxOuter + 1, 28, 8, gold, MAT.BRASS);
    // Cobalt enamel inlaid chevron near each quillon tip (2 vox deep for crisp LOD1)
    const ex = dir < 0 ? 4 : 26;
    boxVox(g, ex, 26, 3, ex + 1, 27, 8, cobaltGlaze, MAT.GLAZE);
    // Tapered under-bar spine molding joining ecusson cleanly into flared tips
    boxVox(g, dir < 0 ? 5 : 21, 24, 4, dir < 0 ? 10 : 26, 25, 7, goldDeep, MAT.BRASS);
  }
  // Ornate central cruciform ecusson shield / rain-guard (locking z = 0..11!)
  boxVox(g, 11, 23, 2, 20, 29, 9, gold, MAT.BRASS);
  boxVox(g, 12, 22, 1, 19, 30, 10, goldDeep, MAT.BRASS);
  boxVox(g, 12, 24, 1, 19, 28, 10, goldBright, MAT.BRASS);
  // Central pointed rain-guard lip extending smoothly onto blade ricasso
  boxVox(g, 13, 29, 2, 18, 32, 9, gold, MAT.BRASS);
  boxVox(g, 14, 32, 3, 17, 33, 8, goldBright, MAT.BRASS);
  // Glowing sun-crest inlay on BOTH +Z and -Z faces (2x2x2 aligned!)
  boxVox(g, 13, 25, 0, 18, 28, 1, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 13, 25, 10, 18, 28, 11, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 14, 25, 0, 17, 28, 1, sunGlow, MAT.EMISSIVE);
  boxVox(g, 14, 25, 10, 17, 28, 11, sunGlow, MAT.EMISSIVE);
  boxVox(g, 15, 26, 0, 16, 27, 1, sunCore, MAT.EMISSIVE);
  boxVox(g, 15, 26, 10, 16, 27, 11, sunCore, MAT.EMISSIVE);

  // 4. Crisp Diamond-Section Forged-Steel Arming Blade (y = 29..91)
  for (let y = 29; y <= 91; y += 1) {
    let halfW;
    if (y <= 68) {
      const t = (y - 29) / 39;
      halfW = 4.65 - t * 1.05;
    } else {
      const t = (y - 68) / 23;
      halfW = 3.6 * Math.pow(1 - t, 0.92);
    }
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(11, Math.floor(cx - span));
    const x1 = Math.min(20, Math.ceil(cx + span));
    const inSunFuller = y >= 34 && y <= 50;
    const inIronFuller = y >= 33 && y <= 63;

    for (let x = x0; x <= x1; x += 1) {
      const absDx = Math.abs(x - cx);
      const isLeftFacet = x < cx;
      const isCenter = x === 15 || x === 16;
      const isEdge = x === x0 || x === x1;

      if (y >= 86) {
        if (isCenter) {
          boxVox(g, x, y, 5, x, y, 6, edgeBright, MAT.STEEL);
        }
      } else if (isEdge && span >= 1) {
        // Gleaming double-edged cutting bevels
        boxVox(g, x, y, 5, x, y, 6, edgeBright, MAT.STEEL);
      } else if (isCenter && inSunFuller) {
        // Luminous golden solar-rune groove inset inside central fuller
        const isBrightCore = y >= 38 && y <= 45;
        boxVox(
          g,
          x,
          y,
          4,
          x,
          y,
          7,
          isBrightCore ? sunCore : sunGlow,
          MAT.EMISSIVE
        );
      } else if (isCenter && inIronFuller) {
        // Crisp dark blued-iron central fuller channel
        boxVox(g, x, y, 4, x, y, 7, fullerIron(x, y, 5), MAT.IRON);
      } else if (isCenter) {
        // Sharp raised diamond central ridge toward the thrusting point
        boxVox(
          g,
          x,
          y,
          3,
          x,
          y,
          8,
          isLeftFacet ? steelLight(x, y, 5) : steelDark(x, y, 5),
          MAT.STEEL
        );
      } else {
        // Crisp left/right diamond facet shading planes catching directional light
        const zLo = absDx <= 2.3 ? 4 : 5;
        const zHi = absDx <= 2.3 ? 7 : 6;
        boxVox(
          g,
          x,
          y,
          zLo,
          x,
          y,
          zHi,
          isLeftFacet ? steelLight(x, y, 5) : steelDark(x, y, 5),
          MAT.STEEL
        );
      }
    }
  }
  // Golden ricasso chevron band embracing fuller base
  boxVox(g, 13, 33, 3, 18, 33, 8, goldBright, MAT.BRASS);
  // Exact even 2x2x2 tip lock at y = 90..91
  boxVox(g, 15, 88, 4, 16, 89, 7, steelLight, MAT.STEEL);
  boxVox(g, 15, 90, 5, 16, 91, 6, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [15, 17, 5],
    tipVox: [15, 90, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. swd_ironthorn_frostbite_broadsword (marches_ironthorn, vs=0.011m)
//    Occupied bounds: W=36 (0.396m), H=90 (0.990m), D=12 (0.132m)
//    Materials (6 <= 8): forged_metal, iron, brass, fur, ashlar, ice
// ============================================================================
function ironthornFrostbiteBroadsword(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.BONE,
    MAT.ICE,
  ];
  const g = createScopedGrid(36, 90, 12, vs, matKeys);
  const cx = 17.5;
  const cz = 5.5;

  const steelLight = pMetal(0xb8cadb, 0.05);
  const steelDark = pMetal(0x74899e, 0.06);
  const edgeBright = 0xecf6fe;
  const darkIron = pMetal(0x2d3540, 0.08);
  const ironEdge = pMetal(0x4a5768, 0.07);
  const bronzeRivet = pMetal(0xb88f48, 0.07);
  const bronzeBright = 0xe2be74;
  const leatherDark = pLeather(0x3a2a20, 0.09);
  const wolfFurLight = pLeather(0xd2dce6, 0.08);
  const wolfFurMid = pLeather(0x8e9baa, 0.09);
  const antlerBone = pBone(0xc9c2b2, 0.07);
  const antlerTip = 0xebe6d9;
  const glacierIce = 0x44c4ff;
  const glacierBright = 0xc8f4ff;

  // 1. Grounded Riveted Octagonal Northern Pommel (y = 0..10, exact flush y = 0..1!)
  boxVox(g, 14, 0, 3, 21, 1, 8, darkIron, MAT.IRON);
  boxVox(g, 13, 1, 3, 22, 8, 8, darkIron, MAT.IRON);
  // Chamfered octagonal steel plate faces
  boxVox(g, 15, 0, 2, 20, 9, 9, ironEdge, MAT.IRON);
  boxVox(g, 12, 3, 4, 23, 6, 7, darkIron, MAT.IRON);
  // Recessed frosted steel octagon + ice cabochon boss locking z = 0..11!
  boxVox(g, 14, 2, 1, 21, 7, 10, steelDark, MAT.STEEL);
  boxVox(g, 16, 3, 0, 19, 6, 1, glacierIce, MAT.ICE);
  boxVox(g, 16, 3, 10, 19, 6, 11, glacierIce, MAT.ICE);
  boxVox(g, 17, 4, 0, 18, 5, 0, glacierBright, MAT.ICE);
  boxVox(g, 17, 4, 11, 18, 5, 11, glacierBright, MAT.ICE);
  // Raised riveted bronze corner studs (2x2 clean facets)
  for (const rx of [14, 20]) {
    for (const ry of [2, 6]) {
      boxVox(g, rx, ry, 1, rx + 1, ry + 1, 1, bronzeBright, MAT.BRASS);
      boxVox(g, rx, ry, 10, rx + 1, ry + 1, 10, bronzeBright, MAT.BRASS);
    }
  }
  boxVox(g, 15, 8, 3, 20, 10, 8, ironEdge, MAT.IRON);

  // 2. Dark Leather-Wrapped War Grip with Iron Straps (y = 10..21)
  sculptHelicalGrip(g, cx, cz, 10, 21, 2.2, 2.05, {
    baseFn: leatherDark,
    wrapFn: ironEdge,
    trimFn: bronzeRivet,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.IRON,
    trimMat: MAT.BRASS,
    pitch: 3.3,
    swell: 0.35,
  });

  // 3. Plush Layered Wolf-Fur Grip Collar under guard (y = 19..25, organic polar tufts — zero checkerboard!)
  for (let y = 19; y <= 25; y += 1) {
    const profile = y === 21 || y === 22 || y === 23 ? 1.55 : y === 20 || y === 24 ? 1.1 : 0.55;
    for (let z = 1; z <= 10; z += 1) {
      for (let x = 12; x <= 23; x += 1) {
        const dx = (x - cx) / (3.4 + profile);
        const dz = (z - cz) / (3.0 + profile * 0.65);
        const ang = Math.atan2(dz, dx);
        const tuft = Math.sin(ang * 5.0 + y * 0.85) * 0.16 + Math.cos(ang * 3.0 - y * 0.5) * 0.08;
        if (dx * dx + dz * dz <= 1.0 + tuft) {
          const isOuterCrown = dx * dx + dz * dz >= 0.42 || y === 19 || y === 24;
          const isSilverStreak = isOuterCrown && Math.sin(ang * 6.0 + y * 0.55) > -0.15;
          setVox(g, x, y, z, isSilverStreak ? wolfFurLight(x, y, z) : wolfFurMid(x, y, z), MAT.LEATHER);
        }
      }
    }
  }

  // 4. Upturned Dark-Iron Antler Quillons (y = 23..40, locking x = 0..35 & z = 0..11!)
  for (const dir of [-1, 1]) {
    const x0 = dir < 0 ? 12 : 22;
    const x1 = dir < 0 ? 7 : 27;
    const x2 = dir < 0 ? 3 : 31;
    const xTip = dir < 0 ? 0 : 34;

    // Sweeping dark-iron main antler beam
    line2Vox(g, [x0, 26, 5], [x1, 27, 5], darkIron, MAT.IRON);
    line2Vox(g, [x1, 27, 5], [x2, 31, 5], ironEdge, MAT.IRON);
    line2Vox(g, [x2, 31, 5], [xTip, 37, 5], antlerBone, MAT.BONE);
    // Ivory-bone antler crown tip locking x = 0..1 & x = 34..35 cleanly!
    boxVox(g, xTip, 36, 4, xTip + 1, 39, 7, antlerTip, MAT.BONE);

    // Secondary bifurcated inner antler tine branching cleanly upward
    const bStart = dir < 0 ? 6 : 28;
    const bEnd = dir < 0 ? 8 : 26;
    line2Vox(g, [bStart, 29, 5], [bEnd, 35, 5], antlerBone, MAT.BONE);
    boxVox(g, bEnd, 35, 4, bEnd + 1, 37, 7, antlerTip, MAT.BONE);

    // Decorative lower dark-iron thorn spur
    const sStart = dir < 0 ? 9 : 25;
    boxVox(g, sStart, 24, 4, sStart + 1, 26, 7, ironEdge, MAT.IRON);
    // Bronze binding collar wrapping antler root
    const cX = dir < 0 ? 11 : 23;
    boxVox(g, cX, 25, 3, cX + 1, 28, 8, bronzeRivet, MAT.BRASS);
  }
  // Heavy central northern iron guard block + frosted ice boss (locking z = 0..11!)
  boxVox(g, 12, 24, 2, 23, 29, 9, darkIron, MAT.IRON);
  boxVox(g, 13, 25, 1, 22, 28, 10, ironEdge, MAT.IRON);
  boxVox(g, 15, 25, 0, 20, 28, 1, bronzeRivet, MAT.BRASS);
  boxVox(g, 15, 25, 10, 20, 28, 11, bronzeRivet, MAT.BRASS);
  boxVox(g, 16, 25, 0, 19, 28, 1, glacierIce, MAT.ICE);
  boxVox(g, 16, 25, 10, 19, 28, 11, glacierIce, MAT.ICE);
  boxVox(g, 17, 26, 0, 18, 27, 0, glacierBright, MAT.ICE);
  boxVox(g, 17, 26, 11, 18, 27, 11, glacierBright, MAT.ICE);

  // 5. Broad Northern Steel War-Blade with Glacier-Crystal Ice Fuller Inlays (y = 28..89)
  for (let y = 28; y <= 89; y += 1) {
    let halfW;
    if (y <= 72) {
      const t = (y - 28) / 44;
      halfW = 5.45 - t * 0.65;
    } else {
      const t = (y - 72) / 17;
      halfW = 4.8 * Math.pow(1 - t, 0.90);
    }
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(12, Math.floor(cx - span));
    const x1 = Math.min(23, Math.ceil(cx + span));
    const inRicasso = y <= 33;
    const inFuller = y >= 34 && y <= 69;
    const inIceShard =
      (y >= 36 && y <= 43) ||
      (y >= 46 && y <= 55) ||
      (y >= 58 && y <= 65);

    for (let x = x0; x <= x1; x += 1) {
      const absDx = Math.abs(x - cx);
      const isLeftFacet = x < cx;
      const isCenter = x === 17 || x === 18;
      const isEdge = x === x0 || x === x1;

      if (y >= 84) {
        if (isCenter) {
          boxVox(g, x, y, 5, x, y, 6, edgeBright, MAT.STEEL);
        }
      } else if (inRicasso) {
        const isTrim = y === 33;
        boxVox(
          g,
          x,
          y,
          absDx <= 2.2 ? 3 : 4,
          x,
          y,
          absDx <= 2.2 ? 8 : 7,
          isTrim ? bronzeBright : darkIron(x, y, 5),
          isTrim ? MAT.BRASS : MAT.IRON
        );
      } else if (isEdge && span >= 1) {
        // Frosty razor broadsword cutting edge
        boxVox(g, x, y, 5, x, y, 6, edgeBright, MAT.STEEL);
      } else if (isCenter && inIceShard) {
        // Segmented glacier-crystal ice fuller inlays (even 2x2 aligned!)
        const isCore = (y >= 38 && y <= 41) || (y >= 48 && y <= 53) || (y >= 60 && y <= 63);
        boxVox(g, x, y, 4, x, y, 7, isCore ? glacierBright : glacierIce, MAT.ICE);
      } else if (isCenter && inFuller) {
        boxVox(g, x, y, 4, x, y, 7, darkIron(x, y, 5), MAT.IRON);
      } else if (isCenter) {
        boxVox(
          g,
          x,
          y,
          3,
          x,
          y,
          8,
          isLeftFacet ? steelLight(x, y, 5) : steelDark(x, y, 5),
          MAT.STEEL
        );
      } else {
        // Broad northern steel bevel cheeks flanking fuller
        const zLo = absDx <= 2.6 ? 4 : 5;
        const zHi = absDx <= 2.6 ? 7 : 6;
        boxVox(
          g,
          x,
          y,
          zLo,
          x,
          y,
          zHi,
          isLeftFacet ? steelLight(x, y, 5) : steelDark(x, y, 5),
          MAT.STEEL
        );
      }
    }
  }
  // Smooth even 2x2x2 spatulate broadsword tip lock at y = 88..89
  boxVox(g, 16, 84, 4, 19, 86, 7, steelLight, MAT.STEEL);
  boxVox(g, 17, 86, 5, 18, 89, 6, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [17, 16, 5],
    tipVox: [17, 88, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. swd_copperanvil_runed_shortsword_gladius (commonwealth_copperanvil, vs=0.011m)
//    Occupied bounds: W=28 (0.308m), H=72 (0.792m), D=12 (0.132m)
//    Materials (6 <= 8): forged_metal, iron, brass, fur, timber, emissive_rune
// ============================================================================
function copperanvilRunedShortswordGladius(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.TIMBER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(28, 72, 12, vs, matKeys);
  const cx = 13.5;
  const cz = 5.5;

  const steelLight = pMetal(0xc2ccd6, 0.05);
  const steelDark = pMetal(0x7d8894, 0.06);
  const edgeBright = 0xf0f4f8;
  const darkIron = pMetal(0x363b42, 0.08);
  const bronze = pMetal(0xc68238, 0.07);
  const bronzeDeep = darken(0x7e4d1c, 0.80);
  const bronzeBright = 0xecae5c;
  const leatherRib = pLeather(0x613922, 0.09);
  const leatherGroove = darken(0x381e10, 0.82);
  const oakPommel = woodGrainY(0x704528, 0x3b2212, 0.09);
  const amberRune = 0xff8e24;
  const amberCore = 0xffdb72;

  // 1. Grounded Dwarven Bronze-Capped Hexagonal Pommel (y = 0..9, exact flush y = 0..1!)
  boxVox(g, 10, 0, 3, 17, 1, 8, bronzeDeep, MAT.BRASS);
  boxVox(g, 9, 1, 3, 18, 2, 8, bronze, MAT.BRASS);
  // Stout faceted oak/bronze pommel drum
  for (let y = 2; y <= 7; y += 1) {
    const isBand = y === 2 || y === 7;
    const halfX = y === 4 || y === 5 ? 5.2 : 4.4;
    const halfZ = y === 4 || y === 5 ? 4.2 : 3.5;
    for (let z = 1; z <= 10; z += 1) {
      for (let x = 8; x <= 19; x += 1) {
        if (Math.abs(x - cx) <= halfX && Math.abs(z - cz) <= halfZ &&
            Math.abs(x - cx) / halfX + Math.abs(z - cz) / halfZ <= 1.55) {
          if (isBand || Math.abs(x - cx) >= halfX - 0.9) {
            setVox(g, x, y, z, isBand ? bronzeBright : bronze(x, y, z), MAT.BRASS);
          } else {
            setVox(g, x, y, z, oakPommel(x, y, z), MAT.TIMBER);
          }
        }
      }
    }
  }
  // Twin glowing amber anvil-sigil pommel bosses locking z = 0..11!
  boxVox(g, 11, 3, 1, 16, 6, 10, bronze, MAT.BRASS);
  boxVox(g, 12, 4, 0, 15, 5, 1, amberRune, MAT.EMISSIVE);
  boxVox(g, 12, 4, 10, 15, 5, 11, amberRune, MAT.EMISSIVE);
  boxVox(g, 13, 4, 0, 14, 5, 0, amberCore, MAT.EMISSIVE);
  boxVox(g, 13, 4, 11, 14, 5, 11, amberCore, MAT.EMISSIVE);
  // Bronze lower cap collar joining pommel to grip
  boxVox(g, 10, 7, 3, 17, 9, 8, bronzeDeep, MAT.BRASS);
  boxVox(g, 11, 8, 2, 16, 9, 9, bronzeBright, MAT.BRASS);

  // 2. Leather-Ribbed Finger-Grooved Gladius Hilt (y = 9..21)
  for (let y = 9; y <= 21; y += 1) {
    if (y === 9 || y === 21) {
      discVox(g, cx, y, cz, 2.9, 2.6, bronzeBright, MAT.BRASS);
      continue;
    }
    const isRing = y === 12 || y === 15 || y === 18;
    const isGroove = y === 11 || y === 14 || y === 17 || y === 20;
    const rx = isRing ? 2.55 : isGroove ? 1.85 : 2.35;
    const rz = isRing ? 2.35 : isGroove ? 1.75 : 2.15;
    discVox(
      g,
      cx,
      y,
      cz,
      rx,
      rz,
      isRing ? bronze : isGroove ? leatherGroove : leatherRib,
      isRing ? MAT.BRASS : MAT.LEATHER
    );
  }

  // 3. Geometric Hammered-Bronze Dwarven Guard (y = 20..28, locking x = 0..27 & z = 0..11!)
  //    Architectural chamfered anvil-wing silhouette unique to Copperanvil dwarves!
  boxVox(g, 3, 22, 3, 24, 26, 8, bronze, MAT.BRASS);
  boxVox(g, 1, 23, 3, 26, 25, 8, bronzeBright, MAT.BRASS);
  // Beveled octagonal anvil-wing end caps locking x = 0..1 and x = 26..27
  boxVox(g, 0, 23, 3, 3, 26, 8, bronzeDeep, MAT.BRASS);
  boxVox(g, 24, 23, 3, 27, 26, 8, bronzeDeep, MAT.BRASS);
  boxVox(g, 1, 22, 2, 3, 27, 9, bronze, MAT.BRASS);
  boxVox(g, 24, 22, 2, 26, 27, 9, bronze, MAT.BRASS);
  boxVox(g, 0, 24, 4, 1, 25, 7, bronzeBright, MAT.BRASS);
  boxVox(g, 26, 24, 4, 27, 25, 7, bronzeBright, MAT.BRASS);
  // Upper & lower geometric stepped iron chevron collar bands
  boxVox(g, 7, 20, 2, 20, 28, 9, darkIron, MAT.IRON);
  boxVox(g, 8, 21, 1, 19, 27, 10, bronze, MAT.BRASS);
  boxVox(g, 10, 22, 0, 17, 26, 11, bronzeBright, MAT.BRASS);
  // Twin recessed geometric bronze-framed rune studs (2x2x2 even-aligned for symmetric LOD1 survival on +Z & -Z!)
  boxVox(g, 12, 22, 0, 15, 25, 1, amberRune, MAT.EMISSIVE);
  boxVox(g, 12, 22, 10, 15, 25, 11, amberRune, MAT.EMISSIVE);
  boxVox(g, 13, 23, 0, 14, 24, 1, amberCore, MAT.EMISSIVE);
  boxVox(g, 13, 23, 10, 14, 24, 11, amberCore, MAT.EMISSIVE);
  // Flanking dark-iron geometric notch accents for crisp dwarven craft read
  boxVox(g, 5, 23, 3, 6, 25, 8, darkIron, MAT.IRON);
  boxVox(g, 21, 23, 3, 22, 25, 8, darkIron, MAT.IRON);

  // 4. Stout Leaf-Bladed Forged Gladius Blade with Blazing Amber Runic Fuller (y = 27..71)
  for (let y = 27; y <= 71; y += 1) {
    let halfW;
    if (y <= 34) {
      // Narrow waist just above guard
      const t = (y - 27) / 7;
      halfW = 4.6 - t * 0.7;
    } else if (y <= 51) {
      // Iconic xiphos/gladius swelling leaf belly!
      const t = (y - 34) / 17;
      halfW = 3.9 + Math.sin(t * Math.PI * 0.5) * 1.9;
    } else {
      // Stout broad armor-piercing gladius point
      const t = (y - 51) / 20;
      halfW = 5.8 * Math.pow(1 - t, 0.92);
    }
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(7, Math.floor(cx - span));
    const x1 = Math.min(20, Math.ceil(cx + span));
    const inRunicZone = y >= 32 && y <= 55;
    const isRuneGlyph =
      (y >= 34 && y <= 37) ||
      (y >= 40 && y <= 43) ||
      (y >= 46 && y <= 49) ||
      (y >= 52 && y <= 53);

    for (let x = x0; x <= x1; x += 1) {
      const absDx = Math.abs(x - cx);
      const isLeftFacet = x < cx;
      const isCenter = x === 13 || x === 14;
      const isEdge = x === x0 || x === x1;

      if (y >= 67) {
        if (isCenter) {
          boxVox(g, x, y, 5, x, y, 6, edgeBright, MAT.STEEL);
        }
      } else if (y <= 29) {
        // Hammered bronze ricasso collar embracing leaf-blade waist
        boxVox(g, x, y, 3, x, y, 8, y === 29 ? bronzeBright : bronze(x, y, 5), MAT.BRASS);
      } else if (isEdge && span >= 1) {
        // Broad gleaming leaf-blade cutting bevels
        boxVox(g, x, y, 5, x, y, 6, edgeBright, MAT.STEEL);
      } else if (isCenter && inRunicZone && isRuneGlyph) {
        // Even 2x2 aligned blazing amber dwarven runic fuller sigils!
        const isHotCore = y === 35 || y === 36 || y === 41 || y === 42 || y === 47 || y === 48;
        boxVox(g, x, y, 4, x, y, 7, isHotCore ? amberCore : amberRune, MAT.EMISSIVE);
      } else if (isCenter && inRunicZone) {
        // Deep blackened forge-iron fuller channel framing glowing sigils
        boxVox(g, x, y, 4, x, y, 7, darkIron(x, y, 5), MAT.IRON);
      } else if (isCenter) {
        boxVox(
          g,
          x,
          y,
          3,
          x,
          y,
          8,
          isLeftFacet ? steelLight(x, y, 5) : steelDark(x, y, 5),
          MAT.STEEL
        );
      } else {
        const zLo = absDx <= 2.4 ? 4 : 5;
        const zHi = absDx <= 2.4 ? 7 : 6;
        boxVox(
          g,
          x,
          y,
          zLo,
          x,
          y,
          zHi,
          isLeftFacet ? steelLight(x, y, 5) : steelDark(x, y, 5),
          MAT.STEEL
        );
      }
    }
  }
  // Exact even 2x2x2 leaf-point lock at y = 70..71
  boxVox(g, 13, 68, 4, 14, 69, 7, steelLight, MAT.STEEL);
  boxVox(g, 13, 70, 5, 14, 71, 6, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [13, 15, 5],
    tipVox: [13, 70, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const STRAIGHT_BLADE_BUILDERS = Object.freeze({
  swd_morningstar_dawnbreaker_arming_sword: morningstarDawnbreakerArmingSword,
  swd_ironthorn_frostbite_broadsword: ironthornFrostbiteBroadsword,
  swd_copperanvil_runed_shortsword_gladius: copperanvilRunedShortswordGladius,
});
