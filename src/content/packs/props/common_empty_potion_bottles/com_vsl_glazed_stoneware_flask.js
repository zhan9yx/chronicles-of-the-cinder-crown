import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_glazed_stoneware_flask';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const subKind = 'flask';
export const displayNameEn = 'Speckled Stoneware Potion Flask';
export const displayNameZh = '釉面粗陶药水壶';
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glaze', 'tile', 'fabric', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'flask',
    capacity_ml: 350,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.5625,
    min: Object.freeze([-0.15625, 0.03125, -0.15625]),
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

const STONE_RAW = [0x9c8b78, 0x8d7b68, 0x7d6c5a, 0x6c5c4b];
const GLAZE_OAT = [0xd4c8b2, 0xc7b9a1, 0xb5a48a, 0x876747];
const CORD_TONES = [0x6e4f37, 0x5c412d, 0x826045];
const CORK_TONES = [0xc9a06b, 0xb58b56, 0x9b713f, 0x755129];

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
  const cx = 9.5, cz = 8.5;

  // Slightly flattened oval stoneware flask (rx > rz) with raw tile lower half & speckled oatmeal glaze upper half
  for (let y = 0; y <= 18; y += 1) {
    let rxOut, rzOut, rxIn, rzIn;
    if (y === 0) {
      rxOut = 5.2; rzOut = 4.2; rxIn = 0; rzIn = 0;
    } else if (y <= 12) {
      const t = y / 12;
      const swell = Math.sin(t * Math.PI * 0.88) * 1.4;
      rxOut = 5.6 + swell; rzOut = 4.5 + swell * 0.85;
      rxIn = rxOut - 1.5; rzIn = rzOut - 1.4;
    } else if (y <= 15) {
      const t = (y - 12) / 3;
      rxOut = 6.0 * (1 - t) + 2.8 * t;
      rzOut = 4.9 * (1 - t) + 2.7 * t;
      rxIn = Math.max(1.3, rxOut - 1.4);
      rzIn = Math.max(1.3, rzOut - 1.4);
    } else {
      rxOut = y === 17 ? 3.5 : y === 18 ? 3.35 : 2.75;
      rzOut = rxOut;
      rxIn = 1.35; rzIn = 1.35;
    }

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx, dz = z - cz;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = (rxIn > 0 && rzIn > 0) ? Math.hypot(dx / rxIn, dz / rzIn) : 2.0;
        if (dOut > 1.0 || dIn < 1.0) continue;
        const n = hash3(x, y, z);
        const isGlazed = y >= 7 || (y === 6 && n > 0.45);
        if (isGlazed) {
          const speck = n > 0.82 ? GLAZE_OAT[3] : mixHex(GLAZE_OAT[(x + y + z) % 3], GLAZE_OAT[2], n * 0.4);
          g.set(x, y, z, speck, 'glaze');
        } else {
          g.set(x, y, z, mixHex(STONE_RAW[(x + y) % 3], STONE_RAW[3], n * 0.45), 'tile');
        }
      }
    }
  }

  // Twin shoulder lug loops with fabric suspension cord
  for (const s of [-1, 1]) {
    const lx = s < 0 ? 3 : 16;
    g.set(lx, 13, 8, GLAZE_OAT[1], 'glaze');
    g.set(lx - s, 13, 8, GLAZE_OAT[0], 'glaze');
    g.set(lx, 12, 8, GLAZE_OAT[2], 'glaze');
    g.set(lx, 11, 8, GLAZE_OAT[1], 'glaze');
    g.set(lx - s, 11, 8, GLAZE_OAT[3], 'glaze');
    // Fabric cord wrapping across front & back shoulder from lug to lug
    g.set(lx, 12, 9, CORD_TONES[0], 'fabric');
    g.set(lx, 12, 7, CORD_TONES[1], 'fabric');
  }
  for (let x = 3; x <= 16; x += 1) {
    const czC = Math.round(8.5 + Math.sin(((x - 3) / 13) * Math.PI) * 3.8);
    if (czC >= 0 && czC < D) g.set(x, 12, czC, CORD_TONES[x % 3], 'fabric');
  }

  // Endgrain stopper seated in neck (y=17..20)
  for (let y = 17; y <= 20; y += 1) {
    const rad = y === 17 ? 1.4 : y === 18 ? 1.65 : y === 19 ? 1.95 : 1.7;
    for (let z = 6; z <= 11; z += 1) {
      for (let x = 7; x <= 12; x += 1) {
        if (Math.hypot(x - cx, z - cz) > rad) continue;
        const n = hash3(x, y + 7, z);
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
