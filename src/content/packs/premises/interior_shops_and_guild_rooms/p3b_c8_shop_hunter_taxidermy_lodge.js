/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_hunter_taxidermy_lodge.js
 * Unified Single Gold Version delegator for `c8_shop_hunter_taxidermy_lodge`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`lodge_bow_arrow_signboard`, `lodge_porch_iron_lantern`), reconciled 8-socket/7-port union
 * (`storageProfile.slots === 28`), `roomKit`, and frozen 10-field `frontageSpec` to
 * `./la22_shop_hunter_taxidermy_lodge.js`.
 */

import la22Default, {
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
} from './la22_shop_hunter_taxidermy_lodge.js';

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

export default la22Default;
