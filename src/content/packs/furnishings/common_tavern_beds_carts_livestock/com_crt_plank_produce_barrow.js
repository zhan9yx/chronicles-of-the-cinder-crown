import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_crt_plank_produce_barrow';
export const DISPLAY_NAME_EN = 'Wooden-Spoke Produce Wheelbarrow';
export const DISPLAY_NAME_ZH = '木辐菜蔬独轮车';
export const CATEGORY = 'prop';
export const VOXEL_SIZE = 0.0625;

const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fabric', 'endgrain']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['ground', 'farm_yard']),
    tags: Object.freeze(['common_everyday', 'wheelbarrow', 'produce_barrow', 'single_wheel']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  role: 'wheelbarrow',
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
  const W = 17, H = 14, D = 30;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 8, wheelCY = 4, wheelCZ = 23, rOut = 4;
  // Single front spoked timber + iron wheel grounded at y = 0
  for (let y = 0; y <= 9; y++) {
    for (let z = wheelCZ - 5; z <= wheelCZ + 5; z++) {
      const d = Math.hypot(y - wheelCY, z - wheelCZ);
      const j = (hash3(cx, y, z) - 0.5) * 14;
      if (d >= rOut - 0.5 && d <= rOut + 0.4) {
        g.set(cx, y, z, shadeHex(0x4a4f56, j), 'iron');
      } else if (d >= rOut - 1.5 && d < rOut - 0.5) {
        g.set(cx, y, z, shadeHex(0x7c5635, j), 'timber');
      } else if (d <= 1.2) {
        g.set(cx, y, z, shadeHex(0x4e5359, j), 'iron');
      } else if (d < rOut - 1.4 && (y === wheelCY || z === wheelCZ || Math.abs(y - wheelCY) === Math.abs(z - wheelCZ))) {
        g.set(cx, y, z, shadeHex(0x8a623e, j), 'timber');
      }
    }
  }
  // Iron axle pin connecting wheel hub to twin frame rails
  for (let x = 5; x <= 11; x++) {
    g.set(x, wheelCY, wheelCZ, shadeHex(0x52575e, (hash3(x, wheelCY, wheelCZ) - 0.5) * 12), 'iron');
  }

  // Twin wooden handle rails running from rear grip tips (z=1) to front wheel forks (z=24)
  for (const side of [-1, 1]) {
    const rxBase = cx + side * 3;
    for (let z = 1; z <= 24; z++) {
      const ty = z > 18 ? Math.round(5 - ((z - 18) / 6) * 1) : 5;
      const px = rxBase;
      const j = (hash3(px, ty, z) - 0.5) * 14;
      g.set(px, ty, z, shadeHex(z <= 4 ? 0x694527 : 0x805936, j), z <= 4 ? 'endgrain' : 'timber');
    }
    // Rear wooden legs grounded firmly at y = 0
    for (let y = 0; y <= 5; y++) {
      g.set(rxBase, y, 7, shadeHex(y === 0 ? 0x5c3e24 : 0x765132, (hash3(rxBase, y, 7) - 0.5) * 14), y === 0 ? 'endgrain' : 'timber');
    }
    // Crossbrace under bed
    g.set(rxBase, 5, 19, shadeHex(0x704d2f, 0), 'timber');
  }
  // Transverse bed stringers
  for (const bz of [7, 13, 19]) {
    for (let x = 5; x <= 11; x++) {
      g.set(x, 5, bz, shadeHex(0x6e4c2e, (hash3(x, 5, bz) - 0.5) * 14), 'timber');
    }
  }

  // Flared plank hopper bed (z=7..19, y=6..11)
  for (let z = 7; z <= 19; z++) {
    for (let x = 4; x <= 12; x++) {
      g.set(x, 6, z, shadeHex(0x8e6641, (hash3(x, 6, z) - 0.5) * 16), 'timber');
    }
  }
  // Flared sideboards stepping outward 3 voxels
  for (const side of [-1, 1]) {
    for (let y = 7; y <= 11; y++) {
      const flare = Math.round(((y - 7) / 4) * 3) * side;
      const sx = (side < 0 ? 4 : 12) + flare;
      for (let z = 7; z <= 19; z++) {
        const j = (hash3(sx, y, z) - 0.5) * 16;
        g.set(sx, y, z, shadeHex(y === 11 ? 0x9b724b : 0x8a613c, j), 'timber');
      }
      // Corner iron brackets
      g.set(sx, y, 7, shadeHex(0x4f545b, 0), 'iron');
      g.set(sx, y, 19, shadeHex(0x4f545b, 0), 'iron');
    }
  }
  // Front & rear sloped plank walls
  for (let y = 7; y <= 11; y++) {
    const flare = Math.round(((y - 7) / 4) * 3);
    for (let x = 4 - flare; x <= 12 + flare; x++) {
      g.set(x, y, 19, shadeHex(0x865d38, (hash3(x, y, 19) - 0.5) * 16), 'timber');
      if (y <= 10) g.set(x, y, 7, shadeHex(0x7e5633, (hash3(x, y, 7) - 0.5) * 16), 'timber');
    }
  }

  // Rumpled burlap fabric sack liner resting inside bed & draped over left upper rim
  for (let z = 9; z <= 17; z++) {
    for (let x = 5; x <= 11; x++) {
      const j = (hash3(x, 7, z) - 0.5) * 18;
      g.set(x, 7, z, shadeHex(0xb8a378, j), 'fabric');
      if (x <= 7 && z >= 10 && z <= 15) {
        g.set(x, 8, z, shadeHex(0xc2ae82, j), 'fabric');
      }
    }
  }
  for (let z = 11; z <= 14; z++) {
    g.set(1, 11, z, shadeHex(0xb5a074, 0), 'fabric');
    g.set(1, 10, z, shadeHex(0xa89267, -6), 'fabric');
    g.set(2, 11, z, shadeHex(0xc2ae82, 4), 'fabric');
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
