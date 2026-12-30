import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_short_turnshoe_boots';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['male', 'female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
];

function hash3(x, y, z, seed = 303) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.88)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.8)));
  return (r << 16) | (g << 8) | b;
}

function buildFootwearGrid() {
  const dimX = 30;
  const dimY = 14;
  const dimZ = 20;
  const offsetX = 15;
  const offsetZ = 10;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const leatherBase = 0x82573a;
  const leatherDark = 0x5c3a25;
  const leatherLight = 0x9b6e4c;
  const linenBase = 0xcbbba0;
  const linenDark = 0xa8967a;

  const setVox = (wx, wy, wz, color, mat) => {
    const gx = wx + offsetX;
    const gy = wy;
    const gz = wz + offsetZ;
    if (gx < 0 || gx >= dimX || gy < 0 || gy >= dimY || gz < 0 || gz >= dimZ) return;
    g.set(gx, gy, gz, color, mat);
  };

  for (const side of ['L', 'R']) {
    const sign = side === 'L' ? -1 : 1;
    const cx = sign * 8;

    // 1. Sleek low-cut turnshoe foot body (lz -7..+8)
    for (let lz = -7; lz <= 8; lz++) {
      let hw = 2.95;
      if (lz <= -5) hw = 2.4 + (lz + 7) * 0.3;
      else if (lz <= -2) hw = 2.95;
      else if (lz <= 1) hw = 2.75;
      else if (lz <= 4) hw = 3.1;
      else hw = Math.max(0.9, 3.1 - (lz - 4) * 0.56);

      // Almond toe turns up softly
      const soleMinY = lz >= 7 ? 1 : 0;
      let topY = 4;
      if (lz <= -1) topY = 5;
      else if (lz <= 2) topY = 4;
      else if (lz <= 5) topY = 3;
      else if (lz <= 7) topY = 2;
      else topY = 1;

      for (let lx = -4; lx <= 4; lx++) {
        const absX = Math.abs(lx);
        if (absX > hw) continue;
        const wx = cx + lx;

        for (let ly = soleMinY; ly <= topY; ly++) {
          if (lz >= 0 && ly === topY && absX > hw - 0.9) continue;

          const h = hash3(wx, ly, lz, side === 'L' ? 71 : 83);
          const d = Math.round((h - 0.5) * 24);

          // Turnshoe stitched seam band at ly === soleMinY + 1 along outside
          const isTurnSeam = ly === soleMinY + 1 && absX > hw - 1.1 && ((lz + lx) % 2 === 0);
          if (isTurnSeam) {
            setVox(wx, ly, lz, jitterHex(linenDark, d), 'fabric');
          } else {
            const lBase = ly === soleMinY ? leatherDark : (h > 0.72 ? leatherLight : leatherBase);
            setVox(wx, ly, lz, jitterHex(lBase, d), 'fur');
          }
        }
      }
    }

    // 2. Low dipped ankle collar (ly = 5..9) with slight V-notch on outer side
    for (let ly = 5; ly <= 9; ly++) {
      const centerZ = -3.2;
      const rx = 2.9;
      const rz = 3.2;
      for (let lz = -7; lz <= 1; lz++) {
        for (let lx = -3; lx <= 3; lx++) {
          const nx = lx / rx;
          const nz = (lz - centerZ) / rz;
          const dist2 = nx * nx + nz * nz;
          if (dist2 > 1.0 || dist2 < 0.38) continue;

          // Dipped outer ankle V-cut on top row
          const isOuterSide = lx * sign > 0;
          if (ly === 9 && isOuterSide && lz >= -3 && lz <= -1) continue;
          if (ly >= 8 && lz >= 0) continue; // lower front opening

          const wx = cx + lx;
          const h = hash3(wx, ly, lz, side === 'L' ? 89 : 97);
          const d = Math.round((h - 0.5) * 22);

          if (ly === 9 || (ly === 8 && lz >= -1)) {
            setVox(wx, ly, lz, jitterHex(linenBase, d), 'fabric');
          } else {
            setVox(wx, ly, lz, jitterHex(h > 0.7 ? leatherLight : leatherBase, d), 'fur');
          }
        }
      }
    }

    // 3. Outer side linen toggle tie & cord loop (strictly 6-connected to ankle collar)
    const tieX = cx + sign * 3;
    setVox(tieX, 7, -2, jitterHex(linenBase, 8), 'fabric');
    setVox(tieX, 7, -1, jitterHex(linenBase, -6), 'fabric');
    setVox(tieX, 6, -2, jitterHex(linenDark, 4), 'fabric');
    setVox(tieX, 6, -3, jitterHex(linenBase, 10), 'fabric');
    setVox(tieX + sign, 7, -2, jitterHex(linenBase, 14), 'fabric'); // toggle bead
  }

  return g;
}

function extractWearableParts(g) {
  const partsMap = new Map();
  const addPartVox = (bone, x, y, z, color, matKey) => {
    if (!partsMap.has(bone)) partsMap.set(bone, []);
    partsMap.get(bone).push({ x, y, z, color, matKey });
  };

  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const v = g.cells[x + y * g._strideY + z * g._strideZ];
        const slot = v >>> 24;
        if (!v || slot === 0) continue;
        const matKey = g.materialKeys[slot - 1];
        const color = v & 0xffffff;
        const side = x < Math.floor(g.dimX / 2) ? 'L' : 'R';
        const bone = y < 6 ? `foot.${side}` : `shin.${side}`;
        addPartVox(bone, x, y, z, color, matKey);
      }
    }
  }

  return Array.from(partsMap.entries()).map(([bone, voxels]) => ({ bone, voxels }));
}

export const garmentMeta = {
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  rigSchema: 'voxel_v3_wearable',
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
};

export const furnishingMeta = {
  mountType: 'ground',
  surfaceTags: ['floor', 'rack', 'entryway'],
  voxelSizeMeters: VOXEL_SIZE,
};

export const atomicSpec = {
  item: {
    mounts: ['footwear', 'ground'],
    tags: ['garment', 'footwear', 'turnshoe', 'common_everyday', 'leather', 'linen'],
  },
};

export const GARMENT_DESCRIPTOR = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  rigSchema: 'voxel_v3_wearable',
  displayNameZh: '翻缝短筒皮靴',
  displayNameEn: 'Simple Leather Turnshoes',
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
};

export const ASSET_ENTRY = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  name: 'Simple Leather Turnshoes',
  displayNameZh: '翻缝短筒皮靴',
  displayNameEn: 'Simple Leather Turnshoes',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['fur', 'fabric'],
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  garmentMeta,
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildFootwearGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, garmentMeta };
}

export function buildVisual(opts = {}) {
  if (opts?.mode === 'wearable') {
    const outGrid = buildFootwearGrid();
    return {
      id: ITEM_ID,
      rigSchema: 'voxel_v3_wearable',
      hostSlot: 'footwear_shoes',
      mountSlot: 'footwear',
      voxelSizeMeters: VOXEL_SIZE,
      wearableParts: extractWearableParts(outGrid),
      allowedAgeCohorts: ALLOWED_AGE_COHORTS,
      allowedSexes: ALLOWED_SEXES,
      allowedRaces: ALLOWED_RACES,
    };
  }
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  displayNameZh: '翻缝短筒皮靴',
  displayNameEn: 'Simple Leather Turnshoes',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['fur', 'fabric'],
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  garmentMeta,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
