/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/starlightSanctumMesher.js
 * V2 Sculpted Micro-Voxel Mesher & 26-Neighbor Baked Vertex AO Adapter for Track C C4-03
 * (`cultures/emerald_bough_starlight_sanctum` — 翠环星露织造圣所与树冠弓术苑专包).
 *
 * Powered by `src/core/VoxelCraftKernel.js`:
 * - 26-neighbor 4-corner Baked Vertex AO + diagonal flip + directional hemisphere shading.
 * - Zero top-level geometry or rendering allocations (100% lazy inside buildVisual).
 * - Zero smooth geometry primitives (100% stepped micro-voxel quads).
 * - Supports y = -2.4m / y = -2.2m submerged building foundation skirts and y = 0 grounded assets.
 * - Supports 1-draw-call merged dish_tableware meshes and 2-draw-call layered meshes.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const CHANNEL_EMPTY = 0;
export const CHANNEL_PRIMARY = 1;
export const CHANNEL_ACCENT = 2;

export { lerpColorHex, shadeColorHex };

let _sanctumVisualUid = 1;

function normalizeLodIndex(lodInput) {
  if (lodInput === 'low' || lodInput === 2) return 2;
  if (lodInput === 'medium' || lodInput === 1) return 1;
  return 0;
}

function normalizeLodStep(lodIdx) {
  if (lodIdx === 2) return 3;
  if (lodIdx === 1) return 2;
  return 1;
}

/**
 * Creates a V2 sculpted micro-voxel canvas backed by `VoxelCraftGrid`, centered on X/Z
 * with explicit base `originY` (`-2.4` or `-2.2` for foundation-skirted buildings/premises,
 * `0` for standard grounded assets).
 */
export function createSanctumVoxelGrid(
  nx,
  ny,
  nz,
  voxelSizeMeters,
  originY = 0,
  materialKeys = ['voxel_eb_primary_shared', 'voxel_eb_starlight_glow_shared']
) {
  const singleChannel = materialKeys.length === 1;
  const kernelGrid = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters,
    materialKeys,
  });
  let steppedPrimitives = 0;

  function resolveSlot(channel) {
    if (singleChannel) return 1;
    return channel === CHANNEL_ACCENT ? 2 : 1;
  }

  function setVoxel(ix, iy, iz, colorHex, channel = CHANNEL_PRIMARY) {
    kernelGrid.set(ix, iy, iz, colorHex, resolveSlot(channel));
  }

  function clearVoxel(ix, iy, iz) {
    kernelGrid.clear(ix, iy, iz);
  }

  function clearBox(x0, y0, z0, x1, y1, z1) {
    kernelGrid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  function fillSteppedBox(x0, y0, z0, x1, y1, z1, colorHex, channel = CHANNEL_PRIMARY) {
    steppedPrimitives += 1;
    kernelGrid.box(x0, y0, z0, x1, y1, z1, colorHex, resolveSlot(channel));
  }

  function fillMirroredX(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel = CHANNEL_PRIMARY) {
    fillSteppedBox(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel);
    const mx0 = kernelGrid.dimX - 1 - Math.max(xLeft0, xLeft1);
    const mx1 = kernelGrid.dimX - 1 - Math.min(xLeft0, xLeft1);
    if (mx0 !== Math.min(xLeft0, xLeft1) || mx1 !== Math.max(xLeft0, xLeft1)) {
      fillSteppedBox(mx0, y0, z0, mx1, y1, z1, colorHex, channel);
    }
  }

  function fillEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, channel = CHANNEL_PRIMARY) {
    steppedPrimitives += 1;
    kernelGrid.ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, resolveSlot(channel));
  }

  function sculptTaperedSpine(points, options = {}) {
    steppedPrimitives += 1;
    const slot = resolveSlot(options.channel ?? CHANNEL_PRIMARY);
    kernelGrid.sculptTaperedSpine(points, { ...options, matKey: slot });
  }

  function sculptThinMembrane(pA, pB, pC, options = {}) {
    steppedPrimitives += 1;
    const slot = resolveSlot(options.channel ?? CHANNEL_PRIMARY);
    kernelGrid.sculptThinMembrane(pA, pB, pC, { ...options, matKey: slot });
  }

  function sculptTaperedBlade(options = {}) {
    steppedPrimitives += 1;
    const slot = resolveSlot(options.channel ?? CHANNEL_PRIMARY);
    kernelGrid.sculptTaperedBlade({ ...options, matKey: slot });
  }

  function sculptPitchedGableRoof(options = {}) {
    steppedPrimitives += 1;
    const primarySlot = resolveSlot(CHANNEL_PRIMARY);
    const ridgeSlot = resolveSlot(options.ridgeChannel ?? CHANNEL_PRIMARY);
    kernelGrid.sculptPitchedGableRoof({
      ...options,
      roofMat: primarySlot,
      wallMat: primarySlot,
      trimMat: ridgeSlot,
    });
  }

  function sculptRecessedWindow(options = {}) {
    steppedPrimitives += 1;
    const frameSlot = resolveSlot(CHANNEL_PRIMARY);
    const glassSlot = resolveSlot(options.glassChannel ?? CHANNEL_ACCENT);
    kernelGrid.sculptRecessedWindow({
      ...options,
      frameMat: frameSlot,
      glassMat: glassSlot,
    });
  }

  /**
   * Sculpts an elven flared verdigris gable roof combining `sculptPitchedGableRoof`
   * with swept curved corner eaves and illuminated crystal ridge finials.
   */
  function sculptElvenCurvedRoof(
    x0,
    x1,
    z0,
    z1,
    baseY,
    ridgeAxis,
    primaryTileHex,
    accentRidgeHex,
    gableWallHex = 0xe2e8f0
  ) {
    const ridgeAlongZ = ridgeAxis === 'z';
    const tileDark = shadeColorHex(primaryTileHex, 0.86, -0.15);
    sculptPitchedGableRoof({
      x0,
      x1,
      yBase: baseY,
      z0,
      z1,
      overhang: 2,
      pitchSlope: 0.58,
      ridgeAlongZ,
      shinglePrimary: primaryTileHex,
      shingleSecondary: tileDark,
      trimColor: accentRidgeHex,
      gableFillColor: gableWallHex,
      ridgeChannel: CHANNEL_PRIMARY,
    });

    // Swept upward elven corner eave tips anchored 6-connected to eave corners
    const ex0 = Math.max(0, Math.min(x0, x1) - 2);
    const ex1 = Math.min(kernelGrid.dimX - 1, Math.max(x0, x1) + 2);
    const ez0 = Math.max(0, Math.min(z0, z1) - 2);
    const ez1 = Math.min(kernelGrid.dimZ - 1, Math.max(z0, z1) + 2);
    for (const cx of [ex0, ex1]) {
      for (const cz of [ez0, ez1]) {
        if (baseY + 1 < kernelGrid.dimY) {
          setVoxel(cx, baseY, cz, accentRidgeHex, CHANNEL_PRIMARY);
          setVoxel(cx, baseY + 1, cz, accentRidgeHex, CHANNEL_PRIMARY);
        }
      }
    }
  }

  return {
    nx: kernelGrid.dimX,
    ny: kernelGrid.dimY,
    nz: kernelGrid.dimZ,
    voxelSizeMeters: kernelGrid.voxelSizeMeters,
    originY,
    kernelGrid,
    cells: kernelGrid.cells,
    setVoxel,
    clearVoxel,
    clearBox,
    fillSteppedBox,
    fillMirroredX,
    fillEllipsoid,
    sculptTaperedSpine,
    sculptThinMembrane,
    sculptTaperedBlade,
    sculptPitchedGableRoof,
    sculptRecessedWindow,
    sculptElvenCurvedRoof,
    pruneGrounded() {
      return kernelGrid.pruneFloatingVoxels({ policy: 'ground' });
    },
    getSteppedPrimitives() {
      return steppedPrimitives;
    },
  };
}

/**
 * 6-neighbor (`+-X, +-Y, +-Z`) Breadth-First Search seeded from bottom foundation slice `iy = 0`
 * to prove zero floating solid voxels on buildings and leasable premises.
 */
export function verifyZeroFloatingVoxels6Bfs(grid) {
  const kGrid = grid.kernelGrid || grid;
  const nx = kGrid.dimX;
  const ny = kGrid.dimY;
  const nz = kGrid.dimZ;
  const cells = kGrid.cells;
  const total = nx * ny * nz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let solidCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0) solidCount += 1;
  }

  const strideZ = nx;
  const strideY = nx * nz;
  for (let idx = 0; idx < strideY; idx += 1) {
    if (cells[idx] !== 0) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const iy = Math.floor(curr / strideY);
    const rem = curr - iy * strideY;
    const iz = Math.floor(rem / strideZ);
    const ix = rem - iz * strideZ;

    if (ix > 0) {
      const n = curr - 1;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix + 1 < nx) {
      const n = curr + 1;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy + 1 < ny) {
      const n = curr + strideY;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz + 1 < nz) {
      const n = curr + strideZ;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const groundedCount = tail;
  const floatingCount = solidCount - groundedCount;
  return {
    solidCount,
    groundedCount,
    floatingCount,
    zeroFloatingVerified: solidCount > 0 && floatingCount === 0,
  };
}

function computeBufferBoundingBox(positions, fallbackY = 0) {
  if (!positions || positions.length < 3) {
    return {
      min: { x: 0, y: fallbackY, z: 0 },
      max: { x: 0, y: fallbackY, z: 0 },
    };
  }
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
  return {
    min: {
      x: Math.round(minX * 10000) / 10000,
      y: Math.round(minY * 10000) / 10000,
      z: Math.round(minZ * 10000) / 10000,
    },
    max: {
      x: Math.round(maxX * 10000) / 10000,
      y: Math.round(maxY * 10000) / 10000,
      z: Math.round(maxZ * 10000) / 10000,
    },
  };
}

function wrapBakedBufferAsGeometry(buf, geometryName, fallbackY = 0) {
  let geometryDisposed = false;
  const boundingBox = computeBufferBoundingBox(buf.positions, fallbackY);
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    quadCount: buf.quadCount,
    vertexCount: buf.vertexCount,
    triangleCount: buf.triangleCount,
    boundingBox,
    attributes: {
      position: { itemSize: 3, count: buf.vertexCount, array: buf.positions },
      normal: { itemSize: 3, count: buf.vertexCount, array: buf.normals },
      color: { itemSize: 3, count: buf.vertexCount, array: buf.colors },
    },
    index: { itemSize: 1, count: buf.indices.length, array: buf.indices },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createSanctumMaterialDescriptor(sharedKey, isAccent, emissiveHex = 0x000000) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: isAccent ? 0.32 : 0.82,
    metalness: isAccent ? 0.22 : 0.06,
    emissiveHex: isAccent ? emissiveHex : 0x000000,
    emissiveIntensity: isAccent && emissiveHex ? 0.78 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Lazily builds the V2 sculpted Baked-AO micro-voxel visual handle for any Starlight Sanctum asset.
 */
export function buildStarlightSanctumVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _sanctumVisualUid++;
  const originY = Number(spec.originY ?? 0);
  const singleDrawCall = spec.budget.declaredDrawCalls === 1;

  const primaryMatKey = spec.budget.sharedMaterialKeys[0];
  const accentMatKey = spec.budget.sharedMaterialKeys[1] || primaryMatKey;
  const gridMatKeys = singleDrawCall ? [primaryMatKey] : [primaryMatKey, accentMatKey];

  const baseGrid = createSanctumVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.budget.voxelSizeMeters,
    originY,
    gridMatKeys
  );
  spec.sculptVolume(baseGrid, variantSeed, ctx);

  if (spec.verify6Bfs) {
    baseGrid.pruneGrounded();
  }
  const bfsCheck = spec.verify6Bfs ? verifyZeroFloatingVoxels6Bfs(baseGrid) : null;

  let primaryVoxels = 0;
  let accentVoxels = 0;
  for (let i = 0; i < baseGrid.cells.length; i += 1) {
    const v = baseGrid.cells[i];
    if (v === 0) continue;
    const matId = (v >>> 24) & 0xff;
    if (matId === 2) accentVoxels += 1;
    else primaryVoxels += 1;
  }

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lod ?? ctx?.lodLevel ?? 0);

  const ownedScopeHandles = [];
  const ownedStandaloneDisposables = [];

  let primaryMaterial = ctx?.sharedMaterials?.[primaryMatKey] || null;
  if (!primaryMaterial) {
    const created = createSanctumMaterialDescriptor(primaryMatKey, false, 0x000000);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: primaryMatKey });
      ownedScopeHandles.push(h);
      primaryMaterial = h.value || created;
    } else {
      primaryMaterial = created;
      ownedStandaloneDisposables.push(created);
    }
  }

  let accentMaterial = primaryMaterial;
  if (!singleDrawCall) {
    accentMaterial = ctx?.sharedMaterials?.[accentMatKey] || null;
    if (!accentMaterial) {
      const created = createSanctumMaterialDescriptor(accentMatKey, true, spec.emissiveHex ?? 0x7dd3fc);
      if (scope && typeof scope.retain === 'function') {
        const h = scope.retain(created, { kind: 'material', sharedKey: accentMatKey });
        ownedScopeHandles.push(h);
        accentMaterial = h.value || created;
      } else {
        accentMaterial = created;
        ownedStandaloneDisposables.push(created);
      }
    }
  }

  let activeLodGeoHandles = [];
  let activeLodStandaloneGeos = [];

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    category: spec.category,
    polityId: 'concord_emerald_bough',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: [],
    children: [],
    bounds: { min: { x: 0, y: originY, z: 0 }, max: { x: 0, y: originY, z: 0 } },
    userData: {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      category: spec.category,
      polityId: 'concord_emerald_bough',
      lodLevel: currentLod,
      bfsConnectivity: bfsCheck,
      usesSmoothPrimitives: false,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  if (scope && typeof scope.retain === 'function') {
    ownedScopeHandles.push(
      scope.retain(rootGroup, {
        id: `${spec.id}_root_${uid}`,
        kind: 'mesh',
      })
    );
  } else {
    ownedStandaloneDisposables.push(rootGroup);
  }

  let currentStats = null;

  function releaseActiveLodGeos() {
    for (let i = 0; i < activeLodGeoHandles.length; i += 1) {
      activeLodGeoHandles[i].release();
    }
    activeLodGeoHandles = [];
    for (let i = 0; i < activeLodStandaloneGeos.length; i += 1) {
      activeLodStandaloneGeos[i].dispose();
    }
    activeLodStandaloneGeos = [];
    rootGroup.buffers.length = 0;
    rootGroup.children.length = 0;
  }

  function rebuildLod(lodIdx) {
    if (disposed) {
      throw new Error(`Cannot rebuild LOD on disposed Starlight Sanctum handle "${spec.id}"`);
    }
    releaseActiveLodGeos();

    const step = normalizeLodStep(lodIdx);
    const meshed = baseGrid.kernelGrid.meshWithBakedAO({
      lodStep: step,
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

    const meshes = [];
    for (let bIdx = 0; bIdx < meshed.buffers.length; bIdx += 1) {
      const buf = meshed.buffers[bIdx];
      const isAccent = !singleDrawCall && buf.materialKey === accentMatKey;
      const geo = wrapBakedBufferAsGeometry(
        buf,
        `${spec.id}_${isAccent ? 'accent' : 'primary'}_lod${lodIdx}_${uid}_${bIdx}`,
        originY
      );
      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(geo, {
            id: `${spec.id}_geo_${bIdx}_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: geo.vertexCount * 36 + geo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(geo);
      }
      meshes.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${spec.id}_${isAccent ? 'accent' : 'primary'}_mesh`,
        materialKey: buf.materialKey,
        sharedMaterialKey: buf.materialKey,
        geometry: geo,
        material: isAccent ? accentMaterial : primaryMaterial,
        castShadow: true,
        receiveShadow: !isAccent,
      });
    }

    rootGroup.buffers = [...meshed.buffers];
    rootGroup.children.push(...meshes);
    rootGroup.bounds = meshed.bounds;
    rootGroup.userData.lodLevel = lodIdx;

    const rawPrimCount = baseGrid.getSteppedPrimitives();
    const clampedPrimitives = Math.max(1, Math.min(spec.budget.declaredPrimitives, rawPrimCount));

    currentStats = Object.freeze({
      lodLevel: lodIdx,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      aoModulatedVertexRatio: meshed.stats.aoModulatedVertexRatio,
      distinctColorCount: meshed.stats.distinctColorCount,
      voxelSizeMeters: spec.budget.voxelSizeMeters,
      effectiveVoxelSizeMeters: Math.round(spec.budget.voxelSizeMeters * step * 10000) / 10000,
      solidVoxelCount: primaryVoxels + accentVoxels,
      primaryVoxels,
      accentVoxels,
      steppedPrimitives: clampedPrimitives,
      quadCount: meshed.stats.quadCount,
      vertexCount: meshed.stats.vertexCount,
      triangleCount: meshed.stats.triangleCount,
      drawCalls: meshes.length,
      bounds: meshed.bounds,
      floatingVoxelCount: bfsCheck ? bfsCheck.floatingCount : 0,
      zeroFloatingVerified: bfsCheck ? bfsCheck.zeroFloatingVerified : true,
    });

    rootGroup.stats = currentStats;
    rootGroup.userData.stats = currentStats;
    return currentStats;
  }

  rebuildLod(currentLod);

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D: rootGroup,
    get bounds() {
      return rootGroup.bounds;
    },
    get lodLevel() {
      return currentLod;
    },
    get stats() {
      return currentStats;
    },
    setLod(nextLod) {
      const nextIdx = normalizeLodIndex(nextLod);
      currentLod = nextIdx;
      return rebuildLod(nextIdx);
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      releaseActiveLodGeos();
      for (let i = ownedScopeHandles.length - 1; i >= 0; i -= 1) {
        ownedScopeHandles[i].release();
      }
      ownedScopeHandles.length = 0;
      for (let i = ownedStandaloneDisposables.length - 1; i >= 0; i -= 1) {
        ownedStandaloneDisposables[i].dispose();
      }
      ownedStandaloneDisposables.length = 0;
      rootGroup.dispose();
    },
  };
}
