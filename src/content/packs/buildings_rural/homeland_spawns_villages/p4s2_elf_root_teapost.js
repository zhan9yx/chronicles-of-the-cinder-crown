/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_elf_root_teapost.js
 * Unified Single Gold Version delegator for `c6_homeland_elf_root_teapost`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell spring-water tea basin
 * (`fluidContainers` + `fluidSources`, 0 baked water voxels), 4 separable kinetic submeshes
 * (`left_flower_lantern`, `right_flower_lantern`, `tea_hall_door_leaf`, `wisteria_wind_chime`),
 * reconciled 9-socket union (`la25 + p4s2`), `storageProfile` (`slots: 12`), `roomKit`, and
 * 10-field `frontageSpec` to `./la25_elf_root_teapost.js`.
 */

import la25Default, {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
} from './la25_elf_root_teapost.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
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
