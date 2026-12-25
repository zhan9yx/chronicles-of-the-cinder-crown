/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_civic_well_pavilion.js
 * Unified Single Gold Version delegator for `c7_town_civic_well_pavilion`.
 * Delegates all geometry, canonical semantic materials, strictly dry closed-shell octagonal granite
 * well shaft & east horse-watering trough (`fluidContainers` + `fluidSources`, ZERO static water voxels),
 * 2 separable kinetic submeshes (`well_windlass_drum`, `well_weathervane_spire`), reconciled 7-socket
 * union (`storageProfile.slots === 4`), `roomKit`, and frozen 10-field `frontageSpec` to
 * `./la18_town_civic_well_pavilion.js`.
 */

import la18Default, {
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
} from './la18_town_civic_well_pavilion.js';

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

export default la18Default;
