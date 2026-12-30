import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_leather_wrapped_flask';
export const DISPLAY_NAME_EN = 'Leather-Stitched Travel Water Flask';
export const DISPLAY_NAME_ZH = '缝皮旅行水壶';
export const CATEGORY = 'vessel';
export const VOXEL_SIZE = 0.03125;
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['fur', 'brass', 'glass', 'timber']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'flat_flask',
    capacity_ml: 500,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 20 * VOXEL_SIZE,
    min: Object.freeze([-6 * VOXEL_SIZE, 2 * VOXEL_SIZE, -2 * VOXEL_SIZE]),
    max: Object.freeze([6 * VOXEL_SIZE, 16 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
  }),
]);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['belt_slot', 'table_top']),
    tags: Object.freeze(['common_everyday', 'vessel', 'dry_shell', 'travel_flask', 'stitched_hide']),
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
  const W = 25, H = 25, D = 17;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 12, cz = 8;

  // Stitched hide lower & shoulder flask body (y = 0..16), hollow inside
  for (let y = 0; y <= 16; y++) {
    let rx = 8.4, rz = 4.6;
    if (y === 0) { rx = 6.2; rz = 3.5; }
    else if (y === 1) { rx = 7.4; rz = 4.1; }
    else if (y === 2) { rx = 8.1; rz = 4.5; }
    else if (y >= 3 && y <= 11) { rx = 8.5; rz = 4.6; }
    else if (y === 12) { rx = 8.1; rz = 4.4; }
    else if (y === 13) { rx = 7.3; rz = 4.0; }
    else if (y === 14) { rx = 5.9; rz = 3.5; }
    else if (y === 15) { rx = 4.4; rz = 3.0; }
    else if (y === 16) { rx = 3.4; rz = 2.8; }

    const rxIn = y <= 1 ? -1 : Math.max(1.4, rx - 1.7);
    const rzIn = y <= 1 ? -1 : Math.max(1.2, rz - 1.5);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dOut = Math.hypot((x - cx) / rx, (z - cz) / rz);
        const dIn = rxIn < 0 ? 2 : Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        if (dOut <= 1.0 && dIn >= 0.90) {
          const j = (hash3(x, y, z) - 0.5) * 18;
          const isSeam = Math.abs(z - cz) <= 1 && Math.abs(x - cx) >= rx - 2.2;
          const base = y <= 1 ? 0x4f3522 : (isSeam ? 0x624027 : 0x7c4e2e);
          g.set(x, y, z, shadeHex(base, j + (y - 8) * 1.2), 'fur');
        }
      }
    }
  }

  // +1-voxel raised saddle-stitch side ribs with rhythmic stitch bumps
  for (const side of [-1, 1]) {
    for (let y = 2; y <= 12; y++) {
      const rx = y === 2 ? 8 : (y === 12 ? 8 : 9);
      const sx = cx + side * rx;
      const stitch = y % 2 === 0;
      g.set(sx, y, cz, shadeHex(stitch ? 0xb58958 : 0x5c3c24, (hash3(sx, y, cz) - 0.5) * 14), 'fur');
    }
  }

  // Raised waist strap belt with brass buckle on front face (+Z)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dOut = Math.hypot((x - cx) / 9.2, (z - cz) / 5.3);
      const dIn = Math.hypot((x - cx) / 8.0, (z - cz) / 4.2);
      if (dOut <= 1.0 && dIn >= 0.90) {
        const isBuckle = z > cz + 3 && Math.abs(x - cx) <= 1;
        if (isBuckle) {
          g.set(x, 7, z, shadeHex(0xcfa144, (hash3(x, 7, z) - 0.5) * 16), 'brass');
        } else {
          g.set(x, 7, z, shadeHex(0x4b311e, (hash3(x, 7, z) - 0.5) * 14), 'fur');
        }
      }
    }
  }

  // Pair of brass D-ring lugs proud on upper shoulders (y = 13..15)
  for (const side of [-1, 1]) {
    const lx = cx + side * 8;
    g.set(lx - side, 13, cz, shadeHex(0xc2933a, 6), 'brass');
    g.set(lx, 13, cz, shadeHex(0xd6ac50, 8), 'brass');
    g.set(lx, 14, cz, shadeHex(0xc2933a, 0), 'brass');
    g.set(lx, 15, cz, shadeHex(0xd6ac50, 10), 'brass');
    g.set(lx - side, 15, cz, shadeHex(0xb88930, -4), 'brass');
  }

  // Exposed clear-smoked glass neck (y = 16..20) with rolled lip
  for (let y = 16; y <= 20; y++) {
    const r = y === 20 ? 3.2 : (y === 19 ? 2.6 : 2.5);
    const rIn = 1.4;
    for (let z = cz - 4; z <= cz + 4; z++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r && d >= rIn) {
          const j = (hash3(x, y, z) - 0.5) * 14;
          g.set(x, y, z, shadeHex(y === 20 ? 0xaad4cf : 0x89bab5, j), 'glass');
        }
      }
    }
  }

  // Turned timber stopper seated cleanly in upper neck (y = 19..23)
  for (let y = 19; y <= 23; y++) {
    const tr = y === 19 ? 1.8 : (y === 20 ? 2.2 : (y === 21 ? 2.5 : (y === 22 ? 2.8 : 2.1)));
    for (let z = cz - 3; z <= cz + 3; z++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        if (Math.hypot(x - cx, z - cz) <= tr) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          g.set(x, y, z, shadeHex(y >= 22 ? 0x8c6239 : 0x6e4a28, j), 'timber');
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
