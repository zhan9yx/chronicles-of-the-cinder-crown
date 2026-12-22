/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w8_atomic_c10_frm_mossy_drystone_wall.js
 * Standalone Wave S2W8D-AN05 farmland prop module:
 * `c10_frm_mossy_drystone_wall` (青苔干砌墙 / Mossy Dry-Stacked Fieldstone Wall).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_mossy_drystone_wall';

const VOXEL_SIZE = 0.016;
const DIM_X = 112; // 1.792m
const DIM_Y = 76; // 1.216m
const DIM_Z = 56; // 0.896m

export const spec = Object.freeze({
  id: entryId,
  name: '青苔干砌墙',
  nameZh: '青苔干砌墙',
  nameEn: 'Mossy Dry-Stacked Fieldstone Wall',
  lore: '错落干砌的乡村田界石墙，厚重压顶石长满绒绿青苔，一侧嵌装木制翻越踏梯可供农人歇坐跨越。',
  category: 'prop',
  familyId: 'farmlands_pastures_and_fences',
  variantId: 'mossy_drystone_wall',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.792,
  footprintD: 0.896,
  totalHeightM: 1.216,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['farm', 'wall', 'drystone', 'moss', 'stile', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_wall_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.54 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.48, z: 0.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.68 }) }),
  }),
  Object.freeze({
    id: 'sock_wall_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.88, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0, z: 0.62 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seat_stile_step',
      kind: 'seat',
      socket: 'sock_wall_seat',
      at: Object.freeze([0.42, 0.48, 0.2]),
    }),
    Object.freeze({
      id: 'clue_mossy_coping',
      kind: 'clue',
      socket: 'sock_wall_clue',
      at: Object.freeze([-0.32, 0.88, 0.0]),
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
    materialKeys: ['stone', 'ashlar', 'foliage', 'timber'],
  });

  const stoneDark = 0x52575c;
  const stoneMid = 0x70767c;
  const stoneLight = 0x8d9398;
  const stoneWarm = 0x80796d;
  const mossDark = 0x3b632d;
  const mossBright = 0x5a8c42;
  const woodDark = 0x543822;
  const woodMid = 0x7c5434;

  const cz = 28;

  // 1. Staggered dry-stacked fieldstone boundary wall grounded at y = 0 (battered taper)
  const courses = [
    { y0: 0, y1: 11, zHalf: 13 },
    { y0: 12, y1: 22, zHalf: 12 },
    { y0: 23, y1: 33, zHalf: 11 },
    { y0: 34, y1: 44, zHalf: 10 },
    { y0: 45, y1: 53, zHalf: 9 },
  ];
  for (let c = 0; c < courses.length; c++) {
    const course = courses[c];
    const xOffset = (c % 2) * 7;
    for (let x = 4; x <= 107; x += 14) {
      const x0 = Math.max(4, x - (c % 2 === 1 ? 4 : 0) + (xOffset % 3));
      const x1 = Math.min(107, x0 + 12);
      const h = hash(x0, c, cz);
      const col = h < 0.28 ? stoneDark : h < 0.58 ? stoneMid : h < 0.8 ? stoneLight : stoneWarm;
      boxS(g, step, x0, course.y0, cz - course.zHalf, x1, course.y1, cz + course.zHalf, col, 'stone');
    }
  }

  // 2. Vertical slanted coping stones capping the wall crest (y = 54..62)
  for (let x = 4; x <= 106; x += 6) {
    const h = hash(x, 58, cz);
    const topY = 60 + Math.round(h * 4);
    const col = h < 0.4 ? stoneMid : h < 0.78 ? stoneLight : stoneWarm;
    boxS(g, step, x, 54, cz - 10, x + 4, topY, cz + 10, col, 'ashlar');
  }

  // 3. Velvet moss patches draped over coping and crevices
  const mossSpots = [
    [16, 61, cz + 3, 7, 3, 6, mossBright],
    [34, 58, cz - 2, 8, 3.5, 7, mossDark],
    [54, 62, cz + 2, 6, 2.5, 5, mossBright],
    [26, 33, cz + 11, 6, 4, 2, mossDark],
    [68, 22, cz - 12, 7, 4, 2, mossBright],
    [92, 44, cz + 10, 6, 3, 2, mossDark],
  ];
  for (const [mx, my, mz, rx, ry, rz, col] of mossSpots) {
    ellipS(g, step, mx, my, mz, rx, ry, rz, col, 'foliage');
  }

  // 4. Wooden stile step built into right side (x = 70..94, front & back steps + side rails)
  // Front wooden support posts grounded at y = 0
  boxS(g, step, 72, 0, cz + 14, 76, 30, cz + 18, woodDark, 'timber');
  boxS(g, step, 88, 0, cz + 14, 92, 30, cz + 18, woodDark, 'timber');
  // Broad horizontal seat/step plank protruding front & back over wall crest
  boxS(g, step, 68, 28, cz + 12, 96, 32, cz + 24, woodMid, 'timber');
  boxS(g, step, 68, 28, cz - 24, 96, 32, cz - 12, woodMid, 'timber');
  // Lower rear step support
  boxS(g, step, 72, 0, cz - 18, 76, 30, cz - 14, woodDark, 'timber');
  boxS(g, step, 88, 0, cz - 18, 92, 30, cz - 14, woodDark, 'timber');
  // Through-wall stile stepping plank resting cleanly across top
  boxS(g, step, 70, 56, cz - 14, 94, 59, cz + 14, woodMid, 'timber');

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
