/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/r18_c6_guild_lord_council_chamber.js
 * Unified Single Gold Version delegator for `c6_guild_lord_council_chamber`.
 * Delegates all geometry, canonical semantic materials, three separable kinetic submeshes
 * (`council_chamber_summon_bell`, `council_chamber_crest_vane`, `council_chamber_front_door`),
 * reconciled 9-socket/10-port union (`la07 + r18`), dry `fluidContainers`, `roomKit`, and
 * 10-field `frontageSpec` to `./la07_council_chamber.js`.
 */

import la07Default, {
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
} from './la07_council_chamber.js';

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

export default la07Default;
