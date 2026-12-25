/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_orc_rib_butcher_shed.js
 * Unified Single Gold Version delegator for `c6_homeland_orc_rib_butcher_shed`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell basalt meat-washing trough
 * (`fluidContainers` + `fluidSources`, ZERO static water voxels), 4 separable kinetic submeshes
 * (`hanging_smoked_haunch_left`, `forged_butcher_lantern`, `butcher_door_leaf`, `bone_totem_sign`),
 * reconciled 9-socket union (`storageProfile.slots === 12`), `roomKit`, and frozen 10-field
 * `frontageSpec` to `./la25_orc_rib_butcher_shed.js`.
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
} from './la25_orc_rib_butcher_shed.js';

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
