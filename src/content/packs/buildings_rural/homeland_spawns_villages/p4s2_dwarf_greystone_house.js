/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dwarf_greystone_house.js
 * Unified Single Gold Version delegator for `c6_homeland_dwarf_greystone_house`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`dwarf_house_front_door`, `dwarf_house_porch_lantern`, `dwarf_house_vent_vane`),
 * dry closed-shell front-right granite ore-wash trough (`fluidContainers` + `fluidSources`),
 * reconciled 12-socket union, `storageProfile` (`slots: 28`), `roomKit`, and 10-field
 * `frontageSpec` to `./la25_dwarf_greystone_house.js`.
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
} from './la25_dwarf_greystone_house.js';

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
