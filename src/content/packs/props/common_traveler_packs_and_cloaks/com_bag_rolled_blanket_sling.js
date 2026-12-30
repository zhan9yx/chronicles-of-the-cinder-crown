import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bag_rolled_blanket_sling';
export const DISPLAY_NAME_EN = 'Twine-Tied Wool Blanket Sling';
export const DISPLAY_NAME_ZH = '斜挎粗毛毯卷';
export const CATEGORY = 'garment';
export const HOST_SLOT = 'cloak_backpiece';
export const VOXEL_SIZE = 0.0625;

export const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged']);
export const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
export const ALLOWED_RACES = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric', 'thatch', 'fur', 'iron']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['cloak_backpiece', 'chest']),
    tags: Object.freeze(['common_everyday', 'garment', 'blanket_sling', 'bandolier']),
  }),
});

export const garmentMeta = Object.freeze({
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['back_upper', 'shoulders']),
  shellOffsetMeters: 0.015,
  clearanceByRegion: Object.freeze({ chest: 0.018, shoulders: 0.016, upper_back: 0.02 }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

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

function paintRollTube(g, cx, cy, cz, r, isTwine) {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > r) continue;
        const x = cx + dx, y = cy + dy, z = cz + dz;
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        const j = (hash3(x, y, z) - 0.5) * 16;
        if (isTwine) {
          g.set(x, y, z, shadeHex(0xc8a258, j), 'thatch');
        } else {
          // Plaid wool blanket pattern (warm rust + cream + slate)
          const plaid = ((x + y) % 3 === 0) ? 0x8f4338 : (((z + y) % 3 === 0) ? 0xc8bfa8 : 0x52625b);
          g.set(x, y, z, shadeHex(plaid, j), 'fabric');
        }
      }
    }
  }
}

function buildGrid() {
  const W = 16, H = 16, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Diagonal hollow torso-looping rolled wool blanket sling (upper-right shoulder to lower-left hip)
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const tx = Math.round(7.5 + Math.cos(a) * 4.8);
    const ty = Math.round(7.5 + Math.cos(a) * 5.2);
    const tz = Math.round(5.5 + Math.sin(a) * 3.8);
    const isTwine = (i === 5 || i === 15 || i === 25 || i === 35);
    paintRollTube(g, tx, ty, tz, isTwine ? 1.85 : 1.55, isTwine);
  }

  // Leather cinch strap & iron buckle binding the sling at the lower left hip (x=2..4, y=0..3)
  for (let y = 0; y <= 3; y++) {
    for (let z = 4; z <= 7; z++) {
      g.set(2, y, z, shadeHex(y === 1 && z === 5 ? 0x565b62 : 0x5c3b23, (hash3(2, y, z) - 0.5) * 14), y === 1 && z === 5 ? 'iron' : 'fur');
    }
  }
  g.set(1, 1, 5, shadeHex(0x6b7178, 8), 'iron');
  g.set(1, 2, 5, shadeHex(0x52575e, -4), 'iron');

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
    garmentMeta,
  });
  return { ...handle, grid: g, garmentMeta };
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  id: ITEM_ID,
  displayNameEn: DISPLAY_NAME_EN,
  displayNameZh: DISPLAY_NAME_ZH,
  category: CATEGORY,
  hostSlot: HOST_SLOT,
  voxelSizeMeters: VOXEL_SIZE,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  garmentMeta,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
