/**
 * @file src/content/packs/labyrinth_structures/p4s2_shadow_caravan_delver_camp.js
 * Unified Single Gold Version delegator for `c1_lab_enclave_shadow_caravan_delver_camp`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`wharf_crane_pulley`, `watchtower_signal_vane`), dry closed-shell `delver_camp_water_trough`
 * fluid container + spout source, reconciled interaction sockets, `storageProfile`, `roomKit`,
 * and 10-field `frontageSpec` to `./la35_enclave_shadow_caravan_delver_camp.js`.
 */

import la35Default, {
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
} from './la35_enclave_shadow_caravan_delver_camp.js';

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

export default la35Default;
