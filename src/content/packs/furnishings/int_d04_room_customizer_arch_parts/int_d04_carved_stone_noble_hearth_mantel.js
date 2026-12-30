import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_carved_stone_noble_hearth_mantel';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '精雕石质贵族壁炉架';
export const displayNameEn = 'Carved Stone Noble Hearth Mantel';

const MATERIAL_KEYS = Object.freeze(['ashlar', 'stone', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['parlor', 'manor_hall', 'study']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['mantel_shelf']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer',
  'hearth_mantel', 'morningstar', 'wall',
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
  const W = 30, H = 25, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 14.5;

  // Twin fluted jamb columns grounded at y=0 (open central firebox void x=7..22 down to y=0!)
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 1 : 23;
    const x1 = side === 0 ? 6 : 28;
    for (let y = 0; y <= 17; y++) {
      const isPlinth = y <= 2;
      const isCap = y >= 15 && y <= 17;
      for (let x = x0; x <= x1; x++) {
        for (let z = 0; z <= (isPlinth ? 5 : (isCap ? 6 : 4)); z++) {
          // Carved vertical fluting along front face z=4
          const isFlute = !isPlinth && !isCap && z === 4 && (x === x0 + 1 || x === x0 + 3 || x === x1 - 1);
          if (isFlute) continue;
          const isMortar = (y % 4 === 0 && (x + z) % 2 === 0);
          const grain = ((x * 5 + y * 3 + z * 7) % 5 - 2) * 5;
          if (isPlinth || isCap) {
            g.set(x, y, z, rgb(0x8e887e, grain + (isCap ? 6 : -4), grain, grain - 4), 'stone');
          } else {
            g.set(x, y, z, rgb(isMortar ? 0x9c958a : 0xbcb6aa, grain, grain, grain - 2), 'ashlar');
          }
        }
      }
      // Subtle brass trim ring at column necking (y=15)
      if (y === 15) {
        for (let x = x0; x <= x1; x++) {
          g.set(x, y, 5, rgb(0xd4a842, (x % 2) * 8 - 4, 6, -2), 'brass');
        }
      }
    }
    // Outer plinth expansion at x=0 and x=29 for base silhouette
    const outX = side === 0 ? 0 : 29;
    for (let y = 0; y <= 1; y++) {
      for (let z = 0; z <= 5; z++) {
        g.set(outX, y, z, rgb(0x847e74, (z % 2) * 6 - 3, 2, 0), 'stone');
      }
    }
  }

  // Sculpted frieze lintel & wide open arched firebox crown (open void y=0..12 center, arched y=13..15)
  for (let x = 1; x <= 28; x++) {
    const dx = Math.abs(x - cx);
    const archH = dx <= 7.8 ? Math.round(11 + Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.55) : 0;
    for (let y = 12; y <= 20; y++) {
      // Leave open central firebox archway underneath
      if (dx <= 7.6 && y <= archH) continue;
      for (let z = 0; z <= 5; z++) {
        // Slightly project upper frieze band at y=17..20
        if (y < 17 && z === 5) continue;
        const grain = ((x * 3 + y * 7 + z * 5) % 5 - 2) * 5;
        const isVoussoir = (y <= archH + 2 && dx <= 8.5);
        g.set(x, y, z, rgb(isVoussoir ? 0xaba498 : 0xc4beb2, grain, grain, grain - 2), isVoussoir ? 'stone' : 'ashlar');
      }
    }
  }

  // Carved heraldic keystone boss protruding at center (x=13..16, y=15..19, z=5..6)
  for (let y = 15; y <= 19; y++) {
    const hw = y === 15 ? 1 : 2;
    for (let x = Math.round(cx - hw + 0.5); x <= Math.round(cx + hw - 0.5); x++) {
      g.set(x, y, 5, rgb(0xc8c0b4, 8, 6, 4), 'ashlar');
      if (y >= 16 && y <= 18) {
        g.set(x, y, 6, rgb(0xd4a842, (y - 16) * 8, 6, -2), 'brass');
      }
    }
  }

  // Brass frieze rosettes flanking keystone
  for (const rx of [9, 20]) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) {
          g.set(rx + dx, 18 + dy, 6, rgb(0xe0b650, (dx === 0 && dy === 0) ? 14 : -4, 6, -2), 'brass');
        }
      }
    }
  }

  // Twin carved corbel brackets supporting mantel shelf
  for (const bx of [3, 4, 25, 26]) {
    g.set(bx, 18, 6, rgb(0x9a9488, 6, 4, 2), 'stone');
    g.set(bx, 19, 6, rgb(0xaba498, 8, 6, 2), 'stone');
    g.set(bx, 20, 6, rgb(0xb8b2a6, 8, 6, 2), 'ashlar');
    g.set(bx, 20, 7, rgb(0xc4beb2, 10, 8, 4), 'ashlar');
  }

  // Deep stepped crown-molded mantel shelf (y=21..24, z=0..7)
  for (let y = 21; y <= 24; y++) {
    const zMax = y === 21 ? 6 : (y === 22 ? 7 : (y === 23 ? 7 : 6));
    const xPad = y === 24 ? 1 : 0;
    for (let x = xPad; x <= W - 1 - xPad; x++) {
      for (let z = 0; z <= zMax; z++) {
        const grain = ((x * 5 + z * 3 + y) % 5 - 2) * 4;
        const isEdge = z === zMax || x === xPad || x === W - 1 - xPad;
        const mat = y === 23 ? 'ashlar' : 'stone';
        g.set(x, y, z, rgb(isEdge ? 0xaba498 : 0xc8c2b6, grain, grain, grain - 2), mat);
      }
    }
  }
  // Thin brass bead molding running across front lip of mantel shelf
  for (let x = 1; x <= 28; x += 2) {
    g.set(x, 22, 7, rgb(0xd4a640, 8, 6, -2), 'brass');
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
  const prioMap = { ashlar: 1, stone: 2, brass: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'ashlar';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'ashlar';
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
