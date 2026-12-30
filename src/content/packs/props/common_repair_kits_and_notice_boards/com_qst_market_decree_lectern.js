import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_market_decree_lectern';
export const VOXEL_SIZE = 0.0625;
const CATEGORY = 'furnishing';
const SUB_KIND = 'decree_lectern';
const MATERIAL_KEYS = Object.freeze(['ashlar', 'timber', 'iron', 'fabric', 'glaze', 'endgrain']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'lectern', 'decree', 'civic', SUB_KIND]),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: CATEGORY,
  subKind: SUB_KIND,
  role: 'lectern',
  interactionType: 'use',
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'use_front',
      kind: 'stand',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.85 }),
      }),
    }),
  ]),
  dryShell: true,
  dryShellOnly: true,
  fluidContainers: Object.freeze([]),
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function ashlarCol(x, y, z, seed = 0) {
  const mortar = (y % 2 === 0 && (x + z) % 3 === 0) ? -14 : 4;
  const n = (hash3(x, y, z, seed + 41) - 0.5) * 18;
  return rgb(146 + mortar + n, 142 + mortar + n, 134 + mortar + n * 0.9);
}

function timberCol(x, y, z, axis = 'y', seed = 0) {
  const s = axis === 'x' ? Math.floor(x / 3) : Math.floor(y / 3);
  const g = (hash3(s, y, z, seed + 17) - 0.5) * 20;
  const n = (hash3(x, y, z, seed) - 0.5) * 12;
  return rgb(104 + g + n, 74 + g * 0.78 + n * 0.85, 48 + g * 0.58 + n * 0.7);
}

function endgrainCol(x, y, z) {
  const n = (hash3(x, y, z, 88) - 0.5) * 20;
  return rgb(138 + n, 108 + n * 0.85, 76 + n * 0.7);
}

function ironCol(x, y, z) {
  const n = (hash3(x, y, z, 121) - 0.5) * 16;
  return rgb(70 + n, 74 + n, 80 + n);
}

function scrollCol(x, y, z) {
  const n = (hash3(x, y, z, 155) - 0.5) * 14;
  return rgb(224 + n, 210 + n, 174 + n);
}

function crimsonSealCol(x, y, z) {
  const n = (hash3(x, y, z, 199) - 0.5) * 16;
  return rgb(176 + n, 36 + n * 0.4, 34 + n * 0.4);
}

function drawBox(g, x0, y0, z0, x1, y1, z1, colFn, mat) {
  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        g.set(x, y, z, colFn(x, y, z), mat);
      }
    }
  }
}

function downsampleLod1(src, pitch) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, pitch);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestMat = 'timber';
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || 'timber';
              const prio = mk === 'glaze' ? 6 : mk === 'fabric' ? 5 : mk === 'iron' ? 4 : mk === 'ashlar' ? 2 : 1;
              if (prio + oy > bestScore) {
                bestScore = prio + oy;
                bestHex = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dg.set(dx, dy, dz, bestHex, bestMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function buildGrid() {
  const W = 18;
  const H = 24;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Carved civic stepped ashlar plinth base (y=0..4)
  for (let x = 2; x <= 15; x += 1) {
    for (let z = 2; z <= 13; z += 1) {
      if ((x === 2 || x === 15) && (z === 2 || z === 13)) continue; // chamfered corners
      g.set(x, 0, z, ashlarCol(x, 0, z, 1), 'ashlar');
      g.set(x, 1, z, ashlarCol(x, 1, z, 2), 'ashlar');
    }
  }
  drawBox(g, 4, 2, 4, 13, 3, 11, (x, y, z) => ashlarCol(x, y, z, 3), 'ashlar');
  drawBox(g, 5, 4, 5, 12, 4, 10, (x, y, z) => ironCol(x, y, z), 'iron'); // base collar ring

  // Tapered fluted timber pedestal column (y=5..15)
  for (let y = 5; y <= 15; y += 1) {
    for (let x = 6; x <= 11; x += 1) {
      for (let z = 6; z <= 9; z += 1) {
        const flute = (x === 7 || x === 10) && (z === 6 || z === 9) && y > 6 && y < 14;
        if (flute) continue;
        g.set(x, y, z, timberCol(x, y, z, 'y', 5), 'timber');
      }
    }
  }
  // Mid-column iron reinforcement collar
  drawBox(g, 5, 10, 5, 12, 10, 10, (x, y, z) => ironCol(x, y, z), 'iron');

  // Carved timber corbel brackets supporting desk overhang
  drawBox(g, 4, 15, 6, 13, 16, 9, (x, y, z) => timberCol(x, y, z, 'x', 11), 'timber');
  drawBox(g, 3, 16, 5, 14, 17, 10, (x, y, z) => timberCol(x, y, z, 'x', 12), 'timber');

  // Slanted civic reading desk top (sloping down toward reader at +Z)
  for (let z = 3; z <= 12; z += 1) {
    const slopeY = 22 - Math.floor((z - 3) * 0.45);
    drawBox(g, 2, slopeY - 1, z, 15, slopeY, z, (x, y, zz) => timberCol(x, y, zz, 'x', 21), 'timber');
    // Proud carved side moldings
    g.set(2, slopeY + 1, z, timberCol(2, slopeY + 1, z, 'x', 22), 'timber');
    g.set(15, slopeY + 1, z, timberCol(15, slopeY + 1, z, 'x', 23), 'timber');
  }
  // Bottom desk book-stop lip molding (+1v proud)
  drawBox(g, 2, 19, 12, 15, 19, 12, (x, y, z) => timberCol(x, y, z, 'x', 24), 'timber');

  // Unrolled fabric town decree scroll resting proud on slanted desk
  for (let z = 4; z <= 11; z += 1) {
    const sy = 23 - Math.floor((z - 3) * 0.45);
    drawBox(g, 4, sy, z, 13, sy, z, (x, y, zz) => scrollCol(x, y, zz), 'fabric');
  }
  // Rolled scroll ends (top & bottom cylindrical endgrain cores wrapped in fabric)
  drawBox(g, 4, 23, 4, 13, 23, 4, (x, y, z) => scrollCol(x, y, z), 'fabric');
  g.set(3, 23, 4, endgrainCol(3, 23, 4), 'endgrain');
  g.set(14, 23, 4, endgrainCol(14, 23, 4), 'endgrain');

  drawBox(g, 4, 20, 11, 13, 20, 11, (x, y, z) => scrollCol(x, y, z), 'fabric');
  g.set(3, 20, 11, endgrainCol(3, 20, 11), 'endgrain');
  g.set(14, 20, 11, endgrainCol(14, 20, 11), 'endgrain');

  // Iron clamp bar pressing upper edge of decree scroll
  drawBox(g, 3, 23, 5, 14, 23, 5, (x, y, z) => ironCol(x, y, z), 'iron');
  g.set(3, 22, 5, ironCol(3, 22, 5), 'iron');
  g.set(14, 22, 5, ironCol(14, 22, 5), 'iron');

  // Crimson glaze wax seal + ribbon pendant hanging from bottom of scroll
  drawBox(g, 8, 20, 10, 9, 20, 10, (x, y, z) => crimsonSealCol(x, y, z), 'glaze');
  g.set(8, 21, 9, crimsonSealCol(8, 21, 9), 'glaze');
  g.set(9, 21, 9, crimsonSealCol(9, 21, 9), 'glaze');
  // Small hanging seal ribbon tip over front lip
  g.set(8, 19, 13, crimsonSealCol(8, 19, 13), 'glaze');
  g.set(8, 18, 13, crimsonSealCol(8, 18, 13), 'glaze');
  g.set(8, 19, 12, crimsonSealCol(8, 19, 12), 'glaze');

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

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_12_repair_kits_and_notice_boards',
  name: '铁夹城镇公告讲台',
  nameEn: 'Iron-Clipped Town Decree Lectern',
  category: CATEGORY,
  subKind: SUB_KIND,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'lectern', 'decree', 'civic', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
