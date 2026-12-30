/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_loose_flannel_trousers.js
 * V7-PRESET-04 Slice 2: Elder Relaxed Flannel Trousers.
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_loose_flannel_trousers';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'legs';
const MATERIAL_KEYS = Object.freeze(['fabric']);
const FIT_SPEC = Object.freeze({ relaxedCut: true, reinforcedKnee: true });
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
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh_l', 'thigh_r']),
  bodyMask: Object.freeze(['pelvis_hip', 'thigh_upper', 'calf']),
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

function flannelShade(x, y, z, fold, heightT) {
  const nap = Math.sin(x * 1.45 + y * 1.15 + z * 1.35) * 0.5 + 0.5;
  const dark = 0x3b352f;
  const mid = 0x585048;
  const light = 0x766c62;
  let c = mixHex(dark, mid, clamp(0.28 + fold * 0.42 + nap * 0.3, 0, 1));
  c = mixHex(c, light, clamp(heightT * 0.32 + fold * 0.25 - 0.14, 0, 1));
  return c;
}

function patchShade(x, y, z) {
  const weave = Math.sin(x * 2.0 + y * 1.7 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x6e5e4e, 0x998672, clamp(0.28 + weave * 0.56, 0, 1));
}

function buildItemGrid() {
  const W = 20;
  const H = 29;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 9.5;
  const cz = 6.5;

  // Hollow elliptical pleated waistband & relaxed hip block (y = 20..28)
  for (let y = 20; y <= 28; y++) {
    const t = (y - 20) / 8;
    const rxOut = 7.9 - t * 0.7;
    const rzOut = 5.4 - t * 0.45;
    const rxIn = rxOut - 1.35;
    const rzIn = rzOut - 1.25;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const pleat = Math.sin(Math.atan2(dz, dx) * 12.0) * 0.5 + 0.5;
        const dOut = Math.hypot(dx / (rxOut + (pleat - 0.5) * 0.22), dz / rzOut);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          const isBand = y >= 26;
          const col = isBand
            ? mixHex(0x463e37, 0x6c6156, pleat * 0.55 + (y - 26) * 0.15)
            : flannelShade(x, y, z, pleat, y / 28);
          g.set(x, y, z, col, 'fabric');
        }
      }
    }
  }

  // Twin cylindrical/elliptical relaxed hollow trouser legs grounded at y = 0 (y = 0..21)
  for (const side of [-1, 1]) {
    for (let y = 0; y <= 21; y++) {
      const t = y / 21;
      const lcx = cx + side * (3.95 - t * 0.25);
      const lcz = cz + Math.sin(t * Math.PI) * 0.35;
      const isCuff = y <= 2;
      const rxOut = 3.25 + t * 0.6 + (isCuff ? 0.55 : 0);
      const rzOut = 3.45 + t * 0.6 + (isCuff ? 0.55 : 0);
      const rxIn = rxOut - (isCuff ? 1.55 : 1.25);
      const rzIn = rzOut - (isCuff ? 1.55 : 1.25);

      for (let z = 0; z < D; z++) {
        for (let x = 0; x < W; x++) {
          const dx = x - lcx;
          const dz = z - lcz;
          const fold = Math.sin(Math.atan2(dz, dx) * 8.0 + y * 0.25) * 0.5 + 0.5;
          const dOut = Math.hypot(dx / rxOut, dz / rzOut);
          const dIn = Math.hypot(dx / rxIn, dz / rzIn);
          if (dOut <= 1.0 && dIn >= 1.0) {
            // Curved stitched knee reinforcement patch on +Z front (y = 10..15)
            const isKnee = y >= 10 && y <= 15 && dz > 1.8 && Math.abs(dx) <= 2.35;
            const col = isCuff
              ? mixHex(0x463e37, 0x70655a, fold * 0.6 + y * 0.12)
              : isKnee
                ? patchShade(x, y, z)
                : flannelShade(x, y, z, fold, y / 28);
            g.set(x, y, z, col, 'fabric');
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
  name: '长者宽松暖绒长裤',
  nameEn: 'Elder Relaxed Flannel Trousers',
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
