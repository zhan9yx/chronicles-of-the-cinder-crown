/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/standalone/w8_atomic_c10_urb_stone_step_planter_pair.js
 * Standalone Wave S2W8D-AN01 furnishing module:
 * `c10_urb_stone_step_planter_pair` (石阶绿植盆 / Stepped Stone Boxwood Planters).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_stone_step_planter_pair';

const VOXEL_SIZE = 0.012;
const DIM_X = 96; // 1.152m
const DIM_Y = 76; // 0.912m
const DIM_Z = 48; // 0.576m

export const spec = Object.freeze({
  id: entryId,
  name: '石阶绿植盆',
  nameZh: '石阶绿植盆',
  nameEn: 'Stepped Stone Boxwood Planters',
  lore: '成对浮雕青石方缸配两级门阶底座，盆内修剪整齐的翠绿黄杨灌木丛点缀金盏小黄花与青苔石沿。',
  category: 'furnishing',
  familyId: 'c10_family_street_lanterns_awnings',
  variantId: 'stone_step_planter_pair',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.152,
  footprintD: 0.576,
  totalHeightM: 0.912,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['urban', 'planter', 'stone', 'foliage', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_planter_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.288, y: 0, z: 0.36 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.288, y: 0.54, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.288, y: 0, z: 0.48 }) }),
  }),
  Object.freeze({
    id: 'sock_planter_surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.36 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.144, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.48 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'resource_planter_blossoms',
      kind: 'resource',
      socket: 'sock_planter_resource',
      at: Object.freeze([-0.288, 0.54, 0.0]),
    }),
    Object.freeze({
      id: 'surface_step_plinth',
      kind: 'surface',
      socket: 'sock_planter_surface',
      at: Object.freeze([0.0, 0.144, 0.0]),
      accepts: Object.freeze(['pot', 'lantern']),
      clearanceM: Object.freeze([0.3, 0.3, 0.3]),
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

function paintStone(base) {
  const br = (base >> 16) & 255;
  const bg = (base >> 8) & 255;
  const bb = base & 255;
  return (x, y, z) => {
    const d = Math.round((hash(x >> 1, y >> 1, z >> 1) - 0.5) * 18);
    const r = Math.max(0, Math.min(255, br + d));
    const gg = Math.max(0, Math.min(255, bg + d));
    const b = Math.max(0, Math.min(255, bb + d));
    return (r << 16) | (gg << 8) | b;
  };
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['stone', 'foliage', 'timber'],
  });

  const stoneDark = paintStone(0x5b6166);
  const stoneMid = paintStone(0x7c8287);
  const stoneCap = paintStone(0x9ea3a6);
  const soilCol = paintStone(0x3f2d20);
  const leafDark = paintStone(0x275e2b);
  const leafMid = paintStone(0x3c8036);
  const leafBright = paintStone(0x5aa644);
  const mossCol = 0x4e7a3b;
  const blossomGold = 0xf2b82e;
  const blossomCoral = 0xe8742c;
  const stemBrown = 0x5c3e24;

  // 1. Two-tier stepped stone plinth grounded at y = 0
  boxS(g, step, 2, 0, 4, 93, 5, 43, stoneDark, 'stone');
  boxS(g, step, 4, 6, 6, 91, 10, 41, stoneMid, 'stone');
  // Center landing slab cap (surface port for lantern/pot)
  boxS(g, step, 34, 11, 10, 61, 12, 37, stoneCap, 'stone');
  // Subtle mossy seams on step edge
  boxS(g, step, 14, 5, 42, 22, 6, 43, mossCol, 'foliage');
  boxS(g, step, 72, 5, 42, 80, 6, 43, mossCol, 'foliage');
  boxS(g, step, 44, 10, 40, 51, 11, 41, mossCol, 'foliage');

  // 2. Twin carved stone planters (left cx=22, right cx=73)
  for (const [idx, cx] of [[0, 22], [1, 73]]) {
    // Foot molding
    boxS(g, step, cx - 14, 11, 10, cx + 14, 14, 38, stoneDark, 'stone');
    // Planter body
    boxS(g, step, cx - 12, 15, 12, cx + 12, 33, 36, stoneMid, 'stone');
    // Carved recessed side panels (front/back)
    clearS(g, step, cx - 8, 19, 12, cx + 8, 29, 13);
    clearS(g, step, cx - 8, 19, 35, cx + 8, 29, 36);
    boxS(g, step, cx - 8, 19, 14, cx + 8, 29, 14, stoneDark, 'stone');
    boxS(g, step, cx - 8, 19, 34, cx + 8, 29, 34, stoneDark, 'stone');
    // Flared carved lip rim
    boxS(g, step, cx - 15, 34, 9, cx + 15, 38, 39, stoneCap, 'stone');
    // Hollow inner soil cavity
    clearS(g, step, cx - 11, 35, 13, cx + 11, 39, 35);
    boxS(g, step, cx - 11, 31, 13, cx + 11, 34, 35, soilCol, 'timber');
    // Corner relief bosses
    for (const bx of [cx - 14, cx + 13]) {
      for (const bz of [10, 37]) {
        boxS(g, step, bx, 15, bz, bx + 1, 33, bz + 1, stoneCap, 'stone');
      }
    }
    // Moss trailing down rim
    boxS(g, step, cx - 13, 32, 38, cx - 9, 35, 39, mossCol, 'foliage');
    boxS(g, step, cx + 8, 31, 38, cx + 11, 34, 39, mossCol, 'foliage');

    // Woody shrub stems
    boxS(g, step, cx - 1, 34, 23, cx + 1, 44, 25, stemBrown, 'timber');
    boxS(g, step, cx - 5, 35, 20, cx - 3, 42, 22, stemBrown, 'timber');
    boxS(g, step, cx + 3, 35, 26, cx + 5, 42, 28, stemBrown, 'timber');

    // Lush layered boxwood shrub canopy
    ellipS(g, step, cx, 46, 24, 13, 9, 12, leafDark, 'foliage');
    ellipS(g, step, cx - 4, 51, 22, 10, 8, 9, leafMid, 'foliage');
    ellipS(g, step, cx + 5, 50, 26, 9, 8, 9, leafMid, 'foliage');
    ellipS(g, step, cx, 57 + (idx * 2), 24, 8, 7, 8, leafBright, 'foliage');
    ellipS(g, step, cx - 1, 63 + (idx * 2), 24, 5, 4, 5, leafBright, 'foliage');

    // Scattered marigold & coral blossoms
    const flowers = [
      [cx - 8, 50, 29, blossomGold],
      [cx + 6, 53, 31, blossomCoral],
      [cx - 2, 60, 29, blossomGold],
      [cx + 3, 62, 21, blossomCoral],
      [cx - 6, 56, 17, blossomGold],
      [cx + 8, 47, 22, blossomGold],
      [cx + 1, 66 + idx * 2, 25, blossomCoral],
      [cx - 9, 46, 24, blossomCoral],
    ];
    for (const [fx, fy, fz, col] of flowers) {
      boxS(g, step, fx - 1, fy - 1, fz - 1, fx + 1, fy + 1, fz + 1, col, 'foliage');
    }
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
