/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_corner_coat_cloak_stand_rack.js
 * INT-D03 Slice W4: Corner Wooden Coat and Cloak Stand.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_corner_coat_cloak_stand_rack';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '墙角挂衣披风立架';
export const displayNameEn = 'Corner Wooden Coat and Cloak Stand';

const MATERIAL_KEYS = Object.freeze(['timber', 'brass', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.15,
  roomTypes: Object.freeze(['inn_hall', 'cottage', 'parlor', 'tavern']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'storage',
  'interior',
  'seating_furniture',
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

function oakShade(x, y, z) {
  const n = Math.sin(x * 0.9 + y * 1.9 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x472d18, 0x895b34, clamp(0.24 + n * 0.66, 0, 1));
}

function brassShade(x, y, z) {
  const s = Math.sin(x * 2.0 + y * 1.9 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x947024, 0xebc65f, clamp(0.32 + s * 0.6, 0, 1));
}

function scarfShade(x, y, z) {
  const weave = Math.sin(x * 1.8 + y * 1.5 + z * 1.6) * 0.5 + 0.5;
  const isStripe = (y % 4 === 0);
  if (isStripe) return mixHex(0x8e6b2a, 0xd4a654, clamp(0.3 + weave * 0.55, 0, 1));
  return mixHex(0x3a4d3f, 0x62806a, clamp(0.25 + weave * 0.62, 0, 1));
}

function buildGrid() {
  const W = 10; // 0.625m
  const H = 30; // 1.875m
  const D = 10; // 0.625m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 4;
  const cz = 4;

  // 4-footed splayed bentwood tripod-cross base (y=0..4)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let s = 1; s <= 4; s++) {
      const y = 4 - s;
      const x = cx + dx * s;
      const z = cz + dz * s;
      if (x >= 0 && x < W && z >= 0 && z < D && y >= 0) {
        g.set(x, y, z, oakShade(x, y, z), 'timber');
        g.set(x, y + 1, z, oakShade(x, y + 1, z), 'timber');
      }
    }
  }

  // Lower brass-trimmed umbrella ring (y=7)
  for (let x = 2; x <= 6; x++) {
    for (let z = 2; z <= 6; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 1.8 && d <= 2.5) {
        g.set(x, 7, z, brassShade(x, 7, z), 'brass');
      }
    }
  }
  // Connect umbrella ring to central pillar
  g.set(cx + 1, 7, cz, brassShade(cx + 1, 7, cz), 'brass');
  g.set(cx - 1, 7, cz, brassShade(cx - 1, 7, cz), 'brass');
  g.set(cx, 7, cz + 1, brassShade(cx, 7, cz + 1), 'brass');
  g.set(cx, 7, cz - 1, brassShade(cx, 7, cz - 1), 'brass');

  // Turned central timber pillar (y=1..28) with subtle turned rings
  for (let y = 1; y <= 28; y++) {
    g.set(cx, y, cz, oakShade(cx, y, cz), 'timber');
    g.set(cx + 1, y, cz, oakShade(cx + 1, y, cz), 'timber');
    g.set(cx, y, cz + 1, oakShade(cx, y, cz + 1), 'timber');
    g.set(cx + 1, y, cz + 1, oakShade(cx + 1, y, cz + 1), 'timber');
    if (y === 12 || y === 21 || y === 25) {
      g.set(cx, y, cz, brassShade(cx, y, cz), 'brass');
      g.set(cx + 1, y, cz + 1, brassShade(cx + 1, y, cz + 1), 'brass');
    }
  }
  // Brass finial crown at y=29
  g.set(cx, 29, cz, brassShade(cx, 29, cz), 'brass');
  g.set(cx + 1, 29, cz, brassShade(cx + 1, 29, cz), 'brass');

  // Upper crown of 6 curved brass coat/hat hooks (lower +X hook moved to -X to clear hanging scarf)
  const hooks = [
    [1, 0, 26], [-1, 0, 26], [0, 1, 26], [0, -1, 26],
    [-1, 0, 22], [0, -1, 22],
  ];
  for (const [dx, dz, hy] of hooks) {
    const bx = dx > 0 ? cx + 1 : cx;
    const bz = dz > 0 ? cz + 1 : cz;
    for (let s = 1; s <= 2; s++) {
      g.set(bx + dx * s, hy, bz + dz * s, brassShade(bx + dx * s, hy, bz + dz * s), 'brass');
    }
    g.set(bx + dx * 3, hy + 1, bz + dz * 3, brassShade(bx + dx * 3, hy + 1, bz + dz * 3), 'brass');
  }

  // 1 draped wool fabric traveler scarf hanging naturally from the +X upper hook (x=7..8, y=13..25)
  for (let y = 13; y <= 25; y++) {
    const sway = y <= 17 ? 1 : 0;
    const sx = clamp(7 + sway, 0, W - 1);
    g.set(sx, y, 4, scarfShade(sx, y, 4), 'fabric');
    g.set(sx, y, 5, scarfShade(sx, y, 5), 'fabric');
  }
  // Orthogonal 6-connected bridge at y=17..18 so scarf tail survives pruning down to y=13
  for (const by of [17, 18]) {
    for (const bx of [7, 8]) {
      g.set(bx, by, 4, scarfShade(bx, by, 4), 'fabric');
      g.set(bx, by, 5, scarfShade(bx, by, 5), 'fabric');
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
      const sc = (mk === 'brass' ? 7 : mk === 'fabric' ? 5 : 1) + oy;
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
    worldRole: 'storage',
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
