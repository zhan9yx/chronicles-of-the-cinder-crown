/**
 * @file src/world/generation/index.js
 * Public barrel export for deterministic world generation RNG streams and logical region hashing
 * (Wave 8 Track B W8-B6-03).
 */

export {
  WORLD_RNG_SCHEMA_VERSION,
  WORLD_RNG_STREAM_NAMES,
  ENCOUNTER_VISIBILITY_MODES,
  normalizeRegionSeedDescriptor,
  deriveRegionSeed,
  deriveStreamSeed,
  DeterministicPrngStream,
  createRegionRngStreams,
} from './WorldRngStreams.js';

export {
  LOGICAL_HASH_SCHEMA_VERSION,
  QUANTIZATION_SCALES,
  EXCLUDED_TRANSIENT_VISUAL_KEYS,
  compareCanonicalStrings,
  quantizeCoordMm,
  quantizeCoordCm,
  quantizeAngleSubMrad,
  quantizeFloat,
  quantizeVec2,
  quantizeVec3,
  canonicalizeLogicalRegionData,
  serializeLogicalRegionCanonical,
  computeLogicalRegionHash,
  inspectLogicalRegionHash,
} from './DeterministicWorldHasher.js';
