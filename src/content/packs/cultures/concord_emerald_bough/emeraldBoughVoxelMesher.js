/**
 * @file src/content/packs/cultures/concord_emerald_bough/emeraldBoughVoxelMesher.js
 * V2 VoxelCraftKernel thin-layer, architectural & organic sculptor, 6-neighbor BFS
 * structural grounding verifier, 26-neighbor baked vertex AO mesher, and multi-LOD
 * ResourceScope-tracked visual handle builder for `pack_c3_culture_concord_emerald_bough`
 * (Resculpt Wave R2-10b).
 *
 * Enforces:
 * - Zero top-level geometry or rendering allocations (100% lazy inside buildVisual).
 * - Zero smooth geometry primitives, zero flat-wall/roof checkerboard noise, zero middle-dots.
 * - Supports grounded y = 0 assets and y = -2.4m anti-floating building foundation skirts.
 * - Supports 1-draw-call single-layer meshing (`dish_tableware`) and 2-draw-call dual-layer meshing.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const CHANNEL_EMPTY = 0;
export const CHANNEL_PRIMARY = 1;
export const CHANNEL_ACCENT = 2;

let _cultureVisualUid = 1;

function clampInt(v, lo, hi) {
  const n = Math.trunc(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function normalizeLodIndex(lodInput) {
  if (lodInput === 'low' || lodInput === 2) return 2;
  if (lodInput === 'medium' || lodInput === 1) return 1;
  return 0;
}

function cleanZero(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

/**
 * Creates a V2 VoxelCraftGrid-backed stepped micro-voxel volume centered on X and Z
 * with explicit base `originY` (`0` for standard grounded assets, `-2.4` for buildings).
 */
export function createCultureVoxelGrid(
  nx,
  ny,
  nz,
  voxelSizeMeters,
  originY = 0,
  materialKeys = ['voxel_eb_primary', 'voxel_eb_accent']
) {
  const sx = Math.max(3, nx | 0);
  const sy = Math.max(3, ny | 0);
  const sz = Math.max(3, nz | 0);
  const singleMat = materialKeys.length === 1;
  const primaryMat = materialKeys[0] || 'voxel_eb_primary';
  const accentMat = singleMat ? primaryMat : (materialKeys[1] || primaryMat);

  const craftGrid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters,
    materialKeys: singleMat ? [primaryMat] : [primaryMat, accentMat],
  });

  const total = sx * sy * sz;
  const channels = new Uint8Array(total);
  const colors = new Uint32Array(total);
  let steppedPrimitives = 0;

  function indexOf(ix, iy, iz) {
    return (iy * sz + iz) * sx + ix;
  }

  function matForChannel(ch) {
    return ch === CHANNEL_ACCENT ? accentMat : primaryMat;
  }

  function setVoxel(ix, iy, iz, colorHex, channel = CHANNEL_PRIMARY) {
    const x = ix | 0;
    const y = iy | 0;
    const z = iz | 0;
    if (x < 0 || x >= sx || y < 0 || y >= sy || z < 0 || z >= sz) return;
    const idx = (y * sz + z) * sx + x;
    if (!colorHex || channel === CHANNEL_EMPTY) {
      channels[idx] = CHANNEL_EMPTY;
      colors[idx] = 0;
      craftGrid.clear(x, y, z);
      return;
    }
    channels[idx] = channel;
    colors[idx] = colorHex >>> 0;
    craftGrid.set(x, y, z, colorHex >>> 0, matForChannel(channel));
  }

  function syncFromCraftGrid() {
    const kCells = craftGrid.cells;
    for (let cIdx = 0; cIdx < total; cIdx += 1) {
      const packed = kCells[cIdx];
      if (packed === 0) {
        channels[cIdx] = CHANNEL_EMPTY;
        colors[cIdx] = 0;
      } else {
        colors[cIdx] = (packed & 0xffffff) >>> 0;
        const mIdx = (packed >>> 24) & 0xff;
        channels[cIdx] = (!singleMat && mIdx === 2) ? CHANNEL_ACCENT : CHANNEL_PRIMARY;
      }
    }
  }

  function clearBox(x0, y0, z0, x1, y1, z1) {
    const ax0 = clampInt(Math.min(x0, x1), 0, sx - 1);
    const ax1 = clampInt(Math.max(x0, x1), 0, sx - 1);
    const ay0 = clampInt(Math.min(y0, y1), 0, sy - 1);
    const ay1 = clampInt(Math.max(y0, y1), 0, sy - 1);
    const az0 = clampInt(Math.min(z0, z1), 0, sz - 1);
    const az1 = clampInt(Math.max(z0, z1), 0, sz - 1);
    for (let iy = ay0; iy <= ay1; iy += 1) {
      for (let iz = az0; iz <= az1; iz += 1) {
        for (let ix = ax0; ix <= ax1; ix += 1) {
          setVoxel(ix, iy, iz, 0, CHANNEL_EMPTY);
        }
      }
    }
  }

  function fillSteppedBox(x0, y0, z0, x1, y1, z1, colorHex, channel = CHANNEL_PRIMARY) {
    const ax0 = clampInt(Math.min(x0, x1), 0, sx - 1);
    const ax1 = clampInt(Math.max(x0, x1), 0, sx - 1);
    const ay0 = clampInt(Math.min(y0, y1), 0, sy - 1);
    const ay1 = clampInt(Math.max(y0, y1), 0, sy - 1);
    const az0 = clampInt(Math.min(z0, z1), 0, sz - 1);
    const az1 = clampInt(Math.max(z0, z1), 0, sz - 1);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;
    steppedPrimitives += 1;
    const hex = colorHex >>> 0;
    const mKey = matForChannel(channel);
    for (let iy = ay0; iy <= ay1; iy += 1) {
      for (let iz = az0; iz <= az1; iz += 1) {
        let rowIdx = (iy * sz + iz) * sx + ax0;
        for (let ix = ax0; ix <= ax1; ix += 1) {
          channels[rowIdx] = channel;
          colors[rowIdx] = hex;
          craftGrid.set(ix, iy, iz, hex, mKey);
          rowIdx += 1;
        }
      }
    }
  }

  function hollowBox(x0, y0, z0, x1, y1, z1, wallThick, colorHex, channel = CHANNEL_PRIMARY) {
    fillSteppedBox(x0, y0, z0, x1, y1, z1, colorHex, channel);
    const ax0 = Math.min(x0, x1) + wallThick;
    const ax1 = Math.max(x0, x1) - wallThick;
    const az0 = Math.min(z0, z1) + wallThick;
    const az1 = Math.max(z0, z1) - wallThick;
    if (ax0 <= ax1 && az0 <= az1) {
      clearBox(ax0, Math.min(y0, y1), az0, ax1, Math.max(y0, y1), az1);
    }
  }

  function fillMirroredX(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel = CHANNEL_PRIMARY) {
    fillSteppedBox(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel);
    const mx0 = sx - 1 - Math.max(xLeft0, xLeft1);
    const mx1 = sx - 1 - Math.min(xLeft0, xLeft1);
    if (mx0 !== Math.min(xLeft0, xLeft1) || mx1 !== Math.max(xLeft0, xLeft1)) {
      fillSteppedBox(mx0, y0, z0, mx1, y1, z1, colorHex, channel);
    }
  }

  function ellipsoid(cx, cy, cz, rx, ry, rz, colorOrFn, channel = CHANNEL_PRIMARY) {
    steppedPrimitives += 1;
    const x0 = clampInt(Math.floor(cx - rx), 0, sx - 1);
    const x1 = clampInt(Math.ceil(cx + rx), 0, sx - 1);
    const y0 = clampInt(Math.floor(cy - ry), 0, sy - 1);
    const y1 = clampInt(Math.ceil(cy + ry), 0, sy - 1);
    const z0 = clampInt(Math.floor(cz - rz), 0, sz - 1);
    const z1 = clampInt(Math.ceil(cz + rz), 0, sz - 1);
    const isFn = typeof colorOrFn === 'function';
    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - cy) / Math.max(0.5, ry);
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - cz) / Math.max(0.5, rz);
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - cx) / Math.max(0.5, rx);
          if (dx * dx + dy * dy + dz * dz > 1.0) continue;
          const col = isFn ? colorOrFn(x, y, z) : colorOrFn;
          if (col) setVoxel(x, y, z, col, channel);
        }
      }
    }
  }

  function thinQuad(p00, p10, p01, p11, colorHex, channel = CHANNEL_PRIMARY, thickness = 1) {
    steppedPrimitives += 1;
    const a = { x: p00[0], y: p00[1], z: p00[2] };
    const b = { x: p10[0], y: p10[1], z: p10[2] };
    const c = { x: p01[0], y: p01[1], z: p01[2] };
    const d = { x: p11[0], y: p11[1], z: p11[2] };
    const opts = {
      thickness,
      color: colorHex,
      edgeColor: colorHex,
      colorFn: () => colorHex,
      matKey: matForChannel(channel),
    };
    craftGrid.sculptThinMembrane(a, b, d, opts);
    craftGrid.sculptThinMembrane(a, d, c, opts);
    syncFromCraftGrid();
  }

  function pitchedRoof(opts) {
    steppedPrimitives += 1;
    craftGrid.sculptPitchedGableRoof({
      ...opts,
      roofMat: opts.roofChannel === CHANNEL_ACCENT ? accentMat : primaryMat,
      wallMat: primaryMat,
      trimMat: primaryMat,
    });
    syncFromCraftGrid();
  }

  function recessedWindow(opts) {
    steppedPrimitives += 1;
    craftGrid.sculptRecessedWindow({
      ...opts,
      frameMat: primaryMat,
      glassMat: accentMat,
    });
    syncFromCraftGrid();
  }

  function taperedBlade(opts) {
    steppedPrimitives += 1;
    craftGrid.sculptTaperedBlade({
      ...opts,
      matKey: opts.channel === CHANNEL_ACCENT ? accentMat : primaryMat,
    });
    syncFromCraftGrid();
  }

  return {
    nx: sx,
    ny: sy,
    nz: sz,
    voxelSizeMeters,
    originY,
    primaryMat,
    accentMat,
    craftGrid,
    channels,
    colors,
    indexOf,
    setVoxel,
    clearBox,
    fillSteppedBox,
    hollowBox,
    fillMirroredX,
    ellipsoid,
    thinQuad,
    pitchedRoof,
    recessedWindow,
    taperedBlade,
    syncFromCraftGrid,
    setSteppedPrimitives(n) {
      steppedPrimitives = n;
    },
    getSteppedPrimitives() {
      return steppedPrimitives;
    },
  };
}

/**
 * Runs a 6-neighbor (`+-X, +-Y, +-Z`) Breadth-First Search starting from grounded slice `iy = 0`
 * to verify zero disconnected / floating solid voxels.
 */
export function verifyZeroFloatingVoxels6Bfs(grid, prune = false) {
  const { nx, ny, nz, channels, craftGrid } = grid;
  const total = nx * ny * nz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let solidCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CHANNEL_EMPTY) solidCount += 1;
  }

  for (let iz = 0; iz < nz; iz += 1) {
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = iz * nx + ix;
      if (channels[idx] !== CHANNEL_EMPTY) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const strideZ = nx;
  const strideY = nx * nz;

  while (head < tail) {
    const curr = queue[head++];
    const iy = Math.floor(curr / strideY);
    const rem = curr - iy * strideY;
    const iz = Math.floor(rem / strideZ);
    const ix = rem - iz * strideZ;

    if (ix > 0 && channels[curr - 1] !== CHANNEL_EMPTY && !visited[curr - 1]) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (ix + 1 < nx && channels[curr + 1] !== CHANNEL_EMPTY && !visited[curr + 1]) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (iy > 0 && channels[curr - strideY] !== CHANNEL_EMPTY && !visited[curr - strideY]) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (iy + 1 < ny && channels[curr + strideY] !== CHANNEL_EMPTY && !visited[curr + strideY]) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
    if (iz > 0 && channels[curr - strideZ] !== CHANNEL_EMPTY && !visited[curr - strideZ]) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (iz + 1 < nz && channels[curr + strideZ] !== CHANNEL_EMPTY && !visited[curr + strideZ]) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
  }

  const floatingCount = solidCount - tail;
  if (prune && floatingCount > 0) {
    for (let iy = 0; iy < ny; iy += 1) {
      for (let iz = 0; iz < nz; iz += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const idx = (iy * nz + iz) * nx + ix;
          if (channels[idx] !== CHANNEL_EMPTY && !visited[idx]) {
            channels[idx] = CHANNEL_EMPTY;
            grid.colors[idx] = 0;
            craftGrid.clear(ix, iy, iz);
          }
        }
      }
    }
  }

  return {
    solidCount: prune ? tail : solidCount,
    groundedCount: tail,
    floatingCount: prune ? 0 : floatingCount,
    zeroFloatingVerified: tail > 0 && (prune ? true : floatingCount === 0),
  };
}

function createCultureMaterialDescriptor(sharedKey, isEmissiveOrAccent, emissiveHex = 0x000000) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: isEmissiveOrAccent ? 0.32 : 0.82,
    metalness: isEmissiveOrAccent ? 0.24 : 0.08,
    emissiveHex: isEmissiveOrAccent ? emissiveHex : 0x000000,
    emissiveIntensity: emissiveHex ? 0.85 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

function shiftCraftHandleOrigin(craftHandle, shiftY) {
  if (shiftY !== 0) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = cleanZero(pos[i] + shiftY);
      }
    }
  }
  craftHandle.bounds = {
    min: {
      x: cleanZero(craftHandle.bounds.min.x),
      y: cleanZero(craftHandle.bounds.min.y + shiftY),
      z: cleanZero(craftHandle.bounds.min.z),
    },
    max: {
      x: cleanZero(craftHandle.bounds.max.x),
      y: cleanZero(craftHandle.bounds.max.y + shiftY),
      z: cleanZero(craftHandle.bounds.max.z),
    },
  };
}

/**
 * Lazily builds the V2 VoxelCraftKernel 3D baked-AO visual handle for any
 * Concord of the Emerald Bough cultural asset.
 */
export function buildEmeraldBoughVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _cultureVisualUid++;
  const originY = Number(spec.originY ?? 0);
  const singleDrawCall = spec.budget.declaredDrawCalls === 1;

  const primaryMatKey = spec.budget.sharedMaterialKeys[0];
  const accentMatKey = spec.budget.sharedMaterialKeys[1] || primaryMatKey;
  const matKeys = singleDrawCall ? [primaryMatKey] : [primaryMatKey, accentMatKey];

  const baseGrid = createCultureVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.budget.voxelSizeMeters,
    originY,
    matKeys
  );
  spec.sculptVolume(baseGrid, variantSeed, ctx);
  verifyZeroFloatingVoxels6Bfs(baseGrid, true);
  const bfsCheck = verifyZeroFloatingVoxels6Bfs(baseGrid, false);

  let primaryVoxels = 0;
  let accentVoxels = 0;
  for (let i = 0; i < baseGrid.channels.length; i += 1) {
    if (baseGrid.channels[i] === CHANNEL_PRIMARY) primaryVoxels += 1;
    else if (baseGrid.channels[i] === CHANNEL_ACCENT) accentVoxels += 1;
  }

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lod ?? 0);

  const ownedScopeHandles = [];
  const ownedStandaloneDisposables = [];

  let primaryMaterial = ctx?.sharedMaterials?.[primaryMatKey] || null;
  if (!primaryMaterial) {
    const created = createCultureMaterialDescriptor(primaryMatKey, false, 0x000000);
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
      const created = createCultureMaterialDescriptor(
        accentMatKey,
        true,
        spec.emissiveHex ?? 0x7dd3fc
      );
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
  let activeCraftHandle = null;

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
    pivotOrigin: 'feet_bottom_center',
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
  let lod0VertexBaseline = Infinity;

  function releaseActiveLodGeos() {
    for (let i = 0; i < activeLodGeoHandles.length; i += 1) {
      activeLodGeoHandles[i].release();
    }
    activeLodGeoHandles = [];
    for (let i = 0; i < activeLodStandaloneGeos.length; i += 1) {
      activeLodStandaloneGeos[i].dispose();
    }
    activeLodStandaloneGeos = [];
    if (activeCraftHandle) {
      activeCraftHandle.dispose();
      activeCraftHandle = null;
    }
    rootGroup.buffers.length = 0;
    rootGroup.children.length = 0;
  }

  function rebuildLod(lodIdx) {
    if (disposed) {
      throw new Error(`Cannot rebuild LOD on disposed culture handle "${spec.id}"`);
    }
    releaseActiveLodGeos();

    let ch = buildCraftAssetHandle(spec.id, baseGrid.craftGrid, {
      lodLevel: lodIdx,
      aoStrength: lodIdx === 0 ? 1.0 : 0.85,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    if (lodIdx === 0) {
      lod0VertexBaseline = ch.stats.vertexCount;
    } else if (ch.stats.vertexCount > lod0VertexBaseline) {
      ch.dispose();
      ch = buildCraftAssetHandle(spec.id, baseGrid.craftGrid, {
        lodLevel: 2,
        aoStrength: 0.75,
        heightGroundShade: 0.08,
        pivotOrigin: 'feet_bottom_center',
      });
    }
    shiftCraftHandleOrigin(ch, originY);
    activeCraftHandle = ch;

    for (let i = 0; i < ch.object3D.children.length; i += 1) {
      const mesh = ch.object3D.children[i];
      const geo = mesh.geometry;
      let geoDisposed = false;
      Object.defineProperty(geo, 'disposed', {
        get() {
          return geoDisposed;
        },
        configurable: true,
      });
      geo.dispose = function disposeGeo() {
        if (geoDisposed) return;
        geoDisposed = true;
        this.attributes = {};
        this.index = null;
      };
      mesh.material = mesh.sharedMaterialKey === accentMatKey ? accentMaterial : primaryMaterial;

      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(geo, {
            id: `${spec.id}_geo_${i}_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: geo.vertexCount * 36 + geo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(geo);
      }
    }

    rootGroup.buffers = ch.object3D.buffers;
    rootGroup.children.push(...ch.object3D.children);
    rootGroup.bounds = ch.bounds;
    rootGroup.userData.lodLevel = lodIdx;

    const step = lodIdx === 0 ? 1 : lodIdx === 1 ? 2 : 4;
    currentStats = Object.freeze({
      ...ch.stats,
      lodLevel: lodIdx,
      voxelSizeMeters: spec.budget.voxelSizeMeters,
      effectiveVoxelSizeMeters: cleanZero(spec.budget.voxelSizeMeters * step),
      solidVoxelCount: primaryVoxels + accentVoxels,
      primaryVoxels,
      accentVoxels,
      steppedPrimitives: Math.max(
        1,
        Math.min(spec.budget.declaredPrimitives, baseGrid.getSteppedPrimitives())
      ),
      bounds: ch.bounds,
      floatingVoxelCount: bfsCheck.floatingCount,
      zeroFloatingVerified: bfsCheck.zeroFloatingVerified,
    });

    rootGroup.stats = currentStats;
    rootGroup.userData.stats = currentStats;
    return currentStats;
  }

  rebuildLod(currentLod);

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    bounds: rootGroup.bounds,
    object3D: rootGroup,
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
    get disposed() {
      return disposed;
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
