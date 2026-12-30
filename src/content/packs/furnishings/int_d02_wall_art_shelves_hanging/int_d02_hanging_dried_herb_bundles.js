import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_hanging_dried_herb_bundles';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '梁下倒挂干草药束组';
export const displayNameEn = 'Ceiling Hanging Dried Herb Bundles';

const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'thatch', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['apothecary', 'kitchen', 'cottage']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'ceiling_hanging',
  'universal', 'ceiling',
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

function buildGrid() {
  const W = 38, H = 29, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cz = 5;
  const barY = 23;

  // Twin ceiling iron eyelet brackets rising to maxY
  for (const bx of [6, 31]) {
    for (let y = barY - 1; y <= 28; y++) {
      g.set(bx, y, cz, rgb(0x464c54, (y - 23) * 4, 2, 4), 'iron');
      g.set(bx, y, cz + 1, rgb(0x565e68, (y - 23) * 4, 2, 4), 'iron');
    }
    // Ceiling mounting flange plate
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 2; dz++) {
        g.set(bx + dx, 28, cz + dz, rgb(0x3a4048, (dx + dz) * 6, 2, 4), 'iron');
      }
    }
    // Iron collar wrapping rafter bar
    for (let dy = -1; dy <= 2; dy++) {
      for (let dz = -1; dz <= 2; dz++) {
        g.set(bx, barY + dy, cz + dz, rgb(0x58606a, dy * 6, 4, 6), 'iron');
      }
    }
  }

  // Rustic ceiling timber rafter bar
  for (let x = 2; x <= 35; x++) {
    for (let y = barY; y <= barY + 1; y++) {
      for (let z = cz - 1; z <= cz + 2; z++) {
        const grain = ((x * 5 + y * 3 + z * 7) % 5 - 2) * 5;
        g.set(x, y, z, rgb(0x6b472b, grain, grain * 0.7, grain * 0.4), 'timber');
      }
    }
  }

  // 5 staggered inverted twine-bound dried herb bunches reaching y=0
  const bundles = [
    { cx: 6,  topY: 16, botY: 5,  czOff: -1, col: 0x627c4e, tipCol: 0x809c64, mat: 'foliage', rMax: 3.0 }, // sage-green
    { cx: 12, topY: 17, botY: 2,  czOff:  1, col: 0x765a8c, tipCol: 0x9c7cb4, mat: 'foliage', rMax: 3.3 }, // lavender-violet
    { cx: 19, topY: 16, botY: 0,  czOff:  0, col: 0x4b6844, tipCol: 0x6c8a5e, mat: 'foliage', rMax: 3.6 }, // rosemary (touches y=0)
    { cx: 26, topY: 18, botY: 3,  czOff: -1, col: 0xc8a446, tipCol: 0xe6c862, mat: 'thatch',  rMax: 3.2 }, // golden chamomile
    { cx: 32, topY: 17, botY: 6,  czOff:  1, col: 0x6c844c, tipCol: 0x8ea868, mat: 'foliage', rMax: 3.0 }, // dried thyme/sage
  ];

  for (const b of bundles) {
    const bz = cz + b.czOff;
    // Iron suspension hook directly under beam bar
    for (let y = b.topY + 1; y <= barY; y++) {
      g.set(b.cx, y, bz, rgb(0x525860, (y % 2) * 8 - 4, 2, 4), 'iron');
    }
    // Twine-bound hanging stem & knot
    for (let y = b.topY - 2; y <= b.topY + 1; y++) {
      const isKnot = y === b.topY - 1 || y === b.topY;
      for (let dx = (isKnot ? -1 : 0); dx <= (isKnot ? 1 : 0); dx++) {
        for (let dz = (isKnot ? -1 : 0); dz <= (isKnot ? 1 : 0); dz++) {
          g.set(b.cx + dx, y, bz + dz, rgb(0xc2a068, (dx + dz) * 6, 4, -2), 'thatch');
        }
      }
    }
    // Inverted flaring conical herb bouquet
    const spanY = Math.max(1, (b.topY - 2) - b.botY);
    for (let y = b.botY; y <= b.topY - 2; y++) {
      const t = ((b.topY - 2) - y) / spanY; // 0 at knot, 1 at flared bottom tips
      const rad = 0.9 + Math.pow(t, 0.85) * (b.rMax - 0.9);
      const rCeil = Math.ceil(rad);
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        for (let dx = -rCeil; dx <= rCeil; dx++) {
          const d = Math.hypot(dx, dz);
          if (d > rad) continue;
          // Slight feathery scalloped edge at bottom tips
          const jitter = ((x => (x * 7 + y * 11 + dz * 5) % 5)(b.cx + dx));
          if (y === b.botY && d > rad * 0.7 && jitter === 0) continue;
          const isStemInner = y >= b.topY - 4 && d <= 0.7;
          const shade = jitter * 5 - 10 + t * 12;
          const useTip = t > 0.65 && (jitter >= 2);
          const col = isStemInner ? 0x6c5838 : (useTip ? b.tipCol : b.col);
          const mat = isStemInner ? 'thatch' : b.mat;
          g.set(b.cx + dx, y, bz + dz, rgb(col, shade, shade * 0.9, shade * 0.7), mat);
        }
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
  const prioMap = { foliage: 1, timber: 2, thatch: 3, iron: 4 };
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
