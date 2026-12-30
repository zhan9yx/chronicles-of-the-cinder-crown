/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_key_cabinet_innkeeper_board.js
 * Wave INT-D02 Slice W3 - Innkeeper Brass Room-Key Board (0.03125m pitch, front +Z)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_key_cabinet_innkeeper_board';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '旅店掌柜黄铜钥匙挂板';
export const displayNameEn = 'Innkeeper Brass Room-Key Board';

const MATERIAL_KEYS = Object.freeze(['timber', 'brass', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.05,
  roomTypes: Object.freeze(['tavern', 'inn_hall']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_rack_clock',
  'universal',
  'wall',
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
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'display',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

const MAT_PRIORITY = { brass: 3, fabric: 2, timber: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function mahogany(x, y, z) {
  const g = Math.sin(x * 0.35 + y * 0.18) * 8 + ((y % 5 === 0) ? -4 : 2);
  return rgb(98 + g, 52 + g * 0.65, 34 + g * 0.45);
}

function oakPanel(x, y, z) {
  const g = Math.sin(x * 0.25 + y * 0.15) * 6;
  return rgb(142 + g, 108 + g * 0.78, 70 + g * 0.52);
}

function brassColor(x, y, z) {
  const glint = Math.sin(x * 1.1 + y * 1.2 + z) * 16;
  return rgb(214 + glint, 174 + glint * 0.85, 76 + glint * 0.5);
}

function fobFabric(idx, x, y, z) {
  const palettes = [
    [148, 46, 48], [46, 98, 72], [52, 76, 128],
    [164, 118, 44], [116, 62, 106], [134, 68, 44],
  ];
  const base = palettes[idx % palettes.length];
  const w = ((x + y + z) % 2 === 0 ? 6 : -6);
  return rgb(base[0] + w, base[1] + w, base[2] + w);
}

function buildGrid() {
  const W = 27, H = 31, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Rear mounting board (z=0..1)
  for (let y = 0; y <= 29; y += 1) {
    for (let x = 1; x <= 25; x += 1) {
      g.set(x, y, 0, mahogany(x, y, 0), 'timber');
      g.set(x, y, 1, oakPanel(x, y, 1), 'timber');
    }
  }

  // Molded +3v side/top/bottom open cabinet frame (z=2..5)
  for (let y = 0; y <= 29; y += 1) {
    for (let z = 1; z <= 5; z += 1) {
      g.set(1, y, z, mahogany(1, y, z), 'timber');
      g.set(25, y, z, mahogany(25, y, z), 'timber');
    }
  }
  for (let x = 0; x <= 26; x += 1) {
    for (let z = 1; z <= 5; z += 1) {
      g.set(x, 0, z, mahogany(x, 0, z), 'timber');
      g.set(x, 1, z, mahogany(x, 1, z), 'timber');
      g.set(x, 29, z, mahogany(x, 29, z), 'timber');
      if (z <= 6 && x >= 1 && x <= 25) g.set(x, 30, z, mahogany(x, 30, z), 'timber');
    }
  }
  // Crown molding lip
  for (let x = 0; x <= 26; x += 1) g.set(x, 29, 6, mahogany(x, 29, 6), 'timber');

  // Divider shelf above lower ledger cubby slot (y=7)
  for (let x = 2; x <= 24; x += 1) {
    for (let z = 1; z <= 5; z += 1) {
      g.set(x, 7, z, mahogany(x, 7, z), 'timber');
    }
  }

  // Fabric-bound guestbook ledger resting inside lower cubby (x=6..20, y=2..4, z=2..5)
  for (let x = 6; x <= 20; x += 1) {
    for (let z = 2; z <= 5; z += 1) {
      g.set(x, 2, z, fobFabric(0, x, 2, z), 'fabric');
      g.set(x, 3, z, rgb(224, 214, 192), 'fabric');
      g.set(x, 4, z, fobFabric(0, x, 4, z), 'fabric');
    }
  }
  // Brass ledger clasp
  g.set(13, 3, 5, brassColor(13, 3, 5), 'brass');
  g.set(13, 2, 5, brassColor(13, 2, 5), 'brass');

  // 3 rows of brass hooks suspending 9 distinct 3D brass room keys with fabric fob tags
  const keyRows = [25, 19, 13];
  const keyCols = [7, 13, 19];
  let idx = 0;
  for (const ry of keyRows) {
    // Thin oak number rail strip behind hooks
    for (let x = 2; x <= 24; x += 1) g.set(x, ry, 2, mahogany(x, ry, 2), 'timber');
    for (const kx of keyCols) {
      // Brass hook peg projecting forward
      for (let z = 2; z <= 4; z += 1) g.set(kx, ry, z, brassColor(kx, ry, z), 'brass');
      // Brass key bow (top ring)
      g.set(kx, ry - 1, 4, brassColor(kx, ry - 1, 4), 'brass');
      g.set(kx - 1, ry - 1, 4, brassColor(kx - 1, ry - 1, 4), 'brass');
      g.set(kx + 1, ry - 1, 4, brassColor(kx + 1, ry - 1, 4), 'brass');
      // Key shaft & teeth
      g.set(kx, ry - 2, 4, brassColor(kx, ry - 2, 4), 'brass');
      g.set(kx, ry - 3, 4, brassColor(kx, ry - 3, 4), 'brass');
      g.set(kx + 1, ry - 3, 4, brassColor(kx + 1, ry - 3, 4), 'brass');
      // Numbered fabric fob tag hanging beside key bow
      g.set(kx - 1, ry - 2, 3, fobFabric(idx, kx - 1, ry - 2, 3), 'fabric');
      g.set(kx - 1, ry - 3, 3, fobFabric(idx, kx - 1, ry - 3, 3), 'fabric');
      g.set(kx - 1, ry - 2, 4, fobFabric(idx, kx - 1, ry - 2, 4), 'fabric');
      idx += 1;
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(g0, pitch) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, pitch);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let bestPri = -1, bestCol = 0, bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) { bestPri = pri; bestCol = v & 0xffffff; bestMat = mk; }
                }
              }
            }
          }
        }
        if (bestMat) g1.set(x, y, z, bestCol, bestMat);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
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

export const buildVisual = build;
export const createInstance = build;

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
