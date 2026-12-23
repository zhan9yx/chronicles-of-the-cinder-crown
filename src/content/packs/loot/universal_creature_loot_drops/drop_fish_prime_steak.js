import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_fish_prime_steak';

const VS = 0.01;

export const lootMetadata = {
  taxonomyTags: [
    'fish',
    'aquatic',
    'sea_beast',
    'edible',
  ],
  dropDimension: 'raw_culinary',
  tierHint: 'mid_high',
  tierTintSupported: true,
  cookingCategory: 'prime_fish',
  forgingCategory: null,
  baseStackMax: 50,
  elementTintChannels: [
    'scale',
    'glaze',
  ],
};

function rgbBlend(c1, c2, ratio) {
  const f = Math.max(0, Math.min(1, ratio));
  const r = Math.round(((c1 >> 16) & 0xff) * (1 - f) + ((c2 >> 16) & 0xff) * f);
  const g = Math.round(((c1 >> 8) & 0xff) * (1 - f) + ((c2 >> 8) & 0xff) * f);
  const b = Math.round((c1 & 0xff) * (1 - f) + (c2 & 0xff) * f);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function deterministicCellNoise(ix, iy, iz) {
  const s = Math.sin(ix * 12.9898 + iy * 78.233 + iz * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

function buildSteakVoxelGrid() {
  const materialKeys = ['scale', 'glaze', 'endgrain'];
  const nx = 34;
  const ny = 18;
  const nz = 28;
  const grid = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: VS,
    materialKeys,
  });

  // Thick horseshoe cross-section medallion lying flat on y=0.
  const cx = 16.5;
  const cz = 13.5;
  const rx = 14.5;
  const rz = 11.4;
  const thickness = 11; // 11 * 0.01 = 0.11m base, raised rim/spine to ~0.13m

  // Belly cavity cutout on +Z side forms the classic horseshoe fish steak shape.
  const cavityX = cx;
  const cavityZ = cz + 8.6;
  const cavityRx = 5.4;
  const cavityRz = 6.2;

  for (let x = 0; x < nx; x++) {
    for (let z = 0; z < nz; z++) {
      const ex = (x - cx) / rx;
      const ez = (z - cz) / rz;
      const outerD = Math.sqrt(ex * ex + ez * ez);
      if (outerD > 1.0) continue;

      const qx = (x - cavityX) / cavityRx;
      const qz = (z - cavityZ) / cavityRz;
      const cavD = Math.sqrt(qx * qx + qz * qz);
      if (cavD < 1.0 && z > cz + 3.0) continue;

      // Central vertebra sits dorsal of center
      const vx = x - cx;
      const vz = z - (cz - 2.1);
      const spineDist = Math.sqrt(vx * vx + vz * vz);

      // Gentle pillowed top surface on the muscle lobes
      const rimFalloff = outerD > 0.88 ? (outerD - 0.88) / 0.12 : 0;
      const lobeBump = Math.sin(outerD * Math.PI * 0.92) * 1.1;
      let colHeight = thickness - Math.round(rimFalloff * 2.2) + Math.round(lobeBump * 0.7);
      if (spineDist < 2.9) {
        colHeight = thickness + 1;
      }
      colHeight = Math.max(4, Math.min(ny - 2, colHeight));

      const isOuterSkin = outerD >= 0.86;
      const isBellyWall = cavD < 1.18 && z > cz + 2.5;
      const angle = Math.atan2(ez, ex);

      for (let y = 0; y <= colHeight; y++) {
        const yFrac = y / colHeight;
        const grain = deterministicCellNoise(x, y, z);

        if (isOuterSkin) {
          // Metallic blue-silver pelagic sea-beast skin band around perimeter
          const scalePattern = ((x + y) % 2 === 0 ? 0.18 : 0) + (Math.cos(angle * 18 + y * 1.1) * 0.5 + 0.5) * 0.25;
          const dorsalTone = ez < 0 ? 0x1e3547 : 0x4f7185;
          const highlight = ez < -0.2 ? 0x5c859e : 0xa9c3d1;
          let skinHex = rgbBlend(dorsalTone, highlight, scalePattern + grain * 0.18);
          if (y === colHeight) skinHex = rgbBlend(skinHex, 0xd8e5ec, 0.28);
          else if (y <= 1) skinHex = rgbBlend(skinHex, 0x162735, 0.35);
          grid.set(x, y, z, skinHex, 'scale');
          continue;
        }

        if (spineDist <= 2.9) {
          // Central white vertebra cross-section + marrow ring
          if (spineDist <= 0.95) {
            const marrowCol = grain > 0.4 ? 0x7c3330 : 0x5e2120;
            grid.set(x, y, z, marrowCol, 'endgrain');
          } else if (spineDist <= 2.25) {
            const boneTone = rgbBlend(0xf4efe6, 0xd9cfbe, grain * 0.35 + (1 - yFrac) * 0.2);
            grid.set(x, y, z, boneTone, 'endgrain');
          } else {
            grid.set(x, y, z, rgbBlend(0xbfafa0, 0x99877a, grain * 0.3), 'endgrain');
          }
          continue;
        }

        if (isBellyWall) {
          const membrane = rgbBlend(0xe7ddd6, 0xcab6ae, yFrac * 0.35 + grain * 0.2);
          grid.set(x, y, z, membrane, 'endgrain');
          continue;
        }

        // Prime ruby-coral concentric muscle rings radiating around vertebra
        const ringCoord = spineDist * 1.15 + Math.sin(angle * 4) * 0.65;
        const ringWave = Math.sin(ringCoord * 2.15) * 0.5 + 0.5;
        const marbling = Math.pow(ringWave, 5.2);

        // Darker prime loin near the spine/dorsal, warmer coral toward belly flaps
        const loinMix = Math.max(0, Math.min(1, (spineDist - 3.0) / 11.0));
        let meatHex = rgbBlend(0x9b2e31, 0xc84f48, loinMix * 0.65);
        meatHex = rgbBlend(meatHex, 0xd96e5d, Math.max(0, ez) * 0.45);

        // Concentric creamy-pink connective fat rings
        if (marbling > 0.45) {
          meatHex = rgbBlend(meatHex, 0xf6dcd2, Math.min(1, (marbling - 0.35) * 1.55));
        }

        // Vertical outer side depth shading on cut face
        if (y === 0) {
          meatHex = rgbBlend(meatHex, 0x5c191c, 0.35);
        } else if (y === colHeight && grain > 0.68) {
          meatHex = rgbBlend(meatHex, 0xffece6, 0.22);
        }

        // Subtle side-seam dark bloodline nodules flanking the vertebra horizontally
        if (Math.abs(vz) < 1.3 && Math.abs(vx) > 4.2 && Math.abs(vx) < 9.8) {
          meatHex = rgbBlend(meatHex, 0x611c1e, 0.6);
        }

        grid.set(x, y, z, meatHex, marbling > 0.7 ? 'endgrain' : 'glaze');
      }
    }
  }

  // Slight raised dorsal fin-base ridge along -Z crest for unmistakable fish-steak silhouette
  for (let x = 13; x <= 20; x++) {
    for (let y = 2; y <= 10; y++) {
      const zRidge = 2;
      if (!grid.isSolid(x, y, zRidge) && grid.isSolid(x, y, zRidge + 1)) {
        grid.set(x, y, zRidge, (x + y) % 2 === 0 ? 0x264357 : 0x456b82, 'scale');
      }
    }
  }

  return { grid, materialKeys };
}

export function build(ctx = {}) {
  const level = ctx.lodLevel ?? 0;
  const built = buildSteakVoxelGrid();
  const activeGrid = level >= 1 ? built.grid.downsample(level >= 2 ? 4 : 2) : built.grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originY = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    lodLevel: 0,
    materialKeys: built.materialKeys,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: built.materialKeys,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: built.materialKeys,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Prime Fish Steak',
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
