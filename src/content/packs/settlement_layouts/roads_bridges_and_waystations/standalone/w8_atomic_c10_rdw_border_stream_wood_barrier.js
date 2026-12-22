/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/standalone/w8_atomic_c10_rdw_border_stream_wood_barrier.js
 * Wave S2W8D-AN06 standalone atomic prop:
 * `c10_rdw_border_stream_wood_barrier` (界溪木栅栏障).
 *
 * Rustic timber border stream barrier with mossy river-stone footing pads, heavy
 * mortised posts, diagonal cross-braces, hinged drop-bar with stone counterweight,
 * iron corner brackets, and a weathered mile marker sign.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c10_rdw_border_stream_wood_barrier';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'endgrain', 'iron', 'brass', 'stone', 'foliage']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 112;
const DIM_Y = 76;
const DIM_Z = 48;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'barrier_pivot_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.76, y: 0, z: 0.68 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.76, y: 0.9, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.76, y: 0, z: 0.82 }) }),
  }),
  Object.freeze({
    id: 'mile_marker_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.76, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.76, y: 1.14, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.76, y: 0, z: 0.86 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'barrier_dropbar_control',
      kind: 'control',
      socket: 'barrier_pivot_socket',
      at: Object.freeze([-0.76, 0.9, 0]),
    }),
    Object.freeze({
      id: 'mile_marker_text',
      kind: 'text',
      socket: 'mile_marker_socket',
      at: Object.freeze([-0.76, 1.14, 0.14]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '界溪木栅栏障',
  nameEn: 'Border Stream Wood Barrier',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['roads_bridges', 'border', 'barrier', 'control', 'text', 'atomic']),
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
    oakDark: 0x453120,
    oakMid: 0x694c34,
    oakWeathered: 0x856a50,
    endgrain: 0x9c8266,
    ironDark: 0x2f343b,
    ironRust: 0x5c3e2c,
    brassBolt: 0xc29a44,
    stoneDark: 0x54595e,
    stoneMid: 0x73797f,
    moss: 0x4c703e,
    signPale: 0xd4c7ad,
  };

  const cz = 24;

  // 1. Two grounded mossy river-stone footing pads + heavy mortised oak posts
  for (const px of [18, 94]) {
    boxClamped(g, px - 9, 0, cz - 9, px + 9, 4, cz + 9, P.stoneDark, 'stone');
    boxClamped(g, px - 7, 5, cz - 7, px + 7, 7, cz + 7, P.stoneMid, 'stone');
    boxClamped(g, px - 9, 4, cz + 7, px - 5, 5, cz + 9, P.moss, 'foliage');
    // Heavy mortised post rising from footing pad
    boxClamped(g, px - 4, 5, cz - 4, px + 4, 60, cz + 4, P.oakDark, 'timber');
    // Sloped chamfered rain cap
    boxClamped(g, px - 5, 61, cz - 5, px + 5, 63, cz + 5, P.oakWeathered, 'timber');
    boxClamped(g, px - 3, 64, cz - 3, px + 3, 65, cz + 3, P.endgrain, 'endgrain');
    // Forged-iron collar straps
    boxClamped(g, px - 5, 16, cz - 5, px + 5, 18, cz + 5, P.ironDark, 'iron');
    boxClamped(g, px - 5, 34, cz - 5, px + 5, 36, cz + 5, P.ironDark, 'iron');
  }

  // 2. Fixed lower guard rail & diagonal cross-braces between posts
  boxClamped(g, 22, 18, cz - 2, 90, 22, cz + 2, P.oakMid, 'timber');
  boxClamped(g, 22, 31, cz - 2, 90, 34, cz + 2, P.oakMid, 'timber');
  // Diagonal cross-braces framing left & right bays
  for (let i = 0; i <= 26; i += 1) {
    const f = i / 26;
    const yUp = Math.round(20 + f * 12);
    const yDn = Math.round(32 - f * 12);
    boxClamped(g, 22 + i, yUp, cz - 1, 24 + i, yUp + 2, cz + 1, P.oakWeathered, 'timber');
    boxClamped(g, 64 + i, yDn, cz - 1, 66 + i, yDn + 2, cz + 1, P.oakWeathered, 'timber');
  }
  // Central vertical support stanchion
  boxClamped(g, 54, 0, cz - 5, 58, 34, cz + 5, P.oakDark, 'timber');
  boxClamped(g, 52, 0, cz - 6, 60, 4, cz + 6, P.stoneDark, 'stone');

  // 3. Hinged drop-bar pivoted at left post with stone counterweight block
  // Pivot iron hinge plate & brass bolt
  boxClamped(g, 13, 41, cz - 5, 23, 47, cz + 5, P.ironDark, 'iron');
  boxClamped(g, 17, 43, cz - 6, 19, 45, cz + 6, P.brassBolt, 'brass');
  // Drop-bar sloping slightly upward from counterweight (x=4) to right catch fork (x=104)
  for (let x = 4; x <= 104; x += 1) {
    const t = (x - 18) / 76;
    const by = Math.round(44 + t * 5);
    const isStripe = Math.floor(x / 10) % 2 === 0 && x > 24 && x < 92;
    boxClamped(g, x, by - 2, cz - 2, x, by + 2, cz + 2, isStripe ? P.signPale : P.oakMid, 'timber');
  }
  // Heavy stone counterweight block hanging off left tail of drop-bar
  boxClamped(g, 3, 39, cz - 5, 11, 47, cz + 5, P.stoneDark, 'stone');
  boxClamped(g, 5, 41, cz - 6, 9, 45, cz + 6, P.ironRust, 'iron');
  // Right catch fork iron bracket
  boxClamped(g, 90, 45, cz - 5, 98, 53, cz - 3, P.ironDark, 'iron');
  boxClamped(g, 90, 45, cz + 3, 98, 53, cz + 5, P.ironDark, 'iron');

  // 4. Weathered mile marker sign nailed to front of left post (+Z)
  boxClamped(g, 9, 50, cz + 5, 27, 63, cz + 7, P.oakDark, 'timber');
  boxClamped(g, 11, 52, cz + 7, 25, 61, cz + 8, P.signPale, 'timber');
  // Subtle horizontal text engraving grooves & iron corner tacks
  boxClamped(g, 13, 58, cz + 8, 23, 59, cz + 8, P.oakDark, 'timber');
  boxClamped(g, 14, 54, cz + 8, 21, 55, cz + 8, P.oakDark, 'timber');
  for (const [tx, ty] of [[10, 51], [26, 51], [10, 62], [26, 62]]) {
    g.set(tx, ty, cz + 8, P.ironDark, 'iron');
  }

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
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    stats,
    atomicSpec: ATOMIC_SPEC,
    interactionSockets,
    materialKeys: g.materialKeys,
  };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ENTRY_ID,
  ITEM_ID,
  entryId,
  spec,
  ATOMIC_SPEC,
  atomicSpec,
  interactionSockets,
  build,
  buildVisual,
});
