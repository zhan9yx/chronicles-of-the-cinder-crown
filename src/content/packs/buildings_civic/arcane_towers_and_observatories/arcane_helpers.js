/**
 * @file src/content/packs/buildings_civic/arcane_towers_and_observatories/arcane_helpers.js
 * Shared pure-data micro-voxel sculpting & handle-finalization helpers for
 * `pack_arcane_towers_and_observatories` (VS = 0.05m).
 *
 * Zero external imports, zero smooth primitives, explicit semantic material tags only.
 */

import { buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hash2(x, z, seed = 53) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 89) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Normalized hexagonal distance (flat edges facing +/-Z so entrance bays sit square-on).
 */
export function hexNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.8660254 + az * 0.5) / radius;
}

/**
 * Normalized octagonal distance (flat edges along cardinal +/-X and +/-Z axes).
 */
export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / radius;
}

/**
 * Draw a strictly 6-connected line with optional spherical brush radius so
 * spires, chains, vines, braces, telescope tubes, and coils never break into
 * diagonal islands at LOD0 or LOD1.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.85) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.15) {
      if (g.inBounds(px, py, pz)) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
        g.set(px, py, pz, col, matKey);
      }
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) {
      ix += Math.sign(nx - ix);
      stamp(ix, iy, iz);
    }
    while (iy !== ny) {
      iy += Math.sign(ny - iy);
      stamp(ix, iy, iz);
    }
    while (iz !== nz) {
      iz += Math.sign(nz - iz);
      stamp(ix, iy, iz);
    }
  }
}

/**
 * Draw a solid 2-vox-minimum thick 6-connected prism stroke along a 3D segment
 * so slender architectural ribs and cables survive 2x2x2 LOD1 pooling intact.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, spanX = 1, spanY = 1, spanZ = 1) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    for (let dy = 0; dy <= spanY; dy += 1) {
      for (let dz = 0; dz <= spanZ; dz += 1) {
        for (let dx = 0; dx <= spanX; dx += 1) {
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) {
      ix += Math.sign(nx - ix);
      stamp(ix, iy, iz);
    }
    while (iy !== ny) {
      iy += Math.sign(ny - iy);
      stamp(ix, iy, iz);
    }
    while (iz !== nz) {
      iz += Math.sign(nz - iz);
      stamp(ix, iy, iz);
    }
  }
}

/**
 * Draw a radial cluster of arching woodland ferns grounded solidly onto (bx, by, bz).
 */
export function drawFernTuft(g, bx, by, bz, fernCol, count = 6, len = 6) {
  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2 + hash2(bx, bz, 19 + i) * 0.42;
    const ex = bx + Math.cos(ang) * len;
    const ez = bz + Math.sin(ang) * len;
    const mx = bx + Math.cos(ang) * (len * 0.55);
    const mz = bz + Math.sin(ang) * (len * 0.55);
    const my = by + 3 + (i % 2) * 2;
    drawLine6(g, bx, by, bz, mx, my, mz, fernCol, 'foliage', 1.15);
    drawLine6(g, mx, my, mz, ex, by + 1 + (i % 2), ez, fernCol, 'foliage', 1.05);
  }
  g.ellipsoid(bx, by, bz, 2.5, 1.5, 2.5, fernCol, 'foliage');
}

/**
 * Sculpt a luminous faceted hexagonal crystal spire with beveled facet banding
 * from (bx, y0, bz) to tip at (bx + tiltX, y1, bz + tiltZ), minimum 2-vox core
 * near the apex so LOD1 pooling preserves the crystal crown cleanly.
 */
export function drawCrystalSpire(g, opts) {
  const {
    cx,
    cz,
    y0,
    y1,
    baseRadius = 6.0,
    midRadius = 8.0,
    tipRadius = 1.2,
    shoulderT = 0.72,
    tiltX = 0,
    tiltZ = 0,
    deepHex = 0x0b7365,
    midHex = 0x20e0a8,
    highHex = 0xabfff2,
    matKey = 'emissive_rune',
    rotOffset = 0,
  } = opts;
  const h = Math.max(1, y1 - y0);
  const cosR = Math.cos(rotOffset);
  const sinR = Math.sin(rotOffset);
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    const t = clamp((y - y0) / h, 0, 1);
    let rad;
    if (t < 0.22) {
      rad = baseRadius + (midRadius - baseRadius) * (t / 0.22);
    } else if (t < shoulderT) {
      rad = midRadius * (1.0 - (t - 0.22) * 0.08);
    } else {
      const k = (t - shoulderT) / Math.max(0.001, 1 - shoulderT);
      rad = midRadius * 0.96 * (1 - k) + tipRadius * k;
    }
    const sx = cx + tiltX * t;
    const sz = cz + tiltZ * t;
    const rCeil = Math.ceil(rad + 1);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const rx = dx * cosR - dz * sinR;
        const rz = dx * sinR + dz * cosR;
        if (hexNorm(rx, rz, rad) > 1.0) continue;
        const px = Math.round(sx + dx);
        const py = y;
        const pz = Math.round(sz + dz);
        if (!g.inBounds(px, py, pz)) continue;
        const ang = Math.atan2(rz, rx);
        const rawFacetPos = ((ang + Math.PI) / (Math.PI / 3));
        const facet = Math.floor(rawFacetPos) % 6;
        const facetFrac = rawFacetPos - Math.floor(rawFacetPos);
        const normH = hexNorm(rx, rz, rad);
        const isOuterRidge = normH > 0.87 && (facetFrac < 0.14 || facetFrac > 0.86);
        const isOuterBevel = normH > 0.84;
        let col = facet % 3 === 0
          ? midHex
          : facet % 3 === 1
            ? lerpColorHex(deepHex, midHex, 0.42)
            : lerpColorHex(midHex, highHex, 0.34);
        if (t > shoulderT) {
          col = lerpColorHex(col, highHex, 0.25 + (t - shoulderT) * 1.15);
        } else if (t < 0.20) {
          col = lerpColorHex(deepHex, col, 0.25 + t * 3.5);
        }
        if (isOuterRidge) {
          col = (facet % 2 === 0) ? lerpColorHex(col, highHex, 0.55) : shadeColorHex(deepHex, 0.72);
        } else if (isOuterBevel && facet % 2 === 1) {
          col = shadeColorHex(col, 0.84);
        }
        if (t > 0.90) {
          col = lerpColorHex(col, highHex, 0.55);
        }
        g.set(px, py, pz, col, matKey);
      }
    }
  }
}

/**
 * Measure exact occupied voxel bounding box inside a VoxelCraftGrid.
 */
export function measureOccupied(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, minY, minZ, maxX, maxY, maxZ };
}

/**
 * Ground-pin cardinal footprint toes (2 vox thick on even-aligned pairs so LOD1
 * preserves exact horizontal footprint bounds and minY === 0).
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Build a finalized arcane building handle with strict pruning diagnostics,
 * inspectGrid hook, walkable SurfaceSpan metadata, and dry fluidContainer metadata.
 */
export function finishArcaneHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const pruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let prunedCount = pruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    const prunedLod = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
    prunedCount = prunedLod;
    if (typeof ctx?.inspectGrid === 'function') {
      ctx.inspectGrid(g, 'root');
    }
    const handle = buildCraftAssetHandle(entryId, g, {
      lodLevel,
      aoStrength: meta.aoStrength ?? 1.0,
      heightGroundShade: meta.heightGroundShade ?? 0.11,
      pivotOrigin: 'feet_bottom_center',
    });
    return attachArcaneMeta(handle, entryId, prunedCount, meta);
  }

  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: meta.aoStrength ?? 1.0,
    heightGroundShade: meta.heightGroundShade ?? 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  return attachArcaneMeta(handle, entryId, prunedCount, meta);
}

function attachArcaneMeta(handle, entryId, prunedCount, meta) {
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.forbidStaticWater = true;
  if (meta.fluidContainers) {
    handle.fluidContainers = meta.fluidContainers;
  }
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.forbidStaticWater = true;
      if (meta.fluidContainers) {
        handle.object3D.userData.fluidContainers = meta.fluidContainers;
      }
    }
  }
  return handle;
}
