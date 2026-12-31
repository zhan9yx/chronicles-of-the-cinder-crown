/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_waterwheel_master_smithy.js
 * Unified Single Gold Version delegator for `c9_fpt_waterwheel_master_smithy`.
 * Delegates all geometry, canonical semantic materials, 4 kinetic submeshes (incl. rotating
 * overshot waterwheel rotor), dry closed-shell millrace/quench fluidContainers + fluidSources +
 * hydroRotors, full socket union, atomicSpec, roomKit, and 10-field frontageSpec to
 * `./la03_waterwheel_smithy.js`.
 */

import la03Default, {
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
  hydroRotors,
  build,
  buildVisual,
} from './la03_waterwheel_smithy.js';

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
  hydroRotors,
  build,
  buildVisual,
};

export default la03Default;
