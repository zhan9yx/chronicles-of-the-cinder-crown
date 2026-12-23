import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_meat_raw_cut';
export const VS = 0.01;

export const lootMetadata = {
  taxonomyTags: ['beast', 'mammal', 'fauna', 'edible'],
  dropDimension: 'raw_culinary',
  tierHint: 'low',
  tierTintSupported: true,
  cookingCategory: 'raw_meat',
  forgingCategory: null,
  baseStackMax: 99,
  elementTintChannels: [],
};

const MAT_KEYS = ['fabric', 'endgrain', 'glaze'];

const MUSCLE_PALETTE = [
  0x5a161b, 0x6b1b21, 0x7a2127, 0x892930, 0x99343a, 0xa84146,
];
const MARBLE_PALETTE = [
  0xe7d9c6, 0xefe4d4, 0xf6eee0, 0xd8c3aa,
];
const BONE_PALETTE = [
  0xe9e1cf, 0xdccfba, 0xf2ece0, 0xb88f76, 0x9d6856,
];
const SHEEN_PALETTE = [
  0xc95d60, 0xd9797a, 0xbe4f53,
];

function steakHash(ix, iy, iz) {
  let h = (Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 1274126177)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 2246822519) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function insideSteakFootprint(u, v) {
  // Asymmetric kidney/flank silhouette centered near (0, 0) in normalized coords
  const warpX = u - 0.12 * v * v + 0.06 * Math.sin(v * 3.2);
  const waistPinch = 1.0 - 0.22 * Math.exp(-Math.pow((u + 0.18) * 2.4, 2));
  const topLobe = u > 0.1 ? 1.0 + 0.18 * Math.sin((u - 0.1) * 2.2) : 1.0;
  const rx = 1.0;
  const rz = 0.88 * waistPinch * topLobe;
  const d = (warpX / rx) * (warpX / rx) + (v / rz) * (v / rz);
  const edgeNoise = 0.045 * Math.sin(Math.atan2(v, warpX) * 5.0 + 0.7);
  return d <= 1.0 + edgeNoise;
}

function pickSteakMuscle(x, y, z) {
  const fiberWave = Math.sin(x * 0.42 + Math.sin(z * 0.35) * 1.4 + y * 0.18);
  const fineGrain = Math.sin(x * 0.95 - z * 0.28) * 0.5;
  const n = steakHash(x, y, z);
  const s = (fiberWave * 0.55 + fineGrain * 0.25 + n * 0.2 + 1.0) * 0.5;
  const idx = Math.max(0, Math.min(MUSCLE_PALETTE.length - 1, Math.floor(s * MUSCLE_PALETTE.length)));
  return MUSCLE_PALETTE[idx];
}

function constructFlankSteakGrid() {
  const dimX = 28;
  const dimY = 16;
  const dimZ = 24;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MAT_KEYS,
  });

  const cx = 13.5;
  const cz = 11.5;
  const boneCx = 19.2;
  const boneCz = 10.6;
  const boneRx = 3.2;
  const boneRz = 2.8;

  for (let x = 0; x < dimX; x += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      const u = (x - cx) / 12.6;
      const v = (z - cz) / 10.6;
      if (!insideSteakFootprint(u, v)) continue;

      const edgeDist = Math.max(
        0,
        1.0 - Math.sqrt((u - 0.12 * v * v) * (u - 0.12 * v * v) + (v / 0.88) * (v / 0.88))
      );
      const ridgeLift = Math.round(Math.sin(x * 0.23 + z * 0.17) * 0.9 + edgeDist * 3.0);
      const topY = Math.max(6, Math.min(13, 9 + ridgeLift + (u > 0.25 ? 1 : 0)));

      // Soft bottom bevel only on far perimeter so wide flat base sits firmly at y = 0
      const startY = edgeDist < 0.08 ? 1 : 0;

      for (let y = startY; y <= topY; y += 1) {
        const bdx = (x - boneCx) / boneRx;
        const bdz = (z - boneCz) / boneRz;
        const boneR = Math.sqrt(bdx * bdx + bdz * bdz);

        // Embedded pale bone disc with marrow core on the right lobe
        if (boneR <= 1.0 && y <= topY) {
          if (boneR < 0.42) {
            const marrowCol = (y === topY || y === startY) ? BONE_PALETTE[3] : BONE_PALETTE[4];
            grid.set(x, y, z, marrowCol, 'endgrain');
          } else if (boneR < 0.82) {
            const c = steakHash(x, y, z) > 0.45 ? BONE_PALETTE[0] : BONE_PALETTE[1];
            grid.set(x, y, z, c, 'endgrain');
          } else {
            grid.set(x, y, z, BONE_PALETTE[2], 'endgrain');
          }
          continue;
        }

        const isOuterLip = !insideSteakFootprint((x + 1 - cx) / 12.6, v)
          || !insideSteakFootprint((x - 1 - cx) / 12.6, v)
          || !insideSteakFootprint(u, (z + 1 - cz) / 10.6)
          || !insideSteakFootprint(u, (z - 1 - cz) / 10.6);

        const isFatRind = isOuterLip && (z > 14 || x < 6 || (z < 6 && x > 8));
        const veinBand = Math.abs(Math.sin(x * 0.28 - z * 0.36 + Math.sin(z * 0.22) * 1.8));
        const secondaryVein = Math.abs(Math.sin(x * 0.51 + z * 0.29 + y * 0.14));
        const isMarble = (veinBand < 0.13 && x > 4 && x < 21) || (secondaryVein < 0.08 && y >= topY - 2);

        if (isFatRind) {
          const fc = MARBLE_PALETTE[Math.floor(steakHash(x, y, z) * MARBLE_PALETTE.length)];
          grid.set(x, y, z, fc, 'glaze');
        } else if (isMarble && (y === topY || y === 0 || isOuterLip)) {
          const mc = (y === topY) ? MARBLE_PALETTE[2] : MARBLE_PALETTE[0];
          grid.set(x, y, z, mc, 'glaze');
        } else if (y === topY && edgeDist > 0.36 && steakHash(x, y, z) > 0.72) {
          const sc = SHEEN_PALETTE[Math.floor(steakHash(x + 3, y, z + 5) * SHEEN_PALETTE.length)];
          grid.set(x, y, z, sc, 'glaze');
        } else {
          grid.set(x, y, z, pickSteakMuscle(x, y, z), 'fabric');
        }
      }
    }
  }

  // Slight proud bone rim above top cut face for clear silhouette catchlight
  for (let x = 16; x <= 22; x += 1) {
    for (let z = 8; z <= 13; z += 1) {
      const bdx = (x - boneCx) / (boneRx * 0.92);
      const bdz = (z - boneCz) / (boneRz * 0.92);
      const r2 = bdx * bdx + bdz * bdz;
      if (r2 <= 1.0 && r2 >= 0.22) {
        grid.set(x, 12, z, r2 > 0.65 ? BONE_PALETTE[2] : BONE_PALETTE[0], 'endgrain');
      }
    }
  }

  // Small dark tendon seam adjacent to the bone disc
  for (let z = 8; z <= 13; z += 1) {
    const seamX = 16;
    if (grid.isSolid(seamX, 11, z)) {
      grid.set(seamX, 11, z, MARBLE_PALETTE[3], 'glaze');
    }
  }

  // Ensure clean single component & exact y=0 grounding
  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const fullGrid = constructFlankSteakGrid();
  const useLod1 = Number(ctx.lodLevel) >= 1;
  const activeGrid = useLod1 ? fullGrid.downsample(2) : fullGrid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: MAT_KEYS,
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: MAT_KEYS,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: MAT_KEYS,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Raw Flank Cut',
  packId: 'pack_universal_creature_loot_drops',
  category: 'relic',
  subcategory: 'universal_creature_loot_drop',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  lootMetadata,
};

export const entries = [entry];
export default build;
