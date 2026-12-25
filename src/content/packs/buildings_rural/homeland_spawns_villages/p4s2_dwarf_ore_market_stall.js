/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dwarf_ore_market_stall.js
 * Unified Single Gold Version delegator for `c6_homeland_dwarf_ore_market_stall`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`ore_stall_vault_door`, `ore_stall_assay_sign`, `ore_stall_ridge_vane`),
 * dry closed-shell East granite ore-washing panning trough (`fluidContainers` + `fluidSources`),
 * reconciled 10-socket union (`la25 + p4s2`), `storageProfile` (`slots: 24`), `roomKit`,
 * and 10-field `frontageSpec` to `./la25_dwarf_ore_market_stall.js`.
 */

import la25Default, {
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
} from './la25_dwarf_ore_market_stall.js';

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

export default la25Default;
