import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_hanging_dried_flower_garland';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '梁下干花香草彩带花环';
export const displayNameEn = 'Ceiling Hanging Dried Flower Garland';

const MATERIAL_KEYS = Object.freeze(['foliage', 'silk', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['cottage', 'apothecary', 'parlor']),
  cultures: Object.freeze(['verdant', 'universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'ceiling_hanging',
  'concord_emerald_bough', 'universal', 'ceiling',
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

function buildGrid() {
  const W = 44, H = 25, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cz = 5.5;
  const mountY = 20;

  // Twin carved timber ceiling mounts rising to maxY
  for (const mx of [5, 38]) {
    for (let y = mountY; y <= 24; y++) {
      g.set(mx, y, 5, rgb(0x5a3e28, (y - 20) * 4, 2, -2), 'timber');
      g.set(mx, y, 6, rgb(0x6e4c32, (y - 20) * 4, 2, -2), 'timber');
    }
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 2; dz++) {
        g.set(mx + dx, 24, 5 + dz, rgb(0x4a311e, (dx + dz) * 4, 2, -2), 'timber');
      }
    }
  }
  // Center timber peg mount connecting double swag
  for (let y = mountY - 1; y <= 24; y++) {
    g.set(21, y, 5, rgb(0x5a3e28, (y - 20) * 4, 2, -2), 'timber');
    g.set(22, y, 6, rgb(0x6e4c32, (y - 20) * 4, 2, -2), 'timber');
  }

  // Lush 3D double-swag catenary evergreen garland with dried rose & sunflower blossoms
  const swags = [
    { x0: 5,  x1: 21, sag: 10.5, zAmp: 1.8 },
    { x0: 21, x1: 38, sag: 10.5, zAmp: -1.8 },
  ];
  const flowerCols = [0xc85464, 0xead25a, 0xd87c8c, 0xf2e4cc, 0xb8465a];

  for (const sw of swags) {
    let prev = null;
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = sw.x0 + (sw.x1 - sw.x0) * t;
      const fy = mountY - 1 - Math.sin(t * Math.PI) * sw.sag;
      const fz = cz + Math.sin(t * Math.PI) * sw.zAmp;
      const ix = Math.round(fx), iy = Math.round(fy), iz = Math.round(fz);
      if (prev) link6(g, prev[0], prev[1], prev[2], ix, iy, iz, rgb(0x4a3a26, 0, 0, 0), 'timber');
      prev = [ix, iy, iz];

      const rad = 1.9 + Math.sin(t * Math.PI) * 1.1;
      const rCeil = Math.ceil(rad);
      for (let dy = -rCeil; dy <= rCeil; dy++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            const d = Math.hypot(dx * 0.85, dy, dz);
            if (d > rad) continue;
            const noise = ((i * 7 + dy * 11 + dz * 5) % 5 - 2) * 8;
            const isLeaf = Math.abs(dy) > 0.7 || d > 1.2;
            const col = isLeaf ? 0x3b6c40 : 0x508448;
            g.set(ix + dx, iy + dy, iz + dz, rgb(col, noise, noise + 4, noise * 0.5), 'foliage');
          }
        }
      }

      // Dried silk rose & sunflower blossoms perched along outer garland curve
      if (i % 4 === 2) {
        const fc = flowerCols[Math.floor(i / 4) % flowerCols.length];
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.abs(dx) + Math.abs(dy) > 2) continue;
            const fzFront = clamp(iz + 2, 0, D - 1);
            g.set(ix + dx, iy + dy, fzFront, rgb(fc, (dx === 0 && dy === 0) ? 18 : -4, 6, 0), 'silk');
          }
        }
      }
    }
  }

  // Fluttering vertical silk ribbon tails from mounts & center (center reaches y = 0!)
  const ribbons = [
    { x: 5,  topY: mountY - 1, botY: 7, col: 0xd06878, z: 6 },
    { x: 21, topY: mountY - 1, botY: 0, col: 0xe6c86a, z: 6 },
    { x: 22, topY: mountY - 1, botY: 2, col: 0xc85868, z: 5 },
    { x: 38, topY: mountY - 1, botY: 6, col: 0xd06878, z: 6 },
  ];
  for (const rb of ribbons) {
    for (let y = rb.botY; y <= rb.topY; y++) {
      const swayZ = clamp(rb.z + Math.round(Math.sin(y * 0.45) * 0.8), 1, D - 2);
      const shade = ((y % 3) - 1) * 8;
      g.set(rb.x, y, swayZ, rgb(rb.col, shade, shade * 0.7, shade * 0.5), 'silk');
      g.set(rb.x + 1, y, swayZ, rgb(rb.col, shade + 6, shade * 0.7, shade * 0.5), 'silk');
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
  const prioMap = { foliage: 1, silk: 2, timber: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'foliage';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'foliage';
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
