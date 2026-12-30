import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_soft_ankle_boots';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'brass']);
const FIT_SPEC = Object.freeze({ ankleSupport: true, caneWalkingReady: true, bilateralSymmetric: true });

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

function buildSingleBoot() {
  const SW = 11, H = 13, SD = 19;
  const s = grid(SW, H, SD, VOXEL_SIZE);
  s.materialKeys = [...MATERIAL_KEYS];
  s._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 5.0;
  // Grounded low-heel supportive sole (y = 0..1)
  for (let z = 1; z <= 17; z++) {
    const t = (z - 1) / 16;
    const halfW = t < 0.25 ? 3.3 + t * 2.2 : (t > 0.74 ? 4.1 * Math.sqrt(Math.max(0.14, (1 - t) / 0.26)) : 4.0);
    for (let x = 0; x < SW; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= halfW) {
        const tread = (z % 2 === 0 && dx >= halfW - 1.0) ? -10 : 4;
        s.set(x, 0, z, rgb(0x32261e, tread, tread, tread), 'fur');
        s.set(x, 1, z, rgb(0x4b382c, (z - 8) * 1.1 + (dx >= halfW - 0.8 ? 10 : -4), 2, 0), 'fur');
      }
    }
  }

  // Supple chestnut fur lower vamp (y = 2..5) & open ankle shaft (y = 6..10)
  for (let y = 2; y <= 10; y++) {
    for (let z = 1; z <= 17; z++) {
      const t = (z - 1) / 16;
      let halfW = t < 0.25 ? 3.2 + t * 2.0 : (t > 0.74 ? 4.0 * Math.sqrt(Math.max(0.10, (1 - t) / 0.26)) : 3.9);
      if (y >= 5) halfW = Math.min(halfW, 3.45);
      for (let x = 0; x < SW; x++) {
        const dx = Math.abs(x - cx);
        if (dx > halfW) continue;
        if (y >= 3 && z > 15) continue;
        if (y >= 4 && z > 13) continue;
        if (y >= 6 && (z < 2 || z > 9)) continue;
        if (z >= 3 && z <= 8 && dx < 2.2) continue;

        const isGusset = y >= 6 && y <= 9 && z >= 4 && z <= 7 && dx >= 2.6;
        if (isGusset) {
          const rib = ((z % 2 === 0) ? 10 : -8);
          s.set(x, y, z, rgb(0x4c4842, rib + (y - 7) * 2.5, rib, rib - 2), 'fabric');
        } else {
          const shade = (y - 2) * 3.8 + (z - 8) * 1.2 - dx * 2.2;
          s.set(x, y, z, rgb(0x7c4e32, shade, shade * 0.78, shade * 0.58), 'fur');
        }
      }
    }
  }

  // Soft fabric upper ankle collar rim & rear pull tab (y = 10..12)
  for (let z = 2; z <= 9; z++) {
    for (let x = 2; x <= 8; x++) {
      const dx = Math.abs(x - cx);
      const isWall = (z === 2 || z === 9 || dx >= 2.2);
      if (!isWall) continue;
      s.set(x, 10, z, rgb(0x5c554d, (z - 5) * 2.0, 2, -2), 'fabric');
    }
  }
  s.set(5, 11, 1, rgb(0x6e665c, 6, 4, 2), 'fabric');
  s.set(5, 10, 1, rgb(0x58524a, -4, -4, -4), 'fabric');
  s.set(5, 12, 1, rgb(0x7b7268, 10, 8, 4), 'fabric');
  s.set(5, 12, 2, rgb(0x6e665c, 6, 4, 2), 'fabric');
  s.set(5, 11, 2, rgb(0x625a52, 0, 0, -2), 'fabric');

  // +1v proud outer brass strap buckle on x = 0..1 (automatically X-mirrored on right boot!)
  for (let z = 5; z <= 7; z++) {
    s.set(1, 5, z, rgb(0x633c24, -4, -2, -2), 'fur');
  }
  s.set(0, 5, 5, rgb(0xd8a848, 14, 10, 2), 'brass');
  s.set(0, 5, 6, rgb(0xe4b856, 18, 14, 4), 'brass');
  s.set(0, 5, 7, rgb(0xc49436, -4, -4, -2), 'brass');
  s.set(0, 6, 5, rgb(0xc89838, 4, 2, -2), 'brass');
  s.set(0, 6, 7, rgb(0xd8a848, 10, 8, 2), 'brass');

  s.pruneFloatingVoxels();
  return s;
}

function makeGrid() {
  const single = buildSingleBoot();
  const W = 28, H = single.dimY, D = single.dimZ;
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
        let best = 0, bestPriority = -1;
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) {
                  const matId = (v >>> 24) & 0xff;
                  const prio = matId === 3 ? 3 : (matId === 2 ? 2 : 1);
                  if (prio > bestPriority) { bestPriority = prio; best = v; }
                }
              }
            }
          }
        }
        if (best) {
          const matId = (best >>> 24) & 0xff;
          dst.set(x, y, z, best & 0xffffff, dst.materialKeys[matId - 1] || dst.materialKeys[0]);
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
  packId: 'pack_wardrobe_v7_elder_garments',
  name: '长者低跟护踝软靴',
  nameEn: 'Elder Low-Heel Support Boots',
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
