import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bed_folded_straw_bedroll';
export const DISPLAY_NAME_EN = 'Twine-Bound Straw Camp Bedroll';
export const DISPLAY_NAME_ZH = '麻绳捆束草席卷';
export const CATEGORY = 'prop';
export const VOXEL_SIZE = 0.0625;

const MATERIAL_KEYS = Object.freeze(['thatch', 'fabric', 'fur', 'brass']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['floor', 'camp_slot']),
    tags: Object.freeze(['common_everyday', 'bedroll', 'camp_gear', 'straw_mat']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  role: 'bedroll',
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
  const W = 17, H = 9, D = 10;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cy = 3.1, cz = 4.5;

  // Tightly rolled horizontal bedroll (~0.9375m x 0.4375m x 0.50m = 15x7x8 voxels)
  for (let x = 1; x <= 15; x++) {
    const isEndCap = (x === 1 || x === 15);
    for (let y = 0; y <= 6; y++) {
      for (let z = 1; z <= 8; z++) {
        const dy = (y - cy) / 3.2;
        const dz = (z - cz) / 3.7;
        const d = Math.hypot(dy, dz);
        if (d > 1.04) continue;
        // Slightly flatten bottom contact row y=0
        if (y === 0 && d > 0.94) continue;

        const ang = Math.atan2(dy, dz);
        const spiral = (d * 2.3 + (ang + Math.PI) / (Math.PI * 2)) % 1.0;
        const j = (hash3(x, y, z) - 0.5) * 18;

        if (isEndCap) {
          // Visible spiral cross-section of straw mat & wool blanket on both ends
          const isBlanketLayer = spiral > 0.45 && spiral < 0.85;
          if (d < 0.25) {
            g.set(x, y, z, shadeHex(0x8e6935, j - 10), 'thatch');
          } else if (isBlanketLayer) {
            g.set(x, y, z, shadeHex(0x526356, j + (spiral > 0.65 ? 8 : -8)), 'fabric');
          } else {
            g.set(x, y, z, shadeHex(0xc8a35a, j + (spiral < 0.25 ? 8 : -6)), 'thatch');
          }
        } else {
          // Outer straw mat wrap with peeking wool blanket fold on lower front lip
          const isWoolPeek = (x >= 2 && x <= 14 && z === 8 && y <= 2);
          const isStripe = (x === 7 || x === 8 || x === 9) && d > 0.78;
          if (isWoolPeek) {
            g.set(x, y, z, shadeHex(0x4c5d50, j), 'fabric');
          } else if (isStripe) {
            g.set(x, y, z, shadeHex(0x8d4a3a, j), 'fabric');
          } else {
            const weave = ((x + z + y) % 2 === 0) ? 7 : -7;
            g.set(x, y, z, shadeHex(0xcba65e, j + weave), 'thatch');
          }
        }
      }
    }
  }

  // Two +1-voxel proud fur leather cinch straps with brass buckles
  for (const sx of [4, 12]) {
    for (let y = 0; y <= 7; y++) {
      for (let z = 0; z <= 9; z++) {
        const dy = (y - cy) / 3.7;
        const dz = (z - cz) / 4.2;
        const d = Math.hypot(dy, dz);
        if (d <= 1.04 && d >= 0.80) {
          const j = (hash3(sx, y, z) - 0.5) * 14;
          const isBuckle = z >= 8 && y >= 3 && y <= 5;
          if (isBuckle) {
            g.set(sx, y, z, shadeHex(y === 4 ? 0xe0b44e : 0xb88930, j), 'brass');
          } else {
            g.set(sx, y, z, shadeHex(0x5c3c24, j), 'fur');
          }
        }
      }
    }
    // Proud brass buckle center bar
    g.set(sx, 4, 9, shadeHex(0xecd078, 6), 'brass');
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
