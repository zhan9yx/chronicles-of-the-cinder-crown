/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4b_breakwater_angling_pier.js
 * Unified Single Gold Version delegator for `c9_fpt_breakwater_angling_pier`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`pier_beacon_weathervane`, `pier_crane_pulley`, `pier_pavilion_hanging_lantern`),
 * dry closed-shell live-fish trough (`fluidContainers` + `fluidSources`), reconciled
 * socket/port union (`storageProfile.slots = 12`), roomKit, and 10-field `frontageSpec`
 * to `./la11_breakwater_angling_pier.js`.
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
} from './la11_breakwater_angling_pier.js';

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
