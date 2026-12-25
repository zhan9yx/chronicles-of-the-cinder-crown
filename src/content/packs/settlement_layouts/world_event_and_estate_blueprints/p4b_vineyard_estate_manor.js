/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_vineyard_estate_manor.js
 * Unified Single Gold Version delegator for `c9_blp_vineyard_estate_manor`.
 * Delegates all geometry, canonical semantic materials, dry winepress & catch-basin
 * vessels, even-aligned 27-step L-staircase, reconciled 6-socket/6-port union
 * (`storageProfile` slots: 12), `roomKit`, and frozen 10-field `frontageSpec` to
 * `./la01_vineyard_estate_manor.js`.
 */

import la01Default, {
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
} from './la01_vineyard_estate_manor.js';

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

export default la01Default;
