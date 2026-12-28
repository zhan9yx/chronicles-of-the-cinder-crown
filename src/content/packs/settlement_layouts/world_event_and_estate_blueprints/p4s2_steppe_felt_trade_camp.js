/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4s2_steppe_felt_trade_camp.js
 * Unified Single Gold Version delegator for `c9_blp_steppe_felt_trade_camp`.
 * Delegates all 0.0625m geometry, canonical zero-matte semantic PBR materials,
 * central Chief's felt yurt and twin merchant side yurts, 4-facade steppe trade
 * stockade with 12 unobstructed windows and 10 pinned banners, strictly dry
 * closed-shell horse-watering trough (`fluidContainers`), 2 separable kinetic
 * submeshes (`steppe_caravan_gate_bar`, `steppe_crown_wind_spinner`), reconciled
 * 5-socket / 5-port contract (`slots: 16`), `roomKit`, and frozen 10-field
 * `frontageSpec` to `./la15_steppe_felt_trade_camp.js`.
 */

import la15Default, {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
} from './la15_steppe_felt_trade_camp.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
};

export default la15Default;
