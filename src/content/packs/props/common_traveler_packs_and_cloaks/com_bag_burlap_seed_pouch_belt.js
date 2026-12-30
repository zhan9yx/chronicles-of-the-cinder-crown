import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bag_burlap_seed_pouch_belt';
export const DISPLAY_NAME_EN = 'Twin Burlap Forager Belt Pouches';
export const DISPLAY_NAME_ZH = '双联粗麻腰袋';
export const CATEGORY = 'garment';
export const HOST_SLOT = 'waist_ornament';
export const VOXEL_SIZE = 0.0625;

export const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
export const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
export const ALLOWED_RACES = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fur', 'iron', 'fabric', 'thatch']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['waist_ornament', 'pelvis']),
    tags: Object.freeze(['common_everyday', 'garment', 'belt', 'pouch', 'forager']),
  }),
});

export const garmentMeta = Object.freeze({
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['pelvis', 'spine']),
  bodyMask: Object.freeze(['waist_hip']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ waist: 0.015, hips: 0.016 }),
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

function drawSeedPouch(g, px, pz) {
  // Puffed 3D burlap seed pouch hanging from y=0..5 with pinched drawstring neck
  for (let y = 0; y <= 5; y++) {
    const rx = y === 0 ? 1.5 : (y === 1 || y === 2 ? 2.1 : (y === 3 ? 1.9 : (y === 4 ? 1.3 : 1.5)));
    const rz = y === 0 ? 1.4 : (y === 1 || y === 2 ? 2.0 : (y === 3 ? 1.8 : (y === 4 ? 1.2 : 1.4)));
    for (let z = pz - 2; z <= pz + 2; z++) {
      for (let x = px - 2; x <= px + 2; x++) {
        if (x < 0 || x >= g.dimX || z < 0 || z >= g.dimZ) continue;
        const d = Math.hypot((x - px) / rx, (z - pz) / rz);
        if (d <= 1.0) {
          const j = (hash3(x, y, z) - 0.5) * 18;
          if (y === 4) {
            // Drawstring hemp twine cord cinch
            g.set(x, y, z, shadeHex(0xc8a35a, j), 'thatch');
          } else {
            const weave = ((x + y + z) % 2 === 0) ? 7 : -7;
            g.set(x, y, z, shadeHex(y === 5 ? 0x9b8259 : 0xb2986b, j + weave), 'fabric');
          }
        }
      }
    }
  }
}

function buildGrid() {
  const W = 19, H = 8, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const cx = 9, cz = 5.5;

  // Open hollow oval leather waist belt ring (y = 4..5)
  for (let y = 4; y <= 5; y++) {
    for (let z = 1; z <= 10; z++) {
      for (let x = 2; x <= 16; x++) {
        const dOut = Math.hypot((x - cx) / 6.4, (z - cz) / 4.2);
        const dIn = Math.hypot((x - cx) / 5.0, (z - cz) / 2.9);
        if (dOut <= 1.02 && dIn >= 0.90) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          const isBuckle = z >= 9 && Math.abs(x - cx) <= 1;
          if (isBuckle) {
            g.set(x, y, z, shadeHex(0x52575e, j + 8), 'iron');
          } else {
            g.set(x, y, z, shadeHex(y === 5 ? 0x6b462a : 0x52341e, j), 'fur');
          }
        }
      }
    }
  }
  // Proud iron buckle prong
  g.set(cx, 4, 10, shadeHex(0x6b7178, 6), 'iron');
  g.set(cx, 5, 10, shadeHex(0x6b7178, 6), 'iron');

  // Belt hanger tabs anchoring both pouches to the waist ring
  for (const hx of [3, 15]) {
    g.set(hx, 4, 5, shadeHex(0x5e3c23, 0), 'fur');
    g.set(hx, 5, 5, shadeHex(0x5e3c23, 0), 'fur');
    g.set(hx, 4, 6, shadeHex(0x5e3c23, 0), 'fur');
  }

  // Twin puffed 3D coarse burlap seed pouches on left & right hips
  drawSeedPouch(g, 3, 6);
  drawSeedPouch(g, 15, 6);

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
