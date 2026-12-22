/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c5_qf_faction_free_road_wardens_banner.js
 * Standalone Wave S2W8D-AN07 faction banner module:
 * `c5_qf_faction_free_road_wardens_banner` (自由路卫旗 / Free Road Wardens Banner).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c5_qf_faction_free_road_wardens_banner';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.016;
const DIM_X = 76; // 1.216m
const DIM_Y = 152; // 2.432m
const DIM_Z = 64; // 1.024m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '自由路卫旗',
  nameZh: '自由路卫旗',
  nameEn: 'Free Road Wardens Banner',
  lore: '风化卵石基座稳托包铁梣木旗杆，高挂赭黄与林绿燕尾呢旗，旗面绣路轮徽记并设铁制悬灯钩。',
  category: 'prop',
  packId: 'pack_c2_quests_factions_contracts',
  variantId: 'faction_free_road_wardens_banner',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.216,
  footprintD: 1.024,
  totalHeightM: 2.432,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['faction', 'road_wardens', 'banner', 'cobble', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_road_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 1.66, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0, z: 0.64 }) }),
  }),
  Object.freeze({
    id: 'sock_road_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 0.52 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 1.28, z: 0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 0.68 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_lantern_hook',
      kind: 'display',
      socket: 'sock_road_display',
      at: Object.freeze([-0.32, 1.66, 0.0]),
      accepts: Object.freeze(['lantern', 'banner']),
      clearanceM: Object.freeze([0.4, 0.5, 0.4]),
    }),
    Object.freeze({
      id: 'text_warden_banner',
      kind: 'text',
      socket: 'sock_road_text',
      at: Object.freeze([0.16, 1.28, 0.06]),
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
    materialKeys: ['stone', 'ashlar', 'timber', 'iron', 'brass', 'fabric', 'silk'],
  });

  const cobbleDark = 0x52565a;
  const cobbleMid = 0x73777a;
  const cobbleLight = 0x909394;
  const ashDark = 0x5a422b;
  const ashMid = 0x7d5e40;
  const ironDark = 0x2b3036;
  const brassCol = 0xcfa244;
  const woolOchre = 0xc98f32;
  const woolForest = 0x28543a;
  const silkCream = 0xefe2c2;

  const px = 28;
  const cz = 32;

  // 1. Weathered cobblestone plinth grounded at y = 0
  boxS(g, step, px - 14, 0, cz - 14, px + 14, 8, cz + 14, cobbleDark, 'stone');
  boxS(g, step, px - 11, 9, cz - 11, px + 11, 15, cz + 11, cobbleMid, 'ashlar');
  boxS(g, step, px - 8, 16, cz - 8, px + 8, 20, cz + 8, cobbleLight, 'ashlar');

  // 2. Iron-shod ashwood banner pole rising from plinth (y = 20..146)
  boxS(g, step, px - 4, 20, cz - 4, px + 4, 30, cz + 4, ironDark, 'iron'); // iron base shoe
  boxS(g, step, px - 2, 31, cz - 2, px + 2, 138, cz + 2, ashMid, 'timber');
  for (const by of [54, 86, 118]) {
    boxS(g, step, px - 3, by, cz - 3, px + 3, by + 3, cz + 3, ironDark, 'iron');
  }
  // Spear-point brass finial
  boxS(g, step, px - 3, 139, cz - 3, px + 3, 143, cz + 3, brassCol, 'brass');
  boxS(g, step, px - 1, 144, cz - 1, px + 1, 149, cz + 1, brassCol, 'brass');

  // Left-side iron lantern hook arm (display port)
  boxS(g, step, px - 20, 108, cz - 1, px - 2, 111, cz + 1, ironDark, 'iron');
  boxS(g, step, px - 20, 102, cz - 1, px - 18, 108, cz + 1, ironDark, 'iron');
  boxS(g, step, px - 21, 100, cz - 1, px - 17, 102, cz + 1, brassCol, 'brass');

  // 3. Horizontal crossbar + swallowtail ochre-and-forest wool banner (right of pole)
  boxS(g, step, px + 2, 126, cz - 1, 68, 129, cz + 1, ashDark, 'timber');
  boxS(g, step, 68, 125, cz - 2, 71, 130, cz + 2, brassCol, 'brass');

  const bLeft = px + 5;
  const bRight = 66;
  const bMidX = (bLeft + bRight) * 0.5;
  const wheelCy = 94;
  for (let y = 42; y <= 125; y += step) {
    const t = (125 - y) / 83;
    for (let x = bLeft; x <= bRight; x += step) {
      const midDist = Math.abs(x - bMidX);
      // Swallowtail notch at bottom
      if (t > 0.78 && midDist < (t - 0.78) * 60) continue;
      const swayZ = Math.round(Math.sin(t * Math.PI * 1.5) * 2.2);
      const isBorder = x <= bLeft + 1 || x >= bRight - 1 || y >= 123;
      const isHalfOchre = x < bMidX;

      // Stylized road-wheel emblem centered at (bMidX, wheelCy)
      const wdx = x - bMidX;
      const wdy = y - wheelCy;
      const wd = Math.hypot(wdx, wdy);
      const isWheelRim = wd >= 7.5 && wd <= 10.5;
      const isWheelHub = wd <= 3.0;
      const isSpoke = wd <= 9.5 && (Math.abs(wdx) <= 1.2 || Math.abs(wdy) <= 1.2 || Math.abs(Math.abs(wdx) - Math.abs(wdy)) <= 1.2);

      let col = isHalfOchre ? woolOchre : woolForest;
      let mat = 'fabric';
      if (isBorder || isWheelRim || isWheelHub || isSpoke) {
        col = silkCream;
        mat = 'silk';
      }
      boxS(g, step, x, y, cz + swayZ - 1, x + step - 1, y + step - 1, cz + swayZ + 1, col, mat);
    }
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
