import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_covered_crossroads_kiosk';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'building';
export const MATERIAL_KEYS = Object.freeze(['ashlar', 'stone', 'timber', 'tile', 'fabric', 'iron', 'brass', 'glaze']);

export const civicStructureMeta = Object.freeze({
  archetype: 'plaza_pavilion_stall',
  openAir: true,
});

function hash3(x, y, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041) + Math.imul(seed | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function tone(palette, x, y, z, seed = 23) {
  return palette[hash3(x, y, z, seed) % palette.length];
}

const ASHLAR = [0x8b867d, 0x7d786f, 0x989389, 0x6f6b63];
const STONE = [0x68655e, 0x5c5953, 0x75716a];
const OAK = [0x6d4c30, 0x7b5636, 0x5e4128, 0x855f3d];
const OAK_DARK = [0x46301d, 0x3b2818, 0x523822];
const TILE = [0x7e4234, 0x8d4b3b, 0x6d382c, 0x965443, 0x5f3126];
const PARCHMENT = [0xe8dcc2, 0xdfd1b4, 0xd4c5a6, 0xefe5ce];
const IRON = [0x3c4147, 0x494f57, 0x31353a];
const BRASS = [0xc9a043, 0xb58d35, 0xd8b255];
const WAX_RED = [0x9e2525, 0xb52e2e];

function downsampleLod1(src, vs) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nw, nh, nd, vs);
  for (let y = 0; y < nh; y += 1) {
    for (let z = 0; z < nd; z += 1) {
      for (let x = 0; x < nw; x += 1) {
        let picked = 0;
        let matKey = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const idx = sx + sz * src.dimX + sy * src.dimX * src.dimZ;
                const val = src.cells[idx];
                if (val) {
                  picked = val & 0xffffff;
                  matKey = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'timber';
                }
              }
            }
          }
        }
        if (matKey) dst.set(x, y, z, picked, matKey);
      }
    }
  }
  return dst;
}

function buildGrid() {
  // ~2.5m x 3.0m x 2.5m pavilion at 0.0625m/cell => 40 x 48 x 40
  const W = 40;
  const H = 48;
  const D = 40;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Grounded stone apron curb tying all 4 plinths and central pillar together at y = 0
  for (let z = 4; z <= 35; z += 1) {
    for (let x = 4; x <= 35; x += 1) {
      const edge = x <= 7 || x >= 32 || z <= 7 || z >= 32;
      const cross = (x >= 16 && x <= 23) || (z >= 16 && z <= 23);
      if (edge || cross) {
        g.set(x, 0, z, tone(STONE, x, 0, z, 1), 'stone');
      }
    }
  }

  // 4 stepped ashlar/stone corner plinths
  const corners = [[5, 5], [31, 5], [5, 31], [31, 31]];
  for (const [cx, cz] of corners) {
    for (let y = 0; y <= 2; y += 1) {
      const pad = y === 0 ? 1 : 0;
      for (let z = cz - pad; z <= cz + 3 + pad; z += 1) {
        for (let x = cx - pad; x <= cx + 3 + pad; x += 1) {
          g.set(x, y, z, tone(ASHLAR, x, y, z, 2), 'ashlar');
        }
      }
    }
    // Timber cap & chamfered post (y = 3..29)
    for (let y = 3; y <= 29; y += 1) {
      for (let z = cz; z <= cz + 3; z += 1) {
        for (let x = cx; x <= cx + 3; x += 1) {
          const isCorner = (x === cx || x === cx + 3) && (z === cz || z === cz + 3);
          if (y > 4 && y < 28 && isCorner) continue; // chamfer
          g.set(x, y, z, tone(OAK, x, y, z, 3), 'timber');
        }
      }
    }
  }

  // Perimeter ring beams at eave plate (y = 28..30)
  for (let y = 28; y <= 30; y += 1) {
    for (let i = 4; i <= 35; i += 1) {
      for (const side of [5, 6, 33, 34]) {
        g.set(i, y, side, tone(OAK_DARK, i, y, side, 4), 'timber');
        g.set(side, y, i, tone(OAK_DARK, side, y, i, 5), 'timber');
      }
    }
  }

  // Diagonal knee braces at all 4 corners (8 braces)
  for (const [cx, dx] of [[8, 1], [31, -1]]) {
    for (const cz of [6, 33]) {
      for (let k = 0; k < 5; k += 1) {
        g.set(cx + dx * k, 23 + k, cz, tone(OAK_DARK, cx + dx * k, 23 + k, cz, 6), 'timber');
        g.set(cx + dx * k, 24 + k, cz, tone(OAK_DARK, cx + dx * k, 24 + k, cz, 7), 'timber');
      }
    }
  }
  for (const [cz, dz] of [[8, 1], [31, -1]]) {
    for (const cx of [6, 33]) {
      for (let k = 0; k < 5; k += 1) {
        g.set(cx, 23 + k, cz + dz * k, tone(OAK_DARK, cx, 23 + k, cz + dz * k, 8), 'timber');
        g.set(cx, 24 + k, cz + dz * k, tone(OAK_DARK, cx, 24 + k, cz + dz * k, 9), 'timber');
      }
    }
  }

  // Central stepped stone pedestal & 4-faced timber notice pillar
  for (let y = 0; y <= 3; y += 1) {
    const lo = y <= 1 ? 14 : 15;
    const hi = y <= 1 ? 25 : 24;
    for (let z = lo; z <= hi; z += 1) {
      for (let x = lo; x <= hi; x += 1) {
        g.set(x, y, z, tone(ASHLAR, x, y, z, 11), 'ashlar');
      }
    }
  }
  for (let y = 4; y <= 29; y += 1) {
    for (let z = 16; z <= 23; z += 1) {
      for (let x = 16; x <= 23; x += 1) {
        g.set(x, y, z, tone(OAK, x, y, z, 12), 'timber');
      }
    }
  }
  // Iron straps banding the notice pillar (+1 voxel proud)
  for (const sy of [9, 23]) {
    for (let i = 15; i <= 24; i += 1) {
      g.set(i, sy, 15, tone(IRON, i, sy, 15, 13), 'iron');
      g.set(i, sy, 24, tone(IRON, i, sy, 24, 14), 'iron');
      g.set(15, sy, i, tone(IRON, 15, sy, i, 15), 'iron');
      g.set(24, sy, i, tone(IRON, 24, sy, i, 16), 'iron');
    }
  }
  // +1-voxel 3D parchment notices & crimson glaze wax seals on all 4 faces
  const faceSpecs = [
    [17, 21, 11, 16, 18, 12],
    [18, 22, 17, 21, 19, 18],
  ];
  for (const [a0, a1, y0, y1, sx, sy] of faceSpecs) {
    for (let y = y0; y <= y1; y += 1) {
      for (let a = a0; a <= a1; a += 1) {
        g.set(a, y, 24, tone(PARCHMENT, a, y, 24, 17), 'fabric');
        g.set(a, y, 15, tone(PARCHMENT, a, y, 15, 18), 'fabric');
        g.set(24, y, a, tone(PARCHMENT, 24, y, a, 19), 'fabric');
        g.set(15, y, a, tone(PARCHMENT, 15, y, a, 20), 'fabric');
      }
    }
    g.set(sx, sy, 25, tone(WAX_RED, sx, sy, 25, 21), 'glaze');
    g.set(sx, sy, 14, tone(WAX_RED, sx, sy, 14, 22), 'glaze');
    g.set(25, sy, sx, tone(WAX_RED, 25, sy, sx, 23), 'glaze');
    g.set(14, sy, sx, tone(WAX_RED, 14, sy, sx, 24), 'glaze');
  }

  // 4-way hipped tile roof (y = 30..43) with overlapping shingle stepping
  for (let step = 0; step <= 13; step += 1) {
    const lo = 2 + step;
    const hi = 37 - step;
    const y = 30 + step;
    for (let z = lo; z <= hi; z += 1) {
      for (let x = lo; x <= hi; x += 1) {
        const isShell = x === lo || x === hi || z === lo || z === hi || step === 13;
        const isSub = x === lo + 1 || x === hi - 1 || z === lo + 1 || z === hi - 1;
        if (isShell) {
          g.set(x, y, z, tone(TILE, x, y, z, 25), 'tile');
        } else if (isSub) {
          g.set(x, y, z, tone(OAK_DARK, x, y, z, 26), 'timber');
        }
      }
    }
  }
  // Connect interior ceiling plate to central pillar & roof apex
  for (let y = 30; y <= 42; y += 1) {
    for (let z = 18; z <= 21; z += 1) {
      for (let x = 18; x <= 21; x += 1) {
        g.set(x, y, z, tone(OAK_DARK, x, y, z, 27), 'timber');
      }
    }
  }

  // Stepped brass finial spire at apex (y = 44..47)
  for (let x = 18; x <= 21; x += 1) {
    for (let z = 18; z <= 21; z += 1) {
      g.set(x, 44, z, tone(BRASS, x, 44, z, 28), 'brass');
    }
  }
  for (let y = 45; y <= 47; y += 1) {
    g.set(19, y, 19, tone(BRASS, 19, y, 19, 29), 'brass');
    g.set(20, y, 19, tone(BRASS, 20, y, 19, 30), 'brass');
    g.set(19, y, 20, tone(BRASS, 19, y, 20, 31), 'brass');
    g.set(20, y, 20, tone(BRASS, 20, y, 20, 32), 'brass');
  }

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return g;
}

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze([]),
    tags: Object.freeze(['building', 'kiosk', 'notice_board', 'pavilion', 'crossroads', 'common_12']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'crossroads_notice_kiosk',
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  civicStructureMeta,
});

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
    civicStructureMeta,
  });
  return { ...handle, grid: g, furnishingMeta, civicStructureMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const ASSET_ENTRY = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  displayNameEn: 'Four-Post Crossroads Notice Kiosk',
  displayNameZh: '四柱十字路口布告亭',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  civicStructureMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
