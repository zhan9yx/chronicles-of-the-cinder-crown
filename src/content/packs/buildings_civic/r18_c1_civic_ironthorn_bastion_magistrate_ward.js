/**
 * @file src/content/packs/buildings_civic/r18_c1_civic_ironthorn_bastion_magistrate_ward.js
 * Unified Single Gold Version Delegation Adapter (Batch L2-Arch #9):
 * Delegates cleanly to `la04_ironthorn_bastion_magistrate_ward.js` so default runtime,
 * `{ layout }` RoomKit dispatch, strict GLB bake, and quality probes produce the exact
 * same museum-grade bastion magistrate ward with zero `matte_voxel` and zero drift.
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
} from './la04_ironthorn_bastion_magistrate_ward.js';
