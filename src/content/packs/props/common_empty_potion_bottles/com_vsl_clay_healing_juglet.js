import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_clay_healing_juglet';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const subKind = 'juglet';
export const displayNameEn = 'Unglazed Clay Corked Potion Juglet';
export const displayNameZh = '素陶软木药罐';
export const DEFAULT_RECIPE = 'bitter_root_remedy';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['tile', 'glaze', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'juglet',
    capacity_ml: 280,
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

const CLAY_LIGHT = [0xc97b54, 0xd1865f, 0xbc6f49];
const CLAY_MID = [0xa85d3b, 0x995232, 0xb26643];
const CLAY_DARK = [0x783d23, 0x69341d];
const GLAZE_DIP = [0x3d5c5a, 0x4c6f6c, 0x2f4a48, 0x5d827e];
const CORK_TONES = [0xd1a976, 0xbe935e, 0xa87d48, 0x7d582e];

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
  const W = 20, H = 22, D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 8.5, cz = 8.5;

  // Unglazed rustic terracotta juglet with stepped foot ring & glazed lip dip (y=0..18)
  for (let y = 0; y <= 18; y += 1) {
    let rOut, rIn;
    if (y === 0) {
      rOut = 4.65; rIn = 2.4; // foot ring
    } else if (y === 1) {
      rOut = 4.25; rIn = 0; // solid floor slab above foot ring
    } else if (y <= 11) {
      const t = (y - 1) / 10;
      rOut = 4.4 + Math.sin(t * Math.PI * 0.92) * 2.1;
      rIn = Math.max(1.5, rOut - 1.45);
    } else if (y <= 15) {
      const t = (y - 11) / 4;
      rOut = 5.1 * (1 - t) + 2.7 * t;
      rIn = Math.max(1.4, rOut - 1.35);
    } else {
      rOut = y === 17 ? 3.55 : y === 18 ? 3.4 : 2.7; // rolled neck rim
      rIn = 1.4;
    }

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const n = hash3(x, y, z);
        const isGlazeDip = y >= 15 || (y === 14 && n > 0.45);
        if (isGlazeDip) {
          g.set(x, y, z, mixHex(GLAZE_DIP[(x + y + z) % 4], GLAZE_DIP[3], n * 0.35), 'glaze');
        } else {
          const band = Math.sin(y * 1.1) > 0.4;
          const hex = band
            ? mixHex(CLAY_LIGHT[(x + z) % 3], CLAY_MID[0], n * 0.45)
            : mixHex(CLAY_MID[(x + y + z) % 3], CLAY_DARK[0], (1 - y / 18) * 0.28 + n * 0.3);
          g.set(x, y, z, hex, 'tile');
        }
      }
    }
  }

  // Curved rustic terracotta loop handle anchored between upper shoulder (y=11) and neck (y=16) on +X side
  const handlePts = [
    [13, 16, 8], [14, 16, 8], [15, 16, 8], [15, 15, 8], [16, 15, 8], [16, 14, 8],
    [16, 13, 8], [16, 12, 8], [16, 11, 8], [15, 11, 8], [14, 11, 8], [13, 11, 8],
  ];
  for (const [hx, hy, hz] of handlePts) {
    for (const dz of [0, 1]) {
      const n = hash3(hx, hy, hz + dz);
      const isGlazed = hy >= 15;
      g.set(hx, hy, hz + dz, isGlazed ? GLAZE_DIP[1] : mixHex(CLAY_LIGHT[0], CLAY_DARK[0], n * 0.5), isGlazed ? 'glaze' : 'tile');
    }
  }
  // Connect top of handle solidly into neck
  g.set(12, 16, 8, GLAZE_DIP[0], 'glaze');
  g.set(12, 16, 9, GLAZE_DIP[2], 'glaze');

  // Tapered endgrain cork stopper (y=17..20)
  for (let y = 17; y <= 20; y += 1) {
    const rad = y === 17 ? 1.4 : y === 18 ? 1.65 : y === 19 ? 1.95 : 1.65;
    for (let z = 6; z <= 11; z += 1) {
      for (let x = 6; x <= 11; x += 1) {
        if (Math.hypot(x - cx, z - cz) > rad) continue;
        const n = hash3(x, y + 9, z);
        g.set(x, y, z, mixHex(CORK_TONES[(x + y) % 3], CORK_TONES[3], n * 0.4), 'endgrain');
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
