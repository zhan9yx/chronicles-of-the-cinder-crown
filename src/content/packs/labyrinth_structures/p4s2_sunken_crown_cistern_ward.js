/**
 * @file src/content/packs/labyrinth_structures/p4s2_sunken_crown_cistern_ward.js
 * Unified Single Gold Version delegator for `c1_lab_enclave_sunken_crown_cistern_ward`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`cistern_sluice_gate_wheel`, `cistern_crown_weathervane`), watertight dry closed-shell
 * `sunken_imperial_cistern` fluid container + spout source, reconciled interaction sockets,
 * `storageProfile`, `roomKit`, and 10-field `frontageSpec` to
 * `./la35_enclave_sunken_crown_cistern_ward.js`.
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
} from './la35_enclave_sunken_crown_cistern_ward.js';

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
