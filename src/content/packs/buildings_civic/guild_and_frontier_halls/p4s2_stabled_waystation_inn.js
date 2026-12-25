/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_stabled_waystation_inn.js
 * Unified Single Gold Version delegator for `c6_guild_stabled_waystation_inn`.
 * Delegates all geometry, canonical semantic materials, attached East horse stable & hayloft,
 * dry closed-shell horse-watering trough (`fluidContainers` + `fluidSources`), 3 separable
 * kinetic submeshes (`stable_hayloft_pulley`, `waystation_signboard`, `inn_tavern_door`),
 * reconciled 13-socket/13-port union (`la07 + p4s2`, 42 storage slots), `roomKit`, and 10-field
 * `frontageSpec` to `./la07_waystation_inn.js`.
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
  fluidSources,
  build,
  buildVisual,
} from './la07_waystation_inn.js';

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

export default la07Default;
