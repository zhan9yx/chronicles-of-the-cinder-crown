/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_swinging_wood_gate_2m.js
 * COMMON-13 Slice 4: Latched Timber Livestock Pen Gate 2m (木栓牲口圈门二米).
 * - Exact VOXEL_SIZE = 0.0625, category = 'prop', 2.0m wide (32 voxels).
 * - Twin gateposts on stepped stone bases, Z-braced horizontal timber leaf,
 *   +1-voxel wrought-iron strap hinges, and sliding wooden/iron latch bar.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_swinging_wood_gate_2m';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';

const DISPLAY_NAME_EN = 'Latched Timber Livestock Pen Gate 2m';
const DISPLAY_NAME_ZH = '木栓牲口圈门二米';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'stone', 'iron']);

export const modularKit = Object.freeze({
  spanM: 2,
  hollowClearance: true,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'gate', 'livestock', 'pen', 'modular_2m', 'common_everyday']),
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
  modularKit,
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

function woodShade(x, y, z, isPost, isBrace) {
  const dark = isPost ? 0x4e3522 : isBrace ? 0x5c3e26 : 0x67452a;
  const mid = isPost ? 0x6f4d32 : isBrace ? 0x825937 : 0x8f633d;
  const light = isPost ? 0x8c6443 : isBrace ? 0x9f724c : 0xb08056;
  const wave = Math.sin(x * 0.65 + y * 0.9 + z * 0.5) * 0.5 + 0.5;
  const grad = clamp(y / 21, 0, 1) * 0.25 + wave * 0.55;
  let c = mixHex(dark, mid, clamp(grad * 1.15, 0, 1));
  c = mixHex(c, light, clamp(grad - 0.35, 0, 1));
  return c;
}

function endgrainShade(x, y, z) {
  const ring = Math.sin((x * 1.3 + z * 1.3) * 1.8) * 0.5 + 0.5;
  return mixHex(0x63442a, 0xa87c52, clamp(ring * 0.7 + (y > 18 ? 0.2 : 0), 0, 1));
}

function stoneShade(x, y, z) {
  const n = Math.sin(x * 1.7 + y * 2.1 + z * 1.3) * 0.5 + 0.5;
  const base = mixHex(0x5e6061, 0x8a8d8d, n * 0.75 + (y / 4) * 0.25);
  return mixHex(base, 0x6b705c, y === 0 ? 0.28 : 0.06);
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.4 + z * 2.3) * 0.5 + 0.5;
  return mixHex(0x282b2e, 0x4e5459, clamp(n * 0.75 + (y > 12 ? 0.18 : 0), 0, 1));
}

function buildGrid() {
  const W = 32; // 2.0m exact
  const H = 22; // 1.375m
  const D = 8;  // 0.50m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const setBox = (x0, x1, y0, y1, z0, z1, mat, colorFn) => {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          g.set(x, y, z, colorFn(x, y, z), mat);
        }
      }
    }
  };

  // Twin gateposts on stepped stone bases (x = 0..3 and x = 28..31)
  for (const [px0, px1] of [[0, 3], [28, 31]]) {
    // Lower stone plinth (y = 0..1, full depth 0..7)
    setBox(px0, px1, 0, 1, 0, 7, 'stone', stoneShade);
    // Upper stone collar (y = 2..3, depth 1..6)
    setBox(px0, px1, 2, 3, 1, 6, 'stone', stoneShade);
    // Core timber post (y = 4..20, depth 2..5)
    setBox(px0, px1, 4, 20, 2, 5, 'timber', (x, y, z) => woodShade(x, y, z, true, false));
    // Chamfered endgrain cap at top (y = 21, inset 1 in depth)
    setBox(px0, px1, 21, 21, 3, 4, 'endgrain', endgrainShade);
    setBox(px0 + 1, px1 - 1, 21, 21, 2, 5, 'endgrain', endgrainShade);
    // Post collar molding band (y = 19, proud at z = 1 and z = 6)
    setBox(px0, px1, 19, 19, 1, 1, 'endgrain', endgrainShade);
    setBox(px0, px1, 19, 19, 6, 6, 'endgrain', endgrainShade);
  }

  // Gate leaf stiles (hollow clearance below y = 3!)
  // Hinge stile (x = 4..5) and latch stile (x = 26..27)
  setBox(4, 5, 3, 18, 3, 4, 'timber', (x, y, z) => woodShade(x, y, z, false, true));
  setBox(26, 27, 3, 18, 3, 4, 'timber', (x, y, z) => woodShade(x, y, z, false, true));
  // Exposed endgrain stile tops
  setBox(4, 5, 18, 18, 3, 4, 'endgrain', endgrainShade);
  setBox(26, 27, 18, 18, 3, 4, 'endgrain', endgrainShade);

  // 4 horizontal rails (x = 4..27, z = 3..4)
  for (const [ry0, ry1] of [[3, 4], [7, 8], [11, 12], [16, 17]]) {
    setBox(4, 27, ry0, ry1, 3, 4, 'timber', (x, y, z) => woodShade(x, y, z, false, false));
  }

  // Center vertical mullion brace (x = 15..16, y = 3..17, proud at z = 2 & 5 at joints)
  setBox(15, 16, 3, 17, 3, 4, 'timber', (x, y, z) => woodShade(x, y, z, false, true));

  // Diagonal Z-brace (from bottom-left (6, 5) to top-right (25, 15))
  for (let x = 6; x <= 25; x++) {
    const t = (x - 6) / 19;
    const yMid = Math.round(5 + t * 10);
    for (let dy = -1; dy <= 0; dy++) {
      const y = clamp(yMid + dy, 4, 16);
      g.set(x, y, 2, woodShade(x, y, 2, false, true), 'timber');
      g.set(x, y, 5, woodShade(x, y, 5, false, true), 'timber');
      g.set(x, y, 3, woodShade(x, y, 3, false, true), 'timber');
      g.set(x, y, 4, woodShade(x, y, 4, false, true), 'timber');
    }
  }

  // Joinery pegs in endgrain along stiles & rails (proud 1v on front/back)
  for (const py of [4, 8, 12, 17]) {
    g.set(5, py, 2, endgrainShade(5, py, 2), 'endgrain');
    g.set(26, py, 2, endgrainShade(26, py, 2), 'endgrain');
    g.set(15, py, 5, endgrainShade(15, py, 5), 'endgrain');
  }

  // +1-voxel wrought-iron strap hinges connecting left post (x=2..3) to gate leaf (x=4..10)
  for (const hy of [7, 16]) {
    // Wrap strap around left post
    setBox(1, 3, hy, hy + 1, 1, 1, 'iron', ironShade);
    setBox(1, 3, hy, hy + 1, 6, 6, 'iron', ironShade);
    setBox(3, 3, hy, hy + 1, 2, 5, 'iron', ironShade);
    // Pintle hinge barrel bridging post to stile
    setBox(3, 4, hy - 1, hy + 2, 2, 2, 'iron', ironShade);
    setBox(3, 4, hy - 1, hy + 2, 5, 5, 'iron', ironShade);
    // Long strap arms proud at z = 2 and z = 5
    setBox(4, 10, hy, hy + 1, 2, 2, 'iron', ironShade);
    setBox(4, 10, hy, hy + 1, 5, 5, 'iron', ironShade);
    // Slight rivet boss bumps
    g.set(6, hy, 1, ironShade(6, hy, 1), 'iron');
    g.set(9, hy, 1, ironShade(9, hy, 1), 'iron');
    g.set(6, hy, 6, ironShade(6, hy, 6), 'iron');
    g.set(9, hy, 6, ironShade(9, hy, 6), 'iron');
  }

  // Sliding wooden/iron latch bar bridging latch stile (x=26..27) into right post (x=28..29)
  setBox(22, 29, 11, 12, 2, 2, 'timber', (x, y, z) => woodShade(x, y, z, true, false));
  setBox(22, 29, 11, 12, 5, 5, 'timber', (x, y, z) => woodShade(x, y, z, true, false));
  // Iron latch collar & handle knob
  setBox(23, 24, 10, 13, 1, 1, 'iron', ironShade);
  setBox(23, 24, 10, 13, 6, 6, 'iron', ironShade);
  // Iron keep bracket on right post
  setBox(28, 30, 10, 13, 1, 1, 'iron', ironShade);
  setBox(28, 30, 10, 13, 6, 6, 'iron', ironShade);
  setBox(28, 28, 11, 12, 2, 5, 'iron', ironShade);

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
    modularKit,
  });
  return { ...handle, grid: g, furnishingMeta, modularKit };
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  modularKit,
  atomicSpec,
  furnishingMeta,
  build,
});

export default entry;
