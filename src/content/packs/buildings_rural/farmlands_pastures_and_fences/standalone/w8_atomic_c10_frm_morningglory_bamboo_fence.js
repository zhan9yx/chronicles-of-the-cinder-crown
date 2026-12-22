/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w8_atomic_c10_frm_morningglory_bamboo_fence.js
 * Standalone Wave S2W8D-AN05 farmland prop module:
 * `c10_frm_morningglory_bamboo_fence` (牵牛花竹篱 / Morning-Glory Bamboo Fence).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_morningglory_bamboo_fence';

const VOXEL_SIZE = 0.016;
const DIM_X = 112; // 1.792m
const DIM_Y = 92; // 1.472m
const DIM_Z = 36; // 0.576m

export const spec = Object.freeze({
  id: entryId,
  name: '牵牛花竹篱',
  nameZh: '牵牛花竹篱',
  nameEn: 'Morning-Glory Bamboo Fence',
  lore: '麻绳扎结的破竹编织农家篱笆，嫩绿藤蔓顺竹格攀援满架，绽放紫红与玫紫喇叭状牵牛花。',
  category: 'prop',
  familyId: 'farmlands_pastures_and_fences',
  variantId: 'morningglory_bamboo_fence',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.792,
  footprintD: 0.576,
  totalHeightM: 1.472,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['farm', 'fence', 'bamboo', 'morning_glory', 'vine', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_fence_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.42 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.96, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.56 }) }),
  }),
  Object.freeze({
    id: 'sock_fence_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.42 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.64, z: 0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.56 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'resource_morningglory_blooms',
      kind: 'resource',
      socket: 'sock_fence_resource',
      at: Object.freeze([-0.25, 0.96, 0.08]),
    }),
    Object.freeze({
      id: 'clue_bamboo_lashing',
      kind: 'clue',
      socket: 'sock_fence_clue',
      at: Object.freeze([0.42, 0.64, 0.06]),
    }),
  ]),
});

function boxS(g, step, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.min(x0, x1) / step)));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1) / step)));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.min(y0, y1) / step)));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1) / step)));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.min(z0, z1) / step)));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1) / step)));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function ellipS(g, step, cx, cy, cz, rx, ry, rz, color, mat) {
  g.ellipsoid(
    Math.round(cx / step),
    Math.round(cy / step),
    Math.round(cz / step),
    Math.max(1, rx / step),
    Math.max(1, ry / step),
    Math.max(1, rz / step),
    color,
    mat,
  );
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['timber', 'fabric', 'foliage', 'soil'],
  });

  const soilCol = 0x4f3b28;
  const bambooDark = 0x6f6834;
  const bambooMid = 0x9b9248;
  const bambooPale = 0xbbb262;
  const twineCol = 0x9c7b4a;
  const vineDark = 0x2c6028;
  const vineBright = 0x4e963c;
  const bloomViolet = 0x8d3fb8;
  const bloomMagenta = 0xc93b8b;
  const bloomCenter = 0xf4ecf7;

  const cz = 18;

  // 1. Narrow grounded soil strip at base (y = 0..4)
  boxS(g, step, 4, 0, cz - 7, 107, 4, cz + 7, soilCol, 'soil');

  // 2. Three main vertical bamboo fence posts
  for (const px of [12, 56, 99]) {
    boxS(g, step, px - 2, 0, cz - 2, px + 2, 82, cz + 2, bambooDark, 'timber');
    for (const ny of [22, 44, 66]) {
      boxS(g, step, px - 3, ny, cz - 3, px + 3, ny + 2, cz + 3, bambooPale, 'timber');
    }
  }

  // 3. Horizontal bamboo rails lashed with hemp twine
  for (const ry of [18, 44, 70]) {
    boxS(g, step, 6, ry, cz - 2, 105, ry + 3, cz + 2, bambooMid, 'timber');
    for (const px of [12, 56, 99]) {
      boxS(g, step, px - 3, ry - 1, cz - 3, px + 3, ry + 4, cz + 3, twineCol, 'fabric');
    }
  }

  // 4. Woven split-bamboo vertical lattice slats
  for (let x = 18; x <= 93; x += 8) {
    if (Math.abs(x - 56) < 4) continue;
    const zOff = (x / 8) % 2 === 0 ? -1 : 1;
    boxS(g, step, x, 4, cz + zOff, x + 2, 76, cz + zOff + 1, x % 16 === 0 ? bambooMid : bambooPale, 'timber');
    // Twine cross-ties where slats meet horizontal rails
    for (const ry of [18, 44, 70]) {
      boxS(g, step, x - 1, ry, cz - 2, x + 3, ry + 2, cz + 2, twineCol, 'fabric');
    }
  }

  // 5. Lush climbing green vines weaving along the fence
  for (let x = 10; x <= 102; x += step * 2) {
    const wy = Math.round(48 + Math.sin(x * 0.14) * 18);
    const wz = Math.round(cz + Math.cos(x * 0.18) * 3.5);
    ellipS(g, step, x, wy, wz, 4, 3, 2.5, x % 8 < 4 ? vineDark : vineBright, 'foliage');
    if (x % 12 < 4) {
      ellipS(g, step, x, wy + 12, cz + 2, 4, 3.5, 3, vineBright, 'foliage');
    }
  }
  // Lower vine skirts rising from soil
  for (const vx of [24, 48, 72, 88]) {
    for (let y = 5; y <= 46; y += step * 2) {
      const sway = Math.round(Math.sin(y * 0.25) * 2.5);
      boxS(g, step, vx + sway - 1, y, cz + 2, vx + sway + 2, y + step * 2 - 1, cz + 4, vineDark, 'foliage');
    }
  }

  // 6. Violet-magenta morning-glory trumpet blooms
  const blooms = [
    [20, 62, cz + 5, bloomViolet],
    [30, 74, cz + 4, bloomMagenta],
    [42, 54, cz + 5, bloomViolet],
    [52, 68, cz + 5, bloomMagenta],
    [66, 76, cz + 4, bloomViolet],
    [76, 58, cz + 5, bloomMagenta],
    [86, 66, cz + 5, bloomViolet],
    [94, 52, cz + 4, bloomMagenta],
    [36, 40, cz + 5, bloomMagenta],
    [62, 44, cz + 5, bloomViolet],
  ];
  for (const [bx, by, bz, col] of blooms) {
    ellipS(g, step, bx, by, bz, 3.2, 3.2, 2.2, col, 'foliage');
    boxS(g, step, bx - 1, by - 1, bz + 1, bx + 1, by + 1, bz + 2, bloomCenter, 'foliage');
  }

  opts?.inspectGrid?.(g, 'root');

  const h = finish(resolvedId, g, { ...opts, lodLevel: lod, lod, lodStep: step }, {
    spec,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
  if (h && typeof h === 'object') {
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
