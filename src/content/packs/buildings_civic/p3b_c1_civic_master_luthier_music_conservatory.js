/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_master_luthier_music_conservatory.js
 * Unified Single Gold-Standard Adapter for `c1_civic_master_luthier_music_conservatory`.
 *
 * Delegates visual geometry construction directly to the upgraded gold-standard sculptor
 * in `la02_master_luthier_music_conservatory.js` (`0.0625m`, 0 `matte_voxel`, 0 undeclared
 * material keys, real articulated kinetic submeshes, frozen `frontageSpec`) so default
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
} from './la02_master_luthier_music_conservatory.js';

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
