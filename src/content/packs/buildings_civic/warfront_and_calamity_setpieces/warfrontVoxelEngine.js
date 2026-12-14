/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/warfrontVoxelEngine.js
 * Pure-ESM micro-voxel volume, 10-layer 4-facade architectural relief helpers,
 * 6-connected BFS ground-support verifier, greedy quad mesher, and ResourceScope-tracked
 * visual handle builder for Round C8 pack_c8_warfront_and_calamity_setpieces.
 *
 * Strict hygiene:
 * - Only 4-level relative imports to PolymorphicBaseClasses / validators.
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth primitives,
 *   zero external IP terms, and zero top-level object3D/geometry allocations.
 */

import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';

export const MAT_MASONRY = 1;
export const MAT_METAL = 2;
export const MAT_GLOW = 3;

export const BUILDING_SHARED_MATERIALS = Object.freeze([
  'c8_warfront_masonry_matte',
  'c8_warfront_forged_metal',
  'c8_warfront_beacon_emissive',
]);

export const SETPIECE_DUAL_MATERIALS = Object.freeze([
  'c8_warfront_masonry_matte',
  'c8_warfront_accent_trim',
]);

function hashCoords(x, y, z, seed = 1) {
  let h =
    (Math.imul(x | 0, 73856093) ^
      Math.imul(y | 0, 19349663) ^
      Math.imul(z | 0, 83492791) ^
      Math.imul(seed | 0, 374761393)) >>>
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function shadeHex(hex, factor) {
  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

/**
 * Dense integer-indexed micro-voxel volume supporting both submerged foundations (minY < 0)
 * and ground-flush setpieces (minY === 0).
 */
export class WarfrontVoxelVolume {
  constructor(minX, maxX, minY, maxY, minZ, maxZ, voxelSize = 0.25, maxChannels = 3) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.voxelSize = voxelSize;
    this.maxChannels = maxChannels;

    this.sx = Math.max(4, Math.round((maxX - minX) / voxelSize));
    this.sy = Math.max(4, Math.round((maxY - minY) / voxelSize));
    this.sz = Math.max(4, Math.round((maxZ - minZ) / voxelSize));

    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;

    this.data = new Uint32Array(total);
    this.mat = new Uint8Array(total);
    this.primitiveCounter = 0;
  }

  notePrimitive(weight = 1) {
    this.primitiveCounter += weight;
  }

  normalizeMat(matId) {
    if (this.maxChannels <= 2 && matId > 2) {
      return 2;
    }
    return matId;
  }

  worldToX(wx) {
    return Math.round((wx - this.minX) / this.voxelSize);
  }

  worldToY(wy) {
    return Math.round((wy - this.minY) / this.voxelSize);
  }

  worldToZ(wz) {
    return Math.round((wz - this.minZ) / this.voxelSize);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  idx(vx, vy, vz) {
    return vy * this.strideY + vz * this.strideZ + vx;
  }

  setIdx(vx, vy, vz, hex, matId = MAT_MASONRY) {
    if (!this.inBounds(vx, vy, vz)) return;
    const i = this.idx(vx, vy, vz);
    if (!hex) {
      this.data[i] = 0;
      this.mat[i] = 0;
      return;
    }
    this.data[i] = (hex & 0xffffff) | 0x01000000;
    this.mat[i] = this.normalizeMat(matId);
  }

  clearIdxBox(x0, y0, z0, x1, y1, z1) {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(this.sx - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(this.sy - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(this.sz - 1, Math.max(z0, z1));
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

  fillIdxBox(x0, y0, z0, x1, y1, z1, hex, matId = MAT_MASONRY) {
    this.notePrimitive(1);
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(this.sx - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(this.sy - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(this.sz - 1, Math.max(z0, z1));
    const encoded = (hex & 0xffffff) | 0x01000000;
    const normM = this.normalizeMat(matId);
    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        let ptr = this.idx(ax, y, z);
        for (let x = ax; x <= bx; x += 1) {
          this.data[ptr] = encoded;
          this.mat[ptr] = normM;
          ptr += 1;
        }
      }
    }
  }

  /**
   * Fills a coursed ashlar or timber-plank box using 6x3x6 voxel masonry blocks
   * so greedy quad merging stays well inside category vertex budgets while retaining
   * multi-tone MagicaVoxel block relief and rich vertex density.
   */
  fillCoursedIdxBox(x0, y0, z0, x1, y1, z1, paletteList, matId = MAT_MASONRY, seed = 7) {
    this.notePrimitive(1);
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(this.sx - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(this.sy - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(this.sz - 1, Math.max(z0, z1));
    const normM = this.normalizeMat(matId);
    const n = paletteList.length;
    const spanW = this.maxChannels === 2 ? 7 : 4;
    const spanH = this.maxChannels === 2 ? 4 : 2;
    for (let y = ay; y <= by; y += 1) {
      const courseY = (y / spanH) | 0;
      const stagger = (courseY & 1) * 2;
      for (let z = az; z <= bz; z += 1) {
        const blockZ = ((z + stagger) / spanW) | 0;
        let ptr = this.idx(ax, y, z);
        for (let x = ax; x <= bx; x += 1) {
          const blockX = ((x + stagger) / spanW) | 0;
          const h = hashCoords(blockX, courseY, blockZ, seed);
          const hex = paletteList[h % n];
          this.data[ptr] = (hex & 0xffffff) | 0x01000000;
          this.mat[ptr] = normM;
          ptr += 1;
        }
      }
    }
  }

  fillWorldBox(wx0, wy0, wz0, wx1, wy1, wz1, hex, matId = MAT_MASONRY) {
    const x0 = this.worldToX(Math.min(wx0, wx1));
    const x1 = this.worldToX(Math.max(wx0, wx1)) - 1;
    const y0 = this.worldToY(Math.min(wy0, wy1));
    const y1 = this.worldToY(Math.max(wy0, wy1)) - 1;
    const z0 = this.worldToZ(Math.min(wz0, wz1));
    const z1 = this.worldToZ(Math.max(wz0, wz1)) - 1;
    if (x1 < x0 || y1 < y0 || z1 < z0) return;
    this.fillIdxBox(x0, y0, z0, x1, y1, z1, hex, matId);
  }

  fillCoursedWorldBox(wx0, wy0, wz0, wx1, wy1, wz1, paletteList, matId = MAT_MASONRY, seed = 7) {
    const x0 = this.worldToX(Math.min(wx0, wx1));
    const x1 = this.worldToX(Math.max(wx0, wx1)) - 1;
    const y0 = this.worldToY(Math.min(wy0, wy1));
    const y1 = this.worldToY(Math.max(wy0, wy1)) - 1;
    const z0 = this.worldToZ(Math.min(wz0, wz1));
    const z1 = this.worldToZ(Math.max(wz0, wz1)) - 1;
    if (x1 < x0 || y1 < y0 || z1 < z0) return;
    this.fillCoursedIdxBox(x0, y0, z0, x1, y1, z1, paletteList, matId, seed);
  }

  clearWorldBox(wx0, wy0, wz0, wx1, wy1, wz1) {
    const x0 = this.worldToX(Math.min(wx0, wx1));
    const x1 = this.worldToX(Math.max(wx0, wx1)) - 1;
    const y0 = this.worldToY(Math.min(wy0, wy1));
    const y1 = this.worldToY(Math.max(wy0, wy1)) - 1;
    const z0 = this.worldToZ(Math.min(wz0, wz1));
    const z1 = this.worldToZ(Math.max(wz0, wz1)) - 1;
    if (x1 < x0 || y1 < y0 || z1 < z0) return;
    this.clearIdxBox(x0, y0, z0, x1, y1, z1);
  }
}

/**
 * 6-connected BFS floating-voxel audit seeded from vy === 0.
 */
export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseCount = sx * sz;
  for (let i = 0; i < baseCount; i += 1) {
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

  let floating = 0;
  let solid = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0) {
      solid += 1;
      if (!visited[i]) floating += 1;
    }
  }
  return { solid, floating };
}

/**
 * Prunes any disconnected voxel via ArchitecturalBuildingBase 6-BFS and zeroes its material slot.
 */
export function enforceGrounded6Bfs(vol) {
  const pruned = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
  const total = vol.data.length;
  for (let i = 0; i < total; i += 1) {
    if (vol.data[i] === 0) {
      vol.mat[i] = 0;
    }
  }
  const post = countUnsupportedFloatingVoxels(vol);
  return {
    prunedCount: pruned,
    solidVoxels: post.solid,
    floatingVoxelsAfterPrune: post.floating,
  };
}

/**
 * Greedy 2D slice quad mesher across all 6 axis-aligned directions, bucketed by material channel.
 */
export function buildGreedyVoxelMeshBuffers(vol) {
  const { sx, sy, sz, voxelSize, minX, minY, minZ, data, mat } = vol;
  const dims = [sx, sy, sz];
  const maxChan = vol.maxChannels;

  const buckets = {};
  for (let m = 1; m <= maxChan; m += 1) {
    buckets[m] = {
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

  const distinctColors = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const xPlanes = new Set();
  const zPlanes = new Set();

  function emitQuad(chan, corners, normal, rgbHex) {
    const b = buckets[chan];
    const base = b.vertCount;
    const r = ((rgbHex >>> 16) & 0xff) / 255;
    const g = ((rgbHex >>> 8) & 0xff) / 255;
    const bl = (rgbHex & 0xff) / 255;
    distinctColors.add(rgbHex & 0xffffff);

    for (let k = 0; k < 4; k += 1) {
      const wx = Math.round((minX + corners[k][0] * voxelSize) * 10000) / 10000;
      const wy = Math.round((minY + corners[k][1] * voxelSize) * 10000) / 10000;
      const wz = Math.round((minZ + corners[k][2] * voxelSize) * 10000) / 10000;

      b.positions.push(wx, wy, wz);
      b.normals.push(normal[0], normal[1], normal[2]);
      b.colors.push(r, g, bl);

      if (wx < b.minX) b.minX = wx;
      if (wy < b.minY) b.minY = wy;
      if (wz < b.minZ) b.minZ = wz;
      if (wx > b.maxX) b.maxX = wx;
      if (wy > b.maxY) b.maxY = wy;
      if (wz > b.maxZ) b.maxZ = wz;

      if (wy > 0.01) {
        if (normal[0] !== 0) {
          const px = Math.round(wx * 100) / 100;
          xPlanes.add(px);
          if (normal[0] > 0) posXPlanes.add(px);
          else negXPlanes.add(px);
        } else if (normal[2] !== 0) {
          const pz = Math.round(wz * 100) / 100;
          zPlanes.add(pz);
          if (normal[2] > 0) posZPlanes.add(pz);
          else negZPlanes.add(pz);
        }
      }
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
      let nPtr = 0;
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
            maskHex[nPtr] = hexA;
            maskMat[nPtr] = matA;
          } else if (matA === 0 && matB !== 0) {
            maskHex[nPtr] = hexB;
            maskMat[nPtr] = -matB;
          } else {
            maskHex[nPtr] = 0;
            maskMat[nPtr] = 0;
          }
          nPtr += 1;
        }
      }

      const sliceCoord = p[axis] + 1;
      nPtr = 0;
      for (let j = 0; j < dvLen; j += 1) {
        for (let i = 0; i < duLen; ) {
          const mSign = maskMat[nPtr];
          if (mSign !== 0) {
            const cHex = maskHex[nPtr];
            let w = 1;
            while (i + w < duLen && maskMat[nPtr + w] === mSign && maskHex[nPtr + w] === cHex) {
              w += 1;
            }
            let h = 1;
            let stop = false;
            while (j + h < dvLen && !stop) {
              const rowOffset = (j + h) * duLen + i;
              for (let k = 0; k < w; k += 1) {
                if (maskMat[rowOffset + k] !== mSign || maskHex[rowOffset + k] !== cHex) {
                  stop = true;
                  break;
                }
              }
              if (!stop) h += 1;
            }

            const basePos = [0, 0, 0];
            basePos[axis] = sliceCoord;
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
            nPtr += w;
          } else {
            i += 1;
            nPtr += 1;
          }
        }
      }
    }
  }

  return {
    buckets,
    facadeReliefStats: Object.freeze({
      distinctColors: distinctColors.size,
      xPlanesCount: xPlanes.size,
      zPlanesCount: zPlanes.size,
      posXPlanesCount: posXPlanes.size,
      negXPlanesCount: negXPlanes.size,
      posZPlanesCount: posZPlanes.size,
      negZPlanesCount: negZPlanes.size,
    }),
  };
}

/**
 * Builds a pure-ESM ResourceScope-managed VisualAssetHandle from a grounded WarfrontVoxelVolume.
 */
export function buildWarfrontVisualHandle(assetId, vol, ctx = {}, extraMeta = {}) {
  const bfsReport = enforceGrounded6Bfs(vol);
  const { buckets, facadeReliefStats } = buildGreedyVoxelMeshBuffers(vol);
  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared = ctx && ctx.sharedMaterials ? ctx.sharedMaterials : null;
  const matKeys = vol.maxChannels === 2 ? SETPIECE_DUAL_MATERIALS : BUILDING_SHARED_MATERIALS;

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

  for (let m = 1; m <= vol.maxChannels; m += 1) {
    const b = buckets[m];
    if (!b || b.vertCount === 0) continue;

    const matKey = matKeys[m - 1];
    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    if (b.minY < globalMinY) globalMinY = b.minY;
    if (b.maxY > globalMaxY) globalMaxY = b.maxY;

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_${matKey}_geo`,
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
      getAttribute(attrName) {
        return this.attributes[attrName] || null;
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
        roughness: m === MAT_METAL ? 0.35 : 0.78,
        metalness: m === MAT_METAL ? 0.82 : 0.06,
        emissiveIntensity: m === MAT_GLOW || (vol.maxChannels === 2 && m === 2) ? 0.55 : 0,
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
            sharedKey: `${assetId}:${matKey}`,
          })
        );
      }
    }

    const meshChild = {
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    };
    children.push(meshChild);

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
    solidVoxels: bfsReport.solidVoxels,
    solidVoxelCount: bfsReport.solidVoxels,
    prunedFloatingVoxels: bfsReport.prunedCount,
    floatingVoxelsAfterPrune: bfsReport.floatingVoxelsAfterPrune,
    floatingVoxelCount: bfsReport.floatingVoxelsAfterPrune,
    zeroFloatingVoxelsVerified: bfsReport.floatingVoxelsAfterPrune === 0,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    distinctColors: facadeReliefStats.distinctColors,
    primitiveStamps: vol.primitiveCounter,
    boundsMinY: Number.isFinite(globalMinY) ? Math.round(globalMinY * 1000) / 1000 : vol.minY,
    boundsMaxY: Number.isFinite(globalMaxY) ? Math.round(globalMaxY * 1000) / 1000 : vol.maxY,
    facadeReliefStats,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    domain: 'buildings_civic',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    voxelStats,
    facadeReliefStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      voxelSizeMeters: vol.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...matKeys],
    userData: {
      assetId,
      domain: 'buildings_civic',
      ...extraMeta,
      voxelStats,
      facadeReliefStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) {
          h.release();
        }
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
    assetId,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}

export function makeSocketTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(x * 1000) / 1000,
      y: Math.round(y * 1000) / 1000,
      z: Math.round(z * 1000) / 1000,
    }),
    rotation: Object.freeze({
      x: 0,
      y: Math.round(Math.sin(half) * 10000) / 10000,
      z: 0,
      w: Math.round(Math.cos(half) * 10000) / 10000,
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

export function createWarfrontSocket(
  entityId,
  roleKey,
  floorId,
  actionId,
  floorY,
  cx,
  cz,
  approachDz = 0.9,
  yawRad = 3.1416
) {
  const ax = cx;
  const az = cz + approachDz;
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, ax, floorY, az, yawRad),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, cx, floorY, cz, yawRad),
    exitLocal: makeSocketTransform(
      `${entityId}_${roleKey}_exit`,
      ax,
      floorY,
      az + (approachDz >= 0 ? 0.5 : -0.5),
      yawRad
    ),
    actorAnchor: 'feet',
    approachRadius: 1.4,
    facingTolerance: 0.65,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}
