import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_crude_iron_javelin';
export const VOXEL_SIZE = 0.008;
export const subKind = 'spear';
export const displayNameZh = '粗铁投掷标枪';
export const displayNameEn = 'Crude Iron Javelin';

const ALLOWED_KEYS = Object.freeze(['timber', 'iron']);

export const weaponMeta = Object.freeze({
  weaponClass: 'spear',
  gripMode: 'one_hand',
  gripDiameterMeters: 0.032,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.82, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 0.58, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, 1.664, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', subKind]),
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

const ASH_SHAFT = [0x8c643c, 0x7d5733, 0x9c7349, 0x6e4a2a, 0xab8255];
const GRIP_BAND = [0x5d3d22, 0x4f321b, 0x6d4a2b];
const IRON = [0x474c54, 0x585e67, 0x393d44, 0x6b727d];
const IRON_EDGE = 0x8d95a0;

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
  // 208 voxels * 0.008m = 1.664m strictly in [1.60, 2.40]m
  const W = 14;
  const H = 212;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 6.5;
  const cz = 6.5;

  // Iron butt spike ferrule (y=0..8)
  for (let y = 0; y <= 8; y += 1) {
    const rad = y <= 2 ? 1.15 : y <= 5 ? 1.45 : 1.75;
    for (let z = 3; z <= 10; z += 1) {
      for (let x = 3; x <= 10; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= rad) {
          const n = hash3(x, y, z);
          g.set(x, y, z, mixHex(IRON[(x + y + z) % IRON.length], 0x262a2f, n * 0.35), 'iron');
        }
      }
    }
  }

  // Slender tapered ash wood throwing shaft (y=9..174, diameter <= 0.032m = 4 voxels)
  for (let y = 9; y <= 174; y += 1) {
    const isGripWrap = (y >= 92 && y <= 112);
    const rad = isGripWrap ? 1.95 : (y < 40 ? 1.45 : 1.75);
    for (let z = 3; z <= 10; z += 1) {
      for (let x = 3; x <= 10; x += 1) {
        if (Math.hypot(x - cx, z - cz) > rad) continue;
        const n = hash3(x, y, z);
        if (isGripWrap) {
          const hex = mixHex(GRIP_BAND[(y + x) % GRIP_BAND.length], 0x3b2412, (y % 2 === 0 ? 0.25 : 0.05) + n * 0.22);
          g.set(x, y, z, hex, 'timber');
        } else {
          const grain = Math.sin(y * 0.28 + x * 1.1) * 0.5 + 0.5;
          const hex = mixHex(ASH_SHAFT[(x + y + z) % ASH_SHAFT.length], grain > 0.5 ? 0xb58d5e : 0x5d3d20, n * 0.32);
          g.set(x, y, z, hex, 'timber');
        }
      }
    }
  }

  // Socketed iron sleeve neck (y=175..184)
  for (let y = 175; y <= 184; y += 1) {
    const t = (y - 175) / 9;
    const rad = 1.95 * (1 - t * 0.25);
    for (let z = 3; z <= 10; z += 1) {
      for (let x = 3; x <= 10; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= rad) {
          const n = hash3(x, y, z);
          const isBand = y === 175 || y === 180;
          g.set(x, y, z, isBand ? IRON_EDGE : mixHex(IRON[(x + y) % IRON.length], 0x2a2e33, n * 0.35), 'iron');
        }
      }
    }
  }

  // Narrow pyramidal bodkin forged iron javelin head (y=185..207 -> 208 voxels = 1.664m)
  for (let y = 185; y <= 207; y += 1) {
    const t = (y - 185) / 22;
    // Slight flare at shoulder, then sharp diamond-section taper to point
    const halfW = t < 0.18 ? 1.8 + (t / 0.18) * 1.1 : Math.max(0.5, 2.9 * (1 - (t - 0.18) / 0.82));
    for (let z = 2; z <= 11; z += 1) {
      for (let x = 2; x <= 11; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax + az > halfW + 0.35) continue;
        const n = hash3(x, y, z);
        const isEdge = ax + az > halfW - 0.55;
        const hex = isEdge
          ? mixHex(IRON_EDGE, 0xb0b8c4, n * 0.3)
          : mixHex(IRON[(x + y + z) % IRON.length], 0x2b2f35, n * 0.35);
        g.set(x, y, z, hex, 'iron');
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
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', subKind]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
