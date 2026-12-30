import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_green_apothecary_vial';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const subKind = 'slender_vial';
export const displayNameEn = 'Green-Tinted Apothecary Vial';
export const displayNameZh = '青绿药剂小瓶';
export const DEFAULT_RECIPE = 'citrus_mint_infusion';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glass', 'endgrain', 'fabric']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'slender_vial',
    capacity_ml: 120,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.65625,
    min: Object.freeze([-0.09375, 0.03125, -0.09375]),
    max: Object.freeze([0.09375, 0.65625, 0.09375]),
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

const GREEN_MID = [0x4f9d79, 0x3e8867, 0x5eaf8a, 0x2f7456];
const GREEN_LIGHT = [0x8cd0ad, 0xa2dcbf, 0x77c29c];
const GREEN_DEEP = [0x1f523b, 0x266248];
const CORK_TONES = [0xd4ae7b, 0xc29864, 0xac824e, 0x8d673b, 0x6b4b28];
const PAPER_TONES = [0xe8dec3, 0xdccfae, 0xcfc09c, 0x998765];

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
  const W = 14, H = 24, D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 6.5, cz = 6.5;

  // Tall slender green-tinted apothecary vial (y=0..20)
  for (let y = 0; y <= 20; y += 1) {
    let rOut, rIn;
    if (y === 0) {
      rOut = 4.1; rIn = 0; // solid thick base
    } else if (y <= 14) {
      rOut = 4.35;
      rIn = 2.75; // hollow cylindrical chamber
    } else if (y === 15) {
      rOut = 3.8; rIn = 2.1; // stepped shoulder collar
    } else if (y === 16) {
      rOut = 3.1; rIn = 1.6;
    } else if (y <= 18) {
      rOut = 2.55; rIn = 1.3; // narrow neck
    } else {
      rOut = y === 19 ? 3.35 : 3.2; // +1-voxel rolled lip
      rIn = 1.3;
    }

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const ang = Math.atan2(dz, dx);
        const n = hash3(x, y, z);
        const highlight = Math.cos(ang - 0.7) > 0.68 || Math.cos(ang + 2.4) > 0.85;
        let hex;
        if (y === 0 || y >= 19) hex = mixHex(GREEN_DEEP[(x + z) % 2], GREEN_MID[1], n * 0.4);
        else if (highlight) hex = mixHex(GREEN_LIGHT[(x + y) % 3], GREEN_MID[0], n * 0.35);
        else hex = mixHex(GREEN_MID[(x + y + z) % 4], GREEN_DEEP[0], (1 - y / 20) * 0.25 + n * 0.25);
        g.set(x, y, z, hex, 'glass');
      }
    }
  }

  // Proud +1-voxel apothecary paper label band wrapped around midsection (y=5..11)
  for (let y = 5; y <= 11; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r < 4.1 || r > 5.25) continue;
        // Slight front/back overlap seam leaving back glass slit visible
        if (dz < -3.2 && Math.abs(dx) < 1.4) continue;
        const n = hash3(x, y + 7, z);
        const isBorder = y === 5 || y === 11;
        const isInk = !isBorder && (y === 8 || y === 7) && dz > 3.5 && Math.abs(dx) < 2.2;
        const hex = isBorder || isInk ? PAPER_TONES[3] : mixHex(PAPER_TONES[(x + y) % 3], PAPER_TONES[2], n * 0.35);
        g.set(x, y, z, hex, 'fabric');
      }
    }
  }

  // Seated tapered endgrain cork stopper (y=19..22)
  for (let y = 19; y <= 22; y += 1) {
    const rad = y === 19 ? 1.4 : y === 20 ? 1.65 : y === 21 ? 1.95 : 1.7;
    for (let z = 4; z <= 9; z += 1) {
      for (let x = 4; x <= 9; x += 1) {
        if (Math.hypot(x - cx, z - cz) > rad) continue;
        const n = hash3(x, y + 19, z);
        const hex = n < 0.18 ? CORK_TONES[4] : mixHex(CORK_TONES[(x + y) % 3], CORK_TONES[3], n * 0.45);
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
