/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/r18_c9_blp_silk_dyehouse_branch.js
 * Unified Single Gold Version delegator for `c9_blp_silk_dyehouse_branch`.
 * Delegates all 0.0625m geometry, canonical semantic materials, watertight dry closed-shell
 * madder & indigo dye vats (`fluidContainers` + `fluidSources`), 2 separable kinetic submeshes
 * (`dyehouse_branch_drying_rack`, `dyehouse_branch_swing_sign`), reconciled 6-socket/6-port
 * `AtomicSpec`, `roomKit`, and frozen 10-field `frontageSpec` to `./la08_silk_dyehouse.js`.
 */

import la08Default, {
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
} from './la08_silk_dyehouse.js';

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

export default la08Default;
