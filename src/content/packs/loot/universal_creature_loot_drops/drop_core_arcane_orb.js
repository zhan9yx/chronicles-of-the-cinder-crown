import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_core_arcane_orb';
const ENTRY_NAME = 'Armillary Arcane Core Orb';
const VS = 0.008;
const MATERIAL_KEYS = Object.freeze(['brass', 'forged_metal', 'glass', 'emissive_rune']);

export const lootMetadata = {
  taxonomyTags: [
    'elemental',
    'arcane',
    'boss',
    'construct',
  ],
  dropDimension: 'elemental_core',
  tierHint: 'high',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'core_high',
  baseStackMax: 50,
  elementTintChannels: [
    'glass',
    'emissive_rune',
  ],
};

const IRON_DARK = 0x2a2e36;
const IRON_MID = 0x424854;
const IRON_EDGE = 0x5c6473;
const BRASS_SHADOW = 0x73521e;
const BRASS_GOLD = 0xb58835;
const BRASS_GLEAM = 0xdfb75f;
const ORB_GLASS_DEEP = 0x1e4d8c;
const ORB_GLASS_MID = 0x2f74c4;
const ORB_GLASS_LIGHT = 0x5ba3eb;
const RUNE_CORE = 0x62f2ff;
const RUNE_BRIGHT = 0xc9fbff;
const RUNE_SPARK = 0xf4ffff;

function buildTriadPedestal(grid, cx, cz) {
  // Grounded flared circular base ring at y = 0..2
  for (let y = 0; y <= 2; y++) {
    const outer = y === 0 ? 11.2 : y === 1 ? 10.6 : 9.6;
    const inner = y === 0 ? 6.2 : 6.8;
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d >= inner && d <= outer) {
          const isTrim = y === 2 && d >= outer - 1.1;
          grid.set(x, y, z, isTrim ? BRASS_GOLD : y === 0 ? IRON_DARK : IRON_MID, isTrim ? 'brass' : 'forged_metal');
        }
      }
    }
  }

  // Triad strut legs curving inward to central orb cup
  for (let leg = 0; leg < 3; leg++) {
    const ang = leg * ((Math.PI * 2) / 3) + 0.35;
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    const px = -uz;
    const pz = ux;

    for (let step = 0; step <= 24; step++) {
      const t = step / 24;
      const y = 1.0 + t * 8.5;
      const radial = 9.5 * (1.0 - t) + 3.2 * t;
      for (let w = -1; w <= 1; w++) {
        for (let h = -1; h <= 0; h++) {
          const gx = Math.round(cx + ux * radial + px * w);
          const gy = Math.round(y + h);
          const gz = Math.round(cz + uz * radial + pz * w);
          if (grid.inBounds(gx, gy, gz)) {
            const brassCap = Math.abs(w) === 1 && t > 0.4;
            grid.set(gx, gy, gz, brassCap ? BRASS_SHADOW : t > 0.7 ? IRON_EDGE : IRON_MID, brassCap ? 'brass' : 'forged_metal');
          }
        }
      }
    }
  }

  // Central cup cradling the bottom of the arcane orb
  for (let y = 7; y <= 11; y++) {
    const r = y === 7 ? 3.8 : y === 8 ? 5.1 : y === 9 ? 6.2 : 6.8;
    const inner = y <= 8 ? 0 : y === 9 ? 2.4 : 4.2;
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d >= inner && d <= r) {
          const brassCollar = y === 11;
          grid.set(x, y, z, brassCollar ? BRASS_GOLD : IRON_DARK, brassCollar ? 'brass' : 'forged_metal');
        }
      }
    }
  }
}

function buildInnerOrb(grid, cx, cy, cz) {
  const radius = 8.4;
  for (let y = Math.floor(cy - radius); y <= Math.ceil(cy + radius); y++) {
    for (let z = Math.floor(cz - radius); z <= Math.ceil(cz + radius); z++) {
      for (let x = Math.floor(cx - radius); x <= Math.ceil(cx + radius); x++) {
        if (!grid.inBounds(x, y, z)) continue;
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        const d = Math.hypot(dx, dy, dz);
        if (d <= radius) {
          const onEquatorialBand = Math.abs(dy) <= 1.25 && d >= radius - 1.5;
          const onMeridianVein = Math.abs(dx) <= 0.9 && Math.abs(dy) <= 5.8 && d >= radius - 1.4;
          const isSpark = d >= radius - 1.2 && Math.sin(dx * 1.4 + dy * 1.1 - dz * 1.3) > 0.86;
          if (onEquatorialBand || onMeridianVein) {
            grid.set(x, y, z, Math.abs(dy) <= 0.5 ? RUNE_BRIGHT : RUNE_CORE, 'emissive_rune');
          } else if (isSpark) {
            grid.set(x, y, z, RUNE_SPARK, 'emissive_rune');
          } else {
            const normY = (dy + radius) / (radius * 2);
            const col = normY > 0.66 ? ORB_GLASS_LIGHT : normY > 0.34 ? ORB_GLASS_MID : ORB_GLASS_DEEP;
            grid.set(x, y, z, col, 'glass');
          }
        }
      }
    }
  }
}

function plotArmillaryBand(grid, cx, cy, cz, radius, thickness, halfWidth, tiltX, tiltZ, notchEvery) {
  const cxRot = Math.cos(tiltX);
  const sxRot = Math.sin(tiltX);
  const czRot = Math.cos(tiltZ);
  const szRot = Math.sin(tiltZ);

  const steps = 160;
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const isStud = notchEvery > 0 && i % notchEvery === 0;
    const lx = Math.cos(theta) * radius;
    const lz = Math.sin(theta) * radius;

    for (let w = -halfWidth; w <= halfWidth; w++) {
      for (let t = 0; t <= thickness; t++) {
        const rr = radius + t;
        const rx0 = (lx / radius) * rr;
        const rz0 = (lz / radius) * rr;
        const ry0 = w;

        // Rotate around X
        const y1 = ry0 * cxRot - rz0 * sxRot;
        const z1 = ry0 * sxRot + rz0 * cxRot;
        const x1 = rx0;

        // Rotate around Z
        const x2 = x1 * czRot - y1 * szRot;
        const y2 = x1 * szRot + y1 * czRot;
        const z2 = z1;

        const gx = Math.round(cx + x2);
        const gy = Math.round(cy + y2);
        const gz = Math.round(cz + z2);
        if (!grid.inBounds(gx, gy, gz)) continue;

        if (isStud && t === thickness && w === 0) {
          grid.set(gx, gy, gz, RUNE_CORE, 'emissive_rune');
        } else {
          const col = t === thickness ? BRASS_GLEAM : Math.abs(w) === halfWidth ? BRASS_SHADOW : BRASS_GOLD;
          grid.set(gx, gy, gz, col, 'brass');
        }
      }
    }
  }
}

function weldGimbalPins(grid, cx, cy, cz) {
  // Connect equatorial armillary ring to inner orb at 4 cardinal points
  const dirs = [
    [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1],
  ];
  for (const [ux, uy, uz] of dirs) {
    for (let r = 7; r <= 12; r++) {
      const gx = Math.round(cx + ux * r);
      const gy = Math.round(cy + uy * r);
      const gz = Math.round(cz + uz * r);
      if (grid.inBounds(gx, gy, gz)) {
        grid.set(gx, gy, gz, r >= 11 ? BRASS_GLEAM : IRON_EDGE, r >= 11 ? 'brass' : 'forged_metal');
      }
    }
  }
  // North pole brass finial pin bridging vertical meridian rings down to top of orb
  for (let y = Math.round(cy + 7); y <= Math.round(cy + 14); y++) {
    if (!grid.inBounds(Math.round(cx), y, Math.round(cz))) continue;
    grid.set(Math.round(cx), y, Math.round(cz), y >= cy + 13 ? BRASS_GLEAM : BRASS_GOLD, 'brass');
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(34, 35, 34, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const cx = 16.5;
  const cy = 19.0;
  const cz = 16.5;

  buildTriadPedestal(grid, cx, cz);
  buildInnerOrb(grid, cx, cy, cz);

  // Horizontal equatorial armillary ring
  plotArmillaryBand(grid, cx, cy, cz, 11.2, 1, 1, 0.0, 0.0, 20);
  // Two intersecting tilted meridian armillary rings
  plotArmillaryBand(grid, cx, cy, cz, 11.6, 1, 0.8, Math.PI * 0.48, 0.32, 24);
  plotArmillaryBand(grid, cx, cy, cz, 12.2, 1, 0.8, Math.PI * 0.48, -0.95, 24);

  weldGimbalPins(grid, cx, cy, cz);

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
