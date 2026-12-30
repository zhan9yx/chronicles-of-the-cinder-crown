/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_high_neck_tunic.js
 * V7-PRESET-04 Slice 2: Elder High-Neck Linen Tunic.
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_high_neck_tunic';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'torso';
const MATERIAL_KEYS = Object.freeze(['fabric']);
const FIT_SPEC = Object.freeze({ softCollar: true, relaxedCut: true });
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
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['torso_core', 'shoulders']),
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

function linenShade(x, y, z, fold, heightT) {
  const slub = Math.sin(x * 1.5 + y * 1.2 + z * 1.35) * 0.5 + 0.5;
  const dark = 0x8e8372;
  const mid = 0xb5aa96;
  const light = 0xd8cebc;
  let c = mixHex(dark, mid, clamp(0.3 + fold * 0.42 + slub * 0.28, 0, 1));
  c = mixHex(c, light, clamp(heightT * 0.34 + fold * 0.26 - 0.14, 0, 1));
  return c;
}

function trimShade(x, y, z) {
  const n = Math.sin(x * 1.8 + y * 1.4 + z * 1.7) * 0.5 + 0.5;
  return mixHex(0x6c604e, 0x9b8b72, clamp(0.3 + n * 0.55, 0, 1));
}

function buildItemGrid() {
  const W = 28;
  const H = 26;
  const D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 13.5;
  const cz = 8.5;

  // Relaxed elliptical hollow tunic body (y = 0..21) with side hem slits (y = 0..4)
  for (let y = 0; y <= 21; y++) {
    const t = y / 21;
    let rxOut, rzOut;
    if (y <= 17) {
      // Gently draped elder torso
      rxOut = 8.4 - Math.sin(t * Math.PI * 0.8) * 0.35 + (t > 0.5 ? (t - 0.5) * 1.6 : 0);
      rzOut = 6.2 - Math.sin(t * Math.PI) * 0.35;
    } else {
      // Rounded shoulder slope narrowing to collar
      const st = (y - 17) / 4;
      rxOut = 8.9 - st * 4.75;
      rzOut = 5.95 - st * 2.4;
    }
    const wall = 1.35;
    const rxIn = Math.max(2.0, rxOut - wall);
    const rzIn = Math.max(1.7, rzOut - wall);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        // Side hem slits at y = 0..4
        if (y <= 4 && Math.abs(dz) <= 0.85 && Math.abs(dx) > rxOut - 2.4) continue;
        const fold = Math.sin(Math.atan2(dz, dx) * 10.0 + y * 0.15) * 0.5 + 0.5;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          if (y === 21 && Math.hypot(dx / 3.0, dz / 2.5) < 1.0) continue;
          const isHem = y <= 1;
          g.set(x, y, z, isHem ? trimShade(x, y, z) : linenShade(x, y, z, fold, t), 'fabric');
        }
      }
    }
  }

  // +1v soft standing high collar (y = 21..24)
  for (let y = 21; y <= 24; y++) {
    const t = (y - 21) / 3;
    const rxOut = 4.35 - t * 0.25;
    const rzOut = 3.65 - t * 0.2;
    const rxIn = rxOut - 1.3;
    const rzIn = rzOut - 1.2;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          // Slight soft collar fold dip in front
          if (y === 24 && dz > 1.5 && Math.abs(dx) < 1.2) continue;
          g.set(x, y, z, mixHex(0xa89b86, 0xe1d7c4, 0.45 + t * 0.4), 'fabric');
        }
      }
    }
  }

  // Buttoned front side-placket (+Z, offset slightly toward +X)
  for (let y = 12; y <= 22; y++) {
    const px = Math.round(cx + 1.5);
    const pz = Math.round(cz + 5.7 - (y > 19 ? (y - 19) * 0.65 : 0));
    if (pz < D) {
      g.set(px, y, pz, trimShade(px, y, pz), 'fabric');
      if (y % 3 === 1 && pz + 1 < D) {
        g.set(px, y, pz + 1, mixHex(0x4b4032, 0x6b5b47, 0.5), 'fabric');
      }
    }
  }

  // Sloped cylindrical relaxed hollow sleeves (left & right)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      const scx = cx + side * (7.25 + t * 5.25);
      const scy = 17.6 - t * 8.4;
      const scz = cz + t * 0.5;
      const rOut = 2.75 - t * 0.45;
      const rIn = rOut - 1.15;
      for (let y = Math.floor(scy - rOut - 1); y <= Math.ceil(scy + rOut + 1); y++) {
        for (let z = Math.floor(scz - rOut - 1); z <= Math.ceil(scz + rOut + 1); z++) {
          for (let x = Math.floor(scx - rOut - 1); x <= Math.ceil(scx + rOut + 1); x++) {
            if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) continue;
            const d = Math.hypot(x - scx, y - scy, z - scz);
            if (d <= rOut && d >= rIn) {
              const isCuff = s >= 9;
              const fold = Math.sin((y + s) * 1.2 + z * 0.8) * 0.5 + 0.5;
              g.set(
                x,
                y,
                z,
                isCuff ? trimShade(x, y, z) : linenShade(x, y, z, fold, y / 24),
                'fabric'
              );
            }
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
  name: '长者护颈棉麻衫',
  nameEn: 'Elder High-Neck Linen Tunic',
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
