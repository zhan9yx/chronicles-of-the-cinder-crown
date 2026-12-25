/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_brass_gear_clocktower.js
 * Unified Single Gold Version delegator for `c9_cap_iv_brass_gear_clocktower`.
 * Delegates all geometry, canonical semantic materials, 5 separable kinetic submeshes
 * (`south_clock_hand`, `front_primary_gear`, `front_secondary_gear`, `west_drive_gear`,
 * `boiler_hall_gate_leaf`), dry closed-shell condensate cooling basin (`fluidContainers` +
 * `fluidSources`), 11-socket union, reconciled `storageProfile`, `roomKit`, and 10-field
 * `frontageSpec` to `./la10_brass_gear_clocktower.js`.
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
} from './la10_brass_gear_clocktower.js';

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
