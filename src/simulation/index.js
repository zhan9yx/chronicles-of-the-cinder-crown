/**
 * @file src/simulation/index.js
 * WP-01-05 Public ESM Barrel for World Simulation Scheduling & Spatial Height Caching.
 */

export {
  DeferredTaskQueue,
  DEFAULT_AGING_WEIGHT,
  DEFAULT_MAX_AGE_FRAMES,
  DEFAULT_MAX_ACCUMULATED_DT_SEC,
  DEFAULT_MIN_STARVED_PER_FRAME,
} from './DeferredTaskQueue.js';

export {
  WorldTickScheduler,
  tickOnce,
  DEFAULT_WORLD_FRAME_BUDGET_MS,
  DEFAULT_MAX_SYSTEM_STEP_DT_SEC,
} from './WorldTickScheduler.js';

export {
  SpatialHeightCache,
  SPATIAL_DOMAIN_IDS,
  SPATIAL_CHUNK_SIZE_M,
  SPATIAL_CELL_SIZE_M,
  SPATIAL_INV_CELL_SIZE,
  SPATIAL_GRID_RES,
  SPATIAL_CELLS_PER_CHUNK,
  STRUCTURE_BUCKET_SIZE_M,
  STRUCTURE_CELLS_PER_BUCKET,
  NO_FLOOR_HINT,
  DEFAULT_QUERY_CACHE_SLOTS,
  DEFAULT_MAX_CACHED_CHUNKS,
} from './SpatialHeightCache.js';
