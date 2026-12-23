/**
 * @file src/content/packs/props/wilderness_town_edge_companions/mc_wild_split_rail_pasture_fence.js
 * 3.0m weathered split-rail meadow fence with 3 chamfered oak posts, mossy soil footing,
 * and 3 tiers of mortised horizontal split rails.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_split_rail_pasture_fence';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.03125;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([]);
export const vfxAnchors = Object.freeze([]);

const MATERIALS = [
  'soil',
  'foliage',
  'stone',
  'timber',
  'forged_metal',
  'iron',
];

function mixHash(a, b, c, seed) {
  let n = ((a * 374761393) ^ (b * 668265263) ^ (c * 2147483647) ^ (seed * 1274126177)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function timberTint(base, x, y, z, seed, stretchX = false) {
  const gx = stretchX ? Math.floor(x / 5) : x;
  const gy = stretchX ? y : Math.floor(y / 5);
  const grain = (mixHash(gx, gy, z, seed) - 0.5) * 0.14;
  const ring = Math.sin((stretchX ? y : x) * 1.15 + z * 0.75 + seed * 0.3) * 0.04;
  const fine = (mixHash(x, y, z, seed + 17) - 0.5) * 0.06;
  return shadeColorHex(base, clamp(1 + grain + ring + fine, 0.72, 1.24), grain * 0.4);
}

function carveMeadowFooting(grid, dimX, cz) {
  const soilBase = 0x564331;
  const soilDark = 0x433324;
  const mossA = 0x4c6f34;
  const mossB = 0x62863e;
  const pebble = 0x7b7870;

  for (let x = 3; x <= dimX - 4; x += 1) {
    const wave = Math.sin(x * 0.16) * 1.1 + Math.cos(x * 0.07) * 0.8;
    const isPostZone = Math.abs(x - 12) < 9 || Math.abs(x - 50) < 9 || Math.abs(x - 88) < 9;
    const halfW = (isPostZone ? 6.4 : 4.2) + wave * 0.55;
    const zMin = Math.max(1, Math.floor(cz - halfW));
    const zMax = Math.min(grid.dimZ - 2, Math.ceil(cz + halfW));

    for (let z = zMin; z <= zMax; z += 1) {
      const distZ = Math.abs(z - cz) / Math.max(1, halfW);
      const edgeDrop = distZ > 0.78 ? 0 : 1;
      const moundH = isPostZone ? (distZ < 0.55 ? 3 : 2) : (edgeDrop ? 2 : 1);
      const extra = mixHash(x, 0, z, 91) > 0.72 && distZ < 0.7 ? 1 : 0;
      const topY = moundH + extra - 1;

      for (let y = 0; y <= topY; y += 1) {
        const useMoss = y === topY && (distZ > 0.32 || mixHash(x, y, z, 37) > 0.45);
        if (useMoss) {
          const mCol = mixHash(x, y, z, 11) > 0.5 ? mossA : mossB;
          grid.set(x, y, z, shadeColorHex(mCol, 0.9 + mixHash(x, y, z, 23) * 0.22), 'foliage');
        } else {
          const sCol = y === 0 ? soilDark : soilBase;
          grid.set(x, y, z, shadeColorHex(sCol, 0.88 + mixHash(x, y, z, 43) * 0.24), 'soil');
        }
      }

      if (mixHash(x, 3, z, 151) > 0.93 && distZ > 0.35 && distZ < 0.9) {
        grid.set(x, topY + 1, z, shadeColorHex(pebble, 0.88 + mixHash(x, 4, z, 163) * 0.24), 'stone');
      }
    }
  }
}

function erectChamferedPost(grid, baseX, baseZ, height, leanX, leanZ, seed) {
  const oakLight = 0x80603e;
  const oakDark = 0x563f28;
  const mossCap = 0x587a38;
  const bandIron = 0x3b3f44;
  const half = 2.6;

  for (let y = 1; y <= height; y += 1) {
    const t = y / height;
    const cx = baseX + leanX * t + Math.sin(t * 2.4 + seed) * 0.25;
    const cz = baseZ + leanZ * t;
    const topTaper = y >= height - 2 ? (y === height ? 1.4 : 0.7) : 0;
    const curHalf = half - topTaper;

    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax > curHalf || az > curHalf) continue;
        // 45-degree chamfered corners on post shaft
        if (ax + az > curHalf * 1.48) continue;

        const wx = Math.round(cx + dx);
        const wz = Math.round(cz + dz);
        const isDampBase = y <= 5;
        const isIronCollar = seed === 2 && (y === 19 || y === 20) && (ax >= 2 || az >= 2);
        const isMossyTop = y >= height - 1 && mixHash(wx, y, wz, seed + 55) > 0.42;

        if (isIronCollar) {
          grid.set(wx, y, wz, shadeColorHex(bandIron, 0.92 + mixHash(wx, y, wz, 71) * 0.2), 'iron');
        } else if (isMossyTop) {
          grid.set(wx, y, wz, shadeColorHex(mossCap, 0.86 + mixHash(wx, y, wz, 89) * 0.26), 'foliage');
        } else {
          const base = isDampBase ? shadeColorHex(oakDark, 0.78 + t * 0.35) : (y % 2 === 0 ? oakLight : shadeColorHex(oakLight, 0.94));
          grid.set(wx, y, wz, timberTint(base, wx, y, wz, seed * 31), 'timber');
        }
      }
    }
  }

  // Slight lichen/moss tuft clinging to base collar of post
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + seed;
    const mx = Math.round(baseX + Math.cos(ang) * 2.5);
    const mz = Math.round(baseZ + Math.sin(ang) * 2.5);
    grid.set(mx, 2, mz, shadeColorHex(mossCap, 0.85 + mixHash(mx, 2, mz, seed + 9) * 0.25), 'foliage');
    if (mixHash(mx, 3, mz, seed) > 0.45) {
      grid.set(mx, 3, mz, shadeColorHex(mossCap, 0.95), 'foliage');
    }
  }
}

function spanSplitRail(grid, x0, x1, yBase, zCenter, sag, twistSeed, zOffset) {
  const railOak = 0x8b6a45;
  const railPale = 0x9c7b54;
  const pegDark = 0x45301f;
  const mossLine = 0x5c7f3b;
  const span = Math.max(1, x1 - x0);

  for (let x = x0; x <= x1; x += 1) {
    const u = (x - x0) / span;
    const bowY = -Math.sin(u * Math.PI) * sag + Math.sin(u * 9.0 + twistSeed) * 0.28;
    const endDrop = (u < 0.04 || u > 0.96) ? -0.35 : 0;
    const cy = Math.round(yBase + bowY + endDrop);
    const cz = Math.round(zCenter + zOffset + Math.cos(u * 5.2 + twistSeed) * 0.35);

    const endChamfer = (x === x0 || x === x1);
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dy) + Math.abs(dz) === 2) continue;
        if (endChamfer && Math.abs(dy) === 1) continue;
        // Split-log flat back / rounded irregular front
        if (dz === -1 && dy === 1 && mixHash(x, dy, dz, twistSeed) > 0.55) continue;

        const wy = cy + dy;
        const wz = cz + dz;
        const isTopMoss = dy === 1 && mixHash(x, wy, wz, twistSeed + 101) > 0.82 && u > 0.14 && u < 0.86;
        if (isTopMoss) {
          grid.set(x, wy, wz, shadeColorHex(mossLine, 0.88 + mixHash(x, wy, wz, 5) * 0.22), 'foliage');
        } else {
          const base = dy === 1 ? railPale : railOak;
          grid.set(x, wy, wz, timberTint(base, x, wy, wz, twistSeed * 19, true), 'timber');
        }
      }
    }
  }

  // Mortise cheek pegs near each end
  const pegSpots = [x0 + 4, x1 - 4];
  for (const px of pegSpots) {
    grid.set(px, Math.round(yBase), zCenter + zOffset + 2, pegDark, 'timber');
  }
}

export function buildVisual(ctx = {}) {
  const dimX = 100;
  const dimY = 44;
  const dimZ = 20;
  const cz = 10;

  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: MATERIALS,
  });

  carveMeadowFooting(grid, dimX, cz);

  // Three sturdy chamfered oak posts with gentle organic lean
  erectChamferedPost(grid, 12, cz, 37, -0.5, 0.3, 1);
  erectChamferedPost(grid, 50, cz, 39, 0.4, -0.25, 2);
  erectChamferedPost(grid, 88, cz, 36, 0.6, 0.2, 3);

  // Three tiers of mortised horizontal split rails with slight sag and alternating offset
  const railHeights = [12, 22, 32];
  for (let tier = 0; tier < railHeights.length; tier += 1) {
    const ry = railHeights[tier];
    const zShift = tier % 2 === 0 ? 0 : 1;
    spanSplitRail(grid, 5, 52, ry, cz, 0.85 + tier * 0.15, 11 + tier * 7, zShift);
    spanSplitRail(grid, 48, 95, ry + (tier === 2 ? -1 : 0), cz, 0.75 + tier * 0.2, 29 + tier * 13, -zShift);
  }

  // Forged bracket strap tying the upper rail joint on center post
  grid.box(49, 31, cz - 2, 51, 33, cz + 2, shadeColorHex(0x4a4f55, 1.0), 'forged_metal');

  // Re-anchor small grass tufts directly beside the footing so they stay grounded
  const grassSpots = [
    [22, cz + 4], [28, cz - 4], [38, cz + 5], [64, cz - 4], [74, cz + 4], [82, cz - 4],
  ];
  for (let i = 0; i < grassSpots.length; i += 1) {
    const [gx, gz] = grassSpots[i];
    const h = 3 + (i % 3);
    for (let y = 1; y <= h; y += 1) {
      grid.set(gx, y, gz, shadeColorHex(y === h ? 0x6f9642 : 0x4b6e30, 0.94 + i * 0.03), 'foliage');
    }
    grid.set(gx + (i % 2 === 0 ? 1 : -1), Math.max(2, h - 1), gz, shadeColorHex(0x5e8438, 1.02), 'foliage');
  }

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.95,
    heightGroundShade: 0.12,
  });

  handle.entryId = id;
  handle.mountMode = mountMode;
  handle.lightSockets = lightSockets;
  handle.vfxAnchors = vfxAnchors;
  return handle;
}

export const build = buildVisual;
export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});

export default buildVisual;
