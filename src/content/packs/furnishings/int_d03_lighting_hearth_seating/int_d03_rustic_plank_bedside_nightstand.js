import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_rustic_plank_bedside_nightstand';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '乡间松木床头小柜';
export const displayNameEn = 'Rustic Pine Bedside Nightstand';

const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.05,
  roomTypes: Object.freeze(['bedroom', 'inn_room', 'cottage']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing', 'storage', 'interior', 'seating_furniture',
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
  worldRole: 'storage',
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
  const W = 9, H = 11, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // 4 sturdy rustic pine legs (y=0..9)
  for (const lx of [1, 7]) {
    for (const lz of [1, 6]) {
      for (let y = 0; y <= 9; y++) {
        const grain = ((y * 3 + lx) % 3 - 1) * 5;
        g.set(lx, y, lz, rgb(y === 0 ? 0x5c3e24 : 0x8c643c, grain, grain * 0.7, grain * 0.4), 'timber');
      }
    }
  }

  // Open recessed lower cubby niche (y=2..5, open +Z front!)
  for (let x = 1; x <= 7; x++) {
    for (let z = 1; z <= 6; z++) {
      // Floor shelf of cubby
      g.set(x, 2, z, rgb(0x7c5634, (x % 2) * 6 - 3, 2, -2), 'timber');
    }
    // Back panel of cubby
    for (let y = 2; y <= 5; y++) {
      g.set(x, y, 1, rgb(0x6e4c2e, (x % 2) * 6 - 3, 2, -2), 'timber');
    }
  }
  // Side panels of cubby
  for (const sx of [1, 7]) {
    for (let y = 3; y <= 5; y++) {
      for (let z = 2; z <= 6; z++) {
        g.set(sx, y, z, rgb(0x825c38, (z % 2) * 6 - 3, 2, -2), 'timber');
      }
    }
  }
  // Folded linen fabric cloth resting inside open lower cubby (y=3..4)
  for (let x = 2; x <= 5; x++) {
    for (let z = 2; z <= 5; z++) {
      const weave = ((x + z) % 2 === 0) ? 8 : -6;
      g.set(x, 3, z, rgb(0xd4c8b4, weave, weave * 0.8, weave * 0.6), 'fabric');
      if (x <= 4 && z <= 4) g.set(x, 4, z, rgb(0xe4dac6, weave, weave * 0.8, weave * 0.6), 'fabric');
    }
  }

  // Upper drawer box (y=6..9)
  for (let x = 1; x <= 7; x++) {
    for (let y = 6; y <= 9; y++) {
      for (let z = 1; z <= 6; z++) {
        const shade = ((x + y) % 2 === 0) ? 5 : -5;
        g.set(x, y, z, rgb(0x88603a, shade, shade * 0.7, -2), 'timber');
      }
    }
  }
  // Proud +1v drawer front face & wrought iron ring pull facing +Z
  for (let x = 2; x <= 6; x++) {
    g.set(x, 7, 7, rgb(0x9a7044, (x % 2) * 6 - 3, 4, 0), 'timber');
    g.set(x, 8, 7, rgb(0x9a7044, (x % 2) * 6 - 3, 4, 0), 'timber');
  }
  g.set(4, 7, 7, rgb(0x4a5058, 10, 10, 12), 'iron');
  g.set(4, 8, 7, rgb(0x5c646e, 10, 10, 12), 'iron');

  // Beveled overhanging plank top (y=10)
  for (let x = 0; x <= 8; x++) {
    for (let z = 0; z <= 7; z++) {
      const grain = ((x * 5 + z * 3) % 5 - 2) * 5;
      const edge = (x === 0 || x === 8 || z === 7);
      g.set(x, 10, z, rgb(edge ? 0x6e4a2c : 0x9c7246, grain, grain * 0.7, grain * 0.4), 'timber');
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
  const prioMap = { timber: 1, fabric: 2, iron: 3 };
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
