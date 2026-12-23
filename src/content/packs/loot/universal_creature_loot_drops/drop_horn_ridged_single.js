/**
 * @file src/content/packs/loot/universal_creature_loot_drops/drop_horn_ridged_single.js
 * Wave-28A universal creature loot drop: spiraled annular-ridged beast/drake horn.
 */
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_horn_ridged_single';
export const name = 'Ridged Spiral Horn';
export const packId = 'pack_universal_creature_loot_drops';
export const category = 'relic';
export const subcategory = 'universal_creature_loot_drop';

const VS = 0.01;
const MATERIAL_KEYS = Object.freeze(['stone', 'endgrain', 'plaster']);

export const lootMetadata = {
  taxonomyTags: ['stag', 'boar', 'drake', 'bull', 'demon'],
  dropDimension: 'hard_trophy',
  tierHint: 'any_tintable',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'horn_handle',
  baseStackMax: 99,
  elementTintChannels: ['stone'],
};

const HORN_SHADES = [
  0x524c48, // mid charcoal-taupe
  0x3d3835, // deep valley crease
  0x6b635c, // ridge crest
  0x847a70, // weathered highlight
  0x2c2826, // polished dark tip
];

const BONE_BASE_SHADES = [
  0xd6cbb6,
  0xbfb19a,
  0xa4967f,
  0xe4dac6,
];

const MARROW_SHADES = [
  0x6e4e3d,
  0x583d2f,
  0x846450,
];

function lerpRGB(hexA, hexB, alpha) {
  const k = Math.max(0, Math.min(1, alpha));
  const r = Math.round(((hexA >> 16) & 255) * (1 - k) + ((hexB >> 16) & 255) * k);
  const g = Math.round(((hexA >> 8) & 255) * (1 - k) + ((hexB >> 8) & 255) * k);
  const b = Math.round((hexA & 255) * (1 - k) + (hexB & 255) * k);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function helicalAxis(s) {
  // Dramatic rising helical curl matching beast/drake single horn
  const x = 4.5 + s * 27.5 + Math.sin(s * Math.PI * 1.1) * 1.8;
  const y = 5.4 + Math.sin(s * Math.PI * 0.65) * 6.2 + Math.pow(s, 1.9) * 11.8;
  const z = 9.8 + Math.sin(s * Math.PI * 1.7) * 5.2;
  return [x, y, z];
}

function buildHornGrid() {
  const grid = new VoxelCraftGrid(38, 26, 22, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const slices = 130;
  for (let i = 0; i <= slices; i += 1) {
    const s = i / slices;
    const ctr = helicalAxis(s);
    const fwd = helicalAxis(Math.min(1, s + 0.012));
    const bwd = helicalAxis(Math.max(0, s - 0.012));
    let tx = fwd[0] - bwd[0];
    let ty = fwd[1] - bwd[1];
    let tz = fwd[2] - bwd[2];
    const tlen = Math.hypot(tx, ty, tz) || 1;
    tx /= tlen;
    ty /= tlen;
    tz /= tlen;

    // Orthonormal basis for ring slice
    let ux = -tz;
    let uy = 0;
    let uz = tx;
    const ulen = Math.hypot(ux, uy, uz) || 1;
    ux /= ulen;
    uz /= ulen;
    const vx = ty * uz - tz * uy;
    const vy = tz * ux - tx * uz;
    const vz = tx * uy - ty * ux;

    const isBoneFlare = s < 0.14;
    const twistPhase = s * 14.5;
    // Spiraled annular sawtooth ridge profile
    const ringCount = 14.0;
    const rawPhase = (s * ringCount) % 1;
    const sawTooth = rawPhase < 0.72 ? rawPhase / 0.72 : (1.0 - rawPhase) / 0.28;
    const ridgeAmp = isBoneFlare ? 0.18 : (1.0 - s * 0.72) * 0.78;
    const baseR = 4.9 * Math.pow(1 - s * 0.85, 0.76);
    const flareExtra = isBoneFlare ? (1.0 - s / 0.14) * 1.45 : 0;
    const sliceR = Math.max(0.58, baseR + flareExtra + (sawTooth - 0.45) * ridgeAmp);

    const bound = Math.ceil(sliceR + 1.5);
    const ringSteps = Math.max(24, Math.ceil(sliceR * 12));
    for (let rIdx = 0; rIdx <= Math.ceil(sliceR * 2); rIdx += 1) {
      const radialFrac = rIdx / Math.max(1, Math.ceil(sliceR * 2));
      const rVal = radialFrac * sliceR;
      const aCount = rVal < 0.8 ? 1 : ringSteps;
      for (let aIdx = 0; aIdx < aCount; aIdx += 1) {
        const theta = (aIdx / aCount) * Math.PI * 2;
        // Helical keel torsion along the horn body
        const lobeMod = isBoneFlare
          ? 1.0 + 0.14 * Math.cos(theta * 7 + s * 6)
          : 1.0 + 0.11 * Math.cos(theta * 3 - twistPhase);
        const rr = rVal * lobeMod;
        const offU = Math.cos(theta) * rr;
        const offV = Math.sin(theta) * rr;

        const gx = Math.round(ctr[0] + ux * offU + vx * offV);
        const gy = Math.round(ctr[1] + uy * offU + vy * offV);
        const gz = Math.round(ctr[2] + uz * offU + vz * offV);
        if (!grid.inBounds(gx, gy, gz)) continue;

        let colorHex;
        let matKey = 'stone';

        if (s < 0.04 && radialFrac < 0.72) {
          matKey = 'endgrain';
          colorHex = lerpRGB(MARROW_SHADES[1], MARROW_SHADES[2], radialFrac + ((gx ^ gy) & 3) * 0.08);
        } else if (isBoneFlare) {
          matKey = 'plaster';
          const burr = Math.cos(theta * 7 + s * 8);
          colorHex = lerpRGB(BONE_BASE_SHADES[2], BONE_BASE_SHADES[3], 0.4 + burr * 0.35 - s * 1.2);
        } else {
          matKey = 'stone';
          const inValley = rawPhase < 0.18 || rawPhase > 0.90;
          const onCrest = rawPhase > 0.58 && rawPhase < 0.82;
          if (s > 0.80) {
            colorHex = lerpRGB(HORN_SHADES[0], HORN_SHADES[4], (s - 0.80) * 4.5);
          } else if (inValley) {
            colorHex = lerpRGB(HORN_SHADES[1], HORN_SHADES[4], 0.35);
          } else if (onCrest) {
            colorHex = lerpRGB(HORN_SHADES[2], HORN_SHADES[3], (1.0 - s) * 0.7);
          } else {
            const stripe = 0.5 + 0.5 * Math.sin(theta * 3 - twistPhase);
            colorHex = lerpRGB(HORN_SHADES[0], HORN_SHADES[2], stripe * 0.5);
          }
        }

        grid.set(gx, gy, gz, colorHex, matKey);
      }
    }
  }

  grid.pruneFloatingVoxels();

  // Seat lowest voxel cleanly at y = 0
  let floorY = grid.dimY;
  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        if (grid.isSolid(x, y, z)) {
          floorY = y;
          break;
        }
      }
      if (floorY < grid.dimY) break;
    }
    if (floorY < grid.dimY) break;
  }

  if (floorY > 0 && floorY < grid.dimY) {
    const settled = new VoxelCraftGrid(grid.dimX, grid.dimY, grid.dimZ, {
      voxelSizeMeters: VS,
      materialKeys: [...MATERIAL_KEYS],
    });
    const plane = grid.dimX * grid.dimZ;
    for (let y = floorY; y < grid.dimY; y += 1) {
      const fromIdx = y * plane;
      const toIdx = (y - floorY) * plane;
      for (let k = 0; k < plane; k += 1) {
        settled.cells[toIdx + k] = grid.cells[fromIdx + k];
      }
    }
    return settled;
  }
  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? 0);
  const fullGrid = buildHornGrid();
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
