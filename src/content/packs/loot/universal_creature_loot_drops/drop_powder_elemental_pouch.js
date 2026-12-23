import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_powder_elemental_pouch';
const ENTRY_NAME = 'Elemental Dust Pouch';
const VS = 0.008;
const MATERIAL_KEYS = Object.freeze(['fabric', 'thatch', 'sand', 'emissive_rune']);

export const lootMetadata = {
  taxonomyTags: [
    'elemental',
    'arcane',
    'undead',
    'insect',
    'alchemy',
  ],
  dropDimension: 'elemental_core',
  tierHint: 'any_tintable',
  tierTintSupported: true,
  cookingCategory: 'seasoning_catalyst',
  forgingCategory: 'powder_flux',
  baseStackMax: 99,
  elementTintChannels: [
    'fabric',
    'sand',
    'emissive_rune',
  ],
};

const FABRIC_DEEP = 0x4f3524;
const FABRIC_MID = 0x6e4b34;
const FABRIC_WARM = 0x8f6447;
const FABRIC_HIGH = 0xb0825e;
const CORD_DARK = 0x8f7446;
const CORD_MID = 0xb5965d;
const CORD_LIGHT = 0xd6ba7c;
const ASH_DARK = 0x3b6e78;
const ASH_MID = 0x5696a3;
const ASH_LIGHT = 0x82c2cf;
const RUNE_DUST = 0x72f7ff;
const RUNE_GLINT = 0xd9feff;

function sculptPouchBelly(grid, cx, cz) {
  for (let y = 0; y <= 18; y++) {
    const t = y / 18.0;
    // Bulging slumped sack belly tapering to tight cinched neck
    let baseR;
    if (t < 0.25) {
      baseR = 7.2 + (t / 0.25) * 1.6;
    } else if (t < 0.68) {
      baseR = 8.8 - ((t - 0.25) / 0.43) * 1.9;
    } else {
      baseR = 6.9 - ((t - 0.68) / 0.32) * 3.1;
    }

    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const dx = x - (cx - 0.9);
        const dz = z - (cz - 0.4);
        const ang = Math.atan2(dz, dx);
        const pleat = t > 0.35 ? Math.sin(ang * 6.0) * 0.42 * t : 0;
        const slumpX = t < 0.45 ? 0.45 * (1.0 - t) : 0;
        const r = Math.hypot(dx - slumpX, dz);
        if (r <= baseR + pleat) {
          const isFold = pleat < -0.16;
          const isTopSide = t > 0.4 && dz > 0;
          const col = y <= 1 || isFold ? FABRIC_DEEP : isTopSide && r >= baseR - 1.2 ? FABRIC_HIGH : t > 0.5 ? FABRIC_WARM : FABRIC_MID;
          grid.set(x, y, z, col, 'fabric');
        }
      }
    }
  }
}

function sculptRuffledCollar(grid, cx, cz) {
  for (let y = 18; y <= 25; y++) {
    const t = (y - 18) / 7.0;
    const outerR = 3.9 + t * 2.9;
    const innerR = Math.max(0.0, 1.4 + t * 3.1);
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const dx = x - (cx - 0.9);
        const dz = z - (cz - 0.4);
        const ang = Math.atan2(dz, dx);
        const ruffle = Math.sin(ang * 6.0 + t * 0.8) * (0.4 + 0.55 * t);
        const r = Math.hypot(dx, dz);
        if (r >= innerR + ruffle * 0.4 && r <= outerR + ruffle) {
          const isEdge = r >= outerR + ruffle - 0.85 || y === 25;
          grid.set(x, y, z, isEdge ? FABRIC_HIGH : y <= 19 ? FABRIC_DEEP : FABRIC_WARM, 'fabric');
        }
      }
    }
  }

  // Fill a tiny glowing dust heap peek visible inside the open neck
  for (let y = 18; y <= 20; y++) {
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const r = Math.hypot(x - (cx - 0.9), z - (cz - 0.4));
        if (r <= 2.3 - (y - 18) * 0.65) {
          grid.set(x, y, z, y === 20 ? RUNE_DUST : ASH_LIGHT, y === 20 ? 'emissive_rune' : 'sand');
        }
      }
    }
  }
}

function tieDrawstringCord(grid, cx, cz) {
  const neckY = 17;
  for (let y = neckY; y <= neckY + 1; y++) {
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const dx = x - (cx - 0.9);
        const dz = z - (cz - 0.4);
        const r = Math.hypot(dx, dz);
        if (r >= 3.3 && r <= 5.0) {
          const twist = (Math.round(Math.atan2(dz, dx) * 4) + y) % 2 === 0;
          grid.set(x, y, z, twist ? CORD_LIGHT : CORD_MID, 'thatch');
        }
      }
    }
  }

  // Front knot and two hanging cord tails
  const knotX = Math.round(cx - 0.9);
  const knotZ = Math.round(cz + 4.3);
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = 0; dy <= 1; dy++) {
      if (grid.inBounds(knotX + dx, neckY + dy, knotZ)) {
        grid.set(knotX + dx, neckY + dy, knotZ, dy === 1 ? CORD_LIGHT : CORD_DARK, 'thatch');
      }
    }
  }

  // Left and right dangling cord tails hugging the pouch belly down toward y=5
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 10; i++) {
      const t = i / 10.0;
      const y = Math.round(neckY - i);
      const x = Math.round(knotX + side * (1.2 + Math.sin(t * 2.2) * 1.4));
      const z = Math.round(knotZ + 1.2 + Math.sin(t * Math.PI) * 2.3);
      if (grid.inBounds(x, y, z)) {
        grid.set(x, y, z, i % 3 === 0 ? CORD_DARK : CORD_MID, 'thatch');
      }
      if (i < 10 && grid.inBounds(x, y, z - 1)) {
        grid.set(x, y, z - 1, CORD_DARK, 'thatch');
      }
    }
  }
}

function spillAshMound(grid, cx, cz) {
  const moundX = cx + 5.8;
  const moundZ = cz + 3.2;

  for (let y = 0; y <= 5; y++) {
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const dx = (x - moundX) / 5.4;
        const dz = (z - moundZ) / 4.8;
        const r = Math.hypot(dx, dz);
        const coneH = 4.9 * Math.max(0, 1.0 - r * r * 0.92);
        if (r <= 1.05 && y <= coneH) {
          const isSpark = (x * 7 + y * 13 + z * 11) % 11 === 0 && y >= coneH - 1.1;
          if (isSpark) {
            grid.set(x, y, z, y >= 3 ? RUNE_GLINT : RUNE_DUST, 'emissive_rune');
          } else {
            const col = y === 0 ? ASH_DARK : y >= coneH - 1.0 ? ASH_LIGHT : ASH_MID;
            grid.set(x, y, z, col, 'sand');
          }
        }
      }
    }
  }

  // Thin bridge of spilled ash connecting directly out of the lower pouch seam
  for (let s = 0; s <= 6; s++) {
    const gx = Math.round(cx + 2.0 + s * 0.7);
    const gz = Math.round(cz + 1.2 + s * 0.35);
    if (grid.inBounds(gx, 0, gz)) grid.set(gx, 0, gz, ASH_MID, 'sand');
    if (grid.inBounds(gx, 1, gz) && s <= 3) grid.set(gx, 1, gz, ASH_LIGHT, 'sand');
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(28, 28, 28, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const cx = 12.5;
  const cz = 12.5;

  sculptPouchBelly(grid, cx, cz);
  sculptRuffledCollar(grid, cx, cz);
  tieDrawstringCord(grid, cx, cz);
  spillAshMound(grid, cx, cz);

  const lodLevel = ctx.lodLevel ?? 0;
  const activeGrid = lodLevel >= 1 ? grid.downsample(2) : grid;
  const materialKeys = [...MATERIAL_KEYS];
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = -(activeGrid.dimX * activeGrid.voxelSizeMeters) * 0.5;
  activeGrid.originY = 0;
  activeGrid.originZ = -(activeGrid.dimZ * activeGrid.voxelSizeMeters) * 0.5;

  const handle = buildCraftAssetHandle(entryId, activeGrid, { materialKeys, lodLevel: 0 });
  return {
    ...handle,
    grid: activeGrid,
    materialKeys,
    lootMetadata,
    meta: { ...handle.meta, materialKeys, lootMetadata },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: ENTRY_NAME,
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
