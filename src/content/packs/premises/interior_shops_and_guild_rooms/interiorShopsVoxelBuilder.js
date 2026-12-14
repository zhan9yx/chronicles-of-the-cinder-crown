/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/interiorShopsVoxelBuilder.js
 * Lazy micro-voxel greedy mesher for Wave 8 Round C8 Agent 3 (`pack_c8_interior_shops_and_guild_rooms`):
 * - Part A: 8 ten-layer four-sided specialty shop & guild room building shells (0.25m voxels,
 *   -2.25m submerged foundation skirt, >= 2.0m unobstructed doorway, built-in shop counters & shelves)
 * - Part B: 20 high-detail placeable interior shop & guild functional furnishings (0.06m micro-voxels,
 *   bounds.min.y = 0, >= 10 distinct colors, 2 draw calls, <= 96 primitives)
 * - Shared 6-axis permutation lossless 3D greedy box merging, 6-BFS zero-floating-voxel check,
 *   and deterministic ResourceScope handle release.
 */

import {
  SHARED_SHOP_BUILDING_MATERIAL_KEYS,
  SHARED_SHOP_FURNISHING_MATERIAL_KEYS,
} from './interiorShopsSpecs.js';

export const BUILDING_VOXEL_SIZE_M = 0.25;
export const FURNISHING_VOXEL_SIZE_M = 0.06;

export const FOUNDATION_MIN_VY = -9; // -9 * 0.25m = -2.25m (<= -2.0m)
export const FOUNDATION_SKIRT_MIN_Y = FOUNDATION_MIN_VY * BUILDING_VOXEL_SIZE_M;

export const PART_MASONRY = 1;
export const PART_FLOOR = 2;
export const PART_FACADE_INTERIOR = 3;
export const PART_METAL_GLOW = 4;
export const PART_ROOF = 5;

export const PART_FURN_WOOD_STONE = 1;
export const PART_FURN_METAL_GLASS = 2;

const PROSPERITY_SHADE_FACTORS = Object.freeze({
  ruined: 0.78,
  weathered: 0.9,
  flourishing: 1.0,
  prosperous: 1.05,
});

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function modulateHexColor(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function hexToRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

export class MicroVoxelGrid3D {
  constructor(minX, maxX, minY, maxY, minZ, maxZ) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.sizeX = maxX - minX + 1;
    this.sizeY = maxY - minY + 1;
    this.sizeZ = maxZ - minZ + 1;
    const total = this.sizeX * this.sizeY * this.sizeZ;
    this.parts = new Uint8Array(total);
    this.colors = new Uint32Array(total);
  }

  inBounds(ix, iy, iz) {
    return (
      ix >= this.minX &&
      ix <= this.maxX &&
      iy >= this.minY &&
      iy <= this.maxY &&
      iz >= this.minZ &&
      iz <= this.maxZ
    );
  }

  index(ix, iy, iz) {
    return (
      ((iy - this.minY) * this.sizeZ + (iz - this.minZ)) * this.sizeX +
      (ix - this.minX)
    );
  }

  set(ix, iy, iz, part, colorHex) {
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.index(ix, iy, iz);
    this.parts[idx] = part;
    this.colors[idx] = colorHex >>> 0;
  }

  getPart(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    return this.parts[this.index(ix, iy, iz)];
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    const xStart = Math.max(this.minX, Math.min(ix0, ix1));
    const xEnd = Math.min(this.maxX, Math.max(ix0, ix1));
    const yStart = Math.max(this.minY, Math.min(iy0, iy1));
    const yEnd = Math.min(this.maxY, Math.max(iy0, iy1));
    const zStart = Math.max(this.minZ, Math.min(iz0, iz1));
    const zEnd = Math.min(this.maxZ, Math.max(iz0, iz1));
    for (let iy = yStart; iy <= yEnd; iy += 1) {
      for (let iz = zStart; iz <= zEnd; iz += 1) {
        for (let ix = xStart; ix <= xEnd; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = part;
          this.colors[idx] = colorHex >>> 0;
        }
      }
    }
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    const xStart = Math.max(this.minX, Math.min(ix0, ix1));
    const xEnd = Math.min(this.maxX, Math.max(ix0, ix1));
    const yStart = Math.max(this.minY, Math.min(iy0, iy1));
    const yEnd = Math.min(this.maxY, Math.max(iy0, iy1));
    const zStart = Math.max(this.minZ, Math.min(iz0, iz1));
    const zEnd = Math.min(this.maxZ, Math.max(iz0, iz1));
    for (let iy = yStart; iy <= yEnd; iy += 1) {
      for (let iz = zStart; iz <= zEnd; iz += 1) {
        for (let ix = xStart; ix <= xEnd; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = 0;
          this.colors[idx] = 0;
        }
      }
    }
  }
}

export function verifyZeroFloatingVoxels6N(grid) {
  const totalCells = grid.parts.length;
  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (grid.parts[i] !== 0) totalOccupied += 1;
  }
  if (totalOccupied === 0) {
    return {
      totalVoxels: 0,
      groundedVoxels: 0,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
    };
  }

  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalOccupied);
  let head = 0;
  let tail = 0;

  for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      const idx = grid.index(ix, grid.minY, iz);
      if (grid.parts[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const sx = grid.sizeX;
  const sz = grid.sizeZ;
  const slab = sx * sz;

  while (head < tail) {
    const curr = queue[head++];
    const rem = curr % slab;
    const iy = Math.floor(curr / slab) + grid.minY;
    const iz = Math.floor(rem / sx) + grid.minZ;
    const ix = (rem % sx) + grid.minX;

    if (ix > grid.minX) {
      const n = curr - 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix < grid.maxX) {
      const n = curr + 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz > grid.minZ) {
      const n = curr - sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz < grid.maxZ) {
      const n = curr + sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy > grid.minY) {
      const n = curr - slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy < grid.maxY) {
      const n = curr + slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const floatingVoxelCount = totalOccupied - tail;
  return {
    totalVoxels: totalOccupied,
    groundedVoxels: tail,
    floatingVoxelCount,
    zeroFloatingVoxelsVerified: floatingVoxelCount === 0,
  };
}

function greedySweepByAxes(grid, targetPart, axisOrder) {
  const consumed = new Uint8Array(grid.parts.length);
  const boxes = [];
  const mins = [grid.minX, grid.minY, grid.minZ];
  const maxs = [grid.maxX, grid.maxY, grid.maxZ];
  const [a0, a1, a2] = axisOrder;
  const pt = [0, 0, 0];

  for (let c2 = mins[a2]; c2 <= maxs[a2]; c2 += 1) {
    for (let c1 = mins[a1]; c1 <= maxs[a1]; c1 += 1) {
      for (let c0 = mins[a0]; c0 <= maxs[a0]; c0 += 1) {
        pt[a0] = c0;
        pt[a1] = c1;
        pt[a2] = c2;
        const startIdx = grid.index(pt[0], pt[1], pt[2]);
        if (consumed[startIdx] !== 0 || grid.parts[startIdx] !== targetPart) continue;
        const colorHex = grid.colors[startIdx];

        let e0 = c0;
        while (e0 + 1 <= maxs[a0]) {
          pt[a0] = e0 + 1;
          pt[a1] = c1;
          pt[a2] = c2;
          const nextIdx = grid.index(pt[0], pt[1], pt[2]);
          if (
            consumed[nextIdx] !== 0 ||
            grid.parts[nextIdx] !== targetPart ||
            grid.colors[nextIdx] !== colorHex
          ) {
            break;
          }
          e0 += 1;
        }

        let e1 = c1;
        outer1: while (e1 + 1 <= maxs[a1]) {
          for (let t0 = c0; t0 <= e0; t0 += 1) {
            pt[a0] = t0;
            pt[a1] = e1 + 1;
            pt[a2] = c2;
            const nextIdx = grid.index(pt[0], pt[1], pt[2]);
            if (
              consumed[nextIdx] !== 0 ||
              grid.parts[nextIdx] !== targetPart ||
              grid.colors[nextIdx] !== colorHex
            ) {
              break outer1;
            }
          }
          e1 += 1;
        }

        let e2 = c2;
        outer2: while (e2 + 1 <= maxs[a2]) {
          for (let t1 = c1; t1 <= e1; t1 += 1) {
            for (let t0 = c0; t0 <= e0; t0 += 1) {
              pt[a0] = t0;
              pt[a1] = t1;
              pt[a2] = e2 + 1;
              const nextIdx = grid.index(pt[0], pt[1], pt[2]);
              if (
                consumed[nextIdx] !== 0 ||
                grid.parts[nextIdx] !== targetPart ||
                grid.colors[nextIdx] !== colorHex
              ) {
                break outer2;
              }
            }
          }
          e2 += 1;
        }

        const bMin = [0, 0, 0];
        const bMax = [0, 0, 0];
        bMin[a0] = c0;
        bMax[a0] = e0;
        bMin[a1] = c1;
        bMax[a1] = e1;
        bMin[a2] = c2;
        bMax[a2] = e2;

        for (let ty = bMin[1]; ty <= bMax[1]; ty += 1) {
          for (let tz = bMin[2]; tz <= bMax[2]; tz += 1) {
            for (let tx = bMin[0]; tx <= bMax[0]; tx += 1) {
              consumed[grid.index(tx, ty, tz)] = 1;
            }
          }
        }

        boxes.push({
          ix0: bMin[0],
          iy0: bMin[1],
          iz0: bMin[2],
          ix1: bMax[0],
          iy1: bMax[1],
          iz1: bMax[2],
          part: targetPart,
          colorHex,
        });
      }
    }
  }
  return boxes;
}

const ALL_AXIS_PERMUTATIONS = Object.freeze([
  [0, 2, 1],
  [2, 0, 1],
  [1, 0, 2],
  [1, 2, 0],
  [0, 1, 2],
  [2, 1, 0],
]);

export function greedyMerge3DBoxesForPart(grid, targetPart) {
  let best = null;
  for (const perm of ALL_AXIS_PERMUTATIONS) {
    const candidate = greedySweepByAxes(grid, targetPart, perm);
    if (best === null || candidate.length < best.length) {
      best = candidate;
    }
  }
  return best || [];
}

function isFaceFullyOccluded(grid, box, faceDir, detachablePartId = 0) {
  const isDetachable = detachablePartId > 0 && box.part === detachablePartId;
  const canOccludeWith = (neighborPart) => {
    if (neighborPart === 0) return false;
    if (detachablePartId > 0) {
      if (isDetachable) return neighborPart === detachablePartId;
      if (neighborPart === detachablePartId) return false;
    }
    return true;
  };

  if (faceDir === '+Y') {
    const ny = box.iy1 + 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOccludeWith(grid.getPart(tx, ny, tz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '-Y') {
    const ny = box.iy0 - 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOccludeWith(grid.getPart(tx, ny, tz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '+X') {
    const nx = box.ix1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (!canOccludeWith(grid.getPart(nx, ty, tz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '-X') {
    const nx = box.ix0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (!canOccludeWith(grid.getPart(nx, ty, tz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '+Z') {
    const nz = box.iz1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOccludeWith(grid.getPart(tx, ty, nz))) return false;
      }
    }
    return true;
  }
  if (faceDir === '-Z') {
    const nz = box.iz0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOccludeWith(grid.getPart(tx, ty, nz))) return false;
      }
    }
    return true;
  }
  return false;
}

function buildBuffersFromGreedyBoxes(grid, boxes, voxelSizeM, detachablePartId = 0) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vertexCursor = 0;
  let quadCount = 0;

  function emitQuad(v0, v1, v2, v3, nx, ny, nz, rgb) {
    positions.push(
      v0[0], v0[1], v0[2],
      v1[0], v1[1], v1[2],
      v2[0], v2[1], v2[2],
      v3[0], v3[1], v3[2]
    );
    for (let k = 0; k < 4; k += 1) {
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
    }
    indices.push(
      vertexCursor,
      vertexCursor + 1,
      vertexCursor + 2,
      vertexCursor,
      vertexCursor + 2,
      vertexCursor + 3
    );
    vertexCursor += 4;
    quadCount += 1;
  }

  for (const box of boxes) {
    const x0 = round4(box.ix0 * voxelSizeM);
    const x1 = round4((box.ix1 + 1) * voxelSizeM);
    const y0 = round4(box.iy0 * voxelSizeM);
    const y1 = round4((box.iy1 + 1) * voxelSizeM);
    const z0 = round4(box.iz0 * voxelSizeM);
    const z1 = round4((box.iz1 + 1) * voxelSizeM);
    const rgb = hexToRgbNormalized(box.colorHex);

    if (!isFaceFullyOccluded(grid, box, '+Y', detachablePartId)) {
      emitQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '-Y', detachablePartId)) {
      emitQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '+X', detachablePartId)) {
      emitQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '-X', detachablePartId)) {
      emitQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '+Z', detachablePartId)) {
      emitQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '-Z', detachablePartId)) {
      emitQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, rgb);
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray =
    vertexCursor > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  return {
    posArray,
    normArray,
    colArray,
    idxArray,
    vertexCount: vertexCursor,
    quadCount,
    estimatedGpuBytes:
      posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
  };
}

function createIsomorphicBufferGeometry(threeNs, buffers, name) {
  if (
    threeNs &&
    typeof threeNs.BufferGeometry === 'function' &&
    typeof threeNs.BufferAttribute === 'function'
  ) {
    const geom = new threeNs.BufferGeometry();
    geom.name = name;
    geom.setAttribute('position', new threeNs.BufferAttribute(buffers.posArray, 3));
    geom.setAttribute('normal', new threeNs.BufferAttribute(buffers.normArray, 3));
    geom.setAttribute('color', new threeNs.BufferAttribute(buffers.colArray, 3));
    geom.setIndex(new threeNs.BufferAttribute(buffers.idxArray, 1));
    if (typeof geom.computeBoundingBox === 'function') {
      geom.computeBoundingBox();
    }
    return geom;
  }

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const p = buffers.posArray;
  for (let i = 0; i < p.length; i += 3) {
    if (p[i] < minX) minX = p[i];
    if (p[i] > maxX) maxX = p[i];
    if (p[i + 1] < minY) minY = p[i + 1];
    if (p[i + 1] > maxY) maxY = p[i + 1];
    if (p[i + 2] < minZ) minZ = p[i + 2];
    if (p[i + 2] > maxZ) maxZ = p[i + 2];
  }

  return {
    isBufferGeometry: true,
    name,
    disposed: false,
    boundingBox: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
    attributes: {
      position: { array: buffers.posArray, itemSize: 3, count: buffers.vertexCount },
      normal: { array: buffers.normArray, itemSize: 3, count: buffers.vertexCount },
      color: { array: buffers.colArray, itemSize: 3, count: buffers.vertexCount },
    },
    index: { array: buffers.idxArray, itemSize: 1, count: buffers.idxArray.length },
    dispose() {
      this.disposed = true;
    },
  };
}

function createIsomorphicSharedMaterial(threeNs, key, isMetalOrGlass = false) {
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: isMetalOrGlass ? 0.48 : 0.85,
      metalness: isMetalOrGlass ? 0.36 : 0.06,
    });
  }
  return {
    isMaterial: true,
    key,
    name: key,
    vertexColors: true,
    roughness: isMetalOrGlass ? 0.48 : 0.85,
    metalness: isMetalOrGlass ? 0.36 : 0.06,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

function createIsomorphicMesh(threeNs, geometry, material, name) {
  if (threeNs && typeof threeNs.Mesh === 'function') {
    const mesh = new threeNs.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  return {
    isObject3D: true,
    isMesh: true,
    name,
    geometry,
    material,
    parent: null,
    children: [],
    visible: true,
    castShadow: true,
    receiveShadow: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
  };
}

function createIsomorphicGroup(threeNs, name) {
  if (threeNs && typeof threeNs.Group === 'function') {
    const grp = new threeNs.Group();
    grp.name = name;
    return grp;
  }
  return {
    isObject3D: true,
    isGroup: true,
    name,
    parent: null,
    children: [],
    visible: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
    add(...items) {
      for (const child of items) {
        if (!child) continue;
        if (child.parent && typeof child.parent.remove === 'function') {
          child.parent.remove(child);
        }
        child.parent = this;
        if (!this.children.includes(child)) {
          this.children.push(child);
        }
      }
      return this;
    },
    remove(...items) {
      for (const child of items) {
        const idx = this.children.indexOf(child);
        if (idx !== -1) {
          this.children.splice(idx, 1);
          child.parent = null;
        }
      }
      return this;
    },
    traverse(cb) {
      cb(this);
      for (const child of this.children) {
        if (typeof child.traverse === 'function') {
          child.traverse(cb);
        } else {
          cb(child);
        }
      }
    },
  };
}

export function inspectMeshReliefAndColorMetrics(object3D) {
  const xDepthPlanes = new Set();
  const zDepthPlanes = new Set();
  const yElevationPlanes = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const distinctColors = new Set();
  let totalVertices = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const px = Math.round(pos[i] * 1000) / 1000;
      const py = Math.round(pos[i + 1] * 1000) / 1000;
      const pz = Math.round(pos[i + 2] * 1000) / 1000;
      const maxY = Math.max(pos[i + 1], pos[i + 4], pos[i + 7], pos[i + 10]);
      const nx = norm[i];
      const ny = norm[i + 1];
      const nz = norm[i + 2];

      if (Math.abs(ny) > 0.5) {
        yElevationPlanes.add(py);
      } else if (maxY > 0.005 && Math.abs(nx) > 0.5) {
        xDepthPlanes.add(px);
        if (nx > 0) posXPlanes.add(px);
        else negXPlanes.add(px);
      } else if (maxY > 0.005 && Math.abs(nz) > 0.5) {
        zDepthPlanes.add(pz);
        if (nz > 0) posZPlanes.add(pz);
        else negZPlanes.add(pz);
      }

      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      distinctColors.add((r << 16) | (g << 8) | b);
    }
  }

  return Object.freeze({
    vertexCount: totalVertices,
    xDepthPlanes: xDepthPlanes.size,
    zDepthPlanes: zDepthPlanes.size,
    yElevationPlanes: yElevationPlanes.size,
    posXPlanes: posXPlanes.size,
    negXPlanes: negXPlanes.size,
    posZPlanes: posZPlanes.size,
    negZPlanes: negZPlanes.size,
    distinctColors: distinctColors.size,
  });
}

// ============================================================================
// PART A: 8 Leasable & Enterable Specialty Shop Building Shells (0.25m voxels)
// ============================================================================

export function computeShopBuildingLayout(spec) {
  const halfVoxX = spec.widthVox >> 1;
  const halfVoxZ = spec.depthVox >> 1;
  const storyVox = spec.storyVox;
  const totalWallVox = storyVox * spec.stories;
  const doorVoxW = (spec.doorVoxW & 1) === 0 ? spec.doorVoxW : spec.doorVoxW + 1;
  const doorHalfVox = doorVoxW >> 1;
  const doorVoxH = spec.doorVoxH;
  const partitionIz = Math.max(-halfVoxZ + 5, -3);

  const extraXSide = 4;
  const extraZFront = 5;
  const extraZBack = 4;
  const extraTopVox = 6;
  const topVoxY = totalWallVox + spec.roofSteps + extraTopVox;

  const gridMinX = -halfVoxX - extraXSide;
  const gridMaxX = halfVoxX - 1 + extraXSide;
  const gridMinZ = -halfVoxZ - extraZBack;
  const gridMaxZ = halfVoxZ - 1 + extraZFront;

  const widthM = spec.widthVox * BUILDING_VOXEL_SIZE_M;
  const depthM = spec.depthVox * BUILDING_VOXEL_SIZE_M;
  const halfW = widthM * 0.5;
  const halfD = depthM * 0.5;
  const doorClearWidthM = doorVoxW * BUILDING_VOXEL_SIZE_M;
  const doorClearHeightM = doorVoxH * BUILDING_VOXEL_SIZE_M;

  const plaqueIx = -doorHalfVox - 2;
  const signboardLocalOffset = Object.freeze({
    x: round4((plaqueIx + 0.5) * BUILDING_VOXEL_SIZE_M),
    y: 2.25,
    z: round4((halfVoxZ + 2.5) * BUILDING_VOXEL_SIZE_M),
  });

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(gridMinX * BUILDING_VOXEL_SIZE_M),
      y: FOUNDATION_SKIRT_MIN_Y,
      z: round4(gridMinZ * BUILDING_VOXEL_SIZE_M),
    }),
    max: Object.freeze({
      x: round4((gridMaxX + 1) * BUILDING_VOXEL_SIZE_M),
      y: round4((topVoxY + 1) * BUILDING_VOXEL_SIZE_M),
      z: round4((gridMaxZ + 1) * BUILDING_VOXEL_SIZE_M),
    }),
  });

  return {
    widthM,
    depthM,
    halfW,
    halfD,
    halfVoxX,
    halfVoxZ,
    storyVox,
    totalWallVox,
    doorVoxW,
    doorHalfVox,
    doorVoxH,
    roofSteps: spec.roofSteps,
    doorClearWidthM,
    doorClearHeightM,
    partitionIz,
    plaqueIx,
    signboardLocalOffset,
    topVoxY,
    gridMinX,
    gridMaxX,
    gridMinZ,
    gridMaxZ,
    bounds,
  };
}

function buildBuildingPalette(raw, shade) {
  return {
    foundation: modulateHexColor(raw.foundationHex, shade),
    foundationAlt: modulateHexColor(raw.foundationAltHex, shade),
    mossPlinth: modulateHexColor(raw.mossPlinthHex, shade),
    quoinStone: modulateHexColor(raw.quoinStoneHex, shade),
    wallPrimary: modulateHexColor(raw.wallPrimaryHex, shade),
    wallSecondary: modulateHexColor(raw.wallSecondaryHex, shade),
    timberFrame: modulateHexColor(raw.timberFrameHex, shade),
    floorTileA: modulateHexColor(raw.floorTileAHex, shade),
    floorTileB: modulateHexColor(raw.floorTileBHex, shade),
    threshold: modulateHexColor(raw.thresholdHex, shade),
    windowGlass: modulateHexColor(raw.windowGlassHex, shade),
    shutter: modulateHexColor(raw.shutterHex, shade),
    awningA: modulateHexColor(raw.awningA, shade),
    awningB: modulateHexColor(raw.awningB, shade),
    lanternGlow: modulateHexColor(raw.lanternGlowHex, Math.min(1.08, shade + 0.06)),
    foliageGreen: modulateHexColor(raw.foliageGreenHex, shade),
    foliageDark: modulateHexColor(raw.foliageDarkHex, shade),
    accentPropA: modulateHexColor(raw.accentPropAHex, shade),
    accentPropB: modulateHexColor(raw.accentPropBHex, shade),
    roofMain: modulateHexColor(raw.roofMainHex, shade),
    roofAlt: modulateHexColor(raw.roofAltHex, shade),
    roofRidge: modulateHexColor(raw.roofRidgeHex, shade),
    iron: modulateHexColor(raw.ironHex, shade),
  };
}

function stampSpecialtyShopSignature(grid, spec, layout, pal) {
  const { halfVoxX, halfVoxZ, storyVox, totalWallVox, doorHalfVox, roofSteps } = layout;
  const rightOutX = halfVoxX;
  const frontOutZ = halfVoxZ;
  const backOutZ = -halfVoxZ - 1;
  const motif = spec.shopMotif;

  if (motif === 'apothecary_herb_front') {
    grid.fillBox(rightOutX + 1, 0, -6, rightOutX + 3, 4, 4, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 2, 2, -5, rightOutX + 3, 3, 3, PART_FACADE_INTERIOR, pal.foliageGreen);
    grid.fillBox(doorHalfVox + 2, 0, frontOutZ + 1, doorHalfVox + 5, 2, frontOutZ + 2, PART_FACADE_INTERIOR, pal.accentPropA);
  } else if (motif === 'armory_plate_front') {
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 3, 4, -1, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightOutX + 2, 2, -4, rightOutX + 3, 5, -2, PART_METAL_GLOW, pal.accentPropA);
    grid.fillBox(rightOutX + 1, 0, 1, rightOutX + 3, 3, 4, PART_FACADE_INTERIOR, pal.timberFrame);
  } else if (motif === 'bookhall_bay_front') {
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 2, 4, 4, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 2, 1, -4, rightOutX + 2, 3, 3, PART_FACADE_INTERIOR, pal.accentPropB);
    grid.fillBox(-3, storyVox, frontOutZ, 2, storyVox + 2, frontOutZ + 1, PART_FACADE_INTERIOR, pal.timberFrame);
  } else if (motif === 'bakery_oven_front') {
    const oy = totalWallVox + roofSteps + 2;
    grid.fillBox(-halfVoxX + 3, 0, backOutZ - 1, -halfVoxX + 6, oy, backOutZ + 1, PART_MASONRY, pal.wallSecondary);
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 3, 2, 4, PART_FACADE_INTERIOR, pal.accentPropB);
    grid.fillBox(rightOutX + 1, 2, -3, rightOutX + 2, 3, 2, PART_FACADE_INTERIOR, pal.accentPropA);
  } else if (motif === 'tailor_drapery_front') {
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 3, 4, 4, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 2, 1, -4, rightOutX + 3, 3, -1, PART_FACADE_INTERIOR, pal.accentPropA);
    grid.fillBox(rightOutX + 2, 1, 0, rightOutX + 3, 3, 3, PART_FACADE_INTERIOR, pal.accentPropB);
  } else if (motif === 'luthier_acoustic_front') {
    grid.fillBox(-2, totalWallVox - 4, frontOutZ + 1, 1, totalWallVox, frontOutZ + 1, PART_METAL_GLOW, pal.accentPropA);
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 3, 3, 4, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 2, 3, -3, rightOutX + 3, 4, 2, PART_FACADE_INTERIOR, pal.accentPropB);
  } else if (motif === 'exchange_vault_front') {
    grid.fillBox(rightOutX + 1, 0, -5, rightOutX + 3, 4, 3, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightOutX + 3, 1, -4, rightOutX + 3, 3, 2, PART_METAL_GLOW, pal.iron);
    grid.fillBox(doorHalfVox + 2, 0, frontOutZ + 1, doorHalfVox + 4, 3, frontOutZ + 2, PART_METAL_GLOW, pal.accentPropA);
  } else {
    grid.fillBox(-3, totalWallVox - 3, frontOutZ + 1, 2, totalWallVox - 1, frontOutZ + 2, PART_FACADE_INTERIOR, pal.accentPropA);
    grid.fillBox(rightOutX + 1, 0, -6, rightOutX + 3, 4, 4, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 2, 1, -4, rightOutX + 3, 3, 2, PART_FACADE_INTERIOR, pal.accentPropB);
  }
}

export function stampShopBuildingGrid(spec, options = {}) {
  const layout = computeShopBuildingLayout(spec);
  const rawState = options.prosperityState || options.ageState || 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[rawState] ?? 1.0;
  const pal = buildBuildingPalette(spec.palette, shade);

  const {
    halfVoxX,
    halfVoxZ,
    storyVox,
    totalWallVox,
    doorHalfVox,
    doorVoxH,
    partitionIz,
    plaqueIx,
    topVoxY,
    gridMinX,
    gridMaxX,
    gridMinZ,
    gridMaxZ,
  } = layout;

  const grid = new MicroVoxelGrid3D(
    gridMinX,
    gridMaxX,
    FOUNDATION_MIN_VY,
    topVoxY,
    gridMinZ,
    gridMaxZ
  );

  const frontInnerIz = halfVoxZ - 2;
  const frontMainIz = halfVoxZ - 1;
  const backMainIz = -halfVoxZ;
  const backInnerIz = -halfVoxZ + 1;
  const leftMainIx = -halfVoxX;
  const rightMainIx = halfVoxX - 1;

  // 1. Submerged -2.25m Foundation Skirt & Yard Apron
  grid.fillBox(
    gridMinX + 1,
    FOUNDATION_MIN_VY,
    gridMinZ + 1,
    gridMaxX - 1,
    -5,
    gridMaxZ - 1,
    PART_MASONRY,
    pal.foundationAlt
  );
  grid.fillBox(
    leftMainIx - 2,
    -4,
    backMainIz - 2,
    rightMainIx + 2,
    -1,
    frontMainIz + 2,
    PART_MASONRY,
    pal.foundation
  );
  grid.fillBox(
    gridMinX + 1,
    -4,
    gridMinZ + 1,
    gridMaxX - 1,
    -1,
    gridMaxZ - 1,
    PART_FLOOR,
    pal.threshold
  );

  // 2. Enterable Salesroom & Back Workshop Floor (vy = -1)
  grid.fillBox(
    leftMainIx + 1,
    -1,
    backInnerIz + 1,
    rightMainIx - 1,
    -1,
    frontInnerIz - 1,
    PART_FLOOR,
    pal.floorTileA
  );
  grid.fillBox(-2, -1, backInnerIz + 2, 1, -1, frontInnerIz - 1, PART_FLOOR, pal.floorTileB);

  // 3. Double-Thick Perimeter Core Walls
  grid.fillBox(leftMainIx, 0, frontInnerIz, rightMainIx, 1, frontMainIz, PART_MASONRY, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, rightMainIx, 1, backInnerIz, PART_MASONRY, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, leftMainIx + 1, 1, frontMainIz, PART_MASONRY, pal.wallSecondary);
  grid.fillBox(rightMainIx - 1, 0, backMainIz, rightMainIx, 1, frontMainIz, PART_MASONRY, pal.wallSecondary);

  grid.fillBox(leftMainIx, 2, frontInnerIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);
  grid.fillBox(leftMainIx, 2, backMainIz, rightMainIx, totalWallVox - 1, backInnerIz, PART_MASONRY, pal.wallPrimary);
  grid.fillBox(leftMainIx, 2, backMainIz, leftMainIx + 1, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);
  grid.fillBox(rightMainIx - 1, 2, backMainIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);

  // 4. Four-Sided Plinth, Base Course & Interlocking Corner Quoins
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, rightMainIx + 1, 0, halfVoxZ, PART_MASONRY, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz - 1, rightMainIx + 1, 0, backMainIz - 1, PART_MASONRY, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz, leftMainIx - 1, 0, frontMainIz, PART_MASONRY, pal.mossPlinth);
  grid.fillBox(rightMainIx + 1, 0, backMainIz, rightMainIx + 1, 0, frontMainIz, PART_MASONRY, pal.mossPlinth);

  grid.fillBox(leftMainIx - 1, 1, halfVoxZ, rightMainIx + 1, 1, halfVoxZ, PART_MASONRY, pal.foundation);
  grid.fillBox(leftMainIx - 1, 1, backMainIz - 1, rightMainIx + 1, 1, backMainIz - 1, PART_MASONRY, pal.foundation);
  grid.fillBox(leftMainIx - 1, 1, backMainIz, leftMainIx - 1, 1, frontMainIz, PART_MASONRY, pal.foundation);
  grid.fillBox(rightMainIx + 1, 1, backMainIz, rightMainIx + 1, 1, frontMainIz, PART_MASONRY, pal.foundation);

  const quoinStep = spec.stories >= 2 ? 7 : 4;
  for (let vy = 2, course = 0; vy < totalWallVox - 1; vy += quoinStep, course += 1) {
    const vyTop = Math.min(totalWallVox - 2, vy + quoinStep - 1);
    if ((course & 1) === 0) {
      grid.fillBox(leftMainIx - 1, vy, halfVoxZ, leftMainIx, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx, vy, halfVoxZ, rightMainIx + 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(leftMainIx - 1, vy, backMainIz - 1, leftMainIx, vyTop, backMainIz - 1, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx, vy, backMainIz - 1, rightMainIx + 1, vyTop, backMainIz - 1, PART_MASONRY, pal.quoinStone);
    } else {
      grid.fillBox(leftMainIx - 1, vy, frontMainIz - 1, leftMainIx - 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx + 1, vy, frontMainIz - 1, rightMainIx + 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(leftMainIx - 1, vy, backMainIz - 1, leftMainIx - 1, vyTop, backMainIz + 1, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx + 1, vy, backMainIz - 1, rightMainIx + 1, vyTop, backMainIz + 1, PART_MASONRY, pal.quoinStone);
    }
  }

  // 5. Four-Sided Pilasters & Crown Beam
  const pilasterStep = 5;
  for (let ix = leftMainIx + pilasterStep; ix <= rightMainIx - 2; ix += pilasterStep) {
    grid.fillBox(ix, 2, backMainIz - 1, ix, totalWallVox - 2, backMainIz - 1, PART_MASONRY, pal.timberFrame);
    if (ix < -doorHalfVox - 1 || ix > doorHalfVox) {
      grid.fillBox(ix, 2, halfVoxZ, ix, totalWallVox - 2, halfVoxZ, PART_MASONRY, pal.timberFrame);
    } else if (totalWallVox - 2 > doorVoxH + 2) {
      grid.fillBox(ix, doorVoxH + 2, halfVoxZ, ix, totalWallVox - 2, halfVoxZ, PART_MASONRY, pal.timberFrame);
    }
  }
  for (let iz = backMainIz + pilasterStep; iz <= frontMainIz - 2; iz += pilasterStep) {
    grid.fillBox(leftMainIx - 1, 2, iz, leftMainIx - 1, totalWallVox - 2, iz, PART_MASONRY, pal.timberFrame);
    grid.fillBox(rightMainIx + 1, 2, iz, rightMainIx + 1, totalWallVox - 2, iz, PART_MASONRY, pal.timberFrame);
  }
  const crownVy = totalWallVox - 1;
  grid.fillBox(leftMainIx - 1, crownVy, halfVoxZ, rightMainIx + 1, crownVy, halfVoxZ, PART_MASONRY, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz - 1, rightMainIx + 1, crownVy, backMainIz - 1, PART_MASONRY, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz, leftMainIx - 1, crownVy, frontMainIz, PART_MASONRY, pal.timberFrame);
  grid.fillBox(rightMainIx + 1, crownVy, backMainIz, rightMainIx + 1, crownVy, frontMainIz, PART_MASONRY, pal.timberFrame);

  // 6. Four-Sided Display Windows, Sills, Shutters & Window Displays
  const leftWinX0 = leftMainIx + 3;
  const leftWinX1 = Math.max(leftWinX0 + 3, -doorHalfVox - 3);
  const rightWinX0 = doorHalfVox + 2;
  const rightWinX1 = Math.max(rightWinX0 + 3, rightMainIx - 3);

  for (const [wx0, wx1] of [[leftWinX0, leftWinX1], [rightWinX0, rightWinX1]]) {
    if (wx1 - wx0 < 3) continue;
    const midWx = Math.floor((wx0 + wx1) * 0.5);
    grid.carveBox(wx0, 3, frontMainIz, wx1, 8, halfVoxZ);
    grid.fillBox(wx0 - 1, 2, frontMainIz, wx1 + 1, 2, halfVoxZ, PART_MASONRY, pal.quoinStone);
    grid.fillBox(wx0, 3, frontInnerIz, wx1, 8, frontInnerIz, PART_FACADE_INTERIOR, pal.windowGlass);
    grid.fillBox(midWx, 3, frontMainIz, midWx, 8, frontMainIz, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(wx0, 5, frontMainIz, wx1, 5, frontMainIz, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(wx0 - 1, 3, halfVoxZ, wx0 - 1, 8, halfVoxZ, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(wx1 + 1, 3, halfVoxZ, wx1 + 1, 8, halfVoxZ, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(wx0 + 1, 0, frontInnerIz - 1, wx1 - 1, 3, frontInnerIz - 1, PART_FACADE_INTERIOR, pal.accentPropB);
  }

  for (const [wx0, wx1] of [[leftMainIx + 4, -3], [2, rightMainIx - 4]]) {
    if (wx1 - wx0 < 3) continue;
    grid.fillBox(wx0 - 1, 3, backMainIz - 1, wx1 + 1, 3, backMainIz - 1, PART_MASONRY, pal.quoinStone);
    grid.fillBox(wx0, 4, backMainIz - 1, wx1, 8, backMainIz - 1, PART_FACADE_INTERIOR, pal.windowGlass);
    grid.fillBox(wx0 - 1, 4, backMainIz - 1, wx0 - 1, 8, backMainIz - 1, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(wx1 + 1, 4, backMainIz - 1, wx1 + 1, 8, backMainIz - 1, PART_FACADE_INTERIOR, pal.shutter);
  }

  for (const wz of [backInnerIz + 5, frontInnerIz - 5]) {
    if (wz - 2 <= backInnerIz || wz + 2 >= frontInnerIz) continue;
    grid.fillBox(leftMainIx - 1, 3, wz - 1, leftMainIx - 1, 3, wz + 1, PART_MASONRY, pal.quoinStone);
    grid.fillBox(leftMainIx - 1, 4, wz - 2, leftMainIx - 1, 8, wz - 2, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(leftMainIx - 1, 4, wz + 2, leftMainIx - 1, 8, wz + 2, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(leftMainIx - 1, 4, wz - 1, leftMainIx - 1, 4, wz + 1, PART_FACADE_INTERIOR, pal.foliageGreen);
    grid.fillBox(leftMainIx - 1, 5, wz - 1, leftMainIx - 1, 8, wz + 1, PART_FACADE_INTERIOR, pal.windowGlass);

    grid.fillBox(rightMainIx + 1, 3, wz - 1, rightMainIx + 1, 3, wz + 1, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightMainIx + 1, 4, wz - 2, rightMainIx + 1, 8, wz - 2, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(rightMainIx + 1, 4, wz + 2, rightMainIx + 1, 8, wz + 2, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(rightMainIx + 1, 4, wz - 1, rightMainIx + 1, 4, wz + 1, PART_FACADE_INTERIOR, pal.foliageGreen);
    grid.fillBox(rightMainIx + 1, 5, wz - 1, rightMainIx + 1, 8, wz + 1, PART_FACADE_INTERIOR, pal.windowGlass);
  }

  if (spec.stories >= 2) {
    const uwy0 = storyVox + 4;
    const uwy1 = Math.min(totalWallVox - 3, storyVox + 8);
    if (uwy1 > uwy0 + 1) {
      for (const [ux0, ux1] of [[leftWinX0, leftWinX0 + 3], [rightWinX1 - 3, rightWinX1]]) {
        grid.fillBox(ux0, uwy0, halfVoxZ, ux1, uwy1, halfVoxZ, PART_FACADE_INTERIOR, pal.windowGlass);
        grid.fillBox(ux0 - 1, uwy0, halfVoxZ, ux0 - 1, uwy1, halfVoxZ, PART_FACADE_INTERIOR, pal.shutter);
        grid.fillBox(ux1 + 1, uwy0, halfVoxZ, ux1 + 1, uwy1, halfVoxZ, PART_FACADE_INTERIOR, pal.shutter);
        grid.fillBox(ux0, uwy0 - 1, halfVoxZ, ux1, uwy0 - 1, halfVoxZ, PART_MASONRY, pal.quoinStone);
        grid.fillBox(ux0, uwy0, backMainIz - 1, ux1, uwy1, backMainIz - 1, PART_FACADE_INTERIOR, pal.windowGlass);
      }
    }
  }

  // 7. Storefront Porch, Striped Awning, Hanging Iron Trade Signboard, Lanterns & 4-Sided Props
  const porchZ = halfVoxZ + 2;
  grid.fillBox(-doorHalfVox - 1, 0, halfVoxZ, -doorHalfVox - 1, doorVoxH, porchZ, PART_MASONRY, pal.timberFrame);
  grid.fillBox(doorHalfVox, 0, halfVoxZ, doorHalfVox, doorVoxH, porchZ, PART_MASONRY, pal.timberFrame);
  grid.fillBox(-doorHalfVox - 2, doorVoxH + 1, halfVoxZ, doorHalfVox + 1, doorVoxH + 1, porchZ + 1, PART_ROOF, pal.roofAlt);
  grid.fillBox(-doorHalfVox, doorVoxH + 2, halfVoxZ, doorHalfVox - 1, doorVoxH + 2, porchZ, PART_ROOF, pal.roofRidge);

  for (const [ax0, ax1] of [[leftWinX0 - 1, leftWinX1 + 1], [rightWinX0 - 1, rightWinX1 + 1]]) {
    if (ax1 <= ax0 + 1) continue;
    grid.fillBox(ax0, 9, halfVoxZ, ax1, 9, halfVoxZ, PART_FACADE_INTERIOR, pal.awningA);
    for (let ix = ax0; ix <= ax1; ix += 1) {
      const sc = (Math.floor((ix - ax0) / 3) & 1) === 0 ? pal.awningA : pal.awningB;
      grid.set(ix, 8, halfVoxZ, PART_FACADE_INTERIOR, sc);
      grid.set(ix, 8, halfVoxZ + 1, PART_FACADE_INTERIOR, sc);
    }
  }

  grid.fillBox(plaqueIx, 9, halfVoxZ, plaqueIx, 10, halfVoxZ + 3, PART_METAL_GLOW, pal.iron);
  grid.fillBox(plaqueIx, 7, halfVoxZ + 2, plaqueIx, 8, halfVoxZ + 3, PART_FACADE_INTERIOR, pal.accentPropB);
  grid.fillBox(plaqueIx - 1, 7, halfVoxZ + 2, plaqueIx + 1, 8, halfVoxZ + 2, PART_METAL_GLOW, pal.accentPropA);

  for (const lx of [-doorHalfVox - 1, doorHalfVox]) {
    grid.set(lx, 7, porchZ + 1, PART_METAL_GLOW, pal.iron);
    grid.set(lx, 6, porchZ + 1, PART_METAL_GLOW, pal.lanternGlow);
  }

  grid.fillBox(-3, 0, backMainIz - 3, 2, 3, backMainIz - 1, PART_FACADE_INTERIOR, pal.timberFrame);
  grid.fillBox(-4, 4, backMainIz - 3, 3, 4, backMainIz - 1, PART_ROOF, pal.roofAlt);
  grid.fillBox(4, 0, backMainIz - 2, 7, 2, backMainIz - 1, PART_FACADE_INTERIOR, pal.accentPropB);
  grid.set(0, 6, backMainIz - 1, PART_METAL_GLOW, pal.lanternGlow);
  grid.set(0, 7, backMainIz - 1, PART_METAL_GLOW, pal.iron);

  grid.fillBox(leftMainIx - 3, 0, -2, leftMainIx - 2, 2, 3, PART_FACADE_INTERIOR, pal.accentPropB);
  grid.fillBox(leftMainIx - 3, 2, -1, leftMainIx - 2, 2, 1, PART_METAL_GLOW, pal.iron);
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, leftMainIx - 1, Math.min(totalWallVox - 2, 11), halfVoxZ, PART_FACADE_INTERIOR, pal.foliageDark);
  grid.fillBox(leftMainIx, 2, halfVoxZ, leftMainIx, 8, halfVoxZ, PART_FACADE_INTERIOR, pal.foliageGreen);

  stampSpecialtyShopSignature(grid, spec, layout, pal);

  // 8. Interior Salesroom Counter, Wall Shelving Bays, Partition Arch & Back Workshop Bench
  grid.fillBox(leftMainIx + 2, 0, partitionIz, rightMainIx - 2, storyVox - 1, partitionIz, PART_MASONRY, pal.wallSecondary);
  grid.carveBox(-3, 0, partitionIz, 2, 8, partitionIz);
  grid.fillBox(-3, -1, partitionIz, 2, -1, partitionIz, PART_FLOOR, pal.threshold);

  // Built-in shopkeeper service counter, wall display shelves & back craft bench
  grid.fillBox(leftMainIx + 3, 0, partitionIz + 3, -4, 3, partitionIz + 4, PART_FACADE_INTERIOR, pal.timberFrame);
  grid.fillBox(leftMainIx + 3, 4, partitionIz + 3, -4, 4, partitionIz + 4, PART_METAL_GLOW, pal.accentPropA);
  grid.fillBox(leftMainIx + 2, 0, partitionIz + 5, leftMainIx + 3, 8, frontInnerIz - 3, PART_FACADE_INTERIOR, pal.timberFrame);
  grid.fillBox(rightMainIx - 3, 0, partitionIz + 5, rightMainIx - 2, 8, frontInnerIz - 3, PART_FACADE_INTERIOR, pal.timberFrame);
  grid.fillBox(3, 0, backInnerIz + 2, rightMainIx - 3, 3, backInnerIz + 4, PART_FACADE_INTERIOR, pal.accentPropB);

  for (let s = 1; s < spec.stories; s += 1) {
    const floorVy = s * storyVox - 1;
    grid.fillBox(leftMainIx + 2, floorVy, backInnerIz + 1, rightMainIx - 2, floorVy, frontInnerIz - 1, PART_FLOOR, pal.floorTileA);
    const stairX0 = rightMainIx - 4;
    const stairX1 = rightMainIx - 2;
    grid.carveBox(stairX0, floorVy, partitionIz + 2, stairX1, floorVy, partitionIz + 5);
    for (let step = 0; step < 4; step += 1) {
      const iz = partitionIz + 5 - step;
      const topY = Math.min(floorVy, (s - 1) * storyVox + Math.round(((step + 1) * storyVox) / 4));
      grid.fillBox(stairX0, (s - 1) * storyVox, iz, stairX1, topY, iz, PART_FLOOR, pal.timberFrame);
    }
  }

  // 9. Unobstructed Main Entrance Passage (>= 2.0m >= 1.6m Clear!)
  grid.carveBox(-doorHalfVox, 0, frontInnerIz, doorHalfVox - 1, doorVoxH - 1, gridMaxZ);
  grid.fillBox(-doorHalfVox, -1, frontInnerIz, doorHalfVox - 1, -1, porchZ, PART_FLOOR, pal.threshold);

  // 10. Four-Sided Overhanging Roof, Dormer & Hearth Chimney
  const eaveLeftX = leftMainIx - 2;
  const eaveRightX = rightMainIx + 2;
  const eaveBackZ = backMainIz - 2;
  const eaveFrontZ = halfVoxZ + 1;

  for (let iz = backMainIz + 2; iz <= frontMainIz - 2; iz += 8) {
    grid.fillBox(eaveLeftX, totalWallVox - 1, iz, leftMainIx - 1, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
    grid.fillBox(rightMainIx + 1, totalWallVox - 1, iz, eaveRightX, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
  }
  for (let ix = leftMainIx + 3; ix <= rightMainIx - 3; ix += 8) {
    grid.fillBox(ix, totalWallVox - 1, eaveBackZ, ix, totalWallVox - 1, backMainIz - 1, PART_ROOF, pal.timberFrame);
    grid.fillBox(ix, totalWallVox - 1, halfVoxZ, ix, totalWallVox - 1, eaveFrontZ, PART_ROOF, pal.timberFrame);
  }

  const roofSteps = spec.roofSteps;
  if (spec.roofStyle === 'gable_pitched') {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const x0 = eaveLeftX + r * 2;
      const x1 = eaveRightX - r * 2;
      if (x0 > x1) break;
      const tileHex = (r & 1) === 0 ? pal.roofMain : pal.roofAlt;
      if (r === roofSteps - 1 || x1 - x0 <= 4) {
        grid.fillBox(x0, vy, eaveBackZ, x1, vy, eaveFrontZ, PART_ROOF, pal.roofRidge);
      } else {
        grid.fillBox(x0, vy, eaveBackZ, x0 + 2, vy, eaveFrontZ, PART_ROOF, tileHex);
        grid.fillBox(x1 - 2, vy, eaveBackZ, x1, vy, eaveFrontZ, PART_ROOF, tileHex);
        const gx0 = Math.max(leftMainIx, x0 + 1);
        const gx1 = Math.min(rightMainIx, x1 - 1);
        if (gx1 >= gx0) {
          grid.fillBox(gx0, vy, frontMainIz, gx1, vy, frontMainIz, PART_MASONRY, pal.wallPrimary);
          grid.fillBox(gx0, vy, backMainIz, gx1, vy, backMainIz, PART_MASONRY, pal.wallPrimary);
        }
      }
    }
  } else {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const x0 = eaveLeftX + r * 2;
      const x1 = eaveRightX - r * 2;
      const z0 = eaveBackZ + r * 2;
      const z1 = eaveFrontZ - r * 2;
      if (x0 > x1 || z0 > z1) break;
      const tileHex = (r & 1) === 0 ? pal.roofMain : pal.roofAlt;
      if (r === roofSteps - 1 || x1 - x0 <= 4 || z1 - z0 <= 4) {
        grid.fillBox(x0, vy, z0, x1, vy, z1, PART_ROOF, pal.roofRidge);
      } else {
        grid.fillBox(x0, vy, z0, x1, vy, z0 + 2, PART_ROOF, tileHex);
        grid.fillBox(x0, vy, z1 - 2, x1, vy, z1, PART_ROOF, tileHex);
        grid.fillBox(x0, vy, z0 + 2, x0 + 2, vy, z1 - 2, PART_ROOF, tileHex);
        grid.fillBox(x1 - 2, vy, z0 + 2, x1, vy, z1 - 2, PART_ROOF, tileHex);
      }
    }
  }

  grid.fillBox(leftMainIx - 1, totalWallVox + 1, -2, leftMainIx + 2, totalWallVox + 2, 2, PART_ROOF, pal.wallPrimary);
  grid.fillBox(leftMainIx - 1, totalWallVox + 1, -1, leftMainIx - 1, totalWallVox + 2, 1, PART_FACADE_INTERIOR, pal.windowGlass);
  grid.fillBox(leftMainIx - 2, totalWallVox + 3, -3, leftMainIx + 2, totalWallVox + 3, 3, PART_ROOF, pal.roofRidge);

  const chX0 = rightMainIx - 4;
  const chX1 = rightMainIx - 3;
  const chTop = totalWallVox + roofSteps + 2;
  grid.fillBox(chX0, 0, backMainIz, chX1, totalWallVox - 1, backInnerIz, PART_MASONRY, pal.quoinStone);
  grid.fillBox(chX0, totalWallVox, backMainIz, chX1, chTop, backInnerIz, PART_ROOF, pal.quoinStone);
  grid.fillBox(chX0 - 1, chTop + 1, backMainIz - 1, chX1 + 1, chTop + 1, backInnerIz + 1, PART_ROOF, pal.foundationAlt);

  return { grid, layout };
}

export function buildShopBuildingVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid } = stampShopBuildingGrid(spec, {
    prosperityState: ctx?.prosperityState,
    ageState: ctx?.ageState,
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildShopBuildingVisual] Floating voxels detected in "${spec.id}" (${connectivity.floatingVoxelCount})`
    );
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveSharedMaterial(materialKey, isMetal = false) {
    if (externalMaterials && externalMaterials[materialKey]) {
      return externalMaterials[materialKey];
    }
    const created = createIsomorphicSharedMaterial(threeNs, materialKey, isMetal);
    if (scope && typeof scope.retain === 'function') {
      const handle = scope.retain(created, {
        kind: 'material',
        sharedKey: materialKey,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(handle);
      return handle.value || created;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  const matMasonry = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[0], false);
  const matFloor = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[1], false);
  const matFacade = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[2], false);
  const matMetal = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[3], true);
  const matRoof = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[4], false);

  const partSpecs = [
    { part: PART_MASONRY, name: `${spec.id}_masonry_and_timber`, detachableRoof: false, material: matMasonry },
    { part: PART_FLOOR, name: `${spec.id}_floors_and_apron`, detachableRoof: false, material: matFloor },
    { part: PART_FACADE_INTERIOR, name: `${spec.id}_facade_and_interior`, detachableRoof: false, material: matFacade },
    { part: PART_METAL_GLOW, name: `${spec.id}_metalwork_and_lanterns`, detachableRoof: false, material: matMetal },
    { part: PART_ROOF, name: `${spec.id}_detachable_roof`, detachableRoof: true, material: matRoof },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;
  let roofMeshRef = null;

  for (const ps of partSpecs) {
    const boxes = greedyMerge3DBoxesForPart(grid, ps.part);
    const buffers = buildBuffersFromGreedyBoxes(grid, boxes, BUILDING_VOXEL_SIZE_M, PART_ROOF);
    totalPrimitives += boxes.length;
    totalVertices += buffers.vertexCount;
    totalQuads += buffers.quadCount;

    const geom = createIsomorphicBufferGeometry(threeNs, buffers, `${ps.name}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes: buffers.estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createIsomorphicMesh(threeNs, geom, ps.material, ps.name);
    mesh.userData = {
      assetId: spec.id,
      detachableRoof: ps.detachableRoof,
      mergedBoxCount: boxes.length,
      quadCount: buffers.quadCount,
      vertexCount: buffers.vertexCount,
    };

    if (ps.detachableRoof) {
      roofMeshRef = mesh;
      if (ctx?.cutawayRoof === true) {
        mesh.visible = false;
      }
    }

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(mesh, {
          kind: 'mesh',
          estimatedGpuBytes: 0,
        })
      );
    }
    rootGroup.add(mesh);
  }

  const reliefMetrics = inspectMeshReliefAndColorMetrics(rootGroup);

  rootGroup.userData = {
    assetId: spec.id,
    domain: 'premises',
    category: 'building',
    polityId: spec.polityId,
    stories: spec.stories,
    roofMesh: roofMeshRef,
    setRoofCutaway(hidden) {
      if (roofMeshRef) {
        roofMeshRef.visible = !Boolean(hidden);
      }
    },
    reliefMetrics,
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount: totalPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: partSpecs.length,
    }),
  };

  let isDisposed = false;
  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!scope || !scope.disposed) {
          h.release();
        }
      }
    }
    retainedHandles.length = 0;

    for (const d of ownedFallbackDisposables) {
      if (d && typeof d.dispose === 'function') {
        d.dispose();
      }
    }
    ownedFallbackDisposables.length = 0;

    if (Array.isArray(rootGroup.children)) {
      for (const child of [...rootGroup.children]) {
        if (typeof rootGroup.remove === 'function') {
          rootGroup.remove(child);
        }
      }
    }
  }

  return {
    assetId: spec.id,
    object3D: rootGroup,
    get disposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}

// ============================================================================
// PART B: 20 High-Precision Placeable Interior Shop & Guild Furnishings (0.06m)
// ============================================================================

export function computeFurnishingLayout(spec) {
  const halfX = spec.voxW >> 1;
  const halfZ = spec.voxD >> 1;
  const minX = -halfX;
  const maxX = halfX - 1;
  const minY = 0;
  const maxY = spec.voxH - 1;
  const minZ = -halfZ;
  const maxZ = halfZ - 1;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(minX * FURNISHING_VOXEL_SIZE_M),
      y: 0,
      z: round4(minZ * FURNISHING_VOXEL_SIZE_M),
    }),
    max: Object.freeze({
      x: round4((maxX + 1) * FURNISHING_VOXEL_SIZE_M),
      y: round4((maxY + 1) * FURNISHING_VOXEL_SIZE_M),
      z: round4((maxZ + 1) * FURNISHING_VOXEL_SIZE_M),
    }),
  });

  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    halfX,
    halfZ,
    bounds,
  };
}

function buildFurnishingPalette(raw, shade) {
  return {
    woodDark: modulateHexColor(raw.woodDark, shade),
    woodMain: modulateHexColor(raw.woodMain, shade),
    woodLight: modulateHexColor(raw.woodLight, shade),
    stoneBase: modulateHexColor(raw.stoneBase, shade),
    stoneTrim: modulateHexColor(raw.stoneTrim, shade),
    metalDark: modulateHexColor(raw.metalDark, shade),
    brass: modulateHexColor(raw.brass, shade),
    glass: modulateHexColor(raw.glass, Math.min(1.08, shade + 0.04)),
    clothA: modulateHexColor(raw.clothA, shade),
    clothB: modulateHexColor(raw.clothB, shade),
    accentA: modulateHexColor(raw.accentA, shade),
    accentB: modulateHexColor(raw.accentB, shade),
  };
}

export function stampInteriorFurnishingGrid(spec, options = {}) {
  const layout = computeFurnishingLayout(spec);
  const rawState = options.prosperityState || options.ageState || 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[rawState] ?? 1.0;
  const p = buildFurnishingPalette(spec.palette, shade);

  const { minX, maxX, minY, maxY, minZ, maxZ } = layout;
  const grid = new MicroVoxelGrid3D(minX, maxX, minY, maxY, minZ, maxZ);

  const W = PART_FURN_WOOD_STONE;
  const M = PART_FURN_METAL_GLASS;

  if (spec.recipeKind === 'tall_cabinet') {
    // Grounded corner legs + stone moisture shoes + lower kickplate + cabinet frame
    grid.fillBox(minX, 0, minZ, minX + 2, 2, minZ + 2, W, p.stoneBase);
    grid.fillBox(maxX - 2, 0, minZ, maxX, 2, minZ + 2, W, p.stoneBase);
    grid.fillBox(minX, 0, maxZ - 2, minX + 2, 2, maxZ, W, p.stoneBase);
    grid.fillBox(maxX - 2, 0, maxZ - 2, maxX, 2, maxZ, W, p.stoneBase);
    grid.fillBox(minX + 1, 2, minZ + 1, maxX - 1, 3, maxZ - 1, W, p.stoneTrim);

    // Side & rear wood panels + top cornice
    grid.fillBox(minX, 3, minZ, minX + 1, maxY - 2, maxZ, W, p.woodDark);
    grid.fillBox(maxX - 1, 3, minZ, maxX, maxY - 2, maxZ, W, p.woodDark);
    grid.fillBox(minX + 2, 3, minZ, maxX - 2, maxY - 2, minZ + 1, W, p.woodMain);
    grid.fillBox(minX, maxY - 1, minZ, maxX, maxY, maxZ, W, p.woodDark);
    grid.fillBox(minX + 1, maxY - 2, maxZ, maxX - 1, maxY - 2, maxZ, M, p.brass);

    // Base drawer bank (y = 4..9)
    grid.fillBox(minX + 2, 4, minZ + 2, maxX - 2, 9, maxZ - 1, W, p.woodLight);
    grid.fillBox(-3, 6, maxZ, -2, 7, maxZ, M, p.brass);
    grid.fillBox(2, 6, maxZ, 3, 7, maxZ, M, p.brass);
    grid.fillBox(-1, 4, maxZ, 0, 9, maxZ, M, p.metalDark);

    if (spec.recipeVariant === 'specimen_case') {
      // Glazed display vitrine with brass corner mullions & mounted eagle/antler specimens
      grid.fillBox(minX + 2, 10, minZ + 2, maxX - 2, 11, maxZ - 1, W, p.clothA);
      grid.fillBox(minX + 2, 12, maxZ - 1, maxX - 2, maxY - 3, maxZ - 1, M, p.glass);
      grid.fillBox(-1, 10, maxZ, 0, maxY - 3, maxZ, M, p.brass);
      grid.fillBox(-6, 12, -1, -2, 23, 2, W, p.accentA);
      grid.fillBox(-5, 24, 0, -3, 27, 2, W, p.clothB);
      grid.fillBox(2, 12, -1, 6, 21, 2, W, p.woodLight);
      grid.fillBox(3, 22, 0, 5, 28, 2, M, p.accentB);
    } else if (spec.recipeVariant === 'dossier_cabinet') {
      // Multi-column guild archive drawers with brass label plates, ledger scrolls & wax seals
      const shelfYs = [10, 16, 22, 28];
      for (let idx = 0; idx < shelfYs.length; idx += 1) {
        const sy = shelfYs[idx];
        grid.fillBox(minX + 2, sy, minZ + 2, maxX - 2, sy + 1, maxZ - 1, W, p.woodDark);
        if (sy + 4 <= maxY - 3) {
          grid.fillBox(minX + 3, sy + 2, minZ + 2, -2, sy + 4, maxZ - 1, W, (idx & 1) === 0 ? p.clothA : p.clothB);
          grid.fillBox(2, sy + 2, minZ + 2, maxX - 3, sy + 4, maxZ - 1, W, (idx & 1) === 0 ? p.glass : p.accentB);
          grid.fillBox(-7, sy + 3, maxZ, -5, sy + 3, maxZ, M, p.brass);
          grid.fillBox(5, sy + 3, maxZ, 7, sy + 3, maxZ, M, p.accentA);
        }
      }
      grid.fillBox(-1, 10, minZ + 2, 0, maxY - 3, maxZ, W, p.woodDark);
    } else {
      // Slatted herb dryer / warm-water dough proofer shelves with trays & copper pan
      grid.fillBox(minX + 3, 5, maxZ, maxX - 3, 5, maxZ, M, p.accentB);
      const shelfYs = [10, 15, 20, 25];
      for (let idx = 0; idx < shelfYs.length; idx += 1) {
        const sy = shelfYs[idx];
        if (sy + 3 > maxY - 2) break;
        grid.fillBox(minX + 2, sy, minZ + 2, maxX - 2, sy, maxZ - 1, W, p.woodLight);
        const trayCol = idx % 3 === 0 ? p.clothA : idx % 3 === 1 ? p.clothB : p.accentA;
        grid.fillBox(minX + 3, sy + 1, minZ + 3, -1, sy + 2, maxZ - 2, W, trayCol);
        grid.fillBox(1, sy + 1, minZ + 3, maxX - 3, sy + 2, maxZ - 2, W, idx % 2 === 0 ? p.accentA : p.glass);
        grid.fillBox(minX + 2, sy + 1, maxZ, maxX - 2, sy + 1, maxZ, W, p.woodMain);
      }
      grid.fillBox(maxX, 14, 0, maxX, 18, 1, M, p.glass);
    }
  } else if (spec.recipeKind === 'pedestal_stand') {
    // Heavy cross-footed stone & iron-banded timber pedestal + central post
    grid.fillBox(minX + 1, 0, -2, maxX - 1, 2, 1, W, p.stoneBase);
    grid.fillBox(-2, 0, minZ + 1, 1, 2, maxZ - 1, W, p.stoneBase);
    grid.fillBox(-3, 2, -3, 2, 4, 2, W, p.stoneTrim);
    grid.fillBox(-3, 4, -3, 2, 4, 2, M, p.metalDark);
    grid.fillBox(-1, 5, -1, 0, maxY - 1, 0, W, p.woodDark);

    if (spec.recipeVariant === 'armor_stand') {
      // Padded wooden torso, Veinsilver-trimmed breastplate, pauldrons, tassets & helm crest
      grid.fillBox(-3, 12, -2, 2, 23, 1, W, p.clothA);
      grid.fillBox(-4, 15, -3, 3, 22, 2, M, p.metalDark);
      grid.fillBox(-2, 17, 2, 1, 21, 2, M, p.glass);
      grid.fillBox(-6, 19, -2, -4, 23, 1, M, p.accentA);
      grid.fillBox(3, 19, -2, 5, 23, 1, M, p.accentA);
      grid.fillBox(-4, 21, 2, 3, 21, 2, M, p.brass);
      grid.fillBox(-3, 11, -2, 2, 14, 2, W, p.woodLight);
      grid.fillBox(-2, 25, -2, 1, 29, 1, M, p.glass);
      grid.fillBox(-1, 30, -1, 0, maxY, 1, W, p.accentB);
      grid.fillBox(2, 4, 0, 4, 6, 2, W, p.woodMain);
      grid.fillBox(3, 6, 1, 4, 7, 2, W, p.clothB);
    } else {
      // Blade-test oak dummy wrapped in thick leather, mail hauberk, crossbar arms & target band
      grid.fillBox(-3, 10, -3, 2, 24, 2, W, p.woodMain);
      grid.fillBox(-3, 13, -3, 2, 21, 2, W, p.clothA);
      grid.fillBox(-3, 16, 2, 2, 19, 2, M, p.glass);
      grid.fillBox(-3, 18, -3, 2, 18, 2, W, p.accentB);
      grid.fillBox(minX, 19, -1, maxX, 20, 0, W, p.woodLight);
      grid.fillBox(minX, 19, -1, minX + 1, 20, 0, M, p.brass);
      grid.fillBox(maxX - 1, 19, -1, maxX, 20, 0, M, p.brass);
      grid.fillBox(-2, 25, -2, 1, 29, 1, W, p.clothB);
      grid.fillBox(-2, 27, 1, 1, 28, 1, M, p.accentA);
    }
  } else if (spec.recipeKind === 'wall_rack') {
    // Grounded end uprights, bottom plinth rail & braced backboard
    grid.fillBox(minX, 0, minZ, minX + 2, 2, maxZ, W, p.stoneBase);
    grid.fillBox(maxX - 2, 0, minZ, maxX, 2, maxZ, W, p.stoneBase);
    grid.fillBox(minX + 2, 0, minZ, maxX - 2, 2, minZ + 3, W, p.stoneTrim);
    grid.fillBox(minX, 2, minZ, minX + 1, maxY, maxZ - 2, W, p.woodDark);
    grid.fillBox(maxX - 1, 2, minZ, maxX, maxY, maxZ - 2, W, p.woodDark);
    grid.fillBox(minX + 2, 2, minZ, maxX - 2, maxY - 1, minZ + 1, W, p.woodMain);
    grid.fillBox(minX, maxY - 1, minZ, maxX, maxY, maxZ - 1, W, p.woodDark);

    if (spec.recipeVariant === 'ladder_bookwall') {
      // 5 tiers of colorful tomes, reading ledge, brass rail & leaning rolling ladder
      const rows = [4, 12, 20, 28, 36];
      const bookCols = [p.clothA, p.clothB, p.accentA, p.accentB, p.glass];
      for (let r = 0; r < rows.length; r += 1) {
        const sy = rows[r];
        grid.fillBox(minX + 2, sy, minZ + 2, maxX - 2, sy + 1, maxZ - 3, W, p.woodLight);
        for (let bx = minX + 3, c = 0; bx <= maxX - 5; bx += 4, c += 1) {
          const bh = 4 + ((r + c) % 2);
          if (sy + 1 + bh < maxY - 1) {
            grid.fillBox(bx, sy + 2, minZ + 2, bx + 2, sy + 1 + bh, maxZ - 4, W, bookCols[(r + c) % bookCols.length]);
          }
        }
      }
      // Brass sliding rail & stepped leaning wooden ladder grounded at maxZ
      grid.fillBox(minX + 1, 35, maxZ - 2, maxX - 1, 35, maxZ - 2, M, p.brass);
      grid.fillBox(2, 0, maxZ - 2, 3, 12, maxZ, W, p.woodLight);
      grid.fillBox(7, 0, maxZ - 2, 8, 12, maxZ, W, p.woodLight);
      grid.fillBox(2, 11, maxZ - 3, 8, 24, maxZ - 1, W, p.woodLight);
      grid.fillBox(2, 23, maxZ - 4, 8, 35, maxZ - 2, W, p.woodLight);
      grid.fillBox(2, 35, maxZ - 3, 8, 36, maxZ - 2, M, p.metalDark);
    } else if (spec.recipeVariant === 'lute_rack') {
      // Lower accessory drawers + velvet backboard + hanging pearwood lutes & brass horn
      grid.fillBox(minX + 2, 2, minZ + 2, maxX - 2, 8, maxZ - 1, W, p.woodLight);
      grid.fillBox(-4, 5, maxZ, -2, 5, maxZ, M, p.brass);
      grid.fillBox(2, 5, maxZ, 4, 5, maxZ, M, p.brass);
      grid.fillBox(minX + 2, 9, minZ + 2, maxX - 2, maxY - 3, minZ + 2, W, p.clothA);
      grid.fillBox(minX + 2, 26, minZ + 3, maxX - 2, 27, minZ + 5, M, p.metalDark);
      // Left lute, center harp, right brass horn (all connected to backboard/pegs)
      grid.fillBox(-8, 12, minZ + 3, -4, 19, minZ + 6, W, p.accentA);
      grid.fillBox(-7, 20, minZ + 3, -5, 27, minZ + 4, W, p.woodLight);
      grid.fillBox(-6, 15, minZ + 7, -6, 17, minZ + 7, W, p.glass);
      grid.fillBox(-1, 13, minZ + 3, 3, 25, minZ + 6, W, p.clothB);
      grid.fillBox(0, 15, minZ + 4, 2, 23, minZ + 5, M, p.accentB);
      grid.fillBox(5, 14, minZ + 3, 8, 24, minZ + 6, M, p.brass);
    } else if (spec.recipeVariant === 'pelt_frame') {
      // Lower bark-tanning trough + tensioned timber stretcher with cured wolf pelt & scraper blade
      grid.fillBox(minX + 2, 2, minZ + 2, maxX - 2, 6, maxZ, W, p.woodLight);
      grid.fillBox(minX + 3, 6, minZ + 3, maxX - 3, 6, maxZ - 1, W, p.accentB);
      grid.fillBox(minX + 4, 10, minZ + 2, maxX - 4, maxY - 4, minZ + 3, W, p.clothA);
      grid.fillBox(minX + 6, 13, minZ + 4, maxX - 6, maxY - 7, minZ + 4, W, p.clothB);
      grid.fillBox(minX + 2, 11, minZ + 2, minX + 3, 11, minZ + 3, W, p.accentA);
      grid.fillBox(maxX - 3, 11, minZ + 2, maxX - 2, 11, minZ + 3, W, p.accentA);
      grid.fillBox(minX + 2, maxY - 5, minZ + 2, minX + 3, maxY - 5, minZ + 3, W, p.accentA);
      grid.fillBox(maxX - 3, maxY - 5, minZ + 2, maxX - 2, maxY - 5, minZ + 3, W, p.accentA);
      grid.fillBox(3, 7, maxZ - 2, 7, 8, maxZ - 1, M, p.metalDark);
      grid.fillBox(7, 7, maxZ - 2, 8, 8, maxZ - 1, M, p.brass);
      grid.fillBox(-7, 7, maxZ - 2, -4, 9, maxZ - 1, W, p.glass);
    } else {
      // Stepped silk-bolt display rack with 4 vibrant rolled fabric bolts & brass end-caps
      const tiers = [
        { y: 6, z: maxZ - 2, col: p.clothA },
        { y: 13, z: maxZ - 3, col: p.clothB },
        { y: 20, z: maxZ - 4, col: p.accentA },
        { y: 27, z: minZ + 4, col: p.accentB },
      ];
      for (const t of tiers) {
        grid.fillBox(minX, t.y, minZ + 1, minX + 1, t.y + 2, t.z, W, p.woodLight);
        grid.fillBox(maxX - 1, t.y, minZ + 1, maxX, t.y + 2, t.z, W, p.woodLight);
        grid.fillBox(minX + 2, t.y, t.z - 2, maxX - 2, t.y + 3, t.z, W, t.col);
        grid.fillBox(minX + 2, t.y + 1, t.z, minX + 2, t.y + 2, t.z, M, p.brass);
        grid.fillBox(maxX - 2, t.y + 1, t.z, maxX - 2, t.y + 2, t.z, M, p.brass);
      }
      grid.fillBox(-4, 3, minZ + 2, 3, 5, maxZ - 1, W, p.glass);
      grid.fillBox(4, 3, minZ + 2, 7, 4, maxZ - 2, M, p.metalDark);
    }
  } else if (spec.recipeKind === 'masonry_oven') {
    // Grounded stone plinth, firewood arch vault, red-brick baking chamber, glowing hearth, chimney & baker peel
    grid.fillBox(minX, 0, minZ, maxX, 3, maxZ, W, p.stoneBase);
    grid.fillBox(minX + 1, 3, minZ + 1, maxX - 1, 11, maxZ - 2, W, p.stoneTrim);
    // Lower birch-log storage alcove
    grid.fillBox(-4, 3, maxZ - 3, 3, 8, maxZ - 2, W, p.woodDark);
    grid.fillBox(-3, 4, maxZ - 2, 2, 6, maxZ - 1, W, p.woodLight);
    // Red-brick domed baking chamber (stepped micro-voxel courses)
    grid.fillBox(minX + 1, 12, minZ + 1, maxX - 1, 22, maxZ - 2, W, p.clothA);
    grid.fillBox(minX + 3, 23, minZ + 2, maxX - 3, 26, maxZ - 4, W, p.clothB);
    grid.fillBox(minX + 5, 27, minZ + 3, maxX - 5, 29, maxZ - 6, W, p.clothA);
    // Cast-iron oven door frame, glowing embers & baking loaves on stone lip
    grid.fillBox(-5, 13, maxZ - 2, 4, 20, maxZ - 1, M, p.metalDark);
    grid.fillBox(-3, 14, maxZ - 1, 2, 18, maxZ - 1, M, p.glass);
    grid.fillBox(-2, 14, maxZ - 1, 1, 16, maxZ, M, p.accentA);
    grid.fillBox(minX + 1, 11, maxZ - 1, maxX - 1, 12, maxZ, W, p.stoneTrim);
    grid.fillBox(5, 13, maxZ - 1, 8, 14, maxZ, W, p.accentB);
    // Masonry flue chimney & brass damper handle + leaning wooden bread peel
    grid.fillBox(-3, 30, minZ + 2, 2, maxY - 1, minZ + 7, W, p.clothB);
    grid.fillBox(-4, maxY, minZ + 1, 3, maxY, minZ + 8, M, p.metalDark);
    grid.fillBox(3, 25, minZ + 5, 5, 25, minZ + 6, M, p.brass);
    grid.fillBox(maxX - 2, 3, maxZ - 1, maxX - 1, 24, maxZ, W, p.woodMain);
  } else if (spec.recipeKind === 'artisan_table') {
    // 4 heavy grounded legs, stretcher rails, stone foot pads, apron drawers & thick plank top
    const tableTopY = Math.min(13, maxY - 5);
    for (const [lx, lz] of [
      [minX + 1, minZ + 1],
      [maxX - 3, minZ + 1],
      [minX + 1, maxZ - 3],
      [maxX - 3, maxZ - 3],
    ]) {
      grid.fillBox(lx, 0, lz, lx + 2, 1, lz + 2, W, p.stoneBase);
      grid.fillBox(lx, 2, lz, lx + 2, tableTopY - 1, lz + 2, W, p.woodDark);
    }
    grid.fillBox(minX + 2, 3, minZ + 2, maxX - 2, 4, minZ + 3, W, p.woodMain);
    grid.fillBox(minX + 2, 3, maxZ - 3, maxX - 2, 4, maxZ - 2, W, p.woodMain);
    grid.fillBox(minX + 2, tableTopY - 3, minZ + 2, maxX - 2, tableTopY - 1, maxZ - 2, W, p.woodMain);
    grid.fillBox(-4, tableTopY - 2, maxZ - 1, -2, tableTopY - 2, maxZ - 1, M, p.brass);
    grid.fillBox(2, tableTopY - 2, maxZ - 1, 4, tableTopY - 2, maxZ - 1, M, p.brass);
    grid.fillBox(minX, tableTopY, minZ, maxX, tableTopY + 1, maxZ, W, p.woodLight);

    const surfY = tableTopY + 2;
    if (spec.recipeVariant === 'tailor_table') {
      // Unrolled crimson brocade, indigo bolt, brass yardstick edge, iron shears & chalk box
      grid.fillBox(minX + 1, tableTopY + 1, maxZ, maxX - 1, tableTopY + 1, maxZ, M, p.brass);
      grid.fillBox(minX + 3, surfY, minZ + 3, 4, surfY + 1, maxZ - 3, W, p.clothA);
      grid.fillBox(minX + 3, surfY + 2, minZ + 3, minX + 6, surfY + 3, maxZ - 3, W, p.accentA);
      grid.fillBox(6, surfY, minZ + 3, 11, surfY + 2, minZ + 9, W, p.clothB);
      grid.fillBox(7, surfY, maxZ - 7, 11, surfY, maxZ - 4, M, p.metalDark);
      grid.fillBox(12, surfY, maxZ - 6, 14, surfY + 1, maxZ - 4, W, p.glass);
      grid.fillBox(12, surfY + 2, maxZ - 6, 13, surfY + 2, maxZ - 5, W, p.accentB);
      grid.fillBox(-2, 4, minZ + 3, 5, 5, maxZ - 3, W, p.stoneTrim);
    } else if (spec.recipeVariant === 'dosing_desk') {
      // Rear reagent bottle shelf, stone mortar & pestle, brass milligram scale & dosing papers
      grid.fillBox(minX + 1, surfY, minZ + 1, maxX - 1, maxY - 1, minZ + 3, W, p.woodDark);
      grid.fillBox(minX + 3, surfY + 2, minZ + 2, -2, maxY, minZ + 3, M, p.glass);
      grid.fillBox(2, surfY + 2, minZ + 2, maxX - 3, maxY, minZ + 3, M, p.accentA);
      grid.fillBox(-8, surfY, 0, -4, surfY + 3, 3, W, p.stoneTrim);
      grid.fillBox(-6, surfY + 4, 1, -5, surfY + 5, 2, W, p.clothA);
      grid.fillBox(-1, surfY, 0, 2, surfY + 4, 2, M, p.brass);
      grid.fillBox(4, surfY, -1, 9, surfY + 1, 4, W, p.clothB);
      grid.fillBox(6, surfY + 2, 1, 8, surfY + 2, 3, W, p.accentB);
      grid.fillBox(-2, surfY, 3, 1, surfY, 4, M, p.metalDark);
    } else if (spec.recipeVariant === 'type_press') {
      // Timber gantry uprights, top crossbeam, square-thread iron screw, platen & lead-type chase
      grid.fillBox(-7, surfY, -2, -5, maxY - 2, 1, W, p.woodDark);
      grid.fillBox(4, surfY, -2, 6, maxY - 2, 1, W, p.woodDark);
      grid.fillBox(-8, maxY - 2, -3, 7, maxY, 2, W, p.woodDark);
      grid.fillBox(-1, surfY + 3, -1, 0, maxY - 3, 0, M, p.metalDark);
      grid.fillBox(-5, surfY + 6, -1, 4, surfY + 7, 0, M, p.brass);
      grid.fillBox(-4, surfY + 2, -3, 3, surfY + 3, 2, M, p.accentA);
      grid.fillBox(-4, surfY, -3, 3, surfY + 1, 3, W, p.glass);
      grid.fillBox(7, surfY, -6, 11, surfY + 2, 4, W, p.stoneTrim);
      grid.fillBox(8, surfY + 2, -4, 10, surfY + 2, 2, W, p.clothA);
      grid.fillBox(-11, surfY, -5, -8, surfY + 1, 3, W, p.clothB);
      grid.fillBox(-10, surfY + 2, -2, -9, surfY + 2, 1, W, p.accentB);
    } else if (spec.recipeVariant === 'resonance_bench') {
      // Hollow maple acoustic chamber under table, felt neck-cradle, tuning forks & crank winder
      grid.fillBox(minX + 4, 4, minZ + 3, maxX - 4, tableTopY - 1, maxZ - 3, W, p.clothB);
      grid.fillBox(-2, 7, maxZ - 3, 1, 9, maxZ - 3, W, p.stoneTrim);
      grid.fillBox(-8, surfY, -2, -4, surfY + 2, 2, W, p.clothA);
      grid.fillBox(-7, surfY + 2, -1, 3, surfY + 4, 1, W, p.accentB);
      for (let fx = 5; fx <= 9; fx += 2) {
        grid.fillBox(fx, surfY, -2, fx, surfY + 5, -1, M, p.glass);
      }
      grid.fillBox(4, surfY, 2, 8, surfY + 2, 4, M, p.brass);
      grid.fillBox(-3, surfY, 3, 0, surfY + 1, 4, M, p.metalDark);
      grid.fillBox(1, surfY, -4, 4, surfY + 2, -2, W, p.accentA);
    } else {
      // Bullion assay table: green baize pad, glazed brass precision balance, touchstone & coin chute
      grid.fillBox(minX + 2, surfY, minZ + 2, maxX - 2, surfY, maxZ - 2, W, p.clothA);
      grid.fillBox(-4, surfY + 1, -3, 3, maxY, 2, M, p.glass);
      grid.fillBox(-1, surfY + 1, -1, 0, maxY - 1, 0, M, p.brass);
      grid.fillBox(-3, maxY - 2, -1, 2, maxY - 2, 0, M, p.accentA);
      grid.fillBox(5, surfY + 1, -2, 9, surfY + 2, 2, W, p.metalDark);
      grid.fillBox(6, surfY + 2, -1, 8, surfY + 2, 1, M, p.accentA);
      grid.fillBox(-9, surfY + 1, -2, -6, surfY + 3, 2, W, p.stoneTrim);
      grid.fillBox(-9, surfY + 1, 3, -5, surfY + 2, 4, M, p.accentB);
      grid.fillBox(5, surfY + 1, 3, 9, surfY + 2, 4, W, p.clothB);
    }
  } else if (spec.recipeKind === 'grate_wicket') {
    // Reinforced shop/exchange/guild high counter + upper security grille + pass-through wicket
    const deskTopY = spec.recipeVariant === 'pawn_highdesk' ? 20 : 16;
    grid.fillBox(minX, 0, minZ + 1, maxX, 2, maxZ - 1, W, p.stoneBase);
    grid.fillBox(minX + 1, 2, minZ + 2, maxX - 1, 3, maxZ - 2, W, p.stoneTrim);
    grid.fillBox(minX + 1, 3, minZ + 2, maxX - 1, deskTopY - 1, maxZ - 2, W, p.woodMain);
    // Front recessed Wainscot panels & iron corner bands
    grid.fillBox(minX + 1, 3, maxZ - 1, minX + 2, deskTopY - 1, maxZ - 1, M, p.metalDark);
    grid.fillBox(maxX - 2, 3, maxZ - 1, maxX - 1, deskTopY - 1, maxZ - 1, M, p.metalDark);
    grid.fillBox(-9, 5, maxZ - 1, -3, deskTopY - 3, maxZ - 1, W, p.woodDark);
    grid.fillBox(3, 5, maxZ - 1, 9, deskTopY - 3, maxZ - 1, W, p.woodDark);
    // Overhanging counter slab
    grid.fillBox(minX, deskTopY, minZ, maxX, deskTopY + 1, maxZ, W, p.woodLight);

    // Upper pillar posts, cornice beam & vertical iron/carved bars leaving center pass-through wicket
    grid.fillBox(minX + 1, deskTopY + 2, -1, minX + 3, maxY - 2, 1, W, p.woodDark);
    grid.fillBox(maxX - 3, deskTopY + 2, -1, maxX - 1, maxY - 2, 1, W, p.woodDark);
    grid.fillBox(minX, maxY - 1, -2, maxX, maxY, 2, W, p.woodDark);
    grid.fillBox(minX + 2, maxY - 2, 2, maxX - 2, maxY - 2, 2, M, p.brass);

    for (let bx = minX + 5; bx <= maxX - 5; bx += 3) {
      if (bx >= -3 && bx <= 2) {
        grid.fillBox(bx, deskTopY + 9, 0, bx, maxY - 2, 0, M, p.metalDark);
      } else {
        grid.fillBox(bx, deskTopY + 2, 0, bx, maxY - 2, 0, M, p.metalDark);
      }
    }
    // Wicket payout tray, clerk ledger, wax seal pad & hanging lantern
    grid.fillBox(-3, deskTopY + 2, -2, 2, deskTopY + 2, 3, W, p.clothA);
    grid.fillBox(-1, deskTopY + 3, 0, 1, deskTopY + 3, 2, M, p.accentA);
    grid.fillBox(5, deskTopY + 2, -5, 11, deskTopY + 3, -2, W, p.clothB);
    grid.fillBox(-11, deskTopY + 2, -5, -6, deskTopY + 4, -2, M, p.accentB);
    grid.fillBox(maxX - 4, maxY - 5, 2, maxX - 3, maxY - 3, 3, M, p.glass);
  } else {
    // Tactical frontier relief sand-map table: heavy corner legs, raised rim, terrain relief, river & flags
    for (const [lx, lz] of [
      [minX + 1, minZ + 1],
      [maxX - 3, minZ + 1],
      [minX + 1, maxZ - 3],
      [maxX - 3, maxZ - 3],
    ]) {
      grid.fillBox(lx, 0, lz, lx + 2, 2, lz + 2, W, p.stoneBase);
      grid.fillBox(lx, 2, lz, lx + 2, 11, lz + 2, W, p.woodDark);
    }
    grid.fillBox(minX + 2, 3, minZ + 2, maxX - 2, 4, maxZ - 2, W, p.woodMain);
    grid.fillBox(minX, 12, minZ, maxX, 13, maxZ, W, p.woodDark);
    // Raised map tray walls
    grid.fillBox(minX, 14, minZ, maxX, 15, minZ + 1, W, p.woodLight);
    grid.fillBox(minX, 14, maxZ - 1, maxX, 15, maxZ, W, p.woodLight);
    grid.fillBox(minX, 14, minZ + 2, minX + 1, 15, maxZ - 2, W, p.woodLight);
    grid.fillBox(maxX - 1, 14, minZ + 2, maxX, 15, maxZ - 2, W, p.woodLight);
    // Sand basin, winding river channel, stepped mountain ridges & tactical route flags
    grid.fillBox(minX + 2, 14, minZ + 2, maxX - 2, 14, maxZ - 2, W, p.clothB);
    grid.fillBox(minX + 3, 14, -1, maxX - 3, 14, 1, M, p.glass);
    grid.fillBox(-10, 15, -6, -3, 16, -3, W, p.clothA);
    grid.fillBox(-8, 17, -5, -5, 18, -4, W, p.stoneTrim);
    grid.fillBox(3, 15, 2, 10, 16, 6, W, p.clothA);
    grid.fillBox(5, 17, 3, 8, 18, 5, W, p.stoneTrim);
    // Red & brass tactical markers + 4 corner brass candle sconces
    grid.fillBox(-6, 15, 3, -5, 17, 3, M, p.accentA);
    grid.fillBox(6, 15, -4, 7, 17, -4, M, p.metalDark);
    for (const [cx, cz] of [
      [minX + 1, minZ + 1],
      [maxX - 1, minZ + 1],
      [minX + 1, maxZ - 1],
      [maxX - 1, maxZ - 1],
    ]) {
      grid.set(cx, 16, cz, M, p.brass);
      grid.set(cx, 17, cz, M, p.accentB);
    }
  }

  return { grid, layout };
}

export function buildFurnishingMeshSnapshot(spec, options = {}) {
  const { grid, layout } = stampInteriorFurnishingGrid(spec, options);
  const connectivity = verifyZeroFloatingVoxels6N(grid);
  const woodBoxes = greedyMerge3DBoxesForPart(grid, PART_FURN_WOOD_STONE);
  const metalBoxes = greedyMerge3DBoxesForPart(grid, PART_FURN_METAL_GLASS);
  const woodBuf = buildBuffersFromGreedyBoxes(grid, woodBoxes, FURNISHING_VOXEL_SIZE_M, 0);
  const metalBuf = buildBuffersFromGreedyBoxes(grid, metalBoxes, FURNISHING_VOXEL_SIZE_M, 0);

  const distinctColors = new Set();
  for (const b of [...woodBoxes, ...metalBoxes]) {
    distinctColors.add(b.colorHex);
  }

  return {
    furnishingId: spec.id,
    functionalSlotType: spec.functionalSlotType,
    voxelSizeM: FURNISHING_VOXEL_SIZE_M,
    dimensionsM: {
      widthM: round4(layout.bounds.max.x - layout.bounds.min.x),
      depthM: round4(layout.bounds.max.z - layout.bounds.min.z),
      heightM: spec.heightM,
    },
    isMicroVoxelConstruct: true,
    primitiveCount: woodBoxes.length + metalBoxes.length,
    floatingVoxelCount: connectivity.floatingVoxelCount,
    distinctColorCount: distinctColors.size,
    vertexCount: woodBuf.vertexCount + metalBuf.vertexCount,
    drawCalls: 2,
    bounds: layout.bounds,
  };
}

export function buildInteriorFurnishingVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid } = stampInteriorFurnishingGrid(spec, {
    prosperityState: ctx?.prosperityState,
    ageState: ctx?.ageState,
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildInteriorFurnishingVisual] Floating voxels detected in "${spec.id}" (${connectivity.floatingVoxelCount})`
    );
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveSharedMaterial(materialKey, isMetal = false) {
    if (externalMaterials && externalMaterials[materialKey]) {
      return externalMaterials[materialKey];
    }
    const created = createIsomorphicSharedMaterial(threeNs, materialKey, isMetal);
    if (scope && typeof scope.retain === 'function') {
      const handle = scope.retain(created, {
        kind: 'material',
        sharedKey: materialKey,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(handle);
      return handle.value || created;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  const matWoodStone = resolveSharedMaterial(SHARED_SHOP_FURNISHING_MATERIAL_KEYS[0], false);
  const matMetalGlass = resolveSharedMaterial(SHARED_SHOP_FURNISHING_MATERIAL_KEYS[1], true);

  const partSpecs = [
    { part: PART_FURN_WOOD_STONE, name: `${spec.id}_wood_and_masonry`, material: matWoodStone },
    { part: PART_FURN_METAL_GLASS, name: `${spec.id}_metal_and_glass`, material: matMetalGlass },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;

  for (const ps of partSpecs) {
    const boxes = greedyMerge3DBoxesForPart(grid, ps.part);
    const buffers = buildBuffersFromGreedyBoxes(grid, boxes, FURNISHING_VOXEL_SIZE_M, 0);
    totalPrimitives += boxes.length;
    totalVertices += buffers.vertexCount;
    totalQuads += buffers.quadCount;

    const geom = createIsomorphicBufferGeometry(threeNs, buffers, `${ps.name}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes: buffers.estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createIsomorphicMesh(threeNs, geom, ps.material, ps.name);
    mesh.userData = {
      assetId: spec.id,
      mergedBoxCount: boxes.length,
      quadCount: buffers.quadCount,
      vertexCount: buffers.vertexCount,
    };

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(mesh, {
          kind: 'mesh',
          estimatedGpuBytes: 0,
        })
      );
    }
    rootGroup.add(mesh);
  }

  const reliefMetrics = inspectMeshReliefAndColorMetrics(rootGroup);

  rootGroup.userData = {
    assetId: spec.id,
    domain: 'premises',
    category: 'furnishing',
    functionalSlotType: spec.functionalSlotType,
    reliefMetrics,
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount: totalPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: partSpecs.length,
    }),
  };

  let isDisposed = false;
  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!scope || !scope.disposed) {
          h.release();
        }
      }
    }
    retainedHandles.length = 0;

    for (const d of ownedFallbackDisposables) {
      if (d && typeof d.dispose === 'function') {
        d.dispose();
      }
    }
    ownedFallbackDisposables.length = 0;

    if (Array.isArray(rootGroup.children)) {
      for (const child of [...rootGroup.children]) {
        if (typeof rootGroup.remove === 'function') {
          rootGroup.remove(child);
        }
      }
    }
  }

  return {
    assetId: spec.id,
    object3D: rootGroup,
    get disposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
