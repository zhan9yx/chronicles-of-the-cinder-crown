/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_quest_mistfen_plague_antidote_feast.js
 * Wave S2W8D-AN07 standalone atomic prop:
 * `c2_qf_quest_mistfen_plague_antidote_feast` (雾泽解疫药膳长桌).
 *
 * Long rustic timber feast table laid with a sage linen runner, glazed ceramic antidote
 * tureen, stone mortar & pestle, apothecary glass vials, bundled sage herbs, and golden
 * bread loaves on a wooden board.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c2_qf_quest_mistfen_plague_antidote_feast';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'fabric', 'glaze', 'glass', 'foliage', 'brass', 'stone']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 112;
const DIM_Y = 58;
const DIM_Z = 60;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'table_surface_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.78, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }) }),
  }),
  Object.freeze({
    id: 'table_station_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0, z: 0.86 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0.78, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0, z: 1.0 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'antidote_table_surface',
      kind: 'surface',
      socket: 'table_surface_socket',
      at: Object.freeze([0, 0.78, 0]),
      accepts: Object.freeze(['vial', 'herb', 'bowl']),
      clearanceM: Object.freeze([0.5, 0.35, 0.4]),
    }),
    Object.freeze({
      id: 'antidote_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'table_station_socket',
      at: Object.freeze([-0.36, 0.78, 0]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '雾泽解疫药膳长桌',
  nameEn: 'Mistfen Plague Antidote Feast Table',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['quests', 'mistfen', 'feast', 'alchemy', 'surface', 'station', 'atomic']),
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
    oakDark: 0x4a3320,
    oakMid: 0x6e4e34,
    oakTop: 0x876444,
    runnerSage: 0x637d62,
    runnerTrim: 0xc9b06b,
    tureenCream: 0xe6e0d2,
    tureenGlaze: 0x5d8a7e,
    brassKnob: 0xd4ad52,
    stoneDark: 0x565c62,
    stoneLight: 0x7d848b,
    sageDeep: 0x3f633e,
    sageBright: 0x68915d,
    vialGlass: 0xdcebf0,
    vialAmber: 0xd49b4a,
    breadCrust: 0xa66e32,
    breadTop: 0xc78d48,
    boardWood: 0x9c7852,
  };

  // 1. Long rustic trestle timber feast table grounded at y = 0 (y = 0..38)
  for (const lx of [16, 95]) {
    boxClamped(g, lx - 3, 0, 10, lx + 3, 4, 49, P.oakDark, 'timber');
    boxClamped(g, lx - 2, 5, 16, lx + 2, 34, 21, P.oakMid, 'timber');
    boxClamped(g, lx - 2, 5, 38, lx + 2, 34, 43, P.oakMid, 'timber');
    boxClamped(g, lx - 3, 30, 12, lx + 3, 34, 47, P.oakDark, 'timber');
  }
  // Lower central stretcher rail
  boxClamped(g, 16, 12, 27, 95, 16, 32, P.oakDark, 'timber');
  // Thick planked tabletop (y = 35..38)
  for (let z = 6; z <= 53; z += 1) {
    const groove = z % 8 === 0;
    boxClamped(g, 6, 35, z, 105, 38, z, groove ? P.oakDark : (z % 16 < 8 ? P.oakTop : P.oakMid), 'timber');
  }

  // 2. Sage-green linen runner overhanging both table ends
  boxClamped(g, 2, 39, 21, 109, 39, 38, P.runnerSage, 'fabric');
  boxClamped(g, 2, 27, 21, 4, 38, 38, P.runnerSage, 'fabric');
  boxClamped(g, 107, 27, 21, 109, 38, 38, P.runnerSage, 'fabric');
  // Gold hem trim
  boxClamped(g, 2, 27, 21, 4, 28, 38, P.runnerTrim, 'fabric');
  boxClamped(g, 107, 27, 21, 109, 28, 38, P.runnerTrim, 'fabric');

  // 3. Central glazed ceramic herbal antidote tureen with brass knobbed lid
  const tx = 56;
  const tz = 30;
  for (let y = 40; y <= 49; y += 1) {
    const t = (y - 40) / 9;
    const r = Math.round(6 + 3 * Math.sin(t * Math.PI));
    boxClamped(g, tx - r, y, tz - r, tx + r, y, tz + r, y === 45 || y === 46 ? P.tureenCream : P.tureenGlaze, 'glaze');
  }
  boxClamped(g, tx - 7, 50, tz - 7, tx + 7, 51, tz + 7, P.tureenCream, 'glaze');
  boxClamped(g, tx - 4, 52, tz - 4, tx + 4, 53, tz + 4, P.tureenGlaze, 'glaze');
  boxClamped(g, tx - 1, 54, tz - 1, tx + 1, 56, tz + 1, P.brassKnob, 'brass');
  // Side handles
  boxClamped(g, tx - 10, 44, tz - 2, tx - 8, 46, tz + 2, P.brassKnob, 'brass');
  boxClamped(g, tx + 8, 44, tz - 2, tx + 10, 46, tz + 2, P.brassKnob, 'brass');

  // 4. Stone mortar & pestle on left side (x = 32, z = 28)
  boxClamped(g, 28, 40, 24, 36, 46, 32, P.stoneDark, 'stone');
  boxClamped(g, 29, 46, 25, 35, 47, 31, P.stoneLight, 'stone');
  g.clearBox(30, 43, 26, 34, 47, 30);
  // Diagonal stone pestle
  for (let i = 0; i <= 7; i += 1) {
    boxClamped(g, 32 + Math.round(i * 0.5), 43 + i, 28, 33 + Math.round(i * 0.5), 44 + i, 29, P.stoneLight, 'stone');
  }

  // 5. Bundled sage herbs (x = 18..28, z = 34..46)
  boxClamped(g, 16, 40, 36, 26, 43, 44, P.sageDeep, 'foliage');
  boxClamped(g, 18, 43, 38, 25, 45, 43, P.sageBright, 'foliage');
  boxClamped(g, 21, 40, 36, 22, 44, 44, P.runnerTrim, 'fabric');

  // 6. Cluster of apothecary glass vials (x = 38..44, z = 14..22)
  const vials = [[37, 15, 7], [41, 18, 9], [44, 14, 6]];
  for (const [vx, vz, vh] of vials) {
    boxClamped(g, vx - 1, 39, vz - 1, vx + 1, 39 + vh, vz + 1, P.vialGlass, 'glass');
    boxClamped(g, vx, 39 + vh + 1, vz, vx, 39 + vh + 2, vz, P.oakDark, 'timber');
    boxClamped(g, vx, 40, vz, vx, 42, vz, P.vialAmber, 'glass');
  }

  // 7. Golden crusty bread loaves on right-side wooden cutting board
  boxClamped(g, 74, 39, 18, 98, 40, 42, P.boardWood, 'timber');
  boxClamped(g, 77, 41, 21, 93, 44, 29, P.breadCrust, 'fabric');
  boxClamped(g, 78, 45, 22, 92, 46, 28, P.breadTop, 'fabric');
  boxClamped(g, 78, 41, 32, 94, 44, 39, P.breadCrust, 'fabric');
  boxClamped(g, 79, 45, 33, 93, 46, 38, P.breadTop, 'fabric');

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
