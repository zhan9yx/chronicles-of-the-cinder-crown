/**
 * @file src/content/packs/loot/universal_creature_loot_drops/drop_stinger_venom_barb.js
 * Wave-28A universal creature loot drop: curved chitinous scorpion/wyvern stinger barb with venom tip.
 */
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_stinger_venom_barb';
export const name = 'Venomous Stinger Barb';
export const packId = 'pack_universal_creature_loot_drops';
export const category = 'relic';
export const subcategory = 'universal_creature_loot_drop';

const VS = 0.008;
const MATERIAL_KEYS = Object.freeze(['scale', 'glaze', 'emissive_rune']);

export const lootMetadata = {
  taxonomyTags: ['scorpion', 'wasp', 'wyvern', 'arachnid', 'poison'],
  dropDimension: 'hard_trophy',
  tierHint: 'mid_high',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'venom_barb',
  baseStackMax: 50,
  elementTintChannels: ['scale', 'glaze', 'emissive_rune'],
};

const CARAPACE = [
  0x2c2638, // deep violet-obsidian scale
  0x3f3650, // armored plate mid
  0x574c6e, // raised chitin ridge
  0x1d1926, // deep crevice seam
  0x6b5f80, // worn rim highlight
];

const VENOM_GLOW = [
  0x6be046, // bright toxin tip
  0x48b532, // mid emerald venom
  0x8df562, // specular core glow
];

const TOXIN_GLAZE = [
  0x2e6e36, // dark glossy green coating
  0x469c46, // wet venom sheen
  0x70cf5d, // bead glint
];

function lerpHex(a, b, t) {
  const f = t < 0 ? 0 : t > 1 ? 1 : t;
  const r = Math.round(((a >>> 16) & 0xff) * (1 - f) + ((b >>> 16) & 0xff) * f);
  const g = Math.round(((a >>> 8) & 0xff) * (1 - f) + ((b >>> 8) & 0xff) * f);
  const bl = Math.round((a & 0xff) * (1 - f) + (b & 0xff) * f);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

function buildStingerGrid() {
  const grid = new VoxelCraftGrid(38, 22, 24, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // 1. Swollen telson venom bulb base with segmented carapace plates
  const bulbX = 10.5;
  const bulbY = 6.2;
  const bulbZ = 12.0;
  for (let y = 0; y <= 14; y += 1) {
    for (let z = 4; z <= 20; z += 1) {
      for (let x = 2; x <= 19; x += 1) {
        const dx = (x - bulbX) / 8.0;
        const dy = (y - bulbY) / 6.2;
        const dz = (z - bulbZ) / 6.6;
        const d = Math.hypot(dx, dy, dz);
        if (d > 1.0) continue;

        // Collar seam segments on the bulb
        const segWave = Math.sin(x * 1.15);
        const plateBorder = Math.abs(segWave) < 0.22;
        const isDorsalRidge = y > bulbY + 3.2 && Math.abs(z - bulbZ) <= 1.2;
        const isVenomVein = (Math.abs(z - (bulbZ + 3.4)) < 1.0 || Math.abs(z - (bulbZ - 3.4)) < 1.0)
          && x > 7 && x < 16 && y > 4 && y < 10 && d > 0.78;

        let color = lerpHex(CARAPACE[0], CARAPACE[1], (y / 14) * 0.75);
        let mat = 'scale';
        if (isVenomVein) {
          mat = 'emissive_rune';
          color = VENOM_GLOW[1];
        } else if (plateBorder) {
          color = CARAPACE[3];
        } else if (isDorsalRidge) {
          color = CARAPACE[2];
        } else if (x < 4.5 && d > 0.65) {
          color = CARAPACE[4];
        }

        grid.set(x, y, z, color, mat);
      }
    }
  }

  // 2. Curved aculeus stinger spine sweeping up, forward, and tapering to needle barb
  const spineSteps = 110;
  for (let i = 0; i <= spineSteps; i += 1) {
    const t = i / spineSteps;
    const sx = 15.0 + t * 20.5;
    const sy = 6.8 + Math.sin(t * Math.PI * 0.84) * 11.4 + t * 2.4;
    const sz = 12.0 + Math.sin(t * Math.PI * 1.15) * 1.8;

    const rMain = Math.max(0.48, 3.85 * Math.pow(1 - t * 0.90, 1.08));
    const lim = Math.ceil(rMain + 1.5);

    for (let dy = -lim; dy <= lim; dy += 0.5) {
      for (let dz = -lim; dz <= lim; dz += 0.5) {
        const dist = Math.hypot(dy, dz);
        if (dist > rMain) continue;
        const gx = Math.round(sx);
        const gy = Math.round(sy + dy);
        const gz = Math.round(sz + dz);
        if (!grid.inBounds(gx, gy, gz)) continue;

        let color;
        let mat = 'scale';
        if (t > 0.78) {
          mat = 'emissive_rune';
          color = lerpHex(VENOM_GLOW[1], VENOM_GLOW[2], (t - 0.78) / 0.22);
        } else if (t > 0.58) {
          mat = 'glaze';
          color = lerpHex(TOXIN_GLAZE[0], TOXIN_GLAZE[2], (t - 0.58) / 0.22);
        } else {
          const band = Math.sin(t * 20.0) > 0.5;
          color = band ? CARAPACE[2] : lerpHex(CARAPACE[0], CARAPACE[1], t * 1.3);
          if (dy > rMain * 0.55) {
            color = CARAPACE[4];
          }
        }
        grid.set(gx, gy, gz, color, mat);
      }
    }

    // 3. Serrated backward-hooked side notches / barbs along lower and lateral edge
    if (t >= 0.28 && t <= 0.76 && (i === 34 || i === 50 || i === 66 || i === 80)) {
      const bx = Math.round(sx);
      const by = Math.round(sy - rMain + 0.2);
      const bz = Math.round(sz);
      const toothMat = t > 0.55 ? 'glaze' : 'scale';
      const toothCol = t > 0.55 ? TOXIN_GLAZE[1] : CARAPACE[4];
      grid.set(bx, by - 1, bz, toothCol, toothMat);
      grid.set(bx - 1, by - 1, bz, toothCol, toothMat);
      grid.set(bx - 1, by - 2, bz, t > 0.55 ? VENOM_GLOW[0] : CARAPACE[2], t > 0.55 ? 'emissive_rune' : 'scale');
    }
  }

  // 4. Connected glistening venom bead clinging beneath the distal tip
  grid.set(32, 13, 12, TOXIN_GLAZE[1], 'glaze');
  grid.set(32, 12, 12, VENOM_GLOW[0], 'emissive_rune');

  grid.pruneFloatingVoxels();

  // Shift so minY === 0
  let yLow = grid.dimY;
  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        if (grid.isSolid(x, y, z)) {
          yLow = y;
          break;
        }
      }
      if (yLow < grid.dimY) break;
    }
    if (yLow < grid.dimY) break;
  }

  if (yLow > 0 && yLow < grid.dimY) {
    const out = new VoxelCraftGrid(grid.dimX, grid.dimY, grid.dimZ, {
      voxelSizeMeters: VS,
      materialKeys: [...MATERIAL_KEYS],
    });
    const sy = grid.dimX * grid.dimZ;
    for (let y = yLow; y < grid.dimY; y += 1) {
      for (let i = 0; i < sy; i += 1) {
        out.cells[(y - yLow) * sy + i] = grid.cells[y * sy + i];
      }
    }
    return out;
  }
  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? 0);
  const fullGrid = buildStingerGrid();
  const activeGrid = lodLevel >= 1 ? fullGrid.downsample(2) : fullGrid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: [...MATERIAL_KEYS],
    lodLevel: 0,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: [...MATERIAL_KEYS],
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: [...MATERIAL_KEYS],
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name,
  packId,
  category,
  subcategory,
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  lootMetadata,
};

export const entries = [entry];
export default build;
