import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_worn_villager_boots';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['male', 'female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
];

function hash3(x, y, z, seed = 202) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.88)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.78)));
  return (r << 16) | (g << 8) | b;
}

function buildFootwearGrid() {
  const dimX = 30;
  const dimY = 16;
  const dimZ = 22;
  const offsetX = 15;
  const offsetZ = 10;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const leatherBase = 0x6f4b32;
  const leatherDark = 0x4b3120;
  const leatherScuff = 0x875f40;
  const soleBase = 0x3b2618;
  const mudDark = 0x5c4733;
  const mudDust = 0x7b654a;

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

    // 1. Foot base and lower vamp (lz from -8 heel to +8 toe)
    for (let lz = -8; lz <= 8; lz++) {
      let hw = 3.1;
      if (lz <= -6) hw = 2.5 + (lz + 8) * 0.35;
      else if (lz <= -3) hw = 3.1;
      else if (lz <= 0) hw = 2.85;
      else if (lz <= 4) hw = 3.3;
      else hw = Math.max(1.2, 3.3 - (lz - 4) * 0.58);

      // Slight arch gap and lifted toe tip
      const soleMinY = (lz >= -2 && lz <= 0) ? 1 : (lz >= 7 ? 1 : 0);
      let topY = 5;
      if (lz <= -2) topY = 11; // ankle shaft handled below
      else if (lz === -1) topY = 7;
      else if (lz === 0) topY = 6;
      else if (lz <= 3) topY = 5;
      else if (lz <= 5) topY = 4;
      else if (lz <= 7) topY = 3;
      else topY = 2;

      for (let lx = -4; lx <= 4; lx++) {
        const medialBias = (lz >= 1 && lz <= 4 && lx * sign < 0) ? 0.25 : 0;
        const absX = Math.abs(lx) - medialBias;
        if (absX > hw) continue;

        const wx = cx + lx;
        for (let ly = soleMinY; ly <= topY; ly++) {
          // Shaft region has its own contoured hollow cylinder
          if (lz <= -1 && ly >= 5) continue;

          if (lz >= 1 && ly === topY && absX > hw - 0.95) continue;

          const h = hash3(wx, ly, lz, side === 'L' ? 31 : 47);
          const d = Math.round((h - 0.5) * 26);

          const isSole = ly === soleMinY || (lz <= -4 && ly <= 1);
          const isMudSplash =
            (ly <= 1 && h > 0.22) ||
            (ly === 2 && (lz <= -5 || lz >= 5 || absX > hw - 1.1) && h > 0.42) ||
            (ly === 3 && (lz >= 4 || lz <= -6) && h > 0.68) ||
            (ly === 4 && h > 0.88);

          if (isMudSplash) {
            const mBase = ly <= 1 ? mudDark : mudDust;
            setVox(wx, ly, lz, jitterHex(mBase, d), 'soil');
          } else if (isSole) {
            setVox(wx, ly, lz, jitterHex(soleBase, d), 'fur');
          } else {
            const lBase = (ly >= topY - 1 && lz >= 2 && h > 0.58)
              ? leatherScuff
              : (ly <= 2 ? leatherDark : leatherBase);
            setVox(wx, ly, lz, jitterHex(lBase, d), 'fur');
          }
        }
      }
    }

    // 2. Hollow slouched mid-ankle shaft (ly = 5..11) flush over heel counter
    for (let ly = 5; ly <= 11; ly++) {
      const shaftCenterZ = -4.0;
      const rx = ly === 11 ? 3.2 : (ly >= 9 ? 3.05 : 3.0);
      const rz = ly === 11 ? 4.0 : (ly >= 9 ? 3.8 : 3.7);

      for (let lz = -8; lz <= 1; lz++) {
        for (let lx = -4; lx <= 4; lx++) {
          const nx = lx / rx;
          const nz = (lz - shaftCenterZ) / rz;
          const dist2 = nx * nx + nz * nz;
          if (dist2 > 1.0) continue;

          // Hollow interior shaft cavity
          const inHole = dist2 < 0.42;
          if (inHole) continue;

          // Slightly uneven worn top edge
          const h = hash3(cx + lx, ly, lz, side === 'L' ? 53 : 61);
          if (ly === 11 && lz >= -1 && h > 0.72) continue;

          const d = Math.round((h - 0.5) * 24);
          const wx = cx + lx;

          if (ly <= 6 && h > 0.85) {
            setVox(wx, ly, lz, jitterHex(mudDust, d), 'soil');
          } else {
            const lBase = ly === 11 ? leatherScuff : (h > 0.78 ? leatherDark : leatherBase);
            setVox(wx, ly, lz, jitterHex(lBase, d), 'fur');
          }
        }
      }
    }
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
    tags: ['garment', 'footwear', 'boots', 'common_everyday', 'leather', 'muddy'],
  },
};

export const GARMENT_DESCRIPTOR = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  rigSchema: 'voxel_v3_wearable',
  displayNameZh: '磨损村民皮靴',
  displayNameEn: 'Worn Villager Leather Boots',
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
};

export const ASSET_ENTRY = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  name: 'Worn Villager Leather Boots',
  displayNameZh: '磨损村民皮靴',
  displayNameEn: 'Worn Villager Leather Boots',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['fur', 'soil'],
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
  displayNameZh: '磨损村民皮靴',
  displayNameEn: 'Worn Villager Leather Boots',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['fur', 'soil'],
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
