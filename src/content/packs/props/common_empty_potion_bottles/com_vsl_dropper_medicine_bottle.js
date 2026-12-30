import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_dropper_medicine_bottle';
export const DISPLAY_NAME_EN = 'Pinch-Neck Dropper Medicine Bottle';
export const DISPLAY_NAME_ZH = '细颈滴管药瓶';
export const CATEGORY = 'vessel';
export const VOXEL_SIZE = 0.03125;
export const DEFAULT_RECIPE = 'eye_wash_infusion';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glass', 'fur', 'brass']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'dropper_bottle',
    capacity_ml: 80,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 15 * VOXEL_SIZE,
    min: Object.freeze([-3 * VOXEL_SIZE, 2 * VOXEL_SIZE, -3 * VOXEL_SIZE]),
    max: Object.freeze([3 * VOXEL_SIZE, 11 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['shelf_slot', 'table_top']),
    tags: Object.freeze(['common_everyday', 'vessel', 'dry_shell', 'medicine', 'dropper_bottle']),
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
  const W = 15, H = 24, D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 7, cz = 7;

  // Compact pinch-neck cobalt-amber glass bottle with flared base ring (y = 0..15), hollow dry cavity
  for (let y = 0; y <= 15; y++) {
    let rOut = 4.6;
    if (y === 0) rOut = 5.4;
    else if (y === 1) rOut = 4.9;
    else if (y >= 2 && y <= 8) rOut = 4.8;
    else if (y === 9) rOut = 4.5;
    else if (y === 10) rOut = 3.7;
    else if (y === 11) rOut = 2.6;
    else if (y === 12 || y === 13) rOut = 2.1;
    else if (y === 14) rOut = 2.6;
    else if (y === 15) rOut = 3.4;

    const rIn = y <= 1 ? -1 : Math.max(1.0, rOut - 1.5);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rOut && (rIn < 0 || d >= rIn)) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          // Deep cobalt lower belly shifting smoothly to warm amber shoulder/neck
          const base = y <= 7 ? 0x3b608c : (y <= 10 ? 0x5c6e7a : 0xb58644);
          g.set(x, y, z, shadeHex(base, j + (y - 6) * 1.4), 'glass');
        }
      }
    }
  }

  // Pipette cap brass collar band (y = 14..16)
  for (let y = 14; y <= 16; y++) {
    const cr = y === 15 ? 3.9 : 3.5;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= cr && d >= 2.2) {
          const j = (hash3(x, y, z) - 0.5) * 14;
          const knurl = (y === 15 && ((x + z) % 2 === 0)) ? 12 : -4;
          g.set(x, y, z, shadeHex(0xc99c42, j + knurl), 'brass');
        }
      }
    }
  }

  // Sculpted matte fur/rubber squeeze bulb seated cleanly atop pipette cap (y = 16..22)
  for (let y = 16; y <= 22; y++) {
    let br = 2.0;
    if (y === 16) br = 2.0;
    else if (y === 17) br = 2.3;
    else if (y === 18) br = 2.7;
    else if (y === 19) br = 2.8;
    else if (y === 20) br = 2.5;
    else if (y === 21) br = 1.9;
    else if (y === 22) br = 1.1;

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        if (Math.hypot(x - cx, z - cz) <= br) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          g.set(x, y, z, shadeHex(0x4b3b36, j + (y - 18) * 3.0), 'fur');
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
