/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/r18_c9_blp_reopened_hearth_smithy.js
 * Unified Single Gold Version delegator for `c9_blp_reopened_hearth_smithy`.
 * Delegates all 0.0625m geometry, canonical semantic materials, dry closed-shell carved granite
 * quench trough (`fluidContainers`), 2 separable kinetic submeshes (`hearth_smithy_flue_damper`,
 * `hearth_smithy_swing_sign`), reconciled sockets with `AtomicSpec` part symmetry, `roomKit`,
 * and 10-field `frontageSpec` to `./la08_reopened_smithy.js`.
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
  build,
  buildVisual,
} from './la08_reopened_smithy.js';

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
  build,
  buildVisual,
};

export default la08Default;
