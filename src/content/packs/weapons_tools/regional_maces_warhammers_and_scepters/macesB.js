/**
 * @file src/content/packs/weapons_tools/regional_maces_warhammers_and_scepters/macesB.js
 * Museum-grade procedural micro-voxel builders for Regional Blunt Arms 4 to 6:
 *   4. mce_sunspire_solar_lotus_scepter       (sunspire_sultanate, turquoise-lotus solar topaz martial scepter)
 *   5. mce_silverwoods_ironwood_druid_shillelagh (concord_emerald_bough, gnarled ironwood & emerald-sap war-club)
 *   6. mce_greyharbor_boarding_belaying_maul  (kingdom_greyharbor_south, brass-shod teak naval boarding maul)
 *
 * Craft invariants:
 * - Canonical materialKeys from docs/architecture_research/semantic_material_table.json only
 * - Even grid dimensions with >= 2x2x2 boundary locks for 0.00% LOD0->LOD1 bounds drift
 * - Grounded minY === 0 with 6-connected anatomy (prePruneComponents === 1, rawPruned === 0 at LOD0/LOD1)
 * - Even-aligned emissive_rune inlays for crisp LOD1 survival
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
 * Stamps a strictly 6-connected 2x2x2-thick line between integer coords `a` and `b`
 * so lotus petals, twisted roots, and open lanyard rings survive LOD1 downsampling intact.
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

function woodGrainY(baseHex, seamHex, variance = 0.09) {
  const f = pTimber(baseHex, variance);
  return (x, y, z) => {
    const ring = Math.sin(y * 0.22 + Math.sin(x * 0.72 + z * 0.68) * 1.4) * 0.5 + 0.5;
    return mixShade(f(x, y, z), seamHex, ring * 0.30);
  };
}

function foliageShade(baseHex, lightHex) {
  return (x, y, z) => {
    const n = Math.sin(x * 1.7 + y * 1.1 + z * 1.9) * 0.5 + 0.5;
    return mixShade(baseHex, lightHex, n * 0.65);
  };
}

// ============================================================================
// 4. mce_sunspire_solar_lotus_scepter (sunspire_sultanate, vs=0.010m)
//    Occupied bounds: W=26 (0.260m), H=76 (0.760m), D=26 (0.260m)
// ============================================================================
function sunspireSolarLotusScepter(vs) {
  const matKeys = [
    MAT.BRASS,
    MAT.GLAZE,
    MAT.TIMBER,
    MAT.SILK,
    MAT.STEEL,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(26, 76, 26, vs, matKeys);
  const cx = 12.5;
  const cz = 12.5;

  const gold = pMetal(0xdcb042, 0.07);
  const brass = pMetal(0xb58328, 0.08);
  const goldBright = 0xf7da72;
  const steelTrim = pMetal(0xb0c2d4, 0.06);
  const cedar = woodGrainY(0x7c4a2a, 0x452512, 0.09);
  const lapis = pGlaze(0x214594, 0.07);
  const turquoise = pGlaze(0x1eb0a8, 0.08);
  const turquoiseBright = 0x5be6dc;
  const crimsonSilk = pFabric(0x8e1f2c, 0.08);
  const goldSilk = pFabric(0xe5bd56, 0.06);
  const topaz = 0xffa818;
  const topazCore = 0xfff29a;

  // 1. Grounded gilded-brass lotus ferrule foot (y = 0..8, flush y = 0..1)
  boxVox(g, 10, 0, 10, 15, 1, 15, brass, MAT.BRASS);
  discVox(g, cx, 2, cz, 3.3, 3.3, gold, MAT.BRASS);
  discVox(g, cx, 3, cz, 3.0, 3.0, lapis, MAT.GLAZE);
  discVox(g, cx, 4, cz, 3.3, 3.3, goldBright, MAT.BRASS);
  discVox(g, cx, 5, cz, 2.7, 2.7, turquoise, MAT.GLAZE);
  discVox(g, cx, 6, cz, 2.9, 2.9, brass, MAT.BRASS);
  discVox(g, cx, 7, cz, 2.6, 2.6, gold, MAT.BRASS);

  // 2. Crimson silk & gold-thread wrapped grip (y = 8..24)
  for (let y = 8; y <= 24; y += 1) {
    if (y === 8 || y === 24 || y === 16) {
      discVox(g, cx, y, cz, 2.85, 2.85, goldBright, MAT.BRASS);
      continue;
    }
    for (let z = 9; z <= 16; z += 1) {
      for (let x = 9; x <= 16; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 > 6.2) continue;
        const ang = Math.atan2(dz, dx);
        const helix = Math.sin((y / 3.4) * Math.PI * 2 + ang * 1.5);
        if (d2 >= 2.2 && helix > 0.56) {
          setVox(g, x, y, z, goldSilk(x, y, z), MAT.SILK);
        } else {
          setVox(g, x, y, z, crimsonSilk(x, y, z), MAT.SILK);
        }
      }
    }
  }

  // 3. Lapis-inlaid cedar desert scepter shaft (y = 25..46)
  for (let y = 25; y <= 46; y += 1) {
    if (y === 34 || y === 35) {
      // Mid-shaft brass & turquoise lotus collar node
      discVox(g, cx, y, cz, 3.3, 3.3, gold, MAT.BRASS);
      boxVox(g, 11, y, 9, 14, y, 16, turquoiseBright, MAT.GLAZE);
      boxVox(g, 9, y, 11, 16, y, 14, turquoiseBright, MAT.GLAZE);
      continue;
    }
    if (y === 33 || y === 36) {
      discVox(g, cx, y, cz, 2.9, 2.9, steelTrim, MAT.STEEL);
      continue;
    }
    discVox(g, cx, y, cz, 2.35, 2.35, cedar, MAT.TIMBER);
    // Four recessed lapis-blue ceramic inlay stripes running along the cedar shaft
    boxVox(g, 12, y, 10, 13, y, 10, lapis, MAT.GLAZE);
    boxVox(g, 12, y, 15, 13, y, 15, lapis, MAT.GLAZE);
    boxVox(g, 10, y, 12, 10, y, 13, lapis, MAT.GLAZE);
    boxVox(g, 15, y, 12, 15, y, 13, lapis, MAT.GLAZE);
  }

  // 4. Stepped gilded-brass receptacle chalice supporting the lotus bloom (y = 44..51)
  discVox(g, cx, 44, cz, 3.3, 3.3, brass, MAT.BRASS);
  discVox(g, cx, 45, cz, 4.1, 4.1, gold, MAT.BRASS);
  discVox(g, cx, 46, cz, 4.8, 4.8, lapis, MAT.GLAZE);
  discVox(g, cx, 47, cz, 5.2, 5.2, goldBright, MAT.BRASS);
  discVox(g, cx, 48, cz, 4.8, 4.8, gold, MAT.BRASS);
  discVox(g, cx, 49, cz, 4.2, 4.2, brass, MAT.BRASS);
  discVox(g, cx, 50, cz, 3.6, 3.6, gold, MAT.BRASS);

  // 5. Cupped Turquoise-Enamel Lotus Petals in 2 Staggered Tiers (8 sweeping petals!)
  // Lower broad cupped tier (cardinal + diagonal, radiating cleanly outward!)
  const stampLotusPetal = (ang, rBase, rMid, rTip, yBase, yMid, yTip, width, matInner, colInner, colEdge) => {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const pa = -sa;
    const pb = ca;
    const steps = 20;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      // Graceful S-cupped lotus curve rising then flaring slightly at tip
      const r = t < 0.65
        ? rBase + (rMid - rBase) * (t / 0.65)
        : rMid + (rTip - rMid) * ((t - 0.65) / 0.35);
      const y = t < 0.65
        ? yBase + (yMid - yBase) * Math.pow(t / 0.65, 1.15)
        : yMid + (yTip - yMid) * ((t - 0.65) / 0.35);
      const halfW = width * Math.sin(Math.pow(t, 0.72) * Math.PI);

      for (let w = -halfW - 0.6; w <= halfW + 0.6; w += 0.55) {
        const isRim = Math.abs(w) >= halfW - 0.45 || t > 0.88 || t < 0.08;
        const px = Math.round(cx + ca * r + pa * w);
        const pz = Math.round(cz + sa * r + pb * w);
        const py = Math.round(y);
        // Thick 2-vox backing so petals look richly sculpted from behind and survive LOD1!
        setVox(g, px, py, pz, isRim ? colEdge : colInner(px, py, pz), isRim ? MAT.BRASS : matInner);
        setVox(g, px, py + 1, pz, isRim ? colEdge : colInner(px, py + 1, pz), isRim ? MAT.BRASS : matInner);
        if (Math.abs(w) <= halfW * 0.65 && t < 0.82) {
          const ix = Math.round(cx + ca * (r - 1.0) + pa * w);
          const iz = Math.round(cz + sa * (r - 1.0) + pb * w);
          setVox(g, ix, py + 1, iz, gold(ix, py + 1, iz), MAT.BRASS);
        }
      }
    }
  };

  // 4 broad lower cardinal turquoise-enamel lotus petals (0, 90, 180, 270 deg)
  for (let i = 0; i < 4; i += 1) {
    stampLotusPetal(i * (Math.PI / 2), 3.0, 10.6, 11.4, 48, 55, 59, 3.25, MAT.GLAZE, turquoise, goldBright);
  }
  // 4 upper inner diagonal turquoise-and-lapis cupped petals (45, 135, 225, 315 deg)
  for (let i = 0; i < 4; i += 1) {
    stampLotusPetal(i * (Math.PI / 2) + Math.PI / 4, 3.0, 8.6, 7.6, 49, 57, 63, 2.55, MAT.GLAZE, turquoise, gold);
  }

  // Exact 2x2x2-aligned tapered turquoise-and-gold lotus tip locks (0.00% X/Z drift!)
  // Sculpted as graceful upturned petal tips rather than boxy cubes
  boxVox(g, 2, 54, 10, 4, 57, 15, turquoise, MAT.GLAZE);
  boxVox(g, 1, 55, 11, 2, 58, 14, turquoiseBright, MAT.GLAZE);
  boxVox(g, 0, 56, 12, 1, 59, 13, goldBright, MAT.BRASS);

  boxVox(g, 21, 54, 10, 23, 57, 15, turquoise, MAT.GLAZE);
  boxVox(g, 23, 55, 11, 24, 58, 14, turquoiseBright, MAT.GLAZE);
  boxVox(g, 24, 56, 12, 25, 59, 13, goldBright, MAT.BRASS);

  boxVox(g, 10, 54, 2, 15, 57, 4, turquoise, MAT.GLAZE);
  boxVox(g, 11, 55, 1, 14, 58, 2, turquoiseBright, MAT.GLAZE);
  boxVox(g, 12, 56, 0, 13, 59, 1, goldBright, MAT.BRASS);

  boxVox(g, 10, 54, 21, 15, 57, 23, turquoise, MAT.GLAZE);
  boxVox(g, 11, 55, 23, 14, 58, 24, turquoiseBright, MAT.GLAZE);
  boxVox(g, 12, 56, 24, 13, 59, 25, goldBright, MAT.BRASS);

  // 6. Luminous Solar Topaz Core cradled inside 4 swept gilded-brass filigree claw arches!
  // Short brass pedestal seats the glowing topaz firmly above the lotus receptacle (y=50..54)
  discVox(g, cx, 51, cz, 3.0, 3.0, goldBright, MAT.BRASS);
  discVox(g, cx, 52, cz, 2.4, 2.4, brass, MAT.BRASS);
  // Faceted glowing solar topaz crystal (even-aligned 2x2x2 core for radiant LOD1 survival!)
  ellipsoidVox(g, cx, 59.5, cz, 3.6, 5.2, 3.6, topaz, MAT.EMISSIVE);
  boxVox(g, 10, 56, 10, 15, 63, 15, topaz, MAT.EMISSIVE);
  boxVox(g, 11, 57, 11, 14, 62, 14, topazCore, MAT.EMISSIVE);
  // Ensure glowing solar faces peek vividly through all 4 sides
  boxVox(g, 11, 58, 9, 14, 61, 16, topazCore, MAT.EMISSIVE);
  boxVox(g, 9, 58, 11, 16, 61, 14, topazCore, MAT.EMISSIVE);

  // 4 slender continuous gilded-brass arches rising from the lotus cup around the topaz
  // converging gracefully into the desert spire crown finial!
  const archOffsets = [[-4.5, -4.5], [4.5, -4.5], [-4.5, 4.5], [4.5, 4.5]];
  for (const [ox, oz] of archOffsets) {
    const p0 = [cx + ox * 0.65, 50, cz + oz * 0.65];
    const p1 = [cx + ox * 1.15, 58, cz + oz * 1.15];
    const p2 = [cx + ox * 0.45, 66, cz + oz * 0.45];
    line2Vox(g, p0, p1, gold, MAT.BRASS);
    line2Vox(g, p1, p2, goldBright, MAT.BRASS);
  }

  // 7. Crowned Solar Spire Finial (y = 65..75, locking y = 74..75!)
  discVox(g, cx, 66, cz, 3.4, 3.4, goldBright, MAT.BRASS);
  discVox(g, cx, 67, cz, 2.8, 2.8, lapis, MAT.GLAZE);
  boxVox(g, 10, 68, 10, 15, 69, 15, gold, MAT.BRASS);
  boxVox(g, 11, 70, 11, 14, 71, 14, steelTrim, MAT.STEEL);
  boxVox(g, 12, 72, 12, 13, 73, 13, goldBright, MAT.BRASS);
  boxVox(g, 12, 74, 12, 13, 75, 13, topazCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [12, 16, 12],
    tipVox: [12, 74, 12],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. mce_silverwoods_ironwood_druid_shillelagh (concord_emerald_bough, vs=0.010m)
//    Occupied bounds: W=28 (0.280m), H=74 (0.740m), D=26 (0.260m)
// ============================================================================
function silverwoodsIronwoodDruidShillelagh(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.BRASS,
    MAT.LEATHER,
    'foliage',
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(28, 74, 26, vs, matKeys);
  const cx = 13.5;
  const cz = 12.5;

  const ironwood = woodGrainY(0x9a9386, 0x5c564b, 0.10);
  const ironwoodDark = woodGrainY(0x6e685d, 0x3b362e, 0.09);
  const paleBark = woodGrainY(0xbcb5a6, 0x7c7566, 0.08);
  const heartwood = pEndgrain(0xc69f6b, 0.08);
  const brass = pMetal(0xb59142, 0.08);
  const brassBright = 0xebcb76;
  const leather = pLeather(0x4a3926, 0.09);
  const leatherCord = pLeather(0x7d6542, 0.08);
  const mossLeaf = foliageShade(0x2d7a44, 0x5ab868);
  const emerald = 0x1ee386;
  const emeraldCore = 0x9effc8;

  // Natural sinuous gnarled shaft centerline offset in (x, z)
  const shaftOffset = (y) => {
    const t = y / 44;
    return [
      cx + Math.sin(t * Math.PI * 1.65) * 1.35,
      cz + Math.cos(t * Math.PI * 1.25) * 0.9,
    ];
  };

  // 1. Grounded flared root-knobbed butt & brass ferrule cap (y = 0..7, flush y = 0..1)
  const [bx0, bz0] = shaftOffset(2);
  boxVox(g, Math.round(bx0 - 3), 0, Math.round(bz0 - 3), Math.round(bx0 + 3), 1, Math.round(bz0 + 3), brass, MAT.BRASS);
  ellipsoidVox(g, bx0, 3.6, bz0, 3.8, 2.8, 3.6, ironwoodDark, MAT.TIMBER);
  discVox(g, bx0, 6, bz0, 3.3, 3.3, brassBright, MAT.BRASS);
  // Small pale-ironwood root toes hugging the pommel base
  boxVox(g, Math.round(bx0 - 4), 1, Math.round(bz0 - 1), Math.round(bx0 - 3), 3, Math.round(bz0 + 1), paleBark, MAT.TIMBER);
  boxVox(g, Math.round(bx0 + 3), 1, Math.round(bz0 - 1), Math.round(bx0 + 4), 3, Math.round(bz0 + 1), paleBark, MAT.TIMBER);

  // 2. Twisted pale-ironwood gnarled shaft (y = 7..45)
  for (let y = 7; y <= 45; y += 1) {
    const [sx, sz] = shaftOffset(y);
    const swell = y < 11 ? 2.8 : (y > 38 ? 3.2 + (y - 38) * 0.45 : 2.35 + Math.sin(y * 0.42) * 0.35);
    discVox(g, sx, y, sz, swell, swell * 0.94, (y % 5 === 0) ? paleBark : ironwood, MAT.TIMBER);
    // Helical twisting ironwood ridge grain spiraling naturally upward
    const twistAng = y * 0.28;
    const rx = sx + Math.cos(twistAng) * (swell - 0.15);
    const rz = sz + Math.sin(twistAng) * (swell - 0.15);
    setVox(g, rx, y, rz, paleBark(rx, y, rz), MAT.TIMBER);
    setVox(g, sx - Math.cos(twistAng) * (swell - 0.15), y, sz - Math.sin(twistAng) * (swell - 0.15), ironwoodDark(rx, y, rz), MAT.TIMBER);
  }

  // 3. Wrapped forest-leather grip framed by brass leaf-band ferrules (y = 10..26)
  for (let y = 10; y <= 26; y += 1) {
    const [sx, sz] = shaftOffset(y);
    if (y === 10 || y === 11 || y === 25 || y === 26) {
      discVox(g, sx, y, sz, 3.1, 3.0, y === 11 || y === 25 ? brassBright : brass, MAT.BRASS);
      // Tiny sculpted brass leaf tips projecting from the ferrules!
      boxVox(g, Math.round(sx - 4), y, Math.round(sz), Math.round(sx - 3), y, Math.round(sz + 1), brassBright, MAT.BRASS);
      boxVox(g, Math.round(sx + 3), y, Math.round(sz), Math.round(sx + 4), y, Math.round(sz + 1), brassBright, MAT.BRASS);
      continue;
    }
    for (let z = Math.floor(sz - 3.5); z <= Math.ceil(sz + 3.5); z += 1) {
      for (let x = Math.floor(sx - 3.5); x <= Math.ceil(sx + 3.5); x += 1) {
        const dx = x - sx;
        const dz = z - sz;
        const d2 = dx * dx + dz * dz;
        if (d2 > 7.6) continue;
        const ang = Math.atan2(dz, dx);
        const helix = Math.sin((y / 3.4) * Math.PI * 2 + ang * 1.5);
        if (d2 >= 2.5 && helix > 0.50) {
          setVox(g, x, y, z, leatherCord(x, y, z), MAT.LEATHER);
        } else {
          setVox(g, x, y, z, leather(x, y, z), MAT.LEATHER);
        }
      }
    }
  }

  // Upper brass leaf-band ferrule right below knotted burl head (y = 38..40)
  const [fx, fz] = shaftOffset(39);
  discVox(g, fx, 38, fz, 3.9, 3.8, brass, MAT.BRASS);
  discVox(g, fx, 39, fz, 4.3, 4.2, brassBright, MAT.BRASS);
  discVox(g, fx, 40, fz, 4.1, 4.0, brass, MAT.BRASS);
  // Living emerald moss sprig wrapping the brass shoulder
  boxVox(g, Math.round(fx + 3), 39, Math.round(fz - 1), Math.round(fx + 5), 42, Math.round(fz + 1), mossLeaf, 'foliage');
  boxVox(g, Math.round(fx - 5), 40, Math.round(fz - 1), Math.round(fx - 3), 43, Math.round(fz + 1), mossLeaf, 'foliage');

  // Small trimmed ironwood knot stub on side of shaft showing pale concentric endgrain!
  line2Vox(g, [fx - 2, 31, fz], [fx - 5, 33, fz], ironwoodDark, MAT.TIMBER);
  boxVox(g, Math.round(fx - 5), 32, Math.round(fz), Math.round(fx - 4), 34, Math.round(fz + 1), heartwood, MAT.ENDGRAIN);

  // 4. Knotted Gnarled Root-Burl War-Club Head (y = 43..73)
  // Dense organic flared lower burl bowl supporting the root-cage claws!
  ellipsoidVox(g, cx, 47.5, cz, 7.2, 5.2, 6.8, ironwood, MAT.TIMBER);
  ellipsoidVox(g, cx - 2.0, 50.0, cz + 1.5, 6.2, 5.2, 5.6, paleBark, MAT.TIMBER);
  ellipsoidVox(g, cx + 2.2, 49.0, cz - 1.5, 6.0, 5.0, 5.4, ironwoodDark, MAT.TIMBER);

  // Bulbous outer hardwood striking knuckles locking exact x = 0..1, x = 26..27, z = 0..1, z = 24..25!
  ellipsoidVox(g, 3.2, 52.0, cz, 3.5, 4.2, 3.8, paleBark, MAT.TIMBER);
  ellipsoidVox(g, 24.0, 53.0, cz, 3.6, 4.4, 3.8, ironwoodDark, MAT.TIMBER);
  boxVox(g, 0, 50, 11, 2, 54, 14, heartwood, MAT.ENDGRAIN);
  boxVox(g, 25, 51, 11, 27, 55, 14, heartwood, MAT.ENDGRAIN);

  // Carve hollow sanctuary pocket right inside the upper burl crown so the emerald crystal glows from ALL angles!
  clearBoxVox(g, 9, 53, 8, 17, 62, 16);
  // Keep front/back/side windows wide open inside root-claw cage!
  clearBoxVox(g, 10, 54, 2, 16, 61, 23);
  clearBoxVox(g, 5, 55, 9, 21, 61, 15);

  // Solid mossy timber pedestal floor under the crystal inside the burl hollow
  boxVox(g, 9, 51, 8, 17, 53, 16, ironwoodDark, MAT.TIMBER);
  boxVox(g, 10, 52, 9, 16, 53, 15, mossLeaf, 'foliage');

  // 5. Glowing Emerald Sap-Crystal Heart (even 2x2x2-aligned faceted crystal!)
  boxVox(g, 11, 54, 10, 16, 62, 15, emerald, MAT.EMISSIVE);
  boxVox(g, 12, 55, 11, 15, 61, 14, emeraldCore, MAT.EMISSIVE);
  boxVox(g, 12, 62, 11, 15, 64, 14, emerald, MAT.EMISSIVE);
  // Exposed glowing emerald face ridges peeking cleanly between twisting root claws
  boxVox(g, 12, 56, 9, 15, 60, 16, emeraldCore, MAT.EMISSIVE);

  // 6. Four sweeping gnarled root-tendril claws twisting up from the burl to clasp the emerald heart!
  const rootClaws = [
    [[7, 49, 6], [6, 56, 4], [10, 64, 7], [12, 68, 10]],
    [[20, 49, 6], [21, 57, 4], [17, 65, 8], [15, 69, 11]],
    [[7, 50, 19], [6, 57, 21], [10, 65, 18], [12, 68, 15]],
    [[20, 49, 19], [21, 56, 21], [17, 64, 17], [14, 68, 14]],
  ];
  for (let i = 0; i < rootClaws.length; i += 1) {
    const pts = rootClaws[i];
    const matCol = (i % 2 === 0) ? paleBark : ironwood;
    line2Vox(g, pts[0], pts[1], matCol, MAT.TIMBER);
    line2Vox(g, pts[1], pts[2], ironwoodDark, MAT.TIMBER);
    line2Vox(g, pts[2], pts[3], paleBark, MAT.TIMBER);
  }
  // Curved organic sweeping root-burl knuckles locking Z=0..1 and Z=24..25 cleanly (zero flat pegs!)
  ellipsoidVox(g, cx, 50.5, 4.8, 3.6, 4.0, 3.6, ironwood, MAT.TIMBER);
  ellipsoidVox(g, cx, 52.0, 2.2, 2.6, 3.2, 2.2, paleBark, MAT.TIMBER);
  boxVox(g, 12, 51, 0, 15, 53, 1, ironwoodDark, MAT.TIMBER);
  boxVox(g, 12, 52, 0, 15, 54, 2, mossLeaf, 'foliage');

  ellipsoidVox(g, cx, 50.5, 20.2, 3.6, 4.0, 3.6, ironwood, MAT.TIMBER);
  ellipsoidVox(g, cx, 52.0, 22.8, 2.6, 3.2, 2.2, paleBark, MAT.TIMBER);
  boxVox(g, 12, 51, 24, 15, 53, 25, ironwoodDark, MAT.TIMBER);
  boxVox(g, 12, 52, 23, 15, 54, 25, mossLeaf, 'foliage');

  // Subtle twisted brass vine collar wrapping back onto root knuckles & lush forest leaf clusters
  boxVox(g, 6, 57, 4, 8, 59, 6, brassBright, MAT.BRASS);
  boxVox(g, 19, 57, 19, 21, 59, 21, brassBright, MAT.BRASS);
  boxVox(g, 6, 58, 18, 9, 61, 21, mossLeaf, 'foliage');
  boxVox(g, 18, 58, 4, 21, 61, 7, mossLeaf, 'foliage');
  boxVox(g, 8, 46, 5, 11, 49, 7, mossLeaf, 'foliage');
  boxVox(g, 16, 47, 18, 19, 50, 20, mossLeaf, 'foliage');

  // 7. Gnarled antler-twig crest crown & emerald bud finial locking y = 72..73!
  boxVox(g, 11, 66, 10, 16, 69, 15, ironwood, MAT.TIMBER);
  boxVox(g, 10, 68, 9, 12, 71, 11, mossLeaf, 'foliage');
  boxVox(g, 15, 68, 14, 17, 71, 16, mossLeaf, 'foliage');
  boxVox(g, 12, 69, 11, 15, 73, 14, paleBark, MAT.TIMBER);
  boxVox(g, 13, 71, 12, 14, 73, 13, emeraldCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [13, 18, 12],
    tipVox: [13, 72, 12],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. mce_greyharbor_boarding_belaying_maul (kingdom_greyharbor_south, vs=0.010m)
//    Occupied bounds: W=26 (0.260m), H=66 (0.660m), D=26 (0.260m)
// ============================================================================
function greyharborBoardingBelayingMaul(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.IRON,
    MAT.BRASS,
    MAT.FABRIC,
    MAT.GLAZE,
  ];
  const g = createScopedGrid(26, 66, 26, vs, matKeys);
  const cx = 12.5;
  const cz = 12.5;

  const teak = woodGrainY(0x7c4b24, 0x42240f, 0.09);
  const teakDark = woodGrainY(0x583316, 0x2c1709, 0.09);
  const teakEnd = pEndgrain(0x9a6436, 0.09);
  const ironDark = darken(0x1f252d, 0.85);
  const iron = pMetal(0x36404d, 0.08);
  const brass = pMetal(0xc29238, 0.08);
  const brassBright = 0xf2cd6a;
  const hemp = pFabric(0xc5a87a, 0.09);
  const hempDark = pFabric(0x886f49, 0.09);
  const navyEnamel = pGlaze(0x18345c, 0.07);

  // 1. Grounded cast-brass lanyard ring pommel (y = 0..9, flush y = 0..1!)
  // Thick flat bottom saddle so open vertical ring stands solidly upright with minY===0
  boxVox(g, 10, 0, 11, 15, 1, 14, brass, MAT.BRASS);
  // Open vertical cast-brass lanyard ring in XY plane (center y=4.0, open hole at y=3..4, x=11..14)
  line2Vox(g, [9, 1, 12], [9, 6, 12], brassBright, MAT.BRASS);
  line2Vox(g, [15, 1, 12], [15, 6, 12], brassBright, MAT.BRASS);
  line2Vox(g, [9, 6, 12], [15, 6, 12], brass, MAT.BRASS);
  // Ensure clean open ring aperture right in center
  clearBoxVox(g, 11, 2, 11, 14, 5, 14);
  // Cast-brass belaying collar knob seated directly over ring top
  discVox(g, cx, 7, cz, 3.6, 3.6, brass, MAT.BRASS);
  discVox(g, cx, 8, cz, 3.9, 3.9, brassBright, MAT.BRASS);
  discVox(g, cx, 9, cz, 3.2, 3.2, ironDark, MAT.IRON);

  // 2. Corded mariner's hemp rope grip (y = 10..26) with rhythmic twisted ridges!
  for (let y = 10; y <= 26; y += 1) {
    if (y === 10 || y === 26) {
      discVox(g, cx, y, cz, 3.1, 3.1, brass, MAT.BRASS);
      continue;
    }
    const coil = Math.sin(y * 2.15) * 0.35;
    const rad = 2.65 + coil;
    for (let z = 9; z <= 16; z += 1) {
      for (let x = 9; x <= 16; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 > rad * rad + 0.1) continue;
        const ang = Math.atan2(dz, dx);
        const strand = Math.sin(y * 1.65 + ang * 2.0);
        setVox(g, x, y, z, strand > 0 ? hemp(x, y, z) : hempDark(x, y, z), MAT.FABRIC);
      }
    }
  }

  // 3. Turned oiled-teak belaying pin shaft (y = 27..41)
  for (let y = 27; y <= 41; y += 1) {
    const t = (y - 27) / 14;
    // Classic shipwright belaying waist swell at y=33..34 then widens into maul throat
    const r = 2.4 + Math.sin(t * Math.PI) * 0.7 + Math.pow(t, 2.0) * 1.9;
    discVox(g, cx, y, cz, r, r, (y >= 32 && y <= 34) ? brass : teak, (y >= 32 && y <= 34) ? MAT.BRASS : MAT.TIMBER);
  }
  discVox(g, cx, 33, cz, 3.4, 3.4, brassBright, MAT.BRASS);

  // 4. Heavy Brass-Shod Teak Naval Boarding Maul Barrel Head (y = 41..61)
  for (let y = 41; y <= 61; y += 1) {
    const t = (y - 41) / 20;
    const barrel = 5.4 + Math.sin(t * Math.PI) * 2.6;
    if (y === 41 || y === 42 || y === 60 || y === 61) {
      discVox(g, cx, y, cz, barrel + 0.4, barrel + 0.4, brass, MAT.BRASS);
    } else if ((y >= 44 && y <= 45) || (y >= 50 && y <= 53) || (y >= 57 && y <= 58)) {
      // Three heavy forged-iron striking hoops binding the teak barrel!
      discVox(g, cx, y, cz, barrel + 0.75, barrel + 0.75, y === 51 || y === 52 ? iron : ironDark, MAT.IRON);
    } else {
      discVox(g, cx, y, cz, barrel, barrel, (y % 4 === 0) ? teakDark : teak, MAT.TIMBER);
    }
  }
  // Exposed oiled teak concentric endgrain flat crown at top (y = 62)
  discVox(g, cx, 62, cz, 5.2, 5.2, teakEnd, MAT.ENDGRAIN);
  discVox(g, cx, 62, cz, 4.1, 4.1, brass, MAT.BRASS);
  discVox(g, cx, 62, cz, 3.1, 3.1, teakEnd, MAT.ENDGRAIN);

  // 5. Stout beveled iron & brass knocking studs hugging the central barrel hoop (locking x=0..1 and x=24..25!)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    if (i === 2 || i === 6) continue; // Front/rear host embossed anchor medallions
    const bx = Math.round(cx + ca * 8.4);
    const bz = Math.round(cz + sa * 8.4);
    boxVox(g, bx - 1, 49, bz - 1, bx + 1, 54, bz + 1, ironDark, MAT.IRON);
    boxVox(g, Math.round(cx + ca * 9.1) - 1, 50, Math.round(cz + sa * 9.1) - 1, Math.round(cx + ca * 9.1) + 1, 53, Math.round(cz + sa * 9.1) + 1, iron, MAT.IRON);
    // Upper/lower iron hoop brass rivets
    const rx = Math.round(cx + ca * 7.8);
    const rz = Math.round(cz + sa * 7.8);
    setVox(g, rx, 44, rz, brassBright, MAT.BRASS);
    setVox(g, rx, 58, rz, brassBright, MAT.BRASS);
  }
  // Stout stepped pyramid iron-and-brass striking bosses locking x = 0..1 and x = 24..25
  // Keep vertical span compact (y=49..54) so warm oiled teak shines clearly above & below the central iron hoop!
  boxVox(g, 2, 49, 10, 5, 54, 15, ironDark, MAT.IRON);
  boxVox(g, 1, 50, 11, 3, 53, 14, iron, MAT.IRON);
  boxVox(g, 0, 51, 11, 1, 52, 14, brassBright, MAT.BRASS);

  boxVox(g, 20, 49, 10, 23, 54, 15, ironDark, MAT.IRON);
  boxVox(g, 22, 50, 11, 24, 53, 14, iron, MAT.IRON);
  boxVox(g, 24, 51, 11, 25, 52, 14, brassBright, MAT.BRASS);

  // 6. Snug Drum-Integrated Embossed Brass Anchor Boss Plates (locking z=0..1 and z=24..25!)
  // Compact bezel footprint (x=8..17, y=46..57) preserves the warm teak barrel silhouette on all sides,
  // while 2-vox borders (x=8..9, x=16..17, y=46..47, y=56..57) guarantee symmetric LOD1 pooling!
  for (const side of [-1, 1]) {
    const fz = side < 0 ? 0 : 24;
    const bridge0 = side < 0 ? 1 : 19;
    const bridge1 = side < 0 ? 6 : 24;
    // Snug brass mount collar bridging flush into the teak barrel with zero gap
    boxVox(g, 8, 46, bridge0, 17, 57, bridge1, brass, MAT.BRASS);
    // Proud brass outer bezel frame (exact 2-vox rim on all 4 edges for LOD1 symmetry!)
    boxVox(g, 8, 46, fz, 17, 57, fz + 1, brass, MAT.BRASS);
    // Deep navy maritime enamel recessed field (x=10..15, y=48..55 = exact 3x4 even LOD1 cells!)
    boxVox(g, 10, 48, fz, 15, 55, fz + 1, navyEnamel, MAT.GLAZE);
    // Crisp symmetrical golden-brass anchor emblem (symmetric down x=12..13 at BOTH LOD0 & LOD1!):
    // Central vertical shank (x=12..13, y=48..55)
    boxVox(g, 12, 48, fz, 13, 55, fz + 1, brassBright, MAT.BRASS);
    // Horizontal cross-stock bar at y=52 (1 vox sleek at LOD0, even dy=0 bar at LOD1!)
    boxVox(g, 10, 52, fz, 15, 52, fz + 1, brassBright, MAT.BRASS);
    // Broad curved bottom fluke crown bar (y=48) with mirror-symmetric upturned tips at (10,49) and (15,49)
    boxVox(g, 10, 48, fz, 15, 48, fz + 1, brassBright, MAT.BRASS);
    setVox(g, 10, 49, fz, brassBright, MAT.BRASS);
    setVox(g, 15, 49, fz, brassBright, MAT.BRASS);
    // Subtle dark-navy ring corners at top crown
    setVox(g, 10, 55, fz, navyEnamel(10, 55, fz), MAT.GLAZE);
    setVox(g, 15, 55, fz, navyEnamel(15, 55, fz), MAT.GLAZE);
  }

  // 7. Cast-brass domed boss cap & square deck-breaker bolt locking y = 64..65!
  boxVox(g, 10, 62, 10, 15, 63, 15, brass, MAT.BRASS);
  boxVox(g, 11, 63, 11, 14, 65, 14, brassBright, MAT.BRASS);
  boxVox(g, 12, 64, 12, 13, 65, 13, ironDark, MAT.IRON);

  return {
    grid: g,
    gripVox: [12, 18, 12],
    tipVox: [12, 64, 12],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const MACES_B_BUILDERS = Object.freeze({
  mce_sunspire_solar_lotus_scepter: sunspireSolarLotusScepter,
  mce_silverwoods_ironwood_druid_shillelagh: silverwoodsIronwoodDruidShillelagh,
  mce_greyharbor_boarding_belaying_maul: greyharborBoardingBelayingMaul,
});
