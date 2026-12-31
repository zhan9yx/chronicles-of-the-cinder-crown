/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_open_flame_kitchen_stage.js
 * Unified Single Gold Version delegator for `c9_fpt_open_flame_kitchen_stage`.
 * Delegates all geometry, canonical semantic materials, 4 separable kinetic submeshes
 * (`rotisserie_spit_wheel`, `pantry_delivery_gate_leaf`, `kitchen_lantern_sign`,
 * `kitchen_chimney_vane`), dry closed-shell live-seafood tank (`fluidContainers` +
 * `fluidSources`), 12-socket union, reconciled `storageProfile` (`slots: 12`), roomKit,
 * and 10-field frontageSpec to `./la06_open_flame_kitchen_stage.js`.
 */

import la06Default, {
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
} from './la06_open_flame_kitchen_stage.js';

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

export default la06Default;
