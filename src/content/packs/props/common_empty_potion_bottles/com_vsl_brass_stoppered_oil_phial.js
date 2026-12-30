import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_brass_stoppered_oil_phial';
export const DISPLAY_NAME_EN = 'Brass-Stoppered Lamp Oil Phial';
export const DISPLAY_NAME_ZH = '铜塞灯油细瓶';
export const CATEGORY = 'vessel';
export const VOXEL_SIZE = 0.03125;
export const DEFAULT_RECIPE = 'lamp_oil';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glass', 'brass']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'phial',
    capacity_ml: 160,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 19 * VOXEL_SIZE,
    min: Object.freeze([-3 * VOXEL_SIZE, 2 * VOXEL_SIZE, -3 * VOXEL_SIZE]),
    max: Object.freeze([3 * VOXEL_SIZE, 16 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['shelf_slot', 'table_top']),
    tags: Object.freeze(['common_everyday', 'vessel', 'dry_shell', 'phial', 'brass_stopper']),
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

// Octagonal distance metric for crisp faceted glass profile
function octDist(dx, dz) {
  const ax = Math.abs(dx), az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

function buildGrid() {
  const W = 17, H = 26, D = 17;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 8, cz = 8;

  // Faceted clear-amber glass phial body & slender neck (y = 0..19), 100% dry empty cavity
  for (let y = 0; y <= 19; y++) {
    let rOut = 5.0;
    if (y === 0) rOut = 4.6;
    else if (y === 1) rOut = 5.2;
    else if (y >= 2 && y <= 8) rOut = 5.6;
    else if (y === 9) rOut = 5.2;
    else if (y === 10) rOut = 4.6;
    else if (y === 11) rOut = 3.8;
    else if (y === 12) rOut = 3.0;
    else if (y >= 13 && y <= 17) rOut = 2.4;
    else if (y === 18) rOut = 2.7;
    else if (y === 19) rOut = 3.0;

    const rIn = y <= 1 ? -1 : Math.max(1.2, rOut - 1.5);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const od = octDist(x - cx, z - cz);
        if (od <= rOut && (rIn < 0 || od >= rIn)) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          const facetEdge = (Math.abs(x - cx) === Math.abs(z - cz)) ? 10 : -4;
          const base = y >= 13 ? 0xd8a85c : 0xc48b3c;
          g.set(x, y, z, shadeHex(base, j + facetEdge + (y - 6) * 1.1), 'glass');
        }
      }
    }
  }

  // +1-voxel proud brass collar ring around neck (y = 17..19)
  for (let y = 17; y <= 19; y++) {
    const crOut = y === 18 ? 3.8 : 3.4;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= crOut && d >= 2.2) {
          const j = (hash3(x, y, z) - 0.5) * 14;
          g.set(x, y, z, shadeHex(y === 18 ? 0xe0b454 : 0xb8892e, j), 'brass');
        }
      }
    }
  }

  // Knurled brass finial stopper (y = 18..24) seated tightly inside neck collar
  for (let y = 18; y <= 24; y++) {
    let sr = 1.6;
    if (y === 18 || y === 19) sr = 1.6;
    else if (y === 20) sr = 2.6;
    else if (y === 21) sr = 3.2;
    else if (y === 22) sr = 2.8;
    else if (y === 23) sr = 2.0;
    else if (y === 24) sr = 1.1;

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx, dz = z - cz;
        const d = Math.hypot(dx, dz);
        const knurl = (y === 21 && ((Math.abs(dx) + Math.abs(dz)) % 2 === 0)) ? 0.35 : 0;
        if (d <= sr + knurl) {
          const j = (hash3(x, y, z) - 0.5) * 14;
          const sheen = y >= 22 ? 14 : (knurl > 0 ? 8 : -8);
          g.set(x, y, z, shadeHex(0xd4a442, j + sheen), 'brass');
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
