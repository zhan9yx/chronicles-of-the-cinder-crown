import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_hanging_nautical_glass_floats';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港渔网玻璃浮球吊饰';
export const displayNameEn = 'Greyharbor Netted Glass Float Hanging';

const MATERIAL_KEYS = Object.freeze(['glass', 'thatch', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['harbor_inn', 'tavern', 'shop']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'ceiling_hanging',
  'kingdom_greyharbor_south', 'ceiling',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['ceiling']),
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

function drawNettedFloat(g, fx, fy, fz, rad, glassHex) {
  const rCeil = Math.ceil(rad);
  for (let dy = -rCeil; dy <= rCeil; dy++) {
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > rad + 0.25) continue;
        // Thin hollow-ish shell with rope netting criss-crossing surface
        if (d < rad - 1.15) continue;
        const lon = Math.atan2(dz, dx);
        const lat = Math.asin(clamp(dy / Math.max(0.01, d), -1, 1));
        const isNet = (Math.abs(Math.sin(lon * 3 + lat * 2)) < 0.22) ||
                      (Math.abs(Math.sin(lon * 3 - lat * 2)) < 0.22);
        if (isNet && d >= rad - 0.55) {
          g.set(fx + dx, fy + dy, fz + dz, rgb(0xc2a46e, (dy * 4), 4, -2), 'thatch');
        } else {
          const highlight = Math.round((dx * 0.4 + dy * 0.6 + dz * 0.5) * 8);
          g.set(fx + dx, fy + dy, fz + dz, rgb(glassHex, highlight, highlight + 4, highlight + 6), 'glass');
        }
      }
    }
  }
}

function buildGrid() {
  const W = 24, H = 33, D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 12, cz = 8;

  // Brass ceiling swivel plate & ring
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.hypot(dx, dz) > 2.2) continue;
      g.set(cx + dx, 32, cz + dz, rgb(0xc89a3d, (dx + dz) * 4, 4, -2), 'brass');
    }
  }
  for (let y = 27; y <= 31; y++) {
    g.set(cx, y, cz, rgb(0xd8aa48, (y % 2) * 8 - 4, 6, -2), 'brass');
  }
  // Thick knotted hemp rope master collar
  for (let dy = 25; dy <= 27; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        g.set(cx + dx, dy, cz + dz, rgb(0xc4a468, (dx + dz) * 6, 4, -2), 'thatch');
      }
    }
  }

  // Staggered 3D cluster of 4 sea-foam, aqua & cobalt glass floats wrapped in rope netting
  const floats = [
    { x: 11, y: 20, z: 8,  r: 3.6, col: 0x56b49e }, // sea-foam green
    { x: 16, y: 15, z: 10, r: 3.2, col: 0x3ea2be }, // aqua
    { x: 8,  y: 12, z: 6,  r: 3.2, col: 0x2c68a4 }, // cobalt
    { x: 13, y: 5,  z: 8,  r: 4.1, col: 0x62c4a8 }, // large lowest sea-glass float
  ];

  // Connect master collar -> each float -> bottom tassel grounded at y=0
  for (const f of floats) {
    link6(g, cx, 25, cz, f.x, f.y + Math.floor(f.r), f.z, rgb(0xb89a62, 0, 2, -2), 'thatch');
    drawNettedFloat(g, f.x, f.y, f.z, f.r, f.col);
  }
  // Secondary hemp cords linking cluster together
  link6(g, 11, 17, 8, 16, 15, 10, rgb(0xbca068, 4, 2, 0), 'thatch');
  link6(g, 11, 17, 8, 8, 12, 6, rgb(0xbca068, 4, 2, 0), 'thatch');
  link6(g, 8, 10, 6, 13, 9, 8, rgb(0xbca068, 4, 2, 0), 'thatch');
  link6(g, 16, 13, 10, 13, 9, 8, rgb(0xbca068, 4, 2, 0), 'thatch');

  // Bottom mariner's knot tassel reaching y = 0
  for (let y = 0; y <= 1; y++) {
    g.set(13, y, 8, rgb(0xc8aa70, 6, 4, 0), 'thatch');
    g.set(12, y, 8, rgb(0xb09258, 0, 0, -2), 'thatch');
    g.set(14, y, 8, rgb(0xb09258, 0, 0, -2), 'thatch');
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
  const prioMap = { thatch: 1, glass: 2, brass: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'thatch';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'thatch';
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
