/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/standalone/w8_atomic_c8_fest_winter_pine_wreath_arch.js
 * Standalone Wave S2W8D-AN02 furnishing module:
 * `c8_fest_winter_pine_wreath_arch` (松枝花环门 / Evergreen Pine and Holly Arch).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_winter_pine_wreath_arch';

const VOXEL_SIZE = 0.02;
const DIM_X = 112; // 2.24m
const DIM_Y = 128; // 2.56m
const DIM_Z = 44; // 0.88m

export const spec = Object.freeze({
  id: entryId,
  name: '松枝花环门',
  nameZh: '松枝花环门',
  nameEn: 'Evergreen Pine and Holly Arch',
  lore: '积雪灰岩石墩托起裹满苍翠冷杉枝与红冬青果的迎宾拱架，正中扎大红绸结并悬黄铜清铃与松枝花环，跨过门下满鼻松脂清香。',
  category: 'furnishing',
  familyId: 'seasonal_festivals_and_fairs',
  variantId: 'winter_pine_wreath_arch',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 2.24,
  footprintD: 0.88,
  totalHeightM: 2.56,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['festival', 'winter', 'arch', 'wreath', 'pine', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_arch_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.92, z: 0.16 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.72 }) }),
  }),
  Object.freeze({
    id: 'sock_arch_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 0.52 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 1.32, z: 0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 0.68 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clue_wreath_arch_emblem',
      kind: 'clue',
      socket: 'sock_arch_clue',
      at: Object.freeze([0.0, 1.92, 0.16]),
    }),
    Object.freeze({
      id: 'display_arch_ornament',
      kind: 'display',
      socket: 'sock_arch_display',
      at: Object.freeze([-0.68, 1.32, 0.18]),
      accepts: Object.freeze(['ornament', 'ribbon']),
      clearanceM: Object.freeze([0.4, 0.4, 0.3]),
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
    materialKeys: ['stone', 'timber', 'foliage', 'snow', 'fabric', 'brass'],
  });

  const stoneDark = 0x545a62;
  const stoneMid = 0x767d86;
  const timberDark = 0x4e321e;
  const timberMid = 0x6f4a2e;
  const pineDark = 0x1e4a2b;
  const pineMid = 0x2d683b;
  const pineBright = 0x3e824c;
  const snowCol = 0xedf2f6;
  const ribbonRed = 0xb8222a;
  const ribbonBright = 0xd6343c;
  const berryRed = 0xc91e28;
  const brassGold = 0xd4a644;

  const cx = 56;
  const cz = 22;

  // 1. Twin snow-dusted stone pier bases grounded at y = 0 + timber arch posts
  for (const px of [16, 95]) {
    boxS(g, step, px - 8, 0, cz - 10, px + 8, 12, cz + 10, stoneDark, 'stone');
    boxS(g, step, px - 7, 13, cz - 9, px + 7, 17, cz + 9, stoneMid, 'stone');
    boxS(g, step, px - 8, 18, cz - 10, px + 8, 20, cz + 10, snowCol, 'snow');
    // Timber upright column
    boxS(g, step, px - 4, 20, cz - 4, px + 4, 92, cz + 4, timberDark, 'timber');
    boxS(g, step, px - 3, 20, cz - 3, px + 3, 92, cz + 3, timberMid, 'timber');
  }

  // 2. Curved timber arch lintel bridging both columns
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI;
    const ax = cx + Math.cos(a) * 40;
    const ay = 82 + Math.sin(a) * 30;
    boxS(g, step, ax - 3, ay - 3, cz - 4, ax + 3, ay + 3, cz + 4, timberDark, 'timber');
  }

  // 3. Dense snow-dusted evergreen pine boughs wrapping columns & arch
  for (const px of [16, 95]) {
    for (let y = 26; y <= 88; y += 8) {
      const col = (y / 8) % 2 === 0 ? pineDark : pineMid;
      ellipS(g, step, px, y, cz, 7.5, 5.5, 7.5, col, 'foliage');
      if (y % 16 === 0) {
        boxS(g, step, px - 3, y + 3, cz - 3, px + 3, y + 5, cz + 5, snowCol, 'snow');
      }
    }
    // Holly berries along columns
    for (const [by, bz] of [[38, cz + 7], [56, cz + 7], [74, cz + 7]]) {
      boxS(g, step, px - 1, by, bz - 1, px + 1, by + 2, bz + 1, berryRed, 'foliage');
    }
  }

  // Arch garland boughs + snow dusting
  for (let i = 0; i <= 26; i++) {
    const a = (i / 26) * Math.PI;
    const ax = cx + Math.cos(a) * 40;
    const ay = 82 + Math.sin(a) * 30;
    const col = i % 3 === 0 ? pineBright : i % 2 === 0 ? pineMid : pineDark;
    ellipS(g, step, ax, ay, cz, 6.5, 5.5, 6.5, col, 'foliage');
    if (i % 2 === 0 && Math.sin(a) > 0.35) {
      boxS(g, step, ax - 3, ay + 4, cz - 3, ax + 3, ay + 6, cz + 4, snowCol, 'snow');
    }
    if (i % 4 === 1) {
      boxS(g, step, ax - 1, ay - 2, cz + 6, ax + 1, ay, cz + 7, berryRed, 'foliage');
    }
  }

  // 4. Crimson ribbon bow at top center of arch
  boxS(g, step, cx - 4, 110, cz + 3, cx + 4, 118, cz + 9, ribbonRed, 'fabric');
  ellipS(g, step, cx - 10, 115, cz + 6, 7, 4.5, 3, ribbonBright, 'fabric');
  ellipS(g, step, cx + 10, 115, cz + 6, 7, 4.5, 3, ribbonBright, 'fabric');
  // Trailing ribbon tails
  boxS(g, step, cx - 7, 98, cz + 6, cx - 3, 111, cz + 8, ribbonRed, 'fabric');
  boxS(g, step, cx + 3, 98, cz + 6, cx + 7, 111, cz + 8, ribbonRed, 'fabric');

  // 5. Central hanging pine wreath & brass bells
  const wreathCy = 94;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const wx = cx + Math.cos(a) * 11;
    const wy = wreathCy + Math.sin(a) * 11;
    ellipS(g, step, wx, wy, cz + 2, 3.2, 3.2, 3, i % 2 === 0 ? pineMid : pineBright, 'foliage');
    if (i % 5 === 0) {
      boxS(g, step, wx - 1, wy - 1, cz + 5, wx + 1, wy + 1, cz + 6, berryRed, 'foliage');
    }
  }
  // Golden bell hanging inside wreath center
  boxS(g, step, cx - 1, wreathCy + 3, cz + 1, cx + 1, wreathCy + 8, cz + 3, brassGold, 'brass');
  ellipS(g, step, cx, wreathCy - 1, cz + 2, 4, 4.5, 4, brassGold, 'brass');
  boxS(g, step, cx - 5, wreathCy - 5, cz - 2, cx + 5, wreathCy - 3, cz + 6, brassGold, 'brass');

  // Side brass bells flanking the arch
  for (const bx of [30, 81]) {
    boxS(g, step, bx - 1, 90, cz + 1, bx + 1, 96, cz + 3, ribbonRed, 'fabric');
    ellipS(g, step, bx, 86, cz + 2, 3.2, 3.5, 3.2, brassGold, 'brass');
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
