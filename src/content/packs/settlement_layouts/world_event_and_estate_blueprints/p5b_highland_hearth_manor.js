/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p5b_highland_hearth_manor.js
 * Unified Single Gold Version delegator for `c9_blp_highland_hearth_manor`.
 * Delegates all geometry, canonical semantic materials, separable kinetic submeshes
 * (`manor_door_left`, `manor_door_right`, `hearth_wind_vane`, `hearth_porch_bell`),
 * reconciled 9-socket union (`la08 + p5b`), `storageProfile` (`slots: 20`), `roomKit`,
 * and 10-field `frontageSpec` to `./la08_highland_manor.js`.
 */

import la08Default, {
  id,
  entryId,
  ASSET_ID,
  ASSET_META,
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
} from './la08_highland_manor.js';

export {
  id,
  entryId,
  ASSET_ID,
  ASSET_META,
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

export default la08Default;
