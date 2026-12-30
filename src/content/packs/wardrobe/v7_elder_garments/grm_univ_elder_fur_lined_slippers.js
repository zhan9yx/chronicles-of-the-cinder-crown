import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_fur_lined_slippers';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);
const FIT_SPEC = Object.freeze({ cushionedSole: true, bilateralSymmetric: true });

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

function buildSingleSlipper() {
  const SW = 11, H = 7, SD = 18;
  const s = grid(SW, H, SD, VOXEL_SIZE);
  s.materialKeys = [...MATERIAL_KEYS];
  s._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 5.0;
  // Cushioned sole (y = 0..1) with cozy inner fur footbed
  for (let z = 1; z <= 16; z++) {
    const t = (z - 1) / 15;
    const halfW = t < 0.25 ? 3.5 + t * 2.0 : (t > 0.72 ? 4.2 * Math.sqrt(Math.max(0.14, (1 - t) / 0.28)) : 4.1);
    for (let x = 0; x < SW; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= halfW) {
        s.set(x, 0, z, rgb(0x4c4036, (z - 8) * 1.1 - dx * 1.5, 0, -2), 'fabric');
        const isInsole = dx <= halfW - 1.0 && z >= 2 && z <= 14;
        if (isInsole) {
          const fluff = ((x * 3 + z * 5) % 3 - 1) * 6;
          s.set(x, 1, z, rgb(0xdad0be, fluff + (z - 8) * 1.2, fluff, fluff - 2), 'fur');
        } else {
          s.set(x, 1, z, rgb(0x5e4c40, (z - 8) * 1.2, 2, 0), 'fabric');
        }
      }
    }
  }

  // Woven burgundy-plum house slipper upper (y = 2..4) with open heel/instep cavity
  for (let y = 2; y <= 4; y++) {
    for (let z = 1; z <= 16; z++) {
      const t = (z - 1) / 15;
      let halfW = t < 0.25 ? 3.4 + t * 2.0 : (t > 0.72 ? 4.1 * Math.sqrt(Math.max(0.12, (1 - t) / 0.28)) : 4.0);
      if (y === 4) halfW -= 0.35;
      for (let x = 0; x < SW; x++) {
        const dx = Math.abs(x - cx);
        if (dx > halfW) continue;
        // Open heel low back lip & wide open instep
        if (y >= 3 && z <= 8 && dx < 2.9) continue;
        if (y === 4 && z <= 8) continue;
        if (z >= 15 && y >= 4) continue;
        if (y === 2 && z >= 2 && z <= 9 && dx < 2.7) continue;

        const weave = ((x + y + z) % 2 === 0) ? 9 : -9;
        const shade = (y - 2) * 6.5 + (z - 8) * 1.4 - dx * 2.2 + weave;
        s.set(x, y, z, rgb(0x6c3d46, shade, shade * 0.65, shade * 0.72), 'fabric');
      }
    }
  }

  // Plush +1v cream shearling fur lining rim around instep opening (y = 4..5, z = 7..10)
  for (let z = 7; z <= 10; z++) {
    for (let x = 1; x <= 9; x++) {
      const dx = Math.abs(x - cx);
      const isCollar = (z === 8 || z === 9) && dx <= 4.1;
      const isSideTrim = (z === 7 || z === 10) && dx >= 2.2 && dx <= 4.0;
      if (!isCollar && !isSideTrim) continue;
      if (dx < 2.2 && z <= 8) continue;
      const fluff = ((x * 5 + z * 7) % 5 - 2) * 6;
      const ry = (z === 8 || z === 9) && dx <= 3.1 ? 5 : 4;
      s.set(x, ry, z, rgb(0xe7dfd0, fluff + 6, fluff + 4, fluff), 'fur');
      if (ry === 5) s.set(x, 4, z, rgb(0xd8cebc, fluff - 4, fluff - 4, fluff - 6), 'fur');
    }
  }

  // Side fur collar cuff trim along low heel rim
  for (let z = 2; z <= 7; z++) {
    for (const sideX of [1, 2, 8, 9]) {
      if (sideX === 2 || sideX === 8) {
        s.set(sideX, 3, z, rgb(0xe2d8c6, (z % 2 === 0 ? 6 : -6), 2, 0), 'fur');
      }
    }
  }
  for (let x = 3; x <= 7; x++) {
    s.set(x, 3, 2, rgb(0xdccfb9, (x % 2 === 0 ? 5 : -5), 0, -2), 'fur');
  }

  s.pruneFloatingVoxels();
  return s;
}

function makeGrid() {
  const single = buildSingleSlipper();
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
        let best = 0, minority = 0;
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
  packId: 'pack_wardrobe_v7_elder_garments',
  name: '长者绒衬保暖便鞋',
  nameEn: 'Elder Fur-Lined Indoor Shoes',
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
