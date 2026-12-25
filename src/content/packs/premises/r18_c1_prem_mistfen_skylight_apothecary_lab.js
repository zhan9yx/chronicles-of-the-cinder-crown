/**
 * @file src/content/packs/premises/r18_c1_prem_mistfen_skylight_apothecary_lab.js
 * Unified Single Gold Version delegator for `c1_prem_mistfen_skylight_apothecary_lab`.
 * Delegates all geometry, canonical semantic materials, separable kinetic conservatory skylight
 * vent (`apothecary_skylight_vent`) & mortar-and-pestle hanging signboard (`apothecary_swing_sign`),
 * reconciled 3-socket/5-port union (`la09 + r18`), `roomKit`, dry `fluidContainers`,
 * and 10-field `frontageSpec` to `./la09_mistfen_apothecary.js`.
 */

import la09Default, {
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
  build,
  buildVisual,
} from './la09_mistfen_apothecary.js';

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
  build,
  buildVisual,
};

export default la09Default;
