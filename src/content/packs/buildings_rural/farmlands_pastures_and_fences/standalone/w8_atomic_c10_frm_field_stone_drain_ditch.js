/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w8_atomic_c10_frm_field_stone_drain_ditch.js
 * Standalone Wave S2W8D-AN05 farmland prop module:
 * `c10_frm_field_stone_drain_ditch` (田埂排水沟 / Field Stone Drainage Ditch).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_field_stone_drain_ditch';

const VOXEL_SIZE = 0.016;
const DIM_X = 96; // 1.536m
const DIM_Y = 36; // 0.576m
const DIM_Z = 104; // 1.664m

export const spec = Object.freeze({
  id: entryId,
  name: '田埂排水沟',
  nameZh: '田埂排水沟',
  nameEn: 'Field Stone Drainage Ditch',
  lore: '田埂间干砌青石灌溉排水沟渠，两侧护坡筑有生苔卵石墙与草皮土埂，中段横搭一块厚青板石踏步桥。',
  category: 'prop',
  familyId: 'farmlands_pastures_and_fences',
  variantId: 'field_stone_drain_ditch',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.536,
  footprintD: 1.664,
  totalHeightM: 0.576,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['farm', 'ditch', 'culvert', 'stone', 'irrigation', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_ditch_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.14, z: 0.48 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 1.0 }) }),
  }),
  Object.freeze({
    id: 'sock_ditch_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.38, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 0.0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water_drain_channel',
      kind: 'water',
      socket: 'sock_ditch_water',
      at: Object.freeze([0.0, 0.14, 0.48]),
    }),
    Object.freeze({
      id: 'clue_slate_stepping_slab',
      kind: 'clue',
      socket: 'sock_ditch_clue',
      at: Object.freeze([0.0, 0.38, 0.0]),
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

function clearS(g, step, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.min(x0, x1) / step)));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1) / step)));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.min(y0, y1) / step)));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1) / step)));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.min(z0, z1) / step)));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1) / step)));
  g.clearBox(ax, ay, az, bx, by, bz);
}

function hash(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['stone', 'ashlar', 'soil', 'foliage'],
  });

  const soilDark = 0x4b3826;
  const soilMid = 0x624a33;
  const turfDark = 0x3b6930;
  const turfBright = 0x588a42;
  const stoneDark = 0x4b5156;
  const stoneMid = 0x6a7178;
  const stoneLight = 0x899096;
  const slateTop = 0x5a626a;
  const slateRim = 0x7b838b;
  const mossCol = 0x487536;

  // 1. Grounded soil bed & dry stone-lined irrigation channel floor
  boxS(g, step, 2, 0, 2, 93, 4, 101, soilDark, 'soil');
  // Outer grass turf berms flanking the ditch
  boxS(g, step, 2, 5, 2, 24, 18, 101, soilMid, 'soil');
  boxS(g, step, 71, 5, 2, 93, 18, 101, soilMid, 'soil');
  boxS(g, step, 2, 19, 2, 24, 22, 101, turfDark, 'foliage');
  boxS(g, step, 71, 19, 2, 93, 22, 101, turfDark, 'foliage');
  // Brighter turf tufts along berm shoulders
  for (let z = 6; z <= 96; z += 10) {
    boxS(g, step, 6, 22, z, 18, 24, z + 5, turfBright, 'foliage');
    boxS(g, step, 77, 22, z + 2, 89, 24, z + 7, turfBright, 'foliage');
  }

  // 2. Mossy cobble retaining walls lining both sides of the ditch (x = 22..31 & 64..73)
  for (let z = 2; z <= 101; z += step * 2) {
    for (let y = 5; y <= 20; y += step * 2) {
      const hL = hash(26, y, z);
      const hR = hash(68, y, z);
      const colL = hL < 0.25 ? mossCol : hL < 0.6 ? stoneMid : stoneDark;
      const colR = hR < 0.25 ? mossCol : hR < 0.6 ? stoneMid : stoneLight;
      boxS(g, step, 23, y, z, 31, y + step * 2 - 1, z + step * 2 - 1, colL, hL < 0.25 ? 'foliage' : 'stone');
      boxS(g, step, 64, y, z, 72, y + step * 2 - 1, z + step * 2 - 1, colR, hR < 0.25 ? 'foliage' : 'stone');
    }
  }
  // Stone channel floor paving slabs (strictly dry stone, zero static blue water)
  boxS(g, step, 32, 4, 2, 63, 6, 101, stoneDark, 'stone');
  for (let z = 6; z <= 96; z += 8) {
    boxS(g, step, 34, 6, z, 61, 6, z + 5, z % 16 === 6 ? stoneMid : stoneDark, 'ashlar');
  }
  // Carve hollow central channel clearly open
  clearS(g, step, 32, 7, 2, 63, 35, 101);

  // Scattered mossy river cobbles along inner edges
  for (const [cx, cz] of [[34, 14], [60, 26], [35, 76], [59, 86]]) {
    boxS(g, step, cx - 2, 6, cz - 2, cx + 2, 9, cz + 2, stoneLight, 'stone');
  }

  // 3. Flat slate stepping bridge slab across the middle (z = 40..63)
  boxS(g, step, 18, 21, 40, 77, 25, 63, slateTop, 'ashlar');
  boxS(g, step, 18, 26, 40, 77, 27, 63, slateRim, 'ashlar');
  // Moss tucked under bridge slab edges
  boxS(g, step, 24, 19, 39, 32, 22, 41, mossCol, 'foliage');
  boxS(g, step, 63, 19, 62, 71, 22, 64, mossCol, 'foliage');
  // Approach stepping stones on berm tops
  boxS(g, step, 8, 22, 44, 17, 25, 59, stoneLight, 'stone');
  boxS(g, step, 78, 22, 44, 87, 25, 59, stoneLight, 'stone');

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
