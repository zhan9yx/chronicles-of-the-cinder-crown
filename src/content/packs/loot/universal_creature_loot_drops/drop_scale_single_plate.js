import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_scale_single_plate';
const VS = 0.008;
const MATERIAL_KEYS = ['scale', 'glaze', 'metal'];

export const lootMetadata = {
  taxonomyTags: [
    'reptile',
    'drake',
    'dragon',
    'fish',
    'aquatic',
  ],
  dropDimension: 'hide_pelt_scale',
  tierHint: 'any_tintable',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'scale_plate',
  baseStackMax: 99,
  elementTintChannels: [
    'scale',
    'glaze',
  ],
};

const SCALE_BODY = [
  0x1d4347,
  0x24565b,
  0x2d6c71,
  0x378388,
  0x44989d,
  0x57adb2,
];

const GLAZE_CREST = [
  0x48a8ad,
  0x5ec0c4,
  0x79d3d6,
  0x9ae4e5,
  0xbbf0ef,
];

const TRIM_METAL = [
  0x7e8f96,
  0x98aab1,
  0xb4c4ca,
  0xcfdbe0,
];

function lerpIdx(palette, t) {
  const k = Math.max(0, Math.min(0.9999, t));
  return palette[Math.floor(k * palette.length)];
}

function sculptSingleScalePlate() {
  const dimX = 30;
  const dimY = 18;
  const dimZ = 35;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 14.5;
  // Base attachment edge sits near z = 3; pointed diamond tip rises toward z = 32
  const zMin = 2;
  const zMax = 32;

  for (let z = zMin; z <= zMax; z += 1) {
    const u = (z - zMin) / (zMax - zMin); // 0 = thick root, 1 = pointed tip

    // Broad curved diamond-teardrop width profile
    let halfW;
    if (u < 0.34) {
      halfW = 7.2 + Math.sin((u / 0.34) * Math.PI * 0.5) * 6.0;
    } else {
      halfW = 13.2 * Math.pow(1 - (u - 0.34) / 0.66, 0.82);
    }

    // Scalloped serrated outer edge undulations
    const scallop = Math.sin(u * Math.PI * 7) * 0.55;
    const effectiveHalfW = Math.max(0.8, halfW + scallop * (1 - u * 0.5));

    // Scale rests angled upward on edge from y = 0 at the base to ~13 at the tip
    const tiltY = Math.round(1.0 + u * 11.4);

    for (let x = 0; x < dimX; x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      if (adx > effectiveHalfW) continue;

      const v = adx / Math.max(0.5, effectiveHalfW); // 0 = central keel, 1 = outer rim

      // Transverse arch curvature (cupped concave underside)
      const archDrop = v * v * 2.9;

      // Prominent central dorsal keel spine
      const keelHeight = v < 0.24 ? (1 - v / 0.24) * (2.6 - u * 0.8) : 0;

      // Sweeping low-frequency chevron ridge striations across the plate wings
      const chevronPhase = ((u * 4.6 - v * 1.9) + 10) % 1;
      const hasRidge = chevronPhase > 0.68 && v > 0.22 && v < 0.92 && u > 0.14 && u < 0.92;
      const ridgeLift = hasRidge ? 1 : 0;

      // Thick chamfered root tapering smoothly to a sleek tip
      const thickness = Math.max(2, Math.round((1 - u * 0.55) * 3.2 + (v < 0.22 ? 1.0 : 0)));

      const topY = Math.min(dimY - 1, Math.round(tiltY - archDrop + keelHeight + ridgeLift));
      const botY = Math.max(0, Math.round(tiltY - archDrop - thickness + 1));

      for (let y = botY; y <= topY; y += 1) {
        const isKeelTop = v < 0.18 && y === topY;
        const isRootTrim = u < 0.11 && (y === topY || v > 0.72);
        const isRimHighlight = v > 0.88 && y === topY;

        if (isRootTrim || (u > 0.9 && v < 0.35 && y === topY)) {
          grid.set(x, y, z, lerpIdx(TRIM_METAL, 0.3 + u * 0.5 + (1 - v) * 0.2), 'metal');
        } else if (isKeelTop || (hasRidge && y === topY) || isRimHighlight) {
          const glT = Math.max(0, Math.min(1, 0.25 + u * 0.55 + (1 - v) * 0.25));
          grid.set(x, y, z, lerpIdx(GLAZE_CREST, glT), 'glaze');
        } else {
          const bodyDepth = (y - botY) / Math.max(1, topY - botY);
          const scT = Math.max(0, Math.min(1, 0.15 + bodyDepth * 0.45 + u * 0.32 - v * 0.16));
          grid.set(x, y, z, lerpIdx(SCALE_BODY, scT), 'scale');
        }
      }
    }
  }

  // Sculpted basal anchor lip resting cleanly along y = 0 so the angled plate looks planted
  for (let x = 8; x <= 21; x += 1) {
    for (let z = 3; z <= 8; z += 1) {
      if (grid.isSolid(x, 1, z) || grid.isSolid(x, 2, z)) {
        const u = (z - 3) / 5;
        const isEdge = x === 8 || x === 21 || z === 3;
        grid.set(x, 0, z, isEdge ? TRIM_METAL[1] : lerpIdx(SCALE_BODY, 0.12 + u * 0.2), isEdge ? 'metal' : 'scale');
        if (!grid.isSolid(x, 1, z) && grid.isSolid(x, 2, z)) {
          grid.set(x, 1, z, lerpIdx(SCALE_BODY, 0.2), 'scale');
        }
      }
    }
  }

  // Raised metallic boss bead at the base of the central keel spine
  grid.set(14, 3, 4, TRIM_METAL[3], 'metal');
  grid.set(15, 3, 4, TRIM_METAL[2], 'metal');
  grid.set(14, 4, 5, GLAZE_CREST[4], 'glaze');
  grid.set(15, 4, 5, GLAZE_CREST[3], 'glaze');

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx.lodLevel) || 0;
  const grid = sculptSingleScalePlate();
  const activeGrid = lodLevel >= 1 ? grid.downsample(2) : grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: MATERIAL_KEYS,
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: MATERIAL_KEYS,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: MATERIAL_KEYS,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Single Scale Plate',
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
