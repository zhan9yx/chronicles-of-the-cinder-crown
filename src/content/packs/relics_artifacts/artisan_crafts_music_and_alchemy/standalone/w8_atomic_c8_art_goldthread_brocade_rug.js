/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/standalone/w8_atomic_c8_art_goldthread_brocade_rug.js
 * Standalone Wave S2W8D-AN03 relic module:
 * `c8_art_goldthread_brocade_rug` (金线织锦毯 / Gold-Thread Brocade Tapestry Rug).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_goldthread_brocade_rug';

const VOXEL_SIZE = 0.014;
const DIM_X = 96; // 1.344m
const DIM_Y = 36; // 0.504m
const DIM_Z = 96; // 1.344m

export const spec = Object.freeze({
  id: entryId,
  name: '金线织锦毯',
  nameZh: '金线织锦毯',
  nameEn: 'Gold-Thread Brocade Tapestry Rug',
  lore: '半卷于胡桃木低架滚筒之上的绯红金线织锦挂毯，几何莲纹与宝蓝滚边交织，两端垂缀密实金丝流苏。',
  category: 'relic',
  familyId: 'artisan_crafts_music_and_alchemy',
  variantId: 'goldthread_brocade_rug',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.344,
  footprintD: 1.344,
  totalHeightM: 0.504,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['relic', 'rug', 'brocade', 'tapestry', 'silk', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_rug_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.042, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.84 }) }),
  }),
  Object.freeze({
    id: 'sock_rug_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: -0.68 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.24, z: -0.36 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: -0.8 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_brocade_rug',
      kind: 'display',
      socket: 'sock_rug_display',
      at: Object.freeze([0.0, 0.042, 0.14]),
      accepts: Object.freeze(['relic', 'cushion']),
      clearanceM: Object.freeze([0.6, 0.4, 0.6]),
    }),
    Object.freeze({
      id: 'clue_brocade_pattern',
      kind: 'clue',
      socket: 'sock_rug_clue',
      at: Object.freeze([0.0, 0.24, -0.36]),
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

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['timber', 'fabric', 'silk', 'brass'],
  });

  const walnutDark = 0x4c301e;
  const walnutMid = 0x704a2d;
  const brassCol = 0xd4a644;
  const crimsonDeep = 0x7a1820;
  const crimsonRich = 0xa8242e;
  const goldBright = 0xe6be4c;
  const goldDeep = 0xc29230;
  const indigoCol = 0x20355a;
  const creamSilk = 0xefe2c6;

  // 1. Unrolled patterned crimson-and-gold brocade tapestry rug grounded at y = 0
  for (let z = 18; z <= 86; z += step) {
    for (let x = 10; x <= 85; x += step) {
      const border = x <= 14 || x >= 81 || z >= 82;
      const innerBorder = x <= 19 || x >= 76 || z >= 77;
      const dx = Math.abs(x - 47.5);
      const dz = Math.abs(z - 52);
      const medallion = dx + dz < 16;
      const medInner = dx + dz < 9;
      const diamond = ((x + z) % 12 < 2 || Math.abs(x - z) % 12 < 2) && !border && !innerBorder;

      let col = crimsonRich;
      let mat = 'fabric';
      if (border) {
        col = indigoCol;
        mat = 'fabric';
      } else if (innerBorder) {
        col = (x + z) % 4 < 2 ? goldBright : goldDeep;
        mat = 'silk';
      } else if (medInner) {
        col = dx + dz < 4 ? creamSilk : goldBright;
        mat = 'silk';
      } else if (medallion) {
        col = dx + dz > 13 ? goldBright : crimsonDeep;
        mat = dx + dz > 13 ? 'silk' : 'fabric';
      } else if (diamond) {
        col = goldDeep;
        mat = 'silk';
      }
      boxS(g, step, x, 0, z, x + step - 1, 2, z + step - 1, col, mat);
    }
  }

  // Gold tasseled fringe along front unrolled edge (z = 87..92)
  for (let x = 11; x <= 84; x += step * 2) {
    boxS(g, step, x, 0, 87, x + step - 1, 1, 92, x % 4 === 0 ? goldBright : creamSilk, 'silk');
  }

  // 2. Half-rolled cylinder resting at rear end (z = 12..24, cy = 12)
  const rollCy = 12;
  const rollCz = 18;
  const rollR = 11;
  for (let z = rollCz - rollR; z <= rollCz + rollR; z += step) {
    for (let y = 1; y <= rollCy + rollR; y += step) {
      const d = Math.hypot(z - rollCz, y - rollCy);
      if (d <= rollR) {
        const isCore = d <= 3.5;
        for (let x = 10; x <= 85; x += step) {
          if (isCore) {
            boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, walnutMid, 'timber');
          } else {
            const stripe = (Math.floor(x / 6) % 2 === 0);
            const col = d > rollR - 1.5 && stripe ? goldBright : crimsonRich;
            const mat = col === goldBright ? 'silk' : 'fabric';
            boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, col, mat);
          }
        }
      }
    }
  }

  // 3. Low wooden display roller cradle stands & brass axle caps
  for (const sx of [6, 86]) {
    boxS(g, step, sx, 0, 10, sx + 3, 15, 26, walnutDark, 'timber');
    boxS(g, step, sx - 1, 9, 15, sx + 4, 15, 21, brassCol, 'brass');
  }
  // Exposed walnut axle ends protruding slightly past brass caps
  boxS(g, step, 3, 11, 17, 6, 13, 19, walnutMid, 'timber');
  boxS(g, step, 89, 11, 17, 92, 13, 19, walnutMid, 'timber');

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
