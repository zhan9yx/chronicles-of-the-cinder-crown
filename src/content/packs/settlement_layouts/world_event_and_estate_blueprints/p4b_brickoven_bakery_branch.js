/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_brickoven_bakery_branch.js
 * Unified Single Gold Version delegator for `c9_blp_brickoven_bakery_branch`.
 * Delegates all geometry, canonical semantic materials, separable kinetic signboard
 * (`bakery_swing_sign`), reconciled 7-socket union (`p4b + la08`), `storageProfile` (`slots: 12`),
 * `roomKit`, and 10-field `frontageSpec` to `./la08_brickoven_bakery.js`.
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
} from './la08_brickoven_bakery.js';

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
