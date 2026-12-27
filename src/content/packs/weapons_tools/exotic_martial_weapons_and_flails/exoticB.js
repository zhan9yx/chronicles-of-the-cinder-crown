/**
 * @file src/content/packs/weapons_tools/exotic_martial_weapons_and_flails/exoticB.js
 * Museum-grade procedural micro-voxel builders for Exotic Martial Weapons 4 to 6:
 *   4. wpn_emerald_moonleaf_war_chakram (Elven pierced crescent-ring chakram w/ jade emissive gems)
 *   5. wpn_sunspire_gilded_katar_blade  (Desert sultanate H-frame push-dagger w/ damask fuller blade)
 *   6. wpn_deepwell_amethyst_runeblade  (Subterranean obsidian-iron longsword w/ violet rune core)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with symmetric 2-vox boundary locks for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with >= 2-vox thick base contact, 2-vox guards & pierced arcs
 * - Emissive rune inlays aligned on even 2x2x2 cells for guaranteed LOD1 survival
 * - Remember MAT.CHITIN maps to canonical 'scale' in sculptHelpers.js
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
  pFabric,
  pGlaze,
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

/**
 * Stamps a strictly 6-connected 2x2x2-thick line between integer coordinates `a` and `b`.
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
 * Watered Damascus steel banding painter for the sultanate katar blade.
 */
function damascusSteel(baseHex, brightHex, darkHex) {
  const f = pMetal(baseHex, 0.05);
  return (x, y, z) => {
    const ripple = Math.sin(y * 0.42 + Math.sin(x * 0.65) * 2.2 + z * 0.35) * 0.5 + 0.5;
    const c = f(x, y, z);
    if (ripple > 0.72) return mixShade(c, brightHex, (ripple - 0.72) * 1.15);
    if (ripple < 0.24) return mixShade(c, darkHex, (0.24 - ripple) * 0.92);
    return c;
  };
}

/**
 * Volcanic obsidian-iron faceted painter with deep plum-indigo sheen.
 */
function obsidianSteel(baseHex, sheenHex, deepHex) {
  const f = pScale(baseHex, 0.07);
  return (x, y, z) => {
    const band = Math.sin(y * 0.26 + Math.abs(x - 16.5) * 0.95) * 0.5 + 0.5;
    const c = f(x, y, z);
    if (band > 0.76) return mixShade(c, sheenHex, 0.42);
    if (band < 0.22) return mixShade(c, deepHex, 0.35);
    return c;
  };
}

// ============================================================================
// 4. wpn_emerald_moonleaf_war_chakram (concord_emerald_bough, chakram, 1H, T3, vs=0.011m)
//    Occupied bounds: W=46 (0.506m), H=54 (0.594m), D=10 (0.110m)
// ============================================================================
function emeraldMoonleafWarChakram(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.LEATHER,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(46, 54, 10, vs, matKeys);
  const cx = 22.5;
  const cy = 24.5;

  const silver = pMetal(0xc4d4e2, 0.05);
  const silverEdge = 0xf2f8fe;
  const silverMid = pMetal(0x889cb0, 0.06);
  const gold = pMetal(0xd4b04c, 0.07);
  const goldBright = 0xf6de84;
  const emeraldGlaze = pGlaze(0x1b8f58, 0.07);
  const emeraldBright = 0x52e098;
  const leather = pLeather(0x1c4a32, 0.08);
  const silk = pFabric(0x286b48, 0.06);
  const silkCord = 0x6ad696;
  const jadeGlow = 0x1ee074;
  const jadeCore = 0x68f5a8;

  // 1. Sculpted open circular crescent-ring war-chakram (broad razor top arc, slim lower grip arc)
  for (let y = 2; y <= 50; y += 1) {
    for (let x = 2; x <= 43; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx); // -PI..PI, +PI/2 = top crest, -PI/2 = bottom grip

      // Crescent thickness flares dramatically across upper/side blade arcs and narrows at grip
      const topFactor = Math.max(0, Math.sin(ang));
      const sideFactor = Math.abs(Math.cos(ang));
      const bottomFactor = Math.max(0, -Math.sin(ang));
      const rInner = 13.4 - bottomFactor * 0.8 + topFactor * 0.4;
      const rOuter = 17.8 + topFactor * 4.4 + sideFactor * 2.2 - bottomFactor * 1.4;

      if (r < rInner || r > rOuter) continue;

      const rel = (r - rInner) / Math.max(0.5, rOuter - rInner);
      const isGripArc = dy < -9.5 && Math.abs(dx) <= 9.5;

      if (isGripArc) {
        // Wrapped emerald-leather inner grip arc with helical gold silk cord
        const cord = Math.sin(dx * 1.15 + rel * 2.5) > 0.65;
        const rim = rel < 0.16 || rel > 0.86;
        if (rim) {
          boxVox(g, x, y, 3, x, y, 6, gold, MAT.BRASS);
        } else if (cord) {
          boxVox(g, x, y, 3, x, y, 6, silkCord, MAT.SILK);
        } else {
          boxVox(g, x, y, 3, x, y, 6, leather(x, y, 4), MAT.LEATHER);
        }
      } else if (rel >= 0.72) {
        // Razor-sharp gleaming silver-steel double-beveled outer cutting edge
        boxVox(g, x, y, 4, x, y, 5, rel >= 0.86 ? silverEdge : silver(x, y, 4), MAT.STEEL);
      } else if (rel <= 0.22) {
        // Raised gilded-brass inner crescent leaf-rib framing open center ring
        boxVox(g, x, y, 3, x, y, 6, rel <= 0.10 ? goldBright : gold(x, y, 4), MAT.BRASS);
      } else {
        // Leaf-engraved bevels inlaid along the crescent body
        const leafVein = Math.sin(ang * 14 + rel * 5.2) > 0.56;
        const glazePanel = rel >= 0.26 && rel <= 0.48;
        if (glazePanel && !leafVein) {
          boxVox(g, x, y, 3, x, y, 6, emeraldGlaze(x, y, 4), MAT.GLAZE);
        } else if (leafVein && rel <= 0.62) {
          boxVox(g, x, y, 3, x, y, 6, goldBright, MAT.BRASS);
        } else {
          const zLo = rel < 0.56 ? 3 : 4;
          const zHi = rel < 0.56 ? 6 : 5;
          boxVox(g, x, y, zLo, x, y, zHi, silverMid(x, y, 4), MAT.STEEL);
        }
      }
    }
  }

  // 2. Grounded lower lotus-guard brass grip cradle resting cleanly at y = 0..1!
  //    Bridges solidly from y = 0 through y = 11 straight into the emerald-leather grip arc!
  boxVox(g, 17, 0, 3, 28, 1, 6, gold, MAT.BRASS);
  boxVox(g, 19, 1, 2, 26, 3, 7, goldBright, MAT.BRASS);
  boxVox(g, 20, 3, 3, 25, 9, 6, gold, MAT.BRASS);
  boxVox(g, 21, 2, 2, 24, 6, 7, emeraldBright, MAT.GLAZE);
  // Flared sculpted golden lotus guard petals embracing the bottom ring arc (y = 5..11)
  boxVox(g, 18, 6, 2, 27, 9, 7, goldBright, MAT.BRASS);
  boxVox(g, 16, 8, 3, 29, 11, 6, gold, MAT.BRASS);
  // Sculpted side knuckle guard cuffs framing leather grip arc
  boxVox(g, 12, 8, 2, 14, 13, 7, goldBright, MAT.BRASS);
  boxVox(g, 31, 8, 2, 33, 13, 7, goldBright, MAT.BRASS);

  // Inner grip silk sheen pad beneath central gold cradle
  boxVox(g, 19, 9, 3, 26, 10, 6, silk, MAT.SILK);

  // 3. Sweeping silver-and-gold outer moonleaf horns locking x=0..45 and y=52..53!
  //    Octagonal shaved-corner brass bezels cradle vivid emerald-jade balance gems.
  for (const dir of [-1, 1]) {
    const startX = dir < 0 ? 4 : 40;
    const tipX = dir < 0 ? 0 : 44;
    line2Vox(g, [startX, 24, 4], [tipX, 28, 4], silverEdge, MAT.STEEL);
    line2Vox(g, [startX, 22, 4], [dir < 0 ? 1 : 43, 25, 4], goldBright, MAT.BRASS);
    // Lock exact x=0..1 and x=44..45 with razor moonleaf fin sweeping upward
    boxVox(g, tipX, 25, 4, tipX + 1, 30, 5, silverEdge, MAT.STEEL);
    // Octagonal diamond brass bezel (corners shaved!) cradling vivid jade balance gem
    const gx = dir < 0 ? 4 : 38;
    boxVox(g, gx, 22, 1, gx + 3, 27, 8, gold, MAT.BRASS);
    boxVox(g, gx - 1, 23, 2, gx + 4, 26, 7, gold, MAT.BRASS);
    boxVox(g, gx, 23, 0, gx + 3, 26, 9, goldBright, MAT.BRASS);
    // Even 2x2x2 jade balance gem piercing z=0..9 for crisp LOD1 glow!
    boxVox(g, gx, 24, 0, gx + 3, 25, 9, jadeGlow, MAT.EMISSIVE);
    boxVox(g, gx + 1, 24, 0, gx + 2, 25, 1, jadeCore, MAT.EMISSIVE);
    boxVox(g, gx + 1, 24, 8, gx + 2, 25, 9, jadeCore, MAT.EMISSIVE);
  }

  // Top twin-leaf octagonal crescent crest apex locking y=52..53!
  boxVox(g, 20, 44, 1, 25, 49, 8, gold, MAT.BRASS);
  boxVox(g, 19, 45, 2, 26, 48, 7, gold, MAT.BRASS);
  boxVox(g, 20, 45, 0, 25, 48, 9, goldBright, MAT.BRASS);
  // Central blazing emerald-jade balance gem at apex (even 2x2 aligned!)
  boxVox(g, 22, 46, 0, 23, 47, 9, jadeGlow, MAT.EMISSIVE);
  boxVox(g, 22, 46, 0, 23, 47, 0, jadeCore, MAT.EMISSIVE);
  boxVox(g, 22, 46, 9, 23, 47, 9, jadeCore, MAT.EMISSIVE);
  // Twin upward silver-steel moonleaf crown fins reaching y=52..53
  line2Vox(g, [18, 46, 4], [15, 51, 4], silverEdge, MAT.STEEL);
  line2Vox(g, [26, 46, 4], [29, 51, 4], silverEdge, MAT.STEEL);
  boxVox(g, 21, 49, 4, 24, 53, 5, silverEdge, MAT.STEEL);
  boxVox(g, 20, 50, 4, 25, 51, 5, emeraldBright, MAT.GLAZE);

  return {
    grid: g,
    gripVox: [22, 9, 4],
    tipVox: [22, 52, 4],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. wpn_sunspire_gilded_katar_blade (sunspire_sultanate, dagger/punch-blade, 1H, T3, vs=0.010m)
//    Occupied bounds: W=28 (0.280m), H=66 (0.660m), D=12 (0.120m)
// ============================================================================
function sunspireGildedKatarBlade(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.LEATHER,
    MAT.SILK,
  ];
  const g = createScopedGrid(28, 66, 12, vs, matKeys);
  const cx = 13.5;

  const bladeSteel = damascusSteel(0xc0ccd8, 0xf2f7fc, 0x6f7f90);
  const edgeBright = 0xf4f8fc;
  const fullerIron = pMetal(0x36404d, 0.08);
  const gold = pMetal(0xdca936, 0.08);
  const goldDeep = darken(0x9a6d1a, 0.80);
  const goldBright = 0xf9de7c;
  const turquoise = pGlaze(0x1ba2b2, 0.07);
  const turquoiseBright = 0x52e6f0;
  const leather = pLeather(0x6d361d, 0.08);
  const silkCrimson = pFabric(0x9b242c, 0.07);

  // 1. Twin H-frame gilded-brass wrist guards (grounded symmetrically at y = 0..1!)
  for (const side of [-1, 1]) {
    const legX0 = side < 0 ? 2 : 22;
    const legX1 = side < 0 ? 5 : 25;
    const outerX0 = side < 0 ? 0 : 26;
    const outerX1 = side < 0 ? 1 : 27;

    // Grounded flared lotus-scroll pommel foot locking y = 0..1 & x = 0..27!
    boxVox(g, outerX0, 0, 3, legX1, 1, 8, goldDeep, MAT.BRASS);
    boxVox(g, legX0, 1, 3, legX1, 4, 8, gold, MAT.BRASS);
    boxVox(g, side < 0 ? 0 : 26, 2, 4, side < 0 ? 1 : 27, 5, 7, goldBright, MAT.BRASS);

    // Sculpted vertical twin-strut wrist guard pillars (y = 4..24)
    boxVox(g, legX0, 4, 3, legX1, 24, 8, gold, MAT.BRASS);
    // Raised front/rear bright gilded fillet ribs
    boxVox(g, legX0 + 1, 4, 2, legX1 - 1, 24, 3, goldBright, MAT.BRASS);
    boxVox(g, legX0 + 1, 4, 8, legX1 - 1, 24, 9, goldBright, MAT.BRASS);
    // Even-aligned turquoise enamel windows inside guard legs (crisp LOD0 & LOD1 survival!)
    boxVox(g, legX0 + 1, 6, 2, legX1 - 1, 9, 3, turquoise, MAT.GLAZE);
    boxVox(g, legX0 + 1, 6, 8, legX1 - 1, 9, 9, turquoise, MAT.GLAZE);
    boxVox(g, legX0 + 1, 18, 2, legX1 - 1, 21, 3, turquoiseBright, MAT.GLAZE);
    boxVox(g, legX0 + 1, 18, 8, legX1 - 1, 21, 9, turquoiseBright, MAT.GLAZE);

    // Flared mid-guard knuckle scroll flares locking exact x = 0..1 and x = 26..27
    boxVox(g, outerX0, 11, 3, legX1, 14, 8, goldBright, MAT.BRASS);
    boxVox(g, outerX0, 21, 3, legX1, 25, 8, gold, MAT.BRASS);
    // Decorative turquoise cabochon on upper wrist guard shoulders
    boxVox(g, outerX0, 22, 4, outerX1, 24, 7, turquoiseBright, MAT.GLAZE);
  }

  // 2. Classic H-frame dual horizontal cross-bar leather grips (open daylight slit between bars!)
  for (const [gy0, gy1] of [[7, 10], [14, 17]]) {
    for (let x = 5; x <= 22; x += 1) {
      const isCollar = x <= 6 || x >= 21 || (x >= 13 && x <= 14);
      const wrap = Math.sin(x * 1.35) > 0.58;
      if (isCollar) {
        boxVox(g, x, gy0, 3, x, gy1, 8, goldBright, MAT.BRASS);
      } else if (wrap) {
        boxVox(g, x, gy0, 3, x, gy1, 8, silkCrimson, MAT.SILK);
      } else {
        boxVox(g, x, gy0, 3, x, gy1, 8, leather(x, gy0, 5), MAT.LEATHER);
      }
    }
    // Central inlaid turquoise grip boss
    boxVox(g, 13, gy0 + 1, 2, 14, gy1 - 1, 9, turquoiseBright, MAT.GLAZE);
  }

  // 3. Sculpted octagonal gilded-brass upper knuckle bolster bridge uniting H-frame into blade base
  //    Locks exact z = 0..1 and z = 10..11 via proud chamfered Sultanate sun-medallion crests!
  boxVox(g, 2, 22, 2, 25, 27, 9, gold, MAT.BRASS);
  boxVox(g, 4, 24, 1, 23, 28, 10, goldDeep, MAT.BRASS);
  boxVox(g, 10, 22, 0, 17, 28, 11, goldBright, MAT.BRASS);
  boxVox(g, 9, 23, 1, 18, 27, 10, gold, MAT.BRASS);
  boxVox(g, 11, 23, 0, 16, 27, 1, turquoise, MAT.GLAZE);
  boxVox(g, 11, 23, 10, 16, 27, 11, turquoise, MAT.GLAZE);
  boxVox(g, 12, 24, 0, 15, 26, 0, turquoiseBright, MAT.GLAZE);
  boxVox(g, 12, 24, 11, 15, 26, 11, turquoiseBright, MAT.GLAZE);

  // Tapered Moorish pointed golden arch-prong langets hugging blade flanks (replaces blocky towers!)
  for (const side of [-1, 1]) {
    boxVox(g, side < 0 ? 2 : 22, 26, 3, side < 0 ? 5 : 25, 28, 8, goldBright, MAT.BRASS);
    boxVox(g, side < 0 ? 3 : 22, 28, 4, side < 0 ? 5 : 24, 31, 7, gold, MAT.BRASS);
    boxVox(g, side < 0 ? 4 : 22, 31, 4, side < 0 ? 5 : 23, 34, 7, goldBright, MAT.BRASS);
  }

  // 4. Broad Damascene triangular katar fuller blade w/ turquoise/gold scrollwork (y = 27..65)
  for (let y = 27; y <= 65; y += 1) {
    const t = (y - 27) / 38;
    // Slight classic ogival swell near shoulder tapering to stiff diamond armor-piercing point
    const halfW = t < 0.78
      ? 9.6 * (1 - t * 0.80)
      : Math.max(0.8, 2.2 * (1 - (t - 0.78) / 0.22 * 0.65));
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(4, Math.floor(cx - span));
    const x1 = Math.min(23, Math.ceil(cx + span));

    for (let x = x0; x <= x1; x += 1) {
      const absDx = Math.abs(x - cx);
      const isEdge = x === x0 || x === x1;
      const isCenterRib = absDx <= 0.75;
      const inScrollZone = y >= 29 && y <= 50;
      const isTwinFuller = inScrollZone && absDx >= 1.8 && absDx <= 3.6 && span >= 3;

      if (y >= 62) {
        // Thickened armor-piercing diamond point locking x=12..15, y=64..65
        if (absDx <= 1.2) {
          boxVox(g, x, y, 4, x, y, 7, edgeBright, MAT.STEEL);
        }
      } else if (isEdge && span >= 1) {
        // Razor bright Damascus cutting bevels
        boxVox(g, x, y, 5, x, y, 6, edgeBright, MAT.STEEL);
      } else if (isCenterRib) {
        if (inScrollZone) {
          // Proud gilded-gold central rib with repeating turquoise arabesque medallions
          const gem = (y % 6 === 0 || y % 6 === 1) && y <= 46;
          boxVox(
            g,
            x,
            y,
            3,
            x,
            y,
            8,
            gem ? turquoiseBright : goldBright,
            gem ? MAT.GLAZE : MAT.BRASS
          );
        } else {
          // Raised bright steel armor-piercing needle spine
          boxVox(g, x, y, 4, x, y, 7, edgeBright, MAT.STEEL);
        }
      } else if (isTwinFuller) {
        // Recessed twin dark-iron fullers flanking the gold scroll spine
        boxVox(g, x, y, 4, x, y, 7, fullerIron(x, y, 5), MAT.IRON);
        // Subtle gold scrollwork chevrons bridging across fuller
        if (y % 8 === 2 || y % 8 === 3) {
          setVox(g, x, y, 4, gold(x, y, 4), MAT.BRASS);
          setVox(g, x, y, 7, gold(x, y, 7), MAT.BRASS);
        }
      } else {
        // Broad watered Damascus steel body tapering gracefully toward bevels
        const rel = absDx / Math.max(0.8, span + 0.5);
        const zLo = rel < 0.65 ? 4 : 5;
        const zHi = rel < 0.65 ? 7 : 6;
        boxVox(g, x, y, zLo, x, y, zHi, bladeSteel(x, y, 5), MAT.STEEL);
      }
    }
  }
  // Ornate gilded chevron band at base of fuller
  boxVox(g, 8, 28, 3, 19, 30, 8, gold, MAT.BRASS);
  boxVox(g, 11, 28, 3, 16, 30, 8, turquoise, MAT.GLAZE);
  // Crisp centered tip lock at x = 13..14, y = 64..65, z = 4..7
  boxVox(g, 13, 62, 4, 14, 65, 7, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [13, 15, 5],
    tipVox: [13, 65, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. wpn_deepwell_amethyst_runeblade (deepwell_underdark_cavern, sword, 1H, T3, vs=0.012m)
//    Occupied bounds: W=34 (0.408m), H=96 (1.152m), D=12 (0.144m)
// ============================================================================
function deepwellAmethystRuneblade(vs) {
  const matKeys = [
    MAT.CHITIN, // canonical 'scale' for faceted subterranean obsidian-iron
    MAT.STEEL,
    MAT.IRON,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(34, 96, 12, vs, matKeys);
  const cx = 16.5;
  const cz = 5.5;

  const obsidian = obsidianSteel(0x211c30, 0x524070, 0x110e1a);
  const silver = pMetal(0x9caab8, 0.06);
  const silverBright = 0xdbe6f2;
  const basalt = pMetal(0x464a58, 0.08);
  const ironDark = pMetal(0x1f212b, 0.07);
  const gripHide = pLeather(0x241e30, 0.08);
  const gripWire = 0xa8b8cc;
  const amethystGlaze = pGlaze(0x7c34c4, 0.07);
  const amethystGlow = 0xb05cff;
  const amethystCore = 0xf0d8ff;

  // 1. Grounded silver-basalt octagonal pommel cradling amethyst rune crystal (y = 0..9)
  boxVox(g, 14, 0, 3, 19, 1, 8, basalt, MAT.IRON);
  boxVox(g, 13, 1, 2, 20, 6, 9, silver, MAT.STEEL);
  boxVox(g, 14, 2, 1, 19, 5, 10, amethystGlaze, MAT.GLAZE);
  // Even 2x2x2 glowing amethyst pommel core surviving LOD1!
  boxVox(g, 16, 2, 2, 17, 5, 9, amethystGlow, MAT.EMISSIVE);
  boxVox(g, 16, 3, 1, 17, 4, 1, amethystCore, MAT.EMISSIVE);
  boxVox(g, 16, 3, 10, 17, 4, 10, amethystCore, MAT.EMISSIVE);
  boxVox(g, 14, 6, 3, 19, 8, 8, basalt, MAT.IRON);

  // 2. Indigo-charcoal subterranean leather grip w/ silver-wire spiral (y = 8..23)
  for (let y = 8; y <= 23; y += 1) {
    const t = (y - 8) / 15;
    const swell = Math.sin(t * Math.PI) * 0.45;
    const rx = 2.1 + swell;
    const rz = 1.9 + swell * 0.8;
    for (let z = 3; z <= 8; z += 1) {
      for (let x = 14; x <= 19; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz <= 1.12) {
          const ang = Math.atan2(z - cz, x - cx);
          const helix = Math.sin(y * 1.15 + ang * 1.5);
          if (y === 8 || y === 23) {
            setVox(g, x, y, z, silverBright, MAT.STEEL);
          } else if (helix > 0.62) {
            setVox(g, x, y, z, gripWire, MAT.STEEL);
          } else {
            setVox(g, x, y, z, gripHide(x, y, z), MAT.LEATHER);
          }
        }
      }
    }
  }

  // 3. Swept silver-basalt crossguard cradling octagonal faceted violet-amethyst rune core
  //    Locks x = 0..33 and z = 0..11 cleanly!
  // Octagonal reliquary cradle housing (outer corners shaved for cut-gem elegance!)
  boxVox(g, 13, 22, 2, 20, 30, 9, basalt, MAT.IRON);
  boxVox(g, 12, 24, 2, 21, 28, 9, basalt, MAT.IRON);
  boxVox(g, 14, 23, 1, 19, 29, 10, silver, MAT.STEEL);
  boxVox(g, 13, 24, 1, 20, 28, 10, silver, MAT.STEEL);
  // Faceted amethyst bezel & blazing even-aligned violet rune core!
  boxVox(g, 15, 23, 0, 18, 29, 11, amethystGlaze, MAT.GLAZE);
  boxVox(g, 14, 24, 0, 19, 28, 11, amethystGlaze, MAT.GLAZE);
  boxVox(g, 15, 24, 0, 18, 28, 11, amethystGlow, MAT.EMISSIVE);
  boxVox(g, 16, 25, 0, 17, 27, 1, amethystCore, MAT.EMISSIVE);
  boxVox(g, 16, 25, 10, 17, 27, 11, amethystCore, MAT.EMISSIVE);

  // Sweeping crystalline silver-basalt quillon wings (x = 0..33)
  for (const dir of [-1, 1]) {
    const xBase = dir < 0 ? 12 : 20;
    const xMid = dir < 0 ? 6 : 26;
    const xTip = dir < 0 ? 0 : 32;
    line2Vox(g, [xBase, 24, 5], [xMid, 27, 5], silver, MAT.STEEL);
    line2Vox(g, [xMid, 27, 5], [xTip, 32, 5], silverBright, MAT.STEEL);
    // Lower dark basalt under-spine supporting each swept quillon
    line2Vox(g, [xBase, 22, 5], [xMid, 25, 5], basalt, MAT.IRON);
    line2Vox(g, [xMid, 25, 5], [dir < 0 ? 2 : 30, 29, 5], ironDark, MAT.IRON);
    // Glowing violet crystal inset along each swept wing (even 2x2 aligned!)
    const wx = dir < 0 ? 6 : 26;
    boxVox(g, wx, 26, 4, wx + 1, 27, 7, amethystGlow, MAT.EMISSIVE);
    // Descending twin parry fangs flanking upper grip
    line2Vox(g, [dir < 0 ? 12 : 20, 23, 5], [dir < 0 ? 10 : 22, 18, 5], silverBright, MAT.STEEL);
    // Tapered crystalline point on wing tips locking x=0..1 and x=32..33 cleanly
    boxVox(g, xTip, 31, 4, xTip + 1, 33, 7, silverBright, MAT.STEEL);
    boxVox(g, xTip, 33, 5, xTip + 1, 34, 6, silverBright, MAT.STEEL);
    boxVox(g, xTip + (dir < 0 ? 1 : 0), 30, 4, xTip + (dir < 0 ? 1 : 0), 32, 7, amethystGlaze, MAT.GLAZE);
  }

  // 4. Subterranean obsidian-iron faceted straight longsword blade (y = 29..95)
  //    Continuous glowing violet-amethyst emissive_rune fuller on exact even 2x2 voxels (x=16..17, z=4..7)!
  for (let y = 29; y <= 95; y += 1) {
    let halfW;
    if (y <= 76) {
      const t = (y - 29) / 47;
      halfW = 3.9 - t * 0.95;
    } else {
      const t = (y - 76) / 19;
      halfW = 2.95 * (1 - t * 0.72);
    }
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(12, Math.floor(cx - span));
    const x1 = Math.min(21, Math.ceil(cx + span));
    const inRuneFuller = y >= 32 && y <= 75;

    for (let x = x0; x <= x1; x += 1) {
      const isEdge = x === x0 || x === x1;
      const isCenter = x === 16 || x === 17;

      if (y >= 90) {
        // Sleek gradual razor silver thrusting point (no abrupt flat shoulder!)
        if (y >= 93) {
          if (isCenter) boxVox(g, x, y, 5, x, y, 6, silverBright, MAT.STEEL);
        } else if (x >= 15 && x <= 18) {
          boxVox(g, x, y, 4, x, y, 7, isEdge ? silverBright : obsidian(x, y, 5), isEdge ? MAT.STEEL : MAT.CHITIN);
        }
      } else if (isEdge && span >= 1) {
        // Crisp luminous pale-silver cutting edges for sharp contrast against dark obsidian!
        boxVox(g, x, y, 5, x, y, 6, silverBright, MAT.STEEL);
      } else if (isCenter && inRuneFuller) {
        // Unbroken glowing amethyst rune fuller (even 2x2 pairs guarantee bright LOD1 gleam!)
        const node = ((y >> 1) % 6 === 0);
        const col = node ? amethystCore : amethystGlow;
        boxVox(g, x, y, 4, x, y, 7, col, MAT.EMISSIVE);
        if (node) {
          setVox(g, x, y, 3, amethystGlaze(x, y, 3), MAT.GLAZE);
          setVox(g, x, y, 8, amethystGlaze(x, y, 8), MAT.GLAZE);
        }
      } else if (isCenter) {
        // Upper faceted obsidian-iron spine ridge
        boxVox(g, x, y, 4, x, y, 7, silver(x, y, 5), MAT.STEEL);
      } else {
        // Faceted subterranean volcanic obsidian-iron blade cheeks (canonical 'scale' material!)
        const zLo = Math.abs(x - cx) < 2.2 ? 3 : 4;
        const zHi = Math.abs(x - cx) < 2.2 ? 8 : 7;
        boxVox(g, x, y, zLo, x, y, zHi, obsidian(x, y, 5), MAT.CHITIN);
      }
    }
  }
  // Ornate stepped silver-basalt blade collar brackets anchoring fuller base (y = 30..35)
  boxVox(g, 13, 29, 3, 20, 31, 8, silver, MAT.STEEL);
  boxVox(g, 14, 31, 3, 19, 32, 8, amethystGlaze, MAT.GLAZE);
  boxVox(g, 16, 30, 3, 17, 31, 8, amethystGlow, MAT.EMISSIVE);
  // Crisp blade shoulder notch collars flanking lower runeblade
  boxVox(g, 12, 34, 4, 12, 36, 7, silverBright, MAT.STEEL);
  boxVox(g, 21, 34, 4, 21, 36, 7, silverBright, MAT.STEEL);
  // Sleek needle tip lock at x=16..17, y=94..95, z=5..6
  boxVox(g, 16, 92, 4, 17, 93, 7, silverBright, MAT.STEEL);
  boxVox(g, 16, 94, 5, 17, 95, 6, silverBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [16, 16, 5],
    tipVox: [16, 95, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const EXOTIC_BUILDERS_B = Object.freeze({
  wpn_emerald_moonleaf_war_chakram: emeraldMoonleafWarChakram,
  wpn_sunspire_gilded_katar_blade: sunspireGildedKatarBlade,
  wpn_deepwell_amethyst_runeblade: deepwellAmethystRuneblade,
});
