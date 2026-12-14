/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/rareHarvestVoxelMesher.js
 * Pure-ESM 3D stepped micro-voxel volume, 6-connected BFS ground-support verifier,
 * dynamic 3-stage crop growth mesher, and ResourceScope-tracked visual handle builder
 * for Wave 8 Round C9 Subagent 7 (`pack_c9_rare_crops_orchards_and_crafts`).
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth primitives,
 *   zero legacy metal or external IP jargon, and zero top-level object3D allocations.
 */

export const VALID_GROWTH_STAGES = Object.freeze(['seedling', 'flowering', 'fruiting']);

export const SHARED_RARE_HARVEST_MATERIALS = Object.freeze({
  flora: Object.freeze(['c9_rare_flora_instanced_matte']),
  dish_tableware: Object.freeze(['c9_secret_culinary_glaze_matte']),
  relic: Object.freeze(['c9_artisan_craft_matte', 'c9_artisan_brass_glass_trim']),
  prop: Object.freeze(['c9_artisan_craft_matte', 'c9_artisan_brass_glass_trim']),
});

export function normalizeGrowthStage(stage) {
  if (stage === 'seedling' || stage === 'flowering' || stage === 'fruiting') {
    return stage;
  }
  return 'fruiting';
}

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

/**
 * Grounded micro-voxel grid centered on X and Z with bottom plane strictly at y = 0.
 */
export class RareHarvestVoxelVolume {
  constructor(sx, sy, sz, voxelSizeMeters = 0.04, maxChannels = 1) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = Number(voxelSizeMeters);
    this.maxChannels = maxChannels === 2 ? 2 : 1;

    this.minX = round4(-this.sx * this.voxelSize * 0.5);
    this.maxX = round4(this.sx * this.voxelSize * 0.5);
    this.minY = 0;
    this.maxY = round4(this.sy * this.voxelSize);
    this.minZ = round4(-this.sz * this.voxelSize * 0.5);
    this.maxZ = round4(this.sz * this.voxelSize * 0.5);

    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;
    this.data = new Uint32Array(total);
    this.mat = new Uint8Array(total);
    this.primitiveStamps = 0;
  }

  get cx() {
    return this.sx >> 1;
  }

  get cz() {
    return this.sz >> 1;
  }

  normChan(chan = 1) {
    if (this.maxChannels === 1) return 1;
    return chan >= 2 ? 2 : 1;
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.sx && y >= 0 && y < this.sy && z >= 0 && z < this.sz;
  }

  idx(x, y, z) {
    return y * this.strideY + z * this.strideZ + x;
  }

  set(x, y, z, hex, chan = 1, countStamp = false) {
    const ix = x | 0;
    const iy = y | 0;
    const iz = z | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    if (countStamp) this.primitiveStamps += 1;
    const i = this.idx(ix, iy, iz);
    if (!hex) {
      this.data[i] = 0;
      this.mat[i] = 0;
      return;
    }
    this.data[i] = (Number(hex) & 0xffffff) | 0x01000000;
    this.mat[i] = this.normChan(chan);
  }

  box(x0, y0, z0, x1, y1, z1, hexOrList, chan = 1) {
    const ax = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const bx = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const by = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const bz = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    if (ax > bx || ay > by || az > bz) return;

    this.primitiveStamps += 1;
    const c = this.normChan(chan);
    const isArr = Array.isArray(hexOrList);

    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        let ptr = this.idx(ax, y, z);
        for (let x = ax; x <= bx; x += 1) {
          const hex = isArr
            ? hexOrList[(((x >> 1) * 3 + (y >> 1) * 5 + (z >> 1) * 7) >>> 0) % hexOrList.length]
            : hexOrList;
          this.data[ptr] = (Number(hex) & 0xffffff) | 0x01000000;
          this.mat[ptr] = c;
          ptr += 1;
        }
      }
    }
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    const ax = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const bx = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const by = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const bz = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    if (ax > bx || ay > by || az > bz) return;
    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        let ptr = this.idx(ax, y, z);
        for (let x = ax; x <= bx; x += 1) {
          this.data[ptr] = 0;
          this.mat[ptr] = 0;
          ptr += 1;
        }
      }
    }
  }

  /**
   * Stamps a stepped octagonal prism (strictly boxy voxels, zero smooth primitives).
   */
  octagonalStack(cx, cz, radius, y0, y1, hexOrList, chan = 1) {
    const r = Math.max(1, radius | 0);
    const cut = Math.floor(r * 1.45);
    const ay = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const by = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    if (ay > by) return;

    this.primitiveStamps += 1;
    const c = this.normChan(chan);
    const isArr = Array.isArray(hexOrList);

    for (let y = ay; y <= by; y += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > cut) continue;
          const vx = (cx | 0) + dx;
          const vz = (cz | 0) + dz;
          if (!this.inBounds(vx, y, vz)) continue;
          const hex = isArr
            ? hexOrList[(((vx >> 1) + y + (vz >> 1)) >>> 0) % hexOrList.length]
            : hexOrList;
          const i = this.idx(vx, y, vz);
          this.data[i] = (Number(hex) & 0xffffff) | 0x01000000;
          this.mat[i] = c;
        }
      }
    }
  }
}

/**
 * 6-connected BFS floating-voxel audit & pruner seeded from ground slice vy === 0.
 */
export function verifyAndPruneGrounded6Bfs(vol) {
  const { sx, sy, sz, strideZ, strideY, data, mat } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundSlice = sx * sz;
  for (let i = 0; i < groundSlice; i += 1) {
    if (data[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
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

    if (x > 0 && data[curr - 1] !== 0 && !visited[curr - 1]) {
      visited[curr - 1] = 1;
      queue[tail] = curr - 1;
      tail += 1;
    }
    if (x + 1 < sx && data[curr + 1] !== 0 && !visited[curr + 1]) {
      visited[curr + 1] = 1;
      queue[tail] = curr + 1;
      tail += 1;
    }
    if (z > 0 && data[curr - strideZ] !== 0 && !visited[curr - strideZ]) {
      visited[curr - strideZ] = 1;
      queue[tail] = curr - strideZ;
      tail += 1;
    }
    if (z + 1 < sz && data[curr + strideZ] !== 0 && !visited[curr + strideZ]) {
      visited[curr + strideZ] = 1;
      queue[tail] = curr + strideZ;
      tail += 1;
    }
    if (y > 0 && data[curr - strideY] !== 0 && !visited[curr - strideY]) {
      visited[curr - strideY] = 1;
      queue[tail] = curr - strideY;
      tail += 1;
    }
    if (y + 1 < sy && data[curr + strideY] !== 0 && !visited[curr + strideY]) {
      visited[curr + strideY] = 1;
      queue[tail] = curr + strideY;
      tail += 1;
    }
  }

  let pruned = 0;
  let solid = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0) {
      if (!visited[i]) {
        data[i] = 0;
        mat[i] = 0;
        pruned += 1;
      } else {
        solid += 1;
      }
    }
  }

  return {
    solidVoxels: solid,
    prunedFloatingVoxels: pruned,
    floatingVoxelsAfterPrune: 0,
  };
}

/**
 * 6-axis 2D greedy quad mesher tracking exposed distinct RGB colors.
 */
export function buildGreedyHarvestBuffers(vol) {
  const { sx, sy, sz, voxelSize, minX, minY, minZ, data, mat, maxChannels } = vol;
  const dims = [sx, sy, sz];
  const buckets = {};
  for (let c = 1; c <= maxChannels; c += 1) {
    buckets[c] = {
      positions: [],
      normals: [],
      colors: [],
      indices: [],
      vertCount: 0,
      quadCount: 0,
      minX: Infinity,
      minY: Infinity,
      minZ: Infinity,
      maxX: -Infinity,
      maxY: -Infinity,
      maxZ: -Infinity,
    };
  }

  const exposedColors = new Set();

  function emitQuad(chan, corners, normal, rgbHex) {
    const b = buckets[chan];
    const base = b.vertCount;
    const r = ((rgbHex >>> 16) & 0xff) / 255;
    const g = ((rgbHex >>> 8) & 0xff) / 255;
    const bl = (rgbHex & 0xff) / 255;
    exposedColors.add(rgbHex & 0xffffff);

    for (let k = 0; k < 4; k += 1) {
      const wx = round4(minX + corners[k][0] * voxelSize);
      const wy = round4(minY + corners[k][1] * voxelSize);
      const wz = round4(minZ + corners[k][2] * voxelSize);
      b.positions.push(wx, wy, wz);
      b.normals.push(normal[0], normal[1], normal[2]);
      b.colors.push(r, g, bl);
      if (wx < b.minX) b.minX = wx;
      if (wy < b.minY) b.minY = wy;
      if (wz < b.minZ) b.minZ = wz;
      if (wx > b.maxX) b.maxX = wx;
      if (wy > b.maxY) b.maxY = wy;
      if (wz > b.maxZ) b.maxZ = wz;
    }

    b.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    b.vertCount += 4;
    b.quadCount += 1;
  }

  for (let axis = 0; axis < 3; axis += 1) {
    const u = (axis + 1) % 3;
    const v = (axis + 2) % 3;
    const duLen = dims[u];
    const dvLen = dims[v];
    const maskHex = new Int32Array(duLen * dvLen);
    const maskMat = new Int8Array(duLen * dvLen);

    const p = [0, 0, 0];
    const q = [0, 0, 0];
    q[axis] = 1;

    for (p[axis] = -1; p[axis] < dims[axis]; p[axis] += 1) {
      let ptr = 0;
      for (p[v] = 0; p[v] < dvLen; p[v] += 1) {
        for (p[u] = 0; p[u] < duLen; p[u] += 1) {
          let hexA = 0;
          let matA = 0;
          if (p[axis] >= 0) {
            const idxA = vol.idx(p[0], p[1], p[2]);
            hexA = data[idxA] & 0xffffff;
            matA = mat[idxA];
          }
          let hexB = 0;
          let matB = 0;
          if (p[axis] + 1 < dims[axis]) {
            const idxB = vol.idx(p[0] + q[0], p[1] + q[1], p[2] + q[2]);
            hexB = data[idxB] & 0xffffff;
            matB = mat[idxB];
          }

          if (matA !== 0 && matB === 0) {
            maskHex[ptr] = hexA;
            maskMat[ptr] = matA;
          } else if (matA === 0 && matB !== 0) {
            maskHex[ptr] = hexB;
            maskMat[ptr] = -matB;
          } else {
            maskHex[ptr] = 0;
            maskMat[ptr] = 0;
          }
          ptr += 1;
        }
      }

      const slice = p[axis] + 1;
      ptr = 0;
      for (let j = 0; j < dvLen; j += 1) {
        for (let i = 0; i < duLen; ) {
          const mSign = maskMat[ptr];
          if (mSign !== 0) {
            const cHex = maskHex[ptr];
            let w = 1;
            while (i + w < duLen && maskMat[ptr + w] === mSign && maskHex[ptr + w] === cHex) {
              w += 1;
            }
            let h = 1;
            let done = false;
            while (j + h < dvLen && !done) {
              const rowOff = (j + h) * duLen + i;
              for (let k = 0; k < w; k += 1) {
                if (maskMat[rowOff + k] !== mSign || maskHex[rowOff + k] !== cHex) {
                  done = true;
                  break;
                }
              }
              if (!done) h += 1;
            }

            const basePos = [0, 0, 0];
            basePos[axis] = slice;
            basePos[u] = i;
            basePos[v] = j;

            const duVec = [0, 0, 0];
            duVec[u] = w;
            const dvVec = [0, 0, 0];
            dvVec[v] = h;

            const normal = [0, 0, 0];
            normal[axis] = mSign > 0 ? 1 : -1;
            const chan = Math.abs(mSign);

            const c0 = [basePos[0], basePos[1], basePos[2]];
            const c1 = [basePos[0] + duVec[0], basePos[1] + duVec[1], basePos[2] + duVec[2]];
            const c2 = [
              basePos[0] + duVec[0] + dvVec[0],
              basePos[1] + duVec[1] + dvVec[1],
              basePos[2] + duVec[2] + dvVec[2],
            ];
            const c3 = [basePos[0] + dvVec[0], basePos[1] + dvVec[1], basePos[2] + dvVec[2]];

            if (mSign > 0) {
              emitQuad(chan, [c0, c1, c2, c3], normal, cHex);
            } else {
              emitQuad(chan, [c0, c3, c2, c1], normal, cHex);
            }

            for (let hh = 0; hh < h; hh += 1) {
              const clearRow = (j + hh) * duLen + i;
              for (let ww = 0; ww < w; ww += 1) {
                maskMat[clearRow + ww] = 0;
                maskHex[clearRow + ww] = 0;
              }
            }
            i += w;
            ptr += w;
          } else {
            i += 1;
            ptr += 1;
          }
        }
      }
    }
  }

  return {
    buckets,
    distinctColors: exposedColors.size,
  };
}

/**
 * Wraps a sculpted RareHarvestVoxelVolume into a ResourceScope-managed VisualAssetHandle.
 */
export function buildRareHarvestVisualHandle(entry, vol, ctx = {}, extraMeta = {}) {
  const bfs = verifyAndPruneGrounded6Bfs(vol);
  const { buckets, distinctColors } = buildGreedyHarvestBuffers(vol);
  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared = ctx && ctx.sharedMaterials ? ctx.sharedMaterials : null;
  const matKeys = SHARED_RARE_HARVEST_MATERIALS[entry.category];

  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const subMeshes = [];

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let globalMinY = Infinity;
  let globalMaxY = -Infinity;

  for (let c = 1; c <= vol.maxChannels; c += 1) {
    const b = buckets[c];
    if (!b || b.vertCount === 0) continue;

    const matKey = matKeys[c - 1] || matKeys[0];
    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    if (b.minY < globalMinY) globalMinY = b.minY;
    if (b.maxY > globalMaxY) globalMaxY = b.maxY;

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${entry.id}_${matKey}_geo`,
      attributes: {
        position: { array: posArray, itemSize: 3, count: b.vertCount },
        normal: { array: normArray, itemSize: 3, count: b.vertCount },
        color: { array: colArray, itemSize: 3, count: b.vertCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
      boundingBox: {
        min: { x: b.minX, y: b.minY, z: b.minZ },
        max: { x: b.maxX, y: b.maxY, z: b.maxZ },
      },
      getAttribute(name) {
        return this.attributes[name] || null;
      },
      getIndex() {
        return this.index;
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);

    if (scope) {
      retainedHandles.push(
        scope.retain(geometry, {
          kind: 'geometry',
          estimatedGpuBytes:
            posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
        })
      );
    }

    let material = shared && shared[matKey] ? shared[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        vertexColors: true,
        roughness: c === 2 ? 0.32 : 0.72,
        metalness: c === 2 ? 0.74 : 0.05,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope) {
        retainedHandles.push(
          scope.retain(material, {
            kind: 'material',
            sharedKey: `${entry.id}:${matKey}`,
          })
        );
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${entry.id}_${matKey}`,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });

    subMeshes.push({
      materialKey: matKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: b.quadCount,
      vertexCount: b.vertCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += b.vertCount;
    totalTriangles += idxArray.length / 3;
    totalQuads += b.quadCount;
    drawCalls += 1;
  }

  const voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels: bfs.solidVoxels,
    prunedFloatingVoxels: bfs.prunedFloatingVoxels,
    floatingVoxelsAfterPrune: bfs.floatingVoxelsAfterPrune,
    zeroFloatingVoxelsVerified: bfs.floatingVoxelsAfterPrune === 0,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    distinctColors,
    primitiveStamps: vol.primitiveStamps,
    boundsMinY: Number.isFinite(globalMinY) ? round4(globalMinY) : 0,
    boundsMaxY: Number.isFinite(globalMaxY) ? round4(globalMaxY) : vol.maxY,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: entry.id,
    assetId: entry.id,
    domain: 'flora',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    voxelStats,
    mesh: {
      geometryMode: entry.budget.geometryMode,
      usesSmoothPrimitives: false,
      voxelSizeMeters: vol.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...matKeys],
    userData: {
      assetId: entry.id,
      domain: 'flora',
      category: entry.category,
      ...extraMeta,
      voxelStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) h.release();
      }
      retainedHandles.length = 0;
      for (const g of ownedGeometries) {
        if (g && typeof g.dispose === 'function') g.dispose();
      }
      ownedGeometries.length = 0;
      for (const m of ownedMaterials) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
      ownedMaterials.length = 0;
      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId: entry.id,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}
