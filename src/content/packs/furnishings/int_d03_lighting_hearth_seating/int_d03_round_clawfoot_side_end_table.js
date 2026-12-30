import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_round_clawfoot_side_end_table';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '圆面兽足客厅边几';
export const displayNameEn = 'Round Clawfoot Side End-Table';

const MATERIAL_KEYS = Object.freeze(['timber', 'brass', 'endgrain']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.1,
  roomTypes: Object.freeze(['parlor', 'study', 'bedroom']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing', 'table', 'interior', 'seating_furniture',
  'kingdom_morningstar', 'universal', 'floor',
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
  worldRole: 'table',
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
  const W = 11, H = 11, D = 11;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 5, cz = 5;

  // 4 splayed carved cabriole legs ending in brass ball-and-claw feet at y=0
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dz] of dirs) {
    // Brass ball-and-claw foot at radius 4
    g.set(cx + dx * 4, 0, cz + dz * 4, rgb(0xd4a640, 10, 6, -4), 'brass');
    // Curved cabriole knee rising to pedestal
    g.set(cx + dx * 4, 1, cz + dz * 4, rgb(0x523420, 6, 2, -2), 'timber');
    g.set(cx + dx * 3, 1, cz + dz * 3, rgb(0x5c3c24, 4, 2, -2), 'timber');
    g.set(cx + dx * 3, 2, cz + dz * 3, rgb(0x644228, 6, 4, 0), 'timber');
    g.set(cx + dx * 2, 2, cz + dz * 2, rgb(0x583822, 4, 2, -2), 'timber');
    g.set(cx + dx * 2, 3, cz + dz * 2, rgb(0x6a462c, 6, 4, 0), 'timber');
    g.set(cx + dx * 1, 3, cz + dz * 1, rgb(0x5c3c24, 2, 0, -2), 'timber');
  }

  // Turned central pedestal column (y=2..9)
  for (let y = 2; y <= 9; y++) {
    const isBulb = (y === 4 || y === 5 || y === 8);
    const isRing = (y === 6);
    if (isRing) {
      for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        g.set(cx + dx, y, cz + dz, rgb(0xd4a640, 8, 6, -2), 'brass');
      }
    } else {
      g.set(cx, y, cz, rgb(0x5c3b22, (y % 2) * 8 - 4, 2, -2), 'timber');
      if (isBulb) {
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          g.set(cx + dx, y, cz + dz, rgb(0x6c462b, 6, 4, 0), 'timber');
        }
      }
    }
  }

  // Under-table apron ring (y=9)
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dz) <= 2.3) {
        g.set(cx + dx, 9, cz + dz, rgb(0x4c301d, (dx + dz) * 4, 2, -2), 'timber');
      }
    }
  }

  // Round/octagonal molded tabletop with inlaid endgrain ring (y=10)
  for (let dz = -5; dz <= 5; dz++) {
    for (let dx = -5; dx <= 5; dx++) {
      const r = Math.hypot(dx, dz);
      if (r > 5.2) continue;
      if (r >= 4.2) {
        g.set(cx + dx, 10, cz + dz, rgb(0x4e321e, ((dx + dz) % 2) * 6 - 3, 0, -2), 'timber');
      } else if (r >= 2.2) {
        const ringTone = Math.round(Math.sin(r * 3.0) * 10);
        g.set(cx + dx, 10, cz + dz, rgb(0x8e643e, ringTone, ringTone * 0.7, ringTone * 0.4), 'endgrain');
      } else {
        const ringTone = Math.round(Math.cos(r * 3.5) * 10);
        g.set(cx + dx, 10, cz + dz, rgb(0x744c2c, ringTone, ringTone * 0.6, ringTone * 0.3), 'endgrain');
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
  const prioMap = { timber: 1, endgrain: 2, brass: 3 };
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
