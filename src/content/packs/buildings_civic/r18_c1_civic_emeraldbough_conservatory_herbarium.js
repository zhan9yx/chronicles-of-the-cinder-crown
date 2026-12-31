/**
 * @file src/content/packs/buildings_civic/r18_c1_civic_emeraldbough_conservatory_herbarium.js
 * Unified Single Gold Version Delegation Adapter (Batch L2-Arch #9):
 * Delegates cleanly to `la02_emeraldbough_conservatory_herbarium.js` so default runtime,
 * `{ layout }` RoomKit dispatch, strict GLB bake, and quality probes produce the exact
 * same museum-grade conservatory with zero `matte_voxel` and zero drift.
 */

export {
  entryId,
  spec,
  moduleMeta,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
  furnishingMeta,
  interactionSockets,
  atomicSpec,
  frontageSpec,
  kineticParts,
  fluidContainers,
  roomKit,
  build,
  buildVisual,
} from './la02_emeraldbough_conservatory_herbarium.js';
