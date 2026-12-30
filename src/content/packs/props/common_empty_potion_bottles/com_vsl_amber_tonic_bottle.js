import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_amber_tonic_bottle';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const subKind = 'bottle';
export const displayNameEn = 'Amber Glass Corked Tonic Bottle';
export const displayNameZh = '琥珀玻璃软木药瓶';
export const DEFAULT_RECIPE = 'herbal_stamina_brew';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glass', 'endgrain', 'glaze']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'bottle',
    capacity_ml: 300,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.59375,
    min: Object.freeze([-0.125, 0.03125, -0.125]),
    max: Object.freeze([0.125, 0.59375, 0.125]),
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

const AMBER_MID = [0xb96a22, 0xc97b2c, 0xa85b1c, 0x9b5018];
const AMBER_LIGHT = [0xe4a24d, 0xf0b564, 0xd8923d];
const AMBER_DEEP = [0x6e3610, 0x5c2b0b];
const WAX_TONES = [0x9e2b25, 0x87211d, 0xb53a32, 0x6f1a17];
const CORK_TONES = [0xcfa56f, 0xbd905a, 0xa67944, 0x7c542b];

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
  const W = 16, H = 22, D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 7.5, cz = 7.5;

  // Warm amber apothecary tonic bottle with beveled shoulders & molded side ribs (y=0..18)
  for (let y = 0; y <= 18; y += 1) {
    let rOut, rIn;
    if (y === 0) {
      rOut = 5.1; rIn = 0;
    } else if (y <= 11) {
      rOut = 5.45; rIn = 3.65;
    } else if (y <= 14) {
      // Beveled sloped shoulder
      const t = (y - 11) / 3;
      rOut = 5.45 * (1 - t) + 2.85 * t;
      rIn = Math.max(1.4, rOut - 1.5);
    } else if (y <= 17) {
      rOut = 2.75; rIn = 1.4;
    } else {
      rOut = 3.45; rIn = 1.4; // rolled rim
    }

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Proud +1-voxel vertical molded side ribs on body (y=2..10)
        const isRib = y >= 2 && y <= 10 && (Math.abs(Math.sin(ang * 4)) > 0.92);
        const effOut = isRib ? rOut + 0.95 : rOut;
        if (r > effOut || r < rIn) continue;

        const n = hash3(x, y, z);
        const spec = Math.cos(ang - 0.8) > 0.65 || isRib;
        let hex;
        if (y === 0) hex = mixHex(AMBER_DEEP[0], AMBER_MID[3], n * 0.4);
        else if (spec) hex = mixHex(AMBER_LIGHT[(x + y) % 3], AMBER_MID[1], n * 0.35);
        else hex = mixHex(AMBER_MID[(x + y + z) % 4], AMBER_DEEP[1], (1 - y / 18) * 0.25 + n * 0.28);
        g.set(x, y, z, hex, 'glass');
      }
    }
  }

  // Glazed crimson wax collar rim & drip beads around neck/lip (y=16..19)
  for (let y = 16; y <= 19; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        const isDrip = y === 16 && ((x === 4 && z === 7) || (x === 11 && z === 8) || (x === 7 && z === 11));
        if (isDrip || (y >= 17 && y <= 18 && r >= 2.6 && r <= 3.75) || (y === 19 && r >= 1.5 && r <= 3.55)) {
          const n = hash3(x, y + 5, z);
          g.set(x, y, z, mixHex(WAX_TONES[(x + y + z) % 4], WAX_TONES[0], n * 0.35), 'glaze');
        }
      }
    }
  }

  // Seated endgrain cork stopper protruding through wax collar (y=18..21)
  for (let y = 18; y <= 21; y += 1) {
    const rad = y === 18 ? 1.45 : y === 19 ? 1.7 : y === 20 ? 1.95 : 1.65;
    for (let z = 5; z <= 10; z += 1) {
      for (let x = 5; x <= 10; x += 1) {
        if (Math.hypot(x - cx, z - cz) > rad) continue;
        const n = hash3(x, y + 13, z);
        g.set(x, y, z, mixHex(CORK_TONES[(x + y) % 3], CORK_TONES[3], n * 0.45), 'endgrain');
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
