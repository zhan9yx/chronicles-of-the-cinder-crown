import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_twin_bulb_reagent_flask';
export const DISPLAY_NAME_EN = 'Twin-Bulb Alchemy Reagent Flask';
export const DISPLAY_NAME_ZH = '双球炼金试剂瓶';
export const CATEGORY = 'vessel';
export const VOXEL_SIZE = 0.03125;
export const DEFAULT_RECIPE = 'distilled_spring_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glass', 'brass', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'twin_flask',
    capacity_ml: 220,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 23 * VOXEL_SIZE,
    min: Object.freeze([-4 * VOXEL_SIZE, 2 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
    max: Object.freeze([4 * VOXEL_SIZE, 21 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['shelf_slot', 'table_top']),
    tags: Object.freeze(['common_everyday', 'vessel', 'dry_shell', 'alchemy', 'twin_bulb']),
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
  const W = 19, H = 28, D = 19;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 9, cz = 9;

  // Figure-eight twin-bulb clear glass flask (hollow lower & upper bulbs connected through pinched waist)
  for (let y = 0; y <= 23; y++) {
    let rOut = 3.0;
    if (y === 0) rOut = 5.4;
    else if (y === 1) rOut = 4.9;
    else if (y >= 2 && y <= 10) {
      const dy = (y - 6.0) / 4.8;
      rOut = 3.0 + Math.sqrt(Math.max(0, 1 - dy * dy)) * 3.6;
    } else if (y === 11 || y === 12) {
      rOut = 2.9;
    } else if (y >= 13 && y <= 19) {
      const dy = (y - 16.4) / 3.8;
      rOut = 2.5 + Math.sqrt(Math.max(0, 1 - dy * dy)) * 2.6;
    } else if (y === 20) {
      rOut = 3.6;
    } else if (y === 21) {
      rOut = 2.9;
    } else if (y === 22) {
      rOut = 2.6;
    } else if (y === 23) {
      rOut = 3.3;
    }

    const rIn = y <= 1 ? -1 : Math.max(1.3, rOut - 1.5);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rOut && (rIn < 0 || d >= rIn)) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          const sheen = y > 13 ? 12 : (y <= 1 ? -12 : 0);
          g.set(x, y, z, shadeHex(0xa8d4e0, j + sheen), 'glass');
        }
      }
    }
  }

  // +1-voxel proud brass support collar around pinched waist (y = 11..13)
  for (let y = 11; y <= 13; y++) {
    const crOut = y === 12 ? 4.4 : 4.0;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= crOut && d >= 2.6) {
          const j = (hash3(x, y, z) - 0.5) * 14;
          const rivet = (y === 12 && (x === cx || z === cz) && d >= 3.4) ? 14 : 0;
          g.set(x, y, z, shadeHex(y === 12 ? 0xdfb150 : 0xb5862e, j + rivet), 'brass');
        }
      }
    }
  }

  // Endgrain cork seated in upper neck (y = 22..26), lower & upper chambers remain hollow air
  for (let y = 22; y <= 26; y++) {
    const cr = y === 22 ? 1.8 : (y === 23 ? 2.1 : (y === 24 ? 2.3 : (y === 25 ? 2.3 : 1.8)));
    for (let z = cz - 3; z <= cz + 3; z++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        if (Math.hypot(x - cx, z - cz) <= cr) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          g.set(x, y, z, shadeHex(0xc49866, j + (y === 26 ? 12 : 0)), 'endgrain');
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
