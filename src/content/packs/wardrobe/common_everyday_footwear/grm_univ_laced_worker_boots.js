import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_laced_worker_boots';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['male', 'female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
];

function hash3(x, y, z, seed = 505) {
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
  const dimY = 18;
  const dimZ = 22;
  const offsetX = 15;
  const offsetZ = 10;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const leatherBase = 0x62412b;
  const leatherDark = 0x3f291a;
  const leatherToe = 0x7a5338;
  const soleLug = 0x2c1e14;
  const laceOat = 0xd2c3a4;
  const laceShade = 0xb09f80;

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

    // 1. Heavy lugged worker boot foot (lz -8..+9)
    for (let lz = -8; lz <= 9; lz++) {
      let hw = 3.2;
      if (lz <= -6) hw = 2.7 + (lz + 8) * 0.25;
      else if (lz <= -3) hw = 3.2;
      else if (lz <= 0) hw = 2.95;
      else if (lz <= 5) hw = 3.5; // wide work toe cap
      else hw = Math.max(1.3, 3.5 - (lz - 5) * 0.56);

      const soleMinY = (lz >= -2 && lz <= 0) ? 1 : 0;
      let topY = 5;
      if (lz <= -1) topY = 6;
      else if (lz <= 2) topY = 6;
      else if (lz <= 6) topY = 5; // prominent rounded worker toe bump
      else if (lz <= 8) topY = 4;
      else topY = 2;

      for (let lx = -4; lx <= 4; lx++) {
        const absX = Math.abs(lx);
        if (absX > hw) continue;
        const wx = cx + lx;

        for (let ly = soleMinY; ly <= topY; ly++) {
          if (lz <= -1 && ly >= 5) continue;
          if (lz >= 2 && ly === topY && absX > hw - 1.0) continue;

          const h = hash3(wx, ly, lz, side === 'L' ? 149 : 157);
          const d = Math.round((h - 0.5) * 24);

          const isSole = ly <= soleMinY + (ly === 0 && lz % 2 === 0 ? 0 : 0);
          if (ly === soleMinY || (lz <= -4 && ly <= 1)) {
            setVox(wx, ly, lz, jitterHex(soleLug, d), 'fur');
          } else if (lz >= 4 && ly >= 3) {
            setVox(wx, ly, lz, jitterHex(leatherToe, d), 'fur');
          } else {
            const lBase = isSole ? leatherDark : (h > 0.72 ? leatherToe : leatherBase);
            setVox(wx, ly, lz, jitterHex(lBase, d), 'fur');
          }
        }
      }
    }

    // 2. Hollow ankle shaft (ly = 5..13) flush over heel with raised front lacing tongue & crisscross laces
    for (let ly = 5; ly <= 13; ly++) {
      const centerZ = -3.8;
      const rx = ly === 13 ? 3.2 : 3.05;
      const rz = ly === 13 ? 4.2 : 4.0;

      for (let lz = -8; lz <= 2; lz++) {
        for (let lx = -4; lx <= 4; lx++) {
          const nx = lx / rx;
          const nz = (lz - centerZ) / rz;
          const dist2 = nx * nx + nz * nz;
          if (dist2 > 1.0 || dist2 < 0.38) continue;

          const wx = cx + lx;
          const h = hash3(wx, ly, lz, side === 'L' ? 163 : 173);
          const d = Math.round((h - 0.5) * 22);

          // Front lacing throat panel
          const inFrontThroat = lz >= 0 && Math.abs(lx) <= 1;
          if (inFrontThroat && ly >= 7 && ly <= 12) {
            const isLaceRung = (ly % 2 === 0) || (lx === 0 && ly % 2 === 1);
            if (isLaceRung && lz >= 0) {
              setVox(wx, ly, lz, jitterHex(ly % 2 === 0 ? laceOat : laceShade, d), 'fabric');
            } else {
              setVox(wx, ly, lz, jitterHex(leatherDark, d), 'fur');
            }
          } else {
            const lBase = ly === 13 ? leatherDark : (h > 0.75 ? leatherToe : leatherBase);
            setVox(wx, ly, lz, jitterHex(lBase, d), 'fur');
          }
        }
      }
    }

    // Raised front lacing bridge & top bow knot (6-connected forward)
    setVox(cx - 1, 6, 1, jitterHex(laceOat, 6), 'fabric');
    setVox(cx, 6, 1, jitterHex(laceOat, 0), 'fabric');
    setVox(cx + 1, 6, 1, jitterHex(laceOat, -6), 'fabric');
    setVox(cx, 8, 1, jitterHex(laceOat, 8), 'fabric');
    setVox(cx, 10, 1, jitterHex(laceOat, 4), 'fabric');
    setVox(cx - 1, 12, 1, jitterHex(laceOat, 12), 'fabric');
    setVox(cx, 12, 1, jitterHex(laceOat, 6), 'fabric');
    setVox(cx + 1, 12, 1, jitterHex(laceOat, 10), 'fabric');
    // Small bow loop ends hanging down from knot
    setVox(cx - 1, 11, 1, jitterHex(laceShade, -4), 'fabric');
    setVox(cx + 1, 11, 1, jitterHex(laceShade, -8), 'fabric');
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
    tags: ['garment', 'footwear', 'boots', 'common_everyday', 'laced', 'worker'],
  },
};

export const GARMENT_DESCRIPTOR = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  rigSchema: 'voxel_v3_wearable',
  displayNameZh: '系带粗皮工靴',
  displayNameEn: 'Laced Worker Ankle Boots',
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
};

export const ASSET_ENTRY = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  name: 'Laced Worker Ankle Boots',
  displayNameZh: '系带粗皮工靴',
  displayNameEn: 'Laced Worker Ankle Boots',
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
  displayNameZh: '系带粗皮工靴',
  displayNameEn: 'Laced Worker Ankle Boots',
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
