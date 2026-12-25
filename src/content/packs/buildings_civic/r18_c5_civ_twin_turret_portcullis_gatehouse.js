/**
 * @file src/content/packs/buildings_civic/r18_c5_civ_twin_turret_portcullis_gatehouse.js
 * Unified Single Gold Version Delegation Adapter (Batch L2-Arch #9):
 * Delegates cleanly to `la04_twin_turret_portcullis_gatehouse.js` so default runtime,
 * `{ layout }` RoomKit dispatch, strict GLB bake, and quality probes produce the exact
 * same museum-grade twin-turret portcullis gatehouse with zero `matte_voxel` and zero drift.
 */

export {
  entryId,
  spec,
  moduleMeta,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  interactionSockets,
  atomicSpec,
  frontageSpec,
  kineticParts,
  fluidContainers,
  roomKit,
  build,
  buildVisual,
} from './la04_twin_turret_portcullis_gatehouse.js';
