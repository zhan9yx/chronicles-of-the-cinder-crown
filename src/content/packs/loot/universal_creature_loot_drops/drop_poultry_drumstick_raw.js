import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_poultry_drumstick_raw';
export const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: ['avian', 'bird', 'poultry', 'edible'],
  dropDimension: 'raw_culinary',
  tierHint: 'low',
  tierTintSupported: true,
  cookingCategory: 'raw_poultry',
  forgingCategory: null,
  baseStackMax: 99,
  elementTintChannels: [],
};

const MATS = ['plaster', 'endgrain', 'glaze'];

const SKIN_TONES = [0xf2cbb0, 0xebc0a4, 0xe2b395, 0xd8a285, 0xf7dac3];
const SKIN_DIMPLE = [0xd49a7e, 0xe7b698];
const TENDON_PINK = [0xd99696, 0xc77d81, 0xe8b6b2];
const BONE_SHADE = [0xf4efe4, 0xe7decc, 0xd6cab3, 0xbc9a84];
const MOIST_GLOSS = [0xf9e5d5, 0xe3a8a0, 0xd38882];

function dimpleHash(a, b, c) {
  let k = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791);
  k = Math.imul(k ^ (k >>> 13), 2246822519) >>> 0;
  return (k & 0xff) / 255;
}

function sculptDrumstickGrid() {
  // 0.008m voxel => 30 x 18 x 22 voxels ~ 0.24 x 0.144 x 0.176m
  const gx = 32;
  const gy = 19;
  const gz = 24;
  const grid = new VoxelCraftGrid(gx, gy, gz, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  // 1) Plump fleshy drumstick bulb resting cleanly on y = 0 on the -X side,
  //    tapering diagonally toward the tendon collar.
  const meatSpine = [
    { x: 5.5, y: 5.4, z: 10.5, rx: 5.2, ry: 6.2, rz: 7.4 },
    { x: 10.0, y: 5.8, z: 11.4, rx: 5.8, ry: 6.8, rz: 8.2 },
    { x: 14.8, y: 6.2, z: 12.2, rx: 4.8, ry: 5.4, rz: 6.2 },
    { x: 18.4, y: 7.0, z: 12.8, rx: 2.9, ry: 3.1, rz: 3.4 },
    { x: 20.6, y: 7.6, z: 13.1, rx: 1.9, ry: 2.0, rz: 2.1 },
  ];

  grid.sculptTaperedSpine(meatSpine, {
    matKey: 'plaster',
    stepsPerSeg: 14,
    colorFn: (x, y, z, t) => {
      const h = dimpleHash(x, y, z);
      // Dimpled goosebump pattern on plump skin
      const gridDot = ((x + z) % 3 === 0) && (y % 2 === 0);
      if (t > 0.84) {
        return TENDON_PINK[Math.floor(h * TENDON_PINK.length)];
      }
      if (gridDot && h > 0.55) {
        return SKIN_DIMPLE[Math.floor(h * SKIN_DIMPLE.length)];
      }
      if (y >= 10 && h > 0.72) {
        return SKIN_TONES[4];
      }
      if (y <= 3) {
        return SKIN_TONES[3];
      }
      return SKIN_TONES[Math.floor(h * 3)];
    },
  });

  // Expose raw reddish-pink meat cut cap on the thick rump end
  for (let z = 6; z <= 16; z += 1) {
    for (let y = 2; y <= 10; y += 1) {
      for (let x = 1; x <= 6; x += 1) {
        if (grid.isSolid(x, y, z) && !grid.isSolid(x - 1, y, z)) {
          const h = dimpleHash(x, y, z);
          grid.set(x, y, z, h > 0.65 ? MOIST_GLOSS[1] : MOIST_GLOSS[2], 'glaze');
        }
      }
    }
  }

  // Subtle moist sheen patches along upper skin ridge
  for (let x = 7; x <= 16; x += 1) {
    for (let z = 8; z <= 15; z += 1) {
      for (let y = 11; y >= 7; y -= 1) {
        if (grid.isSolid(x, y, z)) {
          if (dimpleHash(x + 2, y, z + 5) > 0.74) {
            grid.set(x, y, z, MOIST_GLOSS[0], 'glaze');
          }
          break;
        }
      }
    }
  }

  // Faint tendon collar ring wrapping around the narrow ankle neck
  for (let deg = 0; deg < 360; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const cy = Math.round(7.8 + Math.sin(rad) * 2.15);
    const cz = Math.round(13.1 + Math.cos(rad) * 2.15);
    const col = TENDON_PINK[deg % 16 === 0 ? 0 : 1];
    grid.set(20, cy, cz, col, 'glaze');
    grid.set(21, cy, cz, BONE_SHADE[3], 'endgrain');
  }

  // Slender straight bone shaft extending outward and slightly up
  const shaftPts = [
    { x: 20.5, y: 7.8, z: 13.1, rx: 1.5, ry: 1.4, rz: 1.45 },
    { x: 24.5, y: 8.6, z: 13.6, rx: 1.35, ry: 1.25, rz: 1.3 },
    { x: 27.6, y: 9.2, z: 13.9, rx: 1.5, ry: 1.4, rz: 1.45 },
  ];
  grid.sculptTaperedSpine(shaftPts, {
    matKey: 'endgrain',
    stepsPerSeg: 10,
    colorFn: (x, y, z) => {
      const h = dimpleHash(x, y, z);
      return h > 0.5 ? BONE_SHADE[0] : h > 0.2 ? BONE_SHADE[1] : BONE_SHADE[2];
    },
  });

  // Flared twin-condyle knuckle bone tip
  grid.ellipsoid(28.4, 9.6, 12.6, 2.0, 1.9, 1.8, (x, y, z) => (
    dimpleHash(x, y, z) > 0.45 ? BONE_SHADE[0] : BONE_SHADE[2]
  ), 'endgrain');
  grid.ellipsoid(28.4, 9.6, 15.2, 2.0, 1.9, 1.8, (x, y, z) => (
    dimpleHash(x, y, z) > 0.45 ? BONE_SHADE[0] : BONE_SHADE[1]
  ), 'endgrain');
  grid.set(29, 9, 14, BONE_SHADE[3], 'endgrain');

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const highGrid = sculptDrumstickGrid();
  const activeGrid = Number(ctx.lodLevel) >= 1 ? highGrid.downsample(2) : highGrid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: MATS,
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: MATS,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: MATS,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Raw Poultry Drumstick',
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
