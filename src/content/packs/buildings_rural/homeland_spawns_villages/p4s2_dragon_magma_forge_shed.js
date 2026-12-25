/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dragon_magma_forge_shed.js
 * Unified Single Gold Version delegator for `c6_homeland_dragon_magma_forge_shed`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell basalt quenching trough
 * (`fluidContainers` + `fluidSources`, 0 baked water voxels), 4 separable kinetic submeshes
 * (`forge_rear_door`, `magma_bellows_arm`, `forge_hoist_gear`, `dragon_forge_sign`), reconciled
 * 7-socket union, `storageProfile` (`slots: 12`), `roomKit`, and 10-field `frontageSpec` to
 * `./la26_dragon_magma_forge_shed.js`.
 */

import la26Default, {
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
} from './la26_dragon_magma_forge_shed.js';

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

export default la26Default;
