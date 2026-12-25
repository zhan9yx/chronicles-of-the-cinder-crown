/**
 * @file src/content/packs/premises/p3b_c1_prem_bridgehead_stone_general_shop.js
 * Unified Single Gold Version delegator for `c1_prem_bridgehead_stone_general_shop`.
 * Delegates all 0.0625m geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`shop_oak_front_door`, `shop_balance_signboard`, `shop_roof_vane`), cloth-on-rafter striped
 * storefront awnings (`14` valances), reconciled 7-socket union (`la09 + p3b`),
 * `storageProfile` (`slots: 24`), `roomKit`, and 10-field `frontageSpec` to `./la09_bridgehead_shop.js`.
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
  build,
  buildVisual,
} from './la09_bridgehead_shop.js';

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

export default la09Default;
