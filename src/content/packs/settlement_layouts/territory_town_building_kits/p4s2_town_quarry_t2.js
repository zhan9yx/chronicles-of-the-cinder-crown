/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_quarry_t2.js
 * Unified Single Gold Version delegator for `c7_town_quarry_t2`.
 * Delegates all geometry, canonical semantic materials, dry closed-shell stone quench trough
 * (`fluidContainers` + `fluidSources`, 0 baked water voxels), 4 separable kinetic submeshes
 * (`crane_jib_boom`, `hoist_winch_drum`, `workshop_portal_door`, `quarry_wind_pennant`),
 * reconciled 8-socket union (`la17 + p4s2`), `roomKit`, and 10-field `frontageSpec`
 * to `./la17_town_quarry_t2.js`.
 */

import la17Default, {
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
} from './la17_town_quarry_t2.js';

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

export default la17Default;
