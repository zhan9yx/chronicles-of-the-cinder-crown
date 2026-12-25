/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_granary_t2.js
 * Unified Single Gold Version delegator for `c7_town_granary_t2`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`granary_main_gate_leaf`, `granary_hoist_pulley`, `granary_cupola_vane`), strictly dry
 * closed-shell stone cistern (`fluidContainers` + `fluidSources`, zero static water),
 * reconciled 9-socket / 9-port union (`storageProfile` slots: 36), `roomKit`, and frozen
 * 10-field `frontageSpec` to `./la16_town_granary_t2.js`.
 */

import la16Default, {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  fluidContainers,
  fluidSources,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
} from './la16_town_granary_t2.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  fluidContainers,
  fluidSources,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
};

export default la16Default;
