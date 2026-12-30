import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_folded_cuff_boots';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['male', 'female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
];

function hash3(x, y, z, seed = 606) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.9)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.82)));
  return (r << 16) | (g << 8) | b;
}

function buildFootwearGrid() {
  const dimX = 30;
  const dimY = 20;
  const dimZ = 22;
  const offsetX = 15;
  const offsetZ = 10;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const leatherBase = 0x725036;
  const leatherDark = 0x4b3321;
  const leatherCuff = 0x8b6545;
  const soleBase = 0x352417;
  const liningCream = 0xc9bfa6;
  const liningShade = 0xa99d83;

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

    // 1. Soft peasant boot foot (lz -8..+8)
    for (let lz = -8; lz <= 8; lz++) {
      let hw = 3.05;
      if (lz <= -6) hw = 2.5 + (lz + 8) * 0.3;
      else if (lz <= -3) hw = 3.05;
      else if (lz <= 0) hw = 2.8;
      else if (lz <= 4) hw = 3.2;
      else hw = Math.max(1.1, 3.2 - (lz - 4) * 0.56);

      const soleMinY = (lz >= -2 && lz <= 0) ? 1 : (lz >= 7 ? 1 : 0);
      let topY = 5;
      if (lz <= -1) topY = 6;
      else if (lz <= 2) topY = 5;
      else if (lz <= 5) topY = 4;
      else if (lz <= 7) topY = 3;
      else topY = 2;

      for (let lx = -4; lx <= 4; lx++) {
        const absX = Math.abs(lx);
        if (absX > hw) continue;
        const wx = cx + lx;

        for (let ly = soleMinY; ly <= topY; ly++) {
          if (lz <= -1 && ly >= 5) continue;
          if (lz >= 1 && ly === topY && absX > hw - 0.95) continue;

          const h = hash3(wx, ly, lz, side === 'L' ? 181 : 193);
          const d = Math.round((h - 0.5) * 24);
          if (ly === soleMinY || (lz <= -4 && ly <= 1)) {
            setVox(wx, ly, lz, jitterHex(soleBase, d), 'fur');
          } else {
            const lBase = ly <= 2 ? leatherDark : (h > 0.72 ? leatherCuff : leatherBase);
            setVox(wx, ly, lz, jitterHex(lBase, d), 'fur');
          }
        }
      }
    }

    // 2. Taller mid-calf shaft (ly = 5..12) flush over heel counter
    for (let ly = 5; ly <= 12; ly++) {
      const centerZ = -4.0;
      const rx = 3.05 + (ly >= 10 ? 0.15 : 0);
      const rz = 3.9 + (ly >= 10 ? 0.15 : 0);

      for (let lz = -8; lz <= 1; lz++) {
        for (let lx = -4; lx <= 4; lx++) {
          const nx = lx / rx;
          const nz = (lz - centerZ) / rz;
          const dist2 = nx * nx + nz * nz;
          if (dist2 > 1.0 || dist2 < 0.36) continue;

          const wx = cx + lx;
          const h = hash3(wx, ly, lz, side === 'L' ? 197 : 211);
          const d = Math.round((h - 0.5) * 22);

          const isInnerLining = dist2 < 0.56 && ly >= 10;
          if (isInnerLining) {
            setVox(wx, ly, lz, jitterHex(liningShade, d), 'fabric');
          } else {
            const lBase = h > 0.72 ? leatherDark : leatherBase;
            setVox(wx, ly, lz, jitterHex(lBase, d), 'fur');
          }
        }
      }
    }

    // 3. Flared turned-down folded leather cuff (ly = 12..16) with cream fabric lining peeking over rim
    for (let ly = 12; ly <= 16; ly++) {
      const centerZ = -4.0;
      const flare = ly <= 14 ? 0.85 : 0.65;
      const rx = 3.05 + flare;
      const rz = 3.9 + flare;

      for (let lz = -8; lz <= 2; lz++) {
        for (let lx = -4; lx <= 4; lx++) {
          const nx = lx / rx;
          const nz = (lz - centerZ) / rz;
          const dist2 = nx * nx + nz * nz;
          if (dist2 > 1.0 || dist2 < 0.32) continue;

          const wx = cx + lx;
          const h = hash3(wx, ly, lz, side === 'L' ? 223 : 229);
          const d = Math.round((h - 0.5) * 22);

          // Slightly higher cuff peak at the front & back
          if (ly === 16 && dist2 < 0.50 && Math.abs(lx) <= 1) continue;

          const isInnerLining = (dist2 < 0.52 && ly >= 14) || (ly === 16 && dist2 < 0.72);
          if (isInnerLining) {
            setVox(wx, ly, lz, jitterHex(ly === 16 ? liningCream : liningShade, d), 'fabric');
          } else {
            const cBase = ly === 12 ? leatherDark : leatherCuff;
            setVox(wx, ly, lz, jitterHex(cBase, d), 'fur');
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
    tags: ['garment', 'footwear', 'boots', 'common_everyday', 'folded_cuff', 'peasant'],
  },
};

export const GARMENT_DESCRIPTOR = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  rigSchema: 'voxel_v3_wearable',
  displayNameZh: '翻领软皮中筒靴',
  displayNameEn: 'Folded-Cuff Peasant Boots',
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
};

export const ASSET_ENTRY = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  name: 'Folded-Cuff Peasant Boots',
  displayNameZh: '翻领软皮中筒靴',
  displayNameEn: 'Folded-Cuff Peasant Boots',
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
  displayNameZh: '翻领软皮中筒靴',
  displayNameEn: 'Folded-Cuff Peasant Boots',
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
