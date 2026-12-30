import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_crt_rustic_hay_wagon';
export const DISPLAY_NAME_EN = 'Two-Wheel Rustic Hay Farm Cart';
export const DISPLAY_NAME_ZH = '双轮乡间运草木车';
export const CATEGORY = 'prop';
export const VOXEL_SIZE = 0.0625;

const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'endgrain', 'thatch']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['ground', 'farm_yard']),
    tags: Object.freeze(['common_everyday', 'cart', 'hay_wagon', 'two_wheel']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  role: 'cart',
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

function drawSpokedWheel(g, wx, cy, cz, rOut) {
  for (let y = cy - rOut - 1; y <= cy + rOut + 1; y++) {
    for (let z = cz - rOut - 1; z <= cz + rOut + 1; z++) {
      if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
      const d = Math.hypot(y - cy, z - cz);
      const j = (hash3(wx, y, z) - 0.5) * 14;
      if (d >= rOut - 0.7 && d <= rOut + 0.3) {
        // Outer iron tyre rim
        g.set(wx, y, z, shadeHex(0x4c5157, j), 'iron');
      } else if (d >= rOut - 2.0 && d < rOut - 0.7) {
        // Wooden felloe ring
        g.set(wx, y, z, shadeHex(0x7d5736, j), 'timber');
      } else if (d <= 2.1) {
        // Hub & iron cap
        g.set(wx, y, z, shadeHex(d <= 1.1 ? 0x4b5056 : 0x69462a, j), d <= 1.1 ? 'iron' : 'endgrain');
      } else if (d < rOut - 1.9) {
        const ang = Math.atan2(y - cy, z - cz);
        const spokeMod = Math.abs(((ang + Math.PI) / (Math.PI / 4)) % 1 - 0.5);
        if (spokeMod > 0.36) {
          g.set(wx, y, z, shadeHex(0x88613d, j), 'timber');
        }
      }
    }
  }
}

function buildGrid() {
  const W = 30, H = 24, D = 44;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const wheelCY = 8, wheelCZ = 17;
  // Two large spoked iron-tyred wheels grounded at y = 0
  drawSpokedWheel(g, 2, wheelCY, wheelCZ, 8);
  drawSpokedWheel(g, 3, wheelCY, wheelCZ, 8);
  drawSpokedWheel(g, 26, wheelCY, wheelCZ, 8);
  drawSpokedWheel(g, 27, wheelCY, wheelCZ, 8);

  // Solid axle beam connecting both hubs
  for (let x = 3; x <= 26; x++) {
    g.set(x, wheelCY, wheelCZ, shadeHex(0x69482b, (hash3(x, wheelCY, wheelCZ) - 0.5) * 14), 'timber');
    g.set(x, wheelCY + 1, wheelCZ, shadeHex(0x745132, (hash3(x, wheelCY + 1, wheelCZ) - 0.5) * 14), 'timber');
  }

  // Twin longitudinal chassis stringers & front pulling shafts (z=5..42)
  for (const sx of [6, 7, 22, 23]) {
    for (let z = 5; z <= 42; z++) {
      const pullShift = z > 28 ? Math.round((z - 28) * 0.14) * (sx < 15 ? 1 : -1) : 0;
      const px = sx + pullShift;
      const j = (hash3(px, 9, z) - 0.5) * 14;
      g.set(px, 9, z, shadeHex(0x795434, j), 'timber');
      if (z <= 28) g.set(px, 10, z, shadeHex(0x865e3b, j), 'timber');
    }
  }
  // Cross-bolsters under bed and front shaft yoke
  for (const bz of [6, 17, 27, 35]) {
    for (let x = 6; x <= 23; x++) {
      g.set(x, 9, bz, shadeHex(0x6e4c2f, (hash3(x, 9, bz) - 0.5) * 14), 'timber');
    }
  }

  // Front support prop leg grounded firmly at y = 0 under pulling shaft cross-bar
  for (const lx of [10, 19]) {
    for (let y = 0; y <= 9; y++) {
      g.set(lx, y, 35, shadeHex(y === 0 ? 0x5c3e24 : 0x765232, (hash3(lx, y, 35) - 0.5) * 14), y === 0 ? 'endgrain' : 'timber');
    }
  }

  // Slatted timber cargo bed (x=5..24, y=10..11, z=5..28)
  for (let z = 5; z <= 28; z++) {
    if (z % 2 === 0 && z > 6 && z < 27) continue; // slatted gaps
    for (let x = 5; x <= 24; x++) {
      const j = (hash3(x, 10, z) - 0.5) * 16;
      g.set(x, 10, z, shadeHex(0x8c6440, j), 'timber');
    }
  }

  // Flared railed hay-rack sides (y=11..19, flaring outward 3 voxels)
  for (const side of [-1, 1]) {
    const baseX = side < 0 ? 5 : 24;
    for (const sz of [5, 9, 13, 17, 21, 25, 28]) {
      for (let y = 11; y <= 19; y++) {
        const flare = Math.round(((y - 11) / 8) * 3) * side;
        const px = baseX + flare;
        g.set(px, y, sz, shadeHex(0x805936, (hash3(px, y, sz) - 0.5) * 14), 'timber');
      }
    }
    // Horizontal side hay-rack rails
    for (const ry of [13, 16, 19]) {
      const flare = Math.round(((ry - 11) / 8) * 3) * side;
      const px = baseX + flare;
      for (let z = 5; z <= 28; z++) {
        g.set(px, ry, z, shadeHex(0x916843, (hash3(px, ry, z) - 0.5) * 16), 'timber');
      }
    }
  }

  // Front & rear slatted endboards (z=5 and z=28)
  for (const ez of [5, 28]) {
    for (const ry of [12, 15, 18]) {
      for (let x = 5; x <= 24; x++) {
        g.set(x, ry, ez, shadeHex(0x8c633e, (hash3(x, ry, ez) - 0.5) * 16), 'timber');
      }
    }
    for (const ex of [9, 14, 15, 20]) {
      for (let y = 11; y <= 18; y++) {
        g.set(ex, y, ez, shadeHex(0x7a5534, (hash3(ex, y, ez) - 0.5) * 14), 'timber');
      }
    }
  }

  // Wispy thatch straw remnants scattered on slatted bed
  for (let z = 6; z <= 26; z++) {
    for (let x = 6; x <= 23; x++) {
      const n = hash3(x, 11, z);
      if (n > 0.68 || (z < 12 && n > 0.45)) {
        g.set(x, 11, z, shadeHex(0xc9a359, (n - 0.5) * 28), 'thatch');
        if (n > 0.85) g.set(x, 12, z, shadeHex(0xd4b168, (n - 0.5) * 20), 'thatch');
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
