import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_suspenders_shorts';
export const VOXEL_SIZE = 0.03125;
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric', 'brass']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_above_knee', suspenders: true });

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'legs', 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['legs']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: 'legs',
  hostSlot: 'legs',
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh_l', 'thigh_r']),
  bodyMask: Object.freeze(['pelvis', 'upper_legs']),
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

function shortsTone(x, y, z, pleat = 0) {
  const weave = ((x * 3 + y * 5 + z * 7) % 5 - 2) * 2.2;
  const shade = (y - 4.5) * 2.4 + (z - 7.0) * 2.6 - Math.abs(x - 8.5) * 1.1 + pleat + weave;
  return rgb(0x496178, shade, shade * 0.92, shade * 0.84);
}

function stampStrap6(g, pts, colBase) {
  for (let i = 0; i < pts.length; i++) {
    const [x, y, z] = pts[i];
    const d = (y - 14) * 1.5 + (z - 7) * 1.2;
    g.set(x, y, z, rgb(colBase, d, d * 0.85, d * 0.6), 'fabric');
    if (i > 0) {
      let [px, py, pz] = pts[i - 1];
      while (Math.abs(x - px) + Math.abs(y - py) + Math.abs(z - pz) > 1) {
        if (py !== y) py += y > py ? 1 : -1;
        else if (pz !== z) pz += z > pz ? 1 : -1;
        else if (px !== x) px += x > px ? 1 : -1;
        const dd = (py - 14) * 1.5 + (pz - 7) * 1.2;
        g.set(px, py, pz, rgb(colBase, dd, dd * 0.85, dd * 0.6), 'fabric');
      }
    }
  }
}

function makeGrid() {
  const W = 18, H = 22, D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 8.5, cz = 7.0;

  // 1. Sculpted elliptical hollow child shorts pelvis & waistband (y = 5..9)
  for (let y = 5; y <= 9; y++) {
    const isBand = y >= 8;
    const rxOut = isBand ? 5.85 : 6.05 - (y - 5) * 0.08;
    const rzOut = isBand ? 4.15 : 4.35 - (y - 5) * 0.06;
    const rxIn = 4.35;
    const rzIn = 2.85;
    for (let z = 1; z < D - 1; z++) {
      for (let x = 1; x < W - 1; x++) {
        const dx = x - cx, dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const pleat = !isBand ? Math.sin(ang * 6.0) * 0.18 : 0;
        const dOut = Math.hypot(dx / (rxOut + pleat), dz / (rzOut + pleat * 0.7));
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          const boost = y === 9 ? 10 : (y === 8 ? -6 : pleat * 28);
          g.set(x, y, z, shortsTone(x, y, z, boost), 'fabric');
        }
      }
    }
  }
  // Curved inner crotch saddle bridge at y = 4..5 keeping left/right legs hollow
  for (let z = 4; z <= 10; z++) {
    const dz = Math.abs(z - cz);
    if (dz <= 3.1) {
      g.set(8, 5, z, shortsTone(8, 5, z, -10), 'fabric');
      g.set(9, 5, z, shortsTone(9, 5, z, -10), 'fabric');
      if (dz >= 1.8) {
        g.set(8, 4, z, shortsTone(8, 4, z, -12), 'fabric');
        g.set(9, 4, z, shortsTone(9, 4, z, -12), 'fabric');
      }
    }
  }

  // 2. Twin rounded cylindrical hollow short legs (y = 0..5) with +1v rolled cuffs at y = 0..1
  for (const legCx of [5.6, 11.4]) {
    for (let y = 0; y <= 5; y++) {
      const isCuff = y <= 1;
      const rxOut = isCuff ? 3.25 : 2.95 + (y / 5) * 0.15;
      const rzOut = isCuff ? 3.85 : 3.55 + (y / 5) * 0.15;
      const rxIn = 1.75;
      const rzIn = 2.25;
      for (let z = 1; z < D - 1; z++) {
        for (let x = 1; x < W - 1; x++) {
          const dOut = Math.hypot((x - legCx) / rxOut, (z - cz) / rzOut);
          const dIn = Math.hypot((x - legCx) / rxIn, (z - cz) / rzIn);
          if (dOut <= 1.0 && dIn >= 1.0) {
            const cuffTone = isCuff ? 16 - y * 5 : 0;
            g.set(x, y, z, shortsTone(x, y, z, cuffTone), 'fabric');
          }
        }
      }
    }
  }

  // +1v front fly seam & side angled pocket welts
  for (let y = 6; y <= 8; y++) {
    g.set(8, y, 11, shortsTone(8, y, 11, 8), 'fabric');
  }
  for (const side of [-1, 1]) {
    const px = side < 0 ? 3 : 14;
    for (let y = 6; y <= 7; y++) {
      for (let z = 7; z <= 9; z++) {
        if (!g.get(px, y, z)) g.set(px, y, z, shortsTone(px, y, z, -8), 'fabric');
      }
    }
  }

  // 3. +1v proud brass front suspender buttons, fly button & length adjusters
  for (const bx of [5, 12]) {
    g.set(bx, 9, 11, rgb(0xdfb352, 8, 6, 0), 'brass');
    g.set(bx, 8, 11, rgb(0xbe9034, -4, -4, 0), 'brass');
    g.set(bx, 13, 11, rgb(0xd8aa48, 4, 4, 0), 'brass');
  }
  g.set(9, 9, 11, rgb(0xe4ba5c, 6, 4, 0), 'brass');

  // 4. Anatomically curved 6-connected over-shoulder suspenders converging into a Y/X-back
  for (const isLeft of [true, false]) {
    const fx = isLeft ? 5 : 12;
    const strapCol = isLeft ? 0x845136 : 0x7c4b31;
    const arc = [
      [fx, 9, 10],
      [fx, 11, 11],
      [fx, 14, 11],
      [fx, 17, 10],
      [fx, 19, 9],
      [fx, 20, 7],
      [fx, 19, 5],
      [isLeft ? 6 : 11, 17, 4],
      [isLeft ? 7 : 10, 15, 3],
      [isLeft ? 8 : 9, 13, 3],
      [isLeft ? 7 : 10, 11, 3],
      [isLeft ? 6 : 11, 9, 4],
    ];
    stampStrap6(g, arc, strapCol);
  }
  // Rear cross-back brass diamond cinch plate at y = 13, z = 2..3
  g.set(8, 13, 2, rgb(0xd8ab4a, 8, 6, 0), 'brass');
  g.set(9, 13, 2, rgb(0xc49638, -4, -4, 0), 'brass');

  g.pruneFloatingVoxels();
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
        let bestHex = 0, bestMat = 'fabric', bestScore = -1;
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'fabric';
              const sc = (mk === 'brass' ? 4 : 1) + oy;
              if (sc > bestScore) { bestScore = sc; bestHex = v & 0xffffff; bestMat = mk; }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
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
  name: '童装背带短裤',
  nameEn: 'Child Button Suspender Shorts',
  category: 'garment',
  slot: 'legs',
  hostSlot: 'legs',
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
