/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4b_glass_alchemy_orangery.js
 * Unified Single Gold Version delegator for `c9_fpt_glass_alchemy_orangery`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`orangery_orrery_vane`, `orangery_dome_louver`, `orangery_guild_signboard`), dry
 * closed-shell irrigation troughs (`fluidContainers` + `fluidSources`), interactionSockets,
 * atomicSpec, roomKit, and 10-field frontageSpec to `./la06_glass_alchemy_orangery.js`.
 */

import la06Default, {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  colliders,
  buildingMeta,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
} from './la06_glass_alchemy_orangery.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  colliders,
  buildingMeta,
  architecture,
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

export default la06Default;
