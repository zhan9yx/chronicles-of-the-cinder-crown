import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_gothic_oak_arch_trim_header';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '哥特尖拱橡木门楣饰条';
export const displayNameEn = 'Gothic Pointed-Arch Oak Trim Header';

const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['manor_hall', 'library', 'chapel']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['arch_header']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer',
  'arch_header', 'morningstar', 'wall',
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
  const W = 30, H = 18, D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 14.5;

  // Gothic pointed-arch timber doorway/alcove header with open pass-through void underneath
  for (let x = 0; x <= 29; x++) {
    const dx = Math.abs(x - cx);
    // Pointed Gothic arch curve peaking at y=13 at center, dropping to y=0 at springer jambs (dx >= 11)
    const archVoidTop = dx >= 11.5 ? -1 : Math.round(13.2 - Math.pow(dx / 11.5, 1.35) * 13.5);
    for (let y = 0; y <= 16; y++) {
      // Leave wide open pointed-arch void underneath
      if (y <= archVoidTop) continue;
      const distArch = y - archVoidTop;
      const isArchMolding = (dx < 11.8 && distArch <= 2);
      const isSpringerJamb = (dx >= 11.5 && y <= 5);
      for (let z = 0; z <= 5; z++) {
        // Rear frame wall depth 0..3; stepped 3D arch molding projects to z=4..5
        if (z === 5 && !isArchMolding && y < 14) continue;
        if (z === 4 && !isArchMolding && !isSpringerJamb && y < 14) {
          // Carved recessed spandrel tracery ribs
          const inTracery = (dx >= 7.5 && dx <= 10.5 && (Math.abs(y - 11) <= 1 || (Math.round(dx) === 9 && y >= 9)));
          if (!inTracery) continue;
        }
        const grain = ((x * 5 + y * 3 + z * 7) % 5 - 2) * 5;
        const isEndCap = (x === 0 || x === 29) && y >= 14;
        if (isEndCap) {
          const ring = Math.round(Math.sin(Math.hypot(y - 15, z - 2.5) * 2.5) * 10);
          g.set(x, y, z, rgb(0x88603a, ring, ring * 0.7, ring * 0.4), 'endgrain');
        } else {
          const base = isArchMolding ? 0x6e482c : (isSpringerJamb ? 0x523520 : 0x5e3e24);
          g.set(x, y, z, rgb(base, grain, grain * 0.7, grain * 0.4), 'timber');
        }
      }
    }
  }

  // Stepped pediment crest molding (y=16..17)
  for (let x = 1; x <= 28; x++) {
    for (let z = 0; z <= 5; z++) {
      g.set(x, 16, z, rgb(0x744d2e, ((x * 3 + z) % 5 - 2) * 4, 2, -2), 'timber');
    }
  }
  for (let x = 4; x <= 25; x++) {
    const dx = Math.abs(x - cx);
    if (dx <= 7) {
      for (let z = 1; z <= 4; z++) {
        g.set(x, 17, z, rgb(0x644026, (x % 2) * 6 - 3, 2, -2), 'timber');
      }
    }
  }

  // Brass apex boss & rosette studs in spandrels
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) {
        g.set(Math.round(cx + dx), 14 + dy, 5, rgb(0xe0b44c, (dx === 0 && dy === 0) ? 14 : -4, 6, -2), 'brass');
      }
    }
  }
  for (const sx of [5, 24]) {
    g.set(sx, 12, 4, rgb(0xd4a640, 10, 6, -2), 'brass');
  }
  // Brass trim pins on springer corbel capitals
  for (const sx of [2, 27]) {
    g.set(sx, 2, 4, rgb(0xd4a640, 8, 6, -2), 'brass');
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
  const prioMap = { timber: 1, endgrain: 2, brass: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'timber';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'timber';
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
