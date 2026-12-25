/**
 * @file src/content/packs/buildings_civic/r18_c5_civ_masonry_sewer_sluice_gate_vault.js
 * Unified Single Gold-Standard Adapter for `c5_civ_masonry_sewer_sluice_gate_vault`.
 *
 * Delegates visual geometry construction directly to the upgraded gold-standard sculptor
 * in `la04_masonry_sewer_sluice_gate_vault.js` (`0.0625m`, 0 `matte_voxel`, 0 undeclared
 * material keys, strictly dry closed-shell culvert channel with `fluidContainers`/`fluidSources`,
 * articulated `sluice_iron_grate` & `sluice_winch_wheel`, frozen 10-field `frontageSpec`) so
 * default runtime and `{ layout }` RoomKit dispatch share one identical mastercraft implementation.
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
} from './la04_masonry_sewer_sluice_gate_vault.js';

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
export default build;
