/**
 * @file src/content/packs/premises/p3b_c1_prem_copperanvil_blast_smithy_workshop.js
 * Unified Single Gold Version delegator for `c1_prem_copperanvil_blast_smithy_workshop`.
 * Delegates all geometry, canonical semantic materials, separable kinetic copper-capped anvil
 * signboard (`copperanvil_swing_sign`) & blast-furnace damper lever (`copperanvil_blast_bellows_lever`),
 * dry closed-shell quench trough `fluidContainers`, reconciled 5-socket/5-port union (`la09 + p3b`),
 * `roomKit`, and 10-field `frontageSpec` to `./la09_copperanvil_smithy.js`.
 */

import la09Default, {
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
} from './la09_copperanvil_smithy.js';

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

export default la09Default;
