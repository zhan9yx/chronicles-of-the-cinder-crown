/**
 * @file src/content/packs/weapons_tools/regional_longswords_sabers_and_rapiers/curvedAndThrustingBlades.js
 * Museum-grade procedural micro-voxel builders for 3 regional 1H curved & thrusting swords:
 *   4. swd_sunspire_crescent_shamshir_saber  (sunspire_sultanate, deeply curved desert shamshir)
 *   5. swd_silverwoods_moonleaf_estoc_rapier (concord_emerald_bough, swept-hilt leaf-scroll rapier)
 *   6. swd_greyharbor_admiral_basket_cutlass (kingdom_greyharbor_south, brass basket hanger cutlass)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with symmetric 2x2x2 boundary locks for 0.00% LOD0->LOD1 bounds drift
 * - Grounded minY === 0 with strictly 6-connected anatomy (rawPruned === 0 at LOD0 & LOD1)
 * - 2x2 shoulder bridges on swept-hilt & basket guards so pierced loops survive LOD1 unbroken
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
  mixShade,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';
import { line2Vox, sculptHelicalGrip, woodGrainY } from './straightBlades.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

/**
 * Watered Damascus steel banding painter for curved saber blades.
 */
function damascusSteel(baseHex, brightHex, darkHex) {
  const f = pMetal(baseHex, 0.05);
  return (x, y, z) => {
    const ripple = Math.sin(y * 0.42 + Math.sin(x * 0.72) * 2.0 + z * 0.35) * 0.5 + 0.5;
    const c = f(x, y, z);
    if (ripple > 0.72) return mixShade(c, brightHex, (ripple - 0.72) * 1.15);
    if (ripple < 0.25) return mixShade(c, darkHex, (0.25 - ripple) * 0.90);
    return c;
  };
}

/**
 * Evaluates a cubic Bezier point `[x, y]` for sweeping crescent saber & cutlass curves.
 */
function cubic2D(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const u2 = u * u;
  const u3 = u2 * u;
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    u3 * p0[0] + 3 * u2 * t * p1[0] + 3 * u * t2 * p2[0] + t3 * p3[0],
    u3 * p0[1] + 3 * u2 * t * p1[1] + 3 * u * t2 * p2[1] + t3 * p3[1],
  ];
}

// ============================================================================
// 4. swd_sunspire_crescent_shamshir_saber (sunspire_sultanate, vs=0.011m)
//    Occupied bounds: W=44 (0.484m), H=92 (1.012m), D=12 (0.132m)
//    Materials (6 <= 8): forged_metal, iron, brass, glaze, timber, emissive_rune
// ============================================================================
function sunspireCrescentShamshirSaber(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.TIMBER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(44, 92, 12, vs, matKeys);
  const cz = 5.5;

  const saberSteel = damascusSteel(0xc4d0dc, 0xf2f7fc, 0x6a7a8c);
  const edgeBright = 0xf6faff;
  const fullerIron = pMetal(0x2e3b4a, 0.08);
  const gold = pMetal(0xdba834, 0.07);
  const goldDeep = darken(0x986a18, 0.80);
  const goldBright = 0xfbe282;
  const turquoise = pGlaze(0x149fb2, 0.07);
  const turquoiseBright = 0x5beaf8;
  const ebonyWood = woodGrainY(0x3a2016, 0x1c0d08, 0.09);
  const topazGlow = 0xffb82c;
  const topazCore = 0xfff096;

  // 1. Curved Turquoise-Enamel Pistol-Grip Pommel & Ebony Hilt (y = 0..24)
  //    Locks x = 0..1 at the swept curved pommel beak!
  const gripCenter = (t) => {
    // t=0 at pommel bottom (y=2), t=1 at guard junction (y=24)
    const x = 4.5 + Math.pow(t, 0.72) * 8.0;
    return x;
  };
  for (let y = 0; y <= 24; y += 1) {
    const t = Math.max(0, Math.min(1, (y - 2) / 22));
    const gx = gripCenter(t);
    const isPommel = y <= 7;
    const halfX = isPommel ? 4.2 - Math.abs(y - 3.5) * 0.35 : 2.3 + Math.sin(t * Math.PI) * 0.45;
    const halfZ = isPommel ? 3.5 - Math.abs(y - 3.5) * 0.25 : 2.35;

    const x0 = Math.max(0, Math.round(gx - halfX));
    const x1 = Math.min(17, Math.round(gx + halfX));
    const z0 = Math.max(1, Math.round(cz - halfZ));
    const z1 = Math.min(10, Math.round(cz + halfZ));

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - gx) / Math.max(1, halfX);
        const dz = (z - cz) / Math.max(1, halfZ);
        if (dx * dx + dz * dz > 1.28) continue;

        if (isPommel) {
          const isGoldCap = y <= 1 || y === 7 || z === z0 || z === z1 || x === x0;
          setVox(
            g,
            x,
            y,
            z,
            isGoldCap ? (y <= 1 ? goldDeep : gold(x, y, z)) : turquoise(x, y, z),
            isGoldCap ? MAT.BRASS : MAT.GLAZE
          );
        } else {
          const isGoldStrap = x === x0 || x === x1 || y === 12 || y === 13 || y === 23 || y === 24;
          setVox(
            g,
            x,
            y,
            z,
            isGoldStrap ? goldBright : ebonyWood(x, y, z),
            isGoldStrap ? MAT.BRASS : MAT.TIMBER
          );
        }
      }
    }
  }
  // Exact even 2x2x2 locks on pommel foot (y=0..1) and curved beak (x=0..1)
  boxVox(g, 0, 2, 3, 2, 5, 8, gold, MAT.BRASS);
  boxVox(g, 0, 2, 4, 1, 5, 7, turquoiseBright, MAT.GLAZE);
  boxVox(g, 2, 0, 3, 7, 1, 8, goldDeep, MAT.BRASS);
  // Bright turquoise cabochon medallion on both faces of the pistol-grip pommel
  boxVox(g, 3, 2, 1, 6, 5, 2, turquoise, MAT.GLAZE);
  boxVox(g, 3, 2, 9, 6, 5, 10, turquoise, MAT.GLAZE);
  boxVox(g, 4, 3, 1, 5, 4, 1, turquoiseBright, MAT.GLAZE);
  boxVox(g, 4, 3, 10, 5, 4, 10, turquoiseBright, MAT.GLAZE);

  // 2. Sweeping Brass S-Quillon Guard (y = 18..34, locking z = 0..11!)
  //    Rear quillon sweeps sharply downward (-X, -Y); front sweeps boldly upward (+X, +Y)
  line2Vox(g, [10, 24, 5], [5, 23, 5], gold, MAT.BRASS);
  line2Vox(g, [5, 23, 5], [2, 19, 5], goldBright, MAT.BRASS);
  boxVox(g, 1, 18, 4, 3, 20, 7, gold, MAT.BRASS);
  boxVox(g, 1, 18, 5, 2, 19, 6, turquoiseBright, MAT.GLAZE);

  line2Vox(g, [15, 24, 5], [21, 26, 5], gold, MAT.BRASS);
  line2Vox(g, [21, 26, 5], [24, 30, 5], goldBright, MAT.BRASS);
  boxVox(g, 23, 29, 4, 25, 32, 7, gold, MAT.BRASS);
  boxVox(g, 24, 30, 5, 25, 31, 6, turquoiseBright, MAT.GLAZE);

  // Central gilded brass langet & turquoise bezel locking z = 0..11 (2-vox Z aligned for symmetric LOD1)
  boxVox(g, 9, 22, 2, 17, 29, 9, gold, MAT.BRASS);
  boxVox(g, 10, 23, 1, 16, 28, 10, goldDeep, MAT.BRASS);
  boxVox(g, 11, 24, 0, 15, 27, 1, goldBright, MAT.BRASS);
  boxVox(g, 11, 24, 10, 15, 27, 11, goldBright, MAT.BRASS);
  boxVox(g, 12, 24, 0, 14, 27, 1, turquoise, MAT.GLAZE);
  boxVox(g, 12, 24, 10, 14, 27, 11, turquoise, MAT.GLAZE);
  boxVox(g, 12, 25, 0, 14, 26, 0, turquoiseBright, MAT.GLAZE);
  boxVox(g, 12, 25, 11, 14, 26, 11, turquoiseBright, MAT.GLAZE);

  // 3. Deeply Curved Gilded-Spine Shamshir Blade (y = 24..91, curving to x = 42..43!)
  const p0 = [13.0, 24];
  const p1 = [11.5, 48];
  const p2 = [21.0, 72];
  const p3 = [41.5, 89.5];

  const samples = 240;
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const [bx, by] = cubic2D(p0, p1, p2, p3, t);
    const [bx2, by2] = cubic2D(p0, p1, p2, p3, Math.min(1, t + 0.008));
    const tx = bx2 - bx;
    const ty = by2 - by;
    const tLen = Math.hypot(tx, ty) || 1;
    // Normal pointing from concave gilded dorsal spine (-1) to convex razor front edge (+1)
    const nx = ty / tLen;
    const ny = -tx / tLen;

    const halfW = t < 0.78
      ? 4.1 - t * 0.80
      : Math.max(0.5, 3.3 * (1 - (t - 0.78) / 0.22 * 0.86));

    const steps = Math.max(1, Math.ceil(halfW * 2.5));
    for (let s = -steps; s <= steps; s += 1) {
      const frac = s / steps; // -1 = dorsal gilded spine, +1 = convex razor edge
      const px = Math.round(bx + nx * frac * halfW);
      const py = Math.round(by + ny * frac * halfW);
      if (px < 0 || px >= 44 || py < 24 || py >= 92) continue;

      if (t >= 0.90) {
        boxVox(g, px, py, 5, px, py, 6, edgeBright, MAT.STEEL);
      } else if (frac <= -0.58) {
        // Thick ornate gilded brass dorsal spine running the full sweep of the saber!
        boxVox(g, px, py, 4, px, py, 7, t < 0.45 ? goldBright : gold(px, py, 5), MAT.BRASS);
      } else if (frac >= 0.72) {
        // Razor luminous convex curved cutting edge
        boxVox(g, px, py, 5, px, py, 6, edgeBright, MAT.STEEL);
      } else if (frac > -0.42 && frac < 0.10 && t >= 0.16 && t <= 0.60) {
        // Continuous blued-iron curved fuller band (tapered off cleanly before thin tip to avoid LOD1 dots)
        boxVox(g, px, py, 4, px, py, 7, fullerIron(px, py, 5), MAT.IRON);
      } else {
        boxVox(g, px, py, 4, px, py, 7, saberSteel(px, py, 5), MAT.STEEL);
      }
    }
  }
  // Radiant Topaz Solar-Rune inlay near ricasso (y = 31..38, even 2x2x2 aligned!)
  boxVox(g, 11, 30, 3, 16, 37, 8, gold, MAT.BRASS);
  boxVox(g, 12, 32, 3, 15, 35, 8, topazGlow, MAT.EMISSIVE);
  boxVox(g, 12, 32, 2, 15, 35, 9, topazGlow, MAT.EMISSIVE);
  boxVox(g, 13, 33, 2, 14, 34, 9, topazCore, MAT.EMISSIVE);
  // Subtle turquoise ricasso collar frame just beneath solar rune
  boxVox(g, 10, 28, 3, 16, 30, 8, turquoise, MAT.GLAZE);
  boxVox(g, 10, 29, 3, 16, 29, 8, goldBright, MAT.BRASS);

  // Sleek curved crescent tip lock at x = 42..43, y = 90..91
  boxVox(g, 40, 88, 5, 42, 90, 6, saberSteel, MAT.STEEL);
  boxVox(g, 42, 90, 5, 43, 91, 6, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [10, 14, 5],
    tipVox: [42, 90, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. swd_silverwoods_moonleaf_estoc_rapier (concord_emerald_bough, vs=0.011m)
//    Occupied bounds: W=28 (0.308m), H=106 (1.166m), D=16 (0.176m)
//    Materials (6 <= 8): forged_metal, brass, fur, glaze, silk, emissive_rune
// ============================================================================
function silverwoodsMoonleafEstocRapier(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(28, 106, 16, vs, matKeys);
  const cx = 13.5;
  const cz = 7.5;

  const silverLight = pMetal(0xc4d4e4, 0.04);
  const silverMid = pMetal(0x7c92a8, 0.06);
  const silverEdge = 0xeaf4fe;
  const paleGold = pMetal(0xd4ba60, 0.07);
  const goldBright = 0xf6e290;
  const emeraldLeather = pLeather(0x1a4f34, 0.08);
  const sageSilk = pFabric(0x52c88c, 0.06);
  const emeraldGlaze = pGlaze(0x168a52, 0.07);
  const emeraldBright = 0x4ae092;
  const jadeGlow = 0x1ee074;
  const jadeCore = 0xa8ffd2;

  // 1. Grounded Silver-Claw Pommel Cradling Exposed Glowing Jade Crystal (y = 0..10)
  //    Crystal exposed cleanly on +Z & -Z (z=5..10) so emissive_rune shines at BOTH LOD0 & LOD1!
  boxVox(g, 11, 0, 5, 16, 1, 10, paleGold, MAT.BRASS);
  boxVox(g, 12, 0, 6, 15, 2, 9, emeraldGlaze, MAT.GLAZE);
  boxVox(g, 12, 2, 5, 15, 6, 10, jadeGlow, MAT.EMISSIVE);
  boxVox(g, 13, 3, 4, 14, 5, 11, jadeCore, MAT.EMISSIVE);
  // 2 sculpted pale-silver lateral lotus claws cradling crystal sides (leaving +/-Z jade wide open!)
  boxVox(g, 10, 1, 6, 11, 7, 9, silverLight, MAT.STEEL);
  boxVox(g, 16, 1, 6, 17, 7, 9, silverLight, MAT.STEEL);
  // Upper sculpted collar connecting claws to grip & knuckle-bow anchor
  boxVox(g, 11, 7, 5, 16, 10, 10, paleGold, MAT.BRASS);
  boxVox(g, 12, 8, 5, 15, 9, 10, goldBright, MAT.BRASS);

  // 2. Slender Emerald-Leather & Sage-Silk Wrapped Dueling Grip (y = 10..24)
  sculptHelicalGrip(g, cx, cz, 10, 24, 1.85, 1.85, {
    baseFn: emeraldLeather,
    wrapFn: (x, y, z) => ((y & 2) === 0 ? goldBright : sageSilk(x, y, z)),
    trimFn: silverEdge,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    trimMat: MAT.STEEL,
    pitch: 3.0,
    swell: 0.30,
  });

  // 3. Asymmetric S-Curved Cross-Quillons (y = 22..29, locking x = 0..27!)
  // Left rear quillon sweeps gracefully downward (-X, -Y)
  line2Vox(g, [11, 24, 7], [6, 24, 7], paleGold, MAT.BRASS);
  line2Vox(g, [6, 24, 7], [2, 21, 7], silverLight, MAT.STEEL);
  boxVox(g, 0, 19, 6, 2, 22, 9, silverEdge, MAT.STEEL);
  boxVox(g, 0, 20, 6, 1, 21, 9, goldBright, MAT.BRASS);
  // Right forward quillon sweeps upward (+X, +Y) into knuckle-bow root
  line2Vox(g, [16, 24, 7], [21, 25, 7], paleGold, MAT.BRASS);
  line2Vox(g, [21, 25, 7], [25, 29, 7], silverLight, MAT.STEEL);
  boxVox(g, 25, 28, 6, 27, 31, 9, silverEdge, MAT.STEEL);
  boxVox(g, 26, 29, 6, 27, 30, 9, goldBright, MAT.BRASS);

  // Central elven collar bezel framing ricasso root
  boxVox(g, 11, 23, 5, 16, 28, 10, paleGold, MAT.BRASS);
  boxVox(g, 12, 24, 4, 15, 27, 11, goldBright, MAT.BRASS);

  // 4. 6-Connected Pierced Leaf-Scroll Swept-Hilt Guard (y = 8..39, locking z = 0..15!)
  //    Primary sweeping knuckle-bow curves gracefully from front (+X) around hand to pommel collar (y = 8..10)
  line2Vox(g, [20, 25, 7], [23, 21, 7], paleGold, MAT.BRASS);
  line2Vox(g, [23, 21, 7], [23, 14, 7], silverEdge, MAT.STEEL);
  line2Vox(g, [23, 14, 7], [19, 9, 7], paleGold, MAT.BRASS);
  line2Vox(g, [19, 9, 7], [15, 8, 7], goldBright, MAT.BRASS);
  // Decorative emerald leaf-bud mid-bow accent (2x2x2 solid!)
  boxVox(g, 22, 16, 6, 25, 19, 9, emeraldGlaze, MAT.GLAZE);
  boxVox(g, 24, 17, 6, 25, 18, 9, emeraldBright, MAT.GLAZE);

  // Twin symmetrical swept leaf-scroll side-rings on +Z (z=12..15) and -Z (z=0..3)
  // Built with explicit 2x2 shoulder bridges so LOD1 rawPruned === 0 guaranteed!
  for (const side of [-1, 1]) {
    const zOuter = side < 0 ? 0 : 14;
    const zMid = side < 0 ? 2 : 12;
    const zBridge = side < 0 ? 4 : 10;

    // 2x2 solid lower & upper transverse root bridges from guard bezel out to side ring
    boxVox(g, 12, 24, zBridge, 15, 25, side < 0 ? 5 : 11, paleGold, MAT.BRASS);
    boxVox(g, 12, 24, zMid, 15, 25, side < 0 ? 4 : 12, silverLight, MAT.STEEL);

    // Sweeping leaf-scroll outer oval ring arch (locking z = 0..1 and z = 14..15!)
    line2Vox(g, [12, 24, zMid], [8, 28, zOuter], silverLight, MAT.STEEL);
    line2Vox(g, [8, 28, zOuter], [12, 36, zOuter], silverEdge, MAT.STEEL);
    line2Vox(g, [12, 36, zOuter], [15, 36, zOuter], goldBright, MAT.BRASS);
    line2Vox(g, [15, 36, zOuter], [19, 28, zOuter], silverEdge, MAT.STEEL);
    line2Vox(g, [19, 28, zOuter], [15, 24, zMid], silverLight, MAT.STEEL);

    // Lower forward shoulder return bar locking leaf-scroll into knuckle-bow plane
    line2Vox(g, [12, 24, zOuter], [15, 24, zOuter], paleGold, MAT.BRASS);
    // Upper 2x2 vertical shoulder bridge into ricasso sleeve (prevents any floating arc at LOD1!)
    boxVox(g, 12, 35, zMid, 15, 37, side < 0 ? 6 : 10, paleGold, MAT.BRASS);
    boxVox(g, 12, 34, zOuter, 15, 37, zOuter + 1, goldBright, MAT.BRASS);

    // Twin emerald-glaze leaf buds flanking the upper scroll curve
    boxVox(g, 8, 30, zOuter, 10, 32, zOuter + 1, emeraldGlaze, MAT.GLAZE);
    boxVox(g, 17, 30, zOuter, 19, 32, zOuter + 1, emeraldGlaze, MAT.GLAZE);
    boxVox(g, 9, 31, zOuter, 9, 31, zOuter + 1, emeraldBright, MAT.GLAZE);
    boxVox(g, 18, 31, zOuter, 18, 31, zOuter + 1, emeraldBright, MAT.GLAZE);

    // Inner cross-curl connecting side-ring straight into knuckle-bow forward shoulder
    line2Vox(g, [18, 26, zMid], [22, 24, 7], paleGold, MAT.BRASS);
  }
  // Open daylight windows inside pierced leaf-scroll loops (strictly kept empty!)
  clearBoxVox(g, 11, 27, 2, 16, 33, 4);
  clearBoxVox(g, 11, 27, 11, 16, 33, 13);

  // 5. Sleek Tapered Silver-Steel Estoc Rapier Blade (y = 26..105)
  for (let y = 26; y <= 105; y += 1) {
    let halfW;
    if (y <= 38) {
      // Narrow ornate dueling ricasso protected inside swept hilt
      halfW = 2.6;
    } else if (y <= 82) {
      const t = (y - 38) / 44;
      halfW = 2.4 - t * 0.85;
    } else {
      const t = (y - 82) / 23;
      halfW = 1.55 * (1 - t * 0.45);
    }
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(11, Math.floor(cx - span));
    const x1 = Math.min(16, Math.ceil(cx + span));
    const inRicasso = y <= 38;
    const inEmeraldSpine = y >= 40 && y <= 58;

    for (let x = x0; x <= x1; x += 1) {
      const isCenter = x === 13 || x === 14;
      const isLeftFacet = x < cx;

      if (y >= 98) {
        if (isCenter) {
          boxVox(g, x, y, 7, x, y, 8, silverEdge, MAT.STEEL);
        }
      } else if (inRicasso) {
        const isTrim = y === 38;
        boxVox(
          g,
          x,
          y,
          isCenter ? 5 : 6,
          x,
          y,
          isCenter ? 10 : 9,
          isTrim ? goldBright : isCenter ? paleGold(x, y, 7) : silverMid(x, y, 7),
          isTrim || isCenter ? MAT.BRASS : MAT.STEEL
        );
      } else if (isCenter && inEmeraldSpine && (y % 6 < 4)) {
        // Delicate emerald enamel ridge accent along lower blade third
        boxVox(g, x, y, 6, x, y, 9, emeraldGlaze(x, y, 7), MAT.GLAZE);
      } else if (isCenter) {
        // Sharp raised triangular/hexagonal estoc central spine ridge
        boxVox(
          g,
          x,
          y,
          6,
          x,
          y,
          9,
          isLeftFacet ? silverLight(x, y, 7) : silverMid(x, y, 7),
          MAT.STEEL
        );
      } else {
        boxVox(g, x, y, 7, x, y, 8, silverEdge, MAT.STEEL);
      }
    }
  }
  // Exact even 2x2x2 estoc needle tip lock at y = 104..105
  boxVox(g, 13, 102, 6, 14, 103, 9, silverLight, MAT.STEEL);
  boxVox(g, 13, 104, 7, 14, 105, 8, silverEdge, MAT.STEEL);

  return {
    grid: g,
    gripVox: [13, 17, 7],
    tipVox: [13, 104, 7],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. swd_greyharbor_admiral_basket_cutlass (kingdom_greyharbor_south, vs=0.011m)
//    Occupied bounds: W=34 (0.374m), H=82 (0.902m), D=16 (0.176m)
//    Materials (6 <= 8): forged_metal, iron, brass, timber, glaze, silk
// ============================================================================
function greyharborAdmiralBasketCutlass(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.GLAZE,
    MAT.SILK,
  ];
  const g = createScopedGrid(34, 82, 16, vs, matKeys);
  const hx = 11.5;
  const cz = 7.5;

  const steelLight = pMetal(0xd0deec, 0.05);
  const steelDark = pMetal(0x889cb0, 0.06);
  const edgeBright = 0xf4f9fe;
  const bluedIron = pMetal(0x273649, 0.08);
  const brass = pMetal(0xd2a03c, 0.07);
  const brassDeep = darken(0x8c641c, 0.80);
  const brassBright = 0xf6db7c;
  const walnut = woodGrainY(0x5e361e, 0x2d170b, 0.09);
  const navyGlaze = pGlaze(0x163d7a, 0.07);
  const navyBright = 0x3b78ca;
  const navySilk = pFabric(0x1f4c92, 0.07);

  // 1. Grounded Capstan Brass Pommel Cap (y = 0..7, exact flush y = 0..1 base!)
  boxVox(g, 8, 0, 4, 15, 1, 11, brassDeep, MAT.BRASS);
  boxVox(g, 7, 1, 4, 16, 4, 11, brass, MAT.BRASS);
  boxVox(g, 8, 2, 3, 15, 5, 12, brassBright, MAT.BRASS);
  boxVox(g, 9, 5, 5, 14, 7, 10, brassDeep, MAT.BRASS);
  // Subtle ribbed nautical capstan stud at bottom center
  boxVox(g, 10, 0, 6, 13, 1, 9, brassBright, MAT.BRASS);

  // 2. Ribbed Dark-Walnut Captain's Grip with Twisted Brass Wire (y = 7..23)
  for (let y = 7; y <= 23; y += 1) {
    if (y === 7 || y === 23) {
      discVox(g, hx, y, cz, 2.8, 2.6, brassBright, MAT.BRASS);
      continue;
    }
    const isWire = y % 3 === 1;
    const swell = Math.sin(((y - 7) / 16) * Math.PI) * 0.45;
    const rx = (isWire ? 2.15 : 2.55) + swell;
    const rz = (isWire ? 1.95 : 2.30) + swell * 0.8;
    discVox(
      g,
      hx,
      y,
      cz,
      rx,
      rz,
      isWire ? brassBright : walnut,
      isWire ? MAT.BRASS : MAT.TIMBER
    );
  }

  // 3. Navy-Silk Officer's Sword-Knot Loop draping off left pommel (-X, locking x = 0..1!)
  line2Vox(g, [7, 3, 7], [2, 6, 7], navySilk, MAT.SILK);
  line2Vox(g, [2, 6, 7], [1, 11, 7], brassBright, MAT.BRASS);
  line2Vox(g, [1, 11, 7], [2, 16, 7], navySilk, MAT.SILK);
  line2Vox(g, [2, 16, 7], [8, 17, 7], navySilk, MAT.SILK);
  // Hanging braided gold-and-navy bullion tassel hanging cleanly under rear loop
  boxVox(g, 0, 9, 6, 2, 12, 9, brassBright, MAT.BRASS);
  boxVox(g, 0, 6, 6, 2, 9, 9, navySilk, MAT.SILK);
  boxVox(g, 1, 5, 5, 2, 7, 10, navyBright, MAT.GLAZE);

  // 4. 6-Connected Pierced Brass Basket-Guard Knuckle-Bow (y = 3..30, locking z = 0..15!)
  // Rear quillon lip curving downward behind hand
  boxVox(g, 5, 22, 5, 9, 25, 10, brass, MAT.BRASS);
  boxVox(g, 4, 20, 6, 6, 23, 9, brassBright, MAT.BRASS);
  // Central brass guard plate anchoring blade base
  boxVox(g, 7, 22, 3, 18, 26, 12, brass, MAT.BRASS);
  boxVox(g, 8, 23, 2, 17, 25, 13, brassBright, MAT.BRASS);

  // Bold sweeping front brass knuckle-bow wrapping all the way down to pommel!
  line2Vox(g, [17, 24, 7], [22, 20, 7], brassBright, MAT.BRASS);
  line2Vox(g, [22, 20, 7], [23, 13, 7], brass, MAT.BRASS);
  line2Vox(g, [23, 13, 7], [20, 6, 7], brassBright, MAT.BRASS);
  line2Vox(g, [20, 6, 7], [15, 3, 7], brassDeep, MAT.BRASS);

  // Twin symmetrical pierced 3D brass side basket cages on +Z (z=13..15) and -Z (z=0..2)!
  // Built with explicit 2x2 vertical ribs & transverse shoulder bridges for zero LOD1 pruning!
  for (const side of [-1, 1]) {
    const zOuter = side < 0 ? 0 : 14;
    const zMid = side < 0 ? 2 : 12;
    const zIn = side < 0 ? 4 : 10;

    // Upper & lower horizontal basket hoops
    line2Vox(g, [10, 23, zIn], [13, 23, zOuter], brassBright, MAT.BRASS);
    line2Vox(g, [13, 23, zOuter], [20, 20, zMid], brass, MAT.BRASS);
    line2Vox(g, [20, 20, zMid], [22, 19, 7], brassBright, MAT.BRASS);

    line2Vox(g, [12, 5, zIn], [15, 6, zOuter], brassDeep, MAT.BRASS);
    line2Vox(g, [15, 6, zOuter], [20, 7, zMid], brass, MAT.BRASS);

    // Mid-height horizontal latitude basket bar
    line2Vox(g, [12, 14, zOuter], [22, 14, 7], brassBright, MAT.BRASS);
    boxVox(g, 11, 13, zIn, 14, 15, side < 0 ? 5 : 11, brass, MAT.BRASS);

    // 2 vertical pierced brass meridian cage ribs framing wide daylight windows
    line2Vox(g, [14, 23, zOuter], [15, 6, zOuter], brass, MAT.BRASS);
    line2Vox(g, [19, 20, zMid], [19, 7, zMid], brassBright, MAT.BRASS);

    // Navy-Enamel Anchor Boss medallion centered on outer basket face (even-aligned 2-vox Z for crisp LOD1!)
    boxVox(g, 12, 11, zOuter, 17, 17, zOuter + 1, brassBright, MAT.BRASS);
    boxVox(g, 12, 12, zOuter, 17, 16, zOuter + 1, navyGlaze, MAT.GLAZE);
    // Clean brass fouled-anchor relief inside navy enamel bezel (2-vox Z so anchor reads cleanly at LOD1!)
    boxVox(g, 14, 12, zOuter, 15, 16, zOuter + 1, brassBright, MAT.BRASS); // anchor shank
    boxVox(g, 12, 15, zOuter, 17, 15, zOuter + 1, brassBright, MAT.BRASS); // top crossbar
    boxVox(g, 12, 12, zOuter, 13, 14, zOuter + 1, navyBright, MAT.GLAZE);  // left enamel flank
    boxVox(g, 16, 12, zOuter, 17, 14, zOuter + 1, navyBright, MAT.GLAZE);  // right enamel flank
    boxVox(g, 13, 12, zOuter, 16, 12, zOuter + 1, brassBright, MAT.BRASS); // lower crown fluke
    // Solid bridge anchoring navy boss squarely into meridian rib
    boxVox(g, 13, 13, zMid, 16, 15, side < 0 ? 3 : 13, brass, MAT.BRASS);
  }
  // Also place a proud navy-enamel boss on the front convex knuckle-bow crest (+X)
  boxVox(g, 22, 12, 5, 24, 16, 10, brassBright, MAT.BRASS);
  boxVox(g, 24, 13, 6, 24, 15, 9, navyBright, MAT.GLAZE);

  // Carve clear daylight apertures inside side basket cage
  clearBoxVox(g, 16, 16, 2, 18, 19, 4);
  clearBoxVox(g, 16, 16, 11, 18, 19, 13);
  clearBoxVox(g, 16, 8, 2, 18, 11, 4);
  clearBoxVox(g, 16, 8, 11, 18, 11, 13);

  // 5. Broad Curved Maritime Clip-Point Hanger Blade (y = 24..81, locking x = 32..33!)
  const p0 = [12.0, 24];
  const p1 = [13.5, 44];
  const p2 = [19.5, 63];
  const p3 = [30.5, 79.5];

  const samples = 210;
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const [bx, by] = cubic2D(p0, p1, p2, p3, t);
    const [bx2, by2] = cubic2D(p0, p1, p2, p3, Math.min(1, t + 0.009));
    const tx = bx2 - bx;
    const ty = by2 - by;
    const tLen = Math.hypot(tx, ty) || 1;
    // Normal pointing from concave blued spine (-1) to convex razor belly (+1)
    const nx = ty / tLen;
    const ny = -tx / tLen;

    // Characteristic broad cutlass hanger belly flaring widest near t=0.68 before clip point!
    let halfW;
    if (t < 0.72) {
      halfW = 4.1 + Math.sin((t / 0.72) * Math.PI * 0.65) * 1.35;
    } else {
      halfW = Math.max(0.55, 5.2 * Math.pow(1 - (t - 0.72) / 0.28, 0.85));
    }

    const steps = Math.max(1, Math.ceil(halfW * 2.5));
    for (let s = -steps; s <= steps; s += 1) {
      const frac = s / steps;
      const px = Math.round(bx + nx * frac * halfW);
      const py = Math.round(by + ny * frac * halfW);
      if (px < 0 || px >= 34 || py < 24 || py >= 82) continue;

      if (t >= 0.89) {
        boxVox(g, px, py, 7, px, py, 8, edgeBright, MAT.STEEL);
      } else if (frac <= -0.56) {
        // Thick reinforced blued-iron hanger back spine sweeping cleanly with zero LOD1 dots
        boxVox(g, px, py, 6, px, py, 9, bluedIron(px, py, 7), MAT.IRON);
      } else if (frac >= 0.72) {
        // Bright gleaming curved boarding cutting edge
        boxVox(g, px, py, 7, px, py, 8, edgeBright, MAT.STEEL);
      } else if (frac > -0.46 && frac < -0.18 && t >= 0.14 && t <= 0.62) {
        // Seamless blued-steel dorsal fuller adjacent to spine
        boxVox(g, px, py, 6, px, py, 9, bluedIron(px, py, 7), MAT.IRON);
      } else {
        const isTop = frac < 0.18;
        boxVox(
          g,
          px,
          py,
          6,
          px,
          py,
          9,
          isTop ? steelDark(px, py, 7) : steelLight(px, py, 7),
          MAT.STEEL
        );
      }
    }
  }
  // Ornate naval brass blade collar embracing base
  boxVox(g, 8, 25, 5, 17, 27, 10, brassBright, MAT.BRASS);
  // Sleek clip-point tip lock at x = 32..33, y = 80..81
  boxVox(g, 30, 78, 7, 32, 80, 8, steelLight, MAT.STEEL);
  boxVox(g, 32, 80, 7, 33, 81, 8, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [11, 15, 7],
    tipVox: [32, 80, 7],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const CURVED_AND_THRUSTING_BLADE_BUILDERS = Object.freeze({
  swd_sunspire_crescent_shamshir_saber: sunspireCrescentShamshirSaber,
  swd_silverwoods_moonleaf_estoc_rapier: silverwoodsMoonleafEstocRapier,
  swd_greyharbor_admiral_basket_cutlass: greyharborAdmiralBasketCutlass,
});
