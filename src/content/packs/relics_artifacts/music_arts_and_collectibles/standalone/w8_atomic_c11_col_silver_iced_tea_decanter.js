/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/standalone/w8_atomic_c11_col_silver_iced_tea_decanter.js
 * Standalone Wave S2W8D-AN06 micro-voxel collectible module:
 * `c11_col_silver_iced_tea_decanter` (银盖冰茶壶组 / Silver-Lidded Iced Tea Decanter Set).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c11_col_silver_iced_tea_decanter';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.008;
const DIM_X = 72; // 0.576m
const DIM_Y = 58; // 0.464m
const DIM_Z = 56; // 0.448m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '银盖冰茶壶组',
  nameZh: '银盖冰茶壶组',
  nameEn: 'Silver-Lidded Iced Tea Decanter Set',
  lore: '八角雕花银托盘上陈设棱纹玻璃冰茶壶，内盛琥珀色茶汤与冰块，配卷纹银柄、铰链尖顶壶盖与两只小巧对杯。',
  category: 'relic',
  packId: 'pack_c11_music_arts_and_collectibles',
  variantId: 'silver_iced_tea_decanter',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 0.576,
  footprintD: 0.448,
  totalHeightM: 0.464,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['collectible', 'tea', 'silver', 'glass', 'decanter', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_decanter_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.34 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.16, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.44 }) }),
  }),
  Object.freeze({
    id: 'sock_decanter_surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0, z: 0.32 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.14, y: 0.04, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0, z: 0.42 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_tea_decanter',
      kind: 'display',
      socket: 'sock_decanter_display',
      at: Object.freeze([-0.06, 0.16, 0.0]),
      accepts: Object.freeze(['cup', 'ice']),
      clearanceM: Object.freeze([0.3, 0.3, 0.3]),
    }),
    Object.freeze({
      id: 'surface_silver_tray',
      kind: 'surface',
      socket: 'sock_decanter_surface',
      at: Object.freeze([0.14, 0.04, 0.08]),
      accepts: Object.freeze(['coaster', 'spoon']),
      clearanceM: Object.freeze([0.25, 0.2, 0.25]),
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

function drawTumbler(g, step, cx, cz, colors) {
  const rOut = 5.5;
  const rIn = 4.0;
  for (let y = 5; y <= 18; y += step) {
    for (let z = cz - 6; z <= cz + 6; z += step) {
      for (let x = cx - 6; x <= cx + 6; x += step) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rOut) continue;
        if (y >= 8 && d < rIn) {
          if (y <= 14) {
            boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, y >= 13 ? colors.iceHighlight : colors.teaAmber, 'glaze');
          }
          continue;
        }
        const col = y === 18 ? colors.silverBright : colors.glassFrost;
        const mat = y === 18 ? 'metal' : 'glass';
        boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, col, mat);
      }
    }
  }
}

export function build(idOrOpts = ENTRY_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : ENTRY_ID;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['metal', 'glass', 'brass', 'glaze'],
  });

  const colors = {
    silverDark: 0x8f98a1,
    silverMid: 0xb8c0c8,
    silverBright: 0xdce2e8,
    brassTrim: 0xcfa44a,
    glassFrost: 0xd2e4e8,
    glassEdge: 0xecf4f7,
    teaAmber: 0xc87424,
    teaDeep: 0x8f4c14,
    iceHighlight: 0xe6f2f6,
  };

  // 1. Octagonal silver tray grounded at y = 0
  const trayCx = 36;
  const trayCz = 28;
  for (let z = 6; z <= 50; z += step) {
    for (let x = 6; x <= 66; x += step) {
      const dx = Math.abs(x - trayCx);
      const dz = Math.abs(z - trayCz);
      if (dx > 28 || dz > 20 || dx * 0.72 + dz > 31) continue;
      const isRim = dx >= 26 || dz >= 18 || dx * 0.72 + dz >= 29;
      boxS(g, step, x, 0, z, x + step - 1, 2, z + step - 1, colors.silverDark, 'metal');
      boxS(g, step, x, 3, z, x + step - 1, 4, z + step - 1, isRim ? colors.silverBright : colors.silverMid, 'metal');
      if (isRim) {
        boxS(g, step, x, 5, z, x + step - 1, 6, z + step - 1, colors.silverBright, 'metal');
      }
    }
  }
  // Tray side ear handles
  for (const hx of [5, 65]) {
    boxS(g, step, hx, 4, 24, hx + 2, 7, 32, colors.brassTrim, 'brass');
  }

  // 2. Fluted glass-and-silver iced tea decanter (left-center: cx=28, cz=28)
  const dCx = 28;
  const dCz = 28;
  // Silver pedestal foot
  for (let y = 5; y <= 9; y += step) {
    const r = y <= 6 ? 11 : 8;
    for (let z = dCz - 12; z <= dCz + 12; z += step) {
      for (let x = dCx - 12; x <= dCx + 12; x += step) {
        if (Math.hypot(x - dCx, z - dCz) <= r) {
          boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, y === 9 ? colors.silverBright : colors.silverDark, 'metal');
        }
      }
    }
  }

  // Fluted amber-tea glass body (y = 10..38)
  for (let y = 10; y <= 38; y += step) {
    const t = (y - 10) / 28;
    const outerR = t < 0.65 ? 9.5 + Math.sin(t * Math.PI) * 3.5 : 10 - (t - 0.65) * 14;
    for (let z = dCz - 14; z <= dCz + 14; z += step) {
      for (let x = dCx - 14; x <= dCx + 14; x += step) {
        const dx = x - dCx;
        const dz = z - dCz;
        const d = Math.hypot(dx, dz);
        if (d > outerR) continue;
        const flute = Math.sin(Math.atan2(dz, dx) * 10) > 0.4 && d > outerR - 1.2;
        if (y <= 28 && d < outerR - 1.6) {
          boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, y <= 18 ? colors.teaDeep : colors.teaAmber, 'glaze');
        } else {
          boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, flute ? colors.glassEdge : colors.glassFrost, 'glass');
        }
      }
    }
  }

  // Silver neck collar + hinged finial lid
  boxS(g, step, dCx - 6, 39, dCz - 6, dCx + 6, 44, dCz + 6, colors.silverMid, 'metal');
  boxS(g, step, dCx - 7, 45, dCz - 7, dCx + 7, 47, dCz + 7, colors.silverBright, 'metal');
  boxS(g, step, dCx - 4, 48, dCz - 4, dCx + 4, 51, dCz + 4, colors.silverMid, 'metal');
  boxS(g, step, dCx - 2, 52, dCz - 2, dCx + 2, 55, dCz + 2, colors.brassTrim, 'brass');

  // Pouring spout on right side (-x/+x -> +x toward tumblers)
  for (let i = 0; i <= 7; i += step) {
    boxS(g, step, dCx + 5 + i, 37 + Math.round(i * 0.5), dCz - 2, dCx + 7 + i, 42 + Math.round(i * 0.5), dCz + 2, colors.silverBright, 'metal');
  }

  // Scrolled silver handle on left side
  for (let i = 0; i <= 20; i += step) {
    const a = (i / 20) * Math.PI;
    const hx = Math.round(dCx - 10 - Math.sin(a) * 6);
    const hy = Math.round(18 + (i / 20) * 23);
    boxS(g, step, hx - 1, hy - 1, dCz - 1, hx + 1, hy + 1, dCz + 1, colors.silverBright, 'metal');
  }

  // 3. Two matching small tumblers on right side of tray
  drawTumbler(g, step, 51, 20, colors);
  drawTumbler(g, step, 52, 36, colors);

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
