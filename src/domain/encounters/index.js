/**
 * @file src/domain/encounters/index.js
 * Public barrel for the Graded Rare Encounter Engine, Single-Writer World Rarity Budget
 * Manager, and Multi-Clue / Multi-Solution Rare Encounter Catalog (Wave 8 Track B W8-B6-08).
 */

export {
  RARE_ENCOUNTER_CATALOG_VERSION,
  CANONICAL_RARITY_POLITIES,
  POLITY_ALIASES,
  DEFAULT_WORLD_RARITY_REGIONS,
  DEFAULT_RARE_ENCOUNTER_TEMPLATES,
  normalizePolityId,
  computeEncounterCatalogHash,
  validateRareEncounterTemplate,
  RareEncounterCatalog,
  createDefaultRareEncounterCatalog,
} from './RareEncounterCatalog.js';

export {
  OPPORTUNITY_LIFECYCLE_STATES,
  VALID_OPPORTUNITY_TRANSITIONS,
  createForkedDeterministicRng,
  resolveNormalizedRarityTuning,
  WorldRarityBudgetManager,
  createWorldRarityBudgetManager,
} from './WorldRarityBudgetManager.js';

export {
  RareEncounterEngine,
  createRareEncounterEngine,
} from './RareEncounterEngine.js';
