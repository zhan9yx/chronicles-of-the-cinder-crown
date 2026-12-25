/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_iv_redanvil_prime_forge.js
 * Unified Single Gold Version delegator for `c9_cap_iv_redanvil_prime_forge`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`redanvil_bellows_wheel`, `redanvil_monitor_vane`, `redanvil_guild_signboard`),
 * dry closed-shell forge quenching trough (`fluidContainers` + `fluidSources`),
 * reconciled socket union, `storageProfile`, `roomKit`, and 10-field `frontageSpec`
 * to `./la10_redanvil_prime_forge.js`.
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
} from './la10_redanvil_prime_forge.js';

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
