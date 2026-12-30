import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_bed_inn_linen_chest_bench';
export const DISPLAY_NAME_EN = 'Worn Foot-Of-Bed Linen Chest';
export const DISPLAY_NAME_ZH = '旧床尾布草木箱';
export const CATEGORY = 'furnishing';
export const VOXEL_SIZE = 0.0625;

const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fabric', 'endgrain']);

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze(['floor', 'foot_of_bed']),
    tags: Object.freeze(['common_everyday', 'furnishing', 'chest', 'bench', 'linen_storage']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  role: 'chest',
  seatY: 0.4375,
  interactionType: 'use',
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'use_front',
      kind: 'stand',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.85 }) }),
    }),
  ]),
});

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  return (Math.imul(n, 1274126177) >>> 0) / 4294967295;
}
function shadeHex(hex, delta) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(delta), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(delta), 0, 255);
  const b = clamp((hex & 255) + Math.round(delta), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function buildGrid() {
  const W = 24, H = 10, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  // Four corner bracket feet grounded at y = 0
  for (const fx of [2, 3, 20, 21]) {
    for (const fz of [2, 3, 8, 9]) {
      g.set(fx, 0, fz, shadeHex(0x63442a, (hash3(fx, 0, fz) - 0.5) * 14), 'endgrain');
    }
  }

  // Worn pine chest box body (x=2..21, y=1..6, z=2..9) with recessed panels
  for (let y = 1; y <= 6; y++) {
    for (let z = 2; z <= 9; z++) {
      for (let x = 2; x <= 21; x++) {
        const isEdgeX = (x === 2 || x === 3 || x === 20 || x === 21);
        const isEdgeZ = (z === 2 || z === 3 || z === 8 || z === 9);
        const isEdgeY = (y === 1 || y === 6);
        const isMidStile = (x === 11 || x === 12);
        const isOuterFace = (x === 2 || x === 21 || z === 2 || z === 9);
        const isRecessFrontBack = (z === 2 || z === 9) && y >= 2 && y <= 5 && !isEdgeX && !isMidStile;
        const isRecessSide = (x === 2 || x === 21) && y >= 2 && y <= 5 && !isEdgeZ;

        if (isRecessFrontBack || isRecessSide) continue;
        const j = (hash3(x, y, z) - 0.5) * 16;
        const grain = Math.sin(x * 0.7 + y * 1.4) * 6;
        const mat = isOuterFace && isEdgeX && isEdgeZ ? 'timber' : 'timber';
        const base = isEdgeY ? 0x7b5636 : (isRecessFrontBack ? 0x6e4d30 : 0x8e6742);
        g.set(x, y, z, shadeHex(base, j + grain), mat);
      }
    }
  }

  // Recessed inner panel backing so panels read crisp and shadowed
  for (let y = 2; y <= 5; y++) {
    for (let x = 4; x <= 19; x++) {
      if (x === 11 || x === 12) continue;
      const j = (hash3(x, y, 3) - 0.5) * 14;
      g.set(x, y, 3, shadeHex(0x6c4c2f, j), 'timber');
      g.set(x, y, 8, shadeHex(0x6c4c2f, j), 'timber');
    }
    for (let z = 4; z <= 7; z++) {
      const j = (hash3(3, y, z) - 0.5) * 14;
      g.set(3, y, z, shadeHex(0x6a4a2d, j), 'timber');
      g.set(20, y, z, shadeHex(0x6a4a2d, j), 'timber');
    }
  }

  // Chamfered overhanging pine lid (x=1..22, y=7..8, z=1..10)
  for (let z = 1; z <= 10; z++) {
    for (let x = 1; x <= 22; x++) {
      const j = (hash3(x, 7, z) - 0.5) * 14;
      const plankSeam = (z === 4 || z === 7) ? -10 : 0;
      g.set(x, 7, z, shadeHex(0x98704a, j + plankSeam), 'timber');
      // Chamfered upper row inset 1 voxel on outer corners
      if (x >= 2 && x <= 21 && z >= 2 && z <= 9) {
        g.set(x, 8, z, shadeHex(0xa37b54, j + plankSeam + 6), 'timber');
      }
    }
  }

  // +1-voxel proud iron strap hinges on rear edge (z=1..2, top y=8)
  for (const hx of [6, 17]) {
    for (let y = 5; y <= 7; y++) {
      g.set(hx, y, 1, shadeHex(0x4a4e54, (hash3(hx, y, 1) - 0.5) * 14), 'iron');
    }
    for (let z = 2; z <= 5; z++) {
      g.set(hx, 8, z, shadeHex(0x52575e, (hash3(hx, 8, z) - 0.5) * 12), 'iron');
    }
  }

  // Front iron lockplate & keyhole hasp (x=11..12, y=4..6, z=10)
  for (let y = 4; y <= 6; y++) {
    g.set(11, y, 10, shadeHex(0x4e5359, (hash3(11, y, 10) - 0.5) * 12), 'iron');
    g.set(12, y, 10, shadeHex(0x4e5359, (hash3(12, y, 10) - 0.5) * 12), 'iron');
  }
  g.set(11, 7, 10, shadeHex(0x63686f, 4), 'iron');
  g.set(12, 7, 10, shadeHex(0x63686f, 4), 'iron');

  // Folded cream-slate spare linen sheet draped casually over right corner of lid (x=18..22)
  for (let x = 18; x <= 22; x++) {
    for (let z = 3; z <= 9; z++) {
      const j = (hash3(x, 9, z) - 0.5) * 14;
      const border = (z === 3 || z === 9) ? 0x6f8498 : 0xd9d4c7;
      if (x <= 21) g.set(x, 9, z, shadeHex(border, j), 'fabric');
      if (x === 22 && z >= 4 && z <= 8) {
        for (let y = 5; y <= 8; y++) {
          g.set(22, y, z, shadeHex(y === 5 ? 0x6f8498 : 0xd0cbbd, j - (8 - y) * 5), 'fabric');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0;
        outer:
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
                if (v) { best = v; break outer; }
              }
            }
          }
        }
        if (best) {
          const matId = (best >>> 24) & 0xff;
          dst.set(x, y, z, best & 0xffffff, dst.materialKeys[matId - 1] || dst.materialKeys[0]);
        }
      }
    }
  }
  return dst;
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

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  id: ITEM_ID,
  displayNameEn: DISPLAY_NAME_EN,
  displayNameZh: DISPLAY_NAME_ZH,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
