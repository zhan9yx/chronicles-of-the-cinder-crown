import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_crt_slatted_livestock_cart';
export const DISPLAY_NAME_EN = 'Slatted Pine Small-Stock Cart';
export const DISPLAY_NAME_ZH = '木条栏牲畜运车';
export const CATEGORY = 'prop';
export const VOXEL_SIZE = 0.0625;

const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'endgrain', 'thatch']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['ground', 'farm_yard']),
    tags: Object.freeze(['common_everyday', 'cart', 'livestock_cart', 'slatted_cage']),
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
        g.set(wx, y, z, shadeHex(0x4b5056, j), 'iron');
      } else if (d >= rOut - 1.9 && d < rOut - 0.7) {
        g.set(wx, y, z, shadeHex(0x7c5636, j), 'timber');
      } else if (d <= 2.0) {
        g.set(wx, y, z, shadeHex(d <= 1.0 ? 0x4b5056 : 0x674529, j), d <= 1.0 ? 'iron' : 'endgrain');
      } else if (d < rOut - 1.8) {
        const ang = Math.atan2(y - cy, z - cz);
        const spokeMod = Math.abs(((ang + Math.PI) / (Math.PI / 4)) % 1 - 0.5);
        if (spokeMod > 0.35) {
          g.set(wx, y, z, shadeHex(0x88603c, j), 'timber');
        }
      }
    }
  }
}

function buildGrid() {
  const W = 27, H = 24, D = 38;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const wheelCY = 7, wheelCZ = 15;
  drawSpokedWheel(g, 2, wheelCY, wheelCZ, 7);
  drawSpokedWheel(g, 3, wheelCY, wheelCZ, 7);
  drawSpokedWheel(g, 23, wheelCY, wheelCZ, 7);
  drawSpokedWheel(g, 24, wheelCY, wheelCZ, 7);

  // Transverse axle beam connecting both wheels
  for (let x = 3; x <= 23; x++) {
    g.set(x, wheelCY, wheelCZ, shadeHex(0x69482b, (hash3(x, wheelCY, wheelCZ) - 0.5) * 14), 'timber');
    g.set(x, wheelCY + 1, wheelCZ, shadeHex(0x745032, (hash3(x, wheelCY + 1, wheelCZ) - 0.5) * 14), 'timber');
  }

  // Chassis stringers & front pulling shafts (z=4..36), 6-connected across taper steps
  for (const sx of [6, 20]) {
    let prevPx = sx;
    for (let z = 4; z <= 36; z++) {
      const pullShift = z > 25 ? Math.round((z - 25) * 0.1) * (sx < 13 ? 1 : -1) : 0;
      const px = sx + pullShift;
      g.set(px, 8, z, shadeHex(0x7a5434, (hash3(px, 8, z) - 0.5) * 14), 'timber');
      if (px !== prevPx) {
        g.set(prevPx, 8, z, shadeHex(0x734e30, (hash3(prevPx, 8, z) - 0.5) * 14), 'timber');
      }
      prevPx = px;
    }
  }
  for (const bz of [4, 15, 25, 32]) {
    for (let x = 6; x <= 20; x++) {
      g.set(x, 8, bz, shadeHex(0x6d4a2e, (hash3(x, 8, bz) - 0.5) * 14), 'timber');
    }
  }
  // Front prop stand leg grounded at y = 0 under pulling shaft cross-bar
  for (const lx of [9, 17]) {
    for (let y = 0; y <= 8; y++) {
      g.set(lx, y, 32, shadeHex(y === 0 ? 0x5d3f25 : 0x765232, (hash3(lx, y, 32) - 0.5) * 14), y === 0 ? 'endgrain' : 'timber');
    }
  }

  // Heavy slatted pine floor deck (x=5..21, y=9, z=4..25)
  for (let z = 4; z <= 25; z++) {
    for (let x = 5; x <= 21; x++) {
      const seam = (x % 3 === 0) ? -10 : 0;
      g.set(x, 9, z, shadeHex(0x8a623e, (hash3(x, 9, z) - 0.5) * 16 + seam), 'timber');
    }
  }

  // Four sturdy corner posts of the enclosed slatted livestock cage (y=10..21)
  for (const px of [5, 21]) {
    for (const pz of [4, 25]) {
      for (let y = 10; y <= 21; y++) {
        g.set(px, y, pz, shadeHex(0x724e30, (hash3(px, y, pz) - 0.5) * 14), 'timber');
      }
    }
  }
  // Top & mid horizontal rails around all 4 sides
  for (const ry of [13, 17, 21]) {
    for (let z = 4; z <= 25; z++) {
      g.set(5, ry, z, shadeHex(0x946b45, (hash3(5, ry, z) - 0.5) * 14), 'timber');
      g.set(21, ry, z, shadeHex(0x946b45, (hash3(21, ry, z) - 0.5) * 14), 'timber');
    }
    for (let x = 5; x <= 21; x++) {
      g.set(x, ry, 4, shadeHex(0x8e6540, (hash3(x, ry, 4) - 0.5) * 14), 'timber');
      g.set(x, ry, 25, shadeHex(0x8e6540, (hash3(x, ry, 25) - 0.5) * 14), 'timber');
    }
  }
  // Vertical side cage slats with ventilation gaps
  for (let z = 7; z <= 22; z += 3) {
    for (let y = 10; y <= 20; y++) {
      g.set(5, y, z, shadeHex(0x865d39, (hash3(5, y, z) - 0.5) * 14), 'timber');
      g.set(21, y, z, shadeHex(0x865d39, (hash3(21, y, z) - 0.5) * 14), 'timber');
    }
  }
  // Front slats
  for (let x = 8; x <= 18; x += 3) {
    for (let y = 10; y <= 20; y++) {
      g.set(x, y, 25, shadeHex(0x825b37, (hash3(x, y, 25) - 0.5) * 14), 'timber');
    }
  }
  // Rear drop-tailgate slats + iron hinges & hasp latch bar (z=3..4)
  for (let x = 8; x <= 18; x += 3) {
    for (let y = 10; y <= 20; y++) {
      g.set(x, y, 4, shadeHex(0x89603b, (hash3(x, y, 4) - 0.5) * 14), 'timber');
    }
  }
  // Iron strap hinges on lower rear tailgate
  for (const hx of [8, 18]) {
    for (let y = 10; y <= 13; y++) {
      g.set(hx, y, 3, shadeHex(0x4d5258, (hash3(hx, y, 3) - 0.5) * 12), 'iron');
    }
  }
  // Upper iron hasp latch bar centered on rear tailgate
  for (let x = 11; x <= 15; x++) {
    g.set(x, 17, 3, shadeHex(0x555a61, (hash3(x, 17, 3) - 0.5) * 12), 'iron');
  }

  // Straw bedding tuft on slatted floor
  for (let z = 6; z <= 23; z++) {
    for (let x = 7; x <= 19; x++) {
      const n = hash3(x, 10, z);
      if (n > 0.62) {
        g.set(x, 10, z, shadeHex(0xc9a35a, (n - 0.5) * 24), 'thatch');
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
