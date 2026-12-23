import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_spore_cluster_glow';
const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: ['fungus', 'plant', 'underdark', 'miasma', 'alchemy'],
  dropDimension: 'alchemy_gland',
  tierHint: 'mid',
  tierTintSupported: true,
  cookingCategory: 'elixir_catalyst',
  forgingCategory: 'spore_resin',
  baseStackMax: 50,
  elementTintChannels: ['emissive_rune'],
};

const SHROOM_COLORS = {
  soilDark: 0x2f241c,
  soilMid: 0x453528,
  soilWarm: 0x5c4635,
  mossDark: 0x284d2c,
  mossMid: 0x3b6e39,
  mossLight: 0x559148,
  stalkDark: 0x3e4d4f,
  stalkMid: 0x62787a,
  stalkPale: 0x8ea3a1,
  capDark: 0x2b365e,
  capMid: 0x3f5087,
  capLight: 0x5b6eb0,
  capEdge: 0x47a3b8,
  gillGlow: 0x3df2d8,
  gillHot: 0xbafff4,
  speckle: 0x7affea,
};

function placeMushroom(grid, cfg) {
  const { baseX, baseZ, height, leanX, leanZ, capR, capH, baseY } = cfg;

  // Curved tapering stalk from soil base to cap underside
  for (let s = 0; s <= height; s++) {
    const t = s / height;
    const bend = Math.sin(t * Math.PI * 0.72);
    const sx = baseX + leanX * bend;
    const sz = baseZ + leanZ * bend;
    const sy = baseY + s;
    const sr = Math.max(1.2, 2.3 - t * 1.0);

    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dz) <= sr) {
          const nearCap = t > 0.78;
          const color = nearCap
            ? SHROOM_COLORS.stalkPale
            : dx + dz > 0
              ? SHROOM_COLORS.stalkMid
              : SHROOM_COLORS.stalkDark;
          grid.set(Math.round(sx + dx), sy, Math.round(sz + dz), color, 'foliage');
        }
      }
    }
  }

  // Cap center coordinates at top of curved stalk
  const tipBend = Math.sin(Math.PI * 0.72);
  const cx = Math.round(baseX + leanX * tipBend);
  const cz = Math.round(baseZ + leanZ * tipBend);
  const cy = baseY + height;

  // Domed umbrella cap with bioluminescent gill underside & speckled rim
  for (let dy = -1; dy <= capH; dy++) {
    const t = Math.max(0, dy / capH);
    const layerR = dy < 0 ? capR * 0.92 : capR * Math.pow(1 - t * t, 0.56);
    for (let dz = -Math.ceil(capR) - 1; dz <= Math.ceil(capR) + 1; dz++) {
      for (let dx = -Math.ceil(capR) - 1; dx <= Math.ceil(capR) + 1; dx++) {
        const dist = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const scallop = dy <= 0 ? Math.sin(angle * 7) * 0.35 : 0;
        const maxR = layerR + scallop;

        if (dy < 0) {
          // Glowing radial gills under the umbrella
          if (dist <= maxR && dist >= 1.0) {
            const onGill = Math.abs(Math.sin(angle * 8)) > 0.32;
            if (onGill) {
              const hot = dist < maxR * 0.58;
              grid.set(cx + dx, cy + dy, cz + dz, hot ? SHROOM_COLORS.gillHot : SHROOM_COLORS.gillGlow, 'emissive_rune');
            }
          }
        } else if (dy === 0) {
          // Scalloped luminous cap rim + outer shell
          if (dist <= maxR) {
            if (dist > maxR - 1.35) {
              grid.set(cx + dx, cy + dy, cz + dz, SHROOM_COLORS.capEdge, 'emissive_rune');
            } else {
              const spoke = Math.abs(Math.sin(angle * 8)) > 0.4;
              grid.set(cx + dx, cy + dy, cz + dz, spoke ? SHROOM_COLORS.gillGlow : SHROOM_COLORS.gillHot, 'emissive_rune');
            }
          }
        } else {
          // Upper dome shell
          if (dist <= maxR) {
            const hash = Math.abs((cx + dx) * 13 + (cz + dz) * 17 + dy * 7) % 13;
            const isSpeckle = hash === 0 && dist > 1.0;
            if (isSpeckle) {
              grid.set(cx + dx, cy + dy, cz + dz, SHROOM_COLORS.speckle, 'emissive_rune');
            } else {
              const c = dy >= capH - 1
                ? SHROOM_COLORS.capLight
                : dx + dz > 1
                  ? SHROOM_COLORS.capMid
                  : SHROOM_COLORS.capDark;
              grid.set(cx + dx, cy + dy, cz + dz, c, 'foliage');
            }
          }
        }
      }
    }
  }
}

function sculptSporeCluster() {
  const dimX = 33;
  const dimY = 31;
  const dimZ = 31;
  const cx = 16;
  const cz = 15;
  const materialKeys = ['foliage', 'emissive_rune', 'soil'];
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys,
  });

  // Irregular mossy soil crumb mound anchored solidly at y = 0
  for (let y = 0; y <= 5; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = (x - cx) / 10.6;
        const dz = (z - cz) / 9.8;
        const lobeNoise = Math.sin(x * 0.45 + z * 0.3) * 0.12 + Math.cos(z * 0.55 - x * 0.25) * 0.1;
        const radiusLimit = 1.0 - y * 0.11 + lobeNoise;
        const d = Math.hypot(dx, dz);
        if (d <= radiusLimit) {
          if (y >= 3 && (d > radiusLimit - 0.28 || (x + z) % 2 === 0)) {
            const mossColor = y === 5
              ? SHROOM_COLORS.mossLight
              : (x * 3 + z) % 4 === 0
                ? SHROOM_COLORS.mossDark
                : SHROOM_COLORS.mossMid;
            grid.set(x, y, z, mossColor, 'foliage');
          } else {
            const soilColor = y === 0
              ? SHROOM_COLORS.soilDark
              : (x + y + z) % 3 === 0
                ? SHROOM_COLORS.soilWarm
                : SHROOM_COLORS.soilMid;
            grid.set(x, y, z, soilColor, 'soil');
          }
        }
      }
    }
  }

  // Rooted trio of tiered bioluminescent mushrooms
  placeMushroom(grid, {
    baseX: cx - 1,
    baseZ: cz - 1,
    baseY: 4,
    height: 19,
    leanX: 3.4,
    leanZ: -2.2,
    capR: 7.4,
    capH: 6,
  });

  placeMushroom(grid, {
    baseX: cx - 4,
    baseZ: cz + 2,
    baseY: 4,
    height: 12,
    leanX: -4.2,
    leanZ: 2.0,
    capR: 5.5,
    capH: 4,
  });

  placeMushroom(grid, {
    baseX: cx + 4,
    baseZ: cz + 3,
    baseY: 4,
    height: 7,
    leanX: 3.0,
    leanZ: 2.4,
    capR: 3.6,
    capH: 3,
  });

  // Tiny glowing moss spore nodules dotted onto the soil bed
  const spores = [
    [cx - 6, 4, cz - 3],
    [cx + 6, 4, cz - 2],
    [cx + 1, 5, cz + 6],
    [cx - 2, 5, cz - 6],
  ];
  for (const [sx, sy, sz] of spores) {
    grid.set(sx, sy, sz, SHROOM_COLORS.gillGlow, 'emissive_rune');
    grid.set(sx, Math.max(0, sy - 1), sz, SHROOM_COLORS.mossMid, 'foliage');
  }

  grid.voxelSize = grid.voxelSizeMeters;
  grid.originX = 0;
  grid.originY = 0;
  grid.originZ = 0;
  return grid;
}

export function build(ctx = {}) {
  const base = sculptSporeCluster();
  const activeGrid = (ctx.lodLevel ?? 0) >= 1 ? base.downsample(2) : base;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;
  const materialKeys = [...activeGrid.materialKeys];
  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    lodLevel: 0,
    materialKeys,
  });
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
  name: 'Glowing Spore Cluster',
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
