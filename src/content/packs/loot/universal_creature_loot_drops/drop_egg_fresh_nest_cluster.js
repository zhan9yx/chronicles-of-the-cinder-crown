import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_egg_fresh_nest_cluster';

const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: [
    'avian',
    'reptile',
    'bird',
    'edible',
  ],
  dropDimension: 'raw_culinary',
  tierHint: 'low_mid',
  tierTintSupported: true,
  cookingCategory: 'egg',
  forgingCategory: null,
  baseStackMax: 99,
  elementTintChannels: [],
};

const TWIG_TONES = [
  0x4f3622,
  0x65452b,
  0x7c5737,
  0x946b44,
  0xac8255,
  0xc49c69,
];

function mixHex(cA, cB, alpha) {
  const k = Math.max(0, Math.min(1, alpha));
  const r = Math.round(((cA >>> 16) & 255) * (1 - k) + ((cB >>> 16) & 255) * k);
  const g = Math.round(((cA >>> 8) & 255) * (1 - k) + ((cB >>> 8) & 255) * k);
  const b = Math.round((cA & 255) * (1 - k) + (cB & 255) * k);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function cellRand(x, y, z, seed) {
  let v = ((x * 92837111) ^ (y * 689287499) ^ (z * 283923481) ^ (seed * 19349663)) >>> 0;
  v = Math.imul(v ^ (v >>> 13), 0x85ebca6b) >>> 0;
  v = Math.imul(v ^ (v >>> 16), 0xc2b2ae35) >>> 0;
  return ((v ^ (v >>> 15)) >>> 0) / 4294967296;
}

function weaveNestBowl(grid) {
  const cx = 18.5;
  const cz = 18.5;

  // Compact woven base & cupped twig walls resting flush on y = 0
  for (let y = 0; y <= 9; y++) {
    const heightRatio = y / 9;
    const outerRad = 11.4 + Math.sin(heightRatio * Math.PI * 0.65) * 4.4;
    const innerRad = y <= 2 ? 0 : 7.6 + Math.pow(heightRatio, 1.35) * 2.8;

    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.sqrt(dx * dx + dz * dz);
        const ang = Math.atan2(dz, dx);

        // Organic woven rim irregularity
        const rimWobble = Math.sin(ang * 7.0 + y * 0.85) * 0.85 + Math.cos(ang * 13.0 - y * 1.1) * 0.45;
        if (dist > outerRad + rimWobble) continue;
        if (dist < innerRad) continue;

        const r = cellRand(x, y, z, 7);
        const strand = Math.sin(ang * 9.0 + y * 1.9 + dist * 0.5) * 0.5 + 0.5;
        const tIdx = Math.min(TWIG_TONES.length - 1, Math.floor((strand * 0.65 + heightRatio * 0.35) * TWIG_TONES.length));
        let col = TWIG_TONES[tIdx];
        if (y === 0) col = mixHex(col, 0x362214, 0.38);
        else if (r > 0.82) col = mixHex(col, 0xd8b780, 0.45);
        else if (r < 0.16) col = mixHex(col, 0x3d2818, 0.42);
        grid.set(x, y, z, col, 'thatch');
      }
    }
  }

  // Protruding dry twigs woven tangentially around the outer rim for silhouette detail
  const twigSpecs = [
    { angle: 0.4, y: 7, len: 6 },
    { angle: 1.5, y: 6, len: 5 },
    { angle: 2.3, y: 8, len: 6 },
    { angle: 3.4, y: 7, len: 5 },
    { angle: 4.5, y: 6, len: 6 },
    { angle: 5.5, y: 8, len: 5 },
  ];
  for (const tw of twigSpecs) {
    for (let s = 0; s <= tw.len; s++) {
      const a = tw.angle + (s * 0.08);
      const rad = 11.8 + s * 0.72;
      const tx = Math.round(cx + Math.cos(a) * rad);
      const tz = Math.round(cz + Math.sin(a) * rad);
      const ty = Math.round(tw.y + (s > 3 ? 1 : 0));
      if (grid.inBounds(tx, ty, tz)) {
        grid.set(tx, ty, tz, TWIG_TONES[Math.min(5, 2 + (s % 4))], 'thatch');
      }
    }
  }
}

function sculptEgg(grid, spec) {
  const { cx, cy, cz, rx, ry, rz, baseTop, baseBot, speckColor, matKey, seed } = spec;
  const x0 = Math.max(0, Math.floor(cx - rx - 1));
  const x1 = Math.min(grid.dimX - 1, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.min(grid.dimY - 1, Math.ceil(cy + ry + 1));
  const z0 = Math.max(0, Math.floor(cz - rz - 1));
  const z1 = Math.min(grid.dimZ - 1, Math.ceil(cz + rz + 1));

  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) / ry; // -1 bottom, +1 top
    if (ny < -1.0 || ny > 1.0) continue;
    // True ovoid taper: broader lower belly, gently pointed crown
    const ovoidScale = 1.0 - ny * 0.20;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / (rx * ovoidScale);
        const nz = (z - cz) / (rz * ovoidScale);
        if (nx * nx + ny * ny + nz * nz <= 1.0) {
          const grad = (ny + 1) * 0.5;
          let col = mixHex(baseBot, baseTop, grad);
          const sp = cellRand(x, y, z, seed);
          if (sp > 0.87 && ny > -0.35) {
            col = mixHex(col, speckColor, 0.72);
          } else if (sp < 0.08) {
            col = mixHex(col, 0xfffaf3, 0.22);
          }
          grid.set(x, y, z, col, matKey);
        }
      }
    }
  }
}

function buildNestClusterGrid() {
  const materialKeys = ['thatch', 'tile', 'plaster'];
  const grid = new VoxelCraftGrid(38, 26, 38, {
    voxelSizeMeters: VS,
    materialKeys,
  });

  weaveNestBowl(grid);

  // 3 subtly speckled oval eggs of staggered heights seated solidly into the nest floor (y = 2)
  sculptEgg(grid, {
    cx: 15.2,
    cy: 8.8,
    cz: 16.0,
    rx: 4.5,
    ry: 6.9,
    rz: 4.5,
    baseTop: 0xf7f0e2,
    baseBot: 0xdccbb2,
    speckColor: 0x8f6b4a,
    matKey: 'plaster',
    seed: 11,
  });

  sculptEgg(grid, {
    cx: 22.8,
    cy: 8.2,
    cz: 16.8,
    rx: 4.2,
    ry: 6.4,
    rz: 4.2,
    baseTop: 0xdeeae6,
    baseBot: 0xb7cfc8,
    speckColor: 0x5c6e69,
    matKey: 'tile',
    seed: 23,
  });

  sculptEgg(grid, {
    cx: 19.2,
    cy: 7.4,
    cz: 22.4,
    rx: 4.0,
    ry: 5.8,
    rz: 4.0,
    baseTop: 0xf2dfd1,
    baseBot: 0xcfad95,
    speckColor: 0x7d4c34,
    matKey: 'plaster',
    seed: 37,
  });

  return { grid, materialKeys };
}

export function build(ctx = {}) {
  const lod = ctx.lodLevel ?? 0;
  const { grid, materialKeys } = buildNestClusterGrid();
  const activeGrid = lod >= 1 ? grid.downsample(lod >= 2 ? 4 : 2) : grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originY = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    lodLevel: 0,
    materialKeys,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Fresh Nest Egg Cluster',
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
