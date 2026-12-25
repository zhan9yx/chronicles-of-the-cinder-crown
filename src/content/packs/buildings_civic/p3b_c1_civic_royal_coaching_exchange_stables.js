/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_royal_coaching_exchange_stables.js
 * Unified Single Gold-Standard Adapter for `c1_civic_royal_coaching_exchange_stables`.
 *
 * Delegates visual geometry construction directly to the upgraded gold-standard sculptor
 * in `la04_royal_coaching_exchange_stables.js` (`0.0625m`, 0 `matte_voxel`, 0 undeclared
 * material keys, real articulated kinetic submesh, frozen `frontageSpec`) so default
 * runtime and `{ layout }` RoomKit dispatch share one identical mastercraft implementation.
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
} from './la04_royal_coaching_exchange_stables.js';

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
