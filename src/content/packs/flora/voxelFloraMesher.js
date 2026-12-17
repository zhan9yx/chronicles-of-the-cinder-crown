/**
 * @file src/content/packs/flora/voxelFloraMesher.js
 * V2 VoxelCraftKernel-backed organic micro-voxel mesher, 26-neighbor Baked Vertex AO
 * handle builder, 6-BFS grounded connectivity auditor, and single-draw-call instanced
 * transform template builder for `pack_c1_flora_instanced_botany`.
 *
 * Strict hygiene: zero Unicode Emoji, zero middle-dot chars, zero smooth primitives,
 * zero top-level geometry allocation.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  packColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export { VoxelCraftGrid, lerpColorHex, packColorHex, shadeColorHex };

export const FLORA_SHARED_MATERIAL_KEY = 'voxel_flora_foliage_instanced';

export const TINT_CHANNEL_MAP = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

function cleanZero(n) {
  const rounded = Math.round(Number(n) * 1e4) / 1e4;
  return rounded === 0 ? 0 : rounded;
}

export function cleanBounds(bounds) {
  return {
    min: {
      x: cleanZero(bounds.min.x),
      y: cleanZero(bounds.min.y),
      z: cleanZero(bounds.min.z),
    },
    max: {
      x: cleanZero(bounds.max.x),
      y: cleanZero(bounds.max.y),
      z: cleanZero(bounds.max.z),
    },
  };
}

function hashSeed(seed) {
  let h = (Number(seed) | 0) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function createMulberry32(seed) {
  let state = hashSeed(seed) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function modulateHexForProsperity(hex, prosperityState) {
  if (prosperityState !== 'ruined' && prosperityState !== 'weathered') {
    return packColorHex(hex);
  }
  const factor = prosperityState === 'ruined' ? 0.74 : 0.89;
  return shadeColorHex(hex, factor, 0);
}

/**
 * Seals internal 1-voxel micro-pinholes (preserving open branch windows and scalloped
 * outer foliage silhouettes), trims 1-voxel orphan burrs above `ySmoothStart`, and
 * snaps continuous lerp colors onto the curated multi-shade botanical palette so flat
 * leaf clusters greedy-merge cleanly with 26-neighbor Baked AO.
 */
export function polishBotanicalCraftGrid(grid, paletteHexes, options = {}) {
  const ySmoothStart = Math.max(1, options.ySmoothStart ?? 4);
  const passes = options.passes ?? 2;
  const prosperityState = options.prosperityState || 'flourishing';

  for (let pass = 0; pass < passes; pass += 1) {
    const changes = [];
    for (let y = ySmoothStart; y < grid.dimY - 1; y += 1) {
      for (let z = 1; z < grid.dimZ - 1; z += 1) {
        for (let x = 1; x < grid.dimX - 1; x += 1) {
          const cur = grid.get(x, y, z);
          let n = 0;
          let donor = 0;
          const v0 = grid.get(x - 1, y, z); if (v0) { n += 1; donor = v0; }
          const v1 = grid.get(x + 1, y, z); if (v1) { n += 1; donor = v1; }
          const v2 = grid.get(x, y - 1, z); if (v2) { n += 1; donor = v2; }
          const v3 = grid.get(x, y + 1, z); if (v3) { n += 1; donor = v3; }
          const v4 = grid.get(x, y, z - 1); if (v4) { n += 1; donor = v4; }
          const v5 = grid.get(x, y, z + 1); if (v5) { n += 1; donor = v5; }
          if (cur === 0 && n >= 3) {
            changes.push([x, y, z, donor]);
          } else if (cur !== 0 && n <= 1) {
            changes.push([x, y, z, 0]);
          }
        }
      }
    }
    for (let i = 0; i < changes.length; i += 1) {
      const [x, y, z, val] = changes[i];
      grid.cells[grid._idx(x, y, z)] = val;
    }
  }

  if (Array.isArray(paletteHexes) && paletteHexes.length > 0) {
    const pal = paletteHexes.map((h) => {
      const c = packColorHex(h);
      return { c, r: (c >>> 16) & 0xff, g: (c >>> 8) & 0xff, b: c & 0xff };
    });
    const cache = new Map();
    for (let i = 0; i < grid.cells.length; i += 1) {
      const v = grid.cells[i];
      if (v === 0) continue;
      const rgb = v & 0x00ffffff;
      let snapped = cache.get(rgb);
      if (snapped === undefined) {
        const r = (rgb >>> 16) & 0xff;
        const g = (rgb >>> 8) & 0xff;
        const b = rgb & 0xff;
        let best = pal[0].c;
        let bestDist = Infinity;
        for (let p = 0; p < pal.length; p += 1) {
          const dr = r - pal[p].r;
          const dg = g - pal[p].g;
          const db = b - pal[p].b;
          const d = dr * dr + dg * dg + db * db;
          if (d < bestDist) {
            bestDist = d;
            best = pal[p].c;
          }
        }
        snapped = modulateHexForProsperity(best, prosperityState);
        cache.set(rgb, snapped);
      }
      grid.cells[i] = ((v & 0xff000000) | snapped) >>> 0;
    }
  }
}

/**
 * Verifies via 3D 6-connected Breadth-First Search that 100% of solid voxels in
 * `grid` connect continuously to the lowest occupied ground plane `vy === 0`.
 */
export function verifyGroundedCraftGrid6Bfs(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  const strideZ = dimX;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const colorSet = new Set();
  let head = 0;
  let tail = 0;
  let totalOccupiedVoxels = 0;

  for (let y = 0; y < dimY; y += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      const row = y * strideY + z * strideZ;
      for (let x = 0; x < dimX; x += 1) {
        const idx = row + x;
        const val = cells[idx];
        if (val !== 0) {
          totalOccupiedVoxels += 1;
          colorSet.add(val & 0x00ffffff);
          if (y === 0) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        }
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const cy = Math.floor(cur / strideY);
    const rem = cur - cy * strideY;
    const cz = Math.floor(rem / strideZ);
    const cx = rem - cz * strideZ;

    if (cx > 0 && cells[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (cx + 1 < dimX && cells[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (cz > 0 && cells[cur - strideZ] !== 0 && !visited[cur - strideZ]) { visited[cur - strideZ] = 1; queue[tail++] = cur - strideZ; }
    if (cz + 1 < dimZ && cells[cur + strideZ] !== 0 && !visited[cur + strideZ]) { visited[cur + strideZ] = 1; queue[tail++] = cur + strideZ; }
    if (cy > 0 && cells[cur - strideY] !== 0 && !visited[cur - strideY]) { visited[cur - strideY] = 1; queue[tail++] = cur - strideY; }
    if (cy + 1 < dimY && cells[cur + strideY] !== 0 && !visited[cur + strideY]) { visited[cur + strideY] = 1; queue[tail++] = cur + strideY; }
  }

  const floatingVoxelCount = totalOccupiedVoxels - tail;
  return {
    ok: totalOccupiedVoxels > 0 && tail > 0 && floatingVoxelCount === 0,
    totalOccupiedVoxels,
    reachableCount: tail,
    floatingVoxelCount,
    distinctColorCount: colorSet.size,
  };
}

function buildLodViewFromMeshed(meshed, primitiveCount, voxelSizeMeters) {
  const buf = meshed.buffers[0] || {
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint16Array(0),
    vertexCount: 0,
    quadCount: 0,
    triangleCount: 0,
  };
  const vCount = buf.vertexCount;
  const uvs = new Float32Array(vCount * 2);
  const tintChannel = new Uint8Array(vCount);
  for (let q = 0; q + 3 < vCount; q += 4) {
    uvs[(q + 1) * 2] = voxelSizeMeters;
    uvs[(q + 2) * 2] = voxelSizeMeters;
    uvs[(q + 2) * 2 + 1] = voxelSizeMeters;
    uvs[(q + 3) * 2 + 1] = voxelSizeMeters;
    tintChannel[q] = 1;
    tintChannel[q + 1] = 1;
    tintChannel[q + 2] = 1;
    tintChannel[q + 3] = 1;
  }
  return {
    voxelSizeMeters,
    primitiveCount,
    quadCount: buf.quadCount,
    vertexCount: vCount,
    triangleCount: buf.triangleCount,
    indexCount: buf.indices.length,
    distinctColorCount: meshed.stats.distinctColorCount,
    bounds: cleanBounds(meshed.bounds),
    attributes: {
      position: buf.positions,
      normal: buf.normals,
      color: buf.colors,
      uv: uvs,
      tintChannel,
    },
    indices: buf.indices,
  };
}

/**
 * Generates column-major 4x4 affine transform matrices grounded at y = 0 for
 * single-draw-call GPU instancing of a botanical cluster or orchard row.
 */
export function buildInstancedMatrixTemplate(scatterSpec, variantSeed = 0) {
  const count = Math.max(1, Number(scatterSpec.defaultInstanceCount ?? 8));
  const spreadRadiusM = Math.max(0.5, Number(scatterSpec.colonyRadiusM ?? 4.5));
  const minScale = Number(scatterSpec.minScale ?? 0.9);
  const maxScale = Number(scatterSpec.maxScale ?? 1.12);
  const rng = createMulberry32(variantSeed ^ 0x51f10a);

  const instanceMatrices = new Float32Array(count * 16);
  const instanceSeeds = new Uint32Array(count);

  for (let i = 0; i < count; i += 1) {
    const angle = i === 0 ? 0 : rng() * Math.PI * 2;
    const dist = i === 0 ? 0 : (0.25 + 0.75 * Math.sqrt(rng())) * spreadRadiusM;
    const tx = i === 0 ? 0 : cleanZero(Math.cos(angle) * dist);
    const tz = i === 0 ? 0 : cleanZero(Math.sin(angle) * dist);
    const ty = 0;

    const yaw = i === 0 ? 0 : rng() * Math.PI * 2;
    const scale = i === 0 ? 1 : minScale + rng() * (maxScale - minScale);
    const c = Math.cos(yaw) * scale;
    const s = Math.sin(yaw) * scale;

    const base = i * 16;
    instanceMatrices[base + 0] = cleanZero(c);
    instanceMatrices[base + 1] = 0;
    instanceMatrices[base + 2] = cleanZero(-s);
    instanceMatrices[base + 3] = 0;

    instanceMatrices[base + 4] = 0;
    instanceMatrices[base + 5] = cleanZero(scale);
    instanceMatrices[base + 6] = 0;
    instanceMatrices[base + 7] = 0;

    instanceMatrices[base + 8] = cleanZero(s);
    instanceMatrices[base + 9] = 0;
    instanceMatrices[base + 10] = cleanZero(c);
    instanceMatrices[base + 11] = 0;

    instanceMatrices[base + 12] = tx;
    instanceMatrices[base + 13] = ty;
    instanceMatrices[base + 14] = tz;
    instanceMatrices[base + 15] = 1;

    instanceSeeds[i] = hashSeed(variantSeed + i * 7919);
  }

  return {
    maxBatchCount: Number(scatterSpec.maxBatchCount ?? 256),
    defaultScatterCount: count,
    matrixStride: 16,
    windSwayAmplitudeM: Number(scatterSpec.windSwayAmplitudeM ?? 0.04),
    windPhaseSpeed: Number(scatterSpec.windPhaseSpeed ?? 1.4),
    instanceMatrices,
    instanceSeeds,
  };
}

let _visualScopeSeq = 0;

/**
 * Lazily builds a V2 sculpted BuiltAssetHandle via VoxelCraftGrid + buildCraftAssetHandle
 * with 26-neighbor Baked Vertex AO, LOD0/1/2 downsampling support, single-draw-call
 * instancing template, 6-BFS zero-floating verification, and zero-leak ResourceScope disposal.
 */
export function buildLazyFloraVisualHandle(entry, sculptSpec, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const variantSeed = Number(safeCtx.variantSeed ?? 0);
  const polityId = typeof safeCtx.polityId === 'string' ? safeCtx.polityId : 'kingdom_morningstar';
  const prosperityState =
    typeof safeCtx.prosperityState === 'string' ? safeCtx.prosperityState : 'flourishing';
  const lodLevel = Math.max(0, Math.min(2, Math.floor(Number(safeCtx.lodLevel) || 0)));
  const rawScope = safeCtx.scope && typeof safeCtx.scope === 'object' ? safeCtx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;

  let craftHandle = null;
  let obj = null;
  let isDisposed = false;
  let cancelScopeHook = null;

  function releaseBuffers() {
    if (isDisposed) return;
    isDisposed = true;
    const stop = cancelScopeHook;
    cancelScopeHook = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      try {
        if (craftHandle && !craftHandle.disposed && typeof craftHandle.dispose === 'function') {
          craftHandle.dispose();
        }
      } finally {
        if (obj) {
          if (obj.lod0) {
            obj.lod0.attributes = null;
            obj.lod0.indices = null;
          }
          if (obj.lod1) {
            obj.lod1.attributes = null;
            obj.lod1.indices = null;
          }
          if (obj.instanceTemplate) {
            obj.instanceTemplate.instanceMatrices = null;
            obj.instanceTemplate.instanceSeeds = null;
          }
        }
      }
    }
  }

  let combinedStats;
  try {
    const grid = sculptSpec.buildGrid({ prosperityState, variantSeed });
    const floatingVoxelAudit = verifyGroundedCraftGrid6Bfs(grid);

    craftHandle = buildCraftAssetHandle(entry.id, grid, {
      lodLevel,
      aoStrength: 1.0,
      heightGroundShade: 0.12,
      pivotOrigin: 'feet_bottom_center',
    });
    obj = craftHandle.object3D;

    const meshedLod0 = lodLevel === 0
      ? { buffers: craftHandle.object3D.buffers, bounds: craftHandle.bounds, stats: craftHandle.stats }
      : grid.meshWithBakedAO({ lodStep: 1, aoStrength: 1.0, heightGroundShade: 0.12, pivotOrigin: 'feet_bottom_center' });
    const meshedLod1 = grid.meshWithBakedAO({
      lodStep: 2,
      aoStrength: 1.0,
      heightGroundShade: 0.12,
      pivotOrigin: 'feet_bottom_center',
    });

    const lod0PrimCount = entry.budget.declaredPrimitives;
    const lod1PrimCount = Math.max(4, Math.floor(lod0PrimCount * 0.62));
    const lod0 = buildLodViewFromMeshed(meshedLod0, lod0PrimCount, entry.budget.voxelSizeMeters);
    const lod1 = buildLodViewFromMeshed(meshedLod1, lod1PrimCount, entry.budget.voxelSizeMeters * 2);
    const instanceTemplate = buildInstancedMatrixTemplate(sculptSpec.scatter, variantSeed);

    const sharedMaterial =
      (safeCtx.sharedMaterials && safeCtx.sharedMaterials[FLORA_SHARED_MATERIAL_KEY]) ||
      Object.freeze({
        key: FLORA_SHARED_MATERIAL_KEY,
        vertexColors: true,
        flatShading: true,
        instanced: true,
        roughness: sculptSpec.surfaceRoughness ?? 0.86,
        metalness: sculptSpec.surfaceMetalness ?? 0.04,
        emissiveIntensity: sculptSpec.emissiveIntensity ?? 0,
      });

    const castShadow = sculptSpec.floraGroup === 'seasonal_tree';
    obj.name = entry.id;
    obj.kind = 'InstancedMicroVoxelFloraMesh';
    obj.isInstancedMicroVoxel = true;
    obj.units = 'meter';
    obj.upAxis = '+Y';
    obj.forwardAxis = '+Z';
    obj.pivot = { x: 0, y: 0, z: 0 };
    obj.castShadow = castShadow;
    obj.receiveShadow = true;
    obj.drawCalls = 1;
    obj.materialKey = FLORA_SHARED_MATERIAL_KEY;
    obj.material = sharedMaterial;
    obj.bounds = cleanBounds(craftHandle.bounds);
    obj.primitiveCount = lod0.primitiveCount;
    obj.quadCount = craftHandle.stats.quadCount;
    obj.vertexCount = craftHandle.stats.vertexCount;
    obj.indexCount = craftHandle.stats.triangleCount * 3;
    obj.distinctColorCount = lod0.distinctColorCount;
    obj.floatingVoxelAudit = floatingVoxelAudit;
    obj.lod0 = {
      level: 0,
      switchDistanceM: 0,
      ...lod0,
    };
    obj.lod1 = {
      level: 1,
      switchDistanceM: sculptSpec.lod1SwitchDistanceM ?? 28,
      ...lod1,
    };
    obj.instanceTemplate = instanceTemplate;
    for (const ch of obj.children) {
      ch.castShadow = castShadow;
      ch.receiveShadow = true;
    }
    obj.userData = {
      ...obj.userData,
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      category: entry.category,
      domain: entry.domain,
      floraGroup: sculptSpec.floraGroup,
      polityId,
      prosperityState,
      variantSeed,
    };

    if (scope && !scope.disposed) {
      if (typeof scope.onDispose === 'function') {
        const unsub = scope.onDispose(() => {
          cancelScopeHook = null;
          releaseBuffers();
        });
        if (typeof unsub === 'function' && !isDisposed) {
          cancelScopeHook = unsub;
        }
      } else if (typeof scope.trackDisposable === 'function') {
        _visualScopeSeq += 1;
        const tracked = scope.trackDisposable(
          () => {
            cancelScopeHook = null;
            releaseBuffers();
          },
          {
            id: `flora_visual_${entry.id}_${variantSeed}_${_visualScopeSeq}`,
            kind: 'geometry',
            category: 'geometry',
          }
        );
        if (!isDisposed) {
          if (typeof tracked === 'function') {
            cancelScopeHook = tracked;
          } else if (tracked && typeof tracked.release === 'function') {
            cancelScopeHook = () => tracked.release();
          } else if (tracked && typeof tracked.dispose === 'function') {
            cancelScopeHook = () => tracked.dispose();
          }
        }
      }
    }

    combinedStats = Object.freeze({
      ...craftHandle.stats,
      primitiveCount: lod0.primitiveCount,
      quadCount: craftHandle.stats.quadCount,
      vertexCount: craftHandle.stats.vertexCount,
      distinctColorCount: lod0.distinctColorCount,
      floatingVoxelCount: floatingVoxelAudit.floatingVoxelCount,
      lod1PrimitiveCount: lod1.primitiveCount,
      lod1VertexCount: lod1.vertexCount,
      drawCalls: 1,
      castShadow,
      hasBakedAO: true,
    });
  } catch (err) {
    releaseBuffers();
    throw err;
  }

  return {
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    get object3D() {
      return obj;
    },
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    get bounds() {
      return obj.bounds;
    },
    get stats() {
      return combinedStats;
    },
    dispose() {
      releaseBuffers();
    },
  };
}

/**
 * Stamps coarse structural macro-boxes (8..48 primitives) into an abstract chunk voxel painter
 * invoked by BiomeAndLandformBase.stampGeologicalWonder(painter, wx, wy, wz, seed).
 */
export function stampFloraBoxesIntoPainter(painter, stampBoxes, wx, wy, wz) {
  if (!painter || typeof painter !== 'object' || !Array.isArray(stampBoxes)) return 0;
  let stamped = 0;
  const addBoxFn = typeof painter.addBox === 'function' ? painter.addBox.bind(painter) : null;
  const setVoxelFn =
    typeof painter.setVoxel === 'function'
      ? painter.setVoxel.bind(painter)
      : typeof painter.putVoxel === 'function'
        ? painter.putVoxel.bind(painter)
        : null;

  for (let i = 0; i < stampBoxes.length; i += 1) {
    const [ox, oy, oz, sx, sy, sz, colorHex] = stampBoxes[i];
    if (addBoxFn) {
      addBoxFn(wx + ox, wy + oy, wz + oz, sx, sy, sz, colorHex);
      stamped += 1;
    } else if (setVoxelFn) {
      setVoxelFn(Math.round(wx + ox), Math.round(wy + oy), Math.round(wz + oz), colorHex);
      stamped += 1;
    }
  }
  return stamped;
}
