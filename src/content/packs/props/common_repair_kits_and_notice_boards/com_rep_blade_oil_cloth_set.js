import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_blade_oil_cloth_set';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'prop';
export const DISPLAY_NAME_EN = 'Honing Oil Rag & Wire Brush Set';
export const DISPLAY_NAME_ZH = '擦刃油布与钢刷组';

const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'fabric', 'glaze', 'iron']);
const WORLD_TAGS = Object.freeze(['prop', 'common_everyday', 'repair_kit', 'blade_care', 'whetstone_care']);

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

function hash3(x, y, z, seed = 131) {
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

function trayWoodCol(x, y, z) {
  const g = 0.5 + 0.5 * Math.sin(x * 0.45 + Math.cos(z * 0.3) * 0.7);
  return mixHex(0x5b3e26, 0x996d46, clamp(g * 0.7 + hash3(x, y, z, 19) * 0.22, 0, 1));
}

function endgrainCol(x, y, z) {
  const r = 0.5 + 0.5 * Math.sin(Math.hypot(z - 10, y - 2) * 1.4 + hash3(x, y, z, 23) * 0.4);
  return mixHex(0x704d31, 0xb98a5b, clamp(r * 0.72 + hash3(x, y, z, 31) * 0.2, 0, 1));
}

function fabricCol(x, y, z, dark = false) {
  const weave = ((x + z) % 2 === 0 ? 0.14 : 0) + hash3(x, y, z, 43) * 0.2;
  if (dark) return mixHex(0x837258, 0xb3a080, clamp(0.3 + weave, 0, 1));
  return mixHex(0xa8987c, 0xd8cbb2, clamp(0.35 + weave, 0, 1));
}

function glazeCol(x, y, z) {
  const band = (y >= 6 && y <= 8) ? 0.35 : 0;
  return mixHex(0x3a5258, 0x7ea1a6, clamp(0.28 + band + hash3(x, y, z, 59) * 0.22, 0, 1));
}

function ironCol(x, y, z) {
  return mixHex(0x2f343b, 0x6c737d, clamp(0.28 + hash3(x, y, z, 73) * 0.3, 0, 1));
}

function sculpt(g) {
  // Shallow rectangular timber tray (x: 1..26, y: 0..3, z: 1..18)
  for (let y = 0; y <= 3; y++) {
    for (let z = 1; z <= 18; z++) {
      for (let x = 1; x <= 26; x++) {
        const isRim = x <= 2 || x >= 25 || z <= 2 || z >= 17;
        const isFloor = y <= 1;
        if (!isFloor && !isRim) continue;
        // Side grip cutout notch at y=3 middle of left/right rim
        if (y === 3 && (x === 1 || x === 26) && z >= 8 && z <= 11) continue;
        const isEnd = (x === 1 || x === 26) && y >= 1 && z >= 2 && z <= 17;
        g.set(x, y, z, isEnd ? endgrainCol(x, y, z) : trayWoodCol(x, y, z), isEnd ? 'endgrain' : 'timber');
      }
    }
  }
  // Corner reinforcement pins on top rim
  for (const [cx, cz] of [[2, 2], [25, 2], [2, 17], [25, 17]]) {
    g.set(cx, 3, cz, endgrainCol(cx, 3, cz), 'endgrain');
    g.set(cx, 4, cz, trayWoodCol(cx, 4, cz), 'timber');
  }

  // Left compartment: Folded & layered fabric honing rags (x: 4..12, z: 4..14, y: 2..6)
  // Bottom folded cloth layer
  for (let z = 4; z <= 14; z++) {
    for (let x = 4; x <= 12; x++) {
      const wave = Math.sin(x * 0.7 + z * 0.3) > 0.6 ? 1 : 0;
      g.set(x, 2, z, fabricCol(x, 2, z, false), 'fabric');
      if (z >= 5 && z <= 13 && x >= 4 && x <= 11) {
        g.set(x, 3, z, fabricCol(x, 3, z, true), 'fabric');
      }
      if (wave && x <= 10 && z >= 6 && z <= 12) {
        g.set(x, 4, z, fabricCol(x, 4, z, true), 'fabric');
      }
    }
  }
  // Top neatly folded rag draped diagonally with stepped lip
  for (let z = 6; z <= 12; z++) {
    for (let x = 5; x <= 10; x++) {
      g.set(x, 4, z, fabricCol(x, 4, z, false), 'fabric');
      if (x >= 6 && x <= 9 && z >= 7 && z <= 11) {
        g.set(x, 5, z, fabricCol(x, 5, z, (x + z) % 3 === 0), 'fabric');
      }
    }
  }
  // Slight overhang fold corner draped over lower rag
  for (let z = 12; z <= 14; z++) {
    for (let x = 7; x <= 10; x++) {
      g.set(x, 3, z, fabricCol(x, 3, z, false), 'fabric');
    }
  }

  // Center-back: Glaze-finished stoppered stoneware honing cruet (dry closed shell, no oil material key!)
  // Centered at (16, y=2..13, z=7)
  const cx = 16, cz = 7;
  const profile = [
    [2, 2.2], [3, 2.9], [4, 3.2], [5, 3.3], [6, 3.2],
    [7, 2.9], [8, 2.3], [9, 1.6], [10, 1.35], [11, 1.7],
  ];
  for (const [y, r] of profile) {
    for (let z = cz - 4; z <= cz + 4; z++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r) {
          g.set(x, y, z, glazeCol(x, y, z), 'glaze');
        }
      }
    }
  }
  // Raised decorative shoulder ring band
  for (let z = cz - 3; z <= cz + 3; z++) {
    for (let x = cx - 3; x <= cx + 3; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > 2.2 && d <= 3.1) {
        g.set(x, 7, z, mixHex(0x885c3a, 0xbc885d, hash3(x, 7, z, 67)), 'glaze');
      }
    }
  }
  // Curved side finger-handle on +X side of cruet
  const handlePts = [
    [19, 9, 7], [20, 9, 7], [20, 8, 7], [20, 7, 7], [20, 6, 7], [19, 6, 7],
  ];
  for (const [hx, hy, hz] of handlePts) {
    g.set(hx, hy, hz, glazeCol(hx, hy, hz), 'glaze');
  }
  // Cork stopper (endgrain) seated in rolled cruet mouth
  for (let y = 12; y <= 14; y++) {
    for (let z = cz - 1; z <= cz + 1; z++) {
      for (let x = cx - 1; x <= cx + 1; x++) {
        if (Math.hypot(x - cx, z - cz) <= (y === 14 ? 1.0 : 1.15)) {
          g.set(x, y, z, endgrainCol(x, y, z), 'endgrain');
        }
      }
    }
  }

  // Front-right: Timber-backed iron wire rust-brush with 3D bristle rows (x: 13..23, z: 12..15)
  // Bristle rows resting solidly on tray floor y=2..3
  for (let x = 14; x <= 20; x++) {
    for (let z = 12; z <= 15; z++) {
      // Create distinct 3D combed bristle row ridges (alternating rows open at bottom edges)
      const isRow = (z === 12 || z === 14 || z === 15);
      const isTooth = isRow && (x % 2 === 0 || z === 14);
      if (isTooth) {
        g.set(x, 2, z, ironCol(x, 2, z), 'iron');
        g.set(x, 3, z, ironCol(x, 3, z), 'iron');
      } else if (x % 2 === 1 && z === 13) {
        g.set(x, 2, z, ironCol(x, 2, z), 'iron');
        g.set(x, 3, z, ironCol(x, 3, z), 'iron');
      }
    }
  }
  // Beveled timber brush back (y=4..5) joining all bristles together + contoured handle
  for (let x = 14; x <= 20; x++) {
    for (let z = 12; z <= 15; z++) {
      g.set(x, 4, z, trayWoodCol(x, 4, z), 'timber');
    }
    g.set(x, 5, 13, mixHex(0x6e482b, 0xa87448, hash3(x, 5, 13, 83)), 'timber');
    g.set(x, 5, 14, mixHex(0x6e482b, 0xa87448, hash3(x, 5, 14, 83)), 'timber');
  }
  // Swept brush handle extending right (x: 21..24)
  g.set(21, 4, 13, trayWoodCol(21, 4, 13), 'timber');
  g.set(21, 4, 14, trayWoodCol(21, 4, 14), 'timber');
  g.set(21, 5, 13, trayWoodCol(21, 5, 13), 'timber');
  g.set(22, 5, 13, trayWoodCol(22, 5, 13), 'timber');
  g.set(22, 5, 14, trayWoodCol(22, 5, 14), 'timber');
  g.set(23, 5, 13, trayWoodCol(23, 5, 13), 'timber');
  g.set(24, 5, 13, endgrainCol(24, 5, 13), 'endgrain');
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;

  let g = createCleanGrid(28, 16, 20, VOXEL_SIZE);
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
