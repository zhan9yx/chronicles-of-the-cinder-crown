import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_upholstered_hall_entry_bench';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '玄关软垫储物长凳';
export const displayNameEn = 'Upholstered Entryway Storage Bench';

const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.05,
  roomTypes: Object.freeze(['inn_hall', 'cottage', 'parlor']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing', 'seat', 'interior', 'seating_furniture',
  'universal', 'floor',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d03_lighting_hearth_seating',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'seat',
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
  const W = 21, H = 10, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // 4 sturdy oak legs (y=0..6)
  for (const lx of [1, 19]) {
    for (const lz of [1, 6]) {
      for (let y = 0; y <= 6; y++) {
        g.set(lx, y, lz, rgb(y === 0 ? 0x3e2718 : 0x5c3c24, (y % 2) * 6 - 3, 2, -2), 'timber');
      }
    }
  }

  // Slatted lower shoe-rack shelf (y=1)
  for (let x = 2; x <= 18; x++) {
    for (const z of [2, 4, 5]) {
      const grain = ((x * 5 + z * 3) % 7 - 3) * 4;
      g.set(x, 1, z, rgb(0x563820, grain, grain * 0.7, grain * 0.4), 'timber');
    }
  }

  // Paneled oak storage chest apron (y=3..6)
  for (let x = 1; x <= 19; x++) {
    for (let y = 3; y <= 6; y++) {
      for (let z = 1; z <= 6; z++) {
        const isRecess = (z === 6) && (y === 4 || y === 5) && ((x >= 3 && x <= 8) || (x >= 12 && x <= 17));
        const isEscutcheon = (z === 6) && (y === 5) && (x === 10);
        const isHinge = (z === 6) && (y === 6) && (x === 4 || x === 16);
        if (isEscutcheon || isHinge) {
          g.set(x, y, z, rgb(0xd4a640, 10 + (x % 3) * 3, 6, -2), 'brass');
        } else {
          const grain = ((x * 3 + y * 5 + z * 7) % 7 - 3) * 4;
          g.set(x, y, z, rgb(isRecess ? 0x4c301d : 0x6c462c, grain, grain * 0.65, grain * 0.4), 'timber');
        }
      }
    }
  }
  // Center brass latch escutcheon proud on +Z front
  g.set(10, 5, 7, rgb(0xe4bc54, 12, 8, 0), 'brass');

  // Tufted burgundy fabric seat cushion (y=7)
  for (let x = 2; x <= 18; x++) {
    for (let z = 1; z <= 6; z++) {
      const tuft = ((x % 4 === 0) && (z === 3 || z === 4)) ? -18 : Math.round(Math.sin(x * 0.6 + z * 0.8) * 10);
      g.set(x, 7, z, rgb(0x7c2632, tuft, tuft * 0.4, tuft * 0.5), 'fabric');
    }
  }

  // Flanked low side scroll armrests (y=7..9)
  for (const ax of [1, 19]) {
    for (let z = 1; z <= 6; z++) {
      const grain = ((z * 5 + ax) % 5 - 2) * 4;
      g.set(ax, 7, z, rgb(0x5c3c24, grain, grain * 0.6, -2), 'timber');
      g.set(ax, 8, z, rgb(0x6e482c, grain + 4, grain * 0.6, 0), 'timber');
      if (z === 1 || z === 6) {
        g.set(ax, 9, z, rgb(0x7c5434, 6 + grain, 4, 0), 'timber');
      } else {
        g.set(ax, 9, z, rgb(0x6e482c, 4 + grain, 2, 0), 'timber');
      }
    }
    // Small brass arm-scroll boss
    g.set(ax, 8, 7, rgb(0xd4a640, 10, 6, -2), 'brass');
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
  const prioMap = { timber: 1, fabric: 2, brass: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'timber';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'timber';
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
