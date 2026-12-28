/**
 * @file src/content/packs/weapons_tools/regional_maces_warhammers_and_scepters/macesA.js
 * Museum-grade procedural micro-voxel builders for Regional Blunt Arms 1 to 3:
 *   1. mce_morningstar_sunburst_flanged_mace   (kingdom_morningstar, six-flanged sunburst paladin mace)
 *   2. mce_ironthorn_glacier_spiked_morningstar (marches_ironthorn, dark-iron glacier-spiked morningstar)
 *   3. mce_copperanvil_runed_forge_warhammer   (commonwealth_copperanvil, 1H dwarven crow-beak warhammer)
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
  darken,
  discVox,
  ellipsoidVox,
  mixShade,
  pFabric,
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
 * so spikes, flanges, and curved beaks survive LOD1 pooling completely intact.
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
 * Longitudinal wood grain painter along +Y.
 */
function woodGrainY(baseHex, seamHex, variance = 0.09) {
  const f = pTimber(baseHex, variance);
  return (x, y, z) => {
    const ring = Math.sin(y * 0.22 + Math.sin(x * 0.72 + z * 0.68) * 1.4) * 0.5 + 0.5;
    return mixShade(f(x, y, z), seamHex, ring * 0.30);
  };
}

/**
 * Continuous helical wrapped leather/cord grip (zero checkerboard noise).
 */
function sculptHelicalGrip(g, cx, cz, y0, y1, rx, rz, opts) {
  const {
    baseFn,
    wrapFn,
    trimFn,
    baseMat = MAT.LEATHER,
    wrapMat = MAT.SILK,
    trimMat = MAT.BRASS,
    pitch = 3.6,
    midBand = false,
  } = opts;
  for (let y = y0; y <= y1; y += 1) {
    if (y === y0 || y === y1) {
      discVox(g, cx, y, cz, rx + 0.55, rz + 0.55, trimFn, trimMat);
      continue;
    }
    if (midBand && Math.abs(y - (y0 + y1) * 0.5) <= 0.55) {
      discVox(g, cx, y, cz, rx + 0.55, rz + 0.55, trimFn, trimMat);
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
          const wave = Math.sin((y / pitch) * Math.PI * 2 + ang * 1.5);
          if (d2 >= 0.34 && wave > 0.52) {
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
 * Stamps a sturdy fluted octagonal column segment along +Y.
 */
function flutedDiscY(g, cx, cy, cz, rOuter, rInner, lobes, mainFn, grooveFn, mainMat, grooveMat) {
  const rad = Math.ceil(rOuter + 0.5);
  for (let dz = -rad; dz <= rad; dz += 1) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const lobe = Math.cos(ang * lobes) * 0.5 + 0.5;
      const rLimit = rInner + (rOuter - rInner) * lobe;
      if (dist <= rLimit + 0.15) {
        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        if (dist >= rInner - 0.1 && lobe < 0.38) {
          const c = typeof grooveFn === 'function' ? grooveFn(x, cy, z) : grooveFn;
          setVox(g, x, cy, z, c, grooveMat);
        } else {
          const c = typeof mainFn === 'function' ? mainFn(x, cy, z) : mainFn;
          setVox(g, x, cy, z, c, mainMat);
        }
      }
    }
  }
}

// ============================================================================
// 1. mce_morningstar_sunburst_flanged_mace (kingdom_morningstar, vs=0.010m)
//    Occupied bounds: W=26 (0.260m), H=76 (0.760m), D=26 (0.260m)
// ============================================================================
function morningstarSunburstFlangedMace(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(26, 76, 26, vs, matKeys);
  const cx = 12.5;
  const cz = 12.5;

  const steel = pMetal(0x8899ad, 0.06);
  const steelLight = pMetal(0xc8d8e8, 0.05);
  const steelDark = pMetal(0x313d4f, 0.07);
  const ironDark = darken(0x1f2733, 0.88);
  const bronze = pMetal(0xb5852e, 0.08);
  const gold = pMetal(0xdcb044, 0.07);
  const goldBright = 0xf7db78;
  const crimson = pLeather(0x7c1d22, 0.08);
  const crimsonDark = darken(0x471014, 0.85);
  const goldCord = pFabric(0xe2b850, 0.06);
  const sunGold = 0xffbd24;
  const sunCore = 0xfff092;

  // 1. Grounded gilded-bronze sunburst pommel orb & base plinth (y = 0..8, flush y = 0..1)
  boxVox(g, 10, 0, 10, 15, 1, 15, ironDark, MAT.IRON);
  boxVox(g, 10, 1, 11, 15, 1, 14, bronze, MAT.BRASS);
  boxVox(g, 11, 1, 10, 14, 1, 15, bronze, MAT.BRASS);
  ellipsoidVox(g, cx, 4.2, cz, 3.6, 2.9, 3.6, gold, MAT.BRASS);
  discVox(g, cx, 4, cz, 4.0, 4.0, goldBright, MAT.BRASS);
  discVox(g, cx, 7, cz, 3.0, 3.0, crimsonDark, MAT.SILK);
  discVox(g, cx, 8, cz, 3.2, 3.2, bronze, MAT.BRASS);

  // 2. Crimson leather & gold-cord helical wrapped grip (y = 8..24)
  sculptHelicalGrip(g, cx, cz, 8, 24, 2.45, 2.45, {
    baseFn: crimson,
    wrapFn: goldCord,
    trimFn: goldBright,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    trimMat: MAT.BRASS,
    pitch: 3.4,
    midBand: true,
  });

  // 3. Flared gilt-rimmed rondel guard protecting grip hand (y = 25..28)
  discVox(g, cx, 25, cz, 4.6, 4.6, bronze, MAT.BRASS);
  discVox(g, cx, 26, cz, 5.2, 5.2, gold, MAT.BRASS);
  discVox(g, cx, 26, cz, 3.6, 3.6, steelDark, MAT.IRON);
  discVox(g, cx, 27, cz, 4.2, 4.2, crimson, MAT.SILK);
  discVox(g, cx, 28, cz, 3.2, 3.2, goldBright, MAT.BRASS);

  // 4. Fluted steel haft with twin glowing gold crest bands (y = 28..44)
  for (let y = 28; y <= 44; y += 1) {
    if ((y >= 32 && y <= 33) || (y >= 40 && y <= 41)) {
      // Glowing gold crest band on exact even rows (y=32..33, y=40..41)
      discVox(g, cx, y, cz, 2.75, 2.75, bronze, MAT.BRASS);
      boxVox(g, 10, y, 11, 15, y, 14, sunGold, MAT.EMISSIVE);
      boxVox(g, 11, y, 10, 14, y, 15, sunGold, MAT.EMISSIVE);
      // Center jewel nodes
      boxVox(g, 12, y, 10, 13, y, 15, sunCore, MAT.EMISSIVE);
      boxVox(g, 10, y, 12, 15, y, 13, sunCore, MAT.EMISSIVE);
      continue;
    }
    if (y === 31 || y === 34 || y === 39 || y === 42) {
      discVox(g, cx, y, cz, 2.95, 2.95, gold, MAT.BRASS);
      continue;
    }
    flutedDiscY(g, cx, y, cz, 2.65, 2.0, 6, steel, steelDark, MAT.STEEL, MAT.IRON);
  }

  // 5. Mace head neck collar & central forged-steel faceted core drum (y = 43..63)
  discVox(g, cx, 43, cz, 3.6, 3.6, bronze, MAT.BRASS);
  discVox(g, cx, 44, cz, 4.1, 4.1, goldBright, MAT.BRASS);
  for (let y = 45; y <= 62; y += 1) {
    const t = (y - 45) / 17;
    const swell = Math.sin(t * Math.PI);
    const r = 3.2 + swell * 2.0;
    if (y >= 52 && y <= 53) {
      discVox(g, cx, y, cz, r + 0.3, r + 0.3, gold, MAT.BRASS);
    } else if (y === 45 || y === 62) {
      discVox(g, cx, y, cz, r + 0.4, r + 0.4, bronze, MAT.BRASS);
    } else {
      flutedDiscY(g, cx, y, cz, r, r - 0.55, 6, steelDark, ironDark, MAT.IRON, MAT.IRON);
    }
  }

  // 6. Six radiating Gothic-arched gilded-bronze & forged-steel flanges (0..300 deg)
  //    Axis-aligned cardinal flanges at 0 & 180 deg plus +/-60 deg diagonal flanges give true 6-fold symmetry!
  //    Outer tips along +/-X lock x=0..1 and x=24..25; diagonal tips sweep out to z=0..1 and z=24..25!
  const flangeAngles = [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3, (5 * Math.PI) / 3];
  for (const ang of flangeAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const pa = -sa;
    const pb = ca;

    for (let y = 45; y <= 63; y += 1) {
      const t = (y - 45) / 18;
      // Classic regal cathedral mace flange curve: flared wide at upper-mid belly (t ~ 0.58)
      const curve = Math.sin(Math.pow(t, 0.85) * Math.PI);
      const wingPeak = 11.4 + (t > 0.45 && t < 0.72 ? 1.0 : 0);
      const rOut = 4.2 + curve * (wingPeak - 4.2);

      for (let rad = 3.2; rad <= rOut; rad += 0.55) {
        const edgeDist = rOut - rad;
        const isGoldEdge = edgeDist <= 1.75;
        const isSteelMid = edgeDist > 1.75 && edgeDist <= 3.9;
        const halfThick = isGoldEdge ? 0.65 : (edgeDist <= 4.0 ? 0.95 : 1.25);

        for (let w = -halfThick; w <= halfThick; w += 0.55) {
          const px = Math.round(cx + ca * rad + pa * w);
          const pz = Math.round(cz + sa * rad + pb * w);
          if (px < 0 || px >= 26 || pz < 0 || pz >= 26) continue;
          if (isGoldEdge) {
            setVox(g, px, y, pz, edgeDist <= 0.7 ? goldBright : gold(px, y, pz), MAT.BRASS);
          } else if (isSteelMid) {
            setVox(g, px, y, pz, steelLight(px, y, pz), MAT.STEEL);
          } else {
            setVox(g, px, y, pz, steel(px, y, pz), MAT.STEEL);
          }
        }
      }
    }

    // Crisp gothic shoulder crest & mid-flange glowing gold inlay dot
    const peakR = 8.4;
    const gx = Math.round(cx + ca * peakR);
    const gz = Math.round(cz + sa * peakR);
    boxVox(g, gx, 54, gz, gx, 55, gz, sunGold, MAT.EMISSIVE);
  }

  // Exact 2x2x2-aligned gothic-tapered boundary locks (0.00% X/Z drift, zero blocky square nubs!)
  // +X / -X cardinal wing peaks seamlessly blending with the 0 & PI flanges
  boxVox(g, 0, 53, 12, 2, 56, 13, goldBright, MAT.BRASS);
  boxVox(g, 1, 51, 12, 3, 58, 13, gold, MAT.BRASS);
  boxVox(g, 2, 49, 12, 4, 59, 13, steelLight, MAT.STEEL);
  boxVox(g, 23, 53, 12, 25, 56, 13, goldBright, MAT.BRASS);
  boxVox(g, 22, 51, 12, 24, 58, 13, gold, MAT.BRASS);
  boxVox(g, 21, 49, 12, 23, 59, 13, steelLight, MAT.STEEL);
  // +/-Z diagonal flange crests sculpted into swept diamond gothic peaks (locking z=0..1 and z=24..25)
  line2Vox(g, [cx - 5, 54, 4], [cx - 4, 54, 0], gold, MAT.BRASS);
  line2Vox(g, [cx + 4, 54, 4], [cx + 3, 54, 0], gold, MAT.BRASS);
  boxVox(g, 7, 53, 0, 8, 56, 1, goldBright, MAT.BRASS);
  boxVox(g, 7, 51, 1, 9, 58, 2, gold, MAT.BRASS);
  boxVox(g, 17, 53, 0, 18, 56, 1, goldBright, MAT.BRASS);
  boxVox(g, 16, 51, 1, 18, 58, 2, gold, MAT.BRASS);
  line2Vox(g, [cx - 5, 54, 20], [cx - 4, 54, 24], gold, MAT.BRASS);
  line2Vox(g, [cx + 4, 54, 20], [cx + 3, 54, 24], gold, MAT.BRASS);
  boxVox(g, 7, 53, 24, 8, 56, 25, goldBright, MAT.BRASS);
  boxVox(g, 7, 51, 23, 9, 58, 24, gold, MAT.BRASS);
  boxVox(g, 17, 53, 24, 18, 56, 25, goldBright, MAT.BRASS);
  boxVox(g, 16, 51, 23, 18, 58, 24, gold, MAT.BRASS);

  // Subtle decorative crimson heraldic cap trim around upper head collar
  discVox(g, cx, 61, cz, 4.8, 4.8, crimson, MAT.SILK);
  discVox(g, cx, 62, cz, 5.2, 5.2, goldBright, MAT.BRASS);
  discVox(g, cx, 63, cz, 4.4, 4.4, bronze, MAT.BRASS);

  // 7. Radiating sunburst crown finial & helm-breaker spire (y = 63..75, locking y = 74..75!)
  // Exposed radiant solar jewel core sitting in a 2x2x2-aligned golden calyx
  boxVox(g, 10, 64, 10, 15, 67, 15, sunGold, MAT.EMISSIVE);
  boxVox(g, 11, 64, 9, 14, 67, 16, sunCore, MAT.EMISSIVE);
  boxVox(g, 9, 64, 11, 16, 67, 14, sunCore, MAT.EMISSIVE);
  // Four sleek corner gilded bronze calyx cradle ribs clasping the glowing sun core
  for (const [ox, oz] of [[9, 9], [15, 9], [9, 15], [15, 15]]) {
    boxVox(g, ox, 63, oz, ox + 1, 68, oz + 1, gold, MAT.BRASS);
  }
  // 4 stepped radiating diagonal sunburst spikes flaring upward and outward
  line2Vox(g, [10, 64, 12], [6, 68, 12], goldBright, MAT.BRASS);
  line2Vox(g, [14, 64, 12], [18, 68, 12], goldBright, MAT.BRASS);
  line2Vox(g, [12, 64, 10], [12, 68, 6], goldBright, MAT.BRASS);
  line2Vox(g, [12, 64, 14], [12, 68, 18], goldBright, MAT.BRASS);
  // Faceted steel & gold helm-breaker finial spire locking y = 74..75
  boxVox(g, 10, 68, 10, 15, 69, 15, gold, MAT.BRASS);
  boxVox(g, 11, 70, 11, 14, 71, 14, steelLight, MAT.STEEL);
  boxVox(g, 12, 72, 12, 13, 73, 13, goldBright, MAT.BRASS);
  boxVox(g, 12, 74, 12, 13, 75, 13, steelLight, MAT.STEEL);

  return {
    grid: g,
    gripVox: [12, 16, 12],
    tipVox: [12, 74, 12],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. mce_ironthorn_glacier_spiked_morningstar (marches_ironthorn, vs=0.010m)
//    Occupied bounds: W=28 (0.280m), H=72 (0.720m), D=28 (0.280m)
// ============================================================================
function ironthornGlacierSpikedMorningstar(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
    MAT.ICE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(28, 72, 28, vs, matKeys);
  const cx = 13.5;
  const cz = 13.5;

  const ironDark = darken(0x1b212a, 0.86);
  const iron = pMetal(0x313a47, 0.08);
  const steel = pMetal(0x88a1b8, 0.07);
  const steelBright = 0xdbeaf6;
  const brass = pMetal(0x9a8254, 0.08);
  const oak = woodGrainY(0x6e543a, 0x3b2a1a, 0.09);
  const wolfFur = pLeather(0xc2ccd6, 0.11);
  const wolfMid = pLeather(0x7c8792, 0.10);
  const rawhide = pLeather(0x4a2f1e, 0.09);
  const iceDeep = pMetal(0x4ca6d8, 0.07);
  const iceMid = pMetal(0x8ed6f4, 0.06);
  const iceTip = 0xeaf8ff;
  const frostRune = 0x3fc6ff;
  const frostCore = 0xd4f6ff;

  // 1. Grounded dark-iron octagonal butt & wolf-fur pommel cuff (y = 0..10, flush y = 0..1)
  boxVox(g, 10, 0, 10, 17, 1, 17, ironDark, MAT.IRON);
  discVox(g, cx, 2, cz, 3.8, 3.8, iron, MAT.IRON);
  discVox(g, cx, 3, cz, 4.0, 4.0, brass, MAT.BRASS);
  // Thick fluffy wolf-fur pommel cuff (y = 4..9)
  for (let y = 4; y <= 9; y += 1) {
    const tuft = Math.sin(y * 1.45) * 0.55;
    const rx = 4.6 + tuft;
    for (let z = 8; z <= 19; z += 1) {
      for (let x = 8; x <= 19; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 > rx * rx) continue;
        const ang = Math.atan2(dz, dx);
        const shag = Math.sin(y * 1.9 + Math.round(ang * 4) * 1.2);
        if (y === 6 && d2 >= 7.0) {
          setVox(g, x, y, z, rawhide(x, y, z), MAT.LEATHER);
        } else if (shag > 0.05) {
          setVox(g, x, y, z, wolfFur(x, y, z), MAT.LEATHER);
        } else {
          setVox(g, x, y, z, wolfMid(x, y, z), MAT.LEATHER);
        }
      }
    }
  }
  discVox(g, cx, 10, cz, 3.6, 3.6, brass, MAT.BRASS);

  // 2. Dark rawhide laced grip (y = 11..26)
  sculptHelicalGrip(g, cx, cz, 11, 26, 2.55, 2.55, {
    baseFn: rawhide,
    wrapFn: wolfMid,
    trimFn: iron,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.IRON,
    pitch: 3.3,
    midBand: false,
  });

  // 3. Oak-and-iron reinforced haft (y = 26..41) with bold exposed 2x2 oak faces surviving LOD1!
  for (let y = 26; y <= 41; y += 1) {
    discVox(g, cx, y, cz, 2.85, 2.85, oak, MAT.TIMBER);
    // Upper iron langet cheek straps start cleanly at y = 34 so warm oak dominates y = 27..33 at LOD1!
    if (y >= 34) {
      boxVox(g, 13, y, 10, 14, y, 11, iron, MAT.IRON);
      boxVox(g, 13, y, 16, 14, y, 17, iron, MAT.IRON);
    }
    if (y === 31 || y === 36) {
      discVox(g, cx, y, cz, 3.05, 3.05, ironDark, MAT.IRON);
      boxVox(g, 13, y, 10, 14, y, 17, brass, MAT.BRASS);
      boxVox(g, 10, y, 13, 17, y, 14, brass, MAT.BRASS);
    }
  }
  // Keep explicit clean oak band windows on even rows (y = 27..30, y = 32..35)
  boxVox(g, 12, 27, 11, 15, 30, 16, oak, MAT.TIMBER);
  boxVox(g, 11, 27, 12, 16, 30, 15, oak, MAT.TIMBER);

  // 4. Frost-engraved flared iron neck collar (y = 40..47)
  discVox(g, cx, 40, cz, 3.4, 3.4, ironDark, MAT.IRON);
  for (let y = 41; y <= 46; y += 1) {
    const t = (y - 41) / 5;
    discVox(g, cx, y, cz, 3.2 + t * 1.6, 3.2 + t * 1.6, y === 46 ? steel : ironDark, y === 46 ? MAT.STEEL : MAT.IRON);
  }
  // Even 2x2-aligned glowing frost rune nodes around the engraved collar (y = 42..43)
  boxVox(g, 12, 42, 9, 15, 43, 10, frostRune, MAT.EMISSIVE);
  boxVox(g, 12, 42, 17, 15, 43, 18, frostRune, MAT.EMISSIVE);
  boxVox(g, 9, 42, 12, 10, 43, 15, frostRune, MAT.EMISSIVE);
  boxVox(g, 17, 42, 12, 18, 43, 15, frostRune, MAT.EMISSIVE);
  boxVox(g, 13, 42, 9, 14, 43, 9, frostCore, MAT.EMISSIVE);
  boxVox(g, 13, 42, 18, 14, 43, 18, frostCore, MAT.EMISSIVE);
  boxVox(g, 9, 42, 13, 9, 43, 14, frostCore, MAT.EMISSIVE);
  boxVox(g, 18, 42, 13, 18, 43, 14, frostCore, MAT.EMISSIVE);

  // 5. Heavy dark-iron spiked morningstar head orb (center y=54.5, r=6.8)
  const hy = 54.5;
  ellipsoidVox(g, cx, hy, cz, 6.8, 6.7, 6.8, iron, MAT.IRON);
  // Dark forged iron meridian straps & riveted equatorial collar band
  for (let y = 53; y <= 56; y += 1) {
    discVox(g, cx, y, cz, 7.25, 7.25, y === 54 || y === 55 ? ironDark : steel, y === 54 || y === 55 ? MAT.IRON : MAT.STEEL);
  }
  // Vertical iron reinforcing ribs
  for (let y = 47; y <= 62; y += 1) {
    const t = (y - hy) / 7.5;
    const rr = Math.sqrt(Math.max(0.05, 1 - t * t)) * 7.2;
    boxVox(g, Math.round(cx - rr), y, 13, Math.round(cx + rr), y, 14, ironDark, MAT.IRON);
    boxVox(g, 13, y, Math.round(cz - rr), 14, y, Math.round(cz + rr), ironDark, MAT.IRON);
  }
  // Brass rivets framing the dark-iron head
  for (const ang of [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
    const rx = Math.round(cx + Math.cos(ang) * 6.9);
    const rz = Math.round(cz + Math.sin(ang) * 6.9);
    boxVox(g, rx, 54, rz, rx, 55, rz, brass, MAT.BRASS);
  }

  // Helper to stamp a sharp 6-connected crystalline glacier ice spike from iron socket!
  const stampIceSpike = (dx, dy, dz, len, hasCollar = true) => {
    const mag = Math.hypot(dx, dy, dz) || 1;
    const ux = dx / mag;
    const uy = dy / mag;
    const uz = dz / mag;
    const baseR = 5.9;
    const startPt = [cx + ux * baseR, hy + uy * baseR, cz + uz * baseR];
    const midPt = [cx + ux * (baseR + len * 0.45), hy + uy * (baseR + len * 0.45), cz + uz * (baseR + len * 0.45)];
    const endPt = [cx + ux * (baseR + len), hy + uy * (baseR + len), cz + uz * (baseR + len)];
    if (hasCollar) {
      ellipsoidVox(g, startPt[0], startPt[1], startPt[2], 2.0, 2.0, 2.0, ironDark, MAT.IRON);
      ellipsoidVox(g, startPt[0] + ux * 1.1, startPt[1] + uy * 1.1, startPt[2] + uz * 1.1, 1.5, 1.5, 1.5, iceDeep, MAT.ICE);
    }
    line2Vox(g, startPt, midPt, iceMid, MAT.ICE);
    line2Vox(g, midPt, endPt, iceTip, MAT.ICE);
  };

  // Equatorial ring (4 cardinal + 4 diagonal glacier spikes)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const isCard = (i % 2) === 0;
    stampIceSpike(Math.cos(a), 0, Math.sin(a), isCard ? 6.8 : 5.6);
  }
  // Upper staggered ring (4 angled upward glacier spikes)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    stampIceSpike(Math.cos(a) * 0.72, 0.70, Math.sin(a) * 0.72, 5.6);
  }
  // Lower staggered ring (4 angled downward glacier spikes)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    stampIceSpike(Math.cos(a) * 0.72, -0.68, Math.sin(a) * 0.72, 4.9);
  }

  // Exact 2x2x2-aligned outer crystal spike locks tapering smoothly from deep glacier bases!
  // Base collar facets -> icy mid pyramid -> crisp diamond-tipped crystal points (0.00% drift!)
  boxVox(g, 4, 52, 11, 6, 57, 16, iceDeep, MAT.ICE);
  boxVox(g, 2, 53, 12, 4, 56, 15, iceMid, MAT.ICE);
  boxVox(g, 0, 54, 13, 2, 55, 14, iceTip, MAT.ICE);

  boxVox(g, 21, 52, 11, 23, 57, 16, iceDeep, MAT.ICE);
  boxVox(g, 23, 53, 12, 25, 56, 15, iceMid, MAT.ICE);
  boxVox(g, 25, 54, 13, 27, 55, 14, iceTip, MAT.ICE);

  boxVox(g, 11, 52, 4, 16, 57, 6, iceDeep, MAT.ICE);
  boxVox(g, 12, 53, 2, 15, 56, 4, iceMid, MAT.ICE);
  boxVox(g, 13, 54, 0, 14, 55, 2, iceTip, MAT.ICE);

  boxVox(g, 11, 52, 21, 16, 57, 23, iceDeep, MAT.ICE);
  boxVox(g, 12, 53, 23, 15, 56, 25, iceMid, MAT.ICE);
  boxVox(g, 13, 54, 25, 14, 55, 27, iceTip, MAT.ICE);

  // Crown base & towering central glacier ice finial spike locking y = 70..71!
  discVox(g, cx, 61, cz, 4.0, 4.0, ironDark, MAT.IRON);
  discVox(g, cx, 62, cz, 3.3, 3.3, steel, MAT.STEEL);
  boxVox(g, 11, 63, 11, 16, 65, 16, iceDeep, MAT.ICE);
  boxVox(g, 12, 66, 12, 15, 68, 15, iceMid, MAT.ICE);
  boxVox(g, 13, 69, 13, 14, 71, 14, iceTip, MAT.ICE);

  return {
    grid: g,
    gripVox: [13, 18, 13],
    tipVox: [13, 70, 13],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. mce_copperanvil_runed_forge_warhammer (commonwealth_copperanvil, vs=0.010m)
//    Occupied bounds: W=36 (0.360m), H=68 (0.680m), D=18 (0.180m)
// ============================================================================
function copperanvilRunedForgeWarhammer(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(36, 68, 18, vs, matKeys);
  const cx = 17.5;
  const cz = 8.5;

  const ironDark = darken(0x1f242c, 0.86);
  const iron = pMetal(0x373f4a, 0.08);
  const steel = pMetal(0x9aaaba, 0.06);
  const steelBright = 0xe8f1fa;
  const bronzeDark = darken(0x7c4b1e, 0.82);
  const brass = pMetal(0xc48234, 0.08);
  const brassBright = 0xf2c862;
  const oak = woodGrainY(0x5e3a1f, 0x2e1a0c, 0.09);
  const leather = pLeather(0x56321d, 0.09);
  const leatherWrap = pLeather(0x8e5932, 0.08);
  const runeAmber = 0xff9e1a;
  const runeCore = 0xffed86;

  // 1. Grounded dwarven octagonal iron-and-brass heel cap (y = 0..7, flush y = 0..1)
  boxVox(g, 14, 0, 5, 21, 1, 12, ironDark, MAT.IRON);
  boxVox(g, 13, 2, 4, 22, 4, 13, brass, MAT.BRASS);
  boxVox(g, 14, 4, 5, 21, 6, 12, iron, MAT.IRON);
  // Corner forged-brass rivets
  for (const rx of [13, 22]) {
    for (const rz of [4, 13]) {
      boxVox(g, rx, 2, rz, rx, 3, rz, brassBright, MAT.BRASS);
    }
  }

  // 2. Leather-bound oak grip (y = 7..25)
  sculptHelicalGrip(g, cx, cz, 7, 25, 2.7, 2.6, {
    baseFn: leather,
    wrapFn: leatherWrap,
    trimFn: brassBright,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.BRASS,
    pitch: 3.4,
    midBand: true,
  });

  // 3. Stout oak haft reinforced with forged-iron cheek langets & heavy brass collar bands (y = 26..44)
  for (let y = 26; y <= 44; y += 1) {
    discVox(g, cx, y, cz, 2.75, 2.65, oak, MAT.TIMBER);
    // Iron cheek langets climbing left/right into the hammer socket
    boxVox(g, 14, y, 7, 15, y, 10, ironDark, MAT.IRON);
    boxVox(g, 20, y, 7, 21, y, 10, ironDark, MAT.IRON);
    if (y >= 30 && y <= 33) {
      boxVox(g, 14, y, 5, 21, y, 12, y === 31 || y === 32 ? brass : bronzeDark, MAT.BRASS);
      boxVox(g, 13, y, 6, 22, y, 11, brassBright, MAT.BRASS);
    } else if (y >= 40 && y <= 44) {
      boxVox(g, 13, y, 4, 22, y, 13, y >= 42 ? brass : bronzeDark, MAT.BRASS);
      boxVox(g, 14, y, 3, 21, y, 14, brassBright, MAT.BRASS);
    }
  }
  // Rivets on front/back langets
  boxVox(g, 16, 35, 5, 19, 39, 6, iron, MAT.IRON);
  boxVox(g, 16, 35, 11, 19, 39, 12, iron, MAT.IRON);
  boxVox(g, 17, 36, 5, 18, 37, 5, brassBright, MAT.BRASS);
  boxVox(g, 17, 36, 12, 18, 37, 12, brassBright, MAT.BRASS);

  // 4. Heavy Dwarven Central Eye Block (x = 12..23, y = 44..60, locking z = 0..17!)
  boxVox(g, 12, 44, 2, 23, 60, 15, ironDark, MAT.IRON);
  boxVox(g, 13, 45, 1, 22, 59, 16, iron, MAT.IRON);
  // Proudly embossed riveted bronze armor cheek plates locking exact z = 0..1 and z = 16..17
  boxVox(g, 13, 46, 0, 22, 58, 1, bronzeDark, MAT.BRASS);
  boxVox(g, 13, 46, 16, 22, 58, 17, bronzeDark, MAT.BRASS);
  boxVox(g, 14, 47, 0, 21, 57, 1, brass, MAT.BRASS);
  boxVox(g, 14, 47, 16, 21, 57, 17, brass, MAT.BRASS);
  // Corner raised brass rivets on both cheek plates
  for (const rx of [13, 21]) {
    for (const ry of [46, 57]) {
      boxVox(g, rx, ry, 0, rx + 1, ry + 1, 1, brassBright, MAT.BRASS);
      boxVox(g, rx, ry, 16, rx + 1, ry + 1, 17, brassBright, MAT.BRASS);
    }
  }
  // Glowing Amber Anvil-Rune Cheek Inlays on BOTH sides (even 2x2x2 aligned for crisp LOD1!)
  for (const fz of [0, 16]) {
    // Dark recessed iron frame channel
    boxVox(g, 13, 47, fz, 22, 56, fz + 1, ironDark, MAT.IRON);
    // Distinct dwarven anvil profile: flared pointed top horn bar (y=54..55), dark recess waist sides,
    // glowing narrow pillar (x=16..19), stepped solid foot base (y=48..49)!
    boxVox(g, 14, 54, fz, 21, 55, fz + 1, runeAmber, MAT.EMISSIVE);
    boxVox(g, 15, 54, fz, 20, 55, fz + 1, runeCore, MAT.EMISSIVE);
    boxVox(g, 16, 52, fz, 19, 53, fz + 1, runeCore, MAT.EMISSIVE);
    boxVox(g, 16, 50, fz, 19, 51, fz + 1, runeAmber, MAT.EMISSIVE);
    boxVox(g, 14, 48, fz, 21, 49, fz + 1, runeAmber, MAT.EMISSIVE);
    boxVox(g, 15, 48, fz, 20, 49, fz + 1, runeCore, MAT.EMISSIVE);
  }

  // 5. Right/Front Stout Chamfered Forged-Steel Striking Face (x = 24..35, locking x = 34..35!)
  // Stepped bronze neck collar -> thick iron throat -> flared chamfered steel head!
  boxVox(g, 24, 46, 4, 26, 58, 13, brass, MAT.BRASS);
  boxVox(g, 24, 47, 3, 25, 57, 14, brassBright, MAT.BRASS);
  boxVox(g, 26, 47, 4, 29, 57, 13, ironDark, MAT.IRON);
  // Broad octagonal chamfered striking face block with symmetric 2x2-aligned waffle embossing
  for (let x = 29; x <= 35; x += 1) {
    const isFace = x >= 33;
    const isRim = x >= 31 && x <= 32;
    const halfH = x >= 34 ? 6.0 : 7.0;
    const halfZ = x >= 34 ? 4.5 : 5.5;
    for (let y = Math.round(52 - halfH); y <= Math.round(52 + halfH); y += 1) {
      for (let z = Math.round(cz - halfZ); z <= Math.round(cz + halfZ); z += 1) {
        const dy = Math.abs(y - 51.5);
        const dz = Math.abs(z - cz);
        if (dy + dz > halfH + halfZ - 2.2) continue;
        if (isFace) {
          // Symmetric waffle pattern centered squarely on (y=51.5, z=8.5)
          const isGroove = x === 35 && (dy < 0.7 || Math.abs(dy - 3.0) < 0.7 || dz < 0.7 || Math.abs(dz - 2.5) < 0.7);
          setVox(g, x, y, z, isGroove ? ironDark : (x === 35 ? steelBright : steel(x, y, z)), isGroove ? MAT.IRON : MAT.STEEL);
        } else if (isRim) {
          setVox(g, x, y, z, brass(x, y, z), MAT.BRASS);
        } else {
          setVox(g, x, y, z, iron(x, y, z), MAT.IRON);
        }
      }
    }
  }
  // Exact 2x2x2 lock on striking face center
  boxVox(g, 34, 50, 7, 35, 53, 10, steelBright, MAT.STEEL);

  // 6. Left/Rear Stout Curved Armor-Piercing Crow-Beak Fluke (x = 0..11, locking x = 0..1!)
  // Thick forged bronze socket collar supporting a muscular dwarven crow-beak!
  boxVox(g, 9, 46, 3, 12, 58, 14, brass, MAT.BRASS);
  boxVox(g, 10, 47, 2, 11, 57, 15, brassBright, MAT.BRASS);
  // Beefy tapering crow-beak curving decisively down to an armor-cracking forged-steel tip
  for (let x = 0; x <= 9; x += 1) {
    const t = (9 - x) / 9; // 0 = thick throat, 1 = lethal beak tip at x=0
    const yCenter = 52.5 - Math.pow(t, 1.45) * 7.8;
    const halfH = Math.max(1.5, 5.2 * (1 - t * 0.68));
    const halfZ = Math.max(1.4, 4.4 * (1 - t * 0.66));
    for (let y = Math.round(yCenter - halfH); y <= Math.round(yCenter + halfH); y += 1) {
      for (let z = Math.round(cz - halfZ); z <= Math.round(cz + halfZ); z += 1) {
        const dy = Math.abs(y - yCenter);
        const dz = Math.abs(z - cz);
        if (dy / halfH + dz / halfZ > 1.32) continue;
        if (x <= 3) {
          setVox(g, x, y, z, x <= 1 ? steelBright : steel(x, y, z), MAT.STEEL);
        } else if (x >= 8) {
          setVox(g, x, y, z, brass(x, y, z), MAT.BRASS);
        } else if (y >= yCenter + halfH - 1.2) {
          setVox(g, x, y, z, steel(x, y, z), MAT.STEEL);
        } else {
          setVox(g, x, y, z, ironDark, MAT.IRON);
        }
      }
    }
  }
  // Reinforced 2x2x2-thick curved spine ridge & fierce steel beak tip locking x = 0..1
  line2Vox(g, [9, 56, 8], [3, 50, 8], steel, MAT.STEEL);
  boxVox(g, 0, 44, 7, 2, 47, 10, steelBright, MAT.STEEL);

  // 7. Top Stepped Brass Plinth & Diamond Armor-Piercing Finial Spike (locking y = 66..67!)
  boxVox(g, 14, 60, 5, 21, 61, 12, bronzeDark, MAT.BRASS);
  boxVox(g, 15, 62, 6, 20, 63, 11, brassBright, MAT.BRASS);
  boxVox(g, 16, 64, 7, 19, 65, 10, steel, MAT.STEEL);
  boxVox(g, 17, 66, 7, 18, 67, 10, steelBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [17, 16, 8],
    tipVox: [17, 66, 8],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const MACES_A_BUILDERS = Object.freeze({
  mce_morningstar_sunburst_flanged_mace: morningstarSunburstFlangedMace,
  mce_ironthorn_glacier_spiked_morningstar: ironthornGlacierSpikedMorningstar,
  mce_copperanvil_runed_forge_warhammer: copperanvilRunedForgeWarhammer,
});
