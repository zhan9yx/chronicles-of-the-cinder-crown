import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_shield_strap_buckles';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'prop';
export const DISPLAY_NAME_EN = 'Spare Leather Shield-Strap Kit';
export const DISPLAY_NAME_ZH = '备皮盾带扣具盒';

const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'fur', 'brass', 'iron', 'forged_metal']);
const WORLD_TAGS = Object.freeze(['prop', 'common_everyday', 'repair_kit', 'armorer', 'shield_strap']);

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

function hash3(x, y, z, seed = 191) {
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
  const g = 0.5 + 0.5 * Math.sin(x * 0.48 + z * 0.22);
  return mixHex(0x5a3c24, 0x9b6b42, clamp(g * 0.72 + hash3(x, y, z, 11) * 0.2, 0, 1));
}

function endgrainCol(x, y, z) {
  const r = 0.5 + 0.5 * Math.sin(Math.hypot(z - 9, y - 3) * 1.45);
  return mixHex(0x744d2f, 0xbc8c5b, clamp(r * 0.74 + hash3(x, y, z, 21) * 0.18, 0, 1));
}

function strapCol(x, y, z, dark = false) {
  const n = hash3(x, y, z, 33) * 0.24;
  return dark
    ? mixHex(0x3f2314, 0x6f4126, clamp(0.32 + n, 0, 1))
    : mixHex(0x5c341d, 0x945b36, clamp(0.34 + n, 0, 1));
}

function brassCol(x, y, z) {
  return mixHex(0xa37a2b, 0xe8c15c, clamp(0.35 + hash3(x, y, z, 43) * 0.24, 0, 1));
}

function ironCol(x, y, z) {
  return mixHex(0x2c3138, 0x666d78, clamp(0.3 + hash3(x, y, z, 53) * 0.25, 0, 1));
}

function forgedCol(x, y, z) {
  return mixHex(0x525a66, 0xa2acb8, clamp(0.35 + hash3(x, y, z, 63) * 0.26, 0, 1));
}

function sculpt(g) {
  // Compartmented timber armorer's tray (x: 1..26, y: 0..4, z: 1..18)
  for (let y = 0; y <= 4; y++) {
    for (let z = 1; z <= 18; z++) {
      for (let x = 1; x <= 26; x++) {
        const isFloor = y <= 1;
        const isOuter = x <= 2 || x >= 25 || z <= 2 || z >= 17;
        const isMidX = x === 14 && z >= 2 && z <= 17 && y <= 3;
        const isMidZ = x >= 14 && x <= 25 && z === 10 && y <= 3;
        if (!isFloor && !isOuter && !isMidX && !isMidZ) continue;
        // Handle cutouts on left/right outer rim top
        if (y === 4 && (x === 1 || x === 26) && z >= 7 && z <= 12) continue;
        const isEnd = (x === 1 || x === 26) && y >= 1;
        g.set(x, y, z, isEnd ? endgrainCol(x, y, z) : woodCol(x, y, z), isEnd ? 'endgrain' : 'timber');
      }
    }
  }
  // Corner dovetail brass tack pins
  for (const [cx, cz] of [[2, 2], [25, 2], [2, 17], [25, 17]]) {
    g.set(cx, 5, cz, brassCol(cx, 5, cz), 'brass');
  }

  // Left compartment: Two coiled fur leather shield arm-straps (x: 3..13, z: 3..16, y: 2..6)
  // Strap coil 1 (front, centered around x=8, z=12)
  for (let y = 2; y <= 5; y++) {
    for (let z = 8; z <= 16; z++) {
      for (let x = 4; x <= 12; x++) {
        const d = Math.hypot(x - 8, z - 12);
        if ((d >= 1.5 && d <= 2.3) || (d >= 3.0 && d <= 3.9)) {
          g.set(x, y, z, strapCol(x, y, z, d < 2.5), 'fur');
        }
      }
    }
  }
  // Strap coil 1 top stitched tab & buckle end
  for (let x = 7; x <= 9; x++) {
    g.set(x, 6, 15, strapCol(x, 6, 15, false), 'fur');
  }
  g.set(8, 6, 16, brassCol(8, 6, 16), 'brass');

  // Strap coil 2 (rear, angled slightly taller, centered around x=7, z=6)
  for (let y = 2; y <= 6; y++) {
    for (let z = 3; z <= 10; z++) {
      for (let x = 3; x <= 11; x++) {
        const d = Math.hypot(x - 7, z - 6.5);
        if (d >= 1.6 && d <= 3.0) {
          g.set(x, y, z, strapCol(x, y, z, y >= 5), 'fur');
        }
      }
    }
  }
  // Punched dark holes along outer strap face
  g.set(5, 4, 4, 0x24120a, 'fur');
  g.set(7, 4, 3, 0x24120a, 'fur');
  g.set(9, 4, 4, 0x24120a, 'fur');

  // Front-right compartment: +1-voxel proud brass & iron buckle frames (x: 15..24, z: 11..16, y: 2..4)
  // Brass buckle 1 (x: 16..19, z: 12..15)
  for (let x = 16; x <= 19; x++) {
    for (let z = 12; z <= 15; z++) {
      const isFrame = x === 16 || x === 19 || z === 12 || z === 15;
      if (isFrame) {
        g.set(x, 2, z, brassCol(x, 2, z), 'brass');
        g.set(x, 3, z, brassCol(x, 3, z), 'brass');
      }
    }
  }
  // Center prong tongue proud on brass buckle
  g.set(17, 3, 13, brassCol(17, 3, 13), 'brass');
  g.set(18, 3, 13, brassCol(18, 3, 13), 'brass');
  g.set(18, 4, 14, brassCol(18, 4, 14), 'brass');

  // Iron buckle 2 (x: 21..24, z: 12..15)
  for (let x = 21; x <= 24; x++) {
    for (let z = 12; z <= 15; z++) {
      const isFrame = x === 21 || x === 24 || z === 12 || z === 15;
      if (isFrame) {
        g.set(x, 2, z, ironCol(x, 2, z), 'iron');
        g.set(x, 3, z, ironCol(x, 3, z), 'iron');
      }
    }
  }
  g.set(22, 3, 13, ironCol(22, 3, 13), 'iron');
  g.set(23, 3, 14, forgedCol(23, 3, 14), 'forged_metal');

  // Rear-right compartment: Cluster of forged_metal dome rivets & washers (x: 15..24, z: 3..9, y: 2..4)
  const rivets = [
    [16, 4], [19, 4], [22, 4],
    [17, 6], [20, 6], [23, 6],
    [16, 8], [19, 8], [22, 8],
  ];
  for (const [rx, rz] of rivets) {
    g.set(rx, 2, rz, ironCol(rx, 2, rz), 'iron');
    g.set(rx, 3, rz, forgedCol(rx, 3, rz), 'forged_metal');
    if ((rx + rz) % 2 === 0) {
      g.set(rx, 4, rz, forgedCol(rx, 4, rz), 'forged_metal');
    }
  }
  // Small loose brass keeper loop resting between rivets
  g.set(20, 3, 4, brassCol(20, 3, 4), 'brass');
  g.set(21, 3, 5, brassCol(21, 3, 5), 'brass');
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;

  let g = createCleanGrid(28, 10, 20, VOXEL_SIZE);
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
