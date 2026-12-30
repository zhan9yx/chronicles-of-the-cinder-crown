import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_bowstring_wax_coil';
export const VOXEL_SIZE = 0.00625;
export const subKind = 'ammo';
export const displayNameZh = '上蜡备用麻弓弦';
export const displayNameEn = 'Spare Waxed Bowstring Coil';

const ALLOWED_KEYS = Object.freeze(['fabric', 'plaster']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', subKind]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind,
  everydayStarterTier: 'common_everyday',
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

const HEMP = [0xbda378, 0xa88e64, 0xd0b88e, 0x947b53, 0xc7ad82];
const SERVING = [0x6e472b, 0x5c3a21, 0x805434];
const WAX = [0xe8c468, 0xdcb452, 0xf2d482, 0xcda142, 0xf7e19c];

function downsampleLod1(src, nextVoxelSize) {
  const dx = Math.max(1, Math.ceil(src.dimX / 2));
  const dy = Math.max(1, Math.ceil(src.dimY / 2));
  const dz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dx, dy, dz, nextVoxelSize);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let bestCount = 0;
        let bestCell = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (cell === 0) continue;
              const c = (counts.get(cell) || 0) + 1;
              counts.set(cell, c);
              if (c > bestCount) {
                bestCount = c;
                bestCell = cell;
              }
            }
          }
        }
        if (bestCell !== 0) {
          const matId = (bestCell >>> 24) & 0xff;
          const rgb = bestCell & 0xffffff;
          const key = src.materialKeys[matId - 1] || ALLOWED_KEYS[0];
          dst.set(x, y, z, rgb, key);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildGrid() {
  const W = 30;
  const H = 14;
  const D = 26;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Coiled hank of braided hemp bowstring on left/center (cx=11.0, cz=13.0)
  const cx = 11.2;
  const cz = 13.0;
  for (let y = 0; y <= 5; y += 1) {
    const majorR = y <= 1 ? 6.6 : y <= 3 ? 6.9 : 6.4;
    const minorR = y === 0 ? 2.1 : y === 5 ? 1.5 : 2.3;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const dy = y - 2.3;
        const torusD = Math.hypot(r - majorR, dy * 1.15);
        if (torusD > minorR) continue;

        const ang = Math.atan2(dz, dx);
        const n = hash3(x, y, z);
        // Dark brown leather-cord serving wraps holding coil loops together
        const isWrap = Math.abs(ang - 1.57) < 0.24 || Math.abs(ang + 1.57) < 0.24;
        if (isWrap) {
          g.set(x, y, z, mixHex(SERVING[(x + y + z) % SERVING.length], 0x3b2412, n * 0.3), 'fabric');
        } else {
          const twist = Math.sin(ang * 18.0 + y * 1.4) * 0.5 + 0.5;
          const base = HEMP[(x + y * 2 + z) % HEMP.length];
          g.set(x, y, z, mixHex(base, twist > 0.5 ? 0xdac39a : 0x856d47, n * 0.28), 'fabric');
        }
      }
    }
  }

  // Molded round cake of pale amber/cream beeswax touching right edge of bowstring coil
  const wx = 21.0;
  const wz = 13.0;
  for (let y = 0; y <= 5; y += 1) {
    const rad = y === 0 ? 5.1 : y === 5 ? 4.4 : 5.4;
    for (let z = 6; z <= 20; z += 1) {
      for (let x = 14; x <= 28; x += 1) {
        const dx = x - wx;
        const dz = z - wz;
        const r = Math.hypot(dx, dz);
        if (r > rad) continue;
        const ang = Math.atan2(dz, dx);
        // Radial molded grooves stamped on top face
        if (y === 5 && r > 1.2 && r < 4.0 && Math.abs(Math.sin(ang * 4.0)) < 0.24) continue;
        const n = hash3(x, y + 9, z);
        const base = WAX[(x + y + z) % WAX.length];
        const hex = y === 5 ? mixHex(base, 0xf9eaad, 0.38) : mixHex(base, 0xbc8e30, (1 - y / 5) * 0.26 + n * 0.22);
        g.set(x, y, z, hex, 'plaster');
      }
    }
  }

  // Small connecting bridge of braided string end resting against the wax cake
  g.set(17, 1, 13, HEMP[1], 'fabric');
  g.set(16, 2, 13, HEMP[0], 'fabric');
  g.set(17, 2, 12, HEMP[2], 'fabric');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  return finish(id, g, ctx, {
    materialKeys: ALLOWED_KEYS,
    atomicSpec,
    furnishingMeta,
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_weapons_tools_common_starter_ranged_shields',
  name: displayNameZh,
  nameEn: displayNameEn,
  category: 'prop',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['prop', 'common_everyday', subKind]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
