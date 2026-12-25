/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_dc_vaulted_grain_arcade.js
 * Unified Single Gold Version delegator for `c9_cap_dc_vaulted_grain_arcade`.
 * Delegates all geometry, canonical semantic materials, 2 separable kinetic submeshes
 * (`grain_weighing_scale`, `grain_hoist_pulley`), zero-occlusion 24-pane glazing, anchored
 * 6-banner clothParts, reconciled socket/port union, roomKit, and 10-field `frontageSpec`
 * to `./la05_vaulted_grain_arcade.js`.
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
} from './la05_vaulted_grain_arcade.js';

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
