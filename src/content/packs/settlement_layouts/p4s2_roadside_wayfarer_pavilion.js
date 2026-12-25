/**
 * @file src/content/packs/settlement_layouts/p4s2_roadside_wayfarer_pavilion.js
 * Unified Single Gold Version delegator for `c1_settle_landmark_roadside_wayfarer_pavilion`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`wayfarer_notice_shutter`, `wayfarer_road_lantern`), dry closed-shell horse watering
 * trough (`fluidContainers` + `fluidSources`), reconciled `la12 + p4s2` socket union,
 * `storageProfile` (`slots: 12`), `roomKit`, and 10-field `frontageSpec` to
 * `./la12_roadside_wayfarer_pavilion.js`.
 */

import la12Default, {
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
} from './la12_roadside_wayfarer_pavilion.js';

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

export default la12Default;
