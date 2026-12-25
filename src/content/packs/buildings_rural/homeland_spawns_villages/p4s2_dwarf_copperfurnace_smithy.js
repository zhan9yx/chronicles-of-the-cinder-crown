/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dwarf_copperfurnace_smithy.js
 * Unified Single Gold Version delegator for `c6_homeland_dwarf_copperfurnace_smithy`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`smithy_forge_bellows`, `smithy_grindstone_wheel`, `smithy_anvil_signboard`),
 * dry closed-shell basalt quenching trough (`fluidContainers`), reconciled 10-socket union,
 * `storageProfile` (`slots: 28`), `roomKit`, and 10-field `frontageSpec` to
 * `./la25_dwarf_copperfurnace_smithy.js`.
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
  build,
  buildVisual,
} from './la25_dwarf_copperfurnace_smithy.js';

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

export default la25Default;
