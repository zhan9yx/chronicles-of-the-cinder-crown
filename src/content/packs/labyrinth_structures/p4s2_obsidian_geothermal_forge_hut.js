/**
 * @file src/content/packs/labyrinth_structures/p4s2_obsidian_geothermal_forge_hut.js
 * Unified Single Gold Version delegator for `c1_lab_obsidian_geothermal_forge_hut`.
 * Delegates all 0.0625m geometry, canonical semantic materials, dry closed-shell basalt quenching
 * trough (`fluidContainers` + `fluidSources`, ZERO static water), 4 separable kinetic submeshes
 * (`forge_blast_door`, `geothermal_bellows`, `thermal_pressure_valve`, `portal_forge_lantern`),
 * reconciled 7-socket union (`la35 + p4s2`) with `AtomicSpec` part symmetry, `roomKit`, and
 * 10-field `frontageSpec` to `./la35_obsidian_geothermal_forge_hut.js`.
 */

import la35Default, {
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
} from './la35_obsidian_geothermal_forge_hut.js';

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

export default la35Default;
