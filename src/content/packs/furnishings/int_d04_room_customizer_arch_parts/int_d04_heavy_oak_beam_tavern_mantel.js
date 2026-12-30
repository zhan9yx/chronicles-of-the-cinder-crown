import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_heavy_oak_beam_tavern_mantel';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '厚橡木横梁酒馆壁炉架';
export const displayNameEn = 'Heavy Oak Beam Tavern Hearth Mantel';

const MATERIAL_KEYS = Object.freeze(['stone', 'timber', 'endgrain', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['tavern', 'cottage', 'lodge']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['mantel_shelf']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer',
  'hearth_mantel', 'universal', 'wall',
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
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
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
  const W = 30, H = 24, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Rustic mortared stone jamb piers grounded at y=0 (open central firebox void x=7..22)
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 1 : 23;
    const x1 = side === 0 ? 6 : 28;
    for (let y = 0; y <= 15; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 0; z <= (y <= 1 ? 5 : 4); z++) {
          const course = Math.floor(y / 3);
          const block = (x + course * 2) % 3;
          const jitter = ((x * 7 + y * 5 + z * 3) % 5 - 2) * 6;
          const base = block === 0 ? 0x7a766c : (block === 1 ? 0x6e6a62 : 0x868176);
          g.set(x, y, z, rgb(base, jitter, jitter * 0.9, jitter * 0.8), 'stone');
        }
      }
    }
    // Slight stepped plinth stone footing
    const outX = side === 0 ? 0 : 29;
    for (let z = 0; z <= 5; z++) {
      g.set(outX, 0, z, rgb(0x6c6860, (z % 2) * 6 - 3, 2, 0), 'stone');
      g.set(outX, 1, z, rgb(0x78746c, (z % 2) * 6 - 3, 2, 0), 'stone');
    }
  }

  // Twin curved oak corbel brackets supporting heavy mantel beam
  for (const bx of [3, 4, 25, 26]) {
    g.set(bx, 13, 5, rgb(0x563822, 4, 2, -2), 'timber');
    g.set(bx, 14, 5, rgb(0x624028, 6, 2, -2), 'timber');
    g.set(bx, 14, 6, rgb(0x563822, 4, 2, -2), 'timber');
    g.set(bx, 15, 5, rgb(0x6c462b, 8, 4, 0), 'timber');
    g.set(bx, 15, 6, rgb(0x624028, 6, 2, -2), 'timber');
    g.set(bx, 15, 7, rgb(0x543620, 4, 2, -2), 'timber');
  }

  // Massive adzed oak mantel beam (y=16..20, z=0..7) with exposed growth-ring endgrain caps!
  for (let y = 16; y <= 20; y++) {
    for (let x = 0; x <= 29; x++) {
      const isEndCap = x === 0 || x === 29;
      for (let z = 0; z <= 7; z++) {
        // Chamfer top-front corner slightly for adzed hand-hewn silhouette
        if (y === 20 && z === 7) continue;
        if (y === 16 && z === 7 && x >= 8 && x <= 21) continue;
        if (isEndCap) {
          const ring = Math.round(Math.sin(Math.hypot(y - 18, z - 3.5) * 2.5) * 12);
          g.set(x, y, z, rgb(0x8c623a, ring, ring * 0.7, ring * 0.4), 'endgrain');
        } else {
          const adze = ((x * 3 + y * 5 + z * 7) % 5 - 2) * 5;
          g.set(x, y, z, rgb(0x644026, adze, adze * 0.7, adze * 0.4), 'timber');
        }
      }
    }
  }

  // Forged iron tie straps wrapping massive oak beam + protruding bolt heads
  for (const sx of [6, 23]) {
    for (let y = 16; y <= 20; y++) {
      g.set(sx, y, 7, rgb(0x464c54, (y % 2) * 8 - 4, 2, 4), 'iron');
      g.set(sx, y, 6, rgb(0x3a4048, 0, 2, 4), 'iron');
    }
    for (let z = 0; z <= 6; z++) {
      g.set(sx, 21, z, rgb(0x4e545e, (z % 2) * 6 - 3, 2, 4), 'iron');
    }
    // Iron bolt studs on front strap
    g.set(sx, 17, 7, rgb(0x6a727c, 10, 10, 12), 'iron');
    g.set(sx, 19, 7, rgb(0x6a727c, 10, 10, 12), 'iron');
  }

  // Stepped top oak plank ledge (y=21..23)
  for (let x = 1; x <= 28; x++) {
    for (let z = 0; z <= 6; z++) {
      const grain = ((x * 5 + z * 3) % 5 - 2) * 5;
      g.set(x, 21, z, rgb(0x744d2e, grain, grain * 0.7, grain * 0.4), 'timber');
    }
  }
  for (let x = 2; x <= 27; x++) {
    for (let z = 0; z <= 5; z++) {
      const grain = ((x * 3 + z * 7) % 5 - 2) * 4;
      g.set(x, 22, z, rgb(0x5e3e24, grain, grain * 0.7, grain * 0.4), 'timber');
    }
  }
  // Low stone chimney hood footing back-ledge (y=23)
  for (let x = 4; x <= 25; x++) {
    for (let z = 0; z <= 3; z++) {
      g.set(x, 23, z, rgb(0x7a766c, ((x + z) % 3 - 1) * 6, 2, 0), 'stone');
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
  const prioMap = { stone: 1, timber: 2, endgrain: 3, iron: 4 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'stone';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'stone';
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
