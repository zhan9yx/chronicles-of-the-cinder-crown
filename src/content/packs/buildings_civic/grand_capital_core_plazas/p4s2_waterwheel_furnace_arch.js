/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_waterwheel_furnace_arch.js
 * Unified Single Gold Version delegator for `c9_cap_iv_waterwheel_furnace_arch`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`west_bellows_waterwheel`, `east_bellows_waterwheel`, `furnace_sluice_gate`),
 * 100% dry closed-shell millrace flumes (`fluidContainers`, `fluidSources`, `hydroRotors`,
 * `waterRacewayMeta`), reconciled socket union, `storageProfile`, `roomKit`, and 10-field
 * `frontageSpec` to `./la11_waterwheel_furnace_arch.js`.
 */

import la11Default, {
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
  hydroRotors,
  waterRacewayMeta,
  build,
  buildVisual,
} from './la11_waterwheel_furnace_arch.js';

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
  hydroRotors,
  waterRacewayMeta,
  build,
  buildVisual,
};

export default la11Default;
