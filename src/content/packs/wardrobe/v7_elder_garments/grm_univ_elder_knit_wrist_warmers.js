import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_knit_wrist_warmers';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric']);
const FIT_SPEC = Object.freeze({ fingerless: true });

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'accessory', 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['accessory']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: 'accessory',
  hostSlot: 'accessory',
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['wrist_l', 'wrist_r', 'hand_l', 'hand_r']),
  bodyMask: Object.freeze(['wrists', 'hands']),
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

function buildSingleWarmer() {
  const SW = 9, H = 14, SD = 9;
  const s = grid(SW, H, SD, VOXEL_SIZE);
  s.materialKeys = [...MATERIAL_KEYS];
  s._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 4.0, cz = 4.0;
  for (let y = 0; y < H; y++) {
    const isBottomCuff = y <= 2;
    const isTopCuff = y >= 11;
    const outerR = (isBottomCuff || isTopCuff) ? 3.55 : (y >= 8 ? 3.35 : 3.15);
    const innerR = 1.95;
    for (let z = 0; z < SD; z++) {
      for (let x = 0; x < SW; x++) {
        const dx = x - cx, dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d > outerR || d < innerR) continue;
        // Sculpted side thumb-loop hole on inner-facing +X side (y = 7..9, z = 4..6)
        if (dx >= 1.5 && y >= 7 && y <= 9 && z >= 4 && z <= 6) continue;

        const angle = Math.atan2(dz, dx);
        const rib = (isBottomCuff || isTopCuff)
          ? (Math.cos(angle * 6) > 0 ? 14 : -12)
          : (((Math.floor(angle * 4 + y * 0.5) % 2) === 0) ? 7 : -7);
        const isStripe = (y === 2 || y === 11);
        const base = isStripe ? 0xb58d58 : (isBottomCuff || isTopCuff ? 0x5c4738 : 0x735947);
        const shade = rib + (y - 6) * 1.4 + (z - 4) * 1.8;
        s.set(x, y, z, rgb(base, shade, shade * 0.9, shade * 0.8), 'fabric');
      }
    }
  }

  // +1v raised ribbed thumb-hole collar rim on +X edge
  for (let y = 6; y <= 10; y++) {
    for (let z = 3; z <= 7; z++) {
      const isEdge = (y === 6 || y === 10 || z === 3 || z === 7);
      if (!isEdge) continue;
      const xRim = (z === 5 && (y === 7 || y === 9)) ? 8 : 7;
      s.set(xRim, y, z, rgb(0xb58d58, (y - 8) * 4 + (z - 5) * 3, 2, -2), 'fabric');
    }
  }

  s.pruneFloatingVoxels();
  return s;
}

function makeGrid() {
  const single = buildSingleWarmer();
  const W = 24, H = single.dimY, D = single.dimZ;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  for (let y = 0; y < single.dimY; y++) {
    for (let z = 0; z < single.dimZ; z++) {
      for (let x = 0; x < single.dimX; x++) {
        const v = single.cells[y * single.dimX * single.dimZ + z * single.dimX + x];
        if (!v) continue;
        const hex = v & 0xffffff;
        g.set(x, y, z, hex, 'fabric');
        g.set(W - 1 - x, y, z, hex, 'fabric');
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
        outer:
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) { best = v; break outer; }
              }
            }
          }
        }
        if (best) dst.set(x, y, z, best & 0xffffff, 'fabric');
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
  name: '长者露指保暖护腕',
  nameEn: 'Elder Knit Wrist Warmers',
  category: 'garment',
  slot: 'accessory',
  hostSlot: 'accessory',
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
