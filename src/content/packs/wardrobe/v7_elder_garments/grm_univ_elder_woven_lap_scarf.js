import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_woven_lap_scarf';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric']);
const FIT_SPEC = Object.freeze({ fringedEnds: true });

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
  requiredBones: Object.freeze(['neck', 'chest', 'spine']),
  bodyMask: Object.freeze(['neck', 'upper_chest']),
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

function scarfTone(x, y, z, isBorder, isFringe) {
  const weave = ((x + y + z) % 2 === 0) ? 8 : -8;
  const grad = (y - 12) * 1.1 + (z - 8) * 1.4;
  if (isFringe) return rgb(0xd8ccb2, weave + grad * 0.5, weave * 0.9, weave * 0.7);
  if (isBorder) return rgb(0xb88948, weave + grad * 0.6, weave * 0.8, 0);
  const plaid = ((Math.floor(y / 4) + Math.floor(x / 3)) % 2 === 0);
  const base = plaid ? 0x6b3a3a : 0x523c36;
  return rgb(base, weave + grad, weave * 0.85 + grad * 0.8, weave * 0.75 + grad * 0.7);
}

function makeGrid() {
  const W = 20, H = 28, D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map([['fabric', 1]]);

  const cx = 9.5, cz = 8.0;
  // Open hollow cozy wrapped neck loop (y = 20..26, hollow center)
  for (let y = 20; y <= 26; y++) {
    const foldWave = Math.sin((y - 20) * 0.9) * 0.35;
    const outerR = 7.4 + foldWave;
    const innerR = 4.6;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot((x - cx) * 1.0, (z - cz) * 1.08);
        if (d > outerR || d < innerR) continue;
        // Front overlap knot ridge facing +Z
        const isBorder = y === 20 || y === 26;
        g.set(x, y, z, scarfTone(x, y, z, isBorder, false), 'fabric');
      }
    }
  }

  // Softly gathered front collar cross-wrap (+Z bridge connecting neck loop to both tails)
  for (let y = 18; y <= 22; y++) {
    for (let x = 4; x <= 15; x++) {
      const z0 = 13 + (y <= 20 ? 1 : 0);
      for (let z = z0; z <= z0 + 2; z++) {
        g.set(x, y, z, scarfTone(x, y, z, y === 18 || y === 22, false), 'fabric');
      }
    }
  }

  // Left longer draped tail (x = 4..8, y = 0..19) grounded at y = 0 with 3D fringed end
  for (let y = 0; y <= 19; y++) {
    const isFringe = y <= 2;
    const zBase = 14 + (y < 10 ? 1 : 0) + Math.round(Math.sin(y * 0.35) * 0.4);
    for (let x = 4; x <= 8; x++) {
      if (isFringe && (x % 2 === 1)) continue;
      const thick = isFringe ? 1 : 2;
      for (let z = zBase; z < zBase + thick; z++) {
        if (z >= D) continue;
        const isBorder = (!isFringe) && (y === 3 || y === 4 || x === 4 || x === 8);
        g.set(x, y, z, scarfTone(x, y, z, isBorder, isFringe), 'fabric');
      }
    }
  }

  // Right slightly shorter layered draped tail (x = 11..15, y = 4..19) with 3D fringed end
  for (let y = 4; y <= 19; y++) {
    const isFringe = y <= 6;
    const zBase = 13 + (y < 12 ? 1 : 0);
    for (let x = 11; x <= 15; x++) {
      if (isFringe && (x % 2 === 0)) continue;
      const thick = isFringe ? 1 : 2;
      for (let z = zBase; z < zBase + thick; z++) {
        if (z >= D) continue;
        const isBorder = (!isFringe) && (y === 7 || y === 8 || x === 11 || x === 15);
        g.set(x, y, z, scarfTone(x, y, z, isBorder, isFringe), 'fabric');
      }
    }
  }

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
  name: '长者加厚长围巾',
  nameEn: 'Elder Thick Woven Scarf',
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
