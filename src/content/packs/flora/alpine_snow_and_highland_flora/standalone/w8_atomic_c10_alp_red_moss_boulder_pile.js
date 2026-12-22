/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w8_atomic_c10_alp_red_moss_boulder_pile.js
 * Wave S2W8D-AN04 Standalone Mastercraft Prop:
 * `c10_alp_red_moss_boulder_pile` - Red-Moss Highland Boulder Pile.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_alp_red_moss_boulder_pile';

const VS = 0.02;
const DIM_X = 90; // 1.80m wide
const DIM_Y = 60; // 1.20m tall (<= 256)
const DIM_Z = 80; // 1.60m deep

const CX = Math.floor(DIM_X / 2);
const CZ = Math.floor(DIM_Z / 2);

export const spec = Object.freeze({
  id: entryId,
  name: '红苔高原岩',
  nameEn: 'Red-Moss Highland Boulder Pile',
  lore: '错落叠压的高原青灰板岩巨石群，背风面覆盖厚实绯红锈色高山苔垫，石隙间点缀鹅黄石楠丛与碎砾。',
  category: 'prop',
  domain: 'alpine_flora',
  functionalSlotType: 'rock_cluster',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c10', 'alpine', 'boulder', 'red_moss', 'highland', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'boulder_moss_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 0.34 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'boulder_strata_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.86, y: 0, z: 0.14 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.44, y: 0.42, z: 0.12 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.94, y: 0, z: 0.18 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'red_moss_gather',
      kind: 'resource',
      socket: 'boulder_moss_front',
      at: Object.freeze([0, 0.58, 0.3]),
    }),
    Object.freeze({
      id: 'slate_strata_clue',
      kind: 'clue',
      socket: 'boulder_strata_inspect',
      at: Object.freeze([0.42, 0.42, 0.12]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  slateDeep: 0x3f434a,
  slateMid: 0x5c626b,
  slateLight: 0x7b828c,
  soilDark: 0x45352a,
  mossRust: 0x8f332c,
  mossCrimson: 0xb84239,
  mossAmber: 0xc9623b,
  heatherStem: 0x425934,
  heatherYellow: 0xebd15c,
});

function drawLayeredBoulder(g, bx, by, bz, rx, ry, rz, seed, hi) {
  const mx = Math.ceil(rx + 2);
  const my = Math.ceil(ry + 2);
  const mz = Math.ceil(rz + 2);
  for (let dy = -my; dy <= my; dy += 1) {
    const y = by + dy;
    if (y < 0 || y >= DIM_Y) continue;
    // Stratified angular slate shelving
    const strataShift = Math.sin(dy * 0.45 + seed) * 0.12;
    for (let dz = -mz; dz <= mz; dz += 1) {
      const z = bz + dz;
      if (z < 0 || z >= DIM_Z) continue;
      for (let dx = -mx; dx <= mx; dx += 1) {
        const x = bx + dx;
        if (x < 0 || x >= DIM_X) continue;
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        const facet = Math.sin(nx * 3.1 + seed) * Math.cos(nz * 2.7 - seed) * 0.16;
        const d = Math.hypot(nx, ny * 1.05, nz) - strataShift - facet;
        if (d <= 1.0) {
          const isTop = dy > ry * 0.32 && d > 0.72;
          if (isTop && ((x * 5 + z * 7 + seed) & 7) < 5) {
            const mCol = ((x + z + seed) % 3 === 0) ? PALETTE.mossAmber : (((x + z) % 2 === 0) ? PALETTE.mossCrimson : PALETTE.mossRust);
            g.set(x, y, z, mCol, 'foliage');
          } else {
            const band = Math.floor((y + Math.sin(x * 0.25) * 1.5) / 4);
            const sCol = band % 3 === 0 ? PALETTE.slateDeep : (band % 3 === 1 ? PALETTE.slateMid : PALETTE.slateLight);
            g.set(x, y, z, sCol, 'stone');
          }
        }
      }
    }
  }
  // Heather tuft on upper crevice in LOD0
  if (hi) {
    const ty = Math.min(DIM_Y - 4, by + Math.round(ry * 0.85));
    g.box(bx - 1, ty, bz - 1, bx + 1, ty + 2, bz + 1, PALETTE.heatherStem, 'foliage');
    g.set(bx, ty + 3, bz, PALETTE.heatherYellow, 'fabric');
    g.set(bx + 1, ty + 2, bz + 1, PALETTE.heatherYellow, 'fabric');
  }
}

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['stone', 'soil', 'foliage', 'fabric'],
  });

  // 1. Grounded highland earth & scree pebble pad (y = 0..2)
  for (let dz = -36; dz <= 36; dz += 1) {
    for (let dx = -41; dx <= 41; dx += 1) {
      const d = Math.hypot(dx / 40, dz / 35);
      if (d <= 0.96) {
        g.set(CX + dx, 0, CZ + dz, (dx + dz) % 3 === 0 ? PALETTE.slateDeep : PALETTE.soilDark, 'soil');
        if (d <= 0.8 && ((dx * 11 + dz * 13) & 7) === 0) {
          g.set(CX + dx, 1, CZ + dz, PALETTE.slateMid, 'stone');
        }
      }
    }
  }

  // 2. Asymmetric cluster of 5 layered highland slate boulders
  drawLayeredBoulder(g, CX - 6, 16, CZ - 4, 22, 24, 18, 1, hi);
  drawLayeredBoulder(g, CX + 18, 11, CZ + 8, 18, 16, 15, 3, hi);
  drawLayeredBoulder(g, CX - 22, 9, CZ + 14, 14, 13, 12, 5, hi);
  drawLayeredBoulder(g, CX + 6, 8, CZ - 18, 15, 11, 12, 7, hi);
  if (hi) {
    drawLayeredBoulder(g, CX + 2, 34, CZ - 2, 10, 9, 9, 9, true);
    // Extra scree pebbles scattered around perimeter
    const pebbles = [
      [-34, 6, 2], [-30, -18, 3], [32, -10, 2], [28, 22, 3], [-8, 28, 2], [14, 26, 2],
    ];
    for (const [ox, oz, pr] of pebbles) {
      g.box(CX + ox - pr, 0, CZ + oz - pr, CX + ox + pr, pr, CZ + oz + pr, PALETTE.slateLight, 'stone');
    }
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
