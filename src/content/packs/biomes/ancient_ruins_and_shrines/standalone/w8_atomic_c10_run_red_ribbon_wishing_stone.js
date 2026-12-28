/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w8_atomic_c10_run_red_ribbon_wishing_stone.js
 * Wave S2W8D-AN03 standalone atomic relic:
 * `c10_run_red_ribbon_wishing_stone` (红绸许愿石).
 *
 * Weathered mossy monolith shrine boulder wrapped in layered crimson wishing ribbons,
 * wind-swept ribbon tails, hanging wooden prayer plaques, and a grounded front stone
 * offering dish.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c10_run_red_ribbon_wishing_stone';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['stone', 'foliage', 'silk', 'timber', 'brass']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 64;
const DIM_Y = 84;
const DIM_Z = 64;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'stone_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
  }),
  Object.freeze({
    id: 'offering_surface_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.82 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.28, z: 0.42 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wishing_stone_clue',
      kind: 'clue',
      socket: 'stone_clue_socket',
      at: Object.freeze([0, 0.72, 0.14]),
    }),
    Object.freeze({
      id: 'offering_dish_surface',
      kind: 'surface',
      socket: 'offering_surface_socket',
      at: Object.freeze([0, 0.28, 0.42]),
      accepts: Object.freeze(['offering', 'incense', 'incense_burner', 'candle', 'coin_pouch', 'herb_bundle']),
      clearanceM: Object.freeze([0.3, 0.3, 0.3]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '红绸许愿石',
  nameEn: 'Red Ribbon Wishing Stone',
  category: 'relic',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['relic', 'ruins', 'shrine', 'clue', 'surface', 'atomic']),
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
    stoneDark: 0x4b5154,
    stoneMid: 0x676f73,
    stoneLight: 0x858d91,
    stonePale: 0x9fa6a8,
    mossDeep: 0x3b6136,
    mossBright: 0x57874b,
    ribbonDeep: 0x8f1d24,
    ribbonMid: 0xb82932,
    ribbonBright: 0xdc4248,
    plaqueWood: 0x9c7448,
    plaqueDark: 0x6b4b2a,
    brassHook: 0xc99f44,
  };

  const cx = 32;
  const cz = 28;

  // 1. Weathered circular shrine stone plinth grounded at y = 0
  for (let z = 4; z <= 58; z += 1) {
    for (let x = 6; x <= 58; x += 1) {
      const d = Math.hypot(x - cx, z - (cz + 3));
      if (d <= 25) {
        const edge = d > 22;
        boxClamped(g, x, 0, z, x, edge ? 3 : 5, z, edge ? P.stoneDark : ((x + z) % 7 === 0 ? P.stoneLight : P.stoneMid), 'stone');
        if (edge && (x * 7 + z * 13) % 11 === 0) {
          boxClamped(g, x, 4, z, x, 4, z, P.mossDeep, 'foliage');
        }
      }
    }
  }

  // 2. Sculpted asymmetric monolith wishing boulder (y = 5..74)
  for (let y = 5; y <= 74; y += 1) {
    const t = (y - 5) / 69;
    const rx = (15 - t * 6.5) + 1.8 * Math.sin(t * Math.PI * 2.1);
    const rz = (12 - t * 4.5) + 1.4 * Math.cos(t * Math.PI * 1.7);
    const leanX = Math.round(t * 2.5);
    for (let z = cz - 16; z <= cz + 16; z += 1) {
      for (let x = cx - 18; x <= cx + 18; x += 1) {
        const nx = (x - (cx + leanX)) / Math.max(2, rx);
        const nz = (z - cz) / Math.max(2, rz);
        const d = nx * nx + nz * nz;
        const crag = 0.08 * Math.sin(x * 0.7 + y * 0.5) * Math.cos(z * 0.6 - y * 0.3);
        if (d + crag <= 1.0) {
          const isOuter = d + crag > 0.74;
          const isMoss = isOuter && ((y > 54 && nz < 0.2) || (y > 22 && y < 34 && nx < -0.5));
          const col = isMoss
            ? ((x + y) % 2 === 0 ? P.mossBright : P.mossDeep)
            : (isOuter ? P.stoneMid : P.stoneDark);
          const mat = isMoss ? 'foliage' : 'stone';
          g.set(x, y, z, col, mat);
          // Highlight cap
          if (y >= 70 && d < 0.5) {
            g.set(x, y, z, P.stonePale, 'stone');
          }
        }
      }
    }
  }

  // 3. Layered crimson wishing ribbons knotted around the monolith waist (y = 33..46)
  for (let y = 34; y <= 44; y += 1) {
    const t = (y - 5) / 69;
    const rx = (15 - t * 6.5) + 1.8 * Math.sin(t * Math.PI * 2.1) + 1.2;
    const rz = (12 - t * 4.5) + 1.4 * Math.cos(t * Math.PI * 1.7) + 1.2;
    const leanX = Math.round(t * 2.5);
    const waveY = Math.round(1.4 * Math.sin((y - 34) * 0.4));
    for (let aDeg = 0; aDeg < 360; aDeg += 6) {
      const a = (aDeg * Math.PI) / 180;
      const x = Math.round(cx + leanX + Math.cos(a) * rx);
      const z = Math.round(cz + Math.sin(a) * rz);
      const col = y === 34 || y === 44 ? P.ribbonDeep : (y % 3 === 0 ? P.ribbonBright : P.ribbonMid);
      if (y === 34 || y === 35 || y === 38 || y === 39 || y === 43 || y === 44) {
        boxClamped(g, x, y + waveY, z, x, y + waveY, z, col, 'silk');
      }
    }
  }

  // Front knot & streaming wind-swept ribbon tails
  boxClamped(g, cx - 2, 36, cz + 10, cx + 4, 42, cz + 13, P.ribbonBright, 'silk');
  // Three trailing tails fluttering rightward and downward
  for (let i = 0; i < 20; i += 1) {
    const f = i / 19;
    boxClamped(g, cx + 2 + i * 0.65, 36 - i * 0.9, cz + 12 + Math.sin(f * 4) * 2, cx + 3 + i * 0.65, 38 - i * 0.9, cz + 13 + Math.sin(f * 4) * 2, i % 3 === 0 ? P.ribbonBright : P.ribbonMid, 'silk');
    boxClamped(g, cx - 1 - i * 0.55, 35 - i * 0.85, cz + 12 + Math.cos(f * 3) * 1.8, cx - i * 0.55, 37 - i * 0.85, cz + 13 + Math.cos(f * 3) * 1.8, i % 4 === 0 ? P.ribbonDeep : P.ribbonMid, 'silk');
  }

  // 4. Hanging wooden prayer plaques (ema) dangling from the ribbon cord
  const plaques = [
    [cx - 8, 25, cz + 10],
    [cx + 9, 27, cz + 9],
  ];
  for (const [px, py, pz] of plaques) {
    boxClamped(g, px, py + 7, pz, px, py + 10, pz, P.brassHook, 'brass');
    boxClamped(g, px - 2, py, pz, px + 2, py + 6, pz + 1, P.plaqueWood, 'timber');
    boxClamped(g, px - 1, py + 1, pz + 1, px + 1, py + 5, pz + 1, P.plaqueDark, 'timber');
  }

  // 5. Grounded front stone offering dish (+Z, center x = 32, z = 49, y = 6..14)
  const dx = 32;
  const dz = 49;
  boxClamped(g, dx - 6, 5, dz - 5, dx + 6, 8, dz + 5, P.stoneDark, 'stone');
  for (let z = dz - 6; z <= dz + 6; z += 1) {
    for (let x = dx - 7; x <= dx + 7; x += 1) {
      const d = Math.hypot((x - dx) / 7, (z - dz) / 6);
      if (d <= 1.0 && d >= 0.72) {
        boxClamped(g, x, 9, z, x, 13, z, P.stoneLight, 'stone');
      } else if (d < 0.72) {
        boxClamped(g, x, 9, z, x, 10, z, P.stoneMid, 'stone');
      }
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
