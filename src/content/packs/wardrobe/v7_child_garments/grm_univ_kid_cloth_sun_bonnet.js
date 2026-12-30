/**
 * @file src/content/packs/wardrobe/v7_child_garments/grm_univ_kid_cloth_sun_bonnet.js
 * V7-PRESET-03 Slice 4: Child Cloth Sun Bonnet (童装束带布遮阳帽).
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 * Face opening & pleated wide sun-visor brim face +Z.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_cloth_sun_bonnet';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'headwear';
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_head', chinTie: true });
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['female']);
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

function linenShade(x, y, z, pleat) {
  const n = Math.sin(x * 1.1 + y * 0.9 + z * 0.8) * 0.5 + 0.5;
  let c = mixHex(0xd2c3a8, 0xf2e8d4, clamp(0.3 + pleat * 0.5 + n * 0.2, 0, 1));
  if (y <= 1) c = mixHex(c, 0xbea988, 0.22);
  return c;
}

function silkShade(x, y, z) {
  const n = Math.sin(x * 1.4 + y * 1.3 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x4b7496, 0x82accb, clamp(n * 0.65 + (y / 11) * 0.25, 0, 1));
}

function buildItemGrid() {
  const W = 14;
  const H = 12;
  const D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 6.5;
  const cz = 6.5;

  // Open hollow bonnet hood & gathered back crown (y = 0..10), face opening at +Z!
  for (let y = 0; y <= 10; y++) {
    const t = y / 10;
    const rxOut = 5.4 - t * 1.4;
    const rzOut = 5.4 - t * 1.3;
    const rxIn = Math.max(1.2, rxOut - 1.35);
    const rzIn = Math.max(1.2, rzOut - 1.35);

    for (let z = 0; z < 11; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - (cz - 0.8);
        // Wide open front face cutout facing +Z
        if (dz > 0.6 && y <= 7 && Math.abs(dx) <= 4.0) continue;
        const ang = Math.atan2(dz, dx);
        const gather = z < 4 ? Math.sin(ang * 10.0) * 0.35 : 0;
        const rOut = Math.hypot(dx / (rxOut + gather), dz / (rzOut + gather));
        const rIn = y <= 8 ? Math.hypot(dx / rxIn, dz / rzIn) : 2.0;
        if (rOut <= 1.0 && rIn >= 1.0) {
          g.set(x, y, z, linenShade(x, y, z, Math.sin(ang * 10.0) * 0.5 + 0.5), 'fabric');
        }
      }
    }
  }

  // Pleated wide sun-visor brim framing the +Z face opening (z = 8..13)
  for (let z = 8; z <= 13; z++) {
    const tz = (z - 8) / 5;
    const archH = 10.5 - tz * 1.6;
    const rxOut = 6.4 + tz * 0.4;
    const rxIn = 4.2;
    for (let y = 2; y <= 11; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dy = y - 3.0;
        const r = Math.hypot(dx / rxOut, dy / (archH - 3.0));
        const rIn = Math.hypot(dx / rxIn, dy / (archH - 4.7));
        if (r <= 1.0 && rIn >= 1.0) {
          const pleat = Math.sin(Math.atan2(dy, dx) * 14.0) * 0.5 + 0.5;
          // Gentle brim ripple along outer +Z lip
          if (z === 13 && pleat < 0.35) continue;
          g.set(x, y, z, linenShade(x, y, z, pleat), 'fabric');
        }
      }
    }
  }

  // Silk ribbon band wrapping over the brim-crown seam (z = 7..8)
  for (let y = 2; y <= 10; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - cx;
      const dy = y - 3.0;
      const r = Math.hypot(dx / 5.75, dy / 7.2);
      if (r >= 0.86 && r <= 1.04) {
        g.set(x, y, 7, silkShade(x, y, 7), 'silk');
      }
    }
  }

  // Side silk chin-tie ribbons descending to y = 0 on left and right sides
  for (let y = 0; y <= 3; y++) {
    g.set(2, y, 7, silkShade(2, y, 7), 'silk');
    g.set(11, y, 7, silkShade(11, y, 7), 'silk');
    if (y === 0) {
      g.set(2, 0, 8, silkShade(2, 0, 8), 'silk');
      g.set(11, 0, 8, silkShade(11, 0, 8), 'silk');
    }
  }
  // Small silk bow knot accents near back gather (y = 3, z = 1)
  g.set(5, 3, 1, silkShade(5, 3, 1), 'silk');
  g.set(6, 3, 1, silkShade(6, 3, 1), 'silk');
  g.set(7, 3, 1, silkShade(7, 3, 1), 'silk');
  g.set(8, 3, 1, silkShade(8, 3, 1), 'silk');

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
  packId: 'pack_wardrobe_v7_child_garments',
  name: '童装束带布遮阳帽',
  nameEn: 'Child Cloth Sun Bonnet',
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
