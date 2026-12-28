/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_beast_tamer_paddock.js
 * Unified Single Gold Version delegator for `c6_guild_beast_tamer_paddock`.
 * Delegates all 0.0625m geometry, canonical zero-matte semantic PBR materials,
 * front stone-pier gatehouse, 2-story half-timbered beast barn & hayloft,
 * strictly dry closed-shell stone watering trough (`fluidContainers` + `fluidSources`),
 * 3 separable kinetic submeshes (`hayloft_hoist_pulley`, `paddock_wind_vane`,
 * `paddock_corral_gate`), reconciled 8-socket / 8-port contract (`slots: 24`),
 * `roomKit`, and frozen 10-field `frontageSpec` to `./la12_beast_tamer_paddock.js`.
 */

import la12Default, {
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
} from './la12_beast_tamer_paddock.js';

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

export default la12Default;
