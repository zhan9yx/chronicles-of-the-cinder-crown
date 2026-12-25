/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_copper_eave_municipal_bulletin_kiosk.js
 * Unified Single Gold-Standard Adapter for `c5_civ_copper_eave_municipal_bulletin_kiosk`.
 *
 * Delegates visual geometry construction directly to the upgraded gold-standard sculptor
 * in `la04_copper_eave_municipal_bulletin_kiosk.js` (`0.0625m`, 0 `matte_voxel`, 0 undeclared
 * material keys, rich micro-voxel parchment notices & wax seals, articulated crowning
 * `kiosk_cupola_weathervane`, frozen 10-field `frontageSpec`) so default runtime and
 * `{ layout }` RoomKit dispatch share one identical mastercraft implementation.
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
} from './la04_copper_eave_municipal_bulletin_kiosk.js';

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
