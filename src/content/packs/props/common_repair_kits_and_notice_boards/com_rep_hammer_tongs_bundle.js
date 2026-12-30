import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_hammer_tongs_bundle';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'weapon_tool';
export const DISPLAY_NAME_EN = 'Twine-Tied Hammer & Tongs Bundle';
export const DISPLAY_NAME_ZH = '麻绳捆锤钳修工具';

const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal', 'iron', 'thatch']);
const WORLD_TAGS = Object.freeze(['weapon_tool', 'common_everyday', 'repair_kit', 'smithing', 'bundle']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: WORLD_TAGS,
  }),
});

export const furnishingMeta = Object.freeze({
  category: CATEGORY,
  subKind: 'repair_tool_bundle',
  standardId: 'prop.medium',
});

export const gripSockets = Object.freeze([
  Object.freeze({
    socketId: 'grip_primary',
    parentBoneId: 'hand_r',
    position: Object.freeze({ x: 0, y: 0.24, z: 0 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    localMatrix: Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0.24, 0, 1]),
  }),
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 151) {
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
  const g = 0.5 + 0.5 * Math.sin(x * 0.5 + y * 0.35 + z * 0.25);
  return mixHex(0x634025, 0xa87447, clamp(g * 0.65 + hash3(x, y, z, 13) * 0.25, 0, 1));
}

function forgedCol(x, y, z, bright = 0) {
  return mixHex(0x3a404a, 0x87909d, clamp(0.28 + bright + hash3(x, y, z, 29) * 0.25, 0, 1));
}

function ironCol(x, y, z) {
  return mixHex(0x282c32, 0x5c626b, clamp(0.25 + hash3(x, y, z, 41) * 0.28, 0, 1));
}

function twineCol(x, y, z) {
  const twist = ((x + y + z) % 2 === 0) ? 0.16 : 0;
  return mixHex(0x8e7242, 0xd1b374, clamp(0.32 + twist + hash3(x, y, z, 57) * 0.22, 0, 1));
}

function sculpt(g) {
  // 1. Cross-peen hammer lying along X (handle x=2..18, head at x=19..23, y=2..6, z=7..12)
  for (let x = 2; x <= 21; x++) {
    const thick = (x >= 19 || x <= 4) ? 1.15 : 1.0;
    for (let y = 2; y <= 5; y++) {
      for (let z = 8; z <= 11; z++) {
        if (Math.hypot(y - 3.2, z - 9.2) <= thick) {
          g.set(x, y, z, woodCol(x, y, z), 'timber');
        }
      }
    }
  }
  // Hammer forged_metal head (wide chamfered face toward +Z, tapered cross-peen toward -Z)
  for (let x = 18; x <= 22; x++) {
    for (let y = 1; y <= 6; y++) {
      for (let z = 3; z <= 14; z++) {
        const dy = Math.abs(y - 3.5);
        // Face section (z: 10..14)
        if (z >= 10 && x >= 18 && x <= 22 && dy <= (z === 14 ? 1.6 : 2.1)) {
          g.set(x, y, z, forgedCol(x, y, z, z === 14 ? 0.25 : 0.08), 'forged_metal');
        }
        // Central eye block (z: 7..10)
        if (z >= 7 && z <= 10 && x >= 18 && x <= 22 && dy <= 2.3) {
          g.set(x, y, z, forgedCol(x, y, z, 0.05), 'forged_metal');
        }
        // Tapered wedge cross-peen (z: 3..7)
        if (z >= 3 && z <= 7) {
          const halfX = 2.1 * ((z - 2) / 5);
          if (Math.abs(x - 20) <= Math.max(0.8, halfX) && dy <= 1.8) {
            g.set(x, y, z, forgedCol(x, y, z, 0.16), 'forged_metal');
          }
        }
      }
    }
  }
  // Proud eye wedge cap on top
  g.set(20, 6, 9, woodCol(20, 6, 9), 'timber');
  g.set(20, 6, 8, ironCol(20, 6, 8), 'iron');

  // 2. Long-jaw iron blacksmith tongs crossing underneath/side-by-side (y=0..4, z=5..14)
  for (let x = 1; x <= 23; x++) {
    const spread = x < 14 ? Math.max(0.5, (14 - x) * 0.14) : 0;
    // Two reins meeting at pivot x=14
    const zA = Math.round(6.5 - spread * 0.6);
    const zB = Math.round(12.0 + spread * 0.5);
    if (x <= 15) {
      g.set(x, 1, zA, ironCol(x, 1, zA), 'iron');
      g.set(x, 2, zA, ironCol(x, 2, zA), 'iron');
      g.set(x, 1, zB, ironCol(x, 1, zB), 'iron');
      g.set(x, 2, zB, ironCol(x, 2, zB), 'iron');
    }
  }
  // Diagonal crossing reins into central pivot boss at (13..15, 2..4, 8..10)
  for (let t = 0; t <= 16; t++) {
    const f = t / 16;
    const x1 = Math.round(7 + f * 9);
    const z1 = Math.round(6 + f * 5);
    const z2 = Math.round(12 - f * 5);
    g.set(x1, 2, z1, ironCol(x1, 2, z1), 'iron');
    g.set(x1, 3, z1, ironCol(x1, 3, z1), 'iron');
    g.set(x1, 1, z2, ironCol(x1, 1, z2), 'iron');
    g.set(x1, 2, z2, ironCol(x1, 2, z2), 'iron');
  }
  // Raised pivot rivet pin
  g.set(14, 3, 9, forgedCol(14, 3, 9, 0.3), 'forged_metal');
  g.set(14, 4, 9, forgedCol(14, 4, 9, 0.35), 'forged_metal');
  // Bowed clamping jaws extending left/front (x=1..7)
  for (let x = 2; x <= 7; x++) {
    g.set(x, 2, 5, ironCol(x, 2, 5), 'iron');
    g.set(x, 2, 13, ironCol(x, 2, 13), 'iron');
  }
  // Grounded contact pad under reins at y=0
  for (let x = 7; x <= 18; x++) {
    g.set(x, 0, 8, ironCol(x, 0, 8), 'iron');
    g.set(x, 0, 9, ironCol(x, 0, 9), 'iron');
    g.set(x, 0, 10, ironCol(x, 0, 10), 'iron');
  }
  // Grounded contact under hammer face
  for (let x = 19; x <= 21; x++) {
    for (let z = 10; z <= 13; z++) {
      g.set(x, 0, z, forgedCol(x, 0, z, -0.05), 'forged_metal');
    }
  }

  // 3. Flat rasp file diagonal across upper face of bundle (x=3..18, y=5..7, z=6..12)
  for (let i = 0; i <= 15; i++) {
    const f = i / 15;
    const x = Math.round(4 + f * 13);
    const z = Math.round(6 + f * 5);
    const y = 5 + (i >= 3 && i <= 12 ? 1 : 0);
    if (i <= 4) {
      // Turned timber file handle
      g.set(x, y, z, woodCol(x, y, z), 'timber');
      g.set(x, y + 1, z, woodCol(x, y + 1, z), 'timber');
      g.set(x, y, z + 1, woodCol(x, y, z + 1), 'timber');
    } else if (i === 5) {
      // Iron ferrule collar
      g.set(x, y, z, ironCol(x, y, z), 'iron');
      g.set(x, y, z + 1, ironCol(x, y, z + 1), 'iron');
    } else {
      // Flat forged_metal rasp blade with textured cross-hatch ridge teeth
      const tooth = (i % 2 === 0) ? 0.28 : -0.08;
      g.set(x, y, z, forgedCol(x, y, z, tooth), 'forged_metal');
      g.set(x, y, z + 1, forgedCol(x, y, z + 1, -tooth), 'forged_metal');
      if (i % 2 === 0) {
        g.set(x, y + 1, z, forgedCol(x, y + 1, z, 0.2), 'forged_metal');
      }
    }
  }

  // 4. +1-voxel proud wrapped thatch hemp twine coils binding all three tools solidly (x=10..13)
  for (let x = 10; x <= 13; x++) {
    const ringPhase = x - 10;
    for (let y = 0; y <= 7; y++) {
      for (let z = 5; z <= 13; z++) {
        // Oval coil hugging bundle waist
        const ny = (y - 3.6) / 3.9;
        const nz = (z - 9.0) / 4.2;
        const d = Math.hypot(ny, nz);
        const onBand = d >= 0.72 && d <= 1.05;
        const skipGap = (ringPhase === 1 && y === 7 && z === 9);
        if (onBand && !skipGap) {
          g.set(x, y, z, twineCol(x, y, z), 'thatch');
        }
      }
    }
  }
  // Proud front twine bow knot & dangling loose ends (+1v outside coil at y=6..8, z=12..14)
  g.set(11, 7, 10, twineCol(11, 7, 10), 'thatch');
  g.set(12, 7, 10, twineCol(12, 7, 10), 'thatch');
  g.set(11, 8, 9, twineCol(11, 8, 9), 'thatch');
  g.set(12, 8, 10, twineCol(12, 8, 10), 'thatch');
  g.set(10, 8, 11, twineCol(10, 8, 11), 'thatch');
  g.set(13, 8, 9, twineCol(13, 8, 9), 'thatch');
  g.set(11, 6, 13, twineCol(11, 6, 13), 'thatch');
  g.set(12, 5, 14, twineCol(12, 5, 14), 'thatch');
  g.set(12, 6, 13, twineCol(12, 6, 13), 'thatch');
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;

  let g = createCleanGrid(26, 12, 17, VOXEL_SIZE);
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
  return { ...handle, grid: g, furnishingMeta, gripSockets };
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
  gripSockets,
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
