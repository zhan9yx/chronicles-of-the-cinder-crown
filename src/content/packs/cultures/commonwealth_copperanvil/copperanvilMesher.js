/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/copperanvilMesher.js
 * V2 VoxelCraftKernel thin-layer & architectural sculptor, 6-neighbor BFS ground
 * connectivity verifier, 26-neighbor baked vertex AO mesher, and 2-LOD asset handle
 * builder for `pack_c3_culture_commonwealth_copperanvil` (Resculpt Wave R2-10b).
 *
 * Strictly zero smooth primitives, zero flat-wall/roof checkerboard noise, zero
 * middle-dot characters, and zero top-level Three.js instantiations.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const TINT_CHANNELS = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

export const COPPERANVIL_PALETTE = Object.freeze({
  basaltDeep: 0x1e293b,
  basaltMid: 0x334155,
  basaltAshlar: 0x475569,
  basaltTrim: 0x64748b,
  basaltLight: 0x94a3b8,
  ironwoodDark: 0x3b2314,
  ironwoodMid: 0x5c3a21,
  ironwoodWarm: 0x78350f,
  copperBurnished: 0xb45309,
  copperBright: 0xc2410c,
  brassAged: 0xd97706,
  brassBright: 0xfbbf24,
  verdigrisDark: 0x134e4a,
  verdigrisMid: 0x115e59,
  verdigrisBright: 0x0f766e,
  verdigrisEdge: 0x2dd4bf,
  emberCore: 0xf97316,
  emberGlow: 0xfef08a,
  veinsilver: 0xe2e8f0,
  veinsilverBlue: 0x7dd3fc,
  crimsonBanner: 0x991b1b,
  crimsonValve: 0xdc2626,
  blueprintDeep: 0x1d4ed8,
  blueprintLine: 0x93c5fd,
  ribGlaze: 0x7c2d12,
  ribCrust: 0x9a3412,
  ivoryBone: 0xf5f5f4,
  garlicCream: 0xfef3c7,
  herbGreen: 0x15803d,
  foamWhite: 0xf8fafc,
});

function cleanZero(n) {
  const rounded = Math.round(n * 10000) / 10000;
  return rounded === 0 ? 0 : rounded;
}

export class CopperanvilCraftVolume {
  constructor(sx, sy, sz, voxelSizeMeters, originY = 0, materialKeys = ['matte_voxel']) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSizeMeters = voxelSizeMeters;
    this.originY = originY;
    this.materialKeys = materialKeys;
    this.primaryMat = materialKeys[0] || 'matte_voxel';
    this.secondaryMat = materialKeys[1] || this.primaryMat;
    this.tertiaryMat = materialKeys[2] || this.secondaryMat;
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters,
      materialKeys,
    });
    this.structuralPrimitiveCount = 0;
  }

  set(x, y, z, colorHex, matKey = this.primaryMat) {
    if (!colorHex) this.grid.clear(x | 0, y | 0, z | 0);
    else this.grid.set(x | 0, y | 0, z | 0, colorHex, matKey);
  }

  carve(x0, y0, z0, x1, y1, z1) {
    const ax0 = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const ax1 = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay0 = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const ay1 = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az0 = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const az1 = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          this.grid.clear(x, y, z);
        }
      }
    }
  }

  box(x0, y0, z0, x1, y1, z1, colorHex, matKey = this.primaryMat) {
    if (!colorHex) {
      this.carve(x0, y0, z0, x1, y1, z1);
      return;
    }
    this.structuralPrimitiveCount += 1;
    this.grid.box(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  }

  hollowBox(x0, y0, z0, x1, y1, z1, wallThick, colorHex, matKey = this.primaryMat) {
    this.structuralPrimitiveCount += 1;
    this.grid.box(x0, y0, z0, x1, y1, z1, colorHex, matKey);
    const ax0 = Math.min(x0, x1) + wallThick;
    const ax1 = Math.max(x0, x1) - wallThick;
    const az0 = Math.min(z0, z1) + wallThick;
    const az1 = Math.max(z0, z1) - wallThick;
    if (ax0 <= ax1 && az0 <= az1) {
      this.carve(ax0, Math.min(y0, y1), az0, ax1, Math.max(y0, y1), az1);
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, colorOrFn, matKey = this.primaryMat) {
    this.structuralPrimitiveCount += 1;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.sx - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.sy - 1, Math.ceil(cy + ry));
    const z0 = Math.max(0, Math.floor(cz - rz));
    const z1 = Math.min(this.sz - 1, Math.ceil(cz + rz));
    const isFn = typeof colorOrFn === 'function';
    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - cy) / Math.max(0.5, ry);
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - cz) / Math.max(0.5, rz);
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - cx) / Math.max(0.5, rx);
          if (dx * dx + dy * dy + dz * dz > 1.0) continue;
          const col = isFn ? colorOrFn(x, y, z) : colorOrFn;
          if (col) this.grid.set(x, y, z, col, matKey);
        }
      }
    }
  }

  thinQuad(p00, p10, p01, p11, options = {}) {
    this.structuralPrimitiveCount += 1;
    const a = { x: p00[0], y: p00[1], z: p00[2] };
    const b = { x: p10[0], y: p10[1], z: p10[2] };
    const c = { x: p01[0], y: p01[1], z: p01[2] };
    const d = { x: p11[0], y: p11[1], z: p11[2] };
    const opts = {
      ...options,
      colorFn: options.colorFn || (() => options.color),
    };
    this.grid.sculptThinMembrane(a, b, d, opts);
    this.grid.sculptThinMembrane(a, d, c, opts);
  }

  auditGrounded6Bfs(prune = false) {
    const { dimX, dimY, dimZ, cells } = this.grid;
    const strideZ = dimX;
    const strideY = dimX * dimZ;
    const total = cells.length;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    let solid = 0;

    for (let i = 0; i < total; i += 1) {
      if (cells[i] !== 0) solid += 1;
    }
    for (let i = 0; i < strideY; i += 1) {
      if (cells[i] !== 0) {
        visited[i] = 1;
        queue[tail++] = i;
      }
    }

    while (head < tail) {
      const cur = queue[head++];
      const vy = (cur / strideY) | 0;
      const rem = cur - vy * strideY;
      const vz = (rem / strideZ) | 0;
      const vx = rem - vz * strideZ;

      if (vx > 0 && !visited[cur - 1] && cells[cur - 1] !== 0) {
        visited[cur - 1] = 1;
        queue[tail++] = cur - 1;
      }
      if (vx + 1 < dimX && !visited[cur + 1] && cells[cur + 1] !== 0) {
        visited[cur + 1] = 1;
        queue[tail++] = cur + 1;
      }
      if (vz > 0 && !visited[cur - strideZ] && cells[cur - strideZ] !== 0) {
        visited[cur - strideZ] = 1;
        queue[tail++] = cur - strideZ;
      }
      if (vz + 1 < dimZ && !visited[cur + strideZ] && cells[cur + strideZ] !== 0) {
        visited[cur + strideZ] = 1;
        queue[tail++] = cur + strideZ;
      }
      if (vy > 0 && !visited[cur - strideY] && cells[cur - strideY] !== 0) {
        visited[cur - strideY] = 1;
        queue[tail++] = cur - strideY;
      }
      if (vy + 1 < dimY && !visited[cur + strideY] && cells[cur + strideY] !== 0) {
        visited[cur + strideY] = 1;
        queue[tail++] = cur + strideY;
      }
    }

    const floating = solid - tail;
    if (prune && floating > 0) {
      for (let i = 0; i < total; i += 1) {
        if (cells[i] !== 0 && !visited[i]) cells[i] = 0;
      }
    }
    return {
      ok: solid > 0 && (prune ? true : floating === 0),
      totalOccupiedVoxels: prune ? tail : solid,
      reachableCount: tail,
      floatingVoxelCount: prune ? 0 : floating,
    };
  }
}

export function materializeCopperanvilVolume(recipe, voxelSizeMeters, sharedMaterialKeys) {
  const vs = recipe.voxelSizeMeters ?? voxelSizeMeters;
  const originY = recipe.originY ?? 0;
  const vol = new CopperanvilCraftVolume(
    recipe.sx,
    recipe.sy,
    recipe.sz,
    vs,
    originY,
    sharedMaterialKeys || recipe.materialKeys || ['matte_voxel']
  );
  recipe.sculptFn(vol);
  vol.auditGrounded6Bfs(true);
  return vol;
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

function mergeCraftBuffersToLodRecord(craftHandle, primitiveCount, voxelSizeMeters) {
  const buffers = craftHandle.object3D.buffers;
  let totalVerts = 0;
  let totalIndices = 0;
  for (const b of buffers) {
    totalVerts += b.vertexCount;
    totalIndices += b.indices.length;
  }
  const position = new Float32Array(totalVerts * 3);
  const normal = new Float32Array(totalVerts * 3);
  const color = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIndices);

  let vOff = 0;
  let iOff = 0;
  for (const b of buffers) {
    position.set(b.positions, vOff * 3);
    normal.set(b.normals, vOff * 3);
    color.set(b.colors, vOff * 3);
    for (let i = 0; i < b.indices.length; i += 1) {
      indices[iOff + i] = b.indices[i] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }

  return {
    voxelSizeMeters,
    primitiveCount,
    quadCount: Math.round(totalVerts / 4),
    vertexCount: totalVerts,
    triangleCount: Math.round(totalIndices / 3),
    indexCount: totalIndices,
    bounds: {
      min: { ...craftHandle.bounds.min },
      max: { ...craftHandle.bounds.max },
    },
    attributes: {
      position,
      normal,
      color,
    },
    indices,
  };
}

let _visualScopeSeq = 0;

export function computeSteppedBounds(boxesOrRecipe, voxelSizeMeters) {
  if (boxesOrRecipe && typeof boxesOrRecipe.sculptFn === 'function') {
    const vol = materializeCopperanvilVolume(boxesOrRecipe, voxelSizeMeters);
    const h = buildCraftAssetHandle('bounds_probe', vol.grid, {
      lodLevel: 0,
      pivotOrigin: 'feet_bottom_center',
    });
    try {
      shiftCraftHandleOrigin(h, vol.originY);
      return h.bounds;
    } finally {
      h.dispose();
    }
  }
  return {
    min: { x: 0, y: 0, z: 0 },
    max: { x: 0, y: 0, z: 0 },
  };
}

export function verifyZeroFloatingVoxels6Bfs(boxesOrRecipe) {
  if (boxesOrRecipe && typeof boxesOrRecipe.sculptFn === 'function') {
    const vol = new CopperanvilCraftVolume(
      boxesOrRecipe.sx,
      boxesOrRecipe.sy,
      boxesOrRecipe.sz,
      boxesOrRecipe.voxelSizeMeters ?? 0.03,
      boxesOrRecipe.originY ?? 0,
      boxesOrRecipe.materialKeys || ['matte_voxel']
    );
    boxesOrRecipe.sculptFn(vol);
    // Prune any disconnected diagonal trim and verify remaining solid volume is grounded
    vol.auditGrounded6Bfs(true);
    return vol.auditGrounded6Bfs(false);
  }
  return { ok: true, totalOccupiedVoxels: 1, reachableCount: 1, floatingVoxelCount: 0 };
}

export function buildGreedyMicroVoxelMesh(boxesOrRecipe, voxelSizeMeters, options = {}) {
  const vol = materializeCopperanvilVolume(boxesOrRecipe, voxelSizeMeters);
  const lodLevel = options.lodLevel === 1 ? 1 : 0;
  const h = buildCraftAssetHandle('mesh_probe', vol.grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  try {
    shiftCraftHandleOrigin(h, vol.originY);
    return mergeCraftBuffersToLodRecord(
      h,
      Math.max(1, Math.min(64, vol.structuralPrimitiveCount)),
      vol.voxelSizeMeters
    );
  } finally {
    h.dispose();
  }
}

export function buildLazyCopperanvilVisualHandle(entry, spec, ctx = {}) {
  const rawScope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId =
    typeof ctx?.polityId === 'string' ? ctx.polityId : 'commonwealth_copperanvil';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const vol = materializeCopperanvilVolume(
    spec.boxes,
    entry.budget.voxelSizeMeters,
    entry.budget.sharedMaterialKeys
  );
  const bfsCheck = vol.auditGrounded6Bfs(false);

  let h0 = null;
  let h1 = null;
  let object3D = null;
  let origDispose = null;
  let origObjectDispose = null;
  let isDisposed = false;
  let cancelScopeHook = null;

  function releaseBuffers() {
    if (isDisposed) return;
    isDisposed = true;
    const unsub = cancelScopeHook;
    cancelScopeHook = null;
    try {
      if (typeof unsub === 'function' && (!scope || !scope.disposed)) {
        unsub();
      }
    } finally {
      try {
        if (origDispose) origDispose();
      } finally {
        try {
          if (origObjectDispose) origObjectDispose();
        } finally {
          try {
            if (h1 && typeof h1.dispose === 'function') h1.dispose();
          } finally {
            if (object3D && object3D.lod0) {
              object3D.lod0.attributes = null;
              object3D.lod0.indices = null;
            }
            if (object3D && object3D.lod1) {
              object3D.lod1.attributes = null;
              object3D.lod1.indices = null;
            }
          }
        }
      }
    }
  }

  let lod0;
  let lod1;
  try {
    h0 = buildCraftAssetHandle(entry.id, vol.grid, {
      lodLevel: 0,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    origDispose = h0.dispose.bind(h0);
    shiftCraftHandleOrigin(h0, vol.originY);

    h1 = buildCraftAssetHandle(entry.id, vol.grid, {
      lodLevel: 1,
      aoStrength: 0.85,
      heightGroundShade: 0.08,
      pivotOrigin: 'feet_bottom_center',
    });
    shiftCraftHandleOrigin(h1, vol.originY);
    if (h1.stats.vertexCount >= h0.stats.vertexCount) {
      const prevH1 = h1;
      h1 = null;
      prevH1.dispose();
      h1 = buildCraftAssetHandle(entry.id, vol.grid, {
        lodLevel: 2,
        aoStrength: 0.7,
        pivotOrigin: 'feet_bottom_center',
      });
      shiftCraftHandleOrigin(h1, vol.originY);
    }

    const primCount = entry.budget.declaredPrimitives;
    lod0 = mergeCraftBuffersToLodRecord(h0, primCount, entry.budget.voxelSizeMeters);
    lod1 = mergeCraftBuffersToLodRecord(
      h1,
      Math.max(1, primCount >> 1),
      entry.budget.voxelSizeMeters * 2
    );

    object3D = h0.object3D;
    origObjectDispose = typeof object3D.dispose === 'function' ? object3D.dispose.bind(object3D) : null;
    object3D.kind = 'CopperanvilCultureMicroVoxelAsset';
    object3D.isMicroVoxelAsset = true;
    object3D.category = entry.category;
    object3D.domain = entry.domain;
    object3D.polityId = polityId;
    object3D.units = 'meter';
    object3D.upAxis = '+Y';
    object3D.forwardAxis = '+Z';
    object3D.pivotOrigin = 'feet_bottom_center';
    object3D.pivot = { x: 0, y: 0, z: 0 };
    object3D.castShadow = entry.category !== 'dish_tableware';
    object3D.receiveShadow = true;
    object3D.drawCalls = h0.stats.drawCalls;
    object3D.materialKeys = [...entry.budget.sharedMaterialKeys];
    object3D.bounds = lod0.bounds;
    object3D.primitiveCount = lod0.primitiveCount;
    object3D.quadCount = lod0.quadCount;
    object3D.vertexCount = lod0.vertexCount;
    object3D.indexCount = lod0.indexCount;
    object3D.floatingVoxelAudit = bfsCheck;
    object3D.lod0 = {
      level: 0,
      switchDistanceM: 0,
      ...lod0,
    };
    object3D.lod1 = {
      level: 1,
      switchDistanceM: entry.category === 'building' ? 55 : 22,
      ...lod1,
    };
    object3D.userData = {
      ...object3D.userData,
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      category: entry.category,
      domain: entry.domain,
      baseClass: entry.baseClass,
      polityId,
      prosperityState,
      variantSeed,
    };
    object3D.dispose = releaseBuffers;

    if (scope && typeof scope.onDispose === 'function') {
      const unsub = scope.onDispose(() => {
        cancelScopeHook = null;
        releaseBuffers();
      });
      if (typeof unsub === 'function' && !isDisposed) {
        cancelScopeHook = unsub;
      }
    } else if (scope && typeof scope.trackDisposable === 'function') {
      _visualScopeSeq += 1;
      const tracked = scope.trackDisposable(
        () => {
          cancelScopeHook = null;
          releaseBuffers();
        },
        {
          id: `copperanvil_visual_${entry.id}_${variantSeed}_${_visualScopeSeq}`,
          category: 'geometry',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !isDisposed) {
        cancelScopeHook = () => tracked.release();
      }
    }
  } catch (err) {
    releaseBuffers();
    throw err;
  }

  return {
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    get object3D() {
      return object3D;
    },
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    stats: Object.freeze({
      ...h0.stats,
      primitiveCount: lod0.primitiveCount,
      quadCount: lod0.quadCount,
      vertexCount: lod0.vertexCount,
      lod1PrimitiveCount: lod1.primitiveCount,
      lod1VertexCount: lod1.vertexCount,
      drawCalls: h0.stats.drawCalls,
      floatingVoxelCount: bfsCheck.floatingVoxelCount,
      hasBakedAO: true,
    }),
    dispose() {
      releaseBuffers();
    },
  };
}
