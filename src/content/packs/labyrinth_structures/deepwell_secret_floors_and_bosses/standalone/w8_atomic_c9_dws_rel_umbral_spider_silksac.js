/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/standalone/w8_atomic_c9_dws_rel_umbral_spider_silksac.js
 * Wave S2W8D-AN03 Standalone Mastercraft Relic:
 * `c9_dws_rel_umbral_spider_silksac` - Umbral Scythe-Spider Silksac.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c9_dws_rel_umbral_spider_silksac';

const VS = 0.008;
const DIM_X = 76; // 0.608m wide
const DIM_Y = 78; // 0.624m tall (<= 256)
const DIM_Z = 76; // 0.608m deep

const CX = Math.floor(DIM_X / 2);
const CZ = Math.floor(DIM_Z / 2);

export const spec = Object.freeze({
  id: entryId,
  name: '幽影镰蛛丝囊',
  nameEn: 'Umbral Scythe-Spider Silksac',
  lore: '锯齿状暗铁甲壳蛛网支架悬吊着饱满的影紫蛛丝茧囊，丝纹交织并透出淡淡薰衣草色符文微光。',
  category: 'relic',
  domain: 'deepwell_secret',
  functionalSlotType: 'relic_container',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c9', 'deepwell', 'secret', 'relic', 'silksac', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'silksac_harvest_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.44 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.16 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'silksac_rune_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0, z: 0.24 }), yaw: Math.PI * 0.68 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0.28, z: 0.16 }), yaw: Math.PI * 0.68 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.44, y: 0, z: 0.3 }), yaw: -Math.PI * 0.32 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'silksac_harvest_thread',
      kind: 'resource',
      socket: 'silksac_harvest_front',
      at: Object.freeze([0, 0.34, 0.14]),
    }),
    Object.freeze({
      id: 'silksac_rune_clue',
      kind: 'clue',
      socket: 'silksac_rune_inspect',
      at: Object.freeze([-0.16, 0.28, 0.14]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  basaltDark: 0x2a2730,
  basaltMid: 0x413c4a,
  chitinDark: 0x1e1a24,
  chitinEdge: 0x3b3248,
  ironRib: 0x4c4857,
  silkDeep: 0x4e3a70,
  silkMid: 0x7359a1,
  silkLight: 0xa28cd0,
  webStrand: 0xd0c6e6,
  runeGlow: 0xc299ff,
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

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['stone', 'iron', 'silk', 'scale', 'emissive_rune', 'fabric'],
  });

  // 1. Grounded dark basalt altar ring (y = 0..7)
  for (let dz = -32; dz <= 32; dz += 1) {
    for (let dx = -32; dx <= 32; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 31.5) {
        g.box(CX + dx, 0, CZ + dz, CX + dx, 4, CZ + dz, PALETTE.basaltDark, 'stone');
      }
      if (d <= 27.5 && d >= 21.0) {
        g.box(CX + dx, 5, CZ + dz, CX + dx, 7, CZ + dz, PALETTE.basaltMid, 'stone');
      }
    }
  }

  // 2. Jagged chitinous scythe-leg web-cradle arching around the sac (4 curved ribs)
  for (let leg = 0; leg < 4; leg += 1) {
    const ang = leg * (Math.PI * 0.5) + Math.PI * 0.25;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const steps = hi ? 44 : 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const rad = 26 * (1 - t * 0.58) + Math.sin(t * Math.PI) * 10;
      const y = 5 + t * 68;
      const px = Math.round(CX + ca * rad);
      const pz = Math.round(CZ + sa * rad);
      const r = t < 0.7 ? 2 : 1;
      g.box(px - r, Math.round(y) - 1, pz - r, px + r, Math.round(y) + 1, pz + r,
        i % 4 === 0 ? PALETTE.chitinEdge : PALETTE.chitinDark, 'scale');
      // Jagged outer spur barb
      if (hi && (i === 16 || i === 28)) {
        const bx = Math.round(px + ca * 5);
        const bz = Math.round(pz + sa * 5);
        drawLine(g, px, Math.round(y), pz, bx, Math.round(y) + 4, bz, 0, PALETTE.ironRib, 'iron');
      }
    }
    // Web suspension strands from apex & mid-rib to cocoon sac
    const topX = Math.round(CX + ca * 14);
    const topZ = Math.round(CZ + sa * 14);
    drawLine(g, topX, 68, topZ, CX, 56, CZ, 0, PALETTE.webStrand, 'silk');
    if (hi) {
      const midX = Math.round(CX + ca * 24);
      const midZ = Math.round(CZ + sa * 24);
      drawLine(g, midX, 34, midZ, Math.round(CX + ca * 14), 36, Math.round(CZ + sa * 14), 0, PALETTE.webStrand, 'silk');
    }
  }

  // 3. Bulbous woven shadow-violet spider silk cocoon sac (y = 18..58)
  const sacCenterY = 38;
  for (let dy = -20; dy <= 20; dy += 1) {
    const t = (dy + 20) / 40;
    const rad = 2 + Math.pow(Math.sin(t * Math.PI), 0.72) * 14.5;
    const rMax = Math.ceil(rad);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          const x = CX + dx;
          const y = sacCenterY + dy;
          const z = CZ + dz;
          const wrapBand = Math.abs(Math.sin(dy * 0.48 + Math.atan2(dz, dx) * 2.0)) > 0.78;
          if (d >= rad - 1.8) {
            if (wrapBand) {
              g.set(x, y, z, hi ? PALETTE.silkLight : PALETTE.silkMid, 'silk');
            } else {
              g.set(x, y, z, (dx + dy + dz) % 2 === 0 ? PALETTE.silkMid : PALETTE.silkDeep, 'fabric');
            }
          } else {
            g.set(x, y, z, PALETTE.silkDeep, 'fabric');
          }
        }
      }
    }
  }

  // 4. Faint lavender rune shimmer band inlaid around sac equator
  for (let i = 0; i < (hi ? 16 : 8); i += 1) {
    const a = (i / (hi ? 16 : 8)) * Math.PI * 2;
    const rx = Math.round(CX + Math.cos(a) * 14.2);
    const rz = Math.round(CZ + Math.sin(a) * 14.2);
    g.box(rx - 1, sacCenterY - 1, rz - 1, rx + 1, sacCenterY + 1, rz + 1, PALETTE.runeGlow, 'emissive_rune');
  }
  if (hi) {
    // Crown apex rune finial
    g.box(CX - 2, 58, CZ - 2, CX + 2, 62, CZ + 2, PALETTE.runeGlow, 'emissive_rune');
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
