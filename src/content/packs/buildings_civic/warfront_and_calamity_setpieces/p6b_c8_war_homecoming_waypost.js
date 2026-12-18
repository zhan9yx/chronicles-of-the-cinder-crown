/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p6b_c8_war_homecoming_waypost.js
 * Pack: pack_c8_warfront_and_calamity_setpieces
 * Standalone hard-surface micro-voxel prop:
 * `c8_war_homecoming_waypost` (归乡路标灯柱 / Homecoming Waypost).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: dressed bluestone kerb & stepped limestone signpost pedestal
 *  - timber: tall chamfered oak signpost shaft, sheltered notice box, four directional arrow boards
 *  - forged_metal: base iron collar, scroll lantern bracket, lantern guard bars
 *  - brass: post cap finial, windproof lantern crown & base
 *  - fabric / thatch: pinned linen reunion tallies, crimson peace ribbons, golden wheat-ear wreath
 *  - tile: glazed terracotta traveler's water jug resting at the base
 *  - emissive_glow: warm-amber windproof waypost lantern hanging from the iron scroll bracket
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_homecoming_waypost';

const VS = 0.016; // 1.6cm micro-voxel -> ~1.54m x 2.38m x 1.44m homecoming road waypost
const GRID_W = 118;
const GRID_H = 150;
const GRID_D = 114;
const CX = 56;
const CZ = 56;

export const spec = Object.freeze({
  id: entryId,
  name: '归乡路标灯柱',
  nameEn: 'Homecoming Waypost',
  category: 'prop',
  subCategory: 'warfront_civic_waypost',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'timber',
    'forged_metal',
    'brass',
    'fabric',
    'thatch',
    'tile',
    'emissive_glow',
  ]),
  tags: Object.freeze(['warfront', 'homecoming', 'waypost', 'notice_board', 'road_lantern']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'warfront_civic_waypost',
  functionalSlotType: 'warfront_waypost',
  socketRole: 'read_reunion_notices',
  actionId: 'inspect_homecoming_waypost',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_waypost_notice',
      role: 'read_reunion_notices',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_homecoming_waypost',
      kind: 'clue',
      socket: 'sock_waypost_notice',
      at: Object.freeze([0, 1.05, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'waypost_road_lantern',
      kind: 'light',
      socket: 'sock_waypost_notice',
      at: Object.freeze([0.42, 1.54, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const darkFlagstone = paint('ashlar', 0x3b404a);
  const blueStone = paint('ashlar', 0x5c6678);
  const warmLimestone = paint('ashlar', 0xd1c7b2);
  const darkOak = paint('timber', 0x452d1d);
  const weatheredElm = paint('timber', 0x6b4b32);
  const warmFir = paint('timber', 0x8a5e3b);
  const pinePlank = paint('timber', 0xb88954);
  const signGreen = paint('timber', 0x36664a);
  const chalkWhite = paint('plaster', 0xede8dc);
  const dampLinen = paint('silk', 0xdcd3bf);
  const crimsonRibbon = paint('silk', 0xa6332e);
  const wheatBundle = paint('thatch', 0xd9b35b);
  const forgedIron = paint('metal', 0x282d36);
  const agedBronze = paint('metal', 0x8f6b33);
  const chasedBrass = paint('metal', 0xdba844);
  const clayJug = paint('tile', 0xa8583b);

  // =========================================================================
  // 1. GROUNDED BLUESTONE KERB, PEDESTAL & MAIN OAK SIGNPOST SHAFT (y = 0..149)
  // =========================================================================
  g.box(16, 0, 18, 102, 8, 96, darkFlagstone, 'ashlar');
  g.box(CX - 16, 8, CZ - 16, CX + 16, 22, CZ + 16, blueStone, 'ashlar');
  g.box(CX - 13, 22, CZ - 13, CX + 13, 27, CZ + 13, warmLimestone, 'ashlar');

  // Tall chamfered oak main signpost shaft with forged-iron base collar & brass finial
  g.box(CX - 6, 27, CZ - 6, CX + 6, 33, CZ + 6, forgedIron, 'forged_metal');
  g.box(CX - 5, 27, CZ - 5, CX + 5, 142, CZ + 5, darkOak, 'timber');
  g.box(CX - 7, 140, CZ - 7, CX + 7, 145, CZ + 7, chasedBrass, 'brass');
  lathe(g, CX, CZ, [[145, 5], [148, 2], [149, 1]], agedBronze, 'brass');

  // =========================================================================
  // 2. SHELTERED FAMILY-REUNION NOTICE BOX & PINNED SAFE-ARRIVAL TALLIES
  // =========================================================================
  g.box(CX - 18, 52, CZ + 5, CX + 18, 82, CZ + 14, warmFir, 'timber');
  g.box(CX - 15, 55, CZ + 14, CX + 15, 78, CZ + 15, pinePlank, 'timber');
  for (let dz = 0; dz <= 12; dz += 1) {
    const ry = 85 - Math.floor(dz * 0.35);
    g.box(CX - 21, ry, CZ + 4 + dz, CX + 21, ry + 3, CZ + 4 + dz, darkOak, 'timber');
  }
  for (const tx of [-11, -4, 3, 10]) {
    g.box(CX + tx, 64, CZ + 15, CX + tx + 3, 75, CZ + 17, dampLinen, 'fabric');
    g.box(
      CX + tx,
      56,
      CZ + 15,
      CX + tx + 3,
      62,
      CZ + 17,
      tx % 2 === 0 ? crimsonRibbon : wheatBundle,
      tx % 2 === 0 ? 'fabric' : 'thatch',
    );
  }

  // =========================================================================
  // 3. FOUR DIRECTIONAL WOODEN ARROW BOARDS & HOMECOMING WREATH
  // =========================================================================
  // +X board (forest-green ferry sign)
  g.box(CX + 5, 118, CZ - 3, CX + 44, 129, CZ + 3, signGreen, 'timber');
  for (let k = 0; k < 6; k += 1) {
    g.box(CX + 45 + k, 118 + k, CZ - 2, CX + 45 + k, 129 - k, CZ + 2, signGreen, 'timber');
  }
  g.box(CX + 10, 122, CZ + 3, CX + 38, 125, CZ + 4, chalkWhite, 'plaster');

  // -X board (warm pine tea-stall sign)
  g.box(CX - 42, 106, CZ - 3, CX - 5, 117, CZ + 3, pinePlank, 'timber');
  for (let k = 0; k < 6; k += 1) {
    g.box(CX - 43 - k, 106 + k, CZ - 2, CX - 43 - k, 117 - k, CZ + 2, pinePlank, 'timber');
  }
  g.box(CX - 36, 110, CZ + 3, CX - 10, 113, CZ + 4, darkOak, 'timber');

  // +Z board (warm cream village-gate sign)
  g.box(CX - 3, 126, CZ + 5, CX + 3, 136, CZ + 41, chalkWhite, 'plaster');
  for (let k = 0; k < 5; k += 1) {
    g.box(CX - 2, 126 + k, CZ + 42 + k, CX + 2, 136 - k, CZ + 42 + k, chalkWhite, 'plaster');
  }

  // -Z board (weathered elm granary-road sign)
  g.box(CX - 3, 96, CZ - 38, CX + 3, 106, CZ - 5, weatheredElm, 'timber');

  // Woven golden wheat-ear & crimson-ribbon homecoming wreath on front of post
  for (let i = 0; i < 16; i += 1) {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = ((i + 1) / 16) * Math.PI * 2;
    strand(
      g,
      [
        [CX + Math.round(9 * Math.cos(a0)), 96 + Math.round(9 * Math.sin(a0)), CZ + 6],
        [CX + Math.round(9 * Math.cos(a1)), 96 + Math.round(9 * Math.sin(a1)), CZ + 6],
      ],
      i % 4 === 0 ? crimsonRibbon : wheatBundle,
      1,
      i % 4 === 0 ? 'fabric' : 'thatch',
    );
  }

  // =========================================================================
  // 4. FORGED-IRON SCROLL BRACKET, WINDPROOF LANTERN & TRAVELER'S WATER JUG
  // =========================================================================
  strand(g, [[CX + 5, 112, CZ], [CX + 26, 112, CZ], [CX + 26, 104, CZ]], forgedIron, 1.3, 'forged_metal');
  strand(g, [[CX + 5, 103, CZ], [CX + 18, 112, CZ]], forgedIron, 1.2, 'forged_metal');
  g.box(CX + 22, 101, CZ - 4, CX + 30, 104, CZ + 4, chasedBrass, 'brass');
  g.box(CX + 23, 92, CZ - 3, CX + 29, 101, CZ + 3, 0xffbe45, 'emissive_glow');
  g.box(CX + 22, 89, CZ - 4, CX + 30, 92, CZ + 4, agedBronze, 'brass');

  // Resting terracotta water jug & timber stool on base kerb beside the signpost
  lathe(g, CX + 28, CZ + 18, [[8, 6], [16, 8], [23, 5], [27, 4]], clayJug, 'tile');
  g.box(CX - 34, 8, CZ + 14, CX - 20, 17, CZ + 28, weatheredElm, 'timber');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;
