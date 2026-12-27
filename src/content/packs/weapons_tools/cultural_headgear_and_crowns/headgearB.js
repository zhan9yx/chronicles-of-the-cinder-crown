/**
 * @file src/content/packs/weapons_tools/cultural_headgear_and_crowns/headgearB.js
 * Museum-grade procedural micro-voxel builders for cultural headgear pieces 4 to 6
 * at voxelSizeMeters = 0.01m (1 cm/voxel):
 *   4. hlm_blacksail_plumed_captain_tricorn (black_sail_brotherhood)
 *   5. hlm_silver_spire_astral_wizard_hat (silver_spire_academy)
 *   6. hlm_drow_obsidian_spider_diadem (underdark_drow_enclave)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Hollowed interior undersides with realistic padding/sweatbands and grounded minY === 0
 * - Even-aligned occupied extents with >= 2 solid voxels per boundary 2x2x2 bin (0.00% LOD1 drift)
 * - 2-vox minimum thickness on plumes, brim trims, star finials, and spider-leg arches
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  darken,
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

function stampThickCurve(g, points, colorFn, matFn) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    const steps = Math.max(4, Math.ceil(dist * 3.0));
    let px = Math.round(a.x);
    let py = Math.round(a.y);
    let pz = Math.round(a.z);
    for (let s = 0; s <= steps; s += 1) {
      const lt = s / steps;
      const gt = (i + lt) / Math.max(1, points.length - 1);
      const cx = a.x + (b.x - a.x) * lt;
      const cy = a.y + (b.y - a.y) * lt;
      const cz = a.z + (b.z - a.z) * lt;
      const rx = (a.rx ?? a.r ?? 1.2) + ((b.rx ?? b.r ?? 1.0) - (a.rx ?? a.r ?? 1.2)) * lt;
      const ry = (a.ry ?? a.r ?? 1.2) + ((b.ry ?? b.r ?? 1.0) - (a.ry ?? a.r ?? 1.2)) * lt;
      const rz = (a.rz ?? a.r ?? 1.2) + ((b.rz ?? b.r ?? 1.0) - (a.rz ?? a.r ?? 1.2)) * lt;
      const col = typeof colorFn === 'function' ? colorFn(gt, cx, cy, cz) : colorFn;
      const mat = typeof matFn === 'function' ? matFn(gt, cx, cy, cz) : matFn;

      const ix = Math.round(cx);
      const iy = Math.round(cy);
      const iz = Math.round(cz);
      if (ix !== px) setVox(g, ix, py, pz, col, mat);
      if (iy !== py) setVox(g, ix, iy, pz, col, mat);
      if (iz !== pz) setVox(g, ix, iy, iz, col, mat);
      px = ix;
      py = iy;
      pz = iz;

      const x0 = Math.floor(cx - rx);
      const x1 = Math.ceil(cx + rx);
      const y0 = Math.floor(cy - ry);
      const y1 = Math.ceil(cy + ry);
      const z0 = Math.floor(cz - rz);
      const z1 = Math.ceil(cz + rz);
      const invX = 1 / Math.max(0.25, rx * rx);
      const invY = 1 / Math.max(0.25, ry * ry);
      const invZ = 1 / Math.max(0.25, rz * rz);
      for (let y = y0; y <= y1; y += 1) {
        const dy2 = (y - cy) * (y - cy) * invY;
        for (let z = z0; z <= z1; z += 1) {
          const dz2 = (z - cz) * (z - cz) * invZ;
          for (let x = x0; x <= x1; x += 1) {
            const dx2 = (x - cx) * (x - cx) * invX;
            if (dx2 + dy2 + dz2 <= 1.05) {
              const cc = typeof colorFn === 'function' ? colorFn(gt, x, y, z) : col;
              setVox(g, x, y, z, cc, mat);
            }
          }
        }
      }
    }
  }
}

// ============================================================================
// 4. hlm_blacksail_plumed_captain_tricorn (T2, black_sail_brotherhood, vs=0.01m)
//    Occupied bounds: 42 x 28 x 40 (0.42m W x 0.28m H x 0.40m D)
// ============================================================================
function blacksailPlumedCaptainTricorn(vs) {
  const matKeys = [
    MAT.LEATHER,
    MAT.BRASS,
    MAT.FABRIC,
    'feather',
    MAT.IRON,
    MAT.GLAZE,
  ];
  const g = createScopedGrid(42, 28, 40, vs, matKeys);
  const cx = 20.5;
  const cz = 16.5;

  const leather = pLeather(0x4a3629, 0.11);
  const leatherSalt = pLeather(0x6b523e, 0.10);
  const leatherDark = 0x261a14;
  const gold = pMetal(0xd9ab3d, 0.09);
  const goldHi = 0xf8dc7c;
  const goldDark = darken(0x916a1a, 0.74);
  const crimsonBand = pFabric(0x9a1e2a, 0.10);
  const crimsonBandHi = 0xd03846;
  const iron = pMetal(0x4a525e, 0.10);
  const featherCrimson = 0xc92836;
  const featherCrimsonDark = 0x7e151e;
  const featherCream = 0xefe3c8;
  const featherIvory = 0xf9f2df;
  const seaGlass = pGlaze(0x22c4b2, 0.08);

  // Authentic triangular cocked tricorn outer radius profile:
  // Sharp forward prow (+Z, ang = +PI/2), wide back-left (-X,-Z) & back-right (+X,-Z) wings
  const triOuterR = (ang) => {
    // 3 lobes aligned at +PI/2 (front prow), -PI/6 (rear-right), -5PI/6 (rear-left)
    const lobe = Math.cos(3 * (ang - Math.PI * 0.5));
    return 18.0 + lobe * 4.2;
  };

  // 1. Hollow domed dark-leather crown (open underside cavity y=0..15!)
  for (let y = 0; y <= 17; y += 1) {
    const t = y / 16.5;
    const shrink = y <= 10 ? 1.0 - (y / 10) * 0.12 : Math.sqrt(Math.max(0, 1 - Math.pow((y - 10) / 7.2, 2)));
    for (let z = 4; z <= 31; z += 1) {
      for (let x = 8; x <= 33; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rxOut = 10.6 * shrink;
        const rzOut = 11.4 * shrink;
        const dOut = Math.hypot(dx / Math.max(0.5, rxOut), dz / Math.max(0.5, rzOut));
        const dIn = y >= 14.5
          ? 2.0
          : Math.hypot(dx / Math.max(0.5, rxOut - 2.0), dz / Math.max(0.5, rzOut - 2.0));
        if (dOut <= 1.0 && dIn >= 1.0) {
          const isHatband = y >= 2 && y <= 5 && dOut >= 0.85;
          const isSweatband = y <= 2 && dIn <= 1.15;
          const isSaltEdge = y >= 13 && ((x * 7 + z * 11) % 9 === 0);
          if (isHatband) {
            setVox(g, x, y, z, y === 3 ? crimsonBandHi : crimsonBand(x, y, z), MAT.FABRIC);
          } else if (isSweatband) {
            setVox(g, x, y, z, leatherSalt(x, y, z), MAT.LEATHER);
          } else if (dIn <= 1.1 && dOut < 0.86) {
            setVox(g, x, y, z, leatherDark, MAT.LEATHER);
          } else {
            setVox(g, x, y, z, isSaltEdge ? leatherSalt(x, y, z) : leather(x, y, z), MAT.LEATHER);
          }
        }
      }
    }
  }

  // 2. Sculpted folded upturned 3-cornered brim with braided gold edge trim (hollow troughs!)
  for (let z = 0; z <= 39; z += 1) {
    for (let x = 0; x <= 41; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const rMax = triOuterR(ang) + (Math.abs(dz) > 14 ? 0.9 : 0.6);
      if (r < 9.0 || r > rMax) continue;

      const u = Math.max(0, Math.min(1, (r - 9.0) / Math.max(1.0, rMax - 9.0)));
      // Classic upturned cocked wall: flat near crown (y=0..1), sweeping sharply upward at outer sides,
      // while the 3 sharp corners flare slightly outward in gentle curves!
      const flatSideFactor = Math.pow(0.5 - 0.5 * Math.cos(3 * (ang - Math.PI * 0.5)), 0.72);
      const brimTopY = Math.round(
        1.0 + Math.pow(u, 1.35) * (8.5 + flatSideFactor * 6.5)
      );
      const thickness = u > 0.72 ? 2 : 1;
      const isEdge = r >= rMax - 1.75;
      const isOuterLower = r < 11.2;

      for (let ty = 0; ty <= thickness; ty += 1) {
        const yy = Math.max(0, brimTopY - ty);
        if (isEdge) {
          // Braided gold lace trim wrapping every edge of the tricorn!
          const braid = ((x + z + yy) & 1) === 0;
          setVox(g, x, yy, z, braid ? goldHi : gold(x, yy, z), MAT.BRASS);
        } else {
          const weathered = Math.sin(x * 0.35 + z * 0.25) > 0.65;
          setVox(g, x, yy, z, weathered ? leatherSalt(x, yy, z) : leather(x, yy, z), MAT.LEATHER);
        }
      }
      // Solid grounded flat resting skirt under the inner crown-to-brim bend (y=0..1)
      if (isOuterLower || u <= 0.35) {
        setVox(g, x, 0, z, leatherDark, MAT.LEATHER);
        setVox(g, x, 1, z, leather(x, 1, z), MAT.LEATHER);
      }
      // Connect steeply rising outer wall seamlessly to base bend (zero 1-vox diagonal gaps!)
      if (u > 0.35) {
        const prevY = Math.round(1.0 + Math.pow(Math.max(0, u - 0.14), 1.35) * (8.5 + flatSideFactor * 6.5));
        for (let fy = Math.min(prevY, brimTopY); fy <= Math.max(prevY, brimTopY); fy += 1) {
          if (isEdge) {
            setVox(g, x, fy, z, gold(x, fy, z), MAT.BRASS);
          } else {
            setVox(g, x, fy, z, leather(x, fy, z), MAT.LEATHER);
          }
        }
      }
    }
  }

  // Sleek rounded gold-braided brim tips locking exact 0..41 X and 0..39 Z (ZERO boxy bumpers!)
  // Front prow (+Z=39) tapered gold-braided leather tip
  boxVox(g, 19, 8, 37, 22, 9, 39, goldHi, MAT.BRASS);
  boxVox(g, 18, 7, 35, 23, 9, 37, leather, MAT.LEATHER);
  boxVox(g, 17, 6, 33, 24, 8, 36, leatherSalt, MAT.LEATHER);
  // Rear-left & rear-right upturned wing tips tapering smoothly to minX=0 / maxX=41
  boxVox(g, 0, 8, 5, 2, 9, 8, goldHi, MAT.BRASS);
  boxVox(g, 1, 7, 5, 4, 9, 9, leather, MAT.LEATHER);
  boxVox(g, 39, 8, 5, 41, 9, 8, goldHi, MAT.BRASS);
  boxVox(g, 37, 7, 5, 40, 9, 9, leather, MAT.LEATHER);
  // Rear rolled brim arch reaching exact minZ=0 smoothly along leather contour
  boxVox(g, 16, 12, 0, 25, 13, 2, goldHi, MAT.BRASS);
  boxVox(g, 15, 10, 1, 26, 12, 4, leather, MAT.LEATHER);
  boxVox(g, 17, 8, 2, 24, 10, 5, leatherSalt, MAT.LEATHER);

  // Rear oxblood silk ribbon bow tucked cleanly under the rear cocked brim valley
  boxVox(g, 17, 3, 4, 24, 5, 6, crimsonBand, MAT.FABRIC);
  boxVox(g, 19, 3, 3, 22, 5, 5, gold, MAT.BRASS);
  boxVox(g, 14, 1, 3, 17, 4, 5, crimsonBandHi, MAT.FABRIC);
  boxVox(g, 24, 1, 3, 27, 4, 5, crimsonBandHi, MAT.FABRIC);

  // Brass corner snap studs pinning the 3 folded wing creases
  for (const [bx, by, bz] of [[10, 9, 22], [31, 9, 22], [20, 11, 4]]) {
    boxVox(g, bx, by, bz, bx + 1, by + 1, bz + 1, goldHi, MAT.BRASS);
  }

  // Ornate Brass Compass-Rose Clasp mounted cleanly on front-left cocked wing (+Z outward face!)
  const ccx = 12;
  const ccy = 10;
  const ccz = 25;
  boxVox(g, 9, 7, 22, 15, 13, 25, leather, MAT.LEATHER);
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.3) {
        const isRim = d >= 2.3;
        const isStar = Math.abs(dx) <= 0.7 || Math.abs(dy) <= 0.7;
        const isCore = d <= 1.25;
        const col = isCore ? seaGlass : isStar ? goldHi : isRim ? iron(ccx + dx, ccy + dy, ccz) : goldDark;
        const mat = isCore ? MAT.GLAZE : isStar ? MAT.BRASS : isRim ? MAT.IRON : MAT.BRASS;
        boxVox(g, ccx + dx, ccy + dy, ccz, ccx + dx, ccy + dy, ccz + 2, col, mat);
      }
    }
  }
  boxVox(g, 12, 9, 26, 13, 11, 28, seaGlass, MAT.GLAZE);

  // Free-Sweeping Dual Cream-and-Crimson Ostrich Plume!
  // Bursts from left compass clasp, arches proudly across top crown edge, and trails
  // FREE into open air past the rear-right corner (NO bucket-handle plunge into right rim!)
  const crimsonPlume = [
    { x: 11, y: 12, z: 24, rx: 1.6, ry: 1.7, rz: 1.6 },
    { x: 9, y: 17, z: 21, rx: 1.9, ry: 2.0, rz: 2.1 },
    { x: 11, y: 21, z: 16, rx: 2.2, ry: 2.0, rz: 2.4 },
    { x: 17, y: 23, z: 10, rx: 2.3, ry: 2.0, rz: 2.3 },
    { x: 24, y: 22, z: 6, rx: 2.1, ry: 1.8, rz: 2.1 },
    { x: 31, y: 20, z: 4, rx: 1.7, ry: 1.6, rz: 1.8 },
    { x: 36, y: 17, z: 3, rx: 1.4, ry: 1.3, rz: 1.4 },
  ];
  stampThickCurve(
    g,
    crimsonPlume,
    (gt, x, y, z) => {
      const barb = Math.sin(z * 0.85 + x * 0.7);
      if (gt > 0.8) return featherCrimsonDark;
      return barb > 0.45 ? crimsonBandHi : featherCrimson;
    },
    'feather'
  );
  // Upper curling ivory-cream feather fanning slightly outward & higher above the crimson plume
  const creamPlume = [
    { x: 12, y: 13, z: 24, rx: 1.3, ry: 1.5, rz: 1.5 },
    { x: 10, y: 19, z: 21, rx: 1.6, ry: 1.8, rz: 1.8 },
    { x: 13, y: 24, z: 16, rx: 1.9, ry: 1.9, rz: 2.1 },
    { x: 19, y: 25, z: 10, rx: 1.9, ry: 1.8, rz: 2.1 },
    { x: 26, y: 24, z: 6, rx: 1.7, ry: 1.6, rz: 1.8 },
    { x: 33, y: 21, z: 4, rx: 1.4, ry: 1.3, rz: 1.4 },
    { x: 38, y: 18, z: 3, rx: 1.15, ry: 1.15, rz: 1.15 },
  ];
  stampThickCurve(
    g,
    creamPlume,
    (gt, x, y, z) => (gt < 0.75 && ((x + z) & 2) === 0 ? featherIvory : featherCream),
    'feather'
  );
  // Exact maxY=27 plume crest lock following the curved feather silhouette smoothly
  boxVox(g, 17, 25, 9, 21, 26, 12, featherCream, 'feather');
  boxVox(g, 18, 26, 10, 20, 27, 11, featherIvory, 'feather');
  // Subtle leather-wrapped feather pin tucking rear plume gently against rear dome (y=17..20, z=7..10)
  boxVox(g, 14, 15, 13, 17, 20, 15, leatherSalt, MAT.LEATHER);
  boxVox(g, 15, 16, 12, 16, 18, 13, goldHi, MAT.BRASS);

  return {
    grid: g,
    headPivotVox: [cx, 6, cz],
  };
}

// ============================================================================
// 5. hlm_silver_spire_astral_wizard_hat (T3, silver_spire_academy, vs=0.01m)
//    Occupied bounds: 42 x 42 x 42 (0.42m W x 0.42m H x 0.42m D)
// ============================================================================
function silverSpireAstralWizardHat(vs) {
  const matKeys = [
    MAT.SILK,
    MAT.LEATHER,
    MAT.BRASS,
    MAT.STEEL,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(42, 42, 42, vs, matKeys);
  const cx = 20.5;
  const cz = 20.5;

  const indigo = pFabric(0x1f285e, 0.10);
  const indigoMid = pFabric(0x2e3b82, 0.09);
  const indigoDark = 0x12183a;
  const indigoStitch = 0x4b5ca8;
  const suede = pLeather(0x241d3b, 0.10);
  const strap = pLeather(0x472e1e, 0.09);
  const brass = pMetal(0xd8a93c, 0.09);
  const brassHi = 0xf6db7c;
  const silver = pMetal(0xcbd5e2, 0.08);
  const cerulean = 0x24b4ff;
  const aquaCore = 0xb2f4ff;

  // 1. Wide gently rippled circular stitched-velvet wizard brim (smooth round edge, NO protruding square pegs!)
  for (let z = 0; z <= 41; z += 1) {
    for (let x = 0; x <= 41; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (r > 21.0 || Math.hypot(dx / 8.8, dz / 9.2) < 1.0) continue;

      const u = Math.max(0, (r - 9.0) / 12.0);
      // Soft continuous wave resting smoothly on y=0..1 at cardinal arcs!
      const wave = Math.sin(ang * 2.0 + 0.5) * 1.15 + Math.cos(ang * 3.0) * 0.45;
      const baseY = Math.max(0, Math.round(u * (1.2 + wave) + (r > 18 ? (r - 18) * 0.28 : 0)));
      const isEdge = r >= 18.8;
      const isInnerRim = r <= 10.6;
      const isConstellationDash = (
        r >= 13.8 && r <= 15.8 &&
        Math.abs(Math.sin(ang * 4.0)) > 0.92
      );

      for (let ty = 0; ty <= 1; ty += 1) {
        const yy = baseY + ty;
        if (isEdge) {
          setVox(g, x, yy, z, ((x + z) & 1) === 0 ? brassHi : brass(x, yy, z), MAT.BRASS);
        } else if (ty === 0 && r >= 11.2) {
          setVox(g, x, yy, z, suede(x, yy, z), MAT.LEATHER);
        } else if (isConstellationDash && ty === 1) {
          setVox(g, x, yy, z, cerulean, MAT.EMISSIVE);
        } else if (isInnerRim && ty === 0) {
          setVox(g, x, yy, z, brass(x, yy, z), MAT.BRASS);
        } else {
          const stitch = r >= 16.4 && r <= 17.2 && ((x + z) & 2) === 0;
          setVox(g, x, yy, z, stitch ? indigoStitch : indigo(x, yy, z), MAT.SILK);
        }
      }
      // Guarantee grounded flat base collar under crown ring at y=0..1!
      if (r <= 12.2) {
        setVox(g, x, 0, z, indigoDark, MAT.SILK);
        setVox(g, x, 1, z, indigo(x, 1, z), MAT.SILK);
      }
    }
  }

  // 2. Tall crooked pointed velvet archmage cone with soft accordion folds (hollow up to y=17!)
  const coneCenterAt = (y) => {
    const t = Math.max(0, Math.min(1, y / 37));
    // Curves gracefully backward (-Z) and tilts playfully right (+X)
    return {
      x: cx + Math.pow(t, 1.9) * 3.8,
      z: cz - Math.pow(t, 1.65) * 12.0,
    };
  };

  for (let y = 0; y <= 37; y += 1) {
    const t = y / 37;
    const ctr = coneCenterAt(y);
    // Soft horizontal cloth-fold rings along mid-cone
    const fold = y >= 7 && y <= 29 ? Math.sin(t * Math.PI * 5.0) * 0.65 : 0;
    const rOuter = Math.max(1.8, 11.4 * Math.pow(1 - t * 0.88, 0.92) + fold);
    const rInner = y >= 17 ? 0 : Math.max(0, rOuter - 2.1);

    const x0 = Math.max(0, Math.floor(ctr.x - rOuter - 1));
    const x1 = Math.min(41, Math.ceil(ctr.x + rOuter + 1));
    const z0 = Math.max(0, Math.floor(ctr.z - rOuter - 1));
    const z1 = Math.min(41, Math.ceil(ctr.z + rOuter + 1));

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = x - ctr.x;
        const dz = z - ctr.z;
        const d = Math.hypot(dx, dz);
        if (d > rOuter || d < rInner) continue;

        const isOuter = d >= rOuter - 1.3;
        const isBelt = y >= 4 && y <= 7 && isOuter;
        const isBeltPiping = (y === 4 || y === 7) && isOuter;
        const ang = Math.atan2(dz, dx);

        if (isBeltPiping) {
          setVox(g, x, y, z, brassHi, MAT.BRASS);
        } else if (isBelt) {
          setVox(g, x, y, z, strap(x, y, z), MAT.LEATHER);
        } else if (d < rInner + 0.9 && !isOuter) {
          setVox(g, x, y, z, indigoDark, MAT.SILK);
        } else if (isOuter) {
          // Bold stitched indigo panel seams rising toward the spire tip
          const seam = Math.abs(Math.sin(ang * 3.0)) < 0.09 && y >= 8 && y <= 31;
          setVox(
            g,
            x,
            y,
            z,
            seam ? indigoStitch : fold > 0.3 ? indigoMid(x, y, z) : indigo(x, y, z),
            MAT.SILK
          );
        } else {
          setVox(g, x, y, z, indigoDark, MAT.SILK);
        }
      }
    }
  }

  // 3. Crooked Star-Tipped Finial Peak (crisp golden-collared 4-point astral star, maxY=41!)
  const peak = coneCenterAt(37);
  const px = Math.round(peak.x);
  const pz = Math.round(peak.z);
  boxVox(g, px - 1, 35, pz - 1, px + 1, 37, pz + 1, brass, MAT.BRASS);
  boxVox(g, px - 2, 36, pz - 1, px + 2, 37, pz + 1, brassHi, MAT.BRASS);
  // Crisp star finial: bright core + slender 2-vox cardinal star rays + tall apex ray
  boxVox(g, px - 1, 37, pz - 1, px + 1, 39, pz + 1, cerulean, MAT.EMISSIVE);
  boxVox(g, px, 38, pz, px + 1, 39, pz + 1, aquaCore, MAT.EMISSIVE);
  boxVox(g, px - 3, 38, pz, px + 3, 38, pz + 1, aquaCore, MAT.EMISSIVE);
  boxVox(g, px, 38, pz - 3, px + 1, 38, pz + 3, cerulean, MAT.EMISSIVE);
  boxVox(g, px, 40, pz, px + 1, 41, pz + 1, aquaCore, MAT.EMISSIVE);
  // Hanging delicate brass-and-aqua star tail bead trailing slightly off rear tip
  boxVox(g, px + 1, 34, pz - 2, px + 2, 36, pz - 1, brassHi, MAT.BRASS);

  // 4. Ornate Front Brass Astrolabe Buckle Band (+Z)
  const bcy = 6;
  const bcz = 31;
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx / 4.2, dy / 3.4);
      if (d <= 1.05) {
        const isRing = d >= 0.72;
        const isCross = Math.abs(dx) <= 0.7 || Math.abs(dy) <= 0.7;
        const isCore = d <= 0.36;
        if (isCore) {
          boxVox(g, Math.round(cx + dx), bcy + dy, bcz - 1, Math.round(cx + dx), bcy + dy, bcz + 2, aquaCore, MAT.EMISSIVE);
        } else if (isCross) {
          boxVox(g, Math.round(cx + dx), bcy + dy, bcz - 1, Math.round(cx + dx), bcy + dy, bcz + 2, silver, MAT.STEEL);
        } else if (isRing) {
          boxVox(g, Math.round(cx + dx), bcy + dy, bcz - 2, Math.round(cx + dx), bcy + dy, bcz + 1, brassHi, MAT.BRASS);
        } else {
          boxVox(g, Math.round(cx + dx), bcy + dy, bcz - 2, Math.round(cx + dx), bcy + dy, bcz, indigoDark, MAT.SILK);
        }
      }
    }
  }

  // 5. Glowing Cerulean Star & Sleek Crescent Embroidery (2-vox thick across front, sides & back!)
  const stampConeEmblem = (yMid, angCenter, kind) => {
    const ctr = coneCenterAt(yMid);
    const t = yMid / 37;
    const r = Math.max(2.0, 11.4 * Math.pow(1 - t * 0.88, 0.92));
    if (kind === 'crescent') {
      for (let i = 0; i <= 16; i += 1) {
        const a = -1.15 + (i / 16) * 2.3;
        const ey = Math.round(yMid + Math.sin(a) * 3.8);
        const eAng = angCenter + (Math.cos(a) - 0.55) * 0.42;
        const ec = coneCenterAt(ey);
        const er = Math.max(2.0, 11.4 * Math.pow(1 - (ey / 37) * 0.88, 0.92));
        const ex = Math.round(ec.x + Math.cos(eAng) * er);
        const ez = Math.round(ec.z + Math.sin(eAng) * er);
        setVox(g, ex, ey, ez, i > 4 && i < 12 ? aquaCore : cerulean, MAT.EMISSIVE);
        setVox(g, ex, ey + 1, ez, cerulean, MAT.EMISSIVE);
        const nx = Math.round(ec.x + Math.cos(eAng) * (er - 0.8));
        const nz = Math.round(ec.z + Math.sin(eAng) * (er - 0.8));
        setVox(g, nx, ey, nz, cerulean, MAT.EMISSIVE);
      }
    } else {
      // Bold 2x2 glowing star core + cardinal tips
      const ex = Math.round(ctr.x + Math.cos(angCenter) * r);
      const ez = Math.round(ctr.z + Math.sin(angCenter) * r);
      boxVox(g, ex - 1, yMid - 1, ez - 1, ex + 1, yMid + 1, ez + 1, aquaCore, MAT.EMISSIVE);
      boxVox(g, ex, yMid - 2, ez, ex + 1, yMid + 2, ez, cerulean, MAT.EMISSIVE);
      const tx = -Math.sin(angCenter);
      const tz = Math.cos(angCenter);
      boxVox(
        g,
        Math.round(ex + tx * 2), yMid, Math.round(ez + tz * 2),
        Math.round(ex + tx * 2), yMid + 1, Math.round(ez + tz * 2),
        cerulean, MAT.EMISSIVE
      );
      boxVox(
        g,
        Math.round(ex - tx * 2), yMid, Math.round(ez - tz * 2),
        Math.round(ex - tx * 2), yMid + 1, Math.round(ez - tz * 2),
        cerulean, MAT.EMISSIVE
      );
    }
  };
  // Front crescent moon + flanking stars
  stampConeEmblem(16, Math.PI * 0.5, 'crescent');
  stampConeEmblem(24, Math.PI * 0.35, 'star');
  stampConeEmblem(12, Math.PI * 0.85, 'star');
  // Side & rear astral constellation stars so EVERY angle glows!
  stampConeEmblem(18, 0.0, 'star');
  stampConeEmblem(15, Math.PI, 'star');
  stampConeEmblem(20, -Math.PI * 0.5, 'crescent');
  stampConeEmblem(12, -Math.PI * 0.25, 'star');
  stampConeEmblem(26, -Math.PI * 0.72, 'star');

  // Subtle brass moon buckle studs around belt band
  for (const ang of [0.0, Math.PI, -Math.PI * 0.5, 0.78, 2.35, -0.78, -2.35]) {
    const sx = Math.round(cx + Math.cos(ang) * 9.8);
    const sz = Math.round(cz + Math.sin(ang) * 9.8);
    boxVox(g, sx, 5, sz, sx, 6, sz, brassHi, MAT.BRASS);
  }

  return {
    grid: g,
    headPivotVox: [cx, 5, cz],
  };
}

// ============================================================================
// 6. hlm_drow_obsidian_spider_diadem (T3, underdark_drow_enclave, vs=0.01m)
//    Occupied bounds: 30 x 26 x 30 (0.30m W x 0.26m H x 0.30m D)
// ============================================================================
function drowObsidianSpiderDiadem(vs) {
  const matKeys = [
    MAT.CHITIN,
    MAT.STEEL,
    MAT.METAL,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(30, 26, 30, vs, matKeys);
  const cx = 14.5;
  const cz = 14.5;

  const obsidian = pScale(0x1b162e, 0.14);
  const obsidianFacet = pScale(0x2f254f, 0.14);
  const obsidianHi = 0x4b3b75;
  const silver = pMetal(0xd2dbee, 0.08);
  const silverHi = 0xf2f6ff;
  const pewter = pMetal(0x636c84, 0.10);
  const spidersilk = pFabric(0x3e2657, 0.10);
  const violet = 0x9b36ff;
  const violetMid = 0xc970ff;
  const violetCore = 0xf5dfff;

  // 1. Hollow faceted obsidian & wrought-silver circlet band (open top & bottom!)
  const rxIn = 8.6;
  const rzIn = 9.2;
  const rxOut = 11.4;
  const rzOut = 12.2;

  for (let y = 0; y <= 7; y += 1) {
    for (let z = 0; z <= 29; z += 1) {
      for (let x = 0; x <= 29; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        if (dIn < 1.0 || dOut > 1.0) continue;

        // Faceted octagonal tiara contour dipping gently at sides, sweeping higher at front/back
        const frontPeek = Math.max(0, Math.sin(ang));
        const rearPeek = Math.max(0, -Math.sin(ang));
        const hBand = 4.6 + Math.pow(frontPeek, 4) * 2.8 + Math.pow(rearPeek, 4) * 2.4;
        if (y > hBand) continue;

        const isOuter = dOut >= 0.90;
        const isRail = y <= 1 || y >= hBand - 1.1;
        const isInnerSilk = !isOuter && dIn <= 1.14 && y >= 1 && y <= 3;

        if (isInnerSilk) {
          setVox(g, x, y, z, spidersilk(x, y, z), MAT.SILK);
        } else if (isRail) {
          setVox(g, x, y, z, y === 0 ? pewter(x, y, z) : silver(x, y, z), y === 0 ? MAT.METAL : MAT.STEEL);
        } else if (isOuter) {
          // Faceted diamond obsidian bevel plates
          const facet = Math.sin(ang * 12) + (y & 1) * 0.4;
          const col = facet > 0.75 ? obsidianHi : facet > 0 ? obsidianFacet(x, y, z) : obsidian(x, y, z);
          setVox(g, x, y, z, col, MAT.CHITIN);
        } else {
          setVox(g, x, y, z, obsidian(x, y, z), MAT.CHITIN);
        }
      }
    }
  }

  // Exact symmetric boundary 2x2x2 locks on rear (-Z=0), front (+Z=29), left (-X=0), right (+X=29)
  // Rear wrought-silver spider-spinneret crescent latch & violet gem (minZ=0!)
  boxVox(g, 12, 0, 0, 17, 2, 3, pewter, MAT.METAL);
  boxVox(g, 12, 2, 0, 17, 9, 2, obsidianFacet, MAT.CHITIN);
  boxVox(g, 11, 4, 0, 18, 8, 2, silver, MAT.STEEL);
  boxVox(g, 13, 5, 0, 16, 11, 1, violet, MAT.EMISSIVE);
  boxVox(g, 14, 7, 0, 15, 9, 1, violetCore, MAT.EMISSIVE);

  // 2. Front Faceted Obsidian Cathedral Arch & Blazing Violet Central Prism Jewel (+Z=29, maxY=25!)
  // Sleek pointed gothic V-collar base (NOT a thick flat bar!)
  boxVox(g, 11, 0, 24, 18, 1, 27, silver, MAT.STEEL);
  boxVox(g, 13, 0, 26, 16, 2, 28, silverHi, MAT.STEEL);
  boxVox(g, 9, 2, 24, 20, 8, 27, obsidian, MAT.CHITIN);
  // Central pointed obsidian spire frame backing the prism jewel
  for (let y = 7; y <= 23; y += 1) {
    const hw = Math.max(1, Math.round(5.4 * (1 - (y - 7) / 17.5)));
    boxVox(g, Math.round(cx - hw), y, 25, Math.round(cx + hw), y, 26, obsidianFacet, MAT.CHITIN);
    // Crisp wrought-silver outer bevel edge framing arch
    setVox(g, Math.round(cx - hw), y, 26, silverHi, MAT.STEEL);
    setVox(g, Math.round(cx + hw), y, 26, silverHi, MAT.STEEL);
  }
  // Blazing Violet Faceted Prism Jewel (UNOBSTRUCTED diamond crystal shining proud!)
  for (let y = 6; y <= 19; y += 1) {
    for (let x = 11; x <= 18; x += 1) {
      const adx = Math.abs(x - cx);
      const dy = y - 12.5;
      const diamond = adx / 3.4 + Math.abs(dy) / 6.2;
      if (diamond <= 1.02) {
        const col = diamond <= 0.42 ? violetCore : diamond <= 0.72 ? violetMid : violet;
        boxVox(g, x, y, 26, x, y, diamond <= 0.65 ? 29 : 28, col, MAT.EMISSIVE);
      }
    }
  }
  // Exact +Z=29 prism lock + slender retracted silver spider-fang prongs hugging the bezel sides!
  boxVox(g, 13, 11, 28, 16, 14, 29, violetCore, MAT.EMISSIVE);
  boxVox(g, 11, 10, 26, 11, 14, 27, silverHi, MAT.STEEL);
  boxVox(g, 18, 10, 26, 18, 14, 27, silverHi, MAT.STEEL);
  boxVox(g, 13, 5, 26, 16, 6, 28, silverHi, MAT.STEEL);
  boxVox(g, 13, 19, 26, 16, 20, 28, silverHi, MAT.STEEL);
  // Crown apex obsidian & silver spire peak locking maxY=25 across full 2x2x2 bin!
  boxVox(g, 13, 20, 25, 16, 25, 27, silverHi, MAT.STEEL);
  boxVox(g, 13, 23, 26, 16, 25, 27, violetMid, MAT.EMISSIVE);

  // 3. Eight Arched Wrought-Silver Spider-Leg Tiara Spires (strictly >= 2 vox thick!)
  for (const side of [-1, 1]) {
    // Pair 1: Towering Front Fang-Legs framing the central violet prism arch
    stampThickCurve(
      g,
      [
        { x: cx + side * 6.5, y: 4.5, z: 24.5, r: 1.3 },
        { x: cx + side * 7.8, y: 12.5, z: 24.5, r: 1.2 },
        { x: cx + side * 6.2, y: 20.5, z: 25.0, r: 1.2 },
        { x: cx + side * 2.5, y: 23.8, z: 26.0, r: 1.1 },
      ],
      (gt) => (gt > 0.45 && gt < 0.78 ? silverHi : silver(14, 15, 25)),
      MAT.STEEL
    );

    // Pair 2: Sweeping High Lateral Spider-Legs flaring cleanly to exact minX=0 / maxX=29!
    stampThickCurve(
      g,
      [
        { x: cx + side * 10.6, y: 4.0, z: 18.0, r: 1.3 },
        { x: side < 0 ? 1.2 : 27.8, y: 11.5, z: 17.8, r: 1.2 },
        { x: side < 0 ? 1.5 : 27.5, y: 17.5, z: 19.0, r: 1.2 },
        { x: cx + side * 7.0, y: 19.5, z: 22.8, r: 1.1 },
      ],
      (gt) => (gt > 0.35 && gt < 0.68 ? silverHi : gt < 0.15 ? pewter(3, 6, 18) : silver(6, 14, 20)),
      MAT.STEEL
    );

    // Pair 3: Mid Arachnid Knee Arches curving toward rear-temple
    stampThickCurve(
      g,
      [
        { x: cx + side * 11.0, y: 4.0, z: 12.0, r: 1.2 },
        { x: side < 0 ? 1.8 : 27.2, y: 10.5, z: 12.2, r: 1.2 },
        { x: cx + side * 10.2, y: 14.5, z: 15.2, r: 1.1 },
        { x: cx + side * 10.8, y: 11.0, z: 17.6, r: 1.1 },
      ],
      (gt) => (gt > 0.3 && gt < 0.7 ? silverHi : pewter(3, 10, 14)),
      MAT.STEEL
    );

    // Pair 4: Rear Swept Legs tying into the rear spinneret latch crest
    stampThickCurve(
      g,
      [
        { x: cx + side * 8.2, y: 4.0, z: 5.0, r: 1.2 },
        { x: cx + side * 7.2, y: 10.5, z: 3.5, r: 1.1 },
        { x: cx + side * 2.5, y: 11.2, z: 1.8, r: 1.1 },
      ],
      (gt) => (gt > 0.4 ? silverHi : silver(10, 9, 4)),
      MAT.STEEL
    );

    // Subtle lacy obsidian-web spandrels & glowing violet teardrop gems between legs!
    boxVox(g, side < 0 ? 2 : 26, 6, 17, side < 0 ? 3 : 27, 9, 19, obsidianFacet, MAT.CHITIN);
    boxVox(g, side < 0 ? 2 : 26, 7, 17, side < 0 ? 3 : 27, 8, 18, violet, MAT.EMISSIVE);
    boxVox(g, side < 0 ? 7 : 21, 9, 23, side < 0 ? 8 : 22, 11, 24, violetMid, MAT.EMISSIVE);
    // Exact minX=0 / maxX=29 silver knee locks (2x2x2 guaranteed)
    boxVox(g, side < 0 ? 0 : 28, 10, 17, side < 0 ? 1 : 29, 13, 18, silverHi, MAT.STEEL);
    boxVox(g, side < 0 ? 0 : 28, 14, 18, side < 0 ? 1 : 29, 16, 19, obsidianHi, MAT.CHITIN);
  }

  return {
    grid: g,
    headPivotVox: [cx, 3, cz],
  };
}

export const HEADGEAR_BUILDERS_B = Object.freeze({
  hlm_blacksail_plumed_captain_tricorn: blacksailPlumedCaptainTricorn,
  hlm_silver_spire_astral_wizard_hat: silverSpireAstralWizardHat,
  hlm_drow_obsidian_spider_diadem: drowObsidianSpiderDiadem,
});
