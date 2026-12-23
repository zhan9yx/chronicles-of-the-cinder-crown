import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_core_apex_heartstone';
const ENTRY_NAME = 'Apex Heartstone Reliquary';
const VS = 0.01;
const MATERIAL_KEYS = Object.freeze(['forged_metal', 'brass', 'glass', 'emissive_rune']);

export const lootMetadata = {
  taxonomyTags: [
    'apex',
    'boss',
    'dragon',
    'elemental',
    'arcane',
  ],
  dropDimension: 'elemental_core',
  tierHint: 'apex',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'core_apex',
  baseStackMax: 20,
  elementTintChannels: [
    'glass',
    'emissive_rune',
  ],
};

const METAL_DEEP = 0x22252c;
const METAL_BODY = 0x353a45;
const METAL_RIDGE = 0x525a69;
const BRASS_DARK = 0x6e4d1c;
const BRASS_MAIN = 0xb8862f;
const BRASS_LIT = 0xe6be63;
const STONE_DARK = 0x731826;
const STONE_MID = 0xa82438;
const STONE_LIGHT = 0xd93c53;
const STONE_SPEC = 0xff6e7f;
const RUNE_AMBER = 0xff9f38;
const RUNE_WHITE = 0xffe49e;

function buildOctagonalPedestal(grid, cx, cz) {
  const layers = [
    { y: 0, rx: 11.5, rz: 10.2, mat: 'forged_metal', c1: METAL_DEEP, c2: METAL_BODY },
    { y: 1, rx: 11.0, rz: 9.8, mat: 'forged_metal', c1: METAL_BODY, c2: METAL_RIDGE },
    { y: 2, rx: 10.2, rz: 9.0, mat: 'brass', c1: BRASS_DARK, c2: BRASS_MAIN },
    { y: 3, rx: 8.8, rz: 7.8, mat: 'forged_metal', c1: METAL_DEEP, c2: METAL_BODY },
    { y: 4, rx: 8.2, rz: 7.2, mat: 'forged_metal', c1: METAL_BODY, c2: METAL_RIDGE },
    { y: 5, rx: 8.8, rz: 7.8, mat: 'brass', c1: BRASS_MAIN, c2: BRASS_LIT },
    { y: 6, rx: 7.2, rz: 6.4, mat: 'forged_metal', c1: METAL_DEEP, c2: METAL_BODY },
  ];

  for (const l of layers) {
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const ax = Math.abs(x - cx) / l.rx;
        const az = Math.abs(z - cz) / l.rz;
        const oct = Math.max(ax, az, (ax + az) * 0.72);
        if (oct <= 1.0) {
          const isRim = oct >= 0.85;
          grid.set(x, l.y, z, isRim ? l.c2 : l.c1, l.mat);
        }
      }
    }
  }
}

function buildHeartstoneCore(grid, cx, cz) {
  const cy = 18.0;
  for (let y = 7; y <= 28; y++) {
    const t = (y - 7) / 21.0; // 0 = base point, 1 = upper crown
    let halfW;
    if (t < 0.56) {
      halfW = 2.6 + Math.pow(t / 0.56, 0.72) * 8.4;
    } else if (t < 0.86) {
      const k = (t - 0.56) / 0.30;
      halfW = 11.0 * Math.cos(k * Math.PI * 0.42);
    } else {
      const k = (t - 0.86) / 0.14;
      halfW = 2.8 * (1.0 - k * 0.85);
    }
    const halfD = 2.2 + Math.sin(t * Math.PI) * 5.6;

    for (let z = Math.floor(cz - halfD - 1); z <= Math.ceil(cz + halfD + 1); z++) {
      for (let x = Math.floor(cx - halfW - 1); x <= Math.ceil(cx + halfW + 1); x++) {
        if (!grid.inBounds(x, y, z)) continue;
        const nx = (x - cx) / Math.max(0.5, halfW);
        const nz = (z - cz) / Math.max(0.5, halfD);
        // Faceted diamond-heart cross section
        const diamond = Math.abs(nx) * 0.88 + Math.abs(nz) * 0.88;
        const box = Math.max(Math.abs(nx), Math.abs(nz));
        if (diamond <= 1.08 && box <= 1.0) {
          // Luminous horizontal internal core strata
          const stratum = (y === 12 || y === 17 || y === 22) && box < 0.94;
          const heartCenter = Math.abs(y - cy) <= 2.4 && Math.abs(nx) <= 0.42 && Math.abs(nz) <= 0.95;
          if (heartCenter || stratum) {
            grid.set(x, y, z, heartCenter && Math.abs(nx) < 0.2 ? RUNE_WHITE : RUNE_AMBER, 'emissive_rune');
          } else {
            const edgeLit = diamond > 0.86 || t > 0.72;
            const col = edgeLit && nz > 0 ? STONE_SPEC : t > 0.45 ? STONE_LIGHT : t > 0.22 ? STONE_MID : STONE_DARK;
            grid.set(x, y, z, col, 'glass');
          }
        }
      }
    }
  }
}

function buildClawProngsAndCrown(grid, cx, cz) {
  // 4 riveted claw prongs sweeping from pedestal corners up the heartstone flanks
  const corners = [
    [-1, -1], [1, -1], [-1, 1], [1, 1],
  ];
  for (const [sx, sz] of corners) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = 5.0 + t * 22.2;
      const archX = 7.6 + Math.sin(t * Math.PI * 0.92) * 5.2 - t * 3.0;
      const archZ = 5.8 + Math.sin(t * Math.PI * 0.85) * 2.8 - t * 3.0;

      const px = cx + sx * archX;
      const pz = cz + sz * archZ;
      const thick = t < 0.3 ? 1.55 : t < 0.8 ? 1.28 : 1.08;

      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.hypot(dx, dz) > thick) continue;
          const gx = Math.round(px + dx);
          const gy = Math.round(y);
          const gz = Math.round(pz + dz);
          if (!grid.inBounds(gx, gy, gz)) continue;
          const isRivet = i % 10 === 0 && dz === 0 && dx === 0;
          if (isRivet) {
            grid.set(gx, gy, gz, BRASS_LIT, 'brass');
          } else {
            const isBrassTrim = t > 0.8 || i % 10 === 1;
            grid.set(gx, gy, gz, isBrassTrim ? BRASS_MAIN : METAL_BODY, isBrassTrim ? 'brass' : 'forged_metal');
          }
        }
      }
    }

    // Solid brace struts tying each claw firmly into the pedestal top & upper frame
    for (let r = 0; r <= 7; r++) {
      const gx = Math.round(cx + sx * (3 + r * 0.8));
      const gz = Math.round(cz + sz * (2 + r * 0.65));
      if (grid.inBounds(gx, 6, gz)) {
        grid.set(gx, 6, gz, METAL_RIDGE, 'forged_metal');
      }
    }
  }

  // Crown collar & upper spiked finial bridging all 4 claw tips
  for (let z = 0; z < grid.dimZ; z++) {
    for (let x = 0; x < grid.dimX; x++) {
      const dx = (x - cx) / 6.2;
      const dz = (z - cz) / 3.8;
      const d = Math.hypot(dx, dz);
      if (d >= 0.72 && d <= 1.12) {
        grid.set(x, 27, z, BRASS_MAIN, 'brass');
      }
    }
  }

  // Top spire finial above heartstone
  for (let y = 27; y <= 33; y++) {
    const r = y <= 28 ? 2.4 : y <= 30 ? 1.5 : 0.7;
    for (let z = Math.floor(cz - 2); z <= Math.ceil(cz + 2); z++) {
      for (let x = Math.floor(cx - 2); x <= Math.ceil(cx + 2); x++) {
        if (Math.hypot(x - cx, z - cz) <= r && grid.inBounds(x, y, z)) {
          const isGem = y === 30;
          grid.set(x, y, z, isGem ? RUNE_WHITE : y >= 31 ? BRASS_LIT : BRASS_MAIN, isGem ? 'emissive_rune' : 'brass');
        }
      }
    }
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(34, 34, 30, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const cx = 16.5;
  const cz = 14.5;

  buildOctagonalPedestal(grid, cx, cz);
  buildHeartstoneCore(grid, cx, cz);
  buildClawProngsAndCrown(grid, cx, cz);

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
