/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p3b_c3_ca_bld_geothermal_malt_brewhouse.js
 * Unified Single Gold Version delegator for `c3_ca_bld_geothermal_malt_brewhouse`.
 * Delegates all geometry, canonical semantic materials, 3 separable kinetic submeshes
 * (`brewhouse_cooling_fan_wheel`, `brewhouse_steam_gauge_needle`, `brewhouse_vent_cowl_spinner`),
 * dry closed-shell copper-rimmed malt-wort cooling trough (`fluidContainers` + `fluidSources`),
 * reconciled `la31 + p3b` socket union, `roomKit`, and 10-field `frontageSpec` to
 * `./la31_ca_bld_geothermal_malt_brewhouse.js`.
 */

import la31Default, {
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
} from './la31_ca_bld_geothermal_malt_brewhouse.js';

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

export default la31Default;
