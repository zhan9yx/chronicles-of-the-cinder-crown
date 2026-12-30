import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_clk_frayed_wool_cloak';
export const DISPLAY_NAME_EN = 'Frayed Grey Wool Shoulder Cloak';
export const DISPLAY_NAME_ZH = '磨边灰毛旅人披风';
export const CATEGORY = 'garment';
export const HOST_SLOT = 'cloak_backpiece';
export const VOXEL_SIZE = 0.0625;

export const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
export const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
export const ALLOWED_RACES = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric', 'iron', 'fur']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['cloak_backpiece', 'chest']),
    tags: Object.freeze(['common_everyday', 'garment', 'cloak', 'frayed_wool']),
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

function buildGrid() {
  const W = 18, H = 22, D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 8.5, cz = 7.0;

  // Hollow open-front draped 3D charcoal wool cloak shell with vertical pleated folds & frayed hem
  for (let y = 0; y <= 20; y++) {
    const t = y / 20; // 0 = hem, 1 = collar
    const rxOut = 7.6 - t * 3.4;
    const rzOut = 5.4 - t * 2.2;
    const rxIn = Math.max(1.8, rxOut - 1.3);
    const rzIn = Math.max(1.6, rzOut - 1.3);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx, dz = z - cz;
        const ang = Math.atan2(dz, dx);
        // Open front gap facing +Z below chest clasp
        if (dz > 1.2 && Math.abs(dx) < (y >= 17 ? 2.1 : 3.2 - t * 0.8)) continue;

        // Vertical pleated drape folds
        const pleat = dz < 2.0 ? Math.sin(ang * 5.0) * (1.0 - t * 0.65) * 0.9 : 0;
        const dOut = Math.hypot(dx / (rxOut + pleat), dz / (rzOut + pleat));
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);

        // Stepped tattered/frayed bottom hem notches
        const frayMinY = Math.round(Math.abs(Math.sin(ang * 4.5 + x * 0.3)) * 2.0);
        if (y < frayMinY) continue;

        if (dOut <= 1.02 && dIn >= 0.88) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          if (y === 20) {
            // Rolled fur collar trim
            g.set(x, y, z, shadeHex(0x4b4844, j), 'fur');
          } else {
            const hemDark = y <= 2 ? -12 : 0;
            const foldShade = pleat * 10;
            g.set(x, y, z, shadeHex(0x52565c, j + hemDark + foldShade), 'fabric');
          }
        }
      }
    }
  }

  // +1-voxel proud iron ring brooch & pin clasping the front collar across chest (y=18..19, z=10)
  for (let x = 7; x <= 10; x++) {
    g.set(x, 18, 10, shadeHex(x === 8 || x === 9 ? 0x676d75 : 0x4b5057, 4), 'iron');
    if (x === 7 || x === 10) g.set(x, 19, 10, shadeHex(0x52575e, 0), 'iron');
  }
  g.set(8, 19, 10, shadeHex(0x707780, 10), 'iron');
  g.set(9, 19, 10, shadeHex(0x707780, 10), 'iron');
  // Connecting shoulder tie voxels so brooch stays 6-connected to collar
  g.set(7, 18, 9, shadeHex(0x4d5157, 0), 'iron');
  g.set(10, 18, 9, shadeHex(0x4d5157, 0), 'iron');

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
