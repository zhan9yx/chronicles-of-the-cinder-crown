/**
 * @file src/domain/population/index.js
 * Public barrel exports for the "People-First" (先人后事) household graph,
 * 24h x 4-season resident schedule & livelihood pressure service, and
 * authoritative `LivingPopulationRegistry`.
 */

export {
  POPULATION_GENERATOR_VERSION,
  CULTURAL_LINEAGE_POOLS,
  CRAFT_PROFESSIONS_CATALOG,
  CRAFT_PROFESSION_IDS,
  CANONICAL_SETTLEMENT_POPULATION_SPECS,
  normalizeCanonicalRaceId,
  createPopulationSubstreamRng,
  deriveSettlementPopulationSeed,
  resolveSettlementPopulationSpec,
  generateSettlementHouseholdGraph,
} from './HouseholdGraphGenerator.js';

export {
  TIME_OF_DAY_PHASES_4,
  SEASONS_4,
  WEATHER_CONDITIONS,
  resolveTimeOfDayPhase,
  normalizeSeasonId,
  normalizeWeatherId,
  computeResidentScheduleSlot,
  evaluateSettlementLivelihoodPressures,
  ResidentScheduleAndLivelihoodService,
} from './ResidentScheduleAndLivelihoodService.js';

export {
  PATRON_RAPPORT_BANDS,
  LivingPopulationRegistry,
} from './LivingPopulationRegistry.js';
