import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_crustacean_claw_meat';

const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: [
    'crustacean',
    'aquatic',
    'crab',
    'edible',
  ],
  dropDimension: 'raw_culinary',
  tierHint: 'mid',
  tierTintSupported: true,
  cookingCategory: 'raw_seafood',
  forgingCategory: 'chitin_shell',
  baseStackMax: 50,
  elementTintChannels: [
    'scale',
    'glaze',
  ],
};

function interpolateRgb(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const r = Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k);
  const g = Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k);
  const bl = Math.round((a & 255) * (1 - k) + (b & 255) * k);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

function mottlePattern(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

function placeEllipsoid(grid, cx, cy, cz, rx, ry, rz, colorFn, matKey) {
  const x0 = Math.max(0, Math.floor(cx - rx - 1));
  const x1 = Math.min(grid.dimX - 1, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.min(grid.dimY - 1, Math.ceil(cy + ry + 1));
  const z0 = Math.max(0, Math.floor(cz - rz - 1));
  const z1 = Math.min(grid.dimZ - 1, Math.ceil(cz + rz + 1));

  for (let y = y0; y <= y1; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          grid.set(x, y, z, colorFn(x, y, z, dx, dy, dz), matKey);
        }
      }
    }
  }
}

function constructClawGrid() {
  const materialKeys = ['scale', 'glaze', 'plaster'];
  const grid = new VoxelCraftGrid(42, 22, 28, {
    voxelSizeMeters: VS,
    materialKeys,
  });

  // 1. Pearlescent sweet claw meat core protruding cleanly from the cracked -X side
  const meatColor = (x, y, z, dx, dy, dz) => {
    const fiber = Math.sin(x * 0.9 + z * 0.45) * 0.5 + 0.5;
    const edgeTint = Math.max(0, Math.min(1, (-dx * 0.6 + dy * 0.4 + Math.abs(dz) * 0.25)));
    let col = interpolateRgb(0xf7efe9, 0xead5cc, fiber * 0.38);
    // Natural rosy-coral surface pellicle on protruding raw lobster/crab meat
    if (edgeTint > 0.45 && y >= 5) {
      col = interpolateRgb(col, 0xe87b64, (edgeTint - 0.38) * 0.72);
    }
    if (y <= 2) col = interpolateRgb(col, 0xd8c1b8, 0.4);
    return col;
  };
  placeEllipsoid(grid, 9.5, 6.2, 13.5, 8.2, 5.4, 6.2, meatColor, 'glaze');
  // Plump upper meat lobe fanning slightly toward the cracked shell rim
  placeEllipsoid(grid, 14.5, 7.6, 13.2, 6.0, 5.2, 6.8, (x, y, z, dx, dy) => {
    const n = mottlePattern(x, y, z);
    const base = interpolateRgb(0xfbf6f2, 0xe8927c, Math.max(0, dy) * 0.35 + n * 0.15);
    return base;
  }, 'glaze');

  // 2. Mottled cracked crab/lobster shell housing enveloping the rear half (+X)
  const shellColor = (x, y, z, dx, dy, dz) => {
    const speck = mottlePattern(x, y, z);
    const ridge = Math.sin(x * 0.55 - z * 0.35) * 0.5 + 0.5;
    // Deep burnt-brick & teal-slate underside mottling transitioning to warm crimson top
    const topBias = Math.max(0, Math.min(1, (dy + 0.65) * 0.75));
    let c = interpolateRgb(0x6e312c, 0xc8462f, topBias * 0.85 + ridge * 0.15);
    if (speck > 0.78) c = interpolateRgb(c, 0xe78852, 0.55);
    else if (speck < 0.18) c = interpolateRgb(c, 0x451f1e, 0.5);
    // Warm cream underside carapace highlight
    if (dy < -0.55) c = interpolateRgb(c, 0xd8b496, 0.55);
    return c;
  };

  for (let x = 13; x <= 33; x++) {
    const u = (x - 13) / 20;
    const shellRx = 1.0 - Math.pow(u - 0.32, 2) * 0.72;
    const centerY = 7.4 + Math.sin(u * Math.PI * 0.8) * 1.4;
    const centerZ = 13.5 + u * 0.8;
    const radY = Math.max(2.6, 7.6 * shellRx);
    const radZ = Math.max(3.0, 9.4 * shellRx);

    // Jagged cracked opening plane around x = 13..16
    for (let z = 0; z < grid.dimZ; z++) {
      for (let y = 0; y < grid.dimY; y++) {
        const dy = (y - centerY) / radY;
        const dz = (z - centerZ) / radZ;
        const d2 = dy * dy + dz * dz;
        if (d2 > 1.0) continue;

        const crackOffset = Math.sin(z * 0.9 + y * 0.55) * 1.7 + (mottlePattern(0, y, z) - 0.5) * 1.4;
        if (x < 14.5 + crackOffset) continue;

        // Keep shell thick around the rim (plaster inner edge) and solid along rear palm
        const isWall = d2 > 0.56 || x >= 19;
        if (!isWall) continue;

        const isCrackRim = x <= 16.4 + crackOffset && d2 > 0.54;
        if (isCrackRim) {
          const rimCol = interpolateRgb(0xf1e7dd, 0xd9c2b2, mottlePattern(x, y, z) * 0.5);
          grid.set(x, y, z, rimCol, 'plaster');
        } else {
          grid.set(x, y, z, shellColor(x, y, z, u, dy, dz), 'scale');
        }
      }
    }
  }

  // 3. Lower fixed jaw (curved +X, -Z) with serrated white denticles
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const jx = 27.5 + i * 0.92;
    const jy = 5.4 + Math.sin(t * Math.PI * 0.9) * 1.4 + t * 0.9;
    const jz = 11.4 - t * 4.2;
    const r = 3.25 * (1 - t * 0.56);
    placeEllipsoid(grid, jx, jy, jz, r + 0.6, r * 0.95, r + 0.45, (x, y, z) => {
      const n = mottlePattern(x, y, z);
      const col = interpolateRgb(0xa53526, 0xd95f3c, t * 0.45 + n * 0.28);
      return t > 0.72 ? interpolateRgb(col, 0x3b1c1a, (t - 0.72) * 2.4) : col;
    }, 'scale');
    if (i >= 2 && i <= 10 && i % 2 === 0) {
      grid.set(Math.round(jx), Math.round(jy + 1.2), Math.round(jz + r * 0.65), 0xf4ebe2, 'plaster');
    }
  }

  // 4. Upper movable pincer (dactyl) arcing upward and curving slightly open
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const px = 26.5 + i * 0.98;
    const py = 10.6 + Math.sin(t * Math.PI * 0.85) * 4.2;
    const pz = 15.8 - t * 3.8;
    const r = 3.35 * (1 - t * 0.58);
    placeEllipsoid(grid, px, py, pz, r + 0.6, r * 1.0, r + 0.45, (x, y, z) => {
      const n = mottlePattern(x, y, z);
      let col = interpolateRgb(0xb83827, 0xe87b48, t * 0.35 + n * 0.28);
      if (t > 0.74) col = interpolateRgb(col, 0x2f1818, (t - 0.74) * 2.6);
      return col;
    }, 'scale');
    if (i >= 2 && i <= 10 && i % 2 === 1) {
      grid.set(Math.round(px), Math.round(py - 1.3), Math.round(pz - r * 0.65), 0xf6ede4, 'plaster');
    }
  }

  // Ensure a flat stable contact base under y=0 so the claw rests cleanly
  for (let x = 6; x <= 32; x++) {
    for (let z = 6; z <= 22; z++) {
      if (grid.isSolid(x, 1, z) && !grid.isSolid(x, 0, z)) {
        const ref = grid.get(x, 1, z);
        const mid = (ref >>> 24) & 0xff;
        const rgb = ref & 0xffffff;
        const matKey = materialKeys[mid - 1] || 'scale';
        grid.set(x, 0, z, interpolateRgb(rgb, 0x3b2a26, 0.2), matKey);
      }
    }
  }

  // Guarantee minYM === 0 by shifting down if lowest solid voxel > 0
  let minY = grid.dimY;
  for (let y = 0; y < grid.dimY; y++) {
    for (let z = 0; z < grid.dimZ; z++) {
      for (let x = 0; x < grid.dimX; x++) {
        if (grid.isSolid(x, y, z)) {
          minY = y;
          break;
        }
      }
      if (minY < grid.dimY) break;
    }
    if (minY < grid.dimY) break;
  }
  if (minY > 0 && minY < grid.dimY) {
    const shifted = new VoxelCraftGrid(grid.dimX, grid.dimY, grid.dimZ, {
      voxelSizeMeters: VS,
      materialKeys,
    });
    for (let y = minY; y < grid.dimY; y++) {
      for (let z = 0; z < grid.dimZ; z++) {
        for (let x = 0; x < grid.dimX; x++) {
          const val = grid.get(x, y, z);
          if (val !== 0) {
            shifted.cells[shifted._idx(x, y - minY, z)] = val;
          }
        }
      }
    }
    return { grid: shifted, materialKeys };
  }

  return { grid, materialKeys };
}

export function build(ctx = {}) {
  const lod = ctx.lodLevel ?? 0;
  const { grid, materialKeys } = constructClawGrid();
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
  name: 'Crustacean Claw Meat',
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
