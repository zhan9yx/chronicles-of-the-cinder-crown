import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_weathered_stone_milestone';
export const VOXEL_SIZE = 0.03125;

function hash3(x, y, z, seed = 911) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.96)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.92)));
  return (r << 16) | (g << 8) | b;
}

function buildMilestoneGrid() {
  const dimX = 24;
  const dimY = 40;
  const dimZ = 22;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const stoneBase = 0x8e908b;
  const stoneLight = 0xa7a9a1;
  const stoneDark = 0x6c6e6a;
  const stoneWarm = 0x989486;
  const mossBase = 0x4f7140;
  const mossLight = 0x678a52;
  const mossDark = 0x3b572f;

  const cx = 11.5;
  const cz = 10.5;

  // 1. Stepped octagonal/chamfered stone kerb base (y = 0..6)
  for (let y = 0; y <= 6; y++) {
    const rx = y <= 3 ? 9.5 : 8.2;
    const rz = y <= 3 ? 8.2 : 7.0;
    const bevel = y <= 3 ? 2.4 : 2.0;
    for (let x = 1; x < dimX - 1; x++) {
      for (let z = 1; z < dimZ - 1; z++) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax > rx || az > rz || ax + az > rx + rz - bevel) continue;
        // Slight weathered corner chips
        if ((y === 3 || y === 6) && ax > rx - 0.8 && az > rz - 0.8 && hash3(x, y, z, 11) < 0.45) continue;
        const h = hash3(x, y, z, 19);
        const col = y <= 1 ? stoneDark : (y === 4 || y === 6 ? stoneLight : stoneBase);
        g.set(x, y, z, jitterHex(col, Math.round((h - 0.5) * 18)), 'stone');
      }
    }
  }

  // 2. Arched round-topped chiseled roadside stone milestone pillar (y = 7..37)
  for (let y = 7; y <= 37; y++) {
    const taper = (y - 7) / 30;
    let rx = 7.2 - taper * 0.4;
    let rz = 5.4 - taper * 0.35;
    if (y > 28) {
      const dy = (y - 28) / 9.2;
      if (dy >= 1) continue;
      const arch = Math.sqrt(Math.max(0, 1 - dy * dy));
      rx = Math.max(1.2, 6.8 * arch);
      rz = Math.max(1.2, 5.05 * Math.min(1, arch * 1.15));
    }

    for (let x = 2; x < dimX - 2; x++) {
      for (let z = 2; z < dimZ - 2; z++) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        // Chamfered rectangular cross-section below dome
        if (ax > rx || az > rz) continue;
        if (ax + az > rx + rz - 1.7) continue;

        // Recessed carved front tablet panel on +Z face (0 baked text or numbers!)
        const inTablet = (
          z > cz + rz - 1.2 &&
          y >= 13 &&
          y <= 27 &&
          ax <= 4.3
        );
        if (inTablet) continue;

        const isChip = (ax > rx - 1.0 && az > rz - 1.0 && hash3(x, y, z, 29) < 0.22);
        if (isChip && y > 9 && y < 34) continue;

        const h = hash3(x, y, z, 37);
        let col = stoneBase;
        if (y >= 33 || (z > cz && y >= 27 && !inTablet)) col = stoneLight;
        else if (y <= 10 || z < cz - 2) col = stoneDark;
        else if (h > 0.72) col = stoneWarm;
        g.set(x, y, z, jitterHex(col, Math.round((h - 0.5) * 18)), 'stone');
      }
    }
  }

  // Slight raised recessed tablet backplate shadow tone for depth
  for (let y = 13; y <= 27; y++) {
    for (let x = 8; x <= 15; x++) {
      const z = 14;
      if (hash3(x, y, z, 43) < 0.9) {
        g.set(x, y, z, jitterHex(stoneDark, Math.round((hash3(x, y, z, 47) - 0.5) * 12)), 'stone');
      }
    }
  }

  // 3. Asymmetrical 3D tufts of green foliage moss clinging to base crevices & shaded shoulder
  const mossClusters = [
    [5, 4, 15, 2.2, 1.8],
    [4, 2, 12, 2.0, 2.2],
    [17, 4, 13, 1.8, 1.5],
    [16, 1, 7, 2.2, 2.0],
    [7, 7, 13, 1.6, 1.5],
    [5, 25, 11, 1.7, 2.6], // shaded left shoulder tuft
    [6, 29, 9, 1.5, 2.0],
    [8, 34, 8, 1.4, 1.4], // crown moss patch
    [14, 7, 6, 1.8, 1.4],
  ];
  for (const [mx, my, mz, rxy, rz] of mossClusters) {
    for (let x = Math.floor(mx - rxy); x <= Math.ceil(mx + rxy); x++) {
      for (let y = Math.floor(my - rz); y <= Math.ceil(my + rz); y++) {
        for (let z = Math.floor(mz - rxy); z <= Math.ceil(mz + rxy); z++) {
          if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) continue;
          const d = Math.hypot((x - mx) / rxy, (y - my) / rz, (z - mz) / rxy);
          if (d > 1.0) continue;
          if (d > 0.7 && hash3(x, y, z, 61) < 0.45) continue;
          const h = hash3(x, y, z, 67);
          const col = y >= my + 0.5 ? mossLight : (h > 0.55 ? mossBase : mossDark);
          g.set(x, y, z, jitterHex(col, Math.round((h - 0.5) * 16)), 'foliage');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'yard_clutter',
  mountType: 'ground',
  surfaceTags: ['roadside', 'exterior', 'village', 'path'],
  voxelSizeMeters: VOXEL_SIZE,
  interactionSockets: [
    {
      id: 'read_front',
      action: 'inspect',
      approachLocal: [0, 0, 0.72],
      contactLocal: [0, 0.72, 0.24],
      exitLocal: [0, 0, 0.78],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['prop', 'yard_clutter', 'milestone', 'stone', 'foliage', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildMilestoneGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, furnishingMeta };
}

export const buildVisual = build;

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'prop',
  standardId: 'prop.yard',
  name: '青苔风化界碑石',
  nameEn: 'Weathered Stone Milestone',
  voxelSizeMeters: VOXEL_SIZE,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
