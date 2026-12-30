/**
 * @file src/content/packs/wardrobe/v7_child_garments/grm_univ_kid_soft_knit_beanie.js
 * V7-PRESET-03 Slice 4: Child Pom Knit Cap (童装绒球针织帽).
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_soft_knit_beanie';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'headwear';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_head', pomTop: true });
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', SLOT, 'v7_preset', 'teardown_v7_option3']),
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
  const n = Math.sin(x * 0.9 + y * 0.8 + z * 0.9) * 0.5 + 0.5;
  const dark = isCuff ? 0x6e322a : 0x863f35;
  const mid = isCuff ? 0x994a3f : 0xb3594b;
  const light = isCuff ? 0xb96255 : 0xd37969;
  let c = mixHex(dark, mid, clamp(0.28 + rib * 0.52 + n * 0.2, 0, 1));
  c = mixHex(c, light, clamp((y / 11) * 0.45 + rib * 0.35 - 0.22, 0, 1));
  return c;
}

function pomShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 2.1 + z * 1.7) * 0.5 + 0.5;
  return mixHex(0xd4c8b4, 0xf6efe3, clamp(n * 0.65 + (y - 9) * 0.14, 0, 1));
}

function buildItemGrid() {
  const W = 12;
  const H = 13;
  const D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 5.5;
  const cz = 5.5;

  // Grounded thick ribbed cuff (y = 0..2) with hollow cranial cavity inside (softened rib amplitude)
  for (let y = 0; y <= 2; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 14.0) * 0.5 + 0.5;
        const rIn = Math.hypot(dx / 3.4, dz / 3.4);
        const rOut = Math.hypot(dx / (5.15 + rib * 0.14), dz / (5.15 + rib * 0.14));
        if (rIn >= 1.0 && rOut <= 1.0) {
          g.set(x, y, z, knitShade(x, y, z, rib, true), 'fabric');
        }
      }
    }
  }

  // Plump convex hemispherical knit crown dome (y = 3..8), hollow inside up to y = 6
  for (let y = 3; y <= 8; y++) {
    const t = (y - 3) / 5;
    const rxOut = 4.95 * Math.sqrt(Math.max(0.24, 1 - Math.pow(t, 1.85)));
    const rzOut = rxOut;
    const rxIn = y <= 6 ? Math.max(0.9, rxOut - 1.35) : -1;
    const rzIn = y <= 6 ? Math.max(0.9, rzOut - 1.35) : -1;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 12.0) * 0.5 + 0.5;
        const rOut = Math.hypot(dx / rxOut, dz / rzOut);
        const rIn = rxIn > 0 ? Math.hypot(dx / rxIn, dz / rzIn) : 2.0;
        if (rOut <= 1.0 && rIn >= 1.0) {
          g.set(x, y, z, knitShade(x, y, z, rib, false), 'fabric');
        }
      }
    }
  }

  // Plump round fluffy fur pom-pom crowning the beanie (rx=2.45, ry=1.65, rz=2.45 centered at y=9.8)
  for (let y = 8; y <= 12; y++) {
    for (let z = 2; z <= 9; z++) {
      for (let x = 2; x <= 9; x++) {
        const dx = x - cx;
        const dy = y - 9.8;
        const dz = z - cz;
        const d = Math.hypot(dx / 2.45, dy / 1.65, dz / 2.45);
        if (d <= 1.0) {
          g.set(x, y, z, pomShade(x, y, z), 'fur');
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
  packId: 'pack_wardrobe_v7_child_garments',
  name: '童装绒球针织帽',
  nameEn: 'Child Pom Knit Cap',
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
