/**
 * @file src/world/regions/index.js
 * Public barrel export for partitioned RegionDeltaStore and RegionCheckpointManager
 * (Wave 8 Track B W8-B6-03).
 */

export {
  REGION_CHECKPOINT_SCHEMA_VERSION,
  KNOWN_REGION_OPERATION_KINDS,
  isValidRegionOperationKind,
  normalizeRegionKey,
  formatRegionKeyToken,
  parseRegionKeyToken,
  createEmptyRegionSnapshotData,
  computeOperationPayloadCommitment,
  applyRegionOperationToSnapshot,
  computeRegionStateHash,
  estimateEncodedBytes,
  RegionCheckpointManager,
} from './RegionCheckpointManager.js';

export {
  REGION_DELTA_PROTOCOL_VERSION,
  REGION_SUBSCRIPTION_PRIORITIES,
  RegionDeltaStore,
} from './RegionDeltaStore.js';
