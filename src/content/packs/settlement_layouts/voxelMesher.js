/**
 * @file src/content/packs/settlement_layouts/voxelMesher.js
 * Isolated lazy greedy micro-voxel volume builder and spatial helper utilities
 * for Track C pack `pack_c1_settlement_layouts_landmarks`.
 *
 * Strict invariants:
 * - Zero top-level Three.js instances (all geometry/material/mesh objects created inside buildVisual).
 * - Zero external package or core engine/world/systems/ui imports (isomorphic in Node test runner and browser).
 * - Zero smooth primitives (100% stepped axis-aligned greedy voxel quads).
 */

import { ArchitecturalBuildingBase } from '../../../registry/PolymorphicBaseClasses.js';

export const MAT_BUCKET_MATTE = 0;
export const MAT_BUCKET_METAL = 1;
export const MAT_BUCKET_EMISSIVE = 2;

export function hashCoords3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function clampNonZeroHex(hex) {
  const clean = (Number(hex) >>> 0) & 0xffffff;
  return clean === 0 ? 0x040404 : clean;
}

/**
 * 3D discrete voxel volume compatible with ArchitecturalBuildingBase stampers
 * and 6-connected ground BFS floating-voxel pruning.
 */
export class MicroVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.25) {
    this.sx = Math.max(1, sx | 0);
    this.sy = Math.max(1, sy | 0);
    this.sz = Math.max(1, sz | 0);
    this.voxelSize = Number(voxelSize) > 0 ? Number(voxelSize) : 0.25;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;
    this.data = new Uint32Array(total);
    this.mat = new Uint8Array(total);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  index(vx, vy, vz) {
    return vy * this.strideY + vz * this.strideZ + vx;
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.data[this.index(vx, vy, vz)];
  }

  getMat(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.mat[this.index(vx, vy, vz)];
  }

  set(vx, vy, vz, colorHex, matBucket = MAT_BUCKET_MATTE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = this.index(vx, vy, vz);
    if (!colorHex || colorHex <= 0) {
      this.data[idx] = 0;
      this.mat[idx] = 0;
      return;
    }
    this.data[idx] = clampNonZeroHex(colorHex);
    this.mat[idx] = matBucket & 0xff;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    const minX = Math.max(0, Math.min(x0, x1) | 0);
    const maxX = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const minY = Math.max(0, Math.min(y0, y1) | 0);
    const maxY = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const minZ = Math.max(0, Math.min(z0, z1) | 0);
    const maxZ = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = minY; vy <= maxY; vy += 1) {
      for (let vz = minZ; vz <= maxZ; vz += 1) {
        for (let vx = minX; vx <= maxX; vx += 1) {
          const col = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          this.set(vx, vy, vz, col, matBucket);
        }
      }
    }
  }

  /**
   * Stepped octagonal prism constructed purely from integer micro-voxels.
   */
  octagonalPrism(cx, cz, y0, y1, radiusVox, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    const r = Math.max(1, Math.round(radiusVox));
    const diagLimit = Math.max(1, Math.round(r * 1.42));
    const minX = Math.max(0, Math.floor(cx - r));
    const maxX = Math.min(this.sx - 1, Math.ceil(cx + r));
    const minZ = Math.max(0, Math.floor(cz - r));
    const maxZ = Math.min(this.sz - 1, Math.ceil(cz + r));
    const minY = Math.max(0, Math.min(y0, y1) | 0);
    const maxY = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = minY; vy <= maxY; vy += 1) {
      for (let vz = minZ; vz <= maxZ; vz += 1) {
        const dz = Math.abs(vz - cz);
        if (dz > r) continue;
        for (let vx = minX; vx <= maxX; vx += 1) {
          const dx = Math.abs(vx - cx);
          if (dx <= r && dx + dz <= diagLimit) {
            const col = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
            this.set(vx, vy, vz, col, matBucket);
          }
        }
      }
    }
  }

  /**
   * Carves a stepped masonry arch opening along X or Z axis without smooth curves.
   */
  carveSteppedArch(spanMin, spanMax, depthMin, depthMax, baseVy, springVy, crownVy, spanAxis = 'x') {
    const mid = (spanMin + spanMax) * 0.5;
    const halfSpan = Math.max(1, (spanMax - spanMin) * 0.5);
    const archRise = Math.max(1, crownVy - springVy);

    for (let s = Math.floor(spanMin); s <= Math.ceil(spanMax); s += 1) {
      const norm = Math.min(1, Math.abs(s - mid) / (halfSpan + 0.35));
      const stepFactor = Math.max(0, 1 - norm * norm * 0.88 - norm * 0.12);
      const topVy = springVy + Math.floor(archRise * stepFactor);
      for (let vy = baseVy; vy <= topVy; vy += 1) {
        for (let d = Math.floor(depthMin); d <= Math.ceil(depthMax); d += 1) {
          if (spanAxis === 'x') {
            this.set(s, vy, d, 0, 0);
          } else {
            this.set(d, vy, s, 0, 0);
          }
        }
      }
    }
  }

  countSolidVoxels() {
    let count = 0;
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] !== 0) count += 1;
    }
    return count;
  }

  pruneFloatingVoxels() {
    return ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(this);
  }
}

function pushQuadToBucket(bucket, v0, v1, v2, v3, nx, ny, nz, colorHex) {
  const baseVertex = bucket.positions.length / 3;
  bucket.positions.push(
    v0[0], v0[1], v0[2],
    v1[0], v1[1], v1[2],
    v2[0], v2[1], v2[2],
    v3[0], v3[1], v3[2]
  );
  bucket.normals.push(
    nx, ny, nz,
    nx, ny, nz,
    nx, ny, nz,
    nx, ny, nz
  );

  const r = ((colorHex >>> 16) & 0xff) / 255;
  const g = ((colorHex >>> 8) & 0xff) / 255;
  const b = (colorHex & 0xff) / 255;
  bucket.colors.push(
    r, g, b,
    r, g, b,
    r, g, b,
    r, g, b
  );

  bucket.indices.push(
    baseVertex, baseVertex + 1, baseVertex + 2,
    baseVertex, baseVertex + 2, baseVertex + 3
  );
  bucket.quadCount += 1;
}

/**
 * Runs 2D greedy face merging across all 6 axis directions of a MicroVoxelGrid.
 */
function extractGreedyBuckets(grid, options = {}) {
  const vs = grid.voxelSize;
  const xOffset = options.xOffset ?? (-grid.sx * vs * 0.5);
  const yOffset = options.yOffset ?? 0;
  const zOffset = options.zOffset ?? (-grid.sz * vs * 0.5);
  const mergeEmissiveIntoMetal = Boolean(options.maxBuckets === 2);

  const buckets = [
    { kind: 'matte', positions: [], normals: [], colors: [], indices: [], quadCount: 0 },
    { kind: 'metal', positions: [], normals: [], colors: [], indices: [], quadCount: 0 },
    { kind: 'emissive', positions: [], normals: [], colors: [], indices: [], quadCount: 0 },
  ];

  const resolveBucketIndex = (rawMat) => {
    if (rawMat === MAT_BUCKET_EMISSIVE) {
      return mergeEmissiveIntoMetal ? MAT_BUCKET_METAL : MAT_BUCKET_EMISSIVE;
    }
    if (rawMat === MAT_BUCKET_METAL) return MAT_BUCKET_METAL;
    return MAT_BUCKET_MATTE;
  };

  const greedyMerge2D = (dimU, dimV, maskColor, maskMat, emitQuadFn) => {
    const used = new Uint8Array(dimU * dimV);
    for (let v = 0; v < dimV; v += 1) {
      for (let u = 0; u < dimU; u += 1) {
        const idx = v * dimU + u;
        const col = maskColor[idx];
        if (col === 0 || used[idx]) continue;
        const matB = maskMat[idx];

        let w = 1;
        while (u + w < dimU) {
          const nextIdx = v * dimU + (u + w);
          if (used[nextIdx] || maskColor[nextIdx] !== col || maskMat[nextIdx] !== matB) break;
          w += 1;
        }

        let h = 1;
        outerH: while (v + h < dimV) {
          for (let du = 0; du < w; du += 1) {
            const checkIdx = (v + h) * dimU + (u + du);
            if (used[checkIdx] || maskColor[checkIdx] !== col || maskMat[checkIdx] !== matB) {
              break outerH;
            }
          }
          h += 1;
        }

        for (let dv = 0; dv < h; dv += 1) {
          for (let du = 0; du < w; du += 1) {
            used[(v + dv) * dimU + (u + du)] = 1;
          }
        }

        emitQuadFn(u, v, w, h, col, matB);
      }
    }
  };

  const { sx, sy, sz } = grid;

  // 1. +X and -X slices (u = z, v = y)
  {
    const maskColPos = new Uint32Array(sz * sy);
    const maskMatPos = new Uint8Array(sz * sy);
    const maskColNeg = new Uint32Array(sz * sy);
    const maskMatNeg = new Uint8Array(sz * sy);

    for (let vx = 0; vx < sx; vx += 1) {
      maskColPos.fill(0);
      maskColNeg.fill(0);
      for (let vy = 0; vy < sy; vy += 1) {
        for (let vz = 0; vz < sz; vz += 1) {
          const c = grid.get(vx, vy, vz);
          if (c === 0) continue;
          const m = resolveBucketIndex(grid.getMat(vx, vy, vz));
          const mIdx = vy * sz + vz;
          if (grid.get(vx + 1, vy, vz) === 0) {
            maskColPos[mIdx] = c;
            maskMatPos[mIdx] = m;
          }
          if (grid.get(vx - 1, vy, vz) === 0) {
            maskColNeg[mIdx] = c;
            maskMatNeg[mIdx] = m;
          }
        }
      }

      const xPos = xOffset + (vx + 1) * vs;
      greedyMerge2D(sz, sy, maskColPos, maskMatPos, (u, v, w, h, col, matB) => {
        const z0 = zOffset + u * vs;
        const z1 = zOffset + (u + w) * vs;
        const y0 = yOffset + v * vs;
        const y1 = yOffset + (v + h) * vs;
        pushQuadToBucket(
          buckets[matB],
          [xPos, y0, z1],
          [xPos, y0, z0],
          [xPos, y1, z0],
          [xPos, y1, z1],
          1, 0, 0,
          col
        );
      });

      const xNeg = xOffset + vx * vs;
      greedyMerge2D(sz, sy, maskColNeg, maskMatNeg, (u, v, w, h, col, matB) => {
        const z0 = zOffset + u * vs;
        const z1 = zOffset + (u + w) * vs;
        const y0 = yOffset + v * vs;
        const y1 = yOffset + (v + h) * vs;
        pushQuadToBucket(
          buckets[matB],
          [xNeg, y0, z0],
          [xNeg, y0, z1],
          [xNeg, y1, z1],
          [xNeg, y1, z0],
          -1, 0, 0,
          col
        );
      });
    }
  }

  // 2. +Y and -Y slices (u = x, v = z)
  {
    const maskColPos = new Uint32Array(sx * sz);
    const maskMatPos = new Uint8Array(sx * sz);
    const maskColNeg = new Uint32Array(sx * sz);
    const maskMatNeg = new Uint8Array(sx * sz);

    for (let vy = 0; vy < sy; vy += 1) {
      maskColPos.fill(0);
      maskColNeg.fill(0);
      for (let vz = 0; vz < sz; vz += 1) {
        for (let vx = 0; vx < sx; vx += 1) {
          const c = grid.get(vx, vy, vz);
          if (c === 0) continue;
          const m = resolveBucketIndex(grid.getMat(vx, vy, vz));
          const mIdx = vz * sx + vx;
          if (grid.get(vx, vy + 1, vz) === 0) {
            maskColPos[mIdx] = c;
            maskMatPos[mIdx] = m;
          }
          if (grid.get(vx, vy - 1, vz) === 0) {
            maskColNeg[mIdx] = c;
            maskMatNeg[mIdx] = m;
          }
        }
      }

      const yPos = yOffset + (vy + 1) * vs;
      greedyMerge2D(sx, sz, maskColPos, maskMatPos, (u, v, w, h, col, matB) => {
        const x0 = xOffset + u * vs;
        const x1 = xOffset + (u + w) * vs;
        const z0 = zOffset + v * vs;
        const z1 = zOffset + (v + h) * vs;
        pushQuadToBucket(
          buckets[matB],
          [x0, yPos, z1],
          [x1, yPos, z1],
          [x1, yPos, z0],
          [x0, yPos, z0],
          0, 1, 0,
          col
        );
      });

      const yNeg = yOffset + vy * vs;
      greedyMerge2D(sx, sz, maskColNeg, maskMatNeg, (u, v, w, h, col, matB) => {
        const x0 = xOffset + u * vs;
        const x1 = xOffset + (u + w) * vs;
        const z0 = zOffset + v * vs;
        const z1 = zOffset + (v + h) * vs;
        pushQuadToBucket(
          buckets[matB],
          [x0, yNeg, z0],
          [x1, yNeg, z0],
          [x1, yNeg, z1],
          [x0, yNeg, z1],
          0, -1, 0,
          col
        );
      });
    }
  }

  // 3. +Z and -Z slices (u = x, v = y)
  {
    const maskColPos = new Uint32Array(sx * sy);
    const maskMatPos = new Uint8Array(sx * sy);
    const maskColNeg = new Uint32Array(sx * sy);
    const maskMatNeg = new Uint8Array(sx * sy);

    for (let vz = 0; vz < sz; vz += 1) {
      maskColPos.fill(0);
      maskColNeg.fill(0);
      for (let vy = 0; vy < sy; vy += 1) {
        for (let vx = 0; vx < sx; vx += 1) {
          const c = grid.get(vx, vy, vz);
          if (c === 0) continue;
          const m = resolveBucketIndex(grid.getMat(vx, vy, vz));
          const mIdx = vy * sx + vx;
          if (grid.get(vx, vy, vz + 1) === 0) {
            maskColPos[mIdx] = c;
            maskMatPos[mIdx] = m;
          }
          if (grid.get(vx, vy, vz - 1) === 0) {
            maskColNeg[mIdx] = c;
            maskMatNeg[mIdx] = m;
          }
        }
      }

      const zPos = zOffset + (vz + 1) * vs;
      greedyMerge2D(sx, sy, maskColPos, maskMatPos, (u, v, w, h, col, matB) => {
        const x0 = xOffset + u * vs;
        const x1 = xOffset + (u + w) * vs;
        const y0 = yOffset + v * vs;
        const y1 = yOffset + (v + h) * vs;
        pushQuadToBucket(
          buckets[matB],
          [x0, y0, zPos],
          [x1, y0, zPos],
          [x1, y1, zPos],
          [x0, y1, zPos],
          0, 0, 1,
          col
        );
      });

      const zNeg = zOffset + vz * vs;
      greedyMerge2D(sx, sy, maskColNeg, maskMatNeg, (u, v, w, h, col, matB) => {
        const x0 = xOffset + u * vs;
        const x1 = xOffset + (u + w) * vs;
        const y0 = yOffset + v * vs;
        const y1 = yOffset + (v + h) * vs;
        pushQuadToBucket(
          buckets[matB],
          [x1, y0, zNeg],
          [x0, y0, zNeg],
          [x0, y1, zNeg],
          [x1, y1, zNeg],
          0, 0, -1,
          col
        );
      });
    }
  }

  return buckets;
}

function computePositionsAabb(positions) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  if (!Number.isFinite(minX)) {
    return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
  }
  return {
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: maxY, z: maxZ },
  };
}

/**
 * Creates a Three.js runtime object when THREE is supplied via ctx.three / globalThis.THREE,
 * or a lightweight isomorphic Three.js-compatible BufferGeometry/Material/Mesh/Group in headless Node.js.
 */
function createIsomorphicThreeAdapter(ctx) {
  const runtimeThree = (ctx && ctx.three) || (ctx && ctx.THREE) || globalThis.THREE || null;
  if (runtimeThree && typeof runtimeThree.Group === 'function') {
    return {
      createGroup(name) {
        const g = new runtimeThree.Group();
        g.name = name;
        return g;
      },
      createGeometry(bucket) {
        const geom = new runtimeThree.BufferGeometry();
        geom.setAttribute('position', new runtimeThree.Float32BufferAttribute(bucket.positions, 3));
        geom.setAttribute('normal', new runtimeThree.Float32BufferAttribute(bucket.normals, 3));
        geom.setAttribute('color', new runtimeThree.Float32BufferAttribute(bucket.colors, 3));
        if (bucket.positions.length / 3 > 65535) {
          geom.setIndex(new runtimeThree.Uint32BufferAttribute(bucket.indices, 1));
        } else {
          geom.setIndex(new runtimeThree.Uint16BufferAttribute(bucket.indices, 1));
        }
        geom.computeBoundingBox();
        return geom;
      },
      createMaterial(kind) {
        if (kind === 'metal') {
          return new runtimeThree.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.36,
            metalness: 0.82,
          });
        }
        if (kind === 'emissive') {
          return new runtimeThree.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.28,
            metalness: 0.08,
            emissive: new runtimeThree.Color(0xffcf70),
            emissiveIntensity: 0.75,
          });
        }
        return new runtimeThree.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.84,
          metalness: 0.06,
        });
      },
      createMesh(geom, mat, name) {
        const m = new runtimeThree.Mesh(geom, mat);
        m.name = name;
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      },
    };
  }

  // Headless Node.js zero-dependency Three.js-compatible structural representation
  return {
    createGroup(name) {
      const group = {
        isObject3D: true,
        isGroup: true,
        type: 'Group',
        name,
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
        children: [],
        parent: null,
        userData: {},
        add(child) {
          if (child && child !== this) {
            if (child.parent && typeof child.parent.remove === 'function') {
              child.parent.remove(child);
            }
            child.parent = this;
            this.children.push(child);
          }
          return this;
        },
        remove(child) {
          const idx = this.children.indexOf(child);
          if (idx >= 0) {
            this.children.splice(idx, 1);
            child.parent = null;
          }
          return this;
        },
      };
      return group;
    },
    createGeometry(bucket) {
      const posArr = new Float32Array(bucket.positions);
      const normArr = new Float32Array(bucket.normals);
      const colArr = new Float32Array(bucket.colors);
      const idxArr =
        posArr.length / 3 > 65535
          ? new Uint32Array(bucket.indices)
          : new Uint16Array(bucket.indices);
      const geom = {
        isBufferGeometry: true,
        type: 'BufferGeometry',
        disposed: false,
        attributes: {
          position: { array: posArr, itemSize: 3, count: posArr.length / 3 },
          normal: { array: normArr, itemSize: 3, count: normArr.length / 3 },
          color: { array: colArr, itemSize: 3, count: colArr.length / 3 },
        },
        index: { array: idxArr, itemSize: 1, count: idxArr.length },
        boundingBox: null,
        getAttribute(attrName) {
          return this.attributes[attrName] || null;
        },
        getIndex() {
          return this.index;
        },
        computeBoundingBox() {
          this.boundingBox = computePositionsAabb(this.attributes.position.array);
          return this.boundingBox;
        },
        dispose() {
          this.disposed = true;
        },
      };
      geom.computeBoundingBox();
      return geom;
    },
    createMaterial(kind) {
      return {
        isMaterial: true,
        type: 'MeshStandardMaterial',
        kind,
        vertexColors: true,
        roughness: kind === 'metal' ? 0.36 : kind === 'emissive' ? 0.28 : 0.84,
        metalness: kind === 'metal' ? 0.82 : 0.06,
        emissiveHex: kind === 'emissive' ? 0xffcf70 : 0x000000,
        disposed: false,
        dispose() {
          this.disposed = true;
        },
      };
    },
    createMesh(geom, mat, name) {
      return {
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name,
        geometry: geom,
        material: mat,
        castShadow: true,
        receiveShadow: true,
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
        children: [],
        parent: null,
        userData: {},
      };
    },
  };
}

/**
 * Lazily constructs a Group containing greedy-merged micro-voxel Mesh layers
 * and returns a BuiltAssetHandle with deterministic idempotent dispose().
 */
export function buildGreedyVoxelAssetHandle(assetId, grid, ctx = {}, options = {}) {
  const adapter = createIsomorphicThreeAdapter(ctx);
  const buckets = extractGreedyBuckets(grid, options);
  const group = adapter.createGroup(assetId);

  const ownedGeometries = [];
  const ownedMaterials = [];
  const scopeHandles = [];
  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const sharedMats =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;

  for (const bucket of buckets) {
    if (bucket.quadCount === 0) continue;

    const geom = adapter.createGeometry(bucket);

    if (scope) {
      scopeHandles.push(
        scope.retain(geom, {
          id: `${assetId}_geom_${bucket.kind}`,
          kind: 'geometry',
          estimatedGpuBytes:
            bucket.positions.length * 4 +
            bucket.normals.length * 4 +
            bucket.colors.length * 4 +
            bucket.indices.length * 4,
        })
      );
    } else {
      ownedGeometries.push(geom);
    }

    const sharedKey = options.materialKeys?.[bucket.kind] || `mat_c1_settle_${bucket.kind}`;
    let mat = sharedMats?.[sharedKey] || null;
    if (!mat) {
      mat = adapter.createMaterial(bucket.kind);

      if (scope) {
        scopeHandles.push(
          scope.retain(mat, {
            id: `${assetId}_mat_${bucket.kind}`,
            kind: 'material',
            sharedKey,
          })
        );
      } else {
        ownedMaterials.push(mat);
      }
    }

    const mesh = adapter.createMesh(geom, mat, `${assetId}_${bucket.kind}`);
    group.add(mesh);

    totalVertices += bucket.positions.length / 3;
    totalQuads += bucket.quadCount;
    drawCalls += 1;
  }

  group.userData = {
    assetId,
    voxelSizeMeters: grid.voxelSize,
    solidVoxelCount: grid.countSolidVoxels(),
    quadCount: totalQuads,
    vertexCount: totalVertices,
    drawCalls,
    disposed: false,
  };

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    group.userData.disposed = true;

    for (const h of scopeHandles) {
      if (h && typeof h.release === 'function') {
        h.release();
      }
    }
    scopeHandles.length = 0;

    for (const g of ownedGeometries) {
      g.dispose();
    }
    ownedGeometries.length = 0;

    for (const m of ownedMaterials) {
      m.dispose();
    }
    ownedMaterials.length = 0;

    while (group.children.length > 0) {
      group.remove(group.children[group.children.length - 1]);
    }
  };

  return Object.freeze({
    assetId,
    object3D: group,
    dispose,
  });
}

export function makeAabbCollider(id, ownerId, min, max, floorId = 0, isTrigger = false) {
  return {
    id,
    kind: 'aabb',
    layerMask: 1,
    isTrigger,
    ownerId,
    floorId,
    revision: 1,
    bounds: {
      min: { x: min.x, y: min.y, z: min.z },
      max: { x: max.x, y: max.y, z: max.z },
    },
  };
}

export function makeSurfaceSpan(id, ownerNumericId, floorId, bottomY, topY, flags = 1) {
  return {
    id,
    domainId: 0,
    floorId,
    ownerId: ownerNumericId,
    bottomY,
    topY,
    normalX: 0,
    normalY: 1,
    normalZ: 0,
    flags,
    revision: 1,
  };
}

export function makeInteractionSocket({
  id,
  entityId,
  floorId = 0,
  actionId = 'inspect_landmark',
  approachPos,
  contactPos,
  exitPos,
  approachRadius = 1.2,
}) {
  const unitQuat = { x: 0, y: 0, z: 0, w: 1 };
  return {
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: { position: { ...approachPos }, rotation: { ...unitQuat } },
    contactLocal: { position: { ...contactPos }, rotation: { ...unitQuat } },
    exitLocal: { position: { ...(exitPos || approachPos) }, rotation: { ...unitQuat } },
    actorAnchor: 'feet',
    approachRadius,
    facingTolerance: 0.65,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  };
}

export function makeIconRecipe(assetId, primaryMat, secondaryMat, options = {}) {
  return {
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: options.azimuthDeg ?? 42,
    elevationDeg: options.elevationDeg ?? 32,
    bakeResolutionPx: options.bakeResolutionPx ?? 256,
    outputSizePx: options.outputSizePx ?? 128,
    cameraFramingRatio: options.cameraFramingRatio ?? 0.84,
    safePaddingRatio: options.safePaddingRatio ?? 0.08,
    tintChannels: ['primary', 'secondary', 'fixed'],
    primaryMaterialIds: [primaryMat],
    secondaryMaterialIds: [secondaryMat],
    fixedMaterialIds: ['mat_c1_settle_emissive'],
  };
}
