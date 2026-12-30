import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_hanging_arcane_brass_astrolabe';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '悬顶黄铜星盘秘法吊饰';
export const displayNameEn = 'Suspended Arcane Brass Astrolabe';

const MATERIAL_KEYS = Object.freeze(['brass', 'forged_metal', 'emissive_rune']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['study', 'library', 'sanctuary']),
  cultures: Object.freeze(['morningstar', 'ironvein']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'ceiling_hanging',
  'neutral_astral_monastic_order', 'commonwealth_copperanvil', 'ceiling',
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

function drawRing(g, cx, cy, cz, radius, normalAxis, colHex, mat, degTeeth = false) {
  const steps = 96;
  let prev = null;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const c = Math.cos(a) * radius;
    const s = Math.sin(a) * radius;
    let x = cx, y = cy, z = cz;
    if (normalAxis === 'z') { x += c; y += s; }
    else if (normalAxis === 'x') { y += s; z += c; }
    else if (normalAxis === 'y') { x += c; z += s; }
    else if (normalAxis === 'diag') { x += c * 0.707; y += s; z += c * 0.707; }
    const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
    const shade = (Math.sin(a * 4) * 10);
    if (prev) link6(g, prev[0], prev[1], prev[2], ix, iy, iz, rgb(colHex, shade, shade * 0.8, -2), mat);
    prev = [ix, iy, iz];
    if (degTeeth && i % 8 === 0) {
      g.set(ix, iy + (s >= 0 ? 1 : -1), iz, rgb(0xecd06c, 10, 8, 0), mat);
    }
  }
}

function buildGrid() {
  const W = 26, H = 34, D = 26;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 13, cy = 14, cz = 13;

  // Forged metal ceiling mount canopy plate
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      if (Math.hypot(dx, dz) > 3.2) continue;
      g.set(cx + dx, 33, cz + dz, rgb(0x3a4048, (dx + dz) * 3, 2, 4), 'forged_metal');
      if (Math.hypot(dx, dz) <= 1.8) g.set(cx + dx, 32, cz + dz, rgb(0x525a64, 6, 4, 6), 'forged_metal');
    }
  }

  // Central vertical forged_metal suspension rod down through astrolabe pole to plumb finial (y=0)
  for (let y = 0; y <= 32; y++) {
    const isFinial = y <= 3;
    const isBrassCollar = (y === 25 || y === 26 || y === 3 || y === 4);
    const mat = isBrassCollar ? 'brass' : 'forged_metal';
    const col = isBrassCollar ? 0xd8b04c : 0x525a64;
    g.set(cx, y, cz, rgb(col, (y % 2) * 6 - 3, 4, 2), mat);
    if (isFinial && y >= 1 && y <= 2) {
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        g.set(cx + dx, y, cz + dz, rgb(0xd4aa44, 6, 4, -2), 'brass');
      }
    }
  }

  // Interlocking 3-ring spherical brass armillary astrolabe with degree teeth
  drawRing(g, cx, cy, cz, 10.5, 'z',    0xd8aa44, 'brass', true);  // meridian ring
  drawRing(g, cx, cy, cz, 10.5, 'x',    0xc89638, 'brass', false); // orthogonal meridian
  drawRing(g, cx, cy, cz, 10.5, 'y',    0xe2b852, 'brass', true);  // equatorial ring
  drawRing(g, cx, cy, cz, 7.6,  'diag', 0xd4a442, 'brass', false); // tilted ecliptic ring

  // Glowing cyan-gold emissive_rune astral core sphere
  for (let dy = -2; dy <= 2; dy++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > 2.3) continue;
        const glow = Math.round((2.3 - d) * 14);
        g.set(cx + dx, cy + dy, cz + dz, rgb(0x74e4ff, glow, glow, glow + 6), 'emissive_rune');
      }
    }
  }

  // 4 orbiting star nodes attached to equatorial & ecliptic rings
  const starPts = [
    [cx + 10, cy, cz], [cx - 10, cy, cz],
    [cx, cy, cz + 10], [cx, cy, cz - 10],
  ];
  for (const [sx, sy, sz] of starPts) {
    g.set(sx, sy + 1, sz, rgb(0xb8f4ff, 12, 14, 18), 'emissive_rune');
    g.set(sx, sy - 1, sz, rgb(0x88dcff, 8, 10, 14), 'emissive_rune');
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
  const prioMap = { brass: 1, forged_metal: 2, emissive_rune: 3 };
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
