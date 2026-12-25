/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_lantern_gala_tavern.js
 * Unified Single Gold Version delegator for `c9_blp_lantern_gala_tavern`.
 * Delegates all 0.0625m geometry, canonical semantic materials, inset walkable 25-step
 * even-aligned oak staircase, 4-vox clear warm gala lanterns with grounded chains, octagonal
 * lantern cupola, separable kinetic oscillating lantern signboard (`gala_tavern_lantern_sign`),
 * reconciled 7-socket / 7-port union (`storageProfile.slots === 12`), `roomKit`, and frozen
 * 10-field `frontageSpec` to `./la01_lantern_gala_tavern.js`.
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
} from './la01_lantern_gala_tavern.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
};

export default la01Default;
