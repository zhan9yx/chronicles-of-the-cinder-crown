/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/voxelMesher.js
 * V2 Sculpted Micro-Voxel Canvas & 26-Neighbor Baked Vertex AO Mesher Adapter for Track C C4-04
 * (`pack_c4_culture_ironthorn_frostpass_garrison`).
 *
 * Powered by `src/core/VoxelCraftKernel.js`:
 * - Zero top-level Three.js objects, zero smooth geometry primitives, zero external loaders.
 * - 6-connected ground BFS anti-floating guarantee + 26-neighbor 4-corner Baked Vertex AO.
 * - Supports submerged building foundation Y-shifts (bounds.min.y = -2.5m) and 1-to-3 material channels.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export { lerpColorHex, shadeColorHex };

export function hashFrostpassCell(x, y, z, seed = 0) {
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
 * V2 Frostpass sculpting grid wrapping `VoxelCraftGrid` while remaining 100% API-compatible
 * with 0-indexed material buckets (`matIndex = 0, 1, 2`) and 6-connected ground BFS sweeps.
 */
export class FrostpassVoxelGrid {
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} sz
   * @param {number} [voxelSizeMeters=0.04]
   * @param {readonly string[]} [materialKeys=['voxel_matte_shared']]
   */
  constructor(sx, sy, sz, voxelSizeMeters = 0.04, materialKeys = ['voxel_matte_shared']) {
    this.kernel = new VoxelCraftGrid(Math.max(4, sx | 0), Math.max(4, sy | 0), Math.max(4, sz | 0), {
      voxelSizeMeters,
      materialKeys: [...materialKeys],
    });
    this.sx = this.kernel.dimX;
    this.sy = this.kernel.dimY;
    this.sz = this.kernel.dimZ;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.cells = this.kernel.cells;
    this._maxMatId = Math.max(1, materialKeys.length);
  }

  _slot(matIndex = 0) {
    const m = Math.trunc(Number(matIndex) || 0) + 1;
    return m < 1 ? 1 : m > this._maxMatId ? this._maxMatId : m;
  }

  get(vx, vy, vz) {
    const v = this.kernel.get(Math.trunc(vx), Math.trunc(vy), Math.trunc(vz));
    return v === 0 ? 0 : (v & 0x00ffffff) >>> 0;
  }

  getMat(vx, vy, vz) {
    const v = this.kernel.get(Math.trunc(vx), Math.trunc(vy), Math.trunc(vz));
    return v === 0 ? 0 : Math.max(0, ((v >>> 24) & 0xff) - 1);
  }

  set(vx, vy, vz, colorHex, matIndex = 0) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    const col = Number(colorHex) >>> 0;
    if (col === 0) {
      this.kernel.clear(ix, iy, iz);
    } else {
      this.kernel.set(ix, iy, iz, col, this._slot(matIndex));
    }
  }

  clear(vx, vy, vz) {
    this.kernel.clear(Math.trunc(vx), Math.trunc(vy), Math.trunc(vz));
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.kernel.clearBox(x0, y0, z0, x1, y1, z1);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matIndex = 0) {
    if (colorOrFn === 0) {
      this.kernel.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    const slot = this._slot(matIndex);
    if (typeof colorOrFn === 'function') {
      const minX = Math.max(0, Math.trunc(Math.min(x0, x1)));
      const maxX = Math.min(this.sx - 1, Math.trunc(Math.max(x0, x1)));
      const minY = Math.max(0, Math.trunc(Math.min(y0, y1)));
      const maxY = Math.min(this.sy - 1, Math.trunc(Math.max(y0, y1)));
      const minZ = Math.max(0, Math.trunc(Math.min(z0, z1)));
      const maxZ = Math.min(this.sz - 1, Math.trunc(Math.max(z0, z1)));
      for (let vy = minY; vy <= maxY; vy += 1) {
        for (let vz = minZ; vz <= maxZ; vz += 1) {
          for (let vx = minX; vx <= maxX; vx += 1) {
            const c = Number(colorOrFn(vx, vy, vz)) >>> 0;
            if (c === 0) this.kernel.clear(vx, vy, vz);
            else this.kernel.set(vx, vy, vz, c, slot);
          }
        }
      }
      return;
    }
    this.kernel.box(x0, y0, z0, x1, y1, z1, colorOrFn, slot);
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, matIndex = 0) {
    this.kernel.ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, this._slot(matIndex));
  }

  sculptTaperedSpine(points, options = {}) {
    const slot = this._slot(options.matIndex ?? 0);
    this.kernel.sculptTaperedSpine(points, { ...options, matKey: slot });
  }

  sculptThinMembrane(pA, pB, pC, options = {}) {
    const slot = this._slot(options.matIndex ?? 0);
    this.kernel.sculptThinMembrane(pA, pB, pC, { ...options, matKey: slot });
  }

  sculptTaperedBlade(options = {}) {
    const slot = this._slot(options.matIndex ?? 0);
    this.kernel.sculptTaperedBlade({ ...options, matKey: slot });
  }

  sculptPitchedGableRoof(options = {}) {
    this.kernel.sculptPitchedGableRoof({
      ...options,
      roofMat: this._slot(options.roofMatIndex ?? 0),
      wallMat: this._slot(options.wallMatIndex ?? 0),
      trimMat: this._slot(options.trimMatIndex ?? 1),
    });
  }

  sculptRecessedWindow(options = {}) {
    this.kernel.sculptRecessedWindow({
      ...options,
      frameMat: this._slot(options.frameMatIndex ?? 1),
      glassMat: this._slot(options.glassMatIndex ?? 2),
    });
  }

  syncMaterialClearMask() {}

  countSolidVoxels() {
    let count = 0;
    for (let i = 0; i < this.cells.length; i += 1) {
      if (this.cells[i] !== 0) count += 1;
    }
    return count;
  }
}

/**
 * 6-connected ground BFS support sweep from lowest occupied foundation slice `vy === 0`.
 * If `mutate === true`, clears disconnected floating voxels; returns disconnected count.
 */
export function sweepFrostpassFloatingVoxels6BFS(vol, mutate = false) {
  const { sx, sy, sz, strideZ, strideY, cells } = vol;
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
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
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
 * Baked-AO greedy 6-face micro-voxel quad mesher powered by `VoxelCraftKernel.meshWithBakedAO`.
 */
export function greedyMeshFrostpassGrid(vol, options = {}) {
  const originY = Number(options?.origin?.y ?? 0);
  const lodLevel = Number(options?.lodLevel ?? 0);
  const lodStep = lodLevel === 2 ? 4 : lodLevel === 1 ? 2 : 1;

  const meshed = vol.kernel.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  if (originY !== 0) {
    for (const buf of meshed.buffers) {
      for (let i = 1; i < buf.positions.length; i += 3) {
        buf.positions[i] = Math.round((buf.positions[i] + originY) * 10000) / 10000;
      }
    }
    meshed.bounds.min.y = Math.round((meshed.bounds.min.y + originY) * 10000) / 10000;
    meshed.bounds.max.y = Math.round((meshed.bounds.max.y + originY) * 10000) / 10000;
  }

  const subMeshes = meshed.buffers.map((buf) => ({
    materialKey: buf.materialKey,
    primitiveKind: 'greedy_voxel_quads',
    quadCount: buf.quadCount,
    vertexCount: buf.vertexCount,
    positions: buf.positions,
    normals: buf.normals,
    colors: buf.colors,
    indices: buf.indices,
  }));

  return {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    voxelSizeMeters: meshed.stats.voxelSizeMeters,
    totalQuads: meshed.stats.quadCount,
    totalVertices: meshed.stats.vertexCount,
    totalTriangles: meshed.stats.triangleCount,
    drawCallCount: subMeshes.length,
    subMeshes,
    buffers: meshed.buffers,
    children: meshed.children,
    bounds: meshed.bounds,
    stats: meshed.stats,
  };
}
