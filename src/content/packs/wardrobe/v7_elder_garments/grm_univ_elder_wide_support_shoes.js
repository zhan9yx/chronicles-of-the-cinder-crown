import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_wide_support_shoes';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'iron']);
const FIT_SPEC = Object.freeze({ wideSole: true, caneWalkingReady: true, bilateralSymmetric: true });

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
  const SW = 11, H = 9, SD = 19;
  const s = grid(SW, H, SD, VOXEL_SIZE);
  s.materialKeys = [...MATERIAL_KEYS];
  s._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 5.0;
  // Wide ergonomic grounded sole (y = 0..1) + iron rear heel strike plate
  for (let z = 1; z <= 17; z++) {
    const t = (z - 1) / 16;
    const halfW = t < 0.25 ? 3.6 + t * 2.2 : (t > 0.75 ? 4.4 * Math.sqrt(Math.max(0.18, (1 - t) / 0.25)) : 4.3);
    for (let x = 0; x < SW; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= halfW) {
        const isHeelPlate = (z <= 3 && yIsRearPlate(dx, z));
        if (isHeelPlate) {
          s.set(x, 0, z, rgb(0x52575e, (x - cx) * 4, (x - cx) * 4, 4), 'iron');
        } else {
          const tread = (z % 2 === 0 && dx >= halfW - 1.1) ? -10 : 4;
          s.set(x, 0, z, rgb(0x3a2b20, tread, tread * 0.85, tread * 0.7), 'fur');
        }
        const welt = dx >= halfW - 0.9 ? 14 : -4;
        s.set(x, 1, z, rgb(0x5e412d, welt + (z - 9) * 1.1, welt * 0.8, 0), 'fur');
      }
    }
  }

  // Supple dark walnut fur upper with broad rounded toe box & hollow ankle opening
  for (let y = 2; y <= 6; y++) {
    for (let z = 1; z <= 17; z++) {
      const t = (z - 1) / 16;
      let halfW = t < 0.25 ? 3.4 + t * 2.2 : (t > 0.74 ? 4.2 * Math.sqrt(Math.max(0.12, (1 - t) / 0.26)) : 4.1);
      if (y >= 4) halfW -= 0.35;
      if (y === 6) halfW -= 0.45;
      for (let x = 0; x < SW; x++) {
        const dx = Math.abs(x - cx);
        if (dx > halfW) continue;
        const maxY = z >= 16 ? 2.6 : (z >= 13 ? 4.2 : (z >= 10 ? 5.6 : 6.2));
        if (y > maxY) continue;
        if (z >= 3 && z <= 9 && dx < 2.6) continue;
        const seam = (z === 11 || (y === 3 && dx >= halfW - 1.0)) ? 10 : 0;
        const shade = (y - 2) * 6.5 + (z - 9) * 1.2 - dx * 2.0 + seam;
        s.set(x, y, z, rgb(0x6d4730, shade, shade * 0.78, shade * 0.58), 'fur');
      }
    }
  }

  // Padded fabric collar rim & cushioned tongue (y = 5..7)
  for (let z = 2; z <= 9; z++) {
    for (let x = 1; x <= 9; x++) {
      const dx = Math.abs(x - cx);
      const isWall = (z === 2 && dx <= 3.1) || (z > 2 && z < 9 && dx >= 2.3 && dx <= 3.5);
      if (!isWall) continue;
      s.set(x, 6, z, rgb(0x7c7468, (z - 5) * 2.5 - dx * 1.2, (z - 5) * 2.2, 0), 'fabric');
      if (z <= 4 || dx >= 2.5) {
        s.set(x, 7, z, rgb(0x9a9082, (z - 5) * 2.0, 2, -2), 'fabric');
      }
    }
  }
  for (let y = 5; y <= 7; y++) {
    for (let x = 4; x <= 6; x++) {
      s.set(x, y, y === 7 ? 9 : 10, rgb(0x8a8072, (y - 5) * 8 + (x === 5 ? 6 : -4), 2, -2), 'fabric');
    }
  }

  // Iron lace eyelets (+1v) & fabric cross-laces on instep
  const eyeletRows = [
    { y: 5, z: 10 },
    { y: 5, z: 12 },
    { y: 4, z: 13 },
  ];
  for (const row of eyeletRows) {
    s.set(3, row.y, row.z, rgb(0x7e858c, 12, 12, 14), 'iron');
    s.set(7, row.y, row.z, rgb(0x6e747c, -4, -4, 0), 'iron');
    for (let x = 4; x <= 6; x++) {
      s.set(x, row.y, row.z, rgb(0x4b4640, (x - 5) * 6, 2, 0), 'fabric');
    }
  }

  s.pruneFloatingVoxels();
  return s;
}

function yIsRearPlate(dx, z) { return dx <= 2.2 && z >= 1 && z <= 3; }

function makeGrid() {
  const single = buildSingleShoe();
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
  name: '长者稳底宽楦皮鞋',
  nameEn: 'Elder Wide-Sole Walking Shoes',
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
