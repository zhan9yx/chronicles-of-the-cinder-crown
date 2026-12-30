import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_clear_round_potion_flask';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const subKind = 'round_flask';
export const displayNameEn = 'Clear Glass Round Potion Flask';
export const displayNameZh = '透明圆腹药水瓶';
export const DEFAULT_RECIPE = 'red_healing_tonic';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glass', 'endgrain', 'thatch']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'round_flask',
    capacity_ml: 250,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.5625,
    min: Object.freeze([-0.15625, 0.0625, -0.15625]),
    max: Object.freeze([0.15625, 0.5625, 0.15625]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: Object.freeze(['vessel', 'common_everyday', subKind, 'dry_shell']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  subKind,
  displayNameEn,
  displayNameZh,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  materialKeys: MATERIAL_KEYS,
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

const GLASS_BASE = [0xd4e8ef, 0xc6dfe9, 0xbad6e2, 0xe1f0f5];
const GLASS_EDGE = [0x8fb5c7, 0x7ea5b8, 0xa2c4d4];
const CORK_TONES = [0xcfa46e, 0xc0925c, 0xb0804b, 0x9c6d3e, 0x7b522c];
const TWINE_TONES = [0xc7a974, 0xb5955d, 0x9d7e4a, 0x85683a];

function downsampleLod1(src, nextVoxelSize) {
  const dx = Math.max(1, Math.ceil(src.dimX / 2));
  const dy = Math.max(1, Math.ceil(src.dimY / 2));
  const dz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dx, dy, dz, nextVoxelSize);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let bestCount = 0, bestCell = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy += 1) for (let oz = 0; oz < 2; oz += 1) for (let ox = 0; ox < 2; ox += 1) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
          const cell = src.get(sx, sy, sz);
          if (!cell) continue;
          const c = (counts.get(cell) || 0) + 1;
          counts.set(cell, c);
          if (c > bestCount) { bestCount = c; bestCell = cell; }
        }
        if (bestCell) {
          const matId = (bestCell >>> 24) & 0xff;
          dst.set(x, y, z, bestCell & 0xffffff, src.materialKeys[matId - 1] || MATERIAL_KEYS[0]);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildGrid() {
  const W = 18, H = 22, D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 8.5, cz = 8.5;

  // Hollow spherical round-bottom clear glass flask with concave punt (y=0..18)
  for (let y = 0; y <= 18; y += 1) {
    let rOut = 0;
    let rIn = 0;
    if (y === 0) {
      rOut = 4.3; rIn = 2.0; // concave punt foot ring
    } else if (y === 1) {
      rOut = 5.4; rIn = 1.2; // punt push-up apex
    } else if (y <= 11) {
      const ny = (y - 6.8) / 5.7;
      rOut = Math.sqrt(Math.max(0.08, 1 - ny * ny)) * 6.6 + 0.55;
      rIn = Math.max(1.2, rOut - 1.5);
    } else if (y === 12) {
      // Smooth rounded shoulder bridging sphere firmly into slender neck
      rOut = 4.25;
      rIn = 1.35;
    } else if (y <= 16) {
      // Slender neck
      rOut = 2.65;
      rIn = 1.35;
    } else {
      // +1-voxel proud rolled pouring lip (y=17..18)
      rOut = y === 17 ? 3.55 : 3.4;
      rIn = 1.35;
    }

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const ang = Math.atan2(dz, dx);
        const n = hash3(x, y, z);
        const spec = Math.cos(ang - 0.9) > 0.65 || Math.cos(ang + 2.3) > 0.85;
        let hex;
        if (y <= 1 || y >= 17) {
          hex = mixHex(GLASS_EDGE[(x + y + z) % GLASS_EDGE.length], GLASS_BASE[0], n * 0.45);
        } else if (spec) {
          hex = mixHex(GLASS_BASE[3], GLASS_BASE[0], n * 0.4);
        } else {
          hex = mixHex(GLASS_BASE[(x + y * 2) % 3], GLASS_EDGE[1], (1 - y / 18) * 0.3 + n * 0.25);
        }
        g.set(x, y, z, hex, 'glass');
      }
    }
  }

  // Solid concave punt floor closing the bottom center at y=1..2
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      if (Math.hypot(x - cx, z - cz) <= 2.3) {
        const n = hash3(x, 1, z);
        g.set(x, 1, z, mixHex(GLASS_EDGE[0], GLASS_EDGE[2], n), 'glass');
      }
    }
  }

  // Braided thatch neck twine wrapping proudly around neck (y=13..15), overlapping neck wall (rIn=1.35..rOut=2.65)
  for (let y = 13; y <= 15; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        const isKnot = x >= 10 && x <= 12 && y === 14 && z >= 8 && z <= 10;
        if ((r >= 2.15 && r <= 3.65 && (y === 13 || y === 15)) || isKnot) {
          const n = hash3(x, y + 3, z);
          const hex = mixHex(TWINE_TONES[(x + y + z) % TWINE_TONES.length], TWINE_TONES[0], n * 0.45);
          g.set(x, y, z, hex, 'thatch');
        }
      }
    }
  }
  // Small hanging twine tail tag on +X side anchored to y=13 ring
  g.set(11, 13, 9, TWINE_TONES[1], 'thatch');
  g.set(11, 12, 9, TWINE_TONES[2], 'thatch');
  g.set(12, 12, 9, TWINE_TONES[1], 'thatch');

  // Tapered endgrain cork stopper seated firmly in upper neck (y=16..20), overlapping neck rim at y=17..18
  for (let y = 16; y <= 20; y += 1) {
    const rad = y === 16 ? 1.55 : y === 17 ? 1.95 : y === 18 ? 2.15 : y === 19 ? 2.35 : 1.9;
    for (let z = 5; z <= 12; z += 1) {
      for (let x = 5; x <= 12; x += 1) {
        if (Math.hypot(x - cx, z - cz) > rad) continue;
        const n = hash3(x, y + 11, z);
        const hex = n < 0.2 ? CORK_TONES[4] : mixHex(CORK_TONES[(x + y) % 3], CORK_TONES[3], n * 0.5);
        g.set(x, y, z, hex, 'endgrain');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});
export const ENTRIES = Object.freeze([entry]);
export default entry;
