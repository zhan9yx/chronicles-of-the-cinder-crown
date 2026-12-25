/**
 * @file src/content/packs/premises/r18_c5_prem_brass_pendulum_clockmaker_shop.js
 * Unified Single Gold Version delegator for `c5_prem_brass_pendulum_clockmaker_shop`.
 * Delegates all geometry, canonical semantic materials, 5 separable kinetic submeshes
 * (`clockmaker_facade_pendulum`, `clockmaker_dial_hand`, `clockmaker_dial_hour_hand`,
 * `clockmaker_shop_door`, `clockmaker_chime_bell`), reconciled 5-socket union
 * (`la15 + r18`), `roomKit`, and 10-field `frontageSpec` to
 * `./la15_brass_pendulum_clockmaker_shop.js`.
 */

import la15Default, {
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
  build,
  buildVisual,
} from './la15_brass_pendulum_clockmaker_shop.js';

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
  build,
  buildVisual,
};

export default la15Default;
