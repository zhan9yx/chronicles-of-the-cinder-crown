/**
 * @file src/content/packs/weapons_tools/cultural_daggers_and_blades/bladesB.js
 * Museum-grade procedural micro-voxel builders for Cultural Blades 4 to 6:
 *   4. bld_blacksail_basket_boarding_cutlass (Pirate riveted brass cup-guard cutlass)
 *   5. bld_drow_serpentine_venom_kris        (Underdark flamberge wave-bladed kris dagger)
 *   6. bld_copperanvil_runic_masterwork_dirk (Dwarven diamond-section anvil-pommel dirk)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even dimensions with boundary voxel locks on X, Y, Z for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with >= 2-vox thick base contact, 2-vox guards & curved spines
 * - Emissive rune inlays aligned on even y/z coordinates for crisp LOD1 survival
 * - Remember MAT.CHITIN resolves to canonical 'scale'
 * - Zero Three.js imports, zero static fluids, zero matte_voxel fallbacks
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  darken,
  mixShade,
  pBone,
  pEndgrain,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pScale,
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
 * Weathered volcanic obsidian / dark chitin flake painter with faint violet sheen.
 */
function obsidianFlake(baseHex, sheenHex) {
  const f = pScale(baseHex, 0.08);
  return (x, y, z) => {
    const conch = Math.sin(y * 0.65 + x * 0.9 + z * 0.5) * 0.5 + 0.5;
    return conch > 0.72 ? mixShade(f(x, y, z), sheenHex, 0.32) : f(x, y, z);
  };
}

// ============================================================================
// 4. bld_blacksail_basket_boarding_cutlass (black_sail_brotherhood, T2, vs=0.011m)
//    Occupied bounds: W=30 (0.330m), H=76 (0.836m), D=16 (0.176m)
// ============================================================================
function blacksailBasketBoardingCutlass(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.BONE,
    MAT.LEATHER,
  ];
  const g = createScopedGrid(30, 76, 16, vs, matKeys);
  const cz = 7.5;

  const bladeSteel = pMetal(0x98a5b3, 0.08);
  const edgeBright = 0xe8eff6;
  const fullerDark = pMetal(0x525d6b, 0.08);
  const heavySpine = pMetal(0x3a424d, 0.08);
  const rivetIron = darken(0x2d323a, 0.85);
  const brass = pMetal(0xd09b3a, 0.09);
  const brassAged = pMetal(0x966e26, 0.09);
  const brassBright = 0xf2cd68;
  const bone = pBone(0xe2d6ba, 0.07);
  const boneShade = darken(0xb9ab8c, 0.88);
  const leather = pLeather(0x4d311f, 0.09);

  // 1. Grounded heavy pirate brass anchor-cap pommel (y = 0..6, flush at y = 0..1)
  boxVox(g, 7, 0, 5, 12, 1, 10, brassAged, MAT.BRASS);
  boxVox(g, 6, 2, 4, 13, 5, 11, brass, MAT.BRASS);
  boxVox(g, 7, 3, 4, 12, 4, 11, brassBright, MAT.BRASS);
  // Dark iron rivets flanking pommel cap
  boxVox(g, 9, 0, 7, 10, 1, 8, rivetIron, MAT.IRON);
  boxVox(g, 6, 3, 7, 6, 4, 8, rivetIron, MAT.IRON);
  boxVox(g, 13, 3, 7, 13, 4, 8, rivetIron, MAT.IRON);

  // 2. Carved bone-ivory grip with ergonomic finger ridges & brass pin rivets (y = 6..17)
  for (let y = 6; y <= 17; y += 1) {
    const t = (y - 6) / 11;
    const gx = 9.5 + t * 0.8;
    const ridge = (y === 8 || y === 11 || y === 14) ? 0.35 : 0;
    const rx = 2.0 + ridge;
    const rz = 2.0 + ridge * 0.7;
    for (let z = 5; z <= 10; z += 1) {
      for (let x = 7; x <= 13; x += 1) {
        const dx = (x - gx) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz <= 1.12) {
          if (y === 6 || y === 17) {
            setVox(g, x, y, z, brassBright, MAT.BRASS);
          } else if (y === 9 || y === 12 || y === 15) {
            setVox(g, x, y, z, leather(x, y, z), MAT.LEATHER);
          } else if ((y === 10 || y === 13) && Math.abs(x - gx) < 0.7 && (z === 5 || z === 10)) {
            setVox(g, x, y, z, brassBright, MAT.BRASS);
          } else {
            const c = x < gx ? boneShade : bone(x, y, z);
            setVox(g, x, y, z, c, MAT.BONE);
          }
        }
      }
    }
  }

  // 3. Heavy riveted brass cup-guard & full pirate D-knuckle bow (locking X=0..1, Z=0..15)
  // Massive 2-vox-thick brass D-knuckle bow looping along -X from pommel to guard cup
  line2Vox(g, [6, 3, 7], [2, 5, 7], brass, MAT.BRASS);
  line2Vox(g, [2, 5, 7], [0, 9, 7], brassBright, MAT.BRASS);
  line2Vox(g, [0, 9, 7], [0, 16, 7], brass, MAT.BRASS);
  line2Vox(g, [0, 16, 7], [4, 20, 7], brassBright, MAT.BRASS);
  line2Vox(g, [4, 20, 7], [8, 20, 7], brass, MAT.BRASS);
  // Decorative side guard strap bracing bow to cup rim
  line2Vox(g, [1, 12, 5], [5, 16, 3], brassAged, MAT.BRASS);
  line2Vox(g, [1, 12, 9], [5, 16, 12], brassAged, MAT.BRASS);

  // Deep sculpted riveted brass cup/basket guard wrapping front (+Z) and rear (-Z)
  for (let y = 14; y <= 21; y += 1) {
    const ty = (y - 14) / 7;
    const xLo = Math.round(4.5 - Math.sin(ty * Math.PI * 0.85) * 2.0);
    const xHi = Math.round(14.5 + Math.sin(ty * Math.PI * 0.85) * 1.5);
    const outerZSpread = Math.round(4.5 + Math.sin(Math.min(1, ty * 1.15) * Math.PI * 0.72) * 3.0);
    for (let x = xLo; x <= xHi; x += 1) {
      const nx = (x - 9.5) / 6.5;
      const spread = Math.max(2, Math.round(outerZSpread - nx * nx * 2.2));
      const zMin = Math.max(0, Math.round(cz - spread));
      const zMax = Math.min(15, Math.round(cz + spread));
      const isRim = y === 21 || y === 14;
      const col = isRim ? brassBright : brass(x, y, zMax);
      // Hollow thick-walled 2-vox cup rims around hand collar
      boxVox(g, x, y, zMin, x, y, Math.min(zMin + 1, 15), col, MAT.BRASS);
      boxVox(g, x, y, Math.max(0, zMax - 1), x, y, zMax, col, MAT.BRASS);
      if (y === 17 || y === 18) {
        // Horizontal dark-iron dome rivet belt around pirate cup equator
        if (x % 3 === 0) {
          setVox(g, x, y, zMin, rivetIron, MAT.IRON);
          setVox(g, x, y, zMax, rivetIron, MAT.IRON);
        }
      }
    }
  }
  // Solid floor & top lock bridging grip collar cleanly across Z = 0..15 (2x2x2 safe)
  boxVox(g, 7, 16, 0, 12, 20, 15, brassAged, MAT.BRASS);
  boxVox(g, 8, 17, 0, 11, 19, 1, brassBright, MAT.BRASS);
  boxVox(g, 8, 17, 14, 11, 19, 15, brassBright, MAT.BRASS);
  boxVox(g, 9, 18, 0, 10, 18, 0, rivetIron, MAT.IRON);
  boxVox(g, 9, 18, 15, 10, 18, 15, rivetIron, MAT.IRON);
  // Hooked rear counter-quillon curving toward +X
  line2Vox(g, [14, 18, 7], [17, 17, 7], brass, MAT.BRASS);
  line2Vox(g, [17, 17, 7], [18, 15, 7], brassBright, MAT.BRASS);

  // 4. Broad curved pirate steel boarding cutlass blade with heavy chopping spine (y = 19..75)
  const centerForY = (y) => {
    const t = Math.max(0, Math.min(1, (y - 19) / 56));
    // Sweeps boldly outward toward +X to X = 28..29 at tip with smooth clip curve
    return 11.2 + Math.pow(t, 1.50) * 16.5;
  };
  const widthForY = (y) => {
    const t = Math.max(0, Math.min(1, (y - 19) / 56));
    if (t < 0.12) return 3.3;
    if (t < 0.70) return 3.3 + Math.sin(((t - 0.12) / 0.58) * Math.PI * 0.72) * 1.9;
    if (t < 0.92) return 4.9 * (1 - Math.pow((t - 0.70) / 0.22, 1.25)) + 0.9;
    return 0.95;
  };

  for (let y = 19; y <= 75; y += 1) {
    const t = (y - 19) / 56;
    const cx = centerForY(y);
    const hw = widthForY(y);
    const xBack = Math.max(3, Math.floor(cx - hw));
    const xFront = Math.min(29, Math.ceil(cx + hw));
    const prevBack = y > 19 ? Math.max(3, Math.floor(centerForY(y - 1) - widthForY(y - 1))) : xBack;
    const prevFront = y > 19 ? Math.min(29, Math.ceil(centerForY(y - 1) + widthForY(y - 1))) : xFront;
    const spanLo = Math.min(xBack, Math.max(xBack - 1, prevBack));
    const spanHi = Math.max(xFront, Math.min(xFront + 1, prevFront));

    for (let x = spanLo; x <= spanHi; x += 1) {
      const rel = (x - xBack) / Math.max(1, xFront - xBack);
      const isSpine = x <= xBack + 1.25;
      const isEdge = x >= xFront - 0.95;
      const isFuller = t >= 0.08 && t <= 0.64 && rel >= 0.28 && rel <= 0.48;

      if (y >= 74) {
        // Tapered clipped pirate tip locked cleanly to X = 28..29, Y = 74..75
        if (x >= 28) {
          boxVox(g, x, y, 7, x, y, 8, edgeBright, MAT.STEEL);
        }
      } else if (isSpine && t < 0.78) {
        // Heavy reinforced dark-iron chopping spine (4 voxels thick in Z)
        boxVox(g, x, y, 6, x, y, 9, heavySpine(x, y, 7), MAT.IRON);
        // Clean 2-vox spaced brass forte studs near ricasso
        if (y === 24 || y === 25 || y === 30 || y === 31) {
          setVox(g, x, y, 6, brassAged(x, y, 6), MAT.BRASS);
          setVox(g, x, y, 9, brassAged(x, y, 9), MAT.BRASS);
        }
      } else if (isEdge) {
        // Bright honed convex chopping edge along +X belly
        boxVox(g, x, y, 7, x, y, 8, edgeBright, MAT.STEEL);
      } else if (isFuller) {
        // Recessed deep steel fuller groove
        boxVox(g, x, y, 7, x, y, 8, fullerDark(x, y, 7), MAT.STEEL);
      } else if (t >= 0.78 && x <= xBack + 1.3) {
        // Honed false-edge swedge clip near the boarding tip
        boxVox(g, x, y, 7, x, y, 8, edgeBright, MAT.STEEL);
      } else {
        // Flat broad forged-steel cheek tapering gently toward cutting belly
        const zLo = rel < 0.68 ? 6 : 7;
        const zHi = rel < 0.68 ? 9 : 8;
        boxVox(g, x, y, zLo, x, y, zHi, bladeSteel(x, y, 7), MAT.STEEL);
      }
    }
  }
  // Solid iron forte collar binding heavy cutlass spine to brass cup
  boxVox(g, 8, 20, 5, 13, 22, 10, heavySpine, MAT.IRON);
  boxVox(g, 10, 21, 5, 11, 21, 10, brassBright, MAT.BRASS);
  // Smooth diagonal clipped point locked at X = 28..29, Y = 74..75
  boxVox(g, 28, 74, 7, 29, 75, 8, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [9, 11, 7],
    tipVox: [28, 75, 7],
    axis: [0.30, 0.95, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. bld_drow_serpentine_venom_kris (underdark_drow_enclave, T3, vs=0.010m)
//    Occupied bounds: W=22 (0.220m), H=50 (0.500m), D=10 (0.100m)
// ============================================================================
function drowSerpentineVenomKris(vs) {
  // Note: MAT.CHITIN resolves to canonical 'scale'
  const matKeys = [
    MAT.CHITIN,
    MAT.STEEL,
    MAT.IRON,
    MAT.SILK,
    MAT.EMISSIVE,
    MAT.GLAZE,
  ];
  const g = createScopedGrid(22, 50, 10, vs, matKeys);
  const cxBase = 10.5;
  const cz = 4.5;

  const obsidian = obsidianFlake(0x1f192d, 0x4e3678);
  const obsidianDark = darken(0x13101d, 0.85);
  const silver = pMetal(0xc4d0de, 0.06);
  const silverBright = 0xe8eff8;
  const wroughtIron = pMetal(0x454a5a, 0.07);
  const silk = pFabric(0x3a1e4f, 0.08);
  const silkDark = darken(0x231130, 0.88);
  const amethyst = pGlaze(0x7c2bc0, 0.07);
  const venomGlow = 0xab4aff;
  const venomCore = 0xe8beff;

  // 1. Grounded widow-jewel obsidian & wrought-silver pommel (y = 0..5, flush at y = 0..1)
  boxVox(g, 9, 0, 3, 12, 1, 6, silver, MAT.STEEL);
  boxVox(g, 8, 2, 3, 13, 4, 6, wroughtIron, MAT.IRON);
  // Amethyst widow-gem cradled inside silver pincer prongs
  boxVox(g, 10, 2, 2, 11, 3, 7, amethyst, MAT.GLAZE);
  boxVox(g, 10, 2, 4, 11, 3, 5, venomGlow, MAT.EMISSIVE);
  boxVox(g, 8, 3, 3, 9, 5, 6, silverBright, MAT.STEEL);
  boxVox(g, 12, 3, 3, 13, 5, 6, silverBright, MAT.STEEL);

  // 2. Ribbed deep-plum spider-silk & wrought-silver filigree grip (y = 5..14)
  for (let y = 5; y <= 14; y += 1) {
    const t = (y - 5) / 9;
    const rx = 1.9 + Math.sin(t * Math.PI) * 0.4;
    const rz = 1.7 + Math.sin(t * Math.PI) * 0.35;
    for (let z = 3; z <= 6; z += 1) {
      for (let x = 8; x <= 13; x += 1) {
        const dx = (x - cxBase) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz <= 1.12) {
          const ang = Math.atan2(z - cz, x - cxBase);
          const wrap = Math.sin(y * 1.4 + ang * 2.0);
          if (y === 5 || y === 14) {
            setVox(g, x, y, z, silverBright, MAT.STEEL);
          } else if (wrap > 0.62) {
            setVox(g, x, y, z, silver(x, y, z), MAT.STEEL);
          } else if (wrap < -0.58) {
            setVox(g, x, y, z, silkDark, MAT.SILK);
          } else {
            setVox(g, x, y, z, silk(x, y, z), MAT.SILK);
          }
        }
      }
    }
  }

  // 3. Curved spider-fang crossguard with glowing violet eyespots (locking X=0..21, Z=0..9)
  // Central wrought-silver & obsidian spider-thorax bolster
  boxVox(g, 8, 14, 1, 13, 18, 8, wroughtIron, MAT.IRON);
  boxVox(g, 9, 15, 0, 12, 18, 9, silver, MAT.STEEL);
  // Twin glowing violet eyespot jewels (aligned even y/z for LOD1 survival)
  boxVox(g, 10, 16, 0, 11, 17, 1, venomGlow, MAT.EMISSIVE);
  boxVox(g, 10, 16, 8, 11, 17, 9, venomGlow, MAT.EMISSIVE);

  // Sweeping twin curved spider-fang quillons arching sharply upward & curving inward
  for (const side of [-1, 1]) {
    const sx = side < 0 ? 8 : 12;
    const midX = side < 0 ? 3 : 17;
    const tipX = side < 0 ? 0 : 20;
    const curveInX = side < 0 ? 1 : 19;
    line2Vox(g, [sx, 15, 4], [midX, 17, 4], silver, MAT.STEEL);
    line2Vox(g, [midX, 17, 4], [tipX, 22, 4], silverBright, MAT.STEEL);
    // Razor obsidian venom fang tips curving menacingly inward toward the blade
    boxVox(g, tipX, 22, 3, tipX + 1, 24, 6, obsidian, MAT.CHITIN);
    boxVox(g, curveInX, 24, 4, curveInX + 1, 25, 5, obsidianDark, MAT.CHITIN);
    boxVox(g, tipX, 23, 4, tipX + 1, 24, 5, amethyst, MAT.GLAZE);
    // Secondary small inner spider-mandible spurs flanking ricasso
    boxVox(g, side < 0 ? 6 : 14, 19, 3, side < 0 ? 7 : 15, 21, 6, wroughtIron, MAT.IRON);
  }

  // 4. Dramatic 5-lobe flamberge serpentine wave kris blade (y = 18..49)
  const waveCenter = (y) => {
    const t = Math.max(0, Math.min(1, (y - 18) / 31));
    // Strong sinuous flamberge wave damping smoothly into the needle point
    const amp = (1.0 - Math.pow(t, 1.85) * 0.88) * 2.9;
    return cxBase + Math.sin(t * Math.PI * 3.2) * amp;
  };
  const krisHalfW = (y) => {
    const t = Math.max(0, Math.min(1, (y - 18) / 31));
    if (t < 0.12) return 4.2 - t * 9.0;
    if (t < 0.86) return 3.1 * (1 - ((t - 0.12) / 0.74) * 0.54);
    return 1.4 * (1 - (t - 0.86) / 0.14) + 0.6;
  };

  for (let y = 18; y <= 49; y += 1) {
    const cx = waveCenter(y);
    const hw = krisHalfW(y);
    const x0 = Math.max(3, Math.floor(cx - hw));
    const x1 = Math.min(18, Math.ceil(cx + hw));
    const prevX0 = y > 18 ? Math.max(3, Math.floor(waveCenter(y - 1) - krisHalfW(y - 1))) : x0;
    const prevX1 = y > 18 ? Math.min(18, Math.ceil(waveCenter(y - 1) + krisHalfW(y - 1))) : x1;
    const spanLo = Math.min(x0, Math.max(x0 - 1, prevX0));
    const spanHi = Math.max(x1, Math.min(x1 + 1, prevX1));
    // Stop venom groove before narrow tip so LOD1 never bands across the entire blade width
    const inVenomGroove = y >= 20 && y <= 37;

    for (let x = spanLo; x <= spanHi; x += 1) {
      const isEdge = x <= spanLo || x >= spanHi;
      const isCenter = Math.abs(x - cx) <= 0.55;

      if (y >= 47) {
        // Sharp centered obsidian-silver tip locked cleanly to X = 10..11, Y = 48..49
        if (x === 10 || x === 11) {
          boxVox(g, x, y, 4, x, y, 5, silverBright, MAT.STEEL);
        }
      } else if (isEdge && hw >= 1.2) {
        // Wrought-silver sharpened serpentine flamberge edges
        boxVox(g, x, y, 4, x, y, 5, silverBright, MAT.STEEL);
      } else if (isCenter && inVenomGroove) {
        // Slender glowing violet emissive_rune venom vein visible on both blade faces
        const pulse = ((y >> 1) % 4 === 0);
        boxVox(g, x, y, 3, x, y, 6, pulse ? venomCore : venomGlow, MAT.EMISSIVE);
      } else {
        // Glossy volcanic obsidian carapace flat (canonical 'scale')
        const distNorm = Math.abs(x - cx) / Math.max(0.8, hw);
        const zLo = distNorm < 0.62 ? 3 : 4;
        const zHi = distNorm < 0.62 ? 6 : 5;
        boxVox(g, x, y, zLo, x, y, zHi, obsidian(x, y, 4), MAT.CHITIN);
      }
    }
  }
  // Ornate asymmetric flared silver ganja bolster collar above fang guard (y = 18..20)
  boxVox(g, 6, 18, 3, 15, 19, 6, silver, MAT.STEEL);
  boxVox(g, 7, 19, 3, 14, 20, 6, obsidian, MAT.CHITIN);
  boxVox(g, 10, 18, 3, 11, 20, 6, venomGlow, MAT.EMISSIVE);
  // Crisp tip lock guaranteeing X = 10..11, Y = 48..49 survival
  boxVox(g, 10, 47, 4, 11, 49, 5, silverBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [10, 9, 4],
    tipVox: [10, 49, 4],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. bld_copperanvil_runic_masterwork_dirk (commonwealth_copperanvil, T3, vs=0.010m)
//    Occupied bounds: W=20 (0.200m), H=52 (0.520m), D=12 (0.120m)
// ============================================================================
function copperanvilRunicMasterworkDirk(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(20, 52, 12, vs, matKeys);
  const cx = 9.5;
  const cz = 5.5;

  const steel = pMetal(0xb8c3cf, 0.06);
  const steelBevel = pMetal(0x7e8a98, 0.07);
  const steelEdge = 0xecf3f9;
  const forgedIron = pMetal(0x3a404a, 0.08);
  const bronze = pMetal(0xc28a36, 0.08);
  const bronzeDeep = pMetal(0x885c22, 0.08);
  const brassBright = 0xf0cc6a;
  const ironwood = pTimber(0x4f321e, 0.09);
  const endgrain = pEndgrain(0x362013, 0.08);
  const amberGlow = 0xff9f28;
  const amberCore = 0xffe488;

  // 1. Grounded faceted brass miniature anvil pommel (y = 0..7, flush base at y = 0..1)
  // Heavy stepped plinth foot grounded at y = 0..1
  boxVox(g, 4, 0, 2, 15, 1, 9, bronzeDeep, MAT.BRASS);
  boxVox(g, 6, 2, 3, 13, 3, 8, bronze, MAT.BRASS);
  // Broad flat anvil face crowning the pommel with classic -X bick horn & +X square heel
  boxVox(g, 4, 4, 2, 15, 6, 9, brassBright, MAT.BRASS);
  boxVox(g, 5, 5, 2, 14, 5, 9, bronze, MAT.BRASS);
  // Classic tapered blacksmith anvil horn projecting to -X (x = 1..3)
  boxVox(g, 2, 4, 4, 4, 6, 7, brassBright, MAT.BRASS);
  boxVox(g, 1, 4, 4, 2, 5, 7, bronze, MAT.BRASS);
  // Square anvil heel & hardy-hole accent on +X (x = 16..17)
  boxVox(g, 15, 4, 3, 17, 6, 8, bronze, MAT.BRASS);
  boxVox(g, 15, 6, 5, 16, 6, 6, forgedIron, MAT.IRON);
  // Riveted dark-iron peen collar connecting pommel to grip
  boxVox(g, 7, 6, 3, 12, 7, 8, forgedIron, MAT.IRON);

  // 2. Chunky dwarven ironwood & bronze-banded barrel grip (y = 7..16)
  for (let y = 7; y <= 16; y += 1) {
    const t = (y - 7) / 9;
    const swell = Math.sin(t * Math.PI) * 0.45;
    const rx = 2.4 + swell;
    const rz = 2.2 + swell * 0.8;
    const isBronzeRing = y === 7 || y === 11 || y === 12 || y === 16;
    for (let z = 3; z <= 8; z += 1) {
      for (let x = 6; x <= 13; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz <= 1.15) {
          if (isBronzeRing) {
            const isBright = y === 11 || y === 16;
            setVox(g, x, y, z, isBright ? brassBright : bronze(x, y, z), MAT.BRASS);
          } else if (y === 8 || y === 15) {
            setVox(g, x, y, z, endgrain(x, y, z), MAT.ENDGRAIN);
          } else {
            setVox(g, x, y, z, ironwood(x, y, z), MAT.TIMBER);
          }
        }
      }
    }
  }
  // Flanking dark-iron rivets along grip bronze mid-band
  boxVox(g, 6, 11, 5, 6, 12, 6, forgedIron, MAT.IRON);
  boxVox(g, 13, 11, 5, 13, 12, 6, forgedIron, MAT.IRON);

  // 3. Massive stepped bronze bolster & geometric crossguard (locking X=0..19, Z=0..11)
  // Core chamfered block guard spanning Z = 0..11 cleanly
  boxVox(g, 5, 16, 1, 14, 21, 10, bronze, MAT.BRASS);
  boxVox(g, 6, 17, 0, 13, 20, 11, bronzeDeep, MAT.BRASS);
  boxVox(g, 7, 17, 0, 12, 20, 11, bronze, MAT.BRASS);
  // Central glowing amber hearth-rune diamond jewels on both front & back bolster faces
  boxVox(g, 9, 18, 0, 10, 19, 1, amberGlow, MAT.EMISSIVE);
  boxVox(g, 9, 18, 10, 10, 19, 11, amberGlow, MAT.EMISSIVE);

  // Stepped stout dwarven forged-bronze quillons spanning X = 0..19
  boxVox(g, 1, 17, 3, 5, 20, 8, bronze, MAT.BRASS);
  boxVox(g, 14, 17, 3, 18, 20, 8, bronze, MAT.BRASS);
  // Chamfered bronze guard lugs capping quillon ends (2x2x2 safe, zero boxy cubes)
  boxVox(g, 0, 17, 3, 2, 20, 8, bronzeDeep, MAT.BRASS);
  boxVox(g, 1, 16, 4, 2, 21, 7, brassBright, MAT.BRASS);
  boxVox(g, 0, 18, 4, 1, 19, 7, forgedIron, MAT.IRON);
  boxVox(g, 17, 17, 3, 19, 20, 8, bronzeDeep, MAT.BRASS);
  boxVox(g, 17, 16, 4, 18, 21, 7, brassBright, MAT.BRASS);
  boxVox(g, 18, 18, 4, 19, 19, 7, forgedIron, MAT.IRON);

  // Heavy bronze & iron ricasso bolster clamp embracing lower blade shoulders (y = 20..24)
  boxVox(g, 5, 21, 2, 14, 23, 9, forgedIron, MAT.IRON);
  boxVox(g, 6, 20, 2, 13, 22, 9, bronze, MAT.BRASS);
  boxVox(g, 7, 22, 2, 12, 23, 9, brassBright, MAT.BRASS);

  // 4. Thick diamond-section forged-steel dirk blade with vertical amber hearth-glyph rune (y = 21..51)
  for (let y = 21; y <= 51; y += 1) {
    const t = (y - 21) / 30;
    let halfW;
    if (t < 0.24) halfW = 4.6 - t * 2.0;
    else if (t < 0.78) halfW = 4.1 - ((t - 0.24) / 0.54) * 1.5;
    else halfW = 2.6 * (1 - ((t - 0.78) / 0.22) * 0.78);

    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(4, Math.floor(cx - span));
    const x1 = Math.min(15, Math.ceil(cx + span));
    const spineThick = t < 0.62 ? 3 : 2;
    const inGlyph = y >= 24 && y <= 40;

    for (let x = x0; x <= x1; x += 1) {
      const dx = Math.abs(x - cx);
      const distNorm = dx / Math.max(0.8, span + 0.5);
      const isEdge = x === x0 || x === x1;
      const isCenter = dx <= 0.65;

      if (y >= 48) {
        // Sharp reinforced armor-piercing dirk point locked cleanly to X = 9..10, Y = 50..51
        if (x === 9 || x === 10) {
          boxVox(g, x, y, 5, x, y, 6, steelEdge, MAT.STEEL);
        }
      } else if (isEdge && span >= 1) {
        // Gleaming double-bevel dirk cutting edges
        boxVox(g, x, y, 5, x, y, 6, steelEdge, MAT.STEEL);
      } else if (isCenter && inGlyph) {
        // Continuous vertical glowing amber hearth-rune spine inside recessed dark-iron channel
        const isBrightNode = (y === 24 || y === 25 || y === 32 || y === 33 || y === 38 || y === 39);
        const col = isBrightNode ? amberCore : amberGlow;
        boxVox(g, x, y, 3, x, y, 4, col, MAT.EMISSIVE);
        boxVox(g, x, y, 7, x, y, 8, col, MAT.EMISSIVE);
        boxVox(g, x, y, 5, x, y, 6, amberGlow, MAT.EMISSIVE);
      } else if (isCenter) {
        // Proud central diamond ridge running cleanly into the armor-piercing point
        boxVox(g, x, y, Math.floor(cz - spineThick + 0.5), x, y, Math.ceil(cz + spineThick - 0.5), steelEdge, MAT.STEEL);
      } else if (distNorm < 0.58 && spineThick >= 3) {
        // Steep inner diamond facet cheeks framing the recessed hearth-rune channel
        boxVox(g, x, y, 3, x, y, 8, inGlyph && dx <= 1.8 ? forgedIron(x, y, 4) : steel(x, y, 4), inGlyph && dx <= 1.8 ? MAT.IRON : MAT.STEEL);
      } else {
        // Hollow-ground darker steel outer bevel cheeks
        boxVox(g, x, y, 4, x, y, 7, steelBevel(x, y, 5), MAT.STEEL);
      }
    }
  }
  // Stepped geometric dwarven rune-arms branching subtly outward (aligned even y/z for LOD1!)
  for (const [gy, bx0, bx1] of [[26, 7, 8], [30, 11, 12], [36, 7, 8], [38, 11, 12]]) {
    boxVox(g, bx0, gy, 3, bx1, gy + 1, 4, amberGlow, MAT.EMISSIVE);
    boxVox(g, bx0, gy, 7, bx1, gy + 1, 8, amberGlow, MAT.EMISSIVE);
  }
  // Solid reinforced armor-piercing point lock at X = 9..10, Y = 48..51
  boxVox(g, 8, 46, 4, 11, 47, 7, steel, MAT.STEEL);
  boxVox(g, 9, 48, 5, 10, 51, 6, steelEdge, MAT.STEEL);

  return {
    grid: g,
    gripVox: [9, 11, 5],
    tipVox: [9, 51, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const BLADE_BUILDERS_B = Object.freeze({
  bld_blacksail_basket_boarding_cutlass: blacksailBasketBoardingCutlass,
  bld_drow_serpentine_venom_kris: drowSerpentineVenomKris,
  bld_copperanvil_runic_masterwork_dirk: copperanvilRunicMasterworkDirk,
});
