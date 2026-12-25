/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_human_postroad_stable.js
 * Unified Single Gold Version delegator for `c6_homeland_human_postroad_stable`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell horse watering trough
 * (`fluidContainers` + `fluidSources`, 0 baked water voxels), 3 separable kinetic submeshes
 * (`stable_hay_hoist_hook`, `stable_horseshoe_sign`, `stable_ridge_weathercock`),
 * reconciled 12-socket union (`la24 + p4s2`), `storageProfile` (`slots: 36`), `roomKit`, and
 * 10-field `frontageSpec` to `./la24_human_postroad_stable.js`.
 */

import la24Default, {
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
} from './la24_human_postroad_stable.js';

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

export default la24Default;
