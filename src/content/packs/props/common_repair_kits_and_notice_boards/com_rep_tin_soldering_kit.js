import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_tin_soldering_kit';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'prop';
export const DISPLAY_NAME_EN = 'Tinker Flux & Soldering Iron Box';
export const DISPLAY_NAME_ZH = '锡匠焊铁修补箱';

const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'metal', 'brass', 'glaze', 'endgrain']);
const WORLD_TAGS = Object.freeze(['prop', 'common_everyday', 'repair_kit', 'tinker', 'soldering']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['surface']),
    tags: WORLD_TAGS,
  }),
});

export const furnishingMeta = Object.freeze({
  category: CATEGORY,
  subKind: 'repair_kit',
  standardId: 'prop.medium',
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 211) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

function createCleanGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [MATERIAL_KEYS[0]];
  g._matIndexByKey = new Map([[MATERIAL_KEYS[0], 1]]);
  return g;
}

function groundToZero(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        if (cells[x + y * _strideY + z * _strideZ] >>> 24) {
          minY = y;
          y = dimY; z = dimZ; break;
        }
      }
    }
  }
  if (minY === 0 || minY === dimY) return g;
  const out = createCleanGrid(dimX, dimY - minY, dimZ, g.voxelSizeMeters);
  for (let y = minY; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const c = cells[x + y * _strideY + z * _strideZ];
        const mid = c >>> 24;
        if (!mid) continue;
        out.set(x, y - minY, z, c & 0xffffff, g.materialKeys[mid - 1]);
      }
    }
  }
  return out;
}

function downsampleLod1(src, newVoxelSize) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = src;
  const nx = Math.max(1, Math.ceil(dimX / 2));
  const ny = Math.max(1, Math.ceil(dimY / 2));
  const nz = Math.max(1, Math.ceil(dimZ / 2));
  const out = createCleanGrid(nx, ny, nz, newVoxelSize);
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0;
        let bestMat = null;
        for (let dy = 0; dy < 2; dy++) {
          for (let dz = 0; dz < 2; dz++) {
            for (let dx = 0; dx < 2; dx++) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= dimX || sy >= dimY || sz >= dimZ) continue;
              const v = cells[sx + sy * _strideY + sz * _strideZ];
              if (v >>> 24) {
                best = v & 0xffffff;
                bestMat = src.materialKeys[(v >>> 24) - 1];
              }
            }
          }
        }
        if (bestMat) out.set(x, y, z, best, bestMat);
      }
    }
  }
  out.pruneFloatingVoxels();
  return out;
}

function woodCol(x, y, z) {
  const g = 0.5 + 0.5 * Math.sin(x * 0.45 + y * 0.25);
  return mixHex(0x523620, 0x8d5f3b, clamp(g * 0.72 + hash3(x, y, z, 11) * 0.2, 0, 1));
}

function endgrainCol(x, y, z) {
  const r = 0.5 + 0.5 * Math.sin(Math.hypot(x - 21, y - 5) * 1.4);
  return mixHex(0x7a5232, 0xc49461, clamp(r * 0.72 + hash3(x, y, z, 23) * 0.2, 0, 1));
}

function ironCol(x, y, z) {
  return mixHex(0x2d3239, 0x626a75, clamp(0.28 + hash3(x, y, z, 37) * 0.26, 0, 1));
}

function solderCol(x, y, z) {
  const band = (x % 2 === 0) ? 0.2 : -0.05;
  return mixHex(0x88929c, 0xcfd6de, clamp(0.4 + band + hash3(x, y, z, 49) * 0.18, 0, 1));
}

function copperCol(x, y, z) {
  return mixHex(0x9a5429, 0xdf8949, clamp(0.36 + hash3(x, y, z, 61) * 0.26, 0, 1));
}

function glazeCol(x, y, z) {
  return mixHex(0x8f6626, 0xd4a448, clamp(0.35 + hash3(x, y, z, 71) * 0.25, 0, 1));
}

function sculpt(g) {
  // Lower tinker carrying chest (x: 1..26, y: 0..6, z: 4..18)
  for (let y = 0; y <= 6; y++) {
    for (let z = 4; z <= 18; z++) {
      for (let x = 1; x <= 26; x++) {
        const isFloor = y <= 1;
        const isWall = x <= 2 || x >= 25 || z <= 5 || z >= 17;
        if (!isFloor && !isWall) continue;
        // Corner iron reinforcement brackets
        const isCorner = (x <= 3 || x >= 24) && (z <= 6 || z >= 16);
        const isIronRim = (y === 6 || y === 0) && isCorner;
        const mat = isIronRim || (isCorner && y % 2 === 0) ? 'iron' : 'timber';
        g.set(x, y, z, mat === 'iron' ? ironCol(x, y, z) : woodCol(x, y, z), mat);
      }
    }
  }
  // Proud front iron latch clasp plate at +Z (x: 12..15, y: 4..6, z: 18..19)
  for (let x = 12; x <= 15; x++) {
    for (let y = 4; y <= 6; y++) {
      g.set(x, y, 18, ironCol(x, y, 18), 'iron');
    }
  }
  g.set(13, 5, 19, copperCol(13, 5, 19), 'brass');
  g.set(14, 5, 19, copperCol(14, 5, 19), 'brass');

  // Solid hinge barrels at back rim (y=6..7, z=4)
  for (const hx of [6, 7, 20, 21]) {
    g.set(hx, 6, 4, ironCol(hx, 6, 4), 'iron');
    g.set(hx, 7, 4, ironCol(hx, 7, 4), 'iron');
  }

  // Open hinged chest lid rising back-up solidly connected to hinges (y: 7..16, z: 2..5)
  for (let i = 0; i <= 9; i++) {
    const y = 7 + i;
    const z = Math.round(4 - i * 0.25);
    for (let x = 1; x <= 26; x++) {
      const isEdge = x <= 2 || x >= 25 || i === 0 || i === 9;
      const mat = isEdge && (x <= 3 || x >= 24 || i === 9) ? 'iron' : 'timber';
      g.set(x, y, z, mat === 'iron' ? ironCol(x, y, z) : woodCol(x, y, z), mat);
      // Slight inner recessed rim thickness
      if (isEdge && i < 9) {
        g.set(x, y, z + 1, mat === 'iron' ? ironCol(x, y, z + 1) : woodCol(x, y, z + 1), mat);
      }
    }
  }
  // Small metal carrying handle arch on top outer edge of open lid
  for (let x = 11; x <= 16; x++) {
    g.set(x, 17, 2, ironCol(x, 17, 2), 'iron');
  }
  g.set(11, 16, 2, ironCol(11, 16, 2), 'iron');
  g.set(16, 16, 2, ironCol(16, 16, 2), 'iron');

  // Internal timber tool cradle notch bar (z=11, y=2..3)
  for (let x = 9; x <= 18; x++) {
    g.set(x, 2, 11, woodCol(x, 2, 11), 'timber');
    g.set(x, 3, 11, woodCol(x, 3, 11), 'timber');
  }

  // Two copper-bit brass/iron soldering irons resting across front/mid bay
  // Iron 1 (diagonal z=13, x=6..21, y=3..4)
  for (let x = 6; x <= 11; x++) {
    g.set(x, 3, 13, woodCol(x, 3, 13), 'timber');
    g.set(x, 4, 13, woodCol(x, 4, 13), 'timber');
    g.set(x, 3, 14, woodCol(x, 3, 14), 'timber');
  }
  for (let x = 12; x <= 17; x++) {
    g.set(x, 3, 13, ironCol(x, 3, 13), 'iron');
  }
  // Pointed wedge copper soldering bit (brass)
  for (let x = 18; x <= 21; x++) {
    g.set(x, 3, 13, copperCol(x, 3, 13), 'brass');
    if (x <= 19) {
      g.set(x, 4, 13, copperCol(x, 4, 13), 'brass');
      g.set(x, 3, 14, copperCol(x, 3, 14), 'brass');
    }
  }
  // Support block at front edge under iron handle/bit
  g.set(9, 2, 13, woodCol(9, 2, 13), 'timber');
  g.set(19, 2, 13, woodCol(19, 2, 13), 'timber');

  // Iron 2 (slightly shorter, parallel behind at z=9, x=9..21, y=4..5)
  for (let x = 9; x <= 13; x++) {
    g.set(x, 4, 9, woodCol(x, 4, 9), 'timber');
    g.set(x, 4, 10, woodCol(x, 4, 10), 'timber');
  }
  for (let x = 14; x <= 18; x++) {
    g.set(x, 4, 9, ironCol(x, 4, 9), 'iron');
  }
  g.set(19, 4, 9, copperCol(19, 4, 9), 'brass');
  g.set(20, 4, 9, copperCol(20, 4, 9), 'brass');
  g.set(19, 5, 9, copperCol(19, 5, 9), 'brass');
  // Cradle support under iron 2
  for (let y = 2; y <= 3; y++) {
    g.set(11, y, 9, woodCol(11, y, 9), 'timber');
    g.set(18, y, 9, woodCol(18, y, 9), 'timber');
  }

  // Coiled metal solder wire spool on right bay (x: 19..24, y: 2..8, z: 7..12)
  // Endgrain wooden flanges at x=19 and x=23
  for (const fx of [19, 23]) {
    for (let y = 2; y <= 8; y++) {
      for (let z = 7; z <= 13; z++) {
        if (Math.hypot(y - 5, z - 10) <= 3.0) {
          g.set(fx, y, z, endgrainCol(fx, y, z), 'endgrain');
        }
      }
    }
  }
  // Layered gleaming metal solder wire coil between flanges (x: 20..22)
  for (let x = 20; x <= 22; x++) {
    for (let y = 2; y <= 8; y++) {
      for (let z = 7; z <= 13; z++) {
        if (Math.hypot(y - 5, z - 10) <= 2.35) {
          g.set(x, y, z, solderCol(x, y, z), 'metal');
        }
      }
    }
  }
  // Loose wire tail curling forward onto floor
  g.set(21, 3, 13, solderCol(21, 3, 13), 'metal');
  g.set(22, 2, 14, solderCol(22, 2, 14), 'metal');
  g.set(23, 2, 15, solderCol(23, 2, 15), 'metal');

  // Glaze rosin flux jar in left bay (cx=5, cz=9, y=2..8)
  const jx = 5, jz = 9;
  const prof = [[2, 2.0], [3, 2.4], [4, 2.4], [5, 2.1], [6, 1.4], [7, 1.65]];
  for (const [y, r] of prof) {
    for (let z = jz - 3; z <= jz + 3; z++) {
      for (let x = jx - 3; x <= jx + 3; x++) {
        if (Math.hypot(x - jx, z - jz) <= r) {
          g.set(x, y, z, glazeCol(x, y, z), 'glaze');
        }
      }
    }
  }
  // Wooden cork/stopper cap in endgrain
  for (let z = jz - 1; z <= jz + 1; z++) {
    for (let x = jx - 1; x <= jx + 1; x++) {
      if (Math.hypot(x - jx, z - jz) <= 1.1) {
        g.set(x, 8, z, endgrainCol(x, 8, z), 'endgrain');
      }
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;

  let g = createCleanGrid(28, 19, 21, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();

  if (lodLevel >= 1) {
    g = downsampleLod1(g, VOXEL_SIZE * 2);
  }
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
  displayNameEn: DISPLAY_NAME_EN,
  displayNameZh: DISPLAY_NAME_ZH,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
});

export function buildVisual(opts = {}) {
  return build(ITEM_ID, opts);
}

export function createInstance(opts = {}) {
  return build(ITEM_ID, opts);
}

export const ENTRIES = Object.freeze([entry]);
export default entry;
