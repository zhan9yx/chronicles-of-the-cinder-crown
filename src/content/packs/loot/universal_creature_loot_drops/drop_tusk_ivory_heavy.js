/**
 * @file src/content/packs/loot/universal_creature_loot_drops/drop_tusk_ivory_heavy.js
 * Wave-28A universal creature loot drop: heavy sweeping curved ivory tusk.
 */
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_tusk_ivory_heavy';
export const name = 'Heavy Ivory Tusk';
export const packId = 'pack_universal_creature_loot_drops';
export const category = 'relic';
export const subcategory = 'universal_creature_loot_drop';

const VS = 0.012;
const MATERIAL_KEYS = Object.freeze(['plaster', 'endgrain', 'brass']);

export const lootMetadata = {
  taxonomyTags: ['apex', 'boar', 'mammoth', 'beast'],
  dropDimension: 'hard_trophy',
  tierHint: 'high_apex',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'tusk_heavy',
  baseStackMax: 20,
  elementTintChannels: [],
};

const IVORY_PALETTE = [
  0xede3cc,
  0xe4d7ba,
  0xd8c8a6,
  0xc9b690,
  0xb8a178,
  0xa48c63,
  0x8e7650,
  0xf5eedb,
];

const PULP_PALETTE = [
  0x7a5c42,
  0x654a34,
  0x523a27,
  0x8f7154,
];

const BRASS_PALETTE = [
  0xc89d4c,
  0xb08438,
  0x916a28,
  0xdcb565,
  0x6c5938,
  0x5d7263,
];

function mixColor(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const ar = (a >>> 16) & 0xff;
  const ag = (a >>> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >>> 16) & 0xff;
  const bg = (b >>> 8) & 0xff;
  const bb = b & 0xff;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

function hashCell(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function tuskCenterline(t) {
  // Sweeping mammoth/boar tusk arc lying on its outer curve
  const x = 3.2 + t * 29.5 + Math.sin(t * Math.PI) * 1.4;
  const arcY = 4.6 + (1 - Math.sin(t * Math.PI * 0.92)) * 2.2 + Math.pow(t, 2.3) * 11.4;
  const sweepZ = 6.2 + Math.sin(t * Math.PI * 0.85) * 4.8 + Math.pow(t, 1.8) * 1.8;
  return [x, arcY, sweepZ];
}

function normalize3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function buildGrid() {
  const dimX = 38;
  const dimY = 24;
  const dimZ = 20;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const samples = 140;
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const p = tuskCenterline(t);
    const pNext = tuskCenterline(Math.min(1, t + 0.01));
    const pPrev = tuskCenterline(Math.max(0, t - 0.01));
    const tangent = normalize3([pNext[0] - pPrev[0], pNext[1] - pPrev[1], pNext[2] - pPrev[2]]);
    const upRef = Math.abs(tangent[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
    const side = normalize3(cross3(tangent, upRef));
    const normal = normalize3(cross3(side, tangent));

    // Taper smoothly from heavy root to chisel-sharp point
    const baseRadius = 4.65 * Math.pow(1 - t * 0.82, 0.78);
    // Subtle annular growth ring grooves along middle and root
    const ringWave = t > 0.06 && t < 0.82 ? Math.sin(t * 58.0) : 0;
    const ringGroove = ringWave < -0.58 ? -0.34 : ringWave > 0.72 ? 0.14 : 0;
    const isBandZone = t >= 0.095 && t <= 0.215;
    const bandFlare = isBandZone ? 0.56 : 0;

    const localR = Math.max(0.65, baseRadius + ringGroove + bandFlare);
    const maxStep = Math.ceil(localR + 1.5);

    for (let u = -maxStep; u <= maxStep; u += 0.5) {
      for (let v = -maxStep; v <= maxStep; v += 0.5) {
        const angle = Math.atan2(v, u);
        // Slightly oval tusk cross-section + chisel flatten near tip
        const ovalScale = 1.0 - 0.12 * Math.cos(2 * angle);
        const fluteMod = isBandZone ? 0.22 * Math.cos(angle * 10) : 0;
        // Underside wear facet creating chisel tip at distal end
        const chiselFlatten = t > 0.78 && v < -0.2 ? 0.68 : 1.0;
        const rEff = (localR + fluteMod) * ovalScale * chiselFlatten;
        const dist = Math.hypot(u, v);
        if (dist > rEff) continue;

        const wx = Math.round(p[0] + side[0] * u + normal[0] * v);
        const wy = Math.round(p[1] + side[1] * u + normal[1] * v);
        const wz = Math.round(p[2] + side[2] * u + normal[2] * v);
        if (!grid.inBounds(wx, wy, wz)) continue;

        // Hollow dentin pulp cavity at proximal cut face
        if (t < 0.065 && dist < baseRadius * (0.58 - t * 4.5)) {
          continue;
        }

        const radialRatio = dist / Math.max(0.01, rEff);
        const n = hashCell(wx, wy, wz);

        let colorHex;
        let matKey = 'plaster';

        if (isBandZone && radialRatio > 0.72) {
          matKey = 'brass';
          const isRim = t < 0.115 || t > 0.195;
          const fluteShade = Math.cos(angle * 10);
          if (isRim) {
            colorHex = mixColor(BRASS_PALETTE[3], BRASS_PALETTE[0], radialRatio * 0.4 + n * 0.2);
          } else if (fluteShade < -0.45) {
            colorHex = n > 0.8 ? BRASS_PALETTE[5] : BRASS_PALETTE[4];
          } else {
            colorHex = mixColor(BRASS_PALETTE[1], BRASS_PALETTE[0], 0.5 + fluteShade * 0.35);
          }
          // Subtle studs along center of brass collar
          if (t > 0.145 && t < 0.165 && Math.abs(Math.sin(angle * 4)) < 0.18 && radialRatio > 0.88) {
            colorHex = BRASS_PALETTE[3];
          }
        } else if (t < 0.07) {
          matKey = 'endgrain';
          if (radialRatio < 0.76) {
            colorHex = mixColor(PULP_PALETTE[2], PULP_PALETTE[0], radialRatio + n * 0.18);
          } else {
            colorHex = mixColor(PULP_PALETTE[3], IVORY_PALETTE[4], (radialRatio - 0.76) * 3.5);
          }
        } else {
          matKey = 'plaster';
          const grain = Math.sin(angle * 14 + t * 5) * 0.08;
          const tipLight = Math.pow(t, 1.35);
          const baseColor = mixColor(IVORY_PALETTE[4], IVORY_PALETTE[7], Math.min(1, 0.25 + tipLight * 0.72 + grain));
          if (ringWave < -0.55) {
            colorHex = mixColor(IVORY_PALETTE[6], IVORY_PALETTE[4], n * 0.35);
          } else if (t > 0.80 && v < 0) {
            // Honed chisel bevel facet near the tip
            colorHex = mixColor(IVORY_PALETTE[3], IVORY_PALETTE[7], 0.7 + n * 0.2);
          } else if (radialRatio < 0.9) {
            colorHex = mixColor(baseColor, IVORY_PALETTE[1], n * 0.28);
          } else {
            colorHex = mixColor(baseColor, IVORY_PALETTE[2], n * 0.3);
          }
        }

        grid.set(wx, wy, wz, colorHex, matKey);
      }
    }
  }

  // Add subtle carved brass base cradle lip so tusk sits securely on the ground
  for (let x = 6; x <= 11; x += 1) {
    for (let z = 3; z <= 10; z += 1) {
      if (grid.isSolid(x, 1, z) || grid.isSolid(x, 2, z)) {
        const shade = ((x + z) % 2 === 0) ? BRASS_PALETTE[2] : BRASS_PALETTE[1];
        grid.set(x, 0, z, shade, 'brass');
      }
    }
  }

  grid.pruneFloatingVoxels();

  // Shift down so lowest solid voxel sits cleanly at y = 0
  let minY = grid.dimY;
  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        if (grid.isSolid(x, y, z)) {
          minY = y;
          break;
        }
      }
      if (minY < grid.dimY) break;
    }
    if (minY < grid.dimY) break;
  }

  if (minY > 0 && minY < grid.dimY) {
    const shifted = new VoxelCraftGrid(grid.dimX, grid.dimY, grid.dimZ, {
      voxelSizeMeters: VS,
      materialKeys: [...MATERIAL_KEYS],
    });
    const strideY = grid.dimX * grid.dimZ;
    for (let y = minY; y < grid.dimY; y += 1) {
      const srcOff = y * strideY;
      const dstOff = (y - minY) * strideY;
      for (let i = 0; i < strideY; i += 1) {
        shifted.cells[dstOff + i] = grid.cells[srcOff + i];
      }
    }
    return shifted;
  }

  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? 0);
  const fullGrid = buildGrid();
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
