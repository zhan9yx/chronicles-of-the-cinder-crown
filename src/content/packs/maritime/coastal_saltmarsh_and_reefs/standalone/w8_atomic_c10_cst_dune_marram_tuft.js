/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w8_atomic_c10_cst_dune_marram_tuft.js
 * Wave S2W8D-AN05 standalone atomic prop:
 * `c10_cst_dune_marram_tuft` (沙丘滨草簇).
 *
 * Wind-rippled pale sand dune hummock crowned by arching pale-green and straw-gold
 * marram beach-grass blades and bleached driftwood splinters.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c10_cst_dune_marram_tuft';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['sand', 'foliage', 'thatch', 'timber']);

const BASE_VOXEL_SIZE = 0.016;
const DIM_X = 64;
const DIM_Y = 60;
const DIM_Z = 64;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'marram_resource_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.36, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
  }),
  Object.freeze({
    id: 'dune_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0.2, z: 0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.6 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'marram_resource',
      kind: 'resource',
      socket: 'marram_resource_socket',
      at: Object.freeze([0, 0.36, 0]),
    }),
    Object.freeze({
      id: 'dune_clue',
      kind: 'clue',
      socket: 'dune_clue_socket',
      at: Object.freeze([0.22, 0.2, 0.18]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '沙丘滨草簇',
  nameEn: 'Dune Marram Grass Tuft',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['maritime', 'coastal', 'dune', 'flora', 'resource', 'clue', 'atomic']),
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

function drawBlade(g, x0, y0, z0, ang, len, height, colorBase, colorTip, mat) {
  const steps = Math.max(8, Math.round(len * 1.4));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const dist = t * len;
    const x = x0 + Math.cos(ang) * dist;
    const z = z0 + Math.sin(ang) * dist;
    // Arch upward then droop gently outward at tip
    const y = y0 + height * Math.sin(t * Math.PI * 0.72);
    const col = t > 0.55 ? colorTip : colorBase;
    boxClamped(g, x, y, z, x, y + 1, z, col, t > 0.65 ? 'thatch' : mat);
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    sandDeep: 0xbda87e,
    sandMid: 0xd6c39c,
    sandPale: 0xe8d9b8,
    grassBase: 0x5c7546,
    grassPale: 0x8ba36d,
    strawGold: 0xc9b468,
    strawLight: 0xdfd08d,
    driftDark: 0x7a6b58,
    driftLight: 0xa69882,
  };

  const cx = 31;
  const cz = 31;

  // 1. Wind-rippled pale sand dune hummock grounded at y = 0 (y = 0..15)
  for (let z = 3; z <= 60; z += 1) {
    for (let x = 3; x <= 60; x += 1) {
      const dx = (x - cx) / 26;
      const dz = (z - cz) / 25;
      const d = dx * dx + dz * dz;
      if (d <= 1.0) {
        const ripple = Math.sin(x * 0.45 + z * 0.15) * 1.1;
        const h = Math.max(1, Math.round(13 * Math.pow(1 - d, 0.75) + ripple * (1 - d * 0.5)));
        for (let y = 0; y <= h; y += 1) {
          const isTop = y === h;
          const col = isTop ? (ripple > 0.2 ? P.sandPale : P.sandMid) : (y < 3 ? P.sandDeep : P.sandMid);
          g.set(x, y, z, col, 'sand');
        }
      }
    }
  }

  // 2. Primary dense cluster of arching pale-green & straw-gold marram beach-grass blades
  const mainBlades = [
    [0.1, 20, 34], [0.55, 18, 38], [1.0, 22, 32], [1.45, 19, 36],
    [1.9, 21, 30], [2.35, 17, 39], [2.8, 22, 34], [3.25, 18, 37],
    [3.7, 20, 31], [4.15, 22, 35], [4.6, 17, 40], [5.05, 19, 33],
    [5.5, 21, 36], [5.9, 18, 31],
  ];
  for (let i = 0; i < mainBlades.length; i += 1) {
    const [ang, len, h] = mainBlades[i];
    const isGold = i % 3 === 0;
    drawBlade(
      g,
      cx - 2 + Math.cos(ang) * 2,
      11,
      cz - 2 + Math.sin(ang) * 2,
      ang,
      len,
      h,
      isGold ? P.grassPale : P.grassBase,
      isGold ? P.strawLight : P.strawGold,
      'foliage',
    );
  }

  // Secondary smaller tuft offset to (-X, +Z)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI * 2) / 8 + 0.35;
    drawBlade(g, cx - 10, 9, cz + 9, ang, 13 + (i % 3) * 2, 22 + (i % 2) * 5, P.grassBase, P.strawGold, 'foliage');
  }

  // 3. Bleached weathered driftwood splinters half-buried in leeward sand slope (+X, +Z)
  for (let i = 0; i <= 18; i += 1) {
    const f = i / 18;
    const dx = cx + 6 + f * 15;
    const dz = cz + 5 + f * 11;
    const dy = 11 - f * 7;
    boxClamped(g, dx - 1, dy, dz - 1, dx + 1, dy + 2, dz + 1, i % 4 === 0 ? P.driftDark : P.driftLight, 'timber');
  }
  boxClamped(g, cx + 10, 9, cz + 14, cx + 15, 11, cz + 15, P.driftLight, 'timber');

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
