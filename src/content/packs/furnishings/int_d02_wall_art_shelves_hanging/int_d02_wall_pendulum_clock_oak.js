/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_wall_pendulum_clock_oak.js
 * Wave INT-D02 Slice W3 - Carved Oak Wall Pendulum Clock (0.03125m pitch, front +Z)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_wall_pendulum_clock_oak';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '雕花橡木挂墙摆钟';
export const displayNameEn = 'Carved Oak Wall Pendulum Clock';

const MATERIAL_KEYS = Object.freeze(['timber', 'brass', 'glass', 'plaster']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.1,
  roomTypes: Object.freeze(['parlor', 'study', 'tavern']),
  cultures: Object.freeze(['morningstar', 'ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_rack_clock',
  'kingdom_morningstar',
  'commonwealth_copperanvil',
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
  worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

const MAT_PRIORITY = { glass: 4, plaster: 3, brass: 2, timber: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function oakCarved(x, y, z) {
  const g = Math.sin(y * 0.28 + x * 0.4) * 8;
  return rgb(92 + g, 58 + g * 0.68, 34 + g * 0.45);
}

function brassColor(x, y, z) {
  const glint = Math.sin(x * 1.1 + y * 1.2 + z) * 16;
  return rgb(218 + glint, 178 + glint * 0.85, 78 + glint * 0.5);
}

function plasterDial(x, y, z) {
  const s = ((x + y) % 2 === 0 ? 4 : -4);
  return rgb(232 + s, 224 + s, 206 + s);
}

function glassPane(x, y, z) {
  const sheen = ((x + y) % 3 === 0 ? 12 : -6);
  return rgb(184 + sheen, 208 + sheen, 220 + sheen);
}

function buildGrid() {
  const W = 16, H = 34, D = 9;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Solid rear case backboard (z=0..1)
  for (let y = 2; y <= 29; y += 1) {
    for (let x = 2; x <= 13; x += 1) {
      g.set(x, y, 0, oakCarved(x, y, 0), 'timber');
      g.set(x, y, 1, oakCarved(x, y, 1), 'timber');
    }
  }

  // Sculpted lower base apron grounded at y=0 (y=0..4)
  for (let y = 0; y <= 4; y += 1) {
    const pad = y <= 1 ? 1 : 2;
    for (let x = pad; x <= W - 1 - pad; x += 1) {
      for (let z = 1; z <= (y <= 1 ? 7 : 6); z += 1) {
        if (y === 0 && x >= 6 && x <= 9) continue; // decorative base arch cutout
        g.set(x, y, z, oakCarved(x, y, z), 'timber');
      }
    }
  }
  // Turned bottom finial
  g.set(7, 0, 4, brassColor(7, 0, 4), 'brass');
  g.set(8, 0, 4, brassColor(8, 0, 4), 'brass');

  // Lower recessed pendulum chamber side walls & turned colonnettes (y=5..17)
  for (let y = 5; y <= 17; y += 1) {
    for (let z = 1; z <= 6; z += 1) {
      g.set(2, y, z, oakCarved(2, y, z), 'timber');
      g.set(13, y, z, oakCarved(13, y, z), 'timber');
    }
    // Front turned side colonnettes
    g.set(2, y, 7, oakCarved(2, y, 7), 'timber');
    g.set(13, y, 7, oakCarved(13, y, 7), 'timber');
    if (y === 6 || y === 16) {
      g.set(2, y, 7, brassColor(2, y, 7), 'brass');
      g.set(13, y, 7, brassColor(13, y, 7), 'brass');
    }
  }

  // Hanging brass pendulum rod & lenticular bob inside chamber (6-connected from y=18 down to y=7)
  for (let y = 7; y <= 18; y += 1) {
    g.set(7, y, 3, brassColor(7, y, 3), 'brass');
    g.set(8, y, 3, brassColor(8, y, 3), 'brass');
  }
  for (let y = 7; y <= 10; y += 1) {
    for (let x = 6; x <= 9; x += 1) {
      if (Math.hypot(x - 7.5, y - 8.5) <= 2.1) {
        g.set(x, y, 3, brassColor(x, y, 3), 'brass');
        g.set(x, y, 4, brassColor(x, y, 4), 'brass');
      }
    }
  }

  // Glass front pane & side strips framing the pendulum chamber (z=6), 6-connected to side walls (x=2,13)
  for (let y = 5; y <= 17; y += 1) {
    for (let x = 3; x <= 12; x += 1) {
      if (x >= 5 && x <= 10 && y >= 7 && y <= 15) continue;
      g.set(x, y, 6, glassPane(x, y, 6), 'glass');
    }
  }

  // Mid waist cornice shelf separating pendulum chamber from dial head (y=17..18)
  for (let x = 1; x <= 14; x += 1) {
    for (let z = 1; z <= 8; z += 1) {
      g.set(x, 18, z, oakCarved(x, 18, z), 'timber');
    }
  }

  // Upper dial housing box (y=19..29)
  for (let y = 19; y <= 29; y += 1) {
    for (let x = 1; x <= 14; x += 1) {
      for (let z = 1; z <= 6; z += 1) {
        g.set(x, y, z, oakCarved(x, y, z), 'timber');
      }
    }
  }

  // Cream plaster circular clock dial with brass bezel & hands (center 7.5, 24)
  for (let y = 20; y <= 28; y += 1) {
    for (let x = 3; x <= 12; x += 1) {
      const r = Math.hypot(x - 7.5, y - 24);
      if (r <= 3.7) {
        g.set(x, y, 7, plasterDial(x, y, 7), 'plaster');
      } else if (r <= 4.7) {
        g.set(x, y, 7, brassColor(x, y, 7), 'brass');
      }
    }
  }
  // Clock hands (10:10 silhouette) + central brass boss
  g.set(7, 24, 8, brassColor(7, 24, 8), 'brass');
  g.set(8, 24, 8, brassColor(8, 24, 8), 'brass');
  g.set(7, 25, 8, oakCarved(7, 25, 8), 'timber');
  g.set(6, 26, 8, oakCarved(6, 26, 8), 'timber');
  g.set(9, 25, 8, oakCarved(9, 25, 8), 'timber');
  g.set(10, 26, 8, oakCarved(10, 26, 8), 'timber');
  // Hour tick markers at 12, 3, 6, 9
  g.set(7, 27, 7, oakCarved(7, 27, 7), 'timber');
  g.set(8, 21, 7, oakCarved(8, 21, 7), 'timber');
  g.set(4, 24, 7, oakCarved(4, 24, 7), 'timber');
  g.set(11, 24, 7, oakCarved(11, 24, 7), 'timber');

  // Stepped peaked pediment crown (y=30..33) with central brass finial
  for (let y = 30; y <= 32; y += 1) {
    const pad = (y - 30) * 2;
    for (let x = pad; x <= W - 1 - pad; x += 1) {
      for (let z = 1; z <= 8 - (y - 30); z += 1) {
        g.set(x, y, z, oakCarved(x, y, z), 'timber');
      }
    }
  }
  g.set(7, 33, 4, brassColor(7, 33, 4), 'brass');
  g.set(8, 33, 4, brassColor(8, 33, 4), 'brass');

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
