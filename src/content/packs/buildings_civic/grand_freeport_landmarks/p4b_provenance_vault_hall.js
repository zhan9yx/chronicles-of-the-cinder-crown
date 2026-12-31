/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4b_provenance_vault_hall.js
 * Unified Single Gold Version delegator for `c9_fpt_provenance_vault_hall`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`vault_brass_door_left`, `vault_brass_door_right`, `vault_pediment_clock_hand`),
 * reconciled socket/port union (`storageProfile.slots = 24`), roomKit, and 10-field
 * `frontageSpec` to `./la11_provenance_vault_hall.js`.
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
} from './la11_provenance_vault_hall.js';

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
