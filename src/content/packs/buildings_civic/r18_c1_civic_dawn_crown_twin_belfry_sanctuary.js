/**
 * @file src/content/packs/buildings_civic/r18_c1_civic_dawn_crown_twin_belfry_sanctuary.js
 * Unified Single Gold Version Delegation Adapter (Batch L2-Arch #9):
 * Delegates cleanly to `la02_dawn_crown_twin_belfry_sanctuary.js` so default runtime,
 * `{ layout }` RoomKit dispatch, strict GLB bake, and quality probes produce the exact
 * same museum-grade building with zero `matte_voxel` and zero drift.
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
} from './la02_dawn_crown_twin_belfry_sanctuary.js';
