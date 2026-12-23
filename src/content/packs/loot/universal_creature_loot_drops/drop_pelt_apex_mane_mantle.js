import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_pelt_apex_mane_mantle';
const VS = 0.012;
const MATERIAL_KEYS = ['fur', 'fabric', 'brass'];

export const lootMetadata = {
  taxonomyTags: [
    'apex',
    'beast',
    'predator',
    'mammal',
  ],
  dropDimension: 'hide_pelt_scale',
  tierHint: 'high_apex',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'apex_pelt',
  baseStackMax: 20,
  elementTintChannels: [
    'fur',
    'fabric',
  ],
};

const MANE_TONES = [
  0x3f2414,
  0x57311b,
  0x724022,
  0x8e532b,
  0xa96935,
  0xc48242,
  0xd99e57,
  0xe8b976,
];

const MANTLE_HIDE = [
  0x2f1816,
  0x42211e,
  0x562b26,
  0x6b362f,
  0x7f4239,
];

const BRASS_TONES = [
  0x8c6926,
  0xa87f2f,
  0xc4973c,
  0xdfb152,
  0xf0c96f,
];

function hash3(x, y, z) {
  let v = (x * 49157 + y * 98317 + z * 196613) | 0;
  v = ((v >>> 13) ^ v) * 1274126177;
  return (((v >>> 16) ^ v) >>> 0) / 4294967296;
}

function sampleMane(x, y, z, tierRatio, tipBonus = 0) {
  const streak = Math.sin(x * 0.48 + z * 0.25) * 0.14;
  const jitter = (hash3(x, y, z) - 0.5) * 0.18;
  const val = Math.max(0, Math.min(1, tierRatio * 0.65 + tipBonus + streak + jitter));
  return MANE_TONES[Math.min(MANE_TONES.length - 1, Math.floor(val * MANE_TONES.length))];
}

function sampleHide(x, y, z, shade = 0) {
  const u = Math.max(0, Math.min(1, 0.46 + shade + (hash3(x, y + 7, z) - 0.5) * 0.34));
  return MANTLE_HIDE[Math.min(MANTLE_HIDE.length - 1, Math.floor(u * MANTLE_HIDE.length))];
}

function sampleBrass(x, y, z, shine = 0) {
  const u = Math.max(0, Math.min(1, 0.52 + shine + (hash3(x + 3, y, z + 5) - 0.5) * 0.24));
  return BRASS_TONES[Math.min(BRASS_TONES.length - 1, Math.floor(u * BRASS_TONES.length))];
}

function sculptApexManeMantle() {
  const dimX = 35;
  const dimY = 20;
  const dimZ = 28;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 17;
  const cz = 13.5;

  // 1. Folded heavy oxblood backing hide base (S-fold stacked mantle silhouette)
  for (let x = 3; x <= 31; x += 1) {
    const nx = (x - cx) / 14.5;
    if (Math.abs(nx) > 1.0) continue;

    const halfWidthZ = 10.5 * Math.sqrt(Math.max(0.05, 1 - nx * nx * 0.72));
    for (let z = 3; z <= 24; z += 1) {
      const dz = z - cz;
      if (Math.abs(dz) > halfWidthZ) continue;

      const arch = Math.cos(nx * 1.25) * 2.2;
      const backRoll = dz < -2 ? Math.cos(((dz + 2) / 9) * Math.PI * 0.5) * 2.8 : 0;
      const topY = Math.min(dimY - 8, Math.round(7.5 + arch + backRoll));

      for (let y = 0; y <= topY; y += 1) {
        // S-fold horizontal seam notch along the rear (-Z) side
        if (dz < -6.5 && y === 4 && Math.abs(nx) < 0.85) continue;
        const isBottomFold = y <= 1;
        const shade = isBottomFold ? -0.22 : (y === topY ? 0.14 : -0.05);
        grid.set(x, y, z, sampleHide(x, y, z, shade), 'fabric');
      }
    }
  }

  // 2. Three overlapping radial crowns of heroic swept mane ruff tufts
  const tiers = [
    { baseY: 6.5, rMin: 3.0, rMax: 15.2, lobes: 11, height: 4.5, zBias: -1.8, tBias: 0.18 },
    { baseY: 9.5, rMin: 1.5, rMax: 13.0, lobes: 9, height: 4.8, zBias: 0.4, tBias: 0.44 },
    { baseY: 12.6, rMin: 0.0, rMax: 9.6, lobes: 7, height: 4.4, zBias: 2.0, tBias: 0.70 },
  ];

  for (const tier of tiers) {
    for (let x = 1; x < dimX - 1; x += 1) {
      for (let z = 1; z < dimZ - 1; z += 1) {
        const dx = (x - cx) * 0.92;
        const dz = (z - (cz + tier.zBias)) * 1.12;
        const dist = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);

        // Flame-like sculpted mane spikes flaring outward
        const spike = Math.pow(Math.abs(Math.cos(angle * tier.lobes * 0.5)), 1.5);
        const edgeR = tier.rMax * (0.76 + spike * 0.28);
        if (dist > edgeR || dist < tier.rMin * 0.5) continue;

        const norm = dist / Math.max(0.01, edgeR);
        const domeH = Math.cos(norm * Math.PI * 0.48) * tier.height;
        const ridgeH = spike * 2.0 * (1 - norm * 0.35);
        const topY = Math.min(dimY - 2, Math.round(tier.baseY + domeH + ridgeH));
        const botY = Math.max(1, Math.round(tier.baseY - 1.5 - (1 - norm) * 1.5));

        for (let y = botY; y <= topY; y += 1) {
          const isCrest = y >= topY - 1 || (norm > 0.84 && spike > 0.55);
          const col = sampleMane(x, y, z, tier.tBias + (1 - norm) * 0.22, isCrest ? 0.24 : 0.0);
          grid.set(x, y, z, col, 'fur');
        }
      }
    }
  }

  // Swept front mane beard tips curling gracefully toward +Z
  for (let x = 8; x <= 26; x += 2) {
    const centerFactor = 1 - Math.abs(x - cx) / 11;
    const tipZ = Math.min(dimZ - 1, Math.round(21 + centerFactor * 5.2));
    for (let z = 19; z <= tipZ; z += 1) {
      const f = (z - 19) / Math.max(1, tipZ - 19);
      const yBase = Math.round(7 - f * 4.5);
      for (let dy = 0; dy <= 2; dy += 1) {
        const y = Math.max(1, Math.min(dimY - 1, yBase + dy));
        grid.set(x, y, z, sampleMane(x, y, z, 0.72, f * 0.25), 'fur');
        if (x + 1 < dimX - 1 && f < 0.7) {
          grid.set(x + 1, y, z, sampleMane(x + 1, y, z, 0.62, f * 0.2), 'fur');
        }
      }
    }
  }

  // 3. Heavy leather retaining straps crossing left and right flanks
  for (const sx of [9, 10, 24, 25]) {
    for (let z = 4; z <= 22; z += 1) {
      let topFound = -1;
      for (let y = dimY - 1; y >= 1; y -= 1) {
        if (grid.isSolid(sx, y, z)) {
          topFound = y;
          break;
        }
      }
      if (topFound < 2) continue;
      const strapY = Math.min(dimY - 1, topFound + 1);
      grid.set(sx, strapY, z, sampleHide(sx, strapY, z, 0.16), 'fabric');
      // Brass stud rivets along the heavy leather straps
      if (z % 5 === 0 && (sx === 9 || sx === 24)) {
        grid.set(sx, strapY, z, sampleBrass(sx, strapY, z, 0.18), 'brass');
      }
    }
  }

  // Central strap band leading into the gilded retaining ring
  for (let x = 10; x <= 24; x += 1) {
    const zMid = 15;
    let topY = -1;
    for (let y = dimY - 1; y >= 1; y -= 1) {
      if (grid.isSolid(x, y, zMid)) {
        topY = y;
        break;
      }
    }
    if (topY > 3) {
      grid.set(x, Math.min(dimY - 1, topY + 1), zMid, sampleHide(x, topY, zMid, 0.12), 'fabric');
      grid.set(x, Math.min(dimY - 1, topY + 1), zMid + 1, sampleHide(x, topY, zMid + 1, -0.02), 'fabric');
    }
  }

  // 4. Dark leather collar pad framing an ornate raised gilded brass retaining ring
  const ringCX = 17;
  const ringCZ = 15;
  const padBaseY = 15;
  for (let dx = -6; dx <= 6; dx += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 5.8) continue;
      const rx = ringCX + dx;
      const rz = ringCZ + dz;
      for (let y = 11; y <= padBaseY; y += 1) {
        if (y === padBaseY || !grid.isSolid(rx, y, rz)) {
          grid.set(rx, y, rz, sampleHide(rx, y, rz, -0.22), 'fabric');
        }
      }
    }
  }
  const ringBaseY = 16;
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 2.5 || r > 4.9) continue;
      const rx = ringCX + dx;
      const rz = ringCZ + dz;
      const isHighlight = r > 3.2 && r < 4.2;
      const topR = isHighlight ? 2 : 1;
      for (let dy = 0; dy <= topR; dy += 1) {
        const ry = Math.min(dimY - 1, ringBaseY + dy);
        grid.set(rx, ry, rz, sampleBrass(rx, ry, rz, isHighlight ? 0.35 : -0.18), 'brass');
      }
    }
  }

  // Ensure crisp y = 0 contact across the folded hide base
  for (let x = 6; x <= 28; x += 1) {
    for (let z = 6; z <= 20; z += 1) {
      if (grid.isSolid(x, 1, z) && !grid.isSolid(x, 0, z)) {
        grid.set(x, 0, z, sampleHide(x, 0, z, -0.25), 'fabric');
      }
    }
  }

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx.lodLevel) || 0;
  const grid = sculptApexManeMantle();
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
  name: 'Apex Mane Mantle',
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
