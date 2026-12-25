/**
 * @file src/content/packs/premises/p3b_c1_prem_greyharbor_teak_fish_warehouse.js
 * Unified Single Gold Version delegator for `c1_prem_greyharbor_teak_fish_warehouse`.
 * Delegates all geometry, canonical semantic materials, separable kinetic submeshes
 * (`gable_hoist_pulley`, `harbor_cupola_vane`), dry closed-shell brine-curing vat
 * (`fluidContainers`), reconciled 8-socket union (`la09 + p3b`), `storageProfile`
 * (`slots: 32`), `roomKit`, and 10-field `frontageSpec` to `./la09_greyharbor_warehouse.js`.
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
} from './la09_greyharbor_warehouse.js';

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
