import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_limestone_outcrop_cliff_spur';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.0625;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([]);
export const vfxAnchors = Object.freeze([]);

const MAT_KEYS = ['stone', 'ashlar', 'foliage', 'soil'];

function hashCoord(a, b, c) {
  let n = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampVal(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function strataColor(y, x, z, maxY, noise) {
  const band = Math.sin(y * 0.62 + Math.sin(x * 0.09) * 0.7 + Math.cos(z * 0.11) * 0.5);
  const seam = (y % 6 === 0) || (y % 11 === 4);
  if (seam) {
    return {
      color: shadeColorHex('#8d8677', 0.88 + noise * 0.14, -0.02),
      mat: 'stone',
    };
  }
  if (band > 0.35) {
    return {
      color: shadeColorHex('#cfc5af', 0.90 + noise * 0.15, 0.04),
      mat: 'ashlar',
    };
  }
  if (band < -0.30) {
    return {
      color: shadeColorHex('#a69e8c', 0.88 + noise * 0.15, -0.01),
      mat: 'stone',
    };
  }
  const heightLift = 0.92 + (y / Math.max(1, maxY)) * 0.12;
  return {
    color: shadeColorHex('#bdb49e', heightLift + (noise - 0.5) * 0.12, 0.02),
    mat: 'ashlar',
  };
}

function placeScreeBoulders(grid, cx, cz) {
  const clusters = [
    { x: cx - 26, z: cz + 12, rx: 5, ry: 3, rz: 4 },
    { x: cx - 18, z: cz + 17, rx: 4, ry: 2, rz: 3 },
    { x: cx + 22, z: cz + 14, rx: 6, ry: 3, rz: 4 },
    { x: cx + 29, z: cz + 6, rx: 4, ry: 2, rz: 3 },
    { x: cx + 10, z: cz - 17, rx: 5, ry: 3, rz: 4 },
    { x: cx - 20, z: cz - 14, rx: 4, ry: 2, rz: 3 },
  ];
  for (const c of clusters) {
    for (let dx = -c.rx; dx <= c.rx; dx++) {
      for (let dz = -c.rz; dz <= c.rz; dz++) {
        for (let dy = 0; dy <= c.ry; dy++) {
          const d = (dx * dx) / (c.rx * c.rx) + (dz * dz) / (c.rz * c.rz) + (dy * dy) / (c.ry * c.ry);
          const jit = (hashCoord(c.x + dx, dy, c.z + dz) - 0.5) * 0.28;
          if (d + jit <= 1.0) {
            const col = shadeColorHex('#9e9788', 0.84 + dy * 0.08 + hashCoord(dx, dy, dz) * 0.12);
            grid.set(c.x + dx, dy, c.z + dz, col, 'stone');
          }
        }
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(76, 46, 52, {
    voxelSizeMeters,
    materialKeys: MAT_KEYS,
  });

  const cx = 38;
  const cz = 26;

  // Build asymmetric stratified cliff spur profile
  const ledges = [
    { h: 7, rx: 32, rz: 20, ox: 0, oz: 1 },
    { h: 14, rx: 27, rz: 17, ox: -2, oz: 0 },
    { h: 21, rx: 22, rz: 14, ox: -5, oz: -1 },
    { h: 28, rx: 16, rz: 11, ox: -8, oz: -2 },
    { h: 34, rx: 11, rz: 8, ox: -10, oz: -3 },
  ];

  // Grounded soil and talus skirt base
  for (let x = 2; x < 74; x++) {
    for (let z = 2; z < 50; z++) {
      const n = hashCoord(x, 0, z);
      const nx = (x - cx) / 34.5;
      const nz = (z - cz) / 21.5;
      const dist = Math.hypot(nx, nz) + Math.sin(x * 0.17 + z * 0.13) * 0.08;
      if (dist <= 1.02) {
        const skirtH = clampVal(Math.round((1.05 - dist) * 9.5 + (n - 0.5) * 1.6), 1, 6);
        for (let y = 0; y < skirtH; y++) {
          const isTopSoil = y >= skirtH - 1 && dist > 0.72;
          const col = isTopSoil
            ? shadeColorHex('#5d6e3f', 0.85 + n * 0.22, 0.02)
            : shadeColorHex('#6b5741', 0.82 + n * 0.24 - y * 0.02, 0.02);
          grid.set(x, y, z, col, isTopSoil ? 'foliage' : 'soil');
        }
      }
    }
  }

  // Sculpt stepped sedimentary limestone tiers with subtle horizontal overhang lips
  for (let li = 0; li < ledges.length; li++) {
    const tier = ledges[li];
    const yStart = li === 0 ? 1 : ledges[li - 1].h - 1;
    for (let y = yStart; y <= tier.h; y++) {
      const isLip = y === tier.h || y === tier.h - 1;
      const overhang = isLip ? 1.06 : 0.94 + ((y - yStart) % 3 === 0 ? 0.03 : -0.02);
      for (let x = 2; x < 74; x++) {
        for (let z = 2; z < 50; z++) {
          const n = hashCoord(x, y, z);
          const ridgeWarp = Math.sin(x * 0.18 + li * 1.7) * 0.07 + Math.cos(z * 0.22 - li * 0.9) * 0.07;
          const dx = (x - (cx + tier.ox)) / (tier.rx * overhang);
          const dz = (z - (cz + tier.oz)) / (tier.rz * overhang);
          const r = Math.hypot(dx, dz) + ridgeWarp + (n - 0.5) * 0.05;
          if (r <= 1.0) {
            const pick = strataColor(y, x, z, 34, n);
            grid.set(x, y, z, pick.color, pick.mat);
          }
        }
      }
    }
  }

  // Secondary lower shoulder outcrop on +X side for strong asymmetric spur silhouette
  for (let y = 1; y <= 18; y++) {
    const scale = y > 15 ? 0.84 : y > 11 ? 0.94 : 1.02;
    for (let x = cx + 4; x < 73; x++) {
      for (let z = cz - 14; z < cz + 14; z++) {
        const n = hashCoord(x, y, z);
        const dx = (x - (cx + 16)) / (13.5 * scale);
        const dz = (z - (cz + 2)) / (9.5 * scale);
        const warp = Math.cos(x * 0.24 - z * 0.18) * 0.07;
        if (Math.hypot(dx, dz) + warp + (n - 0.5) * 0.05 <= 1.0) {
          const pick = strataColor(y + 3, x, z, 20, n);
          grid.set(x, y, z, pick.color, pick.mat);
        }
      }
    }
  }

  // Drape lush moss & grass cap on top surfaces of every shelf and ledge lip
  const mossPal = ['#4f6d31', '#5f7e38', '#6f8e41', '#48632d'];
  for (let x = 2; x < 74; x++) {
    for (let z = 2; z < 50; z++) {
      for (let y = 40; y >= 3; y--) {
        if (grid.isSolid(x, y, z) && !grid.isSolid(x, y + 1, z)) {
          const n = hashCoord(x, y, z);
          const capThickness = y >= 30 ? (n > 0.35 ? 2 : 1) : (n > 0.62 ? 2 : 1);
          const colBase = mossPal[Math.floor(n * mossPal.length) % mossPal.length];
          for (let k = 1; k <= capThickness; k++) {
            const lift = k === capThickness ? 1.06 : 0.92;
            grid.set(x, y + k, z, shadeColorHex(colBase, lift + (n - 0.5) * 0.10, 0.03), 'foliage');
          }
          // Occasional hanging moss fringe over steep cliff lips
          if (n > 0.72 && (!grid.isSolid(x + 1, y - 1, z) || !grid.isSolid(x - 1, y - 1, z) || !grid.isSolid(x, y - 1, z + 1) || !grid.isSolid(x, y - 1, z - 1))) {
            grid.set(x, y, z, shadeColorHex('#49642c', 0.92 + n * 0.14), 'foliage');
          }
          break;
        }
      }
    }
  }

  // Add grounded talus scree boulders around base
  placeScreeBoulders(grid, cx, cz);

  // Small grass tufts rooted on top soil skirt
  for (let x = 8; x < 68; x += 4) {
    for (let z = 8; z < 44; z += 4) {
      const n = hashCoord(x, 19, z);
      if (n < 0.45) continue;
      for (let y = 38; y >= 1; y--) {
        if (grid.isSolid(x, y, z) && !grid.isSolid(x, y + 1, z)) {
          if (y >= 16 || y <= 5) {
            grid.set(x, y + 1, z, shadeColorHex('#6f8f3f', 0.96 + n * 0.14, 0.04), 'foliage');
            if (n > 0.74) {
              grid.set(x, y + 2, z, shadeColorHex('#829f49', 1.02, 0.05), 'foliage');
            }
          }
          break;
        }
      }
    }
  }

  grid.pruneFloatingVoxels({ anchorY0: true });

  return buildCraftAssetHandle(id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}

export const build = buildVisual;
export default buildVisual;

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
