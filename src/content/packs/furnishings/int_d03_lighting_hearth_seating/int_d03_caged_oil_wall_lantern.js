/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_caged_oil_wall_lantern.js
 * Wave INT-D03 — Caged Storm Wall Lantern (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_caged_oil_wall_lantern';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '铁笼防风油灯壁挂灯';
const DISPLAY_NAME_EN = 'Caged Storm Oil Wall Lantern';
const MATERIAL_KEYS = Object.freeze(['forged_metal', 'brass', 'glass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'wall_sconce',
  'kingdom_greyharbor_south',
  'universal',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.16,
  roomTypes: Object.freeze(['harbor_inn', 'smithy', 'corridor']),
  cultures: Object.freeze(['freeport', 'universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: WORLD_TAGS,
    mounts: Object.freeze(['wall_mounted']),
  }),
});

function rgb(r, g, b) {
  return (Math.max(0, Math.min(255, Math.round(r))) << 16)
    | (Math.max(0, Math.min(255, Math.round(g))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function downsampleLod1(src) {
  const dx = Math.ceil(src.dimX / 2);
  const dy = Math.ceil(src.dimY / 2);
  const dz = Math.ceil(src.dimZ / 2);
  const out = grid(dx, dy, dz, src.voxelSizeMeters * 2);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let best = 0;
        let bestMat = null;
        let bestW = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1];
              const w = mk === 'glass' ? 4 : (mk === 'brass' ? 3 : 1);
              if (w > bestW) {
                bestW = w;
                best = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestMat) out.set(x, y, z, best, bestMat);
      }
    }
  }
  return out;
}

function iron(y, z) {
  const n = ((y + z) & 1) * 5;
  return rgb(58 + n, 62 + n, 68 + n);
}

function buildGrid() {
  // 11 x 19 x 11 @ 0.03125m -> 0.3438m x 0.5938m x 0.3438m
  const W = 11;
  const H = 19;
  const D = 11;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 5;
  const cz = 6;

  // Heavy forged_metal wall backplate (y=0..18, z=0..1)
  for (let y = 0; y < H; y += 1) {
    for (let x = cx - 2; x <= cx + 2; x += 1) {
      if ((y === 0 || y === H - 1) && Math.abs(x - cx) === 2) continue;
      g.set(x, y, 0, iron(y, 0), 'forged_metal');
      if (Math.abs(x - cx) <= 1) g.set(x, y, 1, iron(y, 1), 'forged_metal');
    }
  }

  // Gallows top arm & lower diagonal brace scroll
  for (let z = 1; z <= cz; z += 1) {
    g.set(cx, 16, z, iron(16, z), 'forged_metal');
    g.set(cx, 17, z, iron(17, z), 'forged_metal');
  }
  for (let i = 0; i <= 4; i += 1) {
    g.set(cx, 11 + i, 1 + i, iron(11 + i, 1 + i), 'forged_metal');
    g.set(cx, Math.min(16, 12 + i), 1 + i, iron(Math.min(16, 12 + i), 1 + i), 'forged_metal');
  }
  // Suspension hook down to lantern ring
  g.set(cx, 15, cz, rgb(212, 174, 72), 'brass');
  g.set(cx, 14, cz, rgb(212, 174, 72), 'brass');

  // Domed chimney cap (y=11..13)
  for (let y = 11; y <= 13; y += 1) {
    const rad = y === 13 ? 1.2 : (y === 12 ? 2.6 : 3.7);
    for (let z = 2; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= rad) {
          g.set(x, y, z, y === 11 ? rgb(206, 168, 68) : iron(y, z), y === 11 ? 'brass' : 'forged_metal');
        }
      }
    }
  }

  // Enclosed maritime brass cage & amber-clear glass globe (y=4..10)
  for (let y = 4; y <= 10; y += 1) {
    const isBand = y === 4 || y === 7 || y === 10;
    for (let z = 2; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (isBand) {
          if (d >= 2.2 && d <= 3.6) {
            g.set(x, y, z, rgb(214, 174, 72), 'brass');
          }
        } else {
          // Cage ribs at N/S/E/W
          const isRib = (Math.abs(dx) <= 0.5 && Math.abs(Math.abs(dz) - 3.2) <= 0.7)
            || (Math.abs(dz) <= 0.5 && Math.abs(Math.abs(dx) - 3.2) <= 0.7);
          if (isRib) {
            g.set(x, y, z, rgb(202, 162, 66), 'brass');
          } else if (d <= 2.7 && d >= 1.4) {
            const tint = Math.round(Math.sin(y * 0.8 + x * 0.5) * 14);
            g.set(x, y, z, rgb(218 + tint, 184 + tint, 114 + tint), 'glass');
          }
        }
      }
    }
  }

  // Lower brass reservoir base bowl (y=2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rad = y === 3 ? 3.4 : 2.5;
    for (let z = 2; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= rad) {
          g.set(x, y, z, rgb(198, 158, 62), 'brass');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const lodLevel = opts.lodLevel ?? opts.lod ?? 0;
  const g0 = buildGrid();
  const targetGrid = lodLevel >= 1 ? downsampleLod1(g0) : g0;
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(
    opts.id || ITEM_ID,
    targetGrid,
    { ...opts, lodLevel: 0, lod: 0 },
    {
      category: 'furnishing',
      worldRole: 'lighting',
      subFamily: 'wall_sconce',
      voxelSizeMeters: targetGrid.voxelSizeMeters,
      materialKeys: MATERIAL_KEYS,
    },
  );
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  if (typeof idOrOpts === 'string') {
    return buildVisual({ ...maybeCtx, ...maybeOpts, id: idOrOpts });
  }
  return buildVisual(idOrOpts || {});
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d03_lighting_hearth_seating',
  displayNameZh: DISPLAY_NAME_ZH,
  displayNameEn: DISPLAY_NAME_EN,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'furnishing',
  worldRole: 'lighting',
  subFamily: 'wall_sconce',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: INTERIOR_PLACEMENT,
  worldTags: WORLD_TAGS,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
