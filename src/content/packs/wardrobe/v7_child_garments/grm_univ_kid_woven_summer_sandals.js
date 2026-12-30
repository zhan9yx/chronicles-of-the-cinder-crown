import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_woven_summer_sandals';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric', 'timber']);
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
  const SW = 9, H = 7, SD = 16;
  const s = grid(SW, H, SD, VOXEL_SIZE);
  s.materialKeys = [...MATERIAL_KEYS];
  s._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 4.0;
  // Contoured cork/ash timber sandal footbed (y = 0..1)
  for (let z = 1; z <= 14; z++) {
    const t = (z - 1) / 13;
    const halfW = t < 0.24 ? 2.5 + t * 2.5 : (t > 0.78 ? 3.5 * Math.sqrt(Math.max(0.22, (1 - t) / 0.22)) : 3.4);
    for (let x = 0; x < SW; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= halfW) {
        const tread = (z % 2 === 0 ? -8 : 4);
        s.set(x, 0, z, rgb(0x6d4a2f, tread + (z - 7) * 1.1, tread * 0.8, tread * 0.5), 'timber');
        const cup = dx >= halfW - 0.85 ? -10 : 8;
        const grain = ((x * 3 + z) % 3) * 4;
        s.set(x, 1, z, rgb(0xb88b5b, cup + grain + (z - 7) * 1.0, cup * 0.85 + grain, cup * 0.6), 'timber');
      }
    }
  }

  // Open-toe forefoot woven fabric strap (z = 10..11, arching y = 2..3)
  for (let z = 10; z <= 11; z++) {
    for (let x = 1; x <= 7; x++) {
      const dx = Math.abs(x - cx);
      const isWeaveLight = ((x + z) % 2 === 0);
      const col = isWeaveLight ? 0xc27b48 : 0x8f512c;
      const shade = (z === 11 ? 6 : -4) + (dx < 2.2 ? 8 : -6);
      if (dx >= 2.2) {
        s.set(x, 2, z, rgb(col, shade, shade * 0.8, shade * 0.6), 'fabric');
      } else {
        s.set(x, 3, z, rgb(col, shade + 6, shade * 0.8, shade * 0.6), 'fabric');
      }
      // 6-connected shoulder riser at x = 2 and x = 6
      if (x === 2 || x === 6) {
        s.set(x, 2, z, rgb(col, shade - 4, shade * 0.7, shade * 0.5), 'fabric');
        s.set(x, 3, z, rgb(col, shade + 2, shade * 0.7, shade * 0.5), 'fabric');
      }
    }
  }

  // Woven midfoot diagonal cross-straps (z = 6..9, arching up to y = 4)
  for (let z = 6; z <= 9; z++) {
    for (let x = 1; x <= 7; x++) {
      const dx = Math.abs(x - cx);
      const diagA = Math.abs((z - 6) - (x - 2)) <= 0;
      const diagB = Math.abs((z - 6) - (6 - x)) <= 0;
      if (!diagA && !diagB && !(x === 1 || x === 7)) continue;
      if ((x === 1 || x === 7) && (z === 7 || z === 8)) {
        s.set(x, 2, z, rgb(0x7d4c2c, -6, -4, -4), 'fabric');
        s.set(x, 3, z, rgb(0xb87342, 6, 4, 2), 'fabric');
      } else if (diagA || diagB) {
        const sy = dx <= 1.2 ? 4 : 3;
        const base = diagA ? 0xc88450 : 0x5c7a62;
        s.set(x, sy, z, rgb(base, (z - 7) * 3, (sy - 3) * 10, 0), 'fabric');
        if (sy === 4) {
          s.set(x, 3, z, rgb(base, -8, -6, -4), 'fabric');
        } else if (dx >= 2.1) {
          s.set(x, 2, z, rgb(base, -10, -8, -4), 'fabric');
        }
      }
    }
  }

  // Curved heel ankle strap (z = 1..5, y = 2..4) with open hollow ankle center
  for (let z = 1; z <= 5; z++) {
    for (let x = 1; x <= 7; x++) {
      const dx = Math.abs(x - cx);
      const isHeelPost = (z === 1 || z === 2) && dx <= 2.3;
      const isSidePost = (z === 2 || z === 3) && (x === 2 || x === 6);
      const isTopRing = (y => y)(4) && ((z === 2 && dx <= 2.4) || (z >= 3 && z <= 5 && (x === 2 || x === 6)));
      if (isHeelPost) {
        s.set(x, 2, z, rgb(0x8e522d, -4, -4, -2), 'fabric');
        s.set(x, 3, z, rgb(0xb87444, 6, 4, 2), 'fabric');
      }
      if (isSidePost) {
        s.set(x, 2, z, rgb(0x5c7a62, -6, -4, -2), 'fabric');
        s.set(x, 3, z, rgb(0x6b8b72, 6, 6, 4), 'fabric');
      }
      if (isTopRing) {
        s.set(x, 4, z, rgb((x + z) % 2 === 0 ? 0xc27b48 : 0x5c7a62, 10, 8, 4), 'fabric');
      }
    }
  }
  // Connect top ankle loop front bridge into midfoot strap at z = 6
  for (const sx of [2, 6]) {
    s.set(sx, 3, 5, rgb(0x6b8b72, 4, 4, 2), 'fabric');
    s.set(sx, 3, 6, rgb(0x6b8b72, 8, 6, 4), 'fabric');
    s.set(sx, 2, 5, rgb(0x547058, -6, -4, -2), 'fabric');
  }

  s.pruneFloatingVoxels();
  return s;
}

function makeGrid() {
  const single = buildSingleShoe();
  const W = 24, H = single.dimY, D = single.dimZ;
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
  name: '童装轻便编绳凉鞋',
  nameEn: 'Child Woven Cord Sandals',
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
