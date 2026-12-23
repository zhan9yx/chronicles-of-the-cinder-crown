/**
 * @file src/content/packs/loot/universal_creature_loot_drops/drop_claw_talon_curved.js
 * Wave-28A universal creature loot drop: sickle-curved raptor/bear talon with keratin sheath.
 */
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_claw_talon_curved';
export const name = 'Curved Predator Talon';
export const packId = 'pack_universal_creature_loot_drops';
export const category = 'relic';
export const subcategory = 'universal_creature_loot_drop';

const VS = 0.008;
const MATERIAL_KEYS = Object.freeze(['stone', 'plaster', 'glaze']);

export const lootMetadata = {
  taxonomyTags: ['predator', 'avian', 'bear', 'drake'],
  dropDimension: 'hard_trophy',
  tierHint: 'low_mid',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'claw_blade',
  baseStackMax: 99,
  elementTintChannels: ['stone', 'glaze'],
};

const SHEATH_COLORS = [
  0x3b3532,
  0x2e2927,
  0x4c443f,
  0x5c524b,
  0x231f1e,
];

const GLAZE_COLORS = [
  0x363b47,
  0x4b5364,
  0x667085,
  0x8a95ab,
  0x22252e,
  0x9a8c76,
];

const BONE_CORE_COLORS = [
  0xd8ccb4,
  0xc4b599,
  0xa99a7e,
  0xe6dcc8,
];

function blendRGB(c1, c2, f) {
  const t = f < 0 ? 0 : f > 1 ? 1 : f;
  const r1 = (c1 >> 16) & 255;
  const g1 = (c1 >> 8) & 255;
  const b1 = c1 & 255;
  const r2 = (c2 >> 16) & 255;
  const g2 = (c2 >> 8) & 255;
  const b2 = c2 & 255;
  return ((Math.round(r1 + (r2 - r1) * t) << 16)
    | (Math.round(g1 + (g2 - g1) * t) << 8)
    | Math.round(b1 + (b2 - b1) * t)) >>> 0;
}

function evalCubicBezier(p0, p1, p2, p3, t) {
  const it = 1 - t;
  const b0 = it * it * it;
  const b1 = 3 * it * it * t;
  const b2 = 3 * it * t * t;
  const b3 = t * t * t;
  return [
    b0 * p0[0] + b1 * p1[0] + b2 * p2[0] + b3 * p3[0],
    b0 * p0[1] + b1 * p1[1] + b2 * p2[1] + b3 * p3[1],
    b0 * p0[2] + b1 * p1[2] + b2 * p2[2] + b3 * p3[2],
  ];
}

function buildTalonVolume() {
  const grid = new VoxelCraftGrid(32, 26, 26, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // Pre-sample sickle arc in 3D space (arched proud hook curving forward, NOT dropping into a floor wire)
  const p0 = [5.5, 5.2, 12.0];
  const p1 = [10.0, 20.5, 11.4];
  const p2 = [23.8, 22.0, 13.6];
  const p3 = [27.5, 11.2, 14.8];

  const arcCount = 80;
  const arcPts = [];
  for (let i = 0; i <= arcCount; i += 1) {
    const t = i / arcCount;
    arcPts.push({ t, p: evalCubicBezier(p0, p1, p2, p3, t) });
  }

  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        // Find closest sample along the talon Bezier arc
        let bestDistSq = Infinity;
        let bestIdx = 0;
        for (let i = 0; i <= arcCount; i += 1) {
          const pt = arcPts[i].p;
          const dx = x - pt[0];
          const dy = y - pt[1];
          const dz = z - pt[2];
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < bestDistSq) {
            bestDistSq = d2;
            bestIdx = i;
          }
        }

        const t = arcPts[bestIdx].t;
        const c = arcPts[bestIdx].p;
        const dy = y - c[1];
        const dz = z - c[2];
        const dx = x - c[0];

        // Compute tangent direction locally for lateral compression
        const nextIdx = Math.min(arcCount, bestIdx + 1);
        const prevIdx = Math.max(0, bestIdx - 1);
        const tx = arcPts[nextIdx].p[0] - arcPts[prevIdx].p[0];
        const ty = arcPts[nextIdx].p[1] - arcPts[prevIdx].p[1];
        const tLen = Math.hypot(tx, ty) || 1;
        // Normal pointing outward along dorsal spine
        const nx = -ty / tLen;
        const ny = tx / tLen;

        const dorsalProj = dx * nx + dy * ny;
        const lateral = dz;

        // Thick keratin sheath collar at base (t < 0.30), tapering sickle blade beyond
        const isSheath = t < 0.30;
        const collarStep = isSheath ? 1.45 + Math.sin(t * 28.0) * 0.25 : 0;
        const coreH = Math.max(1.05, 5.1 * Math.pow(1 - t * 0.78, 0.76) + collarStep);
        const coreW = Math.max(0.9, (isSheath ? 4.4 : 3.2) * Math.pow(1 - t * 0.76, 0.85) + (isSheath ? 0.85 : 0));

        // Teardrop dorsal keel ridge + slight concave flank fuller
        const dorsalFactor = dorsalProj > 0 ? 1.18 : 0.92;
        const keelPinch = dorsalProj > coreH * 0.22 ? Math.max(0.28, 1.0 - (dorsalProj / coreH) * 0.65) : 1.0;
        const fullerIndent = !isSheath && Math.abs(dorsalProj) < coreH * 0.28 ? 0.82 : 1.0;

        const u = dorsalProj / Math.max(0.55, coreH * dorsalFactor);
        const w = lateral / Math.max(0.5, coreW * keelPinch * fullerIndent);
        const normR = Math.hypot(u, w);

        // Add subtle exposed bone stub protruding slightly from the sheath socket rear
        const boneDist = Math.hypot((x - 4.2) / 3.2, (y - 5.2) / 3.6, (z - 12.0) / 3.4);
        const inBoneStub = boneDist <= 1.0 && x <= 7.0;

        if (normR > 1.0 && !inBoneStub) continue;

        let colorHex;
        let matKey = 'stone';

        if (inBoneStub && normR > 0.78) {
          matKey = 'plaster';
          const speckle = ((x * 7 + y * 13 + z * 19) & 7) / 7;
          colorHex = blendRGB(BONE_CORE_COLORS[2], BONE_CORE_COLORS[3], boneDist * 0.55 + speckle * 0.35);
        } else if (isSheath) {
          matKey = 'stone';
          const ridge = Math.sin(t * 36.0 + Math.abs(lateral) * 0.3);
          if (t > 0.24 && t <= 0.29) {
            // Crisp lip where blade emerges from keratin socket
            colorHex = blendRGB(SHEATH_COLORS[4], SHEATH_COLORS[3], 0.35 + (dorsalProj > 0 ? 0.3 : 0));
          } else {
            colorHex = blendRGB(SHEATH_COLORS[1], SHEATH_COLORS[2], 0.45 + ridge * 0.32);
          }
        } else {
          // Glossy glazed sickle talon blade with crisp dorsal keel highlight
          matKey = 'glaze';
          const tipT = (t - 0.29) / 0.71;
          const keelEdge = dorsalProj > coreH * 0.48 && Math.abs(lateral) <= 1.1;
          const bellyEdge = dorsalProj < -coreH * 0.52;
          if (keelEdge) {
            colorHex = blendRGB(GLAZE_COLORS[2], GLAZE_COLORS[3], tipT * 0.65);
          } else if (bellyEdge) {
            colorHex = blendRGB(GLAZE_COLORS[4], GLAZE_COLORS[0], tipT * 0.4);
          } else if (tipT > 0.72) {
            colorHex = blendRGB(GLAZE_COLORS[1], GLAZE_COLORS[5], (tipT - 0.72) * 2.2);
          } else {
            const band = Math.sin(t * 24.0) * 0.16;
            colorHex = blendRGB(GLAZE_COLORS[0], GLAZE_COLORS[2], tipT * 0.55 + band + 0.2);
          }
        }

        // Ground-contact weathered dust hint on lower keratin lip
        if (y <= 2 && matKey === 'stone') {
          colorHex = blendRGB(colorHex, BONE_CORE_COLORS[2], 0.25);
        }

        grid.set(x, y, z, colorHex, matKey);
      }
    }
  }

  // Add subtle flanged keratin base socket ring resting flat at the bottom
  for (let x = 2; x <= 9; x += 1) {
    for (let z = 8; z <= 16; z += 1) {
      const d = Math.hypot((x - 5.5) / 4.2, (z - 12.0) / 4.5);
      if (d <= 1.0 && d >= 0.42) {
        grid.set(x, 1, z, SHEATH_COLORS[0], 'stone');
        grid.set(x, 0, z, SHEATH_COLORS[4], 'stone');
      } else if (d < 0.42 && x >= 3 && x <= 7) {
        grid.set(x, 1, z, BONE_CORE_COLORS[1], 'plaster');
        grid.set(x, 0, z, BONE_CORE_COLORS[2], 'plaster');
      }
    }
  }

  grid.pruneFloatingVoxels();

  // Normalize minY to exactly 0
  let lowest = grid.dimY;
  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        if (grid.isSolid(x, y, z)) {
          lowest = y;
          break;
        }
      }
      if (lowest < grid.dimY) break;
    }
    if (lowest < grid.dimY) break;
  }
  if (lowest > 0 && lowest < grid.dimY) {
    const out = new VoxelCraftGrid(grid.dimX, grid.dimY, grid.dimZ, {
      voxelSizeMeters: VS,
      materialKeys: [...MATERIAL_KEYS],
    });
    const sy = grid.dimX * grid.dimZ;
    for (let y = lowest; y < grid.dimY; y += 1) {
      for (let i = 0; i < sy; i += 1) {
        out.cells[(y - lowest) * sy + i] = grid.cells[y * sy + i];
      }
    }
    return out;
  }
  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? 0);
  const fullGrid = buildTalonVolume();
  const activeGrid = lodLevel >= 1 ? fullGrid.downsample(2) : fullGrid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: [...MATERIAL_KEYS],
    lodLevel: 0,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
