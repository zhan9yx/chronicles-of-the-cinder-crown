import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_patched_ankle_boots';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['male', 'female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
];

function hash3(x, y, z, seed = 404) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.9)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.85)));
  return (r << 16) | (g << 8) | b;
}

function buildFootwearGrid() {
  const dimX = 30;
  const dimY = 16;
  const dimZ = 22;
  const offsetX = 15;
  const offsetZ = 10;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const leatherBase = 0x5c3c29;
  const leatherDark = 0x3b2518;
  const leatherWorn = 0x775138;
  const patchCanvas = 0xa99573;
  const patchStitch = 0x877355;
  const ironBase = 0x596068;
  const ironDark = 0x3a4046;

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

    // 1. Rugged ankle boot base with iron heel horseshoe & toe cleat
    for (let lz = -8; lz <= 8; lz++) {
      let hw = 3.15;
      if (lz <= -6) hw = 2.6 + (lz + 8) * 0.3;
      else if (lz <= -3) hw = 3.15;
      else if (lz <= 0) hw = 2.9;
      else if (lz <= 4) hw = 3.35;
      else hw = Math.max(1.25, 3.35 - (lz - 4) * 0.56);

      const soleMinY = (lz >= -2 && lz <= 0) ? 1 : 0;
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
          if (lz >= 2 && ly === topY && absX > hw - 0.9) continue;

          const h = hash3(wx, ly, lz, side === 'L' ? 113 : 127);
          const d = Math.round((h - 0.5) * 24);

          const isIronHeel = lz <= -5 && ly === 0;
          const isIronToe = lz >= 6 && ly <= 1 && absX <= hw - 0.1;
          const isSole = ly === soleMinY;

          if (isIronHeel || isIronToe) {
            setVox(wx, ly, lz, jitterHex(h > 0.5 ? ironBase : ironDark, d), 'iron');
          } else if (isSole) {
            setVox(wx, ly, lz, jitterHex(leatherDark, d), 'fur');
          } else {
            const lBase = h > 0.72 ? leatherWorn : leatherBase;
            setVox(wx, ly, lz, jitterHex(lBase, d), 'fur');
          }
        }
      }
    }

    // 2. Hollow ankle shaft (ly = 5..12) flush over heel with outer canvas patch and iron buckle pin
    for (let ly = 5; ly <= 12; ly++) {
      const centerZ = -4.0;
      const rx = ly === 12 ? 3.2 : 3.05;
      const rz = ly === 12 ? 4.0 : 3.8;

      for (let lz = -8; lz <= 1; lz++) {
        for (let lx = -4; lx <= 4; lx++) {
          const nx = lx / rx;
          const nz = (lz - centerZ) / rz;
          const dist2 = nx * nx + nz * nz;
          if (dist2 > 1.0 || dist2 < 0.40) continue;

          const wx = cx + lx;
          const h = hash3(wx, ly, lz, side === 'L' ? 131 : 139);
          const d = Math.round((h - 0.5) * 22);

          const isOuter = lx * sign > 0;
          const isPatch = isOuter && ly >= 6 && ly <= 10 && lz >= -6 && lz <= -2 && dist2 > 0.58;
          const isPatchBorder = isPatch && (ly === 6 || ly === 10 || lz === -6 || lz === -2);
          const isBuckle = isOuter && ly === 11 && lz === -3;

          if (isBuckle) {
            setVox(wx, ly, lz, jitterHex(ironBase, 14), 'iron');
          } else if (isPatch) {
            setVox(wx, ly, lz, jitterHex(isPatchBorder ? patchStitch : patchCanvas, d), 'fabric');
          } else {
            const lBase = ly === 12 ? leatherWorn : (h > 0.78 ? leatherDark : leatherBase);
            setVox(wx, ly, lz, jitterHex(lBase, d), 'fur');
          }
        }
      }
    }

    // Raised outer patch rivet & iron buckle strap stud
    setVox(cx + sign * 3, 11, -3, jitterHex(leatherDark, 4), 'fur');
    setVox(cx + sign * 3, 11, -2, jitterHex(ironBase, 18), 'iron');
    setVox(cx + sign * 3, 11, -1, jitterHex(leatherDark, -4), 'fur');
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
    tags: ['garment', 'footwear', 'boots', 'common_everyday', 'patched', 'iron_cleat'],
  },
};

export const GARMENT_DESCRIPTOR = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  rigSchema: 'voxel_v3_wearable',
  displayNameZh: '补皮及踝短靴',
  displayNameEn: 'Patched Ankle Boots',
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
};

export const ASSET_ENTRY = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  name: 'Patched Ankle Boots',
  displayNameZh: '补皮及踝短靴',
  displayNameEn: 'Patched Ankle Boots',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['fur', 'fabric', 'iron'],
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
  displayNameZh: '补皮及踝短靴',
  displayNameEn: 'Patched Ankle Boots',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['fur', 'fabric', 'iron'],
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
