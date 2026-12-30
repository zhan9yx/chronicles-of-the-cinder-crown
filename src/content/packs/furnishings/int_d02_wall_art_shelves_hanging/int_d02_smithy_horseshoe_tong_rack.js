/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_smithy_horseshoe_tong_rack.js
 * Wave INT-D02 Slice W3 - Blacksmith Horseshoe and Tong Wall Rack (0.03125m pitch, front +Z)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_smithy_horseshoe_tong_rack';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铁匠铺马蹄铁与火钳挂架';
export const displayNameEn = 'Blacksmith Horseshoe and Tong Wall Rack';

const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.08,
  roomTypes: Object.freeze(['smithy', 'workshop']),
  cultures: Object.freeze(['ironvein', 'universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_rack_clock',
  'commonwealth_copperanvil',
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
  worldRole: 'workstation',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

const MAT_PRIORITY = { forged_metal: 3, iron: 2, timber: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function charredOak(x, y, z) {
  const grain = Math.sin(x * 0.45 + y * 0.15) * 8 + (y % 4 === 0 ? -5 : 3);
  return rgb(78 + grain, 52 + grain * 0.72, 34 + grain * 0.5);
}

function ironCol(x, y, z) {
  const hammer = ((x * 3 + y * 5 + z * 7) % 4) * 3 - 4;
  return rgb(62 + hammer, 66 + hammer, 72 + hammer);
}

function forgedSteel(x, y, z) {
  const gleam = Math.sin(x * 0.8 + y * 0.6 + z * 0.9) * 12;
  return rgb(118 + gleam, 122 + gleam, 130 + gleam);
}

function buildGrid() {
  const W = 35, H = 24, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Wall cleat rails at z=0 (-Z)
  for (let x = 2; x <= 32; x += 1) {
    g.set(x, 19, 0, charredOak(x, 19, 0), 'timber');
    g.set(x, 10, 0, charredOak(x, 10, 0), 'timber');
  }

  // Heavy charred-oak backboard & upper hanging rail (z=1..2)
  for (let y = 14; y <= 22; y += 1) {
    for (let x = 1; x <= 33; x += 1) {
      g.set(x, y, 1, charredOak(x, y, 1), 'timber');
      if (y >= 15 && y <= 21) g.set(x, y, 2, charredOak(x, y, 2), 'timber');
    }
  }
  // Vertical end stiles reaching down to y=0 so whole rack grounds firmly at y=0
  for (let y = 0; y <= 23; y += 1) {
    for (const sx of [1, 2, 32, 33]) {
      g.set(sx, y, 1, charredOak(sx, y, 1), 'timber');
    }
  }
  // Lower brace rail across y=1..2 connecting end stiles
  for (let x = 1; x <= 33; x += 1) {
    g.set(x, 1, 1, charredOak(x, 1, 1), 'timber');
    g.set(x, 2, 1, charredOak(x, 2, 1), 'timber');
  }

  // Riveted iron horizontal rail strap (z=3, y=17..19)
  for (let x = 0; x <= 34; x += 1) {
    g.set(x, 18, 3, ironCol(x, 18, 3), 'iron');
    if (x === 1 || x === 33 || x % 6 === 0) {
      g.set(x, 17, 3, ironCol(x, 17, 3), 'iron');
      g.set(x, 19, 3, ironCol(x, 19, 3), 'iron');
      g.set(x, 18, 4, ironCol(x, 18, 4), 'iron');
    }
  }

  // 3 U-shaped forged_metal horseshoes suspended on iron pegs (x=6, 12, 18)
  for (const hx of [6, 12, 18]) {
    // Projecting iron peg from rail
    for (let z = 3; z <= 6; z += 1) g.set(hx, 18, z, ironCol(hx, 18, z), 'iron');
    g.set(hx, 19, 6, ironCol(hx, 19, 6), 'iron');
    // Horseshoe arc hanging below peg (z=4..5)
    for (let y = 11; y <= 18; y += 1) {
      for (let x = hx - 2; x <= hx + 2; x += 1) {
        const dx = x - hx, dy = (y - 14.5) / 1.3;
        const r = Math.hypot(dx, dy);
        if (r >= 1.5 && r <= 2.6 && !(y < 13 && Math.abs(dx) <= 1)) {
          g.set(x, y, 4, forgedSteel(x, y, 4), 'forged_metal');
          g.set(x, y, 5, forgedSteel(x, y, 5), 'forged_metal');
        }
      }
    }
  }

  // 2 long crossed-jaw blacksmith tongs (x=23, 27)
  for (const tx of [23, 27]) {
    for (let z = 3; z <= 6; z += 1) g.set(tx, 18, z, ironCol(tx, 18, z), 'iron');
    // Pivot boss
    g.set(tx, 17, 5, ironCol(tx, 17, 5), 'iron');
    g.set(tx, 16, 5, forgedSteel(tx, 16, 5), 'forged_metal');
    // Crossed upper jaws (y=17..20)
    g.set(tx - 1, 17, 5, forgedSteel(tx - 1, 17, 5), 'forged_metal');
    g.set(tx + 1, 17, 5, forgedSteel(tx + 1, 17, 5), 'forged_metal');
    g.set(tx - 1, 19, 5, forgedSteel(tx - 1, 19, 5), 'forged_metal');
    g.set(tx + 1, 19, 5, forgedSteel(tx + 1, 19, 5), 'forged_metal');
    g.set(tx - 1, 18, 5, forgedSteel(tx - 1, 18, 5), 'forged_metal');
    g.set(tx + 1, 18, 5, forgedSteel(tx + 1, 18, 5), 'forged_metal');
    // Long dual reins extending down to y=4
    for (let y = 4; y <= 16; y += 1) {
      g.set(tx - 1, y, 4, forgedSteel(tx - 1, y, 4), 'forged_metal');
      g.set(tx + 1, y, 4, forgedSteel(tx + 1, y, 4), 'forged_metal');
    }
    // Bridge tips at pivot
    g.set(tx - 1, 16, 4, forgedSteel(tx - 1, 16, 4), 'forged_metal');
    g.set(tx + 1, 16, 4, forgedSteel(tx + 1, 16, 4), 'forged_metal');
    g.set(tx, 16, 4, ironCol(tx, 16, 4), 'iron');
  }

  // Hoof rasp hanging on right peg (x=30)
  for (let z = 3; z <= 5; z += 1) g.set(30, 18, z, ironCol(30, 18, z), 'iron');
  for (let y = 14; y <= 18; y += 1) {
    g.set(30, y, 4, charredOak(30, y, 4), 'timber');
  }
  for (let y = 5; y <= 13; y += 1) {
    for (let x = 30; x <= 31; x += 1) {
      g.set(x, y, 4, (y % 2 === 0) ? ironCol(x, y, 4) : forgedSteel(x, y, 4), (y % 2 === 0) ? 'iron' : 'forged_metal');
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
