/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/standalone/w8_atomic_c9_har_glass_seedling_terrarium.js
 * Standalone Wave S2W8D-AN09 botanical prop module:
 * `c9_har_glass_seedling_terrarium` (玻璃育苗温室箱 / Wardian Glass Seedling Terrarium).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c9_har_glass_seedling_terrarium';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.012;
const DIM_X = 80; // 0.96m
const DIM_Y = 92; // 1.104m
const DIM_Z = 64; // 0.768m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '玻璃育苗温室箱',
  nameZh: '玻璃育苗温室箱',
  nameEn: 'Wardian Glass Seedling Terrarium',
  lore: '深色胡桃木高架上托起黄铜框斜顶玻璃育苗箱，内铺湿润黑土与苔藓软垫，培育数株含苞珍稀幼苗，顶部设可掀黄铜气窗。',
  category: 'prop',
  packId: 'pack_c9_rare_crops_orchards_and_crafts',
  variantId: 'glass_seedling_terrarium',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 0.96,
  footprintD: 0.768,
  totalHeightM: 1.104,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['flora', 'terrarium', 'glass', 'brass', 'seedling', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_terrarium_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.46 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.56, z: 0.04 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.6 }) }),
  }),
  Object.freeze({
    id: 'sock_terrarium_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.44 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0.68, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.46, y: 0, z: 0.58 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_seedling_bed',
      kind: 'display',
      socket: 'sock_terrarium_display',
      at: Object.freeze([0.0, 0.56, 0.04]),
      accepts: Object.freeze(['seedling', 'pot', 'herb_bundle', 'herb', 'mandrake', 'apothecary_jar', 'produce_basket']),
      clearanceM: Object.freeze([0.35, 0.4, 0.35]),
    }),
    Object.freeze({
      id: 'station_terrarium_tending',
      kind: 'station',
      socket: 'sock_terrarium_station',
      at: Object.freeze([0.24, 0.68, 0.0]),
      domain: 'botany',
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
    materialKeys: ['timber', 'brass', 'glass', 'soil', 'foliage'],
  });

  const walnutDark = 0x432a19;
  const walnutMid = 0x624028;
  const brassBright = 0xd6a642;
  const brassDeep = 0x9f7526;
  const glassPane = 0xd4eceb;
  const loamDark = 0x38281c;
  const loamMid = 0x4e3928;
  const mossDark = 0x34612c;
  const mossBright = 0x589440;
  const saplingGreen = 0x42ad58;
  const bloomPink = 0xec86a4;
  const bloomGold = 0xf2c640;
  const bloomBlue = 0x7cb8e8;

  // 1. Dark walnut stand grounded at y = 0 (y = 0..34)
  for (const [lx, lz] of [[12, 12], [65, 12], [12, 49], [65, 49]]) {
    boxS(g, step, lx, 0, lz, lx + 3, 30, lz + 3, walnutDark, 'timber');
    boxS(g, step, lx - 1, 0, lz - 1, lx + 4, 2, lz + 4, brassDeep, 'brass');
  }
  // Lower stretcher shelf
  boxS(g, step, 14, 10, 14, 65, 12, 49, walnutMid, 'timber');
  // Upper tray apron
  boxS(g, step, 8, 30, 8, 71, 36, 55, walnutDark, 'timber');
  boxS(g, step, 10, 34, 10, 69, 36, 53, walnutMid, 'timber');

  // 2. Dark loam soil bed & moss cushions inside tray (y = 36..44)
  boxS(g, step, 12, 36, 12, 67, 41, 51, loamDark, 'soil');
  boxS(g, step, 14, 41, 14, 65, 42, 49, loamMid, 'soil');
  for (const [mx, mz, rx, col] of [
    [22, 24, 7, mossDark],
    [38, 36, 8, mossBright],
    [56, 26, 7, mossDark],
    [28, 42, 6, mossBright],
    [52, 42, 6, mossDark],
  ]) {
    ellipS(g, step, mx, 43, mz, rx, 2.5, rx - 1, col, 'foliage');
  }

  // 3. Tiny blooming rare saplings inside terrarium
  const saplings = [
    [24, 26, 18, bloomPink],
    [40, 32, 24, bloomGold],
    [56, 28, 16, bloomBlue],
    [32, 40, 12, bloomPink],
  ];
  for (const [sx, sz, h, bloomCol] of saplings) {
    boxS(g, step, sx - 1, 42, sz - 1, sx + 1, 42 + h, sz + 1, walnutMid, 'timber');
    ellipS(g, step, sx, 42 + h, sz, 5, 4, 5, saplingGreen, 'foliage');
    boxS(g, step, sx - 2, 44 + h, sz - 2, sx + 2, 46 + h, sz + 2, bloomCol, 'foliage');
  }

  // 4. Wardian glass-and-brass lower walls (y = 37..66)
  // Corner brass mullions
  for (const [mx, mz] of [[10, 10], [68, 10], [10, 52], [68, 52]]) {
    boxS(g, step, mx, 37, mz, mx + 1, 66, mz + 1, brassDeep, 'brass');
  }
  // Mid brass mullions
  boxS(g, step, 39, 37, 10, 40, 66, 11, brassDeep, 'brass');
  boxS(g, step, 39, 37, 52, 40, 66, 53, brassDeep, 'brass');
  // Eave brass cornice band
  boxS(g, step, 10, 65, 10, 69, 67, 11, brassBright, 'brass');
  boxS(g, step, 10, 65, 52, 69, 67, 53, brassBright, 'brass');
  boxS(g, step, 10, 65, 10, 11, 67, 53, brassBright, 'brass');
  boxS(g, step, 68, 65, 10, 69, 67, 53, brassBright, 'brass');

  // Translucent glass wall panels
  boxS(g, step, 12, 37, 10, 67, 64, 10, glassPane, 'glass');
  boxS(g, step, 12, 37, 53, 67, 64, 53, glassPane, 'glass');
  boxS(g, step, 10, 37, 12, 10, 64, 51, glassPane, 'glass');
  boxS(g, step, 69, 37, 12, 69, 64, 51, glassPane, 'glass');

  // 5. Pitched glass-and-brass Wardian roof (y = 67..86) + hinged open brass vent lid
  for (let dy = 0; dy <= 18; dy += step) {
    const zMin = 10 + dy;
    const zMax = 53 - dy;
    if (zMin > zMax) break;
    // Gable brass rafters on left & right ends
    boxS(g, step, 10, 67 + dy, zMin, 11, 67 + dy + step - 1, zMax, brassDeep, 'brass');
    boxS(g, step, 68, 67 + dy, zMin, 69, 67 + dy + step - 1, zMax, brassDeep, 'brass');
    // Sloped glass roof sheets (leaving front-center vent open)
    const isRearVentGap = dy >= 8 && dy <= 16;
    if (zMin === zMax) {
      boxS(g, step, 10, 67 + dy, zMin - 1, 69, 69 + dy, zMax + 1, brassBright, 'brass');
    } else {
      boxS(g, step, 12, 67 + dy, zMin, 67, 67 + dy + step - 1, zMin, glassPane, 'glass');
      if (!isRearVentGap) {
        boxS(g, step, 12, 67 + dy, zMax, 67, 67 + dy + step - 1, zMax, glassPane, 'glass');
      }
    }
  }
  // Hinged brass vent lid propped open at ridge
  boxS(g, step, 28, 82, 34, 52, 84, 46, brassBright, 'brass');
  boxS(g, step, 30, 83, 36, 50, 83, 44, glassPane, 'glass');
  // Brass roof finial ridge crest
  boxS(g, step, 10, 86, 31, 69, 88, 32, brassBright, 'brass');
  boxS(g, step, 39, 88, 31, 40, 91, 32, brassBright, 'brass');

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
