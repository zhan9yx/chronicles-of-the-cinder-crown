/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_quarry_t3.js
 * Unified Single Gold Version delegator for `c7_town_quarry_t3`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell stone-saw cooling trough
 * (`fluidContainers` + `fluidSources`, 0 baked water voxels), 4 separable kinetic submeshes
 * (`quarry_main_gate_leaf`, `quarry_gantry_hoist`, `quarry_saw_wheel`, `quarry_chisel_chest`),
 * reconciled 5-socket union, `storageProfile` (`slots: 20`), `roomKit`, and 10-field `frontageSpec`
 * to `./la17_town_quarry_t3.js`.
 */

import la17Default, {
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
} from './la17_town_quarry_t3.js';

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

export default la17Default;
