/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_sage_travel_cloak.js
 * V7-PRESET-04 Slice 2: Elder Sage Heavy Cloak.
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_sage_travel_cloak';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'cloak';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'brass']);
const FIT_SPEC = Object.freeze({ fullLength: true, wideHood: true });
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
  bodyMask: Object.freeze(['upper_back', 'shoulders']),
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

function woolShade(x, y, z, pleat, heightT) {
  const weave = Math.sin(x * 1.1 + y * 0.85 + z * 1.0) * 0.5 + 0.5;
  const dark = 0x2c3b36;
  const mid = 0x41564e;
  const light = 0x5c756b;
  let c = mixHex(dark, mid, clamp(0.28 + pleat * 0.44 + weave * 0.28, 0, 1));
  c = mixHex(c, light, clamp(heightT * 0.34 + pleat * 0.28 - 0.14, 0, 1));
  return c;
}

function furShade(x, y, z) {
  const tuft = Math.sin(x * 2.1 + y * 1.9 + z * 1.8) * 0.5 + 0.5;
  return mixHex(0x6b5d4e, 0xa89782, clamp(0.25 + tuft * 0.65 + (y - 30) * 0.05, 0, 1));
}

function brassShade(x, y, z) {
  const shine = Math.sin(x * 1.9 + y * 2.3 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x9a7530, 0xe0bd66, clamp(0.35 + shine * 0.55, 0, 1));
}

function buildItemGrid() {
  const W = 28;
  const H = 48;
  const D = 24;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 13.5;
  const cz = 11.5;

  // Full-length sweeping pleated hollow cloak with open front slit (+Z)
  for (let y = 0; y <= 36; y++) {
    const t = y / 36;
    const rxOut = 12.2 - t * 3.1;
    const rzOut = 9.8 - t * 2.95;
    const wall = y <= 2 ? 1.55 : 1.38;
    const rxIn = Math.max(2.6, rxOut - wall);
    const rzIn = Math.max(2.4, rzOut - wall);

    // Front opening widens gently toward hem (+Z)
    const slitHalfAng = y >= 33 ? 0.28 : 0.42 + (1 - t) * 0.24;

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const angFromFront = Math.atan2(Math.abs(dx), dz);
        if (dz > 0 && angFromFront < slitHalfAng) continue;

        const ang = Math.atan2(dz, dx);
        const pleatAmp = (1 - t) * 0.72 + 0.2;
        const pleat = Math.sin(ang * 13.0) * 0.5 + 0.5;
        const mod = 1.0 + (pleat - 0.5) * (pleatAmp / Math.max(5, rxOut));
        const dOut = Math.hypot(dx / (rxOut * mod), dz / (rzOut * mod));
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);

        if (dOut <= 1.0 && dIn >= 1.0) {
          const isHemBorder = y <= 1 || (dz > 0 && angFromFront < slitHalfAng + 0.1);
          const col = isHemBorder
            ? mixHex(0x6e5e46, 0x9b8667, pleat * 0.65)
            : woolShade(x, y, z, pleat, t);
          g.set(x, y, z, col, 'fabric');
        }
      }
    }
  }

  // Sculpted wide fur shoulder mantle trim draping over upper cloak (y = 30..36)
  for (let y = 30; y <= 36; y++) {
    const t = (y - 30) / 6;
    const rxOut = 10.6 - t * 2.1;
    const rzOut = 8.4 - t * 1.9;
    const rxIn = Math.max(3.6, rxOut - 2.1);
    const rzIn = Math.max(3.2, rzOut - 2.0);
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const angFromFront = Math.atan2(Math.abs(dx), dz);
        if (dz > 0 && angFromFront < 0.34) continue;
        const scallop = Math.sin(Math.atan2(dz, dx) * 10.0) * 0.35;
        if (y === 30 && scallop < 0.05) continue;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          g.set(x, y, z, furShade(x, y, z), 'fur');
        }
      }
    }
  }

  // Brass front cloak clasp bridging chest slit at y = 32..35 (+Z)
  for (const side of [-1, 1]) {
    const bx = Math.round(cx + side * 2.2);
    for (let dy = 0; dy <= 2; dy++) {
      const y = 32 + dy;
      const z = Math.round(cz + 6.9);
      g.set(bx, y, z, brassShade(bx, y, z), 'brass');
      g.set(bx, y, Math.min(D - 1, z + 1), brassShade(bx, y, z + 1), 'brass');
    }
  }
  for (let x = Math.round(cx - 2); x <= Math.round(cx + 2); x++) {
    const z = Math.round(cz + 7.6);
    g.set(x, 33, z, brassShade(x, 33, z), 'brass');
    g.set(x, 34, z, brassShade(x, 34, z), 'brass');
  }

  // Sculpted domed wide hollow hood facing +Z (y = 35..47)
  const hcy = 40.2;
  const hcz = cz - 0.8;
  for (let y = 35; y <= 47; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dy = y - hcy;
        const dz = z - hcz;
        // Slight backward drape droop on the hood crown
        const droop = dz < 0 ? -dz * 0.14 : 0;
        const dOut = Math.hypot(dx / 6.3, (dy + droop) / 6.9, dz / 7.2);
        const dIn = Math.hypot(dx / 4.85, (dy + droop) / 5.45, dz / 5.75);
        if (dOut <= 1.0 && dIn >= 1.0) {
          // Open +Z face cavity
          if (dz > 2.2 && y <= 43 && Math.hypot(dx / 4.4, (y - 39.2) / 4.6) < 1.0) continue;
          const pleat = Math.sin(x * 0.9 + y * 0.7 - z * 0.8) * 0.5 + 0.5;
          const isFrontRim = dz >= 1.6 && dz <= 3.8 && Math.hypot(dx / 4.9, (y - 39.2) / 5.2) < 1.08;
          if (isFrontRim) {
            g.set(x, y, z, furShade(x, y, z), 'fur');
          } else {
            g.set(x, y, z, woolShade(x, y, z, pleat, y / 47), 'fabric');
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
      const sc = (mk === 'brass' ? 6 : mk === 'fur' ? 3 : 1) + oy;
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
  name: '贤者厚织长斗篷',
  nameEn: 'Elder Sage Heavy Cloak',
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
