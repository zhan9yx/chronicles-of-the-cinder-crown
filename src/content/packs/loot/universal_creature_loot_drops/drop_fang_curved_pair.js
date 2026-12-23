import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_fang_curved_pair';
const VS = 0.008;
const MAT_KEYS = ['plaster', 'glaze', 'endgrain'];

export const lootMetadata = {
  taxonomyTags: ['beast', 'wolf', 'snake', 'predator'],
  dropDimension: 'hard_trophy',
  tierHint: 'low_mid',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'fang_edge',
  baseStackMax: 99,
  elementTintChannels: ['glaze'],
};

function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const a = mt * mt * mt;
  const b = 3 * mt * mt * t;
  const c = 3 * mt * t * t;
  const d = t * t * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
    a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2],
  ];
}

function paintFang(grid, pts, baseR, tipR, tintShift) {
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [cx, cy, cz] = cubicBezier(pts[0], pts[1], pts[2], pts[3], t);
    const r = baseR * Math.pow(1 - t, 0.85) + tipR * t;
    const ir = Math.ceil(r + 0.4);

    let col;
    let mat;
    if (t < 0.22) {
      const k = t / 0.22;
      col = lerpColorHex(0x423026, 0x6f5440, k);
      mat = 'endgrain';
    } else if (t < 0.72) {
      const k = (t - 0.22) / 0.50;
      col = lerpColorHex(0xcabca0, 0xefe9d7, k);
      mat = 'plaster';
    } else {
      const k = (t - 0.72) / 0.28;
      col = lerpColorHex(0xf1efe3, 0xdcebf0, k);
      mat = 'glaze';
    }
    col = shadeColorHex(col, 1.0 + tintShift * 0.05, t > 0.7 ? -0.15 : 0.08);

    // Subtle growth band near collar
    if (t > 0.16 && t < 0.21) {
      col = shadeColorHex(col, 0.82, 0.1);
    }

    for (let dy = -ir; dy <= ir; dy++) {
      for (let dz = -ir; dz <= ir; dz++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist <= r + 0.12) {
            const innerEdge = dz < 0 && t > 0.55;
            const cOut = innerEdge ? shadeColorHex(col, 1.08, -0.12) : col;
            grid.set(Math.round(cx + dx), Math.max(0, Math.round(cy + dy)), Math.round(cz + dz), cOut, mat);
          }
        }
      }
    }
  }
}

function buildRootCollarBinding(grid, cx, cy, cz) {
  // Solidly fuses the two crossed fang roots so connectivity is guaranteed
  for (let y = 0; y <= 8; y++) {
    for (let z = cz - 6; z <= cz + 6; z++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const dx = (x - cx) / 5.8;
        const dy = (y - cy) / 3.8;
        const dz = (z - cz) / 5.0;
        const d = dx * dx + dy * dy + dz * dz;
        if (d <= 1.05) {
          const ring = Math.abs(y - 3.0) < 1.2 || Math.abs(y - 5.2) < 0.85;
          const col = ring ? 0x6b4e35 : 0x3b2a21;
          grid.set(x, y, z, col, 'endgrain');
        }
      }
    }
  }

  // Grounded bone/sinew binding wraps circling the collar
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * 5.2;
    const z1 = cz + Math.sin(a) * 4.4;
    const col = i % 2 === 0 ? 0x573e2b : 0x7a5a3e;
    grid.set(Math.round(x1), 2, Math.round(z1), col, 'endgrain');
    grid.set(Math.round(x1), 3, Math.round(z1), shadeColorHex(col, 1.12, 0.08), 'endgrain');
  }
}

function shiftToGround(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const plane = dimX * dimZ;
  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let i = 0; i < plane; i++) {
      if (cells[y * plane + i] !== 0) {
        minY = y;
        break;
      }
    }
    if (minY < dimY) break;
  }
  if (minY > 0 && minY < dimY) {
    for (let y = 0; y < dimY; y++) {
      const sy = y + minY;
      if (sy < dimY) cells.copyWithin(y * plane, sy * plane, (sy + 1) * plane);
      else cells.fill(0, y * plane, (y + 1) * plane);
    }
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(34, 24, 28, {
    voxelSizeMeters: VS,
    materialKeys: MAT_KEYS,
  });

  // Left-sweeping curved canine fang
  paintFang(
    grid,
    [
      [21, 3.5, 11],
      [15, 3.0, 14],
      [9, 11.0, 10],
      [4, 21.0, 5],
    ],
    2.9,
    0.55,
    0.4
  );

  // Right-sweeping curved canine fang crossing solidly through the root collar
  paintFang(
    grid,
    [
      [13, 3.5, 16],
      [19, 3.2, 13],
      [25, 10.5, 17],
      [30, 19.5, 22],
    ],
    2.8,
    0.52,
    -0.3
  );

  // Shared dark root collar binding both fangs at the crossing base
  buildRootCollarBinding(grid, 17, 3.4, 13.5);

  shiftToGround(grid);

  const lodLevel = ctx.lodLevel ?? 0;
  const activeGrid = lodLevel >= 1 ? grid.downsample(2) : grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    lodLevel: 0,
    materialKeys: MAT_KEYS,
    aoStrength: 0.95,
    heightGroundShade: 0.10,
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: MAT_KEYS,
    lootMetadata,
    meta: { ...handle.meta, materialKeys: MAT_KEYS, lootMetadata },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Curved Fang Pair',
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
