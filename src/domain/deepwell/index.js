/**
 * @file src/domain/deepwell/index.js
 * Barrel exports for Wave 8 Track B Round B7 (W8-B7-08) Hundred-Floor Deepwell Labyrinth Network.
 */

export {
  DEEPWELL_SCHEMA_VERSION,
  DEEPWELL_DOMAIN_ID,
  DEEPWELL_TOTAL_FLOORS,
  DEEPWELL_RELAY_CAMP_FLOORS,
  FREEPORT_MAIN_HOIST_SPEC,
  DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
  DEEPWELL_CAMP_SHARED_UTILITY_ASSETS,
  DEFAULT_OUTER_SIDE_SHAFT_BLUEPRINTS,
  DEEPWELL_TEN_STRATA_CATALOG,
  DEEPWELL_SECRET_REWARD_DEFINITIONS,
  DEEPWELL_SECRET_FLOOR_CATALOG,
  getDeepwellStratumForFloor,
  createDeepwellRewardCatalog,
  HundredFloorDeepwellService,
  createHundredFloorDeepwellService,
} from './HundredFloorDeepwellService.js';

export { default } from './HundredFloorDeepwellService.js';
