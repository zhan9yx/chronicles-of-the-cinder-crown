import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_weighted_throwing_stick';
export const VOXEL_SIZE = 0.008;
export const subKind = 'ranged_misc';
export const displayNameZh = '配重投掷短猎棒';
export const displayNameEn = 'Weighted Throwing Stick';

const ALLOWED_KEYS = Object.freeze(['timber', 'iron']);

export const weaponMeta = Object.freeze({
  weaponClass: 'axe_1h',
  gripMode: 'one_hand',
  gripDiameterMeters: 0.034,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.14, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, 0.68, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', subKind, 'axe_1h']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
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

const HARDWOOD = [0x6e482b, 0x7d5333, 0x5c3a21, 0x8a5e3b, 0x50321b];
const GRIP_WOOD = [0x9c7246, 0x8f663c, 0xab8052];
const IRON = [0x3b3f45, 0x4c5259, 0x2f3338, 0x626973];
const IRON_RIVET = 0x838a94;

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
  // 85 voxels * 0.008m = 0.68m strictly inside [0.65, 1.05]m
  const W = 20;
  const H = 88;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cz = 6.5;
  const maxY = 84;

  for (let y = 0; y <= maxY; y += 1) {
    const t = y / maxY;
    // Gently curved aerodynamic throwing stick centerline curving forward at striking head
    const cx = 7.0 + Math.sin(t * Math.PI * 0.92) * 3.8 + Math.pow(t, 2.2) * 2.2;

    // Tapered shaft swelling into flattened weighted aerodynamic club head
    let rx, rz;
    if (y <= 3) {
      // Flared pommel cap
      rx = 2.4;
      rz = 2.2;
    } else if (y <= 52) {
      // Grip & slender aerodynamic shaft (~0.034m grip)
      rx = 2.1 + (t > 0.35 ? (t - 0.35) * 2.0 : 0);
      rz = 1.9;
    } else if (y <= 78) {
      // Weighted broad throwing head
      const ht = (y - 52) / 26;
      rx = 2.6 + Math.sin(ht * Math.PI) * 2.85;
      rz = 2.0 + Math.sin(ht * Math.PI) * 1.15;
    } else {
      // Rounded chamfered striking tip
      const et = (y - 78) / 6;
      rx = Math.max(1.2, 2.6 * (1 - et * 0.55));
      rz = Math.max(1.1, 2.0 * (1 - et * 0.5));
    }

    const isGrip = y >= 10 && y <= 24;
    const isIronCollar = (y >= 0 && y <= 2) || (y >= 56 && y <= 59) || (y >= 70 && y <= 73);

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz > 1.0) continue;

        const n = hash3(x, y, z);
        if (isIronCollar) {
          const isRivet = (y === 57 || y === 71) && (Math.abs(dz) > 0.55 && Math.abs(dx) < 0.35);
          const hex = isRivet
            ? IRON_RIVET
            : mixHex(IRON[(x + y + z) % IRON.length], 0x22262a, n * 0.36);
          g.set(x, y, z, hex, 'iron');
        } else if (isGrip) {
          const wrap = y % 2 === 0;
          const base = GRIP_WOOD[(x + y + z) % GRIP_WOOD.length];
          g.set(x, y, z, mixHex(base, wrap ? 0x6f4a29 : 0xb58a59, n * 0.3), 'timber');
        } else {
          const grain = Math.sin(y * 0.35 + x * 0.9) * 0.5 + 0.5;
          const base = HARDWOOD[(x + y + z) % HARDWOOD.length];
          g.set(x, y, z, mixHex(base, grain > 0.5 ? 0x996943 : 0x452a16, n * 0.32), 'timber');
        }
      }
    }
  }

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
    weaponMeta,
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
  category: 'weapon_tool',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_KEYS,
  atomicSpec,
  furnishingMeta,
  weaponMeta,
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', subKind, 'axe_1h']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
