/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_sundial_obelisk_fountain.js
 * Unified Single Gold Version delegator for `c9_cap_dc_sundial_obelisk_fountain`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`sundial_gnomon_hand`, `obelisk_solar_armillary`, `fountain_valve_wheel`), excavated
 * 100% DRY closed-shell dual-tier octagonal fountain basins (`fluidContainers` + `fluidSources`,
 * ZERO water voxels), reconciled socket/port union (12 sockets), roomKit, and 10-field
 * `frontageSpec` to `./la05_sundial_obelisk_fountain.js`.
 */

import la05Default, {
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
} from './la05_sundial_obelisk_fountain.js';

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

export default la05Default;
