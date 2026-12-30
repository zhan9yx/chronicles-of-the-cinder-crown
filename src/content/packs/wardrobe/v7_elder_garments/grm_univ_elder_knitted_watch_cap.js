/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_knitted_watch_cap.js
 * V7-PRESET-04 Slice 2: Elder Thick Knit Cap.
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_knitted_watch_cap';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'headwear';
const MATERIAL_KEYS = Object.freeze(['fabric']);
const FIT_SPEC = Object.freeze({ cuffedRim: true });
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'unisex']);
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

function knitShade(x, y, z, rib, isCuff) {
  const n = Math.sin(x * 1.1 + y * 0.95 + z * 1.05) * 0.5 + 0.5;
  const dark = isCuff ? 0x2c343d : 0x394450;
  const mid = isCuff ? 0x455260 : 0x566575;
  const light = isCuff ? 0x627282 : 0x778899;
  let c = mixHex(dark, mid, clamp(0.26 + rib * 0.5 + n * 0.24, 0, 1));
  c = mixHex(c, light, clamp((y / 12) * 0.42 + rib * 0.3 - 0.16, 0, 1));
  return c;
}

function buildItemGrid() {
  const W = 14;
  const H = 14;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 6.5;
  const cz = 6.5;

  // Grounded +1v folded ribbed watch-cap cuff (y = 0..2) with hollow cranial cavity
  for (let y = 0; y <= 2; y++) {
    const roll = y === 1 ? 0.28 : 0.05;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 14.0) * 0.5 + 0.5;
        const rxOut = 5.65 + roll + rib * 0.18;
        const rzOut = 5.85 + roll + rib * 0.18;
        const dIn = Math.hypot(dx / 3.85, dz / 4.0);
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        if (dOut <= 1.0 && dIn >= 1.0) {
          g.set(x, y, z, knitShade(x, y, z, rib, true), 'fabric');
        }
      }
    }
  }

  // Plump convex hemispherical knit crown (y = 3..9, smooth silhouette with tonal knit ribs — zero pine-cone spikes!)
  for (let y = 3; y <= 9; y++) {
    const u = (y - 2.3) / 7.0;
    const dome = Math.sqrt(Math.max(0.06, 1.0 - Math.pow(u, 1.9)));
    const rxOut = 5.35 * dome;
    const rzOut = 5.55 * dome;
    const rxIn = y <= 6 ? Math.max(1.2, rxOut - 1.4) : -1;
    const rzIn = y <= 6 ? Math.max(1.2, rzOut - 1.4) : -1;

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 12.0) * 0.5 + 0.5;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = rxIn > 0 ? Math.hypot(dx / rxIn, dz / rzIn) : 2.0;
        if (dOut <= 1.0 && dIn >= 1.0) {
          g.set(x, y, z, knitShade(x, y, z, rib, false), 'fabric');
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
      const sc = oy + oz;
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
  name: '长者厚织保暖绒帽',
  nameEn: 'Elder Thick Knit Cap',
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
