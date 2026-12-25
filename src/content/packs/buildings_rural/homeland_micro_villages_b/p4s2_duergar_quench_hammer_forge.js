/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_duergar_quench_hammer_forge.js
 * Unified Single Gold Version delegator for `c7_homeb_duergar_quench_hammer_forge`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`duergar_trip_hammer_arm`, `duergar_forge_bellows`, `duergar_forge_portcullis`),
 * dry closed-shell black-basalt quenching trough (`fluidContainers` + `fluidSources`, zero
 * static water), reconciled 8-socket/8-port union (`storageProfile.slots = 16`), `roomKit`,
 * and frozen 10-field `frontageSpec` to `./la23_homeb_duergar_quench_hammer_forge.js`.
 */

import la23Default, {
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
} from './la23_homeb_duergar_quench_hammer_forge.js';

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

export default la23Default;
