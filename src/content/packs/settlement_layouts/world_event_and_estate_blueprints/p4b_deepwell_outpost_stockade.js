/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_deepwell_outpost_stockade.js
 * Unified Single Gold Version delegator for `c9_blp_deepwell_outpost_stockade`.
 * Delegates all 0.0625m geometry, canonical semantic materials, strictly DRY closed-shell
 * granite deepwell survey shaft & adjacent carved granite watering trough (`fluidContainers` +
 * `fluidSources`, ZERO static water voxels), continuous walkable rampart staircases, separable
 * kinetic windlass drum (`deepwell_winch_windlass`), reconciled 8-socket / 8-port union
 * (`storageProfile.slots === 12`), `roomKit`, and frozen 10-field `frontageSpec` to
 * `./la16_deepwell_outpost_stockade.js`.
 */

import la16Default, {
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
} from './la16_deepwell_outpost_stockade.js';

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

export default la16Default;
