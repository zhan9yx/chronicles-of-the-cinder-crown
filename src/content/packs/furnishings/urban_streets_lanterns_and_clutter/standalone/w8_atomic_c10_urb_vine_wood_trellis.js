/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/standalone/w8_atomic_c10_urb_vine_wood_trellis.js
 * Wave S2W8D-AN01 Standalone Mastercraft Furnishing:
 * `c10_urb_vine_wood_trellis` - Climbing-Vine Timber Trellis.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_urb_vine_wood_trellis';

const VS = 0.01;
const DIM_X = 112; // 1.12m wide
const DIM_Y = 196; // 1.96m tall (<= 256)
const DIM_Z = 52;  // 0.52m deep

const CX = Math.floor(DIM_X / 2);
const CZ = Math.floor(DIM_Z / 2);
const toX = (vx) => Number(((vx - CX) * VS).toFixed(4));
const toY = (vy) => Number((vy * VS).toFixed(4));
const toZ = (vz) => Number(((vz - CZ) * VS).toFixed(4));

export const spec = Object.freeze({
  id: entryId,
  name: '藤蔓木花格',
  nameEn: 'Climbing-Vine Timber Trellis',
  lore: '松木底座插立纵横交错斜格花屏，翠绿牵牛藤顺着木格蜿蜒攀顶，盛开紫蓝与粉白喇叭花朵可作街巷隔断。',
  category: 'furnishing',
  domain: 'urban',
  functionalSlotType: 'decor',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c10', 'urban', 'trellis', 'planter', 'vines', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'trellis_vine_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0.14 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'trellis_plaque_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: -0.52 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0.34, z: -0.22 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: -0.58 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'trellis_harvest_blooms',
      kind: 'resource',
      socket: 'trellis_vine_front',
      at: Object.freeze([0, 0.96, 0.08]),
    }),
    Object.freeze({
      id: 'trellis_inspect_markings',
      kind: 'clue',
      socket: 'trellis_plaque_inspect',
      at: Object.freeze([0.16, 0.34, -0.2]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  pineDark: 0x5c3c24,
  pineMid: 0x7e5432,
  pineLight: 0x9e6f46,
  pineTrim: 0xb08256,
  soilDark: 0x3b2a1e,
  soilRich: 0x4d3726,
  ironDark: 0x2c3036,
  ironRivet: 0x555e68,
  vineStem: 0x325728,
  leafDark: 0x2f6930,
  leafMid: 0x458c3f,
  leafBright: 0x62ad50,
  petalPink: 0xe89ab4,
  petalWhite: 0xf4eef0,
  petalViolet: 0x9d7ec4,
  flowerCenter: 0xecc95a,
});

function drawLine(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))));
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - r, y - r, z - r, x + r, y + r, z + r, col, mat);
  }
}

function drawBlossom(g, cx, cy, cz, petalCol, hi) {
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, petalCol, 'fabric');
  if (hi) {
    g.set(cx - 2, cy, cz, petalCol, 'fabric');
    g.set(cx + 2, cy, cz, petalCol, 'fabric');
    g.set(cx, cy - 2, cz, petalCol, 'fabric');
    g.set(cx, cy + 2, cz, petalCol, 'fabric');
  }
  g.set(cx, cy, cz + 1, PALETTE.flowerCenter, 'foliage');
}

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'forged_metal', 'foliage', 'fabric', 'stone'],
  });

  // 1. Grounded corner planter feet (y = 0..4)
  for (const fx of [10, DIM_X - 18]) {
    for (const fz of [8, DIM_Z - 16]) {
      g.box(fx, 0, fz, fx + 7, 4, fz + 7, PALETTE.pineDark, 'timber');
    }
  }

  // 2. Panelled pine planter box (y = 4..40) with recessed side panels and soil bed
  g.box(8, 4, 6, DIM_X - 9, 36, DIM_Z - 7, PALETTE.pineMid, 'timber');
  g.box(6, 36, 4, DIM_X - 7, 40, DIM_Z - 5, PALETTE.pineTrim, 'timber');
  // Hollow soil cavity
  g.clearBox(14, 24, 12, DIM_X - 15, 41, DIM_Z - 13);
  g.box(14, 24, 12, DIM_X - 15, 33, DIM_Z - 13, PALETTE.soilDark, 'stone');
  if (hi) {
    for (let sx = 18; sx <= DIM_X - 19; sx += 9) {
      for (let sz = 16; sz <= DIM_Z - 17; sz += 8) {
        g.box(sx - 2, 34, sz - 2, sx + 2, 34, sz + 2, PALETTE.soilRich, 'stone');
      }
    }
  }

  // Decorative recessed plank bands & forged-iron corner brackets on planter exterior
  for (let px = 14; px <= DIM_X - 15; px += 14) {
    g.box(px, 8, 5, px + 2, 33, 6, PALETTE.pineDark, 'timber');
    g.box(px, 8, DIM_Z - 7, px + 2, 33, DIM_Z - 6, PALETTE.pineDark, 'timber');
  }
  for (const bx of [8, DIM_X - 13]) {
    g.box(bx, 6, 5, bx + 4, 11, 7, PALETTE.ironDark, 'forged_metal');
    g.box(bx, 30, 5, bx + 4, 34, 7, PALETTE.ironDark, 'forged_metal');
    g.box(bx, 6, DIM_Z - 8, bx + 4, 11, DIM_Z - 6, PALETTE.ironDark, 'forged_metal');
    g.box(bx, 30, DIM_Z - 8, bx + 4, 34, DIM_Z - 6, PALETTE.ironDark, 'forged_metal');
    if (hi) {
      g.set(bx + 2, 8, 4, PALETTE.ironRivet, 'forged_metal');
      g.set(bx + 2, 32, 4, PALETTE.ironRivet, 'forged_metal');
      g.set(bx + 2, 8, DIM_Z - 5, PALETTE.ironRivet, 'forged_metal');
      g.set(bx + 2, 32, DIM_Z - 5, PALETTE.ironRivet, 'forged_metal');
    }
  }

  // 3. Tall timber frame posts, cross-rails, arched crown & carved finials (y = 33..194)
  g.box(12, 33, CZ - 3, 18, 178, CZ + 3, PALETTE.pineDark, 'timber');
  g.box(DIM_X - 19, 33, CZ - 3, DIM_X - 13, 178, CZ + 3, PALETTE.pineDark, 'timber');
  // Finials
  g.box(11, 179, CZ - 4, 19, 183, CZ + 4, PALETTE.pineLight, 'timber');
  g.box(13, 184, CZ - 2, 17, 188, CZ + 2, PALETTE.pineTrim, 'timber');
  g.box(DIM_X - 20, 179, CZ - 4, DIM_X - 12, 183, CZ + 4, PALETTE.pineLight, 'timber');
  g.box(DIM_X - 18, 184, CZ - 2, DIM_X - 14, 188, CZ + 2, PALETTE.pineTrim, 'timber');

  // Horizontal middle & upper frame bars
  g.box(18, 42, CZ - 2, DIM_X - 19, 46, CZ + 2, PALETTE.pineDark, 'timber');
  g.box(18, 162, CZ - 2, DIM_X - 19, 167, CZ + 2, PALETTE.pineDark, 'timber');

  // Arched crown beam above top rail (y = 167..192)
  for (let x = 18; x <= DIM_X - 19; x += 1) {
    const t = (x - 18) / (DIM_X - 37);
    const archY = Math.round(166 + Math.sin(t * Math.PI) * 24);
    g.box(x, archY - 3, CZ - 2, x, archY + 1, CZ + 2, PALETTE.pineMid, 'timber');
    if (x % 10 === 0 && archY > 170) {
      g.box(x - 1, 166, CZ - 1, x + 1, archY - 3, CZ + 1, PALETTE.pineLight, 'timber');
    }
  }

  // 4. Diamond-lattice timber slats across inner frame (x = 19..92, y = 46..162)
  const xMin = 19;
  const xMax = DIM_X - 20;
  const yMin = 46;
  const yMax = 162;
  const spacing = hi ? 18 : 22;
  for (let start = yMin - (xMax - xMin); start <= yMax; start += spacing) {
    // Diagonal slope +1
    for (let x = xMin; x <= xMax; x += 1) {
      const y = start + (x - xMin);
      if (y >= yMin && y <= yMax) {
        g.box(x, y, CZ - 1, x, y + 1, CZ, PALETTE.pineLight, 'timber');
      }
      const y2 = start + (xMax - x);
      if (y2 >= yMin && y2 <= yMax) {
        g.box(x, y2, CZ, x, y2 + 1, CZ + 1, PALETTE.pineMid, 'timber');
      }
    }
  }

  // 5. Climbing ivy vines winding from soil bed to crown
  const vinePaths = [
    [[26, 33, CZ + 3], [22, 62, CZ + 2], [38, 94, CZ + 3], [28, 128, CZ + 2], [44, 158, CZ + 3], [54, 184, CZ + 2]],
    [[84, 33, CZ + 2], [78, 58, CZ + 3], [64, 92, CZ + 2], [76, 124, CZ + 3], [66, 156, CZ + 2], [58, 180, CZ + 3]],
    [[54, 33, CZ - 2], [48, 72, CZ - 3], [62, 108, CZ - 2], [52, 142, CZ - 3], [70, 168, CZ - 2]],
  ];
  for (const path of vinePaths) {
    for (let i = 0; i < path.length - 1; i += 1) {
      const a = path[i];
      const b = path[i + 1];
      drawLine(g, a[0], a[1], a[2], b[0], b[1], b[2], 1, PALETTE.vineStem, 'foliage');
    }
  }

  // Layered ivy leaf clusters along the vines
  const leafSeeds = [
    [24, 52, CZ + 4], [32, 74, CZ + 4], [40, 96, CZ + 4], [30, 118, CZ + 4], [38, 140, CZ + 4], [48, 164, CZ + 4],
    [82, 48, CZ + 4], [74, 72, CZ + 4], [66, 98, CZ + 4], [78, 126, CZ + 4], [68, 150, CZ + 4], [58, 174, CZ + 4],
    [52, 62, CZ - 4], [60, 88, CZ - 4], [56, 116, CZ - 4], [50, 138, CZ - 4], [62, 158, CZ - 4],
    [36, 156, CZ + 3], [72, 166, CZ + 3], [56, 186, CZ + 3],
  ];
  for (let i = 0; i < leafSeeds.length; i += 1) {
    const [lx, ly, lz] = leafSeeds[i];
    const col = i % 3 === 0 ? PALETTE.leafDark : (i % 3 === 1 ? PALETTE.leafMid : PALETTE.leafBright);
    const rad = hi ? 3 : 2;
    g.box(lx - rad, ly - 2, lz - 1, lx + rad, ly + 2, lz + 1, col, 'foliage');
    if (hi) {
      g.box(lx - 2, ly - 3, lz, lx + 2, ly + 3, lz, i % 2 === 0 ? PALETTE.leafBright : PALETTE.leafMid, 'foliage');
    }
  }

  // 6. Blooming pink-white & soft violet morning-glory flowers
  const blooms = [
    [28, 66, CZ + 5, PALETTE.petalPink],
    [42, 102, CZ + 5, PALETTE.petalWhite],
    [30, 132, CZ + 5, PALETTE.petalViolet],
    [46, 162, CZ + 5, PALETTE.petalPink],
    [76, 60, CZ + 5, PALETTE.petalWhite],
    [66, 96, CZ + 5, PALETTE.petalPink],
    [80, 128, CZ + 5, PALETTE.petalWhite],
    [64, 154, CZ + 5, PALETTE.petalViolet],
    [56, 182, CZ + 5, PALETTE.petalPink],
    [52, 82, CZ - 5, PALETTE.petalWhite],
    [58, 122, CZ - 5, PALETTE.petalPink],
  ];
  for (const [bx, by, bz, col] of blooms) {
    drawBlossom(g, bx, by, bz, col, hi);
  }
  if (hi) {
    // Extra LOD0 blossoms & planter marker plaque
    drawBlossom(g, 20, 92, CZ + 5, PALETTE.petalWhite, true);
    drawBlossom(g, 88, 104, CZ + 5, PALETTE.petalPink, true);
    drawBlossom(g, 48, 178, CZ + 5, PALETTE.petalWhite, true);
    g.box(CX + 12, 22, 5, CX + 28, 30, 6, PALETTE.ironDark, 'forged_metal');
    g.box(CX + 14, 24, 4, CX + 26, 28, 5, PALETTE.pineTrim, 'timber');
  }

  return g;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lodLevel = Number(safeCtx.lodLevel ?? safeCtx.lod ?? 0) >= 1 ? 1 : 0;
  const g = buildGrid(lodLevel);
  safeCtx.inspectGrid?.(g, 'root');
  const handle = buildCraftAssetHandle(resolvedId, g, { lodLevel });
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  return handle;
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
