/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/p5b_minecart_turntable_switchhouse.js
 * Unified Single Gold Version delegator for `c4_ca_lab_minecart_turntable_switchhouse`.
 * Delegates all geometry, canonical semantic materials, separable kinetic submeshes
 * (`switchhouse_rail_turntable`, `switchhouse_throw_lever`, `switchhouse_semaphore_arm`),
 * dry closed-shell turntable drainage sump & refill trough (`fluidContainers`), reconciled
 * 14-socket union (`la33 + p5b`), multi-storage `storageProfile` (`slots: 24`), `roomKit`,
 * and 10-field `frontageSpec` to `./la33_ca_lab_minecart_turntable_switchhouse.js`.
 */

import la33Default, {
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
  build,
  buildVisual,
} from './la33_ca_lab_minecart_turntable_switchhouse.js';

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
  build,
  buildVisual,
};

export default la33Default;
