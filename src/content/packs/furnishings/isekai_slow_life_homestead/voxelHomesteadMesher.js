/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/voxelHomesteadMesher.js
 * Pure-ESM stepped micro-voxel volume builder, 6-neighbor grounded connectivity auditor,
 * and 6-face 2D greedy quad mesher for Round C6 Agent 6:
 * `pack_c6_isekai_slow_life_homestead` (domain: furnishings).
 *
 * Enforces:
 * - Feet / bottom-center pivot at (0, 0, 0) with grounded bounds.min.y === 0.
 * - Strictly stepped micro-voxel boxes and greedy-merged quads (zero smooth primitives).
 * - 6-neighbor BFS floating-voxel audit (0 floating voxels) and >= 8 distinct voxel colors.
 * - Supports 1 draw call for flora entries and up to 2 draw calls for furnishing entries.
 * - Lazy execution strictly inside buildVisual(ctx) with deterministic ResourceScope dispose().
 */

export const HOMESTEAD_VOXEL_SIZE_M = 0.06;

export const SHARED_HOMESTEAD_FLORA_MATERIAL_KEY = 'voxel_homestead_flora_shared';
export const SHARED_WOOD_MATERIAL_KEY = 'voxel_furnishing_wood_shared';
export const SHARED_METAL_MATERIAL_KEY = 'voxel_furnishing_metal_shared';

export const HOMESTEAD_FURNISHING_MATERIAL_KEYS = Object.freeze([
  SHARED_WOOD_MATERIAL_KEY,
  SHARED_METAL_MATERIAL_KEY,
]);

export const HOMESTEAD_FLORA_MATERIAL_KEYS = Object.freeze([
  SHARED_HOMESTEAD_FLORA_MATERIAL_KEY,
]);

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.78,
  weathered: 0.91,
  flourishing: 1.0,
  prosperous: 1.07,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateHomesteadHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const lumScale = PROSPERITY_LUMINANCE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.96 + (((seedInt * 2654435761) >>> 24) / 255) * 0.08;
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
 * Counts unsupported floating filled voxels in a 3D grid using strict 6-neighbor face-adjacency BFS
 * seeded from all occupied grounded cells at iy === 0.
 */
export function countFloatingVoxels6Bfs(grid, nx, ny, nz, filledVoxelCount) {
  if (filledVoxelCount <= 0) {
    return 0;
  }
  const totalCells = nx * ny * nz;
  const strideY = nx;
  const strideZ = nx * ny;
  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(filledVoxelCount);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = zOff + ix;
      if (grid[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head];
    head += 1;
    const iz = Math.floor(cur / strideZ);
    const rem = cur - iz * strideZ;
    const iy = Math.floor(rem / strideY);
    const ix = rem - iy * strideY;

    if (ix + 1 < nx) {
      const nIdx = cur + 1;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (ix - 1 >= 0) {
      const nIdx = cur - 1;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iy + 1 < ny) {
      const nIdx = cur + strideY;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iy - 1 >= 0) {
      const nIdx = cur - strideY;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iz + 1 < nz) {
      const nIdx = cur + strideZ;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iz - 1 >= 0) {
      const nIdx = cur - strideZ;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
  }

  return filledVoxelCount - tail;
}

/**
 * Accumulates stepped micro-voxel boxes on an integer grid [0..nx) x [0..ny) x [0..nz).
 */
export function createHomesteadBoxCollector(nx, ny, nz) {
  const boxes = [];
  const partTagSet = new Set();

  function addBox(x0, y0, z0, x1, y1, z1, hexColor, materialSlot = 0, partTag = 'frame') {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));

    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) {
      return;
    }
    const slot = materialSlot === 1 || materialSlot === 'metal' ? 1 : 0;
    boxes.push({
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: Number(hexColor) & 0xffffff,
      materialSlot: slot,
      partTag: String(partTag || 'frame'),
    });
    if (partTag) {
      partTagSet.add(String(partTag));
    }
  }

  function addSteppedOctagonalAlongX(x0, x1, cy, cz, radiusVox, hexColor, materialSlot = 0, partTag = 'octagonal_cask') {
    const r = Math.max(2, Math.round(radiusVox));
    const inner = Math.max(1, r - 1);
    addBox(x0, cy - inner, cz - r, x1, cy + inner, cz + r, hexColor, materialSlot, partTag);
    addBox(x0, cy - r, cz - inner, x1, cy + r, cz + inner, hexColor, materialSlot, partTag);
  }

  function addSteppedOctagonalAlongY(y0, y1, cx, cz, radiusVox, hexColor, materialSlot = 0, partTag = 'octagonal_vessel') {
    const r = Math.max(2, Math.round(radiusVox));
    const inner = Math.max(1, r - 1);
    addBox(cx - inner, y0, cz - r, cx + inner, y1, cz + r, hexColor, materialSlot, partTag);
    addBox(cx - r, y0, cz - inner, cx + r, y1, cz + inner, hexColor, materialSlot, partTag);
  }

  function addSteppedOctagonalAlongZ(z0, z1, cx, cy, radiusVox, hexColor, materialSlot = 0, partTag = 'octagonal_cask') {
    const r = Math.max(2, Math.round(radiusVox));
    const inner = Math.max(1, r - 1);
    addBox(cx - inner, cy - r, z0, cx + inner, cy + r, z1, hexColor, materialSlot, partTag);
    addBox(cx - r, cy - inner, z0, cx + r, cy + inner, z1, hexColor, materialSlot, partTag);
  }

  function addChamferedDeck(x0, y0, z0, x1, y1, z1, rimHex, topHex, materialSlot = 0, partTag = 'chamfered_deck') {
    addBox(x0, y0, z0, x1, y1, z1, rimHex, materialSlot, partTag);
    if (x1 - x0 >= 4 && z1 - z0 >= 4) {
      addBox(x0 + 1, y1 - 1, z0 + 1, x1 - 1, y1, z1 - 1, topHex, materialSlot, `${partTag}_surface`);
    }
  }

  return {
    nx,
    ny,
    nz,
    boxes,
    partTagSet,
    addBox,
    addSteppedOctagonalAlongX,
    addSteppedOctagonalAlongY,
    addSteppedOctagonalAlongZ,
    addChamferedDeck,
  };
}

/**
 * Stamps collected homestead flora boxes into a terrain/voxel painter callback for BiomeAndLandformBase.
 */
export function stampHomesteadCollectorIntoPainter(painter, collector, voxelSize = HOMESTEAD_VOXEL_SIZE_M, wx = 0, wy = 0, wz = 0) {
  if (!painter || typeof painter.setVoxel !== 'function') {
    return collector.boxes.length;
  }
  const offX = -collector.nx * 0.5 * voxelSize;
  const offZ = -collector.nz * 0.5 * voxelSize;
  let stamped = 0;
  for (let i = 0; i < collector.boxes.length; i += 1) {
    const b = collector.boxes[i];
    painter.setVoxel(
      wx + offX + b.x0 * voxelSize,
      wy + b.y0 * voxelSize,
      wz + offZ + b.z0 * voxelSize,
      b.hexColor
    );
    stamped += 1;
  }
  return stamped;
}

/**
 * Rasterizes collected stepped micro-voxel boxes into a 3D grid and executes
 * 6-direction 2D greedy quad meshing into 1 bucket (singleBucket=true) or 2 buckets.
 */
export function buildHomesteadGreedyGeometryData(collector, options = {}) {
  const { nx, ny, nz, boxes, partTagSet } = collector;
  const voxelSize = Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : HOMESTEAD_VOXEL_SIZE_M;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);
  const singleBucket = options.singleBucket === true;

  const totalCells = nx * ny * nz;
  const grid = new Int32Array(totalCells);
  const strideY = nx;
  const strideZ = nx * ny;

  for (let b = 0; b < boxes.length; b += 1) {
    const box = boxes[b];
    const modHex = modulateHomesteadHex(box.hexColor, prosperityState, variantSeed);
    const slotBit = singleBucket ? 0 : box.materialSlot & 1;
    const token = 0x04000000 | (slotBit << 24) | (modHex & 0xffffff);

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

  let filledVoxelCount = 0;
  let minVx = nx;
  let minVy = ny;
  let minVz = nz;
  let maxVx = 0;
  let maxVy = 0;
  let maxVz = 0;
  const distinctColorSet = new Set();

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let iy = 0; iy < ny; iy += 1) {
      const yOff = zOff + iy * strideY;
      for (let ix = 0; ix < nx; ix += 1) {
        const cell = grid[yOff + ix];
        if (cell !== 0) {
          filledVoxelCount += 1;
          distinctColorSet.add(cell & 0xffffff);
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

  const floatingVoxelCount = countFloatingVoxels6Bfs(grid, nx, ny, nz, filledVoxelCount);
  const distinctColorCount = distinctColorSet.size;

  const originOffsetX = -nx * 0.5 * voxelSize;
  const originOffsetZ = -nz * 0.5 * voxelSize;

  const buckets = singleBucket
    ? [
        {
          materialKey: SHARED_HOMESTEAD_FLORA_MATERIAL_KEY,
          positions: [],
          normals: [],
          colors: [],
          indices: [],
          vertexCount: 0,
          quadCount: 0,
        },
      ]
    : [
        {
          materialKey: SHARED_WOOD_MATERIAL_KEY,
          positions: [],
          normals: [],
          colors: [],
          indices: [],
          vertexCount: 0,
          quadCount: 0,
        },
        {
          materialKey: SHARED_METAL_MATERIAL_KEY,
          positions: [],
          normals: [],
          colors: [],
          indices: [],
          vertexCount: 0,
          quadCount: 0,
        },
      ];

  function sampleCell(ix, iy, iz) {
    if (ix < 0 || ix >= nx || iy < 0 || iy >= ny || iz < 0 || iz >= nz) {
      return 0;
    }
    return grid[iz * strideZ + iy * strideY + ix];
  }

  function emitQuad(token, corners, nxNorm, nyNorm, nzNorm) {
    const slot = singleBucket ? 0 : (token >> 24) & 1;
    const hex = token & 0xffffff;
    const [cr, cg, cb] = unpackRgbNormalized(hex);
    const bucket = buckets[slot];
    const baseVertex = bucket.vertexCount;

    for (let c = 0; c < 4; c += 1) {
      const pt = corners[c];
      bucket.positions.push(
        Math.round((originOffsetX + pt[0] * voxelSize) * 10000) / 10000,
        Math.round(pt[1] * voxelSize * 10000) / 10000,
        Math.round((originOffsetZ + pt[2] * voxelSize) * 10000) / 10000
      );
      bucket.normals.push(nxNorm, nyNorm, nzNorm);
      bucket.colors.push(cr, cg, cb);
    }

    bucket.indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    bucket.vertexCount += 4;
    bucket.quadCount += 1;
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

  // +X and -X faces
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

  // +Y and -Y faces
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

  // +Z and -Z faces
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

  const subMeshes = [];
  let totalVertices = 0;
  let totalQuads = 0;

  for (let s = 0; s < buckets.length; s += 1) {
    const b = buckets[s];
    if (b.vertexCount === 0) continue;
    totalVertices += b.vertexCount;
    totalQuads += b.quadCount;

    const geometry = {
      isBufferGeometry: true,
      type: 'GreedyMicroVoxelBufferGeometry',
      attributes: {
        position: { itemSize: 3, count: b.vertexCount, array: new Float32Array(b.positions) },
        normal: { itemSize: 3, count: b.vertexCount, array: new Float32Array(b.normals) },
        color: { itemSize: 3, count: b.vertexCount, array: new Float32Array(b.colors) },
      },
      index: { itemSize: 1, count: b.indices.length, array: new Uint16Array(b.indices) },
      vertexCount: b.vertexCount,
      quadCount: b.quadCount,
      triangleCount: b.quadCount * 2,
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

    subMeshes.push({
      materialKey: b.materialKey,
      geometry,
    });
  }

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
    filledVoxelCount,
    floatingVoxelCount,
    distinctColorCount,
    distinctColorHexes: Array.from(distinctColorSet),
    totalVertices,
    totalQuads,
    totalTriangles: totalQuads * 2,
    drawCalls: subMeshes.length,
    voxelSizeMeters: voxelSize,
    computedBounds,
    partTags: Array.from(partTagSet),
    subMeshes,
  };
}

/**
 * Lazily constructs a BuiltAssetHandle ({ assetId, object3D, dispose }) and binds
 * disposable geometry buffers into ctx.scope when provided.
 */
export function buildHomesteadVisualHandle(entryId, recipeFn, ctx = {}, options = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildHomesteadGreedyGeometryData(collector, {
    voxelSizeMeters: options.voxelSizeMeters ?? HOMESTEAD_VOXEL_SIZE_M,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
    singleBucket: options.singleBucket === true,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};

  const children = meshData.subMeshes.map((sm, idx) => {
    const isMetal = sm.materialKey === SHARED_METAL_MATERIAL_KEY;
    const sharedMat = sharedMats[sm.materialKey] || {
      key: sm.materialKey,
      vertexColors: true,
      roughness: isMetal ? 0.36 : 0.78,
      metalness: isMetal ? 0.66 : 0.06,
    };

    return {
      isObject3D: true,
      isMesh: true,
      type: 'GreedyMicroVoxelMesh',
      name: `${entryId}_mesh_${idx}_${sm.materialKey}`,
      materialKey: sm.materialKey,
      material: sharedMat,
      geometry: sm.geometry,
      castShadow: true,
      receiveShadow: true,
      disposed: false,
      dispose() {
        if (this.disposed) return;
        this.disposed = true;
        this.geometry.dispose();
      },
    };
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelHomesteadGroup',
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
      filledVoxelCount: meshData.filledVoxelCount,
      floatingVoxelCount: meshData.floatingVoxelCount,
      distinctColorCount: meshData.distinctColorCount,
      distinctColorHexes: Object.freeze(meshData.distinctColorHexes),
      vertexCount: meshData.totalVertices,
      quadCount: meshData.totalQuads,
      triangleCount: meshData.totalTriangles,
      drawCalls: meshData.drawCalls,
      voxelSizeMeters: meshData.voxelSizeMeters,
      usesSmoothPrimitives: false,
    }),
    children,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (let i = 0; i < this.children.length; i += 1) {
        this.children[i].dispose();
      }
    },
  };

  const scope = safeCtx.scope;
  const retainedHandles = [];
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    for (let i = 0; i < children.length; i += 1) {
      const child = children[i];
      const estimatedBytes =
        child.geometry.attributes.position.array.byteLength +
        child.geometry.attributes.normal.array.byteLength +
        child.geometry.attributes.color.array.byteLength +
        child.geometry.index.array.byteLength;
      retainedHandles.push(
        scope.retain(child.geometry, {
          id: `${entryId}:geom:${i}`,
          kind: 'geometry',
          estimatedGpuBytes: estimatedBytes,
          disposeFn: (geom) => geom.dispose(),
        })
      );
    }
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
      for (let i = 0; i < retainedHandles.length; i += 1) {
        const rh = retainedHandles[i];
        if (rh && !rh.disposed && typeof rh.release === 'function') {
          rh.release();
        }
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
