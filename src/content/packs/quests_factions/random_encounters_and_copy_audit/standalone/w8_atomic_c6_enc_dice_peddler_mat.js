/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/standalone/w8_atomic_c6_enc_dice_peddler_mat.js
 * Standalone Wave S2W8D-AN08 random encounter prop module:
 * `c6_enc_dice_peddler_mat` (骰商地摊 / Dice Peddler Mat).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c6_enc_dice_peddler_mat';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.012;
const DIM_X = 96; // 1.152m
const DIM_Y = 48; // 0.576m
const DIM_Z = 80; // 0.96m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '骰商地摊',
  nameZh: '骰商地摊',
  nameEn: 'Dice Peddler Mat',
  lore: '夯土路边铺开的绯红赭黄流苏织毯，上置皮革骰盅、象牙釉质骰子与铜钱堆，旁摆折叠木箱坐凳。',
  category: 'prop',
  packId: 'pack_c6_random_encounters_and_copy_audit',
  variantId: 'dice_peddler_mat',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.152,
  footprintD: 0.96,
  totalHeightM: 0.576,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['encounter', 'dice', 'peddler', 'mat', 'crate', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_dice_surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 0.52 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0.08, z: 0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 0.66 }) }),
  }),
  Object.freeze({
    id: 'sock_dice_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.3, y: 0.44, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.44, y: 0, z: 0.62 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'surface_dice_carpet',
      kind: 'surface',
      socket: 'sock_dice_surface',
      at: Object.freeze([-0.14, 0.08, 0.06]),
      accepts: Object.freeze(['dice', 'coin', 'coin_pouch', 'ancient_coins', 'tally_chips', 'parlor_game']),
      clearanceM: Object.freeze([0.5, 0.25, 0.5]),
    }),
    Object.freeze({
      id: 'counter_peddler_crate',
      kind: 'counter',
      socket: 'sock_dice_counter',
      at: Object.freeze([0.3, 0.44, 0.0]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

function boxS(g, step, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.min(x0, x1) / step)));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1) / step)));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.min(y0, y1) / step)));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1) / step)));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.min(z0, z1) / step)));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1) / step)));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

export function build(idOrOpts = ENTRY_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : ENTRY_ID;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['soil', 'fabric', 'silk', 'leather', 'glaze', 'brass', 'timber'],
  });

  const earthDark = 0x5c4632;
  const earthMid = 0x735940;
  const crimsonDeep = 0x7c1e24;
  const crimsonRich = 0xa82a32;
  const ochreCol = 0xcf9438;
  const fringeCream = 0xe8dbc0;
  const leatherDark = 0x4d2a1c;
  const leatherMid = 0x703e28;
  const ivoryGlaze = 0xefe9d8;
  const pipDark = 0x262220;
  const brassCoin = 0xdcb044;
  const brassDeep = 0xa88028;
  const crateDark = 0x543822;
  const crateMid = 0x7c5534;

  // 1. Packed earth ground patch grounded at y = 0
  boxS(g, step, 2, 0, 4, 93, 2, 75, earthDark, 'soil');
  boxS(g, step, 6, 3, 8, 89, 3, 71, earthMid, 'soil');

  // 2. Fringed crimson-and-ochre woven carpet mat (x = 8..60, z = 12..66)
  for (let z = 12; z <= 66; z += step) {
    for (let x = 8; x <= 60; x += step) {
      const border = x <= 11 || x >= 57 || z <= 15 || z >= 63;
      const inner = x <= 14 || x >= 54 || z <= 18 || z >= 60;
      const diamond = Math.abs(x - 34) + Math.abs(z - 39) <= 12;
      const col = border ? crimsonDeep : inner ? ochreCol : diamond ? ochreCol : crimsonRich;
      const mat = inner || diamond ? 'silk' : 'fabric';
      boxS(g, step, x, 4, z, x + step - 1, 5, z + step - 1, col, mat);
    }
  }
  // Tassel fringes along front & back carpet edges
  for (let x = 10; x <= 58; x += step * 2) {
    boxS(g, step, x, 4, 8, x + step - 1, 4, 11, fringeCream, 'silk');
    boxS(g, step, x, 4, 67, x + step - 1, 4, 70, fringeCream, 'silk');
  }

  // 3. Leather dice cup sitting upright on mat (cx=22, cz=26)
  for (let y = 6; y <= 18; y += step) {
    const r = 4.2 + (y - 6) * 0.1;
    for (let z = 20; z <= 32; z += step) {
      for (let x = 16; x <= 28; x += step) {
        const d = Math.hypot(x - 22, z - 26);
        if (d > r || (y >= 12 && d < r - 1.5)) continue;
        const col = y === 18 || y === 6 ? leatherDark : leatherMid;
        boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, col, 'leather');
      }
    }
  }

  // 4. Three carved ivory-tone dice cubes (glaze material, never bone!)
  for (const [dx, dz] of [[32, 34], [39, 30], [36, 44]]) {
    boxS(g, step, dx, 6, dz, dx + 4, 10, dz + 4, ivoryGlaze, 'glaze');
    boxS(g, step, dx + 2, 10, dz + 2, dx + 2, 10, dz + 2, pipDark, 'glaze');
    boxS(g, step, dx + 1, 8, dz + 4, dx + 1, 8, dz + 4, pipDark, 'glaze');
    boxS(g, step, dx + 3, 8, dz + 4, dx + 3, 8, dz + 4, pipDark, 'glaze');
  }

  // 5. Brass coin stacks near front corner
  for (const [cx, cz, h] of [[46, 48, 8], [50, 44, 11], [48, 53, 6]]) {
    boxS(g, step, cx - 2, 6, cz - 2, cx + 2, 6 + h, cz + 2, h % 2 === 0 ? brassCoin : brassDeep, 'brass');
    boxS(g, step, cx - 2, 6 + h, cz - 2, cx + 2, 6 + h, cz + 2, brassCoin, 'brass');
  }

  // 6. Folding wood crate seat on right side (x = 66..90, z = 24..54, y = 4..34)
  for (const [px, pz] of [[67, 25], [87, 25], [67, 51], [87, 51]]) {
    boxS(g, step, px, 4, pz, px + 3, 30, pz + 3, crateDark, 'timber');
  }
  // Slatted crate sides
  for (const sy of [8, 16, 24]) {
    boxS(g, step, 67, sy, 25, 90, sy + 3, 27, crateMid, 'timber');
    boxS(g, step, 67, sy, 51, 90, sy + 3, 53, crateMid, 'timber');
  }
  // Top plank lid
  boxS(g, step, 65, 31, 23, 92, 34, 55, crateMid, 'timber');
  boxS(g, step, 65, 33, 23, 92, 34, 26, crateDark, 'timber');
  // Small folded cushion cloth on crate seat
  boxS(g, step, 69, 35, 28, 88, 37, 50, crimsonRich, 'fabric');

  opts?.inspectGrid?.(g, 'root');

  const h = finish(resolvedId, g, { ...opts, lodLevel: lod, lod, lodStep: step }, {
    spec,
    interactionSockets,
    atomicSpec: ATOMIC_SPEC,
    groundOffsetY: 0,
  });
  if (h && typeof h === 'object') {
    h.interactionSockets = interactionSockets;
    h.atomicSpec = ATOMIC_SPEC;
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  ENTRY_ID,
  entryId,
  spec,
  interactionSockets,
  ATOMIC_SPEC,
  atomicSpec,
  build,
  buildVisual,
});
