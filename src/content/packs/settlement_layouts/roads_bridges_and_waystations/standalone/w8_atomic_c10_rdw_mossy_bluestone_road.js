/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/standalone/w8_atomic_c10_rdw_mossy_bluestone_road.js
 * Wave S2W8D-AN06 standalone atomic prop:
 * `c10_rdw_mossy_bluestone_road` (苔痕青石古道).
 *
 * Cambered medieval bluestone flagstone road segment with mossy stone joints,
 * heavy shoulder curb boulders, rutted cart-wheel tracks, and roadside grass tufts.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c10_rdw_mossy_bluestone_road';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

const CANONICAL_MATERIALS = Object.freeze(['stone', 'ashlar', 'soil', 'foliage', 'sand']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 120;
const DIM_Y = 26;
const DIM_Z = 88;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'road_rut_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.22, z: -0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.1 }) }),
  }),
  Object.freeze({
    id: 'road_curb_seat_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0, z: 1.02 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0.34, z: 0.68 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0, z: 1.14 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'road_cart_rut_clue',
      kind: 'clue',
      socket: 'road_rut_socket',
      at: Object.freeze([0, 0.22, -0.28]),
    }),
    Object.freeze({
      id: 'road_curb_seat',
      kind: 'seat',
      socket: 'road_curb_seat_socket',
      at: Object.freeze([0.4, 0.34, 0.68]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '苔痕青石古道',
  nameEn: 'Mossy Bluestone Road Segment',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['roads_bridges', 'road', 'bluestone', 'clue', 'seat', 'atomic']),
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
    soilDark: 0x45392c,
    soilMid: 0x61503e,
    gritSand: 0xb5a486,
    blueDark: 0x424c57,
    blueMid: 0x5d6975,
    blueLight: 0x7b8894,
    curbStone: 0x6b7178,
    curbDark: 0x4e545a,
    mossDeep: 0x3b6136,
    mossBright: 0x578548,
    grassBlade: 0x6d9955,
  };

  const zCenter = 44;

  // 1. Compacted earth roadbed foundation grounded at y = 0 (y = 0..5)
  boxClamped(g, 0, 0, 0, DIM_X - 1, 5, DIM_Z - 1, P.soilDark, 'soil');
  boxClamped(g, 0, 5, 4, DIM_X - 1, 6, DIM_Z - 5, P.soilMid, 'soil');

  // 2. Cambered medieval bluestone flagstones with rutted cart-wheel tracks & mossy joints
  for (let z = 12; z <= 75; z += 1) {
    const zn = (z - zCenter) / 32;
    const camber = Math.round(3.2 * (1 - zn * zn));
    const inRutA = Math.abs(z - 28) <= 3;
    const inRutB = Math.abs(z - 60) <= 3;
    const rutDepth = (inRutA || inRutB) ? 2 : 0;

    for (let x = 0; x < DIM_X; x += 1) {
      const row = Math.floor((z - 12) / 10);
      const xShift = x + (row % 2) * 7;
      const isJointX = xShift % 14 === 0;
      const isJointZ = (z - 12) % 10 === 0;
      const topY = 7 + camber - rutDepth;

      if (isJointX || isJointZ) {
        const isMoss = (x * 7 + z * 13) % 5 < 3;
        boxClamped(g, x, 6, z, x, Math.max(6, topY - 1), z, isMoss ? P.mossDeep : P.soilDark, isMoss ? 'foliage' : 'soil');
        if (isMoss && (x + z) % 4 === 0) {
          g.set(x, topY, z, P.mossBright, 'foliage');
        }
      } else {
        const blockHash = (Math.floor(xShift / 14) * 31 + row * 17) % 3;
        const col = (inRutA || inRutB) && ((x + z) % 3 === 0)
          ? P.gritSand
          : (blockHash === 0 ? P.blueDark : blockHash === 1 ? P.blueMid : P.blueLight);
        const mat = (inRutA || inRutB) && ((x + z) % 3 === 0) ? 'sand' : 'ashlar';
        boxClamped(g, x, 6, z, x, topY, z, col, mat);
      }
    }
  }

  // 3. Heavy irregular curb boulders lining both road shoulders (z = 4..11 and z = 76..83)
  for (let x = 2; x < DIM_X - 4; x += 16) {
    const hN = 10 + ((x * 3) % 4);
    const hS = 11 + ((x * 5) % 4);
    boxClamped(g, x, 6, 4, x + 12, hN, 11, x % 32 === 2 ? P.curbStone : P.curbDark, 'stone');
    boxClamped(g, x + 2, 6, 76, x + 14, hS, 83, x % 32 === 18 ? P.curbStone : P.curbDark, 'stone');
    // Moss cap patches along curb shoulders
    boxClamped(g, x + 1, hN, 5, x + 5, hN + 1, 8, P.mossDeep, 'foliage');
    boxClamped(g, x + 6, hS, 77, x + 10, hS + 1, 80, P.mossBright, 'foliage');
  }

  // 4. Roadside grass tufts sprouting outside the curb boulders
  for (let x = 6; x < DIM_X - 6; x += 11) {
    for (const tz of [2, 85]) {
      const h = 4 + (x % 5);
      boxClamped(g, x, 6, tz, x + 2, 6 + h, tz + 1, x % 2 === 0 ? P.grassBlade : P.mossBright, 'foliage');
      boxClamped(g, x + 3, 6, tz, x + 4, 6 + Math.max(2, h - 2), tz, P.mossDeep, 'foliage');
    }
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
