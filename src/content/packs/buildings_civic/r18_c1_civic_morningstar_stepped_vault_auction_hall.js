/**
 * @file src/content/packs/buildings_civic/r18_c1_civic_morningstar_stepped_vault_auction_hall.js
 * Unified single gold-version adapter for `c1_civic_morningstar_stepped_vault_auction_hall`
 * (晨星阶梯拱顶拍卖厅), delegating directly to the upgraded `0.0625m` craft implementation in
 * `la02_morningstar_auction_hall.js` so default runtime, catalog GLB bake, and RoomKit layout
 * dispatch render the exact same landmark with zero `matte_voxel` and live kinetic submeshes.
 */

export {
  entryId,
  facadePlan,
  spec,
  moduleMeta,
  frontageSpec,
  interiorMeta,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  roomKit,
  build,
  buildVisual,
} from './la02_morningstar_auction_hall.js';
