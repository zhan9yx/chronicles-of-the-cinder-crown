/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_fg_heated_stone_stables.js
 * Unified Single Gold Version delegator for `c9_cap_fg_heated_stone_stables`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`stables_hayloft_pulley_hook`, `stables_ridge_horse_vane`, `stables_porch_lantern`),
 * dry closed-shell east heated stone watering trough (`fluidContainers` + `fluidSources`),
 * reconciled socket union, `storageProfile`, `roomKit`, and 10-field `frontageSpec`
 * to `./la10_heated_stone_stables.js`.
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
} from './la10_heated_stone_stables.js';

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
