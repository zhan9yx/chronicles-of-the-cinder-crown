import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bag_peddler_box_pack';
export const DISPLAY_NAME_EN = 'Strapped Pine Peddler Sample Box';
export const DISPLAY_NAME_ZH = '背带松木货郎箱';
export const CATEGORY = 'garment';
export const HOST_SLOT = 'cloak_backpiece';
export const VOXEL_SIZE = 0.0625;

export const ALLOWED_AGE_COHORTS = Object.freeze(['adult', 'middle_aged', 'elder']);
export const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
export const ALLOWED_RACES = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'brass', 'fur']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['cloak_backpiece', 'chest']),
    tags: Object.freeze(['common_everyday', 'garment', 'backpack', 'peddler_box', 'cabinet']),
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
  const W = 16, H = 19, D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Four corner pine feet grounded at y = 0
  for (const fx of [3, 12]) {
    for (const fz of [2, 6]) {
      g.set(fx, 0, fz, shadeHex(0x63442a, (hash3(fx, 0, fz) - 0.5) * 14), 'endgrain');
    }
  }

  // Tall shelved pine peddler cabinet box (x=3..12, y=1..15, z=2..7)
  for (let y = 1; y <= 15; y++) {
    for (let z = 2; z <= 7; z++) {
      for (let x = 3; x <= 12; x++) {
        const isFront = (z === 2);
        const isBack = (z === 7);
        const isSide = (x === 3 || x === 12);
        const isShelf = (y === 1 || y === 6 || y === 11 || y === 15);
        const isDoorSlats = isFront && !isSide && !isShelf && ((y % 2 === 0) && (x === 7 || x === 8));
        if (isDoorSlats) continue;
        if (isFront || isBack || isSide || isShelf) {
          const j = (hash3(x, y, z) - 0.5) * 16;
          const isStile = isSide || x === 7 || x === 8;
          const base = isBack ? 0x7b5636 : (isFront ? 0x916843 : 0x845d3a);
          g.set(x, y, z, shadeHex(base, j + (isStile ? -6 : 4)), isFront && isSide ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // Small proud brass latch hooks & corner hinges on rear-facing cabinet doors (z=1)
  for (const ly of [4, 9, 13]) {
    g.set(7, ly, 1, shadeHex(0xd4a442, 6), 'brass');
    g.set(8, ly, 1, shadeHex(0xc49436, -4), 'brass');
  }
  for (const hy of [3, 13]) {
    g.set(3, hy, 1, shadeHex(0xb8892e, 0), 'brass');
    g.set(12, hy, 1, shadeHex(0xb8892e, 0), 'brass');
  }

  // Overhanging upper display cornice (y=16..17)
  for (let z = 1; z <= 8; z++) {
    for (let x = 2; x <= 13; x++) {
      g.set(x, 16, z, shadeHex(0x9a714a, (hash3(x, 16, z) - 0.5) * 14), 'timber');
      if (z >= 2 && z <= 7 && x >= 3 && x <= 12) {
        g.set(x, 17, z, shadeHex(0xa87e55, (hash3(x, 17, z) - 0.5) * 14), 'timber');
      }
    }
  }

  // Curved 3D fur leather shoulder harness straps arching forward (+Z) in front of backplate
  for (const sx of [5, 10]) {
    // Upper shoulder arch curving from backplate (z=7) out to chest side (z=13)
    for (let z = 7; z <= 13; z++) {
      const sy = z <= 10 ? 14 : 13;
      g.set(sx, sy, z, shadeHex(0x5d3c23, (hash3(sx, sy, z) - 0.5) * 14), 'fur');
    }
    // Front descending strap down wearer chest
    for (let y = 4; y <= 13; y++) {
      g.set(sx, y, 13, shadeHex(y === 7 ? 0xd0a040 : 0x543620, (hash3(sx, y, 13) - 0.5) * 14), y === 7 ? 'brass' : 'fur');
    }
    // Lower side return strap back to lower cabinet base
    for (let z = 7; z <= 13; z++) {
      g.set(sx, 4, z, shadeHex(0x52341e, (hash3(sx, 4, z) - 0.5) * 14), 'fur');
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
