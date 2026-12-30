import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_short_rain_boots';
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
  const SW = 10, H = 13, SD = 16;
  const s = grid(SW, H, SD, VOXEL_SIZE);
  s.materialKeys = [...MATERIAL_KEYS];
  s._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 4.5;
  // Lugged waterproof dark sole (y = 0..1)
  for (let z = 1; z <= 14; z++) {
    const t = (z - 1) / 13;
    const halfW = t < 0.25 ? 2.8 + t * 2.4 : (t > 0.74 ? 3.6 * Math.sqrt(Math.max(0.14, (1 - t) / 0.26)) : 3.6);
    for (let x = 0; x < SW; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= halfW) {
        const lug = (z % 2 === 0 && dx >= halfW - 1.2) ? -12 : 4;
        s.set(x, 0, z, rgb(0x2f332c, lug, lug, lug), 'fur');
        const welt = dx >= halfW - 0.9 ? 14 : -4;
        s.set(x, 1, z, rgb(0x3f453b, welt + (z - 7) * 1.1, welt + (z - 7) * 1.1, welt), 'fur');
      }
    }
  }

  // Waxed-ochre/mustard rain boot lower foot & rounded toe-cap ridge (y = 2..4)
  for (let y = 2; y <= 4; y++) {
    for (let z = 1; z <= 14; z++) {
      const t = (z - 1) / 13;
      let halfW = t < 0.25 ? 2.7 + t * 2.2 : (t > 0.74 ? 3.5 * Math.sqrt(Math.max(0.10, (1 - t) / 0.26)) : 3.5);
      if (y === 4) halfW -= 0.2;
      for (let x = 0; x < SW; x++) {
        const dx = Math.abs(x - cx);
        if (dx > halfW) continue;
        const maxZ = y === 2 ? 14 : (y === 3 ? 13 : 11);
        if (z > maxZ) continue;
        // Hollow interior cavity under ankle shaft
        if (y >= 2 && z >= 3 && z <= 7 && dx < 2.2) continue;
        const capRidge = z >= 11 ? 16 : 0;
        const shade = (y - 2) * 7.5 + (z - 6) * 1.3 - dx * 2.2 + capRidge;
        s.set(x, y, z, rgb(0xc49538, shade, shade * 0.85, shade * 0.45), 'fur');
      }
    }
  }

  // Open hollow ankle boot shaft (y = 5..9, z = 2..8)
  for (let y = 5; y <= 9; y++) {
    for (let z = 2; z <= 8; z++) {
      for (let x = 1; x <= 8; x++) {
        const dx = Math.abs(x - cx);
        const outer = dx <= 3.1 && z >= 2 && z <= 8;
        const inner = dx < 2.0 && z >= 3 && z <= 7;
        if (!outer || inner) continue;
        const shade = (y - 5) * 4.5 + (z - 5) * 2.2 - dx * 2.5;
        s.set(x, y, z, rgb(0xc49538, shade, shade * 0.85, shade * 0.4), 'fur');
      }
    }
  }

  // Contrasting deep-navy fabric top cuff binding (y = 10..11, hollow center)
  for (let y = 10; y <= 11; y++) {
    for (let z = 2; z <= 8; z++) {
      for (let x = 1; x <= 8; x++) {
        const dx = Math.abs(x - cx);
        const outer = dx <= 3.2 && z >= 2 && z <= 8;
        const inner = dx < 2.0 && z >= 3 && z <= 7;
        if (!outer || inner) continue;
        const band = y === 11 ? 12 : -4;
        const shade = band + (z - 5) * 1.8 - dx * 1.5;
        s.set(x, y, z, rgb(0x364d68, shade, shade * 1.05, shade * 1.15), 'fabric');
      }
    }
  }

  // Rear fabric pull-loop tab anchored into the cuff rim at z = 1..2, y = 10..12
  s.set(4, 10, 1, rgb(0x425e7e, 6, 8, 10), 'fabric');
  s.set(5, 10, 1, rgb(0x364e6b, -4, -2, 0), 'fabric');
  s.set(4, 11, 1, rgb(0x4c6a8e, 10, 10, 12), 'fabric');
  s.set(5, 11, 1, rgb(0x425e7e, 2, 4, 6), 'fabric');
  s.set(4, 12, 1, rgb(0x58779c, 12, 12, 14), 'fabric');
  s.set(5, 12, 1, rgb(0x4f6e92, 6, 6, 8), 'fabric');
  s.set(4, 12, 2, rgb(0x4c6a8e, 8, 8, 10), 'fabric');
  s.set(5, 12, 2, rgb(0x425e7e, 0, 2, 4), 'fabric');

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
  name: '童装齐踝小短靴',
  nameEn: 'Child Short Ankle Boots',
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
