import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_mary_jane_flats';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['female']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fur', 'brass']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_foot_small', bilateralSymmetric: true });

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'footwear', 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['footwear']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: 'footwear',
  hostSlot: 'footwear',
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['foot_l', 'foot_r', 'toe_l', 'toe_r']),
  bodyMask: Object.freeze(['feet', 'ankles']),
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

function buildSingleShoe() {
  const SW = 9, H = 7, SD = 15;
  const s = grid(SW, H, SD, VOXEL_SIZE);
  s.materialKeys = [...MATERIAL_KEYS];
  s._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 4.0;
  // Thin dark sole (y = 0) & rounded footbed edge
  for (let z = 1; z <= 13; z++) {
    const t = (z - 1) / 12;
    const halfW = t < 0.28 ? 2.4 + t * 2.4 : (t > 0.72 ? 3.2 * Math.sqrt(Math.max(0.14, (1 - t) / 0.28)) : 3.2);
    for (let x = 0; x < SW; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= halfW) {
        const edge = dx >= halfW - 0.8 ? -8 : 0;
        s.set(x, 0, z, rgb(0x3a231c, (z - 6) * 1.4 + edge, (z - 6) * 0.8 + edge, edge), 'fur');
        // Interior warm insole at y = 1
        if (dx <= halfW - 0.9 && z >= 2 && z <= 11) {
          s.set(x, 1, z, rgb(0x9a6d56, (z - 6) * 1.8, (z - 6) * 1.2, (z - 6) * 0.8), 'fur');
        }
      }
    }
  }

  // Glossy burgundy-chestnut rounded-toe flats walls & toe box
  for (let y = 1; y <= 4; y++) {
    for (let z = 1; z <= 13; z++) {
      const t = (z - 1) / 12;
      let halfW = t < 0.28 ? 2.4 + t * 2.4 : (t > 0.72 ? 3.2 * Math.sqrt(Math.max(0.12, (1 - t) / 0.28)) : 3.2);
      if (y >= 3) halfW -= 0.25;
      for (let x = 0; x < SW; x++) {
        const dx = Math.abs(x - cx);
        if (dx > halfW) continue;
        // Wide open instep cutout (y >= 2, z = 4..9, inner cavity open)
        if (y >= 2 && z >= 4 && z <= 9 && dx < halfW - 0.95) continue;
        // Sculpt low profile along the middle sides
        if (y === 4 && z >= 5 && z <= 13) continue;
        if (y === 3 && z >= 10) continue;
        if (y === 3 && z >= 5 && z <= 6) continue;
        // Heel cup top taper
        if (y === 4 && z === 4 && dx < 1.8) continue;

        const highlight = (z >= 10 && y >= 2) ? 18 : ((y === 3 && z <= 3) ? 10 : 0);
        const shade = (y - 1) * 7.0 + (z - 6) * 1.5 - dx * 2.2 + highlight;
        s.set(x, y, z, rgb(0x762b32, shade, shade * 0.55, shade * 0.6), 'fur');
      }
    }
  }

  // Arched Mary Jane instep strap (connected to both side walls at x = 1 and x = 7, y = 3..4, z = 7..8)
  for (let x = 1; x <= 7; x++) {
    const dx = Math.abs(x - cx);
    const sy = dx <= 2.2 ? 4 : 3;
    const strapShade = (x === 4 ? 12 : (dx >= 2.2 ? -6 : 4));
    s.set(x, sy, 7, rgb(0x833139, strapShade, strapShade * 0.5, strapShade * 0.5), 'fur');
    s.set(x, sy, 8, rgb(0x6d262d, strapShade - 4, strapShade * 0.4, strapShade * 0.4), 'fur');
    // Connect arch shoulders cleanly (6-connected)
    if (x === 2 || x === 6) {
      s.set(x, 3, 7, rgb(0x782c33, 2, 0, 0), 'fur');
      s.set(x, 3, 8, rgb(0x6a242b, -2, 0, 0), 'fur');
    }
  }

  // +1v proud outer brass side buckle (left outer wall x = 0, mirrored automatically on right shoe)
  for (let z = 7; z <= 8; z++) {
    for (let y = 2; y <= 4; y++) {
      const bright = (y === 4 || z === 8) ? 18 : -10;
      s.set(0, y, z, rgb(0xd8a846, bright, bright * 0.85, 0), 'brass');
    }
  }
  s.set(1, 3, 7, rgb(0xc49436, 6, 4, 0), 'brass');
  s.set(1, 3, 8, rgb(0xe4b856, 10, 8, 2), 'brass');

  s.pruneFloatingVoxels();
  return s;
}

function makeGrid() {
  const single = buildSingleShoe();
  const W = 24, H = single.dimY, D = single.dimZ;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  for (let y = 0; y < single.dimY; y++) {
    for (let z = 0; z < single.dimZ; z++) {
      for (let x = 0; x < single.dimX; x++) {
        const v = single.cells[y * single.dimX * single.dimZ + z * single.dimX + x];
        if (!v) continue;
        const matId = (v >>> 24) & 0xff;
        const matKey = single.materialKeys[matId - 1] || MATERIAL_KEYS[0];
        const hex = v & 0xffffff;
        g.set(x, y, z, hex, matKey);
        g.set(W - 1 - x, y, z, hex, matKey);
      }
    }
  }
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
        let minority = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) {
                  if (!best) best = v;
                  const matId = (v >>> 24) & 0xff;
                  if (matId === 2) minority = v;
                }
              }
            }
          }
        }
        const chosen = minority || best;
        if (chosen) {
          const matId = (chosen >>> 24) & 0xff;
          dst.set(x, y, z, chosen & 0xffffff, dst.materialKeys[matId - 1] || dst.materialKeys[0]);
        }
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
  packId: 'pack_wardrobe_v7_child_garments',
  name: '童装圆头搭扣鞋',
  nameEn: 'Child Buckled Strap Flats',
  category: 'garment',
  slot: 'footwear',
  hostSlot: 'footwear',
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
