import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_shellfish_pearl_meat';

const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: [
    'shellfish',
    'mollusk',
    'aquatic',
    'edible',
  ],
  dropDimension: 'raw_culinary',
  tierHint: 'mid_high',
  tierTintSupported: true,
  cookingCategory: 'raw_seafood',
  forgingCategory: 'shell_inlay',
  baseStackMax: 50,
  elementTintChannels: [
    'scale',
    'glaze',
  ],
};

function blendHex(u, v, amt) {
  const w = amt < 0 ? 0 : amt > 1 ? 1 : amt;
  const r = Math.round(((u >>> 16) & 255) + (((v >>> 16) & 255) - ((u >>> 16) & 255)) * w);
  const g = Math.round(((u >>> 8) & 255) + (((v >>> 8) & 255) - ((u >>> 8) & 255)) * w);
  const b = Math.round((u & 255) + ((v & 255) - (u & 255)) * w);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function nacreShimmer(theta, rNorm) {
  const waveA = Math.sin(theta * 5.0 + rNorm * 7.5) * 0.5 + 0.5;
  const waveB = Math.cos(theta * 3.0 - rNorm * 6.0) * 0.5 + 0.5;
  let col = blendHex(0xd7e7ea, 0xe8d9ec, waveA * 0.65);
  col = blendHex(col, 0xc9e6dd, waveB * 0.42);
  col = blendHex(col, 0xf7eee8, rNorm * 0.35);
  return col;
}

function buildScallopGrid() {
  const materialKeys = ['scale', 'glaze', 'tile'];
  const dimX = 36;
  const dimY = 24;
  const dimZ = 34;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys,
  });

  // Hinge sits near -Z edge; shell fans wide across X and +Z.
  const hingeX = 17.5;
  const hingeZ = 5.5;
  const maxR = 22.0;

  // 1. Lower fluted scallop valve resting solidly on y = 0
  for (let z = 3; z < dimZ - 2; z++) {
    for (let x = 2; x < dimX - 2; x++) {
      const dx = x - hingeX;
      const dz = z - hingeZ;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const angle = Math.atan2(dx, dz); // 0 along +Z, symmetric in X

      // Scallop hinge ears (auricles) near hingeZ
      const isEar = dz >= -2.2 && dz <= 3.0 && Math.abs(dx) >= 3.2 && Math.abs(dx) <= 8.8;
      const fanLimit = maxR * (1.0 + 0.045 * Math.cos(angle * 11));
      const inFan = Math.abs(angle) <= 1.06 && dist >= 1.5 && dist <= fanLimit;
      if (!inFan && !isEar) continue;

      const rNorm = Math.min(1, dist / maxR);
      const flute = Math.sin(angle * 11.0) * 0.5 + 0.5;
      // Cupped bowl depth: lowest in middle, rising slightly toward rim
      const bowlRim = Math.pow(rNorm, 1.55) * 4.2 + flute * 0.85;
      const outerThickness = 2;
      const topY = isEar ? 2 : Math.max(1, Math.round(bowlRim));
      const botY = isEar ? 0 : Math.max(0, Math.round(Math.max(0, rNorm - 0.55) * 2.2));

      for (let y = botY; y <= Math.max(topY, botY + outerThickness - 1); y++) {
        if (y === Math.max(topY, botY + outerThickness - 1) && !isEar && rNorm > 0.2) {
          // Interior iridescent nacre lining
          const nacre = nacreShimmer(angle, rNorm);
          grid.set(x, y, z, nacre, 'glaze');
        } else {
          // Exterior fluted warm ivory-sand & coral-rose banded shell
          const band = Math.sin(rNorm * 14.0) * 0.5 + 0.5;
          let shellCol = blendHex(0xcab6a2, 0xe8d5c2, flute * 0.65);
          shellCol = blendHex(shellCol, 0xba7c69, band * 0.28 + (1 - rNorm) * 0.18);
          grid.set(x, y, z, shellCol, 'tile');
        }
      }
    }
  }

  // Ensure firm ground contact pad under hinge & center bowl so minYM === 0
  for (let z = 6; z <= 22; z++) {
    for (let x = 10; x <= 25; x++) {
      const dx = x - hingeX;
      const dz = z - hingeZ;
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d <= 15 && !grid.isSolid(x, 0, z) && grid.isSolid(x, 1, z)) {
        grid.set(x, 0, z, 0xbfa995, 'tile');
      }
    }
  }

  // 2. Creamy plump adductor scallop meat + small coral roe crescent inside bowl
  for (let y = 2; y <= 8; y++) {
    for (let z = 11; z <= 23; z++) {
      for (let x = 11; x <= 23; x++) {
        const mx = (x - 16.5) / 5.4;
        const my = (y - 4.6) / 3.2;
        const mz = (z - 16.8) / 5.2;
        if (mx * mx + my * my + mz * mz <= 1.0) {
          const grain = Math.sin(y * 1.4 + mx * 2.0) * 0.5 + 0.5;
          const mCol = blendHex(0xf4e8d8, 0xfaf6f0, Math.max(0, my) * 0.65 + grain * 0.25);
          grid.set(x, y, z, mCol, 'glaze');
        }
      }
    }
  }

  // Coral roe tongue hugging the left-front side of the adductor meat
  for (let y = 2; y <= 6; y++) {
    for (let z = 12; z <= 23; z++) {
      for (let x = 19; x <= 25; x++) {
        const rx = (x - 21.8) / 2.6;
        const ry = (y - 4.1) / 2.1;
        const rz = (z - 18.0) / 4.8;
        if (rx * rx + ry * ry + rz * rz <= 1.0) {
          const rCol = blendHex(0xd9643a, 0xef8c58, Math.max(0, ry) * 0.6 + (rz + 1) * 0.15);
          grid.set(x, y, z, rCol, 'glaze');
        }
      }
    }
  }

  // 3. Tiny luminous pearl nestled cleanly next to the scallop meat
  for (let y = 3; y <= 7; y++) {
    for (let z = 14; z <= 18; z++) {
      for (let x = 9; x <= 13; x++) {
        const px = (x - 11.2) / 1.9;
        const py = (y - 4.9) / 1.9;
        const pz = (z - 16.0) / 1.9;
        if (px * px + py * py + pz * pz <= 1.0) {
          const sheen = Math.max(0, py * 0.6 + px * 0.25 + 0.35);
          const pCol = blendHex(0xd5dee4, 0xfffaf6, sheen);
          grid.set(x, y, z, pCol, 'glaze');
        }
      }
    }
  }

  // 4. Upper fluted valve tilted open at ~48 degrees from the hinge rim
  const tiltRad = 0.84;
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);

  for (let u = 0; u <= 22; u += 0.65) {
    const rNorm = u / 22;
    for (let ang = -1.04; ang <= 1.04; ang += 0.045) {
      const flute = Math.sin(ang * 11.0) * 0.5 + 0.5;
      const sx = hingeX + Math.sin(ang) * u;
      const localZ = Math.cos(ang) * u;
      const localY = flute * 1.15 - Math.pow(rNorm, 1.8) * 1.6;

      // Rotate around X axis at the hinge line
      const wy = 2.8 + localZ * sinT + localY * cosT;
      const wz = hingeZ + localZ * cosT - localY * sinT;

      const ix = Math.round(sx);
      const iy = Math.round(wy);
      const iz = Math.round(wz);
      if (!grid.inBounds(ix, iy, iz)) continue;

      // Exterior layer
      const extBand = Math.sin(rNorm * 12.0 + ang * 0.5) * 0.5 + 0.5;
      let extCol = blendHex(0x475c6e, 0x8ea4b0, flute * 0.55);
      extCol = blendHex(extCol, 0xc99c89, extBand * 0.35);
      grid.set(ix, iy, iz, extCol, 'scale');

      // Underside iridescent nacre face facing the viewer inside the open mouth
      const nx = Math.round(sx);
      const ny = Math.round(wy - cosT);
      const nz = Math.round(wz + sinT);
      if (grid.inBounds(nx, ny, nz)) {
        grid.set(nx, ny, nz, nacreShimmer(ang, rNorm), 'glaze');
      }
    }
  }

  return { grid, materialKeys };
}

export function build(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const { grid, materialKeys } = buildScallopGrid();
  const activeGrid = lodLevel >= 1 ? grid.downsample(lodLevel >= 2 ? 4 : 2) : grid;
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
  name: 'Pearl Shellfish Meat',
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
