/**
 * @file src/content/packs/settlement_layouts/p4s2_twin_tower_barbican_gatehouse.js
 * Unified Single Gold Version delegator for `c1_settle_landmark_twin_tower_barbican_gatehouse`.
 * Delegates all geometry, canonical semantic materials, 4 separable kinetic submeshes
 * (`barbican_gate_leaf`, `west_winch_gear`, `east_winch_gear`, `barbican_watch_sign`),
 * dry closed-shell guardhouse water trough (`fluidContainers` + `fluidSources`), reconciled
 * `la12 + p4s2` socket union, `storageProfile` (`slots: 12`), `roomKit`, and 10-field
 * `frontageSpec` to `./la12_twin_tower_barbican_gatehouse.js`.
 */

import la12Default, {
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
} from './la12_twin_tower_barbican_gatehouse.js';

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

export default la12Default;
