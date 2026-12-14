/**
 * @file src/save/index.js
 * WP-02-05 Public Barrel for Save Persistence, V1-V20 Migration Registry,
 * Transactional IndexedDB Store, Multi-Campaign Atomic SaveSlotManager, and
 * WP-00-04 Legacy V19 Bidirectional Adapter.
 */

export {
  CANONICAL_SAVE_SCHEMA_VERSION,
  MIN_MIGRATABLE_SCHEMA_VERSION,
  SaveMigrationRegistry,
  createSaveMigrationRegistry,
  defaultSaveMigrationRegistry,
  inspectSaveVersion,
  registerMigration,
  unregisterMigration,
  registerDualSliceHook,
  unregisterDualSliceHook,
  resetDefaultSaveMigrations,
  migrateSaveEnvelope,
  migrateSaveToDualSlice,
} from './SaveMigrationRegistry.js';

export {
  DEFAULT_IDB_DATABASE_NAME,
  DEFAULT_IDB_DATABASE_VERSION,
  DEFAULT_IDB_STORE_NAMES,
  IndexedDbSaveStore,
  createIndexedDbSaveStore,
  createMemoryIndexedDbFactory,
} from './IndexedDbSaveStore.js';

export {
  INITIAL_SLOT_ID,
  MANUAL_SLOT_IDS,
  AUTOSAVE_SLOT_IDS,
  QUICKSAVE_SLOT_IDS,
  CANONICAL_CAMPAIGN_SLOT_IDS,
  LEGACY_FLAT_SLOT_IDS,
  PORTABLE_KEY_PREFIX,
  SaveSlotManager,
  createSaveSlotManager,
  sanitizeCampaignId,
  sanitizeSaveSlotId,
  classifySlotKind,
  getCanonicalSlotLabel,
  buildCampaignStorageKey,
  buildPortableProfileKey,
  buildPortablePassportKey,
  buildPortableWorldKey,
  buildDualSliceManifestKey,
  buildDualSlicePairBackupKey,
  buildTravelReceiptKey,
  buildTravelPreBackupKey,
  signSaveEnvelope,
  verifySaveEnvelopeIntegrity,
} from './SaveSlotManager.js';

export {
  PORTABILITY_STORAGE_FORMAT_VERSION,
  PASSPORT_SCHEMA_VERSION,
  WORLD_INSTANCE_SCHEMA_VERSION,
  setDefaultPortableMigrationRegistry,
  sanitizePortableIdentifier,
  computeDeterministicPortableHash,
  createDeterministicHiddenFortune,
  preserveHiddenFortune,
  deriveDeterministicProfileId,
  deriveDeterministicPassportId,
  deriveDeterministicWorldId,
  deriveDeterministicItemInstanceId,
  splitLegacyEnvelopeToDualSlice,
  composeLegacyCompatibleEnvelope,
} from './PortableSaveMigration.js';

export {
  PROFILE_SCHEMA_VERSION,
  DEFAULT_LOCAL_PROFILE_ID,
  DEFAULT_HEIRLOOM_STASH_CAPACITY,
  WORLD_MODES,
  OFFICIAL_STANDARD_PRESETS,
  ProfileRosterStore,
  createProfileRosterStore,
} from './ProfileRosterStore.js';

export {
  LEGACY_SAVE_ADAPTER_VERSION,
  MIN_SUPPORTED_SAVE_SCHEMA_VERSION,
  MAX_SUPPORTED_SAVE_SCHEMA_VERSION,
  CANONICAL_V19_FIELD_PAIRS,
  LEGACY_PLATFORM_TO_RUNTIME_ISLAND_ID,
  RUNTIME_TO_LEGACY_PLATFORM_ISLAND_ID,
  LEGACY_PLATFORM_TO_RUNTIME_VESSEL_ID,
  RUNTIME_TO_LEGACY_PLATFORM_VESSEL_ID,
  MARITIME_MODE_RUNTIME_TO_PLATFORM,
  MARITIME_MODE_PLATFORM_TO_RUNTIME,
  computeCrc32Checksum,
  computeFnv1aChecksum,
  signSavePayload,
  verifySavePayloadIntegrity,
  scrubForbiddenAffinityKeysDeep,
  validateSaveSchemaVersion,
  validateSavePayloadSerializability,
  classifyStorageError,
  mapIslandIdToRuntime,
  mapIslandIdToLegacyPlatform,
  mapVesselIdToRuntime,
  mapVesselIdToLegacyPlatform,
  adaptV19AppearanceBidirectional,
  adaptV19WardrobeBidirectional,
  adaptV19MaritimeBidirectional,
  adaptV19LeasedPremisesBidirectional,
  extractPreservedExtensions,
  adaptAllFourV19Domains,
  adaptLegacyCapturePayload,
  extractRuntimeRestoreBundle,
  toCanonicalSaveEnvelope,
} from './LegacySaveAdapter.js';
