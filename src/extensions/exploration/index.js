/**
 * @file src/extensions/exploration/index.js
 * WP-05-06 Public Barrel Exports for Pelagic Eight Islands, Multi-Domain Transition
 * & In-Place Save Coordinator, and ExplorationDomainsFeature (`GameFeature`).
 */

export {
  PELAGIC_EIGHT_ISLANDS_SCHEMA_VERSION,
  CANONICAL_PELAGIC_ISLAND_IDS,
  CANONICAL_PELAGIC_ISLAND_ID_SET,
  EXPLICIT_LEGACY_ISLAND_EVIDENCE_CATALOG,
  LEGACY_ISLAND_ID_TO_CANONICAL_MAP,
  LEGACY_ISLAND_EVIDENCE_BY_ID,
  CANONICAL_TO_LEGACY_PLATFORM_ISLAND_MAP,
  MAINLAND_RETURN_HARBORS_BY_ID,
  PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG,
  PELAGIC_EIGHT_ISLANDS_BY_ID,
  resolvePelagicIslandId,
  PelagicEightIslandsRegistry,
} from './PelagicEightIslandsRegistry.js';

export {
  DOMAIN_COORDINATOR_SCHEMA_VERSION,
  DEFAULT_SUBTERRANEAN_FLOOR_STRIDE_Y,
  DEFAULT_SUBTERRANEAN_BASE_Y,
  MIN_FLOATING_ISLAND_ALTITUDE_M,
  sanitizeOverworldSurfacePosition,
  sanitizeSubterraneanLocalPosition,
  DomainTransitionAndSaveCoordinator,
} from './DomainTransitionAndSaveCoordinator.js';

export {
  EXPLORATION_DOMAINS_FEATURE_ID,
  EXPLORATION_DOMAIN_EVENTS,
  ExplorationDomainsFeature,
  createExplorationDomainsFeature,
} from './ExplorationDomainsFeature.js';
