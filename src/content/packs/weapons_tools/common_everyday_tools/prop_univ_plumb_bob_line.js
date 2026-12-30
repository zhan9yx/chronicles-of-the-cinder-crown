/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_plumb_bob_line.js
 * COMMON-07 standalone workshop prop: Plumb Bob & Hemp Line (黄铜绳坠铅垂线).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_plumb_bob_line';
export const VOXEL_SIZE = 0.005;

const GRID_W = 38;
const GRID_H = 16;
const GRID_D = 28;
const MATERIAL_KEYS = Object.freeze(['brass', 'fabric']);
const PRIMARY_MAT = 'brass';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'plumb_bob']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 89) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.92) << 8)
    | clampByte((base & 255) + d * 0.72);
}

function initGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2));
  const dh = Math.max(2, Math.ceil(src.dimY / 2));
  const dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = initGrid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let bestHex = 0, bestMat = PRIMARY_MAT, bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const mk = src.materialKeys[((cell >>> 24) & 0xff) - 1] || PRIMARY_MAT;
              const score = (mk !== PRIMARY_MAT ? 3 : 1) + (dy === 0 ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                bestHex = cell & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildPlumbGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);

  const brassBase = 0xc59a38;
  const brassBright = 0xe3bd5d;
  const brassDark = 0x8e6b21;
  const hempBase = 0xc7b185;
  const hempDark = 0x9c865b;

  // 1. Turned conical/acorn brass plumb bob resting horizontally on y=0 (x=2..14, z=12..19)
  const bobCZ = 15.5;
  const bobCY = 3.2;
  for (let x = 2; x <= 14; x += 1) {
    let r = 0;
    if (x <= 10) {
      // Pointed conical body widening from x=2 (tip) to x=10 (shoulder)
      r = 0.7 + ((x - 2) / 8) * 3.1;
    } else if (x <= 12) {
      // Turned shoulder ring
      r = x === 11 ? 3.55 : 2.85;
    } else if (x === 13) {
      // Knurled cap neck
      r = 2.0;
    } else {
      // Eyelet ring
      r = 1.25;
    }
    for (let y = 0; y <= 8; y += 1) {
      for (let z = 11; z <= 20; z += 1) {
        if (Math.hypot(y - bobCY, z - bobCZ) > r) continue;
        const n = hash3(x, y, z, 101);
        const isRing = x === 10 || x === 13;
        const col = isRing ? brassBright : (n > 0.5 ? brassBase : brassDark);
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 18), 'brass');
      }
    }
  }
  // Ensure direct tip support voxel
  g.set(2, 0, 15, brassDark, 'brass');
  g.set(3, 0, 15, brassDark, 'brass');
  g.set(4, 0, 15, brassDark, 'brass');

  // 2. Coiled hemp-wrapped line spool/winder on right (x=21..33, z=10..20)
  const spoolCZ = 14.5;
  const spoolCY = 4.6;
  for (let x = 21; x <= 33; x += 1) {
    const isFlange = x === 21 || x === 22 || x === 32 || x === 33;
    const r = isFlange ? 5.2 : 4.1;
    for (let y = 0; y <= 11; y += 1) {
      for (let z = 8; z <= 21; z += 1) {
        if (Math.hypot(y - spoolCY, z - spoolCZ) > r) continue;
        const n = hash3(x, y, z, 113);
        if (isFlange) {
          const rim = Math.hypot(y - spoolCY, z - spoolCZ) > 4.2;
          g.set(x, y, z, jitterHex(rim ? brassBright : brassBase, (n - 0.5) * 18), 'brass');
        } else {
          // Parallel coiled hemp windings
          const coil = (x % 2 === 0) ? hempBase : hempDark;
          g.set(x, y, z, jitterHex(coil, (n - 0.5) * 18), 'fabric');
        }
      }
    }
  }

  // 3. Continuous braided hemp cord sweeping gently across floor from bob eyelet (14,2,15) to spool (23,1,14)
  const steps = 60;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const wx = Math.round(14 + t * 9.5);
    const wz = Math.round(15.5 + Math.sin(t * Math.PI) * 5.2);
    const wy = Math.round(2 * (1 - t) + 1 * t - Math.sin(t * Math.PI) * 1.1);
    const py = Math.max(0, wy);
    const n = hash3(wx, py, wz, 131);
    g.set(wx, py, wz, jitterHex(i % 4 < 2 ? hempBase : hempDark, (n - 0.5) * 16), 'fabric');
    if (g.inBounds(wx, py, wz + 1) && i % 2 === 0) {
      g.set(wx, py, wz + 1, jitterHex(hempDark, (n - 0.5) * 16), 'fabric');
    }
  }
  // Ensure clean connection into spool underside
  g.set(22, 0, 14, hempBase, 'fabric');
  g.set(23, 0, 14, hempBase, 'fabric');
  g.set(23, 1, 14, hempDark, 'fabric');

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildPlumbGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
    dryShell: true,
    dryShellOnly: true,
  });
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  if (typeof idOrOpts === 'object' && idOrOpts) return buildVisual(idOrOpts);
  const opts = maybeOpts && typeof maybeOpts === 'object' ? { ...maybeCtx, ...maybeOpts } : (maybeCtx || {});
  return buildVisual(opts);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_weapons_common_everyday_tools',
  name: '黄铜绳坠铅垂线',
  nameEn: 'Plumb Bob & Hemp Line',
  category: 'prop',
  subKind: 'workshop_prop',
  standardId: 'prop.small',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'plumb_bob']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
