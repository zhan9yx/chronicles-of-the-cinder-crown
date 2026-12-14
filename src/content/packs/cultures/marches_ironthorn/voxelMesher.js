/**
 * @file src/content/packs/cultures/marches_ironthorn/voxelMesher.js
 * V2 VoxelCraftKernel adapter, 6-connected ground support auditor, and Baked-Vertex-AO
 * handle builder for `pack_c3_culture_marches_ironthorn` (`domain: 'cultures'`).
 *
 * Hygiene & Isolation:
 * - Zero top-level Three.js objects, zero smooth geometry primitives, zero external loaders.
 * - Powered by `VoxelCraftGrid` + `buildCraftAssetHandle` (26-neighbor 4-corner Baked Vertex AO).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex };

export function hashIronthornCell(x, y, z, seed = 0) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1597334677)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * High-craft micro-voxel volume backed directly by `VoxelCraftGrid`, preserving
 * compatibility with `IronthornVoxelGrid` methods while exposing full V2 kernel
 * sculpting helpers (`sculptPitchedGableRoof`, `sculptRecessedWindow`,
 * `sculptThinMembrane`, `sculptTaperedBlade`, `sculptTaperedSpine`, `ellipsoid`).
 */
export class IronthornVoxelGrid {
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} sz
   * @param {{ voxelSizeMeters?: number, materialKeys?: readonly string[] }} [options]
   */
  constructor(sx, sy, sz, options = {}) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(4, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.voxelSizeMeters = Number(options.voxelSizeMeters) || 0.04;
    this.materialKeys =
      Array.isArray(options.materialKeys) && options.materialKeys.length > 0
        ? [...options.materialKeys]
        : ['voxel_masonry_matte_shared'];
    this.craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSizeMeters,
      materialKeys: this.materialKeys,
    });
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = this.craftGrid.cells;
  }

  _matKey(matIndex = 0) {
    const idx = Math.max(0, Math.min(this.materialKeys.length - 1, matIndex | 0));
    return this.materialKeys[idx];
  }

  get(vx, vy, vz) {
    return this.craftGrid.get(Math.trunc(vx), Math.trunc(vy), Math.trunc(vz)) & 0x00ffffff;
  }

  getMat(vx, vy, vz) {
    const val = this.craftGrid.get(Math.trunc(vx), Math.trunc(vy), Math.trunc(vz));
    if (val === 0) return 0;
    return Math.max(0, ((val >>> 24) & 0xff) - 1);
  }

  set(vx, vy, vz, colorHex, matIndex = 0) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (!this.craftGrid.inBounds(ix, iy, iz)) return;
    const col = Number(colorHex) >>> 0;
    if (col === 0) {
      this.craftGrid.clear(ix, iy, iz);
    } else {
      this.craftGrid.set(ix, iy, iz, col & 0x00ffffff, this._matKey(matIndex));
    }
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matIndex = 0) {
    if (colorOrFn === 0) {
      this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    const minX = Math.max(0, Math.trunc(Math.min(x0, x1)));
    const maxX = Math.min(this.sx - 1, Math.trunc(Math.max(x0, x1)));
    const minY = Math.max(0, Math.trunc(Math.min(y0, y1)));
    const maxY = Math.min(this.sy - 1, Math.trunc(Math.max(y0, y1)));
    const minZ = Math.max(0, Math.trunc(Math.min(z0, z1)));
    const maxZ = Math.min(this.sz - 1, Math.trunc(Math.max(z0, z1)));
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

    if (typeof colorOrFn === 'function') {
      const mKey = this._matKey(matIndex);
      for (let vy = minY; vy <= maxY; vy += 1) {
        for (let vz = minZ; vz <= maxZ; vz += 1) {
          for (let vx = minX; vx <= maxX; vx += 1) {
            const c = Number(colorOrFn(vx, vy, vz)) >>> 0;
            if (c === 0) this.craftGrid.clear(vx, vy, vz);
            else this.craftGrid.set(vx, vy, vz, c & 0x00ffffff, mKey);
          }
        }
      }
      return;
    }
    this.craftGrid.box(minX, minY, minZ, maxX, maxY, maxZ, Number(colorOrFn) & 0x00ffffff, this._matKey(matIndex));
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, matIndex = 0) {
    this.craftGrid.ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, this._matKey(matIndex));
  }

  sculptTaperedSpine(points, options = {}) {
    this.craftGrid.sculptTaperedSpine(points, {
      ...options,
      matKey: options.matKey || this._matKey(options.matIndex ?? 0),
    });
  }

  sculptThinMembrane(pA, pB, pC, options = {}) {
    this.craftGrid.sculptThinMembrane(pA, pB, pC, {
      ...options,
      matKey: options.matKey || this._matKey(options.matIndex ?? 0),
    });
  }

  sculptTaperedBlade(options = {}) {
    this.craftGrid.sculptTaperedBlade({
      ...options,
      matKey: options.matKey || this._matKey(options.matIndex ?? 1),
    });
  }

  sculptPitchedGableRoof(options = {}) {
    this.craftGrid.sculptPitchedGableRoof({
      ...options,
      roofMat: options.roofMat || this._matKey(0),
      wallMat: options.wallMat || this._matKey(0),
      trimMat: options.trimMat || this._matKey(1),
    });
  }

  sculptRecessedWindow(options = {}) {
    this.craftGrid.sculptRecessedWindow({
      ...options,
      frameMat: options.frameMat || this._matKey(1),
      glassMat: options.glassMat || this._matKey(2),
    });
  }

  syncMaterialClearMask() {}

  countSolidVoxels() {
    let count = 0;
    const cells = this.craftGrid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
    return count;
  }
}

/**
 * Strict 6-connected ground BFS support sweep from `vy === 0`.
 */
export function sweepFloatingVoxels6BFS(vol, mutate = false) {
  const { sx, sy, sz, strideZ, strideY } = vol;
  const cells = vol.craftGrid ? vol.craftGrid.cells : vol.data;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundLimit = sx * sz;
  for (let idx = 0; idx < groundLimit; idx += 1) {
    if (cells[idx] !== 0) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  let disconnected = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      disconnected += 1;
      if (mutate) {
        cells[i] = 0;
      }
    }
  }
  return disconnected;
}

/**
 * Builds a V2 Baked-Vertex-AO `BuiltAssetHandle` from `IronthornVoxelGrid`,
 * shifting Y coordinates cleanly when `yOffsetMeters !== 0` (e.g. `-2.5m` foundation skirt).
 */
export function buildIronthornCraftHandle(assetId, category, vol, options = {}) {
  const vs = Number(options.voxelSizeMeters) || vol.voxelSizeMeters;
  const yOffsetM = Number(options.yOffsetMeters) || 0;
  const extraMeta = options.extraMeta || {};
  const ctx = options.ctx || {};

  const prunedFloatingVoxels = sweepFloatingVoxels6BFS(vol, true);
  const remainingFloating = sweepFloatingVoxels6BFS(vol, false);
  const solidVoxelCount = vol.countSolidVoxels();

  vol.craftGrid.voxelSizeMeters = vs;
  const craftHandle = buildCraftAssetHandle(assetId, vol.craftGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 0.96,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  if (Math.abs(yOffsetM) > 1e-6) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = Math.round((pos[i] + yOffsetM) * 10000) / 10000;
      }
    }
    craftHandle.bounds.min.y = +(craftHandle.bounds.min.y + yOffsetM).toFixed(4);
    craftHandle.bounds.max.y = +(craftHandle.bounds.max.y + yOffsetM).toFixed(4);
  }

  const subMeshes = craftHandle.object3D.buffers.map((b) => ({
    materialKey: b.materialKey,
    primitiveKind: 'greedy_voxel_quads',
    quadCount: b.quadCount,
    vertexCount: b.vertexCount,
    positions: b.positions,
    normals: b.normals,
    colors: b.colors,
    indices: b.indices,
  }));

  const meshCompat = {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    hasBakedAO: true,
    voxelSizeMeters: vs,
    totalQuads: craftHandle.stats.quadCount,
    totalVertices: craftHandle.stats.vertexCount,
    drawCallCount: craftHandle.stats.drawCalls,
    subMeshes,
  };

  const obj = craftHandle.object3D;
  Object.assign(obj, extraMeta);
  obj.category = category;
  obj.domain = 'cultures';
  obj.polityId = 'marches_ironthorn';
  obj.position = { x: 0, y: 0, z: 0 };
  obj.bounds = options.declaredBounds || craftHandle.bounds;
  obj.computedBounds = craftHandle.bounds;
  obj.mesh = meshCompat;
  obj.sharedMaterialKeys = [...vol.materialKeys];
  obj.voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vs,
    solidVoxelCount,
    prunedFloatingVoxels,
    floatingVoxelCount: remainingFloating,
    zeroFloatingVoxelsVerified: remainingFloating === 0,
    hasBakedAO: true,
  };

  const origDispose = craftHandle.dispose.bind(craftHandle);
  const wrappedHandle = {
    assetId,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    object3D: obj,
    get disposed() {
      return craftHandle.disposed;
    },
    isDisposed() {
      return craftHandle.disposed;
    },
    dispose() {
      subMeshes.length = 0;
      origDispose();
    },
  };

  if (ctx && ctx.scope && typeof ctx.scope.trackDisposable === 'function') {
    ctx.scope.trackDisposable(wrappedHandle, {
      id: `visual_${assetId}`,
      category: 'mesh',
    });
  }

  return wrappedHandle;
}

export function greedyMeshIronthornGrid(vol, options) {
  const h = buildIronthornCraftHandle('ironthorn_grid', 'prop', vol, {
    voxelSizeMeters: options.voxelSizeMeters,
  });
  return h.object3D.mesh;
}
