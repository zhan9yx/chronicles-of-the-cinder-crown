/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_corner_horology_branch.js
 * Unified Single Gold Version delegator for `c9_blp_corner_horology_branch`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`horology_clock_hands_front`, `horology_spire_vane`), reconciled `la08 + p4b` socket union,
 * exact `storageProfile` (`slots: 12`), `roomKit`, dry `fluidContainers`, and 10-field
 * `frontageSpec` to `./la08_corner_horology.js`.
 */

import la08Default, {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
} from './la08_corner_horology.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
};

export default la08Default;
