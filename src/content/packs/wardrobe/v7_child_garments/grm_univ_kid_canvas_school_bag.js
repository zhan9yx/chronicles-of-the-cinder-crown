/**
 * @file src/content/packs/wardrobe/v7_child_garments/grm_univ_kid_canvas_school_bag.js
 * V7-PRESET-03 Slice 4: Child Canvas Satchel Bag (童装斜挎小布包).
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 * Front flap & buckles face +Z; continuous 6-connected shoulder strap loop.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_canvas_school_bag';
export const VOXEL_SIZE = 0.015625;

const SLOT = 'accessory';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'brass']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_hip_satchel', smallStrap: true });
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
  requiredBones: Object.freeze(['pelvis', 'chest']),
  bodyMask: Object.freeze(['hip_side']),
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

function canvasShade(x, y, z, isFlap) {
  const n = Math.sin(x * 0.65 + y * 0.75 + z * 0.8) * 0.5 + 0.5;
  const dark = isFlap ? 0x866d48 : 0x765f3e;
  const mid = isFlap ? 0xb49668 : 0xa18458;
  const light = isFlap ? 0xd0b484 : 0xbc9f72;
  let c = mixHex(dark, mid, clamp(0.25 + n * 0.5 + (y / 14) * 0.2, 0, 1));
  c = mixHex(c, light, clamp((y / 14) * 0.4 + n * 0.25 - 0.2, 0, 1));
  return c;
}

function hideShade(x, y, z) {
  const n = Math.sin(x * 1.1 + y * 1.2 + z * 0.9) * 0.5 + 0.5;
  return mixHex(0x452d1b, 0x734d2f, clamp(n, 0, 1));
}

function brassShade(x, y, z) {
  const n = Math.sin(x * 1.6 + y * 1.4 + z * 1.8) * 0.5 + 0.5;
  return mixHex(0x9b7528, 0xe0b857, clamp(n * 0.7 + 0.2, 0, 1));
}

function buildItemGrid() {
  const W = 20;
  const H = 26;
  const D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const setBox = (x0, x1, y0, y1, z0, z1, mat, fn) => {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          g.set(x, y, z, fn(x, y, z), mat);
        }
      }
    }
  };

  // Hollow contoured canvas satchel body grounded at y = 0 (x = 2..17, y = 0..12, z = 2..9)
  for (let y = 0; y <= 12; y++) {
    for (let z = 2; z <= 9; z++) {
      for (let x = 2; x <= 17; x++) {
        const corner = (x === 2 || x === 17) && (z === 2 || z === 9);
        if (corner && y <= 1) continue;
        // Carve hollow interior cavity (x = 4..15, y = 2..11, z = 4..7)
        if (x >= 4 && x <= 15 && y >= 2 && y <= 11 && z >= 4 && z <= 7) continue;
        g.set(x, y, z, canvasShade(x, y, z, false), 'fabric');
      }
    }
  }

  // +1-voxel folded front flap facing +Z (x = 2..17, y = 6..12, z = 9..10)
  for (let y = 6; y <= 12; y++) {
    for (let x = 2; x <= 17; x++) {
      if (y === 6 && (x === 2 || x === 17)) continue;
      g.set(x, y, 10, canvasShade(x, y, 10, true), 'fabric');
    }
  }
  // Folded top flap lid bridging back to front (y = 13, x = 3..16, z = 3..9)
  setBox(3, 16, 13, 13, 3, 9, 'fabric', (x, y, z) => canvasShade(x, y, z, true));

  // Side gusset pocket on +X side (x = 18..19, y = 1..7, z = 4..7)
  for (let y = 1; y <= 7; y++) {
    for (let z = 4; z <= 7; z++) {
      g.set(18, y, z, canvasShade(18, y, z, false), 'fabric');
      if (y <= 5) g.set(19, y, z, canvasShade(19, y, z, false), 'fabric');
    }
  }
  // Pocket flap
  setBox(18, 19, 6, 7, 4, 7, 'fabric', (x, y, z) => canvasShade(x, y, z, true));

  // Twin fur leather closure straps & brass buckles on front flap (+Z, z = 11)
  for (const sx of [5, 14]) {
    // Strap running over top lid down front flap
    for (let z = 4; z <= 10; z++) {
      g.set(sx, 13, z, hideShade(sx, 13, z), 'fur');
    }
    for (let y = 4; y <= 12; y++) {
      g.set(sx, y, 11, hideShade(sx, y, 11), 'fur');
    }
    // Lower buckle anchor tab
    setBox(sx, sx + 1, 3, 4, 10, 10, 'fur', hideShade);
    // Brass buckle frame proud at z = 11
    g.set(sx - 1, 5, 11, brassShade(sx - 1, 5, 11), 'brass');
    g.set(sx + 1, 5, 11, brassShade(sx + 1, 5, 11), 'brass');
    g.set(sx, 4, 11, brassShade(sx, 4, 11), 'brass');
    g.set(sx, 6, 11, brassShade(sx, 6, 11), 'brass');
  }

  // Brass side D-rings anchoring shoulder strap at x = 1..2 and x = 17..18, y = 10..11, z = 5..6
  setBox(1, 1, 10, 11, 5, 6, 'brass', brassShade);
  setBox(18, 18, 10, 11, 5, 6, 'brass', brassShade);

  // Continuous 6-connected arched cross-body shoulder strap loop (y = 11 -> 25 -> 11)
  // Left vertical rise (x = 1, z = 5..6)
  setBox(1, 1, 11, 21, 5, 6, 'fur', hideShade);
  // Right vertical rise (x = 18, z = 5..6)
  setBox(18, 18, 11, 21, 5, 6, 'fur', hideShade);
  // Staircase arch left shoulder (strictly 6-connected: share face on each step)
  const archSteps = [
    [1, 21], [2, 21], [2, 22], [3, 22], [3, 23], [4, 23], [4, 24],
    [5, 24], [5, 25], [6, 25], [7, 25], [8, 25], [9, 25], [10, 25],
    [11, 25], [12, 25], [13, 25], [14, 25], [14, 24], [15, 24],
    [15, 23], [16, 23], [16, 22], [17, 22], [17, 21], [18, 21],
  ];
  for (const [ax, ay] of archSteps) {
    g.set(ax, ay, 5, hideShade(ax, ay, 5), 'fur');
    g.set(ax, ay, 6, hideShade(ax, ay, 6), 'fur');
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
      const sc = (mk === 'brass' ? 4 : mk === 'fur' ? 2 : 1) + oy;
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
  name: '童装斜挎小布包',
  nameEn: 'Child Canvas Satchel Bag',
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
