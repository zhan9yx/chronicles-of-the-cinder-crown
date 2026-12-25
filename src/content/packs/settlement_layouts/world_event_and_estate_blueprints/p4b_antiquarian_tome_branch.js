/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_antiquarian_tome_branch.js
 * Unified Single Gold Version delegator for `c9_blp_antiquarian_tome_branch`.
 * Delegates all 0.0625m geometry, canonical semantic materials, walkable 24-step even-aligned
 * interior staircase, octagonal glazed scriptorium turret, hollow-flue drying hearth chimney,
 * separable kinetic rooftop astrolabe finial (`antiquarian_astrolabe_vane`), reconciled 7-socket /
 * 7-port union (`storageProfile.slots === 12`), `roomKit`, and frozen 10-field `frontageSpec`
 * to `./la01_antiquarian_tome_branch.js`.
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
} from './la01_antiquarian_tome_branch.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
};

export default la01Default;
