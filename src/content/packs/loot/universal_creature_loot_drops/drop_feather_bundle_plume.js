/**
 * @file src/content/packs/loot/universal_creature_loot_drops/drop_feather_bundle_plume.js
 * Wave-28A universal creature loot drop: fanned sheaf of 3 tied flight/plume feathers.
 */
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_feather_bundle_plume';
export const name = 'Tied Plume Feather Bundle';
export const packId = 'pack_universal_creature_loot_drops';
export const category = 'relic';
export const subcategory = 'universal_creature_loot_drop';

const VS = 0.008;
const MATERIAL_KEYS = Object.freeze(['feather', 'endgrain', 'fabric']);

export const lootMetadata = {
  taxonomyTags: ['avian', 'bird', 'harpy', 'elemental_bird'],
  dropDimension: 'hard_trophy',
  tierHint: 'any_tintable',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'fletching_plume',
  baseStackMax: 99,
  elementTintChannels: ['feather', 'fabric'],
};

const FEATHER_PALETTE = [
  0x5b7c8a, // deep slate-teal vane base
  0x7fa0ad, // mid mist blue-grey
  0xa9c3cb, // pale feather edge
  0xdde3e0, // bright plume tip
  0x3f5866, // dark barring band
  0xc8b39a, // warm neutral down accent
];

const QUILL_PALETTE = [
  0xe7decb,
  0xd1c5ae,
  0xb2a48c,
  0x8a7d68,
];

const CORD_PALETTE = [
  0x8f3a2e, // dyed madder crimson cord
  0x6e281f, // darker twist crease
  0xb25142, // sunlit wrap highlight
];

function toneMix(colA, colB, w) {
  const k = w < 0 ? 0 : w > 1 ? 1 : w;
  const ar = (colA >> 16) & 255;
  const ag = (colA >> 8) & 255;
  const ab = colA & 255;
  const br = (colB >> 16) & 255;
  const bg = (colB >> 8) & 255;
  const bb = colB & 255;
  return ((Math.round(ar + (br - ar) * k) << 16)
    | (Math.round(ag + (bg - ag) * k) << 8)
    | Math.round(ab + (bb - ab) * k)) >>> 0;
}

function stampSingleFeather(grid, spec) {
  const {
    baseX,
    baseY,
    baseZ,
    length,
    yawRad,
    pitchLift,
    maxHalfWidth,
    archHeight,
    vaneTintOffset,
    notchSeed,
  } = spec;

  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const steps = Math.ceil(length * 2.5);

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const dist = t * length;
    const curveY = baseY + Math.sin(t * Math.PI * 0.78) * archHeight + t * pitchLift;
    const cx = baseX + dist * cosY;
    const cz = baseZ + dist * sinY;

    // Rachis / hollow quill shaft (stops just inside the bright plume tip)
    const rix = Math.round(cx);
    const riy = Math.round(curveY);
    const riz = Math.round(cz);
    if (t < 0.94) {
      const shaftColor = t < 0.25
        ? toneMix(QUILL_PALETTE[0], QUILL_PALETTE[1], t * 3)
        : (t > 0.78
          ? toneMix(QUILL_PALETTE[0], FEATHER_PALETTE[3], (t - 0.78) / 0.16)
          : toneMix(QUILL_PALETTE[1], QUILL_PALETTE[3], (t - 0.25) * 1.1));
      grid.set(rix, riy, riz, shaftColor, t > 0.82 ? 'feather' : 'endgrain');
    }
    if (t < 0.34) {
      grid.set(rix, riy + 1, riz, QUILL_PALETTE[0], 'endgrain');
    }

    // Hollow quill bare at base (no vane before t = 0.22)
    if (t < 0.22) continue;

    const vt = (t - 0.22) / 0.78;
    // Asymmetric flight feather vane silhouette
    const envelope = Math.sin(Math.pow(vt, 0.72) * Math.PI);
    const leftW = maxHalfWidth * 0.78 * envelope;
    const rightW = maxHalfWidth * 1.08 * envelope;

    for (let side = -1; side <= 1; side += 2) {
      const span = side < 0 ? leftW : rightW;
      const wSteps = Math.ceil(span * 2);
      for (let wi = 1; wi <= wSteps; wi += 1) {
        const wf = wi / Math.max(1, wSteps);
        // Subtle barb notch splits near outer trailing edge
        const notchWave = Math.sin(vt * 28.0 + notchSeed + (side < 0 ? 1.2 : 0));
        if (wf > 0.72 && notchWave > 0.82 && vt > 0.12 && vt < 0.88) continue;

        const wDist = wf * span;
        // Angle barbs backward along feather vane
        const barbSweep = -wDist * 0.32;
        const fx = Math.round(cx + (-sinY * side * wDist) + cosY * barbSweep);
        const fz = Math.round(cz + (cosY * side * wDist) + sinY * barbSweep);
        // Gentle cup/camber across vane
        const fy = Math.round(curveY - wf * wf * 0.85);

        if (!grid.inBounds(fx, fy, fz)) continue;

        // Barred plume pattern + bright ivory tips
        const barPhase = Math.sin(vt * 19.0 - wf * 2.2 + notchSeed * 0.5);
        let col;
        if (vt > 0.78) {
          col = toneMix(FEATHER_PALETTE[2], FEATHER_PALETTE[3], (vt - 0.78) * 4.2);
        } else if (vt < 0.16) {
          col = toneMix(FEATHER_PALETTE[5], FEATHER_PALETTE[1], vt / 0.16);
        } else if (barPhase > 0.55) {
          col = toneMix(FEATHER_PALETTE[4], FEATHER_PALETTE[0], vaneTintOffset);
        } else {
          col = toneMix(FEATHER_PALETTE[0], FEATHER_PALETTE[2], wf * 0.65 + vaneTintOffset * 0.3);
        }

        grid.set(fx, fy, fz, col, 'feather');
      }
    }
  }
}

function buildFeatherBundle() {
  const grid = new VoxelCraftGrid(42, 16, 28, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // 3 fanned layered flight/plume feathers anchored at the tied grip
  const feathers = [
    {
      baseX: 2.5,
      baseY: 2.2,
      baseZ: 14.0,
      length: 34.5,
      yawRad: 0.0,
      pitchLift: 4.8,
      maxHalfWidth: 5.2,
      archHeight: 3.4,
      vaneTintOffset: 0.15,
      notchSeed: 0.4,
    },
    {
      baseX: 2.8,
      baseY: 1.6,
      baseZ: 13.4,
      length: 31.0,
      yawRad: -0.34,
      pitchLift: 2.6,
      maxHalfWidth: 4.6,
      archHeight: 2.8,
      vaneTintOffset: 0.35,
      notchSeed: 2.1,
    },
    {
      baseX: 2.8,
      baseY: 1.9,
      baseZ: 14.6,
      length: 30.2,
      yawRad: 0.36,
      pitchLift: 3.0,
      maxHalfWidth: 4.8,
      archHeight: 2.5,
      vaneTintOffset: 0.0,
      notchSeed: 4.3,
    },
  ];

  // Stamp rear/lower feathers first so center primary plume sits crisply on top
  stampSingleFeather(grid, feathers[1]);
  stampSingleFeather(grid, feathers[2]);
  stampSingleFeather(grid, feathers[0]);

  // Tightly wrapped dyed cord binding around the 3 hollow quill shafts
  for (let x = 5; x <= 9; x += 1) {
    const cx = x;
    const cy = 2.4;
    const cz = 14.0;
    const wrapPhase = (x - 5) * 1.4;
    for (let a = 0; a < 28; a += 1) {
      const ang = (a / 28) * Math.PI * 2;
      const rz = 2.25;
      const ry = 1.85;
      const px = cx;
      const py = Math.round(cy + Math.sin(ang) * ry);
      const pz = Math.round(cz + Math.cos(ang) * rz);
      if (!grid.inBounds(px, py, pz)) continue;
      const cordTone = Math.sin(ang * 3 + wrapPhase) > 0.35
        ? CORD_PALETTE[2]
        : (x % 2 === 0 ? CORD_PALETTE[0] : CORD_PALETTE[1]);
      grid.set(px, py, pz, cordTone, 'fabric');
    }
  }

  // Short trailing knot tail resting on ground for silhouette charm
  const tailPts = [
    [7, 1, 16], [7, 0, 17], [8, 0, 18], [9, 0, 18],
    [6, 1, 12], [6, 0, 11], [7, 0, 10],
  ];
  tailPts.forEach(([x, y, z], idx) => {
    grid.set(x, y, z, idx % 2 === 0 ? CORD_PALETTE[0] : CORD_PALETTE[2], 'fabric');
  });

  // Solidify contact under wrapped grip so bundle sits cleanly at y = 0
  for (let x = 5; x <= 9; x += 1) {
    for (let z = 12; z <= 16; z += 1) {
      if (grid.isSolid(x, 1, z)) {
        grid.set(x, 0, z, CORD_PALETTE[1], 'fabric');
      }
    }
  }

  grid.pruneFloatingVoxels();

  // Normalize lowest solid voxel to y = 0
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
    const clean = new VoxelCraftGrid(grid.dimX, grid.dimY, grid.dimZ, {
      voxelSizeMeters: VS,
      materialKeys: [...MATERIAL_KEYS],
    });
    const strideY = grid.dimX * grid.dimZ;
    for (let y = minY; y < grid.dimY; y += 1) {
      for (let i = 0; i < strideY; i += 1) {
        clean.cells[(y - minY) * strideY + i] = grid.cells[y * strideY + i];
      }
    }
    return clean;
  }
  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? 0);
  const fullGrid = buildFeatherBundle();
  const activeGrid = lodLevel >= 1 ? fullGrid.downsample(2) : fullGrid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: [...MATERIAL_KEYS],
    lodLevel: 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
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
