/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w8_atomic_c10_alp_snowclad_granite_megalith.js
 * Wave S2W8D-AN04 Standalone Mastercraft Prop:
 * `c10_alp_snowclad_granite_megalith` - Snowclad Granite Megalith.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_alp_snowclad_granite_megalith';

const VS = 0.02;
const DIM_X = 72;  // 1.44m wide
const DIM_Y = 136; // 2.72m tall (<= 256)
const DIM_Z = 64;  // 1.28m deep

const CX = Math.floor(DIM_X / 2);
const CZ = Math.floor(DIM_Z / 2);

export const spec = Object.freeze({
  id: entryId,
  name: '覆雪花岗砾',
  nameEn: 'Snowclad Granite Megalith',
  lore: '微倾裂纹花岗岩高山立石，迎风肩部堆积厚重风蚀白雪，背风悬檐垂挂晶莹冰凌，基部散落冻土与碎石。',
  category: 'prop',
  domain: 'alpine_flora',
  functionalSlotType: 'megalith',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c10', 'alpine', 'granite', 'megalith', 'snow', 'ice', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'megalith_face_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.12, z: 0.34 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'megalith_ice_gather',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0.86, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0, z: 0.0 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'megalith_fracture_clue',
      kind: 'clue',
      socket: 'megalith_face_inspect',
      at: Object.freeze([0, 1.12, 0.3]),
    }),
    Object.freeze({
      id: 'megalith_harvest_ice',
      kind: 'resource',
      socket: 'megalith_ice_gather',
      at: Object.freeze([0.36, 0.86, 0]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  graniteDark: 0x4c5157,
  graniteMid: 0x6f767e,
  graniteLight: 0x9aa0a8,
  quartzVein: 0xd0d4d9,
  soilFreeze: 0x4c443c,
  snowShadow: 0xc9d7e3,
  snowPure: 0xeef4f8,
  iceDeep: 0x7cb8d4,
  iceClear: 0xb7e3f5,
  lichenPale: 0x7f8f72,
});

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['stone', 'snow', 'ice', 'soil', 'foliage'],
  });

  // 1. Grounded frozen soil & scree mound base (y = 0..8)
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -32; dx <= 32; dx += 1) {
      const d = Math.hypot(dx / 31, dz / 27);
      if (d <= 0.96) {
        const h = Math.round((1 - d) * 6);
        g.box(CX + dx, 0, CZ + dz, CX + dx, h, CZ + dz,
          d > 0.65 ? PALETTE.snowShadow : PALETTE.soilFreeze,
          d > 0.65 ? 'snow' : 'soil');
        if (d <= 0.55 && ((dx * 7 + dz * 11) & 7) === 0) {
          g.set(CX + dx, h + 1, CZ + dz, PALETTE.graniteDark, 'stone');
        }
      }
    }
  }

  // 2. Tall leaning fractured alpine granite standing-stone megalith (y = 2..126)
  for (let y = 2; y <= 126; y += 1) {
    const t = y / 126;
    const leanX = Math.round(t * 9 - Math.sin(t * Math.PI) * 2);
    const leanZ = Math.round(t * -3);
    const rx = Math.max(4, Math.round(20 * (1 - t * 0.52) + Math.sin(t * 7.2) * 2.2));
    const rz = Math.max(4, Math.round(15 * (1 - t * 0.48) + Math.cos(t * 5.8) * 1.8));
    // Carve an asymmetric fracture shoulder on +X side near y = 62..76
    const shoulderNotch = y > 62 && y < 78 ? 5 : 0;

    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx - (dx > 0 ? shoulderNotch : 0); dx += 1) {
        const oct = Math.max(Math.abs(dx / rx), Math.abs(dz / rz), (Math.abs(dx / rx) + Math.abs(dz / rz)) * 0.72);
        if (oct <= 1.0) {
          const x = CX + leanX + dx;
          const z = CZ + leanZ + dz;
          if (x < 0 || x >= DIM_X || z < 0 || z >= DIM_Z) continue;
          const quartz = Math.abs((x * 0.4 + y * 0.25) % 14 - 7) < 0.8;
          const lichen = hi && dx > rx * 0.5 && y < 58 && ((y + z) % 9 === 0);
          if (lichen) {
            g.set(x, y, z, PALETTE.lichenPale, 'foliage');
          } else if (quartz) {
            g.set(x, y, z, PALETTE.quartzVein, 'stone');
          } else {
            const gCol = (dx < -rx * 0.3) ? PALETTE.graniteDark : ((y % 11 < 4) ? PALETTE.graniteMid : PALETTE.graniteLight);
            g.set(x, y, z, gCol, 'stone');
          }
        }
      }
    }
  }

  // 3. Wind-sculpted white snowdrifts on crown & windward (-X) shoulder ledges
  const drifts = [
    [CX + 9, 126, CZ - 3, 10, 8, 9],
    [CX - 8, 94, CZ - 1, 9, 6, 10],
    [CX - 11, 56, CZ + 2, 10, 6, 9],
    [CX + 13, 62, CZ + 1, 7, 5, 8],
  ];
  for (const [sx, sy, sz, rx, ry, rz] of drifts) {
    for (let dy = -2; dy <= ry; dy += 1) {
      const y = sy + dy;
      if (y < 0 || y >= DIM_Y) continue;
      for (let dz = -rz; dz <= rz; dz += 1) {
        const z = sz + dz;
        if (z < 0 || z >= DIM_Z) continue;
        for (let dx = -rx; dx <= rx; dx += 1) {
          const x = sx + dx;
          if (x < 0 || x >= DIM_X) continue;
          const d = Math.hypot(dx / rx, dy / ry, dz / rz);
          if (d <= 0.96) {
            g.set(x, y, z, dy < 1 ? PALETTE.snowShadow : PALETTE.snowPure, 'snow');
          }
        }
      }
    }
  }

  // 4. Translucent hanging icicle fringe beneath the leeward (+X) shoulder overhang
  const icicleCount = hi ? 5 : 3;
  for (let i = 0; i < icicleCount; i += 1) {
    const iz = CZ - 6 + i * (hi ? 3 : 5);
    const ix = CX + 14 + (i % 2);
    const len = 10 + (i * 3) % 9;
    for (let k = 0; k < len; k += 1) {
      const iy = 60 - k;
      if (iy > 6) {
        g.set(ix, iy, iz, k < len * 0.5 ? PALETTE.iceDeep : PALETTE.iceClear, 'ice');
      }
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
