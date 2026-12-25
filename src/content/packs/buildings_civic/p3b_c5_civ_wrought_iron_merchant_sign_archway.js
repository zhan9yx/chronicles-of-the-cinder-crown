/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_wrought_iron_merchant_sign_archway.js
 * Unified Single Gold-Standard Adapter for `c5_civ_wrought_iron_merchant_sign_archway`.
 *
 * Delegates visual geometry construction directly to the upgraded gold-standard sculptor
 * in `la04_wrought_iron_merchant_sign_archway.js` (`0.0625m`, 0 `matte_voxel`, 0 undeclared
 * material keys, wide >= 3.5m unobstructed street carriageway, articulated
 * `archway_guild_crest_sign` & `archway_herald_clock_hand`, frozen 10-field `frontageSpec`)
 * so default runtime and `{ layout }` RoomKit dispatch share one identical mastercraft implementation.
 */

import {
  entryId,
  facadePlan,
  interiorMeta,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  roomKit,
  frontageSpec,
  moduleMeta,
  spec,
  build as buildUnifiedGold,
} from './la04_wrought_iron_merchant_sign_archway.js';

export {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  roomKit,
  frontageSpec,
  moduleMeta,
};

export function build(...args) {
  return buildUnifiedGold(...args);
}

export const buildVisual = build;
export default build;
