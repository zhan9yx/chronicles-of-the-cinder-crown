import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_copperanvil_riveted_arch_window';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铜砧铆铁石拱内凹窗';
export const displayNameEn = 'Copperanvil Riveted Stone-Arch Window';

const MATERIAL_KEYS = Object.freeze(['brass', 'forged_metal', 'glass', 'ashlar']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['smithy', 'guild_hall', 'workshop']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'window',
  surfaceSlots: Object.freeze(['windowsill']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'window', 'ironvein', 'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({ mounts: Object.freeze(['wall']), tags: worldTags }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID, itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
  name: displayNameZh, nameEn: displayNameEn, displayNameZh, displayNameEn,
  category: CATEGORY, worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE, voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS, interiorPlacement, worldTags,
  dryShell: true, dryShellOnly: true,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) | 0;
  return (Math.imul(n, 1274126177) ^ (Math.imul(n, 1274126177) >>> 16)) >>> 0;
}
function tint(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + Math.round(dr)));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + Math.round(dg)));
  const b = Math.max(0, Math.min(255, (hex & 255) + Math.round(db)));
  return (r << 16) | (g << 8) | b;
}
function noise(x, y, z, amp = 7) {
  return ((hash3(x, y, z) & 0xff) / 255 - 0.5) * 2 * amp;
}

function buildGrid() {
  // 22W x 24H x 6D @ 0.0625m = 1.375m x 1.5m x 0.375m
  const W = 22, H = 24, D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 10.5;
  const archSpringY = 14;
  const outerR = 10.6;
  const metalR = 8.4;
  const glassR = 7.1;

  // Heavy chamfered corbel brackets grounded at y=0..1
  for (const bx of [2, 3, 4, 17, 18, 19]) {
    for (let z = 0; z <= 4; z++) g.set(bx, 1, z, tint(0x76726d, noise(bx, 1, z, 6), 0, 0), 'ashlar');
    for (let z = 0; z <= 3; z++) g.set(bx, 0, z, tint(0x64615d, noise(bx, 0, z, 6), 0, 0), 'ashlar');
  }
  // Projecting iron-bound stone windowsill (y=2..3, z=0..5)
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const n = noise(x, 2, z, 6);
      const isEdgeBand = z === 5 && (x === 0 || x === W - 1 || x === 10 || x === 11);
      if (isEdgeBand) {
        g.set(x, 2, z, tint(0x3f434a, n * 0.5, 0, 0), 'forged_metal');
      } else {
        g.set(x, 2, z, tint(0x817b73, n, n * 0.9, n * 0.8), 'ashlar');
      }
      if (z <= 4) {
        g.set(x, 3, z, tint(z === 4 ? 0x454950 : 0x8d867e, n, n * 0.8, n * 0.6), z === 4 ? 'forged_metal' : 'ashlar');
      }
    }
  }

  // Round-headed ashlar stone arch reveal + riveted forged_metal inner flange
  for (let y = 4; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - cx;
      const dy = Math.max(0, y - archSpringY);
      const dist = Math.hypot(dx, dy);
      const n = noise(x, y, 2, 7);

      const inOuterBox = y <= archSpringY ? true : dist <= outerR;
      if (!inOuterBox) continue;

      const isGlassZone = (y <= archSpringY ? Math.abs(dx) <= glassR : dist <= glassR);
      const isMetalFlange = !isGlassZone && (y <= archSpringY ? Math.abs(dx) <= metalR : dist <= metalR);
      const isKeystone = y >= H - 3 && Math.abs(dx) <= 1.6;

      if (!isGlassZone && !isMetalFlange) {
        // Ashlar voussoirs
        const block = (y <= archSpringY ? ((y >> 2) & 1) : ((Math.round(Math.atan2(dy, dx) * 4)) & 1)) ? 6 : -6;
        const maxZ = isKeystone ? 4 : 3;
        for (let z = 0; z <= maxZ; z++) {
          g.set(x, y, z, tint(isKeystone ? 0x908980 : 0x7b766f, n + block, n + block * 0.9, n + block * 0.8), 'ashlar');
        }
      } else if (isMetalFlange) {
        // Deep riveted forged-metal arch collar stepping forward to z=4
        for (let z = 1; z <= 4; z++) {
          g.set(x, y, z, tint(z === 4 ? 0x4b5058 : 0x3b3f46, n * 0.5, 0, 0), 'forged_metal');
        }
        // Brass rivet bosses spaced around jambs and arch ring
        const isJambRivet = y <= archSpringY && (y % 3 === 1) && (x === 2 || x === 19);
        const angle = Math.atan2(dy, dx);
        const isArchRivet = y > archSpringY && dist > 7.4 && dist < 8.2 && Math.abs(Math.sin(angle * 4)) < 0.22;
        if (isJambRivet || isArchRivet) {
          g.set(x, y, 4, tint(0xc9a04e, n * 0.4, 0, 0), 'brass');
        }
      } else {
        // Recessed industrial ribbed glass pane (z=1) + forged mullions/transoms (z=1..2)
        const isCenterMullion = x === 10 || x === 11;
        const isTransom = y === 9 || y === 14;
        const isSideBar = x === 6 || x === 15;
        if (isCenterMullion || isTransom) {
          g.set(x, y, 1, tint(0x3a3e45, 0, 0, 0), 'forged_metal');
          g.set(x, y, 2, tint(0x4b515a, 0, 0, 0), 'forged_metal');
          if ((isCenterMullion && isTransom) || (x === 10 && y === 14)) {
            g.set(x, y, 2, tint(0xc9a04e, 0, 0, 0), 'brass');
          }
        } else if (isSideBar) {
          g.set(x, y, 1, tint(0x444952, 0, 0, 0), 'forged_metal');
        } else {
          const rib = (x & 1) ? 8 : -6;
          const tintCol = y > archSpringY ? 0xb4cfd1 : 0x8eb4be;
          g.set(x, y, 1, tint(tintCol, n + rib, n * 0.7 + rib, n * 0.5 + rib), 'glass');
        }
      }
    }
  }

  // Brass industrial arch nameplate / keystone boss at crown
  for (const bx of [10, 11]) {
    g.set(bx, 22, 4, tint(0xc9a04e, 0, 0, 0), 'brass');
    g.set(bx, 21, 4, tint(0xb08a3e, 0, 0, 0), 'brass');
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { brass: 4, glass: 3, forged_metal: 2, ashlar: 1 };

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let bestRgb = 0, bestKey = null, bestPrio = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
        const val = src.cells[sx + sy * src._strideY + sz * src._strideZ];
        if (!val) continue;
        const mk = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'ashlar';
        const p = MAT_PRIORITY[mk] || 0;
        if (p > bestPrio) { bestPrio = p; bestKey = mk; bestRgb = val & 0xffffff; }
      }
    }
    if (bestKey) dst.set(x, y, z, bestRgb, bestKey);
  }
  dst.pruneFloatingVoxels();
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
    category: CATEGORY, voxelSizeMeters: g.voxelSizeMeters, materialKeys: MATERIAL_KEYS, atomicSpec, furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }
export const entry = Object.freeze({ ...furnishingMeta, atomicSpec, furnishingMeta, build, buildVisual, createInstance });
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
