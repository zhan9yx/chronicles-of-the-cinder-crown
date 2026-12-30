import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wood_butter_tub';
export const VOXEL_SIZE = 0.008;
export const subKind = 'pantry_jar';
export const displayNameZh = '木箍黄油小桶';
export const displayNameEn = 'Small Wooden Butter Tub';
export const defaultRecipe = 'dairy_butter';
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const ALLOWED_KEYS = Object.freeze(['timber', 'iron']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 900,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe,
    rim_y: 0.136,
    min: Object.freeze([-0.072, 0.016, -0.072]),
    max: Object.freeze([0.072, 0.136, 0.072]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', subKind]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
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

const OAK_A = [0x9e7144, 0xab7d4d, 0x8f643a];
const OAK_B = [0xb68a58, 0xc29764, 0xa87c4b];
const STAVE_SEAM = 0x5c3c20;
const IRON = [0x3d4146, 0x4b5057, 0x31353a, 0x595f67];
const IRON_RIVET = 0x767d85;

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
  const H = 26;
  const D = 30;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 14.5;
  const cz = 14.5;

  // Slightly flared coopered wooden butter tub (y=0..16 -> 0.136m rim; ears reach y=20 -> 0.168m)
  for (let y = 0; y <= 16; y += 1) {
    const t = y / 16;
    const rOut = 9.2 + t * 1.9;
    const rIn = y <= 1 ? 0 : rOut - 1.55;
    const isHoop = (y >= 3 && y <= 4) || (y >= 12 && y <= 13);

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut + (isHoop ? 0.5 : 0) || r < rIn) continue;

        const ang = Math.atan2(dz, dx);
        const stavePos = ((ang + Math.PI) / (Math.PI * 2)) * 14;
        const staveIdx = Math.floor(stavePos);
        const staveFrac = stavePos - staveIdx;
        const isSeam = staveFrac < 0.08 || staveFrac > 0.92;
        const n = hash3(x, y, z);

        if (isHoop && r > rOut - 0.55) {
          const isRivet = (y === 3 || y === 12) && Math.abs(Math.sin(ang * 3.0)) > 0.96;
          const hex = isRivet ? IRON_RIVET : mixHex(IRON[(x + y + z) % IRON.length], 0x26292d, n * 0.35);
          g.set(x, y, z, hex, 'iron');
        } else {
          const pal = staveIdx % 2 === 0 ? OAK_A : OAK_B;
          let hex = pal[(y + staveIdx) % pal.length];
          if (isSeam && y > 1) hex = mixHex(hex, STAVE_SEAM, 0.55);
          else hex = mixHex(hex, y === 1 ? 0x7a542f : 0xcfa574, n * 0.28 + t * 0.1);
          if (y === 16) hex = mixHex(hex, 0xd4ae80, 0.35);
          g.set(x, y, z, hex, 'timber');
        }
      }
    }
  }

  // Two tall opposite eared carrying-stave handles rising 4 voxels above rim with oval cutout holes
  for (const side of [-1, 1]) {
    for (let y = 16; y <= 20; y += 1) {
      const rMid = 9.9 + ((y - 16) / 4) * 0.5;
      const xBase = Math.round(cx + side * rMid);
      for (let dz = -2; dz <= 2; dz += 1) {
        const z = Math.round(cz + dz);
        // Rounded top ear corners
        if (y === 20 && Math.abs(dz) === 2) continue;
        // Clean finger-grip cutout hole in center of each ear
        if (y === 18 && Math.abs(dz) <= 1) continue;
        const hex = mixHex(OAK_B[(y + Math.abs(dz)) % OAK_B.length], 0x6f4a28, y === 16 ? 0.18 : 0.08);
        g.set(xBase, y, z, hex, 'timber');
        g.set(xBase + (side > 0 ? -1 : 1), y, z, mixHex(hex, 0x8d6338, 0.2), 'timber');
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
    dryShell,
    dryShellOnly,
    initialVolumeLiters,
    defaultRecipe,
    fluidContainers,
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
  packId: 'pack_props_common_everyday_containers',
  name: displayNameZh,
  nameEn: displayNameEn,
  category: 'prop',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell,
  dryShellOnly,
  initialVolumeLiters,
  defaultRecipe,
  fluidContainers,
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
