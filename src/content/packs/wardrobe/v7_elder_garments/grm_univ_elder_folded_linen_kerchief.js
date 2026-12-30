/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_folded_linen_kerchief.js
 * V7-PRESET-04 Slice 2: Elder Folded Linen Kerchief.
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_folded_linen_kerchief';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'headwear';
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk']);
const FIT_SPEC = Object.freeze({ tiedNape: true });
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['female']);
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

function linenShade(x, y, z, fold) {
  const n = Math.sin(x * 1.4 + y * 1.15 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0xb8ab95, 0xede4d3, clamp(0.24 + fold * 0.42 + n * 0.24 + (y / 14) * 0.14, 0, 1));
}

function silkShade(x, y, z) {
  const sheen = Math.sin(x * 1.9 + y * 2.2 - z * 1.5) * 0.5 + 0.5;
  return mixHex(0x6e4f47, 0xb58678, clamp(0.32 + sheen * 0.56, 0, 1));
}

function buildItemGrid() {
  const W = 14;
  const H = 15;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 6.5;
  const cy = 6.2;
  const cz = 8.2;

  // Grounded open-face +Z hollow kerchief arching smoothly over rounded domed crown (y = 2..14)
  for (let y = 2; y <= 14; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        const dOut = Math.hypot(dx / 5.7, dy / 7.35, dz / 5.9);
        const dIn = Math.hypot(dx / 4.25, dy / 5.25, dz / 4.45);
        // Taper top cap layer y=14 into a small smooth crown apex (strictly smaller than y=13)
        const dCrown = y === 14 ? Math.hypot(dx / 1.4, dz / 1.4) : 0;
        const inShell = y === 14 ? dCrown <= 1.0 : (dOut <= 1.0 && dIn >= 1.0);
        if (inShell) {
          // Wide open +Z face framing window
          if (dz > 1.75 && y <= 10 && Math.hypot(dx / 4.15, (y - 5.3) / 4.6) < 1.0) continue;
          const fold = Math.sin((dx * 0.5 + dz * 0.8) * 1.2 + y * 0.4) * 0.5 + 0.5;
          const isFrontBand = dz >= 0.9 && dz <= 2.9 && Math.hypot(dx / 4.8, (y - 5.4) / 5.2) < 1.08;
          const isLowerTrim = y <= 3 && dz <= 1.2;
          if (isFrontBand || isLowerTrim) {
            g.set(x, y, z, silkShade(x, y, z), 'silk');
          } else {
            g.set(x, y, z, linenShade(x, y, z, fold), 'fabric');
          }
        }
      }
    }
  }

  // Nape tie knot grounded cleanly at -Z (y = 1..4, strictly z <= 3 and outside inner cranial cavity)
  for (let y = 1; y <= 4; y++) {
    for (let z = 1; z <= 3; z++) {
      for (let x = 4; x <= 9; x++) {
        const dx = x - cx;
        const dy = y - 2.6;
        const dz = z - 2.6;
        const dIn = Math.hypot(dx / 4.25, (y - cy) / 5.25, (z - cz) / 4.45);
        if (dIn < 1.0) continue;
        if (Math.hypot(dx / 2.0, dy / 1.5, dz / 1.7) <= 1.0) {
          const isCenter = Math.abs(dx) <= 1.1;
          g.set(x, y, z, isCenter ? silkShade(x, y, z) : linenShade(x, y, z, 0.5), isCenter ? 'silk' : 'fabric');
        }
      }
    }
  }

  // Twin 6-connected knotted kerchief tails resting down to y = 0 at -Z nape
  for (const side of [-1, 1]) {
    for (let step = 0; step <= 3; step++) {
      const y = 3 - step;
      const zBase = Math.max(0, 2 - Math.floor(step * 0.55));
      const xCenter = cx + side * (1.2 + step * 0.72);
      for (let ox = -1; ox <= 1; ox++) {
        const tx = Math.round(xCenter + ox * 0.5);
        if (tx >= 0 && tx < W && y >= 0 && zBase >= 0 && zBase < D) {
          g.set(tx, y, zBase, step === 3 ? silkShade(tx, y, zBase) : linenShade(tx, y, zBase, 0.6), step === 3 ? 'silk' : 'fabric');
          if (zBase + 1 < D && step <= 2) {
            g.set(tx, y, zBase + 1, linenShade(tx, y, zBase + 1, 0.45), 'fabric');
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
  name: '长者素雅头巾',
  nameEn: 'Elder Folded Linen Kerchief',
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
