/**
 * @file src/worldgen/birth/index.js
 * Public entry point for V20 Wave 6 Multi-Homeland Birthplace Resolution (W6-B6).
 */

export {
  BIRTH_MODES,
  DEFAULT_BIRTH_MODE,
  HOMELAND_CATALOG,
  HOMELANDS_BY_ID,
  HOMELAND_ID_ALIASES,
  RACE_HOMELAND_AFFINITY,
  SUBRACE_HOMELAND_OVERRIDES,
  ORIGIN_HOMELAND_MODIFIERS,
  isValidBirthMode,
  normalizeBirthMode,
  getHomelandById,
  listSelectableHomelands,
  listRegisteredPlayableRaceIds,
  resolveCanonicalRaceDisplayZh,
  resolveOriginTitleZh,
  resolveRecommendedHomelandProfile,
} from './HomelandRegistry.js';

export {
  CONTINENT_SAFE_BOUND_M,
  MILL_GORGE_EXCLUSION_RADIUS_M,
  MIN_ABOVE_SEA_LEVEL_M,
  MIN_ABOVE_LOCAL_WATER_M,
  MAX_SAFE_SLOPE_DEG,
  MIN_HOSTILE_DOMAIN_MARGIN_M,
  MIN_LABYRINTH_RIM_MARGIN_M,
  validateSpawnCandidate,
  findSafeSettlementSpawn,
} from './SpawnSafetyValidator.js';

export { generateStartingOpportunities } from './StartingOpportunityGenerator.js';

export {
  createStartingRegionContext,
  validateStartingRegionContext,
} from './StartingRegionContext.js';

export {
  DEFAULT_BIRTH_RESOLVER_SEED,
  registerDraftWorldContext,
  getDraftWorldContext,
  registerCharacterBirthContext,
  getCharacterBirthContext,
  previewHomelandChoice,
  resolveBirthplace,
  clearBirthplaceResolverCache,
} from './BirthplaceResolver.js';
