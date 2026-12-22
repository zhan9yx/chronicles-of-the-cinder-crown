/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/standalone/w8_atomic_c6_mhe_track_silversilk_spider.js
 * Wave S2W8D-AN08 standalone atomic ecology track:
 * `c6_mhe_track_silversilk_spider` (银丝蛛茧遗痕).
 *
 * Mossy hollow tree stump and cracked limestone outcrop strung with glistening
 * pale-silver silk web strands (`silk`), a cocooned prey bundle, and chitinous
 * leg track indentations across the forest floor.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c6_mhe_track_silversilk_spider';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'stone', 'soil', 'foliage', 'silk', 'endgrain']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 80;
const DIM_Y = 64;
const DIM_Z = 80;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'spider_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.44, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.06 }) }),
  }),
  Object.freeze({
    id: 'silversilk_resource_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0.56, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 1.02 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spider_track_clue',
      kind: 'clue',
      socket: 'spider_clue_socket',
      at: Object.freeze([0, 0.44, 0.08]),
    }),
    Object.freeze({
      id: 'silversilk_resource',
      kind: 'resource',
      socket: 'silversilk_resource_socket',
      at: Object.freeze([-0.08, 0.56, 0]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '银丝蛛茧遗痕',
  nameEn: 'Silversilk Spider Track Site',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['monster_ecology', 'track', 'spider', 'silk', 'clue', 'resource', 'atomic']),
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

function drawStrand(g, p0, p1, sag, color, mat) {
  const steps = Math.max(8, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(p0[0] + (p1[0] - p0[0]) * t);
    const z = Math.round(p0[2] + (p1[2] - p0[2]) * t);
    const y = Math.round(p0[1] + (p1[1] - p0[1]) * t - sag * Math.sin(t * Math.PI));
    boxClamped(g, x, y, z, x, y, z, color, mat);
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    soilDark: 0x3f3428,
    soilMid: 0x5c4c3b,
    barkDark: 0x453122,
    barkMid: 0x634832,
    endgrain: 0x997f5f,
    limeDark: 0x5c6160,
    limeMid: 0x7f8584,
    limePale: 0xa2a8a6,
    mossDeep: 0x3b5e36,
    mossBright: 0x58854d,
    silkBright: 0xe6edf2,
    silkSilver: 0xcad3db,
    silkShade: 0xa8b3bd,
  };

  // 1. Grounded earthy forest-floor mound (y = 0..5)
  for (let z = 6; z <= 73; z += 1) {
    for (let x = 6; x <= 73; x += 1) {
      const d = Math.hypot(x - 40, z - 40);
      if (d <= 33) {
        const h = d < 24 ? 5 : 3;
        boxClamped(g, x, 0, z, x, h, z, d > 27 ? P.soilDark : P.soilMid, 'soil');
      }
    }
  }
  // Chitinous spider leg track indentations fanning across front floor (+Z)
  for (let i = -3; i <= 3; i += 1) {
    const tx = 40 + i * 6;
    const tz = 56 + (Math.abs(i) % 2) * 4;
    g.clearBox(tx, 4, tz, tx + 1, 6, tz + 2);
    g.set(tx, 4, tz, P.soilDark, 'soil');
  }

  // 2. Hollow mossy tree stump on left-back (cx = 22, cz = 34, y = 5..46)
  const sx = 22;
  const sz = 34;
  for (let y = 5; y <= 46; y += 1) {
    const t = (y - 5) / 41;
    const outerR = Math.round(13 - t * 3.5 + (y < 14 ? (14 - y) * 0.45 : 0));
    const innerR = y <= 14 ? -1 : 5;
    for (let z = sz - 18; z <= sz + 18; z += 1) {
      for (let x = sx - 18; x <= sx + 18; x += 1) {
        const d = Math.hypot(x - sx, z - sz);
        if (d <= outerR && d >= innerR) {
          const isTop = y === 46;
          const isMoss = y > 24 && d > outerR - 1.5 && (x + y) % 5 === 0;
          g.set(x, y, z, isTop ? P.endgrain : (isMoss ? P.mossBright : (y % 4 === 0 ? P.barkDark : P.barkMid)), isTop ? 'endgrain' : (isMoss ? 'foliage' : 'timber'));
        }
      }
    }
  }
  // Moss drape along stump shoulder
  boxClamped(g, 14, 34, 42, 22, 42, 44, P.mossDeep, 'foliage');

  // 3. Cracked limestone outcrop on right-back (x = 50..70, z = 22..46, y = 5..36)
  for (let y = 5; y <= 36; y += 1) {
    const t = (y - 5) / 31;
    const rx = Math.round(11 - t * 4);
    const rz = Math.round(12 - t * 5);
    for (let z = 34 - rz; z <= 34 + rz; z += 1) {
      for (let x = 59 - rx; x <= 59 + rx; x += 1) {
        const crack = Math.abs(x - 59) <= 1 && y > 18;
        if (!crack) {
          g.set(x, y, z, y > 31 ? P.limePale : (y % 5 === 0 ? P.limeDark : P.limeMid), 'stone');
        }
      }
    }
  }
  boxClamped(g, 52, 28, 28, 58, 32, 33, P.mossDeep, 'foliage');

  // 4. Glistening pale-silver silk web strands strung between stump, outcrop & ground
  drawStrand(g, [30, 44, 34], [54, 34, 34], 4, P.silkBright, 'silk');
  drawStrand(g, [30, 38, 38], [52, 28, 38], 3, P.silkSilver, 'silk');
  drawStrand(g, [30, 30, 32], [54, 22, 32], 5, P.silkBright, 'silk');
  drawStrand(g, [31, 42, 36], [42, 16, 46], 2, P.silkSilver, 'silk');
  drawStrand(g, [52, 32, 36], [42, 16, 46], 2, P.silkSilver, 'silk');
  drawStrand(g, [36, 38, 35], [46, 24, 36], 1, P.silkBright, 'silk');
  drawStrand(g, [36, 26, 35], [48, 32, 36], 1, P.silkShade, 'silk');

  // 5. Cocooned silk-wrapped prey bundle suspended in the lower web span
  const bx = 42;
  const by = 24;
  const bz = 35;
  boxClamped(g, bx - 4, by - 6, bz - 4, bx + 4, by + 6, bz + 4, P.silkSilver, 'silk');
  boxClamped(g, bx - 3, by - 8, bz - 3, bx + 3, by + 8, bz + 3, P.silkBright, 'silk');
  // Wrapping spiral ridge bands
  boxClamped(g, bx - 5, by - 2, bz - 3, bx + 5, by - 1, bz + 3, P.silkShade, 'silk');
  boxClamped(g, bx - 5, by + 2, bz - 3, bx + 5, by + 3, bz + 3, P.silkShade, 'silk');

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
