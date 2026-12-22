/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/standalone/w8_atomic_c10_urb_tinbucket_yoke_set.js
 * Standalone Wave S2W8D-AN01 furnishing module:
 * `c10_urb_tinbucket_yoke_set` (水桶扁担组 / Iron-Bound Water Buckets & Yoke).
 * Strictly hollow 100% DRY riveted tin water buckets (zero static blue water voxels).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_tinbucket_yoke_set';

const VOXEL_SIZE = 0.01;
const DIM_X = 112; // 1.12m
const DIM_Y = 72; // 0.72m
const DIM_Z = 40; // 0.40m

export const spec = Object.freeze({
  id: entryId,
  name: '水桶扁担组',
  nameZh: '水桶扁担组',
  nameEn: 'Iron-Bound Water Buckets & Yoke',
  lore: '两只中空铆接白铁水桶并立青石垫砖上，上方斜搭柔韧桑木扁担与挂钩木瓢，供挑夫歇脚换肩。',
  category: 'furnishing',
  familyId: 'c10_family_market_stalls_crates_carts',
  variantId: 'tinbucket_yoke_set',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.12,
  footprintD: 0.4,
  totalHeightM: 0.72,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['urban', 'bucket', 'yoke', 'water_shell', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG', 'A-DRY-WATER-SHELL']),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'left_bucket',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 18,
    rimHeightM: 0.36,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.48, 0.04, -0.14]),
      max: Object.freeze([-0.22, 0.34, 0.14]),
    }),
  }),
  Object.freeze({
    id: 'right_bucket',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 18,
    rimHeightM: 0.36,
    innerBounds: Object.freeze({
      min: Object.freeze([0.22, 0.04, -0.14]),
      max: Object.freeze([0.48, 0.34, 0.14]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_yoke_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 0.34 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0.36, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 0.44 }) }),
  }),
  Object.freeze({
    id: 'sock_yoke_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.34 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0.36, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.44 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water_bucket_left',
      kind: 'water',
      socket: 'sock_yoke_water',
      at: Object.freeze([-0.35, 0.36, 0.0]),
    }),
    Object.freeze({
      id: 'storage_yoke_gear',
      kind: 'storage',
      socket: 'sock_yoke_storage',
      at: Object.freeze([0.35, 0.36, 0.0]),
      accepts: Object.freeze(['bucket', 'ladle']),
      slots: 2,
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

function drawDryBucket(g, step, cx, cz, colors) {
  const sDimX = g.dimX;
  const sDimY = g.dimY;
  const sDimZ = g.dimZ;
  const yStart = 2; // rests on thin stone pads y=0..1
  const yTop = 36;
  // Build hollow tapered riveted tin shell (zero blue water!)
  for (let sy = Math.floor(yStart / step); sy <= Math.floor(yTop / step); sy++) {
    const y = sy * step;
    const t = (y - yStart) / (yTop - yStart);
    const outerR = 11.5 + t * 3.0;
    const innerR = outerR - Math.max(2, step * 1.4);
    const isHoop = y === 6 || y === 7 || y === 19 || y === 20 || y === 34 || y === 35;
    const isFloor = y <= yStart + 3;
    for (let sz = 0; sz < sDimZ; sz++) {
      const z = sz * step;
      const dz = z - cz;
      for (let sx = 0; sx < sDimX; sx++) {
        const x = sx * step;
        const dx = x - cx;
        const d = Math.hypot(dx, dz);
        if (d > outerR) continue;
        if (!isFloor && d < innerR) continue;
        let col = isFloor ? colors.tinDark : colors.tinMid;
        let mat = 'iron';
        if (isHoop) {
          col = colors.hoopDark;
          // Rivets around hoop
          if (Math.abs(Math.abs(dx) - outerR) < 1.2 || Math.abs(Math.abs(dz) - outerR) < 1.2) {
            if (((Math.round(Math.atan2(dz, dx) * 6)) & 1) === 0 && d >= outerR - 1.1) {
              col = colors.rivetBright;
            }
          }
        } else if (!isFloor && d >= innerR && d <= outerR - 0.8) {
          col = colors.tinLight;
        }
        if (y === yTop) {
          col = colors.rimBright;
        }
        g.set(sx, sy, sz, col, mat);
      }
    }
  }

  // Twin side ear lugs & iron bail handle arc
  for (const sx of [cx - 14, cx + 14]) {
    boxS(g, step, sx - 1, 32, cz - 2, sx + 1, 41, cz + 2, colors.hoopDark, 'iron');
  }
  const handleSegs = 24;
  for (let i = 0; i <= handleSegs; i++) {
    const a = (i / handleSegs) * Math.PI;
    const hx = cx + Math.cos(a) * 14;
    const hy = 40 + Math.sin(a) * 15;
    boxS(g, step, hx - 1, hy - 1, cz - 1, hx + 1, hy + 1, cz + 1, colors.tinDark, 'iron');
  }
  // Wooden hand grip sleeve on handle apex
  boxS(g, step, cx - 4, 53, cz - 2, cx + 4, 57, cz + 2, colors.woodMid, 'timber');
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['iron', 'timber', 'stone', 'brass'],
  });

  const colors = {
    tinLight: 0xaab0b5,
    tinMid: 0x868d94,
    tinDark: 0x5c6268,
    hoopDark: 0x383e45,
    rivetBright: 0xc9cfd4,
    rimBright: 0xbec4c9,
    woodDark: 0x5a3c22,
    woodMid: 0x8a5e34,
    woodLight: 0xa87846,
    stonePad: 0x6f7479,
    stoneDark: 0x54595e,
    ropeTan: 0xc29e58,
    brassHook: 0xba8d3f,
  };

  const leftCx = 21;
  const rightCx = 90;
  const cz = 20;

  // 1. Low stone resting pads grounded at y = 0
  for (const cx of [leftCx, rightCx]) {
    boxS(g, step, cx - 15, 0, cz - 15, cx + 15, 1, cz + 15, colors.stonePad, 'stone');
    boxS(g, step, cx - 13, 0, cz - 13, cx + 13, 0, cz + 13, colors.stoneDark, 'stone');
  }

  // 2. Twin hollow 100% DRY riveted tin water buckets
  drawDryBucket(g, step, leftCx, cz, colors);
  drawDryBucket(g, step, rightCx, cz, colors);

  // 3. Curved wooden shoulder carrying yoke spanning across both buckets
  for (let x = 4; x <= 107; x += step) {
    const t = (x - 55.5) / 52;
    const archY = Math.round(62 - t * t * 8);
    const widthHalf = Math.abs(t) < 0.25 ? 4 : 3;
    boxS(g, step, x, archY - 2, cz - widthHalf, x + step - 1, archY + 1, cz + widthHalf, Math.abs(t) < 0.25 ? colors.woodLight : colors.woodMid, 'timber');
    boxS(g, step, x, archY - 3, cz - widthHalf + 1, x + step - 1, archY - 2, cz + widthHalf - 1, colors.woodDark, 'timber');
  }
  // End brass-capped anti-slip notches & braided ropes holding bucket handles
  for (const ex of [6, 105]) {
    boxS(g, step, ex - 2, 51, cz - 3, ex + 2, 56, cz + 3, colors.brassHook, 'brass');
  }
  for (const cx of [leftCx, rightCx]) {
    boxS(g, step, cx - 1, 55, cz - 1, cx + 1, 61, cz + 1, colors.ropeTan, 'timber');
    boxS(g, step, cx - 2, 59, cz - 4, cx + 2, 62, cz + 4, colors.ropeTan, 'timber');
  }

  // 4. Small wooden ladle resting across right bucket lip
  boxS(g, step, rightCx - 6, 36, cz - 10, rightCx + 10, 38, cz - 8, colors.woodLight, 'timber');
  boxS(g, step, rightCx - 9, 34, cz - 13, rightCx - 4, 38, cz - 6, colors.woodDark, 'timber');

  opts?.inspectGrid?.(g, 'root');

  const h = finish(resolvedId, g, { ...opts, lodLevel: lod, lod, lodStep: step }, {
    spec,
    fluidContainers,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  fluidContainers,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
