/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_bronze_tide_clock_arch.js
 * Unified Single Gold Version delegator for `c9_fpt_bronze_tide_clock_arch`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`tide_clock_hand_south`, `tide_clock_hand_north`, `harbor_tide_bell`), reconciled
 * socket/port union (`storageProfile.slots = 36`), roomKit, and 10-field frontageSpec
 * to `./la03_tide_clock_arch.js`.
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
  build,
  buildVisual,
} from './la03_tide_clock_arch.js';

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
  build,
  buildVisual,
};

export default la03Default;
