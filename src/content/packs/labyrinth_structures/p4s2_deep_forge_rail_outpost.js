/**
 * @file src/content/packs/labyrinth_structures/p4s2_deep_forge_rail_outpost.js
 * Unified Single Gold Version delegator for `c1_lab_enclave_deep_forge_rail_outpost`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`rail_turntable_deck`, `hopper_chute_gate`, `forge_chimney_damper_cap`), dry closed-shell
 * `forge_quenching_trough` fluid container + spout source, reconciled 10-socket union,
 * `storageProfile` (`slots: 36`), `roomKit`, and 10-field `frontageSpec` to
 * `./la35_enclave_deep_forge_rail_outpost.js`.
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
} from './la35_enclave_deep_forge_rail_outpost.js';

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
