/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_lumber_t3.js
 * Unified Single Gold Version delegator for `c7_town_lumber_t3`.
 * Delegates all geometry, canonical semantic materials, 4 separable kinetic submeshes
 * (`lumber_t3_drive_waterwheel`, `lumber_t3_north_waterwheel`, `front_gantry_hoist_winch`,
 * `interior_saw_flywheel`), strictly dry watertight granite millrace flume (`fluidContainers`,
 * `fluidSources`, `hydroRotors`, zero static water), reconciled 9-socket / 8-port union
 * (`storageProfile` slots: 20), `roomKit`, and frozen 10-field `frontageSpec` to
 * `./la17_town_lumber_t3.js`.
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
  hydroRotors,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
} from './la17_town_lumber_t3.js';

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
  hydroRotors,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
};

export default la17Default;
