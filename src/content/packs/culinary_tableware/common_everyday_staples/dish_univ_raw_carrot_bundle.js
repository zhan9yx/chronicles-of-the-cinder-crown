import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_raw_carrot_bundle';
export const VOXEL_SIZE = 0.008;

const GRID_W = 32;
const GRID_H = 20;
const GRID_D = 28;
const ALLOWED_MATS = Object.freeze(['foliage', 'fabric']);

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function carrotColor(t, x, y, z, dirt, topShade) {
  const n = hash3(x, y, z) - 0.5;
  if (dirt) {
    return rgb(118 + n * 22, 82 + n * 18, 48 + n * 14);
  }
  const r = 226 - t * 28 + topShade * 20 + n * 20;
  const g = 102 - t * 22 + topShade * 24 + n * 18;
  const b = 26 + t * 8 + topShade * 10 + n * 10;
  return rgb(r, g, b);
}

function leafColor(u, x, y, z, bright) {
  const n = hash3(x, y, z) - 0.5;
  return rgb(
    54 + u * 34 + (bright ? 18 : 0) + n * 18,
    132 + u * 40 + (bright ? 22 : 0) + n * 20,
    40 + u * 16 + n * 14
  );
}

function twineColor(x, y, z, highlight) {
  const n = hash3(x, y, z) - 0.5;
  const ridge = ((x + y + z) % 2 === 0) ? 14 : -10;
  return rgb(
    182 + ridge + (highlight ? 16 : 0) + n * 16,
    152 + ridge + (highlight ? 12 : 0) + n * 14,
    104 + ridge * 0.7 + n * 12
  );
}

function sculptCarrot(g, spec) {
  const { x0, x1, z0, z1, yBase, maxR, bend, dirtSeed } = spec;
  const len = x1 - x0;
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / len;
    const rad = t < 0.88
      ? 0.7 + Math.pow(t / 0.88, 0.74) * (maxR - 0.7)
      : maxR * (1 - (t - 0.88) / 0.25);
    const cz = z0 + (z1 - z0) * t + Math.sin(t * Math.PI) * bend;
    const cy = yBase + Math.max(0.7, rad * 0.88);
    const ring = Math.sin(x * 2.15 + dirtSeed) > 0.7;

    for (let y = Math.max(0, Math.floor(cy - rad - 1)); y <= Math.min(GRID_H - 1, Math.ceil(cy + rad + 1)); y++) {
      for (let z = Math.max(0, Math.floor(cz - rad - 1)); z <= Math.min(GRID_D - 1, Math.ceil(cz + rad + 1)); z++) {
        const dy = (y - cy) / Math.max(0.65, rad * 0.88);
        const dz = (z - cz) / Math.max(0.65, rad);
        const d2 = dy * dy + dz * dz;
        if (d2 <= 1.0) {
          const dirtPatch = (hash3(x + dirtSeed, y, z + 7) > 0.84 && t < 0.65) || (ring && d2 > 0.78 && dy < 0);
          const shade = dy > 0.25 ? 1 : (dy < -0.35 ? -0.5 : 0);
          g.set(x, y, z, carrotColor(1 - t, x, y, z, dirtPatch, shade), 'foliage');
        }
      }
    }
  }

  // Tuft of greens attached to crown (x1)
  const cx = x1;
  const cz = Math.round(z1);
  const cy = Math.round(yBase + maxR * 0.9);
  for (let d = 0; d < 5; d++) {
    const spreadZ = (d - 2) * 0.58;
    const spreadY = 0.22 + (d % 2) * 0.42;
    const fLen = 5 + (d % 3);
    for (let s = 0; s <= fLen; s++) {
      const u = s / fLen;
      const lx = Math.min(GRID_W - 1, Math.round(cx + s * 0.9));
      const ly = Math.min(GRID_H - 1, Math.max(0, Math.round(cy + spreadY * s * 0.85 - u * u * 0.8)));
      const lz = Math.min(GRID_D - 1, Math.max(0, Math.round(cz + spreadZ * s * 0.75)));
      g.set(lx, ly, lz, leafColor(u * 0.6, lx, ly, lz, d % 2 === 0), 'foliage');
      if (s >= 2) {
        const side = s % 2 === 0 ? 1 : -1;
        const pz = Math.min(GRID_D - 1, Math.max(0, lz + side));
        g.set(lx, ly, pz, leafColor(u, lx, ly, pz, false), 'foliage');
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dish_tableware', 'common_everyday', 'produce_raw']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? ITEM_ID : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['foliage'];
  g._matIndexByKey = new Map([['foliage', 1]]);

  // 3 carrots nestled together (2 bottom on y=0, 1 perched tightly on top)
  sculptCarrot(g, { x0: 3, x1: 21, z0: 10.5, z1: 11.8, yBase: 0, maxR: 3.1, bend: -0.9, dirtSeed: 1 });
  sculptCarrot(g, { x0: 5, x1: 22, z0: 16.5, z1: 15.2, yBase: 0, maxR: 3.0, bend: 0.8, dirtSeed: 5 });
  sculptCarrot(g, { x0: 4, x1: 20, z0: 13.8, z1: 13.5, yBase: 3.8, maxR: 2.9, bend: 0.4, dirtSeed: 11 });

  // Thick coarse hemp/linen cord tightly hugging the carrot bundle midsection x=14..15
  const isCarrot = (x, y, z) => g.inBounds(x, y, z) && g.isSolid(x, y, z);
  const twineCells = [];
  for (let x = 14; x <= 15; x++) {
    for (let y = 0; y < GRID_H; y++) {
      for (let z = 0; z < GRID_D; z++) {
        if (isCarrot(x, y, z)) continue;
        // Place twine strictly on air voxels immediately adjacent (4-neighbor in YZ) to carrot body
        const adj = isCarrot(x, y - 1, z) || isCarrot(x, y + 1, z) || isCarrot(x, y, z - 1) || isCarrot(x, y, z + 1);
        if (adj) {
          twineCells.push([x, y, z]);
        }
      }
    }
  }
  let topY = 0;
  let topZ = 13;
  for (const [x, y, z] of twineCells) {
    g.set(x, y, z, twineColor(x, y, z, y >= 6), 'fabric');
    if (y > topY || (y === topY && Math.abs(z - 13) < Math.abs(topZ - 13))) {
      topY = y;
      topZ = z;
    }
  }

  // Compact knot bump & two short tails resting flush atop the bundle
  for (let dx = -1; dx <= 1; dx++) {
    const kx = 14 + Math.max(0, dx);
    g.set(kx, Math.min(GRID_H - 1, topY), topZ, twineColor(kx, topY, topZ, true), 'fabric');
  }
  g.set(14, Math.min(GRID_H - 1, topY + 1), topZ, twineColor(14, topY + 1, topZ, true), 'fabric');
  g.set(15, Math.min(GRID_H - 1, topY + 1), topZ, twineColor(15, topY + 1, topZ, true), 'fabric');
  if (g.inBounds(13, topY, topZ - 1)) g.set(13, topY, topZ - 1, twineColor(13, topY, topZ - 1, true), 'fabric');
  if (g.inBounds(16, topY, topZ + 1)) g.set(16, topY, topZ + 1, twineColor(16, topY, topZ + 1, false), 'fabric');

  g.pruneFloatingVoxels();
  const targetGrid = isLod1 ? g.downsample(2) : g;

  return finish(id, targetGrid, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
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
  packId: 'pack_culinary_common_everyday_staples',
  name: '泥沾胡萝卜束',
  nameEn: 'Tied Carrot Bundle',
  category: 'dish_tableware',
  subKind: 'produce_raw',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['dish_tableware', 'common_everyday', 'produce_raw']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
