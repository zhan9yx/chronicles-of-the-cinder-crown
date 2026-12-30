/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_hearth_iron_tool_stand_set.js
 * Wave INT-D03 — Hearth Forged-Iron Tool Stand Set (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_hearth_iron_tool_stand_set';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '壁炉锻铁火钳拨火棍架';
const DISPLAY_NAME_EN = 'Hearth Forged-Iron Tool Stand Set';
const MATERIAL_KEYS = Object.freeze(['forged_metal', 'brass', 'timber']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'hearth_accessory',
  'universal',
  'floor',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.1,
  roomTypes: Object.freeze(['tavern', 'cottage', 'parlor', 'manor_hall']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_hearth_apron', 'floor_center']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: WORLD_TAGS,
    mounts: Object.freeze(['floor_flat']),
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
              const w = mk === 'timber' ? 4 : (mk === 'brass' ? 3 : 1);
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

function iron(y, x) {
  const n = Math.sin(y * 0.65 + x * 0.85) * 9 + ((x + y) & 1) * 5;
  return rgb(54 + n, 58 + n, 64 + n);
}

function buildGrid() {
  // 13 x 25 x 13 @ 0.03125m -> 0.4063m x 0.7813m x 0.4063m
  const S = 13;
  const H = 25;
  const g = grid(S, H, S, VOXEL_SIZE);
  const c = 6;

  // Heavy octagonal cast-iron base plate (y=0..1)
  for (let z = 1; z < S - 1; z += 1) {
    for (let x = 1; x < S - 1; x += 1) {
      const adx = Math.abs(x - c);
      const adz = Math.abs(z - c);
      if (adx <= 4 && adz <= 4 && adx + adz <= 6) {
        g.set(x, 0, z, iron(0, x), 'forged_metal');
        if (adx <= 3 && adz <= 3 && adx + adz <= 5) {
          g.set(x, 1, z, iron(1, x), 'forged_metal');
        }
      }
    }
  }

  // Central cast-iron column (y=2..21)
  for (let y = 2; y <= 21; y += 1) {
    g.set(c, y, c, iron(y, c), 'forged_metal');
    if (y === 2 || y === 12 || y === 20) {
      g.set(c - 1, y, c, rgb(198, 160, 64), 'brass');
      g.set(c + 1, y, c, rgb(198, 160, 64), 'brass');
      g.set(c, y, c - 1, rgb(198, 160, 64), 'brass');
      g.set(c, y, c + 1, rgb(198, 160, 64), 'brass');
    }
  }

  // Brass ball finial at top (y=22..24)
  for (let y = 22; y <= 24; y += 1) {
    for (let z = c - 1; z <= c + 1; z += 1) {
      for (let x = c - 1; x <= c + 1; x += 1) {
        if (y === 24 && (x !== c || z !== c)) continue;
        g.set(x, y, z, rgb(216 + (y - 22) * 8, 176 + (y - 22) * 6, 72), 'brass');
      }
    }
  }

  // 4 top cross-hooks at y=20 extending out by 3 voxels to hang 4 tools
  const hooks = [
    { dx: 1, dz: 0, tool: 'poker' },
    { dx: -1, dz: 0, tool: 'shovel' },
    { dx: 0, dz: 1, tool: 'tongs' },
    { dx: 0, dz: -1, tool: 'brush' },
  ];

  for (const h of hooks) {
    for (let step = 1; step <= 3; step += 1) {
      g.set(c + h.dx * step, 20, c + h.dz * step, iron(20, step), 'forged_metal');
    }
    const tx = c + h.dx * 3;
    const tz = c + h.dz * 3;
    // Brass hanging handle at top (y=18..19)
    g.set(tx, 19, tz, rgb(214, 174, 72), 'brass');
    g.set(tx, 18, tz, h.tool === 'brush' ? rgb(124, 82, 46) : rgb(198, 158, 64), h.tool === 'brush' ? 'timber' : 'brass');

    // Tool shaft (y=5..17)
    for (let y = 5; y <= 17; y += 1) {
      g.set(tx, y, tz, h.tool === 'brush' ? rgb(118 + (y & 1) * 8, 76, 42) : iron(y, tx), h.tool === 'brush' ? 'timber' : 'forged_metal');
    }

    // Tool head (y=2..4)
    if (h.tool === 'poker') {
      g.set(tx, 4, tz, iron(4, tx), 'forged_metal');
      g.set(tx, 3, tz, iron(3, tx), 'forged_metal');
      g.set(tx + h.dx, 3, tz, iron(3, tx + h.dx), 'forged_metal');
      g.set(tx, 2, tz, iron(2, tx), 'forged_metal');
    } else if (h.tool === 'shovel') {
      for (let y = 2; y <= 4; y += 1) {
        g.set(tx, y, tz, iron(y, tx), 'forged_metal');
        g.set(tx, y, tz - 1, iron(y, tx), 'forged_metal');
        g.set(tx, y, tz + 1, iron(y, tx), 'forged_metal');
      }
    } else if (h.tool === 'tongs') {
      for (let y = 2; y <= 7; y += 1) {
        g.set(tx - 1, y, tz, iron(y, tx - 1), 'forged_metal');
        g.set(tx + 1, y, tz, iron(y, tx + 1), 'forged_metal');
      }
      g.set(tx - 1, 8, tz, iron(8, tx - 1), 'forged_metal');
      g.set(tx + 1, 8, tz, iron(8, tx + 1), 'forged_metal');
      g.set(tx, 8, tz, iron(8, tx), 'forged_metal');
    } else if (h.tool === 'brush') {
      for (let y = 2; y <= 4; y += 1) {
        g.set(tx, y, tz, rgb(128, 86, 48), 'timber');
        g.set(tx - 1, y, tz, rgb(146, 102, 56), 'timber');
        g.set(tx + 1, y, tz, rgb(146, 102, 56), 'timber');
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
      worldRole: 'decoration',
      subFamily: 'hearth_accessory',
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
  worldRole: 'decoration',
  subFamily: 'hearth_accessory',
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
