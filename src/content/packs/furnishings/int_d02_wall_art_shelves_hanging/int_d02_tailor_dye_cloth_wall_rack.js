/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_tailor_dye_cloth_wall_rack.js
 * INT-D02 Slice W4: Tailor Dyed-Cloth Roll Wall Rack.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_tailor_dye_cloth_wall_rack';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '裁缝染布匹壁挂长架';
export const displayNameEn = 'Tailor Dyed-Cloth Roll Wall Rack';

const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'silk', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.18,
  roomTypes: Object.freeze(['shop', 'workshop']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_shelf',
  'universal',
  'wall',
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
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'display',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function timberShade(x, y, z) {
  const n = Math.sin(x * 0.8 + y * 1.9 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x4d311c, 0x8b5d36, clamp(0.24 + n * 0.66, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 1.9 + y * 2.2 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x8e6b22, 0xe7c15b, clamp(0.3 + s * 0.6, 0, 1));
}

function clothShade(idx, x, y, z) {
  const n = Math.sin(x * 1.4 + y * 1.5 + z * 1.6) * 0.5 + 0.5;
  const palettes = [
    [0x6e1a24, 0xb83644], // scarlet
    [0x1d2e5c, 0x4666ab], // indigo
    [0xa8761c, 0xe6b54c], // saffron
    [0x1c5942, 0x4ca683], // jade
  ];
  const [dark, light] = palettes[idx % palettes.length];
  return mixHex(dark, light, clamp(0.24 + n * 0.66, 0, 1));
}

function buildGrid() {
  const W = 42; // 1.3125m
  const H = 31; // 0.96875m
  const D = 10; // 0.3125m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Carved timber wall frame uprights grounded at y=0
  for (const sx of [0, 1, W - 2, W - 1]) {
    for (let y = 0; y <= 30; y++) {
      for (let z = 0; z <= 6; z++) {
        g.set(sx, y, z, timberShade(sx, y, z), 'timber');
      }
    }
  }
  // Rear cross braces
  for (let x = 2; x < W - 2; x++) {
    for (const y of [4, 15, 26, 29, 30]) {
      g.set(x, y, 0, timberShade(x, y, 0), 'timber');
      if (y === 29 || y === 30) g.set(x, y, 1, timberShade(x, y, 1), 'timber');
    }
  }

  // 3 rungs holding cylindrical rolled bolts of dyed fabric & silk with brass end-caps & draping cloth ends
  const rungs = [
    { cy: 6, color: 0, mat: 'fabric', drapeX: 10 },
    { cy: 15, color: 1, mat: 'silk', drapeX: 25 },
    { cy: 24, color: 2, mat: 'fabric', drapeX: 15 },
  ];
  for (let ri = 0; ri < rungs.length; ri++) {
    const r = rungs[ri];
    const cz = 5;
    // Inner timber dowel rod with brass end-caps
    for (let x = 1; x < W - 1; x++) {
      g.set(x, r.cy, cz, timberShade(x, r.cy, cz), 'timber');
    }
    for (const ex of [2, 3, W - 4, W - 3]) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dy) + Math.abs(dz) > 1) continue;
          g.set(ex, r.cy + dy, cz + dz, brassShade(ex, r.cy + dy, cz + dz), 'brass');
        }
      }
    }
    // Cylindrical cloth bolt (2 color sections on upper rung for jade + saffron)
    for (let x = 4; x < W - 4; x++) {
      const cIdx = ri === 2 && x >= 21 ? 3 : r.color;
      const matKey = ri === 2 && x >= 21 ? 'silk' : r.mat;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          const d = Math.hypot(dy, dz);
          if (d > 2.25) continue;
          const y = r.cy + dy;
          const z = cz + dz;
          g.set(x, y, z, clothShade(cIdx, x, y, z), matKey);
        }
      }
    }
    // Short draping cloth swatch hanging down front (+Z) of each roll
    for (let x = r.drapeX; x <= r.drapeX + 5; x++) {
      const cIdx = ri === 2 && x >= 21 ? 3 : r.color;
      const matKey = ri === 2 && x >= 21 ? 'silk' : r.mat;
      const drapeLen = 4 + (ri === 0 ? -1 : 0);
      for (let dy = 0; dy < drapeLen; dy++) {
        const y = r.cy - 1 - dy;
        if (y < 0) continue;
        g.set(x, y, 7, clothShade(cIdx, x, y, 7), matKey);
        if (dy < drapeLen - 1) g.set(x, y, 8, clothShade(cIdx, x, y, 8), matKey);
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, VOXEL_SIZE * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let hex = 0, mat = MATERIAL_KEYS[0], best = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      const mk = src.materialKeys[(c >>> 24) - 1] || MATERIAL_KEYS[0];
      const sc = (mk === 'brass' ? 9 : mk === 'silk' ? 7 : mk === 'fabric' ? 5 : 1) + oz;
      if (sc > best) { best = sc; hex = c & 0xffffff; mat = mk; }
    }
    if (hex) dst.set(x, y, z, hex, mat);
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : { ...maybeCtx, ...maybeOpts };
  const isLod1 = Number(opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const g0 = buildGrid();
  const targetGrid = isLod1 ? downsampleLod1(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    worldRole: 'display',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    interiorPlacement,
    worldTags,
    atomicSpec,
    furnishingMeta,
    dryShell: true,
    dryShellOnly: true,
  });
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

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
