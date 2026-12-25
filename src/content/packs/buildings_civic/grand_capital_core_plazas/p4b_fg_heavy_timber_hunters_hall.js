/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_fg_heavy_timber_hunters_hall.js
 * Unified Single Gold Version delegator for `c9_cap_fg_heavy_timber_hunters_hall`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`hunters_hall_trophy_sign`, `hunters_hall_ridge_vane`, `hunters_hall_porch_lantern`),
 * dry closed-shell granite game-wash trough (`fluidContainers` + `fluidSources`),
 * reconciled socket union, `storageProfile`, `roomKit`, and 10-field `frontageSpec`
 * to `./la10_heavy_timber_hunters_hall.js`.
 */

import la10Default, {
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
} from './la10_heavy_timber_hunters_hall.js';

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

export default la10Default;
