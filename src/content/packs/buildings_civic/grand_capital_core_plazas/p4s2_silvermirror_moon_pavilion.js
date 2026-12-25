/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_silvermirror_moon_pavilion.js
 * Unified Single Gold Version delegator for `c9_cap_wb_silvermirror_moon_pavilion`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`moon_armillary_finial`, `lakeside_wind_chime`, `pavilion_lattice_gate`), dry closed-shell
 * mirror basins (`fluidContainers` + `fluidSources`, zero static water voxels), reconciled
 * 14-socket union, 24-slot `storageProfile`, `atomicSpec`, `roomKit`, and 10-field
 * `frontageSpec` to `./la05_silvermirror_moon_pavilion.js`.
 */

import la05Default, {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
} from './la05_silvermirror_moon_pavilion.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
};

export default la05Default;
