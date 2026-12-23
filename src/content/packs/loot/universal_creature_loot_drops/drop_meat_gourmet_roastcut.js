import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_meat_gourmet_roastcut';
export const VS = 0.01;

export const lootMetadata = {
  taxonomyTags: ['apex', 'beast', 'mammal', 'edible'],
  dropDimension: 'raw_culinary',
  tierHint: 'high_apex',
  tierTintSupported: true,
  cookingCategory: 'gourmet_meat',
  forgingCategory: null,
  baseStackMax: 20,
  elementTintChannels: [],
};

const PALETTE_KEYS = ['fabric', 'endgrain', 'glaze', 'brass'];

const RUBY_MEAT = [0x4a1015, 0x5d171d, 0x732028, 0x892b34, 0xa23a43, 0xb85258];
const GOLD_CAP = [0xf5e5bc, 0xebd49c, 0xdfc182, 0xf8eed3];
const MARROW_BONE = [0xf4ede0, 0xe4d7c1, 0xcbb698, 0x9b644e];
const TWINE = [0xb99866, 0x9d7c4a, 0xc9ab7c];
const BRASS_ACCENT = [0xd4aa4f, 0xb88f39, 0xe3bf6c];

function deterministicCell(x, y, z) {
  let n = Math.imul(x + 31, 668265263) ^ Math.imul(y + 17, 1274126177) ^ Math.imul(z + 5, 374761393);
  n = Math.imul(n ^ (n >>> 15), 2246822519) >>> 0;
  return (n & 0xfff) / 4096;
}

function carveCrownRoast() {
  const dimX = 36;
  const dimY = 24;
  const dimZ = 30;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: PALETTE_KEYS,
  });

  // Standing curved rib-eye roast body resting firmly at y=0
  const centerY = 8.4;
  const centerZ = 13.8;
  for (let x = 3; x <= 32; x += 1) {
    const nx = (x - 17.5) / 14.8;
    const archCurveZ = Math.cos(nx * 1.15) * -1.4;
    const scaleEnd = 1.0 - 0.1 * nx * nx;
    const isCutFace = x <= 4 || x >= 31;

    for (let z = 3; z <= 26; z += 1) {
      for (let y = 0; y <= 17; y += 1) {
        const dz = (z - (centerZ + archCurveZ)) / (9.4 * scaleEnd);
        const dy = (y - centerY) / (8.4 * scaleEnd);
        const baseSupport = y < 2 ? 0.78 : 1.0;
        const r = Math.sqrt(dz * dz + dy * dy * baseSupport);
        if (r > 1.02) continue;

        const rnd = deterministicCell(x, y, z);
        const fatCapZone = y >= 11.2 && dz < 0.35 && r >= 0.76;
        const seamSpiral = Math.sin(r * 7.2 + x * 0.22 - z * 0.18);

        if (fatCapZone) {
          const capCol = GOLD_CAP[Math.min(GOLD_CAP.length - 1, Math.floor(rnd * GOLD_CAP.length))];
          grid.set(x, y, z, capCol, 'glaze');
        } else if (isCutFace && (seamSpiral > 0.72 || Math.abs(r - 0.52) < 0.06)) {
          grid.set(x, y, z, rnd > 0.5 ? GOLD_CAP[3] : GOLD_CAP[0], 'glaze');
        } else if (isCutFace && r > 0.88 && y > 3) {
          grid.set(x, y, z, GOLD_CAP[1], 'glaze');
        } else {
          const grain = (Math.sin(x * 0.24 + y * 0.38 - z * 0.26) + 1.0) * 0.5;
          const mIdx = Math.min(RUBY_MEAT.length - 1, Math.floor((grain * 0.72 + rnd * 0.28) * RUBY_MEAT.length));
          grid.set(x, y, z, RUBY_MEAT[mIdx], (isCutFace && rnd > 0.88) ? 'glaze' : 'fabric');
        }
      }
    }
  }

  // Four standing marrow bone arches curving gracefully upward from the rear rack
  const bonePositions = [7.0, 14.0, 21.0, 28.0];
  for (let i = 0; i < bonePositions.length; i += 1) {
    const bx = bonePositions[i];
    const spread = (i - 1.5) * 0.7;
    const archCurve = [
      { x: bx, y: 1.5, z: 16.5, rx: 1.45, ry: 1.35, rz: 1.5 },
      { x: bx + spread * 0.15, y: 5.5, z: 21.5, rx: 1.35, ry: 1.3, rz: 1.35 },
      { x: bx + spread * 0.35, y: 11.8, z: 24.4, rx: 1.25, ry: 1.2, rz: 1.25 },
      { x: bx + spread * 0.5, y: 17.5, z: 23.6, rx: 1.15, ry: 1.15, rz: 1.15 },
      { x: bx + spread * 0.55, y: 21.2, z: 20.6, rx: 1.25, ry: 1.15, rz: 1.2 },
    ];

    grid.sculptTaperedSpine(archCurve, {
      matKey: 'endgrain',
      stepsPerSeg: 12,
      colorFn: (x, y, z, t) => {
        if (t > 0.93) return MARROW_BONE[3];
        const rnd = deterministicCell(x, y, z);
        return rnd > 0.55 ? MARROW_BONE[0] : rnd > 0.25 ? MARROW_BONE[1] : MARROW_BONE[2];
      },
    });

    // Brass chef's collar cuff near the frenched rib tip
    const collarX = Math.round(bx + spread * 0.5);
    const collarY = 18;
    const collarZ = 23;
    for (let ox = -1; ox <= 1; ox += 1) {
      for (let oz = -1; oz <= 1; oz += 1) {
        if (Math.abs(ox) + Math.abs(oz) <= 1) {
          grid.set(collarX + ox, collarY, collarZ + oz, BRASS_ACCENT[(i + ox + 2) % BRASS_ACCENT.length], 'brass');
        }
      }
    }
    grid.set(collarX, collarY + 1, collarZ, BRASS_ACCENT[2], 'brass');
  }

  // Criss-crossed culinary butcher twine wrapping diagonally between ribs
  for (let band = 0; band < 3; band += 1) {
    const midX = 10.5 + band * 7.0;
    for (let step = 0; step < 96; step += 1) {
      const a = (step / 96) * Math.PI * 2;
      const diagShift = Math.sin(a) * 2.2;
      const tx = Math.round(midX + diagShift);
      const ty = Math.max(0, Math.round(centerY + Math.sin(a) * 8.9));
      const tz = Math.round(centerZ - 1.0 + Math.cos(a) * 9.8);
      if (tx >= 3 && tx <= 32 && ty <= 18 && tz >= 2 && tz <= 27) {
        grid.set(tx, ty, tz, TWINE[step % TWINE.length], 'endgrain');
      }
    }
  }
  // Reverse diagonal lacing across the golden fat cap
  for (let x = 7; x <= 28; x += 1) {
    const zWave = Math.round(11 + Math.sin((x - 7) * 0.5) * 3.5);
    grid.set(x, 16, zWave, TWINE[x % 2 === 0 ? 0 : 2], 'endgrain');
    grid.set(x, 16, Math.round(12 - Math.sin((x - 7) * 0.5) * 3.5), TWINE[1], 'endgrain');
  }

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const full = carveCrownRoast();
  const activeGrid = Number(ctx.lodLevel) >= 1 ? full.downsample(2) : full;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: PALETTE_KEYS,
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: PALETTE_KEYS,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: PALETTE_KEYS,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Gourmet Crown Rib Roast',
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
