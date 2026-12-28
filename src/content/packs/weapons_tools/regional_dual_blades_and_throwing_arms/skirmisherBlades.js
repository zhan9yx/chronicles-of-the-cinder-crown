/**
 * @file src/content/packs/weapons_tools/regional_dual_blades_and_throwing_arms/skirmisherBlades.js
 * Museum-grade procedural micro-voxel builders for the 4 regional 1H parrying blades & daggers:
 *   3. skm_silverwoods_leafguard_sai_blade   (concord_emerald_bough, triple-pronged parrying sai)
 *   4. skm_sunspire_curved_jambiya_dagger    (sunspire_sultanate, curved crescent jambiya + tassel)
 *   5. skm_greyharbor_boarding_parrying_dirk (kingdom_greyharbor_south, fouled-anchor boarding dirk)
 *   6. skm_morningstar_sunburst_main_gauche  (kingdom_morningstar, pierced sunburst knuckle-cup dagger)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with symmetric 2x2x2 boundary locks for 0.00% LOD0->LOD1 bounds drift
 * - Grounded minY === 0 with 6-connected anatomy (rawPruned === 0 at LOD0 & LOD1)
 * - Even-aligned emissive_rune inlays for crisp LOD1 survival on the elven sai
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
 * Longitudinal rich dark walnut / ebony wood grain painter along +Y.
 */
function woodGrainY(baseHex, seamHex, variance = 0.08) {
  const f = pTimber(baseHex, variance);
  return (x, y, z) => {
    const ring = Math.sin(y * 0.24 + Math.sin(x * 0.8 + z * 0.65) * 1.35) * 0.5 + 0.5;
    return mixShade(f(x, y, z), seamHex, ring * 0.30);
  };
}

/**
 * Watered Damascus steel banding painter for the sultanate jambiya blade.
 */
function damascusSteel(baseHex, brightHex, darkHex) {
  const f = pMetal(baseHex, 0.05);
  return (x, y, z) => {
    const ripple = Math.sin(y * 0.45 + Math.sin(x * 0.72) * 2.1 + z * 0.35) * 0.5 + 0.5;
    const c = f(x, y, z);
    if (ripple > 0.70) return mixShade(c, brightHex, (ripple - 0.70) * 1.12);
    if (ripple < 0.26) return mixShade(c, darkHex, (0.26 - ripple) * 0.90);
    return c;
  };
}

/**
 * Continuous helical wrapped leather / velvet / wire grip.
 */
function sculptHelicalGrip(g, cx, cz, y0, y1, rx, rz, opts) {
  const {
    baseFn,
    wrapFn,
    trimFn,
    baseMat = MAT.LEATHER,
    wrapMat = MAT.BRASS,
    trimMat = MAT.BRASS,
    pitch = 3.2,
    swell = 0.35,
  } = opts;
  const span = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    if (y === y0 || y === y1) {
      discVox(g, cx, y, cz, rx + 0.55, rz + 0.55, trimFn, trimMat);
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
          if (d2 >= 0.30 && wave > 0.55) {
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
 * Evaluates a cubic Bezier point `[x, y]` for curved crescent blades and tines.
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
// 3. skm_silverwoods_leafguard_sai_blade (concord_emerald_bough, 1H dagger, vs=0.009m)
//    Occupied bounds: W=28 (0.252m), H=60 (0.540m), D=12 (0.108m)
// ============================================================================
function silverwoodsLeafguardSaiBlade(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(28, 60, 12, vs, matKeys);
  const cx = 13.5;
  const cz = 5.5;

  const silver = pMetal(0xc4d4e4, 0.05);
  const silverMid = pMetal(0x8fa4b8, 0.06);
  const silverEdge = 0xf2f8fe;
  const paleGold = pMetal(0xd4b85c, 0.07);
  const goldBright = 0xf5e08a;
  const emeraldLeather = pLeather(0x1b4d33, 0.08);
  const emeraldSilk = pFabric(0x4ac888, 0.06);
  const emeraldGlaze = pGlaze(0x188852, 0.07);
  const jadeGlow = 0x20e478;
  const jadeCore = 0xa2ffd0;

  // 1. Grounded lotus-claw silver-and-gold pommel cradling glowing jade gem (y = 0..7)
  //    Even 2x2x2 jade gem core ensures vivid survival at LOD1!
  boxVox(g, 11, 0, 4, 16, 1, 7, paleGold, MAT.BRASS);
  boxVox(g, 12, 0, 3, 15, 2, 8, emeraldGlaze, MAT.GLAZE);
  boxVox(g, 12, 2, 3, 15, 5, 8, jadeGlow, MAT.EMISSIVE);
  boxVox(g, 13, 3, 2, 14, 4, 9, jadeCore, MAT.EMISSIVE);
  // 4 sculpted silver lotus claws hugging the faceted jade pommel gem
  boxVox(g, 11, 1, 4, 11, 5, 7, silver, MAT.STEEL);
  boxVox(g, 16, 1, 4, 16, 5, 7, silver, MAT.STEEL);
  boxVox(g, 11, 5, 3, 16, 7, 8, paleGold, MAT.BRASS);
  boxVox(g, 12, 6, 3, 15, 7, 8, goldBright, MAT.BRASS);

  // 2. Slender emerald-leather grip bound in silk-and-gold helical cord (y = 7..21)
  sculptHelicalGrip(g, cx, cz, 7, 21, 1.9, 1.85, {
    baseFn: emeraldLeather,
    wrapFn: (x, y, z) => ((y & 2) === 0 ? goldBright : emeraldSilk(x, y, z)),
    trimFn: silverEdge,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    trimMat: MAT.STEEL,
    pitch: 3.1,
    swell: 0.35,
  });
  // Thin bright gold center collar accent inside grip
  discVox(g, cx, 14, cz, 2.35, 2.25, goldBright, MAT.BRASS);

  // 3. Central octagonal elven yoke / crossguard bezel locking z = 0..1 & z = 10..11!
  boxVox(g, 10, 20, 2, 17, 26, 9, silver, MAT.STEEL);
  boxVox(g, 9, 21, 3, 18, 25, 8, silverMid, MAT.STEEL);
  boxVox(g, 11, 21, 1, 16, 25, 10, paleGold, MAT.BRASS);
  boxVox(g, 12, 21, 0, 15, 25, 11, goldBright, MAT.BRASS);
  // Twin glowing jade bezel medallions facing +Z and -Z (even 2x2 aligned!)
  boxVox(g, 12, 22, 0, 15, 23, 1, jadeGlow, MAT.EMISSIVE);
  boxVox(g, 12, 22, 10, 15, 23, 11, jadeGlow, MAT.EMISSIVE);
  boxVox(g, 13, 22, 0, 14, 23, 0, jadeCore, MAT.EMISSIVE);
  boxVox(g, 13, 22, 11, 14, 23, 11, jadeCore, MAT.EMISSIVE);

  // 4. Symmetrical Leaf-Scrolled Outer Parrying Tines (locking x = 0..1 and x = 26..27!)
  for (const dir of [-1, 1]) {
    const startX = dir < 0 ? 9 : 17;
    const elbowX = dir < 0 ? 2 : 24;
    const flareX = dir < 0 ? 0 : 26;
    const tipX = dir < 0 ? 3 : 23;

    // Thick graceful S-scroll inner silver rib from yoke outward and upward
    line2Vox(g, [startX, 21, 5], [dir < 0 ? 5 : 21, 22, 5], silver, MAT.STEEL);
    line2Vox(g, [dir < 0 ? 5 : 21, 22, 5], [elbowX, 26, 5], silver, MAT.STEEL);
    line2Vox(g, [elbowX, 26, 5], [flareX, 32, 5], silverEdge, MAT.STEEL);
    line2Vox(g, [flareX, 32, 5], [tipX, 41, 5], silverEdge, MAT.STEEL);
    // Decorative gold leaf-scroll inner curl bracing the outer elbow
    line2Vox(g, [dir < 0 ? 6 : 20, 23, 5], [dir < 0 ? 3 : 23, 28, 5], paleGold, MAT.BRASS);
    // Sleek curled leaf-fin flare locking x=0..1 and x=26..27 smoothly into tine arc
    boxVox(g, flareX, 29, 4, flareX + 1, 33, 7, silverEdge, MAT.STEEL);
    boxVox(g, flareX, 30, 4, flareX + 1, 31, 7, goldBright, MAT.BRASS);
    // Lower emerald leaf-bud accent cradling outer elbow
    boxVox(g, dir < 0 ? 3 : 23, 24, 4, dir < 0 ? 4 : 24, 25, 7, emeraldGlaze, MAT.GLAZE);
    // Graceful upward parrying tine tip pointing cleanly beside the main prong
    boxVox(g, tipX, 39, 4, tipX + 1, 41, 7, silver, MAT.STEEL);
    boxVox(g, tipX + (dir < 0 ? 1 : 0), 41, 5, tipX + (dir < 0 ? 1 : 0), 43, 6, silverEdge, MAT.STEEL);
  }

  // 5. Central Graceful Pale-Silver Faceted Sai Prong (y = 26..59)
  for (let y = 26; y <= 59; y += 1) {
    const t = (y - 26) / 33;
    // Slight classic octagonal sai taper into stiff needle tip
    const halfW = t < 0.72 ? 2.4 - t * 0.85 : Math.max(0.6, 1.8 * (1 - (t - 0.72) / 0.28 * 0.72));
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(11, Math.floor(cx - span));
    const x1 = Math.min(16, Math.ceil(cx + span));

    for (let x = x0; x <= x1; x += 1) {
      const isCenter = x === 13 || x === 14;
      const isEdge = x === x0 || x === x1;
      if (y >= 55) {
        if (isCenter) {
          boxVox(g, x, y, 5, x, y, 6, silverEdge, MAT.STEEL);
        }
      } else if (y <= 29) {
        // Ornate pale-gold leaf collar base embracing main prong
        boxVox(g, x, y, 3, x, y, 8, isCenter ? goldBright : paleGold(x, y, 5), MAT.BRASS);
      } else if (isCenter && y >= 31 && y <= 41) {
        // Delicate recessed emerald-jade fuller strip along lower spine
        boxVox(g, x, y, 4, x, y, 7, y >= 34 && y <= 37 ? jadeGlow : emeraldGlaze(x, y, 5),
          y >= 34 && y <= 37 ? MAT.EMISSIVE : MAT.GLAZE);
      } else if (isCenter) {
        // Luminous octagonal raised central steel ridge
        boxVox(g, x, y, 4, x, y, 7, silverEdge, MAT.STEEL);
      } else {
        boxVox(g, x, y, 5, x, y, 6, isEdge ? silverEdge : silverMid(x, y, 5), MAT.STEEL);
      }
    }
  }
  // Exact even 2x2x2 needle tip lock at y = 58..59
  boxVox(g, 13, 56, 4, 14, 57, 7, silver, MAT.STEEL);
  boxVox(g, 13, 58, 5, 14, 59, 6, silverEdge, MAT.STEEL);

  return {
    grid: g,
    gripVox: [13, 14, 5],
    tipVox: [13, 58, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 4. skm_sunspire_curved_jambiya_dagger (sunspire_sultanate, 1H dagger, vs=0.009m)
//    Occupied bounds: W=32 (0.288m), H=58 (0.522m), D=12 (0.108m)
// ============================================================================
function sunspireCurvedJambiyaDagger(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.TIMBER,
    MAT.SILK,
  ];
  const g = createScopedGrid(32, 58, 12, vs, matKeys);
  const hx = 12.5;
  const cz = 5.5;

  const bladeSteel = damascusSteel(0xc2ceda, 0xf2f7fc, 0x6b7c8d);
  const edgeBright = 0xf6faff;
  const fullerIron = pMetal(0x323f4d, 0.08);
  const gold = pMetal(0xdba734, 0.08);
  const goldDeep = darken(0x9a6d18, 0.80);
  const goldBright = 0xfae07c;
  const turquoise = pGlaze(0x16a2b4, 0.07);
  const turquoiseBright = 0x5eeef8;
  const ebonyWood = woodGrainY(0x3b2218, 0x1e100a, 0.09);
  const crimsonSilk = pFabric(0x9b1a26, 0.07);
  const crimsonBright = 0xd63242;

  // 1. Grounded flared gilded-brass hourglass jambiya hilt (y = 0..23)
  //    Full sculpted depth so inlaid turquoise cabochons sit sleekly recessed instead of protruding!
  for (let y = 0; y <= 23; y += 1) {
    const t = y / 23;
    const waist = Math.sin(t * Math.PI);
    const halfX = 5.4 - waist * 1.9 + (t > 0.72 ? (t - 0.72) * 3.6 : 0);
    const halfZ = 4.35 - waist * 0.65 + (t > 0.72 ? (t - 0.72) * 1.15 : 0);
    const x0 = Math.max(6, Math.round(hx - halfX));
    const x1 = Math.min(19, Math.round(hx + halfX));
    const z0 = Math.max(1, Math.round(cz - halfZ));
    const z1 = Math.min(10, Math.round(cz + halfZ));

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - hx) / Math.max(1, halfX);
        const dz = (z - cz) / Math.max(1, halfZ);
        if (dx * dx + dz * dz > 1.25) continue;

        const isGoldBand = y <= 2 || y >= 21 || y === 6 || y === 17;
        const filigree = Math.abs(Math.sin(y * 0.85 + Math.abs(x - hx) * 1.05)) > 0.74;
        if (isGoldBand) {
          setVox(g, x, y, z, (y <= 1 || y === 22) ? goldBright : gold(x, y, z), MAT.BRASS);
        } else if (filigree || x === x0 || x === x1) {
          setVox(g, x, y, z, filigree ? goldBright : gold(x, y, z), MAT.BRASS);
        } else {
          setVox(g, x, y, z, ebonyWood(x, y, z), MAT.TIMBER);
        }
      }
    }
  }
  // Exact grounded even foot lock at y = 0..1
  boxVox(g, 8, 0, 3, 17, 1, 8, goldDeep, MAT.BRASS);
  boxVox(g, 9, 0, 2, 16, 1, 9, gold, MAT.BRASS);

  // Sleek flush-inset turquoise cabochons framed in octagonal gilded bezels
  // (Upper & lower cabochons inset at z=1..2 / 9..10; central royal medallion locks z=0..1 & 10..11!)
  for (const [cy, isCenter] of [[4, false], [12, true], [20, false]]) {
    const zLo = isCenter ? 0 : 1;
    const zHi = isCenter ? 11 : 10;
    const zLoIn = isCenter ? 3 : 3;
    const zHiIn = isCenter ? 8 : 8;
    const rx = isCenter ? 2 : 2;
    boxVox(g, 12 - rx, cy - 1, zLo, 13 + rx, cy + 2, zLoIn, gold, MAT.BRASS);
    boxVox(g, 12 - rx, cy - 1, zHiIn, 13 + rx, cy + 2, zHi, gold, MAT.BRASS);
    boxVox(g, 12 - 1, cy - 1, zLo, 13 + 1, cy + 2, zLo, goldBright, MAT.BRASS);
    boxVox(g, 12 - 1, cy - 1, zHi, 13 + 1, cy + 2, zHi, goldBright, MAT.BRASS);
    boxVox(g, 11, cy, zLo, 14, cy + 1, zLo + (isCenter ? 1 : 0), turquoise, MAT.GLAZE);
    boxVox(g, 11, cy, zHi - (isCenter ? 1 : 0), 14, cy + 1, zHi, turquoise, MAT.GLAZE);
    boxVox(g, 12, cy, zLo, 13, cy + 1, zLo, turquoiseBright, MAT.GLAZE);
    boxVox(g, 12, cy, zHi, 13, cy + 1, zHi, turquoiseBright, MAT.GLAZE);
  }

  // 2. Crimson silk wrist tassel sweeping gracefully off left pommel eye-ring (locking x = 0..1!)
  boxVox(g, 6, 4, 4, 8, 6, 7, goldBright, MAT.BRASS);
  // Graceful braided 2-vox thick silk cord loop (open eyelet stays visible!)
  line2Vox(g, [6, 5, 5], [2, 11, 5], crimsonSilk, MAT.SILK);
  line2Vox(g, [2, 11, 5], [1, 15, 5], crimsonBright, MAT.SILK);
  line2Vox(g, [1, 15, 5], [5, 16, 5], crimsonSilk, MAT.SILK);
  line2Vox(g, [5, 16, 5], [7, 13, 5], goldBright, MAT.BRASS);
  // Hanging silk knot & tapered flared crimson tassel skirt draping beside hilt
  line2Vox(g, [2, 10, 5], [2, 6, 5], crimsonBright, MAT.SILK);
  boxVox(g, 1, 5, 4, 3, 7, 7, goldBright, MAT.BRASS);
  boxVox(g, 1, 3, 4, 3, 5, 7, crimsonSilk, MAT.SILK);
  boxVox(g, 0, 2, 4, 4, 3, 7, crimsonBright, MAT.SILK);
  boxVox(g, 1, 2, 3, 3, 4, 8, crimsonSilk, MAT.SILK);

  // 3. Swept Crescent Jambiya Blade with proud central spine ridge & watered Damascus steel (y = 22..57)
  const p0 = [12.5, 22];
  const p1 = [11.0, 34];
  const p2 = [16.5, 46];
  const p3 = [30.0, 56];

  const samples = 140;
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const [bx, by] = cubic2D(p0, p1, p2, p3, t);
    const dt = 0.01;
    const [bx2, by2] = cubic2D(p0, p1, p2, p3, Math.min(1, t + dt));
    const tx = bx2 - bx;
    const ty = by2 - by;
    const tLen = Math.hypot(tx, ty) || 1;
    // Outward normal pointing toward inner/outer cutting edges
    const nx = -ty / tLen;
    const ny = tx / tLen;

    // Broad jambiya base tapering sharply into upturned crescent needle point
    const halfW = t < 0.72
      ? 6.0 * (1 - t * 0.56)
      : Math.max(0.5, 3.6 * (1 - (t - 0.72) / 0.28 * 0.85));

    const steps = Math.max(1, Math.ceil(halfW * 2));
    for (let s = -steps; s <= steps; s += 1) {
      const frac = s / steps;
      const px = Math.round(bx + nx * frac * halfW);
      const py = Math.round(by + ny * frac * halfW);
      if (px < 0 || px >= 32 || py < 22 || py >= 58) continue;

      const absF = Math.abs(frac);
      const isSpine = absF <= 0.19;
      const isEdge = absF >= 0.80;
      const isFuller = absF > 0.26 && absF < 0.56 && t < 0.68;

      if (t >= 0.90) {
        boxVox(g, px, py, 5, px, py, 6, edgeBright, MAT.STEEL);
      } else if (isSpine) {
        // Signature raised medial jambiya spine ridge catching specular highlights!
        const col = t < 0.18 ? goldBright : edgeBright;
        const mat = t < 0.18 ? MAT.BRASS : MAT.STEEL;
        boxVox(g, px, py, 3, px, py, 8, col, mat);
      } else if (isEdge) {
        boxVox(g, px, py, 5, px, py, 6, edgeBright, MAT.STEEL);
      } else if (isFuller) {
        boxVox(g, px, py, 4, px, py, 7, fullerIron(px, py, 5), MAT.IRON);
      } else {
        boxVox(g, px, py, 4, px, py, 7, bladeSteel(px, py, 5), MAT.STEEL);
      }
    }
  }
  // Ornate crescent gilded-brass arabesque blade collar & turquoise teardrop
  boxVox(g, 7, 22, 3, 18, 25, 8, gold, MAT.BRASS);
  boxVox(g, 8, 25, 4, 16, 27, 7, goldBright, MAT.BRASS);
  boxVox(g, 11, 24, 3, 14, 26, 8, turquoiseBright, MAT.GLAZE);
  // Sleek curved needle tip lock at exact even corner x = 30..31, y = 56..57
  boxVox(g, 28, 54, 5, 30, 56, 6, bladeSteel, MAT.STEEL);
  boxVox(g, 29, 55, 5, 31, 57, 6, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [12, 12, 5],
    tipVox: [30, 56, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. skm_greyharbor_boarding_parrying_dirk (kingdom_greyharbor_south, 1H dagger, vs=0.010m)
//    Occupied bounds: W=28 (0.280m), H=66 (0.660m), D=12 (0.120m)
// ============================================================================
function greyharborBoardingParryingDirk(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.GLAZE,
  ];
  const g = createScopedGrid(28, 66, 12, vs, matKeys);
  const cx = 13.5;
  const cz = 5.5;

  const steelLight = pMetal(0xd4e2ee, 0.05);
  const steelDark = pMetal(0x889cb0, 0.06);
  const edgeBright = 0xf4f9fe;
  const ricassoBlue = pMetal(0x28384c, 0.08);
  const brass = pMetal(0xcfa03e, 0.07);
  const brassDeep = darken(0x8e6620, 0.80);
  const brassBright = 0xf5da78;
  const walnut = woodGrainY(0x633b22, 0x331c0e, 0.08);
  const navyGlaze = pGlaze(0x163d78, 0.07);
  const navyBright = 0x3b78c8;

  // 1. Grounded open brass pommel ring & bollard cap (y = 0..8, flush y = 0..1!)
  //    True hollow ring eye visible straight through from front & rear!
  boxVox(g, 11, 0, 4, 16, 1, 7, brassDeep, MAT.BRASS);
  line2Vox(g, [11, 0, 5], [9, 3, 5], brass, MAT.BRASS);
  line2Vox(g, [9, 3, 5], [11, 6, 5], brassBright, MAT.BRASS);
  line2Vox(g, [15, 0, 5], [17, 3, 5], brass, MAT.BRASS);
  line2Vox(g, [17, 3, 5], [15, 6, 5], brassBright, MAT.BRASS);
  // Stepped naval capstan/bollard pommel collar joining ring to grip
  boxVox(g, 11, 6, 3, 16, 8, 8, brass, MAT.BRASS);
  boxVox(g, 12, 7, 3, 15, 8, 8, brassBright, MAT.BRASS);

  // 2. Ridged dark-walnut spiral officer's grip with twisted brass wire (y = 8..22)
  sculptHelicalGrip(g, cx, cz, 8, 22, 2.05, 1.95, {
    baseFn: walnut,
    wrapFn: brassBright,
    trimFn: brass,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.BRASS,
    trimMat: MAT.BRASS,
    pitch: 2.8,
    swell: 0.42,
  });
  // Twin raised fluted ferrules
  boxVox(g, 11, 8, 3, 16, 9, 8, brassBright, MAT.BRASS);
  boxVox(g, 11, 21, 3, 16, 22, 8, brassBright, MAT.BRASS);

  // 3. Brass Fouled-Anchor S-Guard (locking x = 0..27 & z = 0..11!)
  //    Left quillon curves downward (-X), right quillon curves upward (+X)
  line2Vox(g, [10, 23, 5], [5, 22, 5], brass, MAT.BRASS);
  line2Vox(g, [5, 22, 5], [1, 18, 5], brassBright, MAT.BRASS);
  // Crisp solid rounded brass ball finial (zero dark socket hole)
  boxVox(g, 0, 17, 4, 2, 19, 7, brass, MAT.BRASS);
  boxVox(g, 0, 18, 5, 1, 19, 6, brassBright, MAT.BRASS);

  line2Vox(g, [17, 23, 5], [22, 25, 5], brass, MAT.BRASS);
  line2Vox(g, [22, 25, 5], [25, 29, 5], brassBright, MAT.BRASS);
  boxVox(g, 25, 28, 4, 27, 30, 7, brass, MAT.BRASS);
  boxVox(g, 26, 28, 5, 27, 29, 6, brassBright, MAT.BRASS);

  // Central fouled-anchor enamel escutcheon plate locking z = 0..1 and z = 10..11!
  boxVox(g, 10, 20, 2, 17, 28, 9, brass, MAT.BRASS);
  boxVox(g, 11, 21, 1, 16, 27, 10, navyGlaze, MAT.GLAZE);
  boxVox(g, 12, 22, 1, 15, 26, 10, navyBright, MAT.GLAZE);
  // Crisp raised brass fouled-anchor relief on BOTH +Z and -Z escutcheon faces!
  for (const fz of [0, 11]) {
    // Vertical anchor shank & top stock cross-bar
    boxVox(g, 13, 21, fz, 14, 27, fz, brassBright, MAT.BRASS);
    boxVox(g, 11, 26, fz, 16, 26, fz, brassBright, MAT.BRASS);
    // Twin curved lower anchor fluke arms with clean blue enamel flanking shank
    boxVox(g, 11, 22, fz, 12, 23, fz, brassBright, MAT.BRASS);
    boxVox(g, 15, 22, fz, 16, 23, fz, brassBright, MAT.BRASS);
    boxVox(g, 12, 21, fz, 15, 21, fz, brass, MAT.BRASS);
  }
  // Keep 2-vox Z anchor hub cleanly backed in navy enamel so both LOD0 & LOD1 read unmistakably!
  boxVox(g, 13, 23, 0, 14, 24, 1, brassBright, MAT.BRASS);
  boxVox(g, 13, 23, 10, 14, 24, 11, brassBright, MAT.BRASS);
  boxVox(g, 11, 23, 0, 12, 25, 0, navyGlaze, MAT.GLAZE);
  boxVox(g, 15, 23, 0, 16, 25, 0, navyGlaze, MAT.GLAZE);
  boxVox(g, 11, 23, 11, 12, 25, 11, navyGlaze, MAT.GLAZE);
  boxVox(g, 15, 23, 11, 16, 25, 11, navyGlaze, MAT.GLAZE);

  // 4. Broad Diamond-Section Boarding Dirk Steel Blade (y = 26..65)
  //    Stepped light/dark steel diamond facets catch crisp directional lighting!
  for (let y = 26; y <= 65; y += 1) {
    let halfW;
    if (y <= 48) {
      const t = (y - 26) / 22;
      halfW = 4.6 - t * 0.9;
    } else {
      const t = (y - 48) / 17;
      halfW = 3.7 * (1 - t * 0.78);
    }
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(9, Math.floor(cx - span));
    const x1 = Math.min(18, Math.ceil(cx + span));
    const inRicasso = y <= 34;

    for (let x = x0; x <= x1; x += 1) {
      const absDx = Math.abs(x - cx);
      const isEdge = x === x0 || x === x1;
      const isLeftFacet = x < cx;
      const isCenter = x === 13 || x === 14;

      if (y >= 61) {
        if (isCenter) {
          boxVox(g, x, y, 5, x, y, 6, edgeBright, MAT.STEEL);
        }
      } else if (inRicasso) {
        // Naval blued-steel etched ricasso with bright brass hairline collar
        const trim = y === 34 || (y === 29 && isCenter);
        boxVox(
          g,
          x,
          y,
          absDx <= 1.2 ? 3 : 4,
          x,
          y,
          absDx <= 1.2 ? 8 : 7,
          trim ? brassBright : ricassoBlue(x, y, 5),
          trim ? MAT.BRASS : MAT.IRON
        );
      } else if (isEdge && span >= 1) {
        // Razor gleaming outer cutting bevels
        boxVox(g, x, y, 5, x, y, 6, edgeBright, MAT.STEEL);
      } else if (isCenter) {
        // Crisp thick central diamond spine ridge (z = 3..8)
        boxVox(g, x, y, 3, x, y, 8, isLeftFacet ? steelLight(x, y, 5) : steelDark(x, y, 5), MAT.STEEL);
      } else {
        // Alternating specular left/right diamond facet bevels
        const zLo = absDx <= 2.3 ? 4 : 5;
        const zHi = absDx <= 2.3 ? 7 : 6;
        boxVox(g, x, y, zLo, x, y, zHi, isLeftFacet ? steelLight(x, y, 5) : steelDark(x, y, 5), MAT.STEEL);
      }
    }
  }
  // Exact even 2x2x2 tip lock at y = 64..65
  boxVox(g, 13, 62, 4, 14, 63, 7, steelLight, MAT.STEEL);
  boxVox(g, 13, 64, 5, 14, 65, 6, edgeBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [13, 15, 5],
    tipVox: [13, 64, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. skm_morningstar_sunburst_main_gauche (kingdom_morningstar, 1H dagger, vs=0.010m)
//    Occupied bounds: W=32 (0.320m), H=66 (0.660m), D=18 (0.180m)
// ============================================================================
function morningstarSunburstMainGauche(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.SILK,
    MAT.GLAZE,
  ];
  const g = createScopedGrid(32, 66, 18, vs, matKeys);
  const cx = 15.5;
  const cz = 8.5;

  const steel = pMetal(0xc4d2e0, 0.05);
  const steelBright = 0xf4f8fe;
  const fullerIron = pMetal(0x364252, 0.08);
  const gold = pMetal(0xd8a836, 0.07);
  const goldDeep = darken(0x986b1a, 0.80);
  const goldBright = 0xfae282;
  const crimsonVelvet = pFabric(0x8c1728, 0.07);
  const cobaltGlaze = pGlaze(0x1b4ca8, 0.07);
  const cobaltBright = 0x5ca4ff;

  // 1. Grounded Paladin Sun-Crest Medallion Pommel (y = 0..8, flush y = 0..1!)
  boxVox(g, 13, 0, 6, 18, 1, 11, goldDeep, MAT.BRASS);
  boxVox(g, 12, 2, 5, 19, 6, 12, gold, MAT.BRASS);
  // 8-point sculpted sun-crest perimeter flares
  boxVox(g, 11, 3, 7, 20, 5, 10, goldBright, MAT.BRASS);
  boxVox(g, 14, 1, 7, 17, 7, 10, goldBright, MAT.BRASS);
  // Cobalt enamel solar crest medallions on both sides of pommel
  boxVox(g, 13, 2, 4, 18, 6, 5, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 13, 2, 12, 18, 6, 13, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 14, 3, 4, 17, 5, 4, cobaltBright, MAT.GLAZE);
  boxVox(g, 14, 3, 13, 17, 5, 13, cobaltBright, MAT.GLAZE);
  // Golden raised sun-boss center
  boxVox(g, 15, 3, 3, 16, 5, 4, goldBright, MAT.BRASS);
  boxVox(g, 15, 3, 13, 16, 5, 14, goldBright, MAT.BRASS);
  boxVox(g, 13, 6, 6, 18, 8, 11, goldDeep, MAT.BRASS);

  // 2. Crimson Velvet Wire-Bound Duelist Grip (y = 8..22)
  sculptHelicalGrip(g, cx, cz, 8, 22, 2.05, 1.95, {
    baseFn: crimsonVelvet,
    wrapFn: goldBright,
    trimFn: goldBright,
    baseMat: MAT.SILK,
    wrapMat: MAT.BRASS,
    trimMat: MAT.BRASS,
    pitch: 2.9,
    swell: 0.36,
  });

  // 3. Long Aristocratic Sunburst Cross-Quillons (locking x = 0..31!)
  for (const dir of [-1, 1]) {
    const xBase = dir < 0 ? 11 : 20;
    const xEnd = dir < 0 ? 0 : 30;
    line2Vox(g, [xBase, 24, 8], [xEnd, 24, 8], gold, MAT.BRASS);
    // Tapered gilded lance-bud finial locking x=0..1 & x=30..31 cleanly
    boxVox(g, xEnd + (dir < 0 ? 2 : -1), 23, 7, xEnd + (dir < 0 ? 3 : -2), 26, 10, cobaltGlaze, MAT.GLAZE);
    boxVox(g, xEnd, 23, 7, xEnd + 1, 26, 10, gold, MAT.BRASS);
    boxVox(g, xEnd, 24, 7, xEnd + 1, 25, 10, goldBright, MAT.BRASS);
  }
  // Sturdy central brass guard collar wrapping blade base
  boxVox(g, 11, 22, 5, 20, 27, 12, gold, MAT.BRASS);
  boxVox(g, 12, 23, 4, 19, 26, 13, goldBright, MAT.BRASS);

  // 4. Clean Pierced Gilded Sunburst Knuckle-Cup / Sail-Guard (hollow 3D dome locking z = 0..17!)
  //    Smooth elliptical arched rim + 3 crisp wide sunburst ribs per side for unmistakable pierced apertures!
  for (const side of [-1, 1]) {
    const segs = 60;
    for (let i = 0; i <= segs; i += 1) {
      const ang = (i / segs) * Math.PI; // 0 = left quillon, PI/2 = top arch, PI = right quillon
      const x = cx - Math.cos(ang) * 9.5;
      const yRim = 24.0 + Math.sin(ang) * 6.8;
      const zRim = cz + side * (2.6 + Math.sin(ang) * 5.2);
      const rx = Math.round(x);
      const ry = Math.round(yRim);
      const rz = Math.round(zRim);
      boxVox(g, rx, ry, rz - (side > 0 ? 1 : 0), rx, ry + 1, rz + (side > 0 ? 0 : 1), goldBright, MAT.BRASS);
      // Smooth continuous rolled lower skirt rim connecting straight across cup base
      const zBase = Math.round(cz + side * (2.6 + Math.sin(ang) * 5.0));
      boxVox(g, rx, 22, zBase - (side > 0 ? 1 : 0), rx, 23, zBase + (side > 0 ? 0 : 1), goldDeep, MAT.BRASS);
    }
    // Bridge the 4 arched flank shoulders cleanly down into the lower skirt rim (zero LOD1 diagonal breaks)
    for (const sx of [6, 24]) {
      const sz = side < 0 ? 4 : 12;
      boxVox(g, sx, 23, sz, sx + 1, 27, sz + 1, gold, MAT.BRASS);
    }

    // 3 Crisp Wide Pierced Sunburst Ribs leaving 4 generous daylight windows per face!
    const ribAngles = [0.24 * Math.PI, 0.50 * Math.PI, 0.76 * Math.PI];
    for (const ang of ribAngles) {
      const xTop = cx - Math.cos(ang) * 9.5;
      const yTop = 24.0 + Math.sin(ang) * 6.8;
      const zTop = cz + side * (2.6 + Math.sin(ang) * 5.2);

      const xBot = cx - Math.cos(ang) * 5.5;
      const yBot = 22.5;
      const zBot = cz + side * (2.6 + Math.sin(ang) * 5.0);

      line2Vox(
        g,
        [Math.round(xBot), Math.round(yBot), Math.round(zBot)],
        [Math.round(xTop), Math.round(yTop), Math.round(zTop)],
        ang === 0.50 * Math.PI ? goldBright : gold,
        MAT.BRASS
      );
    }

    // Cobalt enamel solar crest jewel centered on the outer knuckle-cup apex locking z = 0..1 & z = 16..17!
    const fzOuter = side < 0 ? 0 : 16;
    boxVox(g, 13, 25, fzOuter, 18, 29, fzOuter + 1, goldBright, MAT.BRASS);
    boxVox(g, 14, 26, fzOuter, 17, 28, fzOuter + 1, cobaltGlaze, MAT.GLAZE);
    // Clean solid bridge straight into center sunburst rib
    boxVox(g, 14, 26, side < 0 ? 1 : 15, 17, 28, side < 0 ? 2 : 15, gold, MAT.BRASS);
  }
  // Ensure clean open daylight apertures between center medallion and flanking arches
  clearBoxVox(g, 9, 26, 3, 12, 29, 6);
  clearBoxVox(g, 19, 26, 3, 22, 29, 6);
  clearBoxVox(g, 9, 26, 11, 12, 29, 14);
  clearBoxVox(g, 19, 26, 11, 22, 29, 14);

  // 5. Straight Ridged Aristocratic Steel Blade (y = 26..65)
  for (let y = 26; y <= 65; y += 1) {
    let halfW;
    if (y <= 35) {
      // Broad notched duelist ricasso inside/above cup guard
      halfW = 3.8;
    } else if (y <= 54) {
      const t = (y - 35) / 19;
      halfW = 3.6 - t * 1.1;
    } else {
      const t = (y - 54) / 11;
      halfW = 2.5 * (1 - t * 0.72);
    }
    const span = Math.max(0, Math.round(halfW - 0.5));
    const x0 = Math.max(12, Math.floor(cx - span));
    const x1 = Math.min(19, Math.ceil(cx + span));
    const inRicasso = y >= 26 && y <= 34;
    const inFuller = y >= 35 && y <= 53;

    for (let x = x0; x <= x1; x += 1) {
      const isEdge = x === x0 || x === x1;
      const isCenter = x === 15 || x === 16;

      if (y >= 61) {
        if (isCenter) {
          boxVox(g, x, y, 8, x, y, 9, steelBright, MAT.STEEL);
        }
      } else if (inRicasso) {
        // Notched gilded-trim sword-breaker ricasso
        const isTrim = y === 34;
        if (isTrim) {
          boxVox(g, x, y, 6, x, y, 11, goldBright, MAT.BRASS);
        } else if (isCenter) {
          boxVox(g, x, y, 6, x, y, 11, gold, MAT.BRASS);
        } else {
          boxVox(g, x, y, 7, x, y, 10, fullerIron(x, y, 8), MAT.IRON);
        }
      } else if (isEdge && span >= 1) {
        // Razor luminous bright steel parrying edges
        boxVox(g, x, y, 8, x, y, 9, steelBright, MAT.STEEL);
      } else if (isCenter && inFuller) {
        // Recessed deep blued-iron central fuller groove contrasting bright ridged flanks!
        boxVox(g, x, y, 7, x, y, 10, fullerIron(x, y, 8), MAT.IRON);
      } else {
        // Raised steel ridge shoulders flanking central fuller
        boxVox(g, x, y, 6, x, y, 11, steel(x, y, 8), MAT.STEEL);
      }
    }
  }
  // Exact even 2x2x2 needle tip lock at y = 64..65
  boxVox(g, 15, 62, 7, 16, 63, 10, steel, MAT.STEEL);
  boxVox(g, 15, 64, 8, 16, 65, 9, steelBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [15, 15, 8],
    tipVox: [15, 64, 8],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const SKIRMISHER_BLADE_BUILDERS = Object.freeze({
  skm_silverwoods_leafguard_sai_blade: silverwoodsLeafguardSaiBlade,
  skm_sunspire_curved_jambiya_dagger: sunspireCurvedJambiyaDagger,
  skm_greyharbor_boarding_parrying_dirk: greyharborBoardingParryingDirk,
  skm_morningstar_sunburst_main_gauche: morningstarSunburstMainGauche,
});
