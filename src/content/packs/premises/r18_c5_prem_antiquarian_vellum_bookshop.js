/**
 * @file src/content/packs/premises/r18_c5_prem_antiquarian_vellum_bookshop.js
 * Unified Single Gold Version delegator for `c5_prem_antiquarian_vellum_bookshop`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`bookshop_swing_sign`, `bookshop_attic_shutter`), reconciled 5-socket union
 * (`la15 + r18`), `roomKit`, and 10-field `frontageSpec` to
 * `./la15_antiquarian_vellum_bookshop.js`.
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
} from './la15_antiquarian_vellum_bookshop.js';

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
