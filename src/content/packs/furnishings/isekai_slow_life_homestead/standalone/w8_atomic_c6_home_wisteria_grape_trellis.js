/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/standalone/w8_atomic_c6_home_wisteria_grape_trellis.js
 * Standalone Wave S2W8D-AN02 furnishing module:
 * `c6_home_wisteria_grape_trellis` (紫藤葡萄架 / Wisteria & Grape Pergola Trellis).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_wisteria_grape_trellis';

const VOXEL_SIZE = 0.02;
const DIM_X = 112; // 2.24m
const DIM_Y = 120; // 2.40m
const DIM_Z = 76; // 1.52m

export const spec = Object.freeze({
  id: entryId,
  name: '紫藤葡萄架',
  nameZh: '紫藤葡萄架',
  nameEn: 'Wisteria & Grape Pergola Trellis',
  lore: '四根青石柱础托起粗壮杉木花架，横梁间缠绕苍劲紫藤与葡萄老蔓，垂落串串淡紫花穗与饱满紫黑葡萄。',
  category: 'furnishing',
  familyId: 'homestead_farm_livestock',
  variantId: 'wisteria_grape_trellis',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 2.24,
  footprintD: 1.52,
  totalHeightM: 2.4,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['homestead', 'trellis', 'wisteria', 'grape', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_trellis_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.52, z: 0.16 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 0.88 }) }),
  }),
  Object.freeze({
    id: 'sock_trellis_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.64 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.44, z: -0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.8 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'resource_grapes_wisteria',
      kind: 'resource',
      socket: 'sock_trellis_resource',
      at: Object.freeze([-0.45, 1.52, 0.16]),
    }),
    Object.freeze({
      id: 'rest_trellis_bench',
      kind: 'rest',
      socket: 'sock_trellis_rest',
      at: Object.freeze([0.0, 0.44, -0.18]),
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
    materialKeys: ['stone', 'timber', 'foliage'],
  });

  const stoneDark = 0x565c63;
  const stoneMid = 0x767d85;
  const cedarDark = 0x4f3320;
  const cedarMid = 0x704b2f;
  const cedarLight = 0x8c623e;
  const vineBark = 0x5a402c;
  const leafDark = 0x2d5e2e;
  const leafMid = 0x428538;
  const leafBright = 0x62ab48;
  const wisteriaDeep = 0x7c4dad;
  const wisteriaMid = 0xa072cf;
  const wisteriaPale = 0xcbb0eb;
  const grapeDark = 0x3b1f4e;
  const grapeMid = 0x562b70;

  // 1. Four carved stone plinths grounded at y = 0 + cedar pergola posts
  const posts = [
    [12, 12],
    [99, 12],
    [12, 63],
    [99, 63],
  ];
  for (const [px, pz] of posts) {
    boxS(g, step, px - 6, 0, pz - 6, px + 6, 5, pz + 6, stoneDark, 'stone');
    boxS(g, step, px - 4, 6, pz - 4, px + 4, 9, pz + 4, stoneMid, 'stone');
    boxS(g, step, px - 3, 10, pz - 3, px + 3, 98, pz + 3, cedarDark, 'timber');
    boxS(g, step, px - 2, 10, pz - 3, px + 2, 98, pz - 3, cedarMid, 'timber');
  }

  // Ground stepping stones under arbor
  for (const [sx, sz] of [[34, 38], [56, 40], [78, 37]]) {
    ellipS(g, step, sx, 1, sz, 9, 1.5, 7, stoneMid, 'stone');
  }

  // Rustic rear garden bench under the pergola shade (rest port)
  boxS(g, step, 30, 0, 20, 35, 19, 32, cedarDark, 'timber');
  boxS(g, step, 76, 0, 20, 81, 19, 32, cedarDark, 'timber');
  boxS(g, step, 26, 20, 18, 85, 22, 34, cedarLight, 'timber');
  boxS(g, step, 28, 22, 18, 83, 22, 20, cedarMid, 'timber');

  // Side lattice trellis rails on left and right ends
  for (const lx of [12, 99]) {
    for (const y of [28, 44, 60, 76]) {
      boxS(g, step, lx - 1, y, 15, lx + 1, y + 1, 60, cedarMid, 'timber');
    }
    for (const z of [24, 38, 52]) {
      boxS(g, step, lx - 1, 24, z, lx + 1, 84, z + 1, cedarMid, 'timber');
    }
  }

  // 2. Overhead main beams & cross rafters with cantilevered tails
  for (const pz of [12, 63]) {
    boxS(g, step, 4, 96, pz - 3, 107, 101, pz + 3, cedarMid, 'timber');
    boxS(g, step, 4, 95, pz - 2, 107, 96, pz + 2, cedarDark, 'timber');
  }
  for (let rx = 10; rx <= 102; rx += 13) {
    boxS(g, step, rx - 1, 102, 4, rx + 1, 105, 71, cedarLight, 'timber');
  }
  // Longitudinal purlin laths
  for (const pz of [22, 38, 54]) {
    boxS(g, step, 8, 106, pz - 1, 103, 107, pz + 1, cedarMid, 'timber');
  }
  // Diagonal corner knee braces
  for (const [px, dirX] of [[12, 1], [99, -1]]) {
    for (const pz of [12, 63]) {
      for (let i = 0; i <= 12; i += step) {
        const bx = px + dirX * i;
        const by = 82 + i;
        boxS(g, step, bx - 1, by, pz - 1, bx + 1, by + 2, pz + 1, cedarMid, 'timber');
      }
    }
  }

  // 3. Climbing gnarled grape & wisteria woody vines up front posts
  for (const [vx, vz] of [[14, 15], [97, 60]]) {
    for (let y = 8; y <= 98; y += step) {
      const sw = Math.round(Math.sin(y * 0.14) * 2.5);
      const cw = Math.round(Math.cos(y * 0.11) * 2.5);
      boxS(g, step, vx + sw - 1, y, vz + cw - 1, vx + sw + 1, y + step, vz + cw + 1, vineBark, 'timber');
    }
  }

  // 4. Lush overhead leafy grape vine canopy
  for (let x = 10; x <= 102; x += 12) {
    for (let z = 12; z <= 64; z += 12) {
      const h = hash(x, 108, z);
      const col = h < 0.35 ? leafDark : h < 0.72 ? leafMid : leafBright;
      ellipS(g, step, x, 108 + Math.round(h * 3), z, 8 + h * 3, 4.5, 8 + h * 2, col, 'foliage');
    }
  }

  // 5. Cascading purple wisteria racemes hanging beneath rafters
  for (let i = 0; i < 18; i++) {
    const wx = 16 + ((i * 19) % 80);
    const wz = 14 + ((i * 23) % 48);
    const len = 14 + ((i * 7) % 18);
    for (let dy = 0; dy < len; dy += step) {
      const t = dy / len;
      const r = t < 0.5 ? 2 : 1;
      const col = t < 0.33 ? wisteriaDeep : t < 0.68 ? wisteriaMid : wisteriaPale;
      boxS(g, step, wx - r, 102 - dy, wz - r, wx + r, 102 - dy + step - 1, wz + r, col, 'foliage');
    }
  }

  // 6. Hanging dark-purple grape clusters
  const grapeSpots = [
    [28, 92, 24],
    [42, 94, 48],
    [58, 93, 30],
    [72, 92, 52],
    [84, 94, 22],
    [35, 91, 56],
    [66, 91, 18],
  ];
  for (const [gx, gy, gz] of grapeSpots) {
    ellipS(g, step, gx, gy, gz, 3, 4, 3, grapeDark, 'foliage');
    ellipS(g, step, gx, gy - 4, gz, 2.2, 3, 2.2, grapeMid, 'foliage');
    boxS(g, step, gx - 1, gy + 4, gz - 1, gx + 1, gy + 10, gz + 1, leafDark, 'foliage');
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
