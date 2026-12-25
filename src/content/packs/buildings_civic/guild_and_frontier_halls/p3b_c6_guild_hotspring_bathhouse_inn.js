/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_hotspring_bathhouse_inn.js
 * Unified Single Gold Version delegator for `c6_guild_hotspring_bathhouse_inn`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell thermal pool
 * (`fluidContainers` + `fluidSources`, 0 baked water voxels), separable kinetic submeshes
 * (`bathhouse_cedar_door`, `bathhouse_spout_shishi`, `bathhouse_ridge_vane`), reconciled
 * 11-socket union (`la07 + p3b`), `storageProfile` (`slots: 28`), `roomKit`, and 10-field
 * `frontageSpec` to `./la07_hotspring_inn.js`.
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
} from './la07_hotspring_inn.js';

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
