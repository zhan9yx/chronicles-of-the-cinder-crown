import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_baker_helper_apron';
export const VOXEL_SIZE = 0.03125;
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_apron', pocket: true });

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'outer', 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['outer']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: 'outer',
  hostSlot: 'outer',
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['torso_front', 'waist']),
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

function creamLinen(x, y, z, delta = 0) {
  const wv = ((x * 3 + y * 5 + z * 7) % 5 - 2) * 2.5;
  const s = (y - 8) * 1.4 + (z - 7) * 2.2 - Math.abs(x - 9.5) * 1.1 + wv + delta;
  return rgb(0xe8dfd0, s, s * 0.95, s * 0.88);
}

function rustTrim(x, y, z, delta = 0) {
  const wv = ((x * 5 + y * 3 + z * 3) % 4 - 1.5) * 3.0;
  const s = (y - 8) * 1.2 + (z - 7) * 1.8 + wv + delta;
  return rgb(0xa85846, s, s * 0.85, s * 0.8);
}

function stampPath6(g, pts, colFn) {
  for (let i = 0; i < pts.length; i++) {
    const [x, y, z] = pts[i];
    g.set(x, y, z, colFn(x, y, z), 'fabric');
    if (i > 0) {
      let [px, py, pz] = pts[i - 1];
      while (Math.abs(x - px) + Math.abs(y - py) + Math.abs(z - pz) > 1) {
        if (py !== y) py += y > py ? 1 : -1;
        else if (pz !== z) pz += z > pz ? 1 : -1;
        else if (px !== x) px += x > px ? 1 : -1;
        g.set(px, py, pz, colFn(px, py, pz), 'fabric');
      }
    }
  }
}

function makeGrid() {
  const W = 20, H = 19, D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map([['fabric', 1]]);

  const cx = 9.5, cz = 7.5;

  // 1. Curved wraparound pleated lower baker apron skirt (y = 0..8, wrapping ~220 deg around front & hips)
  for (let y = 0; y <= 8; y++) {
    const t = (8 - y) / 8;
    const rxOut = 5.45 + t * 1.35;
    const rzOut = 3.95 + t * 1.05;
    const rxIn = rxOut - 1.18;
    const rzIn = rzOut - 1.12;
    for (let z = 1; z < D - 1; z++) {
      for (let x = 1; x < W - 1; x++) {
        const dx = x - cx, dz = z - cz;
        const ang = Math.atan2(dz, dx); // +Z front is +PI/2; -Z back is -PI/2
        // Wrap around front (+Z) and both sides, leaving open slit at -Z back below waist tie
        if (Math.sin(ang) < -0.35) continue;
        const pleat = Math.sin(ang * 7.0) * 0.22 * (0.4 + t * 0.6);
        const dOut = Math.hypot(dx / (rxOut + pleat), dz / (rzOut + pleat * 0.8));
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          const isBorder = y === 0 || Math.sin(ang) < -0.18;
          const col = isBorder ? rustTrim(x, y, z, y === 0 ? 4 : -4) : creamLinen(x, y, z, pleat * 34);
          g.set(x, y, z, col, 'fabric');
        }
      }
    }
  }

  // 2. Curved elliptical waist sash ring wrapping 360 deg around hollow waist (y = 8..9)
  for (let y = 8; y <= 9; y++) {
    for (let z = 2; z < D - 2; z++) {
      for (let x = 2; x < W - 2; x++) {
        const dOut = Math.hypot((x - cx) / 5.65, (z - cz) / 4.15);
        const dIn = Math.hypot((x - cx) / 4.05, (z - cz) / 2.65);
        if (dOut <= 1.0 && dIn >= 1.0) {
          g.set(x, y, z, rustTrim(x, y, z, y === 9 ? 8 : -4), 'fabric');
        }
      }
    }
    const ringPts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ringPts.push([
        Math.round(cx + Math.cos(a) * 4.85),
        y,
        Math.round(cz + Math.sin(a) * 3.35),
      ]);
    }
    stampPath6(g, ringPts, (x, py, z) => rustTrim(x, py, z, py === 9 ? 8 : -4));
  }

  // Sculpted 3D rear bow knot & draping sash ribbon tails on -Z back (z = 2..4, y = 2..10)
  g.set(9, 8, 3, rustTrim(9, 8, 3, -12), 'fabric');
  g.set(10, 8, 3, rustTrim(10, 8, 3, -12), 'fabric');
  g.set(9, 9, 3, rustTrim(9, 9, 3, -8), 'fabric');
  g.set(10, 9, 3, rustTrim(10, 9, 3, -8), 'fabric');
  // Bridge bow knot solidly into rear sash wall
  g.set(9, 8, 4, rustTrim(9, 8, 4, -10), 'fabric');
  g.set(10, 8, 4, rustTrim(10, 8, 4, -10), 'fabric');
  g.set(9, 9, 4, rustTrim(9, 9, 4, -6), 'fabric');
  g.set(10, 9, 4, rustTrim(10, 9, 4, -6), 'fabric');
  // Bow loops
  for (const [bx, by, bz] of [
    [7, 9, 3], [8, 9, 2], [7, 10, 2], [6, 9, 3], [7, 8, 2],
    [12, 9, 3], [11, 9, 2], [12, 10, 2], [13, 9, 3], [12, 8, 2],
  ]) {
    g.set(bx, by, bz, rustTrim(bx, by, bz, 12), 'fabric');
  }
  stampPath6(g, [[8, 9, 3], [8, 9, 2], [7, 9, 2], [7, 9, 3], [6, 9, 3]], (x, y, z) => rustTrim(x, y, z, 10));
  stampPath6(g, [[11, 9, 3], [11, 9, 2], [12, 9, 2], [12, 9, 3], [13, 9, 3]], (x, y, z) => rustTrim(x, y, z, 10));
  // Draping bow tails
  stampPath6(g, [[8, 8, 3], [8, 7, 2], [7, 5, 2], [7, 3, 3]], (x, y, z) => rustTrim(x, y, z, 4));
  stampPath6(g, [[11, 8, 3], [11, 7, 2], [12, 5, 2], [12, 3, 3]], (x, y, z) => rustTrim(x, y, z, 4));

  // 3. Curved chest bib hugging upper child chest contour (y = 9..14, +Z front arc)
  for (let y = 9; y <= 14; y++) {
    const bt = (y - 9) / 5;
    const rxOut = 5.3 - bt * 0.45;
    const rzOut = 3.95 - bt * 0.35;
    const rxIn = rxOut - 1.15;
    const rzIn = rzOut - 1.1;
    const halfWidth = 3.7 - bt * 0.65;
    for (let z = 7; z < D - 1; z++) {
      for (let x = 4; x < W - 4; x++) {
        const dx = x - cx, dz = z - cz;
        if (dz <= 1.2 || Math.abs(dx) > halfWidth) continue;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          const isEdge = y === 14 || Math.abs(dx) >= halfWidth - 0.85;
          g.set(x, y, z, isEdge ? rustTrim(x, y, z, 6) : creamLinen(x, y, z, 4), 'fabric');
        }
      }
    }
  }

  // 4. Curved +1v divided baker's utensil pocket on lower front apron (+Z, y = 3..6)
  for (let y = 3; y <= 6; y++) {
    for (let x = 6; x <= 13; x++) {
      let maxZ = -1;
      for (let z = D - 2; z >= 9; z--) {
        if (g.get(x, y, z)) { maxZ = z; break; }
      }
      if (maxZ >= 10 && maxZ + 1 < D) {
        const isTopStitch = y === 6;
        const isCenterSeam = x === 9 || x === 10;
        const col = isTopStitch
          ? rustTrim(x, y, maxZ + 1, 10)
          : creamLinen(x, y, maxZ + 1, isCenterSeam ? -14 : 10);
        g.set(x, y, maxZ + 1, col, 'fabric');
      }
    }
  }
  // Small rolled pastry cloth tucked into right pocket division (+1v organic detail, orthogonally bridged)
  g.set(11, 7, 12, rgb(0xd4944c, 4, 2, 0), 'fabric');
  g.set(12, 7, 12, rgb(0xc4823c, -6, -3, 0), 'fabric');
  g.set(11, 7, 13, rgb(0xd99b52, 8, 4, 0), 'fabric');
  g.set(12, 7, 13, rgb(0xc98942, -4, -2, 0), 'fabric');

  // 5. Sloped shoulder / cross-back straps hugging child torso contour down to rear waist sash (y = 9..15)
  for (const isLeft of [true, false]) {
    const bibX = isLeft ? 7 : 12;
    const shX = isLeft ? 6 : 13;
    const backUpperX = isLeft ? 7 : 12;
    const backMidX = isLeft ? 8 : 11;
    const sashX = isLeft ? 9 : 10;
    stampPath6(
      g,
      [
        [bibX, 14, 10],
        [shX, 15, 9],
        [shX, 14, 8],
        [shX, 14, 7],
        [shX, 13, 5],
        [backUpperX, 12, 4],
        [backMidX, 12, 3],
        [sashX, 11, 3],
        [sashX, 10, 3],
        [sashX, 9, 3],
      ],
      (x, y, z) => rustTrim(x, y, z, y >= 14 ? 8 : 2)
    );
  }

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
        let best = 0;
        outer:
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.get(sx, sy, sz);
                if (v) { best = v; break outer; }
              }
            }
          }
        }
        if (best) dst.set(x, y, z, best & 0xffffff, 'fabric');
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
  name: '童装帮厨小围裙',
  nameEn: 'Child Kitchen Helper Apron',
  category: 'garment',
  slot: 'outer',
  hostSlot: 'outer',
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
