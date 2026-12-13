/**
 * @file src/workers/index.js
 * Public barrel exports for WP-01-06 deterministic voxel chunk Workers, protocol,
 * worker pool scheduler, and budgeted main-thread GPU upload queue.
 */

export {
  CONTRACT_VERSION,
  DEFAULT_CHUNK_GENERATOR_VERSION,
  CHUNK_GRID_RES,
  CHUNK_COLUMN_COUNT,
  CHUNK_BASE_VOXEL_SIZE_M,
  CHUNK_SPAN_METERS,
  SOLID_COLOR_QUANT_SCALE,
  EMISSIVE_COLOR_QUANT_SCALE,
  VALID_CHUNK_LODS,
  CHUNK_MSG,
  normalizeZero,
  formatChunkKey,
  parseChunkKey,
  worldToChunkIndex,
  computeChunkPriority,
  createChunkRequest,
  validateChunkRequest,
  inspectStructuredCloneSafety,
  assertStructuredCloneSafe,
  ensureStandaloneTypedArray,
  computeChunkResultChecksum,
  validateChunkResult,
  collectChunkTransferables,
} from './ChunkBuildProtocol.js';

export {
  executeChunkRequestDirect,
  attachChunkWorkerEndpoint,
} from './VoxelChunkWorker.js';

export {
  computeWorkerPoolSize,
  ChunkWorkerPool,
} from './ChunkWorkerPool.js';

export {
  buildBufferGeometryFromLayer,
  assembleChunkGeometries,
  FrameUploadQueue,
} from './FrameUploadQueue.js';
