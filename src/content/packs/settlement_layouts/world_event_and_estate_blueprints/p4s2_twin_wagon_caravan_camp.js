/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4s2_twin_wagon_caravan_camp.js
 * Unified Single Gold Version delegator for `c9_blp_twin_wagon_caravan_camp`.
 * Delegates all 0.0625m geometry, canonical zero-matte semantic PBR materials,
 * north double-tiered timber trading pavilion, twin covered merchant wagons,
 * central stone campfire hearth, strictly dry closed-shell horse-watering trough
 * (`fluidContainers` + `fluidSources`), 4 separable kinetic submeshes
 * (`west_wagon_tailgate`, `east_wagon_tailgate`, `camp_hearth_cauldron`,
 * `caravan_camp_vane`), reconciled 6-socket / 6-port contract (`slots: 24`),
 * `roomKit`, and frozen 10-field `frontageSpec` to `./la15_twin_wagon_caravan_camp.js`.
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
  fluidSources,
  build,
  buildVisual,
} from './la15_twin_wagon_caravan_camp.js';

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
  fluidSources,
  build,
  buildVisual,
};

export default la15Default;
