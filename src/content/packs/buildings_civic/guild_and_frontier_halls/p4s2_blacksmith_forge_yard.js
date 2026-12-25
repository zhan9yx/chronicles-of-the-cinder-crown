/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_blacksmith_forge_yard.js
 * Unified Single Gold Version delegator for `c6_guild_blacksmith_forge_yard`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`forge_guild_sign`, `forge_yard_gate_leaf`, `west_bellows_lever`), dry closed-shell
 * stone quench trough (`fluidContainers` + `fluidSources`), reconciled 11-socket/11-port
 * union (`la07 + p4s2`), `roomKit`, and 10-field `frontageSpec` to `./la07_forge_yard.js`.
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
} from './la07_forge_yard.js';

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
