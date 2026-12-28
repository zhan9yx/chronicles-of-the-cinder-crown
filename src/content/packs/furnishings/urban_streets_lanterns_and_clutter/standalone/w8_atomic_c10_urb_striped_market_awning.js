/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/standalone/w8_atomic_c10_urb_striped_market_awning.js
 * Standalone Wave S2W8D-AN01 furnishing module:
 * `c10_urb_striped_market_awning` (红白遮阳幔 / Red-White Striped Shop Awning).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_striped_market_awning';

const VOXEL_SIZE = 0.02;
const DIM_X = 96; // 1.92m
const DIM_Y = 112; // 2.24m
const DIM_Z = 64; // 1.28m

export const spec = Object.freeze({
  id: entryId,
  name: '红白遮阳幔',
  nameZh: '红白遮阳幔',
  nameEn: 'Red-White Striped Shop Awning',
  lore: '锻铁斜撑立柱张开厚帆布遮阳篷，茜红与米白宽条纹相间并缀金黄流苏波浪边，为街铺门前遮挡烈日阵雨。',
  category: 'furnishing',
  familyId: 'c10_family_street_lanterns_awnings',
  variantId: 'striped_market_awning',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.92,
  footprintD: 1.28,
  totalHeightM: 2.24,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['urban', 'market', 'awning', 'fabric', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_awning_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.68 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 1.15, z: 0.42 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.84, y: 0, z: 0.78 }) }),
  }),
  Object.freeze({
    id: 'sock_awning_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.56, z: 0.46 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.84 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_awning_crank',
      kind: 'control',
      socket: 'sock_awning_control',
      at: Object.freeze([0.72, 1.15, 0.42]),
    }),
    Object.freeze({
      id: 'display_awning_goods',
      kind: 'display',
      socket: 'sock_awning_display',
      at: Object.freeze([0.0, 1.56, 0.46]),
      accepts: Object.freeze(['goods', 'sign', 'produce_basket', 'wine_barrel', 'ale_cask', 'apothecary_jar', 'lantern', 'herb_bundle']),
      clearanceM: Object.freeze([0.8, 0.6, 0.5]),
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
    materialKeys: ['iron', 'timber', 'fabric', 'brass'],
  });

  const ironDark = 0x262b31;
  const ironMid = 0x3f4650;
  const oakDark = 0x563922;
  const oakMid = 0x7a5434;
  const brassCol = 0xc99c46;
  const canvasRed = 0xb82c2a;
  const canvasRedShade = 0x92201e;
  const canvasCream = 0xede2cb;
  const canvasCreamShade = 0xd6c7a8;
  const tasselGold = 0xe4b842;

  // 1. Rear wall ledger timber beam & mounting plates (z = 4..10)
  boxS(g, step, 4, 96, 4, 91, 102, 9, oakDark, 'timber');
  boxS(g, step, 4, 94, 4, 91, 95, 7, ironDark, 'iron');
  for (const bx of [10, 48, 85]) {
    boxS(g, step, bx - 3, 90, 2, bx + 3, 106, 5, ironMid, 'iron');
    boxS(g, step, bx - 1, 92, 5, bx + 1, 93, 6, brassCol, 'brass');
    boxS(g, step, bx - 1, 103, 5, bx + 1, 104, 6, brassCol, 'brass');
  }

  // 2. Front wrought-iron support poles grounded at y = 0 with base plinths
  for (const px of [10, 85]) {
    // Flared base shoe grounded at y = 0
    boxS(g, step, px - 5, 0, 50, px + 5, 4, 60, ironDark, 'iron');
    boxS(g, step, px - 3, 5, 52, px + 3, 10, 58, ironMid, 'iron');
    // Main slender pole
    boxS(g, step, px - 2, 11, 53, px + 2, 82, 57, ironDark, 'iron');
    // Decorative brass collars
    boxS(g, step, px - 3, 36, 52, px + 3, 38, 58, brassCol, 'brass');
    boxS(g, step, px - 3, 74, 52, px + 3, 76, 58, brassCol, 'brass');
    // Finial knob
    boxS(g, step, px - 2, 83, 53, px + 2, 87, 57, brassCol, 'brass');

    // Sloped wrought-iron rafter bracket connecting rear ledger to front pole
    for (let z = 9; z <= 56; z += step) {
      const t = (z - 9) / 47;
      const y = Math.round(99 - 19 * t);
      boxS(g, step, px - 2, y - 2, z, px + 2, y + 1, z + step, ironMid, 'iron');
    }
    // Curved lower iron knee-brace on front pole
    for (let i = 0; i <= 14; i += step) {
      const t = i / 14;
      const y = Math.round(58 + 20 * t);
      const z = Math.round(53 - 14 * t);
      boxS(g, step, px - 1, y, z, px + 1, y + 1, z + 1, ironMid, 'iron');
    }
    // Rear iron wall brace
    for (let i = 0; i <= 18; i += step) {
      const t = i / 18;
      const y = Math.round(76 + 18 * t);
      const z = Math.round(6 + 18 * t);
      boxS(g, step, px - 1, y, z, px + 1, y + 1, z + 1, ironDark, 'iron');
    }
  }

  // Front wooden roller / fascia beam + crank handle on right side
  boxS(g, step, 6, 78, 52, 89, 82, 56, oakMid, 'timber');
  boxS(g, step, 89, 77, 53, 93, 81, 55, ironMid, 'iron');
  boxS(g, step, 92, 60, 53, 94, 77, 55, ironDark, 'iron');
  boxS(g, step, 88, 56, 51, 93, 59, 56, brassCol, 'brass');

  // 3. Angled red-and-cream striped canvas canopy (x = 4..91, z = 8..58)
  const stripeWidth = 8;
  for (let z = 8; z <= 58; z += step) {
    const t = (z - 8) / 50;
    const baseY = Math.round(103 - 21 * t);
    // Subtle cloth sag between side rafters
    for (let x = 4; x <= 91; x += step) {
      const sag = Math.round(Math.sin(((x - 4) / 87) * Math.PI) * 1.6);
      const stripeIdx = Math.floor((x - 4) / stripeWidth);
      const isRed = stripeIdx % 2 === 0;
      const topCol = isRed ? canvasRed : canvasCream;
      const botCol = isRed ? canvasRedShade : canvasCreamShade;
      boxS(g, step, x, baseY - sag - 1, z, x + step - 1, baseY - sag, z + step - 1, topCol, 'fabric');
      boxS(g, step, x, baseY - sag - 2, z, x + step - 1, baseY - sag - 2, z + step - 1, botCol, 'fabric');
    }
  }

  // 4. Scalloped front valance curtain with gold tassel trim (z = 57..59)
  for (let x = 4; x <= 91; x += step) {
    const stripeIdx = Math.floor((x - 4) / stripeWidth);
    const localX = ((x - 4) % stripeWidth) / stripeWidth;
    const drop = Math.round(8 + Math.sin(localX * Math.PI) * 5);
    const isRed = stripeIdx % 2 === 0;
    boxS(g, step, x, 80 - drop, 57, x + step - 1, 80, 58, isRed ? canvasRed : canvasCream, 'fabric');
    // Gold tassel border
    boxS(g, step, x, 80 - drop - 1, 57, x + step - 1, 80 - drop, 58, tasselGold, 'fabric');
  }

  // Side valance wings
  for (const sx of [4, 90]) {
    for (let z = 12; z <= 56; z += step) {
      const t = (z - 12) / 44;
      const topY = Math.round(100 - 20 * t);
      const isRed = Math.floor(z / 8) % 2 === 0;
      boxS(g, step, sx, topY - 10, z, sx + 1, topY, z + step - 1, isRed ? canvasRedShade : canvasCreamShade, 'fabric');
      boxS(g, step, sx, topY - 11, z, sx + 1, topY - 11, z + step - 1, tasselGold, 'fabric');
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
