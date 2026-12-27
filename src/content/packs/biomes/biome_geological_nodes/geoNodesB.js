/**
 * @file src/content/packs/biomes/biome_geological_nodes/geoNodesB.js
 * Remaining three sub-biome geological wonders and harvestable mineral outcrops (VS = 0.04m):
 *   4. `geo_alpine_glacier_mithril_outcrop` (~2.8m x 2.6m x 2.6m)
 *   5. `geo_desert_amber_hoodoo_pillar` (~2.6m x 2.6m x 4.4m)
 *   6. `geo_coastal_basalt_tidepool_arch` (~4.2m x 2.8m x 3.2m)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only,
 * zero static water/oil/magma, zero matte_voxel, zero spaced middots, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  buildGeoHandle,
  clamp,
  clampInt,
  drawCrystalSpire,
  drawGroundedApron,
  drawHexPrism,
  drawTaperedRockBeam,
  hash2,
  pickPalette,
  setSafe,
} from './geoNodesA.js';

// ============================================================================
// 4. geo_alpine_glacier_mithril_outcrop (~2.8m x 2.6m x 2.6m)
//    Target sub-biome: alpine_frost_ridge
// ============================================================================
export const ID_MITHRIL = 'geo_alpine_glacier_mithril_outcrop';

export function buildAlpineGlacierMithrilOutcrop(ctx = {}) {
  const dimX = 82;
  const dimY = 76;
  const dimZ = 78;
  const cx = 41;
  const cz = 39;
  const matKeys = ['stone', 'ashlar', 'snow', 'ice', 'forged_metal', 'emissive_rune'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const granitePal = [0x2f3642, 0x3e4756, 0x505b6d, 0x667285];
  const ashlarGranitePal = [0x546072, 0x6d798c, 0x8390a3];
  const snowPal = [0xd4e0ec, 0xe2ebf4, 0xedf2f7];
  const icePal = [0x2f8ac2, 0x56b4e3, 0x8dd9f5, 0xccf2fc];
  const mithrilPal = [0x3d70b3, 0x66a3e3, 0x9ecbf7, 0xdcf0ff];
  const mithrilGlowPal = [0x70c7ff, 0xa8e2ff, 0xdcf4ff];

  // Grounded granite scree & wind-packed alpine snow drift skirt
  drawGroundedApron(g, cx, cz, 33, 30, 7, (x, y, z, isTop, edge) => {
    const q = hash2(Math.floor(x / 3), Math.floor(z / 3), 1009);
    if (y <= 1) return { color: granitePal[0], mat: 'stone' };
    if (isTop && (q > 0.42 || edge > 0.55)) {
      return { color: pickPalette(snowPal, 0.25 + q * 0.65), mat: 'snow' };
    }
    return { color: pickPalette(granitePal, clamp(0.18 + edge * 0.42, 0, 0.99)), mat: 'stone' };
  }, { lobeA: 4, lobeB: 5, lobeAmp: 0.14, seed: 89 });

  // Angular cleft alpine granite crag split by diagonal forged-mithril ore fissure with ridged peak!
  for (let y = 0; y <= 63; y += 1) {
    const t = y / 63;
    const baseRX = 25.5 * (1.0 - Math.pow(t, 1.25) * 0.80);
    const baseRZ = 22.5 * (1.0 - Math.pow(t, 1.18) * 0.82);
    const shiftX = Math.sin(t * 2.2) * 2.5 - t * 3.0;
    const shiftZ = -t * 2.0;

    const irX = Math.ceil(baseRX + 5);
    const irZ = Math.ceil(baseRZ + 5);
    for (let oz = -irZ; oz <= irZ; oz += 1) {
      for (let ox = -irX; ox <= irX; ox += 1) {
        const ang = Math.atan2(oz, ox);
        // Planar fault-cleaved granite facets (sharp crag silhouette!)
        const cragPlane =
          Math.cos(ang * 3 + 0.5) * 0.18 +
          Math.sin(ang * 5 - 0.8 + t * 1.4) * 0.11;
        const dNorm = Math.hypot(ox / Math.max(1, baseRX), oz / Math.max(1, baseRZ)) / (1.0 + cragPlane);
        if (dNorm > 1.0) continue;

        // Sharp asymmetric ridged alpine summit crest instead of flat plateau!
        if (y > 42) {
          const ridgeH = 62 - Math.abs(ox + 1.5) * 1.05 - Math.abs(oz - 0.5) * 1.65 + Math.sin(ang * 3) * 2.0;
          if (y > Math.round(ridgeH)) continue;
        }

        const wx = cx + Math.round(shiftX) + ox;
        const wz = cz + Math.round(shiftZ) + oz;
        if (!g.inBounds(wx, y, wz)) continue;

        // Primary diagonal forged-mithril ore vein slicing right across front & back of crag!
        const veinDist = Math.abs((ox * 0.82 - (y - 24) * 0.56) + Math.sin(oz * 0.18 + y * 0.12) * 2.2);
        const branchDist = Math.abs((ox * 0.45 + (y - 30) * 0.88 - 8) + Math.cos(ox * 0.22) * 1.5);
        const isMainVein = veinDist < 3.2 && y >= 5 && y <= 55;
        const isBranchVein = branchDist < 2.2 && ox > -2 && y >= 14 && y <= 46;

        // Slight cleft recess around mithril seam so ore gleam catches rim light
        if ((veinDist < 4.2 && veinDist > 3.2) && dNorm > 0.90) continue;

        const q = hash2(Math.floor((wx + wz) / 3), Math.floor(y / 3), 1031);
        if (isMainVein || isBranchVein) {
          const core = veinDist < 0.95 || branchDist < 0.65;
          if (core && dNorm > 0.72 && q > 0.62) {
            g.set(wx, y, wz, pickPalette(mithrilGlowPal, clamp(0.45 + q * 0.5, 0, 0.99)), 'emissive_rune');
          } else {
            g.set(wx, y, wz, pickPalette(mithrilPal, clamp(0.28 + (core ? 0.55 : 0.25) + q * 0.2, 0, 0.99)), 'forged_metal');
          }
          continue;
        }

        // Sharp granite fault strata
        const isCleavedEdge = dNorm > 0.84 && cragPlane > 0.10;
        const shadeT = clamp(0.18 + t * 0.58 + cragPlane * 1.1 + (q - 0.5) * 0.18, 0, 0.99);
        g.set(wx, y, wz, pickPalette(isCleavedEdge ? ashlarGranitePal : granitePal, shadeT), isCleavedEdge ? 'ashlar' : 'stone');
      }
    }
  }

  // Secondary shoulder granite boulder welded at +X/-Z flank hosting a rich protruding mithril cluster
  drawTaperedRockBeam(g, [cx + 15, 0, cz + 6], [cx + 12, 26, cz + 2], 12.5, 6.2, (wx, wy, wz, t) => {
    const q = hash2(Math.floor(wx / 2), Math.floor(wy / 3), 1051);
    return pickPalette(granitePal, clamp(0.2 + t * 0.5 + (q - 0.5) * 0.2, 0, 0.99));
  }, 'stone', { scaleX: 1.0, scaleZ: 0.92, minY: 0 });

  // Chunky gleaming forged-mithril ore crystal-nuggets bursting outward from the cleft seam!
  const mithrilNuggets = [
    [[cx - 3, 24, cz + 8], [cx - 8, 39, cz + 22], 3.4, 0.3],
    [[cx + 4, 30, cz + 6], [cx + 13, 44, cz + 17], 3.1, 0.8],
    [[cx + 11, 14, cz + 6], [cx + 22, 25, cz + 17], 2.9, 1.2],
    [[cx - 10, 16, cz + 7], [cx - 21, 27, cz + 16], 2.8, 0.5],
    [[cx - 6, 36, cz - 5], [cx - 14, 52, cz - 14], 2.9, 0.2],
  ];
  for (const [bPt, tPt, rad, rot] of mithrilNuggets) {
    drawCrystalSpire(g, bPt, tPt, rad, {
      sides: 6,
      rot,
      tipStart: 0.62,
      sampleFn: (x, y, z, t, sector, isEdge, isCore) => {
        if (isCore && t > 0.72) {
          return { color: pickPalette(mithrilGlowPal, 0.7), mat: 'emissive_rune' };
        }
        return {
          color: pickPalette(mithrilPal, clamp((sector % 2 === 0 ? 0.26 : 0.62) + (isEdge ? 0.28 : 0), 0, 0.99)),
          mat: 'forged_metal',
        };
      },
    });
  }

  // Jutting angular glacier ice spears exploding around the rear/flank crag!
  const iceSpears = [
    [[cx + 6, 18, cz - 6], [cx + 19, 65, cz - 20], 4.6, 0.35],
    [[cx - 7, 15, cz - 7], [cx - 21, 58, cz - 18], 4.2, 0.9],
    [[cx - 14, 12, cz + 1], [cx - 28, 43, cz - 4], 3.6, 0.6],
    [[cx + 14, 11, cz - 2], [cx + 28, 39, cz - 8], 3.5, 1.3],
    [[cx + 1, 22, cz - 10], [cx + 4, 60, cz - 24], 3.4, 0.1],
    [[cx - 16, 5, cz + 10], [cx - 27, 23, cz + 18], 2.9, 0.45],
    [[cx + 16, 6, cz + 9], [cx + 26, 22, cz + 19], 2.7, 1.05],
  ];
  for (const [bPt, tPt, rad, rot] of iceSpears) {
    drawCrystalSpire(g, bPt, tPt, rad, {
      sides: 6,
      rot,
      tipStart: 0.60,
      sampleFn: (x, y, z, t, sector, isEdge) => ({
        color: pickPalette(icePal, clamp((sector % 2 === 0 ? 0.22 : 0.56) + t * 0.24 + (isEdge ? 0.20 : 0), 0, 0.99)),
        mat: 'ice',
      }),
    });
  }

  // Natural wind-draped alpine snow caps resting strictly on upward-facing granite ledges (y > 6)!
  for (let z = 6; z < dimZ - 6; z += 1) {
    for (let x = 6; x < dimX - 6; x += 1) {
      let topY = -1;
      let topMat = 0;
      for (let y = dimY - 3; y >= 6; y -= 1) {
        const v = g.get(x, y, z);
        if (v !== 0) {
          topY = y;
          topMat = v >>> 24;
          break;
        }
      }
      if (topY < 6) continue;
      const matName = g.materialKeys[topMat - 1];
      if (matName !== 'stone' && matName !== 'ashlar') continue;
      const depth = hash2(Math.floor(x / 3), Math.floor(z / 3), 1087) > 0.32 ? 2 : 1;
      for (let dy = 1; dy <= depth; dy += 1) {
        setSafe(g, x, topY + dy, z, pickPalette(snowPal, dy === depth ? 0.85 : 0.35), 'snow');
      }
    }
  }

  return buildGeoHandle(ID_MITHRIL, g, ctx, {
    subBiomeId: 'alpine_frost_ridge',
  });
}

// ============================================================================
// 5. geo_desert_amber_hoodoo_pillar (~2.6m x 2.6m x 4.4m)
//    Target sub-biome: amber_canyon_badlands
// ============================================================================
export const ID_HOODOO = 'geo_desert_amber_hoodoo_pillar';

export function buildDesertAmberHoodooPillar(ctx = {}) {
  const dimX = 78;
  const dimY = 122;
  const dimZ = 78;
  const cx = 39;
  const cz = 39;
  const matKeys = ['stone', 'ashlar', 'plaster', 'sand', 'glaze'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  // Authentic stratified canyon red-ochre / terracotta / amber / gypsum horizontal bands!
  const strataPalette = [
    0x6e2e1d, // deep iron-oxide rust
    0x983e22, // burnt sienna
    0xb75229, // terracotta canyon red
    0xd37935, // amber ochre
    0xe0a153, // honey sandstone
    0x9e4b2b, // weathered red shale
    0xc96932, // canyon rust-gold
    0xdec69e, // thin pale gypsum seam
    0xb8582d, // red-ochre ledge
    0x7e3721, // dark mudstone notch
  ];
  const capBleachPal = [0xcfa46d, 0xdec08d, 0xe8d3a8, 0xf0e0bc];
  const sandDriftPal = [0xb67a47, 0xc78d55, 0xd49f64, 0xdeae74];
  const amberSeamPal = [0xa84d12, 0xd67c1e, 0xf0a832];

  // Grounded desert wind-rippled ochre sand drift apron
  drawGroundedApron(g, cx, cz, 31, 29, 8, (x, y, z, isTop, edge, radN) => {
    const ripple = Math.sin(Math.floor(x / 3) * 0.65 + Math.floor(z / 4) * 0.35);
    if (y <= 1) return { color: sandDriftPal[0], mat: 'sand' };
    if (isTop && radN > 0.35) {
      return { color: pickPalette(sandDriftPal, clamp(0.45 + ripple * 0.35, 0, 0.99)), mat: 'sand' };
    }
    return { color: strataPalette[clampInt(y % 4, 0, 3)], mat: 'stone' };
  }, { lobeA: 3, lobeB: 6, lobeAmp: 0.14, seed: 127 });

  // Main wind-carved stratified mushroom-rock hoodoo pillar (110 voxels tall = 4.4m!)
  const maxH = 109;
  for (let y = 0; y <= maxH; y += 1) {
    const t = y / maxH;
    // Slight wind-lean giving organic sculpted grace (not a rigid symmetric lathe!)
    const offX = Math.sin(t * Math.PI * 1.15) * 2.2 + (t > 0.65 ? (t - 0.65) * 5.0 : 0);
    const offZ = Math.cos(t * Math.PI * 0.9) * 1.6;

    // Dramatic differential-erosion vertical profile:
    // Broad flared pedestal -> pinched wind-carved neck -> bulging overhanging mushroom cap!
    let baseR;
    if (y <= 22) {
      baseR = 23.0 - (y / 22) * 9.5;
    } else if (y <= 44) {
      baseR = 13.5 - ((y - 22) / 22) * 3.8;
    } else if (y <= 70) {
      const nt = (y - 44) / 26;
      baseR = 9.7 - Math.sin(nt * Math.PI) * 1.7 + (nt > 0.68 ? (nt - 0.68) * 16 : 0);
    } else if (y <= 92) {
      const ct = (y - 70) / 22;
      // Wide dramatic overhanging sandstone mushroom-cap rock!
      baseR = 14.8 + Math.sin(ct * Math.PI * 0.72) * 14.2;
    } else {
      const tt = (y - 92) / (maxH - 92);
      baseR = Math.max(4.0, 27.5 * Math.pow(1 - tt * 0.78, 0.75));
    }

    // Crisp horizontal hard-vs-soft sedimentary ledge ribs (quantized per 3-vox strata bed!)
    const bedIdx = Math.floor(y / 3);
    const bedHardness = [1.0, 0.88, 1.12, 0.92, 1.15, 0.85, 1.06, 1.13, 0.87, 1.08][bedIdx % 10];
    const rBand = baseR * bedHardness;

    // Slightly elongated caprock axis for natural wind-planed canyon look
    const ellipX = y > 68 ? 1.06 : 1.0;
    const ellipZ = y > 68 ? 0.92 : 0.98;
    const ir = Math.ceil(rBand * 1.18 + 3);

    for (let oz = -ir; oz <= ir; oz += 1) {
      for (let ox = -ir; ox <= ir; ox += 1) {
        const ang = Math.atan2(oz, ox);
        const rockShape =
          1.0 +
          Math.sin(ang * 3 + 0.6 + (y > 68 ? 0.9 : 0)) * 0.11 +
          Math.cos(ang * 5 - bedIdx * 0.35) * 0.06;
        // Organic wind-planed rounded caprock summit contour!
        if (y > 99) {
          const capPlane = 104 + (ox / 24) * 3.2 - (oz / 24) * 1.8 + Math.sin(ang * 2 + 0.4) * 1.6 - Math.hypot(ox, oz) * 0.08;
          if (y > Math.round(capPlane)) continue;
        }
        const dNorm = Math.hypot(ox / (rBand * ellipX), oz / (rBand * ellipZ)) / rockShape;
        if (dNorm > 1.0) continue;

        // Vertical joint cracks carved into caprock rim overhang for monumental canyon scale
        if (y >= 72 && y <= 103 && dNorm > 0.86) {
          const joint = Math.abs(Math.sin(ang * 4 + 0.3));
          if (joint < 0.06) continue;
        }

        const wx = Math.round(cx + offX + ox);
        const wz = Math.round(cz + offZ + oz);
        if (!g.inBounds(wx, y, wz)) continue;

        // Exposed amber mineral crystal seams tucked inside waist notch & opposite overhang!
        const isAmberNotch =
          (y >= 50 && y <= 55 && dNorm > 0.82 && ox > 2 && oz > 1 && Math.abs(ang - 0.72) < 0.42) ||
          (y >= 78 && y <= 83 && dNorm > 0.88 && ox < -3 && oz > 0 && Math.abs(ang - 2.35) < 0.36);
        if (isAmberNotch) {
          g.set(wx, y, wz, pickPalette(amberSeamPal, (y - 50) / 5.5), 'glaze');
          continue;
        }

        const strataWave = Math.round(Math.sin(Math.floor(ox / 6) * 0.4 + Math.floor(oz / 6) * 0.35) * 0.8);
        const sIdx = ((Math.floor((y + strataWave) / 3) % strataPalette.length) + strataPalette.length) % strataPalette.length;
        const isCapTop = y >= 98 || (y > 90 && dNorm > 0.78 && oz < 8);
        const isBleachedBand = y >= 95;
        const isHardLedge = bedHardness > 1.06 && dNorm > 0.78;
        const q = hash2(Math.floor((wx + wz) / 4), bedIdx, 1217);

        if (isBleachedBand) {
          g.set(wx, y, wz, pickPalette(capBleachPal, clamp(0.28 + ((y - 95) / 14) * 0.65 + (q - 0.5) * 0.14, 0, 0.99)), isCapTop ? 'plaster' : 'ashlar');
        } else if (isHardLedge) {
          g.set(wx, y, wz, strataPalette[sIdx], 'ashlar');
        } else {
          g.set(wx, y, wz, strataPalette[sIdx], 'stone');
        }
      }
    }
  }

  // Asymmetric smaller companion hoodoo buttress turret welded onto the -X/-Z pedestal skirt
  const subX = cx - 18;
  const subZ = cz - 10;
  for (let y = 0; y <= 46; y += 1) {
    const st = y / 46;
    const sr = y < 28 ? 10.0 - st * 4.5 : (y < 40 ? 6.5 + Math.sin(((y - 28) / 12) * Math.PI) * 3.8 : 7.0 * (1 - (y - 40) / 8));
    const bed = Math.floor(y / 3);
    const ir = Math.ceil(sr + 2);
    for (let oz = -ir; oz <= ir; oz += 1) {
      for (let ox = -ir; ox <= ir; ox += 1) {
        if (Math.hypot(ox, oz) > sr * (1.0 + Math.sin(Math.atan2(oz, ox) * 4) * 0.1)) continue;
        const col = y >= 41 ? pickPalette(capBleachPal, 0.55) : strataPalette[bed % strataPalette.length];
        setSafe(g, subX + ox, y, subZ + oz, col, y >= 41 ? 'plaster' : (bed % 3 === 0 ? 'ashlar' : 'stone'));
      }
    }
  }

  // Small stepped talus sandstone slabs resting on foreground sand apron
  for (const [bx, bz, bh, br] of [[cx + 18, cz + 14, 7, 5.2], [cx + 14, cz - 15, 9, 4.6]]) {
    for (let y = 0; y <= bh; y += 1) {
      const rr = br * (1.0 - (y / bh) * 0.3);
      for (let oz = -Math.ceil(rr); oz <= Math.ceil(rr); oz += 1) {
        for (let ox = -Math.ceil(rr); ox <= Math.ceil(rr); ox += 1) {
          if (Math.hypot(ox, oz) <= rr) {
            setSafe(g, bx + ox, y, bz + oz, strataPalette[(y >> 1) % 5], 'stone');
          }
        }
      }
    }
  }

  return buildGeoHandle(ID_HOODOO, g, ctx, {
    subBiomeId: 'amber_canyon_badlands',
  });
}

// ============================================================================
// 6. geo_coastal_basalt_tidepool_arch (~4.2m x 2.8m x 3.2m)
//    Target sub-biome: coastal_saltmarsh_harbor
//    Strictly dry hexagonal basalt tide-rock shelves (ZERO static water!)
// ============================================================================
export const ID_COASTAL_ARCH = 'geo_coastal_basalt_tidepool_arch';

export function buildCoastalBasaltTidepoolArch(ctx = {}) {
  const dimX = 118;
  const dimY = 92;
  const dimZ = 82;
  const cx = 59;
  const cz = 41;
  const matKeys = ['stone', 'ashlar', 'plaster', 'foliage', 'soil', 'sand'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const wetBasaltPal = [0x181c22, 0x222831, 0x2b323d];
  const seaBasaltPal = [0x2f3744, 0x3d4656, 0x4e596c, 0x616d82];
  const weatheredCapPal = [0x5d6776, 0x707a88, 0x828c99];
  const barnaclePal = [0xd8d3c8, 0xe6e2d8, 0xc7c2b6];
  const kelpPal = [0x4c6122, 0x6d822a, 0x8fa136, 0xa8b343];
  const mossCrownPal = [0x2f6333, 0x457d3b, 0x5f9847, 0x76ab56];
  const siltPal = [0x292d2c, 0x353b38, 0x424a44];
  const shellSandPal = [0xc2baa4, 0xd4ccb6, 0xa89f8b];

  // Grounded low coastal reef & dry tidepool basalt shelf apron under BOTH piers!
  drawGroundedApron(g, cx, cz, 52, 33, 4, (x, y, z, isTop, edge) => {
    const ripple = Math.sin((x - cx) * 0.16 + Math.cos((z - cz) * 0.22) * 1.4);
    if (y <= 1) return { color: wetBasaltPal[0], mat: 'stone' };
    // Smooth dry tidal shell-grit & wet silt bands between pier feet (NO static water!)
    if (isTop && Math.abs(x - cx) < 19 && Math.abs(z - cz) < 15) {
      return ripple > 0.08
        ? { color: pickPalette(shellSandPal, clamp(0.3 + ripple * 0.65, 0, 0.99)), mat: 'sand' }
        : { color: pickPalette(siltPal, clamp(0.35 + Math.abs(ripple) * 0.55, 0, 0.99)), mat: 'soil' };
    }
    return { color: pickPalette(wetBasaltPal, clamp(edge * 0.8, 0, 0.99)), mat: 'stone' };
  }, { lobeA: 2, lobeB: 4, lobeAmp: 0.12, seed: 149 });

  // Painter for hexagonal basalt columns with authentic intertidal vertical zonation!
  const basaltColColor = (wx, wy, wz, t, isTop, isRim) => {
    const q = hash2(Math.floor(wx / 3), Math.floor(wz / 3), 1327);
    if (wy <= 14) {
      return {
        color: pickPalette(wetBasaltPal, clamp(wy / 16 + (isRim ? 0.15 : 0), 0, 0.99)),
        mat: 'stone',
      };
    }
    if (isTop && wy >= 60) {
      return { color: pickPalette(mossCrownPal, clamp(0.25 + q * 0.72, 0, 0.99)), mat: 'foliage' };
    }
    if (isTop && wy > 16) {
      return { color: pickPalette(weatheredCapPal, q), mat: 'ashlar' };
    }
    return {
      color: pickPalette(seaBasaltPal, clamp(0.18 + (wy / 72) * 0.65 + (isRim ? 0.18 : 0), 0, 0.99)),
      mat: isRim && wy > 28 ? 'ashlar' : 'stone',
    };
  };

  // Honeycomb clusters of staggered hexagonal basalt columns forming LEFT & RIGHT arch piers
  const columnDefs = [
    // Left pier towering columns
    [-34, 0, 62, 7.6], [-26, -12, 66, 7.4], [-26, 12, 64, 7.2],
    [-20, -2, 71, 7.8], [-39, -11, 48, 6.8], [-38, 13, 44, 6.6],
    [-46, -2, 30, 6.5], [-43, 18, 22, 5.8], [-32, -21, 34, 6.4],
    [-32, 22, 28, 6.0], [-19, -19, 44, 6.2], [-18, 19, 38, 6.0],
    // Low stepped Giant's Causeway tide-flat benches at left base
    [-49, 10, 14, 5.8], [-48, -14, 16, 6.0], [-22, 27, 15, 5.8], [-22, -27, 17, 5.6],
    // Right pier towering columns
    [34, 0, 60, 7.6], [26, -12, 64, 7.4], [26, 12, 62, 7.2],
    [20, -2, 69, 7.8], [39, -11, 45, 6.8], [38, 13, 42, 6.6],
    [46, 2, 28, 6.5], [43, -18, 21, 5.8], [32, -21, 32, 6.4],
    [32, 22, 26, 6.0], [19, -19, 42, 6.2], [18, 19, 36, 6.0],
    // Low stepped Giant's Causeway tide-flat benches at right base
    [49, -10, 13, 5.8], [48, 14, 15, 6.0], [22, -27, 16, 5.8], [22, 27, 13, 5.6],
  ];

  for (let i = 0; i < columnDefs.length; i += 1) {
    const [dx, dz, h, r] = columnDefs[i];
    drawHexPrism(g, cx + dx, cz + dz, 0, h, r, basaltColColor, 'stone', {
      rot: Math.PI / 6,
    });
  }

  // Sweeping basalt arch bridge vault built from staggered vertical hex-column keystone segments
  // leaving a dramatic clear walk-through sea-arch opening (~1.7m wide x ~1.8m tall)!
  const archSpanX = 30;
  for (let x = cx - archSpanX; x <= cx + archSpanX; x += 1) {
    const nx = (x - cx) / archSpanX; // -1 .. +1
    const archCurve = Math.sqrt(Math.max(0, 1 - nx * nx));
    // Clear underside opening apex at y = 48 (1.92m) with organic stepped column voussoirs!
    const colBucket = Math.floor((x - (cx - archSpanX)) / 7);
    const soffitStep = [0, 2, -1, 3, 2, 3, -1, 2, 0][clampInt(colBucket, 0, 8)];
    const archUnderY = Math.round(14 + archCurve * 34 + (Math.abs(nx) < 0.72 ? soffitStep : 0));
    // Natural stepped crown silhouette peaking around y = 76 (~3.04m + moss = 3.2m!)
    const stepLift = [0, 3, 2, 5, 6, 4, 3, 1, 0][clampInt(colBucket, 0, 8)];
    const archTopY = Math.round(64 + archCurve * 7 + stepLift);
    const halfDepth = Math.round(17 - Math.abs(nx) * 2.5);

    for (let z = cz - halfDepth; z <= cz + halfDepth; z += 1) {
      const nz = (z - cz) / Math.max(1, halfDepth);
      // Slight rounded hex-voussoir overhang on front/rear arch faces
      const hexMod = Math.floor((Math.abs(z - cz) + (colBucket % 2) * 3) / 6);
      const localTop = archTopY - Math.round(nz * nz * 4) + (hexMod % 2 === 0 ? 1 : -1);
      const localBot = archUnderY + (Math.abs(nz) > 0.78 ? 2 : 0);
      if (localTop < localBot) continue;

      for (let y = localBot; y <= localTop; y += 1) {
        if (!g.inBounds(x, y, z)) continue;
        // Clear stepped vertical groove line between adjacent hex arch column ribs
        const isSeam = ((x - (cx - archSpanX)) % 7 === 0) && y < localTop - 1;
        const isTop = y >= localTop - 1;
        const q = hash2(colBucket, Math.floor(z / 5), 1373);
        const shadeT = clamp(0.22 + (y / 76) * 0.58 + (isSeam ? -0.18 : 0) + (q - 0.5) * 0.14, 0, 0.99);
        g.set(x, y, z, pickPalette(isTop ? weatheredCapPal : seaBasaltPal, shadeT), isTop ? 'ashlar' : 'stone');
      }
    }
  }

  // Lush coastal moss & wind-clipped sea-turf crown cap draped across top of arch (y = 66..79)!
  for (let z = cz - 19; z <= cz + 19; z += 1) {
    for (let x = cx - 35; x <= cx + 35; x += 1) {
      let topY = -1;
      for (let y = dimY - 3; y >= 55; y -= 1) {
        if (g.isSolid(x, y, z)) {
          topY = y;
          break;
        }
      }
      if (topY < 58) continue;
      const edgeT = Math.abs(x - cx) / 35;
      const mNoise = hash2(Math.floor(x / 3), Math.floor(z / 3), 1399);
      if (edgeT > 0.88 && mNoise < 0.45) continue;
      const thick = mNoise > 0.55 ? 2 : 1;
      for (let dy = 1; dy <= thick; dy += 1) {
        setSafe(g, x, topY + dy, z, pickPalette(mossCrownPal, clamp(0.28 + dy * 0.25 + mNoise * 0.35, 0, 0.99)), 'foliage');
      }
      // Occasional draped overhang moss edge down the crown lip
      if (mNoise > 0.72 && Math.abs(z - cz) > 13 && topY > 62) {
        setSafe(g, x, topY - 1, z, pickPalette(mossCrownPal, 0.22), 'foliage');
        setSafe(g, x, topY - 2, z, pickPalette(mossCrownPal, 0.15), 'foliage');
      }
    }
  }

  // Cascading golden-green kelp drapes clinging boldly to arch shoulders & lower wave-washed faces!
  const kelpDrapes = [
    [cx - 21, 58, cz + 17, 29, 1],
    [cx - 12, 56, cz + 17, 22, 1],
    [cx + 18, 56, cz + 17, 27, 1],
    [cx + 26, 49, cz + 19, 22, 1],
    [cx - 18, 55, cz - 17, 27, -1],
    [cx + 15, 55, cz - 17, 25, -1],
    [cx - 30, 38, cz + 21, 20, 1],
    [cx + 31, 36, cz - 20, 19, -1],
  ];
  for (let ki = 0; ki < kelpDrapes.length; ki += 1) {
    const [kx0, ky0, kz0, len, faceZ] = kelpDrapes[ki];
    let prevX = kx0;
    let prevZ = kz0;
    for (let dy = 0; dy <= len; dy += 1) {
      const curY = Math.max(2, ky0 - dy);
      // Probe nearest solid basalt face at each row so kelp hugs stepped piers with 0 floating!
      let faceEdgeZ = prevZ;
      for (let probe = 0; probe < 18; probe += 1) {
        const testZ = kz0 - faceZ * probe;
        if (g.isSolid(kx0, curY, testZ)) {
          faceEdgeZ = testZ + faceZ;
          break;
        }
      }
      const sway = Math.round(Math.sin(dy * 0.24 + ki * 1.4) * 1.3);
      const curX = kx0 + sway;
      const xLo = Math.min(prevX, curX);
      const xHi = Math.max(prevX, curX);
      const zLo = Math.min(prevZ, faceEdgeZ);
      const zHi = Math.max(prevZ, faceEdgeZ);
      const col = pickPalette(kelpPal, clamp(0.22 + (dy / len) * 0.68, 0, 0.99));
      for (let bx = xLo; bx <= xHi; bx += 1) {
        for (let bz = zLo; bz <= zHi; bz += 1) {
          setSafe(g, bx, curY, bz, col, 'foliage');
        }
        setSafe(g, bx, curY, faceEdgeZ - faceZ, pickPalette(kelpPal, 0.14), 'foliage');
      }
      if (dy < len - 2) {
        setSafe(g, curX + 1, curY, faceEdgeZ, pickPalette(kelpPal, 0.62), 'foliage');
      }
      prevX = curX;
      prevZ = faceEdgeZ;
    }
  }

  // Pale calcified barnacle clusters encrusted densely around the intertidal pier zone (y = 3..18)!
  for (let y = 3; y <= 18; y += 1) {
    for (let z = 6; z < dimZ - 6; z += 1) {
      for (let x = 6; x < dimX - 6; x += 1) {
        if (!g.isSolid(x, y, z)) continue;
        // Must sit on an exposed outer basalt face overlooking air
        const matKey = g.materialKeys[(g.get(x, y, z) >>> 24) - 1];
        if (matKey !== 'stone' && matKey !== 'ashlar') continue;
        const nX = !g.isSolid(x + 1, y, z) ? 1 : (!g.isSolid(x - 1, y, z) ? -1 : 0);
        const nZ = !g.isSolid(x, y, z + 1) ? 1 : (!g.isSolid(x, y, z - 1) ? -1 : 0);
        if (nX === 0 && nZ === 0) continue;
        const cluster = hash2(Math.floor(x / 3) + Math.floor(y / 3) * 7, Math.floor(z / 3), 1427);
        const density = y <= 12 ? 0.66 : 0.78;
        if (cluster > density && hash2(x, y * 3 + z, 1451) > 0.35) {
          setSafe(g, x, y, z, pickPalette(barnaclePal, clamp((cluster - 0.5) * 1.9, 0, 0.99)), 'plaster');
          // Strictly 6-connected raised 1-vox calcified nodule (never diagonal corner air!)
          if (hash2(x * 3, z, 1471 + y) > 0.62) {
            if (nX !== 0) {
              setSafe(g, x + nX, y, z, barnaclePal[1], 'plaster');
            } else if (nZ !== 0) {
              setSafe(g, x, y, z + nZ, barnaclePal[1], 'plaster');
            }
          }
        }
      }
    }
  }

  return buildGeoHandle(ID_COASTAL_ARCH, g, ctx, {
    subBiomeId: 'coastal_saltmarsh_harbor',
  });
}
