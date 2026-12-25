/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_waterwheel_grain_mill.js
 * Unified Single Gold Version delegator for `c5_rur_waterwheel_grain_mill`.
 * Delegates all geometry, canonical semantic materials, separable kinetic overshot oak
 * waterwheel (`mill_overshot_waterwheel`), dry closed-shell millrace & flume
 * `fluidContainers`, `hydroRotors`, reconciled 11-socket/11-port union (`la29 + p3b`),
 * `roomKit`, and 10-field `frontageSpec` to `./la29_rur_waterwheel_grain_mill.js`.
 */

import la29Default, {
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
  hydroRotors,
  build,
  buildVisual,
} from './la29_rur_waterwheel_grain_mill.js';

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
  hydroRotors,
  build,
  buildVisual,
};

export default la29Default;
