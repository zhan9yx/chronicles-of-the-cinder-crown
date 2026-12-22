/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w8_atomic_c10_cst_saltbush_scrub_ledge.js
 * Wave S2W8D-AN05 standalone atomic prop:
 * `c10_cst_saltbush_scrub_ledge` (咸水灌木丛).
 *
 * Stepped weathered coastal limestone ledge with gnarled silver-grey saltbush branches,
 * succulent olive foliage pads, sandy crevices, and white crusted salt patches.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c10_cst_saltbush_scrub_ledge';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['stone', 'soil', 'timber', 'foliage', 'snow']);

const BASE_VOXEL_SIZE = 0.018;
const DIM_X = 72;
const DIM_Y = 64;
const DIM_Z = 56;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'saltbush_resource_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 0.68 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0.62, z: 0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 0.82 }) }),
  }),
  Object.freeze({
    id: 'ledge_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0, z: 0.68 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0.42, z: 0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0, z: 0.82 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'saltbush_resource',
      kind: 'resource',
      socket: 'saltbush_resource_socket',
      at: Object.freeze([-0.14, 0.62, 0.06]),
    }),
    Object.freeze({
      id: 'ledge_clue',
      kind: 'clue',
      socket: 'ledge_clue_socket',
      at: Object.freeze([0.22, 0.42, 0.18]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '咸水灌木丛',
  nameEn: 'Saltbush Scrub Coastal Ledge',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['maritime', 'coastal', 'limestone', 'flora', 'resource', 'clue', 'atomic']),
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

function drawBranch(g, pts, thickness, color, mat) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0)));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const z = z0 + (z1 - z0) * t;
      boxClamped(g, x - thickness, y - thickness, z - thickness, x + thickness, y + thickness, z + thickness, color, mat);
    }
  }
}

function drawFoliagePad(g, cx, cy, cz, rx, ry, rz, P) {
  for (let y = cy - ry; y <= cy + ry; y += 1) {
    for (let z = cz - rz; z <= cz + rz; z += 1) {
      for (let x = cx - rx; x <= cx + rx; x += 1) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (d <= 1.0 && ((x * 5 + y * 3 + z * 7) % 11 !== 0)) {
          const isTop = y >= cy;
          const col = isTop ? ((x + z) % 3 === 0 ? P.sageLight : P.oliveMid) : P.oliveDeep;
          boxClamped(g, x, y, z, x, y, z, col, 'foliage');
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    limeDark: 0x6b6d66,
    limeMid: 0x8e9188,
    limePale: 0xb0b2a8,
    soilDark: 0x5c4d3e,
    soilMid: 0x7a6956,
    barkGrey: 0x6e6a64,
    barkSilver: 0x918d86,
    oliveDeep: 0x455939,
    oliveMid: 0x637a52,
    sageLight: 0x879e76,
    saltWhite: 0xeae8e2,
  };

  // 1. Stepped weathered coastal limestone ledge grounded at y = 0 (y = 0..24)
  // Lower broad shelf
  for (let y = 0; y <= 11; y += 1) {
    const lip = y >= 9 ? 2 : 0;
    for (let z = 6; z <= 48 + lip; z += 1) {
      for (let x = 6; x <= 66; x += 1) {
        const wave = Math.sin(x * 0.25) * 3 + Math.cos(z * 0.3) * 2;
        if (x + wave >= 8 && x - wave <= 64 && z - wave >= 8 && z + wave <= 48 + lip) {
          const isTop = y === 11;
          const col = isTop ? P.limePale : (y % 4 === 0 ? P.limeDark : P.limeMid);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }
  // Upper stepped limestone tier (left/back bias)
  for (let y = 12; y <= 23; y += 1) {
    for (let z = 6; z <= 38; z += 1) {
      for (let x = 6; x <= 48; x += 1) {
        const d = ((x - 26) / 22) ** 2 + ((z - 22) / 17) ** 2;
        if (d <= 1.0 + 0.1 * Math.sin(x * 0.4 + y * 0.2)) {
          const col = y === 23 ? P.limePale : (y % 3 === 0 ? P.limeDark : P.limeMid);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }
  // Eroded sandy soil pockets resting in shelf crevices
  boxClamped(g, 14, 22, 16, 36, 25, 30, P.soilMid, 'soil');
  boxClamped(g, 42, 11, 28, 58, 13, 40, P.soilDark, 'soil');
  // White crusted coastal salt patches along limestone rim edges
  boxClamped(g, 46, 12, 39, 54, 12, 46, P.saltWhite, 'snow');
  boxClamped(g, 12, 12, 40, 22, 12, 46, P.saltWhite, 'snow');
  boxClamped(g, 28, 24, 30, 34, 24, 34, P.saltWhite, 'snow');

  // 2. Gnarled silver-grey saltbush branches twisting asymmetrically from the ledge
  drawBranch(g, [[24, 24, 22], [20, 34, 24], [15, 44, 21], [12, 50, 24]], 1.2, P.barkGrey, 'timber');
  drawBranch(g, [[24, 25, 22], [30, 36, 20], [38, 44, 24], [44, 48, 22]], 1.0, P.barkSilver, 'timber');
  drawBranch(g, [[26, 26, 25], [29, 38, 30], [34, 43, 35]], 0.9, P.barkGrey, 'timber');
  drawBranch(g, [[49, 13, 34], [52, 24, 32], [58, 30, 35]], 0.9, P.barkSilver, 'timber');

  // 3. Succulent olive & sage coastal foliage pads crowning branch tips
  drawFoliagePad(g, 13, 51, 23, 8, 5, 7, P);
  drawFoliagePad(g, 22, 45, 24, 7, 5, 6, P);
  drawFoliagePad(g, 42, 49, 23, 9, 6, 8, P);
  drawFoliagePad(g, 33, 44, 34, 7, 4, 6, P);
  drawFoliagePad(g, 56, 31, 34, 6, 4, 6, P);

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
