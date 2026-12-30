import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_hooded_rain_cape';
export const VOXEL_SIZE = 0.03125;
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_short_cape', woodenToggle: true });

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'cloak', 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['cloak']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: 'cloak',
  hostSlot: 'cloak',
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['shoulders', 'upper_back', 'head']),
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

function makeGrid() {
  const W = 20, H = 25, D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 9.5, cz = 7.5;

  // Hollow flared child rain cape shell (y = 0..16), open front facing +Z
  for (let y = 0; y <= 16; y++) {
    const t = y / 16;
    const rxOut = 8.4 - t * 3.4;
    const rzOut = 6.0 - t * 2.1;
    const rxIn = Math.max(1.8, rxOut - 1.3);
    const rzIn = Math.max(1.6, rzOut - 1.3);
    for (let z = 1; z < D; z++) {
      for (let x = 1; x < W - 1; x++) {
        const dx = x - cx, dz = z - cz;
        const ang = Math.atan2(dz, dx);
        // Open front gap facing +Z
        if (dz > 1.2 && Math.abs(dx) < (y >= 14 ? 2.0 : 3.2 - t * 0.8)) continue;
        const pleat = dz < 2.0 ? Math.sin(ang * 5.0) * (1 - t * 0.7) * 0.75 : 0;
        const dOut = Math.hypot(dx / (rxOut + pleat), dz / (rzOut + pleat));
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.02 && dIn >= 0.88) {
          const s = (y - 8) * 1.4 + pleat * 10 + (dz - 1) * 1.2;
          g.set(x, y, z, rgb(0x3f6b5b, s, s * 1.1, s * 0.9), 'fabric');
        }
      }
    }
  }

  // Sculpted open-front hood cavity rising from cape shoulders (y = 16..24, opening facing +Z)
  for (let y = 16; y <= 24; y++) {
    const ht = (y - 16) / 8;
    // Smooth ellipsoidal dome taper over upper hood (y = 20..24)
    const domeFactor = y <= 19 ? 1.0 - ((y - 16) / 3) * 0.1 : Math.sqrt(Math.max(0.08, 1.0 - Math.pow((y - 19) / 5.2, 2.0)));
    const rxOut = y === 24 ? 1.65 : 4.65 * (y <= 19 ? domeFactor : 0.9 * domeFactor);
    const rzOut = y === 24 ? 1.85 : 4.45 * (y <= 19 ? domeFactor : 0.92 * domeFactor);
    const rxIn = y >= 23 ? -1 : Math.max(1.2, rxOut - 1.25);
    const rzIn = y >= 23 ? -1 : Math.max(1.1, rzOut - 1.25);
    const zShift = -ht * 1.4; // gentle backward rain-hood sweep
    for (let z = 1; z <= 12; z++) {
      for (let x = 4; x <= 15; x++) {
        const dx = x - cx, dz = z - (cz + zShift);
        // Open front face cutout facing +Z
        if (y <= 21 && dz > 1.0 && Math.abs(dx) <= 2.4) continue;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = rxIn > 0 ? Math.hypot(dx / rxIn, dz / rzIn) : 2.0;
        if (dOut <= 1.02 && (rxIn < 0 || dIn >= 0.84)) {
          const s = (y - 19) * 3.0 + (dz - 2) * 1.5;
          g.set(x, y, z, rgb(0x3b6455, s, s * 1.1, s * 0.9), 'fabric');
        }
      }
    }
  }

  // +1v proud fur leather throat strap clasp across chest (y = 15, z = 11)
  for (let x = 7; x <= 12; x++) {
    g.set(x, 15, 11, rgb(0x69452a, (x - 9.5) * 2, 0, 0), 'fur');
  }
  g.set(7, 15, 10, rgb(0x5c3c24, 0, 0, 0), 'fur');
  g.set(12, 15, 10, rgb(0x5c3c24, 0, 0, 0), 'fur');
  g.set(9, 14, 11, rgb(0x52341e, -4, -4, 0), 'fur');
  g.set(10, 14, 11, rgb(0x52341e, -4, -4, 0), 'fur');

  g.pruneFloatingVoxels();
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
  packId: 'pack_wardrobe_v7_child_garments',
  name: '童装兜帽防雨短披',
  nameEn: 'Child Hooded Rain Cape',
  category: 'garment',
  slot: 'cloak',
  hostSlot: 'cloak',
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
