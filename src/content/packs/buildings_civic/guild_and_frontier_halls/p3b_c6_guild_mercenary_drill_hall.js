/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_mercenary_drill_hall.js
 * Unified Single Gold Version delegator for `c6_guild_mercenary_drill_hall`.
 * Delegates all geometry, canonical semantic materials, separable kinetic submeshes
 * (`drill_hall_iron_door`, `drill_sparring_dummy`, `drill_ridge_banner_vane`),
 * reconciled 10-socket union (`primary + legacy v1`), `storageProfile` (`slots: 24`),
 * `roomKit`, and 10-field `frontageSpec` to `./la13_mercenary_drill_hall.js`.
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
} from './la13_mercenary_drill_hall.js';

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
