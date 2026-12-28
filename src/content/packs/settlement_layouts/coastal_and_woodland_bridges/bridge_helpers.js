/**
 * @file src/content/packs/settlement_layouts/coastal_and_woodland_bridges/bridge_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_coastal_and_woodland_bridges` (VS = 0.05m).
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback untagged slots, zero spaced middots, zero Unicode emoji.
 */

import {
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function hash2(x, z, seed = 101) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 157) {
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
 * Strictly 6-connected line with spherical brush radius so slender cables,
 * trusses, rafters, lantern chains, and braided roots survive LOD1 pooling.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.9) {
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
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Draw a solid thick 6-connected prism stroke (`sizeX+1 x sizeY+1 x sizeZ+1` minimum thickness)
 * so bolted diagonal trusses and suspension cables stay >= 2 vox thick at LOD0 and LOD1.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, sizeX = 1, sizeY = 1, sizeZ = 1) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    for (let dy = 0; dy <= sizeY; dy += 1) {
      for (let dz = 0; dz <= sizeZ; dz += 1) {
        for (let dx = 0; dx <= sizeX; dx += 1) {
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
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Draw a 6-connected tapered curved polyline across control points.
 */
export function drawPolylineTapered6(g, pts, radii, colorOrFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const r0 = radii[i];
    const r1 = radii[i + 1];
    const segLen = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])));
    const steps = Math.max(2, segLen);
    let prev = p0;
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const cur = [
        p0[0] + (p1[0] - p0[0]) * t,
        p0[1] + (p1[1] - p0[1]) * t,
        p0[2] + (p1[2] - p0[2]) * t,
      ];
      const rad = r0 + (r1 - r0) * t;
      drawLine6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], colorOrFn, matKey, rad);
      prev = cur;
    }
  }
}

/**
 * Ground-pin cardinal 2-vox-thick footprint anchors so both LOD0 and LOD1
 * lock exact W x D bounds with minY === 0 and 0.00% bounds drift.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 3, xMin + 1, 1, cz + 2, colFn, matKey);
  g.box(xMax - 1, 0, cz - 3, xMax, 1, cz + 2, colFn, matKey);
  g.box(cx - 3, 0, zMin, cx + 2, 1, zMin + 1, colFn, matKey);
  g.box(cx - 3, 0, zMax - 1, cx + 2, 1, zMax, colFn, matKey);
}

/**
 * Probe raw-grid unobstructed walkthrough clearance along the bridge's X deck corridor.
 * Supports either flat `floorYVox` or arched `deckTopAtDx(dx)` function.
 */
export function measureDeckClearance(g, probe) {
  const cx = Math.floor(g.dimX / 2);
  const cz = Math.floor(g.dimZ / 2);
  let blocked = 0;
  let firstBlocked = null;
  for (let dx = probe.xMinOff; dx <= probe.xMaxOff; dx += 1) {
    const floorY = typeof probe.deckTopAtDx === 'function' ? probe.deckTopAtDx(dx) : probe.floorYVox;
    const y0 = floorY + 1;
    const y1 = floorY + probe.minClearHeightVox;
    for (let z = cz + probe.zMinOff; z <= cz + probe.zMaxOff; z += 1) {
      for (let y = y0; y <= y1; y += 1) {
        if (g.get(cx + dx, y, z) !== 0) {
          blocked += 1;
          if (!firstBlocked) {
            firstBlocked = { dx, y, dz: z - cz, floorY };
          }
        }
      }
    }
  }
  return {
    blocked,
    firstBlocked,
    clearWidthM: +((probe.zMaxOff - probe.zMinOff + 1) * g.voxelSizeMeters).toFixed(4),
    clearHeightM: +(probe.minClearHeightVox * g.voxelSizeMeters).toFixed(4),
  };
}

/**
 * Finalize a regional bridge handle while verifying rawPruned at both LOD0 and LOD1,
 * attaching walkable SurfaceSpans, craftTier, and forbidStaticWater.
 */
export function finishBridgeHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let rawPrunedLod = rawPruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    rawPrunedLod = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
  }

  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }

  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: meta.aoStrength ?? 1.0,
    heightGroundShade: meta.heightGroundShade ?? 0.13,
    pivotOrigin: 'feet_bottom_center',
  });

  const prunedCount = lodLevel > 0 ? rawPrunedLod : rawPruned0;
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.rawPrunedLod0 = rawPruned0;
  handle.rawPrunedLod1 = lodLevel === 1 ? rawPrunedLod : undefined;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.forbidStaticWater = true;

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.rawPruned = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }

  return handle;
}

export { lerpColorHex, shadeColorHex };
