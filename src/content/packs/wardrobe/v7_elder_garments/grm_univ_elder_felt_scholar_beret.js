/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_felt_scholar_beret.js
 * V7-PRESET-04 Slice 2: Elder Felt Scholar Cap.
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_felt_scholar_beret';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'headwear';
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk']);
const FIT_SPEC = Object.freeze({ softCrown: true });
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

function feltShade(x, y, z, fold) {
  const nap = Math.sin(x * 1.15 + y * 0.9 + z * 1.25) * 0.5 + 0.5;
  const dark = 0x3b2630;
  const mid = 0x5d3b4b;
  const light = 0x805669;
  let c = mixHex(dark, mid, clamp(0.28 + fold * 0.42 + nap * 0.3, 0, 1));
  c = mixHex(c, light, clamp((y / 11) * 0.4 + fold * 0.28 - 0.14, 0, 1));
  return c;
}

function silkShade(x, y, z) {
  const sheen = Math.sin(x * 2.0 + y * 1.7 + z * 1.8) * 0.5 + 0.5;
  return mixHex(0x281e24, 0x4d3c47, clamp(0.32 + sheen * 0.55, 0, 1));
}

function buildItemGrid() {
  const W = 16;
  const H = 12;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 7.5;
  const cz = 7.5;

  // Grounded silk-trimmed headband (y = 0..1) with open hollow head cavity
  for (let y = 0; y <= 1; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = Math.hypot(dx / 5.3, dz / 5.45);
        const dIn = Math.hypot(dx / 3.9, dz / 4.05);
        if (dOut <= 1.0 && dIn >= 1.0) {
          g.set(x, y, z, silkShade(x, y, z), 'silk');
        }
      }
    }
  }

  // Classic wide, softly slouched rounded scholar beret tam (y = 2..6, zero pointy pine-cone & zero flat lid!)
  for (let y = 2; y <= 6; y++) {
    const scx = cx + (y >= 3 ? 0.65 : 0.25);
    const scz = cz - (y >= 3 ? 0.45 : 0.15);
    const radProfile = [5.95, 6.65, 6.35, 5.15, 2.95][y - 2];
    const rxOut = radProfile;
    const rzOut = radProfile * 1.02;
    const rxIn = y <= 4 ? Math.max(1.8, 3.85 - (y - 2) * 0.6) : -1;
    const rzIn = y <= 4 ? Math.max(1.9, 4.0 - (y - 2) * 0.6) : -1;

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - scx;
        const dz = z - scz;
        const ang = Math.atan2(dz, dx);
        const fold = Math.sin(ang * 4.0 + y * 0.4) * 0.5 + 0.5;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = rxIn > 0 ? Math.hypot(dx / rxIn, dz / rzIn) : 2.0;
        if (dOut <= 1.0 && dIn >= 1.0) {
          g.set(x, y, z, feltShade(x, y, z, fold), 'fabric');
        }
      }
    }
  }

  // Neat 1-voxel felt beret pip stem at rounded crown center (y = 7)
  g.set(8, 7, 7, mixHex(0x4b303d, 0x7e576b, 0.7), 'fabric');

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
      const sc = (mk === 'silk' ? 3 : 1) + oy;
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
  name: '长者呢毡学者贝雷帽',
  nameEn: 'Elder Felt Scholar Cap',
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
