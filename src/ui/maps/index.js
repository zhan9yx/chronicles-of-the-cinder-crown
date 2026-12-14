/**
 * @file src/ui/maps/index.js
 * WP-04-07 Public barrel for 5-Domain MapDomainResolver, SubterraneanFogMapModel,
 * and deterministic lazy PortraitProvider.
 */

export {
  FOG_MAP_SCHEMA_VERSION,
  DEFAULT_FOG_CELL_SIZE_METERS,
  DEFAULT_DISCOVERY_RADIUS_METERS,
  SubterraneanFogMapModel,
  buildDeterministicSubterraneanTopology,
} from './SubterraneanFogMapModel.js';

export {
  SPATIAL_DOMAIN_IDS,
  MAP_DOMAIN_KEYS,
  MapDomainResolver,
  normalizeMapDomainKey,
  paintResolvedDomainMinimapCanvas,
  buildResolvedDomainGrandMapHtml,
} from './MapDomainResolver.js';

export {
  PORTRAIT_SIZE_TIERS,
  PortraitProvider,
  normalizePortraitSizePx,
  extractActorIdentityKey,
} from './PortraitProvider.js';
