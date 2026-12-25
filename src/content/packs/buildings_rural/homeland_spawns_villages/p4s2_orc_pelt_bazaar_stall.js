/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_orc_pelt_bazaar_stall.js
 * Unified Single Gold Version delegator for `c6_homeland_orc_pelt_bazaar_stall`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell basalt hide-soaking trough
 * (`fluidContainers` + `fluidSources`, 0 baked water voxels), 3 separable kinetic submeshes
 * (`pelt_stall_storage_door`, `pelt_stall_horn_sign`, `pelt_stall_totem_lantern`),
 * reconciled 8-socket union, `storageProfile` (`slots: 16`), `roomKit`, and 10-field `frontageSpec`
 * to `./la25_orc_pelt_bazaar_stall.js`.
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
} from './la25_orc_pelt_bazaar_stall.js';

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
