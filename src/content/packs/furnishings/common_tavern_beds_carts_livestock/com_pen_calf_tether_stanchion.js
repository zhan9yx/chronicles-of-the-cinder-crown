/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_calf_tether_stanchion.js
 * Wave COMMON-13 Slice 5: Simple Pine Calf Tether Post (松木栓犊桩)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_calf_tether_stanchion';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'stone', 'iron', 'thatch']);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '松木栓犊桩',
  nameEn: 'Simple Pine Calf Tether Post',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['common_13', 'livestock', 'prop', 'common_everyday']),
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
  const W = 16;
  const H = 22;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  const PINE = 0x9b7447;
  const PINE_DARK = 0x73522f;
  const ENDGRAIN = 0xbc9668;
  const STONE = 0x73777c;
  const IRON = 0x454b52;
  const HEMP = 0xb5985b;

  const cx = 7.5;
  const cz = 7.5;

  // 1) Buried-style chiseled stone curb collar base grounded at y=0..2
  for (let y = 0; y <= 2; y += 1) {
    const rad = y === 0 ? 4.8 : (y === 1 ? 4.1 : 3.2);
    for (let z = 2; z <= 13; z += 1) {
      for (let x = 2; x <= 13; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rad) continue;
        const chiseled = Math.round(Math.sin(Math.atan2(z - cz, x - cx) * 6) * 9 + (y - 1) * 5);
        g.set(x, y, z, shade(STONE, chiseled), 'stone');
      }
    }
  }

  // 2) Chamfered octagonal pine timber tether post (y=3..18)
  for (let y = 3; y <= 18; y += 1) {
    for (let z = 5; z <= 10; z += 1) {
      for (let x = 5; x <= 10; x += 1) {
        const adx = Math.abs(x - cx);
        const adz = Math.abs(z - cz);
        // Chamfered octagon cross-section
        if (adx > 2.0 || adz > 2.0 || adx + adz > 3.1) continue;
        const grain = Math.round(Math.sin((x + z) * 0.9) * 5 + (y - 10) * 1.2);
        g.set(x, y, z, shade(y <= 6 ? PINE_DARK : PINE, grain), 'timber');
      }
    }
  }

  // 3) Carved stepped pyramid top cap (y=19..20)
  for (let z = 5; z <= 10; z += 1) {
    for (let x = 5; x <= 10; x += 1) {
      const adx = Math.abs(x - cx);
      const adz = Math.abs(z - cz);
      if (adx <= 2.3 && adz <= 2.3 && adx + adz <= 3.6) {
        g.set(x, 19, z, shade(ENDGRAIN, Math.round((adx + adz) * -4 + 12)), 'endgrain');
      }
      if (adx <= 1.2 && adz <= 1.2) {
        g.set(x, 20, z, shade(PINE, 14), 'timber');
      }
    }
  }

  // 4) Proud wrought-iron rotating ring collar (y=14..15) + hanging tether ring on +Z face
  for (let y = 14; y <= 15; y += 1) {
    for (let z = 4; z <= 11; z += 1) {
      for (let x = 4; x <= 11; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d >= 2.1 && d <= 3.2) {
          g.set(x, y, z, shade(IRON, y === 15 ? 14 : -4), 'iron');
        }
      }
    }
  }
  // Iron eye-ring loop on +Z front face (z=11..12, y=12..14)
  g.set(7, 14, 11, shade(IRON, 18), 'iron');
  g.set(8, 14, 11, shade(IRON, 18), 'iron');
  g.set(7, 14, 12, shade(IRON, 16), 'iron');
  g.set(8, 14, 12, shade(IRON, 16), 'iron');
  g.set(7, 13, 12, shade(IRON, 10), 'iron');
  g.set(8, 13, 12, shade(IRON, 10), 'iron');
  g.set(7, 12, 12, shade(IRON, 4), 'iron');
  g.set(8, 12, 12, shade(IRON, 4), 'iron');

  // 5) Coiled hemp thatch tether lead draped down from iron ring to stone curb base
  let prevRx = null;
  let prevRz = null;
  for (let y = 12; y >= 2; y -= 1) {
    const t = (12 - y) / 10;
    const rx = Math.round(7.5 + Math.sin(t * Math.PI * 1.2) * 1.8);
    const rz = Math.min(13, Math.round(12.0 - t * 0.5));
    g.set(rx, y, rz, shade(HEMP, (y % 2 === 0 ? 10 : -8)), 'thatch');
    if (prevRx !== null && (prevRx !== rx || prevRz !== rz)) {
      const stepX = rx > prevRx ? 1 : -1;
      for (let bx = prevRx; bx !== rx; bx += stepX) {
        g.set(bx, y, prevRz, shade(HEMP, -2), 'thatch');
      }
      g.set(rx, y, prevRz, shade(HEMP, -2), 'thatch');
    }
    if (y <= 6) {
      g.set(rx, y, Math.min(13, rz - 1), shade(HEMP, -4), 'thatch');
    }
    prevRx = rx;
    prevRz = rz;
  }
  // Connect bottom of tether rope orthogonally into stone curb coil
  if (prevRx !== null) {
    g.set(prevRx, 2, 11, shade(HEMP, -6), 'thatch');
    g.set(prevRx, 1, 11, shade(HEMP, -10), 'thatch');
  }
  // Coiled rope loops resting atop the stone curb at y=1..2
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 1.7 + 0.25;
    const lx = Math.round(cx + Math.cos(ang) * 3.6);
    const lz = Math.round(cz + Math.sin(ang) * 3.6);
    if (lx >= 1 && lx < W - 1 && lz >= 1 && lz < D - 1) {
      g.set(lx, 2, lz, shade(HEMP, (a % 3) * 6 - 6), 'thatch');
      if (a % 2 === 0) g.set(lx, 1, lz, shade(HEMP, -12), 'thatch');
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
