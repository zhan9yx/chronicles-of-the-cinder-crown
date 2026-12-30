import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_dressed_stone_arch_trim_header';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '整石拱券室内门洞饰框';
export const displayNameEn = 'Dressed Stone Interior Arch Trim Header';

const MATERIAL_KEYS = Object.freeze(['ashlar', 'stone', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['tavern', 'cellar', 'guild_hall']),
  cultures: Object.freeze(['universal', 'ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['arch_header']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer',
  'arch_header', 'universal', 'ironvein', 'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['wall']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rgb(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(dr), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(dg), 0, 255);
  const b = clamp((hex & 255) + Math.round(db), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function buildGrid() {
  const W = 30, H = 18, D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 14.5;

  // Classical semicircular/segmental ashlar voussoir arch header with open pass-through void
  for (let x = 0; x <= 29; x++) {
    const dx = Math.abs(x - cx);
    const archVoidTop = dx >= 11.5 ? -1 : Math.round(Math.sqrt(Math.max(0, 11.5 * 11.5 - dx * dx)) * 0.98);
    for (let y = 0; y <= 15; y++) {
      if (y <= archVoidTop) continue;
      const distArch = y - archVoidTop;
      const isVoussoir = (dx < 12.2 && distArch <= 3);
      const isSpringer = (dx >= 11.5 && y <= 3);
      const blockIdx = Math.floor((Math.atan2(y, x - cx) * 6 + 20));
      const alt = (blockIdx % 2 === 0);
      for (let z = 0; z <= 5; z++) {
        if (z === 5 && !isVoussoir && !isSpringer && y < 14) continue;
        if (z === 4 && !isVoussoir && !isSpringer && y < 13) continue;
        const grain = ((x * 5 + y * 3 + z * 7) % 5 - 2) * 5;
        const mat = isVoussoir ? (alt ? 'ashlar' : 'stone') : 'ashlar';
        const col = isVoussoir ? (alt ? 0xbab4a8 : 0x9c968a) : (isSpringer ? 0x8e887e : 0xb2aca0);
        g.set(x, y, z, rgb(col, grain, grain, grain - 2), mat);
      }
    }
  }

  // Raised central keystone projecting to z=5 across y=10..15
  for (let y = 10; y <= 15; y++) {
    const hw = y <= 11 ? 1.0 : 1.9;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      g.set(x, y, 4, rgb(0xc8c2b4, 8, 6, 4), 'stone');
      g.set(x, y, 5, rgb(0xd4cec0, 10, 8, 6), 'ashlar');
    }
  }

  // Iron masonry cramps bridging adjacent voussoir blocks
  for (const ix of [6, 10, 19, 23]) {
    const dx = Math.abs(ix - cx);
    const iy = Math.round(Math.sqrt(Math.max(0, 11.5 * 11.5 - dx * dx)) * 0.98) + 2;
    g.set(ix, iy, 5, rgb(0x4a5058, 8, 8, 10), 'iron');
    g.set(ix + 1, iy, 5, rgb(0x5c646e, 10, 10, 12), 'iron');
  }
  // Iron tie pins at springer capitals
  for (const ix of [2, 27]) {
    g.set(ix, 2, 5, rgb(0x4a5058, 8, 8, 10), 'iron');
  }

  // Stepped stone cornice (y=15..17)
  for (let x = 0; x <= 29; x++) {
    for (let z = 0; z <= 5; z++) {
      g.set(x, 16, z, rgb(0x9a9488, ((x + z) % 3 - 1) * 5, 2, 0), 'stone');
    }
  }
  for (let x = 1; x <= 28; x++) {
    for (let z = 0; z <= 4; z++) {
      g.set(x, 17, z, rgb(0xb8b2a4, ((x * 3 + z) % 5 - 2) * 4, 2, 0), 'ashlar');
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
  const prioMap = { ashlar: 1, stone: 2, iron: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'ashlar';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'ashlar';
          dst.set(x, y, z, best & 0xffffff, mk);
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
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
