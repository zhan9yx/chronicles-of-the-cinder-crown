import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_tavern_wool_hearth_rug_m';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '酒馆暖炉羊毛中地毯';
export const displayNameEn = 'Tavern Hearth Wool Rug Medium';

const MATERIAL_KEYS = Object.freeze(['brass', 'silk', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['tavern', 'common_hall']),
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
  // ~1.85m x 1.30m at 0.03125m pitch: 59 x 42 vox (including combed end fringes along X)
  const W = 59;
  const H = 3;
  const D = 42;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const x0 = 2;
  const x1 = W - 3; // rug body X: 2..56 (55 vox)
  const z0 = 0;
  const z1 = D - 1; // rug body Z: 0..41 (42 vox)
  const cz = (z0 + z1) * 0.5;
  const cLeft = 20;
  const cRight = 38;

  // y = 0: grounded woven backing + combed 3D end fringes on both X ends
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const n = noise(x, 0, z, 6);
      const isEdge = x === x0 || x === x1 || z === z0 || z === z1;
      g.set(x, 0, z, tint(isEdge ? 0x3a2219 : 0x4b2f24, n, n * 0.7, n * 0.5), 'fabric');
    }
    if (z % 2 === 0 && z >= 1 && z <= D - 2) {
      const nL = noise(0, 0, z, 10);
      const nR = noise(W - 1, 0, z, 10);
      const fringeLen = (z % 4 === 0) ? 2 : 1;
      for (let d = 1; d <= fringeLen; d++) {
        g.set(x0 - d, 0, z, tint(0xd1bc94, nL, nL * 0.9, nL * 0.6), 'fabric');
        g.set(x1 + d, 0, z, tint(0xd1bc94, nR, nR * 0.9, nR * 0.6), 'fabric');
      }
    }
  }

  // y = 1: multi-panel tavern geometric hearth weave with silk embroidered accent border
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const n = noise(x, 1, z, 9);
      const weave = ((x + z) & 1) === 0 ? 4 : -4;
      const edgeDist = Math.min(x - x0, x1 - x, z - z0, z1 - z);
      const dL = Math.hypot((x - cLeft) / 8.2, (z - cz) / 8.2);
      const dR = Math.hypot((x - cRight) / 8.2, (z - cz) / 8.2);
      const starL = Math.abs(x - cLeft) / 7.5 + Math.abs(z - cz) / 7.5;
      const starR = Math.abs(x - cRight) / 7.5 + Math.abs(z - cz) / 7.5;
      const dMin = Math.min(dL, dR);
      const sMin = Math.min(starL, starR);

      if (edgeDist === 2 || edgeDist === 3) {
        const silkAlt = ((x + z) % 2 === 0) ? 0xd9a848 : 0xb8762c;
        g.set(x, 1, z, tint(silkAlt, n, n * 0.8, n * 0.4), 'silk');
      } else if (edgeDist <= 1) {
        g.set(x, 1, z, tint(0x4e1a1d, n + weave, n * 0.6, n * 0.5), 'fabric');
      } else if (edgeDist === 4) {
        g.set(x, 1, z, tint(0x281c18, n + weave, n * 0.6, n * 0.5), 'fabric');
      } else if (Math.abs(x - 29) <= 1 && z >= 6 && z <= D - 7) {
        g.set(x, 1, z, tint(0xc9933c, n + weave, n * 0.8, n * 0.5), 'silk'); // center panel divider
      } else if (sMin < 0.48) {
        g.set(x, 1, z, tint(0xe6be68, n + weave, n * 0.8, n * 0.5), 'silk'); // twin star cores
      } else if (sMin < 0.82) {
        g.set(x, 1, z, tint(0x822427, n + weave, n * 0.6, n * 0.5), 'fabric');
      } else if (dMin < 1.02) {
        g.set(x, 1, z, tint(0xd8c6a0, n + weave, n * 0.9, n * 0.6), 'fabric');
      } else if (edgeDist <= 6) {
        g.set(x, 1, z, tint(0x5e2221, n + weave, n * 0.6, n * 0.4), 'fabric');
      } else {
        g.set(x, 1, z, tint(0x732927, n + weave, n * 0.6, n * 0.4), 'fabric');
      }
    }
  }

  // y = 2: +1v raised braided border & twin hearth star medallions
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const edgeDist = Math.min(x - x0, x1 - x, z - z0, z1 - z);
      const n = noise(x, 2, z, 8);
      const starL = Math.abs(x - cLeft) / 6.2 + Math.abs(z - cz) / 6.2;
      const starR = Math.abs(x - cRight) / 6.2 + Math.abs(z - cz) / 6.2;
      const sMin = Math.min(starL, starR);
      if (edgeDist === 2) {
        g.set(x, 2, z, tint(((x + z) % 3 === 0) ? 0xe0b254 : 0x8f2c2a, n, n * 0.7, n * 0.4), 'silk');
      } else if (edgeDist === 3) {
        g.set(x, 2, z, tint(0x6e2322, n, n * 0.6, n * 0.4), 'fabric');
      } else if (sMin >= 0.56 && sMin <= 0.85) {
        g.set(x, 2, z, tint(0xdca952, n, n * 0.8, n * 0.5), 'silk');
      } else if (sMin <= 0.28) {
        g.set(x, 2, z, tint(0xa32d2b, n, n * 0.6, n * 0.5), 'fabric');
      } else if (Math.abs(x - 29) === 0 && (z >= 10 && z <= D - 11 && z % 2 === 0)) {
        g.set(x, 2, z, tint(0xd4a148, n, n * 0.7, n * 0.4), 'silk');
      }
    }
  }

  // Polished brass corner clench plates at all 4 corners (y=1..2)
  for (const [cxCorner, czCorner] of [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
  ]) {
    const sx = cxCorner === x0 ? 1 : -1;
    const sz = czCorner === z0 ? 1 : -1;
    for (let i = 0; i <= 2; i++) {
      g.set(cxCorner + sx * i, 1, czCorner, tint(0xc9963e, i * 4, i * 2, -2), 'brass');
      g.set(cxCorner, 1, czCorner + sz * i, tint(0xc9963e, i * 4, i * 2, -2), 'brass');
    }
    g.set(cxCorner, 2, czCorner, tint(0xe0b55a, 6, 4, -2), 'brass');
    g.set(cxCorner + sx, 2, czCorner, tint(0xd4a44a, 0, -2, -2), 'brass');
    g.set(cxCorner, 2, czCorner + sz, tint(0xd4a44a, 0, -2, -2), 'brass');
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { brass: 3, silk: 2, fabric: 1 };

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
