/**
 * @file src/content/packs/buildings_civic/r18_c1_civic_astral_orrery_alchemical_spire.js
 * Unified Single Gold-Standard Adapter for `c1_civic_astral_orrery_alchemical_spire`.
 *
 * Delegates visual geometry construction directly to the upgraded gold-standard sculptor
 * in `la02_astral_orrery_alchemical_spire.js` (`0.0625m`, 0 `matte_voxel`, 0 undeclared
 * material keys, articulated `orrery_spire_brass_ring` & `orrery_spire_dome_shutter`,
 * frozen 10-field `frontageSpec`) so default runtime and `{ layout }` RoomKit dispatch
 * share one identical mastercraft implementation.
 */

import {
  entryId,
  facadePlan,
  interiorMeta,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  clothParts,
  roomKit,
  frontageSpec,
  moduleMeta,
  spec,
  build as buildUnifiedGold,
} from './la02_astral_orrery_alchemical_spire.js';

export {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  clothParts,
  roomKit,
  frontageSpec,
  moduleMeta,
};

export function build(...args) {
  return buildUnifiedGold(...args);
}

export const buildVisual = build;
export default build;
