/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_waterwheel_smithy_branch.js
 * Unified Single Gold Version delegator for `c9_blp_waterwheel_smithy_branch`.
 * Delegates all 0.0625m geometry, canonical semantic materials, watertight dry wheel pit,
 * tailrace & quench trough (`fluidContainers`, `fluidSources`, `hydroRotors`), separable
 * rotating waterwheel (`smithy_waterwheel`), even-aligned 25-step staircase, reconciled
 * 6-socket/6-port union (`storageProfile` slots: 12), `roomKit`, and frozen 10-field
 * `frontageSpec` to `./la01_waterwheel_smithy_branch.js`.
 */

import la01Default, {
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
  hydroRotors,
  build,
  buildVisual,
} from './la01_waterwheel_smithy_branch.js';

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
  hydroRotors,
  build,
  buildVisual,
};

export default la01Default;
