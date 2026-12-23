import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_carapace_chitin_shard';
const VS = 0.008;
const MATERIAL_KEYS = ['scale', 'glaze', 'stone'];

export const lootMetadata = {
  taxonomyTags: [
    'insect',
    'arachnid',
    'crustacean',
    'armadillo',
  ],
  dropDimension: 'hide_pelt_scale',
  tierHint: 'low_mid',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'carapace',
  baseStackMax: 99,
  elementTintChannels: [
    'scale',
    'glaze',
    'stone',
  ],
};

const SHELL_PLATES = [
  0x231d2b,
  0x2f263b,
  0x3d324d,
  0x4c3f5e,
  0x5d4f70,
];

const SHELL_GLAZE = [
  0x5c4f78,
  0x726491,
  0x8c7ead,
  0xa99bc7,
];

const FRACTURE_CORE = [
  0x2b292e,
  0x413e45,
  0x5a565e,
  0x76717a,
  0x918c94,
];

function quantPick(arr, t) {
  const idx = Math.floor(Math.max(0, Math.min(0.9999, t)) * arr.length);
  return arr[idx];
}

function sculptCarapaceShard() {
  const sx = 35;
  const sy = 20;
  const sz = 30;
  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Asymmetric curved dome composed of 4 overlapping tergite armor segments
  const segments = [
    { x0: 2, x1: 11, archH: 13.0, zSpan: 11.2, zShift: 13.5, tone: 0.25 },
    { x0: 9, x1: 19, archH: 15.2, zSpan: 12.6, zShift: 14.5, tone: 0.45 },
    { x0: 17, x1: 27, archH: 14.0, zSpan: 11.8, zShift: 15.2, tone: 0.65 },
    { x0: 25, x1: 33, archH: 10.6, zSpan: 9.8, zShift: 15.8, tone: 0.85 },
  ];

  for (let sIdx = 0; sIdx < segments.length; sIdx += 1) {
    const seg = segments[sIdx];
    const width = seg.x1 - seg.x0;

    for (let x = seg.x0; x <= seg.x1; x += 1) {
      const localU = (x - seg.x0) / Math.max(1, width); // 0 = leading underlap, 1 = trailing ridge lip

      for (let z = 1; z < sz - 1; z += 1) {
        const dz = z - seg.zShift;
        const az = Math.abs(dz);

        // Jagged beveled diagonal fracture slicing off the front-right (-Z/+X) corner
        const fractureLine = 5.5 + (x - 8) * 0.42 + Math.sin(x * 0.85) * 1.4;
        if (dz < -seg.zSpan || dz > seg.zSpan) continue;
        if (z < fractureLine) continue;

        const isFractureEdge = z - fractureLine < 2.2;
        const normZ = dz / seg.zSpan;

        // Curved beetle-shell dome profile across Z
        const dome = Math.sqrt(Math.max(0.02, 1 - normZ * normZ));
        // Stepped overlap rise per segment toward its trailing lip
        const stepRise = localU * 1.8;
        // Smooth broad longitudinal dorsal rib ridges
        const rib = Math.cos(normZ * Math.PI * 3.0) * 0.55;
        const outerY = Math.min(sy - 1, Math.round(dome * seg.archH + stepRise + rib));

        // Shell thickness (thicker at fractured bevel so lamination reads cleanly)
        const thick = isFractureEdge ? 3 : (Math.abs(normZ) > 0.78 ? 4 : 2);
        const innerY = Math.max(0, outerY - thick);

        const isTrailingLip = x >= seg.x1 - 1;
        const isSeamGroove = x === seg.x0 && sIdx > 0;

        for (let y = innerY; y <= outerY; y += 1) {
          if (isFractureEdge) {
            // Beveled dark-to-ash laminated chitin fracture edge
            const fracLayer = (y - innerY) / Math.max(1, outerY - innerY);
            grid.set(x, y, z, quantPick(FRACTURE_CORE, 0.12 + fracLayer * 0.72), 'stone');
          } else if (isTrailingLip && y === outerY) {
            grid.set(x, y, z, quantPick(SHELL_GLAZE, seg.tone * 0.7 + (1 - Math.abs(normZ)) * 0.3), 'glaze');
          } else if (isSeamGroove) {
            grid.set(x, y, z, SHELL_PLATES[0], 'scale');
          } else if (y === outerY && rib > 0.34) {
            grid.set(x, y, z, quantPick(SHELL_GLAZE, 0.15 + seg.tone * 0.5), 'glaze');
          } else {
            const pTone = seg.tone * 0.6 + dome * 0.3 - (outerY - y) * 0.18;
            grid.set(x, y, z, quantPick(SHELL_PLATES, pTone), 'scale');
          }
        }
      }
    }

    // Small lateral flange spine jutting off the intact rear (+Z) rim of each segment
    const spineX = Math.round(seg.x0 + width * 0.65);
    const spineZ = Math.min(sz - 2, Math.round(seg.zShift + seg.zSpan));
    if (spineX < sx - 1 && spineZ > 4) {
      grid.set(spineX, 1, spineZ, SHELL_PLATES[1], 'scale');
      grid.set(spineX, 2, spineZ, SHELL_PLATES[2], 'scale');
      grid.set(spineX, 1, spineZ + 1, SHELL_GLAZE[2], 'glaze');
      if (spineX + 1 < sx - 1) {
        grid.set(spineX + 1, 1, spineZ, SHELL_PLATES[0], 'scale');
      }
    }
  }

  // Seat intact curved bottom rim and fracture foot firmly at y = 0 with no slits
  for (let x = 2; x <= 32; x += 1) {
    for (let z = 3; z <= 27; z += 1) {
      const hasAbove = grid.isSolid(x, 1, z) || grid.isSolid(x, 2, z);
      if (hasAbove && !grid.isSolid(x, 0, z)) {
        const isFracture = z < 6 + (x - 8) * 0.42;
        if (!grid.isSolid(x, 1, z) && grid.isSolid(x, 2, z)) {
          grid.set(x, 1, z, isFracture ? FRACTURE_CORE[1] : SHELL_PLATES[1], isFracture ? 'stone' : 'scale');
        }
        grid.set(x, 0, z, isFracture ? FRACTURE_CORE[0] : SHELL_PLATES[0], isFracture ? 'stone' : 'scale');
      }
    }
  }

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx.lodLevel) || 0;
  const grid = sculptCarapaceShard();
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
  name: 'Carapace Chitin Shard',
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
