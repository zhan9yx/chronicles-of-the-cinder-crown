/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_elf_vine_herb_stall.js
 * Unified Single Gold Version delegator for `c6_homeland_elf_vine_herb_stall`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell herb-rinsing dew basin
 * (`fluidContainers` + `fluidSources`, 0 baked water voxels), 3 separable kinetic submeshes
 * (`herb_mortar_sign`, `herb_drying_bundle_rack`, `herb_canopy_wind_chime`), reconciled
 * 11-socket union (`la25 + p4s2`), `storageProfile` (`slots: 36`), `roomKit`, and 10-field
 * `frontageSpec` to `./la25_elf_vine_herb_stall.js`.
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
} from './la25_elf_vine_herb_stall.js';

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
