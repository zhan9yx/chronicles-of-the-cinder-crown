import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_ironthorn_deep_timber_shutter_window';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铁棘厚木防寒内百叶窗';
export const displayNameEn = 'Ironthorn Heavy Timber Shuttered Window';

const MATERIAL_KEYS = Object.freeze(['iron', 'glass', 'timber', 'ashlar']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['lodge', 'tavern', 'cottage']),
  cultures: Object.freeze(['frosthold']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'window',
  surfaceSlots: Object.freeze(['windowsill']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'window', 'frosthold', 'wall',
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

  // Rough frosthold ashlar stone apron/corbels grounded at y=0..1
  for (const bx of [2, 3, 4, 17, 18, 19]) {
    for (let z = 0; z <= 4; z++) g.set(bx, 1, z, tint(0x7c7e80, noise(bx, 1, z, 7), 0, 0), 'ashlar');
    for (let z = 0; z <= 3; z++) g.set(bx, 0, z, tint(0x6b6d70, noise(bx, 0, z, 7), 0, 0), 'ashlar');
  }
  // Thick alpine timber windowsill (y=2..3, z=0..5)
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const n = noise(x, 2, z, 7);
      g.set(x, 2, z, tint(z === 5 ? 0x5c3e26 : 0x4f3520, n, n * 0.7, n * 0.4), 'timber');
      if (z <= 4) g.set(x, 3, z, tint(0x624229, n, n * 0.7, n * 0.4), 'timber');
    }
  }

  // Deep-reveal heavy timber surround with stone outer jamb accents (y=4..23)
  for (let y = 4; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const isOuterJamb = x <= 1 || x >= W - 2;
      const isHeader = y >= H - 2;
      const isInnerLining = (x === 2 || x === W - 3 || y === H - 3) && x >= 2 && x <= W - 3 && y <= H - 3;
      const n = noise(x, y, 2, 7);

      if (isHeader) {
        // Chunky overhanging log lintel
        const maxZ = y === H - 1 ? 4 : 3;
        for (let z = 0; z <= maxZ; z++) {
          g.set(x, y, z, tint(y === H - 1 ? 0x4c331e : 0x5e4028, n, n * 0.6, n * 0.3), 'timber');
        }
      } else if (isOuterJamb) {
        const isStoneQuoin = ((y >> 2) & 1) === 0;
        for (let z = 0; z <= 3; z++) {
          if (isStoneQuoin) {
            g.set(x, y, z, tint(0x828487, n, n * 0.9, n * 0.9), 'ashlar');
          } else {
            g.set(x, y, z, tint(0x5a3c25, n, n * 0.7, n * 0.4), 'timber');
          }
        }
      } else if (isInnerLining) {
        for (let z = 1; z <= 3; z++) {
          g.set(x, y, z, tint(0x513621, n, n * 0.7, n * 0.4), 'timber');
        }
      }
    }
  }

  // Recessed frosty paned glass casement (x=3..18, y=4..20, z=1)
  for (let y = 4; y <= 20; y++) {
    for (let x = 3; x <= 18; x++) {
      const isMullion = x === 10 || x === 11;
      const isTransom = y === 10 || y === 16;
      if (isMullion || isTransom) {
        g.set(x, y, 1, tint(0x4f341f, noise(x, y, 1, 5), 0, 0), 'timber');
        g.set(x, y, 2, tint(0x5e3f26, noise(x, y, 2, 5), 0, 0), 'timber');
      } else {
        const frost = (x <= 5 || x >= 16 || y <= 5 || y >= 19) ? 14 : 0;
        g.set(x, y, 1, tint(0xaec8cf, noise(x, y, 1, 8) + frost, frost * 0.8, frost * 0.9), 'glass');
      }
    }
  }

  // Thick braced cold-weather hinged timber shutters ajar in +Z (left: x=2..6, right: x=15..19, y=4..20)
  for (let y = 4; y <= 20; y++) {
    // Left shutter leaf stepping outward from z=3 (hinge) to z=5 (leading edge)
    for (let lx = 0; lx <= 4; lx++) {
      const x = 2 + lx;
      const zFace = lx <= 1 ? 3 : lx <= 3 ? 4 : 5;
      const n = noise(x, y, zFace, 7);
      const isCrossBrace = y === 6 || y === 7 || y === 17 || y === 18;
      const isDiagBrace = Math.abs((y - 8) - lx * 2) <= 1 && y >= 7 && y <= 17;
      g.set(x, y, zFace - 1, tint(0x4b311d, n, 0, 0), 'timber');
      g.set(x, y, zFace, tint(isCrossBrace || isDiagBrace ? 0x6f4b2f : 0x5c3e26, n, n * 0.6, n * 0.3), 'timber');
      // Forged iron strap hinges at y=7 and y=17
      if ((y === 7 || y === 17) && lx <= 3) {
        g.set(x, y, zFace, tint(0x363a40, 0, 0, 0), 'iron');
        if (lx === 0 && zFace < 4) g.set(x, y, 4, tint(0x363a40, 0, 0, 0), 'iron');
      }
      // Iron latch ring on inner leading edge at y=12
      if (y === 12 && lx === 4) {
        g.set(x, y, zFace, tint(0x3f444c, 0, 0, 0), 'iron');
      }
    }

    // Right shutter leaf stepping outward from z=3 (hinge) to z=5 (leading edge)
    for (let rx = 0; rx <= 4; rx++) {
      const x = 19 - rx;
      const zFace = rx <= 1 ? 3 : rx <= 3 ? 4 : 5;
      const n = noise(x, y, zFace, 7);
      const isCrossBrace = y === 6 || y === 7 || y === 17 || y === 18;
      const isDiagBrace = Math.abs((y - 8) - rx * 2) <= 1 && y >= 7 && y <= 17;
      g.set(x, y, zFace - 1, tint(0x4b311d, n, 0, 0), 'timber');
      g.set(x, y, zFace, tint(isCrossBrace || isDiagBrace ? 0x6f4b2f : 0x5c3e26, n, n * 0.6, n * 0.3), 'timber');
      if ((y === 7 || y === 17) && rx <= 3) {
        g.set(x, y, zFace, tint(0x363a40, 0, 0, 0), 'iron');
        if (rx === 0 && zFace < 4) g.set(x, y, 4, tint(0x363a40, 0, 0, 0), 'iron');
      }
      if (y === 12 && rx === 4) {
        g.set(x, y, zFace, tint(0x3f444c, 0, 0, 0), 'iron');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { iron: 4, glass: 3, ashlar: 2, timber: 1 };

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
        const mk = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'timber';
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
