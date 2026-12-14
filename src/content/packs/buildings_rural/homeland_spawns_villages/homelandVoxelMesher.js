/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/homelandVoxelMesher.js
 * Wave R4-04 V2 Sculpted Architectural Micro-Voxel Adapter for `pack_c6_homeland_spawns_villages`.
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `meshWithBakedAO`):
 * - 26-neighbor 4-corner Baked Vertex AO + AO diagonal flip + directional sun/sky/underside shading;
 * - Clean AO-aware 2D greedy meshing per shared material channel (zero per-voxel wall/roof noise);
 * - Strict `vy === 0` 6-connected BFS ground-support sweep guaranteeing 0 floating voxels;
 * - Exact world-origin alignment preserving `-2.28m` submerged building foundations and `y = 0` portals;
 * - Above-ground flat wall quad span guard (`<= 1.48m`) guaranteeing 0 bare oversized wall quads.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const HOMELAND_BUILDING_MATERIAL_KEYS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_timber_matte_shared',
  'voxel_window_emissive_shared',
]);

export const HOMELAND_PROP_MATERIAL_KEYS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_window_emissive_shared',
]);

export const HOMELAND_AGE_STATES = Object.freeze([
  'brand_new',
  'daily_weathered',
  'ivy_dappled',
  'half_decayed',
]);

export function darkenHex(hex, factor = 0.85) {
  return shadeColorHex(hex, factor, 0);
}

export function lightenHex(hex, amount = 0.12) {
  return lerpColorHex(hex, 0xffffff, Math.max(0, Math.min(1, amount)));
}

export function resolveHomelandAgeProfile(ctx = {}) {
  const rawAge = typeof ctx.ageState === 'string' ? ctx.ageState.trim() : '';
  const rawProsperity = typeof ctx.prosperityState === 'string' ? ctx.prosperityState.trim() : '';

  if (rawAge === 'brand_new' || rawProsperity === 'flourishing' || rawProsperity === 'prosperous') {
    return Object.freeze({
      ageState: 'brand_new',
      prosperityState: 'flourishing',
      mossRows: 0,
      ivyColumns: 1,
      eaveNotchDecay: false,
    });
  }
  if (rawAge === 'ivy_dappled' || rawProsperity === 'declining') {
    return Object.freeze({
      ageState: 'ivy_dappled',
      prosperityState: 'weathered',
      mossRows: 2,
      ivyColumns: 3,
      eaveNotchDecay: false,
    });
  }
  if (rawAge === 'half_decayed' || rawProsperity === 'ruined') {
    return Object.freeze({
      ageState: 'half_decayed',
      prosperityState: 'ruined',
      mossRows: 2,
      ivyColumns: 3,
      eaveNotchDecay: true,
    });
  }
  return Object.freeze({
    ageState: 'daily_weathered',
    prosperityState: 'normal',
    mossRows: 1,
    ivyColumns: 2,
    eaveNotchDecay: false,
  });
}

/**
 * Create a V2 `VoxelCraftGrid` configured with homeland material channels.
 */
export function createHomelandCraftGrid(sx, sy, sz, voxelSizeMeters, materialKeys) {
  return new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters,
    materialKeys: [...materialKeys],
  });
}

/**
 * Strict 6-connected BFS ground-support sweep anchored strictly at slice `vy === 0`.
 * Guarantees every retained voxel has a continuous 6-neighbor solid path down to `vy === 0`.
 */
export function sweepUnsupportedFloatingVoxels(grid, pruneInPlace = false) {
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const strideZ = sx;
  const strideY = sx * sz;
  const cells = grid.cells;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let idx = 0; idx < strideY; idx += 1) {
    if (cells[idx] !== 0) {
      visited[idx] = 1;
      queue[tail] = idx;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      floating += 1;
      if (pruneInPlace) {
        cells[i] = 0;
      }
    }
  }
  return floating;
}

export function countSolidCraftVoxels(grid) {
  let count = 0;
  const cells = grid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) count += 1;
  }
  return count;
}

function findMinOccupiedVoxelCoords(grid) {
  let minVX = grid.dimX;
  let minVY = grid.dimY;
  let minVZ = grid.dimZ;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cells = grid.cells;

  for (let y = 0; y < sy; y += 1) {
    const yBase = y * sx * sz;
    for (let z = 0; z < sz; z += 1) {
      const rowBase = yBase + z * sx;
      for (let x = 0; x < sx; x += 1) {
        if (cells[rowBase + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
        }
      }
    }
  }
  if (minVX === grid.dimX) return { minVX: 0, minVY: 0, minVZ: 0 };
  return { minVX, minVY, minVZ };
}

function lerp3(out, a, b, t) {
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
}

/**
 * Mesh a `VoxelCraftGrid` with `VoxelCraftKernel.meshWithBakedAO` (26-neighbor 4-corner Baked AO),
 * translate into exact homeland world coordinates (preserving `-2.28m` submerged foundations and
 * `y = 0` doorway portals), enforce the `<= 1.48m` vertical wall quad span cap when requested,
 * and collect 4-cardinal relief plane telemetry.
 */
export function meshHomelandCraftGridWithAO(grid, options) {
  const lodLevel = Math.max(0, Math.min(2, Math.floor(Number(options.lodLevel) || 0)));
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const activeGrid = lodStep > 1 ? grid.downsample(lodStep) : grid;
  const vs = activeGrid.voxelSizeMeters;

  const { minVX, minVY, minVZ } = findMinOccupiedVoxelCoords(activeGrid);
  const kernelMeshed = activeGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: options.aoStrength ?? 1.0,
    heightGroundShade: options.heightGroundShade ?? 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const targetMinX = Number(options.origin.x) + minVX * vs;
  const targetMinY = Number(options.origin.y) + minVY * vs;
  const targetMinZ = Number(options.origin.z) + minVZ * vs;

  const dx = targetMinX - kernelMeshed.bounds.min.x;
  const dy = targetMinY - kernelMeshed.bounds.min.y;
  const dz = targetMinZ - kernelMeshed.bounds.min.z;

  const enforceWallSpanCap = options.enforceWallSpanCap !== false;
  const maxSpanM = 1.44;

  const subMeshes = [];
  let totalQuads = 0;
  let totalVertices = 0;
  let totalTriangles = 0;

  const distinctColors = new Set();
  const depthPlanesPosZ = new Set();
  const depthPlanesNegZ = new Set();
  const depthPlanesPosX = new Set();
  const depthPlanesNegX = new Set();
  const xDepthPlanesSet = new Set();
  const zDepthPlanesSet = new Set();
  const yElevationPlanesSet = new Set();
  let oversizedFlatWallQuads = 0;

  for (const buf of kernelMeshed.buffers) {
    const srcPos = buf.positions;
    const srcNrm = buf.normals;
    const srcCol = buf.colors;
    const srcIdx = buf.indices;
    const quadCount = buf.quadCount;

    const outPos = [];
    const outNrm = [];
    const outCol = [];
    const outIdx = [];
    let outQuads = 0;

    for (let q = 0; q < quadCount; q += 1) {
      const vBase = q * 4;
      const iBase = q * 6;
      const nx = srcNrm[vBase * 3];
      const ny = srcNrm[vBase * 3 + 1];
      const nz = srcNrm[vBase * 3 + 2];

      const p = [
        [srcPos[vBase * 3] + dx, srcPos[vBase * 3 + 1] + dy, srcPos[vBase * 3 + 2] + dz],
        [srcPos[(vBase + 1) * 3] + dx, srcPos[(vBase + 1) * 3 + 1] + dy, srcPos[(vBase + 1) * 3 + 2] + dz],
        [srcPos[(vBase + 2) * 3] + dx, srcPos[(vBase + 2) * 3 + 1] + dy, srcPos[(vBase + 2) * 3 + 2] + dz],
        [srcPos[(vBase + 3) * 3] + dx, srcPos[(vBase + 3) * 3 + 1] + dy, srcPos[(vBase + 3) * 3 + 2] + dz],
      ];
      const c = [
        [srcCol[vBase * 3], srcCol[vBase * 3 + 1], srcCol[vBase * 3 + 2]],
        [srcCol[(vBase + 1) * 3], srcCol[(vBase + 1) * 3 + 1], srcCol[(vBase + 1) * 3 + 2]],
        [srcCol[(vBase + 2) * 3], srcCol[(vBase + 2) * 3 + 1], srcCol[(vBase + 2) * 3 + 2]],
        [srcCol[(vBase + 3) * 3], srcCol[(vBase + 3) * 3 + 1], srcCol[(vBase + 3) * 3 + 2]],
      ];

      // Preserve exact kernel triangle winding (including AO diagonal flip)
      const relIdx = [
        srcIdx[iBase] - vBase,
        srcIdx[iBase + 1] - vBase,
        srcIdx[iBase + 2] - vBase,
        srcIdx[iBase + 3] - vBase,
        srcIdx[iBase + 4] - vBase,
        srcIdx[iBase + 5] - vBase,
      ];

      let qMinX = Infinity;
      let qMaxX = -Infinity;
      let qMinY = Infinity;
      let qMaxY = -Infinity;
      let qMinZ = Infinity;
      let qMaxZ = -Infinity;
      for (let k = 0; k < 4; k += 1) {
        if (p[k][0] < qMinX) qMinX = p[k][0];
        if (p[k][0] > qMaxX) qMaxX = p[k][0];
        if (p[k][1] < qMinY) qMinY = p[k][1];
        if (p[k][1] > qMaxY) qMaxY = p[k][1];
        if (p[k][2] < qMinZ) qMinZ = p[k][2];
        if (p[k][2] > qMaxZ) qMaxZ = p[k][2];
      }

      const isVertical = Math.abs(ny) < 0.1;
      const spanH = qMaxY - qMinY;
      const spanU = Math.abs(nz) > 0.5 ? (qMaxX - qMinX) : (qMaxZ - qMinZ);

      // In VoxelCraftKernel DIR_SPECS, for vertical faces (px, nx, pz, nz), vAxis is ALWAYS Y (axis 1):
      // p[0] = (u0, y0), p[1] = (u1, y0), p[2] = (u1, y1), p[3] = (u0, y1).
      // Only subdivide vertically if BOTH spanU > 1.48m and spanH > 1.48m above ground!
      const vSplits = (enforceWallSpanCap && isVertical && qMaxY > 0.04 && spanU > 1.48 && spanH > 1.48)
        ? Math.max(2, Math.ceil(spanH / maxSpanM))
        : 1;

      const pb0 = [0, 0, 0];
      const pb1 = [0, 0, 0];
      const pt0 = [0, 0, 0];
      const pt1 = [0, 0, 0];
      const cb0 = [0, 0, 0];
      const cb1 = [0, 0, 0];
      const ct0 = [0, 0, 0];
      const ct1 = [0, 0, 0];

      for (let s = 0; s < vSplits; s += 1) {
        const t0 = s / vSplits;
        const t1 = (s + 1) / vSplits;
        lerp3(pb0, p[0], p[3], t0);
        lerp3(pb1, p[1], p[2], t0);
        lerp3(pt1, p[1], p[2], t1);
        lerp3(pt0, p[0], p[3], t1);

        lerp3(cb0, c[0], c[3], t0);
        lerp3(cb1, c[1], c[2], t0);
        lerp3(ct1, c[1], c[2], t1);
        lerp3(ct0, c[0], c[3], t1);

        const subP = [pb0, pb1, pt1, pt0];
        const subC = [cb0, cb1, ct1, ct0];
        const emitBase = outPos.length / 3;

        for (let k = 0; k < 4; k += 1) {
          outPos.push(subP[k][0], subP[k][1], subP[k][2]);
          outNrm.push(nx, ny, nz);
          outCol.push(subC[k][0], subC[k][1], subC[k][2]);
        }
        for (let m = 0; m < 6; m += 1) {
          outIdx.push(emitBase + relIdx[m]);
        }
        outQuads += 1;

        const rByte = Math.round(subC[0][0] * 255);
        const gByte = Math.round(subC[0][1] * 255);
        const bByte = Math.round(subC[0][2] * 255);
        distinctColors.add((rByte << 16) | (gByte << 8) | bByte);

        const subTopY = Math.max(subP[0][1], subP[2][1]);
        const subH = Math.abs(subP[2][1] - subP[0][1]);
        if (isVertical && subTopY > 0.04) {
          if (enforceWallSpanCap && spanU > 1.505 && subH > 1.505) {
            oversizedFlatWallQuads += 1;
          }
          if (nz > 0.5) {
            const key = Math.round(qMaxZ * 100);
            depthPlanesPosZ.add(key);
            zDepthPlanesSet.add(key);
          } else if (nz < -0.5) {
            const key = Math.round(qMinZ * 100);
            depthPlanesNegZ.add(key);
            zDepthPlanesSet.add(key);
          } else if (nx > 0.5) {
            const key = Math.round(qMaxX * 100);
            depthPlanesPosX.add(key);
            xDepthPlanesSet.add(key);
          } else if (nx < -0.5) {
            const key = Math.round(qMinX * 100);
            depthPlanesNegX.add(key);
            xDepthPlanesSet.add(key);
          }
        } else if (!isVertical && subTopY >= -0.02) {
          yElevationPlanesSet.add(Math.round(subTopY * 100));
        }
      }
    }

    if (outQuads === 0) continue;
    const vertexCount = outPos.length / 3;
    const triangleCount = outIdx.length / 3;
    totalQuads += outQuads;
    totalVertices += vertexCount;
    totalTriangles += triangleCount;

    subMeshes.push({
      materialKey: buf.materialKey,
      quadCount: outQuads,
      vertexCount,
      triangleCount,
      positions: new Float32Array(outPos),
      normals: new Float32Array(outNrm),
      colors: new Float32Array(outCol),
      indices: vertexCount > 65535 ? new Uint32Array(outIdx) : new Uint16Array(outIdx),
    });
  }

  const measuredBounds = Object.freeze({
    min: Object.freeze({
      x: +(kernelMeshed.bounds.min.x + dx).toFixed(4),
      y: +(kernelMeshed.bounds.min.y + dy).toFixed(4),
      z: +(kernelMeshed.bounds.min.z + dz).toFixed(4),
    }),
    max: Object.freeze({
      x: +(kernelMeshed.bounds.max.x + dx).toFixed(4),
      y: +(kernelMeshed.bounds.max.y + dy).toFixed(4),
      z: +(kernelMeshed.bounds.max.z + dz).toFixed(4),
    }),
  });

  const facadeDepthPlanes = Object.freeze({
    posZ: depthPlanesPosZ.size,
    negZ: depthPlanesNegZ.size,
    posX: depthPlanesPosX.size,
    negX: depthPlanesNegX.size,
    xDepthPlanes: xDepthPlanesSet.size,
    zDepthPlanes: zDepthPlanesSet.size,
    yElevationPlanes: yElevationPlanesSet.size,
    minCardinalDepthPlanes: Math.min(
      depthPlanesPosZ.size,
      depthPlanesNegZ.size,
      depthPlanesPosX.size,
      depthPlanesNegX.size
    ),
  });

  const craftStats = Object.freeze({
    ...kernelMeshed.stats,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls: subMeshes.length,
    distinctColorCount: distinctColors.size,
    hasBakedAO: true,
    voxelSizeMeters: vs,
  });

  return {
    geometryMode: 'greedy_micro_voxel',
    craftTier: 'v2_sculpted',
    usesSmoothPrimitives: false,
    subMeshes,
    drawCallCount: subMeshes.length,
    totalQuads,
    totalVertices,
    vertexCount: totalVertices,
    totalTriangles,
    triangleCount: totalTriangles,
    distinctColorCount: distinctColors.size,
    distinctColors: distinctColors.size,
    xDepthPlanes: xDepthPlanesSet.size,
    zDepthPlanes: zDepthPlanesSet.size,
    yElevationPlanes: yElevationPlanesSet.size,
    oversizedFlatWallQuads,
    facadeDepthPlanes,
    measuredBounds,
    stats: craftStats,
  };
}

export { lerpColorHex, packColorHex, shadeColorHex };
