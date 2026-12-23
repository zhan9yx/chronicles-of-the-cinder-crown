import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_sac_flame_frost_organ';
const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: ['elemental', 'drake', 'slime', 'beast', 'alchemy'],
  dropDimension: 'alchemy_gland',
  tierHint: 'mid_high',
  tierTintSupported: true,
  cookingCategory: 'elixir_catalyst',
  forgingCategory: 'elemental_organ',
  baseStackMax: 50,
  elementTintChannels: ['fabric', 'glaze', 'emissive_rune'],
};

const ORGAN_COLORS = {
  sacDark: 0x3b1f2e,
  sacMid: 0x5c2c40,
  sacWarm: 0x7d3b52,
  sacRidge: 0x9c4d63,
  veinDark: 0x261a36,
  veinMid: 0x3f2e59,
  veinGlaze: 0x5f4680,
  stalkRoot: 0x452630,
  emberDeep: 0xd9481c,
  emberBright: 0xff8a2b,
  emberHot: 0xffe066,
  frostDeep: 0x2084b8,
  frostBright: 0x5cd6ff,
  frostHot: 0xc2f5ff,
};

function paintElementalOrgan() {
  const dimX = 31;
  const dimY = 28;
  const dimZ = 29;
  const cx = 15;
  const cz = 14;
  const materialKeys = ['fabric', 'glaze', 'emissive_rune'];
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys,
  });

  // Two slightly asymmetric fused gland lobes
  const lobes = [
    { x: cx - 3.6, y: 12.2, z: cz + 0.8, rx: 8.6, ry: 9.8, rz: 8.4, polarity: 'fire' },
    { x: cx + 4.0, y: 11.4, z: cz - 1.0, rx: 7.8, ry: 9.0, rz: 7.9, polarity: 'frost' },
  ];

  // Carve ribbed organic sac body
  for (let y = 2; y <= 26; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        let best = -99;
        let polarity = 'fire';
        for (const lobe of lobes) {
          const dx = (x - lobe.x) / lobe.rx;
          const dy = (y - lobe.y) / lobe.ry;
          const dz = (z - lobe.z) / lobe.rz;
          const ang = Math.atan2(dz, dx);
          // Organic vertical ribs around each lobe
          const rib = Math.cos(ang * 7 + y * 0.14) * 0.09;
          const val = 1.0 - Math.sqrt(dx * dx + dy * dy + dz * dz) + rib;
          if (val > best) {
            best = val;
            polarity = lobe.polarity;
          }
        }
        if (best <= 0) continue;

        // Recessed diagonal core slit along both flanks showing glowing elemental energy
        const onFireSlit = x < cx - 1 && Math.abs((y - 12) + (z - cz) * 0.6) < 1.35 && Math.abs(x - (cx - 10)) < 5;
        const onFrostSlit = x > cx + 1 && Math.abs((y - 11.5) - (z - cz) * 0.55) < 1.35 && Math.abs(x - (cx + 10)) < 5;

        if (best < 0.14 && (onFireSlit || onFrostSlit)) {
          // Carve recessed groove outer layer to reveal inner glow
          continue;
        }

        if (best >= 0.14 && best < 0.34 && (onFireSlit || onFrostSlit)) {
          const hot = best > 0.22;
          const c = onFireSlit
            ? (hot ? ORGAN_COLORS.emberHot : ORGAN_COLORS.emberBright)
            : (hot ? ORGAN_COLORS.frostHot : ORGAN_COLORS.frostBright);
          grid.set(x, y, z, c, 'emissive_rune');
          continue;
        }

        // Branching surface vein cords
        const veinWave = Math.abs(Math.sin(x * 0.42 + y * 0.28) + Math.cos(z * 0.48 - y * 0.22));
        if (best < 0.13 && veinWave < 0.24) {
          const c = y > 14 ? ORGAN_COLORS.veinGlaze : ORGAN_COLORS.veinMid;
          grid.set(x, y, z, c, 'glaze');
        } else if (best < 0.26) {
          const ridge = Math.sin(x * 0.5 + z * 0.5 + y * 0.3);
          const color = ridge > 0.55
            ? ORGAN_COLORS.sacRidge
            : ridge > -0.2
              ? ORGAN_COLORS.sacWarm
              : ORGAN_COLORS.sacMid;
          grid.set(x, y, z, color, 'fabric');
        } else {
          const innerCore = polarity === 'fire' ? ORGAN_COLORS.emberDeep : ORGAN_COLORS.frostDeep;
          grid.set(x, y, z, best > 0.45 ? innerCore : ORGAN_COLORS.sacDark, best > 0.45 ? 'emissive_rune' : 'fabric');
        }
      }
    }
  }

  // Thick basal arterial stalks anchoring the organ cleanly to y = 0
  for (let y = 0; y <= 6; y++) {
    const spread = Math.max(0, 1 - y / 6);
    const radius = 3.2 + spread * 3.8;
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx * 0.85, dz * 1.15);
        if (d <= radius) {
          const color = y === 0
            ? ORGAN_COLORS.stalkRoot
            : d > radius - 1.1
              ? ORGAN_COLORS.veinDark
              : ORGAN_COLORS.sacMid;
          grid.set(x, y, z, color, d > radius - 1.1 ? 'glaze' : 'fabric');
        }
      }
    }
  }

  // Twin upper duct nozzles (flared intake tubes) on crest of each lobe
  const ducts = [
    { x0: cx - 5, z0: cz + 1, y0: 20, h: 6, slant: -0.35, color: ORGAN_COLORS.emberBright },
    { x0: cx + 5, z0: cz - 1, y0: 19, h: 6, slant: 0.35, color: ORGAN_COLORS.frostBright },
  ];
  for (const duct of ducts) {
    for (let s = 0; s < duct.h; s++) {
      const y = duct.y0 + s;
      const sx = duct.x0 + s * duct.slant;
      const rOuter = 2.6 + (s >= duct.h - 2 ? 0.65 : 0);
      const rInner = 1.25;
      for (let dz = -4; dz <= 4; dz++) {
        for (let dx = -4; dx <= 4; dx++) {
          const dist = Math.hypot(dx, dz);
          const gx = Math.round(sx + dx);
          const gz = Math.round(duct.z0 + dz);
          if (dist <= rOuter && dist >= rInner) {
            grid.set(gx, y, gz, s >= duct.h - 1 ? ORGAN_COLORS.veinGlaze : ORGAN_COLORS.veinMid, 'glaze');
          } else if (dist < rInner && s <= duct.h - 2) {
            grid.set(gx, y, gz, duct.color, 'emissive_rune');
          }
        }
      }
    }
  }

  // Subtle center sternum glow seam joining the two elemental chambers
  for (let y = 8; y <= 17; y++) {
    const glow = (y % 2 === 0) ? ORGAN_COLORS.emberHot : ORGAN_COLORS.frostHot;
    grid.set(cx, y, cz + 7, glow, 'emissive_rune');
    grid.set(cx, y, cz - 7, glow, 'emissive_rune');
  }

  grid.voxelSize = grid.voxelSizeMeters;
  grid.originX = 0;
  grid.originY = 0;
  grid.originZ = 0;
  return grid;
}

export function build(ctx = {}) {
  const sourceGrid = paintElementalOrgan();
  const activeGrid = (ctx.lodLevel ?? 0) >= 1 ? sourceGrid.downsample(2) : sourceGrid;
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
  name: 'Elemental Organ Sac',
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
