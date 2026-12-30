import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_terracotta_ointment_pot';
export const DISPLAY_NAME_EN = 'Corked Terracotta Ointment Pot';
export const DISPLAY_NAME_ZH = '赤陶软木油膏小罐';
export const CATEGORY = 'vessel';
export const VOXEL_SIZE = 0.03125;
export const DEFAULT_RECIPE = 'beeswax_balm';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['tile', 'glaze', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'pot',
    capacity_ml: 150,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 14 * VOXEL_SIZE,
    min: Object.freeze([-4 * VOXEL_SIZE, 2 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
    max: Object.freeze([4 * VOXEL_SIZE, 13 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['shelf_slot', 'table_top']),
    tags: Object.freeze(['common_everyday', 'vessel', 'dry_shell', 'terracotta', 'ointment_pot']),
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
  const W = 19, H = 19, D = 19;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 9, cz = 9;

  for (let y = 0; y <= 13; y++) {
    let rOut = 5.4;
    if (y === 0) rOut = 5.0;
    else if (y === 1) rOut = 5.6;
    else if (y >= 2 && y <= 4) rOut = 6.2 + (y - 2) * 0.4;
    else if (y >= 5 && y <= 8) rOut = 7.0;
    else if (y === 9) rOut = 6.6;
    else if (y === 10) rOut = 5.8;
    else if (y === 11) rOut = 4.9;
    else if (y === 12) rOut = 4.6;
    else if (y === 13) rOut = 5.5;

    const rIn = y <= 1 ? -1 : (y <= 3 ? 3.5 : (y <= 9 ? 4.4 : 3.2));

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx, dz = z - cz;
        const d = Math.hypot(dx, dz);
        const isBand = (y === 5 || y === 6 || y === 7);
        const localROut = isBand ? rOut + (y === 6 ? 0.5 : 0.35) : rOut;

        if (d <= localROut && (rIn < 0 || d >= rIn)) {
          const jitter = (hash3(x, y, z) - 0.5) * 18;
          if (y >= 11) {
            // Glazed cream-ochre rim collar
            const drip = (y === 11 && hash3(x, 0, z) > 0.45);
            if (y >= 12 || drip) {
              const base = y === 13 ? 0xe5d3b0 : 0xcfa978;
              g.set(x, y, z, shadeHex(base, jitter - d * 1.4), 'glaze');
            } else {
              g.set(x, y, z, shadeHex(0xb45534, jitter - (y * 1.2)), 'tile');
            }
          } else if (isBand && d > rOut - 0.4) {
            const bandBase = y === 6 ? 0x8f3a20 : 0xc96c46;
            g.set(x, y, z, shadeHex(bandBase, jitter + (y === 6 ? -8 : 8)), 'tile');
          } else {
            const kilnShade = (y - 6) * 1.8;
            g.set(x, y, z, shadeHex(0xb85836, jitter + kilnShade), 'tile');
          }
        }
      }
    }
  }

  // Tapered endgrain cork plug seated cleanly in upper mouth (y = 12..16), hollow cavity below stays air
  for (let y = 12; y <= 16; y++) {
    const cr = y === 12 ? 2.8 : (y === 13 ? 3.1 : (y === 14 ? 3.3 : (y === 15 ? 3.4 : 2.9)));
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= cr) {
          const ring = Math.sin(d * 2.2) * 8;
          const jitter = (hash3(x, y, z) - 0.5) * 18;
          const topBoost = y === 16 ? 12 : (y === 12 ? -14 : 0);
          g.set(x, y, z, shadeHex(0xc49a6c, jitter + ring + topBoost), 'endgrain');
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
