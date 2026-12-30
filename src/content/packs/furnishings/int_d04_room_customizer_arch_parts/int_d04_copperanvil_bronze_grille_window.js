import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_copperanvil_bronze_grille_window';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铜砧青铜格栅工坊内窗';
export const displayNameEn = 'Copperanvil Bronze Grille Workshop Window';

const MATERIAL_KEYS = Object.freeze(['brass', 'forged_metal', 'glass', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['workshop', 'smithy', 'study']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2]),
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

  // Heavy timber under-sill corbels grounded at y=0..1
  for (const bx of [2, 3, 18, 19]) {
    for (let z = 0; z <= 4; z++) g.set(bx, 1, z, tint(0x5d3d24, noise(bx, 1, z, 6), 0, 0), 'timber');
    for (let z = 0; z <= 3; z++) g.set(bx, 0, z, tint(0x4c311d, noise(bx, 0, z, 6), 0, 0), 'timber');
  }
  // Projecting iron-trimmed timber windowsill (y=2..3, z=0..5)
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const n = noise(x, 2, z, 6);
      const isCornerCap = z === 5 && (x <= 1 || x >= W - 2);
      g.set(x, 2, z, tint(isCornerCap ? 0x3b3f47 : 0x624027, n, n * 0.7, n * 0.4), isCornerCap ? 'forged_metal' : 'timber');
      if (z <= 4) {
        g.set(x, 3, z, tint(z === 4 ? 0x6d472b : 0x5c3c24, n, n * 0.6, n * 0.3), 'timber');
      }
    }
  }

  // Deep timber outer surround (z=0..4) + forged_metal bolted corner brackets
  for (let y = 4; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const isOuter = x <= 1 || x >= W - 2 || y >= H - 2;
      const isInnerBead = (x === 2 || x === W - 3 || y === H - 3) && x >= 2 && x <= W - 3 && y <= H - 3;
      const n = noise(x, y, 2, 7);

      if (isOuter) {
        const grain = ((x >> 1) & 1) ? 4 : -4;
        for (let z = 0; z <= 3; z++) {
          g.set(x, y, z, tint(0x5b3b23, n + grain, n * 0.7, n * 0.4), 'timber');
        }
        // Forged metal header lintel & vertical side armor straps
        if (y === H - 1) g.set(x, y, 4, tint(0x40444c, n * 0.5, 0, 0), 'forged_metal');
        if (x === 0 || x === W - 1) {
          if (y === 4 || y === 5 || y === 12 || y === 13 || y >= H - 3) {
            g.set(x, y, 3, tint(0x3a3e46, 0, 0, 0), 'forged_metal');
            g.set(x, y, 4, tint(0x484d57, 0, 0, 0), 'forged_metal');
          }
        }
      } else if (isInnerBead) {
        for (let z = 1; z <= 3; z++) {
          g.set(x, y, z, tint(0x42464f, n * 0.4, 0, 0), 'forged_metal');
        }
      }
    }
  }

  // Recessed workshop glass panes (x=3..18, y=4..20, z=1)
  for (let y = 4; y <= 20; y++) {
    for (let x = 3; x <= 18; x++) {
      const n = noise(x, y, 1, 9);
      const isWarmEdge = x <= 4 || x >= 17 || y <= 5 || y >= 19;
      g.set(x, y, 1, tint(isWarmEdge ? 0x89aab5 : 0xa1c4ce, n, n * 0.8, n), 'glass');
    }
  }

  // 3D orthogonal bronze ('brass') + forged_metal security grille lattice sitting proud in front of glass (z=2..3)
  const vBars = [6, 10, 11, 15];
  const hBars = [8, 13, 17];
  for (let y = 4; y <= 20; y++) {
    for (let x = 3; x <= 18; x++) {
      const isV = vBars.includes(x);
      const isH = hBars.includes(y);
      if (isV && isH) {
        // Forged iron collar knot with proud brass boss at every grille intersection
        g.set(x, y, 2, tint(0x3a3e45, 0, 0, 0), 'forged_metal');
        g.set(x, y, 3, tint(0xd1a754, 0, 0, 0), 'brass');
        g.set(x, y, 4, tint(0xdcb461, 0, 0, 0), 'brass');
      } else if (isV) {
        // Center twin bars in forged_metal, outer bars in bronze/brass
        const mat = (x === 10 || x === 11) ? 'forged_metal' : 'brass';
        const col = mat === 'forged_metal' ? 0x454a54 : 0xc09747;
        g.set(x, y, 2, tint(col, noise(x, y, 2, 5), 0, 0), mat);
        g.set(x, y, 3, tint(col, 6, 4, 2), mat);
      } else if (isH) {
        g.set(x, y, 2, tint(0xb58d42, noise(x, y, 2, 5), 0, 0), 'brass');
        g.set(x, y, 3, tint(0xc9a04e, noise(x, y, 3, 5), 0, 0), 'brass');
      }
    }
  }

  // Anchor grille bars solidly onto top/bottom/side reveals at z=3
  for (const x of vBars) {
    g.set(x, 3, 3, 0x3b3f47, 'forged_metal');
    g.set(x, 21, 3, 0x3b3f47, 'forged_metal');
  }
  for (const y of hBars) {
    g.set(2, y, 3, 0x3b3f47, 'forged_metal');
    g.set(19, y, 3, 0x3b3f47, 'forged_metal');
  }

  g.pruneFloatingVoxels();
  return g;
}

const MAT_PRIORITY = { brass: 4, glass: 3, forged_metal: 2, timber: 1 };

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
