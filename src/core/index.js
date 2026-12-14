/**
 * @file src/core/index.js
 * Public barrel for the Core Service Spine (CommandBus, EventBus, ResourceScope)
 * and A8 Core Foundations (IdentityIds, GrandHubTopologySpec, RarityTuningConfig,
 * HiddenLuckService, RewardCatalog).
 */

export { EventBus, createEventBus } from './EventBus.js';
export { CommandBus, createCommandBus } from './CommandBus.js';
export { ResourceScope, createResourceScope } from './ResourceScope.js';

export {
  IDENTITY_SCHEMA_VERSION,
  IDENTITY_PREFIXES,
  IDENTITY_KINDS,
  IDENTITY_FIELD_TO_KIND,
  PREFIX_TO_IDENTITY_KIND,
  computeDeterministicHash128,
  computeShortDigest,
  createIdentityId,
  deriveMigrationId,
  parseIdentityId,
  isValidIdentityId,
  getIdentityKind,
  assertValidIdentityId,
  validateDecoupledIdentityBundle,
  computeRewardClaimKey,
  createMigrationIdManifest,
  createProfileId,
  createPassportId,
  createWorldId,
  createCampaignId,
  createRoomId,
  createPeerId,
  createActorId,
  createInstanceId,
  createEncounterId,
  createPlotId,
  createBlueprintId,
} from './IdentityIds.js';

export {
  GRAND_HUB_TOPOLOGY_VERSION,
  LEGACY_HUB_ANCHOR_ALIASES,
  GRAND_HUB_ANCHORS,
  GRAND_HUB_ANCHOR_LIST,
  OFFICIAL_STANDARD_WORLD_PRESETS,
  resolveCanonicalHubId,
  resolveHubAnchorByLegacyId,
  getOfficialWorldPreset,
  listOfficialWorldPresets,
  validateGrandHubAnchor,
  validateAllGrandHubs,
} from './GrandHubTopologySpec.js';

export {
  RARITY_PLAN_VERSION,
  ENCOUNTER_TIER_IDS,
  ENCOUNTER_TIER_META,
  ITEM_QUALITY_TIERS,
  PROVENANCE_CLASSES,
  RARITY_POLITY_COUNT,
  DEFAULT_RARITY_TUNING_PROFILE,
  RARITY_TUNING_PRESETS,
  RARITY_TUNING_PRESET_IDS,
  validateRarityTuningProfile,
  createRarityTuningProfile,
  computeEffectiveTierDistribution,
  rollWeightedEncounterTier,
  rollItemQualityForTier,
  evaluateProvenanceClassRule,
} from './RarityTuningConfig.js';

export {
  HIDDEN_FORTUNE_VERSION,
  FORTUNE_OMEN_BANDS,
  FORTUNE_OMEN_METADATA,
  EVENT_TWIST_DEFINITIONS,
  OUTCOME_ECHO_TYPES,
  createInitialHiddenFortune,
  getPublicFortuneView,
  computeEncounterGenerationBias,
  evaluateEventDevelopmentTwist,
  recordOutcomeEcho,
  HiddenLuckService,
  createHiddenLuckService,
} from './HiddenLuckService.js';

export {
  REWARD_SCHEMA_VERSION,
  PROVENANCE_STAMP_VERSION,
  REWARD_CATEGORIES,
  REWARD_CATEGORY_ALIASES,
  REWARD_UNIQUE_SCOPES,
  REWARD_BINDING_MODES,
  REWARD_LINES,
  PROVENANCE_TRUST_DOMAINS,
  SKILL_ACTION_COSTS,
  REWARD_POWER_BUDGET_CAPS,
  normalizeRewardCategory,
  validateRewardPowerBudget,
  validateRewardDefinition,
  buildProvenanceStamp,
  appendProvenanceTransfer,
  formatProvenanceSummary,
  DEFAULT_REWARD_DEFINITIONS,
  RewardCatalog,
  createDefaultRewardCatalog,
} from './RewardCatalog.js';

export {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  computeCornerAOIndex,
  packColorHex,
  lerpColorHex,
  shadeColorHex,
} from './VoxelCraftKernel.js';
