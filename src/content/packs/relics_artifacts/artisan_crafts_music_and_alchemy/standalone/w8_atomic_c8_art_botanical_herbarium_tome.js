/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/standalone/w8_atomic_c8_art_botanical_herbarium_tome.js
 * Standalone Wave S2W8D-AN03 relic module:
 * `c8_art_botanical_herbarium_tome` (植物标本册 / Botanical Herbarium Folio).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_botanical_herbarium_tome';

const VOXEL_SIZE = 0.01;
const DIM_X = 76; // 0.76m
const DIM_Y = 64; // 0.64m
const DIM_Z = 56; // 0.56m

export const spec = Object.freeze({
  id: entryId,
  name: '植物标本册',
  nameZh: '植物标本册',
  nameEn: 'Botanical Herbarium Folio',
  lore: '斜置胡桃木读经架上摊开的厚皮面植物标本册，米黄羊皮纸页夹着干压蕨叶与小花，铜扣闪亮，旁置一柄黄铜放大镜。',
  category: 'relic',
  familyId: 'artisan_crafts_music_and_alchemy',
  variantId: 'botanical_herbarium_tome',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 0.76,
  footprintD: 0.56,
  totalHeightM: 0.64,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['relic', 'book', 'herbarium', 'botanical', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_herbarium_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.36 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.36, z: 0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.46 }) }),
  }),
  Object.freeze({
    id: 'sock_herbarium_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: 0.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0.32, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 0.4 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'text_herbarium_folio',
      kind: 'text',
      socket: 'sock_herbarium_text',
      at: Object.freeze([0.0, 0.36, 0.06]),
    }),
    Object.freeze({
      id: 'clue_pressed_specimens',
      kind: 'clue',
      socket: 'sock_herbarium_clue',
      at: Object.freeze([0.22, 0.32, 0.14]),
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
    materialKeys: ['timber', 'leather', 'fabric', 'foliage', 'brass', 'glass'],
  });

  const walnutDark = 0x452c1b;
  const walnutMid = 0x67432a;
  const walnutLight = 0x865938;
  const leatherDark = 0x5c2c1d;
  const leatherRich = 0x7c3e28;
  const pageCream = 0xefe3c8;
  const pageEdge = 0xd6c6a2;
  const inkLine = 0x4e4032;
  const fernDark = 0x3b6836;
  const fernMid = 0x5a8d48;
  const petalRed = 0xc94e4e;
  const petalGold = 0xe8b842;
  const brassCol = 0xcfa046;
  const glassTint = 0xc4e6ef;

  // 1. Timber lectern base grounded at y = 0
  boxS(g, step, 14, 0, 12, 61, 4, 45, walnutDark, 'timber');
  boxS(g, step, 18, 5, 15, 57, 7, 42, walnutMid, 'timber');
  // Rear angled support strut & side cheeks
  boxS(g, step, 20, 8, 16, 25, 36, 22, walnutDark, 'timber');
  boxS(g, step, 50, 8, 16, 55, 36, 22, walnutDark, 'timber');
  boxS(g, step, 22, 22, 18, 53, 27, 21, walnutMid, 'timber');

  // 2. Angled lectern reading board (z = 12..44, rising from front y=18 to back y=40)
  for (let z = 12; z <= 44; z += step) {
    const t = (z - 12) / 32;
    const boardY = Math.round(40 - t * 22);
    boxS(g, step, 6, boardY - 2, z, 69, boardY, z + step - 1, walnutMid, 'timber');
    // Front lip stop rail
    if (z >= 42) {
      boxS(g, step, 6, boardY + 1, z, 69, boardY + 4, z + step - 1, walnutLight, 'timber');
    }
  }

  // 3. Open leather-bound botanical folio resting on lectern
  for (let z = 14; z <= 41; z += step) {
    const t = (z - 12) / 32;
    const y = Math.round(40 - t * 22);
    // Leather cover boards
    boxS(g, step, 10, y + 1, z, 65, y + 2, z + step - 1, leatherDark, 'leather');
    // Brass corner clasps on cover edge
    if (z <= 17 || z >= 38) {
      boxS(g, step, 10, y + 1, z, 13, y + 3, z + step - 1, brassCol, 'brass');
      boxS(g, step, 62, y + 1, z, 65, y + 3, z + step - 1, brassCol, 'brass');
    }
    // Stacked page blocks (left and right pages)
    boxS(g, step, 13, y + 3, z, 36, y + 6, z + step - 1, pageEdge, 'fabric');
    boxS(g, step, 39, y + 3, z, 62, y + 6, z + step - 1, pageEdge, 'fabric');
    // Top cream parchment sheets
    boxS(g, step, 13, y + 6, z, 36, y + 6, z + step - 1, pageCream, 'fabric');
    boxS(g, step, 39, y + 6, z, 62, y + 6, z + step - 1, pageCream, 'fabric');
    // Spine gutter crease
    boxS(g, step, 37, y + 2, z, 38, y + 5, z + step - 1, leatherRich, 'leather');
  }

  // Pressed green fern specimen on left page + pressed flower on right page + ink captions
  for (let z = 18; z <= 36; z += step) {
    const t = (z - 12) / 32;
    const y = Math.round(40 - t * 22) + 7;
    // Left fern stem
    boxS(g, step, 24, y, z, 25, y, z + step - 1, fernDark, 'foliage');
    if (z % 4 < 2) {
      boxS(g, step, 18, y, z, 31, y, z + step - 1, fernMid, 'foliage');
    }
    // Right page ink lines & pressed flower
    if (z >= 30 && z <= 35 && z % 2 === 0) {
      boxS(g, step, 43, y, z, 58, y, z, inkLine, 'fabric');
    }
    if (z >= 20 && z <= 27) {
      boxS(g, step, 50, y, z, 51, y, z + step - 1, fernDark, 'foliage');
    }
  }
  const fY = Math.round(40 - ((21 - 12) / 32) * 22) + 7;
  boxS(g, step, 47, fY, 19, 54, fY, 24, petalRed, 'foliage');
  boxS(g, step, 49, fY, 20, 52, fY, 22, petalGold, 'foliage');

  // 4. Magnifying glass resting beside the folio on base platform right side
  boxS(g, step, 58, 5, 36, 61, 7, 45, walnutDark, 'timber'); // handle
  boxS(g, step, 57, 5, 30, 65, 7, 36, brassCol, 'brass'); // lens rim
  boxS(g, step, 59, 6, 31, 63, 7, 35, glassTint, 'glass'); // lens glass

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
