/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_quilted_winter_hood.js
 * V7-PRESET-04 Slice 2: Elder Quilted Winter Hood.
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_quilted_winter_hood';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'headwear';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);
const FIT_SPEC = Object.freeze({ neckWrap: true });
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', SLOT, 'v7_preset', 'teardown_v7_option3', 'elder_cohort']),
    mounts: Object.freeze([SLOT]),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['head']),
  bodyMask: Object.freeze(['scalp_crown']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016 }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function quiltShade(x, y, z) {
  const d1 = Math.sin((x + y) * 1.15) * 0.5 + 0.5;
  const d2 = Math.sin((z - y) * 1.15) * 0.5 + 0.5;
  const puff = clamp(d1 * d2, 0, 1);
  const dark = 0x3b4439;
  const mid = 0x566353;
  const light = 0x748470;
  let c = mixHex(dark, mid, clamp(0.28 + puff * 0.55, 0, 1));
  c = mixHex(c, light, clamp((y / 16) * 0.36 + puff * 0.25 - 0.14, 0, 1));
  return c;
}

function furShade(x, y, z) {
  const tuft = Math.sin(x * 2.1 + y * 1.9 + z * 1.8) * 0.5 + 0.5;
  return mixHex(0x9b8e7b, 0xddd2c0, clamp(0.26 + tuft * 0.65 + (y / 16) * 0.1, 0, 1));
}

function buildItemGrid() {
  const W = 16;
  const H = 17;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 7.5;
  const cz = 7.8;

  // Grounded hollow neck-wrap cowl collar (y = 0..4)
  for (let y = 0; y <= 4; y++) {
    const t = y / 4;
    const rxOut = 7.2 - t * 1.15;
    const rzOut = 6.9 - t * 1.0;
    const rxIn = Math.max(3.6, rxOut - 1.65);
    const rzIn = Math.max(3.4, rzOut - 1.6);
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          g.set(x, y, z, y === 0 ? furShade(x, y, z) : quiltShade(x, y, z), y === 0 ? 'fur' : 'fabric');
        }
      }
    }
  }

  // Smoothly domed quilted hood arching around +Z face opening (y = 4..16)
  const hcy = 9.4;
  const hcz = cz - 0.6;
  for (let y = 4; y <= 16; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dy = y - hcy;
        const dz = z - hcz;
        const droop = dz < 0 ? -dz * 0.14 : 0;
        const dOut = Math.hypot(dx / 6.3, (dy + droop) / 6.9, dz / 6.7);
        const dIn = Math.hypot(dx / 4.75, (dy + droop) / 5.35, dz / 5.15);
        if (dOut <= 1.0 && dIn >= 1.0) {
          // Open +Z face cavity
          if (dz > 1.8 && y <= 13 && Math.hypot(dx / 4.25, (y - 8.7) / 4.45) < 1.0) continue;
          const isFaceFur = dz >= 1.2 && dz <= 3.9 && Math.hypot(dx / 5.05, (y - 8.7) / 5.25) < 1.12;
          if (isFaceFur) {
            g.set(x, y, z, furShade(x, y, z), 'fur');
          } else {
            g.set(x, y, z, quiltShade(x, y, z), 'fabric');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, VOXEL_SIZE * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let hex = 0, mat = MATERIAL_KEYS[0], best = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      const mk = src.materialKeys[(c >>> 24) - 1] || MATERIAL_KEYS[0];
      const sc = (mk === 'fur' ? 3 : 1) + oy;
      if (sc > best) { best = sc; hex = c & 0xffffff; mat = mk; }
    }
    if (hex) dst.set(x, y, z, hex, mat);
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : { ...maybeCtx, ...maybeOpts };
  const isLod1 = Number(opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const g0 = buildItemGrid();
  const targetGrid = isLod1 ? downsample2x(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'garment',
    slot: SLOT,
    targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    garmentMeta,
    GARMENT_DESCRIPTOR,
    atomicSpec,
  });
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_elder_garments',
  name: '长者棉衬防风头兜',
  nameEn: 'Elder Quilted Winter Hood',
  category: 'garment',
  slot: SLOT,
  hostSlot: SLOT,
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
