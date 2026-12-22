/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/standalone/w8_atomic_c9_har_rattan_picnic_hamper.js
 * Standalone Wave S2W8D-AN09 harvest prop module:
 * `c9_har_rattan_picnic_hamper` (藤编野餐篮 / Rattan Picnic Hamper).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c9_har_rattan_picnic_hamper';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.01;
const DIM_X = 96; // 0.96m
const DIM_Y = 58; // 0.58m
const DIM_Z = 84; // 0.84m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '藤编野餐篮',
  nameZh: '藤编野餐篮',
  nameEn: 'Rattan Picnic Hamper',
  lore: '红白格纹野餐布上搁着配皮带铜扣的藤编提篮，半掀篮盖露出法棍面包、彩釉果盘与两只瓷杯。',
  category: 'prop',
  packId: 'pack_c9_rare_crops_orchards_and_crafts',
  variantId: 'rattan_picnic_hamper',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 0.96,
  footprintD: 0.84,
  totalHeightM: 0.58,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['harvest', 'picnic', 'rattan', 'hamper', 'blanket', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_hamper_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.04, y: 0, z: 0.44 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.04, y: 0.24, z: -0.04 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.04, y: 0, z: 0.58 }) }),
  }),
  Object.freeze({
    id: 'sock_hamper_surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.46 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.2, y: 0.04, z: 0.22 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.6 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_picnic_hamper',
      kind: 'storage',
      socket: 'sock_hamper_storage',
      at: Object.freeze([-0.04, 0.24, -0.04]),
      accepts: Object.freeze(['food', 'mug']),
      slots: 4,
    }),
    Object.freeze({
      id: 'surface_gingham_blanket',
      kind: 'surface',
      socket: 'sock_hamper_surface',
      at: Object.freeze([0.2, 0.04, 0.22]),
      accepts: Object.freeze(['plate', 'cup']),
      clearanceM: Object.freeze([0.4, 0.3, 0.4]),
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

function clearS(g, step, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.min(x0, x1) / step)));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1) / step)));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.min(y0, y1) / step)));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1) / step)));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.min(z0, z1) / step)));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1) / step)));
  g.clearBox(ax, ay, az, bx, by, bz);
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

export function build(idOrOpts = ENTRY_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : ENTRY_ID;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['fabric', 'timber', 'leather', 'brass', 'glaze', 'foliage'],
  });

  const gingRed = 0xc23434;
  const gingPink = 0xe38e88;
  const gingCream = 0xf4ecdc;
  const rattanDark = 0x8a5e32;
  const rattanMid = 0xb4844a;
  const rattanLight = 0xd2a666;
  const leatherDark = 0x522e1d;
  const brassCol = 0xd6a844;
  const breadCrust = 0xc47e36;
  const breadScore = 0xe6bc78;
  const bowlGlaze = 0xe8f0f2;
  const mugCobalt = 0x3b689c;
  const appleRed = 0xc92c2c;
  const pearGreen = 0x7cb042;

  // 1. Folded red-and-cream gingham picnic blanket grounded at y = 0
  for (let z = 6; z <= 77; z += step) {
    for (let x = 6; x <= 89; x += step) {
      const gx = Math.floor(x / 6) % 2;
      const gz = Math.floor(z / 6) % 2;
      const col = gx && gz ? gingRed : gx || gz ? gingPink : gingCream;
      boxS(g, step, x, 0, z, x + step - 1, 2, z + step - 1, col, 'fabric');
    }
  }
  // Slightly folded corner flap on front-right
  boxS(g, step, 68, 3, 62, 87, 3, 75, gingCream, 'fabric');

  // 2. Woven rattan wicker hamper body (x = 18..68, z = 20..52, y = 3..26)
  for (let y = 3; y <= 26; y += step) {
    for (let x = 18; x <= 68; x += step) {
      const weave = ((Math.floor(x / 4) + Math.floor(y / 3)) % 2 === 0);
      const col = weave ? rattanMid : rattanLight;
      boxS(g, step, x, y, 20, x + step - 1, y + step - 1, 52, col, 'timber');
    }
  }
  // Hollow interior cavity with cream lining
  clearS(g, step, 21, 7, 23, 65, 27, 49);
  boxS(g, step, 21, 6, 23, 65, 7, 49, gingCream, 'fabric');
  // Rim braid
  boxS(g, step, 17, 25, 19, 69, 27, 21, rattanDark, 'timber');
  boxS(g, step, 17, 25, 51, 69, 27, 53, rattanDark, 'timber');
  boxS(g, step, 17, 25, 19, 19, 27, 53, rattanDark, 'timber');
  boxS(g, step, 67, 25, 19, 69, 27, 53, rattanDark, 'timber');

  // Front buckled leather straps hanging down hamper front
  for (const sx of [29, 55]) {
    boxS(g, step, sx, 12, 52, sx + 3, 27, 54, leatherDark, 'leather');
    boxS(g, step, sx - 1, 16, 53, sx + 4, 19, 55, brassCol, 'brass');
  }

  // 3. Hinged half-open wicker lid angled backward (hinge at z = 20, y = 27)
  for (let i = 0; i <= 30; i += step) {
    const t = i / 30;
    const ly = Math.round(28 + t * 24);
    const lz = Math.round(20 - t * 14);
    const weave = Math.floor(i / 4) % 2 === 0;
    boxS(g, step, 18, ly, lz, 68, ly + step - 1, lz + 3, weave ? rattanMid : rattanLight, 'timber');
  }
  // Leather lid handle at top edge
  boxS(g, step, 37, 52, 5, 49, 55, 8, leatherDark, 'leather');

  // 4. Inside & beside hamper: baguette bread, glazed fruit bowl, and ceramic mugs
  // Baguette loaf sticking diagonally out of left side of hamper
  for (let i = 0; i <= 22; i += step) {
    const t = i / 22;
    const bx = Math.round(24 + t * 10);
    const by = Math.round(14 + t * 22);
    const bz = Math.round(30 + t * 8);
    boxS(g, step, bx - 3, by, bz - 3, bx + 3, by + step - 1, bz + 3, i % 6 === 0 ? breadScore : breadCrust, 'fabric');
  }

  // Glazed fruit bowl inside right side of hamper
  ellipS(g, step, 52, 14, 36, 9, 4, 9, bowlGlaze, 'glaze');
  ellipS(g, step, 49, 18, 34, 3.2, 3.2, 3.2, appleRed, 'foliage');
  ellipS(g, step, 55, 18, 38, 3.2, 3.5, 3.2, pearGreen, 'foliage');
  ellipS(g, step, 51, 21, 37, 2.8, 2.8, 2.8, appleRed, 'foliage');

  // Two ceramic mugs resting on gingham blanket beside the hamper
  for (const [mx, mz] of [[74, 38], [72, 56]]) {
    boxS(g, step, mx - 3, 3, mz - 3, mx + 3, 12, mz + 3, mugCobalt, 'glaze');
    boxS(g, step, mx - 2, 10, mz - 2, mx + 2, 12, mz + 2, bowlGlaze, 'glaze');
    boxS(g, step, mx + 3, 5, mz - 1, mx + 6, 10, mz + 1, mugCobalt, 'glaze');
  }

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
