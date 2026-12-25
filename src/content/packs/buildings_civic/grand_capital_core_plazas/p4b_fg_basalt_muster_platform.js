/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_fg_basalt_muster_platform.js
 * Unified Single Gold Version delegator for `c9_cap_fg_basalt_muster_platform`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`muster_gate_portcullis`, `muster_war_bell_vane`), dry closed-shell garrison quench basin
 * (`fluidContainers` + `fluidSources`), reconciled socket union, `storageProfile`, `roomKit`,
 * and 10-field `frontageSpec` to `./la10_basalt_muster_platform.js`.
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
} from './la10_basalt_muster_platform.js';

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
