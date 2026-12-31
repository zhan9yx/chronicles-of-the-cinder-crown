/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_realms_compass_fountain.js
 * Unified Single Gold Version delegator for `c9_fpt_realms_compass_fountain`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`compass_rose_needle`, `armillary_ring_outer`, `fountain_valve_wheel`), dry closed-shell
 * octagonal compass fountain (`fluidContainers` + `fluidSources`, ZERO water voxels),
 * reconciled socket/port union (10 sockets, `storageProfile.slots = 24`), roomKit, and
 * 10-field `frontageSpec` to `./la11_realms_compass_fountain.js`.
 */

import la11Default, {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  colliders,
  buildingMeta,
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
} from './la11_realms_compass_fountain.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  colliders,
  buildingMeta,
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

export default la11Default;
