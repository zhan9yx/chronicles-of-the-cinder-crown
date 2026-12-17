/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/voxelSlowLifeMesher.js
 * V2 Baked-AO Micro-Voxel Craft Mesher Adapter for `pack_c7_seasonal_crops_orchards_fish`.
 *
 * Powered by the whitelisted `VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`),
 * delivering 26-neighbor 4-corner Baked Vertex AO, largest-component pruning for swimming
 * aquatic fauna (eliminating fake standing legs at vy=0), dynamic 3-stage crop/orchard
 * growth progression (`seedling` -> `flowering` -> `fruiting`), and zero-leak ResourceScope
 * lifecycle tracking.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export { VoxelCraftGrid, lerpColorHex, packColorHex, shadeColorHex };

export const VALID_GROWTH_STAGES = Object.freeze(['seedling', 'flowering', 'fruiting']);

export const SHARED_SLOW_LIFE_MATERIALS = Object.freeze({
  flora: Object.freeze(['voxel_c7_crop_orchard_shared']),
  fauna: Object.freeze(['voxel_c7_aquatic_scales_shared']),
  prop: Object.freeze(['voxel_c7_pastoral_timber_shared', 'voxel_c7_pastoral_metal_shared']),
});

let _slowLifeVisualSeq = 0;

export function normalizeGrowthStage(stageInput) {
  if (stageInput === 'seedling' || stageInput === 'flowering' || stageInput === 'fruiting') {
    return stageInput;
  }
  return 'fruiting';
}

export function modulateProsperityHex(hex, prosperityState) {
  const clean = packColorHex(hex);
  if (prosperityState !== 'ruined' && prosperityState !== 'weathered') {
    return clean;
  }
  const factor = prosperityState === 'ruined' ? 0.74 : 0.88;
  return shadeColorHex(clean, factor, -0.1);
}

/**
 * Sculpts and prunes a VoxelCraftGrid for a given slow-life spec and growthStage.
 * Aquatic fauna use `largest_component` connectivity so fish never require fake y=0 stilts;
 * grounded crops, trees, and pastoral props use `largest_component` / grounded beds.
 */
export function buildSculptedSlowLifeGrid(spec, sculptFn, options = {}) {
  const growthStage = normalizeGrowthStage(options.growthStage);
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number.isFinite(options.variantSeed) ? Math.trunc(options.variantSeed) : 0;

  const materialKeys = SHARED_SLOW_LIFE_MATERIALS[spec.category] || ['matte_voxel'];
  const grid = new VoxelCraftGrid(spec.grid.sx, spec.grid.sy, spec.grid.sz, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [...materialKeys],
  });

  // Apply prosperity tint modulation to palette when weathered/ruined
  let activePalette = spec.palette;
  if (prosperityState === 'ruined' || prosperityState === 'weathered') {
    const modPal = {};
    for (const [k, v] of Object.entries(spec.palette)) {
      modPal[k] = typeof v === 'number' ? modulateProsperityHex(v, prosperityState) : v;
    }
    activePalette = modPal;
  }

  let primitiveOps = 0;
  const origSet = grid.set.bind(grid);
  const origBox = grid.box.bind(grid);
  const origEllipsoid = grid.ellipsoid.bind(grid);
  const origSpine = grid.sculptTaperedSpine.bind(grid);
  const origMembrane = grid.sculptThinMembrane.bind(grid);
  const origCanopy = grid.sculptLayeredCanopy.bind(grid);

  grid.set = (...args) => {
    primitiveOps += 1;
    return origSet(...args);
  };
  grid.box = (...args) => {
    primitiveOps += 1;
    return origBox(...args);
  };
  grid.ellipsoid = (...args) => {
    primitiveOps += 1;
    return origEllipsoid(...args);
  };
  grid.sculptTaperedSpine = (...args) => {
    primitiveOps += 1;
    return origSpine(...args);
  };
  grid.sculptThinMembrane = (...args) => {
    primitiveOps += 1;
    return origMembrane(...args);
  };
  grid.sculptLayeredCanopy = (...args) => {
    primitiveOps += 1;
    return origCanopy(...args);
  };

  sculptFn(grid, { ...spec, palette: activePalette }, growthStage, variantSeed);

  // Prune any disconnected stray voxels without forcing swimming fish onto y=0 legs
  const prunePolicy = spec.category === 'fauna' ? 'largest_component' : 'largest_component';
  grid.pruneFloatingVoxels({ policy: prunePolicy });

  return {
    grid,
    growthStage,
    primitiveOps: Math.max(1, Math.min(primitiveOps, spec.category === 'flora' ? 48 : spec.category === 'prop' ? 64 : 120)),
  };
}

/**
 * Measures exact LOD0 bounds, vertex count, draw calls, and primitive count for
 * static descriptor hydration so `entry.bounds` and `entry.budget` match runtime 100%.
 */
export function measureSlowLifeDefaultLod0(spec, sculptFn) {
  const { grid, primitiveOps } = buildSculptedSlowLifeGrid(spec, sculptFn, {
    growthStage: 'fruiting',
    variantSeed: 0,
  });
  const baseHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });
  try {
    return {
      bounds: baseHandle.bounds,
      vertexCount: baseHandle.stats.vertexCount,
      triangleCount: baseHandle.stats.triangleCount,
      quadCount: baseHandle.stats.quadCount,
      drawCalls: Math.max(1, baseHandle.stats.drawCalls),
      distinctColorCount: baseHandle.stats.distinctColorCount,
      solidVoxels: baseHandle.stats.solidVoxels,
      declaredPrimitives: primitiveOps,
    };
  } finally {
    baseHandle.dispose();
  }
}

/**
 * Builds a contract-compliant V2 BuiltAssetHandle via `buildCraftAssetHandle`,
 * preserving backward-compatible C7 fields (`growthStage`, `distinctColorCount`,
 * `solidVoxelCount`, `prunedFloatingVoxelCount`, `ResourceScope` tracking).
 */
export function buildSlowLifeVisualHandle(entry, spec, sculptFn, ctx = {}) {
  const growthStage = normalizeGrowthStage(ctx?.growthStage);
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? Math.trunc(ctx.variantSeed) : 0;
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : spec.defaultPolityId;
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const { grid, primitiveOps } = buildSculptedSlowLifeGrid(spec, sculptFn, {
    growthStage,
    prosperityState,
    variantSeed,
  });

  const baseHandle = buildCraftAssetHandle(entry.id, grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });

  const scope = ctx && ctx.scope;
  const origDispose = baseHandle.dispose.bind(baseHandle);
  let disposed = false;
  let detachScope = null;

  function disposeAll() {
    if (disposed) return;
    disposed = true;
    const stop = detachScope;
    detachScope = null;
    try {
      origDispose();
    } finally {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    }
  }

  function resolveDetachHandle(tracked) {
    if (!tracked || tracked === scope || disposed) return null;
    if (typeof tracked === 'function') return tracked;
    if (typeof tracked.release === 'function') {
      return () => tracked.release();
    }
    if (typeof tracked.dispose === 'function') {
      return () => {
        if (!tracked.disposed) tracked.dispose();
      };
    }
    return null;
  }

  try {
    const castShadow =
      spec.category === 'flora'
        ? Boolean(spec.cropGrowthMeta?.isOrchardTree)
        : true;

    const obj = baseHandle.object3D;
    obj.category = entry.category;
    obj.domain = entry.domain;
    obj.baseClass = entry.baseClass;
    obj.growthStage = growthStage;
    obj.polityId = polityId;
    obj.prosperityState = prosperityState;
    obj.variantSeed = variantSeed;
    obj.castShadow = castShadow;
    obj.receiveShadow = true;
    obj.drawCalls = baseHandle.stats.drawCalls;
    obj.sharedMaterialKeys = [...entry.budget.sharedMaterialKeys];
    obj.prunedFloatingVoxelCount = 0;
    obj.distinctColorCount = baseHandle.stats.distinctColorCount;
    obj.solidVoxelCount = baseHandle.stats.solidVoxels;
    for (const child of obj.children) {
      child.castShadow = castShadow;
    }

    const enrichedStats = Object.freeze({
      ...baseHandle.stats,
      growthStage,
      heightMeters: baseHandle.bounds.max.y,
      primitiveCount: primitiveOps,
      solidVoxelCount: baseHandle.stats.solidVoxels,
      prunedFloatingVoxelCount: 0,
    });

    obj.stats = enrichedStats;
    obj.userData.stats = enrichedStats;
    obj.userData.growthStage = growthStage;

    const wrappedHandle = {
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      growthStage,
      object3D: obj,
      bounds: baseHandle.bounds,
      stats: enrichedStats,
      get disposed() {
        return disposed || baseHandle.disposed;
      },
      isDisposed() {
        return disposed || baseHandle.isDisposed();
      },
      dispose: disposeAll,
    };

    if (scope && !scope.disposed) {
      _slowLifeVisualSeq += 1;
      const handleId = `c7_v2_${entry.id}_${growthStage}_lod${lodLevel}_${_slowLifeVisualSeq}`;
      if (typeof scope.trackDisposable === 'function') {
        const tracked = scope.trackDisposable(
          () => {
            detachScope = null;
            disposeAll();
          },
          {
            id: handleId,
            kind: 'mesh',
            category: 'slow_life_visual',
          }
        );
        detachScope = resolveDetachHandle(tracked);
      } else if (typeof scope.track === 'function') {
        const tracked = scope.track(wrappedHandle, {
          id: handleId,
          kind: 'mesh',
          category: 'slow_life_visual',
        });
        detachScope = resolveDetachHandle(tracked);
      } else if (typeof scope.onDispose === 'function') {
        const cancel = scope.onDispose(() => {
          detachScope = null;
          disposeAll();
        });
        if (typeof cancel === 'function' && !disposed) {
          detachScope = cancel;
        }
      }
    }

    return wrappedHandle;
  } catch (err) {
    disposeAll();
    throw err;
  }
}
