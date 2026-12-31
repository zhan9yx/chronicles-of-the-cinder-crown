/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4b_silk_dye_tailor_house.js
 * Unified Single Gold Version delegator for `c9_fpt_silk_dye_tailor_house`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`tailor_silk_signboard`, `tailor_dye_rack_pendulum`, `tailor_roof_vane`), twin dry
 * closed-shell dye vats (`fluidContainers` + `fluidSources`), interactionSockets,
 * atomicSpec, roomKit, and 10-field frontageSpec to `./la06_silk_dye_tailor_house.js`.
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
} from './la06_silk_dye_tailor_house.js';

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
