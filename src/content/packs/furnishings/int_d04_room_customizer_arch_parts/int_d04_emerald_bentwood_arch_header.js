import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_emerald_bentwood_arch_header';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '翡翠弯木枝蔓拱门饰框';
export const displayNameEn = 'Emerald Bentwood Vine Arch Header';

const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['sanctuary', 'parlor', 'apothecary']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['arch_header']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer',
  'arch_header', 'verdant', 'wall',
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

  // Sylvan curved bentwood timber arch header with open organic arch pass-through void
  for (let x = 0; x <= 29; x++) {
    const dx = Math.abs(x - cx);
    const archVoidTop = dx >= 11.2 ? -1 : Math.round(Math.sin(Math.acos(clamp(dx / 11.2, 0, 1))) * 12.2);
    for (let y = 0; y <= 16; y++) {
      if (y <= archVoidTop) continue;
      const distArch = y - archVoidTop;
      const isBentwoodRim = (dx < 11.8 && distArch <= 3);
      const isBranchCorbel = (dx >= 11.2 && y <= 5);
      // Organic curved timber outer crown — leave upper corners air-carved for sylvan silhouette!
      const maxCrownY = dx <= 6 ? 17 : Math.round(17 - (dx - 6) * 0.45);
      if (y > maxCrownY && !isBranchCorbel) continue;

      for (let z = 0; z <= 5; z++) {
        if (z === 5 && !isBentwoodRim && y < 14) continue;
        if (z === 4 && !isBentwoodRim && !isBranchCorbel) continue;
        const bark = ((x * 5 + y * 3 + z * 7) % 5 - 2) * 5;
        const isTwist = ((x + y) % 5 === 0) && isBentwoodRim;
        g.set(x, y, z, rgb(isTwist ? 0x7c5634 : 0x563c26, bark, bark * 0.7, bark * 0.4), 'timber');
      }
    }
  }

  // Intertwined 3D foliage leaf garlands wrapping arch curve
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = Math.round(3 + t * 23);
    const dx = Math.abs(x - cx);
    const baseY = dx >= 11.2 ? 3 : Math.round(Math.sin(Math.acos(clamp(dx / 11.2, 0, 1))) * 12.2) + 2;
    const leafY = clamp(baseY + Math.round(Math.sin(i * 1.1) * 1.2), 1, 16);
    const leafZ = clamp(4 + (i % 2), 3, 5);
    const shade = ((i * 7) % 5 - 2) * 8;
    const col = (i % 3 === 0) ? 0x50944c : 0x38703c;
    g.set(x, leafY, leafZ, rgb(col, shade, shade + 6, shade * 0.5), 'foliage');
    if (leafY + 1 <= 16) {
      g.set(x, leafY + 1, clamp(leafZ - 1, 2, 4), rgb(0x428044, shade, shade + 4, 0), 'foliage');
    }
  }

  // Brass floral buds nestled in the intertwined vine arch & apex crest
  const buds = [[4, 8], [8, 12], [14, 15], [15, 15], [21, 12], [25, 8]];
  for (const [bx, by] of buds) {
    g.set(bx, by, 5, rgb(0xe4bc56, 10, 8, -2), 'brass');
    g.set(bx, by - 1, 4, rgb(0xd0a23c, 6, 4, -2), 'brass');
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
  const prioMap = { timber: 1, foliage: 2, brass: 3 };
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
