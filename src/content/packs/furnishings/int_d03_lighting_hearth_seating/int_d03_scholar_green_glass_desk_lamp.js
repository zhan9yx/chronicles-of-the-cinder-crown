/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_scholar_green_glass_desk_lamp.js
 * Wave INT-D03 — Scholar Green-Glass Brass Desk Lamp (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_scholar_green_glass_desk_lamp';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '学者绿玻黄铜油台灯';
const DISPLAY_NAME_EN = 'Scholar Green-Glass Brass Desk Lamp';
const MATERIAL_KEYS = Object.freeze(['brass', 'glass', 'iron']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'table_lamp',
  'commonwealth_copperanvil',
  'kingdom_morningstar',
  'table',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'tabletop_clutter',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['study', 'library', 'apothecary']),
  cultures: Object.freeze(['ironvein', 'morningstar']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['tabletop', 'countertop']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: WORLD_TAGS,
    mounts: Object.freeze(['tabletop_clutter']),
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
              const w = mk === 'iron' ? 5 : (mk === 'glass' ? 3 : 1);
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

function brass(x, y, z) {
  const s = Math.sin(y * 0.9 + x * 0.5 + z * 0.4) * 10;
  return rgb(210 + s, 169 + s * 0.8, 68 + s * 0.4);
}

function buildGrid() {
  // 13 x 17 x 11 @ 0.03125m -> 0.4063m x 0.5313m x 0.3438m
  const W = 13;
  const H = 17;
  const D = 11;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 6;
  const cz = 5;

  // Weighted stepped circular brass base with beaded molding (y=0..2)
  for (let y = 0; y <= 2; y += 1) {
    const rad = y === 0 ? 4.3 : (y === 1 ? 3.2 : 2.1);
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rad) {
          const rim = d >= rad - 0.85;
          const col = rim ? rgb(184, 142, 52) : brass(x, y, z);
          g.set(x, y, z, col, 'brass');
        }
      }
    }
  }

  // Turned central brass column + oil font collar (y=3..9)
  for (let y = 3; y <= 9; y += 1) {
    const bulge = (y === 6 || y === 7) ? 1.55 : 1.05;
    for (let z = cz - 2; z <= cz + 2; z += 1) {
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= bulge) {
          g.set(x, y, z, brass(x, y, z), 'brass');
        }
      }
    }
  }

  // Forged iron wick-turner thumbwheel & pull chain stub on +X side (y=6..8)
  g.set(cx + 2, 7, cz, rgb(64, 66, 74), 'iron');
  g.set(cx + 3, 7, cz, rgb(88, 90, 98), 'iron');
  g.set(cx + 3, 6, cz, rgb(74, 76, 84), 'iron');
  g.set(cx + 2, 10, cz + 1, rgb(188, 150, 56), 'brass');
  g.set(cx + 2, 9, cz + 1, rgb(176, 138, 48), 'brass');

  // Twin curved brass yoke arms rising to support barrel-vault banker shade (y=8..13)
  for (const side of [-1, 1]) {
    g.set(cx + side * 2, 8, cz, brass(cx + side * 2, 8, cz), 'brass');
    g.set(cx + side * 3, 8, cz, brass(cx + side * 3, 8, cz), 'brass');
    g.set(cx + side * 4, 9, cz, brass(cx + side * 4, 9, cz), 'brass');
    g.set(cx + side * 5, 10, cz, brass(cx + side * 5, 10, cz), 'brass');
    g.set(cx + side * 5, 11, cz, brass(cx + side * 5, 11, cz), 'brass');
    g.set(cx + side * 5, 12, cz, brass(cx + side * 5, 12, cz), 'brass');
    g.set(cx + side * 5, 13, cz, brass(cx + side * 5, 13, cz), 'brass');
    // Outer iron pivot thumb-knobs at x=0 and x=12
    g.set(cx + side * 6, 13, cz, rgb(68, 70, 78), 'iron');
  }

  // Inner clear/opal glass oil-lamp chimney inside the hood (y=9..13)
  for (let y = 9; y <= 13; y += 1) {
    for (let z = cz - 1; z <= cz + 1; z += 1) {
      for (let x = cx - 1; x <= cx + 1; x += 1) {
        if (Math.abs(x - cx) === 1 && Math.abs(z - cz) === 1) continue;
        if (y >= 11 && x === cx && z === cz) continue; // hollow inner flue
        g.set(x, y, z, rgb(224, 232, 228), 'glass');
      }
    }
  }

  // Curved barrel-vault emerald-green cased glass banker's hood (x=1..11)
  // Smooth arch profile across dz in [-4..+4]:
  // dz=0 -> y=15..16 crest; |dz|=1 -> y=15; |dz|=2 -> y=14; |dz|=3 -> y=12..13; |dz|=4 -> y=11..12 lip
  const archYByDz = {
    0: [15],
    1: [15, 14],
    2: [14, 13],
    3: [13, 12],
    4: [12, 11],
  };
  for (let x = 1; x <= W - 2; x += 1) {
    const isEndCap = x === 1 || x === W - 2;
    for (let dz = -4; dz <= 4; dz += 1) {
      const adz = Math.abs(dz);
      const ys = archYByDz[adz];
      const z = cz + dz;
      for (const y of ys) {
        const rib = Math.sin(x * 0.7 + dz * 0.6) * 10;
        const crestBoost = (15 - y) * -6;
        const col = (y === 11 && adz === 4)
          ? rgb(198, 226, 208) // white opal cased-glass inner rim bead
          : rgb(26 + rib * 0.4, 142 + crestBoost + rib, 82 + crestBoost * 0.5 + rib * 0.5);
        g.set(x, y, z, col, 'glass');
      }
      // Solid emerald cased-glass semicircular end-cheeks at x=1 and x=11
      if (isEndCap) {
        const yMax = Math.max(...ys);
        for (let y = 12; y <= yMax; y += 1) {
          g.set(x, y, z, rgb(24, 122, 70), 'glass');
        }
      }
    }
  }

  // Sculpted brass end-ferrule bands & narrow top spine clip (x=1, x=11, and y=16 center finial)
  for (const xEnd of [1, W - 2]) {
    g.set(xEnd, 15, cz, brass(xEnd, 15, cz), 'brass');
    g.set(xEnd, 14, cz - 2, brass(xEnd, 14, cz - 2), 'brass');
    g.set(xEnd, 14, cz + 2, brass(xEnd, 14, cz + 2), 'brass');
  }
  g.set(cx - 1, 16, cz, brass(cx - 1, 16, cz), 'brass');
  g.set(cx, 16, cz, rgb(224, 184, 80), 'brass');
  g.set(cx + 1, 16, cz, brass(cx + 1, 16, cz), 'brass');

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
      subFamily: 'table_lamp',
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
  subFamily: 'table_lamp',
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
