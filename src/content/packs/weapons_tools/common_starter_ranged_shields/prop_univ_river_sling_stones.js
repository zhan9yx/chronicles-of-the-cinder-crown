import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_river_sling_stones';
export const VOXEL_SIZE = 0.008;
export const subKind = 'ammo';
export const displayNameZh = '挑拣鹅卵投石堆';
export const displayNameEn = 'Smooth Sling Stone Pile';

const ALLOWED_KEYS = Object.freeze(['stone']);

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

const STONE_BASES = [
  [0x9ea3a6, 0x878d91, 0xb8bdc0], // cool river slate
  [0xa89f92, 0x91887b, 0xc2b9ac], // warm limestone pebble
  [0x767d82, 0x5f666b, 0x8e969b], // dark river basalt
  [0xb3aca0, 0x999184, 0xcdc6ba], // pale quartz cobble
  [0x8c8780, 0x746f69, 0xa39e96], // mottled granite
];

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

function stampStone(g, cx, cy, cz, rx, ry, rz, yaw, palIdx) {
  const pal = STONE_BASES[palIdx % STONE_BASES.length];
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const maxR = Math.ceil(Math.max(rx, rz)) + 1;
  const maxRy = Math.ceil(ry) + 1;
  for (let dy = -maxRy; dy <= maxRy; dy += 1) {
    const y = Math.round(cy + dy);
    if (y < 0 || y >= g.dimY) continue;
    for (let dz = -maxR; dz <= maxR; dz += 1) {
      for (let dx = -maxR; dx <= maxR; dx += 1) {
        const lx = dx * cosY + dz * sinY;
        const lz = -dx * sinY + dz * cosY;
        const d = (lx * lx) / (rx * rx) + (dy * dy) / (ry * ry) + (lz * lz) / (rz * rz);
        if (d > 1.0) continue;
        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        if (x < 0 || x >= g.dimX || z < 0 || z >= g.dimZ) continue;
        const n = hash3(x, y + palIdx * 5, z);
        const topBias = clamp01((dy / ry) * 0.5 + 0.5);
        let hex = mixHex(pal[1], pal[0], topBias * 0.7 + n * 0.3);
        if (topBias > 0.65 && n > 0.35) hex = mixHex(hex, pal[2], 0.45);
        if (n < 0.14) hex = mixHex(hex, 0x52565a, 0.28);
        g.set(x, y, z, hex, 'stone');
      }
    }
  }
}

function buildGrid() {
  const W = 28;
  const H = 16;
  const D = 26;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Natural clustered pyramidal pile of 9 smooth water-worn ovoid river sling stones (1 connected component)
  // Base ring (6 touching stones grounded at y=0)
  stampStone(g, 9.5, 2.5, 10.5, 4.3, 2.8, 3.6, 0.35, 0);
  stampStone(g, 16.0, 2.4, 9.5, 4.1, 2.7, 3.4, -0.45, 1);
  stampStone(g, 19.5, 2.5, 14.5, 3.9, 2.8, 3.5, 0.85, 2);
  stampStone(g, 14.5, 2.6, 17.5, 4.4, 2.9, 3.6, 0.18, 3);
  stampStone(g, 8.5, 2.4, 15.8, 3.8, 2.7, 3.3, -0.62, 4);
  stampStone(g, 13.5, 2.7, 13.0, 4.2, 3.0, 3.8, 0.52, 1);

  // Second tier (2 stones nestled in valleys)
  stampStone(g, 11.8, 5.8, 12.2, 3.6, 2.6, 3.1, -0.35, 3);
  stampStone(g, 16.2, 5.9, 13.8, 3.7, 2.5, 3.0, 0.72, 0);

  // Crown stone on top
  stampStone(g, 13.9, 8.6, 13.2, 3.3, 2.4, 2.9, 0.22, 4);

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
