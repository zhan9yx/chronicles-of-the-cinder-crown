/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_fg_thickwall_supply_armory.js
 * Unified Single Gold Version delegator for `c9_cap_fg_thickwall_supply_armory`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`armory_hoist_cargo_hook`, `armory_gate_portcullis`, `armory_monitor_vane`),
 * dry closed-shell garrison fire-quench cistern (`fluidContainers` + `fluidSources`),
 * reconciled socket union, 24-slot `storageProfile`, `roomKit`, and 10-field `frontageSpec`
 * to `./la10_thickwall_supply_armory.js`.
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
} from './la10_thickwall_supply_armory.js';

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
