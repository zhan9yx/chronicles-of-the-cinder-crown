/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_human_wheat_market_pavilion.js
 * Unified Single Gold Version delegator for `c6_homeland_human_wheat_market_pavilion`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell grain-rinse trough
 * (`fluidContainers` + `fluidSources`, 0 baked water voxels), 3 separable kinetic submeshes
 * (`wheat_pavilion_granary_door`, `wheat_pavilion_market_sign`, `wheat_pavilion_rooster_vane`),
 * reconciled 10-socket union, `storageProfile` (`slots: 12`), `roomKit`, and 10-field
 * `frontageSpec` to `./la25_human_wheat_market_pavilion.js`.
 */

import la25Default, {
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
  fluidSources,
  build,
  buildVisual,
} from './la25_human_wheat_market_pavilion.js';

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
  fluidSources,
  build,
  buildVisual,
};

export default la25Default;
