/**
 * @file src/content/packs/subterranean/deepwell_citadel_architecture/deepwell_helpers.js
 * Pure-data micro-voxel sculpting and handle-finalization helpers shared by
 * `pack_deepwell_citadel_architecture` (VS = 0.05m, 20 voxels per meter).
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte keys, zero spaced middots, zero emoji.
 */

import { buildCraftAssetHandle, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hash2(x, z, seed = 41) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 73) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function insideChamfer(dx, dz, hx, hz, cut) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= hx && az <= hz && (ax + az) <= (hx + hz - cut);
}

/**
 * Draw a strictly 6-connected line with optional spherical brush radius so
 * ribs, chains, hoist cables, hanging bells, and web lacing never detach into
 * diagonal floating islands at LOD0 or 2x2x2 LOD1 pooling.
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
 * Draw a solid 6-connected rectangular prism stroke (default 2x2x2 minimum)
 * so structural braces, ribs, and hoist timbers survive LOD1 pooling intact.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, halfW = 1, halfH = 1, halfD = 1) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    for (let dy = -Math.floor(halfH * 0.5); dy <= Math.ceil(halfH * 0.5); dy += 1) {
      for (let dz = -Math.floor(halfD * 0.5); dz <= Math.ceil(halfD * 0.5); dz += 1) {
        for (let dx = -Math.floor(halfW * 0.5); dx <= Math.ceil(halfW * 0.5); dx += 1) {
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
 * Draw a multi-segment quadratic Bezier curve using strictly 6-connected radius strokes.
 */
export function drawBezier6(g, p0, p1, p2, colorOrFn, matKey, radius = 1.0, steps = 24) {
  let px = p0[0];
  let py = p0[1];
  let pz = p0[2];
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const nz = u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2];
    const r = typeof radius === 'function' ? radius(t) : radius;
    drawLine6(g, px, py, pz, nx, ny, nz, colorOrFn, matKey, r);
    px = nx;
    py = ny;
    pz = nz;
  }
}

/**
 * Sculpt a faceted glowing crystal prism (outer translucent glass facets + inner emissive_rune core).
 * Ensures a >= 2-vox core so LOD1 retains luminous saturation without collapsing.
 */
export function drawCrystalSpire(g, cx, yBase, cz, height, maxRad, glassFn, glowLowHex, glowHighHex, maxY, baseMat = 'forged_metal', socketFn = null) {
  const topY = Math.min(maxY, yBase + height);
  const span = Math.max(1, topY - yBase);
  if (socketFn) {
    const sr = Math.ceil(maxRad) + 1;
    for (let dz = -sr; dz <= sr; dz += 1) {
      for (let dx = -sr; dx <= sr; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > sr + 1) continue;
        if (g.inBounds(cx + dx, yBase, cz + dz)) {
          g.set(cx + dx, yBase, cz + dz, socketFn(cx + dx, yBase, cz + dz), baseMat);
        }
        if (g.inBounds(cx + dx, yBase + 1, cz + dz) && Math.abs(dx) + Math.abs(dz) <= sr) {
          g.set(cx + dx, yBase + 1, cz + dz, socketFn(cx + dx, yBase + 1, cz + dz), baseMat);
        }
      }
    }
  }
  const midY = yBase + Math.round(span * 0.38);
  for (let y = yBase + (socketFn ? 2 : 0); y <= topY; y += 1) {
    const t = (y - yBase) / span;
    let rOuter;
    if (y <= midY) {
      const f = (y - yBase) / Math.max(1, midY - yBase);
      rOuter = Math.max(1.2, maxRad * (0.72 + 0.28 * f));
    } else {
      const f = (y - midY) / Math.max(1, topY - midY);
      rOuter = Math.max(0.85, maxRad * (1 - f * 0.86));
    }
    const ir = Math.ceil(rOuter);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dOct = Math.max(Math.abs(dx), Math.abs(dz)) * 0.72 + (Math.abs(dx) + Math.abs(dz)) * 0.42;
        if (dOct > rOuter + 0.45) continue;
        const wx = cx + dx;
        const wz = cz + dz;
        if (!g.inBounds(wx, y, wz)) continue;
        const isTip = y >= topY - 2;
        const isCore = dOct <= Math.max(1.05, rOuter - 0.95) || isTip;
        if (isCore) {
          const glowCol = lerpColorHex(glowLowHex, glowHighHex, clamp(t * 1.15, 0, 1));
          g.set(wx, y, wz, glowCol, 'emissive_rune');
        } else {
          g.set(wx, y, wz, glassFn(wx, y, wz), 'glass');
        }
      }
    }
  }
}

/**
 * Measure exact occupied voxel bounds inside a VoxelCraftGrid.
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
 * Pin cardinal footprint toes (2 voxels thick so LOD1 pooling preserves exact bounds & minY=0).
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 2, colorFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 2, colorFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 2, 1, zMin + 3, colorFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 2, 1, zMax, colorFn, matKey);
}

/**
 * Finalize a subterranean citadel architectural building handle with explicit
 * pruning verification on both LOD0 and LOD1, walkable SurfaceSpan metadata,
 * and strict dry-shell metadata.
 */
export function finishBuildingHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let rawPruned = rawPruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    rawPruned = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
  }

  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }

  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: meta.aoStrength ?? 1.0,
    heightGroundShade: meta.heightGroundShade ?? 0.14,
    pivotOrigin: 'feet_bottom_center',
  });

  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = rawPruned;
  handle.rawPruned = rawPruned;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.forbidStaticWater = true;
  handle.fluidContainers = meta.fluidContainers || Object.freeze([]);
  if (meta.buildingMeta) {
    handle.buildingMeta = meta.buildingMeta;
  }

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = rawPruned;
      handle.object3D.userData.rawPruned = rawPruned;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.forbidStaticWater = true;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      if (meta.buildingMeta) {
        handle.object3D.userData.buildingMeta = meta.buildingMeta;
      }
    }
  }
  return handle;
}
