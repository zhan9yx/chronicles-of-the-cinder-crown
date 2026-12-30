import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_tavern_wool_hearth_rug_s';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '酒馆暖炉羊毛小地毯';
export const displayNameEn = 'Tavern Hearth Wool Rug Small';

const MATERIAL_KEYS = Object.freeze(['brass', 'fur', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.15,
  roomTypes: Object.freeze(['tavern', 'inn_room', 'cottage']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center', 'floor_hearth_apron']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'kingdom_morningstar',
  'universal',
  'floor',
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
  packId: 'pack_furnishings_int_d01_rugs_curtains_tapestries',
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

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) | 0;
  return (Math.imul(n, 1274126177) ^ (Math.imul(n, 1274126177) >>> 16)) >>> 0;
}

function tint(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + Math.round(dr)));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + Math.round(dg)));
  const b = Math.max(0, Math.min(255, (hex & 255) + Math.round(db)));
  return (r << 16) | (g << 8) | b;
}

function noise(x, y, z, amp = 8) {
  return ((hash3(x, y, z) & 0xff) / 255 - 0.5) * 2 * amp;
}

function buildGrid() {
  // ~1.30m x 0.90m at 0.03125m pitch: 42 x 29 vox (including combed end fringes along X)
  const W = 42;
  const H = 3;
  const D = 29;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const x0 = 2;
  const x1 = W - 3; // rug body X: 2..39 (38 vox)
  const z0 = 0;
  const z1 = D - 1; // rug body Z: 0..28 (29 vox)
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;

  // y = 0: grounded woven backing + 3D combed fringe tassels on X ends + corner bindings
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const n = noise(x, 0, z, 6);
      const isEdge = x === x0 || x === x1 || z === z0 || z === z1;
      const base = isEdge ? 0x3b241c : 0x4a2f24;
      g.set(x, 0, z, tint(base, n, n * 0.7, n * 0.5), 'fabric');
    }
    // Combed 3D end fringe tassels (alternating 1v strands separated by air gaps, strictly 6-connected to x0/x1)
    if (z % 2 === 0 && z >= 1 && z <= D - 2) {
      const nL = noise(0, 0, z, 10);
      const nR = noise(W - 1, 0, z, 10);
      const fringeLen = (z % 4 === 0) ? 2 : 1;
      for (let d = 1; d <= fringeLen; d++) {
        g.set(x0 - d, 0, z, tint(0xc9b28a, nL, nL * 0.9, nL * 0.6), 'fabric');
        g.set(x1 + d, 0, z, tint(0xc9b28a, nR, nR * 0.9, nR * 0.6), 'fabric');
      }
    }
  }

  // y = 1: warm burgundy/ochre hearth-diamond wool weave field
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const n = noise(x, 1, z, 9);
      const weave = ((x + z) & 1) === 0 ? 4 : -4;
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const manhattan = dx / 11 + dz / 8;
      const edgeDist = Math.min(x - x0, x1 - x, z - z0, z1 - z);
      let col;
      if (edgeDist === 0 || edgeDist === 1) {
        col = tint(0x521d20, n + weave, n * 0.6, n * 0.5); // deep burgundy hem
      } else if (edgeDist === 2) {
        col = tint(0xc9923d, n + weave, n * 0.8, n * 0.4); // ochre inner frame line
      } else if (edgeDist === 3) {
        col = tint(0x2d1f1b, n + weave, n * 0.6, n * 0.5); // charcoal keyline
      } else if (manhattan < 0.42) {
        col = tint(0xe0b25c, n + weave, n * 0.8, n * 0.5); // hearth gold center
      } else if (manhattan < 0.72) {
        col = tint(0x7c2326, n + weave, n * 0.6, n * 0.5); // rich burgundy ring
      } else if (manhattan < 0.92) {
        col = tint(0xd4c29a, n + weave, n * 0.9, n * 0.6); // cream wool diamond band
      } else if (Math.abs(Math.round(dx) - Math.round(dz)) <= 1 && dx >= 7 && dx <= 15 && dz >= 4 && dz <= 10) {
        col = tint(0xc48b3b, n + weave, n * 0.8, n * 0.4); // corner chevron accents
      } else {
        col = tint(0x6e2624, n + weave, n * 0.6, n * 0.4); // madder red wool field
      }
      g.set(x, 1, z, col, 'fabric');
    }
  }

  // y = 2: +1v proud raised braided border frame & central diamond medallion
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const edgeDist = Math.min(x - x0, x1 - x, z - z0, z1 - z);
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const manhattan = dx / 8.5 + dz / 6.2;
      const n = noise(x, 2, z, 8);
      if (edgeDist === 1 || edgeDist === 2) {
        const braid = ((x + z) % 3 === 0) ? 0xdba84f : 0x8f2e2c;
        g.set(x, 2, z, tint(braid, n, n * 0.7, n * 0.4), 'fabric');
      } else if (manhattan >= 0.62 && manhattan <= 0.88) {
        g.set(x, 2, z, tint(0xdca952, n, n * 0.8, n * 0.5), 'fabric');
      } else if (manhattan <= 0.3) {
        g.set(x, 2, z, tint(0x9a2a28, n, n * 0.6, n * 0.5), 'fabric');
      }
    }
  }

  // Corner fur leather bindings + brass corner rivets/clench plates (active in g0 and LOD1)
  for (const [cxCorner, czCorner] of [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
  ]) {
    const sx = cxCorner === x0 ? 1 : -1;
    const sz = czCorner === z0 ? 1 : -1;
    for (let i = 0; i <= 2; i++) {
      g.set(cxCorner + sx * i, 1, czCorner, tint(0x5c3a24, noise(cxCorner, 1, i, 5), 0, 0), 'fur');
      g.set(cxCorner, 1, czCorner + sz * i, tint(0x5c3a24, noise(i, 1, czCorner, 5), 0, 0), 'fur');
    }
    g.set(cxCorner, 2, czCorner, tint(0xd4a44a, 6, 4, -2), 'brass');
    g.set(cxCorner + sx, 2, czCorner, tint(0xc9963e, 0, -2, -2), 'brass');
    g.set(cxCorner, 2, czCorner + sz, tint(0xc9963e, 0, -2, -2), 'brass');
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { brass: 3, fur: 2, fabric: 1 };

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
        let bestRgb = 0;
        let bestKey = null;
        let bestPrio = -1;
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const idx = sx + sy * src._strideY + sz * src._strideZ;
                const val = src.cells[idx];
                if (!val) continue;
                const mIdx = (val >>> 24) & 0xff;
                const mk = src.materialKeys[mIdx - 1] || 'fabric';
                const prio = MAT_PRIORITY[mk] || 0;
                if (prio > bestPrio) {
                  bestPrio = prio;
                  bestKey = mk;
                  bestRgb = val & 0xffffff;
                }
              }
            }
          }
        }
        if (bestKey) dst.set(x, y, z, bestRgb, bestKey);
      }
    }
  }
  dst.pruneFloatingVoxels();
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
