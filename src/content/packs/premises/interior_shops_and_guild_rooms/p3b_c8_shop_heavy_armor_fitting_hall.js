/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_heavy_armor_fitting_hall.js
 * Unified Single Gold Version delegator for `c8_shop_heavy_armor_fitting_hall`.
 * Delegates all geometry, canonical semantic materials, separable kinetic shop signboard
 * (`armory_helm_shield_sign`), dry closed-shell granite quenching trough (`fluidContainers`),
 * reconciled 9-socket union (`la21 + p3b`), `storageProfile` (`slots: 16`), `roomKit`, and
 * 10-field `frontageSpec` to `./la21_shop_heavy_armor_fitting_hall.js`.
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
  fluidContainers,
  build,
  buildVisual,
} from './la21_shop_heavy_armor_fitting_hall.js';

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
  fluidContainers,
  build,
  buildVisual,
};

export default la21Default;
