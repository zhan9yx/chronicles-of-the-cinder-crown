/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_harbor_shipwood_cot.js
 * Unified Single Gold Version delegator for `c6_homeland_harbor_shipwood_cot`.
 * Delegates all geometry, canonical semantic materials, 2 dry closed-shell fluid containers
 * (`harbor_fish_washing_basin` + `coastal_rainwater_barrel`, 0 baked water voxels), 3 separable
 * kinetic submeshes (`cot_cabin_door`, `cot_bow_lantern`, `cot_fish_weathervane`), reconciled
 * 9-socket union, `storageProfile` (`slots: 24`), `roomKit`, and 10-field `frontageSpec` to
 * `./la26_harbor_shipwood_cot.js`.
 */

import la26Default, {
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
} from './la26_harbor_shipwood_cot.js';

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

export default la26Default;
