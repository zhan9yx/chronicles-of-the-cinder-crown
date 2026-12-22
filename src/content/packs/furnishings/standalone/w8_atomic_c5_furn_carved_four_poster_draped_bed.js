/**
 * @file src/content/packs/furnishings/standalone/w8_atomic_c5_furn_carved_four_poster_draped_bed.js
 * Wave S2W8D-AN01 standalone atomic furnishing:
 * `c5_furn_carved_four_poster_draped_bed` (四柱雕花天鹅绒垂幔双人暖床配床尾箱).
 *
 * Grand double walnut four-poster bed featuring a full emerald velvet tester canopy dome,
 * deep scalloped pelmet drapes, tiered rosette headboard, brocade bed runner, AND a
 * distinct carved foot-of-bed blanket storage trunk with leather straps and brass clasp.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c5_furn_carved_four_poster_draped_bed';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'fabric', 'silk', 'brass', 'iron', 'leather']);

const BASE_VOXEL_SIZE = 0.024;
const DIM_X = 72;
const DIM_Y = 98;
const DIM_Z = 106;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bed_rest_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.04, y: 0, z: -0.18 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: -0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.18, y: 0, z: -0.18 }) }),
  }),
  Object.freeze({
    id: 'foot_trunk_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.28, z: 0.98 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.68 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bed_rest',
      kind: 'rest',
      socket: 'bed_rest_socket',
      at: Object.freeze([0, 0.34, -0.18]),
    }),
    Object.freeze({
      id: 'foot_trunk_storage',
      kind: 'storage',
      socket: 'foot_trunk_socket',
      at: Object.freeze([0, 0.28, 0.98]),
      accepts: Object.freeze(['garment', 'linen']),
      slots: 6,
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '四柱雕花天鹅绒垂幔双人暖床配床尾箱',
  nameEn: 'Carved Four-Poster Draped Bed with Foot Trunk',
  category: 'furnishing',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'bed', 'canopy', 'storage', 'trunk', 'atomic', 'velvet']),
});

function boxClamped(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    walnutDark: 0x3e2618,
    walnutMid: 0x5c3a25,
    walnutCarved: 0x734a30,
    velvetEmerald: 0x215946,
    velvetDeep: 0x153b2e,
    velvetLight: 0x2f755d,
    creamLinen: 0xebe2cc,
    creamShade: 0xd4c8b0,
    goldBrocade: 0xd9a848,
    goldBright: 0xf0c96f,
    ironDark: 0x353b44,
    leatherDark: 0x5a3220,
    leatherStrap: 0x7a462c,
  };

  // 1. Four fluted walnut four-poster pedestals & columns (z = 4..78; space reserved at z = 80..103 for trunk)
  const posts = [
    [5, 5],
    [66, 5],
    [5, 76],
    [66, 76],
  ];
  for (const [px, pz] of posts) {
    // Stepped pedestal base grounded at y = 0
    boxClamped(g, px - 4, 0, pz - 4, px + 4, 8, pz + 4, P.walnutDark, 'timber');
    boxClamped(g, px - 3, 9, pz - 3, px + 3, 11, pz + 3, P.walnutMid, 'timber');
    // Fluted column
    boxClamped(g, px - 2, 12, pz - 2, px + 2, 82, pz + 2, P.walnutDark, 'timber');
    boxClamped(g, px - 3, 28, pz - 3, px + 3, 30, pz + 3, P.goldBrocade, 'brass');
    boxClamped(g, px - 3, 56, pz - 3, px + 3, 58, pz + 3, P.goldBrocade, 'brass');
    // Crowned gilt finial
    boxClamped(g, px - 2, 83, pz - 2, px + 2, 88, pz + 2, P.goldBrocade, 'brass');
    boxClamped(g, px - 1, 89, pz - 1, px + 1, 93, pz + 1, P.goldBright, 'brass');
  }

  // 2. Bedstead rails, tiered rosette headboard (-Z) & footboard
  boxClamped(g, 6, 11, 6, 65, 20, 75, P.walnutMid, 'timber');
  boxClamped(g, 8, 12, 8, 63, 19, 73, P.walnutDark, 'timber');
  // Tiered stepped walnut headboard
  boxClamped(g, 7, 20, 4, 64, 48, 8, P.walnutMid, 'timber');
  boxClamped(g, 13, 49, 4, 58, 55, 7, P.walnutDark, 'timber');
  boxClamped(g, 21, 56, 4, 50, 61, 7, P.walnutCarved, 'timber');
  // Central gilded rosette medallion on headboard
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2) {
        boxClamped(g, 35.5 + dx, 36 + dy, 8, 35.5 + dx, 36 + dy, 9, d <= 2.6 ? P.goldBright : P.goldBrocade, 'brass');
      }
    }
  }
  // Low walnut footboard
  boxClamped(g, 7, 20, 74, 64, 31, 78, P.walnutMid, 'timber');
  boxClamped(g, 11, 22, 78, 60, 29, 79, P.walnutCarved, 'timber');

  // 3. Quilted double mattress, dual pillows & emerald velvet coverlet + brocade runner
  boxClamped(g, 9, 20, 9, 62, 27, 73, P.creamLinen, 'fabric');
  boxClamped(g, 9, 20, 9, 62, 21, 73, P.creamShade, 'fabric');
  // Dual plump pillows
  boxClamped(g, 11, 28, 11, 33, 33, 23, P.creamLinen, 'fabric');
  boxClamped(g, 38, 28, 11, 60, 33, 23, P.creamLinen, 'fabric');
  // Emerald velvet warm duvet
  for (let z = 25; z <= 73; z += 1) {
    for (let x = 9; x <= 62; x += 1) {
      const ridge = (x % 6 === 0) ? 1 : 0;
      const col = z < 28 ? P.velvetLight : ridge ? P.velvetDeep : P.velvetEmerald;
      boxClamped(g, x, 28, z, x, 30 + ridge, z, col, 'fabric');
    }
  }
  // Gold brocade bed runner across lower foot of bed
  boxClamped(g, 8, 31, 56, 63, 32, 66, P.goldBrocade, 'silk');
  boxClamped(g, 8, 27, 56, 9, 31, 66, P.goldBright, 'silk');
  boxClamped(g, 62, 27, 56, 63, 31, 66, P.goldBright, 'silk');

  // 4. Full emerald velvet tester canopy dome + scalloped pelmet valance + corner drapes
  boxClamped(g, 4, 80, 4, 67, 84, 77, P.walnutDark, 'timber');
  // Pitched velvet tester dome above frame (y = 85..92)
  for (let step = 0; step < 8; step += 1) {
    const pad = step * 3;
    const col = step % 2 === 0 ? P.velvetEmerald : P.velvetLight;
    boxClamped(g, 6 + pad, 85 + step, 6 + pad, 65 - pad, 85 + step, 75 - pad, col, 'fabric');
  }
  // Deep pelmet valance around all four sides
  for (let x = 6; x <= 65; x += 1) {
    const drop = 7 + ((Math.floor(x / 6) % 2 === 0) ? 2 : 0);
    boxClamped(g, x, 80 - drop, 4, x, 79, 7, P.velvetDeep, 'fabric');
    boxClamped(g, x, 80 - drop, 74, x, 79, 77, P.velvetDeep, 'fabric');
    boxClamped(g, x, 80 - drop, 4, x, 80 - drop, 5, P.goldBright, 'silk');
    boxClamped(g, x, 80 - drop, 76, x, 80 - drop, 77, P.goldBright, 'silk');
  }
  for (let z = 6; z <= 75; z += 1) {
    const drop = 7 + ((Math.floor(z / 6) % 2 === 0) ? 2 : 0);
    boxClamped(g, 4, 80 - drop, z, 7, 79, z, P.velvetDeep, 'fabric');
    boxClamped(g, 64, 80 - drop, z, 67, 79, z, P.velvetDeep, 'fabric');
    boxClamped(g, 4, 80 - drop, z, 5, 80 - drop, z, P.goldBright, 'silk');
    boxClamped(g, 66, 80 - drop, z, 67, 80 - drop, z, P.goldBright, 'silk');
  }

  // Thick gathered velvet corner drapes with gold tassel tiebacks
  const drapeCorners = [
    [6, 7, 1, 1],
    [65, 7, -1, 1],
    [6, 74, 1, -1],
    [65, 74, -1, -1],
  ];
  for (const [cx, cz, dx, dz] of drapeCorners) {
    for (let y = 22; y <= 79; y += 1) {
      const pinch = Math.max(0, 1 - Math.abs(y - 38) / 22);
      const thick = Math.max(3, Math.round(7 - pinch * 3));
      const x0 = dx > 0 ? cx : cx - thick;
      const x1 = dx > 0 ? cx + thick : cx;
      const z0 = dz > 0 ? cz : cz - thick;
      const z1 = dz > 0 ? cz + thick : cz;
      boxClamped(g, x0, y, z0, x1, y, z1, y % 3 === 0 ? P.velvetLight : P.velvetDeep, 'fabric');
      if (y === 38 || y === 39) {
        boxClamped(g, x0 - 1, y, z0 - 1, x1 + 1, y, z1 + 1, P.goldBright, 'silk');
      }
    }
  }

  // 5. Distinct carved foot-of-bed blanket storage trunk grounded at y = 0 (z = 82..102)
  boxClamped(g, 12, 0, 83, 59, 3, 101, P.walnutDark, 'timber'); // plinth base
  boxClamped(g, 13, 4, 84, 58, 18, 100, P.walnutMid, 'timber'); // trunk body
  // Carved front relief panels
  boxClamped(g, 17, 7, 100, 32, 15, 101, P.walnutCarved, 'timber');
  boxClamped(g, 39, 7, 100, 54, 15, 101, P.walnutCarved, 'timber');
  // Domed hinged trunk lid
  boxClamped(g, 12, 19, 83, 59, 21, 101, P.walnutDark, 'timber');
  boxClamped(g, 14, 22, 85, 57, 23, 99, P.walnutCarved, 'timber');
  // Leather reinforcement straps + iron corner brackets
  for (const sx of [20, 51]) {
    boxClamped(g, sx - 1, 4, 83, sx + 1, 23, 101, P.leatherStrap, 'leather');
  }
  boxClamped(g, 12, 4, 83, 14, 20, 85, P.ironDark, 'iron');
  boxClamped(g, 57, 4, 83, 59, 20, 85, P.ironDark, 'iron');
  boxClamped(g, 12, 4, 99, 14, 20, 101, P.ironDark, 'iron');
  boxClamped(g, 57, 4, 99, 59, 20, 101, P.ironDark, 'iron');
  // 3D brass padlock & hasp on trunk front face
  boxClamped(g, 34, 14, 101, 37, 20, 102, P.goldBrocade, 'brass');
  boxClamped(g, 35, 12, 102, 36, 15, 103, P.goldBright, 'brass');

  return g;
}

export function build(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lodLevel = Math.max(0, Number(opts.lodLevel ?? opts.lod ?? 0) || 0);
  const g = buildGrid();
  opts.inspectGrid?.(g, 'root');
  const meshed = g.meshWithBakedAO({ lodStep: lodLevel >= 1 ? 2 : 1 });
  const stats = {
    ...meshed.stats,
    vertexCount: meshed.stats?.vertexCount ?? 0,
    solidVoxels: meshed.stats?.solidVoxels ?? g.countSolid(),
    voxelSizeMeters: meshed.stats?.voxelSizeMeters ?? (BASE_VOXEL_SIZE * (lodLevel >= 1 ? 2 : 1)),
    drawCalls: meshed.stats?.drawCalls ?? Math.max(1, meshed.buffers?.length ?? 1),
    distinctColorCount: meshed.stats?.distinctColorCount ?? 0,
  };
  return {
    ...meshed,
    id: ITEM_ID,
    entryId: ITEM_ID,
    stats,
    atomicSpec,
    interactionSockets,
    materialKeys: g.materialKeys,
  };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  atomicSpec,
  interactionSockets,
  build,
  buildVisual,
});
