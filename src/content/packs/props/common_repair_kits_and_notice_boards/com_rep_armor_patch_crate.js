/**
 * @file src/content/packs/props/common_12_repair_kits_and_notice_boards/com_rep_armor_patch_crate.js
 * Wave COMMON-12 Slice 1: Riveted Armor-Patch Repair Crate (甲片铆钉修补木箱)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_armor_patch_crate';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'forged_metal', 'fur']);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '甲片铆钉修补木箱',
  nameEn: 'Riveted Armor-Patch Repair Crate',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['common_12', 'repair_kit', 'prop', 'common_everyday']),
  }),
});

function shade(hex, d) {
  const r = Math.max(0, Math.min(255, ((hex >>> 16) & 0xff) + d));
  const g = Math.max(0, Math.min(255, ((hex >>> 8) & 0xff) + Math.round(d * 0.94)));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + Math.round(d * 0.88)));
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, pitch) {
  const dX = Math.max(1, Math.ceil(src.dimX / 2));
  const dY = Math.max(1, Math.ceil(src.dimY / 2));
  const dZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const out = grid(dX, dY, dZ, pitch);
  for (let y = 0; y < dY; y += 1) {
    for (let z = 0; z < dZ; z += 1) {
      for (let x = 0; x < dX; x += 1) {
        let picked = 0;
        let mat = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
                if (v) {
                  picked = v & 0xffffff;
                  mat = src.materialKeys[(v >>> 24) - 1] || 'timber';
                }
              }
            }
          }
        }
        if (mat) out.set(x, y, z, picked, mat);
      }
    }
  }
  return out;
}

function buildGrid() {
  const W = 20;
  const H = 14;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  const OAK = 0x7b5636;
  const ENDGRAIN = 0x9b744d;
  const IRON = 0x4b5158;
  const FORGED = 0x6f7782;
  const HIDE = 0x6b4126;

  // 1) Skid runners at y=0 for grounded lift
  for (let z = 2; z <= 13; z += 1) {
    for (const sx of [3, 4, 15, 16]) {
      g.set(sx, 0, z, shade(OAK, (z % 3) * 5 - 10), 'timber');
    }
  }

  // 2) Open compartmentalized timber crate box (x=2..17, y=1..7, z=2..13)
  for (let y = 1; y <= 7; y += 1) {
    for (let z = 2; z <= 13; z += 1) {
      for (let x = 2; x <= 17; x += 1) {
        const onFloor = y === 1;
        const onWall = x === 2 || x === 17 || z === 2 || z === 13;
        if (!onFloor && !onWall) continue;
        // Slight plank seam relief along horizontal slat rows
        const plankWave = Math.sin(y * 2.1) * 7 + Math.cos((x + z) * 0.7) * 4;
        const isRim = y === 7 && onWall;
        g.set(x, y, z, shade(isRim ? ENDGRAIN : OAK, Math.round(plankWave)), isRim ? 'endgrain' : 'timber');
      }
    }
  }

  // Internal compartment divider planks (vertical split at x=10, cross split at z=8 on right half)
  for (let y = 2; y <= 6; y += 1) {
    for (let z = 3; z <= 12; z += 1) {
      g.set(10, y, z, shade(OAK, y * 2 - 12), 'timber');
    }
    for (let x = 11; x <= 16; x += 1) {
      g.set(x, y, 8, shade(OAK, y * 2 - 10), 'timber');
    }
  }

  // 3) +1-voxel proud iron corner straps & side rivet studs
  for (let y = 1; y <= 8; y += 1) {
    for (const [cx, cz] of [[1, 2], [2, 1], [18, 2], [17, 1], [1, 13], [2, 14], [18, 13], [17, 14]]) {
      const isBandRow = y === 2 || y === 6 || y === 7;
      if (y === 8 && (cx === 1 || cx === 18 || cz === 1 || cz === 14)) continue;
      if (isBandRow || y === 1 || y === 4) {
        g.set(cx, y, cz, shade(IRON, y === 6 ? 12 : -4), 'iron');
      }
    }
  }
  // Horizontal iron reinforcing strap along front & back at y=2 and y=6
  for (let x = 2; x <= 17; x += 1) {
    if (x === 2 || x === 17 || x % 3 === 0) {
      g.set(x, 2, 1, shade(IRON, 4), 'iron');
      g.set(x, 6, 1, shade(IRON, 10), 'iron');
      g.set(x, 2, 14, shade(IRON, 2), 'iron');
      g.set(x, 6, 14, shade(IRON, 8), 'iron');
    }
  }
  // Side carry handles stepping proud on x=1 and x=18
  for (let z = 6; z <= 9; z += 1) {
    g.set(1, 5, z, shade(IRON, 8), 'iron');
    g.set(18, 5, z, shade(IRON, 8), 'iron');
  }
  g.set(1, 4, 6, shade(IRON, -4), 'iron');
  g.set(1, 4, 9, shade(IRON, -4), 'iron');
  g.set(18, 4, 6, shade(IRON, -4), 'iron');
  g.set(18, 4, 9, shade(IRON, -4), 'iron');

  // 4) Left compartment (x=3..9, z=3..12): stacked curved forged_metal armor patch plates
  for (let p = 0; p < 3; p += 1) {
    const px = 4 + p * 2;
    for (let y = 2; y <= 8 + (p === 1 ? 1 : 0); y += 1) {
      for (let z = 4; z <= 11; z += 1) {
        const arch = (z === 4 || z === 11) && y >= 7;
        if (arch) continue;
        const sheen = Math.round(Math.sin((z - 7.5) * 0.55) * 14 + (y - 5) * 3);
        g.set(px, y, z, shade(FORGED, sheen), 'forged_metal');
        if (p === 0 && (z === 5 || z === 10) && y === 6) {
          g.set(px + 1, y, z, shade(IRON, 18), 'iron'); // rivet stud
        }
      }
    }
  }

  // 5) Right-rear compartment (x=11..16, z=3..7): shallow rivet tray filled with iron rivets
  for (let z = 3; z <= 7; z += 1) {
    for (let x = 11; x <= 16; x += 1) {
      g.set(x, 3, z, shade(IRON, -12), 'iron');
      if ((x + z) % 2 === 0 && x <= 15 && z <= 6) {
        g.set(x, 4, z, shade(FORGED, 14 + ((x * 3 + z) % 5) * 3), 'forged_metal');
      }
    }
  }

  // 6) Right-front compartment (x=11..16, z=9..12): stacked fur strap patches
  for (let y = 2; y <= 5; y += 1) {
    for (let z = 9; z <= 12; z += 1) {
      for (let x = 11; x <= 16; x += 1) {
        if (y === 5 && x >= 15) continue;
        g.set(x, y, z, shade(HIDE, (y - 3) * 8 + (z - 10) * 3), 'fur');
      }
    }
  }

  // 7) Small iron riveting hammer resting diagonally across the front-right crate rim
  // Timber handle
  for (let t = 0; t <= 8; t += 1) {
    const hx = 9 + t;
    const hz = 12 - Math.floor(t * 0.25);
    g.set(hx, 8, hz, shade(OAK, 14 + t * 2), 'timber');
  }
  // Hammer head resting at x=16..17, z=8..12
  for (let z = 8; z <= 12; z += 1) {
    g.set(16, 8, z, shade(IRON, z === 10 ? 18 : 4), 'iron');
    g.set(17, 8, z, shade(FORGED, z === 8 ? 22 : -4), 'forged_metal');
    if (z >= 9 && z <= 11) {
      g.set(16, 9, z, shade(IRON, 14), 'iron');
    }
  }

  g.pruneFloatingVoxels?.();
  return g;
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

export function buildVisual(opts = {}, ctx = {}) {
  return build(ITEM_ID, opts, ctx);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = Object.freeze({
  ...furnishingMeta,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
