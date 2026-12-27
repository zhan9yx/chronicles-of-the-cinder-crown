/**
 * @file src/content/packs/weapons_tools/cultural_daggers_and_blades/bladesA.js
 * Museum-grade procedural micro-voxel builders for Cultural Blades 1 to 3:
 *   1. bld_morningstar_gilded_parrying_dagger (Royal main-gauche parrying dagger)
 *   2. bld_desert_curved_sun_scimitar        (Deeply curved desert shamshir scimitar)
 *   3. bld_silverwoods_twin_vine_leafblade   (Elven S-curved emerald-leaf shortsword)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even dimensions with boundary voxel locks on X, Y, Z for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with >= 2-vox thick base contact, 2-vox guards & curved spines
 * - Emissive rune inlays aligned on even y/z coordinates for crisp LOD1 survival
 * - Zero Three.js imports, zero static fluids, zero matte_voxel fallbacks
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  clearBoxVox,
  darken,
  mixShade,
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
 * so swept quillons, basket ribs, and crescent guards never snap under LOD1 pooling.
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
 * Pale silver-birch longitudinal grain painter for Elven grips.
 */
function silverBirchGrainY(baseHex, veinHex) {
  const f = pLeather(baseHex, 0.05);
  return (x, y, z) => {
    const grain = Math.sin(y * 0.28 + Math.cos(x * 0.8 + z * 0.6) * 1.1) * 0.5 + 0.5;
    return mixShade(f(x, y, z), veinHex, grain * 0.22);
  };
}

/**
 * Subtle watered Damascus steel banding painter along the blade curve.
 */
function damascusSteel(baseHex, brightHex, darkHex) {
  const f = pMetal(baseHex, 0.05);
  return (x, y, z) => {
    const ripple = Math.sin(y * 0.36 + Math.sin(x * 0.55) * 2.1 + z * 0.4) * 0.5 + 0.5;
    const c = f(x, y, z);
    if (ripple > 0.72) return mixShade(c, brightHex, (ripple - 0.72) * 1.1);
    if (ripple < 0.24) return mixShade(c, darkHex, (0.24 - ripple) * 0.9);
    return c;
  };
}

// ============================================================================
// 1. bld_morningstar_gilded_parrying_dagger (kingdom_morningstar, T3, vs=0.010m)
//    Occupied bounds: W=22 (0.220m), H=56 (0.560m), D=16 (0.160m)
// ============================================================================
function morningstarGildedParryingDagger(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.FABRIC,
    MAT.GLAZE,
  ];
  const g = createScopedGrid(22, 56, 16, vs, matKeys);
  const cx = 10.5;
  const cz = 7.5;

  const steel = pMetal(0xb5c0cc, 0.06);
  const steelBright = 0xe8eff6;
  const steelMid = pMetal(0x8a97a6, 0.06);
  const ironFuller = pMetal(0x3a434f, 0.07);
  const ironDark = darken(0x2d333c, 0.85);
  const brass = pMetal(0xd4a43f, 0.08);
  const brassRich = pMetal(0xb68229, 0.07);
  const brassBright = 0xf4d474;
  const crimsonLeather = pLeather(0x7d1c26, 0.08);
  const crimsonDeep = darken(0x521118, 0.85);
  const crimsonSilk = pFabric(0x9e2330, 0.07);
  const ruby = pGlaze(0xc0243a, 0.06);
  const rubyBright = 0xea5468;

  // 1. Grounded faceted gilded-brass urn pommel (y = 0..6, flush base at y = 0..1)
  boxVox(g, 9, 0, 6, 12, 1, 9, brassRich, MAT.BRASS);
  boxVox(g, 8, 2, 5, 13, 4, 10, brass, MAT.BRASS);
  boxVox(g, 9, 2, 5, 12, 4, 5, brassBright, MAT.BRASS);
  boxVox(g, 9, 2, 10, 12, 4, 10, brassBright, MAT.BRASS);
  // Inset royal ruby cabochons on front & rear pommel facets
  boxVox(g, 10, 2, 4, 11, 3, 5, ruby, MAT.GLAZE);
  boxVox(g, 10, 2, 10, 11, 3, 11, ruby, MAT.GLAZE);
  // Waisted stepped brass pommel collar
  boxVox(g, 8, 5, 5, 13, 6, 10, brassRich, MAT.BRASS);
  boxVox(g, 9, 5, 6, 12, 6, 9, ironDark, MAT.IRON);

  // 2. Crimson leather grip with diagonal gilded brass wire wrap & silk core (y = 6..15)
  for (let y = 6; y <= 15; y += 1) {
    const t = (y - 6) / 9;
    const swell = Math.sin(t * Math.PI) * 0.45;
    const rx = 1.9 + swell;
    const rz = 1.7 + swell * 0.8;
    for (let z = 5; z <= 10; z += 1) {
      for (let x = 8; x <= 13; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz <= 1.08) {
          const ang = Math.atan2(z - cz, x - cx);
          const helix = Math.sin(y * 1.35 + ang * 2.0);
          if (y === 6 || y === 15) {
            setVox(g, x, y, z, brassBright, MAT.BRASS);
          } else if (helix > 0.62) {
            setVox(g, x, y, z, brass(x, y, z), MAT.BRASS);
          } else if (helix < -0.58) {
            setVox(g, x, y, z, crimsonDeep, MAT.LEATHER);
          } else if ((y % 2 === 0) && Math.abs(x - cx) < 1.2) {
            setVox(g, x, y, z, crimsonSilk(x, y, z), MAT.FABRIC);
          } else {
            setVox(g, x, y, z, crimsonLeather(x, y, z), MAT.LEATHER);
          }
        }
      }
    }
  }

  // 3. Central forged-steel & gilded-brass ecusson hub (y = 15..19)
  boxVox(g, 8, 15, 5, 13, 19, 10, brass, MAT.BRASS);
  boxVox(g, 9, 16, 4, 12, 18, 11, ironDark, MAT.IRON);
  boxVox(g, 9, 16, 5, 12, 18, 10, brassRich, MAT.BRASS);

  // 4. Sweeping 2-vox-thick gilded-brass main-gauche quillons (locking X = 0..21)
  line2Vox(g, [8, 16, 7], [4, 17, 7], brass, MAT.BRASS);
  line2Vox(g, [4, 17, 7], [1, 19, 7], brass, MAT.BRASS);
  line2Vox(g, [1, 19, 7], [0, 22, 7], brassBright, MAT.BRASS);
  // Curled royal finial spheres at -X and +X tips (2x2x2 safe)
  boxVox(g, 0, 21, 6, 1, 23, 9, brassBright, MAT.BRASS);
  boxVox(g, 0, 22, 7, 1, 22, 8, rubyBright, MAT.GLAZE);

  line2Vox(g, [12, 16, 7], [16, 17, 7], brass, MAT.BRASS);
  line2Vox(g, [16, 17, 7], [19, 19, 7], brass, MAT.BRASS);
  line2Vox(g, [19, 19, 7], [20, 22, 7], brassBright, MAT.BRASS);
  boxVox(g, 20, 21, 6, 21, 23, 9, brassBright, MAT.BRASS);
  boxVox(g, 20, 22, 7, 21, 22, 8, rubyBright, MAT.GLAZE);

  // 5. Sweeping pierced-brass sail/basket guard on +Z face (locking Z = 14..15)
  // Build solid arched brass shell, then pierce clean gothic diamond windows!
  for (let y = 14; y <= 25; y += 1) {
    const ty = (y - 14) / 11;
    const halfSpan = Math.round(4.0 + Math.sin(ty * Math.PI * 0.92) * 3.8);
    const bulgeZ = Math.round(10 + Math.sin(Math.min(1, ty * 1.15) * Math.PI * 0.78) * 5.0);
    const x0 = Math.max(2, Math.floor(cx - halfSpan));
    const x1 = Math.min(19, Math.ceil(cx + halfSpan));
    for (let x = x0; x <= x1; x += 1) {
      const nx = Math.abs(x - cx) / Math.max(1, halfSpan);
      const sz = Math.min(15, Math.max(10, Math.round(bulgeZ - nx * nx * 4.0)));
      const col = (y >= 23 || nx > 0.82) ? brassBright : brass(x, y, sz);
      // 2 voxels thick in Z so curved sail survives LOD1 pooling cleanly
      setVox(g, x, y, sz, col, MAT.BRASS);
      if (sz - 1 >= 9) setVox(g, x, y, sz - 1, brassRich(x, y, sz - 1), MAT.BRASS);
    }
  }
  // Connect basket base solidly to grip collar & ecusson (y = 14..16)
  boxVox(g, 7, 14, 10, 14, 16, 13, brassRich, MAT.BRASS);
  // Crimson velvet inner liner tucked inside lower basket bowl
  boxVox(g, 8, 15, 10, 13, 17, 11, crimsonSilk, MAT.FABRIC);
  // Anchor outer basket shoulders solidly to quillons (y = 17..19)
  line2Vox(g, [3, 18, 8], [4, 18, 11], brass, MAT.BRASS);
  line2Vox(g, [17, 18, 8], [16, 18, 11], brass, MAT.BRASS);
  // Lock exact Z=14..15 rim crown centered over sail peak with royal ruby crest
  boxVox(g, 8, 18, 14, 13, 21, 15, brassBright, MAT.BRASS);
  boxVox(g, 10, 18, 14, 11, 20, 15, ruby, MAT.GLAZE);
  // Pierce 2 crisp 2x2 gothic apertures flanking the royal crest (true pierced-brass openwork!)
  clearBoxVox(g, 6, 19, 10, 7, 21, 15);
  clearBoxVox(g, 14, 19, 10, 15, 21, 15);
  // Lower pair of slender carved side vents
  clearBoxVox(g, 7, 16, 12, 8, 17, 15);
  clearBoxVox(g, 13, 16, 12, 14, 17, 15);

  // Sculpted counter-knuckle bow & twin pierced guard arches on -Z face (locking Z = 0..1)
  line2Vox(g, [8, 15, 5], [7, 16, 2], brassRich, MAT.BRASS);
  line2Vox(g, [7, 16, 2], [7, 20, 0], brass, MAT.BRASS);
  line2Vox(g, [7, 20, 0], [10, 22, 0], brassBright, MAT.BRASS);
  line2Vox(g, [12, 15, 5], [13, 16, 2], brassRich, MAT.BRASS);
  line2Vox(g, [13, 16, 2], [13, 20, 0], brass, MAT.BRASS);
  line2Vox(g, [13, 20, 0], [10, 22, 0], brassBright, MAT.BRASS);
  // Center vertical steel rib connecting rear arch to ricasso
  line2Vox(g, [10, 15, 3], [10, 21, 0], brassRich, MAT.BRASS);
  boxVox(g, 9, 17, 0, 12, 19, 1, brassBright, MAT.BRASS);
  boxVox(g, 10, 18, 0, 11, 18, 1, ruby, MAT.GLAZE);
  // Tie top crest back cleanly into ricasso
  boxVox(g, 9, 20, 1, 12, 21, 5, brass, MAT.BRASS);

  // 6. Reinforced royal ricasso & twin sword-breaker side spurs (y = 19..24)
  boxVox(g, 8, 19, 6, 13, 23, 9, ironDark, MAT.IRON);
  boxVox(g, 9, 19, 5, 12, 22, 10, brass, MAT.BRASS);
  boxVox(g, 9, 20, 5, 12, 21, 10, steelMid, MAT.STEEL);
  // Small projecting brass side lugs / blade-catchers on ricasso edges
  boxVox(g, 6, 22, 7, 7, 23, 8, brassBright, MAT.BRASS);
  boxVox(g, 14, 22, 7, 15, 23, 8, brassBright, MAT.BRASS);

  // 7. Sleek symmetrical diamond-section parrying dagger blade with dark-iron fuller (y = 22..55)
  for (let y = 22; y <= 55; y += 1) {
    let halfW;
    if (y <= 27) halfW = 3.0;
    else if (y <= 44) halfW = 3.0 - ((y - 27) / 17) * 1.1;
    else if (y <= 53) halfW = 1.9 - ((y - 44) / 9) * 1.15;
    else halfW = 0.6;

    // Symmetric half-integer bounds eliminate Math.round(+0.5) rightward drift at LOD0 & LOD1
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(7, Math.floor(cx - span));
    const x1 = Math.min(14, Math.ceil(cx + span));
    const inFuller = y >= 24 && y <= 41;

    for (let x = x0; x <= x1; x += 1) {
      const distNorm = Math.abs(x - cx) / Math.max(0.7, span + 0.5);
      const isCenterRidge = Math.abs(x - cx) <= 0.6;
      const isEdge = x === x0 || x === x1;

      if (y >= 52) {
        // Razor-crisp centered diamond needle point locked to X = 10..11, Y = 54..55
        if (x === 10 || x === 11) {
          boxVox(g, x, y, 7, x, y, 8, steelBright, MAT.STEEL);
        }
      } else if (isEdge && span >= 1) {
        // Razor-bright beveled cutting edges (2 voxels in Z for crisp LOD1 read)
        setVox(g, x, y, 7, steelBright, MAT.STEEL);
        setVox(g, x, y, 8, steelBright, MAT.STEEL);
      } else if (isCenterRidge) {
        if (inFuller) {
          // Recessed dark-iron central fuller groove framed by raised bright steel cheeks
          setVox(g, x, y, 7, ironFuller(x, y, 7), MAT.IRON);
          setVox(g, x, y, 8, ironFuller(x, y, 8), MAT.IRON);
        } else {
          // Raised proud diamond central ridge tapering cleanly into the tip
          boxVox(g, x, y, 6, x, y, 9, steelBright, MAT.STEEL);
        }
      } else {
        // Sloped forged-steel flat cheeks framing the recessed fuller
        const zLo = distNorm < 0.62 ? 6 : 7;
        const zHi = distNorm < 0.62 ? 9 : 8;
        const col = distNorm < 0.62 ? steel(x, y, zLo) : steelMid(x, y, zLo);
        boxVox(g, x, y, zLo, x, y, zHi, col, MAT.STEEL);
      }
    }
  }
  // Lock exact centered tip cell cleanly to X = 10..11, Y = 54..55, Z = 7..8
  boxVox(g, 10, 52, 7, 11, 55, 8, steelBright, MAT.STEEL);
  // Decorative gilded-brass spine crest inset at fuller start (y = 24..25)
  boxVox(g, 10, 24, 6, 11, 25, 6, brassBright, MAT.BRASS);
  boxVox(g, 10, 24, 9, 11, 25, 9, brassBright, MAT.BRASS);

  return {
    grid: g,
    gripVox: [10, 10, 7],
    tipVox: [10, 55, 7],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. bld_desert_curved_sun_scimitar (neutral_steppe_nomad_khanate, T3, vs=0.012m)
//    Occupied bounds: W=36 (0.432m), H=82 (0.984m), D=10 (0.120m)
// ============================================================================
function desertCurvedSunScimitar(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.LEATHER,
    MAT.TIMBER,
  ];
  const g = createScopedGrid(36, 82, 10, vs, matKeys);
  const cz = 4.5;

  const bladeSteel = damascusSteel(0xb9c5d1, 0xecf3f9, 0x738294);
  const edgeBright = 0xf0f5fa;
  const spineIron = pMetal(0x4a5460, 0.07);
  const gold = pMetal(0xdda836, 0.08);
  const goldDeep = pMetal(0xa8771e, 0.08);
  const goldBright = 0xf6db74;
  const turquoise = pGlaze(0x1ba2b0, 0.07);
  const turquoiseBright = 0x4ae0ea;
  const leather = pLeather(0x6e3a20, 0.08);
  const leatherDark = darken(0x452212, 0.85);
  const walnut = pTimber(0x52311a, 0.09);

  // 1. Hooked gilded-gold desert shamshir hawk-head pommel (grounded y = 0..1)
  boxVox(g, 5, 0, 3, 12, 1, 6, goldDeep, MAT.BRASS);
  boxVox(g, 4, 1, 3, 12, 4, 6, gold, MAT.BRASS);
  // Swept rear pistol-hook curve toward -X
  boxVox(g, 3, 2, 3, 6, 5, 6, goldBright, MAT.BRASS);
  boxVox(g, 5, 4, 3, 11, 7, 6, gold, MAT.BRASS);
  // Turquoise sun-eye jewel embedded in both flanks of the gold pommel
  boxVox(g, 7, 2, 2, 9, 4, 3, turquoiseBright, MAT.GLAZE);
  boxVox(g, 7, 2, 6, 9, 4, 7, turquoiseBright, MAT.GLAZE);
  // Lower carved bolster ferrule
  boxVox(g, 7, 6, 3, 12, 7, 6, goldDeep, MAT.BRASS);

  // 2. Curved walnut & crimson-brown stitched-leather shamshir grip (y = 7..18)
  for (let y = 7; y <= 18; y += 1) {
    const t = (y - 7) / 11;
    const gx = 9.5 + t * 1.4 - Math.sin(t * Math.PI) * 0.6;
    const x0 = Math.round(gx - 2.0);
    const x1 = Math.round(gx + 2.0);
    for (let z = 3; z <= 6; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (Math.abs(x - gx) <= 2.1) {
          if (y === 12 || y === 13) {
            setVox(g, x, y, z, gold(x, y, z), MAT.BRASS);
          } else if (z === 3 || z === 6) {
            const band = (y + x) % 4 === 0;
            setVox(g, x, y, z, band ? leatherDark : leather(x, y, z), MAT.LEATHER);
          } else {
            setVox(g, x, y, z, walnut(x, y, z), MAT.TIMBER);
          }
        }
      }
    }
  }

  // 3. Turquoise-glaze & gilded crescent crossguard (locking X=0..1 and Z=0..9)
  // Central sculpted gold & turquoise ecusson collar with front/back langets
  boxVox(g, 8, 17, 1, 14, 21, 8, gold, MAT.BRASS);
  boxVox(g, 9, 18, 0, 13, 21, 9, goldBright, MAT.BRASS);
  boxVox(g, 10, 18, 0, 12, 20, 1, turquoise, MAT.GLAZE);
  boxVox(g, 10, 18, 8, 12, 20, 9, turquoise, MAT.GLAZE);
  // Up-curving tongue langets embracing ricasso & top grip
  boxVox(g, 9, 14, 2, 13, 17, 7, goldDeep, MAT.BRASS);
  boxVox(g, 10, 15, 2, 12, 16, 7, turquoiseBright, MAT.GLAZE);
  boxVox(g, 9, 21, 2, 13, 24, 7, gold, MAT.BRASS);

  // Sweeping left (-X) upturned crescent quillon reaching X = 0..1
  line2Vox(g, [7, 18, 4], [3, 19, 4], gold, MAT.BRASS);
  line2Vox(g, [3, 19, 4], [0, 22, 4], goldBright, MAT.BRASS);
  boxVox(g, 0, 22, 3, 1, 25, 6, goldBright, MAT.BRASS);
  boxVox(g, 1, 20, 3, 3, 22, 6, turquoise, MAT.GLAZE);
  // Sweeping right (+X) upturned crescent quillon reaching X = 21..22
  line2Vox(g, [14, 18, 4], [18, 19, 4], gold, MAT.BRASS);
  line2Vox(g, [18, 19, 4], [21, 22, 4], goldBright, MAT.BRASS);
  boxVox(g, 20, 22, 3, 21, 25, 6, goldBright, MAT.BRASS);
  boxVox(g, 17, 20, 3, 19, 22, 6, turquoise, MAT.GLAZE);
  // Inlaid turquoise glaze bezel along lower guard arch
  boxVox(g, 4, 18, 3, 7, 19, 6, turquoise, MAT.GLAZE);
  boxVox(g, 15, 18, 3, 18, 19, 6, turquoise, MAT.GLAZE);

  // 4. Deeply curved gleaming shamshir scimitar blade with flowing gilded spine scroll (y = 20..81)
  // Parametric centerline sweeps smoothly into X = 34..35, Y = 80..81 with zero abrupt tip nub
  const centerForY = (y) => {
    const t = Math.max(0, Math.min(1, (y - 20) / 61));
    return 11.2 + Math.pow(t, 1.62) * 23.3;
  };
  const widthForY = (y) => {
    const t = Math.max(0, Math.min(1, (y - 20) / 61));
    if (t < 0.14) return 3.0;
    if (t < 0.58) return 3.0 + Math.sin(((t - 0.14) / 0.44) * Math.PI) * 0.7;
    if (t < 0.90) return 3.0 - ((t - 0.58) / 0.32) * 1.95;
    return 1.05 * (1 - ((t - 0.90) / 0.10) * 0.35);
  };

  for (let y = 20; y <= 81; y += 1) {
    const t = (y - 20) / 61;
    const cx = centerForY(y);
    const hw = widthForY(y);
    const xBack = Math.max(0, Math.floor(cx - hw));
    const xFront = Math.min(35, Math.ceil(cx + hw));
    const prevBack = y > 20 ? Math.max(0, Math.floor(centerForY(y - 1) - widthForY(y - 1))) : xBack;
    const prevFront = y > 20 ? Math.min(35, Math.ceil(centerForY(y - 1) + widthForY(y - 1))) : xFront;
    const spanLo = Math.min(xBack, Math.max(xBack - 1, prevBack));
    const spanHi = Math.max(xFront, Math.min(xFront + 1, prevFront));

    for (let x = spanLo; x <= spanHi; x += 1) {
      const rel = (x - xBack) / Math.max(1, xFront - xBack);
      const isSpine = x <= xBack + 0.95;
      const isEdge = x >= xFront - 0.85;
      const isScrollZone = t >= 0.08 && t <= 0.68 && rel >= 0.18 && rel <= 0.40;

      if (y >= 80) {
        // Tapered horn-curve tip locked smoothly at X = 34..35, Y = 80..81
        if (x >= 34) {
          boxVox(g, x, y, 4, x, y, 5, edgeBright, MAT.STEEL);
        }
      } else if (isSpine && t < 0.86) {
        // Sleek reinforced dark-iron spine capped by continuous gilded trim line
        boxVox(g, x, y, 3, x, y, 6, spineIron(x, y, 4), MAT.IRON);
        if (t <= 0.72) {
          setVox(g, x, y, 3, gold(x, y, 3), MAT.BRASS);
          setVox(g, x, y, 6, gold(x, y, 6), MAT.BRASS);
        }
      } else if (isEdge) {
        // Gleaming bright convex cutting edge (2 voxels in Z for crisp wedge bevel)
        boxVox(g, x, y, 4, x, y, 5, edgeBright, MAT.STEEL);
      } else if (isScrollZone) {
        // Flowing golden spine scroll with spaced turquoise sun medallions
        const isMedallion = ((y === 28 || y === 29 || y === 40 || y === 41 || y === 52 || y === 53) && rel >= 0.20 && rel <= 0.38);
        const scrollRibbon = Math.sin(y * 0.28) > -0.15;
        if (isMedallion) {
          boxVox(g, x, y, 3, x, y, 6, turquoiseBright, MAT.GLAZE);
        } else if (scrollRibbon) {
          boxVox(g, x, y, 3, x, y, 6, goldBright, MAT.BRASS);
        } else {
          boxVox(g, x, y, 3, x, y, 6, bladeSteel(x, y, 4), MAT.STEEL);
        }
      } else {
        // Damascus watered-steel blade body tapering slightly toward convex edge
        const zLo = rel < 0.65 ? 3 : 4;
        const zHi = rel < 0.65 ? 6 : 5;
        boxVox(g, x, y, zLo, x, y, zHi, bladeSteel(x, y, 4), MAT.STEEL);
      }
    }
  }
  // Ornate gilded sun-crescent medallion stamped over blade ricasso (y = 22..26)
  boxVox(g, 10, 23, 3, 12, 25, 6, goldBright, MAT.BRASS);
  boxVox(g, 10, 24, 3, 11, 24, 6, turquoiseBright, MAT.GLAZE);
  // Smooth continuous tip wedge matching the crescent slope at X = 34..35, Y = 80..81
  boxVox(g, 34, 80, 4, 35, 81, 5, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [10, 12, 4],
    tipVox: [34, 81, 4],
    axis: [0.34, 0.94, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. bld_silverwoods_twin_vine_leafblade (concord_emerald_bough, T3, vs=0.011m)
//    Occupied bounds: W=24 (0.264m), H=76 (0.836m), D=10 (0.110m)
// ============================================================================
function silverwoodsTwinVineLeafblade(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.TIMBER,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.EMISSIVE,
    MAT.SILK,
  ];
  const g = createScopedGrid(24, 76, 10, vs, matKeys);
  const cxBase = 11.5;

  const silverSteel = pMetal(0xcad8e4, 0.05);
  const silverEdge = 0xf2f7fc;
  const silverSpine = pMetal(0x889ab0, 0.06);
  const paleBirch = silverBirchGrainY(0xe0dac9, 0xb5ad98);
  const gold = pMetal(0xd8b454, 0.07);
  const goldBright = 0xf5de88;
  const emerald = pGlaze(0x1b8f56, 0.07);
  const emeraldBright = 0x4de096;
  const silk = pFabric(0x286648, 0.08);
  const runeGlow = 0x36ea84;
  const runeCore = 0xb8ffd4;

  // 1. Elven lotus-bud pommel cradling glowing emerald drop (grounded y = 0..1)
  boxVox(g, 10, 0, 3, 13, 1, 6, gold, MAT.BRASS);
  boxVox(g, 9, 2, 3, 14, 4, 6, goldBright, MAT.BRASS);
  // Twin glowing emerald seed core aligned on even y/z for crisp LOD1 survival
  boxVox(g, 11, 2, 4, 12, 3, 5, runeGlow, MAT.EMISSIVE);
  boxVox(g, 10, 2, 2, 13, 3, 3, emerald, MAT.GLAZE);
  boxVox(g, 10, 2, 6, 13, 3, 7, emerald, MAT.GLAZE);
  boxVox(g, 10, 4, 3, 13, 6, 6, gold, MAT.BRASS);

  // 2. Waisted pale-birch grip entwined with helical twin-vine wrap (y = 6..18)
  for (let y = 6; y <= 18; y += 1) {
    const t = (y - 6) / 12;
    const rx = 1.9 + Math.cos(t * Math.PI * 2) * 0.25;
    const rz = 1.7 + Math.sin(t * Math.PI) * 0.3;
    for (let z = 3; z <= 6; z += 1) {
      for (let x = 9; x <= 14; x += 1) {
        const dx = (x - cxBase) / rx;
        const dz = (z - 4.5) / rz;
        if (dx * dx + dz * dz <= 1.15) {
          const ang = Math.atan2(z - 4.5, x - cxBase);
          const vineA = Math.sin(y * 1.1 + ang * 2.0);
          const vineB = Math.sin(y * 1.1 - ang * 2.0 + Math.PI);
          if (y === 6 || y === 18) {
            setVox(g, x, y, z, goldBright, MAT.BRASS);
          } else if (vineA > 0.58) {
            setVox(g, x, y, z, gold(x, y, z), MAT.BRASS);
          } else if (vineB > 0.62) {
            setVox(g, x, y, z, silk(x, y, z), MAT.SILK);
          } else {
            setVox(g, x, y, z, paleBirch(x, y, z), MAT.TIMBER);
          }
        }
      }
    }
  }

  // 3. Sculpted emerald-leaf crossguard (locking X = 0..23 and Z = 0..9)
  // Central golden calyx collar + emerald leaf jewels front & back
  boxVox(g, 9, 17, 1, 14, 21, 8, gold, MAT.BRASS);
  boxVox(g, 10, 18, 0, 13, 21, 9, goldBright, MAT.BRASS);
  boxVox(g, 11, 18, 0, 12, 20, 1, emeraldBright, MAT.GLAZE);
  boxVox(g, 11, 18, 8, 12, 20, 9, emeraldBright, MAT.GLAZE);

  // Twin sweeping botanical emerald-leaf wings fanning symmetrically to X = 0..1 and 22..23
  for (const side of [-1, 1]) {
    const startX = side < 0 ? 9 : 14;
    const tipX = side < 0 ? 0 : 22;
    line2Vox(g, [startX, 18, 4], [startX + side * 4, 19, 4], gold, MAT.BRASS);
    line2Vox(g, [startX + side * 4, 19, 4], [tipX, 23, 4], goldBright, MAT.BRASS);
    // Broad sculpted emerald leaf-blade tucked inside upper curved brass rib
    for (let step = 1; step <= 9; step += 1) {
      const lx = Math.round(startX + side * step);
      const t = step / 9;
      const midY = 19 + t * 4.5;
      const leafHalfH = Math.sin(t * Math.PI) * 2.4;
      const yLo = Math.round(midY - leafHalfH * 0.5);
      const yHi = Math.round(midY + leafHalfH);
      for (let y = yLo; y <= yHi; y += 1) {
        const isRim = y === yHi || step >= 8;
        boxVox(
          g,
          lx,
          y,
          3,
          lx,
          y,
          6,
          isRim ? goldBright : (y >= midY ? emeraldBright : emerald(lx, y, 4)),
          isRim ? MAT.BRASS : MAT.GLAZE
        );
      }
    }
    // Lower sweeping vine-tendril curl beneath each leaf wing
    line2Vox(g, [startX + side * 2, 18, 4], [startX + side * 5, 16, 4], emerald, MAT.GLAZE);
    // Lock exact outer X tip cell cleanly (2x2x2 survivable)
    const capX0 = side < 0 ? 0 : 22;
    boxVox(g, capX0, 22, 3, capX0 + 1, 25, 6, goldBright, MAT.BRASS);
    boxVox(g, capX0, 23, 4, capX0 + 1, 24, 5, emeraldBright, MAT.GLAZE);
  }

  // 4. Graceful S-curved elven silver-steel leaf blade with continuous glowing emerald spine inlay (y = 20..75)
  const centerS = (y) => {
    const t = Math.max(0, Math.min(1, (y - 20) / 55));
    // Smooth living S-curve settling cleanly to cxBase at tip (t=1)
    return cxBase + Math.sin(t * Math.PI * 2.0) * 1.45 * Math.sin(t * Math.PI * 0.92 + 0.15);
  };
  const leafHalfWidth = (y) => {
    const t = Math.max(0, Math.min(1, (y - 20) / 55));
    if (t < 0.14) return 2.8 - t * 3.0;
    if (t < 0.56) return 2.4 + Math.sin(((t - 0.14) / 0.42) * Math.PI * 0.52) * 2.15;
    if (t < 0.94) return 4.55 * (1 - Math.pow((t - 0.56) / 0.38, 1.32)) + 0.45;
    return 0.75;
  };

  for (let y = 20; y <= 75; y += 1) {
    const cx = centerS(y);
    const hw = leafHalfWidth(y);
    const x0 = Math.max(2, Math.floor(cx - hw));
    const x1 = Math.min(21, Math.ceil(cx + hw));
    const isRuneBand = y >= 24 && y <= 60;

    for (let x = x0; x <= x1; x += 1) {
      const distNorm = Math.abs(x - cx) / Math.max(0.8, hw);
      const isEdge = x === x0 || x === x1;
      const isCenter = Math.abs(x - cx) <= 0.78;

      if (y >= 73) {
        if (x === 11 || x === 12) {
          boxVox(g, x, y, 4, x, y, 5, silverEdge, MAT.STEEL);
        }
      } else if (isEdge && hw >= 1.4) {
        // Gleaming double-edged elven leaf bevel
        boxVox(g, x, y, 4, x, y, 5, silverEdge, MAT.STEEL);
      } else if (isCenter && isRuneBand) {
        // Continuous glowing emerald emissive_rune vine spine (unbroken flow at LOD0 & LOD1!)
        const node = ((y >> 1) % 5 === 0);
        const col = node ? runeCore : runeGlow;
        boxVox(g, x, y, 4, x, y, 5, col, MAT.EMISSIVE);
        setVox(g, x, y, 3, col, MAT.EMISSIVE);
        setVox(g, x, y, 6, col, MAT.EMISSIVE);
      } else if (isCenter) {
        boxVox(g, x, y, 3, x, y, 6, silverSpine(x, y, 4), MAT.STEEL);
      } else {
        // Subtle twin-vine golden filigree framing the glowing spine near blade base
        const nearVine = y >= 22 && y <= 46 && Math.abs(Math.abs(x - cx) - 1.65) <= 0.45 && (y % 4 === 0 || y % 4 === 1);
        const zLo = distNorm < 0.60 ? 3 : 4;
        const zHi = distNorm < 0.60 ? 6 : 5;
        if (nearVine) {
          boxVox(g, x, y, zLo, x, y, zHi, gold(x, y, 4), MAT.BRASS);
        } else {
          boxVox(g, x, y, zLo, x, y, zHi, silverSteel(x, y, 4), MAT.STEEL);
        }
      }
    }
  }
  // Sculpted golden calyx wrap clasping lower blade base (y = 21..24)
  boxVox(g, 10, 21, 3, 13, 23, 6, goldBright, MAT.BRASS);
  boxVox(g, 11, 22, 3, 12, 23, 6, emeraldBright, MAT.GLAZE);
  // Crisp centered needle point locked cleanly to X = 11..12, Y = 74..75
  boxVox(g, 11, 72, 4, 12, 75, 5, silverEdge, MAT.STEEL);

  return {
    grid: g,
    gripVox: [11, 12, 4],
    tipVox: [11, 75, 4],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const BLADE_BUILDERS_A = Object.freeze({
  bld_morningstar_gilded_parrying_dagger: morningstarGildedParryingDagger,
  bld_desert_curved_sun_scimitar: desertCurvedSunScimitar,
  bld_silverwoods_twin_vine_leafblade: silverwoodsTwinVineLeafblade,
});
