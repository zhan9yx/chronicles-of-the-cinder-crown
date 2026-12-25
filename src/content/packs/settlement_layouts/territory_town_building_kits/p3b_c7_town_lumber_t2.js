/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_lumber_t2.js
 * Unified Single Gold Version delegator for `c7_town_lumber_t2`.
 * Delegates all geometry, canonical semantic materials, 4 separable kinetic submeshes
 * (`lumber_mill_gate_leaf`, `lumber_waterwheel`, `lumber_hoist_pulley`, `lumber_tool_chest`),
 * strictly dry carved stone millrace flume & headrace aqueduct (`fluidContainers` + `fluidSources`,
 * zero static water), reconciled 7-socket / 7-port union (`storageProfile` slots: 20),
 * `roomKit`, and frozen 10-field `frontageSpec` to `./la17_town_lumber_t2.js`.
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
  fluidContainers,
  fluidSources,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
} from './la17_town_lumber_t2.js';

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

export default la17Default;
