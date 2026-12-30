import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_painted_farm_clogs';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['male', 'female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
];

function hash3(x, y, z, seed = 101) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.85)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.72)));
  return (r << 16) | (g << 8) | b;
}

function buildFootwearGrid() {
  const dimX = 30;
  const dimY = 12;
  const dimZ = 20;
  const offsetX = 15;
  const offsetZ = 10;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const lacquerBase = 0x8b2e26;
  const lacquerDark = 0x67201b;
  const lacquerWear = 0xa34337;
  const timberBase = 0xa47c4f;
  const timberDark = 0x7c5833;
  const timberInner = 0xb69062;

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

    for (let lz = -7; lz <= 8; lz++) {
      // Foot half-width silhouette along length (heel to toe)
      let hw = 3.2;
      if (lz <= -5) hw = 2.6 + (lz + 7) * 0.3;
      else if (lz <= -2) hw = 3.2;
      else if (lz <= 1) hw = 2.85; // carved arch waist
      else if (lz <= 5) hw = 3.45; // broad clog forefoot
      else hw = Math.max(1.2, 3.45 - (lz - 5) * 0.78); // tapered sabot toe

      // Carved sole base height (lifted arch and upturned sabot toe)
      let soleMinY = 0;
      if (lz >= -1 && lz <= 1) soleMinY = 1;
      else if (lz >= 6) soleMinY = lz >= 7 ? 2 : 1;

      // Exterior clog deck height
      let maxY = 7;
      if (lz <= -6) maxY = 6;
      else if (lz <= -1) maxY = 7;
      else if (lz <= 3) maxY = 6;
      else if (lz <= 5) maxY = 5;
      else if (lz === 6) maxY = 4;
      else if (lz === 7) maxY = 3;
      else maxY = 2;

      for (let lx = -4; lx <= 4; lx++) {
        // Subtle anatomical asymmetry (slightly fuller on medial ball)
        const medialBias = (lz >= 1 && lz <= 5 && lx * sign < 0) ? 0.35 : 0;
        const absX = Math.abs(lx) - medialBias;
        if (absX > hw) continue;

        const wx = cx + lx;
        const isOuterEdge = absX > hw - 1.05;

        for (let ly = soleMinY; ly <= maxY; ly++) {
          // Hollow wooden footbed opening for ankle/instep
          const inCavity =
            ly >= 3 &&
            lz >= -5 && lz <= 2 &&
            Math.abs(lx) <= (lz <= -4 ? 1.4 : 1.9);
          if (inCavity) continue;

          // Rounded bevel on top toe dome and side shoulders
          if (lz >= 2 && ly === maxY && absX > hw - 0.95) continue;
          if (lz <= -6 && ly === maxY && Math.abs(lx) >= 2.2) continue;
          if (ly === 0 && lz === -7 && Math.abs(lx) >= 2.2) continue;

          const h = hash3(wx, ly, lz, side === 'L' ? 11 : 23);
          const d = Math.round((h - 0.5) * 28);

          // Scuffed lacquer reveals raw wood on bottom, toe tip, rim edges, heel bottom, and interior
          const isBottom = ly === soleMinY || ly === 0;
          const isToeScuff = lz >= 6 && (ly <= soleMinY + 1 || h > 0.52);
          const isHeelScuff = lz <= -5 && ly <= 1 && h > 0.35;
          const isRimWear = ly === maxY && lz <= 2 && h > 0.45;
          const isInterior = lz >= -5 && lz <= 2 && ly >= 2 && Math.abs(lx) <= 2 && !isOuterEdge && ly < maxY;
          const isRandomChip = h > 0.87 && ly <= 5;

          if (isBottom || isToeScuff || isHeelScuff || isRimWear || isInterior || isRandomChip) {
            const wBase = isBottom ? timberDark : (isInterior ? timberInner : timberBase);
            const grain = ((lz * 3 + Math.round(h * 4)) % 3 === 0) ? -9 : 5;
            setVox(wx, ly, lz, jitterHex(wBase, d + grain), 'timber');
          } else {
            const lBase = ly <= 2 ? lacquerDark : (h > 0.72 ? lacquerWear : lacquerBase);
            setVox(wx, ly, lz, jitterHex(lBase, d), 'glaze');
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

  const wearableParts = [];
  for (const [bone, voxels] of partsMap.entries()) {
    wearableParts.push({ bone, voxels });
  }
  return wearableParts;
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
    tags: ['garment', 'footwear', 'clog', 'common_everyday', 'wood', 'lacquer'],
  },
};

export const GARMENT_DESCRIPTOR = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  rigSchema: 'voxel_v3_wearable',
  displayNameZh: '暗红旧漆木鞋',
  displayNameEn: 'Scuffed Farm Wooden Clogs',
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
};

export const ASSET_ENTRY = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  name: 'Scuffed Farm Wooden Clogs',
  displayNameZh: '暗红旧漆木鞋',
  displayNameEn: 'Scuffed Farm Wooden Clogs',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['timber', 'glaze'],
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
  displayNameZh: '暗红旧漆木鞋',
  displayNameEn: 'Scuffed Farm Wooden Clogs',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['timber', 'glaze'],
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
