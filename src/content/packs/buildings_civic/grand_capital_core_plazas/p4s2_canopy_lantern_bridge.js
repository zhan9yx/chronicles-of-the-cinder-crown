/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_canopy_lantern_bridge.js
 * Unified Single Gold Version delegator for `c9_cap_wb_canopy_lantern_bridge`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`lantern_chime_west`, `lantern_chime_east`), zero-occlusion 12-pane glazing, anchored
 * 4-banner clothParts, reconciled socket/port union, roomKit, and 10-field `frontageSpec`
 * to `./la05_canopy_lantern_bridge.js`.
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
  build,
  buildVisual,
} from './la05_canopy_lantern_bridge.js';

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
  build,
  buildVisual,
};

export default la05Default;
