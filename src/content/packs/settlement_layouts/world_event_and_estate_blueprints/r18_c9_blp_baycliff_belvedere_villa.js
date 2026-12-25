/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/r18_c9_blp_baycliff_belvedere_villa.js
 * Unified Single Gold Version delegator for `c9_blp_baycliff_belvedere_villa`.
 * Delegates all 0.0625m geometry, canonical semantic materials, 2-arg `_buildRoomKitBase` LOD1
 * downsampling, strictly dry closed-shell coastal fountain basin (`fluidContainers` + `fluidSources`,
 * ZERO static water voxels), 2 separable kinetic submeshes (`belvedere_villa_iron_gate`,
 * `belvedere_villa_weathervane`), reconciled 4-socket / 4-port union with `AtomicSpec` part
 * symmetry, `roomKit`, and frozen 10-field `frontageSpec` to `./la08_baycliff_villa.js`.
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
} from './la08_baycliff_villa.js';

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
