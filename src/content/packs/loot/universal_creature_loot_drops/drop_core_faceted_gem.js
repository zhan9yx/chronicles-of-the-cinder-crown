import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_core_faceted_gem';
const ENTRY_NAME = 'Faceted Elemental Core Gem';
const VS = 0.008;
const MATERIAL_KEYS = Object.freeze(['glass', 'brass', 'emissive_rune']);

export const lootMetadata = {
  taxonomyTags: [
    'elemental',
    'golem',
    'arcane',
    'crystal',
  ],
  dropDimension: 'elemental_core',
  tierHint: 'mid',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'core_mid',
  baseStackMax: 50,
  elementTintChannels: [
    'glass',
    'emissive_rune',
  ],
};

const BRASS_DARK = 0x6b4e1e;
const BRASS_MID = 0x9e7630;
const BRASS_BRIGHT = 0xc99c45;
const BRASS_HIGHLIGHT = 0xe3be6b;

const GEM_FACETS = [
  0x18617a,
  0x21809e,
  0x2ea0bf,
  0x4ec4df,
  0x84e3f5,
  0xbbf6ff,
];
const RUNE_GLOW = [0x6bf7ff, 0xb8fcff, 0xf0ffff];

function layCradleRing(grid, cx, cz) {
  for (let y = 0; y <= 3; y++) {
    const outer = y === 0 ? 7.6 : y === 1 ? 8.2 : 7.4;
    const inner = y <= 1 ? 4.4 : 4.8;
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d >= inner && d <= outer) {
          const isRim = d >= outer - 0.9 || y === 3;
          const color = y === 0 ? BRASS_DARK : isRim ? BRASS_BRIGHT : BRASS_MID;
          grid.set(x, y, z, color, 'brass');
        }
      }
    }
  }

  // Central seat cup so octahedron pavilion anchors firmly
  for (let y = 0; y <= 5; y++) {
    const r = y <= 1 ? 4.6 : y <= 3 ? 3.5 : 2.6;
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          grid.set(x, y, z, y === 0 ? BRASS_DARK : BRASS_MID, 'brass');
        }
      }
    }
  }
}

function sculptOctaGem(grid, cx, gemCenterY, cz) {
  const halfH = 12.0;
  const girdleR = 9.2;

  for (let y = Math.floor(gemCenterY - halfH); y <= Math.ceil(gemCenterY + halfH); y++) {
    if (y < 4 || y >= grid.dimY) continue;
    const dy = y - gemCenterY;
    const ady = Math.abs(dy);
    const layerRatio = 1.0 - ady / halfH;
    if (layerRatio <= 0) continue;

    // Slight bevel around girdle for cut-gem elegance
    const rLimit = Math.min(girdleR, layerRatio * (girdleR + 0.55));
    const pad = Math.ceil(rLimit) + 1;

    for (let z = Math.floor(cz - pad); z <= Math.ceil(cz + pad); z++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        if (!grid.inBounds(x, y, z)) continue;
        const dx = x - cx;
        const dz = z - cz;
        const manhattan = Math.abs(dx) + Math.abs(dz);
        const chamfer = Math.max(Math.abs(dx), Math.abs(dz)) * 1.18;
        const dist = Math.max(manhattan * 0.78, chamfer * 0.72);
        if (dist <= rLimit) {
          const isGirdle = ady <= 0.7;
          const isFacetEdge = Math.abs(dist - rLimit) < 0.85 || Math.abs(Math.abs(dx) - Math.abs(dz)) < 0.6;
          const isHeartGlow = ady <= 2.6 && Math.abs(dx) + Math.abs(dz) <= 2.8;
          const isGirdleRune = isGirdle && Math.abs(dist - rLimit) < 0.75 && ((Math.round(dx) + Math.round(dz)) % 3 === 0);

          if (isHeartGlow || isGirdleRune) {
            grid.set(x, y, z, ady <= 1.2 ? RUNE_GLOW[2] : RUNE_GLOW[0], 'emissive_rune');
          } else {
            const quad = (dx >= 0 ? 1 : 0) + (dz >= 0 ? 2 : 0);
            const upper = dy > 0 ? 1 : 0;
            let fi = (quad + upper) % 4;
            if (isFacetEdge) fi = Math.min(GEM_FACETS.length - 1, fi + 2);
            if (dy < -5) fi = Math.max(0, fi - 1);
            grid.set(x, y, z, GEM_FACETS[fi], 'glass');
          }
        }
      }
    }
  }
}

function attachThreeProngs(grid, cx, cz) {
  const prongAngles = [Math.PI * 0.5, Math.PI * 0.5 + (Math.PI * 2) / 3, Math.PI * 0.5 + (Math.PI * 4) / 3];
  for (const ang of prongAngles) {
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    const px = -uz;
    const pz = ux;

    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = 1.0 + t * 18.0;
      let radial;
      if (t < 0.65) {
        const k = t / 0.65;
        radial = 7.1 + Math.sin(k * Math.PI * 0.5) * 3.1;
      } else {
        const k = (t - 0.65) / 0.35;
        radial = 10.2 - k * 2.1;
      }
      const bx = cx + ux * radial;
      const bz = cz + uz * radial;
      const width = t > 0.88 ? 1.4 : 1.12;

      for (let w = -1; w <= 1; w++) {
        for (let d = -1; d <= 1; d++) {
          if (Math.hypot(w, d) > width) continue;
          const gx = Math.round(bx + px * w + ux * d * 0.65);
          const gy = Math.round(y);
          const gz = Math.round(bz + pz * w + uz * d * 0.65);
          if (grid.inBounds(gx, gy, gz)) {
            const col = t > 0.88 ? BRASS_HIGHLIGHT : t > 0.45 ? BRASS_BRIGHT : BRASS_MID;
            grid.set(gx, gy, gz, col, 'brass');
          }
        }
      }
    }

    // Small inward lug connecting prong waist solidly into cradle ring and gem girdle
    for (let r = 3; r <= 9; r++) {
      const gx = Math.round(cx + ux * r);
      const gz = Math.round(cz + uz * r);
      if (grid.inBounds(gx, 2, gz)) {
        grid.set(gx, 2, gz, BRASS_DARK, 'brass');
      }
    }
    for (let r = 7; r <= 10; r++) {
      const gx = Math.round(cx + ux * r);
      const gz = Math.round(cz + uz * r);
      if (grid.inBounds(gx, 14, gz)) {
        grid.set(gx, 14, gz, BRASS_BRIGHT, 'brass');
      }
    }
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(28, 30, 28, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const cx = 13.5;
  const cz = 13.5;

  layCradleRing(grid, cx, cz);
  sculptOctaGem(grid, cx, 16.0, cz);
  attachThreeProngs(grid, cx, cz);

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
