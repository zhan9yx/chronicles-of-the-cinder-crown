/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_stonemason_ashlar_yard.js
 * Unified Single Gold Version delegator for `c6_guild_stonemason_ashlar_yard`.
 * Delegates all geometry, canonical semantic materials, triple-arch stonecutting shed,
 * timber-and-iron gantry crane, SW dry closed-shell granite stone-wash trough (`fluidContainers`
 * + `fluidSources`), 3 separable kinetic submeshes (`gantry_hoist_block`,
 * `yard_carriage_gate_leaf`, `mason_guild_sign`), reconciled 12-socket/12-port union
 * (`la13 + p4s2`), `roomKit`, and 10-field `frontageSpec` to `./la13_stonemason_ashlar_yard.js`.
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
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
} from './la13_stonemason_ashlar_yard.js';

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

export default la13Default;
