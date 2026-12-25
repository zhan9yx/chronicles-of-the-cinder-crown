/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_ranger_timber_watchpost.js
 * Unified Single Gold Version delegator for `c6_guild_ranger_timber_watchpost`.
 * Delegates all geometry, canonical semantic materials, battered stone bastion plinth,
 * 2F four-way cantilevered lookout gallery with shield-board parapet, West hollow-flue chimney,
 * East archery target & bow rack, 2 separable kinetic submeshes (`ranger_signal_vane`,
 * `watchpost_lantern_crane`), reconciled 11-socket/11-port union (`la13 + p3b`, 32 storage slots),
 * `roomKit`, and 10-field `frontageSpec` to `./la13_ranger_timber_watchpost.js`.
 */

import la13Default, {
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
  build,
  buildVisual,
} from './la13_ranger_timber_watchpost.js';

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
  build,
  buildVisual,
};

export default la13Default;
