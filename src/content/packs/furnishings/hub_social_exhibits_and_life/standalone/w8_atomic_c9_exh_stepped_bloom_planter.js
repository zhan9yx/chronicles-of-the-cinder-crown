/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/standalone/w8_atomic_c9_exh_stepped_bloom_planter.js
 * Wave S2W8D-AN02 Standalone Mastercraft Furnishing:
 * `c9_exh_stepped_bloom_planter` - Stepped Stone Bloom Planter.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c9_exh_stepped_bloom_planter';

const VS = 0.02;
const DIM_X = 116; // 2.32m wide
const DIM_Y = 92;  // 1.84m tall (<= 256)
const DIM_Z = 116; // 2.32m deep

const CX = Math.floor(DIM_X / 2);
const CZ = Math.floor(DIM_Z / 2);

export const spec = Object.freeze({
  id: entryId,
  name: '阶梯石花坛',
  nameEn: 'Stepped Stone Bloom Planter',
  lore: '三层八角雕花石灰岩广场阶梯花坛，沿阶坐台可供行人小憩，层层盛开玫瑰、万寿菊与薰衣草花簇。',
  category: 'furnishing',
  domain: 'hub_exhibits',
  functionalSlotType: 'plaza_planter',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c9', 'exhibit', 'planter', 'limestone', 'flowers', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'planter_bloom_edge',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.24 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: 0.74 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.32 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'planter_rim_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.22, y: 0, z: 0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.94, y: 0.42, z: 0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3, y: 0, z: 0 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'planter_harvest_blooms',
      kind: 'resource',
      socket: 'planter_bloom_edge',
      at: Object.freeze([0, 0.72, 0.72]),
    }),
    Object.freeze({
      id: 'planter_ledge_seat',
      kind: 'seat',
      socket: 'planter_rim_bench',
      at: Object.freeze([0.94, 0.42, 0]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  limestoneDark: 0x8f8a7f,
  limestoneMid: 0xb7b1a3,
  limestoneLight: 0xd4cec1,
  ashlarTrim: 0xc2bcb0,
  soilDark: 0x3f2d1f,
  soilMid: 0x523c29,
  leafDark: 0x2e642d,
  leafMid: 0x458b3d,
  leafBright: 0x67b051,
  roseRed: 0xc94256,
  rosePink: 0xe68da0,
  marigoldOrange: 0xe88d2c,
  marigoldGold: 0xf2c042,
  lavenderDeep: 0x6f55a6,
  lavenderLight: 0x9b82cc,
  brassPlaque: 0xc79d44,
});

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function drawTierBed(g, y0, y1, outerR, wallThick, soilY, bloomType, hi) {
  const rMax = Math.ceil(outerR + 2);
  for (let dz = -rMax; dz <= rMax; dz += 1) {
    for (let dx = -rMax; dx <= rMax; dx += 1) {
      const d = octDist(dx, dz);
      if (d > outerR + 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const innerR = outerR - wallThick;

      if (d >= innerR) {
        // Carved limestone retaining wall
        const isCoping = d <= outerR + 1.0;
        const wallCol = (Math.abs(dx) + Math.abs(dz)) % 7 === 0 ? PALETTE.limestoneDark : PALETTE.limestoneMid;
        g.box(x, y0, z, x, y1 - 2, z, wallCol, 'ashlar');
        if (isCoping) {
          g.box(x, y1 - 1, z, x, y1, z, PALETTE.limestoneLight, 'stone');
        }
        if (hi && (d >= outerR - 0.8) && (dx % 12 === 0 || dz % 12 === 0)) {
          g.box(x, y0 + 2, z, x, y1 - 3, z, PALETTE.ashlarTrim, 'ashlar');
        }
      } else {
        // Rich dark soil bed
        g.box(x, y0, z, x, soilY, z, (dx + dz) % 3 === 0 ? PALETTE.soilMid : PALETTE.soilDark, 'soil');
        // Layered foliage & blooms
        const hash = ((dx * 17 + dz * 31) ^ (dx * dz)) & 31;
        if (d < innerR - 0.6 && hash < (hi ? 24 : 18)) {
          const foliageH = soilY + 2 + (hash % 4);
          const fCol = hash % 3 === 0 ? PALETTE.leafBright : (hash % 2 === 0 ? PALETTE.leafMid : PALETTE.leafDark);
          g.box(x, soilY + 1, z, x, foliageH, z, fCol, 'foliage');
          if (hash % 2 === 0) {
            let bCol = PALETTE.roseRed;
            if (bloomType === 'rose') bCol = hash % 4 === 0 ? PALETTE.rosePink : PALETTE.roseRed;
            else if (bloomType === 'marigold') bCol = hash % 4 === 0 ? PALETTE.marigoldGold : PALETTE.marigoldOrange;
            else bCol = hash % 4 === 0 ? PALETTE.lavenderLight : PALETTE.lavenderDeep;
            const bTop = foliageH + (hi ? 2 + (hash % 3) : 1);
            g.box(x, foliageH + 1, z, x, bTop, z, bCol, 'fabric');
          }
        }
      }
    }
  }
}

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['stone', 'ashlar', 'soil', 'foliage', 'fabric', 'brass'],
  });

  // Grounded octagonal plinth step (y = 0..4)
  for (let dz = -55; dz <= 55; dz += 1) {
    for (let dx = -55; dx <= 55; dx += 1) {
      const d = octDist(dx, dz);
      if (d <= 53.5) {
        g.box(CX + dx, 0, CZ + dz, CX + dx, 3, CZ + dz, PALETTE.limestoneDark, 'stone');
      }
    }
  }

  // Tier 1 (lowest wide octagonal bench rim & lavender bed, y = 4..21)
  drawTierBed(g, 4, 21, 50, 7, 17, 'lavender', hi);

  // Tier 2 (middle marigold bed, y = 21..44)
  drawTierBed(g, 17, 44, 34, 5, 38, 'marigold', hi);

  // Tier 3 (upper crowned rose bed, y = 44..66)
  drawTierBed(g, 38, 66, 20, 4, 59, 'rose', hi);

  // Central carved limestone finial urn pedestal (y = 58..89)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 7.2) g.box(CX + dx, 58, CZ + dz, CX + dx, 66, CZ + dz, PALETTE.limestoneMid, 'ashlar');
      if (d <= 5.2) g.box(CX + dx, 67, CZ + dz, CX + dx, 76, CZ + dz, PALETTE.limestoneLight, 'stone');
      if (d <= 6.8) g.box(CX + dx, 77, CZ + dz, CX + dx, 80, CZ + dz, PALETTE.brassPlaque, 'brass');
      if (d <= 4.4) g.box(CX + dx, 81, CZ + dz, CX + dx, 88, CZ + dz, PALETTE.roseRed, 'fabric');
      if (d <= 2.2) g.box(CX + dx, 86, CZ + dz, CX + dx, 90, CZ + dz, PALETTE.rosePink, 'fabric');
    }
  }

  // Brass cardinal dedication plaques on tier 1 outer walls (LOD0 detail)
  if (hi) {
    g.box(CX - 5, 9, CZ + 49, CX + 5, 15, CZ + 51, PALETTE.brassPlaque, 'brass');
    g.box(CX - 5, 9, CZ - 51, CX + 5, 15, CZ - 49, PALETTE.brassPlaque, 'brass');
    g.box(CX + 49, 9, CZ - 5, CX + 51, 15, CZ + 5, PALETTE.brassPlaque, 'brass');
    g.box(CX - 51, 9, CZ - 5, CX - 49, 15, CZ + 5, PALETTE.brassPlaque, 'brass');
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
