/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_whitebirch_spring_villa.js
 * Unified Single Gold Version delegator for `c9_blp_whitebirch_spring_villa`.
 * Delegates all geometry, canonical semantic materials, 3 dry closed-shell terraced
 * mountain-spring riverstone basins (`fluidContainers` + `fluidSources`), reconciled
 * 6-socket union (`la08 + p4b`), `storageProfile` (`slots: 12`), `roomKit`, and
 * 10-field `frontageSpec` to `./la08_whitebirch_villa.js`.
 */

import la08Default, {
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
} from './la08_whitebirch_villa.js';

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

export default la08Default;
