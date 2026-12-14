/**
 * @file src/content/packs/culinary_tableware/voxelCulinaryMesher.js
 * Pure-ESM single-draw-call stepped micro-voxel volume builder, 6-connected BFS
 * grounded connectivity verifier, and 6-face 2D greedy quad mesher for Track C
 * culinary & 3D tableware plating assets (domain: culinary_tableware).
 *
 * Enforces:
 * - Feet / bottom-center pivot at (0, 0, 0) with grounded bounds.min.y === 0.
 * - 6-connected BFS from base layer iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (maxDrawCalls = 1, declaredDrawCalls = 1).
 * - Lower 3D sculptural vessel + upper 3D food/drink anatomy tracking.
 * - 100% stepped micro-voxel boxes and greedy-merged quads (zero smooth primitives).
 * - Lazy execution strictly inside buildVisual(ctx) with deterministic ResourceScope dispose().
 */

export const CULINARY_VOXEL_SIZE_M = 0.025;

export const SHARED_CULINARY_MATERIAL_KEY = 'voxel_culinary_tableware_shared';

export const CULINARY_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_CULINARY_MATERIAL_KEY,
]);

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.8,
  weathered: 0.92,
  flourishing: 1.0,
  prosperous: 1.06,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateCulinaryHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const lumScale = PROSPERITY_LUMINANCE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.97 + (((seedInt * 2654435761) >>> 24) / 255) * 0.06;
  const factor = lumScale * seedShift;
  if (Math.abs(factor - 1.0) < 1e-4) {
    return base;
  }
  const r = clampByte(Math.round(((base >> 16) & 0xff) * factor));
  const g = clampByte(Math.round(((base >> 8) & 0xff) * factor));
  const b = clampByte(Math.round((base & 0xff) * factor));
  return (r << 16) | (g << 8) | b;
}

function unpackRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

/**
 * Accumulates stepped micro-voxel boxes on an integer grid [0..nx) x [0..ny) x [0..nz),
 * tagging each box as either 'vessel' (lower tableware) or 'food' (upper dish / beverage / garnish).
 */
export function createCulinaryVoxelCollector(nx, ny, nz) {
  const boxes = [];
  const partTagSet = new Set();

  function addBox(x0, y0, z0, x1, y1, z1, hexColor, layerRole = 'vessel', partTag = 'vessel_body') {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));

    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) {
      return;
    }

    const role = layerRole === 'food' ? 'food' : 'vessel';
    boxes.push({
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: Number(hexColor) & 0xffffff,
      layerRole: role,
      partTag: String(partTag || role),
    });
    if (partTag) {
      partTagSet.add(String(partTag));
    }
  }

  /**
   * Builds a stepped octagonal platter, bowl, goblet cup, pot, or coaster slice along +Y
   * using 2 overlapping orthogonal boxes (zero smooth primitives).
   */
  function addOctagonalSlabY(y0, y1, cx, cz, rx, rz, hexColor, layerRole = 'vessel', partTag = 'octagonal_platter') {
    const radX = Math.max(2, Math.round(rx));
    const radZ = Math.max(2, Math.round(rz));
    const inX = Math.max(1, radX - 1);
    const inZ = Math.max(1, radZ - 1);
    addBox(cx - inX, y0, cz - radZ, cx + inX, y1, cz + radZ, hexColor, layerRole, partTag);
    addBox(cx - radX, y0, cz - inZ, cx + radX, y1, cz + inZ, hexColor, layerRole, partTag);
  }

  return {
    nx,
    ny,
    nz,
    boxes,
    partTagSet,
    addBox,
    addOctagonalSlabY,
  };
}

/**
 * 6-connected BFS seeded from the ground slice iy === 0. Removes any disconnected
 * floating voxels and returns the number of pruned cells.
 */
export function pruneFloatingCulinaryGrid(grid, nx, ny, nz) {
  const strideY = nx;
  const strideZ = nx * ny;
  const total = nx * ny * nz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = zOff + ix;
      if (grid[idx] !== 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const iz = (curr / strideZ) | 0;
    const rem = curr - iz * strideZ;
    const iy = (rem / strideY) | 0;
    const ix = rem - iy * strideY;

    if (ix > 0) {
      const n = curr - 1;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (ix + 1 < nx) {
      const n = curr + 1;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy + 1 < ny) {
      const n = curr + strideY;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz + 1 < nz) {
      const n = curr + strideZ;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (grid[i] !== 0 && !visited[i]) {
      grid[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

/**
 * Rasterizes all vessel and food boxes into a single 3D micro-voxel volume and produces
 * a single-draw-call greedy-merged vertex-colored BufferGeometry-compatible payload.
 */
export function buildSingleBatchGreedyCulinaryGeometry(collector, options = {}) {
  const { nx, ny, nz, boxes, partTagSet } = collector;
  const voxelSize = Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : CULINARY_VOXEL_SIZE_M;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const totalCells = nx * ny * nz;
  const grid = new Int32Array(totalCells);
  const strideY = nx;
  const strideZ = nx * ny;

  let vesselPrimitiveCount = 0;
  let foodPrimitiveCount = 0;

  for (let b = 0; b < boxes.length; b += 1) {
    const box = boxes[b];
    if (box.layerRole === 'food') {
      foodPrimitiveCount += 1;
    } else {
      vesselPrimitiveCount += 1;
    }

    const modHex = modulateCulinaryHex(box.hexColor, prosperityState, variantSeed);
    const token = 0x01000000 | (modHex & 0xffffff);

    for (let iz = box.z0; iz < box.z1; iz += 1) {
      const zOff = iz * strideZ;
      for (let iy = box.y0; iy < box.y1; iy += 1) {
        let idx = zOff + iy * strideY + box.x0;
        for (let ix = box.x0; ix < box.x1; ix += 1) {
          grid[idx] = token;
          idx += 1;
        }
      }
    }
  }

  const floatingVoxelsPruned = pruneFloatingCulinaryGrid(grid, nx, ny, nz);

  let filledVoxelCount = 0;
  let minVx = nx;
  let minVy = ny;
  let minVz = nz;
  let maxVx = 0;
  let maxVy = 0;
  let maxVz = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let iy = 0; iy < ny; iy += 1) {
      const yOff = zOff + iy * strideY;
      for (let ix = 0; ix < nx; ix += 1) {
        if (grid[yOff + ix] !== 0) {
          filledVoxelCount += 1;
          if (ix < minVx) minVx = ix;
          if (iy < minVy) minVy = iy;
          if (iz < minVz) minVz = iz;
          if (ix + 1 > maxVx) maxVx = ix + 1;
          if (iy + 1 > maxVy) maxVy = iy + 1;
          if (iz + 1 > maxVz) maxVz = iz + 1;
        }
      }
    }
  }

  if (filledVoxelCount === 0) {
    minVx = 0;
    minVy = 0;
    minVz = 0;
  }

  const originOffsetX = -nx * 0.5 * voxelSize;
  const originOffsetZ = -nz * 0.5 * voxelSize;

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vertexCount = 0;
  let quadCount = 0;

  function sampleCell(ix, iy, iz) {
    if (ix < 0 || ix >= nx || iy < 0 || iy >= ny || iz < 0 || iz >= nz) {
      return 0;
    }
    return grid[iz * strideZ + iy * strideY + ix];
  }

  function emitQuad(token, corners, nxNorm, nyNorm, nzNorm) {
    const hex = token & 0xffffff;
    const [cr, cg, cb] = unpackRgbNormalized(hex);
    const baseVertex = vertexCount;

    for (let c = 0; c < 4; c += 1) {
      const pt = corners[c];
      positions.push(
        Math.round((originOffsetX + pt[0] * voxelSize) * 10000) / 10000,
        Math.round(pt[1] * voxelSize * 10000) / 10000,
        Math.round((originOffsetZ + pt[2] * voxelSize) * 10000) / 10000
      );
      normals.push(nxNorm, nyNorm, nzNorm);
      colors.push(cr, cg, cb);
    }

    indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    vertexCount += 4;
    quadCount += 1;
  }

  function greedyMergeMask(mask, uSpan, vSpan, emitRectFn) {
    for (let v = 0; v < vSpan; v += 1) {
      for (let u = 0; u < uSpan; ) {
        const idx = v * uSpan + u;
        const token = mask[idx];
        if (token === 0) {
          u += 1;
          continue;
        }

        let w = 1;
        while (u + w < uSpan && mask[idx + w] === token) {
          w += 1;
        }

        let h = 1;
        outerH: while (v + h < vSpan) {
          const rowBase = (v + h) * uSpan + u;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowBase + k] !== token) {
              break outerH;
            }
          }
          h += 1;
        }

        emitRectFn(token, u, v, w, h);

        for (let dv = 0; dv < h; dv += 1) {
          const clearBase = (v + dv) * uSpan + u;
          for (let du = 0; du < w; du += 1) {
            mask[clearBase + du] = 0;
          }
        }

        u += w;
      }
    }
  }

  // +X and -X slices
  {
    const maskPos = new Int32Array(nz * ny);
    const maskNeg = new Int32Array(nz * ny);
    for (let ix = 0; ix < nx; ix += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < ny; iy += 1) {
        for (let iz = 0; iz < nz; iz += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          const mIdx = iy * nz + iz;
          if (sampleCell(ix + 1, iy, iz) === 0) maskPos[mIdx] = cur;
          if (sampleCell(ix - 1, iy, iz) === 0) maskNeg[mIdx] = cur;
        }
      }
      const xPosPlane = ix + 1;
      greedyMergeMask(maskPos, nz, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [xPosPlane, v, u + w],
            [xPosPlane, v, u],
            [xPosPlane, v + h, u],
            [xPosPlane, v + h, u + w],
          ],
          1,
          0,
          0
        );
      });
      const xNegPlane = ix;
      greedyMergeMask(maskNeg, nz, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [xNegPlane, v, u],
            [xNegPlane, v, u + w],
            [xNegPlane, v + h, u + w],
            [xNegPlane, v + h, u],
          ],
          -1,
          0,
          0
        );
      });
    }
  }

  // +Y and -Y slices
  {
    const maskPos = new Int32Array(nx * nz);
    const maskNeg = new Int32Array(nx * nz);
    for (let iy = 0; iy < ny; iy += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iz = 0; iz < nz; iz += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          const mIdx = iz * nx + ix;
          if (sampleCell(ix, iy + 1, iz) === 0) maskPos[mIdx] = cur;
          if (sampleCell(ix, iy - 1, iz) === 0) maskNeg[mIdx] = cur;
        }
      }
      const yPosPlane = iy + 1;
      greedyMergeMask(maskPos, nx, nz, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u, yPosPlane, v + h],
            [u + w, yPosPlane, v + h],
            [u + w, yPosPlane, v],
            [u, yPosPlane, v],
          ],
          0,
          1,
          0
        );
      });
      const yNegPlane = iy;
      greedyMergeMask(maskNeg, nx, nz, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u, yNegPlane, v],
            [u + w, yNegPlane, v],
            [u + w, yNegPlane, v + h],
            [u, yNegPlane, v + h],
          ],
          0,
          -1,
          0
        );
      });
    }
  }

  // +Z and -Z slices
  {
    const maskPos = new Int32Array(nx * ny);
    const maskNeg = new Int32Array(nx * ny);
    for (let iz = 0; iz < nz; iz += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < ny; iy += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          const mIdx = iy * nx + ix;
          if (sampleCell(ix, iy, iz + 1) === 0) maskPos[mIdx] = cur;
          if (sampleCell(ix, iy, iz - 1) === 0) maskNeg[mIdx] = cur;
        }
      }
      const zPosPlane = iz + 1;
      greedyMergeMask(maskPos, nx, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u, v, zPosPlane],
            [u + w, v, zPosPlane],
            [u + w, v + h, zPosPlane],
            [u, v + h, zPosPlane],
          ],
          0,
          0,
          1
        );
      });
      const zNegPlane = iz;
      greedyMergeMask(maskNeg, nx, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u + w, v, zNegPlane],
            [u, v, zNegPlane],
            [u, v + h, zNegPlane],
            [u + w, v + h, zNegPlane],
          ],
          0,
          0,
          -1
        );
      });
    }
  }

  const geometry = {
    isBufferGeometry: true,
    type: 'GreedyMicroVoxelBufferGeometry',
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: new Float32Array(positions) },
      normal: { itemSize: 3, count: vertexCount, array: new Float32Array(normals) },
      color: { itemSize: 3, count: vertexCount, array: new Float32Array(colors) },
    },
    index: { itemSize: 1, count: indices.length, array: new Uint16Array(indices) },
    vertexCount,
    quadCount,
    triangleCount: quadCount * 2,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.attributes.position.array = new Float32Array(0);
      this.attributes.normal.array = new Float32Array(0);
      this.attributes.color.array = new Float32Array(0);
      this.index.array = new Uint16Array(0);
    },
  };

  const computedBounds = {
    min: {
      x: Math.round((originOffsetX + minVx * voxelSize) * 10000) / 10000,
      y: Math.round(minVy * voxelSize * 10000) / 10000,
      z: Math.round((originOffsetZ + minVz * voxelSize) * 10000) / 10000,
    },
    max: {
      x: Math.round((originOffsetX + maxVx * voxelSize) * 10000) / 10000,
      y: Math.round(maxVy * voxelSize * 10000) / 10000,
      z: Math.round((originOffsetZ + maxVz * voxelSize) * 10000) / 10000,
    },
  };

  return {
    primitiveCount: boxes.length,
    vesselPrimitiveCount,
    foodPrimitiveCount,
    filledVoxelCount,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    totalVertices: vertexCount,
    totalQuads: quadCount,
    totalTriangles: quadCount * 2,
    drawCalls: vertexCount > 0 ? 1 : 0,
    voxelSizeMeters: voxelSize,
    computedBounds,
    partTags: Array.from(partTagSet),
    geometry,
  };
}

/**
 * Lazily builds a single-draw-call BuiltAssetHandle ({ assetId, object3D, dispose })
 * for a dish_tableware entry and registers its geometry inside ctx.scope when provided.
 */
export function buildCulinaryVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildSingleBatchGreedyCulinaryGeometry(collector, {
    voxelSizeMeters: CULINARY_VOXEL_SIZE_M,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const sharedMats = safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
    ? safeCtx.sharedMaterials
    : {};
  const sharedMat = sharedMats[SHARED_CULINARY_MATERIAL_KEY] || {
    key: SHARED_CULINARY_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.56,
    metalness: 0.14,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_CULINARY_MATERIAL_KEY}`,
    materialKey: SHARED_CULINARY_MATERIAL_KEY,
    material: sharedMat,
    geometry: meshData.geometry,
    castShadow: true,
    receiveShadow: true,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.geometry.dispose();
    },
  };

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelCulinaryPlatingGroup',
    name: entryId,
    assetId: entryId,
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    stats: Object.freeze({
      primitiveCount: meshData.primitiveCount,
      vesselPrimitiveCount: meshData.vesselPrimitiveCount,
      foodPrimitiveCount: meshData.foodPrimitiveCount,
      filledVoxelCount: meshData.filledVoxelCount,
      floatingVoxelsPruned: meshData.floatingVoxelsPruned,
      zeroFloatingVoxelsVerified: meshData.zeroFloatingVoxelsVerified,
      vertexCount: meshData.totalVertices,
      quadCount: meshData.totalQuads,
      triangleCount: meshData.totalTriangles,
      drawCalls: meshData.drawCalls,
      voxelSizeMeters: meshData.voxelSizeMeters,
      usesSmoothPrimitives: false,
    }),
    children: [batchedMesh],
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      batchedMesh.dispose();
    },
  };

  const scope = safeCtx.scope;
  let retainedHandle = null;
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    const estimatedBytes =
      meshData.geometry.attributes.position.array.byteLength +
      meshData.geometry.attributes.normal.array.byteLength +
      meshData.geometry.attributes.color.array.byteLength +
      meshData.geometry.index.array.byteLength;
    retainedHandle = scope.retain(meshData.geometry, {
      id: `${entryId}:geom:0`,
      kind: 'geometry',
      estimatedGpuBytes: estimatedBytes,
      disposeFn: (geom) => geom.dispose(),
    });
  }

  let handleDisposed = false;
  const handle = {
    assetId: entryId,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose() {
      if (handleDisposed) return;
      handleDisposed = true;
      if (retainedHandle && !retainedHandle.disposed && typeof retainedHandle.release === 'function') {
        retainedHandle.release();
      }
      rootObject3D.dispose();
    },
  };

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    scope.onDispose(() => {
      handleDisposed = true;
      rootObject3D.dispose();
    });
  }

  return handle;
}
