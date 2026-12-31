/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p4s2_redbrick_hearth_bakery.js
 * Unified Single Gold Version delegator for `c8_shop_redbrick_hearth_bakery`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`bakery_oven_door`, `bakery_wheat_signboard`), reconciled 8-socket/8-port union
 * (`storageProfile.slots === 16`), `roomKit`, and frozen 10-field `frontageSpec` to
 * `./la21_shop_redbrick_hearth_bakery.js`.
 */

import la21Default, {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
} from './la21_shop_redbrick_hearth_bakery.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
};

export default la21Default;
