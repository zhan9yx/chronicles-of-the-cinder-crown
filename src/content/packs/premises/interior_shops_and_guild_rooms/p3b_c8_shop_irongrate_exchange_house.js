/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_irongrate_exchange_house.js
 * Unified Single Gold Version delegator for `c8_shop_irongrate_exchange_house`.
 * Delegates all geometry, canonical semantic materials, 4 separable kinetic submeshes
 * (`exchange_main_door_leaf`, `exchange_vault_door_leaf`, `exchange_scales_beam`,
 * `exchange_bullion_chest_lid`), reconciled `la22 + p3b` 6-socket/6-port union with exact
 * `storageProfile.slots === 20`, `roomKit`, and frozen 10-field `frontageSpec` to
 * `./la22_shop_irongrate_exchange_house.js`.
 */

import la22Default, {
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
} from './la22_shop_irongrate_exchange_house.js';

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

export default la22Default;
