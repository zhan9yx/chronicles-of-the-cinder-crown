/**
 * @file src/content/packs/settlement_layouts/voxelMesher.js
 * Isolated lazy VoxelCraftKernel v2 micro-voxel volume builder and spatial helper utilities
 * for Track C pack `pack_c1_settlement_layouts_landmarks`.
 *
 * Strict invariants:
 * - Wraps `VoxelCraftGrid` from `src/core/VoxelCraftKernel.js` for 26-neighbor 4-corner Baked
 *   Vertex AO, directional hemisphere + height-grounding shading, and AO-aware 2D greedy meshing.
 * - Zero top-level Three.js instances (all geometry/material/mesh objects created inside buildVisual).
 * - Zero external package or core engine/world/systems/ui imports (isomorphic in Node test runner and browser).
 * - Zero smooth primitives (100% stepped axis-aligned greedy voxel quads).
 */

import {
  VoxelCraftGrid,
  packColorHex,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export { lerpColorHex, shadeColorHex };

export const MAT_BUCKET_MATTE = 0;
export const MAT_BUCKET_METAL = 1;
export const MAT_BUCKET_EMISSIVE = 2;

const BUCKET_KIND_BY_KEY = Object.freeze({
  matte: 'matte',
  metal: 'metal',
  emissive: 'emissive',
});

export function hashCoords3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function clampNonZeroHex(hex) {
  const clean = packColorHex(hex) & 0xffffff;
  return clean === 0 ? 0x040404 : clean;
}

function bucketToMatId(matBucket) {
  if (matBucket === MAT_BUCKET_EMISSIVE || matBucket === 'emissive') return 3;
  if (matBucket === MAT_BUCKET_METAL || matBucket === 'metal') return 2;
  return 1;
}

/**
 * 3D discrete voxel volume backed by `VoxelCraftGrid` (V2 26-neighbor Baked Vertex AO +
 * architectural sculpting primitives + 6-connected ground connectivity pruning).
 */
export class MicroVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.125) {
    this.sx = Math.max(2, sx | 0);
    this.sy = Math.max(2, sy | 0);
    this.sz = Math.max(2, sz | 0);
    this.voxelSize = Number(voxelSize) > 0 ? Number(voxelSize) : 0.125;
    this.craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: ['matte', 'metal', 'emissive'],
    });
  }

  inBounds(vx, vy, vz) {
    return this.craftGrid.inBounds(vx, vy, vz);
  }

  get(vx, vy, vz) {
    const raw = this.craftGrid.get(vx, vy, vz);
    return raw === 0 ? 0 : (raw & 0x00ffffff);
  }

  getMat(vx, vy, vz) {
    const raw = this.craftGrid.get(vx, vy, vz);
    if (raw === 0) return 0;
    const matId = (raw >>> 24) & 0xff;
    return Math.max(0, matId - 1);
  }

  clear(vx, vy, vz) {
    this.craftGrid.clear(vx, vy, vz);
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  set(vx, vy, vz, colorHex, matBucket = MAT_BUCKET_MATTE) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    if (colorHex === 0 || colorHex === null || colorHex === undefined || colorHex === false) {
      this.craftGrid.clear(ix, iy, iz);
      return;
    }
    this.craftGrid.set(ix, iy, iz, clampNonZeroHex(colorHex), bucketToMatId(matBucket));
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    if (colorOrFn === 0 || colorOrFn === null || colorOrFn === undefined) {
      this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    const minX = Math.max(0, Math.min(x0, x1) | 0);
    const maxX = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const minY = Math.max(0, Math.min(y0, y1) | 0);
    const maxY = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const minZ = Math.max(0, Math.min(z0, z1) | 0);
    const maxZ = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

    if (typeof colorOrFn !== 'function') {
      this.craftGrid.box(minX, minY, minZ, maxX, maxY, maxZ, clampNonZeroHex(colorOrFn), bucketToMatId(matBucket));
      return;
    }

    const matId = bucketToMatId(matBucket);
    for (let vy = minY; vy <= maxY; vy += 1) {
      for (let vz = minZ; vz <= maxZ; vz += 1) {
        for (let vx = minX; vx <= maxX; vx += 1) {
          const col = colorOrFn(vx, vy, vz);
          if (!col || col <= 0) {
            this.craftGrid.clear(vx, vy, vz);
          } else {
            this.craftGrid.set(vx, vy, vz, clampNonZeroHex(col), matId);
          }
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
            this.clear(s, vy, d);
          } else {
            this.clear(d, vy, s);
          }
        }
      }
    }
  }

  /**
   * Delegates pitched gable roof sculpting to VoxelCraftGrid using canonical bucket IDs.
   */
  sculptPitchedGableRoof(options = {}) {
    this.craftGrid.sculptPitchedGableRoof({
      ...options,
      roofMat: bucketToMatId(options.roofMat ?? MAT_BUCKET_MATTE),
      wallMat: bucketToMatId(options.wallMat ?? MAT_BUCKET_MATTE),
      trimMat: bucketToMatId(options.trimMat ?? MAT_BUCKET_MATTE),
    });
  }

  /**
   * Delegates recessed window sculpting with timber cross-mullions & glowing glass to VoxelCraftGrid.
   */
  sculptRecessedWindow(options = {}) {
    this.craftGrid.sculptRecessedWindow({
      ...options,
      frameMat: bucketToMatId(options.frameMat ?? MAT_BUCKET_MATTE),
      glassMat: bucketToMatId(options.glassMat ?? MAT_BUCKET_EMISSIVE),
    });
  }

  countSolidVoxels() {
    let count = 0;
    const cells = this.craftGrid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
    return count;
  }

  pruneFloatingVoxels(policy = 'ground') {
    return this.craftGrid.pruneFloatingVoxels({ policy });
  }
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

  return {
    createGroup(name) {
      return {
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
    },
    createGeometry(bucket) {
      const posArr = bucket.positions instanceof Float32Array ? bucket.positions : new Float32Array(bucket.positions);
      const normArr = bucket.normals instanceof Float32Array ? bucket.normals : new Float32Array(bucket.normals);
      const colArr = bucket.colors instanceof Float32Array ? bucket.colors : new Float32Array(bucket.colors);
      const idxArr =
        bucket.indices instanceof Uint32Array || bucket.indices instanceof Uint16Array
          ? bucket.indices
          : (posArr.length / 3 > 65535 ? new Uint32Array(bucket.indices) : new Uint16Array(bucket.indices));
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
 * Lazily constructs a Group containing VoxelCraftKernel v2 AO-baked greedy-merged Mesh layers
 * and returns a BuiltAssetHandle (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`) with
 * deterministic idempotent `dispose()` and `ResourceScope` retention.
 */
export function buildGreedyVoxelAssetHandle(assetId, grid, ctx = {}, options = {}) {
  const adapter = createIsomorphicThreeAdapter(ctx);
  const rawLod = Number(ctx?.lodLevel ?? options?.lodLevel ?? 0) || 0;
  const lodLevel = rawLod <= 0 ? 0 : rawLod === 1 ? 1 : 2;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;

  // Merge emissive channel into metal channel when prop drawCall cap requires <= 2 buckets
  if (options.maxBuckets === 2) {
    const cells = grid.craftGrid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      const val = cells[i];
      if (val !== 0 && ((val >>> 24) & 0xff) === 3) {
        cells[i] = ((2 << 24) | (val & 0x00ffffff)) >>> 0;
      }
    }
  }

  const activeGrid = lodStep > 1 ? grid.craftGrid.downsample(lodStep) : grid.craftGrid;
  const vs = activeGrid.voxelSizeMeters;

  let minVX = activeGrid.dimX;
  let minVZ = activeGrid.dimZ;
  let maxVX = -1;
  let maxVZ = -1;
  for (let y = 0; y < activeGrid.dimY; y += 1) {
    for (let z = 0; z < activeGrid.dimZ; z += 1) {
      const base = y * activeGrid._strideY + z * activeGrid._strideZ;
      for (let x = 0; x < activeGrid.dimX; x += 1) {
        if (activeGrid.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }

  const meshed = activeGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: options.aoStrength ?? 0.96,
    heightGroundShade: options.heightGroundShade ?? 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const hasSolid = maxVX >= 0;
  const kernelOffX = hasSolid ? -((minVX + maxVX + 1) * 0.5) * vs : 0;
  const kernelOffZ = hasSolid ? -((minVZ + maxVZ + 1) * 0.5) * vs : 0;
  const targetOffX = options.xOffset ?? (-activeGrid.dimX * vs * 0.5);
  const targetOffY = options.yOffset ?? 0;
  const targetOffZ = options.zOffset ?? (-activeGrid.dimZ * vs * 0.5);
  const shiftX = targetOffX - kernelOffX;
  const shiftY = targetOffY;
  const shiftZ = targetOffZ - kernelOffZ;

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

  for (const buf of meshed.buffers) {
    if (!buf.quadCount || buf.positions.length === 0) continue;

    if (Math.abs(shiftX) > 1e-7 || Math.abs(shiftY) > 1e-7 || Math.abs(shiftZ) > 1e-7) {
      const pos = buf.positions;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += shiftX;
        pos[i + 1] += shiftY;
        pos[i + 2] += shiftZ;
      }
    }

    const kind = BUCKET_KIND_BY_KEY[buf.materialKey] || 'matte';
    const geom = adapter.createGeometry(buf);

    if (scope) {
      scopeHandles.push(
        scope.retain(geom, {
          id: `${assetId}_geom_${kind}`,
          kind: 'geometry',
          estimatedGpuBytes:
            buf.positions.byteLength +
            buf.normals.byteLength +
            buf.colors.byteLength +
            buf.indices.byteLength,
        })
      );
    } else {
      ownedGeometries.push(geom);
    }

    const sharedKey = options.materialKeys?.[kind] || `mat_c1_settle_${kind}`;
    let mat = sharedMats?.[sharedKey] || null;
    if (!mat) {
      mat = adapter.createMaterial(kind);
      if (scope) {
        scopeHandles.push(
          scope.retain(mat, {
            id: `${assetId}_mat_${kind}`,
            kind: 'material',
            sharedKey,
          })
        );
      } else {
        ownedMaterials.push(mat);
      }
    }

    const mesh = adapter.createMesh(geom, mat, `${assetId}_${kind}`);
    mesh.sharedMaterialKey = sharedKey;
    group.add(mesh);

    totalVertices += buf.vertexCount;
    totalQuads += buf.quadCount;
    drawCalls += 1;
  }

  const shiftedBounds = {
    min: {
      x: +(meshed.bounds.min.x + shiftX).toFixed(4),
      y: +(meshed.bounds.min.y + shiftY).toFixed(4),
      z: +(meshed.bounds.min.z + shiftZ).toFixed(4),
    },
    max: {
      x: +(meshed.bounds.max.x + shiftX).toFixed(4),
      y: +(meshed.bounds.max.y + shiftY).toFixed(4),
      z: +(meshed.bounds.max.z + shiftZ).toFixed(4),
    },
  };

  const stats = Object.freeze({
    ...meshed.stats,
    vertexCount: totalVertices,
    quadCount: totalQuads,
    drawCalls,
    hasBakedAO: true,
    voxelSizeMeters: grid.voxelSize,
  });

  group.userData = {
    assetId,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats,
    bounds: shiftedBounds,
    voxelSizeMeters: grid.voxelSize,
    solidVoxelCount: meshed.stats.solidVoxels,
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
    craftTier: 'v2_sculpted',
    stats,
    bounds: shiftedBounds,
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
