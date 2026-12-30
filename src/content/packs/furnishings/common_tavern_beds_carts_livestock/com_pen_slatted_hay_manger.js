/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_slatted_hay_manger.js
 * COMMON-13 Slice 4: V-Slatted Timber Hay Feed Manger (人字木条喂草槽).
 * - Exact VOXEL_SIZE = 0.0625, category = 'prop'.
 * - Sturdy 4-legged frame with catch-tray skirt, V-slatted angled timber rack,
 *   iron corner bolts, and loose thatch hay wisps nestled inside.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_slatted_hay_manger';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';

const DISPLAY_NAME_EN = 'V-Slatted Timber Hay Feed Manger';
const DISPLAY_NAME_ZH = '人字木条喂草槽';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'thatch']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'manger', 'hay', 'livestock', 'common_everyday']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, vs) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, vs);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(dst.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < src.dimY; y += 2) {
    for (let z = 0; z < src.dimZ; z += 2) {
      for (let x = 0; x < src.dimX; x += 2) {
        let pick = 0;
        let pickMat = null;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y + dy; if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z + dz; if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x + dx; if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || MATERIAL_KEYS[0];
              if (!pick || mk === 'iron') {
                pick = v;
                pickMat = mk;
              }
            }
          }
        }
        if (pick) dst.set(x >> 1, y >> 1, z >> 1, pick & 0xffffff, pickMat);
      }
    }
  }
  return dst;
}

function timberShade(x, y, z, darkBias = 0) {
  const w = Math.sin(x * 0.7 + y * 0.95 + z * 0.6) * 0.5 + 0.5;
  const dark = 0x563922;
  const mid = 0x825a37;
  const light = 0xa97b4f;
  let c = mixHex(dark, mid, clamp(w * 0.7 + (y / 18) * 0.25 - darkBias, 0, 1));
  c = mixHex(c, light, clamp(w - 0.35 - darkBias, 0, 1));
  return c;
}

function endgrainShade(x, y, z) {
  const r = Math.sin(x * 1.4 + z * 1.4 + y * 0.6) * 0.5 + 0.5;
  return mixHex(0x63442a, 0xa97d53, clamp(r * 0.7 + 0.2, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.5 + z * 2.1) * 0.5 + 0.5;
  return mixHex(0x282b2e, 0x51565b, clamp(n * 0.7 + 0.16, 0, 1));
}

function hayShade(x, y, z) {
  const n = Math.sin(x * 1.85 + y * 2.4 + z * 1.55) * 0.5 + 0.5;
  const f = Math.cos(x * 2.7 - y * 1.6 + z * 2.3) * 0.5 + 0.5;
  let c = mixHex(0x8e7233, 0xb89643, clamp(n * 0.75 + f * 0.25, 0, 1));
  c = mixHex(c, 0xd8b965, clamp(f * 0.7 + (y / 16) * 0.35 - 0.35, 0, 1));
  return c;
}

function buildGrid() {
  const W = 30; // 1.875m
  const H = 18; // 1.125m
  const D = 14; // 0.875m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const setBox = (x0, x1, y0, y1, z0, z1, mat, fn) => {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          g.set(x, y, z, fn(x, y, z), mat);
        }
      }
    }
  };

  // Sturdy 4 corner legs (y = 0..17)
  for (const [lx0, lx1] of [[1, 2], [27, 28]]) {
    for (const [lz0, lz1] of [[1, 2], [11, 12]]) {
      setBox(lx0, lx1, 0, 16, lz0, lz1, 'timber', (x, y, z) => timberShade(x, y, z, 0.08));
      setBox(lx0, lx1, 17, 17, lz0, lz1, 'endgrain', endgrainShade);
    }
    // Lower side cross-stretchers (y = 2..3)
    setBox(lx0, lx1, 2, 3, 2, 11, 'timber', timberShade);
    // Upper end rails (y = 15..16)
    setBox(lx0, lx1, 15, 16, 2, 11, 'timber', timberShade);
  }

  // Longitudinal lower tie beam (y = 2..3, z = 6..7)
  setBox(2, 27, 2, 3, 6, 7, 'timber', timberShade);

  // Diagonal corner knee braces under the catch-tray (y = 4..6)
  for (let i = 0; i < 3; i++) {
    for (const lz of [1, 2, 11, 12]) {
      g.set(3 + i, 3 + i, lz, timberShade(3 + i, 3 + i, lz, 0.1), 'timber');
      g.set(26 - i, 3 + i, lz, timberShade(26 - i, 3 + i, lz, 0.1), 'timber');
    }
  }

  // Catch-tray floor & skirt lip (y = 6..7, x = 1..28, z = 1..12)
  setBox(1, 28, 6, 6, 1, 12, 'timber', (x, y, z) => timberShade(x, y, z, 0.06));
  // Raised +1-voxel skirt lip along front/back/ends (y = 7..8)
  for (let x = 1; x <= 28; x++) {
    g.set(x, 7, 1, timberShade(x, 7, 1), 'timber');
    g.set(x, 7, 12, timberShade(x, 7, 12), 'timber');
    g.set(x, 8, 1, timberShade(x, 8, 1), 'timber');
    g.set(x, 8, 12, timberShade(x, 8, 12), 'timber');
  }
  for (let z = 1; z <= 12; z++) {
    g.set(1, 7, z, timberShade(1, 7, z), 'timber');
    g.set(28, 7, z, timberShade(28, 7, z), 'timber');
    g.set(1, 8, z, timberShade(1, 8, z), 'timber');
    g.set(28, 8, z, timberShade(28, 8, z), 'timber');
  }

  // Top front & back horizontal manger rails (y = 15..16, z = 1..2 and z = 11..12)
  setBox(1, 28, 15, 16, 1, 2, 'timber', timberShade);
  setBox(1, 28, 15, 16, 11, 12, 'timber', timberShade);

  // V-rack lower spine rail (y = 7..8, z = 6..7)
  setBox(2, 27, 7, 8, 6, 7, 'timber', (x, y, z) => timberShade(x, y, z, 0.1));

  // Slatted V-rack bars (every 3 voxels in X: 4, 7, 10, 13, 16, 19, 22, 25)
  const slatXs = [4, 7, 10, 13, 16, 19, 22, 25];
  for (const sx of slatXs) {
    for (let y = 8; y <= 15; y++) {
      const t = (y - 8) / 7;
      const zFront = Math.round(6 - t * 4); // 6 -> 2
      const zBack = Math.round(7 + t * 4);  // 7 -> 11
      g.set(sx, y, zFront, timberShade(sx, y, zFront), 'timber');
      g.set(sx, y, zBack, timberShade(sx, y, zBack), 'timber');
    }
  }

  // Iron corner bolts & strap brackets at all 4 upper corners and lower tray corners
  for (const ix of [1, 28]) {
    for (const iz of [1, 12]) {
      const ox = ix === 1 ? 0 : 29;
      const oz = iz === 1 ? 0 : 13;
      for (const by of [6, 7, 15, 16]) {
        g.set(ox, by, iz, ironShade(ox, by, iz), 'iron');
        g.set(ix, by, oz, ironShade(ix, by, oz), 'iron');
      }
      g.set(ox, 16, iz === 1 ? 2 : 11, ironShade(ox, 16, iz), 'iron');
      g.set(ix === 1 ? 2 : 27, 16, oz, ironShade(ix, 16, oz), 'iron');
    }
  }

  // Loose thatch hay wisps nestled inside the V-rack (y = 8..15)
  for (let y = 8; y <= 14; y++) {
    const t = (y - 8) / 6;
    const zIn0 = Math.round(6 - t * 3);
    const zIn1 = Math.round(7 + t * 3);
    for (let x = 3; x <= 26; x++) {
      for (let z = zIn0; z <= zIn1; z++) {
        // Fill organic hay mass with ragged upper edge
        const mound = Math.sin(x * 0.42) * 1.4 + Math.cos(z * 0.9 + x * 0.7) * 0.8;
        const maxH = 12.2 + mound;
        if (y <= maxH) {
          g.set(x, y, z, hayShade(x, y, z), 'thatch');
        }
      }
    }
  }
  // Upper hay tufts peeking out between slats (y = 14..15)
  for (const [tx, ty, tz] of [
    [5, 13, 3], [6, 14, 4], [8, 13, 10], [11, 14, 5], [14, 15, 6],
    [15, 15, 7], [17, 14, 8], [18, 13, 4], [21, 14, 9], [23, 13, 5],
    [24, 13, 10], [12, 13, 10], [9, 14, 6], [20, 14, 6],
  ]) {
    g.set(tx, ty, tz, hayShade(tx, ty, tz), 'thatch');
  }
  // Small fallen hay wisps resting in the catch-tray below (y = 7)
  for (const [hx, hz] of [
    [5, 3], [6, 3], [9, 10], [11, 2], [14, 11], [17, 3], [19, 10], [22, 2], [24, 10], [15, 2],
  ]) {
    g.set(hx, 7, hz, hayShade(hx, 7, hz), 'thatch');
  }

  g.pruneFloatingVoxels();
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

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
});

export default entry;
