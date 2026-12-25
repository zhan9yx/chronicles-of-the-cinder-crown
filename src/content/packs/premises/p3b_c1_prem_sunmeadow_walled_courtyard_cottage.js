/**
 * @file src/content/packs/premises/p3b_c1_prem_sunmeadow_walled_courtyard_cottage.js
 * Unified Single Gold Version delegator for `c1_prem_sunmeadow_walled_courtyard_cottage`.
 * Delegates all geometry, canonical semantic materials, three separable kinetic submeshes
 * (`cottage_oak_front_door`, `cottage_courtyard_gate`, `cottage_rooster_vane`), reconciled
 * 7-socket/7-port union (`la09 + p3b`, `storageProfile.slots === 16`), `roomKit`, and
 * 10-field `frontageSpec` to `./la09_sunmeadow_cottage.js`.
 */

import la09Default, {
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
  build,
  buildVisual,
} from './la09_sunmeadow_cottage.js';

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
  build,
  buildVisual,
};

export default la09Default;
