import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_cloth_tie_shoes';
export const VOXEL_SIZE = 0.015625;
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);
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
  const SW = 9, H = 9, SD = 16;
  const s = grid(SW, H, SD, VOXEL_SIZE);
  s.materialKeys = [...MATERIAL_KEYS];
  s._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 4.0;
  // Grounded fur hide sole (y = 0) & welt (y = 1)
  for (let z = 1; z <= 14; z++) {
    const t = (z - 1) / 13;
    const halfW = t < 0.25 ? 2.6 + t * 2.2 : (t > 0.76 ? 3.5 * Math.sqrt(Math.max(0.15, (1 - t) / 0.24)) : 3.4);
    for (let x = 0; x < SW; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= halfW) {
        const tread = (z % 2 === 0 && yIsEdge(dx, halfW)) ? -10 : 0;
        s.set(x, 0, z, rgb(0x5a3b24, (z - 7) * 1.4 + tread, (z - 7) * 1.0 + tread, tread), 'fur');
        if (dx <= halfW - 0.1 || z >= 12 || z <= 3) {
          const weltTint = dx >= halfW - 0.85 ? 14 : -4;
          s.set(x, 1, z, rgb(0x7c5334, weltTint + (z - 7) * 1.2, weltTint * 0.85, weltTint * 0.6), 'fur');
        }
      }
    }
  }

  // Rear curved fur heel counter cup (y = 2..3, z = 1..4)
  for (let y = 2; y <= 3; y++) {
    for (let z = 1; z <= 5; z++) {
      for (let x = 1; x <= 7; x++) {
        const dx = Math.abs(x - cx);
        const isBack = z <= 2 && dx <= 3.1;
        const isSide = z >= 2 && z <= 5 && dx >= 2.2 && dx <= 3.3;
        if (isBack || isSide) {
          s.set(x, y, z, rgb(0x6e472b, (y - 2) * 10 - (z - 1) * 2, (y - 2) * 7, 2), 'fur');
        }
      }
    }
  }

  // Soft slate-blue fabric upper with hollow foot cavity & rounded toe vamp
  for (let y = 2; y <= 5; y++) {
    for (let z = 1; z <= 14; z++) {
      const t = (z - 1) / 13;
      let halfW = t < 0.25 ? 2.5 + t * 2.0 : (t > 0.72 ? 3.3 * Math.sqrt(Math.max(0.08, (1 - t) / 0.28)) : 3.3);
      if (y >= 4) halfW -= 0.25;
      if (y === 5) halfW -= 0.25;
      for (let x = 0; x < SW; x++) {
        const dx = Math.abs(x - cx);
        if (dx > halfW) continue;
        // Skip sloped toe front above its height profile
        const vampMaxY = z >= 13 ? 2.5 : (z >= 11 ? 3.6 : (z >= 9 ? 4.8 : 5.4));
        if (y > vampMaxY) continue;
        // Keep open hollow ankle/foot opening (y = 2..5, z = 3..8)
        const inOpening = z >= 3 && z <= 8 && dx < 2.1;
        if (inOpening) continue;
        // Skip heel counter voxels already set as fur
        if (y <= 3 && ((z <= 2 && dx <= 3.1) || (z >= 2 && z <= 5 && dx >= 2.2 && dx <= 3.3))) continue;
        const seam = (z === 9 || x === 1 || x === 7) ? 9 : 0;
        const tone = (y - 2) * 6.5 + (z - 7) * 1.6 - dx * 2.5 + seam;
        s.set(x, y, z, rgb(0x4b647e, tone, tone * 1.05, tone * 1.15), 'fabric');
      }
    }
  }

  // Raised fabric collar rim (y = 5..6, hollow interior)
  for (let z = 2; z <= 8; z++) {
    for (let x = 1; x <= 7; x++) {
      const dx = Math.abs(x - cx);
      const isWall = (z === 2 && dx <= 2.6) || (z > 2 && z < 8 && dx >= 1.9 && dx <= 2.9);
      if (!isWall) continue;
      const rim = (z === 2 ? -6 : 6) + (x - cx) * 1.8;
      s.set(x, 5, z, rgb(0x5b7692, rim, rim, rim + 4), 'fabric');
      if (z <= 3 || (dx >= 2.0 && z <= 5)) {
        s.set(x, 6, z, rgb(0xd8cbb4, rim * 0.6, rim * 0.5, 0), 'fabric');
      }
    }
  }

  // Padded fabric tongue at front of ankle collar (y = 4..6, z = 9..10)
  for (let y = 4; y <= 6; y++) {
    for (let x = 3; x <= 5; x++) {
      const tz = y === 6 ? 8 : 9;
      const tint = (y - 4) * 7 + (x === 4 ? 8 : -2);
      s.set(x, y, tz, rgb(0x637f9c, tint, tint, tint + 5), 'fabric');
    }
  }

  // Cream fabric laces & +1v bow tie sitting proud on instep
  const laceRows = [
    { y: 5, z: 9, xs: [2, 3, 4, 5, 6] },
    { y: 4, z: 10, xs: [2, 3, 4, 5, 6] },
    { y: 4, z: 11, xs: [3, 4, 5] },
  ];
  for (const row of laceRows) {
    for (const x of row.xs) {
      const shade = ((x + row.z) % 2 === 0) ? 10 : -8;
      s.set(x, row.y, row.z, rgb(0xe4d9c4, shade, shade * 0.9, shade * 0.7), 'fabric');
    }
  }
  // Bow knot & loops (+1v proud)
  s.set(4, 6, 9, rgb(0xede4d0, 12, 10, 6), 'fabric');
  s.set(3, 6, 9, rgb(0xdacfb8, -6, -6, -4), 'fabric');
  s.set(5, 6, 9, rgb(0xdacfb8, -4, -4, -2), 'fabric');
  s.set(2, 6, 10, rgb(0xe4d9c4, 4, 2, 0), 'fabric');
  s.set(6, 6, 10, rgb(0xe4d9c4, 4, 2, 0), 'fabric');
  s.set(3, 5, 10, rgb(0xcbbda4, -6, -6, -6), 'fabric');
  s.set(5, 5, 10, rgb(0xcbbda4, -6, -6, -6), 'fabric');

  s.pruneFloatingVoxels();
  return s;
}

function yIsEdge(dx, halfW) { return dx >= halfW - 1.0; }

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
  name: '童装软布系带鞋',
  nameEn: 'Child Cloth Tie Shoes',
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
