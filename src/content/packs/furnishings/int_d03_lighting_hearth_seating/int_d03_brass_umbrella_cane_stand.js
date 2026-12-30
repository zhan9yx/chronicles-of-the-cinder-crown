import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_brass_umbrella_cane_stand';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '黄铜伞筒手杖立桶';
export const displayNameEn = 'Brass Umbrella and Walking-Cane Stand';

const MATERIAL_KEYS = Object.freeze(['brass', 'timber', 'fabric', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.1,
  roomTypes: Object.freeze(['inn_hall', 'parlor', 'manor_hall']),
  cultures: Object.freeze(['morningstar', 'freeport']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing', 'storage', 'interior', 'seating_furniture',
  'kingdom_morningstar', 'kingdom_greyharbor_south', 'floor',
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

function link6(g, x0, y0, z0, x1, y1, z1, col, mat) {
  let x = Math.round(x0), y = Math.round(y0), z = Math.round(z0);
  const tx = Math.round(x1), ty = Math.round(y1), tz = Math.round(z1);
  g.set(x, y, z, col, mat);
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x), dy = Math.abs(ty - y), dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    g.set(x, y, z, col, mat);
  }
}

function buildGrid() {
  const W = 12, H = 25, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 5.5, cz = 5.5;

  // Closed hammered-brass drip-pan base (y=0..1)
  for (let dz = 0; dz < D; dz++) {
    for (let dx = 0; dx < W; dx++) {
      const r = Math.hypot(dx - cx, dz - cz);
      if (r <= 4.7) {
        const hammer = ((dx * 3 + dz * 5) % 3 - 1) * 7;
        g.set(dx, 0, dz, rgb(0x9e7428, hammer, hammer * 0.7, -4), 'brass');
      }
      if (r <= 4.3) {
        const hammer = ((dx * 5 + dz * 3) % 3 - 1) * 7;
        g.set(dx, 1, dz, rgb(0xb88c34, hammer, hammer * 0.7, -2), 'brass');
      }
    }
  }

  // Physically HOLLOW open-top cylindrical/octagonal hammered brass stand (y=2..17)
  // Leaves >= 20 enclosed interior air cells!
  for (let y = 2; y <= 17; y++) {
    const isBand = (y === 3 || y === 15 || y === 17);
    const rOuter = isBand ? 4.4 : 4.0;
    const rInner = 2.9;
    for (let dz = 0; dz < D; dz++) {
      for (let dx = 0; dx < W; dx++) {
        const r = Math.hypot(dx - cx, dz - cz);
        if (r > rOuter || r < rInner) continue;
        // Subtle openwork geometric band near rim (y=14) leaving open ventilation slots
        if (y === 14 && ((dx + dz) % 3 === 0) && r > rInner + 0.2) continue;
        const hammer = ((dx * 7 + y * 5 + dz * 3) % 5 - 2) * 5;
        const baseHex = isBand ? 0xe0b650 : 0xc89a3d;
        g.set(dx, y, dz, rgb(baseHex, hammer, hammer * 0.8, -2), 'brass');
      }
    }
  }

  // Lion-ring brass side handles at x=0 and x=11 around y=11..13
  for (const sideX of [0, 11]) {
    g.set(sideX, 13, 4, rgb(0xdcb24a, 8, 5, -2), 'brass');
    g.set(sideX, 13, 5, rgb(0xe4bc56, 10, 6, -2), 'brass');
    g.set(sideX, 13, 6, rgb(0xe4bc56, 10, 6, -2), 'brass');
    g.set(sideX, 13, 7, rgb(0xdcb24a, 8, 5, -2), 'brass');
    g.set(sideX, 12, 4, rgb(0xd0a23c, 6, 4, -2), 'brass');
    g.set(sideX, 12, 7, rgb(0xd0a23c, 6, 4, -2), 'brass');
    g.set(sideX, 11, 4, rgb(0xb88c34, 4, 2, -2), 'brass');
    g.set(sideX, 11, 5, rgb(0xb88c34, 4, 2, -2), 'brass');
    g.set(sideX, 11, 6, rgb(0xb88c34, 4, 2, -2), 'brass');
    g.set(sideX, 11, 7, rgb(0xb88c34, 4, 2, -2), 'brass');
    // Connect rings cleanly into cylinder outer wall
    const wallX = sideX === 0 ? 1 : 10;
    g.set(wallX, 13, 5, rgb(0xd8ae48, 8, 6, -2), 'brass');
    g.set(wallX, 13, 6, rgb(0xd8ae48, 8, 6, -2), 'brass');
  }

  // 1 carved crook-handle timber walking cane leaning inside rim (y=1..24)
  link6(g, 4, 1, 5, 3, 21, 5, rgb(0x6e472a, 6, 4, 0), 'timber');
  // Curved crook handle arching over rim at y=22..24
  g.set(3, 22, 5, rgb(0x7c5030, 8, 4, 0), 'timber');
  g.set(3, 23, 5, rgb(0x8a5b36, 10, 6, 0), 'timber');
  g.set(3, 24, 5, rgb(0x8a5b36, 10, 6, 0), 'timber');
  g.set(4, 24, 5, rgb(0x8a5b36, 10, 6, 0), 'timber');
  g.set(5, 24, 5, rgb(0x7c5030, 6, 4, -2), 'timber');
  g.set(5, 23, 5, rgb(0x6e472a, 4, 2, -2), 'timber');

  // 1 rolled navy fabric umbrella with iron ferrule leaning inside rim (y=1..23)
  link6(g, 7, 1, 6, 8, 20, 6, rgb(0x203254, 4, 4, 8), 'fabric');
  // Iron ferrule tip at base + handle tip at top
  g.set(7, 1, 6, rgb(0x565e68, 10, 10, 12), 'iron');
  g.set(8, 21, 6, rgb(0x5c646e, 10, 10, 12), 'iron');
  g.set(8, 22, 6, rgb(0x4a525c, 6, 6, 8), 'iron');
  g.set(8, 23, 6, rgb(0x4a525c, 6, 6, 8), 'iron');
  g.set(9, 23, 6, rgb(0x4a525c, 6, 6, 8), 'iron');
  // Rolled canopy thickness mid-height
  for (let y = 10; y <= 17; y++) {
    const ux = y < 14 ? 7 : 8;
    g.set(ux, y, 7, rgb(0x263c62, (y % 2) * 8 - 4, 4, 8), 'fabric');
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
  const prioMap = { brass: 1, timber: 2, fabric: 3, iron: 4 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'brass';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'brass';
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
