import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_lined_winter_booties';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_foot_small', bilateralSymmetric: true });

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'footwear', 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['footwear']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: 'footwear',
  hostSlot: 'footwear',
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['foot_l', 'foot_r', 'toe_l', 'toe_r']),
  bodyMask: Object.freeze(['feet', 'ankles']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016 }),
});
export const GARMENT_DESCRIPTOR = garmentMeta;

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rgb(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(dr), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(dg), 0, 255);
  const b = clamp((hex & 255) + Math.round(db), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function buildSingleShoe() {
  const SW = 10, H = 12, SD = 16;
  const s = grid(SW, H, SD, VOXEL_SIZE);
  s.materialKeys = [...MATERIAL_KEYS];
  s._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 4.5;
  // Grippy warm-brown winter sole (y = 0..1)
  for (let z = 1; z <= 14; z++) {
    const t = (z - 1) / 13;
    const halfW = t < 0.25 ? 2.7 + t * 2.5 : (t > 0.74 ? 3.5 * Math.sqrt(Math.max(0.14, (1 - t) / 0.26)) : 3.5);
    for (let x = 0; x < SW; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= halfW) {
        const tread = (z % 2 === 0 ? -10 : 6);
        s.set(x, 0, z, rgb(0x4a3324, tread, tread * 0.85, tread * 0.7), 'fur');
        s.set(x, 1, z, rgb(0x6c4a32, (z - 7) * 1.2 + (dx >= halfW - 0.8 ? 10 : -4), (z - 7) * 0.9, 0), 'fur');
      }
    }
  }

  // Warm suede lower vamp (y = 2..4, z = 1..14)
  for (let y = 2; y <= 4; y++) {
    for (let z = 1; z <= 14; z++) {
      const t = (z - 1) / 13;
      let halfW = t < 0.25 ? 2.6 + t * 2.4 : (t > 0.74 ? 3.4 * Math.sqrt(Math.max(0.10, (1 - t) / 0.26)) : 3.4);
      if (y === 4) halfW -= 0.2;
      for (let x = 0; x < SW; x++) {
        const dx = Math.abs(x - cx);
        if (dx > halfW) continue;
        const maxZ = y === 2 ? 14 : (y === 3 ? 13 : 11);
        if (z > maxZ) continue;
        if (y >= 2 && z >= 3 && z <= 7 && dx < 2.0) continue;
        const shade = (y - 2) * 7.5 + (z - 7) * 1.6 - dx * 2.4;
        s.set(x, y, z, rgb(0x8e603d, shade, shade * 0.82, shade * 0.65), 'fur');
      }
    }
  }

  // Quilted deep-pine fabric upper shaft (y = 4..7, hollow center)
  for (let y = 4; y <= 7; y++) {
    for (let z = 2; z <= 8; z++) {
      for (let x = 1; x <= 8; x++) {
        const dx = Math.abs(x - cx);
        const outer = dx <= 3.1 && z >= 2 && z <= 8;
        const inner = dx < 2.0 && z >= 3 && z <= 7;
        if (!outer || inner) continue;
        if (y === 4 && z >= 3 && z <= 7 && dx > 2.2) continue;
        const quilt = ((x + y + z) % 2 === 0) ? 9 : -9;
        const shade = (y - 4) * 5.0 + (z - 5) * 2.0 + quilt;
        s.set(x, y, z, rgb(0x3a5a4e, shade * 0.8, shade, shade * 0.9), 'fabric');
      }
    }
  }

  // Plush +1v rolled cream-white shearling fur cuff collar (y = 8..10, hollow top)
  for (let y = 8; y <= 10; y++) {
    for (let z = 1; z <= 9; z++) {
      for (let x = 0; x < SW; x++) {
        const dx = Math.abs(x - cx);
        const outer = dx <= (y === 9 ? 4.3 : 3.6) && z >= (y === 9 ? 1 : 2) && z <= (y === 9 ? 9 : 8);
        const inner = dx < 1.9 && z >= 3 && z <= 7;
        if (!outer || inner) continue;
        // Skip extreme outer corners for rounded plush collar
        if (y === 9 && (z === 1 || z === 9) && dx > 3.2) continue;
        const fluff = ((x * 3 + y * 5 + z * 7) % 5 - 2) * 5.0;
        const tone = (y - 8) * 8.0 + fluff - (dx > 3.3 ? 6 : 0);
        s.set(x, y, z, rgb(0xe7dfd0, tone, tone * 0.96, tone * 0.88), 'fur');
      }
    }
  }

  // Outer side cream toggle button anchored to shaft (x = 0, mirrored automatically on right shoe)
  s.set(0, 6, 5, rgb(0xdccbb2, 8, 6, 2), 'fur');
  s.set(0, 6, 6, rgb(0xcab698, -6, -6, -4), 'fur');
  s.set(1, 6, 5, rgb(0xe8dac2, 10, 8, 4), 'fabric');

  s.pruneFloatingVoxels();
  return s;
}

function makeGrid() {
  const single = buildSingleShoe();
  const W = 26, H = single.dimY, D = single.dimZ;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  for (let y = 0; y < single.dimY; y++) {
    for (let z = 0; z < single.dimZ; z++) {
      for (let x = 0; x < single.dimX; x++) {
        const v = single.cells[y * single.dimX * single.dimZ + z * single.dimX + x];
        if (!v) continue;
        const matId = (v >>> 24) & 0xff;
        const matKey = single.materialKeys[matId - 1] || MATERIAL_KEYS[0];
        const hex = v & 0xffffff;
        g.set(x, y, z, hex, matKey);
        g.set(W - 1 - x, y, z, hex, matKey);
      }
    }
  }
  return g;
}

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0;
        let minority = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) {
                  if (!best) best = v;
                  const matId = (v >>> 24) & 0xff;
                  if (matId === 2) minority = v;
                }
              }
            }
          }
        }
        const chosen = minority || best;
        if (chosen) {
          const matId = (chosen >>> 24) & 0xff;
          dst.set(x, y, z, chosen & 0xffffff, dst.materialKeys[matId - 1] || dst.materialKeys[0]);
        }
      }
    }
  }
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = makeGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'garment',
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    garmentMeta,
  });
  return { ...handle, grid: g, garmentMeta };
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_child_garments',
  name: '童装毛边暖冬靴',
  nameEn: 'Child Fur-Trim Winter Booties',
  category: 'garment',
  slot: 'footwear',
  hostSlot: 'footwear',
  targetStandard: 'teardown_v7_option3',
  voxelSizeMeters: VOXEL_SIZE,
  fitSpec: FIT_SPEC,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  atomicSpec,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
