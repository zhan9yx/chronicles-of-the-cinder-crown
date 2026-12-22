/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/standalone/w8_atomic_c7_apex_part_riptide_seawyrm.js
 * Standalone Wave S2W8D-AN03 relic module:
 * `c7_apex_part_riptide_seawyrm` (海蛇逆浪鳞 / Riptide Seawyrm Reverse Scale).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_apex_part_riptide_seawyrm';

const VOXEL_SIZE = 0.01;
const DIM_X = 72; // 0.72m
const DIM_Y = 76; // 0.76m
const DIM_Z = 60; // 0.60m

export const spec = Object.freeze({
  id: entryId,
  name: '海蛇逆浪鳞',
  nameZh: '海蛇逆浪鳞',
  nameEn: 'Riptide Seawyrm Reverse Scale',
  lore: '自深海霸主逆浪海蛇背脊剥取的巨大层叠青碧龙鳞，边缘生有珍珠白锯齿骨棘，嵌装于沧桑浮木楔座之上。',
  category: 'relic',
  familyId: 'mh_apex_monsters_and_gear',
  variantId: 'riptide_seawyrm',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 0.72,
  footprintD: 0.6,
  totalHeightM: 0.76,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['monster_part', 'apex', 'seawyrm', 'scale', 'trophy', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_seawyrm_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.38 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.42, z: 0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.48 }) }),
  }),
  Object.freeze({
    id: 'sock_seawyrm_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.34 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.14, y: 0.22, z: 0.16 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0, z: 0.44 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'resource_seawyrm_scale',
      kind: 'resource',
      socket: 'sock_seawyrm_resource',
      at: Object.freeze([0.0, 0.42, 0.06]),
    }),
    Object.freeze({
      id: 'clue_seawyrm_ridge',
      kind: 'clue',
      socket: 'sock_seawyrm_clue',
      at: Object.freeze([0.14, 0.22, 0.16]),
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
    materialKeys: ['timber', 'scale', 'stone', 'brass'],
  });

  const driftDark = 0x5c5349;
  const driftMid = 0x7b7166;
  const driftPale = 0x9b9082;
  const stoneBase = 0x4c545c;
  const brassCol = 0xc99c46;
  const scaleDeep = 0x0f4d5e;
  const scaleTeal = 0x1a7f8c;
  const scaleBright = 0x2fb0b8;
  const pearlWhite = 0xe8f2f2;
  const pearlShade = 0xb8d4d6;

  // 1. Driftwood wedge mounting plinth grounded at y = 0
  boxS(g, step, 8, 0, 10, 63, 4, 49, stoneBase, 'stone');
  for (let z = 12; z <= 47; z += step) {
    const t = (z - 12) / 35;
    const h = Math.round(18 - t * 10);
    const col = z % 6 < 2 ? driftDark : z % 6 < 4 ? driftMid : driftPale;
    boxS(g, step, 12, 5, z, 59, h, z + step - 1, col, 'timber');
  }
  // Brass specimen nameplate on front slope
  boxS(g, step, 25, 6, 46, 46, 11, 48, brassCol, 'brass');
  // Twin rear timber cradle pegs
  boxS(g, step, 20, 15, 16, 25, 28, 22, driftDark, 'timber');
  boxS(g, step, 46, 15, 16, 51, 28, 22, driftDark, 'timber');

  // 2. Large overlapping curved sea-serpent dorsal scale fan
  const layers = [
    { cy: 26, cz: 34, rx: 22, ry: 12, rz: 4.5, col: scaleDeep },
    { cy: 36, cz: 30, rx: 20, ry: 13, rz: 4.5, col: scaleTeal },
    { cy: 47, cz: 26, rx: 17, ry: 12, rz: 4.2, col: scaleBright },
    { cy: 56, cz: 22, rx: 12, ry: 10, rz: 3.8, col: scaleTeal },
  ];
  for (const l of layers) {
    ellipS(g, step, 36, l.cy, l.cz, l.rx, l.ry, l.rz, l.col, 'scale');
    // Pearl-white beveled rim highlight across bottom arc
    for (let x = 36 - l.rx + 2; x <= 36 + l.rx - 2; x += step) {
      const dx = (x - 36) / l.rx;
      const arcY = Math.round(l.cy - Math.sqrt(Math.max(0, 1 - dx * dx)) * l.ry * 0.88);
      boxS(g, step, x, arcY, l.cz + 3, x + step - 1, arcY + 1, l.cz + 4, pearlShade, 'scale');
    }
  }

  // 3. Serrated pearl-and-teal dorsal ridge spines curving upward
  const spines = [
    [36, 30, 38, 12],
    [25, 38, 34, 11],
    [47, 38, 34, 11],
    [36, 48, 31, 14],
    [22, 48, 28, 10],
    [50, 48, 28, 10],
    [36, 62, 24, 12],
  ];
  for (const [sx, sy, sz, h] of spines) {
    for (let dy = 0; dy < h; dy += step) {
      const t = dy / h;
      const w = Math.max(1, Math.round(3 * (1 - t)));
      const col = t > 0.55 ? pearlWhite : t > 0.25 ? pearlShade : scaleBright;
      boxS(g, step, sx - w, sy + dy, sz - Math.round(t * 4) - 1, sx + w, sy + dy + step - 1, sz - Math.round(t * 4) + 1, col, 'scale');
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
