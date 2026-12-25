/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_griffin_basin_fountain_plaza_pavilion.js
 * Unified Single Gold-Standard Adapter for `c5_civ_griffin_basin_fountain_plaza_pavilion`.
 *
 * Delegates visual geometry construction directly to the upgraded gold-standard sculptor
 * in `la04_griffin_basin_fountain_plaza_pavilion.js` (`0.0625m`, 0 `matte_voxel`, 0 undeclared
 * material keys, strictly dry closed-shell basins with `fluidContainers`/`fluidSources`, real
 * articulated kinetic submeshes, frozen `frontageSpec`) so default runtime and `{ layout }`
 * RoomKit dispatch share one identical mastercraft implementation.
 */

import {
  entryId,
  facadePlan,
  interiorMeta,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  roomKit,
  frontageSpec,
  moduleMeta,
  spec,
  build as buildUnifiedGold,
} from './la04_griffin_basin_fountain_plaza_pavilion.js';

export {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  roomKit,
  frontageSpec,
  moduleMeta,
};

export function build(...args) {
  return buildUnifiedGold(...args);
}

export const buildVisual = build;
