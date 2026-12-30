import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_wicker_wrapped_canteen';
export const DISPLAY_NAME_EN = 'Wicker-Wrapped Glass Hip Flask';
export const DISPLAY_NAME_ZH = '柳编护套扁酒瓶';
export const CATEGORY = 'vessel';
export const VOXEL_SIZE = 0.03125;
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glass', 'thatch', 'fabric', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'flat_flask',
    capacity_ml: 400,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 19 * VOXEL_SIZE,
    min: Object.freeze([-5 * VOXEL_SIZE, 2 * VOXEL_SIZE, -2 * VOXEL_SIZE]),
    max: Object.freeze([5 * VOXEL_SIZE, 16 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['belt_slot', 'table_top']),
    tags: Object.freeze(['common_everyday', 'vessel', 'dry_shell', 'wicker', 'canteen', 'hip_flask']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  defaultRecipe: DEFAULT_RECIPE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  fluidContainers,
});

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  return (Math.imul(n, 1274126177) >>> 0) / 4294967295;
}
function shadeHex(hex, delta) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(delta), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(delta), 0, 255);
  const b = clamp((hex & 255) + Math.round(delta), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function buildGrid() {
  const W = 23, H = 24, D = 17;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 11, cz = 8;

  // Inner oval flattened glass hip flask (y = 1..19), hollow interior chamber
  for (let y = 1; y <= 19; y++) {
    let rx = 7.4, rz = 4.2;
    if (y === 1) { rx = 5.4; rz = 3.2; }
    else if (y === 2) { rx = 6.6; rz = 3.8; }
    else if (y >= 3 && y <= 11) { rx = 7.5; rz = 4.2; }
    else if (y === 12) { rx = 7.1; rz = 4.0; }
    else if (y === 13) { rx = 6.2; rz = 3.6; }
    else if (y === 14) { rx = 4.8; rz = 3.0; }
    else if (y === 15) { rx = 3.3; rz = 2.6; }
    else if (y >= 16 && y <= 17) { rx = 2.5; rz = 2.4; }
    else if (y === 18) { rx = 2.6; rz = 2.5; }
    else if (y === 19) { rx = 3.3; rz = 3.1; }

    const rxIn = y <= 1 ? -1 : Math.max(1.2, rx - 1.5);
    const rzIn = y <= 1 ? -1 : Math.max(1.1, rz - 1.4);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dOut = Math.hypot((x - cx) / rx, (z - cz) / rz);
        const dIn = rxIn < 0 ? 2 : Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        if (dOut <= 1.0 && dIn >= 0.92) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          const tint = y >= 15 ? 0x9cd2c8 : 0x7cb9b0;
          g.set(x, y, z, shadeHex(tint, j + (y - 10) * 1.4), 'glass');
        }
      }
    }
  }

  // Woven thatch wicker basket sleeve on lower 65% (y = 0..11), +1-voxel proud weave relief
  for (let y = 0; y <= 11; y++) {
    let rx = 8.4, rz = 5.2;
    if (y === 0) { rx = 6.4; rz = 4.2; }
    else if (y === 1) { rx = 7.6; rz = 4.8; }
    else if (y === 2) { rx = 8.3; rz = 5.2; }
    else if (y === 11) { rx = 8.8; rz = 5.6; }

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx, dz = z - cz;
        const angle = Math.atan2(dz, dx);
        const weave = ((Math.round((angle + Math.PI) * 3.2) + y) % 2 === 0) ? 0.45 : -0.35;
        const localRx = y === 0 ? rx : rx + weave;
        const localRz = y === 0 ? rz : rz + weave * 0.6;
        const dOut = Math.hypot(dx / localRx, dz / localRz);
        const dIn = y === 0 ? 2 : Math.hypot(dx / (rx - 1.4), dz / (rz - 1.3));
        if (dOut <= 1.0 && dIn >= 0.90) {
          const j = (hash3(x, y, z) - 0.5) * 20;
          const isRim = y === 11 || y === 0;
          const base = isRim ? 0xb88b4e : (weave > 0 ? 0xcfa465 : 0x9b703a);
          g.set(x, y, z, shadeHex(base, j), 'thatch');
        }
      }
    }
  }

  // Woven fabric shoulder strap loops rising symmetrically from wicker rim sides up to strap anchors
  for (const side of [-1, 1]) {
    const sx = cx + side * 8;
    for (let y = 10; y <= 16; y++) {
      const flare = y >= 13 ? side : 0;
      const px = sx + (y === 16 ? 0 : flare);
      const j = (hash3(px, y, cz) - 0.5) * 14;
      g.set(px, y, cz, shadeHex(0x6e5c48, j), 'fabric');
      g.set(px, y, cz - 1, shadeHex(0x5d4c3b, j - 6), 'fabric');
      if (y === 11 || y === 12) {
        g.set(cx + side * 7, y, cz, shadeHex(0x6e5c48, j + 4), 'fabric');
      }
    }
    // Strap collar tab connecting back to shoulder neck base
    for (let x = Math.min(cx + side * 4, cx + side * 8); x <= Math.max(cx + side * 4, cx + side * 8); x++) {
      g.set(x, 16, cz, shadeHex(0x786550, (hash3(x, 16, cz) - 0.5) * 14), 'fabric');
    }
  }

  // Endgrain cork stopper seated in neck (y = 18..22)
  for (let y = 18; y <= 22; y++) {
    const cr = y === 18 ? 1.8 : (y === 19 ? 2.1 : (y === 20 ? 2.3 : (y === 21 ? 2.2 : 1.7)));
    for (let z = cz - 3; z <= cz + 3; z++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        if (Math.hypot(x - cx, z - cz) <= cr) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          g.set(x, y, z, shadeHex(0xc29563, j + (y === 22 ? 12 : 0)), 'endgrain');
        }
      }
    }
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
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) { best = v; break outer; }
              }
            }
          }
        }
        if (best) {
          const matId = (best >>> 24) & 0xff;
          dst.set(x, y, z, best & 0xffffff, dst.materialKeys[matId - 1] || dst.materialKeys[0]);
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
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  id: ITEM_ID,
  displayNameEn: DISPLAY_NAME_EN,
  displayNameZh: DISPLAY_NAME_ZH,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  defaultRecipe: DEFAULT_RECIPE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  fluidContainers,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
