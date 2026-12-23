import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_core_raw_shard';
const ENTRY_NAME = 'Raw Elemental Core Shard';
const VS = 0.008;
const MATERIAL_KEYS = Object.freeze(['glass', 'stone', 'emissive_rune']);

export const lootMetadata = {
  taxonomyTags: [
    'elemental',
    'golem',
    'slime',
    'crystal',
    'arcane',
  ],
  dropDimension: 'elemental_core',
  tierHint: 'low',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'core_low',
  baseStackMax: 99,
  elementTintChannels: [
    'glass',
    'stone',
    'emissive_rune',
  ],
};

const STONE_RAMP = [0x262930, 0x31353e, 0x3d424d, 0x4b515e, 0x5a6170];
const CRYSTAL_RAMP = [0x145e6e, 0x1d7c8f, 0x2c9fb3, 0x49c2d6, 0x7de0ed, 0xb6f2fa];
const RUNE_RAMP = [0x4cf0ff, 0x99f8ff, 0xe2ffff];

function hashPick(x, y, z, mod) {
  const n = Math.imul(x * 374761393 + y * 668265263 + z * 2147483647, 1274126177) >>> 0;
  return n % mod;
}

function carveBasaltMatrix(grid, cx, cz) {
  for (let y = 0; y <= 10; y++) {
    for (let z = 2; z < grid.dimZ - 2; z++) {
      for (let x = 2; x < grid.dimX - 2; x++) {
        const dx = (x - cx) / 10.5;
        const dz = (z - cz) / 9.2;
        const angle = Math.atan2(dz, dx);
        const ridge = 0.88 + 0.16 * Math.sin(angle * 3.0 + 0.4) + 0.1 * Math.cos(angle * 5.0 - 0.8);
        const taper = y <= 2 ? 1.0 - (2 - y) * 0.04 : 1.0 - (y - 2) * 0.085;
        const r = Math.hypot(dx, dz);
        const maxY = 5.5 + 3.8 * Math.max(0, Math.cos(angle - 0.7)) + (hashPick(x, 0, z, 3) - 1) * 0.45;
        if (r <= ridge * taper && y <= maxY) {
          const shadeIdx = Math.min(
            STONE_RAMP.length - 1,
            Math.max(0, Math.floor((y / 10) * 3) + (hashPick(x, y, z, 3) === 0 ? 1 : 0))
          );
          grid.set(x, y, z, STONE_RAMP[shadeIdx], 'stone');
        }
      }
    }
  }
}

function hexRadius(dx, dz, rotation) {
  const c = Math.cos(rotation);
  const s = Math.sin(rotation);
  const rx = dx * c - dz * s;
  const rz = dx * s + dz * c;
  const ax = Math.abs(rx);
  const az = Math.abs(rz);
  return Math.max(ax * 0.8660254 + az * 0.5, az);
}

function growHexPrism(grid, opts) {
  const {
    baseX, baseY, baseZ,
    tiltX, tiltZ, height,
    baseRadius, rot, fracturedTip,
    veinPhase,
  } = opts;

  for (let h = 0; h <= height; h++) {
    const t = h / height;
    const scx = baseX + tiltX * h;
    const scz = baseZ + tiltZ * h;
    const sy = baseY + h;
    if (sy < 1 || sy >= grid.dimY) continue;

    let rad = baseRadius * (1.0 - 0.14 * t);
    if (t > fracturedTip) {
      const tipT = (t - fracturedTip) / (1.0 - fracturedTip);
      rad *= Math.max(0.08, 1.0 - tipT * 0.92);
    }

    const pad = Math.ceil(rad) + 2;
    for (let z = Math.floor(scz - pad); z <= Math.ceil(scz + pad); z++) {
      for (let x = Math.floor(scx - pad); x <= Math.ceil(scx + pad); x++) {
        if (!grid.inBounds(x, sy, z)) continue;
        const dx = x - scx;
        const dz = z - scz;
        const hr = hexRadius(dx, dz, rot);
        const fractureCut = t > 0.78 ? 0.16 * Math.sin(dx * 0.9 - dz * 0.7) : 0;
        if (hr <= rad + fractureCut) {
          const isEdge = hr >= rad - 0.95;
          const isCoreVein = Math.abs(dx - Math.sin(t * 6.0 + veinPhase) * 0.9) < 0.75 &&
            Math.abs(dz + Math.cos(t * 5.0 + veinPhase) * 0.8) < 0.75 &&
            t > 0.12 && t < 0.84;
          if (isCoreVein || (isEdge && Math.sin(t * 14.0 + veinPhase + dx * 0.6) > 0.78)) {
            const ri = Math.min(RUNE_RAMP.length - 1, Math.floor((t + 0.15) * RUNE_RAMP.length));
            grid.set(x, sy, z, RUNE_RAMP[ri], 'emissive_rune');
          } else {
            const faceBand = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 6) % 2;
            let ci = Math.floor(t * 3.4) + (isEdge ? 2 : faceBand);
            ci = Math.min(CRYSTAL_RAMP.length - 1, Math.max(0, ci));
            grid.set(x, sy, z, CRYSTAL_RAMP[ci], 'glass');
          }
        }
      }
    }
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(28, 35, 28, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const cx = 13.5;
  const cz = 13.5;

  carveBasaltMatrix(grid, cx, cz);

  // Main tall hexagonal elemental crystal shard
  growHexPrism(grid, {
    baseX: cx - 0.6,
    baseY: 3,
    baseZ: cz - 0.5,
    tiltX: 0.12,
    tiltZ: 0.08,
    height: 30,
    baseRadius: 5.4,
    rot: 0.35,
    fracturedTip: 0.68,
    veinPhase: 0.4,
  });

  // Left secondary raw crystal spike
  growHexPrism(grid, {
    baseX: cx - 4.2,
    baseY: 3,
    baseZ: cz + 2.1,
    tiltX: -0.24,
    tiltZ: 0.16,
    height: 17,
    baseRadius: 3.1,
    rot: 1.05,
    fracturedTip: 0.58,
    veinPhase: 2.1,
  });

  // Back-right stubby daughter shard
  growHexPrism(grid, {
    baseX: cx + 4.4,
    baseY: 3,
    baseZ: cz - 2.6,
    tiltX: 0.25,
    tiltZ: -0.17,
    height: 13,
    baseRadius: 2.7,
    rot: 0.78,
    fracturedTip: 0.52,
    veinPhase: 4.0,
  });

  // Glowing stone-matrix crevice seams near base of main shard
  const seamOffsets = [
    [-4, 5, 1], [-3, 6, 2], [-2, 6, 3], [3, 5, -1], [4, 4, -2], [2, 6, 3], [0, 5, 5],
  ];
  for (const [ox, oy, oz] of seamOffsets) {
    const sx = Math.round(cx + ox);
    const sz = Math.round(cz + oz);
    if (grid.inBounds(sx, oy, sz) && grid.isSolid(sx, oy, sz)) {
      grid.set(sx, oy, sz, RUNE_RAMP[0], 'emissive_rune');
    }
  }

  // Ensure crisp flat basalt grounding across y = 0
  for (let z = 3; z < grid.dimZ - 3; z++) {
    for (let x = 3; x < grid.dimX - 3; x++) {
      if (grid.isSolid(x, 1, z) && !grid.isSolid(x, 0, z)) {
        grid.set(x, 0, z, STONE_RAMP[0], 'stone');
      }
    }
  }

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
