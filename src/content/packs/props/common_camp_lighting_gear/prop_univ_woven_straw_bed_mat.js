import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_woven_straw_bed_mat';
export const VOXEL_SIZE = 0.0125;

const CANONICAL_MATERIAL_KEYS = ['thatch', 'fabric'];
const STANDARD_ID = 'prop.small';

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function mixHex(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const ar = (a >>> 16) & 0xff, ag = (a >>> 8) & 0xff, ab = a & 0xff;
  const br = (b >>> 16) & 0xff, bg = (b >>> 8) & 0xff, bb = b & 0xff;
  return (clampByte(ar + (br - ar) * k) << 16)
    | (clampByte(ag + (bg - ag) * k) << 8)
    | clampByte(ab + (bb - ab) * k);
}

function jitterHex(hex, amount, n) {
  const d = Math.round((n - 0.5) * 2 * amount);
  const r = clampByte(((hex >>> 16) & 0xff) + d);
  const g = clampByte(((hex >>> 8) & 0xff) + Math.round(d * 0.92));
  const b = clampByte((hex & 0xff) + Math.round(d * 0.8));
  return (r << 16) | (g << 8) | b;
}

function makeStrawMatGrid() {
  // ~0.775m x 0.225m x 0.25m (62 x 18 x 20)
  const dimX = 62;
  const dimY = 18;
  const dimZ = 20;
  const cy = 8.4;
  const cz = 9.5;

  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const strawDark = 0x7c6131;
  const strawMid = 0xb3914b;
  const strawLight = 0xd6b86d;
  const strawRecess = 0x574220;

  const ribbonDark = 0x4b5d69;
  const ribbonMid = 0x677e8c;
  const ribbonLight = 0x8ba2b0;

  const xMin = 1;
  const xMax = 60;
  const tieXs = [15, 46];

  // Rolled woven golden straw sleeping mat along X axis
  for (let x = xMin; x <= xMax; x++) {
    const endDist = Math.min(x - xMin, xMax - x);
    // Subtle waist pinch where cloth ribbons tie the roll
    const cinch1 = Math.exp(-((x - tieXs[0]) ** 2) / 10.0) * 0.72;
    const cinch2 = Math.exp(-((x - tieXs[1]) ** 2) / 10.0) * 0.72;

    for (let z = 0; z < dimZ; z++) {
      for (let y = 0; y < dimY; y++) {
        const dy = y - cy;
        const dz = z - cz;
        const dist = Math.hypot(dy, dz * 0.96);
        const ang = Math.atan2(dy, dz);
        const maxR = 8.6 - cinch1 - cinch2;

        if (dist > maxR) continue;
        // Flat slight resting contact on y = 0
        if (y === 0 && Math.abs(dz) > 5.8) continue;

        const n = hash3(x, y, z);

        // Recessed spiral hollow ends (endDist <= 2)
        if (endDist <= 2) {
          if (dist < 2.2) continue; // open hollow center bore
          const spiral = Math.sin(dist * 2.55 + ang * 1.0) * 0.5 + 0.5;
          if (endDist === 0 && spiral < 0.36 && dist < maxR - 0.65) continue;
          const hex = spiral < 0.4
            ? mixHex(strawRecess, strawDark, spiral / 0.4)
            : spiral < 0.72
              ? mixHex(strawDark, strawMid, (spiral - 0.4) / 0.32)
              : mixHex(strawMid, strawLight, (spiral - 0.72) / 0.28);
          g.set(x, y, z, jitterHex(hex, 12, n), 'thatch');
          continue;
        }

        // Hollow inner cylinder shell for realistic rolled mat geometry
        if (dist < maxR - 2.15) continue;

        // Crisp diagonal twill straw weave pattern
        const twill = Math.sin((x * 1.2 + Math.round(ang * 4.5)) * 1.15);
        const cross = (x % 3 === 0 ? -0.18 : 0.1) + Math.sin(ang * 14) * 0.14;
        const t = Math.max(0, Math.min(1, 0.52 + twill * 0.26 + cross + (n - 0.5) * 0.25));
        let hex = t < 0.42
          ? mixHex(strawDark, strawMid, t / 0.42)
          : mixHex(strawMid, strawLight, (t - 0.42) / 0.58);
        // Darkened woven selvedge border right near each end
        if (x === 4 || x === 57) hex = mixHex(hex, strawRecess, 0.45);
        g.set(x, y, z, jitterHex(hex, 11, n), 'thatch');
      }
    }
  }

  // Twin woven cloth ribbon cords & top knots ('fabric')
  for (const tx of tieXs) {
    for (let x = tx - 1; x <= tx + 1; x++) {
      for (let z = 0; z < dimZ; z++) {
        for (let y = 0; y < dimY; y++) {
          const dy = y - cy;
          const dz = z - cz;
          const dist = Math.hypot(dy, dz * 0.96);
          const rTie = 8.25;
          if (dist >= rTie - 0.6 && dist <= rTie + 0.85) {
            const n = hash3(x, y, z);
            const isCenter = x === tx;
            const hex = isCenter
              ? mixHex(ribbonMid, ribbonLight, 0.45 + n * 0.4)
              : mixHex(ribbonDark, ribbonMid, 0.4 + n * 0.35);
            g.set(x, y, z, jitterHex(hex, 9, n), 'fabric');
          }
        }
      }
    }
    // Tied bow knot & short ribbon tails on the upper-front crown
    const knotPts = [
      [tx, 16, 10], [tx, 17, 10], [tx - 1, 17, 11], [tx + 1, 17, 11],
      [tx - 1, 16, 12], [tx + 1, 16, 12],
      [tx - 2, 16, 12], [tx + 2, 16, 12],
    ];
    for (const [x, y, z] of knotPts) {
      if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) continue;
      g.set(x, y, z, jitterHex(ribbonLight, 10, hash3(x, y, z)), 'fabric');
    }
  }

  if (typeof g.pruneFloatingVoxels === "function") g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const dimX = Math.max(1, Math.ceil(src.dimX / 2));
  const dimY = Math.max(1, Math.ceil(src.dimY / 2));
  const dimZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dimX, dimY, dimZ, src.voxelSizeMeters * 2);

  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        let best = 0;
        let bestSlot = 0;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y * 2 + dy;
          if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z * 2 + dz;
            if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x * 2 + dx;
              if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              const slot = v >>> 24;
              if (v && slot > 0 && (!best || slot > bestSlot)) {
                best = v;
                bestSlot = slot;
              }
            }
          }
        }
        if (best) {
          dst.set(x, y, z, best & 0xffffff, src.materialKeys[bestSlot - 1]);
        }
      }
    }
  }
  if (typeof dst.pruneFloatingVoxels === "function") dst.pruneFloatingVoxels();
  return dst;
}

function buildStrawMat(opts = {}) {
  const lodLevel = opts?.lodLevel ?? 0;
  let g = makeStrawMatGrid();
  if (lodLevel >= 1) g = downsample2x(g);
  const finishCtx = lodLevel >= 1 ? { ...opts, lodLevel: 0, lod: 0 } : opts;
  return finish(ITEM_ID, g, finishCtx);
}

export const furnishingMeta = {
  id: ITEM_ID,
  standardId: STANDARD_ID,
  category: 'prop',
  subKind: 'camp_gear',
  displayNameZh: '捆扎干稻草席',
  displayNameEn: 'Rolled Woven Straw Mat',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  dimensionsM: [0.775, 0.225, 0.25],
};

export const atomicSpec = {
  item: {
    mounts: ['floor_rest', 'bed_top', 'pack_slot'],
    tags: ['common_everyday', 'camp_gear', 'straw_mat', 'bedding', 'travel'],
  },
};

export function build(idOrOpts, maybeOpts) {
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  return buildStrawMat(opts);
}

export function buildVisual(opts = {}) {
  return buildStrawMat(opts);
}

export function createInstance(opts = {}) {
  return {
    id: ITEM_ID,
    entry,
    visual: buildVisual(opts),
    furnishingMeta,
  };
}

export const entry = {
  id: ITEM_ID,
  category: 'prop',
  standardId: STANDARD_ID,
  subKind: 'camp_gear',
  displayNameZh: '捆扎干稻草席',
  displayNameEn: 'Rolled Woven Straw Mat',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
