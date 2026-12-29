import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_salt_pinch_dish';
export const VOXEL_SIZE = 0.008;

const W = 28;
const H = 18;
const D = 28;
const CX = 13.5;
const CZ = 13.5;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['common_everyday', 'salt', 'condiment', 'pinch_dish', 'terracotta']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'dish_tableware',
  subKind: 'staple_condiment',
  displayNameZh: '小碟粗粒海盐',
  displayNameEn: 'Coarse Salt Pinch Dish',
  everydayStarterTier: 'common_everyday',
  zeroMatteVoxel: true,
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const DISH_CLAY = [
  0xb36947, 0xa55e3d, 0xbf7652, 0x975335, 0xc9825d,
  0xac6342, 0xb96f4c, 0x8e4d30, 0xd18a65,
];
const DISH_FOOT = [0x7d442b, 0x8a4c31, 0x6f3b25, 0x764028, 0x915236];
const DISH_RIM = [0x995236, 0xa85f40, 0x8a472e, 0xb16847, 0x80422a];
const SALT_HIGHLIGHT = [0xfdfdfd, 0xf6f7f9, 0xedeff2, 0xf9fafb, 0xf2f4f7];
const SALT_BODY = [
  0xe4e8ee, 0xdce1e8, 0xeae7df, 0xd2d8e1, 0xefede6,
  0xe0e5ec, 0xd7dce5, 0xebe9e1,
];

function buildSaltDishGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['tile'];
  g._matIndexByKey = new Map([['tile', 1]]);

  // Shallow terracotta pinch dish: outer diameter 14 vox (0.112m), height y = 0..4
  const OUTER_R = [4.4, 5.8, 6.6, 7.0, 7.0];
  const INNER_R = [0,   0,   4.8, 5.5, 5.8];

  for (let y = 0; y <= 4; y += 1) {
    const rOut = OUTER_R[y];
    const rIn = INNER_R[y];

    for (let x = 2; x < W - 2; x += 1) {
      const dx = x - CX;
      for (let z = 2; z < D - 2; z += 1) {
        const dz = z - CZ;
        const r = Math.hypot(dx, dz);
        const h = hash3(x, y, z);

        if (y === 0) {
          if (r <= rOut) {
            g.set(x, y, z, DISH_FOOT[Math.floor(h * DISH_FOOT.length)], 'tile');
          }
          continue;
        }
        if (y === 1) {
          if (r <= rOut) {
            g.set(x, y, z, DISH_CLAY[Math.floor(h * DISH_CLAY.length)], 'tile');
          }
          continue;
        }
        if (r >= rIn && r <= rOut) {
          const col = y === 4
            ? DISH_RIM[Math.floor(h * DISH_RIM.length)]
            : DISH_CLAY[Math.floor(h * DISH_CLAY.length)];
          g.set(x, y, z, col, 'tile');
        }
      }
    }
  }

  // Sculpted conical mound of coarse faceted sea salt crystals inside the dish (y = 2..8)
  for (let x = 2; x < W - 2; x += 1) {
    const dx = x - CX;
    for (let z = 2; z < D - 2; z += 1) {
      const dz = z - CZ;
      const r = Math.hypot(dx, dz);
      if (r > 5.4) continue;

      const ang = Math.atan2(dz, dx);
      const jitter = (hash3(x, 13, z) - 0.5) * 0.9 + Math.sin(ang * 4.0) * 0.25;
      const coneH = 7.9 - r * 1.05 + jitter;
      const topY = Math.min(8, Math.floor(coneH));

      for (let y = 2; y <= topY; y += 1) {
        // Don't overwrite clay wall voxels
        if (g.get(x, y, z)) continue;
        const h = hash3(x, y * 3, z);
        const isSunlit = y >= topY - 1 && (dx + dz <= 1.5 || h > 0.65);
        const col = isSunlit
          ? SALT_HIGHLIGHT[Math.floor(h * SALT_HIGHLIGHT.length)]
          : SALT_BODY[Math.floor(h * SALT_BODY.length)];
        g.set(x, y, z, col, 'plaster');
      }
    }
  }

  // A couple of scattered coarse salt crystals resting right along the inner rim shelf
  const specks = [
    [CX + 3, 4, CZ - 2],
    [CX - 3, 4, CZ + 2],
    [CX + 1, 5, CZ + 3],
    [CX - 2, 5, CZ - 3],
  ];
  for (let i = 0; i < specks.length; i += 1) {
    const [sx, sy, sz] = [Math.round(specks[i][0]), specks[i][1], Math.round(specks[i][2])];
    if (!g.get(sx, sy, sz) && g.get(sx, sy - 1, sz)) {
      g.set(sx, sy, sz, SALT_HIGHLIGHT[i % SALT_HIGHLIGHT.length], 'plaster');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = buildSaltDishGrid();
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    furnishingMeta,
    voxelPitchM: VOXEL_SIZE,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export function createInstance(ctx = {}) {
  return build(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: '小碟粗粒海盐',
  nameEn: 'Coarse Salt Pinch Dish',
  category: 'dish_tableware',
  subKind: 'staple_condiment',
  voxelSizeMeters: VOXEL_SIZE,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
